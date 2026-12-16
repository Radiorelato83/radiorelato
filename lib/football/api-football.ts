const API_BASE = "https://api.football-data.org/v4";
const AVAILABLE_COMPETITIONS = ["BSA", "ELC", "PL", "CL", "EC", "FL1", "BL1", "SA", "DED", "PPL", "CLI", "PD", "WC"];

export type FootballMatch = {
  id: number;
  date: string;
  timestamp: number;
  status: string;
  elapsed: number | null;
  league: string;
  country: string;
  home: { name: string; logo: string | null };
  away: { name: string; logo: string | null };
  homeScore: number | null;
  awayScore: number | null;
};

type ApiMatch = {
  id?: number;
  utcDate?: string;
  status?: string;
  minute?: number | null;
  area?: { name?: string };
  competition?: { name?: string };
  homeTeam?: { name?: string; crest?: string | null };
  awayTeam?: { name?: string; crest?: string | null };
  score?: {
    fullTime?: { home?: number | null; away?: number | null };
    halfTime?: { home?: number | null; away?: number | null };
  };
};
type ApiCompetition = {
  name?: string;
  code?: string | null;
  plan?: string;
  area?: { name?: string };
};
type ApiResult = { matches: FootballMatch[]; error: string | null; diagnostic: string | null };
const LIVE_STATUSES = new Set(["IN_PLAY", "PAUSED", "SUSPENDED"]);
const FINISHED_STATUSES = new Set(["FINISHED"]);

function luandaDate(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Luanda", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day) + offsetDays))
    .toISOString().slice(0, 10);
}

function localMatchDate(value: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Luanda", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(value));
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function normalize(item: ApiMatch): FootballMatch | null {
  const home = item.homeTeam;
  const away = item.awayTeam;
  if (!item.id || !item.utcDate || !home?.name || !away?.name) return null;

  const status = item.status ?? "SCHEDULED";
  const score = item.score?.fullTime ?? item.score?.halfTime;
  return {
    id: item.id,
    date: item.utcDate,
    timestamp: Math.floor(new Date(item.utcDate).getTime() / 1000),
    status: status === "FINISHED" ? "FT"
      : status === "PAUSED" ? "HT"
      : LIVE_STATUSES.has(status) ? "LIVE"
      : "NS",
    elapsed: item.minute ?? null,
    league: item.competition?.name ?? "Competição",
    country: item.area?.name ?? "",
    home: { name: home.name, logo: home.crest ?? null },
    away: { name: away.name, logo: away.crest ?? null },
    homeScore: score?.home ?? null,
    awayScore: score?.away ?? null,
  };
}

async function requestMatches(): Promise<ApiResult> {
  const token = process.env.FOOTBALL_DATA_TOKEN?.trim();
  if (!token) {
    return { matches: [], error: "A variável FOOTBALL_DATA_TOKEN não está configurada no ambiente de produção.", diagnostic: null };
  }

  const dateFrom = luandaDate(-1);
  const dateTo = luandaDate(1);
  try {
    const url = new URL(`${API_BASE}/matches`);
    url.searchParams.set("dateFrom", dateFrom);
    url.searchParams.set("dateTo", dateTo);
    url.searchParams.set("competitions", AVAILABLE_COMPETITIONS.join(","));
    const response = await fetch(url.toString(), {
      headers: { "X-Auth-Token": token, Accept: "application/json" },
      next: { revalidate: 10800 },
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("Football-Data.org HTTP", response.status, detail.slice(0, 500));
      if (response.status === 401) {
        return { matches: [], error: "A Football-Data.org não reconheceu o token. Confirme se foi copiado correctamente.", diagnostic: null };
      }
      if (response.status === 403) {
        return { matches: [], error: "A Football-Data.org recusou este acesso. Verifique se a competição ou o recurso está incluído no seu plano.", diagnostic: null };
      }
      if (response.status === 429) {
        return { matches: [], error: "O limite de consultas da Football-Data.org foi atingido. Aguarde antes de tentar novamente.", diagnostic: null };
      }
      return { matches: [], error: `A Football-Data.org respondeu com erro HTTP ${response.status}.`, diagnostic: null };
    }

    const payload = await response.json();
    if (!Array.isArray(payload?.matches)) {
      console.error("Football-Data.org respondeu num formato inesperado:", payload);
      return { matches: [], error: "A Football-Data.org devolveu uma resposta inesperada.", diagnostic: null };
    }

    console.error("Football-Data.org diagnóstico", {
      dateFrom,
      dateTo,
      totalRecebido: payload.matches.length,
      filtros: payload.filters ?? null,
      resumo: payload.resultSet ?? null,
    });

    const matches = payload.matches
      .map(normalize)
      .filter((match: FootballMatch | null): match is FootballMatch => match !== null);

    let competitionDiagnostic = "Lista de competições disponíveis não consultada.";
    if (payload.matches.length === 0) {
      try {
        const competitionsResponse = await fetch(`${API_BASE}/competitions`, {
          headers: { "X-Auth-Token": token, Accept: "application/json" },
          next: { revalidate: 900 },
        });
        if (competitionsResponse.ok) {
          const competitionsPayload = await competitionsResponse.json();
          const competitions: ApiCompetition[] = Array.isArray(competitionsPayload?.competitions)
            ? competitionsPayload.competitions : [];
          competitionDiagnostic = competitions.length
            ? `Competições acessíveis (${competitions.length}): ${competitions.map((competition) =>
                `${competition.name ?? "Sem nome"} [${competition.code ?? "sem código"}; ${competition.area?.name ?? "área desconhecida"}; ${competition.plan ?? "plano não indicado"}]`
              ).join(" | ")}.`
            : "A lista de competições acessíveis também veio vazia ou num formato inesperado.";
        } else {
          competitionDiagnostic = `Não foi possível consultar a lista de competições (HTTP ${competitionsResponse.status}).`;
        }
      } catch {
        competitionDiagnostic = "Falha ao consultar a lista de competições disponíveis.";
      }
    }

    const diagnostic = `A fonte devolveu ${payload.matches.length} jogos; ${matches.length} foram reconhecidos pelo portal. Intervalo consultado: ${dateFrom} a ${dateTo}. ${competitionDiagnostic}`;
    console.error("Football-Data.org diagnóstico de competições", competitionDiagnostic);
    return { matches, error: null, diagnostic };
  } catch (error) {
    console.error("Falha de ligação à Football-Data.org:", error);
    return { matches: [], error: "Não foi possível estabelecer ligação à Football-Data.org. Tente novamente mais tarde.", diagnostic: null };
  }
}

export async function getFootballCenterData() {
  if (!process.env.FOOTBALL_DATA_TOKEN?.trim()) {
    return {
      configured: false,
      error: "A variável FOOTBALL_DATA_TOKEN não está configurada no ambiente de produção.",
      diagnostic: null,
      live: [], today: [], tomorrow: [], yesterday: [],
    };
  }

  const result = await requestMatches();
  if (result.error) {
    return { configured: true, error: result.error, diagnostic: result.diagnostic, live: [], today: [], tomorrow: [], yesterday: [] };
  }

  const yesterdayDate = luandaDate(-1);
  const todayDate = luandaDate(0);
  const tomorrowDate = luandaDate(1);
  const matches = result.matches;

  return {
    configured: true,
    error: null,
    diagnostic: result.diagnostic,
    live: matches.filter((match) => LIVE_STATUSES.has(
      match.status === "HT" ? "PAUSED" : match.status === "FT" ? "FINISHED" : match.status === "LIVE" ? "IN_PLAY" : match.status,
    ) && localMatchDate(match.date) === todayDate),
    today: matches.filter((match) => localMatchDate(match.date) === todayDate),
    tomorrow: matches.filter((match) => localMatchDate(match.date) === tomorrowDate),
    yesterday: matches.filter((match) => localMatchDate(match.date) === yesterdayDate && FINISHED_STATUSES.has("FINISHED") && match.status === "FT"),
  };
}

export const isLiveMatch = (match: FootballMatch) => ["LIVE", "HT", "P"].includes(match.status);
export const isFinishedMatch = (match: FootballMatch) => match.status === "FT";

const API_BASE = "https://v3.football.api-sports.io";

export type FootballMatch = {
  id: number; date: string; timestamp: number; status: string; elapsed: number | null;
  league: string; country: string;
  home: { name: string; logo: string | null };
  away: { name: string; logo: string | null };
  homeScore: number | null; awayScore: number | null;
};
type ApiFixture = {
  fixture?: { id?: number; date?: string; timestamp?: number; status?: { short?: string; elapsed?: number | null } };
  league?: { name?: string; country?: string };
  teams?: { home?: { name?: string; logo?: string | null }; away?: { name?: string; logo?: string | null } };
  goals?: { home?: number | null; away?: number | null };
};
type ApiResult = { matches: FootballMatch[]; error: string | null };
const LIVE_STATUSES = new Set(["1H", "HT", "2H", "ET", "BT", "P", "LIVE"]);
const FINISHED_STATUSES = new Set(["FT", "AET", "PEN"]);

function luandaDate(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Luanda", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day) + offsetDays)).toISOString().slice(0, 10);
}
function normalize(item: ApiFixture): FootballMatch | null {
  const fixture = item.fixture, home = item.teams?.home, away = item.teams?.away;
  if (!fixture?.id || !fixture.date || !home?.name || !away?.name) return null;
  return {
    id: fixture.id, date: fixture.date,
    timestamp: fixture.timestamp ?? Math.floor(new Date(fixture.date).getTime() / 1000),
    status: fixture.status?.short ?? "NS", elapsed: fixture.status?.elapsed ?? null,
    league: item.league?.name ?? "Competição", country: item.league?.country ?? "",
    home: { name: home.name, logo: home.logo ?? null }, away: { name: away.name, logo: away.logo ?? null },
    homeScore: item.goals?.home ?? null, awayScore: item.goals?.away ?? null,
  };
}
async function request(params: string, revalidate: number): Promise<ApiResult> {
  const key = process.env.API_FOOTBALL_KEY?.trim();
  if (!key) return { matches: [], error: "A variável API_FOOTBALL_KEY está ausente ou vazia no ambiente de produção." };
  try {
    const response = await fetch(`${API_BASE}/fixtures?${params}`, {
      headers: { "x-apisports-key": key, Accept: "application/json" },
      next: { revalidate },
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("API-Football HTTP", response.status, detail);
      if (response.status === 401 || response.status === 403) return { matches: [], error: "A API-Football recusou a chave. Confirme se a credencial está correcta e activa." };
      if (response.status === 429) return { matches: [], error: "O limite de consultas da API-Football foi atingido. Aguarde a renovação do limite." };
      return { matches: [], error: `A API-Football respondeu com erro HTTP ${response.status}.` };
    }
    const payload = await response.json();
    const apiErrors = payload?.errors;
    const hasApiErrors = Array.isArray(apiErrors)
      ? apiErrors.length > 0
      : apiErrors && typeof apiErrors === "object"
        ? Object.keys(apiErrors).length > 0
        : typeof apiErrors === "string"
          ? apiErrors.trim().length > 0
          : Boolean(apiErrors);
    if (hasApiErrors) {
      console.error("API-Football devolveu erros:", apiErrors);
      return { matches: [], error: "A API-Football devolveu um erro: " + JSON.stringify(apiErrors).slice(0, 350) };
    }
    if (!Array.isArray(payload?.response)) {
      console.error("API-Football devolveu uma resposta inesperada:", payload);
      return { matches: [], error: "A API-Football respondeu num formato inesperado. Verifique a chave e o plano de acesso." };
    }
    const matches = payload.response
      .map(normalize).filter((match: FootballMatch | null): match is FootballMatch => match !== null);
    return { matches, error: null };
  } catch (error) {
    console.error("Falha de ligação à API-Football:", error);
    return { matches: [], error: "Não foi possível estabelecer ligação à API-Football. Verifique a rede e tente novamente." };
  }
}
export async function getFootballCenterData() {
  if (!process.env.API_FOOTBALL_KEY?.trim()) {
    return { configured: false, error: "A variável API_FOOTBALL_KEY está ausente ou vazia no ambiente de produção.", live: [], today: [], tomorrow: [], yesterday: [] };
  }
  const [live, yesterday, today, tomorrow] = await Promise.all([
    request("live=all", 60),
    request(`date=${luandaDate(-1)}&timezone=Africa%2FLuanda`, 300),
    request(`date=${luandaDate(0)}&timezone=Africa%2FLuanda`, 300),
    request(`date=${luandaDate(1)}&timezone=Africa%2FLuanda`, 300),
  ]);
  const errors = [live, yesterday, today, tomorrow].map((result) => result.error).filter(Boolean);
  return {
    configured: true,
    error: errors.length ? [...new Set(errors)].join(" ") : null,
    live: live.matches,
    today: today.matches,
    tomorrow: tomorrow.matches,
    yesterday: yesterday.matches.filter((match) => FINISHED_STATUSES.has(match.status)),
  };
}
export const isLiveMatch = (match: FootballMatch) => LIVE_STATUSES.has(match.status);
export const isFinishedMatch = (match: FootballMatch) => FINISHED_STATUSES.has(match.status);

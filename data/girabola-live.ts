



type ApiMatch = {
  id: string;
  round: number;
  homeTeamId: string;
  awayTeamId: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  date: string;
  stadium?: string | null;
  status: string;
};

type Standing = {
  position: number;
  team: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
};

type Result = {
  round: string;
  home: string;
  away: string;
  date: string;
  homeScore: number;
  awayScore: number;
};

type Fixture = {
  round: string;
  home: string;
  away: string;
  date: string;
  time: string;
  venue: string;
  status?: string;
  homeScore?: number | null;
  awayScore?: number | null;
  radioCommentary?: boolean;
};

type FallbackData = {
  girabolaStandings: Standing[];
  recentGirabolaResults: Result[];
  upcomingGirabolaMatches: Fixture[];
};

const API_URL =
  "https://www.ligaunitelgirabola.com/api/ancaf?format=matches";

function repairText(value: string): string {
  if (!/[ÃƒÃ‚Ã¢]/.test(value)) return value;

  try {
    const bytes = Uint8Array.from(
      Array.from(value, (character) =>
        character.charCodeAt(0) & 255,
      ),
    );

    const repaired = new TextDecoder("utf-8").decode(bytes);

    return repaired.includes("\uFFFD") ? value : repaired;
  } catch {
    return value;
  }
}

function normalizeStatus(status: string): string {
  return status.trim().toLowerCase();
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "--:--";

  return new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function roundLabel(round: number): string {
  return `${round}.ª Jornada`;
}

function isValidMatch(match: ApiMatch): boolean {
  return (
    typeof match.round === "number" &&
    Boolean(match.homeTeamId) &&
    Boolean(match.awayTeamId) &&
    Boolean(match.homeTeam) &&
    Boolean(match.awayTeam) &&
    !Number.isNaN(new Date(match.date).getTime())
  );
}

function normalizeTeamKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function includeConfirmedRound15Result(matches: ApiMatch[]): ApiMatch[] {
  const isAugusto = (name: string) =>
    normalizeTeamKey(name).includes("agosto");
  const isBravos = (name: string) =>
    normalizeTeamKey(name).includes("bravos");

  const existingIndex = matches.findIndex(
    (match) =>
      match.round === 15 &&
      ((isAugusto(match.homeTeam) && isBravos(match.awayTeam)) ||
        (isBravos(match.homeTeam) && isAugusto(match.awayTeam))),
  );

  if (existingIndex >= 0) {
    return matches.map((match, index) => {
      if (index !== existingIndex) return match;

      const augustoIsHome = isAugusto(match.homeTeam);
      return {
        ...match,
        status: "finished",
        homeScore: augustoIsHome ? 2 : 0,
        awayScore: augustoIsHome ? 0 : 2,
      };
    });
  }

  const augustoTeam = matches.find(
    (match) => isAugusto(match.homeTeam) || isAugusto(match.awayTeam),
  );
  const bravosTeam = matches.find(
    (match) => isBravos(match.homeTeam) || isBravos(match.awayTeam),
  );

  const augustoId = augustoTeam
    ? isAugusto(augustoTeam.homeTeam)
      ? augustoTeam.homeTeamId
      : augustoTeam.awayTeamId
    : "confirmed-1-agosto";
  const bravosId = bravosTeam
    ? isBravos(bravosTeam.homeTeam)
      ? bravosTeam.homeTeamId
      : bravosTeam.awayTeamId
    : "confirmed-bravos-maquis";

  return [
    ...matches,
    {
      id: "girabola-2026-27-round-15-1-agosto-bravos",
      round: 15,
      homeTeamId: augustoId,
      awayTeamId: bravosId,
      homeTeam: "1º de Agosto",
      awayTeam: "Bravos do Maquis",
      homeScore: 2,
      awayScore: 0,
      date: "2026-12-15T00:00:00+01:00",
      stadium: null,
      status: "finished",
    },
  ];
}

export async function getGirabolaLiveData(
  _fallback: FallbackData,
): Promise<FallbackData> {
  try {
    const response = await fetch(API_URL, {
      next: { revalidate: 300 },
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(
        `API respondeu com estado ${response.status}`,
      );
    }

    const payload = (await response.json()) as {
      matches?: ApiMatch[];
    };

    if (!Array.isArray(payload.matches)) {
      throw new Error(
        "A API não devolveu uma lista válida de jogos.",
      );
    }

    const apiMatches = payload.matches.filter(isValidMatch);
    const matches = includeConfirmedRound15Result(apiMatches);

    if (matches.length === 0) {
      throw new Error(
        "Não existem jogos válidos na resposta da API.",
      );
    }

    const finished = matches.filter(
      (match) =>
        normalizeStatus(match.status) === "finished" &&
        typeof match.homeScore === "number" &&
        typeof match.awayScore === "number",
    );

    // Criar a lista de equipas para calcular a classificação.
    const teams = new Map<
      string,
      {
        team: string;
        played: number;
        wins: number;
        draws: number;
        losses: number;
        goalsFor: number;
        goalsAgainst: number;
        points: number;
      }
    >();

    for (const match of matches) {
      if (!teams.has(match.homeTeamId)) {
        teams.set(match.homeTeamId, {
          team: repairText(match.homeTeam),
          played: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          points: 0,
        });
      }

      if (!teams.has(match.awayTeamId)) {
        teams.set(match.awayTeamId, {
          team: repairText(match.awayTeam),
          played: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          points: 0,
        });
      }
    }

    // Calcular a classificação apenas com jogos concluídos.
    for (const match of finished) {
      const home = teams.get(match.homeTeamId);
      const away = teams.get(match.awayTeamId);

      if (!home || !away) continue;

      const homeGoals = match.homeScore as number;
      const awayGoals = match.awayScore as number;

      home.played++;
      away.played++;

      home.goalsFor += homeGoals;
      home.goalsAgainst += awayGoals;

      away.goalsFor += awayGoals;
      away.goalsAgainst += homeGoals;

      if (homeGoals > awayGoals) {
        home.wins++;
        home.points += 3;
        away.losses++;
      } else if (homeGoals < awayGoals) {
        away.wins++;
        away.points += 3;
        home.losses++;
      } else {
        home.draws++;
        away.draws++;
        home.points++;
        away.points++;
      }
    }

    const standings = Array.from(teams.values())
      .sort((a, b) => {
        const differenceA = a.goalsFor - a.goalsAgainst;
        const differenceB = b.goalsFor - b.goalsAgainst;

        return (
          b.points - a.points ||
          differenceB - differenceA ||
          b.goalsFor - a.goalsFor ||
          a.team.localeCompare(b.team, "pt")
        );
      })
      .map((team, index) => ({
        position: index + 1,
        ...team,
      }));

    // Agrupar todos os jogos por jornada.
    const matchesByRound = new Map<number, ApiMatch[]>();

    for (const match of matches) {
      const roundMatches =
        matchesByRound.get(match.round) ?? [];

      roundMatches.push(match);
      matchesByRound.set(match.round, roundMatches);
    }

    // A jornada mais avançada com resultados concluídos é a referência.
    // Não escolher simplesmente o maior número de jornada com jogos pendentes:
    // a API também devolve jornadas futuras (por exemplo, a 30.ª).
    const finishedRounds = finished
      .map((match) => match.round)
      .filter((round, index, all) => all.indexOf(round) === index)
      .sort((a, b) => a - b);

    const latestFinishedRound =
      finishedRounds.length > 0
        ? finishedRounds[finishedRounds.length - 1]
        : undefined;

    // Se ainda houver jogos por disputar na jornada dos resultados mais
    // recentes, essa é a jornada apresentada na agenda. Caso contrário,
    // apresentar a jornada seguinte mais próxima, não uma jornada distante.
    const pendingRounds = Array.from(matchesByRound.entries())
      .filter(([_, roundMatches]) =>
        roundMatches.some(
          (match) => normalizeStatus(match.status) !== "finished",
        ),
      )
      .map(([round]) => round)
      .sort((a, b) => a - b);

    const activeRound =
      latestFinishedRound !== undefined &&
      pendingRounds.includes(latestFinishedRound)
        ? latestFinishedRound
        : latestFinishedRound !== undefined
          ? pendingRounds.find((round) => round > latestFinishedRound)
          : pendingRounds[0];

    const resultsRound =
      latestFinishedRound ??
      (activeRound !== undefined ? activeRound - 1 : null);

    const recentResults =
      resultsRound === null
        ? []
        : (matchesByRound.get(resultsRound) ?? [])
            .filter(
              (match) =>
                normalizeStatus(match.status) === "finished" &&
                typeof match.homeScore === "number" &&
                typeof match.awayScore === "number",
            )
            .sort(
              (a, b) =>
                new Date(b.date).getTime() -
                new Date(a.date).getTime(),
            )
            .map((match) => ({
              round: roundLabel(match.round),
              home: repairText(match.homeTeam),
              away: repairText(match.awayTeam),
              date: formatDate(match.date),
              homeScore: match.homeScore as number,
              awayScore: match.awayScore as number,
            }));

    // Mostrar todos os jogos da jornada em curso, incluindo
    // resultados já confirmados e encontros ainda agendados.
    const upcomingMatches =
      activeRound === undefined
        ? []
        : (matchesByRound.get(activeRound) ?? [])
            .sort(
              (a, b) =>
                new Date(a.date).getTime() -
                new Date(b.date).getTime(),
            )
            .map((match) => ({
              round: roundLabel(match.round),
              home: repairText(match.homeTeam),
              away: repairText(match.awayTeam),
              date: formatDate(match.date),
              time:
                normalizeStatus(match.status) === "finished"
                  ? "Finalizado"
                  : formatTime(match.date),
              venue: repairText(
                match.stadium || "Estádio por confirmar",
              ),
              status: normalizeStatus(match.status),
              homeScore: match.homeScore,
              awayScore: match.awayScore,
              radioCommentary: false,
            }));

    if (finished.length === 0 || standings.length === 0) {
      throw new Error(
        "Não existem resultados suficientes para calcular a classificação.",
      );
    }

    return {
      girabolaStandings: standings,
      recentGirabolaResults: recentResults,
      upcomingGirabolaMatches: upcomingMatches,
    };
  } catch (error) {
    console.error(
      "Erro ao actualizar dados do Girabola:",
      error,
    );

    return {
      girabolaStandings: [],
      recentGirabolaResults: [],
      upcomingGirabolaMatches: [],
    };
  }
}

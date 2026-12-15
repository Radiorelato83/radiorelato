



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

    const matches = payload.matches.filter(isValidMatch);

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

    // Identificar a jornada em curso pela jornada mais avançada
    // que já tenha pelo menos um jogo terminado. Isto permite
    // tratar jornadas com partidas adiadas sem bloquear a seguinte.
    const roundsWithFinishedMatches = Array.from(matchesByRound.entries())
      .filter(([_, roundMatches]) =>
        roundMatches.some(
          (match) =>
            normalizeStatus(match.status) === "finished" &&
            typeof match.homeScore === "number" &&
            typeof match.awayScore === "number",
        ),
      )
      .map(([round]) => round)
      .sort((a, b) => a - b);

    const latestRoundWithFinished =
      roundsWithFinishedMatches.length > 0
        ? roundsWithFinishedMatches[roundsWithFinishedMatches.length - 1]
        : null;

    const latestRoundMatches =
      latestRoundWithFinished === null
        ? []
        : matchesByRound.get(latestRoundWithFinished) ?? [];

    const latestRoundHasPendingMatches = latestRoundMatches.some(
      (match) => normalizeStatus(match.status) !== "finished",
    );

    const nextScheduledRound = Array.from(matchesByRound.entries())
      .filter(([round, roundMatches]) =>
        (latestRoundWithFinished === null ||
          round > latestRoundWithFinished) &&
        roundMatches.length === 8 &&
        roundMatches.some(
          (match) => normalizeStatus(match.status) !== "finished",
        ),
      )
      .map(([round]) => round)
      .sort((a, b) => a - b)[0];

    const activeRound =
      latestRoundWithFinished !== null && latestRoundHasPendingMatches
        ? latestRoundWithFinished
        : nextScheduledRound ?? latestRoundWithFinished ?? undefined;

    // Os resultados mostram a jornada imediatamente anterior à agenda.
    // Jogos adiados dessa jornada não impedem a publicação dos restantes.
    const resultsRound =
      activeRound === undefined
        ? latestRoundWithFinished
        : activeRound - 1;

    const recentResults =
      resultsRound === null || resultsRound === undefined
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
              time: formatTime(match.date),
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

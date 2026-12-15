const API_BASE = "https://v3.football.api-sports.io";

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

type ApiFixture = {
  fixture?: { id?: number; date?: string; timestamp?: number; status?: { short?: string; elapsed?: number | null } };
  league?: { name?: string; country?: string };
  teams?: { home?: { name?: string; logo?: string | null }; away?: { name?: string; logo?: string | null } };
  goals?: { home?: number | null; away?: number | null };
};

const LIVE_STATUSES = new Set(["1H", "HT", "2H", "ET", "BT", "P", "LIVE"]);
const FINISHED_STATUSES = new Set(["FT", "AET", "PEN"]);
const AFRICAN_COUNTRIES = ["Angola", "South Africa", "Zimbabwe", "Ghana"];

function luandaDate(offsetDays = 0) {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Luanda",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const date = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day) + offsetDays));
  return date.toISOString().slice(0, 10);
}

function normalize(item: ApiFixture): FootballMatch | null {
  const fixture = item.fixture;
  const home = item.teams?.home;
  const away = item.teams?.away;
  if (!fixture?.id || !fixture.date || !home?.name || !away?.name) return null;
  return {
    id: fixture.id,
    date: fixture.date,
    timestamp: fixture.timestamp ?? Math.floor(new Date(fixture.date).getTime() / 1000),
    status: fixture.status?.short ?? "NS",
    elapsed: fixture.status?.elapsed ?? null,
    league: item.league?.name ?? "Competição",
    country: item.league?.country ?? "",
    home: { name: home.name, logo: home.logo ?? null },
    away: { name: away.name, logo: away.logo ?? null },
    homeScore: item.goals?.home ?? null,
    awayScore: item.goals?.away ?? null,
  };
}

async function request(params: string, revalidate: number): Promise<FootballMatch[]> {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) return [];
  const response = await fetch(`${API_BASE}/fixtures?${params}`, {
    headers: { "x-apisports-key": key, Accept: "application/json" },
    next: { revalidate },
  });
  if (!response.ok) {
    console.error("API-Football:", response.status, await response.text());
    return [];
  }
  const payload = await response.json();
  if (Array.isArray(payload.errors) && payload.errors.length) {
    console.error("API-Football devolveu erros:", payload.errors);
    return [];
  }
  return (Array.isArray(payload.response) ? payload.response : [])
    .map(normalize)
    .filter((match: FootballMatch | null): match is FootballMatch => match !== null);
}

export async function getFootballCenterData() {
  if (!process.env.API_FOOTBALL_KEY) {
    return { configured: false, live: [], today: [], tomorrow: [], yesterday: [] };
  }

  const [live, yesterday, today, tomorrow] = await Promise.all([
    request("live=all", 3600),
    request(`date=${luandaDate(-1)}&timezone=Africa%2FLuanda`, 21600),
    request(`date=${luandaDate(0)}&timezone=Africa%2FLuanda`, 21600),
    request(`date=${luandaDate(1)}&timezone=Africa%2FLuanda`, 21600),
  ]);

  const international = (match: FootballMatch) =>
    !AFRICAN_COUNTRIES.includes(match.country) || match.country !== "Angola";

  return {
    configured: true,
    live: live.filter(international),
    today: today.filter(international),
    tomorrow: tomorrow.filter(international),
    yesterday: yesterday.filter(international).filter((match) => FINISHED_STATUSES.has(match.status)),
  };
}

export const isLiveMatch = (match: FootballMatch) => LIVE_STATUSES.has(match.status);
export const isFinishedMatch = (match: FootballMatch) => FINISHED_STATUSES.has(match.status);

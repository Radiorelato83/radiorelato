"use client";

import { useState } from "react";
import Image from "next/image";
import type { FootballMatch } from "@/lib/football/api-football";

type Props = {
  data: {
    configured: boolean;
    live: FootballMatch[];
    today: FootballMatch[];
    tomorrow: FootballMatch[];
    yesterday: FootballMatch[];
  };
};

const AFRICA = ["Angola", "South Africa", "Zimbabwe", "Ghana"];

function matchTime(value: string) {
  return new Intl.DateTimeFormat("pt-AO", {
    timeZone: "Africa/Luanda",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

function Team({ team }: { team: FootballMatch["home"] }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
      {team.logo ? (
        // Logos são fornecidos pela API como imagens externas.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={team.logo} alt="" className="h-9 w-9 object-contain" loading="lazy" />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-black text-slate-600">
          {team.name.slice(0, 2).toUpperCase()}
        </span>
      )}
      <span className="line-clamp-2 text-xs font-bold text-slate-800">{team.name}</span>
    </div>
  );
}

function MatchCard({ match, live = false }: { match: FootballMatch; live?: boolean }) {
  const finished = ["FT", "AET", "PEN"].includes(match.status);
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-[11px] font-bold uppercase tracking-wide text-slate-500">
          {match.country} · {match.league}
        </span>
        {live ? (
          <span className="shrink-0 rounded-full bg-red-600 px-2 py-1 text-[10px] font-black text-white">
            {match.status === "HT" ? "INTERVALO" : match.elapsed != null ? `AO VIVO · ${match.elapsed}'` : "AO VIVO"}
          </span>
        ) : finished ? (
          <span className="shrink-0 text-[10px] font-bold text-slate-500">FINALIZADO</span>
        ) : (
          <span className="shrink-0 text-xs font-bold text-blue-900">{matchTime(match.date)}</span>
        )}
      </div>
      <div className="flex items-center gap-3">
        <Team team={match.home} />
        <div className="min-w-[76px] text-center">
          {match.homeScore !== null && match.awayScore !== null ? (
            <span className="text-2xl font-black tabular-nums text-blue-950">
              {match.homeScore} - {match.awayScore}
            </span>
          ) : (
            <span className="text-sm font-black text-slate-400">VS</span>
          )}
        </div>
        <Team team={match.away} />
      </div>
    </article>
  );
}

export default function FootballCenter({ data }: Props) {
  const [region, setRegion] = useState<"international" | "africa">("international");
  const [period, setPeriod] = useState<"live" | "today" | "tomorrow" | "yesterday">("live");
  const all = period === "live" ? data.live : data[period];
  const matches = all.filter((match) =>
    region === "africa" ? AFRICA.includes(match.country) : !AFRICA.includes(match.country)
  );

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      <section className="w-full bg-blue-950">
        <div className="relative flex aspect-[16/5] min-h-[145px] w-full items-center justify-center overflow-hidden bg-blue-950 sm:min-h-[190px]">
          <Image
            src="/central-do-futebol.png"
            alt=""
            fill
            priority
            sizes="100vw"
            aria-hidden="true"
            className="scale-110 object-cover opacity-25 blur-2xl"
          />
          <Image
            src="/central-do-futebol.png"
            alt="Central do Futebol"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6 flex flex-wrap gap-2">
          <button onClick={() => setRegion("international")} className={`rounded-full px-5 py-2.5 text-sm font-bold ${region === "international" ? "bg-blue-950 text-white" : "border border-slate-300 bg-white text-slate-700"}`}>
            Futebol internacional
          </button>
          <button onClick={() => setRegion("africa")} className={`rounded-full px-5 py-2.5 text-sm font-bold ${region === "africa" ? "bg-blue-950 text-white" : "border border-slate-300 bg-white text-slate-700"}`}>
            Futebol africano
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {([
            ["live", "Em directo"],
            ["today", "Hoje"],
            ["tomorrow", "Amanhã"],
            ["yesterday", "Resultados de ontem"],
          ] as const).map(([key, label]) => (
            <button key={key} onClick={() => setPeriod(key)} className={`rounded-lg px-4 py-2 text-sm font-bold ${period === key ? "bg-red-600 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}>
              {label}
            </button>
          ))}
        </div>

        {!data.configured ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-6 text-amber-950">
            <h2 className="text-lg font-black">Ligação à fonte de resultados por configurar</h2>
            <p className="mt-2">A estrutura está preparada. Para activar os dados reais, é necessário criar uma conta gratuita na API-Football e adicionar a chave <strong>API_FOOTBALL_KEY</strong> às variáveis de ambiente da Vercel.</p>
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
            <h2 className="text-lg font-black text-blue-950">Não há jogos nesta selecção</h2>
            <p className="mt-2 text-sm text-slate-500">Não foram encontrados jogos para este período. A página não apresenta resultados inventados.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((match) => <MatchCard key={match.id} match={match} live={period === "live"} />)}
          </div>
        )}
        <p className="mt-8 text-xs text-slate-500">Dados fornecidos pela API-Football. A actualização depende da cobertura da competição e da cache de consulta.</p>
      </div>
    </main>
  );
}

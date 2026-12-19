"use client";

import Image from "next/image";
import { useState } from "react";
import { alterarEstadoAnuncio, criarAnuncio, eliminarAnuncio } from "./actions";

type Advertisement = {
  id: string; title: string; advertiser_name: string; image_url: string;
  target_url: string | null; placement: string; is_active: boolean;
  starts_at: string | null; ends_at: string | null; display_order: number;
  created_at: string;
};

const placements = [
  { value: "home_top", label: "Página inicial — topo", detail: "Banner na página principal, junto à área de destaque." },
  { value: "home_middle", label: "Página inicial — meio", detail: "Banner entre os blocos de notícias da página principal." },
  { value: "home_bottom", label: "Página inicial — parte inferior", detail: "Banner na parte inferior da página principal." },
  { value: "article", label: "Páginas de notícias", detail: "Banner apresentado no final do conteúdo de cada notícia." },
  { value: "girabola", label: "Liga Unitel Girabola", detail: "Espaço publicitário na página dedicada ao Girabola." },
  { value: "modalidades", label: "Modalidades", detail: "Espaço publicitário na página de outras modalidades." },
];

function placementLabel(value: string) {
  return placements.find((placement) => placement.value === value)?.label
    ?? (value === "player" ? "Área do player — em preparação" : value);
}

function dateValue(value: string | null) {
  if (!value) return "Sem limite";
  return new Intl.DateTimeFormat("pt-AO", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Luanda" }).format(new Date(value));
}

export default function AdvertisementManager({ advertisements }: { advertisements: Advertisement[] }) {
  const [message, setMessage] = useState("");
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <h2 className="text-xl font-bold text-slate-900">Registar campanha publicitária</h2>
        <p className="mt-2 text-sm text-slate-500">Registe os dados e o endereço público da imagem do banner. A campanha é criada inactiva para revisão antes da publicação.</p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {placements.map((placement) => (
            <div key={placement.value} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-800">{placement.label}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{placement.detail}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">Formato recomendado: banner horizontal, proporção aproximada 4:1 (por exemplo, 1200 × 300 px). O site adapta a imagem à largura do ecrã; evite texto muito pequeno.</p>
        <form action={criarAnuncio} className="mt-6 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">Nome da campanha
              <input name="title" required maxLength={160} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" placeholder="Ex.: Campanha de Verão" />
            </label>
            <label className="text-sm font-semibold text-slate-700">Empresa anunciante
              <input name="advertiser_name" required maxLength={160} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" placeholder="Nome da empresa" />
            </label>
          </div>
          <label className="block text-sm font-semibold text-slate-700">Endereço da imagem do banner
            <input name="image_url" type="url" required placeholder="https://..." className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Ligação ao clicar (opcional)
            <input name="target_url" type="url" placeholder="https://..." className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">Localização
              <select name="placement" required defaultValue="home_middle" className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 font-normal">
                {placements.map((placement) => <option key={placement.value} value={placement.value}>{placement.label}</option>)}
                <option value="player" disabled>Área do player — em preparação</option>
              </select>
            </label>
            <label className="text-sm font-semibold text-slate-700">Ordem de apresentação
              <input name="display_order" type="number" min="0" defaultValue="0" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700">Início da campanha (hora de Angola)
              <input name="starts_at" type="datetime-local" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" />
            </label>
            <label className="text-sm font-semibold text-slate-700">Fim da campanha (hora de Angola)
              <input name="ends_at" type="datetime-local" className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal" />
            </label>
          </div>
          {message && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{message}</p>}
          <button type="submit" className="rounded-lg bg-blue-950 px-6 py-3 font-semibold text-white hover:bg-blue-900">Registar campanha</button>
        </form>
      </section>
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">Campanhas registadas</h2>
          <span className="text-sm text-slate-500">{advertisements.length} campanha(s)</span>
        </div>
        {!advertisements.length ? <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">Ainda não existem campanhas publicitárias registadas.</div> :
          <div className="grid gap-4 md:grid-cols-2">
            {advertisements.map((ad) => <article key={ad.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="relative aspect-[16/5] bg-slate-100">
                <Image src={ad.image_url} alt={ad.title} fill unoptimized className="object-contain" />
              </div>
              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><h3 className="font-bold text-slate-900">{ad.title}</h3><p className="mt-1 text-sm text-slate-600">{ad.advertiser_name}</p></div>
                  <span className={ad.is_active ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800" : "rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600"}>{ad.is_active ? "Activo" : "Inactivo"}</span>
                </div>
                <p className="mt-3 text-xs text-slate-500">Localização: {placementLabel(ad.placement)}</p>
                <p className="mt-1 text-xs text-slate-500">Período: {dateValue(ad.starts_at)} — {dateValue(ad.ends_at)}</p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <form action={alterarEstadoAnuncio}>
                    <input type="hidden" name="id" value={ad.id} />
                    <input type="hidden" name="is_active" value={String(!ad.is_active)} />
                    <button className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800">{ad.is_active ? "Desactivar" : "Activar"}</button>
                  </form>
                  <form action={eliminarAnuncio} onSubmit={(event) => { if (!window.confirm(`Eliminar a campanha "${ad.title}"?`)) event.preventDefault(); }}>
                    <input type="hidden" name="id" value={ad.id} />
                    <button className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">Eliminar</button>
                  </form>
                </div>
              </div>
            </article>)}
          </div>}
      </section>
    </div>
  );
}

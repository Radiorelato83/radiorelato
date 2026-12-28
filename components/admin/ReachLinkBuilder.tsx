"use client";

import { useMemo, useState } from "react";

const SITE_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://radiorelato.vercel.app";

const channels = [
  { id: "facebook", label: "Facebook", note: "Publicações e página da Rádio Relato." },
  { id: "whatsapp", label: "WhatsApp", note: "Grupos, listas e estados com ligação clicável." },
  { id: "instagram", label: "Instagram", note: "Use na bio ou no autocolante de ligação dos Stories." },
  { id: "youtube", label: "YouTube", note: "Descrição dos vídeos, publicações e links do canal." },
] as const;

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export default function ReachLinkBuilder() {
  const [path, setPath] = useState("/noticias/");
  const [campaign, setCampaign] = useState("");
  const [content, setContent] = useState("publicacao");
  const [copied, setCopied] = useState<string | null>(null);

  const safePath = useMemo(() => {
    const value = path.trim();
    if (!value) return "/";
    return value.startsWith("/") ? value : `/${value}`;
  }, [path]);

  const links = useMemo(() => {
    const campaignName = slugify(campaign) || "campanha-sem-nome";
    const contentName = slugify(content) || "publicacao";
    return channels.map((channel) => {
      const url = new URL(safePath, SITE_BASE_URL);
      url.searchParams.set("utm_source", channel.id);
      url.searchParams.set("utm_medium", "social");
      url.searchParams.set("utm_campaign", campaignName);
      url.searchParams.set("utm_content", contentName);
      return { ...channel, url: url.toString() };
    });
  }, [safePath, campaign, content]);

  async function copyLink(channelId: string, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(channelId);
      window.setTimeout(() => setCopied((current) => current === channelId ? null : current), 2200);
    } catch {
      window.prompt("Copie a ligação de divulgação:", url);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">Preparar uma campanha</h2>
        <p className="mt-1 text-sm text-slate-600">
          Indique o endereço da página e um nome para a campanha. O sistema cria quatro ligações, uma para cada rede.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700">
            Caminho da página a divulgar
            <input
              value={path}
              onChange={(event) => setPath(event.target.value)}
              placeholder="/noticias/nome-da-noticia"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Exemplo: /noticias/nome-da-noticia ou /girabola
            </span>
          </label>
          <label className="block text-sm font-semibold text-slate-700">
            Nome da campanha
            <input
              value={campaign}
              onChange={(event) => setCampaign(event.target.value)}
              placeholder="Ex.: resumo-girabola-dezembro"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal"
            />
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Use o mesmo nome nas quatro redes para comparar os resultados.
            </span>
          </label>
          <label className="block text-sm font-semibold text-slate-700 md:col-span-2">
            Identificação da publicação
            <input
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Ex.: post-manha, story-01, video-resumo"
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-3 font-normal"
            />
          </label>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-slate-950">Ligações por rede social</h2>
          <p className="mt-1 text-sm text-slate-600">Copie a ligação correspondente antes de publicar em cada canal.</p>
        </div>
        {links.map((item) => (
          <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-900">{item.label}</h3>
                <p className="mt-1 text-xs text-slate-500">{item.note}</p>
              </div>
              <button
                type="button"
                onClick={() => copyLink(item.id, item.url)}
                className="rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900"
              >
                {copied === item.id ? "Ligação copiada" : "Copiar ligação"}
              </button>
            </div>
            <p className="mt-3 break-all rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-700">{item.url}</p>
          </article>
        ))}
      </section>

      <aside className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        <strong>Nota:</strong> as visitas serão atribuídas à rede quando o utilizador abrir a ligação e o site registar a visita.
        O Instagram pode não permitir ligações clicáveis em legendas comuns; nesse caso, use a bio ou os Stories.
        As métricas de alcance, impressões e seguidores continuam a depender dos dados fornecidos pelas próprias plataformas.
      </aside>
    </div>
  );
}

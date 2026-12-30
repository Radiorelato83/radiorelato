"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type ArticleSummary = {
  title: string;
  slug: string;
  excerpt: string | null;
  image_url: string | null;
} | null;

type DistributionJob = {
  id: string;
  platform: string;
  status: string;
  target_path: string;
  last_error: string | null;
  created_at: string;
  articles: ArticleSummary;
};

type DistributionGroup = {
  id: string;
  name: string;
  notes: string | null;
  permission_confirmed: boolean;
  is_active: boolean;
};

const labels: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  youtube: "YouTube",
  tiktok: "TikTok",
};

const statusLabels: Record<string, string> = {
  awaiting_connection: "A aguardar ligação da conta",
  manual_required: "Partilha manual necessária",
  queued: "Na fila",
  processing: "Em processamento",
  published: "Publicado",
  failed: "Falhou",
  skipped: "Não aplicável",
};

const siteBase = process.env.NEXT_PUBLIC_SITE_URL || "https://radiorelato.vercel.app";

export default function DistributionConsole({
  initialJobs,
  initialGroups,
}: {
  initialJobs: DistributionJob[];
  initialGroups: DistributionGroup[];
}) {
  const router = useRouter();
  const [groups, setGroups] = useState(initialGroups);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function addGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Indique um nome válido para o grupo.");
      return;
    }
    if (!permissionConfirmed) {
      setError("Confirme que a Rádio Relato tem autorização para partilhar conteúdos neste grupo.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        setError("A sessão expirou. Entre novamente no painel.");
        return;
      }

      const { data, error: insertError } = await supabase
        .from("distribution_groups")
        .insert({
          name: name.trim(),
          notes: notes.trim() || null,
          permission_confirmed: true,
          created_by: user.id,
        })
        .select("id,name,notes,permission_confirmed,is_active")
        .single();

      if (insertError) {
        setError(insertError.code === "23505"
          ? "Já existe um grupo com esse nome."
          : `Não foi possível registar o grupo: ${insertError.message}`);
        return;
      }

      setGroups((current) => [data as DistributionGroup, ...current]);
      setName("");
      setNotes("");
      setPermissionConfirmed(false);
      setSuccess("Grupo registado. A partilha continuará a exigir confirmação manual no WhatsApp.");
      router.refresh();
    } catch {
      setError("Ocorreu um erro inesperado ao registar o grupo.");
    } finally {
      setSaving(false);
    }
  }

  function whatsappUrl(job: DistributionJob) {
    const article = job.articles;
    const url = new URL(job.target_path, siteBase).toString();
    const message = [
      article?.title ?? "Rádio Relato",
      article?.excerpt ?? "Leia a notícia completa no portal Rádio Relato.",
      url,
      "Rádio Relato — Desporto com paixão e alma!",
    ].filter(Boolean).join("\n\n");
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  const platforms = [
    { key: "facebook", name: "Facebook", state: "Integração pendente", detail: "A publicação automática depende da ligação autorizada à página da Rádio Relato." },
    { key: "instagram", name: "Instagram", state: "Integração pendente", detail: "A publicação automática depende da autorização Meta e de conteúdos compatíveis." },
    { key: "youtube", name: "YouTube", state: "Integração pendente", detail: "A publicação requer ligação à conta e envio de vídeo editorial." },
    { key: "tiktok", name: "TikTok", state: "Por configurar", detail: "A disponibilidade depende do registo e da autorização da aplicação." },
    { key: "whatsapp", name: "WhatsApp", state: "Preparação assistida", detail: "A mensagem pode ser preparada; o envio para grupos continua a exigir confirmação manual." },
  ] as const;

  return (
    <div className="space-y-7">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-950">Canais de distribuição</h2>
          <p className="mt-1 text-sm text-slate-600">Visão geral dos canais previstos. Os estados indicam a situação real da integração; ainda não representam contas ligadas nem publicações automáticas activas.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {platforms.map((platform) => (
            <article key={platform.key} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-slate-900">{platform.name}</h3>
                <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">{platform.state}</span>
              </div>
              <p className="mt-2 text-sm leading-5 text-slate-600">{platform.detail}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-slate-950">Estado da distribuição</h2>
        <p className="mt-1 text-sm text-slate-600">
          Os artigos passam a gerar registos automaticamente quando são publicados. As contas sociais ainda precisam de autorização oficial para permitir publicação automática.
        </p>
        <div className="mt-5 space-y-3">
          {initialJobs.map((job) => (
            <article key={job.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {labels[job.platform] ?? job.platform}
                  </p>
                  <h3 className="mt-1 font-semibold text-slate-900">
                    {job.articles?.title ?? "Artigo associado"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {statusLabels[job.status] ?? job.status}
                  </p>
                  {job.last_error && <p className="mt-2 text-sm text-red-700">{job.last_error}</p>}
                </div>
                {job.platform === "whatsapp" && job.status === "manual_required" && (
                  <a
                    href={whatsappUrl(job)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                  >
                    Preparar partilha
                  </a>
                )}
              </div>
            </article>
          ))}
          {initialJobs.length === 0 && (
            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              Ainda não existem artigos publicados desde a activação da fila. Os próximos artigos publicados serão registados aqui.
            </p>
          )}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold text-slate-950">Grupos WhatsApp autorizados</h2>
          <p className="mt-1 text-sm text-slate-600">
            Registe os grupos onde a Rádio Relato tem autorização para divulgar. O sistema não envia mensagens sem confirmação humana.
          </p>
          <form onSubmit={addGroup} className="mt-5 space-y-3">
            <label className="block text-sm font-semibold text-slate-700">
              Nome do grupo
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={120}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal" placeholder="Ex.: Adeptos do Girabola" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">
              Observações (opcional)
              <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal" placeholder="Administrador/contacto responsável, regras de publicação..." />
            </label>
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={permissionConfirmed} onChange={(event) => setPermissionConfirmed(event.target.checked)} className="mt-1" />
              <span>Confirmo que existe autorização para partilhar conteúdos da Rádio Relato neste grupo.</span>
            </label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            {success && <p role="status" className="text-sm text-green-700">{success}</p>}
            <button type="submit" disabled={saving}
              className="rounded-lg bg-blue-950 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "A registar..." : "Registar grupo"}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold text-slate-950">Grupos registados</h2>
          <div className="mt-4 space-y-3">
            {groups.map((group) => (
              <div key={group.id} className="rounded-lg bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <strong className="text-sm text-slate-900">{group.name}</strong>
                  <span className={group.permission_confirmed ? "text-xs font-semibold text-green-700" : "text-xs font-semibold text-amber-700"}>
                    {group.permission_confirmed ? "Autorização confirmada" : "Por confirmar"}
                  </span>
                </div>
                {group.notes && <p className="mt-1 text-xs text-slate-600">{group.notes}</p>}
              </div>
            ))}
            {groups.length === 0 && <p className="text-sm text-slate-500">Ainda não foram registados grupos.</p>}
          </div>
        </div>
      </section>

      <aside className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
        <strong>Limite operacional:</strong> a API oficial do WhatsApp não permite presumir que podemos publicar automaticamente em todos os grupos existentes. Esta primeira fase prepara a mensagem e mantém o envio sob controlo do operador. Facebook e Instagram ficam pendentes até a Rádio Relato autorizar a aplicação Meta.
      </aside>
    </div>
  );
}

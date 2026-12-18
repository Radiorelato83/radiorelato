import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type EventRow = {
  event_type: string;
  article_id: string | null;
  category_id: string | null;
  advertisement_id: string | null;
  traffic_source: string;
  device_type: string;
  session_id: string;
  page_path: string;
  created_at: string;
};

function countBy(rows: EventRow[], key: keyof EventRow) {
  const result = new Map<string, number>();
  for (const row of rows) {
    const value = String(row[key] ?? "unknown");
    result.set(value, (result.get(value) ?? 0) + 1);
  }
  return [...result.entries()].sort((a, b) => b[1] - a[1]);
}

export default async function EstatisticasPage({
  searchParams,
}: {
  searchParams: Promise<{ inicio?: string; fim?: string }>;
}) {
  const params = await searchParams;
  const now = new Date();
  const defaultStart = new Date(now);
  defaultStart.setDate(defaultStart.getDate() - 29);
  const start = params.inicio || defaultStart.toISOString().slice(0, 10);
  const end = params.fim || now.toISOString().slice(0, 10);
  const startAt = new Date(start + "T00:00:00.000Z").toISOString();
  const endAt = new Date(end + "T23:59:59.999Z").toISOString();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profileError || profile?.role !== "admin") {
    redirect("/admin/login?error=sem-permissao");
  }

  const { data, error } = await supabase
    .from("analytics_events")
    .select("event_type,article_id,category_id,advertisement_id,traffic_source,device_type,session_id,page_path,created_at")
    .gte("created_at", startAt).lte("created_at", endAt)
    .order("created_at", { ascending: false }).limit(10000);

  const events = (data ?? []) as EventRow[];
  const pageViews = events.filter((e) => e.event_type === "page_view").length;
  const articleViews = events.filter((e) => e.event_type === "article_view");
  const shares = events.filter((e) => e.event_type === "share").length;
  const sessions = new Set(events.map((e) => e.session_id)).size;
  const impressions = events.filter((e) => e.event_type === "ad_impression").length;
  const clicks = events.filter((e) => e.event_type === "ad_click").length;

  const articleCounts = new Map<string, number>();
  for (const event of articleViews) {
    if (event.article_id) articleCounts.set(event.article_id, (articleCounts.get(event.article_id) ?? 0) + 1);
  }
  const categoryCounts = new Map<string, number>();
  for (const event of articleViews) {
    if (event.category_id) categoryCounts.set(event.category_id, (categoryCounts.get(event.category_id) ?? 0) + 1);
  }

  const articleIds = [...articleCounts.keys()];
  const categoryIds = [...categoryCounts.keys()];
  const [{ data: articles }, { data: categories }] = await Promise.all([
    articleIds.length ? supabase.from("articles").select("id,title,slug").in("id", articleIds) : Promise.resolve({ data: [] as {id:string;title:string;slug:string}[] }),
    categoryIds.length ? supabase.from("categories").select("id,name").in("id", categoryIds) : Promise.resolve({ data: [] as {id:string;name:string}[] }),
  ]);
  const articleNames = new Map((articles ?? []).map((a) => [a.id, a.title]));
  const categoryNames = new Map((categories ?? []).map((c) => [c.id, c.name]));
  const topArticles = [...articleCounts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10);
  const topCategories = [...categoryCounts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10);

  const sourceLabels: Record<string,string> = { direct:"Directo", google:"Google", facebook:"Facebook", whatsapp:"WhatsApp", instagram:"Instagram", youtube:"YouTube", other:"Outras origens" };
  const deviceLabels: Record<string,string> = { mobile:"Telemóvel", desktop:"Computador", tablet:"Tablet", unknown:"Desconhecido" };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 md:px-6">
      <div className="mx-auto max-w-6xl">
        <Link href="/admin" className="text-sm font-semibold text-blue-800 hover:underline">← Painel administrativo</Link>
        <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-950">Estatísticas do portal</h1>
            <p className="mt-2 text-slate-600">Audiência, conteúdos, partilhas e desempenho publicitário.</p>
          </div>
          <form className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-sm">
            <label className="text-sm font-medium text-slate-700">De<input type="date" name="inicio" defaultValue={start} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"/></label>
            <label className="text-sm font-medium text-slate-700">Até<input type="date" name="fim" defaultValue={end} className="mt-1 block rounded-lg border border-slate-300 px-3 py-2"/></label>
            <button className="rounded-lg bg-blue-950 px-4 py-2.5 font-semibold text-white">Aplicar</button>
          </form>
        </header>

        {error && <p className="mt-6 rounded-lg bg-red-50 p-4 text-red-800">Não foi possível consultar os eventos. Confirme as permissões da tabela de estatísticas.</p>}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Visitas a páginas", pageViews],
            ["Visualizações de notícias", articleViews.length],
            ["Sessões anónimas", sessions],
            ["Partilhas registadas", shares],
          ].map(([label,value]) => <div key={label} className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-black tabular-nums text-slate-950">{value}</p></div>)}
        </section>

        <section className="mt-7 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Notícias mais lidas</h2>
            <ol className="mt-4 space-y-3">{topArticles.map(([id,count],i)=><li key={id} className="flex justify-between gap-4 border-b border-slate-100 pb-2 text-sm"><span>{i+1}. {articleNames.get(id) ?? "Artigo não disponível"}</span><strong>{count}</strong></li>)}{!topArticles.length&&<p className="text-sm text-slate-500">Ainda sem visualizações de notícias neste período.</p>}</ol>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Categorias com maior audiência</h2>
            <ol className="mt-4 space-y-3">{topCategories.map(([id,count],i)=><li key={id} className="flex justify-between gap-4 border-b border-slate-100 pb-2 text-sm"><span>{i+1}. {categoryNames.get(id) ?? "Categoria não disponível"}</span><strong>{count}</strong></li>)}{!topCategories.length&&<p className="text-sm text-slate-500">Ainda sem dados de categorias.</p>}</ol>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Origem do tráfego</h2>
            <ul className="mt-4 space-y-3">{countBy(events,"traffic_source").map(([key,count])=><li key={key} className="flex justify-between text-sm"><span>{sourceLabels[key] ?? key}</span><strong>{count}</strong></li>)}</ul>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Dispositivos</h2>
            <ul className="mt-4 space-y-3">{countBy(events,"device_type").map(([key,count])=><li key={key} className="flex justify-between text-sm"><span>{deviceLabels[key] ?? key}</span><strong>{count}</strong></li>)}</ul>
          </div>
        </section>

        <section className="mt-7 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Publicidade e parceiros</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div><p className="text-sm text-slate-500">Impressões registadas</p><p className="text-2xl font-black">{impressions}</p></div>
            <div><p className="text-sm text-slate-500">Cliques registados</p><p className="text-2xl font-black">{clicks}</p></div>
            <div><p className="text-sm text-slate-500">CTR</p><p className="text-2xl font-black">{impressions ? ((clicks / impressions) * 100).toFixed(2) : "0.00"}%</p></div>
          </div>
          <p className="mt-4 text-xs text-slate-500">A medição publicitária só apresentará resultados depois de os espaços publicitários pagos serem ligados ao sistema de eventos.</p>
        </section>

        <p className="mt-6 text-xs text-slate-500">Período: {start} a {end}. Os dados começam a ser recolhidos após a publicação da integração. O painel apresenta até 10.000 eventos por consulta.</p>
      </div>
    </main>
  );
}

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
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  landing_path: string | null;
  share_platform: string | null;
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

function angolaDate(value: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Luanda",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
}

function dayLabel(day: string) {
  const [year, month, date] = day.split("-");
  return new Intl.DateTimeFormat("pt-AO", {
    day: "2-digit",
    month: "short",
    timeZone: "Africa/Luanda",
  }).format(new Date(`${year}-${month}-${date}T12:00:00+01:00`));
}

export default async function EstatisticasPage({
  searchParams,
}: {
  searchParams: Promise<{ inicio?: string; fim?: string }>;
}) {
  const params = await searchParams;
  const now = new Date();
  const defaultEnd = angolaDate(now);
  const defaultStartDate = new Date(`${defaultEnd}T12:00:00+01:00`);
  defaultStartDate.setDate(defaultStartDate.getDate() - 29);
  const defaultStart = angolaDate(defaultStartDate);
  const start = /^\d{4}-\d{2}-\d{2}$/.test(params.inicio ?? "") ? params.inicio! : defaultStart;
  const end = /^\d{4}-\d{2}-\d{2}$/.test(params.fim ?? "") ? params.fim! : defaultEnd;
  const startAt = new Date(`${start}T00:00:00+01:00`).toISOString();
  const endAt = new Date(`${end}T23:59:59.999+01:00`).toISOString();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profileError || profile?.role !== "admin") {
    redirect("/admin/login?error=sem-permissao");
  }

  // Paginação explícita: evita o limite padrão de linhas da API e inclui todo o período.
  const events: EventRow[] = [];
  let offset = 0;
  const pageSize = 1000;
  let queryError: string | null = null;

  while (true) {
    const { data, error } = await supabase
      .from("analytics_events")
      .select("event_type,article_id,category_id,advertisement_id,traffic_source,device_type,session_id,page_path,utm_source,utm_medium,utm_campaign,landing_path,share_platform,created_at")
      .gte("created_at", startAt)
      .lte("created_at", endAt)
      .order("created_at", { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) {
      queryError = error.message;
      break;
    }
    const batch = (data ?? []) as EventRow[];
    events.push(...batch);
    if (batch.length < pageSize) break;
    offset += pageSize;
  }

  const pageViews = events.filter((e) => e.event_type === "page_view").length;
  const articleViews = events.filter((e) => e.event_type === "article_view");
  const shareEvents = events.filter((e) => e.event_type === "share");
  const shares = shareEvents.length;
  const sharePlatforms = countBy(shareEvents, "share_platform");
  const pageViewEvents = events.filter((e) => e.event_type === "page_view");
  const landingPages = countBy(pageViewEvents, "landing_path").slice(0, 10);
  const campaignSources = countBy(pageViewEvents.filter((e) => e.utm_campaign), "utm_campaign").slice(0, 10);
  const searches = events.filter((e) => e.event_type === "search").length;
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
  const adIds = [...new Set(events.map((e) => e.advertisement_id).filter((id): id is string => Boolean(id)))];
  const [{ data: articles }, { data: categories }, { data: advertisements }] = await Promise.all([
    articleIds.length ? supabase.from("articles").select("id,title").in("id", articleIds) : Promise.resolve({ data: [] as {id:string;title:string}[] }),
    categoryIds.length ? supabase.from("categories").select("id,name").in("id", categoryIds) : Promise.resolve({ data: [] as {id:string;name:string}[] }),
    adIds.length ? supabase.from("advertisements").select("id,title,advertiser_name,placement,is_active").in("id", adIds) : Promise.resolve({ data: [] as {id:string;title:string;advertiser_name:string;placement:string;is_active:boolean}[] }),
  ]);
  const articleNames = new Map((articles ?? []).map((a) => [a.id, a.title]));
  const categoryNames = new Map((categories ?? []).map((c) => [c.id, c.name]));
  const advertisementById = new Map((advertisements ?? []).map((ad) => [ad.id, ad]));
  const adPerformance = new Map<string, { impressions: number; clicks: number }>();
  const placementPerformance = new Map<string, { impressions: number; clicks: number }>();
  for (const event of events) {
    if (event.event_type !== "ad_impression" && event.event_type !== "ad_click") continue;
    const key = event.event_type === "ad_impression" ? "impressions" : "clicks";
    if (event.advertisement_id) {
      const current = adPerformance.get(event.advertisement_id) ?? { impressions: 0, clicks: 0 };
      current[key]++;
      adPerformance.set(event.advertisement_id, current);
    }
    const placement = event.page_path.startsWith("/girabola") ? "girabola" : event.page_path.startsWith("/modalidades") ? "modalidades" : event.page_path.startsWith("/noticias/") ? "article" : "home";
    const currentPlacement = placementPerformance.get(placement) ?? { impressions: 0, clicks: 0 };
    currentPlacement[key]++;
    placementPerformance.set(placement, currentPlacement);
  }
  const placementLabels: Record<string, string> = { home: "Página inicial", article: "Notícias", girabola: "Girabola", modalidades: "Modalidades" };
  const campaignRows = [...adPerformance.entries()].map(([id, stats]) => ({ id, stats, ad: advertisementById.get(id) })).sort((a, b) => b.stats.impressions - a.stats.impressions || b.stats.clicks - a.stats.clicks);
  const topArticles = [...articleCounts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10);
  const topCategories = [...categoryCounts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10);
  const topPages = countBy(events.filter((e) => e.event_type === "page_view"), "page_path").slice(0,10);

  const daily = new Map<string, { pages: number; articles: number }>();
  for (const event of events) {
    const day = angolaDate(new Date(event.created_at));
    const item = daily.get(day) ?? { pages: 0, articles: 0 };
    if (event.event_type === "page_view") item.pages++;
    if (event.event_type === "article_view") item.articles++;
    daily.set(day, item);
  }
  const days: string[] = [];
  const cursor = new Date(`${start}T12:00:00+01:00`);
  const lastDay = new Date(`${end}T12:00:00+01:00`);
  while (cursor <= lastDay && days.length < 93) {
    days.push(angolaDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  const dailyRows = days.map((day) => ({ day, ... (daily.get(day) ?? { pages: 0, articles: 0 }) }));
  const maxDaily = Math.max(1, ...dailyRows.map((d) => d.pages + d.articles));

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

        {queryError && <p className="mt-6 rounded-lg bg-red-50 p-4 text-red-800">Não foi possível consultar os eventos: {queryError}</p>}

        <section className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Visitas a páginas", pageViews],
            ["Visualizações de notícias", articleViews.length],
            ["Sessões anónimas", sessions],
            ["Partilhas registadas", shares],
            ["Pesquisas", searches],
          ].map(([label,value]) => <div key={label} className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-black tabular-nums text-slate-950">{value}</p></div>)}
        </section>

        <section className="mt-7 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Evolução diária da audiência</h2>
          <div className="mt-5 flex h-52 items-end gap-1 overflow-x-auto border-b border-slate-200 pb-2">
            {dailyRows.map((d) => {
              const total = d.pages + d.articles;
              const height = total ? Math.max(4, (total / maxDaily) * 100) : 0;
              return <div key={d.day} title={`${d.day}: ${d.pages} páginas, ${d.articles} notícias`} className="flex h-full min-w-5 flex-1 flex-col justify-end">
                <div className="w-full rounded-t bg-blue-900" style={{height: `${height}%`}} />
              </div>;
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
            <span><span className="mr-2 inline-block h-2.5 w-2.5 rounded-sm bg-blue-900" />Páginas + notícias (altura da coluna)</span>
            <span>{dailyRows.length} dias no período</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {dailyRows.filter((d) => d.pages || d.articles).slice(-8).map((d) => <div key={d.day} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"><span>{dayLabel(d.day)}</span><strong>{d.pages + d.articles}</strong></div>)}
          </div>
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
            <h2 className="text-lg font-bold text-slate-900">Páginas mais visitadas</h2>
            <ol className="mt-4 space-y-3">{topPages.map(([path,count],i)=><li key={path} className="flex justify-between gap-4 border-b border-slate-100 pb-2 text-sm"><span className="break-all">{i+1}. {path}</span><strong>{count}</strong></li>)}{!topPages.length&&<p className="text-sm text-slate-500">Ainda sem visitas registadas.</p>}</ol>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Origem do tráfego</h2>
            <ul className="mt-4 space-y-3">{countBy(pageViewEvents,"traffic_source").map(([key,count])=><li key={key} className="flex justify-between text-sm"><span>{sourceLabels[key] ?? key}</span><strong>{count}</strong></li>)}</ul>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Dispositivos</h2>
            <ul className="mt-4 space-y-3">{countBy(pageViewEvents,"device_type").map(([key,count])=><li key={key} className="flex justify-between text-sm"><span>{deviceLabels[key] ?? key}</span><strong>{count}</strong></li>)}</ul>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Páginas de entrada</h2>
            <p className="mt-1 text-xs text-slate-500">Primeira página visitada em cada sessão registada.</p>
            <ol className="mt-4 space-y-3">{landingPages.map(([path,count],i)=><li key={path} className="flex justify-between gap-3 border-b border-slate-100 pb-2 text-sm"><span className="break-all">{i+1}. {path}</span><strong>{count}</strong></li>)}{!landingPages.length&&<p className="text-sm text-slate-500">Sem páginas de entrada registadas neste período.</p>}</ol>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Campanhas de divulgação</h2>
            <p className="mt-1 text-xs text-slate-500">Campanhas identificadas através de ligações com parâmetros UTM.</p>
            <ul className="mt-4 space-y-3">{campaignSources.map(([name,count])=><li key={name} className="flex justify-between gap-3 text-sm"><span>{name}</span><strong>{count}</strong></li>)}{!campaignSources.length&&<p className="text-sm text-slate-500">Ainda não existem campanhas UTM identificadas.</p>}</ul>
          </div>
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Acções de partilha por canal</h2>
            <p className="mt-1 text-xs text-slate-500">Cliques e acções iniciadas nos botões de partilha; não representam confirmação de publicação nas redes.</p>
            <ul className="mt-4 space-y-3">{sharePlatforms.map(([key,count])=><li key={key} className="flex justify-between text-sm"><span>{{facebook:"Facebook",whatsapp:"WhatsApp",copy_link:"Cópia do link",copy_publication:"Cópia da publicação",native:"Partilha do dispositivo"}[key] ?? key}</span><strong>{count}</strong></li>)}{!sharePlatforms.length&&<p className="text-sm text-slate-500">Sem acções de partilha registadas neste período.</p>}</ul>
          </div>
        </section>

        <section className="mt-7 rounded-xl bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Publicidade e parceiros</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div><p className="text-sm text-slate-500">Impressões registadas</p><p className="text-2xl font-black">{impressions}</p></div>
            <div><p className="text-sm text-slate-500">Cliques registados</p><p className="text-2xl font-black">{clicks}</p></div>
            <div><p className="text-sm text-slate-500">CTR global</p><p className="text-2xl font-black">{impressions ? ((clicks / impressions) * 100).toFixed(2) : "0.00"}%</p></div>
          </div>
          <h3 className="mt-7 font-bold text-slate-900">Desempenho por campanha</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead><tr className="border-b text-xs text-slate-500"><th className="py-2 pr-3">Campanha / anunciante</th><th className="py-2 px-3">Impressões</th><th className="py-2 px-3">Cliques</th><th className="py-2 px-3">CTR</th></tr></thead>
              <tbody>{campaignRows.map(({id,stats,ad}) => <tr key={id} className="border-b border-slate-100"><td className="py-3 pr-3"><strong>{ad?.title ?? "Campanha não disponível"}</strong><span className="block text-xs text-slate-500">{ad?.advertiser_name ?? "Anunciante não disponível"} · {ad?.is_active ? "Activa" : "Inactiva"}</span></td><td className="px-3 py-3 tabular-nums">{stats.impressions}</td><td className="px-3 py-3 tabular-nums">{stats.clicks}</td><td className="px-3 py-3 tabular-nums">{stats.impressions ? ((stats.clicks / stats.impressions) * 100).toFixed(2) : "0.00"}%</td></tr>)}{!campaignRows.length && <tr><td colSpan={4} className="py-4 text-sm text-slate-500">Ainda não existem resultados associados a campanhas neste período.</td></tr>}</tbody>
            </table>
          </div>
          <h3 className="mt-7 font-bold text-slate-900">Desempenho por posição</h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[...placementPerformance.entries()].sort((a,b)=>b[1].impressions-a[1].impressions).map(([placement,stats]) => <div key={placement} className="rounded-lg bg-slate-50 p-3"><p className="font-semibold">{placementLabels[placement] ?? placement}</p><p className="mt-1 text-sm text-slate-600">{stats.impressions} impressões · {stats.clicks} cliques · CTR {stats.impressions ? ((stats.clicks / stats.impressions) * 100).toFixed(2) : "0.00"}%</p></div>)}
            {!placementPerformance.size && <p className="text-sm text-slate-500">Sem dados de posições neste período.</p>}
          </div>
          <p className="mt-4 text-xs text-slate-500">Os resultados são calculados com os eventos efectivamente recolhidos no período seleccionado. O CTR é a proporção de cliques em relação às impressões; amostras pequenas não representam ainda uma tendência comercial.</p>
        </section>

        <p className="mt-6 text-xs text-slate-500">Período: {start} a {end} (hora de Angola). A recolha começou após a publicação da integração; não existem dados retroactivos. Total consultado: {events.length.toLocaleString("pt-AO")} eventos.</p>
      </div>
    </main>
  );
}

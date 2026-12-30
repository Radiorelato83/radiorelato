import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DistributionConsole from "@/components/admin/DistributionConsole";

export const dynamic = "force-dynamic";

export default async function DistribuicaoPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    redirect("/admin/login?error=sem-permissao");
  }

  const [{ data: jobs, error: jobsError }, { data: groups, error: groupsError }] = await Promise.all([
    supabase
      .from("distribution_jobs")
      .select("id,platform,status,target_path,last_error,created_at,articles(title,slug,excerpt,image_url)")
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("distribution_groups")
      .select("id,name,notes,permission_confirmed,is_active")
      .eq("is_active", true)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 md:px-6">
      <div className="mx-auto max-w-6xl">
        <Link href="/admin" className="text-sm font-semibold text-blue-800 hover:underline">
          ← Painel administrativo
        </Link>
        <header className="mb-7 mt-4">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">Rádio Relato</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Distribuição multiplataforma</h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Acompanhe a preparação das publicações e organize os grupos autorizados para divulgação no WhatsApp.
          </p>
        </header>
        {jobsError && <p className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-800">Não foi possível carregar a fila de distribuição. Confirme se a migração da base de dados já foi aplicada.</p>}
        {groupsError && <p className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-800">Não foi possível carregar os grupos registados.</p>}
        <DistributionConsole initialJobs={(jobs ?? []) as never} initialGroups={(groups ?? []) as never} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/admin/alcance" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">Alcance digital</Link>
          <Link href="/admin/estatisticas" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">Estatísticas</Link>
        </div>
      </div>
    </main>
  );
}

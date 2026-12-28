import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ReachLinkBuilder from "@/components/admin/ReachLinkBuilder";

export const dynamic = "force-dynamic";

export default async function AlcancePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || profile?.role !== "admin") {
    redirect("/admin/login?error=sem-permissao");
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 md:px-6">
      <div className="mx-auto max-w-5xl">
        <Link href="/admin" className="text-sm font-semibold text-blue-800 hover:underline">
          ← Painel administrativo
        </Link>
        <header className="mb-7 mt-4">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">Rádio Relato</p>
          <h1 className="mt-1 text-3xl font-black text-slate-950">Alcance digital</h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Crie ligações identificadas para acompanhar as visitas que chegam ao portal através das redes sociais.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/admin/estatisticas" className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">
              Ver estatísticas
            </Link>
          </div>
        </header>
        <ReachLinkBuilder />
      </div>
    </main>
  );
}

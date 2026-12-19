import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdvertisementManager from "./AdvertisementManager";

export const dynamic = "force-dynamic";

export default async function PublicidadePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profileError || profile?.role !== "admin") {
    redirect("/admin/login?error=sem-permissao");
  }

  const { data: advertisements, error } = await supabase
    .from("advertisements")
    .select("id,title,advertiser_name,image_url,target_url,placement,is_active,starts_at,ends_at,display_order,created_at")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Não foi possível carregar os anúncios: ${error.message}`);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 md:px-6">
      <div className="mx-auto max-w-6xl">
        <Link href="/admin" className="text-sm font-semibold text-blue-800 hover:underline">← Painel editorial</Link>
        <header className="mt-4">
          <h1 className="text-3xl font-black text-slate-950">Gestão de publicidade</h1>
          <p className="mt-2 max-w-3xl text-slate-600">Registe campanhas comerciais, defina onde aparecem e controle a sua publicação. Os anúncios ficam desactivados até serem activados pelo administrador.</p>
        </header>
        <div className="mt-8"><AdvertisementManager advertisements={advertisements ?? []} /></div>
      </div>
    </main>
  );
}

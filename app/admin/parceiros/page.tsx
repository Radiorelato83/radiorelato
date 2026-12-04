
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PartnerManager from "./PartnerManager";

export const dynamic = "force-dynamic";

export default async function ParceirosPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    redirect("/admin/login?error=sem-permissao");
  }

  const { data: partners, error } = await supabase
    .from("partners")
    .select(
      "id, name, description, logo_url, website_url, is_active, display_order"
    )
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw new Error(
      `Não foi possível carregar os parceiros: ${error.message}`
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6">
      <div className="mb-8">
        <a
          href="/admin"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          ← Voltar ao painel
        </a>

        <h1 className="mt-4 text-3xl font-bold text-slate-900">
          Gestão de parceiros
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Adicione, edite, organize e controle a apresentação dos parceiros
          da Rádio Relato.
        </p>
      </div>

      <PartnerManager partners={partners ?? []} />
    </main>
  );
}

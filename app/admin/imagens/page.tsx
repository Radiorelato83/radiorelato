
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ImageLibraryManager from "./ImageLibraryManager";

export const dynamic = "force-dynamic";

export default async function AdminImagesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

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
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <header>
          <Link
            href="/admin"
            className="text-sm font-medium text-blue-800 underline"
          >
            ← Painel editorial
          </Link>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Biblioteca de imagens
          </h1>

          <p className="mt-2 text-slate-600">
            Carregue, consulte e organize as imagens editoriais da Rádio Relato.
          </p>
        </header>

        <div className="mt-8">
          <ImageLibraryManager />
        </div>
      </div>
    </main>
  );
}

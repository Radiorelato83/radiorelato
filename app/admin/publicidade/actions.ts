"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (error || profile?.role !== "admin") redirect("/admin/login?error=sem-permissao");
  return supabase;
}

function safeUrl(value: string, required: boolean, label: string) {
  if (!value) {
    if (required) throw new Error(`${label} é obrigatório.`);
    return null;
  }
  try {
    const parsed = new URL(value);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    return value;
  } catch {
    throw new Error(`O endereço de ${label} não é válido.`);
  }
}

function formValues(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const advertiser_name = String(formData.get("advertiser_name") ?? "").trim();
  const image_url = String(formData.get("image_url") ?? "").trim();
  const target_url = String(formData.get("target_url") ?? "").trim();
  const placement = String(formData.get("placement") ?? "");
  const display_order = Number(formData.get("display_order") ?? 0);
  const startsRaw = String(formData.get("starts_at") ?? "").trim();
  const endsRaw = String(formData.get("ends_at") ?? "").trim();
  const starts_at = startsRaw ? new Date(startsRaw).toISOString() : null;
  const ends_at = endsRaw ? new Date(endsRaw).toISOString() : null;
  const allowed = ["home_top", "home_middle", "home_bottom", "article", "girabola", "modalidades", "player"];
  if (!title || title.length > 160) throw new Error("O título deve ter entre 1 e 160 caracteres.");
  if (!advertiser_name || advertiser_name.length > 160) throw new Error("Indique o nome do anunciante.");
  if (!allowed.includes(placement)) throw new Error("Seleccione uma localização válida.");
  if (!Number.isInteger(display_order) || display_order < 0) throw new Error("A ordem deve ser um número inteiro positivo.");
  if (starts_at && ends_at && new Date(ends_at) <= new Date(starts_at)) throw new Error("A data final deve ser posterior à data inicial.");
  return {
    title, advertiser_name,
    image_url: safeUrl(image_url, true, "imagem")!,
    target_url: safeUrl(target_url, false, "destino"),
    placement, display_order, starts_at, ends_at,
    is_active: false,
    updated_at: new Date().toISOString(),
  };
}

function refresh() {
  revalidatePath("/admin/publicidade");
  revalidatePath("/");
  revalidatePath("/noticias");
  revalidatePath("/girabola");
  revalidatePath("/modalidades");
}

export async function criarAnuncio(formData: FormData) {
  const supabase = await verifyAdmin();
  const { error } = await supabase.from("advertisements").insert(formValues(formData));
  if (error) throw new Error(`Não foi possível registar o anúncio: ${error.message}`);
  refresh();
  redirect("/admin/publicidade?sucesso=criado");
}

export async function alterarEstadoAnuncio(formData: FormData) {
  const supabase = await verifyAdmin();
  const id = String(formData.get("id") ?? "").trim();
  const is_active = String(formData.get("is_active") ?? "") === "true";
  if (!id) throw new Error("Anúncio inválido.");
  const { error } = await supabase.from("advertisements")
    .update({ is_active, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw new Error(`Não foi possível alterar o estado: ${error.message}`);
  refresh();
  redirect("/admin/publicidade?sucesso=estado");
}

export async function eliminarAnuncio(formData: FormData) {
  const supabase = await verifyAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Anúncio inválido.");
  const { error } = await supabase.from("advertisements").delete().eq("id", id);
  if (error) throw new Error(`Não foi possível eliminar o anúncio: ${error.message}`);
  refresh();
  redirect("/admin/publicidade?sucesso=eliminado");
}

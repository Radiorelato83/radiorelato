"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function verifyAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || profile?.role !== "admin") {
    redirect("/admin/login?error=sem-permissao");
  }

  return supabase;
}

function actualizarPaginas() {
  revalidatePath("/admin");
  revalidatePath("/admin/parceiros");
  revalidatePath("/");
}

function validarUrl(value: string, campo: string, obrigatorio = false) {
  if (!value) {
    if (obrigatorio) {
      throw new Error(`${campo} é obrigatório.`);
    }
    return null;
  }

  if (value.startsWith("/")) {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error();
    }

    return value;
  } catch {
    throw new Error(`O endereço indicado em ${campo} não é válido.`);
  }
}

function obterDados(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const description =
    String(formData.get("description") ?? "").trim() || null;
  const logoUrl = String(formData.get("logo_url") ?? "").trim();
  const websiteUrl = String(formData.get("website_url") ?? "").trim();
  const rawOrder = String(formData.get("display_order") ?? "0").trim();
  const displayOrder = Number(rawOrder);
  const isActive = formData.get("is_active") === "on";

  if (!name || name.length > 150) {
    throw new Error("O nome deve ter entre 1 e 150 caracteres.");
  }

  if (description && description.length > 500) {
    throw new Error("A descrição não pode ultrapassar 500 caracteres.");
  }

  if (!Number.isInteger(displayOrder) || displayOrder < 0 || displayOrder > 9999) {
    throw new Error("A ordem deve ser um número inteiro entre 0 e 9999.");
  }

  return {
    name,
    description,
    logo_url: validarUrl(logoUrl, "Logótipo", true),
    website_url: validarUrl(websiteUrl, "Ligação"),
    is_active: isActive,
    display_order: displayOrder,
    updated_at: new Date().toISOString(),
  };
}

export async function criarParceiro(formData: FormData) {
  const supabase = await verifyAdmin();
  const dados = obterDados(formData);

  const { error } = await supabase.from("partners").insert(dados);

  if (error) {
    throw new Error(`Não foi possível criar o parceiro: ${error.message}`);
  }

  actualizarPaginas();
  redirect("/admin/parceiros?sucesso=criado");
}

export async function editarParceiro(formData: FormData) {
  const supabase = await verifyAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    throw new Error("Identificador do parceiro inválido.");
  }

  const dados = obterDados(formData);

  const { error } = await supabase
    .from("partners")
    .update(dados)
    .eq("id", id);

  if (error) {
    throw new Error(`Não foi possível actualizar o parceiro: ${error.message}`);
  }

  actualizarPaginas();
  redirect("/admin/parceiros?sucesso=actualizado");
}

export async function alterarEstadoParceiro(formData: FormData) {
  const supabase = await verifyAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const isActive = String(formData.get("is_active") ?? "") === "true";

  if (!id) {
    throw new Error("Identificador do parceiro inválido.");
  }

  const { error } = await supabase
    .from("partners")
    .update({
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(`Não foi possível alterar o estado: ${error.message}`);
  }

  actualizarPaginas();
  redirect("/admin/parceiros?sucesso=estado");
}

export async function ordenarParceiro(formData: FormData) {
  const supabase = await verifyAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const rawOrder = String(formData.get("display_order") ?? "").trim();
  const displayOrder = Number(rawOrder);

  if (!id) {
    throw new Error("Identificador do parceiro inválido.");
  }

  if (
    rawOrder === "" ||
    !Number.isInteger(displayOrder) ||
    displayOrder < 0 ||
    displayOrder > 9999
  ) {
    throw new Error("A ordem deve ser um número inteiro entre 0 e 9999.");
  }

  const { error } = await supabase
    .from("partners")
    .update({
      display_order: displayOrder,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(`Não foi possível alterar a ordem: ${error.message}`);
  }

  actualizarPaginas();
  redirect("/admin/parceiros?sucesso=ordem");
}

export async function eliminarParceiro(formData: FormData) {
  const supabase = await verifyAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    throw new Error("Identificador do parceiro inválido.");
  }

  const { error } = await supabase
    .from("partners")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`Não foi possível eliminar o parceiro: ${error.message}`);
  }

  // A imagem permanece na biblioteca de ficheiros.
  actualizarPaginas();
  redirect("/admin/parceiros?sucesso=eliminado");
}
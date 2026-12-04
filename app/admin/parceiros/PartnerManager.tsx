
"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  alterarEstadoParceiro,
  criarParceiro,
  editarParceiro,
  eliminarParceiro,
  ordenarParceiro,
} from "./actions";
import { createClient } from "@/lib/supabase/client";

type Partner = {
  id: string;
  name: string;
  description: string | null;
  logo_url: string;
  website_url: string | null;
  is_active: boolean;
  display_order: number;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export default function PartnerManager({
  partners,
}: {
  partners: Partner[];
}) {
  const [editing, setEditing] = useState<Partner | null>(null);
  const [logoUrl, setLogoUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function uploadLogo(file?: File) {
    if (!file) return;

    setMessage("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setMessage("Formato inválido. Utilize JPG, PNG, WebP ou AVIF.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setMessage("A imagem não pode ultrapassar 10 MB.");
      return;
    }

    setUploading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Sessão expirada. Entre novamente no painel.");
      }

      const safeName = file.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9.-]/g, "-");

      const path = `partners/${Date.now()}-${user.id}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("editorial-images")
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data } = supabase.storage
        .from("editorial-images")
        .getPublicUrl(path);

      setLogoUrl(data.publicUrl);
      setMessage("Logótipo carregado. Guarde o parceiro para confirmar.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar o logótipo."
      );
    } finally {
      setUploading(false);
    }
  }

  function iniciarEdicao(partner: Partner) {
    setEditing(partner);
    setLogoUrl(partner.logo_url);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicao() {
    setEditing(null);
    setLogoUrl("");
    setMessage("");
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
        <h2 className="mb-6 text-xl font-bold text-slate-900">
          {editing ? "Editar parceiro" : "Adicionar parceiro"}
        </h2>

        <form
          action={editing ? editarParceiro : criarParceiro}
          className="space-y-5"
          onSubmit={(event) => {
            if (!logoUrl) {
              event.preventDefault();
              setMessage("Carregue ou indique o logótipo do parceiro.");
            }
          }}
        >
          {editing && (
            <input type="hidden" name="id" value={editing.id} />
          )}

          <input type="hidden" name="logo_url" value={logoUrl} />

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Nome do parceiro *
              </span>
              <input
                name="name"
                required
                maxLength={150}
                defaultValue={editing?.name ?? ""}
                placeholder="Nome do parceiro"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Website ou rede social
              </span>
              <input
                name="website_url"
                type="url"
                defaultValue={editing?.website_url ?? ""}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-600"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">
              Descrição
            </span>
            <textarea
              name="description"
              rows={3}
              maxLength={500}
              defaultValue={editing?.description ?? ""}
              placeholder="Breve apresentação do parceiro"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-600"
            />
          </label>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Carregar logótipo
              </label>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(event) => uploadLogo(event.target.files?.[0])}
                className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700"
              />
              <p className="mt-2 text-xs text-slate-500">
                JPG, PNG, WebP ou AVIF. Máximo 10 MB.
              </p>
            </div>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Ordem de apresentação
              </span>
              <input
                name="display_order"
                type="number"
                min="0"
                max="9999"
                defaultValue={editing?.display_order ?? 0}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-blue-600"
              />
            </label>
          </div>

          {logoUrl && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                Pré-visualização do logótipo
              </p>
              <div className="relative h-28 w-64 max-w-full">
                <Image
                  src={logoUrl}
                  alt="Pré-visualização do logótipo"
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setLogoUrl("");
                  if (fileRef.current) fileRef.current.value = "";
                }}
                className="mt-3 text-sm font-medium text-red-600 hover:underline"
              >
                Retirar logótipo
              </button>
            </div>
          )}

          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={editing ? editing.is_active : true}
              className="h-4 w-4 accent-blue-700"
            />
            Parceiro activo e visível no portal
          </label>

          {message && (
            <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
              {message}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={uploading}
              className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading
                ? "A carregar logótipo..."
                : editing
                  ? "Guardar alterações"
                  : "Adicionar parceiro"}
            </button>

            {editing && (
              <button
                type="button"
                onClick={cancelarEdicao}
                className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancelar edição
              </button>
            )}
          </div>
        </form>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">
            Parceiros registados
          </h2>
          <span className="text-sm text-slate-500">
            {partners.length} parceiro(s)
          </span>
        </div>

        {partners.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            Ainda não existem parceiros registados.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {partners.map((partner) => (
              <article
                key={partner.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <div className="relative h-20 w-28 shrink-0 rounded-lg bg-slate-50">
                    {partner.logo_url ? (
                      <Image
                        src={partner.logo_url}
                        alt={partner.name}
                        fill
                        unoptimized
                        className="object-contain p-2"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">
                        Sem logótipo
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-900">
                      {partner.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                      {partner.description || "Sem descrição."}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Ordem: {partner.display_order}
                    </p>
                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        partner.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {partner.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => iniciarEdicao(partner)}
                    className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                  >
                    Editar
                  </button>

                  <form action={alterarEstadoParceiro}>
                    <input type="hidden" name="id" value={partner.id} />
                    <input
                      type="hidden"
                      name="is_active"
                      value={String(!partner.is_active)}
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      {partner.is_active ? "Desactivar" : "Activar"}
                    </button>
                  </form>

                  <form action={ordenarParceiro} className="flex gap-2">
                    <input type="hidden" name="id" value={partner.id} />
                    <input
                      type="number"
                      name="display_order"
                      min="0"
                      max="9999"
                      defaultValue={partner.display_order}
                      aria-label={`Ordem de ${partner.name}`}
                      className="w-20 rounded-lg border border-slate-300 px-2 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      Ordenar
                    </button>
                  </form>

                  <form
                    action={eliminarParceiro}
                    onSubmit={(event) => {
                      if (
                        !window.confirm(
                          `Tem a certeza de que pretende eliminar ${partner.name}? O ficheiro do logótipo permanecerá na biblioteca.`
                        )
                      ) {
                        event.preventDefault();
                      }
                    }}
                  >
                    <input type="hidden" name="id" value={partner.id} />
                    <button
                      type="submit"
                      className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                    >
                      Eliminar
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

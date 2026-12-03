
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LibraryImage = {
  name: string;
  created_at: string | null;
  url: string;
};

const BUCKET = "editorial-images";
const FOLDER = "library";
const MAX_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export default function ImageLibraryManager() {
  const [images, setImages] = useState<LibraryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const supabase = useMemo(() => createClient(), []);

  const showMessage = (
    text: string,
    type: "success" | "error" = "success"
  ) => {
    setMessage(text);
    setMessageType(type);
  };

  const verifyAdmin = useCallback(async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("Sessão expirada. Volta a entrar no painel.");
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (error || profile?.role !== "admin") {
      throw new Error("Não tens autorização para gerir imagens.");
    }

    return user;
  }, [supabase]);

  const loadImages = useCallback(async () => {
    setLoading(true);

    try {
      await verifyAdmin();

      const { data, error } = await supabase.storage
        .from(BUCKET)
        .list(FOLDER, {
          limit: 100,
          sortBy: { column: "created_at", order: "desc" },
        });

      if (error) throw error;

      const files = (data ?? []).filter(
        (file) => file.name && file.name !== ".emptyFolderPlaceholder"
      );

      const result = files.map((file) => {
        const path = `${FOLDER}/${file.name}`;
        const { data: publicData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(path);

        return {
          name: file.name,
          created_at: file.created_at ?? null,
          url: publicData.publicUrl,
        };
      });

      setImages(result);
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar a biblioteca.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [supabase, verifyAdmin]);

  useEffect(() => {
    void loadImages();
  }, [loadImages]);

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const input = form.elements.namedItem("image") as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      showMessage("Selecciona uma imagem.", "error");
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      showMessage("Formato inválido. Usa JPG, PNG, WebP ou AVIF.", "error");
      return;
    }

    if (file.size > MAX_SIZE) {
      showMessage("A imagem não pode ultrapassar 10 MB.", "error");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const user = await verifyAdmin();

      const safeName = file.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9.-]/g, "-");

      const filePath = `${FOLDER}/${Date.now()}-${user.id}-${safeName}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (error) throw error;

      showMessage("Imagem carregada com sucesso.");
      form.reset();
      await loadImages();
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar a imagem.",
        "error"
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(image: LibraryImage) {
    const confirmed = window.confirm(
      `Queres eliminar definitivamente a imagem "${image.name}"?`
    );

    if (!confirmed) return;

    setDeleting(image.name);
    setMessage("");

    try {
      await verifyAdmin();

      const { error } = await supabase.storage
        .from(BUCKET)
        .remove([`${FOLDER}/${image.name}`]);

      if (error) throw error;

      setImages((current) =>
        current.filter((item) => item.name !== image.name)
      );

      showMessage("Imagem eliminada com sucesso.");
    } catch (error) {
      showMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível eliminar a imagem.",
        "error"
      );
    } finally {
      setDeleting(null);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      showMessage("Endereço da imagem copiado.");
    } catch {
      showMessage("Não foi possível copiar o endereço.", "error");
    }
  }

  return (
    <section className="space-y-6">
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-900">
          Carregar nova imagem
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Formatos JPG, PNG, WebP e AVIF. Tamanho máximo: 10 MB.
        </p>

        <form onSubmit={handleUpload} className="mt-5 flex flex-col gap-4 sm:flex-row">
          <input
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp,image/avif"
            required
            disabled={uploading}
            className="block w-full rounded-lg border border-slate-300 p-3 text-sm"
          />

          <button
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-blue-950 px-5 py-3 font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
          >
            {uploading ? "A carregar..." : "Carregar imagem"}
          </button>
        </form>
      </div>

      {message && (
        <p
          role="status"
          className={`rounded-lg p-4 ${
            messageType === "success"
              ? "bg-green-50 text-green-800"
              : "bg-red-50 text-red-800"
          }`}
        >
          {message}
        </p>
      )}

      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Imagens da biblioteca
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {images.length} imagem(ns) carregada(s) nesta listagem.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadImages()}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Actualizar
          </button>
        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-500">
            A carregar imagens...
          </p>
        ) : images.length === 0 ? (
          <p className="py-10 text-center text-slate-500">
            Ainda não existem imagens nesta biblioteca.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <article
                key={image.name}
                className="overflow-hidden rounded-xl border border-slate-200"
              >
                <div className="flex aspect-video items-center justify-center bg-slate-100">
                  <img
                    src={image.url}
                    alt={image.name}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                </div>

                <div className="space-y-3 p-4">
                  <p className="break-all text-sm font-medium text-slate-800">
                    {image.name}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void copyUrl(image.url)}
                      className="rounded-lg bg-blue-950 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-900"
                    >
                      Copiar endereço
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(image)}
                      disabled={deleting === image.name}
                      className="rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      {deleting === image.name ? "A eliminar..." : "Eliminar"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}


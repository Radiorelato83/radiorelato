
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LibraryImage = {
  name: string;
  url: string;
};

type Props = {
  value: string;
  onChange: (url: string) => void;
};

const BUCKET = "editorial-images";
const FOLDER = "library";

export default function ImageLibraryPicker({ value, onChange }: Props) {
  const [images, setImages] = useState<LibraryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  const loadImages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Sessão expirada. Volte a entrar no painel.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError || profile?.role !== "admin") {
        throw new Error("Não tem autorização para consultar as imagens.");
      }

      const { data, error: listError } = await supabase.storage
        .from(BUCKET)
        .list(FOLDER, {
          limit: 100,
          sortBy: { column: "created_at", order: "desc" },
        });

      if (listError) throw listError;

      const result = (data ?? [])
        .filter(
          (file) => file.name && file.name !== ".emptyFolderPlaceholder"
        )
        .map((file) => {
          const path = `${FOLDER}/${file.name}`;
          const { data: publicData } = supabase.storage
            .from(BUCKET)
            .getPublicUrl(path);

          return {
            name: file.name,
            url: publicData.publicUrl,
          };
        });

      setImages(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar a biblioteca."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    if (open) void loadImages();
  }, [open, loadImages]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="rounded-lg bg-blue-950 px-4 py-3 font-semibold text-white hover:bg-blue-900"
        >
          {open ? "Fechar biblioteca" : "Seleccionar imagem da biblioteca"}
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Retirar imagem
          </button>
        )}
      </div>

      {value && (
        <div className="max-w-md overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 text-sm font-medium text-slate-700">
            Pré-visualização da imagem seleccionada
          </p>
          <img
            src={value}
            alt="Imagem seleccionada para o artigo"
            className="max-h-56 w-full rounded object-contain"
          />
        </div>
      )}

      {open && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-900">
              Biblioteca de imagens
            </h3>

            <button
              type="button"
              onClick={() => void loadImages()}
              disabled={loading}
              className="text-sm font-medium text-blue-800 underline disabled:opacity-50"
            >
              Actualizar
            </button>
          </div>

          {loading ? (
            <p className="py-6 text-center text-slate-600">
              A carregar imagens...
            </p>
          ) : error ? (
            <p role="alert" className="py-4 text-sm text-red-700">
              {error}
            </p>
          ) : images.length === 0 ? (
            <p className="py-6 text-center text-slate-600">
              Ainda não existem imagens na biblioteca.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((image) => {
                const selected = value === image.url;

                return (
                  <article
                    key={image.name}
                    className={`overflow-hidden rounded-lg border bg-white ${
                      selected
                        ? "border-blue-700 ring-2 ring-blue-700"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex aspect-video items-center justify-center bg-slate-100">
                      <img
                        src={image.url}
                        alt={image.name}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </div>

                    <div className="space-y-2 p-2">
                      <p
                        className="break-all text-xs text-slate-600"
                        title={image.name}
                      >
                        {image.name}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          onChange(image.url);
                          setOpen(false);
                        }}
                        className={`w-full rounded-md px-2 py-2 text-xs font-semibold ${
                          selected
                            ? "bg-green-700 text-white"
                            : "bg-blue-950 text-white hover:bg-blue-900"
                        }`}
                      >
                        {selected ? "Imagem seleccionada" : "Seleccionar imagem"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

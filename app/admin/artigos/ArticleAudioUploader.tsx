
"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  value: string;
  onChange: (url: string) => void;
};

const BUCKET = "article-audio";
const MAX_SIZE = 50 * 1024 * 1024;

const ALLOWED_TYPES = [
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/mp4",
  "audio/aac",
  "audio/webm",
  "audio/x-m4a",
];

export default function ArticleAudioUploader({ value, onChange }: Props) {
  const supabase = useMemo(() => createClient(), []);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(file: File) {
    setError("");

    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowedExtensions = ["mp3", "wav", "ogg", "m4a", "aac", "webm"];

    if (
      !ALLOWED_TYPES.includes(file.type) &&
      !allowedExtensions.includes(extension || "")
    ) {
      setError("Formato não permitido. Utilize MP3, WAV, OGG, M4A, AAC ou WebM.");
      return;
    }

    if (file.size > MAX_SIZE) {
      setError("O ficheiro não pode ultrapassar 50 MB.");
      return;
    }

    setUploading(true);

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
        throw new Error("Não tem autorização para carregar ficheiros de áudio.");
      }

      const safeName = file.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9._-]/g, "-");

      const path = `articles/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          cacheControl: "3600",
          contentType: file.type || "application/octet-stream",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

      onChange(data.publicUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível carregar o ficheiro de áudio."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div>
        <h3 className="font-semibold text-slate-900">Áudio do artigo</h3>
        <p className="mt-1 text-sm text-slate-600">
          Carregue um ficheiro MP3, WAV, OGG, M4A, AAC ou WebM. Limite: 50 MB.
        </p>
      </div>

      {value ? (
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-sm font-medium text-slate-700">
            Pré-visualização do áudio seleccionado
          </p>

          <audio controls preload="metadata" className="w-full">
            <source src={value} />
            O seu navegador não suporta a reprodução de áudio.
          </audio>

          <button
            type="button"
            onClick={() => {
              onChange("");
              setError("");
            }}
            disabled={uploading}
            className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            Retirar áudio do artigo
          </button>
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Seleccionar ficheiro de áudio
          </label>
          <input
            type="file"
            accept=".mp3,.wav,.ogg,.m4a,.aac,.webm,audio/*"
            disabled={uploading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleUpload(file);
              event.target.value = "";
            }}
            className="mt-2 block w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"
          />
        </div>
      )}

      {uploading && (
        <p className="text-sm font-medium text-blue-800">
          A carregar o áudio...
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

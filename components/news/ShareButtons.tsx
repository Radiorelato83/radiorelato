"use client";

import { useState } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics/client";

type ShareButtonsProps = {
  url: string;
  title: string;
  excerpt?: string | null;
};

export default function ShareButtons({
  url,
  title,
  excerpt,
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [publicationCopied, setPublicationCopied] = useState(false);

  const shareText = excerpt
    ? `${title}\n${excerpt}\n${url}`
    : `${title}\n${url}`;

  function recordShare() { void trackAnalyticsEvent({ eventType: "share" }); }

  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copie o endereço da notícia:", url);
    }
  }

  async function copyPublication() {
    try {
      await navigator.clipboard.writeText(shareText);
      setPublicationCopied(true);
      window.setTimeout(() => setPublicationCopied(false), 2500);
    } catch {
      window.prompt("Copie o texto completo da publicação:", shareText);
    }
  }

  async function shareNative() {
    if (!navigator.share) {
      await copyPublication();
      return;
    }

    try {
      await navigator.share({
        title,
        text: excerpt || title,
        url,
      });
      recordShare();
    } catch {
      // A partilha pode ser cancelada pelo utilizador.
    }
  }

  return (
    <section className="mx-auto mt-8 max-w-3xl border-t border-slate-200 pt-6">
      <h2 className="mb-4 text-lg font-black text-blue-950">
        Partilhar esta notícia
      </h2>

      <div className="flex flex-wrap gap-3">
        <a
          onClick={recordShare}
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-[#1877F2] px-4 py-3 text-sm font-bold text-white"
        >
          Facebook
        </a>

        <a
          onClick={recordShare}
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white"
        >
          WhatsApp
        </a>

        <button
          type="button"
          onClick={copyPublication}
          className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-950"
        >
          {publicationCopied
            ? "Publicação copiada!"
            : "Copiar publicação completa"}
        </button>

        <button
          type="button"
          onClick={copyLink}
          className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800"
        >
          {copied ? "Link copiado!" : "Copiar link"}
        </button>

        <button
          type="button"
          onClick={shareNative}
          className="rounded-xl bg-blue-950 px-4 py-3 text-sm font-bold text-white"
        >
          Mais opções
        </button>
      </div>
    </section>
  );
}

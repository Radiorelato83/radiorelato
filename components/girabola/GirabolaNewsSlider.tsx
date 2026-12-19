"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { EditorialArticle } from "@/lib/news";

type GirabolaNewsSliderProps = {
  articles: EditorialArticle[];
};

export default function GirabolaNewsSlider({
  articles,
}: GirabolaNewsSliderProps) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (articles.length <= 1) return;

    const timer = setInterval(() => {
      setCurrent((previous) => (previous + 1) % articles.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [articles.length]);

  function nextSlide() {
    setCurrent((previous) => (previous + 1) % articles.length);
  }

  function previousSlide() {
    setCurrent(
      (previous) => (previous - 1 + articles.length) % articles.length
    );
  }

  if (articles.length === 0) return null;

  const activeNews = articles[current] ?? articles[0];
  const image = activeNews.image_url || "/liga-girabola.jpg";

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-red-600">
            RÁDIO RELATO
          </p>

          <h2 className="mt-1 text-2xl font-black tracking-tight text-blue-950 md:text-3xl">
            Destaques
          </h2>
        </div>

        {articles.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={previousSlide}
              aria-label="Notícia anterior"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-lg font-bold text-blue-950 transition hover:border-blue-950 hover:bg-blue-950 hover:text-white"
            >
              ←
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Próxima notícia"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-lg font-bold text-blue-950 transition hover:border-blue-950 hover:bg-blue-950 hover:text-white"
            >
              →
            </button>
          </div>
        )}
      </div>

      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <Link
          href={`/noticias/${activeNews.slug}`}
          className="group block"
          aria-label={`Ler notícia: ${activeNews.title}`}
        >
          {/* A fotografia conserva a proporção original, sem cortes, em telemóvel e computador. */}
          <div className="relative w-full bg-slate-100">
            <img
              src={image}
              alt={activeNews.title}
              className="block h-auto w-full"
              fetchPriority="high"
            />

            {/* No computador, mantém-se a composição editorial com texto sobre a fotografia. */}
            <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-black/85 via-black/25 to-transparent md:block" />

            <div className="absolute inset-x-0 bottom-0 hidden p-8 md:block">
              <span className="inline-block rounded bg-red-600 px-3 py-1 text-xs font-black uppercase tracking-wide text-white">
                {activeNews.category?.name ?? "Girabola"}
              </span>

              <h3 className="mt-3 max-w-4xl text-3xl font-black leading-tight text-white lg:text-4xl">
                {activeNews.title}
              </h3>

              {activeNews.excerpt && (
                <p className="mt-3 line-clamp-2 max-w-3xl text-base leading-6 text-white/90">
                  {activeNews.excerpt}
                </p>
              )}

              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-white">
                Ler notícia completa
                <span aria-hidden="true">→</span>
              </span>
            </div>
          </div>

          {/* No telemóvel, categoria e textos ficam abaixo da imagem, sem sobreposição. */}
          <div className="bg-white p-5 md:hidden">
            <span className="inline-block rounded bg-red-600 px-3 py-1 text-xs font-black uppercase tracking-wide text-white">
              {activeNews.category?.name ?? "Girabola"}
            </span>

            <h3 className="mt-3 text-xl font-black leading-snug text-blue-950">
              {activeNews.title}
            </h3>

            {activeNews.excerpt && (
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {activeNews.excerpt}
              </p>
            )}

            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-950">
              Ler notícia completa
              <span aria-hidden="true">→</span>
            </span>
          </div>
        </Link>

        {articles.length > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
            <div className="flex items-center gap-2">
              {articles.map((article, index) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => setCurrent(index)}
                  aria-label={`Ver notícia ${index + 1}: ${article.title}`}
                  aria-current={current === index ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all ${
                    current === index
                      ? "w-8 bg-red-600"
                      : "w-2.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>

            <span className="text-xs font-semibold text-slate-500">
              {current + 1} / {articles.length}
            </span>
          </div>
        )}
      </article>
    </section>
  );
}

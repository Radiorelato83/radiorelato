
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EditorialArticle, formatArticleDate } from "@/lib/news";

function getSafeImageSrc(value: string | null): string {
  const fallback = "/noticias/petro-dossier.jpg";

  if (!value) return fallback;

  const image = value.trim();

  if (image.startsWith("/") && !image.startsWith("//")) {
    return image;
  }

  try {
    const url = new URL(image);

    if (url.protocol === "https:" || url.protocol === "http:") {
      return image;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export default function HeroMain({
  articles,
}: {
  articles: EditorialArticle[];
}) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (articles.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((current) =>
        current >= articles.length - 1 ? 0 : current + 1
      );
    }, 6000);

    return () => clearInterval(timer);
  }, [articles.length]);

  if (!articles.length) return null;

  const safeIndex = currentIndex % articles.length;
  const currentNews = articles[safeIndex];

  const isRelaunch = currentNews.title
    .toUpperCase()
    .includes("ESTAMOS DE VOLTA");

  const image = isRelaunch
    ? "/images/jose-sebastiao.jpg"
    : getSafeImageSrc(currentNews.image_url);

  const previousSlide = () =>
    setCurrentIndex((current) =>
      current === 0 ? articles.length - 1 : current - 1
    );

  const nextSlide = () =>
    setCurrentIndex((current) =>
      current >= articles.length - 1 ? 0 : current + 1
    );

  return (
    <section className="w-full bg-[#f4f7fb] px-3 py-5 sm:px-4 md:px-6 md:py-8">
      <div className="mx-auto w-full max-w-[1600px]">
        <article
          key={currentNews.id}
          className="group relative flex flex-col overflow-hidden rounded-2xl bg-blue-950 shadow-xl md:block md:min-h-[540px] md:rounded-3xl"
        >
          {/* Imagem: sem cortes no telemóvel */}
          <div className="relative aspect-video w-full bg-blue-950 md:absolute md:inset-0 md:aspect-auto">
            <Image
              src={image}
              alt={isRelaunch ? "José Sebastião" : currentNews.title}
              fill
              priority
              sizes="(max-width: 767px) 100vw, 1600px"
              className="object-cover object-center"
            />
          </div>

          {/* Gradiente apenas na versão desktop */}
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-blue-950/90 via-blue-950/55 to-blue-950/10 md:block" />

          {/* Conteúdo editorial */}
          <div className="relative z-10 flex flex-col bg-blue-950 px-5 py-6 sm:px-7 md:min-h-[540px] md:max-w-4xl md:justify-center md:bg-transparent md:px-12 md:py-16 lg:px-16">

            {/* Identificação editorial */}
            <div className="mb-4 flex w-fit">
              <span className="inline-flex items-center rounded-md border border-white/80 bg-red-600 px-3 py-2 text-xs font-black uppercase tracking-wider text-white shadow-lg md:border-2 md:px-5 md:py-3 md:text-sm md:tracking-widest">
                Destaque Editorial
              </span>
            </div>

            {/* Categoria e data */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center rounded-full bg-blue-700 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
                {currentNews.category?.name ?? "Notícias"}
              </span>

              <span className="text-xs font-medium text-blue-100 sm:text-sm md:text-white">
                {formatArticleDate(currentNews.published_at)}
              </span>
            </div>

            {/* Título */}
            <h1 className="mt-3 text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl md:text-5xl lg:text-6xl">
              {currentNews.title}
            </h1>

            {/* Resumo */}
            {currentNews.excerpt && (
              <p className="mt-4 max-w-3xl text-sm leading-6 text-blue-50 sm:text-base sm:leading-7 md:mt-5 md:text-lg md:leading-8">
                {currentNews.excerpt}
              </p>
            )}

            {/* Identificação da emissão especial */}
            {isRelaunch && (
              <div className="mt-5">
                <Image
                  src="/images/logo-radio-relato.jpg"
                  alt="Rádio Relato"
                  width={230}
                  height={163}
                  className="h-auto w-32 rounded-lg object-contain sm:w-36 md:w-48"
                />
              </div>
            )}

            <p className="mt-4 text-xs font-semibold text-blue-100 sm:text-sm md:text-white">
              Redacção Rádio Relato
            </p>

            {/* Ligação para o artigo */}
            <div className="mt-5 md:mt-7">
              <Link
                href={`/noticias/${currentNews.slug}`}
                className="inline-flex items-center rounded-full bg-white px-6 py-3 text-sm font-black text-blue-950 transition hover:bg-red-600 hover:text-white"
              >
                Ler artigo
                <span className="ml-3">→</span>
              </Link>
            </div>
          </div>

          {/* Navegação do carrossel */}
          {articles.length > 1 && (
            <div className="relative z-20 flex items-center justify-end gap-2 bg-blue-950 px-5 pb-5 sm:px-7 md:absolute md:bottom-6 md:right-6 md:bg-transparent md:p-0">
              <button
                type="button"
                onClick={previousSlide}
                aria-label="Destaque anterior"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-blue-900 text-xl font-bold text-white transition hover:bg-red-600 md:h-11 md:w-11"
              >
                ←
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Próximo destaque"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-blue-900 text-xl font-bold text-white transition hover:bg-red-600 md:h-11 md:w-11"
              >
                →
              </button>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}


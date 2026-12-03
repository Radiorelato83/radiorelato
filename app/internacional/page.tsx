import Image from "next/image";
import Link from "next/link";

import {
  formatArticleDate,
  getPublishedInternationalArticles,
} from "@/lib/news";

export const dynamic = "force-dynamic";

export default async function InternacionalPage() {
  const internationalNews = await getPublishedInternationalArticles();

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="relative overflow-hidden bg-blue-950">
        <div className="absolute inset-0">
          <Image
            src="/internacional/futebol-internacional.png"
            alt="Desporto internacional"
            fill
            priority
            className="object-cover opacity-40"
          />
        </div>
        <div className="relative mx-auto max-w-7xl px-5 py-20 md:py-28">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-blue-200">
            Rádio Relato
          </p>
          <h1 className="text-4xl font-black text-white md:text-6xl">
            Desporto Internacional
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-blue-100 md:text-lg">
            Acompanhe as principais notícias, acontecimentos e novidades
            do desporto além-fronteiras.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 md:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
              Atualidade desportiva
            </p>
            <h2 className="mt-2 text-2xl font-black text-slate-950 md:text-3xl">
              Últimas notícias
            </h2>
          </div>
          <span className="text-sm text-slate-500">
            {internationalNews.length} notícias
          </span>
        </div>

        {internationalNews.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {internationalNews.map((article) => (
              <article
                key={article.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Link href={`/noticias/${article.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-200">
                    <Image
                      src={article.image_url || "/internacional/futebol-internacional.png"}
                      alt={article.title}
                      fill
                      unoptimized
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800">
                        {article.category?.name ?? "Internacional"}
                      </span>
                      {article.published_at && (
                        <span className="text-xs text-slate-500">
                          {formatArticleDate(article.published_at)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-extrabold leading-snug text-slate-950 transition group-hover:text-blue-800">
                      {article.title}
                    </h3>
                    {article.excerpt && (
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                        {article.excerpt}
                      </p>
                    )}
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-800">
                      Ler notícia <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <h3 className="text-xl font-bold text-slate-900">
              Ainda não existem notícias publicadas
            </h3>
            <p className="mt-3 text-slate-600">
              As notícias de Desporto Internacional e Futebol Internacional
              aparecerão aqui depois de serem publicadas.
            </p>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
        >
          ← Voltar à página inicial
        </Link>
      </section>
    </main>
  );
}

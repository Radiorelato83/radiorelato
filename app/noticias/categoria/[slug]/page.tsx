
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatArticleDate,
  getPublishedCategoryPage,
} from "@/lib/news";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const result = await getPublishedCategoryPage(slug);

  if (!result) notFound();

  const { category, articles } = result;

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <Link
          href="/noticias"
          className="inline-flex items-center gap-2 text-sm font-bold text-blue-900 transition hover:text-red-600"
        >
          <span aria-hidden="true">←</span>
          Voltar às notícias
        </Link>

        <header className="mt-8 border-b border-slate-200 pb-8">
          <p className="text-sm font-black uppercase tracking-widest text-red-600">
            Categoria
          </p>

          <h1 className="mt-3 text-3xl font-black tracking-tight text-blue-950 md:text-5xl">
            {category.name}
          </h1>

          {category.description && (
            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
              {category.description}
            </p>
          )}

          <p className="mt-4 text-sm font-semibold text-slate-500">
            {articles.length} {articles.length === 1 ? "artigo publicado" : "artigos publicados"}
          </p>
        </header>

        {articles.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold text-blue-950">
              Ainda não existem notícias nesta categoria.
            </h2>
            <p className="mt-2 text-slate-600">
              Consulte novamente mais tarde.
            </p>
          </div>
        ) : (
          <section className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <article
                key={article.id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <Link href={`/noticias/${article.slug}`} className="block">
                  {article.image_url ? (
                    <div className="relative aspect-video w-full bg-slate-100">
                      <Image
                        src={article.image_url}
                        alt={article.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center bg-slate-100 text-sm font-semibold text-slate-400">
                      Rádio Relato
                    </div>
                  )}

                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-red-600">
                      {formatArticleDate(article.published_at)}
                    </p>

                    <h2 className="mt-3 text-xl font-black leading-snug text-blue-950 transition hover:text-red-600">
                      {article.title}
                    </h2>

                    {article.excerpt && (
                      <p className="mt-3 line-clamp-3 leading-7 text-slate-600">
                        {article.excerpt}
                      </p>
                    )}

                    <span className="mt-5 inline-block text-sm font-bold text-blue-900">
                      Ler notícia →
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}

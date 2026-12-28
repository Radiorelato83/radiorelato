import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ShareButtons from "@/components/news/ShareButtons";
import ArticleViewTracker from "@/components/analytics/ArticleViewTracker";
import AdvertisementSlot from "@/components/advertising/AdvertisementSlot";
import { getActiveAdvertisements } from "@/lib/advertisements";
import {
  formatArticleDate,
  getPublishedArticleBySlug,
} from "@/lib/news";

export const dynamic = "force-dynamic";

const SITE_URL = "https://radiorelato.vercel.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  if (!article) {
    return {
      title: "Notícia não encontrada | Rádio Relato",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    article.excerpt?.trim() ||
    `Leia esta notícia na Rádio Relato: ${article.title}`;

  const articleUrl = `${SITE_URL}/noticias/${article.slug}`;

  return {
    title: article.title,
    description,
    alternates: {
      canonical: articleUrl,
    },
    openGraph: {
      type: "article",
      url: articleUrl,
      title: article.title,
      description,
      siteName: "Rádio Relato",
      locale: "pt_AO",
      ...(article.image_url
        ? {
            images: [
              {
                url: article.image_url,
                alt: article.title,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: article.image_url ? "summary_large_image" : "summary",
      title: article.title,
      description,
      ...(article.image_url
        ? {
            images: [article.image_url],
          }
        : {}),
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  if (!article) notFound();

  const paragraphs = article.content
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const articleUrl = `${SITE_URL}/noticias/${article.slug}`;
  const articleAdvertisements = await getActiveAdvertisements("article", 1);

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <ArticleViewTracker articleId={article.id} categoryId={article.category?.id ?? null} />
      <div className="mx-auto w-full max-w-5xl px-4 py-10 md:px-6 md:py-14">
        <Link
          href="/noticias"
          className="inline-flex items-center gap-2 text-sm font-bold text-blue-900 transition hover:text-red-600"
        >
          <span aria-hidden="true">←</span>
          Voltar às notícias
        </Link>

        <article className="mt-6 overflow-hidden rounded-3xl bg-white p-5 shadow-sm md:p-10">
          {article.category?.slug ? (
            <Link
              href={`/noticias/categoria/${article.category.slug}`}
              className="inline-block text-sm font-black uppercase tracking-wider text-red-600 transition hover:text-blue-950"
            >
              {article.category.name}
            </Link>
          ) : (
            <span className="text-sm font-black uppercase tracking-wider text-red-600">
              {article.category?.name ?? "Notícias"}
            </span>
          )}

          <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-blue-950 md:text-5xl">
            {article.title}
          </h1>

          <p className="mt-4 text-sm text-slate-500">
            {formatArticleDate(article.published_at)} · {article.author_name?.trim() || "Redacção Rádio Relato"}
          </p>

          {article.image_url && (
            <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-2xl bg-slate-100">
              <Image
                src={article.image_url}
                alt={article.title}
                fill
                sizes="(max-width: 768px) 100vw, 1024px"
                className="object-contain"
                priority
              />
            </div>
          )}

          {article.excerpt && (
            <p className="mx-auto mt-8 max-w-3xl text-xl font-semibold leading-8 text-slate-800">
              {article.excerpt}
            </p>
          )}


          <div className="mx-auto mt-7 max-w-3xl space-y-6 text-lg leading-8 text-slate-700">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>          {article.audio_url && (
            <section className="mx-auto mt-8 max-w-3xl rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <h2 className="mb-3 text-lg font-bold text-blue-950">
                Ouvir Agora
              </h2>

              <audio controls preload="metadata" className="w-full">
                <source src={article.audio_url} />
                O seu navegador não suporta a reprodução de áudio.
              </audio>

              <p className="mt-2 text-xs text-slate-500">
                Áudio da Rádio Relato
              </p>
            </section>
          )}


          <ShareButtons
            url={articleUrl}
            title={article.title}
            excerpt={article.excerpt}
            articleId={article.id}
            categoryId={article.category?.id ?? null}
          />
        </article>
        <AdvertisementSlot advertisements={articleAdvertisements} />
      </div>
    </main>
  );
}

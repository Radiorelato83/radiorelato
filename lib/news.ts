
export type EditorialCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type EditorialArticle = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image_url: string | null;
  audio_url: string | null;
  author_name: string | null;
  status: string;
  published_at: string | null;
  is_featured: boolean;
  hero_order: number | null;
  display_order: number;
  category: EditorialCategory | null;
};

const selectFields =
  "id,title,slug,excerpt,content,image_url,audio_url,author_name,status,published_at,is_featured,hero_order,display_order,category:categories(id,name,slug,description)";

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error(
      "Supabase não configurado: defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
    return null;
  }

  return { url: url.replace(/\/$/, ""), key };
}

async function queryArticles(query: string): Promise<EditorialArticle[]> {
  const config = getSupabaseConfig();
  if (!config) return [];

  try {
    const response = await fetch(
      `${config.url}/rest/v1/articles?${query}`,
      {
        headers: {
          apikey: config.key,
          Authorization: `Bearer ${config.key}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      console.error(
        "Erro ao consultar artigos no Supabase:",
        response.status
      );
      return [];
    }

    return (await response.json()) as EditorialArticle[];
  } catch (error) {
    console.error("Falha de ligação ao Supabase:", error);
    return [];
  }
}

async function queryCategories(
  query: string
): Promise<EditorialCategory[]> {
  const config = getSupabaseConfig();
  if (!config) return [];

  try {
    const response = await fetch(
      `${config.url}/rest/v1/categories?${query}`,
      {
        headers: {
          apikey: config.key,
          Authorization: `Bearer ${config.key}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      console.error(
        "Erro ao consultar categorias no Supabase:",
        response.status
      );
      return [];
    }

    return (await response.json()) as EditorialCategory[];
  } catch (error) {
    console.error("Falha ao consultar categorias:", error);
    return [];
  }
}

export async function getPublishedArticleBySlug(
  slug: string
): Promise<EditorialArticle | null> {
  const rows = await queryArticles(
    `select=${encodeURIComponent(selectFields)}&slug=eq.${encodeURIComponent(slug)}&status=eq.published&published_at=not.is.null&order=published_at.desc&limit=1`
  );

  return rows[0] ?? null;
}

export async function getPublishedArticles(options?: {
  featured?: boolean;
  limit?: number;
}): Promise<EditorialArticle[]> {
  const filters = [
    `select=${encodeURIComponent(selectFields)}`,
    "status=eq.published",
    "published_at=not.is.null",
    options?.featured
      ? "order=hero_order.asc.nullslast,published_at.desc"
      : "order=published_at.desc",
    `limit=${options?.limit ?? 20}`,
  ];

  if (options?.featured !== undefined) {
    filters.push(`is_featured=eq.${options.featured}`);
  }

  return queryArticles(filters.join("&"));
}

export async function getPublishedCategoryPage(
  slug: string
): Promise<{
  category: EditorialCategory;
  articles: EditorialArticle[];
} | null> {
  const categories = await queryCategories(
    `select=id,name,slug,description&slug=eq.${encodeURIComponent(slug)}&limit=1`
  );

  const category = categories[0];

  if (!category) return null;

  const articles = await queryArticles(
    `select=${encodeURIComponent(selectFields)}&category_id=eq.${encodeURIComponent(category.id)}&status=eq.published&published_at=not.is.null&order=published_at.desc&limit=100`
  );

  return { category, articles };
}

export async function getPublishedInternationalArticles(): Promise<
  EditorialArticle[]
> {
  const slugs = ["desporto-internacional", "internacional"];

  const categories = await queryCategories(
    `select=id,name,slug,description&slug=in.(${slugs.join(",")})`
  );

  if (categories.length === 0) return [];

  const categoryIds = categories.map((category) => category.id);

  const articles = await queryArticles(
    `select=${encodeURIComponent(selectFields)}&category_id=in.(${categoryIds.join(",")})&status=eq.published&published_at=not.is.null&order=published_at.desc&limit=100`
  );

  return articles;
}

export function formatArticleDate(value: string | null): string {
  if (!value) return "";

  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

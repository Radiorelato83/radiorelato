

import HeroPremium from "@/components/hero/HeroPremium";
import NewsSection from "@/components/NewsSection";
import TodayCenter from "@/components/TodayCenter";
import ProgramsSection from "@/components/ProgramsSection";
import AdBanner from "@/components/AdBanner";
import Partners from "@/components/Partners";
import Footer from "@/components/Footer";
import TrumunuLiveTickerGate from "@/components/girabola/TrumunuLiveTickerGate";
import { getPublishedArticles } from "@/lib/news";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Carrega apenas artigos publicados que NÃO são destaques.
  const secondaryNews = await getPublishedArticles({
    featured: false,
    limit: 20,
  });

  const supabase = await createClient();

  return (
    <main className="w-full">
      <HeroPremium />

      <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">
        <TrumunuLiveTickerGate />
      </div>

      <NewsSection articles={secondaryNews} />

      <ProgramsSection />

      <TodayCenter />

      <AdBanner />

      <Partners />

      <Footer />
    </main>
  );
}

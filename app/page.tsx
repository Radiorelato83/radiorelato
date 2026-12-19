

import HeroPremium from "@/components/hero/HeroPremium";
import NewsSection from "@/components/NewsSection";
import TodayCenter from "@/components/TodayCenter";
import ProgramsSection from "@/components/ProgramsSection";
import AdBanner from "@/components/AdBanner";
import Partners from "@/components/Partners";
import Footer from "@/components/Footer";
import TrumunuLiveTickerGate from "@/components/girabola/TrumunuLiveTickerGate";
import { getPublishedArticles } from "@/lib/news";
import { getActiveAdvertisements } from "@/lib/advertisements";
import AdvertisementSlot from "@/components/advertising/AdvertisementSlot";
import AdvertiseCallout from "@/components/advertising/AdvertiseCallout";
import AdvertiseCallout from "@/components/advertising/AdvertiseCallout";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Carrega apenas artigos publicados que NÃO são destaques.
  const [secondaryNews, homeTop, homeMiddle, homeBottom] = await Promise.all([
    getPublishedArticles({ featured: false, limit: 20 }),
    getActiveAdvertisements("home_top", 1),
    getActiveAdvertisements("home_middle", 1),
    getActiveAdvertisements("home_bottom", 1),
  ]);

  return (
    <main className="w-full">
      <HeroPremium />
      <AdvertisementSlot advertisements={homeTop} />

      <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">
        <TrumunuLiveTickerGate />
      </div>

      <NewsSection articles={secondaryNews} />
      <AdvertiseCallout />
      <AdvertiseCallout />
      <AdvertisementSlot advertisements={homeMiddle} />

      <ProgramsSection />

      <TodayCenter />
      <AdvertisementSlot advertisements={homeBottom} />

      <AdBanner />

      <Partners />

      <Footer />
    </main>
  );
}

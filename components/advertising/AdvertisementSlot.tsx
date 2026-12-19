"use client";

import { useEffect, useRef } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics/client";
import type { Advertisement } from "@/lib/advertisements";

function AdvertisementCard({ advertisement }: { advertisement: Advertisement }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;

    let recorded = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (recorded || !entries.some((entry) => entry.isIntersecting)) return;
        recorded = true;
        void trackAnalyticsEvent({
          eventType: "ad_impression",
          advertisementId: advertisement.id,
        });
        observer.disconnect();
      },
      { threshold: 0.5 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [advertisement.id]);

  const banner = (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="flex min-h-24 items-center justify-center bg-slate-50">
        <img
          src={advertisement.image_url}
          alt={advertisement.title}
          loading="lazy"
          className="max-h-56 w-full object-contain"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-3 py-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Publicidade
        </span>
        <span className="text-xs font-semibold text-slate-500">
          {advertisement.advertiser_name}
        </span>
      </div>
    </div>
  );

  return (
    <div ref={containerRef}>
      {advertisement.target_url ? (
        <a
          href={advertisement.target_url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          aria-label={`Ver campanha ${advertisement.title} de ${advertisement.advertiser_name}`}
          onClick={() =>
            void trackAnalyticsEvent({
              eventType: "ad_click",
              advertisementId: advertisement.id,
            })
          }
          className="block"
        >
          {banner}
        </a>
      ) : (
        banner
      )}
    </div>
  );
}

export default function AdvertisementSlot({
  advertisements,
}: {
  advertisements: Advertisement[];
}) {
  if (!advertisements.length) return null;

  return (
    <section
      aria-label="Publicidade"
      className="mx-auto w-full max-w-7xl space-y-4 px-4 py-5 md:px-6"
    >
      {advertisements.map((advertisement) => (
        <AdvertisementCard key={advertisement.id} advertisement={advertisement} />
      ))}
    </section>
  );
}

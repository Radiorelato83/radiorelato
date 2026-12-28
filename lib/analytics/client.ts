"use client";

import { createClient } from "@/lib/supabase/client";

type EventType =
  | "page_view"
  | "article_view"
  | "search"
  | "share"
  | "ad_impression"
  | "ad_click"
  | "outbound_click";

type TrackOptions = {
  eventType: EventType;
  pagePath?: string;
  articleId?: string | null;
  categoryId?: string | null;
  advertisementId?: string | null;
  sharePlatform?: "facebook" | "whatsapp" | "copy_link" | "copy_publication" | "native" | "other";
};

function getSessionId() {
  const key = "rr_analytics_session";
  let value = sessionStorage.getItem(key);
  if (!value) {
    value = crypto.randomUUID();
    sessionStorage.setItem(key, value);
  }
  return value;
}

function getLandingPath() {
  const key = "rr_analytics_landing";
  let value = sessionStorage.getItem(key);
  if (!value) {
    value = window.location.pathname;
    sessionStorage.setItem(key, value);
  }
  return value;
}

function getUtmValue(params: URLSearchParams, key: string) {
  const value = params.get(key)?.trim();
  return value ? value.slice(0, 150) : null;
}

function getTrafficSource(referrer: string, utmSource: string | null) {
  if (utmSource) {
    const source = utmSource.toLowerCase();
    if (["fb", "facebook"].includes(source)) return "facebook";
    if (["ig", "instagram"].includes(source)) return "instagram";
    if (["wa", "whatsapp"].includes(source)) return "whatsapp";
    if (["yt", "youtube"].includes(source)) return "youtube";
    if (["google", "google-news"].includes(source)) return "google";
    return source.replace(/[^a-z0-9_-]/g, "").slice(0, 50) || "other";
  }

  const value = referrer.toLowerCase();
  if (!value) return "direct";
  if (value.includes("google.")) return "google";
  if (value.includes("facebook.") || value.includes("fb.")) return "facebook";
  if (value.includes("whatsapp.") || value.includes("wa.me")) return "whatsapp";
  if (value.includes("instagram.")) return "instagram";
  if (value.includes("youtube.") || value.includes("youtu.be")) return "youtube";
  return "other";
}

export async function trackAnalyticsEvent(options: TrackOptions) {
  if (typeof window === "undefined") return;

  try {
    const referrer = document.referrer;
    const referrerDomain = referrer ? new URL(referrer).hostname : null;
    const width = window.innerWidth;
    const deviceType =
      width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop";
    const params = new URLSearchParams(window.location.search);
    const utmSource = getUtmValue(params, "utm_source");
    const utmMedium = getUtmValue(params, "utm_medium");
    const utmCampaign = getUtmValue(params, "utm_campaign");

    const supabase = createClient();
    await supabase.rpc("track_analytics_event_v2", {
      p_event_type: options.eventType,
      p_page_path: options.pagePath || window.location.pathname,
      p_session_id: getSessionId(),
      p_article_id: options.articleId || null,
      p_category_id: options.categoryId || null,
      p_advertisement_id: options.advertisementId || null,
      p_referrer_domain: referrerDomain,
      p_traffic_source: getTrafficSource(referrer, utmSource),
      p_device_type: deviceType,
      p_utm_source: utmSource,
      p_utm_medium: utmMedium,
      p_utm_campaign: utmCampaign,
      p_landing_path: getLandingPath(),
      p_share_platform: options.sharePlatform || null,
    });
  } catch {
    // A recolha estatística nunca deve interromper a navegação.
  }
}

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

function getTrafficSource(referrer: string) {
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

    const supabase = createClient();
    await supabase.rpc("track_analytics_event", {
      p_event_type: options.eventType,
      p_page_path: options.pagePath || window.location.pathname,
      p_session_id: getSessionId(),
      p_article_id: options.articleId || null,
      p_category_id: options.categoryId || null,
      p_advertisement_id: options.advertisementId || null,
      p_referrer_domain: referrerDomain,
      p_traffic_source: getTrafficSource(referrer),
      p_device_type: deviceType,
    });
  } catch {
    // A recolha estatística nunca deve interromper a navegação.
  }
}

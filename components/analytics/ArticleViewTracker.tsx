"use client";

import { useEffect } from "react";
import { trackAnalyticsEvent } from "@/lib/analytics/client";

export default function ArticleViewTracker({
  articleId,
  categoryId,
}: {
  articleId: string;
  categoryId?: string | null;
}) {
  useEffect(() => {
    void trackAnalyticsEvent({
      eventType: "article_view",
      articleId,
      categoryId,
    });
  }, [articleId, categoryId]);

  return null;
}

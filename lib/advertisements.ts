import { createClient } from "@/lib/supabase/server";

export type Advertisement = {
  id: string;
  title: string;
  advertiser_name: string;
  image_url: string;
  target_url: string | null;
  placement: string;
  display_order: number;
};

const allowedPlacements = [
  "home_top",
  "home_middle",
  "home_bottom",
  "article",
  "girabola",
  "modalidades",
  "player",
] as const;

export async function getActiveAdvertisements(
  placement: (typeof allowedPlacements)[number],
  limit = 2,
): Promise<Advertisement[]> {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("advertisements")
    .select("id, title, advertiser_name, image_url, target_url, placement, display_order")
    .eq("placement", placement)
    .eq("is_active", true)
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .or(`ends_at.is.null,ends_at.gt.${now}`)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data as Advertisement[];
}

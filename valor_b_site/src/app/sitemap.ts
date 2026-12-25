import type { MetadataRoute } from "next";
import { asset } from "@/lib/media";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}${asset("/")}`, changeFrequency: "monthly", priority: 1 }];
}

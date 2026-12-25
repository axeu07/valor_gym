import type { MetadataRoute } from "next";
import { asset } from "@/lib/media";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" }, sitemap: `${SITE_URL}${asset("/sitemap.xml")}` };
}

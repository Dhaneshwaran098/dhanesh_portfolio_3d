import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // The portfolio is one page; its sections are anchors, which sitemaps do not list.
  return [{ url: SITE_URL, changeFrequency: "monthly", priority: 1 }];
}

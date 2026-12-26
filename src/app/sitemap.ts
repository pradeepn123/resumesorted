import type { MetadataRoute } from "next";
import { EXAMPLES } from "@/lib/examples";
import { HOME, PAGES } from "@/lib/seo";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  return [...PAGES, ...EXAMPLES.map((e) => `/resume-examples/${e.slug}`)].map((p) => ({ url: `${HOME}${p}` }));
}

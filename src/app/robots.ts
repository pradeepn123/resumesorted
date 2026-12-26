import type { MetadataRoute } from "next";
import { HOME } from "@/lib/seo";
export const dynamic = "force-dynamic";
/** Private pages say "noindex" themselves. Blocking them here would stop Google from reading that. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/"] }, sitemap: `${HOME}/sitemap.xml` };
}

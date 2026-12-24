import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/server/auth";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/builder/", "/download/", "/dashboard", "/account", "/reset-password"] }, sitemap: `${siteUrl ?? ""}/sitemap.xml` };
}

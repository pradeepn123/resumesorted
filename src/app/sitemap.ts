import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/server/auth";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/templates", "/create", "/create/ai", "/checker", "/jobs", "/import", "/pricing", "/invite", "/contact", "/privacy", "/terms", "/refunds"].map((p) => ({ url: `${siteUrl ?? ""}${p}` }));
}

import type { Metadata } from "next";
import { JOBS_ON, SITE } from "./site";

/** The one address search engines should list. Set BETTER_AUTH_URL when the site moves to its own domain. */
export const HOME = (process.env.BETTER_AUTH_URL || process.env.RENDER_EXTERNAL_URL || "https://resumesortedapp.onrender.com").replace(/\/+$/, "");

/** Title, description, main address and link preview for a page people can find in search. */
export function seo({ title, description, path, whole = false }: { title: string; description: string; path: string; whole?: boolean }): Metadata {
  const full = whole ? title : `${title} | ${SITE.name}`, images = [{ url: "/og.png", width: 1200, height: 630, alt: `${SITE.name}, the resume builder for everyone` }];
  return {
    title: { absolute: full }, description, alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE.name, locale: "en_IN", url: path, title: full, description, images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}
/** Private pages: kept out of search results. */
export const hidden = (title: string): Metadata => ({ title, robots: { index: false, follow: true } });

/** Every page listed in the sitemap, apart from the job examples. */
export const PAGES = ["", "/templates", "/cover-letter", "/resume-examples", "/resume-format-for-freshers", "/ats-friendly-resume", "/create", "/create/ai", "/checker", ...(JOBS_ON ? ["/jobs"] : []), "/import", "/pricing", "/invite", "/contact", "/privacy", "/terms", "/refunds"];
export const crumbs = (...list: [string, string][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", ""] as [string, string], ...list].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${HOME}${path}` })) });

import type { Metadata, Viewport } from "next";
import { EB_Garamond, IBM_Plex_Mono, IBM_Plex_Sans, Kalam, Lato, Manrope, Mona_Sans, Onest, Poppins, Source_Serif_4 } from "next/font/google";
import { HOME } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { SyncProvider } from "@/components/auth/SyncProvider";
import { Counter } from "@/components/site/Counter";
import { InviteCatcher } from "@/components/site/Invite";
import "./globals.css";

const mona = Mona_Sans({ subsets: ["latin"], variable: "--font-mona" });
/** Headings. */
const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });
/** Handwriting, for the rough notes on the home page. */
const kalam = Kalam({ subsets: ["latin"], weight: "400", variable: "--font-kalam", preload: false });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-plex", preload: false });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-mono", preload: false });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lato", preload: false });
const source = Source_Serif_4({ subsets: ["latin"], variable: "--font-source", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", preload: false });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-poppins", preload: false });
const garamond = EB_Garamond({ subsets: ["latin"], variable: "--font-garamond", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(HOME),
  /** The code Google Search Console gives you, to prove the site is yours. */
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "Build a resume in your browser. Import a PDF, Word or Excel file, pick a template, and download a PDF or Word copy.",
};
export const viewport: Viewport = { themeColor: "#f4f6fc" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={[mona, onest, kalam, plex, mono, lato, source, manrope, poppins, garamond].map((f) => f.variable).join(" ")}>
      {/* Browser extensions such as ColorZilla add attributes to <body> before React starts. This ignores those, on this tag only. */}
      <body suppressHydrationWarning><SyncProvider />{children}<InviteCatcher /><Counter /></body>
    </html>
  );
}

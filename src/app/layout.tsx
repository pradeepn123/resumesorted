import type { Metadata, Viewport } from "next";
import { EB_Garamond, Funnel_Display, IBM_Plex_Mono, IBM_Plex_Sans, Lato, Manrope, Mona_Sans, Poppins, Source_Serif_4 } from "next/font/google";
import { SITE } from "@/lib/site";
import { SyncProvider } from "@/components/auth/SyncProvider";
import { InviteCatcher } from "@/components/site/Invite";
import "./globals.css";

const mona = Mona_Sans({ subsets: ["latin"], variable: "--font-mona" });
const funnel = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel" });
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-plex", preload: false });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-mono", preload: false });
const lato = Lato({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-lato", preload: false });
const source = Source_Serif_4({ subsets: ["latin"], variable: "--font-source", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", preload: false });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-poppins", preload: false });
const garamond = EB_Garamond({ subsets: ["latin"], variable: "--font-garamond", preload: false });

export const metadata: Metadata = {
  title: { default: `${SITE.name}: ${SITE.tagline}`, template: `%s | ${SITE.name}` },
  description: "Build a resume in your browser. Import a PDF, Word or Excel file, pick a template, and download a PDF or Word copy.",
};
export const viewport: Viewport = { themeColor: "#f5f3ec" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={[mona, funnel, plex, mono, lato, source, manrope, poppins, garamond].map((f) => f.variable).join(" ")}>
      {/* Browser extensions such as ColorZilla add attributes to <body> before React starts. This ignores those, on this tag only. */}
      <body suppressHydrationWarning><SyncProvider />{children}<InviteCatcher /></body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Anton, Manrope, JetBrains_Mono } from "next/font/google";
import { site } from "@/lib/content";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./sections.css";
import "@/components/brand.css";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import BarProgress from "@/components/BarProgress";
import Nav from "@/components/Nav";
import Intro from "@/components/Intro";
import Effects from "@/components/Effects";
import { SITE_URL } from "@/lib/seo";
import { asset } from "@/lib/media";
import { INTRO_BOOT } from "@/lib/intro";

// Headlines: condensed caps.
const display = Anton({ variable: "--ff-display", subsets: ["latin"], weight: "400", display: "swap" });
// Body.
const body = Manrope({ variable: "--ff-body", subsets: ["latin"], display: "swap" });
// Micro-labels, chips and the countdown.
const mono = JetBrains_Mono({ variable: "--ff-mono", subsets: ["latin"], weight: ["500", "700"], display: "swap" });

const title = `${site.name}, Dehradun | Opens 27 December 2026`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: site.metaDescription,
  alternates: { canonical: asset("/") },
  keywords: ["Valor Strength", "Valor Strength Dehradun", "gym in Kedarpur Dehradun", "gym near Doon University", "powerlifting gym Dehradun", "HYROX training Dehradun", "strength gym Dehradun", "new gym Dehradun"],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: `${site.name}, Dehradun | ${site.tagline}`,
    description: site.metaDescription,
    images: [{ url: asset("/og.jpg"), width: 1200, height: 630, alt: "Valor Strength logo beside a loaded red bumper plate. Opens 27 December 2026." }],
  },
  twitter: { card: "summary_large_image", title: `${site.name}, Dehradun`, description: site.metaDescription, images: [asset("/og.jpg")] },
  // preview build: switch on once the gym has approved the site and it has its own domain
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Before first paint: enable reveal styles (JS on) and decide whether the intro plays (lib/intro.ts) */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add("js");${INTRO_BOOT}` }} />
      </head>
      <body className="min-h-full" suppressHydrationWarning>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll />
        <Nav />
        {children}
        <Effects />
        <BarProgress />
        <Intro />
        <Cursor />
      </body>
    </html>
  );
}

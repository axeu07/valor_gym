import Hero from "@/components/Hero";
import Philosophy from "@/components/Philosophy";
import { Marquee, Seam } from "@/components/Bands";
import { bands, zones } from "@/lib/content";
import Programs from "@/components/Programs";
import Platform from "@/components/Platform";
import Zones from "@/components/Zones";
import Coaches from "@/components/Coaches";
import Crew from "@/components/Crew";
import Proof from "@/components/Proof";
import Plans from "@/components/Plans";
import Footer from "@/components/Footer";
import { jsonLd } from "@/lib/seo";
import "@/components/compact-tail.css";
import "@/components/tail-motion.css"; // scroll motion for Zones / Coaches / Crew / Plans
import "./mobile.css"; // phone-only compaction; keep last so it wins

export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        <Philosophy />
        <Seam />
        <Programs />
        <Platform />
        <Marquee words={zones.items.map((p) => p.name)} />
        <Zones />
        <Coaches />
        <Crew />
        <Proof />
        <Marquee words={bands.b} tone="paper" />
        <Plans />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

"use client";
/**
 * 01 Full-screen hero. The launch-shoot film loops on the left behind the kicker and headline; the loaded
 * barbell sits alone on the dark right side. No buttons here: Pre-book and the countdown are in the header.
 * The intro's V lands exactly on the barbell's V. At ignite a red glow spreads and "TRAIN WITH VALOR"
 * comes up letter by letter.
 */
import { useRef, useState } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/motion";
import { whenIgnited } from "@/lib/intro";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { hero } from "@/lib/content";
import Barbell from "./Barbell";
import { BgPicture, LoopVideo } from "./Media";
import "./hero-center-bg.css";
import "./hero-caps.css";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [lit, setLit] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      return whenIgnited(() => {
        setLit(true);
        el.classList.add("is-ignited");
        if (reduced) return;
        const split = SplitText.create(el.querySelectorAll(".hero-line"), { type: "chars", charsClass: "hero-char" });
        gsap.from(split.chars, {
          opacity: 0,
          yPercent: 18,
          scale: 1.25,
          duration: 0.5,
          ease: "power3.out",
          stagger: { each: 0.035, from: "random" },
          clearProps: "transform,opacity,willChange",
          onStart: () => gsap.set(split.chars, { willChange: "transform, opacity" }),
        });
      });
    },
    { scope: root, dependencies: [reduced] },
  );

  return (
    <section ref={root} id="top" className="hero" aria-labelledby="top-title">
      {/* faint gym floor behind the barbell + headline, in the dark centre */}
      <div className="hero-center-bg" aria-hidden>
        <BgPicture id="floor" />
      </div>
      {/* the launch film loops in a portrait panel on the left; the rest of the hero stays plain and dark */}
      <div className="hero-vid" aria-hidden>
        <LoopVideo id={hero.video} className="hero-vid-el" play={lit} eager />
      </div>
      <div className="grain" aria-hidden />
      <div className="hero-glow" aria-hidden />

      <div className="hero-inner">
        <div className="hero-bell-wrap">
          <Barbell className="hero-bell" />
        </div>

        {/* left column (desktop): kicker + headline, low on the screen, partly over the video.
            Pre-book and the countdown live in the header. */}
        <div className="hero-copy">
          <p className="hero-kicker hero-in">{hero.kicker}</p>
          <h1 id="top-title" className="hero-title" aria-label={hero.headline.join(" ")}>
            <span className="hero-glowtext" aria-hidden>
              {hero.headline.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </span>
            {hero.headline.map((w, i) =>
              i === 0 ? (
                <span key={w} aria-hidden className="hero-line outline">
                  {w}
                </span>
              ) : (
                // "VALOR" + the zone capsules on one row
                <span key={w} className="hero-row" aria-hidden>
                  <span className="hero-line is-red-word">{w}</span>
                  <span className="hero-caps">
                    {hero.capsules.map((c, j) => (
                      <span key={c.label} className={`cap cap-${c.p} hero-in`} style={{ ["--d" as string]: `${900 + j * 90}ms` }}>
                        <i className="cap-ring" />
                        {c.label}
                      </span>
                    ))}
                  </span>
                </span>
              ),
            )}
          </h1>
          <p className="sr-only">{hero.sub}</p>
        </div>
      </div>

      <a href="#philosophy" className="hero-scroll" aria-label="Scroll to the four plates">
        <span aria-hidden />
      </a>
    </section>
  );
}

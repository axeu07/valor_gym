"use client";
/**
 * 06 Coaches: role cards on a pinned sideways journey. No names are published until the gym confirms
 * them, so each card carries a role, a TO CONFIRM tag and a still from the launch shoot.
 * Desktop (≥1024px, motion OK): heading and the opening countdown (OpeningBoard) on the left; the cards
 * travel sideways as you scroll, a giant line drifts the other way behind them, and each picture opens
 * like a lifting shutter as its card arrives. Mobile: native swipe row, pictures shown as-is.
 */
import { useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/motion";
import { coaches } from "@/lib/content";
import { useHorizontalPin } from "@/lib/useHorizontalPin";
import Section, { SectionHead } from "./Section";
import { Picture } from "./Media";
import { Tag } from "./ui";
import OpeningBoard from "./OpeningBoard";

/** roller shutter: the picture is uncovered from the bottom up */
const shutter = (p: number) => (p >= 0.999 ? "none" : `inset(${(100 - p * 100).toFixed(2)}% 0 0 0)`);

export default function Coaches() {
  const pin = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const trail = useRef<HTMLSpanElement>(null);
  const giant = useRef<HTMLSpanElement>(null);

  useHorizontalPin({
    pin,
    viewport,
    track,
    onProgress: (p) => {
      if (trail.current) gsap.set(trail.current, { scaleX: p });
      if (giant.current) gsap.set(giant.current, { xPercent: -6 - p * 30 });
    },
    setup: ({ tween, pin: el, viewport: vp, track: tr }) => {
      const shots = gsap.utils.toArray<HTMLElement>(".ss-shot", tr);
      const trLeft = tr.getBoundingClientRect().left;
      const triggers = shots.map((shot, i) => {
        shot.style.clipPath = shutter(0);
        const card = shot.closest("li")!;
        const r = card.getBoundingClientRect();
        const onScreen = r.left - trLeft + r.width * 0.4 < vp.clientWidth;
        const update = (st: ScrollTrigger) => (shot.style.clipPath = shutter(st.progress));
        return onScreen
          ? ScrollTrigger.create({ trigger: el, start: `top ${85 - i * 10}%`, end: `top ${15 - i * 10}%`, scrub: true, onUpdate: update })
          : ScrollTrigger.create({ trigger: card, containerAnimation: tween, start: "left 95%", end: "left 45%", scrub: true, onUpdate: update });
      });
      return () => {
        triggers.forEach((t) => t.kill());
        shots.forEach((shot) => (shot.style.clipPath = ""));
        if (giant.current) gsap.set(giant.current, { clearProps: "transform" });
      };
    },
  });

  return (
    <Section id="coaches" tone="paper" className="coaches hp-section">
      <div ref={pin} className="hp-pin fx-pin ss-pin">
        {/* giant line behind everything, drifting while the cards travel */}
        <p className="ss-giant" aria-hidden>
          <span ref={giant} className="ss-giant-track">
            {[0, 1, 2].map((k) => (
              <span key={k}>
                {coaches.giant}
              </span>
            ))}
          </span>
        </p>

        <div className="wrap hp-side">
          <SectionHead id="coaches" title={coaches.heading} sub={coaches.sub} mega />
        </div>

        <OpeningBoard className="ss-tt" />

        <div ref={viewport} className="hp-viewport">
          <ol ref={track} className="hp-track ss-track" aria-label="Coaches">
            {coaches.people.map((p, i) => (
              <li key={p.role} className={`ss-card ${i === 0 ? "is-lead" : ""}`}>
                <div className="ss-shot">
                  <Picture id={p.photo} className="ss-photo" alt={p.alt} sizes="(min-width: 1024px) 22vw, 70vw" />
                  <Tag className="shot-tag">SHOOT STILL</Tag>
                </div>
                <p className="ss-idx">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="ss-card-name">{p.role}</h3>
                <p className="ss-role">
                  Name {!p.confirmed && <Tag>TO CONFIRM</Tag>}
                </p>
                <p className="ss-bio">{p.line}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="hp-trail" aria-hidden>
          <span>Coaches</span>
          <i>
            <span ref={trail} className="hp-trail-fill" />
          </i>
          <span>{String(coaches.people.length).padStart(2, "0")}</span>
        </div>
      </div>
    </Section>
  );
}

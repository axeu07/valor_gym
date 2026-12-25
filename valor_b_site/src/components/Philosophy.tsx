"use client";
/**
 * 02 Four plates, one bar. Desktop (≥1024px, motion OK): the section pins and each value's plate slides
 * onto the bar in turn, showing its footage and one line, then the V hub locks the stack.
 * Mobile / reduced motion: no pin, the four plates sit 2 x 2 around the hub.
 */
import { useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import { philosophy, pillars } from "@/lib/content";
import Section, { SectionHead } from "./Section";
import { LoopVideo, Picture } from "./Media";
import Barbell from "./Barbell";
import Mark from "./Mark";
import "./barbell-travel.css";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const noSubscribe = () => () => {};

export default function Philosophy() {
  const pin = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [met, setMet] = useState(false);
  const [pinned, setPinned] = useState(false);
  const travel = useRef<HTMLDivElement>(null);
  // true on the client only (portal target), without a setState-in-effect
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);

  useGSAP(
    () => {
      const el = pin.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        setPinned(true);
        let last = -1;
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "+=260%",
          pin: true,
          anticipatePin: 1,
          onUpdate: (s) => {
            const i = Math.min(pillars.length - 1, Math.floor(s.progress * (pillars.length + 0.6)));
            if (i !== last) {
              last = i;
              setActive(i);
            }
            setMet(s.progress > 0.9);
          },
        });
        return () => {
          st.kill();
          setPinned(false);
        };
      });
      mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
        const st = ScrollTrigger.create({ trigger: el, start: "top 60%", once: true, onEnter: () => setMet(true) });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: pin },
  );

  // Hero barbell → stage: a fixed copy flies down from the hero, shrinking mid-way and turning once,
  // then grows onto the plates.
  // Kept SEPARATE from the pin above: it waits for the portal (mounted), and re-creating the pin
  // after the other sections' triggers would break every scroll position below this section.
  useGSAP(
    () => {
      const el = pin.current;
      const ov = travel.current;
      if (!el || !ov) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const src = document.querySelector<HTMLElement>(".hero .hero-bell");
        const stage = el.querySelector<HTMLElement>(".ph-stage");
        if (!src || !stage) return;
        {
          const ease = gsap.parseEase("power2.inOut");
          const render = (p: number) => {
            if (p <= 0.001 || p >= 0.999) {
              ov.style.visibility = "hidden";
              src.style.visibility = "";
              stage.style.setProperty("--arrive", p >= 0.999 ? "1" : "0");
              return;
            }
            const a = src.getBoundingClientRect();
            const b = stage.getBoundingClientRect();
            const e = ease(p);
            const w = a.width;
            const scale = (1 + (b.width / w - 1) * e) * (1 - 0.55 * Math.sin(Math.PI * p));
            const cx = a.left + w / 2 + (b.left + b.width / 2 - (a.left + w / 2)) * e;
            const cy = a.top + a.height / 2 + (b.top + b.height / 2 - (a.top + a.height / 2)) * e;
            ov.style.width = `${w}px`;
            ov.style.visibility = "visible";
            src.style.visibility = "hidden";
            gsap.set(ov, { x: cx - w / 2, y: cy - a.height / 2, scale, rotation: 360 * e, opacity: 1 - clamp01((p - 0.86) / 0.13) });
            stage.style.setProperty("--arrive", String(clamp01((p - 0.72) / 0.24)));
          };
          const fly = ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "top top",
            onUpdate: (s) => render(s.progress),
            onRefresh: (s) => render(s.progress),
          });
          return () => {
            fly.kill();
            src.style.visibility = "";
            ov.style.visibility = "hidden";
            stage.style.removeProperty("--arrive");
          };
        }
      });
      return () => mm.revert();
    },
    { dependencies: [mounted], revertOnUpdate: true },
  );

  const p = pillars[active];

  return (
    <Section id="philosophy" className={`philosophy ${pinned ? "is-pinned" : ""}`}>
      <div ref={pin} className="ph-pin">
        <div className="wrap ph-grid">
          <div className="ph-left">
            <SectionHead id="philosophy" title={philosophy.heading} sub={philosophy.intro} mega />
            {/* pinned: one pillar at a time */}
            <div className="ph-focus" aria-live="polite">
              <p className="ph-step">
                <span className="ph-count">0{active + 1}</span> / 04 · {p.role}
              </p>
              <p className="ph-word" key={p.id}>
                {p.word}
              </p>
              <p className="ph-line">{p.line}</p>
              <ol className="ph-dots" aria-hidden>
                {pillars.map((x, i) => (
                  <li key={x.id} className={i === active ? "is-on" : ""} />
                ))}
              </ol>
            </div>
          </div>

          <div className={`ph-stage ${met ? "is-met" : ""}`}>
            <span className="ph-bar" aria-hidden />
            {pillars.map((x, i) => (
              <figure key={x.id} className={`pc pc-${x.id} ${pinned ? (i === active ? "is-on" : i < active ? "is-loaded" : "is-waiting") : ""}`} style={{ ["--i" as string]: i }}>
                <div className="pc-media">
                  {x.media.video ? <LoopVideo id={x.media.video} play={!pinned || i === active} /> : <Picture id={x.media.photo!} alt={x.media.alt ?? ""} sizes="320px" />}
                </div>
                <figcaption className="pc-label">
                  <span className="pc-word">{x.word}</span>
                  <span className="pc-role">{x.role}</span>
                </figcaption>
              </figure>
            ))}
            <div className="ph-hub" aria-hidden>
              <Mark />
            </div>
            <p className="ph-total" aria-hidden>
              {philosophy.centre.word}
            </p>
          </div>
        </div>
      </div>

      {/* unpinned (mobile / reduced motion): every pillar listed */}
      <div className="wrap">
        <ol className="ph-list">
          {pillars.map((x, i) => (
            <li key={x.id} className="reveal" style={{ ["--d" as string]: `${i * 90}ms` }}>
              <p className="ph-li-head">
                <span className={`dot dot-${x.id}`} aria-hidden />
                <strong>{x.word}</strong>
                <span className="ph-li-role">{x.role}</span>
              </p>
              <p className="ph-li-line">{x.line}</p>
            </li>
          ))}
          <li className="ph-centre-line reveal">
            <span className="dot dot-red" aria-hidden />
            <p>
              <strong>{philosophy.centre.word}.</strong> {philosophy.centre.line}
            </p>
          </li>
        </ol>
      </div>

      {/* the hero barbell in flight (desktop + motion OK); hidden unless the hand-off is mid-scroll */}
      {mounted &&
        createPortal(
          <div ref={travel} className="bell-travel" aria-hidden>
            <Barbell className="hero-bell" />
          </div>,
          document.body,
        )}
    </Section>
  );
}

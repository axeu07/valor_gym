"use client";
/**
 * 05 Zones: the five training zones as a bank of steel bay doors with stencilled codes. The kit seen so
 * far hangs beside them on a steel board.
 *
 * Desktop (≥1024px, motion OK): the section pins for about one screen of scroll. As you scroll, the
 * doors swing open one after another (scrubbed via a --p custom property per door) and the board swings
 * in on its cable. Clicking a door still shuts / reopens it.
 * Mobile / reduced motion: no pin; doors open in sequence on enter (CSS, zones.css).
 */
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion";
import { zones } from "@/lib/content";
import Section, { SectionHead } from "./Section";
import { Picture, Placeholder } from "./Media";
import { Tag } from "./ui";
import BayDoor from "./BayDoor";
import "./zones.css";

export default function Zones() {
  const pin = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = pin.current;
        const section = el?.closest("section");
        if (!el || !section) return;
        const doors = gsap.utils.toArray<HTMLElement>(".lk-door", el);
        const board = el.querySelector(".lk-menu");
        section.classList.add("rs-scrub");
        gsap.set(doors, { "--p": 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          // pinSpacing must be explicit: GSAP turns it off when the pin's parent is a flex container
          // (sections are display:flex on desktop), which let the next section slide over the pin
          scrollTrigger: { trigger: el, start: "top top", end: "+=110%", pin: true, pinSpacing: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
        });
        // doors: one after another, each with a soft swing
        doors.forEach((d, i) => tl.to(d, { "--p": 1, duration: 1, ease: "power2.inOut" }, 0.15 + i * 0.5));
        const end = 0.15 + (doors.length - 1) * 0.5 + 1;
        if (board) tl.fromTo(board, { opacity: 0, y: -90, rotate: -16, transformOrigin: "50% -32px" }, { opacity: 1, y: 0, rotate: 0, duration: 1.1, ease: "back.out(2.2)" }, end - 1.2);
        // a short hold at the end so the open bays can be read before the pin releases
        tl.to({}, { duration: 0.35 });

        return () => {
          section.classList.remove("rs-scrub");
          gsap.set(doors, { clearProps: "--p" });
          if (board) gsap.set(board, { clearProps: "all" });
        };
      });
      return () => mm.revert();
    },
    { scope: pin },
  );

  return (
    <Section id="zones" className="zones">
      <div ref={pin} className="rs-pin fx-pin">
        <div className="rs-warm" aria-hidden />
        <div className="wrap rs-layout">
          <div className="rs-left">
            <SectionHead id="zones" title={zones.heading} sub={zones.sub} mega />
            <p className="rs-note reveal">{zones.note}</p>

            <div className="lk-menu reveal" style={{ ["--d" as string]: "240ms" }}>
              <svg className="lk-menu-cord" viewBox="0 0 200 34" aria-hidden>
                <path d="M10 34 100 4 190 34" />
                <circle cx="100" cy="4" r="4" />
              </svg>
              <p className="lk-menu-kicker">{zones.kit.name}</p>
              <p className="lk-menu-line">{zones.kit.line}</p>
              <ul className="lk-menu-rows">
                {zones.kit.rows.map((r) => (
                  <li key={r.item}>
                    <span className="lk-menu-item">{r.item}</span>
                    <span className="lk-menu-dots" aria-hidden />
                    <span className="lk-menu-price">{r.value}</span>
                  </li>
                ))}
              </ul>
              <p className="lk-menu-note">
                <span className="lk-menu-note-text">{zones.kit.note}</span>
              </p>
            </div>
          </div>

          <div className="lk-cabinet reveal" style={{ ["--d" as string]: "120ms" }}>
            <p className="lk-sign" aria-hidden>
              <span>Training floor</span>
            </p>
            <ul className="lk-grid">
              {zones.items.map((it, i) => {
                const no = String(i + 1).padStart(2, "0");
                const inside = `bay-${it.id}`;
                return (
                  <li key={it.id} className="lk-cell" style={{ ["--i" as string]: i }}>
                    <div className="lk-inside" id={inside}>
                      <div className="lk-media">
                        {it.media?.photo ? <Picture id={it.media.photo} alt={it.media.alt ?? ""} sizes="(min-width: 1024px) 24vw, 45vw" /> : <Placeholder label={`${it.name} zone`} />}
                        {it.media?.tag && <Tag className="shot-tag">{it.media.tag}</Tag>}
                      </div>
                      <h3>{it.name}</h3>
                      <p>{it.line}</p>
                    </div>
                    <BayDoor no={no} code={it.code} name={it.name} controls={inside} side={i === 2 || i === 4 ? "r" : "l"} />
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}

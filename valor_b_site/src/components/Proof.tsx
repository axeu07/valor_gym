"use client";
/**
 * 08 The build: what exists so far, on the shared pinned sideways journey. There are no reviews or
 * member results yet, so none are shown.
 * Left: heading and four facts, which count up inside red rings that draw as they count (<Effects />
 * drives both from [data-count] and [data-ring]). Track: what is visible in the gym's own posts, then
 * two then-and-now compare sliders of the building.
 * Desktop (≥1024px, motion OK): pinned, each card rises in as it arrives. Mobile: stacked cards.
 */
import { useRef } from "react";
import { gsap } from "@/lib/motion";
import { proof } from "@/lib/content";
import { enterInTrack, useHorizontalPin } from "@/lib/useHorizontalPin";
import Section, { SectionHead } from "./Section";
import { Picture } from "./Media";
import CompareSlider from "./CompareSlider";
import "./proof.css";

const R = 46;

export default function Proof() {
  const pin = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const trail = useRef<HTMLSpanElement>(null);

  useHorizontalPin({
    pin,
    viewport,
    track,
    onProgress: (p) => trail.current && gsap.set(trail.current, { scaleX: p }),
    setup: (ctx) => enterInTrack(ctx, gsap.utils.toArray<HTMLElement>(".hp-item", ctx.track), { y: 70, rotate: 2.5, opacity: 0 }),
  });

  return (
    <Section id="proof" className="proof hp-section">
      <div ref={pin} className="hp-pin fx-pin">
        <div className="wrap hp-side">
          <SectionHead id="proof" title={proof.heading} sub={proof.sub} mega />
          <dl className="pf-numbers rs-numbers">
            {proof.numbers.map((n, i) => (
              <div key={n.label} className="pf-num reveal" style={{ ["--d" as string]: `${i * 100}ms` }}>
                <dt>{n.label}</dt>
                <dd>
                  <svg viewBox="0 0 100 100" className="pf-ring" aria-hidden>
                    <circle cx="50" cy="50" r={R} className="pf-ring-track" />
                    <circle cx="50" cy="50" r={R} className="pf-ring-fill" pathLength={1} data-ring={1} transform="rotate(-90 50 50)" />
                  </svg>
                  <span className="pf-val">
                    <span data-count={n.value}>{n.value}</span>
                    {n.suffix && <span className="pf-suf">{n.suffix}</span>}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div ref={viewport} className="hp-viewport">
          <ul ref={track} className="hp-track pf-track">
            <li className="hp-item pf-label">
              <h3 className="rs-sub">{proof.facts.title}</h3>
              <p className="pf-note">{proof.facts.note}</p>
            </li>
            {proof.themes.map((t) => (
              <li key={t.title} className="hp-item pf-theme">
                <h4>{t.title}</h4>
                <p>{t.line}</p>
              </li>
            ))}
            <li className="hp-item pf-label">
              <h3 className="rs-sub">{proof.compare.title}</h3>
              <p className="pf-note">{proof.compare.note}</p>
            </li>
            {proof.compare.items.map((c) => (
              <li key={c.caption} className="hp-item bu-card">
                <CompareSlider
                  label={c.caption}
                  beforeTag={c.before.tag}
                  afterTag={c.after.tag}
                  before={<Picture id={c.before.photo} alt={c.before.alt} sizes="(min-width: 1024px) 24vw, 50vw" />}
                  after={<Picture id={c.after.photo} alt={c.after.alt} sizes="(min-width: 1024px) 24vw, 50vw" />}
                />
                <p className="bu-cap">{c.caption}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="hp-trail" aria-hidden>
          <span>Bare steel</span>
          <i>
            <span ref={trail} className="hp-trail-fill" />
          </i>
          <span>Gym</span>
        </div>
      </div>
    </Section>
  );
}

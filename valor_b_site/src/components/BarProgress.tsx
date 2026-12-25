"use client";
/**
 * Barbell progress indicator (bottom-left): one plate per value fills as you scroll through its
 * sections, and the V in the middle turns red once you reach pre-booking. Each value is also a button
 * that jumps to its first section.
 */
import { useEffect, useRef } from "react";
import { ScrollTrigger, scrollToTarget } from "@/lib/motion";
import { pillarById, progressMap } from "@/lib/content";
import { V_LEFT, V_RIGHT } from "./Mark";

/** plate x positions along the bar, inside an 88 x 44 box */
const X = [9, 19, 61, 71];

export default function BarProgress() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const triggers: ScrollTrigger[] = [];
    for (const m of progressMap) {
      const from = document.getElementById(m.from);
      const to = document.getElementById(m.to);
      const fill = el.querySelector<SVGRectElement>(`[data-plate="${m.pillar}"]`);
      if (!from || !to || !fill) continue;
      triggers.push(
        ScrollTrigger.create({
          trigger: from,
          start: "top 60%",
          endTrigger: to,
          end: "bottom 60%",
          onUpdate: (st) => fill.style.setProperty("--p", st.progress.toFixed(3)),
        }),
      );
    }
    const book = document.getElementById("book");
    if (book) triggers.push(ScrollTrigger.create({ trigger: book, start: "top 70%", onEnter: () => el.classList.add("is-centre"), onLeaveBack: () => el.classList.remove("is-centre") }));
    const first = document.getElementById("philosophy");
    if (first) triggers.push(ScrollTrigger.create({ trigger: first, start: "top 90%", onEnter: () => el.classList.add("is-shown"), onLeaveBack: () => el.classList.remove("is-shown") }));
    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <div ref={root} className="bar-progress" role="navigation" aria-label="Section progress">
      <svg viewBox="0 0 88 44" aria-hidden>
        <rect x="2" y="20.5" width="84" height="3" rx="1.5" className="bp-bar" />
        {progressMap.map((m, i) => (
          <g key={m.pillar}>
            <rect x={X[i]} y="3" width="8" height="38" rx="2" className="bp-plate" />
            <rect x={X[i]} y="3" width="8" height="38" rx="2" className="bp-fill" data-plate={m.pillar} />
          </g>
        ))}
        <g className="bp-v" transform="translate(33.5 15.7) scale(0.0162)">
          <path d={V_LEFT} />
          <path d={V_RIGHT} />
        </g>
      </svg>
      <ul>
        {progressMap.map((m) => (
          <li key={m.pillar}>
            <button type="button" onClick={() => scrollToTarget(`#${m.from}`)}>
              {pillarById(m.pillar).word}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";
/**
 * Countdown to opening day plus the build milestones, with the next one flagged. Rendered inside the
 * pinned Coaches screen (left column on desktop, after the cards on mobile).
 */
import { useEffect, useState } from "react";
import { opening, road } from "@/lib/content";
import { countdown, isPast, openingStatus } from "@/lib/opening";
import { Tag } from "./ui";

export default function OpeningBoard({ className = "" }: { className?: string }) {
  // null on the server and first paint: the clock only exists in the browser
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const status = now === null ? null : openingStatus(now);
  const left = now === null ? null : countdown(now);
  const done = road.steps.map((s) => now !== null && isPast(s.date, now));
  const next = now === null ? -1 : done.indexOf(false);
  const pad = (n?: number) => (n === undefined ? "--" : String(n).padStart(2, "0"));

  return (
    <div className={`tt ${className}`}>
      <div className="tt-head">
        <h3 className="h-sub">{road.title}</h3>
        <p className="tt-note">
          Opens {opening.label}. {opening.timeNote}: <Tag>TO CONFIRM</Tag>
        </p>
      </div>
      {status?.open ? (
        <p className="cd is-open">{status.text}</p>
      ) : (
        <div className="cd" role="timer" aria-label={status?.text ?? `Opens ${opening.label}`}>
          {([["Days", left?.days], ["Hours", left?.hours], ["Mins", left?.mins], ["Secs", left?.secs]] as const).map(([k, v]) => (
            <div key={k} aria-hidden>
              <b>{pad(v)}</b>
              <span>{k}</span>
            </div>
          ))}
        </div>
      )}
      <ol className="tt-rows">
        {road.steps.map((s, i) => (
          <li key={s.date} className={`tt-row ${done[i] ? "is-done" : ""} ${i === next ? "is-next" : ""}`}>
            <span className="tt-time">{s.when}</span>
            <span className="tt-name">{s.name}</span>
            {done[i] && <span className="tt-mins">Done</span>}
            {i === next && <span className="tt-flag">Next</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

"use client";
/**
 * One steel bay door (Zones section). Doors swing open by themselves when the section comes into view
 * (CSS, staggered); clicking a door closes / reopens it. What is behind it stays in the DOM the whole
 * time, so screen readers and no-JS visitors always get it.
 */
import { useState } from "react";
import Mark from "./Mark";

type Props = { no: string; code: string; name: string; controls: string; side: "l" | "r" };

export default function BayDoor({ no, code, name, controls, side }: Props) {
  const [shut, setShut] = useState(false);
  const [touched, setTouched] = useState(false);
  return (
    <button
      type="button"
      className={`lk-door lk-hinge-${side}`}
      data-shut={shut ? "true" : "false"}
      data-touched={touched || undefined}
      aria-expanded={!shut}
      aria-controls={controls}
      aria-label={`${shut ? "Open" : "Close"} bay ${no}: ${name}`}
      onClick={() => {
        setTouched(true);
        setShut((v) => !v);
      }}
    >
      <span className="lk-face" aria-hidden>
        <span className="lk-plate">
          <span className="lk-plate-no">Zone {no}</span>
        </span>
        <span className="lk-vent" />
        <span className="lk-code">{code}</span>
        <span className="lk-name">{name}</span>
        <span className="lk-lock">
          <span className="lk-tag">
            <Mark />
          </span>
        </span>
      </span>
      <span className="lk-back" aria-hidden />
    </button>
  );
}

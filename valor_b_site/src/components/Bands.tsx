/** Tape bands crossing the page with drifting words. CSS-only marquee; static under reduced motion. */
import Mark from "./Mark";
import "./bands.css";

export function Band({ words, tone }: { words: readonly string[]; tone: "red" | "paper" }) {
  const row = [...words, ...words];
  return (
    <div className={`band band-${tone}`} data-skew>
      <div className="band-track">
        {[0, 1].map((k) => (
          <p key={k} className="band-row" aria-hidden={k === 1 || undefined}>
            {row.map((w, i) => (
              <span key={i}>
                {w}
                <i aria-hidden>/</i>
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}

/** A single infinite marquee band (used between sections). */
export function Marquee({ words, tone = "red" }: { words: readonly string[]; tone?: "red" | "paper" }) {
  return (
    <div className="bands bands-single" role="presentation">
      <Band words={words} tone={tone} />
    </div>
  );
}

/**
 * A quiet transition between sections in place of a marquee: a bar that draws outward from the V as it
 * scrolls into view (CSS scroll-driven where supported, static otherwise and under reduced motion).
 */
export function Seam() {
  return (
    <div className="seam" role="presentation">
      <span className="seam-line seam-line-l" />
      <span className="seam-mark">
        <Mark />
      </span>
      <span className="seam-line seam-line-r" />
    </div>
  );
}

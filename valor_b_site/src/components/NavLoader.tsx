"use client";
/**
 * Section-change transition for the header links: a full-screen veil where the two halves of the V snap
 * together and plates slide onto the bar while the page jumps to the chosen section underneath, then the
 * veil lifts. Web Animations API with inline styles. Reduced motion: no veil, a plain jump.
 */
import { forwardRef, useImperativeHandle, useRef } from "react";
import { V_LEFT, V_RIGHT } from "./Mark";
import { getLenis, prefersReducedMotion } from "@/lib/motion";

export type NavLoaderHandle = { go: (href: string) => void };

/** plate x positions either side of the V, in the 240 x 100 veil drawing */
const PLATES = [22, 44, 180, 202];

const NavLoader = forwardRef<NavLoaderHandle>(function NavLoader(_, ref) {
  const veil = useRef<HTMLDivElement>(null);
  const busy = useRef<number[]>([]);

  const jump = (href: string) => {
    const el = href === "#top" ? document.body : document.querySelector<HTMLElement>(href);
    if (!el) return;
    const lenis = getLenis();
    if (href === "#top") {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
    } else if (lenis) lenis.scrollTo(el, { immediate: true, force: true });
    else el.scrollIntoView({ behavior: "auto", block: "start" });
  };

  useImperativeHandle(ref, () => ({
    go(href) {
      const v = veil.current;
      if (!v || prefersReducedMotion()) {
        jump(href);
        return;
      }
      busy.current.forEach((t) => window.clearTimeout(t));
      v.getAnimations({ subtree: true }).forEach((a) => a.cancel());

      v.style.visibility = "visible";
      v.style.pointerEvents = "auto";
      v.animate([{ opacity: 0 }, { opacity: 1, offset: 0.16 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1300, easing: "ease-in-out", fill: "forwards" });
      const run = (sel: string, frames: Keyframe[]) => v.querySelector(sel)?.animate(frames, { duration: 1300, easing: "cubic-bezier(0.3, 0, 0.2, 1)", fill: "backwards" });
      run("[data-l]", [{ transform: "translate(-900px, -700px)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.28 }, { transform: "none" }]);
      run("[data-r]", [{ transform: "translate(900px, -700px)", opacity: 0 }, { transform: "none", opacity: 1, offset: 0.28 }, { transform: "none" }]);
      run("[data-bar]", [{ transform: "scaleX(0)" }, { transform: "scaleX(0)", offset: 0.22 }, { transform: "scaleX(1)", offset: 0.42 }, { transform: "none" }]);
      v.querySelectorAll("[data-plate]").forEach((g, i) => {
        const from = i < 2 ? -70 : 70;
        const inner = i === 1 || i === 2;
        const a = inner ? 0.34 : 0.46;
        g.animate([{ transform: `translateX(${from}px)`, opacity: 0 }, { transform: `translateX(${from}px)`, opacity: 0, offset: a }, { transform: "none", opacity: 1, offset: a + 0.16 }, { transform: "none", opacity: 1 }], { duration: 1300, easing: "ease-out" });
      });

      busy.current = [
        window.setTimeout(() => jump(href), 260), // jump while the veil covers the page
        window.setTimeout(() => {
          v.style.visibility = "hidden";
          v.style.pointerEvents = "none";
        }, 1320),
      ];
    },
  }));

  return (
    <div
      ref={veil}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99,
        display: "grid",
        placeItems: "center",
        // see-through, heavily blurred page behind the spinner
        background: "rgb(10 10 10 / 0.45)",
        backdropFilter: "blur(18px) saturate(1.1)",
        WebkitBackdropFilter: "blur(18px) saturate(1.1)",
        visibility: "hidden",
        pointerEvents: "none",
        opacity: 0,
      }}
    >
      <svg viewBox="0 0 240 100" style={{ width: "min(80vw, 520px)", overflow: "visible" }}>
        <rect data-bar x="6" y="47" width="228" height="6" rx="2" fill="#bec1c4" style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }} />
        {PLATES.map((x, i) => (
          <rect key={x} data-plate x={x} y="6" width="16" height="88" rx="4" fill={i === 1 || i === 2 ? "#e0140c" : "#f5f5f2"} />
        ))}
        <g transform="translate(81.5 27) scale(0.0593)" fill="#e0140c">
          <path data-l d={V_LEFT} />
          <path data-r d={V_RIGHT} />
        </g>
      </svg>
    </div>
  );
});

export default NavLoader;

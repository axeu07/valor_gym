"use client";
/**
 * Intro (~2.4 s, once per session, skippable with the button, Esc or a click):
 *   0–0.8s   the two halves of the red V fly in from opposite corners
 *   0.8–1.0s they lock together (flash, small kick)
 *   1.0–1.5s the rest of the logo wipes out from behind the V; the page lights (`.lit` + IGNITE)
 *   1.8–2.4s FLIP: the V moves and scales onto the V in the middle of the hero barbell, the
 *            wordmark and the black backdrop fade, and the plates load on (barbell.css)
 * Transform/opacity/clip-path only. Reduced motion: skips straight to the final state.
 */
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion";
import { IGNITE, INTRO_DONE, INTRO_KEY } from "@/lib/intro";
import Logo from "./Logo";

export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (html.dataset.intro !== "pending" || !el) {
      html.classList.add("lit");
      setActive(false);
      return;
    }
    html.dataset.intro = "running";
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let finished = false;
    const ignite = () => {
      if (html.classList.contains("lit")) return;
      html.classList.add("lit");
      window.dispatchEvent(new Event(IGNITE));
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        /* private mode: the intro may replay, which is fine */
      }
      ignite();
      delete html.dataset.intro;
      window.dispatchEvent(new Event(INTRO_DONE));
      setActive(false);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const q = gsap.utils.selector(el);
    const mark = q(".mark")[0] as unknown as SVGSVGElement;
    const stage = q(".intro-stage")[0] as HTMLElement;

    // FLIP target: the hero's V, measured at the moment the move starts (so resizes are respected)
    const flip = () => {
      const to = document.querySelector(".hero .bb-v")?.getBoundingClientRect();
      const from = mark.getBoundingClientRect();
      if (!to || to.width === 0 || to.bottom < 0 || to.top > window.innerHeight) return { x: 0, y: 0, scale: 0.6, opacity: 0 };
      return {
        x: to.left + to.width / 2 - (from.left + from.width / 2),
        y: to.top + to.height / 2 - (from.top + from.height / 2),
        scale: to.width / from.width,
        opacity: 1,
      };
    };

    // the halves live in the V's own 1302-unit space; start them well off screen
    const far = 2600;
    const tl = gsap.timeline({ onComplete: finish });
    tl.fromTo(q(".mark-l"), { x: -far, y: -far * 0.8, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.8, ease: "power4.in" }, 0)
      .fromTo(q(".mark-r"), { x: far, y: -far * 0.8, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.8, ease: "power4.in" }, 0)
      .fromTo(q(".intro-flash"), { scale: 0.2, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.5, ease: "power2.out" }, 0.8)
      .fromTo(stage, { y: 18 }, { y: 0, duration: 0.4, ease: "elastic.out(1.4, 0.35)" }, 0.8)
      .fromTo(q(".logo-wordmark"), { clipPath: "inset(0 100% 0 0)", x: -30 }, { clipPath: "inset(0 0% 0 0)", x: 0, duration: 0.55, ease: "power3.out" }, 0.95)
      .call(ignite, [], 1.5)
      .to(q(".logo-wordmark"), { opacity: 0, duration: 0.25 }, 1.8)
      .add(() => {
        const f = flip();
        gsap.to(mark, { x: f.x, y: f.y, scale: f.scale, opacity: f.opacity, duration: 0.6, ease: "power3.inOut" });
      }, 1.8)
      .to(q(".intro-bg"), { opacity: 0, duration: 0.6, ease: "power2.inOut" }, 1.8)
      .to(q(".intro-skip"), { opacity: 0, duration: 0.2 }, 1.8)
      .to({}, { duration: 0.62 }, 1.8);

    const skip = () => {
      tl.kill();
      gsap.killTweensOf(mark);
      gsap.to(el, { opacity: 0, duration: 0.25, onComplete: finish });
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    const onResize = () => skip();
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    el.addEventListener("click", skip);
    return () => {
      tl.kill();
      gsap.killTweensOf([mark, el]);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      el.removeEventListener("click", skip);
      // Don't finish here. React StrictMode (dev) mounts, cleans up and mounts again: hand the state
      // back so the second mount replays the intro instead of bailing out.
      if (!finished) html.dataset.intro = "pending";
    };
  }, []);

  if (!active) return null;
  return (
    <div ref={root} className="intro" role="presentation">
      <div className="intro-bg" />
      <div className="intro-stage">
        <span className="intro-flash" aria-hidden />
        <Logo />
      </div>
      <button type="button" className="intro-skip">
        Skip intro
      </button>
    </div>
  );
}

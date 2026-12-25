"use client";
/**
 * 09 Membership + pre-booking, one section on a pinned sideways journey: the enquiry cards → the featured
 * pre-booking card → the founding-member pass. No prices are published, so every card says so and hands
 * over to WhatsApp or the phone. The featured card's toggle (new / already lifting) carries into the pass.
 * Desktop (≥1024px, motion OK): heading on the left; as the track travels, each card is dealt onto the
 * table (drops in with a spin, scrubbed). When the featured card lands, a red plate stamp slams onto it
 * with a shake; then the pass prints. "Pre-book" links scroll the journey to the pass.
 * Mobile / reduced motion: cards are a swipe row (mobile.css), the pass sits below, and the stamp lands
 * once in view. DOM keeps .pl-cards > (.pl-card.is-featured + ul.pl-grid > li.pl-card) for the phone
 * rules; the desktop order (featured last) comes from CSS `order`.
 */
import { useRef, useSyncExternalStore } from "react";
import { gsap, prefersReducedMotion, punch, ScrollTrigger, useGSAP } from "@/lib/motion";
import { plans, telLink, waLink } from "@/lib/content";
import { enterInTrack, HPIN_MQ, useHorizontalPin } from "@/lib/useHorizontalPin";
import Section, { SectionHead } from "./Section";
import { Confirm } from "./ui";
import Button, { WhatsAppIcon } from "./Button";
import { getLevel, LEVEL_EVENT, setLevel } from "@/lib/booking";
import Mark from "./Mark";
import PreBook from "./PreBook";

const SPIN = [-14, 10, -7, 12, -3];

const subscribeLevel = (cb: () => void) => {
  window.addEventListener(LEVEL_EVENT, cb);
  return () => window.removeEventListener(LEVEL_EVENT, cb);
};

export default function Plans() {
  const f = plans.featured;
  const saved = useSyncExternalStore(subscribeLevel, getLevel, () => null);
  const level = Math.max(0, f.levels.findIndex((l) => l.name === saved));
  const noteRef = useRef<HTMLParagraphElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLSpanElement>(null);
  const stamped = useRef(false);

  const stamp = (on: boolean) => {
    const seal = pin.current?.querySelector<HTMLElement>(".pl-stamp");
    if (!seal || on === stamped.current) return;
    stamped.current = on;
    seal.classList.toggle("is-stamped", on);
    // the stamp lands ~0.25s into its slam animation; shake the table, not the (scrubbed) card
    const table = viewport.current;
    if (on && table) window.setTimeout(() => punch(table), 250);
  };

  useHorizontalPin({
    pin,
    viewport,
    track,
    onProgress: (p) => trail.current && gsap.set(trail.current, { scaleX: p }),
    setup: (ctx) => {
      const section = ctx.pin.closest("section");
      section?.classList.add("pl-deal");
      const tr = ctx.track;
      // dealing order = visual order (CSS `order`): the plain plans, the featured plan, then the pass
      const items = [...gsap.utils.toArray<HTMLElement>(".pl-grid > .pl-card", tr), ...gsap.utils.toArray<HTMLElement>(".pl-card.is-featured, #book", tr)];
      const book = tr.querySelector<HTMLElement>("#book");
      const undo = enterInTrack(
        ctx,
        items,
        (el, i) => (el === book ? { y: 90, opacity: 0 } : { y: () => -window.innerHeight * 0.5, x: 120, rotate: SPIN[i % SPIN.length], opacity: 0 }),
        (el) => {
          if (el.classList.contains("is-featured"))
            return { onUpdate: (s: ScrollTrigger) => stamp(s.progress > 0.97 || (stamped.current && s.progress > 0.6)), onLeave: () => stamp(true) };
          if (el === book) return { onUpdate: (s: ScrollTrigger) => void (s.progress > 0.85 && book.classList.add("is-in")), onLeave: () => book.classList.add("is-in") };
        },
      );

      // "Pre-book" links: travel the journey to the ticket instead of jumping to the pin's top
      const onClick = (e: MouseEvent) => {
        const a = (e.target as Element).closest?.('a[href="#book"]');
        if (!a || !book) return;
        // capture phase on document: runs before React's handlers (nav's own scroll-to), which we skip
        e.preventDefault();
        e.stopPropagation();
        ctx.scrollToItem(book);
      };
      document.addEventListener("click", onClick, true);
      return () => {
        undo();
        document.removeEventListener("click", onClick, true);
        section?.classList.remove("pl-deal");
      };
    },
  });

  // mobile / reduced motion: the stamp lands once the featured card is in view
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`not all and ${HPIN_MQ}`, () => {
        const seal = pin.current?.querySelector(".pl-stamp");
        if (!seal) return;
        const st = ScrollTrigger.create({ trigger: seal, start: "top 75%", once: true, onEnter: () => stamp(true) });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: pin },
  );

  const pick = (i: number) => {
    setLevel(f.levels[i].name);
    if (noteRef.current && !prefersReducedMotion()) gsap.fromTo(noteRef.current, { y: 10, opacity: 0.3 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out" });
  };

  return (
    <Section id="plans" className="plans hp-section">
      <div ref={pin} className="hp-pin fx-pin pl-pin">
        <div className="wrap pl-layout hp-side">
          <SectionHead id="plans" title={plans.heading} sub={plans.sub} mega />
        </div>

        <div ref={viewport} className="hp-viewport">
          <div ref={track} className="hp-track pl-track">
            <div className="pl-cards">
              <article className="pl-card pl-flip pl-feature is-featured">
                <div className="pl-toggle" role="group" aria-label="Your experience">
                  {f.levels.map((l, i) => (
                    <button key={l.id} type="button" aria-pressed={i === level} className={i === level ? "is-on" : ""} onClick={() => pick(i)}>
                      {l.name}
                    </button>
                  ))}
                  <span className="pl-toggle-thumb" style={{ transform: `translateX(${level * 100}%)` }} aria-hidden />
                </div>
                <h3 className="pl-feature-name">{f.name}</h3>
                <p className="pl-price">
                  <span>{f.big}</span> <span className="pl-per">{f.per}</span>
                </p>
                <p className="pl-call">Call for price</p>
                <p className="pl-note" ref={noteRef}>
                  {f.levels[level].note}
                </p>
                <Button href="#book">Take a place</Button>
                <div className="stamp pl-stamp" aria-hidden>
                  <Mark />
                  <span>First 100</span>
                </div>
              </article>

              <ul className="pl-grid">
                {plans.list.map((p, i) => (
                  <li key={p.id} className="pl-card pl-flip" style={{ ["--d" as string]: `${120 + i * 100}ms` }}>
                    <h3>{p.name}</h3>
                    <p className="pl-call">Call for price</p>
                    <p className="pl-note">
                      <Confirm confirmed={p.confirmed} /> {p.note}
                    </p>
                    <Button href={waLink(`Hi Valor Strength! Could you share details for ${p.name.toLowerCase()}?`)} external variant="ghost" icon={<WhatsAppIcon />}>
                      Ask on WhatsApp
                    </Button>
                    <a className="pl-tel" href={telLink} aria-label={`Call about ${p.name.toLowerCase()}`}>
                      or call
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <PreBook />
          </div>
        </div>

        <div className="hp-trail" aria-hidden>
          <span>Membership</span>
          <i>
            <span ref={trail} className="hp-trail-fill" />
          </i>
          <span>Your pass</span>
        </div>
      </div>
    </Section>
  );
}

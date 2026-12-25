"use client";
/**
 * Footer contact plates: a stack of plates pushed together on a short bar beside the logo. When the
 * visitor reaches the end of the page they slide off and roll to the right into a row, one per contact
 * channel. Transform/opacity only; already spread out (no animation) under prefers-reduced-motion.
 * Styles: footer-plates.css.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { contact, mapsUrl, telLink, waLink } from "@/lib/content";
import { WhatsAppIcon } from "./Button";
import "./footer-plates.css";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M6.6 3.5h2.6l1.4 4.2-2 1.4a12 12 0 0 0 6.3 6.3l1.4-2 4.2 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

/** only: "mobile" rings show below 768px, "desktop" rings from 768px (footer-rings.css). */
type Ring = { key: string; label: string; href: string; aria: string; icon: ReactNode; external?: boolean; only?: "mobile" | "desktop" };

// Phones: WhatsApp, Instagram, Maps, Mail. Larger screens: WhatsApp, Instagram, Mail, Call.
const RINGS: Ring[] = [
  { key: "wa", label: "WhatsApp", href: waLink("Hi Valor Strength! I have a question."), aria: "Chat with Valor Strength on WhatsApp (opens in a new tab)", icon: <WhatsAppIcon />, external: true },
  { key: "ig", label: "Instagram", href: contact.instagram.value.url, aria: `Valor Strength on Instagram, ${contact.instagram.value.handle} (opens in a new tab)`, icon: <InstagramIcon />, external: true },
  { key: "map", label: "Maps", href: mapsUrl, aria: "Valor Strength on Google Maps (opens in a new tab)", icon: <PinIcon />, external: true, only: "mobile" },
  { key: "mail", label: "Mail", href: `mailto:${contact.email.value}`, aria: `Email Valor Strength at ${contact.email.value}`, icon: <MailIcon /> },
  { key: "call", label: "Call", href: telLink, aria: `Call Valor Strength on ${contact.phoneDisplay}`, icon: <PhoneIcon />, only: "desktop" },
];

export default function FooterPlates() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // The spread-out row is the natural (CSS) layout. For the stacked state, each plate gets an offset
    // (--jx) that pushes it up against its neighbour at the left end of the bar.
    const place = () => {
      // only the rings shown at this width (one per breakpoint is display:none)
      const items = Array.from(el.querySelectorAll<HTMLElement>(".ft-ring")).filter((li) => li.offsetWidth > 0);
      if (!items.length) return;
      items.forEach((li, i) => li.style.setProperty("--i", String(i)));
      const s = items[0].offsetWidth;
      const o = s * 0.2; // how much of each plate shows past the one in front
      const first = items[0].offsetLeft;
      items.forEach((li, i) => {
        li.style.setProperty("--jx", `${first + i * o - li.offsetLeft}px`);
      });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    // Slide off when the visitor reaches the Visit section: the stack is shown first (held
    // briefly once it is on screen so it is actually seen), then the plates roll out. Leaving the
    // section stacks them again, so the moment replays.
    const visit = document.getElementById("visit");
    let inVisit = false;
    let ringsSeen = false;
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      if (inVisit && ringsSeen) timer = window.setTimeout(() => el.classList.add("is-broken"), 900);
      else el.classList.remove("is-broken");
    };
    const ioVisit = new IntersectionObserver(
      ([e]) => {
        // "visiting" = the Visit section has reached the upper half of the screen (or is still on it below)
        inVisit = e.isIntersecting || e.boundingClientRect.top < 0;
        update();
      },
      { rootMargin: "0px 0px -50% 0px" },
    );
    const ioRings = new IntersectionObserver(
      ([e]) => {
        ringsSeen = e.isIntersecting;
        update();
      },
      { threshold: 1 },
    );
    if (visit) ioVisit.observe(visit);
    else inVisit = true;
    ioRings.observe(el);
    // Phones: the floating WhatsApp button and the progress bar step aside once the footer is on
    // screen (the rings take over as the contact links). CSS: html.at-footer in footer-rings.css.
    const footer = el.closest("footer");
    const ioFooter = new IntersectionObserver(([e]) => document.documentElement.classList.toggle("at-footer", e.isIntersecting));
    const grid = footer?.querySelector(".footer-grid");
    if (grid) ioFooter.observe(grid);
    return () => {
      window.clearTimeout(timer);
      ioFooter.disconnect();
      document.documentElement.classList.remove("at-footer");
      ioVisit.disconnect();
      ioRings.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={root} className="ft-rings">
      <span className="ft-rings-bar" aria-hidden />
      <ul className="ft-rings-list" aria-label="Contact Valor Strength">
        {RINGS.map((r, i) => (
          <li key={r.key} className={`ft-ring${r.only ? ` ft-ring-${r.only}` : ""}`} style={{ ["--i" as string]: i }}>
            <a href={r.href} aria-label={r.aria} {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <span className="ft-ring-icon">{r.icon}</span>
              <span className="ft-ring-label">{r.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

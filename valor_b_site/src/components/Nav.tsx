"use client";
/**
 * Top bar (always visible): logo, section links, live countdown chip and the one red CTA.
 * Clicking a link (or the logo, for home) splits and re-joins the header V and plays the barbell veil
 * (NavLoader) while the page moves to the section. Mobile: full-screen menu.
 */
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { getLenis, prefersReducedMotion } from "@/lib/motion";
import { nav } from "@/lib/content";
import Logo from "./Logo";
import { StatusChip } from "./ui";
import NavLoader, { type NavLoaderHandle } from "./NavLoader";

export default function Nav() {
  const [open, setOpen] = useState(false);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const loader = useRef<NavLoaderHandle>(null);
  const [solid, setSolid] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.classList.add("menu-open");
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.documentElement.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // The header V splits and snaps back together on every click. Reduced motion: nothing moves.
  const snapLogo = () => {
    if (prefersReducedMotion()) return;
    for (const [sel, dir] of [[".mark-l", -1], [".mark-r", 1]] as const) {
      const half = logoRef.current?.querySelector(sel);
      half?.getAnimations().forEach((a) => a.cancel());
      half?.animate([{ transform: "none" }, { transform: `translate(${dir * 260}px, -180px)`, offset: 0.35 }, { transform: "none", offset: 0.7 }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
    }
  };

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setOpen(false);
    snapLogo();
    // the barbell veil covers the page while it moves to the section (NavLoader)
    requestAnimationFrame(() => loader.current?.go(href));
    history.replaceState(null, "", href);
  };

  return (
    <>
      <header className={`nav ${solid ? "is-solid" : ""}`}>
        <div className="nav-inner">
          <a
            ref={logoRef}
            href="#top"
            className="nav-logo"
            onClick={(e) => go(e, "#top")}
            aria-label="Valor Strength, back to top"
          >
            <Logo />
          </a>
          <nav aria-label="Main" className="nav-links">
            {nav.links.map((l) => (
              <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className="nav-right">
            <StatusChip className="nav-status" />
            <a
              href={nav.cta.href}
              className="btn btn-red btn-sm"
              onClick={(e) => go(e, nav.cta.href)}
            >
              {nav.cta.label}
            </a>
            <button
              ref={toggleRef}
              type="button"
              className="nav-toggle"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              <span aria-hidden />
              <span aria-hidden />
            </button>
          </div>
        </div>
        <div
          id="mobile-menu"
          ref={menuRef}
          className={`nav-menu ${open ? "is-open" : ""}`}
          hidden={!open}
        >
          <nav aria-label="Mobile">
            {nav.links.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => go(e, l.href)}
                style={{ ["--i" as string]: i }}
              >
                {l.label}
              </a>
            ))}
            <a
              href={nav.cta.href}
              className="btn btn-red"
              onClick={(e) => go(e, nav.cta.href)}
            >
              {nav.cta.label}
            </a>
          </nav>
        </div>
      </header>
      <NavLoader ref={loader} />
    </>
  );
}

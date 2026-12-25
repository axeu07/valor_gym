/**
 * Footer: the arched roof trusses (parallax), then brand / address / opening and, on the same row, a faint
 * logo that fills with colour as you reach the bottom (scrubbed in <Effects />, transform only) with the
 * contact plates beside it (FooterPlates: they slide off the bar to the right), then links.
 */
import { contact, footer, fullAddress, nav, opening, site, telLink } from "@/lib/content";
import FooterPlates from "./FooterPlates";
import Mark from "./Mark";
import TrussRoof from "./TrussRoof";
import Visit from "./Visit";
import { Tag } from "./ui";
import { asset } from "@/lib/media";

export default function Footer() {
  return (
    <footer className="footer">
      <Visit />
      <div className="ft-hero">
        <div className="ft-truss" data-ft-truss>
          <TrussRoof className="footer-truss" />
        </div>
      </div>
      <div className="wrap footer-grid ft-grid">
        <div className="footer-brand">
          <p className="footer-line">{footer.line}</p>
          <p className="footer-meaning">
            {footer.meaning}
          </p>
        </div>
        <div>
          <h2 className="footer-h">Visit</h2>
          <p>{fullAddress}</p>
          <p>
            <a href={`mailto:${contact.email.value}`}>{contact.email.value}</a>
          </p>
          <p>
            <a href={telLink}>{contact.phoneDisplay}</a>
          </p>
        </div>
        <div>
          <h2 className="footer-h">Opening</h2>
          <p>{opening.label}</p>
          <p className="muted">
            {opening.timeNote} <Tag>TO CONFIRM</Tag>
          </p>
        </div>
        <div className="ft-mark">
          <div className="ft-word" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/logo-mono-white.svg")} alt="" className="ft-word-outline" width={3271} height={776} loading="lazy" />
            <span className="ft-word-fill" data-ft-fill>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/brand/logo-dark-bg.svg")} alt="" className="ft-word-fill-inner" data-ft-fill-inner width={3271} height={776} loading="lazy" />
            </span>
          </div>
          {/* mobile only: the brand block is hidden and its tagline sits beside the big word */}
          <div className="ft-tag">
            <p className="footer-line">{footer.line}</p>
            <p className="footer-meaning">
              {footer.meaning}
            </p>
          </div>
          <FooterPlates />
        </div>
        <nav aria-label="Footer" className="footer-nav">
          {nav.links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
          <a href={nav.cta.href}>{nav.cta.label}</a>
        </nav>
      </div>
      <div className="wrap footer-base">
        <Mark className="footer-v" />
        <p>
          © {new Date().getFullYear()} {site.name}, {site.city}. Website preview: details marked TO CONFIRM are awaiting confirmation.
        </p>
      </div>
    </footer>
  );
}

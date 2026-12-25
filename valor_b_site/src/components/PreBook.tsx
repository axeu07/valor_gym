"use client";
/**
 * Pre-booking pass: the last stop of 09's sideways journey (id="book", so every "Pre-book" link lands
 * here). An honest WhatsApp enquiry with a phone alternative and no backend, styled as a founding-member
 * pass with a red plate stamp. The pass prints out of a slot when this block scrolls into view (.is-in,
 * added here; tail-motion.css); on send the stamp slams down with a small shake. Valid form → a pre-filled
 * WhatsApp message in a new tab. Picks up the experience level chosen on the featured card (lib/booking.ts).
 */
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { punch, prefersReducedMotion, ScrollTrigger } from "@/lib/motion";
import { booking, contact, opening, telLink, waLink } from "@/lib/content";
import { LEVEL_EVENT, getLevel } from "@/lib/booking";
import { HPIN_MQ } from "@/lib/useHorizontalPin";
import { MicroLabel, StatusChip, Tag } from "./ui";
import { WhatsAppIcon } from "./Button";
import Mark from "./Mark";

type Errors = Partial<Record<"name" | "phone", string>>;

const firstDay = () => {
  const today = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60_000).toISOString().slice(0, 10);
  return today > opening.date ? today : opening.date;
};
const noSubscribe = () => () => {};
const subscribeLevel = (cb: () => void) => {
  window.addEventListener(LEVEL_EVENT, cb);
  return () => window.removeEventListener(LEVEL_EVENT, cb);
};

export default function PreBook() {
  const uid = useId();
  // the level chosen on the featured card, and the earliest day a visit can be: opening day or later (IST)
  const level = useSyncExternalStore(subscribeLevel, getLevel, () => null);
  const minDate = useSyncExternalStore(noSubscribe, firstDay, () => opening.date);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const ticket = useRef<HTMLFormElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // print the ticket when this block (not the whole Plans section) comes into view. On the desktop
  // sideways journey Plans prints it instead, when the ticket is carried on screen.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia(HPIN_MQ).matches) return;
    if (prefersReducedMotion()) {
      el.classList.add("is-in");
      return;
    }
    const st = ScrollTrigger.create({ trigger: el, start: "top 75%", once: true, onEnter: () => el.classList.add("is-in") });
    return () => st.kill();
  }, []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const phone = String(f.get("phone") ?? "").replace(/[\s-]/g, "");
    const interest = String(f.get("interest") ?? "");
    const date = String(f.get("date") ?? "");
    const time = String(f.get("time") ?? "");
    const errs: Errors = {};
    if (name.length < 2) errs.name = "Please enter your name.";
    if (!/^(\+?91)?[6-9]\d{9}$/.test(phone)) errs.phone = "Please enter a 10-digit Indian mobile number.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`);
      first?.focus();
      return;
    }
    const lines = [
      "Hi Valor Strength! I'd like to pre-book.",
      `Name: ${name}`,
      `Mobile: ${phone}`,
      `Interested in: ${interest}`,
      level ? `Experience: ${level}` : "",
      date ? `First visit: ${date}` : "",
      time ? `Preferred time: ${time}` : "",
    ].filter(Boolean);
    window.open(waLink(lines.join("\n")), "_blank", "noopener,noreferrer");
    setSent(true);
    // the stamp lands ~0.25s into its slam animation
    window.setTimeout(() => ticket.current && punch(ticket.current), 250);
  };

  return (
    <div ref={root} id="book" className="book pl-book" role="region" aria-labelledby="book-title">
      <div className="wrap bk-grid">
        <header className="section-head bk-head">
          <MicroLabel className="reveal">
            Pre-booking
          </MicroLabel>
          <h3 id="book-title" className="h-display bk-title reveal">
            {booking.heading}
          </h3>
          <p className="lede reveal" style={{ ["--d" as string]: "160ms" }}>
            {booking.sub}
          </p>
          <p className="bk-tag reveal">
            <StatusChip />
          </p>
          <p className="bk-tag reveal">
            <a className="bk-call" href={telLink}>
              Call {contact.phoneDisplay}
            </a>
          </p>
          <p className="bk-tag reveal">
            <Tag>TO CONFIRM</Tag> Price, places left and the WhatsApp number.
          </p>
        </header>

        <div className="bk-slot">
          <span className="bk-slot-mouth" aria-hidden />
          <div className="bk-slot-window">
        <form ref={ticket} className="ticket" onSubmit={submit} noValidate aria-describedby={`${uid}-note`}>
          <div className="ticket-stub" aria-hidden>
            <span>Founding member</span>
            <span>First 100</span>
          </div>
          <div className="ticket-body">
            <p className="ticket-title">
              Valor <span>Pre-booking</span>
            </p>

            <div className="field">
              <label htmlFor={`${uid}-name`}>Your name</label>
              <input id={`${uid}-name`} name="name" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? `${uid}-name-err` : undefined} />
              {errors.name && (
                <p id={`${uid}-name-err`} className="field-err">
                  {errors.name}
                </p>
              )}
            </div>
            <div className="field">
              <label htmlFor={`${uid}-phone`}>Mobile number</label>
              <input id={`${uid}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={!!errors.phone} aria-describedby={errors.phone ? `${uid}-phone-err` : undefined} />
              {errors.phone && (
                <p id={`${uid}-phone-err`} className="field-err">
                  {errors.phone}
                </p>
              )}
            </div>
            <div className="field">
              <label htmlFor={`${uid}-interest`}>I&apos;m interested in</label>
              <select id={`${uid}-interest`} name="interest" defaultValue={booking.interests[0]}>
                {booking.interests.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor={`${uid}-date`}>First visit</label>
                <input id={`${uid}-date`} name="date" type="date" min={minDate} />
              </div>
              <div className="field">
                <label htmlFor={`${uid}-time`}>Time of day</label>
                <select id={`${uid}-time`} name="time" defaultValue="">
                  <option value="">Any time</option>
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Evening</option>
                </select>
              </div>
            </div>
            {level && (
              <p className="ticket-goal">
                Experience: <strong>{level}</strong>
              </p>
            )}

            <button type="submit" className="btn btn-red ticket-send">
              <span aria-hidden className="btn-icon">
                <WhatsAppIcon />
              </span>
              <span>Send on WhatsApp</span>
            </button>
            <p id={`${uid}-note`} className="ticket-note">
              This sends an enquiry. Your place is booked once the gym replies.
            </p>
            <p className="sr-only" role="status">
              {sent ? "WhatsApp opened in a new tab with your request." : ""}
            </p>
          </div>
          <div className={`stamp ${sent ? "is-stamped" : ""}`} aria-hidden>
            <Mark />
            <span>Valor</span>
          </div>
        </form>
          </div>
        </div>
      </div>
    </div>
  );
}

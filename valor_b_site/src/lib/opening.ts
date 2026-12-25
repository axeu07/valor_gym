/**
 * Countdown and status for opening day in IST (Asia/Kolkata), whatever the visitor's timezone.
 * The date comes from content.ts. The opening hour is unconfirmed, so the clock runs to the start of the day.
 */
import { opening } from "./content";

const DAY = 86_400_000;
const START = Date.parse(`${opening.date}T00:00:00+05:30`);
const istDay = (t: number) => Math.floor((t + 330 * 60_000) / DAY);

export type OpeningStatus = { open: boolean; days: number; text: string };

export function openingStatus(now = Date.now()): OpeningStatus {
  const days = istDay(START) - istDay(now);
  if (days > 1) return { open: false, days, text: `Doors open in ${days} days` };
  if (days === 1) return { open: false, days, text: "Doors open tomorrow" };
  if (days === 0) return { open: true, days, text: "Opening day is today" };
  return { open: true, days, text: "Now open" };
}

/** Time left, split into clock parts. All zero once the day has started. */
export function countdown(now = Date.now()) {
  const s = Math.max(0, Math.floor((START - now) / 1000));
  return { days: Math.floor(s / 86_400), hours: Math.floor(s / 3600) % 24, mins: Math.floor(s / 60) % 60, secs: s % 60 };
}

/** Milestone date ("YYYY-MM-DD") relative to today in IST: past, today or future. */
export const isPast = (date: string, now = Date.now()) => istDay(Date.parse(`${date}T00:00:00+05:30`)) <= istDay(now);

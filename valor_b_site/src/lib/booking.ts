/**
 * Hand-off from the pre-booking card to the enquiry form (no backend: it only pre-fills the message).
 * The card stores the chosen level; the form reads it and listens for changes.
 */
export const LEVEL_EVENT = "valor:level";
const KEY = "valor-level";

export function setLevel(level: string) {
  try {
    sessionStorage.setItem(KEY, level);
  } catch {
    /* storage unavailable: the message just leaves the level out */
  }
  window.dispatchEvent(new CustomEvent(LEVEL_EVENT));
}

export function getLevel(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

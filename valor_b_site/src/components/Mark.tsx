/** The real split V from Valor's logo, as two halves so each can move on its own. */
export const V_BOX = "0 0 1302 776";
export const V_LEFT = "M13 0H311L608 383L464 559Z";
export const V_RIGHT = "M988 0H1289L644 776L494 595Z";

export default function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={V_BOX} className={`mark ${className}`} aria-hidden>
      <path className="mark-l" d={V_LEFT} />
      <path className="mark-r" d={V_RIGHT} />
    </svg>
  );
}

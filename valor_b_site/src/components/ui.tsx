"use client";
/** Small shared UI: section labels, honesty tags and the live opening countdown chip. */
import { useEffect, useState, type ReactNode } from "react";
import { opening } from "@/lib/content";
import { openingStatus, type OpeningStatus } from "@/lib/opening";

/** `04 —— The platform` style label. */
export function MicroLabel({ index, children, className = "" }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <p className={`micro ${className}`}>
      {index && <span className="micro-index">{index}</span>}
      <span aria-hidden className="micro-rule" />
      <span>{children}</span>
    </p>
  );
}

/** Dashed pill marking unconfirmed content: TO CONFIRM / 3D RENDER / PHOTO COMING. */
export function Tag({ children = "TO CONFIRM", className = "" }: { children?: ReactNode; className?: string }) {
  return <span className={`demo-tag ${className}`}>{children}</span>;
}

/** Renders a TO CONFIRM tag only when `confirmed` is false. */
export function Confirm({ confirmed, label = "TO CONFIRM" }: { confirmed: boolean; label?: string }) {
  return confirmed ? null : <Tag>{label}</Tag>;
}

/** Live status in IST: "Doors open in 2 days" / "Opening day is today" / "Now open". */
export function StatusChip({ className = "" }: { className?: string }) {
  const [status, setStatus] = useState<OpeningStatus | null>(null);
  useEffect(() => {
    const tick = () => setStatus(openingStatus());
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={`chip status ${className}`} data-state={status ? (status.open ? "open" : "closed") : "unknown"}>
      <span aria-hidden className="status-dot" />
      <span>{status?.text ?? `Opens ${opening.short}`}</span>
    </span>
  );
}

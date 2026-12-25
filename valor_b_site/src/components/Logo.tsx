/**
 * Valor Strength logo: the inline split V (animated by the nav and the intro) plus the wordmark file.
 * Both use the full logo's viewBox proportions, so together they are the real logo.
 */
import { asset } from "@/lib/media";
import Mark from "./Mark";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`logo ${className}`} role="img" aria-label="Valor Strength">
      <Mark />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/brand/wordmark.svg")} alt="" className="logo-wordmark" width={3271} height={776} />
    </span>
  );
}

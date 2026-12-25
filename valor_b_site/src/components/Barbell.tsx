/**
 * Four plates, one bar: a loaded barbell seen from the front, one 20 kg bumper plate per value, with the
 * Valor V in the middle. The parts are pre-rendered 3D layers (scripts/barbell), stacked back to front, so
 * each one can move on its own. Positions are in cqw of the container, so the hero copy and the one that
 * flies down to section 02 match exactly. On the hero the bar draws out from the V and the plates slide on
 * from both ends (barbell.css). Transform/opacity/clip-path only.
 *
 * The words are moulded into the picture: after changing them in content.ts, render again.
 */
import layers from "@/lib/barbell.json";
import { asset } from "@/lib/media";
import "./barbell.css";

type Layer = (typeof layers)[number];

/** The box the intro flies the logo's V onto (Intro.tsx), in cqw. The front of the steel V fills it exactly. */
const V = { x: 38, y: 32.85, w: 24, h: 14.3 };

const cq = (n: number) => `${+n.toFixed(3)}cqw`;

function Part({ layer: l, className, x = 0, y = 0 }: { layer: Layer; className: string; x?: number; y?: number }) {
  const src = (ext: string) => ["1x", "2x"].map((d) => `${asset(`/media/barbell/${l.name}-${d}.${ext}`)} ${d}`).join(", ");
  return (
    <picture className={className} style={{ left: cq(l.x - x), top: cq(l.y - y), width: cq(l.w), height: cq(l.h) }}>
      <source type="image/avif" srcSet={src("avif")} />
      <img src={asset(`/media/barbell/${l.name}-1x.webp`)} srcSet={src("webp")} alt="" width={l.pw} height={l.ph} draggable={false} />
    </picture>
  );
}

export default function Barbell({ className = "" }: { className?: string }) {
  return (
    <div className={`bell ${className}`} aria-hidden>
      {layers.map((l) => {
        if (l.name === "v")
          return (
            <span key={l.name} className="bb-v" style={{ left: cq(V.x), top: cq(V.y), width: cq(V.w), height: cq(V.h) }}>
              <Part layer={l} className="bb-part" x={V.x} y={V.y} />
            </span>
          );
        const plate = l.name.startsWith("plate-");
        return <Part key={l.name} layer={l} className={plate ? `bb-part bb-plate bb-${l.name.slice(6)}` : `bb-part bb-${l.name}`} />;
      })}
    </div>
  );
}

/** Valor's arched steel roof as a silhouette: three trusses, one behind the other, with the V hung in the middle. */
import { V_LEFT, V_RIGHT } from "./Mark";

const W = 1440;
const BAYS = 24;

/** One arched truss: curved top chord, flat bottom chord and zigzag webbing. */
function truss(crown: number, eave: number, chord: number) {
  const top = (x: number) => eave - (eave - crown) * (1 - (2 * (x / W) - 1) ** 2);
  const xs = Array.from({ length: BAYS + 1 }, (_, i) => (i * W) / BAYS);
  const arch = xs.map((x, i) => `${i ? "L" : "M"}${x} ${top(x).toFixed(1)}`).join("");
  const web = xs.map((x, i) => `${i ? "L" : "M"}${x} ${(i % 2 ? chord : top(x)).toFixed(1)}`).join("");
  const posts = xs.map((x) => `M${x} ${top(x).toFixed(1)}V${chord}`).join("");
  return { arch: `${arch}`, web: `${web}${posts}M0 ${chord}H${W}` };
}
const LAYERS = [truss(74, 148, 168), truss(46, 132, 152), truss(12, 112, 132)];

export default function TrussRoof({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 200" preserveAspectRatio="xMidYMid slice" className={`truss ${className}`} aria-hidden>
      {LAYERS.map((l, i) => (
        <g key={i} className={`truss-${i}`}>
          <path className="truss-web" d={l.web} />
          <path className="truss-arch" d={l.arch} />
        </g>
      ))}
      <g className="truss-v" transform="translate(654 58) scale(0.1014)">
        <path d={V_LEFT} />
        <path d={V_RIGHT} />
      </g>
    </svg>
  );
}

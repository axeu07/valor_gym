/**
 * Loadout: six bumper plates stacked on a loading pin, heaviest at the foot.
 * The plate under the pointer lifts off the stack and carries everything above
 * it, each a beat behind the one below. The read-out is the weight in the hand.
 * The slider is how far the plates part.
 */
const {
  Cam, circ, clamp, facing, fit, hull, poly, proj, ringAt,
  tdone, tset, tval, tween, disposer, mk, pointer, prism, put, reflect, register, solid,
} = HL;

const KG = [25, 20, 15, 10, 5, 2.5];
const R = [50, 46, 41, 35, 28, 22];
const T = [15, 13, 11, 9.5, 8, 6.5];
const REST = [0, 0, 0, 5, 9, 18]; // the last three are already on their way up
const PIN = 4.2, TOP = 112;

const BASE = T.map((_, i) => T.slice(0, i).reduce((a, b) => a + b, 0) + 5);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gap = value;

  const C = Cam(45, 0.5, 1.78);
  fit(C, [[-50, -50, 0], [50, 50, 0], [50, -50, 0], [-50, 50, 0], [0, 0, TOP + 24]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // the foot of the pin, wider than the first plate's hub, never moves
  const foot = circ(54, 56), footIn = circ(52, 56);
  reflect(svg, g, P, front, foot, 0, 12);
  put(solid(g), prism(P, front, foot, footIn, 0, 4));

  // the pin: one solid behind the plates, seen again above the top one
  const pin = circ(PIN, 20), pinIn = circ(PIN - 1.2, 20);
  put(solid(g), prism(P, front, pin, pinIn, 4, TOP));

  const plates = KG.map((_, i) => {
    const s = solid(g);
    const lip = mk("path", { class: "nf lo" }, s.g);
    const hub = mk("path", { class: "nf" }, s.g);
    const bore = mk("path", { class: "nf lo" }, s.g);
    return { s, lip, hub, bore, z: tween(REST[i]), last: null };
  });

  const cap = solid(g); // the pin's upper end, over the top plate

  function draw(i, dz) {
    const p = plates[i];
    if (p.last === dz) return;
    p.last = dz;
    const z0 = BASE[i] + dz, z1 = z0 + T[i];
    put(p.s, prism(P, front, circ(R[i], 56), circ(R[i] - 1.8, 56), z0, z1));
    p.lip.setAttribute("d", poly(ringAt(P, circ(R[i] * 0.72, 48), z1)));
    p.hub.setAttribute("d", poly(ringAt(P, circ(11, 32), z1)));
    p.bore.setAttribute("d", poly(ringAt(P, circ(PIN + 1.4, 24), z1)));
  }

  function drawCap(dz) {
    const z = BASE[5] + dz + T[5];
    put(cap, prism(P, front, pin, pinIn, z, Math.max(TOP, z + 8)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    plates.forEach((p, i) => { draw(i, tval(p.z, now)); if (!tdone(p.z, now)) moving = true; });
    drawCap(tval(plates[5].z, now));
    return moving;
  });
  bag.add(B.unregister);

  // hit bands on the resting stack: the screen y of each plate's near edge at rest
  const bands = KG.map((_, i) => {
    const near = (z) => Math.max(...ringAt(P, circ(R[i], 32), z).map((q) => q[1]));
    return [near(BASE[i] + REST[i] + T[i]), near(BASE[i] + REST[i])];
  });
  const [cx] = P(0, 0, 0);

  function hit([x, y]) {
    if (Math.abs(x - cx) > 104 || y < 40 || y > bands[0][1] + 14) return -1;
    let best = -1, d = Infinity;
    bands.forEach(([a, b], i) => { const m = Math.abs(y - (a + b) / 2); if (m < d) { d = m; best = i; } });
    return best;
  }

  let act = -1;
  const mark = () => plates.forEach((p, i) => p.s.sil.classList.toggle("hi", act < 0 ? i === 5 : i === act));

  function setActive(a, force) {
    if (a === act && !force) return;
    const now = performance.now(), from = a >= 0 ? a : Math.max(act, 0);
    act = a;
    plates.forEach((p, i) => {
      const lift = a < 0 ? REST[i] : i < a ? 0 : clamp(gap, 0, 26);
      tset(p.z, lift, now, Math.abs(i - from) * 45);
    });
    mark();
    read.textContent = a < 0 ? "rest" : KG[a] + " kg";
    B.wake();
  }

  mark();
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), down: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { gap = v; setActive(act, true); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "loadout",
  means: "Six plates on a loading pin: the one under the pointer lifts and carries every lighter plate with it.",
  rules: [1, 2, 5, 9],
  range: [8, 16, 26],
  tour: [[200, 236], [200, 190], [200, 150], null],
  mount,
});

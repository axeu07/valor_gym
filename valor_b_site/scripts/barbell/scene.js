/**
 * The hero barbell as a real object, measured in millimetres: four 450 mm rubber bumper plates on a
 * 50 mm chrome sleeve, a 28 mm knurled shaft, spring clips and the V as an enamelled steel badge.
 * Path traced (three-gpu-pathtracer), one transparent layer at a time so the site can animate the parts.
 * The page is driven by render.mjs; nothing here ships to visitors.
 */
import * as THREE from "three";
import { TTFLoader } from "three/examples/jsm/loaders/TTFLoader.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TessellateModifier } from "three/examples/jsm/modifiers/TessellateModifier.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { DenoiseMaterial, WebGLPathTracer } from "three-gpu-pathtracer";

const cfg = await (await fetch("/config.json")).json();
const { FRAME_W, FRAME_H, DISTANCE, words, kg } = cfg;

// ── dimensions (mm) ─────────────────────────────────────────────────────────
const R = 225; // plate radius
const T = 56; // plate thickness
const SHAFT = 14;
const SLEEVE = 25;
const IN = 113; // where the first plate starts, measured from the middle of the bar
const GAP = 1;
const END = 320; // end of the sleeve

// ── small seeded noise, so every render is identical ────────────────────────
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
function noise2(size, cells) {
  // tileable value noise
  const g = Float32Array.from({ length: cells * cells }, rnd);
  const out = new Float32Array(size * size);
  const s = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, fy = (y / size) * cells;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      const tx = s(fx - x0), ty = s(fy - y0);
      const a = g[y0 * cells + x0], b = g[y0 * cells + x1], c = g[y1 * cells + x0], d = g[y1 * cells + x1];
      out[y * size + x] = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
    }
  return out;
}
const SIZE = 1024;
function tex(fill, srgb = false) {
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const c = fill(i % SIZE, Math.floor(i / SIZE), i);
    data.set([c[0] * 255, c[1] * 255, c[2] * 255, 255].map((v) => Math.max(0, Math.min(255, v))), i * 4);
  }
  const t = new THREE.DataTexture(data, SIZE, SIZE);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
/** height field → normal map */
function normalTex(h, strength) {
  const at = (x, y) => h[((y + SIZE) % SIZE) * SIZE + ((x + SIZE) % SIZE)];
  return tex((x, y) => {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1);
    return [(-dx / l) * 0.5 + 0.5, (-dy / l) * 0.5 + 0.5, (1 / l) * 0.5 + 0.5];
  });
}
const mix = (arrs, w) => Float32Array.from(arrs[0], (_, i) => arrs.reduce((s, a, k) => s + a[i] * w[k], 0));

// rubber: fine moulded grain, larger smudges, a little chalk
const grain = mix([noise2(SIZE, 256), noise2(SIZE, 128), noise2(SIZE, 32)], [0.55, 0.35, 0.25]);
const smudge = mix([noise2(SIZE, 6), noise2(SIZE, 17), noise2(SIZE, 70)], [0.5, 0.3, 0.2]);
const chalk = mix([noise2(SIZE, 9), noise2(SIZE, 40), noise2(SIZE, 200)], [0.45, 0.3, 0.25]);
// thin scuffs, mostly along the direction the plate rolls
const scuff = new Float32Array(SIZE * SIZE);
for (let n = 0; n < 150; n++) {
  let x = rnd() * SIZE, y = rnd() * SIZE;
  const a = (rnd() - 0.5) * 0.7, len = 30 + rnd() * 190, k = 0.2 + rnd() * 0.8;
  for (let i = 0; i < len; i++) {
    const p = (((Math.floor(y) % SIZE) + SIZE) % SIZE) * SIZE + (((Math.floor(x) % SIZE) + SIZE) % SIZE);
    scuff[p] = Math.max(scuff[p], k * Math.sin((i / len) * Math.PI));
    x += Math.cos(a);
    y += Math.sin(a);
  }
}
const grainN = normalTex(grain, 1.5);
const wear = (lift) => tex((x, y, i) => {
  const c = Math.max(0, chalk[i] - 0.56) * lift + scuff[i] * lift * 0.22;
  const v = 0.86 + (smudge[i] - 0.5) * 0.35 + c;
  return [v, v, v];
}, true);
const rubberRough = tex((x, y, i) => {
  const v = 0.86 + (smudge[i] - 0.5) * 0.55 + scuff[i] * 0.1;
  return [v, v, v];
});
// knurl: two sets of crossing grooves cut into the shaft
const knurlH = new Float32Array(SIZE * SIZE);
for (let y = 0; y < SIZE; y++)
  for (let x = 0; x < SIZE; x++) {
    const n = 14, a = ((x + y) / SIZE) * n, b = ((x - y) / SIZE) * n;
    const tri = (t) => Math.abs((((t % 1) + 1) % 1) * 2 - 1);
    knurlH[y * SIZE + x] = Math.min(1, Math.min(tri(a), tri(b)) * 2.2);
  }
const knurlN = normalTex(knurlH, 9);
const knurlRough = tex((x, y, i) => { const v = 0.95 - knurlH[i] * 0.45; return [v, v, v]; });
// turned steel: rings around the sleeve
const line = Float32Array.from({ length: SIZE }, rnd);
const turned = new Float32Array(SIZE * SIZE);
for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) turned[y * SIZE + x] = line[y] * 0.6 + line[(y * 3) % SIZE] * 0.4;
const turnedN = normalTex(turned, 0.16);
const steelRough = tex((x, y, i) => { const v = 0.6 + (smudge[i] - 0.5) * 0.9 + turned[i] * 0.25; return [v, v, v]; });

const rep = (t, u, v) => { const c = t.clone(); c.repeat.set(u, v); c.needsUpdate = true; return c; };

// ── materials ───────────────────────────────────────────────────────────────
const D2 = { side: THREE.DoubleSide };
const rubber = (color, lift, roughness) => new THREE.MeshPhysicalMaterial({
  ...D2, color, roughness, metalness: 0, specularIntensity: 0.85,
  map: rep(wear(lift), 0.16, 0.16), roughnessMap: rep(rubberRough, 0.21, 0.21),
  normalMap: grainN, normalScale: new THREE.Vector2(0.55, 0.55),
});
const M = {
  red: rubber(cfg.red, 0.35, 0.56),
  black: rubber(cfg.black, 1.5, 0.6),
  print: new THREE.MeshPhysicalMaterial({ ...D2, color: "#f7f5f0", roughness: 0.6, map: rep(wear(0.1), 0.3, 0.3) }),
  chrome: new THREE.MeshPhysicalMaterial({ ...D2, color: "#d5d8db", metalness: 1, roughness: 0.27, roughnessMap: rep(steelRough, 0.5, 0.5), normalMap: turnedN, normalScale: new THREE.Vector2(0.5, 0.5) }),
  knurl: new THREE.MeshPhysicalMaterial({ ...D2, color: "#b9bdc1", metalness: 1, roughness: 0.42, roughnessMap: knurlRough, normalMap: knurlN }),
  hub: new THREE.MeshPhysicalMaterial({ ...D2, color: "#b7babd", metalness: 1, roughness: 0.3 }),
  wire: new THREE.MeshPhysicalMaterial({ ...D2, color: "#c9cccf", metalness: 1, roughness: 0.2 }),
  grip: new THREE.MeshPhysicalMaterial({ ...D2, color: "#141415", roughness: 0.55 }),
  enamel: new THREE.MeshPhysicalMaterial({ ...D2, color: cfg.enamel, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.16 }),
};

// ── geometry helpers ────────────────────────────────────────────────────────
/** Round the corners of a [radius, x, fillet?] outline and pin the flats, so lathe normals stay crisp. */
function outline(pts) {
  const out = [];
  pts.forEach(([r, x, f = 0], i) => {
    const p = new THREE.Vector2(r, x);
    if (!f || i === 0 || i === pts.length - 1) return out.push(p);
    const a = new THREE.Vector2(...pts[i - 1].slice(0, 2)).sub(p).normalize();
    const b = new THREE.Vector2(...pts[i + 1].slice(0, 2)).sub(p).normalize();
    const p0 = p.clone().addScaledVector(a, f), p1 = p.clone().addScaledVector(b, f);
    out.push(p0.clone().addScaledVector(a, 0.4));
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      out.push(new THREE.Vector2().addScaledVector(p0, (1 - t) ** 2).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(p1, t * t));
    }
    out.push(p1.clone().addScaledVector(b, 0.4));
  });
  return out;
}
/** Turn an outline around the bar. UVs are in real distance (1 unit = `tile` mm) so textures do not stretch. */
function turn(pts, mat, tile = 40, refR = R, segs = 256) {
  const p = outline(pts);
  const g = new THREE.LatheGeometry(p, segs);
  const uv = g.attributes.uv, n = p.length;
  let acc = 0;
  const len = p.map((q, i) => (acc += i ? q.distanceTo(p[i - 1]) : 0));
  const around = Math.max(1, Math.round((2 * Math.PI * refR) / tile));
  for (let i = 0; i <= segs; i++) for (let j = 0; j < n; j++) uv.setXY(i * n + j, (i / segs) * around, len[j] / tile);
  g.rotateZ(-Math.PI / 2);
  g.rotateX(Math.PI); // the texture seam goes to the back
  return new THREE.Mesh(g, mat);
}
const mirrorX = (pts) => [...pts].reverse().map(([r, x, f]) => [r, -x, f]);

const ttf = await new TTFLoader().loadAsync("/node_modules/@fontsource/anton/files/anton-latin-400-normal.woff");
const font = new Font(ttf);
/** Solid lettering, centred on 0,0, with capitals `cap` mm tall. */
function letters(text, cap, depth, spacing = 0.05) {
  const size = 100, scale = size / font.data.resolution;
  const shapes = [];
  let x = 0;
  for (const ch of text) {
    for (const s of font.generateShapes(ch, size)) {
      const move = (path) => path.curves.forEach((c) => ["v0", "v1", "v2", "v3"].forEach((k) => c[k] && (c[k].x += x)));
      move(s);
      s.holes.forEach(move);
      shapes.push(s);
    }
    x += font.data.glyphs[ch].ha * scale + size * spacing;
  }
  const flat = new THREE.ShapeGeometry(font.generateShapes("H", size));
  flat.computeBoundingBox();
  const k = cap / (flat.boundingBox.max.y - flat.boundingBox.min.y);
  let g = new THREE.ExtrudeGeometry(shapes, { depth: depth / k, bevelEnabled: true, bevelThickness: 0.5 / k, bevelSize: 0.45 / k, bevelOffset: -0.45 / k, bevelSegments: 3, curveSegments: 10 });
  g.scale(k, k, k);
  g.computeBoundingBox();
  const b = g.boundingBox;
  g.translate(-(b.max.x + b.min.x) / 2, -cap / 2, 0);
  g = new TessellateModifier(7, 6).modify(g);
  const pos = g.attributes.position, uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) uv.set([pos.getX(i) / 40, pos.getY(i) / 40], i * 2);
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}
/** Re-map every vertex and normal through `fn(x, y, z) → { p, ex, ey, ez }`. */
function wrap(g, fn) {
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const f = fn(p.getX(i), p.getY(i), p.getZ(i));
    const v = new THREE.Vector3().addScaledVector(f.ex, n.getX(i)).addScaledVector(f.ey, n.getY(i)).addScaledVector(f.ez, n.getZ(i)).normalize();
    p.setXYZ(i, f.p.x, f.p.y, f.p.z);
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
/** Lettering that runs up (dir 1) or down (dir -1) the edge of the plate. */
const alongEdge = (g, dir) => wrap(g, (x, y, z) => {
  const a = (dir * x) / R, r = R - 0.4 + z;
  return { p: V3(-dir * y, r * Math.sin(a), r * Math.cos(a)), ex: V3(0, dir * Math.cos(a), -dir * Math.sin(a)), ey: V3(-dir, 0, 0), ez: V3(0, Math.sin(a), Math.cos(a)) };
});
/** Upright lettering across the edge, centred `deg` above the front. */
const acrossEdge = (g, deg) => wrap(g, (x, y, z) => {
  const a = THREE.MathUtils.degToRad(deg) + y / R, r = R - 0.4 + z;
  return { p: V3(x, r * Math.sin(a), r * Math.cos(a)), ex: V3(1, 0, 0), ey: V3(0, Math.cos(a), -Math.sin(a)), ez: V3(0, Math.sin(a), Math.cos(a)) };
});
/** Lettering on the flat of the plate that faces `side` (±1 along the bar), its middle at `deg`. */
const onFace = (g, side, x0, rc, deg) => {
  const mid = THREE.MathUtils.degToRad(deg);
  return wrap(g, (x, y, z) => {
    const a = mid - (side * -x) / rc, r = rc + y;
    const up = V3(0, Math.sin(a), Math.cos(a)), nor = V3(side, 0, 0);
    return { p: V3(side * (x0 + z), 0, 0).addScaledVector(up, r), ex: up.clone().cross(nor), ey: up, ez: nor };
  });
};

// ── parts ───────────────────────────────────────────────────────────────────
const h = T / 2;
const plateHalf = [[45, -h + 3], [68, -h + 3, 2.5], [75, -h + 11, 3], [152, -h + 11, 4], [162, -h, 3], [R, -h, 7.5]];
function plate(i) {
  const left = i < 2, sign = left ? -1 : 1, inner = i === 1 || i === 2;
  const g = new THREE.Group();
  g.add(turn([...plateHalf, ...mirrorX(plateHalf)], inner ? M.red : M.black, 38));
  // steel ring in the hub
  const ring = [[SLEEVE + 0.4, -h + 2, 0], [44, -h + 2, 1], [45.5, -h + 3.6]];
  g.add(turn([...ring, ...mirrorX(ring)], M.hub, 40, 40, 128));
  g.add(new THREE.Mesh(alongEdge(letters(words[i].toUpperCase(), 31, 1.3), left ? 1 : -1), M.print));
  g.add(new THREE.Mesh(acrossEdge(letters(String(kg), 24, 1.1), -44), M.print));
  g.add(new THREE.Mesh(acrossEdge(letters("KG", 13, 1.1), -50.4), M.print));
  for (const [t, a] of [["VALOR", 90], [`${kg} KG`, 0], ["VALOR", -90], [`${kg} KG`, 180]])
    g.add(new THREE.Mesh(onFace(letters(t, 34, 1), -sign, h - 11.3, 113, a), M.print));
  g.position.x = sign * (IN + h + (inner ? 0 : T + GAP));
  g.rotation.x = [0.02, 0, 0, -0.015][i];
  return g;
}
function sleeves() {
  const g = new THREE.Group();
  for (const s of [1, -1]) {
    const pts = [[SLEEVE, 100], [SLEEVE, END - 13, 0.6], [SLEEVE - 1.6, END - 12.4, 0.4], [SLEEVE - 1.6, END - 10.2, 0.4], [SLEEVE, END - 9.6, 0.6], [SLEEVE, END, 2.2], [17, END, 0.8], [16, END - 3, 0.6], [0.1, END - 3]];
    g.add(turn(s > 0 ? pts : mirrorX(pts), M.chrome, 45, SLEEVE, 160));
  }
  return g;
}
function shaft() {
  const g = new THREE.Group();
  g.add(turn([[SHAFT, -84], [SHAFT, 84]], M.knurl, 29.4, SHAFT, 160));
  for (const s of [1, -1]) {
    const pts = [[SHAFT - 0.4, 83], [SHAFT + 0.2, 86, 0.3], [23, 86, 1.6], [23, 94, 0.6], [37, 95, 2.4], [37, IN - 0.5, 2.4], [SLEEVE - 1, IN - 0.5]];
    g.add(turn(s > 0 ? pts : mirrorX(pts), M.chrome, 45, SLEEVE, 200));
  }
  return g;
}
class Path3 extends THREE.Curve {
  constructor(fn) { super(); this.fn = fn; }
  getPoint(t, o = new THREE.Vector3()) { return o.copy(this.fn(t)); }
}
/** Spring clip: 3 coils round the sleeve, two sprung handles with rubber grips. */
function clip(s) {
  const g = new THREE.Group();
  const w = 3, r = SLEEVE + w, x0 = 271, pitch = 6.6, turns = 3.22;
  const a0 = 0.95; // where the first handle leaves the sleeve
  const coil = (t) => { const a = a0 + t * turns * Math.PI * 2; return V3(s * (x0 + t * turns * pitch), r * Math.sin(a), r * Math.cos(a)); };
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new Path3(coil), 260, w, 14), M.wire));
  for (const [t, dir] of [[0, -1], [1, 1]]) {
    const p = coil(t), q = coil(t + dir * 0.002), tan = p.clone().sub(q).normalize().negate();
    const rad = V3(0, p.y, p.z).normalize();
    const end = p.clone().addScaledVector(tan, 30).addScaledVector(rad, 30).add(V3(s * (t ? 26 : 12), 0, 0));
    const c = new THREE.QuadraticBezierCurve3(p, p.clone().addScaledVector(tan, 20), end);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, w, 14), M.wire));
    const d = c.getTangent(1), e2 = end.clone().addScaledVector(d, 30);
    const grip = new THREE.Mesh(new THREE.CapsuleGeometry(5, 26, 8, 20), M.grip);
    grip.position.copy(end).lerp(e2, 0.5);
    grip.quaternion.setFromUnitVectors(V3(0, 1, 0), d);
    g.add(grip);
  }
  return g;
}
/** The V from the logo, 14 mm steel plate in red enamel, sitting on the front of the shaft. */
function badge() {
  const g = new THREE.Group(), VW = 1302, VH = 776, depth = 13, z0 = SHAFT - 1;
  const front = z0 + depth;
  // scaled so its front face lands exactly on the 24cqw x 14.3cqw box the intro flies the logo to
  const k = ((0.24 * cfg.CONTAINER_W) / VW) * ((DISTANCE - front) / DISTANCE);
  for (const pts of cfg.v) {
    const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - VW / 2) * k, (VH / 2 - y) * k)));
    const bevel = 1.5;
    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5 });
    geo.translate(0, 0, z0 + bevel);
    g.add(new THREE.Mesh(geo, M.enamel));
  }
  return g;
}

// ── light: a dark gym with a few softboxes, painted into an environment map ─
function studio() {
  const W = 1024, H = 512, data = new Float32Array(W * H * 4);
  const boxes = cfg.lights.map((b) => {
    const c = V3(...b.at), n = c.clone().normalize().negate();
    const right = V3(0, 1, 0).cross(n).normalize(), up = n.clone().cross(right);
    if (b.roll) { right.applyAxisAngle(n, b.roll); up.applyAxisAngle(n, b.roll); }
    const col = new THREE.Color(b.color ?? "#ffffff");
    return { ...b, c, n, right, up, col };
  });
  const d = V3(), hit = V3();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const a = ((x + 0.5) / W - 0.5) * 2 * Math.PI, e = ((y + 0.5) / H - 0.5) * Math.PI;
      d.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
      const amb = 0.018 + 0.02 * Math.max(0, d.y);
      const px = [amb, amb, amb * 1.05];
      for (const b of boxes) {
        const den = d.dot(b.n);
        if (den >= -1e-3) continue;
        hit.copy(d).multiplyScalar(b.c.dot(b.n) / den).sub(b.c);
        const u = Math.abs(hit.dot(b.right)) / (b.w / 2), v = Math.abs(hit.dot(b.up)) / (b.h / 2);
        const soft = b.soft ?? 0.25, f = (t) => THREE.MathUtils.clamp((1 - t) / soft, 0, 1);
        const k = b.power * f(u) * f(v);
        px[0] += b.col.r * k; px[1] += b.col.g * k; px[2] += b.col.b * k;
      }
      data.set([...px, 1], (y * W + x) * 4);
    }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = THREE.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

// ── scene ───────────────────────────────────────────────────────────────────
const U = 0.01; // 1 scene unit = 100 mm
const world = new THREE.Group();
world.scale.setScalar(U);
const parts = {
  sleeves: sleeves(), "clip-l": clip(-1), "clip-r": clip(1),
  "plate-0": plate(0), "plate-3": plate(3), "plate-1": plate(1), "plate-2": plate(2),
  shaft: shaft(), v: badge(),
};
for (const [k, p] of Object.entries(parts)) { p.name = k; world.add(p); }
const scene = new THREE.Scene();
scene.add(world);
scene.environment = studio();
scene.background = null;
const cam = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(FRAME_H / 2 / DISTANCE)), FRAME_W / FRAME_H, 0.1, 100);
cam.position.set(0, 0, DISTANCE * U);
cam.lookAt(0, 0, 0);

const canvas = document.body.appendChild(document.createElement("canvas"));
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setClearColor(0, 0);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = cfg.exposure ?? 1;
const pt = new WebGLPathTracer(renderer);
pt.textureSize.set(SIZE, SIZE);
pt.bounces = 3;
pt.filterGlossyFactor = 0.8;
pt.renderDelay = 0;
pt.fadeDuration = 0;
pt.minSamples = 0;
pt.dynamicLowRes = false;
pt.rasterizeScene = false;

const show = (names) => { for (const [k, p] of Object.entries(parts)) p.visible = !names || names.includes(k); };
let W = 0, H = 0;
window.setSize = (w) => { W = w; H = Math.round((w * FRAME_H) / FRAME_W); renderer.setPixelRatio(1); renderer.setSize(W, H, false); return [W, H]; };
/** Load what to trace next: every part (null) or a list of parts on their own. */
window.begin = (names, tiles = 2) => { show(names); scene.updateMatrixWorld(true); pt.tiles.set(tiles, tiles); pt.setScene(scene, cam); pt.reset(); };
/** Trace for at most `ms`, then hand back control so no single call runs long. Waits for the GPU
 *  after every pass: otherwise work piles up and saving the picture times out. */
window.step = async (samples, ms) => {
  const t = performance.now();
  while (pt.samples < samples && performance.now() - t < ms) { pt.renderSample(); await new Promise((r) => setTimeout(r)); window.flush(); }
  return pt.samples;
};
const clean = new FullScreenQuad(new DenoiseMaterial({ map: null, blending: THREE.NoBlending, premultipliedAlpha: true }));
Object.assign(clean.material, cfg.denoise);
window.grab = (raw) => {
  if (raw) { pt.renderToCanvas = true; pt.renderSample(); }
  else { clean.material.map = pt.target.texture; clean.render(renderer); }
  return canvas.toDataURL("image/png");
};
/** Flat white silhouette of the visible part of one layer, with everything in front of it cut away. */
window.mask = (name) => {
  show(null);
  const on = new THREE.MeshBasicMaterial({ color: "#fff", side: THREE.DoubleSide, toneMapped: false }), off = new THREE.MeshBasicMaterial({ color: "#000", side: THREE.DoubleSide, toneMapped: false });
  const keep = new Map(), env = scene.environment;
  for (const [k, p] of Object.entries(parts)) p.traverse((o) => { if (o.isMesh) { keep.set(o, o.material); o.material = k === name ? on : off; } });
  renderer.clear();
  renderer.render(scene, cam);
  const url = canvas.toDataURL("image/png");
  keep.forEach((m, o) => (o.material = m));
  scene.environment = env;
  return url;
};
window.tris = () => { let n = 0; world.traverse((o) => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return Math.round(n); };
/** Wait until the GPU has really finished what was queued. */
window.flush = () => { const b = new Uint8Array(4), gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return b[3]; };
window.layers = Object.keys(parts);
window.ready = true;

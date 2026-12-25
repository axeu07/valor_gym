/**
 * Turns out/*.png into the site's layers: public/media/barbell/*.avif|webp plus src/lib/barbell.json
 * (where each layer sits, in cqw of the .bell container).
 *
 * Every part was traced twice: on its own, and inside the finished barbell. The visible pixels come from
 * the finished one, so contact shadows and reflections are real; the parts that are only seen while the
 * plates slide on come from the solo picture.
 */
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import cfg from "./config.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(process.argv[2] ?? join(here, "../.."));
const out = join(here, "out");
const media = join(site, "public/media/barbell");
mkdirSync(media, { recursive: true });

// back to front
const order = ["sleeves", "clip-l", "clip-r", "plate-0", "plate-3", "plate-1", "plate-2", "shaft", "v"];
const raw = (f) => sharp(join(out, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const full = await raw("full.png");
const { width: W, height: H } = full.info;
const cqw = (px) => +(((px / W) * cfg.FRAME_W * 100) / cfg.CONTAINER_W).toFixed(3);
const offX = ((cfg.FRAME_W / cfg.CONTAINER_W - 1) * 100) / 2;
const offY = ((cfg.FRAME_H / (cfg.CONTAINER_W * 0.8) - 1) * 80) / 2;

const layers = [];
const stack = [];
let total = 0;
for (const name of order) {
  const solo = await raw(`${name}.png`);
  // pull the mask in a little so neighbouring colours never bleed over an edge
  const m = await sharp(join(out, `mask-${name}.png`)).flatten({ background: "#000" }).greyscale().blur(1.1).raw().toBuffer();
  const px = Buffer.from(solo.data);
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let i = 0; i < W * H; i++) {
    const k = Math.min(1, Math.max(0, (m[i] - 215) / 38));
    if (k > 0) for (let c = 0; c < 3; c++) px[i * 4 + c] = Math.round(solo.data[i * 4 + c] * (1 - k) + full.data[i * 4 + c] * k);
    if (px[i * 4 + 3] > 3) {
      const x = i % W, y = (i / W) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(W - 1, x1 + 1); y1 = Math.min(H - 1, y1 + 1);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const img = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: h }).png().toBuffer();
  stack.push({ input: img, left: x0, top: y0 });
  for (const [tag, scale] of [["2x", 1], ["1x", 0.5]]) {
    const r = sharp(img).resize(Math.round(w * scale));
    await r.clone().avif({ quality: 62, effort: 6 }).toFile(join(media, `${name}-${tag}.avif`));
    await r.clone().webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(join(media, `${name}-${tag}.webp`));
  }
  const kb = ["1x.avif", "2x.avif", "2x.webp"].map((t) => Math.round(statSync(join(media, `${name}-${t}`)).size / 1024));
  total += kb[1];
  console.log(name.padEnd(8), `${w}x${h}`, "KB 1x avif / 2x avif / 2x webp:", kb.join(" / "));
  layers.push({ name, x: +(cqw(x0) - offX).toFixed(3), y: +(cqw(y0) - offY).toFixed(3), w: cqw(w), h: cqw(h), pw: w, ph: h });
}
writeFileSync(join(site, "src/lib/barbell.json"), JSON.stringify(layers, null, 1) + "\n");
console.log("all layers, 2x avif:", total, "KB");

// proof: the stacked layers must equal the picture that was traced in one go
const joined = await sharp({ create: { width: W, height: H, channels: 4, background: "#0a0a0b" } }).composite(stack).removeAlpha().raw().toBuffer();
const want = await sharp(join(out, "full.png")).flatten({ background: "#0a0a0b" }).removeAlpha().raw().toBuffer();
let diff = 0, worst = 0;
for (let i = 0; i < joined.length; i++) { const d = Math.abs(joined[i] - want[i]); diff += d; if (d > 40) worst++; }
await sharp(joined, { raw: { width: W, height: H, channels: 3 } }).png().toFile(join(out, "stacked.png"));
console.log("stacked vs one-piece: mean difference", (diff / joined.length).toFixed(3), "of 255;", ((worst / joined.length) * 100).toFixed(3), "% of values differ by more than 40");

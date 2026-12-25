/**
 * Builds public/media + src/lib/media-manifest.json from the cleaned Valor clips and stills.
 * Sources: ../mockups/shared/{img,video} and ../valor_media/instagram (read-only).
 * Needs ffmpeg on PATH and sharp (installed with Next). Run: npm run media
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const SHARED = "../mockups/shared";
const REELS = "../valor_media/instagram";
const OUT = "public/media";
rmSync(OUT, { recursive: true, force: true });
for (const d of ["img", "video", "tmp"]) mkdirSync(`${OUT}/${d}`, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
const probe = (f, e) => execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", e, "-of", "csv=p=0", f]).toString().trim();

/** t = trim [start, end] (cuts single flash frames); pp = slowed and played forward then back so a one-second shot loops cleanly */
const CLIPS = {
  film: { label: "Launch shoot montage: chalk, plates, squat, bar drop", cut: true },
  chalk: { label: "Chalked hands clapping", pp: 1.5 },
  plate: { label: "A hand loading a bumper plate", pp: 1.5 },
  grip: { label: "Lifter checking a red plate", pp: 1.6, tail: 0.08 },
  squat: { label: "Back squat in the rack", pp: 1.5, t: [0.12] },
  "squat-back": { label: "Back squat seen from behind", pp: 1.6, t: [0, 0.68] },
  drop: { label: "Loaded bar on the platform", pp: 1.3 },
  jerk: { label: "Split jerk with green plates" },
  snatch: { label: "Snatch on the wooden platform" },
  stairs: { label: "Jumps up the timber stairs" },
  hall: { label: "Walking the empty training floor", pp: 1.6 },
  shed: { label: "The steel shed during construction", pp: 1.8 },
};
const IMAGES = {
  building: "Front of the Valor Strength building with its sign",
  chalk: "", drop: "", grip: "", jerk: "", plate: "", "render-floor": "", "render-sled": "", snatch: "", squat: "", "squat-back": "", stairs: "", hall: "", deadlift: "",
};

const tiny = async (src) => `data:image/webp;base64,${(await sharp(src).resize(16).webp({ quality: 40 }).toBuffer()).toString("base64")}`;
const manifest = { videos: {}, images: {}, backgrounds: {} };

async function video(id, c) {
  const src = `${SHARED}/video/${id}.mp4`;
  const mp4 = `${OUT}/video/${id}.mp4`;
  const start = c.t?.[0] ?? 0;
  const end = c.t?.[1] ?? Number(probe(src, "stream=duration").replace(",", "")) - (c.tail ?? 0);
  const enc = ["-an", "-c:v", "libx264", "-crf", "25", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];
  if (c.cut) ff("-i", src, "-vf", "select='not(between(t,2.35,2.96)+between(t,4.07,4.17)+between(t,5.7,5.95))',setpts=N/FRAME_RATE/TB", ...enc, mp4); // drops the inverted and white flash frames
  else if (c.pp) ff("-i", src, "-filter_complex", `[0:v]trim=${start}:${end},setpts=${c.pp}*(PTS-STARTPTS),split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1`, "-r", "30", ...enc, mp4);
  else ff("-i", src, ...enc, mp4);
  ff("-i", mp4, "-an", "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-row-mt", "1", "-cpu-used", "4", `${OUT}/video/${id}.webm`);
  const png = `${OUT}/tmp/${id}.png`;
  ff("-i", mp4, "-frames:v", "1", png);
  await sharp(png).jpeg({ quality: 78 }).toFile(`${OUT}/video/${id}.jpg`);
  await sharp(png).avif({ quality: 50 }).toFile(`${OUT}/video/${id}.avif`);
  const [width, height] = probe(mp4, "stream=width,height").split(",").map(Number);
  const b = `/media/video/${id}`;
  manifest.videos[id] = { id, label: c.label, width, height, duration: Number(probe(mp4, "stream=duration").replace(",", "")), mp4: `${b}.mp4`, webm: `${b}.webm`, poster: `${b}.jpg`, posterAvif: `${b}.avif`, placeholder: await tiny(png) };
}

async function variants(id, buf, max = 1600) {
  const { width, height } = await sharp(buf).metadata();
  const widths = [...new Set([360, 720, 1130, 1600].filter((w) => w < width).concat(Math.min(width, max)))];
  for (const w of widths) {
    const r = sharp(buf).resize(w);
    await r.clone().avif({ quality: 52 }).toFile(`${OUT}/img/${id}-${w}.avif`);
    await r.clone().webp({ quality: 76 }).toFile(`${OUT}/img/${id}-${w}.webp`);
  }
  return { width, height, widths, base: `/media/img/${id}` };
}
async function image(id, src, label, extract) {
  let s = sharp(src);
  if (extract) s = s.extract(extract);
  const buf = await s.png().toBuffer();
  manifest.images[id] = { id, label, ...(await variants(id, buf)), placeholder: await tiny(buf) };
}
async function background(id, src, label, pano, portrait) {
  const p = await sharp(src).extract(pano).png().toBuffer();
  const q = await sharp(src).extract(portrait).png().toBuffer();
  manifest.backgrounds[id] = { id, label, pano: await variants(`bg-${id}`, p), portrait: await variants(`bg-${id}-tall`, q), placeholder: await tiny(p) };
}

await Promise.all(Object.entries(CLIPS).map(([id, c]) => video(id, c)));
await Promise.all(Object.entries(IMAGES).map(([id, label]) => image(id, `${SHARED}/img/${id}.jpg`, label || id)));

// story stills cut from the gym's own reels, cropped clear of the burned-in captions
const still = (reel, t, name) => {
  const f = `${OUT}/tmp/${name}.png`;
  ff("-ss", String(t), "-i", `${REELS}/${reel}.mp4`, "-frames:v", "1", f);
  return f;
};
await image("delivery", still("2026-12-11-opening-soon", 13.6, "delivery"), "Unboxing the first 20 kg plate", { left: 130, top: 640, width: 512, height: 640 });
await image("roof", still("2026-11-21-bravex-vision", 16.6, "roof"), "Steel roof trusses during the fit-out", { left: 0, top: 0, width: 720, height: 530 });
const shed = `${OUT}/tmp/shedclean.png`;
ff("-i", `${SHARED}/video/shed.mp4`, "-ss", "0.6", "-frames:v", "1", shed);
await image("shed", shed, "The steel shed during construction");
await image("shed-tall", shed, "The steel shed during construction, front on", { left: 360, top: 0, width: 574, height: 718 });
const bm = await sharp(`${SHARED}/img/building.jpg`).metadata();
await image("building-tall", `${SHARED}/img/building.jpg`, "The building front, December 2026", { left: 60, top: 60, width: Math.round((bm.height - 60) * 0.8), height: bm.height - 60 });
await background("platform", `${SHARED}/img/snatch.jpg`, "Snatch on the wooden platform", { left: 0, top: Math.round(1000*0.3), width: 720, height: Math.round(720*0.6) }, { left: 0, top: 0, width: 720, height: 1000 });
await background("floor", `${SHARED}/img/squat-back.jpg`, "The rack under low light", { left: 0, top: 380, width: 720, height: 450 }, { left: 0, top: 0, width: 720, height: 1280 });
await background("building", `${SHARED}/img/building.jpg`, "Building front", { left: 0, top: 0, width: bm.width, height: bm.height }, { left: 60, top: 0, width: Math.round(bm.height * 0.95), height: bm.height });

rmSync(`${OUT}/tmp`, { recursive: true, force: true });
writeFileSync("src/lib/media-manifest.json", JSON.stringify(manifest, null, 2));
for (const v of Object.values(manifest.videos)) console.log(v.id, v.width, v.height, v.duration, Math.round(statSync(`public${v.mp4}`).size / 1024) + "KB");

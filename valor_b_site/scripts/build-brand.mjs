/** Builds public/og.jpg and src/app/favicon.ico from the logo and the platform still. Run: node scripts/build-brand.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
const logo = await sharp(readFileSync("public/brand/logo-dark-bg.svg"), { density: 60 }).resize(600).png().toBuffer();
const plate = await sharp("../mockups/shared/img/drop.jpg").extract({ left: 0, top: 330, width: 720, height: 620 }).resize({ height: 630 }).png().toBuffer();
const { width: pw } = await sharp(plate).metadata();
const shade = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g"><stop offset=".38" stop-color="#0a0a0b"/><stop offset=".8" stop-color="#0a0a0b" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><text x="72" y="430" font-family="Arial" font-weight="700" font-size="34" fill="#f5f5f2">Opens 27 December 2026</text><text x="72" y="478" font-family="Arial" font-size="28" fill="#bec1c4">Kedarpur, Dehradun</text></svg>`);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#0a0a0b" } }).composite([{ input: plate, left: 1200 - pw, top: 0 }, { input: shade }, { input: logo, left: 72, top: 210 }]).jpeg({ quality: 82 }).toFile("public/og.jpg");
// favicon.ico: a single 48px PNG wrapped in an ICO header
const png = await sharp("src/app/icon.png").resize(48).png().toBuffer();
const h = Buffer.alloc(22);
h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h[6] = 48; h[7] = 48; h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(png.length, 14); h.writeUInt32LE(22, 18);
writeFileSync("src/app/favicon.ico", Buffer.concat([h, png]));

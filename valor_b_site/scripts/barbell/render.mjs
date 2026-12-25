/**
 * Renders the barbell layers with the Chrome or Edge already on this computer. Free, offline, no accounts.
 *   node render.mjs --preview          one quick picture of the whole barbell
 *   node render.mjs --all              every layer at full quality, resumable, then `node pack.mjs`
 */
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import cfg from "./config.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : (process.argv[i + 1] ?? true); };
const has = (n) => process.argv.includes(`--${n}`);
const type = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".woff": "font/woff" };
const server = createServer((q, r) => {
  const p = decodeURIComponent(q.url.split("?")[0]);
  if (p === "/config.json") return r.writeHead(200, { "content-type": type[".json"] }).end(JSON.stringify(cfg));
  const f = normalize(join(here, p));
  if (!f.startsWith(here) || !existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { "content-type": type[extname(f)] ?? "application/octet-stream" }).end(readFileSync(f));
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));

const chrome = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => p && existsSync(p));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, protocolTimeout: 120000, args: ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "win32" ? ["--use-angle=d3d11"] : [])] });
const save = (f, url) => writeFileSync(f, Buffer.from(url.split(",")[1], "base64"));
try {
  const page = await browser.newPage();
  page.on("console", (m) => ["error", "warn"].includes(m.type()) && console.log("page:", m.text().slice(0, 400)));
  page.on("pageerror", (e) => console.log("page error:", e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/scene.html`);
  await page.waitForFunction("window.ready", { timeout: 60000 });
  const out = join(here, "out");
  mkdirSync(out, { recursive: true });
  const trace = async (file, names, samples) => {
    const t = Date.now();
    await page.evaluate((n) => window.begin(n, 3), names);
    let s = 0;
    while (s < samples) s = await page.evaluate((n) => window.step(n, 4000), samples);
    save(join(out, file), await page.evaluate(() => window.grab()));
    console.log(file, `${Math.round(s)} samples`, `${((Date.now() - t) / 1000).toFixed(1)} s`);
  };
  if (has("preview")) {
    await page.evaluate((w) => window.setSize(w), +arg("width", 760));
    const only = arg("only");
    await trace(arg("out", "preview.png"), only ? only.split(",") : null, +arg("samples", 60));
  } else {
    const width = +arg("width", 1382), samples = +arg("samples", 200);
    await page.evaluate((w) => window.setSize(w), width);
    const layers = await page.evaluate(() => window.layers);
    const todo = has("all") ? ["full", "masks", ...layers] : String(arg("only", "full")).split(",");
    for (const name of todo) {
      if (name === "masks") for (const l of layers) save(join(out, `mask-${l}.png`), await page.evaluate((n) => window.mask(n), l));
      else if (!has("force") && existsSync(join(out, `${name}.png`))) console.log(name, "already done");
      else await trace(`${name}.png`, name === "full" ? null : [name], name === "full" ? samples : Math.ceil(samples / 8));
    }
  }
} finally {
  await browser.close();
  server.close();
}

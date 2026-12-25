// Vercel builds this folder, but the site to publish is ../mockups (the chooser and all three designs).
// This copies it to ./site, which vercel.json serves. Mockup B's built files are already inside ../mockups.
import { cpSync, existsSync, rmSync } from "node:fs";

if (!existsSync("../mockups/index.html")) {
  console.error("../mockups is missing. In Vercel, turn on: Root Directory > Include files outside the root directory.");
  process.exit(1);
}
rmSync("site", { recursive: true, force: true });
cpSync("../mockups", "site", { recursive: true, filter: (f) => !f.endsWith("vercel.json") });
console.log("Copied the Valor site to ./site");

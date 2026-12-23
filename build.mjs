// Do public/ trafia tylko to, co ma być widoczne w internecie (bez .sql!).
import { build } from "esbuild";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";

rmSync("public", { recursive: true, force: true });
mkdirSync("public");
const pliki = ["index.html", "style.css", "favicon.svg", "site.webmanifest",
  "robots.txt", "sitemap.xml", "og.png", "fonts", "lektury"];
for (const p of pliki) if (existsSync(p)) cpSync(p, `public/${p}`, { recursive: true });

await build({ entryPoints: ["app.js"], bundle: true, splitting: true,
  format: "esm", minify: true, outdir: "public/dist" });

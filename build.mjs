// Katalog dist/ zawiera bundle do lokalnego podglądu. public/ jest gotowym
// katalogiem wdrożeniowym i zawiera te same pliki oraz statyczne zasoby.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

rmSync("public", { recursive: true, force: true });
mkdirSync("public");
const files = [
  "index.html",
  "style.css",
  "favicon.svg",
  "site.webmanifest",
  "robots.txt",
  "sitemap.xml",
  "og.png",
  "fonts",
  "lektury",
  "matura-matematyka",
  "matura-polski",
  "matura-angielski",
  "egzamin-osmoklasisty",
  "zbiory-zadan-cke",
];
for (const file of files) {
  if (existsSync(file)) cpSync(file, `public/${file}`, { recursive: true });
}

const bundleOptions = {
  entryPoints: ["app.js"],
  bundle: true,
  splitting: true,
  format: "esm",
  minify: true,
  entryNames: "app",
  chunkNames: "[name]-[hash]",
};

await build({ ...bundleOptions, outdir: "dist" });
cpSync("dist", "public/dist", { recursive: true });

const shortHash = (p) => createHash("sha256").update(readFileSync(p)).digest("hex").slice(0, 8);
const cssVer = shortHash("public/style.css");
const jsVer = shortHash("public/dist/app.js");
const html = readFileSync("public/index.html", "utf8")
  .replace('href="style.css"', `href="style.css?v=${cssVer}"`)
  .replace('src="dist/app.js"', `src="dist/app.js?v=${jsVer}"`);
writeFileSync("public/index.html", html, "utf8");

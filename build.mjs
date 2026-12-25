// Katalog dist/ zawiera bundle do lokalnego podglądu. public/ jest gotowym
// katalogiem wdrożeniowym i zawiera te same pliki oraz statyczne zasoby.
import { build } from "esbuild";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";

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

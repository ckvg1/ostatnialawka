// Katalog dist/ zawiera bundle do lokalnego podglądu. public/ jest gotowym
// katalogiem wdrożeniowym i zawiera te same pliki oraz statyczne zasoby.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

rmSync("public", { recursive: true, force: true });
rmSync("dist", { recursive: true, force: true });
mkdirSync("public");
const files = [
  "index.html",
  "style.css",
  "favicon.svg",
  "apple-touch-icon.png",
  "icons",
  "site.webmanifest",
  "robots.txt",
  "llms.txt",
  "sitemap.xml",
  "og.png",
  "og-image.png",
  "fonts",
  "lektury",
  "epoki",
  "plansze",
  "matura-matematyka",
  "matura-polski",
  "matura-angielski",
  "egzamin-osmoklasisty",
  "zbiory-zadan-cke",
  "o-projekcie",
  "pojedynek",
  "faq",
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

if (existsSync("api")) {
  writeFileSync(
    "api/_index-shell.js",
    `// Plik generowany automatycznie podczas npm run build — nie edytuj ręcznie.\nexport const INDEX_HTML = ${JSON.stringify(html)};\n`,
    "utf8",
  );
}

if (existsSync("sw.js")) {
  const buildVer = createHash("sha256")
    .update(cssVer + jsVer + html)
    .digest("hex")
    .slice(0, 8);
  const distChunks = readdirSync("public/dist")
    .filter((f) => f.endsWith(".js") && f !== "app.js" && !f.startsWith("admin-"))
    .map((f) => `/dist/${f}`);
  const fontFiles = existsSync("public/fonts")
    ? readdirSync("public/fonts")
        .filter((f) => f.endsWith(".woff2"))
        .map((f) => `/fonts/${f}`)
    : [];
  const precacheUrls = [
    "/",
    `/style.css?v=${cssVer}`,
    `/dist/app.js?v=${jsVer}`,
    "/site.webmanifest",
    "/favicon.svg?v=3",
    "/apple-touch-icon.png",
    "/icons/pwa-192x192.png",
    "/icons/pwa-512x512.png",
    "/icons/pwa-maskable-512x512.png",
    ...distChunks,
    ...fontFiles,
  ];
  const swSrc = readFileSync("sw.js", "utf8")
    .replace("__UMIESIE_CACHE_NAME__", `umiesie-v${buildVer}`)
    .replace("__UMIESIE_PRECACHE_URLS__", JSON.stringify(precacheUrls));
  writeFileSync("public/sw.js", swSrc, "utf8");
}

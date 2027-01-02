// Katalog dist/ zawiera bundle do lokalnego podglądu. public/ jest gotowym
// katalogiem wdrożeniowym i zawiera te same pliki oraz statyczne zasoby.
import { build, transform } from "esbuild";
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
import path from "node:path";
import { injectAnalyticsIntoHtml } from "./analytics-core.js";
import { writeGlossaryPage } from "./build-glossary.mjs";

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
  "polityka-prywatnosci",
  "regulamin",
  "zmiany-ortografii-2026-2030-cke",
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

await build({
  entryPoints: ["analytics.js"],
  bundle: true,
  format: "iife",
  minify: true,
  outfile: "public/analytics.js",
});

const rawCss = readFileSync("style.css", "utf8");
const minCss = await transform(rawCss, { loader: "css", minify: true });
writeFileSync("public/style.css", minCss.code, "utf8");

const rawLekturyCss = readFileSync("lektury.css", "utf8");
const minLekturyCss = await transform(rawLekturyCss, { loader: "css", minify: true });
writeFileSync("public/lektury.css", minLekturyCss.code, "utf8");

const shortHash = (p) => createHash("sha256").update(readFileSync(p)).digest("hex").slice(0, 8);
const cssVer = shortHash("public/style.css");
const lekturyCssVer = shortHash("public/lektury.css");
const jsVer = shortHash("public/dist/app.js");
const analyticsVer = shortHash("public/analytics.js");
const analyticsSrc = `/analytics.js?v=${analyticsVer}`;

const walkHtml = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "assets" || entry.name === "dist" || entry.name === "fonts" || entry.name === "icons") continue;
      walkHtml(full);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      let pageHtml = readFileSync(full, "utf8");
      if (full === path.join("public", "index.html")) {
        pageHtml = pageHtml
          .replace('href="style.css"', `href="style.css?v=${cssVer}"`)
          .replace('src="dist/app.js"', `src="dist/app.js?v=${jsVer}"`);
      } else {
        pageHtml = pageHtml
          .replace('href="/style.css"', `href="/style.css?v=${cssVer}"`)
          .replace('href="/lektury.css"', `href="/lektury.css?v=${lekturyCssVer}"`);
      }
      pageHtml = injectAnalyticsIntoHtml(pageHtml, analyticsSrc);
      writeFileSync(full, pageHtml, "utf8");
    }
  }
};
writeGlossaryPage();
walkHtml("public");

const html = readFileSync("public/index.html", "utf8");

if (existsSync("api")) {
  writeFileSync(
    "api/_index-shell.js",
    `// Plik generowany automatycznie podczas npm run build — nie edytuj ręcznie.\nexport const INDEX_HTML = ${JSON.stringify(html)};\n`,
    "utf8",
  );
}

if (existsSync("sw.js")) {
  const buildVer = createHash("sha256")
    .update(cssVer + jsVer + analyticsVer + html)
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
    analyticsSrc,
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

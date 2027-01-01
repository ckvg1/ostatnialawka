import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  SITE_URL,
  SEO_ROUTES,
  FAQ_ITEMS,
  getSeoForAppState,
  getDuelPreviewSeo,
  injectSeoIntoHtml,
} from "./seo-config.js";
import { encodeDuelPayload, decodeDuelPayload } from "./duel-core.js";

test("all SEO_ROUTES entries obey title/description length and OpenGraph rules", () => {
  for (const [routePath, entry] of Object.entries(SEO_ROUTES)) {
    assert.ok(entry.title.length >= 25 && entry.title.length <= 60, `${routePath} title length=${entry.title.length}`);
    assert.ok(entry.description.length >= 110 && entry.description.length <= 155, `${routePath} desc length=${entry.description.length}`);
    assert.equal(entry.ogLocale, "pl_PL");
    assert.equal(entry.ogType, "website");
    assert.equal(entry.twitterCard, "summary_large_image");
    assert.ok(entry.canonical.startsWith(`${SITE_URL}/`), `${routePath} canonical=${entry.canonical}`);
    assert.ok(entry.ogImage.endsWith("/og-image.png"), `${routePath} ogImage=${entry.ogImage}`);
  }
});

test("getSeoForAppState keeps dynamic titles <= 60 chars and descriptions <= 155 chars", () => {
  const cases = [
    { exam: "matura", subject: "polski", tab: "game" },
    { exam: "matura", subject: "matematyka", tab: "col-mat-ma" },
    { exam: "matura", subject: "angielski", tab: "en-email" },
    { exam: "e8", subject: "polski", tab: "e8-pl-timeline" },
    { exam: "e8", subject: "matematyka", tab: "e8-math-error" },
    { exam: "e8", subject: "angielski", tab: "duel" },
  ];
  for (const c of cases) {
    const res = getSeoForAppState(c);
    assert.ok(res.title.length <= 60, `SPA title too long (${res.title.length}): ${res.title}`);
    assert.ok(res.description.length <= 155, `SPA desc too long (${res.description.length}): ${res.description}`);
  }
});

test("getDuelPreviewSeo and injectSeoIntoHtml safely render static bot preview for ?duel=", () => {
  const token = encodeDuelPayload({
    v: 1,
    categoryId: "mat-pl",
    seed: 123456,
    count: 5,
    nick: "Zosia\"<>",
    score: 4,
    totalTimeMs: 31200,
    perQuestionMs: [6000, 6200, 6400, 6300, 6300],
    answersMask: 0b11110,
  });
  const decoded = decodeDuelPayload(token);
  assert.equal(decoded.ok, true);

  const duelSeo = getDuelPreviewSeo({ duelData: decoded.data, categoryLabel: "Matura · Polski" });
  assert.equal(duelSeo.ogTitle, "Wyzwanie 1v1 na umiesie.pl — pobijesz wynik bez logowania?");
  assert.ok(duelSeo.title.length <= 60);
  assert.ok(duelSeo.ogDescription.includes("4/5"));

  const baseHtml = fs.readFileSync("public/index.html", "utf8");
  const injected = injectSeoIntoHtml(baseHtml, duelSeo, `${SITE_URL}/?duel=${token}`);
  assert.ok(injected.includes(`<meta property="og:title" content="Wyzwanie 1v1 na umiesie.pl — pobijesz wynik bez logowania?" />`));
  assert.ok(!injected.includes(`"Zosia"<>"`), "attribute characters must be escaped");

  const genericSeo = getDuelPreviewSeo({});
  assert.equal(genericSeo.ogTitle, "Wyzwanie 1v1 na umiesie.pl — pobijesz wynik bez logowania?");
});

test("built HTML pages have single <h1>, lang='pl', valid JSON-LD without AggregateRating, and synced FAQPage", () => {
  const pages = [
    "public/index.html",
    "public/o-projekcie/index.html",
    "public/pojedynek/index.html",
    "public/faq/index.html",
    "public/zbiory-zadan-cke/index.html",
    "public/egzamin-osmoklasisty/index.html",
  ];
  for (const file of pages) {
    const html = fs.readFileSync(file, "utf8");
    assert.match(html, /<html\s+lang="pl"/i, `${file} missing lang="pl"`);
    const h1Matches = html.match(/<h1\b/gi) || [];
    assert.equal(h1Matches.length, 1, `${file} expected exactly 1 <h1>, found ${h1Matches.length}`);
    assert.ok(!html.includes("AggregateRating"), `${file} must not contain fake AggregateRating`);

    const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    assert.ok(ldMatches.length >= 1, `${file} missing JSON-LD`);
    for (const m of ldMatches) {
      const parsed = JSON.parse(m[1]);
      if (parsed["@type"] === "WebApplication") {
        assert.equal(parsed.name, "umiesie.pl");
        assert.equal(parsed.offers?.price, "0");
        assert.equal(parsed.offers?.priceCurrency, "PLN");
        assert.equal(parsed.inLanguage, "pl");
      }
      if (parsed["@type"] === "FAQPage") {
        assert.equal(parsed.mainEntity.length, FAQ_ITEMS.length, `${file} FAQPage count mismatch`);
        parsed.mainEntity.forEach((item, idx) => {
          assert.equal(item.name, FAQ_ITEMS[idx].q);
          assert.equal(item.acceptedAnswer.text, FAQ_ITEMS[idx].a);
          assert.ok(html.includes(`<summary>${FAQ_ITEMS[idx].q}</summary>`), `${file} missing visible FAQ summary ${idx}`);
          assert.ok(html.includes(`<p>${FAQ_ITEMS[idx].a}</p>`), `${file} missing visible FAQ answer ${idx}`);
        });
      }
    }
  }
});

test("public/sitemap.xml, public/robots.txt, public/llms.txt, manifest, and og-image are valid and GEO-ready", () => {
  const xml = fs.readFileSync("public/sitemap.xml", "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length >= 40);
  assert.ok(locs.includes(`${SITE_URL}/o-projekcie/`));
  assert.ok(locs.includes(`${SITE_URL}/pojedynek/`));
  assert.ok(locs.includes(`${SITE_URL}/faq/`));

  for (const loc of locs) {
    assert.ok(loc.startsWith(`${SITE_URL}/`), `Invalid loc: ${loc}`);
    const rel = loc.slice(SITE_URL.length).replace(/^\/+/, "");
    const targetFile = path.join("public", rel, "index.html");
    assert.ok(fs.existsSync(targetFile), `Sitemap URL ${loc} missing built file ${targetFile}`);
  }

  const robots = fs.readFileSync("public/robots.txt", "utf8");
  assert.ok(robots.includes("Sitemap: https://www.umiesie.pl/sitemap.xml"));
  for (const bot of ["Googlebot", "OAI-SearchBot", "GPTBot", "PerplexityBot", "ClaudeBot", "Claude-SearchBot"]) {
    assert.ok(robots.includes(bot), `robots.txt missing ${bot}`);
  }
  assert.ok(robots.includes("Disallow: /api/"));

  const llms = fs.readFileSync("public/llms.txt", "utf8");
  assert.ok(llms.startsWith("# umiesie.pl"), "llms.txt should start with # umiesie.pl entity heading");
  assert.ok(llms.includes("2027-01-01"));
  assert.ok(llms.includes("259 zadań zamkniętych ABCD"));
  assert.ok(llms.includes("30 zadań otwartych z matematyki"));
  assert.ok(llms.includes("105 arkuszy"));
  assert.ok(llms.includes("https://www.umiesie.pl/o-projekcie/"));

  const ogBuf = fs.readFileSync("public/og-image.png");
  assert.equal(ogBuf.toString("ascii", 1, 4), "PNG");
  assert.equal(ogBuf.readUInt32BE(16), 1200);
  assert.equal(ogBuf.readUInt32BE(20), 630);

  JSON.parse(fs.readFileSync("public/site.webmanifest", "utf8"));
  JSON.parse(fs.readFileSync("vercel.json", "utf8"));
});

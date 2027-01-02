import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CONCEPT_PROMPTS } from "./concept-data.js";

const SITE_URL = "https://www.umiesie.pl";
const PAGE_PATH = "/matura-polski/slownik-pojec/";
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;
const LAST_MOD = "2027-01-02";

const CATEGORY_ORDER = [
  { key: "Epoka / nurt", id: "epoki-i-nurty", desc: "Najważniejsze światopoglądy, ideologie i kierunki literackie od antyku po XX wiek." },
  { key: "Motyw", id: "motywy", desc: "Powracające toposy i motywy maturalne, które łatwo zestawić w rozprawce i na ustnej." },
  { key: "Pojęcie", id: "pojecia", desc: "Terminy teoretycznoliterackie i kluczowe kategorie, o które regularnie pyta CKE." },
  { key: "Koncepcja", id: "koncepcje", desc: "Wielkie idee i napięcia światopoglądowe wpisane w polskie lektury obowiązkowe." },
  { key: "Postawa", id: "postawy", desc: "Charakterystyczne postawy bohaterów wobec świata, losu i wspólnoty." },
  { key: "Bohater", id: "bohaterowie", desc: "Wzorce i typy postaci literackich od romantyzmu po dramat szekspirowski." },
  { key: "Symbol", id: "symbole", desc: "Najważniejsze symbole z lektur obowiązkowych i ich wieloznaczne odczytania." },
  { key: "Gatunek", id: "gatunki", desc: "Gatunki literackie wymagane na maturze wraz z ich cechami rozpoznawczymi." },
];

const INTERNAL_LINKS = [
  { re: /Rok(?:u)? 1984/i, label: "Rok 1984", href: "/lektury/rok-1984/" },
  { re: /Dżum(?:a|y|ie|ę)/i, label: "Dżuma", href: "/lektury/dzuma/" },
  { re: /Tango|Tangu/i, label: "Tango", href: "/lektury/tango/" },
  { re: /Ferdydurke/i, label: "Ferdydurke", href: "/lektury/ferdydurke/" },
  { re: /Lalk(?:a|i|ę|ce)/i, label: "Lalka", href: "/lektury/lalka/" },
  { re: /Wesel(?:e|u|a)/i, label: "Wesele", href: "/lektury/wesele/" },
  { re: /Przedwiośni(?:e|u|a)/i, label: "Przedwiośnie", href: "/lektury/przedwiosnie/" },
  { re: /Zbrodni(?:a|i|ę) i kar(?:a|y|ze|ę)/i, label: "Zbrodnia i kara", href: "/lektury/zbrodnia-i-kara/" },
  { re: /Dziad(?:y|ów|ach) cz\. III/i, label: "Dziady cz. III", href: "/lektury/dziady-cz-3/" },
  { re: /Pan(?:a|u)? Tadeusz(?:a|u)?/i, label: "Pan Tadeusz", href: "/lektury/pan-tadeusz/" },
  { re: /Antygon(?:a|y|ie|ę)/i, label: "Antygona", href: "/lektury/antygona/" },
  { re: /Makbet(?:a|owi|em|cie)?/i, label: "Makbet", href: "/lektury/makbet/" },
  { re: /Balladyn(?:a|y|ie|ę)/i, label: "Balladyna", href: "/lektury/balladyna/" },
  { re: /średniowiecz/i, label: "Epoka: Średniowiecze", href: "/epoki/sredniowiecze/" },
  { re: /barok/i, label: "Epoka: Barok", href: "/epoki/barok/" },
  { re: /oświecen/i, label: "Epoka: Oświecenie", href: "/epoki/oswiecenie/" },
  { re: /romantyzm/i, label: "Epoka: Romantyzm", href: "/epoki/romantyzm/" },
  { re: /pozytywizm/i, label: "Epoka: Pozytywizm", href: "/epoki/pozytywizm/" },
  { re: /Młod(?:a|ej) Polsk/i, label: "Epoka: Młoda Polska", href: "/epoki/mloda-polska/" },
  { re: /dwudziestoleci/i, label: "Epoka: XX-lecie", href: "/epoki/dwudziestolecie/" },
  { re: /antyk|starożytn/i, label: "Epoka: Antyk", href: "/epoki/antyk/" },
  { re: /renesans/i, label: "Epoka: Renesans", href: "/epoki/renesans/" },
];

export function slugifyTerm(str) {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getRelatedLinks(entry) {
  const haystack = [entry.term, entry.sample, ...(entry.checklist || [])].join(" ");
  const seen = new Set();
  const matches = [];
  for (const rule of INTERNAL_LINKS) {
    if (seen.has(rule.href)) continue;
    if (rule.re.test(haystack)) {
      seen.add(rule.href);
      matches.push(rule);
      if (matches.length >= 3) break;
    }
  }
  return matches;
}

const FOOTER_HTML = `<footer><span><a href="/">umiesie.pl</a> · darmowe powtórki do matury</span><nav class="footer-social" aria-label="Informacje i media społecznościowe"><a href="/o-projekcie/">O umiesie.pl</a><a href="/faq/">FAQ</a><a href="/polityka-prywatnosci/">Polityka prywatności</a><a href="/regulamin/">Regulamin</a><a href="mailto:kontakt@umiesie.pl">Kontakt</a><a href="https://www.tiktok.com/@umiesie.pl" target="_blank" rel="noopener noreferrer me"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.76a8.28 8.28 0 0 0 4.76 1.5V6.81a4.84 4.84 0 0 1-1-.12z"/></svg>TikTok</a><a href="https://www.facebook.com/profile.php?id=61598225008574" target="_blank" rel="noopener noreferrer me"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z"/></svg>Facebook</a><a href="https://www.instagram.com/umiesiepl/" target="_blank" rel="noopener noreferrer me"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.43-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38a3.7 3.7 0 0 1 1.38-.9c.43-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.87 5.87 0 0 0-2.12 1.38A5.87 5.87 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.12.66.66 1.33 1.07 2.12 1.38.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.87 5.87 0 0 0 2.12-1.38 5.87 5.87 0 0 0 1.38-2.12c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.87 5.87 0 0 0-1.38-2.12A5.87 5.87 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"/></svg>Instagram</a></nav></footer>`;

export function generateGlossaryHtml(prompts = CONCEPT_PROMPTS) {
  const byCategory = new Map();
  for (const cat of CATEGORY_ORDER) byCategory.set(cat.key, []);
  for (const item of prompts) {
    if (!byCategory.has(item.category)) byCategory.set(item.category, []);
    byCategory.get(item.category).push(item);
  }

  const usedSlugs = new Set();
  const termSlugMap = new Map();
  for (const item of prompts) {
    let base = slugifyTerm(item.term);
    let slug = base;
    let i = 2;
    while (usedSlugs.has(slug)) {
      slug = `${base}-${i++}`;
    }
    usedSlugs.add(slug);
    termSlugMap.set(item, slug);
  }

  const railLinks = CATEGORY_ORDER.filter((c) => (byCategory.get(c.key) || []).length > 0)
    .map((c) => `<li><a href="#${c.id}">${escapeHtml(c.key)} (${byCategory.get(c.key).length})</a></li>`)
    .join("\n            ");

  const tocLinks = CATEGORY_ORDER.filter((c) => (byCategory.get(c.key) || []).length > 0)
    .map((c) => `<a href="#${c.id}">${escapeHtml(c.key)}</a>`)
    .join("\n              ");

  const indexChips = [...prompts]
    .sort((a, b) => a.term.replace(/[„”"]/g, "").localeCompare(b.term.replace(/[„”"]/g, ""), "pl"))
    .map((item) => `<a href="#${termSlugMap.get(item)}">${escapeHtml(item.term)}</a>`)
    .join("\n              ");

  const sectionsHtml = CATEGORY_ORDER.filter((c) => (byCategory.get(c.key) || []).length > 0)
    .map((cat) => {
      const items = byCategory.get(cat.key);
      const cardsHtml = items
        .map((item) => {
          const slug = termSlugMap.get(item);
          const checklistHtml = (item.checklist || [])
            .map((line) => `<li>${escapeHtml(line)}</li>`)
            .join("");
          const related = getRelatedLinks(item);
          const relatedHtml = related.length
            ? `<div class="glossary-links">${related
                .map((r) => `<a href="${r.href}">${escapeHtml(r.label)} →</a>`)
                .join("")}</div>`
            : "";
          return `
              <article class="glossary-entry" id="${slug}">
                <div class="glossary-entry-head">
                  <h3>${escapeHtml(item.term)}</h3>
                  <span class="glossary-cat">${escapeHtml(item.category)}</span>
                </div>
                <p class="glossary-def">${escapeHtml(item.sample)}</p>
                <div class="glossary-check">
                  <b>Co zawrzeć na maturze (checklista CKE):</b>
                  <ul>${checklistHtml}</ul>
                </div>
                <details class="glossary-hint">
                  <summary>Wskazówka do samodzielnego wyjaśnienia</summary>
                  <p>${escapeHtml(item.hint)}</p>
                </details>
                ${relatedHtml}
              </article>`;
        })
        .join("\n");

      return `
          <section class="card" id="${cat.id}">
            <span class="lektura-kicker">Kategoria · ${items.length} ${items.length === 1 ? "hasło" : items.length < 5 ? "hasła" : "haseł"}</span>
            <h2>${escapeHtml(cat.key)}</h2>
            <p class="muted">${escapeHtml(cat.desc)}</p>
            <div class="glossary-list">${cardsHtml}
            </div>
            <a class="lektura-back" href="#top">↑ Indeks haseł</a>
          </section>`;
    })
    .join("\n");

  const definedTerms = prompts.map((item) => ({
    "@type": "DefinedTerm",
    name: item.term,
    description: item.sample,
    url: `${PAGE_URL}#${termSlugMap.get(item)}`,
    inDefinedTermSet: `${PAGE_URL}#termset`,
  }));

  const ldTermSet = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": `${PAGE_URL}#termset`,
    name: "Słownik pojęć i motywów maturalnych (40 haseł)",
    description:
      "Kompletny słownik 40 kluczowych pojęć, motywów, symboli, postaw i nurtów literackich wymaganych na maturze z języka polskiego, z checklistami CKE.",
    url: PAGE_URL,
    inLanguage: "pl",
    dateModified: LAST_MOD,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "umiesie.pl",
      alternateName: "UMIE SIĘ",
      url: `${SITE_URL}/`,
    },
    hasDefinedTerm: definedTerms,
  };

  const ldBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Strona główna", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Matura z języka polskiego", item: `${SITE_URL}/matura-polski/` },
      { "@type": "ListItem", position: 3, name: "Słownik pojęć i motywów", item: PAGE_URL },
    ],
  };

  return `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>Słownik pojęć i motywów maturalnych (40) | umiesie.pl</title>
    <meta
      name="description"
      content="Słownik 40 kluczowych pojęć, motywów, symboli i epok na maturę z języka polskiego: definicje, checklisty CKE, wskazówki i linki do lektur."
    />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${PAGE_URL}" />
    <meta property="og:type" content="article" />
    <meta property="og:locale" content="pl_PL" />
    <meta property="og:site_name" content="umiesie.pl" />
    <meta property="og:title" content="Słownik pojęć i motywów maturalnych (40 haseł) | umiesie.pl" />
    <meta
      property="og:description"
      content="Wszystkie 40 pojęć z trybu Wyjaśnij w jednym miejscu: definicje, co zawrzeć na maturze (checklista CKE), wskazówki i powiązane lektury."
    />
    <meta property="og:url" content="${PAGE_URL}" />
    <meta property="og:image" content="${SITE_URL}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Słownik pojęć i motywów maturalnych – umiesie.pl" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Słownik pojęć maturalnych (40 haseł) | umiesie.pl" />
    <meta
      name="twitter:description"
      content="Definicje 40 kluczowych pojęć, motywów i symboli na maturę z polskiego — z checklistami CKE i linkami do opracowań lektur."
    />
    <meta name="twitter:image" content="${SITE_URL}/og-image.png" />
    <link rel="preload" href="/fonts/jersey-15-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/space-mono-v17-latin_latin-ext-regular.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="preload" href="/fonts/space-mono-v17-latin_latin-ext-700.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="icon" href="/favicon.svg?v=3" type="image/svg+xml" />
    <link rel="icon" type="image/png" sizes="192x192" href="/icons/pwa-192x192.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="umiesie.pl" />
    <meta name="theme-color" content="#1a1a1a" />
    <link rel="stylesheet" href="/style.css" />
    <link rel="stylesheet" href="/lektury.css" />
    <script type="application/ld+json">
      ${JSON.stringify(ldTermSet)}
    </script>
    <script type="application/ld+json">
      ${JSON.stringify(ldBreadcrumb)}
    </script>
  </head>
  <body>
    <div class="lektura-progress" aria-hidden="true"></div>
    <header>
      <div class="wrap">
        <div class="bar">
          <div class="sub-brand">
            <img class="sub-brand-icon" src="/favicon.svg?v=3" alt="" width="34" height="34" />
            <div>
              <div class="logo"><a href="/">UMIE<span>SIĘ</span></a></div>
              <div class="tag">Matura z ostatniej ławki</div>
            </div>
          </div>
          <a class="sub-home-btn" href="/">← Gry</a>
        </div>
        <nav class="sub-nav" aria-label="Nawigacja działów"><a href="/matura-polski/" class="on" aria-current="page">Polski</a><a href="/epoki/">Epoki</a><a href="/matura-polski/#lektury">Lektury</a><a href="/matura-polski/#plansze">Plansze A4</a><a href="/matura-matematyka/">Matematyka</a><a href="/matura-angielski/">Angielski</a><a href="/zbiory-zadan-cke/">CKE</a></nav>
      </div>
    </header>
    <main>
      <div class="lektura-layout">
        <aside class="lektura-rail" aria-label="Kategorie słownika">
          <p class="lektura-rail-title">Kategorie (40)</p>
          <ol>
            <li><a href="#indeks">Indeks A–Z</a></li>
            ${railLinks}
          </ol>
          <div class="lektura-rail-foot">
            <a href="/?subject=polski&amp;tab=concept">Ćwicz w grze „Wyjaśnij” →</a>
            <a href="/matura-polski/">← Matura: Polski</a>
          </div>
        </aside>

        <article class="lektura-article" id="top">
          <nav class="seo-breadcrumbs" aria-label="Okruszki nawigacyjne">
            <a href="/">Strona główna</a> <span aria-hidden="true">/</span>
            <a href="/matura-polski/">Matura: Polski</a> <span aria-hidden="true">/</span>
            Słownik pojęć i motywów
          </nav>

          <section class="card">
            <span class="badge">Matura 2027 · ${prompts.length} haseł · Zero lania wody</span>
            <h1>Słownik pojęć i motywów maturalnych</h1>
            <p class="lektura-lead">Jedna statyczna, szybka strona z kompletem <strong>${prompts.length} kluczowych pojęć, motywów, symboli, postaw i nurtów literackich</strong>, które regularnie pojawiają się na maturze pisemnej i ustnej z języka polskiego. Każde hasło ma zwięzłą definicję wzorcową, <strong>checklistę elementów punktowanych przez CKE</strong>, wskazówkę do samodzielnego sformułowania odpowiedzi oraz linki do powiązanych opracowań lektur.</p>
            <div class="actions" style="margin-top: 12px;">
              <a class="btn pri" href="/?subject=polski&amp;tab=concept">Ćwicz w trybie „Wyjaśnij”</a>
              <a class="btn alt" href="/?subject=polski&amp;tab=essay">Akapit dnia</a>
              <a class="btn" href="/epoki/">11 epok literackich</a>
            </div>
            <nav class="lektura-toc" aria-label="Skocz do kategorii">
              <a href="#indeks">Indeks A–Z</a>
              ${tocLinks}
            </nav>
          </section>

          <section class="card lektura-tldr" id="indeks">
            <span class="lektura-kicker">Szybki skok · Wszystkie ${prompts.length} haseł</span>
            <h2>Indeks alfabetyczny A–Z</h2>
            <p class="muted" style="margin-bottom: 8px;">Kliknij pojęcie, aby od razu przeskoczyć do jego definicji i checklisty maturalnej.</p>
            <div class="glossary-index">
              ${indexChips}
            </div>
          </section>
          ${sectionsHtml}

          <section class="card">
            <h2>Sprawdź się na żywo w aplikacji</h2>
            <p>Teoria to połowa sukcesu — na maturze trzeba umieć sformułować definicję <strong>własnymi słowami</strong>. Uruchom tryb „Wyjaśnij pojęcie” i sprawdź, czy Twoja odpowiedź zawiera wszystkie punkty z checklisty CKE, albo przejdź do opracowań lektur.</p>
            <div class="lektura-links">
              <a class="btn pri" href="/?subject=polski&amp;tab=concept">Gra: Wyjaśnij pojęcie</a>
              <a class="btn alt" href="/matura-polski/wyjasnij/">Jak działa Wyjaśnij?</a>
              <a class="btn" href="/lektury/rok-1984/">Rok 1984</a>
              <a class="btn" href="/lektury/dzuma/">Dżuma</a>
              <a class="btn" href="/lektury/tango/">Tango</a>
              <a class="btn" href="/matura-polski/">Wszystkie lektury</a>
            </div>
          </section>
        </article>
      </div>
    </main>
    ${FOOTER_HTML}
  </body>
</html>
`;
}

export function writeGlossaryPage(outDir = path.join("public", "matura-polski", "slownik-pojec")) {
  mkdirSync(outDir, { recursive: true });
  const html = generateGlossaryHtml(CONCEPT_PROMPTS);
  writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  return path.join(outDir, "index.html");
}

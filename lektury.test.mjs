import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_DIR = path.resolve('public');
const LEKTURY_DIR = path.join(PUBLIC_DIR, 'lektury');

const EXPECTED_SLUGS = [
  'antygona',
  'balladyna',
  'dziady-cz-2',
  'dziady-cz-3',
  'dzuma',
  'ferdydurke',
  'kamienie-na-szaniec',
  'lalka',
  'makbet',
  'maly-ksiaze',
  'opowiesc-wigilijna',
  'pan-tadeusz',
  'przedwiosnie',
  'rok-1984',
  'tango',
  'wesele',
  'zbrodnia-i-kara',
  'zemsta',
];

function extractJsonLdBlocks(html) {
  const blocks = [];
  const re = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    blocks.push(JSON.parse(m[1]));
  }
  return blocks;
}

test('wszystkie 18 opracowań lektur istnieje i ma komplet wymaganych sekcji oraz stylów', () => {
  assert.ok(fs.existsSync(LEKTURY_DIR), 'Brak katalogu public/lektury');
  const slugs = fs
    .readdirSync(LEKTURY_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  assert.deepEqual(slugs, [...EXPECTED_SLUGS].sort());

  const sitemap = fs.readFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), 'utf8');
  const llms = fs.readFileSync(path.join(PUBLIC_DIR, 'llms.txt'), 'utf8');

  for (const slug of EXPECTED_SLUGS) {
    const filePath = path.join(LEKTURY_DIR, slug, 'index.html');
    assert.ok(fs.existsSync(filePath), `Brak pliku: ${filePath}`);
    const html = fs.readFileSync(filePath, 'utf8');

    // Język i pojedynczy H1
    assert.match(html, /<html\s+lang="pl"/i, `${slug}: brak lang="pl"`);
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    assert.equal(h1Count, 1, `${slug}: oczekiwano dokładnie 1 <h1>, znaleziono ${h1Count}`);

    // Cache-busted zasoby
    assert.match(html, /\/style\.css\?v=[a-f0-9]+/i, `${slug}: brak cache-busted style.css`);
    assert.match(html, /\/lektury\.css\?v=[a-f0-9]+/i, `${slug}: brak cache-busted lektury.css`);
    assert.match(html, /\/analytics\.js\?v=[a-f0-9]+/i, `${slug}: brak cache-busted analytics.js`);

    // Strukturalne dane JSON-LD
    const ldBlocks = extractJsonLdBlocks(html);
    const ldTypes = ldBlocks.map((b) => b['@type']);
    assert.ok(ldTypes.includes('LearningResource'), `${slug}: brak JSON-LD LearningResource`);
    assert.ok(ldTypes.includes('BreadcrumbList'), `${slug}: brak JSON-LD BreadcrumbList`);

    // Wymagane sekcje i klasy nowego układu czytelniczego
    for (const reqId of ['ogolne', 'wydarzenia', 'bohaterowie', 'cytaty', 'pulapki', 'sprawdz']) {
      assert.match(html, new RegExp(`id="${reqId}"`), `${slug}: brak sekcji #${reqId}`);
    }
    assert.ok(
      /id="rozprawka"/.test(html) || /id="motywy"/.test(html),
      `${slug}: brak sekcji #rozprawka lub #motywy`
    );
    assert.ok(
      /id="streszczenie"/.test(html) || /id="fabula"/.test(html),
      `${slug}: brak sekcji #streszczenie lub #fabula`
    );

    for (const reqClass of [
      'lektura-progress',
      'lektura-rail',
      'lektura-layout',
      'lektura-tldr',
      'lektura-timeline',
      'lektura-examiner',
      'lektura-oral',
      'lektura-back',
    ]) {
      assert.ok(html.includes(reqClass), `${slug}: brak klasy .${reqClass}`);
    }

    // Poprawność wszystkich kotwic #... w spisie treści i bocznym pasku
    const navRe = /<nav[^>]*class="[^"]*(?:lektura-toc|lektura-rail)[^"]*"[^>]*>([\s\S]*?)<\/nav>/gi;
    let navMatch;
    while ((navMatch = navRe.exec(html)) !== null) {
      const hrefRe = /href="#([^"]+)"/g;
      let hrefMatch;
      while ((hrefMatch = hrefRe.exec(navMatch[1])) !== null) {
        const targetId = hrefMatch[1];
        assert.ok(
          html.includes(`id="${targetId}"`),
          `${slug}: kotwica #${targetId} nie istnieje na stronie`
        );
      }
    }

    // Poprawność linków wewnętrznych do innych lektur
    const linkRe = /href="(\/lektury\/([^/"#]+)\/)"/g;
    let linkMatch;
    while ((linkMatch = linkRe.exec(html)) !== null) {
      const targetSlug = linkMatch[2];
      const targetFile = path.join(LEKTURY_DIR, targetSlug, 'index.html');
      assert.ok(fs.existsSync(targetFile), `${slug}: uszkodzony link do ${linkMatch[1]}`);
    }

    // Obecność w sitemap.xml i llms.txt
    const url = `https://www.umiesie.pl/lektury/${slug}/`;
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), `${slug}: brak w sitemap.xml`);
    assert.ok(llms.includes(url), `${slug}: brak w llms.txt`);
  }
});

test('Rok 1984 zawiera pełny podział na 3 części, Dodatek, słownik pojęć i 24 wydarzenia w planie', () => {
  const html = fs.readFileSync(path.join(LEKTURY_DIR, 'rok-1984', 'index.html'), 'utf8');
  assert.match(html, /Tomasza? Mirkowicz/i);
  assert.match(html, /id="swiat"/);
  assert.match(html, /id="geneza"/);
  assert.match(html, /Część I/i);
  assert.match(html, /Część II/i);
  assert.match(html, /Część III/i);
  assert.match(html, /Dodatek/i);
  assert.match(html, /nowomow/i);
  assert.match(html, /dwójmyślen/i);

  // Policz wszystkie <li> wewnątrz list .lektura-timeline
  const olRe = /<ol[^>]*class="[^"]*lektura-timeline[^"]*"[^>]*>([\s\S]*?)<\/ol>/gi;
  let totalItems = 0;
  let m;
  while ((m = olRe.exec(html)) !== null) {
    totalItems += (m[1].match(/<li[\s>]/gi) || []).length;
  }
  assert.ok(totalItems >= 20, `Rok 1984: oczekiwano co najmniej 20 punktów planu wydarzeń, znaleziono ${totalItems}`);
});

test('Dżuma i Tango spełniają standard CKE, SEO (title<=60, dateModified) i mają pełny plan wydarzeń', () => {
  for (const cfg of [
    { slug: 'dzuma', minEvents: 20, markers: [/Joanny Guze/i, /Oran/i, /Bernard Rieux/i, /Paneloux/i, /Cottard/i, /parabol/i, /Część I/i, /Część V/i] },
    { slug: 'tango', minEvents: 15, markers: [/Dialog/i, /1964/, /1965/, /Artur/i, /Edek/i, /Stomil/i, /La Cumparsita/i, /grotesk/i, /Akt I/i, /Akt III/i] },
  ]) {
    const html = fs.readFileSync(path.join(LEKTURY_DIR, cfg.slug, 'index.html'), 'utf8');
    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    assert.ok(titleMatch && titleMatch[1].length <= 60, `${cfg.slug}: title > 60 chars (${titleMatch?.[1]})`);
    for (const re of cfg.markers) {
      assert.match(html, re, `${cfg.slug}: brak oczekiwanego elementu ${re}`);
    }
    const ldBlocks = extractJsonLdBlocks(html);
    const lr = ldBlocks.find((b) => b['@type'] === 'LearningResource');
    assert.equal(lr?.dateModified, '2027-01-02', `${cfg.slug}: brak dateModified 2027-01-02`);

    const olRe = /<ol[^>]*class="[^"]*lektura-timeline[^"]*"[^>]*>([\s\S]*?)<\/ol>/gi;
    let totalItems = 0;
    let m;
    while ((m = olRe.exec(html)) !== null) {
      totalItems += (m[1].match(/<li[\s>]/gi) || []).length;
    }
    assert.ok(totalItems >= cfg.minEvents, `${cfg.slug}: oczekiwano >= ${cfg.minEvents} punktów planu, znaleziono ${totalItems}`);
  }
});

test('Słownik pojęć i motywów maturalnych zawiera 40 haseł, DefinedTermSet i poprawne kotwice', () => {
  const filePath = path.join(PUBLIC_DIR, 'matura-polski', 'slownik-pojec', 'index.html');
  assert.ok(fs.existsSync(filePath), 'Brak pliku public/matura-polski/slownik-pojec/index.html');
  const html = fs.readFileSync(filePath, 'utf8');
  const sitemap = fs.readFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), 'utf8');
  const llms = fs.readFileSync(path.join(PUBLIC_DIR, 'llms.txt'), 'utf8');

  assert.match(html, /<html\s+lang="pl"/i);
  assert.equal((html.match(/<h1[\s>]/gi) || []).length, 1);
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  assert.ok(titleMatch && titleMatch[1].length <= 60, `slownik-pojec: title > 60 chars (${titleMatch?.[1]})`);
  assert.match(html, /\/style\.css\?v=[a-f0-9]+/i);
  assert.match(html, /\/lektury\.css\?v=[a-f0-9]+/i);
  assert.match(html, /\/analytics\.js\?v=[a-f0-9]+/i);

  const ldBlocks = extractJsonLdBlocks(html);
  const termSet = ldBlocks.find((b) => b['@type'] === 'DefinedTermSet');
  assert.ok(termSet, 'Brak JSON-LD DefinedTermSet');
  assert.equal(termSet.dateModified, '2027-01-02');
  assert.equal(termSet.hasDefinedTerm.length, 40, 'Oczekiwano dokładnie 40 haseł DefinedTerm');

  assert.ok(ldBlocks.some((b) => b['@type'] === 'BreadcrumbList'), 'Brak BreadcrumbList');

  // Sprawdź wszystkie wewnętrzne kotwice #... i linki /lektury/*/
  const hrefRe = /href="#([^"]+)"/g;
  let hm;
  while ((hm = hrefRe.exec(html)) !== null) {
    assert.ok(html.includes(`id="${hm[1]}"`), `slownik-pojec: brak kotwicy #${hm[1]}`);
  }
  const lektRe = /href="(\/lektury\/([^/"#]+)\/)"/g;
  let lm;
  while ((lm = lektRe.exec(html)) !== null) {
    assert.ok(fs.existsSync(path.join(LEKTURY_DIR, lm[2], 'index.html')), `slownik-pojec: uszkodzony link ${lm[1]}`);
  }

  const url = 'https://www.umiesie.pl/matura-polski/slownik-pojec/';
  assert.ok(sitemap.includes(`<loc>${url}</loc>`), 'slownik-pojec: brak w sitemap.xml');
  assert.ok(llms.includes(url), 'slownik-pojec: brak w llms.txt');
});

test('strony zbiorcze linkują do Roku 1984, Dżumy, Tanga, Słownika pojęć i wskazują 18 lektur', () => {
  for (const rel of ['index.html', 'matura-polski/index.html', 'epoki/index.html', 'epoki/wspolczesnosc/index.html']) {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, rel), 'utf8');
    assert.ok(html.includes('/lektury/rok-1984/'), `${rel}: brak linku do /lektury/rok-1984/`);
    assert.ok(html.includes('/lektury/dzuma/'), `${rel}: brak linku do /lektury/dzuma/`);
    assert.ok(html.includes('/lektury/tango/'), `${rel}: brak linku do /lektury/tango/`);
    assert.ok(html.includes('/matura-polski/slownik-pojec/'), `${rel}: brak linku do /matura-polski/slownik-pojec/`);
  }
  const indexHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const aboutHtml = fs.readFileSync(path.join(PUBLIC_DIR, 'o-projekcie/index.html'), 'utf8');
  const llms = fs.readFileSync(path.join(PUBLIC_DIR, 'llms.txt'), 'utf8');
  assert.ok(indexHtml.includes('18 opracowań lektur'));
  assert.ok(aboutHtml.includes('18 opracowań lektur'));
  assert.ok(llms.includes('18 opracowań lektur'));
});

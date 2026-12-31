# UMIE SIĘ

Darmowe powtórki do matury 2027 i egzaminu ósmoklasisty (język polski, matematyka, język angielski).

## Gdzie jest kod

- `index.html` — szkielet aplikacji: przełącznik Matura / Egzamin ósmoklasisty, nawigacja, widoki, FAQ i metadane SEO/GEO.
- `style.css` — wygląd całej strony i responsywny układ.
- `app.js` — start aplikacji, routing, konto, krzyżówka, ranking i ładowanie trybów.
- `modes.js` — polskie tryby gry (matura): wisielec, hasło dnia, cytaty i oś czasu.
- `essay.js`, `essay-data.js` — Akapit dnia (matura z polskiego).
- `concept.js`, `concept-data.js` — Wyjaśnij pojęcie (matura z polskiego).
- `math.js`, `math-modes.js`, `math-open-data.js` — tryby z matematyki oraz 24 otwarte zadania (Matura P/R + E8).
- `scratchpad.js` — cyfrowy brudnopis (kartka w kratkę/linie) do rysika, tabletu i myszy.
- `cke-collections.js`, `cke-collections-data.js`, `cke-collections-extra.js` — zbiory 144 zadań zamkniętych ABCD ze źródłami i podpowiedziami.
- `arkusze/cke.js`, `arkusze/catalog.js` — linki do arkuszy CKE oraz pełny katalog 105 linków z lat 2022–2026 (`arkusze.pl`).
- `english-modes.js`, `english-data.js` — 5 codziennych trybów z języka angielskiego (Matura B1/B1+ i E8 A2/A2+).
- `e8-modes.js`, `e8-data.js` — tryby dla egzaminu ósmoklasisty (polski, matematyka, terminy i wzory CKE 2027).
- `ranking.js` — pobieranie, filtrowanie i wyświetlanie rankingu.
- `exams.js` — zakładka arkuszy CKE i interaktywnych zadań maturalnych.
- `countdown.js` — licznik do matury i egzaminu ósmoklasisty.
- `pixel.js` — ikonki pikselowe, maskotka i konfetti.
- `admin.js` — narzędzia administratora.
- `essay-grader.js`, `math-grader.js`, `api/` — serwerowe sprawdzanie AI (Akapit, Wyjaśnij, E-mail, otwarte zadania z matematyki).
- `lektury/`, `epoki/`, `plansze/`, `matura-*/`, `egzamin-osmoklasisty/`, `zbiory-zadan-cke/` — statyczne podstrony SEO, opracowania i plansze A4 do druku.
- `sitemap.xml`, `robots.txt`, `llms.txt` — konfiguracja SEO i GEO.
- `build.mjs` — budowanie plików do `dist/` i `public/`.
- `server.js` — serwer Express (podgląd i endpointy `/api/*`).

## Zmienne środowiskowe

Skopiuj `.env.example` do `.env` i uzupełnij `GEMINI_API_KEY`, aby włączyć sprawdzanie AI.

## Budowanie

```bash
npm run build
```

Polecenie odświeża `dist/` oraz przygotowuje kompletną stronę w `public/` (katalog `public/` jest w `.gitignore`).

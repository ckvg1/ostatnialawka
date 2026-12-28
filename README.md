# UMIE SIĘ

Darmowe powtórki do matury 2027 i egzaminu ósmoklasisty (język polski, matematyka, język angielski).

## Gdzie jest kod

- `index.html` — szkielet strony: przełącznik Matura / Egzamin ósmoklasisty, nawigacja, widoki i formularze.
- `style.css` — wygląd całej strony i responsywny układ.
- `app.js` — start aplikacji, routing, konto, krzyżówka, ranking i ładowanie trybów.
- `modes.js` — polskie tryby gry (matura): wisielec, hasło dnia, cytaty i oś czasu.
- `essay.js`, `essay-data.js` — Akapit dnia (matura z polskiego).
- `concept.js`, `concept-data.js` — Wyjaśnij pojęcie (matura z polskiego).
- `math.js`, `math-modes.js`, `math-data.js` — tryby z matematyki (matura).
- `english-modes.js`, `english-data.js` — 5 codziennych trybów z języka angielskiego (Matura B1/B1+ i E8 A2/A2+).
- `e8-modes.js`, `e8-data.js` — tryby dla egzaminu ósmoklasisty (polski, matematyka, terminy i wzory CKE 2027).
- `ranking.js` — pobieranie, filtrowanie i wyświetlanie rankingu.
- `exams.js` — pobieranie zadań maturalnych i sprawdzanie odpowiedzi.
- `arkusze/cke.js` — lista oficjalnych linków do arkuszy PDF.
- `countdown.js` — licznik do matury i egzaminu ósmoklasisty.
- `pixel.js` — ikonki pikselowe, maskotka i konfetti.
- `admin.js` — narzędzia administratora.
- `essay-grader.js`, `api/` — serwerowe sprawdzanie wypowiedzi pisemnych (Akapit, Wyjaśnij, E-mail).
- `build.mjs` — budowanie plików do `dist/` i `public/`.

## Pliki generowane

`dist/app.js` jest zbudowanym bundlem JavaScript. Nie edytuj go ręcznie — po buildzie zmiany zostaną nadpisane.

Uruchom `npm run build`, aby odświeżyć `dist/` oraz przygotować kompletną stronę w `public/`.

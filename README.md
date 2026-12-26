# UMIE SIĘ

Instrukcja dodawania i edytowania treści jest w [CONTENT_GUIDE.md](CONTENT_GUIDE.md).

## Gdzie jest kod

- `index.html` — szkielet strony: nagłówek, nawigacja, widoki i formularze.
- `style.css` — wygląd całej strony, w tym responsywny układ arkuszy CKE.
- `app.js` — start aplikacji i połączenie głównych elementów: konta, krzyżówki, rankingu i nawigacji.
- `modes.js` — polskie tryby gry: wisielec, hasło dnia, cytaty i oś czasu.
- `math.js` — matematyka na czas.
- `ranking.js` — pobieranie, filtrowanie i wyświetlanie rankingu.
- `exams.js` — pobieranie zadań maturalnych, filtrowanie i sprawdzanie odpowiedzi.
- `arkusze/cke.js` — lista oficjalnych linków do arkuszy PDF. Tu dodawaj kolejne lata.
- `countdown.js` — licznik do matury.
- `pixel.js` — pikselowe ikonki, maskotka i konfetti (rysunki to siatki znaków, łatwo je edytować).
- `admin.js` — narzędzia administratora.
- `build.mjs` — budowanie plików do podglądu i publikacji.

## Pliki generowane

`dist/app.js` jest zbudowanym bundłem JavaScript. Przeglądarka ładuje go z `index.html`, ale nie należy edytować go ręcznie — po buildzie zmiany zostałyby nadpisane. Edytuj pliki źródłowe wymienione wyżej.

Uruchom `npm run build`, aby odświeżyć `dist/` oraz przygotować kompletną stronę w `public/`. Katalog `public/` jest gotowy do wdrożenia.

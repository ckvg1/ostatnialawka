/**
 * Centralna konfiguracja SEO i metadanych OpenGraph / Twitter dla umiesie.pl.
 * Wykorzystywana jednocześnie po stronie serwera (server.js), podczas budowania
 * statycznych podstron (build.mjs) oraz w aplikacji przeglądarkowej (app.js).
 *
 * UWAGA HOSTINGOWA (Vercel / Express):
 * - Czyste ścieżki (/pojedynek/, /faq/, /zbiory-zadan-cke/, /matura-polski/ itd.)
 *   są prerenderowane do statycznych plików `<trasa>/index.html` w katalogu `public/`.
 * - Dynamiczne linki wyzwań `?duel=...` obsługiwane są bez wykonywania JS przez:
 *   1) middleware SSR w `server.js` (Node/Express),
 *   2) funkcję brzegową/serwerową `/api/duel-meta` + regułę `rewrites` w `vercel.json`
 *      dla żądań z parametrem query `duel`.
 */

export const SITE_NAME = "umiesie.pl";
export const SITE_ALT_NAME = "UMIE SIĘ";
export const SITE_URL = "https://www.umiesie.pl";
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const DEFAULT_LOCALE = "pl_PL";
export const LAST_UPDATED_DATE = "2027-01-02";

/** @typedef {{
 *   path: string,
 *   title: string,
 *   description: string,
 *   canonical: string,
 *   ogTitle: string,
 *   ogDescription: string,
 *   ogImage: string,
 *   ogType: string,
 *   ogLocale: string,
 *   twitterCard: string,
 *   ogImageAlt: string
 * }} SeoEntry */

/** @type {Record<string, SeoEntry>} */
export const SEO_ROUTES = {
  "/": {
    path: "/",
    title: "umiesie.pl – Gry i quizy do Matury 2027 i E8 bez logowania",
    description:
      "umiesie.pl to darmowe gry do matury 2027 i E8 (polski, matematyka, angielski), pojedynki 1v1 i zbiory CKE — bez konta, reklam i paywalla.",
    canonical: `${SITE_URL}/`,
    ogTitle: "umiesie.pl – Gry i quizy do Matury 2027 i E8",
    ogDescription:
      "Polski, matematyka i angielski bez konta, e-maila, reklam i paywalla. Rozwiązuj zbiory CKE, pisz na brudnopisie AI i rzucaj wyzwania 1v1 przez link.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "umiesie.pl (UMIE SIĘ) – darmowe gry i quizy do matury 2027 i egzaminu ósmoklasisty",
  },
  "/o-projekcie/": {
    path: "/o-projekcie/",
    title: "O projekcie umiesie.pl – Matura 2027 i E8 bez logowania",
    description:
      "Poznaj umiesie.pl: darmową platformę powtórkową do matury 2027 i E8 zgodną z CKE. Bez konta, e-maila, reklam i paywalla — dla uczniów i szkół.",
    canonical: `${SITE_URL}/o-projekcie/`,
    ogTitle: "O projekcie umiesie.pl – fakty, zakres CKE 2027 i tryby",
    ogDescription:
      "Zestawienie funkcji umiesie.pl: 289 zadań ze zbiorów CKE, pojedynki 1v1 bez limitu graczy, brudnopis na rysik oraz materiały do druku bez logowania.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "O projekcie umiesie.pl – darmowa platforma do matury 2027 i E8",
  },
  "/pojedynek/": {
    path: "/pojedynek/",
    title: "Pojedynek 1v1 bez logowania – Matura i E8 | umiesie.pl",
    description:
      "Rzuć wyzwanie znajomym na umiesie.pl w quizie 1v1 z polskiego, matematyki lub angielskiego. Ten sam zestaw pytań bez konta i limitu graczy.",
    canonical: `${SITE_URL}/pojedynek/`,
    ogTitle: "Wyzwanie 1v1 na umiesie.pl — pobijesz wynik bez logowania?",
    ogDescription:
      "Zagraj rundę 5, 10 lub 15 pytań z matury 2027 albo E8 i wyślij znajomemu krótki link. Zero kont, ten sam zestaw zadań i pomiar czasu.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "Pojedynek 1v1 na umiesie.pl – wyzwanie z polskiego, matematyki i angielskiego",
  },
  "/zbiory-zadan-cke/": {
    path: "/zbiory-zadan-cke/",
    title: "Zbiory zadań CKE 2027 – Matura i E8 | umiesie.pl",
    description:
      "Zbiory zadań CKE na umiesie.pl dla matury 2027 i E8: 259 zadań ABCD z podpowiedziami, 30 otwartych z matematyki (brudnopis AI) i 105 arkuszy.",
    canonical: `${SITE_URL}/zbiory-zadan-cke/`,
    ogTitle: "Zbiory zadań CKE 2027 – Matura i E8 | umiesie.pl",
    ogDescription:
      "289 zadań ze źródłami CKE (259 ABCD z podpowiedziami + 30 otwartych z matematyki z brudnopisem AI) oraz katalog 105 arkuszy 2022–2026.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "umiesie.pl – zbiory zadań CKE do matury 2027 i egzaminu ósmoklasisty",
  },
  "/faq/": {
    path: "/faq/",
    title: "FAQ i zasady – Matura 2027, E8, CKE, 1v1 | umiesie.pl",
    description:
      "Najczęstsze pytania o umiesie.pl: brak konta i e-maila, brak reklam, zgodność z CKE 2027, pojedynki 1v1 przez link oraz brudnopis na rysik z AI.",
    canonical: `${SITE_URL}/faq/`,
    ogTitle: "FAQ umiesie.pl – pytania o maturę 2027, E8, CKE i 1v1",
    ogDescription:
      "Konkretne odpowiedzi o umiesie.pl: darmowy dostęp bez logowania i paywalla, zgodność z CKE 2027, brudnopis na rysik AI i pojedynki 1v1 przez link.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "FAQ umiesie.pl – pytania i odpowiedzi o platformie powtórkowej",
  },
  "/matura-polski/": {
    path: "/matura-polski/",
    title: "Matura polski 2027 – lektury, Akapit, Wyjaśnij | umiesie.pl",
    description:
      "Powtarzaj do matury z polskiego na umiesie.pl: krzyżówki z lektur, wisielec, cytaty, oś czasu (33 zadania), Akapit dnia, Wyjaśnij i zbiór CKE.",
    canonical: `${SITE_URL}/matura-polski/`,
    ogTitle: "Matura polski 2027 – lektury, Akapit, Wyjaśnij | umiesie.pl",
    ogDescription:
      "Powtarzaj lektury przez krzyżówki, oś czasu i quizy oraz ćwicz wypracowanie (Akapit dnia) i pojęcia maturalne (Wyjaśnij) bez logowania.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "umiesie.pl – powtórki do matury z języka polskiego",
  },
  "/matura-matematyka/": {
    path: "/matura-matematyka/",
    title: "Matura matematyka 2027 – gry, zadania, CKE | umiesie.pl",
    description:
      "Matura z matematyki 2027 na umiesie.pl: 14 zadań otwartych z brudnopisem na rysik i sprawdzaniem AI, codzienne gry bez kalkulatora i arkusze.",
    canonical: `${SITE_URL}/matura-matematyka/`,
    ogTitle: "Matura matematyka 2027 – gry, zadania i CKE | umiesie.pl",
    ogDescription:
      "Codzienne wyzwania z matematyki, 14 zadań otwartych (P i R) z brudnopisem na rysik i sprawdzaniem AI oraz katalog arkuszy 2022–2026.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "umiesie.pl – matura z matematyki 2027, gry i arkusze CKE",
  },
  "/matura-angielski/": {
    path: "/matura-angielski/",
    title: "Matura angielski 2027 – 5 trybów i CKE | umiesie.pl",
    description:
      "Darmowe powtórki do matury z angielskiego 2027 na umiesie.pl: tłumaczenie fragmentów, przyimki, znajdź błąd, czasy i e-mail dnia bez logowania.",
    canonical: `${SITE_URL}/matura-angielski/`,
    ogTitle: "Matura angielski 2027 – codzienne ćwiczenia | umiesie.pl",
    ogDescription:
      "Pięć codziennych trybów do matury z języka angielskiego (B1/B1+): tłumaczenie fragmentów, przyimki, znajdź błąd, czasy i e-mail dnia.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "umiesie.pl – powtórki do matury z języka angielskiego",
  },
  "/egzamin-osmoklasisty/": {
    path: "/egzamin-osmoklasisty/",
    title: "Egzamin ósmoklasisty 2027 – zadania CKE | umiesie.pl",
    description:
      "Darmowe powtórki do E8 2027 na umiesie.pl: lektury klas IV–VIII, 16 zadań otwartych z matematyki na rysik + AI oraz angielski A2/A2+ bez konta.",
    canonical: `${SITE_URL}/egzamin-osmoklasisty/`,
    ogTitle: "Egzamin ósmoklasisty 2027 – powtórki CKE | umiesie.pl",
    ogDescription:
      "Osobna strefa dla 8. klasy na umiesie.pl: język polski, matematyka i angielski według oficjalnych wymagań CKE na egzamin w 2027 roku.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "umiesie.pl – powtórki do egzaminu ósmoklasisty 2027",
  },
  "/egzamin-osmoklasisty/polski/": {
    path: "/egzamin-osmoklasisty/polski/",
    title: "E8 polski 2027 – lektury, plansze A4 i CKE | umiesie.pl",
    description:
      "Powtórki do egzaminu ósmoklasisty 2027 z polskiego: lektury klas IV–VIII, 49 zadań CKE, oś czasu, formy wypowiedzi A4 i ortografia RJP 2026–2030.",
    canonical: `${SITE_URL}/egzamin-osmoklasisty/polski/`,
    ogTitle: "E8 polski 2027 – lektury, plansze A4 i CKE | umiesie.pl",
    ogDescription:
      "Kompletny dział dla 8. klasy i nauczycieli: opracowania lektur E8, 3 plansze A4 do druku, 49 zadań ABCD CKE i zasady ortografii RJP 2026–2030.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "Egzamin ósmoklasisty 2027 – język polski w umiesie.pl",
  },
  "/egzamin-osmoklasisty/matematyka/": {
    path: "/egzamin-osmoklasisty/matematyka/",
    title: "E8 matematyka 2027 – brudnopis AI i CKE | umiesie.pl",
    description:
      "Egzamin ósmoklasisty 2027 z matematyki: 16 zadań otwartych z brudnopisem na rysik i oceną AI, 43 ABCD CKE, wzory bez kalkulatora i gry bez konta.",
    canonical: `${SITE_URL}/egzamin-osmoklasisty/matematyka/`,
    ogTitle: "E8 matematyka 2027 – brudnopis AI i CKE | umiesie.pl",
    ogDescription:
      "Powtórki dla 8. klasy z matematyki: 16 otwartych na rysik + AI według klucza CKE, 43 zadania ABCD, wzory i arkusze E8 2022–2026 bez reklam.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "Egzamin ósmoklasisty 2027 – matematyka w umiesie.pl",
  },
  "/egzamin-osmoklasisty/angielski/": {
    path: "/egzamin-osmoklasisty/angielski/",
    title: "E8 angielski 2027 – 5 trybów i 49 CKE | umiesie.pl",
    description:
      "Powtórki do egzaminu ósmoklasisty 2027 z angielskiego (A2/A2+): 5 codziennych trybów, e-mail 50–120 słów i 49 zadań CKE z wyjaśnieniami po polsku.",
    canonical: `${SITE_URL}/egzamin-osmoklasisty/angielski/`,
    ogTitle: "E8 angielski 2027 – 5 trybów i 49 CKE | umiesie.pl",
    ogDescription:
      "Tłumaczenie fragmentów, przyimki, znajdź błąd, czasy, e-mail E8 (50–120 słów) oraz Zbiór CKE 49 zadań A2/A2+ — bez konta i reklam.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "Egzamin ósmoklasisty 2027 – język angielski w umiesie.pl",
  },
  "/zmiany-ortografii-2026-2030-cke/": {
    path: "/zmiany-ortografii-2026-2030-cke/",
    title: "Zmiany ortografii 2026–2030 RJP i CKE | umiesie.pl",
    description:
      "Nowe zasady ortografii RJP od 2026 i okres przejściowy CKE 2026–2030 na maturze i E8: tabela stara vs nowa pisownia, zasada spójności i przykłady.",
    canonical: `${SITE_URL}/zmiany-ortografii-2026-2030-cke/`,
    ogTitle: "Zmiany ortografii 2026–2030 RJP i CKE | umiesie.pl",
    ogDescription:
      "Ściąga dla uczniów i nauczycieli: jak CKE ocenia nową ortografię na maturze 2027 i E8 w okresie przejściowym 2026–2030. Praktyczna tabela przykładów.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "Zmiany ortografii 2026–2030 RJP i okres przejściowy CKE – umiesie.pl",
  },
  "/polityka-prywatnosci/": {
    path: "/polityka-prywatnosci/",
    title: "Polityka prywatności i cookies | umiesie.pl",
    description:
      "Polityka prywatności i plików cookies umiesie.pl: brak wymogu konta, lokalne zapisy w przeglądarce, Google Analytics 4 z Consent Mode v2 i prawa RODO.",
    canonical: `${SITE_URL}/polityka-prywatnosci/`,
    ogTitle: "Polityka prywatności i cookies | umiesie.pl",
    ogDescription:
      "Jak umiesie.pl chroni prywatność uczniów i nauczycieli: opcjonalne konto, dane lokalne, GA4 z Consent Mode v2, brak reklam oraz kontakt w sprawie RODO.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "Polityka prywatności i cookies serwisu umiesie.pl",
  },
  "/regulamin/": {
    path: "/regulamin/",
    title: "Regulamin serwisu edukacyjnego | umiesie.pl",
    description:
      "Regulamin darmowego serwisu umiesie.pl: zasady korzystania z gier, zbiorów CKE, pojedynków 1v1, sprawdzania AI oraz praw autorskich dla uczniów i szkół.",
    canonical: `${SITE_URL}/regulamin/`,
    ogTitle: "Regulamin serwisu edukacyjnego | umiesie.pl",
    ogDescription:
      "Proste zasady korzystania z darmowej platformy powtórkowej umiesie.pl: brak opłat i reklam, rola ocen AI oraz zgłaszanie uwag do zadań.",
    ogImage: OG_IMAGE_URL,
    ogType: "website",
    ogLocale: DEFAULT_LOCALE,
    twitterCard: "summary_large_image",
    ogImageAlt: "Regulamin serwisu umiesie.pl",
  },
};

/**
 * Wspólna lista pytań i odpowiedzi (FAQ) w formacie GEO (konkretne encje i odpowiedź w 1. zdaniu),
 * wyświetlana na stronie głównej, /o-projekcie/ i /faq/ oraz osadzana 1:1 w schemacie JSON-LD FAQPage.
 */
export const FAQ_ITEMS = [
  {
    q: "Czy umiesie.pl wymaga konta lub e-maila?",
    a: "Nie, umiesie.pl nie wymaga zakładania konta ani podawania e-maila, aby rozwiązywać zadania, grać w codzienne tryby i wysyłać pojedynki 1v1. Opcjonalna, darmowa rejestracja służy wyłącznie do zapisu serii dni oraz pozycji w rankingu graczy.",
  },
  {
    q: "Czy na umiesie.pl są reklamy lub płatne pakiety?",
    a: "Nie, umiesie.pl jest w 100% darmowe i nie zawiera reklam, płatnych abonamentów ani paywalla. Wszystkie 289 zadań ze zbiorów CKE, gry, opracowania lektur, plansze A4 do druku i pojedynki 1v1 są otwarte od razu dla uczniów i nauczycieli.",
  },
  {
    q: "Dla jakich egzaminów jest umiesie.pl (egzamin ósmoklasisty E8, matura CKE)?",
    a: "umiesie.pl obejmuje dwa egzaminy państwowe w 2027 roku: egzamin ósmoklasisty (E8 2027) oraz maturę (Matura 2027, poziom podstawowy oraz wybrane zadania rozszerzone z matematyki). W obu działach dostępne są trzy przedmioty: język polski, matematyka i język angielski.",
  },
  {
    q: "Jak działa tryb pojedynków 1v1 przez link?",
    a: "Po wybraniu egzaminu i przedmiotu rozwiązujesz rundę 5, 10 lub 15 pytań ABCD z bazy CKE i dostajesz krótki link z ziarnem losowania. Znajomy otwiera link bez logowania, otrzymuje ten sam zestaw zadań i kolejność odpowiedzi oraz ściga się z Twoim wynikiem i czasem.",
  },
  {
    q: "Jak umiesie.pl porównuje się do płatnych kursów i aplikacji z limitem graczy?",
    a: "W przeciwieństwie do płatnych kursów oraz platform quizowych ograniczających liczbę uczestników lub trybów w wersji darmowej, umiesie.pl daje pełny dostęp bez limitu graczy, subskrypcji i kont. Z trybów można korzystać samodzielnie na telefonie, w parach przez link 1v1 albo wspólnie na tablicy interaktywnej w klasie.",
  },
  {
    q: "Kto tworzy zadania i skąd pewność zgodności z podstawą programową 2027?",
    a: "Zadania w umiesie.pl są opracowywane i weryfikowane redakcyjnie według wymagań CKE (Formuła 2023 dla Matury 2027 oraz informatory E8 na 2027 rok, z uwzględnieniem zmian ortografii RJP 2026–2030), bez automatycznego generowania przypadkowych treści. Każde z 259 zadań ABCD i 30 otwartych z matematyki ma podane źródło CKE, wskazówkę oraz wyjaśnienie.",
  },
  {
    q: "Czy można rozwiązywać zadania otwarte rysikiem na iPadzie lub tablecie?",
    a: "Tak, pod 30 zadaniami otwartymi z matematyki (14 Matura i 16 E8) w Zbiorze CKE działa cyfrowa kartka w kratkę obsługująca Apple Pencil, rysiki, tablety graficzne i mysz. Rozwiązanie można zapisać i sprawdzić automatycznie przez AI według klucza punktowania CKE.",
  },
  {
    q: "Czy można używać umiesie.pl jako aplikacji na telefon lub na tablicy interaktywnej?",
    a: "Tak, umiesie.pl działa w przeglądarce bez instalacji na komputerze, tablecie i tablicy interaktywnej oraz jako aplikacja PWA na Androida i iOS (przycisk „Dodaj na pulpit”). Zapisane zasoby wspierają podstawowy tryb offline.",
  },
];

const SUBJECT_NAMES = {
  polski: "Język polski",
  matematyka: "Matematyka",
  angielski: "Język angielski",
};

const TAB_NAMES = {
  game: "Krzyżówka z lektur",
  hangman: "Wisielec lektur",
  wordle: "Hasło dnia",
  quote: "Kto to powiedział?",
  timeline: "Oś czasu lektur",
  essay: "Akapit dnia",
  concept: "Wyjaśnij pojęcie",
  "col-mat-pl": "Zbiór zadań CKE",
  "math-error": "Znajdź błąd",
  "math-daily": "Zadanie dnia",
  "math-estimate": "Szacowanie",
  "math-solutions": "Ile rozwiązań?",
  math: "Matematyka na czas",
  exams: "Arkusze CKE",
  "col-mat-ma": "Zbiór CKE + brudnopis AI",
  "en-translate": "Tłumaczenie fragmentów",
  "en-prep": "Przyimki",
  "en-error": "Znajdź błąd (ANG)",
  "en-tenses": "Czasy gramatyczne",
  "en-email": "E-mail dnia",
  "col-mat-en": "Zbiór CKE (ANG)",
  "e8-pl-hangman": "Wisielec lektur E8",
  "e8-pl-wordle": "Hasło dnia E8",
  "e8-pl-quote": "Cytaty E8",
  "e8-pl-timeline": "Oś czasu lektur E8",
  "e8-pl-study": "Pojęcie i tekst E8",
  "col-e8-pl": "Zbiór CKE (E8 Polski)",
  "e8-math-error": "Znajdź błąd E8",
  "e8-math-daily": "Zadanie dnia E8",
  "e8-math-estimate": "Szacowanie E8",
  "e8-math-speed": "Matematyka na czas E8",
  "e8-info": "Wzory i daty CKE",
  "col-e8-ma": "Zbiór CKE + brudnopis AI",
  "e8-en-translate": "Tłumaczenie E8",
  "e8-en-prep": "Przyimki E8",
  "e8-en-error": "Znajdź błąd E8 (ANG)",
  "e8-en-tenses": "Czasy E8",
  "e8-en-email": "E-mail E8",
  "col-e8-en": "Zbiór CKE (E8 ANG)",
  duel: "Pojedynek 1v1",
  ranking: "Ranking graczy",
};

/** Przycina napis do maks. `maxLen` znaków na granicy wyrazu. */
export function truncateMeta(text, maxLen) {
  const s = String(text || "").replace(/\s+/g, " ").trim();
  if (s.length <= maxLen) return s;
  const sliced = s.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > maxLen * 0.5 ? sliced.slice(0, lastSpace) : sliced).trimEnd() + "…";
}

/** Zwraca wpis SEO dla statycznej ścieżki (domyślnie strona główna). */
export function getSeoForRoute(pathname = "/") {
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return SEO_ROUTES[normalized] || SEO_ROUTES["/"];
}

/**
 * Zwraca metadane dla linku pojedynku 1v1 (`?duel=...` lub `/pojedynek/`).
 * Działa dla botów Discorda, Messengera, WhatsAppa, Facebooka i X bez JS.
 * @param {{
 *   duelData?: { nick: string, categoryId: string, score: number, count: number, totalTimeMs: number } | null,
 *   categoryLabel?: string,
 *   requestUrl?: string
 * }} [opts]
 * @returns {SeoEntry}
 */
export function getDuelPreviewSeo(opts = {}) {
  const base = SEO_ROUTES["/pojedynek/"];
  const d = opts.duelData || null;
  const catLabel = opts.categoryLabel || d?.categoryId || "";
  const canonical = base.canonical;

  if (!d) {
    return {
      ...base,
      title: "Wyzwanie 1v1 na umiesie.pl – pobijesz wynik?",
      ogTitle: "Wyzwanie 1v1 na umiesie.pl — pobijesz wynik bez logowania?",
      description:
        "Znajomy rzucił Ci wyzwanie 1v1 z pytań maturalnych lub E8. Zagraj na tym samym zestawie zadań i pobij jego wynik oraz czas bez zakładania konta.",
      ogDescription:
        "Wyzwanie z przerwy 1v1: dokładnie te same pytania, stoper na żywo i zero logowania. Sprawdź, czy pobijesz wynik rywala!",
      canonical,
    };
  }

  const sec = (Math.max(0, Number(d.totalTimeMs) || 0) / 1000).toFixed(1).replace(".", ",") + "s";
  return {
    ...base,
    title: truncateMeta(`Pojedynek 1v1: ${d.nick} (${catLabel}) | umiesie.pl`, 60),
    ogTitle: "Wyzwanie 1v1 na umiesie.pl — pobijesz wynik bez logowania?",
    description: truncateMeta(
      `${d.nick} zdobył(a) ${d.score}/${d.count} w ${sec} (${catLabel}). Otwórz link i zagraj na dokładnie tych samych pytaniach bez zakładania konta.`,
      155,
    ),
    ogDescription: truncateMeta(
      `${d.nick} rzuca wyzwanie w dziale ${catLabel}: wynik ${d.score}/${d.count} w ${sec}. Kliknij i pobij ten wynik bez logowania!`,
      155,
    ),
    canonical,
  };
}

/**
 * Zwraca metadane dla bieżącego widoku aplikacji SPA (`app.js` oraz opcjonalnie SSR).
 * Kanoniczny adres pozostaje spójny dla głównej aplikacji (`/` lub `/pojedynek/`).
 */
export function getSeoForAppState({ exam = "matura", subject = "polski", tab = "game", duelData = null, categoryLabel = "" } = {}) {
  if (duelData) {
    return getDuelPreviewSeo({ duelData, categoryLabel });
  }
  if (tab === "duel") {
    return {
      ...SEO_ROUTES["/pojedynek/"],
      title: truncateMeta(
        `Pojedynek 1v1 (${exam === "e8" ? "E8" : "Matura"} · ${SUBJECT_NAMES[subject] || "Quiz"}) | umiesie.pl`,
        60,
      ),
    };
  }
  if (tab === "game" && exam === "matura" && subject === "polski") {
    return SEO_ROUTES["/"];
  }
  const examLabel = exam === "e8" ? "E8 2027" : "Matura 2027";
  const subjLabel = SUBJECT_NAMES[subject] || "Powtórki";
  const tabLabel = TAB_NAMES[tab] || "Ćwiczenia";
  const title = truncateMeta(`${tabLabel} – ${examLabel} ${subjLabel} | umiesie.pl`, 60);
  const description = truncateMeta(
    `${tabLabel} (${examLabel}, ${subjLabel}) na umiesie.pl. Darmowe powtórki zgodne z wymaganiami CKE bez logowania, reklam i paywalla.`,
    155,
  );
  return {
    ...SEO_ROUTES["/"],
    title,
    description,
    ogTitle: title,
    ogDescription: description,
  };
}

/** Escapuje wartość do atrybutu HTML. */
export function escapeHtmlAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Podmienia tagi `<title>`, `<meta name="description">`, `og:*`, `twitter:*` i `canonical`
 * w gotowym dokumencie HTML (używane przez server.js oraz endpoint podglądu wyzwań).
 * @param {string} html
 * @param {SeoEntry} seo
 * @param {string} [ogUrlOverride]
 */
export function injectSeoIntoHtml(html, seo, ogUrlOverride = "") {
  const titleEsc = escapeHtmlAttr(seo.title).replace(/&quot;/g, '"');
  const descEsc = escapeHtmlAttr(seo.description);
  const ogTitleEsc = escapeHtmlAttr(seo.ogTitle || seo.title);
  const ogDescEsc = escapeHtmlAttr(seo.ogDescription || seo.description);
  const canonicalEsc = escapeHtmlAttr(seo.canonical);
  const ogUrlEsc = escapeHtmlAttr(ogUrlOverride || seo.canonical);
  const ogImageEsc = escapeHtmlAttr(seo.ogImage || OG_IMAGE_URL);
  const ogAltEsc = escapeHtmlAttr(seo.ogImageAlt || seo.ogTitle || seo.title);

  return html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleEsc}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${descEsc}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${canonicalEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${ogTitleEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${ogDescEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${ogUrlEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${ogImageEsc}" />`,
    )
    .replace(
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:alt" content="${ogAltEsc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${ogTitleEsc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${ogDescEsc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${ogImageEsc}" />`,
    );
}

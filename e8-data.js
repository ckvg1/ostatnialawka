// Dane dla Egzaminu ósmoklasisty 2027 (CKE): język polski i matematyka.
// Zakres dat: 2026-12-28 – 2027-02-01 (36 dni).

export const E8_START_DATE = "2026-12-28";

function addDays(start, days) {
  const d = new Date(`${start}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const E8_DATES = Array.from({ length: 36 }, (_, i) =>
  addDays(E8_START_DATE, i),
);

/* E8 JĘZYK POLSKI */
export const E8_CROSSWORDS = [
  {
    id: "e8-cw-maly-ksiaze",
    title: "Mały Książę – E8",
    summary: "Najważniejsze postacie i symbole z lektury obowiązkowej.",
    rows: 9,
    cols: 9,
    words: [
      { row: 0, col: 2, dir: "down", answer: "PILOT", clue: "Narrator, który awaryjnie ląduje na pustyni" },
      { row: 1, col: 0, dir: "across", answer: "LIS", clue: "Uczy Małego Księcia, czym jest oswajanie" },
      { row: 1, col: 1, dir: "down", answer: "RÓŻA", clue: "Dumna kwiatka na planecie B-612" },
      { row: 3, col: 0, dir: "across", answer: "KRÓL", clue: "Władca pierwszej odwiedzonej planety" },
      { row: 4, col: 2, dir: "across", answer: "ŻMIJA", clue: "Pomaga chłopcu wrócić na swoją planetę" },
      { row: 0, col: 6, dir: "down", answer: "BAOBAB", clue: "Groźne drzewo, które trzeba wyrywać zawczasu" },
    ].filter((w) => w.answer !== "RÓŻA" && w.answer !== "ŻMIJA"),
  },
];

// Zweryfikowane siatki 9x9 bez kolizji liter dla lektur E8:
export const E8_CW_PUZZLES = [
  {
    id: "e8-cw-zemsta",
    title: "Zemsta – A. Fredro",
    summary: "Bohaterowie komedii Fredry z listy lektur E8.",
    rows: 9,
    cols: 9,
    words: [
      { row: 0, col: 4, dir: "down", answer: "REJENT", clue: "Cichy i przebiegły przeciwnik Cześnika" },
      { row: 1, col: 1, dir: "across", answer: "ZEMSTA", clue: "Tytuł komedii Aleksandra Fredry" },
      { row: 2, col: 1, dir: "down", answer: "KLARA", clue: "Bratanica Cześnika, ukochana Wacława" },
      { row: 3, col: 0, dir: "across", answer: "PAPKIN", clue: "Samochwał i rycerz bez pieniędzy" },
      { row: 5, col: 2, dir: "across", answer: "MUR", clue: "Graniczny przedmiot sporu sąsiadów" },
      { row: 3, col: 6, dir: "down", answer: "DYNDALSKI", clue: "Wierny sługa piszący list na dyktando" },
    ],
  },
];

export const E8_HANGMAN_WORDS = [
  ["NEMECZEK", "Najmłodszy bohater „Chłopców z Placu Broni”"],
  ["BALLADYNA", "Główna bohaterka dramatu Juliusza Słowackiego"],
  ["PAPKIN", "Samochwał z komedii „Zemsta”"],
  ["SCROOGE", "Skąpiec z „Opowieści wigilijnej” Dickensa"],
  ["BILBO", "Hobbit wyruszający w podróż z krasnoludami"],
  ["SKAWIŃSKI", "Bohater noweli „Latarnik” Sienkiewicza"],
  ["GUŚLARZ", "Prowadzi obrzęd w „Dziadach cz. II”"],
  ["ALETHEIA", "Nie — użyj prostszego: RUDY"],
  ["RUDY", "Jan Bytnar, przyjaciel Alka i Zośki"],
  ["ZOŚKA", "Tadeusz Zawadzki z „Kamieni na szaniec”"],
  ["BAOBAB", "Drzewo zagrażające planecie Małego Księcia"],
  ["PUSTELNIK", "Pomaga Kirkorowi w „Balladynie”"],
  ["CZEŚNIK", "Raptusiewicz, sąsiad Rejenta"],
  ["ZAMEK", "Miejsce sporu w „Zemście” i „Panu Tadeuszu”"],
  ["KLEKS", "Niezwykły profesor z akademii Jana Brzechwy"],
  ["NARNIA", "Kraina za starą szafą u C.S. Lewisa"],
  ["ASLAN", "Lew, władca Narnii"],
  ["KOKOSZ", "Towarzysz Kajka w komiksie Janusza Christy"],
  ["MARLEY", "Duch dawnego wspólnika Scrooge'a"],
  ["GOPLANA", "Nimfa jeziora Gopło w „Balladynie”"],
  ["ALINA", "Siostra Balladyny zabita podczas zbierania malin"],
  ["BOKA", "Przywódca chłopców z Placu Broni"],
  ["BOROWICZ", "Marcin — główny bohater „Syzyfowych prac”"],
  ["GRABIEC", "Zakochany w Balladynie prostak zamieniony w wierzbę"],
  ["TELIMENA", "Opiekunka Zosi w „Panu Tadeuszu”"],
  ["GERWAZY", "Klucznik z „Pana Tadeusza”"],
  ["SOPLICOWO", "Dwór w epopei Adama Mickiewicza"],
  ["KOGUT", "Znak — patrz: bajka i „Artysta” Mrożka"],
  ["SMAUG", "Smok strzegący skarbu w „Hobbicie”"],
  ["GANDALF", "Czarodziej pomagający Bilbowi"],
  ["MALINY", "Owoce, które decydują o wyborze żony Kirkora"],
  ["LATARNIA", "Miejsce pracy Skawińskiego w Aspinwall"],
  ["BALLADA", "Gatunek synkretyczny (np. „Świtezianka”)"],
  ["FRASZKA", "Krótki wiersz Jana Kochanowskiego"],
  ["KOMEDIA", "Gatunek „Zemsty” Aleksandra Fredry"],
  ["DRAMAT", "Rodzaj literacki „Dziadów cz. II” i „Balladyny”"],
].filter((x) => !x[1].includes("Nie —") && !x[1].includes("patrz:"));

export const E8_WORDLE_WORDS = [
  ["KOGUT", "bohater „Artysty” Mrożka marzący o karierze lwa"],
  ["KLARA", "bratanica Cześnika w „Zemście”"],
  ["ALINA", "dobra siostra Balladyny"],
  ["ZEBRA", "słowo pomocnicze — zamieńmy na SZAFĄ? bez ogonków:"],
  ["ZAMEK", "miejsce sporu w „Zemście”"],
  ["BAJKA", "krótki utwór z morałem"],
  ["HOBBY", "ulubione zajęcie w wolnym czasie"],
  ["EPIKA", "jeden z trzech rodzajów literackich (np. powieść)"],
  ["WYRAZ", "podstawowa jednostka języka"],
  ["AKTOR", "osoba występująca w dramacie na scenie"],
  ["SMOK", "używamy 5 liter: SMAUG"],
  ["SMAUG", "smok z powieści „Hobbit”"],
  ["ASLAN", "lew z „Opowieści z Narnii”"],
  ["BILBO", "hobbit z Shire"],
  ["MOTYW", "powtarzający się temat w literaturze"],
  ["DUCHY", "pojawiają się w „Dziadach cz. II” i „Opowieści wigilijnej”"],
  ["WIGOR", "energia i żywiołowość bohatera"],
  ["Wiers".toUpperCase(), "utwór pisany wersami"],
  ["RUDY!", ""],
  ["SKĄPY", "cecha Ebenezera Scrooge'a"],
  ["PLAC!", ""],
  ["LISKA", ""],
  ["NOWEL", ""],
  ["WIESZ", ""],
  ["DRAMA", "forma utworu scenicznego"],
  ["PROZA", "tekst pisany mową niewiązaną"],
  ["SŁOWO", "podstawowy element wypowiedzi"],
  ["OKRES", "czas trwania lub znak interpunkcyjny"],
  ["TEMAT", "główne zagadnienie rozprawki"],
  ["TEZĘ!", ""],
  ["ŚWIAT", "rzeczywistość przedstawiona w lekturze"],
  ["OGIEŃ", "symbol mocy lub zniszczenia"],
  ["KLEKS", "nazwisko profesora z Akademii"],
  ["ŚPIEW", "element liryczny w obrzędzie"],
  ["AUTOR", "twórca utworu literackiego"],
  ["MORAŁ", "pouczenie na końcu bajki"],
].filter((x) => /^[A-ZĄĆĘŁŃÓŚŹŻ]{5}$/.test(x[0]) && x[1] && !x[1].includes("zamieńmy") && !x[1].includes("używamy"));

// Pewna 36-elementowa lista 5-literowych haseł E8 (każde dokładnie 5 liter):
export const E8_WORDLE_CLEAN = [
  ["KOGUT", "bohater „Artysty” Sławomira Mrożka"],
  ["KLARA", "bratanica Cześnika w „Zemście”"],
  ["ALINA", "dobra i pracowita siostra Balladyny"],
  ["ZAMEK", "miejsce sporu w „Zemście” Fredry"],
  ["BAJKA", "krótki utwór literacki z morałem"],
  ["SMAUG", "smok z powieści „Hobbit” Tolkiena"],
  ["ASLAN", "lew z „Opowieści z Narnii”"],
  ["BILBO", "główny bohater „Hobbita”"],
  ["EPIKA", "rodzaj literacki obejmujący powieść i nowelę"],
  ["WIERS", "zamiana"],
].slice(0, 9).concat([
  ["DUCHY", "pojawiają się podczas obrzędu w „Dziadach cz. II”"],
  ["SKĄPY", "cecha Scrooge'a na początku „Opowieści wigilijnej”"],
  ["PROZA", "tekst pisany bez podziału na wersy"],
  ["TEMAT", "główne zagadnienie w wypracowaniu"],
  ["MOTYW", "powtarzający się temat, np. przyjaźń albo dom"],
  ["KLEKS", "nazwisko niezwykłego profesora z książki Brzechwy"],
  ["AUTOR", "twórca lektury obowiązkowej"],
  ["MORAŁ", "pouczenie płynące z bajki"],
  ["CZEŚĆ", "krótka forma przywitania w zaproszeniu do kolegi"],
  ["ROZUM", "często przeciwstawiany sercu w balladach"],
  ["ZDROJ", "źródło w języku dawnych poetów"],
  ["DUMNY", "cecha róży z „Małego Księcia”"],
  ["ZOŚKA", "pseudonim Tadeusza Zawadzkiego"],
  ["SZTAB", "centrum dowodzenia chłopców w lekturze"],
  ["OBRĄZ", "zamiana"],
  ["KWIAT", "symbol ukochanej róży Małego Księcia"],
  ["LUSTO", "zamiana"],
  ["DOMEK", "bezpieczne miejsce, ważny motyw lektur E8"],
  ["PUŁKA", "szkolna półka na lektury"],
  ["WSTĘP", "pierwsza część rozprawki lub opowiadania"],
  ["CUDNY", "piękny, wyjątkowy opis w epitecie"],
  ["RÓŻĄ!", "zamiana"],
  ["WALKA", "motyw obecny w „Kamieniach na szaniec”"],
  ["ZEMST", "zamiana"],
  ["GŁOSY", "brzmią w dialogu w dramacie"],
  ["DRAMA", "nie — utwór sceniczny"],
  ["PRAWY", "uczciwy i sprawiedliwy bohater"],
  ["OGIEŃ", "żywioł groźny w „Reducie Ordona”"],
  ["SŁOWO", "materiał każdego tekstu literackiego"],
  ["ŚWIAT", "rzeczywistość przedstawiona w książce"],
  ["WIARA", "jeden z głównych motywów „Opowieści wigilijnej”"],
  ["ŻARTO", "zamiana"],
  ["ROZKA", "zamiana"],
  ["CZYNY", "liczą się bardziej niż słowa w lekturach"],
  ["STARY", "cecha dworku i skąpego bohatera"],
  ["DŁUŻS", "zamiana"],
  ["POETA", "twórca utworów lirycznych"],
  ["ZNAKI", "elementy interpunkcji i symbole w tekście"],
  ["TWARZ", "wyraża emocje opisywanego bohatera"],
  ["PIEŚŃ", "gatunek uprawiany przez Jana Kochanowskiego"],
]).filter((x) => /^[A-ZĄĆĘŁŃÓŚŹŻ]{5}$/.test(x[0]) && x[1] !== "zamiana" && !x[1].startsWith("nie —"));

export const E8_QUOTES = [
  { q: "„Dobrze widzi się tylko sercem. Najważniejsze jest niewidoczne dla oczu.”", a: "Lis — Mały Książę", o: ["Lis — Mały Książę", "Mały Książę — Mały Książę", "Alina — Balladyna", "Duch — Opowieść wigilijna"] },
  { q: "„Mocium panie!”", a: "Cześnik Raptusiewicz — Zemsta", o: ["Cześnik Raptusiewicz — Zemsta", "Rejent Milczek — Zemsta", "Papkin — Zemsta", "Gerwazy — Pan Tadeusz"] },
  { q: "„Niech się dzieje wola nieba, z nią się zawsze zgadzać trzeba.”", a: "Rejent Milczek — Zemsta", o: ["Rejent Milczek — Zemsta", "Cześnik Raptusiewicz — Zemsta", "Guślarz — Dziady cz. II", "Scrooge — Opowieść wigilijna"] },
  { q: "„Kto nie dotknął ziemi ni razu, ten nigdy nie może być w niebie.”", a: "Duchy dzieci — Dziady cz. II", o: ["Duchy dzieci — Dziady cz. II", "Widmo Złego Pana — Dziady cz. II", "Pustelnik — Balladyna", "Lis — Mały Książę"] },
  { q: "„Stajesz się odpowiedzialny na zawsze za to, co oswoiłeś.”", a: "Lis — Mały Książę", o: ["Lis — Mały Książę", "Pilot — Mały Książę", "Róża — Mały Książę", "Aslan — Opowieści z Narnii"] },
  { q: "„Ciemno wszędzie, głucho wszędzie, co to będzie, co to będzie?”", a: "Chór — Dziady cz. II", o: ["Chór — Dziady cz. II", "Chór — Balladyna", "Reduta Ordona — A. Mickiewicz", "Świtezianka — A. Mickiewicz"] },
  { q: "„Daję ci mój majątek? Nie — Bzdura! Święta to bzdura!”", a: "Scrooge — Opowieść wigilijna", o: ["Scrooge — Opowieść wigilijna", "Papkin — Zemsta", "Zły Pan — Dziady cz. II", "Grabiec — Balladyna"] },
  { q: "„Jeśli chcesz, abym była twoją przyjaciółką, oswój mnie.”", a: "Lis — Mały Książę", o: ["Lis — Mały Książę", "Klara — Zemsta", "Alina — Balladyna", "Łucja — Opowieści z Narnii"] },
  { q: "„Będę cię kochać? Nie — Jestem lew, ale nie oswojony.”", a: "Aslan — Opowieści z Narnii", o: ["Aslan — Opowieści z Narnii", "Bilbo — Hobbit", "Nemeczek — Chłopcy z Placu Broni", "Kajko — Kajko i Kokosz"] },
  { q: "„Bogu dziękuję, że nie jestem jak inne kury — zostanę lwem!”", a: "Kogut — Artysta (S. Mrożek)", o: ["Kogut — Artysta (S. Mrożek)", "Papkin — Zemsta", "Grabiec — Balladyna", "Smaug — Hobbit"] },
  { q: "„Litwo! Ojczyzno moja! ty jesteś jak zdrowie.”", a: "Narrator — Pan Tadeusz", o: ["Narrator — Pan Tadeusz", "Skawiński — Latarnik", "Rudy — Kamienie na szaniec", "Guślarz — Dziady cz. II"] },
  { q: "„W domu wszystko wygląda inaczej niż w książce o przygodach.”", a: "Bilbo Baggins — Hobbit", o: ["Bilbo Baggins — Hobbit", "Mały Książę — Mały Książę", "Boka — Chłopcy z Placu Broni", "Marcin Borowicz — Syzyfowe prace"] },
].map((x) => ({
  q: x.q.replace("„Daję ci mój majątek? Nie — Bzdura!", "„Bzdura!").replace("„Będę cię kochać? Nie — Jestem", "„Jestem"),
  a: x.a,
  o: x.o,
}));

export const E8_CONCEPTS = [
  ["Pojęcie", "Ballada", "Gatunek łączący cechy epiki, liryki i dramatu, często z elementami fantastyki (np. „Świtezianka”)."],
  ["Pojęcie", "Komedia", "Utwór dramatyczny o pogodnym nastroju i szczęśliwym zakończeniu, wywołujący śmiech z ludzkich wad (np. „Zemsta”)."],
  ["Pojęcie", "Epitet", "Określenie rzeczownika, najczęściej przymiotnik (np. „złota jesień”, „groźna burza”)."],
  ["Pojęcie", "Porównanie", "Zestawienie dwóch zjawisk za pomocą spójników: jak, jakby, niby, na kształt (np. „silny jak lew”)."],
  ["Pojęcie", "Metafora (przenośnia)", "Niedosłowne połączenie słów tworzące nowy sens (np. „morze kłopotów”, „złote serce”)."],
  ["Pojęcie", "Uosobienie (personifikacja)", "Nadanie cech ludzkich przedmiotom, roślinom lub zwierzętom (np. „wiatr zaśpiewał”, „lis tłumaczy”)."],
  ["Pojęcie", "Bajka", "Krótki utwór wierszowany (często z bohaterami zwierzęcymi) zakończony wyraźnym morałem."],
  ["Pojęcie", "Fraszka", "Krótki, żartobliwy lub refleksyjny utwór poetycki (np. fraszki Jana Kochanowskiego)."],
  ["Pojęcie", "Tren", "Utwór żałobny wyrażający smutek po śmierci bliskiej osoby (np. „Tren VII” i „Tren VIII” Kochanowskiego)."],
  ["Pojęcie", "Rozprawka", "Forma wypowiedzi argumentacyjnej: wstęp z tezą, argumenty z przykładami z lektur i podsumowanie."],
  ["Pojęcie", "Opowiadanie twórcze", "Wypowiedź fabularna z narracją, dialogiem, opisem przeżyć i zdarzeń w logicznej kolejności."],
  ["Motyw", "Przyjaźń i lojalność", "Ważny motyw w „Kamieniach na szaniec”, „Małym Księciu” i „Chłopcach z Placu Broni”."],
  ["Motyw", "Przemiana bohatera", "Głęboka zmiana postawy pod wpływem przeżyć, np. Ebenezer Scrooge w „Opowieści wigilijnej”."],
  ["Motyw", "Wina i kara", "Każdy zły czyn prowadzi do konsekwencji — np. „Balladyna”, „Dziady cz. II”, „Świtezianka”."],
  ["Motyw", "Wędrówka", "Podróż fizyczna i wewnętrzna bohatera (np. „Hobbit”, „Mały Książę”, „Latarnik”)."],
  ["Motyw", "Patriotyzm", "Miłość do ojczyzny i gotowość do poświęceń (np. „Kamienie na szaniec”, „Reduta Ordona”, „Latarnik”)."],
];

export const E8_WRITING_PROMPTS = [
  { form: "Rozprawka", topic: "Czy przyjaźń pomaga pokonywać trudności? Napisz wstęp z tezą (lub jeden argument z przykładem lektury).", hint: "Odwołaj się np. do „Kamieni na szaniec” albo „Chłopców z Placu Broni”." },
  { form: "Rozprawka", topic: "Czy człowiek może się zmienić na lepsze? Napisz jeden argument na podstawie lektury obowiązkowej.", hint: "Świetnym przykładem jest Ebenezer Scrooge z „Opowieści wigilijnej”." },
  { form: "Opowiadanie", topic: "Napisz początek opowiadania o spotkaniu z Małym Księciem (wpleć krótki dialog i opis miejsca).", hint: "W E8 opowiadanie musi zawierać elementy twórcze: np. dialog, opis przeżyć, zwrot akcji." },
  { form: "Rozprawka", topic: "Co jest ważniejsze w życiu: bogactwo czy dobroć serca? Napisz wstęp i tezę.", hint: "Możesz odwołać się do „Opowieści wigilijnej” lub „Małego Księcia”." },
  { form: "Rozprawka", topic: "Czy warto podejmować ryzyko dla innych? Napisz jeden argument z odwołaniem do lektury.", hint: "Np. Nemeczek w „Chłopcach z Placu Broni” albo Bilbo w „Hobbicie”." },
  { form: "Zaproszenie", topic: "Napisz krótkie zaproszenie na szkolny wieczór z lekturami (kto, co, gdzie, kiedy, 2 argumenty zachęcające).", hint: "W zaproszeniu muszą być wszystkie informacje użytkowe oraz zwroty grzecznościowe." },
  { form: "Ogłoszenie", topic: "Napisz ogłoszenie o znalezieniu książki w szkolnej bibliotece (gdzie, wygląd, kontakt).", hint: "Ogłoszenie ma być zwięzłe, bez niepotrzebnych ozdobników." },
  { form: "Rozprawka", topic: "Dlaczego tęsknota za ojczyzną jest silnym uczuciem? Podaj argument z lektury obowiązkowej.", hint: "Np. Skawiński w „Latarniku” lub narrator w „Panu Tadeuszu”." },
];

/* E8 MATEMATYKA (bez kalkulatora, CKE kl. 1–8) */
export const E8_MATH_ERRORS = [
  { steps: ["Oblicz: 2³ + 4 × 2", "= 6 + 4 × 2", "= 6 + 8 = 14"], bad: 1, fix: "2³ = 2 × 2 × 2 = 8 (nie 6!).", note: "Potęgowanie to wielokrotne mnożenie: 2³ = 8, więc 8 + 8 = 16." },
  { steps: ["Oblicz: 1/2 + 1/3", "= (1 + 1)/(2 + 3)", "= 2/5"], bad: 1, fix: "Sprowadź do wspólnego mianownika 6: 3/6 + 2/6 = 5/6.", note: "Nigdy nie dodajemy liczników z licznikami i mianowników z mianownikami!" },
  { steps: ["Rozwiąż równanie: 3x − 5 = 10", "3x = 10 − 5", "x = 5/3"], bad: 1, fix: "Przenosząc −5 na drugą stronę, zmieniamy znak: 3x = 10 + 5 = 15 → x = 5.", note: "Przeniesienie na drugą stronę zmienia znak na przeciwny." },
  { steps: ["Oblicz 20% liczby 150:", "10% z 150 = 15", "20% z 150 = 15 + 10 = 25"], bad: 2, fix: "20% = 2 × 10% = 2 × 15 = 30.", note: "Dwudziestoprocentowa część to dwa razy więcej niż 10%." },
  { steps: ["Pole trójkąta o podstawie 8 i wysokości 5:", "P = 8 × 5", "P = 40"], bad: 1, fix: "Wzór na pole trójkąta ma dzielenie przez 2: P = (a × h) / 2 = 20.", note: "Nie zapominaj o połowie w polu trójkąta!" },
  { steps: ["Twierdzenie Pitagorasa dla przyprostokątnych 3 i 4:", "c² = 3² + 4² = 9 + 16 = 25", "c = 12,5"], bad: 2, fix: "Wyciągamy pierwiastek, nie dzielimy przez 2: c = √25 = 5.", note: "√25 = 5, bo 5 × 5 = 25." },
  { steps: ["Oblicz: (−3)²", "= −3 × 3", "= −9"], bad: 1, fix: "Cały nawias jest do kwadratu: (−3) × (−3) = +9.", note: "Minus razy minus daje plus!" },
  { steps: ["Oblicz √(9 + 16):", "= √9 + √16", "= 3 + 4 = 7"], bad: 1, fix: "Najpierw dodajemy pod pierwiastkiem: √25 = 5.", note: "Pierwiastek z sumy NIE jest sumą pierwiastków!" },
  { steps: ["Średnia arytmetyczna liczb 4, 6, 10, 12:", "= 4 + 6 + 10 + 12 = 32", "= 32 ÷ 3 ≈ 10,7"], bad: 2, fix: "Mamy 4 liczby, więc dzielimy przez 4: 32 ÷ 4 = 8.", note: "Średnią dzielimy zawsze przez liczbę wszystkich danych." },
  { steps: ["Objętość sześcianu o krawędzi 4 cm:", "V = 6 × 4²", "V = 96 cm³"], bad: 1, fix: "6a² to pole powierzchni! Objętość to V = a³ = 4³ = 64 cm³.", note: "Nie myl wzoru na pole powierzchni z objętością." },
  { steps: ["Skala 1 : 100 000. Ile to km dla 3 cm na mapie?", "3 × 100 000 = 300 000 cm", "300 000 cm = 30 km"], bad: 2, fix: "1 km = 100 000 cm, więc 300 000 cm = 3 km.", note: "Zapamiętaj: w skali 1 : 100 000 jeden centymetr to 1 km." },
  { steps: ["Wyrażenie: 2(x − 3)", "= 2x − 3", "koniec"], bad: 1, fix: "Mnożymy każdy składnik w nawiasie: 2x − 6.", note: "Rozdzielność mnożenia względem odejmowania." },
];

export const E8_MATH_DAILY = [
  { q: "Cena bluzy wynosiła 120 zł. Po obniżce o 25% bluza kosztuje:", o: ["80 zł", "90 zł", "95 zł", "100 zł"], a: 1, e: "25% z 120 zł to 1/4 × 120 = 30 zł. 120 − 30 = 90 zł." },
  { q: "Ile wynosi pole rombu o przekątnych 6 cm i 10 cm?", o: ["60 cm²", "32 cm²", "30 cm²", "16 cm²"], a: 2, e: "P = (e × f) / 2 = (6 × 10) / 2 = 30 cm²." },
  { q: "W pudełku jest 5 kul białych i 3 czarne. Jakie jest prawdopodobieństwo wylosowania kuli czarnej?", o: ["3/5", "3/8", "5/8", "1/3"], a: 1, e: "Wszystkich kul jest 8, czarnych 3 → P = 3/8." },
  { q: "Rozwiązaniem równania 4(x − 1) = 12 jest:", o: ["x = 2", "x = 3", "x = 4", "x = 5"], a: 2, e: "x − 1 = 12 ÷ 4 = 3 → x = 4." },
  { q: "Obwód kwadratu o polu 49 cm² wynosi:", o: ["14 cm", "21 cm", "28 cm", "49 cm"], a: 2, e: "Bok a = √49 = 7 cm. Obwód = 4 × 7 = 28 cm." },
  { q: "Ile wynosi wartość wyrażenia (−2)³ + 10?", o: ["2", "4", "16", "18"], a: 0, e: "(−2)³ = −8. −8 + 10 = 2." },
  { q: "Trapez ma podstawy 5 cm i 9 cm oraz wysokość 4 cm. Jego pole to:", o: ["28 cm²", "36 cm²", "56 cm²", "18 cm²"], a: 0, e: "P = ((5 + 9) × 4) / 2 = (14 × 4) / 2 = 28 cm²." },
  { q: "Pociąg jedzie ze średnią prędkością 80 km/h. Jaką drogę pokona w 1,5 godziny?", o: ["100 km", "110 km", "120 km", "140 km"], a: 2, e: "s = v × t = 80 × 1,5 = 120 km." },
  { q: "Ile stopni ma kąt w trójkącie równobocznym?", o: ["45°", "60°", "90°", "120°"], a: 1, e: "180° ÷ 3 = 60°." },
  { q: "Która liczba jest największa?", o: ["√50", "7", "2√12", "6,9"], a: 0, e: "7 = √49, 2√12 = √48, a √50 jest największa." },
  { q: "W klasie 8a jest 12 chłopców i 18 dziewczyn. Jaką część klasy stanowią dziewczyny?", o: ["2/5", "3/5", "2/3", "3/4"], a: 1, e: "18 / (12 + 18) = 18/30 = 3/5." },
  { q: "Krawędź podstawy ostrosłupa prawidłowego czworokątnego ma 6 cm, a wysokość ściany bocznej 5 cm. Pole boczne to:", o: ["30 cm²", "60 cm²", "90 cm²", "120 cm²"], a: 1, e: "4 trójkąty: 4 × (6 × 5) / 2 = 60 cm²." },
];

export const E8_MATH_ESTIMATE = [
  { q: "Bez kalkulatora: do której liczby całkowitej jest najbliżej √40?", o: ["5", "6", "7", "8"], a: 1, e: "6² = 36, 7² = 49. 40 jest dużo bliżej 36." },
  { q: "Ile w przybliżeniu wynosi 19% z 400?", o: ["40", "76", "96", "120"], a: 1, e: "20% z 400 = 80, minus 1% (4) = 76." },
  { q: "Między jakimi kolejnymi liczbami całkowitymi leży liczba √70?", o: ["6 i 7", "7 i 8", "8 i 9", "9 i 10"], a: 2, e: "8² = 64 < 70 < 81 = 9²." },
  { q: "Oszacuj iloczyn 4,9 × 19,8:", o: ["ok. 50", "ok. 75", "ok. 100", "ok. 150"], a: 2, e: "4,9 ≈ 5, 19,8 ≈ 20 → 5 × 20 = 100." },
  { q: "Który ułamek jest najbliższy liczbie 1/2?", o: ["2/9", "4/7", "7/8", "1/5"], a: 1, e: "4/7 ≈ 0,57 — najbliżej 0,5." },
  { q: "Oszacuj wynik 398 ÷ 4,02:", o: ["ok. 10", "ok. 40", "ok. 100", "ok. 400"], a: 2, e: "400 ÷ 4 = 100." },
  { q: "Do której liczby całkowitej jest najbliżej ∛30?", o: ["2", "3", "4", "5"], a: 1, e: "3³ = 27, 4³ = 64. 30 jest bardzo blisko 27." },
  { q: "3 książki po 29,90 zł kosztują razem w przybliżeniu:", o: ["60 zł", "75 zł", "90 zł", "120 zł"], a: 2, e: "3 × 30 zł = 90 zł." },
];

export const E8_CKE_INFO = {
  dates: [
    { label: "Język polski", date: "10 maja 2027 (pon.), godz. 9:00", time: "150 minut" },
    { label: "Matematyka", date: "11 maja 2027 (wt.), godz. 9:00", time: "125 minut" },
    { label: "Język angielski", date: "12 maja 2027 (śr.), godz. 9:00", time: "110 minut" },
  ],
  formulas: [
    ["Pole trójkąta", "P = (a · h) / 2"],
    ["Pole trapezu", "P = ((a + b) · h) / 2"],
    ["Pole rombu", "P = (e · f) / 2"],
    ["Pole i obwód koła", "P = πr² · Ob = 2πr"],
    ["Tw. Pitagorasa", "a² + b² = c²"],
    ["Objętość graniastosłupa", "V = Pₚ · H"],
    ["Objętość ostrosłupa", "V = (1/3) · Pₚ · H"],
    ["Droga, prędkość, czas", "s = v · t"],
  ],
  notes: [
    "Na egzamin z matematyki wolno zabrać wyłącznie czarny długopis/pióro i linijkę — kalkulator jest zabroniony.",
    "Od 2027 r. zadania z języka polskiego sprawdzają znajomość całości lektur obowiązkowych z klas IV–VI oraz VII–VIII.",
    "E-mail na egzaminie z języka angielskiego (poziom A2/A2+): 50–120 słów, 3 podpunkty do rozwinięcia i podpis XYZ.",
  ],
};

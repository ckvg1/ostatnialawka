// Trudniejsze zadania otwarte z matematyki (Matura i Egzamin ósmoklasisty E8)
// wraz z oficjalnym / wzorowanym na CKE schematem punktowania i rozwiązaniem krok po kroku.
// Ten moduł jest współdzielony między frontendem (wyświetlanie zadań) i backendem
// (serwerowa weryfikacja i ocenianie przez Gemini Vision — klient nigdy nie wysyła klucza).

export const MATH_OPEN_TASKS = [
  // --- MATURA 2027 (6 zadań otwartych) ---
  {
    id: "mat-open-1",
    exam: "matura",
    category: "Dowód algebraiczny",
    levelLabel: "Poziom podstawowy · 2 pkt",
    maxPoints: 2,
    points: 40,
    source: "CKE — Matura maj 2024 (poziom podstawowy, Formuła 2023), zad. 3",
    sourceUrl: "https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/arkusze/",
    question:
      "Wykaż, że dla każdej liczby naturalnej n ≥ 1 liczba n² + (n + 1)² + (n + 2)² przy dzieleniu przez 3 daje resztę 2.",
    hint: "Rozwiń oba nawiasy ze wzoru skróconego mnożenia, zredukuj wyrazy podobne i zapisz wynik w postaci 3 · k + 2.",
    finalAnswer: "n² + (n+1)² + (n+2)² = 3(n² + 2n + 1) + 2, czyli reszta z dzielenia przez 3 wynosi 2.",
    scoringCriteria: [
      "Poprawne zastosowanie wzorów skróconego mnożenia i redukcja do postaci 3n² + 6n + 5.",
      "Wyłączenie trójki: 3(n² + 2n + 1) + 2 (lub 3(n+1)² + 2) i jednoznaczny wniosek, że reszta wynosi 2.",
    ],
    solutionSteps: [
      "Korzystamy ze wzoru (a + b)² = a² + 2ab + b²: n² + (n² + 2n + 1) + (n² + 4n + 4).",
      "Redukujemy wyrazy podobne: 3n² + 6n + 5.",
      "Rozpisujemy 5 = 3 + 2 i wyłączamy 3 przed nawias: 3(n² + 2n + 1) + 2 = 3(n + 1)² + 2.",
      "Ponieważ n jest liczbą naturalną, (n + 1)² jest liczbą całkowitą, więc liczba ma postać 3k + 2 i daje resztę 2 przy dzieleniu przez 3.",
    ],
  },
  {
    id: "mat-open-2",
    exam: "matura",
    category: "Równania wielomianowe",
    levelLabel: "Poziom podstawowy · 3 pkt",
    maxPoints: 3,
    points: 50,
    source: "CKE — Matura maj 2024 (poziom podstawowy, Formuła 2023), zad. 9",
    sourceUrl: "https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/arkusze/",
    question:
      "Rozwiąż równanie: x³ − 2x² − 3x + 6 = 0. Zapisz pełne obliczenia i wszystkie rozwiązania rzeczywiste.",
    hint: "Pogrupuj wyrazy w dwie pary i wyłącz wspólny czynnik (x − 2) przed nawias. Pamiętaj o obu znakach pierwiastka!",
    finalAnswer: "x = 2, x = √3, x = −√3",
    scoringCriteria: [
      "Pogrupowanie wyrazów i zapisanie równania w postaci iloczynowej (x − 2)(x² − 3) = 0.",
      "Przyrównanie czynników do zera: x − 2 = 0 oraz x² − 3 = 0.",
      "Wyznaczenie wszystkich trzech poprawnych rozwiązań: x = 2, x = √3 oraz x = −√3.",
    ],
    solutionSteps: [
      "Grupujemy wyrazy: x²(x − 2) − 3(x − 2) = 0.",
      "Wyłączamy (x − 2) przed nawias: (x − 2)(x² − 3) = 0.",
      "Iloczyn jest równy 0 wtedy i tylko wtedy, gdy x − 2 = 0 lub x² − 3 = 0.",
      "Otrzymujemy x = 2 lub x² = 3, czyli x = √3 lub x = −√3.",
    ],
  },
  {
    id: "mat-open-3",
    exam: "matura",
    category: "Optymalizacja",
    levelLabel: "Poziom podstawowy · 4 pkt",
    maxPoints: 4,
    points: 60,
    source: "Zadanie typu CKE (na podstawie Informatora maturalnego — optymalizacja funkcją kwadratową)",
    sourceUrl: "https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/informatory/",
    question:
      "Ogrodnik ma 36 m siatki i chce ogrodzić prostokątny ogródek przylegający jednym bokiem do długiego muru (ten bok nie wymaga siatki). Wyznacz wymiary ogródka o największym możliwym polu oraz oblicz to największe pole.",
    hint: "Niech x będzie długością boku prostopadłego do muru, a y — równoległego. Ułóż równanie 2x + y = 36, zapisz P(x) i znajdź wierzchołek paraboli.",
    finalAnswer: "Wymiary: 9 m × 18 m, największe pole: 162 m².",
    scoringCriteria: [
      "Uzależnienie drugiego boku od pierwszego (y = 36 − 2x) i zapisanie wzoru funkcji pola P(x) = −2x² + 36x.",
      "Określenie dziedziny funkcji: x ∈ (0, 18).",
      "Wyznaczenie argumentu, dla którego P(x) osiąga maksimum: x_w = −b / (2a) = 9 (należy do dziedziny).",
      "Obliczenie obu wymiarów (9 m i 18 m) oraz maksymalnego pola 162 m².",
    ],
    solutionSteps: [
      "Oznaczamy boki prostopadłe do muru jako x, a bok równoległy jako y. Siatka obejmuje 2x + y = 36, więc y = 36 − 2x.",
      "Z warunków x > 0 i 36 − 2x > 0 otrzymujemy dziedzinę x ∈ (0, 18).",
      "Funkcja pola: P(x) = x(36 − 2x) = −2x² + 36x. Ramiona paraboli skierowane są w dół (a = −2 < 0), więc maksimum jest w wierzchołku.",
      "x_w = −36 / (2 · (−2)) = 9 ∈ (0, 18). Wtedy y = 36 − 2 · 9 = 18 m, a P(9) = 9 · 18 = 162 m².",
    ],
  },
  {
    id: "mat-open-4",
    exam: "matura",
    category: "Ciągi liczbowe",
    levelLabel: "Poziom podstawowy · 3 pkt",
    maxPoints: 3,
    points: 50,
    source: "Zadanie typu CKE (na podstawie Informatora maturalnego — ciągi arytmetyczne i geometryczne)",
    sourceUrl: "https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/informatory/",
    question:
      "Trzy liczby tworzą ciąg arytmetyczny, którego suma jest równa 18. Jeśli pierwszą liczbę zwiększymy o 1, drugą pozostawimy bez zmian, a trzecią zwiększymy o 2, to otrzymamy ciąg geometryczny. Wyznacz wszystkie takie trójki liczb.",
    hint: "Zapisz wyrazy jako (a − r, a, a + r). Z sumy od razu dostaniesz a = 6. Potem użyj zależności b² = a · c dla ciągu geometrycznego.",
    finalAnswer: "(2, 6, 10) oraz (11, 6, 1)",
    scoringCriteria: [
      "Wyznaczenie środkowego wyrazu ciągu arytmetycznego (a₂ = 6) i zapisanie wyrazów jako (6 − r, 6, 6 + r).",
      "Ułożenie równania ciągu geometrycznego 6² = (7 − r)(8 + r) i doprowadzenie do r² + r − 20 = 0.",
      "Rozwiązanie równania (r = 4 lub r = −5) i podanie obu trójek liczb: (2, 6, 10) oraz (11, 6, 1).",
    ],
    solutionSteps: [
      "Niech wyrazy ciągu arytmetycznego to 6 − r, 6, 6 + r (bo (a−r) + a + (a+r) = 3a = 18 ⇒ a = 6).",
      "Po zmianach dostajemy ciąg geometryczny: (7 − r, 6, 8 + r).",
      "Korzystamy z własności ciągu geometrycznego: 6² = (7 − r)(8 + r), czyli 36 = 56 − r − r².",
      "Stąd r² + r − 20 = 0 ⇒ (r + 5)(r − 4) = 0 ⇒ r = 4 lub r = −5.",
      "Dla r = 4 otrzymujemy (2, 6, 10) → po zmianie (3, 6, 12), q = 2. Dla r = −5 otrzymujemy (11, 6, 1) → po zmianie (12, 6, 3), q = 1/2.",
    ],
  },
  {
    id: "mat-open-5",
    exam: "matura",
    category: "Geometria analityczna",
    levelLabel: "Poziom podstawowy · 3 pkt",
    maxPoints: 3,
    points: 50,
    source: "Zadanie typu CKE (na podstawie Informatora maturalnego — geometria analityczna)",
    sourceUrl: "https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/informatory/",
    question:
      "Dane są punkty A = (−2, 1) oraz B = (4, 5). Wyznacz równanie kierunkowe prostej będącej symetralną odcinka AB oraz oblicz długość odcinka AB.",
    hint: "Symetralna przechodzi przez środek S odcinka AB i jest do niego prostopadła (iloczyn współczynników kierunkowych równa się −1).",
    finalAnswer: "Symetralna: y = −(3/2)x + 9/2 (lub y = −1,5x + 4,5); długość |AB| = 2√13.",
    scoringCriteria: [
      "Wyznaczenie środka S = (1, 3) oraz współczynnika kierunkowego prostej AB: a_AB = 2/3.",
      "Wyznaczenie współczynnika prostej prostopadłej a = −3/2 i obliczenie równania symetralnej y = −(3/2)x + 9/2.",
      "Poprawne obliczenie długości odcinka |AB| = √52 = 2√13.",
    ],
    solutionSteps: [
      "Środek odcinka AB: S = ((−2 + 4)/2, (1 + 5)/2) = (1, 3).",
      "Współczynnik kierunkowy prostej AB: a_AB = (5 − 1)/(4 − (−2)) = 4/6 = 2/3.",
      "Dla prostej prostopadłej: a · (2/3) = −1 ⇒ a = −3/2.",
      "Podstawiamy S(1, 3) do y = −(3/2)x + b: 3 = −3/2 + b ⇒ b = 9/2. Równanie: y = −(3/2)x + 9/2.",
      "Długość odcinka: |AB| = √((4 + 2)² + (5 − 1)²) = √(36 + 16) = √52 = 2√13.",
    ],
  },
  {
    id: "mat-open-6",
    exam: "matura",
    category: "Parametr i wzory Viète’a",
    levelLabel: "Poziom rozszerzony · 4 pkt",
    maxPoints: 4,
    points: 70,
    source: "Zadanie typu CKE (poziom rozszerzony — równania kwadratowe z parametrem)",
    sourceUrl: "https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/informatory/",
    question:
      "Wyznacz wszystkie wartości parametru m, dla których równanie x² − (m + 2)x + 2m + 1 = 0 ma dwa różne rozwiązania rzeczywiste x₁, x₂ spełniające warunek x₁² + x₂² = 10.",
    hint: "Najpierw zapisz warunek istnienia dwóch różnych pierwiastków (Δ > 0). Następnie rozpisz x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ ze wzorów Viète’a i sprawdź, które m spełniają warunek Δ > 0!",
    finalAnswer: "m = −2√2 (rozwiązanie m = 2√2 odrzucamy, bo nie spełnia Δ > 0).",
    scoringCriteria: [
      "Wyznaczenie warunku istnienia dwóch różnych rozwiązań: Δ = m² − 4m > 0, czyli m ∈ (−∞, 0) ∪ (4, +∞).",
      "Zapisanie wzorów Viète’a (x₁ + x₂ = m + 2, x₁x₂ = 2m + 1) i przekształcenie x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂.",
      "Ułożenie równania m² + 2 = 10 i wyznaczenie m = 2√2 lub m = −2√2.",
      "Sprawdzenie warunku Δ > 0 i odrzucenie m = 2√2; podanie końcowej odpowiedzi m = −2√2.",
    ],
    solutionSteps: [
      "Δ = (m + 2)² − 4(2m + 1) = m² + 4m + 4 − 8m − 4 = m² − 4m = m(m − 4).",
      "Dwa różne rozwiązania istnieją dla Δ > 0, czyli m ∈ (−∞, 0) ∪ (4, +∞).",
      "Ze wzorów Viète’a: x₁ + x₂ = m + 2 oraz x₁x₂ = 2m + 1.",
      "x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = (m + 2)² − 2(2m + 1) = m² + 4m + 4 − 4m − 2 = m² + 2.",
      "Rozwiązujemy m² + 2 = 10 ⇒ m² = 8 ⇒ m = 2√2 lub m = −2√2.",
      "Ponieważ 2√2 ≈ 2,83 ∈ (0, 4), nie spełnia Δ > 0 i je odrzucamy. Jedyną odpowiedzią jest m = −2√2.",
    ],
  },

  // --- EGZAMIN ÓSMOKLASISTY E8 (6 zadań otwartych) ---
  {
    id: "e8-open-1",
    exam: "e8",
    category: "Równania i ułamki",
    levelLabel: "E8 · 2 pkt",
    maxPoints: 2,
    points: 40,
    source: "CKE — Egzamin ósmoklasisty maj 2024, zad. 16",
    sourceUrl: "https://cke.gov.pl/egzamin-osmoklasisty/arkusze/",
    question:
      "Ela i Ania dostały w prezencie po jednym zestawie puzzli o takiej samej liczbie elementów. Ela ułożyła 2/5 swoich puzzli, a Ania 1/3 swoich. Dziewczynki ułożyły łącznie 440 elementów. Oblicz, z ilu elementów składa się jeden zestaw puzzli. Zapisz obliczenia.",
    hint: "Oznacz liczbę elementów jednego zestawu przez x i sprowadź ułamki 2/5 oraz 1/3 do wspólnego mianownika 15.",
    finalAnswer: "600 elementów",
    scoringCriteria: [
      "Ułożenie poprawnego równania: (2/5)x + (1/3)x = 440 (lub obliczenie łącznej części 11/15 całości).",
      "Poprawne rozwiązanie równania i podanie odpowiedzi: jeden zestaw składa się z 600 elementów.",
    ],
    solutionSteps: [
      "Oznaczamy przez x liczbę elementów w jednym zestawie puzzli.",
      "Układamy równanie: (2/5)x + (1/3)x = 440.",
      "Sprowadzamy do wspólnego mianownika 15: (6/15)x + (5/15)x = 440 ⇒ (11/15)x = 440.",
      "Obliczamy x = 440 · (15/11) = 40 · 15 = 600.",
    ],
  },
  {
    id: "e8-open-2",
    exam: "e8",
    category: "Stereometria",
    levelLabel: "E8 · 3 pkt",
    maxPoints: 3,
    points: 50,
    source: "Zadanie typu CKE (na podstawie Informatora E8 — objętość ostrosłupa i sześcian)",
    sourceUrl: "https://cke.gov.pl/egzamin-osmoklasisty/informatory/",
    question:
      "Z dwóch jednakowych klocków w kształcie sześcianu o krawędzi 10 cm zbudowano pierwszą wieżę (jeden klocek na drugim). Drugą wieżę zbudowano, stawiając ostrosłup prawidłowy czworokątny na jednym takim sześcianie. Krawędź podstawy ostrosłupa ma długość 9 cm, a jego objętość wynosi 324 cm³. Oblicz różnicę wysokości obu wież. Zapisz obliczenia.",
    hint: "Wyznacz wysokość ostrosłupa ze wzoru V = (1/3) · Pp · H. Potem porównaj wysokości obu wież.",
    finalAnswer: "2 cm",
    scoringCriteria: [
      "Obliczenie pola podstawy ostrosłupa (Pp = 81 cm²) i zapisanie równania 324 = (1/3) · 81 · H.",
      "Obliczenie wysokości ostrosłupa H = 12 cm.",
      "Wyznaczenie wysokości obu wież (20 cm i 22 cm) oraz różnicy 2 cm.",
    ],
    solutionSteps: [
      "Podstawa ostrosłupa jest kwadratem o boku 9 cm: Pp = 9 · 9 = 81 cm².",
      "Ze wzoru na objętość: 324 = (1/3) · 81 · H ⇒ 324 = 27H ⇒ H = 324 / 27 = 12 cm.",
      "Wysokość pierwszej wieży: 10 + 10 = 20 cm. Wysokość drugiej wieży: 10 + 12 = 22 cm.",
      "Różnica wysokości: 22 − 20 = 2 cm.",
    ],
  },
  {
    id: "e8-open-3",
    exam: "e8",
    category: "Procenty",
    levelLabel: "E8 · 3 pkt",
    maxPoints: 3,
    points: 50,
    source: "Zadanie typu CKE (na podstawie Informatora E8 — kolejne zmiany procentowe)",
    sourceUrl: "https://cke.gov.pl/egzamin-osmoklasisty/informatory/",
    question:
      "Cenę roweru wynoszącą 1200 zł obniżono najpierw o 15%, a po miesiącu nową cenę podwyższono o 10%. Oblicz cenę końcową roweru oraz określ, o ile procent cena końcowa jest niższa lub wyższa od ceny początkowej. Zapisz obliczenia.",
    hint: "Podwyżkę o 10% liczysz już od NOWEJ (obniżonej) ceny — to nie jest razem −5%!",
    finalAnswer: "Cena końcowa: 1122 zł; jest niższa od początkowej o 6,5%.",
    scoringCriteria: [
      "Obliczenie ceny po obniżce o 15%: 1200 · 0,85 = 1020 zł.",
      "Obliczenie ceny końcowej po podwyżce o 10%: 1020 · 1,10 = 1122 zł.",
      "Obliczenie różnicy procentowej względem ceny początkowej: (78 / 1200) · 100% = 6,5% niższa.",
    ],
    solutionSteps: [
      "Obniżka o 15%: 15% z 1200 zł = 180 zł ⇒ nowa cena 1200 − 180 = 1020 zł.",
      "Podwyżka o 10% od nowej ceny: 10% z 1020 zł = 102 zł ⇒ cena końcowa 1020 + 102 = 1122 zł.",
      "Różnica: 1200 − 1122 = 78 zł taniej.",
      "Różnica procentowa: (78 / 1200) · 100% = 6,5%. Cena końcowa jest o 6,5% niższa od początkowej.",
    ],
  },
  {
    id: "e8-open-4",
    exam: "e8",
    category: "Planimetria i Pitagoras",
    levelLabel: "E8 · 3 pkt",
    maxPoints: 3,
    points: 50,
    source: "Zadanie typu CKE (na podstawie Informatora E8 — trapez prostokątny)",
    sourceUrl: "https://cke.gov.pl/egzamin-osmoklasisty/informatory/",
    question:
      "Dany jest trapez prostokątny ABCD (AB ∥ CD, kąt przy wierzchołku A jest prosty). Krótsza podstawa CD = 9 cm, dłuższa podstawa AB = 17 cm, a ramię pochyłe BC = 10 cm. Oblicz wysokość, pole oraz obwód tego trapezu. Zapisz obliczenia.",
    hint: "Opuść wysokość z wierzchołka C na podstawę AB. Otrzymasz trójkąt prostokątny o przyprostokątnej 17 − 9 = 8 cm i przeciwprostokątnej 10 cm.",
    finalAnswer: "Wysokość: 6 cm, pole: 78 cm², obwód: 42 cm.",
    scoringCriteria: [
      "Wyznaczenie odcinka 17 − 9 = 8 cm i zastosowanie twierdzenia Pitagorasa do obliczenia wysokości h = 6 cm.",
      "Poprawne obliczenie pola trapezu P = ((17 + 9) · 6) / 2 = 78 cm².",
      "Poprawne obliczenie obwodu trapezu: 17 + 9 + 6 + 10 = 42 cm.",
    ],
    solutionSteps: [
      "Po opuszczeniu wysokości z C na AB dostajemy trójkąt prostokątny o przyprostokątnej 17 − 9 = 8 cm i przeciwprostokątnej 10 cm.",
      "Z twierdzenia Pitagorasa: h² + 8² = 10² ⇒ h² = 100 − 64 = 36 ⇒ h = 6 cm (bok AD = 6 cm).",
      "Pole trapezu: P = ((17 + 9) · 6) / 2 = (26 · 6) / 2 = 78 cm².",
      "Obwód: L = 17 + 9 + 6 + 10 = 42 cm.",
    ],
  },
  {
    id: "e8-open-5",
    exam: "e8",
    category: "Prędkość, droga, czas",
    levelLabel: "E8 · 3 pkt",
    maxPoints: 3,
    points: 50,
    source: "Zadanie typu CKE (na podstawie Informatora E8 — prędkość średnia na całej trasie)",
    sourceUrl: "https://cke.gov.pl/egzamin-osmoklasisty/informatory/",
    question:
      "Kolarz pokonał trasę z miasta A do miasta B o długości 48 km w czasie 3 godzin. W drodze powrotnej jechał ze średnią prędkością o 8 km/h większą niż w pierwszą stronę. Oblicz prędkość w drodze do B, czas powrotu oraz średnią prędkość kolarza na całej trasie tam i z powrotem. Zapisz obliczenia.",
    hint: "Średnia prędkość na całej trasie to całkowita droga podzielona przez całkowity czas — nie średnia arytmetyczna dwóch prędkości!",
    finalAnswer: "v₁ = 16 km/h, czas powrotu = 2 h, średnia prędkość na całej trasie = 19,2 km/h.",
    scoringCriteria: [
      "Obliczenie prędkości do B: v₁ = 48 / 3 = 16 km/h oraz prędkości powrotnej v₂ = 24 km/h.",
      "Obliczenie czasu powrotu: t₂ = 48 / 24 = 2 h.",
      "Obliczenie średniej prędkości na całej trasie: v_śr = (48 + 48) / (3 + 2) = 96 / 5 = 19,2 km/h.",
    ],
    solutionSteps: [
      "Prędkość do miasta B: v₁ = 48 / 3 = 16 km/h.",
      "Prędkość w drodze powrotnej: v₂ = 16 + 8 = 24 km/h.",
      "Czas powrotu: t₂ = 48 / 24 = 2 h.",
      "Średnia prędkość na całej trasie: droga całkowita 2 · 48 = 96 km, czas całkowity 3 + 2 = 5 h ⇒ v_śr = 96 / 5 = 19,2 km/h.",
    ],
  },
  {
    id: "e8-open-6",
    exam: "e8",
    category: "Równania i geometria",
    levelLabel: "E8 · 3 pkt",
    maxPoints: 3,
    points: 50,
    source: "Zadanie typu CKE (na podstawie Informatora E8 — prostokąt i zadanie praktyczne)",
    sourceUrl: "https://cke.gov.pl/egzamin-osmoklasisty/informatory/",
    question:
      "Prostokątny plac zabaw ma obwód równy 56 m. Dłuższy bok placu jest o 6 m dłuższy od krótszego boku. Oblicz wymiary placu, jego pole oraz koszt ogrodzenia siatką (zostawiając przerwę 2 m na bramkę), jeśli 1 m siatki kosztuje 45 zł. Zapisz obliczenia.",
    hint: "Oznacz krótszy bok przez x, a dłuższy przez x + 6. Najpierw oblicz boki z obwodu, potem odejmij 2 m na bramkę.",
    finalAnswer: "Wymiary: 11 m × 17 m, pole: 187 m², koszt siatki: 2430 zł.",
    scoringCriteria: [
      "Ułożenie równania obwodu 2x + 2(x + 6) = 56 i obliczenie boków: 11 m i 17 m.",
      "Poprawne obliczenie pola placu: P = 11 · 17 = 187 m².",
      "Poprawne obliczenie długości siatki (54 m) i kosztu (54 · 45 = 2430 zł).",
    ],
    solutionSteps: [
      "Oznaczamy krótszy bok przez x, dłuższy przez x + 6.",
      "Obwód: 2x + 2(x + 6) = 56 ⇒ 4x + 12 = 56 ⇒ 4x = 44 ⇒ x = 11 m. Dłuższy bok: 11 + 6 = 17 m.",
      "Pole placu: P = 11 · 17 = 187 m².",
      "Długość siatki: 56 − 2 = 54 m. Koszt: 54 · 45 = 2430 zł.",
    ],
  },
];

export function getMathOpenTasks(exam) {
  return MATH_OPEN_TASKS.filter((t) => t.exam === exam);
}

export function getMathOpenTaskById(id) {
  return MATH_OPEN_TASKS.find((t) => t.id === id) || null;
}

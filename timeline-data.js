// Wspólna logika tasowania oraz zweryfikowane zestawy „Oś czasu” (Matura + E8).
// Większość zadań dotyczy chronologii wydarzeń z lektur obowiązkowych.

export function seededHash(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

export function deterministicShuffle(items, order, seedStr) {
  const base = items.map((label, idx) => ({ label, idx }));
  const n = base.length;
  if (n <= 1) return base;

  const isSolvedOrder = (arr) => arr.every((it, pos) => it.idx === order[pos]);
  const isReverseOrder = (arr) => arr.every((it, pos) => it.idx === order[n - 1 - pos]);

  let s = seededHash(String(seedStr || "umiesie"));
  const nextRand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let attempt = 0; attempt < 8; attempt++) {
    const arr = [...base];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (!isSolvedOrder(arr) && !(n >= 3 && isReverseOrder(arr))) {
      return arr;
    }
  }

  // Awaryjne przesunięcie cykliczne gwarantujące brak kolejności rozwiązanej i odwróconej.
  const ordered = order.map((idx) => ({ label: items[idx], idx }));
  if (n >= 4) {
    return [ordered[2], ordered[0], ordered[3], ordered[1], ...ordered.slice(4)];
  }
  if (n === 3) {
    return [ordered[1], ordered[2], ordered[0]];
  }
  return [ordered[1], ordered[0]];
}

function mkDays(startIso, entries) {
  const [y, m, d] = startIso.split("-").map(Number);
  return entries.map((e, i) => {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const publish_date = dt.toISOString().slice(0, 10);
    return {
      publish_date,
      title: e.title,
      payload: {
        prompt: e.prompt,
        items: e.items,
        order: e.items.map((_, idx) => idx),
        explanation: e.explanation,
      },
    };
  });
}

// 33 zadania MATURA (wydarzenia z lektur + wybrane kluczowe punkty epok)
export const TIMELINE_MATURA_FALLBACK = [
  ...mkDays("2026-12-29", [
    {
      title: "Rok 1984 — losy Winstona Smitha",
      prompt: "Ułóż wydarzenia z powieści George’a Orwella „Rok 1984” chronologicznie:",
      items: [
        "Praca w Ministerstwie Prawdy i zakup zakazanego dziennika u pana Charringtona",
        "Nawiązanie potajemnego romansu z Julią oraz wynajęcie pokoju nad sklepikiem",
        "Aresztowanie przez Policję Myśli i przesłuchania prowadzone przez O’Briena",
        "Złamanie w Pokoju 101 i wyparcie się miłości do Julii na rzecz Wielkiego Brata",
      ],
      explanation: "Od cichego buntu (dziennik i relacja z Julią) przez zdradę Charringtona aż po tortury i totalną reintegrację psychiczną bohatera.",
    },
    {
      title: "Iliada — gniew Achillesa i los Hektora",
      prompt: "Ułóż kluczowe wydarzenia z „Iliady” Homera w kolejności:",
      items: [
        "Spór Achillesa z Agamemnonem o brankę Bryzeidę i wycofanie się z walki",
        "Klęski Achajów i śmierć Patroklosa z ręki trojańskiego księcia Hektora",
        "Powrót Achillesa na pole bitwy i zabicie Hektora w pojedynku pod murami Troi",
        "Nocna wizyta króla Priama u Achillesa i wydanie ciała syna na godny pochówek",
      ],
      explanation: "Gniew Achillesa → śmierć przyjaciela Patroklosa → zemsta na Hektorze → przejmujące pojednanie z ojcem wroga, Priamem.",
    },
    {
      title: "Księga Hioba — próba wiary i cierpienia",
      prompt: "Ułóż etapy biblijnej „Księgi Hioba” w kolejności:",
      items: [
        "Szczęśliwe i pobożne życie sprawiedliwego Hioba w ziemi Us",
        "Zgoda Boga na próbę Szatana i utrata majątku, dzieci oraz zdrowia przez Hioba",
        "Dysputa Hioba z trzema przyjaciółmi broniącymi poglądu, że cierpienie jest zawsze karą za grzech",
        "Przemowa Boga z wichru i przywrócenie Hiobowi zdrowia oraz pomyślności",
      ],
      explanation: "Księga obala schemat prostej odpłaty: Hiob nie popełnił winy, a na końcu Bóg potwierdza jego prawość.",
    },
  ]),
  ...mkDays("2027-01-01", [
  {
    title: "Lalka — losy Wokulskiego",
    prompt: "Ułóż wydarzenia z „Lalki” Bolesława Prusa od najwcześniejszego do najpóźniejszego:",
    items: [
      "Wyjazd Wokulskiego do Bułgarii i zdobycie majątku",
      "Ujrzenie Izabeli Łęckiej w teatrze po powrocie do Warszawy",
      "Wykupienie kamienicy Łęckich na licytacji",
      "Próba samobójcza pod Skierniewicami",
    ],
    explanation: "Najpierw wojna rosyjsko-turecka i fortuna, potem teatr, licytacja kamienicy, a pod koniec powieści rozpacz i Skierniewice.",
  },
  {
    title: "Dziady cz. III — przebieg wydarzeń",
    prompt: "Ułóż sceny z III części „Dziadów” Adama Mickiewicza w kolejności akcji:",
    items: [
      "Prolog i przemiana Gustawa w Konrada w celi",
      "Wielka Improwizacja i bunt Konrada przeciw Bogu",
      "Widzenie księdza Piotra (mesjanizm)",
      "Salon Warszawski i historia Cichowskiego",
    ],
    explanation: "Prolog (przemiana) → scena II (Wielka Improwizacja) → scena V (widzenie ks. Piotra) → scena VII (Salon Warszawski).",
  },
  {
    title: "Pan Tadeusz — kluczowe sceny",
    prompt: "Ułóż wydarzenia z „Pana Tadeusza” w porządku chronologicznym:",
    items: [
      "Powrót Tadeusza do Soplicowa",
      "Polowanie na niedźwiedzia i koncert Wojskiego",
      "Zajazd na Soplicowo",
      "Spowiedź Jacka Soplicy (księgi Robaka)",
    ],
    explanation: "Księga I (powrót) → IV (niedźwiedź) → VIII (zajazd) → X (spowiedź Jacka Soplicy).",
  },
  {
    title: "Wesele — noc w bronowickiej chacie",
    prompt: "Ułóż wydarzenia z „Wesela” Stanisława Wyspiańskiego w kolejności pojawienia się:",
    items: [
      "Rozmowa Dziennikarza z Czepcem („Cóż tam, panie, w polityce?”)",
      "Pojawienie się Stańczyka przed Dziennikarzem",
      "Wręczenie złotego rogu Gospodarzowi przez Wernyhorę",
      "Zgubienie rogu przez Jaśka i chocholi taniec",
    ],
    explanation: "Akt I (Czepiec i Dziennikarz) → akt II (zjawy, m.in. Stańczyk i Wernyhora) → akt III (Jasiek i chocholi taniec).",
  },
  {
    title: "Antygona — konflikt w Tebach",
    prompt: "Ułóż wydarzenia z „Antygony” Sofoklesa chronologicznie:",
    items: [
      "Zakaz pochówku Polinejkesa wydany przez Kreona",
      "Schwytanie Antygony przy symbolicznym pogrzebie brata",
      "Ostrzeżenie Kreona przez wróżbitę Tejrezjasza",
      "Samobójcza śmierć Antygony, Hajmona i Eurydyki",
    ],
    explanation: "Najpierw edykt Kreona, potem czyn Antygony, za późna rada Tejrezjasza i potrójna tragedia.",
  },
  {
    title: "Makbet — droga do upadku",
    prompt: "Ułóż wydarzenia z „Makbeta” Williama Szekspira w kolejności:",
    items: [
      "Przepowiednia wiedźm na wrzosowisku",
      "Zamordowanie króla Dunkana w zamku Makbeta",
      "Zabicie Banka i pojawienie się jego ducha na uczcie",
      "Pojedynek z Makdufem i śmierć Makbeta",
    ],
    explanation: "Przepowiednia uruchamia żądzę władzy: mord Dunkana, potem Banka, a w finale zemsta Makdufa.",
  },
  {
    title: "Zbrodnia i kara — losy Raskolnikowa",
    prompt: "Ułóż wydarzenia ze „Zbrodni i kary” Dostojewskiego chronologicznie:",
    items: [
      "Zamordowanie lichwiarki Alony i jej siostry Lizawiety",
      "Przesłuchania i gra psychologiczna Porfirego Pietrowicza",
      "Wyznanie prawdy Soni Marmieładowej",
      "Dobrowolne zgłoszenie się na policję i wyjazd na katorgę",
    ],
    explanation: "Od zbrodni przez osaczenie przez Porfirego i spowiedź przed Sonią aż po przyznanie się i Syberię.",
  },
  {
    title: "Przedwiośnie — etapy podróży Cezarego",
    prompt: "Ułóż etapy życia Cezarego Baryki w kolejności:",
    items: [
      "Dzieciństwo w Baku i wybuch rewolucji",
      "Opowieść ojca o szklanych domach w drodze do Polski",
      "Pobyt w dworze w Nawłoci",
      "Udział w marszu robotników na Belweder",
    ],
    explanation: "Baku → podróż przez granicę (szklane domy) → Nawłoć → finałowy marsz w Warszawie.",
  },
  {
    title: "Ferdydurke — ucieczki Józia",
    prompt: "Ułóż miejsca i wydarzenia z „Ferdydurke” Gombrowicza w kolejności:",
    items: [
      "Przemiana Józia w ucznia przez profesora Pimkę",
      "Pojedynek na miny między Syfonem a Miętusem w szkole",
      "Pobyt na stancji u nowoczesnych Młodziaków",
      "Wyjazd na wiejski dwór w Bolimowie u Hurleckich",
    ],
    explanation: "Pimko → szkoła (pojedynek na miny) → stancja Młodziaków → dwór w Bolimowie.",
  },
  {
    title: "Inny świat — losy więźniów w Jercewie",
    prompt: "Ułóż wątki i etapy z „Innego świata” Herlinga-Grudzińskiego:",
    items: [
      "Aresztowanie narratora i przesłuchania w więzieniu w Witebsku",
      "Przyjazd do łagru w Jercewie i ciężka praca w brygadzie",
      "Głodówka więźniów politycznych w sprawie zwolnienia",
      "Spotkanie z byłym więźniem w Rzymie po wojnie",
    ],
    explanation: "Od aresztowania i więzienia, przez łagier i głodówkę, po gorzki epilog w Rzymie.",
  },
  {
    title: "Tango — przewrót w domu Stomilów",
    prompt: "Ułóż wydarzenia z „Tanga” Sławomira Mrożka chronologicznie:",
    items: [
      "Bunt Artura przeciw chaosowi i brakowi zasad rodziców",
      "Zaręczyny Artura z Alą i plan tradycyjnego ślubu",
      "Zdrada Ali z Edkiem i upadek idei Artura",
      "Śmierć Artura i taniec Edka z Eugeniuszem",
    ],
    explanation: "Artur chce przywrócić formę przez ślub, traci grunt pod nogami, a władzę przejmuje brutalna siła Edka.",
  },
  {
    title: "Kordian — dojrzewanie bohatera",
    prompt: "Ułóż wydarzenia z „Kordiana” Juliusza Słowackiego w kolejności:",
    items: [
      "Nieszczęśliwa miłość do Laury i nieudane samobójstwo",
      "Podróż po Europie (m.in. Dover i Watykan)",
      "Monolog na szczycie Mont Blanc (winkelriedyzm)",
      "Zamach na cara w Zamku Królewskim powstrzymany przez Strach i Imaginację",
    ],
    explanation: "Młodość i rozczarowanie → Europa → Mont Blanc → nieudany spisek w Warszawie.",
  },
  {
    title: "Skąpiec — intryga w domu Harpagona",
    prompt: "Ułóż wydarzenia ze „Skąpca” Moliera w kolejności:",
    items: [
      "Plan Harpagona, by wydać Elizę za bogatego Anzelma",
      "Odkrycie przez Kleanta, że jego ojciec rywalizuje z nim o Mariannę",
      "Kradzież szkatułki przez Strzałkę",
      "Rozpoznanie Walerego i Marianny jako dzieci Anzelma",
    ],
    explanation: "Od małżeńskich planów Harpagona, przez kradzież szkatułki, aż po komediowe rozpoznanie w finale.",
  },
  {
    title: "Lalka — paryska podróż Wokulskiego",
    prompt: "Ułóż wydarzenia z paryskiej części i powrotu Wokulskiego:",
    items: [
      "Poznanie wynalazcy Geista i rozmowa o metalu lżejszym od powietrza",
      "Otrzymanie listu od prezesowej Zasławskiej",
      "Pobyt w majątku Zasławek z Izabelą Łęcką",
      "Podróż pociągiem ze Starskim i podsłuchanie rozmowy po angielsku",
    ],
    explanation: "Paryż (Geist) → list od prezesowej → Zasławek → bolesne rozczarowanie w pociągu.",
  },
  {
    title: "Epoki — kolejność powstawania nurtów",
    prompt: "Ułóż epoki i kierunki od najstarszego do najnowszego:",
    items: [
      "Średniowiecze (teocentryzm, memento mori)",
      "Renesans (humanizm, antropocentryzm)",
      "Barok (vanitas, koncept, sarmatyzm)",
      "Oświecenie (racjonalizm, dydaktyzm)",
    ],
    explanation: "Kolejność zgodna z wahadłem epok: duchowe średniowiecze → racjonalny renesans → emocjonalny barok → rozumowe oświecenie.",
  },
  {
    title: "Dziady cz. III — dramat Konrada",
    prompt: "Ułóż wątki śledztwa i więzienia w „Dziadach” cz. III:",
    items: [
      "Opowieść Jana Sobolewskiego o zsyłce uczniów na Syberię",
      "Wykonanie bluźnierczej pieśni Konrada i omdlenie",
      "Egzorcyzmy księdza Piotra nad Konradem",
      "Bal u Senatora i uderzenie piorunem w Doktora",
    ],
    explanation: "Relacja Sobolewskiego → Improwizacja → egzorcyzmy → scena VIII (Bal u Senatora).",
  },
  {
    title: "Pan Tadeusz — spór o zamek",
    prompt: "Ułóż wątki konfliktu Horeszków i Sopliców:",
    items: [
      "Zastrzelenie Stolnika Horeszki przez Jacka Soplicę",
      "Ucieczka Jacka i powrót jako zakonnik — ksiądz Robak",
      "Kłótnia w zamku podczas wieczerzy i sprzeczka z Hrabią",
      "Wspólna walka przeciwko Moskalom i rehabilitacja Jacka",
    ],
    explanation: "Przeszła zbrodnia Jacka jest punktem wyjścia dla późniejszej pokuty, zajazdu i odkupienia win.",
  },
  {
    title: "Zdążyć przed Panem Bogiem — historia powstania",
    prompt: "Ułóż wydarzenia opisywane przez Marka Edelmana chronologicznie:",
    items: [
      "Wielka akcja likwidacyjna i wywózki z Umschlagplatzu (1942)",
      "Wybuch powstania w getcie warszawskim (19 kwietnia 1943)",
      "Śmierć Mordechaja Anielewicza i dowództwa w bunkrze przy Miłej 18",
      "Powojenna praca Edelmana jako kardiologa w Łodzi",
    ],
    explanation: "1942 (Umschlagplatz) → kwiecień 1943 (powstanie) → maj 1943 (Miła 18) → lata powojenne (medycyna).",
  },
  {
    title: "Potop — przemiana Andrzeja Kmicica",
    prompt: "Ułóż etapy przemiany Kmicica w „Potopie” Sienkiewicza:",
    items: [
      "Hulaszczy tryb życia i spalenie Wołmontowicz",
      "Służba u zdrajcy Janusza Radziwiłła w Kiejdanach",
      "Przybranie nazwiska Babinicz i obrona Jasnej Góry",
      "Uratowanie króla Jana Kazimierza i oczyszczenie dobrego imienia",
    ],
    explanation: "Od warchoła i błędnej przysięgi, przez pokutę jako Babinicz, aż po rehabilitację w kościele w Lubiczu.",
  },
  {
    title: "Przedwiośnie — spór o Polskę",
    prompt: "Ułóż etapy rozczarowań i sporów Cezarego Baryki:",
    items: [
      "Śmierć matki Jadwigi w Baku",
      "Udział w wojnie polsko-bolszewickiej i ocalenie Hipolita Wielosławskiego",
      "Zauroczenie Laurą Kościeniecką i konflikt w Nawłoci",
      "Spór z Szymonem Gajowcem i Antonim Lulkiem o przyszłość kraju",
    ],
    explanation: "Utrata matki → wojna 1920 i Hipolit → romans w Nawłoci → ideowe dyskusje w Warszawie.",
  },
  {
    title: "Dżuma — epidemia w Oranie",
    prompt: "Ułóż wydarzenia z „Dżumy” Alberta Camusa w kolejności:",
    items: [
      "Pojawienie się martwych szczurów na ulicach miasta",
      "Zamknięcie bram Oranu i ogłoszenie kwarantanny",
      "Śmierć synka sędziego Othona i zmiana postawy ojca Paneloux",
      "Ustąpienie epidemii i otwarcie bram miasta",
    ],
    explanation: "Szczury zapowiadają zarazę → izolacja → apogeum cierpienia → wygaśnięcie dżumy i refleksja Rieux.",
  },
  {
    title: "Rozmowa Mistrza Polikarpa — porządek scen",
    prompt: "Ułóż elementy średniowiecznego dialogu:",
    items: [
      "Modlitwa Mistrza Polikarpa o zobaczenie Śmierci",
      "Ukazanie się rozkładającej się postaci z kosą",
      "Wyjaśnienie Śmierci, że nikt jej nie uniknie (taniec śmierci)",
      "Omdlenie i przerażenie uczonego mistrza",
    ],
    explanation: "Polikarp sam prosi o to spotkanie, potem Śmierć głosi równość wszystkich stanów wobec końca.",
  },
  {
    title: "Zbrodnia i kara — wątek Rodiona i Soni",
    prompt: "Ułóż sceny rozmów Raskolnikowa z Sonią w kolejności:",
    items: [
      "Pierwsza wizyta Rodiona u Soni i prośba o przeczytanie Ewangelii o Łazarzu",
      "Przyznanie się Raskolnikowa do zabójstwa lichwiarki",
      "Wręczenie cyprysowego krzyżyka przez Sonię",
      "Towarzyszenie Soni Rodionowi na Syberii",
    ],
    explanation: "Lektura Biblii → wyznanie → symboliczny krzyżyk → katorga i moralna przemiana.",
  },
  {
    title: "Wesele — kolejność zjaw w akcie II",
    prompt: "Ułóż wybrane zjawy z aktu II „Wesela” w kolejności pojawienia się:",
    items: [
      "Widmo (dla Marysi)",
      "Stańczyk (dla Dziennikarza)",
      "Rycerz Czarny (dla Poety)",
      "Wernyhora (dla Gospodarza)",
    ],
    explanation: "W akcie II najpierw pojawiają się zjawy bardziej osobiste (Widmo), potem polityczno-narodowe, kończąc na Wernyhorze.",
  },
  {
    title: "Nie-Boska komedia — etapy dramatu",
    prompt: "Ułóż kluczowe etapy „Nie-Boskiej komedii” Krasińskiego:",
    items: [
      "Ślub hrabiego Henryka i pogoń za romantyczną Dziewicą",
      "Choroba i poetyckie wizje syna Orcia",
      "Spór ideowy hrabiego Henryka z Pankracym w obozie rewolucji",
      "Upadek Okopów Świętej Trójcy i wizja „Galilaee, vicisti!”",
    ],
    explanation: "Część I–II (rodzina) → część III (obóz rewolucji) → część IV (bitwa i wizja Pankracego).",
  },
  {
    title: "Epoki nowożytne — chronologia",
    prompt: "Ułóż epoki literackie od najstarszej do najnowszej:",
    items: [
      "Romantyzm (1822–1863)",
      "Pozytywizm (1864–ok. 1890)",
      "Młoda Polska (ok. 1890–1918)",
      "Dwudziestolecie międzywojenne (1918–1939)",
    ],
    explanation: "Klasyczna kolejność XIX i początku XX wieku, każda wywołana przełomem historycznym (powstanie styczniowe, I wojna).",
  },
  {
    title: "Lalka — wątek Ignacego Rzeckiego",
    prompt: "Ułóż wydarzenia z życia Ignacego Rzeckiego:",
    items: [
      "Udział w powstaniu węgierskim (Wiosna Ludów 1848–1849)",
      "Praca w sklepie Jana Mincla, a potem u Wokulskiego",
      "Nadzieje polityczne związane z synem Napoleona III",
      "Śmierć Rzeckiego po nagłym pogorszeniu zdrowia w sklepie",
    ],
    explanation: "Rzecki pozostał wierny ideałom młodości z 1848 roku aż do ostatnich dni w sklepie.",
  },
  {
    title: "Antygona — racje bohaterów",
    prompt: "Ułóż wydarzenia po aresztowaniu Antygony:",
    items: [
      "Rozmowa Antygony z Kreonem o wyższości praw boskich",
      "Ostra kłótnia Kreona z własnym synem Hajmonem",
      "Zamurowanie Antygony w skalnym grobowcu",
      "Skarga i samobójcza śmierć Eurydyki, żony Kreona",
    ],
    explanation: "Rozmowa z Kreonem → spór z Hajmonem → wykonanie wyroku → samobójstwa w finale.",
  },
  {
    title: "Tadeusz Borowski — obóz w opowiadaniach",
    prompt: "Ułóż elementy struktury dnia w „Proszę państwa do gazu”:",
    items: [
      "Przygotowania kanady na rampie w oczekiwaniu na transport",
      "Przyjazd pociągu z ludźmi do obozu i rozładowanie wagonów",
      "Selekcja i odejście transportu w stronę komór gazowych",
      "Gorycz i zmęczenie Tadka w obliczu zobojętnienia",
    ],
    explanation: "Borowski opisuje zbrodnię obozową chłodnym językiem rutynowej pracy, aby obnażyć mechanizm zlagrowania.",
  },
  {
    title: "Polska literatura XX wieku — kolejność",
    prompt: "Ułóż wydarzenia literackie od najstarszego do najnowszego:",
    items: [
      "Odzyskanie niepodległości i działalność grupy Skamander",
      "Wybuch II wojny światowej i poezja pokolenia Kolumbów",
      "Wydanie „Innego świata” Gustawa Herlinga-Grudzińskiego",
      "Wydanie „Tanga” Sławomira Mrożka (1964)",
    ],
    explanation: "1918–1939 (Skamander) → 1939–1945 (Kolumbowie) → 1951 (Inny świat) → 1964 (Tango).",
  },
  ]),
];

// 30 zadań E8 (wyłącznie lektury obowiązkowe egzaminu ósmoklasisty)
export const TIMELINE_E8_FALLBACK = mkDays("2027-01-01", [
  {
    title: "Kamienie na szaniec — chronologia",
    prompt: "Ułóż wydarzenia z „Kamieni na szaniec” w kolejności:",
    items: [
      "Wybuch II wojny światowej i koniec spokojnych planów drużyny „Buki”",
      "Akcje Małego Sabotażu (m.in. rysowanie kotwic i żółwi)",
      "Aresztowanie Rudego przez gestapo",
      "Akcja pod Arsenałem i odbicie Rudego",
    ],
    explanation: "1939 (wojna) → Mały Sabotaż → aresztowanie Rudego (marzec 1943) → Akcja pod Arsenałem.",
  },
  {
    title: "Zemsta — przebieg konfliktu",
    prompt: "Ułóż wydarzenia z „Zemsty” Aleksandra Fredry chronologicznie:",
    items: [
      "Naprawa muru granicznego przez murarzy Rejenta i bójka",
      "Wysłanie Papkina z wyzwaniem na pojedynek do Rejenta",
      "Dyktowanie listu Klary przez Cześnika Dyndalskiemu",
      "Ślub Klary i Wacława i zgoda sąsiadów",
    ],
    explanation: "Kłótnia o mur → misja Papkina → podstęp z listem → nieoczekiwany ślub młodych i finałowa zgoda.",
  },
  {
    title: "Balladyna — droga do zbrodni",
    prompt: "Ułóż wydarzenia z „Balladyny” Juliusza Słowackiego w kolejności:",
    items: [
      "Konkurs zbierania malin i zabójstwo Aliny",
      "Ślub Balladyny z Kirkorem i pojawienie się krwawej plamy na czole",
      "Wygnanie własnej matki z zamku podczas burzy",
      "Wydanie wyroku na samą siebie i uderzenie piorunem",
    ],
    explanation: "Maliny i zbrodnia → ślub z Kirkorem → wygnanie matki → sprawiedliwy piorun w finale.",
  },
  {
    title: "Dziady cz. II — kolejność duchów",
    prompt: "Ułóż duchy z II części „Dziadów” w kolejności pojawienia się:",
    items: [
      "Duchy lekkie — Józio i Rózia",
      "Duch ciężki — Widmo Złego Pana",
      "Duch średni — Zosia",
      "Milczące Widmo z krwawą pręgą na piersi",
    ],
    explanation: "Józio i Rózia (lekkie) → Zły Pan (ciężki) → Zosia (średni) → tajemnicze Widmo pod koniec obrzędu.",
  },
  {
    title: "Opowieść wigilijna — noce przemiany",
    prompt: "Ułóż spotkania Ebenezera Scrooge’a chronologicznie:",
    items: [
      "Pojawienie się ducha dawnego wspólnika — Jakuba Marleya",
      "Wizyta Ducha Minionych Świąt Bożego Narodzenia",
      "Wizyta Ducha Obecnych Świąt Bożego Narodzenia",
      "Wizyta Ducha Przyszłych Świąt i widok własnego grobu",
    ],
    explanation: "Najpierw ostrzeżenie Marleya, potem trzy duchy: przeszłości, teraźniejszości i przyszłości.",
  },
  {
    title: "Mały Książę — podróż między planetami",
    prompt: "Ułóż planety odwiedzone przez Małego Księcia w kolejności:",
    items: [
      "Planeta Króla (rozsądne rozkazy)",
      "Planeta Próżnego (domaganie się oklasków)",
      "Planeta Pijaka (picie ze wstydu)",
      "Planeta Latarnika (zapalanie i gaszenie latarni)",
    ],
    explanation: "Król → Próżny → Pijak → Bankier → Latarnik → Geograf → Ziemia.",
  },
  {
    title: "Latarnik — losy Skawińskiego",
    prompt: "Ułóż wydarzenia z „Latarnika” Sienkiewicza chronologicznie:",
    items: [
      "Objęcie posady latarnika w Aspinwall i spokojne życie",
      "Otrzymanie paczki z polskimi książkami, w tym „Panem Tadeuszem”",
      "Wzruszenie lekturą, zaśnięcie i niezapalenie latarni",
      "Utrata pracy i powrót do tułaczki",
    ],
    explanation: "Spokój w latarni → paczka → lektura i błąd → zwolnienie i dalsza droga.",
  },
  {
    title: "Pan Tadeusz — wydarzenia dla E8",
    prompt: "Ułóż wydarzenia z „Pana Tadeusza” od najwcześniejszego:",
    items: [
      "Przyjazd Tadeusza do rodzinnego Soplicowa",
      "Polowanie na niedźwiedzia i ocalenie Tadeusza przez księdza Robaka",
      "Spowiedź Jacka Soplicy na łożu śmierci",
      "Koncert Jankiela na cymbałach podczas zaręczyn",
    ],
    explanation: "Powrót → niedźwiedź → spowiedź Jacka → finałowy koncert Jankiela i polonez.",
  },
  {
    title: "Chłopcy z Placu Broni — konflikt",
    prompt: "Ułóż wydarzenia z „Chłopców z Placu Broni” chronologicznie:",
    items: [
      "Kradzież chorągiewki Placu Broni przez Feriego Acza",
      "Zdrada Gereba i przejście na stronę Czerwonych Koszul",
      "Kąpiel Nemeczka w zimnej wodzie podczas misji szpiegowskiej",
      "Bitwa o Plac Broni i śmierć chorego Nemeczka",
    ],
    explanation: "Chorągiewka → zdrada Gereba → poświęcenie Nemeczka → zwycięska bitwa i smutny finał.",
  },
  {
    title: "Hobbit — wyprawa Bilba",
    prompt: "Ułóż wydarzenia z „Hobbita” Tolkiena w kolejności:",
    items: [
      "Wizyty krasnoludów i Gandalfa w norce Bilba w Shire",
      "Spotkanie z Gollumem i znalezienie magicznego pierścienia",
      "Ucieczka w beczkach z pałacu leśnych elfów",
      "Bitwa Pięciu Armii pod Samotną Górą",
    ],
    explanation: "Shire → góry i Gollum → Mroczna Puszcza/elfy → Samotna Góra i Bitwa Pięciu Armii.",
  },
  {
    title: "Quo vadis — historia Winicjusza i Ligii",
    prompt: "Ułóż wydarzenia z „Quo vadis” Sienkiewicza chronologicznie:",
    items: [
      "Porwanie Ligii i odbicie jej przez Ursusa",
      "Wielki pożar Rzymu i oskarżenie chrześcijan",
      "Walka Ursusa z turem na arenie w obronie Ligii",
      "Śmierć Nerona i spokojne życie Ligii z Winicjuszem na Sycylii",
    ],
    explanation: "Porwanie → pożar Rzymu → arena i Ursus → wyjazd na Sycylię.",
  },
  {
    title: "Kamienie na szaniec — finał",
    prompt: "Ułóż ostatnie wydarzenia z życia bohaterów „Kamieni na szaniec”:",
    items: [
      "Odbicie Rudego pod Arsenałem",
      "Śmierć Alka i Rudego tego samego dnia",
      "Udział Zośki w akcji pod Sieczychami",
      "Śmierć Zośki w walce",
    ],
    explanation: "Arsenał (marzec 1943) → śmierć Alka i Rudego (30 marca 1943) → Sieczychy (sierpień 1943).",
  },
  {
    title: "Mały Książę — pobyt na Ziemi",
    prompt: "Ułóż spotkania Małego Księcia na Ziemi chronologicznie:",
    items: [
      "Rozmowa ze żmiją na pustyni",
      "Spotkanie z lisem i nauka o oswajaniu",
      "Ogród pełen pięciu tysięcy róż",
      "Ukąszenie żmii i symboliczny powrót do róży",
    ],
    explanation: "Żmija na początku → ogród róż i lis → na końcu pożegnanie z pilotem i powrót.",
  },
  {
    title: "Opowieść wigilijna — poranek po przemianie",
    prompt: "Ułóż czyny Scrooge’a po obudzeniu się w Boże Narodzenie:",
    items: [
      "Wysłanie ogromnego indyka rodzinie Boba Cratchita",
      "Przeproszenie kwestarzy i hojny datek dla biednych",
      "Wizyta na świątecznym obiedzie u siostrzeńca Freda",
      "Podwyżka dla Boba Cratchita następnego dnia w kantorze",
    ],
    explanation: "Indyk → kwestarze → obiad u Freda → podwyżka w kantorze.",
  },
  {
    title: "Akademia Pana Kleksa — losy Adasia",
    prompt: "Ułóż wydarzenia z „Akademii Pana Kleksa” w kolejności:",
    items: [
      "Przybycie Adasia Niezgódki do Akademii przy ul. Czekoladowej",
      "Nauka kleksografii, przędzenia liter i leczenia sprzętów",
      "Pojawienie się Alojzego i zniszczenie tajemnic Pana Kleksa",
      "Zmniejszanie się Akademii i zamiana pana Kleksa w guzik",
    ],
    explanation: "Początek roku szkolnego → niezwykłe lekcje → Alojzy → finałowa przemiana.",
  },
  {
    title: "Syzyfowe prace — przebieg nauki",
    prompt: "Ułóż wydarzenia z „Syzyfowych prac” Żeromskiego chronologicznie:",
    items: [
      "Nauka Marcina Borowicza w szkole w Owczarach i gimnazjum",
      "Recytacja „Reduty Ordona” przez Bernarda Zygiera na lekcji",
      "Przebudzenie świadomości narodowej Marcina i tajne spotkania",
      "Poznanie Anny Stogowskiej (Biruty) w parku miejskim",
    ],
    explanation: "Owczary i gimnazjum → przełomowa lekcja z Zygierem → tajne kółko i dojrzewanie.",
  },
  {
    title: "Zemsta — intrygi z listem i krokodylem",
    prompt: "Ułóż zabawne wydarzenia z „Zemsty” w kolejności:",
    items: [
      "Opowieści Papkina o rzekomym bohaterstwie przed Klarą",
      "Wypisanie żądań Klary (m.in. krokodyl) dla Papkina",
      "Ugoszczenie Papkina przez Rejenta i strach przed trucizną",
      "Spisanie komicznego testamentu przez Papkina",
    ],
    explanation: "Przechwałki → warunek krokodyla → wizyta u Rejenta → testament „na wszelki wypadek”.",
  },
  {
    title: "Balladyna — postać Grabca i korony",
    prompt: "Ułóż losy Grabca w „Balladynie”:",
    items: [
      "Zakochanie się Goplany w prostym pijaku Grabcu",
      "Zamiana Grabca w płaczącą wierzbę nad Gopłem",
      "Uczynienie Grabca królem dzwonkowym i zdobycie korony Popielów",
      "Zabójstwo śpiącego Grabca przez Balladynę i zabranie korony",
    ],
    explanation: "Czary Goplany → wierzba → korona → chciwość i zbrodnia Balladyny.",
  },
  {
    title: "Kamienie na szaniec — Mały Sabotaż",
    prompt: "Ułóż akcje Małego Sabotażu opisane w książce:",
    items: [
      "Wybijanie szyb u fotografów wystawiających zdjęcia Niemców",
      "Gazowanie kin dla ograniczenia frekwencji",
      "Zdjęcie niemieckiej tablicy z pomnika Kopernika przez Alka",
      "Wybicie przez Rudego kotwicy Polski Walczącej na pomniku Lotnika",
    ],
    explanation: "Akcje stopniowo nabierały rozmachu — od drobniejszych szykan po głośne symbole oporu w centrum miasta.",
  },
  {
    title: "Mały Książę — spotkanie z dorosłymi",
    prompt: "Ułóż ostatnie planety odwiedzone przed przybyciem na Ziemię:",
    items: [
      "Planeta Bankiera (liczenie gwiazd)",
      "Planeta Latarnika (zapalanie latarni co minutę)",
      "Planeta Geografa (rada, by odwiedzić Ziemię)",
      "Wylądowanie na pustyni Sahara na Ziemi",
    ],
    explanation: "Bankier → Latarnik → Geograf → Ziemia.",
  },
  {
    title: "Dziady cz. II — pouczenia moralne",
    prompt: "Ułóż prawdy moralne z „Dziadów cz. II” w kolejności wypowiadania:",
    items: [
      "„Kto nie doznał goryczy ni razu…” (Józio i Rózia)",
      "„Kto nie był ni razu człowiekiem…” (Widmo Złego Pana)",
      "„Kto nie dotknął ziemi ni razu…” (Zosia)",
      "Zaproszenie na koniec i milczące Widmo",
    ],
    explanation: "Pouczenia pojawiają się dokładnie w kolejności przywoływanych duchów.",
  },
  {
    title: "Opowieść wigilijna — przeszłość Scrooge’a",
    prompt: "Ułóż obrazy z wizyty Ducha Minionych Świąt:",
    items: [
      "Samotny mały Scrooge w opustoszałej szkole",
      "Radosna wigilia u dawnego pracodawcy Fezzywiga",
      "Zerwanie zaręczyn przez Bellę z powodu chciwości Scrooge’a",
      "Powrót Scrooge’a do ciemnego pokoju po zgaszeniu światła ducha",
    ],
    explanation: "Dzieciństwo → młodość u Fezzywiga → utrata Belli z powodu pieniędzy.",
  },
  {
    title: "Pan Tadeusz — ważniejsze księgi",
    prompt: "Ułóż księgi „Pana Tadeusza” w kolejności:",
    items: [
      "Księga I: Gospodarstwo (powrót Tadeusza)",
      "Księga IV: Dyplomatyka i łowy (polowanie na niedźwiedzia)",
      "Księga VIII: Zajazd",
      "Księga XII: Kochajmy się (uczta i polonez)",
    ],
    explanation: "I → IV → VIII → XII to cztery kamienie milowe fabuły epopei.",
  },
  {
    title: "Hobbit — pierwsze etapy przygody",
    prompt: "Ułóż wydarzenia od wyjścia z Bag End:",
    items: [
      "Podpisanie kontraktu włamywacza i wybiegnięcie bez chustki",
      "Schwytanie krasnoludów przez trzy trolle",
      "Odpoczynek w Rivendell u Elronda i odczytanie mapy",
      "Pojmanie przez gobliny w Górach Mglistych",
    ],
    explanation: "Bag End → trolle → Rivendell → Góry Mgliste (gdzie Bilbo gubi się i spotyka Golluma).",
  },
  {
    title: "Chłopcy z Placu Broni — obrona Placu",
    prompt: "Ułóż ostatnie wydarzenia z powieści Molnára:",
    items: [
      "Ogłoszenie oficjalnych zasad bitwy przez obie strony",
      "Przewrócenie Feriego Acza przez chorego Nemeczka",
      "Zwycięstwo obrońców Placu Broni",
      "Wiadomość o budowie kamienicy na terenie Placu",
    ],
    explanation: "Zasady bitwy → bohaterski czyn Nemeczka → chwilowe zwycięstwo → gorzka informacja o utracie Placu.",
  },
  {
    title: "Quo vadis — rola Winicjusza",
    prompt: "Ułóż przemianę Marka Winicjusza:",
    items: [
      "Duma i egoistyczna żądza zdobycia Ligii siłą",
      "Spotkanie z apostołem Piotrem i rozmowy z chrześcijanami",
      "Przyjęcie chrztu i wyrzeczenie się dawnej pychy",
      "Ocalenie Ligii i wspólne życie w wierze",
    ],
    explanation: "Rzymski patrycjusz zmienia się pod wpływem miłości i nauki chrześcijan.",
  },
  {
    title: "Zemsta — chronologia sporu o zamek",
    prompt: "Ułóż wydarzenia z całego utworu od początku:",
    items: [
      "Spotkanie Cześnika z Papkinem i plan ożenku z Podstoliną",
      "Rozmowa Klary i Wacława w altanie przy murze",
      "Porwanie Wacława przez ludzi Cześnika",
      "Przekonanie Cześnika do zgody po ślubie młodych",
    ],
    explanation: "Od planów Cześnika przez tajną miłość młodych i porwanie po szczęśliwe zakończenie.",
  },
  {
    title: "Kamienie na szaniec — rozwój charakterów",
    prompt: "Ułóż etapy historii Alka, Rudego i Zośki:",
    items: [
      "Matura w liceum im. Stefana Batorego w maju 1939",
      "Pierwsze prace zarobkowe podczas okupacji (np. szklarz, drwal)",
      "Wstąpienie do organizacji Wawer (Mały Sabotaż)",
      "Przejście do Grup Szturmowych i akcje dywersyjne",
    ],
    explanation: "Szkoła → próba przetrwania → Wawer (Mały Sabotaż) → Grupy Szturmowe (Dywersja).",
  },
  {
    title: "E8 — lektury według epoki powstania",
    prompt: "Ułóż lektury E8 od najstarszej do najnowszej:",
    items: [
      "„Dziady cz. II” (Adam Mickiewicz, 1823)",
      "„Zemsta” (Aleksander Fredro, 1834)",
      "„Latarnik” (Henryk Sienkiewicz, 1881)",
      "„Kamienie na szaniec” (Aleksander Kamiński, 1943)",
    ],
    explanation: "Romantyzm (1823, 1834) → pozytywizm (1881) → literatura wojny i okupacji (1943).",
  },
  {
    title: "E8 — kluczowe sceny o przyjaźni i odpowiedzialności",
    prompt: "Ułóż kolejność wydarzeń z „Małego Księcia” od początku książki:",
    items: [
      "Rysunek węża boa, który połknął słonia",
      "Awaria samolotu pilota na Saharze i spotkanie z Małym Księciem",
      "Opowieść chłopca o kapryśnej róży i wulkanach na B-612",
      "Pożegnanie pilota i patrzenie w gwiazdy z uśmiechem",
    ],
    explanation: "Dzieciństwo pilota → spotkanie na pustyni → historia róży → pożegnanie.",
  },
]);

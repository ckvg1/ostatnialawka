// Baza zadań dziennych z języka angielskiego (Matura B1/B1+ oraz Egzamin ósmoklasisty A2/A2+).
// Zakres dat: 2026-12-28 – 2027-02-01 (36 dni).

export const ENGLISH_START_DATE = "2026-12-28";

export function dateOffset(start, days) {
  const d = new Date(`${start}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const ENGLISH_DATES = Array.from({ length: 36 }, (_, i) =>
  dateOffset(ENGLISH_START_DATE, i),
);

// --- TŁUMACZENIE FRAGMENTÓW ---
const MATURA_TRANSLATE_RAW = [
  ["I've lived here [od pięciu lat].", ["for five years"], "Okres czasu w Present Perfect łączymy z „for”, nie z „since”."],
  ["She is [zainteresowana fotografią] since middle school.", ["interested in photography"], "Przymiotnik „interested” zawsze łączy się z przyimkiem „in”."],
  ["If I [miał więcej czasu], I would learn Spanish.", ["had more time"], "W drugim okresie warunkowym po „if” używamy Past Simple."],
  ["The email [został wysłany] yesterday morning.", ["was sent"], "Strona bierna w Past Simple: was/were + trzecia forma czasownika."],
  ["He asked me [gdzie mieszkam].", ["where I live", "where I lived"], "W pytaniu pośrednim obowiązuje szyk zdania oznajmującego (bez do/did)."],
  ["I'm looking forward [do spotkania z tobą] soon.", ["to meeting you", "to seeing you"], "Po wyrażeniu „look forward to” stawiamy czasownik z końcówką -ing."],
  ["They arrived [na lotnisko] two hours early.", ["at the airport"], "Z nazwami miejsc typu airport, station używamy przyimka „at”."],
  ["You [nie musisz] bring your own laptop.", ["don't have to", "do not have to", "needn't"], "Brak przymusu wyrażamy przez „don't have to” (a nie „mustn't”)."],
  ["This book is [mniej ciekawa niż] the previous one.", ["less interesting than"], "Stopniowanie w dół dla długich przymiotników: less + przymiotnik + than."],
  ["By the time we got there, the film [już się zaczął].", ["had already started", "had already begun"], "Wcześniejsza czynność w przeszłości wymaga czasu Past Perfect."],
  ["She suggested [żebyśmy poszli] to the museum.", ["going", "that we go", "we go"], "Po „suggest” najczęściej używamy gerundu (-ing)."],
  ["We're [niezbyt dobrzy w] playing chess.", ["not very good at", "not too good at"], "Wyrażenie „good at” wymaga przyimka „at”."],
  ["Could you tell me [ile to kosztuje]?", ["how much it costs", "how much this costs", "how much that costs"], "W pytaniu grzecznościowym nie używamy inwersji ani „does”."],
  ["The room [nie był wystarczająco duży] for twenty guests.", ["wasn't big enough", "was not big enough"], "Słówko „enough” stawiamy po przymiotniku."],
  ["I wish I [mógł pojechać] with you to Gdańsk.", ["could go"], "Po „I wish” mówiąc o teraźniejszości/możliwości używamy „could”."],
  ["My brother enjoys [słuchanie podcastów] while cooking.", ["listening to podcasts"], "Po „enjoy” zawsze stoi -ing, a „listen” łączy się z „to”."],
  ["She [przypomniała mi o] the deadline.", ["reminded me about", "reminded me of"], "„Remind somebody about/of” oznacza przypomnieć komuś o czymś."],
  ["He is [najwyższym uczniem] in our class.", ["the tallest student"], "Stopień najwyższy krótkiego przymiotnika zawsze ma „the” i końcówkę -est."],
  ["We haven't seen each other [od lipca].", ["since July"], "Konkretny punkt w czasie w Present Perfect łączymy z „since”."],
  ["They decided [nie kupować] that old car.", ["not to buy"], "Przeczenie bezokolicznika po „decide” tworzymy jako „not to + czasownik”."],
  ["She [zrezygnowała z] her evening class because of work.", ["gave up", "dropped out of", "quit"], "Phrasal verb „give up” oznacza rzucić lub zrezygnować z czegoś."],
  ["I'd rather [zostać w domu] tonight.", ["stay at home", "stay home"], "Po „would rather” używamy gołego bezokolicznika (bez „to”)."],
  ["The windows [są myte] every Friday.", ["are washed", "are cleaned", "get cleaned"], "Strona bierna w Present Simple: am/is/are + III forma."],
  ["Despite [złej pogody], the match continued.", ["the bad weather", "bad weather"], "Po „despite” stawiamy rzeczownik lub -ing (nie używamy „of”)."],
  ["He managed [naprawić rower] on his own.", ["to fix the bike", "to repair the bike", "to fix his bike", "to repair his bike"], "Po „manage” zawsze używamy pełnego bezokolicznika „to + verb”."],
  ["It's the first time I [próbowałem sushi].", ["have tried sushi", "have tasted sushi", "I've tried sushi"], "Po „It's the first time” używamy czasu Present Perfect."],
  ["You [powinieneś przeprosić] her for being late.", ["should apologise to", "should apologize to", "ought to apologise to", "ought to apologize to"], "Czasownik „apologise” wymaga przyimka „to” przed osobą."],
  ["I prefer tea [od kawy].", ["to coffee"], "Konstrukcja porównawcza: „prefer X to Y”."],
  ["She told us [nie wychodzić] before 6 pm.", ["not to leave", "not to go out"], "W mowie zależnej rozkaz przeczący zmieniamy na „not to + verb”."],
  ["This jacket is [zbyt droga] for me right now.", ["too expensive"], "„Too” przed przymiotnikiem oznacza nadmiar („zbyt”)."],
  ["He's been working here [od 2022 roku].", ["since 2022"], "Konkretny rok jako początek trwania czynności = „since”."],
  ["We're [przyzwyczajeni do wstawania] early.", ["used to getting up", "used to waking up"], "„Be used to” łączy się z rzeczownikiem albo formą -ing."],
  ["Neither Tom [ani Anna] wanted to stay late.", ["nor Anna"], "Spójnik korelatywny to zawsze „neither … nor”."],
  ["She spent two hours [przygotowując prezentację].", ["preparing the presentation", "preparing a presentation"], "Po „spend time” używamy formy czasownika z końcówką -ing."],
  ["I'll call you [jak tylko wrócę] home.", ["as soon as I get", "as soon as I come", "as soon as I return"], "Po „as soon as” w zdaniu o przyszłości używamy Present Simple."],
  ["The bridge [zostanie zbudowany] next year.", ["will be built"], "Strona bierna w Future Simple: will be + III forma."],
];

const E8_TRANSLATE_RAW = [
  ["My sister [lubi pływać] in summer.", ["likes swimming", "likes to swim"], "Po „like” możemy użyć formy -ing (najczęstsza na E8)."],
  ["We [byliśmy w kinie] yesterday evening.", ["were at the cinema", "went to the cinema"], "Przeszły czasownik „być” dla „we” to „were”, a miejsce to „at the cinema”."],
  ["There [są dwie książki] on the desk.", ["are two books"], "Konstrukcja „there are” służy do liczby mnogiej."],
  ["I'm [starszy niż] my cousin.", ["older than"], "Stopień wyższy krótkiego przymiotnika: + -er + than."],
  ["She [nie ma] a bike yet.", ["doesn't have", "does not have", "hasn't got", "has not got"], "W Present Simple dla „she” przeczenie tworzymy z „doesn't”."],
  ["Can you [mi pomóc] with this box?", ["help me"], "Po „can” używamy podstawowej formy czasownika i zaimka „me”."],
  ["They [grają w piłkę] right now.", ["are playing football", "are playing soccer"], "„Right now” wskazuje na czas Present Continuous."],
  ["I want [kupić nową grę] this week.", ["to buy a new game"], "Po „want” zawsze stawiamy „to + bezokolicznik”."],
  ["He goes to school [autobusem].", ["by bus"], "Środki transportu łączymy z przyimkiem „by” (bez „a/the”)."],
  ["My birthday is [w maju].", ["in May"], "Z nazwami miesięcy używamy przyimka „in”."],
  ["The lesson starts [o dziewiątej].", ["at nine", "at nine o'clock", "at 9", "at 9 o'clock", "at 9:00"], "Przed dokładną godziną stawiamy „at”."],
  ["We meet [w soboty] at the park.", ["on Saturdays"], "Z dniami tygodnia używamy przyimka „on”."],
  ["She [nie poszła] to the party last night.", ["didn't go", "did not go"], "Przeczenie w Past Simple: didn't + forma podstawowa."],
  ["How [dużo mleka] do we need?", ["much milk"], "„Milk” jest niepoliczalne, więc pytamy „how much”."],
  ["How [wielu przyjaciół] did you invite?", ["many friends"], "„Friends” to rzeczownik policzalny — pytamy „how many”."],
  ["I've [nigdy nie byłem] to London.", ["never been"], "Doświadczenia życiowe: Present Perfect + never + been to."],
  ["This bag is [najcięższa] of all.", ["the heaviest"], "Stopień najwyższy: the + y → iest."],
  ["Please [otwórz okno], it's warm here.", ["open the window"], "Tryb rozkazujący to podstawowa forma czasownika."],
  ["I'm going [odwiedzić dziadka] tomorrow.", ["to visit grandpa", "to visit my grandpa", "to visit grandfather", "to visit my grandfather"], "Konstrukcja „be going to + czasownik” wyraża plany."],
  ["She speaks English [bardzo dobrze].", ["very well"], "Przysłówek od „good” to nieregularne „well”."],
  ["My dog is [pod stołem].", ["under the table"], "Przyimek „under” oznacza „pod”."],
  ["We [zostaniemy] at home if it rains.", ["will stay", "'ll stay"], "W pierwszym okresie warunkowym główna część ma „will + verb”."],
  ["He [zawsze wstaje] at seven o'clock.", ["always gets up", "always wakes up"], "Przysłówek „always” stoi przed głównym czasownikiem."],
  ["There [nie ma cukru] in my tea.", ["isn't any sugar", "is no sugar", "is not any sugar"], "„Sugar” jest niepoliczalne — w przeczeniu używamy „isn't any”."],
  ["Let's [pójdźmy na spacer] after lunch.", ["go for a walk", "take a walk"], "Po „let's” stawiamy bezokolicznik bez „to”."],
  ["Is there a bank [obok szkoły]?", ["next to the school", "near the school"], "„Next to” = tuż obok, „near” = blisko."],
  ["I [zgubiłem klucze] yesterday.", ["lost my keys"], "Czasownik „lose” ma nieregularną formę przeszłą „lost”."],
  ["She's wearing [czerwoną sukienkę].", ["a red dress"], "Przed liczbą pojedynczą policzalną stawiamy „a”."],
  ["You [musisz posprzątać] your room today.", ["must clean", "have to clean", "must tidy", "have to tidy"], "Obowiązek lub polecenie: must / have to + verb."],
  ["What [zamierzasz robić] this weekend?", ["are you going to do"], "Pytanie o plan: Are you going to + czasownik?"],
  ["I enjoy [czytanie komiksów] before bed.", ["reading comics"], "Po „enjoy” stawiamy zawsze czasownik z -ing."],
  ["The shop is [między bankiem a pocztą].", ["between the bank and the post office"], "„Between A and B” oznacza „między A i B”."],
  ["He [nie umie pływać] yet.", ["can't swim", "cannot swim"], "Umiejętność w przeczeniu wyrażamy przez „can't”."],
  ["We [przeprowadziliśmy się] here two years ago.", ["moved"], "Słówko „ago” zawsze wymaga czasu Past Simple."],
  ["That film was [nudniejszy niż] the book.", ["more boring than"], "Dłuższe przymiotniki stopniujemy z „more … than”."],
  ["I usually [jem śniadanie] at seven thirty.", ["have breakfast", "eat breakfast"], "Posiłki łączymy z „have” bez przedimka (have breakfast)."],
];

// --- PRZYIMKI I KOLOKACJE (bank pytań, po 3 na dzień z rotacją + kolejnością bez powtórek w zestawie) ---
const MATURA_PREP_BANK = [
  { s: "She is responsible ___ organizing the charity event.", o: ["for", "of", "at", "with"], a: 0, e: "responsible for something = odpowiedzialny za coś." },
  { s: "Are you interested ___ modern architecture?", o: ["on", "in", "at", "about"], a: 1, e: "interested in = zainteresowany czymś." },
  { s: "He apologized ___ arriving late to the interview.", o: ["to", "for", "of", "with"], a: 1, e: "apologize for + rzeczownik/-ing (przeprosić za coś)." },
  { s: "My plan depends ___ the weather this weekend.", o: ["from", "of", "on", "in"], a: 2, e: "depend on = zależeć od (nigdy from)." },
  { s: "She is afraid ___ speaking in front of a crowd.", o: ["of", "from", "with", "about"], a: 0, e: "afraid of = bać się czegoś." },
  { s: "I insisted ___ paying for the coffee myself.", o: ["at", "in", "on", "to"], a: 2, e: "insist on doing sth = nalegać na zrobienie czegoś." },
  { s: "He congratulated her ___ passing the driving test.", o: ["for", "on", "with", "at"], a: 1, e: "congratulate someone on something = gratulować komuś czegoś." },
  { s: "We arrived ___ the train station just in time.", o: ["in", "on", "at", "to"], a: 2, e: "arrive at (budynek/stacja/lotnisko), arrive in (miasto/kraj)." },
  { s: "Please turn ___ the volume — it's too loud.", o: ["down", "off", "over", "out"], a: 0, e: "turn down = ściszyć; turn up = podgłośnić." },
  { s: "I ran ___ an old friend at the bookshop.", o: ["after", "into", "over", "away"], a: 1, e: "run into someone = przypadkiem kogoś spotkać." },
  { s: "This dress is very similar ___ the one you bought.", o: ["with", "from", "to", "as"], a: 2, e: "similar to = podobny do." },
  { s: "She is proud ___ her brother's achievements.", o: ["of", "for", "about", "with"], a: 0, e: "proud of = dumny z." },
  { s: "We have to deal ___ a few unexpected problems.", o: ["about", "for", "with", "on"], a: 2, e: "deal with = radzić sobie z czymś / zajmować się czymś." },
  { s: "Don't blame me ___ forgetting the tickets!", o: ["on", "for", "about", "with"], a: 1, e: "blame someone for something = obwiniać kogoś za coś." },
  { s: "He succeeded ___ finishing the marathon.", o: ["at", "on", "in", "with"], a: 2, e: "succeed in doing something = odnieść sukces w czymś." },
  { s: "The museum is famous ___ its ancient paintings.", o: ["of", "with", "for", "about"], a: 2, e: "famous for = słynny z czegoś." },
  { s: "Can you take care ___ the plants while I'm away?", o: ["of", "for", "about", "after"], a: 0, e: "take care of = zaopiekować się (tak jak look after)." },
  { s: "She prefers cycling ___ taking the bus.", o: ["than", "over", "to", "from"], a: 2, e: "prefer A to B = woleć A od B." },
  { s: "He didn't participate ___ the final debate.", o: ["at", "on", "in", "to"], a: 2, e: "participate in = brać udział w." },
  { s: "I'm tired ___ hearing the same excuse every day.", o: ["with", "from", "of", "at"], a: 2, e: "tired of = zmęczony czymś (znudzony)." },
  { s: "She decided to give ___ eating fast food.", o: ["out", "up", "in", "away"], a: 1, e: "give up = rzucić nawyk / poddać się." },
  { s: "He always complains ___ the noisy neighbours.", o: ["for", "about", "with", "on"], a: 1, e: "complain about = narzekać na coś." },
  { s: "Make sure you submit your essay ___ Monday.", o: ["by", "until", "since", "at"], a: 0, e: "by Monday = najpóźniej do poniedziałku (deadline)." },
  { s: "The new café opened ___ the corner of Oak Street.", o: ["in", "at", "on", "by"], a: 2, e: "on the corner of (skrzyżowanie/róg ulicy)." },
  { s: "I'm really grateful ___ all your help this week.", o: ["with", "to", "for", "about"], a: 2, e: "grateful for something (to someone)." },
  { s: "She's married ___ a doctor from Gdańsk.", o: ["with", "to", "by", "at"], a: 1, e: "married to someone = być czyimś małżonkiem." },
  { s: "Who is going to look ___ the luggage?", o: ["after", "at", "for", "up"], a: 0, e: "look after = pilnować / opiekować się." },
  { s: "Please fill ___ this registration form.", o: ["up", "in", "on", "off"], a: 1, e: "fill in / fill out = wypełnić formularz." },
  { s: "We ran ___ of milk, so I'll go to the shop.", o: ["out", "away", "off", "down"], a: 0, e: "run out of = skończyć się (zapas)." },
  { s: "I can't put ___ with this noise any longer.", o: ["on", "off", "up", "out"], a: 2, e: "put up with = znosić, tolerować coś." },
  { s: "You should prevent water ___ leaking under the door.", o: ["to", "of", "from", "with"], a: 2, e: "prevent someone/something from doing sth." },
  { s: "She is capable ___ working under pressure.", o: ["of", "for", "to", "in"], a: 0, e: "capable of + -ing = zdolny do czegoś." },
  { s: "Let's focus ___ the most important task first.", o: ["at", "in", "on", "for"], a: 2, e: "focus on / concentrate on = skupić się na." },
  { s: "He kept putting ___ his dentist appointment.", o: ["up", "off", "down", "away"], a: 1, e: "put off = odkładać na później." },
  { s: "This coat protects you ___ the cold wind.", o: ["of", "from", "about", "by"], a: 1, e: "protect from = chronić przed." },
  { s: "They borrowed a tent ___ their neighbour.", o: ["to", "of", "from", "by"], a: 2, e: "borrow from (pożyczyć od kogoś), lend to (pożyczyć komuś)." },
];

const E8_PREP_BANK = [
  { s: "We have English ___ Monday and Wednesday.", o: ["in", "on", "at", "to"], a: 1, e: "Przed dniami tygodnia używamy „on”." },
  { s: "My birthday is ___ October.", o: ["in", "on", "at", "of"], a: 0, e: "Przed miesiącami używamy „in”." },
  { s: "The film starts ___ 7 o'clock.", o: ["in", "on", "at", "to"], a: 2, e: "Przed dokładną godziną zawsze stawiamy „at”." },
  { s: "She goes to school ___ bike.", o: ["in", "on", "with", "by"], a: 3, e: "Środki transportu łączymy z „by” (by bike, by bus)." },
  { s: "I'm good ___ drawing animals.", o: ["in", "at", "on", "for"], a: 1, e: "good at = dobry w czymś." },
  { s: "He is interested ___ football.", o: ["on", "at", "in", "of"], a: 2, e: "interested in = zainteresowany czymś." },
  { s: "Please listen ___ the teacher carefully.", o: ["at", "to", "for", "on"], a: 1, e: "listen to = słuchać kogoś/czegoś." },
  { s: "The cat is hiding ___ the bed.", o: ["under", "into", "from", "to"], a: 0, e: "under = pod." },
  { s: "Look ___ that cute puppy over there!", o: ["on", "in", "at", "to"], a: 2, e: "look at = spojrzeć na." },
  { s: "I'm waiting ___ my best friend outside.", o: ["to", "for", "at", "on"], a: 1, e: "wait for = czekać na." },
  { s: "We went to the mountains ___ winter.", o: ["in", "on", "at", "by"], a: 0, e: "Z porami roku używamy „in” (in winter, in summer)." },
  { s: "The bank is ___ the bakery and the park.", o: ["among", "under", "between", "next"], a: 2, e: "between A and B = między dwoma miejscami." },
  { s: "My grandparents live ___ a small village.", o: ["at", "in", "on", "to"], a: 1, e: "live in a village/city = mieszkać we wsi/mieście." },
  { s: "Turn ___ the lights when you leave the room.", o: ["off", "up", "in", "at"], a: 0, e: "turn off = wyłączyć światło." },
  { s: "She is afraid ___ big spiders.", o: ["from", "with", "of", "at"], a: 2, e: "afraid of = bać się czegoś." },
  { s: "Let's go ___ a walk after dinner.", o: ["to", "for", "on", "in"], a: 1, e: "go for a walk = pójść na spacer." },
  { s: "I usually wake ___ at seven.", o: ["on", "in", "up", "off"], a: 2, e: "wake up = obudzić się." },
  { s: "Please put your books ___ the desk.", o: ["on", "at", "to", "for"], a: 0, e: "on the desk = na biurku (powierzchnia)." },
  { s: "We are meeting ___ the weekend.", o: ["in", "at", "to", "from"], a: 1, e: "at the weekend (BrE) = w weekend." },
  { s: "He went to bed ___ midnight.", o: ["in", "on", "at", "for"], a: 2, e: "at midnight / at noon / at night." },
  { s: "Can you look ___ my keys? I can't find them.", o: ["at", "after", "for", "up"], a: 2, e: "look for = szukać czegoś." },
  { s: "I wrote a card ___ my mum for her birthday.", o: ["at", "for", "of", "in"], a: 1, e: "for my mum = dla mojej mamy." },
  { s: "The library is next ___ the sports hall.", o: ["to", "at", "of", "by"], a: 0, e: "next to = tuż obok." },
  { s: "He is talking ___ his new classmate.", o: ["at", "to", "for", "on"], a: 1, e: "talk to someone = rozmawiać z kimś." },
  { s: "Don't forget to pay ___ the ticket.", o: ["to", "at", "for", "by"], a: 2, e: "pay for something = zapłacić za coś." },
  { s: "We travelled to Italy ___ plane.", o: ["on", "by", "with", "in"], a: 1, e: "by plane = samolotem." },
  { s: "Are you ready ___ the school trip?", o: ["to", "with", "for", "at"], a: 2, e: "ready for = gotowy na." },
  { s: "She stayed ___ home because she was sick.", o: ["at", "to", "in", "on"], a: 0, e: "stay at home = zostać w domu." },
  { s: "Our bus arrived ___ Kraków at 10 am.", o: ["at", "on", "in", "to"], a: 2, e: "arrive in + miasto/kraj." },
  { s: "I usually read books ___ the evening.", o: ["on", "in", "at", "by"], a: 1, e: "in the morning / afternoon / evening." },
  { s: "She smiled ___ me and waved goodbye.", o: ["to", "at", "on", "for"], a: 1, e: "smile at someone = uśmiechnąć się do kogoś." },
  { s: "Please sit down and open your book ___ page 12.", o: ["in", "on", "at", "to"], a: 2, e: "at page 12 = na stronie 12." },
  { s: "He comes ___ a big family.", o: ["of", "from", "by", "at"], a: 1, e: "come from = pochodzić z." },
  { s: "Thanks ___ inviting me to your party!", o: ["of", "to", "for", "with"], a: 2, e: "thanks for + rzeczownik/-ing." },
  { s: "There is a nice poster ___ the wall.", o: ["in", "on", "at", "by"], a: 1, e: "on the wall = na ścianie." },
  { s: "We need to get ___ the bus at the next stop.", o: ["off", "away", "out", "over"], a: 0, e: "get off the bus = wysiąść z autobusu." },
];

// --- ZNAJDŹ BŁĄD (4 fragmenty, dokładnie 1 błędny + poprawka) ---
const MATURA_ERROR_BANK = [
  { p: ["I", "am living", "in Warsaw", "since 2021."], b: 1, f: "have lived / have been living", e: "Z „since 2021” używamy czasu Present Perfect, nie Present Continuous." },
  { p: ["She suggested", "me to take", "an earlier train", "to Gdańsk."], b: 1, f: "taking / that I take", e: "Po „suggest” nie stawiamy dopełnienia + „to” — używamy -ing lub zdania z „that”." },
  { p: ["If I", "will see", "Tom tomorrow,", "I'll tell him."], b: 1, f: "see", e: "W pierwszym okresie warunkowym po „if” nie stawiamy „will”." },
  { p: ["He", "mustn't", "wear a suit", "at the office — jeans are fine."], b: 1, f: "doesn't have to", e: "„Mustn't” to zakaz; brak obowiązku wyrażamy przez „doesn't have to”." },
  { p: ["Despite of", "the heavy rain,", "we enjoyed", "the concert."], b: 0, f: "Despite", e: "Po „despite” nigdy nie stawiamy „of” (używamy „despite” albo „in spite of”)." },
  { p: ["Can you", "tell me", "where is", "the nearest bank?"], b: 2, f: "where the nearest bank is", e: "W pytaniu pośrednim obowiązuje szyk zdania twierdzącego." },
  { p: ["I look forward", "to hear", "from you", "next week."], b: 1, f: "to hearing", e: "Po „look forward to” występuje forma czasownika z końcówką -ing." },
  { p: ["There are", "less students", "in the library", "on Fridays."], b: 1, f: "fewer students", e: "Dla rzeczowników policzalnych (students) używamy „fewer”, nie „less”." },
  { p: ["My sister", "is married with", "an engineer", "from Poznań."], b: 1, f: "is married to", e: "Poprawna kolokacja to „be married to someone”." },
  { p: ["He gave me", "an useful advice", "before my", "job interview."], b: 1, f: "useful advice / a useful tip", e: "„Advice” jest niepoliczalne — nie łączymy go z przedimkiem „a/an”." },
  { p: ["I've been", "to Paris", "two years", "ago."], b: 0, f: "I went", e: "Określenie „two years ago” wymaga czasu Past Simple." },
  { p: ["The exam", "was more easy", "than we", "expected."], b: 1, f: "was easier", e: "Krótkie przymiotniki zakończone na -y stopniujemy przez -ier." },
  { p: ["She asked me", "if I can", "help her", "with the luggage."], b: 1, f: "if I could", e: "W mowie zależnej po czasie przeszłym cofamy „can” do „could”." },
  { p: ["We didn't", "enjoy the movie", "because it was", "very bored."], b: 3, f: "very boring", e: "„Boring” opisuje rzecz (nudny film), a „bored” uczucie osoby." },
  { p: ["He promised", "calling me", "as soon as", "he arrived."], b: 1, f: "to call me", e: "Po „promise” zawsze stawiamy pełny bezokolicznik „to + verb”." },
  { p: ["Everybody", "in our team", "have finished", "their part."], b: 2, f: "has finished", e: "Zaimek „everybody” łączy się zawsze z czasownikiem w liczbie pojedynczej." },
  { p: ["I'm not used", "to drive", "on the left side", "of the road."], b: 1, f: "to driving", e: "W konstrukcji „be used to” (być przyzwyczajonym) używamy formy -ing." },
  { p: ["This book", "was wrote", "by a Polish", "author in 1995."], b: 1, f: "was written", e: "W stronie biernej potrzebujemy trzeciej formy czasownika (written)." },
  { p: ["You had better", "to leave now", "or you'll miss", "the bus."], b: 1, f: "leave now", e: "Po „had better” używamy gołego bezokolicznika bez „to”." },
  { p: ["She speaks", "English", "very fluent", "after living in Dublin."], b: 2, f: "very fluently", e: "Czynność (speaks) określamy przysłówkiem „fluently”, nie przymiotnikiem." },
  { p: ["I prefer", "reading books", "than watching", "TV series."], b: 2, f: "to watching", e: "Po „prefer” używamy przyimka „to” (prefer A to B)." },
  { p: ["He didn't", "went to school", "yesterday because", "of a cold."], b: 1, f: "go to school", e: "Po operatorze „didn't” zawsze stawiamy formę podstawową czasownika." },
  { p: ["We don't have", "enough chairs", "for so much", "guests."], b: 2, f: "for so many", e: "„Guests” to rzeczownik policzalny — mówimy „so many”." },
  { p: ["She avoided", "to answer", "the reporter's", "question."], b: 1, f: "answering", e: "Po „avoid” zawsze używamy gerundu (-ing)." },
  { p: ["Neither Paul", "nor his friends", "was ready", "for the quiz."], b: 2, f: "were ready", e: "W konstrukcji „neither… nor…” orzeczenie uzgadniamy z bliższym podmiotem (his friends → were)." },
  { p: ["I wish I", "would have", "more time", "to read books."], b: 1, f: "had", e: "Po „I wish” o teraźniejszości używamy czasu Past Simple (had)." },
  { p: ["Unless you", "don't hurry,", "we'll miss", "the opening."], b: 1, f: "hurry", e: "„Unless” już znaczy „jeśli nie” — nie dodajemy drugiego przeczenia." },
  { p: ["It's the", "most cheapest", "hotel in", "the city centre."], b: 1, f: "cheapest", e: "Nie łączymy „most” z końcówką -est." },
  { p: ["She made me", "to clean", "the kitchen", "before dinner."], b: 1, f: "clean", e: "Po „make someone” używamy gołego bezokolicznika bez „to”." },
  { p: ["The police", "is looking", "for the missing", "bicycle."], b: 1, f: "are looking", e: "Rzeczownik „police” zawsze łączy się z czasownikiem w liczbie mnogiej." },
  { p: ["I have", "a lot of", "informations about", "the exchange."], b: 2, f: "information about", e: "„Information” jest niepoliczalne i nie ma końcówki -s." },
  { p: ["He asked", "where did", "I buy", "those trainers."], b: 1, f: "where I bought", e: "W mowie zależnej używamy szyku twierdzącego bez operatora „did”." },
  { p: ["This is", "the boy", "which won", "the science contest."], b: 2, f: "who / that won", e: "W odniesieniu do osób używamy zaimka „who” lub „that”." },
  { p: ["By the time", "he arrived,", "we already left", "the station."], b: 2, f: "had already left", e: "Czynność wcześniejsza w przeszłości wymaga Past Perfect." },
  { p: ["Although", "he was tired,", "but he finished", "the essay."], b: 2, f: "he finished", e: "Nie łączymy spójników „although” i „but” w jednym zdaniu." },
  { p: ["She is", "much more", "taller than", "her cousin."], b: 1, f: "much taller", e: "Nie łączymy „more” ze stopniem wyższym na -er." },
];

const E8_ERROR_BANK = [
  { p: ["She", "don't like", "carrots", "in her soup."], b: 1, f: "doesn't like", e: "Dla he/she/it przeczenie w Present Simple to „doesn't”." },
  { p: ["We", "goed to the zoo", "last Saturday", "with our class."], b: 1, f: "went to the zoo", e: "„Go” jest czasownikiem nieregularnym — w Past Simple to „went”." },
  { p: ["There is", "five apples", "in the bowl", "on the table."], b: 0, f: "There are", e: "W liczbie mnogiej używamy konstrukcji „There are”." },
  { p: ["My brother", "is more tall", "than me", "now."], b: 1, f: "is taller", e: "Krótki przymiotnik „tall” stopniujemy przez -er: „taller”." },
  { p: ["I have", "a homework", "to finish", "before dinner."], b: 1, f: "homework / some homework", e: "„Homework” jest niepoliczalne — bez przedimka „a”." },
  { p: ["He", "plays tennis", "on the moment", "in the park."], b: 2, f: "at the moment / is playing", e: "Poprawny zwrot to „at the moment” (z czasem Present Continuous)." },
  { p: ["They", "was very happy", "after winning", "the match."], b: 1, f: "were very happy", e: "Dla „they” forma przeszła od „be” to „were”." },
  { p: ["Can you", "to open", "the window,", "please?"], b: 1, f: "open", e: "Po czasowniku modalnym „can” nie stawiamy „to”." },
  { p: ["I didn't", "bought anything", "at the shopping", "centre."], b: 1, f: "buy anything", e: "Po „didn't” wracamy do podstawowej formy czasownika („buy”)." },
  { p: ["She is", "born", "in Gdańsk", "in 2012."], b: 0, f: "She was", e: "Narodziny to przeszłość — mówimy „was born”." },
  { p: ["How many", "water", "do you drink", "every day?"], b: 0, f: "How much", e: "„Water” jest niepoliczalne — pytamy „How much”." },
  { p: ["Look!", "The dog", "runs", "after the ball."], b: 2, f: "is running", e: "„Look!” sygnalizuje czynność dziejącą się teraz (Present Continuous)." },
  { p: ["I go", "to school", "with bus", "every morning."], b: 2, f: "by bus", e: "Środki transportu łączymy z „by”: by bus, by train." },
  { p: ["My birthday", "is on", "July", "this year."], b: 1, f: "is in", e: "Z samymi nazwami miesięcy używamy przyimka „in”." },
  { p: ["He bought", "two new", "pair of", "childs' shoes."], b: 3, f: "children's shoes", e: "Liczba mnoga od „child” to nieregularne „children” (bez -s)." },
  { p: ["He", "don't watch", "TV late", "on school nights."], b: 1, f: "doesn't watch", e: "W 3. osobie liczby pojedynczej mówimy „doesn't watch”." },
  { p: ["We will", "going to visit", "our aunt", "next week."], b: 0, f: "We are", e: "Konstrukcja planów to „be going to” (nie „will going to”)." },
  { p: ["I", "never eat", "fish — I hate", "them."], b: 3, f: "it", e: "„Fish” jako jedzenie jest niepoliczalne — zastępujemy zaimkiem „it”." },
  { p: ["This is", "the most fast", "car in", "the whole race."], b: 1, f: "the fastest", e: "Stopień najwyższy krótkiego przymiotnika to „the + -est”." },
  { p: ["Did you", "seen my", "new blue", "pencil case?"], b: 1, f: "see my", e: "Po „Did” zawsze używamy formy podstawowej („see”)." },
  { p: ["There isn't", "some milk", "left in", "the fridge."], b: 1, f: "any milk", e: "W przeczeniach używamy „any”, a nie „some”." },
  { p: ["She writes", "very good", "in English", "class."], b: 1, f: "very well", e: "Przysłówek opisujący sposób wykonania czynności to „well”." },
  { p: ["He", "always is", "late for", "the first lesson."], b: 1, f: "is always", e: "Po czasowniku „be” przysłówek „always” stoi za nim." },
  { p: ["I enjoy", "to listen", "to music", "with friends."], b: 1, f: "listening", e: "Po „enjoy” zawsze używamy czasownika z końcówką -ing." },
  { p: ["My mum", "works like", "a nurse in", "a local hospital."], b: 1, f: "works as", e: "Gdy podajemy zawód, używamy „work as” (nie „like”)." },
  { p: ["How old", "is your", "brother? — He", "has twelve years."], b: 3, f: "is twelve (years old)", e: "Wiek podajemy z czasownikiem „be”, nie „have”." },
  { p: ["I want", "buy a", "new jacket", "for winter."], b: 1, f: "to buy a", e: "Po „want” zawsze stawiamy „to” + bezokolicznik." },
  { p: ["There are", "two big", "mouses in", "the cartoon."], b: 2, f: "mice in", e: "Liczba mnoga od „mouse” jest nieregularna: „mice”." },
  { p: ["She is", "good in", "maths and", "history."], b: 1, f: "good at", e: "Poprawny zwrot to „good at” (dobry w czymś)." },
  { p: ["We didn't", "saw the", "new film", "at the cinema."], b: 1, f: "see the", e: "Po „didn't” czasownik wraca do formy podstawowej." },
  { p: ["He", "have got", "a cute", "black puppy."], b: 1, f: "has got", e: "Dla „he/she/it” używamy „has got”." },
  { p: ["Let's go", "to home", "because it's", "getting dark."], b: 1, f: "home", e: "W zwrocie „go home” nie używamy przyimka „to”." },
  { p: ["This book", "is more", "interesting that", "the old one."], b: 2, f: "interesting than", e: "Do porównań używamy „than”, a nie „that”." },
  { p: ["They", "are playing", "football every", "Saturday morning."], b: 1, f: "play", e: "Powtarzające się czynności („every Saturday”) opisujemy w Present Simple." },
  { p: ["I must", "to finish", "my project", "today."], b: 1, f: "finish", e: "Po „must” nie stawiamy „to”." },
  { p: ["Whose", "are these", "blue jeans? —", "It's mine."], b: 3, f: "They're mine", e: "Słowo „jeans” występuje zawsze w liczbie mnogiej." },
];

// --- CZASY GRAMATYCZNE (bank pytań, po 3 na dzień) ---
const MATURA_TENSE_BANK = [
  { s: "Right now, my dad ___ dinner in the kitchen.", o: ["cooks", "is cooking", "cooked", "has cooked"], a: 1, t: "Present Continuous", e: "„Right now” = czynność w trakcie mówienia." },
  { s: "She ___ in Kraków since she was ten.", o: ["lives", "lived", "has lived", "is living"], a: 2, t: "Present Perfect", e: "„Since + punkt w czasie” łączy przeszłość z teraźniejszością." },
  { s: "By the time we arrived, the concert ___.", o: ["already started", "had already started", "has already started", "starts"], a: 1, t: "Past Perfect", e: "Czynność wcześniejsza niż inna czynność w przeszłości (arrived)." },
  { s: "Water ___ at 100 degrees Celsius.", o: ["boil", "is boiling", "boils", "boiled"], a: 2, t: "Present Simple", e: "Prawa przyrody i fakty zawsze opisujemy w Present Simple." },
  { s: "I ___ him while I was walking to school.", o: ["met", "was meeting", "have met", "meet"], a: 0, t: "Past Simple", e: "Krótsze wydarzenie (met) przerwało dłuższą czynność (was walking)." },
  { s: "This time tomorrow, we ___ to Spain.", o: ["fly", "will fly", "will be flying", "flew"], a: 2, t: "Future Continuous", e: "„This time tomorrow” wskazuje na czynność w toku w przyszłości." },
  { s: "If it rains, we ___ the picnic.", o: ["cancel", "will cancel", "would cancel", "cancelled"], a: 1, t: "1st Conditional", e: "Realny warunek: If + Present Simple → will + verb." },
  { s: "If I were you, I ___ for the scholarship.", o: ["apply", "will apply", "would apply", "applied"], a: 2, t: "2nd Conditional", e: "Hipotetyczna rada: If + Past Simple → would + verb." },
  { s: "She ___ to London three times so far.", o: ["went", "has been", "was", "is going"], a: 1, t: "Present Perfect", e: "„Three times so far” = doświadczenia do tej pory." },
  { s: "Look at those dark clouds! It ___ rain.", o: ["will", "is going to", "shall", "goes to"], a: 1, t: "be going to", e: "Prognoza oparta na widocznym dowodzie (chmury)." },
  { s: "I ___ my keys yesterday, so I had to wait outside.", o: ["have lost", "lost", "lose", "was losing"], a: 1, t: "Past Simple", e: "Konkretny moment w przeszłości („yesterday”) = Past Simple." },
  { s: "They ___ football when it suddenly started snowing.", o: ["played", "have played", "were playing", "are playing"], a: 2, t: "Past Continuous", e: "Dłuższe tło w przeszłości wyrażamy w Past Continuous." },
  { s: "By next June, I ___ all my final exams.", o: ["finish", "will finish", "will have finished", "finished"], a: 2, t: "Future Perfect", e: "„By + termin w przyszłości” = czynność ukończona przed tym momentem." },
  { s: "My new laptop ___ in 2024.", o: ["was made", "is make", "made", "has made"], a: 0, t: "Passive (Past Simple)", e: "Strona bierna w przeszłości: was/were + III forma." },
  { s: "How long ___ you ___ English?", o: ["do / learn", "are / learning", "have / been learning", "did / learn"], a: 2, t: "Present Perfect Cont.", e: "Pytanie o czas trwania czynności trwającej nadal." },
  { s: "He usually ___ tea, but today he ___ coffee.", o: ["drinks / is drinking", "is drinking / drinks", "drank / drinks", "drinks / drinks"], a: 0, t: "Present Simple vs Cont.", e: "Nawyk (usually) vs wyjątek dziejący się dziś (today)." },
  { s: "As soon as she ___ home, she'll text us.", o: ["will get", "gets", "got", "is getting"], a: 1, t: "Time Clause", e: "Po „as soon as” o przyszłości używamy Present Simple." },
  { s: "I haven't seen my cousin ___ last Christmas.", o: ["for", "since", "ago", "from"], a: 1, t: "Present Perfect", e: "„Last Christmas” to konkretny punkt startowy → „since”." },
  { s: "While Tom ___ the salad, Mia was setting the table.", o: ["made", "was making", "has made", "makes"], a: 1, t: "Past Continuous", e: "Dwie równoległe czynności w przeszłości po „while”." },
  { s: "If she had studied harder, she ___ the test.", o: ["would pass", "passed", "would have passed", "will pass"], a: 2, t: "3rd Conditional", e: "Nierealna przeszłość: had + III forma → would have + III forma." },
  { s: "The house ___ every five years.", o: ["paints", "is painted", "painted", "was painting"], a: 1, t: "Passive (Present)", e: "Regularnie powtarzana czynność bierna: is + III forma." },
  { s: "I promise I ___ anyone your secret.", o: ["don't tell", "won't tell", "am not telling", "didn't tell"], a: 1, t: "Future Simple", e: "Obietnice wyrażamy za pomocą „will / won't”." },
  { s: "She ___ just ___ her project!", o: ["has / finished", "did / finish", "is / finishing", "was / finished"], a: 0, t: "Present Perfect", e: "„Just” (właśnie) łączy się z Present Perfect." },
  { s: "Our train ___ at 6:45 tomorrow morning.", o: ["will leave", "leaves", "is going leave", "left"], a: 1, t: "Present Simple (timetable)", e: "Rozkłady jazdy w przyszłości zapisujemy w Present Simple." },
  { s: "We ___ our flight if we hadn't taken a taxi.", o: ["missed", "would miss", "would have missed", "will miss"], a: 2, t: "3rd Conditional", e: "Gdybanie o przeszłości: would have + III forma." },
  { s: "He told me he ___ the report the next day.", o: ["will finish", "would finish", "finishes", "has finished"], a: 1, t: "Reported Speech", e: "W mowie zależnej „will” cofa się do „would”." },
  { s: "I ___ in that café before it closed down.", o: ["used to work", "use to work", "am used to work", "was used to work"], a: 0, t: "used to", e: "Dawny nawyk lub stan wyrażamy przez „used to + bezokolicznik”." },
  { s: "The email ___ before noon yesterday.", o: ["was sent", "sent", "is sent", "has been sent"], a: 0, t: "Passive (Past Simple)", e: "Konkretny czas w przeszłości + strona bierna." },
  { s: "She ___ for three hours, so she needs a break.", o: ["studies", "has been studying", "studied", "is study"], a: 1, t: "Present Perfect Cont.", e: "Czynność trwa od pewnego czasu i widać jej skutek teraz." },
  { s: "I'm sure the team ___ the final match.", o: ["wins", "will win", "won", "has won"], a: 1, t: "Future Simple", e: "Opinia o przyszłości po „I'm sure” → „will”." },
  { s: "When I entered the room, everyone ___ at me.", o: ["stared", "was staring", "has stared", "stares"], a: 1, t: "Past Continuous", e: "Dłuższa czynność trwająca w momencie wejścia (entered)." },
  { s: "A new bridge ___ near our school right now.", o: ["builds", "is building", "is being built", "was built"], a: 2, t: "Passive (Present Cont.)", e: "Strona bierna w trakcie wykonywania: is being + III forma." },
  { s: "I ___ him since he moved to London.", o: ["didn't see", "haven't seen", "don't see", "wasn't seeing"], a: 1, t: "Present Perfect", e: "Po „since” mamy Past Simple, a w zdaniu głównym Present Perfect." },
  { s: "What ___ you do if you won a million zlotys?", o: ["will", "would", "did", "do"], a: 1, t: "2nd Conditional", e: "Hipotetyczna sytuacja w teraźniejszości/przyszłości." },
  { s: "He asked whether I ___ the book yet.", o: ["read", "had read", "have read", "am reading"], a: 1, t: "Reported Speech", e: "W mowie zależnej Present Perfect cofa się do Past Perfect." },
  { s: "Tomorrow at noon, I ___ my final exam.", o: ["write", "wrote", "will be writing", "have written"], a: 2, t: "Future Continuous", e: "Czynność w trakcie w konkretnym momencie w przyszłości." },
];

const E8_TENSE_BANK = [
  { s: "Look! The children ___ in the garden.", o: ["play", "are playing", "played", "plays"], a: 1, t: "Present Continuous", e: "„Look!” oznacza, że coś dzieje się właśnie teraz." },
  { s: "My mum always ___ coffee in the morning.", o: ["drink", "is drinking", "drinks", "drank"], a: 2, t: "Present Simple", e: "Nawyk + he/she/it → dodajemy końcówkę -s." },
  { s: "We ___ our grandma last Sunday.", o: ["visit", "visited", "have visited", "are visiting"], a: 1, t: "Past Simple", e: "„Last Sunday” to zakończona przeszłość." },
  { s: "I ___ a new bike tomorrow. It's my plan!", o: ["buy", "bought", "am going to buy", "buys"], a: 2, t: "be going to", e: "Wyraźny plan na przyszłość = am/is/are going to." },
  { s: "___ you ever been to Zakopane?", o: ["Did", "Do", "Are", "Have"], a: 3, t: "Present Perfect", e: "Pytanie o doświadczenie życiowe („ever”) = Have you ever…?" },
  { s: "She ___ TV when I knocked on the door.", o: ["watched", "was watching", "is watching", "watches"], a: 1, t: "Past Continuous", e: "Czynność trwająca w momencie, gdy wydarzyło się coś innego." },
  { s: "They ___ to London two years ago.", o: ["moved", "move", "have moved", "are moving"], a: 0, t: "Past Simple", e: "„Ago” zawsze wskazuje na Past Simple." },
  { s: "Wait! I ___ you carry those bags.", o: ["help", "am helping", "will help", "helped"], a: 2, t: "Future Simple", e: "Spontaniczna decyzja i pomoc → „will”." },
  { s: "He ___ like spicy food.", o: ["don't", "doesn't", "isn't", "didn't"], a: 1, t: "Present Simple", e: "Przeczenie dla „he” w Present Simple to „doesn't”." },
  { s: "What ___ you ___ yesterday after school?", o: ["do / do", "did / did", "did / do", "have / done"], a: 2, t: "Past Simple", e: "W pytaniu z „did” czasownik wraca do formy podstawowej." },
  { s: "Listen! Somebody ___ the piano upstairs.", o: ["plays", "played", "is playing", "has played"], a: 2, t: "Present Continuous", e: "„Listen!” = czynność dzieje się w tej chwili." },
  { s: "She has lived here ___ five years.", o: ["since", "for", "ago", "from"], a: 1, t: "Present Perfect", e: "„For” używamy przed długością okresu czasu (five years)." },
  { s: "If it's sunny tomorrow, we ___ to the lake.", o: ["go", "will go", "went", "are going"], a: 1, t: "1st Conditional", e: "If + Present Simple → will + czasownik." },
  { s: "I ___ my homework yet.", o: ["didn't finish", "don't finish", "haven't finished", "am not finishing"], a: 2, t: "Present Perfect", e: "„Yet” na końcu przeczenia wymaga Present Perfect." },
  { s: "We usually ___ football on Fridays.", o: ["play", "plays", "are playing", "played"], a: 0, t: "Present Simple", e: "Regularne czynności („usually”) = Present Simple." },
  { s: "Where ___ you born?", o: ["are", "did", "was", "were"], a: 3, t: "Past Simple", e: "Pytanie o narodziny: Where were you born?" },
  { s: "At 8 pm yesterday, I ___ dinner.", o: ["ate", "was eating", "eat", "am eating"], a: 1, t: "Past Continuous", e: "Konkretna godzina w przeszłości = czynność w trakcie." },
  { s: "Tom ___ to school by bus every day.", o: ["go", "goes", "going", "is going"], a: 1, t: "Present Simple", e: "Dla „Tom” (he) czasownik dostaje -es: „goes”." },
  { s: "Don't worry, I ___ be late!", o: ["won't", "don't", "am not", "didn't"], a: 0, t: "Future Simple", e: "Obietnica w przeczeniu: „won't” (will not)." },
  { s: "She ___ just arrived at the station.", o: ["did", "is", "has", "was"], a: 2, t: "Present Perfect", e: "„Just” łączy się z have/has + III forma." },
  { s: "We ___ a test next Tuesday — we've studied a lot.", o: ["have", "are having", "had", "has"], a: 1, t: "Present Continuous (future)", e: "Ustalony termin w bliskiej przyszłości." },
  { s: "My dad ___ his phone yesterday.", o: ["breaks", "break", "broke", "has broken"], a: 2, t: "Past Simple", e: "Nieregularna forma przeszła od „break” to „broke”." },
  { s: "Does your sister ___ English well?", o: ["speaks", "speaking", "speak", "spoke"], a: 2, t: "Present Simple", e: "Po „does” czasownik nie ma już końcówki -s." },
  { s: "I've known Mia ___ 2020.", o: ["for", "since", "in", "ago"], a: 1, t: "Present Perfect", e: "Konkretny rok jako początek = „since”." },
  { s: "They ___ in Gdańsk every summer.", o: ["stays", "stay", "are staying", "stayed"], a: 1, t: "Present Simple", e: "Regularny nawyk (every summer) = Present Simple." },
  { s: "I ___ my bike yesterday afternoon.", o: ["ride", "rode", "have ridden", "am riding"], a: 1, t: "Past Simple", e: "Forma przeszła od „ride” to „rode”." },
  { s: "Look at the sky — it ___ soon!", o: ["is going to snow", "snows", "snowed", "has snowed"], a: 0, t: "be going to", e: "Przewidywanie oparte na tym, co widzimy (chmury)." },
  { s: "___ she watching the match right now?", o: ["Does", "Do", "Is", "Are"], a: 2, t: "Present Continuous", e: "Pytanie w Present Continuous dla „she” zaczynamy od „Is”." },
  { s: "We ___ already seen that cartoon twice.", o: ["did", "are", "have", "has"], a: 2, t: "Present Perfect", e: "„Already” + „we” → „have”." },
  { s: "He ___ swimming when it started to rain.", o: ["was", "is", "were", "has"], a: 0, t: "Past Continuous", e: "Dla „he” w Past Continuous używamy „was” + -ing." },
  { s: "My friends ___ at the party last night.", o: ["was", "were", "are", "been"], a: 1, t: "Past Simple", e: "Liczba mnoga (friends) w przeszłości = „were”." },
  { s: "I think Poland ___ the game tomorrow.", o: ["wins", "will win", "won", "is win"], a: 1, t: "Future Simple", e: "Po „I think” o przyszłości używamy „will”." },
  { s: "Where ___ your best friend live?", o: ["do", "does", "is", "are"], a: 1, t: "Present Simple", e: "Pytanie dla 3. osoby liczby pojedynczej = „does”." },
  { s: "She ___ a nice letter to her grandma now.", o: ["writes", "is writing", "wrote", "has written"], a: 1, t: "Present Continuous", e: "„Now” oznacza czynność trwającą obecnie." },
  { s: "We ___ any pizza yesterday.", o: ["didn't eat", "don't eat", "haven't eaten", "wasn't eating"], a: 0, t: "Past Simple", e: "Przeczenie w Past Simple: didn't + forma podstawowa." },
  { s: "___ they going to join the art club?", o: ["Do", "Will", "Are", "Have"], a: 2, t: "be going to", e: "Pytanie z „going to” dla „they” zaczyna się od „Are”." },
];

// --- E-MAIL DNIA (CKE) ---
const EMAIL_TOPICS = [
  ["Szkolny dzień sportu", "opowiedz, w jakiej konkurencji brałeś udział", "opisz, jak reagowali koledzy i nauczyciele", "zaproponuj wspólny trening w weekend"],
  ["Nowe hobby", "wyjaśnij, dlaczego zacząłeś się tym interesować", "opisz swój pierwszy sukces albo zabawną wpadkę", "zapytaj kolegę o jego ostatnie zajęcie po szkole"],
  ["Weekendowa wycieczka", "napisz, dokąd pojechałeś i z kim", "opisz miejsce, które najbardziej ci się spodobało", "poleć przyjacielowi jedną atrakcję z tej podróży"],
  ["Nowy telefon lub laptop", "wyjaśnij, dlaczego musiałeś wymienić sprzęt", "podaj jedną zaletę i jedną wadę nowego urządzenia", "poproś o polecenie przydatnej aplikacji"],
  ["Koncert lub kino", "napisz, na jakim wydarzeniu byłeś w zeszłym tygodniu", "podziel się swoją opinią o muzyce albo fabule", "zaproponuj wyjście razem następnym razem"],
  ["Pomoc w nauce", "napisz, z jakim przedmiotem masz teraz kłopot", "opisz, jak próbujesz nadrobić zaległości", "poproś kolegę o krótką radę lub notatki"],
  ["Wiosenne porządki w pokoju", "opisz, co postanowiłeś zmienić w swoim pokoju", "wspomnij, jaką rzecz oddałeś lub znalazłeś", "zapytaj o opinię na temat nowego wystroju"],
  ["Kurs językowy online", "wyjaśnij, czemu zapisałeś się na kurs", "napisz, co podoba ci się w lekcjach najbardziej", "zachęć adresata do wspólnej nauki"],
  ["Gotowanie w domu", "napisz, jakie danie przygotowałeś ostatnio", "opisz reakcję rodziny po spróbowaniu", "przekaż krótką wskazówkę z przepisu"],
  ["Wolontariat w schronisku", "napisz, jak trafiłeś na tę akcję", "opisz jedno zadanie, które wykonywałeś", "zapytaj, czy kolega chciałby dołączyć w sobotę"],
  ["Zmiana planu spotkania", "przeproś za konieczność zmiany terminu", "wyjaśnij powód opóźnienia lub kolizji planów", "zaproponuj dwa nowe terminy"],
  ["Wymarzona praca wakacyjna", "napisz, gdzie chciałbyś pracować w wakacje", "uzasadnij, czemu ta praca do ciebie pasuje", "zapytaj o plany wakacyjne kolegi"],
  ["Recenzja książki lub serialu", "podaj tytuł, który ostatnio skończyłeś", "napisz, co najbardziej cię zaskoczyło", "wyjaśnij, komu poleciłbyś ten tytuł"],
  ["Deszczowy weekend", "opisz, co popsuło twoje plany na świeżym powietrzu", "napisz, jak ostatecznie spędziłeś czas", "zapytaj o pogodę w mieście przyjaciela"],
  ["Rowerem do szkoły", "wyjaśnij, czemu zacząłeś jeździć rowerem", "opisz jedną zaletę takiego dojazdu", "zaproponuj wspólną trasę po lekcjach"],
  ["Urodziny przyjaciela", "napisz, jaką niespodziankę przygotowaliście", "opisz atmosferę podczas spotkania", "podziękuj za pomysł na prezent"],
  ["Wymiana uczniowska", "napisz, co najbardziej ciekawi cię w szkole za granicą", "opisz krótką obawę związaną z wyjazdem", "zapytaj o radę dotyczącą pakowania"],
  ["Zdrowy styl życia", "napisz, jaki nawyk postanowiłeś zmienić", "opisz, jak idzie ci po pierwszym tygodniu", "podaj sposób na utrzymanie motywacji"],
  ["Szkolny kiermasz charytatywny", "napisz, co sprzedawała twoja klasa", "opisz, ile osób przyszło na wydarzenie", "powiedz, na jaki cel trafiły zebrane pieniądze"],
  ["Przeprowadzka do nowego mieszkania", "wyjaśnij, czemu twoja rodzina się przeprowadziła", "opisz swój nowy pokój", "zaproś kolegę na odwiedziny"],
  ["Zgubiona rzecz w autobusie", "opisz, co zgubiłeś i kiedy", "napisz, jak próbowałeś to odzyskać", "poproś przyjaciela o radę, co jeszcze zrobić"],
  ["Nowy zwierzak w domu", "przedstaw swojego pupila i jego imię", "opisz jedną zabawną sytuację z nim", "zapytaj kolegę, czy lubi zwierzęta"],
  ["Praca w projekcie grupowym", "opisz temat szkolnego projektu", "napisz, jak podzieliliście zadania", "wyraź swoją opinię o współpracy"],
  ["Wycieczka do muzeum", "napisz, jakie muzeum odwiedziliście", "opisz eksponat, który zrobił na tobie wrażenie", "poleć to miejsce innemu uczniowi"],
  ["Nauka gry na instrumencie", "napisz, na jakim instrumencie chcesz grać", "wyjaśnij, co sprawia ci największą trudność", "zapytaj o ulubioną muzykę adresata"],
  ["Nowy regulamin w szkole", "opisz jedną zasadę, która właśnie się zmieniła", "napisz, czy uczniom się ona podoba", "wyraź własne zdanie na ten temat"],
  ["Zakupy na prezent", "wyjaśnij, dla kogo szukasz prezentu", "opisz dwa pomysły, nad którymi się zastanawiasz", "poproś kolegę o pomoc w wyborze"],
  ["Ferie zimowe", "opisz, jak spędziłeś ostatnie ferie", "wspomnij o najciekawszym dniu", "zapytaj o plany przyjaciela na następne wakacje"],
  ["Zepsuty rower", "wyjaśnij, co stało się z rowerem", "opisz, jak dotarłeś potem do domu", "zapytaj, czy kolega zna dobry serwis"],
  ["Konkurs szkolny", "napisz, w jakim konkursie wziąłeś udział", "opisz swoje przygotowania", "pochwal się wynikiem lub doświadczeniem"],
  ["Dzień bez telefonu", "wyjaśnij, czemu spróbowałeś takiego wyzwania", "napisz, jak się czułeś bez powiadomień", "zachęć kolegę do podobnego testu"],
  ["Nowy nauczyciel", "opisz, jakiego przedmiotu uczy nowy nauczyciel", "napisz, jak wyglądają pierwsze lekcje", "wyraź swoją opinię o jego stylu nauczania"],
  ["Wspólne wyjście na łyżwy", "zaproponuj termin i miejsce spotkania", "napisz, co warto zabrać ze sobą", "zapytaj, czy kolega ma własne łyżwy"],
  ["Oszczędzanie pieniędzy", "napisz, na co obecnie odkładasz", "opisz swój sposób na oszczędzanie", "poproś o sprawdzoną wskazówkę"],
  ["Pokaz talentów w szkole", "opisz występ, który najbardziej ci się podobał", "napisz, jak reagowała publiczność", "zaproponuj przygotowanie numeru za rok"],
  ["Wspólna nauka przed sprawdzianem", "zaproponuj przedmiot i dzień wspólnej powtórki", "napisz, jakie notatki przyniesiesz", "zapytaj, czy spotkanie może być u kolegi"],
];

function pick3(bank, dayIdx, salt) {
  const len = bank.length;
  const offsets = [0, 11, 23];
  return offsets.map((off) => bank[(dayIdx + off + salt) % len]);
}

export function buildEnglishDataset(level = "matura") {
  const isE8 = level === "e8";
  const transRaw = isE8 ? E8_TRANSLATE_RAW : MATURA_TRANSLATE_RAW;
  const prepBank = isE8 ? E8_PREP_BANK : MATURA_PREP_BANK;
  const errBank = isE8 ? E8_ERROR_BANK : MATURA_ERROR_BANK;
  const tenseBank = isE8 ? E8_TENSE_BANK : MATURA_TENSE_BANK;

  return ENGLISH_DATES.map((date, idx) => {
    const [tSentence, tAnswers, tNote] = transRaw[idx % transRaw.length];
    const eTopic = EMAIL_TOPICS[idx % EMAIL_TOPICS.length];
    const errItem = errBank[idx % errBank.length];
    const nextErrItem = errBank[(idx + 11) % errBank.length];

    const minWords = isE8 ? 50 : 80;
    const maxWords = isE8 ? 120 : 130;
    const levelLabel = isE8 ? "A2/A2+" : "B1/B1+";

    return {
      date,
      translate: { sentence: tSentence, answers: tAnswers, note: tNote },
      prepositions: pick3(prepBank, idx, isE8 ? 2 : 0),
      errors: [errItem, nextErrItem],
      tenses: pick3(tenseBank, idx, isE8 ? 1 : 0),
      email: {
        title: eTopic[0],
        level: levelLabel,
        minWords,
        maxWords,
        greeting: isE8 ? "Hi Alex," : "Hi Sam,",
        signoff: isE8 ? "Best wishes,\nXYZ" : "Take care,\nXYZ",
        bullets: [eTopic[1], eTopic[2], eTopic[3]],
        requirements: [
          `Odnieś się do wszystkich 3 podpunktów: ${eTopic[1]}; ${eTopic[2]}; ${eTopic[3]}.`,
          `Zachowaj spójny, naturalny styl nieformalnego e-maila (${minWords}–${maxWords} słów).`,
          "Zadbaj o poprawność gramatyczną, słownictwo na poziomie " + levelLabel + " oraz podpis XYZ.",
        ],
        sample: isE8
          ? `Hi Alex,\n\nThanks for your last message! I'm writing to tell you about something great that happened this week. I took part in a school event with my friends and it was really fun. Everyone laughed, cheered and helped each other all afternoon. At first I felt a bit shy, but soon I started enjoying every minute of it. Next weekend I want to try it again, maybe with you too. What are your plans for Saturday? Write back soon!\n\nBest wishes,\nXYZ`
          : `Hi Sam,\n\nHope you're doing well! I wanted to drop you a quick message to tell you how things have been going lately. Last week I tried something completely new and it turned out much better than I expected. At first I was a little unsure whether I would manage, especially because there were a few tricky moments, but everyone was super supportive and we ended up having a great laugh. Overall, it taught me a lot and gave me more confidence for the future. How about catching up this weekend? Let me know when you're free and we can plan something together.\n\nTake care,\nXYZ`,
      },
    };
  });
}

const MATURA_DATA = buildEnglishDataset("matura");
const E8_DATA = buildEnglishDataset("e8");

export function getAllEnglishDays(level = "matura") {
  return level === "e8" ? E8_DATA : MATURA_DATA;
}

export function getEnglishDay(level, date) {
  const list = level === "e8" ? E8_DATA : MATURA_DATA;
  return list.find((d) => d.date === date) || list[0];
}

export function getAvailableEnglishDates(level, todayStr) {
  const list = level === "e8" ? E8_DATA : MATURA_DATA;
  const open = list.filter((d) => d.date <= todayStr).map((d) => d.date).reverse();
  return open.length ? open : [list[0].date];
}

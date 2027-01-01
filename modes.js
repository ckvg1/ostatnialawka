// modes.js – Wisielec, Hasło dnia (Wordle), Kto to powiedział?, Oś czasu
import { deterministicShuffle, TIMELINE_MATURA_FALLBACK } from "./timeline-data.js";
// Jak w Wordle: litera dostaje "near" tylko tyle razy, ile jeszcze występuje w haśle.
export function scoreGuess(guess, target) {
  const marks = Array(target.length).fill("miss");
  const left = {};
  [...target].forEach((ch, i) => {
    if (guess[i] === ch) marks[i] = "hit";
    else left[ch] = (left[ch] || 0) + 1;
  });
  [...guess].forEach((ch, i) => {
    if (marks[i] !== "hit" && left[ch] > 0) {
      marks[i] = "near";
      left[ch]--;
    }
  });
  return marks;
}

const POLISH_ALPHA = "AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ".split("");

const QUOTE_MATURA_FALLBACK = [
  {
    publish_date: "2026-12-24",
    title: "Matura · Lektura obowiązkowa",
    payload: {
      text: "„Ja kocham cały naród! — objąłem w ramiona / Wszystkie przeszłe i przyszłe jego pokolenia…”",
      options: [
        "Konrad w „Dziadach” cz. III Adama Mickiewicza",
        "Stanisław Wokulski w „Lalce” Bolesława Prusa",
        "Cezary Baryka w „Przedwiośniu” Stefana Żeromskiego",
        "Kreon w „Antygonie” Sofoklesa",
      ],
      answer: 0,
      note: "Fragment Wielkiej Improwizacji (scena II, akt I „Dziadów” cz. III) — wyraz romantycznego prometeizmu i poczucia odpowiedzialności jednostki za los narodu.",
    },
  },
  {
    publish_date: "2026-12-25",
    title: "Matura · Lektura obowiązkowa",
    payload: {
      text: "„Współkochać przyszłam, nie współnienawidzić.”",
      options: [
        "Antygona w dramacie Sofoklesa",
        "Lady Makbet w tragedii Williama Szekspira",
        "Izabela Łęcka w „Lalce” Bolesława Prusa",
        "Rachel w „Weselu” Stanisława Wyspiańskiego",
      ],
      answer: 0,
      note: "Słynna replika Antygony wobec Kreona — wyznacza granicę między prawem moralnym i miłością rodzinną a bezdusznym prawem państwowym.",
    },
  },
  {
    publish_date: "2026-12-26",
    title: "Matura · Lektura obowiązkowa",
    payload: {
      text: "„Pan Bóg już chce zgasić świeczkę, a ja muszę szybko osłonić płomień, wykorzystując Jego chwilową nieuwagę.”",
      options: [
        "Marek Edelman w reportażu „Zdążyć przed Panem Bogiem” Hanny Krall",
        "Doktor Bernard Rieux w „Dżumie” Alberta Camusa",
        "Ignacy Rzecki w „Lalce” Bolesława Prusa",
        "Szymon Gajowiec w „Przedwiośniu” Stefana Żeromskiego",
      ],
      answer: 0,
      note: "Tak Marek Edelman tłumaczy sens pracy kardiologa — „wyścig z Panem Bogiem” o uratowanie choćby jednego życia więcej.",
    },
  },
];

export async function initModes({
  supabase,
  toast,
  esc,
  onWin,
  onPractice,
  isSolved,
  today,
}) {
  const day = today();
  const { data, error } = await supabase
    .from("daily_modes")
    .select("mode,publish_date,title,payload")
    .lte("publish_date", day)
    .order("publish_date", { ascending: false });

  if (error) {
    console.warn("Błąd pobierania trybów:", error);
  }
  const rows = data || [];
  const of = (mode) => rows.filter((r) => r.mode === mode);

  renderHangman(of("hangman"), { toast, esc, onWin, onPractice, isSolved, today });
  renderWordle(of("wordle"), { toast, esc, onWin, onPractice, isSolved, today });

  const quoteMap = new Map(
    QUOTE_MATURA_FALLBACK.filter((r) => r.publish_date <= day).map((r) => [r.publish_date, r]),
  );
  of("quote").forEach((r) => quoteMap.set(r.publish_date, r));
  const mergedQuotes = [...quoteMap.values()].sort((a, b) =>
    b.publish_date.localeCompare(a.publish_date),
  );
  renderQuote(mergedQuotes, { toast, esc, onWin, onPractice, isSolved, today });

  const timelineDb = of("timeline");
  const timelineMap = new Map(
    TIMELINE_MATURA_FALLBACK.filter((r) => r.publish_date <= day).map((r) => [r.publish_date, r]),
  );
  timelineDb.forEach((r) => timelineMap.set(r.publish_date, r));
  const mergedTimeline = [...timelineMap.values()].sort((a, b) =>
    b.publish_date.localeCompare(a.publish_date),
  );

  renderTimeline(mergedTimeline, {
    toast,
    esc,
    onWin,
    onPractice,
    isSolved,
    today,
  });
}

function datesOf(list) {
  return [...new Set(list.map((r) => r.publish_date))];
}

function dateBar(list, picked, today, selectId) {
  const dates = datesOf(list);
  if (dates.length < 2) return "";
  return `<label class="date-pick">Dzień
    <select id="${selectId}" aria-label="Wybierz dzień zadania">
      ${dates
        .map(
          (d) =>
            `<option value="${d}" ${d === picked ? "selected" : ""}>${d === today ? "Dziś · " : ""}${d}</option>`,
        )
        .join("")}
    </select>
  </label>`;
}

function bindDate(host, selectId, pickedRef, draw) {
  const sel = host.querySelector("#" + selectId);
  if (!sel) return;
  sel.addEventListener("change", () => {
    pickedRef.date = sel.value;
    draw();
  });
}

function statusNote(locked, practice) {
  if (locked) {
    return `<p class="lock-note">Zaliczone na tym koncie. Jedna gra na dzień — drugi raz nie wchodzi do rankingu i nie da się jej odpalić ponownie.</p>`;
  }
  if (practice) {
    return `<p class="lock-note">Archiwum. Możesz rozwiązać, ale punkty liczą się tylko wtedy, gdy skończysz zadanie w dniu jego publikacji.</p>`;
  }
  return "";
}

/* 1. WISIELEC NA SZKOLNEJ TABLICY */
function renderHangman(list, ctx) {
  const { toast, esc, onWin, onPractice, isSolved, today } = ctx;
  const host = document.getElementById("view-hangman");
  if (!host) return;
  if (!list.length) {
    host.innerHTML = `<div class="card"><h2>Wisielec lektur</h2><p class="muted">Brak zadania na dziś.</p></div>`;
    return;
  }
  const pickedRef = {
    date:
      list.find((r) => r.publish_date === today())?.publish_date ||
      list[0].publish_date,
  };

  const draw = () => {
    const row = list.find((r) => r.publish_date === pickedRef.date) || list[0];
    const id = `hangman-${row.publish_date}`;
    const locked = isSolved(id);
    const practice = !locked && row.publish_date !== today();
    const { answer, clue, category } = row.payload;
    const word = answer.toUpperCase();
    const guessed = new Set();
    let wrong = 0;
    const maxWrong = 6;
    let done = false;

    const board = () => {
      if (locked) {
        host.innerHTML = `
          <div class="card row">
            <div>
              <span class="badge">${esc(category || "Wisielec")}</span>
              <h2>Wisielec lektur</h2>
              ${statusNote(true, false)}
            </div>
            ${dateBar(list, row.publish_date, today(), "hangman-date")}
          </div>`;
        bindDate(host, "hangman-date", pickedRef, draw);
        return;
      }
      const masked = [...word]
        .map((ch) => (ch === " " ? " " : guessed.has(ch) ? ch : "_"))
        .join(" ");

      host.innerHTML = `
        <div class="card row essay-top">
          <div>
            <span class="badge">${esc(category || "Wisielec")}</span>
            <h2>Wisielec lektur</h2>
            <p class="muted">${esc(clue)}</p>
            ${statusNote(false, practice)}
          </div>
          <div class="essay-top-side">
            ${dateBar(list, row.publish_date, today(), "hangman-date")}
            <div class="chip essay-chip">Błędy: ${wrong}/${maxWrong}</div>
          </div>
        </div>
        <div class="chalkboard">
          <svg viewBox="0 0 180 180" class="hang-svg" aria-label="Szubienica">
            <path d="M20 165 H160 M45 165 V20 H115 V40" stroke="#f4f1e6" stroke-width="5" fill="none" stroke-linecap="round"/>
            ${wrong >= 1 ? `<circle cx="115" cy="56" r="16" stroke="#f4f1e6" stroke-width="4" fill="none"/>` : ""}
            ${wrong >= 2 ? `<line x1="115" y1="72" x2="115" y2="116" stroke="#f4f1e6" stroke-width="4"/>` : ""}
            ${wrong >= 3 ? `<line x1="115" y1="84" x2="92" y2="104" stroke="#f4f1e6" stroke-width="4"/>` : ""}
            ${wrong >= 4 ? `<line x1="115" y1="84" x2="138" y2="104" stroke="#f4f1e6" stroke-width="4"/>` : ""}
            ${wrong >= 5 ? `<line x1="115" y1="116" x2="95" y2="144" stroke="#f4f1e6" stroke-width="4"/>` : ""}
            ${wrong >= 6 ? `<line x1="115" y1="116" x2="135" y2="144" stroke="#f4f1e6" stroke-width="4"/>` : ""}
          </svg>
          <div class="hang-word">${esc(masked)}</div>
        </div>
        <div class="card">
          <div class="alpha-grid">
            ${POLISH_ALPHA.map(
              (l) =>
                `<button class="kb-key ${guessed.has(l) ? (word.includes(l) ? "ok" : "bad") : ""}" data-l="${l}" ${guessed.has(l) || done ? "disabled" : ""}>${l}</button>`,
            ).join("")}
          </div>
        </div>
      `;
      bindDate(host, "hangman-date", pickedRef, draw);
      document.onkeyup = (e) => {
        if (host.classList.contains("hidden") || e.ctrlKey || e.metaKey) return;
        if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
        host.querySelector(`[data-l="${e.key.toUpperCase()}"]`)?.click();
      };

      host.querySelectorAll("[data-l]").forEach((btn) =>
        btn.addEventListener("click", () => {
          if (done) return;
          const l = btn.dataset.l;
          guessed.add(l);
          if (!word.includes(l)) wrong++;
          if ([...word].every((ch) => ch === " " || guessed.has(ch))) {
            done = true;
            if (practice) onPractice("Wisielec z archiwum — bez punktów.");
            else {
              toast("Brawo! Odgadłeś hasło.");
              onWin(id, "Wisielec lektur");
            }
          } else if (wrong >= maxWrong) {
            done = true;
            toast(`Koniec prób! Hasło to: ${word}`);
          }
          board();
        }),
      );
    };
    board();
  };
  draw();
}

function usedLetters(guesses, target) {
  const rank = { miss: 1, near: 2, hit: 3 };
  const best = {};
  guesses.forEach((g) =>
    scoreGuess(g, target).forEach((mark, i) => {
      if (!best[g[i]] || rank[mark] > rank[best[g[i]]]) best[g[i]] = mark;
    }),
  );
  return POLISH_ALPHA.map((l) => `<span class="${best[l] || ""}">${l}</span>`).join("");
}

/* 2. HASŁO DNIA (WORDLE) */
function renderWordle(list, ctx) {
  const { toast, esc, onWin, onPractice, isSolved, today } = ctx;
  const host = document.getElementById("view-wordle");
  if (!host) return;
  if (!list.length) {
    host.innerHTML = `<div class="card"><h2>Hasło dnia</h2><p class="muted">Brak hasła na dziś.</p></div>`;
    return;
  }
  const pickedRef = {
    date:
      list.find((r) => r.publish_date === today())?.publish_date ||
      list[0].publish_date,
  };

  const draw = () => {
    const row = list.find((r) => r.publish_date === pickedRef.date) || list[0];
    const id = `wordle-${row.publish_date}`;
    const locked = isSolved(id);
    const practice = !locked && row.publish_date !== today();
    const target = row.payload.answer.toUpperCase();
    const len = target.length;
    const maxTries = 6;
    const guesses = [];
    let done = false;

    const board = () => {
      if (locked) {
        host.innerHTML = `
          <div class="card">
            <span class="badge">${esc(row.title)}</span>
            <h2>Hasło dnia</h2>
            ${statusNote(true, false)}
            ${dateBar(list, row.publish_date, today(), "wordle-date")}
          </div>`;
        bindDate(host, "wordle-date", pickedRef, draw);
        return;
      }
      const rowsHtml = Array.from({ length: maxTries }, (_, r) => {
        const g = guesses[r] || "";
        const cells = Array.from({ length: len }, (_, c) => {
          const ch = g[c] || "";
          let cls = "wl-cell";
          if (r < guesses.length) cls += " " + scoreGuess(g, target)[c];
          return `<div class="${cls}">${esc(ch)}</div>`;
        }).join("");
        return `<div class="wl-row" style="grid-template-columns:repeat(${len},1fr)">${cells}</div>`;
      }).join("");

      host.innerHTML = `
        <div class="card row">
          <div>
            <span class="badge">${esc(row.title)}</span>
            <h2>Hasło dnia</h2>
            <p class="muted">Podpowiedź: ${esc(row.payload.hint || "Słowo z lektur")} (${len} liter, 6 prób).</p>
            ${statusNote(false, practice)}
          </div>
          <div>
            ${dateBar(list, row.publish_date, today(), "wordle-date")}
            <div class="chip">Próba: ${Math.min(guesses.length + (done ? 0 : 1), maxTries)}/${maxTries}</div>
          </div>
        </div>
        <div class="card wl-wrap">
          <div class="wl-board">${rowsHtml}</div>
          <p class="wl-legend"><i class="hit"></i>dobre miejsce <i class="near"></i>inne miejsce <i class="miss"></i>brak</p>
          <form id="wl-form" class="row" style="flex-wrap:nowrap;margin-top:14px">
            <input id="wl-in" type="text" maxlength="${len}" placeholder="Wpisz ${len} liter" ${done ? "disabled" : ""} />
            <button class="btn pri" type="submit" ${done ? "disabled" : ""}>Sprawdź</button>
          </form>
          <div class="wl-used" aria-label="Sprawdzone litery">${usedLetters(guesses, target)}</div>
        </div>
      `;
      bindDate(host, "wordle-date", pickedRef, draw);
      if (guesses.length && !done) host.querySelector("#wl-in").focus({ preventScroll: true });

      host.querySelector("#wl-form").onsubmit = (e) => {
        e.preventDefault();
        if (done) return;
        const val = host.querySelector("#wl-in").value.trim().toUpperCase();
        if (val.length !== len) return toast(`Wpisz dokładnie ${len} liter.`);
        guesses.push(val);
        if (val === target) {
          done = true;
          if (practice) onPractice("Hasło z archiwum — bez punktów.");
          else {
            toast("Hasło odgadnięte!");
            onWin(id, "Hasło dnia");
          }
        } else if (guesses.length >= maxTries) {
          done = true;
          toast(`Koniec prób! Hasło to: ${target}`);
        }
        board();
      };
    };
    board();
  };
  draw();
}

/* 3. KTO TO POWIEDZIAŁ? */
function renderQuote(list, ctx) {
  const { toast, esc, onWin, onPractice, isSolved, today } = ctx;
  const host = document.getElementById("view-quote");
  if (!host) return;
  if (!list.length) {
    host.innerHTML = `<div class="card"><h2>Kto to powiedział?</h2><p class="muted">Brak zagadki na dziś.</p></div>`;
    return;
  }
  const pickedRef = {
    date:
      list.find((r) => r.publish_date === today())?.publish_date ||
      list[0].publish_date,
  };

  const draw = () => {
    const row = list.find((r) => r.publish_date === pickedRef.date) || list[0];
    const id = `quote-${row.publish_date}`;
    const locked = isSolved(id);
    const practice = !locked && row.publish_date !== today();
    const { text, options, answer, note } = row.payload;
    let picked = null;

    const board = () => {
      if (locked) {
        host.innerHTML = `
          <div class="card">
            <span class="badge">${esc(row.title)}</span>
            <h2>Kto to powiedział?</h2>
            ${statusNote(true, false)}
            ${dateBar(list, row.publish_date, today(), "quote-date")}
          </div>`;
        bindDate(host, "quote-date", pickedRef, draw);
        return;
      }
      host.innerHTML = `
        <div class="card">
          <div class="row">
            <span class="badge">${esc(row.title)}</span>
            ${dateBar(list, row.publish_date, today(), "quote-date")}
          </div>
          <h2>Kto to powiedział?</h2>
          ${statusNote(false, practice)}
          <blockquote class="quote-box">${esc(text)}</blockquote>
          <div class="quote-opts">
            ${options
              .map((opt, i) => {
                let cls = "btn wide";
                if (picked !== null) {
                  if (i === answer) cls += " opt-ok";
                  else if (i === picked) cls += " opt-bad";
                }
                return `<button type="button" class="${cls}" data-i="${i}" ${picked !== null ? "disabled" : ""}>${esc(opt)}</button>`;
              })
              .join("")}
          </div>
          ${picked !== null ? `<p class="muted" style="margin-top:12px">${esc(note || "")}</p>` : ""}
        </div>
      `;
      bindDate(host, "quote-date", pickedRef, draw);

      host.querySelectorAll("[data-i]").forEach((b) =>
        b.addEventListener("click", () => {
          picked = parseInt(b.dataset.i, 10);
          if (picked === answer) {
            if (practice) onPractice("Zagadka z archiwum — bez punktów.");
            else {
              toast("Dobra odpowiedź!");
              onWin(id, "Kto to powiedział?");
            }
          } else {
            toast("To nie ta odpowiedź – sprawdź wyjaśnienie poniżej.");
          }
          board();
        }),
      );
    };
    board();
  };
  draw();
}

/* 4. OŚ CZASU */
function renderTimeline(list, ctx) {
  const { toast, esc, onWin, onPractice, isSolved, today } = ctx;
  const host = document.getElementById("view-timeline");
  if (!host) return;
  if (!list.length) {
    host.innerHTML = `<div class="card"><h2>Oś czasu</h2><p class="muted">Brak zadania na dziś.</p></div>`;
    return;
  }
  const pickedRef = {
    date:
      list.find((r) => r.publish_date === today())?.publish_date ||
      list[0].publish_date,
  };

  const draw = () => {
    const row = list.find((r) => r.publish_date === pickedRef.date) || list[0];
    const id = `timeline-${row.publish_date}`;
    const locked = isSolved(id);
    const practice = !locked && row.publish_date !== today();
    const { prompt, items, order, explanation } = row.payload;
    const current = deterministicShuffle(items, order, `${id}-${row.title}`);
    let solved = false;

    const board = () => {
      if (locked) {
        host.innerHTML = `
          <div class="card">
            <span class="badge">${esc(row.title)}</span>
            <h2>Oś czasu</h2>
            ${statusNote(true, false)}
            ${explanation ? `<div class="mm-explain ok" style="margin-top:10px"><strong>Wyjaśnienie:</strong> ${esc(explanation)}</div>` : ""}
            ${dateBar(list, row.publish_date, today(), "timeline-date")}
          </div>`;
        bindDate(host, "timeline-date", pickedRef, draw);
        return;
      }
      host.innerHTML = `
        <div class="card">
          <div class="row">
            <span class="badge">${esc(row.title)}</span>
            ${dateBar(list, row.publish_date, today(), "timeline-date")}
          </div>
          <h2>Oś czasu</h2>
          <p class="muted">${esc(prompt || "Ułóż wydarzenia od najwcześniejszego do najpóźniejszego:")}</p>
          ${statusNote(false, practice)}
          <div class="tl-list">
            ${current
              .map(
                (it, pos) => `
              <div class="tl-item">
                <span class="tl-num">${pos + 1}</span>
                <span class="tl-label">${esc(it.label)}</span>
                <div class="tl-btns">
                  <button type="button" class="btn" data-up="${pos}" aria-label="Przesuń w górę" ${pos === 0 || solved ? "disabled" : ""}>↑</button>
                  <button type="button" class="btn" data-dn="${pos}" aria-label="Przesuń w dół" ${pos === current.length - 1 || solved ? "disabled" : ""}>↓</button>
                </div>
              </div>`,
              )
              .join("")}
          </div>
          <button id="tl-check" class="btn pri wide" type="button" ${solved ? "disabled" : ""}>Sprawdź kolejność</button>
          ${solved && explanation ? `<div class="mm-explain ok" style="margin-top:10px"><strong>Idealna chronologia!</strong> ${esc(explanation)}</div>` : ""}
        </div>
      `;
      bindDate(host, "timeline-date", pickedRef, draw);

      host.querySelectorAll("[data-up]").forEach(
        (b) =>
          (b.onclick = () => {
            const p = +b.dataset.up;
            [current[p - 1], current[p]] = [current[p], current[p - 1]];
            board();
          }),
      );
      host.querySelectorAll("[data-dn]").forEach(
        (b) =>
          (b.onclick = () => {
            const p = +b.dataset.dn;
            [current[p + 1], current[p]] = [current[p], current[p + 1]];
            board();
          }),
      );
      host.querySelector("#tl-check").onclick = () => {
        const ok = current.every((it, pos) => it.idx === order[pos]);
        if (ok) {
          solved = true;
          if (practice) onPractice("Oś czasu z archiwum — bez punktów.");
          else {
            toast("Idealna chronologia!");
            onWin(id, "Oś czasu");
          }
          board();
        } else {
          toast("Jeszcze nie ta kolejność – spróbuj zamienić pozycje.");
        }
      };
    };
    board();
  };
  draw();
}

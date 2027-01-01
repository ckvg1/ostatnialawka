import {
  E8_DATES,
  E8_HANGMAN_WORDS,
  E8_WORDLE_CLEAN,
  E8_QUOTES,
  E8_CONCEPTS,
  E8_WRITING_PROMPTS,
  E8_MATH_ERRORS,
  E8_MATH_DAILY,
  E8_MATH_ESTIMATE,
  E8_CKE_INFO,
} from "./e8-data.js";
import { deterministicShuffle, TIMELINE_E8_FALLBACK } from "./timeline-data.js";

function readStore(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function writeStore(key, val) {
  try {
    if (val === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

function dayIndexFor(dateStr) {
  const idx = E8_DATES.indexOf(dateStr);
  if (idx >= 0) return idx;
  const epoch = Math.floor(new Date(`${dateStr}T12:00:00Z`).getTime() / 86400000);
  return Math.abs(epoch);
}

function pickDateList(todayStr) {
  const open = E8_DATES.filter((d) => d <= todayStr).reverse();
  return open.length ? open : [E8_DATES[0]];
}

function dateSelect(dates, picked, todayStr, id) {
  if (dates.length < 2) {
    return `<span class="mm-meta-text">${picked === todayStr ? "Dziś · " : ""}${picked}</span>`;
  }
  return `
    <label class="date-pick" for="${id}">
      <span>Dzień</span>
      <select id="${id}" aria-label="Wybierz dzień">
        ${dates.map((d) => `<option value="${d}" ${d === picked ? "selected" : ""}>${d === todayStr ? "Dziś · " : ""}${d}</option>`).join("")}
      </select>
    </label>`;
}

function statusLine(locked, practice, fromDb = false) {
  if (locked) return `<p class="lock-note">Zaliczone. Punkty za to zadanie są już zapisane.</p>`;
  if (practice) return `<p class="lock-note">Archiwum. Możesz poćwiczyć, ale punkty wpadają tylko w dniu publikacji.</p>`;
  return `<p class="mm-subnote">${fromDb ? "Zadanie dnia z bazy" : "Zadanie dnia E8"} · +100 pkt za pierwsze poprawne rozwiązanie.</p>`;
}

function createE8DbMap(rows) {
  const map = new Map();
  for (const row of rows || []) {
    if (row?.mode && row?.publish_date && row?.payload) {
      map.set(`${row.mode}:${row.publish_date}`, row.payload);
    }
  }
  return map;
}

function e8SourceLine(customSource, subjectLabel, esc) {
  const text =
    customSource ||
    `Opracowanie na podstawie Informatora CKE — Egzamin ósmoklasisty (${subjectLabel}, od 2024/2025)`;
  return `<p class="cke-source-line">Źródło: ${esc(text)} · <a href="https://cke.gov.pl/egzamin-osmoklasisty/informatory/" target="_blank" rel="noopener noreferrer">cke.gov.pl ↗</a></p>`;
}

// Wisielec E8 (język polski)
function mountE8Hangman(host, ctx) {
  if (!host) return;
  const { esc, toast, onWin, onPractice, isSolved, today } = ctx;
  let dates = pickDateList(today());
  let picked = dates[0];
  const ALPHABET = "AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ";

  const maxWrong = 6;
  let onKeyUp = null;

  function render() {
    dates = pickDateList(today());
    if (!dates.includes(picked)) picked = dates[0];
    const dbItem = ctx.dbMap?.get(`e8_pl_hangman:${picked}`);
    const fromDb = Boolean(dbItem?.word && dbItem?.clue);
    const [rawWord, clue] = fromDb
      ? [dbItem.word, dbItem.clue]
      : E8_HANGMAN_WORDS[dayIndexFor(picked) % E8_HANGMAN_WORDS.length];
    const word = String(rawWord).toUpperCase();
    const id = `e8-pl-hm-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const key = `umiesie_e8_hm_${picked}`;
    const st = readStore(key, { used: [] });
    const used = new Set(st.used);
    const wrong = [...used].filter((ch) => !word.includes(ch)).length;
    const won = [...word].every((ch) => ch === " " || used.has(ch));
    const lost = wrong >= maxWrong;
    const done = won || lost;

    const masked = [...word]
      .map((ch) => (ch === " " ? " " : used.has(ch) || lost ? ch : "_"))
      .join(" ");

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge e8-badge">E8 · Język polski</span>
          <h2>Wisielec lektur</h2>
          <p class="muted">${esc(clue)}</p>
          ${statusLine(locked, practice, fromDb)}
        </div>
        <div class="essay-top-side">
          ${dateSelect(dates, picked, today(), "e8-hm-date")}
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
          ${[...ALPHABET]
            .map((ch) => {
              const cls = used.has(ch) ? (word.includes(ch) ? "ok" : "bad") : "";
              return `<button type="button" class="kb-key ${cls}" data-hm="${ch}" ${used.has(ch) || done ? "disabled" : ""}>${ch}</button>`;
            })
            .join("")}
        </div>
        ${
          done
            ? `<p class="mm-explain ${won ? "ok" : "warn"}" style="margin-top:14px">${
                won ? `Brawo! Odgadłeś hasło: <b>${esc(word)}</b>.` : `Koniec prób! Hasło to: <b>${esc(word)}</b>.`
              }</p>`
            : ""
        }
        ${e8SourceLine(dbItem?.source, "język polski", esc)}
      </div>
    `;
    host.querySelector("#e8-hm-date")?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });
    host.querySelectorAll("[data-hm]").forEach((b) =>
      b.addEventListener("click", () => {
        if (done) return;
        used.add(b.dataset.hm);
        writeStore(key, { used: [...used] });
        const nowWrong = [...used].filter((ch) => !word.includes(ch)).length;
        const nowWon = [...word].every((ch) => ch === " " || used.has(ch));
        if (nowWon) {
          if (practice) onPractice?.("Wisielec z archiwum — bez punktów.");
          else if (!locked) {
            toast("Brawo! Odgadłeś hasło.");
            onWin(id, "Wisielec (E8)", 100);
          } else toast("Brawo! Odgadłeś hasło.");
        } else if (nowWrong >= maxWrong) {
          toast(`Koniec prób! Hasło to: ${word}`);
        }
        render();
      }),
    );
  }

  onKeyUp = (e) => {
    if (host.classList.contains("hidden") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName || "")) return;
    const ch = String(e.key || "").toUpperCase();
    if (!ALPHABET.includes(ch)) return;
    host.querySelector(`[data-hm="${ch}"]`)?.click();
  };
  document.addEventListener("keyup", onKeyUp);

  render();
  return { refresh: render };
}

// Hasło dnia E8 (język polski)
function mountE8Wordle(host, ctx) {
  if (!host) return;
  const { esc, toast, onWin, onPractice, isSolved, today } = ctx;
  let dates = pickDateList(today());
  let picked = dates[0];

  function scoreGuess(guess, target) {
    const res = Array(5).fill("miss");
    const left = {};
    for (let i = 0; i < 5; i++) {
      if (guess[i] === target[i]) res[i] = "hit";
      else left[target[i]] = (left[target[i]] || 0) + 1;
    }
    for (let i = 0; i < 5; i++) {
      if (res[i] === "hit") continue;
      if (left[guess[i]] > 0) {
        res[i] = "near";
        left[guess[i]]--;
      }
    }
    return res;
  }

  function render() {
    dates = pickDateList(today());
    if (!dates.includes(picked)) picked = dates[0];
    const dbItem = ctx.dbMap?.get(`e8_pl_wordle:${picked}`);
    const fromDb = Boolean(dbItem?.word && dbItem?.clue);
    const [rawTarget, clue] = fromDb
      ? [dbItem.word, dbItem.clue]
      : E8_WORDLE_CLEAN[dayIndexFor(picked) % E8_WORDLE_CLEAN.length];
    const target = String(rawTarget).toUpperCase();
    const id = `e8-pl-wl-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const key = `umiesie_e8_wl_${picked}`;
    const st = readStore(key, { guesses: [], done: false, won: false });

    let rows = "";
    for (let r = 0; r < 6; r++) {
      const g = st.guesses[r] || "";
      const sc = g ? scoreGuess(g, target) : null;
      let cells = "";
      for (let c = 0; c < 5; c++) cells += `<div class="wl-cell ${sc ? sc[c] : ""}">${g[c] || ""}</div>`;
      rows += `<div class="wl-row">${cells}</div>`;
    }

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge e8-badge">E8 · Język polski</span>
          <h2>Hasło dnia</h2>
          <p class="muted">Odgadnij 5-literowe pojęcie lub słowo z lektur E8.</p>
          ${statusLine(locked, practice, fromDb)}
        </div>
        ${dateSelect(dates, picked, today(), "e8-wl-date")}
      </div>
      <div class="card wl-wrap en-wl-card">
        <div class="wl-board en-wl-board">${rows}</div>
        <div class="en-wl-input-row">
          <input id="e8-wl-in" class="en-text-in" type="text" maxlength="5" autocomplete="off" placeholder="5 liter (np. ${target[0]}…)" ${st.done ? "disabled" : ""} />
          <button id="e8-wl-go" type="button" class="btn pri" ${st.done ? "disabled" : ""}>Sprawdź</button>
        </div>
        ${
          st.done
            ? `<p class="mm-explain ${st.won ? "ok" : "warn"}" style="margin-top:12px"><b>${esc(target)}</b> — ${esc(clue)}</p>`
            : ""
        }
        ${e8SourceLine(dbItem?.source, "język polski", esc)}
      </div>
    `;
    host.querySelector("#e8-wl-date")?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });
    const submit = () => {
      if (st.done) return;
      const g = (host.querySelector("#e8-wl-in")?.value || "").trim().toUpperCase();
      if (!/^[A-ZĄĆĘŁŃÓŚŹŻ]{5}$/.test(g)) return toast("Wpisz dokładnie 5 liter.");
      st.guesses.push(g);
      if (g === target) {
        st.done = true;
        st.won = true;
        writeStore(key, st);
        if (practice) onPractice?.("Odgadnięte (archiwum).");
        else if (!locked) onWin(id, "Hasło dnia (E8)", 100);
        else toast(`Zgadłeś: ${target}!`);
      } else if (st.guesses.length >= 6) {
        st.done = true;
        st.won = false;
        writeStore(key, st);
      } else {
        writeStore(key, st);
      }
      render();
    };
    host.querySelector("#e8-wl-go")?.addEventListener("click", submit);
    host.querySelector("#e8-wl-in")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      }
    });
  }
  render();
  return { refresh: render };
}

// Kto to powiedział E8
function mountE8Quotes(host, ctx) {
  if (!host) return;
  const { esc, toast, onWin, onPractice, isSolved, today } = ctx;
  let dates = pickDateList(today());
  let picked = dates[0];

  function render() {
    dates = pickDateList(today());
    if (!dates.includes(picked)) picked = dates[0];
    const dbItem = ctx.dbMap?.get(`e8_pl_quote:${picked}`);
    const fromDb = Boolean(dbItem?.q && dbItem?.a && Array.isArray(dbItem?.o));
    const item = fromDb ? dbItem : E8_QUOTES[dayIndexFor(picked) % E8_QUOTES.length];
    const id = `e8-pl-quote-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const key = `umiesie_e8_qt_${picked}`;
    const st = readStore(key, { pick: null });
    const done = st.pick !== null;
    const ok = st.pick === item.a;

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge e8-badge">E8 · Język polski</span>
          <h2>Kto to powiedział?</h2>
          <p class="muted">Cytaty i bohaterowie z listy lektur obowiązkowych E8.</p>
          ${statusLine(locked, practice, fromDb)}
        </div>
        ${dateSelect(dates, picked, today(), "e8-qt-date")}
      </div>
      <div class="card">
        <blockquote class="essay-sample-text">${esc(item.q)}</blockquote>
        <div class="quote-opts" style="display:grid;gap:8px;margin-top:12px">
          ${item.o
            .map((opt) => {
              const cls = done ? (opt === item.a ? "opt-ok" : opt === st.pick ? "opt-bad" : "") : "";
              return `<button type="button" class="btn ${cls}" data-qt="${esc(opt)}" ${done ? "disabled" : ""}>${esc(opt)}</button>`;
            })
            .join("")}
        </div>
        ${done ? `<p class="mm-explain ${ok ? "ok" : "warn"}" style="margin-top:12px">${ok ? "Trafione!" : "Poprawna odpowiedź: <b>" + esc(item.a) + "</b>."}</p>` : ""}
        ${e8SourceLine(dbItem?.source, "język polski — lektury obowiązkowe", esc)}
      </div>
    `;
    host.querySelector("#e8-qt-date")?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });
    host.querySelectorAll("[data-qt]").forEach((b) =>
      b.addEventListener("click", () => {
        const val = b.dataset.qt;
        writeStore(key, { pick: val });
        if (val === item.a) {
          if (practice) onPractice?.("Dobrze! Archiwum bez punktów.");
          else if (!locked) onWin(id, "Kto to powiedział? (E8)", 100);
          else toast("Brawo!");
        }
        render();
      }),
    );
  }
  render();
  return { refresh: render };
}

// Oś czasu E8 (wydarzenia z lektur obowiązkowych)
function mountE8Timeline(host, ctx) {
  if (!host) return;
  const { esc, toast, onWin, onPractice, isSolved, today } = ctx;
  let picked = null;
  let current = null;
  let currentKey = "";

  function getMergedList() {
    const todayStr = today();
    const byDate = new Map();
    for (const row of TIMELINE_E8_FALLBACK) {
      if (row.publish_date <= todayStr) byDate.set(row.publish_date, row);
    }
    if (ctx.dbRowsByMode?.e8_timeline) {
      for (const row of ctx.dbRowsByMode.e8_timeline) {
        if (
          row?.publish_date <= todayStr &&
          Array.isArray(row?.payload?.items) &&
          Array.isArray(row?.payload?.order) &&
          row.payload.items.length >= 2
        ) {
          byDate.set(row.publish_date, row);
        }
      }
    }
    const list = [...byDate.values()].sort((a, b) => b.publish_date.localeCompare(a.publish_date));
    return list.length ? list : [TIMELINE_E8_FALLBACK[0]];
  }

  function render() {
    const todayStr = today();
    const list = getMergedList();
    const dates = list.map((r) => r.publish_date);
    if (!picked || !dates.includes(picked)) {
      picked = dates.includes(todayStr) ? todayStr : dates[0];
    }
    const row = list.find((r) => r.publish_date === picked) || list[0];
    const fromDb = Boolean(ctx.dbMap?.get(`e8_timeline:${row.publish_date}`));
    const { prompt, items, order, explanation } = row.payload;
    const id = `e8-pl-timeline-${row.publish_date}`;
    const locked = isSolved(id);
    const practice = !locked && row.publish_date !== todayStr;
    const storeKey = `umiesie_e8_tl_${row.publish_date}`;
    const st = readStore(storeKey, { solved: false });
    const solved = locked || Boolean(st.solved);

    const k = `${id}-${row.title}`;
    if (currentKey !== k || !current || current.length !== items.length) {
      current = deterministicShuffle(items, order, k);
      currentKey = k;
    }

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge e8-badge">E8 · ${esc(row.title || "Oś czasu")}</span>
          <h2>Oś czasu</h2>
          <p class="muted">${esc(prompt || "Ułóż wydarzenia z lektury od najwcześniejszego do najpóźniejszego:")}</p>
          ${statusLine(locked, practice, fromDb)}
        </div>
        ${dateSelect(dates, picked, todayStr, "e8-tl-date")}
      </div>
      <div class="card">
        ${
          solved
            ? `<ol class="tl-list" style="list-style:none;padding:0;margin:0">
                ${order
                  .map(
                    (idx, pos) => `
                  <li class="tl-item">
                    <span class="tl-num">${pos + 1}</span>
                    <span class="tl-label">${esc(items[idx])}</span>
                  </li>`,
                  )
                  .join("")}
              </ol>
              ${explanation ? `<div class="mm-explain ok" style="margin-top:12px"><strong>Poprawna chronologia:</strong> ${esc(explanation)}</div>` : ""}`
            : `<div class="tl-list">
                ${current
                  .map(
                    (it, pos) => `
                  <div class="tl-item">
                    <span class="tl-num">${pos + 1}</span>
                    <span class="tl-label">${esc(it.label)}</span>
                    <div class="tl-btns">
                      <button type="button" class="btn" data-e8-up="${pos}" aria-label="Przesuń w górę" ${pos === 0 ? "disabled" : ""}>↑</button>
                      <button type="button" class="btn" data-e8-dn="${pos}" aria-label="Przesuń w dół" ${pos === current.length - 1 ? "disabled" : ""}>↓</button>
                    </div>
                  </div>`,
                  )
                  .join("")}
              </div>
              <button id="e8-tl-check" class="btn pri wide" type="button">Sprawdź kolejność</button>`
        }
        ${e8SourceLine(row.payload?.source, "język polski — lektury obowiązkowe", esc)}
      </div>
    `;

    host.querySelector("#e8-tl-date")?.addEventListener("change", (e) => {
      picked = e.target.value;
      currentKey = "";
      render();
    });
    host.querySelectorAll("[data-e8-up]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = Number(b.dataset.e8Up);
        if (p <= 0) return;
        [current[p - 1], current[p]] = [current[p], current[p - 1]];
        render();
      }),
    );
    host.querySelectorAll("[data-e8-dn]").forEach((b) =>
      b.addEventListener("click", () => {
        const p = Number(b.dataset.e8Dn);
        if (p >= current.length - 1) return;
        [current[p + 1], current[p]] = [current[p], current[p + 1]];
        render();
      }),
    );
    host.querySelector("#e8-tl-check")?.addEventListener("click", () => {
      const ok = current.every((it, pos) => it.idx === order[pos]);
      if (ok) {
        writeStore(storeKey, { solved: true });
        if (practice) onPractice?.("Oś czasu E8 z archiwum — bez punktów.");
        else if (!locked) {
          toast("Idealna chronologia!");
          onWin(id, "Oś czasu (E8)", 100);
        } else {
          toast("Idealna chronologia!");
        }
        render();
      } else {
        toast("Jeszcze nie ta kolejność — spróbuj zamienić pozycje.");
      }
    });
  }

  render();
  return { refresh: render };
}

// Pojęcie i wypowiedź E8
function mountE8PolishStudy(host, ctx) {
  if (!host) return;
  const { esc, toast, onWin, onPractice, isSolved, today } = ctx;
  let dates = pickDateList(today());
  let picked = dates[0];

  function render() {
    dates = pickDateList(today());
    if (!dates.includes(picked)) picked = dates[0];
    const dbItem = ctx.dbMap?.get(`e8_pl_study:${picked}`);
    const fromDbConcept = Boolean(dbItem?.term && dbItem?.def);
    const fromDbWrite = Boolean(dbItem?.writing?.topic && dbItem?.writing?.form);
    const fromDb = fromDbConcept || fromDbWrite;
    const [cat, term, def] = fromDbConcept
      ? [dbItem.cat || "Pojęcie", dbItem.term, dbItem.def]
      : E8_CONCEPTS[dayIndexFor(picked) % E8_CONCEPTS.length];
    const w = fromDbWrite
      ? dbItem.writing
      : E8_WRITING_PROMPTS[dayIndexFor(picked) % E8_WRITING_PROMPTS.length];
    const id = `e8-pl-study-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const key = `umiesie_e8_pl_study_${picked}`;
    const draft = readStore(key, "");

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge e8-badge">E8 · ${esc(cat)}</span>
          <h2>Pojęcie i wypowiedź E8</h2>
          <p class="muted">Powtórz kluczowe pojęcie i poćwicz krótką formę egzaminacyjną.</p>
          ${statusLine(locked, practice, fromDb)}
        </div>
        ${dateSelect(dates, picked, today(), "e8-st-date")}
      </div>
      <div class="card">
        <div class="mm-kicker">Pojęcie dnia</div>
        <div class="concept-term">${esc(term)}</div>
        <p>${esc(def)}</p>
      </div>
      <div class="card">
        <span class="badge e8-badge">${esc(w.form)}</span>
        <h3 style="margin:8px 0 6px">Krótkie zadanie pisemne</h3>
        <p>${esc(w.topic)}</p>
        <p class="muted" style="font-size:13px">${esc(w.hint)}</p>
        <textarea id="e8-pl-draft" class="essay-textarea concept-textarea" rows="5" maxlength="1400" placeholder="Zapisz swoją odpowiedź (min. 20 słów, aby zaliczyć ćwiczenie dnia)…">${esc(draft)}</textarea>
        <div class="actions essay-actions">
          <button type="button" id="e8-pl-save" class="btn pri">Zatwierdź i zgarnij punkty</button>
        </div>
        ${e8SourceLine(dbItem?.source, "język polski — wypowiedź pisemna", esc)}
      </div>
    `;
    host.querySelector("#e8-st-date")?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });
    const ta = host.querySelector("#e8-pl-draft");
    ta?.addEventListener("input", () => writeStore(key, ta.value));
    host.querySelector("#e8-pl-save")?.addEventListener("click", () => {
      const words = (ta?.value || "").trim().split(/\s+/).filter(Boolean).length;
      if (words < 20) return toast("Napisz przynajmniej 20 słów, aby zaliczyć ćwiczenie.");
      if (practice) onPractice?.("Ćwiczenie z archiwum zapisane.");
      else if (!locked) onWin(id, "Pojęcie i wypowiedź (E8)", 100);
      else toast("Zapisano notatkę.");
      render();
    });
  }
  render();
  return { refresh: render };
}

// Matematyka E8: znajdź błąd, zadanie dnia, szacowanie
function mountE8MathError(host, ctx) {
  if (!host) return;
  const { esc, toast, onWin, onPractice, isSolved, today } = ctx;
  let dates = pickDateList(today());
  let picked = dates[0];

  function render() {
    dates = pickDateList(today());
    if (!dates.includes(picked)) picked = dates[0];
    const dbItem = ctx.dbMap?.get(`e8_math_error:${picked}`);
    const fromDb = Boolean(Array.isArray(dbItem?.steps) && typeof dbItem?.bad === "number");
    const item = fromDb ? dbItem : E8_MATH_ERRORS[dayIndexFor(picked) % E8_MATH_ERRORS.length];
    const id = `e8-math-err-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const key = `umiesie_e8_merr_${picked}`;
    const st = readStore(key, { pick: null });
    const done = st.pick !== null;
    const ok = st.pick === item.bad;

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge e8-badge">E8 · Matematyka</span>
          <h2>Znajdź błąd</h2>
          <p class="muted">Wskaż wiersz, w którym pojawił się błąd w obliczeniach (bez kalkulatora).</p>
          ${statusLine(locked, practice, fromDb)}
        </div>
        ${dateSelect(dates, picked, today(), "e8-me-date")}
      </div>
      <div class="card">
        <div class="quote-opts" style="display:grid;gap:8px">
          ${item.steps
            .map((step, i) => {
              const cls = done ? (i === item.bad ? "opt-ok" : i === st.pick ? "opt-bad" : "") : "";
              return `<button type="button" class="btn ${cls}" data-me="${i}" ${done ? "disabled" : ""}><b>${i + 1}.</b> ${esc(step)}</button>`;
            })
            .join("")}
        </div>
        ${
          done
            ? `<div class="mm-explain ${ok ? "ok" : "warn"}" style="margin-top:12px">
                 <strong>${ok ? "Świetnie!" : "Błąd był w wierszu " + (item.bad + 1) + "."}</strong>
                 ${esc(item.fix)} ${esc(item.note)}
               </div>`
            : ""
        }
        ${e8SourceLine(dbItem?.source, "matematyka — bez kalkulatora", esc)}
      </div>
    `;
    host.querySelector("#e8-me-date")?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });
    host.querySelectorAll("[data-me]").forEach((b) =>
      b.addEventListener("click", () => {
        const idx = Number(b.dataset.me);
        writeStore(key, { pick: idx });
        if (idx === item.bad) {
          if (practice) onPractice?.("Dobrze! Archiwum bez punktów.");
          else if (!locked) onWin(id, "Znajdź błąd E8 (Mat)", 100);
          else toast("Brawo!");
        }
        render();
      }),
    );
  }
  render();
  return { refresh: render };
}

function mountE8MathQuiz(host, ctx, config) {
  if (!host) return;
  const { esc, toast, onWin, onPractice, isSolved, today } = ctx;
  let dates = pickDateList(today());
  let picked = dates[0];

  function render() {
    dates = pickDateList(today());
    if (!dates.includes(picked)) picked = dates[0];
    const dbItem = config.dbMode ? ctx.dbMap?.get(`${config.dbMode}:${picked}`) : null;
    const fromDb = Boolean(dbItem?.q && Array.isArray(dbItem?.o) && typeof dbItem?.a === "number");
    const item = fromDb ? dbItem : config.bank[dayIndexFor(picked) % config.bank.length];
    const id = `${config.idPrefix}-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const key = `umiesie_${config.key}_${picked}`;
    const st = readStore(key, { pick: null });
    const done = st.pick !== null;
    const ok = st.pick === item.a;

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge e8-badge">E8 · Matematyka</span>
          <h2>${config.title}</h2>
          <p class="muted">${config.subtitle}</p>
          ${statusLine(locked, practice, fromDb)}
        </div>
        ${dateSelect(dates, picked, today(), `${config.key}-date`)}
      </div>
      <div class="card">
        <p class="en-sentence">${esc(item.q)}</p>
        <div class="en-opts">
          ${item.o
            .map((opt, i) => {
              const cls = done ? (i === item.a ? "opt-ok" : i === st.pick ? "opt-bad" : "") : "";
              return `<button type="button" class="btn ${cls}" data-mq="${i}" ${done ? "disabled" : ""}>${"ABCD"[i]}. ${esc(opt)}</button>`;
            })
            .join("")}
        </div>
        ${done ? `<p class="mm-explain ${ok ? "ok" : "warn"}" style="margin-top:12px"><strong>${ok ? "Dobrze!" : "Poprawna odpowiedź: " + esc(item.o[item.a]) + "."}</strong> ${esc(item.e)}</p>` : ""}
        ${e8SourceLine(dbItem?.source, "matematyka — bez kalkulatora", esc)}
      </div>
    `;
    host.querySelector(`#${config.key}-date`)?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });
    host.querySelectorAll("[data-mq]").forEach((b) =>
      b.addEventListener("click", () => {
        const idx = Number(b.dataset.mq);
        writeStore(key, { pick: idx });
        if (idx === item.a) {
          if (practice) onPractice?.("Dobrze! Archiwum bez punktów.");
          else if (!locked) onWin(id, config.winLabel, 100);
          else toast("Brawo!");
        }
        render();
      }),
    );
  }
  render();
  return { refresh: render };
}

// Matematyka E8 na czas (60 s)
function mountE8MathSpeed(host, ctx) {
  if (!host) return;
  const { toast, onWin, isSolved, today } = ctx;
  let running = false;
  let timer = 0;
  let left = 60;
  let score = 0;
  let current = null;

  function makeQ() {
    const type = Math.floor(Math.random() * 5);
    if (type === 0) {
      const a = 2 + Math.floor(Math.random() * 14);
      const b = 2 + Math.floor(Math.random() * 12);
      return { q: `${a} × ${b} = ?`, a: a * b };
    }
    if (type === 1) {
      const pcts = [10, 20, 25, 50];
      const p = pcts[Math.floor(Math.random() * pcts.length)];
      const n = (1 + Math.floor(Math.random() * 9)) * 20;
      return { q: `${p}% z ${n} = ?`, a: (p * n) / 100 };
    }
    if (type === 2) {
      const r = 2 + Math.floor(Math.random() * 11);
      return { q: `√${r * r} = ?`, a: r };
    }
    if (type === 3) {
      const x = 1 + Math.floor(Math.random() * 12);
      const k = 2 + Math.floor(Math.random() * 5);
      const m = Math.floor(Math.random() * 9);
      return { q: `${k}x + ${m} = ${k * x + m}. Ile wynosi x?`, a: x };
    }
    const base = 2 + Math.floor(Math.random() * 10);
    const h = 2 + Math.floor(Math.random() * 10);
    return { q: `Pole trójkąta: a=${base * 2}, h=${h}. P = ?`, a: base * h };
  }

  function render() {
    host.innerHTML = `
      <div class="card">
        <span class="badge e8-badge">E8 · Matematyka</span>
        <h2>Na czas (60 s)</h2>
        <p class="muted">Szybkie rachunki z zakresu E8: mnożenie, procenty, pierwiastki, równania i pola figur. Zdobądź min. 6 poprawnych odpowiedzi, aby odebrać +100 pkt.</p>
        ${
          running
            ? `<div class="row" style="margin:12px 0"><b>Czas: ${left} s</b><b>Wynik: ${score}</b></div>
               <div class="en-sentence">${current.q}</div>
               <form id="e8-sp-form" class="en-tr-form">
                 <input id="e8-sp-in" class="en-text-in" type="number" inputmode="numeric" step="1" autofocus aria-label="Odpowiedź" />
                 <button type="submit" class="btn pri">OK</button>
               </form>`
            : `<button type="button" id="e8-sp-start" class="btn pri" style="margin-top:10px">Start (60 s)</button>`
        }
      </div>
    `;
    host.querySelector("#e8-sp-start")?.addEventListener("click", () => {
      running = true;
      left = 60;
      score = 0;
      current = makeQ();
      clearInterval(timer);
      timer = setInterval(() => {
        left--;
        if (left <= 0) {
          clearInterval(timer);
          running = false;
          const id = `e8-math-speed-${today()}`;
          if (score >= 6 && !isSolved(id)) onWin(id, "Na czas E8", 100);
          else toast(`Koniec czasu! Wynik: ${score} poprawnych.`);
          render();
          return;
        }
        const t = host.querySelector("b");
        if (t) t.textContent = `Czas: ${left} s`;
      }, 1000);
      render();
      host.querySelector("#e8-sp-in")?.focus();
    });
    host.querySelector("#e8-sp-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = Number(host.querySelector("#e8-sp-in")?.value);
      if (Math.abs(val - current.a) < 1e-6) {
        score++;
        toast("Dobrze!");
      } else {
        toast(`Było: ${current.a}`);
      }
      current = makeQ();
      render();
      host.querySelector("#e8-sp-in")?.focus();
    });
  }
  render();
}

// Terminy i wzory CKE dla E8
function mountE8Info(host, ctx) {
  if (!host) return;
  const { esc } = ctx;
  host.innerHTML = `
    <div class="card">
      <span class="badge e8-badge">CKE 2027</span>
      <h2>Egzamin ósmoklasisty — terminy i wzory</h2>
      <ul class="e8-info-list">
        ${E8_CKE_INFO.dates.map((d) => `<li><b>${esc(d.label)}:</b> ${esc(d.date)} · ${esc(d.time)}</li>`).join("")}
      </ul>
      <div class="e8-formulas">
        ${E8_CKE_INFO.formulas.map(([k, v]) => `<div class="e8-formula"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}
      </div>
      <ul class="e8-notes">
        ${E8_CKE_INFO.notes.map((n) => `<li>${esc(n)}</li>`).join("")}
      </ul>
    </div>
  `;
}

export async function initE8Modes(ctx) {
  const { supabase, today } = ctx;
  const todayStr = today();
  const modeNames = [
    "e8_pl_hangman",
    "e8_pl_wordle",
    "e8_pl_quote",
    "e8_timeline",
    "e8_pl_study",
    "e8_math_error",
    "e8_math_daily",
    "e8_math_estimate",
  ];
  let dbRows = [];
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("daily_modes")
        .select("mode,publish_date,title,payload")
        .in("mode", modeNames)
        .lte("publish_date", todayStr)
        .order("publish_date", { ascending: false });
      if (!error && Array.isArray(data)) dbRows = data;
    } catch {
      // fallback do wbudowanego harmonogramu
    }
  }
  const dbMap = createE8DbMap(dbRows);
  const dbRowsByMode = {};
  for (const row of dbRows) {
    if (!row?.mode) continue;
    (dbRowsByMode[row.mode] ||= []).push(row);
  }
  const enhancedCtx = { ...ctx, dbMap, dbRowsByMode };

  const ctrls = [
    mountE8Hangman(document.getElementById("view-e8-pl-hangman"), enhancedCtx),
    mountE8Wordle(document.getElementById("view-e8-pl-wordle"), enhancedCtx),
    mountE8Quotes(document.getElementById("view-e8-pl-quote"), enhancedCtx),
    mountE8Timeline(document.getElementById("view-e8-pl-timeline"), enhancedCtx),
    mountE8PolishStudy(document.getElementById("view-e8-pl-study"), enhancedCtx),
    mountE8MathError(document.getElementById("view-e8-math-error"), enhancedCtx),
    mountE8MathQuiz(document.getElementById("view-e8-math-daily"), enhancedCtx, {
      bank: E8_MATH_DAILY,
      dbMode: "e8_math_daily",
      idPrefix: "e8-math-daily",
      key: "e8_md",
      title: "Zadanie dnia",
      subtitle: "Zadanie zamknięte zgodne z wymaganiami CKE dla klasy 8.",
      winLabel: "Zadanie dnia E8 (Mat)",
    }),
    mountE8MathQuiz(document.getElementById("view-e8-math-estimate"), enhancedCtx, {
      bank: E8_MATH_ESTIMATE,
      dbMode: "e8_math_estimate",
      idPrefix: "e8-math-est",
      key: "e8_mest",
      title: "Szacowanie",
      subtitle: "Liczenie w pamięci bez kalkulatora — dokładnie jak na egzaminie.",
      winLabel: "Szacowanie E8 (Mat)",
    }),
  ].filter(Boolean);
  mountE8MathSpeed(document.getElementById("view-e8-math-speed"), enhancedCtx);
  mountE8Info(document.getElementById("view-e8-info"), enhancedCtx);
  return {
    refresh() {
      ctrls.forEach((c) => c.refresh?.());
    },
  };
}

// Cztery codzienne tryby matematyczne pobierane z tabeli daily_modes w Supabase:
// 1. Znajdź błąd w dowodzie / kroku  (mode: math_error,     view-math-error)
// 2. Zadanie dnia (MIX ABCD/otwarte) (mode: math_daily,     view-math-daily)
// 3. Szacowanie bez kalkulatora      (mode: math_estimate,  view-math-estimate)
// 4. Ile rozwiązań?                  (mode: math_solutions, view-math-solutions)

const STORAGE_KEY = "umiesie_math_daily_v2";
const MATH_MODE_IDS = [
  { mode: "math_error", prefix: "math-err", short: "Błąd" },
  { mode: "math_daily", prefix: "math-daily", short: "Zadanie" },
  { mode: "math_estimate", prefix: "math-est", short: "Szac." },
  { mode: "math_solutions", prefix: "math-sol", short: "Rozw." },
];

function loadLocalStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage quota errors
  }
}

function getSavedState(id) {
  return loadLocalStore()[id] || null;
}

function setSavedState(id, data) {
  const store = loadLocalStore();
  store[id] = data;
  saveLocalStore(store);
}

function fmtPL(num, digits = 2) {
  return Number(num).toFixed(digits).replace(".", ",");
}

function normalizeAnswer(str) {
  return String(str ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/−/g, "-")
    .replace(/zł|°/g, "");
}

/* =====================================================================
   WSPÓLNE ELEMENTY UI (stałe wysokości = brak przeskakiwania układu)
===================================================================== */
function datesOf(list) {
  return [...new Set(list.map((r) => r.publish_date))];
}

function buildDateSelect(list, picked, todayStr, id) {
  const dates = datesOf(list);
  if (dates.length < 2) {
    return `<div class="mm-meta-text">${picked === todayStr ? "Dziś · " : ""}${picked}</div>`;
  }
  return `
    <label class="date-pick" for="${id}">
      <span>Dzień</span>
      <select id="${id}" aria-label="Wybierz dzień zadania">
        ${dates
          .map(
            (d) =>
              `<option value="${d}" ${d === picked ? "selected" : ""}>${
                d === todayStr ? "Dziś · " : ""
              }${d}</option>`,
          )
          .join("")}
      </select>
    </label>`;
}

function bindDateSelect(host, id, ref, redraw) {
  const sel = host.querySelector(`#${id}`);
  if (!sel) return;
  sel.addEventListener("change", () => {
    ref.date = sel.value;
    redraw();
  });
}

function statusBanner({ locked, practice, isLoggedIn }) {
  if (locked) {
    return `<p class="lock-note">✓ Zaliczone${
      isLoggedIn ? " na tym koncie" : " w tej przeglądarce"
    }. Codziennie nowe zadanie z bazy.</p>`;
  }
  if (practice) {
    return `<p class="lock-note">Archiwum. Możesz rozwiązać treningowo — punkty wpadają tylko w dniu publikacji.</p>`;
  }
  return `<p class="mm-subnote">Zadanie dnia z bazy · +100 pkt za pierwsze poprawne rozwiązanie dzisiaj.</p>`;
}

function buildDailyProgressBar(todayStr, isSolved) {
  const items = MATH_MODE_IDS.map((m) => {
    const id = `${m.prefix}-${todayStr}`;
    const ok = Boolean(isSolved(id) || getSavedState(id)?.won);
    return { ...m, ok };
  });
  const doneCount = items.filter((it) => it.ok).length;
  return `
    <div class="mm-daily-strip" aria-label="Postęp dzisiejszych wyzwań matematycznych">
      <div class="mm-daily-label">Dzisiejsze wyzwania: <strong>${doneCount} / 4</strong></div>
      <div class="mm-daily-dots" aria-hidden="true">
        ${items
          .map(
            (it) =>
              `<span class="mm-step-mark ${it.ok ? "done" : ""}">${it.ok ? "✓ " : ""}${it.short}</span>`,
          )
          .join("")}
      </div>
    </div>`;
}

function renderEmptyCard(host, title, loadError, todayStr, isSolved) {
  if (!host) return;
  host.innerHTML = `
    ${buildDailyProgressBar(todayStr, isSolved)}
    <div class="card math-mode-card">
      <div class="mm-kicker">Matematyka · Codzienne wyzwanie</div>
      <h2>${title}</h2>
      <p class="muted" style="margin-top:8px">${
        loadError
          ? "Nie udało się pobrać zadań z bazy danych. Sprawdź połączenie i spróbuj ponownie."
          : "Brak zadań dla tego trybu na dziś w bazie Supabase. Jeśli jeszcze nie wgrałeś harmonogramu na 30 dni, uruchom plik SQL z supabase/migrations/ w Supabase SQL Editor."
      }</p>
    </div>`;
}

/* =====================================================================
   TRYB 1: ZNAJDŹ BŁĄD W DOWODZIE / KROKU (math_error)
===================================================================== */
function mountErrorHunt(list, ctx) {
  const { esc, toast, onWin, isSolved, today, onProgressChange, loadError } = ctx;
  const host = document.getElementById("view-math-error");
  if (!host) return { refresh: () => {} };

  const todayStr = today();
  if (!list.length) {
    renderEmptyCard(host, "Błąd w rozwiązaniu", loadError, todayStr, isSolved);
    return { refresh: () => renderEmptyCard(host, "Błąd w rozwiązaniu", loadError, todayStr, isSolved) };
  }

  const pickedRef = {
    date: list.find((r) => r.publish_date === todayStr)?.publish_date || list[0].publish_date,
  };

  const draw = () => {
    const row = list.find((r) => r.publish_date === pickedRef.date) || list[0];
    const task = row.payload || {};
    const id = `math-err-${row.publish_date}`;
    const saved = getSavedState(id);
    const remotelySolved = isSolved(id);
    const isPractice = row.publish_date !== todayStr;

    let attempts = Array.isArray(saved?.attempts) ? [...saved.attempts] : [];
    let finished = Boolean(saved?.finished || remotelySolved);
    let won = Boolean(saved?.won || remotelySolved);

    const paint = () => {
      const locked = finished && won;
      const missedAll = finished && !won;

      host.innerHTML = `
        ${buildDailyProgressBar(todayStr, isSolved)}
        <div class="card math-mode-card">
          <div class="row mm-header">
            <div>
              <div class="mm-kicker">Znajdź błąd · ${esc(task.category || row.title)}</div>
              <h2>Błąd w rozwiązaniu</h2>
              <p class="muted">Kliknij pierwszą linijkę, w której wkradł się błąd matematyczny. Masz 2 próby.</p>
            </div>
            ${buildDateSelect(list, row.publish_date, todayStr, "merr-date")}
          </div>
          ${statusBanner({
            locked,
            practice: !locked && isPractice,
            isLoggedIn: ctx.isLoggedIn(),
          })}

          <div class="mm-problem-box">
            <span class="mm-problem-label">Polecenie</span>
            <div class="mm-problem-math">${task.prompt || ""}</div>
          </div>

          <div class="proof-list" role="group" aria-label="Kroki rozwiązania">
            ${(task.steps || [])
              .map((step, idx) => {
                const triedWrong = attempts.includes(idx) && idx !== task.errorIndex;
                const isFaulty = idx === task.errorIndex;
                let cls = "proof-step";
                let tag = "Wskaż błąd";
                if (finished && isFaulty) {
                  cls += won ? " is-hit" : " is-reveal";
                  tag = won ? "✓ Tu był błąd" : "! Błąd był tutaj";
                } else if (triedWrong) {
                  cls += " is-clean";
                  tag = "✕ Krok poprawny";
                }
                const disabled = finished || triedWrong;
                return `
                  <button type="button" class="${cls}" data-step="${idx}" ${
                    disabled ? "disabled" : ""
                  }>
                    <span class="proof-idx">${idx + 1}</span>
                    <span class="proof-math">${step}</span>
                    <span class="proof-tag">${tag}</span>
                  </button>`;
              })
              .join("")}
          </div>

          <div class="mm-feedback-slot">
            ${
              finished
                ? `<div class="mm-explain ${won ? "ok" : "warn"}">
                    <strong>${
                      won
                        ? "✓ Świetnie! Błąd wykryty."
                        : "Koniec prób — zobacz poprawne rozwiązanie."
                    }</strong>
                    <p>${esc(task.explanation || "")}</p>
                    <div class="mm-fix-line"><span>Poprawnie:</span> ${task.fix || ""}</div>
                  </div>`
                : attempts.length > 0
                  ? `<div class="mm-explain hint">
                      <strong>Podpowiedź (została 1 próba · +100 pkt):</strong>
                      <p>${esc(task.hint || "")}</p>
                    </div>`
                  : `<div class="mm-meta-line">Próby: 0 / 2 · Do zdobycia: +100 pkt</div>`
            }
          </div>
          ${
            missedAll
              ? `<div class="actions mm-retry-row">
                  <button type="button" class="btn alt" id="merr-retry">Spróbuj jeszcze raz (trening)</button>
                </div>`
              : ""
          }
        </div>
      `;

      bindDateSelect(host, "merr-date", pickedRef, draw);

      host.querySelectorAll("[data-step]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (finished) return;
          const idx = Number(btn.dataset.step);
          if (idx === task.errorIndex) {
            finished = true;
            won = true;
            attempts = [...attempts, idx];
            setSavedState(id, { finished: true, won: true, attempts });
            if (isPractice) {
              toast("Dobrze! To zadanie z archiwum (bez punktów).");
            } else {
              onWin(id, "Znajdź błąd", 100);
            }
            onProgressChange?.();
          } else {
            attempts = [...attempts, idx];
            if (attempts.length >= 2) {
              finished = true;
              won = false;
              setSavedState(id, { finished: true, won: false, attempts });
              toast("Koniec prób. Sprawdź wyjaśnienie pod krokami.");
            } else {
              setSavedState(id, { finished: false, won: false, attempts });
              toast("Ten krok jest poprawny — zobacz podpowiedź!");
            }
          }
          paint();
        });
      });

      const retry = host.querySelector("#merr-retry");
      if (retry) {
        retry.addEventListener("click", () => {
          attempts = [];
          finished = false;
          won = false;
          paint();
        });
      }
    };

    paint();
  };

  draw();
  return { refresh: draw };
}

/* =====================================================================
   TRYB 2: ZADANIE DNIA – MIX ABCD i otwarte (math_daily)
===================================================================== */
function mountDailyTask(list, ctx) {
  const { esc, toast, onWin, isSolved, today, onProgressChange, loadError } = ctx;
  const host = document.getElementById("view-math-daily");
  if (!host) return { refresh: () => {} };

  const todayStr = today();
  if (!list.length) {
    renderEmptyCard(host, "Zadanie dnia", loadError, todayStr, isSolved);
    return { refresh: () => renderEmptyCard(host, "Zadanie dnia", loadError, todayStr, isSolved) };
  }

  const pickedRef = {
    date: list.find((r) => r.publish_date === todayStr)?.publish_date || list[0].publish_date,
  };

  const draw = () => {
    const row = list.find((r) => r.publish_date === pickedRef.date) || list[0];
    const task = row.payload || {};
    const isAbcd = task.kind === "abcd";
    const id = `math-daily-${row.publish_date}`;
    const saved = getSavedState(id);
    const remotelySolved = isSolved(id);
    const isPractice = row.publish_date !== todayStr;

    let showHint = Boolean(saved?.showHint);
    let picked = typeof saved?.picked === "number" ? saved.picked : null;
    let typed = typeof saved?.typed === "string" ? saved.typed : "";
    let tries = Number(saved?.tries) || 0;
    let finished = Boolean(saved?.finished || remotelySolved);
    let won = Boolean(saved?.won || remotelySolved);

    if (remotelySolved && isAbcd && picked === null) {
      picked = task.answer;
    }

    const checkOpen = (rawValue) => {
      const norm = normalizeAnswer(rawValue);
      if (!norm) {
        toast("Wpisz odpowiedź przed sprawdzeniem.");
        return;
      }
      typed = rawValue.trim();
      tries += 1;
      const accepted = [task.answer, ...(task.accept || [])].map(normalizeAnswer);
      if (accepted.includes(norm)) {
        won = true;
        finished = true;
        setSavedState(id, { finished: true, won: true, typed, tries, showHint });
        if (isPractice) toast("Dobrze! To zadanie z archiwum (bez punktów).");
        else onWin(id, "Zadanie dnia", 100);
        onProgressChange?.();
      } else if (tries >= 2) {
        won = false;
        finished = true;
        setSavedState(id, { finished: true, won: false, typed, tries, showHint });
        toast(`Koniec prób. Poprawna odpowiedź to ${task.answer}.`);
      } else {
        showHint = true;
        setSavedState(id, { finished: false, won: false, typed, tries, showHint });
        toast("Jeszcze nie to — odsłoniliśmy podpowiedź (została 1 próba).");
      }
      paint();
    };

    const paint = () => {
      const locked = finished && won;
      const kindLabel = isAbcd ? "Zamknięte ABCD" : "Odpowiedź krótka";

      host.innerHTML = `
        ${buildDailyProgressBar(todayStr, isSolved)}
        <div class="card math-mode-card">
          <div class="row mm-header">
            <div>
              <div class="mm-kicker">Zadanie dnia · ${esc(task.category || "Matematyka")} · ${kindLabel}</div>
              <h2>${esc(row.title || "Zadanie dnia")}</h2>
              <p class="muted">${
                isAbcd
                  ? "Wybierz jedną poprawną odpowiedź. Masz jedną próbę na punkty."
                  : "Wpisz wynik (liczba lub ułamek np. 1/3). Masz 2 próby."
              }</p>
            </div>
            ${buildDateSelect(list, row.publish_date, todayStr, "mdaily-date")}
          </div>
          ${statusBanner({
            locked,
            practice: !locked && isPractice,
            isLoggedIn: ctx.isLoggedIn(),
          })}

          <div class="mm-problem-box">
            <span class="mm-problem-label">Treść zadania</span>
            <div class="mm-problem-math">${task.question || ""}</div>
          </div>

          <div class="daily-input-slot">
            ${
              isAbcd
                ? `<div class="daily-abcd-grid" role="group" aria-label="Odpowiedzi ABCD">
                    ${(task.options || [])
                      .map((opt, idx) => {
                        const letter = "ABCD"[idx];
                        let cls = "btn daily-opt";
                        let marker = "";
                        if (finished) {
                          if (idx === task.answer) {
                            cls += " opt-ok";
                            marker = "✓ ";
                          } else if (idx === picked) {
                            cls += " opt-bad";
                            marker = "✕ ";
                          }
                        }
                        return `
                          <button type="button" class="${cls}" data-dopt="${idx}" ${
                            finished ? "disabled" : ""
                          }>
                            <span class="daily-letter">${marker}${letter}</span>
                            <span class="daily-opt-text">${esc(opt)}</span>
                          </button>`;
                      })
                      .join("")}
                  </div>`
                : `<form id="mdaily-form" class="daily-open-form" autocomplete="off">
                    <div class="daily-open-row">
                      <label for="mdaily-in" class="sr-only">Twoja odpowiedź</label>
                      <input id="mdaily-in" type="text" maxlength="24" placeholder="${esc(
                        task.placeholder || "Wpisz wynik",
                      )}" value="${esc(typed)}" ${finished ? "disabled" : ""} />
                      ${task.unit ? `<span class="daily-unit">${esc(task.unit)}</span>` : ""}
                      <button type="submit" class="btn pri" ${finished ? "disabled" : ""}>Sprawdź</button>
                    </div>
                    <div class="daily-open-meta">Próby: ${tries} / 2 · +100 pkt za poprawny wynik</div>
                  </form>`
            }
          </div>

          <div class="daily-hint-row">
            ${
              !finished && !showHint && task.hint
                ? `<button type="button" class="btn" id="mdaily-hint-btn">Pokaż podpowiedź</button>`
                : ""
            }
          </div>

          <div class="mm-feedback-slot">
            ${
              finished
                ? `<div class="mm-explain ${won ? "ok" : "warn"}">
                    <strong>${
                      won
                        ? "✓ Brawo! Poprawna odpowiedź."
                        : `Poprawna odpowiedź: ${
                            isAbcd
                              ? `${"ABCD"[task.answer]}. ${esc(task.options?.[task.answer] || "")}`
                              : esc(task.answer || "")
                          }`
                    }</strong>
                    <div class="mm-fix-line"><span>Rozwiązanie:</span> ${esc(
                      task.solution || "",
                    )}</div>
                  </div>`
                : showHint && task.hint
                  ? `<div class="mm-explain hint">
                      <strong>Podpowiedź:</strong>
                      <p>${esc(task.hint)}</p>
                    </div>`
                  : `<div class="mm-meta-line">${
                      isAbcd
                        ? "Wybierz A, B, C lub D · +100 pkt za trafienie"
                        : "Możesz używać przecinka lub kropki (np. 2,5 albo 5/2)."
                    }</div>`
            }
          </div>
          ${
            finished && !won
              ? `<div class="actions mm-retry-row">
                  <button type="button" class="btn alt" id="mdaily-retry">Spróbuj jeszcze raz (trening)</button>
                </div>`
              : ""
          }
        </div>
      `;

      bindDateSelect(host, "mdaily-date", pickedRef, draw);

      const hintBtn = host.querySelector("#mdaily-hint-btn");
      if (hintBtn) {
        hintBtn.addEventListener("click", () => {
          showHint = true;
          setSavedState(id, { finished, won, picked, typed, tries, showHint: true });
          paint();
        });
      }

      if (isAbcd) {
        host.querySelectorAll("[data-dopt]").forEach((btn) => {
          btn.addEventListener("click", () => {
            if (finished) return;
            picked = Number(btn.dataset.dopt);
            won = picked === task.answer;
            finished = true;
            setSavedState(id, { finished: true, won, picked, tries: 1, showHint });
            if (won) {
              if (isPractice) toast("Dobrze! (archiwum, bez punktów)");
              else onWin(id, "Zadanie dnia", 100);
              onProgressChange?.();
            } else {
              toast(`Niepoprawna odpowiedź. Zobacz rozwiązanie poniżej.`);
            }
            paint();
          });
        });
      } else {
        const form = host.querySelector("#mdaily-form");
        const input = host.querySelector("#mdaily-in");
        if (form && input) {
          form.addEventListener("submit", (e) => {
            e.preventDefault();
            if (!finished) checkOpen(input.value);
          });
        }
      }

      const retry = host.querySelector("#mdaily-retry");
      if (retry) {
        retry.addEventListener("click", () => {
          picked = null;
          typed = "";
          tries = 0;
          finished = false;
          won = false;
          paint();
        });
      }
    };

    paint();
  };

  draw();
  return { refresh: draw };
}

/* =====================================================================
   TRYB 3: SZACOWANIE BEZ KALKULATORA (math_estimate)
===================================================================== */
function mountEstimate(list, ctx) {
  const { esc, toast, onWin, isSolved, today, onProgressChange, loadError } = ctx;
  const host = document.getElementById("view-math-estimate");
  if (!host) return { refresh: () => {} };

  const todayStr = today();
  if (!list.length) {
    renderEmptyCard(host, "Oszacuj bez kalkulatora", loadError, todayStr, isSolved);
    return {
      refresh: () => renderEmptyCard(host, "Oszacuj bez kalkulatora", loadError, todayStr, isSolved),
    };
  }

  const pickedRef = {
    date: list.find((r) => r.publish_date === todayStr)?.publish_date || list[0].publish_date,
  };

  const draw = () => {
    const row = list.find((r) => r.publish_date === pickedRef.date) || list[0];
    const task = row.payload || {};
    const id = `math-est-${row.publish_date}`;
    const saved = getSavedState(id);
    const remotelySolved = isSolved(id);
    const isPractice = row.publish_date !== todayStr;

    let inputMode = saved?.mode || "interval";
    let sliderVal =
      typeof saved?.sliderVal === "number"
        ? saved.sliderVal
        : Number(((task.min + task.max) / 2).toFixed(2));
    let chosenInterval =
      typeof saved?.chosenInterval === "number" ? saved.chosenInterval : null;
    let finished = Boolean(saved?.finished || remotelySolved);
    let won = Boolean(saved?.won || remotelySolved);

    const toPct = (v) =>
      Math.max(0, Math.min(100, ((v - task.min) / (task.max - task.min)) * 100));

    const parseIntervalRange = (iv) => {
      const m = iv.replace(/,/g, ".").match(/\[([0-9.]+);\s*([0-9.]+)\)/);
      return m ? [Number(m[1]), Number(m[2])] : [task.min, task.max];
    };

    const paintResultLine = () => {
      const exactPct = toPct(task.exact);
      let userMark = "";
      if (inputMode === "slider") {
        const uPct = toPct(sliderVal);
        userMark = `<div class="est-pin user" style="left:${uPct}%"><span>Ty: ${fmtPL(
          sliderVal,
        )}</span></div>`;
      } else if (chosenInterval !== null && task.intervals?.[chosenInterval]) {
        const [lo, hi] = parseIntervalRange(task.intervals[chosenInterval]);
        const left = toPct(lo);
        const width = Math.max(2, toPct(hi) - left);
        userMark = `<div class="est-span ${
          chosenInterval === task.correctInterval ? "ok" : "bad"
        }" style="left:${left}%;width:${width}%"></div>`;
      }

      const ticks = [];
      const span = task.max - task.min;
      const step = span <= 10 ? 1 : span <= 16 ? 2 : 3;
      for (let v = Math.ceil(task.min); v <= Math.floor(task.max); v += step) {
        ticks.push(`<span class="est-tick" style="left:${toPct(v)}%">${v}</span>`);
      }

      return `
        <div class="est-axis-wrap" aria-label="Oś liczbowa z wynikiem">
          <div class="est-axis">
            ${userMark}
            <div class="est-pin exact" style="left:${exactPct}%"><span>≈ ${fmtPL(
              task.exact,
            )}</span></div>
          </div>
          <div class="est-ticks">${ticks.join("")}</div>
        </div>`;
    };

    const paint = () => {
      const locked = finished && won;
      host.innerHTML = `
        ${buildDailyProgressBar(todayStr, isSolved)}
        <div class="card math-mode-card">
          <div class="row mm-header">
            <div>
              <div class="mm-kicker">Szacowanie · ${esc(task.topic || row.title)}</div>
              <h2>Oszacuj bez kalkulatora</h2>
              <p class="muted">Wybierz jeden z 4 przedziałów albo przełącz na suwak (tolerancja błędu ±0,60).</p>
            </div>
            ${buildDateSelect(list, row.publish_date, todayStr, "mest-date")}
          </div>
          ${statusBanner({
            locked,
            practice: !locked && isPractice,
            isLoggedIn: ctx.isLoggedIn(),
          })}

          <div class="mm-problem-box center">
            <span class="mm-problem-label">Ile to w przybliżeniu wynosi?</span>
            <div class="mm-problem-math big">${task.expr || ""}</div>
          </div>

          <div class="tabs est-tabs" role="tablist" aria-label="Tryb odpowiedzi">
            <button type="button" role="tab" aria-selected="${
              inputMode === "interval"
            }" class="tab ${inputMode === "interval" ? "on" : ""}" data-emode="interval" ${
              finished ? "disabled" : ""
            }>4 przedziały</button>
            <button type="button" role="tab" aria-selected="${
              inputMode === "slider"
            }" class="tab ${inputMode === "slider" ? "on" : ""}" data-emode="slider" ${
              finished ? "disabled" : ""
            }>Suwak precyzyjny</button>
          </div>

          <div class="est-input-slot">
            ${
              inputMode === "interval"
                ? `<div class="est-grid">
                    ${(task.intervals || [])
                      .map((iv, idx) => {
                        let cls = "btn est-opt";
                        let prefix = "";
                        if (finished) {
                          if (idx === task.correctInterval) {
                            cls += " opt-ok";
                            prefix = "✓ ";
                          } else if (idx === chosenInterval) {
                            cls += " opt-bad";
                            prefix = "✕ ";
                          }
                        }
                        return `<button type="button" class="${cls}" data-iv="${idx}" ${
                          finished ? "disabled" : ""
                        }>${prefix}${esc(iv)}</button>`;
                      })
                      .join("")}
                  </div>`
                : `<div class="est-slider-box">
                    <div class="est-slider-head">
                      <label for="est-range">Twoje oszacowanie</label>
                      <output id="est-val" class="est-value" for="est-range">${fmtPL(
                        sliderVal,
                      )}</output>
                    </div>
                    <input id="est-range" class="est-range" type="range" min="${
                      task.min
                    }" max="${task.max}" step="0.05" value="${sliderVal}" ${
                      finished ? "disabled" : ""
                    } />
                    <div class="est-bounds">
                      <span>${fmtPL(task.min, 1)}</span>
                      <span>${fmtPL(task.max, 1)}</span>
                    </div>
                    <button type="button" id="est-submit-slider" class="btn pri wide" ${
                      finished ? "disabled" : ""
                    }>Sprawdź oszacowanie</button>
                  </div>`
            }
          </div>

          <div class="mm-feedback-slot">
            ${
              finished
                ? `<div class="mm-explain ${won ? "ok" : "warn"}">
                    <strong>${
                      won
                        ? inputMode === "slider"
                          ? `✓ Trafione! Różnica: ${fmtPL(Math.abs(sliderVal - task.exact))}`
                          : "✓ Trafiony przedział!"
                        : `Pudło — dokładna wartość to ≈ ${fmtPL(task.exact)}.`
                    }</strong>
                    ${paintResultLine()}
                    <p>${esc(task.explanation || "")}</p>
                  </div>`
                : `<div class="mm-meta-line">${
                    inputMode === "slider"
                      ? "Trafienie zaliczane przy błędzie ≤ 0,60 · +100 pkt"
                      : "Wskazówka: √2 ≈ 1,41 · √3 ≈ 1,73 · π ≈ 3,14 · e ≈ 2,72"
                  }</div>`
            }
          </div>
          ${
            finished && !won
              ? `<div class="actions mm-retry-row">
                  <button type="button" class="btn alt" id="mest-retry">Spróbuj jeszcze raz (trening)</button>
                </div>`
              : ""
          }
        </div>
      `;

      bindDateSelect(host, "mest-date", pickedRef, draw);

      host.querySelectorAll("[data-emode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (finished) return;
          inputMode = btn.dataset.emode;
          paint();
        });
      });

      host.querySelectorAll("[data-iv]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (finished) return;
          chosenInterval = Number(btn.dataset.iv);
          finished = true;
          won = chosenInterval === task.correctInterval;
          setSavedState(id, { finished: true, won, mode: "interval", chosenInterval });
          if (won) {
            if (isPractice) toast("Dobry przedział! (archiwum, bez punktów)");
            else onWin(id, "Szacowanie", 100);
            onProgressChange?.();
          } else {
            toast(`Pudło! Dokładny wynik to ≈ ${fmtPL(task.exact)}.`);
          }
          paint();
        });
      });

      const range = host.querySelector("#est-range");
      const out = host.querySelector("#est-val");
      if (range && out) {
        range.addEventListener("input", () => {
          sliderVal = Number(range.value);
          out.textContent = fmtPL(sliderVal);
        });
      }

      const subSlider = host.querySelector("#est-submit-slider");
      if (subSlider) {
        subSlider.addEventListener("click", () => {
          if (finished) return;
          const err = Math.abs(sliderVal - task.exact);
          finished = true;
          won = err <= 0.6;
          setSavedState(id, { finished: true, won, mode: "slider", sliderVal });
          if (won) {
            if (isPractice) toast(`Świetnie! Błąd ${fmtPL(err)} (archiwum, bez punktów).`);
            else onWin(id, "Szacowanie (suwak)", 100);
            onProgressChange?.();
          } else {
            toast(`Za daleko! Różnica: ${fmtPL(err)}.`);
          }
          paint();
        });
      }

      const retry = host.querySelector("#mest-retry");
      if (retry) {
        retry.addEventListener("click", () => {
          finished = false;
          won = false;
          chosenInterval = null;
          paint();
        });
      }
    };

    paint();
  };

  draw();
  return { refresh: draw };
}

/* =====================================================================
   TRYB 4: ILE ROZWIĄZAŃ? (math_solutions)
===================================================================== */
const SOL_CHOICES = [
  { key: "0", big: "0", label: "brak rozwiązań", shortcut: "1" },
  { key: "1", big: "1", label: "jedno rozwiązanie", shortcut: "2" },
  { key: "2", big: "2", label: "dwa rozwiązania", shortcut: "3" },
  { key: "inf", big: "∞", label: "nieskończenie wiele", shortcut: "4" },
];

function mountSolutions(list, ctx) {
  const { esc, toast, onWin, isSolved, today, onProgressChange, loadError } = ctx;
  const host = document.getElementById("view-math-solutions");
  if (!host) return { refresh: () => {} };

  const todayStr = today();
  if (!list.length) {
    renderEmptyCard(host, "Ile rozwiązań ma równanie?", loadError, todayStr, isSolved);
    return {
      refresh: () =>
        renderEmptyCard(host, "Ile rozwiązań ma równanie?", loadError, todayStr, isSolved),
    };
  }

  const pickedRef = {
    date: list.find((r) => r.publish_date === todayStr)?.publish_date || list[0].publish_date,
  };
  let activeKeyHandler = null;

  const draw = () => {
    const row = list.find((r) => r.publish_date === pickedRef.date) || list[0];
    const task = row.payload || {};
    const id = `math-sol-${row.publish_date}`;
    const saved = getSavedState(id);
    const remotelySolved = isSolved(id);
    const isPractice = row.publish_date !== todayStr;

    let picked = saved?.picked || null;
    let finished = Boolean(saved?.finished || remotelySolved);
    let won = Boolean(saved?.won || remotelySolved);
    if (remotelySolved && !picked) picked = task.answer;

    const choose = (key) => {
      if (finished) return;
      picked = key;
      won = key === task.answer;
      finished = true;
      setSavedState(id, { finished: true, won, picked });
      if (won) {
        if (isPractice) toast("Dobrze! (archiwum, bez punktów)");
        else onWin(id, "Ile rozwiązań?", 100);
        onProgressChange?.();
      } else {
        const rightLabel = SOL_CHOICES.find((c) => c.key === task.answer)?.big;
        toast(`Niepoprawnie — prawidłowa odpowiedź to ${rightLabel}.`);
      }
      paint();
    };

    const paint = () => {
      const locked = finished && won;
      host.innerHTML = `
        ${buildDailyProgressBar(todayStr, isSolved)}
        <div class="card math-mode-card">
          <div class="row mm-header">
            <div>
              <div class="mm-kicker">Ile rozwiązań? · ${esc(task.topic || row.title)}</div>
              <h2>Ile rozwiązań ma równanie?</h2>
              <p class="muted">Sprawdź dziedzinę, znak prawej strony lub deltę. Klawisze 1–4 działają jako skróty.</p>
            </div>
            ${buildDateSelect(list, row.publish_date, todayStr, "msol-date")}
          </div>
          ${statusBanner({
            locked,
            practice: !locked && isPractice,
            isLoggedIn: ctx.isLoggedIn(),
          })}

          <div class="mm-problem-box center">
            <span class="mm-problem-label">${esc(task.condition || "x ∈ ℝ")}</span>
            <div class="mm-problem-math big">${task.equation || ""}</div>
          </div>

          <div class="sol-grid" role="group" aria-label="Liczba rozwiązań">
            ${SOL_CHOICES.map((c) => {
              let cls = "btn sol-btn";
              let status = "";
              if (finished) {
                if (c.key === task.answer) {
                  cls += " opt-ok";
                  status = "✓ poprawnie";
                } else if (c.key === picked) {
                  cls += " opt-bad";
                  status = "✕ twój wybór";
                }
              }
              return `
                <button type="button" class="${cls}" data-sol="${c.key}" ${
                  finished ? "disabled" : ""
                }>
                  <span class="sol-count">${c.big}</span>
                  <span class="sol-label">${esc(c.label)}</span>
                  <span class="sol-mark">${status || `[${c.shortcut}]`}</span>
                </button>`;
            }).join("")}
          </div>

          <div class="mm-feedback-slot">
            ${
              finished
                ? `<div class="mm-explain ${won ? "ok" : "warn"}">
                    <strong>${
                      won
                        ? "✓ Brawo! Dokładnie tyle rozwiązań."
                        : "Nie tym razem — zobacz uzasadnienie."
                    }</strong>
                    <div class="mm-fix-line"><span>Zbiór rozwiązań:</span> ${esc(
                      task.solutionSet || "",
                    )}</div>
                    <p>${esc(task.explanation || "")}</p>
                  </div>`
                : `<div class="mm-meta-line">Wybierz odpowiedź poniżej · +100 pkt za trafienie</div>`
            }
          </div>
          ${
            finished && !won
              ? `<div class="actions mm-retry-row">
                  <button type="button" class="btn alt" id="msol-retry">Spróbuj jeszcze raz (trening)</button>
                </div>`
              : ""
          }
        </div>
      `;

      bindDateSelect(host, "msol-date", pickedRef, draw);

      host.querySelectorAll("[data-sol]").forEach((btn) => {
        btn.addEventListener("click", () => choose(btn.dataset.sol));
      });

      const retry = host.querySelector("#msol-retry");
      if (retry) {
        retry.addEventListener("click", () => {
          picked = null;
          finished = false;
          won = false;
          paint();
        });
      }
    };

    if (activeKeyHandler) {
      document.removeEventListener("keydown", activeKeyHandler);
    }
    activeKeyHandler = (e) => {
      if (host.classList.contains("hidden") || finished) return;
      if (
        e.target.tagName === "INPUT" ||
        e.target.tagName === "TEXTAREA" ||
        e.target.tagName === "SELECT"
      ) {
        return;
      }
      const match = SOL_CHOICES.find((c) => c.shortcut === e.key);
      if (match) {
        e.preventDefault();
        choose(match.key);
      }
    };
    document.addEventListener("keydown", activeKeyHandler);

    paint();
  };

  draw();
  return { refresh: draw };
}

/* =====================================================================
   PUNKT WEJŚCIA – ładowanie z tabeli Supabase daily_modes
===================================================================== */
let mounted = [];

function updateAllDailyStrips(todayStr, isSolved) {
  const html = buildDailyProgressBar(todayStr, isSolved);
  document.querySelectorAll(".mm-daily-strip").forEach((el) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    if (tmp.firstElementChild) el.replaceWith(tmp.firstElementChild);
  });
}

export async function initMathDailyModes(ctx) {
  const todayStr = ctx.today();
  let rows = [];
  let loadError = false;

  if (ctx.supabase) {
    try {
      const { data, error } = await ctx.supabase
        .from("daily_modes")
        .select("mode,publish_date,title,payload")
        .in(
          "mode",
          MATH_MODE_IDS.map((m) => m.mode),
        )
        .lte("publish_date", todayStr)
        .order("publish_date", { ascending: false });
      if (error) {
        console.warn("Błąd pobierania trybów matematycznych:", error);
        loadError = true;
      } else {
        rows = data || [];
      }
    } catch (err) {
      console.warn("Błąd pobierania trybów matematycznych:", err);
      loadError = true;
    }
  } else {
    loadError = true;
  }

  const of = (mode) => rows.filter((r) => r.mode === mode);
  const enhancedCtx = {
    ...ctx,
    loadError,
    onProgressChange: () => updateAllDailyStrips(todayStr, ctx.isSolved),
  };

  mounted = [
    mountErrorHunt(of("math_error"), enhancedCtx),
    mountDailyTask(of("math_daily"), enhancedCtx),
    mountEstimate(of("math_estimate"), enhancedCtx),
    mountSolutions(of("math_solutions"), enhancedCtx),
  ];

  return {
    refresh: () => mounted.forEach((m) => m?.refresh?.()),
  };
}

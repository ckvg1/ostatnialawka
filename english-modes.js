import { getAvailableEnglishDates, getEnglishDay } from "./english-data.js";

function readStore(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // brak miejsca lub tryb prywatny
  }
}

function countWords(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

function normEnglish(s) {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");
}

function dateSelect(dates, picked, todayStr, id) {
  if (dates.length < 2) {
    return `<span class="mm-meta-text">${picked === todayStr ? "Dziś · " : ""}${picked}</span>`;
  }
  return `
    <label class="date-pick" for="${id}">
      <span>Dzień</span>
      <select id="${id}" aria-label="Wybierz dzień">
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

function statusLine(locked, practice, points = 100, fromDb = false) {
  if (locked) {
    return `<p class="lock-note">Zaliczone. Punkty za to zadanie są już zapisane.</p>`;
  }
  if (practice) {
    return `<p class="lock-note">Archiwum. Możesz poćwiczyć, ale punkty wpadają tylko w dniu publikacji.</p>`;
  }
  return `<p class="mm-subnote">${fromDb ? "Zadanie dnia z bazy" : "Zadanie dnia"} · +${points} pkt za pierwsze poprawne rozwiązanie dzisiaj.</p>`;
}

function createDayResolver(level, dbRows, todayStr) {
  const prefix = level === "e8" ? "e8_en_" : "en_";
  const byMode = new Map();
  for (const row of dbRows || []) {
    if (!row?.mode || !row?.publish_date || !row?.payload) continue;
    const key = `${row.mode}:${row.publish_date}`;
    byMode.set(key, row.payload);
  }
  const dbDates = new Set(
    (dbRows || []).filter((r) => r.publish_date <= todayStr).map((r) => r.publish_date),
  );
  return {
    dates(modeSuffix) {
      const fullMode = `${prefix}${modeSuffix}`;
      const local = getAvailableEnglishDates(level, todayStr);
      const fromMode = (dbRows || [])
        .filter((r) => r.mode === fullMode && r.publish_date <= todayStr)
        .map((r) => r.publish_date);
      const merged = [...new Set([...local, ...fromMode, ...dbDates])];
      merged.sort((a, b) => b.localeCompare(a));
      return merged.length ? merged : local;
    },
    get(modeSuffix, date) {
      const fullMode = `${prefix}${modeSuffix}`;
      const dbPayload = byMode.get(`${fullMode}:${date}`);
      if (dbPayload) return { value: dbPayload, fromDb: true };
      const local = getEnglishDay(level, date);
      const map = {
        translate: local.translate,
        prep: local.prepositions,
        error: local.errors,
        tenses: local.tenses,
        email: local.email,
      };
      return { value: map[modeSuffix], fromDb: false };
    },
  };
}

function sourceLine(customSource, level, modeLabel) {
  const fallback =
    level === "e8"
      ? `Opracowanie na podstawie Informatora CKE — Egzamin ósmoklasisty z języka angielskiego (A2/A2+, ${modeLabel})`
      : `Opracowanie na podstawie Informatora CKE — Matura z języka angielskiego (Formuła 2023, B1/B1+, ${modeLabel})`;
  const label = customSource || fallback;
  const href =
    level === "e8"
      ? "https://cke.gov.pl/egzamin-osmoklasisty/informatory/"
      : "https://cke.gov.pl/egzamin-maturalny/egzamin-maturalny-w-formule-2023/informatory/";
  return `<p class="cke-source-line">Źródło: ${label} · <a href="${href}" target="_blank" rel="noopener noreferrer">cke.gov.pl ↗</a></p>`;
}

// Tłumaczenie fragmentów
function mountTranslate(host, ctx) {
  if (!host) return { refresh: () => {} };
  const { level, esc, toast, onWin, onPractice, isSolved, today, resolver } = ctx;
  const tag = level === "e8" ? "E8 · A2/A2+" : "Matura · B1/B1+";
  let dates = resolver.dates("translate");
  let picked = dates[0];
  const keyFor = (d) => `umiesie_${level}_en_tr_${d}`;

  function render() {
    dates = resolver.dates("translate");
    if (!dates.includes(picked)) picked = dates[0];
    const { value: tr, fromDb } = resolver.get("translate", picked);
    const id = `${level}-en-tr-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const state = readStore(keyFor(picked), { value: "", checked: false, ok: false });

    const parts = tr.sentence.split(/(\[[^\]]+\])/);
    const sentenceHtml = parts
      .map((p) =>
        p.startsWith("[") && p.endsWith("]")
          ? `<span class="en-bracket">${esc(p.slice(1, -1))}</span>`
          : esc(p),
      )
      .join("");

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge english-badge">${tag}</span>
          <h2>Tłumaczenie fragmentów</h2>
          <p class="muted">Przetłumacz wyróżniony fragment w nawiasie na język angielski (zadanie typu CKE).</p>
          ${statusLine(locked, practice, 100, fromDb)}
        </div>
        ${dateSelect(dates, picked, today(), `${level}-en-tr-date`)}
      </div>
      <div class="card">
        <div class="mm-kicker">Uzupełnij zdanie po angielsku</div>
        <p class="en-sentence">${sentenceHtml}</p>
        <form id="${level}-en-tr-form" class="en-tr-form">
          <input id="${level}-en-tr-in" class="en-text-in" type="text" maxlength="80" autocomplete="off" spellcheck="false" value="${esc(state.value)}" placeholder="Wpisz angielski fragment…" aria-label="Przetłumaczony fragment" />
          <button type="submit" class="btn pri">Sprawdź</button>
        </form>
        ${
          state.checked
            ? `<div class="mm-explain ${state.ok ? "ok" : "warn"}" style="margin-top:12px">
                 <strong>${state.ok ? "Poprawnie!" : "Jeszcze nie to."}</strong>
                 Wzór: <b>${esc(tr.answers[0])}</b>
                 ${tr.answers.length > 1 ? `<span class="muted"> (akceptowane też: ${esc(tr.answers.slice(1).join(", "))})</span>` : ""}
                 <p style="margin:6px 0 0">${esc(tr.note)}</p>
               </div>`
            : ""
        }
        ${sourceLine(esc(tr.source || ""), level, "tłumaczenie fragmentów")}
      </div>
    `;

    host.querySelector(`#${level}-en-tr-date`)?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });

    host.querySelector(`#${level}-en-tr-form`)?.addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = (host.querySelector(`#${level}-en-tr-in`)?.value || "").trim();
      if (!raw) return toast("Wpisz tłumaczenie fragmentu.");
      const norm = normEnglish(raw);
      const { value: curTr } = resolver.get("translate", picked);
      const ok = curTr.answers.some((a) => normEnglish(a) === norm);
      writeStore(keyFor(picked), { value: raw, checked: true, ok });
      if (ok) {
        if (practice) onPractice?.("Poprawnie! Archiwum bez punktów do rankingu.");
        else if (!locked) onWin(id, `Tłumaczenie (${level === "e8" ? "E8" : "EN"})`, 100);
        else toast("Brawo, poprawna odpowiedź!");
      } else {
        toast("Sprawdź wskazówkę i spróbuj poprawić odpowiedź.");
      }
      render();
    });
  }

  render();
  return { refresh: render };
}

// Wspólny quiz: przyimki i czasy
function mountQuizMode(host, ctx, config) {
  if (!host) return { refresh: () => {} };
  const { level, esc, toast, onWin, onPractice, isSolved, today, resolver } = ctx;
  const tag = level === "e8" ? "E8 · A2/A2+" : "Matura · B1/B1+";
  let dates = resolver.dates(config.modeSuffix);
  let picked = dates[0];
  const keyFor = (d) => `umiesie_${level}_${config.key}_${d}`;

  function render() {
    dates = resolver.dates(config.modeSuffix);
    if (!dates.includes(picked)) picked = dates[0];
    const { value: items, fromDb } = resolver.get(config.modeSuffix, picked);
    const id = `${level}-${config.idPrefix}-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const state = readStore(keyFor(picked), { answers: {} });

    const correctCount = items.filter((q, i) => state.answers[i] === q.a).length;
    const allAnswered = items.every((_, i) => typeof state.answers[i] === "number");

    const cardsHtml = items
      .map((q, qi) => {
        const pickedOpt = state.answers[qi];
        const done = typeof pickedOpt === "number";
        const isOk = pickedOpt === q.a;
        const sentHtml = esc(q.s).replace("___", `<span class="en-blank">${done ? esc(q.o[q.a]) : "_____"}</span>`);
        return `
          <div class="card en-q-card">
            <div class="row" style="margin-bottom:8px">
              <span class="mm-kicker">${config.kicker} ${qi + 1}/${items.length}</span>
              ${q.t ? `<span class="badge en-tense-badge">${esc(q.t)}</span>` : ""}
            </div>
            <p class="en-sentence">${sentHtml}</p>
            <div class="en-opts">
              ${q.o
                .map((opt, oi) => {
                  const cls = done
                    ? oi === q.a
                      ? "opt-ok"
                      : oi === pickedOpt
                        ? "opt-bad"
                        : ""
                    : "";
                  return `<button type="button" class="btn ${cls}" data-q="${qi}" data-o="${oi}" ${done ? "disabled" : ""}>${esc(opt)}</button>`;
                })
                .join("")}
            </div>
            ${
              done
                ? `<p class="mm-explain ${isOk ? "ok" : "warn"}" style="margin-top:10px">
                     <strong>${isOk ? "Dobrze!" : "Poprawna forma: " + esc(q.o[q.a]) + "."}</strong> ${esc(q.e)}
                   </p>`
                : ""
            }
            ${sourceLine(esc(q.source || ""), level, config.title.toLowerCase())}
          </div>`;
      })
      .join("");

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge english-badge">${tag}</span>
          <h2>${config.title}</h2>
          <p class="muted">${config.subtitle}</p>
          ${statusLine(locked, practice, 100, fromDb)}
        </div>
        ${dateSelect(dates, picked, today(), `${level}-${config.key}-date`)}
      </div>
      ${cardsHtml}
      ${
        allAnswered
          ? `<div class="card en-summary-card">
               <strong>Wynik: ${correctCount}/${items.length}</strong>
               ${
                 correctCount === items.length
                   ? `<p class="muted" style="margin:4px 0 0">Komplet punktów!</p>`
                   : `<p class="muted" style="margin:4px 0 8px">Popraw odpowiedzi z błędem albo spróbuj ponownie.</p>
                      <button type="button" class="btn alt" id="${level}-${config.key}-retry">Spróbuj jeszcze raz</button>`
               }
             </div>`
          : ""
      }
    `;

    host.querySelector(`#${level}-${config.key}-date`)?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });

    host.querySelectorAll("[data-q]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const qi = Number(btn.dataset.q);
        const oi = Number(btn.dataset.o);
        state.answers[qi] = oi;
        writeStore(keyFor(picked), state);

        const nowAll = items.every((_, i) => typeof state.answers[i] === "number");
        const nowOk = items.filter((q, i) => state.answers[i] === q.a).length;
        if (nowAll && nowOk === items.length) {
          if (practice) onPractice?.("Wszystkie poprawne! Archiwum bez punktów do rankingu.");
          else if (!locked) onWin(id, `${config.winLabel} (${level === "e8" ? "E8" : "EN"})`, 100);
          else toast("Świetnie, komplet!");
        }
        render();
      }),
    );

    host.querySelector(`#${level}-${config.key}-retry`)?.addEventListener("click", () => {
      writeStore(keyFor(picked), { answers: {} });
      render();
    });
  }

  render();
  return { refresh: render };
}

// Znajdź błąd
function mountErrorHunt(host, ctx) {
  if (!host) return { refresh: () => {} };
  const { level, esc, toast, onWin, onPractice, isSolved, today, resolver } = ctx;
  const tag = level === "e8" ? "E8 · A2/A2+" : "Matura · B1/B1+";
  let dates = resolver.dates("error");
  let picked = dates[0];
  const keyFor = (d) => `umiesie_${level}_en_err_${d}`;

  function render() {
    dates = resolver.dates("error");
    if (!dates.includes(picked)) picked = dates[0];
    const { value: items, fromDb } = resolver.get("error", picked);
    const id = `${level}-en-err-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const state = readStore(keyFor(picked), { picks: {} });

    const allDone = items.every((_, i) => typeof state.picks[i] === "number");
    const allOk = items.every((q, i) => state.picks[i] === q.b);

    const cardsHtml = items
      .map((q, qi) => {
        const pickedPart = state.picks[qi];
        const done = typeof pickedPart === "number";
        const isOk = pickedPart === q.b;
        return `
          <div class="card en-q-card">
            <div class="mm-kicker">Zdanie ${qi + 1}/${items.length} — kliknij błędny fragment</div>
            <div class="en-error-parts">
              ${q.p
                .map((part, pi) => {
                  const cls = done
                    ? pi === q.b
                      ? "opt-ok"
                      : pi === pickedPart
                        ? "opt-bad"
                        : ""
                    : "";
                  return `<button type="button" class="btn en-part-btn ${cls}" data-eq="${qi}" data-ep="${pi}" ${done ? "disabled" : ""}>${esc(part)}</button>`;
                })
                .join("")}
            </div>
            ${
              done
                ? `<p class="mm-explain ${isOk ? "ok" : "warn"}" style="margin-top:10px">
                     <strong>${isOk ? "Trafione!" : "Błąd był w fragmencie: „" + esc(q.p[q.b]) + "”."}</strong>
                     Poprawna wersja: <b>${esc(q.f)}</b>. ${esc(q.e)}
                   </p>`
                : ""
            }
            ${sourceLine(esc(q.source || ""), level, "znajdź błąd")}
          </div>`;
      })
      .join("");

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge english-badge">${tag}</span>
          <h2>Znajdź błąd</h2>
          <p class="muted">W każdym zdaniu ukrył się jeden błąd gramatyczny lub leksykalny.</p>
          ${statusLine(locked, practice, 100, fromDb)}
        </div>
        ${dateSelect(dates, picked, today(), `${level}-en-err-date`)}
      </div>
      ${cardsHtml}
      ${
        allDone && !allOk
          ? `<div class="card en-summary-card">
               <p class="muted" style="margin:0 0 8px">Spróbuj jeszcze raz, żeby zgarnąć komplet punktów.</p>
               <button type="button" class="btn alt" id="${level}-en-err-retry">Spróbuj ponownie</button>
             </div>`
          : ""
      }
    `;

    host.querySelector(`#${level}-en-err-date`)?.addEventListener("change", (e) => {
      picked = e.target.value;
      render();
    });
    host.querySelectorAll("[data-eq]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const qi = Number(btn.dataset.eq);
        const pi = Number(btn.dataset.ep);
        state.picks[qi] = pi;
        writeStore(keyFor(picked), state);
        const nowDone = items.every((_, i) => typeof state.picks[i] === "number");
        const nowOk = items.every((q, i) => state.picks[i] === q.b);
        if (nowDone && nowOk) {
          if (practice) onPractice?.("Wszystkie błędy znalezione! Archiwum bez punktów.");
          else if (!locked) onWin(id, `Znajdź błąd (${level === "e8" ? "E8" : "EN"})`, 100);
          else toast("Świetnie, oba błędy wyłapane!");
        }
        render();
      }),
    );
    host.querySelector(`#${level}-en-err-retry`)?.addEventListener("click", () => {
      writeStore(keyFor(picked), { picks: {} });
      render();
    });
  }

  render();
  return { refresh: render };
}

// E-mail dnia
function mountEmail(host, ctx) {
  if (!host) return { refresh: () => {} };
  const { level, getAccessToken, esc, toast, onWin, onPractice, isSolved, today, resolver } = ctx;
  const tag = level === "e8" ? "E8 · 50–120 słów" : "Matura · 80–130 słów";
  let dates = resolver.dates("email");
  let picked = dates[0];
  let grading = false;
  let showSample = false;
  let errorMsg = "";
  let clearArmed = 0;
  let quotaState = { attemptsLeft: 2, dailyLeft: 4, maxPerTask: 2, maxPerDay: 4, configured: true };

  async function authHeaders() {
    const h = { "Content-Type": "application/json" };
    try {
      const token = await getAccessToken?.();
      if (token) h.Authorization = `Bearer ${token}`;
    } catch {
      // gość bez sesji
    }
    return h;
  }

  async function fetchQuota(date) {
    try {
      const h = await authHeaders();
      const resp = await fetch(
        `/api/email-quota?date=${encodeURIComponent(date)}&level=${encodeURIComponent(level)}`,
        { headers: h.Authorization ? { Authorization: h.Authorization } : {} },
      );
      if (!resp.ok) return;
      const d = await resp.json();
      quotaState = {
        attemptsLeft: Number(d.attemptsLeft ?? 2),
        dailyLeft: Number(d.dailyLeft ?? 4),
        maxPerTask: Number(d.maxPerTask ?? 2),
        maxPerDay: Number(d.maxPerDay ?? 4),
        configured: Boolean(d.aiConfigured),
      };
      const chip = host.querySelector(`#${level}-email-quota`);
      if (chip) {
        chip.textContent = quotaState.configured
          ? `Sprawdzenia: ${quotaState.attemptsLeft}/${quotaState.maxPerTask}`
          : "Tryb wzoru";
      }
    } catch {
      // ciche pominięcie
    }
  }

  function renderFeedback(saved) {
    if (!saved) return "";
    const verdictCls = saved.passed ? "ok" : "warn";
    const criteriaHtml = (saved.criteria || [])
      .map(
        (c) => `
          <li class="essay-crit ${c.met ? "met" : "miss"}">
            <span class="essay-crit-mark" aria-hidden="true">${c.met ? "✓" : "×"}</span>
            <div><strong>${esc(c.label)}</strong><p>${esc(c.comment || "")}</p></div>
          </li>`,
      )
      .join("");
    return `
      <div class="card essay-result-card">
        <div class="row essay-result-head">
          <div>
            <div class="mm-kicker">Ocena pracy</div>
            <div class="essay-verdict ${verdictCls}">${saved.passed ? "ZALICZONE" : "DO POPRAWY"}</div>
          </div>
          <div class="essay-score-box ${verdictCls}"><b>${Number(saved.score)}</b><span>/10</span></div>
        </div>
        <p class="essay-summary">${esc(saved.summary || "")}</p>
        <ul class="essay-crit-list">${criteriaHtml}</ul>
        <div class="essay-notes-grid">
          <div class="essay-note ok"><span class="mm-problem-label">Mocna strona</span><p>${esc(saved.strength || "")}</p></div>
          <div class="essay-note warn"><span class="mm-problem-label">Do poprawy</span><p>${esc(saved.improvement || "")}</p></div>
        </div>
        ${saved.improvedExample ? `<div class="mm-fix-line essay-improved"><span>Propozycja poprawy:</span>${esc(saved.improvedExample)}</div>` : ""}
      </div>`;
  }

  function render() {
    dates = resolver.dates("email");
    if (!dates.includes(picked)) picked = dates[0];
    const { value: em, fromDb } = resolver.get("email", picked);
    const id = `${level}-en-email-${picked}`;
    const locked = isSolved(id);
    const practice = !locked && picked !== today();
    const draftKey = `umiesie_${level}_email_draft_${picked}`;
    const resKey = `umiesie_${level}_email_res_${picked}`;
    const draft = readStore(draftKey, "") || "";
    const saved = readStore(resKey, null);
    const words = countWords(draft);
    const inRange = words >= em.minWords && words <= em.maxWords;

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge english-badge">${tag}</span>
          <h2>E-mail dnia</h2>
          <p class="muted">Napisz krótkiego e-maila po angielsku według 3 punktów w stylu CKE. Podpisz się zawsze jako <b>XYZ</b>.</p>
          ${statusLine(locked, practice, 100, fromDb)}
        </div>
        <div class="essay-top-side">
          ${dateSelect(dates, picked, today(), `${level}-email-date`)}
          <div class="chip essay-chip" id="${level}-email-quota">${quotaState.configured ? `Sprawdzenia: ${quotaState.attemptsLeft}/${quotaState.maxPerTask}` : "Tryb wzoru"}</div>
        </div>
      </div>

      <div class="card essay-prompt-card">
        <div class="mm-kicker">Temat: ${esc(em.title)}</div>
        <p class="essay-topic">Napisz nieformalnego e-maila do kolegi z zagranicy (${em.minWords}–${em.maxWords} słów), w którym:</p>
        <div class="essay-reqs">
          <ul>
            ${em.bullets.map((b) => `<li><span class="essay-req-box" aria-hidden="true"></span>${esc(b)}</li>`).join("")}
          </ul>
        </div>
        ${sourceLine(esc(em.source || ""), level, "wypowiedź pisemna")}
      </div>

      <div class="card essay-editor-card">
        <div class="row essay-editor-head">
          <label for="${level}-email-in" style="margin:0;text-transform:uppercase">Twoja wiadomość</label>
          <span id="${level}-email-words" class="essay-word-pill ${inRange ? "ok" : words > em.maxWords ? "over" : ""}">${words} słów · cel: ${em.minWords}–${em.maxWords}</span>
        </div>
        <textarea id="${level}-email-in" class="essay-textarea" rows="7" maxlength="1600" placeholder="${esc(em.greeting)}&#10;&#10;...&#10;&#10;${esc(em.signoff)}" ${grading ? "disabled" : ""}>${esc(draft)}</textarea>
        <p class="essay-privacy">Nie wpisuj danych osobowych. Limit automatycznych sprawdzeń jest wspólny dla zadań pisemnych (${quotaState.maxPerDay} dziennie).</p>
        ${errorMsg ? `<div class="mm-explain warn essay-error" role="alert">${esc(errorMsg)}</div>` : ""}
        <div class="actions essay-actions">
          <button id="${level}-email-grade" type="button" class="btn pri" ${grading ? "disabled" : ""}>${grading ? "Sprawdzam…" : "Sprawdź pracę"}</button>
          <button id="${level}-email-sample" type="button" class="btn alt">${showSample ? "Ukryj wzór" : "Pokaż wzór"}</button>
          <button id="${level}-email-clear" type="button" class="btn" ${grading ? "disabled" : ""}>Wyczyść</button>
        </div>
      </div>

      ${renderFeedback(saved)}

      ${
        showSample
          ? `<div class="card essay-sample-card">
               <div class="mm-kicker">Przykładowa wypowiedź</div>
               <blockquote class="essay-sample-text" style="white-space:pre-line">${esc(em.sample)}</blockquote>
             </div>`
          : ""
      }
    `;

    host.querySelector(`#${level}-email-date`)?.addEventListener("change", (e) => {
      picked = e.target.value;
      showSample = false;
      errorMsg = "";
      render();
      fetchQuota(picked);
    });

    const input = host.querySelector(`#${level}-email-in`);
    input?.addEventListener("input", () => {
      writeStore(draftKey, input.value);
      const pill = host.querySelector(`#${level}-email-words`);
      if (!pill) return;
      const wc = countWords(input.value);
      pill.textContent = `${wc} słów · cel: ${em.minWords}–${em.maxWords}`;
      pill.classList.toggle("ok", wc >= em.minWords && wc <= em.maxWords);
      pill.classList.toggle("over", wc > em.maxWords);
    });

    host.querySelector(`#${level}-email-sample`)?.addEventListener("click", () => {
      showSample = !showSample;
      render();
    });

    const clearBtn = host.querySelector(`#${level}-email-clear`);
    clearBtn?.addEventListener("click", () => {
      if (!clearArmed) {
        clearBtn.textContent = "Na pewno?";
        clearArmed = setTimeout(() => {
          clearArmed = 0;
          const b = host.querySelector(`#${level}-email-clear`);
          if (b) b.textContent = "Wyczyść";
        }, 3000);
        return;
      }
      clearTimeout(clearArmed);
      clearArmed = 0;
      writeStore(draftKey, null);
      writeStore(resKey, null);
      errorMsg = "";
      render();
      toast("Wyczyszczono.");
    });

    host.querySelector(`#${level}-email-grade`)?.addEventListener("click", async () => {
      if (grading) return;
      const text = (host.querySelector(`#${level}-email-in`)?.value || "").trim();
      const wc = countWords(text);
      if (wc < 20) {
        errorMsg = "Napisz co najmniej 20 słów, żeby można było ocenić wiadomość.";
        render();
        return;
      }
      grading = true;
      errorMsg = "";
      render();
      try {
        const h = await authHeaders();
        const resp = await fetch("/api/grade-email", {
          method: "POST",
          headers: h,
          body: JSON.stringify({ date: picked, level, text }),
        });
        const data = await resp.json().catch(() => ({}));
        if (typeof data.attemptsLeft === "number") quotaState.attemptsLeft = data.attemptsLeft;
        if (typeof data.dailyLeft === "number") quotaState.dailyLeft = data.dailyLeft;
        if (!resp.ok || !data.ok) {
          errorMsg = data.error || "Nie udało się sprawdzić pracy. Spróbuj ponownie.";
          if (resp.status === 429 || resp.status === 503) showSample = true;
          grading = false;
          render();
          return;
        }
        writeStore(resKey, data.result);
        grading = false;
        if (data.result.passed) {
          if (practice) onPractice?.("Praca z archiwum zaliczona — bez punktów do rankingu.");
          else if (!locked) onWin(id, `E-mail (${level === "e8" ? "E8" : "EN"})`, 100);
          else toast(`Dobra robota! Wynik: ${data.result.score}/10`);
        } else {
          toast(`Ocena: ${data.result.score}/10 — zerknij na wskazówki poniżej.`);
        }
        render();
      } catch {
        grading = false;
        errorMsg = "Brak połączenia z serwerem sprawdzania. Spróbuj ponownie.";
        render();
      }
    });
  }

  render();
  fetchQuota(picked);
  return {
    refresh() {
      render();
      fetchQuota(picked);
    },
  };
}

export async function initEnglishModes(ctx) {
  const { hosts, level, supabase, today } = ctx;
  const todayStr = today();
  const prefix = level === "e8" ? "e8_en_" : "en_";
  const modes = ["translate", "prep", "error", "tenses", "email"].map((m) => `${prefix}${m}`);
  let dbRows = [];

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("daily_modes")
        .select("mode,publish_date,title,payload")
        .in("mode", modes)
        .lte("publish_date", todayStr)
        .order("publish_date", { ascending: false });
      if (!error && Array.isArray(data)) {
        dbRows = data;
      }
    } catch {
      // brak wierszy w bazie lub offline — używamy wbudowanego harmonogramu
    }
  }

  const resolver = createDayResolver(level, dbRows, todayStr);
  const enhancedCtx = { ...ctx, resolver };

  const ctrls = [
    mountTranslate(hosts.translate, enhancedCtx),
    mountQuizMode(hosts.prepositions, enhancedCtx, {
      key: "prep",
      modeSuffix: "prep",
      idPrefix: "en-prep",
      kicker: "Przyimek / zwrot",
      title: "Przyimki i zwroty",
      subtitle: "Wybierz poprawny przyimek albo wyraz w każdym z trzech zdań.",
      winLabel: "Przyimki",
    }),
    mountErrorHunt(hosts.error, enhancedCtx),
    mountQuizMode(hosts.tenses, enhancedCtx, {
      key: "tense",
      modeSuffix: "tenses",
      idPrefix: "en-tense",
      kicker: "Czas",
      title: "Czasy gramatyczne",
      subtitle: "Dobierz właściwą formę czasownika na podstawie kontekstu i słów-sygnałów.",
      winLabel: "Czasy",
    }),
    mountEmail(hosts.email, enhancedCtx),
  ];
  return {
    refresh() {
      ctrls.forEach((c) => c.refresh());
    },
  };
}

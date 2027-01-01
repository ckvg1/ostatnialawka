import { getCkeLinks, getLocalCkeItems } from "./cke-collections-data.js";
import { getMathOpenTasks } from "./math-open-data.js";
import { mountScratchpad } from "./scratchpad.js";
import { getArkuszGroups, getArkuszCount } from "./arkusze/catalog.js";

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

const SUBJECT_NAMES = {
  polski: "Język polski",
  matematyka: "Matematyka",
  angielski: "Język angielski",
};

const EXAM_NAMES = {
  matura: "Matura 2027",
  e8: "Egzamin ósmoklasisty 2027",
};

function normalizeRow(r) {
  return {
    id: r.id,
    exam: r.exam,
    subject: r.subject,
    category: r.category,
    levelLabel: r.level_label || r.levelLabel || "",
    source: r.source || "",
    sourceUrl: r.source_url || r.sourceUrl || "",
    question: r.question,
    options: Array.isArray(r.options) ? r.options : [],
    answerIndex: typeof r.answer_index === "number" ? r.answer_index : r.answerIndex,
    hint: r.hint || "",
    explanation: r.explanation || "",
    points: Number(r.points) || 20,
    sortOrder: Number(r.sort_order ?? r.sortOrder) || 0,
  };
}

function sourceLinkLabel(url) {
  if (!url) return "";
  if (url.includes("arkusze.pl")) return "arkusze.pl ↗";
  if (url.includes("cke.gov.pl")) return "cke.gov.pl ↗";
  return "źródło ↗";
}

function renderArchiveBox(exam, subject, esc) {
  const groups = getArkuszGroups(exam, subject);
  if (!groups.length) return "";
  const total = getArkuszCount(exam, subject);
  return `
    <details class="cke-archive-box">
      <summary>Pełna lista arkuszy 2022–2026 z arkusze.pl (${total} linków)</summary>
      <div class="cke-archive-groups">
        ${groups
          .map(
            (g) => `
          <div class="cke-archive-group">
            <h4>${esc(g.group)}</h4>
            <div class="cke-archive-links">
              ${g.items
                .map(
                  (a) => `
                <a class="cke-archive-link" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">
                  <span class="badge">${esc(a.tag)}</span>
                  <span class="cke-archive-title">${esc(a.title)}</span>
                  <span aria-hidden="true">↗</span>
                </a>`,
                )
                .join("")}
            </div>
          </div>`,
          )
          .join("")}
      </div>
    </details>
  `;
}

function verdictMeta(verdict, passed) {
  if (verdict === "full") return { cls: "ok", label: "PEŁNY WYNIK" };
  if (verdict === "partial") return { cls: passed ? "ok" : "warn", label: "CZĘŚCIOWO" };
  if (verdict === "unreadable") return { cls: "warn", label: "NIECZYTELNE" };
  return { cls: "warn", label: "DO POPRAWY" };
}

export async function mountCkeCollection(host, ctx) {
  if (!host) return { refresh() {} };
  const { supabase, exam, subject, getAccessToken, esc, toast, onWin, isSolved, onOpenDuel } = ctx;
  const duelCategoryId = `${exam === "e8" ? "e8" : "mat"}-${subject === "matematyka" ? "ma" : subject === "angielski" ? "en" : "pl"}`;
  const links = getCkeLinks(exam, subject);
  const openTasks = subject === "matematyka" ? getMathOpenTasks(exam) : [];
  const hasOpenTasks = openTasks.length > 0;

  let items = getLocalCkeItems(exam, subject);
  let fromDb = false;
  let activeCat = "";
  let activeMode = "all"; // "all" | "open" | "closed"
  let activeOpenId = hasOpenTasks ? openTasks[0].id : "";
  let activePad = null;
  let gradingTaskId = "";
  let openError = "";
  const openQuotas = {}; // taskId -> { attemptsLeft, dailyLeft, maxPerTask, maxPerDay, aiConfigured }

  if (supabase) {
    try {
      let queryRes = await supabase
        .from("cke_collection_items")
        .select("id,exam,subject,category,level_label,source,source_url,question,options,answer_index,hint,explanation,points,sort_order")
        .eq("exam", exam)
        .eq("subject", subject)
        .order("sort_order", { ascending: true });
      // Jeśli kolumna hint nie została jeszcze dodana w Supabase, pobierz bezpiecznie bez niej.
      if (queryRes.error && /hint/i.test(queryRes.error.message || "")) {
        queryRes = await supabase
          .from("cke_collection_items")
          .select("id,exam,subject,category,level_label,source,source_url,question,options,answer_index,explanation,points,sort_order")
          .eq("exam", exam)
          .eq("subject", subject)
          .order("sort_order", { ascending: true });
      }
      if (!queryRes.error && Array.isArray(queryRes.data) && queryRes.data.length > 0) {
        const merged = new Map(items.map((it) => [it.id, it]));
        queryRes.data.map(normalizeRow).forEach((row) => {
          const prev = merged.get(row.id);
          merged.set(row.id, { ...prev, ...row, hint: row.hint || prev?.hint || "" });
        });
        items = [...merged.values()].sort((a, b) => a.sortOrder - b.sortOrder);
        fromDb = true;
      }
    } catch {
      // fallback do zestawu wbudowanego
    }
  }

  const storeKey = `umiesie_col_${exam}_${subject}`;
  const state = readStore(storeKey, {});
  const openStoreKey = `umiesie_math_open_${exam}`;
  const openState = readStore(openStoreKey, {});

  async function authHeaders(includeJson = false) {
    const headers = includeJson ? { "Content-Type": "application/json" } : {};
    try {
      const token = await getAccessToken?.();
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      // gość bez sesji
    }
    return headers;
  }

  async function fetchMathQuota(taskId) {
    if (!taskId) return;
    try {
      const headers = await authHeaders(false);
      const resp = await fetch(`/api/math-quota?taskId=${encodeURIComponent(taskId)}`, { headers });
      if (!resp.ok) return;
      const data = await resp.json();
      openQuotas[taskId] = {
        attemptsLeft: Number(data.attemptsLeft ?? 3),
        dailyLeft: Number(data.dailyLeft ?? 10),
        maxPerTask: Number(data.maxPerTask ?? 3),
        maxPerDay: Number(data.maxPerDay ?? 10),
        aiConfigured: Boolean(data.aiConfigured),
      };
      updateQuotaChip(taskId);
    } catch {
      // ciche pominięcie
    }
  }

  function updateQuotaChip(taskId) {
    const chip = host.querySelector(`[data-math-quota="${taskId}"]`);
    if (!chip) return;
    const q = openQuotas[taskId];
    if (!q) {
      chip.textContent = "Sprawdzenia AI: 3/3";
      return;
    }
    if (!q.aiConfigured) {
      chip.textContent = "Tryb brudnopisu + klucz CKE";
      chip.title = "Automatyczne sprawdzanie AI nie jest jeszcze uruchomione — dostępny brudnopis i pełny klucz CKE";
    } else {
      chip.textContent = `Sprawdzenia AI: ${q.attemptsLeft}/${q.maxPerTask}`;
      chip.title = `Pozostało dziś sprawdzeń matematycznych AI: ${q.dailyLeft}/${q.maxPerDay}`;
    }
  }

  function destroyActivePad() {
    if (activePad) {
      try {
        activePad.destroy();
      } catch {
        // ignore
      }
      activePad = null;
    }
  }

  function renderMathAiResult(res) {
    if (!res || typeof res.score !== "number") return "";
    const meta = verdictMeta(res.verdict, res.passed);
    const stepsHtml = (Array.isArray(res.steps) ? res.steps : [])
      .map(
        (s) => `
          <li class="essay-crit ${s.met ? "met" : "miss"}">
            <span class="essay-crit-mark" aria-hidden="true">${s.met ? "✓" : "×"}</span>
            <div>
              <strong>${esc(s.label)}</strong>
              <p>${esc(s.comment || "")}</p>
            </div>
          </li>`,
      )
      .join("");

    return `
      <div class="math-ai-result ${meta.cls}">
        <div class="row essay-result-head">
          <div>
            <div class="mm-kicker">Ocena według klucza CKE</div>
            <div class="essay-verdict ${meta.cls}">${meta.label}</div>
          </div>
          <div class="essay-score-box ${meta.cls}">
            <b>${Number(res.score)}</b><span>/${Number(res.maxPoints)}</span>
          </div>
        </div>
        <p class="math-ai-summary">${esc(res.summary || "")}</p>
        ${
          res.transcription
            ? `<div class="math-ai-box math-ai-read">
                 <div class="mm-kicker">Jak AI odczytało Twoje obliczenia</div>
                 <p>${esc(res.transcription)}</p>
               </div>`
            : ""
        }
        ${
          res.errorLocation
            ? `<div class="math-ai-box math-ai-err">
                 <div class="mm-kicker">Gdzie jest błąd</div>
                 <p>${esc(res.errorLocation)}</p>
               </div>`
            : ""
        }
        ${stepsHtml ? `<ul class="essay-crit-list math-ai-steps">${stepsHtml}</ul>` : ""}
        ${
          res.tip
            ? `<div class="math-ai-box math-ai-tip">
                 <div class="mm-kicker">Wskazówka na egzamin</div>
                 <p>${esc(res.tip)}</p>
               </div>`
            : ""
        }
      </div>
    `;
  }

  function renderOpenSection() {
    if (!hasOpenTasks || activeMode === "closed") return "";
    const openDone = openTasks.filter((t) => isSolved(t.id) || openState[t.id]?.result?.passed).length;

    return `
      <section class="open-math-section" aria-label="Trudniejsze zadania otwarte z brudnopisem">
        <div class="card open-math-intro">
          <div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">
            <div>
              <span class="badge ${exam === "e8" ? "e8-badge" : ""}">Nowość · Brudnopis + AI</span>
              <h3>Trudniejsze zadania otwarte (${openDone}/${openTasks.length})</h3>
              <p class="muted">Rozpisuj obliczenia rysikiem, palcem albo myszą na kartce w kratkę. Możesz sprawdzić rozwiązanie krok po kroku według klucza CKE.</p>
            </div>
          </div>
        </div>

        ${openTasks
          .map((t, idx) => {
            const st = openState[t.id] || {};
            const locked = isSolved(t.id);
            const passed = Boolean(st.result?.passed);
            const isOpen = t.id === activeOpenId;
            const isGrading = gradingTaskId === t.id;
            const q = openQuotas[t.id];
            const quotaLabel = !q
              ? "Sprawdzenia AI: 3/3"
              : q.aiConfigured
                ? `Sprawdzenia AI: ${q.attemptsLeft}/${q.maxPerTask}`
                : "Tryb brudnopisu + klucz CKE";

            return `
              <article class="card open-math-card ${isOpen ? "is-open" : ""}" data-open-id="${esc(t.id)}">
                <div class="open-math-head">
                  <div class="row" style="align-items:center;gap:8px;flex-wrap:wrap">
                    <span class="badge ${exam === "e8" ? "e8-badge" : ""}">Zad. ${idx + 1} · ${esc(t.category)}</span>
                    <span class="chip">${esc(t.levelLabel)}</span>
                    <span class="chip ${locked || passed ? "ok" : ""}">${locked ? "Zaliczone" : passed ? "Sprawdzone" : `+${t.points} pkt`}</span>
                  </div>
                  <button type="button" class="btn open-math-toggle" data-open-toggle="${esc(t.id)}">
                    ${isOpen ? "Zwiń brudnopis" : "Otwórz brudnopis"}
                  </button>
                </div>

                <p class="cke-col-q">${esc(t.question)}</p>

                ${
                  isOpen
                    ? `
                      <div class="open-math-helpers">
                        <details class="open-math-details">
                          <summary>Podpowiedź</summary>
                          <p>${esc(t.hint)}</p>
                        </details>
                        <details class="open-math-details">
                          <summary>Wzorcowe rozwiązanie i klucz CKE</summary>
                          <div class="open-math-solution">
                            <p><strong>Odpowiedź:</strong> ${esc(t.finalAnswer)}</p>
                            <div class="mm-kicker" style="margin-top:8px">Kroki rozwiązania</div>
                            <ol>${t.solutionSteps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
                            <div class="mm-kicker" style="margin-top:8px">Kryteria punktowania CKE</div>
                            <ul>${t.scoringCriteria.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
                          </div>
                        </details>
                      </div>

                      <div class="open-math-pad-host" data-pad-host="${esc(t.id)}"></div>

                      <div class="open-math-submit">
                        <label class="open-math-note-label">
                          <span>Opcjonalnie: wpisz końcową odpowiedź lub krótką notatkę</span>
                          <input
                            type="text"
                            class="open-math-note"
                            data-math-note="${esc(t.id)}"
                            maxlength="800"
                            placeholder="np. ${esc(t.exam === "e8" ? "x = 600 elementów" : "x = 2, x = √3, x = −√3")}"
                            value="${esc(st.note || "")}"
                            ${isGrading ? "disabled" : ""}
                          />
                        </label>
                        <div class="open-math-actions">
                          <button type="button" class="btn pri" data-math-grade="${esc(t.id)}" ${isGrading ? "disabled" : ""}>
                            ${isGrading ? "Sprawdzam rozwiązanie…" : "Sprawdź rozwiązanie (AI)"}
                          </button>
                          <span class="chip essay-chip" data-math-quota="${esc(t.id)}">${quotaLabel}</span>
                        </div>
                        <p class="essay-privacy">Rysunek jest wysyłany jednorazowo do oceny i nie zapisuje się na serwerze. Twój szkic zostaje lokalnie na tym urządzeniu.</p>
                        ${
                          openError && t.id === activeOpenId
                            ? `<div class="mm-explain warn" role="alert" style="margin-top:8px">${esc(openError)}</div>`
                            : ""
                        }
                        ${
                          isGrading
                            ? `<p class="mm-explain hint" aria-live="polite" style="margin-top:8px">Odczytuję obliczenia z brudnopisu i sprawdzam je według klucza CKE…</p>`
                            : ""
                        }
                      </div>

                      ${renderMathAiResult(st.result)}
                    `
                    : st.result
                      ? `<div class="open-math-mini-res">Ostatni wynik AI: <strong>${Number(st.result.score)}/${Number(st.result.maxPoints)} pkt</strong></div>`
                      : ""
                }

                <p class="cke-source-line">
                  Źródło: ${esc(t.source)}${
                    t.sourceUrl
                      ? ` · <a href="${esc(t.sourceUrl)}" target="_blank" rel="noopener noreferrer">${sourceLinkLabel(t.sourceUrl)}</a>`
                      : ""
                  }
                </p>
              </article>
            `;
          })
          .join("")}
      </section>
    `;
  }

  function renderClosedSection() {
    if (activeMode === "open") return "";
    const cats = [...new Set(items.map((it) => it.category))];
    if (activeCat && !cats.includes(activeCat)) activeCat = "";
    const filtered = activeCat ? items.filter((it) => it.category === activeCat) : items;
    const doneCount = items.filter((it) => isSolved(it.id) || state[it.id]?.pick === it.answerIndex).length;

    return `
      <div class="card">
        <div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">
          <div>
            <h3>Zadania zamknięte ABCD (${doneCount}/${items.length})</h3>
            <p class="muted">Za pierwsze poprawne rozwiązanie każdego zadania zdobywasz +20 pkt do rankingu.</p>
          </div>
          ${
            cats.length > 1
              ? `<label class="date-pick"><span>Dział</span><select class="cke-col-cat" aria-label="Filtruj według działu"><option value="">Wszystkie</option>${cats
                  .map((c) => `<option value="${esc(c)}" ${c === activeCat ? "selected" : ""}>${esc(c)}</option>`)
                  .join("")}</select></label>`
              : ""
          }
        </div>
        ${
          onOpenDuel
            ? `<div class="actions" style="margin-top:12px;justify-content:flex-start"><button type="button" class="btn alt" data-open-duel="${esc(duelCategoryId)}">Rzuć wyzwanie znajomemu (1v1)</button></div>`
            : ""
        }
      </div>

      ${filtered
        .map((it) => {
          const st = state[it.id];
          const answered = st && typeof st.pick === "number";
          const locked = isSolved(it.id);
          const ok = answered && st.pick === it.answerIndex;
          return `
            <article class="card cke-col-card" data-item-id="${esc(it.id)}">
              <div class="row" style="align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
                <span class="badge ${exam === "e8" ? "e8-badge" : ""}">${esc(it.category)}</span>
                ${it.levelLabel ? `<span class="chip">${esc(it.levelLabel)}</span>` : ""}
                <span class="chip">${locked ? "Zaliczone" : `+${it.points} pkt`}</span>
              </div>
              <p class="cke-col-q">${esc(it.question)}</p>
              <div class="en-opts">
                ${it.options
                  .map((opt, idx) => {
                    let cls = "";
                    if (answered) {
                      if (idx === it.answerIndex) cls = "opt-ok";
                      else if (idx === st.pick) cls = "opt-bad";
                    }
                    return `<button type="button" class="btn ${cls}" data-col-id="${esc(it.id)}" data-col-idx="${idx}" ${answered ? "disabled" : ""}>${"ABCD"[idx]}. ${esc(opt)}</button>`;
                  })
                  .join("")}
              </div>
              ${
                it.hint
                  ? `<details class="cke-col-hint"><summary>Podpowiedź</summary><p>${esc(it.hint)}</p></details>`
                  : ""
              }
              ${
                answered
                  ? `<div class="mm-explain ${ok ? "ok" : "warn"}" style="margin-top:10px"><strong>${ok ? "Dobrze!" : "Poprawna odpowiedź: " + "ABCD"[it.answerIndex] + "."}</strong> ${esc(it.explanation)}</div>`
                  : ""
              }
              <p class="cke-source-line">
                Źródło: ${esc(it.source)}${
                  it.sourceUrl
                    ? ` · <a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener noreferrer">${sourceLinkLabel(it.sourceUrl)}</a>`
                    : ""
                }
              </p>
            </article>`;
        })
        .join("")}
    `;
  }

  function render() {
    destroyActivePad();

    host.innerHTML = `
      <section class="card cke-papers">
        <div class="cke-papers-heading">
          <span class="badge ${exam === "e8" ? "e8-badge" : ""}">${EXAM_NAMES[exam]} · ${SUBJECT_NAMES[subject]}</span>
          <h2>Zbiór zadań i oficjalne materiały CKE</h2>
          <p class="muted">Oficjalne dokumenty Centralnej Komisji Egzaminacyjnej oraz zestaw zadań zgodnych z wymaganiami egzaminu. Przy każdym zadaniu podane jest dokładne źródło.${fromDb ? " (Zestaw pobierany z bazy)." : ""}</p>
        </div>
        <div class="cke-links-grid">
          ${links
            .map(
              (l) => `
            <a class="cke-paper-link" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
              <span><strong>${esc(l.title)}</strong><small>${esc(l.desc)}</small></span>
              <span class="cke-paper-arrow" aria-hidden="true">↗</span>
            </a>`,
            )
            .join("")}
        </div>
        ${renderArchiveBox(exam, subject, esc)}
      </section>

      ${
        hasOpenTasks
          ? `<div class="col-mode-tabs" role="tablist" aria-label="Filtr zadań">
               <button type="button" class="btn ${activeMode === "all" ? "pri" : ""}" data-col-mode="all" role="tab" aria-selected="${activeMode === "all"}">Wszystkie (${openTasks.length + items.length})</button>
               <button type="button" class="btn ${activeMode === "open" ? "pri" : ""}" data-col-mode="open" role="tab" aria-selected="${activeMode === "open"}">Otwarte + brudnopis AI (${openTasks.length})</button>
               <button type="button" class="btn ${activeMode === "closed" ? "pri" : ""}" data-col-mode="closed" role="tab" aria-selected="${activeMode === "closed"}">Zamknięte ABCD (${items.length})</button>
             </div>`
          : ""
      }

      ${renderOpenSection()}
      ${renderClosedSection()}
    `;

    // Zdarzenia filtrów trybu (tylko matematyka)
    host.querySelectorAll("[data-col-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMode = btn.dataset.colMode;
        openError = "";
        if (activeMode !== "closed" && !activeOpenId && openTasks.length) {
          activeOpenId = openTasks[0].id;
        }
        render();
      });
    });

    // Zdarzenia zadań otwartych + brudnopis
    host.querySelectorAll("[data-open-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.openToggle;
        openError = "";
        activeOpenId = activeOpenId === id ? "" : id;
        render();
      });
    });

    if (hasOpenTasks && activeMode !== "closed" && activeOpenId) {
      const padHost = host.querySelector(`[data-pad-host="${activeOpenId}"]`);
      if (padHost) {
        activePad = mountScratchpad(padHost, {
          storageKey: activeOpenId,
          paper: "grid",
          label: `Brudnopis do zadania ${activeOpenId}`,
        });
      }
      fetchMathQuota(activeOpenId);

      const noteInput = host.querySelector(`[data-math-note="${activeOpenId}"]`);
      if (noteInput) {
        noteInput.addEventListener("input", () => {
          openState[activeOpenId] = {
            ...(openState[activeOpenId] || {}),
            note: noteInput.value,
          };
          writeStore(openStoreKey, openState);
        });
      }

      const gradeBtn = host.querySelector(`[data-math-grade="${activeOpenId}"]`);
      if (gradeBtn) {
        gradeBtn.addEventListener("click", async () => {
          if (gradingTaskId) return;
          const task = openTasks.find((t) => t.id === activeOpenId);
          if (!task) return;
          const hasInk = Boolean(activePad?.hasInk?.());
          const typedNote = (host.querySelector(`[data-math-note="${task.id}"]`)?.value || "").trim();

          if (!hasInk && typedNote.length < 2) {
            openError = "Zapisz obliczenia w brudnopisie albo wpisz odpowiedź tekstową przed sprawdzeniem.";
            render();
            return;
          }

          let imageDataUrl = "";
          if (hasInk && activePad) {
            try {
              imageDataUrl = activePad.exportForAi();
            } catch {
              openError = "Nie udało się przygotować obrazu z brudnopisu. Spróbuj ponownie.";
              render();
              return;
            }
          }

          openState[task.id] = { ...(openState[task.id] || {}), note: typedNote };
          writeStore(openStoreKey, openState);
          openError = "";
          gradingTaskId = task.id;
          render();

          try {
            const headers = await authHeaders(true);
            const resp = await fetch("/api/grade-math", {
              method: "POST",
              headers,
              body: JSON.stringify({
                taskId: task.id,
                imageDataUrl,
                typedNote,
              }),
            });
            const data = await resp.json().catch(() => ({}));
            if (typeof data.attemptsLeft === "number") {
              openQuotas[task.id] = {
                attemptsLeft: data.attemptsLeft,
                dailyLeft: Number(data.dailyLeft ?? openQuotas[task.id]?.dailyLeft ?? 0),
                maxPerTask: Number(data.maxPerTask ?? 3),
                maxPerDay: Number(data.maxPerDay ?? 10),
                aiConfigured: resp.status !== 503 || data.code !== "GRADING_NOT_CONFIGURED",
              };
            }

            if (!resp.ok || !data.ok) {
              openError = data.error || "Nie udało się teraz sprawdzić rozwiązania.";
              gradingTaskId = "";
              render();
              updateQuotaChip(task.id);
              return;
            }

            const result = data.result;
            openState[task.id] = { ...(openState[task.id] || {}), note: typedNote, result };
            writeStore(openStoreKey, openState);
            gradingTaskId = "";

            if (result.passed) {
              if (!isSolved(task.id)) {
                onWin(task.id, `Zadanie otwarte (${SUBJECT_NAMES[subject]})`, task.points);
              } else {
                toast(`Świetnie! Wynik: ${result.score}/${result.maxPoints} pkt.`);
              }
            } else {
              toast(`Wynik: ${result.score}/${result.maxPoints} pkt — sprawdź wskazówki poniżej.`);
            }
            render();
            updateQuotaChip(task.id);
          } catch {
            gradingTaskId = "";
            openError = "Brak połączenia z serwerem oceny. Sprawdź internet i spróbuj ponownie.";
            render();
          }
        });
      }
    }

    // Zdarzenia zadań zamkniętych ABCD
    host.querySelector(".cke-col-cat")?.addEventListener("change", (e) => {
      activeCat = e.target.value;
      render();
    });
    host.querySelectorAll("[data-open-duel]").forEach((btn) => {
      btn.addEventListener("click", () => onOpenDuel?.(btn.dataset.openDuel));
    });

    host.querySelectorAll("[data-col-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.colId;
        const pick = Number(btn.dataset.colIdx);
        const item = items.find((x) => x.id === id);
        if (!item) return;
        state[id] = { pick };
        writeStore(storeKey, state);
        if (pick === item.answerIndex) {
          if (!isSolved(id)) {
            onWin(id, `Zbiór CKE (${SUBJECT_NAMES[subject]})`, item.points);
          } else {
            toast("Dobrze! To zadanie było już zaliczone.");
          }
        } else {
          toast("Nie tym razem — sprawdź wyjaśnienie poniżej.");
        }
        render();
      });
    });
  }

  render();
  return { refresh: render };
}

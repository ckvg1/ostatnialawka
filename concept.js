// concept.js – Codzienny tryb „Wyjaśnij” (pojęcia, motywy, bohaterowie i epoki na maturę) oceniany przez Gemini na serwerze.
import { CONCEPT_PROMPTS } from "./concept-data.js";

const MIN_TARGET_WORDS = 25;
const MAX_TARGET_WORDS = 110;
const MIN_SUBMIT_WORDS = 8;
const MAX_SUBMIT_WORDS = 200;
const MIN_SUBMIT_CHARS = 25;
const MAX_SUBMIT_CHARS = 1200;

function countWords(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

function readStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // tryb prywatny lub brak miejsca
  }
}

function categoryBadgeClass(category) {
  const c = String(category || "").toLowerCase();
  if (c.includes("motyw") || c.includes("symbol")) return "concept-badge-motive";
  if (c.includes("bohater") || c.includes("postawa")) return "concept-badge-hero";
  if (c.includes("epoka") || c.includes("gatunek")) return "concept-badge-epoch";
  return "concept-badge-term";
}

function statusNote(locked, practice) {
  if (locked) {
    return `<p class="lock-note">Zaliczone na tym koncie. Możesz nadal sprawdzić wzór albo podejrzeć swoją ocenę.</p>`;
  }
  if (practice) {
    return `<p class="lock-note">Archiwum. Możesz poćwiczyć i dostać ocenę AI, ale punkty do rankingu liczą się tylko w dniu publikacji.</p>`;
  }
  return "";
}

export function initConcept({
  getAccessToken,
  esc,
  toast,
  onWin,
  onPractice,
  isSolved,
  today,
}) {
  const host = document.getElementById("view-concept");
  if (!host) return null;

  const getAvailable = () => {
    const day = today();
    const list = CONCEPT_PROMPTS.filter((p) => p.publish_date <= day).sort((a, b) =>
      b.publish_date.localeCompare(a.publish_date),
    );
    return list.length ? list : [CONCEPT_PROMPTS[0]];
  };

  let available = getAvailable();
  let pickedDate =
    available.find((p) => p.publish_date === today())?.publish_date ||
    available[0].publish_date;
  let quotaState = {
    attemptsLeft: 2,
    dailyLeft: 4,
    maxPerTask: 2,
    maxPerDay: 4,
    aiConfigured: true,
  };
  let grading = false;
  let showHint = false;
  let showSample = false;
  let errorMsg = "";
  let clearArmed = 0;

  async function authHeaders() {
    const headers = { "Content-Type": "application/json" };
    try {
      const token = await getAccessToken?.();
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      // gość bez sesji
    }
    return headers;
  }

  async function fetchQuota(date) {
    try {
      const headers = await authHeaders();
      const resp = await fetch(`/api/concept-quota?date=${encodeURIComponent(date)}`, {
        headers: headers.Authorization ? { Authorization: headers.Authorization } : {},
      });
      if (!resp.ok) return;
      const data = await resp.json();
      quotaState = {
        attemptsLeft: Number(data.attemptsLeft ?? 2),
        dailyLeft: Number(data.dailyLeft ?? 4),
        maxPerTask: Number(data.maxPerTask ?? 2),
        maxPerDay: Number(data.maxPerDay ?? 4),
        aiConfigured: Boolean(data.aiConfigured),
      };
      updateQuotaChip();
    } catch {
      // ciche pominięcie odświeżenia licznika
    }
  }

  function updateQuotaChip() {
    const chip = host.querySelector("#concept-quota-chip");
    if (!chip) return;
    if (!quotaState.aiConfigured) {
      chip.textContent = "Tryb wzoru";
      chip.title = "Ocena AI chwilowo niedostępna — dostępna checklista i wzór";
    } else {
      chip.textContent = `Oceny AI: ${quotaState.attemptsLeft}/${quotaState.maxPerTask}`;
      chip.title = `Pozostało dziś łącznie ocen AI (Akapit + Wyjaśnij): ${quotaState.dailyLeft}/${quotaState.maxPerDay}`;
    }
  }

  function updateWordCounter(text) {
    const counter = host.querySelector("#concept-words");
    if (!counter) return;
    const words = countWords(text);
    const inRange = words >= MIN_TARGET_WORDS && words <= MAX_TARGET_WORDS;
    counter.textContent = `${words} słów · cel: ${MIN_TARGET_WORDS}–${MAX_TARGET_WORDS}`;
    counter.classList.toggle("ok", inRange);
    counter.classList.toggle("over", words > MAX_TARGET_WORDS);
  }

  function renderFeedback(saved) {
    if (!saved) return "";
    const verdictCls = saved.passed ? "ok" : "warn";
    const verdictText = saved.passed ? "ZALICZONE" : "DO POPRAWY";
    const criteriaHtml = (saved.criteria || [])
      .map(
        (c) => `
          <li class="essay-crit ${c.met ? "met" : "miss"}">
            <span class="essay-crit-mark" aria-hidden="true">${c.met ? "✓" : "×"}</span>
            <div>
              <strong>${esc(c.label)}</strong>
              <p>${esc(c.comment || "")}</p>
            </div>
          </li>`,
      )
      .join("");

    return `
      <div class="card essay-result-card">
        <div class="row essay-result-head">
          <div>
            <div class="mm-kicker">Ocena egzaminatora AI</div>
            <div class="essay-verdict ${verdictCls}">${verdictText}</div>
          </div>
          <div class="essay-score-box ${verdictCls}">
            <b>${Number(saved.score)}</b><span>/10</span>
          </div>
        </div>
        <p class="essay-summary">${esc(saved.summary || "")}</p>
        <ul class="essay-crit-list">${criteriaHtml}</ul>
        <div class="essay-notes-grid">
          <div class="essay-note ok">
            <span class="mm-problem-label">Co wyszło dobrze</span>
            <p>${esc(saved.strength || "")}</p>
          </div>
          <div class="essay-note warn">
            <span class="mm-problem-label">Co warto doprecyzować</span>
            <p>${esc(saved.improvement || "")}</p>
          </div>
        </div>
        ${
          saved.improvedExample
            ? `<div class="mm-fix-line essay-improved">
                 <span>Przykład ulepszenia:</span>${esc(saved.improvedExample)}
               </div>`
            : ""
        }
      </div>`;
  }

  function render() {
    available = getAvailable();
    const row =
      available.find((p) => p.publish_date === pickedDate) || available[0];
    pickedDate = row.publish_date;
    const id = `concept-${row.publish_date}`;
    const locked = isSolved(id);
    const practice = !locked && row.publish_date !== today();
    const draftKey = `umiesie_concept_draft_${row.publish_date}`;
    const resultKey = `umiesie_concept_res_${row.publish_date}`;
    const rawDraft = readStorage(draftKey, "");
    const draft = typeof rawDraft === "string" ? rawDraft : "";
    const rawSaved = readStorage(resultKey, null);
    const savedResult =
      rawSaved &&
      typeof rawSaved === "object" &&
      typeof rawSaved.score === "number" &&
      Array.isArray(rawSaved.criteria)
        ? rawSaved
        : null;
    const words = countWords(draft);
    const inRange = words >= MIN_TARGET_WORDS && words <= MAX_TARGET_WORDS;

    const dateOptions = available
      .map(
        (d) =>
          `<option value="${d.publish_date}" ${d.publish_date === row.publish_date ? "selected" : ""}>${d.publish_date === today() ? "Dziś · " : ""}${d.publish_date} (${esc(d.category)})</option>`,
      )
      .join("");

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge ${categoryBadgeClass(row.category)}">${esc(row.category)}</span>
          <h2>Wyjaśnij</h2>
          <p class="muted">Wytłumacz swoimi słowami zagadnienie obowiązujące na maturze z polskiego.</p>
          ${statusNote(locked, practice)}
        </div>
        <div class="essay-top-side">
          ${
            available.length > 1
              ? `<label class="date-pick">Dzień
                   <select id="concept-date" aria-label="Wybierz dzień pojęcia">${dateOptions}</select>
                 </label>`
              : ""
          }
          <div class="chip essay-chip" id="concept-quota-chip">${
            quotaState.aiConfigured
              ? `Oceny AI: ${quotaState.attemptsLeft}/${quotaState.maxPerTask}`
              : "Tryb wzoru"
          }</div>
        </div>
      </div>

      <div class="card essay-prompt-card">
        <div class="mm-kicker">Wyjaśnij, co to za zagadnienie</div>
        <div class="concept-term">${esc(row.term)}</div>
        <div class="essay-reqs">
          <div class="mm-problem-label">W odpowiedzi warto zawrzeć</div>
          <ul>
            ${row.checklist.map((item) => `<li><span class="essay-req-box" aria-hidden="true"></span>${esc(item)}</li>`).join("")}
          </ul>
        </div>
        <div class="essay-tip-row">
          <button type="button" id="concept-hint-btn" class="btn essay-small-btn">${showHint ? "Ukryj podpowiedź" : "Podpowiedź"}</button>
          ${showHint ? `<p class="mm-explain hint essay-tip-box">${esc(row.hint)}</p>` : ""}
        </div>
      </div>

      <div class="card essay-editor-card">
        <div class="row essay-editor-head">
          <label for="concept-input" style="margin:0;text-transform:uppercase">Twoje wyjaśnienie</label>
          <span id="concept-words" class="essay-word-pill ${inRange ? "ok" : words > MAX_TARGET_WORDS ? "over" : ""}">${words} słów · cel: ${MIN_TARGET_WORDS}–${MAX_TARGET_WORDS}</span>
        </div>
        <textarea
          id="concept-input"
          class="essay-textarea concept-textarea"
          rows="5"
          maxlength="${MAX_SUBMIT_CHARS}"
          placeholder="Wyjaśnij własnymi słowami, co oznacza „${esc(row.term)}” i podaj krótki przykład…"
          ${grading ? "disabled" : ""}
        >${esc(draft)}</textarea>
        <p class="essay-privacy">Nie wpisuj danych osobowych. Limit ocen AI jest wspólny dla trybów Akapit dnia i Wyjaśnij (${quotaState.maxPerDay} dziennie).</p>
        ${errorMsg ? `<div class="mm-explain warn essay-error" role="alert">${esc(errorMsg)}</div>` : ""}
        <div class="actions essay-actions">
          <button id="concept-grade-btn" type="button" class="btn pri" ${grading ? "disabled" : ""}>${grading ? "Sprawdzam…" : "Sprawdź z AI"}</button>
          <button id="concept-sample-btn" type="button" class="btn alt">${showSample ? "Ukryj wzór" : "Pokaż wzór"}</button>
          <button id="concept-clear-btn" type="button" class="btn" ${grading ? "disabled" : ""}>Wyczyść</button>
        </div>
        ${grading ? `<p class="mm-explain hint essay-loading" aria-live="polite">Sprawdzam poprawność wyjaśnienia i konkretny przykład…</p>` : ""}
      </div>

      ${renderFeedback(savedResult)}

      ${
        showSample
          ? `<div class="card essay-sample-card">
               <div class="mm-kicker">Wzorcowe wyjaśnienie</div>
               <blockquote class="essay-sample-text">${esc(row.sample)}</blockquote>
               <p class="muted">Nie musisz pisać identycznie — liczy się zrozumienie pojęcia własnymi słowami i poprawny kontekst.</p>
             </div>`
          : ""
      }
    `;

    const dateSel = host.querySelector("#concept-date");
    if (dateSel) {
      dateSel.addEventListener("change", () => {
        pickedDate = dateSel.value;
        showHint = false;
        showSample = false;
        errorMsg = "";
        render();
        fetchQuota(pickedDate);
      });
    }

    const input = host.querySelector("#concept-input");
    if (input) {
      input.addEventListener("input", () => {
        writeStorage(draftKey, input.value);
        updateWordCounter(input.value);
      });
    }

    host.querySelector("#concept-hint-btn")?.addEventListener("click", () => {
      showHint = !showHint;
      render();
    });

    host.querySelector("#concept-sample-btn")?.addEventListener("click", () => {
      showSample = !showSample;
      render();
    });

    const clearBtn = host.querySelector("#concept-clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (!clearArmed) {
          clearBtn.textContent = "Na pewno?";
          clearArmed = setTimeout(() => {
            clearArmed = 0;
            const b = host.querySelector("#concept-clear-btn");
            if (b) b.textContent = "Wyczyść";
          }, 3000);
          return;
        }
        clearTimeout(clearArmed);
        clearArmed = 0;
        writeStorage(draftKey, null);
        writeStorage(resultKey, null);
        errorMsg = "";
        render();
        toast("Wyczyszczono pole.");
      });
    }

    host.querySelector("#concept-grade-btn")?.addEventListener("click", async () => {
      if (grading) return;
      const text = (host.querySelector("#concept-input")?.value || "").trim();
      const wc = countWords(text);
      if (text.length < MIN_SUBMIT_CHARS || wc < MIN_SUBMIT_WORDS) {
        errorMsg = `Napisz co najmniej ${MIN_SUBMIT_WORDS} słów (${MIN_SUBMIT_CHARS} znaków), żeby AI mogło ocenić wyjaśnienie.`;
        render();
        return;
      }
      if (wc > MAX_SUBMIT_WORDS) {
        errorMsg = `Skróć wyjaśnienie do maksymalnie ${MAX_SUBMIT_WORDS} słów.`;
        render();
        return;
      }

      errorMsg = "";
      grading = true;
      render();

      try {
        const headers = await authHeaders();
        const resp = await fetch("/api/grade-concept", {
          method: "POST",
          headers,
          body: JSON.stringify({ date: row.publish_date, text }),
        });
        const data = await resp.json().catch(() => ({}));
        if (typeof data.attemptsLeft === "number") {
          quotaState.attemptsLeft = data.attemptsLeft;
        }
        if (typeof data.dailyLeft === "number") {
          quotaState.dailyLeft = data.dailyLeft;
        }

        if (!resp.ok || !data.ok) {
          errorMsg = data.error || "Nie udało się sprawdzić wyjaśnienia. Spróbuj ponownie.";
          if (resp.status === 429 || resp.status === 503) {
            showSample = true;
          }
          grading = false;
          render();
          updateQuotaChip();
          return;
        }

        const result = data.result;
        writeStorage(resultKey, result);
        grading = false;

        if (result.passed) {
          if (practice) {
            onPractice("Pojęcie z archiwum zaliczone — bez punktów do rankingu.");
          } else if (!locked) {
            toast(`Pojęcie zaliczone! Wynik: ${result.score}/10`);
            onWin(id, "Wyjaśnij");
          } else {
            toast(`Dobra robota! Wynik: ${result.score}/10`);
          }
        } else {
          toast(`Ocena: ${result.score}/10 — sprawdź wskazówki poniżej.`);
        }
        render();
        updateQuotaChip();
      } catch {
        grading = false;
        errorMsg = "Brak połączenia z serwerem oceny. Sprawdź internet i spróbuj ponownie.";
        render();
      }
    });
  }

  render();
  fetchQuota(pickedDate);

  return {
    refresh() {
      render();
      fetchQuota(pickedDate);
    },
  };
}

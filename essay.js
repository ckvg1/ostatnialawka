// essay.js – Codzienny tryb „Akapit dnia” (wstęp / argument / zakończenie).
import { ESSAY_PROMPTS } from "./essay-data.js";
import { mountScratchpad } from "./scratchpad.js";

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

function partBadgeClass(part) {
  if (part === "argument") return "essay-badge-arg";
  if (part === "zakończenie") return "essay-badge-end";
  return "essay-badge-intro";
}

function partLabel(part) {
  if (part === "argument") return "Argument";
  if (part === "zakończenie") return "Zakończenie";
  return "Wstęp";
}

function statusNote(locked, practice) {
  if (locked) {
    return `<p class="lock-note">Zaliczone na tym koncie. Możesz nadal sprawdzić wzór albo podejrzeć swoją ocenę.</p>`;
  }
  if (practice) {
    return `<p class="lock-note">Archiwum. Możesz poćwiczyć i sprawdzić pracę, ale punkty do rankingu liczą się tylko w dniu publikacji.</p>`;
  }
  return "";
}

export function initEssay({
  getAccessToken,
  esc,
  toast,
  onWin,
  onPractice,
  isSolved,
  today,
}) {
  const host = document.getElementById("view-essay");
  if (!host) return null;

  const getAvailable = () => {
    const day = today();
    const list = ESSAY_PROMPTS.filter((p) => p.publish_date <= day).sort((a, b) =>
      b.publish_date.localeCompare(a.publish_date),
    );
    return list.length ? list : [ESSAY_PROMPTS[0]];
  };

  let available = getAvailable();
  let pickedDate =
    available.find((p) => p.publish_date === today())?.publish_date ||
    available[0].publish_date;
  let quotaState = { attemptsLeft: 2, dailyLeft: 3, maxPerTask: 2, aiConfigured: true };
  let grading = false;
  let showTip = false;
  let showSample = false;
  let showPad = false;
  let essayPad = null;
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
      const resp = await fetch(`/api/essay-quota?date=${encodeURIComponent(date)}`, {
        headers: headers.Authorization ? { Authorization: headers.Authorization } : {},
      });
      if (!resp.ok) return;
      const data = await resp.json();
      quotaState = {
        attemptsLeft: Number(data.attemptsLeft ?? 2),
        dailyLeft: Number(data.dailyLeft ?? 3),
        maxPerTask: Number(data.maxPerTask ?? 2),
        aiConfigured: Boolean(data.aiConfigured),
      };
      updateQuotaChip();
    } catch {
      // ciche pominięcie odświeżenia licznika
    }
  }

  function updateQuotaChip() {
    const chip = host.querySelector("#essay-quota-chip");
    if (!chip) return;
    if (!quotaState.aiConfigured) {
      chip.textContent = "Tryb wzoru";
      chip.title = "Automatyczne sprawdzanie chwilowo niedostępne — dostępna checklista i wzór";
    } else {
      chip.textContent = `Sprawdzenia: ${quotaState.attemptsLeft}/${quotaState.maxPerTask}`;
      chip.title = `Pozostało dziś łącznie sprawdzeń: ${quotaState.dailyLeft}`;
    }
  }

  function updateWordCounter(text, row) {
    const counter = host.querySelector("#essay-words");
    if (!counter) return;
    const words = countWords(text);
    const inRange = words >= row.minWords && words <= row.maxWords;
    counter.textContent = `${words} słów · cel: ${row.minWords}–${row.maxWords}`;
    counter.classList.toggle("ok", inRange);
    counter.classList.toggle("over", words > row.maxWords);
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
            <div class="mm-kicker">Ocena pracy</div>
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
            <span class="mm-problem-label">Jedna rzecz do poprawy</span>
            <p>${esc(saved.improvement || "")}</p>
          </div>
        </div>
        ${
          saved.improvedExample
            ? `<div class="mm-fix-line essay-improved">
                 <span>Propozycja poprawy:</span>${esc(saved.improvedExample)}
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
    const id = `essay-${row.publish_date}`;
    const locked = isSolved(id);
    const practice = !locked && row.publish_date !== today();
    const draftKey = `umiesie_essay_draft_${row.publish_date}`;
    const resultKey = `umiesie_essay_res_${row.publish_date}`;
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
    const inRange = words >= row.minWords && words <= row.maxWords;

    const dateOptions = available
      .map(
        (d) =>
          `<option value="${d.publish_date}" ${d.publish_date === row.publish_date ? "selected" : ""}>${d.publish_date === today() ? "Dziś · " : ""}${d.publish_date} (${partLabel(d.part)})</option>`,
      )
      .join("");

    host.innerHTML = `
      <div class="card row essay-top">
        <div>
          <span class="badge ${partBadgeClass(row.part)}">${esc(partLabel(row.part))}</span>
          <h2>Akapit dnia</h2>
          <p class="muted">${esc(row.title)}</p>
          ${statusNote(locked, practice)}
        </div>
        <div class="essay-top-side">
          ${
            available.length > 1
              ? `<label class="date-pick">Dzień
                   <select id="essay-date" aria-label="Wybierz dzień zadania">${dateOptions}</select>
                 </label>`
              : ""
          }
          <div class="chip essay-chip" id="essay-quota-chip">${
            quotaState.aiConfigured
              ? `Sprawdzenia: ${quotaState.attemptsLeft}/${quotaState.maxPerTask}`
              : "Tryb wzoru"
          }</div>
        </div>
      </div>

      <div class="card essay-prompt-card">
        <div class="mm-kicker">Polecenie · ${esc(row.lektura)}</div>
        <blockquote class="quote-box essay-topic">${esc(row.topic)}</blockquote>
        <div class="essay-reqs">
          <div class="mm-problem-label">Na co zwrócić uwagę (kryteria maturalne)</div>
          <ul>
            ${row.requirements.map((req) => `<li><span class="essay-req-box" aria-hidden="true"></span>${esc(req)}</li>`).join("")}
          </ul>
        </div>
        <div class="essay-tip-row">
          <button type="button" id="essay-tip-btn" class="btn essay-small-btn">${showTip ? "Ukryj podpowiedź" : "Podpowiedź"}</button>
          ${showTip ? `<p class="mm-explain hint essay-tip-box">${esc(row.tip)}</p>` : ""}
        </div>
      </div>

      <div class="card essay-editor-card">
        <div class="row essay-editor-head">
          <label for="essay-input" style="margin:0;text-transform:uppercase">Twoja odpowiedź (${esc(partLabel(row.part))})</label>
          <span id="essay-words" class="essay-word-pill ${inRange ? "ok" : words > row.maxWords ? "over" : ""}">${words} słów · cel: ${row.minWords}–${row.maxWords}</span>
        </div>
        <textarea
          id="essay-input"
          class="essay-textarea"
          rows="7"
          maxlength="1800"
          placeholder="Napisz tutaj ${esc(row.part)} na podany temat…"
          ${grading ? "disabled" : ""}
        >${esc(draft)}</textarea>
        <p class="essay-privacy">Nie wpisuj danych osobowych. Tekst jest sprawdzany jednorazowo i nie zapisuje się na serwerze.</p>
        ${errorMsg ? `<div class="mm-explain warn essay-error" role="alert">${esc(errorMsg)}</div>` : ""}
        <div class="actions essay-actions">
          <button id="essay-grade-btn" type="button" class="btn pri" ${grading ? "disabled" : ""}>${grading ? "Sprawdzam…" : "Sprawdź pracę"}</button>
          <button id="essay-pad-btn" type="button" class="btn">${showPad ? "Ukryj brudnopis" : "Brudnopis (linie)"}</button>
          <button id="essay-sample-btn" type="button" class="btn alt">${showSample ? "Ukryj wzór" : "Pokaż wzór"}</button>
          <button id="essay-clear-btn" type="button" class="btn" ${grading ? "disabled" : ""}>Wyczyść</button>
        </div>
        ${showPad ? `<div id="essay-pad-host" class="essay-pad-host"></div>` : ""}
        ${grading ? `<p class="mm-explain hint essay-loading" aria-live="polite">Sprawdzam Twoją wypowiedź według kryteriów maturalnych…</p>` : ""}
      </div>

      ${renderFeedback(savedResult)}

      ${
        showSample
          ? `<div class="card essay-sample-card">
               <div class="mm-kicker">Wzorcowy przykład</div>
               <blockquote class="essay-sample-text">${esc(row.sample)}</blockquote>
               <p class="muted">To jedna z możliwych poprawnych realizacji — na maturze liczy się własna myśl, konkretny przykład i spełnienie kryteriów.</p>
             </div>`
          : ""
      }
    `;

    // Zdarzenia
    const dateSel = host.querySelector("#essay-date");
    if (dateSel) {
      dateSel.addEventListener("change", () => {
        pickedDate = dateSel.value;
        showTip = false;
        showSample = false;
        errorMsg = "";
        render();
        fetchQuota(pickedDate);
      });
    }

    const input = host.querySelector("#essay-input");
    if (input) {
      input.addEventListener("input", () => {
        writeStorage(draftKey, input.value);
        updateWordCounter(input.value, row);
      });
    }

    host.querySelector("#essay-tip-btn")?.addEventListener("click", () => {
      showTip = !showTip;
      render();
    });

    host.querySelector("#essay-sample-btn")?.addEventListener("click", () => {
      showSample = !showSample;
      render();
    });

    if (essayPad) {
      try {
        essayPad.destroy();
      } catch {
        // ignore
      }
      essayPad = null;
    }
    if (showPad) {
      const padHost = host.querySelector("#essay-pad-host");
      if (padHost) {
        essayPad = mountScratchpad(padHost, {
          storageKey: `essay_${row.publish_date}`,
          paper: "lines",
          label: `Brudnopis do akapitu dnia ${row.publish_date}`,
        });
      }
    }

    host.querySelector("#essay-pad-btn")?.addEventListener("click", () => {
      showPad = !showPad;
      render();
    });

    const clearBtn = host.querySelector("#essay-clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (!clearArmed) {
          clearBtn.textContent = "Na pewno?";
          clearArmed = setTimeout(() => {
            clearArmed = 0;
            const b = host.querySelector("#essay-clear-btn");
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

    host.querySelector("#essay-grade-btn")?.addEventListener("click", async () => {
      if (grading) return;
      const text = (host.querySelector("#essay-input")?.value || "").trim();
      const wc = countWords(text);
      if (text.length < 40 || wc < 15) {
        errorMsg = "Napisz co najmniej 15 słów (40 znaków), żeby można było rzetelnie ocenić tekst.";
        render();
        return;
      }
      if (wc > 260) {
        errorMsg = "Skróć wypowiedź do maksymalnie 260 słów.";
        render();
        return;
      }

      errorMsg = "";
      grading = true;
      render();

      try {
        const headers = await authHeaders();
        const resp = await fetch("/api/grade-essay", {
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
          errorMsg = data.error || "Nie udało się ocenić wypowiedzi. Spróbuj ponownie.";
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
            onPractice("Akapit z archiwum zaliczony — bez punktów do rankingu.");
          } else if (!locked) {
            toast(`Akapit dnia zaliczony! Wynik: ${result.score}/10`);
            onWin(id, "Akapit dnia");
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

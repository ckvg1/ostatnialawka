// modes.js – Wisielec, Hasło dnia (Wordle), Kto to powiedział?, Oś czasu
const POLISH_ALPHA = "AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ".split("");

export async function initModes({ supabase, toast, esc, onWin, today }) {
  const { data, error } = await supabase
    .from("daily_modes")
    .select("mode,publish_date,title,payload")
    .eq("publish_date", today());

  if (error) {
    console.warn("Błąd pobierania trybów:", error);
  }
  const byMode = Object.fromEntries((data || []).map((r) => [r.mode, r]));

  renderHangman(byMode.hangman, { toast, esc, onWin, today });
  renderWordle(byMode.wordle, { toast, esc, onWin, today });
  renderQuote(byMode.quote, { toast, esc, onWin, today });
  renderTimeline(byMode.timeline, { toast, esc, onWin, today });
}

/* ===== 1. WISIELEC NA SZKOLNEJ TABLICY ===== */
function renderHangman(row, { toast, esc, onWin, today }) {
  const host = document.getElementById("view-hangman");
  if (!host) return;
  if (!row) {
    host.innerHTML = `<div class="card"><h2>Wisielec lektur</h2><p class="muted">Brak zadania na dziś.</p></div>`;
    return;
  }
  const { answer, clue, category } = row.payload;
  const word = answer.toUpperCase();
  const guessed = new Set();
  let wrong = 0;
  const maxWrong = 6;
  let done = false;

  const draw = () => {
    const masked = [...word]
      .map((ch) => (ch === " " ? " " : guessed.has(ch) ? ch : "_"))
      .join(" ");

    host.innerHTML = `
      <div class="card row">
        <div>
          <span class="badge">${esc(category || "Wisielec")}</span>
          <h2>Wisielec lektur</h2>
          <p class="muted">${esc(clue)}</p>
        </div>
        <div class="chip">Błędy: ${wrong}/${maxWrong}</div>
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

    host.querySelectorAll("[data-l]").forEach((btn) =>
      btn.addEventListener("click", () => {
        if (done) return;
        const l = btn.dataset.l;
        guessed.add(l);
        if (!word.includes(l)) wrong++;
        if ([...word].every((ch) => ch === " " || guessed.has(ch))) {
          done = true;
          toast("Brawo! Odgadłeś hasło.");
          onWin(`hangman-${today()}`, "Wisielec lektur");
        } else if (wrong >= maxWrong) {
          done = true;
          toast(`Koniec prób! Hasło to: ${word}`);
        }
        draw();
      }),
    );
  };
  draw();
}

/* ===== 2. HASŁO DNIA (WORDLE) ===== */
function renderWordle(row, { toast, esc, onWin, today }) {
  const host = document.getElementById("view-wordle");
  if (!host) return;
  if (!row) {
    host.innerHTML = `<div class="card"><h2>Hasło dnia</h2><p class="muted">Brak hasła na dziś.</p></div>`;
    return;
  }
  const target = row.payload.answer.toUpperCase();
  const len = target.length;
  const maxTries = 6;
  const guesses = [];
  let done = false;

  const draw = () => {
    const rowsHtml = Array.from({ length: maxTries }, (_, r) => {
      const g = guesses[r] || "";
      const cells = Array.from({ length: len }, (_, c) => {
        const ch = g[c] || "";
        let cls = "wl-cell";
        if (r < guesses.length) {
          if (ch === target[c]) cls += " hit";
          else if (target.includes(ch)) cls += " near";
          else cls += " miss";
        }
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
        </div>
        <div class="chip">Próba: ${Math.min(guesses.length + (done ? 0 : 1), maxTries)}/${maxTries}</div>
      </div>
      <div class="card wl-wrap">
        <div class="wl-board">${rowsHtml}</div>
        <form id="wl-form" class="row" style="flex-wrap:nowrap;margin-top:14px">
          <input id="wl-in" type="text" maxlength="${len}" placeholder="Wpisz ${len} liter" ${done ? "disabled" : ""} />
          <button class="btn pri" type="submit" ${done ? "disabled" : ""}>Sprawdź</button>
        </form>
      </div>
    `;

    host.querySelector("#wl-form").onsubmit = (e) => {
      e.preventDefault();
      if (done) return;
      const val = host.querySelector("#wl-in").value.trim().toUpperCase();
      if (val.length !== len) return toast(`Wpisz dokładnie ${len} liter.`);
      guesses.push(val);
      if (val === target) {
        done = true;
        toast("Hasło odgadnięte!");
        onWin(`wordle-${today()}`, "Hasło dnia");
      } else if (guesses.length >= maxTries) {
        done = true;
        toast(`Koniec prób! Hasło to: ${target}`);
      }
      draw();
    };
  };
  draw();
}

/* ===== 3. KTO TO POWIEDZIAŁ? ===== */
function renderQuote(row, { toast, esc, onWin, today }) {
  const host = document.getElementById("view-quote");
  if (!host) return;
  if (!row) {
    host.innerHTML = `<div class="card"><h2>Kto to powiedział?</h2><p class="muted">Brak zagadki na dziś.</p></div>`;
    return;
  }
  const { text, options, answer, note } = row.payload;
  let picked = null;

  const draw = () => {
    host.innerHTML = `
      <div class="card">
        <span class="badge">${esc(row.title)}</span>
        <h2>Kto to powiedział?</h2>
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

    host.querySelectorAll("[data-i]").forEach((b) =>
      b.addEventListener("click", () => {
        picked = parseInt(b.dataset.i, 10);
        if (picked === answer) {
          toast("Dobra odpowiedź!");
          onWin(`quote-${today()}`, "Kto to powiedział?");
        } else {
          toast("To nie ta odpowiedź – sprawdź wyjaśnienie poniżej.");
        }
        draw();
      }),
    );
  };
  draw();
}

/* ===== 4. OŚ CZASU ===== */
function renderTimeline(row, { toast, esc, onWin, today }) {
  const host = document.getElementById("view-timeline");
  if (!host) return;
  if (!row) {
    host.innerHTML = `<div class="card"><h2>Oś czasu</h2><p class="muted">Brak zadania na dziś.</p></div>`;
    return;
  }
  const { prompt, items, order } = row.payload;
  const current = items.map((label, idx) => ({ label, idx })).reverse();
  let solved = false;

  const draw = () => {
    host.innerHTML = `
      <div class="card">
        <span class="badge">${esc(row.title)}</span>
        <h2>Oś czasu</h2>
        <p class="muted">${esc(prompt || "Ułóż od najstarszego do najnowszego:")}</p>
        <div class="tl-list">
          ${current
            .map(
              (it, pos) => `
            <div class="tl-item">
              <span class="tl-num">${pos + 1}</span>
              <span class="tl-label">${esc(it.label)}</span>
              <div class="tl-btns">
                <button type="button" class="btn" data-up="${pos}" ${pos === 0 || solved ? "disabled" : ""}>↑</button>
                <button type="button" class="btn" data-dn="${pos}" ${pos === current.length - 1 || solved ? "disabled" : ""}>↓</button>
              </div>
            </div>`,
            )
            .join("")}
        </div>
        <button id="tl-check" class="btn pri wide" type="button" ${solved ? "disabled" : ""}>Sprawdź kolejność</button>
      </div>
    `;

    host.querySelectorAll("[data-up]").forEach(
      (b) =>
        (b.onclick = () => {
          const p = +b.dataset.up;
          [current[p - 1], current[p]] = [current[p], current[p - 1]];
          draw();
        }),
    );
    host.querySelectorAll("[data-dn]").forEach(
      (b) =>
        (b.onclick = () => {
          const p = +b.dataset.dn;
          [current[p + 1], current[p]] = [current[p], current[p + 1]];
          draw();
        }),
    );
    host.querySelector("#tl-check").onclick = () => {
      const ok = current.every((it, pos) => it.idx === order[pos]);
      if (ok) {
        solved = true;
        toast("Idealna chronologia!");
        onWin(`timeline-${today()}`, "Oś czasu");
        draw();
      } else {
        toast("Jeszcze nie ta kolejność – spróbuj zamienić pozycje.");
      }
    };
  };
  draw();
}

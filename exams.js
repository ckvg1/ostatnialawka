// Zadania CKE. Odpowiedzi sprawdza Supabase, nie przeglądarka.
import { ckePapers } from "./arkusze/cke.js";
import { getArkuszGroups, getArkuszCount } from "./arkusze/catalog.js";

let ctx,
  tasks = [],
  done = new Map(),
  level = "P",
  category = "";

export async function initExams(c) {
  ctx = c;
  const { supabase, user } = ctx;
  if (!supabase) {
    tasks = [];
    done = new Map();
    ctx.taskLoadFailed = false;
    paint();
    return;
  }
  const { data, error } = await supabase
    .from("cke_tasks")
    .select("id,level,category,source,question,options,points,hint,fields,tip")
    .order("sort");
  if (error) {
    tasks = [];
    ctx.taskLoadFailed = true;
    console.error(error);
  } else {
    tasks = data || [];
    ctx.taskLoadFailed = false;
  }
  done = new Map();
  if (user && !error) {
    const res = await supabase
      .from("cke_attempts")
      .select("task_id,correct,tries");
    (res.data || []).forEach((a) => done.set(a.task_id, a));
    const review = await supabase.rpc("cke_review");
    (review.data || []).forEach((v) => {
      const a = done.get(v.task_id);
      if (a) Object.assign(a, { choice: v.choice, answer: v.answer });
    });
  }
  paint();
}

function paint() {
  const { esc } = ctx;
  const host = document.getElementById("view-exams");
  const inLevel = tasks.filter((t) => t.level === level);
  const cats = [...new Set(inLevel.map((t) => t.category))];
  if (!cats.includes(category)) category = "";
  const tab = (v, name) =>
    `<button type="button" class="tab ${level === v ? "on" : ""}" data-level="${v}">${name}</button>`;

  host.innerHTML = `
    <section class="card cke-papers" aria-labelledby="cke-papers-title">
      <div class="cke-papers-heading">
        <span class="cke-papers-kicker">Materiały do ćwiczeń</span>
        <h2 id="cke-papers-title">Oficjalne arkusze CKE</h2>
        <p class="muted">Otwórz arkusz w nowej karcie i sprawdź się na prawdziwym egzaminie.</p>
      </div>
      <div class="cke-papers-list">
        ${ckePapers
          .map(
            ({ year, basic, advanced }) => `
          <article class="cke-paper-year">
            <h3>Matematyka <span>${year}</span></h3>
            <div class="cke-paper-links">
              <a class="cke-paper-link" href="${basic}" target="_blank" rel="noopener noreferrer"><span>Poziom podstawowy</span><span class="cke-paper-arrow" aria-hidden="true">↗</span></a>
              <a class="cke-paper-link cke-paper-link-advanced" href="${advanced}" target="_blank" rel="noopener noreferrer"><span>Poziom rozszerzony</span><span class="cke-paper-arrow" aria-hidden="true">↗</span></a>
            </div>
          </article>`,
          )
          .join("")}
      </div>
      <details class="cke-archive-box">
        <summary>Wszystkie arkusze 2022–2026 — podstawa, rozszerzenie, próbne i poprawkowe (${getArkuszCount("matura", "matematyka")} linków)</summary>
        <div class="cke-archive-groups">
          ${getArkuszGroups("matura", "matematyka")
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
    </section>
    ${!ctx.supabase || ctx.taskLoadFailed ? '<div class="card muted">Zadania interaktywne są chwilowo niedostępne.</div>' : ""}
    <div class="card">
      <h2>Zadania maturalne</h2>
      <p class="muted">Punkty dostajesz raz za każde zadanie. W zadaniach ABCD masz jedną próbę.</p>
      <div class="tabs">${tab("P", "Podstawa")}${tab("R", "Rozszerzenie")}</div>
      <label for="cke-cat">Kategoria</label>
      <select id="cke-cat"><option value="">Wszystkie</option>${cats.map((c) => `<option ${c === category ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
    </div>
    ${inLevel
      .filter((t) => !category || t.category === category)
      .map(card)
      .join("")}`;

  host.querySelectorAll("[data-level]").forEach(
    (b) =>
      (b.onclick = () => {
        level = b.dataset.level;
        paint();
      }),
  );
  host.querySelector("#cke-cat").onchange = (e) => {
    category = e.target.value;
    paint();
  };
  host
    .querySelectorAll("[data-answer]")
    .forEach((b) => (b.onclick = () => send(b, b.dataset.answer)));
  host.querySelectorAll("form").forEach(
    (f) =>
      (f.onsubmit = (e) => {
        e.preventDefault();
        const values = [...f.querySelectorAll("input")].map((i) =>
          i.value.trim(),
        );
        if (values.every(Boolean)) send(f, values.join(";"));
      }),
  );
}

function card(t) {
  const { esc } = ctx;
  const a = done.get(t.id);
  const closed = !!t.options;
  const locked = a && (a.correct || closed);
  let answer;
  if (locked && closed && a.answer) {
    const choice = a.choice || (a.correct ? a.answer : "");
    answer = `<div class="actions" style="justify-content:flex-start;flex-wrap:wrap">${t.options
      .map((o, i) => {
        const letter = "abcd"[i];
        const good = letter === a.answer;
        const mine = letter === choice;
        const note = [mine && "Twoja odpowiedź", good && "poprawna"]
          .filter(Boolean)
          .join(", ");
        return `<button type="button" class="btn ${good ? "opt-ok" : mine ? "opt-bad" : ""}" disabled>${good ? "✓ " : mine ? "✗ " : ""}${letter.toUpperCase()}. ${esc(o)}${note ? ` (${note})` : ""}</button>`;
      })
      .join(
        "",
      )}</div><p class="lock-note">${a.correct ? "Zaliczone." : "Błędna odpowiedź. Próba wykorzystana."}</p>`;
  } else if (locked)
    answer = `<p class="lock-note">${a.correct ? "Zaliczone." : "Błędna odpowiedź. Próba wykorzystana."}</p>`;
  else if (closed)
    answer = `<div class="actions" style="justify-content:flex-start;flex-wrap:wrap">${t.options.map((o, i) => `<button type="button" class="btn" data-id="${esc(t.id)}" data-answer="${"ABCD"[i]}">${"ABCD"[i]}. ${esc(o)}</button>`).join("")}</div>`;
  else
    answer = `<form class="row" data-id="${esc(t.id)}">${(t.fields || [t.hint || "Odpowiedź"]).map((f) => `<label>${esc(f)} <input type="text" maxlength="40" autocomplete="off" required></label>`).join("")}<button class="btn pri">Sprawdź</button></form>`;
  return `<div class="card">
    <span class="badge">${esc(t.category)}</span> <span class="chip">+${t.points} pkt</span>
    <p style="white-space:pre-line">${esc(t.question)}</p>
    ${answer}
    ${t.tip ? `<details><summary>Podpowiedź</summary><p>${esc(t.tip)}</p></details>` : ""}
    <p class="muted">${esc(t.source)}</p>
  </div>`;
}

async function send(el, answer) {
  const { supabase, user, toast, onSolved } = ctx;
  const id = el.dataset.id;
  const buttons = el.closest(".card").querySelectorAll("button");
  buttons.forEach((b) => (b.disabled = true));
  if (!user) {
    const res = await supabase.rpc("check_cke", {
      p_task: id,
      p_answer: answer,
    });
    const reveal =
      !res.error && el.closest(".card").querySelector("[data-answer]")
        ? (await supabase.rpc("cke_guest_answer", { p_task: id })).data
        : null;
    buttons.forEach((b) => (b.disabled = false));
    if (res.error) {
      console.error(res.error);
      return toast("Nie udało się sprawdzić odpowiedzi. Spróbuj ponownie.");
    }
    if (reveal) {
      done.set(id, {
        correct: res.data,
        choice: answer.toLowerCase(),
        answer: reveal,
      });
      paint();
    }
    return toast(
      res.data
        ? "Dobrze! Zaloguj się, żeby zbierać punkty."
        : "Niepoprawna odpowiedź.",
    );
  }
  const { data, error } = await supabase.rpc("submit_cke", {
    p_task: id,
    p_answer: answer,
  });
  if (error) {
    buttons.forEach((b) => (b.disabled = false));
    console.error(error);
    return toast("Nie zapisano odpowiedzi. Spróbuj ponownie.");
  }
  done.set(id, {
    correct: data.correct,
    choice:
      data.choice !== undefined
        ? data.choice?.toLowerCase()
        : answer.toLowerCase(),
    answer: data.answer,
  });
  if (!data.correct && el.tagName === "FORM") done.delete(id);
  toast(
    data.correct
      ? data.awarded
        ? `Dobrze! +${data.awarded} pkt`
        : "To zadanie masz już zaliczone."
      : "Niepoprawna odpowiedź.",
  );
  if (el.tagName === "FORM" && !data.correct)
    return buttons.forEach((b) => (b.disabled = false));
  paint();
  if (data.awarded) await onSolved();
}

import { getCkeLinks, getLocalCkeItems } from "./cke-collections-data.js";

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
    localStorage.setItem(key, JSON.stringify(val));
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
    explanation: r.explanation || "",
    points: Number(r.points) || 20,
    sortOrder: Number(r.sort_order ?? r.sortOrder) || 0,
  };
}

export async function mountCkeCollection(host, ctx) {
  if (!host) return { refresh() {} };
  const { supabase, exam, subject, esc, toast, onWin, isSolved } = ctx;
  const links = getCkeLinks(exam, subject);
  let items = getLocalCkeItems(exam, subject);
  let fromDb = false;
  let activeCat = "";

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("cke_collection_items")
        .select("id,exam,subject,category,level_label,source,source_url,question,options,answer_index,explanation,points,sort_order")
        .eq("exam", exam)
        .eq("subject", subject)
        .order("sort_order", { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        items = data.map(normalizeRow);
        fromDb = true;
      }
    } catch {
      // fallback do zestawu wbudowanego
    }
  }

  const storeKey = `umiesie_col_${exam}_${subject}`;
  const state = readStore(storeKey, {});

  function render() {
    const cats = [...new Set(items.map((it) => it.category))];
    if (activeCat && !cats.includes(activeCat)) activeCat = "";
    const filtered = activeCat ? items.filter((it) => it.category === activeCat) : items;
    const doneCount = items.filter((it) => isSolved(it.id) || state[it.id]?.pick === it.answerIndex).length;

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
      </section>

      <div class="card">
        <div class="row" style="align-items:center;gap:12px;flex-wrap:wrap">
          <div>
            <h3>Zadania interaktywne (${doneCount}/${items.length})</h3>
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
                answered
                  ? `<div class="mm-explain ${ok ? "ok" : "warn"}" style="margin-top:10px"><strong>${ok ? "Dobrze!" : "Poprawna odpowiedź: " + "ABCD"[it.answerIndex] + "."}</strong> ${esc(it.explanation)}</div>`
                  : ""
              }
              <p class="cke-source-line">
                Źródło: ${esc(it.source)}${
                  it.sourceUrl
                    ? ` · <a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener noreferrer">cke.gov.pl ↗</a>`
                    : ""
                }
              </p>
            </article>`;
        })
        .join("")}
    `;

    host.querySelector(".cke-col-cat")?.addEventListener("change", (e) => {
      activeCat = e.target.value;
      render();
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

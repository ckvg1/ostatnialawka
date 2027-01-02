// duel.js — moduł "Pojedynek 1v1 przez link (Wyzwanie z przerwy)".
// 100% client-side: zero kont, zero logowania, zero bazy danych, zero reklam.
import {
  DUEL_CATEGORIES,
  DUEL_DEFAULT_COUNT,
  DUEL_ALLOWED_COUNTS,
  DUEL_MAX_NICK,
  DUEL_STORAGE_KEY,
  DUEL_VERSION,
  getDuelCategory,
  getDuelCategoryId,
  getPoolForCategory,
  sanitizeNick,
  generateSeed,
  buildDuelQuestions,
  buildAnswersMask,
  isMaskHit,
  encodeDuelPayload,
  decodeDuelPayload,
  extractDuelParam,
  buildDuelUrl,
  formatTimeSec,
  formatTimeDelta,
  compareDuelResults,
} from "./duel-core.js";
import { downloadDuelCardPng, renderDuelCardCanvas } from "./duel-card.js";

function readLocalState() {
  try {
    const raw = localStorage.getItem(DUEL_STORAGE_KEY);
    if (!raw) return { nick: "", history: [] };
    const parsed = JSON.parse(raw);
    return {
      nick: typeof parsed?.nick === "string" ? sanitizeNick(parsed.nick, "") : "",
      history: Array.isArray(parsed?.history) ? parsed.history.slice(0, 12) : [],
    };
  } catch {
    return { nick: "", history: [] };
  }
}

function writeLocalState(state) {
  try {
    localStorage.setItem(
      DUEL_STORAGE_KEY,
      JSON.stringify({
        nick: sanitizeNick(state.nick, ""),
        history: Array.isArray(state.history) ? state.history.slice(0, 12) : [],
      }),
    );
  } catch {
    // ignore quota errors
  }
}

/** Bezpieczne tworzenie elementu DOM z tekstem (bez HTML injection dla nicków). */
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = String(v);
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2), v);
    } else if (v === true) {
      node.setAttribute(k, "");
    } else {
      node.setAttribute(k, String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

export function initDuel({ host, toast, onOpenDuelTab, getCurrentContext, getLoggedInNick }) {
  if (!host) return null;

  let local = readLocalState();
  let guestNickDraft = "";
  let phase = "lobby"; // "lobby" | "incoming" | "error" | "playing" | "result"
  let errorMessage = "";
  let selectedCategoryId = getDuelCategoryId(
    getCurrentContext?.().exam || "matura",
    getCurrentContext?.().subject || "polski",
  );
  let selectedCount = DUEL_DEFAULT_COUNT;
  let cardFormat = "story"; // "story" | "feed"

  // Aktualna runda
  let rivalPayload = null;
  let activeSeed = 0;
  let activeCategoryId = selectedCategoryId;
  let activeCount = DUEL_DEFAULT_COUNT;
  let activeNick = "Gracz 1";
  let questions = [];
  let qIndex = 0;
  let questionStartAt = 0;
  let runStartAt = 0;
  let answers = []; // { pick, correct, ms }
  let answeredCurrent = false;
  let lastResult = null;
  let lastEncoded = "";
  let lastShareUrl = "";
  let timerId = 0;
  let keyBound = false;

  const stopTimer = () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = 0;
    }
  };

  const getNickFallback = () => (rivalPayload ? "Gracz 2" : "Gracz 1");

  const getLockedNick = () => {
    const raw = typeof getLoggedInNick === "function" ? getLoggedInNick() : "";
    return sanitizeNick(raw, "");
  };

  const resolveDuelNick = (guestRaw = "") => {
    const locked = getLockedNick();
    if (locked) return locked;
    const clean = sanitizeNick(guestRaw, "");
    guestNickDraft = clean;
    return clean || getNickFallback();
  };

  const saveHistoryEntry = (entry) => {
    local.history = [entry, ...local.history].slice(0, 12);
    writeLocalState(local);
  };

  const copyText = async (text, okMsg = "Skopiowano link!") => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        toast?.(okMsg);
        return true;
      }
    } catch {
      // fallback niżej
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      toast?.(ok ? okMsg : "Zaznacz link ręcznie i skopiuj.");
      return ok;
    } catch {
      toast?.("Zaznacz link ręcznie i skopiuj.");
      return false;
    }
  };

  const shareChallenge = async (url, text) => {
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: "UMIE SIĘ — Pojedynek 1v1",
          text,
          url,
        });
        return;
      }
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
    await copyText(url, "Skopiowano link do wyzwania!");
  };

  const startRound = ({ categoryId, seed, count, nick, rival = null }) => {
    stopTimer();
    const cat = getDuelCategory(categoryId) || DUEL_CATEGORIES[0];
    const pool = getPoolForCategory(cat.id);
    const finalCount = Math.max(3, Math.min(pool.length, Math.round(Number(count) || DUEL_DEFAULT_COUNT)));
    const qs = buildDuelQuestions(cat.id, seed, finalCount);
    if (!qs.length) {
      toast?.("Brak pytań w wybranym dziale.");
      return;
    }
    rivalPayload = rival;
    activeCategoryId = cat.id;
    activeSeed = seed >>> 0;
    activeCount = qs.length;
    activeNick = sanitizeNick(nick, rival ? "Gracz 2" : "Gracz 1");
    questions = qs;
    qIndex = 0;
    answers = [];
    answeredCurrent = false;
    lastResult = null;
    lastEncoded = "";
    lastShareUrl = "";
    phase = "playing";
    const now = Date.now();
    runStartAt = now;
    questionStartAt = now;
    render();
    startTimer();
  };

  const startTimer = () => {
    stopTimer();
    const tick = () => {
      if (phase !== "playing") {
        stopTimer();
        return;
      }
      const totalEl = host.querySelector("[data-duel-total-time]");
      const ghostPaceEl = host.querySelector("[data-duel-ghost-pace]");
      const now = Date.now();
      const totalElapsed = now - runStartAt;
      if (totalEl) totalEl.textContent = formatTimeSec(totalElapsed);

      if (rivalPayload && ghostPaceEl && !answeredCurrent) {
        const qElapsed = now - questionStartAt;
        const rivalQMs = rivalPayload.perQuestionMs[qIndex] ?? 0;
        if (qElapsed < rivalQMs) {
          ghostPaceEl.textContent = `Duch na pyt. ${qIndex + 1}: ${formatTimeSec(rivalQMs)}`;
          ghostPaceEl.classList.remove("behind");
          ghostPaceEl.classList.add("ahead");
        } else {
          ghostPaceEl.textContent = `Duch odpowiedział po ${formatTimeSec(rivalQMs)}`;
          ghostPaceEl.classList.remove("ahead");
          ghostPaceEl.classList.add("behind");
        }
      }
    };
    tick();
    timerId = setInterval(tick, 100);
  };

  const pickAnswer = (optIdx) => {
    if (phase !== "playing" || answeredCurrent) return;
    const q = questions[qIndex];
    if (!q || optIdx < 0 || optIdx >= q.options.length) return;
    const ms = Math.max(50, Math.round(Date.now() - questionStartAt));
    const correct = optIdx === q.answerIndex;
    answers.push({ pick: optIdx, correct, ms });
    answeredCurrent = true;
    render();
  };

  const nextQuestion = () => {
    if (phase !== "playing" || !answeredCurrent) return;
    if (qIndex + 1 >= questions.length) {
      finishRound();
      return;
    }
    qIndex += 1;
    answeredCurrent = false;
    questionStartAt = Date.now();
    render();
    startTimer();
  };

  const finishRound = () => {
    stopTimer();
    const perQuestionMs = answers.map((a) => a.ms);
    const totalTimeMs = perQuestionMs.reduce((sum, ms) => sum + ms, 0);
    const score = answers.filter((a) => a.correct).length;
    const answersMask = buildAnswersMask(answers.map((a) => a.correct));

    lastResult = {
      v: DUEL_VERSION,
      categoryId: activeCategoryId,
      seed: activeSeed,
      count: activeCount,
      nick: activeNick,
      score,
      totalTimeMs,
      perQuestionMs,
      answersMask,
    };

    try {
      lastEncoded = encodeDuelPayload(lastResult);
      lastShareUrl = buildDuelUrl(`${location.origin}/`, lastEncoded);
    } catch {
      lastEncoded = "";
      lastShareUrl = "";
    }

    const cat = getDuelCategory(activeCategoryId);
    const cmp = rivalPayload ? compareDuelResults(rivalPayload, lastResult) : null;
    saveHistoryEntry({
      ts: Date.now(),
      categoryId: activeCategoryId,
      categoryLabel: cat?.label || activeCategoryId,
      nick: activeNick,
      score,
      count: activeCount,
      totalTimeMs,
      rivalNick: rivalPayload?.nick || null,
      rivalScore: rivalPayload?.score ?? null,
      winner: cmp?.winner || null,
    });

    phase = "result";
    render();
  };

  const getContextCategoryId = () => {
    const ctx = getCurrentContext?.() || {};
    return getDuelCategoryId(ctx.exam || "matura", ctx.subject || "polski");
  };

  const renderLobby = () => {
    const catId = getContextCategoryId();
    selectedCategoryId = catId;
    const cat = getDuelCategory(catId) || DUEL_CATEGORIES[0];
    const poolLen = getPoolForCategory(cat.id).length;
    const validCounts = DUEL_ALLOWED_COUNTS.filter((c) => c <= poolLen);
    if (!validCounts.includes(selectedCount)) selectedCount = validCounts[validCounts.length - 1] || Math.min(10, poolLen);

    const lockedNick = getLockedNick();
    const nickInput = lockedNick
      ? null
      : el("input", {
          id: "duel-nick-input",
          type: "text",
          class: "duel-input",
          maxlength: String(DUEL_MAX_NICK),
          placeholder: "Gracz 1",
          value: guestNickDraft,
          autocomplete: "off",
          "aria-label": "Twój nick na ten pojedynek (maksymalnie 12 znaków)",
        });

    const nickField = lockedNick
      ? el("div", { class: "duel-field" }, [
          el("div", { class: "duel-label", text: "Grasz jako" }),
          el("div", { class: "duel-active-cat" }, [
            el("span", { class: "duel-cat-name", text: lockedNick }),
            el("small", { class: "duel-cat-meta", text: "nick zalogowanego konta" }),
          ]),
        ])
      : el("div", { class: "duel-field" }, [
          el("label", { for: "duel-nick-input", text: "Twój nick na ten pojedynek (opcjonalnie, maks. 12 znaków)" }),
          nickInput,
        ]);

    const activeCatBox = el("div", { class: "duel-active-cat" }, [
      el("span", { class: "duel-cat-name", text: cat.label }),
      el("small", { class: "duel-cat-meta", text: `${poolLen} pytań w puli` }),
    ]);

    const countRow = el(
      "div",
      { class: "duel-count-row", role: "group", "aria-label": "Liczba pytań" },
      validCounts.map((n) =>
        el("button", {
          type: "button",
          class: `btn duel-count-btn ${n === selectedCount ? "alt" : ""}`,
          "aria-pressed": String(n === selectedCount),
          text: `${n} pytań`,
          onclick: () => {
            if (nickInput) guestNickDraft = sanitizeNick(nickInput.value, "");
            selectedCount = n;
            render();
          },
        }),
      ),
    );

    const startBtn = el("button", {
      type: "button",
      class: "btn pri wide duel-start-btn",
      text: `Rozpocznij wyzwanie (${selectedCount} pytań)`,
      onclick: () => {
        const nick = resolveDuelNick(nickInput?.value || "");
        startRound({
          categoryId: cat.id,
          seed: generateSeed(),
          count: selectedCount,
          nick,
          rival: null,
        });
      },
    });

    const card = el("div", { class: "card duel-card" }, [
      el("div", { class: "duel-head" }, [
        el("span", { class: "badge", text: lockedNick ? `${cat.label} · 1v1` : `${cat.label} · bez logowania` }),
        el("h2", { text: `Pojedynek 1v1: ${cat.label}` }),
        el("p", {
          class: "muted",
          text: "Zagraj rundę z aktualnej kategorii i wyślij znajomemu krótki link z tymi samymi pytaniami. Aby zmienić egzamin lub przedmiot, użyj paska na górze.",
        }),
      ]),
      nickField,
      el("div", { class: "duel-field" }, [
        el("div", { class: "duel-label", text: "Aktualny dział" }),
        activeCatBox,
      ]),
      el("div", { class: "duel-field" }, [
        el("div", { class: "duel-label", text: "Długość rundy" }),
        countRow,
      ]),
      el("p", {
        class: "duel-tip",
        text: "Czas biegnie ciągle i nie pauzuje po przełączeniu karty. Remis punktowy rozstrzyga krótszy czas.",
      }),
      startBtn,
    ]);

    const sections = [card];
    const matchingHistory = local.history.filter((h) => h.categoryId === cat.id);

    if (matchingHistory.length > 0) {
      const histItems = matchingHistory.slice(0, 5).map((h) => {
        const statusText = h.rivalNick
          ? h.winner === "player"
            ? "WYGRANA"
            : h.winner === "rival"
              ? "PRZEGRANA"
              : "REMIS"
          : "WYZWANIE";
        const statusCls = h.rivalNick
          ? h.winner === "player"
            ? "ok"
            : h.winner === "rival"
              ? "bad"
              : "tie"
          : "neutral";
        const label = h.rivalNick
          ? `${h.nick} ${h.score}/${h.count} vs ${h.rivalNick} ${h.rivalScore}/${h.count}`
          : `${h.nick}: ${h.score}/${h.count} · ${formatTimeSec(h.totalTimeMs)}`;
        return el("li", { class: "duel-hist-item" }, [
          el("div", { class: "duel-hist-info" }, [
            el("span", { class: `duel-mini-pill ${statusCls}`, text: statusText }),
            el("strong", { text: h.categoryLabel || h.categoryId }),
            el("span", { class: "muted", text: label }),
          ]),
          el("button", {
            type: "button",
            class: "btn duel-hist-btn",
            text: "Zagraj",
            onclick: () => {
              selectedCategoryId = cat.id;
              startRound({
                categoryId: cat.id,
                seed: generateSeed(),
                count: h.count || DUEL_DEFAULT_COUNT,
                nick: resolveDuelNick(nickInput?.value || ""),
                rival: null,
              });
            },
          }),
        ]);
      });
      sections.push(
        el("div", { class: "card duel-card" }, [
          el("h3", { text: "Ostatnie pojedynki na tym urządzeniu" }),
          el("ul", { class: "duel-hist-list" }, histItems),
        ]),
      );
    }

    return sections;
  };

  const renderIncoming = () => {
    const r = rivalPayload;
    const cat = getDuelCategory(r.categoryId);
    const lockedNick = getLockedNick();
    const nickInput = lockedNick
      ? null
      : el("input", {
          id: "duel-incoming-nick",
          type: "text",
          class: "duel-input",
          maxlength: String(DUEL_MAX_NICK),
          placeholder: "Gracz 2",
          value: guestNickDraft,
          autocomplete: "off",
          "aria-label": "Twój nick na ten pojedynek (maksymalnie 12 znaków)",
        });

    const nickField = lockedNick
      ? el("div", { class: "duel-field" }, [
          el("div", { class: "duel-label", text: "Grasz jako" }),
          el("div", { class: "duel-active-cat" }, [
            el("span", { class: "duel-cat-name", text: lockedNick }),
            el("small", { class: "duel-cat-meta", text: "nick zalogowanego konta" }),
          ]),
        ])
      : el("div", { class: "duel-field" }, [
          el("label", { for: "duel-incoming-nick", text: "Twój nick na ten pojedynek (maks. 12 znaków)" }),
          nickInput,
        ]);

    const headline = el("h2", { class: "duel-incoming-title" }, [
      el("span", { class: "duel-nick-hl", text: r.nick }),
      " rzucił Ci wyzwanie w dziale ",
      el("span", { class: "duel-cat-hl", text: cat?.label || r.categoryId }),
      "!",
    ]);

    return [
      el("div", { class: "card duel-card duel-incoming" }, [
        el("span", { class: "badge", text: "Wyzwanie z przerwy · 1v1" }),
        headline,
        el("div", { class: "duel-target-box" }, [
          el("div", { class: "duel-target-label", text: "Wynik do pobicia" }),
          el("div", {
            class: "duel-target-score",
            text: `${r.score}/${r.count} w ${formatTimeSec(r.totalTimeMs)}`,
          }),
          el("div", {
            class: "muted",
            text: lockedNick
              ? "Identyczne pytania i kolejność odpowiedzi"
              : "Bez logowania · identyczne pytania i kolejność odpowiedzi",
          }),
        ]),
        nickField,
        el("p", {
          class: "duel-tip",
          text: "Uwaga: czas biegnie ciągle — przełączenie karty przeglądarki go nie zatrzymuje.",
        }),
        el("div", { class: "actions duel-actions" }, [
          el("button", {
            type: "button",
            class: "btn pri wide",
            text: "Przyjmuję wyzwanie",
            onclick: () => {
              const nick = resolveDuelNick(nickInput?.value || "");
              startRound({
                categoryId: r.categoryId,
                seed: r.seed,
                count: r.count,
                nick,
                rival: r,
              });
            },
          }),
          el("button", {
            type: "button",
            class: "btn wide",
            text: "Zagraj własną rundę",
            onclick: () => {
              rivalPayload = null;
              phase = "lobby";
              render();
            },
          }),
        ]),
      ]),
    ];
  };

  const renderError = () => [
    el("div", { class: "card duel-card duel-error" }, [
      el("span", { class: "badge", text: "Błąd linku" }),
      el("h2", { text: "Nie udało się otworzyć pojedynku" }),
      el("p", {
        class: "muted",
        text: errorMessage || "Ten link jest uszkodzony lub ucięty. Poproś znajomego o przesłanie go jeszcze raz albo zacznij własną rundę.",
      }),
      el("button", {
        type: "button",
        class: "btn pri",
        text: "Zagraj własną rundę",
        onclick: () => {
          rivalPayload = null;
          errorMessage = "";
          phase = "lobby";
          // Wyczyść uszkodzony parametr z URL bez przeładowania strony
          try {
            const url = new URL(location.href);
            url.searchParams.delete("duel");
            if (url.hash.includes("pojedynek")) url.hash = "";
            history.replaceState(null, "", url);
          } catch {
            // ignore
          }
          render();
        },
      }),
    ]),
  ];

  const renderGhostBar = () => {
    if (!rivalPayload) return null;
    const completed = answers.length;
    let playerScore = 0;
    let rivalScoreSoFar = 0;
    for (let i = 0; i < completed; i++) {
      if (answers[i].correct) playerScore++;
      if (isMaskHit(rivalPayload.answersMask, i)) rivalScoreSoFar++;
    }
    const diff = playerScore - rivalScoreSoFar;
    const diffLabel =
      completed === 0
        ? `Do pobicia: ${rivalPayload.score}/${rivalPayload.count}`
        : diff > 0
          ? `Prowadzisz +${diff} pkt`
          : diff < 0
            ? `Strata ${diff} pkt`
            : "Remis punktowy";

    const lastAns = completed > 0 ? answers[completed - 1] : null;
    const lastRivalMs = completed > 0 ? rivalPayload.perQuestionMs[completed - 1] : 0;
    const paceText =
      answeredCurrent && lastAns
        ? `Pyt. ${completed}: ${formatTimeDelta(lastAns.ms - lastRivalMs)}`
        : `Duch na pyt. ${qIndex + 1}: ${formatTimeSec(rivalPayload.perQuestionMs[qIndex] ?? 0)}`;

    const pct = Math.round((completed / activeCount) * 100);
    return el("div", { class: "duel-ghost-bar", "aria-live": "polite" }, [
      el("div", { class: "duel-ghost-top" }, [
        el("span", { class: "duel-ghost-name" }, [
          "Duch: ",
          el("strong", { text: rivalPayload.nick }),
          ` (${rivalScoreSoFar} pkt po ${completed})`,
        ]),
        el("span", {
          class: `duel-ghost-diff ${diff > 0 ? "ahead" : diff < 0 ? "behind" : ""}`,
          text: diffLabel,
        }),
      ]),
      el("div", { class: "duel-ghost-track", "aria-hidden": "true" }, [
        el("span", { class: "duel-ghost-fill", style: `width:${pct}%` }),
      ]),
      el("div", {
        class: "duel-ghost-pace",
        "data-duel-ghost-pace": "1",
        text: paceText,
      }),
    ]);
  };

  const renderPlaying = () => {
    const q = questions[qIndex];
    const cat = getDuelCategory(activeCategoryId);
    const lastAns = answeredCurrent ? answers[answers.length - 1] : null;
    const scoreNow = answers.filter((a) => a.correct).length;

    const topBar = el("div", { class: "duel-play-top" }, [
      el("span", { class: "chip", text: `${cat?.shortLabel || activeCategoryId}` }),
      el("span", { class: "chip", text: `Pytanie ${qIndex + 1}/${activeCount}` }),
      el("span", { class: "chip", text: `Punkty: ${scoreNow}` }),
      el("span", { class: "chip duel-timer-chip" }, [
        "Czas: ",
        el("strong", { "data-duel-total-time": "1", text: formatTimeSec(Date.now() - runStartAt) }),
      ]),
    ]);

    const optButtons = q.options.map((optText, idx) => {
      let cls = "btn duel-opt";
      if (answeredCurrent) {
        if (idx === q.answerIndex) cls += " opt-ok";
        else if (lastAns && idx === lastAns.pick) cls += " opt-bad";
      }
      return el(
        "button",
        {
          type: "button",
          class: cls,
          disabled: answeredCurrent,
          "aria-label": `Odpowiedź ${"ABCD"[idx]}: ${optText}`,
          onclick: () => pickAnswer(idx),
        },
        [
          el("span", { class: "duel-opt-key", text: "ABCD"[idx] }),
          el("span", { class: "duel-opt-text", text: optText }),
        ],
      );
    });

    const dots = el(
      "div",
      { class: "duel-dots", "aria-label": "Postęp pytań" },
      questions.map((_, i) => {
        const a = answers[i];
        const cls = a
          ? a.correct
            ? "ok"
            : "bad"
          : i === qIndex
            ? "now"
            : "";
        return el("span", { class: `duel-dot ${cls}`, text: String(i + 1) });
      }),
    );

    const children = [
      topBar,
      renderGhostBar(),
      dots,
      el("div", { class: "duel-q-meta" }, [
        el("span", { class: "badge", text: q.category || cat?.label || "Pytanie" }),
      ]),
      el("h2", { class: "duel-q-text", text: q.question }),
      el("div", { class: "duel-opts" }, optButtons),
    ];

    if (answeredCurrent && lastAns) {
      const msg = lastAns.correct
        ? `Dobrze! (${formatTimeSec(lastAns.ms)})`
        : `Pudło — poprawna: ${"ABCD"[q.answerIndex]}. (${formatTimeSec(lastAns.ms)})`;
      children.push(
        el("div", { class: `mm-explain ${lastAns.correct ? "ok" : "warn"} duel-explain`, "aria-live": "polite" }, [
          el("strong", { text: msg }),
          q.explanation ? ` ${q.explanation}` : "",
        ]),
      );
      children.push(
        el("div", { class: "actions duel-next-wrap" }, [
          el("button", {
            type: "button",
            class: "btn pri wide",
            text: qIndex + 1 >= activeCount ? "Zobacz wynik pojedynku" : "Następne pytanie (Enter)",
            onclick: nextQuestion,
          }),
        ]),
      );
    } else {
      children.push(
        el("p", {
          class: "duel-tip",
          text: "Czas biegnie ciągle (nie pauzuje po przełączeniu karty). Skróty klawiatury: 1–4 lub A–D.",
        }),
      );
    }

    return [el("div", { class: "card duel-card duel-play" }, children)];
  };

  const renderResult = () => {
    const res = lastResult;
    const cat = getDuelCategory(res.categoryId);
    const cmp = rivalPayload ? compareDuelResults(rivalPayload, res) : null;
    const avgMs = Math.round(res.totalTimeMs / Math.max(1, res.count));

    const headerChildren = [];
    if (cmp) {
      const stampText =
        cmp.winner === "player"
          ? "WYGRANA!"
          : cmp.winner === "rival"
            ? "PRZEGRANA"
            : "REMIS";
      const stampCls =
        cmp.winner === "player" ? "ok" : cmp.winner === "rival" ? "bad" : "tie";
      headerChildren.push(
        el("span", { class: `duel-verdict-stamp ${stampCls}`, text: stampText }),
        el("h2", { class: "duel-vs-heading" }, [
          el("span", { text: res.nick }),
          " vs ",
          el("span", { text: rivalPayload.nick }),
        ]),
        el("p", { class: "muted", text: `${cat?.label || res.categoryId} · ${cmp.reason}` }),
      );
    } else {
      headerChildren.push(
        el("span", { class: "badge", text: cat?.label || res.categoryId }),
        el("h2", { text: `${res.score}/${res.count} • ${formatTimeSec(res.totalTimeMs)}` }),
        el("p", {
          class: "muted",
          text: `Świetnie, ${res.nick}! Teraz wyślij link znajomemu — dostanie dokładnie te same pytania i będzie gonił Twojego ducha.`,
        }),
      );
    }

    const bodyChildren = [...headerChildren];

    if (cmp) {
      const h2h = el("div", { class: "duel-h2h-grid" }, [
        el("div", { class: `duel-h2h-box ${cmp.winner === "player" ? "win" : ""}` }, [
          el("div", { class: "duel-h2h-nick", text: `${res.nick} (Ty)` }),
          el("div", { class: "duel-h2h-score", text: `${res.score}/${res.count}` }),
          el("div", { class: "duel-h2h-time", text: `Łącznie: ${formatTimeSec(res.totalTimeMs)}` }),
          el("div", { class: "muted", text: `Średnio: ${formatTimeSec(cmp.playerAvgMs)}/pyt.` }),
        ]),
        el("div", { class: `duel-h2h-box ${cmp.winner === "rival" ? "win" : ""}` }, [
          el("div", { class: "duel-h2h-nick", text: rivalPayload.nick }),
          el("div", { class: "duel-h2h-score", text: `${rivalPayload.score}/${rivalPayload.count}` }),
          el("div", { class: "duel-h2h-time", text: `Łącznie: ${formatTimeSec(rivalPayload.totalTimeMs)}` }),
          el("div", { class: "muted", text: `Średnio: ${formatTimeSec(cmp.rivalAvgMs)}/pyt.` }),
        ]),
      ]);

      const strip = el(
        "div",
        { class: "duel-strip", role: "list", "aria-label": "Przewaga w każdym pytaniu" },
        cmp.perQuestion.map((p) => {
          const title = `Pyt. ${p.index + 1}: Ty ${p.pHit ? "✓" : "×"} (${formatTimeSec(p.pMs)}) vs ${rivalPayload.nick} ${p.rHit ? "✓" : "×"} (${formatTimeSec(p.rMs)})`;
          return el(
            "div",
            {
              class: `duel-strip-cell ${p.status}`,
              role: "listitem",
              title,
              "aria-label": title,
            },
            [
              el("strong", { text: String(p.index + 1) }),
              el("span", { text: p.pHit ? "✓" : "×" }),
            ],
          );
        }),
      );

      bodyChildren.push(
        h2h,
        el("div", { class: "duel-strip-legend muted" }, [
          "Przewaga na pytaniach: ",
          el("span", { class: "lg-win", text: "■ Ty" }),
          " · ",
          el("span", { class: "lg-tie", text: "■ Remis" }),
          " · ",
          el("span", { class: "lg-loss", text: `■ ${rivalPayload.nick}` }),
        ]),
        strip,
        el("p", {
          class: "duel-tip",
          text: "Remis punktowy rozstrzyga krótszy czas łączny.",
        }),
      );
    } else {
      bodyChildren.push(
        el("div", { class: "duel-solo-stats" }, [
          el("div", { class: "stat" }, [el("b", { text: `${res.score}/${res.count}` }), "Wynik"]),
          el("div", { class: "stat" }, [el("b", { text: formatTimeSec(res.totalTimeMs) }), "Czas łączny"]),
          el("div", { class: "stat" }, [el("b", { text: formatTimeSec(avgMs) }), "Śr. na pyt."]),
        ]),
        el(
          "div",
          { class: "duel-strip", role: "list", "aria-label": "Przebieg odpowiedzi" },
          res.perQuestionMs.map((ms, i) => {
            const ok = isMaskHit(res.answersMask, i);
            return el(
              "div",
              {
                class: `duel-strip-cell ${ok ? "win" : "loss"}`,
                role: "listitem",
                title: `Pyt. ${i + 1}: ${ok ? "dobrze" : "źle"} (${formatTimeSec(ms)})`,
              },
              [el("strong", { text: String(i + 1) }), el("span", { text: ok ? "✓" : "×" })],
            );
          }),
        ),
      );
    }

    // Link do udostępnienia / wyzwania
    const shareText = cmp
      ? `Pojedynek na umiesie.pl (${cat?.label}): ${res.nick} ${res.score}/${res.count} (${formatTimeSec(res.totalTimeMs)}) vs ${rivalPayload.nick} ${rivalPayload.score}/${rivalPayload.count} (${formatTimeSec(rivalPayload.totalTimeMs)}). Pobijesz mój wynik?`
      : `${res.nick} rzucił Ci wyzwanie w dziale ${cat?.label}! Wynik do pobicia: ${res.score}/${res.count} w ${formatTimeSec(res.totalTimeMs)}. Bez logowania.`;

    const linkBox = lastShareUrl
      ? el("div", { class: "duel-share-box" }, [
          el("label", { for: "duel-share-url", text: "Link do wyzwania (działa bez konta)" }),
          el("input", {
            id: "duel-share-url",
            type: "text",
            readonly: true,
            class: "duel-input duel-url-input",
            value: lastShareUrl,
            onclick: (e) => e.currentTarget.select(),
          }),
        ])
      : null;

    if (linkBox) bodyChildren.push(linkBox);

    const actionBtns = el("div", { class: "actions duel-actions" }, [
      cmp
        ? el("button", {
            type: "button",
            class: "btn pri",
            text: "Rewanż (nowe pytania)",
            onclick: () => {
              startRound({
                categoryId: res.categoryId,
                seed: generateSeed(),
                count: res.count,
                nick: res.nick,
                rival: null,
              });
            },
          })
        : el("button", {
            type: "button",
            class: "btn pri",
            text: "Skopiuj link",
            onclick: () => copyText(lastShareUrl, "Skopiowano link do wyzwania!"),
          }),
      cmp
        ? el("button", {
            type: "button",
            class: "btn alt",
            text: "Skopiuj link",
            onclick: () => copyText(lastShareUrl, "Skopiowano link z Twoim wynikiem!"),
          })
        : null,
      el("button", {
        type: "button",
        class: "btn alt",
        text: "Udostępnij",
        onclick: () => shareChallenge(lastShareUrl, shareText),
      }),
      el("button", {
        type: "button",
        class: "btn",
        text: "Nowy pojedynek",
        onclick: () => {
          rivalPayload = null;
          selectedCategoryId = res.categoryId;
          phase = "lobby";
          render();
        },
      }),
    ]);

    bodyChildren.push(actionBtns);

    // Karta PNG (1080x1920 Story / 1080x1350 Post)
    const previewWrap = el("div", { class: "duel-card-preview hidden" });
    const pngBtn = el("button", {
      type: "button",
      class: "btn pri wide",
      text: "Pobierz kartę wyniku (PNG)",
      onclick: async () => {
        pngBtn.disabled = true;
        const old = pngBtn.textContent;
        pngBtn.textContent = "Generuję PNG…";
        try {
          await downloadDuelCardPng({
            format: cardFormat,
            categoryId: res.categoryId,
            categoryLabel: cat?.label || res.categoryId,
            player: res,
            rival: rivalPayload,
            comparison: cmp,
          });
          toast?.("Karta wyniku PNG gotowa!");
        } catch (err) {
          console.error("Błąd generowania PNG:", err);
          toast?.("Nie udało się wygenerować karty PNG.");
        } finally {
          pngBtn.disabled = false;
          pngBtn.textContent = old;
        }
      },
    });

    const previewBtn = el("button", {
      type: "button",
      class: "btn",
      text: "Podgląd karty",
      onclick: async () => {
        previewBtn.disabled = true;
        try {
          const canvas = await renderDuelCardCanvas({
            format: cardFormat,
            categoryId: res.categoryId,
            categoryLabel: cat?.label || res.categoryId,
            player: res,
            rival: rivalPayload,
            comparison: cmp,
          });
          canvas.className = "duel-preview-canvas";
          previewWrap.innerHTML = "";
          previewWrap.appendChild(canvas);
          previewWrap.classList.remove("hidden");
        } catch {
          toast?.("Nie udało się wczytać podglądu.");
        } finally {
          previewBtn.disabled = false;
        }
      },
    });

    const cardGenSection = el("div", { class: "duel-card-gen" }, [
      el("h3", { text: "Karta wyniku pod Story / TikTok / Discord" }),
      el("div", { class: "duel-count-row", role: "group", "aria-label": "Format karty PNG" }, [
        el("button", {
          type: "button",
          class: `btn duel-count-btn ${cardFormat === "story" ? "alt" : ""}`,
          "aria-pressed": String(cardFormat === "story"),
          text: "Story 1080×1920",
          onclick: () => {
            cardFormat = "story";
            render();
          },
        }),
        el("button", {
          type: "button",
          class: `btn duel-count-btn ${cardFormat === "feed" ? "alt" : ""}`,
          "aria-pressed": String(cardFormat === "feed"),
          text: "Post 1080×1350",
          onclick: () => {
            cardFormat = "feed";
            render();
          },
        }),
      ]),
      el("div", { class: "actions duel-actions" }, [pngBtn, previewBtn]),
      previewWrap,
    ]);

    return [
      el("div", { class: "card duel-card" }, bodyChildren),
      el("div", { class: "card duel-card" }, [cardGenSection]),
    ];
  };

  const render = () => {
    host.innerHTML = "";
    const nodes =
      phase === "incoming"
        ? renderIncoming()
        : phase === "error"
          ? renderError()
          : phase === "playing"
            ? renderPlaying()
            : phase === "result"
              ? renderResult()
              : renderLobby();
    nodes.forEach((n) => host.appendChild(n));
  };

  const onKeyDown = (e) => {
    if (host.classList.contains("hidden") || phase !== "playing") return;
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const k = e.key.toLowerCase();
    if (!answeredCurrent) {
      const idxMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
      if (k in idxMap) {
        e.preventDefault();
        pickAnswer(idxMap[k]);
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      nextQuestion();
    }
  };

  if (!keyBound) {
    document.addEventListener("keydown", onKeyDown);
    keyBound = true;
  }

  /**
   * Sprawdza URL pod kątem `?duel=...` lub `#/pojedynek?d=...`.
   * Jeśli link istnieje, uruchamia ekran wyzwania lub czytelny komunikat błędu.
   */
  const checkIncomingUrl = () => {
    const { found, raw } = extractDuelParam(location.search, location.hash);
    if (!found) return false;
    const decoded = decodeDuelPayload(raw);
    if (!decoded.ok) {
      rivalPayload = null;
      errorMessage = decoded.error;
      phase = "error";
      onOpenDuelTab?.();
      render();
      return true;
    }
    rivalPayload = decoded.data;
    selectedCategoryId = decoded.data.categoryId;
    selectedCount = decoded.data.count;
    phase = "incoming";
    onOpenDuelTab?.();
    render();
    return true;
  };

  /** Otwiera lobby pojedynku z aktualną kategorią egzaminu i przedmiotu. */
  const openWithCategory = (categoryId) => {
    stopTimer();
    const cat = getDuelCategory(categoryId || getContextCategoryId());
    if (cat) selectedCategoryId = cat.id;
    rivalPayload = null;
    errorMessage = "";
    phase = "lobby";
    onOpenDuelTab?.();
    render();
  };

  /** Aktualizuje kategorię lobby pojedynku po przełączeniu egzaminu/przedmiotu w pasku głównym. */
  const syncContext = () => {
    const nextCat = getContextCategoryId();
    if (phase === "lobby") {
      selectedCategoryId = nextCat;
      render();
    }
  };

  render();

  return {
    openWithCategory,
    syncContext,
    checkIncomingUrl,
    refresh: render,
  };
}

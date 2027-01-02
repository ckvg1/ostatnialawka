import { createClient } from "@supabase/supabase-js";
import { initModes } from "./modes.js";
import { initExams } from "./exams.js";
import { initMath } from "./math.js";
import { aktualizujLicznik } from "./countdown.js";
import { createRanking } from "./ranking.js";
import { paintSprites, confetti } from "./pixel.js";
import { initPWA } from "./pwa.js";
import { getSeoForAppState } from "./seo-config.js";
import {
  NICK_RE,
  isSyntheticAuthEmail,
  resolveAuthCredentials,
} from "./auth-core.js";

/* 0. KONFIGURACJA SUPABASE */
const SUPABASE_URL = "https://vylogarnwfjresndekej.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_uFcJJW0tv-QozDZzxNbFgw_BWPX2bdL";

let supabaseEnabled = false;
let supabase = null;
let currentUser = null;
let userProfile = {
  displayName: "Gość",
  email: "",
  streak: 0,
  points: 0,
  solvedCount: 0,
  solvedIds: [],
};
let authMode = "login";
let allPuzzles = [];
const ranking = createRanking({
  getSupabase: () => supabase,
  getUser: () => currentUser,
  esc,
});

try {
  if (
    SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("TWOJ-PROJEKT")
  ) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    supabaseEnabled = true;
  }
} catch (err) {
  console.warn("Supabase niedostępny, działam w trybie lokalnym:", err);
}

/* 1. DOMYŚLNE KRZYŻÓWKI (FALLBACK / SEED) */
const DEFAULT_PUZZLES = [
  {
    id: "default-lalka",
    title: "Lalka – Bolesław Prus",
    theme: "Język polski",
    dayLabel: "Zestaw 1",
    summary: "Najważniejsze postacie i motywy z „Lalki”.",
    rows: 9,
    cols: 9,
    words: [
      {
        answer: "WOKULSKI",
        clue: "Główny bohater, kupiec zakochany w Izabeli",
        row: 6,
        col: 0,
        dir: "across",
      },
      {
        answer: "IZABELA",
        clue: "Arystokratka z rodu Łęckich",
        row: 1,
        col: 4,
        dir: "down",
      },
      {
        answer: "PARYŻ",
        clue: "Miasto, w którym Stanisław robi interesy i poznaje Geista",
        row: 3,
        col: 3,
        dir: "across",
      },
    ],
  },
  {
    id: "default-dziady",
    title: "Dziady cz. III – A. Mickiewicz",
    theme: "Język polski",
    dayLabel: "Zestaw 2",
    summary: "Bohaterowie i symbole romantycznego dramatu.",
    rows: 9,
    cols: 9,
    words: [
      {
        answer: "KONRAD",
        clue: "Nowe imię Gustawa w celi bazylianów",
        row: 6,
        col: 1,
        dir: "across",
      },
      {
        answer: "PIOTR",
        clue: "Pokorny ksiądz, który miał profetyczne widzenie",
        row: 2,
        col: 4,
        dir: "down",
      },
      {
        answer: "SEN",
        clue: "Widzenie senatora Nowosilcowa",
        row: 1,
        col: 6,
        dir: "down",
      },
      {
        answer: "WILNO",
        clue: "Miasto, w którym rozgrywa się akcja dramatu",
        row: 3,
        col: 3,
        dir: "across",
      },
    ],
  },
  {
    id: "default-wesele",
    title: "Wesele – S. Wyspiański",
    theme: "Język polski",
    dayLabel: "Zestaw 3",
    summary: "Bronowicka chata, zjawy i symbole narodowe.",
    rows: 9,
    cols: 9,
    words: [
      {
        answer: "CHOCHOŁ",
        clue: "Słomiana otulina róży, prowadzi finałowy taniec",
        row: 1,
        col: 5,
        dir: "down",
      },
      {
        answer: "RÓG",
        clue: "Złoty przedmiot, który zgubił Jasiek",
        row: 2,
        col: 2,
        dir: "down",
      },
      {
        answer: "WERNYHORA",
        clue: "Mityczny wieszcz z Ukrainy",
        row: 2,
        col: 0,
        dir: "across",
      },
      {
        answer: "POETA",
        clue: "Młodopolski artysta (wzór: Kazimierz Przerwa-Tetmajer)",
        row: 6,
        col: 4,
        dir: "across",
      },
    ],
  },
];

allPuzzles = [...DEFAULT_PUZZLES];

/* 2. STAN GRY */
let exam = "matura";
let subject = "polski";
let currentPuzzleIndex = 0;
let currentPuzzle = allPuzzles[0];
let gridState = [];
let activeCell = { row: 0, col: 0 };
let activeDir = "across";
let dataMatury = new Date("2027-05-04T09:00:00");

// Pierwsze wywołanie od razu, żeby nie czekać 1 sekundy na pojawienie się tekstu
aktualizujLicznik(dataMatury, null, exam);

const interwal = setInterval(() => {
  aktualizujLicznik(dataMatury, interwal, exam);
}, 1000);

function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

let toastTimer;
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("opacity-0");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("opacity-0"), 3200);
}

const POLISH_TABS = new Set([
  "game",
  "hangman",
  "wordle",
  "quote",
  "timeline",
  "essay",
  "concept",
  "col-mat-pl",
  "duel",
  "ranking",
  "admin",
]);
const MATH_TABS = new Set([
  "math",
  "math-error",
  "math-daily",
  "math-estimate",
  "math-solutions",
  "exams",
  "col-mat-ma",
  "duel",
  "ranking",
  "admin",
]);
const ENGLISH_TABS = new Set([
  "en-translate",
  "en-prep",
  "en-error",
  "en-tenses",
  "en-email",
  "col-mat-en",
  "duel",
  "ranking",
  "admin",
]);
const E8_POLISH_TABS = new Set([
  "e8-pl-hangman",
  "e8-pl-wordle",
  "e8-pl-quote",
  "e8-pl-timeline",
  "e8-pl-study",
  "col-e8-pl",
  "duel",
  "ranking",
  "admin",
]);
const E8_MATH_TABS = new Set([
  "e8-math-error",
  "e8-math-daily",
  "e8-math-estimate",
  "e8-math-speed",
  "e8-info",
  "col-e8-ma",
  "duel",
  "ranking",
  "admin",
]);
const E8_ENGLISH_TABS = new Set([
  "e8-en-translate",
  "e8-en-prep",
  "e8-en-error",
  "e8-en-tenses",
  "e8-en-email",
  "col-e8-en",
  "duel",
  "ranking",
  "admin",
]);

function getTabsForSubject(name, currentExam = exam) {
  if (currentExam === "e8") {
    if (name === "matematyka") return E8_MATH_TABS;
    if (name === "angielski") return E8_ENGLISH_TABS;
    return E8_POLISH_TABS;
  }
  if (name === "matematyka") return MATH_TABS;
  if (name === "angielski") return ENGLISH_TABS;
  return POLISH_TABS;
}

function getDefaultTabForSubject(name, currentExam = exam) {
  if (currentExam === "e8") {
    if (name === "matematyka") return "e8-math-error";
    if (name === "angielski") return "e8-en-translate";
    return "e8-pl-hangman";
  }
  if (name === "matematyka") return "math-error";
  if (name === "angielski") return "en-translate";
  return "game";
}

function hasSolved(id) {
  return (userProfile.solvedIds || []).map(String).includes(String(id));
}

function switchTab(tabName) {
  document
    .querySelectorAll(".tab-view")
    .forEach((el) => el.classList.add("hidden"));
  const target = document.getElementById("view-" + tabName);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    const on = btn.dataset.tab === tabName;
    btn.classList.toggle("active", on);
    if (on) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  });
  if (tabName === "essay") ensureEssayMode();
  if (tabName === "concept") ensureConceptMode();
  if (tabName.startsWith("en-")) ensureEnglishModes("matura");
  if (tabName.startsWith("e8-en-")) ensureEnglishModes("e8");
  if (tabName.startsWith("e8-pl-") || tabName.startsWith("e8-math-") || tabName === "e8-info") {
    ensureE8Modes();
  }
  if (tabName.startsWith("col-")) ensureCkeCollection(tabName);
  if (tabName === "duel") {
    ensureDuel().then((ctrl) => ctrl?.syncContext?.());
  }
  updateDocumentSeo(tabName);
  if (tabName === "duel" && appBooted) {
    window.__umiesieTrackPageView?.({ path: "/pojedynek/", title: document.title });
  }
}

function updateDocumentSeo(tabName) {
  const activeTab =
    tabName ||
    document.querySelector(".tab-view:not(.hidden)")?.id?.replace("view-", "") ||
    getDefaultTabForSubject(subject, exam);
  const seo = getSeoForAppState({ exam, subject, tab: activeTab });
  if (seo.title) document.title = seo.title;
  const setMeta = (selector, value) => {
    const el = document.querySelector(selector);
    if (el && value) el.setAttribute("content", value);
  };
  setMeta('meta[name="description"]', seo.description);
  setMeta('meta[property="og:title"]', seo.ogTitle || seo.title);
  setMeta('meta[property="og:description"]', seo.ogDescription || seo.description);
  setMeta('meta[name="twitter:title"]', seo.ogTitle || seo.title);
  setMeta('meta[name="twitter:description"]', seo.ogDescription || seo.description);
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && seo.canonical) canonical.setAttribute("href", seo.canonical);
}

// Zapamiętuje miejsce w adresie, żeby odświeżenie nie cofało na start.
function rememberPlace(tab) {
  if (tab === "admin" || tab === "duel") return;
  const url = new URL(location.href);
  url.searchParams.set("exam", exam);
  url.searchParams.set("subject", subject);
  url.searchParams.set("tab", tab);
  history.replaceState(null, "", url);
  window.__umiesieTrackPageView?.({
    path: `${url.pathname}${url.search}`,
    title: document.title,
  });
}

function switchExam(name) {
  exam = name === "e8" ? "e8" : "matura";
  document.body.classList.toggle("theme-e8", exam === "e8");
  const tagEl = document.querySelector(".brand .tag");
  if (tagEl) {
    tagEl.textContent =
      exam === "e8"
        ? "Egzamin ósmoklasisty z ostatniej ławki"
        : "Matura z ostatniej ławki";
  }
  document.querySelectorAll(".exam-btn").forEach((btn) => {
    const on = btn.dataset.exam === exam;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-selected", String(on));
  });
  document.querySelectorAll("[data-exam-only]").forEach((el) => {
    el.classList.toggle("hidden", el.dataset.examOnly !== exam);
  });
  switchSubject(subject);
}

function switchSubject(name) {
  subject =
    name === "matematyka"
      ? "matematyka"
      : name === "angielski"
        ? "angielski"
        : "polski";
  document.body.classList.toggle("theme-math", subject === "matematyka");
  document.body.classList.toggle("theme-english", subject === "angielski");
  document.body.classList.toggle("theme-e8", exam === "e8");

  const navMap = {
    "nav-polski": exam === "matura" && subject === "polski",
    "nav-math": exam === "matura" && subject === "matematyka",
    "nav-english": exam === "matura" && subject === "angielski",
    "nav-e8-polski": exam === "e8" && subject === "polski",
    "nav-e8-math": exam === "e8" && subject === "matematyka",
    "nav-e8-english": exam === "e8" && subject === "angielski",
  };
  Object.entries(navMap).forEach(([id, show]) => {
    document.getElementById(id)?.classList.toggle("hidden", !show);
  });

  document.querySelectorAll(".subj").forEach((btn) => {
    btn.classList.toggle("on", btn.dataset.subject === subject);
  });

  const dateMap =
    exam === "e8"
      ? {
          polski: "2027-05-10T09:00:00",
          matematyka: "2027-05-11T09:00:00",
          angielski: "2027-05-12T09:00:00",
        }
      : {
          polski: "2027-05-04T09:00:00",
          matematyka: "2027-05-05T09:00:00",
          angielski: "2027-05-06T09:00:00",
        };
  dataMatury = new Date(dateMap[subject]);
  aktualizujLicznik(dataMatury, null, exam);

  const theme = document.querySelector('meta[name="theme-color"]');
  if (theme) {
    theme.content =
      subject === "matematyka"
        ? "#10182b"
        : subject === "angielski"
          ? "#171e2b"
          : exam === "e8"
            ? "#1e2e24"
            : "#1a1a1a";
  }

  const current = document.querySelector(".tab-view:not(.hidden)");
  const id = current?.id?.replace("view-", "") || getDefaultTabForSubject(subject);
  const allowed = getTabsForSubject(subject);
  if (exam === "matura" && subject === "matematyka") ensureMathDailyModes();
  if (exam === "matura" && subject === "angielski") ensureEnglishModes("matura");
  if (exam === "e8" && subject === "angielski") ensureEnglishModes("e8");
  if (exam === "e8" && subject !== "angielski") ensureE8Modes();
  if (id === "duel") duelController?.syncContext?.();
  if (!allowed.has(id)) switchTab(getDefaultTabForSubject(subject));
  else switchTab(id);
}

let mathDailyController = null;
let mathDailyLoading = null;
async function ensureMathDailyModes() {
  if (mathDailyController) {
    return mathDailyController;
  }
  if (mathDailyLoading) return mathDailyLoading;
  mathDailyLoading = import("./math-modes.js")
    .then(async ({ initMathDailyModes }) => {
      mathDailyController = await initMathDailyModes({
        supabase,
        esc,
        toast: showToast,
        onWin: awardModeWin,
        isSolved: hasSolved,
        isLoggedIn: () => !!currentUser,
        today: warsawToday,
      });
      return mathDailyController;
    })
    .catch((err) => {
      console.error("Błąd ładowania trybów matematycznych:", err);
      mathDailyLoading = null;
      return null;
    });
  return mathDailyLoading;
}

let essayController = null;
let essayLoading = null;
async function ensureEssayMode() {
  if (essayController) return essayController;
  if (essayLoading) return essayLoading;
  essayLoading = import("./essay.js")
    .then(({ initEssay }) => {
      essayController = initEssay({
        getAccessToken: async () => {
          if (!supabase) return null;
          const {
            data: { session },
          } = await supabase.auth.getSession();
          return session?.access_token || null;
        },
        esc,
        toast: showToast,
        onWin: awardModeWin,
        onPractice: showToast,
        isSolved: hasSolved,
        today: warsawToday,
      });
      return essayController;
    })
    .catch((err) => {
      console.error("Błąd ładowania trybu Akapit dnia:", err);
      essayLoading = null;
      return null;
    });
  return essayLoading;
}

let conceptController = null;
let conceptLoading = null;
async function ensureConceptMode() {
  if (conceptController) return conceptController;
  if (conceptLoading) return conceptLoading;
  conceptLoading = import("./concept.js")
    .then(({ initConcept }) => {
      conceptController = initConcept({
        getAccessToken: async () => {
          if (!supabase) return null;
          const {
            data: { session },
          } = await supabase.auth.getSession();
          return session?.access_token || null;
        },
        esc,
        toast: showToast,
        onWin: awardModeWin,
        onPractice: showToast,
        isSolved: hasSolved,
        today: warsawToday,
      });
      return conceptController;
    })
    .catch((err) => {
      console.error("Błąd ładowania trybu Wyjaśnij:", err);
      conceptLoading = null;
      return null;
    });
  return conceptLoading;
}

const englishControllers = { matura: null, e8: null };
const englishLoadings = { matura: null, e8: null };
async function ensureEnglishModes(level = "matura") {
  const key = level === "e8" ? "e8" : "matura";
  if (englishControllers[key]) return englishControllers[key];
  if (englishLoadings[key]) return englishLoadings[key];
  const prefix = key === "e8" ? "view-e8-en-" : "view-en-";
  englishLoadings[key] = import("./english-modes.js")
    .then(async ({ initEnglishModes }) => {
      englishControllers[key] = await initEnglishModes({
        level: key,
        supabase,
        hosts: {
          translate: document.getElementById(`${prefix}translate`),
          prepositions: document.getElementById(`${prefix}prep`),
          error: document.getElementById(`${prefix}error`),
          tenses: document.getElementById(`${prefix}tenses`),
          email: document.getElementById(`${prefix}email`),
        },
        getAccessToken: async () => {
          if (!supabase) return null;
          const {
            data: { session },
          } = await supabase.auth.getSession();
          return session?.access_token || null;
        },
        esc,
        toast: showToast,
        onWin: awardModeWin,
        onPractice: showToast,
        isSolved: hasSolved,
        today: warsawToday,
      });
      return englishControllers[key];
    })
    .catch((err) => {
      console.error("Błąd ładowania trybów angielskiego:", err);
      englishLoadings[key] = null;
      return null;
    });
  return englishLoadings[key];
}

let e8Controller = null;
let e8Loading = null;
async function ensureE8Modes() {
  if (e8Controller) return e8Controller;
  if (e8Loading) return e8Loading;
  e8Loading = import("./e8-modes.js")
    .then(async ({ initE8Modes }) => {
      e8Controller = await initE8Modes({
        supabase,
        esc,
        toast: showToast,
        onWin: awardModeWin,
        onPractice: showToast,
        isSolved: hasSolved,
        today: warsawToday,
      });
      return e8Controller;
    })
    .catch((err) => {
      console.error("Błąd ładowania trybów E8:", err);
      e8Loading = null;
      return null;
    });
  return e8Loading;
}

const COLLECTION_META = {
  "col-mat-pl": { exam: "matura", subject: "polski" },
  "col-mat-ma": { exam: "matura", subject: "matematyka" },
  "col-mat-en": { exam: "matura", subject: "angielski" },
  "col-e8-pl": { exam: "e8", subject: "polski" },
  "col-e8-ma": { exam: "e8", subject: "matematyka" },
  "col-e8-en": { exam: "e8", subject: "angielski" },
};
const collectionControllers = {};
const collectionLoadings = {};
async function ensureCkeCollection(tabName) {
  const meta = COLLECTION_META[tabName];
  if (!meta) return null;
  if (collectionControllers[tabName]) return collectionControllers[tabName];
  if (collectionLoadings[tabName]) return collectionLoadings[tabName];
  collectionLoadings[tabName] = import("./cke-collections.js")
    .then(async ({ mountCkeCollection }) => {
      collectionControllers[tabName] = await mountCkeCollection(
        document.getElementById(`view-${tabName}`),
        {
          supabase,
          exam: meta.exam,
          subject: meta.subject,
          getAccessToken: async () => {
            if (!supabase) return null;
            const {
              data: { session },
            } = await supabase.auth.getSession();
            return session?.access_token || null;
          },
          esc,
          toast: showToast,
          onWin: awardModeWin,
          isSolved: hasSolved,
          onOpenDuel: (catId) => openDuel(catId),
        },
      );
      return collectionControllers[tabName];
    })
    .catch((err) => {
      console.error("Błąd ładowania zbioru zadań CKE:", err);
      collectionLoadings[tabName] = null;
      return null;
    });
  return collectionLoadings[tabName];
}

let duelController = null;
let duelLoading = null;
async function ensureDuel() {
  if (duelController) return duelController;
  if (duelLoading) return duelLoading;
  duelLoading = import("./duel.js")
    .then(({ initDuel }) => {
      duelController = initDuel({
        host: document.getElementById("view-duel"),
        toast: showToast,
        onOpenDuelTab: () => switchTab("duel"),
        getCurrentContext: () => ({ exam, subject }),
        getLoggedInNick: () =>
          currentUser && userProfile.displayName && userProfile.displayName !== "Gość"
            ? userProfile.displayName
            : "",
      });
      return duelController;
    })
    .catch((err) => {
      console.error("Błąd ładowania pojedynku 1v1:", err);
      duelLoading = null;
      return null;
    });
  return duelLoading;
}

async function openDuel(categoryId) {
  const ctrl = await ensureDuel();
  if (!ctrl) return;
  if (categoryId) {
    ctrl.openWithCategory(categoryId);
    return;
  }
  const { getDuelCategoryId } = await import("./duel-core.js");
  ctrl.openWithCategory(getDuelCategoryId(exam, subject));
}

// Inicjalizacja aplikacji i Supabase
function rememberSolve(id, pts) {
  userProfile.streak = (userProfile.streak || 0) + 1;
  userProfile.points = (userProfile.points || 0) + pts;
  userProfile.solvedCount = (userProfile.solvedCount || 0) + 1;
  userProfile.solvedIds = [...(userProfile.solvedIds || []), String(id)];
  updateStreakDisplay();
  updateAuthUI();
  applyPuzzleMode();
}

function forgetSolve(id, pts) {
  userProfile.streak = Math.max(0, (userProfile.streak || 0) - 1);
  userProfile.points = Math.max(0, (userProfile.points || 0) - pts);
  userProfile.solvedCount = Math.max(0, (userProfile.solvedCount || 0) - 1);
  userProfile.solvedIds = (userProfile.solvedIds || []).filter(
    (x) => String(x) !== String(id),
  );
  updateStreakDisplay();
  updateAuthUI();
  applyPuzzleMode();
}

async function awardModeWin(id, label, points = 100) {
  if (hasSolved(id)) {
    showToast("To zadanie jest już zaliczone na tym koncie.");
    return;
  }
  const pts = Math.max(10, Math.min(400, Math.round(Number(points) || 100)));
  const winModal = document.getElementById("win-modal");
  const winText = document.getElementById("win-text");
  if (winText) {
    winText.innerHTML = `${esc(label || "Zadanie")} zaliczone. Dostajesz <b>+${pts} pkt</b>.`;
  }
  if (winModal) {
    winModal.classList.remove("hidden");
    winModal.classList.add("flex");
    confetti();
    document.getElementById("btn-close-win")?.focus();
  }
  rememberSolve(id, pts);
  if (supabaseEnabled && supabase && currentUser) {
    try {
      let { error: rpcErr } = await supabase.rpc("record_solve", {
        p_puzzle_id: String(id),
        p_points: pts,
      });
      if (rpcErr && pts === 100) {
        const legacy = await supabase.rpc("record_solve", {
          p_puzzle_id: String(id),
        });
        rpcErr = legacy.error;
      }
      if (rpcErr && pts !== 100) {
        // Starszy schemat bazy może obsługiwać tylko stałe 100 pkt za zadanie
        const legacy = await supabase.rpc("record_solve", {
          p_puzzle_id: String(id),
        });
        if (!legacy.error) {
          rpcErr = null;
          forgetSolve(id, pts);
          rememberSolve(id, 100);
          if (winText) {
            winText.innerHTML = `${esc(label || "Zadanie")} zaliczone. Dostajesz <b>+100 pkt</b>.`;
          }
        }
      }
      if (rpcErr) {
        console.error("Błąd zapisu wyniku:", rpcErr);
        if (pts !== 100) {
          forgetSolve(id, pts);
          winModal?.classList.add("hidden");
          winModal?.classList.remove("flex");
          showToast(
            "Nie udało się zapisać wyniku w rankingu. Spróbuj ponownie za chwilę.",
          );
          return;
        }
      } else {
        await ranking.fetch();
      }
    } catch (err) {
      console.error("Błąd zapisu wyniku:", err);
    }
  }
  if (label) showToast(`${label}: +${pts} pkt!`);
}

let appBooted = false;

async function initApp() {
  paintSprites();
  renderOnscreenKeyboard();
  bindEvents();
  initPWA({ toast: showToast });

  if (supabaseEnabled) {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      currentUser = session?.user || null;
      await Promise.all([
        currentUser ? loadUserProfile(currentUser) : null,
        fetchPuzzles(),
      ]);
      if (!openedToday) loadPuzzle(0);
      else applyPuzzleMode();
      const zestaw = new URLSearchParams(location.search).get("zestaw");
      const zi = allPuzzles.findIndex((p) => String(p.id) === zestaw);
      if (zi >= 0) loadPuzzle(zi);
      renderPuzzleSelector();
      ranking.fetch();
      await bootModes();
      updateAuthUI();

      supabase.auth.onAuthStateChange(async (_event, session) => {
        const nextId = session?.user?.id || null;
        if (nextId === (currentUser?.id || null) && _event !== "SIGNED_OUT") {
          return;
        }
        currentUser = session?.user || null;
        if (currentUser) {
          await loadUserProfile(currentUser);
        } else {
          userProfile = {
            displayName: "Gość",
            email: "",
            streak: 0,
            points: 0,
            solvedCount: 0,
            solvedIds: [],
          };
        }
        updateAuthUI();
        ranking.render();
        loadPuzzle(currentPuzzleIndex);
        mathDailyController?.refresh?.();
        essayController?.refresh?.();
        conceptController?.refresh?.();
        englishControllers.matura?.refresh?.();
        englishControllers.e8?.refresh?.();
        e8Controller?.refresh?.();
        duelController?.refresh?.();
        Object.values(collectionControllers).forEach((c) => c?.refresh?.());
        bootModes();
      });
    } catch (err) {
      console.warn("Błąd inicjalizacji Supabase:", err);
      renderPuzzleSelector();
      loadPuzzle(currentPuzzleIndex);
      updateAuthUI();
      ranking.render();
    }
  } else {
    renderPuzzleSelector();
    loadPuzzle(0);
    updateAuthUI();
    ranking.render();
  }
  if (!supabaseEnabled) {
    await initExams({ supabase: null, user: null, esc, toast: showToast });
  }
  initMath({
    esc,
    onWin: awardModeWin,
    onPractice: showToast,
    isSolved: hasSolved,
    onOpenDuel: (catId) => openDuel(catId),
  });

  const route = new URLSearchParams(location.search);
  const requestedExam = route.get("exam");
  const requestedSubject = route.get("subject");
  const requestedTab = route.get("tab");
  if (requestedExam === "e8") exam = "e8";
  if (["polski", "matematyka", "angielski"].includes(requestedSubject)) {
    subject = requestedSubject;
  }
  switchExam(exam);
  const allowedTabs = getTabsForSubject(subject, exam);
  if (allowedTabs.has(requestedTab)) switchTab(requestedTab);
  appBooted = true;

  // Obsługa przychodzącego linku do pojedynku 1v1 (`?duel=...` lub `#/pojedynek?d=...`)
  const hasDuelLink =
    route.has("duel") ||
    (location.hash.includes("pojedynek") && location.hash.includes("d="));
  if (hasDuelLink) {
    const ctrl = await ensureDuel();
    ctrl?.checkIncomingUrl?.();
  }
  window.addEventListener("hashchange", async () => {
    if (location.hash.includes("pojedynek")) {
      const ctrl = await ensureDuel();
      ctrl?.checkIncomingUrl?.();
    }
  });
}

async function bootModes() {
  if (!supabaseEnabled || !supabase) return;
  initExams({
    supabase,
    user: currentUser,
    esc,
    toast: showToast,
    onSolved: async () => {
      await loadUserProfile(currentUser);
      updateAuthUI();
      await ranking.fetch();
    },
  });
  await initModes({
    supabase,
    toast: showToast,
    esc,
    onWin: awardModeWin,
    onPractice: showToast,
    isSolved: hasSolved,
    today: warsawToday,
  });
}

async function loadUserProfile(user) {
  if (!supabase || !user) return;
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (data) {
      userProfile = {
        uid: data.id,
        displayName: data.display_name,
        email: data.email || user.email || "",
        streak: data.streak || 0,
        points: data.points || 0,
        solvedCount: data.solved_count || 0,
        solvedIds: Array.isArray(data.solved_ids) ? data.solved_ids : [],
      };
    } else if (error && error.code === "PGRST116") {
      const defaultName = "Anonim-" + user.id.slice(0, 4);
      userProfile = {
        uid: user.id,
        displayName: defaultName,
        email: user.email || "",
        streak: 0,
        points: 0,
        solvedCount: 0,
        solvedIds: [],
      };
      await supabase.from("profiles").insert({
        id: user.id,
        display_name: defaultName,
        email: user.email || "",
        streak: 0,
        points: 0,
        solved_count: 0,
        solved_ids: [],
      });
    }
  } catch (err) {
    console.error("Błąd ładowania profilu:", err);
  }
  await syncNick(user);
  updateStreakDisplay();
}

async function fetchPuzzles() {
  if (!supabase) return;
  try {
    const { data, error } = await supabase
      .from("puzzles")
      .select("*")
      .order("publish_date", { ascending: true, nullsFirst: true })
      .order("created_at", { ascending: true });
    if (error) throw error;

    const dbPuzzles = (data || []).map((p) => ({
      id: p.id,
      title: p.title,
      theme: p.theme || "Język polski",
      dayLabel: p.day_label || "Codzienny",
      publishDate: p.publish_date,
      summary: p.summary,
      rows: p.rows || 9,
      cols: p.cols || 9,
      words: p.words || [],
    }));

    allPuzzles = [
      ...DEFAULT_PUZZLES,
      ...dbPuzzles.filter(
        (p) => !p.publishDate || p.publishDate <= warsawToday(),
      ),
    ];
    const ti = allPuzzles.findIndex((p) => p.publishDate === warsawToday());
    if (!openedToday && ti >= 0) {
      openedToday = true;
      currentPuzzleIndex = ti;
      loadPuzzle(ti);
    } else if (currentPuzzleIndex >= allPuzzles.length) loadPuzzle(0);
    renderPuzzleSelector();
  } catch (err) {
    console.error("Błąd pobierania krzyżówek:", err);
  }
}

function updateStreakDisplay() {
  document.getElementById("streak-display").textContent =
    userProfile.streak || 0;
}

function updateAuthUI() {
  const isRegistered = !!currentUser;
  const headerLabel = document.getElementById("header-user-label");
  const authCard = document.getElementById("auth-card");
  const profileCard = document.getElementById("profile-card");

  if (isRegistered) {
    headerLabel.textContent = userProfile.displayName;
    authCard.classList.add("hidden");
    profileCard.classList.remove("hidden");
    document.getElementById("profile-name").textContent =
      userProfile.displayName;
    const profileEmailEl = document.getElementById("profile-email");
    const visibleEmail = userProfile.email || currentUser.email || "";
    if (isSyntheticAuthEmail(visibleEmail)) {
      profileEmailEl.textContent = "";
      profileEmailEl.classList.add("hidden");
    } else {
      profileEmailEl.textContent = visibleEmail;
      profileEmailEl.classList.remove("hidden");
    }
    document.getElementById("profile-avatar").textContent = (
      userProfile.displayName || "U"
    )
      .charAt(0)
      .toUpperCase();
    document.getElementById("profile-streak").textContent =
      userProfile.streak || 0;
    document.getElementById("profile-points").textContent =
      userProfile.points || 0;
    document.getElementById("profile-solved").textContent =
      userProfile.solvedCount || 0;
  } else {
    headerLabel.textContent = "Zaloguj";
    authCard.classList.remove("hidden");
    profileCard.classList.add("hidden");
  }
  updateStreakDisplay();
}

/* 4. RENDEROWANIE KRZYŻÓWKI */
function renderPuzzleSelector() {
  const sel = document.getElementById("puzzle-selector");
  sel.innerHTML = "";
  allPuzzles.forEach((p, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    const rawLabel = (p.dayLabel || "").trim();
    const rawTitle = (p.title || "").trim();
    // Nie powtarzaj etykiety epoki/dnia w dropdownie, gdy badge pokazuje ją obok
    const alreadyPrefixed =
      rawLabel &&
      rawTitle.toLowerCase().startsWith(rawLabel.toLowerCase());
    opt.textContent = alreadyPrefixed
      ? rawTitle
      : rawTitle || rawLabel || `Zestaw ${idx + 1}`;
    sel.appendChild(opt);
  });
  sel.value = currentPuzzleIndex;
}

function puzzleMode() {
  if (!currentPuzzle) return "practice";
  if (currentUser && hasSolved(currentPuzzle.id)) return "locked";
  if (currentPuzzle.publishDate && currentPuzzle.publishDate === warsawToday())
    return "ranked";
  return "practice";
}

function applyPuzzleMode() {
  const note = document.getElementById("puzzle-lock");
  if (!note || !currentPuzzle) return;
  const mode = puzzleMode();
  note.classList.toggle("hidden", mode === "ranked");
  if (mode === "locked") {
    note.textContent =
      "Zaliczone na tym koncie. Jedna krzyżówka dziennie — drugi raz jej nie odpalisz.";
  } else if (mode === "practice") {
    note.textContent = currentPuzzle.publishDate
      ? "To zadanie jest z innego dnia. Możesz je rozwiązać, ale punkty dostajesz tylko w dniu publikacji."
      : "Zestaw treningowy. Do rankingu wchodzi tylko krzyżówka z dzisiaj.";
  }
  const locked = mode === "locked";
  const check = document.getElementById("btn-check");
  const hint = document.getElementById("btn-hint");
  if (check) check.disabled = locked;
  if (hint) hint.disabled = locked;
  document
    .getElementById("onscreen-keyboard")
    ?.classList.toggle("is-locked", locked);
  document
    .getElementById("crossword-grid")
    ?.classList.toggle("is-locked", locked);
}

function loadPuzzle(index) {
  currentPuzzleIndex = index;
  currentPuzzle = allPuzzles[index] || allPuzzles[0];
  if (!currentPuzzle) return;

  document.getElementById("puzzle-badge").textContent =
    currentPuzzle.dayLabel || "Codzienny";
  document.getElementById("puzzle-title").textContent = currentPuzzle.title;
  document.getElementById("puzzle-summary").textContent =
    currentPuzzle.summary || "";

  const rows = currentPuzzle.rows || 9;
  const cols = currentPuzzle.cols || 9;
  gridState = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      letter: null,
      user: "",
      num: null,
      words: [],
    })),
  );

  let clueNum = 1;
  const numberedStarts = {};
  (currentPuzzle.words || []).forEach((w, wIdx) => {
    const word = (w.answer || "").toUpperCase().trim();
    const startKey = `${w.row}-${w.col}`;
    if (!numberedStarts[startKey]) {
      numberedStarts[startKey] = clueNum++;
    }
    w.number = numberedStarts[startKey];
    gridState[w.row][w.col].num = w.number;

    for (let i = 0; i < word.length; i++) {
      const r = w.dir === "across" ? w.row : w.row + i;
      const c = w.dir === "across" ? w.col + i : w.col;
      if (r < rows && c < cols) {
        gridState[r][c].letter = word[i];
        gridState[r][c].words.push(wIdx);
      }
    }
  });

  restoreProgress();
  renderGrid();
  renderClues();
  updateProgress();
  const firstWord = (currentPuzzle.words || [])[0];
  if (firstWord) {
    activeCell = { row: firstWord.row, col: firstWord.col };
    activeDir = firstWord.dir;
    highlightSelection();
  }
  applyPuzzleMode();
}

const progressKey = () => `umiesie_cw_${currentPuzzle.id}`;

// Wpisane litery przeżywają odświeżenie strony.
function saveProgress(clear = false) {
  try {
    if (clear) localStorage.removeItem(progressKey());
    else
      localStorage.setItem(
        progressKey(),
        JSON.stringify(gridState.map((row) => row.map((cell) => cell.user))),
      );
  } catch {
    // brak miejsca albo tryb prywatny
  }
}

function restoreProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey()) || "null");
    gridState.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell.letter !== null) cell.user = saved?.[r]?.[c] || "";
      }),
    );
  } catch {
    // uszkodzony zapis ignorujemy
  }
}

function selectWord(w) {
  activeDir = w.dir;
  activeCell = { row: w.row, col: w.col };
  // ustaw kursor na pierwszym pustym polu hasła
  for (let i = 0; i < w.answer.length; i++) {
    const row = w.dir === "across" ? w.row : w.row + i;
    const col = w.dir === "across" ? w.col + i : w.col;
    if (!gridState[row]?.[col]?.user) {
      activeCell = { row, col };
      break;
    }
  }
  highlightSelection();
}

function stepClue(step) {
  const words = [...(currentPuzzle.words || [])].sort(
    (a, b) => (a.dir === "down") - (b.dir === "down") || a.number - b.number,
  );
  const i = words.indexOf(getActiveWord());
  if (words.length) selectWord(words[(i + step + words.length) % words.length]);
}

function moveArrow(dr, dc) {
  activeDir = dr ? "down" : "across";
  let row = activeCell.row + dr;
  let col = activeCell.col + dc;
  while (gridState[row]?.[col]) {
    if (gridState[row][col].letter !== null) {
      activeCell = { row, col };
      break;
    }
    row += dr;
    col += dc;
  }
  highlightSelection();
}

function renderGrid() {
  const container = document.getElementById("crossword-grid");
  const rows = currentPuzzle.rows || 9;
  const cols = currentPuzzle.cols || 9;
  // przycinamy puste wiersze i kolumny: większe pola, mniej przewijania
  const used = [];
  gridState.forEach((row, r) =>
    row.forEach((cell, c) => cell.letter !== null && used.push([r, c])),
  );
  const rs = used.map((u) => u[0]);
  const cs = used.map((u) => u[1]);
  const [r0, r1] = used.length ? [Math.min(...rs), Math.max(...rs)] : [0, rows - 1];
  const [c0, c1] = used.length ? [Math.min(...cs), Math.max(...cs)] : [0, cols - 1];
  container.style.gridTemplateColumns = `repeat(${c1 - c0 + 1}, minmax(0, 1fr))`;
  container.style.aspectRatio = `${c1 - c0 + 1} / ${r1 - r0 + 1}`;
  container.innerHTML = "";

  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const cellData = gridState[r][c];
      const div = document.createElement("div");
      div.dataset.row = r;
      div.dataset.col = c;

      if (cellData.letter === null) {
        div.className = "blk";
      } else {
        div.className = "crossword-cell";
        if (cellData.num) {
          const numSpan = document.createElement("span");
          numSpan.className = "num";
          numSpan.textContent = cellData.num;
          div.appendChild(numSpan);
        }
        const input = document.createElement("input");
        input.type = "text";
        input.maxLength = 1;
        input.readOnly = true;
        input.value = cellData.user;
        input.className = "cell-in";
        input.setAttribute("aria-label", `Wiersz ${r + 1}, kolumna ${c + 1}`);
        div.appendChild(input);

        div.addEventListener("click", () => handleCellClick(r, c));
      }
      container.appendChild(div);
    }
  }
}

function renderClues() {
  const acrossEl = document.getElementById("clues-across");
  const downEl = document.getElementById("clues-down");
  acrossEl.innerHTML = "";
  downEl.innerHTML = "";

  (currentPuzzle.words || []).forEach((w) => {
    const li = document.createElement("li");
    li.className = "clue";
    li.innerHTML = `<b>${w.number}.</b> ${esc(w.clue)}`;
    li.tabIndex = 0;
    li.dataset.word = currentPuzzle.words.indexOf(w);
    li.addEventListener("click", () => selectWord(w));
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter") selectWord(w);
    });
    if (w.dir === "across") acrossEl.appendChild(li);
    else downEl.appendChild(li);
  });
}

function getActiveWord() {
  const words = currentPuzzle.words || [];
  return (
    words.find((w) => {
      const len = (w.answer || "").length;
      if (w.dir !== activeDir) return false;
      if (w.dir === "across") {
        return (
          activeCell.row === w.row &&
          activeCell.col >= w.col &&
          activeCell.col < w.col + len
        );
      } else {
        return (
          activeCell.col === w.col &&
          activeCell.row >= w.row &&
          activeCell.row < w.row + len
        );
      }
    }) ||
    words.find((w) => {
      const len = (w.answer || "").length;
      if (w.dir === "across") {
        return (
          activeCell.row === w.row &&
          activeCell.col >= w.col &&
          activeCell.col < w.col + len
        );
      } else {
        return (
          activeCell.col === w.col &&
          activeCell.row >= w.row &&
          activeCell.row < w.row + len
        );
      }
    })
  );
}

function handleCellClick(r, c) {
  if (puzzleMode() === "locked") return;
  if (activeCell.row === r && activeCell.col === c) {
    activeDir = activeDir === "across" ? "down" : "across";
  }
  activeCell = { row: r, col: c };
  const activeWord = getActiveWord();
  if (activeWord) activeDir = activeWord.dir;
  highlightSelection();
}

function highlightSelection() {
  document.querySelectorAll(".crossword-cell").forEach((el) => {
    el.classList.remove("active-word", "active-cell");
  });

  const activeWord = getActiveWord();
  document.querySelectorAll(".clue").forEach((li) => {
    li.classList.toggle("on", currentPuzzle.words[li.dataset.word] === activeWord);
  });
  if (activeWord) {
    document.getElementById("active-clue-label").textContent =
      `${activeWord.number}. ${activeWord.dir === "across" ? "Poziomo" : "Pionowo"}`;
    document.getElementById("active-clue-text").textContent = activeWord.clue;

    for (let i = 0; i < activeWord.answer.length; i++) {
      const r =
        activeWord.dir === "across" ? activeWord.row : activeWord.row + i;
      const c =
        activeWord.dir === "across" ? activeWord.col + i : activeWord.col;
      const cell = document.querySelector(
        `.crossword-cell[data-row="${r}"][data-col="${c}"]`,
      );
      if (cell) cell.classList.add("active-word");
    }
  }

  const cur = document.querySelector(
    `.crossword-cell[data-row="${activeCell.row}"][data-col="${activeCell.col}"]`,
  );
  if (cur) cur.classList.add("active-cell");
}

function handleLetterInput(letter) {
  if (puzzleMode() === "locked") return;
  const cell = gridState[activeCell.row]?.[activeCell.col];
  if (!cell || cell.letter === null) return;

  cell.user = letter.toUpperCase();
  const domCell = document.querySelector(
    `.crossword-cell[data-row="${activeCell.row}"][data-col="${activeCell.col}"]`,
  );
  if (domCell) {
    domCell.classList.remove("wrong", "correct");
    const input = domCell.querySelector("input");
    if (input) input.value = cell.user;
  }

  saveProgress();
  moveCursor(1);
  updateProgress();
}

function handleBackspace() {
  if (puzzleMode() === "locked") return;
  const cell = gridState[activeCell.row]?.[activeCell.col];
  if (!cell || cell.letter === null) return;

  if (cell.user) {
    cell.user = "";
    const domCell = document.querySelector(
      `.crossword-cell[data-row="${activeCell.row}"][data-col="${activeCell.col}"]`,
    );
    if (domCell) {
      domCell.classList.remove("wrong", "correct");
      domCell.querySelector("input").value = "";
    }
  } else {
    moveCursor(-1);
  }
  saveProgress();
  updateProgress();
}

function moveCursor(step) {
  const nr = activeDir === "down" ? activeCell.row + step : activeCell.row;
  const nc = activeDir === "across" ? activeCell.col + step : activeCell.col;
  if (
    gridState[nr]?.[nc]?.letter !== null &&
    gridState[nr]?.[nc] !== undefined
  ) {
    activeCell = { row: nr, col: nc };
    highlightSelection();
  }
}

function updateProgress() {
  let total = 0,
    filled = 0;
  gridState.forEach((row) =>
    row.forEach((cell) => {
      if (cell.letter !== null) {
        total++;
        if (cell.user) filled++;
      }
    }),
  );
  const pct = total ? Math.round((filled / total) * 100) : 0;
  document.getElementById("progress-badge").textContent = `${pct}%`;
  const bar = document.getElementById("progress");
  bar.setAttribute("aria-valuenow", pct);
  bar.firstElementChild.style.width = `${pct}%`;
  // wykreśl hasła wypełnione w całości
  document.querySelectorAll(".clue").forEach((li) => {
    const w = currentPuzzle.words[li.dataset.word];
    const full = [...w.answer].every((_, i) =>
      gridState[w.dir === "across" ? w.row : w.row + i]?.[w.dir === "across" ? w.col + i : w.col]?.user,
    );
    li.classList.toggle("done", full);
  });
}

async function checkAnswers() {
  let allCorrect = true;
  let total = 0;
  gridState.forEach((row, r) =>
    row.forEach((cell, c) => {
      if (cell.letter !== null) {
        total++;
        const domCell = document.querySelector(
          `.crossword-cell[data-row="${r}"][data-col="${c}"]`,
        );
        domCell.classList.remove("correct", "wrong");
        if (cell.user === cell.letter) {
          domCell.classList.add("correct");
        } else {
          allCorrect = false;
          if (cell.user) domCell.classList.add("wrong");
        }
      }
    }),
  );

  if (puzzleMode() === "locked") {
    showToast("Ta krzyżówka jest już zaliczona na tym koncie.");
    return;
  }
  if (allCorrect && total > 0) {
    if (puzzleMode() === "practice") {
      showToast(
        "Rozwiązane. Punkty są tylko za dzisiejszą krzyżówkę i tylko za pierwszym razem.",
      );
    } else {
      await awardModeWin(currentPuzzle.id, "Krzyżówka");
    }
  } else {
    const cells = gridState.flat().filter((c) => c.letter !== null);
    const empty = cells.filter((c) => !c.user).length;
    const bad = cells.filter((c) => c.user && c.user !== c.letter).length;
    showToast(`Błędne litery: ${bad} · puste pola: ${empty}`);
  }
}

function renderOnscreenKeyboard() {
  const rows = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M", "←"],
    ["Ą", "Ć", "Ę", "Ł", "Ń", "Ó", "Ś", "Ź", "Ż"],
  ];
  const kb = document.getElementById("onscreen-keyboard");
  kb.innerHTML = "";
  rows.forEach((row) => {
    const rowDiv = document.createElement("div");
    rowDiv.className = "kb-row";
    row.forEach((key) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = key;
      btn.className = "kb-key";
      if (key === "←") {
        btn.classList.add("kb-back");
        btn.setAttribute("aria-label", "Usuń literę");
      }
      btn.addEventListener("click", () => {
        if (key === "←") handleBackspace();
        else handleLetterInput(key);
      });
      rowDiv.appendChild(btn);
    });
    kb.appendChild(rowDiv);
  });
}

/* 6. ZDARZENIA (EVENTS) */
function bindEvents() {
  ranking.bindEvents();
  document.querySelectorAll(".exam-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchExam(btn.dataset.exam);
      rememberPlace(document.querySelector(".tab-view:not(.hidden)").id.slice(5));
    });
  });
  document.querySelectorAll(".subj").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchSubject(btn.dataset.subject);
      rememberPlace(document.querySelector(".tab-view:not(.hidden)").id.slice(5));
    });
  });

  document.querySelectorAll(".nav-tab").forEach((btn) => {
    if (!btn.dataset.tab) return;
    btn.addEventListener("click", () => {
      switchTab(btn.dataset.tab);
      rememberPlace(btn.dataset.tab);
    });
  });

  const accountPop = document.getElementById("account-pop");
  const accountBtn = document.getElementById("header-user-label");
  const setAccountOpen = (open) => {
    accountPop.classList.toggle("hidden", !open);
    accountBtn.classList.toggle("open", open);
    accountBtn.setAttribute("aria-expanded", String(open));
  };
  accountBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setAccountOpen(accountPop.classList.contains("hidden"));
  });
  accountPop.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => setAccountOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setAccountOpen(false);
      document.getElementById("btn-close-win").click();
    }
  });

  document.getElementById("puzzle-selector").addEventListener("change", (e) => {
    loadPuzzle(parseInt(e.target.value, 10));
  });

  document.getElementById("btn-check").addEventListener("click", checkAnswers);

  document.getElementById("btn-hint").addEventListener("click", () => {
    const cell = gridState[activeCell.row]?.[activeCell.col];
    if (cell && cell.letter !== null) {
      handleLetterInput(cell.letter);
      showToast("Odkryto jedną literę!");
    }
  });

  let clearArmed = 0;
  const clearBtn = document.getElementById("btn-clear");
  const disarm = () => {
    clearTimeout(clearArmed);
    clearArmed = 0;
    clearBtn.textContent = "Wyczyść";
  };
  clearBtn.addEventListener("click", () => {
    if (!clearArmed) {
      clearBtn.textContent = "Na pewno?";
      clearArmed = setTimeout(disarm, 3000);
      return;
    }
    disarm();
    saveProgress(true);
    loadPuzzle(currentPuzzleIndex);
    showToast("Wyczyszczono krzyżówkę.");
  });
  document.getElementById("clue-prev").addEventListener("click", () => stepClue(-1));
  document.getElementById("clue-next").addEventListener("click", () => stepClue(1));

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (document.getElementById("view-game").classList.contains("hidden"))
      return;
    if (e.ctrlKey || e.metaKey) return;
    const arrows = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (arrows[e.key]) {
      e.preventDefault();
      moveArrow(...arrows[e.key]);
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();
      handleBackspace();
    } else if (/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]$/.test(e.key)) {
      handleLetterInput(e.key);
    }
  });

  document.getElementById("btn-close-win").addEventListener("click", () => {
    document.getElementById("win-modal").classList.add("hidden");
    document.getElementById("win-modal").classList.remove("flex");
  });

  document.getElementById("btn-duel-from-win")?.addEventListener("click", () => {
    document.getElementById("win-modal").classList.add("hidden");
    document.getElementById("win-modal").classList.remove("flex");
    openDuel();
  });

  document.getElementById("btn-share-result").addEventListener("click", async () => {
    const text = `Rozwiązałem zadanie na https://www.umiesie.pl! Seria: ${userProfile.streak}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        showToast("Skopiowano wynik do schowka!");
      }
    } catch (err) {
      if (err.name !== "AbortError") showToast("Nie udało się udostępnić wyniku.");
    }
  });

  document
    .getElementById("btn-refresh-ranking")
    .addEventListener("click", async () => {
      if (supabaseEnabled) await ranking.fetch();
      else ranking.render();
      showToast("Ranking odświeżony!");
    });

  document.getElementById("tab-login").addEventListener("click", () => {
    authMode = "login";
    document.getElementById("tab-login").className = "tab on";
    document.getElementById("tab-register").className = "tab";
    document.getElementById("auth-password").setAttribute("autocomplete", "current-password");
    document.getElementById("auth-submit-btn").textContent = "Zaloguj się";
  });

  document.getElementById("tab-register").addEventListener("click", () => {
    authMode = "register";
    document.getElementById("tab-register").className = "tab on";
    document.getElementById("tab-login").className = "tab";
    document.getElementById("auth-password").setAttribute("autocomplete", "new-password");
    document.getElementById("auth-submit-btn").textContent = "Załóż konto";
  });

  document.getElementById("auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!supabaseEnabled || !supabase) {
      showToast("Logowanie jest chwilowo niedostępne.");
      return;
    }
    const rawNick = document.getElementById("auth-nick").value.trim();
    const pass = document.getElementById("auth-password").value;
    const creds = resolveAuthCredentials(rawNick, authMode);
    if (!creds.ok) {
      showToast(creds.error);
      return;
    }

    try {
      if (authMode === "register") {
        const { error } = await supabase.auth.signUp({
          email: creds.email,
          password: pass,
          options: { data: { display_name: creds.nick } },
        });
        if (error) throw error;
        showToast("Konto utworzone! Możesz już korzystać z rankingu.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: creds.email,
          password: pass,
        });
        if (error) throw error;
        showToast("Zalogowano pomyślnie!");
      }
    } catch (err) {
      showToast("Błąd: " + (err.message || "sprawdź nick i hasło."));
    }
  });

  document.getElementById("btn-logout").addEventListener("click", async () => {
    if (supabaseEnabled && supabase) {
      await supabase.auth.signOut();
      showToast("Wylogowano.");
    }
  });
}

window.onload = initApp;

/* Okresy rankingu, zakładka admina */
function warsawToday() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Warsaw" });
}

let adminMod = null,
  lastUid;
async function refreshAdmin(user) {
  if ((user?.id || null) === lastUid) return;
  lastUid = user?.id || null;
  let ok = false;
  if (supabase && user) {
    const { data } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();
    ok = !!data;
  }
  let btn = document.getElementById("nav-admin");
  if (ok) {
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "nav-admin";
      btn.className = "nav-tab";
      btn.dataset.tab = "admin";
      btn.textContent = "Admin";
      btn.addEventListener("click", () => switchTab("admin"));
      document.querySelector("nav").appendChild(btn);
    }
    adminMod = adminMod || (await import("./admin.js"));
    adminMod.init({ supabase, toast: showToast, esc, onChange: fetchPuzzles });
  } else if (btn) {
    btn.remove();
    document.getElementById("view-admin")?.remove();
    switchTab("game");
  }
}
if (supabase)
  supabase.auth.onAuthStateChange((_e, session) =>
    setTimeout(() => refreshAdmin(session?.user), 0),
  );

/* Nick */
let openedToday = false;

async function syncNick(user) {
  const want = user.user_metadata?.display_name;
  const cur = userProfile.displayName || "";
  const def = user.email ? user.email.split("@")[0] : "";
  const bad = !cur || cur.includes("@") || cur === def || /^Anonim-/.test(cur);
  if (want && want !== cur && bad && NICK_RE.test(want)) {
    const { data, error } = await supabase.rpc("set_nick", { p_nick: want });
    if (error)
      showToast(
        error.message + " Ustaw nick, klikając swój nick w prawym górnym rogu.",
      );
    else userProfile.displayName = data;
  } else if (cur.includes("@")) {
    showToast("Ustaw swój nick — kliknij go w prawym górnym rogu.");
  }
}

document.getElementById("btn-nick").addEventListener("click", async () => {
  const v = document.getElementById("nick-input").value.trim();
  if (!NICK_RE.test(v))
    return showToast("Nick: 3–20 znaków, litery, cyfry, _ . -");
  const { data, error } = await supabase.rpc("set_nick", { p_nick: v });
  if (error) return showToast(error.message);
  userProfile.displayName = data;
  document.getElementById("nick-input").value = "";
  updateAuthUI();
  duelController?.refresh?.();
  ranking.fetch();
  showToast("Nick zmieniony.");
});

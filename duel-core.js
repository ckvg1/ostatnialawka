// duel-core.js — deterministyczne pytania, kodowanie/dekodowanie Base64URL i porównywanie wyników 1v1.
// Zero zależności zewnętrznych, zero bazy danych, działa w przeglądarce i w Node (testy).
import { ALL_CKE_COLLECTION_ITEMS } from "./cke-collections-data.js";

export const DUEL_VERSION = 1;
export const DUEL_MAX_NICK = 12;
export const DUEL_DEFAULT_COUNT = 10;
export const DUEL_ALLOWED_COUNTS = [5, 10, 15];
export const DUEL_STORAGE_KEY = "umiesie_duel_v1";

/**
 * Katalog kategorii dostępnych w pojedynku 1v1.
 * Każda pula bazuje na istniejących zadaniach ABCD (ALL_CKE_COLLECTION_ITEMS).
 */
export const DUEL_CATEGORIES = [
  { id: "mat-pl", label: "Matura · Polski", shortLabel: "MAT · PL", exam: "matura", subject: "polski" },
  { id: "mat-ma", label: "Matura · Matematyka", shortLabel: "MAT · MAT", exam: "matura", subject: "matematyka" },
  { id: "mat-en", label: "Matura · Angielski", shortLabel: "MAT · ANG", exam: "matura", subject: "angielski" },
  { id: "mat-mix", label: "Matura · Mix 3 przedmiotów", shortLabel: "MAT · MIX", exam: "matura", subject: "mix" },
  { id: "e8-pl", label: "E8 · Polski", shortLabel: "E8 · PL", exam: "e8", subject: "polski" },
  { id: "e8-ma", label: "E8 · Matematyka", shortLabel: "E8 · MAT", exam: "e8", subject: "matematyka" },
  { id: "e8-en", label: "E8 · Angielski", shortLabel: "E8 · ANG", exam: "e8", subject: "angielski" },
  { id: "e8-mix", label: "E8 · Mix 3 przedmiotów", shortLabel: "E8 · MIX", exam: "e8", subject: "mix" },
  { id: "all-mix", label: "Mix · Matura + E8", shortLabel: "MIX ALL", exam: "all", subject: "mix" },
];

const CATEGORY_MAP = new Map(DUEL_CATEGORIES.map((c) => [c.id, c]));

/** @param {string} id */
export function getDuelCategory(id) {
  return CATEGORY_MAP.get(id) || null;
}

/**
 * Mapuje aktualny egzamin i przedmiot ze strony na kategorię pojedynku.
 * @param {string} exam
 * @param {string} subject
 */
export function getDuelCategoryId(exam, subject) {
  const isE8 = exam === "e8";
  if (subject === "matematyka") return isE8 ? "e8-ma" : "mat-ma";
  if (subject === "angielski") return isE8 ? "e8-en" : "mat-en";
  return isE8 ? "e8-pl" : "mat-pl";
}

/**
 * Zwraca listę surowych zadań dla wybranej kategorii (zawsze w stabilnej kolejności po id).
 * @param {string} categoryId
 */
export function getPoolForCategory(categoryId) {
  const cat = getDuelCategory(categoryId);
  if (!cat) return [];
  const filtered = ALL_CKE_COLLECTION_ITEMS.filter((item) => {
    if (!item || !Array.isArray(item.options) || item.options.length < 2) return false;
    if (cat.exam !== "all" && item.exam !== cat.exam) return false;
    if (cat.subject !== "mix" && item.subject !== cat.subject) return false;
    return true;
  });
  return [...filtered].sort((a, b) => String(a.id).localeCompare(String(b.id), "en"));
}

/**
 * Sanityzuje nick gracza: usuwa znaki sterujące, bidi/zero-width, nadmiarowe spacje,
 * ucina po punktach kodowych Unicode do maks. 12 znaków.
 * @param {unknown} raw
 * @param {string} fallback
 */
export function sanitizeNick(raw, fallback = "Gracz 1") {
  if (typeof raw !== "string") return fallback;
  const cleaned = raw
    // Znaki sterujące ASCII/C1 oraz znaki niewidoczne / kierunkowe (bidi spoofing)
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return fallback;
  return [...cleaned].slice(0, DUEL_MAX_NICK).join("").trim() || fallback;
}

/**
 * Deterministyczny PRNG Mulberry32.
 * @param {number} seed
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Generuje losowy 32-bitowy seed (niezerowy). */
export function generateSeed() {
  try {
    if (typeof globalThis.crypto?.getRandomValues === "function") {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      return (buf[0] >>> 0) || 1;
    }
  } catch {
    // fallback niżej
  }
  return ((Math.floor(Math.random() * 0xffffffff) >>> 0) || 1);
}

/**
 * Deterministyczne tasowanie Fishera-Yatesa (nie mutuje tablicy wejściowej).
 * @template T
 * @param {T[]} list
 * @param {() => number} rng
 * @returns {T[]}
 */
export function shuffleWithRng(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Buduje deterministyczny zestaw pytań z tasowaniem zarówno kolejności pytań,
 * jak i kolejności odpowiedzi A–D (z poprawnym przemapowaniem `answerIndex`).
 * @param {string} categoryId
 * @param {number} seed
 * @param {number} requestedCount
 */
export function buildDuelQuestions(categoryId, seed, requestedCount = DUEL_DEFAULT_COUNT) {
  const pool = getPoolForCategory(categoryId);
  if (!pool.length) return [];
  const count = Math.max(1, Math.min(pool.length, Math.round(Number(requestedCount) || DUEL_DEFAULT_COUNT)));
  const rng = mulberry32(seed >>> 0);
  const picked = shuffleWithRng(pool, rng).slice(0, count);

  return picked.map((q) => {
    const indexed = q.options.map((text, idx) => ({
      text,
      isCorrect: idx === q.answerIndex,
    }));
    const shuffledOpts = shuffleWithRng(indexed, rng);
    const answerIndex = shuffledOpts.findIndex((o) => o.isCorrect);
    return {
      id: q.id,
      category: q.category || "",
      levelLabel: q.levelLabel || "",
      question: q.question,
      options: shuffledOpts.map((o) => o.text),
      answerIndex: answerIndex >= 0 ? answerIndex : 0,
      explanation: q.explanation || "",
      source: q.source || "",
    };
  });
}

/** Liczba ustawionych bitów w masce 32-bitowej. */
export function popcount(mask) {
  let n = mask >>> 0;
  let count = 0;
  while (n) {
    count += n & 1;
    n >>>= 1;
  }
  return count;
}

/** Czy pytanie o indeksie `idx` zostało zaliczone poprawnie w masce `answersMask`. */
export function isMaskHit(mask, idx) {
  return Boolean(((mask >>> 0) >>> idx) & 1);
}

/** Buduje maskę bitową poprawności odpowiedzi z tablicy booleanów. */
export function buildAnswersMask(results) {
  let mask = 0;
  for (let i = 0; i < results.length && i < 30; i++) {
    if (results[i]) mask |= 1 << i;
  }
  return mask >>> 0;
}

/** Konwersja bajtów UTF-8 do Base64URL (bez paddingu `=`). */
function bytesToBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  let b64;
  if (typeof btoa === "function") {
    b64 = btoa(binary);
  } else {
    b64 = Buffer.from(bytes).toString("base64");
  }
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

/** Konwersja Base64URL do Uint8Array. Zwraca null dla błędnego ciągu. */
function base64UrlToBytes(input) {
  if (typeof input !== "string" || !input.length || input.length > 2048) return null;
  if (!/^[A-Za-z0-9\-_]+$/.test(input)) return null;
  let b64 = input.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  try {
    if (typeof atob === "function") {
      const binary = atob(b64);
      const out = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(b64, "base64"));
  } catch {
    return null;
  }
}

/**
 * Waliduje i normalizuje obiekt wyzwania przed kodowaniem lub po dekodowaniu.
 * Zwraca `{ ok: true, data }` albo `{ ok: false, error }`.
 */
export function validateDuelPayload(obj) {
  if (!obj || typeof obj !== "object") {
    return { ok: false, error: "Brak danych wyzwania." };
  }
  if (obj.v !== DUEL_VERSION) {
    return { ok: false, error: "Nieobsługiwana wersja linku." };
  }
  const cat = getDuelCategory(obj.categoryId);
  if (!cat) {
    return { ok: false, error: "Nieznany dział w linku." };
  }
  const seed = Number(obj.seed);
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    return { ok: false, error: "Nieprawidłowy seed rundy." };
  }
  const poolLen = getPoolForCategory(cat.id).length;
  const count = Number(obj.count);
  if (!Number.isInteger(count) || count < 3 || count > 20 || count > poolLen) {
    return { ok: false, error: "Nieprawidłowa liczba pytań." };
  }
  const score = Number(obj.score);
  if (!Number.isInteger(score) || score < 0 || score > count) {
    return { ok: false, error: "Nieprawidłowy wynik w linku." };
  }
  const totalTimeMs = Math.round(Number(obj.totalTimeMs));
  if (!Number.isFinite(totalTimeMs) || totalTimeMs < 0 || totalTimeMs > 3600000) {
    return { ok: false, error: "Nieprawidłowy czas w linku." };
  }
  if (!Array.isArray(obj.perQuestionMs) || obj.perQuestionMs.length !== count) {
    return { ok: false, error: "Uszkodzone czasy pytań." };
  }
  const perQuestionMs = [];
  for (let i = 0; i < count; i++) {
    const ms = Math.round(Number(obj.perQuestionMs[i]));
    if (!Number.isFinite(ms) || ms < 0 || ms > 600000) {
      return { ok: false, error: "Nieprawidłowy czas pytania." };
    }
    perQuestionMs.push(ms);
  }
  const answersMask = Number(obj.answersMask);
  if (!Number.isInteger(answersMask) || answersMask < 0 || answersMask >= (1 << count)) {
    return { ok: false, error: "Uszkodzona maska odpowiedzi." };
  }
  if (popcount(answersMask) !== score) {
    return { ok: false, error: "Niespójny wynik i maska odpowiedzi." };
  }
  const nick = sanitizeNick(obj.nick, "Gracz 1");

  return {
    ok: true,
    data: {
      v: DUEL_VERSION,
      categoryId: cat.id,
      seed: seed >>> 0,
      count,
      nick,
      score,
      totalTimeMs,
      perQuestionMs,
      answersMask: answersMask >>> 0,
    },
  };
}

/**
 * Koduje payload wyzwania do krótkiego ciągu Base64URL (bezpiecznego dla polskich znaków UTF-8).
 * Zapisuje pola w zwartej tablicy, żeby link był krótki na Discorda / Messengera / IG.
 */
export function encodeDuelPayload(payload) {
  const checked = validateDuelPayload(payload);
  if (!checked.ok) {
    throw new Error(checked.error);
  }
  const d = checked.data;
  const compact = [
    d.v,
    d.categoryId,
    d.seed,
    d.count,
    d.nick,
    d.score,
    d.totalTimeMs,
    d.perQuestionMs,
    d.answersMask,
  ];
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

/**
 * Dekoduje ciąg Base64URL do zwalidowanego obiektu wyzwania.
 * Akceptuje format kompaktowy (tablica) i jawny obiekt.
 * @param {string} encoded
 */
export function decodeDuelPayload(encoded) {
  const bytes = base64UrlToBytes((encoded || "").trim());
  if (!bytes) {
    return { ok: false, error: "Link jest uszkodzony lub ucięty." };
  }
  let parsed;
  try {
    const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: "Nie udało się odczytać danych z linku." };
  }

  let obj = null;
  if (Array.isArray(parsed) && parsed.length === 9) {
    obj = {
      v: parsed[0],
      categoryId: parsed[1],
      seed: parsed[2],
      count: parsed[3],
      nick: parsed[4],
      score: parsed[5],
      totalTimeMs: parsed[6],
      perQuestionMs: parsed[7],
      answersMask: parsed[8],
    };
  } else if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    obj = parsed;
  } else {
    return { ok: false, error: "Nieprawidłowy format linku wyzwania." };
  }

  return validateDuelPayload(obj);
}

/**
 * Wyciąga zakodowany payload z adresu URL.
 * Obsługuje oba formaty: `?duel=<payload>` oraz `#/pojedynek?d=<payload>`.
 * @param {string} search
 * @param {string} hash
 */
export function extractDuelParam(search = "", hash = "") {
  try {
    const sp = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    if (sp.has("duel")) {
      return { found: true, raw: sp.get("duel") || "" };
    }
  } catch {
    // ignore
  }
  if (typeof hash === "string" && hash.includes("pojedynek")) {
    const qIdx = hash.indexOf("?");
    if (qIdx >= 0) {
      const hp = new URLSearchParams(hash.slice(qIdx + 1));
      if (hp.has("d")) return { found: true, raw: hp.get("d") || "" };
    }
  }
  return { found: false, raw: "" };
}

/**
 * Buduje pełny link do pojedynku (parametr `?duel=`).
 * @param {string} originAndPath np. "https://www.umiesie.pl/"
 * @param {string} encoded
 */
export function buildDuelUrl(originAndPath, encoded) {
  const url = new URL(originAndPath);
  url.hash = "";
  url.search = "";
  url.searchParams.set("duel", encoded);
  return url.toString();
}

/** Formatuje milisekundy po polsku z przecinkiem: 42310 -> "42,3s". */
export function formatTimeSec(ms) {
  const sec = Math.max(0, Number(ms) || 0) / 1000;
  return `${sec.toFixed(1).replace(".", ",")}s`;
}

/** Formatuje różnicę czasu: -1400 -> "1,4s szybciej", +800 -> "0,8s wolniej". */
export function formatTimeDelta(deltaMs) {
  const abs = Math.abs(Math.round(deltaMs || 0));
  if (abs < 100) return "taki sam czas";
  const label = formatTimeSec(abs);
  return deltaMs < 0 ? `${label} szybciej` : `${label} wolniej`;
}

/**
 * Porównuje wynik gracza z wyzwaniem rywala.
 * Remis punktowy rozstrzyga krótszy `totalTimeMs`.
 */
export function compareDuelResults(rival, player) {
  const count = Math.min(rival.count, player.count);
  let winner = "draw";
  let reason = "Identyczny wynik i czas co do milisekundy.";

  if (player.score > rival.score) {
    winner = "player";
    reason = `Więcej poprawnych odpowiedzi (${player.score} vs ${rival.score}).`;
  } else if (player.score < rival.score) {
    winner = "rival";
    reason = `Rywal miał więcej punktów (${rival.score} vs ${player.score}).`;
  } else if (player.totalTimeMs < rival.totalTimeMs) {
    winner = "player";
    reason = `Remis ${player.score}/${count} — wygrywasz krótszym czasem (${formatTimeSec(player.totalTimeMs)} vs ${formatTimeSec(rival.totalTimeMs)}).`;
  } else if (player.totalTimeMs > rival.totalTimeMs) {
    winner = "rival";
    reason = `Remis ${player.score}/${count} — rywal był szybszy (${formatTimeSec(rival.totalTimeMs)} vs ${formatTimeSec(player.totalTimeMs)}).`;
  }

  const perQuestion = [];
  let playerCum = 0;
  let rivalCum = 0;
  for (let i = 0; i < count; i++) {
    const pHit = isMaskHit(player.answersMask, i);
    const rHit = isMaskHit(rival.answersMask, i);
    if (pHit) playerCum++;
    if (rHit) rivalCum++;
    const pMs = player.perQuestionMs[i] || 0;
    const rMs = rival.perQuestionMs[i] || 0;
    let status = "tie";
    if (pHit && !rHit) status = "win";
    else if (!pHit && rHit) status = "loss";
    else if (pHit && rHit) {
      if (pMs + 100 < rMs) status = "win";
      else if (rMs + 100 < pMs) status = "loss";
    }
    perQuestion.push({
      index: i,
      pHit,
      rHit,
      pMs,
      rMs,
      deltaMs: pMs - rMs,
      playerCum,
      rivalCum,
      status,
    });
  }

  return {
    winner,
    reason,
    count,
    playerAvgMs: count ? Math.round(player.totalTimeMs / count) : 0,
    rivalAvgMs: count ? Math.round(rival.totalTimeMs / count) : 0,
    perQuestion,
  };
}

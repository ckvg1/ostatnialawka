// auth-core.js — logika pomocnicza logowania przez nick (Supabase Auth).
export const NICK_RE = /^[A-Za-z0-9ĄĆĘŁŃÓŚŹŻąćęłńóśźż_.-]{3,20}$/;
export const SYNTHETIC_EMAIL_DOMAIN = "nick.umiesie.pl";

function utf8ToBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

/**
 * Zamienia nick (3–20 znaków, w tym polskie litery) na deterministyczny,
 * poprawny adres RFC-5322 używany wewnętrznie w Supabase Auth.
 */
export function nickToAuthEmail(rawNick) {
  const clean = String(rawNick || "").trim().toLowerCase();
  return `u${utf8ToBase64Url(clean)}@${SYNTHETIC_EMAIL_DOMAIN}`;
}

/** Czy podany adres jest wewnętrznym aliasem wygenerowanym z nicku (ukrywamy go w profilu). */
export function isSyntheticAuthEmail(email) {
  return String(email || "").trim().toLowerCase().endsWith(`@${SYNTHETIC_EMAIL_DOMAIN}`);
}

/**
 * Rozwiązuje identyfikator z pola logowania:
 * - przy rejestracji zawsze wymaga poprawnego nicku,
 * - przy logowaniu przyjmuje nick (oraz cicho obsługuje dawne konta założone na e-mail).
 */
export function resolveAuthCredentials(rawIdentifier, mode = "login") {
  const clean = String(rawIdentifier || "").trim();
  if (mode === "login" && clean.includes("@")) {
    return { ok: true, email: clean, nick: "", isLegacyEmail: true };
  }
  if (!NICK_RE.test(clean)) {
    return {
      ok: false,
      error: "Nick: 3–20 znaków (litery, cyfry, _ . -).",
    };
  }
  return {
    ok: true,
    email: nickToAuthEmail(clean),
    nick: clean,
    isLegacyEmail: false,
  };
}

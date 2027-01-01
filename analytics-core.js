// analytics-core.js — czysta logika konfiguracji GA4, Consent Mode v2 i sanitizacji adresów.
export const GA_MEASUREMENT_ID = "G-M8MXBW4V3H";
export const CONSENT_STORAGE_KEY = "umiesie_cookie_consent_v1";

/** Normalizuje zapisaną decyzję użytkownika o cookies. */
export function normalizeConsentChoice(raw) {
  if (raw === "granted") return "granted";
  if (raw === "denied") return "denied";
  return null;
}

/** Buduje obiekt zgód Google Consent Mode v2 (reklamy zawsze wyłączone). */
export function buildConsentState(choice) {
  const analyticsGranted = normalizeConsentChoice(choice) === "granted";
  return {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: analyticsGranted ? "granted" : "denied",
  };
}

/**
 * Zwraca bezpieczną ścieżkę do wysłania w `page_view` (bez długiego payloadu `?duel=`,
 * który mógłby zawierać zakodowany nick gracza).
 */
export function sanitizeTrackedLocation(hrefOrPath) {
  try {
    const url = new URL(String(hrefOrPath || "/"), "https://www.umiesie.pl");
    if (url.searchParams.has("duel")) {
      return "/pojedynek/?duel=challenge";
    }
    const allowed = new URLSearchParams();
    for (const key of ["exam", "subject", "tab", "zestaw"]) {
      const val = url.searchParams.get(key);
      if (val) allowed.set(key, val);
    }
    const qs = allowed.toString();
    return qs ? `${url.pathname}?${qs}` : url.pathname;
  } catch {
    return "/";
  }
}

/** Wstrzykuje skrypt analityki przed zamknięciem `</body>` w gotowym HTML (idempotentnie). */
export function injectAnalyticsIntoHtml(html, scriptSrc) {
  if (!html || typeof html !== "string" || !scriptSrc) return html;
  if (html.includes('data-umiesie-ga="1"')) return html;
  const tag = `    <script defer src="${scriptSrc}" data-umiesie-ga="1"></script>\n  </body>`;
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, tag);
  }
  return `${html}\n<script defer src="${scriptSrc}" data-umiesie-ga="1"></script>`;
}

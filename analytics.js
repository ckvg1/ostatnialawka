// analytics.js — inicjalizacja Google Analytics 4 (G-M8MXBW4V3H), Consent Mode v2 oraz monit cookies.
import {
  GA_MEASUREMENT_ID,
  CONSENT_STORAGE_KEY,
  normalizeConsentChoice,
  buildConsentState,
  sanitizeTrackedLocation,
} from "./analytics-core.js";

(function initUmiesieAnalytics() {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.__umiesieAnalyticsLoaded) return;
  window.__umiesieAnalyticsLoaded = true;

  const readConsent = () => {
    try {
      return normalizeConsentChoice(localStorage.getItem(CONSENT_STORAGE_KEY));
    } catch {
      return null;
    }
  };

  const writeConsent = (choice) => {
    try {
      const clean = normalizeConsentChoice(choice);
      if (clean) localStorage.setItem(CONSENT_STORAGE_KEY, clean);
    } catch {
      // ignoruj błędy trybu prywatnego / pełnego storage
    }
  };

  const savedChoice = readConsent();

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;

  // Domyślny stan Consent Mode v2 przed załadowaniem tagu Google
  window.gtag("consent", "default", {
    ...buildConsentState(savedChoice),
    wait_for_update: 500,
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, {
    send_page_view: false,
  });

  let lastTrackedPath = "";
  const trackPageView = ({ path, title } = {}) => {
    const cleanPath = sanitizeTrackedLocation(path || location.pathname + location.search);
    if (cleanPath === lastTrackedPath) return;
    lastTrackedPath = cleanPath;
    window.gtag("event", "page_view", {
      page_title: title || document.title,
      page_path: cleanPath,
      page_location: `https://www.umiesie.pl${cleanPath}`,
    });
  };
  window.__umiesieTrackPageView = trackPageView;

  // Ładuj zewnętrzny skrypt gtag.js asynchronicznie
  const loadGtagScript = () => {
    if (document.querySelector('script[data-gtag-loader="1"]')) return;
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
    s.setAttribute("data-gtag-loader", "1");
    document.head.appendChild(s);
  };

  const applyChoice = (choice) => {
    const clean = normalizeConsentChoice(choice) || "denied";
    writeConsent(clean);
    window.gtag("consent", "update", buildConsentState(clean));
  };

  let bannerEl = null;

  const hideBanner = () => {
    if (bannerEl) bannerEl.classList.add("hidden");
  };

  const showBanner = () => {
    if (!document.body) return;
    if (!bannerEl) {
      bannerEl = document.createElement("section");
      bannerEl.id = "cookie-banner";
      bannerEl.className = "cookie-banner";
      bannerEl.setAttribute("role", "dialog");
      bannerEl.setAttribute("aria-modal", "false");
      bannerEl.setAttribute("aria-label", "Zgoda na pliki cookies");

      const copy = document.createElement("p");
      copy.className = "cookie-text";
      copy.append("Używamy Google Analytics (cookies), aby ulepszać zadania i badać ruch. Zero reklam. ");
      const policyLink = document.createElement("a");
      policyLink.href = "/polityka-prywatnosci/";
      policyLink.textContent = "Polityka prywatności";
      copy.appendChild(policyLink);

      const actions = document.createElement("div");
      actions.className = "cookie-actions";

      const acceptBtn = document.createElement("button");
      acceptBtn.type = "button";
      acceptBtn.className = "btn alt cookie-btn";
      acceptBtn.textContent = "Akceptuję";
      acceptBtn.addEventListener("click", () => {
        applyChoice("granted");
        hideBanner();
      });

      const rejectBtn = document.createElement("button");
      rejectBtn.type = "button";
      rejectBtn.className = "btn cookie-btn";
      rejectBtn.textContent = "Tylko niezbędne";
      rejectBtn.addEventListener("click", () => {
        applyChoice("denied");
        hideBanner();
      });

      actions.append(acceptBtn, rejectBtn);
      bannerEl.append(copy, actions);
      document.body.appendChild(bannerEl);
    } else {
      bannerEl.classList.remove("hidden");
    }
  };

  const attachFooterTrigger = () => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    let btn = footer.querySelector("[data-cookie-settings]");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "footer-install-link";
      btn.setAttribute("data-cookie-settings", "1");
      btn.textContent = "Cookies";
      footer.appendChild(btn);
    }
    btn.addEventListener("click", showBanner);
  };

  const onReady = () => {
    loadGtagScript();
    trackPageView();
    attachFooterTrigger();
    if (!savedChoice) {
      showBanner();
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady, { once: true });
  } else {
    onReady();
  }
})();

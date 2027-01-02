// Instalacja aplikacji na ekran główny (PWA), instrukcja iOS i wskaźnik offline.
const DISMISS_KEY = "umiesie_pwa_dismiss_ts";
const DISMISS_MS = 1000 * 60 * 60 * 24 * 7; // 7 dni po zamknięciu paska

function isStandalone() {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

/** Zwraca bezpieczną zawartość meta viewport z blokadą zoomu dla trybu zainstalowanej aplikacji (PWA). */
export function buildStandaloneViewportContent(content = "") {
  const parts = String(content || "width=device-width, initial-scale=1.0, viewport-fit=cover")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .filter((p) => !/^maximum-scale\s*=/i.test(p) && !/^user-scalable\s*=/i.test(p));
  parts.push("maximum-scale=1.0", "user-scalable=no");
  return parts.join(", ");
}

/** Sprawdza, czy element docelowy jest polem edycyjnym (tam zostawiamy zaznaczanie tekstu i menu kontekstowe). */
export function isEditableTarget(target) {
  if (!target || typeof target !== "object") return false;
  const tag = String(target.tagName || "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  if (typeof target.closest === "function") {
    return Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
  }
  return false;
}

function enableStandaloneAppGuards() {
  document.documentElement.classList.add("pwa-standalone");

  const vp = document.querySelector('meta[name="viewport"]');
  if (vp) {
    vp.setAttribute("content", buildStandaloneViewportContent(vp.getAttribute("content") || ""));
  }

  const prevent = (e) => e.preventDefault();
  document.addEventListener("gesturestart", prevent, { passive: false });
  document.addEventListener("gesturechange", prevent, { passive: false });
  document.addEventListener("gestureend", prevent, { passive: false });

  document.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches && e.touches.length > 1) e.preventDefault();
    },
    { passive: false },
  );

  document.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) e.preventDefault();
    },
    { passive: false },
  );

  document.addEventListener("dblclick", (e) => {
    if (!isEditableTarget(e.target)) e.preventDefault();
  });

  document.addEventListener("selectstart", (e) => {
    if (!isEditableTarget(e.target)) e.preventDefault();
  });

  document.addEventListener("contextmenu", (e) => {
    if (!isEditableTarget(e.target)) e.preventDefault();
  });
}

function isIOS() {
  const ua = (navigator.userAgent || "").toLowerCase();
  const touchMac =
    /macintosh/.test(ua) && navigator.maxTouchPoints && navigator.maxTouchPoints > 1;
  return /iphone|ipad|ipod/.test(ua) || Boolean(touchMac);
}

function isMobile() {
  return (
    isIOS() ||
    /android|webos|blackberry|iemobile|opera mini/.test(
      (navigator.userAgent || "").toLowerCase(),
    ) ||
    window.matchMedia?.("(max-width: 820px)").matches
  );
}

function wasDismissedRecently() {
  try {
    const raw = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return raw > 0 && Date.now() - raw < DISMISS_MS;
  } catch {
    return false;
  }
}

function markDismissed() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    // brak dostępu do localStorage
  }
}

function shareIconSvg() {
  return `<svg class="pwa-share-svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter"><path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/></svg>`;
}

export function initPWA({ toast } = {}) {
  let deferredPrompt = null;
  let installed = isStandalone();
  if (installed) enableStandaloneAppGuards();
  let bannerEl = null;
  let modalEl = null;
  let offlineEl = null;

  // Rejestracja Service Workera (bezpieczna dla localhost i HTTPS).
  const canRegisterSW =
    "serviceWorker" in navigator &&
    (location.protocol === "https:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1");

  if (canRegisterSW) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => {
          // ignoruj w środowiskach bez wsparcia SW
        });
    });
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.add("hidden");
    modalEl.classList.remove("flex");
  }

  function openGuideModal() {
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.id = "pwa-guide-modal";
      modalEl.className = "modal hidden";
      modalEl.setAttribute("role", "dialog");
      modalEl.setAttribute("aria-modal", "true");
      modalEl.setAttribute("aria-label", "Dodaj UMIE SIĘ na ekran główny");
      document.body.appendChild(modalEl);
      modalEl.addEventListener("click", (e) => {
        if (e.target === modalEl) closeModal();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeModal();
      });
    }

    const ios = isIOS();
    modalEl.innerHTML = `
      <div class="card pwa-modal-card">
        <span class="badge">Aplikacja na telefon</span>
        <h2>Dodaj UMIE SIĘ na ekran</h2>
        ${
          ios
            ? `
          <p class="muted">Na iPhonie i iPadzie zainstalujesz aplikację przez przeglądarkę Safari:</p>
          <ol class="pwa-steps">
            <li><span class="pwa-step-num">1</span><span>Dotknij przycisku <b>Udostępnij</b> ${shareIconSvg()} na pasku Safari.</span></li>
            <li><span class="pwa-step-num">2</span><span>Przewiń menu w dół i wybierz <b>„Do ekranu początkowego”</b>.</span></li>
            <li><span class="pwa-step-num">3</span><span>Kliknij <b>„Dodaj”</b> w prawym górnym rogu.</span></li>
          </ol>
        `
            : `
          <p class="muted">Otwórz menu przeglądarki, aby przypiąć UMIE SIĘ jako ikonę na pulpicie telefonu:</p>
          <ol class="pwa-steps">
            <li><span class="pwa-step-num">1</span><span>Dotknij ikony menu <b>⋮</b> lub <b>⋯</b> w przeglądarce.</span></li>
            <li><span class="pwa-step-num">2</span><span>Wybierz <b>„Zainstaluj aplikację”</b> albo <b>„Dodaj do ekranu głównego”</b>.</span></li>
            <li><span class="pwa-step-num">3</span><span>Zatwierdź — ikona pojawi się obok innych aplikacji.</span></li>
          </ol>
        `
        }
        <p class="pwa-modal-note">Działa na pełnym ekranie, bez paska przeglądarki i zapisuje podstawowe tryby do powtórek offline.</p>
        <div class="actions">
          <button type="button" id="pwa-guide-close" class="btn pri wide">Rozumiem</button>
        </div>
      </div>
    `;
    modalEl.querySelector("#pwa-guide-close")?.addEventListener("click", closeModal);
    modalEl.classList.remove("hidden");
    modalEl.classList.add("flex");
    modalEl.querySelector("#pwa-guide-close")?.focus();
  }

  async function triggerInstall() {
    if (installed) return;
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === "accepted") {
          installed = true;
          deferredPrompt = null;
          syncUI();
          toast?.("Aplikacja dodana do ekranu głównego!");
        }
      } catch {
        openGuideModal();
      }
      return;
    }
    openGuideModal();
  }

  function syncUI() {
    const permanentBtns = document.querySelectorAll("[data-pwa-install]");
    permanentBtns.forEach((btn) => {
      btn.classList.toggle("hidden", installed);
    });

    if (!bannerEl) return;
    const shouldShowBanner =
      !installed &&
      !wasDismissedRecently() &&
      (Boolean(deferredPrompt) || (isIOS() && isMobile()));
    bannerEl.classList.toggle("hidden", !shouldShowBanner);
  }

  // Subtelny pasek instalacji na dole ekranu (Android/Chromium lub iOS Safari).
  bannerEl = document.createElement("aside");
  bannerEl.id = "pwa-install-banner";
  bannerEl.className = "pwa-banner hidden";
  bannerEl.setAttribute("aria-label", "Instalacja aplikacji UMIE SIĘ");
  bannerEl.innerHTML = `
    <img src="/icons/pwa-192x192.png" alt="" width="40" height="40" class="pwa-banner-icon" />
    <div class="pwa-banner-text">
      <strong>UMIE SIĘ jako aplikacja</strong>
      <span>Dodaj na pulpit telefonu</span>
    </div>
    <button type="button" class="btn pri pwa-banner-btn" id="pwa-banner-install">Dodaj</button>
    <button type="button" class="pwa-banner-close" id="pwa-banner-close" aria-label="Ukryj pasek instalacji">×</button>
  `;
  document.body.appendChild(bannerEl);

  bannerEl
    .querySelector("#pwa-banner-install")
    ?.addEventListener("click", triggerInstall);
  bannerEl.querySelector("#pwa-banner-close")?.addEventListener("click", () => {
    markDismissed();
    bannerEl.classList.add("hidden");
  });

  // Trwałe przyciski instalacji (stopka / konto / sekcja informacyjna).
  document.querySelectorAll("[data-pwa-install]").forEach((btn) => {
    btn.addEventListener("click", triggerInstall);
  });

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    syncUI();
  });

  window.addEventListener("appinstalled", () => {
    installed = true;
    deferredPrompt = null;
    syncUI();
    toast?.("UMIE SIĘ zostało zainstalowane!");
  });

  // Aktualizacja stanu offline/online.
  offlineEl = document.createElement("div");
  offlineEl.id = "pwa-offline-bar";
  offlineEl.className = "pwa-offline-bar hidden";
  offlineEl.setAttribute("role", "status");
  offlineEl.setAttribute("aria-live", "polite");
  offlineEl.textContent = "Tryb offline — działają zapisane zadania";
  document.body.appendChild(offlineEl);

  let hadOffline = false;
  const syncOnline = () => {
    const online = navigator.onLine !== false;
    offlineEl.classList.toggle("hidden", online);
    if (!online) hadOffline = true;
    else if (hadOffline) {
      hadOffline = false;
      toast?.("Połączenie internetowe wróciło!");
    }
  };
  window.addEventListener("online", syncOnline);
  window.addEventListener("offline", syncOnline);
  syncOnline();
  syncUI();
}

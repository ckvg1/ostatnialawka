import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  GA_MEASUREMENT_ID,
  CONSENT_STORAGE_KEY,
  normalizeConsentChoice,
  buildConsentState,
  sanitizeTrackedLocation,
  injectAnalyticsIntoHtml,
} from "./analytics-core.js";

test("GA4 measurement ID and consent mode state defaults behave safely", () => {
  assert.equal(GA_MEASUREMENT_ID, "G-M8MXBW4V3H");
  assert.equal(CONSENT_STORAGE_KEY, "umiesie_cookie_consent_v1");

  assert.equal(normalizeConsentChoice("granted"), "granted");
  assert.equal(normalizeConsentChoice("denied"), "denied");
  assert.equal(normalizeConsentChoice("other"), null);

  const deniedState = buildConsentState(null);
  assert.deepEqual(deniedState, {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });

  const grantedState = buildConsentState("granted");
  assert.deepEqual(grantedState, {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
});

test("sanitizeTrackedLocation preserves navigation params and strips duel payloads", () => {
  assert.equal(
    sanitizeTrackedLocation("https://www.umiesie.pl/?exam=e8&subject=matematyka&tab=col-e8-ma"),
    "/?exam=e8&subject=matematyka&tab=col-e8-ma",
  );
  assert.equal(
    sanitizeTrackedLocation("https://www.umiesie.pl/?duel=secretToken123"),
    "/pojedynek/?duel=challenge",
  );
  assert.equal(sanitizeTrackedLocation("/o-projekcie/"), "/o-projekcie/");
});

test("injectAnalyticsIntoHtml injects script tag once before </body>", () => {
  const sample = "<html><body><h1>Hi</h1></body></html>";
  const once = injectAnalyticsIntoHtml(sample, "/analytics.js?v=abc12345");
  assert.ok(once.includes('<script defer src="/analytics.js?v=abc12345" data-umiesie-ga="1"></script>'));
  const twice = injectAnalyticsIntoHtml(once, "/analytics.js?v=abc12345");
  assert.equal(twice, once);
});

test("built pages, vercel.json, and server.js allow GA4 in CSP and load analytics.js", () => {
  const vercel = JSON.parse(fs.readFileSync("vercel.json", "utf8"));
  const cspHeader = vercel.headers
    .flatMap((h) => h.headers || [])
    .find((h) => h.key === "Content-Security-Policy");
  assert.ok(cspHeader, "vercel.json should include Content-Security-Policy");
  assert.ok(cspHeader.value.includes("https://www.googletagmanager.com"));
  assert.ok(cspHeader.value.includes("https://*.google-analytics.com"));

  const serverSrc = fs.readFileSync("server.js", "utf8");
  assert.ok(serverSrc.includes("https://www.googletagmanager.com"));
  assert.ok(serverSrc.includes("https://*.google-analytics.com"));

  const builtBundle = fs.readFileSync("public/analytics.js", "utf8");
  assert.ok(builtBundle.includes("G-M8MXBW4V3H"));

  for (const file of ["public/index.html", "public/o-projekcie/index.html", "public/lektury/lalka/index.html"]) {
    const html = fs.readFileSync(file, "utf8");
    assert.match(html, /<script defer src="\/analytics\.js\?v=[a-f0-9]{8}" data-umiesie-ga="1"><\/script>/, `${file} missing GA4 loader`);
  }
});

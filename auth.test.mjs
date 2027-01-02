import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  NICK_RE,
  SYNTHETIC_EMAIL_DOMAIN,
  nickToAuthEmail,
  isSyntheticAuthEmail,
  resolveAuthCredentials,
} from "./auth-core.js";

test("nickToAuthEmail creates deterministic, collision-free, valid emails including Polish diacritics", () => {
  const e1 = nickToAuthEmail("Janek_Matura");
  const e2 = nickToAuthEmail("janek_matura");
  const e3 = nickToAuthEmail("Żółć_Łukasz_Świątek!");
  assert.equal(e1, e2, "case-insensitive nick should map to the same auth email");
  assert.ok(e1.endsWith(`@${SYNTHETIC_EMAIL_DOMAIN}`));
  assert.ok(isSyntheticAuthEmail(e1));
  assert.ok(!isSyntheticAuthEmail("kontakt@umiesie.pl"));
  assert.ok(!isSyntheticAuthEmail("umiesie@wp.pl"));
  // Polish diacritics stay strictly ASCII and under 64-char RFC local-part limit
  const maxPolish = "ąęćłńóśźżĄĘĆŁŃÓŚŹŻ12";
  assert.ok(NICK_RE.test(maxPolish));
  const maxEmail = nickToAuthEmail(maxPolish);
  assert.match(maxEmail, /^[a-zA-Z0-9_-]+@nick\.umiesie\.pl$/);
  assert.ok(maxEmail.split("@")[0].length <= 64);
  assert.notEqual(nickToAuthEmail("Zosia"), nickToAuthEmail("Żosia"));
  assert.ok(e3.includes(`@${SYNTHETIC_EMAIL_DOMAIN}`));
});

test("resolveAuthCredentials handles nick registration, nick login, and legacy email login", () => {
  const regOk = resolveAuthCredentials("Janek_2027", "register");
  assert.equal(regOk.ok, true);
  assert.equal(regOk.nick, "Janek_2027");
  assert.equal(regOk.isLegacyEmail, false);
  assert.ok(isSyntheticAuthEmail(regOk.email));

  const regEmailRejected = resolveAuthCredentials("janek@wp.pl", "register");
  assert.equal(regEmailRejected.ok, false);

  const loginShortRejected = resolveAuthCredentials("ab", "login");
  assert.equal(loginShortRejected.ok, false);

  const loginLegacy = resolveAuthCredentials("janek@wp.pl", "login");
  assert.equal(loginLegacy.ok, true);
  assert.equal(loginLegacy.isLegacyEmail, true);
  assert.equal(loginLegacy.email, "janek@wp.pl");
});

test("index.html login form uses Nick without email placeholder and duel.js locks nick for logged-in players", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.ok(html.includes('<label for="auth-nick">Nick (3–20 znaków)</label'));
  assert.ok(html.includes('placeholder="np. Janek_Matura"'));
  assert.ok(!html.includes('placeholder="twoj@email.pl"'));
  assert.ok(!html.includes('id="auth-email"'));
  assert.ok(!html.includes('id="auth-nick-wrapper"'));

  const duelSrc = fs.readFileSync("duel.js", "utf8");
  assert.ok(duelSrc.includes("getLoggedInNick"));
  assert.ok(duelSrc.includes("nick zalogowanego konta"));
  assert.ok(duelSrc.includes("Twój nick na ten pojedynek"));
});

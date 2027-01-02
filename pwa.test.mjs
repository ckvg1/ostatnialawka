import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildStandaloneViewportContent, isEditableTarget } from "./pwa.js";

test("buildStandaloneViewportContent appends maximum-scale and user-scalable=no without duplicates", () => {
  const out = buildStandaloneViewportContent("width=device-width, initial-scale=1.0, viewport-fit=cover");
  assert.equal(
    out,
    "width=device-width, initial-scale=1.0, viewport-fit=cover, maximum-scale=1.0, user-scalable=no",
  );

  const deduped = buildStandaloneViewportContent(
    "width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover",
  );
  assert.equal(
    deduped,
    "width=device-width, initial-scale=1.0, viewport-fit=cover, maximum-scale=1.0, user-scalable=no",
  );
});

test("isEditableTarget allows inputs, textareas, selects, and contenteditable only", () => {
  assert.equal(isEditableTarget({ tagName: "INPUT" }), true);
  assert.equal(isEditableTarget({ tagName: "textarea" }), true);
  assert.equal(isEditableTarget({ tagName: "SELECT" }), true);
  assert.equal(isEditableTarget({ tagName: "DIV", isContentEditable: true }), true);
  assert.equal(
    isEditableTarget({
      tagName: "SPAN",
      closest: (sel) => (sel.includes("textarea") ? {} : null),
    }),
    true,
  );
  assert.equal(
    isEditableTarget({
      tagName: "BUTTON",
      closest: () => null,
    }),
    false,
  );
  assert.equal(isEditableTarget(null), false);
});

test("regular HTML keeps accessible viewport while standalone CSS and JS disable selection and zoom", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.ok(!html.includes("user-scalable=no"), "regular web viewport must remain zoomable for accessibility/SEO");

  const css = fs.readFileSync("style.css", "utf8");
  assert.ok(css.includes("@media (display-mode: standalone)"));
  assert.ok(css.includes("html.pwa-standalone"));
  assert.ok(css.includes("user-select: none;"));
  assert.ok(css.includes("-webkit-touch-callout: none;"));
  assert.ok(css.includes("touch-action: pan-x pan-y;"));
  assert.ok(css.includes("touch-action: manipulation;"));

  const pwa = fs.readFileSync("pwa.js", "utf8");
  for (const ev of ["gesturestart", "gesturechange", "gestureend", "touchmove", "wheel", "dblclick", "selectstart", "contextmenu"]) {
    assert.ok(pwa.includes(`"${ev}"`), `pwa.js missing standalone guard for ${ev}`);
  }
});

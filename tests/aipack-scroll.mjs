import test from "node:test";
import assert from "node:assert/strict";
import { aipackScrollDelta } from "../lib/aipack-scroll.ts";

const base = { top: 85, bottom: 720, gridTop: 300, gridBottom: 440, contentBottom: 650, detailsBottom: 900 };
test("already visible: no scroll", () => assert.equal(aipackScrollDelta(base), 0));
test("folder near bottom: show inclusions while keeping controls", () => {
  const bounds = { ...base, gridTop: 550, gridBottom: 690, contentBottom: 960, detailsBottom: 1200 };
  const delta = aipackScrollDelta(bounds);
  assert.equal(delta, 240);
  assert.ok(bounds.gridTop - delta >= bounds.top);
});
test("short viewport: keep most of folder row when both cannot fit", () => {
  const bounds = { ...base, bottom: 360, gridTop: 140, gridBottom: 290, contentBottom: 620, detailsBottom: 900 };
  const delta = aipackScrollDelta(bounds);
  assert.ok(delta > 0 && bounds.gridBottom - delta - bounds.top >= 150 * .65);
});
test("recover folder controls with minimal upward scroll", () => {
  const bounds = { ...base, gridTop: -80, gridBottom: 60, contentBottom: 300, detailsBottom: 580 };
  const delta = aipackScrollDelta(bounds);
  assert.equal(delta, -116);
});
test("if the entire card fits, reveal it when initially below viewport", () => {
  const bounds = { ...base, gridTop: 440, gridBottom: 570, contentBottom: 770, detailsBottom: 910 };
  assert.equal(aipackScrollDelta(bounds), 190);
});

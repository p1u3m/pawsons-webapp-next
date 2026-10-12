import { test } from "node:test";
import assert from "node:assert/strict";
import { findViolations, isExempt } from "./lib/design-rules.mjs";

const rules = (src, file = "src/app/page.tsx") =>
  findViolations(src, file).map((v) => v.rule);

test("flags tailwind default text sizes", () => {
  assert.deepEqual(rules('<p className="text-sm text-ink">'), ["off-scale-text"]);
  assert.deepEqual(rules('<p className="md:text-lg">'), ["off-scale-text"]);
});

test("does not flag the site's own text tokens", () => {
  assert.deepEqual(rules('<p className="text-body-sm text-body text-caption text-heading">'), []);
  assert.deepEqual(rules('<p className="context-lg">'), []);
});

test("flags small arbitrary text sizes but not display sizes or clamp", () => {
  assert.deepEqual(rules('<p className="text-[11px]">'), ["arbitrary-text-px"]);
  assert.deepEqual(rules('<p className="text-[47px]">'), ["arbitrary-text-px"]);
  assert.deepEqual(rules('<p className="text-[88px] text-[48px] text-[clamp(30px,8vw,38px)]">'), []);
});

test("flags arbitrary radius", () => {
  assert.deepEqual(rules('<i className="rounded-[10px]">'), ["arbitrary-radius"]);
  assert.deepEqual(rules('<i className="rounded-t-[10px]">'), ["arbitrary-radius"]);
  assert.deepEqual(rules('<i className="rounded-card rounded-tile rounded-full">'), []);
});

test("flags hex colours inside arbitrary values", () => {
  assert.deepEqual(rules('<i className="bg-[linear-gradient(90deg,#f7cac9,#dec2e6)]">'), ["arbitrary-hex"]);
  assert.deepEqual(rules('<i className="bg-sun">'), []);
});

test("ignores pure black/white in masks and mixes, and js colour arrays", () => {
  assert.deepEqual(
    rules('<i className="mask-[radial-gradient(ellipse,#000_55%,transparent)] hover:bg-[color-mix(in_srgb,red_90%,#000)]">'),
    [],
  );
  assert.deepEqual(rules('const t = [["#ffc3a0", "#e0c3fc"]];'), []);
});

test("flags tailwind default palette colours with a number", () => {
  assert.deepEqual(rules('<i className="bg-green-500 hover:text-slate-900">'), [
    "default-palette",
    "default-palette",
  ]);
  assert.deepEqual(rules('<i className="text-green-ink text-amber-ink bg-amber bg-green">'), []);
});

test("flags em dash", () => {
  assert.deepEqual(rules("const a = 'x — y';"), ["em-dash"]);
  assert.deepEqual(rules("const a = 'x - y';"), []);
});

test("ui folder, admin pages and admin components are exempt", () => {
  assert.equal(isExempt("src/components/ui/button.tsx"), true);
  assert.equal(isExempt("src/app/admin/page.tsx"), true);
  assert.equal(isExempt("src/components/admin-metric.tsx"), true);
  assert.equal(isExempt("src/components/pill-button.tsx"), false);
  assert.equal(isExempt("src\\components\\ui\\button.tsx"), true);
});

test("reports the line number and matched text", () => {
  const v = findViolations('a\n<p className="text-sm">\n', "x.tsx");
  assert.deepEqual(v, [{ file: "x.tsx", line: 2, rule: "off-scale-text", text: "text-sm" }]);
});

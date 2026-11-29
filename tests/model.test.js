/* Model contract: static checks, no key, no network.
   The picker in index.html and the defaults in app.js must name the live
   default (gemini-3.8-flash) and offer no retired model as a choice.
   Run: node --test tests/model.test.js */
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

const DIR = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(DIR, f), "utf8");
const DEAD = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.5-pro", "gemini-2.0-flash"];

test("model picker defaults to gemini-3.8-flash and offers the live fallback", () => {
  const html = read("index.html");
  assert.ok(html.includes('<option value="gemini-3.8-flash" selected>'), "3.8 must be the selected default");
  assert.ok(html.includes('value="gemini-3.5-flash-lite"'), "3.5-flash-lite must stay as the fallback");
  for (const dead of DEAD) assert.ok(!html.includes(dead), "picker must not offer dead model: " + dead);
});

test("app.js defaults to gemini-3.8-flash and retires saved dead models", () => {
  const js = read("app.js");
  assert.ok(!js.includes("gemini-2.5-flash"), "app.js must not name the retired default");
  assert.ok(js.includes('"gemini-3.8-flash"'), "app.js must default to gemini-3.8-flash");
  assert.ok(js.includes("LIVE_MODELS.indexOf(s.model) === -1"), "saved dead models must fall back to the default");
});

test("docs name the live default, not the retired one", () => {
  for (const f of ["README.md", "PLAN.md"]) {
    const doc = read(f);
    assert.ok(doc.includes("gemini-3.8-flash"), f + " must name gemini-3.8-flash");
    for (const dead of DEAD) assert.ok(!doc.includes(dead), f + " must not present dead model as current: " + dead);
  }
});

/*
 * test_fixtures/miss_back_out.js — MISSBACK (🔁 a missed card comes back on every notebook page tied to a drill deck, 2026-12-27)
 * taken out of notebooks.js, for the older path tests: the block asks almost every weekly page's own names, so an older block can
 * only be cut once this one is out. The marked block, and the lines in the Spelling and Math play pages that call it, are put back
 * as they were. A tree without MISSBACK is returned as it is; a change not found exactly once throws.
 *   require("./test_fixtures/miss_back_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // MISSBACK_START", E = "  // MISSBACK_END\n\n";
const LINES = [
 [
  "    (typeof mbSpell === \"function\" ? mbSpell(learn, missed, 8, wn) : learn.concat(missed)).forEach(function (w) { var k = String(w).toLowerCase(); if (!seen[k] && pick.length < 8) { seen[k] = 1; pick.push(w); } });\n",
  "    learn.concat(missed).forEach(function (w) { var k = String(w).toLowerCase(); if (!seen[k] && pick.length < 8) { seen[k] = 1; pick.push(w); } });\n"
 ],
 [
  "    (typeof mbSpell === \"function\" ? mbSpell(learn, missed, 6, (ctx || {}).weekNum) : learn.concat(missed)).forEach(function (w) { var k = String(w).toLowerCase(); if (!seen[k] && pick.length < 6) { seen[k] = 1; pick.push(w); } });\n",
  "    learn.concat(missed).forEach(function (w) { var k = String(w).toLowerCase(); if (!seen[k] && pick.length < 6) { seen[k] = 1; pick.push(w); } });\n"
 ],
 [
  "      (typeof mbSpell === \"function\" ? mbSpell(learn, missed, 9, wk) : learn.concat(missed)).forEach(function (w) { var k = w.toLowerCase(); if (!seen[k] && practice.length < 9) { seen[k] = 1; practice.push(w); } });\n",
  "      learn.concat(missed).forEach(function (w) { var k = w.toLowerCase(); if (!seen[k] && practice.length < 9) { seen[k] = 1; practice.push(w); } });\n"
 ]
];
function nb(s) {
  s = require("./look_back_out.js").nb(s);   // LOOKBACK reads MISSBACK's names, so it comes out first
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("miss_back_out: MISSBACK is not one marked block");
  s = s.slice(0, a) + s.slice(b + E.length);
  LINES.forEach((x, i) => { const at = s.indexOf(x[0]); if (at < 0) return;   // the page itself was already cut out by a newer fixture
    if (s.indexOf(x[0], at + 1) >= 0) throw new Error("miss_back_out: line " + i + " is there twice"); s = s.slice(0, at) + x[1] + s.slice(at + x[0].length); });
  if (/MISSBACK|mbSpell/.test(s)) throw new Error("miss_back_out: something of MISSBACK is left");
  return s;
}
module.exports = { nb };

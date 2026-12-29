/*
 * test_fixtures/geom78_out.js — GEOM78 (stages 11–20 of the Shapes Path for 7th–8th grade, with their boxes on the Lines and
 * angles notebook page and the Formula card page, 2026-12-28) taken out of this tree, for a test that rebuilds "the app
 * before". index.html: one marked block that edits no other line (GEOM78, right after GEOVOL_END). notebooks.js: one marked
 * block (NB_GEOM78, right after FIRSTFILL_END) and no other line. A tree without them is returned as it is; a block that is
 * no longer one piece throws.
 *   require("./test_fixtures/geom78_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const LEFT = /GEOM78|GY8_[A-Z]|\bgy8[A-Z][A-Za-z]*\(/;
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("geom78_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = cut(s, "// GEOM78_START", "// GEOM78_END\n", "GEOM78");
  if (LEFT.test(s)) throw new Error("geom78_out: something of GEOM78 is left");
  return s;
}
function nb(s) {
  s = cut(s, "  // NB_GEOM78_START", "  // NB_GEOM78_END\n", "NB_GEOM78");
  if (LEFT.test(s)) throw new Error("geom78_out: something of NB_GEOM78 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-28" };

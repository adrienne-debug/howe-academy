/*
 * test_fixtures/civ_econ_out.js — CIVECON (the 🏛️ Civics & Economics Path, 2026-12-28) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself. Nothing of the feature's text is pasted here except its one row on the
 * placement checks' "no check" list, so an edit inside the block needs no rebuild of this file:
 *   · index.html: the block is cut by its marks (// CIVECON_START … // CIVECON_END), and its row on PLC_NOCHECK is taken out whole;
 *   · notebooks.js: the block is cut by its marks (// NB_CIVECON_START … // NB_CIVECON_END) and its two calls (the whole lines
 *     that call ceNbPages: the library's and the 6th grader's) are taken out.
 * A tree without the feature is returned as it is; a piece no longer found once throws.
 *   require("./test_fixtures/civ_econ_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const ROW = "  \"civics econ\":\"things to know by topic; every child starts at the first stage\",\n";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("civ_econ_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// CIVECON_START", "// CIVECON_END\n", "CIVECON"); if (t == null) return s;
  const at = t.indexOf(ROW); if (at < 0 || t.indexOf(ROW, at + 1) >= 0) throw new Error("civ_econ_out: the placement row is not found once");
  return t.slice(0, at) + t.slice(at + ROW.length);
}
function nb(s) {
  const t = cut(s, "  // NB_CIVECON_START", "  // NB_CIVECON_END\n", "NB_CIVECON"); if (t == null) return s;
  const hook = /^    ceNbPages\([^\n]*\n/gm, n = (t.match(hook) || []).length;
  if (n !== 2) throw new Error("civ_econ_out: " + n + " hook-up lines, not 2");
  const r = t.replace(hook, "");
  if (/ceNbPages|ceWeek|CE_NB|CE_ASK|NB_CIVECON/.test(r)) throw new Error("civ_econ_out: something of NB_CIVECON is left");
  return r;
}
module.exports = { out, nb, ROW, controlChain: "2026-12-28c" };

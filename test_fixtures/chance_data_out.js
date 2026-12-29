/*
 * test_fixtures/chance_data_out.js — CHANCEDATA (stages 22–29 of the Measure and Graphs Path for 7th–8th grade, with their
 * notebook boxes, 2026-12-28) taken out of this tree, for a test that rebuilds "the app before". Both changes are one marked
 * block that edits no other line: index.html CHANCEDATA (right after GEOVOL_END) and notebooks.js NB_CHANCEDATA (right after
 * FIRSTFILL_END). A tree without the block is returned as it is; a block that is no longer one piece throws.
 *   require("./test_fixtures/chance_data_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("chance_data_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = cut(s, "// CHANCEDATA_START", "// CHANCEDATA_END\n", "CHANCEDATA");
  if (/CHANCEDATA|CHD_|chd[A-Z]|CHDDRAW/.test(s)) throw new Error("chance_data_out: something of CHANCEDATA is left");
  return s;
}
function nb(s) {
  s = cut(s, "  // NB_CHANCEDATA_START", "  // NB_CHANCEDATA_END\n", "NB_CHANCEDATA");
  if (/CHANCEDATA|CHD_|chd[A-Z]|CHDDRAW/.test(s)) throw new Error("chance_data_out: something of NB_CHANCEDATA is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-28" };

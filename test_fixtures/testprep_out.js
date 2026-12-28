/*
 * test_fixtures/testprep_out.js — TESTPREP (📝 the Test prep switch and the 1st–2nd grade Language rungs, 2026-12-27) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js) or
 * that pins what the Language ladder and the 📚 1st–2nd notebook were before it.
 *   out(indexSrc)   index.html without the one TESTPREP block (it sits right after NEWFAMLEFT and wraps the Customize card's
 *                   set-up row, the Ladders card's line and four set-up survey functions)
 *   nb(nbSrc)       notebooks.js without the NB_TESTPREP block (it sits right after NBDAYWORK and edits no other line)
 *   lang(json)      a copy of ladders/language.json's data without the 1st- and 2nd-grade rungs
 * A tree without it is returned as it is; a piece no longer found exactly once throws.
 */
"use strict";
const A = "// TESTPREP_START", B = "// TESTPREP_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("testprep_out: the TESTPREP block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
const NA = "  // NB_TESTPREP_START", NB = "  // NB_TESTPREP_END\n";
function nb(s) {
  const a = s.indexOf(NA);
  if (a < 0) return s;
  const b = s.indexOf(NB, a);
  if (b < 0 || s.indexOf(NA, a + 1) >= 0) throw new Error("testprep_out: the NB_TESTPREP block is not found once");
  s = s.slice(0, a) + s.slice(b + NB.length);
  return s;
}
function lang(j) {
  const c = JSON.parse(JSON.stringify(j));
  if (Array.isArray(c.order)) c.order = c.order.filter((k) => k !== "g1" && k !== "g2");
  if (c.levels) { delete c.levels.g1; delete c.levels.g2; }
  return c;
}
module.exports = { out, nb, lang, controlChain: "2026-12-30p" };

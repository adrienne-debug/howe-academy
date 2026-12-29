/*
 * test_fixtures/hs78_out.js — HS78 + NB_HS78 (⛑️ Health for teens: the health unit's 7th–8th grade stages 16–19, the
 * parent's-choice Stages 20 and 21, and the My healthy habits page following them, 2026-12-28) taken out of this tree, for
 * a test that rebuilds "the app before" from the tree itself. In index.html the feature is one marked block, the last thing
 * inside HSPATH (right after the 5th–6th block), that shares no line with any other feature, so taking it out is cutting
 * the block. In notebooks.js it is the NB_HS78 block (right after the 5th–6th notebook block) and no hook-up line. A tree
 * without the block is returned as it is; a block that is not found exactly once throws. hs56_out.js calls these first
 * (HS78 wraps the record the 5th–6th block builds, and NB_HS78 wraps the same two notebook functions).
 *   require("./test_fixtures/hs78_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("hs78_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./health_class_out.js").out(s);   // 🩺 HLTHCLASS (the high school Health class, 2026-12-29) is newer and names this unit's deck for its twin cards: taken out first
  s = cut(s, "// HS78_START", "// HS78_END\n", "HS78");
  if (/HS78|hs78/.test(s)) throw new Error("hs78_out: something of HS78 is left");
  return s;
}
function nb(s) {
  s = cut(s, "  // NB_HS78_START", "  // NB_HS78_END\n\n", "NB_HS78");
  if (/HS78|hs78/.test(s)) throw new Error("hs78_out: something of NB_HS78 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-28h" };

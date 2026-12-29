/*
 * test_fixtures/art78_out.js — ART78 + NB_ART78 (🖼️ the Art Path's 7th–8th grade stages 16 to 21, the art of the 1900s, and
 * the weekly Art page following them, 2026-12-28) taken out of this tree, for a test that rebuilds "the app before" from the
 * tree itself. In index.html the feature is one marked block, the last thing inside ARTPATH, that shares no line with any
 * other feature, so taking it out is cutting the block. In notebooks.js it is the NB_ART78 block, the last thing inside
 * NB_ARTPATH, with no hook-up line anywhere else. A tree without the block is returned as it is; a block that is not found
 * exactly once throws. test_art_path.js reads the tree through these (ART78 wraps the record ARTPATH builds, and NB_ART78
 * wraps four of NB_ARTPATH's functions).
 *   require("./test_fixtures/art78_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("art78_out: the " + who + " block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/ART78|art78/.test(s)) throw new Error("art78_out: something of " + who + " is left");
  return s;
}
function out(s) { return cut(s, "// ART78_START", "// ART78_END\n", "ART78"); }
function nb(s) { return cut(s, "  // NB_ART78_START", "  // NB_ART78_END\n", "NB_ART78"); }
module.exports = { out, nb, controlChain: "2026-12-28" };

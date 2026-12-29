/*
 * test_fixtures/science_78_out.js — SCI78 + NB_SCI78 (🔬 7th and 8th grade science on top of Science Starters, the two catch-up
 * stages, the two parent's-choice stages and their rows on the weekly Science notebook page, 2026-12-28) taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself. In index.html the feature is one marked block, inside
 * SCISTART, that shares no line with any other feature, so taking it out is cutting the block. In notebooks.js it is the
 * NB_SCI78 block alone (no notebook has a line of its own for it: it adds rows to the table NB_SCI56 reads). A tree without the
 * block is returned as it is; a block that is not found exactly once throws. science_56_out.js calls .out and .nb first (SCI78
 * wraps the record SCI56 builds and names NB_SCI56's table, so SCI56 cannot come out while SCI78 is in).
 *   require("./test_fixtures/science_78_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("science_78_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = cut(s, "// SCI78_START", "// SCI78_END\n", "SCI78");
  if (/SCI78|sci78/.test(s)) throw new Error("science_78_out: something of SCI78 is left");
  return s;
}
function nb(s) {
  s = cut(s, "  // NB_SCI78_START", "  // NB_SCI78_END\n", "NB_SCI78");
  if (/SC78|NB_SCI78/.test(s)) throw new Error("science_78_out: something of NB_SCI78 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-28s" };

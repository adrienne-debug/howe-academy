/*
 * test_fixtures/nb_cursive_out.js — NBCURSIVE (✍️ the Cursive path card, Andrew 2026-12-24) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The change is the one block, cut
 * by its marks (everything from its START line through its END line; cut by marks since 2026-12-26, when the block gained the
 * doors Set up school starts the path through); no other line of index.html changed. A tree without
 * NBCURSIVE is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/nb_cursive_out.js").out(indexSrc)
 */
"use strict";
const A = "// NBCURSIVE_START", B = "// NBCURSIVE_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("nb_cursive_out: the NBCURSIVE block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-24c" };

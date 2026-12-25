/*
 * test_fixtures/faith_cards_out.js — FAITHCARDS (✝ a unit card for one family version, 2026-12-24) taken out of this tree, for a
 * test that rebuilds "the app before" from the tree itself. The feature is one marked block in index.html (it wraps _ustCards
 * from inside the block, so it shares no line with any other feature); the six tagged World History cards live inside the
 * WORLDHIST block and go with world_history_out.js. A tree without FAITHCARDS_START is returned as it is; a block that is not
 * found exactly once throws.
 *   require("./test_fixtures/faith_cards_out.js").out(indexSrc)
 */
"use strict";
const A = "// FAITHCARDS_START", B = "// FAITHCARDS_END\n";
function out(s) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("faith_cards_out: the FAITHCARDS block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-24x" };

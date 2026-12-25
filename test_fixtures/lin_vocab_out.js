/*
 * test_fixtures/lin_vocab_out.js — LINVOCAB (🔗 the 6th grader's own Vocabulary words hooked up to First Vocabulary; 2026-12-25)
 * taken out of this tree, for the tests that pin the vocabulary unit's hook-up rows as they were. One cut: the marked block.
 * A tree without LINVOCAB_START is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/lin_vocab_out.js").out(indexSrc)
 */
"use strict";
const A = "// LINVOCAB_START", B = "// LINVOCAB_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("lin_vocab_out: the LINVOCAB block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-27y" };

/*
 * test_fixtures/la_upper78_out.js — LAU78 (Language Arts: Upper Steps, the 7th–8th grade stages 12–16, 2026-12-28) and its paper,
 * NB_LAU78, taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   out(indexSrc)     — index.html without the LAU78 block (everything from its START line through its END line)
 *   nb(notebooksSrc)  — notebooks.js without the NB_LAU78 block (it changes no other line)
 * A tree without the block is returned as it is; a block not found exactly once throws.
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("la_upper78_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
// 🧭 PLACE78 (2026-12-28) asks about these stages by name in the grammar check: taken out first
function out(s) { return cut(require("./place78_out.js").out(s), "// LAU78_START", "// LAU78_END\n", "LAU78"); }
function nb(s) { return cut(s, "  // NB_LAU78_START", "  // NB_LAU78_END\n", "NB_LAU78"); }
module.exports = { out, nb, controlChain: "2026-12-28g" };

/*
 * test_fixtures/spell78_out.js — SPELL78 (the Spelling Path's 7th–8th grade stages, 17–24, 2026-12-28) and its paper, NB_SPELL78,
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   out(indexSrc)     — index.html without the SPELL78 block (everything from its START line through its END line)
 *   nb(notebooksSrc)  — notebooks.js without the NB_SPELL78 block and its three whole lines in generateLibrary that name s78
 * A tree without the block is returned as it is; a block or line not found exactly as expected throws.
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("spell78_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) { return cut(s, "// SPELL78_START", "// SPELL78_END\n", "SPELL78"); }
function nb(s) {
  if (s.indexOf("  // NB_SPELL78_START") < 0) return s;
  s = cut(s, "  // NB_SPELL78_START", "  // NB_SPELL78_END\n\n", "NB_SPELL78");
  const lines = s.split("\n"), keep = lines.filter((l) => !/\bs78\b/.test(l));
  if (lines.length - keep.length !== 3) throw new Error("spell78_out: expected three lines naming s78, found " + (lines.length - keep.length));
  return keep.join("\n");
}
module.exports = { out, nb, controlChain: "2026-12-28p" };

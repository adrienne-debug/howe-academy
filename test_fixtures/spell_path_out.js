/*
 * test_fixtures/spell_path_out.js — SPELLPATH (the 3rd–4th grade Spelling Path on the shared Spelling deck, 2026-12-24) and its
 * paper, NB_SPELL34, taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   out(indexSrc)     — index.html without the SPELLPATH block (everything from its START line through its END line)
 *   nb(notebooksSrc)  — notebooks.js without the NB_SPELL34 block and its three whole lines in generateLibrary that name s34
 * A tree without the block is returned as it is; a block or line not found exactly as expected throws.
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("spell_path_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) { return cut(s, "// SPELLPATH_START", "// SPELLPATH_END\n", "SPELLPATH"); }
function nb(s) {
  if (s.indexOf("  // NB_SPELL34_START") < 0) return s;
  s = cut(s, "  // NB_SPELL34_START", "  // NB_SPELL34_END\n\n", "NB_SPELL34");
  const lines = s.split("\n"), keep = lines.filter((l) => !/\bs34\b/.test(l));
  if (lines.length - keep.length !== 3) throw new Error("spell_path_out: expected three lines naming s34, found " + (lines.length - keep.length));
  return keep.join("\n");
}
module.exports = { out, nb, controlChain: "2026-12-24" };

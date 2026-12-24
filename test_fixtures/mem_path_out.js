/*
 * test_fixtures/mem_path_out.js — MEMPATH / NB_MEMPATH (the 🎤 Memory Path: by heart + memory skills, 2026-12-24) taken out of
 * this tree, for a test that rebuilds "the app before" from the tree itself.
 *   out(indexSrc) — index.html without the MEMPATH block (START line through END line) and without its one drill line
 *   nb(nbSrc)     — notebooks.js without the NB_MEMPATH block
 * A tree without the feature is returned as it is; a piece not found exactly once throws.
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("mem_path_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
const LINES = [
  '    if(!bigVis&&it.subject==="By Heart"&&typeof memwVis==="function") bigVis=memwVis(it.prompt);   // 🎤 MEMPATH: "say it by heart" (never a word of the piece)\n'
];
function out(s) {
  if (s.indexOf("// MEMPATH_START") < 0) return s;
  s = cut(s, "// MEMPATH_START", "// MEMPATH_END\n", "MEMPATH");
  LINES.forEach((l) => { if (s.split(l).length !== 2) throw new Error("mem_path_out: a drill line is not found once"); s = s.replace(l, ""); });
  return s;
}
function nb(s) { return cut(s, "  // NB_MEMPATH_START", "  // NB_MEMPATH_END\n", "NB_MEMPATH"); }
module.exports = { out, nb, LINES, controlChain: "2026-12-24m" };

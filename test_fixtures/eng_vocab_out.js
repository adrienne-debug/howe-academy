/*
 * test_fixtures/eng_vocab_out.js — ENGVOCAB (💬 English: vocabulary, a high school class built the way Algebra 1 was,
 * 2026-12-29) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// ENGVOCAB_START … // ENGVOCAB_END). While the class list's block is in
 *     the tree, the stand-in row this class replaced is put back (at the top of the list) and the sentence about it is taken
 *     out of that block's comment.
 *   · notebooks.js: the block is cut by its marks (// NB_ENGVOCAB_START … // NB_ENGVOCAB_END).
 * The shared 🎓 class lists and the lines that read them are Algebra 1's (algebra1_out.js); this class changed none of them.
 * hsClass: true tells algebra1_out.js to take this class out before it looks for what is left of its own.
 * A tree without the feature is returned as it is; a piece no longer found once throws.
 *   require("./test_fixtures/eng_vocab_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const ROW = "  {key:\"vocabulary\",name:\"Vocabulary\",subject:\"english\",usual:[\"9\",\"10\"],after:[],what:\"study words that turn up in high school reading\",parts:[[\"First Vocabulary\",33]]},\n";
const LIST = [
  ["const HSC_LIST=[\n", "const HSC_LIST=[\n" + ROW],
  [" English: vocabulary is written too (block ENGVOCAB): its stand-in row \"Vocabulary\" is gone.", ""]
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function swap(x, now, before, who) { const at = x.indexOf(now);
  if (at < 0 || x.indexOf(now, at + 1) >= 0) throw new Error(who + ": piece not found once: " + now.slice(0, 80));
  return x.slice(0, at) + before + x.slice(at + now.length); }
function out(s) {
  let t = cut(s, "// ENGVOCAB_START", "// ENGVOCAB_END\n", "eng_vocab_out"); if (t == null) return s;
  if (t.indexOf("// HSCOURSES_START") >= 0) t = LIST.reduce((x, p) => swap(x, p[0], p[1], "eng_vocab_out"), t);
  if (/ENGVOCAB|hvc[A-Z]|HVC_|hvn[A-Z]|HVN_|english_vocab/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("eng_vocab_out: something of ENGVOCAB is left");
  return t;
}
function nb(s) {
  let t = cut(s, "  // NB_ENGVOCAB_START", "  // NB_ENGVOCAB_END\n\n", "eng_vocab_out.nb"); if (t == null) return s;
  if (/ENGVOCAB|hvc[A-Z]|HVC_|hvn[A-Z]|HVN_|english_vocab/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("eng_vocab_out.nb: something of NB_ENGVOCAB is left");
  return t;
}
module.exports = { out, nb, ROW, LIST, hsClass: true, controlChain: "2027-01-03d" };

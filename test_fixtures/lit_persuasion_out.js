/*
 * test_fixtures/lit_persuasion_out.js — LITPERS (📚 the high school class English: literature and persuasion, 2026-12-29)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// LITPERS_START … // LITPERS_END). Nothing else: the class changed no
 *     shared line (it pushes onto the 🎓 HSCLASS lists from inside its own block).
 *   · notebooks.js: the block is cut by its marks (// NB_LITPERS_START … // NB_LITPERS_END). Nothing else.
 * A tree without the feature is returned as it is; marks not found once throw. hsClass: true tells the Algebra 1 fixture
 * (which owns the 🎓 HSCLASS lines) to take this class out before it looks for its own pieces.
 *   require("./test_fixtures/lit_persuasion_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// LITPERS_START", "// LITPERS_END\n", "lit_persuasion_out"); if (t == null) return s;
  if (/LITPERS|lpc[A-Z]|LPC_|lit_persuasion_class/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("lit_persuasion_out: something of LITPERS is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_LITPERS_START", "  // NB_LITPERS_END\n", "lit_persuasion_out.nb"); if (t == null) return s;
  if (/lpn[A-Z]|LPN_|LPC_|LITPERS/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("lit_persuasion_out.nb: something of NB_LITPERS is left");
  return t;
}
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03e" };

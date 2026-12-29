/*
 * test_fixtures/gov_econ_out.js — GOVECON (🏛️ Government and economics, a high school class built the way Algebra 1 was,
 * 2026-12-29) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// GOVECON_START … // GOVECON_END). It changes no other line: the class
 *     pushes onto the shared high school lists from inside its own block.
 *   · notebooks.js: the block is cut by its marks (// NB_GOVECON_START … // NB_GOVECON_END). No other line.
 * A tree without the feature is returned as it is. hsClass: true tells the Algebra 1 fixture (which owns the shared high
 * school lines) to take this class out before itself; controlChain puts it ahead of that fixture in the control chain too.
 *   require("./test_fixtures/gov_econ_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// GOVECON_START", "// GOVECON_END\n", "gov_econ_out"); if (t == null) return s;
  if (/GOVECON|gec[A-Z]|_gec[A-Z]|GEC_|gov_econ_class/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("gov_econ_out: something of GOVECON is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_GOVECON_START", "  // NB_GOVECON_END\n", "gov_econ_out.nb"); if (t == null) return s;
  if (/gen[A-Z][a-z]+\(|GEN_|GEC_|GOVECON/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("gov_econ_out.nb: something of NB_GOVECON is left");
  return t;
}
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03m" };

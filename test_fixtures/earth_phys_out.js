/*
 * test_fixtures/earth_phys_out.js — EARTHPHYS (🌎 Earth science and ⚡ Physical science, two high school classes built the
 * way Algebra 1 was, 2026-12-29) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// EARTHPHYS_START … // EARTHPHYS_END).
 *   · notebooks.js: the block is cut by its marks (// NB_EARTHPHYS_START … // NB_EARTHPHYS_END).
 * Nothing else came with the classes: they push onto the lists every high school class shares (🎓 HSCLASS, owned by
 * algebra1_out.js), and those do nothing for a class that is not in the tree. hsClass: true tells algebra1_out.js that this
 * is a class written after Algebra 1, to be taken out before it.
 * A tree without the feature is returned as it is; a piece left behind throws.
 *   require("./test_fixtures/earth_phys_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// EARTHPHYS_START", "// EARTHPHYS_END\n", "earth_phys_out"); if (t == null) return s;
  if (/EARTHPHYS|epc[A-Z]|\bEPC_|\bEPS_|earth_science|physical_science/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("earth_phys_out: something of EARTHPHYS is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_EARTHPHYS_START", "  // NB_EARTHPHYS_END\n", "earth_phys_out.nb"); if (t == null) return s;
  if (/epn[A-Z]|\bEPN_|\bEPS_|EARTHPHYS/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("earth_phys_out.nb: something of NB_EARTHPHYS is left");
  return t;
}
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03o" };

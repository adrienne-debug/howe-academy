/*
 * test_fixtures/health_class_out.js — HLTHCLASS (🩺 the high school Health class, 2026-12-29) taken out of this tree, for a
 * test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// HLTHCLASS_START … // HLTHCLASS_END).
 *   · notebooks.js: the block is cut by its marks (// NB_HLTHCLASS_START … // NB_HLTHCLASS_END).
 * Nothing else came with the class: it only pushes onto the lists every class shares (made by Algebra 1), so no shared line
 * changes. A tree without the class is returned as it is. hsClass: true tells Algebra 1's fixture and test that this is a
 * later class, to be taken out before theirs.
 *   require("./test_fixtures/health_class_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// HLTHCLASS_START", "// HLTHCLASS_END\n", "health_class_out"); if (t == null) return s;
  if (/HLTHCLASS|hlc[A-Z]|HLC_|health_class/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("health_class_out: something of HLTHCLASS is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_HLTHCLASS_START", "  // NB_HLTHCLASS_END\n", "health_class_out.nb"); if (t == null) return s;
  if (/hln[A-Z]|HLN_|HLC_|HLTHCLASS/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("health_class_out.nb: something of NB_HLTHCLASS is left");
  return t;
}
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03l" };

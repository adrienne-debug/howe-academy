/*
 * test_fixtures/hs_usage_out.js — HSUSAGE (✒️ English: Usage, a high school class built the way Algebra 1 was, 2026-12-29)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// HSUSAGE_START … // HSUSAGE_END). It changed no other line: the class
 *     joins the 🎓 class list, the same-cards table and the rest through its own record and the shared class lists.
 *   · notebooks.js: the block is cut by its marks (// NB_HSUSAGE_START … // NB_HSUSAGE_END). No other line.
 * A tree without the feature is returned as it is. hsClass: true tells algebra1_out.js (the first class, which owns the
 * shared 🎓 lines) to take this class out before it takes itself out.
 *   require("./test_fixtures/hs_usage_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  const t = cut(s, "// HSUSAGE_START", "// HSUSAGE_END\n", "hs_usage_out"); if (t == null) return s;
  if (/HSUSAGE|usg[A-Z]|USG_|english_usage/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("hs_usage_out: something of HSUSAGE is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_HSUSAGE_START", "  // NB_HSUSAGE_END\n", "hs_usage_out.nb"); if (t == null) return s;
  if (/HSUSAGE|usn[A-Z]|USN_|USG_/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("hs_usage_out.nb: something of NB_HSUSAGE is left");
  return t;
}
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03g" };

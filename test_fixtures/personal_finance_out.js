/*
 * test_fixtures/personal_finance_out.js — PERSONALFIN (💵 Personal finance, a high school class built the way Algebra 1 was,
 * 2026-12-29) taken out of this tree, for a test that rebuilds "the app before".
 *   · index.html: the block is cut by its marks (// PERSONALFIN_START … // PERSONALFIN_END). While the class list's block is
 *     in the tree, the stand-in row this class replaced ("Money for teens") is put back as the last row of HSC_LIST.
 *   · notebooks.js: the block is cut by its marks (// NB_PERSONALFIN_START … // NB_PERSONALFIN_END).
 * The class edits no shared line (it pushes onto the 🎓 HSCLASS lists from its own two blocks), so nothing else is undone.
 * A tree without the feature is returned as it is. hsClass: true → algebra1_out.js takes it out before Algebra 1.
 *   require("./test_fixtures/personal_finance_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const ROW = "  {key:\"money_teens\",name:\"Money for teens\",subject:\"life\",usual:[\"9\",\"10\"],after:[],what:\"careers and pay, credit scores, loans, contracts\",parts:[[\"Money\",21]]}";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  let t = cut(s, "// PERSONALFIN_START", "// PERSONALFIN_END\n", "personal_finance_out"); if (t == null) return s;
  const L = t.indexOf("\nconst HSC_LIST=[\n");
  if (L >= 0 && t.indexOf("key:\"money_teens\"") < 0) {   // the stand-in row goes back, last in the list
    const e = t.indexOf("\n];\n", L); if (e < 0) throw new Error("personal_finance_out: the class list's end not found");
    const comma = t[e - 1] === "[" ? "" : ",";
    t = t.slice(0, e) + comma + "\n" + ROW + t.slice(e);
  }
  if (/PERSONALFIN|pfc[A-Z]|PFC_|personal_finance/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("personal_finance_out: something of PERSONALFIN is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_PERSONALFIN_START", "  // NB_PERSONALFIN_END\n\n", "personal_finance_out.nb"); if (t == null) return s;
  if (/pfn[A-Z]|PFN_|PFC_|PERSONALFIN|Personal finance/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("personal_finance_out.nb: something of NB_PERSONALFIN is left");
  return t;
}
module.exports = { out, nb, ROW, hsClass: true, controlChain: "2027-01-03i" };

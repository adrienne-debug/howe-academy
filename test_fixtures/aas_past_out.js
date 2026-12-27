/*
 * test_fixtures/aas_past_out.js — AASPAST (a finished level's spelling cards stay open in the next book, 2026-12-27) taken out of
 * index.html, for a test that needs the app as it was: the marked block, its two pieces in mastBankEligible, and the "Lesson 0"
 * fix's three pieces in nbSpellCtx. A tree without it is returned as it is; a piece not found exactly once throws.
 *   require("./test_fixtures/aas_past_out.js").out(indexSrc)
 */
"use strict";
const A = "// AASPAST_START", B = "// AASPAST_END\n";
const PIECES = [
  ["  const past=(g.subject&&typeof aasPastNames===\"function\")?aasPastNames(kid,cat,g.subject):null;   // 📘 AASPAST: a finished level's cards stay open\n", ""],
  ["||(past&&past.has(n))", ""],
  ["lesson:L.lesson>0?L.lesson:null,words:rv.words", "lesson:L.lesson,words:rv.words"],
  ["   // the days before a new book's Lesson 1 said \"Lesson 0\"", ""],
  ["if(!any&&L.lesson>0)", "if(!any)"]
];
function out(s) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("aas_past_out: block marks not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  return PIECES.reduce((x, p, i) => { const at = x.indexOf(p[0]);
    if (at < 0 || x.indexOf(p[0], at + 1) >= 0) throw new Error("aas_past_out: piece " + i + " not found once");
    return x.slice(0, at) + p[1] + x.slice(at + p[0].length); }, s);
}
module.exports = { out, controlChain: "2026-12-29p" };

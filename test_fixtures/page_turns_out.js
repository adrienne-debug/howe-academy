/* 🔁 PAGETURNS (2026-12-24, test_page_turns.js) taken back out of notebooks.js, for a test that compares this tree with the tree
 * before it, or that checks an older feature is the only one naming its own parts. Cuts by the marks: the PAGETURNS block and
 * the two marked lines in generate(). A tree without the block comes back unchanged. */
"use strict";
const S = "  // PAGETURNS_START", E = "  // PAGETURNS_END\n";
function nb(s) {
  s = require("./mathwork_out.js").nb(s);   // MATHWORK wraps ptTrim: it comes out first
  const a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0 || b < a) return s;
  const out = (s.slice(0, a) + s.slice(b + E.length)).split("\n").filter((l) => !/\/\/ PAGETURNS: /.test(l)).join("\n");
  if (/PAGETURNS|\bpt(Pre|Trim)\b/.test(out)) throw new Error("page_turns_out.nb: something of PAGETURNS is left");
  return out;
}
module.exports = { nb };

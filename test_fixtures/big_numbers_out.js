/*
 * test_fixtures/big_numbers_out.js — BIGNUMS (stages 8 to 18 of the Bigger Adding & Subtracting Path, 2026-12-24) taken out of
 * this tree, for a test that rebuilds "the app before" from the tree itself. In index.html the feature is ONE block and nothing
 * else (it sits just above // ADDSUBPATH_END and puts its record over the path's own), so the block is cut out by its two marker
 * lines. In notebooks.js it is the NB_BIGNUMS block, one line in adsParse and three lines that print the page. A tree without
 * the feature is returned as it is; a change that is no longer found throws.
 *   require("./test_fixtures/big_numbers_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 * test_fixtures/addsub_path_out.js calls out() first: its own change is the ADDSUBPATH block as it was, without this one inside.
 */
"use strict";
function cut(s, a, b, who) {
  const i = s.indexOf(a); if (i < 0) return s;
  const j = s.indexOf(b, i);
  if (j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error("big_numbers_out" + who + ": block not found once: " + a);
  return s.slice(0, i) + s.slice(j + b.length);
}
function out(s) {
  const r = cut(s, "// BIGNUMS_START", "// BIGNUMS_END\n", "");
  if (r !== s && r.indexOf("}\n// ADDSUBPATH_END\n") < 0) throw new Error("big_numbers_out: the block is no longer just above // ADDSUBPATH_END");
  return r;
}
const NB_LINE = [
  "var a = +m[1], b = +m[3], add = m[2] === \"+\"; if (!add && b > a) return null;\n    if (a > 100 || (add ? a + b : a - b) > 100) return null;   // NB_BIGNUMS: a sum past 100 is on the Big numbers page (every card of stages 1 to 5 stays within 100)\n    return { a: a, b: b, add: add, t: m[0], ans: add ? a + b : a - b }; }",
  "var a = +m[1], b = +m[3], add = m[2] === \"+\"; if (!add && b > a) return null; return { a: a, b: b, add: add, t: m[0], ans: add ? a + b : a - b }; }"
];
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  if (s.indexOf("// NB_BIGNUMS_START") < 0) return s;
  s = cut(s, "  // NB_BIGNUMS_START", "  // NB_BIGNUMS_END\n", ".nb");
  const at = s.indexOf(NB_LINE[0]);
  if (at < 0 || s.indexOf(NB_LINE[0], at + 1) >= 0) throw new Error("big_numbers_out.nb: the adsParse line is not found once");
  s = s.slice(0, at) + NB_LINE[1] + s.slice(at + NB_LINE[0].length);
  let n = 0;
  s = s.replace(/^    (?:var bnw = bnWeek\(ctx, wn\);|if \(bnw\) companion \+=)[^\n]*\/\/ NB_BIGNUMS:[^\n]*\n/gm, () => { n++; return ""; });
  if (n !== 3 || /NB_BIGNUMS|bnWeek|bnw\b/.test(s)) throw new Error("big_numbers_out.nb: the three lines that print the page are not found (" + n + ")");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-24" };

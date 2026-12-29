/*
 * test_fixtures/plan_path_out.js — PLANPATH (🗓️ the Planning path card, Adrienne 2026-12-28, the 7th–8th build's piece 19) taken out
 * of index.html, for the control tests that rebuild "the app before" from the tree itself (test_drill_pause through
 * control_chain.js) and for the tests whose own fixture looks for the About Me card's lines as they were. The whole feature in
 * index.html is ONE marked block (it hangs its card under the other path cards from inside the block, so no other line changed):
 * the block is cut from its start mark to the end of its end mark's line. A tree without PLANPATH is returned as it is; a start
 * mark with no end mark, or two blocks, throws.
 *   require("./test_fixtures/plan_path_out.js").out(indexSrc)
 */
"use strict";
const S = "// PLANPATH_START", E = "// PLANPATH_END\n";
function out(s) {
  s = require("./hs_planning_out.js").out(s);   // 🎓 HSPLANNING (2026-12-29) is newer and wraps this block’s functions: taken out first
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || (a > 0 && s[a - 1] !== "\n")) throw new Error("plan_path_out: the PLANPATH block is not found once, whole");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { out, controlChain: "2026-12-28p" };

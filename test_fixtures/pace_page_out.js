/*
 * test_fixtures/pace_page_out.js — PACEPAGE (🎚 Pace, the page in Mom's Day for how much each child gets a day, 2026-12-25) taken
 * out of this tree, for a test that rebuilds "the app before" from the tree itself. The change is the one block, put back to
 * nothing (everything from its START line through its END line), and the one sentence of the 🌱 button's line that names the
 * page, put back to the words it had. A tree without PACEPAGE_START is returned as it is; a piece not found exactly once throws.
 *   require("./test_fixtures/pace_page_out.js").out(indexSrc)
 */
"use strict";
const A = "// PACEPAGE_START", B = "// PACEPAGE_END\n";
const NOW = "Change it on Mom\u2019s Day, School, \u{1F39A} Pace.\"", WAS = "Change it on Mom\u2019s Day, School, \u{1F4CA} Scores.\"";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("pace_page_out: the PACEPAGE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (s.split(NOW).length !== 2) throw new Error("pace_page_out: the 🌱 line that names the page is not found once");
  return s.replace(NOW, WAS);
}
module.exports = { out, controlChain: "2026-12-25s" };

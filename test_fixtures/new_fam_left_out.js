/*
 * test_fixtures/new_fam_left_out.js — NEWFAMLEFT (🧹 small leftovers from the walks as a brand-new family, 2026-12-26) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself (control_chain.js). Index only: the one
 * NEWFAMLEFT block right after NBONWEEK_END and the four lines elsewhere that ask it (the Scores page's
 * last line, the 🌱 start button's words, the Notebooks page header, the Notebook tab's 🧩 unit list). A tree
 * without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/new_fam_left_out.js").out(indexSrc)
 */
"use strict";
const A = "// NEWFAMLEFT_START", B = "// NEWFAMLEFT_END\n";
const LINES = [
  ["get their own sections next.</div>';   // 🧹 NEWFAMLEFT: the builder's file name is not shown to Mom",
   "get their own sections next (PLAN_scores_page_2026-11-03.md).</div>';"],
  ["'+((typeof nflShortSay===\"function\")?nflShortSay(say,list,plan.length):say)+'</div>'+msg+'</div>';   // 🧹 NEWFAMLEFT: a long list folds under \"See the N units\"",
   "'+say+'</div>'+msg+'</div>';"],
  ["        ((typeof nflNoWeek===\"function\"&&nflNoWeek())?'':'<div style=\"font-size:13px;font-weight:700;color:#9a3412\">— '+wkLabel+'</div>')+   // 🧹 NEWFAMLEFT: no week number while no week exists\n",
   "        '<div style=\"font-size:13px;font-weight:700;color:#9a3412\">— '+wkLabel+'</div>'+\n"],
  ["((typeof nflOwnPages===\"function\"&&nflOwnPages(u))?'its own pages print':'no pages in the notebook')),u.id); }).join(\"\");   // 🧹 NEWFAMLEFT",
   "'no pages in the notebook'),u.id); }).join(\"\");"]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("new_fam_left_out: the NEWFAMLEFT block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach(function (p, i) {
    if (s.split(p[0]).length !== 2) throw new Error("new_fam_left_out: line " + (i + 1) + " is not found once");
    s = s.replace(p[0], function () { return p[1]; });
  });
  return s;
}
module.exports = { out, LINES, controlChain: "2026-12-29n" };

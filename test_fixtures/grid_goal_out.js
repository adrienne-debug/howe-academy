/*
 * test_fixtures/grid_goal_out.js — GRIDGOAL (the subject's goal date on its own small line under the Grid's "ends" line;
 * Andrew's ask 2026-12-15) taken out of index.html, for the control tests that compare this tree with the tree it grew from
 * byte for byte. Two pieces: the block, and the call at the end of gvEndLine. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// GRIDGOAL_START") < 0) return s;
  const a = s.indexOf("// GRIDGOAL_START"), e = "// GRIDGOAL_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("grid_goal_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  s = s.replace("+esc(r.text)+'</span>'+((typeof gvGoalLine===\"function\")?gvGoalLine(kid,sk):''):''; }   // 🎯 GRIDGOAL: the goal, on its own small line under \"ends\"\n", "+esc(r.text)+'</span>':''; }\n");
  if (/GRIDGOAL|gvGoalLine|gvGoalInfo|_ggCache/.test(s)) throw new Error("grid_goal_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-16" };

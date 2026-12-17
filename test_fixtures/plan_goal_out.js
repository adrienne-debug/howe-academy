/*
 * test_fixtures/plan_goal_out.js — PLANGOAL (one goal date for the whole plan on the Curriculum page, sent to every subject,
 * and "a week longer is fine" for a subject that will run past it; Andrew's ask 2026-12-17) taken out of index.html, for the
 * control tests that compare this tree with the tree it grew from byte for byte. Three pieces: the block, its one call in
 * renderCurriculumView, and the key in the Excel re-upload's carry-forward list. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// PLANGOAL_START") < 0) return s;
  const a = s.indexOf("// PLANGOAL_START"), e = "// PLANGOAL_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("plan_goal_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  const sw = (x, y) => { if (s.indexOf(x) < 0) throw new Error("plan_goal_out: a changed line was not found: " + x.slice(0, 50)); s = s.split(x).join(y); };
  sw("  try{ if(typeof pgHTML===\"function\") el.innerHTML+=pgHTML((typeof gvKid!==\"undefined\"&&gvKid)||currViewKid); }catch(e){ console.error(\"[HA] plan goal\",e); }   // 🎯 PLANGOAL: one goal date for the whole plan, and the subjects that will run past it\n", "");
  sw("\"lanes\",\"planGoal\"].forEach(k=>{ if(currData[k]!==undefined&&curriculum[k]===undefined) curriculum[k]=currData[k]; }); }   // 🎯 PLANGOAL: the plan's goal date rides forward too\n", "\"lanes\"].forEach(k=>{ if(currData[k]!==undefined&&curriculum[k]===undefined) curriculum[k]=currData[k]; }); }\n");
  if (/PLANGOAL|pgHTML|pgSend|planGoal/.test(s)) throw new Error("plan_goal_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-17" };

/*
 * test_fixtures/stay_on_track_out.js — STAYONTRACK (a goal date on a subject, the 🎯 Stay on track card on Mom's Day and its
 * ways back; Andrew's ask 2026-12-15) taken out of index.html, for the control tests that compare this tree with the tree it
 * grew from byte for byte. Seven pieces: the block, sucSet's three STAYSUN lines (round 2), the Mom's Day line, the subject card line, the Add steps' two lines, the
 * line in afSaved, and the goalDate key in afPace. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// STAYONTRACK_START") < 0) return s;
  s = require("./plan_goal_out.js").out(s);     // PLANGOAL (2026-12-17) reads this block's goal leaf from its own block under it: it comes out first (a no-op once it is out)
  s = require("./finish_goal_out.js").out(s);   // FINISHGOAL (2026-12-16) changed lines this fixture looks for: it comes out first (a no-op once it is out)
  const a = s.indexOf("// STAYONTRACK_START"), e = "// STAYONTRACK_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("stay_on_track_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  s = s.replace(/^  try\{ if\(typeof stayHomeHTML==="function"\) h\+=stayHomeHTML\(\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  s = s.replace(/^  if\(typeof stayCardHTML==="function"\) h\+=stayCardHTML\(K,SK\);[^\n]*\n/m, "");
  s = s.replace(/^        h\+=L\("\\u\{1F3AF\} Goal date [^\n]*\n        h\+=H\('It never changes the schedule\. [^\n]*\n/m, "");
  s = s.replace(/^  try\{ if\(\(afPace\|\|\{\}\)\.goalDate&&typeof staySetGoal==="function"\) staySetGoal\(kid,key,afPace\.goalDate\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  s = s.replace('afPace={pages:false,targetDate:"",goalDate:"",startDate:"",', 'afPace={pages:false,targetDate:"",startDate:"",');
  // STAYSUN (round 2, Sunday school): sucSet's three tagged lines go back to the two lines they grew from
  s = s.replace(/^  const _sm=\(typeof staySunMarks==="function"[^\n]*\/\/ 🎯 STAYSUN[^\n]*\n/m, "");
  s = s.replace(/\+"\|"\+JSON\.stringify\(_sm\);   \/\/ 🎯 STAYSUN[^\n]*\n/, ";\n");
  s = s.replace(/^  const _bh=coming\?(sucBehind\([^\n]*\)):null;\n  if\(_bh\) [^\n]*\/\/ 🎯 STAYSUN[^\n]*\n  const set=sucPick\(tasks,sucOn,coming,_bh\);\n/m, "  const set=sucPick(tasks,sucOn,coming,coming?$1:null);\n");
  if (/STAYONTRACK|STAYSUN|staySunMarks|stayHomeHTML|stayCardHTML|staySetGoal|goalDate/.test(s)) throw new Error("stay_on_track_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-15b" };   // "b": taken out before the same day's GRIDENDLIVE (this block sits right under it)

/*
 * test_fixtures/dad_todo_out.js — DADTODO (📝 only his laundry to-dos on Dad's Day, 2026-12-26) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without DADTODO is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/dad_todo_out.js").out(indexSrc)
 */
"use strict";
const S = "// DADTODO_START", E = "// DADTODO_END\n";
const SWAPS = [
  ["  try{ if(typeof mdCardLaundry===\"function\"){ const mc=mdCardLaundry(true,true,true,who); if(mc) h+=h?'<div style=\"margin-top:8px;border-top:1px dashed var(--border)\">'+mc+'</div>':mc; } }catch(e){}   // LAUNDRY_MYDAY3: then 🫧 Machines now, with Household's stage buttons (jump)\n", "  try{ if(typeof mdCardLaundry===\"function\"){ const mc=mdCardLaundry(true,true,true); if(mc) h+=h?'<div style=\"margin-top:8px;border-top:1px dashed var(--border)\">'+mc+'</div>':mc; } }catch(e){}   // LAUNDRY_MYDAY3: then 🫧 Machines now, with Household's stage buttons (jump)\n"],
  ["function llTdListHTML(who){ if(typeof laundryLine===\"undefined\"||!laundryLine||!Object.keys(laundryLine).length) return \"\";   /* no line set up → nothing */ const t=llToday(), ids=llTdListIds(t).filter(function(id){ return who!==\"dad\"||llTdHis(id); });\n", "function llTdListHTML(){ if(typeof laundryLine===\"undefined\"||!laundryLine||!Object.keys(laundryLine).length) return \"\";   /* no line set up → nothing */ const t=llToday(), ids=llTdListIds(t);\n"],
  ["function mdCardLaundry(noAdd,bare,jump,who){   // 🧺 LAUNDRYADD: noAdd = Mom's Day, where \"Start a load\" sits under the to-do box · LL_MYDAY: bare = inside 🏡 My day (no card chrome) · LAUNDRY_STAGEROW: jump = Household ▸ Laundry's stage buttons\n", "function mdCardLaundry(noAdd,bare,jump){   // 🧺 LAUNDRYADD: noAdd = Mom's Day, where \"Start a load\" sits under the to-do box · LL_MYDAY: bare = inside 🏡 My day (no card chrome) · LAUNDRY_STAGEROW: jump = Household ▸ Laundry's stage buttons\n"],
  ["    const td=(typeof llTdListHTML===\"function\")?llTdListHTML(who):'';   // 📝 LLTODO_LIST: the laundry to-do checklist (who = \"dad\": his own page, only his)\n", "    const td=(typeof llTdListHTML===\"function\")?llTdListHTML():'';   // 📝 LLTODO_LIST: the laundry to-do checklist\n"]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("dad_todo_out: the DADTODO block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_todo_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-28zz" };

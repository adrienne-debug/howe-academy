/*
 * test_fixtures/kit_clear_day_out.js — 🍽 KITCLEARDAY (clearing a dinner keeps the day, 2026-12-27) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "  if(!v.trim()&&typeof kitWkClear===\"function\") return kitWkClear(iso);   // KITCLEARDAY: an emptied dinner takes only the dinner\n",
  ""
 ],
 [
  "// KITCLEARDAY_START — taking a dinner off never takes the day with it (meals walk 2026-12-27; her yes the same day: \"go ahead and\n//   start those builds\"). Her rule 2026-10-23 was already \"✕ Clear takes only the dinner — breakfast, lunch and snack stay\", but only\n//   the dinner picker followed it. Three other taps still removed the whole kitchen/plan/{iso} node, lunch notes and all:\n//   ✕ Clear on the Menu page's week list, \"✎ Type it\" left blank there, and removing a recipe (every day that had it for dinner).\n//   Now each one is a targeted update of the dinner's own keys. kitAssign(iso,null) itself is unchanged.\nfunction kitWkClear(iso){   // the week list's ✕ Clear: the dinner picker's own clear (grocery follow-up included), row closed\n  if(!kitEatGate()) return;\n  kitPickIso=null;\n  grSyncDinClear(iso);\n}\n// Pure: what to write on a day whose dinner recipe is being removed. The dinner's rotation stamp goes with it, as it did when\n// the whole day went, so a running rotation may fill that dinner again.\nconst KIT_DEL_DIN=[\"mid\",\"sides\",\"sideList\",\"eaten\",\"skipped\",\"rate\"];   // the dinner and what was said about it; never b / l / s\nfunction kitDelDinUp(rec){ const up={}; KIT_DEL_DIN.forEach(k=>{ up[k]=null; }); if(rec&&rec.fromRot&&rec.fromRot.d) up[\"fromRot/d\"]=null; return up; }\nfunction kitDelDinOff(iso){\n  const cur=Object.assign({},kitPlan[iso]), up=kitDelDinUp(cur);\n  KIT_DEL_DIN.forEach(k=>{ delete cur[k]; });\n  if(cur.fromRot){ cur.fromRot=Object.assign({},cur.fromRot); delete cur.fromRot.d; if(!Object.keys(cur.fromRot).length) delete cur.fromRot; }\n  if(Object.keys(cur).length) kitPlan[iso]=cur; else delete kitPlan[iso];\n  if(typeof db!=='undefined'&&db&&!(typeof _dryRun===\"function\"&&_dryRun())) db.ref('kitchen/plan/'+iso).update(up);\n}\n// KITCLEARDAY_END\n",
  ""
 ],
 [
  "      kitDelDinOff(iso);   // KITCLEARDAY: the dinner only — that day's breakfast, lunch and snack stay\n",
  "      delete kitPlan[iso];\n      if(typeof db!=='undefined'&&db) db.ref('kitchen/plan/'+iso).remove();\n"
 ],
 [
  "//      dinner back at the next load). The Menu page's week-list ✕ Clear comes here too since KITCLEARDAY (2026-12-27).\n",
  "//      dinner back at the next load). The Meals page week-list ✕ Clear (kitAssign(iso,null)) is unchanged.\n"
 ],
 [
  "      if(pl&&!_cm) h+='<span onclick=\"kitWkClear(\\''+iso+'\\')\" style=\"cursor:pointer;font-size:12px;font-weight:800;padding:4px 11px;border-radius:12px;border:1.5px solid #fca5a5;color:#b91c1c;background:#fff\">✕ Clear</span>';\n",
  "      if(pl&&!_cm) h+='<span onclick=\"kitAssign(\\''+iso+'\\',null)\" style=\"cursor:pointer;font-size:12px;font-weight:800;padding:4px 11px;border-radius:12px;border:1.5px solid #fca5a5;color:#b91c1c;background:#fff\">✕ Clear</span>';\n"
 ]
];
function out(s) {
  if (s.indexOf("// KITCLEARDAY_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("kit_clear_day_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2026-12-27" };

/*
 * test_fixtures/nb_calstage_out.js — NB_CALSTAGE_WIRE (the notebooks' calendar pages follow the Calendar Path stage, 2026-12-20)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Each change is [the text now, the text
 * before], put back from the bottom up. A tree without NB_CALSTAGE_WIRE_START is returned as it is; a change that is no longer
 * found throws (rebuild this file from the diff of the NB_CALSTAGE_WIRE lines).
 *   require("./test_fixtures/nb_calstage_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [
[
"// NB_SHAPESTAGE_WIRE_END\n// NB_CALSTAGE_WIRE_START — 📅 the notebooks' calendar pages follow the kid's real stage on the Calendar Path (Andrew 2026-12-18:\n// \"Everything that he's learning in his notebook should be tied to a unit, and the unit should be on … everything should be\n// intertwined\"; \"With those fixes, could you get all of them started and fixed, please?\"). Hands notebooks.js NB_CALSTAGE\n// ctx.calendarPath = {stage,label} for a kid who is on the path (joined on the unit), else null — and then every page prints as\n// before. Read only: writes nothing, ever; nothing runs on load. More: NOTES_notebook_hub_blocks.md § NB_CALSTAGE.\nfunction nbCalStageCtx(kid){\n  try{\n    const us=(typeof unitStudies!==\"undefined\"&&unitStudies)||{};\n    for(const id in us){ const u=us[id]; if(!u||!(u.id===\"calendar_path\"||u.starter===\"calendar_path\")||!(u.enrolled&&u.enrolled[kid])) continue;\n      const n=Number(((u.kidStage||{})[kid]||{}).stage)||1, sd=(Array.isArray(u.stages)?u.stages:[]).find(s=>s&&Number(s.n)===n)||{};\n      return {stage:n,label:String(sd.label||\"\")}; }\n  }catch(e){}\n  return null;\n}\n// NB_CALSTAGE_WIRE_END\n",
"// NB_SHAPESTAGE_WIRE_END\n"
],
[
"mathPlay:((typeof nbMathPlayCtx===\"function\")?nbMathPlayCtx(kid):null), calendarPath:((typeof nbCalStageCtx===\"function\")?nbCalStageCtx(kid):null)",
"mathPlay:((typeof nbMathPlayCtx===\"function\")?nbMathPlayCtx(kid):null)"
]
];
function out(s) {
  if (s.indexOf("// NB_CALSTAGE_WIRE_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("nb_calstage_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-20" };

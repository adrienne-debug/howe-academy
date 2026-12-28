/*
 * test_fixtures/meal_planner_out.js — 📅 MEALPLANNER and KITAVOID (plan weeks of dinners, foods to leave out, 2026-12-28) taken out of
 * index.html, for the control tests (control chain). A tree without them is returned as it is; a change no longer found once throws.
 */
"use strict";
const LINES = [
  "    if(typeof kitAvoidOut===\"function\"&&kitAvoidOut(m)) return;   // KITAVOID: never a food someone can't have\n",
  "  if(typeof mplBtnHTML===\"function\") h+=mplBtnHTML();   // MEALPLANNER: 📅 Plan weeks of dinners\n"
];
const NO = [   // NOMEAL: pieces put into older lines, each found once
  "if(typeof kitNoMeal===\"function\"&&kitNoMeal(iso,slot)) return kitNoMealLbl(iso,slot,true); ",
  "if(typeof kitNoMeal===\"function\"&&kitNoMeal(iso,slot)) return kitNoMealLbl(iso,slot,false); ",
  "  if(typeof kitNoMeal===\"function\"&&kitNoMeal(iso,slot)) return '<button class=\"act\" style=\"background:#0f766e;color:#fff\" onclick=\"kitNoMealOff(\\''+iso+'\\',\\''+slot+'\\')\">No meal needed ✓</button>';   // NOMEAL\n",
  "(typeof kitNoMeal===\"function\"&&kitNoMeal(iso,'d'))?kitNoMealTxt('d'):",
  "(typeof kitNoMeal===\"function\"&&kitNoMeal(iso,'d'))?'<span style=\"font-size:11px;font-weight:800;background:rgba(255,255,255,0.25);border-radius:8px;padding:3px 10px\">No meal needed</span>':",
  "(typeof kitNoMeal===\"function\"&&kitNoMeal(iso,slot))?'no meal needed — skipped over':",
  "      else if(din.st===\"out\"&&typeof kitNoMeal===\"function\"&&kitNoMeal(iso,'d')) h+='';   // NOMEAL: the line above already says it\n",
  "(typeof kitNoMeal===\"function\"&&kitNoMeal(iso,'d'))?'':"
];
const BIT = " if(opt&&opt.effort) body.output_config={effort:opt.effort};";
function out(s) {
  if (s.indexOf("// KITAVOID_START") < 0) return s;
  const cut = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < i) throw new Error("meal_planner_out: " + a); s = s.slice(0, i) + s.slice(j + b.length); };
  cut("// KITAVOID_START", "// KITAVOID_END\n\n"); cut("// MEALPLANNER_START", "// MEALPLANNER_END\n\n");
  if (s.indexOf("// NOMEAL_START") >= 0) { cut("// NOMEAL_START", "// NOMEAL_END\n\n"); NO.forEach(l => { const at = s.indexOf(l); if (at < 0) throw new Error("meal_planner_out: " + l.slice(0, 50)); s = s.slice(0, at) + s.slice(at + l.length); }); }
  LINES.concat(BIT).forEach((l, i) => { const at = s.indexOf(l); if (at < 0 || s.indexOf(l, at + 1) >= 0) throw new Error("meal_planner_out: piece " + i + " not found once"); s = s.slice(0, at) + s.slice(at + l.length); });
  return s;
}
module.exports = { out, controlChain: "2026-12-28z" };

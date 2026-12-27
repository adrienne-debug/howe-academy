/*
 * test_fixtures/dad_loads_out.js — DADLOADS (🧺 his loads on Dad's schedule card and the wall console, 2026-12-26) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without DADLOADS is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/dad_loads_out.js").out(indexSrc)
 */
"use strict";
const S = "// DADLOADS_START", E = "// DADLOADS_END\n";
const SWAPS = [
  ["      if(typeof dadWallUp===\"function\"&&dadWallUp()) renderAllSoon();   // DADLOADS\n", ""],
  ["    db.ref(\"laundryLine\").on(\"value\",s=>{ if(typeof laundryLineOnValue===\"function\") laundryLineOnValue(s.val()); if(tab===\"moms-plan\"&&mpSubView===\"house\"){ const el=document.getElementById(\"content\"); if(el) renderMomsPlan(el); }/*LMGR*/ else if(typeof lmOn===\"function\"&&lmOn()&&typeof lmPaint===\"function\") lmPaint();/*LMGR_*/ if(typeof dadWallUp===\"function\"&&dadWallUp()) renderAllSoon();/*DADLOADS*/ });   // 🧺 LAUNDRYLINE\n", "    db.ref(\"laundryLine\").on(\"value\",s=>{ if(typeof laundryLineOnValue===\"function\") laundryLineOnValue(s.val()); if(tab===\"moms-plan\"&&mpSubView===\"house\"){ const el=document.getElementById(\"content\"); if(el) renderMomsPlan(el); }/*LMGR*/ else if(typeof lmOn===\"function\"&&lmOn()&&typeof lmPaint===\"function\") lmPaint();/*LMGR_*/ });   // 🧺 LAUNDRYLINE\n"],
  ["    ? {all:dcAll, doneOn:dcDoneOn, toggle:dcToggle, ...(typeof dadLaneLoads===\"function\"?dadLaneLoads():null), title:\"\\uD83D\\uDC68 Dad's chores\", color:\"#2C5F8A\"}\n", "    ? {all:dcAll, doneOn:dcDoneOn, toggle:dcToggle, title:\"\\uD83D\\uDC68 Dad's chores\", color:\"#2C5F8A\"}\n"],
  ["    const l=laundryData[id]; if(!l||!(l.by===\"dad\"||(typeof dadLoadHis===\"function\"&&dadLoadHis(l)))) return;   // DADLOADS: his on the laundry line too, whoever started it\n    if(l.stage===\"wetbasket\"&&typeof dadWetRow===\"function\"){ place(_lbMin(l.ts||0),0,dadWetRow(id,l)); return; }   // DADLOADS\n", "    const l=laundryData[id]; if(!l||l.by!==\"dad\") return;\n"],
  ["  try{ if(typeof dadLineItems===\"function\") dadLineItems().forEach(function(x){ out.push(x); }); }catch(e){}   // DADLOADS: his loads to start, and the ones put away\n", ""]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("dad_loads_out: the DADLOADS block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_loads_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-29b" };

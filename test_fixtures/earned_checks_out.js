/*
 * test_fixtures/earned_checks_out.js — EARNCHECK (🌅 morning checks a child earns their way out of, 2026-12-26) taken out of this tree,
 * for a test that rebuilds "the app before" from the tree itself: the one block, then each change outside it as [the text now, the text
 * before], put back from the bottom up. A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/earned_checks_out.js").out(indexSrc)
 */
"use strict";
const A = "// EARNCHECK_START", B = "// EARNCHECK_END\n";
const INDEX = [
  ["||(typeof mcHold===\"function\"&&mcHold(kid,\"step\",i))",
   ""],
  [", _mcW=allDone&&typeof mcWaits===\"function\"&&day===_todayDay&&mcWaits(kid);   // 🌅 EARNCHECK: ticked, and waiting for Mom's or Dad's OK\n  let h=(typeof mcKidHTML===\"function\"?mcKidHTML(kid):\"\")+'<div class=\"sl-check-row'+(allDone&&!_mcW?\" done\":\"\")+'\" onclick=\"toggleMrOpen(\\''+kid+'\\')\" style=\"cursor:pointer\">'+\n    '<div class=\"sl-checkbox'+(allDone&&!_mcW?\" done\":\"\")+'\">'+(_mcW?\"⏳\":",
   ";\n  let h='<div class=\"sl-check-row'+(allDone?\" done\":\"\")+'\" onclick=\"toggleMrOpen(\\''+kid+'\\')\" style=\"cursor:pointer\">'+\n    '<div class=\"sl-checkbox'+(allDone?\" done\":\"\")+'\">'+("],
  ["_mcW?'Ticked. Waiting for '+mcParents():",
   ""],
  ["||(typeof mcHold===\"function\"&&mcHold(kid,\"am\",id))",
   ""],
  ["    db.ref(\"morningChecks\").on(\"value\",s=>{ mcOnValue(s.val()||{}); if(mcOn()) renderAllSoon(); });   // 🌅 EARNCHECK\n    db.ref(\"settings/morningChecks\").on(\"value\",s=>{ const _w=mcOn(); mcSetOnValue(s.val()); if(_w||mcOn()) renderAllSoon(); });   // 🌅 EARNCHECK\n",
   ""],
  ["  if(typeof mcGate===\"function\"&&(kidFilter===\"all\"||kidFilter===\"mom\"?SL_KIDS.some(k=>mcGate(k,viewDay)):mcGate(kidFilter,viewDay))) return false;   // 🌅 EARNCHECK: a ticked list waiting for Mom's or Dad's OK\n",
   ""],
  ["_mcW=cur===\"morning\"&&typeof mcWaits===\"function\"&&mcWaits(k);   // 🌅 EARNCHECK\n  const kdOn=!_mcW&&",
   "kdOn="],
  ["(_mcW?' ticked. Go get '+mcParents():' done')+'",
   "' done"],
  ["{ rec.held=true; if(typeof hold===\"string\") rec.mc=hold; }   // 🌅 EARNCHECK: held for a morning OK, and which morning",
   " rec.held=true;"],
  ["    : (typeof mcGate===\"function\"&&mcGate(kid,day))?\"All ticked. School opens when \"+mcParents()+\" checks your list.\"   // 🌅 EARNCHECK\n",
   ""],
  ["(typeof mcGate===\"function\"&&mcGate(k,dn))?\"All ticked. School opens when \"+mcParents()+\" checks your list.\":\"Finish your Morning list to open your school day.\";   // 🌅 EARNCHECK",
   "\"Finish your Morning list to open your school day.\";"],
  ["  let _ck={n:0,html:''}; try{ if(typeof mcNowHTML===\"function\") _ck=mcNowHTML(); }catch(e){} if(_ck.html) h+=sub('Morning checks')+_ck.html;   // 🌅 EARNCHECK: the same boxes as Mom's 🔴 Now\n",
   ""],
  ["need.length||fresh||(!late&&!_ck.n)) h+=sub('Needs you'",
   "need.length||fresh||!late) h+=sub('Needs you'"],
  ["(!need.length&&!late&&!_ck.n) h+='<div style=\"fo",
   "(!need.length&&!late) h+='<div style=\"fo"],
  ["||(slot===\"morning\"&&typeof mcHold===\"function\"&&mcHold(kid,\"step\",i))",
   ""],
  ["_mcRedo!==\"undefined\"&&_mcRedo) return null; /* 🌅 EARNCHECK: an Undo puts the kid's own tick back */ if(typeof ",
   ""],
  [" if(slot===\"morning\"&&typeof mcKidOn===\"function\"&&mcKidOn(kid)) return;   // 🌅 EARNCHECK: these mornings have their own checks",
   ""],
  ["if(slot===\"morning\"&&typeof mcWaits===\"function\"&&day===_todayDay&&mcWaits(k2)) return {done:false,wait:true,ts:\"\"};   /* 🌅 EARNCHECK */ ",
   ""],
  ["s.wait?'Ticked, waiting for a check':'Not checked')+'\">'+( s.done?\"✓\":s.wait?\"⏳",
   "'Not checked')+'\">'+( s.done?\"✓"],
  ["  if(bank&&(dadCtl===undefined||(typeof _kioskD===\"function\"&&_kioskD()))&&typeof mcCardHTML===\"function\") h+=mcCardHTML();   // 🌅 EARNCHECK: both parents' pages\n",
   ""],
  ["  try{ if(typeof mcOn===\"function\"&&mcOn()) kids.forEach(k=>{ if(mcWaits(k)) add(\"need\",\"mc_\"+k+\"_\"+_todayStr(),nm(k)+\"’s morning list is ready to check\",\"hb-now\"); }); }catch(e){}   // 🌅 EARNCHECK: a child is waiting on the OK\n",
   ""],
  ["  try{ if(typeof mcNowHTML===\"function\"){ const _ck=mcNowHTML(); nowN+=_ck.n; h+=_ck.html; } }catch(e){}   // 🌅 EARNCHECK: a child's morning list is ready to look at\n",
   ""],
  ["||(slot===\"morning\"&&typeof mcHold===\"function\"&&mcHold(kid))",
   ""],
  ["||(typeof mcWaits===\"function\"&&mcWaits(kid)&&mcHold(kid))",
   ""]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("earned_checks_out: the EARNCHECK block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  for (let i = INDEX.length - 1; i >= 0; i--) {
    if (s.split(INDEX[i][0]).length !== 2) throw new Error("earned_checks_out: change " + i + " not found once: " + INDEX[i][0].slice(0, 80));
    s = s.split(INDEX[i][0]).join(INDEX[i][1]);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-28w" };

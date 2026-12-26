/*
 * test_fixtures/dad_open_out.js — DADOPEN (📋 everything still open today on Dad's My day, 2026-12-26) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without DADOPEN is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/dad_open_out.js").out(indexSrc)
 */
"use strict";
const S = "// DADOPEN_START", E = "// DADOPEN_END\n";
const SWAPS = [
  ["  const _dadT=P.dad&&typeof dadOpenHTML===\"function\", _dadR=_dadT?dadOpenRows(P,iso,today):null, slotNow=_dadT?dadSlotPick:mpSlotNow();   // 📋 DADOPEN: his opens on everything today\n", "  const slotNow=mpSlotNow();\n"],
  ["  if(_dadT) h+=dadOpenChipHTML(_dadR);   // 📋 DADOPEN\n", ""],
  ["    h+='<span onclick=\"'+(_dadT?'dadSlotSet':'mpSetSlot')+'(\\''+sl+'\\')\" style=\"cursor:pointer;flex:1;text-align:center;padding:5px 6px;border-radius:10px;border:1.5px solid '+(on?'#2B7A78':'var(--border)')+';background:'+(on?'#e6f4f3':'#fff')+';font-size:11px;font-weight:'+(on?'800':'600')+';color:'+(on?'#2B7A78':'#6b7280')+'\">'+S.ic+' '+S.nm\n", "    h+='<span onclick=\"mpSetSlot(\\''+sl+'\\')\" style=\"cursor:pointer;flex:1;text-align:center;padding:5px 6px;border-radius:10px;border:1.5px solid '+(on?'#2B7A78':'var(--border)')+';background:'+(on?'#e6f4f3':'#fff')+';font-size:11px;font-weight:'+(on?'800':'600')+';color:'+(on?'#2B7A78':'#6b7280')+'\">'+S.ic+' '+S.nm\n"],
  ["  if(_dadT&&!slotNow) h+=dadOpenHTML(_dadR); else   // 📋 DADOPEN\n", ""],
  ["  if(!(_dadT&&!slotNow)) h+=_lrc.map(r=>llParentRowHTML(r,P.dad?\"dad\":\"mom\")).join('');\n", "  h+=_lrc.map(r=>llParentRowHTML(r,P.dad?\"dad\":\"mom\")).join('');\n"]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("dad_open_out: the DADOPEN block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_open_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26e" };

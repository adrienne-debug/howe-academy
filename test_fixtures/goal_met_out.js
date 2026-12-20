/*
 * test_fixtures/goal_met_out.js — GOALMET (a subject that finishes by its goal reads as on track: no "to make up" on the Grid's
 * "ends" line, no "behind by" chip, left out of the Kids today chip; Andrew's ask 2026-12-17) taken out of index.html, for the
 * control tests that compare this tree with the tree it grew from byte for byte. Five pieces: the block, the line in mvKidChip,
 * the two lines in gvEndInfo, the class in gvEndLine and the call after the Grid is drawn. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// GOALMET_START") < 0) return s;
  const a = s.indexOf("// GOALMET_START"), e = "// GOALMET_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("goal_met_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  const sw = (x, y) => { if (s.indexOf(x) < 0) throw new Error("goal_met_out: a changed line was not found: " + x.slice(0, 50)); s = s.split(x).join(y); };
  sw("  if(typeof gmKidStatus===\"function\") ps=gmKidStatus(kid,ps);   // ✅ GOALMET: a subject that finishes by its goal is not listed\n", "");
  sw("      const _met=(typeof gmMet===\"function\")&&gmMet(kid,sk);   // ✅ GOALMET: it finishes by its goal — the plain line\n      if(behind>0&&!_met){ const _was=", "      if(behind>0){ const _was=");
  sw("      if(_met&&behind>0) r.met=true;   // ✅ GOALMET\n", "");
  sw("'<span class=\"gv-end'+(r.met?' gv-met\" data-sk=\"'+esc(sk):'')+'\" style=\"color:'+r.color+'\">'", "'<span class=\"gv-end\" style=\"color:'+r.color+'\">'");
  sw("  try{ if(typeof gmTidyGrid===\"function\"&&typeof Promise!==\"undefined\") Promise.resolve().then(function(){ gmTidyGrid(el); }); }catch(e){}   // \u2705 GOALMET: right after the Grid below is drawn (before the screen paints), no \"behind by\" chip on a subject that finishes by its goal\n", "");
  if (/GOALMET|gmMet|gmKidStatus|gmTidyGrid|gv-met/.test(s)) throw new Error("goal_met_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-17b" };

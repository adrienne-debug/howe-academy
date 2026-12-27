/*
 * test_fixtures/dad_from_out.js — DADFROM ("from Monday" on a job Dad missed, 2026-12-26) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without DADFROM is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/dad_from_out.js").out(indexSrc)
 */
"use strict";
const S = "// DADFROM_START", E = "// DADFROM_END\n";
const SWAPS = [
  ["    +((P&&P.dad&&!done&&typeof dadFromHTML===\"function\")?dadFromHTML(c,iso):'')   // DADFROM: \"from Monday\"\n", ""],
  ["  return {all:function(){ const out=(typeof dadFromAll===\"function\")?dadFromAll(dcAll()):dcAll()/*DADFROM*/, R=get(); Object.keys(R).forEach(function(k,i){ out[k]={label:R[k].emoji+\" \"+R[k].label,slot:R[k].slot,cad:\"daily\",ts:9e15+i}; }); return out; },\n", "  return {all:function(){ const out=dcAll(), R=get(); Object.keys(R).forEach(function(k,i){ out[k]={label:R[k].emoji+\" \"+R[k].label,slot:R[k].slot,cad:\"daily\",ts:9e15+i}; }); return out; },\n"],
  ["      out.push({m:sl?DAD_SLOT_MIN[sl]:null,o:sl?0:3,kind:\"chore\",id:id,html:_ddSchedBox(done,\"dcToggle('\"+_lbQ(id)+\"')\",esc(c.label||\"\"),(sl?(MC_SLOTS[sl].ic+' '+MC_SLOTS[sl].nm):'🧹 Any time')+((!done&&typeof dadFrom===\"function\"&&dadFrom(c,iso))?' · <b style=\"color:#b45309\">'+dadFrom(c,iso)+'</b>':''))}); }); }catch(e){}   // DADFROM\n", "      out.push({m:sl?DAD_SLOT_MIN[sl]:null,o:sl?0:3,kind:\"chore\",id:id,html:_ddSchedBox(done,\"dcToggle('\"+_lbQ(id)+\"')\",esc(c.label||\"\"),sl?(MC_SLOTS[sl].ic+' '+MC_SLOTS[sl].nm):'🧹 Any time')}); }); }catch(e){}\n"]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("dad_from_out: the DADFROM block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_from_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-29c" };

/*
 * test_fixtures/dad_off_out.js — DADOFF (👨 Not today on Dad's chores, 2026-12-28) taken out of index.html, for the control
 * tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js). The marked block is cut whole;
 * the lines it changed outside the block go back to what they were. A tree without DADOFF is returned as it is; anything not
 * found exactly once throws.
 *   require("./test_fixtures/dad_off_out.js").out(indexSrc)
 */
"use strict";
const S = "// DADOFF_START", E = "// DADOFF_END\n";
const SWAPS = [
  ["  try{ const list=(typeof dadList===\"function\"?dadList():dcAll())/*DADOFF*/, left=ddDueToday(dn).filter(function(id){ return !dcDoneOn(iso,id); }).map(function(id){ return list[id].label||\"\"; })\n", "  try{ const list=dcAll(), left=ddDueToday(dn).filter(function(id){ return !dcDoneOn(iso,id); }).map(function(id){ return list[id].label||\"\"; })\n"],
  ["  if(!dcAll()[id]&&!(typeof dadList===\"function\"&&dadList()[id])) return;   // DADOFF: a job back on the day he picked\n", "  if(!dcAll()[id]) return;\n"],
  ["  try{ if(typeof dadOffTick===\"function\") dadOffTick(id,on); }catch(e){}   // DADOFF\n", ""],
  ["  const list=(typeof dadList===\"function\"?dadList():dcAll());   // DADOFF\n", "  const list=dcAll();\n"],
  ["  const done=(P?P.doneOn:mcDoneOn)(iso,id), _off=(P&&P.dad&&!done&&typeof dadOffBtn===\"function\")?dadOffBtn(id,c,iso):null/*DADOFF*/, cad=((c.hd&&typeof hhJobs===\"function\"&&hhJobs()[c.hd])?(hhJobs()[c.hd].cad||\"daily\"):(/*GSKIP*/c.sk||/*GSKIP_*/c.cad||\"daily\")), tg=P?P.tog:'mcToggle';   // 🚪 PLANDAYS: a plan row (hd) shows the chore's own days, not the wk:<today> that makes it due\n", "  const done=(P?P.doneOn:mcDoneOn)(iso,id), cad=((c.hd&&typeof hhJobs===\"function\"&&hhJobs()[c.hd])?(hhJobs()[c.hd].cad||\"daily\"):(/*GSKIP*/c.sk||/*GSKIP_*/c.cad||\"daily\")), tg=P?P.tog:'mcToggle';   // 🚪 PLANDAYS: a plan row (hd) shows the chore's own days, not the wk:<today> that makes it due\n"],
  ["    +(cad!==\"daily\"&&!(_off&&_off.tight)?'<span style=\"font-size:9.5px;font-weight:700;color:#9ca3af;white-space:nowrap\">'+((typeof pcCadTxt===\"function\"&&pcCadTxt(c.hd||c._hh))||cadLabel(cad))+'</span>':'')   // PETCARE: \"Every 6 weeks\", not \"Weekly\"\n    +(typeof hcGoBtn===\"function\"?hcGoBtn(id,P&&P.dad?\"dad\":\"mom\",c):'')/*DONEON*/+(typeof doneOnMyBtn===\"function\"?doneOnMyBtn(id,P&&P.dad?\"dad\":\"mom\",c,done):'')/*DONEON_*//*CREMOVE*/+/*GSKIP*/((_crm&&!_off&&typeof gskBtn===\"function\")?'<span style=\"display:flex;gap:9px;margin-left:auto\">'+gskBtn(P&&P.dad?\"dad\":\"mom\",id):'')+/*GSKIP_*/(_off&&_crm?'<span style=\"display:flex;align-items:center;gap:9px;margin-left:auto\">':'')+_crm+(_off?_off.btn:'')/*GSKIP*/+((_crm&&!_off&&typeof gskBtn===\"function\")?'</span>':'')/*GSKIP_*//*CREMOVE_*/   // HCGO: ✎ → the chore card (Mom only)\n    +(_off?(_crm?'</span>':'')+'</div>'+_off.ask:'</div>');   // DADOFF: \"Not today\" and its choices (GROWNSKIP's skip is one of them)\n", "    +(cad!==\"daily\"?'<span style=\"font-size:9.5px;font-weight:700;color:#9ca3af;white-space:nowrap\">'+((typeof pcCadTxt===\"function\"&&pcCadTxt(c.hd||c._hh))||cadLabel(cad))+'</span>':'')   // PETCARE: \"Every 6 weeks\", not \"Weekly\"\n    +(typeof hcGoBtn===\"function\"?hcGoBtn(id,P&&P.dad?\"dad\":\"mom\",c):'')/*DONEON*/+(typeof doneOnMyBtn===\"function\"?doneOnMyBtn(id,P&&P.dad?\"dad\":\"mom\",c,done):'')/*DONEON_*//*CREMOVE*/+/*GSKIP*/((_crm&&typeof gskBtn===\"function\")?'<span style=\"display:flex;gap:9px;margin-left:auto\">'+gskBtn(P&&P.dad?\"dad\":\"mom\",id):'')+/*GSKIP_*/_crm/*GSKIP*/+((_crm&&typeof gskBtn===\"function\")?'</span>':'')/*GSKIP_*//*CREMOVE_*/   // HCGO: ✎ → the chore card (Mom only)\n    +'</div>';\n"],
  ["  if(who===\"dad\") return { dad:true, list:(typeof dadList===\"function\"?dadList():dcAll())/*DADOFF*/, doneOn:dcDoneOn, tog:'dcToggle', due:ddDueToday,\n", "  if(who===\"dad\") return { dad:true, list:dcAll(), doneOn:dcDoneOn, tog:'dcToggle', due:ddDueToday,\n"],
  ["  if(P.dad&&typeof dadOffListHTML===\"function\"){ try{ h+=dadOffListHTML(iso); }catch(e){} }   // DADOFF: what he put off, with Undo\n", ""],
  ["  try{ if(typeof dadOffAsks===\"function\") dadOffAsks().forEach(x=>add(\"remind\",\"dadoff_\"+x.key+\"_\"+x.at,\"Dad can’t do: \"+x.label)); }catch(e){}   // DADOFF\n", ""],
  ["  try{ if(typeof dadOffNowHTML===\"function\"){ const _do=dadOffNowHTML(); nowN+=_do.n; h+=_do.html; } }catch(e){}   // DADOFF: a job Dad says someone else has to do\n", ""],
  ["  const r=(c&&c.hd)?hdLive(iso):null, p=(c&&c.offFrom)?{since:c.offFrom}/*DADOFF*/:r&&r.plan&&r.plan[c.hd]; if(!p||p.k===\"daily\"||!/^\\d{4}-\\d{2}-\\d{2}$/.test(p.since||\"\")||!(p.since<iso)) return \"\";\n", "  const r=(c&&c.hd)?hdLive(iso):null, p=r&&r.plan&&r.plan[c.hd]; if(!p||p.k===\"daily\"||!/^\\d{4}-\\d{2}-\\d{2}$/.test(p.since||\"\")||!(p.since<iso)) return \"\";\n"],
  ["  return {all:function(){ const out=(typeof dadFromAll===\"function\")?dadFromAll((typeof dadList===\"function\"?dadList():dcAll())/*DADOFF*/):dcAll()/*DADFROM*/, R=get(); Object.keys(R).forEach(function(k,i){ out[k]={label:R[k].emoji+\" \"+R[k].label,slot:R[k].slot,cad:\"daily\",ts:9e15+i}; }); return out; },\n", "  return {all:function(){ const out=(typeof dadFromAll===\"function\")?dadFromAll(dcAll()):dcAll()/*DADFROM*/, R=get(); Object.keys(R).forEach(function(k,i){ out[k]={label:R[k].emoji+\" \"+R[k].label,slot:R[k].slot,cad:\"daily\",ts:9e15+i}; }); return out; },\n"],
  ["  try{ const iso=_todayStr(), list=(typeof dadList===\"function\"?dadList():dcAll());   // DADOFF\n", "  try{ const iso=_todayStr(), list=dcAll();\n"]
];
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("dad_off_out: the DADOFF block is not found once, whole");
  s = s.slice(0, a) + s.slice(b + E.length);
  SWAPS.forEach(function (w, i) { if (s.split(w[0]).length !== 2) throw new Error("dad_off_out: change " + i + " is not found once"); s = s.split(w[0]).join(w[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31a" };

/*
 * test_fixtures/pet_care_out.js: PETCARE (ready-made grooming, turns for pet jobs, "How?", pet minutes; 2026-12-28) taken out of a tree:
 * its blocks go, and every line it changed goes back ([new, old] pairs, each must be there exactly once).
 *   const PC=require("./test_fixtures/pet_care_out.js"); PC.out(indexHouseOrSitterSrc)
 */
"use strict";
const PAIRS = {
 "index": [
  [
   "(typeof pcHowOf===\"function\"?pcHowOf(st):'')+",
   ""
  ],
  [
   "(st.time?' <span class=\"cadtag\" style=\"color:#7c3aed;border-color:#ddd6fe\">\\u23f0 '+st.time+'</span>':'')+(typeof pcHowOf===\"function\"?pcHowOf(st):'');   // PETCARE: How?",
   "st.time?' <span class=\"cadtag\" style=\"color:#7c3aed;border-color:#ddd6fe\">\\u23f0 '+st.time+'</span>':'';"
  ],
  [
   "(typeof pcHowTag===\"function\"?pcHowTag(c.hd||c._hh):'')+",
   ""
  ],
  [
   "((typeof pcCadTxt===\"function\"&&pcCadTxt(c.hd||c._hh))||cadLabel(cad))+'</span>':'')   // PETCARE: \"Every 6 weeks\", not \"Weekly\"",
   "cadLabel(cad)+'</span>':'')"
  ],
  [
   ",[\"hh-add-how\",\"how\"]",
   ""
  ],
  [
   "  if(typeof pcAddTo===\"function\") pcAddTo(job);   // PETCARE: how to do it · takes turns\n",
   ""
  ],
  [
   "(everyN(j.cad||\"\")||V.period===\"done",
   "everyN(j.cad||\""
  ],
  [
   "  if(typeof pcRun===\"function\") pcRun();   // PETCARE: so is a pet job that starts taking turns\n",
   ""
  ],
  [
   "{ csRun(); if(typeof pcRun===\"function\") pcRun(); }",
   " csRun();"
  ]
 ],
 "house": [
  [
   "Add.how=\"\"; hhAdd.turns=false; hhRender(); }   // CHORESTART: each new chore starts today unless she says\nfunction hcClose(){ hcId=\"\"; hhGive=\"\"; /*ADDND*/hcAddN=0;/*ADDND_*/ delete hhAdd.start; delete hhAdd.how; delete hhAdd.turns; hhRender(); }\nfunction hcAddSave(){ /*ADDND*/const _n=hcAddNOn()?hcAddN:0;/*ADDND_*/ const id=(hhAdd.who===\"grab\"&&typeof hgAddSave===\"function\")?hgAddSave():hhAddSave(); if(id){ /*ADDND*/if(_n) hhEditSet(id,\"cad\",_n+\"d\"); hcAddN=0;/*ADDND_*/ if(hhAdd.turns&&typeof pcAddTurns===\"function\") pcAddTurns(id); hcId=\"\"; delete hhAdd.start; delete hhAdd.how; delete hhAdd.turns",
   "Render(); }   // CHORESTART: each new chore starts today unless she says\nfunction hcClose(){ hcId=\"\"; hhGive=\"\"; /*ADDND*/hcAddN=0;/*ADDND_*/ delete hhAdd.start; hhRender(); }\nfunction hcAddSave(){ /*ADDND*/const _n=hcAddNOn()?hcAddN:0;/*ADDND_*/ const id=(hhAdd.who===\"grab\"&&typeof hgAddSave===\"function\")?hgAddSave():hhAddSave(); if(id){ /*ADDND*/if(_n) hhEditSet(id,\"cad\",_n+\"d\"); hcAddN=0;/*ADDND_*/ hcId=\"\"; delete hhAdd.start"
  ],
  [
   "  if(typeof pcTagged===\"function\"&&pcTagged(j)&&!hcRm[\"pet|more\"]) h+='<div style=\"margin-top:8px;font-size:12px;font-weight:700;color:#A0622D\">'+pcTagTxt(j)+' <button onclick=\"hcFold(\\'pet|more\\')\" style=\"border:none;background:none;padding:4px 6px;font-size:11px;font-weight:700;color:var(--muted);cursor:pointer;text-decoration:underline\">Room, area, level</button></div>'; else   // PETCARE: a pet's job needs none of the three\n",
   ""
  ],
  [
   "+((add&&typeof pcAddTurnsHTML===\"function\")?pcAddTurnsHTML():'');   // PETCARE",
   ";"
  ],
  [
   "  if(typeof pcHowHTML===\"function\"&&j.who!==\"grab\"&&!(add&&hhAdd.kind!==\"chore\")) h+=pcHowHTML(id);   // PETCARE: how to do it\n",
   ""
  ],
  [
   "id){ return pcPet(J[id]); }).",
   "id){ return anCare(J[id]); })."
  ],
  [
   "   // PETCARE: chores of any area with the pet's tag\n  return Object.keys(T).filter(function(id){ return J[id]&&pcPet",
   "\n  return Object.keys(T).filter(function(id){ return J[id]&&anCare"
  ],
  [
   "done?'':typeof hqRowNote===\"function\"?hqChip(hqRowNote(c,j,{plan:!!(typeof hdLive===\"function\"&&hdLive(hpToday())),iso:hpToday()})):c.lat",
   "late&&!c.don"
  ],
  [
   "  if(typeof pcCardHTML===\"function\") h+=pcCardHTML(aid);   // PETCARE: ready-made grooming\n",
   ""
  ],
  [
   "(j.area===\"animals\"||hhIsHouse(j))",
   "j.area===\"animals\""
  ],
  [
   "{ if(J[id]&&pcPet(J[id])&&anH",
   "{ if(J[id]&&anCare(J[id])&&anH"
  ],
  [
   "   // the shared draft",
   ""
  ],
  [
   "tion anTag(id,aid){ if(!anMom()) return null; const j=hhJobs()[id]; if(!pcPet(j)) return null; aid=aid?String(aid):\"\";\n",
   "tion anTag(id,aid){ if(!anMom()) return null; const j=hhJobs()[id]; if(!anCare(j)) return null; aid=aid?String(aid):\"\";\n"
  ],
  [
   " anTagFlip(id,aid){ if(!anMom()) return null; const j=hhJobs()[id]; if(!pcPet(j)) return null; aid=aid?String(aid):\"\";\n",
   " anTagFlip(id,aid){ if(!anMom()) return null; const j=hhJobs()[id]; if(!anCare(j)) return null; aid=aid?String(aid):\"\";\n"
  ],
  [
   "(hhIsHouse(j)||j.area===\"animals\"",
   "hhIsHouse(j"
  ],
  [
   "  if(typeof pcShare===\"function\") pcShare(id);   // PETCARE: a pet job takes turns too\n  if(j.cycW||j.animal){ ch[id]=((at-(+j.doneN||0))%P.length+P.length)%P.length; return htPut(\"t_\"+id,{people:P,period:\"done\",chores:ch},\"Turns start tomorrow\"); }   // PETCARE: the turn moves on each time it is done\n",
   ""
  ],
  [
   "if(typeof pcUnshare===\"function\") pcUnshare(id); ",
   ""
  ],
  [
   "ores[id]=s; if(typeof pcShare===\"function\") pcShare(id); return htPut",
   "ores[id]=s; return htPut"
  ],
  [
   "(HH_ROT_PERIODS.some(function(x){ return x[0]===p; })||(p===\"done\"&&!(htAll()[key]||{}).conv)",
   "HH_ROT_PERIODS.some(function(x){ return x[0]===p; }"
  ],
  [
   "(htEveryN(j.cad)||V.period===\"done\"",
   "htEveryN(j.cad"
  ],
  [
   "0=w.conv?HH_ROT_PERIODS:[[\"done\",\"Each time it’s done\"]].concat(HH_ROT_PERIODS), per=per0.some(function(x){ return x[0]===w.V.period; })?per0:per0",
   "=HH_ROT_PERIODS.some(function(x){ return x[0]===w.V.period; })?HH_ROT_PERIODS:HH_ROT_PERIODS"
  ],
  [
   "+(typeof pcMins===\"function\"?pcMins(who):0),lim)+'<span>'+used+' / '+lim+' min'+(typeof pcMinsTxt===\"function\"?pcMinsTxt(who,used,lim):'')+'</span></div>';   // PETCARE: one person's own pet jobs, beside the limit",
   ",lim)+'<span>'+used+' / '+lim+' min</span></div>';"
  ]
 ],
 "sitter": [
  [
   "[r.j.note,r.j.how].forEach(function(x){ if(x) sub+=(sub?\" · \":\"\")+x; });   // PETCARE: how to do it",
   "if(r.j.note) sub+=(sub?\" · \":\"\")+r.j.note;"
  ]
 ]
};
const BLOCK = /^\/\/ PETCARE(_UI)?_START[\s\S]*?^\/\/ PETCARE(_UI)?_END\n/gm;
function out(s) {
  s = require("./dad_off_out.js").out(s);   // DADOFF (2026-12-28, "Not today" on Dad's rows) changed some of the same lines later: out first
  if (s.indexOf("// PETCARE_") < 0 && !Object.keys(PAIRS).some(f => PAIRS[f].some(p => s.indexOf(p[0]) >= 0))) return s;   // a tree without it
  const isIndex = s.indexOf("// HOUSEENG_START") >= 0, f = isIndex ? "index" : s.indexOf("function hhView") >= 0 || s.indexOf("function hcCardHTML") >= 0 ? "house" : PAIRS.health && PAIRS.health.some(p => s.indexOf(p[0]) >= 0) ? "health" : "sitter";
  s = s.replace(BLOCK, "");
  (PAIRS[f] || []).forEach(p => { const n = s.split(p[0]).length - 1; if (n !== 1) throw new Error("pet_care_out: a changed line is not there once (" + n + "): " + p[0].slice(0, 120)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31v" };

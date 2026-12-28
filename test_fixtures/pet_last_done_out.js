/*
 * test_fixtures/pet_last_done_out.js: LASTDONE (a pet job's last check-off, its history, done but not ticked; 2026-12-28) taken out of a tree:
 * its block goes, and every line it changed goes back ([new, old] pairs, each must be there exactly once).
 *   const LD=require("./test_fixtures/pet_last_done_out.js"); LD.out(indexOrHouseSrc)
 */
"use strict";
const PAIRS = {
 "index": [
  [
   "  try{ if(typeof ldDadCardHTML===\"function\"){ const _pd=ldDadCardHTML(); if(_pd) h+='<div style=\"margin:10px 12px 0\">'+_pd+'</div>'; } }catch(e){}   // LASTDONE: 🐾 when each pet job was last done\n",
   ""
  ],
  [
   "(typeof ldLineHTML===\"function\"?ldLineHTML(c.hd||c._hh):'')+",
   ""
  ],
  [
   "+(typeof ldAskHTML===\"function\"?ldAskHTML(q):'');   // LASTDONE: a pet job: who did it, and today's turn",
   ";"
  ],
  [
   ",typeof ldOpt===\"function\"?ldOpt(q):null",
   ""
  ],
  [
   "ave(k,id,iso,x){ if(!ktDon",
   "ave(k,id,iso){ if(!ktDon"
  ],
  [
   "Job(id,iso,t,x); }\n",
   "Job(id,iso,t); }\n"
  ],
  [
   "f(id,j,iso,t,o){ const r=(",
   "f(id,j,iso,t){ const r=("
  ],
  [
   "if(o&&o.off===false) return null; return (ends||(o&&o.off))?x:null; }   // LASTDONE: her answer about today's turn of a pet job\nfunction doneOnJob(id,iso,t,x){ const j=hhJobs()[id], by=x?x.who:ktDoneBy();   // LASTDONE: x = {who, off}\n  if(x&&doneOnIso(j.lastDone)&&iso<j.lastDone){ const b=ldBack(id,iso,x); if(b) return b; }   // LASTDONE",
   "return ends?x:null; }\nfunction doneOnJob(id,iso,t){ const j=hhJobs()[id], by=ktDoneBy();"
  ],
  [
   "f(id,j,iso,t,x), map={}, s",
   "f(id,j,iso,t), map={}, s"
  ],
  [
   "  if(x&&typeof ldPaths===\"function\") ldPaths(id,iso,t,x,!!off,map);   // LASTDONE\n",
   ""
  ]
 ],
 "house": [
  [
   "(typeof ldLineHTML===\"function\"?ldLineHTML(id):'')+",
   ""
  ],
  [
   "+(typeof ldLineHTML===\"function\"?'<div style=\"margin-left:24px\">'+ldLineHTML(id)+'</div>':'')   // LASTDONE",
   ""
  ],
  [
   "  if(typeof ldLineHTML===\"function\"){ const all=anOf(aid).filter(function(id){ return n.indexOf(id)<0; }); if(all.length) h+=anCard('🕘 Not today',all.map(function(id){ const j=hhJobs()[id], tap=anTapAttr(id);   // LASTDONE: the pet's other jobs, and when each was last done\n      return '<div style=\"display:flex;align-items:center;gap:7px;padding:6px 0;border-bottom:1px solid #f3f4f6;font-size:13px;font-weight:600\"><span>'+esc(j.emoji||'')+'</span><span style=\"flex:1;min-width:90px\"><span'+tap+'>'+esc(j.label||'')+'</span>'+ldLineHTML(id)+'</span>'+_hhChip(esc((typeof pcCadTxt===\"function\"&&pcCadTxt(id))||cadLabel(hhPlanCad(j))),'#f3f4f6','#475569')+'</div>'; }).join('')); }\n",
   ""
  ]
 ]
};
const BLOCK = /^\/\/ LASTDONE(_UI)?_START[\s\S]*?^\/\/ LASTDONE(_UI)?_END\n/gm;
function out(s) {
  if (s.indexOf("// LASTDONE_") < 0 && !Object.keys(PAIRS).some(f => PAIRS[f].some(p => s.indexOf(p[0]) >= 0))) return s;   // a tree without it
  const isIndex = s.indexOf("// HOUSEENG_START") >= 0, f = isIndex ? "index" : s.indexOf("function hhView") >= 0 || s.indexOf("function hcCardHTML") >= 0 ? "house" : PAIRS.health && PAIRS.health.some(p => s.indexOf(p[0]) >= 0) ? "health" : "sitter";
  s = s.replace(BLOCK, "");
  (PAIRS[f] || []).forEach(p => { const n = s.split(p[0]).length - 1; if (n !== 1) throw new Error("pet_last_done_out: a changed line is not there once (" + n + "): " + p[0].slice(0, 120)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31w" };

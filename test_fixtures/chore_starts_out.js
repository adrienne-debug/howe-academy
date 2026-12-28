/*
 * test_fixtures/chore_starts_out.js: CHORESTART (Starts on ＋ Add a chore, "after another job", Mom's and Dad's own dates; 2026-12-28)
 * taken out of a tree: its block goes, and every line it changed goes back ([new, old] pairs, each must be there exactly once).
 *   const CS=require("./test_fixtures/chore_starts_out.js"); CS.out(indexHouseOrHealthSrc)
 */
"use strict";
const PAIRS = {
 "index": [
  [
   "(parseInt(st.cycN,10)||4)>4?\"every \"+st.cycN+\" weeks\":",
   ""
  ],
  [
   "    if(_st&&typeof csTick===\"function\") csTick(_st._hh,now);   // CHORESTART\n",
   ""
  ],
  [
   "    if(_st&&typeof csTick===\"function\") csTick(_st._hh,now);   // CHORESTART: what waits for this one starts tomorrow\n",
   ""
  ],
  [
   "id){ return (typeof csDue===\"function\"?csDue(all[id],dn):cadDueOn((all[id]||{}).cad||\"daily\",dn)); }).sort(f",
   "id){ return cadDueOn((all[id]||{}).cad,dn); }).sort(f"
  ],
  [
   "(typeof csDue===\"function\"?csDue(all[id],dn):cadDueOn((all[id]||{}).cad||\"daily\",dn))) return;   // CHORESTART",
   "cadDueOn((all[id]||{}).cad,dn)) return;"
  ],
  [
   "(typeof csDue===\"function\"?csDue(all[id],dn):cadDueOn((all[id]||{}).cad||\"daily\",dn)); })   // CHORESTART",
   "cadDueOn((all[id]||{}).cad,dn); })"
  ],
  [
   "  const list=dcAll();\n  return Object.keys(list)\n    .filter(function(id){ const c=list[id]; return c&&(typeof csDue===\"function\"?csDue(c,today):cadDueOn((c||{}).cad||\"daily\",today)); })   // CHORESTART\n",
   "  const list=dcAll();\n  return Object.keys(list)\n    .filter(function(id){ const c=list[id]; return c&&cadDueOn(c.cad||\"daily\",today); })\n"
  ],
  [
   "||{}, isDue=(typeof csDue===\"function\"?csDue(c,dn):cadDueOn((c||{}).cad||\"daily\",dn)), dOn=dcDon",
   "||{}, isDue=cadDueOn(c.cad,dn), dOn=dcDon"
  ],
  [
   "  const list=mcAll();\n  return Object.keys(list)\n    .filter(function(id){ const c=list[id]; return c&&(typeof csDue===\"function\"?csDue(c,today):cadDueOn((c||{}).cad||\"daily\",today)); })   // CHORESTART\n",
   "  const list=mcAll();\n  return Object.keys(list)\n    .filter(function(id){ const c=list[id]; return c&&cadDueOn(c.cad||\"daily\",today); })\n"
  ],
  [
   "d]; if(!c||!(typeof csDue===\"function\"?csDue(c,dn):cadDueOn((c||{}).cad||\"daily\",dn))) return; i",
   "d]; if(!c||!cadDueOn(c.cad||\"daily\",dn)) return; i"
  ],
  [
   "  if((hhAdd.kind||\"chore\")===\"chore\"&&typeof csMissing===\"function\"&&csMissing()){ if(typeof mwToast===\"function\") try{ mwToast(csMissing()); }catch(e){} return null; }   // CHORESTART\n",
   ""
  ],
  [
   "  if(typeof csAddTo===\"function\") csAddTo(job);   // CHORESTART: the day it starts, or the job it waits for\n",
   ""
  ],
  [
   "|\"daily\",dn)||!(typeof csDue===\"function\"?csDue(list[key],dn):cadDueOn((list[key]||{}).cad||\"daily\",dn))) return; co",
   "|\"daily\",dn)) return; co"
  ],
  [
   "7*Math.max(1,parseInt(j.cycN,10)||4)",
   "28"
  ],
  [
   "  if(typeof csRun===\"function\") csRun();   // CHORESTART: a chore whose day has come is on the table before the day is laid\n",
   ""
  ],
  [
   "{ if(typeof csRun===\"function\"&&typeof hhTakeoverOn===\"function\"&&hhTakeoverOn()) csRun(); return; }",
   " return;"
  ],
  [
   "if(typeof csTick===\"function\") csTick(id,true,iso,upd); }   // 🔁 HOUSETURNS: which grown-up did the last grown-up turn (so Mom and Dad alternate) · CHORESTART",
   "}   // 🔁 HOUSETURNS: which grown-up did the last grown-up turn (so Mom and Dad alternate)"
  ],
  [
   "if(typeof csTick===\"function\") csTick(id,false,iso,upd); ",
   ""
  ],
  [
   "if(typeof csParentTick===\"function\") csParentTick(who,key,on);   // CHORESTART\n  ",
   ""
  ],
  [
   "|\"daily\",dn)||!(typeof csDue===\"function\"?csDue(list[key],dn):cadDueOn((list[key]||{}).cad||\"daily\",dn))) return;\n",
   "|\"daily\",dn)) return;\n"
  ]
 ],
 "house": [
  [
   "  if(field===\"from\"&&typeof csFirst===\"function\"&&j.who!==\"grab\"&&!/^\\d{4}/.test(j.lastDone||\"\")){ const N=csEvery(j.cad), c=(j.cycW&&(parseInt(j.cycN,10)||4)!==4&&/^wk:[0-6]$/.test(j.cad||\"\"));   // CHORESTART: its first turn is that day\n    const o=!val?((N>1&&j.resumeOn)?{resumeOn:null,resumeLast:null}:{}):N>1?csFirst(j,val,true):c?{cad:\"wk:\"+_hhDow(val),cycW:1,cycStart:csAddDays(val,-_hhDow(val))}:{}; csPut(j,o); Object.keys(o).forEach(function(k){ upd[P+k]=o[k]; }); }\n",
   ""
  ],
  [
   "Add.start=\"today\"; hhAdd.startDay=\"\"; hhAdd.startAfter=\"\"; hhRender(); }   // CHORESTART: each new chore starts today unless she says\nfunction hcClose(){ hcId=\"\"; hhGive=\"\"; /*ADDND*/hcAddN=0;/*ADDND_*/ delete hhAdd.start; hhRender(); }\nfunction hcAddSave(){ /*ADDND*/const _n=hcAddNOn()?hcAddN:0;/*ADDND_*/ const id=(hhAdd.who===\"grab\"&&typeof hgAddSave===\"function\")?hgAddSave():hhAddSave(); if(id){ /*ADDND*/if(_n) hhEditSet(id,\"cad\",_n+\"d\"); hcAddN=0;/*ADDND_*/ hcId=\"\"; delete hhAdd.start",
   "Render(); }\nfunction hcClose(){ hcId=\"\"; hhGive=\"\"; /*ADDND*/hcAddN=0;/*ADDND_*/ hhRender(); }\nfunction hcAddSave(){ /*ADDND*/const _n=hcAddNOn()?hcAddN:0;/*ADDND_*/ const id=(hhAdd.who===\"grab\"&&typeof hgAddSave===\"function\")?hgAddSave():hhAddSave(); if(id){ /*ADDND*/if(_n) hhEditSet(id,\"cad\",_n+\"d\"); hcAddN=0;/*ADDND_*/ hcId=\"\""
  ],
  [
   "(typeof csW===\"function\"&&csW(j))?csPick(id,j.startAfter,\"csWait(\"+q+\",this.value)\"):_hcIn(\"hhEditField(\"+q+\",'from',this)\",j.from,\"date\")+((typeof csOn===\"function\"&&csOn()&&chpCan(j)&&hhTakeoverOn())?' '+csPick(id,\"\",\"csWait(\"+q+\",this.value)\"):'');   // CHORESTART",
   "_hcIn(\"hhEditField(\"+q+\",'from',this)\",j.from,\"date\");"
  ],
  [
   "      if(f===\"cycle\"&&typeof csCycN===\"function\"&&csCycN(j)&&L) return _hcChip(false,\"Every week\",\"hcList(\"+q+\",'cycW',0)\")+_hcChip(true,\"Every \"+csCycN(j)+\" weeks\",\"\")+' <span style=\"font-size:11px;color:var(--muted)\">a turn in the week of</span> '+_hcIn(\"hcList(\"+q+\",'cycStart',this.value)\",j.cycStart,\"date\");   // CHORESTART\n",
   ""
  ],
  [
   "  if(!add&&typeof csW===\"function\"&&csW(j)) h+=csTopHTML(id); else   // CHORESTART: waiting for another job\n",
   ""
  ],
  [
   "+((add&&typeof csAddHTML===\"function\")?csAddHTML():'');   // CHORESTART",
   ";"
  ],
  [
   "(typeof csCycN===\"function\"&&csCycN(j))?'Every few weeks':",
   ""
  ],
  [
   "(typeof csDue===\"function\"?csDue(c,dn):cadDueOn(c.cad||\"daily\",dn)",
   "cadDueOn(c.cad||\"daily\",dn"
  ],
  [
   "if(typeof csW===\"function\"&&csW(j)) return ' <span style=\"font-size:10px;font-weight:700;color:#b45309;white-space:nowrap\">⏳ '+esc(csWhat(j))+'</span>';   // CHORESTART\n  ",
   ""
  ],
  [
   "if(typeof csW===\"function\"&&csW(j)) return hpRow(id,j.emoji,j.label,_hhChip('⏳ '+esc(csWhat(j)),'#fffbeb','#92400e')+'<span onclick=\"event.stopPropagation()\">'+_hhBtn(\"csNow('\"+id+\"')\",'Start now',false,'#2B7A78')+'</span>');   // CHORESTART\n      ",
   ""
  ],
  [
   "  if(typeof csTick===\"function\") csTick(id,j.status===\"retired\",t,upd);   // CHORESTART: what waits for this job\n",
   ""
  ]
 ],
 "health": [
  [
   "typeof csDue===\"function\"?csDue(c,dn):",
   ""
  ]
 ]
};
const BLOCK = /^\/\/ CHORESTART(_UI)?_START[\s\S]*?^\/\/ CHORESTART(_UI)?_END\n/gm;
function out(s) {
  s = require("./dad_off_out.js").out(s);   // DADOFF (2026-12-28, "Not today" on Dad's rows) changed some of the same lines later: out first
  if (s.indexOf("// CHORESTART_") < 0 && !Object.keys(PAIRS).some(f => PAIRS[f].some(p => s.indexOf(p[0]) >= 0))) return s;   // a tree without it
  const isIndex = s.indexOf("// HOUSEENG_START") >= 0, f = isIndex ? "index" : s.indexOf("function hhView") >= 0 || s.indexOf("function hcCardHTML") >= 0 ? "house" : PAIRS.health && PAIRS.health.some(p => s.indexOf(p[0]) >= 0) ? "health" : "sitter";
  s = s.replace(BLOCK, "");
  (PAIRS[f] || []).forEach(p => { const n = s.split(p[0]).length - 1; if (n !== 1) throw new Error("chore_starts_out: a changed line is not there once (" + n + "): " + p[0].slice(0, 120)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31u" };

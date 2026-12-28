/*
 * test_fixtures/folding_time_out.js — FOLDTIME (folding laundry has its own time in the day, 2026-12-28) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself: the one block and its hooks. A tree without it is returned as it is; a hook no longer found
 * exactly once throws.
 *   require("./test_fixtures/folding_time_out.js").out(indexSrc) · .outHouse(houseSrc)
 */
"use strict";
const A = "// FOLDTIME_START", B = "// FOLDTIME_END\n";
const HOOKS = [
  ["font-size:12px;font-weight:800;cursor:pointer\">✓ Put away</button></div>'); }\n// Same-name",
   "font-size:12px;font-weight:800;cursor:pointer\">✓ Put away</button></div>'; }\n// Same-name"],
  ["' <span style=\"font-weight:600;color:#15803d\">· '+llOutStage(o)+'</span></span>'\n    +(_fl?'<span style=\"font-size:11.5px;color:#475569;font-weight:600\">on your '+_fl+' list</span></div>':'<button onclick=\"event.stopPropagation();llPutAway",
   "' <span style=\"font-weight:600;color:#15803d\">· '+llOutStage(o)+'</span></span>'\n    +'<button onclick=\"event.stopPropagation();llPutAway"],
  ["function llKidOutRowHTML(o){ const A=llAll(), em=(o.line&&A[o.line]&&A[o.line].emoji)||'🧺', _fl=(typeof ftOnList===\"function\")?ftOnList(o.who,o.id):\"\";   // FOLDTIME: on their list → the ✓ (and its stars) is there",
   "function llKidOutRowHTML(o){ const A=llAll(), em=(o.line&&A[o.line]&&A[o.line].emoji)||'🧺';"],
  ["  /*FOLDTIME*/if(st.load){ if(now){ if(laundryData[st.load]) llPutAway(st.load); else if(typeof laundrySplitHung===\"function\"&&laundrySplitHung(st.load)) llPutAway(laundrySplitHalfId(st.load)); } else ftBack(st.load); return; }/*FOLDTIME_*/\n  const t=llToday(), id=st.line; if(!llKnown(id)) return; const e=",
   "  const t=llToday(), id=st.line; if(!llKnown(id)) return; const e="],
  ["||\"a\")+\"step\"]]/*FOLDTIME*/.concat(typeof ftKidRows===\"function\"?[[\"evening\",((typeof RT_ABBR!==\"undefined\"&&RT_ABBR.evening)||\"e\")+\"step\"]]:[])/*FOLDTIME_*/.forEach(function(p){ let ch=false;",
   "||\"a\")+\"step\"]].forEach(function(p){ let ch=false;"],
  ["  /*FOLDTIME*/if(st.load) return !(LD[st.load]||(typeof laundrySplitHung===\"function\"&&laundrySplitHung(st.load)));/*FOLDTIME_*/\n  if(st.laundry===true) return !!e; if(st.laundry===\"lineFold\"){",
   "  if(st.laundry===true) return !!e; if(st.laundry===\"lineFold\"){"],
  ["  /*FOLDTIME*/if(typeof ftKidRows===\"function\"){ if(slot===\"afternoon\"||slot===\"evening\") ftKidRows(kid,iso,slot,llKidFoldLoads(kid,iso).filter(function(id){ return !!A[id]; })).forEach(function(st){ out.push(st); }); } else/*FOLDTIME_*/\n  if(slot===\"afternoon\") llKidFoldLoads(kid,iso).forEach(function(id){ if(A[id]) out.push(llFoldRow(kid,id,iso)); });   // FOLDREADY",
   "  if(slot===\"afternoon\") llKidFoldLoads(kid,iso).forEach(function(id){ if(A[id]) out.push(llFoldRow(kid,id,iso)); });   // FOLDREADY"],
  ["out[k]={label:R[k].emoji+\" \"+R[k].label+(R[k].wall||\"\")/*FOLDTIME*/,slot",
   "out[k]={label:R[k].emoji+\" \"+R[k].label,slot"],
  ["out[\"ll~\"+r.kind+\"~\"+r.id]={label:r.emoji+\" \"+r.label+(r.wall||\"\")/*FOLDTIME*/,",
   "out[\"ll~\"+r.kind+\"~\"+r.id]={label:r.emoji+\" \"+r.label,"],
  ["function llParentTick(id,kind,who){ if(kind===\"fold\"&&typeof ftHold===\"function\"&&ftHold(id)) return;/*FOLDTIME*/ if(String(id)",
   "function llParentTick(id,kind,who){ if(String(id)"],
  ["function cpPile(st){ const L=(typeof laundryData!==\"undefined\"&&laundryData)||{}, now=Date.now();/*FOLDTIME*/ if(Array.isArray(st)) return st.filter(function(id){ return !!L[id]; });/*FOLDTIME_*/",
   "function cpPile(st){ const L=(typeof laundryData!==\"undefined\"&&laundryData)||{}, now=Date.now();"],
  ["return ftTickAs(who,function(){ ftTick(String(id).slice(1)); });/*FOLDTIME*/ if(kind===\"fold\"&&typeof ftTickAs===\"function\"&&!ftAs) return ftTickAs(who,function(){ llParentTick(id,kind,who); });/*FOLDTIME*/ const t",
   "return ftTick(String(id).slice(1));/*FOLDTIME*/ const t"],
  ["function luWho(){ /*FOLDTIME*/if(typeof ftAs!==\"undefined\"&&ftAs) return ftAs;/*FOLDTIME_*/ if(typeof momHere",
   "function luWho(){ if(typeof momHere"],
  ["[\"morning\",\"afternoon\",\"night\"].forEach(function(sl){ llParentRows(\"dad\",sl).forEach(function(r){ out.push(Object.assign({slot:sl},r)); }); }); return out; }",
   "[\"morning\",\"afternoon\"].forEach(function(sl){ llParentRows(\"dad\",sl).forEach(function(r){ out.push(Object.assign({slot:sl},r)); }); }); return out; }"],
  ["h+=_lrc.map(r=>llParentRowHTML(r,P.dad?\"dad\":\"mom\")).join('');\n  /*FOLDTIME*/if(typeof ftMoreHTML===\"function\"&&iso===llToday()) h+=ftMoreHTML(P.dad?\"dad\":\"mom\",(_dadT&&!slotNow)?\"\":slotNow);/*FOLDTIME_*/\n",
   "h+=_lrc.map(r=>llParentRowHTML(r,P.dad?\"dad\":\"mom\")).join('');\n"],
  ["function llParentTick(id,kind,who){ if(String(id).charAt(0)===\"@\"&&typeof ftTick===\"function\") return ftTick(String(id).slice(1));/*FOLDTIME*/ const t=llToday(),",
   "function llParentTick(id,kind,who){ const t=llToday(),"],
  ["function llParentRowHTML(r,who){ if(r.ft&&typeof ftRowHTML===\"function\") return ftRowHTML(r,who);/*FOLDTIME*/ const done=r.done,",
   "function llParentRowHTML(r,who){ const done=r.done,"],
  ["  if(slot===\"morning\") return starts();\n  /*FOLDTIME*/if(typeof ftParentRows===\"function\") return (slot===\"afternoon\"?starts():[]).concat(ftParentRows(who,slot));/*FOLDTIME_*/\n  if(slot===\"afternoon\") return",
   "  if(slot===\"morning\") return starts();\n  if(slot===\"afternoon\") return"],
  ["if(!(lim>0)) return H; let left=lim/*FOLDTIME*/-(typeof ftFor===\"function\"?ftFor(kid,iso):0)/*FOLDTIME_*/; const R=rows",
   "if(!(lim>0)) return H; let left=lim; const R=rows"],
  ["  /*FOLDTIME*/if(typeof ftOv===\"function\"){ try{ const fo=ftOv(iso,1); if(fo[iso]) o.laundry=fo; }catch(e){} }/*FOLDTIME_*/\n  if(M) o.missed=hdMissedOv();/*BRKSTAND*/",
   "  if(M) o.missed=hdMissedOv();/*BRKSTAND*/"],
  ["can=(o.can||[]).filter(function(k){ return !(off&&off[k]); }); if(j&&can.length&&!o.wash)",
   "can=(o.can||[]).filter(function(k){ return !(off&&off[k]); }); if(j&&can.length)"],
  ["    const washed=function(o){ if(o.k!==\"daily\"&&left[o.turn]!==undefined&&left[o.turn]<o.mins&&left[o.turn]+Math.min(laundryOf(ov,s,o.turn),limit[o.turn])>=o.mins) o.wash=1; return o; };   // FOLDTIME: it would have fit but for the laundry\n    const asg=[], wait=[];   // MISSEDPLAN",
   "    const asg=[], wait=[];   // MISSEDPLAN"],
  ["over.push(washed({id:c.id,turn:c.turn,mins:c.mins,k:c.k,late:c.late,can:can}));",
   "over.push({id:c.id,turn:c.turn,mins:c.mins,k:c.k,late:c.late,can:can});"],
  ["over.push(washed({id:c.id,turn:c.turn,mins:c.mins,k:c.k,late:c.late,can:kidsOn(c,null)}));",
   "over.push({id:c.id,turn:c.turn,mins:c.mins,k:c.k,late:c.late,can:kidsOn(c,null)});"],
  ["return {day:day,run:run,dueOf:dueOf,roomPick:(typeof roomPick===\"function\")?roomPick:null,",
   "return {day:day,run:run,dueOf:dueOf,"],
  ["return (Pf(b.id)-Pf(a.id))||(Lf(b)-Lf(a))||(b.ds*a.g-a.ds*b.g)",
   "return (Pf(b.id)-Pf(a.id))||(b.ds*a.g-a.ds*b.g)"],
  ["const Pf=function(id){ return (M.keep&&M.keep[id])?1:0; }, Lf=function(c){ return (c.k===\"daily\"&&laundryOf(ov,s,c.turn)>0)?1:0; };   // FOLDTIME: on a day with laundry, a daily chore goes ahead",
   "const Pf=function(id){ return (M.keep&&M.keep[id])?1:0; };"],
  ["limit[w]=off[w]?0:limitOf(people,w,s); left[w]=Math.max(0,limit[w]-laundryOf(ov,s,w)); });",
   "limit[w]=off[w]?0:limitOf(people,w,s); left[w]=limit[w]; });"],
  ["lim0=function(w){ return off[w]?0:Math.max(0,limitOf(people,w,s)-laundryOf(ov,s,w)); };",
   "lim0=function(w){ return off[w]?0:limitOf(people,w,s); };"],
  ["  const RANK={daily:1,set:2,every:3};\n  /*FOLDTIME*/ // 🧺 ov.laundry = {iso:{who:mins}}: folding laundry's minutes that day come off the person's limit first; their daily chores then go ahead of the rest, so the ones that can wait give way.\n  function laundryOf(ov,s,w){ const L=ov&&ov.laundry&&ov.laundry[s]; return Math.max(0,+(L&&L[w])||0); }/*FOLDTIME_*/\n",
   "  const RANK={daily:1,set:2,every:3};\n"]
];
const HOUSE = [
  ["  /*FOLDTIME*/if(typeof ftKidRows===\"function\"){ if(slot===\"afternoon\"||slot===\"evening\") ftKidRows(kid,D.iso,slot,llKidFoldLoads(kid,D.iso).filter(function(id){ return !!A[id]; })).forEach(function(st){ out.push(st); }); return out; }/*FOLDTIME_*/\n  if(slot===\"afternoon\") llKidFoldLoads(kid,D.iso).forEach(",
   "  if(slot===\"afternoon\") llKidFoldLoads(kid,D.iso).forEach("],
  ["(typeof pcMinsTxt===\"function\"?pcMinsTxt(who,used,lim):'')+'</span></div>';   // PETCARE: one person's own pet jobs, beside the limit\n  { const fm=(typeof ftUsed===\"function\")?ftUsed(who):0; if(fm) h+='<div style=\"padding:0 12px 4px;font-size:11px;color:var(--muted)\">Folding laundry: '+fm+' min of that limit</div>'; }   // FOLDTIME\n",
   "(typeof pcMinsTxt===\"function\"?pcMinsTxt(who,used,lim):'')+'</span></div>';   // PETCARE: one person's own pet jobs, beside the limit\n"],
  ["function hpLaundry(){ try{ const o=(typeof ftOv===\"function\")?ftOv(hpToday(),29):null; return (o&&Object.keys(o).length)?o:undefined; }catch(e){ return undefined; } }   // FOLDTIME: folding laundry's minutes, day by day\nfunction hpOv(){ return {",
   "function hpOv(){ return {"],
  ["/*HLGRID*/,links:(typeof hlEngOv===\"function\"&&hlEngOv())||undefined/*HLGRID_*//*FOLDTIME*/,laundry:(typeof hpLaundry===\"function\"&&hpLaundry())||undefined/*FOLDTIME_*/}; }",
   "/*HLGRID*/,links:(typeof hlEngOv===\"function\"&&hlEngOv())||undefined/*HLGRID_*/}; }"]
];
function undo(s, H, w) { H.forEach(function (h, i) { if (s.split(h[0]).length !== 2) throw new Error("folding_time_out: " + w + " hook " + (i + 1) + " is not found once"); s = s.split(h[0]).join(h[1]); }); return s; }
function out(s) { const a = s.indexOf(A); if (a < 0) return s; const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("folding_time_out: the FOLDTIME block is not found once");
  return undo(s.slice(0, a) + s.slice(b + B.length), HOOKS, "index.html"); }
function outHouse(s) { return s.indexOf("function hpLaundry(") < 0 ? s : undo(s, HOUSE, "house.js"); }
module.exports = { out, outHouse, controlChain: "2027-01-01c" };

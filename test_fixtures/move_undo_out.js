/*
 * test_fixtures/move_undo_out.js — ➡ KITMVUNDO (Undo after moving a meal, 2026-12-28) taken out of index.html, for the control tests (control_chain.js).
 * Each pair is [as it is now, as it was]. A tree without the feature is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "// KITMVUNDO_START — ↩ Undo on the strip after a move (2026-12-28). A move can slide\n//   weeks of meals, and nothing could take it back. The same strip every other Undo uses (toastUndo, 10 seconds): one tap puts every meal, side\n//   and prep tick the move touched back where it was, in ONE multi-path write of the very paths the move wrote. If any of them has been changed\n//   since, on any device, nothing is put back and it says so: it never writes over newer work. The Shopping List follows back too (GROSYNC).\nfunction kitMvFlat(v){ return v==null||v===\"\"?null:(typeof v!==\"object\"?v:(o=>o.length?o:null)(Object.keys(v).sort().map(k=>[k,kitMvFlat(v[k])]).filter(x=>x[1]!==null))); }   // the same meal reads the same after a trip through the database\nfunction kitMvAt(tree,path){ const q=path.split(\"/\"), d=(tree[q[0]]||{})[q[1]]||{}; return d[q[2]]==null?null:d[q[2]]; }   // \"plan/{iso}/{what}\" or \"prepDone/{iso}/{tick}\"\nfunction kitMvUndoer(up){   // called before the move changes anything on this device → what puts it back, once\n  const was=JSON.parse(JSON.stringify({plan:kitPlan,prepDone:kitPrepDone}));\n  return function(){\n    if(!kitEatGate()) return false; const now={plan:kitPlan,prepDone:kitPrepDone}, K=Object.keys(up);\n    if(K.some(k=>JSON.stringify(kitMvFlat(kitMvAt(now,k)))!==JSON.stringify(kitMvFlat(up[k])))||K.some(k=>k.indexOf(\"plan/\")===0&&!!kitMvAt(now,k.replace(/[^/]+$/,\"eaten\"))!==!!kitMvAt(was,k.replace(/[^/]+$/,\"eaten\")))){ if(typeof mwToast===\"function\") mwToast(\"One of those days has changed since, so nothing was moved back\"); return false; }\n    if(typeof grSyncWatch===\"function\") grSyncWatch(); const back={};\n    K.forEach(k=>{ const q=k.split(\"/\"), v=kitMvAt(was,k), T=now[q[0]], d=Object.assign({},T[q[1]]); back[k]=v; if(v===null) delete d[q[2]]; else d[q[2]]=v; if(Object.keys(d).length) T[q[1]]=d; else delete T[q[1]]; });\n    try{ HA_LS.setItem('ha_kit_plan',JSON.stringify(kitPlan)); HA_LS.setItem('ha_kit_prepdone',JSON.stringify(kitPrepDone)); }catch(e){}\n    if(typeof db!=='undefined'&&db&&!(typeof _dryRun===\"function\"&&_dryRun())){ const pr=db.ref('kitchen').update(back); if(pr&&pr.catch) pr.catch(err=>{ if(typeof mwToast==='function') mwToast('\\u26A0 Undo didn\\u2019t save \\u2014 '+err.message); }); }\n    if(typeof mwToast===\"function\") mwToast(\"\\u21A9 Everything is back where it was\"); _kitRefresh(); return true;\n  };\n}\nfunction kitMvSaid(chains,name){ const c=chains[0][1], n=chains.reduce((t,x)=>t+x[1].length-2,0), d=i=>gwParseDate(i).toLocaleDateString(\"en-US\",{weekday:\"short\",month:\"short\",day:\"numeric\"}); return (chains.length>1?\"The day\\u2019s meals moved\":name+\" moved to \"+d(c[1].iso))+(n>0?\", and \"+n+\" more slid on\":\"\"); }\n// KITMVUNDO_END\n",
  ""
 ],
 [
  "  const undo=typeof kitMvUndoer===\"function\"&&typeof toastUndo===\"function\"?kitMvUndoer(up):null, said=undo?kitMvSaid(chains,_kitMvName(iso,chains[0][0])||KIT_MOVE_NAMES[chains[0][0]][0]):\"\";   // KITMVUNDO\n",
  ""
 ],
 [
  "  if(undo) toastUndo(\"\\u27A1 \"+said,undo);   // KITMVUNDO\n  else if(typeof mwToast==='function') mwToast('\\u27A1 Moved \\u2014 the plan slid forward');",
  "  if(typeof mwToast==='function') mwToast('\\u27A1 Moved \\u2014 the plan slid forward');"
 ]
];
function out(s) {
  if (s.indexOf("// KITMVUNDO_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("move_undo_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2027-01-03b" };

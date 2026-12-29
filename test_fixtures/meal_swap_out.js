/*
 * test_fixtures/meal_swap_out.js — 🔁 KITSWAP (ask before a planned meal is replaced, with an Undo) and KITPREPSAY (Prep follows the plan), 2026-12-28, taken out
 * of index.html, for the control tests (control_chain.js). Each pair is [as it is now, as it was]. A tree without them is returned as it is; a change no longer
 * found once throws. It comes out before move_undo_out.js: it changed two of that block's lines.
 */
"use strict";
const INDEX = [
 [
  "      else if(tab===\"schedule\"&&kid===\"mom\") renderAllSoon();   // KITPREPSAY: a meal changed on another device changes its prep rows here too\n",
  ""
 ],
 [
  "  if(!off(\"d\")&&!(kitPlan[iso]&&kitPlan[iso].skipped)){ if(pl) put(\"d\",pl.mid); (Array.isArray(p.sideList)?p.sideList:[]).forEach(x=>{ if(x&&x.mid) put(\"d\",x.mid); }); }\n",
  "  if(!off(\"d\")){ if(pl) put(\"d\",pl.mid); (Array.isArray(p.sideList)?p.sideList:[]).forEach(x=>{ if(x&&x.mid) put(\"d\",x.mid); }); }\n"
 ],
 [
  "  const done=kitPrepDone[iso]||{}, out=[], ate=!!(kitPlan[iso]&&kitPlan[iso].eaten);\n",
  "  const done=kitPrepDone[iso]||{}, out=[];\n"
 ],
 [
  "  return ate?out.filter(s=>s.slot!==\"d\"||s.done):out;   // KITPREPSAY: supper is over, so what was left of its steps is too\n}\n// KITPREPSAY_START — Prep follows the plan (her words 2026-12-28, after a dinner was swapped: \"it didnt change in prep like it did on the\n//   schedule\"). Two causes. A dinner marked ✗ Did not happen, or eaten, kept its steps in 🔴 Now, Prep, the schedule and Dad's Day: they go now\n//   (kitDayMeals, kitDayPrepSteps), and a new dinner put on a \"did not happen\" night is a fresh plan (kitAssign drops that mark). And a meal with\n//   no timed steps, or a typed one, was not on Prep at all, so a swap to it looked as if Prep had not heard: every day now names them on one line.\nfunction kitPrepQuiet(iso,steps,thaw){   // → {none:[words], off:word} the meals planned for the day that have nothing to do ahead\n  const p=(typeof kitPlanRec===\"function\"?kitPlanRec(iso):kitPlan[iso])||{}, own=kitPlan[iso]||{}, has={}, none=[]; (steps||[]).concat(thaw||[]).forEach(s=>{ has[s.mid]=1; });\n  const cut=n=>{ n=String(n||\"\").replace(/\\s+/g,\" \").trim(); return n.length>60?n.slice(0,57).trim()+\"…\":n; }, off=s=>typeof kitOutIs===\"function\"&&kitOutIs(iso,s);\n  [\"b\",\"l\",\"d\"].forEach(k=>{ if(off(k)||(k===\"d\"&&(own.eaten||own.skipped))) return; const v=k===\"d\"?(p.mid||p.txt?{mid:p.mid,txt:p.txt}:null):p[k]; if(!v) return;\n    const mids=v.parts&&typeof kitSlotsMids===\"function\"?kitSlotsMids(v):[v.mid].filter(Boolean); if(mids.some(m=>has[m])) return; const n=cut(kitRotSlotName(v)); if(n) none.push(n+\" (\"+(k===\"d\"?(typeof kitDinnerWord===\"function\"?kitDinnerWord().toLowerCase():\"dinner\"):kitSlotWord(k))+\")\"); });\n  return {none:none,off:own.skipped&&!off(\"d\")?cut(kitRotSlotName(own.mid?{mid:own.mid}:{txt:own.txt})):\"\"};\n}\n// KITPREPSAY_END\n",
  "  return out;\n}\n"
 ],
 [
  "    delete cur.mid; delete cur.txt; delete cur.sides; delete cur.sideList; delete cur.skipped;   // KITPREPSAY: a new dinner on a \"did not happen\" night is a fresh plan · a different dinner doesn't inherit the old sides (KITSIDES: nor the list)\n",
  "    delete cur.mid; delete cur.txt; delete cur.sides; delete cur.sideList;   // a different dinner doesn't inherit the old sides (KITSIDES: nor the list)\n"
 ],
 [
  "  const v=prompt((typeof kitDinnerWord===\"function\"?kitDinnerWord():\"Dinner\")+\" plan:\"+(typeof kitSwapBox===\"function\"?kitSwapBox(iso,\"d\"):\"\"),(cur&&cur.txt)||\"\");   // KITDINNEREDIT: the family's word\n",
  "  const v=prompt((typeof kitDinnerWord===\"function\"?kitDinnerWord():\"Dinner\")+\" plan:\",(cur&&cur.txt)||\"\");   // KITDINNEREDIT: the family's word\n"
 ],
 [
  "  if(v.trim()&&typeof kitSwapTyped===\"function\") return kitSwapTyped(iso,\"d\",{txt:v.trim()},()=>kitAssign(iso,{txt:v.trim()}));   // KITSWAP: with an Undo\n",
  ""
 ],
 [
  "  const add=came.filter(c=>Object.keys(grSyncParse(c.lines)).length&&!(typeof _kitSwapBack!==\"undefined\"&&_kitSwapBack&&grSyncItemsFor(c.key).length));   // KITSWAP: a meal an Undo put back, whose things never left the list, has nothing to add\n",
  "  const add=came.filter(c=>Object.keys(grSyncParse(c.lines)).length);\n"
 ],
 [
  "function kitMvUndoer(up,say){   // KITSWAP: say = {ok, no}, a caller's own words · called before the move changes anything on this device → what puts it back, once\n",
  "function kitMvUndoer(up){   // called before the move changes anything on this device → what puts it back, once\n"
 ],
 [
  "    if(K.some(k=>JSON.stringify(kitMvFlat(kitMvAt(now,k)))!==JSON.stringify(kitMvFlat(up[k])))||K.some(k=>k.indexOf(\"plan/\")===0&&!!kitMvAt(now,k.replace(/[^/]+$/,\"eaten\"))!==!!kitMvAt(was,k.replace(/[^/]+$/,\"eaten\")))){ if(typeof mwToast===\"function\") mwToast(say?say.no:\"One of those days has changed since, so nothing was moved back\"); return false; }\n",
  "    if(K.some(k=>JSON.stringify(kitMvFlat(kitMvAt(now,k)))!==JSON.stringify(kitMvFlat(up[k])))||K.some(k=>k.indexOf(\"plan/\")===0&&!!kitMvAt(now,k.replace(/[^/]+$/,\"eaten\"))!==!!kitMvAt(was,k.replace(/[^/]+$/,\"eaten\")))){ if(typeof mwToast===\"function\") mwToast(\"One of those days has changed since, so nothing was moved back\"); return false; }\n"
 ],
 [
  "    if(typeof mwToast===\"function\") mwToast(say?say.ok:\"\\u21A9 Everything is back where it was\"); _kitRefresh(); return true;\n",
  "    if(typeof mwToast===\"function\") mwToast(\"\\u21A9 Everything is back where it was\"); _kitRefresh(); return true;\n"
 ],
 [
  "// KITSWAP_START — a tap never swaps a planned meal by itself (her report 2026-12-28, on the menu's \"Other dinners that suit today\": \"clicked another\n//   recipe that suit today and totally clicked over to that one without me being sure i think it will need to ask if u want me to replace it\").\n//   Every tap that puts a meal on a day comes through here first: the menu's suggestions and its full list, ✎ Change on the calendar, Mom's Day and\n//   Dad's page, a breakfast / lunch part, the snack, a This month cell.\n//     · nothing planned there → it goes straight on, with no question.\n//     · the meal that is already there → nothing happens (it used to be written again, and its sides were lost).\n//     · another meal is there → a sheet names both: Replace · Keep what's planned · Look at the recipe. A tap outside the sheet keeps it too.\n//   After a replace, ↩ Undo on the strip (KITMVUNDO's own, 10 seconds) puts the old meal and its sides back, or nothing if the day changed since.\n//   ✎ Type it has no second question: its own box says what the typed words take the place of. A pasted week (Import a week) asks once for all\n//   the days it would change. A rotation's \"coming\" meal counts as planned: it is on her screen.\nlet _kitSwapBack=false, _kitSwap=null;   // the open question: {iso, key, val, was, go, at}\nconst KIT_SWAP_TAP=450;   // ms: the second half of a double tap can't land on Replace\nfunction kitSwapRec(iso){ return (typeof kitPlanRec===\"function\"?kitPlanRec(iso):kitPlan[iso])||{}; }\nfunction kitSwapAt(iso,key){   // key = d | b | l | s | b_veg… (b_all: every part of a breakfast) → {mid|txt, name} of what is planned there, or null (a removed recipe is nothing)\n  const q=String(key).split(\"_\"), rec=kitSwapRec(iso); let v=q[0]===\"d\"?(rec.mid?{mid:rec.mid}:(rec.txt?{txt:rec.txt}:null)):rec[q[0]];\n  if(v&&q[1]!==\"all\"&&(v.parts||q[1])&&typeof kitSlotsParts===\"function\") v=(kitSlotsParts(v)||{})[q[1]||\"main\"]||null;\n  const n=v?String(kitRotSlotName(v)||\"\").trim():\"\"; return n?{mid:v.mid||\"\",name:n}:null;\n}\nfunction kitSwapWhen(iso,key){   // \"tonight's dinner\" · \"Thursday's lunch\" · \"dinner on Thu, Jan 14\"\n  const m=kitRotTypeMeta(String(key).replace(\"_all\",\"\"))[2], w=String(m).toLowerCase().replace(\" · \",\" \"), t=_todayStr();\n  if(iso===t) return (key===\"d\"?\"tonight\":\"today\")+\"\\u2019s \"+w; const d=gwParseDate(iso);\n  return iso>t&&iso<kitIsoPlus(t,7)?d.toLocaleDateString(\"en-US\",{weekday:\"long\"})+\"\\u2019s \"+w:w+\" on \"+d.toLocaleDateString(\"en-US\",{weekday:\"short\",month:\"short\",day:\"numeric\"});\n}\nfunction kitSwapSaid(iso,key,val){ return kitSwapWhen(iso,key).replace(/^./,c=>c.toUpperCase())+\" is now \"+kitRotSlotName(val); }\nfunction kitSwapSame(was,val){ return was.mid&&val.mid?was.mid===val.mid:was.name.toLowerCase()===String(kitRotSlotName(val)||\"\").trim().toLowerCase(); }\nfunction kitSwapAsk(iso,key,val,go){   // → \"\" nothing there, the caller puts it on · \"same\" already there · \"ask\" the sheet is up and go() waits for Replace\n  if(!val||typeof grPop!==\"function\") return \"\"; const was=kitSwapAt(iso,key); if(!was) return \"\"; if(kitSwapSame(was,val)) return \"same\";\n  _kitSwap={iso:iso,key:key,val:val,was:was.name,go:go,at:Date.now()};\n  const sd=key===\"d\"&&typeof kitPlanFor===\"function\"?kitSidesTxt(kitPlanFor(iso)):\"\", cap='font-size:11px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:#64748b;margin-top:12px', nm='font-size:16px;font-weight:700;line-height:1.3;color:#1f2937';\n  grPop('<div style=\"font-weight:800;font-size:17px\">Replace '+esc(kitSwapWhen(iso,key))+'?</div>'\n    +'<div style=\"'+cap+'\">Planned now</div><div style=\"'+nm+'\">'+esc(was.name)+'</div>'+(sd?'<div style=\"font-size:12.5px;color:#475569\">with '+esc(sd)+'</div>':'')\n    +'<div style=\"'+cap+'\">New</div><div style=\"'+nm+'\">'+esc(kitRotSlotName(val))+'</div>'\n    +'<button onclick=\"kitSwapGo()\" style=\"'+GR_BTN+'min-height:46px;margin-top:16px;border:none;background:#0f766e;color:#fff\">Replace</button>'\n    +'<button onclick=\"kitSwapKeep()\" style=\"'+GR_BTN+'min-height:46px;border:1.5px solid #0f766e;background:#fff;color:#0f766e\">Keep what\\u2019s planned</button>'\n    +(val.mid?'<button onclick=\"kitSwapLook()\" style=\"'+GR_BTN+'min-height:42px;border:none;background:none;color:#0f766e\">Look at the recipe</button>':''));\n  return \"ask\";\n}\nfunction kitSwapKeep(){ _kitSwap=null; grPopClose(); }\nfunction kitSwapLook(){ const S=_kitSwap; _kitSwap=null; if(S&&typeof grMealPop===\"function\") grMealPop(S.val.mid); else grPopClose(); }   // looking plans nothing\nfunction kitSwapGo(){\n  const S=_kitSwap; if(!S) return grPopClose(); if(Date.now()-S.at<KIT_SWAP_TAP) return; _kitSwap=null; grPopClose(); if(!kitEatGate()) return;\n  const now=kitSwapAt(S.iso,S.key); if(now&&now.name!==S.was&&kitSwapAsk(S.iso,S.key,S.val,S.go)) return;   // changed on another device while she was deciding: ask about what is there now\n  kitSwapRun([[S.iso,S.key]],S.go,kitSwapSaid(S.iso,S.key,S.val),S.was);\n}\nfunction kitSwapRun(days,go,said,back){   // go() writes; then the Undo strip. days = [[iso, key]…]\n  const up={}, u=typeof kitMvUndoer===\"function\"&&typeof toastUndo===\"function\"?kitMvUndoer(up,{no:\"That day has changed since, so nothing was put back\",ok:\"\\u21A9 Back to \"+back}):null; go(); if(!u) return;\n  days.forEach(x=>{ const s=String(x[1]).split(\"_\")[0]; (s===\"d\"?[\"mid\",\"txt\",\"sides\",\"sideList\",\"skipped\"]:[s]).forEach(k=>{ const p=\"plan/\"+x[0]+\"/\"+k; up[p]=kitMvAt({plan:kitPlan},p); }); });\n  const list=()=>{ try{ return JSON.stringify(grData.items||{}); }catch(e){ return \"\"; } }, had=list();\n  toastUndo(said,function(){ if(typeof _grSyncAsk!==\"undefined\"&&_grSyncAsk&&_grSyncAsk.kind===\"pull\"){ _grSyncAsk=null; grPopClose(); } else if(typeof _grImp!==\"undefined\"&&_grImp){ _grImp=null; grPopClose(); }   // the Shopping List's question about the swap goes with it\n    const quiet=typeof _grSyncPend!==\"undefined\"&&!_grSyncPend&&list()===had; if(quiet) _grSyncPend={}; else _kitSwapBack=true; try{ return u(); }finally{ if(quiet) _grSyncPend=null; else Promise.resolve().then(function(){ _kitSwapBack=false; }); } });   // she never touched the list since: it already fits the old meal, so nothing to ask\n}\nfunction kitSwapBox(iso,key){   // for the ✎ Type it box, when a recipe is planned (typed words are already in the box): what the new words take the place of\n  const w=kitSwapAt(iso,key); return w&&w.mid?\"\\n\\nThis takes the place of \"+w.name+\". Tap Cancel to keep it.\":\"\";\n}\nfunction kitSwapTyped(iso,key,val,go){   // typed over a meal: written at once, with the Undo · the same words: nothing to do\n  const was=kitSwapAt(iso,key); if(!was||!val) return go(); if(kitSwapSame(was,val)) return; kitSwapRun([[iso,key]],go,kitSwapSaid(iso,key,val),was.name);\n}\n// Import a week: the days in the pasted text that already have a different meal → [{iso, slot, was, now}]\nfunction kitSwapWeek(parsed){\n  const at={}; (parsed.plan||[]).forEach(pl=>{ const iso=kitWkIso(pl.day,pl.next); if(iso) at[iso+\"/\"+pl.slot]={iso:iso,slot:pl.slot,now:pl.value}; });\n  return Object.keys(at).map(k=>{ const x=at[k], was=typeof kitPlan!==\"undefined\"&&kitRotHas(kitPlan[x.iso],x.slot)?kitRotRecName(kitPlan[x.iso],x.slot):\"\"; return Object.assign(x,{was:was}); })\n    .filter(x=>x.was&&x.was.trim().toLowerCase()!==String(x.now).trim().toLowerCase()).sort((a,b)=>a.iso<b.iso?-1:(a.iso>b.iso?1:0));\n}\nfunction kitSwapWeekAsk(L){\n  const n=L.length, one=n===1; const row=x=>'<div style=\"padding:8px 0;border-top:1px solid #e2e8f0;font-size:13.5px;line-height:1.4\"><div style=\"font-size:11px;font-weight:800;color:#64748b\">'+esc(kitSwapWhen(x.iso,x.slot).replace(/^./,c=>c.toUpperCase()))+'</div><b>'+esc(x.was)+'</b><br>New: <b>'+esc(x.now)+'</b></div>';\n  grPop('<div style=\"font-weight:800;font-size:17px\">Replace '+(one?\"a meal\":n+\" meals\")+' you already planned?</div><div style=\"font-size:12.5px;color:#475569;margin:4px 0 8px\">Everything else in the week you pasted goes on either way.</div>'+L.map(row).join(\"\")\n    +'<button onclick=\"grPopClose();kitImportWeekApply(\\'replace\\')\" style=\"'+GR_BTN+'min-height:46px;margin-top:14px;border:none;background:#0f766e;color:#fff\">Replace '+(one?\"it\":(n===2?\"both\":\"all \"+n))+'</button>'\n    +'<button onclick=\"grPopClose();kitImportWeekApply(\\'keep\\')\" style=\"'+GR_BTN+'min-height:46px;border:1.5px solid #0f766e;background:#fff;color:#0f766e\">Keep what\\u2019s planned</button>'\n    +'<button onclick=\"grPopClose()\" style=\"'+GR_BTN+'min-height:42px;border:none;background:none;color:#0f766e\">Cancel</button>');\n}\n// KITSWAP_END\n",
  ""
 ],
 [
  "  const v=prompt(meta[1]+\" \"+meta[2]+\":\"+(typeof kitSwapBox===\"function\"?kitSwapBox(iso,slot):\"\"),(sv&&sv.txt)||\"\");\n",
  "  const v=prompt(meta[1]+\" \"+meta[2]+\":\",(sv&&sv.txt)||\"\");\n"
 ],
 [
  "  if(v.trim()&&typeof kitSwapTyped===\"function\") return kitSwapTyped(iso,slot,{txt:v.trim()},()=>kitSlotTextPut(iso,slot,v));   // KITSWAP: with an Undo\n  kitSlotTextPut(iso,slot,v);\n}\nfunction kitSlotTextPut(iso,slot,v){\n",
  ""
 ],
 [
  "function kitImportWeekApply(how){   // KITSWAP: how = \"replace\" | \"keep\", her answer about days that already have a meal (\"go\" = replacing now)\n",
  "function kitImportWeekApply(){\n"
 ],
 [
  "  const swaps=how!==\"go\"&&typeof kitSwapWeek===\"function\"?kitSwapWeek(parsed):[];\n  if(swaps.length&&how!==\"keep\"){ const n=swaps.length; if(how!==\"replace\") return kitSwapWeekAsk(swaps);\n    return kitSwapRun(swaps.map(x=>[x.iso,x.slot]),()=>kitImportWeekApply(\"go\"),n+\" planned meal\"+(n===1?\"\":\"s\")+\" replaced\",n===1?\"the meal you had\":\"the \"+n+\" meals you had\"); }\n  if(swaps.length) parsed.plan=parsed.plan.filter(pl=>{ const iso=kitWkIso(pl.day,pl.next); return !swaps.some(x=>x.iso===iso&&x.slot===pl.slot); });\n",
  ""
 ],
 [
  "    if(pl.slot===\"d\"){ if(typeof kitSwapAt===\"function\"&&(cur.mid||cur.txt)&&!kitSwapSame({mid:cur.mid,name:kitRotRecName(cur,\"d\")},v)){ delete cur.sides; delete cur.sideList; } delete cur.mid; delete cur.txt; Object.assign(cur,v); }   // KITSWAP: the old dinner's sides go with it, as everywhere else\n",
  "    if(pl.slot===\"d\"){ delete cur.mid; delete cur.txt; Object.assign(cur,v); }\n"
 ],
 [
  "  if(slot===\"d\"){ up.mid=(val&&val.mid)||null; up.txt=(val&&val.txt)||null; up.sides=null; up.sideList=null; if(val&&(kitPlan[iso]||{}).skipped) up.skipped=null; }\n",
  "  if(slot===\"d\"){ up.mid=(val&&val.mid)||null; up.txt=(val&&val.txt)||null; up.sides=null; up.sideList=null; }\n"
 ],
 [
  "function kitRotPickGo(mid,sure){ const P=sure||kitRotPick; const m=kitMeals[mid]; if(!P||!m) return; if(!sure&&P.kind!==\"b\"&&typeof kitSwapAsk===\"function\"){ const r=kitSwapAsk(P.iso,P.kind===\"m\"&&/^[bl]$/.test(P.slot)?P.slot+\"_all\":P.slot,{mid:mid},()=>kitRotPickGo(mid,P)); if(r===\"ask\") return; if(r===\"same\") return kitRotPickClose(); }   // KITSWAP: sure = the picker as it was when she said Replace\n  if(P.kind===\"p\"&&typeof kitSlotsPickSet===\"function\"){ kitSlotsPickSet(P,{mid:mid}); return; } if(P.kind===\"b\") kitRotBSet(P.w,P.i,P.slot,String(m.name||\"\")); else kitRotDaySet(P.iso,P.slot,{mid:mid}); }\nfunction kitRotPickTyped(){ const P=kitRotPick; if(!P) return; const v=prompt(kitRotTypeMeta(P.slot)[2]+\":\"+(P.kind!==\"b\"&&typeof kitSwapBox===\"function\"?kitSwapBox(P.iso,P.slot):\"\"),kitRotPickCur()); if(v===null) return;\n  if(P.kind!==\"b\"&&v.trim()&&typeof kitSwapTyped===\"function\"){ const val={txt:v.trim()}; kitSwapTyped(P.iso,P.kind===\"m\"&&/^[bl]$/.test(P.slot)?P.slot+\"_all\":P.slot,val,()=>{ if(P.kind===\"p\"&&typeof kitSlotsPickSet===\"function\") kitSlotsPickSet(P,val); else kitRotDaySet(P.iso,P.slot,val); }); if(kitRotPick===P) kitRotPickClose(); return; }   // KITSWAP\n  if(P.kind===\"p\"&&typeof kitSlotsPickSet===\"function\"){ kitSlotsPickSet(P,v.trim()?{txt:v.trim()}:null); return; } if(P.kind===\"b\") kitRotBSet(P.w,P.i,P.slot,v.trim()); else kitRotDaySet(P.iso,P.slot,v.trim()?{txt:v.trim()}:null); }\n",
  "function kitRotPickGo(mid){ const P=kitRotPick; const m=kitMeals[mid]; if(!P||!m) return; if(P.kind===\"p\"&&typeof kitSlotsPickSet===\"function\"){ kitSlotsPickSet(P,{mid:mid}); return; } if(P.kind===\"b\") kitRotBSet(P.w,P.i,P.slot,String(m.name||\"\")); else kitRotDaySet(P.iso,P.slot,{mid:mid}); }\nfunction kitRotPickTyped(){ const P=kitRotPick; if(!P) return; const v=prompt(kitRotTypeMeta(P.slot)[2]+\":\",kitRotPickCur()); if(v===null) return; if(P.kind===\"p\"&&typeof kitSlotsPickSet===\"function\"){ kitSlotsPickSet(P,v.trim()?{txt:v.trim()}:null); return; } if(P.kind===\"b\") kitRotBSet(P.w,P.i,P.slot,v.trim()); else kitRotDaySet(P.iso,P.slot,v.trim()?{txt:v.trim()}:null); }\n"
 ],
 [
  "  const t=prompt(kitSlotsLabel(slot)+\" (main):\"+(typeof kitSwapBox===\"function\"?kitSwapBox(iso,slot):\"\"),cur); if(t===null) return true;\n  if(t.trim()&&typeof kitSwapTyped===\"function\"){ const val=kitRotSlotVal(t.trim()); kitSwapTyped(iso,slot,val,()=>kitSlotsSet(iso,slot,\"main\",val)); return true; }   // KITSWAP: with an Undo\n",
  "  const t=prompt(kitSlotsLabel(slot)+\" (main):\",cur); if(t===null) return true;\n"
 ],
 [
  "function ckbAssign(iso,mid,sure){ if(!ckbCan()) return; if(!sure&&typeof kitSwapAsk===\"function\"){ const r=kitSwapAsk(iso,\"d\",{mid:mid},()=>ckbAssign(iso,mid,true)); if(r===\"ask\") return; if(r===\"same\"){ ckbSwap=\"\"; ckbSwapAll=\"\"; ckbSwapQ=\"\"; return ckbKeep(\"d\"+iso,ckbDraw); } }   // KITSWAP\n  ckbSwap=\"\"; ckbSwapAll=\"\"; ckbSwapQ=\"\"; const day=ckbDayLbl(iso), was=kitPlan[iso]&&kitPlan[iso].mid===mid; ckbKeep(\"d\"+iso,()=>{ kitAssign(iso,{mid:mid}); }); if(!was&&!sure&&typeof mwToast===\"function\"&&!document.querySelector(\"#gr-pop .gr-pop-box\")) mwToast((kitMeals[mid]||{}).name+(iso===_todayStr()?\" is tonight\":\" is on \"+gwParseDate(iso).toLocaleDateString(\"en-US\",{weekday:\"long\"}))); }\n",
  "function ckbAssign(iso,mid){ if(!ckbCan()) return; ckbSwap=\"\"; ckbSwapAll=\"\"; ckbSwapQ=\"\"; const day=ckbDayLbl(iso), was=kitPlan[iso]&&kitPlan[iso].mid===mid; ckbKeep(\"d\"+iso,()=>{ kitAssign(iso,{mid:mid}); }); if(!was&&typeof mwToast===\"function\"&&!document.querySelector(\"#gr-pop .gr-pop-box\")) mwToast((kitMeals[mid]||{}).name+(iso===_todayStr()?\" is tonight\":\" is on \"+gwParseDate(iso).toLocaleDateString(\"en-US\",{weekday:\"long\"}))); }\n"
 ],
 [
  "  for(let i=0;i<7;i++){ const iso=kitIsoPlus(t,i); let S=[]; try{ S=kitPrepSteps(iso); }catch(e){} const th=due.filter(x=>x.iso===iso), Q=typeof kitPrepQuiet===\"function\"?kitPrepQuiet(iso,S,th):{none:[],off:\"\"}; if(!S.length&&!th.length&&!Q.none.length&&!Q.off) continue; any=true;\n",
  "  for(let i=0;i<7;i++){ const iso=kitIsoPlus(t,i); let S=[]; try{ S=kitPrepSteps(iso); }catch(e){} const th=due.filter(x=>x.iso===iso); if(!S.length&&!th.length) continue; any=true;\n"
 ],
 [
  "    if(Q.none.length) h+='<div class=\"ckb-mut\" style=\"padding:8px 0 2px\">Nothing to do ahead: '+esc(ckbNo(Q.none.join(\", \")))+'.</div>'; if(Q.off) h+='<div class=\"ckb-mut\" style=\"padding:8px 0 2px\">Did not happen: '+esc(ckbNo(Q.off))+'.</div>';   // KITPREPSAY\n",
  ""
 ],
 [
  "  if(!any) h+='<div class=\"ckb-mut\" style=\"padding:8px 0 4px\">Nothing is on your menu this week. Each meal you plan shows here, with its reminders.</div>';\n",
  "  if(!any) h+='<div class=\"ckb-mut\" style=\"padding:8px 0 4px\">Nothing to do ahead this week. A recipe\\'s reminders show here once it is on your menu.</div>';\n"
 ]
];
function out(s) {
  if (s.indexOf("// KITSWAP_START") < 0) return s;
  INDEX.forEach((p, i) => { if (s.split(p[0]).length !== 2) throw new Error("meal_swap_out: change " + (i + 1) + " not found once: " + p[0].slice(0, 90)); s = s.split(p[0]).join(p[1]); });
  return s;
}
module.exports = { out, INDEX, controlChain: "2027-01-03c" };

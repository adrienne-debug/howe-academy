/*
 * test_fixtures/routine_my_day_out.js — 🏡 HRTDAYDOOR (a routine as one line on My day, 2026-12-26) taken out of index.html, for the control tests
 * (control_chain.js). Each pair is [as it is now, as it was]. A tree without them is returned as it is; a change no longer found once throws.
 */
"use strict";
const INDEX = [
 [
  "  const loose=P.due(today).filter(id=>!mcSlotOf(list[id]));\n  const _hr=(!P.dad&&typeof hrdMyDay===\"function\")?hrdMyDay(iso):{n:0,done:0,html:''};   // 🏡 HRTDAY: her routines, one line each\n  const looseDone=loose.filter(id=>P.doneOn(iso,id)).length+_hr.done, _looseN=loose.length+_hr.n;\n  h+=colHd('🧹','Ongoing',_looseN?'<span style=\"margin-left:auto;color:#A0622D\">'+looseDone+'/'+_looseN+'</span>':'','ongoing')+_hr.html;\n  h+=loose.length?loose.map(id=>_mcRow(id,list[id],iso,P.dad?P:undefined,CH)).join('')\n    :_hr.n?'':'<div style=\"font-size:12px;color:var(--muted);padding:2px 0 6px\">'+((!P.dad&&typeof HA_IS_HOWE!==\"undefined\"&&!HA_IS_HOWE&&!Object.keys(list).length)?'Nothing here yet — add the things you actually do.':'Nothing of yours due today. 🎉')+'</div>';   // MCNEWFAM: her list is empty\n  /*DUTY*/if(typeof dutyParentHTML===\"function\"){ try{ h+=dutyParentHTML(P.dad?\"dad\":\"mom\",iso); }catch(e){} }/*DUTY_*/\n",
  "  const loose=P.due(today).filter(id=>!mcSlotOf(list[id]));\n  const looseDone=loose.filter(id=>P.doneOn(iso,id)).length;\n  h+=colHd('🧹','Ongoing',loose.length?'<span style=\"margin-left:auto;color:#A0622D\">'+looseDone+'/'+loose.length+'</span>':'','ongoing');\n  h+=loose.length?loose.map(id=>_mcRow(id,list[id],iso,P.dad?P:undefined,CH)).join('')\n    :'<div style=\"font-size:12px;color:var(--muted);padding:2px 0 6px\">'+((!P.dad&&typeof HA_IS_HOWE!==\"undefined\"&&!HA_IS_HOWE&&!Object.keys(list).length)?'Nothing here yet — add the things you actually do.':'Nothing of yours due today. 🎉')+'</div>';   // MCNEWFAM: her list is empty\n  /*DUTY*/if(typeof dutyParentHTML===\"function\"){ try{ h+=dutyParentHTML(P.dad?\"dad\":\"mom\",iso); }catch(e){} }/*DUTY_*/\n"
 ],
 [
  "// ⇢ health.js: HEALTHROUT\n// ⇢ health.js: HRTDAY\n// HEALTHPARENTS_END\n// HRTDAYDOOR_START — 🏡 the door for a routine's line on her My day list (2026-12-26; the line itself is HRTDAY, in the Health page's own file). Asked when the page\n// draws, at most every 15 minutes, on her devices only: does she have a routine that belongs on the list? Only then is that file fetched, so a family with no\n// routine downloads nothing more. One read, no listener; saves nothing.\nvar _hrdAsk=0;   // when it last asked\nfunction hrdOk(){ return typeof wpHerOk===\"function\"&&wpHerOk()&&!(typeof kidsDevice===\"function\"&&kidsDevice())&&(typeof areaOn!==\"function\"||areaOn(\"health\")); }\nfunction hrdShowing(){ try{ return tab===\"moms-plan\"&&(!mpSubView||mpSubView===\"plan\")&&!momSchedView; }catch(e){ return false; } }\nfunction hrdMyDay(iso){\n  const none={n:0,done:0,html:''}; if(!hrdOk()) return none;\n  if(typeof hrdRows===\"function\"){ try{ return hrdRows(iso); }catch(e){ return none; } }\n  if(Date.now()-_hrdAsk>9e5&&typeof db!==\"undefined\"&&db&&typeof haLazyLoad===\"function\"){ _hrdAsk=Date.now();\n    db.ref(\"wellness/routines\").once(\"value\").then(function(s){ const L=s.val()||{}; if(!Object.keys(L).some(function(k){ return L[k]&&L[k].offDay!==true; })) return;\n      return haLazyLoad(\"health\").then(function(){ if(hrdShowing()) renderAllSoon(); }); }).catch(function(){ _hrdAsk=0; }); }\n  return none; }\n// HRTDAYDOOR_END\n// MEDREMIND_START — 💊 slice 7 of PLAN_health_category_2026-11-17.md (her \"start those other 9\", 2026-12-05): a dose due shows as a\n",
  "// ⇢ health.js: HEALTHROUT\n// HEALTHPARENTS_END\n// MEDREMIND_START — 💊 slice 7 of PLAN_health_category_2026-11-17.md (her \"start those other 9\", 2026-12-05): a dose due shows as a\n"
 ]
];
function out(s) {
  s = require("./grown_skip_out.js").out(s);   // GROWNSKIP is newer and has a line inside this piece: out first
  if (s.indexOf("// HRTDAYDOOR_START") < 0) return s;
  INDEX.forEach(([now, was], i) => { const at = s.indexOf(now); if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("routine_my_day_out: change " + i + " not found once: " + now.slice(0, 80)); s = s.slice(0, at) + was + s.slice(at + now.length); });
  return s;
}
module.exports = { out, controlChain: "2026-12-29c" };

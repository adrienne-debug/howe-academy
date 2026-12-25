/*
 * test_fixtures/health_fixes_out.js — the Health fixes of 2026-12-24 ("fix those things all go") taken out of index.html: BPAVG (the 7-day blood
 * pressure average), PHASENOW (today's phase) and MEDKID (a kid's own medicines on their tablet). For the tests that rebuild "the tree
 * before" (control_chain.js finds it by its controlChain date). Each pair is [as it is now, as it was]. A tree without them is
 * returned as it is; a change no longer found once throws.
 */
"use strict";
const PAIRS = [
  ["  if(day===_todayDay&&kid!==\"all\"&&kid!==\"mom\"&&tab!==\"kids\"&&typeof mrLineHTML===\"function\"){ try{ h+=mrLineHTML(kid); }catch(e){} }   // 💊 MEDREMIND: the medicine line (not a checklist row)\n",
   "  if(day===_todayDay&&kid!==\"all\"&&kid!==\"mom\"&&typeof mrLineHTML===\"function\"){ try{ h+=mrLineHTML(kid); }catch(e){} }   // 💊 MEDREMIND: the medicine line (not a checklist row)\n"],
  ["  const recent=mwBPRecent(store,today);   // BPAVG\n",
   "  const recent=[];\n  Object.keys(store).sort().slice(-7).forEach(function(d){ [\"am\",\"pm\"].forEach(function(sl){ const r=(store[d]||{})[sl]; if(r) recent.push(r); }); });\n"],
  ["    h+='<div style=\"margin-top:10px;font-size:11.5px;color:var(--muted)\">'+recent.length+' reading'+(recent.length>1?'s':'')+' in the last 7 days — the 7-day average appears at 3.</div>';\n",
   "    h+='<div style=\"margin-top:10px;font-size:11.5px;color:var(--muted)\">'+recent.length+' reading'+(recent.length>1?'s':'')+' so far — the 7-day average appears at 3.</div>';\n"],
  ["//   answer nothing and fetch nothing, exactly as before, but for MEDKID below; Dad's link still opens 💊 Medicines through Mom's Day's door, as in slice 6.\n",
   "//   answer nothing and fetch nothing, exactly as before; Dad's link still opens 💊 Medicines through Mom's Day's door, as in slice 6.\n"],
  ["//   MEDKID (\"fix those things all go\" 2026-12-24): a kid's own tablet (the kid picked in Kids' Corner, Mom mode off) shows and ticks the\n//   medicines a parent marked \"can tap Taken\" for THAT kid, and no others. It reads the short list wellness/medKid/<kid> ({id:true}, kept by\n//   a parent's device, meds.js medKidSync) and, only if it names any, fetches meds.js, which reads just those medicines, one by one. Never\n//   the whole list, another kid's, Mom's or Dad's. Not on the General tablet, a play kiosk, Dad's link or the TV. The line also shows on\n//   Kids' Corner itself (mrCornerHTML), so it is there on a day with no school.\nvar _mrAsked=false, _mkKid=\"\", _mkRef=null, _mkFn=null;\n",
   "var _mrAsked=false;\n"],
  ["function mrOn(){ if(typeof medDueList===\"function\"&&typeof medOn!==\"undefined\"&&medOn) return true;\n  if(!_mrAsked&&mrHere()){ _mrAsked=true; haLazyLoad(\"meds\").then(function(){ medListen(); renderAllSoon(); },function(){ _mrAsked=false; }); }\n",
   "function mrOn(){ if(typeof medDueList===\"function\") return true;\n  if(!_mrAsked&&mrHere()){ _mrAsked=true; haLazyLoad(\"meds\").then(function(){ renderAllSoon(); },function(){ _mrAsked=false; }); }\n"],
  ["function mrLineHTML(k){ if(mrOn()) return medLineHTML(k); if(!mkHere(k)) return \"\"; mkWatch(k); return typeof medLineHTML===\"function\"?medLineHTML(k):\"\"; }\nfunction mrCornerHTML(k){ const sus=!_momSusp; let h=\"\"; try{ if(sus) _momSuspend(); h=mrLineHTML(k); }catch(e){} finally{ if(sus) _momResume(); } return h?'<div style=\"padding:12px 12px 0\">'+h+'</div>':\"\"; }   // drawn as the kid sees it, Mom mode set aside\nfunction mkHere(k){ try{ if(kcKid===null) _kcLoadKid(); return !!k&&kcKid===k&&ROSTER.indexOf(k)>=0&&!momHereReal()&&!_kiosk()&&!_kioskR()&&!_kioskD()&&!lgLite()&&areaOn(\"health\"); }catch(e){ return false; } }\nfunction mkWatch(k){\n  if(_mkKid===k||typeof db===\"undefined\"||!db) return;\n  if(_mkRef) _mkRef.off(\"value\",_mkFn);\n  _mkKid=k; _mkRef=db.ref(\"wellness/medKid/\"+k);\n  _mkFn=function(s){ const ids=Object.keys(s.val()||{}); if(_mkKid!==k||(!ids.length&&typeof medKidFeed!==\"function\")) return;\n    haLazyLoad(\"meds\").then(function(){ if(_mkKid===k) medKidFeed(k,ids); },function(){ if(_mkKid===k) _mkKid=\"\"; }); };\n  _mkRef.on(\"value\",_mkFn);\n}\n",
   "function mrLineHTML(k){ return mrOn()?medLineHTML(k):\"\"; }\n"],
  ["// BPAVG_START — the \"7-day average\" is the last 7 calendar days, today included (\"fix those things all go\" 2026-12-24). It took the last 7\n// days that HAD a reading, so a few weeks of now-and-then readings were averaged together and still called 7-day. Mom's card and Dad's\n// both read it here. Reads only: store = {iso:{am,pm}}, today = the iso day.\nfunction mwBPRecent(store,today){\n  const out=[];\n  Object.keys(store||{}).sort().forEach(function(d){ const n=mwDayDiff(today,d); if(!(n>=0&&n<=6)) return; [\"am\",\"pm\"].forEach(function(sl){ const r=(store[d]||{})[sl]; if(r) out.push(r); }); });\n  return out;\n}\n// BPAVG_END\n",
   ""],
  ["    const nowPh=mwCycleInfo(today);   // PHASENOW (\"fix those things all go\" 2026-12-24): \"You're in your …\" is today's phase, not the last weigh-in's day; the water line below stays on the weigh-in's day\n    let ins=`<b>${nowPh.emoji} You're in your ${nowPh.label.toLowerCase()} phase (day ${nowPh.day}).</b> ${nowPh.note}`;\n",
   "    let ins=`<b>${ci.emoji} You're in your ${ci.label.toLowerCase()} phase (day ${ci.day}).</b> ${ci.note}`;\n"],
  ["    const recent=mwBPRecent(wellnessBP,bpToday);   // BPAVG\n",
   "    const recent=[]; Object.keys(wellnessBP).sort().slice(-7).forEach(d=>{ [\"am\",\"pm\"].forEach(sl=>{ const r=(wellnessBP[d]||{})[sl]; if(r) recent.push(r); }); });\n"],
  ["        if(typeof mrCornerHTML===\"function\") h+=mrCornerHTML(k);   // 💊 MEDREMIND: the medicine line on Kids' Corner, any day (the school-day mirror leaves it out)\n",
   ""],
];
function out(s) {
  if (s.indexOf("// BPAVG_START") < 0) return s;
  PAIRS.forEach(([now, was], i) => { if (s.split(now).length !== 2) throw new Error("health_fixes_out: change " + (i + 1) + " not found once: " + now.slice(0, 80)); s = s.replace(now, () => was); });
  return s;
}
module.exports = { out, controlChain: "2026-12-24" };

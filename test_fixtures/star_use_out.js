/*
 * test_fixtures/star_use_out.js — STARUSE (stars or just check marks, 2026-12-28) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself: the one block, and the lines outside it. A tree without STARUSE_START is returned as it is;
 * a change not found exactly once throws.   require("./test_fixtures/star_use_out.js").out(indexSrc)
 */
"use strict";
const A = "// STARUSE_START", B = "// STARUSE_END\n";
const LINES = [
  ["function nlHas(kid,d){ if(typeof schoolWaits===\"function\"&&!schoolWaits()) return false;/* STARUSE */ try{ if(hhLive.routines===null||hhLive.m", "function nlHas(kid,d){ try{ if(hhLive.routines===null||hhLive.m"],
  ["  if(typeof starUse===\"function\"&&!starUse()) return starPlain((typeof hdRtSteps===\"function\")?hdRtSteps(slot,kid,_l,dayName):_l);   // STARUSE\n", ""],
  ["    db.ref(\"settings/stars\").on(\"value\",s=>{ starCfg=s.val()||{}; if(typeof renderAllSoon===\"function\") renderAllSoon(); });   // STARUSE\n", ""],
  ["    + (ROSTER.indexOf(kid)>=0&&(typeof starUse!==\"function\"||starUse())   /* STARUSE */\n", "    + (ROSTER.indexOf(kid)>=0\n"],
  ["|cap(k)))+'</span><span class=\"kkl-sum\">'+((typeof starUse!==\"function\"||starUse())?'⭐ '+bal+' · ':'')/* STARUSE */+sum+'</span></div>';\n", "|cap(k)))+'</span><span class=\"kkl-sum\">⭐ '+bal+' · '+sum+'</span></div>';\n"],
  ["    msg=\"🎉 \"+cap(t.who)+\" finished the day!\"+((typeof spinUse!==\"function\"||spinUse())?\" Bonus spin!\":\"\");\n", "    msg=\"🎉 \"+cap(t.who)+\" finished the day! Bonus spin!\";\n"],
  ["  if(typeof spinUse===\"function\"&&!spinUse()) canSpin=false;   // STARUSE: no spins in this family, the words still show\n", ""],
  ["  if(pts>0&&typeof starUse===\"function\"&&!starUse()) return null;   // STARUSE: just check marks, nothing pays\n", ""],
  ["  const glow=s.nudge||s.newBest, owed=(typeof starUse!==\"function\"||starUse())?(s.owed||[]).length:0;   // STARUSE\n", "  const glow=s.nudge||s.newBest, owed=(s.owed||[]).length;\n"],
  ["      +((typeof starUse!==\"function\"||starUse())/* STARUSE */&&streaks.some(function(st){ return (S[st.", "      +(streaks.some(function(st){ return (S[st."],
  ["  if(typeof starUse!==\"function\"||starUse())   // STARUSE\n", ""],
  ["function rtBonusFor(slot,kid){ if(typeof starUse===\"function\"&&!starUse()) return 0;/* STARUSE */ const v=routineBonus&&routineBonus[slot]", "function rtBonusFor(slot,kid){ const v=routineBonus&&routineBonus[slot]"],
  ["  if(typeof starUseHTML===\"function\") h+=starUseHTML();   // STARUSE\n", ""],
  ["      +'<div style=\"font-size:18px;font-weight:800;color:'+col+'\">'+((typeof starUse!==\"function\"||starUse())?'\\u2B50 '+bal:'Today')/* STARUSE */+'</div>'\n", "      +'<div style=\"font-size:18px;font-weight:800;color:'+col+'\">\\u2B50 '+bal+'</div>'\n"],
  ["    const spinLeft=((typeof spinUse!==\"function\")||spinUse())/* STARUSE */&&cards.length>0&&cardsDone<cards.length&&", "    const spinLeft=cards.length>0&&cardsDone<cards.length&&"],
  ["    const _su=(typeof starUse!==\"function\")||starUse();   // STARUSE: just check marks → no bank, store or grabs here\n    if(!_su) h+='<div style=\"padding:12px 14px;background:linear-gradient(135deg,'+col+','+_kcTint(col,0.35)+');color:#fff;font-size:'+(big?'20px':'17px')+';font-weight:800\">Today</div>'; else\n", ""],
  ["    if(_su) h+='<div style=\"display:flex;gap:6px;pad", "    h+='<div style=\"display:flex;gap:6px;pad"],
  ["-weight:600\">'+((kcCalGet(k)===\"today\")?((typeof starUse!==\"function\"||starUse())/* STARUSE */?'Your day, your stars, your school.':'Your day, your school.'):(kcCalGet(k)===\"drills\")?'Your study ca", "-weight:600\">'+((kcCalGet(k)===\"today\")?'Your day, your stars, your school.':(kcCalGet(k)===\"drills\")?'Your study ca"],
  ["  if(kid!==\"all\"&&kid!==\"mom\"&&((typeof starUse!==\"function\")||starUse())){   // STARUSE\n", "  if(kid!==\"all\"&&kid!==\"mom\"){\n"],
  ["function mlReady(kid){ if(typeof schoolWaits===\"function\"&&!schoolWaits()) return !mlOff(kid);/* STARUSE */ try{ return !!morningComplete(kid,_today", "function mlReady(kid){ try{ return !!morningComplete(kid,_today"]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("star_use_out: the STARUSE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach(l => { if (s.split(l[0]).length !== 2) throw new Error("star_use_out: not found once: " + l[0].slice(0, 80)); s = s.replace(l[0], () => l[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31f" };

/*
 * test_fixtures/coop_late_out.js — COOPLATE (a co-op they leave for after school has begun, 2026-12-28) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself: the one block, and the lines outside it. A tree without COOPLATE_START is returned as it is;
 * a change not found exactly once throws.   require("./test_fixtures/coop_late_out.js").out(indexSrc)
 */
"use strict";
const A = "// COOPLATE_START", B = "// COOPLATE_END\n";
const LINES = [
  ["kids.indexOf(kid)>=0) out.push(_s.w); } if(iso&&typeof coopLateWins===\"function\") coopLateWins(kid,iso).forEach(w=>out.push(w)); return out; }   // 🧑 SITLATE · 🏫 COOPLATE\n", "kids.indexOf(kid)>=0) out.push(_s.w); } return out; }   // 🧑 SITLATE\n"],
  ["(dn):ds))>0) return true; if(typeof coopLateWins===\"function\"&&coopLateWins(kid,(typeof routineDateISO===\"function\"?routineDateISO(dn):ds)).length) return true; if(typeof coopFullDayFor===\"function\"&&coopFullDayFor(", "(dn):ds))>0) return true; if(typeof coopFullDayFor===\"function\"&&coopFullDayFor("],
  ["<<<<<<< HEAD\n  if(ds&&typeof coopLateWins===\"function\"&&coopLateWins(kid,ds).some(function(w){ return startMin>=w[0]&&startMin<w[1]; })) return false;   // 🏫 COOPLATE: out just then\n  if(ds&&typeof momAwayKid===\"function\"&&momAwayKid(kid,ds).some(function(w){ return startMin>=w[0]&&w[1]-startMin>60; })) return false;   // 👩 MOMAWAY: away for over an hour from the start, so the others don't wait (a shorter wait moves the block)\n=======\n", ""],
  [">>>>>>> claude/afternoon-sitter\n", ""],
  ["try{ return (coopTimedEndMin(k,ds)||0)>0||(typeof coopLateWins===\"function\"&&coopLateWins(k,ds).length>0); }catch(e){ return false; } });\n", "try{ return (coopTimedEndMin(k,ds)||0)>0; }catch(e){ return false; } });\n"],
  ["|[]).indexOf(kid)>=0&&_coopHasDate(c,ds)&&!(typeof coopLateWin===\"function\"&&coopLateWin(c,ds))){ const e=toMin(c.end||\"12:00 PM\"); if(", "|[]).indexOf(kid)>=0&&_coopHasDate(c,ds)){ const e=toMin(c.end||\"12:00 PM\"); if("],
  [":var(--muted);margin:2px 0 10px\">School is planned around these hours: before “Out from” when you leave after school starts, and after “Back by”.</div>';\n", ":var(--muted);margin:2px 0 10px\">School work is scheduled after “Back by” on these dates.</div>';\n"],
  ["    if(typeof coopLateWins===\"function\"){ const _cl=coopLateWins(kid,iso); if(_cl.length) z.off=tocLoss(_cl,st,en,r.lunchStart||0,r.lunchEnd||0); }   // 🏫 COOPLATE: the minutes they are out\n", ""],
  ["    return {school:true,st:st,en:en,ls:r.lunchStart||0,le:r.lunchEnd||0,fam:fam+(z.off||0),planned:planned};\n", "    return {school:true,st:st,en:en,ls:r.lunchStart||0,le:r.lunchEnd||0,fam:fam,planned:planned};\n"]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("coop_late_out: the COOPLATE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach(l => { if (s.split(l[0]).length !== 2) throw new Error("coop_late_out: not found once: " + l[0].slice(0, 80)); s = s.replace(l[0], () => l[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31c" };

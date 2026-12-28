/*
 * test_fixtures/sitter_late_out.js — SITLATE (a sitter who comes after school has begun, 2026-12-28) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself: the one block, and the lines outside it. A tree without SITLATE_START is returned as it is;
 * a change not found exactly once throws.   require("./test_fixtures/sitter_late_out.js").out(indexSrc)
 */
"use strict";
const A = "// SITLATE_START", B = "// SITLATE_END\n";
const LINES = [
  ["ayKid(kid,iso).forEach(w=>out.push(w)); if(iso&&typeof sitLateOn===\"function\"){ const _s=sitLateOn(iso); if(_s&&_s.kids.indexOf(kid)>=0) out.push(_s.w); } return out; }   // 🧑 SITLATE\n", "ayKid(kid,iso).forEach(w=>out.push(w)); return out; }   // 👩 MOMAWAY: a child's own weekly time\n"],
  ["  if(typeof sitLateOn===\"function\"){ const _s=sitLateOn(iso); if(_s) out.push({s:_s.w[0],e:_s.w[1],label:\"Sitter\"}); }   // 🧑 SITLATE\n", ""],
  ["        const sitRet=isSit?sitBack(dn,toMin(_rmag[\"mom_return_\"+dn]||_rmag.mom_return||\"2:00 PM\")):0;   // 🧑 SITLATE\n", "        const sitRet=isSit?toMin(_rmag[\"mom_return_\"+dn]||_rmag.mom_return||\"2:00 PM\"):0;\n"],
  ["    const useSitter=!!(mag.days&&mag.days.indexOf(dn)>=0&&sitBack(dn,1));   // 🧑 SITLATE\n", "    const useSitter=!!(mag.days&&mag.days.indexOf(dn)>=0);\n"],
  ["    const sitterReturn=isSitterDay?sitBack(dn,toMin(mag[\"mom_return_\"+dn]||mag.mom_return||\"2:00 PM\")):0;   // 🧑 SITLATE\n", "    const sitterReturn=isSitterDay?toMin(mag[\"mom_return_\"+dn]||mag.mom_return||\"2:00 PM\"):0;\n"],
  ["ata.babysitter.days.indexOf(d||t.day)>=0&&sitBack(d||t.day,1));   // 🧑 SITLATE\n", "ata.babysitter.days.indexOf(d||t.day)>=0);\n"],
  ["    return sitBack(d,toMin(mag[\"mom_return_\"+d]||mag.mom_return||\"2:00 PM\"));   // 🧑 SITLATE\n", "    return toMin(mag[\"mom_return_\"+d]||mag.mom_return||\"2:00 PM\");\n"],
  ["  const _sitW=(dayConfig.isSitter&&dayConfig.dateStr&&typeof sitLate===\"function\")?sitLate(dayConfig.schoolStart,dayConfig.sitterStart,dayConfig.sitterEnd):null;   // 🧑 SITLATE: her hours are a window, below\n  const isSitter=dayConfig.isSitter&&!_sitW;\n", "  const isSitter=dayConfig.isSitter;\n"],
  ["  if(dayConfig.dateStr&&typeof sitLate===\"function\"){ _sitGen={map:{},kids:withSitter,st:dayConfig.schoolStart}; if(_sitW) _sitGen.map[dayName]={start:fromMin(_sitW[0]),end:fromMin(_sitW[1])}; }   // 🧑 SITLATE: the day being built, never the board's\n", ""],
  ["  if(typeof sitLate===\"function\") _sitGen=null;   // 🧑 SITLATE\n", ""],
  ["  if(typeof sitLate===\"function\") _sitGen={map:config.babysitter||config.maggie||{},kids:config.withSitter||[]};   // 🧑 SITLATE: the balancer's room\n", ""],
  ["  if(typeof sitLate===\"function\") _sitGen=null;\n", ""]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("sitter_late_out: the SITLATE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach(l => { if (s.split(l[0]).length !== 2) throw new Error("sitter_late_out: not found once: " + l[0].slice(0, 80)); s = s.replace(l[0], () => l[1]); });
  return s;
}
module.exports = { out, controlChain: "2026-12-31b" };

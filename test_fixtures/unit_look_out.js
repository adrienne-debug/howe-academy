/*
 * test_fixtures/unit_look_out.js — UNITLOOK (the Units page and a unit's page, one child at a time, 2026-12-29) taken out of this tree,
 * for a test that rebuilds "the app before" from the tree itself, or that reads the older page the block falls back to: the marked
 * block is cut out and its hook lines are put back. A tree without UNITLOOK_START is returned as it is; a change that is no longer
 * found throws (rebuild this file from the diff of those lines).
 *   require("./test_fixtures/unit_look_out.js").out(indexSrc)
 */
"use strict";
const LINES = [
 [
  "function utsFamilyHTML(isMom,noShared){   // UNITLOOK: noShared = without the by-kid list under it (Everyone shows each child's stage on every unit)\n",
  "function utsFamilyHTML(isMom){\n"
 ],
 [
  "  const shared=noShared?[]:utsUnits().filter(u=>utsPointers(u.id).some(p=>p.kind===\"fam\")||utsRoster().filter(k=>(u.enrolled||{})[k]).length>=2);\n",
  "  const shared=utsUnits().filter(u=>utsPointers(u.id).some(p=>p.kind===\"fam\")||utsRoster().filter(k=>(u.enrolled||{})[k]).length>=2);\n"
 ],
 [
  "function nukFocus(){ if(typeof ulkFocus===\"function\"){ const f=ulkFocus(); if(f!==undefined) return f; }   // UNITLOOK: the child picked on the unit's own page\n  try{ const r=utsRoster(); return (typeof utsTab===\"string\"&&r.indexOf(utsTab)>=0)?utsTab:null; }catch(e){ return null; } }\n",
  "function nukFocus(){ try{ const r=utsRoster(); return (typeof utsTab===\"string\"&&r.indexOf(utsTab)>=0)?utsTab:null; }catch(e){ return null; } }\n"
 ],
 [
  "  const done=()=>{ unitStudies[id]=u; if(typeof envHydrateAll===\"function\") envHydrateAll(); const el=document.getElementById(\"content\"); if(el) renderUnits(el); if(typeof ulkAdded===\"function\") ulkAdded(id); };   // 🌿 ENVUNIT · UNITLOOK: ＋ Add goes on to that child's start\n",
  "  const done=()=>{ unitStudies[id]=u; if(typeof envHydrateAll===\"function\") envHydrateAll(); const el=document.getElementById(\"content\"); if(el) renderUnits(el); };   // 🌿 ENVUNIT\n"
 ],
 [
  "  if(typeof ulkPageHTML===\"function\"){ con.innerHTML=_fr+ulkPageHTML(); return; }   // UNITLOOK: one child at a time (without it, the page below)\n",
  ""
 ],
 [
  "  const P=(typeof ulkUnitHTML===\"function\")?{decks:[]}:null, cut=n=>{ if(P){ if(n) P[n]=(P[n]||\"\")+h; h=''; } };   // UNITLOOK: the page's pieces by name (cut() drops what the new page draws itself)\n",
  ""
 ],
 [
  "    cut();\n",
  ""
 ],
 [
  "    cut(\"kids\");\n",
  ""
 ],
 [
  "    cut(\"nb\");\n",
  ""
 ],
 [
  "    cut(\"week\");\n",
  ""
 ],
 [
  "    cut(\"pics\");\n",
  ""
 ],
 [
  "    if(typeof laGrowHtml===\"function\") h+=laGrowHtml(u,esc);   // LAGROW: ＋ Grow Language Arts (Language Arts unit only, 2026-11-02)\n    cut(\"set\");\n",
  "    if(typeof laGrowHtml===\"function\") h+=laGrowHtml(u,esc);   // LAGROW: ＋ Grow Language Arts (Language Arts unit only, 2026-11-02)\n"
 ],
 [
  "    cut(\"print\");\n",
  ""
 ],
 [
  "    cut(\"new\");\n",
  ""
 ],
 [
  "    if(typeof udelHtml===\"function\") h+=udelHtml(u,esc);   // UNITDEL: 🗑 Delete unit (a Builder unit nothing uses, two taps)\n    cut(\"set\");\n",
  "    if(typeof udelHtml===\"function\") h+=udelHtml(u,esc);   // UNITDEL: 🗑 Delete unit (a Builder unit nothing uses, two taps)\n"
 ],
 [
  "  }\n  cut();\n",
  "  }\n"
 ],
 [
  "  cut(\"tests\");\n",
  ""
 ],
 [
  "  cut(\"sing\");\n  const _calm=!P&&!!(u.starter&&enrolledKids.length);   // UNITLOOK: its Speed rounds fold already holds them\n",
  "  const _calm=!!(u.starter&&enrolledKids.length);\n"
 ],
 [
  "  cut(u.starter?\"speed\":\"next\");\n",
  ""
 ],
 [
  "  cut(\"speed\");\n",
  ""
 ],
 [
  "  cut(\"acts\");\n",
  ""
 ],
 [
  "  cut(\"plan\");\n",
  ""
 ],
 [
  "  cut(\"prep\");\n",
  ""
 ],
 [
  "  cut(\"days\");\n",
  ""
 ],
 [
  "    if(P){ P.decks.push({key:d.key,n:(d.cards||[]).length,h:h}); h=''; }\n",
  ""
 ],
 [
  "  if(P) return ulkUnitHTML(u,P,isMom);\n",
  ""
 ]
];
function out(s) {
  const A = "// UNITLOOK_START", B = "// UNITLOOK_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("unit_look_out: UNITLOOK is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  for (let i = LINES.length - 1; i >= 0; i--) { const L = LINES[i], at = s.indexOf(L[0]);
    if (at < 0 || s.indexOf(L[0], at + 1) >= 0) throw new Error("unit_look_out: change " + i + " not found once: " + L[0].slice(0, 80));
    s = s.slice(0, at) + L[1] + s.slice(at + L[0].length); }
  if (/\bulk[A-Z]|UNITLOOK/.test(s)) throw new Error("unit_look_out: something of UNITLOOK is left");
  return s;
}
module.exports = { out, controlChain: "2027-01-04u" };

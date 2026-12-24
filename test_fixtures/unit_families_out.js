/*
 * test_fixtures/unit_families_out.js — UNITFAM (the Units tab and the 📚 Starter units list grouped under family names,
 * 2026-12-24) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. The change is the one
 * block, put back to nothing (START line through END line), plus its six guarded hook lines in UNITSTAB and _starterUnitsHtml,
 * each put back to the line it was. A tree without UNITFAM_START is returned as it is; anything not found exactly once throws.
 *   require("./test_fixtures/unit_families_out.js").out(indexSrc)
 */
"use strict";
const A = "// UNITFAM_START", B = "// UNITFAM_END\n";
const HOOKS = [   // [the text now, the text before]
  ["  if(typeof ufamLibraryHTML===\"function\") h+=ufamLibraryHTML(units,isMom);   // 🗂 UNITFAM: the units under their family names\n  else [[\"ours\",\"Ours\"]", "  [[\"ours\",\"Ours\"]"],
  ["  const units=(typeof ufamOrder===\"function\")?ufamOrder(utsUnits()):utsUnits(), mine=units.filter(u=>(u.enrolled||{})[kid]), others=units.filter(u=>!(u.enrolled||{})[kid]);   // 🗂 UNITFAM: in family order\n", "  const units=utsUnits(), mine=units.filter(u=>(u.enrolled||{})[kid]), others=units.filter(u=>!(u.enrolled||{})[kid]);\n"],
  ["  mine.forEach((u,_fi)=>{ if(typeof ufamHeadAt===\"function\") h+=ufamHeadAt(mine,_fi,true);   // 🗂 UNITFAM\n", "  mine.forEach(u=>{\n"],
  ["  others.forEach((u,_fi)=>{ if(typeof ufamHeadAt===\"function\") h+=ufamHeadAt(others,_fi,true);   // 🗂 UNITFAM\n    const staged=", "  others.forEach(u=>{ const staged="],
  ["  let ids=Object.keys(STARTER_UNITS).filter(id=>!(unitStudies||{})[id]);\n  if(!ids.length) return \"\";\n  if(typeof ufamStarterIds===\"function\") ids=ufamStarterIds(ids);   // 🗂 UNITFAM: in family order\n", "  const ids=Object.keys(STARTER_UNITS).filter(id=>!(unitStudies||{})[id]);\n  if(!ids.length) return \"\";\n"],
  ["  ids.forEach((id,_fi)=>{ const u=STARTER_UNITS[id]();\n    if(typeof ufamStarterHead===\"function\") h+=ufamStarterHead(ids,_fi);   // 🗂 UNITFAM: the family's name where it changes\n", "  ids.forEach(id=>{ const u=STARTER_UNITS[id]();\n"]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("unit_families_out: the UNITFAM block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  HOOKS.forEach((h, i) => {
    const at = s.indexOf(h[0]);
    if (at < 0 || s.indexOf(h[0], at + 1) >= 0) throw new Error("unit_families_out: hook " + i + " is not found once");
    s = s.slice(0, at) + h[1] + s.slice(at + h[0].length);
  });
  return s;
}
module.exports = { out, HOOKS, controlChain: "2026-12-24u" };

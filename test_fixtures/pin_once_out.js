/* test_fixtures/pin_once_out.js — this tree with PINONCE (2026-12-25) taken out. A tree without it is returned as it is. */
"use strict";
function out(s) {
  if (s.indexOf("// PINONCE_START") < 0) return s;
  const r = (a, b, n) => { if (s.split(a).length - 1 !== n) throw new Error("pin_once_out: expected " + n + " of " + a.slice(0, 60)); s = s.split(a).join(b); };
  const i = s.indexOf("// PINONCE_START"), e = "// PINONCE_END\n", j = s.indexOf(e, i);
  if (j < 0) throw new Error("pin_once_out: no PINONCE_END");
  s = s.slice(0, i) + s.slice(j + e.length);
  r('  if(momDayHere()){ ptsEditUnlocked="md"; renderAll(); return; }   // PINONCE\n', "", 1);
  r('  if(momDayHere()){ attEditUnlocked="md"; renderAll(); return; }   // PINONCE\n', "", 1);
  r("if(!pinOnceOpen(ptsEditUnlocked)){", "if(!ptsEditUnlocked){", 2);
  r("const editing=pinOnceOpen(attEditUnlocked);   // PINONCE", "const editing=attEditUnlocked;", 1);
  return s;
}
module.exports = { out, controlChain: "2026-12-25" };

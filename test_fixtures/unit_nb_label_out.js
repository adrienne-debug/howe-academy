/*
 * test_fixtures/unit_nb_label_out.js — UNITNBLABEL (the Units tab says "own pages" instead of "notebook
 * off", 2026-12-25) taken out of this tree, for a test that rebuilds "the app before" from the tree itself: the marked block
 * is cut out and the three lines it changed in the Units tab are put back. A tree without UNITNBLABEL_START is returned as
 * it is; a change that is no longer found throws.
 *   require("./test_fixtures/unit_nb_label_out.js").out(indexSrc)
 */
"use strict";
const LINES = [
  ["title=\"'+utsEsc(unblTip(u))+'\" style=\"flex-shrink:0;", "title=\"In the kids\\u2019 printed notebooks\" style=\"flex-shrink:0;"],
  ["color:'+(nbOn?'#15803d':unblOwn(u)?'#374151':'#b45309')+';font-size:10.5px;font-weight:700;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">\\u{1F4D3} '+(nbOn?'on':unblOwn(u)?'own pages':'off')+'</button>';   // 📓 UNITNBLABEL: a path the notebook's own pages follow does not read \"off\"\n  else if(!nbOn&&!unblOwn(u)) h+=",
   "color:'+(nbOn?'#15803d':'#b45309')+';font-size:10.5px;font-weight:700;cursor:pointer;font-family:\\'DM Sans\\',sans-serif\">\\u{1F4D3} '+(nbOn?'on':'off')+'</button>';\n  else if(!nbOn) h+="],
  ["background:'+((u.nbInsert!==false||unblOwn(u))?'#f0fdf4':'#f3f4f6')+';color:'+((u.nbInsert!==false||unblOwn(u))?'#15803d':'#9ca3af')+';font-size:10.5px;font-weight:700\">\\u{1F4D3} '+(unblOwn(u)?'notebook: own pages':'notebook '+(u.nbInsert!==false?'on':'off'))+(nbDays.length?",
   "background:'+(u.nbInsert!==false?'#f0fdf4':'#f3f4f6')+';color:'+(u.nbInsert!==false?'#15803d':'#9ca3af')+';font-size:10.5px;font-weight:700\">\\u{1F4D3} notebook '+(u.nbInsert!==false?'on':'off')+(nbDays.length?"]
];
function out(s) {
  const A = "// UNITNBLABEL_START", B = "// UNITNBLABEL_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("unit_nb_label_out: UNITNBLABEL is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach((L, i) => { const at = s.indexOf(L[0]); if (at < 0 || s.indexOf(L[0], at + 1) >= 0) throw new Error("unit_nb_label_out: change " + i + " not found once");
    s = s.slice(0, at) + L[1] + s.slice(at + L[0].length); });
  if (/unbl[A-Z]|_unblShip|UNITNBLABEL/.test(s)) throw new Error("unit_nb_label_out: something of UNITNBLABEL is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-28t" };

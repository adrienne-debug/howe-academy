/*
 * test_fixtures/savings_cover_out.js — SAVCOVER (stars taken away come out of savings when spending doesn't have enough;
 * her words 2026-12-15, "Automatic ones too") taken out of index.html, for the control tests that compare this tree with
 * the tree it grew from byte for byte. Pieces: the SAVCOVER block, the sentence in the SAVINGS header comment, and the
 * tagged calls (bankDirect, bankDirectRemove, the three "not done" lines, the household job line, the false check-off
 * line, the ➖ dock + its toast, Mom's 🗑 on a give, the two statement labels). A tree without the feature is returned as it is.
 */
"use strict";
const G = 'typeof savCover==="function"';
const UNDO = [   // [text now, text before, how many times]
  ['  if(pts<0&&' + G + ') savCover(kid,-pts);   // 🐷 SAVCOVER\n', '', 1],
  ['  if(_bw&&!_bw.held&&_bw.amount>0&&' + G + ') savCover(kid,_bw.amount);   // 🐷 SAVCOVER: pay taken back\n', '', 1],
  ['bank[kid].adjustments[bid]=ln; if(' + G + ') savCover(kid,-ln.amount); };', 'bank[kid].adjustments[bid]=ln; };', 3],
  ['.set(ln); if(' + G + ') savCover(m.who,-ln.amount); },false)', '.set(ln); },false)', 1],
  ['.set(A[id]); if(' + G + ') savCover(kid,n); }', '.set(A[id]); }', 1],
  ['  const _cv=(sign<0&&' + G + ')?savCover(kid,amt):0;   // 🐷 SAVCOVER\n', '', 1],
  ['+cap(kid)+(_cv?" · "+_cv.toLocaleString()+" ⭐ came from savings":""));', '+cap(kid));', 1],
  ['  const _was=(bank[kid]&&bank[kid].adjustments&&bank[kid].adjustments[id])||null;   // 🐷 SAVCOVER\n', '', 1],
  ['  if(_was&&!_was.held&&_was.amount>0&&' + G + ') savCover(kid,_was.amount);\n', '', 1],
  ['note:r.cover?SAV_COVER_NOTE:"From savings",', 'note:"From savings",', 1],
  ["(savIsCover(kid,e.id)?'➖ Covered stars taken away':'↩ To spending'+(e.status===\"pending\"?' ⏳':'')));", "'↩ To spending'+(e.status===\"pending\"?' ⏳':''));", 1],
  ["after it, so interest already earned never changes. The store can't spend it. Stars taken away come out of\n" +
   "// spending first and savings covers only what spending can't (SAVCOVER below, 2026-12-15; before that a dock\n" +
   "// never touched savings and spending went below zero).",
   "after it, so interest already earned never changes. Docks never touch savings; the store can't spend it.", 1],
];
function out(s) {
  const A = "// SAVCOVER_START", B = "// SAVCOVER_END\n";
  if (s.indexOf(A) < 0) return s;
  const i0 = s.indexOf(A), i1 = s.indexOf(B, i0);
  if (i1 < 0) throw new Error("savings_cover_out: the block's end was not found");
  s = s.slice(0, i0) + s.slice(i1 + B.length);
  UNDO.forEach(function (u, k) {
    const n = s.split(u[0]).length - 1;
    if (n !== u[2]) throw new Error("savings_cover_out: piece " + (k + 1) + " found " + n + "×, expected " + u[2]);
    s = s.split(u[0]).join(u[1]);
  });
  if (/savCover|savIsCover|SAV_COVER_NOTE|SAVCOVER/.test(s)) throw new Error("savings_cover_out: the change was not taken out whole");
  return s;
}
module.exports = { out, UNDO, controlChain: "2026-12-15" };

/*
 * test_fixtures/grid_end_was_out.js — GRIDENDWAS (the Grid's end line reads "ends Jun 2 · was May 18" instead of a lesson
 * count, her "yes lets do that fix" 2026-12-15) taken out of index.html, giving back the GRIDENDLIVE lines exactly, for the
 * control tests that compare this tree with the tree it grew from byte for byte. It changes lines GRIDENDLIVE wrote, so its
 * controlChain is later ("2026-12-15b") and it comes out first. A tree without the feature is returned as it is.
 */
"use strict";
const NEW = '      const _bt=String(s.pacing.builtThrough);\n'
  + '      const iso=(_lv&&_lv>=cbTodayISO())?_lv:_bt;\n'
  + '      let text="ends "+gvEndFmt(iso), color="var(--muted)", was="";\n'
  + '      if(iso!==_bt){ was=_bt; text+=" · was "+gvEndFmt(_bt); color=iso>_bt?"#b45309":"#15803d"; }   // GRIDENDWAS\n'
  + '      r={iso:iso,text:text,color:color,behind:0,ahead:0,was:was};\n';
const OLD = '      const iso=(_lv&&_lv>=cbTodayISO())?_lv:String(s.pacing.builtThrough);\n'
  + '      const p=(typeof planPace==="function"&&planPace(kid,sk))||{}; const behind=parseInt(p.behind,10)||0, ahead=parseInt(p.ahead,10)||0;\n'
  + '      let text="ends "+gvEndFmt(iso), color="var(--muted)";\n'
  + '      if(behind>0){ text+=" · "+behind+" behind"; color="#b45309"; }\n'
  + '      else if(ahead>0){ text+=" · "+ahead+" ahead"; color="#15803d"; }\n'
  + '      r={iso:iso,text:text,color:color,behind:behind,ahead:ahead};\n';
function out(s) {
  if (s.indexOf("GRIDENDWAS") < 0) return s;
  if (s.split(NEW).length !== 2) throw new Error("grid_end_was_out: the changed lines were not found whole");
  s = s.replace(NEW, OLD).replace(/^\/\/ GRIDENDWAS \(her "yes lets do that fix" 2026-12-15\)[^\n]*\n(?:\/\/[^\n]*\n){4}/m, "");
  if (s.indexOf("GRIDENDWAS") >= 0) throw new Error("grid_end_was_out: the comment was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-15b" };

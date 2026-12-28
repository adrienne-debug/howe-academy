/*
 * test_fixtures/one_grade_out.js — ONEGRADE (🎓 one grade for the whole app, 2026-12-28) taken out of index.html (one marked block and the lines
 * that use it), for the control tests that rebuild "the app before" from the tree itself. A tree without it is returned as it is; a change no
 * longer found once throws.
 *   require("./test_fixtures/one_grade_out.js").out(indexSrc)
 */
"use strict";
const IX = [
 [
  "    const g=String((k.grade==null||k.grade===\"\")?((typeof haGradeKey===\"function\")?haGradeKey(kid):\"\"):k.grade).trim().toUpperCase();   // 🎓 ONEGRADE\n",
  "    const g=String(k.grade==null?\"\":k.grade).trim().toUpperCase();\n"
 ],
 [
  "  const g=String(k.grade||((typeof haGradeKey===\"function\")?haGradeKey(kid):\"\")||\"\").trim().toUpperCase();   // 🎓 ONEGRADE\n",
  "  const g=String(k.grade||\"\").trim().toUpperCase();\n"
 ],
 [
  "  if(!key&&typeof nbNameGrade===\"function\"){ key=nbNameGrade(kid); from=\"name\"; }   // 🎓 ONEGRADE: nothing saved, but the notebook is called \"(4th …)\"\n",
  ""
 ],
 [
  "  const nm=(ov||fam)?null:nbLevelGrade(kid), byNm=!!(nm&&nm.from===\"name\");   // 🎓 ONEGRADE\n  const opts=[[\"\",byNm?nm.short+\", from the notebook’s name\":\"follows the Family grade (\"+(fam?nbLvShort(fam):\"none set\")+\")\"]].concat(NB_LEVEL_CHOICES.map(k=>[k,nbLvShort(k)]))\n",
  "  const opts=[[\"\",\"follows the Family grade (\"+(fam?nbLvShort(fam):\"none set\")+\")\"]].concat(NB_LEVEL_CHOICES.map(k=>[k,nbLvShort(k)]))\n"
 ],
 [
  "    (!ov&&!fam&&!byNm?'<div style=\"font-size:10.5px;color:var(--muted);line-height:1.4;margin-top:3px\">No grade is set on Settings ▸ Family yet, so the pages print as they always have.</div>':'')+\n",
  "    (!ov&&!fam?'<div style=\"font-size:10.5px;color:var(--muted);line-height:1.4;margin-top:3px\">No grade is set on Settings ▸ Family yet, so the pages print as they always have.</div>':'')+\n"
 ],
 [
  "  let g=\"\", g0=\"\"; try{ const lv=nbLevelGrade(kid); if(lv&&NB_LEVEL_CHOICES.indexOf(lv.key)>=0){ g=lv.key; if(lv.from!==\"before\"&&lv.from!==\"name\") g0=g; } }catch(e){}   // SVYBOOKS: a grade the app knows only from the child's record is filled in too, and saved like a picked one\n",
  "  let g=\"\", g0=\"\"; try{ const lv=nbLevelGrade(kid); if(lv&&NB_LEVEL_CHOICES.indexOf(lv.key)>=0){ g=lv.key; if(lv.from!==\"before\") g0=g; } }catch(e){}   // SVYBOOKS: a grade the app knows only from the child's record is filled in too, and saved like a picked one\n"
 ],
 [
  "  try{ const L=(typeof ROSTER_DEF!==\"undefined\"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[]; const k=L.find(x=>x&&x.id===kid); const g=(k&&k.grade)||((k&&typeof haGradeKey===\"function\")?haGradeKey(kid):\"\");   // 🎓 ONEGRADE\n",
  "  try{ const L=(typeof ROSTER_DEF!==\"undefined\"&&Array.isArray(ROSTER_DEF))?ROSTER_DEF:[]; const k=L.find(x=>x&&x.id===kid); const g=k&&k.grade;\n"
 ]
];
function out(s) {
  const S = "// ONEGRADE_START", E = "// ONEGRADE_END\n", a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf(S, a + 1) >= 0) throw new Error("one_grade_out: ONEGRADE is not one marked block");
  s = s.slice(0, a) + s.slice(b + E.length);
  IX.forEach(([now, before]) => { if (/svyKidDraft|SVYBOOKS/.test(now) && s.indexOf("function svyKidDraft(") < 0) return;   // Set up school taken out already
    const at = s.indexOf(now); if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("one_grade_out: not there once — " + now.trim().slice(0, 80)); s = s.slice(0, at) + before + s.slice(at + now.length); });
  if (s.indexOf("ONEGRADE") >= 0) throw new Error("one_grade_out: a trace of ONEGRADE is left");
  return s;
}
module.exports = { out, controlChain: "2027-01-01b" };

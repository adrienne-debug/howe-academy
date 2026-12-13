/*
 * test_fixtures/nb_aamall_out.js — NBAAMALL (🙋 the All About Me personal-info form for every child on a shared notebook,
 * 2026-12-13) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. [the text now, the text
 * before]. A tree without NBAAMALL is returned as it is; a change that is no longer found throws (rebuild this file from the diff).
 *   require("./test_fixtures/nb_aamall_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [["  let formHtml=\"\";\n  // NBAAMALL_START — 🙋 the personal-info form for every child whose notebook prints an All About Me page (2026-12-13): Lincoln,\n  // Ellis and Lucy as before, plus any child Mom has put on a shared notebook (notebooks.js NB_TYPES: 🤖 4th grade, 📚 7th–8th,\n  // and 📚 1st–2nd once its All About Me page lands) whose pages list All About Me, so their page prints filled in instead of\n  // blank. Same form and the same Save info as theirs (notebookPersonal); a 📓 Starter or Pre-K notebook has no All About Me page,\n  // so those kids keep the \"no personal info needed\" line.\n  const nbAamOn=!!(meta.aam||(meta.generic&&typeof nbTypeOf===\"function\"&&nbTypeOf(sel)&&typeof nbLookOpts===\"function\"&&((nbLookOpts(sel)||{}).extraPages||[]).some(p=>p&&p.key===\"allAboutMe\")));\n  // NBAAMALL_END\n  if(nbAamOn){\n", "  let formHtml=\"\";\n  if(meta.aam){\n"]];
function out(s) {
  if (s.indexOf("// NBAAMALL_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("nb_aamall_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out };

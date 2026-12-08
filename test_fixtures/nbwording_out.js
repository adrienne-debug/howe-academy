/*
 * test_fixtures/nbwording_out.js — NBWORDING (three notebook wording slips, Mom's "Yes, fix them" 2026-12-07) taken out of
 * index.html, for the tests that rebuild "the tree the branch grew from" (test_kitchen_room.js, test_drill_pause.js). Its one
 * piece in index.html is the nbPkKidLabel block just above nbKidLabel plus nbKidLabel's first line; taking them out gives back
 * the source exactly as it was (test_nb_wording.js checks this). A tree without NBWORDING comes back unchanged.
 *   const NBWO=require("./test_fixtures/nbwording_out.js").out; NBWO(indexSrc)
 */
"use strict";
const HEAD = "// NBWORDING: a kid with no notebook of their own";
const NEWL = 'function nbKidLabel(kid,label){ label=nbPkKidLabel(kid,label); const lv=nbLevelGrade(kid); if(!lv||lv.from==="before"||typeof label!=="string") return label;   // NBWORDING\n';
const OLDL = 'function nbKidLabel(kid,label){ const lv=nbLevelGrade(kid); if(!lv||lv.from==="before"||typeof label!=="string") return label;\n';
function out(s) {
  const a = s.indexOf(HEAD), b = a < 0 ? -1 : s.indexOf(NEWL, a);
  if (a < 0 || b < 0) return s;
  return s.slice(0, a) + OLDL + s.slice(b + NEWL.length);
}
module.exports = { out };

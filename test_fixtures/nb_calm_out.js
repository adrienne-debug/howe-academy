/*
 * test_fixtures/nb_calm_out.js — 📓 NBCALM (2026-12-28: the Notebooks page in Mom's Day opens calm: this week, then three doors) taken
 * out of this tree, for a test that rebuilds "the app before" from the tree itself. The block goes whole, and the one line in
 * renderNotebook that hands the page over goes whole. A tree without NBCALM is returned as it is; a part that is no longer found throws.
 * (setup.js WVASK, nbpage.js and the sw.js name are not in index.html, so there is nothing of them to take out here.)
 *   require("./test_fixtures/nb_calm_out.js").out(indexSrc)
 */
"use strict";
const A = "// NBCALM_START", B = "// NBCALM_END\n", CALL = '  if(typeof nbcDraw==="function"&&nbcDraw(con,_fr,sel,';
function out(s) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("nb_calm_out: the NBCALM block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  const c = s.indexOf(CALL); if (c < 0 || s.indexOf(CALL, c + 1) >= 0) throw new Error("nb_calm_out: the renderNotebook line is not found once");
  return s.slice(0, c) + s.slice(s.indexOf("\n", c) + 1);
}
module.exports = { out, controlChain: "2027-01-05n" };

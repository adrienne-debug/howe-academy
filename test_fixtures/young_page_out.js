/*
 * test_fixtures/young_page_out.js — YOUNGPAGE (🧒 the 📚 1st–2nd grade notebook's pages fit a 6 to 7 year old: bigger type, short
 * directions, tens and ones pictures, double writing lines, 2026-12-24) taken out of notebooks.js, for a test that checks a
 * 1st–2nd library page as it was written by its own builder (its sizes, its words, its lines). YOUNGPAGE is one block and one
 * guarded line in generate(); taking it out is cutting both. A tree without it is returned as it is.
 *   require("./test_fixtures/young_page_out.js").nb(notebooksSrc)
 */
"use strict";
const HOOK = '    if (typeof ygpBuild === "function") g = ygpBuild(kid, g);   // YOUNGPAGE: the 📚 1st–2nd notebook\'s pages fit a 6 to 7 year old (bigger type, short directions, double lines)\n';
function nb(s) {
  const a = s.indexOf("  // YOUNGPAGE_START"), E = "  // YOUNGPAGE_END\n", b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf("  // YOUNGPAGE_START", a + 1) >= 0 || s.indexOf(HOOK) < 0) throw new Error("young_page_out: the YOUNGPAGE block and its line are not as expected");
  return (s.slice(0, a) + s.slice(b + E.length)).replace(HOOK, "");
}
module.exports = { nb, HOOK };

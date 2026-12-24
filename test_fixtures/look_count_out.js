/*
 * test_fixtures/look_count_out.js — LOOKCOUNT (🐟 the look's own picture as the counter on the 1st–2nd Math play page, 2026-12-24)
 * taken out of notebooks.js, for a test that checks the Math play page of a library notebook in a look as it was (dots and the
 * stock pictures). LOOKCOUNT is one block and nothing else — it wraps the library's week of asks — so taking it out is cutting
 * the block. A tree without it is returned as it is.
 *   require("./test_fixtures/look_count_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  const a = s.indexOf("  // LOOKCOUNT_START"), E = "  // LOOKCOUNT_END\n", b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf("  // LOOKCOUNT_START", a + 1) >= 0) throw new Error("look_count_out: the LOOKCOUNT block is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };

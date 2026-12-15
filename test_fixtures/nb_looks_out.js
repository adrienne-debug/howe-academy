/*
 * test_fixtures/nb_looks_out.js — NBLOOKS (🎨 looks for the 📚 library notebooks, phase 6 of the notebook master plan, 2026-12-15)
 * taken out of notebooks.js, for the older tests that rebuild "the tree before" from the tree itself (test_nblib). NBLOOKS is one
 * block and nothing else, so taking it out is cutting the block. A tree without it is returned as it is.
 *   require("./test_fixtures/nb_looks_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  const a = s.indexOf("  // NBLOOKS_START"), E = "  // NBLOOKS_END\n", b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf("  // NBLOOKS_START", a + 1) >= 0) throw new Error("nb_looks_out: the NBLOOKS block is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };

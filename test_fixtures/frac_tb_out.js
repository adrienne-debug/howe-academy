/*
 * test_fixtures/frac_tb_out.js — NB_FRACTB (🍕 the Fractions and decimals page prints from a child's first Stage 3 cards, the
 * "top and bottom number" word questions, 2026-12-26) taken out of notebooks.js, for a test that checks the page as it was
 * (those four cards counted for nothing). NB_FRACTB is one block and nothing else — it wraps the page's kind reader and box
 * maker — so taking it out is cutting the block. A tree without it is returned as it is.
 *   require("./test_fixtures/frac_tb_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  const a = s.indexOf("  // NB_FRACTB_START"), E = "  // NB_FRACTB_END\n", b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf("  // NB_FRACTB_START", a + 1) >= 0) throw new Error("frac_tb_out: the NB_FRACTB block is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };

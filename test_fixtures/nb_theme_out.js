/*
 * test_fixtures/nb_theme_out.js — NBTHEME (🎨 real themed looks for the 📚 library notebooks, 2026-12-15) taken out of notebooks.js,
 * for the older tests that check a library look as the colour swap it was (NBLOOKS: "the same pages and the same words"), or that
 * check which lines of the file belong to the page library. NBTHEME is one block and nothing else — it wraps the pieces of a
 * library page — so taking it out is cutting the block. A tree without it is returned as it is.
 *   require("./test_fixtures/nb_theme_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  const a = s.indexOf("  // NBTHEME_START"), E = "  // NBTHEME_END\n", b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf("  // NBTHEME_START", a + 1) >= 0) throw new Error("nb_theme_out: the NBTHEME block is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };

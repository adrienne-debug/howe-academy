/*
 * test_fixtures/look_fun_out.js — LOOKFUN (🎉 eight more looks and the themed 1st–2nd daily page, 2026-12-23) taken out of
 * notebooks.js, for the older tests that check the look shelf as it was (seven kids' looks), a library look as NBLOOKS / NBTHEME
 * left it, or which lines of the file belong to the page library. LOOKFUN is one block and nothing else — it adds to the shelf
 * and wraps two parts of the daily page — so taking it out is cutting the block. A tree without it is returned as it is.
 *   require("./test_fixtures/look_fun_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  s = require("./look34_out.js").nb(s);   // 🎉 LOOK34 (2026-12-24) sits right under this block and uses its cheers: taken out first
  const a = s.indexOf("  // LOOKFUN_START"), E = "  // LOOKFUN_END\n", b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf("  // LOOKFUN_START", a + 1) >= 0) throw new Error("look_fun_out: the LOOKFUN block is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };

/*
 * test_fixtures/nb_trail_out.js — NBTRAIL (🐴 the Trail page design, 2026-12-28) taken out of notebooks.js, for the older notebook
 * tests that check that nothing outside a block names it: the design asks LOOKBACK, LIB34MATH, LIBPAGEFIT and NBLOOKS by name.
 * Two cuts: the marked block and its one line in the module's return. index.html has nothing of it. A tree without it is returned as it is.
 *   require("./test_fixtures/nb_trail_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // NBTRAIL_START", E = "  // NBTRAIL_END\n\n";
exports.nb = (s) => {
  const a = s.indexOf(S); if (a < 0) return s;
  const b = s.indexOf(E, a); if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("nb_trail_out: NBTRAIL is not one marked block");
  const o = (s.slice(0, a) + s.slice(b + E.length)).replace(/^    trail: .*\/\/ 🐴 NBTRAIL.*\n/m, "");
  if (/NBTRAIL|\btrl[A-Z]/.test(o)) throw new Error("nb_trail_out: something of NBTRAIL is left");
  return o;
};

// notebooks.js (and index.html) as they were before 🔁 LOOKBACK / NBPAPER, for the tests that compare with an older page.
"use strict";
const cut = (s, a, b) => { const i = s.indexOf(a); if (i < 0) return s; const j = s.indexOf(b, i); if (j < 0) throw new Error(a + " has no end"); return s.slice(0, i) + s.slice(j + b.length); };
exports.nb = (s) => { s = require("./nb_trail_out.js").nb(s);   // 🐴 NBTRAIL (2026-12-28) asks this block by name: taken out first
  const o = cut(s, "  // LOOKBACK_START", "  // LOOKBACK_END\n\n"); if (/LOOKBACK_|lbkWeek/.test(o)) throw new Error("something of LOOKBACK is left"); return o; };
exports.app = (s) => cut(s, "// NBPAPER_START", "// NBPAPER_END\n").replace('    ((typeof nbPaperRowHtml==="function")?nbPaperRowHtml(kid):"")+   // 🔁 NBPAPER: Look back\n', "");

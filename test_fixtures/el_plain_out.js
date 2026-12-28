// notebooks.js as it was before 📓 ELPLAIN (test_el_plain.js: the 4th-grade notebook's own child reads plain words, 2026-12-28), for the older
// tests that hold that notebook to an earlier page. A tree without it is returned as it is.
"use strict";
exports.nb = (s) => {
  const i = s.indexOf("  // ELPLAIN_START"); if (i < 0) return s;
  const e = "  // ELPLAIN_END\n\n", j = s.indexOf(e, i); if (j < 0) throw new Error("ELPLAIN has no end");
  const o = (s.slice(0, i) + s.slice(j + e.length)).replace(/^    out = elPlainWords\(out\);[^\n]*\n/m, "");
  if (/ELPLAIN|elPlainWords|EL_PLAIN/.test(o)) throw new Error("something of ELPLAIN is left");
  return o;
};

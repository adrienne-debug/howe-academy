// notebooks.js as it was before ☑ LNSELFCHECK (test_ln_selfcheck.js), for the tests that compare with an older page.
"use strict";
exports.nb = (s) => { const i = s.indexOf("  // LNSELFCHECK_START"); if (i < 0) return s; const e = "  // LNSELFCHECK_END\n\n", j = s.indexOf(e, i); if (j < 0) throw new Error("LNSELFCHECK has no end"); const o = s.slice(0, i) + s.slice(j + e.length); if (/LNSELFCHECK|lscTable/.test(o)) throw new Error("something of LNSELFCHECK is left"); return o; };

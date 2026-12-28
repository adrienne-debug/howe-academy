// notebooks.js as it was before ✍️ ELROOM (test_el_room.js), for the tests that compare with an older page.
"use strict";
exports.nb = (s) => { s = require("./el_plain_out.js").nb(s);   // ELPLAIN is newer: taken out first
  const i = s.indexOf("  // ELROOM_START"); if (i < 0) return s; const e = "  // ELROOM_END\n\n", j = s.indexOf(e, i); if (j < 0) throw new Error("ELROOM has no end"); const o = s.slice(0, i) + s.slice(j + e.length); if (/ELROOM|elr0/.test(o)) throw new Error("something of ELROOM is left"); return o; };

/*
 * test_fixtures/fam_use_out.js — FAMUSE (2026-12-28: a family is close to its Claude limit, one row in Mom's Day ▸ Now) taken out of
 * index.html: the marked block and the one line in Mom's Day. A tree without it is returned as it is.
 *   require("./test_fixtures/fam_use_out.js").out(indexSrc)
 */
"use strict";
const A = "// FAMUSE_START", Z = "// FAMUSE_END\n", LINE = "  try{ if(typeof fuNowHTML===\"function\"){ const _fu=fuNowHTML(); nowN+=_fu.n; h+=_fu.html; } }catch(e){}   // 🤝 FAMUSE: a family is close to its Claude limit → her families page\n";
function out(s) {
  const i = s.indexOf(A); if (i < 0) return s;
  const j = s.indexOf(Z, i), k = s.indexOf(LINE); if (j < 0 || k < 0 || s.indexOf(LINE, k + 1) >= 0) throw new Error("fam_use_out: not found once");
  s = s.slice(0, i) + s.slice(j + Z.length);
  return s.replace(LINE, "");
}
module.exports = { out, controlChain: "2026-12-31n" };

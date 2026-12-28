/*
 * test_fixtures/nbt_today_fold_out.js — NBTTODAYFOLD (📋 on a short screen the tablet notebook opens with the Today list folded,
 * 2026-12-27) taken out of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through
 * control_chain.js). Index only: the one NBTTODAYFOLD block (it wraps nbtTodayOpen from inside; no other line changed). A tree
 * without it is returned as it is; a block not found once throws.
 *   require("./test_fixtures/nbt_today_fold_out.js").out(indexSrc)
 */
"use strict";
const A = "// NBTTODAYFOLD_START", B = "// NBTTODAYFOLD_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("nbt_today_fold_out: the NBTTODAYFOLD block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/ntfOpen0|nbtTodayShort|NBT_TODAY_SHORT/.test(s)) throw new Error("nbt_today_fold_out: something of NBTTODAYFOLD is left");
  return s;
}
module.exports = { out, controlChain: "2026-12-29p" };

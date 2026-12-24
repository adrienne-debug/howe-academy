/*
 * test_fixtures/lw_land_out.js — LWLAND (the lists never say "not done" before the page has heard the ticks; Andrew's reports
 * 2026-12-20 and 2026-12-22) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. It is one
 * marked block (// LWLAND_START … // LWLAND_END) and nothing else, so taking it out gives back the source exactly as it was
 * (test_lw_land.js checks this byte for byte against the parent commit's copy).
 *   const LW=require("./test_fixtures/lw_land_out.js"); LW.out(indexSrc)
 * Safe on a copy that never had it (no-op), so a test can run it on both sides.
 */
"use strict";
function out(s) {
  return s.replace(/^[ \t]*\/\/ LWLAND_START[\s\S]*?^[ \t]*\/\/ LWLAND_END\n/gm, "");
}
module.exports = { out, controlChain: "2026-12-22" };

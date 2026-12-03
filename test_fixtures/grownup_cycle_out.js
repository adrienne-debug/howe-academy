/*
 * test_fixtures/grownup_cycle_out.js — GROWNUPCYCLE (kid chores that don't fit go to a grown-up, cycled; 2026-12-03) taken out of this tree,
 * for a test that rebuilds an older app from pinned text ("the app before"). Every piece of it is an insertion marked /*GUC*​/…/*GUC_*​/ or a
 * GROWNUPCYCLE / GROWNUPCYCLE_UI block, so taking them out gives back the source exactly as it was (test_grownup_cycle.js checks this).
 *   const GUC=require("./test_fixtures/grownup_cycle_out.js"); GUC.out(indexOrHouseSrc)
 */
"use strict";
function out(s) { return s.replace(/\/\*GUC\*\/[\s\S]*?\/\*GUC_\*\//g, "").replace(/^\/\/ GROWNUPCYCLE(_UI)?_START[\s\S]*?^\/\/ GROWNUPCYCLE(_UI)?_END\n/gm, ""); }
module.exports = { out };

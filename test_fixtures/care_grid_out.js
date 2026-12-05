/*
 * test_fixtures/care_grid_out.js — CAREGRID (the animal and health chores that are not daily on the plan's grid; her "Yes, build it"
 * 2026-12-05) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Every piece is the CAREGRID block or
 * an insertion marked /*CAREGRID*​/…/*CAREGRID_*​/, so taking them out gives back the source exactly as it was (test_care_grid.js checks
 * this byte for byte against the merge base while main does not have it yet).
 *   const CG=require("./test_fixtures/care_grid_out.js"); CG.out(indexOrHouseSrc)
 */
"use strict";
const MARK = /( ?)\/\*CAREGRID\*\/(?:(?!\/\*CAREGRID)[\s\S])*?\/\*CAREGRID_\*\/( ?)/g;
function out(s) {
  return s
    .replace(/^\/\/ CAREGRID_START[\s\S]*?^\/\/ CAREGRID_END\n/gm, "")
    .replace(/^[ \t]*\/\*CAREGRID\*\/(?:(?!\/\*CAREGRID)[\s\S])*?\/\*CAREGRID_\*\/\n/gm, "")
    .replace(MARK, (m, a, b) => a || b);
}
module.exports = { out };

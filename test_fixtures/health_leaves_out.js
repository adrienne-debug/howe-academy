/*
 * test_fixtures/health_leaves_out.js — HEALTHLEAVES (❤️ Health leaves the Household pages, slice 4 of
 * PLAN_health_category_2026-11-17.md, her "start those other 9" 2026-12-05) taken out of house.js and index.html, for a test that
 * rebuilds "the app before" from the tree itself. Every piece is the HEALTHLEAVES block (house.js) or an insertion marked
 * /*HLV*​/…/*HLV_*​/ (a whole line with its trailing comment, or inside a line), so taking them out gives back the source exactly
 * as it was (test_health_leaves_house.js checks this byte for byte against the tree the branch grew from).
 *   const HLO=require("./test_fixtures/health_leaves_out.js"); HLO.out(houseOrIndexSrc)
 */
"use strict";
function out(s) {
  return s
    .replace(/^\/\/ HEALTHLEAVES_START[\s\S]*?^\/\/ HEALTHLEAVES_END\n/gm, "")
    .replace(/^[ \t]*\/\*HLV\*\/(?:(?!\/\*HLV)[\s\S])*?\/\*HLV_\*\/[^\n]*\n/gm, "")
    .replace(/\/\*HLV\*\/(?:(?!\/\*HLV)[\s\S])*?\/\*HLV_\*\//g, "");
}
module.exports = { out };

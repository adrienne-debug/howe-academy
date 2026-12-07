/*
 * test_fixtures/health_page_out.js — HEALTHDOOR (❤️ Health ▸ 📋 Today and a page per person, slice 1 of
 * PLAN_health_category_2026-11-17.md, her "start those other 9" 2026-12-05) taken out of index.html, for a test that rebuilds
 * "the app before" from the tree itself. Every piece is the HEALTHDOOR block (it holds health.js's marker line) or an insertion
 * marked /*HPG*​/…/*HPG_*​/ (a whole line, or inside one), so taking them out gives back the source exactly as it was
 * (test_health_page.js checks this byte for byte against the tree the branch grew from).
 *   const HPO=require("./test_fixtures/health_page_out.js"); HPO.out(indexSrc)
 */
"use strict";
const MARK = /\/\*HPG\*\/(?:(?!\/\*HPG)[\s\S])*?\/\*HPG_\*\//g;
function out(s) {
  return s
    .replace(/^\/\/ HEALTHDOOR_START[\s\S]*?^\/\/ HEALTHDOOR_END\n/gm, "")
    .replace(/^[ \t]*\/\*HPG\*\/(?:(?!\/\*HPG)[\s\S])*?\/\*HPG_\*\/\n/gm, "")
    .replace(MARK, "");
}
module.exports = { out };

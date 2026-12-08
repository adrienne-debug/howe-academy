/*
 * test_fixtures/health_parents_out.js — HEALTHPARENTS (❤️ Health slice 5, Mom's and Dad's pages, PLAN_health_category_2026-11-17.md;
 * her "start those other 9" 2026-12-05) taken out, for a test that rebuilds "the app before" from the tree itself.
 *   index.html: the HEALTHPARENTS block (it holds health.js's HPCARDS marker) and every insertion marked /*HPARENTS*​/…/*HPARENTS_*​/
 *               (a whole line, or inside one);
 *   health.js:  the HPCARDS block.
 * Taking them out gives back both files exactly as they were (test_health_parents.js checks this byte for byte against main).
 *   const HPAO=require("./test_fixtures/health_parents_out.js"); HPAO.out(indexSrc); HPAO.outJs(healthJsSrc)
 */
"use strict";
const MARK = /\/\*HPARENTS\*\/(?:(?!\/\*HPARENTS)[\s\S])*?\/\*HPARENTS_\*\//g;
function out(s) {
  return s
    .replace(/^\/\/ HEALTHPARENTS_START[\s\S]*?^\/\/ HEALTHPARENTS_END\n/gm, "")
    .replace(/^[ \t]*\/\*HPARENTS\*\/(?:(?!\/\*HPARENTS)[\s\S])*?\/\*HPARENTS_\*\/\n/gm, "")
    .replace(MARK, "");
}
function outJs(s) { return s.replace(/^\/\/ HPCARDS_START[\s\S]*?^\/\/ HPCARDS_END\n/gm, ""); }
module.exports = { out, outJs };

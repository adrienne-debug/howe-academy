/*
 * test_fixtures/meds_out.js — MEDS (💊 Medicines, slice 6 of PLAN_health_category_2026-11-17.md; her "start those other 9" 2026-12-05)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Every piece in index.html is the
 * // MEDS_START … // MEDS_END block or an insertion marked /*MEDS*​/…/*MEDS_*​/ (a whole line, or a few characters inside one), so
 * taking them out gives back the source exactly as it was (test_medicines.js checks this byte for byte against the merge base
 * while main does not have it yet). sw.js's one name is put back by outSw.
 *   const MO=require("./test_fixtures/meds_out.js"); MO.out(indexSrc); MO.outSw(swSrc)
 */
"use strict";
const MARK = /( ?)\/\*MEDS\*\/(?:(?!\/\*MEDS)[\s\S])*?\/\*MEDS_\*\/( ?)/g;
function out(s) {
  return s
    .replace(/^\/\/ MEDS_START[\s\S]*?^\/\/ MEDS_END\n/gm, "")
    .replace(/^[ \t]*\/\*MEDS\*\/(?:(?!\/\*MEDS)[\s\S])*?\/\*MEDS_\*\/\n/gm, "")
    .replace(MARK, (m, a, b) => a || b);
}
function outSw(s) { return s.replace("|draw|guest|meds|raceboard|", "|draw|guest|raceboard|").replace("; MEDS (2026-12-05): + meds.js, ❤️ Health ▸ 💊 Medicines", ""); }
module.exports = { out, outSw };

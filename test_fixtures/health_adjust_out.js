/*
 * test_fixtures/health_adjust_out.js — ❤️ Adjust on Health (slice 2 of PLAN_health_category_2026-11-17.md, her "start those other 9"
 * 2026-12-05) taken out, for a test that rebuilds "the app before" from the tree itself. index.html: the HADJDOOR block (it holds
 * health.js's HEALTHADJ marker) and every insertion marked /*HADJ*​/…/*HADJ_*​/ (a whole line, or inside one). health.js: the
 * HEALTHADJ block and its /*HADJ*​/ insertions in HEALTHPAGE. Taken out, both files are the tree they grew from, byte for byte
 * (test_health_adjust.js checks this).
 *   const HAO=require("./test_fixtures/health_adjust_out.js"); HAO.out(indexSrc); HAO.outHealth(healthJsSrc)
 */
"use strict";
const MARK = /\/\*HADJ\*\/(?:(?!\/\*HADJ)[\s\S])*?\/\*HADJ_\*\//g;
const marks = s => s.replace(/^[ \t]*\/\*HADJ\*\/(?:(?!\/\*HADJ)[\s\S])*?\/\*HADJ_\*\/\n/gm, "").replace(MARK, "");
function out(s) { return marks(s.replace(/^\/\/ HADJDOOR_START[\s\S]*?^\/\/ HADJDOOR_END\n/gm, "")); }
function outHealth(s) { return marks(s.replace(/^\/\/ HEALTHADJ_START[\s\S]*?^\/\/ HEALTHADJ_END\n/gm, "")); }
module.exports = { out, outHealth };

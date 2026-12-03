/*
 * test_fixtures/plan_break_standdown_out.js — BREAKSTAND (the house plan stands down on a chores break; her "Yes, build it" 2026-12-03)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Every piece of it is an insertion marked
 * /*BRKSTAND*​/…/*BRKSTAND_*​/, the one hdEnsure line ending "// ⏸ BREAKSTAND: …", or a BREAKSTAND / BREAKSTAND_UI block, so taking them
 * out gives back the source exactly as it was (test_plan_break_standdown.js checks this byte for byte against origin/main's copy).
 *   const BS=require("./test_fixtures/plan_break_standdown_out.js"); BS.out(indexOrHouseSrc)
 * BS.outIdx(src) takes out only index.html's pieces (an older index.html for a newer house.js: "an older page").
 */
"use strict";
const MARK = /( ?)\/\*BRKSTAND\*\/(?:(?!\/\*BRKSTAND)[\s\S])*?\/\*BRKSTAND_\*\/( ?)/g;
function out(s) {
  return s
    .replace(/^\/\/ ⏸ BREAKSTAND_START[\s\S]*?^\/\/ BREAKSTAND_END\n/gm, "")
    .replace(/^\/\/ BREAKSTAND_UI_START[\s\S]*?^\/\/ BREAKSTAND_UI_END\n/gm, "")
    .replace(/^[ \t]*if\(typeof brkPaused==="function"&&brkPaused\(t\)\) return;[^\n]*\/\/ ⏸ BREAKSTAND:[^\n]*\n/gm, "")
    .replace(/^[ \t]*\/\*BRKSTAND\*\/(?:(?!\/\*BRKSTAND)[\s\S])*?\/\*BRKSTAND_\*\/\n/gm, "")
    .replace(MARK, (m, a, b) => a || b);
}
const outIdx = out;   // index.html's pieces are all of its pieces
module.exports = { out, outIdx };

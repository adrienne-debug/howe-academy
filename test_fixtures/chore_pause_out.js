/*
 * test_fixtures/chore_pause_out.js — CHOREPAUSE (⏸ Pause / ▶ Resume on any ordinary chore; her "Yes, build it" 2026-12-04) taken out of
 * this tree, for a test that rebuilds "the app before" from the tree itself. Every piece is an insertion marked /*CPAUSE*​/…/*CPAUSE_*​/
 * or a CHOREPAUSE / CHOREPAUSE_UI block, so taking them out gives back the source exactly as it was (test_chore_pause.js checks this
 * byte for byte against the merge base while main does not have it yet).
 *   const CP=require("./test_fixtures/chore_pause_out.js"); CP.out(indexOrHouseSrc)
 */
"use strict";
const MARK = /( ?)\/\*CPAUSE\*\/(?:(?!\/\*CPAUSE)[\s\S])*?\/\*CPAUSE_\*\/( ?)/g;
function out(s) {
  return s
    .replace(/^\/\/ CHOREPAUSE_START[\s\S]*?^\/\/ CHOREPAUSE_END\n/gm, "")
    .replace(/^\/\/ CHOREPAUSE_UI_START[\s\S]*?^\/\/ CHOREPAUSE_UI_END\n/gm, "")
    .replace(/^[ \t]*\/\*CPAUSE\*\/(?:(?!\/\*CPAUSE)[\s\S])*?\/\*CPAUSE_\*\/\n/gm, "")
    .replace(MARK, (m, a, b) => a || b);
}
module.exports = { out };

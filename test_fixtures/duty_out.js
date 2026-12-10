/*
 * test_fixtures/duty_out.js — DUTY (🧹 ongoing duties: 🗑️ trash upstairs / downstairs; Andrew's ask 2026-12-09) taken out of this tree,
 * for a test that rebuilds "the app before" from the tree itself. In index.html it is the DUTY block (it names duty.js and fetches it)
 * and three whole lines marked /*DUTY*​/…/*DUTY_*​/; in sw.js one name in the lazy-file list. Taking them out gives back the source
 * exactly as it was (test_duty.js checks this byte for byte against the parent commit's copy). duty.js itself is new.
 *   const DO=require("./test_fixtures/duty_out.js"); DO.out(indexSrc); DO.outSw(swSrc)
 * Safe on a copy that never had it (no-op), so a test can run it on both sides.
 */
"use strict";
function out(s) {
  return s
    .replace(/^\/\/ DUTY_START[\s\S]*?^\/\/ DUTY_END\n/gm, "")
    .replace(/^[ \t]*\/\*DUTY\*\/[^\n]*\/\*DUTY_\*\/\n/gm, "");
}
function outSw(s) { return s.replace("|health|acttime|numcheck|duty)", "|health|acttime|numcheck)"); }
module.exports = { out, outSw };

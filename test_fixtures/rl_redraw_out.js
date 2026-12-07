/*
 * test_fixtures/rl_redraw_out.js — RLREDRAW (a check-off from another device redraws this one; her "Yes, fix it" 2026-12-05)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. The fix is one insertion in the RLWIN
 * listener line, so taking it out gives back the source exactly as it was (test_rl_redraw.js uses it for its CONTROL).
 *   const RLR=require("./test_fixtures/rl_redraw_out.js"); RLR.out(indexSrc)
 */
"use strict";
const NEW = 'if(typeof _hhLogCache!=="undefined") _hhLogCache=null; if(typeof renderAllSoon==="function") renderAllSoon(); });   // LEDGERXLOG: a line swapped for another keeps the count · RLREDRAW: a check-off from another device shows here (one redraw per burst)';
const OLD = 'if(typeof _hhLogCache!=="undefined") _hhLogCache=null; });   // LEDGERXLOG: a line swapped for another keeps the count';
function out(s) { return s.split(NEW).join(OLD); }
module.exports = { out, NEW, OLD };

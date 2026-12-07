/*
 * test_fixtures/keep_scroll_out.js — KEEPSCROLL (📜 keepScroll(sel, drawFn), her report 2026-12-05 "on the ledger, when you click, it
 * jumps back to the top") taken out of index.html, for a test that compares this tree with the tree it grew from byte for byte.
 * The helper is one block, so taking it out gives back the source exactly as it was.
 *   const KS=require("./test_fixtures/keep_scroll_out.js"); KS.out(indexSrc)
 */
"use strict";
function out(s) { return s.replace(/^\/\/ KEEPSCROLL_START[\s\S]*?^\/\/ KEEPSCROLL_END\n/gm, ""); }
module.exports = { out };

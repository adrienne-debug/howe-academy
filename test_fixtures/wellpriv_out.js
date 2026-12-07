/*
 * test_fixtures/wellpriv_out.js — WELLPRIV (Health slice 9: private pages load on parents' devices only; her answers 2026-11-18) taken
 * out of this tree, for a test that rebuilds "the app before" from the tree itself. Every piece of it is the WELLPRIV block, a whole
 * line ending in a "// WELLPRIV" comment (the wrapper around initFb's seven wellness feeds, the gate over each feed, her Weigh-In's
 * door on Dad's link), or the one typeof-guarded wpStart() call in haMomOn, so taking them out gives back the source exactly as it
 * was (test_wellness_private.js checks this byte for byte against the tree the branch grew from).
 *   const WPO=require("./test_fixtures/wellpriv_out.js"); WPO.out(indexSrc)
 */
"use strict";
function out(s) {
  return s
    .replace(/^\/\/ WELLPRIV_START[\s\S]*?^\/\/ WELLPRIV_END\n/gm, "")
    .replace(/^[^\n]*\/\/ WELLPRIV(?:: [^\n]*)?\n/gm, "")
    .replace(/ if\(typeof wpStart==="function"\) wpStart\(\);/g, "");
}
module.exports = { out };

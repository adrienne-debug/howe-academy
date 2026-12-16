/*
 * test_fixtures/pick_kid_out.js — PICKKID (🧺 a room pickup never takes the family's grown-up turn; Andrew's report 2026-12-15) taken
 * out of this tree, for a test that rebuilds "the app before" from the tree itself. It is the PICKKID comment block in HouseEng and one
 * whole line marked /*PICKKID*​/…/*PICKKID_*​/ inside deepOf, so taking them out gives back the source exactly as it was
 * (test_pick_kid.js checks this byte for byte against the parent commit's copy).
 *   const PK=require("./test_fixtures/pick_kid_out.js"); PK.out(indexSrc)
 * Safe on a copy that never had it (no-op), so a test can run it on both sides.
 */
"use strict";
function out(s) {
  return s
    .replace(/^[ \t]*\/\/ PICKKID_START[\s\S]*?^[ \t]*\/\/ PICKKID_END\n/gm, "")
    .replace(/^[ \t]*\/\*PICKKID\*\/[^\n]*\/\*PICKKID_\*\/[^\n]*\n/gm, "");
}
module.exports = { out, controlChain: "2026-12-15" };

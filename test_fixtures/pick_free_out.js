/*
 * test_fixtures/pick_free_out.js — PICKFREE (🧺 room pickups skip the chore-minute limit; Andrew's ask 2026-12-09) taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself or compares against origin/main's engine. Every piece of it is
 * the PICKFREE block in HouseEng or a whole line marked /*PICKFREE*​/…/*PICKFREE_*​/, so taking them out gives back the source exactly
 * as it was (test_pick_free.js checks this byte for byte against the parent commit's copy).
 *   const PF=require("./test_fixtures/pick_free_out.js"); PF.out(indexSrc)
 * Safe on a copy that never had it (no-op), so a test can run it on both sides.
 */
"use strict";
function out(s) {
  return s
    .replace(/^[ \t]*\/\/ PICKFREE_START[\s\S]*?^[ \t]*\/\/ PICKFREE_END\n/gm, "")
    .replace(/^[ \t]*\/\*PICKFREE\*\/[^\n]*\/\*PICKFREE_\*\/\n/gm, "");
}
module.exports = { out };

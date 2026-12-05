/*
 * test_fixtures/house_schedule_out.js — HSCHED (📅 Schedule on the Household page: one chip for 📅 Today and 📆 Week, with a Day · Week
 * toggle; her "Yes, build both" 2026-12-05) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 * The HSCHED block goes; an insertion /*HSCHED*​/…/*HSCHED_*​/ goes; a replacement /*HSCHED*​/new/*HSCHED|old*​/ and a removal
 * /*HSCHED|old*​/ put the old text back. test_house_schedule_tab.js checks the result against the merge base byte for byte while main
 * does not have it yet.
 *   const HS=require("./test_fixtures/house_schedule_out.js"); HS.out(indexSrc)
 */
"use strict";
const MARK = /( ?)\/\*HSCHED\*\/(?:(?!\/\*HSCHED)[\s\S])*?\/\*HSCHED_\*\/( ?)/g;
const SWAP = /\/\*HSCHED\*\/(?:(?!\/\*HSCHED)[\s\S])*?\/\*HSCHED\|((?:(?!\*\/)[\s\S])*?)\*\//g;
const GONE = /\/\*HSCHED\|((?:(?!\*\/)[\s\S])*?)\*\//g;
function out(s) {
  return s
    .replace(/^\/\/ HSCHED_START[\s\S]*?^\/\/ HSCHED_END\n/gm, "")
    .replace(SWAP, (m, old) => old)
    .replace(MARK, (m, a, b) => a || b)
    .replace(GONE, (m, old) => old);
}
module.exports = { out };

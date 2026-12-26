/*
 * test_fixtures/fresh_start_out.js — FRESHSTART (🌱 one tap back on track when missed chores pile up, 2026-12-26) taken out of
 * this tree, for a test that rebuilds "the app before" from the tree itself: the one block, and its one line on Mom's Day.
 * A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/fresh_start_out.js").out(indexSrc)
 */
"use strict";
const A = "// \u{1F331} FRESHSTART_START", B = "// \u{1F331} FRESHSTART_END\n";
const HOOK = '  try{ if(typeof fsCardHTML==="function") h+=fsCardHTML(); }catch(e){}   // \u{1F331} FRESHSTART: first on the page when chores have piled up\n';
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("fresh_start_out: the FRESHSTART block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (s.split(HOOK).length !== 2) throw new Error("fresh_start_out: the Mom's Day line is not found once");
  return s.replace(HOOK, "");
}
module.exports = { out, controlChain: "2026-12-26y" };

/*
 * test_fixtures/own_note_out.js — OWNNOTE (a note in the study session editor, 2026-12-25: which of a session's numbers the
 * 🎚 Minutes a day dial sets again) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 * The change is the one block, put back to nothing (its START line through its END line). A tree without OWNNOTE_START is
 * returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/own_note_out.js").out(indexSrc)
 */
"use strict";
const A = "// OWNNOTE_START", B = "// OWNNOTE_END\n";
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("own_note_out: the OWNNOTE block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
module.exports = { out, controlChain: "2026-12-25v" };

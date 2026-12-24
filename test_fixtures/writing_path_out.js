/*
 * test_fixtures/writing_path_out.js — WRITEPATH (✏️ the Writing path card, Andrew 2026-12-24) taken out of index.html, for the
 * control tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js) and for
 * test_nb_ampath.js, whose own fixture looks for the About Me lines as they were. The whole feature in index.html is ONE marked
 * block (it hangs its card under the About Me card from inside the block, so no other line changed): the block is cut from its
 * start mark to the end of its end mark's line. A tree without WRITEPATH is returned as it is; a start mark with no end mark,
 * or two blocks, throws.
 *   require("./test_fixtures/writing_path_out.js").out(indexSrc)
 */
"use strict";
const S = "// WRITEPATH_START", E = "// WRITEPATH_END\n";
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || (a > 0 && s[a - 1] !== "\n")) throw new Error("writing_path_out: the WRITEPATH block is not found once, whole");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { out, controlChain: "2026-12-24w" };

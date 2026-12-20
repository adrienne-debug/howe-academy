/*
 * test_fixtures/unit_young_out.js — UGYOUNG's two lines in index.html (the picture games' three switches on Mom's 🎲 Unit games
 * card, 2026-12-20) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. A tree without them
 * is returned as it is; lines that are no longer found once throw.
 *   require("./test_fixtures/unit_young_out.js").out(indexSrc)
 */
"use strict";
const NOW = "// UGYOUNG: Mom's adjust (UNITGAMEPICK, above) gets a switch for each picture game of the youngest — notebooks.js UGYOUNG, kinds \"twin\", \"match\" and \"odd\" (2026-12-20)\nUGP_KINDS.push([\"twin\",\"🖍 Match the twins\",\"Pre-K and K: draw a line from each picture to its twin\"],[\"match\",\"🖍 Match picture to name\",\"1st and 2nd grade: draw a line from each picture to its name\"],[\"odd\",\"❌ Which one does not belong\",\"Pre-K to 2nd grade: cross out the picture that does not fit\"]);   // UGYOUNG\n";
function out(s) {
  if (s.indexOf("// UGYOUNG: Mom's adjust") < 0) return s;
  const at = s.indexOf(NOW);
  if (at < 0 || s.indexOf(NOW, at + 1) >= 0) throw new Error("unit_young_out: the two lines are not found once");
  return s.slice(0, at) + s.slice(at + NOW.length);
}
module.exports = { out, controlChain: "2026-12-20y" };

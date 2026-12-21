/*
 * test_fixtures/unit_code_out.js — UGCODE's two lines in index.html (the secret code's switch on Mom's 🎲 Unit games card,
 * 2026-12-20) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. A tree without them is
 * returned as it is; lines that are no longer found once throw.
 *   require("./test_fixtures/unit_code_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const NOW = "// UGCODE: Mom's adjust (UNITGAMEPICK, above) gets a switch for the secret code — notebooks.js UGCODE, kind \"code\" (2026-12-20)\nUGP_KINDS.push([\"code\",\"🔐 Secret code\",\"3rd grade and up: a number key, and card names to decode letter by letter\"]);   // UGCODE\n";
function out(s) {
  if (s.indexOf("// UGCODE: Mom's adjust") < 0) return s;
  const at = s.indexOf(NOW);
  if (at < 0 || s.indexOf(NOW, at + 1) >= 0) throw new Error("unit_code_out: the two lines are not found once");
  return s.slice(0, at) + s.slice(at + NOW.length);
}
// notebooks.js without the secret code (the block and its "// UGCODE" line), for a test of the games it takes turns with
function nb(s) {
  const a = s.indexOf("  // UGCODE_START"), b = s.indexOf("  // UGCODE_END\n");
  if (a < 0 || b < a) return s;
  return (s.slice(0, a) + s.slice(b + "  // UGCODE_END\n".length)).split("\n").filter(l => !/   \/\/ UGCODE$/.test(l)).join("\n");
}
module.exports = { out, nb, controlChain: "2026-12-20z" };

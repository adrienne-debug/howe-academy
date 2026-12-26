/*
 * test_fixtures/sitter_screen_out.js — SITTERSCREEN (🐾 the sitter's console, her words 2026-12-25) taken out of index.html, for the
 * control tests that rebuild "the app before" from the tree itself (control_chain.js) and for test_sitter_screen.js.
 * Four whole pieces: the <head> line, the marked block, the line in the .info/connected handler, the boot line.
 * A tree without it is returned as it is; a piece that is not there exactly once throws.
 *   require("./test_fixtures/sitter_screen_out.js").out(indexSrc)
 */
"use strict";
const PIECES = [/<script>\/\*SITTERSCREEN\*\/[^\n]*<\/script>\n/g, /\/\/ SITTERSCREEN_START[^]*?\/\/ SITTERSCREEN_END\n/g,
  / {6}_haFbLive=on;   \/\/ SITTERSCREEN\n/g, /if\(window\.HA_SITTER\)\{ sitterGo\("sitterStart"\);[^\n]*\n/g];
function out(s) {
  if (s.indexOf("SITTERSCREEN") < 0) return s;
  PIECES.forEach(function (re) { const n = (s.match(re) || []).length; if (n !== 1) throw new Error("sitter_screen_out: " + re + " found " + n + " times"); s = s.replace(re, ""); });
  return s;
}
module.exports = { out, controlChain: "2026-12-26s" };

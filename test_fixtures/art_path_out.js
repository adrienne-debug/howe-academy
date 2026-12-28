/*
 * test_fixtures/art_path_out.js — ARTPATH (the 🖼️ Art Path, 2026-12-24) taken out of this tree, for a test that rebuilds
 * "the app before" from the tree itself. The index.html side is one marked block and nothing else (the registry row and the
 * How-to lines are set inside it), so it is cut by its marks: an edit inside the block needs no rebuild of this file. A tree
 * without ARTPATH_START is returned as it is; a block that is not one whole marked block throws.
 *   require("./test_fixtures/art_path_out.js").out(indexSrc)
 *   require("./test_fixtures/art_path_out.js").nb(notebooksSrc)
 */
"use strict";
function out(s) {
  const A = "// ARTPATH_START", B = "// ARTPATH_END\n", a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || (a > 0 && s[a - 1] !== "\n")) throw new Error("art_path_out: ARTPATH is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/ARTPATH|art_path|_artDecks|ART_SETS|artDraw/.test(s)) throw new Error("art_path_out: something of ARTPATH is left");
  return s;
}
// notebooks.js: the NB_ARTPATH block and its five hook-up lines (each a whole line that names artw), for a test that rebuilds
// "the notebook before". A file without the block is returned as it is.
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  const A = "  // NB_ARTPATH_START", B = "  // NB_ARTPATH_END\n\n", a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("art_path_out: NB_ARTPATH is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const hook = /^    (?:var artw = artWeek\(|if \(artw\) )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 5) throw new Error("art_path_out: " + n + " hook-up lines, not 5");
  s = s.replace(hook, "");
  if (/\bartw\b|\bartWeek\b|ART_SETS|\bartBody\b|NB_ARTPATH/.test(s)) throw new Error("art_path_out: something of NB_ARTPATH is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-24u" };

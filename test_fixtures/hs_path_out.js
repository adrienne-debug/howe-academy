/*
 * test_fixtures/hs_path_out.js — HSPATH (⛑️ the Health and Safety Path and the notebooks' weekly My healthy habits page,
 * 2026-12-24) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 * index.html: the marked block (right after STAGEFRONT_END; it sets its own registry row and How-to and wraps the three
 * "what is next" functions, so no line above it changed) and one shared line, the drill's _learnFlip, which names the deck.
 * notebooks.js: the marked block (right after NB_SCIPK_END) and its six hook-up lines (each a whole line that names hspw:
 * two in the Pre-K / K engine, two in Lucy's, two in the library's). A tree without the block is returned as it is;
 * anything of it left behind throws.
 *   require("./test_fixtures/hs_path_out.js").out(indexSrc)
 *   require("./test_fixtures/hs_path_out.js").nb(notebooksSrc)
 */
"use strict";
const FLIP = '||cat==="Health and Safety"', FLIP_WAS = '';   // the deck's own clause, wherever it sits on the line (newer paths add theirs after it)
const NOTE = " \u00B7 \u26D1\uFE0F HSPATH: a Health and Safety card\u2019s too";
function out(s) {
  s = require("./hs56_out.js").out(s);   // ⛑️ HS56 (the 5th–6th grade stages, 2026-12-25) is newer and wraps this block's record: taken out first
  const A = "// HSPATH_START", B = "// HSPATH_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("hs_path_out: HSPATH is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (s.split(FLIP).length !== 2 || s.split(NOTE).length !== 2) throw new Error("hs_path_out: the _learnFlip line is not found once");
  s = s.replace(FLIP, FLIP_WAS).replace(NOTE, "");
  if (/HSPATH|HSP_|hspIs|_hspWas|hspPathNext|Health and Safety|health_safety_path/.test(s)) throw new Error("hs_path_out: something of HSPATH is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./hs56_out.js").nb(s);   // ⛑️ NB_HS56 (2026-12-25) is newer and wraps two of this block's functions: taken out first
  const A = "  // NB_HSPATH_START", B = "  // NB_HSPATH_END\n\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("hs_path_out: NB_HSPATH is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const hook = /^    (?:var hspw = |if \(hspw\) )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 6) throw new Error("hs_path_out: " + n + " hook-up lines, not 6");
  s = s.replace(hook, "");
  if (/hspw|hspWeek|HSP_|hspBody|NB_HSPATH|Health and Safety/.test(s)) throw new Error("hs_path_out: something of NB_HSPATH is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-24h" };

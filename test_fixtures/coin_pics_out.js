/*
 * test_fixtures/coin_pics_out.js — COINPICS (real coin pictures in place of the drawn coins, 2026-12-23) taken out of this tree,
 * for a test that rebuilds "the app before". index.html: the marked COINPICS block goes. notebooks.js: the marked NB_COINPICS
 * block goes. A tree without the block is returned as it is.
 *   require("./test_fixtures/coin_pics_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("coin_pics_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = cut(s, "// COINPICS_START", "// COINPICS_END\n", "COINPICS");
  if (/COINPICS|MON_PICS|monCoinDrawn/.test(s)) throw new Error("coin_pics_out: something of COINPICS is left");
  return s;
}
function nb(s) {
  s = cut(s, "  // NB_COINPICS_START", "  // NB_COINPICS_END\n\n", "NB_COINPICS");
  if (/NB_COINPICS|MN_PICS|cpCoin0|mn-pic-/.test(s)) throw new Error("coin_pics_out: something of NB_COINPICS is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-23q" };

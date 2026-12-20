/*
 * test_fixtures/colors_mix_first_out.js — COLORSMIXFIRST (Julian's Colors Path hook-up starts at Mixing, 2026-12-18) taken out
 * of this tree, for a test that rebuilds "the app before" from the tree itself: the one hook-up row, [the text now, the text
 * before]. A tree without COLORSMIXFIRST is returned as it is; a row that is no longer found throws.
 * It changes a line the Animals Path and Colors Path fixtures look for, so it comes out before them ("2026-12-18m").
 *   require("./test_fixtures/colors_mix_first_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [
[
"colors_path:{ julian:{stage:3,fill:true,backs:true,newDeckStyle:true} },   // COLORSPATH (Andrew 2026-12-18: he knows the color names) · COLORSMIXFIRST (his yes 2026-12-18, after the research answer: he starts at Mixing, not Light & dark — white and black bring light and dark along; backs + newDeckStyle so his new Color Mixing deck flips to its answers)",
"colors_path:{ julian:{stage:2,fill:true} },   // COLORSPATH (Andrew 2026-12-18: he knows the color names → Light & dark)"
]
];
function out(s) {
  if (s.indexOf("COLORSMIXFIRST") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("colors_mix_first_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-18m" };

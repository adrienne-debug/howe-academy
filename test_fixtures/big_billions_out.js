/*
 * test_fixtures/big_billions_out.js — BIGBILLIONS (Stage 19, Millions and billions, of the Bigger Adding & Subtracting Path,
 * 2026-12-25) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. In index.html it is ONE
 * block and nothing else (inside BIGNUMS, just above // BIGNUMS_END, putting its record over the path's own). In notebooks.js it is a comment and six lines inside NB_BIGNUMS. A tree without
 * the feature is returned as it is; a change that is no longer found throws.
 *   require("./test_fixtures/big_billions_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 * test_big_numbers.js calls out() first: its own change is the BIGNUMS block as it was, without this one inside.
 */
"use strict";
const A = "// BIGBILLIONS_START", B = "// BIGBILLIONS_END\n";
function swap(s, pairs, who) {
  pairs.forEach(([now, was]) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("big_billions_out" + who + ": not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + was + s.slice(at + now.length);
  });
  return s;
}
function out(s) {
  const i = s.indexOf(A); if (i < 0) return s;
  const j = s.indexOf(B, i);
  if (j < 0 || s.indexOf(A, i + 1) >= 0) throw new Error("big_billions_out: block not found once");
  s = s.slice(0, i) + s.slice(j + B.length);
  if (!s.startsWith("// BIGNUMS_END\n", i)) throw new Error("big_billions_out: the block is no longer just above // BIGNUMS_END");
  return s;
}
const NB = [
  ["  // BIGBILLIONS (Adrienne 2026-12-25, \"Build all five pieces\": Stage 19, Millions and billions): the page reads numbers up to\n" +
   "  // ten digits, so a child with those cards gets the same kinds of ask with new numbers in the millions and billions. A long ask\n" +
   "  // takes a whole row, and its expanded form has three parts so the answer fits its line. Shorter numbers print as before.\n", ""],
  ["return /^\\d{1,10}$/.test(s) ? +s : NaN; }", "return /^\\d{1,7}$/.test(s) ? +s : NaN; }"],
  ["H = K.d > 6 ? pow(K.d) - 1 : Math.min(pow(K.d) - 1, 999999), v = rnd(L, H), ask = null, key, long = K.d > 6;   // BIGBILLIONS: seven digits and more\n" +
   "      if (long && K.t === \"exp\") { v = rnd(1, 9) * L; for (var xp = 0; xp < 2; xp++) { var xpl = pow(rnd(0, K.d - 2)); if (Math.floor(v / xpl) % 10 === 0) v += rnd(1, 9) * xpl; } }   // three parts at most\n",
   "H = Math.min(pow(K.d) - 1, 999999), v = rnd(L, H), ask = null, key;\n"],
  ["{ b: long ? 150 : 90 }], a: bnFmt(Math.round(v / K.place) * K.place), wide: long }; }", "{ b: 90 }], a: bnFmt(Math.round(v / K.place) * K.place) }; }"],
  ["{ b: long ? 150 : 90 }], a: bnFmt(+dg2 * pow(ds.length - 1 - ix)), wide: long };", "{ b: 90 }], a: bnFmt(+dg2 * pow(ds.length - 1 - ix)) };"],
  ["if (!long && v % 10 === 0 && rnd(0, 2)) continue; ask = { bits: [bnFmt(v) + \" = \", { b: long ? 420 : 230 }]", "if (v % 10 === 0 && rnd(0, 2)) continue; ask = { bits: [bnFmt(v) + \" = \", { b: 230 }]"],
  ["{ b: (typeof defs[x.card] === \"string\" && defs[x.card].length > 8) ? 150 : 110 }]", "{ b: 110 }]"]
];
function nb(s) {
  if (s.indexOf("BIGBILLIONS") < 0) return s;
  s = swap(s, NB, ".nb");
  if (/BIGBILLIONS/.test(s)) throw new Error("big_billions_out.nb: a BIGBILLIONS line is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-25z" };

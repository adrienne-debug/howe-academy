/*
 * test_fixtures/kid_laundry_card_break_out.js — LL_BRKCARD (the kids' Your laundry card on a break day, 2026-12-27) taken out of this tree, for a test that rebuilds "the app before" from the
 * tree itself. A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/kid_laundry_card_break_out.js").out(indexSrc)
 */
"use strict";
const A = "// LL_BRKCARD_START", B = "// LL_BRKCARD_END\n";
const HOOKS = [
  [
    "((typeof llBrkKidHTML===\"function\")?llBrkKidHTML():\"\")/*LL_BRKCARD, cleaning day*/+",
    ""
  ],
  [
    "((typeof llBrkKidHTML===\"function\")?llBrkKidHTML():\"\")/*LL_BRKCARD*/+",
    ""
  ]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("kid_laundry_card_break_out: the LL_BRKCARD block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  HOOKS.forEach(function (h, i) {
    if (s.split(h[0]).length !== 2) throw new Error("kid_laundry_card_break_out: hook " + (i + 1) + " is not found once");
    s = s.split(h[0]).join(h[1]);
  });
  return s;
}
module.exports = { out, controlChain: "2026-12-29m" };

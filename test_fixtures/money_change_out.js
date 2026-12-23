/*
 * test_fixtures/money_change_out.js — MONEYCHANGE (Money Path stage 7, Making change, 2026-12-23) taken out of this tree, for a
 * test that rebuilds "the app before". index.html: the marked block goes, and the Money Path's record is version 1 again with
 * its old description. notebooks.js: the marked NB_MONEYCHANGE block goes. A tree without the block is returned as it is; a
 * change that is no longer found throws.
 *   require("./test_fixtures/money_change_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PAIRS = [
  ['starter:"money_path", starterVer:2,   // 🪙 MONEYPATH · 💵 MONEYCHANGE: 2 = stage 7, Making change (＋ Add the new stages)', 'starter:"money_path", starterVer:1,   // 🪙 MONEYPATH'],
  ['then dollars and cents ($3.52), then making change (pay a dollar for a 65\\u00A2 snack). Two new cards', 'then dollars and cents ($3.52). Two new cards']
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("money_change_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  if (s.indexOf("// MONEYCHANGE_START") < 0) return s;
  s = cut(s, "// MONEYCHANGE_START", "// MONEYCHANGE_END\n", "MONEYCHANGE");
  PAIRS.forEach(([now, before], i) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("money_change_out: change " + i + " not found once");
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (/MONEYCHANGE|monFewest|_monChg/.test(s)) throw new Error("money_change_out: something of MONEYCHANGE is left");
  return s;
}
function nb(s) {
  s = cut(s, "  // NB_MONEYCHANGE_START", "  // NB_MONEYCHANGE_END\n\n", "NB_MONEYCHANGE");
  if (/NB_MONEYCHANGE|mcAsks|MC_PAY/.test(s)) throw new Error("money_change_out: something of NB_MONEYCHANGE is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-23p" };

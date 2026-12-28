/*
 * test_fixtures/money_78_out.js — MONEY78 (Money Path stages 21–24, money for teens, 2026-12-28) taken out of this tree, for a
 * test that rebuilds "the app before". index.html: the marked block goes, and the Money Path's record is version 4 again with
 * its old description. notebooks.js: the marked NB_MONEY78 block goes (it has no hook-up line of its own: it rides on
 * NB_MONEYSENSE's, through NB_MONEY56's own-words box). A tree without the block is returned as it is; a change that is no
 * longer found throws.
 * It adds to MONEYSENSE's and MONEY56's own lists, so it is newer than both: money_56_out.js calls it first, and
 * control_chain.js takes it out ahead of them.
 *   require("./test_fixtures/money_78_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PAIRS = [
  ['starter:"money_path", starterVer:5,   // 🪙 MONEYPATH · 💵 MONEYCHANGE: 2 = stage 7, Making change · 💰 MONEYSENSE: 3 = stages 8–15, money sense · 🏦 MONEY56: 4 = stages 16–20, money for 5th and 6th grade · 🎓 MONEY78: 5 = stages 21–24, money for teens (＋ Add the new stages)', 'starter:"money_path", starterVer:4,   // 🪙 MONEYPATH · 💵 MONEYCHANGE: 2 = stage 7, Making change · 💰 MONEYSENSE: 3 = stages 8–15, money sense · 🏦 MONEY56: 4 = stages 16–20, money for 5th and 6th grade (＋ Add the new stages)'],
  ['investing, and risk, insurance and scams. Then, for 7th and 8th grade: careers and pay, credit and credit scores, comparing loans, and contracts. Two new cards', 'investing, and risk, insurance and scams. Two new cards']
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("money_78_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  if (s.indexOf("// MONEY78_START") < 0) return s;
  s = cut(s, "// MONEY78_START", "// MONEY78_END\n", "MONEY78");
  PAIRS.forEach(([now, before], i) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("money_78_out: change " + i + " not found once");
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (/MONEY78|MNY78_/.test(s)) throw new Error("money_78_out: something of MONEY78 is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks the Money Sense page by name: taken out first, as money_56_out.js does
  if (s.indexOf("// NB_MONEY78_START") < 0) return s;
  s = cut(s, "  // NB_MONEY78_START", "  // NB_MONEY78_END\n", "NB_MONEY78");
  if (/NB_MONEY78|M7_PRE|mny78Num|msAsk20/.test(s)) throw new Error("money_78_out: something of NB_MONEY78 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-28m" };

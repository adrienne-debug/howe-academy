/*
 * test_fixtures/money_56_out.js — MONEY56 (Money Path stages 16–20, money for 5th and 6th grade, 2026-12-25) taken out of this
 * tree, for a test that rebuilds "the app before". index.html: the marked block goes, and the Money Path's record is version 3
 * again with its old description. notebooks.js: the marked NB_MONEY56 block goes (it has no hook-up line of its own: it rides
 * on NB_MONEYSENSE's). A tree without the block is returned as it is; a change that is no longer found throws.
 * It adds to MONEYSENSE's own lists and reads the Ratios, Percents & Negative Numbers Path's stage list, so it is newer than
 * both: money_sense_out.js and ratio_path_out.js call it first, and control_chain.js takes it out ahead of them.
 *   require("./test_fixtures/money_56_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PAIRS = [
  ['starter:"money_path", starterVer:4,   // 🪙 MONEYPATH · 💵 MONEYCHANGE: 2 = stage 7, Making change · 💰 MONEYSENSE: 3 = stages 8–15, money sense · 🏦 MONEY56: 4 = stages 16–20, money for 5th and 6th grade (＋ Add the new stages)', 'starter:"money_path", starterVer:3,   // 🪙 MONEYPATH · 💵 MONEYCHANGE: 2 = stage 7, Making change · 💰 MONEYSENSE: 3 = stages 8–15, money sense (＋ Add the new stages)'],
  ['saving, budgets, interest and borrowing. Then, for 5th and 6th grade: banks and ways to pay, paychecks and taxes, smart shopping (unit prices, sales and tips, on cards shared with the Ratios, Percents & Negative Numbers Path), investing, and risk, insurance and scams. Two new cards', 'saving, budgets, interest and borrowing. Two new cards']
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("money_56_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./money_78_out.js").out(s);   // 🎓 MONEY78 (2026-12-28, stages 21–24) adds to this block's lists and changes its record line: taken out first
  if (s.indexOf("// MONEY56_START") < 0) return s;
  s = cut(s, "// MONEY56_START", "// MONEY56_END\n", "MONEY56");
  PAIRS.forEach(([now, before], i) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("money_56_out: change " + i + " not found once");
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (/MONEY56|M56_|m56Shared|_monDecks15/.test(s)) throw new Error("money_56_out: something of MONEY56 is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./money_78_out.js").nb(s);   // 🎓 NB_MONEY78 (2026-12-28) wraps this block: taken out first
  if (s.indexOf("// NB_MONEY56_START") < 0) return s;
  s = cut(s, "  // NB_MONEY56_START", "  // NB_MONEY56_END\n", "NB_MONEY56");
  if (/NB_MONEY56|M5_PRE|M5_BUYS|m5Words|msAsk15|msWeek15|msBody15|msKey15/.test(s)) throw new Error("money_56_out: something of NB_MONEY56 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-25m" };

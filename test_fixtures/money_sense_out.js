/*
 * test_fixtures/money_sense_out.js — MONEYSENSE (Money Path stages 8–15, money sense, 2026-12-24) taken out of this tree, for a
 * test that rebuilds "the app before". index.html: the marked block goes, and the Money Path's record is version 2 again with
 * its old description. notebooks.js: the marked NB_MONEYSENSE block goes with its 11 hook-up lines (ten in the five notebooks,
 * one in the exports). A tree without the block is returned as it is; a change that is no longer found throws.
 *   require("./test_fixtures/money_sense_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PAIRS = [
  ['starter:"money_path", starterVer:3,   // 🪙 MONEYPATH · 💵 MONEYCHANGE: 2 = stage 7, Making change · 💰 MONEYSENSE: 3 = stages 8–15, money sense (＋ Add the new stages)', 'starter:"money_path", starterVer:2,   // 🪙 MONEYPATH · 💵 MONEYCHANGE: 2 = stage 7, Making change (＋ Add the new stages)'],
  ['(pay a dollar for a 65\\u00A2 snack). After the coins comes money sense: needs and wants, goods and services, earning, spending choices, saving, budgets, interest and borrowing. Two new cards', '(pay a dollar for a 65\\u00A2 snack). Two new cards']
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("money_sense_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./money_56_out.js").out(s);   // 🏦 MONEY56 (2026-12-25, stages 16–20) adds to this block's lists: taken out first
  if (s.indexOf("// MONEYSENSE_START") < 0) return s;
  s = cut(s, "// MONEYSENSE_START", "// MONEYSENSE_END\n", "MONEYSENSE");
  PAIRS.forEach(([now, before], i) => {
    const at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("money_sense_out: change " + i + " not found once");
    s = s.slice(0, at) + before + s.slice(at + now.length);
  });
  if (/MONEYSENSE|MSN_PRE|_msnD|_msnF/.test(s)) throw new Error("money_sense_out: something of MONEYSENSE is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./money_56_out.js").nb(s);   // 🏦 NB_MONEY56 (2026-12-25) wraps this block: taken out first
  if (s.indexOf("// NB_MONEYSENSE_START") < 0) return s;
  s = cut(s, "\n  // NB_MONEYSENSE_START", "  // NB_MONEYSENSE_END\n", "NB_MONEYSENSE");
  let n = 0;
  s = s.split("\n").filter(l => { if (l.indexOf("NB_MONEYSENSE") < 0) return true; n++; return false; }).join("\n");
  if (n !== 11) throw new Error("money_sense_out: " + n + " hook-up lines, not 11");
  if (/NB_MONEYSENSE|msWeek|msStage|msEnPage|MS_PRE|moneySenseStage/.test(s)) throw new Error("money_sense_out: something of NB_MONEYSENSE is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-24m" };

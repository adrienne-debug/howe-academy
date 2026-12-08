/*
 * test_fixtures/health_wave_out.js — the Health wave of 2026-12-07/08 (slices 2, 2b, 4, 5, 7, 8 of PLAN_health_category_2026-11-17.md,
 * her "start those other 9" 2026-12-05, merged as ONE bundle — her "you can def merge multiple things at one time" 2026-12-08) taken
 * out, for tests that rebuild "the tree before" from the tree itself. Each slice keeps its own helper; this one runs them all, the
 * innermost first (🐾 ANIM pieces sit inside ❤️ HLV ones on shared lines). Taken out, index.html, health.js and house.js are the tree
 * the wave grew from, byte for byte (test_health_wave.js checks it while the merge base lacks the wave).
 *   const W=require("./test_fixtures/health_wave_out.js"); W.out(indexSrc); W.outHealth(healthJsSrc); W.outHouse(houseJsSrc)
 */
"use strict";
const HAO = require("./health_adjust_out.js"), HTO = require("./health_todo_out.js").out, HPAO = require("./health_parents_out.js"),
  HLO = require("./health_leaves_out.js").out, ANO = require("./animals_out.js");
// 💊 MEDREMIND (slice 7): its block and its three whole hook lines (as test_med_remind.js takes it out)
const MRO = s => s.replace(/^\/\/ MEDREMIND_START[\s\S]*?^\/\/ MEDREMIND_END\n/m, "").replace(/^[^\n]*\/\/ 💊 MEDREMIND[^\n]*\n/gm, "");
function out(s) { return HAO.out(HTO(HPAO.out(HLO(MRO(ANO.out(s)))))); }
function outHealth(s) { return HAO.outHealth(HTO(HPAO.outJs(s))); }
function outHouse(s) { return HLO(ANO.outHouse(s)); }
module.exports = { out, outHealth, outHouse };

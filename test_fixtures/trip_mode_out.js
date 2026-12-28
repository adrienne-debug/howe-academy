/*
 * test_fixtures/trip_mode_out.js — TRIPMODE (trip planner slice 7: the vacation-mode rules) taken out of this tree, for a test that
 * rebuilds an older app from pinned text ("the app before"). index.html: every change in trip_mode_changes.json ([where, as before,
 * as now]) put back, last first, each matching exactly once or the caller stops loudly. house.js: the TRIPTRAV block removed, LEDGERZERO's note line put back.
 * Keep trip_mode_changes.json in step when TRIPMODE's lines change (test_trip_mode.js checks every piece is in index.html once).
 *   const TM=require("./test_fixtures/trip_mode_out.js"); TM.idx(indexSrc) · TM.hjs(houseSrc)
 */
"use strict";
const fs = require("fs"), path = require("path");
const CH = JSON.parse(fs.readFileSync(path.join(__dirname, "trip_mode_changes.json"), "utf8")).changes;
function idx(s) {
  s = require("./plan_break_standdown_out.js").out(s);   // ⏸ BREAKSTAND (2026-12-03) sits on hdOv's TRIPMODE line: taken out first (its own test checks it)
  for (let i = CH.length - 1; i >= 0; i--) { const [w, before, now] = CH[i], n = s.split(now).length - 1;
    if (n !== 1) throw new Error("trip_mode_out: TRIPMODE piece \"" + w + "\" found " + n + "× in index.html"); s = s.replace(now, () => before); }
  s = s.replace('return (typeof tripDay==="function"&&(tripDay(iso)||{}).mode==="away")||(typeof holShortOn', () => 'return (typeof holShortOn');   // ↩ FSDAY (2026-12-28, Put back on a day) asks tripDay for a day with no chores: that part goes, and is guarded
  const a = s.indexOf("// TRIPFACE_START"), b = s.indexOf("// TRIPFACE_END\n");   // 🧳 TRIPFACE (slice 7b) is built on tripDay: its block goes too (its hooks are typeof-guarded)
  s = a >= 0 && b > a ? s.slice(0, a) + s.slice(b + "// TRIPFACE_END\n".length) : s;
  const c = s.indexOf("// UNITBREAK_START"), e = s.indexOf("// UNITBREAK_END\n");   // 🏖 UNITBREAK asks tripDay (a trip day is no break day at home): its block goes too (its hooks are typeof-guarded)
  s = c >= 0 && e > c ? s.slice(0, c) + s.slice(e + "// UNITBREAK_END\n".length) : s;
  const g = s.indexOf("// 🎄 HOLHOME_START"), h = s.indexOf("// HOLHOME_END\n");   // 🎄 HOLHOME widens the trip's own doors (tripFrom, tripRowOff, tripAny, tripAway): its block goes too (its hooks are typeof-guarded)
  return g >= 0 && h > g ? s.slice(0, g) + s.slice(h + "// HOLHOME_END\n".length) : s;
}
const ZNOW = '  if(!z.n){ r.note+=" · nothing taken ("+(z.why==="away"?"a day off":z.why==="pause"?"⏸ paused":"Take stars away was off")+")"; return; }   // TRIPMODE: starTakeAt says "away" before a trip\'s clean start',
  ZOLD = '  if(!z.n){ r.note+=" · nothing taken ("+(z.why==="pause"?"⏸ paused":"Take stars away was off")+")"; return; }';
function hjs(s) { const a = s.indexOf("// TRIPTRAV_START"), b = s.indexOf("// TRIPTRAV_END\n"); if (a < 0 || b < a) throw new Error("trip_mode_out: TRIPTRAV not found in house.js");
  if (s.split(ZNOW).length !== 2) throw new Error("trip_mode_out: the LEDGERZERO note line not found once in house.js"); return (s.slice(0, a) + s.slice(b + "// TRIPTRAV_END\n".length)).replace(ZNOW, () => ZOLD); }
module.exports = { idx, hjs, CHANGES: CH };

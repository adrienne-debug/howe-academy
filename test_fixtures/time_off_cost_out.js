/*
 * test_fixtures/time_off_cost_out.js — TIMEOFFCOST (the calm "what this moves" note when a vacation, holiday, kid day off or
 * co-op goes on or comes off the calendar; Andrew's ask 2026-12-15) taken out of index.html, for the control tests that
 * compare this tree with the tree it grew from byte for byte. Four pieces: the block, the calendar feed's line, the Mom's Day
 * line and the Month page line. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// TIMEOFFCOST_START") < 0) return s;
  const a = s.indexOf("// TIMEOFFCOST_START"), e = "// TIMEOFFCOST_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("time_off_cost_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  s = s.replace(/^      try\{ if\(typeof tocCheck==="function"\) tocCheck\(true\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  s = s.replace(/^  try\{ if\(typeof tocNoteHTML==="function"\) h\+=tocNoteHTML\(\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  s = s.replace(/^    try\{ if\(!kidWho&&typeof tocNoteHTML==="function"\) h\+=tocNoteHTML\(\); \}catch\(e\)\{\}[^\n]*\n/m, "");
  s = s.replace(/^    try\{ if\(!kidWho&&typeof tocPvSoon==="function"\) tocPvSoon\(\); \}catch\(e\)\{\}[^\n]*\n/m, "");   // the add form's preview (2026-12-16)
  if (/TIMEOFFCOST|tocCheck|tocNoteHTML|tocPvSoon/.test(s)) throw new Error("time_off_cost_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-15g" };   // "g": the newest of the day — taken out before STAYONTRACK (its Mom's Day line sits right above that one)

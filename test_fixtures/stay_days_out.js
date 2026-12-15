/*
 * test_fixtures/stay_days_out.js — STAYDAYS (the days 🎯 Stay on track adds are marked, and 🧹 Clear old make-ups leaves a
 * marked day alone; Andrew's ask 2026-12-15) taken out of index.html, for the control tests that compare this tree with the
 * tree it grew from byte for byte. Five pieces: the helper (stayIsDay, _stayMark) and its two calls inside the STAYONTRACK
 * block, and LMCLEAR's comment and filter line. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("STAYDAYS") < 0) return s;
  const a = s.indexOf("// STAYDAYS (Andrew's ask 2026-12-15"), b = s.indexOf("// her \"Yes\": put the chosen way into the calendar");
  if (a < 0 || b < a) throw new Error("stay_days_out: the helper was not found whole");
  s = s.slice(0, a) + s.slice(b);
  s = s.replace(/^    _stayMark\(kid,sk,o\.dates,true\);[^\n]*\n/m, "");
  s = s.replace(/^    _stayMark\(kid,sk,r\.dates,false\);[^\n]*\n/m, "");
  s = s.replace('return a[sk]===true&&!(typeof stayIsDay==="function"&&stayIsDay(kid,sk,d)); }).sort();   // 🎯 STAYDAYS: a day Stay on track added is not an old make-up\n', 'return a[sk]===true; }).sort();\n');
  s = s.replace(", oldest first — except a day 🎯 Stay on\n// track added (stayIsDay, STAYDAYS 2026-12-15): that one is hers on purpose, and it comes off by its own Undo or ✕ make-up.\n", ", oldest first.\n");
  if (/STAYDAYS|stayIsDay|_stayMark|stayDays/.test(s)) throw new Error("stay_days_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-15c" };   // "c": taken out before STAYONTRACK itself (the helper sits inside that block)

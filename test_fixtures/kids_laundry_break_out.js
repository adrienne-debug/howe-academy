/*
 * test_fixtures/kids_laundry_break_out.js — LL_KIDBREAK (the kids' laundry stays on their pages over a break, 2026-12-27) taken out of this
 * tree, for a test that rebuilds "the app before" from the tree itself: the one block and its two one-line hooks.
 * A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/kids_laundry_break_out.js").out(indexSrc)
 */
"use strict";
const A = "// LL_KIDBREAK_START", B = "// LL_KIDBREAK_END\n";
const HOOKS = [
  ['const iso=llKidIso(dayName), t=llToday(); if(!iso||iso<t) return "";   // LL_KIDBREAK\n', 'const iso=(typeof calDateForWeekDay==="function")?calDateForWeekDay(dayName):null, t=llToday(); if(!iso||iso<t) return "";\n'],
  ['iso=llKidIso(dn); if(!iso) return out;   // LL_KIDBREAK\n', 'iso=(dn&&typeof calDateForWeekDay==="function")?calDateForWeekDay(dn):null; if(!iso) return out;\n']
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("kids_laundry_break_out: the LL_KIDBREAK block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  HOOKS.forEach(function (h, i) {
    if (s.split(h[0]).length !== 2) throw new Error("kids_laundry_break_out: hook " + (i + 1) + " is not found once");
    s = s.split(h[0]).join(h[1]);
  });
  return s;
}
module.exports = { out, controlChain: "2026-12-29k" };

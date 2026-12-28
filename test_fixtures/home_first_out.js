/*
 * test_fixtures/home_first_out.js — 🏠 HOMEFIRST (a new family's first screen, 2026-12-27) taken out of a tree, for a test that rebuilds
 * "the app before" from the tree itself: its block and its two marked lines. A tree without it is returned as it is; a change that is no
 * longer found throws.   require("./test_fixtures/home_first_out.js").out(indexSrc)
 */
"use strict";
function out(s) {
  const a = s.indexOf("// HOMEFIRST_START"), end = "// HOMEFIRST_END\n", b = s.indexOf(end);
  if (a < 0) return s;
  if (b < a) throw new Error("home_first_out: the block's end is gone");
  s = s.slice(0, a) + s.slice(b + end.length);
  [[/  f\.noKids=!f\.roster\.length;[^\n]*\/\/ HOMEFIRST[^\n]*\n/, ""],
   [/return typeof homeFirstHold==="function"&&homeFirstHold\(\);   \/\/ HOMEFIRST\n/, "return false;\n"]].forEach(function (c, i) {
    if (s.split(c[0]).length !== 2) throw new Error("home_first_out: change " + i + " not found once");
    s = s.replace(c[0], c[1]);
  });
  // 🌙 HOMELOOK (the Evening look for the same screens) is one block of its own
  const la = s.indexOf("// HOMELOOK_START"), le = "// HOMELOOK_END\n", lb = s.indexOf(le);
  if (la >= 0) { if (lb < la) throw new Error("home_first_out: HOMELOOK's end is gone"); s = s.slice(0, la) + s.slice(lb + le.length); }
  // 🏁 HOMEREADY (the last set-up page, Sign out, Forgot password): one block and its two marked lines
  const ra = s.indexOf("// HOMEREADY_START"), re = "// HOMEREADY_END\n", rb = s.indexOf(re);
  if (ra >= 0) {
    if (rb < ra) throw new Error("home_first_out: HOMEREADY's end is gone"); s = s.slice(0, ra) + s.slice(rb + re.length);
    [[/  if\(typeof homeOutCardHTML==='function'\)[^\n]*\/\/ HOMEREADY[^\n]*\n/, ""], ["lastWeekNum:(monday||hrWeekend(st))?0:1", "lastWeekNum:monday?0:1"]].forEach(function (c, i) {
      if (s.split(c[0]).length !== 2) throw new Error("home_first_out: HOMEREADY change " + i + " not found once");
      s = s.replace(c[0], c[1]);
    });
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-29p" };

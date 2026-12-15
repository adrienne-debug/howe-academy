/*
 * test_fixtures/grid_end_live_out.js — GRIDENDLIVE (the Grid's "ends" line reads the live column's last lesson date, her
 * "Yes, fix it" 2026-12-15 after Sara's report) taken out of index.html, for the control tests that compare this tree with
 * the tree it grew from byte for byte. Three pieces: the comment lines, the gvEndLiveISO helper, and the two lines in
 * gvEndInfo that pick the date. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("function gvEndLiveISO(kid,sk){") < 0) return s;
  const n0 = s.length;
  s = s.replace(/^\/\/ GRIDENDLIVE \(her "Yes, fix it" 2026-12-15[^\n]*\n(?:\/\/[^\n]*\n){4}/m, "");
  s = s.replace(/^function gvEndLiveISO\(kid,sk\)\{\n[\s\S]*?^\}\n/m, "");
  s = s.replace(/^      const _lv=gvEndLiveISO\(kid,sk\);[^\n]*\n      const iso=\(_lv&&_lv>=cbTodayISO\(\)\)\?_lv:String\(s\.pacing\.builtThrough\);\n/m, "      const iso=String(s.pacing.builtThrough);\n");
  if (s.indexOf("gvEndLiveISO") >= 0 || s.indexOf("GRIDENDLIVE") >= 0 || s.length === n0) throw new Error("grid_end_live_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-15" };

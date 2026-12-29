/*
 * test_fixtures/worldrel_out.js — NB_WORLDREL (🕊️ the weekly World religions page, and the Hard chapters page beside the
 * child's own stage page, 2026-12-29) taken out of notebooks.js, for a test that rebuilds "the notebooks before" from the tree
 * itself: one marked block, four lines that carry its name, and two small changes inside the United States Path's page code.
 * A tree without the block is returned as it is; a piece that is not found exactly once throws. index.html's half (Take out /
 * Put back and USNBMORE) sits inside PCGATE, so pcgate_out.js takes it out.
 *   require("./test_fixtures/worldrel_out.js").nb(notebooksSrc)
 */
"use strict";
function nb(s) {
  const A = "  // NB_WORLDREL_START", B = "  // NB_WORLDREL_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("worldrel_out: NB_WORLDREL is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const lines = s.split("\n"), keep = lines.filter(l => !/\/\/ NB_WORLDREL:/.test(l)); if (lines.length - keep.length !== 4) throw new Error("worldrel_out: its four lines are not there once each");
  s = keep.join("\n");
  [[`    var us = ins && ins.us; if (!us || !us.stage) return [];
    var out = [us].concat(us.more || []).map(function (r) { return US_NB_STAGES[r.stage] ? US_NB_STAGES[r.stage](r, theme || UNIT_INSERT_THEMES.lincoln, weekNum, usNbGrade(r.grade)) : null; });   // us.more: a parent's-choice stage with a yes (USNBMORE), after the child's own stage page
    return out.filter(Boolean);
`, `    var us = ins && ins.us; if (!us || !us.stage || !US_NB_STAGES[us.stage]) return [];
    var p = US_NB_STAGES[us.stage](us, theme || UNIT_INSERT_THEMES.lincoln, weekNum, usNbGrade(us.grade));
    return p ? [p] : [];
`], [`    var twin = P[2] ? ev.map(function (c) { return usNbYear(c.def); }).filter(function (y, i, a) { return y && a.indexOf(y) !== i; })[0] : "";   // Stage 16: two events of one year, either box is right
    if (twin && !little) body += usNbNote("Two of these happened in " + e(twin) + ". Either box is right for them.");
`, ""]].forEach(([now, was]) => { if (s.split(now).length !== 2 && s.indexOf("function usStagePages") >= 0) throw new Error("worldrel_out: a changed line is not found once: " + now.slice(0, 60)); s = s.replace(now, () => was); });
  if (/wrl[A-Z]|WRL_|WORLDREL|us\.more/.test(s)) throw new Error("worldrel_out: something is left");
  return s;
}
module.exports = { nb, controlChain: "2026-12-29a" };

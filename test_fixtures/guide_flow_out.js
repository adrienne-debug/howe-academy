/*
 * test_fixtures/guide_flow_out.js — GUIDEFLOW (the parent guide's first page flows onto a second page when its list is too
 * long for one, 2026-12-25) taken out of notebooks.js, for a test that needs the guide page as it was. One cut: the marked
 * block. index.html has nothing of it. A tree without GUIDEFLOW is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/guide_flow_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // GUIDEFLOW_START", E = "  // GUIDEFLOW_END\n";
function nb(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("guide_flow_out: GUIDEFLOW is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };

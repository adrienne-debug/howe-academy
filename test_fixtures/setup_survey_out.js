/*
 * test_fixtures/setup_survey_out.js — SETUPSURVEY (🧭 "Set up school", the new family's set-up survey, first version, 2026-12-25)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. The change is the one block, put back
 * to nothing (everything from its START line through its END line), and the one hook line where the listeners start.
 * A tree without SETUPSURVEY_START is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/setup_survey_out.js").out(indexSrc)
 */
"use strict";
const A = "// SETUPSURVEY_START", B = "// SETUPSURVEY_END\n";
const HOOK = '    if(typeof svyListen==="function") svyListen();   // \u{1F9ED} SETUPSURVEY: the set-up survey\u2019s family answers (settings/setup) arrive with the rest\n';
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("setup_survey_out: the SETUPSURVEY block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (s.split(HOOK).length !== 2) throw new Error("setup_survey_out: the listener hook line is not found once");
  return s.replace(HOOK, "");
}
module.exports = { out, controlChain: "2026-12-26x" };

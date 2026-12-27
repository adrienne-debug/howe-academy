/*
 * test_fixtures/laundry_roll_safe_out.js — LL_ROLLSAFE (the day's roll never saves an older copy over the plan, 2026-12-27) taken out of this tree, for a test that rebuilds "the app before" from the
 * tree itself. A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/laundry_roll_safe_out.js").out(indexSrc)
 */
"use strict";
const A = "// LL_ROLLSAFE_START", B = "// LL_ROLLSAFE_END\n";
const HOOKS = [
  [
    "  llRollSave(today,u); }   // LL_ROLLSAFE\n",
    "  llWrite(u); }\n"
  ],
  [
    "if(laundryLine.asOf&&laundryLine.asOf>=today){ _llRollU=null; /* LL_ROLLSAFE: the line is already on today — a roll still waiting to save is out of date */ return; }\n",
    "if(laundryLine.asOf&&laundryLine.asOf>=today) return;\n"
  ]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("laundry_roll_safe_out: the LL_ROLLSAFE block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  HOOKS.forEach(function (h, i) {
    if (s.split(h[0]).length !== 2) throw new Error("laundry_roll_safe_out: hook " + (i + 1) + " is not found once");
    s = s.split(h[0]).join(h[1]);
  });
  return s;
}
module.exports = { out, controlChain: "2026-12-29l" };

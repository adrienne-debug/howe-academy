/*
 * test_fixtures/forfeit_ask_out.js — FORFEITASK (a day's stars are forfeited only when the server holds no claim, 2026-12-27) taken out of this tree, for a test that rebuilds "the app before" from the
 * tree itself. A tree without it is returned as it is; a change no longer found exactly once throws.
 *   require("./test_fixtures/forfeit_ask_out.js").out(indexSrc)
 */
"use strict";
const A = "// FORFEITASK_START", B = "// FORFEITASK_END\n";
const HOOKS = [
  [
    "      _forfeitIfNone(kid,d,{status:\"forfeited\",earned,forfeitedTs:nowTs()});   // FORFEITASK\n",
    "      _setPointClaim(kid,d,{status:\"forfeited\",earned,forfeitedTs:nowTs()});\n"
  ]
];
function out(s) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("forfeit_ask_out: the FORFEITASK block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  HOOKS.forEach(function (h, i) {
    if (s.split(h[0]).length !== 2) throw new Error("forfeit_ask_out: hook " + (i + 1) + " is not found once");
    s = s.split(h[0]).join(h[1]);
  });
  return s;
}
module.exports = { out, controlChain: "2026-12-29n" };

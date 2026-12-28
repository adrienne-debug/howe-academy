/*
 * test_fixtures/auth_words_out.js — AUTHWORDS (plain words on the sign-in card, 2026-12-27) taken out of a tree: its block, and the one line
 * in haAuthSubmit that calls it. A tree without it is returned as it is; a change no longer found throws.
 */
"use strict";
const NOW = "    haAuthShow(haAuthWords(err));\n", BEFORE = `    const code=String(err&&err.code||"");
    haAuthShow(/wrong-password|invalid-credential|user-not-found|invalid-login/.test(code)?"That email or password isn't right.":
      /too-many/.test(code)?"Too many tries — wait a minute.":/network/.test(code)?"No connection — try again.":(err&&err.message)||"Couldn't sign in.");
`;
function out(s) {
  const a = s.indexOf("// AUTHWORDS_START"), end = "// AUTHWORDS_END\n", b = s.indexOf(end);
  if (a < 0) return s;
  if (b < a || s.split(NOW).length !== 2) throw new Error("auth_words_out: a change is not found once");
  s = s.slice(0, a) + s.slice(b + end.length);
  return s.split(NOW).join(BEFORE);
}
module.exports = { out, controlChain: "2026-12-29p" };

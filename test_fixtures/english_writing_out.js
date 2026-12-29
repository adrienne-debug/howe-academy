/*
 * test_fixtures/english_writing_out.js — ENGWRITE (✍️ the high school class "English: writing", Adrienne 2026-12-29: "Yes, build
 * all 17") taken out of index.html, for a test that rebuilds "the app before" from the tree itself, and for the Writing path's
 * own tests, which let nothing outside the WRITEPATH block name the path's doors (this class switches the path on through them).
 * The class in index.html is ONE marked block that changes no other line (it joins the 🎓 class list by wrapping the list's
 * readers from inside the block): it is cut from its start mark to the end of its end mark's line. The class has no cards and
 * no block of its own in notebooks.js: its pages are steps 17–26 of the Writing path, inside the WRITEPATH blocks, which stay
 * (nb() hands notebooks.js back as it is). It pushes nothing onto the 🎓 HSCLASS lists.
 * A tree without the class is returned as it is; a start mark with no end mark, or two blocks, throws.
 *   require("./test_fixtures/english_writing_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const S = "// ENGWRITE_START", E = "// ENGWRITE_END\n";
function out(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || (a > 0 && s[a - 1] !== "\n")) throw new Error("english_writing_out: the ENGWRITE block is not found once, whole");
  const t = s.slice(0, a) + s.slice(b + E.length);
  if (/ENGWRITE|\bEW_[A-Z]|\bew[A-Z][A-Za-z0-9]*\(|_ewSeen|_ewDropped|english_writing/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("english_writing_out: something of ENGWRITE is left");
  return t;
}
function nb(s) { return s; }
module.exports = { out, nb, hsClass: true, controlChain: "2027-01-03f" };

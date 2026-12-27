/*
 * test_fixtures/first_fill_out.js — FIRSTFILL (a first-week unit page is worth a child's time: the Upper grammar, Lines and
 * angles and Art pages of a 5th–8th grade library notebook get more to do with the same cards, 2026-12-26) taken out of
 * notebooks.js, for a test that needs those pages as their builders wrote them. One cut: the marked block. index.html has
 * nothing of it. A tree without FIRSTFILL is returned as it is; a block not found exactly once throws.
 *   require("./test_fixtures/first_fill_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // FIRSTFILL_START", E = "  // FIRSTFILL_END\n";
function nb(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("first_fill_out: FIRSTFILL is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };

/*
 * test_fixtures/look34_out.js — LOOK34 (the 📚 3rd–4th grade daily page joins the child's look: the look's cheer on the goal box,
 * the look's soft colour on the goal and closing boxes; 2026-12-24) taken out of notebooks.js, for the older look tests that pin
 * the 3rd–4th page as it was. One cut: the marked block. index.html has nothing of it. A tree without LOOK34 is returned as it
 * is; a block not found exactly once throws.
 *   require("./test_fixtures/look34_out.js").nb(notebooksSrc)
 */
"use strict";
const S = "  // LOOK34_START", E = "  // LOOK34_END\n";
function nb(s) {
  const a = s.indexOf(S);
  if (a < 0) return s;
  const b = s.indexOf(E, a);
  if (b < 0 || s.indexOf(S, a + 1) >= 0 || s.indexOf(E, b + 1) >= 0) throw new Error("look34_out: LOOK34 is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { nb };

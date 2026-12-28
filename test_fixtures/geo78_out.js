/*
 * test_fixtures/geo78_out.js — GEO78 (the Geography Path's Stages 22–26 · the five 7th–8th grade side stages, "People and
 * the world", 2026-12-28) taken out of this tree, for a test that rebuilds "the app before" from the tree itself. In
 * index.html the feature is ONE marked block and nothing else (it wraps the record helper of the stages before it), and in
 * notebooks.js it is ONE marked block and nothing else (it joins the 5th–6th boxes from inside), so each is cut out whole.
 * A tree without the block is returned as it is. It is newer than side_seq_out.js and geo56_out.js and sits right after
 * the blocks they look for, so both take it out first (controlChain).
 *   require("./test_fixtures/geo78_out.js").out(indexSrc)
 *   require("./test_fixtures/geo78_out.js").nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, left, what) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("geo78_out: " + what + " is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (left.test(s)) throw new Error("geo78_out: something of " + what + " is left");
  return s;
}
function out(s) { return cut(s, "// GEO78_START", "// GEO78_END\n", /g78[A-Z]|G78_|GEO78/, "GEO78"); }
function nb(s) { return cut(s, "  // NB_GEO78_START", "  // NB_GEO78_END\n", /g78[A-Z]|G78_|NB_GEO78/, "NB_GEO78"); }
module.exports = { out, nb, controlChain: "2026-12-28y" };

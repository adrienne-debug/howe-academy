/*
 * test_fixtures/spell56_out.js — SPELL56 (the Spelling Path's 5th–6th grade stages, 8–16, 2026-12-25) and its paper, NB_SPELL56,
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   out(indexSrc)     — index.html without the SPELL56 block (everything from its START line through its END line)
 *   nb(notebooksSrc)  — notebooks.js without the NB_SPELL56 block, its three whole lines in generateLibrary that name s56 and
 *                       its two whole lines in the 6th grade builder that name sp56ln
 * A tree without the block is returned as it is; a block or line not found exactly as expected throws.
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A);
  if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("spell56_out: the " + who + " block is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) { return cut(require("./spell78_out.js").out(s), "// SPELL56_START", "// SPELL56_END\n", "SPELL56"); }   // 🐝 SPELL78 (2026-12-28) builds on this block: taken out first
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./spell78_out.js").nb(s);   // 🐝 NB_SPELL78 (2026-12-28) builds on this block: taken out first
  if (s.indexOf("  // NB_SPELL56_START") < 0) return s;
  s = cut(s, "  // NB_SPELL56_START", "  // NB_SPELL56_END\n\n", "NB_SPELL56");
  const lines = s.split("\n"), keep = lines.filter((l) => !/\bs56\b|\bsp56ln\b/.test(l));
  if (lines.length - keep.length !== 5) throw new Error("spell56_out: expected five lines naming s56 or sp56ln, found " + (lines.length - keep.length));
  return keep.join("\n");
}
module.exports = { out, nb, controlChain: "2026-12-25t" };

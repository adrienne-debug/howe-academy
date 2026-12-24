/*
 * test_fixtures/nb_wait_note_out.js — NBWAITNOTE (🌱 the Notebook tab says which pages are waiting for a unit, 2026-12-23) taken
 * out of this tree, for a test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js).
 * Index: the one NBWAITNOTE_WIRE block (it wraps the Customize card's set-up row after GRADEUNITS and UNITFEED). Notebooks: the NBWAITNOTE
 * block, its export line, and the one word it added to the line above it in LIBUNITRULE. A tree without it is returned as it
 * is; a change not found exactly once throws.
 *   require("./test_fixtures/nb_wait_note_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A), b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("nb_wait_note_out: " + who + " is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function swap(s, now, before, who) {
  const at = s.indexOf(now);
  if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("nb_wait_note_out: " + who + " is not there once");
  return s.slice(0, at) + before + s.slice(at + now.length);
}
function out(s) {
  if (s.indexOf("// NBWAITNOTE_WIRE_START") < 0) return s;
  return cut(s, "// NBWAITNOTE_WIRE_START", "// NBWAITNOTE_WIRE_END\n", "the NBWAITNOTE_WIRE block");
}
const EXPORT = "    waitingPages: nbWaiting,            // 🌱 NBWAITNOTE: the pages that are waiting for a unit, for the Notebook tab's note\n";
const PLAN_NOW = "      return lines.length ? { ctx: c2, am: trim, lines: lines, wait: wait } : null;   // wait: the same words, for the app's note (NBWAITNOTE)\n";
const PLAN_WAS = "      return lines.length ? { ctx: c2, am: trim, lines: lines } : null;\n";
function nb(s) {
  s = require("./lib34_rule_out.js").nb(s);   // 🌱 LIB34RULE (2026-12-24) wraps lurBuild and nbWaiting from its own block: taken out first
  if (s.indexOf("  // NBWAITNOTE_START") < 0) return s;
  s = cut(s, "  // NBWAITNOTE_START", "  // NBWAITNOTE_END\n", "the NBWAITNOTE block");
  s = swap(s, EXPORT, "", "the export line");
  return swap(s, PLAN_NOW, PLAN_WAS, "the plan line");
}
module.exports = { out, nb, controlChain: "2026-12-24n" };

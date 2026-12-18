/*
 * test_fixtures/claude_view_out.js — CLAUDEVIEW (🔎 Claude's read-only view: one file in Storage that copies each kid's drill
 * status; Andrew's ask 2026-12-18) taken out of index.html, for the control tests that compare this tree with the tree it grew
 * from byte for byte. Two pieces: the block and the Settings line. A tree without the feature is returned as it is.
 */
"use strict";
function out(s) {
  if (s.indexOf("// CLAUDEVIEW_START") < 0) return s;
  const a = s.indexOf("// CLAUDEVIEW_START"), e = "// CLAUDEVIEW_END\n", b = s.indexOf(e);
  if (b < a) throw new Error("claude_view_out: the block was not found whole");
  s = s.slice(0, a) + s.slice(b + e.length);
  s = s.replace(/^  if\(typeof cvCardHtml==="function"\) pinHtml\+=cvCardHtml\(\);[^\n]*\n/m, "");
  if (/CLAUDEVIEW|cvCardHtml|cvSend|cvBuild/.test(s)) throw new Error("claude_view_out: the change was not found whole");
  return s;
}
module.exports = { out, controlChain: "2026-12-18" };

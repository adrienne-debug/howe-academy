/*
 * test_fixtures/sounds_soon_out.js — SOUNDSOON (2026-12-28) taken out of an index.html text, for the control tests: its block and its
 * four lines. A text without it is returned as it is; a half-changed one throws.
 */
"use strict";
const LINES = [
  /^  if\(_jset\.auto_pull&&typeof ssoAfterScores==="function"\)[^\n]*\n/m,
  /^    if\(_jset\.auto_pull&&typeof ssoAfterScores==="function"\)[^\n]*\n/m,
  /^    if\(ss&&typeof ssoRowHtml==="function"\)[^\n]*\n/m,
  /^  if\(cat==="Letter Sounds"&&typeof ssoFace==="function"[^\n]*\n/m
];
function out(s) {
  const a = s.search(/^\/\/ SOUNDSOON_START/m); if (a < 0) return s;
  const e = "// SOUNDSOON_END\n", b = s.indexOf(e, a); if (b < 0) throw new Error("sounds_soon_out: SOUNDSOON_END not found");
  s = s.slice(0, a) + s.slice(b + e.length);
  LINES.forEach((re, i) => { const n = (s.match(new RegExp(re.source, "gm")) || []).length; if (n !== 1) throw new Error("sounds_soon_out: line " + i + " found " + n + " times"); s = s.replace(re, ""); });
  return s;
}
module.exports = { out, controlChain: "2027-01-03b" };

/*
 * test_fixtures/lessons_out.js — LESSONS (2026-12-28) taken out of an index.html text, for the control tests: its block, its one
 * line in each place, back to the tree it grew from. A text without LESSONS is returned as it is; a half-changed one throws.
 * lessons.js, lessons/ and sw.js's own block are not part of index.html.
 */
"use strict";
const LINES = [
  /^  setTimeout\(function\(\)\{ try\{ if\(typeof lsnDrawn==="function"\) lsnDrawn\(document[^\n]*\n/m,
  /^  try\{ if\(typeof lsnDrawn==="function"\) lsnDrawn\(el\);[^\n]*\n/m,
  /^    if\(typeof lsnDrawn==="function"\) lsnDrawn\.now=[^\n]*\n/m,
  /^  if\(H\.step!=="hand"&&typeof lsnCard==="function"\)[^\n]*\n/m,
  /^  try\{ if\(typeof lsnMomDayHtml==="function"\) h\+=lsnMomDayHtml\(\);[^\n]*\n/m,
  /^  if \(mhqView === "lessons"\) return[^\n]*\n/m,
  /^         \(\(typeof lsnHqHtml === "function"\) \?[^\n]*\n/m,
  /^  try\{ if\(typeof lsnPaint==="function"\) lsnPaint\(\);[^\n]*\n/m
];
function out(s) {
  const a = s.search(/^\/\/ LESSONS_START/m); if (a < 0) return s;
  const e = "// LESSONS_END\n", b = s.indexOf(e, a); if (b < 0) throw new Error("lessons_out: LESSONS_END not found");
  s = s.slice(0, a) + s.slice(b + e.length);
  LINES.forEach((re, i) => { const n = (s.match(new RegExp(re.source, "gm")) || []).length; if (n !== 1) throw new Error("lessons_out: line " + i + " found " + n + " times"); s = s.replace(re, ""); });
  return s;
}
module.exports = { out, controlChain: "2027-01-03" };   // first: its lines sit between lines the older fixtures look for

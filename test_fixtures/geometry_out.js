/*
 * test_fixtures/geometry_out.js — GEOMETRY (📐 Geometry, a high school class built the same way as Algebra 1, 2026-12-29)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// GEOMETRY_START … // GEOMETRY_END). While the class list's block is in
 *     the tree, the stand-in row this class replaced ("Geometry, the first steps") is put back where it was, and the line
 *     about it in that block's comment is taken out.
 *   · notebooks.js: the block is cut by its marks (// NB_GEOMETRY_START … // NB_GEOMETRY_END).
 * The class edits no shared line: it pushes onto the classes' two lists from its own blocks. It is a class written after
 * Algebra 1, so it says hsClass: true and algebra1_out.js takes it out first by itself.
 * A tree without the feature is returned as it is; a piece no longer found once throws.
 *   require("./test_fixtures/geometry_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const ROW = "  {key:\"geometry_start\",name:\"Geometry, the first steps\",subject:\"math\",usual:[\"10\"],after:[\"algebra1\"],what:\"circles, angle pairs, similar shapes, the Pythagorean theorem, volume\",parts:[[\"Shapes\",11]]},\n";
const NOTE = "// Geometry is written too (its own unit, block GEOMETRY): its stand-in row \"Geometry, the first steps\" is gone.\n";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function once(x, piece, who) { const at = x.indexOf(piece);
  if (at < 0 || x.indexOf(piece, at + 1) >= 0) throw new Error(who + ": piece not found once: " + piece.slice(0, 80));
  return at; }
function out(s) {
  let t = cut(s, "// GEOMETRY_START", "// GEOMETRY_END\n", "geometry_out"); if (t == null) return s;
  if (t.indexOf("// HSCOURSES_START") >= 0) {
    let at = once(t, NOTE, "geometry_out"); t = t.slice(0, at) + t.slice(at + NOTE.length);
    // the row goes back under the first math row of the list (or at the top of the list when that row is gone)
    const first = "\n  {key:\"algebra_ready\"", top = "const HSC_LIST=[\n";
    if (t.indexOf(first) >= 0) { at = t.indexOf("\n", once(t, first, "geometry_out") + 1) + 1; } else at = once(t, top, "geometry_out") + top.length;
    t = t.slice(0, at) + ROW + t.slice(at);
  }
  if (/GEOMETRY|gmc[A-Z]|GMC_|geometry_class/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("geometry_out: something of GEOMETRY is left");
  return t;
}
function nb(s) {
  const t = cut(s, "  // NB_GEOMETRY_START", "  // NB_GEOMETRY_END\n", "geometry_out.nb"); if (t == null) return s;
  if (/gmn[A-Z]|GMN_|GMC_|GEOMETRY/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("geometry_out.nb: something of NB_GEOMETRY is left");
  return t;
}
module.exports = { out, nb, ROW, NOTE, hsClass: true, controlChain: "2027-01-03b" };

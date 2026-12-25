/*
 * test_fixtures/shapes_ang_out.js — SHAPESANG (the Shapes Path's stage 6, Measuring angles, with its drill pictures, 2026-12-24)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Each change is [the text now, the text
 * before], put back from the bottom up; the marked block is cut out whole. A tree without SHAPESANG is returned as it is; a
 * change that is no longer found throws (rebuild this file from the diff of the SHAPESANG lines).
 *   require("./test_fixtures/shapes_ang_out.js").out(indexSrc)
 */
"use strict";
const GEOVOL = require("./geo_vol_out.js");   // GEOVOL (2026-12-25) wraps spAngVis and the Lines and angles page: taken out first
const INDEX = [
[
"    [\"Symmetry\",[\"Line of symmetry\"]]]},\n  {n:6,label:\"Measuring angles\",fams:[[\"Turns\",[\"Quarter turn\",\"Half turn\",\"Full turn\"]],[\"Straight angle & protractor\",[\"Straight angle\",\"Protractor\"]],   // SHAPESANG (2026-12-24): 4th grade\n    [\"Read the protractor: small angles\",[\"30 degrees\",\"45 degrees\",\"60 degrees\"]],[\"Read the protractor: big angles\",[\"90 degrees\",\"120 degrees\",\"135 degrees\",\"150 degrees\"]]]}];\n",
"    [\"Symmetry\",[\"Line of symmetry\"]]]}];\n"
],
[
"starter:\"shapes_path\", starterVer:3,   // SHAPESUP: 2 = stages 4 and 5 · SHAPESANG: 3 = stage 6, Measuring angles (＋ Add the new stages)\n",
"starter:\"shapes_path\", starterVer:2,   // SHAPESUP: 2 = stages 4 and 5 (＋ Add the new stages)\n"
],
[
"symmetry) for the grades after. Last, measuring angles: turns, the straight angle and reading a protractor.\",   // SHAPESUP · SHAPESANG\n",
"symmetry) for the grades after.\",   // SHAPESUP\n"
],
[
"  if(typeof spAngVis===\"function\"){ const g=spAngVis(name,px); if(g) return g; }   // SHAPESANG: the Shapes Path's stage 6 pictures\n",
""
]
];
function out(s) {
  s = GEOVOL.out(s);
  const A = "// SHAPESANG_START", B = "// SHAPESANG_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("shapes_ang_out: SHAPESANG is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("shapes_ang_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  if (/SHAPESANG|spAngVis|angDraw|angProtractor|Measuring angles/.test(s)) throw new Error("shapes_ang_out: something of SHAPESANG is left");
  return s;
}
// notebooks.js without SHAPESANG and without OLDERUNITS (the 📚 library pages that came with it): the two marked blocks and
// the one line in generateLibrary. A tree without them is returned as it is.
function nb(s) {
  s = GEOVOL.nb(s);
  [["  // SHAPESANG_START", "  // SHAPESANG_END\n"], ["  // OLDERUNITS_START", "  // OLDERUNITS_END\n"]].forEach(function (m) {
    const a = s.indexOf(m[0]); if (a < 0) return;
    const b = s.indexOf(m[1], a);
    if (b < 0 || s.indexOf(m[0], a + 1) >= 0) throw new Error("shapes_ang_out.nb: not one marked block: " + m[0]);
    s = s.slice(0, a) + s.slice(b + m[1].length);
  });
  s = s.split("\n").filter(function (l) { return !/\/\/ OLDERUNITS: /.test(l); }).join("\n");
  if (/SHAPESANG|OLDERUNITS|ouLibPages|angDraw/.test(s)) throw new Error("shapes_ang_out.nb: something is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-26" };

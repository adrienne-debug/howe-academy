/*
 * test_fixtures/nbt_color_out.js — NBTCOLOR (🎨 color a tablet notebook page, Adrienne's ask 2026-12-28) taken out of this tree, for a
 * test that rebuilds "the app before" from the tree itself (test_drill_pause through control_chain.js). Index only: the NBTCOLOR block
 * with the marker line after it, and its hook lines, each a whole line of its own. A tree without it is returned as it is; a part that
 * is not found once throws.
 *   require("./test_fixtures/nbt_color_out.js").out(indexSrc)
 */
"use strict";
const A = "// NBTCOLOR_START", B = "// NBTCOLOR_END\n// ⇢ nbcolor.js: NBTCOLORPAGE\n";
const LINES = [
  "  if(name===\"nbcolor\") return typeof ncoOpen===\"function\";   // 🎨 NBTCOLOR (nbcolor.js: coloring a notebook page)\n",
  "  if(typeof nbtColorPage===\"function\") nbtColorPage(v);   // 🎨 NBTCOLOR: this page's color\n",
  "  if(typeof ncoClose===\"function\") ncoClose();   // 🎨 NBTCOLOR: an open coloring screen saves its color first\n",
  "      (typeof nbtColorBtn===\"function\"?nbtColorBtn(v):\"\")+   // 🎨 NBTCOLOR: color this page\n",
  "    if(nbtView===v&&v.page===pg&&typeof nbtColorGot===\"function\") nbtColorGot(v,pg,d);   // 🎨 NBTCOLOR: the page's color, from the same read\n"
];
function out(s) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("nbt_color_out: the NBTCOLOR block is not found once");
  s = s.slice(0, a) + s.slice(b + B.length);
  LINES.forEach((l, i) => { if (s.split(l).length !== 2) throw new Error("nbt_color_out: line " + i + " not found once: " + l.slice(0, 80)); s = s.replace(l, () => ""); });
  if (/nbtColor|NBTCOLOR|ncoClose|nbcolor/.test(s)) throw new Error("nbt_color_out: something of NBTCOLOR is left");
  return s;
}
module.exports = { out, controlChain: "2027-01-04k" };

/*
 * test_fixtures/links_out.js — HLINKS (🔗 linked chores, step 1: links as data, ⋯ More ▸ 🔗 Linked, the chore card's line; her
 * "Yes, start PR 1" 2026-12-08) taken out of a tree, for a test that rebuilds "the app before" from the tree itself: the
 * HLINKS_START … HLINKS_END block (index.html), the HLINKS_UI_START … HLINKS_UI_END block (house.js) and every /*HLINKS*\/ … /*HLINKS_*\/
 * piece in both. A tree without HLINKS is returned as it is.
 *   const HL=require("./test_fixtures/links_out.js"); HL.out(indexSrc) · HL.outHouse(houseSrc)
 */
"use strict";
function cut(s, a, b) { const i = s.indexOf(a); if (i < 0) return s; const j = s.indexOf(b, i); if (j < 0) throw new Error("links_out: " + a + " has no end"); return s.slice(0, i) + s.slice(j + b.length); }
function pieces(s) { return s.replace(/ *\/\*HLINKS\*\/(?:(?!\/\*HLINKS)[\s\S])*?\/\*HLINKS_\*\/[^\n]*HLINKS_UI:[^\n]*\n/g, "").replace(/\/\*HLINKS\*\/(?:(?!\/\*HLINKS)[\s\S])*?\/\*HLINKS_\*\//g, ""); }
// Step 2 (HLGRID, 2026-12-09) stands on step 1: a tree with it has it taken out first (test_fixtures/links_grid_out.js).
const HG = require("./links_grid_out.js");
function out(s) { return pieces(cut(HG.out(s), "// HLINKS_START", "// HLINKS_END\n")); }
function outHouse(s) { return pieces(cut(HG.outHouse(s), "// HLINKS_UI_START", "// HLINKS_UI_END\n")); }
module.exports = { out, outIndex: out, outHouse };

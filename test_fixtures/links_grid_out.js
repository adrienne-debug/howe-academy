/*
 * test_fixtures/links_grid_out.js — HLGRID (🔗 linked chores, step 2: the plan puts each follower on its lead's day; her "yes"
 * 2026-12-09) taken out of a tree: the HLGRID_START … HLGRID_END block (index.html) and every /*HLGRID*\/ … /*HLGRID_*\/ piece in
 * index.html and house.js. A tree without HLGRID is returned as it is.
 *   const HG=require("./test_fixtures/links_grid_out.js"); HG.out(indexSrc) · HG.outHouse(houseSrc)
 */
"use strict";
function cut(s, a, b) { const i = s.indexOf(a); if (i < 0) return s; const j = s.indexOf(b, i); if (j < 0) throw new Error("links_grid_out: " + a + " has no end"); return s.slice(0, i) + s.slice(j + b.length); }
function pieces(s) { return s.replace(/^[ \t]*\/\*HLGRID\*\/(?:(?!\/\*HLGRID)[\s\S])*?\/\*HLGRID_\*\/[ \t]*\n/gm, "").replace(/\/\*HLGRID\*\/(?:(?!\/\*HLGRID)[\s\S])*?\/\*HLGRID_\*\//g, ""); }   // whole-line pieces with their line, then the pieces inside a line
// Step 3 (HLWAIT, 2026-12-09) stands on step 2: a tree with it has it taken out first (test_fixtures/links_wait_out.js).
const HWT = require("./links_wait_out.js");
function out(s) { return pieces(cut(HWT.out(s), "// HLGRID_START", "// HLGRID_END\n")); }
// The 🔗 Linked page's last sentence was step 1's "For now …"; step 2 put its own in its place (a marked piece), so the old one goes back.
const NOW = "once the lead chore is done. </div>';", BEFORE = "once the lead chore is done. For now this list keeps your links and shows each chore\\'s next day; the plan starts lining them up in the next update.</div>';";
function outHouse(s) { s = HWT.outHouse(s); if (s.indexOf("/*HLGRID*/") < 0) return s; s = pieces(s); if (s.indexOf(NOW) < 0) throw new Error("links_grid_out: the 🔗 Linked page's sentence is not found"); return s.replace(NOW, BEFORE); }
module.exports = { out, outIndex: out, outHouse };

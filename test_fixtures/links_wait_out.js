/*
 * test_fixtures/links_wait_out.js — HLWAIT (🔗 linked chores, step 3: an "After" chore waits for its lead; her "yes" 2026-12-09) taken
 * out of a tree: the HLWAIT_START … HLWAIT_END block (index.html) and every /*HLWAIT*\/ … /*HLWAIT_*\/ piece in index.html and house.js.
 * One piece wrapped an old line's value in brackets (the list row's rotTag); the brackets go too. A tree without HLWAIT is returned as it is.
 *   const HWT=require("./test_fixtures/links_wait_out.js"); HWT.out(indexSrc) · HWT.outHouse(houseSrc)
 */
"use strict";
function cut(s, a, b) { const i = s.indexOf(a); if (i < 0) return s; const j = s.indexOf(b, i); if (j < 0) throw new Error("links_wait_out: " + a + " has no end"); return s.slice(0, i) + s.slice(j + b.length); }
function pieces(s) { return s.replace(/^[ \t]*\/\*HLWAIT\*\/(?:(?!\/\*HLWAIT)[\s\S])*?\/\*HLWAIT_\*\/[ \t]*\n/gm, "").replace(/\/\*HLWAIT\*\/(?:(?!\/\*HLWAIT)[\s\S])*?\/\*HLWAIT_\*\//g, ""); }
const ROT_NOW = "const rotTag=(st.rot?' <span class=\"cadtag\" style=\"color:#c2410c;border-color:#fed7aa\">🔄 rotates</span>':'');", ROT_BEFORE = "const rotTag=st.rot?' <span class=\"cadtag\" style=\"color:#c2410c;border-color:#fed7aa\">🔄 rotates</span>':'';";
function out(s) { if (s.indexOf("HLWAIT") < 0) return s; s = pieces(cut(s, "// HLWAIT_START", "// HLWAIT_END\n")); if (s.indexOf(ROT_NOW) < 0) throw new Error("links_wait_out: the list row's rotTag line is not found"); return s.replace(ROT_NOW, ROT_BEFORE); }
function outHouse(s) { return pieces(s); }
module.exports = { out, outIndex: out, outHouse };

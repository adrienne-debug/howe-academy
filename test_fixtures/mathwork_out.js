/*
 * test_fixtures/mathwork_out.js — MATHWORK (✏️ math problems to work out live in the notebook, 2026-12-28) taken out of index.html and
 * notebooks.js: one marked block in each, and the lines in index.html that call it. For the older tests that rebuild "the app before".
 * A tree without MATHWORK is returned as it is; a line no longer found once throws.
 *   require("./test_fixtures/mathwork_out.js").out(indexSrc)   ·   .nb(notebooksSrc)   ·   .sw(swSrc)
 */
"use strict";
const LINES = [
 "  try{ if(typeof mwNowHTML===\"function\"&&((typeof areaOn!==\"function\")||areaOn(\"school\"))){ const _mw=mwNowHTML(); nowN+=_mw.n; h+=_mw.html; } }catch(e){}   // ✏️ MATHWORK: math pages to check · a stuck skill\n",
 "  try{ if(typeof mwNowHTML===\"function\"&&on('school')){ const _mw=mwNowHTML(); if(_mw.html) h+=sub('Math pages')+_mw.html; _rs.n+=_mw.n; } }catch(e){}   // ✏️ MATHWORK: the same lines as Mom's 🔴 Now\n",
 "    ((typeof mwRowHtml===\"function\")?mwRowHtml(kid):\"\")+   // ✏️ MATHWORK: Math practice\n",
 "    if(ss&&typeof mwUnitRowHtml===\"function\"){ if(ss.mw&&!ss.total) inner=inner.replace(\" \\u00B7 0 of 0 on the ladder\",\"\"); inner+=mwUnitRowHtml(u,kid); }   // ✏️ MATHWORK: the notebook half of the stage\n",
 "  if(typeof mwKcHTML===\"function\") h+=mwKcHTML(k);   // ✏️ MATHWORK: today's math, for a child whose math is on the screen\n",
 "  if(typeof mwTick===\"function\") mwTick(v);   // ✏️ MATHWORK: the button over the math page\n"
];
function block(s, S, E, who) { const a = s.indexOf(S); if (a < 0) return null; const b = s.indexOf(E, a); if (b < 0 || s.indexOf(S, a + 1) >= 0) throw new Error("mathwork_out (" + who + "): not one marked block"); return s.slice(0, a) + s.slice(b + E.length); }
function out(s) { const r = block(s, "// MATHWORK_START", "// MATHWORK_END\n", "index.html"); if (r === null) return s; return LINES.reduce(function (t, l) { const a = t.indexOf(l); if (a < 0 || t.indexOf(l, a + 1) >= 0) throw new Error("mathwork_out: not there once — " + l.trim().slice(0, 80)); return t.slice(0, a) + t.slice(a + l.length); }, r); }
function nb(s) { const r = block(s, "  // MATHWORK_START", "  // MATHWORK_END\n", "notebooks.js"); return r === null ? s : r; }
function sw(s) { return s.replace("(mathwork|duty|", "(duty|"); }
module.exports = { out: out, nb: nb, sw: sw, LINES: LINES };

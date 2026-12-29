/*
 * test_fixtures/vocab56_out.js — VOCAB56 (First Vocabulary's 5th and 6th grade stages and the lower-level Word Skills cards,
 * 2026-12-25) and NB_VOCAB56 (the Word meanings page opened to the 5th–6th grade library notebook and the built-in 6th grade
 * notebook) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   .out(indexSrc)     — the VOCAB56 block (right after VOCAB34_END) and the one VOCAB34 line it changed (v34Other keeps each
 *                        new grade’s wrong choices to that grade).
 *   .nb(notebooksSrc)  — the NB_VOCAB56 block (right after NB_VOCAB34_END), the library hook-up line it changed and its two
 *                        lines in the built-in 6th grade notebook.
 * It is newer than vocab34_out.js, which runs it first. A tree without the feature is returned as it is; anything unexpected
 * throws.
 */
"use strict";
function once(s, t, what) { const a = s.indexOf(t); if (a < 0 || s.indexOf(t, a + 1) >= 0) throw new Error("vocab56_out: " + what + " not found once"); return a; }
function swap(s, now, was, what) { const a = once(s, now, what); return s.slice(0, a) + was + s.slice(a + now.length); }
function out(s) {
  s = require("./vocab78_out.js").out(s);   // VOCAB78 (2026-12-28) rides on this block's tables and changed the v34Other line again: it comes out first
  s = require("./lin_vocab_out.js").out(s);   // the 6th grader's hook-up row rides on this block: it comes out first
  const A = "// VOCAB56_START", B = "// VOCAB56_END\n";
  if (s.indexOf(A) < 0) return s;
  const a = once(s, A, "VOCAB56_START"), b = once(s, B, "VOCAB56_END");
  if (b < a || !s.slice(0, a).endsWith("// VOCAB34_END\n")) throw new Error("vocab56_out: VOCAB56 is not one block right after VOCAB34_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  s = swap(s, "g3=n=>n<9?3:n<14?4:n<16?5:n<21?6:n<26?7:8;   // \u{1F4DA} VOCAB56: 5th grade, 6th grade and the upper study words each keep to their own", "g3=n=>n<9?3:n<14?4:5;", "the v34Other line");
  if (/VOCAB56|V56_|v56[A-Z]/.test(s)) throw new Error("vocab56_out: something of VOCAB56 is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./vocab78_out.js").nb(s);   // NB_VOCAB78 (2026-12-28) changed the library hook-up line again: it comes out first
  const A = "  // NB_VOCAB56_START", B = "  // NB_VOCAB56_END\n\n";
  if (s.indexOf(A) < 0) return s;
  const a = once(s, A, "NB_VOCAB56_START"), b = once(s, B, "NB_VOCAB56_END");
  if (b < a || !s.slice(0, a).endsWith("  // NB_VOCAB34_END\n\n")) throw new Error("vocab56_out: NB_VOCAB56 is not one block right after NB_VOCAB34_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  s = swap(s, 'var vcw = (band === "1-2") ? vcWeek(ctx, wn) : (v34Lib(band, ctx, wn) || v56Lib(band, ctx, wn));', 'var vcw = (band === "1-2") ? vcWeek(ctx, wn) : v34Lib(band, ctx, wn);', "the library hook-up line");
  s = swap(s, " \u00b7 NB_VOCAB56: 5th\u20136th grade too", "", "the hook-up line's note");
  s = swap(s, '    var vcw56 = v34Week(ctx, wn); if (vcw56) parts.push(nbTag(ctx, v56EnPage(T, wn, vcw56), "week", "Word meanings"));   // NB_VOCAB56: the weekly Word meanings page (Vocabulary cards, else nothing)\n', "", "the 6th grade notebook's page line");
  s = swap(s, '    if (vcw56) cp2 += "\\n\\n\\n" + v56EnAnswers(T, wn, vcw56);   // NB_VOCAB56: what a right one looks like, after the Companion\u2019s own pages\n', "", "the 6th grade notebook's answers line");
  // the leftover check skips long base64 text (a font can hold these letters by chance)
  if (/VOCAB56|v56[A-Z]|vcw56/.test(s.replace(/"[A-Za-z0-9+\/=]{2000,}"/g, '""'))) throw new Error("vocab56_out: something of NB_VOCAB56 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-27a" };

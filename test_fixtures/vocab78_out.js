/*
 * test_fixtures/vocab78_out.js — VOCAB78 (First Vocabulary's 7th and 8th grade stages and Word Skills cards, 2026-12-28) and
 * NB_VOCAB78 (the Word meanings page opened to the 7th–8th grade library notebook) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself.
 *   .out(indexSrc)     — the VOCAB78 block (right after LINVOCAB_END) and the one VOCAB34 line it changed (v34Other keeps each
 *                        new grade’s wrong choices to that grade).
 *   .nb(notebooksSrc)  — the NB_VOCAB78 block (right after NB_VOCAB56_END) and the library hook-up line it changed.
 * It is newer than vocab56_out.js, which runs it first. A tree without the feature is returned as it is; anything unexpected
 * throws.
 */
"use strict";
function once(s, t, what) { const a = s.indexOf(t); if (a < 0 || s.indexOf(t, a + 1) >= 0) throw new Error("vocab78_out: " + what + " not found once"); return a; }
function swap(s, now, was, what) { const a = once(s, now, what); return s.slice(0, a) + was + s.slice(a + now.length); }
function out(s) {
  const A = "// VOCAB78_START", B = "// VOCAB78_END\n";
  if (s.indexOf(A) < 0) return s;
  const a = once(s, A, "VOCAB78_START"), b = once(s, B, "VOCAB78_END");
  if (b < a || !s.slice(0, a).endsWith("// LINVOCAB_END\n")) throw new Error("vocab78_out: VOCAB78 is not one block right after LINVOCAB_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  s = swap(s, "g3=n=>n<9?3:n<14?4:n<16?5:n<21?6:n<26?7:n<28?8:n<33?9:10;   // \u{1F4DA} VOCAB56 + VOCAB78: 5th, 6th, the upper study words, 7th and 8th grade each keep to their own",
    "g3=n=>n<9?3:n<14?4:n<16?5:n<21?6:n<26?7:8;   // \u{1F4DA} VOCAB56: 5th grade, 6th grade and the upper study words each keep to their own", "the v34Other line");
  if (/VOCAB78|V78_|v78[A-Z]/.test(s)) throw new Error("vocab78_out: something of VOCAB78 is left");
  return s;
}
function nb(s) {
  const A = "  // NB_VOCAB78_START", B = "  // NB_VOCAB78_END\n\n";
  if (s.indexOf(A) < 0) return s;
  const a = once(s, A, "NB_VOCAB78_START"), b = once(s, B, "NB_VOCAB78_END");
  if (b < a || !s.slice(0, a).endsWith("  // NB_VOCAB56_END\n\n")) throw new Error("vocab78_out: NB_VOCAB78 is not one block right after NB_VOCAB56_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  s = swap(s, "(v34Lib(band, ctx, wn) || v56Lib(band, ctx, wn) || v78Lib(band, ctx, wn));", "(v34Lib(band, ctx, wn) || v56Lib(band, ctx, wn));", "the library hook-up line");
  s = swap(s, " \u00b7 NB_VOCAB78: 7th\u20138th grade too", "", "the hook-up line's note");
  // the leftover check skips long base64 text (a font can hold these letters by chance)
  if (/VOCAB78|v78[A-Z]/.test(s.replace(/"[A-Za-z0-9+\/=]{2000,}"/g, '""'))) throw new Error("vocab78_out: something of NB_VOCAB78 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2027-01-01v" };

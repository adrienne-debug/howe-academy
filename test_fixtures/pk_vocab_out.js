/*
 * test_fixtures/pk_vocab_out.js — PKVOCAB (First Vocabulary's Pre-K and kindergarten level, 2026-12-23) and NB_PICVOCAB (its
 * weekly Word Pictures page) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   .out(indexSrc)     — the PKVOCAB block (right after LOOSEDECKS_END) and the one LOOSEDECKS line it changed (looseFrontier
 *                        looks from Stage 1 up). It is newer than loose_decks_out.js, which finds its own block only after this.
 *   .nb(notebooksSrc)  — the NB_PICVOCAB block and its two hook-up lines in the Pre-K / K notebook.
 * A tree without the feature is returned as it is; anything unexpected throws.
 */
"use strict";
const LINE_NOW = '  const sts=((u&&typeof _ustStagesWithCards==="function")?_ustStagesWithCards(u):[]).filter(s=>s.n>=1); if(!sts.length) return 1;   // \u{1F5BC}\uFE0F PKVOCAB: from Stage 1 up — a Pre-K–K stage in front (a number below 1) is never her place\n';
const LINE_WAS = '  const sts=(u&&typeof _ustStagesWithCards==="function")?_ustStagesWithCards(u):[]; if(!sts.length) return 1;\n';
function once(s, t, what) { const a = s.indexOf(t); if (a < 0 || s.indexOf(t, a + 1) >= 0) throw new Error("pk_vocab_out: " + what + " not found once"); return a; }
function out(s) {
  const A = "// PKVOCAB_START", B = "// PKVOCAB_END\n";
  s = require("./vocab34_out.js").out(s);   // VOCAB34 is newer and sits right after this block
  if (s.indexOf(A) < 0) return s;
  const a = once(s, A, "PKVOCAB_START"), b = once(s, B, "PKVOCAB_END");
  if (b < a || !s.slice(0, a).endsWith("// LOOSEDECKS_END\n")) throw new Error("pk_vocab_out: PKVOCAB is not one block right after LOOSEDECKS_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  const l = once(s, LINE_NOW, "the looseFrontier line");
  s = s.slice(0, l) + LINE_WAS + s.slice(l + LINE_NOW.length);
  if (/PKVOCAB|PICV_DECK|PICV_STAGES|picvAdd|picvWhereSvg/.test(s)) throw new Error("pk_vocab_out: something of PKVOCAB is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  const A = "  // NB_PICVOCAB_START", B = "  // NB_PICVOCAB_END\n\n";
  if (s.indexOf(A) < 0) return s;
  const a = once(s, A, "NB_PICVOCAB_START"), b = once(s, B, "NB_PICVOCAB_END");
  if (b < a) throw new Error("pk_vocab_out: NB_PICVOCAB is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const hook = /^    (?:var picvw = |if \(picvw\) )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 2) throw new Error("pk_vocab_out: " + n + " hook-up lines, not 2");
  s = s.replace(hook, "");
  if (/picvw|picvWeek|PICV_WORDS|picvBody|NB_PICVOCAB/.test(s)) throw new Error("pk_vocab_out: something of NB_PICVOCAB is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-23p" };

/*
 * test_fixtures/vocab34_out.js — VOCAB34 (First Vocabulary's 3rd and 4th grade stages, 2026-12-24) and NB_VOCAB34 (the Word
 * meanings page opened to the 3rd–4th grade library notebook) taken out of this tree, for a test that rebuilds "the app before"
 * from the tree itself.
 *   .out(indexSrc)     — the VOCAB34 block (right after PKVOCAB_END). No other index.html line was changed.
 *   .nb(notebooksSrc)  — the NB_VOCAB34 block (right after NB_PICVOCAB_END) and the three NB_VOCABPAGE lines it changed.
 * vocab56_out.js is newer and is run first, here. It is newer than pk_vocab_out.js and vocab_page_out.js, which both run it first. A tree without the feature is returned as
 * it is; anything unexpected throws.
 */
"use strict";
function once(s, t, what) { const a = s.indexOf(t); if (a < 0 || s.indexOf(t, a + 1) >= 0) throw new Error("vocab34_out: " + what + " not found once"); return a; }
function swap(s, now, was, what) { const a = once(s, now, what); return s.slice(0, a) + was + s.slice(a + now.length); }
function out(s) {
  s = require("./mathwork_out.js").out(s);   // ✏️ MATHWORK (2026-12-28) wraps v34Frontier: it comes out first
  s = require("./vocab56_out.js").out(s);   // VOCAB56 (2026-12-25) rides on this block’s tables: it comes out first
  const A = "// VOCAB34_START", B = "// VOCAB34_END\n";
  if (s.indexOf(A) < 0) return s;
  const a = once(s, A, "VOCAB34_START"), b = once(s, B, "VOCAB34_END");
  if (b < a || !s.slice(0, a).endsWith("// PKVOCAB_END\n")) throw new Error("vocab34_out: VOCAB34 is not one block right after PKVOCAB_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  if (/VOCAB34|V34_|v34[A-Z]|haVocab34/.test(s)) throw new Error("vocab34_out: something of VOCAB34 is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./vocab56_out.js").nb(s);   // NB_VOCAB56 changed this block’s hook-up line: it comes out first
  const A = "  // NB_VOCAB34_START", B = "  // NB_VOCAB34_END\n\n";
  if (s.indexOf(A) < 0) return s;
  const a = once(s, A, "NB_VOCAB34_START"), b = once(s, B, "NB_VOCAB34_END");
  if (b < a || !s.slice(0, a).endsWith("  // NB_PICVOCAB_END\n\n")) throw new Error("vocab34_out: NB_VOCAB34 is not one block right after NB_PICVOCAB_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  s = swap(s, 'var vcw = (band === "1-2") ? vcWeek(ctx, wn) : v34Lib(band, ctx, wn);', 'var vcw = (band === "1-2") ? vcWeek(ctx, wn) : null;', "the library hook-up line");
  s = swap(s, 'used a new way (" + (vcw.ways || "match, choose, write, draw, act") + "): "', 'used a new way (match, choose, write, draw, act): "', "the guide line");
  s = swap(s, "(Vocabulary cards, else nothing) \u00b7 NB_VOCAB34: 3rd\u20134th grade too", "(Vocabulary cards, else nothing)", "the hook-up line's note");
  s = swap(s, "(w.how || VC_HOW) + '</div>') + '\\n' + lbCard(lbLabel(\"What a right one looks like\")", "VC_HOW + '</div>') + '\\n' + lbCard(lbLabel(\"What a right one looks like\")", "the answers page line");
  // the leftover check skips long base64 text (the cursive font, NBCURSIVE 2026-12-24, holds "v34" + a capital by chance)
  if (/VOCAB34|V34_|v34[A-Z]|haVocab34|vcw\.ways|w\.how/.test(s.replace(/"[A-Za-z0-9+\/=]{2000,}"/g, '""'))) throw new Error("vocab34_out: something of NB_VOCAB34 is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-26v" };

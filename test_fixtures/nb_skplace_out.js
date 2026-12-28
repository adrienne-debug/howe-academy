/*
 * test_fixtures/nb_skplace_out.js — NBSKPLACE (📏 a placement check for the Word of the day and Language ladders, 2026-12-20) taken
 * out of index.html, for the control tests that rebuild "the app before" from the tree itself (test_drill_pause through
 * control_chain.js) and for the older tests that pin "no placement check" for these two ladders; and out of notebooks.js.
 * Index: one line (the Ladders card no longer hides the button for the two kinds). Notebooks: one block, nothing else.
 * A tree without NBSKPLACE is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/nb_skplace_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const NOW = "NBSKILL_KINDS.forEach(k=>{ if(NBLADDER_KINDS.indexOf(k)<0) NBLADDER_KINDS.push(k); });   // 📏 NBSKPLACE (Andrew's \"go\" 2026-12-20): these two have a placement check now (notebooks.js NBSKPLACE), so the card shows 🖨 Print placement for them too\n";
const BEFORE = "NBSKILL_KINDS.forEach(k=>{ if(NBLADDER_KINDS.indexOf(k)<0) NBLADDER_KINDS.push(k); NBLADDER_NOPLACE[k]=true; });\n";
function out(s) {
  s = require("./lad_stay_out.js").out(s);   // LADSTAY (2026-12-27) is newer: taken out first (nb too)
  if (s.indexOf("NBSKPLACE") < 0) return s;
  const at = s.indexOf(NOW);
  if (at < 0 || s.indexOf(NOW, at + 1) >= 0) throw new Error("nb_skplace_out: the Ladders card line is not there once");
  return s.slice(0, at) + BEFORE + s.slice(at + NOW.length);
}
function nb(s) {
  s = require("./lad_stay_out.js").nb(s);
  const S = "  // NBSKPLACE_START", E = "  // NBSKPLACE_END\n", a = s.indexOf(S), b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf(S, a + 1) >= 0) throw new Error("nb_skplace_out: NBSKPLACE is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
module.exports = { out, nb, controlChain: "2026-12-20p" };

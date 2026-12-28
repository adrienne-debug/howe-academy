/*
 * test_fixtures/kitnope_out.js — KITNOPE (keep it or don't use again, foods they don't like, the taste note, 2026-12-28) taken out of index.html,
 * for the control tests (control chain). A tree without it is returned as it is; a change no longer found once throws.
 */
"use strict";
const LINES = [
  "  try{ const _kn=kitFirstNowHTML(); nowN+=_kn.n; h+=_kn.html; }catch(e){}   // 🍽 KITNOPE: a new recipe, made the first time → Keep it · Don't use again\n",
  "    if(typeof kitNope===\"function\"&&(kitNope(id)||(d=>d.no.length||d.much.length)(kitDisMeal(m)))) return;   // KITNOPE: on the Didn't work for us list, or holds a food they don't like\n",
  "  if(E.mid&&typeof kitFirstEatHTML===\"function\") h+=kitFirstEatHTML(E.iso,E.mid);   // KITNOPE: keep it, or don't use again (first time only)\n",
  "    +(typeof kitDisCardHTML===\"function\"?kitDisCardHTML(mid):'')   // KITNOPE: holds a food they leave out, or on the list\n",
  "  if(typeof kitNoLinkHTML===\"function\") h+=kitNoLinkHTML();   // KITNOPE: the quiet way in, at the bottom\n"
];
const OFF = '(typeof kitNopeOff==="function"?kitNopeOff:x=>x)(', FLAG = '||(typeof kitNope==="function"&&kitNope(mid))';
function out(s) {
  const i = s.indexOf("// KITNOPE_START"), E = "// KITNOPE_END\n\n"; if (i < 0) return s; s = s.slice(0, i) + s.slice(s.indexOf(E, i) + E.length);
  LINES.concat(FLAG).forEach((l, k) => { const at = s.indexOf(l); if (at < 0 || s.indexOf(l, at + 1) >= 0) throw new Error("kitnope_out: piece " + k + " not found once"); s = s.slice(0, at) + s.slice(at + l.length); });
  let n = 0; for (let at; (at = s.indexOf(OFF)) >= 0; n++) { let d = 1, j = at + OFF.length; while (d) { const c = s[j++]; if (c === "(") d++; else if (c === ")") d--; } s = s.slice(0, at) + s.slice(at + OFF.length, j - 1) + s.slice(j); }
  if (n !== 5) throw new Error("kitnope_out: " + n + " lists"); return s;
}
module.exports = { out, controlChain: "2026-12-31n" };

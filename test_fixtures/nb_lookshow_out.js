/*
 * test_fixtures/nb_lookshow_out.js — NBLOOKSHOW (🖼️ the look picker shows pictures and a sample page, 2026-12-15) taken out, for the
 * control tests that rebuild "the app before" from the tree itself (test_drill_pause through control_chain.js) and for the older
 * look tests. index.html: the block (after NB_LOOKPICK) and its two hook lines — the Customize card pills and the Kids Corner
 * card. notebooks.js: the NBLOOKCARD block (a library look card also carries its header colour and banner).
 * A tree without it is returned as it is; a change no longer found once throws.
 *   require("./test_fixtures/nb_lookshow_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const HOOKS = [["    const pills=((typeof nbLookShowPills===\"function\")&&nbLookShowPills(sel,lookOpts))||'<div style=\"display:flex;gap:6px;flex-wrap:wrap\">'+looks+'</div>';   // 🖼️ NBLOOKSHOW: picture cards for looks with a banner, else the pills\n","    const pills='<div style=\"display:flex;gap:6px;flex-wrap:wrap\">'+looks+'</div>';\n"],["        (((typeof nbLookShowMini===\"function\")&&nbLookShowMini(c,110)&&('<div style=\"margin:8px 6px 6px\">'+nbLookShowMini(c,110)+'</div>'))||'<div style=\"display:flex;border-radius:7px;overflow:hidden;margin:8px 6px 6px;border:1px solid rgba(0,0,0,.08)\">'+sw+'</div>')+   // 🖼️ NBLOOKSHOW: the look's page top, else the colour bars\n","        '<div style=\"display:flex;border-radius:7px;overflow:hidden;margin:8px 6px 6px;border:1px solid rgba(0,0,0,.08)\">'+sw+'</div>'+\n"]];
function cut(s, A, E, who) {
  const a = s.indexOf(A), b = s.indexOf(E);
  if (a < 0) return s;
  if (b < a || s.indexOf(A, a + 1) >= 0) throw new Error("nb_lookshow_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + E.length);
}
function out(s) {
  if (s.indexOf("// NBLOOKSHOW_START") < 0) return s;
  s = cut(s, "// NBLOOKSHOW_START", "// NBLOOKSHOW_END\n", "NBLOOKSHOW");
  HOOKS.forEach((h, i) => {
    const at = s.indexOf(h[0]);
    if (at < 0 || s.indexOf(h[0], at + 1) >= 0) throw new Error("nb_lookshow_out: hook " + i + " not found once");
    s = s.slice(0, at) + h[1] + s.slice(at + h[0].length);
  });
  return s;
}
function nb(s) { return cut(s, "  // NBLOOKCARD_START", "  // NBLOOKCARD_END\n", "NBLOOKCARD"); }
module.exports = { out, nb, controlChain: "2026-12-16e" };

/*
 * test_fixtures/geo_vol_out.js — GEOVOL (stages 7–10 of the Shapes Path and stages 16–21 of the Measure and Graphs Path for
 * 5th–6th grade, with their notebook boxes and Lincoln's two pages, 2026-12-25) taken out of this tree, for a test that
 * rebuilds "the app before". index.html: one marked block that edits no other line (GEOVOL, right after MEASUREUP_END).
 * notebooks.js: one marked block (NB_GEOVOL, right after OLDERUNITS_END) and two lines in generateLincoln, each ending in a
 * "// NB_GEOVOL: …" comment. A tree without them is returned as it is; a block that is no longer one piece throws.
 *   require("./test_fixtures/geo_vol_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0 || s[a - 1] !== "\n") throw new Error("geo_vol_out: " + who + " is not one marked block");
  return s.slice(0, a) + s.slice(b + B.length);
}
function out(s) {
  s = require("./geom78_out.js").out(s);   // 📐 GEOM78 (2026-12-28) grows the same Shapes Path record from this block's stages: taken out first
  s = require("./chance_data_out.js").out(s);   // 🎲 CHANCEDATA (2026-12-28) wraps this block's work and uses its drawing helpers: taken out first
  s = cut(s, "// GEOVOL_START", "// GEOVOL_END\n", "GEOVOL");
  if (/GEOVOL|GVL_|gvl[A-Z]/.test(s)) throw new Error("geo_vol_out: something of GEOVOL is left");
  return s;
}
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  s = require("./geom78_out.js").nb(s);   // 📐 GEOM78 (2026-12-28) hooks onto this block's kinds by name: taken out first
  s = require("./chance_data_out.js").nb(s);   // 🎲 CHANCEDATA (2026-12-28): taken out first, as above
  if (s.indexOf("NB_GEOVOL") < 0) return s;
  s = cut(s, "  // NB_GEOVOL_START", "  // NB_GEOVOL_END\n", "NB_GEOVOL");
  const lines = s.split("\n"), kept = lines.filter(l => !/\/\/ NB_GEOVOL: /.test(l));
  if (lines.length - kept.length !== 2) throw new Error("geo_vol_out: expected the two NB_GEOVOL lines in generateLincoln, found " + (lines.length - kept.length));
  s = kept.join("\n");
  if (/GEOVOL|GVL_|gvl[A-Z]/.test(s)) throw new Error("geo_vol_out: something of NB_GEOVOL is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-27" };

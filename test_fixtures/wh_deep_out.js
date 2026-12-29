/*
 * test_fixtures/wh_deep_out.js — WHDEEP (💡 World History for older kids, 2026-12-25) taken out of this tree, for a test that
 * rebuilds "the app before" from the tree itself. In index.html it is one marked piece that sits last inside the World
 * History block (it wraps the unit's record; no older line changes) plus four United States Path lines (USWEST: the version,
 * two stage sizes, two "ready at" numbers, the catch-up's list of old values), each put back as it was. In notebooks.js it is
 * the NB_WHDEEP piece, last inside the timeline's block, and two marked hook lines. us.js is a built file and is not rebuilt
 * here. A tree without the piece is returned as it is; a piece that is not found exactly once throws.
 *   require("./test_fixtures/wh_deep_out.js").out(indexSrc)
 *   require("./test_fixtures/wh_deep_out.js").nb(notebooksSrc)
 */
"use strict";
function cut(s, A, B, who) {
  const a = s.indexOf(A), b = s.indexOf(B, a);
  if (a < 0 || b < 0 || s.indexOf(A, a + 1) >= 0 || s.indexOf(B, b + 1) >= 0) throw new Error("wh_deep_out: the " + who + " piece is not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function swap(s, pairs) {
  pairs.forEach(([now, was]) => { if (s.split(now).length !== 2) throw new Error("wh_deep_out: a changed line is not found once: " + now.slice(0, 70)); s = s.replace(now, () => was); });
  return s;
}
const US = [
  ["const US_PATH_SHIP={ver:5,stages:[1,2,3,4,5,6,7,8,9,10]};   // the stages this code ships — 📜 USHIST added 5, 6, 8, 9 (ver 3); 🗳 USCIVTEST added 10 (ver 4); 🧭 USWEST added 15 cards to 8 and 9 (ver 5, ＋ Add the new cards)",
   "const US_PATH_SHIP={ver:4,stages:[1,2,3,4,5,6,7,8,9,10]};   // the stages this code ships — 📜 USHIST added 5, 6, 8, 9 (ver 3); 🗳 USCIVTEST added 10 (ver 4)"],
  ["weeklyFrom:0,readyAt:30},{n:9,label:\"America in the world, 1865–today\",weeklyFrom:0,readyAt:28},   // 📜 USHIST · 🧭 USWEST: 22 of 25 → 30 of 34, 23 of 26 → 28 of 32 (the same share)",
   "weeklyFrom:0,readyAt:22},{n:9,label:\"America in the world, 1865–today\",weeklyFrom:0,readyAt:23},   // 📜 USHIST"],
  ["7:47,8:34,9:32,10:124};", "7:47,8:25,9:26,10:124};"],
  [" }, us_path:{ 8:{readyAt:[22]}, 9:{readyAt:[23]} } };   // values earlier code shipped (git: d37cfd01, 3036de47; 🧭 USWEST 2026-12-25: 22 and 23 before the westward and immigration cards)",
   " } };   // values earlier code shipped (git: d37cfd01, 3036de47)"]
];
function out(s) {
  s = require("./us_deep_out.js").out(s);   // 🔎 USDEEP (2026-12-28) changed the United States Path lines this fixture puts back: taken out first
  if (s.indexOf("// WHDEEP_START") < 0) return s;
  s = swap(cut(s, "// WHDEEP_START", "// WHDEEP_END\n", "WHDEEP"), US);
  if (/WHDEEP|WHD_|whdRecord|USWEST/.test(s)) throw new Error("wh_deep_out: something of WHDEEP is left");
  return s;
}
const NBH = [
  ["    h += whdWhyBox(w, T, box, line);   // 💡 NB_WHDEEP: \"Why did it matter?\" for a child who has Why It Mattered cards (else nothing)\n", ""],
  [" + whdGuide(w)]); }   // 💡 NB_WHDEEP: + the reasons for the \"Why did it matter?\" box", "]); }"]
];
function nb(s) {
  s = require("./miss_back_out.js").nb(s);   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
  if (s.indexOf("  // NB_WHDEEP_START") < 0) return s;
  s = swap(cut(s, "  // NB_WHDEEP_START", "  // NB_WHDEEP_END\n", "NB_WHDEEP"), NBH);
  if (/NB_WHDEEP|WHD_TL|whdWhy|whdGuide|whdTable0|whdWeek0/.test(s)) throw new Error("wh_deep_out: something of NB_WHDEEP is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-25w" };

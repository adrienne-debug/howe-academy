/*
 * test_fixtures/nblib_mp_out.js — NBLIB_MP (🎲 the Math play page in the 📚 library notebooks, 2026-12-15) taken out of notebooks.js,
 * for the older tests that rebuild "the tree before" from the tree itself (nb_skill_out.js runs it first, so test_nb_ladder,
 * test_nb_ladnum, test_nb_ladread, test_nblib see the tree without it). The block goes, the three added lines go, the two changed
 * lines go back. A tree without NBLIB_MP is returned as it is; a change that is no longer found throws. index.html is not touched.
 *   require("./test_fixtures/nblib_mp_out.js").nb(notebooksSrc)
 */
"use strict";
const A = "  // NBLIB_MP_START", B = "  // NBLIB_MP_END\n";
const ADDED = [
  "    var mpl = (typeof lbMpWeek === \"function\") ? lbMpWeek(ctx, days, kid, wn, xp(\"mathPlay\")) : null;   // 🎲 NBLIB_MP: the week's Math play asks, or null\n",
  "    if (mpl) { parts.push(nbTagXp(ctx, lbMpPage({ name: name, grade: grade, wn: wn, weekDates: weekDates }, mpl, ctx), \"mathPlay\", \"Math play\")); guide.push(lbMpGuide(mpl)); }   // 🎲 NBLIB_MP\n",
  "    if (mpl) parent.push(lbMpAnswers({ wn: wn, weekDates: weekDates }, mpl));   // 🎲 NBLIB_MP: what a right one looks like\n"
];
const CHANGED = [
  ["      var strip = xpStrip(pagesForDay(ctx, kid, day, (typeof lbMpCat === \"function\") ? lbMpCat(cat, mpl) : cat), T.GM, T.GP, LB_INK);   // NBLIB_MP: no strip line for a Math play page that does not print\n",
   "      var strip = xpStrip(pagesForDay(ctx, kid, day, cat), T.GM, T.GP, LB_INK);\n"],
  ["(young ? LB_CSS_YOUNG + fontFacesCss() + \"\\n\" : \"\") + (mpl ? MP_CSS : \"\");   // NBLIB_MP: the engine's own classes\n",
   "(young ? LB_CSS_YOUNG + fontFacesCss() + \"\\n\" : \"\");\n"]
];
function once(s, now) { const at = s.indexOf(now); if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("nblib_mp_out: not found once: " + now.slice(0, 80)); return at; }
function nb(s) {
  s = require("./mp_grade_out.js").nb(s);   // MPGRADE (2026-12-26) wraps this block's week of asks too: newest, taken out first
  s = require("./look_count_out.js").nb(s);   // LOOKCOUNT (2026-12-24) wraps this block's week of asks: newer, taken out first
  s = require("./nb_bb_out.js").nb(s);   // NBLIB_BB + NBTYPE_WORDS (2026-12-15) are newer: taken out first
  const a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0) throw new Error("nblib_mp_out: no NBLIB_MP_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  ADDED.forEach((now) => { const at = once(s, now); s = s.slice(0, at) + s.slice(at + now.length); });
  CHANGED.forEach(([now, before]) => { const at = once(s, now); s = s.slice(0, at) + before + s.slice(at + now.length); });
  if (/NBLIB_MP|lbMp/.test(s)) throw new Error("nblib_mp_out: something of NBLIB_MP is left");
  return s;
}
module.exports = { nb };

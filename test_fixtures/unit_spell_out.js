/*
 * test_fixtures/unit_spell_out.js — UNITSPELL (📝 the week's words share the unit page, 2026-12-23) taken out of notebooks.js, for
 * test_unit_spell.js's baseline and any older test that needs the notebook as it was before. The block goes, the hook lines inside
 * UNITPACK and generateLucy go back to what they were. A tree without UNITSPELL is returned as it is.
 *   require("./test_fixtures/unit_spell_out.js").nb(notebooksSrc)
 */
"use strict";
const SWAPS = [
  ['      var gp = (typeof usPlace === "function") ? usPlace(ctx, theme, pages) : null;   // UNITSPELL: the week\'s words box, on the first unit page with room for it (gp.pg) — or null\n', ""],
  [" && !game(pg[0]) && !(gp && gp.pg === pg)) { pg[0].ok = false;", " && !game(pg[0])) { pg[0].ok = false;"],
  ["return pg.length > 1 || game(pg[0]) || !!(gp && gp.pg === pg); })) return today();", "return pg.length > 1 || game(pg[0]); })) return today();"],
  ["      var shared = function (pg, list, i) { var h = upSharedPage(list, weekNum, theme, i + 1, pages.length, opts); return (gp && gp.pg === pg) ? usAdd(ctx, h, gp) : h; };   // UNITSPELL: gp's page prints the words box under its last block\n", ""],
  ["out.push(pg.length > 1 ? upSharedTag(ctx, list, shared(pg, list, i)) : nbTagUnit(ctx, list[0], [shared(pg, list, i)])[0]); });",
    "out.push(pg.length > 1 ? upSharedTag(ctx, list, upSharedPage(list, weekNum, theme, i + 1, pages.length, opts)) : nbTagUnit(ctx, list[0], [upSharedPage(list, weekNum, theme, i + 1, pages.length, opts)])[0]); });"],
  ["    usOffer(ctx, words);   // UNITSPELL: the week's words (Spelling, else My Words) may share the unit page\n", ""],
  ['    if (!usShared(ctx)) spellNbPages(ctx, UNIT_INSERT_THEMES.lucy).forEach(function (p) { parts.push(nbTag(ctx, p, "week", "Spelling")); });   // 📝 SPELLPAGE · UNITSPELL: not when its words are on the unit page',
    '    spellNbPages(ctx, UNIT_INSERT_THEMES.lucy).forEach(function (p) { parts.push(nbTag(ctx, p, "week", "Spelling")); });   // 📝 SPELLPAGE'],
  ["    if (!usShared(ctx)) luMyWordsPages(ctx, words, wn).forEach(function (p) { parts.push(nbTagXp(ctx, p, \"myWords\", \"My Words\")); });   // LU_WORDS: after End of Week, so the day/back pairs don't move · UNITSPELL: not when its words are on the unit page",
    "    luMyWordsPages(ctx, words, wn).forEach(function (p) { parts.push(nbTagXp(ctx, p, \"myWords\", \"My Words\")); });   // LU_WORDS: after End of Week, so the day/back pairs don't move"]
];
function nb(s) {
  const A = "  // UNITSPELL_START", B = "  // UNITSPELL_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a); if (b < 0) throw new Error("unit_spell_out: no UNITSPELL_END");
  s = s.slice(0, a) + s.slice(b + B.length);
  SWAPS.forEach(([x, y], i) => { if (s.split(x).length !== 2) throw new Error("unit_spell_out: hook " + i + " not found once"); s = s.replace(x, () => y); });
  if (/UNITSPELL|usPlace|usAdd|usOffer|usShared|\bgp\b/.test(s)) throw new Error("unit_spell_out: something of UNITSPELL is left");
  return s;
}
module.exports = { nb: nb, SWAPS: SWAPS };

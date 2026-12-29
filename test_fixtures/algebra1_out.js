/*
 * test_fixtures/algebra1_out.js — ALGEBRA1 (🧮 Algebra 1, the first high school class and the pattern for the others,
 * 2026-12-29) taken out of this tree, for a test that rebuilds "the app before" from the tree itself.
 *   · index.html: the block is cut by its marks (// ALGEBRA1_START … // ALGEBRA1_END). The five 🎓 HSCLASS pieces that came
 *     with this first class are taken out: the clause on the drill's answer-card line and its note at the end of that line
 *     (out of the line), and three whole lines (the same-cards table, the survey's no-start list, the placement checks'
 *     no-check list). While the class list's block is in the tree, the stand-in row this class replaced is put back (the row
 *     itself, Geometry's "usually after" key, and the sentence about it in that block's comment).
 *   · notebooks.js: the block is cut by its marks (// NB_ALGEBRA1_START … // NB_ALGEBRA1_END) and the one 🎓 HSCLASS line of
 *     the library notebook (each class's weekly page) is taken out whole.
 * A CLASS WRITTEN LATER needs none of this: its fixture cuts its own two blocks, and the 🎓 HSCLASS pieces stay (they do
 * nothing when no class is in the tree).
 * A tree without the feature is returned as it is; a piece no longer found once throws. It put a clause on the answer-card
 * line that older fixtures look for whole, so it is newer than all of them: control_chain.js takes it out first
 * (controlChain), and story_words_out.js calls it first inside its own out() and nb().
 *   require("./test_fixtures/algebra1_out.js").out(indexSrc)   ·   .nb(notebooksSrc)
 */
"use strict";
const PIECES = [
  "((typeof HS_CLASS_REG===\"object\"&&HS_CLASS_REG&&HS_CLASS_REG.decks[cat]===1)&&_catMode===\"flip\"&&!!_vocabDef)||",
  " · 🎓 HSCLASS: a card of a high school class's own deck too (Algebra 1 first)",
  "if(typeof HS_CLASS_REG===\"object\"&&HS_CLASS_REG) HS_CLASS_REG.twins.forEach(function(row){ SAME_CARDS.push(row); });   // 🎓 HSCLASS: the cards of a high school class that an earlier unit already teaches, word for word (each class block lists its own)\n",
  "if(typeof HS_CLASS_REG===\"object\"&&HS_CLASS_REG) HS_CLASS_REG.ids.forEach(function(id){ SVM_NOSTART[String(id).replace(/_path$/,\"\").replace(/_/g,\" \")]=\"a high school class: Mom ticks it on the \\u{1F393} class list, in any year\"; });   // 🎓 HSCLASS: no grade starts a class\n",
  "if(typeof HS_CLASS_REG===\"object\"&&HS_CLASS_REG) HS_CLASS_REG.ids.forEach(function(id){ PLC_NOCHECK[String(id).replace(/_path$/,\"\").replace(/_/g,\" \")]=\"a high school class: its short catch-up check is on the \\u{1F393} class list\"; });   // 🎓 HSCLASS: a class's check is the class list's own\n"
];
const NB_LINE = "    if (typeof HS_CLASS_PAGES === \"object\" && HS_CLASS_PAGES) HS_CLASS_PAGES.forEach(function (c) { var cw = c.week(ctx, wn); if (cw) { parts.push(nbTag(ctx, c.page({ name: name, grade: grade, wn: wn, weekDates: weekDates }, cw), \"week\", c.name)); c.guide(cw).forEach(function (g) { guide.push(g); }); } });   // 🎓 HSCLASS: each high school class's weekly page, after Lines and functions (a class's own cards, else nothing; each class block lists its own)\n";
// the class list's block as it was before this class: [the text now, the text before]
const LIST = [
  ["\n  {key:\"geometry_start\"", "\n  {key:\"algebra1_a\",name:\"Algebra 1, the first half\",subject:\"math\",usual:[\"9\"],after:[\"algebra_ready\"],what:\"slope, lines, functions, two equations at once\",parts:[[\"Lines and Functions\",1]]},\n  {key:\"geometry_start\""],
  ["usual:[\"10\"],after:[\"algebra1\"]", "usual:[\"10\"],after:[\"algebra1_a\"]"],
  [" Algebra 1 is written (its own unit, block ALGEBRA1): its stand-in row \"Algebra 1, the first half\" is gone, and\n// Geometry's \"usually after\" note names the class.", ""]
];
function cut(s, A, B, who) {
  const a = s.indexOf(A); if (a < 0) return null;
  const b = s.indexOf(B, a); if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error(who + ": block marks not found once");
  return s.slice(0, a) + s.slice(b + B.length);
}
function swap(x, now, before, who) { const at = x.indexOf(now);
  if (at < 0 || x.indexOf(now, at + 1) >= 0) throw new Error(who + ": piece not found once: " + now.slice(0, 80));
  return x.slice(0, at) + before + x.slice(at + now.length); }
// 🎓 a class written after Algebra 1 is newer than it: its fixture says so (hsClass: true on its exports) and is taken out first
function later(s, fn) {
  require("fs").readdirSync(__dirname).filter(f => /_out\.js$/.test(f) && f !== "algebra1_out.js").sort().forEach(f => { const m = require("./" + f); if (m && m.hsClass === true && typeof m[fn] === "function") s = m[fn](s); });
  return s;
}
function out(s) {
  s = later(s, "out");
  let t = cut(s, "// ALGEBRA1_START", "// ALGEBRA1_END\n", "algebra1_out"); if (t == null) return s;
  t = PIECES.reduce((x, p) => swap(x, p, "", "algebra1_out"), t);
  if (t.indexOf("// HSCOURSES_START") >= 0) t = LIST.reduce((x, p) => swap(x, p[0], p[1], "algebra1_out"), t);
  if (/ALGEBRA1|a1c[A-Z]|A1C_|HS_CLASS_REG|HSCLASS|algebra1_class/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("algebra1_out: something of ALGEBRA1 is left");
  return t;
}
function nb(s) {
  s = later(s, "nb");
  let t = cut(s, "  // NB_ALGEBRA1_START", "  // NB_ALGEBRA1_END\n", "algebra1_out.nb"); if (t == null) return s;
  t = swap(t, NB_LINE, "", "algebra1_out.nb");
  if (/a1n[A-Z]|A1N_|A1C_|HS_CLASS_PAGES|HSCLASS|ALGEBRA1/.test(t.split("\n").filter(l => l.length < 5000).join("\n"))) throw new Error("algebra1_out.nb: something of NB_ALGEBRA1 is left");
  return t;
}
module.exports = { out, nb, later, PIECES, NB_LINE, LIST, controlChain: "2027-01-03a" };

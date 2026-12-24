/*
 * test_fixtures/muldiv_path_out.js — MULDIVPATH (the Multiplying & Dividing Path, 2026-12-24) taken out of this tree, for a test
 * that rebuilds "the app before" from the tree itself. index.html: the marked block (right under ADDSUBPATH_END), its registry
 * row (in front of measure_path), the drill's picture line, and its two decks on the answer-card line (with their note at the
 * end of that line). notebooks.js: the NB_MULDIV block and its hook-up lines (each a whole line that names mdpw). A tree
 * without the block is returned as it is; anything not found exactly once throws. story_words_out.js runs this first (the
 * newest path on the answer-card line comes out first), so every older path's fixture and test gets it by itself.
 *   require("./test_fixtures/muldiv_path_out.js").out(indexSrc)
 *   require("./test_fixtures/muldiv_path_out.js").nb(notebooksSrc)
 */
"use strict";
function cut(s, text, what) {
  const at = s.indexOf(text);
  if (at < 0 || s.indexOf(text, at + 1) >= 0) throw new Error("muldiv_path_out: " + what + " not found once");
  return s.slice(0, at) + s.slice(at + text.length);
}
function out(s) {
  const A = "// MULDIVPATH_START", B = "// MULDIVPATH_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("muldiv_path_out: MULDIVPATH is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const row = /^  muldiv_path:\(\)=>\(\{[^\n]*\n(?:    [^\n]*\n)*?    decks:_mdpDecks\(\) \}\),\n/m, r = row.exec(s);
  if (!r) throw new Error("muldiv_path_out: the registry row is not found");
  s = s.slice(0, r.index) + s.slice(r.index + r[0].length);
  const vis = /^    if\(!bigVis&&cat==="Multiply and Divide"&&typeof mdpVis==="function"\)[^\n]*\n/m, v = vis.exec(s);
  if (!v) throw new Error("muldiv_path_out: the picture line is not found");
  s = s.slice(0, v.index) + s.slice(v.index + v[0].length);
  s = cut(s, '||cat==="Multiply and Divide"||cat==="Multiply and Divide Stories"', "the answer-card clause");
  s = cut(s, " · ✖️ MULDIVPATH: a Multiply and Divide or Multiply and Divide Stories card's too", "the answer-card note");
  if (/MULDIVPATH|mdp[A-Z]|MDP_|muldiv_path|Multiply and Divide/.test(s)) throw new Error("muldiv_path_out: something of MULDIVPATH is left");
  return s;
}
function nb(s) {
  const A = "  // NB_MULDIV_START", B = "  // NB_MULDIV_END\n", a = s.indexOf(A); if (a < 0) return s;
  const b = s.indexOf(B, a);
  if (b < 0 || s.indexOf(A, a + 1) >= 0) throw new Error("muldiv_path_out: NB_MULDIV is not one marked block");
  s = s.slice(0, a) + s.slice(b + B.length);
  const hook = /^    (?:var mdpw = mdpWeek\(|if \(mdpw\) |var mdpAns = )[^\n]*\n/gm, n = (s.match(hook) || []).length;
  if (n !== 5) throw new Error("muldiv_path_out: " + n + " hook-up lines, not 5");
  s = s.replace(hook, "");
  s = cut(s, ' + mdpAns) };', "the grown-up page's place in Ellis's notebook") ;
  s = s.replace(/(\n    var out = \{ student: ellShell\(pages\.join\("\\n\\n"\)\), parent: ellShell\(cp1 [^\n]*?)(   \/\/[^\n]*)?\n/, function (m, a, b) { return a + ") };" + (b || "") + "\n"; });   // whatever else sits on that line (NB_LANEXT's Grammar answers) stays
  if (/mdp[A-Z]|mdpw|MDP_|NB_MULDIV/.test(s)) throw new Error("muldiv_path_out: something of NB_MULDIV is left");
  return s;
}
module.exports = { out, nb, controlChain: "2026-12-24z" };

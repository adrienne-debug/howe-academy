#!/usr/bin/env node
"use strict";
// REASONING LADDER (🧠 Thinking puzzles) — independent blind checker for ladders/reasoning.json.
// It shares no code with gen_reasoning.js and never reads `ans` or `rule` while solving:
//   number puzzles (NS, NA, NP)  → handed to ladders/check_number_thinking.js, the number ladder's own blind solver
//   picture grids (FM)           → each attribute (shape, colour, size, how many, turn, inside shape, inside colour) is worked
//                                  out from the grid: 2×2 — the bottom row changes the way the top row does; 3×3 — each row is
//                                  a set of three values (Latin square), or counts up, or keeps one value, or (turns) steps evenly
//   what comes next (FS)         → each attribute continues its own pattern (repeats every 1, 2 or 3, or steps evenly)
//   which goes with these (FC)   → every rule in the list below that ALL three pictures share; there must be exactly one, and
//                                  exactly one choice may follow it
//   word puzzles (V)             → shape checks only (meaning can't be solved by a script; the word lists were written for it,
//                                  and the 4th / 6th-grade ones are the family's reviewed banks): the answer is a choice, the
//                                  choices differ, a word-pair answer isn't a stem word, a "goes with" answer isn't in the stem
// Plus the ladder's shape: 8 levels × 90, `o` 1…90, every run of six = two word, two number, two picture puzzles; 4 choices at
// Levels 1–2, 5 above; each answer letter used at least 3 times per kind per level.
// Run: node ladders/check_reasoning.js   → exit 1 on any problem.
const fs = require("fs"), path = require("path");
const FILE = process.argv[2] || path.join(__dirname, "reasoning.json");
const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
const LET = "ABCDE";
const problems = [];
const bad = (lv, id, it, msg) => problems.push(lv + " " + id + " [" + it.type + "] " + msg);
const K = f => JSON.stringify(f);
const A = { s: f => f.s, f: f => f.f, z: f => f.z, n: f => f.n, r: f => f.r || 0, is: f => (f.i ? f.i.s : null), if: f => (f.i ? f.i.f : null) };
const ATTRS = Object.keys(A);
const same = (f, g) => ATTRS.every(a => A[a](f) === A[a](g));
function matchOne(it, pred) {   // pred: { attr: value } for every attr → the one choice that has them all
  const hits = it.c.map((c, i) => (ATTRS.every(a => A[a](c) === pred[a]) ? i : -1)).filter(i => i >= 0);
  return hits.length === 1 ? { idx: hits[0] } : { err: "the worked-out picture matches " + hits.length + " choices (" + K(pred) + ")" };
}
function solveFM(it) {
  const g = it.fig.grid, N = g.length, pred = {};
  for (const a of ATTRS) {
    const v = (i, j) => A[a](g[i][j]);
    if (N === 2) {
      const tl = v(0, 0), tr = v(0, 1), bl = v(1, 0);
      if (tl === tr) pred[a] = bl;
      else if (tl === bl) pred[a] = tr;
      else if (typeof tl === "number" && typeof tr === "number" && typeof bl === "number") pred[a] = a === "r" ? ((bl + (tr - tl)) % 360 + 360) % 360 : bl + (tr - tl);
      else return { err: "attribute " + a + " changes both ways" };
    } else {
      const rowSet = i => [0, 1, 2].map(j => v(i, j));
      const r0 = rowSet(0), r1 = rowSet(1), r2 = [v(2, 0), v(2, 1)];
      if (r0.every(x => x === r0[0]) && r1.every(x => x === r1[0])) pred[a] = r2[0] === r2[1] ? r2[0] : undefined;   // each row keeps one
      else if (a !== "r" && [0, 1, 2].every(j => v(0, j) === v(1, j))) pred[a] = v(0, 2);                       // the same down each column
      else if (new Set(r0).size === 3 && K(r0.slice().sort()) === K(r1.slice().sort())) { const left = r0.filter(x => r2.indexOf(x) < 0); pred[a] = left.length === 1 ? left[0] : undefined; }   // Latin
      else if (a === "r") { const seq = [0, 1, 2, 3, 4, 5, 6, 7].map(k => v(Math.floor(k / 3), k % 3)), d = ((seq[1] - seq[0]) % 360 + 360) % 360; if (seq.every((x, k) => k === 0 || ((x - seq[k - 1]) % 360 + 360) % 360 === d)) pred[a] = (seq[7] + d) % 360; else return { err: "turns don't step evenly" }; }
      else return { err: "attribute " + a + " has no rule" };
      if (pred[a] === undefined) return { err: "attribute " + a + " left open" };
    }
  }
  return matchOne(it, pred);
}
function nextOf(seq, a) {
  for (const p of [1, 2, 3]) { if (seq.length >= p + 2 && seq.every((x, k) => k < p || x === seq[k - p])) return seq[seq.length - p]; }
  if (seq.every(x => typeof x === "number")) {
    const md = a === "r" ? x => ((x % 360) + 360) % 360 : x => x;
    const d = md(seq[1] - seq[0]); if (seq.every((x, k) => k === 0 || md(x - seq[k - 1]) === d)) return md(seq[seq.length - 1] + d);
  }
  return undefined;
}
function solveFS(it) {
  const row = it.fig.row.filter(Boolean), pred = {};
  for (const a of ATTRS) { const nx = nextOf(row.map(A[a]), a); if (nx === undefined) return { err: "attribute " + a + " has no pattern" }; pred[a] = nx; }
  return matchOne(it, pred);
}
const RULES = {
  shape: (f, g) => f.s === g.s, colour: (f, g) => f.f === g.f, count: (f, g) => f.n === g.n, size: (f, g) => f.n === 1 && g.n === 1 && f.z === g.z,   // size shows only on a single shape
  pointing: (f, g) => f.s === "arrow" && g.s === "arrow" && (f.r || 0) === (g.r || 0), inside: (f, g) => !!f.i && !!g.i && f.i.s === g.i.s,
  insideColour: (f, g) => !!f.i && !!g.i && f.i.f === g.i.f, matches: f => !!f.i && f.i.s === f.s,
  shapeAndColour: (f, g) => f.s === g.s && f.f === g.f, countAndColour: (f, g) => f.n === g.n && f.f === g.f
};
function solveFC(it) {
  const st = it.fig.set;
  const shared = Object.keys(RULES).filter(k => st.every(f => RULES[k](f, st[0])));
  // a two-part rule includes its parts: keep the most specific ones
  const top = shared.filter(k => !(k === "shape" && shared.indexOf("shapeAndColour") >= 0) && !(k === "colour" && (shared.indexOf("shapeAndColour") >= 0 || shared.indexOf("countAndColour") >= 0)) && !(k === "count" && shared.indexOf("countAndColour") >= 0));
  if (top.length !== 1) return { err: "the three share " + top.length + " rules (" + top.join(", ") + ")" };
  const hits = it.c.map((c, i) => (RULES[top[0]](c, st[0]) ? i : -1)).filter(i => i >= 0);
  return hits.length === 1 ? { idx: hits[0] } : { err: "rule " + top[0] + " fits " + hits.length + " choices" };
}
const SOLVE = { FM: solveFM, FS: solveFS, FC: solveFC };
// ── run ──
const numData = { levels: {} };
let total = 0, solvedPics = 0;
if (data.ladder !== "reasoning" || !Array.isArray(data.order) || data.order.length !== 8) problems.push("file: not the 8-level reasoning ladder");
data.order.forEach((lv, li) => {
  const L = data.levels[lv], ids = Object.keys(L.items), n = li < 2 ? 4 : 5;
  if (ids.length !== 90) problems.push(lv + ": " + ids.length + " items, not 90");
  const its = ids.map(id => Object.assign({ id: id }, L.items[id])).sort((a, b) => a.o - b.o);
  its.forEach((it, i) => { if (it.o !== i + 1) bad(lv, it.id, it, "o is " + it.o + ", expected " + (i + 1)); });
  for (let k = 0; k + 6 <= its.length; k += 6) { const b = its.slice(k, k + 6).map(x => x.bat).sort().join(""); if (b !== "NNQQVV") problems.push(lv + ": puzzles " + (k + 1) + "–" + (k + 6) + " are " + b); }
  const letters = {};
  numData.levels[lv] = { items: {} };
  its.forEach(it => {
    total++;
    if (!Array.isArray(it.c) || it.c.length !== n) bad(lv, it.id, it, "has " + (it.c || []).length + " choices, expected " + n);
    if (LET.indexOf(it.ans) < 0 || LET.indexOf(it.ans) >= it.c.length) bad(lv, it.id, it, "answer letter " + it.ans + " out of range");
    if (new Set(it.c.map(K)).size !== it.c.length) bad(lv, it.id, it, "two choices are the same");
    if (!it.ask || !it.text || !it.rule) bad(lv, it.id, it, "missing ask / text / rule");
    if (li < 2 && !it.say) bad(lv, it.id, it, "Levels 1–2 need a Read aloud line");
    letters[it.bat + it.ans] = (letters[it.bat + it.ans] || 0) + 1;
    if (it.bat === "Q") numData.levels[lv].items[it.id] = { type: it.type, text: it.text, c: it.c, ans: it.ans };
    else if (it.bat === "N") {
      let r; try { r = SOLVE[it.type] ? SOLVE[it.type](it) : { err: "no solver" }; } catch (e) { r = { err: e.message }; }
      if (r.err) bad(lv, it.id, it, r.err); else if (LET.charAt(r.idx) !== it.ans) bad(lv, it.id, it, "solved " + LET.charAt(r.idx) + ", key says " + it.ans); else solvedPics++;
    } else {
      const ansW = it.c[LET.indexOf(it.ans)];
      if (it.type === "VA" && new RegExp("\\b" + String(ansW).toUpperCase() + "\\b").test(it.text.split(" as ")[0])) bad(lv, it.id, it, "the answer is a word of the first pair");
      if (it.type === "VC" && it.text.split(" · ").indexOf(ansW) >= 0) bad(lv, it.id, it, "the answer is already in the group");
      if (it.type === "VO" && it.text !== it.c.join(" · ")) bad(lv, it.id, it, "the words and the choices differ");
      if (it.type === "VS" && it.text.indexOf("__") < 0) bad(lv, it.id, it, "no blank in the sentence");
    }
  });
  ["V", "Q", "N"].forEach(b => { for (let i = 0; i < n; i++) if ((letters[b + LET[i]] || 0) < 3) problems.push(lv + ": " + b + " answer " + LET[i] + " used only " + (letters[b + LET[i]] || 0) + " times"); });
});
const nt = require("./check_number_thinking.js").check(numData);
nt.problems.forEach(p => problems.push("number: " + p));
console.log("number puzzles: the number ladder's blind solver agrees on " + nt.agree + "/" + nt.total);
console.log("picture puzzles: solved blind " + solvedPics + "/" + Object.values(data.levels).reduce((s, L) => s + Object.values(L.items).filter(i => i.bat === "N").length, 0));
console.log(total + " puzzles checked");
problems.forEach(p => console.log("  ✗ " + p));
console.log(problems.length ? problems.length + " problem(s)" : "all good");
process.exit(problems.length ? 1 : 0);

// 📐 GEOMETRY — Geometry, a high school CLASS built the same way as Algebra 1 (Adrienne 2026-12-29: "Yes, build all 17"; her
// rule for every class the same day, "Yes, move those 38": the drills hold only the words, rules and formulas, a how-to or
// thinking question is taught on the class's notebook page and the problems are practiced there; her rule 2026-12-18:
// everything on a notebook page comes from a unit that is on for the child; her standing rule 2026-12-24: a new unit joins
// every place that builds from the unit list). Made-up kids only.
// Run: node test_geometry.js
//   1. index.html: one GEOMETRY block, dated, with her words; it writes nothing
//   2. the class is its own unit: 12 stages, one flip deck, 237 cards that are facts, definitions and formulas only
//   3. earlier work counts: 47 twins, each word for word the shapes unit's card, on the same-cards table; no other name is taken
//   4. the class picker: the class joins by its own record, the stand-in row is gone, a tick starts stage 1
//   5. a teen who already learned the twins is not given them twice
//   6. the lists a class joins without a row of its own
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. every problem's answer on the parent guide is right (worked out again here, 12 stages × every kind × 25 weeks)
//   9. the how-to lines: every kind of box has one, and none of them is a drill card
//  10. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/geometry_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// GEOMETRY_START", B = "// GEOMETRY_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_GEOMETRY_START", NB = "  // NB_GEOMETRY_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ID = "geometry_class", DECK = "Geometry", HOME = "Shape Families";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_geometry: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_geometry: the 5th–6th boot's stand-in database changed shape");
bootSrc = bootSrc.replace(SETW, SETW + ' remove() { G.writes.push(["remove", p]); return Promise.resolve(); },');
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const HA = "// HSCOURSES_START", HB = "// HSCOURSES_END\n", hcode = HTML.slice(HTML.indexOf(HA), HTML.indexOf(HB) + HB.length).split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ fn(); }\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = hcode;
  const w = boot0(o.src || HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "family" } });
  return w;
}
const tick = () => new Promise((r) => setTimeout(r, 0));
const allCards = (w) => { const out = []; Object.keys(w.STARTER_UNITS).forEach((id) => { let u = null; try { u = w.STARTER_UNITS[id](); } catch (e) { } if (!u || !u.decks) return; u.decks.forEach((d) => (d.cards || []).forEach((c) => out.push({ unit: id, deck: d.key, name: c.name, def: c.def, stage: c.stage }))); }); return out; };

// ── this test's own arithmetic: each answer line of the parent guide read back and worked out again ──
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUBS = "₀₁₂₃₄₅₆₇₈₉";
// "−12" · "1,080" · "³⁄₂" · "−¹⁄₃" → a number
function num(s) {
  s = String(s).trim(); const neg = s[0] === "−"; if (neg) s = s.slice(1);
  const f = /^([⁰¹²³⁴⁵⁶⁷⁸⁹]+)⁄([₀₁₂₃₄₅₆₇₈₉]+)$/.exec(s);
  let v; if (f) v = +f[1].split("").map((c) => SUPS.indexOf(c)).join("") / +f[2].split("").map((c) => SUBS.indexOf(c)).join("");
  else { if (!/^[\d,]+(\.\d+)?$/.test(s)) return NaN; v = +s.replace(/,/g, ""); }
  return neg ? -v : v;
}
// a fraction printed small must be in lowest terms
function lowest(s) { const f = /([⁰¹²³⁴⁵⁶⁷⁸⁹]+)⁄([₀₁₂₃₄₅₆₇₈₉]+)/.exec(String(s)); if (!f) return true; let a = +f[1].split("").map((c) => SUPS.indexOf(c)).join(""), b = +f[2].split("").map((c) => SUBS.indexOf(c)).join(""); const d = b; while (b) { const t = a % b; a = b; b = t; } return a === 1 && d > 1; }
// "3x + 10" · "x − 4" · "6x" · "x ÷ 4 + 2" at a value of x
function lin(expr, x) { const s = String(expr).replace(/\s+/g, "").replace(/−/g, "-").replace(/÷/g, "/").replace(/(\d)x/g, "$1*x"); if (!/^[\dx+\-*/]+$/.test(s)) return NaN; return new Function("x", "return (" + s + ");")(x); }
// "5√2" · "√7" · "12" → a number, and whether it is in simplest form
function root(s) { const m = /^(\d*)(?:√(\d+))?$/.exec(String(s).trim()); if (!m || (!m[1] && !m[2])) return { v: NaN, simple: false }; const k = m[1] === "" ? 1 : +m[1], q = m[2] ? +m[2] : 1; let free = q > 1 || !m[2]; for (let i = 2; i * i <= q; i++) if (q % (i * i) === 0) free = false; return { v: k * Math.sqrt(q), simple: free }; }
const near = (a, b) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const pts = (s) => { const out = []; String(s).replace(/\((−?\d+), (−?\d+)\)/g, (m, x, y) => { out.push([num(x), num(y)]); return m; }); return out; };
// the opposite of a predicate, by this test's own rules
function negate(p) {
  if (/^is /.test(p)) return p.replace(/^is /, "is not "); if (/^are /.test(p)) return p.replace(/^are /, "are not "); if (/^can /.test(p)) return p.replace(/^can /, "cannot ");
  if (/^has /.test(p)) return p.replace(/^has /, "does not have "); if (/^(measures|lives) /.test(p)) return p.replace(/^(\w+?)s /, "does not $1 "); if (/^cross /.test(p)) return "do not " + p;
  return "?";
}
const WANT = { "s1.a": 6, "s1.b": 4, "s2.a": 3, "s2.b": 3, "s3.a": 2, "s3.b": 2, "s4.a": 1, "s4.b": 3, "s4.c": 3, "s5.a": 4, "s5.b": 3, "s5.c": 4, "s6.a": 4, "s6.b": 2, "s7.a": 3, "s7.b": 4, "s8.a": 3, "s8.b": 3, "s9.a": 4, "s9.b": 4, "s9.c": 2, "s10.a": 4, "s10.b": 3, "s10.c": 4, "s11.a": 4, "s11.b": 4, "s11.c": 3, "s12.a": 6, "s12.b": 1 };
// the moves of the grid, by this test's own table
const MOVE = { "reflected over the x-axis": (p) => [p[0], -p[1]], "reflected over the y-axis": (p) => [-p[0], p[1]], "reflected over the line y = x": (p) => [p[1], p[0]], "turned a quarter turn counterclockwise about the origin": (p) => [-p[1], p[0]], "turned a half turn about the origin": (p) => [-p[0], -p[1]], "turned a quarter turn clockwise about the origin": (p) => [p[1], -p[0]] };
function mover(t) { let m;
  if (MOVE[t]) return MOVE[t];
  if ((m = /^slid (\d+) (right|left) and (\d+) (up|down)$/.exec(t))) return (p) => [p[0] + (m[2] === "right" ? +m[1] : -m[1]), p[1] + (m[4] === "up" ? +m[3] : -m[3])];
  if ((m = /^dilated from the origin by a scale factor of (\d+)$/.exec(t))) return (p) => [p[0] * m[1], p[1] * m[1]];
  return null; }
// one box's answers checked against its own problems → "" when every one is right, else what was wrong
function checkBox(bx) {
  const parts = bx.ans.split(" · "), id = bx.concept.replace("geometry.", ""), bad = [];
  if (parts.length !== WANT[id]) return id + ": " + parts.length + " answers, wanted " + WANT[id];
  parts.forEach((p, pi) => { let good = false, m;
    try {
      // the problem is the one on the page: every number of the problem's own part of the line is printed in its cell
      const cell = text(id === "s4.a" ? bx.cells[1] : id === "s9.c" ? bx.cells[pi] + " " + (bx.cells[pi].match(/>(\d+)<\/text>/g) || []).join(" ") : bx.cells[id === "s12.b" ? 0 : pi]);
      const front = id === "s1.a" ? p.slice(0, p.lastIndexOf(" = ")) : id === "s3.a" ? p.slice(0, p.indexOf(" Converse:")) : id === "s3.b" ? p.replace(/: [A-Z][a-z]+( property of equality)?/g, "") : id === "s10.c" && pi < 2 ? p.slice(0, p.indexOf(": center")) : p.slice(0, p.lastIndexOf(": "));
      const nums = (front.match(/\d[\d,]*/g) || []).filter((n) => cell.replace(/,/g, "").indexOf(n.replace(/,/g, "")) < 0);
      if (nums.length || (id === "s3.a" && cell.indexOf(front) < 0)) { bad.push(id + " #" + pi + " is not the problem on the page: " + p); return; }
      if (id === "s1.a") {
        if ((m = /^The complement of (\d+)° = (\d+)°$/.exec(p))) good = +m[1] + +m[2] === 90 && +m[2] > 0;
        else if ((m = /^The supplement of (\d+)° = (\d+)°$/.exec(p))) good = +m[1] + +m[2] === 180 && +m[2] > 0;
        else if ((m = /^Two lines cross and one angle is (\d+)°: the angle across from it = (\d+)°$/.exec(p))) good = m[1] === m[2] && +m[1] < 180;
        else if ((m = /^Two lines cross and one angle is (\d+)°: the angle next to it = (\d+)°$/.exec(p))) good = +m[1] + +m[2] === 180 && +m[2] > 0;
        else if ((m = /^A triangle has angles of (\d+)° and (\d+)°: the third angle = (\d+)°$/.exec(p))) good = +m[1] + +m[2] + +m[3] === 180 && +m[3] > 0;
        else if ((m = /^A quadrilateral has angles of (\d+)°, (\d+)° and (\d+)°: the fourth angle = (\d+)°$/.exec(p))) good = +m[1] + +m[2] + +m[3] + +m[4] === 360 && +m[4] > 0 && +m[4] < 180; }
      else if (id === "s1.b") { m = /^angles of (\d+)°, (\d+)° and (\d+)°: (\w+), (\w+)$/.exec(p); const a = [+m[1], +m[2], +m[3]], kinds = new Set(a).size, top = Math.max(...a);
        good = a[0] + a[1] + a[2] === 180 && Math.min(...a) > 0 && m[4] === (kinds === 1 ? "equilateral" : kinds === 2 ? "isosceles" : "scalene") && m[5] === (top === 90 ? "right" : top > 90 ? "obtuse" : "acute"); }
      else if (id === "s2.a") { m = /^(.+) and (.+): midpoint (.+), length (\d+)$/.exec(p); const a = pts(m[1])[0], b = pts(m[2])[0], md = pts(m[3])[0];
        good = md[0] * 2 === a[0] + b[0] && md[1] * 2 === a[1] + b[1] && near(Math.hypot(a[0] - b[0], a[1] - b[1]), +m[4]) && +m[4] > 0; }
      else if (id === "s2.b") { m = /^AB = (.+), BC = (.+), AC = (\d+): x = (\d+), AB = (\d+)$/.exec(p); const x = +m[4];
        good = lin(m[1], x) + lin(m[2], x) === +m[3] && lin(m[1], x) === +m[5] && lin(m[1], x) > 0 && lin(m[2], x) > 0 && lin(m[1], x + 1) + lin(m[2], x + 1) !== +m[3]; }
      else if (id === "s3.a") { m = /^If (.+), then (.+)\. Converse: If (.+), then (.+)\. Inverse: If (.+), then (.+)\. Contrapositive: If (.+), then (.+)\.$/.exec(p);
        // who the statement is about (a shape, two angles) and the word that stands for it in the then-part (it, they)
        const S = (/^(an? \w+|two \w+) /.exec(m[1]) || ["", "?"])[1], P = (/^(it|they|that person) /.exec(m[2]) || ["", "?"])[1], pp = m[1].slice(S.length + 1), q = m[2].slice(P.length + 1);
        good = S.length > 3 && P.length > 1 && negate(pp) !== "?" && negate(q) !== "?" && m[3] === S + " " + q && m[4] === P + " " + pp && m[5] === S + " " + negate(pp) && m[6] === P + " " + negate(q) && m[7] === S + " " + negate(q) && m[8] === P + " " + negate(pp); }
      else if (id === "s3.b") { const st = p.split("; ").map((z) => { const k = z.lastIndexOf(": "); return [z.slice(0, k), z.slice(k + 2)]; }), eq = st.map((z) => z[0].split(" = ")), x = +eq[2][1];
        const lhs = (i, v) => lin(eq[i][0], v), d = lhs(0, x) - lhs(1, x), same = near(lhs(0, 0) - lhs(1, 0), d);
        good = st.length === 3 && eq[2][0] === "x" && eq.every((e, i) => near(lhs(i, x), num(e[1]))) && same && d !== 0 && st[0][1] === "Given" && st[1][1] === (d > 0 ? "Subtraction" : "Addition") + " property of equality" && st[2][1] === (/÷/.test(eq[1][0]) ? "Multiplication" : "Division") + " property of equality" && !/^x$/.test(eq[1][0]); }
      else if (id === "s4.a") { m = /^∠(\d) = (\d+)°: (.+)$/.exec(p); const val = {}; val[m[1]] = +m[2]; m[3].split(", ").forEach((z) => { const k = /^∠(\d) = (\d+)°$/.exec(z); val[k[1]] = +k[2]; });
        // this test's own picture of the eight angles: 1 2 over 3 4 at the top crossing, 5 6 over 7 8 at the bottom one
        const eqp = [[1, 4], [2, 3], [5, 8], [6, 7], [1, 5], [2, 6], [3, 7], [4, 8]], sup = [[1, 2], [3, 4], [5, 6], [7, 8], [1, 3], [3, 5], [4, 6]];
        good = Object.keys(val).length === 6 && eqp.every((e) => val[e[0]] === undefined || val[e[1]] === undefined || val[e[0]] === val[e[1]]) && sup.every((e) => val[e[0]] === undefined || val[e[1]] === undefined || val[e[0]] + val[e[1]] === 180);
        good = good && [1, 4, 5, 8].every((k) => val[k] === undefined || val[k] < 90) && /<svg/.test(bx.cells[0]) && J((bx.cells[0].match(/>(\d)<\/text>/g) || []).map((z) => z[1])) === J(["1", "2", "3", "4", "5", "6", "7", "8"]); }
      else if (id === "s4.b") { m = /^(Alternate interior|Corresponding|Same-side interior) angles: \((.+)\)° and \((.+)\)°: x = (\d+), the angles are (\d+)° and (\d+)°$/.exec(p); const x = +m[4];
        good = lin(m[2], x) === +m[5] && lin(m[3], x) === +m[6] && +m[5] > 0 && +m[5] < 180 && (m[1] === "Same-side interior" ? +m[5] + +m[6] === 180 : m[5] === m[6]) && lin(m[2], x + 1) - lin(m[3], x + 1) !== lin(m[2], x) - lin(m[3], x); }
      else if (id === "s4.c") { m = /^(.+) and (.+): slopes (.+) and (.+), (parallel|perpendicular|neither)$/.exec(p); const a = pts(m[1]), b = pts(m[2]), s1 = (a[1][1] - a[0][1]) / (a[1][0] - a[0][0]), s2 = (b[1][1] - b[0][1]) / (b[1][0] - b[0][0]);
        good = a.length === 2 && b.length === 2 && near(num(m[3]), s1) && near(num(m[4]), s2) && lowest(m[3]) && lowest(m[4]) && m[5] === (near(s1, s2) ? "parallel" : near(s1 * s2, -1) ? "perpendicular" : "neither") && [...a, ...b].every((z) => Math.abs(z[0]) <= 6 && Math.abs(z[1]) <= 6); }
      else if (id === "s5.a") { const k = p.lastIndexOf(": "), facts = p.slice(0, k).split(", "), rule = p.slice(k + 2), T = { A: "D", B: "E", C: "F" }, sides = [], angs = [];
        let match = facts.length === 3; facts.forEach((f) => { let z; if ((z = /^([ABC])([ABC]) = ([DEF])([DEF])$/.exec(f))) { sides.push(z[1] + z[2]); if (T[z[1]] !== z[3] || T[z[2]] !== z[4] || z[1] === z[2]) match = false; } else if ((z = /^∠([ABC]) = ∠([DEF])$/.exec(f))) { angs.push(z[1]); if (T[z[1]] !== z[2]) match = false; } else match = false; });
        let want = "?"; if (new Set(sides).size + new Set(angs).size === 3) {
          if (sides.length === 3) want = "SSS";
          else if (sides.length === 2) { const sh = sides[0].split("").filter((c) => sides[1].indexOf(c) >= 0)[0]; want = angs[0] === sh ? "SAS" : "not enough (the angle is not between the two sides)"; }
          else if (sides.length === 1) want = (sides[0].indexOf(angs[0]) >= 0 && sides[0].indexOf(angs[1]) >= 0) ? "ASA" : "AAS";
          else want = "not enough (equal angles fix the shape, not the size)"; }
        good = match && rule === want; }
      else if (id === "s5.b") {
        if ((m = /^AB = AC, ∠A = (\d+)°: ∠B = (\d+)°$/.exec(p))) good = +m[1] + 2 * m[2] === 180 && +m[2] > 0;
        else if ((m = /^∠A = (\d+)°, ∠B = (\d+)°: the outside angle at C = (\d+)°$/.exec(p))) good = +m[1] + +m[2] === +m[3] && +m[3] < 180;
        else if ((m = /^x°, \(x \+ (\d+)\)° and \(x \+ (\d+)\)°: x = (\d+), the angles are (\d+)°, (\d+)° and (\d+)°$/.exec(p))) good = +m[4] === +m[3] && +m[5] === +m[3] + +m[1] && +m[6] === +m[3] + +m[2] && +m[4] + +m[5] + +m[6] === 180; }
      else if (id === "s5.c") {
        if ((m = /^(\d+), (\d+) and (\d+): (yes|no) \((\d+) \+ (\d+) is (not more|more) than (\d+)\)$/.exec(p))) { const s = [+m[1], +m[2], +m[3]].sort((a, b) => a - b), can = s[0] + s[1] > s[2];
          good = (m[4] === "yes") === can && (m[7] === "more") === can && +m[5] === s[0] && +m[6] === s[1] && +m[8] === s[2]; }
        else if ((m = /^sides (\d+) and (\d+): the third side is between (\d+) and (\d+)$/.exec(p))) good = +m[3] === Math.abs(m[1] - m[2]) && +m[4] === +m[1] + +m[2] && +m[3] > 0; }
      else if (id === "s6.a") {
        if ((m = /^BC = (\d+): MN = (\d+)$/.exec(p))) good = +m[1] === 2 * m[2]; else if ((m = /^MN = (\d+): BC = (\d+)$/.exec(p))) good = +m[2] === 2 * m[1];
        else if ((m = /^AD = (\d+): AG = (\d+), GD = (\d+)$/.exec(p))) good = +m[2] + +m[3] === +m[1] && +m[2] === 2 * m[3]; else if ((m = /^GD = (\d+): AG = (\d+), AD = (\d+)$/.exec(p))) good = +m[2] === 2 * m[1] && +m[3] === 3 * m[1]; }
      else if (id === "s6.b") { m = /^(.+): centroid (.+), midpoint of AB (.+)$/.exec(p); const v = pts(m[1]), c = pts(m[2])[0], md = pts(m[3])[0];
        good = v.length === 3 && c[0] * 3 === v[0][0] + v[1][0] + v[2][0] && c[1] * 3 === v[0][1] + v[1][1] + v[2][1] && md[0] * 2 === v[0][0] + v[1][0] && md[1] * 2 === v[0][1] + v[1][1] && (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) !== (v[2][0] - v[0][0]) * (v[1][1] - v[0][1]); }
      else if (id === "s7.a") { m = /^regular (\w+) \((\d+) sides\): sum ([\d,]+)°, one inside angle (\d+)°, one outside angle (\d+)°$/.exec(p); const n = +m[2], nm = { 5: "pentagon", 6: "hexagon", 8: "octagon", 10: "decagon" }[n] || "polygon";
        good = m[1] === nm && num(m[3]) === (n - 2) * 180 && +m[4] * n === (n - 2) * 180 && +m[5] * n === 360 && +m[4] + +m[5] === 180; }
      else if (id === "s7.b") {
        if ((m = /^∠A = (\d+)°: ∠B = (\d+)°, ∠C = (\d+)°, ∠D = (\d+)°$/.exec(p))) good = m[1] === m[3] && m[2] === m[4] && +m[1] + +m[2] === 180;
        else if ((m = /^AB = (.+), CD = (\d+): x = (\d+)$/.exec(p))) good = lin(m[1], +m[3]) === +m[2] && lin(m[1], +m[3] + 1) !== +m[2];
        else if ((m = /^AE = (\d+): AC = (\d+)$/.exec(p))) good = +m[2] === 2 * m[1];
        else if ((m = /^rectangle, AC = (\d+): BE = (\d+)$/.exec(p))) good = +m[1] === 2 * m[2];
        else if ((m = /^rhombus, diagonals (\d+) and (\d+): one side = (\d+)$/.exec(p))) good = near(Math.hypot(m[1] / 2, m[2] / 2), +m[3]); }
      else if (id === "s8.a") { m = /^AB = (\d+), BC = (\d+), DE = (\d+): scale factor (.+), EF = (\d+)$/.exec(p);
        good = near(num(m[4]), m[3] / m[1]) && lowest(m[4]) && near(+m[5], m[2] * m[3] / m[1]) && m[3] !== m[1]; }
      else if (id === "s8.b") {
        if ((m = /^post (\d+) feet, shadows (\d+) and (\d+) feet: the tree is (\d+) feet tall$/.exec(p))) good = near(m[1] / m[2], m[4] / m[3]) && /How tall is the tree/.test(cell);
        else if ((m = /^scale factor (\d+), (perimeter|area|volume) (\d+): ([\d,]+)( square| cubic|) units$/.exec(p))) { const pw = { perimeter: 1, area: 2, volume: 3 }[m[2]];
          good = num(m[4]) === m[3] * Math.pow(+m[1], pw) && m[5] === ["", "", " square", " cubic"][pw] && cell.indexOf("What is the " + m[2] + " of the big one") > 0 && cell.indexOf("scale factor of " + m[1]) > 0; } }
      else if (id === "s9.a") {
        if ((m = /^legs (\d+) and (\d+): hypotenuse (.+)$/.exec(p))) { const r = root(m[3]); good = r.simple && near(r.v, Math.hypot(+m[1], +m[2])); }
        else if ((m = /^hypotenuse (\d+), leg (\d+): other leg (.+)$/.exec(p))) { const r = root(m[3]); good = r.simple && +m[1] > +m[2] && near(r.v, Math.sqrt(m[1] * m[1] - m[2] * m[2])); } }
      else if (id === "s9.b") {
        if ((m = /^45-45-90, legs (\d+): hypotenuse (.+)$/.exec(p))) good = near(root(m[2]).v, m[1] * Math.SQRT2) && root(m[2]).simple;
        else if ((m = /^45-45-90, hypotenuse (.+): each leg (\d+)$/.exec(p))) good = near(root(m[1]).v, m[2] * Math.SQRT2);
        else if ((m = /^30-60-90, short leg (\d+): long leg (.+), hypotenuse (\d+)$/.exec(p))) good = near(root(m[2]).v, m[1] * Math.sqrt(3)) && +m[3] === 2 * m[1];
        else if ((m = /^30-60-90, hypotenuse (\d+): short leg (\d+), long leg (.+)$/.exec(p))) good = near(root(m[3]).v, m[2] * Math.sqrt(3)) && +m[1] === 2 * m[2]; }
      else if (id === "s9.c") { m = /^BC = (\d+), AC = (\d+), AB = (\d+): sin ([AB]) = (.+), cos ([AB]) = (.+), tan ([AB]) = (.+)$/.exec(p); const bc = +m[1], ac = +m[2], ab = +m[3], opp = m[4] === "A" ? bc : ac, adj = m[4] === "A" ? ac : bc;
        good = bc * bc + ac * ac === ab * ab && m[4] === m[6] && m[4] === m[8] && near(num(m[5]), opp / ab) && near(num(m[7]), adj / ab) && near(num(m[9]), opp / adj) && lowest(m[5]) && lowest(m[7]) && lowest(m[9]) && cell.indexOf("sin " + m[4] + " =") >= 0;
        // the drawing: the right angle is at C, BC is the upright side and AC the level one, each with its own length beside it
        const lab = (bx.cells[pi].match(/<text[^>]*>[^<]*<\/text>/g) || []).map((z) => [/x="(\d+)"/.exec(z)[1], />([^<]*)</.exec(z)[1]]);
        good = good && J(lab.map((z) => z[1])) === J(["C", "A", "B", String(bc), String(ac), String(ab)]) && /M34 96 L164 96 L34 22 Z/.test(bx.cells[pi]); }
      else if (id === "s10.a") {
        if ((m = /^central angle (\d+)°: arc (\d+)°, inscribed angle (\d+)°$/.exec(p))) good = m[1] === m[2] && +m[1] === 2 * m[3] && +m[1] < 180;
        else if ((m = /^inscribed angle (\d+)°: arc (\d+)°$/.exec(p))) good = +m[2] === 2 * m[1] && +m[2] < 360;
        else if ((m = /^minor arc (\d+)°: major arc (\d+)°$/.exec(p))) good = +m[1] + +m[2] === 360 && +m[1] < 180;
        else if ((m = /^inscribed quadrilateral, one angle (\d+)°: the angle across from it (\d+)°$/.exec(p))) good = +m[1] + +m[2] === 180; }
      else if (id === "s10.b") { m = /^radius (\d+), central angle (\d+)°: arc length (.+)π, sector area (.+)π$/.exec(p);
        good = near(num(m[3]), m[2] / 360 * 2 * m[1]) && near(num(m[4]), m[2] / 360 * m[1] * m[1]) && Number.isInteger(num(m[3])) && Number.isInteger(num(m[4])); }
      else if (id === "s10.c") { const E = /(x²|\(x ([−+]) (\d+)\)²) \+ (y²|\(y ([−+]) (\d+)\)²) = (\d+)/, c0 = (z, sg, n) => /²$/.test(z) && z.length === 2 ? 0 : (sg === "−" ? +n : -n);
        if ((m = new RegExp("^" + E.source + ": center (.+), radius (\\d+)$").exec(p))) { const c = pts(m[8])[0]; good = c[0] === c0(m[1], m[2], m[3]) && c[1] === c0(m[4], m[5], m[6]) && m[9] * m[9] === +m[7]; }
        else if ((m = new RegExp("^center (.+), radius (\\d+): " + E.source + "$").exec(p))) { const c = pts(m[1])[0]; good = c[0] === c0(m[3], m[4], m[5]) && c[1] === c0(m[6], m[7], m[8]) && m[2] * m[2] === +m[9] && cell.indexOf("²") < 0; } }
      else if (id === "s11.a") { const U = " square units";
        if ((m = /^triangle, base (\d+), height (\d+): (\d+) square units$/.exec(p))) good = m[1] * m[2] / 2 === +m[3];
        else if ((m = /^parallelogram, base (\d+), height (\d+): (\d+) square units$/.exec(p))) good = m[1] * m[2] === +m[3];
        else if ((m = /^trapezoid, bases (\d+) and (\d+), height (\d+): (\d+) square units$/.exec(p))) good = (+m[1] + +m[2]) * m[3] / 2 === +m[4] && m[1] !== m[2];
        else if ((m = /^circle, radius (\d+): (\d+)π square units$/.exec(p))) good = m[1] * m[1] === +m[2];
        else if ((m = /^circle, diameter (\d+): (\d+)π square units$/.exec(p))) good = m[1] * m[1] / 4 === +m[2];
        else if ((m = /^rhombus, diagonals (\d+) and (\d+): (\d+) square units$/.exec(p))) good = m[1] * m[2] / 2 === +m[3];
        good = good && p.slice(-U.length) === U; }
      else if (id === "s11.b") {
        if ((m = /^box (\d+) by (\d+) by (\d+): (\d+) cubic units$/.exec(p))) good = m[1] * m[2] * m[3] === +m[4];
        else if ((m = /^prism, base area (\d+), height (\d+): (\d+) cubic units$/.exec(p))) good = m[1] * m[2] === +m[3];
        else if ((m = /^square pyramid, base side (\d+), height (\d+): (\d+) cubic units$/.exec(p))) good = m[1] * m[1] * m[2] === 3 * m[3];
        else if ((m = /^cylinder, radius (\d+), height (\d+): (\d+)π cubic units$/.exec(p))) good = m[1] * m[1] * m[2] === +m[3];
        else if ((m = /^cone, radius (\d+), height (\d+): (\d+)π cubic units$/.exec(p))) good = m[1] * m[1] * m[2] === 3 * m[3];
        else if ((m = /^sphere, radius (\d+): ([\d,]+)π cubic units$/.exec(p))) good = 4 * Math.pow(+m[1], 3) === 3 * num(m[2]); }
      else if (id === "s11.c") {
        if ((m = /^box (\d+) by (\d+) by (\d+): (\d+) square units$/.exec(p))) good = 2 * (m[1] * m[2] + m[1] * m[3] + m[2] * m[3]) === +m[4];
        else if ((m = /^cylinder, radius (\d+), height (\d+): (\d+)π square units$/.exec(p))) good = 2 * m[1] * m[1] + 2 * m[1] * m[2] === +m[3];
        else if ((m = /^sphere, radius (\d+): (\d+)π square units$/.exec(p))) good = 4 * m[1] * m[1] === +m[2]; }
      else if (id === "s12.a") { m = /^(\(−?\d+, −?\d+\)) (.+): (\(−?\d+, −?\d+\))$/.exec(p); const f = mover(m[2]), a = pts(m[1])[0], b = pts(m[3])[0], w = f(a); good = w[0] === b[0] && w[1] === b[1] && (a[0] !== b[0] || a[1] !== b[1]); }
      else if (id === "s12.b") { m = /^A(\(.+?\)), B(\(.+?\)), C(\(.+?\)) (.+): A′(\(.+?\)), B′(\(.+?\)), C′(\(.+?\))$/.exec(p); const f = mover(m[4]), v = [m[1], m[2], m[3]].map((z) => pts(z)[0]), im = [m[5], m[6], m[7]].map((z) => pts(z)[0]);
        good = v.every((z, i) => { const w = f(z); return w[0] === im[i][0] && w[1] === im[i][1] && Math.abs(w[0]) <= 6 && Math.abs(w[1]) <= 6 && Math.abs(z[0]) <= 6 && Math.abs(z[1]) <= 6; }) && (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) !== (v[2][0] - v[0][0]) * (v[1][1] - v[0][1]) && /<svg/.test(bx.cells[1]) && cell.indexOf("It is " + m[4]) >= 0; }
    } catch (e) { good = false; }
    if (!good) bad.push(id + " #" + pi + ": " + p); });
  return bad.join(" | ");
}

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && /\/\/ [A-Z0-9]+_END\n$/.test(HTML.slice(0, HTML.indexOf(A))) && HTML.indexOf(A) > HTML.indexOf("// CIVECON_END\n") && HTML.indexOf(B) < HTML.indexOf("const SAME_CARDS=["), "one GEOMETRY block, with the other classes, ahead of the same-cards table");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /"Yes, move those 38"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === "Geometry" && u.family === "measure" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled Geometry, in the measuring and shapes family, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(u.stages.length === 12 && J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) && /^Catch-up: /.test(u.stages[0].label) && u.stages.every((s) => s.label && !/[<>]/.test(s.label)), "twelve stages in order, the first a catch-up", u.stages.map((s) => s.label));
  ok(J(u.stages.map((s) => s.label.replace(/^Catch-up: /, ""))) === J(["angles, triangles and shape names", "Points, lines and planes", "Reasoning and proof", "Parallel and perpendicular lines", "Congruent triangles", "Lines inside a triangle", "Quadrilaterals and polygons", "Similar shapes", "Right triangles and trigonometry", "Circles", "Area and volume", "Moves on the grid"]), "the stages, in the order a geometry book teaches them");
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 237 && new Set(cards.map((c) => c.name)).size === 237 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "237 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 15 && n <= 26; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "15 to 26 cards a stage, in stage order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 105), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def) || c.name.length > 105).map((c) => c.name));
  // words, rules and formulas only: a question to answer by heart, never a problem to work out and never a how-to
  const WORK = /^(Solve|Simplify|Find |Write |Draw |Prove |Work out|How do you|How can you|How would you|When is |When do you)/;
  ok(cards.every((c) => /\?$/.test(c.name) && !WORK.test(c.name)), "every front is a question, and none says find, solve, prove or how do you", cards.filter((c) => !/\?$/.test(c.name) || WORK.test(c.name)).map((c) => c.name));
  const numbered = cards.filter((c) => /\d/.test(c.name.replace(/45-45-90|30-60-90|[₀-₉⁰¹²³⁴-⁹]/g, "")));
  ok(numbered.every((c) => /\b(3|4|1|2|90|180|30|45) (equal |right |pairs? |angles?|degrees?|sides?)|\d+ degrees?/.test(c.name) || /How many sides|3 angles|4 angles/.test(c.name)) && numbered.length < 20, "the few fronts with a number name a fact (3 equal sides, 90 degrees), never numbers to work with", numbered.map((c) => c.name));
  ok(!cards.some((c) => /: how (big|long|far|many units)|where does it land|\d+ units/.test(c.name) && !/equilateral/.test(c.name)), "none of the shapes unit's work-it-out cards came along (find the angle, find the side, where does it land)");
  ok(["What is the distance formula?", "What is the midpoint formula?", "What does the Pythagorean theorem say?", "What does SAS stand for?", "What does CPCTC stand for?", "What is the formula for the volume of a sphere, in letters?", "What is the equation of a circle with center (h, k) and radius r?", "What does SOH CAH TOA stand for?", "What is the formula for the sum of the inside angles of a polygon with n sides?"].every((n) => cards.some((c) => c.name === n)), "the rules and formulas a geometry course asks by heart are there");
  const back = (n) => (cards.find((c) => c.name === n) || {}).def;
  ok(back("What is the distance formula?") === "d = √((x₂ − x₁)² + (y₂ − y₁)²)" && back("What is the formula for the volume of a sphere, in letters?") === "V = ⁴⁄₃πr³" && back("What is the formula for the volume of a cone, in letters?") === "V = ⅓πr²h" && back("What is the formula for the area of a circle, in letters?") === "A = πr²" && back("What is the equation of a circle with center (h, k) and radius r?") === "(x − h)² + (y − k)² = r²" && back("What is the formula for the sum of the inside angles of a polygon with n sides?") === "(n − 2) × 180 degrees" && /^a² \+ b² = c²/.test(back("What does the Pythagorean theorem say?")) && back("What are the sides of a 30-60-90 triangle with a short leg of x?") === "x, x√3 and 2x" && back("What is the sine of an angle in a right triangle?") === "Opposite over hypotenuse" && back("What is the formula for the surface area of a sphere?") === "4πr²" && /^A = ½\(b₁ \+ b₂\)h/.test(back("What is the formula for the area of a trapezoid?")) && back("Where does (x, y) go in a quarter turn counterclockwise about the origin?") === "(−y, x)" && /^Faces \+ vertices − edges = 2$/.test(back("What does Euler’s formula for a polyhedron say?")), "…and they are right");
  const cr = u.course;
  ok(cr && cr.key === "geometry" && cr.name === "Geometry" && cr.subject === "math" && J(cr.usual) === J(["10"]) && J(cr.after) === J(["algebra1"]) && cr.stage === 1 && cr.what.length > 20 && Array.isArray(cr.needs) && cr.needs.length >= 3 && cr.needs.every((n) => /^[a-z]+\/[a-z]+\/[A-Za-z]+$/.test(n)), "its course record: math, usual in 10th, usually after Algebra 1, starts at stage 1, and what the catch-up check asks", cr);
  { // each thing the catch-up check asks is a real step of the placement checks
    const src = HTML.slice(HTML.indexOf("const PLC_CHECKS=["), HTML.indexOf("// PLACE78_END"));
    ok(cr.needs.every((n) => { const p = n.split("/"); return src.indexOf('"' + p[0] + "/" + p[1] + '":{') > 0 && src.indexOf('["' + p[2] + '",') > 0; }), "each catch-up step is a real step of the placement checks", cr.needs); }
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, problems in the notebook");
  ok(/goes beside your own book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc) && !/credit/i.test(u.desc + cr.what), "the unit's own words say it goes beside their course, and never call it a credit");

  console.log("\n3. earlier work counts");
  const twins = w.ev("gmcTwins()"), FROM = w.ev("GMC_FROM");
  ok(twins.length === 47 && twins.every((r) => r.length === 2 && r[1][0] === DECK && r[0][1] === r[1][1] && r[0][0] === HOME) && J(FROM) === J({ SF: HOME }), "47 twins, each [the shapes unit's deck, front] and [this deck, the same front]", twins.length);
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]); return home.length < 1 || !mine || home.some((h) => h.def !== mine.def); });
  ok(wrong.length === 0, "each twin is word for word a card of its home unit: the same front and the same back", wrong.map((r) => r[0]));
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => !twinName[c.name] && every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's or class's card (a back is kept by the card's name)", taken.map((c) => c.name));
  ok(u.stages.every((s) => cards.filter((c) => c.stage === s.n && !twinName[c.name]).length >= 4), "every stage has cards that are new here, so a teen who knows every twin still gets cards at each stage", u.stages.map((s) => cards.filter((c) => c.stage === s.n && !twinName[c.name]).length));
  { const old = allCards(boot({ src: OLDHTML })), now = every.filter((c) => c.unit !== ID);
    ok(J(old) === J(now) && old.length > 10000, "no card of any other unit or class is changed, added or taken away", [old.length, now.length]); }
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.decks[DECK] === 1 && twins.every((r) => reg.twins.some((x) => J(x) === J(r))) && reg.ids.filter((x) => x === ID).length === 1, "the class tells the shared lists its unit, its deck and its twins");

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === "geometry");
    ok(c && c.name === "Geometry" && c.subject === "math" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "Geometry is on the class list by its own record", c && c.parts.map((p) => p.id));
    ok(!all.some((x) => x.key === "geometry_start") && !/geometry_start|the first steps"/.test(hcode) && all.filter((x) => /geometry/i.test(x.name)).length === 1, "the stand-in row \"Geometry, the first steps\" is gone: one Geometry on the list");
    ok(all.every((x) => x.after.every((k) => all.some((y) => y.key === k))), "every \"usually after\" still names a class on the list");
    const G = w.G; h.hscOpen("ten"); const s0 = G.content.innerHTML;
    ok(/Geometry<\/span>/.test(s0) && /usual in 10th grade/.test(s0) && /Usually taken after Algebra 1\. You can still start it now\./.test(s0) && /proof, parallel lines, congruent and similar triangles, right triangles and trigonometry, circles, area and volume/.test(s0), "the sheet shows it with its plain words, usual in 10th grade, and a note that never blocks");
    h.hscTick("geometry"); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.ten || [];
    ok(us && us.enrolled.ten === true && us.kidStage.ten.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on stage 1, with Algebra 1 never taken");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c) => c.stage === 1 && c.name === it.prompt && c.def === it.answer)), "the first two stage 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/ten_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/ten/courses/geometry"), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("ten", h.hscAll().find((x) => x.key === "geometry").parts[0]) === "in", "and a second Save would not start it again"); }

  console.log("\n5. a teen who already learned the twins");
  { const mast = { nine: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === "geometry").parts[0];
    ok(h.hscPartState("nine", part) === "open", "holding the shapes unit's cards does not look like \"already taking this class\"");
    h.hscOpen("nine"); h.hscTick("geometry"); h.hscSave(); await tick(); await tick();
    const items = G.masteryData.nine, mine = items.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.nine.stage === 1 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt));
    const bank = G.masteryData.nine_custom_items || [];
    ok(!bank.some((b) => b.cat === DECK && twinName[b.name]) && !items.some((it) => it.subject === DECK && twinName[it.prompt]), "no twin waits in the word bank either"); }

  console.log("\n6. the shared lists");
  ok((blk.match(/HS_CLASS_REG/g) || []).length === 6 && /\nvar HS_CLASS_REG=\(typeof HS_CLASS_REG==="object"&&HS_CLASS_REG\)\|\|\{ids:\[\],decks:\{\},twins:\[\]\};\n/.test(blk), "the class pushes onto the classes' list from its own block, with the line every class shares");
  { const a1 = require("./test_fixtures/algebra1_out.js"), lf = HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || "";
    ok(a1.PIECES.every((p) => once(HTML, p)) && lf.indexOf(a1.PIECES[0]) > 0, "the four lines that read the list are untouched: the answer-card line, same cards, the survey's no-start list, the placement checks' no-check list");
    const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")(reg), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")(reg);
    ok(/high school class/.test(r1["geometry class"] || "") && /high school class/.test(r2["geometry class"] || ""), "Set up school and the placement checks know it is a class: Mom ticks it on the class list; its check is the class list's own", [r1["geometry class"], r2["geometry class"]]); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "measure" : u.family === "measure", "Units tab: it files under Measuring and shapes");
  ok(w.gruGrade("ten") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");
  ok(HTML.split("\n").filter((l) => /GEOMETRY|gmc[A-Z]|GMC_|geometry_class/.test(l) && l.length < 5000 && blk.indexOf(l + "\n") < 0).length === 1 && once(HTML, FX.NOTE), "outside its block the app names it once: the class list's note that the stand-in row is gone");

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// GMCDATA_START", "// GMCDATA_END"), D2 = dataOf(NBSRC, "// GMCDATA_START", "// GMCDATA_END");
  ok(D1.length > 20000 && D1 === D2 && once(HTML, "// GMCDATA_START") && once(NBSRC, "// GMCDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf(NA) > NBSRC.indexOf("  // NB_LINEFUNC_END\n") && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")) && /"Yes, move those 38"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_GEOMETRY block, dated, with her words");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/Shape Families|Measurements|a1n[A-Z]|A1N_|A1C_/.test(nblk), "it writes nothing, names no other unit's deck and leans on no other class's block");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { gmnBox, gmnWeek, gmnStage, gmnLbGuide, gmnLbPage, GMN_VARS, GMN_HOW, GMC_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.gmnStage(DECK, c.name) === c.stage) && P.gmnStage(DECK, "What is the capital of France?") === 0 && P.gmnStage("Vocabulary", cards[0].name) === 0, "gmnStage reads every card's stage, and only on the class's own deck");
  ok(twins.every((r) => P.gmnStage(r[0][0], r[0][1]) === 0), "the same words on the shapes unit's deck belong to that unit: they make no Geometry page");
  const it = (k, st) => cards.filter((c) => st ? c.stage === k : c.stage < k).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  ok(P.gmnWeek({ masteryItems: [] }, "week3") === null && P.gmnWeek({}, "week3") === null && P.gmnWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with the shapes unit's cards gets none)");
  ok(P.gmnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true, why = [];
    for (let k = 1; k <= 12; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.gmnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || wk.boxes[0].v === wk.boxes[1].v || wk.boxes.length < 2 || wk.boxes.length > 3 || (k > 1 && (wk.boxes.length !== 3 || st[2] >= k))) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every stage and week: two different kinds of box from the newest stage, then one looking back, never a stage ahead of the drill", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 24; wn++) P.gmnWeek({ masteryItems: held(9) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 8, "the looking-back box takes every earlier stage in its turn", Object.keys(seen)); }
  { const a = P.gmnWeek({ masteryItems: held(7) }, "week5"), b = P.gmnWeek({ masteryItems: held(7) }, "week5"), c = P.gmnWeek({ masteryItems: held(7) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week has new problems"); }
  { const wk = P.gmnWeek({ masteryItems: held(9) }, "week21"), page = P.gmnLbPage({ name: "Sam", grade: "10th Grade", wn: 21, weekDates: "" }, wk), g = P.gmnLbGuide(wk);
    ok(/^<div class="page">Geometry — Week 21\|Geometry\|/.test(page) && (page.match(/class="gmn-box" data-gmn="geometry\.s\d+\.[abc]"/g) || []).length === wk.boxes.length, "the page is titled Geometry and each box carries its concept");
    ok(/flex:1 1 auto/.test(page) && /align-content:space-evenly/.test(page), "the boxes grow to fill the page: no gap at the bottom");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.split(" · ").forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "📐" && /^Geometry — /.test(g[0][1]) && /drill cards hold the words, rules and formulas/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && g.length >= 8, "the parent guide has every answer on a line of its own, box by box");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span|svg|line|text|path|table|tr|td)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide"); }
  { // the page never shows an answer
    let leak = [];
    for (let s = 1; s <= 12; s++) P.GMN_VARS[s].forEach((v) => { for (let seed = 3; seed < 400; seed += 41) { const bx = P.gmnBox(s, v, seed), t = text(bx.cells.join(" "));
      const shown = bx.concept === "geometry.s3.b" ? /property of equality|Given/ : /Converse: If|: (SSS|SAS|ASA|AAS)\b|not enough \(|hypotenuse \d+√|midpoint \(−?\d|centroid \(−?\d|x = \d|scale factor [²³⁴⁵¹]|sin [AB] = [⁰-⁹¹²³]|: (yes|no) \(|A′\(−?\d|, (acute|right|obtuse)$/;
      if (shown.test(t)) leak.push(bx.concept + " " + seed); } });
    ok(leak.length === 0, "no box prints its own answer", leak.slice(0, 5)); }
  ok(!/PT_EVERY|PT_BAND|PT_REF/.test(nblk) && P.WPD_EMOJI["Geometry"] === "📐" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === "Geometry" && /\n  var HS_CLASS_PAGES = \(typeof HS_CLASS_PAGES === "object" && HS_CLASS_PAGES\) \|\| \[\];\n/.test(nblk), "the class tells the notebook its page with the line every class shares, and leaves pages a day to the high school notebook");
  ok(once(NBSRC, require("./test_fixtures/algebra1_out.js").NB_LINE), "the one line in the library notebook that prints each class's page is untouched");
  ok(typeof P.gmnBox(7, "a", 12345).concept === "string" && J(P.gmnBox(7, "a", 5)) === J(P.gmnBox(7, "a", 5)) && P.gmnBox(7, "a", 5).ans !== P.gmnBox(7, "a", 6).ans && !/missed|masteryItems\.push|\.status\s*=[^=]/.test(nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")), "the door for a missed problem: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n8. every answer on the parent guide is right");
  { let n = 0, probs = 0; const bad = [];
    for (let s = 1; s <= 12; s++) P.GMN_VARS[s].forEach((v) => { for (let seed = 1; seed <= 2500; seed += 97) { const bx = P.gmnBox(s, v, seed * 97 + s), r = checkBox(bx); n++; probs += bx.ans.split(" · ").length; if (r) bad.push(r); if (/NaN|undefined|null/.test(bx.ans + bx.cells.join(""))) bad.push(bx.concept + " prints a broken value"); } });
    ok(n === 26 * 29 && bad.length === 0, n + " boxes, " + probs + " problems: every answer worked out again here and found right", bad.slice(0, 6));
    ok(Object.keys(P.GMN_VARS).length === 12 && Object.keys(P.GMN_VARS).every((k) => P.GMN_VARS[k].length >= 2) && [].concat(...Object.keys(P.GMN_VARS).map((k) => P.GMN_VARS[k])).length === 29 && Object.keys(WANT).length === 29, "every stage has at least two kinds of box: 29 kinds in all"); }
  { // the checker itself must catch a wrong answer
    const tamper = (s, v, seed, from, to) => { const bx = P.gmnBox(s, v, seed), bad2 = Object.assign({}, bx, { ans: bx.ans.replace(from, to) }); return checkBox(bx) === "" && bad2.ans !== bx.ans && checkBox(bad2) !== ""; };
    ok(tamper(9, "a", 77, /hypotenuse (\d+)/, (m, v) => "hypotenuse " + (+v + 1)) && tamper(4, "c", 78, /parallel|perpendicular|neither/, (m) => m === "parallel" ? "neither" : "parallel") && tamper(5, "a", 79, /: (SSS|SAS|ASA|AAS)/, (m, r) => ": " + (r === "SSS" ? "SAS" : "SSS")) && tamper(12, "a", 80, /: \((−?\d+), /, (m, v) => ": (" + v + "0, ") && tamper(3, "a", 81, / Inverse: If (.+?), then /, (m, v) => " Inverse: If " + v.replace(/ not| does not|cannot/, "") + ", then ") && tamper(10, "b", 82, /sector area (\d+)/, (m, v) => "sector area " + (+v + 1)) && tamper(1, "b", 83, /scalene|isosceles/, (m) => m === "scalene" ? "isosceles" : "scalene") && tamper(7, "a", 84, /one outside angle (\d+)/, (m, v) => "one outside angle " + (+v + 1)), "(a wrong answer is caught, in eight different kinds of box: the check has teeth)"); }
  { const kinds = {}; for (let seed = 1; seed < 60; seed++) for (let s = 1; s <= 12; s++) P.GMN_VARS[s].forEach((v) => { const bx = P.gmnBox(s, v, seed); if (/<svg/.test(bx.cells.join(""))) kinds[bx.concept] = 1; });
    ok(J(Object.keys(kinds).sort()) === J(["geometry.s12.b", "geometry.s4.a", "geometry.s9.c"]), "three drawings: the numbered angles of two parallel lines, the right triangle with its sides, and a blank grid for the move", Object.keys(kinds)); }

  console.log("\n9. the how-to lines");
  { const HOW = P.GMN_HOW, lines = [].concat(...Object.keys(HOW).map((k) => HOW[k]));
    ok(Object.keys(HOW).length === 29 && Object.keys(HOW).every((k) => { const m = /^(\d+)\.([abc])$/.exec(k); return m && P.GMN_VARS[+m[1]].indexOf(m[2]) >= 0; }) && lines.length === 38 && new Set(lines).size === 38, "every one of the 29 kinds of box has a how-to line: 38 lines", [Object.keys(HOW).length, lines.length]);
    ok(lines.every((l) => l.length > 30 && l.length < 200 && !/</.test(l) && /[.]$/.test(l) && /^(How to|Remember|Careful|Tip|To find)/.test(l)), "each is one short plain line", lines.filter((l) => !(l.length > 30 && l.length < 200 && /[.]$/.test(l) && /^(How to|Remember|Careful|Tip|To find)/.test(l))));
    ok(!cards.some((c) => /^(How do you|How can you|How would you)/.test(c.name)) && lines.every((l) => !cards.some((c) => c.def === l)), "a how-to is on the page, never a drill card");
    const seen = {}; for (let k = 1; k <= 12; k++) for (let wn = 1; wn <= 60; wn++) { const wk = P.gmnWeek({ masteryItems: held(k) }, "week" + wn), page = P.gmnLbPage({ name: "Sam", grade: "10th Grade", wn, weekDates: "" }, wk); wk.boxes.forEach((b) => { if (b.how) { seen[b.how] = 1; if (page.indexOf('class="gmn-how"') < 0 || page.indexOf(b.how) < 0 || (HOW[b.stage + "." + b.v] || []).indexOf(b.how) < 0) seen.BAD = 1; } else seen.BAD = 1; }); }
    ok(!seen.BAD && lines.every((l) => seen[l]), "a box prints its how-to line under its title, and over the weeks every line has its turn", lines.filter((l) => !seen[l])); }

  console.log("\n10. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/GEOMETRY|gmc[A-Z]|GMC_|geometry_class/.test(OLDHTML.split("\n").filter((l) => l.length < 5000).join("\n")) && FX.out(OLDHTML) === OLDHTML && once(OLDHTML, FX.ROW) && FX.hsClass === true && FX.controlChain === "2027-01-03b", "geometry_out takes the class out of index.html and puts the stand-in row back");
  ok(OLDNB.length < NBSRC.length && !/gmn[A-Z]|GMN_|GMC_|GEOMETRY/.test(OLDNB.split("\n").filter((l) => l.length < 5000).join("\n")) && FX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("GEOMETRY_START") < 0 && require("./test_fixtures/algebra1_out.js").out(HTML).indexOf("GEOMETRY_START") < 0, "the control chain takes it out too, and so does the Algebra 1 fixture (a later class goes first)");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf("Geometry") < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 47 earlier cards");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(9), "10th Grade")), nm = names(o);
    ok(nm.filter((n) => n === "Geometry").length === 1 && nm.indexOf("Geometry") === nm.indexOf("End of week") - 1 && /data-nb-day="week" data-nb-name="Geometry"/.test(o.student), "a teen with the class gets one Geometry page, tagged for the week, before End of week", nm);
    ok(!nm.some((n) => /Lines and angles|Formula card|Algebra 1|Measure and graphs/.test(n)), "…and no page of the shapes unit or of another class comes along with it", nm);
    ok(/Geometry — problems to work on paper/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 6, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(9), "10th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days["Geometry"] || "") && t.pageTurns.waiting.indexOf("Geometry") < 0, "with pages a day on, the class page gets a school day", t.pageTurns && t.pageTurns.days); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

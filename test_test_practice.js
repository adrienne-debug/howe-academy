// 🎯 TESTPRAC — Test practice, the high school class in the style of the PSAT, the SAT and the ACT (Adrienne 2026-12-29, to
// building the other 17 high school classes the way Algebra 1 is built: "Yes, build all 17"; her rule for every class the same
// day, "Yes, move those 38": the drills hold only what is memorized, problems and how-to are practiced in the notebook; her
// rule 2026-12-18: everything on a notebook page comes from a unit that is on for the child; her standing rule 2026-12-24: a
// new unit joins every place that builds from the unit list). Made-up kids only.
// Run: node test_test_practice.js
//   1. index.html: one TESTPRAC block, dated, with her words; it writes nothing
//   2. the class is its own unit: 10 stages, one flip deck, 154 cards that are facts, rules and formulas only
//   3. every front is the class's own (no other unit's card has that name); the class tells the shared lists
//   4. the class picker: the class joins by its own record; a tick starts stage 1
//   5. the lists a class joins without a row of its own
//   6. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   7. every answer on the parent guide is right: the math, the pacing, the scores and the tables are worked out again here
//      with this file's own arithmetic; each written question prints its four choices once and the guide names the right one
//   8. the how-to lines, one answer to a line, the door for a missed problem
//   9. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const FX = require("./test_fixtures/test_practice_out.js");
// 🎓 this test is about this class alone: every other class written after Algebra 1 is taken out first, each by its own fixture
function others(s, fn) {
  fs.readdirSync(path.join(__dirname, "test_fixtures")).filter((f) => /_out\.js$/.test(f) && f !== "test_practice_out.js" && f !== "algebra1_out.js").sort().forEach((f) => { const m = require("./test_fixtures/" + f); if (m && m.hsClass === true && typeof m[fn] === "function") s = m[fn](s); });
  return s;
}
const HTML = others(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), "out");
const NBSRC = others(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), "nb");
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// TESTPRAC_START", B = "// TESTPRAC_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_TESTPRAC_START", NB = "  // NB_TESTPRAC_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ncode = nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const ID = "test_practice_class", DECK = "Test Practice";
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_test_practice: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_test_practice: the 5th–6th boot's stand-in database changed shape");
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

// ── this test's own reading of a printed box, and its own arithmetic ──
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const num = (s) => Number(String(s).replace(/−/g, "-").replace(/,/g, ""));
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
const neg = (v) => (v < 0 ? "−" : "") + Math.abs(v);
const pt = (x, y) => "(" + neg(x) + ", " + neg(y) + ")";
// the questions of a box as printed: [{ n, stem, choices:{A:…}, order:[…] }]
function printed(bx) {
  const out = [];
  bx.cells.forEach((c) => { const m = /<div class="hstn-q"[^>]*><b>(\d+)\.<\/b> ([^<]*)<\/div>/.exec(c); if (!m) return;
    const q = { n: +m[1], stem: m[2], choices: {}, order: [] }; c.replace(/<span class="hstn-c" data-c="([A-D])"[^>]*>([A-D])\. ([^<]*)<\/span>/g, (all, l, l2, t) => { if (l === l2) { q.choices[l] = t; q.order.push(l); } return all; }); out.push(q); });
  return out;
}
// the right answer of one multiple choice math question, worked out here from the words of the question alone ("" = not one this file knows)
function solve(stem) {
  let m;
  if ((m = /^A gym charges (\d+) dollars to join and (\d+) dollars each month\. Which equation gives the total cost C, in dollars, after n months\?$/.exec(stem))) return { eq: (s) => { const k = /^C = (.+)$/.exec(s); if (!k) return false; const f = (n) => new Function("n", "return " + k[1].replace(/−/g, "-").replace(/(\d)n/g, "$1*n").replace(/\)n/g, ")*n"))(n); return [1, 2, 7].every((n) => f(n) === +m[1] + m[2] * n); } };
  if ((m = /^If (\d+)x \+ (\d+) = (\d+), what is the value of (\d+)x\?$/.exec(stem))) return String(m[4] * (m[3] - m[2]) / m[1]);
  if ((m = /^A plumber charges (\d+) dollars for the visit plus (\d+) dollars an hour\. The bill is (\d+) dollars\. How many hours did the job take\?$/.exec(stem))) return String((m[3] - m[1]) / m[2]);
  if ((m = /^The sum of two numbers is (\d+)\. One number is (\d+) more than the other\. What is the larger number\?$/.exec(stem))) return String((+m[1] + +m[2]) / 2);
  if ((m = /^Adult tickets cost (\d+) dollars and child tickets cost (\d+) dollars\. A family buys (\d+) tickets for (\d+) dollars\. How many adult tickets did they buy\?$/.exec(stem))) return String((m[4] - m[2] * m[3]) / (m[1] - m[2]));
  if ((m = /^Sam has (\d+) dollars and saves (\d+) dollars each week\. Which inequality shows the number of weeks w until he has at least (\d+) dollars\?$/.exec(stem))) return { eq: (s) => { const k = /^(.+) (≥|≤) (\d+)$/.exec(s); if (!k || k[2] !== "≥" || +k[3] !== +m[3]) return false; const f = (w) => new Function("w", "return " + k[1].replace(/(\d)w/g, "$1*w").replace(/\)w/g, ")*w"))(w); return [0, 1, 5].every((w) => f(w) === +m[1] + m[2] * w); } };
  if ((m = /^What is the slope of the line through \((−?\d+), (−?\d+)\) and \((−?\d+), (−?\d+)\)\?$/.exec(stem))) return neg((num(m[4]) - num(m[2])) / (num(m[3]) - num(m[1])));
  if ((m = /^If f\(x\) = (−?\d*)x (\+|−) (\d+), what is f\((\d+)\)\?$/.exec(stem))) { const a = m[1] === "" ? 1 : m[1] === "−" ? -1 : num(m[1]); return neg(a * m[4] + (m[2] === "+" ? 1 : -1) * m[3]); }
  if ((m = /^A jacket costs (\d+) dollars\. It is on sale for (\d+) percent off\. What is the sale price, in dollars\?$/.exec(stem))) return String(m[1] - m[1] * m[2] / 100);
  if ((m = /^The price of a ticket rose from (\d+) dollars to (\d+) dollars\. By what percent did the price rise\?$/.exec(stem))) return String((m[2] - m[1]) / m[1] * 100);
  if ((m = /^The ratio of red beads to blue beads in a jar is (\d+) to (\d+)\. There are (\d+) beads in all\. How many are red\?$/.exec(stem))) return String(m[3] / (+m[1] + +m[2]) * m[1]);
  if ((m = /^A car travels (\d+) miles in (\d+) hours\. At the same rate, how many miles does it travel in (\d+) hours\?$/.exec(stem))) return String(m[1] / m[2] * m[3]);
  if ((m = /^Five quiz scores are ([\d, ]+)\. What is the (mean|median) of the scores\?$/.exec(stem))) { const xs = m[1].split(", ").map(Number); if (xs.length !== 5) return ""; return String(m[2] === "mean" ? xs.reduce((a, b) => a + b, 0) / 5 : xs.slice().sort((a, b) => a - b)[2]); }
  if ((m = /^A bag holds (\d+) red, (\d+) blue and (\d+) green marbles\. One marble is picked without looking\. What is the probability that it is blue\?$/.exec(stem))) { const t = +m[1] + +m[2] + +m[3], g = gcd(+m[2], t); return (m[2] / g) + "/" + (t / g); }
  if ((m = /^The mean of four test scores is (\d+)\. Three of the scores are (\d+), (\d+) and (\d+)\. What is the fourth score\?$/.exec(stem))) return String(4 * m[1] - m[2] - m[3] - m[4]);
  if ((m = /^A circle has a radius of (\d+)\. What is its area\?$/.exec(stem))) return (m[1] * m[1]) + "π";
  if ((m = /^A right triangle has legs of (\d+) and (\d+)\. How long is its longest side\?$/.exec(stem))) { const c = Math.sqrt(m[1] * m[1] + m[2] * m[2]); return Number.isInteger(c) ? String(c) : ""; }
  if ((m = /^Each leg of a 45-45-90 triangle is (\d+)\. How long is its longest side\?$/.exec(stem))) return m[1] + "√2";
  if ((m = /^The shortest side of a 30-60-90 triangle is (\d+)\. How long is its longest side\?$/.exec(stem))) return String(2 * m[1]);
  if ((m = /^Two angles of a triangle measure (\d+) and (\d+) degrees\. What is the measure of the third angle, in degrees\?$/.exec(stem))) return String(180 - m[1] - m[2]);
  if ((m = /^What is the midpoint of the segment from \((−?\d+), (−?\d+)\) to \((−?\d+), (−?\d+)\)\?$/.exec(stem))) return pt((num(m[1]) + num(m[3])) / 2, (num(m[2]) + num(m[4])) / 2);
  if ((m = /^What is the distance between the points \((−?\d+), (−?\d+)\) and \((−?\d+), (−?\d+)\)\?$/.exec(stem))) { const d = Math.hypot(num(m[3]) - num(m[1]), num(m[4]) - num(m[2])); return Number.isInteger(d) ? String(d) : ""; }
  if ((m = /^What are the solutions of x²(?: (\+|−) (\d*)x)? (\+|−) (\d+) = 0\?$/.exec(stem))) { const b = m[1] ? (m[1] === "+" ? 1 : -1) * (m[2] === "" ? 1 : +m[2]) : 0, c = (m[3] === "+" ? 1 : -1) * m[4], D = b * b - 4 * c, s = Math.sqrt(D); if (!(D > 0) || !Number.isInteger(s)) return ""; return "x = " + neg((-b - s) / 2) + " and x = " + neg((-b + s) / 2); }
  if ((m = /^A cylinder has a radius of (\d+) and a height of (\d+)\. What is its volume\?$/.exec(stem))) return (m[1] * m[1] * m[2]) + "π";
  return "";
}
// one box checked against what it prints → "" when every answer on the guide is right, else what was wrong
function checkBox(bx, BANK, READ) {
  const id = bx.concept.replace("testprac.", ""), bad = [], qs = printed(bx), all = text(bx.cells.join("\n"));
  if (bx.rows.length !== qs.length || qs.some((q, i) => q.n !== i + 1)) return id + ": " + bx.rows.length + " answers for " + qs.length + " questions";
  const tds = []; bx.cells.join("").replace(/<td[^>]*>([^<]*)<\/td>/g, (q, v) => { tds.push(v); return q; });
  bx.rows.forEach((row, i) => { const q = qs[i]; let good = false;
    try {
      const mcRow = /^(\d+)\. ([A-D]): (.*)$/.exec(row);
      if (q.order.length) {   // a multiple choice question: four different choices in the order A to D, and the guide's letter is the right one
        const vals = q.order.map((l) => q.choices[l]);
        if (!mcRow || +mcRow[1] !== q.n || J(q.order) !== J(["A", "B", "C", "D"]) || new Set(vals).size !== 4) { bad.push(id + " #" + q.n + " is not four different choices A to D with a letter on the guide: " + row); return; }
        const said = q.choices[mcRow[2]]; if (mcRow[3].indexOf(said) !== 0) { bad.push(id + " #" + q.n + ": the guide's words are not the choice at its letter: " + row); return; }
        const s = solve(q.stem);
        if (s) good = typeof s === "string" ? (said === s && vals.filter((v) => v === s).length === 1) : (s.eq(said) && vals.filter((v) => s.eq(v)).length === 1);
        else {   // a written question: it must be a row of the bank, word for word, and the letter must point at that row's right choice
          const rowsOf = [].concat(...Object.keys(BANK).map((k) => BANK[k]), ...Object.keys(READ).map((k) => [].concat(...READ[k].map((p) => [p[1], p[2]]))));
          const it = rowsOf.filter((r) => r[0] === q.stem && r[1] === said);
          good = it.length >= 1 && J(vals.slice().sort()) === J(it[0].slice(1, 5).sort()) && mcRow[3] === it[0][1] + " (" + it[0][5] + ")";
        }
      } else {   // an answer to write: worked out here from the question's own numbers
        const open = /^(\d+)\. (.*)$/.exec(row); let m; const a = open[2];
        if (+open[1] !== q.n) good = false;
        else if ((m = /^(.+) has (\d+) questions in (\d+) minutes\. About how many seconds is that for each question\?$/.exec(q.stem))) good = a.indexOf("about " + Math.round(m[3] * 60 / m[2]) + " seconds") === 0;
        else if ((m = /^You have (\d+) minutes left and (\d+) questions to go\. How many seconds can you spend on each one\?$/.exec(q.stem))) good = Number.isInteger(m[1] * 60 / m[2]) && a.indexOf((m[1] * 60 / m[2]) + " seconds") === 0;
        else if ((m = /^Your plan is (\d+) seconds for each question\. How many questions should be done after (\d+) minutes\?$/.exec(q.stem))) good = Number.isInteger(m[2] * 60 / m[1]) && a.indexOf((m[2] * 60 / m[1]) + " questions") === 0;
        else if ((m = /^SAT: Reading and Writing (\d+), Math (\d+)\. What is the total score\?$/.exec(q.stem))) good = a.indexOf((+m[1] + +m[2]) + " (") === 0 && +m[1] >= 200 && +m[1] <= 800 && +m[2] >= 200 && +m[2] <= 800;
        else if ((m = /^ACT: English (\d+), Math (\d+), Reading (\d+)\. What is the composite score\?$/.exec(q.stem))) good = a.indexOf(Math.round((+m[1] + +m[2] + +m[3]) / 3) + " (") === 0 && [m[1], m[2], m[3]].every((v) => +v >= 1 && +v <= 36);
        else if ((m = /^PSAT: Reading and Writing (\d+), Math (\d+)\. What is the Selection Index\?$/.exec(q.stem))) good = a.indexOf(((2 * m[1] + +m[2]) / 10) + " (") === 0 && +m[1] >= 160 && +m[1] <= 760 && +m[2] >= 160 && +m[2] <= 760;
        else if ((m = /^The goal is a total of (\d+) on the SAT\. The Math score is (\d+)\. What Reading and Writing score reaches the goal\?$/.exec(q.stem))) good = a.indexOf((m[1] - m[2]) + " (") === 0 && m[1] - m[2] >= 200 && m[1] - m[2] <= 800;
        else if (/^s9\.a$/.test(id)) { const xs = tds.slice(1, 5).map(num), ys = tds.slice(6, 10).map(num), st = ys[1] - ys[0], dx = xs[1] - xs[0], line = ys.every((y, k) => y === ys[0] + st * k) && xs.every((x, k) => x === xs[0] + dx * k) && st !== 0 && tds.length === 10 && ys.every((y) => y > 0);
          if (q.n === 1) good = line && a === tds[0] && /independent variable/.test(q.stem);
          else if (q.n === 2) good = line && a.indexOf(st > 0 ? "up (a direct" : "down (an inverse") === 0;
          else if ((m = /^Estimate the bottom row when the top row is (\d+)\.$/.exec(q.stem))) good = line && +m[1] > xs[0] && +m[1] < xs[3] && a.indexOf((ys[0] + st * (m[1] - xs[0]) / dx) + " (") === 0;
          else if ((m = /^If the pattern goes on, what is the bottom row when the top row is (\d+)\?$/.exec(q.stem))) good = line && +m[1] > xs[3] && ys[0] + st * (m[1] - xs[0]) / dx > 0 && a.indexOf((ys[0] + st * (m[1] - xs[0]) / dx) + " (") === 0; }
        else if (/^s9\.b$/.test(id)) { const xs = tds.slice(1, 5).map(num), ya = tds.slice(6, 10).map(num), yb = tds.slice(11, 15).map(num), gap = xs.map((x, k) => Math.abs(ya[k] - yb[k])), ca = Math.abs(ya[3] - ya[0]), cb = Math.abs(yb[3] - yb[0]), sane = tds.length === 15 && ca !== cb && ya.concat(yb).every((y) => y > 0) && (ya[3] > ya[0]) === (yb[3] > yb[0]);
          if ((m = /^When the top row is (\d+), how far apart are the two groups\?$/.exec(q.stem))) good = sane && xs.indexOf(+m[1]) >= 0 && a.indexOf(gap[xs.indexOf(+m[1])] + " (") === 0;
          else if (q.n === 2) good = sane && a.indexOf((ca > cb ? tds[5] : tds[10]).replace(/ \(.*$/, "") + " (it changed by " + Math.max(ca, cb) + ", the other by " + Math.min(ca, cb) + ")") === 0;
          else if (q.n === 3) good = sane && gap.filter((g) => g === Math.max(...gap)).length === 1 && a.indexOf(xs[gap.indexOf(Math.max(...gap))] + " (they are " + Math.max(...gap) + " apart)") === 0;
          else if (q.n === 4) good = sane && a.indexOf(ya[3] > ya[0] ? "up (a direct" : "down (an inverse") === 0; }
      }
    } catch (e) { good = false; }
    if (!good) bad.push(id + " #" + (i + 1) + ": " + q.stem.slice(0, 70) + " → " + row); });
  if (/NaN|undefined|null/.test(all + bx.rows.join(" "))) bad.push(id + ": a hole in the words");
  return bad.join(" | ");
}

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// ALGEBRA1_END\n") && HTML.indexOf(A) < HTML.indexOf("// PACKAUTO_START"), "one TESTPRAC block, with the high school classes (after Algebra 1's)");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-29/.test(blk) && /"Yes, build all 17"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /"Yes, move\s+those 38"/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === "Test practice" && u.family === "language" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled Test practice, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) && J(u.stages.map((s) => s.label)) === J(["Know the tests", "Sentences and punctuation", "Grammar and usage", "Wording and transitions", "Reading", "Math: algebra and word problems", "Math: percents, ratios and data", "Math: geometry and formulas to know", "Science charts and experiments", "Timed practice and test day"]), "ten stages in order", u.stages.map((s) => s.label));
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 154 && new Set(cards.map((c) => c.name)).size === 154 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "154 cards, every front once, every one with a back", cards.length);
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 10 && n <= 26; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "10 to 26 cards a stage, in stage order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 110), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def)).map((c) => c.name));
  // facts, rules and formulas only: a question to answer by heart, never a problem to work out and never a how-to
  const WORK = /^(Test \w+: )?(Solve|Simplify|Find |Work out|Choose|Pick|Fix|Read the|How do you|How can you|How should)/;
  ok(cards.every((c) => /\?$/.test(c.name) && !WORK.test(c.name)), "every front is a question, and none is a problem to work out or a how-to", cards.filter((c) => !/\?$/.test(c.name) || WORK.test(c.name)).map((c) => c.name));
  ok(cards.every((c) => c.stage < 2 || c.stage > 9 || /^Test (grammar|wording|reading|math|science): /.test(c.name)), "the fronts of stages 2 to 9 carry the class's own opening words, so no other unit's card can have the same name");
  const def = (n) => (cards.find((c) => c.name === n) || {}).def;
  // the facts about the tests, as checked 2026-12-29 on the test makers' own pages (satsuite.collegeboard.org, act.org)
  ok(def("How many questions are on the SAT?") === "98: 54 in Reading and Writing and 44 in Math" && /^2 hours and 14 minutes/.test(def("How long is the SAT?")) && /32 minutes each in Reading and Writing, 35 minutes each in Math/.test(def("How is each SAT section split?")) && /^400 to 1600/.test(def("What is the score range of the SAT?")) && /^320 to 1520/.test(def("What is the score range of the PSAT in 10th and 11th grade?")), "the SAT and PSAT facts: 98 questions, 2 hours 14 minutes, modules of 32 and 35 minutes, 400 to 1600, 320 to 1520");
  ok(def("How many questions and minutes is ACT English?") === "50 questions in 35 minutes" && def("How many questions and minutes is ACT Math?") === "45 questions in 50 minutes" && def("How many questions and minutes is ACT Reading?") === "36 questions in 40 minutes" && /^40 questions in 40 minutes/.test(def("How many questions and minutes is ACT Science?")) && /^The average of the English, Math and Reading scores/.test(def("What is the ACT composite score?")) && /^1 to 36/.test(def("What is the score range of the ACT?")), "the ACT facts: 50 in 35, 45 in 50, 36 in 40, Science 40 in 40 and optional, composite from English, Math and Reading");
  ok(def("Test math: What is the formula for the area of a circle?") === "A = πr²" && /a² \+ b² = c²/.test(def("Test math: What does the Pythagorean theorem say?")) && def("Test math: What are the sides of a 45-45-90 triangle?") === "x, x and x√2" && /^x, x√3 and 2x/.test(def("Test math: What are the sides of a 30-60-90 triangle?")) && /x = \(−b ± √\(b² − 4ac\)\) ÷ \(2a\)/.test(def("Test math: What formula solves any quadratic equation?")) && def("Test math: What is the formula for the volume of a cylinder?") === "V = πr²h" && /^d = √\(\(x₂ − x₁\)² \+ \(y₂ − y₁\)²\)$/.test(def("Test math: What is the formula for the distance between two points?")), "the formulas to know cold are there, and they are right");
  const cr = u.course;
  ok(cr && cr.key === "test_practice" && cr.name === "Test practice" && cr.subject === "life" && J(cr.usual) === J(["10", "11"]) && J(cr.after) === J(["algebra1"]) && cr.stage === 1 && /PSAT, SAT and ACT/.test(cr.what) && Array.isArray(cr.needs) && cr.needs.length >= 2 && cr.needs.every((n) => /^[a-z]+\/[a-z]+\/[A-Za-z]+$/.test(n)), "its course record: usual in 10th and 11th grade, usually after Algebra 1, starts at stage 1, and what the catch-up check asks", cr);
  ok(cr.needs.every((n) => HTML.indexOf('"' + n + '"') >= 0), "the catch-up steps it names are real placement steps");
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, questions in the notebook");
  ok(/to go beside whatever test book or practice tests you use/.test(u.desc) && /none is copied from a real test/.test(u.desc) && !/credit/i.test(u.desc + cr.what), "the unit's own words say it goes beside their own test book, that nothing is copied from a real test, and never the word credit");

  console.log("\n3. every front is the class's own");
  const taken = cards.filter((c) => every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no front of the class is the name of any other unit's card (a back is kept by the card's name)", taken.map((c) => c.name));
  ok(!every.some((x) => x.unit !== ID && x.deck === DECK), "no other unit has a deck of this name");
  const reg = w.ev("HS_CLASS_REG");
  ok(reg.ids.indexOf(ID) >= 0 && reg.ids.filter((x) => x === ID).length === 1 && reg.decks[DECK] === 1 && !reg.twins.some((r) => r[0][0] === DECK || r[1][0] === DECK), "the class tells the shared lists its unit and its deck, and has no twins");
  ok((code.match(/HS_CLASS_REG/g) || []).length === 5 && /var HS_CLASS_REG=\(typeof HS_CLASS_REG==="object"&&HS_CLASS_REG\)\|\|\{ids:\[\],decks:\{\},twins:\[\]\};/.test(code), "it joins the lists with the line every class block has, and edits no shared line");

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === "test_practice");
    ok(c && c.name === "Test practice" && c.subject === "life" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "Test practice is on the class list by its own record, under Life skills", c && c.parts.map((p) => p.id));
    ok(c.after.every((k) => all.some((y) => y.key === k)), "its \"usually after\" class is on the list");
    const G = w.G; h.hscOpen("ten"); const s0 = G.content.innerHTML;
    ok(/Test practice<\/span>/.test(s0) && /usual in 10th grade/.test(s0) && /Usually taken after Algebra 1\. You can still start it now\./.test(s0) && /practice in the style of the PSAT, SAT and ACT/.test(s0), "the sheet shows it with its plain words, usual in 10th grade, and a note that never blocks", s0.slice(s0.indexOf("Test practice") - 200, s0.indexOf("Test practice") + 600));
    h.hscTick("test_practice"); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.ten || [];
    ok(us && us.enrolled.ten === true && us.kidStage.ten.stage === 1 && G.tx.some((t) => t[0] === "unitStudies/" + ID && t[1] === "created"), "a tick and Save adds the unit (create-only) and puts the teen on stage 1");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c2) => c2.stage === 1 && c2.name === it.prompt && c2.def === it.answer)), "the first two stage 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/ten_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/ten/courses/test_practice"), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("ten", h.hscAll().find((x) => x.key === "test_practice").parts[0]) === "in", "and a second Save would not start it again");
    h.hscOpen("nine"); ok(/Test practice<\/span>/.test(G.content.innerHTML), "a 9th grader can pick it too: any class in any year"); }

  console.log("\n5. the lists a class joins without a row of its own");
  { const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")(reg), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")(reg);
    ok(/high school class/.test(r1["test practice class"] || "") && /high school class/.test(r2["test practice class"] || ""), "Set up school does not start it by a grade, and the placement checks leave it to the class list", [r1["test practice class"], r2["test practice class"]]); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "language" : u.family === "language", "Units tab: it files under the Language family");
  ok(w.gruGrade("ten") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");
  ok(/hstp[A-Z]|HSTP_/.test(code) && !/\btp[A-Z]\w*\(|TESTPREP|tp-row|nbLadder|conv_bank|NB_WB_KIDS/.test(code + ncode), "the 📝 Test prep switch, the skill ladders and the children's own test banks are not named or called here");

  console.log("\n6. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// HSTPDATA_START", "// HSTPDATA_END"), D2 = dataOf(NBSRC, "// HSTPDATA_START", "// HSTPDATA_END");
  ok(D1.length > 12000 && D1 === D2 && once(HTML, "// HSTPDATA_START") && once(NBSRC, "// HSTPDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf(NA) > NBSRC.indexOf("  // NB_ALGEBRA1_END\n") && NBSRC.indexOf(NA) < NBSRC.indexOf("  // NB_STORYWORDS_START") && /2026-12-29/.test(nblk) && /"Yes, build all 17"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_TESTPRAC block, with the classes' pages, dated, with her words");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk), "it writes nothing");
  const P = new Function("lbPage", "lbEsc", "lbT", "WPD_EMOJI", nblk + "\n return { hstnBox, hstnWeek, hstnStage, hstnLbGuide, hstnLbPage, hstnMath, HSTN_VARS, HSTN_BANK, HSTN_READ, HSTN_HOW, HSTP_STAGES, HS_CLASS_PAGES, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {});
  ok(cards.every((c) => P.hstnStage(DECK, c.name) === c.stage) && P.hstnStage(DECK, "What is the capital of France?") === 0 && P.hstnStage("Vocabulary", cards[0].name) === 0, "hstnStage reads every card's stage, and only on the class's own deck");
  const it = (k, st) => cards.filter((c) => st ? c.stage === k : c.stage < k).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  ok(P.hstnWeek({ masteryItems: [] }, "week3") === null && P.hstnWeek({}, "week3") === null && P.hstnWeek({ masteryItems: [{ subject: "Algebra 1", prompt: "What is a variable?", status: "active" }, { subject: "Vocabulary", prompt: cards[0].name, status: "active" }] }, "week3") === null, "no card of the class → no page");
  ok(P.hstnWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true; const why = [];
    for (let k = 1; k <= 10; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.hstnWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || wk.boxes[0].v === wk.boxes[1].v || (k === 1 ? wk.boxes.length !== 2 : (wk.boxes.length !== 3 || st[2] >= k))) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every stage and week: both kinds of box from the newest stage, then one looking back, never a stage ahead of the drill", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 27; wn++) P.hstnWeek({ masteryItems: held(10) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 9, "the looking-back box takes every earlier stage in its turn", Object.keys(seen)); }
  { const a = P.hstnWeek({ masteryItems: held(7) }, "week5"), b = P.hstnWeek({ masteryItems: held(7) }, "week5"), c = P.hstnWeek({ masteryItems: held(7) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.rows)) !== J(c.boxes.map((x) => x.rows)), "the same week prints the same page; the next week has new questions"); }
  { const wk = P.hstnWeek({ masteryItems: held(6) }, "week21"), page = P.hstnLbPage({ name: "Sam", grade: "10th Grade", wn: 21, weekDates: "" }, wk), g = P.hstnLbGuide(wk);
    ok(/^<div class="page">Test practice — Week 21\|Test practice\|/.test(page) && (page.match(/class="hstn-box" data-hstn="testprac\.s\d+\.[ab]"/g) || []).length === wk.boxes.length, "the page is titled Test practice and each box carries its concept");
    ok(!/\((the|a|x =|\d)[^)]*\)\s*<\/span>/.test(page) && wk.boxes.every((b) => b.rows.every((r) => page.indexOf(r) < 0 && page.indexOf(r.replace(/^\d+\. [A-D]: /, "").replace(/^.*\((.*)\)$/, "$1")) < 0)), "the page never shows which choice is right, and never the reason");
    const gAns = []; wk.boxes.forEach((b, i) => b.rows.forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "🎯" && /^Test practice — /.test(g[0][1]) && /Every question was written for this class/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === "") && gAns.length === 12, "the parent guide has every answer on a line of its own, box by box, each with its reason");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span|b|table|tr|td)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide"); }
  ok(!/PT_EVERY|PT_BAND|PT_REF/.test(nblk) && P.WPD_EMOJI["Test practice"] === "🎯" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === "Test practice" && (ncode.match(/HS_CLASS_PAGES/g) || []).length === 4, "the class tells the notebook its page with the line every class block has, and leaves pages a day to the high school notebook");

  console.log("\n7. every answer on the parent guide is right");
  { let n = 0, probs = 0, mcs = 0; const bad = [], kinds = {};
    for (let s = 1; s <= 10; s++) P.HSTN_VARS[s].forEach((v) => { for (let seed = 1; seed <= 2500; seed += 53) { const bx = P.hstnBox(s, v, seed * 97 + s), r = checkBox(bx, P.HSTN_BANK, P.HSTN_READ); n++; probs += bx.rows.length; printed(bx).forEach((q) => { if (q.order.length) mcs++; if (solve(q.stem)) kinds[q.stem.replace(/−?\d+/g, "#").slice(0, 40)] = 1; }); if (r) bad.push(r); } });
    ok(n === 20 * 48 && bad.length === 0, n + " boxes, " + probs + " questions (" + mcs + " multiple choice): every answer checked here and found right", bad.slice(0, 6));
    ok(Object.keys(kinds).length >= 24, "24 kinds of math question, each worked out again from its own words", Object.keys(kinds).length);
    ok(Object.keys(P.HSTN_VARS).length === 10 && Object.keys(P.HSTN_VARS).every((k) => P.HSTN_VARS[k].length === 2), "every stage has two kinds of box"); }
  { // every math family and kind, many seeds: the question is one this file can work out, and its four choices differ
    let n = 0; const bad = [];
    ["6a", "6b", "7a", "7b", "8a", "8b"].forEach((f) => { for (let t = 0; t < 4; t++) for (let seed = 1; seed <= 600; seed++) { const g = P.hstnMath(f, t, seed), fmt = g.fmt || String, s = solve(g.stem), r = fmt(g.right), ws = g.wrongs.map(fmt); n++;
      if (!s || ws.length !== 3 || new Set(ws.concat([r])).size !== 4 || (typeof s === "string" ? s !== r : (!s.eq(r) || ws.some((x) => s.eq(x))))) bad.push([f, t, seed, g.stem, r, s && typeof s === "string" ? s : "", ws]); } });
    ok(n === 14400 && bad.length === 0, n + " math questions made: each right answer is right, and no wrong choice is also right", bad.slice(0, 3)); }
  { // the checker itself must catch a wrong answer
    const bx = P.hstnBox(6, "a", 77 * 97 + 6), flip = (r) => r.replace(/^(\d+)\. ([A-D])/, (m, a, l) => a + ". " + (l === "A" ? "B" : "A"));
    const wrong = Object.assign({}, bx, { rows: bx.rows.map((r, i) => i === 1 ? flip(r) : r) });
    const b1 = P.hstnBox(1, "b", 78), wrong1 = Object.assign({}, b1, { rows: b1.rows.map((r, i) => i === 1 ? r.replace(/^2\. (\d+)/, (m, v) => "2. " + (+v + 1)) : r) });
    const b9 = P.hstnBox(9, "a", 79), wrong9 = Object.assign({}, b9, { rows: b9.rows.map((r, i) => i === 2 ? r.replace(/^3\. (\d+)/, (m, v) => "3. " + (+v + 2)) : r) });
    const b2 = P.hstnBox(2, "a", 80), wrong2 = Object.assign({}, b2, { rows: b2.rows.map((r, i) => i === 0 ? flip(r) : r) });
    ok(checkBox(bx, P.HSTN_BANK, P.HSTN_READ) === "" && checkBox(wrong, P.HSTN_BANK, P.HSTN_READ) !== "" && checkBox(b1, P.HSTN_BANK, P.HSTN_READ) === "" && checkBox(wrong1, P.HSTN_BANK, P.HSTN_READ) !== "" && checkBox(b9, P.HSTN_BANK, P.HSTN_READ) === "" && checkBox(wrong9, P.HSTN_BANK, P.HSTN_READ) !== "" && checkBox(wrong2, P.HSTN_BANK, P.HSTN_READ) !== "", "(a wrong answer is caught: the check has teeth)"); }
  { // the written bank: 72 wording questions and 12 passages with 24 questions, each a full row, none twice
    const B = P.HSTN_BANK, RD = P.HSTN_READ, rows = [].concat(...Object.keys(B).map((k) => B[k])), qs = [].concat(...Object.keys(RD).map((k) => [].concat(...RD[k].map((p) => [p[1], p[2]]))));
    ok(J(Object.keys(B)) === J(["2.a", "2.b", "3.a", "3.b", "4.a", "4.b"]) && Object.keys(B).every((k) => B[k].length === 12) && rows.length === 72 && rows.every((r) => r.length === 6 && new Set(r.slice(1, 5)).size === 4 && r.every((x) => typeof x === "string" && x.length > 0 && !/[<>&]/.test(x)) && /_____/.test(r[0]) && r[0].split("_____").length === 2) && new Set(rows.map((r) => r[0])).size === 72, "72 wording questions: each a sentence with one blank, four different choices and a reason");
    ok(J(Object.keys(RD)) === J(["5.a", "5.b"]) && RD["5.a"].length === 6 && RD["5.b"].length === 6 && qs.length === 24 && qs.every((r) => r.length === 6 && new Set(r.slice(1, 5)).size === 4 && r.every((x) => typeof x === "string" && x.length > 0 && !/[<>&]/.test(x))) && RD["5.a"].every((p) => p[0].split(" ").length >= 60 && p[0].split(" ").length <= 110) && RD["5.b"].every((p) => p[0].split(" ").length >= 20 && p[0].split(" ").length <= 60), "12 passages with 24 questions: four different choices and a reason each");
    const seen = {}; for (let wn = 1; wn <= 40; wn++) for (let s = 2; s <= 5; s++) ["a", "b"].forEach((v) => printed(P.hstnBox(s, v, wn * 97 + s)).forEach((q) => { seen[q.stem] = 1; }));
    ok(rows.every((r) => seen[r[0]]) && qs.every((r) => seen[r[0]]), "over the weeks every written question has its turn", rows.concat(qs).filter((r) => !seen[r[0]]).map((r) => r[0]).slice(0, 4));
    const first = (k, wn) => printed(P.hstnBox(+k[0], k[2], wn * 97 + +k[0])).map((q) => q.stem);
    ok(Object.keys(B).every((k) => new Set([].concat(first(k, 1), first(k, 2), first(k, 3))).size === 12), "a wording box does not repeat a question for three weeks");
    // the letter moves: no letter is the right one much more often than another
    const tally = { A: 0, B: 0, C: 0, D: 0 }; for (let wn = 1; wn <= 60; wn++) for (let s = 2; s <= 8; s++) ["a", "b"].forEach((v) => P.hstnBox(s, v, wn * 97 + s).rows.forEach((r) => { const m = /^\d+\. ([A-D]): /.exec(r); if (m) tally[m[1]]++; }));
    const tot = tally.A + tally.B + tally.C + tally.D; ok(Object.keys(tally).every((l) => tally[l] > tot * 0.18 && tally[l] < tot * 0.32), "the right answer is A, B, C and D about equally often", tally); }

  console.log("\n8. how-to lines, and the door for a missed problem");
  { const HOW = P.HSTN_HOW, lines = [].concat(...Object.keys(HOW).map((k) => HOW[k]));
    ok(Object.keys(HOW).length === 20 && lines.every((l) => l.length > 30 && l.length < 190 && !/</.test(l) && /[.]$/.test(l)) && Object.keys(HOW).every((k) => { const m = /^(\d+)\.([ab])$/.exec(k); return m && P.HSTN_VARS[+m[1]].indexOf(m[2]) >= 0; }), lines.length + " short how-to lines, one or two for each of the 20 kinds of box: test strategy is taught on the page, never on a card");
    const seen = {}; for (let k = 1; k <= 10; k++) for (let wn = 1; wn <= 40; wn++) { const wk = P.hstnWeek({ masteryItems: held(k) }, "week" + wn), page = P.hstnLbPage({ name: "Sam", grade: "10th Grade", wn, weekDates: "" }, wk); wk.boxes.forEach((b) => { seen[b.how] = 1; if (!b.how || page.indexOf('class="hstn-how"') < 0 || page.indexOf(b.how) < 0 || HOW[b.stage + "." + b.v].indexOf(b.how) < 0) seen.BAD = 1; }); }
    ok(!seen.BAD && lines.every((l) => seen[l]), "every box prints a how-to line under its title, and over the weeks every line has its turn", lines.filter((l) => !seen[l])); }
  ok(typeof P.hstnBox(7, "a", 12345).concept === "string" && J(P.hstnBox(7, "a", 5)) === J(P.hstnBox(7, "a", 5)) && J(P.hstnBox(7, "a", 5).rows) !== J(P.hstnBox(7, "a", 6).rows) && !/masteryItems\.push|\.status\s*=[^=]/.test(ncode), "the door for a missed problem: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n9. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/TESTPRAC|hstp[A-Z]|HSTP_/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && FX.hsClass === true && /^2027-01-03[b-z]$/.test(FX.controlChain), "test_practice_out takes the class out of index.html, and says it is a high school class");
  ok(OLDNB.length < NBSRC.length && !/hstn[A-Z]|HSTN_|HSTP_|TESTPRAC/.test(OLDNB) && FX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("TESTPRAC") < 0, "the control chain takes it out too");
  ok(HTML.length - OLDHTML.length === blk.length && NBSRC.length - OLDNB.length === nblk.length, "the class is its two blocks and nothing else: no shared line of either file is changed");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = [{ subject: "Algebra 1", prompt: "What is a variable?", answer: "", status: "active" }, { subject: "Vocabulary", prompt: "dry", answer: "", status: "active" }];
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf("Test practice") < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before (their own test pages and daily boxes are untouched)", kids);
    const o = N1.generate("zed", ctx("lib78", held(6), "10th Grade")), nm = names(o);
    ok(nm.filter((n) => n === "Test practice").length === 1 && nm.indexOf("Test practice") < nm.indexOf("End of week") && /data-nb-day="week" data-nb-name="Test practice"/.test(o.student), "a teen with the class gets one Test practice page, tagged for the week, before End of week", nm);
    ok(/Test practice — questions in the style of the PSAT, the SAT and the ACT/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length === 12, "the parent guide carries its twelve answers, one to a line");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(6), "10th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days["Test practice"] || "") && t.pageTurns.waiting.indexOf("Test practice") < 0, "with pages a day on, the class page gets a school day", t.pageTurns && t.pageTurns.days); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

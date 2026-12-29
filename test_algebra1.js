// 🧮 ALGEBRA1 — Algebra 1, the first high school CLASS and the pattern the other classes are copied from (Adrienne 2026-12-28:
// "go on highschool"; her rule the same night, passed on by the project's main chat: the drills hold what is memorized, and
// concepts and problems are practiced in the notebook, with room left for a missed notebook problem to come back as a new
// one of the same concept; her rule 2026-12-18: everything on a notebook page comes from a unit that is on for the child;
// her standing rule 2026-12-24: a new unit joins every place that builds from the unit list). Made-up kids only.
// Run: node test_algebra1.js
//   1. index.html: one ALGEBRA1 block, dated, with her words; it writes nothing
//   2. the class is its own unit: 11 stages, one flip deck, 159 cards that are facts, definitions and formulas only
//   3. earlier work counts: 46 twins, each word for word its home unit's card, on the same-cards table; no other name is taken
//   4. the class picker: the class joins by its own record, the stand-in row is gone, a tick starts stage 1
//   5. a teen who already learned the twins is not given them twice
//   6. the drill's answer-card line, and the lists a class joins without a row of its own
//   7. the notebook: the card list is the same text in both files; the page prints only from the class's own cards
//   8. every problem's answer on the parent guide is right (worked out again here, 11 stages × every kind × 25 weeks)
//  10. her yes 2026-12-29: the 38 how-to questions are off the deck and taught on the page; one answer to a line
//   9. the fixture, and nothing changes for a child without the class (the Howe children's own notebooks print the same)
"use strict";
const fs = require("fs"), path = require("path");
const FX = require("./test_fixtures/algebra1_out.js");
const HTML = FX.later(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), "out");   // 🎓 the tree with every later class taken out: this test is about Algebra 1 alone
const NBSRC = FX.later(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), "nb");
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// ALGEBRA1_START", B = "// ALGEBRA1_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
const NA = "  // NB_ALGEBRA1_START", NB = "  // NB_ALGEBRA1_END\n", nblk = NBSRC.slice(NBSRC.indexOf(NA), NBSRC.indexOf(NB) + NB.length);
const ID = "algebra1_class", DECK = "Algebra 1";
// her yes 2026-12-29 ("Yes, move those 38"): these how-to and thinking questions are not drill cards; the notebook page teaches them
const MOVED = ["Can you add 3x and 4 into one term?", "How do you put like terms together?", "What happens to the signs inside when the number in front is negative?", "What does it mean to multiply out parentheses?", "What does a minus sign in front of parentheses do?", "How do you find the slope from two points?", "How do you find the x-intercept from an equation?", "How do you find the y-intercept from an equation?", "Two lines have the same m and different b: what is true of them?", "How can you tell from a graph that it is a function?", "How do you check a solution?", "What is a good first step when an equation has fractions in it?", "You solve an equation and end with 3 = 3: how many solutions?", "You solve an equation and end with 0 = 5: how many solutions?", "How do you solve a formula for one of its letters?", "Does the sign flip when you add or subtract a negative number on both sides?", "How many solutions does |x| = −3 have?", "Two lines are parallel: how many solutions does the system have?", "Two equations make the very same line: how many solutions?", "Two lines have different slopes: how many solutions does the system have?", "When is substitution the easier method?", "When is elimination the easier method?", "In elimination, what do you do when no letter drops out?", "How do you know which side of a boundary line to shade?", "How do you add polynomials?", "How do you subtract a polynomial?", "Is (a + b)² the same as a² + b²?", "What is the first thing to look for when you factor?", "How do you check a factoring?", "In x² + bx + c, c is positive: what is true of the two numbers?", "In x² + bx + c, c is negative: what is true of the two numbers?", "Is √(a + b) the same as √a + √b?", "How do you simplify a square root?", "How is linear growth different from exponential growth?", "Which wins in the long run: growth along a straight line or exponential growth?", "In a table, how can you tell that growth is exponential?", "How do you find the common difference?", "How do you find the common ratio?"];
// the 5th–6th test's boot (its helper, read from its file so the two never drift), with the class list's block run after the units
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_algebra1: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { ev: (s) => eval(s), hsc: (typeof hscAll===\"function\") ? { hscAll, hscOf, hscOpen, hscTick, hscSave, hscPartState, st: () => _hsc } : null, STARTER_UNITS,");
const SETW = 'set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },';
if (!once(bootSrc, SETW)) throw new Error("test_algebra1: the 5th–6th boot's stand-in database changed shape");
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

// ── this test's own arithmetic: a line of algebra as the page prints it, turned into JavaScript and worked out ──
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUBS = "₀₁₂₃₄₅₆₇₈₉";
function js(expr) {
  let s = String(expr).replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)⁄([₀₁₂₃₄₅₆₇₈₉]+)/g, (m, a, b) => "(" + a.split("").map((c) => SUPS.indexOf(c)).join("") + "/" + b.split("").map((c) => SUBS.indexOf(c)).join("") + ")");
  s = s.replace(/,(?=\d{3})/g, "").replace(/\s+/g, "").replace(/½/g, "(1/2)").replace(/π/g, "P").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  s = s.replace(/√(\d+)/g, "Math.sqrt($1)").replace(/\|([^|]+)\|/g, "Math.abs($1)");
  s = s.replace(/ⁿ⁻¹/g, "**(n-1)").replace(/ˣ/g, "**x").replace(/²/g, "**2").replace(/³/g, "**3");
  s = s.replace(/Math\.(sqrt|abs)/g, (m, f) => "M" + (f === "sqrt" ? "Q" : "B"));
  for (let i = 0; i < 4; i++) s = s.replace(/([0-9a-zA-Z)])(?=[a-zA-Z(])/g, (m, c, at, all) => (/[MQB]/.test(c) && /M[QB]?$/.test(all.slice(0, at + 1)) && all[at + 1] !== undefined && /[QB(]/.test(all[at + 1])) ? c : c + "*");
  s = s.replace(/M\*?Q\*?\(/g, "Math.sqrt(").replace(/M\*?B\*?\(/g, "Math.abs(").replace(/-(\d+(?:\.\d+)?|[a-zA-Z])\*\*/g, "-1*$1**");
  return s;
}
function ev(expr, env) { env = Object.assign({ P: Math.PI }, env || {}); const ks = Object.keys(env); try { return new Function(...ks, "return (" + js(expr) + ");")(...ks.map((k) => env[k])); } catch (e) { return NaN; } }
const near = (a, b) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
const num = (s) => ev(String(s).trim(), {});
const letterOf = (s) => (String(s).replace(/Math\.\w+/g, "").match(/[a-z]/) || ["x"])[0];
const same = (l, r, L) => [-2.5, 0.75, 3, 7].every((v) => { const e = {}; e[L] = v; return near(ev(l, e), ev(r, e)); });
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
// one box's answers checked against its own problems → "" when every one is right, else what was wrong
function checkBox(bx) {
  const parts = bx.ans.split(" · "), html = bx.cells.join("\n"), id = bx.concept.replace("algebra1.", ""), bad = [];
  const want = { "s1.a": 6, "s1.b": 4, "s2.a": 3, "s2.b": 2, "s2.c": 4, "s3.a": 2, "s3.b": 2, "s4.a": 4, "s4.b": 3, "s4.c": 4, "s5.a": 2, "s5.b": 2, "s6.a": 4, "s6.b": 4, "s7.a": 4, "s7.b": 4, "s8.a": 3, "s8.b": 2, "s8.c": 1, "s9.a": 6, "s9.b": 4, "s10.a": 2, "s10.b": 2, "s11.a": 4, "s11.b": 3 }[id];
  if (parts.length !== want) return id + ": " + parts.length + " answers, wanted " + want;
  parts.forEach((p, pi) => { let good = false;
    try {
      const front = p.split(/: | = |, …/)[0];
      if (!(id === "s5.b" || id === "s10.b" || (id === "s3.b" && pi === 0)) && text(html).replace(/\s/g, "").indexOf(front.replace(/\s/g, "").slice(0, 12)) < 0) { bad.push(id + " #" + pi + " is not the problem on the page: " + p); return; }
      if (/^s(1|6)\.|^s7\./.test(id)) { const k = p.lastIndexOf(" = "), l = p.slice(0, k), r = p.slice(k + 3), L = letterOf(l); good = same(l, r, L) && l.replace(/\s/g, "") !== r.replace(/\s/g, "");
        if (good && /^s7\./.test(id)) good = /\(/.test(r) && !/\(/.test(l);   // factored on the right, multiplied out on the left
        if (good && !/^s7\./.test(id)) good = !/\(/.test(r); }
      else if (id === "s2.a") { const m = /^\((.+?), (.+?)\) and \((.+?), (.+?)\): slope (.+?), y = (.+)$/.exec(p), x1 = num(m[1]), y1 = num(m[2]), x2 = num(m[3]), y2 = num(m[4]);
        good = near(num(m[5]), (y2 - y1) / (x2 - x1)) && near(ev(m[6], { x: x1 }), y1) && near(ev(m[6], { x: x2 }), y2) && x1 !== x2; }
      else if (id === "s2.b") { const m = /^(.+?) = (.+?): x-intercept \((.+?), 0\), y-intercept \(0, (.+?)\)$/.exec(p), xi = num(m[3]), yi = num(m[4]);
        good = near(ev(m[1], { x: xi, y: 0 }), num(m[2])) && near(ev(m[1], { x: 0, y: yi }), num(m[2])) && xi !== 0 && yi !== 0 && Math.abs(xi) <= 5 && Math.abs(yi) <= 5; }
      else if (id === "s2.c") { const m = /^y = (.+?): parallel (.+?), perpendicular (.+)$/.exec(p), sl = ev(m[1], { x: 1 }) - ev(m[1], { x: 0 });
        good = near(num(m[2]), sl) && near(num(m[2]) * num(m[3]), -1); }
      else if (id === "s3.a") { const m = /^([fg])\(x\) = (.+): (.+)$/.exec(p), vals = m[3].split(", ").map(num), ins = []; text(bx.cells[pi]).replace(new RegExp(m[1] + "\\((−?\\d+)\\) =", "g"), (q, v) => { ins.push(num(v)); return q; });
        good = ins.length === 3 && vals.length === 3 && ins.every((x, i) => near(ev(m[2], { x }), vals[i])); }
      else if (id === "s3.b" && pi === 0) { const m = /^domain \{(.*)\}, range \{(.*)\}$/.exec(p), tds = []; bx.cells[0].replace(/<td[^>]*>([^<]*)<\/td>/g, (q, v) => { tds.push(v); return q; });
        const xs = tds.slice(1, 5).map(num), ys = tds.slice(6, 10).map(num), dom = m[1].split(", ").map(num), ran = m[2].split(", ").map(num), uniq = Array.from(new Set(ys)).sort((a, b) => a - b);
        good = tds.length === 10 && J(dom) === J(xs) && J(ran) === J(uniq) && new Set(xs).size === 4; }
      else if (id === "s3.b") { const m = /^f\(x\) = (.+) from x = (.+) to x = (.+): (.+)$/.exec(p), a = num(m[2]), b = num(m[3]); good = b > a && near((ev(m[1], { x: b }) - ev(m[1], { x: a })) / (b - a), num(m[4])); }
      else if (id === "s4.a") { const m = /^(.+) = (.+): ([a-z]) = (.+)$/.exec(p), e = {}; e[m[3]] = num(m[4]); good = near(ev(m[1], e), ev(m[2], e)) && !same(m[1], m[2], m[3]); }
      else if (id === "s4.b") { const m = /^(.+) (>|≤|≥) (.+): x (>|≤|≥|is less than) (.+) \((open|filled) circle at (.+), arrow to the (right|left)(; the sign flips)?\)$/.exec(p), rhs = num(m[3]), edge = num(m[5]);
        const t0 = (x) => { const l = ev(m[1], { x }); return m[2] === ">" ? l > rhs + 1e-9 : m[2] === "≤" ? l <= rhs + 1e-9 : l >= rhs - 1e-9; };
        const t1 = (x) => m[4] === ">" ? x > edge + 1e-9 : m[4] === "is less than" ? x < edge - 1e-9 : m[4] === "≤" ? x <= edge + 1e-9 : x >= edge - 1e-9;
        good = true; for (let x = -12; x <= 12; x += 0.5) if (t0(x) !== t1(x)) good = false;
        const strict = m[4] === ">" || m[4] === "is less than", right = m[4] === ">" || m[4] === "≥", neg = ev(m[1], { x: 1 }) - ev(m[1], { x: 0 }) < 0;
        good = good && (m[6] === "open") === strict && (m[8] === "right") === right && num(m[7]) === edge && !!m[9] === neg && Math.abs(edge) <= 6; }
      else if (id === "s4.c") { const m = /^(.+) = (.+) for ([a-zA-Z]): ([a-zA-Z]) = (.+)$/.exec(p), env = {}, letters = Array.from(new Set((m[1] + m[2]).replace(/π|½/g, "").match(/[a-zA-Z]/g)));
        letters.forEach((c, i) => { env[c] = 2 + i * 1.37; });
        const lone = /^[a-zA-Z]$/.test(m[1]) ? m[1] : /^[a-zA-Z]$/.test(m[2]) ? m[2] : null, other = lone === m[1] ? m[2] : m[1]; env[lone] = ev(other, env);
        good = !!lone && m[3] === m[4] && m[3] !== lone && near(ev(m[5], env), env[m[3]]) && m[5].indexOf(m[3]) < 0; }
      else if (id === "s5.a") { const m = /^(.+) = (.+) and (.+) = (.+): x = (.+), y = (.+)$/.exec(p), e = { x: num(m[5]), y: num(m[6]) }; good = near(ev(m[1], e), num(m[2])) && near(ev(m[3], e), num(m[4])) && !near((ev(m[1], { x: 1, y: 0 }) - ev(m[1], { x: 0, y: 0 })) * (ev(m[3], { x: 0, y: 1 }) - ev(m[3], { x: 0, y: 0 })), (ev(m[1], { x: 0, y: 1 }) - ev(m[1], { x: 0, y: 0 })) * (ev(m[3], { x: 1, y: 0 }) - ev(m[3], { x: 0, y: 0 }))); }
      else if (id === "s5.b") { const story = text(bx.cells[pi]); let m;
        if ((m = /^a \+ c = (\d+) and (\d+)a \+ (\d+)c = (\d+): (\d+) adult, (\d+) child$/.exec(p))) good = +m[5] + +m[6] === +m[1] && m[2] * m[5] + m[3] * m[6] === +m[4] && story.indexOf("cost " + m[2] + " dollars") > 0 && story.indexOf("cost " + m[3] + " dollars") > 0 && story.indexOf(m[1] + " tickets for " + m[4] + " dollars") > 0;
        else if ((m = /^x \+ y = (\d+) and x − y = (\d+): (\d+) and (\d+)$/.exec(p))) good = +m[3] + +m[4] === +m[1] && m[3] - m[4] === +m[2] && story.indexOf("add to " + m[1]) > 0 && story.indexOf("One is " + m[2] + " more") > 0;
        else if ((m = /^y = (\d+)x \+ (\d+) and y = (\d+)x \+ (\d+): (\d+) hours, (\d+) dollars$/.exec(p))) good = m[1] * m[5] + +m[2] === +m[6] && m[3] * m[5] + +m[4] === +m[6] && m[1] !== m[3] && story.indexOf(m[2] + " dollars plus " + m[1] + " dollars an hour") > 0 && story.indexOf(m[4] + " dollars plus " + m[3] + " dollars an hour") > 0; }
      else if (id === "s8.a") { const m = /^(.+) = 0: x = (.+) or x = (.+)$/.exec(p), r = num(m[2]), s = num(m[3]); good = r !== s && near(ev(m[1], { x: r }), 0) && near(ev(m[1], { x: s }), 0) && near(ev(m[1], { x: 0 }), r * s); }
      else if (id === "s8.b") { const m = /^(.+) = 0: discriminant (.+?), (two: x = (.+) or x = (.+)|one: x = (.+)|none)$/.exec(p), f = (x) => ev(m[1], { x }), c = f(0), a = (f(1) + f(-1)) / 2 - c, b = (f(1) - f(-1)) / 2, D = b * b - 4 * a * c;
        good = near(num(m[2]), D) && (m[4] ? D > 0 && near(f(num(m[4])), 0) && near(f(num(m[5])), 0) && num(m[4]) !== num(m[5]) : m[6] ? D === 0 && near(f(num(m[6])), 0) : D < 0); }
      else if (id === "s8.c") { const m = /^y = (.+): y is (.+); vertex \((.+), (.+)\); it opens (up|down)$/.exec(p), tds = []; html.replace(/<td[^>]*>([^<]*)<\/td>/g, (q, v) => { tds.push(v); return q; });
        const xs = tds.slice(1, 6).map(num), ys = m[2].split(", ").map(num), f = (x) => ev(m[1], { x }), h = num(m[3]), k = num(m[4]), up = f(h + 1) > f(h);
        good = xs.length === 5 && xs.every((x, i) => near(f(x), ys[i]) && Math.abs(x) <= 5 && Math.abs(ys[i]) <= 5) && near(f(h), k) && near(f(h - 1), f(h + 1)) && xs[2] === h && (m[5] === "up") === up && tds.slice(7).every((v) => v === ""); }
      else if (id === "s9.a") { const m = /^√(\d+) = (\d*)√(\d+)$/.exec(p), s = +(m[2] || 1), q = +m[3]; let free = true; for (let i = 2; i * i <= q; i++) if (q % (i * i) === 0) free = false; good = s * s * q === +m[1] && free && s > 1; }
      else if (id === "s9.b") { const k = p.lastIndexOf(": x = "), eq = p.slice(0, k).split(" = "), an = p.slice(k + 6), m = /^(?:(.+) )?±(\d*)√(\d+)$/.exec(an.replace(" ± ", " ±")), c = m[1] ? num(m[1]) : 0, r = +(m[2] || 1) * Math.sqrt(+m[3]);
        good = near(ev(eq[0], { x: c + r }), ev(eq[1], {})) && near(ev(eq[0], { x: c - r }), ev(eq[1], {})); }
      else if (id === "s10.a") { const m = /^y = (.+): y is (.+); (growth|decay)$/.exec(p), ys = m[2].split(", ").map(num), f = (x) => ev(m[1], { x }); good = ys.length === 5 && ys.every((y, x) => near(f(x), y) && Number.isInteger(y)) && (m[3] === "growth") === (f(1) > f(0)); }
      else if (id === "s10.b") { const story = text(bx.cells[pi]), m = /^y = (.+); after (\d+) (years|hours) ([\d,]+)( dollars)?$/.exec(p), f = (x) => ev(m[1], { x }), pct = /(grows|loses) (\d+) percent/.exec(story), fac = pct ? (pct[1] === "grows" ? 1 + pct[2] / 100 : 1 - pct[2] / 100) : (/doubles every hour/.test(story) ? 2 : NaN);
        good = near(f(+m[2]), num(m[4])) && near(f(1) / f(0), fac) && story.replace(/,/g, "").indexOf(String(Math.round(f(0)))) >= 0 && story.indexOf("fter " + m[2] + " " + m[3]) > 0; }
      else if (id === "s11.a") { const m = /^(.+), … (arithmetic, d|geometric, r) = (.+), next (.+) and (.+)$/.exec(p), ts = m[1].split(", ").map(num), st = num(m[3]), geo = /^geo/.test(m[2]), nx = (v) => geo ? v * st : v + st;
        good = ts.length === 4 && ts.every((v, i) => !i || near(v, nx(ts[i - 1]))) && near(num(m[4]), nx(ts[3])) && near(num(m[5]), nx(nx(ts[3]))) && (geo ? st !== 1 : st !== 0) && /^(?=.*\bd =)|\br =/.test(text(bx.cells[pi])) === true; }
      else if (id === "s11.b") { const m = /^(.+), … aₙ = (.+); a([₀-₉]+) = (.+)$/.exec(p), ts = m[1].split(", ").map(num), n = +m[3].split("").map((c) => SUBS.indexOf(c)).join(""), rule = m[2].replace(/\)\(/, ")*(");
        good = ts.every((v, i) => near(ev(rule, { n: i + 1 }), v)) && near(ev(rule, { n }), num(m[4])) && n >= 6; }
    } catch (e) { good = false; }
    if (!good) bad.push(id + " #" + pi + ": " + p); });
  return bad.join(" | ");
}

(async () => {
  console.log("\n1. the block");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// CIVECON_END\n") + "// CIVECON_END\n".length === HTML.indexOf(A), "one ALGEBRA1 block, right after the civics unit's");
  const words = blk.replace(/\n\/\/\s*/g, " ");
  ok(/2026-12-28/.test(blk) && /"go on highschool"/.test(words) && /Beside their courses/.test(words) && /So have that freedom/.test(words) && /2026-12-18/.test(blk) && /2026-12-24/.test(blk), "dated, with her words and her rules");
  ok(HTML.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|innerHTML|document\./i.test(code), "the block writes nothing and draws nothing");
  ok(!/_path\b|_starters\b/.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no other unit's id and no child's or family's name in its code");

  console.log("\n2. the class is its own unit");
  const w = boot(), u = w.STARTER_UNITS[ID](), cards = u.decks[0].cards, every = allCards(w);
  ok(u.id === ID && u.starter === ID && u.title === "Algebra 1" && u.family === "numbers" && u.nbInsert === false && !u.gradeStart && !u.flowAfter, "its own record: titled Algebra 1, in the numbers family, with no grade start and no unit path (a class is picked, never started by a grade)");
  ok(u.stages.length === 11 && J(u.stages.map((s) => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) && /^Catch-up: /.test(u.stages[0].label) && u.stages.every((s) => s.label && !/[<>]/.test(s.label)), "eleven stages in order, the first a catch-up", u.stages.map((s) => s.label));
  ok(J(u.stages.map((s) => s.label.replace(/^Catch-up: /, ""))) === J(["like terms and multiplying out", "Lines and slope", "Functions", "Equations and inequalities", "Two equations at once", "Polynomials", "Factoring", "Quadratics", "Square roots in answers", "Growth that multiplies", "Sequences"]), "the stages of the settled plan");
  ok(u.decks.length === 1 && u.decks[0].key === DECK && u.decks[0].mode === "flip" && u.decks[0].introCap === 2 && u.decks[0].groupBy === "family", "one flip deck of its own, two new cards at a time");
  ok(cards.length === 159 && new Set(cards.map((c) => c.name)).size === 159 && cards.every((c, i) => c.order === i + 1 && c.family && typeof c.def === "string" && c.def.length > 0), "159 cards, every front once, every one with a back");
  ok(u.stages.every((s) => { const n = cards.filter((c) => c.stage === s.n).length; return n >= 9 && n <= 26; }) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage), "9 to 26 cards a stage, in stage order", u.stages.map((s) => cards.filter((c) => c.stage === s.n).length));
  ok(cards.every((c) => !/[.\/#$\[\]<]/.test(c.name) && !/</.test(c.def) && c.name.length <= 100), "a front is a legal key (no . / # $ [ ]) and no card has a < sign", cards.filter((c) => /[.\/#$\[\]<]/.test(c.name) || /</.test(c.def)).map((c) => c.name));
  // facts, definitions and formulas only: a question to answer by heart, never a problem to work out
  const WORK = /^(Solve|Simplify|Multiply it out|Factor |Find |Write |Graph |Work out|Take out)/;
  ok(cards.every((c) => /\?$/.test(c.name) && !WORK.test(c.name)), "every front is a question, and none says solve, simplify, factor, find or write", cards.filter((c) => !/\?$/.test(c.name) || WORK.test(c.name)).map((c) => c.name));
  ok(cards.every((c) => !/\d{2,}/.test(c.name.replace(/[₀-₉⁰¹²³⁴-⁹]/g, "")) || /10|degree/.test(c.name)) && cards.filter((c) => /\d/.test(c.name)).length < 25, "few fronts carry any number at all (nothing to work out)", cards.filter((c) => /\d/.test(c.name)).length);
  ok(["What is the slope formula?", "What is the quadratic formula?", "What is point-slope form?", "What is the discriminant?", "What is the formula for the nth term of an arithmetic sequence?", "What is the zero product property?"].every((n) => cards.some((c) => c.name === n)), "the formulas a first algebra course asks by heart are there");
  ok(cards.find((c) => c.name === "What is the quadratic formula?").def === "x = (−b ± √(b² − 4ac)) ÷ (2a)" && cards.find((c) => c.name === "What is the slope formula?").def.indexOf("m = (y₂ − y₁) ÷ (x₂ − x₁)") === 0 && cards.find((c) => c.name === "What is (a + b)² multiplied out?").def === "a² + 2ab + b²" && cards.find((c) => c.name === "What is the formula for the nth term of a geometric sequence?").def === "aₙ = a₁ × rⁿ⁻¹", "…and they are right");
  const cr = u.course;
  ok(cr && cr.key === "algebra1" && cr.name === "Algebra 1" && cr.subject === "math" && J(cr.usual) === J(["9"]) && J(cr.after) === J(["algebra_ready"]) && cr.stage === 1 && cr.what.length > 20 && Array.isArray(cr.needs) && cr.needs.length >= 3 && cr.needs.every((n) => /^[a-z]+\/[a-z]+\/[A-Za-z]+$/.test(n)), "its course record: math, usual in 9th, usually after Getting ready for algebra, starts at stage 1, and what the catch-up check asks", cr);
  ok(w.ev("typeof STARTER_HOWTO") !== "undefined" && w.ev("STARTER_HOWTO")[DECK] && /by heart/.test(w.ev("STARTER_HOWTO")[DECK].main) && /notebook/.test(w.ev("STARTER_HOWTO")[DECK].main), "the deck's how-to says: by heart here, problems in the notebook");
  ok(/goes beside your own book or class/.test(u.desc) && /answers are on the parent guide/.test(u.desc), "the unit's own words say it goes beside their course");

  console.log("\n3. earlier work counts");
  const twins = w.ev("a1cTwins()"), FROM = w.ev("A1C_FROM");
  ok(twins.length === 46 && twins.every((r) => r.length === 2 && r[1][0] === DECK && r[0][1] === r[1][1] && Object.keys(FROM).some((k) => FROM[k] === r[0][0])), "46 twins, each [the earlier deck, front] and [this deck, the same front]");
  const wrong = twins.filter((r) => { const home = every.filter((c) => c.deck === r[0][0] && c.name === r[0][1] && c.unit !== ID), mine = cards.find((c) => c.name === r[1][1]); return home.length < 1 || !mine || home.some((h) => h.def !== mine.def); });
  ok(wrong.length === 0, "each twin is word for word a card of its home unit: the same front and the same back", wrong.map((r) => r[0]));
  ok(new Set(twins.map((r) => r[0][0])).size === 6, "from six earlier decks", Array.from(new Set(twins.map((r) => r[0][0]))));
  const TW = w.ev("SAME_TWINS"), key = w.ev("sameKey");
  ok(twins.every((r) => (TW[key(r[0][0], r[0][1])] || []).indexOf(key(DECK, r[1][1])) >= 0 && (TW[key(DECK, r[1][1])] || []).indexOf(key(r[0][0], r[0][1])) >= 0), "every twin is on the same-cards table, both ways");
  const twinName = {}; twins.forEach((r) => { twinName[r[1][1]] = 1; });
  const taken = cards.filter((c) => !twinName[c.name] && every.some((x) => x.unit !== ID && x.name === c.name));
  ok(taken.length === 0, "no other front of the class is the name of any other unit's card (a back is kept by the card's name)", taken.map((c) => c.name));
  ok(u.stages.every((s) => cards.some((c) => c.stage === s.n && !twinName[c.name])), "every stage has cards that are new here, so a teen who knows every twin still gets cards at each stage");
  const reg = w.ev("HS_CLASS_REG");
  ok(J(reg.ids) === J([ID]) && reg.decks[DECK] === 1 && reg.twins.length === 46, "the class tells the shared lists its unit, its deck and its twins");

  console.log("\n4. the class picker");
  { const h = w.hsc, all = h.hscAll(), c = all.find((x) => x.key === "algebra1");
    ok(c && c.name === "Algebra 1" && c.subject === "math" && c.parts.length === 1 && c.parts[0].id === ID && c.parts[0].stage === 1, "Algebra 1 is on the class list by its own record", c && c.parts.map((p) => p.id));
    ok(!all.some((x) => x.key === "algebra1_a") && !/algebra1_a|the first half/.test(hcode), "the stand-in row \"Algebra 1, the first half\" is gone");
    ok(all.every((x) => x.after.every((k) => all.some((y) => y.key === k))) && J(all.find((x) => x.key === "geometry_start").after) === J(["algebra1"]), "Geometry's \"usually after\" names the class");
    ok(all.filter((x) => x.subject === "math")[0].key === "algebra1" || all.filter((x) => x.subject === "math").some((x) => x.key === "algebra1"), "it sits with the math classes");
    const G = w.G; h.hscOpen("nine"); const s0 = G.content.innerHTML;
    ok(/Algebra 1<\/span>/.test(s0) && /usual in 9th grade/.test(s0) && /Usually taken after Getting ready for algebra\. You can still start it now\./.test(s0) && /lines, functions, equations, polynomials, factoring, quadratics, growth, sequences/.test(s0), "the sheet shows it with its plain words, usual in 9th grade, and a note that never blocks");
    h.hscTick("algebra1"); h.hscSave(); await tick(); await tick();
    const us = w.units()[ID], items = G.masteryData.nine || [];
    ok(us && us.enrolled.nine === true && us.kidStage.nine.stage === 1 && G.tx.length === 1 && G.tx[0][0] === "unitStudies/" + ID && G.tx[0][1] === "created", "a tick and Save adds the unit (create-only) and puts the teen on stage 1");
    ok(items.length === 2 && items.every((it) => it.subject === DECK && it.status === "introduction" && cards.some((c) => c.stage === 1 && c.name === it.prompt && c.def === it.answer)), "the first two stage 1 cards are in the teen's drills, backs and all", items.map((it) => it.prompt));
    ok(G.writes.every((x) => !/^(mastery|unitStudies|notebookSettings)$/.test(x[1]) && x[1] !== "mastery/nine_settings") && G.writes.some((x) => x[0] === "set" && x[1] === "notebookSettings/nine/courses/algebra1"), "targeted writes only", G.writes.map((x) => x[0] + " " + x[1]));
    ok(h.hscPartState("nine", h.hscAll().find((x) => x.key === "algebra1").parts[0]) === "in", "and a second Save would not start it again"); }

  console.log("\n5. a teen who already learned the twins");
  { // "ten" came up through the earlier units: every twin's home card is on the ladder
    const mast = { ten: twins.map((r, i) => ({ id: "t" + i, subject: r[0][0], prompt: r[0][1], status: "active", tier: "weekly" })) };
    const w2 = boot({ mastery: mast }), h = w2.hsc, G = w2.G, part = h.hscAll().find((x) => x.key === "algebra1").parts[0];
    ok(h.hscPartState("ten", part) === "open", "holding the earlier units' cards does not look like \"already taking this class\"");
    h.hscOpen("ten"); h.hscTick("algebra1"); h.hscSave(); await tick(); await tick();
    const items = G.masteryData.ten, mine = items.filter((it) => it.subject === DECK);
    ok(w2.units()[ID].kidStage.ten.stage === 1 && mine.length === 2 && mine.every((it) => !twinName[it.prompt]), "the class starts, and the two cards that come in are new ones: no twin is given twice", mine.map((it) => it.prompt));
    const bank = G.masteryData.ten_custom_items || [];
    ok(!bank.some((b) => b.cat === DECK && twinName[b.name]) && !items.some((it) => it.subject === DECK && twinName[it.prompt]), "no twin waits in the word bank either"); }

  console.log("\n6. the drill line and the shared lists");
  const lf = HTML.split("\n").find((l) => /^\s*const _learnFlip=/.test(l)) || "";
  ok(once(HTML, FX.PIECES[0]) && lf.indexOf(FX.PIECES[0] + '(cat==="Place Value"') > 0 && once(lf, FX.PIECES[1]), "the answer-card line: one clause for every class deck, in front of the Place Value clause, and its note");
  ok(FX.PIECES.slice(2).every((p) => once(HTML, p) && /\/\/ 🎓 HSCLASS: /.test(p) && /typeof HS_CLASS_REG==="object"&&HS_CLASS_REG/.test(p)), "three whole lines read the classes' list: same cards, the survey's no-start list, the placement checks' no-check list");
  ok((HTML.match(/HS_CLASS_REG/g) || []).length === (blk.match(/HS_CLASS_REG/g) || []).length + 12 && (HTML.match(/🎓 HSCLASS/g) || []).length === 4 + (blk.match(/🎓 HSCLASS/g) || []).length, "…and nothing else outside the block names the list", [(HTML.match(/HS_CLASS_REG/g) || []).length, (blk.match(/HS_CLASS_REG/g) || []).length]);
  { // the survey map and the placement guard, read from the tree
    const sv = HTML.slice(HTML.indexOf("const SVM_NOSTART={"), HTML.indexOf("function svmPlain(")), pl = HTML.slice(HTML.indexOf("const PLC_NOCHECK={"), HTML.indexOf("const PLC_PATHS="));
    const r1 = new Function("HS_CLASS_REG", sv + "; return SVM_NOSTART;")({ ids: [ID], decks: {}, twins: [] }), r2 = new Function("HS_CLASS_REG", pl + "; return PLC_NOCHECK;")({ ids: [ID], decks: {}, twins: [] });
    ok(/high school class/.test(r1["algebra1 class"] || "") && /high school class/.test(r2["algebra1 class"] || ""), "a class is on both lists by itself, with the reason: Mom ticks it on the class list; its check is the class list's own", [r1["algebra1 class"], r2["algebra1 class"]]);
    const r0 = new Function(sv.replace(/HS_CLASS_REG/g, "HS_NONE_HERE") + "; return SVM_NOSTART;")(); ok(Object.keys(r0).length === 3, "with no class in the tree the lists are as they were"); }
  ok(w.ev("typeof ufamPlace") === "function" ? (w.ev("ufamPlace")(null, ID) || {}).key === "numbers" : u.family === "numbers", "Units tab: it files under the numbers family (the survey's Math row)");
  ok(w.gruGrade("nine") === "" && !w.gruRows().some((r) => r.id === ID && r.at && Object.keys(r.at).length), "the 🌱 start button and the weekly feed never start it");

  console.log("\n7. the notebook page");
  const dataOf = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b) + b.length).split("\n").map((l) => l.replace(/^\s+/, "")).join("\n");
  const D1 = dataOf(HTML, "// A1CDATA_START", "// A1CDATA_END"), D2 = dataOf(NBSRC, "// A1CDATA_START", "// A1CDATA_END");
  ok(D1.length > 15000 && D1 === D2 && once(HTML, "// A1CDATA_START") && once(NBSRC, "// A1CDATA_START"), "the card list is the same text in index.html and notebooks.js");
  ok(once(NBSRC, NA) && once(NBSRC, NB) && NBSRC.indexOf("  // NB_LINEFUNC_END\n") + "  // NB_LINEFUNC_END\n".length === NBSRC.indexOf(NA) && /2026-12-28/.test(nblk) && /"go on highschool"/.test(nblk.replace(/\n\s*\/\/\s*/g, " ")), "one NB_ALGEBRA1 block, dated, with her words");
  ok(!/db\.ref|firebase|localStorage|\.set\(|\.update\(/.test(nblk) && !/Algebra Steps|Before Algebra|Slope and Lines|Solving Equations|Negative Numbers/.test(nblk), "it writes nothing and names no other unit's deck");
  const P = new Function("lbPage", "lbEsc", "lbT", "PT_EVERY", "WPD_EMOJI", nblk + "\n return { a1nBox, a1nWeek, a1nStage, a1nLbGuide, a1nLbPage, A1N_VARS, A1C_STAGES, HS_CLASS_PAGES, PT_EVERY, WPD_EMOJI };")(
    (title, sub, head, wk, dates, body) => '<div class="page">' + title + "|" + head + "|" + body + "</div>", (s) => String(s), () => ({ GM: "#0f766e", GL: "#cbd5e1" }), {}, {});
  ok(cards.every((c) => P.a1nStage(DECK, c.name) === c.stage) && P.a1nStage(DECK, "What is the capital of France?") === 0 && P.a1nStage("Vocabulary", cards[0].name) === 0, "a1nStage reads every card's stage, and only on the class's own deck");
  ok(twins.every((r) => P.a1nStage(r[0][0], r[0][1]) === 0), "the same words on an earlier unit's deck belong to that unit: they make no Algebra 1 page");
  const it = (k, st) => cards.filter((c) => st ? c.stage === k : c.stage < k).map((c) => ({ subject: DECK, prompt: c.name, answer: c.def, status: st ? "introduction" : "active" }));
  const held = (k) => it(k, 0).concat(it(k, 1).slice(0, 2));
  ok(P.a1nWeek({ masteryItems: [] }, "week3") === null && P.a1nWeek({}, "week3") === null && P.a1nWeek({ masteryItems: twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], status: "active" })) }, "week3") === null, "no card of the class → no page (an 8th grader with the earlier units' cards gets none)");
  ok(P.a1nWeek({ masteryItems: it(1, 1).slice(0, 2).map((x) => Object.assign({}, x, { status: "parked" })) }, "week3") === null, "parked cards do not count");
  { let good = true, why = [];
    for (let k = 1; k <= 11; k++) for (let wn = 1; wn <= 12; wn++) { const wk = P.a1nWeek({ masteryItems: held(k) }, "week" + wn), st = wk.boxes.map((b) => b.stage);
      if (wk.top !== k || st.some((s) => s > k) || st[0] !== k || st[1] !== k || wk.boxes[0].v === wk.boxes[1].v || wk.boxes.length < 2 || wk.boxes.length > 3 || (k > 1 && (wk.boxes.length !== 3 || st[2] >= k))) { good = false; why.push([k, wn, st]); } }
    ok(good, "at every stage and week: two different kinds of box from the newest stage, then one looking back, never a stage ahead of the drill", why.slice(0, 5)); }
  { const seen = {}; for (let wn = 1; wn <= 24; wn++) P.a1nWeek({ masteryItems: held(9) }, "week" + wn).boxes.slice(2).forEach((b) => { seen[b.stage] = 1; });
    ok(Object.keys(seen).length === 8, "the looking-back box takes every earlier stage in its turn", Object.keys(seen)); }
  { const a = P.a1nWeek({ masteryItems: held(7) }, "week5"), b = P.a1nWeek({ masteryItems: held(7) }, "week5"), c = P.a1nWeek({ masteryItems: held(7) }, "week6");
    ok(J(a) === J(b) && J(a.boxes.map((x) => x.ans)) !== J(c.boxes.map((x) => x.ans)), "the same week prints the same page; the next week has new problems"); }
  { const wk = P.a1nWeek({ masteryItems: held(8) }, "week21"), page = P.a1nLbPage({ name: "Sam", grade: "9th Grade", wn: 21, weekDates: "" }, wk), g = P.a1nLbGuide(wk);
    ok(/^<div class="page">Algebra 1 — Week 21\|Algebra 1\|/.test(page) && (page.match(/class="a1n-box" data-a1n="algebra1\.s\d+\.[abc]"/g) || []).length === wk.boxes.length, "the page is titled Algebra 1 and each box carries its concept");
    ok(wk.boxes.every((b) => page.indexOf(b.ans.split(" · ")[0].split(/: | = /).pop()) < 0 || b.ans.split(" · ")[0].split(/: | = /).pop().length < 3) && !/discriminant \d|x = −?\d+ or/.test(page), "the page never shows an answer");
    const gAns = []; wk.boxes.forEach((b, i) => b.ans.split(" · ").forEach((a) => gAns.push("<b>Box " + (i + 1) + "</b> · " + a)));
    ok(Array.isArray(g) && g[0][0] === "🧮" && /^Algebra 1 — /.test(g[0][1]) && /drill cards hold the words, rules and formulas/.test(g[0][1]) && J(g.slice(1).map((r) => r[1])) === J(gAns) && g.slice(1).every((r) => r[0] === ""), "the parent guide has every answer on a line of its own, box by box");
    ok(g.every((r) => !/<(?!\/?b>)/.test(r[1])) && wk.boxes.every((b) => !/<(?!\/?(div|span|svg|line|text|table|tr|td)\b)/.test(b.cells.join(""))), "no stray < on the page or the guide"); }
  ok(!/PT_EVERY|PT_BAND|PT_REF/.test(nblk) && P.WPD_EMOJI["Algebra 1"] === "🧮" && P.HS_CLASS_PAGES.length === 1 && P.HS_CLASS_PAGES[0].name === "Algebra 1", "the class tells the notebook its page, and leaves pages a day to the high school notebook (which gives a class page its place every week)");
  ok(once(NBSRC, FX.NB_LINE) && NBSRC.indexOf(FX.NB_LINE) > NBSRC.indexOf("    var lfnw = lfnWeek(ctx, wn);") && /nbTag\(ctx, c\.page\(.*\), "week", c\.name\)/.test(FX.NB_LINE) && (NBSRC.match(/HS_CLASS_PAGES/g) || []).length === (nblk.match(/HS_CLASS_PAGES/g) || []).length + 3, "one line in the library notebook prints each class's page, tagged for the week by its name");
  ok(typeof P.a1nBox(7, "a", 12345).concept === "string" && J(P.a1nBox(7, "a", 5)) === J(P.a1nBox(7, "a", 5)) && P.a1nBox(7, "a", 5).ans !== P.a1nBox(7, "a", 6).ans && !/missed|masteryItems\.push|\.status\s*=[^=]/.test(nblk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")), "the door for a missed problem: the same concept with a new seed is a new box; no second system is built here");

  console.log("\n8. every answer on the parent guide is right");
  { let n = 0, probs = 0; const bad = [];
    for (let s = 1; s <= 11; s++) P.A1N_VARS[s].forEach((v) => { for (let seed = 1; seed <= 2500; seed += 97) { const bx = P.a1nBox(s, v, seed * 97 + s), r = checkBox(bx); n++; probs += bx.ans.split(" · ").length; if (r) bad.push(r); } });
    ok(n === 25 * 26 && bad.length === 0, n + " boxes, " + probs + " problems: every answer worked out again here and found right", bad.slice(0, 6));
    ok(Object.keys(P.A1N_VARS).length === 11 && Object.keys(P.A1N_VARS).every((k) => P.A1N_VARS[k].length >= 2), "every stage has at least two kinds of box"); }
  { // the checker itself must catch a wrong answer
    const bx = P.a1nBox(8, "a", 77), wrong = Object.assign({}, bx, { ans: bx.ans.replace(/x = (−?\d+) or/, (m, v) => "x = " + (v[0] === "−" ? v.slice(1) : "−" + v) + " or") });
    const b2 = P.a1nBox(6, "b", 78), wrong2 = Object.assign({}, b2, { ans: b2.ans.replace(/ = x²/, " = 2x²") });
    ok(checkBox(bx) === "" && checkBox(wrong) !== "" && checkBox(b2) === "" && checkBox(wrong2) !== "", "(a wrong answer is caught: the check has teeth)"); }
  { const kinds = {}; for (let seed = 1; seed < 60; seed++) for (let s = 1; s <= 11; s++) P.A1N_VARS[s].forEach((v) => { const bx = P.a1nBox(s, v, seed); if (/<svg/.test(bx.cells.join(""))) kinds[bx.concept] = 1; });
    ok(J(Object.keys(kinds).sort()) === J(["algebra1.s2.b", "algebra1.s4.b", "algebra1.s8.c"]), "blank grids for the intercepts and the parabola, blank number lines for the inequalities: nothing is drawn for the teen", Object.keys(kinds)); }

  console.log("\n9. the fixture, and a child without the class");
  ok(OLDHTML.length < HTML.length && !/ALGEBRA1|a1c[A-Z]|A1C_|HS_CLASS_REG|HSCLASS/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && /key:"algebra1_a"/.test(OLDHTML), "algebra1_out takes the class out of index.html and puts the stand-in row back");
  ok(OLDNB.length < NBSRC.length && !/a1n[A-Z]|A1N_|A1C_|HS_CLASS_PAGES|ALGEBRA1/.test(OLDNB) && FX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("ALGEBRA1") < 0, "the control chain takes it out too");
  { const mk = (src) => { const win = { HA_FAMILY: { familyName: "Rivera Family" } }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
    const N1 = mk(NBSRC), N0 = mk(OLDNB), dates = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
    const ctx = (type, items, grade) => ({ kidName: "Sam", nbKidName: "Sam", grade: grade, nbGrade: grade, notebookType: type, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates, tasks: [] }, extraPages: {}, prevSummary: {}, pace: [], units: [], masteryItems: items, nbPageTags: true });
    const names = (o) => { const out = []; o.student.replace(/data-nb-name="([^"]*)"/g, (m, n) => { out.push(n); return m; }); return out; };
    const lower = twins.map((r) => ({ subject: r[0][0], prompt: r[0][1], answer: "", status: "active" }));
    const same8 = ["lib78", "lib56", "lib34"].every((t) => { const a = N1.generate("zed", ctx(t, lower, "8th Grade")), b = N0.generate("zed", ctx(t, lower, "8th Grade")); return a.student === b.student && a.parent === b.parent && names(a).indexOf("Algebra 1") < 0; });
    ok(same8, "a child without the class prints exactly as before, in every library notebook, even holding all 46 earlier cards");
    const kids = ["lincoln", "ellis", "lucy", "julian"].map((k) => { try { const a = N1.generate(k, ctx("", lower, "")), b = N0.generate(k, ctx("", lower, "")); return a.student === b.student && a.parent === b.parent && a.student.length > 5000; } catch (e) { return String(e.message); } });
    ok(kids.every((x) => x === true), "the Howe children's own notebooks print exactly as before", kids);
    const o = N1.generate("zed", ctx("lib78", held(8), "9th Grade")), nm = names(o);
    ok(nm.filter((n) => n === "Algebra 1").length === 1 && nm.indexOf("Algebra 1") === nm.indexOf("End of week") - 1 && /data-nb-day="week" data-nb-name="Algebra 1"/.test(o.student), "a teen with the class gets one Algebra 1 page, tagged for the week, before End of week", nm);
    ok(!nm.some((n) => /Lines and functions|Before algebra|Ratios and percents/.test(n)), "…and no page of the earlier algebra units comes along with it", nm);
    ok(/Algebra 1 — problems to work on paper/.test(o.parent) && (o.parent.match(/<b>Box [123]<\/b> · /g) || []).length >= 6, "the parent guide carries its answers");
    const t = N1.generate("zed", Object.assign(ctx("lib78", held(8), "9th Grade"), { pageTurns: { on: true, perDay: 3 } }));
    ok(t.pageTurns && /day$/.test(t.pageTurns.days["Algebra 1"] || "") && t.pageTurns.waiting.indexOf("Algebra 1") < 0, "with pages a day on, the class page gets a school day", t.pageTurns); }

  console.log("\n10. her yes 2026-12-29: the 38 how-to questions");
  { ok(MOVED.length === 38 && new Set(MOVED).size === 38 && MOVED.every((n) => !cards.some((c) => c.name === n)) && MOVED.every((n) => NBSRC.slice(NBSRC.indexOf("// A1CDATA_START"), NBSRC.indexOf("// A1CDATA_END")).indexOf(n) < 0), "none of the 38 is a drill card of the class any more");
    ok(/2026-12-29/.test(nblk) && /"Yes, move those 38"/.test(nblk) && /2026-12-29/.test(blk) && /"Yes, move those 38"/.test(blk), "dated, with her words, in both blocks");
    const lower = every.filter((c) => c.unit !== ID && MOVED.indexOf(c.name) >= 0), old = allCards(boot({ src: OLDHTML })).filter((c) => MOVED.indexOf(c.name) >= 0);
    ok(new Set(lower.map((c) => c.name)).size === 12 && J(lower) === J(old), "the twelve that are also cards of the 5th to 8th grade units stay there, untouched", lower.length);
    const HOW = new Function(nblk.slice(nblk.indexOf("  var A1N_HOW = {"), nblk.indexOf("  function a1nHow(")) + "; return A1N_HOW;")(), lines = [].concat(...Object.keys(HOW).map((k) => HOW[k]));
    ok(Object.keys(HOW).length === 21 && lines.length === 33 && lines.every((l) => l.length > 30 && l.length < 170 && !/</.test(l) && /[.]$/.test(l)) && Object.keys(HOW).every((k) => { const m = /^(\d+)\.([abc])$/.exec(k); return m && P.A1N_VARS[+m[1]].indexOf(m[2]) >= 0; }), "33 short how-to lines for 21 kinds of box, each a real kind", [Object.keys(HOW).length, lines.length]);
    // every moved card's teaching is on the page: a telling piece of each card's old answer is in a how-to line
    const TELL = ["not like terms", "keep the letter part", "flips every sign inside", "every term inside: 3(x + 2)", "−(x − 4) = −x + 4", "subtract the x’s in the same order", "x-intercept put 0 in for y", "y-intercept put 0 in for x", "same m and a different b are parallel", "vertical line test", "put it back in for the letter", "common denominator", "3 = 3 means every number works", "0 = 5 means no number works", "treat the other letters like numbers", "not when you add or subtract one", "|x| = −3 has no solution", "Parallel lines never cross (none)", "every point of it", "different slopes cross once", "already has a letter alone", "same or opposite coefficients", "multiply one or both equations", "shade its side of the boundary line", "To add, put the like terms together", "change the sign of every term you are taking away", "(a + b)² is not a² + b²", "common factor in every term", "multiplying it back out", "c is positive, the two numbers have the same sign", "c is negative, they have different signs", "√(a + b) is not √a + √b", "biggest square factor: √50", "Linear growth adds the same amount", "exponential growth always overtakes", "each y is the one before it times the same number", "subtract any term from the term after it", "divide any term by the term before it"];
    const all = lines.join(" | ").toLowerCase();
    ok(/Perpendicular slopes multiply to −1/.test(HOW["2.c"][0]) && /set each factor equal to 0/.test(HOW["8.a"][0]) && /positive discriminant means two real solutions, zero means one, and a negative one means none/.test(HOW["8.b"][0]), "after her look: the two quadratics boxes have a how-to line, and the parallel line also covers perpendicular");
    ok(TELL.length === 38 && TELL.every((t) => all.indexOf(t.toLowerCase()) >= 0), "each of the 38 is taught in a how-to line", TELL.filter((t) => all.indexOf(t.toLowerCase()) < 0));
    const seen = {}; for (let k = 1; k <= 11; k++) for (let wn = 1; wn <= 40; wn++) { const wk = P.a1nWeek({ masteryItems: held(k) }, "week" + wn), page = P.a1nLbPage({ name: "Sam", grade: "9th Grade", wn, weekDates: "" }, wk); wk.boxes.forEach((b) => { if (b.how) { seen[b.how] = 1; if (page.indexOf('class="a1n-how"') < 0 || page.indexOf(b.how) < 0 || (HOW[b.stage + "." + b.v] || []).indexOf(b.how) < 0) seen.BAD = 1; } else if (HOW[b.stage + "." + b.v]) seen.BAD = 1; }); }
    ok(!seen.BAD && lines.every((l) => seen[l]), "a box prints its how-to line under its title, and over the weeks every line has its turn", lines.filter((l) => !seen[l]));
    ok(u.stages.every((s) => cards.some((c) => c.stage === s.n)) && cards.every((c) => /\?$/.test(c.name)), "every stage still holds cards, so the page still follows the drill"); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

// 🧩 BEFOREALG — the Before Algebra Path: number patterns and in-and-out rules (3rd–4th grade, the lower level), then order of
// operations, exponents, writing expressions and the coordinate grid (5th), then the value of an expression, equal expressions,
// equations and inequalities, and rules, tables and graphs (6th), as a unit with a drill, and the notebooks' Before algebra
// page following that drill. Adrienne 2026-12-25, on the 5th–6th readiness check ("so what we did for each age group to close
// the gaps please do for 5th 6th … if u find holes … and then they have lower levels that should have been learned and isnt
// covered then add those to the units and make sure all is hooked up to the lower subjects": the build list's piece 4), her
// rule 2026-12-18 (everything in the notebook comes from a unit that is on and feeds the drill; the notebook does not run
// ahead) and 2026-12-24 ("we actually need to merge these overlaps": a card another unit or Lincoln already has is shared).
// Made-up kids only. Run: node test_before_algebra.js
//   1. index.html: one BEFOREALG block, dated; 10 stages; three flip decks of its own; every number answer worked out here
//   2. the shared cards: Lincoln's five order of operations cards and Math Fluency stage 8's squares, cubes and powers
//   3. the front never shows the answer
//   4. a new kid joins at stage 1, 3 and 6; Lincoln's hook-up writes no card he has; targeted writes only
//   5. the drill card: two lines (the picture, the answer-card line)
//   6. the notebooks: the library's and Lincoln's Before algebra page — only the kinds the child has cards for, right
//      answers for the grown-up; a kid with no such cards prints exactly as before
//   7. the fixture: test_fixtures/before_algebra_out.js takes BEFOREALG out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = require("./test_fixtures/lead56_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")); /* 🧩 LEAD56 (2026-12-28, test_lead56.js) fills the 5th–6th page with boxes of the child's own work ("Put four points on it") that this test's plain-page checks do not expect: taken out first */
const FIX = require("./test_fixtures/before_algebra_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// BEFOREALG_START", B = "// BEFOREALG_END\n";
const slice = (src, from, to) => { const i = src.indexOf(from); return src.slice(i, src.indexOf(to, i) + to.length); };
function boot(src) {
  const end = src.indexOf(B) >= 0 ? src.indexOf(B) + B.length : HTML.indexOf(A);   // the app before ends where this block began: other 5th–6th blocks (FRAC56, RATIOPATH, BEFOREALG, combined 2026-12-25) now sit between FRACPATH_END and it, and the pieces this fixture takes out all come later in the file
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), end);
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const LB = slice(src, "const MAST_LINCOLN_BANK={", "\n};"), MA = slice(src, "const MAST_MATH_ANS={", "\n};");
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    ${LB}
    ${MA}
    let masteryKid="kida"; const MAST_BANK_MAP={lincoln:MAST_LINCOLN_BANK}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaPlanAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, sdoneIs, MAST_LINCOLN_BANK, MAST_MATH_ANS: (typeof MAST_MATH_ANS!=="undefined") ? MAST_MATH_ANS : null,
      bfa: (typeof bfaVis==="function") ? { bfaVis, BFA_PICS, BFA_STAGES, bfaCalc, bfaSolve, bfaDraw } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
// this test's own arithmetic (nothing below uses the app's bfaCalc): a card's line turned into JavaScript and worked out
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function calc(expr, env) {
  let s = String(expr).replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "**" + m.split("").map(c => SUPS.indexOf(c)).join(""));
  s = s.replace(/(\d|[a-z]|\))(?=[a-z(])/g, "$1*");
  if (!/^[\d a-z+\-*/()]+$/.test(s)) return NaN;
  const ks = Object.keys(env || {});
  try { return new Function(...ks, "return (" + s + ");")(...ks.map(k => env[k])); } catch (e) { return NaN; }
}
const num = v => (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-US");
const ARITH = /^[\d\s+−×÷()⁰¹²³⁴⁵⁶⁷⁸⁹]+$/;

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_END\n") && HTML.indexOf(A) > HTML.indexOf("// FRACPATH_END\n"), "one BEFOREALG block, after the starter units (it registers itself, so the registry's own lines are untouched)");
ok(/2026-12-25/.test(blk) && /NOTES_app_blocks\.md § BEFOREALG/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## BEFOREALG/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.before_algebra_path && w.STARTER_UNITS.before_algebra_path(), K = w.bfa;
ok(u && u.id === "before_algebra_path" && u.starter === "before_algebra_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Before Algebra Path" && u.family === "numbers", "a new starter path: before_algebra_path, starterVer 1, in the numbers family (its row on the Units tab and on the setup survey)");
ok(u.flowAfter && J(u.flowAfter) === J({ unit: "muldiv", stage: 3, level: "most" }) && u.flowStage === undefined && blk.indexOf("muldiv_path") < 0 && blk.indexOf("math_fluency_path") < 0, "the unit path: it starts at stage 1 once the Multiplying & Dividing Path's stage 3 is mostly passed (no other unit's id is written in the block)");
ok(J(u.gradeStart) === J({ "5": { stage: 3, what: "order of operations" }, "6": { stage: 7, what: "the value of an expression" } }), "the setup survey's grades: 5th starts at order of operations, 6th at the value of an expression (no second-tap mark; the grade starts table wins when it has a row)");
const LABELS = ["Number patterns", "In and out rules", "Order of operations", "Exponents", "Writing expressions", "The coordinate grid", "The value of an expression", "Equal expressions", "Equations and inequalities", "Rules, tables and graphs"];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), "10 stages, easiest first: patterns and rules in front (3rd–4th), then 5th grade, then 6th", u.stages.map(s => s.label));
ok(J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J([["Patterns and Rules", "flip", 2, "family"], ["Before Algebra", "flip", 2, "family"], ["Coordinate Grid", "flip", 2, "family"], ["Math Facts", "quiz", 3, "family"]]), "four decks: its own three (flip, two new cards at a time) and the one it shares", u.decks.map(d => [d.key, d.mode]));
const cards = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const own = cards.filter(c => c.deck !== "Math Facts"), st = n => own.filter(c => c.stage === n), pic = c => K.BFA_PICS[c.name];
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 10 && !/NaN|null|undefined/.test(c.name + c.def)) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(own.every(c => c.deck === (c.stage <= 2 ? "Patterns and Rules" : (c.stage === 6 || c.stage === 10) ? "Coordinate Grid" : "Before Algebra")), "stages 1–2 are the Patterns and Rules deck, 6 and 10 the Coordinate Grid deck, the rest the Before Algebra deck");
ok(new Set(cards.map(c => c.deck + "|" + c.name)).size === cards.length && new Set(own.map(c => c.name)).size === own.length && cards.every(c => !/[.$#\[\]\/<]/.test(c.name)), "names unique (across its three decks too: a picture is found by name), legal keys, and no “<” on a card", cards.filter(c => /[.$#\[\]\/<]/.test(c.name)).map(c => c.name));
{ const fams = {}; own.forEach(c => { (fams[c.deck + "|" + c.family] = fams[c.deck + "|" + c.family] || new Set()).add(c.stage); });
  ok(Object.keys(fams).every(k => fams[k].size === 1), "a family name is used in one stage only (the drill groups a deck by family)", Object.keys(fams).filter(k => fams[k].size > 1)); }
ok(J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => cards.filter(c => c.stage === n).length)) === J([26, 20, 28, 49, 29, 25, 24, 26, 31, 31]) && cards.length === 289 && own.length === 260, "cards per stage: 26, 20, 28, 49, 29, 25, 24, 26, 31, 31 (289, 29 of them shared)", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => cards.filter(c => c.stage === n).length));
// the backs, worked out here from each card's own name
{ const nx = own.filter(c => /^What comes next: /.test(c.name)), rl = own.filter(c => /^What is the rule: \d+, /.test(c.name)), ms = own.filter(c => /^What number is missing: /.test(c.name));
  const ruleOf = s => { const d = s[1] - s[0], r = s[1] / s[0]; if (s.every((v, i) => !i || v - s[i - 1] === d)) return [d < 0 ? "subtract " + (-d) : "add " + d, v => v + d]; if (s.every((v, i) => !i || v / s[i - 1] === r)) return ["times " + r, v => v * r]; return null; };
  ok(nx.length === 11 && nx.every(c => { const s = /: (.+)\?$/.exec(c.name)[1].split(", ").map(Number), R = ruleOf(s); return R && s.length === 4 && c.def === R[1](s[3]) + " · the rule is " + R[0] && R[1](s[3]) > 0; }), "what comes next: the back is the next number of the card's own pattern and its rule (adding, subtracting and times; never below zero)", nx.map(c => c.name + " → " + c.def));
  ok(rl.length === 7 && rl.every(c => { const s = /: (.+)\?$/.exec(c.name)[1].split(", ").map(Number), R = ruleOf(s); return R && c.def === R[0][0].toUpperCase() + R[0].slice(1) + " each time"; }), "what is the rule: the back is the rule the four numbers really follow");
  ok(ms.length === 4 && ms.every(c => { const t = /: (.+)\?$/.exec(c.name)[1].split(", "), at = t.indexOf("▢"), d = at >= 2 ? Number(t[1]) - Number(t[0]) : Number(t[4]) - Number(t[3]), v = at ? Number(t[at - 1]) + d : Number(t[1]) - d;
    return at > 0 && at < 4 && t.every((x, i) => i === at || !i || i === at + 1 || Number(x) - Number(t[i - 1]) === d) && c.def === v + " · the rule is " + (d < 0 ? "subtract " + (-d) : "add " + d); }), "the missing number: the back is the number that fits the gap, and the rule"); }
{ const OPW = { add: "+", subtract: "−", "multiply by": "×", "divide by": "÷" }, ruleRe = /(add|subtract|multiply by|divide by) (\d+)/i;
  const fn = st(2).filter(c => /→/.test(c.name)), us = st(2).filter(c => /what comes out when/.test(c.name)), bk = st(2).filter(c => /what went in when/.test(c.name));
  ok(fn.length === 7 && fn.every(c => { const m = ruleRe.exec(c.def), prs = c.name.match(/\d+ → \d+/g).map(x => x.split(" → ").map(Number)); return m && prs.length === 3 && prs.every(p => calc(p[0] + OPW[m[1].toLowerCase()] + m[2]) === p[1]) && J(pic(c)) === J(["table", ["In", "Out"], prs.map(p => p[0]), prs.map(p => p[1])]); }), "find the rule: the back's rule turns every In into its Out; the card's table shows the same three pairs");
  ok(us.length === 6 && us.every(c => { const m = ruleRe.exec(c.name), x = Number(/when (\d+) goes in/.exec(c.name)[1]); return c.def === String(calc(x + OPW[m[1]] + m[2])) && Number.isInteger(Number(c.def)) && J(pic(c)) === J(["table", ["In", "Out"], [x], ["?"]]); }) &&
    bk.length === 4 && bk.every(c => { const m = ruleRe.exec(c.name), y = Number(/when (\d+) comes out/.exec(c.name)[1]); return calc(c.def + OPW[m[1]] + m[2]) === y && J(pic(c)) === J(["table", ["In", "Out"], ["?"], [y]]); }), "use the rule and work backward: worked out from the rule and the number on the card (always a whole number); the table shows a ? where the answer goes"); }
{ const ar = own.filter(c => ARITH.test(c.name));
  ok(ar.length === 25 && ar.filter(c => c.stage === 4).length === 10 && ar.every(c => c.def.split(" · ")[0] === num(calc(c.name)) && Number.isInteger(calc(c.name)) && calc(c.name) >= 0) && ar.filter(c => c.stage === 3).length === 15, "a card that is a line of arithmetic: its back starts with the answer this test works out for itself (order of operations and exponents)", ar.filter(c => c.def.split(" · ")[0] !== num(calc(c.name))).map(c => c.name + " → " + c.def));
  ok(ar.filter(c => / · first /.test(c.def)).every(c => c.def.split(" · ")[1].replace(/^first /, "").split(/, then | and /).every(step => { const m = /^(.+) = (\d+)$/.exec(step); return m && calc(m[1]) === Number(m[2]); })), "…and every first step written on a back is true arithmetic");
  const pp = own.filter(c => /^Put parentheses in /.test(c.name));
  ok(pp.length === 4 && pp.every(c => { const m = /^Put parentheses in (.+) to make (\d+)$/.exec(c.name); return calc(c.def) === Number(m[2]) && calc(m[1]) !== Number(m[2]) && c.def.replace(/[()]/g, "") === m[1]; }), "where the parentheses go: the back is the card's own line with parentheses added, and it really makes the number asked for (the line without them does not)");
  const mean = own.filter(c => /^What does \d+[⁰¹²³⁴⁵⁶⁷⁸⁹] mean\?$/.test(c.name));
  ok(mean.length === 2 && mean.every(c => { const m = /^What does (\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]) mean/.exec(c.name), b = Number(m[1]), e = SUPS.indexOf(m[2]); return c.def === Array(e).fill(b).join(" × ") + " = " + Math.pow(b, e); }), "what an exponent means: the long way and its answer"); }
{ const wn = own.filter(c => /^Write it with numbers: /.test(c.name)), EXPECT = { "add 8 and 7, then multiply by 2": 30, "3 times the sum of 4 and 5": 27, "subtract 6 from 20, then divide by 2": 7, "double 9, then add 1": 19, "5 less than the product of 6 and 4": 19 };
  ok(wn.length === 5 && wn.every(c => calc(c.def) === EXPECT[c.name.replace("Write it with numbers: ", "")]), "words into numbers: each back works out to what the words say");
  const wl = own.filter(c => /^Write it with a letter: /.test(c.name)), E2 = { "5 more than n": [{ n: 10 }, 15], "7 less than y": [{ y: 10 }, 3], "4 times x": [{ x: 10 }, 40], "a number n divided by 3": [{ n: 12 }, 4], "twice a number b, plus 1": [{ b: 10 }, 21], "the sum of a and 6, times 2": [{ a: 10 }, 32], "6 less than 3 times m": [{ m: 10 }, 24] };
  ok(wl.length === 7 && wl.every(c => { const e = E2[c.name.replace("Write it with a letter: ", "")]; return e && calc(c.def, e[0]) === e[1]; }), "words into a letter expression: each back, with a number put in for the letter, gives what the words say"); }
{ const vals = own.filter(c => /^What is .+ when [a-z] = \d+/.test(c.name));
  ok(vals.length === 20 && vals.every(c => { const m = /^What is (.+) when (.+)\?$/.exec(c.name), env = {}; m[2].split(" and ").forEach(p => { const q = p.split(" = "); env[q[0]] = Number(q[1]); }); return c.def === num(calc(m[1], env)) && Number.isInteger(calc(m[1], env)); }), "the value of an expression: the back is the expression with the card's own numbers put in (one letter, two letters, an exponent)");
  const fm = own.filter(c => c.family === "Formulas");
  ok(fm.length === 4 && J(fm.map(c => c.def)) === J(["40 square units", "36 units", "27 cubic units", "150"]), "formulas: area 8 × 5, perimeter 4 × 9, volume 3³, distance 50 × 3"); }
{ const sim = own.filter(c => /^Simplify /.test(c.name)), mo = own.filter(c => /^Multiply it out: /.test(c.name)), fac = own.filter(c => /^Take out the common factor: /.test(c.name));
  const same = (a, b) => [2, 5, 11].every(v => { const env = {}; "abcmnxy".split("").forEach(k => { env[k] = v; }); const p = calc(a, env), q = calc(b, env); return !isNaN(p) && p === q; });
  ok(sim.length === 6 && sim.every(c => same(c.name.replace("Simplify ", ""), c.def) && c.def.length < c.name.length - 9) && mo.length === 4 && mo.every(c => same(c.name.replace("Multiply it out: ", ""), c.def) && c.def.indexOf("(") < 0) && fac.length === 2 && fac.every(c => same(c.name.replace("Take out the common factor: ", ""), c.def) && c.def.indexOf("(") > 0), "like terms, multiply it out and common factor: each back equals its card's expression for every number tried, in the shape asked for");
  const eqn = own.filter(c => /^Are .+ equal for every [a-z]\?$/.test(c.name));
  ok(eqn.length === 5 && eqn.every(c => { const m = /^Are (.+) and (.+) equal for every/.exec(c.name); return same(m[1], m[2]) === /^Yes/.test(c.def); }), "equal or not: Yes only when the two expressions really are equal for every number tried"); }
{ const sv = own.filter(c => /^Solve /.test(c.name));
  ok(sv.length === 15 && sv.every(c => { const eq = c.name.replace("Solve ", "").split(" = "), m = /^([a-z]) = (\d+)( · .+)?$/.exec(c.def), env = {}; if (!m) return false; env[m[1]] = Number(m[2]); return calc(eq[0], env) === calc(eq[1], env) && [Number(m[2]) + 1, Number(m[2]) - 1].every(v => { const e2 = {}; e2[m[1]] = v; return calc(eq[0], e2) !== calc(eq[1], e2); }); }), "equations: the number on the back makes the card's equation true (and its neighbours do not)", sv.map(c => c.name + " → " + c.def));
  const sto = st(9).filter(c => c.family === "Stories into equations"), sol = st(9).filter(c => /^Is [a-z] = \d+ a solution of /.test(c.name)), inq = st(9).filter(c => /^Is \d+ a solution of [a-z] > \d+\?$/.test(c.name));
  ok(sto.length === 3 && sto.every(c => { const m = /^(.+) = (.+), so ([a-z]) = (\d+)$/.exec(c.def), env = {}; if (!m) return false; env[m[3]] = Number(m[4]); return calc(m[1], env) === calc(m[2], env); }) && J(sto.map(c => c.def.split("so ")[1])) === J(["s = 7", "m = 24", "t = 9"]), "stories into equations: the equation fits the story and its answer is right (7 stickers, 24 marbles, 9 dollars)");
  ok(sol.length === 3 && sol.every(c => { const m = /^Is ([a-z]) = (\d+) a solution of (.+) = (.+)\?$/.exec(c.name), env = {}; env[m[1]] = Number(m[2]); return (calc(m[3], env) === calc(m[4], env)) === /^Yes/.test(c.def); }) && inq.length === 2 && inq.every(c => { const m = /^Is (\d+) a solution of [a-z] > (\d+)/.exec(c.name); return (Number(m[1]) > Number(m[2])) === /^Yes/.test(c.def); }), "is it a solution: Yes only when the number really works (an equation or an inequality)"); }
{ const P = t => { const m = /\((−?\d+), (−?\d+)\)/.exec(t); return m ? [Number(m[1].replace("−", "-")), Number(m[2].replace("−", "-"))] : null; };
  const wh = own.filter(c => /^Where is the .+ on the (four-part )?grid\?$/.test(c.name));
  ok(wh.length === 10 && wh.every(c => { const p = pic(c), at = P(c.def), four = /four-part/.test(c.name); return p[0] === "grid" && p[1] === (four ? -5 : 0) && p[2] === (four ? 5 : 8) && p[3].length === 1 && J([p[3][0][0], p[3][0][1]]) === J(at) && (c.stage === 10) === four && (four || (at[0] >= 0 && at[1] >= 0)); }), "where is it: the back is where the card's own dot really is (the first quarter in stage 6, all four parts in stage 10)");
  ok(wh.filter(c => c.stage === 10).every(c => { const at = P(c.def); return c.def.indexOf(Math.abs(at[0]) + " " + (at[0] < 0 ? "left" : "right")) > 0 && c.def.indexOf(Math.abs(at[1]) + " " + (at[1] < 0 ? "down" : "up")) > 0; }), "…on the four-part grid the back also says left or right, up or down");
  const wa = own.filter(c => /^What is at \(/.test(c.name)), MARK = { "🐸": "frog", "🐝": "bee", "🐌": "snail" };
  ok(wa.length === 4 && wa.every(c => { const at = P(c.name), p = pic(c), hit = p[3].filter(q => q[0] === at[0] && q[1] === at[1]); return p[3].length === 3 && hit.length === 1 && c.def === "The " + MARK[hit[0][2]]; }), "what is at the point: three animals on the grid, and the back names the one that is really there");
  const mv = own.filter(c => /^Start at \(/.test(c.name)), fr = own.filter(c => /^How far is it from /.test(c.name));
  ok(mv.length === 4 && mv.every(c => { const m = /^Start at (\(.+\)) and go (right|left|up|down) (\d+)/.exec(c.name), a = P(m[1]), k = Number(m[3]), to = m[2] === "right" ? [a[0] + k, a[1]] : m[2] === "left" ? [a[0] - k, a[1]] : m[2] === "up" ? [a[0], a[1] + k] : [a[0], a[1] - k]; return J(P(c.def)) === J(to) && to.every(v => v >= 0 && v <= 8); }) &&
    fr.length === 4 && fr.every(c => { const m = /from (\(.+?\)) to (\(.+?\))\?$/.exec(c.name), a = P(m[1]), b = P(m[2]); return (a[0] === b[0] || a[1] === b[1]) && c.def === (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) + " units"; }), "moving on the grid and how far: worked out from the points on the card (the moves stay on the grid; distances are along one line)");
  const qd = own.filter(c => /^Which quadrant is /.test(c.name)), fl = own.filter(c => /^Flip \(/.test(c.name));
  ok(qd.length === 4 && qd.every(c => { const a = P(c.name), q = a[0] > 0 ? (a[1] > 0 ? "I " : "IV ") : (a[1] > 0 ? "II " : "III "); return a[0] && a[1] && c.def.indexOf("Quadrant " + q) === 0; }) && new Set(qd.map(c => c.def)).size === 4 &&
    fl.length === 2 && fl.every(c => { const a = P(c.name), b = P(c.def); return /x-axis/.test(c.name) ? (b[0] === a[0] && b[1] === -a[1]) : (b[0] === -a[0] && b[1] === a[1]); }), "quadrants (one card for each) and flips over an axis are right");
  const yo = own.filter(c => /^y = .+: what is y when x = \d+\?$/.test(c.name)), ft = own.filter(c => /^What rule fits: /.test(c.name)), ol = own.filter(c => /which point is on its graph/.test(c.name));
  ok(yo.length === 6 && yo.every(c => { const m = /^y = (.+): what is y when x = (\d+)\?$/.exec(c.name); return c.def === num(calc(m[1], { x: Number(m[2]) })); }) &&
    ft.length === 6 && ft.every(c => { const m = /x is (.+) and y is (.+)\?$/.exec(c.name), xs = m[1].split(", ").map(Number), ys = m[2].split(", ").map(Number), r = c.def.replace("y = ", ""); return xs.every((x, i) => calc(r, { x }) === ys[i]) && J(pic(c)) === J(["table", ["x", "y"], xs, ys]); }) &&
    ol.length === 3 && ol.every(c => { const m = /^y = (.+): which point is on its graph, (\(.+?\)) or (\(.+?\))\?$/.exec(c.name), a = P(m[2]), b = P(m[3]), good = P(c.def); return calc(m[1], { x: a[0] }) === a[1] && calc(m[1], { x: b[0] }) !== b[1] && J(good) === J(a); }), "a rule with two letters, the rule from a table and points from a rule: each back fits every number on its card (the wrong point really is off the line)"); }
const H = w.STARTER_HOWTO, DK = ["Patterns and Rules", "Before Algebra", "Coordinate Grid"];
ok(DK.every(k => H[k] && H[k].main.length <= 240 && H[k].kid.length <= 240), "the How-tos fit the box", DK.map(k => H[k] && H[k].main.length));
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.before_algebra_path && !old.bfa && DK.every(k => !old.STARTER_HOWTO[k]) && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "before_algebra_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before, in the same order");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.UA_ATTACH)) === J(Object.keys(w.UA_ATTACH).filter(k => k !== "before_algebra_path")) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the other hook-ups and How-tos");

console.log("\n2. Shared cards (one card, credit in both places)");
const mfp = w.STARTER_UNITS.math_fluency_path().decks.find(d => d.key === "Math Facts"), mf = cards.filter(c => c.deck === "Math Facts"), th = n => mfp.cards.find(c => c.name === n);
{ const LIN = w.MAST_LINCOLN_BANK["Math Facts"], OOO = ["3 + 4 × 2", "(3 + 4) × 2", "8 − 2 × 3 + 1", "5 × (6 − 2) ÷ 4", "12 ÷ 4 + 3²"], mine = mf.filter(c => !th(c.name));
  ok(J(mine.map(c => c.name).sort()) === J(OOO.slice().sort()) && mine.every(c => LIN.indexOf(c.name) >= 0 && c.def === w.MAST_MATH_ANS[c.name] && c.def === num(calc(c.name))) && J(mine.map(c => c.stage)) === J([3, 3, 3, 3, 4]), "Lincoln's five order of operations cards: his exact names on his Math Facts deck, his own backs (which this test's arithmetic agrees with), four in stage 3 and the one with an exponent in stage 4", mine.map(c => c.name + " → " + c.def));
  const shared = mf.filter(c => th(c.name));
  ok(shared.length === 24 && shared.every(c => c.stage === 4 && th(c.name).def === c.def && th(c.name).family === c.family && th(c.name).stage === 8) && mfp.mode === "quiz" && mfp.introCap === 3, "24 squares, cubes and powers in stage 4 are Math Fluency stage 8's own cards: same deck, name, back and family", shared.filter(c => !th(c.name)).map(c => c.name));
  ok(shared.every(c => /^\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]$/.test(c.name) && c.def === num(calc(c.name))) && ["2³", "3³", "5²", "10³", "2⁵", "4³"].every(n => shared.some(c => c.name === n) && LIN.indexOf(n) >= 0), "…only powers (no roots, no negative powers), each back right, and Lincoln's six power cards are among them");
  const noLin = boot(HTML.replace("const MAST_MATH_ANS={", "const MAST_MATH_ANS_GONE={")), u2 = noLin.STARTER_UNITS.before_algebra_path();
  ok(J(u2.decks.find(d => d.key === "Math Facts").cards.map(c => c.def)) === J(u.decks.find(d => d.key === "Math Facts").cards.map(c => c.def)), "in a family app without Lincoln's list the five backs are worked out and come to the same numbers");
  const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "before_algebra_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(DK.every(k => all.indexOf(k) < 0), "no other starter unit has a Patterns and Rules, Before Algebra or Coordinate Grid deck");
  const theirNames = new Set([].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "before_algebra_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => (d.cards || []).map(c => d.key + "|" + c.name))); } catch (e) { return []; } })));
  ok(cards.filter(c => theirNames.has(c.deck + "|" + c.name)).every(c => c.deck === "Math Facts" && th(c.name)), "the only cards it has in common with another ready-made unit are those 24 Math Facts cards", cards.filter(c => theirNames.has(c.deck + "|" + c.name) && !th(c.name)).map(c => c.name)); }

console.log("\n3. The front never shows the answer");
ok(own.filter(pic).length === 64 && own.filter(pic).every(c => { const v = K.bfaVis(c.name); return v && /<svg |<table /.test(v) && v.indexOf("NaN") < 0 && v.indexOf("undefined") < 0; }) && K.bfaVis("Red") === "" && K.bfaVis(null) === "" && K.bfaVis("5²") === "" && K.bfaVis("3 + 4 × 2") === "", "every pictured card draws a grid or a table; any other card draws nothing (a shared Math Facts card too)", own.filter(pic).length);
ok(own.filter(c => pic(c) && pic(c)[0] === "grid").every(c => { const p = pic(c), t = text(K.bfaVis(c.name)).split(" "), marks = p[3].map(q => q[2]).filter(Boolean), axis = []; for (let v = p[1]; v <= p[2]; v++) axis.push(num(v));
  return t.every(x => x === "x" || x === "y" || axis.indexOf(x) >= 0 || marks.indexOf(x) >= 0) && text(K.bfaVis(c.name)).indexOf("(") < 0; }), "grids: only the axis numbers, x, y and each dot's own mark are written, never an ordered pair");
ok(own.filter(c => pic(c) && pic(c)[0] === "table" && pic(c)[2].concat(pic(c)[3]).indexOf("?") >= 0).every(c => { const t = text(K.bfaVis(c.name)).split(" "); return t.indexOf("?") >= 0 && t.filter(x => /^\d+$/.test(x)).length === 1; }), "a table with a ? shows one number and a question mark where the answer goes");
ok(own.filter(c => !pic(c) && ARITH.test(c.name)).every(c => c.name.indexOf("=") < 0), "a line of arithmetic is shown without its answer");

console.log("\n4. A new kid joins; Lincoln hooks up");
const WR = /^(mastery\/kid[a-d](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/(before_algebra_path|math_fluency_path)\/(kidStage|enrolled)\/kid[a-d])$/;
{ w.G.unitStudies.before_algebra_path = u; w.G.unitStudies.math_fluency_path = w.STARTER_UNITS.math_fluency_path(); const md = w.G.masteryData;
  const join = (unit, kid, stage) => { w.G.writes.length = 0; w.unitStageFormOpen(unit, kid); w.unitStageFormSet("stage", String(stage)); w.unitStageEnroll(); };
  ok(!w.uaLocked(u, "kida") && !w.uaLocked(u, "ellis") && !w.uaLocked(u, "lucy"), "every other kid joins the plain way (Mom picks the stage)");
  join("before_algebra_path", "kida", 1);
  const it = md.kida || [];
  ok(J(it.map(i => i.subject + ":" + i.prompt)) === J(["Patterns and Rules:What comes next: 2, 5, 8, 11?", "Patterns and Rules:What comes next: 7, 11, 15, 19?"]) && it.every(i => i.status === "introduction"), "stage 1: the first two pattern cards start learning", it.map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})["Patterns and Rules"] === "flip" && Object.values(defs).indexOf("14 · the rule is add 3") >= 0 && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "Patterns and Rules is a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {})["Patterns and Rules"]) === J(H["Patterns and Rules"].main), "the How-to rides along to the drill");
  join("before_algebra_path", "kidb", 3);
  const b3 = md.kidb || [];
  ok(J(b3.filter(i => i.subject === "Before Algebra").map(i => i.prompt)) === J(["No parentheses: do you add first or multiply first?", "What do you do first when a problem has parentheses?"]) && J(b3.filter(i => i.subject === "Math Facts").map(i => [i.prompt, i.answer])) === J([["3 + 4 × 2", "11"], ["(3 + 4) × 2", "14"], ["8 − 2 × 3 + 1", "3"]]) && b3.every(i => i.subject !== "Patterns and Rules") && w.G.writes.every(x => WR.test(x[1])), "stage 3 (a 5th grader): two order-of-operations cards and the first three shared Math Facts cards start, with their answers; nothing from the stages in front", b3.map(i => i.subject + ":" + i.prompt));
  join("before_algebra_path", "kidc", 6);
  ok(J((md.kidc || []).map(i => i.subject + ":" + i.prompt)) === J(["Coordinate Grid:What is the number line that goes across a grid called?", "Coordinate Grid:What is the number line that goes up a grid called?"]) && w.G.writes.every(x => WR.test(x[1])), "stage 6: the first two grid cards start learning", (md.kidc || []).map(i => i.prompt));
  // a kid already on Math Fluency stage 8 keeps the one 5² card
  join("math_fluency_path", "kidd", 8); const sq = (md.kidd || []).filter(i => i.subject === "Math Facts").length, bank0 = (md.kidd_custom_items || []).filter(c => c.cat === "Math Facts").map(c => c.name);
  join("before_algebra_path", "kidd", 4);
  const names = (md.kidd || []).filter(i => i.subject === "Math Facts").map(i => i.prompt), bank = (md.kidd_custom_items || []).filter(c => c.cat === "Math Facts").map(c => c.name);
  ok(sq > 0 && new Set(names).size === names.length && new Set(bank).size === bank.length && bank.filter(n => n === "5²").length === 1 && bank0.indexOf("5²") >= 0, "a kid already on Math Fluency stage 8 keeps the one 5² card: joining here makes no second card and no second list entry");
  // Lincoln: his 35 built-in Math Facts cards are live; the hook-up writes none of them (HOOKSTART: the new deck's first two are added after them)
  ok(J(w.UA_ATTACH.before_algebra_path) === J({ lincoln: { stage: 3, fill: true, backs: true, strayOk: true, keepLater: true, newDeckStyle: true } }) && w.uaLocked(u, "lincoln"), "Lincoln has a hook-up row at stage 3, where his order of operations cards are");
  md.lincoln = w.MAST_LINCOLN_BANK["Math Facts"].map((n, i) => ({ subject: "Math Facts", prompt: n, answer: w.MAST_MATH_ANS[n], status: i % 3 ? "active" : "introduction" }));
  const before = J(md.lincoln), P = w.uaPlanAttach("before_algebra_path", "lincoln", 1700000000000);
  const LW = /^(unitStudies\/before_algebra_path\/(enrolled|kidStage)\/lincoln|mastery\/lincoln\/(35|36)|mastery\/lincoln_custom_items\/\d+|mastery\/lincoln_settings\/(definitions|cat_modes|cat_intro_max|cat_instructions|cat_instructions_kid)\/.+)$/;
  ok(P.ok && P.writes.length > 2 && P.writes.every(x => LW.test(x.path)) && J(md.lincoln) === before, "his hook-up plan is ready and writes only his place in the unit, list entries, backs, the new deck's card style and its first two cards (after his 35): never a card he has", P.ok ? P.writes.filter(x => !LW.test(x.path)).map(x => x.path) : P.why);
  ok(P.sum && P.sum.liveKept === 4 && P.sum.later === 7 && P.sum.backDiffers.length === 0 && P.sum.added.length === 24 && P.sum.added.every(n => own.some(c => c.stage === 3 && c.name === n)) && P.writes.filter(x => /_custom_items/.test(x.path)).every(x => x.value.cat === "Before Algebra"), "four of his cards are stage-3 cards and are kept as they are; his six powers and “12 ÷ 4 + 3²” wait for stage 4; only the 24 Before Algebra cards of stage 3 join his lists", P.sum && [P.sum.liveKept, P.sum.later, P.sum.added.length, P.sum.backDiffers]);
  ok(P.writes.filter(x => /definitions\//.test(x.path)).length === 24 && P.writes.some(x => x.path === "unitStudies/before_algebra_path/kidStage/lincoln" && x.value.stage === 3 && x.value.via === "attach"), "…each new card's back is saved for him, and his marker is Stage 3"); }

console.log("\n5. The drill card");
ok(once(HTML, `if(!bigVis&&(cat==="Patterns and Rules"||cat==="Before Algebra"||cat==="Coordinate Grid")&&typeof bfaVis==="function") bigVis=bfaVis(it.prompt)||"";`) && OLDHTML.indexOf("bfaVis") < 0, "the picture: a card of its three decks shows its grid or table");
ok(once(HTML, '((cat==="Patterns and Rules"||cat==="Before Algebra"||cat==="Coordinate Grid")&&_catMode==="flip"&&!!_vocabDef)||') && OLDHTML.indexOf('cat==="Before Algebra"') < 0 && once(OLDHTML, "    const _learnFlip=") && HTML.split("\n").filter(l => l.indexOf("const _learnFlip=") >= 0).length === 1, "the answer-card line: a flip card of its three decks with a back counts as an answer card, as a Clock card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML) && /else if\(!_ruleStyle&&!_faceName\) c\+='<div class="mast-slide-name">'\+it\.prompt\+'<\/div>';/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain; the question is printed by the name line (those lines untouched)");

console.log("\n6. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_BEFOREALG_START"), END = "  // NB_BEFOREALG_END\n", e = NBSRC.indexOf(END);
  ok(a > 0 && e > a && once(NBSRC, "// NB_BEFOREALG_START") && /2026-12-25/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_BEFOREALG block, dated, writes nothing");
  const draw = (s) => { const i = s.indexOf("// BFADRAW_START"), j = s.indexOf("// BFADRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// BFADRAW_START") && once(NBSRC, "// BFADRAW_START"), "the drawings (the grid and the table) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay|swk|v34[A-Z]/.test(NBSRC.slice(a, e)), "the block keeps clear of the words older notebook tests look for");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h, ans) => { const lab = '<div class="page-label">Before Algebra' + (ans ? " · answers" : " —"), i = h.indexOf(lab); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Calendar", prompt: "What day comes after Sunday?", status: "introduction" }];
  const upto = (n, learn) => own.filter(c => c.stage <= n).map(c => ({ subject: c.deck, prompt: c.name, status: c.stage === learn ? "introduction" : "active" }));
  const only = (n) => own.filter(c => c.stage === n).map(c => ({ subject: c.deck, prompt: c.name, status: "introduction" }));
  const L56 = { kidName: "Mia", grade: "5th grade", notebookType: "lib56" }, L34 = { kidName: "Mia", grade: "4th grade", notebookType: "lib34" }, L78 = { kidName: "Mia", grade: "7th grade", notebookType: "lib78" }, L12 = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
  const guide = (g) => ((g.parent || "").match(/Before algebra — only[^<]*/) || [""])[0];
  const KIND = { pat: /go on with each pattern|numbers are missing in each pattern/, io: /use the rule to fill in each table|find the rule for each table\. Write it/, ord: /work each one out\. Parentheses first|one step at a time/, exp: /the long way|exponents come before/, wnum: /with numbers and signs/, wexp: /with its letter/,
    grid: /ordered pair for each point: across first, then up\.|put a dot at each point/, val: /find the value of each expression|fill in the table: find the value/, like: /put the like terms together/, dist: /multiply it out/, eq: /solve each equation/, ineq: /circle every number that makes it true/, rule: /fill in the table from the rule|find the rule for each table: what do you do to x/, grid4: /left and down are negative|put a dot at each point/ };
  const STAGE_KINDS = { 1: ["pat"], 2: ["io"], 3: ["ord"], 4: ["exp"], 5: ["wnum", "wexp"], 6: ["grid"], 7: ["val"], 8: ["like", "dist"], 9: ["eq", "ineq"], 10: ["rule", "grid4"] };
  const boxes = (pg) => pg.split('<div class="bfn-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const kindsOf = (pg) => boxes(pg).map(t => Object.keys(KIND).filter(k => KIND[k].test(t)));
  // a child on one stage only: the page has boxes of that stage's kinds and no other
  let good = true, why = [];
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(n => { ["week16", "week17"].forEach(wk => { const g = NB.generate("zed", ctx("zed", other.concat(only(n)), L56, wk)), pg = page(g.student), bx = boxes(pg);
    const fine = pg && bx.length >= 1 && bx.length <= 3 && bx.every(t => STAGE_KINDS[n].some(k => KIND[k].test(t)) && Object.keys(STAGE_KINDS).filter(m => Number(m) !== n && !(n === 6 && m === "10") && !(n === 10 && m === "6") && !(n === 2 && m === "10") && !(n === 10 && m === "2")).every(m => !STAGE_KINDS[m].some(k => KIND[k].test(t) && STAGE_KINDS[n].indexOf(k) < 0 && !STAGE_KINDS[n].some(k2 => KIND[k2].test(t))))) && !/NaN|undefined/.test(pg) && guide(g);
    if (!fine) { good = false; why.push(n + "/" + wk + ":" + bx.length); } }); });
  ok(good, "a child on one stage (each of the ten, two weeks): the 5th–6th notebook has a Before algebra page with one to three boxes, all of that stage's own kinds, and a line of answers on the grown-up's guide", why);
  { const g1 = NB.generate("zed", ctx("zed", other.concat(only(6)), L56)), g10 = NB.generate("zed", ctx("zed", other.concat(only(10)), L56));
    ok(page(g1.student).indexOf("\u22125") < 0 && !/four|negative/.test(text(page(g1.student))) && /\u22125/.test(page(g10.student)), "a child on stage 6 gets the first quarter of the grid only (no negative numbers); the four-part grid comes with stage 10's cards"); }
  { const g3 = NB.generate("zed", ctx("zed", other.concat(upto(3, 3)), L56)), t = text(page(g3.student));
    ok(/Parentheses first|one step at a time/.test(t) && !/exponent|letter|equation|ordered pair/.test(t), "a child learning stage 3 (stages 1–2 known): the stage being learned comes first, and nothing of a later stage is on the page", t.slice(0, 300)); }
  // the answers on the guide line: every "line of arithmetic = number" there is true, over many weeks
  { let bad = [], seen = 0; for (let wk = 1; wk <= 40; wk++) [3, 4, 7, 8, 9].forEach(n => { const g = NB.generate("zed", ctx("zed", only(n), L56, "week" + wk)), line = guide(g).replace(/&gt;/g, ">").replace(/\.$/, "");
      line.split(/[;·]|\(\d\)/).map(x => x.trim()).forEach(x => { let m;
        if ((m = /^([\d\s+−×÷()⁰¹²³⁴⁵⁶⁷⁸⁹]+) = ([\d,]+)$/.exec(x))) { seen++; if (calc(m[1]) !== Number(m[2].replace(/,/g, ""))) bad.push(x); }
        else if ((m = /^(\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]) = ([\d ×]+) = ([\d,]+)$/.exec(x))) { seen++; if (calc(m[1]) !== Number(m[3].replace(/,/g, "")) || calc(m[2]) !== calc(m[1])) bad.push(x); }
        else if ((m = /^(.+) = (\d+) when x = (\d+)$/.exec(x))) { seen++; if (calc(m[1], { x: Number(m[3]) }) !== Number(m[2])) bad.push(x); }
        else if ((m = /^(.+) = (.+): ([a-z]) = (\d+)$/.exec(x))) { seen++; const env = {}; env[m[3]] = Number(m[4]); if (calc(m[1], env) !== calc(m[2], env)) bad.push(x); }
        else if ((m = /^(\d*[a-z(][^=:]*) = ([^=:]+)$/.exec(x)) && n === 8) { seen++; if (![2, 7].every(v => { const env = {}; "amnxy".split("").forEach(k => { env[k] = v; }); return calc(m[1], env) === calc(m[2], env); })) bad.push(x); }
        else if ((m = /^([a-z]) (>|≥|≤) (\d+): ([\d, ]*)$/.exec(x))) { seen++; if (!m[4].split(", ").filter(Boolean).every(v => m[2] === ">" ? Number(v) > Number(m[3]) : m[2] === "≥" ? Number(v) >= Number(m[3]) : Number(v) <= Number(m[3]))) bad.push(x); } }); });
    ok(seen > 800 && !bad.length, "40 weeks of pages for stages 3, 4, 7, 8 and 9: every answer on the grown-up's line (" + seen + " of them) is right by this test's own arithmetic", bad.slice(0, 6)); }
  { let bad = []; for (let wk = 1; wk <= 40; wk++) [1, 2, 6, 10].forEach(n => { const g = NB.generate("zed", ctx("zed", only(n), L56, "week" + wk)), pg = page(g.student), line = guide(g); if (!pg || /NaN|undefined|−\d+ \(|, −\d+ \(/.test(line) || /NaN|undefined/.test(pg)) bad.push(n + "/" + wk); });
    ok(!bad.length, "40 weeks of pages for stages 1, 2, 6 and 10: always a page, never a broken number, and a pattern never goes below zero", bad.slice(0, 8)); }
  { const g = NB.generate("zed", ctx("zed", only(1), L56, "week20")), g2 = NB.generate("zed", ctx("zed", only(1), L56, "week20")), g3 = NB.generate("zed", ctx("zed", only(1), L56, "week21"));
    ok(J(g) === J(g2) && page(g.student) !== page(g3.student), "the same week always prints the same page; the next week has new numbers"); }
  // the page comes with the cards, in every library notebook, and nothing else changes
  [["5th–6th", L56], ["3rd–4th", L34], ["7th–8th", L78]].forEach(([nm, ex]) => { const g1 = NB.generate("zed", ctx("zed", other.concat(upto(2, 2)), ex)), g0 = NB.generate("zed", ctx("zed", other, ex)), pg = page(g1.student), ln = guide(g1), tg = page(NB.generate("zed", ctx("zed", other.concat(upto(2, 2)), Object.assign({ nbPageTags: true }, ex))).student);
    ok(pg && !page(g0.student) && g1.student.split(pg).join("") === g0.student && /<div class="page" data-nb-day="week" data-nb-name="Before algebra"/.test(tg) && ln && g1.parent.split(ln).length === 2, "the " + nm + " library notebook: the cards bring one Before algebra page (tagged “Before algebra” for the day menu and pages a day) and one guide line; taking the page out leaves the notebook as it was"); });
  ok(!page(NB.generate("zed", ctx("zed", other.concat(mf.map(c => ({ subject: "Math Facts", prompt: c.name, status: "active" }))), L56)).student), "Math Facts cards alone (a child on the Math Fluency Path, or Lincoln before his hook-up) make no page: the page needs this path's own cards");
  { const g1 = NB.generate("lincoln", ctx("lincoln", other.concat(upto(9, 9)))), g0 = NB.generate("lincoln", ctx("lincoln", other)), pg = page(g1.student), ans = page(g1.parent, true);
    ok(pg && ans && !page(g0.student) && !page(g0.parent, true) && boxes(pg).length === 3 && /answers, not for the child/.test(ans) && /Box 3\./.test(ans) && !/\{\{ln:|NaN|undefined/.test(pg + ans), "Lincoln's notebook: a Before algebra page in his own colours, and a grown-up page with the answers after his Companion");
    ok(g1.student.split(pg).join("") === g0.student && g1.parent.split(ans).length === 2 && g1.parent.replace(ans, "").replace(/\s+/g, " ") === g0.parent.replace(/\s+/g, " "), "…and taking those two pages out leaves his notebook as it was"); }
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", L12], ["zed", L34], ["zed", L56], ["zed", L78]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with none of its cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8) builds exactly as before");
  ok(["julian", "lucy", "ellis"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, upto(10, 10))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K notebook, Lucy's and Ellis's own notebooks have no Before algebra page (not built for them)"); }

console.log("\n7. The fixture");
ok(OLDHTML.indexOf("BEFOREALG") < 0 && !/bfa[A-Z]|BFA_|before_algebra/.test(OLDHTML) && FIX.out(OLDHTML) === OLDHTML && OLDHTML.length < HTML.length, "before_algebra_out.js takes every piece out of index.html (and leaves a tree without it alone)");
ok(OLDNB.indexOf("BEFOREALG") < 0 && !/bfn[A-Z]|bfnw|BFN_|bfa[A-Z]/.test(OLDNB) && FIX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
{ const chain = require("./test_fixtures/control_chain.js"), sw = fs.readFileSync(path.join(__dirname, "test_fixtures/story_words_out.js"), "utf8");
  ok(typeof FIX.controlChain === "string" && FIX.controlChain && (!chain.stripNew || chain.stripNew(HTML).indexOf("BEFOREALG") < 0) && sw.split('require("./before_algebra_out.js")').length === 3, "control_chain.js finds it by itself, and story_words_out.js takes it out first (the older path tests start there)"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🧩 ALGSTEPS — the Before Algebra Path goes on through 7th and 8th grade: stage 11 Square numbers and square roots (the
// 5th–6th catch-up), 12 Like terms with negatives, 13 Two-step equations, 14 Solving inequalities (7th), 15 Exponent rules,
// 16 Scientific notation, 17 Numbers that never end (8th), on an "Algebra Steps" drill deck, and the notebooks' Before algebra
// page following that drill with fourteen new kinds of box. Adrienne 2026-12-28, on the 7th–8th readiness check (the same
// steps as 3rd–4th and 5th–6th, lower-level gaps included, "let's get that rolling": the build list's piece 2), her rule
// 2026-12-18 (everything in the notebook comes from a unit that is on and feeds the drill; the notebook does not run ahead)
// and 2026-12-24 ("we actually need to merge these overlaps": a card another unit already has is shared).
// Made-up kids only. Run: node test_algebra_steps.js
//   1. index.html: one ALGSTEPS block, dated; the record grows to 17 stages and nothing that was there moves
//   2. every back worked out again by this test's own arithmetic
//   3. the shared Math Fluency cards
//   4. the pictures never show the answer
//   5. a new kid joins at stage 11 and 15; a family's copy gets the stages by Mom's tap; targeted writes only
//   6. the drill card: two lines of its own
//   7. the notebooks: the Before algebra page's new boxes — only the kinds the child has cards for, right answers for the
//      grown-up; a child with none of these cards prints exactly as before
//   8. the fixture: test_fixtures/algebra_steps_out.js takes ALGSTEPS out of both files
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = require("./test_fixtures/math_fill_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // ✍️ MATHFILL (2026-12-28, test_math_fill.js) adds its own boxes to the 7th–8th Ratios and Before algebra pages and uses the fill block's helpers by name: taken out first
const FIX = require("./test_fixtures/algebra_steps_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// ALGSTEPS_START", B = "// ALGSTEPS_END\n", BEND = "// BEFOREALG_END\n";
const slice = (src, from, to) => { const i = src.indexOf(from); return src.slice(i, src.indexOf(to, i) + to.length); };
function boot(src) {
  const end = src.indexOf(B) >= 0 ? src.indexOf(B) + B.length : src.indexOf(BEND) + BEND.length;   // the app before ends where BEFOREALG ends: this block sits right after it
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, unitStageFormOpen, unitStageFormSet, unitStageEnroll, suPlan, suPending,
      als: (typeof alsVis==="function") ? { alsVis, ALS_PICS, ALS_STAGES, alsDraw, alsSolve, alsPlain, alsSci, alsDec } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
// this test's own arithmetic (nothing below uses the app's bfaCalc or alsSolve): a card's line turned into JavaScript
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const unsup = (t) => Number(t.replace("⁻", "-").split("").map(c => c === "-" ? "-" : SUPS.indexOf(c)).join(""));
function calc(expr, env) {
  let s = String(expr).replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  s = s.replace(/√(\d+)/g, (m, n) => "(" + Math.sqrt(Number(n)) + ")");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "**" + m.split("").map(c => SUPS.indexOf(c)).join(""));
  s = s.replace(/(\d|[a-z]|\))(?=[a-z(])/g, "$1*").replace(/-\(/g, "-1*(").replace(/-([a-z])/g, "-1*$1").replace(/-(\d+)\*\*/g, "-1*$1**");
  if (!/^[\d a-z+\-*/().]+$/.test(s)) return NaN;
  const ks = Object.keys(env || {});
  try { return new Function(...ks, "return (" + s + ");")(...ks.map(k => env[k])); } catch (e) { return NaN; }
}
const num = v => (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-US");
const unnum = t => Number(String(t).replace(/,/g, "").replace("−", "-"));
const TRY = [-7, -2, 0, 3, 11];
const same = (a, b) => TRY.every(v => { const env = {}; "abcdkmnxy".split("").forEach(k => { env[k] = v; }); const p = calc(a, env), q = calc(b, env); return !isNaN(p) && p === q; });
const sciVal = t => { const m = /^([\d.]+) × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(t.replace(/․/g, ".")); return m ? [Number(m[1]), unsup(m[2])] : null; };
const close = (a, b) => Math.abs(a - b) <= Math.abs(b) * 1e-9;

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) === HTML.indexOf(BEND) + BEND.length, "one ALGSTEPS block, right after BEFOREALG (it wraps that block's registry row, so the row's own lines are untouched)");
ok(/2026-12-28/.test(blk) && /NOTES_app_blocks\.md § ALGSTEPS/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## ALGSTEPS/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(!/FRACPATH|muldiv_path|math_fluency_path|ratio_path/.test(blk), "the block names no other unit's id or block (older tests look for leftovers of those words)");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.before_algebra_path(), u0 = old.STARTER_UNITS.before_algebra_path(), K = w.als;
ok(u.id === "before_algebra_path" && u.starterVer === 2 && u0.starterVer === 1 && u.family === u0.family && J(u.flowAfter) === J(u0.flowAfter) && u.nbInsert === false && u.title === u0.title, "the same unit, starterVer 1 → 2 (a family's copy gets the stages by ＋ Add the new stages); its family and unit path are as they were");
const LABELS = ["Square numbers and square roots", "Like terms with negatives", "Two-step equations", "Solving inequalities", "Exponent rules", "Scientific notation", "Numbers that never end"];
ok(u.stages.length === 17 && J(u.stages.slice(0, 10)) === J(u0.stages) && J(u.stages.slice(10).map(s => [s.n, s.label, s.weeklyFrom])) === J(LABELS.map((l, i) => [11 + i, l, 0])), "17 stages: the ten that were there, unchanged, then 11–17 (the catch-up, 7th grade, 8th grade)", u.stages.slice(10).map(s => s.label));
ok(J(u.gradeStart) === J(Object.assign({}, u0.gradeStart, { "7": { stage: 11, what: "square numbers and square roots" }, "8": { stage: 15, what: "the exponent rules" } })), "the setup survey's grades: 5th and 6th as before; 7th starts at the catch-up stage, 8th at the exponent rules", u.gradeStart);
ok(J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J(u0.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy]).concat([["Algebra Steps", "flip", 2, "family"]])), "the four decks that were there, in their places, and one new flip deck at the end: Algebra Steps (two new cards at a time)");
ok(u0.decks.every((d, i) => J(u.decks[i].cards.slice(0, d.cards.length)) === J(d.cards)) && u.decks.slice(0, 3).every((d, i) => d.cards.length === u0.decks[i].cards.length), "every card the unit had is the same card in the same place (name, back, family, stage, order); its own three decks get no new card");
ok(u.desc.indexOf(u0.desc.replace("from 3rd grade to 6th.", "from 3rd grade to 8th.")) === 0 && u.desc.length > u0.desc.length && /Algebra Steps/.test(u.desc), "the description says 3rd grade to 8th and tells of the seven new stages");
const cards = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const fresh = cards.filter(c => c.stage >= 11), own = fresh.filter(c => c.deck === "Algebra Steps"), mfNew = fresh.filter(c => c.deck === "Math Facts"), st = n => own.filter(c => c.stage === n), pic = c => K.ALS_PICS[c.name];
const maxOld = Math.max(...[].concat(...u0.decks.map(d => d.cards.map(c => c.order))));
ok(cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)) && fresh.every(c => c.order > maxOld) && fresh.every(c => c.name && c.def && c.family && !/NaN|null|undefined|\?$/.test(c.def) && !/NaN|null|undefined/.test(c.name)), "every new card has a name, a back and a family, and is ordered after every card the unit had, in stage order");
ok(fresh.length === own.length + mfNew.length && own.length === u.decks[4].cards.length && J([11, 12, 13, 14, 15, 16, 17].map(n => st(n).length)) === J([30, 31, 31, 32, 31, 34, 41]) && own.length === 230 && mfNew.length === 26, "cards per stage on the Algebra Steps deck: 30, 31, 31, 32, 31, 34, 41 (230), and 26 shared Math Facts cards", [11, 12, 13, 14, 15, 16, 17].map(n => st(n).length));
{ const allOwn = [].concat(...u.decks.filter(d => d.key !== "Math Facts").map(d => d.cards.map(c => c.name)));
  ok(new Set(allOwn).size === allOwn.length && new Set(cards.map(c => c.deck + "|" + c.name)).size === cards.length && fresh.every(c => !/[.$#\[\]\/<]/.test(c.name)) && own.every(c => c.def.indexOf("<") < 0), "names unique across the path's own decks, legal keys, and no “<” on a card or its back (less than is written in words)", fresh.filter(c => /[.$#\[\]\/<]/.test(c.name)).map(c => c.name));
  const fams = {}; cards.filter(c => c.deck !== "Math Facts").forEach(c => { (fams[c.family] = fams[c.family] || new Set()).add(c.stage); });
  ok(Object.keys(fams).every(k => fams[k].size === 1), "a family name is used in one stage only, across all the path's own decks", Object.keys(fams).filter(k => fams[k].size > 1)); }
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "before_algebra_path").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "every other starter unit, every hook-up row (Lincoln's too) and every other How-to is unchanged");
{ const H = w.STARTER_HOWTO["Algebra Steps"]; ok(H && !old.STARTER_HOWTO["Algebra Steps"] && H.main.length <= 240 && H.kid.length <= 240, "the Algebra Steps How-to fits the box", H && H.main.length); }

console.log("\n2. The backs, worked out here from each card's own words");
{ const sq = st(11).filter(c => /^Is \d+ a square number\?$/.test(c.name)), dots = st(11).filter(c => /^How many dots/.test(c.name)), side = st(11).filter(c => /^A square has an area of/.test(c.name)), btw = st(11).filter(c => /^Which two whole numbers is √/.test(c.name));
  ok(sq.length === 4 && sq.every(c => { const n = Number(/\d+/.exec(c.name)[0]), r = Math.round(Math.sqrt(n)); return (r * r === n) === /^Yes/.test(c.def) && (c.def.match(/(\d+) × (\d+) = (\d+)/g) || []).every(x => { const m = /(\d+) × (\d+) = (\d+)/.exec(x); return m[1] === m[2] && m[1] * m[2] === Number(m[3]); }); }) && sq.filter(c => /^Yes/.test(c.def)).length === 2, "is it a square number: Yes only when it is, and every multiplication on the back is true");
  ok(dots.length === 3 && dots.every(c => { const n = Number(/(\d+) rows/.exec(c.name)[1]); return c.def === n * n + " · " + n + "²" && J(pic(c)) === J(["dots", n]); }) && side.length === 3 && side.every(c => { const a = Number(/area of (\d+)/.exec(c.name)[1]); return c.def === Math.sqrt(a) + " units · √" + a && Number.isInteger(Math.sqrt(a)); }), "a square of dots and the side of a square: n rows of n is n², and the side is the square root of the area");
  ok(btw.length === 7 && btw.every(c => { const n = Number(/√(\d+)/.exec(c.name)[1]), m = /^(\d+) and (\d+) · (\d+)² = (\d+) and (\d+)² = (\d+)$/.exec(c.def); return m && Number(m[2]) === Number(m[1]) + 1 && m[1] * m[1] < n && n < m[2] * m[2] && m[3] * m[3] === Number(m[4]) && m[5] * m[5] === Number(m[6]); }), "between two whole numbers: the root really lies between the two, and never on one of them");
  const ar = st(11).filter(c => /^[\d\s+−×÷()²√]+$/.test(c.name));
  ok(ar.length === 5 && ar.every(c => /√/.test(c.name) && c.def.split(" · ")[0] === num(calc(c.name)) && Number.isInteger(calc(c.name)) && c.name.indexOf("=") < 0) && own.find(c => c.name === "What is √25 × √25?").def.indexOf("25 ·") === 0, "a line of arithmetic with a square root: its back starts with the answer this test works out for itself"); }
{ const sim = st(12).filter(c => /^Simplify /.test(c.name)), mo = st(12).filter(c => /^Multiply it out: /.test(c.name)), fac = st(12).filter(c => /^Take out the common factor: /.test(c.name));
  ok(sim.length === 14 && sim.every(c => same(c.name.replace("Simplify ", ""), c.def) && c.def.length < c.name.length - 9 && c.def.indexOf("(") < 0 && (c.def.match(/[a-z]/g) || []).length <= 1) && sim.filter(c => /^−/.test(c.def)).length >= 4, "like terms with negatives: each back equals its card's expression for every number tried (numbers below zero too), with one letter term at most and no parentheses", sim.filter(c => !same(c.name.replace("Simplify ", ""), c.def)).map(c => c.name + " → " + c.def));
  ok(mo.length === 6 && mo.every(c => same(c.name.replace("Multiply it out: ", ""), c.def) && c.def.indexOf("(") < 0) && mo.filter(c => /: −/.test(c.name)).length === 5 && fac.length === 5 && fac.every(c => { const m = /^(−?\d+)\((.+)\)$/.exec(c.def), inner = m && m[2].match(/\d+/g).map(Number); const g = (a, b) => b ? g(b, a % b) : a; return m && same(c.name.replace("Take out the common factor: ", ""), c.def) && (inner.length < 2 || g(inner[0], inner[1]) === 1); }), "multiplying out with a negative in front, and common factors: equal for every number tried; the factor taken out is the greatest one"); }
{ const sv = own.filter(c => /^Solve [^>≥≤]+$/.test(c.name));
  ok(sv.length === 23 && sv.every(c => c.stage === 13 && (() => { const eq = c.name.replace("Solve ", "").split(" = "), m = /^([a-z]) = (−?[\d,]+)( · .+)?$/.exec(c.def), env = {}, e2 = {}, e3 = {}; if (!m || eq.length !== 2) return false; const v = unnum(m[2]); env[m[1]] = v; e2[m[1]] = v + 1; e3[m[1]] = v - 1;
    return calc(eq[0], env) === calc(eq[1], env) && calc(eq[0], e2) !== calc(eq[1], e2) && calc(eq[0], e3) !== calc(eq[1], e3); })()) && sv.filter(c => / = −/.test(c.def)).length === 6, "equations (23, six with an answer below zero): the number on the back makes the card's equation true, and its neighbours do not", sv.map(c => c.name + " → " + c.def));
  const sto = st(13).filter(c => c.family === "Stories into two-step equations");
  ok(sto.length === 4 && sto.every(c => { const m = /^(.+) = (.+), so ([a-z]) = (\d+)$/.exec(c.def), env = {}; if (!m) return false; env[m[3]] = Number(m[4]); return calc(m[1], env) === calc(m[2], env); }) && J(sto.map(c => c.def.split("so ")[1])) === J(["h = 3", "n = 5", "x = 15", "w = 10"]), "stories into two-step equations: the equation fits the story and its answer is right (3 hours, 5 dollars, 15, 10 weeks)"); }
{ // an inequality's back, read back as a rule on whole numbers
  const rule = t => { let m; if ((m = /^([a-z]) (>|≥|≤) (−?[\d,]+)$/.exec(t))) return [m[1], m[2], unnum(m[3])]; if ((m = /^([a-z]) is less than (−?[\d,]+)$/.exec(t))) return [m[1], "<", unnum(m[2])]; return null; };
  const holds = (v, sg, b) => sg === ">" ? v > b : sg === "≥" ? v >= b : sg === "≤" ? v <= b : v < b;
  const isv = own.filter(c => /^Solve .+ (>|≥|≤) /.test(c.name));
  ok(isv.length === 14 && isv.every(c => { const m = /^Solve (.+) (>|≥|≤) (−?\d+)$/.exec(c.name), r = rule(c.def.split(" · ")[0]); if (!m || !r) return false;
    for (let v = -40; v <= 60; v++) { const env = {}; env[r[0]] = v; if (holds(calc(m[1], env), m[2], unnum(m[3])) !== holds(v, r[1], r[2])) return false; } return true; }) && isv.every(c => c.stage === 14), "inequalities (14): for every whole number from −40 to 60, the card's inequality is true exactly when the back's is", isv.map(c => c.name + " → " + c.def));
  const flip = isv.filter(c => /^Solve (−|10 − )/.test(c.name));
  ok(flip.length === 4 && flip.every(c => /flips the sign/.test(c.def) && (() => { const m = /^Solve .+ (>|≥|≤) /.exec(c.name), r = rule(c.def.split(" · ")[0]); return (m[1] === ">" && r[1] === "<") || (m[1] === "≥" && r[1] === "≤") || (m[1] === "≤" && r[1] === "≥"); })()) && isv.filter(c => flip.indexOf(c) < 0).every(c => { const m = /^Solve .+ (>|≥|≤) /.exec(c.name); return rule(c.def.split(" · ")[0])[1] === m[1]; }), "dividing by a negative flips the sign on the back (four cards); on every other card the sign stays as it was");
  const nl = st(14).filter(c => /^Which does the number line show: /.test(c.name));
  ok(nl.length === 6 && nl.every(c => { const p = pic(c), good = rule(c.def.split(" · ")[0]), m = /show: (.+) or (.+)\?$/.exec(c.name), a = rule(m[1]), b = rule(m[2]); if (!p || !good || !a || !b) return false;
    return p[0] === "nline" && p[3] === good[2] && p[1] === p[3] - 4 && p[2] === p[3] + 4 && p[4] === (good[1] === "≥" || good[1] === "≤") && p[5] === ((good[1] === ">" || good[1] === "≥") ? 1 : -1) && [a, b].some(x => J(x) === J(good)) && [a, b].some(x => J(x) !== J(good) && x[2] === good[2]); }) && new Set(nl.map(c => J(pic(c).slice(4)))).size === 4 && nl.filter(c => c.def.split(" · ")[0] === /show: (.+) or /.exec(c.name)[1]).length === 3, "the number line cards: the back is what the card's own line really shows (open or filled, left or right; all four ways), and the right answer comes first on half of them");
  const sol = st(14).filter(c => /^Is −?\d+ a solution of /.test(c.name));
  ok(sol.length === 5 && sol.every(c => { const m = /^Is (−?\d+) a solution of (.+) (>|≥|≤) (−?\d+)\?$/.exec(c.name), env = {}; env[(m[2].match(/[a-z]/))[0]] = unnum(m[1]); const v = calc(m[2], env); return holds(v, m[3], unnum(m[4])) === /^Yes/.test(c.def) && c.def.indexOf("comes to " + num(v)) > 0 && (v !== unnum(m[4]) || /equal (counts|does not count)/.test(c.def)) && !(m[3] === ">" && /equal counts/.test(c.def)); }), "is it a solution: Yes only when the number really works, with the left side worked out on the back (equal counts only for ≥ and ≤)", sol.map(c => c.name + " → " + c.def));
  const sto = st(14).filter(c => c.family === "Stories into inequalities");
  ok(sto.length === 3 && sto.every(c => { const m = /^(.+) (>|≥|≤) ([\d,]+), so (.+)$/.exec(c.def), r = m && rule(m[4]); if (!r) return false; for (let v = 0; v <= 40; v++) { const env = {}; env[r[0]] = v; if (holds(calc(m[1], env), m[2], unnum(m[3])) !== holds(v, r[1], r[2])) return false; } return true; }), "stories into inequalities: the inequality on the back and its answer agree for every number tried"); }
{ const one = st(15).filter(c => /^Write .+ as one power$/.test(c.name));
  const val = (t, x) => { let s = t.replace(/×/g, "*").replace(/÷/g, "/").replace(/\s+/g, "").replace(/x/g, "(" + x + ")"); s = s.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "**(" + unsup(m) + ")"); return new Function("return (" + s + ");")(); };
  ok(one.length === 17 && one.every(c => { const lhs = /^Write (.+) as one power$/.exec(c.name)[1], rhs = c.def.split(" · ")[0].split(" = ")[0]; return /^(\d+|x)[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(rhs) && [2, 3].every(x => close(val(lhs, x), val(rhs, x))); }) && one.filter(c => /⁻/.test(c.def.split(" · ")[0])).length === 2, "exponent rules (17 cards): the one power on the back is worth the same as the card's line (multiplying, dividing, a power of a power; two come out negative)", one.map(c => c.name + " → " + c.def));
  ok(one.every(c => { const d = c.def.split(" · ")[0].split(" = "); return d.length === 1 || (/¹$/.test(d[0]) && d[1] === d[0].slice(0, -1)); }), "…and a first power is also written plain (6¹ = 6)");
  const neg = st(15).filter(c => /without a negative exponent$/.test(c.name));
  ok(neg.length === 4 && neg.every(c => { const m = /^Write (\d+)⁻([¹²³⁴⁵⁶⁷⁸⁹]) without/.exec(c.name), b = Number(m[1]), e = SUPS.indexOf(m[2]); return c.def === "1 over " + b + SUPS[e] + " · that is 1 over " + num(Math.pow(b, e)); }), "negative exponents: one over the power, and what that power comes to");
  ok(st(15).filter(c => /^What is \d+⁰\?$/.test(c.name)).every(c => c.def === "1") && own.find(c => c.name === "Is 2³ × 3² the same as 6⁵?").def.indexOf("= " + calc("2³ × 3²")) > 0 && own.find(c => c.name === "Is 2³ + 2⁴ the same as 2⁷?").def.indexOf("= " + calc("2³ + 2⁴")) > 0, "the zero power is 1; the two “is it the same” cards show the true amount (72 and 24)"); }
{ const to = st(16).filter(c => /^Write .+ in scientific notation$/.test(c.name)), from = st(16).filter(c => /^Write .+ as a plain number$/.test(c.name));
  ok(to.length === 10 && to.every(c => { const p = Number(/^Write (.+) in scientific/.exec(c.name)[1].replace(/,/g, "").replace(/․/g, ".")), s = sciVal(c.def); return s && s[0] >= 1 && s[0] < 10 && close(s[0] * Math.pow(10, s[1]), p); }) && to.filter(c => /⁻/.test(c.def)).length === 4, "into scientific notation (ten, four of them small numbers): a number from 1 up to 10 times a power of ten, worth exactly the card's number");
  ok(from.length === 8 && from.every(c => { const s = sciVal(/^Write (.+) as a plain/.exec(c.name)[1]); return s && close(Number(c.def.replace(/,/g, "")), s[0] * Math.pow(10, s[1])) && !/e/i.test(c.def); }) && from.filter(c => /^0\./.test(c.def)).length === 3, "back to a plain number (eight, three of them small): the back is worth exactly the card's number, written out in full");
  const big = st(16).filter(c => /^Which is bigger: /.test(c.name));
  ok(big.length === 4 && big.every(c => { const m = /^Which is bigger: (.+) or (.+)\?$/.exec(c.name), a = sciVal(m[1]), b = sciVal(m[2]), win = sciVal(c.def.split(" · ")[0]), va = a[0] * Math.pow(10, a[1]), vb = b[0] * Math.pow(10, b[1]); return close(win[0] * Math.pow(10, win[1]), Math.max(va, vb)) && va !== vb; }) && big.filter(c => sciVal(c.def.split(" · ")[0])[0] < sciVal(/: (.+) or /.exec(c.name)[1])[0]).length >= 2, "which is bigger: the back names the one that really is (twice it is the one with the smaller front number)");
  const md = st(16).filter(c => /^\(.+\) [×÷] \(.+\)$/.test(c.name));
  ok(md.length === 6 && md.every(c => { const m = /^\((.+)\) ([×÷]) \((.+)\)$/.exec(c.name), a = sciVal(m[1]), b = sciVal(m[3]), want = m[2] === "×" ? a[0] * b[0] * Math.pow(10, a[1] + b[1]) : a[0] / b[0] * Math.pow(10, a[1] - b[1]), steps = c.def.split(" · ")[0].split(" = "), last = sciVal(steps[steps.length - 1]);
    return steps.every(s2 => { const v = sciVal(s2); return v && close(v[0] * Math.pow(10, v[1]), want); }) && last[0] >= 1 && last[0] < 10; }), "multiplying and dividing in scientific notation: every step on the back is worth the true answer, and the last one is in scientific notation");
  ok(own.find(c => /^About how many times as big/.test(c.name)).def.indexOf(num(8e6 / 2e4) + " times") === 0, "about how many times as big: 8 × 10⁶ is 400 times 2 × 10⁴"); }
{ const SUB = "₀₁₂₃₄₅₆₇₈₉", fr = t => { const m = /([⁰¹²³⁴⁵⁶⁷⁸⁹]+)⁄([₀₁₂₃₄₅₆₇₈₉]+)/.exec(t); return m ? [Number(m[1].split("").map(c => SUPS.indexOf(c)).join("")), Number(m[2].split("").map(c => SUB.indexOf(c)).join(""))] : null; };
  const ends = d => { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }, gcd = (a, b) => b ? gcd(b, a % b) : a;
  const dec = st(17).filter(c => /^What is .+ as a decimal\?$/.test(c.name) || /end or repeat as a decimal\?$/.test(c.name));
  ok(dec.length === 8 && dec.every(c => { const f = fr(c.name), m = /(\d+\.\d+)(…)?/.exec(c.def), e = ends(f[1] / gcd(f[0], f[1])); return m && Math.abs(Number(m[1]) - f[0] / f[1]) < Math.pow(10, -(m[1].length - 3)) && !!m[2] === !e && (e ? /it ends|It ends/.test(c.def) : /it repeats|It repeats/.test(c.def)) && (e ? Number(m[1]) === f[0] / f[1] : true); }) && dec.filter(c => /…/.test(c.def)).length === 6, "fractions as decimals (eight): the digits are the fraction's own, and “it ends” or “it repeats” is right by the bottom number's factors", dec.map(c => c.name + " → " + c.def));
  ok(J(fr(own.find(c => /^What fraction is 0․777…\?$/.test(c.name)).def)) === J([7, 9]), "0.777… is seven ninths");
  const rat = st(17).filter(c => / rational or irrational\?$/.test(c.name));
  ok(rat.length === 7 && rat.every(c => { const t = /^Is (.+) rational/.exec(c.name)[1], root = /^√(\d+)$/.exec(t), irr = t === "π" || !!(root && !Number.isInteger(Math.sqrt(Number(root[1])))); return irr === /^Irrational/.test(c.def) && /^(Rational|Irrational): /.test(c.def); }) && rat.filter(c => /^Irrational/.test(c.def)).length === 3, "rational or irrational (seven): irrational only for π and the root of a number that is not a square");
  const near = st(17).filter(c => /^Which whole number is √\d+ closest to\?$/.test(c.name)), tenth = st(17).filter(c => /to one decimal place\?$/.test(c.name)), bg = st(17).filter(c => /^Which is bigger: √/.test(c.name));
  ok(near.length === 5 && near.every(c => { const n = Number(/√(\d+)/.exec(c.name)[1]), r = Number(c.def.split(" · ")[0]); return Math.abs(Math.sqrt(n) - r) < 0.5 && (c.def.match(/(\d+)² = (\d+)/g) || []).length === 2 && c.def.match(/(\d+)² = (\d+)/g).every(x => { const m = /(\d+)² = (\d+)/.exec(x); return m[1] * m[1] === Number(m[2]); }); }) &&
    tenth.length === 4 && tenth.every(c => { const n = Number(/√(\d+)/.exec(c.name)[1]); return Math.abs(Number(c.def) - Math.sqrt(n)) <= 0.05 && /^\d\.\d$/.test(c.def); }) &&
    bg.length === 3 && bg.every(c => { const m = /√(\d+) or (\d+)\?$/.exec(c.name), win = c.def.split(" · ")[0]; return (Math.sqrt(Number(m[1])) > Number(m[2])) === (win === "√" + m[1]) && (win === "√" + m[1] || win === m[2]) && c.def.indexOf(m[2] + " is √" + m[2] * m[2]) > 0; }), "about how big is the root: the closest whole number, the root to one decimal place and which is bigger are all right");
  ok(own.find(c => /^Put in order from least to greatest: /.test(c.name)).def === "π, √10, 4" && Math.PI < Math.sqrt(10) && Math.sqrt(10) < 4, "π, √10, 4 really is least to greatest");
  const two = st(17).filter(c => /^What are the two solutions of x² = \d+\?$/.test(c.name));
  ok(two.length === 3 && two.every(c => { const n = Number(/= (\d+)/.exec(c.name)[1]), m = /^(\d+) and −(\d+)$/.exec(c.def); return m && m[1] === m[2] && m[1] * m[1] === n; }) && own.find(c => c.name === "What is ∛1,000?").def.indexOf("10 ·") === 0 && own.find(c => /^A cube holds 27/.test(c.name)).def.indexOf("3 units") === 0 && own.find(c => c.name === "What is the solution of x³ = 8?").def.indexOf("2 ·") === 0, "two answers and cube roots: both square roots are given, and 10³, 3³ and 2³ are 1,000, 27 and 8"); }

console.log("\n3. Shared cards (one card, credit in both places)");
{ const mfp = w.STARTER_UNITS.math_fluency_path().decks.find(d => d.key === "Math Facts"), th = n => mfp.cards.find(c => c.name === n);
  const WANT = ["13²", "14²", "15²"].concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(n => "√" + n * n), ["10⁻¹", "10⁻²", "10⁻³"], [1, 2, 3, 4, 5].map(n => "∛" + n * n * n));
  ok(J(mfNew.map(c => c.name)) === J(WANT) && mfNew.every(c => th(c.name) && th(c.name).def === c.def && th(c.name).family === c.family && th(c.name).stage === 8), "26 Math Facts cards are Math Fluency stage 8's own (same deck, name, back and family): 13² to 15² and the square roots, the negative powers of ten, the cube roots", mfNew.map(c => c.name));
  ok(mfNew.every(c => c.stage === (/^(1[345]²|√\d+)$/.test(c.name) ? 11 : /^10⁻/.test(c.name) ? 15 : 17)) && mfNew.filter(c => /^√/.test(c.name)).every(c => Number(c.def) * Number(c.def) === Number(c.name.slice(1))) && mfNew.filter(c => /^∛/.test(c.name)).every(c => Math.pow(Number(c.def), 3) === Number(c.name.slice(1))), "the squares and square roots are in stage 11, the negative powers in stage 15, the cube roots in stage 17, and each back is right");
  const mfAll = u.decks.find(d => d.key === "Math Facts").cards.map(c => c.name);
  ok(new Set(mfAll).size === mfAll.length && mfAll.length === u0.decks.find(d => d.key === "Math Facts").cards.length + 26, "no Math Facts card is on the path twice (a card stage 4 already holds is left where it is)");
  const their = new Set([].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "before_algebra_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => (d.cards || []).map(c => d.key + "|" + c.name).concat([d.key + "|"]))); } catch (e) { return []; } })));
  ok(!their.has("Algebra Steps|") && fresh.filter(c => their.has(c.deck + "|" + c.name)).every(c => c.deck === "Math Facts" && th(c.name)), "no other ready-made unit has an Algebra Steps deck, and the only new cards in common with another unit are those 26"); }

console.log("\n4. The pictures never show the answer");
ok(own.filter(pic).length === 9 && own.filter(pic).every(c => { const v = K.alsVis(c.name); return v && /<svg /.test(v) && !/NaN|undefined/.test(v); }) && K.alsVis("Red") === "" && K.alsVis(null) === "" && K.alsVis("√49") === "" && K.alsVis("Solve 4x + 7 = 31") === "", "nine pictured cards (six number lines, three squares of dots) each draw; any other card draws nothing");
ok(own.filter(c => pic(c) && pic(c)[0] === "nline").every(c => { const p = pic(c), t = text(K.alsVis(c.name)).split(" "), axis = []; for (let v = p[1]; v <= p[2]; v++) axis.push(num(v)); return J(t) === J(axis); }), "a number line writes only the numbers under it (never the inequality)");
ok(own.filter(c => pic(c) && pic(c)[0] === "dots").every(c => { const v = K.alsVis(c.name); return text(v) === "" && v.split("<circle").length - 1 === pic(c)[1] * pic(c)[1]; }), "a square of dots has n rows of n dots and no writing");
ok(K.alsDraw(["nline", -2, 6, null, false, 0], 200).indexOf("<circle") < 0 && K.alsDraw(["what"], 200) === "", "a bare number line (for the notebook) has no circle; an unknown picture draws nothing");

console.log("\n5. A new kid joins; a family's copy catches up");
const WR = /^(mastery\/kid[a-d](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/(before_algebra_path|math_fluency_path)\/(kidStage|enrolled)\/kid[a-d])$/;
{ w.G.unitStudies.before_algebra_path = u; w.G.unitStudies.math_fluency_path = w.STARTER_UNITS.math_fluency_path(); const md = w.G.masteryData;
  const join = (unit, kid, stage) => { w.G.writes.length = 0; w.unitStageFormOpen(unit, kid); w.unitStageFormSet("stage", String(stage)); w.unitStageEnroll(); };
  join("before_algebra_path", "kida", 11);
  const a = md.kida || [];
  ok(J(a.filter(i => i.subject === "Algebra Steps").map(i => i.prompt)) === J(["What is a square number?", "How many dots are in a square with 3 rows of 3?"]) && J(a.filter(i => i.subject === "Math Facts").map(i => [i.prompt, i.answer])) === J([["13²", "169"], ["14²", "196"], ["15²", "225"]]) && a.every(i => i.status === "introduction" && (i.subject === "Algebra Steps" || i.subject === "Math Facts")) && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "stage 11 (a 7th grader): the first two Algebra Steps cards and the first three shared Math Facts cards start learning; nothing from the stages in front; targeted writes only", a.map(i => i.subject + ":" + i.prompt));
  ok(((md.kida_settings || {}).cat_modes || {})["Algebra Steps"] === "flip" && Object.values((md.kida_settings || {}).definitions || {}).indexOf("A whole number times itself: 5 × 5 = 25") >= 0 && J(((md.kida_settings || {}).cat_instructions || {})["Algebra Steps"]) === J(w.STARTER_HOWTO["Algebra Steps"].main), "Algebra Steps is a flip deck with its backs saved, and its How-to rides along to the drill");
  join("before_algebra_path", "kidb", 15);
  const b = md.kidb || [];
  ok(J(b.filter(i => i.subject === "Algebra Steps").map(i => i.prompt)) === J(["What do you do with the exponents when you multiply powers of the same base?", "Write 2³ × 2⁴ as one power"]) && b.filter(i => i.subject === "Math Facts").every(i => /^10⁻/.test(i.prompt)) && w.G.writes.every(x => WR.test(x[1])), "stage 15 (an 8th grader): the first two exponent-rule cards start, with the negative powers of ten", b.map(i => i.subject + ":" + i.prompt)); }
{ // a family that added the unit before today: its copy is the old record, with a child on stage 9
  const f = boot(HTML), copy = JSON.parse(J(u0)); copy.kidStage = { kidc: { stage: 9 } }; copy.enrolled = { kidc: true }; f.G.unitStudies.before_algebra_path = copy;
  f.G.masteryData.kidc = copy.decks[1].cards.filter(c => c.stage === 9).slice(0, 4).map(c => ({ subject: "Before Algebra", prompt: c.name, status: "active" }));
  const before = J(f.G.masteryData), pend = f.suPending(copy), P = f.suPlan("before_algebra_path", 1700000000000);
  ok(pend && pend.cards === 256 && pend.stages === 7, "＋ Add the new stages shows on a family's older copy: 256 new cards, 7 new stages", pend);
  ok(P.ok && P.writes.every(x => /^unitStudies\/before_algebra_path\/(decks\/4|decks\/3\/cards\/\d+|stages\/\d+|starterVer)$/.test(x.path)) && P.writes.filter(x => x.path === "unitStudies/before_algebra_path/decks/4" && x.value.key === "Algebra Steps" && x.value.cards.length === 230).length === 1 && P.writes.filter(x => /decks\/3\/cards\//.test(x.path)).length === 26 && P.writes.filter(x => /\/stages\//.test(x.path)).length === 7 && P.writes[P.writes.length - 1].value === 2, "Mom's plan adds the Algebra Steps deck whole, the 26 shared cards after the Math Facts cards already there, the seven stages and the version mark: nothing else", P.ok ? P.writes.filter(x => !/^unitStudies\/before_algebra_path\/(decks\/4|decks\/3\/cards\/\d+|stages\/\d+|starterVer)$/.test(x.path)).map(x => x.path) : P.why);
  ok(P.ok && !P.writes.some(x => /^mastery\//.test(x.path)) && J(f.G.masteryData) === before && f.G.writes.length === 0, "…no child's list is written (a child on stage 9 gets the new cards when they reach stage 11), and making the plan writes nothing"); }

console.log("\n6. The drill card");
ok(once(HTML, `    if(!bigVis&&cat==="Algebra Steps"&&typeof alsVis==="function") bigVis=alsVis(it.prompt)||"";`) && OLDHTML.indexOf("alsVis") < 0 && HTML.indexOf(`bigVis=alsVis(`) > HTML.indexOf(`bigVis=bfaVis(`), "the picture: an Algebra Steps card shows its number line or square of dots (its own line, after the path's first one)");
ok(once(HTML, '(cat==="Algebra Steps"&&_catMode==="flip"&&!!_vocabDef)||') && OLDHTML.indexOf('cat==="Algebra Steps"') < 0 && HTML.split("\n").filter(l => l.indexOf("const _learnFlip=") >= 0).length === 1 && HTML.split("\n").find(l => l.indexOf("const _learnFlip=") >= 0).indexOf('(cat==="Algebra Steps"') > 0, "the answer-card line: a flip Algebra Steps card with a back counts as an answer card (so its hint says “tap to see the answer” and its back shows plain)");

console.log("\n7. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_ALGSTEPS_START"), END = "  // NB_ALGSTEPS_END\n", e = NBSRC.indexOf(END), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_ALGSTEPS_START") && a === NBSRC.indexOf("  // NB_BEFOREALG_END\n") + "  // NB_BEFOREALG_END\n".length && /2026-12-28/.test(nblk) && !FB.test(nblk), "notebooks.js: one NB_ALGSTEPS block, right after NB_BEFOREALG, dated, writes nothing");
  const draw = (s) => { const i = s.indexOf("// ALSDRAW_START"), j = s.indexOf("// ALSDRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// ALSDRAW_START") && once(NBSRC, "// ALSDRAW_START"), "the drawings (the number line and the square of dots) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay|swk|v34[A-Z]|FRACPATH/.test(nblk), "the block keeps clear of the words older notebook tests look for");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h, ans) => { const lab = '<div class="page-label">Before Algebra' + (ans ? " · answers" : " —"), i = h.indexOf(lab); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Calendar", prompt: "What day comes after Sunday?", status: "introduction" }];
  const allOwn = cards.filter(c => c.deck !== "Math Facts");
  const only = (n) => allOwn.filter(c => c.stage === n).map(c => ({ subject: c.deck, prompt: c.name, status: "introduction" }));
  const upto = (n, learn) => allOwn.filter(c => c.stage <= n).map(c => ({ subject: c.deck, prompt: c.name, status: c.stage === learn ? "introduction" : "active" }));
  const L78 = { kidName: "Mia", grade: "7th grade", notebookType: "lib78" }, L56 = { kidName: "Mia", grade: "6th grade", notebookType: "lib56" }, L34 = { kidName: "Mia", grade: "4th grade", notebookType: "lib34" }, L12 = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
  const guide = (g) => ((g.parent || "").match(/Before algebra — only[^<]*/) || [""])[0].replace(/&gt;/g, ">");
  const KIND = { sqn: /write each square number\. Then circle/, sqr: /write each square root: what number times itself/, sqb: /is between two whole numbers\. Write them/, like2: /Watch the signs: a minus in front of parentheses/, eq2: /solve each equation in two steps|solve each equation\. Then check/, ineq2: /Then draw it on the number line/,
    exm: /When you multiply powers of the same base/, exd: /When you divide powers of the same base/, exw: /A power raised to a power/, sci: /write each number in scientific notation/, scib: /write each one as a plain number/, scis: /small numbers: a negative exponent/, irr: /write R under each rational number/, near: /which whole number is each square root closest to/ };
  const STAGE_KINDS = { 11: ["sqn", "sqr", "sqb"], 12: ["like2"], 13: ["eq2"], 14: ["ineq2"], 15: ["exm", "exd", "exw"], 16: ["sci", "scib", "scis"], 17: ["irr", "near"] };
  const boxes = (pg) => pg.split('<div class="bfn-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const kindsOf = (pg) => boxes(pg).map(t => Object.keys(KIND).filter(k => KIND[k].test(t)));
  let good = true, why = [];
  [11, 12, 13, 14, 15, 16, 17].forEach(n => ["week16", "week17", "week18"].forEach(wk => { const g = NB.generate("zed", ctx("zed", other.concat(only(n)), L78, wk)), pg = page(g.student), ks = kindsOf(pg);
    const fine = pg && ks.length >= 1 && ks.length <= 3 && ks.every(k => k.length === 1 && STAGE_KINDS[n].indexOf(k[0]) >= 0) && boxes(pg).every(t => /From my Algebra Steps drill/.test(t)) && !/NaN|undefined/.test(pg) && guide(g) && !/NaN|undefined/.test(guide(g));
    if (!fine) { good = false; why.push(n + "/" + wk + ":" + J(ks)); } }));
  ok(good, "a child on one stage (each of the seven, three weeks): the 7th–8th notebook's Before algebra page has one to three boxes, all of that stage's own kinds, and a line of answers on the grown-up's guide", why);
  ok(Object.keys(STAGE_KINDS).every(n => { const seen = {}; for (let wk = 1; wk <= 8; wk++) kindsOf(page(NB.generate("zed", ctx("zed", only(Number(n)), L78, "week" + wk)).student)).forEach(k => { seen[k[0]] = 1; }); return STAGE_KINDS[n].every(k => seen[k]); }), "over eight weeks every one of the fourteen new kinds of box is printed for the stage it belongs to");
  { // the kind comes with its own cards: the first cards of a stage bring only their own box
    const first = (n, fam) => allOwn.filter(c => c.stage === n && c.family === fam).map(c => ({ subject: c.deck, prompt: c.name, status: "introduction" }));
    const k1 = kindsOf(page(NB.generate("zed", ctx("zed", first(11, "Square numbers"), L78)).student)), k2 = kindsOf(page(NB.generate("zed", ctx("zed", first(16, "Big numbers into scientific notation"), L78)).student)), k3 = kindsOf(page(NB.generate("zed", ctx("zed", first(15, "Multiplying powers"), L78)).student));
    ok(J(k1) === J([["sqn"]]) && J(k2) === J([["sci"]]) && J(k3) === J([["exm"]]), "the page does not run ahead inside a stage: square-number cards bring the square-number box only (no roots yet), big-number cards the first scientific notation box only, multiplying powers that box only", [k1, k2, k3]);
    ok(!page(NB.generate("zed", ctx("zed", first(12, "Words for terms").concat(first(13, "Undo in order"), first(16, "What scientific notation is")), L78)).student), "cards that are rules in words alone make no box (so no page)"); }
  { const g = NB.generate("zed", ctx("zed", other.concat(upto(13, 13)), L78)), ks = kindsOf(page(g.student));
    ok(ks.length === 3 && ks[0][0] === "eq2" && ks.every(k => k.length === 1) && boxes(page(g.student)).every(t => !/scientific|rational|number line/.test(t)), "a child learning stage 13 (the stages before it known): two-step equations come first, and nothing of a later stage is on the page", ks); }
  // the answers on the guide line, over many weeks, by this test's own arithmetic
  { let bad = [], seen = 0; const cnt = {};
    for (let wk = 1; wk <= 40; wk++) [11, 12, 13, 14, 15, 16, 17].forEach(n => { const g = NB.generate("zed", ctx("zed", only(n), L78, "week" + wk)), line = guide(g).replace(/\.$/, ""), body = line.slice(line.indexOf("box by box:") + 11);
      body.split(/; \(\d\) | \(1\) /).filter(Boolean).forEach(bx => bx.split(" · ").map(x => x.trim()).forEach(x => { let m, hit = "";
        if ((m = /^(\d+)² = (\d+)$/.exec(x))) { hit = "sq"; if (m[1] * m[1] !== Number(m[2])) bad.push(x); }
        else if ((m = /^circled: ([\d, ]+)$/.exec(x))) { hit = "circ"; const row = (text(page(g.student)).match(/in the row\. (?:\d+² = )+((?:\d+ )+)/) || ["", ""])[1].trim().split(" ").map(Number), want = row.filter(v => Number.isInteger(Math.sqrt(v))); if (J(m[1].split(", ").map(Number)) !== J(want) || want.length < 3 || row.length < 6) bad.push(x + " of " + row); }
        else if ((m = /^√(\d+) = (\d+)$/.exec(x))) { hit = "root"; if (m[2] * m[2] !== Number(m[1])) bad.push(x); }
        else if ((m = /^√(\d+): (\d+) and (\d+)$/.exec(x))) { hit = "btw"; if (!(m[2] * m[2] < Number(m[1]) && Number(m[1]) < m[3] * m[3] && Number(m[3]) === Number(m[2]) + 1)) bad.push(x); }
        else if ((m = /^√(\d+): (\d+)$/.exec(x))) { hit = "near"; if (Math.abs(Math.sqrt(Number(m[1])) - Number(m[2])) >= 0.5) bad.push(x); }
        else if ((m = /^(.+): ([a-z]) = (\d+)$/.exec(x))) { hit = "eq"; const eq = m[1].split(" = "), env = {}; env[m[2]] = Number(m[3]); if (eq.length !== 2 || calc(eq[0], env) !== calc(eq[1], env) || Number(m[3]) < 1) bad.push(x); }
        else if ((m = /^(.+) (>|≥|≤) (−?\d+): ([a-z]) (>|≥|≤) (\d+) \((open|filled) circle at (\d+), arrow (left|right)\)$/.exec(x))) { hit = "ineq"; let fine = m[2] === m[5] && m[6] === m[8] && (m[7] === "open") === (m[2] === ">") && (m[9] === "left") === (m[2] === "≤");
          for (let v = -20; v <= 40 && fine; v++) { const env = {}; env[m[4]] = v; const l = calc(m[1], env), r = unnum(m[3]), b = Number(m[6]); if ((m[2] === ">" ? l > r : m[2] === "≥" ? l >= r : l <= r) !== (m[2] === ">" ? v > b : m[2] === "≥" ? v >= b : v <= b)) fine = false; }
          if (!fine) bad.push(x); }
        else if (n === 15 && (m = /^(.+) = ((?:\d+|[a-z])[⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/.exec(x))) { hit = "pow"; const ex = t => (t.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g) || []).map(unsup), l = ex(m[1]), r = ex(m[2])[0], base = t => t.match(/\(?(\d+|[a-z])[⁰¹²³⁴⁵⁶⁷⁸⁹]/)[1];
          const want = /×/.test(m[1]) ? l[0] + l[1] : /÷/.test(m[1]) ? l[0] - l[1] : l[0] * l[1]; if (l.length !== 2 || want !== r || r < 1 || base(m[1]) !== base(m[2])) bad.push(x); }
        else if (n === 16 && (m = /^(.+) = (.+)$/.exec(x))) { hit = "sci"; const a = sciVal(m[1]), b = sciVal(m[2]), s = a || b, p = Number((a ? m[2] : m[1]).replace(/,/g, "")); if (!s || (a && b) || !(s[0] >= 1 && s[0] < 10) || !close(s[0] * Math.pow(10, s[1]), p)) bad.push(x); }
        else if (n === 12 && (m = /^(.+) = (.+)$/.exec(x))) { hit = "like"; if (!same(m[1], m[2]) || m[2].indexOf("(") >= 0) bad.push(x); }
        else if ((m = /^(.+) (R|I)$/.exec(x))) { hit = "irr"; const root = /^√(\d+)$/.exec(m[1]), irr = m[1] === "π" || !!(root && !Number.isInteger(Math.sqrt(Number(root[1])))); if (irr !== (m[2] === "I")) bad.push(x); }
        if (!hit) bad.push("unread: " + x); else { seen++; cnt[hit] = (cnt[hit] || 0) + 1; } })); });
    ok(seen > 2500 && !bad.length && ["sq", "circ", "root", "btw", "near", "eq", "ineq", "pow", "sci", "like", "irr"].every(k => cnt[k] > 30), "40 weeks of pages for each of the seven stages: every answer on the grown-up's line (" + seen + " of them, every kind) is right by this test's own arithmetic", bad.slice(0, 8).concat([J(cnt)])); }
  { let bad = []; for (let wk = 1; wk <= 40; wk++) { const pg = page(NB.generate("zed", ctx("zed", only(14), L78, "week" + wk)).student), n = pg.split("<svg").length - 1; if (n !== 3 || /<circle/.test(pg) || /stroke-width="6"/.test(pg)) bad.push(wk);
      const t = boxes(pg)[0] || ""; if (/−\d+[a-z]|÷ −|× −/.test(t)) bad.push("flip " + wk); }
    ok(!bad.length, "the inequalities box: three bare number lines for the child to draw on (no circle, no ray printed), and never an inequality that flips", bad.slice(0, 6)); }
  { const g = NB.generate("zed", ctx("zed", only(11), L78, "week20")), g2 = NB.generate("zed", ctx("zed", only(11), L78, "week20")), g3 = NB.generate("zed", ctx("zed", only(11), L78, "week21"));
    ok(J(g) === J(g2) && page(g.student) !== page(g3.student), "the same week always prints the same page; the next week has new numbers"); }
  [["7th–8th", L78], ["5th–6th", L56], ["3rd–4th", L34]].forEach(([nm, ex]) => { const g1 = NB.generate("zed", ctx("zed", other.concat(only(11)), ex)), g0 = NB.generate("zed", ctx("zed", other, ex)), pg = page(g1.student), ln = ((g1.parent || "").match(/Before algebra — only[^<]*/) || [""])[0], tg = page(NB.generate("zed", ctx("zed", other.concat(only(11)), Object.assign({ nbPageTags: true }, ex))).student);
    ok(pg && !page(g0.student) && g1.student.split(pg).join("") === g0.student && /<div class="page" data-nb-day="week" data-nb-name="Before algebra"/.test(tg) && ln && g1.parent.split(ln).length === 2, "the " + nm + " library notebook: Algebra Steps cards bring the one Before algebra page (still tagged “Before algebra” for the day menu and pages a day) and one guide line; taking the page out leaves the notebook as it was"); });
  { const g1 = NB.generate("lincoln", ctx("lincoln", other.concat(upto(11, 11)))), g0 = NB.generate("lincoln", ctx("lincoln", other.concat(upto(10, 0)))), pg = page(g1.student), ans = page(g1.parent, true);
    ok(pg && ans && kindsOf(pg).length === 3 && kindsOf(pg).slice(0, 2).every(k => STAGE_KINDS[11].indexOf(k[0]) >= 0) && /answers, not for the child/.test(ans) && !/\{\{ln:|NaN|undefined/.test(pg + ans) && page(g0.student) && page(g0.student) !== pg, "Lincoln's notebook: when he reaches stage 11 his own Before algebra page and its answers page carry the new boxes, in his colours, with no new line in his notebook"); }
  // nothing changes for a child without these cards
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", L12], ["zed", L34], ["zed", L56], ["zed", L78]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with none of the path's cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8) builds exactly as before");
  { let bad = []; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(n => ["week16", "week17", "week23"].forEach(wk => [["zed", L56], ["zed", L78], ["lincoln", {}]].forEach(([k, ex]) => { const it = other.concat(upto(n, n)); if (J(NB.generate(k, ctx(k, it, ex, wk))) !== J(OLD.generate(k, ctx(k, it, ex, wk)))) bad.push(n + "/" + wk + "/" + k); })));
    ok(!bad.length, "a child on any of the path's first ten stages (each stage, three weeks; library 5–6, 7–8 and Lincoln) gets every page, box for box, exactly as before", bad.slice(0, 8)); }
  { const missed = [{ subject: "Algebra Steps", prompt: "Solve 4x + 7 = 31", status: "active", lastMissed: "2026-12-14" }];
    ok(/Coordinate Grid\|Algebra Steps[|"]/.test(NBSRC) && /"Algebra Steps": "Algebra"/.test(NBSRC) && /"Coordinate Grid", "Algebra Steps"\]\);/.test(NBSRC) && page(NB.generate("zed", ctx("zed", missed, L78)).student), "the deck is on the three shared lists it belongs to (the 🔁 Giving trouble card's decks, and the daily Look back box's question decks and its “Algebra” label)"); }
  ok(["julian", "lucy", "ellis"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, upto(17, 17))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K notebook, Lucy's and Ellis's own notebooks still have no Before algebra page (not built for them)"); }

console.log("\n8. The fixture");
// 🌱 2026-12-28 (the 7th–8th build's shared pieces): SAME_CARDS pairs five Algebra Steps cards with the earlier deck that asks the
// same thing, and LIB78 names the deck for the 7th–8th Today's math. Both stay in a tree without this path (rows that name no
// card of the child's do nothing), so they are looked past here; test_grade78.js and test_lib78.js check them.
const NO78 = (h) => require("./test_fixtures/algebra1_out.js").out(h).split("\n")   /* 🧮 ALGEBRA1 2026-12-29: the Algebra 1 class names this deck for its twin cards */ .filter((l) => !/^  \[\[.*"Algebra Steps","/.test(l)).join("\n");
ok(OLDHTML.indexOf("ALGSTEPS") < 0 && !/\bals[A-Z]|\bALS_|Algebra Steps/.test(NO78(OLDHTML)) && FIX.out(OLDHTML) === OLDHTML && OLDHTML.length < HTML.length, "algebra_steps_out.js takes every piece out of index.html (and leaves a tree without it alone)");
ok(OLDNB.indexOf("ALGSTEPS") < 0 && !/\baln[A-Z]|\bALN_|\bals[A-Z]|Algebra Steps/.test(require("./test_fixtures/lib78_out.js").nb(OLDNB)) && FIX.nb(OLDNB) === OLDNB && /MISSBACK_START/.test(OLDNB) && /LOOKBACK_START/.test(OLDNB), "…and out of notebooks.js, with the 🔁 and Look back blocks left in place");
{ const chain = require("./test_fixtures/control_chain.js"), ba = fs.readFileSync(path.join(__dirname, "test_fixtures/before_algebra_out.js"), "utf8"), BA = require("./test_fixtures/before_algebra_out.js");
  ok(typeof FIX.controlChain === "string" && FIX.controlChain > BA.controlChain && (!chain.stripNew || chain.stripNew(HTML).indexOf("ALGSTEPS") < 0) && ba.split('require("./algebra_steps_out.js")').length === 3 && !/\bals[A-Z]|\bALS_|\bbfa[A-Z]|\bBFA_/.test(BA.out(HTML)), "control_chain.js finds it by itself (newer than the path's own fixture), and before_algebra_out.js takes it out first in out() and nb()"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

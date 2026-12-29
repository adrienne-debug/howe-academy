// 📈 LINEFUNC — the Lines and Functions Path: steady change, slope on a graph and from two points, y = mx + b, graphing and
// writing lines, what a function is, linear or not, longer equations, how many solutions, and two equations at once, as a NEW
// unit with a drill for 8th grade, and the notebooks' Lines and functions page following that drill. Adrienne 2026-12-28, on
// the 7th–8th readiness check (the same steps as 3rd–4th and 5th–6th, "let's get that rolling": the build list's piece 11,
// "Lines and functions: NEW unit, 8th grade. Slope, straight-line equations, functions, longer equations, two equations at
// once", page: "weekly unit page with graphs"), her rule 2026-12-18 (everything in the notebook comes from a unit that is on
// and feeds the drill; the notebook does not run ahead) and her standing rule 2026-12-24 (a new unit joins every place that
// builds from the unit list). Made-up kids only. Run: node test_lines_functions.js
//   1. index.html: one LINEFUNC block, dated; 10 stages; three flip decks of its own; every answer worked out here again
//   2. no card or deck in common with another ready-made unit
//   3. the front never shows the answer
//   4. a new kid joins at stage 1, 6 and 8; targeted writes only
//   5. the drill card: two lines (the picture, the answer-card line)
//   6. the notebooks: the library's Lines and functions page — only the kinds the child has cards for, right answers for
//      the grown-up; a kid with no such cards prints exactly as before
//   7. the places a unit joins (family, survey grade, unit path, placement check, missed cards) and the fixture
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = require("./test_fixtures/math_lead_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")) /* 📈 MATHLEAD (2026-12-28, test_math_lead.js) adds its own boxes to the 7th–8th Lines and functions page and a note to its guide line: taken out first */;
const FIX = require("./test_fixtures/lines_functions_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// LINEFUNC_START", B = "// LINEFUNC_END\n", ID = "lines_functions_path";
const slice = (src, from, to) => { const i = src.indexOf(from); return src.slice(i, src.indexOf(to, i) + to.length); };
function boot(src) {
  const end = src.indexOf(B) >= 0 ? src.indexOf(B) + B.length : HTML.indexOf(A);   // the app before ends where this block began (the pieces the fixture takes out all come later in the file)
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll,
      lfp: (typeof lfpVis==="function") ? { lfpVis, LFP_PICS, LFP_STAGES, lfpCalc, lfpSolve, lfpPair, lfpDraw, lfpSeg, lfpQ, lfpY } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
// this test's own arithmetic (nothing below uses the app's lfpCalc, lfpSolve or lfpPair): a line of algebra turned into
// JavaScript and worked out. A fraction written small (²⁄₃) becomes (2/3); a small ² alone is "squared".
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUBS = "₀₁₂₃₄₅₆₇₈₉";
function calc(expr, env) {
  let s = String(expr).replace(/\s+/g, "").replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)⁄([₀₁₂₃₄₅₆₇₈₉]+)/g, (m, a, b) => "(" + a.split("").map(c => SUPS.indexOf(c)).join("") + "/" + b.split("").map(c => SUBS.indexOf(c)).join("") + ")");
  s = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/²/g, "**2");
  s = s.replace(/(\d|[a-z]|\))(?=[a-z(])/g, "$1*");
  if (!/^[\d a-z+\-*/()]+$/.test(s)) return NaN;
  const ks = Object.keys(env || {});
  try { return new Function(...ks, "return (" + s + ");")(...ks.map(k => env[k] < 0 ? env[k] : env[k])); } catch (e) { return NaN; }
}
const near = (a, b) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) < 1e-9;
const num = v => (v < 0 ? "−" : "") + Math.abs(v).toLocaleString("en-US");
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const fq = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? num(n) : (n < 0 ? "−" : "") + String(Math.abs(n)).split("").map(c => SUPS[c]).join("") + "⁄" + String(d).split("").map(c => SUBS[c]).join(""); };
const val = t => calc(String(t).trim(), {});                       // "−²⁄₃" → −0.666…
const P = t => { const m = /\((−?\d+), (−?\d+)\)/.exec(t); return m ? [Number(m[1].replace("−", "-")), Number(m[2].replace("−", "-"))] : null; };
const PS = t => (t.match(/\((−?\d+), (−?\d+)\)/g) || []).map(P);
const NS = t => t.split(", ").map(x => Number(x.replace("−", "-")));
const lineOf = eq => { const r = String(eq).replace(/^y = /, ""), b = calc(r, { x: 0 }); return [calc(r, { x: 1 }) - b, b]; };   // "y = 2x + 3" → [2, 3]
const sides = (eq, env) => { const p = eq.split(" = "); return [calc(p[0], env), calc(p[1], env)]; };
const holds = (eq, env) => { const p = sides(eq, env); return near(p[0], p[1]); };
const count1 = (eq, v) => { const f = x => { const e = {}; e[v] = x; const p = sides(eq, e); return p[0] - p[1]; }, c = f(0), a = f(1) - c; return Math.abs(a) < 1e-9 ? (Math.abs(c) < 1e-9 ? "all" : "none") : -c / a; };
const count2 = (e1, e2) => { const co = eq => { const f = (x, y) => { const p = sides(eq, { x, y }); return p[0] - p[1]; }, k = f(0, 0); return [f(1, 0) - k, f(0, 1) - k, -k]; }, a = co(e1), b = co(e2), det = a[0] * b[1] - a[1] * b[0];
  if (Math.abs(det) < 1e-9) return (Math.abs(a[0] * b[2] - a[2] * b[0]) < 1e-9 && Math.abs(a[1] * b[2] - a[2] * b[1]) < 1e-9) ? "all" : "none";
  return [(a[2] * b[1] - a[1] * b[2]) / det, (a[0] * b[2] - a[2] * b[0]) / det]; };

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_END\n") && HTML.indexOf(A) > HTML.indexOf("// FRACPATH_END\n"), "one LINEFUNC block, after the starter units (it registers itself, so the registry's own lines are untouched)");
ok(/2026-12-28/.test(blk) && /NOTES_app_blocks\.md § LINEFUNC/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## LINEFUNC/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS[ID] && w.STARTER_UNITS[ID](), K = w.lfp;
ok(u && u.id === ID && u.starter === ID && u.starterVer === 1 && u.nbInsert === false && u.title === "Lines and Functions Path" && u.family === "numbers" && u.familyOrder === 9, "a new starter path: lines_functions_path, starterVer 1, last in the numbers family (its row on the Units tab and on the setup survey)");
ok(u.flowAfter && J(u.flowAfter) === J({ unit: "before_algebra", stage: 17, level: "most" }) && u.flowStage === undefined && !/before_algebra|BFA_|bfa[A-Z]|ratio_path|muldiv_path|math_fluency_path/.test(blk), "the unit path: it starts at stage 1 once the algebra unit in front of it has its last stage, 17, mostly passed (no other unit's id or name of its code is written in the block)");
ok(J(u.gradeStart) === J({ "8": { stage: 1, what: "steady change and slope" } }), "the setup survey's grade: 8th starts at stage 1 (the grade starts table wins when it has a row)");
const LABELS = ["Steady change", "Slope on a graph", "Slope from two points", "y = mx + b", "Graphing and writing lines", "What a function is", "Straight or curved, up or down", "Longer equations", "How many solutions", "Two equations at once"];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), "10 stages, easiest first: lines, then functions, then equations", u.stages.map(s => s.label));
const DK = ["Slope and Lines", "Functions", "Solving Equations"];
ok(J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J(DK.map(k => [k, "flip", 2, "family"])), "three decks of its own, all flip, two new cards at a time", u.decks.map(d => [d.key, d.mode]));
const cards = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const st = n => cards.filter(c => c.stage === n), pic = c => K.LFP_PICS[c.name], named = re => cards.filter(c => re.test(c.name));
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 10 && !/NaN|null/.test(c.name + c.def) && !/undefined/.test(c.def.replace(/^Undefined/, ""))) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(cards.every(c => c.deck === (c.stage <= 5 ? DK[0] : c.stage <= 7 ? DK[1] : DK[2])), "stages 1–5 are the Slope and Lines deck, 6–7 the Functions deck, 8–10 the Solving Equations deck");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/<]/.test(c.name)), "names unique (across its three decks too: a picture is found by name), legal keys, and no “<” on a card", cards.filter(c => /[.$#\[\]\/<]/.test(c.name)).map(c => c.name));
{ const fams = {}; cards.forEach(c => { (fams[c.deck + "|" + c.family] = fams[c.deck + "|" + c.family] || new Set()).add(c.stage); });
  ok(Object.keys(fams).every(k => fams[k].size === 1), "a family name is used in one stage only (the drill groups a deck by family)", Object.keys(fams).filter(k => fams[k].size > 1)); }
ok(J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => st(n).length)) === J([25, 28, 26, 33, 36, 31, 31, 31, 19, 35]) && cards.length === 295, "cards per stage: 25, 28, 26, 33, 36, 31, 31, 31, 19, 35 (295)", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => st(n).length));
// the backs, worked out here from each card's own name
const front = c => c.def.split(" · ")[0];
{ const rt = named(/^What is the rate of change: x is /), sd = named(/^Is the change steady: /), tb = c => { const m = /x is (.+) and y is (.+?)\??$/.exec(c.name); return [NS(m[1]), NS(m[2])]; };
  ok(rt.length === 8 && rt.every(c => { const [xs, ys] = tb(c), r = (ys[1] - ys[0]) / (xs[1] - xs[0]); return xs.every((x, i) => !i || near((ys[i] - ys[i - 1]) / (x - xs[i - 1]), r)) && near(val(front(c)), r) && J(pic(c)) === J(["table", ["x", "y"], xs.map(num), ys.map(num)]); }), "rate from a table: the back is the change in y for each 1 of x, the same all along the card's own table (going up, going down, x by 2s and 5s)", rt.map(c => c.name + " → " + c.def));
  ok(sd.length === 6 && sd.every(c => { const [xs, ys] = tb(c), ds = ys.slice(1).map((y, i) => y - ys[i]); return ds.every(d => d === ds[0]) === /^Yes/.test(c.def); }) && sd.filter(c => /^Yes/.test(c.def)).length === 3, "steady or not: Yes only when y really changes by the same amount every time (three of each)"); }
{ const rs = named(/^A line (rises|goes down) \d+ while it runs \d+/), sg = named(/^What is the slope of the line through [A-Z] and [A-Z]\?$/), sn = named(/^The line through [A-Z] and [A-Z]: is its slope /);
  ok(rs.length === 7 && rs.every(c => { const m = /^A line (rises|goes down) (\d+) while it runs (\d+)/.exec(c.name); return front(c) === fq((m[1] === "rises" ? 1 : -1) * Number(m[2]), Number(m[3])); }), "rise over run: the back is the rise over the run in lowest terms (negative when the line goes down)");
  const onPic = (c) => { const p = pic(c), ln = p[3][0], pts = p[4], L = /through ([A-Z]) and ([A-Z])/.exec(c.name); return p[0] === "grid" && p[1] === -5 && p[2] === 5 && p[3].length === 1 && pts.length === 2 && pts[0][2] === L[1] && pts[1][2] === L[2] && pts.every(q => Number.isInteger(q[0]) && Number.isInteger(q[1]) && Math.abs(q[0]) <= 5 && Math.abs(q[1]) <= 5 && (ln[0] === "v" ? q[0] === ln[1] : near(ln[0] * q[0] + ln[1], q[1]))); };
  ok(sg.length === 8 && sg.every(c => { const pts = pic(c)[4]; return onPic(c) && front(c) === fq(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]); }) && new Set(sg.map(front)).size >= 6, "read the slope: the drawn line goes through the card's two lettered dots (whole-number places on the grid), and the back is the slope between them", sg.map(c => c.name + " → " + c.def));
  ok(sn.length === 4 && sn.every(c => { const pts = pic(c)[4], dy = pts[1][1] - pts[0][1], dx = pts[1][0] - pts[0][0]; return onPic(c) && front(c).split(":")[0] === (!dx ? "Undefined" : !dy ? "Zero" : dy / dx > 0 ? "Positive" : "Negative"); }) && new Set(sn.map(c => front(c).split(":")[0])).size === 4, "up, down, flat or straight up: one card of each, and each back fits its picture"); }
{ const s2 = named(/^What is the slope through \(/), tt = named(/^What is the slope: x is /), ol = named(/^Are .+ on one straight line\?$/);
  ok(s2.length === 12 && s2.every(c => { const [a, b] = PS(c.name), dx = b[0] - a[0], dy = b[1] - a[1]; return front(c) === (dx ? fq(dy, dx) : "Undefined") && c.def.indexOf(" = " + num(dy) + " over ") > 0 && new RegExp(" = " + num(dx).replace("−", "\\u2212") + "(:|$)").test(c.def); }) && s2.filter(c => front(c) === "Undefined").length === 2 && s2.filter(c => front(c) === "0").length === 2, "slope from two points: the back is the change in y over the change in x of the card's own points, with both subtractions shown (two flat lines, two straight up)", s2.map(c => c.name + " → " + c.def));
  ok(tt.length === 6 && tt.every(c => { const m = /x is (.+) and y is (.+)\?$/.exec(c.name), xs = NS(m[1]), ys = NS(m[2]); return front(c) === fq(ys[1] - ys[0], xs[1] - xs[0]) && near((ys[2] - ys[1]) * (xs[1] - xs[0]), (ys[1] - ys[0]) * (xs[2] - xs[1])); }), "slope from a table: the change in y over the change in x, the same between every two columns");
  ok(ol.length === 4 && ol.every(c => { const p = PS(c.name); return ((p[1][1] - p[0][1]) * (p[2][0] - p[1][0]) === (p[2][1] - p[1][1]) * (p[1][0] - p[0][0])) === /^Yes/.test(c.def); }) && ol.filter(c => /^Yes/.test(c.def)).length === 2, "one line, one slope: Yes only when the three points really are on one line"); }
{ const mo = named(/^What is the slope of y = /), bo = named(/^Where does y = .+ cross the y-axis\?$/), ya = named(/^y = .+: what is y when x = /), on = named(/^Is \(.+\) on the line y = /);
  ok(mo.length === 9 && mo.every(c => near(val(front(c)), lineOf(/of (y = .+)\?$/.exec(c.name)[1])[0])), "the slope from the equation: the back is the number that multiplies x (y = 6 − 2x and y = 5 too)", mo.map(c => c.name + " → " + c.def));
  ok(bo.length === 6 && bo.every(c => { const p = P(front(c)); return p[0] === 0 && near(p[1], lineOf(/^Where does (y = .+) cross/.exec(c.name)[1])[1]); }), "the y-intercept from the equation: the back is the point where x is 0");
  ok(ya.length === 6 && ya.every(c => { const m = /^y = (.+): what is y when x = (−?\d+)\?$/.exec(c.name); return front(c) === num(calc(m[1], { x: Number(m[2].replace("−", "-")) })); }) && ya.filter(c => /x = −/.test(c.name)).length >= 3, "y from the equation: worked out from the card's own x (negative numbers too)");
  ok(on.length === 6 && on.every(c => { const m = /^Is (\(.+\)) on the line y = (.+)\?$/.exec(c.name), p = P(m[1]); return near(calc(m[2], { x: p[0] }), p[1]) === /^Yes/.test(c.def); }) && on.filter(c => /^Yes/.test(c.def)).length === 3, "on the line or not: Yes only when the point really fits the equation (three of each)"); }
{ const eg = named(/^What is the equation of the line through [A-Z] and [A-Z]\?$/), mb = named(/^Write the equation: slope .+, y-intercept /), mp = named(/^Write the equation: slope .+, through \(/), pp = named(/^Write the equation of the line through \(/);
  ok(eg.length === 8 && eg.every(c => { const p = pic(c), l = lineOf(front(c)), pts = p[4]; return p[0] === "grid" && pts.length === 2 && pts[0][0] === 0 && pts.every(q => Number.isInteger(q[0]) && Number.isInteger(q[1]) && Math.abs(q[0]) <= 5 && Math.abs(q[1]) <= 5 && near(l[0] * q[0] + l[1], q[1])) && near(p[3][0][0], l[0]) && near(p[3][0][1], l[1]); }), "the equation from a graph: the back's line goes through both lettered dots (one of them on the y-axis) and is the line that is drawn");
  ok(mb.length === 6 && mb.every(c => { const m = /slope (.+), y-intercept (.+)$/.exec(c.name), l = lineOf(c.def); return near(l[0], val(m[1])) && near(l[1], val(m[2])); }) && mp.length === 5 && mp.every(c => { const m = /slope (.+), through (\(.+\))$/.exec(c.name), p = P(m[2]), l = lineOf(front(c)); return near(l[0], val(m[1])) && near(l[0] * p[0] + l[1], p[1]); }) &&
    pp.length === 5 && pp.every(c => { const l = lineOf(front(c)); return PS(c.name).every(p => near(l[0] * p[0] + l[1], p[1])); }), "writing a line: from the slope and the y-intercept, from the slope and a point, and from two points, each back is a line that really fits its card");
  const sto = cards.filter(c => c.family === "From a story" && /^y = /.test(c.def)), WANT = { taxi: [2, 3], candle: [-2, 10], pool: [5, 50], "40 dollars": [-5, 40] };
  ok(sto.length === 4 && sto.every(c => { const k = Object.keys(WANT).find(x => c.name.indexOf(x) >= 0); return k && J(lineOf(c.def)) === J(WANT[k]); }), "lines from a story: the taxi, the candle, the pool and the spending money each get the right rate and start"); }
{ const fp = named(/^Is it a function: \(/), ft = named(/^Is it a function: x is /), fo = named(/^f\(x\) = .+: what is f\(/), isFn = prs => prs.every(p => prs.every(q => p[0] !== q[0] || p[1] === q[1]));
  ok(fp.length === 6 && fp.every(c => isFn(PS(c.name)) === /^Yes/.test(c.def)) && fp.filter(c => /^Yes/.test(c.def)).length === 3 && ft.length === 4 && ft.every(c => { const m = /x is (.+) and y is (.+)\?$/.exec(c.name), xs = NS(m[1]), ys = NS(m[2]); return isFn(xs.map((x, i) => [x, ys[i]])) === /^Yes/.test(c.def); }) && ft.filter(c => /^No/.test(c.def)).length === 2, "function or not (pairs and tables): Yes only when no input has two different outputs; a No back names an input that does");
  ok(fp.concat(ft).filter(c => /^No/.test(c.def)).every(c => { const bad = Number(/(?:input|x =) (−?\d+)/.exec(c.def)[1].replace("−", "-")), prs = /^Is it a function: \(/.test(c.name) ? PS(c.name) : (() => { const m = /x is (.+) and y is (.+)\?$/.exec(c.name), xs = NS(m[1]), ys = NS(m[2]); return xs.map((x, i) => [x, ys[i]]); })(); return new Set(prs.filter(p => p[0] === bad).map(p => p[1])).size > 1; }), "…and the input a No back names really has two outputs on its card");
  ok(fo.length === 6 && fo.every(c => { const m = /^f\(x\) = (.+): what is f\((−?\d+)\)\?$/.exec(c.name); return c.def === num(calc(m[1], { x: Number(m[2].replace("−", "-")) })); }), "using a rule: f of the card's own number, worked out (x² and a negative input too)", fo.map(c => c.name + " → " + c.def));
  const lt = named(/^Is it linear: x is /), sv = named(/^What is the starting value: x is /), wr = named(/^Write the rule: x is /);
  ok(lt.length === 6 && lt.every(c => { const ys = NS(/y is (.+)\?$/.exec(c.name)[1]), ds = ys.slice(1).map((y, i) => y - ys[i]); return ds.every(d => d === ds[0]) === /^Yes/.test(c.def); }) && lt.filter(c => /^Yes/.test(c.def)).length === 3, "linear tables: Yes only when y changes by the same amount every time (three of each)");
  ok(sv.length === 2 && wr.length === 2 && sv.every(c => { const m = /x is (.+) and y is (.+)\?$/.exec(c.name); return NS(m[1])[0] === 0 && front(c) === num(NS(m[2])[0]); }) && wr.every(c => { const m = /x is (.+) and y is (.+)$/.exec(c.name), xs = NS(m[1]), ys = NS(m[2]), l = lineOf(front(c)); return xs.every((x, i) => near(l[0] * x + l[1], ys[i])); }), "where it starts and how it changes: the starting value is the y at x = 0, and the rule fits every column of its table"); }
{ const sv = named(/^Solve [^,]+$/).filter(c => c.name.indexOf(" and ") < 0), hm = named(/^How many solutions: /).filter(c => c.name.indexOf(" and ") < 0);
  ok(sv.length === 24 && sv.every(c => { const eq = c.name.replace("Solve ", ""), m = /^([a-z]) = (.+)$/.exec(front(c)); if (!m) return false; const x = val(m[2]), e = {}, e2 = {}; e[m[1]] = x; e2[m[1]] = x + 1; return holds(eq, e) && !holds(eq, e2) && near(count1(eq, m[1]), x); }) && sv.every(c => / · /.test(c.def)), "longer equations: the number on the back makes the card's equation true, and its neighbour does not (negatives, like terms, the letter on both sides, parentheses, one answer that is a fraction)", sv.map(c => c.name + " → " + c.def));
  ok(sv.filter(c => /^[a-z] = −/.test(c.def)).length >= 5 && sv.filter(c => /\(/.test(c.name)).length === 6 && sv.filter(c => /⁄/.test(c.def)).length === 1, "…with five or more negative answers, six with parentheses and one fraction");
  const first = cards.filter(c => / · (multiply it out|put the like terms together): /.test(c.def));
  ok(first.length === 11 && first.every(c => { const eq = c.name.replace("Solve ", ""), step = c.def.split(": ").pop(), v = /[a-z]/.exec(eq)[0], r = count1(eq, v); return near(count1(step, v), r); }), "…and every first step written on a back (multiply it out, put the like terms together) is an equation with the same answer");
  ok(hm.length === 10 && hm.every(c => { const eq = /: (.+)\?$/.exec(c.name)[1], r = count1(eq, "x"), f = front(c); return r === "all" ? f === "Infinitely many" : r === "none" ? f === "None" : f === "One: x = " + fq(Math.round(r), 1); }) && J(["Infinitely many", "None"].map(k => hm.filter(c => front(c) === k).length)) === J([3, 4]), "how many solutions: none, one or infinitely many, as this test's own arithmetic finds for each card (4 none, 3 one, 3 every number)", hm.map(c => c.name + " → " + front(c)));
  const story = cards.filter(c => c.family === "Stories into longer equations");
  ok(story.length === 3 && story.every(c => { const p = c.def.split(" · "), m = /^([a-z]) = (\d+)$/.exec(p[0]), e = {}; e[m[1]] = Number(m[2]); return holds(p[1], e); }) && J(story.map(front)) === J(["x = 5", "n = 4", "n = 7"]), "stories into longer equations: the equation fits the story and its answer is right (5 months, 4, 7)"); }
{ const sy = named(/^Solve .+ and .+$/), wk = named(/^Is \(.+\) a solution of /), cr = named(/where do the two lines cross\?$/), ms = named(/^How many solutions: .+ and /);
  const two = t => { const m = /^(?:Solve |.* of |How many solutions: )?(.+) and (.+?)\??$/.exec(t); return [m[1], m[2]]; };
  ok(sy.length === 11 && sy.every(c => { const [e1, e2] = two(c.name.replace("Solve ", "")), m = /^x = (.+), y = (.+)$/.exec(front(c)), env = { x: val(m[1]), y: val(m[2]) }, r = count2(e1, e2); return holds(e1, env) && holds(e2, env) && Array.isArray(r) && near(r[0], env.x) && near(r[1], env.y); }), "two equations at once (substitution and elimination): the pair on the back makes both of the card's equations true", sy.map(c => c.name + " → " + c.def));
  ok(wk.length === 5 && wk.every(c => { const m = /^Is (\(.+?\)) a solution of (.+) and (.+)\?$/.exec(c.name), p = P(m[1]), env = { x: p[0], y: p[1] }; return (holds(m[2], env) && holds(m[3], env)) === /^Yes/.test(c.def) && (/^Yes/.test(c.def) || !holds(/fit (.+?)( or |$)/.exec(c.def)[1], env)); }) && wk.filter(c => /^No/.test(c.def)).length === 2, "does the point work: Yes only when the point fits both equations; a No back names an equation it really does not fit");
  ok(cr.length === 5 && cr.every(c => { const p = pic(c), at = P(front(c)), ls = p[3], pts = p[4], on = (l, q) => near(l[0] * q[0] + l[1], q[1]), L = /through ([A-Z]) and the other through ([A-Z])/.exec(c.name);
    return p[0] === "grid" && ls.length === 2 && ls[0][0] !== ls[1][0] && on(ls[0], at) && on(ls[1], at) && pts.length === 2 && pts[0][2] === L[1] && pts[1][2] === L[2] && on(ls[0], pts[0]) && !on(ls[1], pts[0]) && on(ls[1], pts[1]) && !on(ls[0], pts[1]) && pts.every(q => Number.isInteger(q[0]) && Number.isInteger(q[1]) && Math.abs(q[0]) <= 5 && Math.abs(q[1]) <= 5) && Math.abs(at[0]) <= 5 && Math.abs(at[1]) <= 5; }), "where the lines cross: the back is the one point on both drawn lines; each lettered dot is on its own line only, on the grid, and never at the crossing");
  ok(ms.length === 5 && ms.every(c => { const [e1, e2] = two(c.name.replace("How many solutions: ", "")), r = count2(e1, e2), f = front(c); return r === "all" ? f === "Infinitely many" : r === "none" ? f === "None" : f === "One: x = " + num(r[0]) + ", y = " + num(r[1]); }) && J(["None", "Infinitely many"].map(k => ms.filter(c => front(c) === k).length)) === J([2, 1]), "how many solutions for two equations: parallel lines none, the same line infinitely many, different slopes one (with the point)");
  const sto = cards.filter(c => c.family === "Stories with two equations");
  ok(sto.length === 3 && J(sto.map(front)) === J(["13 and 7", "4 adult and 6 child", "The pen 2 dollars, the pad 5 dollars"]) && 13 + 7 === 20 && 13 - 7 === 6 && 4 + 6 === 10 && 8 * 4 + 5 * 6 === 62 && 2 + 5 === 7 && 5 - 2 === 3, "stories with two equations: 13 and 7, 4 adult and 6 child tickets, a 2 dollar pen and a 5 dollar pad"); }
const H = w.STARTER_HOWTO;
ok(DK.every(k => H[k] && H[k].main.length <= 240 && H[k].kid.length <= 240), "the How-tos fit the box", DK.map(k => H[k] && H[k].main.length));
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS[ID] && !old.lfp && DK.every(k => !old.STARTER_HOWTO[k]) && J(Object.keys(w.STARTER_UNITS).filter(k => k !== ID)) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before, in the same order");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.UA_ATTACH)) === J(Object.keys(w.UA_ATTACH)) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the hook-ups (it adds none: no Howe child is in 8th grade) and the other How-tos");

console.log("\n2. Nothing in common with another unit");
{ const others = Object.keys(w.STARTER_UNITS).filter(k => k !== ID).map(k => { try { return w.STARTER_UNITS[k](); } catch (e) { return null; } }).filter(Boolean);
  ok(DK.every(k => others.every(x => !((x.decks) || []).some(d => d.key === k))), "no other starter unit has a Slope and Lines, Functions or Solving Equations deck");
  const theirs = new Set([].concat(...others.map(x => [].concat(...((x.decks) || []).map(d => (d.cards || []).map(c => String(c.name)))))));
  ok(cards.every(c => !theirs.has(c.name)), "no card name of its own is another ready-made unit's card (nothing in the app taught any of this)", cards.filter(c => theirs.has(c.name)).map(c => c.name)); }

console.log("\n3. The front never shows the answer");
const pics = cards.filter(pic);
ok(pics.length === 59 && pics.every(c => { const v = K.lfpVis(c.name); return v && /<svg |<table /.test(v) && v.indexOf("NaN") < 0 && v.indexOf("undefined") < 0; }) && K.lfpVis("Red") === "" && K.lfpVis(null) === "" && K.lfpVis("Solve 5x = 3x + 8") === "", "every pictured card draws a grid or a table; any other card draws nothing", pics.length);
ok(pics.filter(c => pic(c)[0] === "grid").length === 25 && pics.filter(c => pic(c)[0] === "grid").every(c => { const p = pic(c), t = text(K.lfpVis(c.name)).split(" "), marks = p[4].map(q => q[2]).filter(Boolean), axis = []; for (let v = p[1]; v <= p[2]; v++) axis.push(num(v));
  return t.every(x => x === "x" || x === "y" || axis.indexOf(x) >= 0 || marks.indexOf(x) >= 0) && (K.lfpVis(c.name).match(/stroke-width="2.8"/g) || []).length === p[3].length; }), "grids: only the axis numbers, x, y and each dot's own letter are written (never a slope, an equation or an ordered pair), and every line of the card is drawn");
ok(pics.filter(c => pic(c)[0] === "table").every(c => { const p = pic(c), t = text(K.lfpVis(c.name)); return t === ["x"].concat(p[2], ["y"], p[3]).join(" "); }), "tables: the card's own x and y rows and nothing else");
ok(J(K.lfpSeg(1, 0, -5, 5)) === J([[-5, -5], [5, 5]]) && J(K.lfpSeg(2, 1, -5, 5)) === J([[-3, -5], [2, 5]]) && J(K.lfpSeg(0, 3, -5, 5)) === J([[-5, 3], [5, 3]]) && J(K.lfpSeg("v", 2, -5, 5)) === J([[2, -5], [2, 5]]) && K.lfpSeg(1, 20, -5, 5) === null, "a line is drawn from edge to edge of the grid and never past it (a slanted line, a flat one, one straight up, one off the grid)");
ok(K.lfpQ(6, 4) === "³⁄₂" && K.lfpQ(6, 3) === "2" && K.lfpQ(-1, 2) === "−¹⁄₂" && K.lfpQ(2, -4) === "−¹⁄₂" && K.lfpQ(0, 5) === "0" && K.lfpY(2, 1, 3) === "y = 2x + 3" && K.lfpY(-1, 1, -2) === "y = −x − 2" && K.lfpY(1, 2, 0) === "y = ¹⁄₂x" && K.lfpY(0, 1, 4) === "y = 4" && K.lfpY(1, 1, 0) === "y = x", "a slope is written in lowest terms and a line the way a child writes it (y = −x − 2, y = ¹⁄₂x, y = 4)");
ok(J(K.lfpSolve("2x + 3 = 2x + 5", "x")) === J({ none: true }) && J(K.lfpSolve("3x + 6 = 3(x + 2)", "x")) === J({ all: true }) && J(K.lfpSolve("2k + 1 = 8", "k")) === J({ n: [7, 2] }) && K.lfpSolve("x² = 9", "x") === null && J(K.lfpPair("y = 2x + 1", "y = 2x − 3")) === J({ none: true }) && J(K.lfpPair("y = 3x + 1", "2y = 6x + 2")) === J({ all: true }) && J(K.lfpPair("x + y = 10", "x − y = 4")) === J({ x: [7, 1], y: [3, 1] }), "the two solvers: one number, none or every number for one equation (an equation that is not a straight line is refused); a point, none or every point for two");

console.log("\n4. A new kid joins");
const WR = /^(mastery\/kid[a-d](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/lines_functions_path\/(kidStage|enrolled)\/kid[a-d])$/;
{ w.G.unitStudies[ID] = u; const md = w.G.masteryData;
  const join = (kid, stage) => { w.G.writes.length = 0; w.unitStageFormOpen(ID, kid); w.unitStageFormSet("stage", String(stage)); w.unitStageEnroll(); };
  ok(["kida", "lincoln", "ellis", "lucy", "julian"].every(k => !w.uaLocked(u, k)), "every kid joins the plain way (Mom picks the stage): there is no hook-up row");
  join("kida", 1);
  const it = md.kida || [];
  ok(J(it.map(i => i.subject + ":" + i.prompt)) === J(["Slope and Lines:What is a rate of change?", "Slope and Lines:What is a constant rate of change?"]) && it.every(i => i.status === "introduction"), "stage 1: the first two Slope and Lines cards start learning", it.map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})["Slope and Lines"] === "flip" && Object.values(defs).indexOf("The same change every time: steady") >= 0 && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "Slope and Lines is a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {})["Slope and Lines"]) === J(H["Slope and Lines"].main), "the How-to rides along to the drill");
  join("kidb", 6);
  ok(J((md.kidb || []).map(i => i.subject + ":" + i.prompt)) === J(["Functions:What is a function?", "Functions:What is the input of a function?"]) && w.G.writes.every(x => WR.test(x[1])), "stage 6: the first two Functions cards start, nothing from the stages in front", (md.kidb || []).map(i => i.subject + ":" + i.prompt));
  join("kidc", 8);
  ok(J((md.kidc || []).map(i => i.subject + ":" + i.prompt)) === J(["Solving Equations:Solve 3x + 7 = 1", "Solving Equations:Solve −2n + 5 = 11"]) && w.G.writes.every(x => WR.test(x[1])), "stage 8: the first two Solving Equations cards start learning", (md.kidc || []).map(i => i.prompt)); }

console.log("\n5. The drill card");
ok(once(HTML, `if(!bigVis&&(cat==="Slope and Lines"||cat==="Functions"||cat==="Solving Equations")&&typeof lfpVis==="function") bigVis=lfpVis(it.prompt)||"";`) && OLDHTML.indexOf("lfpVis") < 0, "the picture: a card of its three decks shows its grid or table");
ok(once(HTML, '((cat==="Slope and Lines"||cat==="Functions"||cat==="Solving Equations")&&_catMode==="flip"&&!!_vocabDef)||') && OLDHTML.indexOf('cat==="Slope and Lines"') < 0 && once(OLDHTML, "    const _learnFlip=") && HTML.split("\n").filter(l => l.indexOf("const _learnFlip=") >= 0).length === 1, "the answer-card line: a flip card of its three decks with a back counts as an answer card, as a Clock card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain (those lines untouched)");

console.log("\n6. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_LINEFUNC_START"), END = "  // NB_LINEFUNC_END\n", e = NBSRC.indexOf(END);
  ok(a > 0 && e > a && once(NBSRC, "// NB_LINEFUNC_START") && /2026-12-28/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_LINEFUNC block, dated, writes nothing");
  const draw = (s) => { const i = s.indexOf("// LFPDRAW_START"), j = s.indexOf("// LFPDRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// LFPDRAW_START") && once(NBSRC, "// LFPDRAW_START"), "the drawings (the grid with its lines, and the table) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay|swk|v34[A-Z]|bfn[A-Z]|bfa[A-Z]|BFN_|BFA_|rpn[A-Z]|frn[A-Z]|LIBREAD|NBLADREAD3|FRACPATH|SURVEYMAP|UNITFLOW/.test(NBSRC.slice(a, e)) && !/FRACPATH|SURVEYMAP|UNITFLOW|READFLOW|rfListen|Letter teams|Measuring angles|la_upper|la upper/.test(blk), "both blocks keep clear of the words older tests look for");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, pageTurns: null }, extra || {});
  const page = (h) => { const lab = '<div class="page-label">Lines and Functions —', i = h.indexOf(lab); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Calendar", prompt: "What day comes after Sunday?", status: "introduction" }];
  const upto = (n, learn) => cards.filter(c => c.stage <= n).map(c => ({ subject: c.deck, prompt: c.name, status: c.stage === learn ? "introduction" : "active" }));
  const only = (n) => cards.filter(c => c.stage === n).map(c => ({ subject: c.deck, prompt: c.name, status: "introduction" }));
  const L78 = { kidName: "Mia", grade: "8th grade", notebookType: "lib78" }, L56 = { kidName: "Mia", grade: "6th grade", notebookType: "lib56" }, L34 = { kidName: "Mia", grade: "4th grade", notebookType: "lib34" }, L12 = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
  const guide = (g) => ((g.parent || "").match(/Lines and functions — only[^<]*/) || [""])[0];
  const KIND = { rate: /find the rate of change for each table|is the change steady/, slope: /count the rise and the run|positive, negative, zero or undefined for the slope/, slope2: /slope through the two points|slope from each table/, mxb: /write the slope and the y-intercept|fill in the table from the equation/, line: /graph each line|write the equation of each line/,
    func: /is it a function\?|find each output/, lin: /linear or not linear|each table is a linear function/, eq2: /solve each equation\. (Show|Then check)/, nsol: /how many solutions it has|write how many solutions/, sys: /graph both lines on the grid|by substitution/ };
  const STAGE_KIND = { 1: "rate", 2: "slope", 3: "slope2", 4: "mxb", 5: "line", 6: "func", 7: "lin", 8: "eq2", 9: "nsol", 10: "sys" };
  const boxes = (pg) => pg.split('<div class="lfn-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const I = NB._internal || {};
  // every card that should make a box is read as its own stage's kind
  { const kindOf = (c) => Object.keys(KIND).filter(k => { const g = NB.generate("zed", ctx("zed", [{ subject: c.deck, prompt: c.name, status: "introduction" }], L78)); return boxes(page(g.student)).some(t => KIND[k].test(t)); });
    const probe = [].concat(...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => { const s = st(n); return [s[5], s[s.length - 8], s[s.length - 12]].filter(Boolean); }));
    ok(probe.every(c => { const k = kindOf(c); return k.length === 0 || (k.length === 1 && k[0] === STAGE_KIND[c.stage]); }), "a single card makes only its own stage's kind of box (or none, when it is a card of words)", probe.filter(c => { const k = kindOf(c); return k.length && k[0] !== STAGE_KIND[c.stage]; }).map(c => c.name)); }
  let good = true, why = [];
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(n => { ["week16", "week17"].forEach(wk => { const g = NB.generate("zed", ctx("zed", other.concat(only(n)), L78, wk)), pg = page(g.student), bx = boxes(pg);
    const fine = pg && bx.length === 2 && bx.every(t => KIND[STAGE_KIND[n]].test(t) && Object.keys(KIND).every(k => k === STAGE_KIND[n] || !KIND[k].test(t))) && !/NaN/.test(pg) && !/undefined/.test(pg.replace(/zero or undefined/g, "")) && guide(g);
    if (!fine) { good = false; why.push(n + "/" + wk + ":" + bx.length); } }); });
  ok(good, "a child on one stage (each of the ten, two weeks): the 7th–8th notebook has a Lines and functions page with both pages of that stage's own kind and no other, and a line of answers on the grown-up's guide", why);
  { const g3 = NB.generate("zed", ctx("zed", other.concat(upto(3, 3)), L78)), t = boxes(page(g3.student));
    ok(t.length === 3 && KIND.slope2.test(t[0]) && t.every(x => !/y-intercept|function|equation|linear/.test(x)), "a child learning stage 3 (stages 1–2 known): the stage being learned comes first, and nothing of a later stage is on the page", t.map(x => x.slice(0, 80))); }
  // the answers on the guide line, over many weeks, by this test's own arithmetic
  { let bad = [], seen = 0; const chk = (c, x) => { seen++; if (!c) bad.push(x); };
    for (let wk = 1; wk <= 40; wk++) [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(n => { const g = NB.generate("zed", ctx("zed", only(n), L78, "week" + wk)), line = guide(g).replace(/\.$/, "").replace(/^.*box by box: /, "");
      if (!line) { bad.push("no guide " + n + "/" + wk); return; }
      line.split(/; /).forEach(bxAns => bxAns.replace(/^\(\d\) /, "").split(" · ").forEach(x => { let m;
        if ((m = /^x (.+) and y (.+): (.+)$/.exec(x))) { const xs = NS(m[1]), ys = NS(m[2]), ds = ys.slice(1).map((y, i) => (y - ys[i]) / (xs[i + 1] - xs[i])), steady = ds.every(d => near(d, ds[0]));
          chk(m[3] === "no" ? !steady : steady && near(val(m[3].replace(/^yes, /, "")), ds[0]) && fq(ys[1] - ys[0], xs[1] - xs[0]) === m[3].replace(/^yes, /, ""), x); }
        else if ((m = /^[A-D] to [A-D]: rise (−?\d+), run (\d+), slope (.+)$/.exec(x))) chk(fq(Number(m[1].replace("−", "-")), Number(m[2])) === m[3] && Number(m[2]) > 0, x);
        else if (/^(positive|negative|zero|undefined)$/.test(x)) chk(n === 2, x);
        else if ((m = /^(\(.+?\)) and (\(.+?\)): (.+)$/.exec(x)) && n === 3) { const a = P(m[1]), b = P(m[2]); chk(b[0] !== a[0] && fq(b[1] - a[1], b[0] - a[0]) === m[3], x); }
        else if ((m = /^(y = .+): slope (.+), y-intercept (.+)$/.exec(x))) { const l = lineOf(m[1]); chk(near(l[0], val(m[2])) && near(l[1], val(m[3])), x); }
        else if ((m = /^(y = .+): y is (.+) \(a straight line through (\(.+\))\)$/.exec(x))) { const l = lineOf(m[1]), ys = NS(m[2]); chk(ys.length === 5 && ys.every((y, i) => near(l[0] * (i - 2) + l[1], y) && Math.abs(y) <= 5) && J(P(m[3])) === J([0, l[1]]), x); }
        else if ((m = /^(y = .+): through (\(.+?\)) and (\(.+?\))$/.exec(x))) { const l = lineOf(m[1]); chk([P(m[2]), P(m[3])].every(p => near(l[0] * p[0] + l[1], p[1]) && Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5), x); }
        else if ((m = /^y = [^:]+$/.exec(x)) && n === 5) { const l = lineOf(x); chk(!isNaN(l[0]) && Math.abs(l[1]) <= 5, x); }
        else if ((m = /^\([a-d]\) (yes|no, x = (−?\d+) has two outputs)$/.exec(x))) chk(n === 6, x);
        else if ((m = /^f\(x\) = (.+?): (.+)$/.exec(x))) chk(m[2].split(", ").every(p => { const q = /^f\((−?\d+)\) = (−?\d+)$/.exec(p); return q && num(calc(m[1], { x: Number(q[1].replace("−", "-")) })) === q[2]; }), x);
        else if ((m = /^y (.+): (not linear|linear, rate (−?\d+))$/.exec(x))) { const ys = NS(m[1]), ds = ys.slice(1).map((y, i) => y - ys[i]), lin = ds.every(d => d === ds[0]); chk(m[2] === "not linear" ? !lin : lin && num(ds[0]) === m[3], x); }
        else if ((m = /^starts at (\d+), rate (−?\d+), (y = .+)$/.exec(x))) { const l = lineOf(m[3]); chk(near(l[1], Number(m[1])) && num(l[0]) === m[2], x); }
        else if ((m = /^(.+ = .+): ([a-z]) = (−?\d+)$/.exec(x)) && n === 8) { const env = {}; env[m[2]] = Number(m[3].replace("−", "-")); chk(holds(m[1], env) && near(count1(m[1], m[2]), env[m[2]]), x); }
        else if ((m = /^(.+ = .+): (none|every number|one, x = (−?\d+))$/.exec(x)) && n === 9) { const r = count1(m[1], "x"); chk(m[2] === "none" ? r === "none" : m[2] === "every number" ? r === "all" : near(r, Number(m[3].replace("−", "-"))), x); }
        else if ((m = /^(y = .+) and (y = .+): (\(.+\))$/.exec(x))) { const p = P(m[3]), r = count2(m[1], m[2]); chk(Array.isArray(r) && near(r[0], p[0]) && near(r[1], p[1]) && Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5 && [m[1], m[2]].every(eq => Math.abs(lineOf(eq)[1]) <= 5), x); }
        else if ((m = /^(.+ = .+) and (.+ = .+): x = (\d+), y = (\d+)$/.exec(x))) { const env = { x: Number(m[3]), y: Number(m[4]) }; chk(holds(m[1], env) && holds(m[2], env) && Array.isArray(count2(m[1], m[2])), x); }
        else bad.push("unread: " + n + " " + x); })); });
    ok(seen > 2000 && !bad.length, "40 weeks of pages for each of the ten stages: every answer on the grown-up's line (" + seen + " of them) is right by this test's own arithmetic, and every point and line stays on the grid", bad.slice(0, 6)); }
  // what the child sees matches the grown-up's line: the function tables and the slope pictures
  { let bad = []; for (let wk = 1; wk <= 30; wk++) { const g = NB.generate("zed", ctx("zed", only(6), L78, "week" + wk)), pg = page(g.student), line = guide(g), bx = pg.split('<div class="lfn-box"').slice(1).find(b => /is it a function\?/.test(b));
      if (!bx) { bad.push("no box " + wk); continue; }
      const tabs = bx.split("<table").slice(1).map(t => t.split("</table>")[0].split("<tr>").slice(1).map(r => r.split("<td").slice(2).map(c => Number(text("<td" + c).replace("−", "-"))))), ans = (/\(a\) .*?\(d\) [^;.]*/.exec(line) || [""])[0].split(" · ");
      if (tabs.length !== 4 || ans.length !== 4) { bad.push("shape " + wk); continue; }
      tabs.forEach((t, i) => { const fn = t[0].every((x, k) => t[0].every((x2, k2) => x !== x2 || t[1][k] === t[1][k2])), m = /no, x = (−?\d+)/.exec(ans[i]);
        if (fn !== /yes$/.test(ans[i]) || (m && t[0].filter(x => x === Number(m[1].replace("−", "-"))).length !== 2)) bad.push(wk + "/" + i); }); }
    ok(!bad.length, "30 weeks of “is it a function?”: each printed table is a function exactly when the grown-up's line says yes, and a no names the x that is there twice", bad.slice(0, 6));
    bad = []; const WORD = (x1, y1, x2, y2) => Math.abs(x1 - x2) < 0.6 ? "undefined" : Math.abs(y1 - y2) < 0.6 ? "zero" : ((y2 - y1) / (x2 - x1) < 0 ? "positive" : "negative");   // on the page y grows downward
    for (let wk = 1; wk <= 30; wk++) { const g = NB.generate("zed", ctx("zed", only(2), L78, "week" + wk)), pg = page(g.student), bx = pg.split('<div class="lfn-box"').slice(1), b = bx.find(t => /positive, negative, zero or undefined/.test(t)), i = bx.indexOf(b);
      const ans = guide(g).replace(/\.$/, "").replace(/^.*box by box: /, "").split("; ")[i].replace(/^\(\d\) /, "").split(" · "), lines = (b.match(/<line [^>]*stroke-width="2.8"[^>]*>/g) || []).map(l => ["x1", "y1", "x2", "y2"].map(k => Number(new RegExp(k + '="([\\d.]+)"').exec(l)[1])));
      if (lines.length !== 3 || ans.length !== 3 || !lines.every((l, k) => WORD(l[0], l[1], l[2], l[3]) === ans[k])) bad.push(wk);
      const b2 = bx.find(t => /count the rise and the run/.test(t)), dots = (b2.match(/<circle [^>]*>/g) || []).length; if (dots !== 4 || (b2.match(/stroke-width="2.8"/g) || []).length !== 2) bad.push("dots " + wk); }
    ok(!bad.length, "30 weeks of slope pictures: each drawn line slopes the way the grown-up's line says, and each rise-and-run grid has one line and its two dots", bad.slice(0, 6)); }
  { const g = NB.generate("zed", ctx("zed", only(8), L78, "week20")), g2 = NB.generate("zed", ctx("zed", only(8), L78, "week20")), g3 = NB.generate("zed", ctx("zed", only(8), L78, "week21"));
    ok(page(g.student) === page(g2.student) && guide(g) === guide(g2) && page(g.student) !== page(g3.student), "the same week always prints the same page; the next week has new numbers"); }
  { const seen = new Set(); let tot = 0; for (let wk = 1; wk <= 40; wk++) guide(NB.generate("zed", ctx("zed", only(8), L78, "week" + wk))).replace(/^.*box by box: /, "").split(/ · |; /).forEach(x => { seen.add(x.replace(/^\(\d\) /, "")); tot++; });
    ok(seen.size > tot * 0.9, "over 40 weeks the equations hardly ever repeat (" + seen.size + " different of " + tot + ")"); }
  // the page comes with the cards, in every library notebook, and nothing else changes
  [["7th–8th", L78], ["5th–6th", L56], ["3rd–4th", L34]].forEach(([nm, ex]) => { const g1 = NB.generate("zed", ctx("zed", other.concat(upto(2, 2)), ex)), g0 = NB.generate("zed", ctx("zed", other, ex)), pg = page(g1.student), ln = guide(g1), tg = page(NB.generate("zed", ctx("zed", other.concat(upto(2, 2)), Object.assign({ nbPageTags: true }, ex))).student);
    ok(pg && !page(g0.student) && g1.student.split(pg).join("") === g0.student && /<div class="page" data-nb-day="week" data-nb-name="Lines and functions"/.test(tg) && ln && g1.parent.split(ln).length === 2, "the " + nm + " library notebook: the cards bring one Lines and functions page (tagged “Lines and functions” for the day menu and pages a day) and one guide line; taking the page out leaves the notebook as it was"); });
  { const all = upto(10, 10), n1 = all.length; const tagged = NB.generate("zed", ctx("zed", other.concat(all), Object.assign({ nbPageTags: true, pageTurns: { on: true, perDay: 5 } }, L78)));
    ok(n1 === 295 && tagged && typeof tagged.student === "string" && !/NaN/.test(page(tagged.student)), "with pages a day on, the notebook still builds with the page among the weekly pages that take turns"); }
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", L12], ["zed", L34], ["zed", L56], ["zed", L78]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with none of its cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8) builds exactly as before");
  ok(["julian", "lucy", "ellis", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, upto(10, 10))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K notebook and Lucy's, Ellis's and Lincoln's own notebooks have no Lines and functions page (none of them is in 8th grade; not built for them)");
  // a missed card brings its kind back (MISSBACK), and Mom's review card knows the decks
  ok(once(NBSRC, 'if (typeof lfnWeek === "function") lfnWeek = pairs(lfnWeek, function (it) { return LFN_DECKS[mbS(it)] ? lfnKind(it.subject, it.prompt) : ""; }, LFN_KINDS, 3);') && once(NBSRC, 'Before Algebra|Coordinate Grid|Algebra Steps|Slope and Lines|Functions|Solving Equations"'), "a missed card of its decks brings its kind of box back (one line in the missed-card block), and the review card lists its three decks with the other algebra decks"); }

console.log("\n7. The places a unit joins, and the fixture");
{ const line = HTML.split("\n").filter(l => /\/\/ 📈 LINEFUNC: the placement line$/.test(l));
  ok(line.length === 1 && /^    ,\{key:"lines",name:"Lines and functions",from:9,ends:\{"lines functions":10\}/.test(line[0]) && HTML.indexOf(line[0]) > HTML.indexOf('{key:"algebra",name:"Patterns and before algebra"') && HTML.indexOf(line[0]) < HTML.indexOf('{key:"spelling",pic:'), "the math placement check has one line for it, after the algebra line, asked from 8th grade (test_place_check.js checks its rungs against the unit)");
  const rungs = new Function("return [" + line[0].trim().replace(/^,/, "").replace(/\s*\/\/.*$/, "") + "]")()[0].rungs;
  ok(J(rungs.map(r => [r[0], r[1], r[5][0][1]])) === J([["slope", 9, 1], ["line", 9, 4], ["function", 9, 6], ["longer", 9, 8], ["system", 9, 10]]) && rungs.every(r => r[4].length === 4 && r[5][0][0] === "lines functions"), "five rungs, each four things to ask: slope starts stage 1, y = mx + b stage 4, functions stage 6, longer equations stage 8, two equations stage 10");
  const key = {}; cards.forEach(c => { key[c.name.replace(/\?$/, "")] = c.def.split(" · ")[0]; });
  const asked = [].concat(...rungs.map(r => r[4])), same = asked.filter(q => key[q[0].replace(/[.?]$/, "")] !== undefined);
  ok(same.length >= 12 && same.every(q => { const d = key[q[0].replace(/[.?]$/, "")]; return d.toLowerCase().indexOf(q[1].toLowerCase()) === 0 || (q[1] === "none" && /^None/.test(d)); }), "the things it asks that are also drill cards have the drill card's answer (" + same.length + " of " + asked.length + ")", same.filter(q => key[q[0].replace(/[.?]$/, "")].toLowerCase().indexOf(q[1].toLowerCase()) !== 0).map(q => q[0] + " → " + q[1] + " / " + key[q[0].replace(/[.?]$/, "")])); }
ok(OLDHTML.indexOf("LINEFUNC") < 0 && !/lfp[A-Z]|LFP_|lines_functions|lines functions/.test(OLDHTML.split("\n").filter(l => l.length < 5000).join("\n")) && FIX.out(OLDHTML) === OLDHTML && OLDHTML.length < HTML.length, "lines_functions_out.js takes every piece out of index.html (and leaves a tree without it alone)");
ok(OLDNB.indexOf("LINEFUNC") < 0 && !/lfn[A-Z]|lfnw|LFN_|lfp[A-Z]/.test(OLDNB.split("\n").filter(l => l.length < 5000).join("\n")) && FIX.nb(OLDNB) === OLDNB, "…and out of notebooks.js");
{ const chain = require("./test_fixtures/control_chain.js"), sw = fs.readFileSync(path.join(__dirname, "test_fixtures/story_words_out.js"), "utf8");
  ok(typeof FIX.controlChain === "string" && FIX.controlChain && (!chain.stripNew || chain.stripNew(HTML).indexOf("LINEFUNC") < 0) && sw.split('require("./lines_functions_out.js")').length === 3, "control_chain.js finds it by itself, and story_words_out.js takes it out first (the older path tests start there)"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

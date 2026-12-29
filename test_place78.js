// 🧭 PLACE78 — the placement checks reach inside the 7th and 8th grade stages, so a stronger child starts further along
// (Adrienne 2026-12-28, asked what keeps 7th and 8th at about 7.5 of 10 — "placement that can start a stronger child further
// along": "Yes, fix those three"). Runs the app's own units, the start button, the weekly feed and the checks, with a pretend
// family. Run: node test_place78.js
//   1. the block: one, dated, right after the checks; it starts nothing and writes nothing of its own; the fixture
//   2. the new steps: real stages with cards, in order, a step for each stage or two up to the last stage; spelling words are
//      the stage's own; the sums on the answer key
//   3. a pretend family, the checks given tap by tap: a 7th grader at level, a stronger one, the strongest, a weaker one;
//      an 8th grader at level and a stronger one; how few steps each is asked
//   4. what "knows it all" means now, and Money never below the grade's start
//   5. a result saved before this means what it meant then; younger grades are exactly as before
//   6. a parent's-choice stage is never a placement
//   7. the one write (the small mark), dry run, not Mom; a child in a unit is never moved; the feed; the printed check
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FX = require("./test_fixtures/place78_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// PLACECHECK_START", B = "// PLACECHECK_END\n", A78 = "// PLACE78_START", B78 = "// PLACE78_END\n";
const BLK = HTML.slice(HTML.indexOf(A78), HTML.indexOf(B78) + B78.length);
const CODE = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// the same small app test_place_check.js builds (the units, the start buttons, the weekly feed, the grade starts, the reading
// path, the checks), with this block after the checks when the tree has it
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// READFLOW_END"));   // the units, the start buttons, the weekly feed, the grade starts, the one tap, the reading path
  const mine = src.indexOf(A) >= 0 ? src.slice(src.indexOf(A), src.indexOf(B78) >= 0 ? src.indexOf(B78) + B78.length : src.indexOf(B) + B.length) : "";
  const BANKS = src.slice(src.indexOf("const MAST_LINCOLN_BANK="), src.indexOf("const MAST_FLASH_KIDS"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut", "keepScroll"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const els = {};
  const mkEl = (id) => ({ id: id, style: {}, innerHTML: "", scrollTop: 0, parentNode: null, removeChild(c) { delete els[c.id]; c.parentNode = null; }, appendChild(c) { c.parentNode = this; els[c.id] = c; } });
  const body = mkEl("body");
  const G = { writes: [], tx: [], renders: 0, opened: [], mom: true, dry: false, masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, els: els,
    ns: o.ns || {}, pk: o.pk || {},
    grade: { pip: { key: "PreK", from: "family" }, kit: { key: "K", from: "family" }, robin: { key: "1", from: "family" }, sam: { key: "2", from: "override" }, pat: { key: "3", from: "family" }, quinn: { key: "4", from: "family" }, big: { key: "6", from: "family" }, own: { key: "3", from: "family" } } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); },
    on() {}, transaction(fn) { const v = fn(null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === "own" ? [] : [{ key: "" }, { key: "lib34" }]) }, pageXOffset: 0, pageYOffset: 0,
    open() { const w = { html: "", document: { open() {}, write(h) { w.html += h; }, close() {} }, focus() {}, print() {} }; G.opened.push(w); return w; } };
  const document = { body: body, getElementById: (id) => (id === "content" ? { innerHTML: "" } : els[id] || null), createElement: () => mkEl(""), querySelector: (s) => els[String(s).replace(/^#/, "")] || null };
  const w = new Function("G", "db", "window", "document", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings=G.ns; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=true;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){} function renderNotebook(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){}, getItem(){ return null; } };
    function ldPin(){ return null; } function ugpCardHtml(){ return ""; } function subjName(k,s){ return s; } function gwShowToast(){}
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbLevelGrade(kid){ return G.grade[kid]||null; }
    G.path=G.path||{};
    window.nbWrPathOn=function(k){ return !!(G.path[k+"/w/on"]); }; window.nbWrPathStep=function(k){ return G.path[k+"/w/step"]||1; }; window.nbWrPathSetOn=function(k,v){ G.path[k+"/w/on"]=v; }; window.nbWrPathSetStep=function(k,n){ G.path[k+"/w/step"]=n; };
    window.nbCursiveOn=function(k){ return !!(G.path[k+"/c/on"]); }; window.nbCursiveStep=function(k){ return G.path[k+"/c/step"]||1; }; window.nbCursiveSetOn=function(k,v){ G.path[k+"/c/on"]=v; }; window.nbCursiveSetStep=function(k,n){ G.path[k+"/c/step"]=n; };
    function nbSetupRowHtml(kid){ return '<div id="nbsetup-row">BASE</div>'; }
    let masteryKid="robin"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    const navigator={}; const MAST_ANIMAL_EMOJI={};
    ${BANKS}
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    nbPkStartInfo=function(kid){ return G.pk[kid]||null; };
    ${mine}
    const has=(n)=>{ try{ return eval("typeof "+n)!=="undefined"; }catch(e){ return false; } };
    return { STARTER_UNITS, gruPlanAll:(k)=>gruPlanAll(k), gruPlan:(k)=>gruPlan(k), gruGo:(k)=>gruGo(k), gruRowHtml:(k)=>gruRowHtml(k), pkuPlan:(k)=>pkuPlan(k), pkuRowHtml:(k)=>pkuRowHtml(k), ufAll:(k)=>ufAll(k),
      units:()=>unitStudies, _ustCards, _ustStageDef, rfOn:(k)=>rfOn(k), rfSteps:(k)=>rfSteps(k), rfUnit:(d)=>rfUnit(d),
      P: has("PLC_CHECKS")?{ PLC_CHECKS, PLC_GRADES, plcCheck, plcRung, plcRungs, plcGi, plcLinesFor, plcStartIdx, plcStep, plcUnitId, plcLineStages, plcSaved, plcAt, plcStages, plcStage, plcPlanFix, plcSays, plcChecksFor,
        plcWrite, plcOpen, plcClose, plcBegin, plcTap, plcAll, plcAns, plcNext, plcBack, plcClear, plcHome, plcPrint, plcPrintHtml, plcRowHtml, plcAskNow, PLC_NOCHECK, PLC_PATHS, plcPathFound, plcPathSet, plcFoundGrade, plcMins, plcNextStage, setGradeFor:(f)=>{ plcGradeFor=f; }, ui:()=>plcUi, setDone:(f)=>{ plcOnDone=f; } }:null,
      X: has("P78_MORE")?{ P78_MORE, P78_OLD, p78Open, p78GradeStage, p78OldTop }:null };`)(G, db, window, document);
  w.G = G; return w;
}
const saved = (kid, res, mark) => { const p = {}; Object.keys(res).forEach((c) => { p[c] = Object.assign({ ts: 1, r: res[c] }, mark ? { x78: 1 } : {}); }); return { [kid]: { setup: { placement: p } } }; };
const byId = (plan) => { const m = {}; plan.forEach((p) => { m[p.id] = p.stage; }); return m; };
const TEENS = { ava: "7", ben: "7", cy: "7", dee: "7", eli: "8", fay: "8", gus: "5" };
function teen(src, o) { const w = boot(src, o); Object.keys(TEENS).forEach((k) => { w.G.grade[k] = { key: TEENS[k], from: "family" }; }); return w; }
const W = teen(HTML), O = teen(OLDHTML), P = W.P, X = W.X;
const id = (n) => P.plcUnitId(n);
const LINES = { "math/algebra": "before algebra", "spelling/dictate": "spelling", "grammar/grammar": "language arts: upper steps", "life/shapes": "shapes", "life/measure": "measure" };
const lineOf = (p, k) => { const ck = k.split("/"); return p.plcCheck(ck[0]).lines.find((l) => l.key === ck[1]); };
const choice = (u, n) => { const sd = (u.stages || []).find((s) => Number(s.n) === n); return !!sd && (/parent[’']s choice/i.test(String(sd.label || "")) || /parent/i.test(String(sd.pick || ""))); };

console.log("── 1. the block ──");
{
  ok(once(HTML, A78) && once(HTML, B78) && HTML.indexOf(B + A78) > 0, "one PLACE78 block, right after the placement checks");
  ok(/Adrienne 2026-12-28/.test(BLK) && /Yes, fix those three/.test(BLK) && /new-family walk of 2026-12-28/.test(BLK), "it carries her words, the date and what the walk found");
  ok(!/\.ref\(|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/.test(CODE) && /plcWrite=function\(kid,checkKey,obj\)\{ return p78Write0\(/.test(CODE), "it has no write of its own: the mark rides in the check's own one targeted write (Mom only, never in a dry run)");
  ok(!/_ustApply|_ustWrite|unitEnroll|masteryData|bankDirect|kidStage\s*\[|enrolled\s*\[[^\]]*\]\s*=/.test(CODE), "it starts no unit, writes no card and moves no stage");
  ok(!/"[a-z]+(_[a-z]+)*_path"/.test(CODE) && !/lincoln|ellis|lucy|julian|taylor|makenzie|caleb/i.test(CODE) && BLK.indexOf("\u{1F500}") < 0, "no unit's id and no child's name is written in the block");
  ok(OLDHTML === HTML.replace(BLK, "") && !/PLACE78|\bp78[A-Z]|\bP78_/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && require("./test_fixtures/control_chain.js").files().indexOf("place78_out.js") >= 0 && /^\d{4}-\d{2}-\d{2}[a-z]?$/.test(FX.controlChain), "the fixture takes the whole block out and nothing else; nothing outside names it; it is in the control chain");
  const PC = require("./test_fixtures/place_check_out.js");
  ok(!/PLACE78|PLACECHECK/.test(PC.out(HTML)) && FX.controlChain > PC.controlChain, "place_check_out.js takes this out first (the block is nothing without the checks)");
  ok(O.X === null && J(O.P.PLC_CHECKS.map((c) => c.lines.map((l) => l.rungs.length))) !== J(P.PLC_CHECKS.map((c) => c.lines.map((l) => l.rungs.length))), "without the block the checks are the shorter ones");
}

console.log("\n── 2. the new steps ──");
{
  ok(J(Object.keys(X.P78_MORE)) === J(Object.keys(LINES)) && Object.keys(LINES).every((k) => X.P78_MORE[k].unit === LINES[k]), "five lines grow: before algebra, spelling, upper grammar, shapes, measuring and graphs");
  let n = 0; const bad = [], order = [], sizes = [], gaps = [], grades = [], keys = [], lasts = [], firsts = [], words = [];
  Object.keys(LINES).forEach((k) => {
    const m = X.P78_MORE[k], l = lineOf(P, k), l0 = lineOf(O.P, k), u = W.STARTER_UNITS[id(m.unit)](), old = X.P78_OLD[k];
    if (old.n !== l0.rungs.length || l.rungs.length !== l0.rungs.length + m.rungs.length || J(l.rungs.slice(0, old.n)) !== J(l0.rungs)) bad.push([k, "the old steps are not as they were"]);
    const all = P.plcRungs(l), seen = {}; all.forEach((r) => { if (seen[r.key]) keys.push([k, r.key]); seen[r.key] = 1; });
    // the shorter line asked up to old.ends (its last step covers the stages up to there); a line that named none: its last step's stage
    let prev = old.ends != null ? old.ends : Math.max.apply(null, [0].concat(P.plcRungs(l0).map((r) => Math.max.apply(null, [0].concat(r.to.filter((t) => t[0] === m.unit).map((t) => t[1])))))), pg = 0;
    const lastStage = Math.max.apply(null, u.stages.map((s) => Number(s.n)).filter((s) => W._ustCards(u, s).length > 0 && !choice(u, s)));
    if (m.last !== lastStage || l.ends[m.unit] !== lastStage) lasts.push([k, m.last, lastStage]);
    // the first new step is the stage the shorter line sent "knows it all" to (so an older result still means the same)
    if (old.ends != null && m.rungs[0][5][0][1] !== O.P.plcNextStage(id(m.unit), old.ends)) firsts.push([k, m.rungs[0][5][0][1]]);
    P.plcRungs({ rungs: m.rungs }).forEach((r) => { n++;
      if (r.items.length < 4 || r.items.length > 5 || r.need !== r.items.length - 1) sizes.push([k, r.key]);
      if (r.to.length !== 1 || r.to[0][0] !== m.unit || !(W._ustCards(u, r.to[0][1]).length > 0) || choice(u, r.to[0][1])) bad.push([k, r.key, r.to]);
      const st = r.to[0][1]; if (st <= prev) order.push([k, r.key]); if (st - prev > 2) gaps.push([k, r.key, prev, st]); prev = st;
      if ((r.g !== 8 && r.g !== 9) || r.g < pg) grades.push([k, r.key, r.g]); pg = r.g;
      if (k === "spelling/dictate") { const have = W._ustCards(u, st).map((c) => String(c.name)); r.items.forEach((it) => { const wd = String(it).replace(/ \(.*\)$/, ""); if (have.indexOf(wd) < 0) words.push([r.key, wd]); }); }
    });
    if (prev !== lastStage) lasts.push([k, "the last step stops at", prev]);
  });
  ok(n === 38, "38 new steps in all", n);
  ok(!bad.length, "every new step names its own unit and one stage of it that has cards and is not a parent's-choice stage; the older steps are untouched", bad);
  ok(!order.length && !gaps.length, "down each line the stages only go up, a step for each stage or two (no stage is jumped by more than one)", [order, gaps]);
  ok(!grades.length, "each new step is a 7th or an 8th grade step, 7th first", grades);
  ok(!keys.length && !sizes.length, "step keys are their own on the line; each step asks four or five things and is known at all but one", [keys, sizes]);
  ok(!lasts.length, "each line now asks through the unit's last stage, and says so (ends)", lasts);
  ok(!firsts.length, "the first new step is the very stage the shorter line sent a child who knew it all to", firsts);
  ok(!words.length, "every spelling word is a word of that stage's own list", words);
  // no step of ANY check names a parent's-choice stage
  const pc = []; P.PLC_CHECKS.forEach((c) => c.lines.forEach((l) => P.plcRungs(l).forEach((r) => r.to.forEach((t) => { if (t[0][0] === "~") return; const u = W.STARTER_UNITS[id(t[0])](); if (choice(u, t[1])) pc.push([l.key, r.key, t]); }))));
  ok(!pc.length, "no step of any check names a parent's-choice stage", pc);
  // the answer key: every sum that can be worked from the question alone
  const eq = (q, a, want) => { const r = X.P78_MORE; let hit = null; Object.keys(r).forEach((k) => r[k].rungs.forEach((g) => g[4].forEach((it) => { if (Array.isArray(it) && it[0] === q) hit = it[1]; }))); return hit === a && want === true; };
  const sums = [
    ["What is 12²?", "144", 12 * 12 === 144], ["What is √81?", "9", 9 * 9 === 81], ["Which two whole numbers is √20 between?", "4 and 5", 16 < 20 && 20 < 25],
    ["Simplify 2x − 7x + 4.", "−5x + 4", 2 - 7 === -5], ["Multiply it out: 5(2y − 3).", "10y − 15", 5 * 2 === 10 && 5 * 3 === 15], ["Simplify 3(x + 2) + 4x.", "7x + 6", 3 + 4 === 7 && 3 * 2 === 6], ["Take out the common factor: 8n − 20.", "4(2n − 5)", 4 * 2 === 8 && 4 * 5 === 20],
    ["Solve 4x + 7 = 31.", "x = 6", 4 * 6 + 7 === 31], ["Solve 3n + 10 = 1.", "n = −3", 3 * -3 + 10 === 1], ["Solve 2(y + 9) = 40.", "y = 11", 2 * (11 + 9) === 40], ["Solve 2x + 3x = 35.", "x = 7", 5 * 7 === 35],
    ["Solve x + 4 > 10.", "x > 6", 10 - 4 === 6], ["Solve 4a − 6 > 18.", "a > 6", (18 + 6) / 4 === 6], ["Solve −2x > 8.", "x < −4 (the sign flips)", 8 / -2 === -4], ["Is 3 a solution of 2x + 1 > 9?", "no (the left side comes to 7)", 2 * 3 + 1 === 7],
    ["Write 2³ × 2⁴ as one power.", "2⁷", 3 + 4 === 7], ["Write x⁷ ÷ x² as one power.", "x⁵", 7 - 2 === 5], ["Write 2⁻³ without a negative exponent.", "1 over 8", Math.pow(2, 3) === 8],
    ["Write 62,000,000 in scientific notation.", "6.2 × 10⁷", 6.2e7 === 62000000], ["Write 2.5 × 10³ as a plain number.", "2,500", 2.5e3 === 2500], ["Write 0.003 in scientific notation.", "3 × 10⁻³", 3e-3 === 0.003], ["Which is bigger, 9 × 10² or 1 × 10³?", "1 × 10³", 900 < 1000],
    ["What are the two solutions of x² = 81?", "9 and −9", 81 === 9 * 9], ["Which is bigger, √50 or 7?", "√50 (7 is √49)", 49 < 50],
    ["A circle has a radius of 7 units. How long is its diameter?", "14 units", 7 * 2 === 14], ["A circle has a diameter of 12 units. How long is its radius?", "6 units", 12 / 2 === 6],
    ["Two angles make a straight line and one is 110 degrees. How big is the other?", "70 degrees", 180 - 110 === 70], ["A right triangle has one angle of 48 degrees. How big is its third angle?", "42 degrees", 180 - 90 - 48 === 42], ["What is the complement of a 30 degree angle?", "60 degrees", 90 - 30 === 60],
    ["Leave pi in the answer: what is the circumference of a circle with a radius of 3 units?", "6π units", 2 * 3 === 6], ["Leave pi in the answer: what is the area of a circle with a radius of 3 units?", "9π square units", 3 * 3 === 9], ["Use 3.14 for pi: what is the circumference of a circle with a diameter of 20 units?", "62.8 units", Math.abs(3.14 * 20 - 62.8) < 1e-9],
    ["The point (5, 6) slides 2 left and 3 down. Where does it land?", "(3, 3)", 5 - 2 === 3 && 6 - 3 === 3], ["A side of 4 units is made 3 times as big. How long is the new side?", "12 units", 4 * 3 === 12], ["A side grows from 5 units to 20 units. What is the scale factor?", "4", 20 / 5 === 4],
    ["Two similar triangles: sides of 2 and 5 units on the small one match sides of 6 and how many units on the big one?", "15 units", 5 * (6 / 2) === 15],
    ["A line crosses two parallel lines and one inside angle is 125 degrees. How big is the inside angle on the same side?", "55 degrees", 180 - 125 === 55], ["A triangle has inside angles of 50 and 60 degrees. How big is the outside angle at the third corner?", "110 degrees", 50 + 60 === 110],
    ["A right triangle has legs of 3 and 4 units. How long is the longest side?", "5 units", 9 + 16 === 25], ["A right triangle has a longest side of 13 units and one leg of 5 units. How long is the other leg?", "12 units", 169 - 25 === 144], ["The foot of a ladder is 6 feet from a wall and its top is 8 feet up the wall. How long is the ladder?", "10 feet", 36 + 64 === 100],
    ["Leave pi in the answer: what is the volume of a cylinder with a radius of 2 units and a height of 5 units?", "20π cubic units", 2 * 2 * 5 === 20], ["Leave pi in the answer: what is the volume of a cone with a radius of 3 units and a height of 4 units?", "12π cubic units", 3 * 3 * 4 / 3 === 12], ["Leave pi in the answer: what is the volume of a sphere with a radius of 3 units?", "36π cubic units", 4 * 27 / 3 === 36],
    ["In that bag, what is the chance of picking the yellow marble?", "1 out of 8", 7 + 1 === 8], ["What is the lower quartile of 2, 4, 7, 9, 12, 15 and 20?", "4", true], ["What is the upper quartile of 2, 4, 7, 9, 12, 15 and 20?", "15", true], ["The lower quartile is 14 and the upper quartile is 22. What is the interquartile range?", "8", 22 - 14 === 8],
    ["A spinner has 4 equal parts and 1 is red. In 100 spins, about how many reds do you expect?", "about 25", 100 / 4 === 25], ["How many outcomes are there when you pick 1 of 3 shirts and 1 of 4 pants?", "12", 3 * 4 === 12], ["A coin is flipped and a number cube is rolled. What is the probability of heads and a 6?", "1 out of 12", 2 * 6 === 12],
    ["In a random sample of 50 students, 10 walk to school. About how many of 400 students walk to school?", "about 80", 400 * 10 / 50 === 80], ["In a random sample of 25 marbles, 10 are red. About how many of 500 marbles are red?", "about 200", 500 * 10 / 25 === 200], ["Class A jumped 5, 7 and 9 times. What is the mean?", "7", (5 + 7 + 9) / 3 === 7],
    ["A line of best fit is height = 20 + 3 × weeks. What height does it predict for 6 weeks?", "38", 20 + 3 * 6 === 38], ["A row of a two-way table has a total of 40 and one of its two boxes says 25. What does the other box say?", "15", 40 - 25 === 15], ["40 of the 50 students with a curfew do chores. What percent is that?", "80 percent", 40 / 50 === 0.8], ["30 of 60 boys and 45 of 60 girls play a sport. Which group is more likely to play a sport?", "the girls", 45 / 60 > 30 / 60]
  ];
  const off = sums.filter((s) => !eq(s[0], s[1], s[2])).map((s) => s[0]);
  ok(sums.length >= 55 && !off.length, "the answer key: " + sums.length + " answers worked again here, all right", off);
  const med = (a) => { const s = a.slice().sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; }, d = [2, 4, 7, 9, 12, 15, 20];
  ok(med(d.slice(0, 3)) === 4 && med(d.slice(4)) === 15, "the quartiles on the key are worked the way the unit's cards work them");
}

// Give a check tap by tap, the way Mom would: knows(unit plain name, stage, rung) says whether the child knows a step.
// → how many steps were asked on each line.
function give(w, kid, check, knows) {
  const p = w.P, asked = {}; if (!p.plcOpen(kid, check)) throw new Error("the check did not open: " + check);
  for (let i = 0; i < 200 && p.ui() && p.ui().view === "run"; i++) {
    const a = p.plcAskNow(); if (!a) break; asked[a.line.key] = (asked[a.line.key] || 0) + 1;
    const t = a.rung.to[0]; p.plcAll(t ? !!knows(t[0], t[1], a.rung) : true); p.plcNext();
  }
  if (!p.ui() || p.ui().view !== "done") throw new Error("the check did not finish: " + check);
  p.plcClose(); return asked;
}
// a child who knows every stage below `at[unit]` (and everything of a unit not named)
const upTo = (at) => (un, st) => (at[un] == null ? true : st < at[un]);
const U = ["before algebra", "spelling", "language arts: upper steps", "shapes", "measure"];
const stagesOf = (w, kid) => { const g = byId(w.gruPlanAll(kid)); return U.map((n) => (id(n) in g ? g[id(n)] : null)); };
const giveAll = (w, kid, at) => { const asked = {}; ["math", "spelling", "grammar", "life"].forEach((c) => Object.assign(asked, give(w, kid, c, upTo(at)))); return asked; };

console.log("\n── 3. a pretend family ──");
{
  const w = teen(HTML), base7 = stagesOf(w, "ava"), base8 = stagesOf(w, "eli");
  ok(J(base7) === J([11, 17, 9, 11, 24]) && J(base8) === J([15, 21, 9, 16, 28]), "with no check: a 7th grader starts before algebra 11, spelling 17, upper grammar 9, shapes 11, measuring 24; an 8th grader 15, 21, 9, 16, 28", [base7, base8]);
  const every = byId(w.gruPlanAll("ava"));

  // Ava, 7th grade, right at level: knows the 6th grade work, not the 7th
  const a1 = giveAll(w, "ava", { "before algebra": 11, "spelling": 17, "language arts: upper steps": 9, "shapes": 11, "measure": 24 });
  ok(J(stagesOf(w, "ava")) === J(base7), "Ava, at level: every unit starts where the grade starts it", stagesOf(w, "ava"));
  ok(a1.algebra === 2 && a1.dictate === 2 && a1.shapes === 2 && a1.measure === 3 && a1.grammar <= 4, "…and she is asked two or three steps a line, not the ladder", a1);
  const after = byId(w.gruPlanAll("ava")), others = Object.keys(every).filter((k) => U.map(id).indexOf(k) < 0 && [id("ratio"), id("math fluency"), id("money"), id("muldiv"), id("fractions")].indexOf(k) < 0);
  ok(others.length >= 9 && others.every((k) => after[k] === every[k]), "the units no check speaks for (science, vocabulary, history …) keep the grade's stage (" + others.length + " units)");

  // Ben, 7th grade, stronger: part way into the 7th grade work
  const b1 = giveAll(w, "ben", { "before algebra": 14, "spelling": 20, "language arts: upper steps": 14, "shapes": 16, "measure": 26 });
  ok(J(stagesOf(w, "ben")) === J([14, 20, 14, 16, 26]), "Ben, stronger: before algebra starts at solving inequalities (14), spelling at 20, upper grammar at 14, shapes at flips, turns and slides (16), measuring at sampling (26)", stagesOf(w, "ben"));
  ok(J(stagesOf(O, "ben")) === J(base7) && Object.keys(b1).every((k) => b1[k] <= 6), "…where before he could only land on the first 7th grade stage; six steps a line at most", b1);
  const rowB = w.gruPlanAll("ben").find((p) => p.id === id("before algebra"));
  ok(rowB.placed === true && /inequalities/i.test(rowB.what), "the start button's row says the stage in its own words and is marked as placed", rowB);
  const saysB = w.P.plcSays("ben", "math").map((x) => x.text).join(" | ");
  ok(/Before Algebra: start at Solving inequalities\./.test(saysB), "the result screen says it in plain words", saysB);

  // Cy, 7th grade, knows all of it
  giveAll(w, "cy", {});
  ok(J(stagesOf(w, "cy")) === J([null, null, null, null, null]), "Cy, who knows every step: none of the five is started (he has been asked through the last stage)", stagesOf(w, "cy"));
  ok(/Before Algebra: Cy already knows what this unit teaches, so it is not started\./.test(w.P.plcSays("cy", "math").map((x) => x.text).join(" | ")), "…and the result screen says he already knows it");

  // Dee, 7th grade, weaker: still on 5th and 6th grade work
  giveAll(w, "dee", { "before algebra": 7, "spelling": 12, "language arts: upper steps": 4, "shapes": 7, "measure": 16 });
  ok(J(stagesOf(w, "dee")) === J([7, 12, 4, 7, 16]), "Dee, weaker: each unit starts lower, at the first thing she does not know yet (7, 12, 4, 7, 16)", stagesOf(w, "dee"));

  // Eli, 8th grade at level; Fay, 8th grade, stronger
  const e1 = giveAll(w, "eli", { "before algebra": 15, "spelling": 21, "language arts: upper steps": 12, "shapes": 16, "measure": 28 });
  ok(J(stagesOf(w, "eli")) === J([15, 21, 12, 16, 28]), "Eli, 8th grade at level: 15, 21, 16 and 28 as the grade starts them, upper grammar at 12 (he knew the steps before it)", stagesOf(w, "eli"));
  ok(e1.algebra === 2 && e1.dictate === 2 && e1.shapes === 2 && e1.measure === 2, "…two steps a line", e1);
  giveAll(w, "fay", { "before algebra": 17, "spelling": 23, "language arts: upper steps": 16, "shapes": 19, "measure": 29 });
  ok(J(stagesOf(w, "fay")) === J([17, 23, 16, 19, 29]), "Fay, 8th grade, stronger: 17, 23, 16, 19 and 29", stagesOf(w, "fay"));
  // a child who knows 8th grade work but stumbles on a 7th grade step is asked on down
  const w2 = teen(HTML); give(w2, "eli", "math", (un, st) => (un === "before algebra" ? st < 13 : true));
  ok(byId(w2.gruPlanAll("eli"))[id("before algebra")] === 13, "an 8th grader who does not know two-step equations yet starts there (13), below the 8th grade start");
}

console.log("\n── 4. knows it all, and Money ──");
{
  const tops = {}; P.PLC_CHECKS.forEach((c) => { tops[c.key] = {}; c.lines.forEach((l) => { tops[c.key][l.key] = "top"; }); });
  for (const kid of ["ava", "eli"]) {
    const base = byId(W.gruPlanAll(kid)), w = teen(HTML, { ns: saved(kid, tops, true) }), got = byId(w.gruPlanAll(kid)), old = byId(teen(OLDHTML, { ns: saved(kid, tops) }).gruPlanAll(kid));
    ok(old[id("money")] === 8 && got[id("money")] === base[id("money")] && base[id("money")] >= 16, kid + " (" + TEENS[kid] + "th grade) knows coins and change: Money starts at the grade's own stage (" + base[id("money")] + "), where it used to drop to stage 8, needs and wants", [old[id("money")], got[id("money")]]);
    ok(/Money: start at (Banks and ways to pay|Smart shopping)\./.test(w.P.plcSays(kid, "life").map((x) => x.text).join(" | ")), "…and the result screen says that stage");
    ok(U.every((n) => !(id(n) in got)), "…and the five units asked to their last stage are not started");
  }
  // a 7th grader who misses a coin step is still placed where the check found (lower is allowed when the child does not know it)
  const w = teen(HTML, { ns: saved("ava", { life: { money: "dollars" } }, true) });
  ok(byId(w.gruPlanAll("ava"))[id("money")] === 6, "a 7th grader who cannot make change yet starts Money there (6): only \"knows it all\" is lifted to the grade's stage");
}

console.log("\n── 5. older results, and younger grades ──");
{
  const tops = {}; P.PLC_CHECKS.forEach((c) => { tops[c.key] = {}; c.lines.forEach((l) => { tops[c.key][l.key] = "top"; }); });
  // saved before this block (no mark): "knew every step" of the shorter line
  const g7 = stagesOf(teen(HTML, { ns: saved("ava", tops) }), "ava"), o7 = stagesOf(teen(OLDHTML, { ns: saved("ava", tops) }), "ava");
  ok(J(o7) === J([11, 17, 12, null, 22]) && J(g7) === J([11, 17, 12, null, 24]), "a 7th grader's older \"knew every step\": before algebra 11, spelling 17, upper grammar 12 as then; shapes still not started (that line named no last stage then); measuring at the grade's 24, not below it at 22", [o7, g7]);
  const g8 = stagesOf(teen(HTML, { ns: saved("eli", tops) }), "eli");
  ok(J(g8) === J([15, 21, 12, null, 28]), "an 8th grader's older \"knew every step\": never below the 8th grade starts (15, 21, 28)", g8);
  // every younger grade: exactly as without the block, for results of every shape
  const firsts = {}, mids = {}; P.PLC_CHECKS.forEach((c) => { firsts[c.key] = {}; mids[c.key] = {}; c.lines.forEach((l) => { const l0 = lineOf(O.P, c.key + "/" + l.key); firsts[c.key][l.key] = l0.rungs[0][0]; mids[c.key][l.key] = l0.rungs[l0.rungs.length >> 1][0]; }); });
  const diff = [];
  // Money for a 5th or 6th grader who knows every coin step is the one thing that changes (her words 2026-12-28: "Yes, fix both"):
  // taken out of both sides here, and checked by itself below
  const noMoney = (w, kid) => { const m = w.P.plcStages(kid); delete m[id("money")]; return J([w.gruPlanAll(kid).filter((p) => p.id !== id("money")), w.ufAll(kid).filter((p) => p.id !== id("money")), m]); };
  const whole = (w, kid) => J([w.gruPlanAll(kid), w.ufAll(kid), w.P.plcStages(kid)]);
  for (const kid of ["robin", "sam", "pat", "quinn", "gus", "big", "own"]) for (const res of [null, tops, firsts, mids]) {
    const a = teen(HTML, { ns: res ? saved(kid, res) : {} }), b = teen(OLDHTML, { ns: res ? saved(kid, res) : {} });
    const moneyMay = res === tops && (kid === "gus" || kid === "big");
    if ((moneyMay ? noMoney(a, kid) !== noMoney(b, kid) : whole(a, kid) !== whole(b, kid))) diff.push([kid, res === tops ? "tops" : res === firsts ? "firsts" : res === mids ? "mids" : "none"]);
  }
  ok(!diff.length, "1st to 6th graders with a result saved before this (or none): the button's list, the weekly feed and every unit's answer are exactly as without the block, Money included, but for the two cases below (28 cases)", diff);
  // 5th and 6th graders who know every coin step: Money at the grade's own stage, never the 3rd grade stage 8
  for (const [kid, want, words] of [["gus", 10, /Money: start at Earning money\./], ["big", 13, /Money: start at Budgets\./]]) for (const mark of [false, true]) {
    const base = byId(teen(HTML).gruPlanAll(kid)), a = teen(HTML, { ns: saved(kid, { life: { money: "top" } }, mark) }), b = teen(OLDHTML, { ns: saved(kid, { life: { money: "top" } }) });
    ok(base[id("money")] === want && byId(b.gruPlanAll(kid))[id("money")] === 8 && byId(a.gruPlanAll(kid))[id("money")] === want && words.test(a.P.plcSays(kid, "life").map((x) => x.text).join(" | ")), kid + " (" + (TEENS[kid] || "6") + "th grade) knows every coin step" + (mark ? "" : ", result saved before this") + ": Money starts at the grade's own stage " + want + " (it used to drop to stage 8), and the result screen says so", [byId(b.gruPlanAll(kid))[id("money")], byId(a.gruPlanAll(kid))[id("money")]]);
  }
  { const a = teen(HTML, { ns: saved("big", { life: { money: "dollars" } }, true) });
    ok(byId(a.gruPlanAll("big"))[id("money")] === 6, "a 6th grader who cannot make change yet still starts Money there (6): a child the check finds lower is placed lower");
    const u = JSON.parse(JSON.stringify(W.STARTER_UNITS[id("money")]())); u.kidStage = { big: { stage: 8 } }; u.enrolled = { big: true };
    const inU = teen(HTML, { ns: saved("big", { life: { money: "top" } }), units: { [id("money")]: u } });
    ok(!(id("money") in byId(inU.gruPlanAll("big"))) && inU.units()[id("money")].kidStage.big.stage === 8 && inU.G.writes.length === 0, "a 6th grader already in Money at stage 8 is not moved and nothing is written");
    for (const kid of ["pip", "kit", "robin", "sam", "pat", "quinn"]) { const x = teen(HTML, { ns: saved(kid, { life: { money: "top" } }) }), y = teen(OLDHTML, { ns: saved(kid, { life: { money: "top" } }) }); if (J(x.P.plcStage(kid, id("money"))) !== J(y.P.plcStage(kid, id("money")))) diff.push(["money", kid]); }
    ok(!diff.length, "Pre-K to 4th graders who know every coin step: Money is exactly as before", diff); }
  const pk = { pk: { pip: { units: [{ key: "letters", name: "Letters", on: false }, { key: "numbers", name: "Numbers", on: false }] } } };
  ok(J(teen(HTML, Object.assign({ ns: saved("pip", { reading: { sounds: "sound" } }) }, pk)).pkuPlan("pip")) === J(teen(OLDHTML, Object.assign({ ns: saved("pip", { reading: { sounds: "sound" } }) }, pk)).pkuPlan("pip")), "the Pre-K / K button is as before");
  for (const kid of ["ava", "eli"]) ok(J(W.gruPlanAll(kid)) === J(O.gruPlanAll(kid)) && J(W.ufAll(kid)) === J(O.ufAll(kid)), kid + ": with no check given, the button's list and the weekly feed are exactly as before");
  // a 6th grader given the check NOW can go on into the 7th grade stages
  const w = teen(HTML); give(w, "big", "math", upTo({ "before algebra": 13 }));
  ok(byId(w.gruPlanAll("big"))[id("before algebra")] === 13, "a strong 6th grader checked from now on can land inside the 7th grade stages too (before algebra 13)");
}

console.log("\n── 6. a parent's-choice stage is never a placement ──");
{
  // a family's copy of the spelling unit where stage 21 has become a parent's-choice stage (made up, to try the guard)
  const mk = (ns) => { const u = JSON.parse(JSON.stringify(W.STARTER_UNITS[id("spelling")]())); u.stages.forEach((s) => { if (Number(s.n) === 21) s.label = "More Latin roots (a parent’s choice)"; if (Number(s.n) === 24) s.pick = "parent choice"; }); return teen(HTML, { ns: ns, units: { [id("spelling")]: u } }); };
  const w = mk(saved("eli", { spelling: { dictate: "spLatin" } }, true));
  ok(w.P.plcStage("eli", id("spelling")).stage === 22 && byId(w.gruPlanAll("eli"))[id("spelling")] === 22, "a result that points at a parent's-choice stage moves to the next stage that is not one (21 → 22)", w.P.plcStage("eli", id("spelling")));
  const w2 = mk(saved("eli", { spelling: { dictate: "spHardest" } }, true));
  ok(w2.P.plcStage("eli", id("spelling")).past === true && !(id("spelling") in byId(w2.gruPlanAll("eli"))), "…and with no stage after it, nothing is started");
  ok(w.P.plcNextStage(id("spelling"), 20) === 22 && w.P.plcNextStage(id("spelling"), 23) === null, "the stage after the last one asked is never a parent's-choice stage either");
  ok(X.p78Open(id("spelling"), 21) === true && w.X.p78Open(id("spelling"), 21) === false && w.X.p78Open(id("spelling"), 24) === false, "a stage counts as parent's choice by its name or its mark, as the start button reads it");
  // the real units: no placement of any shape lands on one
  const hits = []; const tops = {}; P.PLC_CHECKS.forEach((c) => { tops[c.key] = {}; c.lines.forEach((l) => { tops[c.key][l.key] = "top"; }); });
  for (const kid of ["ava", "eli", "big", "quinn"]) for (const mark of [true, false]) { const ww = teen(HTML, { ns: saved(kid, tops, mark) }), m = ww.P.plcStages(kid);
    Object.keys(m).forEach((k) => { if (typeof m[k].stage === "number" && choice(W.STARTER_UNITS[k](), m[k].stage)) hits.push([kid, k, m[k].stage]); }); }
  ok(!hits.length, "with the real units, \"knows it all\" never lands on a parent's-choice stage for any grade", hits);
}

console.log("\n── 7. the write, a child in a unit, the feed, the printed check ──");
{
  const w = teen(HTML); give(w, "ben", "spelling", upTo({ spelling: 20 }));
  const wr = w.G.writes;
  ok(wr.length === 1 && wr[0][0] === "set" && wr[0][1] === "notebookSettings/ben/setup/placement/spelling" && wr[0][2].x78 === 1 && wr[0][2].r.dictate === "spGreek2" && J(Object.keys(wr[0][2]).sort()) === J(["r", "ts", "x78"]), "a finished check is still one targeted set of that one spot, now with the small mark x78", wr);
  ok(w.G.ns.ben.setup.placement.spelling.x78 === 1, "the mark is on this device's copy too");
  const d = teen(HTML); d.G.dry = true; give(d, "ben", "spelling", upTo({ spelling: 20 }));
  ok(d.G.writes.length === 0, "dry run: nothing is written");
  const nm = teen(HTML); nm.G.mom = false;
  ok(nm.P.plcOpen("ben", "spelling") === false && nm.P.plcWrite("ben", "spelling", { ts: 1, r: { dictate: "top" } }) === false && nm.G.writes.length === 0 && !nm.G.ns.ben, "not Mom: no check, no write");
  w.P.plcOpen("ben"); w.P.plcClear("spelling");
  ok(w.G.writes.length === 2 && w.G.writes[1][0] === "remove" && w.G.writes[1][1] === "notebookSettings/ben/setup/placement/spelling", "Clear is still the one remove");
  // a child already in the unit is never moved
  const u = JSON.parse(JSON.stringify(W.STARTER_UNITS[id("spelling")]())); u.kidStage = { ben: { stage: 17 } }; u.enrolled = { ben: true };
  const inU = teen(HTML, { ns: saved("ben", { spelling: { dictate: "spFrench" } }, true), units: { [id("spelling")]: u } });
  ok(!(id("spelling") in byId(inU.gruPlanAll("ben"))) && inU.units()[id("spelling")].kidStage.ben.stage === 17 && inU.G.writes.length === 0 && /already in it, on Beginnings that blend in\. The check points to Words from French\. Nothing is changed/.test(inU.P.plcSays("ben", "spelling").map((x) => x.text).join(" ")), "a child already in the unit is never moved: the screen says where the check points and leaves it to Mom");
  // the weekly feed gets the same stage
  const f = teen(HTML, { ns: saved("ben", { math: { algebra: "inequal" } }, true) }), fr = f.ufAll("ben").find((p) => p.id === id("before algebra"));
  ok((!fr && !O.ufAll("ben").some((p) => p.id === id("before algebra"))) || (fr && fr.stage === 14), "the weekly feed starts the unit at the checked stage too", fr);
  // the printed check carries the new steps for a 7th grader, with the answers on the grown-up page only
  const html = W.P.plcPrintHtml("ava", "math"), cut = html.indexOf("For the grown-up");
  ok(cut > 0 && /Solve 4x \+ 7 = 31\./.test(html.slice(0, cut)) && !/n = −3/.test(html.slice(0, cut)) && /n = −3/.test(html.slice(cut)) && /Not known yet: start Before Algebra, Two-step equations\./.test(html.slice(cut)), "the printed math check has the new steps; the answers and where each leads are on the grown-up page only");
  const sp = W.P.plcPrintHtml("ava", "spelling"), scut = sp.indexOf("For the grown-up");
  ok(!/accompany|receipt/.test(sp.slice(0, scut)) && /accompany/.test(sp.slice(scut)) && /receipt/.test(sp.slice(scut)), "the printed spelling check never shows the child a word to spell");
  // the sheet shows a new step the way it shows the others
  const s = teen(HTML); s.P.plcOpen("ava", "life"); const a = s.P.plcAskNow(), box = s.G.els["plc-sheet"];
  ok(a.line.key === "shapes" && a.rung.key === "circleParts" && /Parts of a circle/.test(box.innerHTML) && /distance around a circle/.test(box.innerHTML) && !/circumference/.test(box.innerHTML), "a 7th grader's shapes part opens at Parts of a circle; the answer is not on the screen until Mom asks for it");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

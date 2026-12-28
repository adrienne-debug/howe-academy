// 🧮 The Pre-K notebook's numbers follow the kid's STAGE on the Math Fluency Path — notebooks.js NB_NUMSTAGE + index.html
// NB_NUMSTAGE_WIRE (one source, step 3 of PLAN_number_sense_2026-11-25.md §6a / §6d d). Her "Yes, start them", 2026-12-01, to
// "the notebook's number pages take their numbers from the kid's stage on the Math Fluency Path." Made-up kids only.
// Run: node test_nb_numbers_stage.js   (NO_CHROME=1 skips the page-fit measurement)
//   1. wiring: one marked block in each file, the hooks, read-only, no names, her dated yes
//   2. the app side: ctx.numStage from nsKidArea / nsCardsFor (stage 1–8, not enrolled, no unit); the read-only Notebook tab line
//   3. a kid NOT on the path (no ctx.numStage), a family without the unit, every school-age notebook: byte for byte the baseline
//      (= this notebooks.js minus NB_NUMSTAGE), at several drill states, follow the drills on and off, two+ weeks, three looks
//   4. a kid ON the path at stage 1, 2, 3, 5 and with the 21–100 pack: before → after for three weeks, and the rules
//   5. every Pre-K page and guide for a path kid still fits (headless Google Chrome)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;

// ── 1. wiring ───────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n1. Wiring");
const once = (s, a) => s.split(a).length === 2;
const NB_A = "  // NB_NUMSTAGE_START", NB_B = "  // NB_NUMSTAGE_END\n";
ok(once(SRC, NB_A) && once(SRC, NB_B) && SRC.indexOf(NB_A) === SRC.indexOf("  // JU_NUMBERS_AHEAD_END\n") + "  // JU_NUMBERS_AHEAD_END\n".length + 1, "one NB_NUMSTAGE block in notebooks.js, right after JU_NUMBERS_AHEAD_END");
const nbBlock = SRC.slice(SRC.indexOf(NB_A), SRC.indexOf(NB_B));
ok(/2026-12-01/.test(nbBlock) && /"Yes, start them"/.test(nbBlock), "the block quotes her dated yes");
// the hooks, each exactly once, and what they were
const HOOKS = [
  ["    var cur = numStageCur((ctx.curriculum && !pkCurricLevel(lv)) ? ctx.curriculum : pkCurriculum(ctx.masteryItems, lv, T.curOpt, ctx.letterSounds), ctx);   // NB_NUMSTAGE: a kid on the 🧮 path → the stage's numbers + one ten\n",
   "    var cur = (ctx.curriculum && !pkCurricLevel(lv)) ? ctx.curriculum : pkCurriculum(ctx.masteryItems, lv, T.curOpt, ctx.letterSounds);\n"],
  ["    var numStart = numStageStart(cur, juNumberStart(ctx.numberCursor, wkInt || 1, cur.numbersFront), ctx.numberCursor);   // NB_NUMSTAGE: past the stage's cap, round from the front\n    var curWk = numStageWeek(cur, numStart, days.length, ctx.juPicks);   // NB_NUMSTAGE · JU_NUMPICK",
   "    var numStart = juNumberStart(ctx.numberCursor, wkInt || 1, cur.numbersFront);\n    var curWk = juNumbersWeek(cur, numStart, days.length, ctx.juPicks);   // JU_NUMPICK"],
  ["    var cur = numStageCur(ctx.curriculum || juCurriculumFromMastery(ctx.masteryItems), ctx);   // NB_NUMSTAGE\n",
   "    var cur = ctx.curriculum || juCurriculumFromMastery(ctx.masteryItems);\n"],
  ["    cur = numStageWeek(cur, numStageStart(cur, juNumberStart(ctx.numberCursor, wk, cur.numbersFront), ctx.numberCursor), dayCount, ctx.juPicks);   // JU_NUMBERS_AHEAD (NB_NUMSTAGE: the stage's cap): same list",
   "    cur = juNumbersWeek(cur, juNumberStart(ctx.numberCursor, wk, cur.numbersFront), dayCount, ctx.juPicks);   // JU_NUMBERS_AHEAD: same list"],
  ["\n    if (o.cur.numbersStageCap != null && o.cur.numbersStageCap < cap) cap = o.cur.numbersStageCap;   // NB_NUMSTAGE: never past the 🧮 stage + one ten", ""],
];
ok(HOOKS.every(([a]) => once(SRC, a)), "five hook lines in notebooks.js (generatePreK ×2, juPlanPreview ×2, fdPlanNumbers' cap), each once");
let BASE = SRC.slice(0, SRC.indexOf(NB_A) - 1) + SRC.slice(SRC.indexOf(NB_B) + NB_B.length);
HOOKS.forEach(([a, b]) => { BASE = BASE.replace(a, b); });
ok(!/numStage|NUMSTAGE|NB_NUMSTAGE/.test(BASE), "the baseline (this notebooks.js minus the feature) has none of it");
ok(!/numStage|NUMSTAGE/.test(SRC.replace(nbBlock, "").replace(/[^\n]*NB_NUMSTAGE[^\n]*\n?/g, "")), "nothing else in notebooks.js names it");
ok(!FB.test(nbBlock) && !NAMES.test(nbBlock), "notebooks.js block: no Firebase or storage, no family or kid name");
const W_A = "// NB_NUMSTAGE_WIRE_START", W_B = "// NB_NUMSTAGE_WIRE_END\n";
const wire = HTML.slice(HTML.indexOf(W_A), HTML.indexOf(W_B));
ok(once(HTML, W_A) && once(HTML, W_B) && HTML.indexOf(W_A) === HTML.indexOf("// NB_FOLLOWDRILL_WIRE_END\n") + "// NB_FOLLOWDRILL_WIRE_END\n".length, "one NB_NUMSTAGE_WIRE block in index.html, right after NB_FOLLOWDRILL_WIRE_END");
ok(/2026-12-01/.test(wire) && /"Yes, start them"/.test(wire), "the wire block quotes her dated yes");
ok(!FB.test(wire) && !NAMES.test(wire), "wire block: no Firebase or storage write, no family or kid name");
ok(/nsKidArea\(kid,"number"\)/.test(wire) && /nsCardsFor\(kid,"number","notebook"\)/.test(wire) && !/kidStage/.test(wire.replace(/^\/\/[^\n]*\n/gm, "")), "the stage comes only through nsKidArea / nsCardsFor (no kidStage read of its own)");
ok(once(HTML, 'numStage:((typeof nbNumStageCtx==="function")?nbNumStageCtx(kid):null), followDrills:((typeof nbFollowCtx==="function")?nbFollowCtx(kid,mItems,dates):null), ladders:'), "haNbContext hands it over as ctx.numStage (just before followDrills; the line's end is pinned by other tests)");
ok(once(HTML, "+((typeof nbNumStageRowHtml===\"function\")?nbNumStageRowHtml(sel,lookOpts):'')"), "the Notebook tab's level card gets the line, after 🔗 Follow the drills");
let outsideW = HTML.slice(0, HTML.indexOf(W_A)) + HTML.slice(HTML.indexOf(W_B) + W_B.length);
{ const x = outsideW.indexOf("// NB_SHAPESTAGE_WIRE_START"), y = outsideW.indexOf("// NB_SHAPESTAGE_WIRE_END\n"); if (x >= 0 && y > x) outsideW = outsideW.slice(0, x) + outsideW.slice(y); }   // NB_SHAPESTAGE_WIRE reuses nbNumStageGo for its Units ▸ tap (her "Yes, start them" 2026-12-01)
ok((outsideW.match(/nbNumStage(Ctx|RowHtml|Go)\b/g) || []).length === 4, "outside the wire block only the two hooks name it", (outsideW.match(/nbNumStage\w+/g) || []));
ok(!/<button[^>]*nbSetLevel|nbFollowSet|role="switch"|type="checkbox"/.test(wire) && /Units ▸/.test(wire), "no new switch or level control: a read-only line and one Units ▸ tap");

// ── 2. the app side ─────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n2. The app side: ctx.numStage and the Notebook tab line");
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
function world(G) {
  return new Function("G", `
    const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(s){ return String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null;
    function ldPin(){ return null; } let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
    ${VOCAB}
    ${GATE}
    ${SU}
    ${wire}
    return { STARTER_UNITS, nbNumStageCtx, nbNumStageRowHtml };`)(G);
}
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {} };
const Wd = world(G);
ok(Wd.nbNumStageCtx("sam") === null && Wd.nbNumStageRowHtml("sam", { prek: true }) === "", "a family without the unit: no stage, no line");
const U = Wd.STARTER_UNITS.math_fluency_path();
G.unitStudies.math_fluency_path = U;
ok(Wd.nbNumStageCtx("sam") === null && Wd.nbNumStageRowHtml("sam", { prek: true }) === "", "the unit, but the kid not on it: no stage, no line");
U.kidStage = { sam: { stage: 2 } };
ok(Wd.nbNumStageCtx("sam") === null, "a stage but not enrolled: no stage (nsKidArea's rule)");
U.enrolled = { sam: true };
const R = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
const EXP = { 1: [R(1, 10), 1], 2: [R(1, 20), 11], 3: [R(1, 20), 11], 4: [R(1, 20), 11], 5: [R(1, 20), 11], 6: [R(1, 20), 11], 7: [R(1, 20), 11], 8: [R(1, 20), 11] };
const STAGE = {};
Object.keys(EXP).forEach((n) => {
  U.kidStage.sam = { stage: +n };
  const S = Wd.nbNumStageCtx("sam"); STAGE[n] = S;
  ok(S && S.stage === +n && J(S.numerals) === J(EXP[n][0]) && S.from === EXP[n][1] && S.unitId === "math_fluency_path" && S.label,
    "stage " + n + " (" + (S && S.label) + "): numerals " + (S && S.numerals[0]) + "–" + (S && S.numerals[S.numerals.length - 1]) + ", from " + (S && S.from), S);
});
U.kidStage.sam = { stage: 2 };
const line = Wd.nbNumStageRowHtml("sam", { prek: true });
ok(/🧮 Numbers follow Math Fluency Path · stage 2 \(Numbers 11–20\)/.test(line) && /nbNumStageGo\('sam','math_fluency_path'\)/.test(line) && /Units ▸/.test(line), "the line: “🧮 Numbers follow Math Fluency Path · stage 2 (Numbers 11–20)” and a Units ▸ tap to the kid's row");
ok(Wd.nbNumStageRowHtml("sam", { prek: false }) === "" && Wd.nbNumStageRowHtml("sam", null) === "", "a school-age notebook (no Pre-K level card): no line");
const fbU = JSON.parse(J(U)); fbU.decks = Object.assign({}, fbU.decks); fbU.decks[0].cards = Object.assign({}, fbU.decks[0].cards); G.unitStudies = { math_fluency_path: fbU };
const Wf = world(G);
ok(J(Wf.nbNumStageCtx("sam")) === J(STAGE[2]), "Firebase's object-shaped lists give the same answer");

// ── 3. not on the path: byte for byte ───────────────────────────────────────────────────────────────────────────────
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(BASE);
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek);
ok(!!preK && !!kinder && school.length >= 3, "found the pre-K notebooks and the school-age ones (" + school.length + ")");
const card = (subject, prompt, status, tier, extra) => Object.assign({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 }, extra || {});
const other = [].concat(
  ["A", "B", "C", "D"].map((l) => card("Letters", l, "active", "monthly")), [card("Letters", "E", "introduction", "daily")],
  ["Circle", "Square", "Triangle"].map((s) => card("Shapes", s, "active", "graduated")), [card("Shapes", "Star", "introduction", "daily")],
  ["Red", "Blue", "Green", "Yellow"].map((c) => card("Colors", c, "active", "graduated")),
  ["Lion", "Giraffe", "Shark", "Dog"].map((a) => card("Animals", a, "active", "graduated")));
const K = (n) => card("Numbers", n, "active", "monthly"), Wk = (n) => card("Numbers", n, "active", "weekly"), L = (n) => card("Numbers", n, "introduction", "daily");
const RC = (a, b, f) => R(a, b).map(f);
const histFor = (items) => { const mv = items.find((i) => i.subject === "Numbers" && i.status === "active"), sh = items.filter((i) => i.subject === "Numbers" && i.status === "introduction");
  return { "20261126": { date: "2026-11-26", items: (mv ? [{ id: mv.id, prompt: mv.prompt, result: "c", oldTier: "every_third_day" }] : []).concat(sh.map((i) => ({ id: i.id, result: "shown", tier: "daily" }))) } }; };
const DATES = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const ctxOf = (N, nums, extra, follow) => { const items = other.concat(nums);
  const c = Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30–Dec 4, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, reviewCap: 2, extraPages: {},
    letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
  if (follow) c.followDrills = { on: true, decks: N.followDrillsDecks(items, histFor(items), { asOf: "2026-11-30" }) };
  else c.followDrills = { on: false };
  return c; };
console.log("\n3. Not on the path / no unit / school-age: byte for byte the baseline");
const STATES = {
  "no number cards": [],
  "stage 1 (1–3 known, 4–6 learning)": RC(1, 3, K).concat(RC(4, 6, L)),
  "1–12 known, 13–15 learning": RC(1, 12, K).concat(RC(13, 15, L)),
  "all of 1–20 known": RC(1, 20, K),
  "1–20 + pack tens learning": RC(1, 20, K).concat([Wk(30)], [40, 50, 60].map(L)),
  "a missed number (🔁)": RC(1, 8, K).concat([card("Numbers", 5, "active", "daily", { recentMiss: 2 })].slice(0, 0), RC(9, 11, L)).map((c) => c.prompt === "4" ? Object.assign({}, c, { recentMiss: 2 }) : c),
};
const CURSORS = [null, { week: 11, from: 13, adv: 5 }, { week: 11, from: 42, adv: 5, fd: { nx: 47 } }];
const LOOKS = [[preK, {}], [kinder, {}], ["sam", { notebookTheme: "shark" }]];
let same = 0; const diff = [];
Object.keys(STATES).forEach((nm) => CURSORS.forEach((cur) => [false, true].forEach((follow) => ["week12", "week13"].forEach((wk) => LOOKS.forEach(([kid, lk]) => {
  [{}, { numStage: null }].forEach((ns) => {
    const e = Object.assign({ numberCursor: cur, weekNum: wk }, lk, ns);
    const a = NEW.generate(kid, ctxOf(NEW, STATES[nm], e, follow)), b = OLD.generate(kid, ctxOf(OLD, STATES[nm], e, follow));
    let pa = "", pb = "";
    if (kid === preK) { pa = J(NEW.juPlanPreview(ctxOf(NEW, STATES[nm], e, follow))); pb = J(OLD.juPlanPreview(ctxOf(OLD, STATES[nm], e, follow))); }
    else if (NEW.planFor) { pa = J(NEW.planFor(kid, ctxOf(NEW, STATES[nm], e, follow))); pb = J(OLD.planFor(kid, ctxOf(OLD, STATES[nm], e, follow))); }
    if (a.student === b.student && a.parent === b.parent && J(a.numberCursor) === J(b.numberCursor) && J(a.followNotes) === J(b.followNotes) && pa === pb) same++;
    else diff.push(nm + " · " + kid + " · " + wk + " · " + (follow ? "follow" : "off") + " · " + J(cur));
  });
})))));
ok(!diff.length, "Pre-K (dinosaur, construction, shark look), 6 drill states × 3 saved places × follow on/off × 2 weeks × (no field / null): notebook, guide, plan, saved place and lines byte for byte (" + same + " builds)", diff.slice(0, 4).join(" | "));
// school-age notebooks never read it — even WITH a stage in the context
const sdiff = [];
school.forEach((kid) => ["week12", "week13"].forEach((wk) => [null, STAGE[2], STAGE[5]].forEach((S) => {
  const e = { weekNum: wk, numStage: S, kidName: undefined };
  let a, b; try { a = NEW.generate(kid, ctxOf(NEW, STATES["all of 1–20 known"], e, true)); b = OLD.generate(kid, ctxOf(OLD, STATES["all of 1–20 known"], e, true)); } catch (err) { sdiff.push(kid + " threw " + err.message); return; }
  if (!(a && b && a.student === b.student && a.parent === b.parent)) sdiff.push(kid + " " + wk + " " + (S ? "stage " + S.stage : "none"));
})));
ok(!sdiff.length, "every school-age notebook (" + school.length + "), 2 weeks, with and without a stage in the context: byte for byte", sdiff.slice(0, 4).join(" | "));

// ── 4. on the path: before → after ──────────────────────────────────────────────────────────────────────────────────
console.log("\n4. A kid on the path: before → after (three weeks in a row; the place carried week to week)");
const NS = (n) => STAGE[n];
const SCEN = [
  { nm: "Stage 1, just started (1–3 learning)", st: 1, it: RC(1, 3, L) },
  { nm: "Stage 1, 1–10 known (ready to move up)", st: 1, it: RC(1, 10, K) },
  { nm: "Stage 2, 1–12 known, 13–15 learning", st: 2, it: RC(1, 12, K).concat(RC(13, 15, L)) },
  { nm: "Stage 3, 1–20 known", st: 3, it: RC(1, 20, K) },
  { nm: "Stage 3, started there (no Numbers cards)", st: 3, it: [] },
  { nm: "Stage 5, 1–20 known", st: 5, it: RC(1, 20, K) },
  { nm: "Stage 5 + pack: 30 on, 40/50/60 learning", st: 5, it: RC(1, 20, K).concat([Wk(30)], [40, 50, 60].map(L)) },
  { nm: "Stage 5 + pack: all tens on, 21–23 learning", st: 5, it: RC(1, 20, K).concat([30, 40, 50, 60, 70, 80, 90, 100].map(Wk), RC(21, 23, L)) },
];
function walk(N, sc, follow, withStage, startCur) {
  let nc = startCur || null; const rows = [];
  for (let w = 0; w < 3; w++) {
    const e = { weekNum: "week" + (12 + w), numberCursor: nc }; if (withStage) e.numStage = NS(sc.st);
    const p = N.juPlanPreview(ctxOf(N, sc.it, e, follow)), r = N.generate(preK, ctxOf(N, sc.it, e, follow));
    rows.push(p.subjects.numbers.slots.map((s) => s.prompt));
    nc = r.numberCursor || nc;
  }
  return rows;
}
const table = [];
const capOf = (sc) => { const top = Math.max.apply(null, NS(sc.st).numerals.concat(sc.it.filter((i) => i.status !== "parked").map((i) => +i.prompt))); return top + 10 >= 100 ? 100 : top + 10; };
SCEN.forEach((sc) => {
  [false, true].forEach((follow) => {
    const before = walk(OLD, sc, follow, false), after = walk(NEW, sc, follow, true), same = walk(NEW, sc, follow, false);
    table.push([sc.nm, follow ? "on" : "off", before.map((r) => r.join(" ")).join(" | "), after.map((r) => r.join(" ")).join(" | ")]);
    ok(J(same) === J(before), sc.nm + (follow ? " · follow on" : " · follow off") + ": with no stage in the context the pages are exactly the old ones");
    const cap = capOf(sc), hi = Math.max.apply(null, [].concat(...after).map(Number));
    ok(hi <= cap, sc.nm + (follow ? " · follow on" : " · follow off") + ": never past the stage + one ten (" + cap + "); highest " + hi, after);
  });
});
console.log("\n    " + "Before → after: the week's Number of the Day, weeks 12 | 13 | 14".padEnd(60));
table.forEach((r) => console.log("    " + (r[0] + " · follow " + r[1]).padEnd(62) + r[2].padEnd(44) + " → " + r[3]));
// the rules, one by one
const AF = (i, f) => walk(NEW, SCEN[i], f, true), BF = (i, f) => walk(OLD, SCEN[i], f, false);
ok(J(AF(4, false)[0]) === J(["11", "12", "13", "14", "15"]) && J(BF(4, false)[0]) !== J(AF(4, false)[0]), "started on stage 3 with no Numbers cards: the stage's numbers (11–15), not the old 1-2-3 default (was " + BF(4, false)[0].join(" ") + ")");
ok([].concat(...AF(1, false)).every((v) => +v >= 11 && +v <= 20) && [].concat(...BF(1, false)).some((v) => +v > 20), "stage 1 all known, follow off: 11–20 only (before it ran on to " + Math.max.apply(null, [].concat(...BF(1, false)).map(Number)) + ")");
ok(J(AF(0, true)) === J(BF(0, true)), "stage 1 just started, follow on: the drill's within-ten already held it — unchanged");
ok(J(AF(2, true)) === J(BF(2, true)), "stage 2 mid-way, follow on: unchanged (the drills already keep it inside the stage)");
ok(J(AF(7, true)) === J(BF(7, true)) && J(AF(7, false)) === J(BF(7, false)), "pack with every ten started (reaches 100): unchanged, on and off");
ok(J(AF(6, true)) === J(BF(6, true)) && AF(6, true)[0][0] === "21", "pack, tens to 60 learning, follow on: still counts on from 21 (the pack rule), unchanged");
// the place goes round without rewinding to a number just printed
const ring = walk(NEW, SCEN[3], false, true);
ok(J(ring) === J([["21", "22", "23", "24", "25"], ["26", "27", "28", "29", "30"], ["21", "22", "23", "24", "25"]]), "stage 3, all known, follow off: 21–30, then round again from 21", ring);
const cont = walk(NEW, SCEN[3], false, true, { week: 11, from: 28, adv: 5 })[0];
ok(J(cont) === J(["23", "24", "25", "26", "27"]), "a place inside the stage that ran past the cap (28 +5) carries on round: 23 … (not back to 21)", cont);
// a saved place far ahead (an old run to 42) comes back inside the stage
const old42 = walk(NEW, SCEN[2], false, true, { week: 11, from: 42, adv: 5 })[0], old42b = walk(OLD, SCEN[2], false, false, { week: 11, from: 42, adv: 5 })[0];
ok(J(old42) === J(["13", "14", "15", "16", "17"]) && +old42b[0] === 47, "a saved place at 42 (+5) from before the path, stage 2: starts again at the drill front (" + old42.join(" ") + "; was " + old42b.join(" ") + ")");
// Mom's pick and 🔁 still win
const pick = NEW.juPlanPreview(ctxOf(NEW, SCEN[0].it, { numStage: NS(1), juPicks: { numbers: { 2: "77" } } }, false));
ok(pick.subjects.numbers.slots[2].prompt === "77", "Mom's day-by-day pick (77) still wins its slot, past the stage");
const miss = RC(1, 6, K).map((c) => c.prompt === "4" ? Object.assign({}, c, { recentMiss: 2 }) : c).concat(RC(7, 9, L));
const mp = NEW.juPlanPreview(ctxOf(NEW, miss, { numStage: NS(1) }, false)).subjects.numbers.slots;
ok(mp.some((s) => s.prompt === "4" && s.review), "a missed number (4) still comes back 🔁");
// follow the drills' bypass still works under the stage
const passed = RC(1, 12, K).concat([card("Numbers", 13, "active", "graduated"), card("Numbers", 14, "active", "graduated")], RC(15, 16, L));
const fdp = NEW.generate(preK, ctxOf(NEW, passed, { numStage: NS(2), numberCursor: { week: 11, from: 13, adv: 0, fd: { nx: 13 } } }, true));
ok(/Skipped 13, 14: passed off in drills/.test(J(fdp.followNotes)) && fdp.numberCursor && fdp.numberCursor.fd, "🔗 follow the drills on top: passed-off 13, 14 still skipped (" + J(fdp.followNotes) + ")");
// the cover / guide / planner agree with the pages
const r2 = NEW.generate(preK, ctxOf(NEW, [], { numStage: NS(3) }, false));
ok(/data-num="11">Number of the Day/.test(r2.student) && /data-num="15">Number of the Day/.test(r2.student) && !/data-num="[123]">/.test(r2.student), "the daily pages print 11 … 15 for a stage-3 start");
ok(J(r2.numberCursor) === J({ week: 12, from: 11, adv: 5 }), "the saved place is the stage's: {week 12, from 11, adv 5}", r2.numberCursor);

// ── 5. pages still fit ─────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n5. Pages still fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  [[SCEN[0], {}], [SCEN[4], {}], [SCEN[3], { weekNum: "week13", numberCursor: { week: 12, from: 26, adv: 5 } }], [SCEN[6], {}]].forEach(([sc, e]) => {
    LOOKS.forEach(([kid, lk]) => [true, false].forEach((follow) => {
      const r = NEW.generate(kid, ctxOf(NEW, sc.it, Object.assign({ numStage: NS(sc.st) }, lk, e), follow));
      const nm = sc.nm + " · " + (lk.notebookTheme || (kid === preK ? "dino" : "construction")) + (follow ? " · follow" : " · off");
      docs.push({ name: nm + " student", html: r.student }); docs.push({ name: nm + " guide", html: r.parent });
    }));
  });
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "out.push(worst);});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-numstage-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(docs.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + path.join(dir, "m.html")],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024, timeout: 400000 }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("  Chrome page measurement — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 120)); return; } }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom); let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const over = []; let pages = 0, worst = -1e9;
  docs.forEach((d, i) => { res[i].forEach((v, p) => { pages++; if (v > worst) worst = v; if (v > 0) over.push(d.name + " page " + p + " +" + v + "px"); }); });
  console.log("  measured " + docs.length + " documents, " + pages + " pages; worst " + worst + "px");
  ok(!over.length && pages > 100, "every page of a path kid's Pre-K notebook and guide fits, 0 px over (stage 1, stage 3 start, stage 3 round, pack; three looks; follow on and off)", over.join(" | "));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

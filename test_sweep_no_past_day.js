/*
 * 📦 SWEEPPAST (her yes 2026-12-05) — the 8 PM sweep never leaves an open lesson on a day that's already gone.
 * Live 12/2–12/4 (another family's app, read-only): one kid, one plan-backed reading subject (1 a day), one lesson a day
 * Mon–Fri, only lesson 1 ticked. Friday night's sweep left lessons 2 and 3 on Wednesday and Thursday, so on Saturday the
 * kid saw lessons 2 + 3 + 4 — three lessons of a 1-a-day subject.
 * Cause: in cascadeIntraWeek's receiving-day loop, a card DAYGOAL keeps off today (school is over) whose assigned day IS
 * today (Friday night: no weekday left) fell out of the pool — its box mark already cleared, never re-boxed, still on its
 * old day — and the lesson-order pass then dealt lessons into those stale slots.
 * Replays the week through the REAL cascadeIntraWeek (Wed-morning pass + the Wed/Thu/Fri 8 PM sweeps) and asserts after
 * every pass, with "Use Saturday for overflow" on and off:
 *   · no open lesson on a day before the day the pass lays for (8 PM sweep: tomorrow on; daytime: today on)
 *   · at most 1 lesson a day on every day, Saturday included
 *   · lessons keep their order (a later lesson never on an earlier day; the box holds the tail)
 *   · a box card never holds a day already gone
 *   · Friday night: Saturday on → L2 Saturday, L3–L5 box; Saturday off → L2–L5 box
 * Control: the same replay on this tree with the fix taken out shows the live bug (L2/L3 on Wed/Thu after Friday night).
 *   run:  node test_sweep_no_past_day.js
 */
const fs = require("fs");
const path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra) + ")" : "")); }
}

function slicer(src) {
  return function (name) {
    const sig = "function " + name + "(";
    const i = src.indexOf(sig);
    if (i < 0) throw new Error("function not found: " + name);
    let d = 0;
    const j = src.indexOf("{", i);
    for (let k = j; k < src.length; k++) {
      if (src[k] === "{") d++;
      else if (src[k] === "}") { d--; if (d === 0) return src.slice(i, k + 1); }
    }
    throw new Error("unbalanced braces: " + name);
  };
}
function fnsOf(src) {
  return ["toMin", "fromMin", "_parseCheckTs", "_dismissed", "_normOrderArr",
    "taskDevice", "taskSubject", "taskTier", "capFor", "capForDisplay", "catchupDayCap", "isCatchupCapped",
    "subjNoCarry", "applyStickyOrder", "packDay", "packAround", "cascadeIntraWeek"].map(slicer(src)).join("\n");
}

// The fix's three edits, so the control can take them back out of THIS tree (never git / another branch).
const FIX = [
  ["    if(dn===today&&!_todayOpen) tryHere=tryHere.filter(t=>_fromToday.has(t));   // DAYGOAL: mid-day, only today's own cards re-lay here\n",
   "    const _goalWait=new Set();   // SWEEPPAST (her yes 2026-12-05): a card DAYGOAL keeps off today stays in the pool — it used to drop out here, keeping a gone day\n" +
   "    if(dn===today&&!_todayOpen) tryHere=tryHere.filter(t=>_fromToday.has(t)||(_goalWait.add(t),false));   // DAYGOAL: mid-day, only today's own cards re-lay here\n"],
  ["    pool=pool.filter(t=>overflowSet.has(t)||offHere(t)||_prefIdx(t)>di||_capDeferred.has(t));\n",
   "    pool=pool.filter(t=>overflowSet.has(t)||offHere(t)||_prefIdx(t)>di||_capDeferred.has(t)||_goalWait.has(t));\n"],
  ["  weekData.tasks.forEach(t=>{ if(t.cascadedFrom&&t.cascadedFrom===t.day) delete t.cascadedFrom; });\n",
   "  weekData.tasks.forEach(t=>{ if(t.cascadedFrom&&t.cascadedFrom===t.day) delete t.cascadedFrom; });\n" +
   "  // 📦 SWEEPPAST (her yes 2026-12-05): a card in Mom's box never keeps a day that's already gone (the slot it was dealt\n" +
   "  // above can be stale) — it holds today, so nothing past leaks out if the box mark is ever lost.\n" +
   "  weekData.tasks.forEach(t=>{ const _di=dayOrder.indexOf(t.day); if(t._eowOverflow&&!checked[t.id]&&_di>=0&&_di<todayIdx) t.day=today; });\n"],
];
function countOf(s, x) { let n = 0, i = 0; while ((i = s.indexOf(x, i)) >= 0) { n++; i += x.length; } return n; }
console.log("wiring");
FIX.forEach(function (f, i) { ok("fix edit " + (i + 1) + " is in index.html exactly once", countOf(SRC, f[1]) === 1, countOf(SRC, f[1])); });
let STRIPPED = SRC;
FIX.forEach(function (f) { STRIPPED = STRIPPED.split(f[1]).join(f[0]); });
ok("control copy = this tree with the fix taken out", FIX.every(function (f) { return STRIPPED.indexOf(f[1]) < 0; }) && STRIPPED.length < SRC.length);

const RealDate = Date;
function frozenDate(iso) {
  return class Frozen extends RealDate {
    constructor() { if (arguments.length === 0) super(iso + "T09:00:00"); else super(...arguments); }
    static now() { return new RealDate(iso + "T09:00:00").getTime(); }
  };
}
const DATES = { monday: "November 30", tuesday: "December 1", wednesday: "December 2", thursday: "December 3", friday: "December 4" };
const ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const KID = "kid_" + "a", SK = "reading_foundations_a";

function pass1(FNS, tasks, today, nowMin, sweep, rules, checked) {
  const env = {
    DAY_DT: DATES, WK: "week1", ROSTER: [KID], weekData: { tasks: tasks }, checked: checked, claimed: {},
    histState: {}, momMoves: {},
    currData: { subjects: { [KID]: { [SK]: { display: "Reading", planId: KID + "__" + SK, doneImportedAt: 1 } } } },
    planBacked: function () { return true; },   // plan-backed → 1 a day (capFor), no cap set
    rulesData: rules, fbCurrLoaded: true, _cascNowMin: nowMin, DEFAULT_DAY_CAP: 2,
    smapIsKidOff: function () { return null; }, schedOv: function () { return null; }, schedOvKidOff: function () { return null; },
    satCutoffMin: function () { return null; }, satApplyCutoff: function () {},
    sv: function () {}, dbg: function () {}, renderAll: function () {}, safeWriteTasks: function () {},
    lockHeldByOther: function () { return false; }, _dryRun: function () { return true; },
    db: { ref: function () { return { update: function () { return Promise.resolve(); }, set: function () { return Promise.resolve(); } }; } },
    Date: frozenDate(today),
    console: console, JSON: JSON, Math: Math, Object: Object, Array: Array, Set: Set, Map: Map, String: String, Number: Number,
    parseInt: parseInt, isNaN: isNaN, Promise: Promise,
  };
  const keys = Object.keys(env);
  const fn = new Function(...keys, "\"use strict\";" + FNS + "; cascadeIntraWeek(" + (sweep ? "true" : "") + ");");
  fn(...keys.map(function (k) { return env[k]; }));
}

function freshWeek() {
  return ["monday", "tuesday", "wednesday", "thursday", "friday"].map(function (d, i) {
    return { id: KID + "_" + KID + "__" + SK + "_L000" + (i + 1), lid: "L000" + (i + 1), who: KID, day: d, time: "10:30 AM", dur: 30,
      device: "paper", mom: "none", subjectKey: SK, title: "\u{1F4D6} Reading — Lesson " + (i + 1) };
  });
}
const num = function (t) { return +t.lid.slice(-1); };
const lay = function (T) {
  return T.slice().sort(function (a, b) { return num(a) - num(b); })
    .map(function (t) { return "L" + num(t) + ":" + (t._eowOverflow ? "box" : t.day.slice(0, 3)); }).join(" ");
};
// The live week: Wed-morning listener pass (Tue's lesson missed), then the 8 PM sweeps Wed 8:40, Thu 11:21, Fri 11:17.
const STEPS = [
  { name: "Wed morning pass", today: "2026-12-02", now: 9 * 60, sweep: false, floor: "wednesday" },
  { name: "Wed 8 PM sweep", today: "2026-12-02", now: 20 * 60 + 40, sweep: true, floor: "thursday" },
  { name: "Thu 8 PM sweep", today: "2026-12-03", now: 23 * 60 + 21, sweep: true, floor: "friday" },
  { name: "Fri 8 PM sweep", today: "2026-12-04", now: 23 * 60 + 17, sweep: true, floor: "saturday" },
];
function replay(FNS, rules) {
  const T = freshWeek(), ck = {};
  ck[T[0].id] = true;   // only lesson 1 ticked all week
  const out = [];
  STEPS.forEach(function (s) { pass1(FNS, T, s.today, s.now, s.sweep, rules, ck); out.push({ step: s, lay: lay(T), cards: JSON.parse(JSON.stringify(T)) }); });
  return { T: T, ck: ck, out: out };
}
function checkPass(label, r, ck, satOn) {
  const s = r.step, T = r.cards, fl = ORDER.indexOf(s.floor), todayIx = ORDER.indexOf(s.floor) - (s.sweep ? 1 : 0);
  const open = T.filter(function (t) { return !ck[t.id]; });
  const placed = open.filter(function (t) { return !t._eowOverflow; });
  const boxed = open.filter(function (t) { return t._eowOverflow; });
  ok(label + " · " + s.name + ": no open lesson on a day before " + s.floor + "  [" + r.lay + "]",
    placed.every(function (t) { return ORDER.indexOf(t.day) >= fl; }), placed.map(function (t) { return t.lid + "@" + t.day; }));
  const per = {};
  T.filter(function (t) { return !t._eowOverflow; }).forEach(function (t) { per[t.day] = (per[t.day] || 0) + 1; });
  ok(label + " · " + s.name + ": at most 1 lesson on every day (Saturday included)", Object.keys(per).every(function (d) { return per[d] <= 1; }), per);
  const seq = placed.slice().sort(function (a, b) { return num(a) - num(b); });
  const inOrder = seq.every(function (t, i) { return !i || ORDER.indexOf(seq[i - 1].day) <= ORDER.indexOf(t.day); });
  const tail = !boxed.length || !placed.length || Math.min.apply(null, boxed.map(num)) > Math.max.apply(null, placed.map(num));
  ok(label + " · " + s.name + ": lessons keep their order (the box holds the tail)", inOrder && tail, r.lay);
  ok(label + " · " + s.name + ": a box card never holds a day already gone", boxed.every(function (t) { return ORDER.indexOf(t.day) >= todayIx; }),
    boxed.map(function (t) { return t.lid + "@" + t.day; }));
  if (!satOn) ok(label + " · " + s.name + ": Saturday off — nothing on Saturday", !T.some(function (t) { return t.day === "saturday" && !t._eowOverflow; }));
}

const FIXED = fnsOf(SRC), OLD = fnsOf(STRIPPED);

console.log("🅢 Saturday overflow ON (the default — no rules saved)");
{
  const R = replay(FIXED, {});
  R.out.forEach(function (r) { checkPass("Sat on", r, R.ck, true); });
  ok("Friday night: L2 → Saturday, L3/L4/L5 → Mom's box", R.out[3].lay === "L1:mon L2:sat L3:box L4:box L5:box", R.out[3].lay);
  const before = lay(R.T) + JSON.stringify(R.T.map(function (t) { return [t.day, t.time]; }));
  pass1(FIXED, R.T, "2026-12-04", 23 * 60 + 30, true, {}, R.ck);
  ok("a second Friday-night pass changes nothing", lay(R.T) + JSON.stringify(R.T.map(function (t) { return [t.day, t.time]; })) === before);
  pass1(FIXED, R.T, "2026-12-05", 9 * 60, false, {}, R.ck);   // Saturday morning listener pass
  const sat = R.T.filter(function (t) { return !R.ck[t.id] && !t._eowOverflow && ORDER.indexOf(t.day) <= 5; });
  ok("Saturday morning: the kid sees exactly 1 lesson (L2), not 3", sat.length === 1 && num(sat[0]) === 2, lay(R.T));
}

console.log("🅢 Saturday overflow OFF");
{
  const R = replay(FIXED, { saturdayOverflow: false });
  R.out.forEach(function (r) { checkPass("Sat off", r, R.ck, false); });
  ok("Friday night: L2–L5 → Mom's box", R.out[3].lay === "L1:mon L2:box L3:box L4:box L5:box", R.out[3].lay);
  pass1(FIXED, R.T, "2026-12-05", 9 * 60, false, { saturdayOverflow: false }, R.ck);
  const sat = R.T.filter(function (t) { return !R.ck[t.id] && !t._eowOverflow; });
  ok("Saturday morning: no lesson shows (all in Mom's box)", sat.length === 0, lay(R.T));
}

console.log("control — this tree with the fix taken out shows the live bug");
{
  const R = replay(OLD, {});
  ok("Wed/Thu nights match the live relayLog", R.out[1].lay === "L1:mon L2:thu L3:fri L4:sat L5:box" && R.out[2].lay === "L1:mon L2:fri L3:sat L4:box L5:box", [R.out[1].lay, R.out[2].lay]);
  ok("Friday night: L2 on Wednesday, L3 on Thursday, L4 Saturday, L5 box (the live bug)", R.out[3].lay === "L1:mon L2:wed L3:thu L4:sat L5:box", R.out[3].lay);
  const R2 = replay(OLD, { saturdayOverflow: false });
  ok("…and with Saturday off, open lessons sit on gone days too", /L2:(mon|tue|wed|thu)/.test(R2.out[3].lay), R2.out[3].lay);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

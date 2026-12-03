/*
 * GROWNUPCYCLE — kid chores that don't fit go to a grown-up, cycled (her ask 2026-12-03: chores "need to cycle through mom or dad every
 * little bit … not one thing is always going to mom and dad, but everything is getting a chance to go to mom and dad"; "Yes, build it").
 * household/meta/grownupHelp = {on, every} (house.js GROWNUPCYCLE_UI on 👤 By person); the engine's GUC parts; index.html GROWNUPCYCLE.
 *
 * Proves, on made-up families only (Ava, Ben, Cal, Dot; Mom, Dad — and a home with no kids, a family with one grown-up, one with no Dad):
 *   0. every piece is marked /*GUC*​/…/*GUC_*​/ or a GROWNUPCYCLE block; taken out, the source is "the app before" (GUC_BEFORE_SRC /
 *      GUC_BEFORE_HJS = a clean index.html / house.js to compare with byte for byte, e.g. origin/main's).
 *   1. switch off and no house number: the engine gives the same plans for 60 days as the app before, old and missed-chores modes,
 *      on a table that already has grown-ups under who-can and Grown-up turn numbers; the app's inputs (hdOv, hdSig, hpOv) and the
 *      check-off records (hdStamp, hdPrev) are the same.
 *   2. no grown-up able to take a chore (no room, too low a level, none in the family): the same plans as before, switch on.
 *   3. switch on, 8 weeks on a table shaped like the hub's (4 kids near their limits, 2 grown-ups with room, 12 dailies + 30 weekly kid
 *      chores): nothing a grown-up could take is dropped while one has the minutes; the grown-ups' own chores all placed; the highest
 *      share any chore goes to a grown-up; with the house number 5 every chore gets a grown-up turn; levels; health and animals;
 *      📌 first; skipped stays with its kid; rotations and kid-to-kid moves give the same kid whenever the kid has room.
 *   4. the counters on the real check-off paths (hdStamp / hdUnstamp / hdPrev), ✕ skip and → Give to….
 *   5. the page: labels, Mom only, one targeted path per tap, dry run, the preview's and the stored day's inputs, → Give to….
 * GUC_INDEX / GUC_HOUSE = another copy to test (a planted fault).   run: node test_grownup_cycle.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 400) + ")" : "")); } };
const SRC = fs.readFileSync(process.env.GUC_INDEX || path.join(__dirname, "index.html"), "utf8"), HJS = fs.readFileSync(process.env.GUC_HOUSE || path.join(__dirname, "house.js"), "utf8");
const STRIP = require(path.join(__dirname, "test_fixtures", "grownup_cycle_out.js")).out;
const B_SRC = process.env.GUC_BEFORE_SRC ? fs.readFileSync(process.env.GUC_BEFORE_SRC, "utf8") : STRIP(SRC), B_HJS = process.env.GUC_BEFORE_HJS ? fs.readFileSync(process.env.GUC_BEFORE_HJS, "utf8") : STRIP(HJS);
const block = (s, name) => { const a = s.indexOf("// " + name + "_START"), b = s.indexOf("// " + name + "_END"); if (a < 0 || b < a) throw new Error("missing " + name); return s.slice(a, s.indexOf("\n", b)); };
const fnOf = s => name => { const i = s.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}" && --d === 0) return s.slice(i, k + 1); } throw new Error("unclosed " + name); };
const J = JSON.stringify, clone = o => JSON.parse(J(o));

// ── 0. the marks ──
console.log("0. the marks");
const nA = (s) => (s.match(/\/\*GUC\*\//g) || []).length, nZ = (s) => (s.match(/\/\*GUC_\*\//g) || []).length;
ok("index.html: every /*GUC*/ is closed", nA(SRC) > 0 && nA(SRC) === nZ(SRC), [nA(SRC), nZ(SRC)]);
ok("house.js: every /*GUC*/ is closed", nA(HJS) > 0 && nA(HJS) === nZ(HJS), [nA(HJS), nZ(HJS)]);
ok("one GROWNUPCYCLE block in index.html, one GROWNUPCYCLE_UI block in house.js", SRC.split("// GROWNUPCYCLE_START").length === 2 && HJS.split("// GROWNUPCYCLE_UI_START").length === 2);
ok("taken out, nothing of it is left (index.html)", !/grownupHelp|hhGuCfg|hhGuOv|hdGuMore|guPlace|guAdults|guEvery|GROWNUPCYCLE/.test(STRIP(SRC)));
ok("taken out, nothing of it is left (house.js)", !/grownupHelp|hpGu|hhGuCfg|hhGuOv|hdGuMore|GROWNUPCYCLE/.test(STRIP(HJS)));
if (process.env.GUC_BEFORE_SRC) ok("index.html taken out = GUC_BEFORE_SRC, byte for byte", STRIP(SRC) === B_SRC);
if (process.env.GUC_BEFORE_HJS) ok("house.js taken out = GUC_BEFORE_HJS, byte for byte", STRIP(HJS) === B_HJS);
ok("the hub's prototype key is not used as is (it read kidRun for every chore)", !/KR\(a\.id\)/.test(SRC));

// ── the engines: now and before ──
const engOf = s => { const w = {}; vm.createContext(w); vm.runInContext(block(s, "HOUSEENG") + "\nthis.HouseEng=HouseEng;", w); return w.HouseEng; };
const E = engOf(SRC), E0 = engOf(B_SRC);
const dnum = E.dnum, isoOf = E.isoOf, dowOf = s => (new Date(s + "T12:00:00Z").getUTCDay() + 6) % 7;

// ── the made-up family, shaped like the hub's table ──
const KIDS = ["ava", "ben", "cal", "dot"], AD = ["mom", "dad"], START = "2026-12-07";   // a Monday
let seed = 20261203; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
function hubTable(opt) {
  opt = opt || {}; seed = opt.seed || 20261203; const T = {}; let n = 0;
  const add = (id, o) => { T[id] = Object.assign({ status: "active", src: { kind: "new" }, pts: 3, order: n++, slot: "chores", area: "cleaning", level: 1 }, o); };
  const dm = [2, 3, 3, 5, 2, 5, 3, 4, 2, 5, 3, 2];
  for (let i = 0; i < 12; i++) add("kd" + i, { label: "Kid daily " + i, who: KIDS[i % 4], cad: "daily", minutes: dm[i], area: i % 3 ? "pickup" : "cleaning", level: i === 5 ? 2 : 1 });
  for (let i = 0; i < 30; i++) { const who = KIDS[i % 4]; add("kw" + i, { label: "Kid weekly " + i, who: who, cad: "wk:" + ((i * 3 + Math.floor(i / 4)) % 7), minutes: who === "dot" ? pick([5, 10]) : pick([10, 10, 15, 15, 20]), level: who === "ava" && i % 5 === 0 ? 3 : who === "dot" ? 1 : pick([1, 1, 2]) }); }
  for (let i = 0; i < 2; i++) add("md" + i, { label: "Mom daily " + i, who: "mom", cad: "daily", minutes: 5 });
  for (let i = 0; i < 4; i++) add("mw" + i, { label: "Mom weekly " + i, who: "mom", cad: "wk:" + (i * 2 % 7), minutes: 15 });
  for (let i = 0; i < 2; i++) add("dd" + i, { label: "Dad daily " + i, who: "dad", cad: "daily", minutes: 5 });
  for (let i = 0; i < 4; i++) add("dw" + i, { label: "Dad weekly " + i, who: "dad", cad: i < 2 ? (i % 2 ? "sun" : "sat") : "wk:" + (i * 2), minutes: 20 });
  KIDS.forEach((k, i) => { add("h_" + k, { label: "Brush teeth", who: k, cad: "daily", area: "health", minutes: 2, slot: "morning" }); add("a_" + k, { label: "Feed the cat", who: k, cad: i % 2 ? "daily" : "wk:1,4", area: "animals", minutes: 3 }); });
  ["ava", "ben", "cal"].forEach((k, i) => add("rot_" + k, { label: "Dishes " + i, who: k, cad: "daily", rot: "dishes", slot: "evening", minutes: 10 }));   // a rotation group
  ["kw1", "kw6", "kw11", "kd3", "kd8", "kw20"].forEach((id, i) => { T[id].can = [KIDS[(KIDS.indexOf(T[id].who) + 1 + i % 2) % 4]]; });   // kid-to-kid who-can
  if (opt.withGrownCan) { ["kd2", "kw3", "kw9", "kw14"].forEach(id => { T[id].can = (T[id].can || []).concat(["mom"]); }); ["kw4", "kw16"].forEach(id => { T[id].can = (T[id].can || []).concat(["dad", "mom"]); }); ["kd2", "kw4", "kw16", "kd7"].forEach(id => { T[id].deepEvery = 3; }); T.kw9.deepBy = "mom"; T.kd2.kidRun = 2; }
  return T;
}
const LIM = { ava: [36, 50], ben: [34, 48], cal: [30, 42], dot: [18, 24], mom: [60, 60], dad: [40, 90] };
function peopleOf(over) { const P = {}; Object.keys(LIM).forEach(w => { P[w] = { school: LIM[w][0], weekend: LIM[w][1], level: w === "dot" ? 1 : w === "cal" || w === "ben" ? 2 : 3 }; }); return Object.assign(P, over || {}); }
const cardWheel = { w1: { v: { [START]: { people: ["ava", "ben", "cal"], period: "weekly", chores: { kw2: 0, kw7: 1 } } } } };
function ovOf(mode, extra) {
  const o = { kids: KIDS.slice(), slots: ["morning", "afternoon", "chores", "evening"], rotPeriod: {}, on: START, minDefault: { health: 2, animals: 3, pickup: 5, cleaning: 10 }, rotations: clone(cardWheel) };
  if (mode === "missed") { o.missed = { from: START, wait: {}, keep: {}, roll: {} }; }
  return Object.assign(o, extra || {});
}
function waitsFor(T, o) { if (!o.missed) return o; Object.keys(T).forEach(id => { const c = T[id].cad || "daily"; o.missed.wait[id] = c === "daily" ? 0 : 2; }); return o; }
const table = T => ({ jobs: T });
const GU = (x) => Object.assign({ adults: ["mom", "dad"] }, x || {});

// ── 1. switch off and no house number: the same as before ──
console.log("1. switch off and no house number: as before, 60 days");
[["plain", {}], ["grown-ups under who-can + Grown-up turn numbers", { withGrownCan: true }]].forEach(([nm, opt]) => {
  ["old", "missed"].forEach(mode => {
    const T = hubTable(opt), P = peopleOf(), o = waitsFor(T, ovOf(mode));
    const a = E.run(table(clone(T)), START, 60, P, clone(o)), b = E0.run(table(clone(T)), START, 60, P, clone(o));
    ok("[" + nm + ", " + mode + "] 60 days identical to the app before", J(a) === J(b));
    const c = E.run(table(clone(T)), START, 60, P, Object.assign(clone(o), { gu: { adults: ["mom", "dad"] } }));   // a gu with neither part set
    ok("[" + nm + ", " + mode + "] a grownupHelp with neither part on changes nothing", J(c) === J(b));
  });
});
{ const T = hubTable({ withGrownCan: true }), o = waitsFor(T, ovOf("missed")), P = peopleOf(), a = E.run(table(T), START, 60, P, o);
  ok("the identity table really exercises grown-up moves and turns (something went to a grown-up from a kid)", a.some(p => Object.keys(p.plan).some(id => T[id].who !== p.plan[id].who && AD.includes(p.plan[id].who))));
  ok("…and the kids skip chores on it (the problem she described)", a.reduce((n, p) => n + p.over.filter(x => KIDS.includes(T[x.id].who)).length, 0) > 20); }
// the app's inputs and records with grownupHelp absent
const appWorld = (src, meta) => { const w = { householdData: { meta: meta || {} }, HouseEng: E, window: {}, console: console }; vm.createContext(w);
  ["hhGuCfg", "hhGrownups", "hhGuOv", "hdGuMore"].forEach(f => { try { vm.runInContext(fnOf(src)(f), w); } catch (e) { } });
  return w; };
{ const run = (src, meta) => { const w = appWorld(src, meta); w.JOBS = hubTable({ withGrownCan: true });
    vm.runInContext("function hhJobs(){ return JOBS; } function hdPeople(){ return {ava:{school:30,weekend:45,level:3},mom:{school:60,weekend:60,level:3}}; } function hhIsHouse(j){ return !!j&&(j.area==='pickup'||j.area==='cleaning'); }" + fnOf(src)("hdSig"), w); return w.hdSig(); };
  ok("hdSig with grownupHelp absent = the app before's", run(SRC) === run(B_SRC));
  ok("hdSig changes when the switch goes on (so today asks Re-lay / Keep)", run(SRC, { grownupHelp: { on: true } }) !== run(SRC));
  ok("hdSig changes when the house number is picked", run(SRC, { grownupHelp: { every: 5 } }) !== run(SRC) && run(SRC, { grownupHelp: { every: 5 } }) !== run(SRC, { grownupHelp: { every: 4 } })); }
const hdOvRun = (src, meta) => { const w = appWorld(src, meta); w.JOBS = hubTable({ withGrownCan: true });
  vm.runInContext("var houseDayData={}, amCarry={}, ROSTER=['ava','ben','cal','dot'], SL_KIDS=ROSTER.slice(), SL_SLOTS=['morning','afternoon','chores','evening'], rotationPeriod={}, HH_MIN_DEFAULT={cleaning:10};" +
    "function hhJobs(){ return JOBS; } function hhIsHouse(j){ return !!j&&(j.area==='pickup'||j.area==='cleaning'); } function hdManaged(j){ return hhIsHouse(j); } function hdKidOff(){ return false; } function hdMissedOn(){ return true; } function hdMissedOv(){ return {from:'" + START + "',wait:{},keep:{},roll:{}}; }" +
    "function hhTurnsAll(){ return null; } function hdCarryFrom(){ return []; } function hdAdd(i){ return i; }" + fnOf(src)("hdOv"), w); return w.hdOv(START); };
ok("hdOv with grownupHelp absent = the app before's", J(hdOvRun(SRC)) === J(hdOvRun(B_SRC)));
ok("hdOv passes the switch and number to the engine (ov.gu) when set", J(hdOvRun(SRC, { grownupHelp: { on: true, every: 5 } }).gu) === J({ adults: ["mom", "dad"], on: 1, every: 5 }));
ok("hdOv: a number out of range or a non-true on is read as off", !("gu" in hdOvRun(SRC, { grownupHelp: { on: "yes", every: 99 } })));
const hpOvRun = (src, hsrc, meta) => { const w = appWorld(src, meta);
  vm.runInContext("var SL_KIDS=['ava','ben'], SL_SLOTS=['chores'], rotationPeriod={}, HH_MIN_DEFAULT={}; function hhTurnsAll(){ return {}; } function hpIsIso(s){ return /^\\d{4}-\\d{2}-\\d{2}$/.test(String(s||'')); } function hpEngine(){ return {on:'" + START + "'}; } function hpToday(){ return '" + START + "'; } function hdMissedOv(){ return undefined; }" + fnOf(hsrc)("hpOv"), w); return w.hpOv(); };
ok("hpOv (the preview's inputs) with grownupHelp absent = the app before's, as hpRun's memo key", J(hpOvRun(SRC, HJS)) === J(hpOvRun(B_SRC, B_HJS)));
ok("hpOv carries the switch, so hpRun's memo (keyed on ov) redraws when it flips", J(hpOvRun(SRC, HJS, { grownupHelp: { on: true } })) !== J(hpOvRun(SRC, HJS)) && hpOvRun(SRC, HJS, { grownupHelp: { on: true } }).gu.on === 1);
ok("hpRun's memo key includes ov", /sig=JSON\.stringify\(\[t,people,ov,table\.jobs\]\)/.test(fnOf(HJS)("hpRun")));

// ── the check-off records (hdStamp / hdUnstamp / hdPrev) ──
const stampWorld = (src, meta, jobs) => { const w = appWorld(src, meta); w.JOBS = jobs; vm.runInContext("function hhJobs(){ return JOBS; } function hhIsKid(w){ return ['ava','ben','cal','dot'].indexOf(w)>=0; }" + fnOf(src)("hdStamp") + fnOf(src)("hdUnstamp") + fnOf(src)("hdPrev"), w); return w; };
{ const go = (src, meta) => { const j = { a: { who: "ava", area: "pickup", cad: "daily", doneN: 4, kidRun: 4, deepEvery: undefined } }; delete j.a.deepEvery; const w = stampWorld(src, meta, j), u1 = {}, u2 = {}, u3 = {};
    w.hdStamp("a", "2026-12-08", "ava", u1); const p = w.hdPrev(w.JOBS.a); w.hdStamp("a", "2026-12-09", "mom", u2); return J([u1, p, u2, w.JOBS.a]); };
  ok("switch off: a kid's and a grown-up's ticks write what the app before writes", go(SRC) === go(B_SRC)); }

// ── 2. no grown-up able to take a chore: as before, switch on ──
console.log("2. no grown-up able to take a chore: the same skipped chores, switch on");
["old", "missed"].forEach(mode => {
  const T = hubTable(), o = waitsFor(T, ovOf(mode)), base = J(E0.run(table(clone(T)), START, 60, peopleOf(), clone(o)));
  const cases = [
    ["the grown-ups have no minutes", peopleOf({ mom: { school: 0, weekend: 0, level: 3 }, dad: { school: 0, weekend: 0, level: 3 } }), GU({ on: 1 }), peopleOf({ mom: { school: 0, weekend: 0, level: 3 }, dad: { school: 0, weekend: 0, level: 3 } })],
    ["the family has no grown-ups the app knows", peopleOf(), { adults: [], on: 1 }, null],
    ["the grown-ups are off every day", peopleOf(), GU({ on: 1 }), null, { off: { mom: 1, dad: 1 } }],
  ];
  cases.forEach(([nm, P, gu, P0, extra]) => {
    const b = P0 ? J(E0.run(table(clone(T)), START, 60, P0, Object.assign(clone(o), extra || {}))) : (extra ? J(E0.run(table(clone(T)), START, 60, P, Object.assign(clone(o), extra))) : base);
    const a = J(E.run(table(clone(T)), START, 60, P, Object.assign(clone(o), extra || {}, { gu: gu })));
    ok("[" + mode + "] " + nm + ": 60 days identical to the app before", a === b);
  });
  { // the grown-ups' level is below every kid chore's (made-up: all kid chores level 2+, grown-ups level 1)
    const T2 = hubTable(); Object.keys(T2).forEach(id => { if (KIDS.includes(T2[id].who) && T2[id].area !== "health" && T2[id].area !== "animals") T2[id].level = Math.max(2, T2[id].level || 1); });
    const P = peopleOf({ mom: { school: 60, weekend: 60, level: 1 }, dad: { school: 40, weekend: 90, level: 1 } }), o2 = waitsFor(T2, ovOf(mode));
    ok("[" + mode + "] the grown-ups' level is below every kid chore: 60 days identical", J(E.run(table(clone(T2)), START, 60, P, Object.assign(clone(o2), { gu: GU({ on: 1, every: 5 }) }))) === J(E0.run(table(clone(T2)), START, 60, P, clone(o2))));
  }
});
// per chore, one day at a time from the same state (the app before's own 56 days): switch on with grown-ups who CAN help, are the
// chores no grown-up can take (above both grown-ups' level) skipped exactly as before? A whole-run comparison would not be fair: from day 2
// the two runs have different histories.
function dayByDay(T, P, o, days, gu, fn) { const last = {}, cnt = {}, n0 = dnum(START); let carry = [];
  Object.keys(T).forEach(id => { if (T[id].lastDone) last[id] = T[id].lastDone; });
  for (let i = 0; i < days; i++) { const s = isoOf(n0 + i), ovd = Object.assign(clone(o), { lastDone: clone(last), carry: clone(carry), count: clone(cnt) });
    const p0 = E0.day(table(T), s, P, clone(ovd)), p1 = E.day(table(T), s, P, Object.assign(clone(ovd), { gu: gu })); fn(p0, p1, i);
    Object.keys(p0.plan).forEach(id => { last[id] = s; const w = p0.plan[id].who, c = cnt[id] || (cnt[id] = { doneN: +T[id].doneN || 0, kidRun: +T[id].kidRun || 0, deepBy: T[id].deepBy || "" }); c.doneN++; if (KIDS.includes(w)) c.kidRun++; else { c.kidRun = 0; c.deepBy = w; } });
    carry = p0.carryOut; } }
const PERDAY = {};
["old", "missed"].forEach(mode => {
  const T = hubTable(), P = peopleOf({ mom: { school: 60, weekend: 60, level: 2 }, dad: { school: 40, weekend: 90, level: 2 } }), o = waitsFor(T, ovOf(mode));
  const nog = id => KIDS.includes(T[id].who) && (T[id].level || 1) > 2;
  let seen = 0, newly = 0, gone = 0, days = 0, nogDays = 0;
  dayByDay(T, P, o, 56, GU({ on: 1 }), (p0, p1) => { const a = p0.over.filter(x => nog(x.id)).map(x => x.id), b = p1.over.filter(x => nog(x.id)).map(x => x.id);
    seen += a.length; if (a.length) nogDays++; newly += b.filter(id => !a.includes(id)).length; gone += a.filter(id => !b.includes(id)).length; if (J(a.sort()) !== J(b.sort())) days++; });
  PERDAY[mode] = { seen, newly, gone, days, nogDays };
  console.log("     [" + mode + "] level-3 kid chores skipped by the app before on " + nogDays + " of 56 days (" + seen + " turns); switch on, same day and state: " + newly + " newly skipped, " + gone + " now placed, " + days + " days differ");
  ok("[" + mode + "] the table has kid chores no grown-up can take, and the app before skips some", seen > 0);
  ok("[" + mode + "] switch on: a chore no grown-up can take is never skipped on a day the app before placed it", newly === 0, newly);
});
// ── 3. switch on: the hub-shaped table, 8 weeks ──
console.log("3. switch on, 8 weeks");
const D8 = 56;
function measure(R, T, P) {
  const kidChores = Object.keys(T).filter(id => KIDS.includes(T[id].who) && (T[id].area === "pickup" || T[id].area === "cleaning")), m = {};
  kidChores.forEach(id => { m[id] = { on: 0, gr: 0, days: [] }; });
  let skippedKid = 0, skippedGrown = 0, grownDrop = 0, overLim = 0, lvBad = 0, routineBad = 0, used = { mom: 0, dad: 0 }, lim = { mom: 0, dad: 0 }, kidUse = {}, kidLim = {};
  R.forEach((p, d) => {
    Object.keys(p.plan).forEach(id => { const x = p.plan[id], j = T[id]; if (m[id]) { m[id].on++; if (AD.includes(x.who)) { m[id].gr++; m[id].days.push(d); } }
      if ((j.area === "pickup" || j.area === "cleaning") && (+j.level || 1) > ((P[x.who] && P[x.who].level) || 1)) lvBad++;
      if ((j.area === "health" || j.area === "animals") && x.who !== j.who) routineBad++; });
    p.over.forEach(x => { if (KIDS.includes(T[x.id].who)) skippedKid++; else skippedGrown++;
      if (KIDS.includes(T[x.id].who)) AD.forEach(w => { if (P[w] && (+T[x.id].level || 1) <= P[w].level && p.limit[w] - p.used[w] >= x.mins) grownDrop++; }); });
    Object.keys(p.limit).forEach(w => { if (p.used[w] > p.limit[w]) overLim++; const s = Object.keys(p.plan).filter(id => p.plan[id].who === w && p.plan[id].house).reduce((a, id) => a + p.plan[id].mins, 0); if (s !== p.used[w]) overLim++; });
    AD.forEach(w => { used[w] += p.used[w]; lim[w] += p.limit[w]; }); KIDS.forEach(k => { kidUse[k] = (kidUse[k] || 0) + p.used[k]; kidLim[k] = (kidLim[k] || 0) + p.limit[k]; });
  });
  const shares = kidChores.filter(id => m[id].on >= 4).map(id => ({ id: id, share: m[id].gr / m[id].on, gr: m[id].gr, on: m[id].on }));
  shares.sort((a, b) => b.share - a.share || (a.id < b.id ? -1 : 1));
  return { m, shares, skippedKid, skippedGrown, grownDrop, overLim, lvBad, routineBad, used, lim, kidUse, kidLim, kidChores };
}
const T8 = hubTable(), P8 = peopleOf(), O8 = waitsFor(T8, ovOf("missed"));
const R0 = E0.run(table(clone(T8)), START, D8, P8, clone(O8)), M0 = measure(R0, T8, P8);
const R1 = E.run(table(clone(T8)), START, D8, P8, Object.assign(clone(O8), { gu: GU({ on: 1 }) })), M1 = measure(R1, T8, P8);
const R2 = E.run(table(clone(T8)), START, D8, P8, Object.assign(clone(O8), { gu: GU({ on: 1, every: 5 }) })), M2 = measure(R2, T8, P8);
const pct = (a, b) => Math.round(100 * a / Math.max(1, b)) + "%";
console.log("     before:  kid chores skipped " + M0.skippedKid + ", grown-ups' own skipped " + M0.skippedGrown + "; kids use " + KIDS.map(k => k + " " + pct(M0.kidUse[k], M0.kidLim[k])).join(", ") + "; Mom " + pct(M0.used.mom, M0.lim.mom) + ", Dad " + pct(M0.used.dad, M0.lim.dad));
[["switch on", M1], ["switch on + house number 5", M2]].forEach(([nm, M]) => {
  console.log("     " + nm + ":  kid chores skipped " + M.skippedKid + ", grown-ups' own skipped " + M.skippedGrown + "; Mom " + pct(M.used.mom, M.lim.mom) + ", Dad " + pct(M.used.dad, M.lim.dad) + "; chores with a grown-up turn " + M.kidChores.filter(id => M.m[id].gr > 0).length + " of " + M.kidChores.length + "; highest share " + (M.shares[0] ? M.shares[0].id + " " + M.shares[0].gr + "/" + M.shares[0].on + " = " + pct(M.shares[0].gr, M.shares[0].on) : "-"));
  ok("[" + nm + "] the table is like the hub's: kids skip chores before (" + M0.skippedKid + ") and the grown-ups use under half", M0.skippedKid >= 30 && M0.used.mom < M0.lim.mom / 2 && M0.used.dad < M0.lim.dad / 2);
  ok("[" + nm + "] nothing a grown-up could take is dropped while a grown-up has the minutes", M.grownDrop === 0, M.grownDrop);
  ok("[" + nm + "] fewer kid chores skipped than before (" + M.skippedKid + " vs " + M0.skippedKid + ")", M.skippedKid < M0.skippedKid / 4);
  ok("[" + nm + "] the grown-ups' own chores: none skipped (" + M.skippedGrown + "), no more than before (" + M0.skippedGrown + ")", M.skippedGrown === 0 && M.skippedGrown <= M0.skippedGrown);
  ok("[" + nm + "] nobody over their limit; used = the plan's minutes", M.overLim === 0, M.overLim);
  ok("[" + nm + "] levels respected", M.lvBad === 0, M.lvBad);
  ok("[" + nm + "] health and animal rows always on their owner's list", M.routineBad === 0, M.routineBad);
  ok("[" + nm + "] no chore goes to a grown-up more than half its days (highest " + (M.shares[0] && pct(M.shares[0].gr, M.shares[0].on)) + ")", M.shares.every(x => x.share <= 0.5), M.shares.slice(0, 3));
});
ok("[switch on] several different chores take a grown-up turn (not one thing always)", M1.kidChores.filter(id => M1.m[id].gr > 0).length >= 15, M1.kidChores.filter(id => M1.m[id].gr > 0).length);
ok("[switch on + 5] every kid house chore due 6+ times takes a grown-up turn in 8 weeks", M2.kidChores.filter(id => M2.m[id].on >= 6).every(id => M2.m[id].gr > 0), M2.kidChores.filter(id => M2.m[id].on >= 6 && !M2.m[id].gr));
{ const deep = R2.reduce((n, p) => n + Object.keys(p.plan).filter(id => p.plan[id].why === "deep").length, 0); ok("[switch on + 5] grown-up turns marked as such (why \"deep\": ✨ grown-up turn) — " + deep, deep > 20); }
{ // the dailies: a grown-up turn comes round, not on a fixed day
  const dl = M1.kidChores.filter(id => T8[id].cad === "daily"), got = dl.filter(id => M1.m[id].gr > 0);
  ok("[switch on] dailies: most take a grown-up turn (" + got.length + " of " + dl.length + "), none more than half the days", got.length >= dl.length / 2 && dl.every(id => M1.m[id].gr <= M1.m[id].on / 2));
  const fixed = M1.kidChores.filter(id => { const d = M1.m[id].days; if (d.length < 4) return false; const g = d.slice(1).map((x, i) => x - d[i]); return g.every(x => x === g[0]); });
  ok("[switch on] no chore goes to a grown-up on a fixed pattern (4+ turns, all the same gap)", fixed.length === 0, fixed); }
{ // moved chores carry "from <kid>"
  const mv = R1.flatMap(p => Object.keys(p.plan).filter(id => AD.includes(p.plan[id].who) && KIDS.includes(T8[id].who) && p.plan[id].why !== "deep").map(id => p.plan[id]));
  ok("[switch on] every kid chore on a grown-up's list says whose it was (from)", mv.length > 0 && mv.every(x => KIDS.includes(x.from) && x.why === "moved"), mv.find(x => !KIDS.includes(x.from)));
  const Ro = E.run(table(clone(T8)), START, 28, P8, Object.assign(waitsFor(T8, ovOf("old")), { gu: GU({ on: 1 }) })), mo = Ro.flatMap(p => Object.keys(p.plan).filter(id => AD.includes(p.plan[id].who) && KIDS.includes(T8[id].who) && p.plan[id].why !== "deep").map(id => p.plan[id]));
  ok("[switch on, before the missed-chores date] the same: \"from <kid>\" on every one", mo.length > 0 && mo.every(x => KIDS.includes(x.from) && x.why === "moved"), mo.find(x => !KIDS.includes(x.from))); }
{ // where the kid has room, the same kid as before (rotations, the card wheel, kid-to-kid who-can)
  let same = 0, bad = []; const rotIds = Object.keys(T8).filter(id => T8[id].rot || ["kw2", "kw7"].includes(id) || (T8[id].can || []).some(w => KIDS.includes(w)));
  R1.forEach((p, d) => rotIds.forEach(id => { const a = p.plan[id], b = R0[d].plan[id]; if (!a || !b) return; const ta = a.from || a.who, tb = b.from || b.who;
    if (ta !== tb && !(a.why === "deep")) bad.push([d, id, ta, tb]); if (KIDS.includes(b.who) && KIDS.includes(a.who)) { if (a.who === b.who) same++; } }));
  ok("[switch on] rotations / card wheel / who-can chores: whose turn it is never changes", bad.length === 0, bad.slice(0, 4));
  const R1c = E.run(table(clone(T8)), START, D8, P8, Object.assign(clone(O8), { gu: GU({ on: 1 }), rotations: clone(cardWheel) }));
  const wb = []; let wn = 0; R1c.forEach((p, d) => ["kw2", "kw7"].forEach(id => { const a = p.plan[id], b = R0[d].plan[id], ov = p.over.find(x => x.id === id), ob = R0[d].over.find(x => x.id === id), ta = a ? (a.why === "deep" ? null : a.from || a.who) : ov && ov.turn, tb = b ? b.from || b.who : ob && ob.turn; if (ta && tb) { wn++; if (ta !== tb) wb.push([d, id, ta, tb]); } }));
  ok("[switch on] the card wheel: whose turn it is on each date is the app before's (" + wn + " turns)", wb.length === 0 && wn > 10, wb.slice(0, 3));
  ok("[switch on] rotation days compared: " + same + " placed on the same kid", same > 50); }

// a grown-up's own chores come first: a day built so a kid chore early in the order would crowd out Mom's own
{ const T = { k1: { who: "ava", cad: "daily", area: "cleaning", minutes: 20, order: 0, status: "active" }, k2: { who: "ava", cad: "daily", area: "cleaning", minutes: 20, order: 1, status: "active" }, m1: { who: "mom", cad: "daily", area: "cleaning", minutes: 25, order: 9, status: "active" } };
  const P = { ava: { school: 20, weekend: 20, level: 3 }, mom: { school: 30, weekend: 30, level: 3 } }, o = { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }) };
  ["old", "missed"].forEach(mode => { const oo = Object.assign(clone(o), mode === "missed" ? { missed: { from: START, wait: {}, keep: {}, roll: {} } } : {}); const p = E.day(table(T), START, P, oo);
    ok("[" + mode + "] Mom's own chore placed before a kid's chore moves to her (the kid chore that does not fit Mom's minutes left waits)", p.plan.m1 && p.plan.m1.who === "mom" && p.over.some(x => x.id === "k2" || x.id === "k1")); }); }
// 📌 still first; the score still before the tie-break
{ const T = { a1: { who: "ava", cad: "wk:" + dowOf(START), area: "cleaning", minutes: 15, order: 0, status: "active", lastDone: isoOf(dnum(START) - 14) }, a2: { who: "ava", cad: "wk:" + dowOf(START), area: "cleaning", minutes: 15, order: 1, status: "active", kidRun: 9, lastDone: isoOf(dnum(START) - 7) } };
  const P = { ava: { school: 15, weekend: 15, level: 3 }, mom: { school: 15, weekend: 15, level: 3 } };
  const day = (keep, gu) => E.day(table(T), START, P, { kids: ["ava"], slots: [], on: "2026-11-01", gu: gu, missed: { from: "2026-11-01", wait: { a1: 2, a2: 2 }, keep: keep, roll: {} } });
  const pn = day({ a2: 1 }, GU({ on: 1 })), up = day({}, GU({ on: 1 }));
  ok("📌 a pinned chore still goes first — before a higher score and with the most kid check-offs — so it stays with its kid (switch on)", pn.plan.a2 && pn.plan.a2.who === "ava" && pn.plan.a1 && pn.plan.a1.who === "mom", pn.plan);
  ok("…unpinned, the higher score keeps its kid and the other goes to the grown-up", up.plan.a1.who === "ava" && up.plan.a2.who === "mom");
  const T3 = { b1: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 0, status: "active", kidRun: 30, lastDone: "2026-12-04" }, b2: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 1, status: "active", kidRun: 0, lastDone: "2026-12-06" } };
  const p3 = E.day(table(T3), START, { ava: { school: 10, weekend: 10, level: 3 }, mom: { school: 10, weekend: 10, level: 3 } }, { kids: ["ava"], slots: [], on: "2026-11-01", gu: GU({ on: 1 }), missed: { from: "2026-11-01", wait: {}, keep: {}, roll: {} } });
  ok("the score still comes before the tie-break: the chore 3 days undone stays with the kid though the kids did it 30 times in a row", p3.plan.b1 && p3.plan.b1.who === "ava" && p3.plan.b2 && p3.plan.b2.who === "mom");
  const T4 = { c1: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 0, status: "active", kidRun: 7 }, c2: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 1, status: "active", kidRun: 2 } };
  const p4 = E.day(table(T4), START, { ava: { school: 10, weekend: 10, level: 3 }, mom: { school: 10, weekend: 10, level: 3 } }, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }) });
  ok("on a tie, the chore the kids did most times in a row (c1, 7) goes to the grown-up; the page's first one does not stay first", p4.plan.c1 && p4.plan.c1.who === "mom" && p4.plan.c2.who === "ava");
  const p4b = E.day(table(T4), START, { ava: { school: 10, weekend: 10, level: 3 }, mom: { school: 10, weekend: 10, level: 3 } }, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }), count: { c1: { doneN: 0, kidRun: 0 }, c2: { doneN: 9, kidRun: 9 } } });
  ok("…read from the counters the run keeps (ov.count), not only the table", p4b.plan.c2.who === "mom" && p4b.plan.c1.who === "ava");
  const shuffled = {}; ["c2", "c1"].forEach(k => { shuffled[k] = T4[k]; });
  ok("the order is the same whatever order the table lists them in (a total order)", J(E.day(table(shuffled), START, { ava: { school: 10, weekend: 10, level: 3 }, mom: { school: 10, weekend: 10, level: 3 } }, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }) })) === J(p4)); }
// a chore its kid skipped stays with that kid
{ const T = { s1: { who: "ava", cad: "wk:" + ((dowOf(START) + 6) % 7), area: "cleaning", minutes: 15, order: 0, status: "active", kidRun: 20 }, s2: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 1, status: "active" } };
  const o = { kids: ["ava"], slots: [], on: "2026-11-01", gu: GU({ on: 1, every: 1 }), missed: { from: "2026-11-01", wait: { s1: 3, s2: 0 }, keep: {}, roll: {} }, carry: [{ id: "s1", turn: "ava", k: "set", since: isoOf(dnum(START) - 1), by: "ava", sk: 1 }] };
  const p = E.day(table(T), START, { ava: { school: 10, weekend: 10, level: 3 }, mom: { school: 60, weekend: 60, level: 3 } }, o);
  ok("a chore its kid skipped stays with them (waiting, no room) — never to a grown-up", !p.plan.s1 && p.wait.some(w => w.id === "s1" && w.who === "ava"), p); }
// levels
{ const T = { L3: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, level: 3, order: 0, status: "active" }, L1: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, level: 1, order: 1, status: "active" } };
  const p = E.day(table(T), START, { ava: { school: 0, weekend: 0, level: 3 }, mom: { school: 30, weekend: 30, level: 2 }, dad: { school: 30, weekend: 30, level: 3 } }, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }) });
  ok("levels: a level-3 chore goes to the grown-up at level 3 (Dad), never to Mom at level 2", p.plan.L3 && p.plan.L3.who === "dad");
  const q = E.day(table(T), START, { ava: { school: 0, weekend: 0, level: 3 }, mom: { school: 30, weekend: 30, level: 2 } }, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }) });
  ok("levels: with no grown-up at its level it is skipped; the level-1 one goes to Mom", !q.plan.L3 && q.over.some(x => x.id === "L3") && q.plan.L1 && q.plan.L1.who === "mom");
  ok("an overflow's 'for whom' (Up for Grabs ×2) still lists only kids", q.over.every(x => x.can.every(w => w === "ava")));
  const T2 = { o1: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 0, status: "active", can: ["ben"] }, o2: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 1, status: "active", can: ["ben", "mom"] } };
  const q2 = E.day(table(T2), START, { ava: { school: 0, weekend: 0, level: 3 }, ben: { school: 0, weekend: 0, level: 3 }, mom: { school: 10, weekend: 10, level: 3 }, dad: { school: 0, weekend: 0, level: 3 } }, { kids: ["ava", "ben"], slots: [], on: START, gu: GU({ on: 1 }) });
  ok("…also when a grown-up could have taken it but had no room left (×2 offers only to kids ticked)", q2.over.length === 1 && q2.over.every(x => J(x.can) === J(["ava", "ben"])), q2.over); }
// the switch is the switch: with it off, the house number gives a grown-up turn only to chores with a grown-up under who-can
{ const T = { n1: { who: "ava", cad: "daily", area: "cleaning", minutes: 5, order: 0, status: "active", kidRun: 6 }, n2: { who: "ava", cad: "daily", area: "cleaning", minutes: 5, order: 1, status: "active", kidRun: 6, can: ["dad"] } };
  const P = { ava: { school: 30, weekend: 30, level: 3 }, mom: { school: 30, weekend: 30, level: 3 }, dad: { school: 30, weekend: 30, level: 3 } };
  const off = E.day(table(T), START, P, { kids: ["ava"], slots: [], on: START, gu: GU({ every: 5 }) }), on = E.day(table(T), START, P, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1, every: 5 }) });
  ok("switch off, house number 5: the chore with Dad under who-can takes its grown-up turn; the other stays with the kid", off.plan.n2.who === "dad" && off.plan.n2.why === "deep" && off.plan.n1.who === "ava");
  ok("switch on, house number 5: both take a grown-up turn, the grown-ups taking turns", on.plan.n1.why === "deep" && on.plan.n2.why === "deep" && AD.includes(on.plan.n1.who));
  const own = E.day(table(Object.assign({}, T, { n2: Object.assign({}, T.n2, { deepEvery: 9 }) })), START, P, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1, every: 5 }) });
  ok("a chore's own number on its card wins over the house number (9: not yet)", own.plan.n2.who === "ava" && own.plan.n1.why === "deep");
  const alt = E.day(table({ n1: Object.assign({}, T.n1, { deepBy: "mom" }) }), START, P, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1, every: 5 }) });
  ok("the grown-up turn alternates: Mom did the last one → Dad", alt.plan.n1.who === "dad"); }
// a grown-up turn with no grown-up room stays the kid's, and a turn given up frees the kid's minutes for what didn't fit
{ const T = { g1: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 0, status: "active", kidRun: 5 }, g2: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 1, status: "active" } };
  const P = { ava: { school: 10, weekend: 10, level: 3 }, mom: { school: 10, weekend: 10, level: 3 } }, o = { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1, every: 5 }) };
  const p = E.day(table(T), START, P, o); ok("grown-up turn to Mom; the kid's minutes it gives back take the next chore", p.plan.g1.who === "mom" && p.plan.g1.why === "deep" && p.plan.g2.who === "ava" && p.used.ava === 10 && p.used.mom === 10, p);
  const q = E.day(table(T), START, { ava: { school: 10, weekend: 10, level: 3 }, mom: { school: 0, weekend: 0, level: 3 } }, o);
  ok("no room for a grown-up: the grown-up turn stays the kid's", q.plan.g1 && q.plan.g1.who === "ava" && q.over.length === 1); }
// hub check 2026-12-03 (H2): a grown-up turn gives its kid minutes back → a chore that fit no kid goes back to that kid, not to a grown-up
{ const T = { d1: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 0, status: "active", kidRun: 5, deepEvery: 5 }, d2: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, order: 1, status: "active", kidRun: 9 } };
  const P = { ava: { school: 10, weekend: 10, level: 3 }, mom: { school: 30, weekend: 30, level: 3 } };
  ["old", "missed"].forEach(mode => { const p = E.day(table(T), START, P, Object.assign({ kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }) }, mode === "missed" ? { missed: { from: START, wait: {}, keep: {}, roll: {} } } : {}));
    ok("[" + mode + "] a grown-up turn frees its kid's minutes: the chore that fit nobody goes back to the kid (Mom has more minutes left, but the kid comes first)", p.plan.d1 && p.plan.d1.who === "mom" && p.plan.d1.why === "deep" && p.plan.d2 && p.plan.d2.who === "ava" && !p.plan.d2.from, p.plan); }); }
// hub check (H7): a grown-up turn never goes to a grown-up below the chore's level (switch on) — the other grown-up at its level takes it
{ const T = { v1: { who: "ava", cad: "daily", area: "cleaning", minutes: 10, level: 3, order: 0, status: "active", kidRun: 5, deepEvery: 5, can: ["mom"] } };
  const P = { ava: { school: 30, weekend: 30, level: 3 }, mom: { school: 30, weekend: 30, level: 2 }, dad: { school: 30, weekend: 30, level: 3 } };
  const p = E.day(table(T), START, P, { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }) });
  ok("switch on: a level-3 grown-up turn skips Mom (ticked, level 2) and goes to Dad (level 3)", p.plan.v1 && p.plan.v1.who === "dad" && p.plan.v1.why === "deep", p.plan);
  const q = E.day(table(T), START, Object.assign({}, P, { dad: { school: 0, weekend: 0, level: 3 } }), { kids: ["ava"], slots: [], on: START, gu: GU({ on: 1 }) });
  const q0 = E0.day(table(T), START, Object.assign({}, P, { dad: { school: 0, weekend: 0, level: 3 } }), { kids: ["ava"], slots: [], on: START });
  ok("…Dad with no room: no grown-up AT its level can take it, so the day is as before (main's rule: the card's turn goes to Mom, ticked, below its level) — pinned, not changed here", J(q) === J(q0) && q.plan.v1.who === "mom", q.plan);
  const m = E.day(table(T), START, P, { kids: ["ava"], slots: [], on: START }), m0 = E0.day(table(T), START, P, { kids: ["ava"], slots: [], on: START });
  ok("switch off: exactly as before — the card's own grown-up turn goes to Mom, ticked, though she is below its level (as on main)", J(m) === J(m0) && m.plan.v1.who === "mom" && m.plan.v1.why === "deep"); }
// families
console.log("   families");
{ const T = { h1: { who: "mom", cad: "daily", area: "cleaning", minutes: 10, status: "active" }, h2: { who: "dad", cad: "daily", area: "pickup", minutes: 10, status: "active", can: ["mom"] } }, P = { mom: { school: 30, weekend: 30, level: 3 }, dad: { school: 5, weekend: 5, level: 3 } };
  const o = { kids: [], slots: [], on: START };
  let a, b, err = null; try { a = E.run(table(T), START, 30, P, Object.assign({ gu: GU({ on: 1, every: 5 }) }, o)); b = E0.run(table(T), START, 30, P, o); } catch (e) { err = e; }
  ok("a home with no kids: no error, the same plans as before", !err && J(a) === J(b), err && String(err)); }
{ const T = hubTable(), P = peopleOf(); delete P.dad; const o = waitsFor(T, ovOf("missed")); let r, err = null;
  Object.keys(T).forEach(id => { if (T[id].who === "dad") delete T[id]; });
  try { r = E.run(table(T), START, D8, P, Object.assign(clone(o), { gu: { adults: ["mom"], on: 1, every: 5 } })); } catch (e) { err = e; }
  const M = !err && measure(r, T, P);
  ok("one grown-up (no Dad): no error; kid chores go to Mom only when she has room; her own chores all placed", !err && M.grownDrop === 0 && M.skippedGrown === 0 && r.every(p => Object.keys(p.plan).every(id => p.plan[id].who !== "dad")), err && String(err)); }
{ const T = hubTable(), P = peopleOf(), o = waitsFor(T, ovOf("missed"));   // the app still has a "dad" with minutes, but the family file names only one grown-up
  const r = E.run(table(T), START, D8, P, Object.assign(clone(o), { gu: { adults: ["mom"], on: 1, every: 5 } }));
  ok("a family whose file names only Mom: no kid chore ever goes to Dad", r.every(p => Object.keys(p.plan).every(id => !(p.plan[id].who === "dad" && KIDS.includes(T[id].who) && !(T[id].can || []).includes("dad"))))); }
{ let err = null; try { E.day(table(hubTable()), START, peopleOf(), Object.assign(ovOf("missed"), { gu: { on: 1, adults: "mom" } })); E.day(table(hubTable()), START, peopleOf(), Object.assign(ovOf("old"), { gu: { on: 1 } })); } catch (e) { err = e; }
  ok("a malformed grownupHelp (adults not a list, or missing) does not break the day", !err, err && String(err)); }
{ const T = hubTable(), P = peopleOf(), o = waitsFor(T, ovOf("missed")), snap = J([T, P, o]); E.run(table(T), START, 14, P, Object.assign(o, { gu: GU({ on: 1, every: 5 }) })); delete o.gu;
  ok("the engine stays pure: nothing passed in is changed", J([T, P, o]) === snap); }

// ── 4. the counters on the real check-off paths ──
console.log("4. the counters on the real check-off paths");
{ const jobs = () => ({ a: { who: "ava", area: "pickup", cad: "daily", doneN: 4, kidRun: 4 } });
  const w = stampWorld(SRC, { grownupHelp: { on: true } }, jobs()), u = {}; w.hdStamp("a", "2026-12-08", "ava", u);
  ok("a kid's tick: done count +1, kids-in-a-row +1, who did the last grown-up turn untouched", w.JOBS.a.doneN === 5 && w.JOBS.a.kidRun === 5 && !("deepBy" in w.JOBS.a) && u["household/jobs/a/kidRun"] === 5 && !("household/jobs/a/deepBy" in u));
  const pv = w.hdPrev(w.JOBS.a), u2 = {}; w.hdStamp("a", "2026-12-09", "mom", u2);
  ok("switch on: a grown-up's tick resets kids-in-a-row and records her as the last grown-up (no Grown-up turn number on the card)", w.JOBS.a.kidRun === 0 && w.JOBS.a.deepBy === "mom" && u2["household/jobs/a/deepBy"] === "mom" && u2["household/jobs/a/kidRun"] === 0);
  ok("…and the record it keeps (prev) has what to put back", pv.deepBy === "" && pv.kidRun === 5 && pv.doneN === 5);
  const u3 = {}; w.hdUnstamp("a", "2026-12-09", { prev: pv }, u3);
  ok("un-tick puts the counters back: kids-in-a-row, done count, no last grown-up", w.JOBS.a.kidRun === 5 && w.JOBS.a.doneN === 5 && !("deepBy" in w.JOBS.a) && u3["household/jobs/a/deepBy"] === null && u3["household/jobs/a/kidRun"] === 5);
  const w2 = stampWorld(SRC, { grownupHelp: { every: 5 } }, jobs()), u4 = {}; w2.hdStamp("a", "2026-12-09", "dad", u4);
  ok("house number on (switch off): a grown-up's tick also records who (so Mom and Dad alternate)", w2.JOBS.a.deepBy === "dad");
  const w3 = stampWorld(SRC, {}, jobs()), u5 = {}; w3.hdStamp("a", "2026-12-09", "dad", u5);
  ok("both off: as before — no Grown-up turn number, no last-grown-up written", !("deepBy" in w3.JOBS.a) && !("household/jobs/a/deepBy" in u5) && !("deepBy" in w3.hdPrev(w3.JOBS.a)));
  const j2 = { a: { who: "ava", area: "pickup", cad: "daily", doneN: 1, kidRun: 0, deepBy: "dad" } }, w4 = stampWorld(SRC, { grownupHelp: { on: true } }, j2), pv4 = w4.hdPrev(j2.a), u6 = {};
  w4.hdStamp("a", "2026-12-10", "mom", u6); w4.hdUnstamp("a", "2026-12-10", { prev: pv4 }, {});
  ok("un-tick after Mom's tick puts Dad back as the last grown-up", w4.JOBS.a.deepBy === "dad" && w4.JOBS.a.kidRun === 0 && w4.JOBS.a.doneN === 1); }
{ const F = fnOf(SRC);
  ok("the kid's tick on a plan row (hdToggle) stamps and un-stamps the counters", /hdStamp\(id,iso,kid,upd\)/.test(F("hdToggle")) && /hdUnstamp\(id,iso,d0,upd\)/.test(F("hdToggle")));
  ok("Mom's / Dad's tick (hdParentTick) keeps the record with hdPrev and stamps / un-stamps", /prev:hdPrev\(j\)/.test(F("hdParentTick")) && /hdStamp\(id,t,who,upd\)/.test(F("hdParentTick")) && /hdUnstamp\(id,t,d0,upd\)/.test(F("hdParentTick")));
  ok("the 🌅 morning-list tick (hdAmToggle) and the ×2 grab tick stamp and un-stamp too", /hdStamp\(id,it\.fromIso,kid,upd\)/.test(F("hdAmToggle")) && /hdUnstamp\(id,it\.fromIso,dd,upd\)/.test(F("hdAmToggle")) && SRC.split("hdStamp(id,iso,kid,upd); hdOwnerMark(id,iso,true,kid)").length === 2);
  ok("the switched-off un-check (hdUnmark) un-stamps", /hdUnstamp\(id,iso,d0,upd\)/.test(F("hdUnmark")));
  ok("✕ Skip this time is not a check-off: it leaves the counters alone (lastSkip only)", !/kidRun|doneN|deepBy|hdStamp/.test(F("hdSkipToggle")));
  ok("→ Give to… moves today's turn only: the counters change when whoever has it ticks it", !/kidRun|doneN|deepBy|hdStamp/.test(fnOf(HJS)("hdGive"))); }

// ── 5. the page ──
console.log("5. the page (👤 By person)");
function pageWorld(meta, opt) { opt = opt || {};
  const w = { householdData: { meta: clone(meta || {}) }, HouseEng: E, window: {}, console: console, WR: [], RENDERS: 0, MOM: opt.mom !== false, WRITE: opt.write !== false, KIDS4: opt.kids === false ? [] : ["ava", "ben"] };
  vm.createContext(w);
  vm.runInContext("const HP_CARD='x'; function momHere(){ return MOM; } function _hhWrite(){ return WRITE; } function householdOnValue(){} function hhRender(){ RENDERS++; }" +
    "var db={ref:function(p){ return {set:function(v){ WR.push([p,v]); }}; }}; function esc(s){ return String(s); } function hhWhoName(w){ return {mom:'Mom',dad:'Dad',ava:'Ava',ben:'Ben'}[w]||w; }" +
    "function hpWho(){ return KIDS4.concat(['mom','dad']); } function hhIsKid(w){ return ['ava','ben'].indexOf(w)>=0; } function hhEngineMode(){ return 'preview'; }" +
    "function _hhBtn(on,txt,solid){ return '<button data-on=\"'+on+'\"'+(solid?' data-sel':'')+'>'+txt+'</button>'; } function _hhChip(t){ return '<i>'+t+'</i>'; } function _hcSel(on,opts,cur){ return '<select data-on=\"'+on+'\">'+opts.map(function(o){ return '<option value=\"'+o[0]+'\"'+(String(o[0])===String(cur)?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select>'; }" +
    "function hhLevelOf(j){ const l=parseInt(j&&j.level,10); return (l>=1&&l<=3)?l:1; } function hdPeople(){ return {ava:{level:3},ben:{level:2},mom:{level:3},dad:{level:2}}; }" +
    "function hhIsHouse(j){ return !!j&&(j.area==='pickup'||j.area==='cleaning'); }", w);
  ["hhGuCfg", "hhGrownups", "hhGuOv", "hdGuMore"].forEach(f => vm.runInContext(fnOf(SRC)(f), w));
  vm.runInContext(block(HJS, "GROWNUPCYCLE_UI"), w); return w; }
{ const w = pageWorld({}), h = w.hpGuHTML();
  ok("the card's heading: “👪 Grown-ups take a turn”", h.includes("👪 Grown-ups take a turn"));
  ok("label: “Chores that don’t fit go to a grown-up” with On / Off, Off picked", h.includes("Chores that don’t fit go to a grown-up") && /data-on="hpGuSet\(false\)" data-sel>Off/.test(h) && /data-on="hpGuSet\(true\)">On/.test(h));
  ok("label: “Every chore takes a grown-up turn after” Off / 2 3 4 5 6 8 10 kid check-offs, Off picked; 5 suggested in words", h.includes("Every chore takes a grown-up turn after") && /value="0" selected>Off/.test(h) && /value="5">5 kid check-offs/.test(h) && h.includes("5 is a good start"));
  ok("the off note says what happens now in plain words", h.includes("Off: a chore that doesn’t fit a kid goes only to someone ticked under “Who else can do it”, as now."));
  ok("both start off: nothing written by drawing the card", w.WR.length === 0);
  ok("tap On: ONE targeted path, household/meta/grownupHelp/on = true", w.hpGuSet(true) === true && J(w.WR) === J([["household/meta/grownupHelp/on", true]]));
  const h2 = w.hpGuHTML(); ok("on: the note names the grown-ups and the turn-taking", h2.includes("it goes to Mom or Dad — whoever has the most minutes left, after their own chores") && h2.includes("so every chore takes a turn") && h2.includes("until then the 🔭 preview shows where they would fall"));
  ok("tap 5: ONE path, household/meta/grownupHelp/every = 5", w.hpGuEvery("5") === 5 && J(w.WR[1]) === J(["household/meta/grownupHelp/every", 5]));
  ok("with 5: “after 5 kid check-offs in a row … (they take turns). A number on a chore’s own card wins.”", w.hpGuHTML().includes("On: after 5 kid check-offs in a row, the next time goes to Mom or Dad (they take turns). A number on a chore’s own card wins."));
  ok("the same tap again writes nothing", w.hpGuSet(true) === null && w.hpGuEvery(5) === null && w.WR.length === 2);
  ok("tap Off / Off: the paths are removed (null); the setting reads off again", w.hpGuSet(false) === false && w.hpGuEvery("0") === "" && J(w.WR.slice(2)) === J([["household/meta/grownupHelp/on", null], ["household/meta/grownupHelp/every", null]]) && w.hhGuCfg() === null && !("grownupHelp" in w.householdData.meta));
  ok("a number outside the list's range is refused as off", w.hpGuEvery("99") === null); }
{ const w = pageWorld({}, { mom: false }); ok("not Mom (Dad, a kid): read-only, no buttons, the taps write nothing", !w.hpGuHTML().includes("<button") && w.hpGuSet(true) === null && w.hpGuEvery(5) === null && w.WR.length === 0); }
{ const w = pageWorld({}, { write: false }); w.hpGuSet(true); ok("dry run (?dryrun=1): the tap shows on this device only, nothing written", w.WR.length === 0 && w.hhGuCfg().on === true); }
{ const w = pageWorld({}, { kids: false }); ok("a home with no kids: no card", w.hpGuHTML() === ""); }
{ const i = HJS.indexOf("h+=(typeof hpGuHTML===\"function\")?hpGuHTML():'';"), s = HJS.indexOf("function hpPersonHTML("), e = HJS.indexOf("// COVEREDSEEN_START");
  ok("one home: 👤 By person, just below the picked person's ⚙ Settings (the only caller)", i > s && i < e && HJS.slice(i - 30, i).includes("h+=hpSettingsHTML(who);") && HJS.split("hpGuHTML()").length === 3 && !SRC.includes("hpGuHTML")); }
{ const w = pageWorld({ grownupHelp: { on: true } }); w.JOBS = { k: { who: "ava", area: "cleaning", level: 2 }, k3: { who: "ava", area: "cleaning", level: 3 }, m: { who: "mom", area: "cleaning" }, h: { who: "ava", area: "health" } };
  ok("→ Give to… with the switch on offers the grown-ups at the chore's level for a kid's chore", J(w.hdGuMore(w.JOBS.k, w.hdPeople())) === J(["mom", "dad"]) && J(w.hdGuMore(w.JOBS.k3, w.hdPeople())) === J(["mom"]));
  ok("…nothing extra for a grown-up's own chore or a health row", w.hdGuMore(w.JOBS.m, w.hdPeople()).length === 0 && w.hdGuMore(w.JOBS.h, w.hdPeople()).length === 0);
  const w2 = pageWorld({}); ok("…and nothing with the switch off", w2.hdGuMore({ who: "ava", area: "cleaning" }, w2.hdPeople()).length === 0);
  ok("hpGiveSel and hdGive both read it (the list and the check agree)", /hdGuMore\(hhJobs\(\)\[id\],hdPeople\(\)\)/.test(fnOf(HJS)("hpGiveSel")) && /hdGuMore\(j,hdPeople\(\)\)/.test(fnOf(HJS)("hdGive")));
  ok("😷 Kid Off: a sick kid's chore goes to a grown-up only when no kid ticked on it has room", /if\(!best&&typeof hdGuMore==="function"\) hdGuMore\(J\[id\],P\)/.test(fnOf(SRC)("hdSweepOff"))); }
// hub check (H6): 😷 Kid Off — a sick kid's chore goes to a grown-up only if they have the minutes for it
{ const sweep = (lim, meta) => { const w = pageWorld(meta || { grownupHelp: { on: true } }); w.LIM = lim; w.UPD = [];
    w.R = { plan: { k1: { who: "ava", mins: 15, order: 0, why: "turn", k: "daily" }, m1: { who: "mom", mins: 20, order: 0, why: "turn", k: "daily" } } };
    w.JOBS = { k1: { who: "ava", area: "cleaning", level: 1, can: ["ben"] }, m1: { who: "mom", area: "cleaning" } };
    vm.runInContext("var _hdM={}; db.ref=function(p){ return {update:function(u){ UPD.push(u); }}; }; function hdLive(){ return R; } function _hdWrite(){ return true; } function hhJobs(){ return JOBS; } function hdPeople(){ return {ava:{level:3},ben:{level:3},mom:{level:3},dad:{level:3}}; }" +
      "function hdKidOff(k){ return k==='ava'; } function hdDone(){ return false; } function hdMissedOn(){ return true; } function hdLimitOn(w){ return LIM[w]||0; } function hhMaterialize(){}" + fnOf(SRC)("hdUsed") + fnOf(SRC)("hdSweepOff"), w);
    w.hdSweepOff(START); return w.R; };
  const a = sweep({ ben: 5, mom: 30, dad: 40 });
  ok("😷 Kid Off, switch on: no kid ticked has room → the grown-up with the most minutes left (Dad)", a.plan.k1 && a.plan.k1.who === "dad" && a.plan.k1.from === "ava", a.plan);
  const b = sweep({ ben: 5, mom: 30, dad: 10 });
  ok("…Mom has 10 left after her own 20 — not enough for 15 — and Dad 10: nobody; it fits no one today", !b.plan.k1 && b.over && b.over.k1, [b.plan.k1, b.over]);
  const c = sweep({ ben: 20, mom: 30, dad: 40 });
  ok("…a kid ticked with room still comes first", c.plan.k1 && c.plan.k1.who === "ben");
  const d = sweep({ ben: 5, mom: 30, dad: 40 }, {});
  ok("…switch off: as before, no grown-up", !d.plan.k1 && d.over.k1); }
{ const w = pageWorld({ grownupHelp: { on: true, every: 5 } }); w.JOBS = { k: { who: "ava", area: "cleaning" }, k9: { who: "ava", area: "cleaning", deepEvery: 8 } };
  vm.runInContext("function hhJobs(){ return JOBS; } function _hcChip(on,txt){ return '<b'+(on?' sel':'')+'>'+txt+'</b>'; }" + fnOf(HJS)("htCtl"), w);
  ok("the chore card's Grown-up turn: “Off · house 5” picked while the house number applies", w.htCtl("k", "deep").includes("<b sel>Off · house 5</b>") && w.htCtl("k", "deep", 1).includes("Grown-up off (house: after 5)"));
  ok("…a chore with its own number shows that number picked", w.htCtl("k9", "deep").includes("<b sel>after 8</b>"));
  const w0 = pageWorld({}); w0.JOBS = w.JOBS; vm.runInContext("function hhJobs(){ return JOBS; } function _hcChip(on,txt){ return '<b'+(on?' sel':'')+'>'+txt+'</b>'; }" + fnOf(HJS)("htCtl"), w0);
  ok("…and with no house number, “Off” as before", w0.htCtl("k", "deep").includes("<b sel>Off</b>"));
  ok("…and its note says the house setting applies and how far along it is", HJS.includes("Off on this card, so the house setting applies (👤 By person): after ")); }
{ const g = SRC.slice(SRC.indexOf("// GROWNUPCYCLE_START"), SRC.indexOf("// GROWNUPCYCLE_END")) + block(HJS, "GROWNUPCYCLE_UI") + (SRC.match(/\/\*GUC\*\/[\s\S]*?\/\*GUC_\*\//g) || []).join("");
  ok("no family's names in its logic (only mom / dad / the family file's adults)", !/lincoln|ellis|lucy|julian|adrienne|andrew|howe/i.test(g)); }
{ const r = SRC.match(/\/\*GUC\*\/[\s\S]*?\/\*GUC_\*\//g) || []; ok("no emoji 🔀 (the app's own rule)", !SRC.includes("🔀")); ok("every index.html piece outside the engine is typeof-guarded (a test or page without the block still runs)", r.filter(x => /hhGuCfg\(\)|hhGuOv\(\)|hdGuMore\(/.test(x)).every(x => /typeof (hhGuCfg|hhGuOv|hdGuMore)==="function"/.test(x))); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exitCode = fail ? 1 : 0;

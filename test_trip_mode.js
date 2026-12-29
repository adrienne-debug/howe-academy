/*
 * 🧳 TRIPMODE — trip planner slice 7, the vacation-mode RULES (DESIGN_trip_planner_2026-11-30 §3.8–3.9; her words 11/30: "vacation mode
 * where they can still do checklists that apply, like brushing their teeth … [chores] would not be counted … a recovery mode"; travel
 * rows: "Yes, still earn").
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on a made-up family (kid_a … kid_d) with a household table
 * (Take over on, the house plan ON), the plan's weeks moved to January 2027 so every missed-chore rule is in force (RT_FALL_FROM 11/22,
 * RT_TAKE_FROM and RT_DAILY_FROM 11/30, RT_ZERO_FROM and HD_MISSED_FROM 12/07). Two 10-day trips, each home on the day before its end
 * with 2 easy days:
 *   "disney" — Sat 2027-01-16 → Mon 01-25 (the real one's shape): home 01-24, easy 01-26 + 01-27, first normal day Thu 01-28. The trip
 *              covers a whole Mon–Fri, so the plan builds no week for it (a "gap" list week, LISTWK).
 *   "tue"    — Tue 2027-01-19 → Thu 01-28: home 01-27, easy 01-29 + 01-30, first normal day Sun 01-31. No gap week: every look-back
 *              (last week's ticks, the house plan's carry) reaches into the trip, so the "school" control run lands every penalty.
 *   Before each trip every kid ticks every row due each day, except: a weekly animal row (kid_b, "Brush the dog") due 2 days before the
 *   trip, left undone for 2 days (late and falling the day before the trip), and a house-plan row (kid_b, "Sweep the porch") handed out
 *   the day before the trip, left undone.
 *   1. pause "trip", NO taps from the trip's first day on, every kid's lists drawn on a kid device morning and evening every day:
 *      not one cdrop_ / czero_ / hdrop_ / camz_ bank line, no fall cut on any row drawn, no "— not done" / zero / amz line in routineLog,
 *      and kid_a's 🔥 streaks are not broken by the trip (see the note at section 1 about a week the plan does not hold).
 *   2. the very same replay with pause "school" DOES produce those penalties (the test bites).
 *   3. an away day: only trav rows show, a tick pays its stars through bankDirect, home-only rows and empty lists are absent; a
 *      trav "only" row is absent on a normal day and never counted late.
 *   4. a weekly row whose turn fell in the trip is not late afterwards; a row late before the trip stops falling and starts clean.
 *   5. the house plan builds nothing for an away day (and carries nothing from before); the laundry line lays no load away.
 *   6. baseline: no trip and no trav — a played fortnight is byte-identical (database + every drawn list) to this tree with TRIPMODE
 *      taken out (test_fixtures/trip_mode_out.js: every change put back).
 *   7. tripDay edges; 8. the break form writes pause, home, easy in its one record write and nothing else; ?dryrun=1 writes nothing.
 *   Plus: the words (J), techLost (F), the 🧳 What travels? sheet's writes (K, house.js TRIPTRAV), and the source shape.
 * No kid or family names.   run: node test_trip_mode.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const TM = require(path.join(__dirname, "test_fixtures", "trip_mode_out.js"));
const BSO = require(path.join(__dirname, "test_fixtures", "plan_break_standdown_out.js")).out;   // ⏸ BREAKSTAND sits on hdOv's TRIPMODE line: taken out first
const INDEX = path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"];
const START = "2027-01-16", HOME = "2027-01-24", END = "2027-01-25", EASY1 = "2027-01-26", EASY2 = "2027-01-27", FIRST = "2027-01-28";   // the disney shape
const DOW = iso => (new Date(iso + "T12:00:00").getDay() + 6) % 7;   // Mon = 0 … Sun = 6, the app's wk: numbers
const SHAPES = {
  disney: { start: START, home: HOME, end: END, first: FIRST },
  tue: { start: "2027-01-19", home: "2027-01-27", end: "2027-01-28", first: "2027-01-31" } };
Object.values(SHAPES).forEach(x => { x.e1 = add(x.end, 1); x.e2 = add(x.end, 2); x.dog = add(x.start, -2); x.eve = add(x.start, -1); });
const BASE_PATH = path.join(os.tmpdir(), "trip_mode_base_" + process.pid + ".html");

// ── the source ──
console.log("the change in the source");
ok("one TRIPMODE block, after BRKTODAY_END", count(SRC, "// 🧳 TRIPMODE_START") === 1 && count(SRC, "// TRIPMODE_END") === 1 && SRC.indexOf("// 🏖 BRKTODAY_END") < SRC.indexOf("// 🧳 TRIPMODE_START"));
ok("every piece of trip_mode_changes.json is in index.html exactly once", TM.CHANGES.every(c => count(BSO(SRC), c[2]) === 1), TM.CHANGES.filter(c => count(BSO(SRC), c[2]) !== 1).map(c => c[0]));
const BASE = TM.idx(require(require("path").join(__dirname, "test_fixtures", "nd_late_out.js")).out(require("./test_fixtures/sitter_screen_out.js").out(require("./test_fixtures/earned_checks_out.js").out(require("./test_fixtures/move_kind_out.js").out(SRC)))));   // KITMVKIND (2026-12-28) asks tripDay: taken out first · EARNCHECK (2026-12-26) asks tripDay: taken out first · SITTERSCREEN (2026-12-25) asks tripList: taken out first · NDLATE (2026-12-15) came later and asks tripLate: taken out first
ok("taken out, nothing of it is left (no trip reader, no trav field, no TRIPMODE mark)", !/\b(tripDay|tripFrom|tripLate|tripRowOff|tripAny|tripAway|tripLineHTML|tripEasyHTML|tripFormHTML|tripFormRead|tripList)\b|TRIPMODE|TRIPTRAV|"trav"|\.trav\b/.test(BASE) && BASE.length < SRC.length);
{ const blk = SRC.slice(SRC.indexOf("// 🧳 TRIPMODE_START"), SRC.indexOf("// TRIPMODE_END"));
  const outside = TM.CHANGES.filter(c => c[0] !== "block anchor").map(c => c[2]).join("\n");
  ok("dates are worked out in one place: no hook outside the block reads a break's start / end / home / easy", !/\.home\b|\.easy\b|v\.start|calNormDate/.test(outside.replace(/_wasCal\.(start|end)|entry\.(start|end)/g, "")));
  ok("only pause \"trip\" makes a trip (tripList filters on it)", /if\(v&&v\.pause==="trip"\)\{ V\.push/.test(blk));
  ok("tripList / tripDay are memoised on the trip records' own words (a changed record is read fresh)", /if\(_tripM\.k===k\) return _tripM\.o;/.test(blk) && /k\+=id\+"\|"\+v\.start\+v\.date\+v\.end\+v\.home\+v\.easy\+v\.name;/.test(blk));
  ok("the block writes nothing (no db, no storage, no timer)", !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval|\.set\(|\.update\(/.test(blk.replace(/\/\/[^\n]*/g, "")));
  ok("every hook outside the block is typeof-guarded (a copy without the block runs as before)", ["tripDay", "tripFrom", "tripLate", "tripRowOff", "tripAny", "tripAway", "tripLineHTML", "tripEasyHTML", "tripFormHTML", "tripFormRead"].every(f => { const uses = outside.split("\n").filter(l => l.indexOf(f + "(") >= 0); return uses.every(l => l.indexOf('typeof ' + f + '==="function"') >= 0 || l.indexOf('typeof ' + f + '===\\"function\\"') >= 0); })); }
ok("the pause label is her words", SRC.indexOf('trip:"🧳 Away on a trip — travel lists only · home chores wait · nothing counts against anyone"') > 0);
ok("trav is a row field (HH_STEP_KEYS and the old lists' KEEP)", /const HH_STEP_KEYS=\[[^\]]*"trav"\]/.test(SRC) && /"since","slot","trav"\];/.test(SRC));
ok("no 🔀 anywhere in index.html", SRC.indexOf("\u{1F500}") < 0);
ok("house.js: TRIPTRAV is one block; its marker sits in TRIPMODE", count(HJS, "// TRIPTRAV_START") === 1 && SRC.indexOf("// ⇢ house.js: TRIPTRAV") > SRC.indexOf("// 🧳 TRIPMODE_START") && SRC.indexOf("// ⇢ house.js: TRIPTRAV") < SRC.indexOf("// TRIPMODE_END"));
fs.writeFileSync(BASE_PATH, BASE);

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
function tree(o) {
  const sh = SHAPES[o.shape || "disney"];
  const fx = JSON.parse(J(FX.db));
  Object.values(fx.curriculum.lessons).forEach(L => Object.values(L).forEach(l => { if (l && l.date) l.date = add(l.date, 56); }));   // Wk 1 = Mon 2027-01-04
  fx.household = HW.household("on");
  const jb = fx.household.jobs;
  jb.an_a_cage = K({ label: "Clean the cage", emoji: "🐹", who: "kid_a", slot: "chores", cad: "wk:2", area: "animals", pts: 10, order: 8 });   // Wednesdays
  jb.an_b_dog = K({ label: "Brush the dog", emoji: "🐕", who: "kid_b", slot: "chores", cad: "wk:" + DOW(sh.dog), area: "animals", pts: 10, order: 3 });   // 2 days before the trip
  jb.c_b_porch = K({ label: "Sweep the porch", emoji: "🧹", who: "kid_b", slot: "chores", cad: "wk:" + DOW(sh.eve), minutes: 5, pts: 10, can: ["kid_b"], order: 4 });   // a plan row, the day before
  if (o.trav !== false) {
    jb.h_a_teeth.trav = true; jb.h_b_vit.trav = true;
    jb.h_a_sun = K({ label: "Sunscreen", emoji: "🧴", who: "kid_a", slot: "morning", cad: "daily", area: "health", pts: 3, order: 9, trav: "only" });
  }
  fx.calendar.coops = {};
  if (o.pause) fx.calendar.vacations = { v1: Object.assign({ name: "Beach Trip", start: sh.start, end: sh.end, pause: o.pause, home: sh.home, easy: 2 }, o.brk || {}) };
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2027, 0, 3, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20270116; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: o.name || "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.index || (o.base ? BASE_PATH : INDEX), globals: Object.assign({ Math: M }, o.globals || {}) });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  const W = { A, db, clock, sched, R: e => A.run(e), html: {} };
  W.at = async (iso, h, m) => { await sched.run(clock.now); const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime();
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); try { A.run("typeof hdTick==='function'&&hdTick()"); } catch (e) { } await sched.run(clock.now + 5000); A.run('haMomOff(); tab="kids"; day=_todayDay;'); };
  // what each kid's device draws: My Lists (Kids' Corner), today's tab
  W.draw = async (tag) => { const out = {}; for (const k of KIDS) out[k] = A.run('(function(){ kcKid="' + k + '"; day=_todayDay; return kcChoresHTML("' + k + '"); })()'); W.html[tag] = out; await sched.run(clock.now + 3000); return out; };
  // a kid ticks every row due (or carried / late) today on their own lists, except `skip` labels
  W.tickAll = async (skip) => { skip = skip || []; A.run('haMomOff(); tab="kids"; day=_todayDay;');
    for (const k of KIDS) {
      const morn = J(A.run('JSON.stringify((function(){ var s=morningStepsFor("' + k + '"); return morningDueIdx("' + k + '",day).filter(function(i){ return !mStepDoneOn("' + k + '",day,i); }).map(function(i){ return [i,s[i].label]; }); })())'));
      for (const [i, lb] of JSON.parse(JSON.parse(morn))) { if (skip.indexOf(lb) >= 0) continue; A.run('toggleMorningStep("' + k + '",' + i + ')'); await sched.run(clock.now + 500); }
      for (const sl of ["afternoon", "chores", "evening"]) {
        const due = JSON.parse(A.run('JSON.stringify((function(){ var s=rtStepsFor("' + sl + '","' + k + '")||[]; return s.map(function(st,i){ return i; }).filter(function(i){ return rtDueOrLate("' + sl + '","' + k + '",day,i,s[i])&&!rtDoneOn("' + sl + '","' + k + '",day,i); }).map(function(i){ return [i,s[i].label]; }); })())'));
        for (const [i, lb] of due) { if (skip.indexOf(lb) >= 0) continue; A.run('toggleRtStep("' + sl + '","' + k + '",' + i + ')'); await sched.run(clock.now + 500); }
      }
    } };
  W.bank = () => { const b = db.get("bank") || {}, o = []; Object.keys(b).forEach(k => Object.keys((b[k] || {}).adjustments || {}).forEach(id => o.push(Object.assign({ kid: k, id }, b[k].adjustments[id])))); return o; };
  W.rlog = (acts) => { const L = db.get("routineLog") || {}, o = []; Object.keys(L).forEach(k => Object.keys(L[k] || {}).forEach(w => Object.keys(L[k][w] || {}).forEach(d => Object.keys(L[k][w][d] || {}).forEach(key => { const r = L[k][w][d][key]; if (r && acts.indexOf(r.act) >= 0) o.push({ kid: k, wk: w, day: d, key, act: r.act, label: r.label, drop: r.drop || r.zero || r.amz || null }); })))); return o; };
  W.streaks = (k) => JSON.parse(A.run('JSON.stringify(["morning","afternoon","chores","evening"].map(function(s){ return lsStreak(s,"' + k + '"); }))'));
  W.streaksSettled = async (k) => { let a = null, b = W.streaks(k); for (let i = 0; i < 8 && J(a) !== J(b); i++) { a = b; await sched.run(clock.now + 3000); b = W.streaks(k); } return b; };   // earlier weeks' ticks are read once, async
  return W;
}
// the replay: ticks every day before the trip (kid_b leaves the dog for 2 days and the porch on the last day), then NO taps; every kid's
// lists drawn each morning and evening through the first normal day
async function replay(o) {
  const sh = SHAPES[o.shape], W = await world(o); W.sh = sh;
  for (const d of days("2027-01-03", sh.first)) {
    await W.at(d, 7, 0); await W.draw(d + " am");
    if (d === sh.e2) { W.lastEasy = await W.streaksSettled("kid_a"); W.lastEasyWhy = JSON.parse(W.R('JSON.stringify(["morning","afternoon","chores","evening"].map(function(s){ return _lsPast(s,"kid_a",activeWk(),DAYS_ALL.indexOf(_todayDay))[1]; }))')); }
    if (d === sh.eve) W.before = { late: JSON.parse(W.R('JSON.stringify((function(){ var s=rtStepsFor("chores","kid_b"); var i=s.findIndex(function(x){ return x.label==="Brush the dog"; }); return [rtLateDays("chores","kid_b",i), rtFallPay(s[i],rtLateDays("chores","kid_b",i),"kid_b")]; })())')) };
    await W.at(d, 20, 30);
    if (d < sh.start) await W.tickAll(d === sh.dog ? ["Brush the dog"] : d === sh.eve ? ["Brush the dog", "Sweep the porch"] : []);
    await W.draw(d + " pm");
    if (d === sh.eve) W.before.a = await W.streaksSettled("kid_a");
  }
  return W;
}
const PEN = /^(cdrop_|czero_|hdrop_|camz_)/;
const STRIKE = '<s style="opacity:.6">';
const postKeys = W => Object.keys(W.html).filter(t => t.slice(0, 10) >= W.sh.end);

(async function () {
  // ── 7. tripDay edges (pure) ──
  console.log("7. tripDay: the one reader");
  { const W = await world({ name: "edges" }); const td = iso => JSON.parse(W.R("JSON.stringify(tripDay(" + J(iso) + "))"));
    const setV = v => W.R("calendarData.vacations=" + J(v) + "; calendarData.holidays={};");
    setV({ v1: { name: "Beach Trip", start: START, end: END, pause: "trip", home: HOME, easy: 2 } });
    ok("the day before: not a trip day", td(add(START, -1)) === null);
    ok("start: away, Day 1 of 9 (start…home)", J(td(START)) === J({ mode: "away", id: "v1", name: "Beach Trip", n: 1, of: 9 }), td(START));
    ok("home on: still away, Day 9 of 9", td(HOME).mode === "away" && td(HOME).n === 9 && td(HOME).of === 9);
    ok("end: home (the day after home … end), 1 of 1", td(END).mode === "home" && td(END).n === 1 && td(END).of === 1);
    ok("the 2 easy days: easy 1 of 2, 2 of 2", td(EASY1).mode === "easy" && td(EASY1).n === 1 && td(EASY2).mode === "easy" && td(EASY2).n === 2 && td(EASY2).of === 2);
    ok("the day after the last easy day: nothing", td(FIRST) === null);
    W.R('calendarData.vacations.v1.home="' + add(START, 2) + '"; calendarData.vacations.v1.easy=0;');
    ok("a record changed in place (as calSave's mirror does) is read fresh: home and easy move at once", td(add(START, 3)).mode === "home" && td(EASY1) === null && td(END).of === 7);
    W.R('calendarData.vacations.v1.home="' + HOME + '"; calendarData.vacations.v1.easy=2;');
    setV({ v1: { name: "New Year", start: "2026-12-28", end: "2027-01-02", pause: "trip", easy: 2 } });
    ok("over the year end: away to the end (home missing = end), easy Jan 3 and 4, nothing Jan 5", td("2026-12-31").mode === "away" && td("2027-01-02").mode === "away" && td("2027-01-02").of === 6 && td("2027-01-03").mode === "easy" && td("2027-01-04").n === 2 && td("2027-01-05") === null);
    setV({ v1: { name: "Short", start: START, end: "2027-01-18", pause: "trip", home: "2027-01-17", easy: 0 } });
    ok("easy 0: no easy day (the day after the end is nothing)", td("2027-01-18").mode === "home" && td("2027-01-19") === null);
    setV({ v1: { name: "Bad", start: START, end: "2027-01-18", pause: "trip", home: "2027-02-01", easy: "9" } });
    ok("home outside start…end → the end; easy past 3 → 3", td("2027-01-18").mode === "away" && td("2027-01-21").mode === "easy" && td("2027-01-22") === null);
    setV({ v1: { name: "School", start: START, end: END, pause: "school" }, v2: { name: "All", start: START, end: END, pause: "all" }, v3: { name: "Chores", start: START, end: END, pause: "chores" } });
    ok("pause school / chores / all: never a trip day", td(START) === null && td(END) === null);
    W.R('calendarData.vacations={}; calendarData.holidays={h:{name:"Long Weekend",start:"' + START + '",end:"2027-01-18",pause:"trip"}};');
    ok("a holiday record with pause trip counts too", td(START).mode === "away" && td("2027-01-19").mode === "easy");
    W.R('calendarData.holidays={h:{name:"One Day",date:"' + START + '",pause:"trip"}};');
    ok("a one-day (date-only) trip: away that day, 2 easy days", td(START).mode === "away" && td(START).of === 1 && td("2027-01-18").mode === "easy" && td("2027-01-19") === null);
    W.R('calendarData.holidays={}; calendarData.vacations={v1:{name:"Beach Trip",start:"' + START + '",end:"' + END + '",pause:"trip",home:"' + HOME + '",easy:2}};');
    ok("tripFrom: \"\" before the trip has begun (today 2027-01-03)", W.R("tripFrom()") === "");
    ok("null / empty date: nothing", W.R("tripDay(null)") === null && W.R('tripDay("")') === null);
    ok("school readers see pause trip as the default: breakPause / activeSlots on a trip day (Mon 01-18) = school, all four lists", (await (async () => { await W.at("2027-01-18", 9, 0); return W.R("breakPause()") === "trip" && J(W.R("activeSlots()")) === J(["morning", "afternoon", "chores", "evening"]) && W.R("schoolOffToday()") === true && W.R("tripFrom()") === FIRST; })()));
  }

  // ── 1 + 2. the replays: each shape, trip and school ──
  const RUN = {};
  for (const shape of ["tue", "disney"]) { RUN[shape] = { trip: await replay({ name: shape + " trip", shape, pause: "trip" }), school: await replay({ name: shape + " school", shape, pause: "school" }) }; }
  const idxOf = (W, k, l) => W.R('rtStepsFor("chores","' + k + '").findIndex(function(x){ return x.label===' + J(l) + '; })');
  for (const shape of ["tue", "disney"]) {
    const TRIP = RUN[shape].trip, SCHOOL = RUN[shape].school, sh = SHAPES[shape];
    console.log("1. " + shape + " (" + sh.start + " → " + sh.end + "): pause trip, no taps from the trip's first day — nothing counts against anyone");
    const pen = TRIP.bank().filter(b => PEN.test(b.id)), miss = TRIP.rlog(["miss", "zero", "amz"]);
    ok("the replay ran to the first normal day (" + sh.first + "), both worlds, lists drawn twice a day", TRIP.R("_amToday()") === sh.first && SCHOOL.R("_amToday()") === sh.first && Object.keys(TRIP.html).length === 2 * days("2027-01-03", sh.first).length);
    ok("before the trip every kid really earned (the ticks paid)", TRIP.bank().filter(b => b.src === "earn" && b.amount > 0 && b.iso < sh.start).length > 50);
    ok("not one cdrop_ / czero_ / hdrop_ / camz_ bank line", pen.length === 0, pen.map(b => b.id + " " + b.amount + " " + b.note));
    ok("no \"— not done\", zero or amz line anywhere in routineLog", miss.length === 0, miss);
    ok("no fall cut on any row drawn on the home day, the easy days and the first normal day (no struck-through stars)", postKeys(TRIP).every(t => KIDS.every(k => TRIP.html[t][k].indexOf(STRIKE) < 0)), postKeys(TRIP).filter(t => KIDS.some(k => TRIP.html[t][k].indexOf(STRIKE) >= 0)));
    ok("…and those lists were really drawn with rows on them", postKeys(TRIP).length === 2 * days(sh.end, sh.first).length && KIDS.slice(0, 3).every(k => TRIP.html[sh.first + " am"][k].indexOf("sl-check-row") >= 0));
    ok("every paying row on the first normal day pays its full stars (rtDailyPay / rtFallPay = its stars)", TRIP.R('(function(){ var bad=[]; ROSTER.forEach(function(k){ ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,k)||[]).forEach(function(st,i){ if(!st||!(st.pts>0)) return; var n=rtLateDays(s,k,i); if(rtDailyPay(s,k,i,st)!==st.pts||rtFallPay(st,n,k)!==st.pts) bad.push(k+" "+st.label); }); }); }); return bad.length; })()') === 0);
    ok("trip days are passed over by the 🔥 walk: _lsOff says \"hid\" on every trip day and \"\" on the days around it", TRIP.R('(function(){ var o=[]; ' + J(days(sh.eve, sh.first)) + '.forEach(function(d){ o.push(_lsOff("chores","kid_a",d)); }); return o.join(","); })()') === ["", ...days(sh.start, sh.e2).map(() => "hid"), ""].join(","));
    const a0 = TRIP.before.a, a1 = await TRIP.streaksSettled("kid_a");
    ok("the day before the trip kid_a had 🔥 streaks: " + J(a0), a0.filter(n => n >= 5).length >= 2, a0);
    // LISTSTREAK on this tree, not changed here (see the report): its walk dates each day of a built week from that week's meta, which
    // leaves a calendar day off out, so it stops at the first break day it meets ("load": no date) — after ANY break the count shown
    // starts after it. What this slice owes: a trip day is never a miss. On the last easy day the walk stops for want of a date, never
    // at a miss; the school run's walk stops at a miss.
    ok("the last easy day: kid_a's 🔥 walk stops at the break for want of a date (\"load\"), never at a miss " + J(TRIP.lastEasyWhy), TRIP.lastEasyWhy.every(w => w !== ""), TRIP.lastEasyWhy);
    ok("…under pause school the same walk stops at a miss (\"\") on the lists that had rows due (Morning, Chores)", SCHOOL.lastEasyWhy[0] === "" && SCHOOL.lastEasyWhy[2] === "", SCHOOL.lastEasyWhy);
    if (shape === "disney") ok("the first normal day: no 🔥 streak was broken by a miss; the walk stops at the week the plan does not hold (lsAtEdge) " + J(a1), ["morning", "afternoon", "chores", "evening"].every((s, i) => a1[i] >= a0[i] || TRIP.R('lsAtEdge("' + s + '","kid_a")') === true), [a0, a1]);
    console.log("2. " + shape + ": the very same replay, pause school — the penalties land (the test bites)");
    const b = SCHOOL.bank(), sm = SCHOOL.rlog(["miss", "zero", "amz"]);
    ok("struck-through (fallen) stars on the lists after the trip", postKeys(SCHOOL).some(t => KIDS.some(k => SCHOOL.html[t][k].indexOf(STRIKE) >= 0)));
    const sa = await SCHOOL.streaksSettled("kid_a");
    ok("kid_a's 🔥 streaks broke (every list back near 0)", sa.every(n => n <= 1), sa);
    if (shape === "tue") {
      ok("drop lines: the dog's turn (due before the trip) and the cage's last turn dropped, −2 each (CAREGRID 2026-12-05: weekly animal rows are on the plan, so the plan's hdrop_)", b.some(x => /^hdrop_.*kid_b/.test(x.id) && x.amount === -2 && /Brush the dog/.test(x.note)) && b.some(x => /^hdrop_.*kid_a/.test(x.id) && x.amount === -2 && /Clean the cage/.test(x.note)), b.filter(x => PEN.test(x.id)).map(x => x.id + " " + x.note));
      ok("czero_ lines: 0 ⭐ dailies missed 2+ days in a row cost 1 ⭐ a morning", b.filter(x => /^czero_/.test(x.id) && x.amount === -1).length >= 4);
      ok("hdrop_ line: the porch turn the plan carried and dropped, −2", b.some(x => /^hdrop_.*kid_b_c_b_porch/.test(x.id) && x.amount === -2), b.filter(x => /^hdrop_/.test(x.id)).map(x => x.id));
      ok("\"— not done\" and zero lines in routineLog", sm.some(m => m.act === "miss") && sm.some(m => m.act === "zero"));
    } else {
      // a whole-week break on this tree (not changed here; see the report): the look-backs that step back to "last week" find no plan
      // week behind the gap week, so the dog's drop and the 0 ⭐ dailies' costs are never filed; the house plan still builds every day
      ok("the house plan, built on every trip day, drops a turn handed out on the trip and takes −2 (hdrop_) with its \"— not done\" line", b.some(x => /^hdrop_.*kid_b_c_b_porch/.test(x.id) && x.amount === -2) && sm.some(m => m.act === "miss" && /Sweep the porch/.test(m.label)), [b.filter(x => PEN.test(x.id)).map(x => x.id), sm]);
    }
    console.log("4. " + shape + ": weekly rows — a turn in the trip is never late; a row late before the trip starts clean");
    const iC = idxOf(TRIP, "kid_a", "Clean the cage"), iD = idxOf(TRIP, "kid_b", "Brush the dog"), fh = TRIP.html[sh.first + " am"];
    ok("the cage (Wednesdays, every one in the trip) is not late on the first normal day, not drawn, never dropped", TRIP.R('rtLateDays("chores","kid_a",' + iC + ',true)') === 0 && fh.kid_a.indexOf("Clean the cage") < 0 && !TRIP.bank().some(x => /Clean the cage/.test(x.note) && x.amount < 0));
    ok("the dog (due " + sh.dog + ", left undone) was late and falling the morning before the trip: late 1, pays 8", J(TRIP.before.late) === J([1, 8]), TRIP.before.late);
    ok("…from the trip's first day it is not late any more: no fall, no drop, no line", !TRIP.bank().some(x => /Brush the dog/.test(x.note) && x.amount < 0) && !TRIP.rlog(["miss"]).some(r => /Brush the dog/.test(r.label)));
    ok("…and on " + sh.first + ", its own day again, it is a fresh turn at full stars", DOW(sh.first) === DOW(sh.dog) && TRIP.R('rtLateDays("chores","kid_b",' + iD + ',true)') === 0 && /Brush the dog[\s\S]{0,300}\+10 ⭐/.test(fh.kid_b) && !/Brush the dog[\s\S]{0,300}<s style/.test(fh.kid_b));
    console.log("5. " + shape + ": the house plan");
    const built = (W, d) => !!(W.db.get("houseDay/" + d + "/built/ok")), any = o => Object.values(o || {});
    ok("houseDay is built every day before the trip (the plan is ON)", days("2027-01-04", sh.eve).every(d => built(TRIP, d)));
    ok("nothing built for an away day (" + sh.start + " … " + sh.home + ")", days(sh.start, sh.home).every(d => !TRIP.db.get("houseDay/" + d)), days(sh.start, sh.home).filter(d => TRIP.db.get("houseDay/" + d)));
    ok("the home day, the easy days and the first normal day build as normal", [sh.end, sh.e1, sh.e2, sh.first].every(d => built(TRIP, d)));
    ok("no day after the trip holds a turn from before the clean start as carried, late or missed (the porch is gone, not dropped; an every-N chore due in the trip is fresh)", days(sh.end, sh.first).every(d => { const r = TRIP.db.get("houseDay/" + d) || {}; return any(r.plan).concat(any(r.over), any(r.wait)).every(x => !x.late && !(x.since < d)) && !Object.keys(r.miss || {}).length; }) && !TRIP.bank().some(x => /^hdrop_/.test(x.id)));
    ok("under a school break the plan was built every trip day" + (shape === "tue" ? " and carried the porch until it dropped" : ""), days(sh.start, sh.home).every(d => built(SCHOOL, d)) && (shape !== "tue" || days(sh.start, sh.first).some(d => (SCHOOL.db.get("houseDay/" + d + "/miss") || {}).c_b_porch)));
  }
  const TRIP = RUN.disney.trip, SCHOOL = RUN.disney.school;

  // techLost on a trip day (set the clock back into the trip in a fresh short world)
  console.log("F. techLost on trip days");
  { const T = await world({ name: "tech trip", pause: "trip" }), Sc = await world({ name: "tech school", pause: "school" });
    const q = 'routineRules.loseTechEnabled=true; routineRules.loseTechHour=10; techLost("kid_a",_todayDay)';
    for (const W of [T, Sc]) await W.at("2027-01-19", 11, 0);
    ok("Tue 01-19, 11 AM, Morning not done: school break → no tech; trip → tech kept", Sc.R(q) === true && T.R(q) === false);
    for (const W of [T, Sc]) await W.at(EASY1, 11, 0);
    ok("an easy day too: tech kept on the trip, lost on the school break (no break any more that day)", T.R(q) === false && Sc.R(q) === true);
    await T.at(FIRST, 11, 0);
    ok("the first normal day: the rule is back", T.R(q) === true);
  }

  // ── 3. an away day ──
  console.log("3. an away day: travel rows only, and they pay");
  { const W = await world({ name: "away taps", pause: "trip" });
    await W.at("2027-01-15", 8, 0); const fri = await W.draw("fri");
    ok("a normal day: the trip-only row is not on the list, not due, not counted", fri.kid_a.indexOf("Sunscreen") < 0 && W.R('(function(){ var s=morningStepsFor("kid_a"), i=s.findIndex(function(x){ return x.label==="Sunscreen"; }); return i>=0&&morningDueIdx("kid_a",day).indexOf(i)<0&&!stepWindowOk(s[i],day); })()') === true);
    await W.at("2027-01-18", 8, 0); const mon = await W.draw("mon");
    const due = JSON.parse(W.R('JSON.stringify((function(){ var o={}; ROSTER.forEach(function(k){ o[k]={}; ["afternoon","chores","evening"].forEach(function(s){ var st=rtStepsFor(s,k)||[]; o[k][s]=st.map(function(x,i){ return i; }).filter(function(i){ return rtDueOrLate(s,k,day,i,st[i]); }).map(function(i){ return st[i].label; }); }); var m=morningStepsFor(k); o[k].morning=morningDueIdx(k,day).map(function(i){ return m[i].label; }); }); return o; })())'));
    ok("kid_a's Morning: teeth (travels) and Sunscreen (trip only), nothing else", J(due.kid_a.morning.slice().sort()) === J(["Brush teeth", "Sunscreen"]), due.kid_a.morning);
    ok("kid_b's Evening: the vitamin (travels), nothing else; every other list of every kid is empty", J(due.kid_b.evening) === J(["Take your vitamin"]) && KIDS.every(k => ["morning", "afternoon", "chores", "evening"].every(s => (k === "kid_a" && s === "morning") || (k === "kid_b" && s === "evening") || due[k][s].length === 0)), due);
    ok("home-only rows are not drawn (feed the fish, make your bed, the dishwasher, the cage)", ["Feed the fish", "Make your bed", "Unload the dishwasher", "Clean the cage", "Scoop the litter"].every(l => mon.kid_a.indexOf(l) < 0) && mon.kid_a.indexOf("Sunscreen") > 0 && mon.kid_a.indexOf("Brush teeth") > 0);
    ok("an empty list is not shown away (kid_c and kid_d draw no list row; kid_a draws only Morning)", count(mon.kid_c, "sl-check-row") === 0 && count(mon.kid_d, "sl-check-row") === 0 && count(mon.kid_a, "sl-check-row") === 1 && mon.kid_a.indexOf("Nothing due today") < 0);
    ok("the kid's lists open with nothing about easy days (an away day)", mon.kid_a.indexOf("Easy day") < 0);
    const m0 = W.db.log.length, b0 = W.bank().length;
    const iSun = W.R('morningStepsFor("kid_a").findIndex(function(x){ return x.label==="Sunscreen"; })');
    W.R('haMomOff(); day=_todayDay; toggleMorningStep("kid_a",' + iSun + ')'); await W.sched.run(W.clock.now + 3000);
    const nb = W.bank().slice(b0);
    ok("a tick on the trip-only row pays its 3 ⭐ through bankDirect (one earn line, its label)", nb.length === 1 && nb[0].amount === 3 && nb[0].src === "earn" && /Sunscreen/.test(nb[0].note), nb);
    ok("…written as the app always writes a tick (the sl key, the bank line, the Click-off Log line)", W.db.log.slice(m0).some(l => /^bank\/kid_a\/adjustments\//.test(l.path)) && W.db.log.slice(m0).some(l => /sl/.test(l.path) || (l.keys || []).some(k => /_mstep/.test(k))));
    const iT = W.R('morningStepsFor("kid_a").findIndex(function(x){ return x.label==="Brush teeth"; })');
    W.R('toggleMorningStep("kid_a",' + iT + ')'); await W.sched.run(W.clock.now + 3000);
    ok("both away rows ticked: kid_a's Morning is complete", W.R('morningComplete("kid_a",day)') === true);
    await W.at(FIRST, 8, 0); const thu = await W.draw("thu");
    ok("back to normal: the trip-only row is gone from the list and never counted late or missed", thu.kid_a.indexOf("Sunscreen") < 0 && W.R('(function(){ var s=morningStepsFor("kid_a"), i=s.findIndex(function(x){ return x.label==="Sunscreen"; }); return rtDailyMissed("morning","kid_a",i,s[i])+rtDailyMissed("morning","kid_a",i,s[i],1); })()') === 0 && W.rlog(["miss", "zero"]).every(r => !/Sunscreen/.test(r.label)));
    ok("the 🔥 walk never counts the trip-only row on a day at home (_lsDue)", W.R('(function(){ var s=morningStepsFor("kid_a"), i=s.findIndex(function(x){ return x.label==="Sunscreen"; }); return _lsDue(s[i],"thursday","' + FIRST + '",0)===false&&_lsDue(s[i],"monday","2027-01-18",0)===true; })()') === true);
  }

  // ── 5. house plan and laundry ──
  console.log("5. the laundry line while away");
  {
    const L = await world({ name: "laundry", pause: "trip", brk: { laundry: "on" } });
    await L.at("2027-01-14", 9, 0);
    const lay = JSON.parse(L.R('JSON.stringify(llProject("2027-01-14",15).map(function(x){ return (x&&x.loads||[]).length; }))'));
    const br = d => JSON.parse(L.R("JSON.stringify(llBreakOn(" + J(d) + "))"));
    ok("the break says 🧺 keeps going, yet every away day pauses the line: llBreakOn run:false 01-16 … 01-24", days(START, HOME).every(d => br(d) && br(d).run === false) && br(END).run === true && br(EASY1) === null, [br(START), br(END), br(EASY1)]);
    ok("the line lays no load on an away day (llProject), and lays loads on days at home", lay.slice(2, 11).every(n => n === 0) && lay.slice(0, 2).concat(lay.slice(11)).some(n => n > 0), lay);
    ok("a trip break with no 🧺 pick runs the line on its home days (breakLaundryOn)", L.R('breakLaundryOn({pause:"trip"})') === true && L.R('breakLaundryOn({pause:"trip",laundry:"off"})') === false && L.R('breakLaundryOn({pause:"chores"})') === false && L.R('breakLaundryOn({})') === true);
  }

  // ── J. the words ──
  console.log("J. the words");
  { const W = await world({ name: "words", pause: "trip" });
    await W.at("2027-01-18", 10, 0);
    const kc = W.R('haMomOff(); tab="kids"; kcKid="kid_a"; kcSchoolHTML("kid_a")'), line = W.R("brkTodayLineHTML()");
    ok("an away day: \"🧳 Day 3 of 9 — Beach Trip\" on the kid's school page and Mom's / Dad's break line", kc.indexOf(">🧳 Day 3 of 9 — Beach Trip</div>") > 0 && line.indexOf(">🧳 Day 3 of 9 — Beach Trip</div>") > 0 && kc.indexOf("No school today") < 0);
    ok("Mom's ▸ Today and Dad's ▸ All draw the same line (brkTodayAgendaHTML)", W.R('brkTodayAgendaHTML("mom",_todayDay)').indexOf("🧳 Day 3 of 9 — Beach Trip") >= 0 && W.R('brkTodayAgendaHTML("all",_todayDay,{key:"dad",label:"Dad",color:"#000",items:[]})').indexOf("🧳 Day 3 of 9 — Beach Trip") >= 0);
    await W.at(END, 10, 0);
    ok("the home day: \"Home again — no school today 🎉\"", W.R("brkTodayLineHTML()").indexOf(">Home again — no school today 🎉</div>") > 0 && W.R('kcSchoolHTML("kid_a")').indexOf("Home again — no school today 🎉") > 0);
    await W.at(EASY1, 10, 0); const e = W.R('kcChoresHTML("kid_a")');
    ok("an easy day: My Lists opens with \"Easy day — nothing counts against you today\"; no trip line", e.indexOf(">Easy day — nothing counts against you today</div>") > 0 && W.R("tripLineHTML()") === "");
    W.R('calendarData.vacations.v1.name="Fun <b>Trip</b>";'); await W.at("2027-01-18", 10, 0);
    ok("a name with markup is escaped", W.R("brkTodayLineHTML()").indexOf("Fun &lt;b&gt;Trip&lt;/b&gt;") > 0);
  }

  // ── 6. baseline: no trip, no trav — this tree minus TRIPMODE ──
  console.log("6. no trip, no trav: identical to this tree with TRIPMODE taken out");
  { fs.writeFileSync(BASE_PATH + ".now.html", require("./test_fixtures/weekend_chores_out.js").out(SRC)); process.on("exit", () => fs.rmSync(BASE_PATH + ".now.html", { force: true }));   // WKNDCAD (2026-12-26, a 🔥 streak kept over a weekend) is out of BASE with NDLATE: taken out here too
    const run = async (base) => { const W = await world({ name: base ? "base" : "now", base, trav: false, index: base ? "" : BASE_PATH + ".now.html" });
      for (const d of days("2027-01-03", "2027-01-17")) { await W.at(d, 7, 0); await W.draw(d + " am"); await W.at(d, 20, 30);
        const skip = ({ "2027-01-05": ["Brush teeth", "Feed the fish"], "2027-01-06": ["Brush teeth", "Feed the fish", "Clean the cage"], "2027-01-07": ["Brush the dog"], "2027-01-12": ["Scoop the litter", "Take your vitamin"], "2027-01-13": ["Scoop the litter", "Take your vitamin", "Unload the dishwasher"] })[d] || [];
        if (d !== "2027-01-09" && d !== "2027-01-14") await W.tickAll(skip); await W.draw(d + " pm"); }
      return W; };
    const N = await run(false), B = await run(true);
    const strip = t => JSON.parse(J(t));
    ok("the same database, byte for byte (bank, ticks, routineLog, houseDay, everything)", J(strip(N.db.tree.root)) === J(strip(B.db.tree.root)));
    const diff = Object.keys(N.html).filter(t => KIDS.some(k => N.html[t][k] !== B.html[t][k]));
    ok("every kid's drawn lists, morning and evening of 15 days: identical", diff.length === 0, diff.slice(0, 3));
    ok("…and the fortnight had the penalties to compare (drops, zero costs, falls, misses)", N.bank().some(b => PEN.test(b.id)) && N.rlog(["miss", "zero"]).length > 0 && Object.keys(N.html).some(t => KIDS.some(k => N.html[t][k].indexOf(STRIKE) >= 0)), [N.bank().filter(b => PEN.test(b.id)).length, N.rlog(["miss", "zero"]).length]);
    ok("the same write log (paths and order)", J(N.db.log.map(l => l.op + " " + l.path + " " + (l.keys || []).join(","))) === J(B.db.log.map(l => l.op + " " + l.path + " " + (l.keys || []).join(","))));
  }

  // ── 8. the break form ──
  console.log("8. the break form: one record write");
  { const W = await world({ name: "form" });
    await W.at("2027-01-05", 9, 0); W.R("haMomOn()");
    const fill = (o) => W.R('(function(o){ for(var k in o){ document.getElementById(k).value=o[k]; } })(' + J(o) + ')');
    W.R('calEditId=null; calAddMode="vacation";');
    const form = W.R('calRenderAddForm("vacation")');
    ok("the form offers the trip pick in her words, and a hidden Home on / Easy days after row with 🧳 What travels?", form.indexOf('<option value="trip">🧳 Away on a trip — travel lists only · home chores wait · nothing counts against anyone</option>') > 0 && /id="cal-trip" style="display:none"><label>Home on<\/label><input type="date" id="cal-add-home"[^>]*><label>Easy days after<\/label><select id="cal-add-easy"><option>0<\/option><option>1<\/option><option selected>2<\/option><option>3<\/option><\/select><button type="button" onclick="tripTravGo\(\)">/.test(form) && form.indexOf("🧳 What travels?") > 0);
    // a trip on this week's board goes through the re-lay door like every new break that touches the board (school cards leave its days)
    ok("a NEW break on this week's board still goes through the re-lay door, as every new break does", W.R('(function(){ var c=0, k=_rlwAfterCalendar; _rlwAfterCalendar=function(){ c++; return false; }; try{ calEditId=null; ' + "(function(o){ for(var k2 in o){ document.getElementById(k2).value=o[k2]; } })(" + J({ "cal-add-name": "Board Trip", "cal-add-start": "2027-01-06", "cal-add-end": "2027-01-08", "cal-add-pause": "trip", "cal-add-laundry": "", "cal-add-home": "", "cal-add-easy": "2" }) + "); calSave(\"vacation\"); } finally{ _rlwAfterCalendar=k; } return c; })()") === 1);
    W.R("calendarData.vacations={};"); await W.sched.run(W.clock.now + 2000);
    const before = J(W.db.get("calendar/vacations") || {});
    fill({ "cal-add-name": "Beach Trip", "cal-add-start": "2027-02-15", "cal-add-end": "2027-02-19", "cal-add-pause": "trip", "cal-add-laundry": "", "cal-add-home": "2027-02-18", "cal-add-easy": "1" });
    let m = W.db.log.length; W.R('calEditId=null; calSave("vacation")'); await W.sched.run(W.clock.now + 5000);
    let wr = W.db.log.slice(m), vs = W.db.get("calendar/vacations") || {}, id = Object.keys(vs).find(k => /^beach_trip/.test(k)), v = vs[id];
    ok("a new trip break: ONE write, the record itself (a set of calendar/vacations/<id>), nothing else", wr.length === 1 && wr[0].op === "set" && wr[0].path === "calendar/vacations/" + id, wr.map(l => l.op + " " + l.path));
    ok("…carrying pause, home and easy (and laundry as picked)", v && v.pause === "trip" && v.home === "2027-02-18" && v.easy === 1 && v.start === "2027-02-15" && v.end === "2027-02-19" && !("laundry" in v), v);
    W.R('calEditId=' + J(id) + '; calAddMode="vacation";');
    const f2 = W.R('calRenderAddForm("vacation")');
    ok("editing it: the trip row shows with its saved values", f2.indexOf('id="cal-trip"><label>') > 0 && f2.indexOf('value="2027-02-18"') > 0 && f2.indexOf("<option selected>1</option>") > 0);
    fill({ "cal-add-name": "Beach Trip", "cal-add-start": "2027-02-15", "cal-add-end": "2027-02-19", "cal-add-pause": "trip", "cal-add-laundry": "", "cal-add-home": "", "cal-add-easy": "3" });
    m = W.db.log.length; W.R('calSave("vacation")'); await W.sched.run(W.clock.now + 5000); wr = W.db.log.slice(m); v = W.db.get("calendar/vacations/" + id);
    ok("changing only Easy days and Home on: one write, no re-lay of the board (_rlwAfterCalendar not reached)", wr.length === 1 && wr[0].path === "calendar/vacations/" + id && v.easy === 3 && v.home === "2027-02-19", wr.map(l => l.op + " " + l.path));
    fill({ "cal-add-home": "2027-02-01", "cal-add-easy": "x" }); m = W.db.log.length; W.R('calEditId=' + J(id) + '; calSave("vacation")'); await W.sched.run(W.clock.now + 5000);
    v = W.db.get("calendar/vacations/" + id);
    ok("a Home on outside start…end is saved as the end; a bad Easy days as 2", v.home === "2027-02-19" && v.easy === 2);
    fill({ "cal-add-pause": "school" }); W.R('calEditId=' + J(id) + ';'); m = W.db.log.length; W.R('calSave("vacation")'); await W.sched.run(W.clock.now + 5000); v = W.db.get("calendar/vacations/" + id);
    ok("another pick saves no home / easy (the record as it always was)", v.pause === "school" && v.home === undefined && v.easy === undefined);
    W.R('calendarData.vacations[' + J(id) + '].start="2027-01-06"; calendarData.vacations[' + J(id) + '].end="2027-01-08";'); fill({ "cal-add-start": "2027-01-06", "cal-add-end": "2027-01-08" });
    ok("changing only the trip fields of a break ON the board: no re-lay (no school card moves)", W.R('(function(){ var c=0, k=_rlwAfterCalendar; _rlwAfterCalendar=function(){ c++; return false; }; try{ calEditId=' + J(id) + '; var p=document.getElementById("cal-add-pause"); p.value="trip"; document.getElementById("cal-add-easy").value="0"; calSave("vacation"); calEditId=' + J(id) + '; p.value="school"; calSave("vacation"); calEditId=' + J(id) + '; p.value="trip"; calSave("vacation"); } finally{ _rlwAfterCalendar=k; } return c; })()') === 0);
    ok("an edit between the old picks with the same dates (school → chores) still goes through the re-lay door as before (the guard is for trip edits only)", W.R('(function(){ var c=0, k=_rlwAfterCalendar; _rlwAfterCalendar=function(){ c++; return false; }; try{ calEditId=' + J(id) + '; document.getElementById("cal-add-pause").value="school"; calSave("vacation"); var c0=c; calEditId=' + J(id) + '; document.getElementById("cal-add-pause").value="chores"; calSave("vacation"); return c0+"|"+c; } finally{ _rlwAfterCalendar=k; } })()') === "0|1");
    ok("…and a trip edit with new dates too", W.R('(function(){ var c=0, k=_rlwAfterCalendar; _rlwAfterCalendar=function(){ c++; return false; }; try{ calEditId=' + J(id) + '; document.getElementById("cal-add-pause").value="chores"; calSave("vacation"); calEditId=' + J(id) + '; document.getElementById("cal-add-pause").value="trip"; document.getElementById("cal-add-end").value="2027-01-09"; calSave("vacation"); } finally{ _rlwAfterCalendar=k; } return c; })()') === 2);
    ok("the pause pick shows / hides the trip row and moves 🧺 Laundry to Keeps going for a trip", W.R('(function(){ var p=document.getElementById("cal-add-pause"), r=document.getElementById("cal-trip"), l=document.getElementById("cal-add-laundry"); l.dataset.touched=""; p.value="trip"; calLaundryFollow(); var a=r.style.display+"|"+l.value; p.value="all"; calLaundryFollow(); return a+"|"+r.style.display+"|"+l.value; })()') === "|on|none|off");
    const D = await world({ name: "dryrun", globals: { location: { search: "?dryrun=1", hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/?dryrun=1", origin: "https://demo.local", hash: "", reload() { }, assign() { }, replace() { } } } });
    await D.at("2027-01-05", 9, 0); D.R("haMomOn()");
    ok("?dryrun=1 is on in that device", D.R("_dryRun()") === true);
    D.R('(function(o){ for(var k in o){ document.getElementById(k).value=o[k]; } })(' + J({ "cal-add-name": "Dry Trip", "cal-add-start": "2027-01-06", "cal-add-end": "2027-01-08", "cal-add-pause": "trip", "cal-add-laundry": "", "cal-add-home": "2027-01-07", "cal-add-easy": "1" }) + '); calEditId=null;');
    m = D.db.log.length; D.R('calSave("vacation")'); await D.sched.run(D.clock.now + 5000);
    ok("?dryrun=1: saving a trip break writes nothing", D.db.log.slice(m).length === 0 && !Object.keys(D.db.get("calendar/vacations") || {}).length, D.db.log.slice(m).map(l => l.op + " " + l.path));
  }

  // ── K. 🧳 What travels? (house.js TRIPTRAV) ──
  console.log("K. 🧳 What travels?: one row per tap, targeted");
  { const blk = HJS.slice(HJS.indexOf("// TRIPTRAV_START"), HJS.indexOf("// TRIPTRAV_END") + "// TRIPTRAV_END".length);
    // a browser has no Household add form on screen while the break form is open: getElementById("hh-add-…") is null there
    const noAddForm = 'var _g=document.getElementById; document.getElementById=function(id){ return /^hh-add-/.test(id)?null:_g.call(document,id); };';
    const W = await world({ name: "trav", trav: false }); W.R(blk); W.R(noAddForm); await W.at("2027-01-05", 9, 0); W.R("haMomOn()");
    W.R('tripTravOpen("kid_a")'); const sheet = () => W.R('document.getElementById("trip-trav-ov").innerHTML');
    const h = sheet();
    ok("the sheet lists kid_a's rows by list, three switches each; health rows show a dashed \"guess\" on Travels, others on Home only", h.indexOf("🧳 What travels?") > 0 && h.indexOf("Brush teeth") > 0 && h.indexOf("Feed the fish") > 0 && /Brush teeth[\s\S]*?Travels · guess/.test(h) && /Feed the fish[\s\S]*?Home only · guess/.test(h) && count(h, ">Trip only<") >= 3);
    ok("the guess is shown, never saved: opening the sheet wrote nothing and no row has trav", W.db.log.filter(l => /trav/.test(l.path)).length === 0 && !Object.values(W.db.get("household/jobs")).some(j => "trav" in j));
    let m = W.db.log.length; W.R('tripTravSet("an_a_fish","both")'); await W.sched.run(W.clock.now + 2000);
    ok("a tap = one targeted write: household/jobs/an_a_fish/trav = true", J(W.db.log.slice(m).map(l => [l.op, l.path])) === J([["set", "household/jobs/an_a_fish/trav"]]) && W.db.get("household/jobs/an_a_fish/trav") === true);
    m = W.db.log.length; W.R('tripTravSet("an_a_fish","home")'); await W.sched.run(W.clock.now + 2000);
    ok("Home only removes it (missing = home only), one write", W.db.log.slice(m).length === 1 && W.db.get("household/jobs/an_a_fish/trav") === null);
    m = W.db.log.length; W.R('tripTravSet("c_a_morn","only")'); await W.sched.run(W.clock.now + 2000);
    ok("Trip only: \"only\"", W.db.log.slice(m).length === 1 && W.db.get("household/jobs/c_a_morn/trav") === "only");
    m = W.db.log.length; const n = W.R("tripTravKeep()"); await W.sched.run(W.clock.now + 2000);
    ok("Keep the guesses: one update of only the guessed-travels rows' trav paths (kid_a's teeth)", n === 1 && W.db.log.slice(m).length === 1 && W.db.log.slice(m)[0].op === "update" && J(W.db.log.slice(m)[0].keys) === J(["household/jobs/h_a_teeth/trav"]) && W.db.get("household/jobs/h_a_teeth/trav") === true);
    ok("bad input writes nothing", (() => { const m2 = W.db.log.length; W.R('tripTravSet("nope","both"); tripTravSet("m_tea","only"); tripTravSet("an_a_fish","maybe")'); return W.db.log.length === m2; })());
    m = W.db.log.length; const nid = W.R('tripTravAdd("Fill my water bottle","morning")'); await W.sched.run(W.clock.now + 2000);
    const nj = W.db.get("household/jobs/" + nid) || {};
    ok("＋ Trip-only row: the one add path (hhAddSave), one new record, trav \"only\", kid_a's Morning, a daily", !!nid && J(W.db.log.slice(m).map(l => [l.op, l.path])) === J([["set", "household/jobs/" + nid]]) && nj.trav === "only" && nj.who === "kid_a" && nj.slot === "morning" && nj.cad === "daily", nj);
    ok("…and the add form is left as it was (no trav rides on the next add)", W.R('hhAdd.trav===undefined&&hhAdd.label===""'));
    W.R('hhAdd.label="Plain chore"; hhAdd.who="kid_a"; hhAdd.slot="chores";'); const pid = W.R("hhAddSave()"); await W.sched.run(W.clock.now + 2000);
    ok("a normal add after it carries no trav", !!pid && !("trav" in (W.db.get("household/jobs/" + pid) || {})));
    // Mom and Dad on the sheet (slice 7b, her answer 2026-11-30): their own table rows, Travels / Home only, the same unsaved guess
    W.R('tripTravOpen("mom")'); const hm = sheet();
    ok("Mom and Dad are on the sheet beside the kids (the adults' names helper)", />Mom<\/button>/.test(hm) && />Dad<\/button>/.test(hm) && hm.indexOf("Kid A") > 0);
    ok("Mom's page: her rows — Morning tea (health) guessed Travels, Wipe the fridge guessed Home only; no Trip only, no add row", /Morning tea[\s\S]*?Travels · guess/.test(hm) && /Wipe the fridge[\s\S]*?Home only · guess/.test(hm) && hm.indexOf(">Trip only<") < 0 && hm.indexOf("trip-trav-new") < 0 && hm.indexOf("Trash to the curb") < 0);
    ok("…opening it saved nothing (no adult row has trav)", !["m_tea", "m_fridge", "d_trash"].some(id => "trav" in (W.db.get("household/jobs/" + id) || {})));
    m = W.db.log.length; W.R('tripTravSet("m_fridge","both")'); await W.sched.run(W.clock.now + 2000);
    ok("a tap on Mom's row: one write household/jobs/m_fridge/trav = true", J(W.db.log.slice(m).map(l => [l.op, l.path])) === J([["set", "household/jobs/m_fridge/trav"]]) && W.db.get("household/jobs/m_fridge/trav") === true);
    m = W.db.log.length; W.R('tripTravSet("m_fridge","only")'); W.R('tripTravAdd("Pack the cooler","morning")');
    ok("…Trip only and ＋ Trip-only row are refused for a grown-up (their own list never reads trav)", W.db.log.length === m && W.db.get("household/jobs/m_fridge/trav") === true);
    m = W.db.log.length; const nm = W.R("tripTravKeep()"); await W.sched.run(W.clock.now + 2000);
    ok("Keep the guesses on Mom's page: one update, Morning tea only", nm === 1 && W.db.log.slice(m).length === 1 && J(W.db.log.slice(m)[0].keys) === J(["household/jobs/m_tea/trav"]));
    W.R('tripTravOpen("dad")'); ok("Dad's page: his row (Trash to the curb)", /Trash to the curb/.test(sheet()) && !/Morning tea/.test(sheet()));
    W.R('tripTravOpen("kid_a")');
    W.R("haMomOff()"); m = W.db.log.length; W.R('tripTravSet("an_a_fish","both"); tripTravKeep(); tripTravAdd("X","morning")');
    ok("not Mom: nothing is written", W.db.log.length === m);
    const Dv = await world({ name: "trav dry", trav: false, globals: { location: { search: "?dryrun=1", hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/?dryrun=1", origin: "https://demo.local", hash: "", reload() { }, assign() { }, replace() { } } } });
    Dv.R(blk); Dv.R(noAddForm); await Dv.at("2027-01-05", 9, 0); Dv.R('haMomOn(); tripTravOpen("kid_a");'); m = Dv.db.log.length;
    Dv.R('tripTravSet("an_a_fish","both"); tripTravKeep(); tripTravAdd("Y","morning")'); await Dv.sched.run(Dv.clock.now + 2000);
    ok("?dryrun=1: the sheet writes nothing", Dv.db.log.length === m);
    // the rule reads what the sheet wrote: kid_a's fish travels now
    W.R('haMomOn(); tripTravSet("an_a_fish","both"); calendarData.vacations={v1:{name:"T",start:"2027-01-06",end:"2027-01-08",pause:"trip"}};'); await W.at("2027-01-06", 9, 0);
    ok("what the sheet saved is what the lists read away (fish travels, Make your bed is trip-only, teeth kept)", J(W.R('JSON.stringify((function(){ var m=morningStepsFor("kid_a"); return morningDueIdx("kid_a",day).map(function(i){ return m[i].label; }).sort(); })())')) === J(J(["Brush teeth", "Feed the fish", "Fill my water bottle", "Make your bed"])));
  }

  // ── the 📒 Ledger's 0 ⭐-daily note: starTakeAt can now answer "away" (before a trip's clean start) ──
  console.log("F. the Ledger's words for a 0 ⭐ daily that took nothing");
  { const W = await world({ name: "ledger" }), a = HJS.indexOf("function lgZeroRow("), src = HJS.slice(a, HJS.indexOf("\nfunction ", a + 10));
    const note = why => W.R(src + '\n; lgZeroOf=function(){ return {z:{n:0,why:' + J(why) + ',run:3}}; }; (function(){ var r={note:""}; lgZeroRow(r,"morning","kid_a",{wk:"week1",dn:"monday",k:0},0,{}); return r.note; })()');
    ok("why \"away\" (a trip): \"nothing taken (a day off)\", the words the other ledger notes use — never \"Take stars away was off\"", note("away") === "not done 3 days in a row · nothing taken (a day off)", note("away"));
    ok("…\"pause\" and \"off\" read as before", note("pause") === "not done 3 days in a row · nothing taken (⏸ paused)" && note("off") === "not done 3 days in a row · nothing taken (Take stars away was off)");
    ok("taken out (trip_mode_out.js), the line is main's again", TM.hjs(HJS).indexOf('(z.why==="pause"?"⏸ paused":"Take stars away was off")') > 0 && TM.hjs(HJS).indexOf("TRIPTRAV") < 0); }

  try { fs.unlinkSync(BASE_PATH); } catch (e) { }
  console.log("\n" + pass + " passed, " + fail + " failed");
  if (fail) process.exit(1);
})().catch(e => { try { fs.unlinkSync(BASE_PATH); } catch (x) { } console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

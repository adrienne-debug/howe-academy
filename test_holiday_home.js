/*
 * 🎄 HOLHOME — a holiday at home (Adrienne 2026-12-02: "is this a holiday vacation at home? … the kids are still going to be at home and
 * would need to do their chores, or maybe things in a condensed list of that"; another family's mom 2026-12-03: "A short holiday list I
 * pick once and reuse" · "Kids can earn, but nothing is taken away"; her "Yes, both" 2026-12-03).
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on the made-up family of test_trip_mode.js (kid_a … kid_d, a
 * household table with Take over on, the house plan ON, the plan's weeks moved to January 2027 so every missed-chore rule is in force).
 * THE CONTROL is THIS tree with the feature taken out: every [where, as before, as now] of test_fixtures/holiday_home_changes.json put
 * back (each "as now" found exactly once), house.js without its HOLLIST block; it is asserted to lack the feature. No origin/main is read.
 * Two break shapes, both a vacation record:
 *   "tue"  — Tue 2027-01-19 → Wed 01-27, first normal day Thu 01-28. No gap week: every look-back reaches into the break, so a break
 *            with no new pick lands every penalty (cdrop_, czero_, hdrop_, "— not done", fallen stars, a broken 🔥).
 *   "week" — Sat 2027-01-16 → Mon 01-25, first normal day Tue 01-26: a full break week (the plan builds no week for it).
 *   Before the break every kid ticks every row due each day, except a weekly animal row (kid_b, "Brush the dog") due 2 days before,
 *   left undone, and a house-plan row (kid_b, "Sweep the porch") handed out the day before, left undone. From the break's first day:
 *   NO taps; every kid's lists drawn morning and evening through the first normal day.
 *   A. the source, the control.   B. holDay / holFrom edges.   C. the break form: what it shows, what it saves, Mom only, ?dryrun=1.
 *   D. the 🎄 Holiday list sheet (house.js HOLLIST): one targeted leaf per tap.
 *   E. "nothing is taken away" (stars:"earn"): the replay costs nothing; the same replay without the pick costs exactly what the
 *      control costs (database and every drawn list byte-identical), under each automatic rule; 🌅 cost, tech, 🔥.
 *   F. the short list: rows on / off it, no rows picked, a tick pays, the house plan, a row off the list is never late; with
 *      "Same as a normal day" only rows ON the list can cost.   G. a single break day.   H. a family with the star rules off.
 *   I. a trip and the old chores / all breaks: identical to the control.   J. the break day's school side and the unit's day.
 *   K. the house plan on a short-list day goes through BREAKSTAND's own doors (the hub's review 2026-12-03): a plan stored before the
 *      break was saved keeps no kid's house row off the list; the plan's empty day hides the grown-ups' rows too; carried turns and
 *      every-N chores across a short-list break land exactly as across a "chores" break.
 * No kid or family names.   run: node test_holiday_home.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const CH = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "holiday_home_changes.json"), "utf8")).changes;
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], LISTS = ["morning", "afternoon", "chores", "evening"];
const DOW = iso => (new Date(iso + "T12:00:00").getDay() + 6) % 7;   // Mon = 0 … Sun = 6, the app's wk: numbers
const SHAPES = { tue: { start: "2027-01-19", end: "2027-01-27" }, week: { start: "2027-01-16", end: "2027-01-25" } };
Object.values(SHAPES).forEach(x => { x.first = add(x.end, 1); x.dog = add(x.start, -2); x.eve = add(x.start, -1); });
const CONTROL_PATH = path.join(os.tmpdir(), "holiday_home_control_" + process.pid + ".html");
const SHORT = ["h_a_teeth", "an_a_fish", "an_a_cat", "c_a_dishes", "h_b_vit"];   // the made-up holiday list
const SHORT_LABELS = ["Brush teeth", "Feed the fish", "Scoop the litter", "Unload the dishwasher", "Take your vitamin"];

// ── A. the source and the control ──
console.log("A. the change in the source; the control is this tree with it taken out");
ok("one HOLHOME block, right after the BREAKSTAND block (which follows the trip block)", count(SRC, "// 🎄 HOLHOME_START") === 1 && count(SRC, "// HOLHOME_END\n") === 1 && SRC.indexOf("// BREAKSTAND_END\n// 🎄 HOLHOME_START") > 0);
ok("every change of holiday_home_changes.json is in index.html exactly once", CH.length === 11 && CH.every(c => count(SRC, c[2]) === 1), CH.filter(c => count(SRC, c[2]) !== 1).map(c => c[0]));
function strip(src) { for (let i = CH.length - 1; i >= 0; i--) { const [w, before, now] = CH[i]; if (count(src, now) !== 1) throw new Error("change " + w + " not found once"); src = src.split(now).join(before); } return src; }
const CONTROL = strip(SRC);
const HAS = /HOLHOME|HOLLIST|\bhol(?!Lines\b)[A-Z]\w*\b|_holM|"hol"|\.hol\b|cal-add-where|cal-add-lists|cal-add-stars|holiday list/;
const noHT = s => require("./test_fixtures/one_setup_out.js").out(s)/* 🧭 ONLYMED (2026-12-28) sits in the one set-up's block and widens these doors */.replace(/\/\/ 🎄 HOLTODAY_START[\s\S]*?\/\/ HOLTODAY_END\n/, "").replace(/\/\/ EARNCHECK_START[\s\S]*?\/\/ EARNCHECK_END\n/, "")/* 🌅 EARNCHECK (2026-12-26) asks holDay, typeof-guarded: the same way */.replace(/\/\/ FSDAY_START[\s\S]*?\/\/ FSDAY_END\n/, "")/* FSDAY (2026-12-28) asks holShortOn, typeof-guarded: the same way */;   // 🎄 HOLTODAY (2026-12-04) builds on these picks; its own block is left out of this one question (test_holiday_today.js)
ok("the control lacks the feature: no HOLHOME mark, no hol… name, no row field, no new form pick — and this tree has them", !HAS.test(noHT(CONTROL)) && HAS.test(SRC) && CONTROL.length < SRC.length, (HAS.exec(CONTROL) || [])[0]);
ok("the control differs from this tree by those eleven pieces only (put back, it is this tree again)", CH.reduce((s, c) => { if (count(s, c[1]) < 1) throw new Error("before of " + c[0] + " missing"); return s; }, CONTROL).length === CONTROL.length && SRC.length - CONTROL.length === CH.reduce((n, c) => n + c[2].length - c[1].length, 0));
const BLK = SRC.slice(SRC.indexOf("// 🎄 HOLHOME_START"), SRC.indexOf("// HOLHOME_END\n"));
{ const code = BLK.replace(/\/\/[^\n]*/g, ""), outside = CH.filter(c => c[0] !== "block").map(c => c[2].replace(c[1], "") || c[2]).join("\n");
  ok("the block writes nothing (no db, no storage, no timer): the form's picks ride calSave's own write", !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval|\.set\(|\.update\(|\.remove\(/.test(code));
  ok("every hook outside the block is typeof-guarded (a copy without the block runs as before)", ["holDay", "holOffCycle", "holShortOn", "holFormHTML", "holFormRead", "holCardHTML"].every(f => { const uses = CH.filter(c => c[0] !== "block").map(c => c[2]).join("\n").split("\n").filter(l => l.indexOf(f + "(") >= 0); return uses.length >= 1 && uses.every(l => l.indexOf('typeof ' + f + '==="function"') >= 0); }));
  ok("the trip's own doors are widened once each, keeping the trip's answer first", ["tripFrom=function(){ const a=F(), b=holFrom(); return a>b?a:b; };", "tripRowOff=function(st,iso){ return R(st,iso)||holRowOff(st,iso); };", "tripAny=function(st){ return Y(st)||holList().length>0; };", "tripAway=function(dn){ return A(dn)||holShortOn(routineDateISO(dn)); };"].every(l => count(BLK, l) === 1));
  ok("no pinned trip line was touched: every piece of trip_mode_changes.json is still in index.html once", (function () { const T = require("./test_fixtures/plan_break_standdown_out.js").out(SRC); return JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "trip_mode_changes.json"), "utf8")).changes.every(c => count(T, c[2]) === 1); })());   // ⏸ BREAKSTAND sits on hdOv's TRIPMODE line: taken out first, as trip_mode_out.js does
  ok("no regex lookbehind, no optional chaining / ?? in the new lines", !/\(\?<[=!]|\?\.[a-zA-Z_(\[]|\?\?/.test(code + outside)); }
ok("no 🔀 anywhere in index.html", SRC.indexOf("\u{1F500}") < 0);
const H0 = HJS.indexOf("// HOLLIST_START"), H1 = HJS.indexOf("// HOLLIST_END\n"), HBLK = HJS.slice(H0, H1 + "// HOLLIST_END".length), HCONTROL = HJS.slice(0, H0) + HJS.slice(H1 + "// HOLLIST_END\n".length);
ok("house.js: HOLLIST is one block, after the trip sheet's; its marker sits in HOLHOME; without it house.js has nothing of the feature", count(HJS, "// HOLLIST_START") === 1 && H0 > HJS.indexOf("// TRIPTRAV_END") && BLK.indexOf("// ⇢ house.js: HOLLIST\n") > 0 && !/HOLLIST|holList|\.hol\b/.test(HCONTROL));
ok("the sheet's only write is the one leaf, behind _hhWrite()", count(HBLK.replace(/\/\/[^\n]*/g, ""), "db.ref(") === 1 && HBLK.indexOf('if(_hhWrite()) db.ref("household/jobs/"+id+"/hol").set(on?true:null);') > 0);
fs.writeFileSync(CONTROL_PATH, CONTROL);

// ── the world (test_trip_mode.js's, with a break record of our own) ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
function tree(o) {
  const sh = SHAPES[o.shape || "tue"], fx = JSON.parse(J(FX.db));
  Object.values(fx.curriculum.lessons).forEach(L => Object.values(L).forEach(l => { if (l && l.date) l.date = add(l.date, 56); }));   // Wk 1 = Mon 2027-01-04
  fx.household = HW.household("on");
  if (o.starsOff) delete fx.household.meta.starRules;   // a family that never chose: the star rules are off (STARSOFF)
  const jb = fx.household.jobs;
  jb.an_a_cage = K({ label: "Clean the cage", emoji: "🐹", who: "kid_a", slot: "chores", cad: "wk:2", area: "animals", pts: 10, order: 8 });   // Wednesdays
  jb.an_b_dog = K({ label: "Brush the dog", emoji: "🐕", who: "kid_b", slot: "chores", cad: "wk:" + DOW(sh.dog), area: "animals", pts: 10, order: 3 });   // 2 days before the break
  jb.c_b_porch = K({ label: "Sweep the porch", emoji: "🧹", who: "kid_b", slot: "chores", cad: "wk:" + DOW(sh.eve), minutes: 5, pts: 10, can: ["kid_b"], order: 4 });   // a plan row, the day before
  if (o.everyN) {   // test_plan_break_standdown.js's every-N rows: a kid's every 3 days, Dad's every 10 days
    jb.c_c_dust = K({ label: "Dust the shelves", emoji: "🪶", who: "kid_c", slot: "chores", cad: "3d", minutes: 5, pts: 5, lastDone: "2027-01-10", order: 3 });
    jb.d_garage = K({ label: "Sweep the garage", who: "dad", slot: "", cad: "10d", minutes: 10, lastDone: "2027-01-15", src: { kind: "dadChore", id: "garage" }, order: 2 });
  }
  (o.hol || []).forEach(id => { jb[id].hol = true; });
  fx.calendar.coops = {};
  if (o.brk) fx.calendar.vacations = { v1: Object.assign({ name: "Winter Break", start: sh.start, end: sh.end }, o.brk) };
  if (o.cal) Object.assign(fx.calendar, JSON.parse(J(o.cal)));
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2027, 0, 3, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20270116; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: o.name || "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? CONTROL_PATH : INDEX, globals: Object.assign({ Math: M }, o.globals || {}) });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  const W = { A, db, clock, sched, R: e => A.run(e), html: {} };
  W.at = async (iso, h, m) => { await sched.run(clock.now); const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime();
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); try { A.run("typeof hdTick==='function'&&hdTick()"); } catch (e) { } await sched.run(clock.now + 5000); A.run('haMomOff(); tab="kids"; day=_todayDay;'); };
  W.draw = async (tag) => { const out = {}; for (const k of KIDS) out[k] = A.run('(function(){ kcKid="' + k + '"; day=_todayDay; return kcChoresHTML("' + k + '"); })()'); W.html[tag] = out; await sched.run(clock.now + 3000); return out; };
  W.tickAll = async (skip) => { skip = skip || []; A.run('haMomOff(); tab="kids"; day=_todayDay;');
    for (const k of KIDS) {
      const morn = JSON.parse(A.run('JSON.stringify((function(){ var s=morningStepsFor("' + k + '"); return morningDueIdx("' + k + '",day).filter(function(i){ return !mStepDoneOn("' + k + '",day,i); }).map(function(i){ return [i,s[i].label]; }); })())'));
      for (const [i, lb] of morn) { if (skip.indexOf(lb) >= 0) continue; A.run('toggleMorningStep("' + k + '",' + i + ')'); await sched.run(clock.now + 500); }
      for (const sl of ["afternoon", "chores", "evening"]) {
        const due = JSON.parse(A.run('JSON.stringify((function(){ var s=rtStepsFor("' + sl + '","' + k + '")||[]; return s.map(function(st,i){ return i; }).filter(function(i){ return rtDueOrLate("' + sl + '","' + k + '",day,i,s[i])&&!rtDoneOn("' + sl + '","' + k + '",day,i); }).map(function(i){ return [i,s[i].label]; }); })())'));
        for (const [i, lb] of due) { if (skip.indexOf(lb) >= 0) continue; A.run('toggleRtStep("' + sl + '","' + k + '",' + i + ')'); await sched.run(clock.now + 500); }
      }
    } };
  W.due = () => JSON.parse(A.run('JSON.stringify((function(){ var o={}; ROSTER.forEach(function(k){ o[k]={}; ["afternoon","chores","evening"].forEach(function(s){ var st=rtStepsFor(s,k)||[]; o[k][s]=st.map(function(x,i){ return i; }).filter(function(i){ return rtDueOrLate(s,k,day,i,st[i]); }).map(function(i){ return st[i].label; }); }); var m=morningStepsFor(k); o[k].morning=morningDueIdx(k,day).map(function(i){ return m[i].label; }); }); return o; })())'));
  W.bank = () => { const b = db.get("bank") || {}, o = []; Object.keys(b).forEach(k => Object.keys((b[k] || {}).adjustments || {}).forEach(id => o.push(Object.assign({ kid: k, id }, b[k].adjustments[id])))); return o; };
  W.rlog = (acts) => { const L = db.get("routineLog") || {}, o = []; Object.keys(L).forEach(k => Object.keys(L[k] || {}).forEach(w => Object.keys(L[k][w] || {}).forEach(d => Object.keys(L[k][w][d] || {}).forEach(key => { const r = L[k][w][d][key]; if (r && acts.indexOf(r.act) >= 0) o.push({ kid: k, wk: w, day: d, key, act: r.act, label: r.label }); })))); return o; };
  W.streaks = (k) => JSON.parse(A.run('JSON.stringify(["morning","afternoon","chores","evening"].map(function(s){ return lsStreak(s,"' + k + '"); }))'));
  W.streaksSettled = async (k) => { let a = null, b = W.streaks(k); for (let i = 0; i < 8 && J(a) !== J(b); i++) { a = b; await sched.run(clock.now + 3000); b = W.streaks(k); } return b; };
  W.dump = () => J(db.get(""));
  W.grown = () => JSON.parse(A.run('JSON.stringify((function(){ var J=hhJobs(), o=[]; [["mom",mcAll()],["dad",dcAll()]].forEach(function(x){ Object.keys(x[1]).forEach(function(key){ var c=x[1][key]; if(key.charAt(0)==="_"||!c) return; var id=Object.keys(J).find(function(y){ return J[y].who===x[0]&&((J[y].src&&J[y].src.id)||y)===key; }); if(c.hd||(id&&hdManaged(J[id]))) o.push(x[0]+" "+c.label); }); }); return o; })())'));
  W.clean = (k) => JSON.parse(A.run('JSON.stringify(hhCleanRows("' + k + '",_todayStr(),_todayDay).map(function(x){ return x.label; }))'));
  return W;
}
// the replay: ticks every day before the break (kid_b leaves the dog and, on the last day, the porch), then NO taps
async function replay(o) {
  const sh = SHAPES[o.shape], W = await world(o); W.sh = sh;
  for (const d of days("2027-01-03", sh.first)) {
    await W.at(d, 7, 0); await W.draw(d + " am");
    if (d === sh.end) { W.lastDay = await W.streaksSettled("kid_a"); W.lastWhy = JSON.parse(W.R('JSON.stringify(["morning","afternoon","chores","evening"].map(function(s){ return _lsPast(s,"kid_a",activeWk(),DAYS_ALL.indexOf(_todayDay))[1]; }))')); }
    if (d === sh.eve) W.before = { late: JSON.parse(W.R('JSON.stringify((function(){ var s=rtStepsFor("chores","kid_b"); var i=s.findIndex(function(x){ return x.label==="Brush the dog"; }); return [rtLateDays("chores","kid_b",i), rtFallPay(s[i],rtLateDays("chores","kid_b",i),"kid_b")]; })())')) };
    await W.at(d, 20, 30);
    if (d < sh.start) await W.tickAll(d === sh.dog ? ["Brush the dog"] : d === sh.eve ? ["Brush the dog", "Sweep the porch"] : []);
    await W.draw(d + " pm");
    if (d === sh.eve) W.before.a = await W.streaksSettled("kid_a");
  }
  return W;
}
const PEN = /^(cdrop_|czero_|hdrop_|camz_)/, STRIKE = '<s style="opacity:.6">';
const inBreak = W => Object.keys(W.html).filter(t => t.slice(0, 10) >= W.sh.start);
const same = (a, b) => a.dump() === b.dump() && J(a.html) === J(b.html);
const firstDiff = (a, b) => { const x = a.dump(), y = b.dump(); let i = 0; while (i < x.length && x[i] === y[i]) i++; return i >= x.length && x.length === y.length ? "html differs: " + Object.keys(a.html).filter(t => J(a.html[t]) !== J(b.html[t])).slice(0, 4).join(", ") : "db at " + i + ": …" + x.slice(Math.max(0, i - 160), i + 120) + "  ≠  …" + y.slice(Math.max(0, i - 160), i + 120); };
const txt = h => String(h).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const fillJs = o => '(function(o){ for(var k in o){ document.getElementById(k).value=o[k]; } })(' + J(o) + ');';
const T0 = Date.now(), secs = () => Math.round((Date.now() - T0) / 1000) + " s";

const ONLY = process.env.ONLY || "";
const want = x => !ONLY || ONLY.split(",").indexOf(x) >= 0;
(async function () {
  // ── B. holDay / holFrom (pure) ──
  console.log("B. holDay and holFrom: the two readers");
  if (want("B")) { const W = await world({ name: "edges" }), hd = iso => JSON.parse(W.R("JSON.stringify(holDay(" + J(iso) + "))")), setC = (v, h) => W.R("calendarData.vacations=" + J(v || {}) + "; calendarData.holidays=" + J(h || {}) + ";");
    const s = "2027-01-19", e = "2027-01-27";
    setC({});
    ok("no break at all: null, holFrom \"\", no list", hd(s) === null && W.R("holFrom()") === "" && W.R("holList().length") === 0);
    setC({ v1: { name: "Old", start: s, end: e, pause: "school" }, v2: { name: "Old2", start: s, end: e, pause: "chores" }, v3: { name: "Old3", start: s, end: e, pause: "all" } }, { h1: { name: "Day", date: s } });
    ok("breaks saved before this (no lists / stars leaf), every pause: null on every day — nothing to read", days(add(s, -1), add(e, 1)).every(d => hd(d) === null) && W.R("holList().length") === 0 && W.R("holFrom()") === "");
    setC({ v1: { name: "Short", start: s, end: e, pause: "school", lists: "short" } });
    ok("lists short: short on start … end, nothing the day before or after; not free", J(hd(s)) === J({ short: true, free: false }) && J(hd(e)) === J({ short: true, free: false }) && hd(add(s, -1)) === null && hd(add(e, 1)) === null && W.R("holFrom()") === "");
    setC({ v1: { name: "Earn", start: s, end: e, pause: "school", stars: "earn" } });
    ok("stars earn: free on its days, not short", J(hd(s)) === J({ short: false, free: true }) && hd(add(e, 1)) === null);
    ok("holFrom is \"\" before the break has begun (today 2027-01-03)", W.R("holFrom()") === "" && W.R("tripFrom()") === "");
    setC({ v1: { name: "Chores", start: s, end: e, pause: "chores", lists: "short", stars: "earn" } }, { h1: { name: "All", start: "2027-02-01", end: "2027-02-02", pause: "all", lists: "short", stars: "earn" } });
    ok("a short pick only counts with pause school (Morning and bedtime only / Nothing keep their own lists); stars earn holds under any at-home pause", J(hd(s)) === J({ short: false, free: true }) && J(hd("2027-02-01")) === J({ short: false, free: true }));
    setC({ v1: { name: "Trip", start: s, end: e, pause: "trip", lists: "short", stars: "earn", home: e, easy: 0 } });
    ok("a trip record with the leaves is not a holiday at home (the trip's own rules hold)", hd(s) === null && W.R("holList().length") === 0 && W.R('tripDay("' + s + '").mode') === "away");
    setC({ v1: { name: "Plain", start: s, end: e, pause: "school" } }, { h1: { name: "Eve", date: "2027-01-21", pause: "school", lists: "short", stars: "earn" } });
    ok("a one-day (date-only) holiday inside a plain vacation: that day only", J(hd("2027-01-21")) === J({ short: true, free: true }) && hd("2027-01-20") === null && hd("2027-01-22") === null);
    setC({ v1: { name: "A", start: s, end: "2027-01-22", pause: "school", lists: "short" }, v2: { name: "B", start: "2027-01-21", end: e, pause: "school", stars: "earn" } });
    ok("two breaks on one day: either one's pick holds that day", J(hd("2027-01-20")) === J({ short: true, free: false }) && J(hd("2027-01-21")) === J({ short: true, free: true }) && J(hd("2027-01-25")) === J({ short: false, free: true }));
    W.R('calendarData.vacations.v2.stars=null; calendarData.vacations.v1.end="2027-01-20";');
    ok("a record changed in place (as calSave's mirror does) is read fresh", hd("2027-01-21") === null && J(hd("2027-01-20")) === J({ short: true, free: false }));
    ok("null / empty date: nothing", W.R("holDay(null)") === null && W.R('holDay("")') === null);
    setC({ v1: { name: "Earn", start: s, end: e, pause: "school", stars: "earn" }, v2: { name: "Later", start: "2027-03-01", end: "2027-03-05", pause: "school", stars: "earn" } });
    await W.at("2027-01-20", 9, 0);
    ok("during the break: holFrom = the morning after its last day, and tripFrom (the trip's own clean start) says the same", W.R("holFrom()") === add(e, 1) && W.R("tripFrom()") === add(e, 1));
    ok("the school side is the plain school break's: breakPause school, all four lists, a break day", W.R("breakPause()") === "school" && J(W.R("activeSlots()")) === J(LISTS) && W.R("schoolOffToday()") === true);
    await W.at("2027-02-10", 9, 0);
    ok("after it: still that date (a clean start stays where it was); a later break that has not begun adds nothing", W.R("holFrom()") === add(e, 1));
    setC({ v1: { name: "Trip", start: "2027-02-08", end: "2027-02-12", pause: "trip", home: "2027-02-12", easy: 1 }, v2: { name: "Earn", start: s, end: e, pause: "school", stars: "earn" } });
    ok("with a trip on too, tripFrom is the later of the two clean starts (the trip's)", W.R("tripFrom()") === "2027-02-14" && W.R("holFrom()") === add(e, 1));
  }

  // ── C. the break form ──
  console.log("C. the break form: Where will you be? · Lists · Stars  (" + secs() + ")");
  if (want("C")) { const W = await world({ name: "form" }), B = await world({ name: "form control", base: true });
    for (const X of [W, B]) { await X.at("2027-01-05", 9, 0); X.R("haMomOn()"); X.R("calendarData.vacations={}; calendarData.holidays={};"); await X.sched.run(X.clock.now + 2000); }
    const form = (X, type) => X.R('calAddMode="' + type + '"; calRenderAddForm("' + type + '")');
    for (const type of ["vacation", "holiday"]) {
      W.R("calEditId=null;"); B.R("calEditId=null;"); const f = form(W, type), c = form(B, type);
      ok("a new " + type + ": Where will you be? (At home picked), Lists (Everything picked), Stars (earn, nothing taken away picked)", f.indexOf("<label>Where will you be?</label>") > 0 && f.indexOf('<option value="home" selected>🏠 At home</option><option value="trip">🧳 Away on a trip</option>') > 0
        && f.indexOf('<option value="all" selected>Everything</option><option value="short">A short holiday list</option><option value="ampm">Morning and bedtime only</option><option value="none">Nothing</option>') > 0
        && f.indexOf('<option value="earn" selected>Kids can earn, nothing is taken away</option><option value="normal">Same as a normal day</option>') > 0, f.slice(0, 900));
      ok("…the old Pauses pick is still in the form, in a hidden row, and nothing else moved: without the new rows the form is the control's, byte for byte", f.indexOf('<div class="gcal-form-row" style="display:none"><label>Pauses</label><select id="cal-add-pause" onchange="calLaundryFollow()">') > 0
        && f.replace(W.R("holFormHTML(null)"), '<div class="gcal-form-row">') === c && c.indexOf("Where will you be?") < 0, [f.length, c.length]);
      ok("…the 🎄 Pick the holiday list button is there but hidden until Lists = A short holiday list", f.indexOf('<button type="button" id="cal-hol-pick" onclick="holListGo()" style="display:none">🎄 Pick the holiday list</button>') > 0);
    }
    const sel = (x) => { const f = W.R("holFormHTML(" + J(x) + ")"); const g = id => { const m = new RegExp('id="' + id + '"[^>]*>(.*?)</select>').exec(f); return ((/<option value="([a-z]+)" selected>/.exec(m ? m[1] : "") || [])[1]) || "?"; }; return [g("cal-add-where"), g("cal-add-lists"), g("cal-add-stars"), /id="cal-hol" style="display:none"/.test(f) ? "hidden" : "shown", /id="cal-hol-pick" onclick="holListGo\(\)" style="display:none"/.test(f) ? "nopick" : "pick"].join(","); };
    ok("an existing break with neither leaf opens on its old pick and \"Same as a normal day\": school → Everything, chores → Morning and bedtime only, all → Nothing",
      sel({ name: "x", start: "2027-01-19", end: "2027-01-20", pause: "school" }) === "home,all,normal,shown,nopick" && sel({ name: "x", start: "2027-01-19", pause: "chores" }) === "home,ampm,normal,shown,nopick" && sel({ name: "x", start: "2027-01-19", pause: "all" }) === "home,none,normal,shown,nopick" && sel({ name: "x", start: "2027-01-19" }) === "home,all,normal,shown,nopick");
    ok("a saved short list / earn opens as saved; a trip opens Away with the two picks hidden", sel({ pause: "school", lists: "short", stars: "earn" }) === "home,short,earn,shown,pick" && sel({ pause: "chores", stars: "earn" }) === "home,ampm,earn,shown,nopick" && sel({ pause: "trip", home: "2027-01-20", easy: 1 }) === "trip,all,normal,hidden,nopick");
    const sync = (where, lists) => W.R(fillJs({ "cal-add-where": where, "cal-add-lists": lists }) + ' document.getElementById("cal-add-laundry").dataset.touched=""; holFormSync(); [document.getElementById("cal-add-pause").value,document.getElementById("cal-hol").style.display,document.getElementById("cal-hol-pick").style.display,document.getElementById("cal-trip").style.display,document.getElementById("cal-add-laundry").value].join("|")');
    ok("the picks drive the old Pauses value: Everything → school, short → school, Morning and bedtime → chores, Nothing → all, Away → trip (its row shows, ours hides); 🧺 Laundry follows as before",
      sync("home", "all") === "school||none|none|on" && sync("home", "short") === "school|||none|on" && sync("home", "ampm") === "chores||none|none|off" && sync("home", "none") === "all||none|none|off" && sync("trip", "short") === "trip|none|none||on",
      [sync("home", "all"), sync("home", "short"), sync("home", "ampm"), sync("home", "none"), sync("trip", "short")]);
    // what each choice saves — this tree through the new picks, the control through its Pauses pick
    const save = async (X, name, o, edit) => { X.R(fillJs(Object.assign({ "cal-add-name": name, "cal-add-start": "2027-02-15", "cal-add-end": "2027-02-19", "cal-add-laundry": "" }, o)) + (X === W ? ' holFormSync();' : ' calLaundryFollow();') + ' calEditId=' + J(edit || null) + ';');
      const m = X.db.log.length; X.R('calSave("vacation")'); await X.sched.run(X.clock.now + 5000);
      const vs = X.db.get("calendar/vacations") || {}, id = edit || Object.keys(vs).find(k => vs[k].name === name); return { id, v: vs[id], wr: X.db.log.slice(m).map(l => l.op + " " + l.path) }; };
    const CASES = [["Everything", "all", "normal", "school", {}], ["Everything, earn", "all", "earn", "school", { stars: "earn" }], ["Short list, earn", "short", "earn", "school", { lists: "short", stars: "earn" }], ["Short list, normal", "short", "normal", "school", { lists: "short" }],
      ["Morning and bedtime, earn", "ampm", "earn", "chores", { stars: "earn" }], ["Morning and bedtime, normal", "ampm", "normal", "chores", {}], ["Nothing, earn", "none", "earn", "all", { stars: "earn" }], ["Nothing, normal", "none", "normal", "all", {}]];
    for (const [name, lists, stars, pause, leaves] of CASES) {
      const n = await save(W, name, { "cal-add-where": "home", "cal-add-lists": lists, "cal-add-stars": stars }), c = await save(B, name, { "cal-add-pause": pause });
      const rest = Object.assign({}, n.v); delete rest.lists; delete rest.stars;
      ok(name + ": ONE write, the record's own set; it is the control's record for pause \"" + pause + "\" plus only " + (Object.keys(leaves).length ? J(leaves) : "nothing"),
        n.wr.length === 1 && n.wr[0] === "set calendar/vacations/" + n.id && J(n.wr) === J(c.wr) && n.id === c.id && J(rest) === J(c.v) && n.v.pause === pause && J({ lists: n.v.lists, stars: n.v.stars }) === J({ lists: leaves.lists, stars: leaves.stars }), [n, c]);
    }
    const tr = await save(W, "A Trip", { "cal-add-where": "trip", "cal-add-lists": "short", "cal-add-stars": "earn", "cal-add-home": "2027-02-18", "cal-add-easy": "1" }), trc = await save(B, "A Trip", { "cal-add-pause": "trip", "cal-add-home": "2027-02-18", "cal-add-easy": "1" });
    ok("Away on a trip saves the trip's record and neither leaf (the control's record exactly)", J(tr.v) === J(trc.v) && tr.v.pause === "trip" && !("lists" in tr.v) && !("stars" in tr.v), tr.v);
    // editing
    const id = Object.keys(W.db.get("calendar/vacations")).find(k => (W.db.get("calendar/vacations")[k] || {}).name === "Short list, earn");
    let e1 = await save(W, "Short list, earn", { "cal-add-where": "home", "cal-add-lists": "all", "cal-add-stars": "normal" }, id);
    ok("editing a short + earn break back to Everything / Same as a normal day removes both leaves (the record as it always was)", e1.v.pause === "school" && !("lists" in e1.v) && !("stars" in e1.v) && e1.wr.length === 1, e1);
    e1 = await save(W, "Short list, earn", { "cal-add-where": "home", "cal-add-lists": "short", "cal-add-stars": "earn" }, id);
    W.R("haMomOff()"); const e2 = await save(W, "Short list, earn", { "cal-add-where": "home", "cal-add-lists": "all", "cal-add-stars": "normal" }, id);
    ok("Mom only: with Mom's lock on, a save cannot change the two picks — what was saved stays", e1.v.lists === "short" && e1.v.stars === "earn" && e2.v.lists === "short" && e2.v.stars === "earn", e2.v);
    const e3 = await save(W, "Not Mom", { "cal-add-where": "home", "cal-add-lists": "short", "cal-add-stars": "earn" });
    ok("…and a new break saved without Mom gets neither leaf", e3.v && !("lists" in e3.v) && !("stars" in e3.v), e3.v);
    W.R("haMomOn()");
    // dry-run
    const D = await world({ name: "dryrun", globals: { location: { search: "?dryrun=1", hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/?dryrun=1", origin: "https://demo.local", hash: "", reload() { }, assign() { }, replace() { } } } });
    await D.at("2027-01-05", 9, 0); D.R("haMomOn()");
    D.R(fillJs({ "cal-add-name": "Dry Break", "cal-add-start": "2027-01-06", "cal-add-end": "2027-01-08", "cal-add-where": "home", "cal-add-lists": "short", "cal-add-stars": "earn", "cal-add-laundry": "" }) + " holFormSync(); calEditId=null;");
    let m = D.db.log.length; D.R('calSave("vacation")'); await D.sched.run(D.clock.now + 5000);
    ok("?dryrun=1 (on in that device): saving a short + earn break writes nothing", D.R("_dryRun()") === true && D.db.log.slice(m).length === 0 && !Object.keys(D.db.get("calendar/vacations") || {}).length, D.db.log.slice(m).map(l => l.op + " " + l.path));
    D.R(HBLK); m = D.db.log.length; D.R('holListOpen("kid_a"); holListSet("an_a_fish",true)'); await D.sched.run(D.clock.now + 3000);
    ok("?dryrun=1: a 🎄 tap writes nothing", D.db.log.slice(m).length === 0 && D.db.get("household/jobs/an_a_fish/hol") === null);
  }

  // ── D. the 🎄 Holiday list sheet (house.js HOLLIST) ──
  console.log("D. 🎄 Holiday list: one row per tap, targeted  (" + secs() + ")");
  if (want("D")) { const W = await world({ name: "sheet" }); W.R(HBLK); await W.at("2027-01-05", 9, 0); W.R("haMomOn()");
    W.R('householdData.jobs.h_a_sun={label:"Sunscreen",who:"kid_a",slot:"morning",cad:"daily",area:"health",status:"active",src:{kind:"routine"},trav:"only",order:9};');
    let m = W.db.log.length; W.R('holListOpen("kid_a")'); await W.sched.run(W.clock.now + 2000); const sheet = () => W.R('document.getElementById("hol-list-ov").innerHTML'); let h = sheet();
    ok("the sheet lists kid_a's own rows by list, one switch each (\"Add to the holiday list\"), the words on top, and no trip-only row", h.indexOf("🎄 Holiday list") > 0 && h.indexOf("On a break set to “A short holiday list”, a list shows only the rows switched on here. Pick once — every holiday uses it.") > 0
      && h.indexOf("Brush teeth") > 0 && h.indexOf("Feed the fish") > 0 && h.indexOf("Scoop the litter") > 0 && h.indexOf("Sunscreen") < 0 && h.indexOf("Take your vitamin") < 0 && count(h, ">Add to the holiday list<") >= 6 && h.indexOf("On the holiday list ✓") < 0);
    ok("opening it saves nothing and no row has the leaf; the line says the list is empty", W.db.log.slice(m).length === 0 && !Object.values(W.db.get("household/jobs")).some(j => "hol" in j) && h.indexOf("Nothing on Kid_a’s holiday list yet: on a short-list day their lists are empty.") > 0 || /Nothing on [^<]*’s holiday list yet: on a short-list day their lists are empty\./.test(h), h.slice(-300));
    m = W.db.log.length; W.R('holListSet("an_a_fish",true)'); await W.sched.run(W.clock.now + 2000);
    ok("a tap = one targeted write: household/jobs/an_a_fish/hol = true", J(W.db.log.slice(m).map(l => [l.op, l.path])) === J([["set", "household/jobs/an_a_fish/hol"]]) && W.db.get("household/jobs/an_a_fish/hol") === true);
    h = sheet();
    ok("the row now reads \"🎄 On the holiday list ✓\"; the count says 1 row; the kid's list step carries the field", count(h, "🎄 On the holiday list ✓") === 1 && /1 row on [^<]*’s holiday list\./.test(h) && W.R('morningStepsFor("kid_a").filter(function(s){ return s.hol===true; }).map(function(s){ return s.label; }).join()') === "Feed the fish" && W.R("holListN()") === 1);
    m = W.db.log.length; W.R('holListSet("an_a_fish",false)'); await W.sched.run(W.clock.now + 2000);
    ok("off = the leaf removed (one write of null), the row is off the list again", J(W.db.log.slice(m).map(l => [l.op, l.path])) === J([["set", "household/jobs/an_a_fish/hol"]]) && W.db.get("household/jobs/an_a_fish/hol") === null && !("hol" in W.db.get("household/jobs/an_a_fish")) && W.R("holListN()") === 0);
    m = W.db.log.length;
    ok("a grown-up's row, an unknown row: refused, nothing written", W.R('holListSet("m_tea",true)') === false && W.R('holListSet("nope",true)') === false && W.db.log.slice(m).length === 0);
    W.R("haMomOff()"); m = W.db.log.length;
    ok("Mom only: with her lock on the sheet does not open and a tap does nothing", W.R('holListClose(); holListOpen("kid_b"); holListKid') === "" && W.R('holListSet("an_a_fish",true)') === false && W.db.log.slice(m).length === 0);
    W.R("haMomOn()"); W.R('holListOpen("kid_b")');
    ok("each kid has their own page of the sheet (kid_b: the vitamin, not kid_a's rows)", sheet().indexOf("Take your vitamin") > 0 && sheet().indexOf("Feed the fish") < 0);
    m = W.db.log.length; W.R('holListSet("h_b_vit",true)'); W.R("rtCfgSave()"); await W.sched.run(W.clock.now + 3000);
    ok("the Chores & Stars editor's save keeps the switch (the row field syncs back unchanged: no write to it)", W.db.get("household/jobs/h_b_vit/hol") === true && W.db.log.slice(m).filter(l => /hol/.test(l.path) || (l.keys || []).some(k => /\/hol$/.test(k))).length === 1, W.db.log.slice(m).map(l => l.op + " " + l.path + " " + (l.keys || []).join(",")));
  }

  // ── E. nothing is taken away ──
  const RUN = {};
  for (const shape of (want("E") ? ["tue", "week"] : [])) {
    RUN[shape] = { earn: await replay({ name: shape + " earn", shape, brk: { pause: "school", stars: "earn" } }), plain: await replay({ name: shape + " plain", shape, brk: { pause: "school" } }), control: await replay({ name: shape + " control", shape, brk: { pause: "school" }, base: true }) };
    const EARN = RUN[shape].earn, PLAIN = RUN[shape].plain, CTRL = RUN[shape].control, sh = SHAPES[shape];
    console.log("E. " + shape + " (" + sh.start + " → " + sh.end + "): Kids can earn, nothing is taken away — no taps from the break's first day  (" + secs() + ")");
    const pen = EARN.bank().filter(b => PEN.test(b.id)), miss = EARN.rlog(["miss", "zero", "amz"]);
    ok("the replay ran to the first normal day (" + sh.first + ") in all three worlds, lists drawn twice a day", [EARN, PLAIN, CTRL].every(W => W.R("_amToday()") === sh.first && Object.keys(W.html).length === 2 * days("2027-01-03", sh.first).length));
    ok("before the break every kid really earned (the ticks paid)", EARN.bank().filter(b => b.src === "earn" && b.amount > 0 && b.iso < sh.start).length > 50);
    ok("with the pick: not one cdrop_ / czero_ / hdrop_ / camz_ bank line", pen.length === 0, pen.map(b => b.id + " " + b.amount + " " + b.note));
    ok("with the pick: no \"— not done\", zero or amz line anywhere in routineLog", miss.length === 0, miss);
    ok("with the pick: no struck-through (fallen) stars on any list drawn from the break's first day through the first normal day", inBreak(EARN).every(t => KIDS.every(k => EARN.html[t][k].indexOf(STRIKE) < 0)), inBreak(EARN).filter(t => KIDS.some(k => EARN.html[t][k].indexOf(STRIKE) >= 0)));
    ok("…and those lists were really drawn with every list's rows on them (Everything: nothing is hidden)", inBreak(EARN).length === 2 * days(sh.start, sh.first).length && KIDS.slice(0, 3).every(k => EARN.html[sh.end + " am"][k].indexOf("sl-check-row") >= 0) && ["Morning <span", "Chores <span", "Scoop the litter"].every(/* FOLDTIME: the dishwasher gives way to a load to fold on some of these days */l => EARN.html[sh.end + " am"].kid_a.indexOf(l) > 0), EARN.html[sh.end + " am"].kid_a.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 400));
    ok("every paying row on the first normal day pays its full stars (rtDailyPay / rtFallPay = its stars)", EARN.R('(function(){ var bad=[]; ROSTER.forEach(function(k){ ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,k)||[]).forEach(function(st,i){ if(!st||!(st.pts>0)) return; var n=rtLateDays(s,k,i); if(rtDailyPay(s,k,i,st)!==st.pts||rtFallPay(st,n,k)!==st.pts) bad.push(k+" "+st.label); }); }); }); return bad.length; })()') === 0);
    ok("the 🔥 walk: _lsOff says \"kid\" (a tick counts, an unticked row is excused) on every break day and \"\" on the days around it", EARN.R('(function(){ var o=[]; ' + J(days(sh.eve, sh.first)) + '.forEach(function(d){ o.push(_lsOff("chores","kid_a",d)); }); return o.join(","); })()') === ["", ...days(sh.start, sh.end).map(() => "kid"), ""].join(","));
    ok("…without the pick it says \"\" on every one of them, as the control does", [PLAIN, CTRL].every(W => W.R('(function(){ var o=[]; ' + J(days(sh.eve, sh.first)) + '.forEach(function(d){ o.push(_lsOff("chores","kid_a",d)); }); return o.join(","); })()') === days(sh.eve, sh.first).map(() => "").join(",")));
    ok("the day before the break kid_a had 🔥 streaks: " + J(EARN.before.a), EARN.before.a.filter(n => n >= 5).length >= 2, EARN.before.a);
    console.log("   " + shape + ": the very same replay without the pick costs exactly what it costs in the control");
    ok("no pick = the control, byte for byte: the whole database and every list drawn on every day", same(PLAIN, CTRL), same(PLAIN, CTRL) ? "" : firstDiff(PLAIN, CTRL));
    const b = PLAIN.bank(), sm = PLAIN.rlog(["miss", "zero", "amz"]);
    ok("…and it does cost (the test bites): fallen stars are drawn after the break's first day" + (shape === "tue" ? "" : " or the plan drops a turn"), inBreak(PLAIN).some(t => KIDS.some(k => PLAIN.html[t][k].indexOf(STRIKE) >= 0)) || b.some(x => /^hdrop_/.test(x.id)));
    if (shape === "tue") {
      ok("drops land without the pick (the dog's turn, the cage's), −2 each — none with it (CAREGRID 2026-12-05: weekly animal rows are on the plan, so the plan's hdrop_)", b.some(x => /^hdrop_.*kid_b/.test(x.id) && x.amount === -2 && /Brush the dog/.test(x.note)) && b.some(x => /^hdrop_.*kid_a/.test(x.id) && x.amount === -2 && /Clean the cage/.test(x.note)) && !EARN.bank().some(x => /^[ch]drop_/.test(x.id)), b.filter(x => PEN.test(x.id)).map(x => x.id + " " + x.note));
      ok("CHOREZERO: czero_ lines land without the pick (0 ⭐ dailies missed 2+ days cost 1 ⭐ a morning) — none with it", b.filter(x => /^czero_/.test(x.id) && x.amount === -1).length >= 4 && !EARN.bank().some(x => /^czero_/.test(x.id)));
      ok("MISSEDDAY: the hdrop_ line lands without the pick (the porch turn the plan carried and dropped, −2) — none with it", b.some(x => /^hdrop_.*kid_b_c_b_porch/.test(x.id) && x.amount === -2) && !EARN.bank().some(x => /^hdrop_/.test(x.id)), b.filter(x => /^hdrop_/.test(x.id)).map(x => x.id));
      ok("\"— not done\" and zero lines are filed without the pick — none with it", sm.some(m => m.act === "miss") && sm.some(m => m.act === "zero"));
      ok("CHOREDAILY: a paying daily missed for days pays less without the pick, its full stars with it (kid_a, Scoop the litter, the break's last morning)", /Scoop the litter[\s\S]{0,400}<s style="opacity:\.6">5<\/s>/.test(PLAIN.html[sh.end + " am"].kid_a) && /Scoop the litter[\s\S]{0,400}\+5 ⭐/.test(EARN.html[sh.end + " am"].kid_a) && !/Scoop the litter[\s\S]{0,400}<s style/.test(EARN.html[sh.end + " am"].kid_a));
    } else {
      ok("a full break week without the pick: the plan, built every day, drops a turn handed out in the break and takes −2 with its \"— not done\" line — nothing with it", b.some(x => /^hdrop_/.test(x.id) && x.amount === -2) && sm.some(m => m.act === "miss") && !EARN.bank().some(x => PEN.test(x.id)), [b.filter(x => PEN.test(x.id)).map(x => x.id), sm.length]);
    }
    const iD = EARN.R('rtStepsFor("chores","kid_b").findIndex(function(x){ return x.label==="Brush the dog"; })'), iC = EARN.R('rtStepsFor("chores","kid_a").findIndex(function(x){ return x.label==="Clean the cage"; })');
    ok("the dog (due " + sh.dog + ", left undone) was late and falling the morning before the break: late 1, pays 8", J(EARN.before.late) === J([1, 8]), EARN.before.late);
    ok("…with the pick it is not late from the break's first day, never dropped, no line; the cage's turns in the break are never late either", !EARN.bank().some(x => /Brush the dog|Clean the cage/.test(x.note) && x.amount < 0) && !EARN.rlog(["miss"]).some(r => /Brush the dog|Clean the cage/.test(r.label)) && EARN.R('rtLateDays("chores","kid_b",' + iD + ',true)') === 0 && EARN.R('rtLateDays("chores","kid_a",' + iC + ',true)') === 0);
    const built = (W, d) => !!(W.db.get("houseDay/" + d + "/built/ok")), any = o => Object.values(o || {});
    ok("the house plan is built every day of the break (the lists are Everything), and with the pick no day holds a turn carried, late or missed from before", days(sh.start, sh.first).every(d => built(EARN, d)) && days(sh.start, sh.first).every(d => { const r = EARN.db.get("houseDay/" + d) || {}; return any(r.plan).concat(any(r.over), any(r.wait)).every(x => !x.late && !(x.since < d)) && !Object.keys(r.miss || {}).length; }));
  }
  // a tick on such a day still pays as usual; tech; the 🌅 cost
  console.log("E2. a tick pays; tech is kept; an ignored 🌅 row costs nothing  (" + secs() + ")");
  if (want("E2")) { const E = await world({ name: "earn taps", brk: { pause: "school", stars: "earn" } }), P = await world({ name: "plain taps", brk: { pause: "school" } }), C = await world({ name: "control taps", brk: { pause: "school" }, base: true });
    const out = {};
    for (const W of [E, P, C]) { await W.at("2027-01-20", 8, 0); const b0 = W.bank().map(x => x.kid + x.id), i = W.R('morningStepsFor("kid_a").findIndex(function(x){ return x.label==="Feed the fish"; })');
      W.R('haMomOff(); day=_todayDay; toggleMorningStep("kid_a",' + i + ')'); await W.sched.run(W.clock.now + 3000); out[W === E ? "e" : W === P ? "p" : "c"] = W.bank().filter(x => b0.indexOf(x.kid + x.id) < 0).map(x => [x.amount, x.src, x.note]); }
    ok("a daily that had fallen from misses before the break (no ticks since 01-04): on a \"nothing is taken away\" day it pays its full +2 (nothing before the clean start counts, as on a trip); without the pick it pays the fallen 0, as in the control", J(out.e) === J([[2, "earn", "🐟 Feed the fish"]]) && J(out.p) === "[]" && J(out.c) === "[]", out);
    for (const W of [E, P, C]) { await W.at("2027-01-20", 20, 30); await W.tickAll([]); await W.at("2027-01-21", 8, 0); const b0 = W.bank().map(x => x.kid + x.id), i = W.R('morningStepsFor("kid_a").findIndex(function(x){ return x.label==="Feed the fish"; })');
      W.R('haMomOff(); day=_todayDay; toggleMorningStep("kid_a",' + i + ')'); await W.sched.run(W.clock.now + 3000); out[W === E ? "e" : W === P ? "p" : "c"] = W.bank().filter(x => b0.indexOf(x.kid + x.id) < 0).map(x => [x.amount, x.src, x.note]); }
    ok("ticked the day before, a tick on a break day pays its stars through the same bank line with or without the pick (Feed the fish, +2, one earn line)", out.e.length === 1 && out.e[0][0] === 2 && out.e[0][1] === "earn" && J(out.e) === J(out.p) && J(out.p) === J(out.c), out);
    const q = 'routineRules.loseTechEnabled=true; routineRules.loseTechHour=10; techLost("kid_b",_todayDay)';
    for (const W of [E, P, C]) await W.at("2027-01-21", 11, 0);
    ok("11 AM on a break day, Morning not done: tech is kept with the pick, lost without it (as in the control)", E.R(q) === false && P.R(q) === true && C.R(q) === true);
    for (const W of [E, P, C]) await W.at("2027-01-28", 11, 0);
    ok("the first normal day: the rule is back for everyone", E.R(q) === true && P.R(q) === true && C.R(q) === true);
    // an ignored 🌅 row, six days past its own day: after it pays 0 each morning takes 20% (amCostN)
    for (const W of [E, P, C]) await W.at("2027-01-22", 8, 0);
    const cost = W => W.R('(function(){ var s=rtStepsFor("chores","kid_a")||[], i=s.findIndex(function(x){ return x.label==="Scoop the litter"; }), own="2027-01-16"; var it={id:"x1",slot:"chores",i:i,label:"Not a real row",pts:10,at:new Date(own+"T18:00:00").getTime(),why:"ignored",fromIso:own}; return JSON.stringify([amPay("kid_a",it,_amToday()),amCostN("kid_a",it,_amToday())]); })()');
    ok("an ignored 🌅 row sent before the break: without the pick it pays 0 and costs 2 ⭐ that morning (control the same); with the pick it pays its full 10 and costs nothing", cost(P) === J([0, { n: 2 }]) && cost(C) === cost(P) && cost(E) === J([10, null]), [cost(E), cost(P), cost(C)]);
  }

  // ── F. the short list ──
  console.log("F. the short holiday list  (" + secs() + ")");
  if (want("F")) { const W = await world({ name: "short", hol: SHORT, brk: { pause: "school", lists: "short", stars: "earn" } }), N = await world({ name: "short none", brk: { pause: "school", lists: "short", stars: "earn" } }), C = await world({ name: "short control", hol: SHORT, brk: { pause: "school", lists: "short", stars: "earn" }, base: true });
    for (const X of [W, N, C]) await X.at("2027-01-18", 8, 0);
    const d0 = W.due(), c0 = C.due();
    ok("the day before the break: the lists are the control's, row for row (the switch does nothing on a normal day)", J(d0) === J(c0) && d0.kid_a.morning.indexOf("Make your bed") >= 0);
    for (const X of [W, N, C]) await X.at("2027-01-20", 8, 0);
    const dw = W.due(), dc = C.due(), hw = await W.draw("wed"), hc = await C.draw("wed"), hn = await N.draw("wed"), dn = N.due();
    ok("a short-list day: kid_a's Morning = teeth + the fish, Chores = the litter + the dishwasher; kid_b's Evening = the vitamin; nothing else on anyone's lists", J(dw.kid_a.morning.slice().sort()) === J(["Brush teeth", "Feed the fish"]) && J(dw.kid_a.chores.slice().sort()) === J(["Scoop the litter", "Unload the dishwasher"]) && J(dw.kid_b.evening) === J(["Take your vitamin"])
      && KIDS.every(k => LISTS.every(s => (k === "kid_a" && (s === "morning" || s === "chores")) || (k === "kid_b" && s === "evening") || dw[k][s].length === 0)), dw);
    ok("rows off the list are not drawn (make your bed, the cage, the den, the dog, the porch); rows on it are", ["Make your bed", "Clean the cage", "Vacuum the den"].every(l => hw.kid_a.indexOf(l) < 0) && ["Brush the dog", "Sweep the porch", "Wipe the bathroom sink"].every(l => hw.kid_b.indexOf(l) < 0) && ["Brush teeth", "Feed the fish", "Scoop the litter", "Unload the dishwasher"].every(l => hw.kid_a.indexOf(l) > 0) && txt(hw.kid_b).indexOf("Evening 0/1") >= 0 && txt(hw.kid_b).indexOf("Morning") < 0 && txt(hw.kid_b).indexOf("Chores") < 0, [txt(hw.kid_a), txt(hw.kid_b)]);
    ok("a list left with nothing is not drawn at all (kid_c and kid_d draw no list; kid_a two; kid_b one)", count(hw.kid_c, "sl-check-row") === 0 && count(hw.kid_d, "sl-check-row") === 0 && hw.kid_a.indexOf("Nothing due today") < 0 && hw.kid_a.indexOf("Afternoon") < 0 && hw.kid_b.indexOf("Morning") < 0, [count(hw.kid_a, "sl-check-row"), count(hw.kid_b, "sl-check-row")]);
    ok("the control (the same record, the feature out) shows every list as a plain school break does", dc.kid_a.morning.indexOf("Make your bed") >= 0 && dc.kid_b.chores.length > 0 && hc.kid_a.indexOf("Make your bed") > 0);
    ok("the school side of the day is the plain school break's: all four lists are on, the same break line, the same break card for a kid", J(W.R("activeSlots()")) === J(LISTS) && W.R("breakPause()") === "school" && W.R("brkTodayLineHTML()") === C.R("brkTodayLineHTML()") && W.R('kid="kid_a"; renderScheduleBreakCard(scheduleBreakToday())') === C.R('kid="kid_a"; renderScheduleBreakCard(scheduleBreakToday())') && W.R('kcSchoolHTML("kid_a")') === C.R('kcSchoolHTML("kid_a")'));
    ok("the unit's break day is still a break day at home (ubrBreakDay = today, as in the control)", W.R("typeof ubrBreakDay") === "function" && W.R("ubrBreakDay()") === "2027-01-20" && C.R("ubrBreakDay()") === "2027-01-20");
    const b0 = W.bank().map(x => x.kid + x.id), newB = () => W.bank().filter(x => b0.indexOf(x.kid + x.id) < 0), iF = W.R('morningStepsFor("kid_a").findIndex(function(x){ return x.label==="Feed the fish"; })'), iT = W.R('morningStepsFor("kid_a").findIndex(function(x){ return x.label==="Brush teeth"; })');
    ok("before any tick kid_a's Morning is not complete (two rows are owed)", W.R('morningComplete("kid_a",day)') === false);
    W.R('haMomOff(); day=_todayDay; toggleMorningStep("kid_a",' + iF + ')'); await W.sched.run(W.clock.now + 3000); const nb = newB();
    ok("a tick on a holiday-list row pays its stars (Feed the fish, +2, one earn line)", nb.length === 1 && nb[0].amount === 2 && nb[0].src === "earn" && /Feed the fish/.test(nb[0].note), nb);
    W.R('toggleMorningStep("kid_a",' + iT + ')'); await W.sched.run(W.clock.now + 3000);
    ok("both rows ticked: kid_a's Morning is complete — the rows off the list are not owed", W.R('morningComplete("kid_a",day)') === true);
    const iDsh = W.R('rtStepsFor("chores","kid_a").findIndex(function(x){ return x.label==="Unload the dishwasher"; })'), b1 = W.bank().map(x => x.kid + x.id), newB1 = () => W.bank().filter(x => b1.indexOf(x.kid + x.id) < 0);
    W.R('toggleRtStep("chores","kid_a",' + iDsh + ')'); await W.sched.run(W.clock.now + 3000);
    ok("a house chore on the list is its owner's own row that day and pays its stars (Unload the dishwasher, +10)", newB1().length === 1 && newB1()[0].amount === 10 && W.R('rtDoneOn("chores","kid_a",day,' + iDsh + ')') === true, newB1());
    ok("the plan's empty day (BREAKSTAND's brkStandR, widened): no house chore the plan hands out is on Mom's or Dad's list; the control's plan gives them theirs", W.grown().length === 0 && C.grown().length > 0 && W.R('brkStandR("2027-01-20")===HOL_EMPTY') === true && W.R('brkStandR("2027-01-18")') === null, [W.grown(), C.grown()]);
    ok("…and the house chore ON the list stays its owner's row in the room list too (hhCleanRows kid_a = the dishwasher only; kid_b and kid_c none)", J(W.clean("kid_a")) === J(["Unload the dishwasher"]) && W.clean("kid_b").length === 0 && W.clean("kid_c").length === 0, [W.clean("kid_a"), W.clean("kid_b"), W.clean("kid_c")]);
    ok("the house plan builds no day on a short-list day (in the control it does)", !W.db.get("houseDay/2027-01-20") && !W.db.get("houseDay/2027-01-19") && !!W.db.get("houseDay/2027-01-18/built/ok") && !!C.db.get("houseDay/2027-01-20/built/ok"));
    // no rows picked
    ok("no row picked yet: every list of every kid is empty, nothing is drawn, nothing is owed (Morning complete for all)", KIDS.every(k => LISTS.every(s => dn[k][s].length === 0) && count(hn[k], "sl-check-row") === 0) && N.R('ROSTER.filter(function(k){ return morningStepsFor(k).length>0; }).every(function(k){ return morningComplete(k,day); })') === true, dn);
    N.R("haMomOn()"); const card = N.R('kid="kid_a"; renderScheduleBreakCard(scheduleBreakToday())');
    ok("…Mom's break card says so: \"🎄 Pick your holiday list\" (the way to the sheet) and why the lists are empty", card.indexOf('<button onclick="holListGo()"') > 0 && card.indexOf("🎄 Pick your holiday list</button>") > 0 && card.indexOf("No rows are on it yet, so the kids’ lists are empty today.") > 0);
    N.R("haMomOff()");
    ok("…a kid's break card does not (it is the control's card)", N.R('kid="kid_a"; renderScheduleBreakCard(scheduleBreakToday())') === C.R('kid="kid_a"; renderScheduleBreakCard(scheduleBreakToday())') && N.R("holCardHTML()") === "");
    W.R("haMomOn()");
    ok("with rows picked Mom's card has no such line; on a day that is not a short-list day neither", W.R("holCardHTML()") === "" && W.R('kid="kid_a"; renderScheduleBreakCard(scheduleBreakToday())').indexOf("Pick your holiday list") < 0);
    W.R("haMomOff()");
    // the four list choices on a break day
    const slots = async (brk) => { const X = await world({ name: "slots", hol: SHORT, brk }); await X.at("2027-01-20", 8, 0); const d = X.due(); return [X.R("activeSlots()").join(","), LISTS.map(s => KIDS.reduce((n, k) => n + d[k][s].length, 0) > 0 ? 1 : 0).join("")]; };
    const sA = await slots({ pause: "school" }), sS = await slots({ pause: "school", lists: "short" }), sC = await slots({ pause: "chores" }), sN = await slots({ pause: "all" });
    ok("each Lists pick on a break day — Everything: four lists with rows · short: four lists on, only listed rows · Morning and bedtime only: two · Nothing: none", sA[0] === LISTS.join(",") && sA[1] === "1111" && sS[0] === LISTS.join(",") && sS[1] === "1011" && sC[0] === "morning,evening" && sN[0] === "", [sA, sS, sC, sN]);
  }
  // the short list with "Same as a normal day": only rows ON the list can cost; rows off it are never late or missed
  if (want("F2")) { const sh = SHAPES.tue, SN = await replay({ name: "short normal", shape: "tue", hol: SHORT, brk: { pause: "school", lists: "short" } }), SE = await replay({ name: "short earn", shape: "tue", hol: SHORT, brk: { pause: "school", lists: "short", stars: "earn" } });
    console.log("F2. the short list through a whole break (tue shape), no taps  (" + secs() + ")");
    const pen = SN.bank().filter(b => PEN.test(b.id)), lines = SN.rlog(["miss", "zero", "amz"]), onList = t => SHORT_LABELS.some(l => String(t).indexOf(l) >= 0);
    ok("short + Same as a normal day: rows ON the list cost as on a normal day (0 ⭐ dailies on it cost 1 ⭐ a morning: czero_ for Brush teeth and the vitamin)", pen.some(b => /^czero_/.test(b.id) && /Brush teeth/.test(b.note)) && pen.some(b => /^czero_/.test(b.id) && /Take your vitamin/.test(b.note)), pen.map(b => b.id + " " + b.note));
    const offPen = pen.filter(b => !onList(b.note)), offLines = lines.filter(r => !onList(r.label));
    ok("…and nothing about a row OFF the list for a turn on a break day (CAREGRID 2026-12-05: the dog's turn due " + sh.dog + " is a plan turn now; carried into the break it is let go with the plan's other carried turns, as the porch is: no line)", offPen.length === 0 && offLines.length === 0 && !SN.bank().some(b => /^[ch]drop_/.test(b.id)), [offPen.map(b => b.id + " " + b.note), offLines]);
    const iC = SN.R('rtStepsFor("chores","kid_a").findIndex(function(x){ return x.label==="Clean the cage"; })'), iD = SN.R('rtStepsFor("chores","kid_b").findIndex(function(x){ return x.label==="Brush the dog"; })');
    ok("on the first normal day the cage (Wednesdays, off the list, two turns in the break) is not late: nothing was owed on those days", SN.R("_amToday()") === sh.first && SN.R('rtLateDays("chores","kid_a",' + iC + ',true)') === 0 && SN.html[sh.first + " am"].kid_a.indexOf("Clean the cage") < 0);
    ok("the plan built nothing in the break and carried nothing out of it (no hdrop_, the first normal day holds no late or carried turn)", days(sh.start, sh.end).every(d => !SN.db.get("houseDay/" + d)) && !!SN.db.get("houseDay/" + sh.first + "/built/ok") && !SN.bank().some(x => /^hdrop_/.test(x.id)) && Object.values(SN.db.get("houseDay/" + sh.first + "/plan") || {}).every(x => !x.late));
    ok("short + nothing is taken away: no penalty line at all, no \"— not done\", no fallen stars drawn", !SE.bank().some(b => PEN.test(b.id)) && SE.rlog(["miss", "zero", "amz"]).length === 0 && inBreak(SE).every(t => KIDS.every(k => SE.html[t][k].indexOf(STRIKE) < 0)));
    { const bad = days(sh.start, sh.end).filter(d => !(SE.html[d + " am"].kid_a.indexOf("Make your bed") < 0 && SE.html[d + " am"].kid_a.indexOf("Morning <span style=\"color:var(--muted);font-weight:700\">0/2</span>") > 0 && count(SE.html[d + " am"].kid_c, "sl-check-row") === 0));
      ok("…and every day of the break drew only listed rows", !bad.length, bad.map(d => d + ": " + SE.html[d + " am"].kid_a.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 300))); }
  }

  // ── K. the house plan through BREAKSTAND's doors ──
  console.log("K. the house plan on a short-list day: BREAKSTAND's doors  (" + secs() + ")");
  if (want("K")) {
    // a plan stored for the day before the break was saved (as BREAKSTAND's own "break saved mid-day"): it stays; no kid's row off the list shows
    for (const lists of ["short", "chores"]) {
      const W = await world({ name: "midday " + lists, hol: SHORT }), d = "2027-01-20";
      await W.at(d, 7, 0); const before = J(W.db.get("houseDay/" + d)), g0 = W.grown();
      const brk = lists === "short" ? { name: "Snow Day", date: d, pause: "school", lists: "short", stars: "earn" } : { name: "Snow Day", date: d, pause: "chores" };
      W.R('(function(){ var h=' + J(brk) + '; calendarData.holidays=Object.assign({},calendarData.holidays,{h1:h}); db.ref("calendar/holidays/h1").set(h); })()');
      await W.at(d, 10, 0); const due = W.due(), h = await W.draw("mid"), after = J(W.db.get("houseDay/" + d)), g1 = W.grown();
      const plan = Object.keys(JSON.parse(before).plan || {}), J0 = W.db.get("household/jobs"), offPlan = plan.filter(id => ["kid_a", "kid_b", "kid_c", "kid_d"].indexOf(JSON.parse(before).plan[id].who) >= 0 && !J0[id].hol);
      if (lists === "short") {
        console.log("K. a short-list day saved at 10:00 after the day's plan was built (" + plan.length + " plan rows, " + offPlan.length + " of them a kid's and off the list)");
        ok("the stored plan stays as it was (as BREAKSTAND keeps a built day): nothing rebuilt, nothing removed", before === after && plan.length > 5 && offPlan.length >= 3);
        ok("no house row off the list is on any kid's list: kid_a has teeth + the fish, the litter + the dishwasher (its plan row); kid_b the vitamin; kid_c and kid_d nothing", J(due.kid_a.morning.slice().sort()) === J(["Brush teeth", "Feed the fish"]) && J(due.kid_a.chores.slice().sort()) === J(["Scoop the litter", "Unload the dishwasher"]) && LISTS.every(s => J(due.kid_b[s]) === J(s === "evening" ? ["Take your vitamin"] : [])) && ["kid_c", "kid_d"].every(k => LISTS.every(s => due[k][s].length === 0)), due);
        ok("…and none is drawn (the stored plan's off-list rows: " + offPlan.map(id => J0[id].label).join(", ") + ")", offPlan.every(id => KIDS.every(k => h[k].indexOf(J0[id].label) < 0)) && h.kid_a.indexOf("Unload the dishwasher") > 0);
        ok("Mom's and Dad's rows from that stored plan stay for the day, as on a chores day saved mid-day (BREAKSTAND: a built day is kept)", J(g1) === J(g0) && g1.length > 0, [g0, g1]);
        W.midShort = g1;
      } else ok("…the same on a chores day saved mid-day (BREAKSTAND's own rule): the stored plan and the grown-ups' rows stay", before === after && J(g1) === J(g0) && g1.length > 0);
    }
    // carried turns and every-N chores across a short-list break land exactly as across a "chores" break
    const sh = SHAPES.tue, after = days(sh.first, add(sh.first, 7));
    const run = async (o) => { const W = await replay(o); await W.at(sh.first, 20, 30); await W.tickAll([]); for (const d of after.slice(1)) { await W.at(d, 7, 0); await W.at(d, 20, 30); await W.tickAll([]); } return W; };
    const WS = await run({ name: "K short", shape: "tue", everyN: true, hol: SHORT, brk: { pause: "school", lists: "short" } }), WC = await run({ name: "K chores", shape: "tue", everyN: true, brk: { pause: "chores" } });
    const plan = (W, d) => W.db.get("houseDay/" + d + "/plan") || {}, dueOn = (W, id) => after.filter(d => plan(W, d)[id]);
    console.log("K. a whole short-list break (tue shape) next to the same break with pause \"chores\", no taps in it, everything ticked after  (" + secs() + ")");
    ok("its days are one BREAKSTAND run, named for the look-ahead: " + J(WS.R("JSON.stringify(brkRunsOv())")), WS.R("JSON.stringify(brkRunsOv())") === J([{ s: sh.start, e: sh.end, name: "Winter Break (🎄 holiday list only)" }]) && WC.R("JSON.stringify(brkRunsOv())") === J([{ s: sh.start, e: sh.end, name: "Winter Break" }]));
    ok("the first day's stored inputs carry that run (hdOv rest) and no turn from before it", J(JSON.parse(WS.R('JSON.stringify(hdOv("' + sh.first + '").rest)'))) === J([{ s: sh.start, e: sh.end, name: "Winter Break (🎄 holiday list only)" }]) && JSON.parse(WS.R('JSON.stringify(hdOv("' + sh.first + '").carry||[])')).every(x => !(x.since < sh.first)));
    ok("no plan built in either break", days(sh.start, sh.end).every(d => !WS.db.get("houseDay/" + d) && !WC.db.get("houseDay/" + d)));
    { const st = plan(WS, sh.first);
      ok("the first day after (" + sh.first + "): no row late or skipped, nothing waiting or dropped, every row came due that day (the porch left the day before is not carried)", Object.keys(st).length > 5 && Object.values(st).every(x => !(x.late > 0) && !(x.sk > 0) && x.since === sh.first) && !WS.db.get("houseDay/" + sh.first + "/wait") && !WS.db.get("houseDay/" + sh.first + "/miss"), st); }
    const diff = after.filter(d => J(plan(WS, d)) !== J(plan(WC, d)));
    ok("every stored plan of the week after = the chores break's, day for day (" + after[0] + " → " + after[after.length - 1] + ")", diff.length === 0, diff.map(d => [d, plan(WS, d), plan(WC, d)]).slice(0, 1));
    ok("every 3 days: Dust the shelves (its turns in the break count as done) is due " + J(dueOn(WS, "c_c_dust")) + ", row for row as after the chores break (the same since and late), not on the first day", dueOn(WS, "c_c_dust").length >= 2 && J(dueOn(WS, "c_c_dust")) === J(dueOn(WC, "c_c_dust")) && !plan(WS, sh.first).c_c_dust && J(dueOn(WS, "c_c_dust").map(d => plan(WS, d).c_c_dust)) === J(dueOn(WC, "c_c_dust").map(d => plan(WC, d).c_c_dust)), [dueOn(WS, "c_c_dust"), dueOn(WC, "c_c_dust"), dueOn(WS, "c_c_dust").map(d => plan(WS, d).c_c_dust)]);
    ok("every 7 days and every 10 days (Mop the kitchen, Dad's garage): the same days as after the chores break", ["c_b_mop", "d_garage"].every(id => J(dueOn(WS, id)) === J(dueOn(WC, id))), ["c_b_mop", "d_garage"].map(id => [dueOn(WS, id), dueOn(WC, id)]));
    ok("no hdrop_ and no plan \"— not done\" line for the break in either", ![WS, WC].some(W => W.bank().some(x => /^hdrop_/.test(x.id)) || W.rlog(["miss"]).some(x => /^miss_h_/.test(x.key))));
  }

  // ── G. a single break day ──
  console.log("G. a single break day (a one-day holiday, Wed 2027-01-13), short list + nothing is taken away  (" + secs() + ")");
  if (want("G")) { const cal = { holidays: { h1: { name: "Snow Day", date: "2027-01-13", pause: "school", lists: "short", stars: "earn" } } }, calP = { holidays: { h1: { name: "Snow Day", date: "2027-01-13", pause: "school" } } };
    const run = async (o) => { const W = await world(o); for (const d of days("2027-01-03", "2027-01-15")) { await W.at(d, 7, 0); await W.draw(d + " am"); if (d === "2027-01-13") W.wed = W.due(); await W.at(d, 20, 30); if (d !== "2027-01-13") await W.tickAll([]); await W.draw(d + " pm"); } W.sh = { start: "2027-01-13" }; return W; };
    const G = await run({ name: "one day", hol: SHORT, cal }), P = await run({ name: "one day plain", hol: SHORT, cal: calP }), C = await run({ name: "one day control", hol: SHORT, cal: calP, base: true });
    ok("that Wednesday shows only the holiday list (the cage, a Wednesday row off the list, is not on it)", J(G.wed.kid_a.chores.slice().sort()) === J(["Scoop the litter", "Unload the dishwasher"]) && G.wed.kid_a.chores.indexOf("Clean the cage") < 0 && P.wed.kid_a.chores.indexOf("Clean the cage") >= 0);
    ok("nothing done that day costs anything afterwards: no penalty line, no \"— not done\", no fallen stars on Thursday or Friday; the cage is not late", !G.bank().some(b => PEN.test(b.id)) && G.rlog(["miss", "zero", "amz"]).length === 0 && ["2027-01-14 am", "2027-01-14 pm", "2027-01-15 am", "2027-01-15 pm"].every(t => KIDS.every(k => G.html[t][k].indexOf(STRIKE) < 0)) && G.html["2027-01-14 am"].kid_a.indexOf("Clean the cage") < 0);
    ok("the same day with no pick is the control, byte for byte (database and every drawn list) — and there the whole lists show that day", same(P, C) && P.wed.kid_a.chores.indexOf("Clean the cage") >= 0 && J(P.wed) !== J(G.wed), same(P, C) ? "" : firstDiff(P, C));
    // ⏸ since the hub's review a short-list day is a BREAKSTAND day for the house plan's readers, so the days before it read as the days
    //   before a "chores" day do. On Sunday 01-10 (the first day of a new week) the 🔥 walk asks the plan's reader for last week's
    //   Wednesday by name, and the reader dates it this week's (01-13): BREAKSTAND's own chores day moves that 🔥 the same way (5, not 6).
    const CB = await run({ name: "one day chores control", hol: SHORT, cal: { holidays: { h1: { name: "Snow Day", date: "2027-01-13", pause: "chores" } } }, base: true }), before = days("2027-01-03", "2027-01-12");
    const diffs = (X, Y, f) => before.filter(d => [" am", " pm"].some(t => KIDS.some(k => f(X.html[d + t][k]) !== f(Y.html[d + t][k]))));
    ok("the days before it are what the days before a \"chores\" day are in the control (BREAKSTAND's reader), every list drawn through Tuesday evening", diffs(G, CB, x => x).length === 0, diffs(G, CB, x => x));
    ok("…and against the control with no pick they differ only in a 🔥 number (as BREAKSTAND's chores day does: noted, not changed here)", diffs(G, C, x => x.replace(/🔥 \d+/g, "🔥")).length === 0 && diffs(CB, C, x => x).length > 0, [diffs(G, C, x => x.replace(/🔥 \d+/g, "🔥")), diffs(CB, C, x => x)]);
  }

  // ── H. a family with the star rules off ──
  console.log("H. a family whose star rules are off (never chose)  (" + secs() + ")");
  if (want("H")) { const E = await replay({ name: "off earn", shape: "tue", starsOff: true, brk: { pause: "school", stars: "earn" } }), P = await replay({ name: "off plain", shape: "tue", starsOff: true, brk: { pause: "school" } }), C = await replay({ name: "off control", shape: "tue", starsOff: true, brk: { pause: "school" }, base: true });
    ok("the rules are off in these worlds (starsOff)", E.R("starsOff()") === true && P.R("starsOff()") === true && C.R("starsOff()") === true);
    ok("no pick = the control, byte for byte", same(P, C), same(P, C) ? "" : firstDiff(P, C));
    ok("none of the automatic rules ran in any of the three (no penalty line, no zero line, no fallen stars)", [E, P, C].every(W => !W.bank().some(b => PEN.test(b.id)) && W.rlog(["zero", "amz"]).length === 0 && inBreak(W).every(t => KIDS.every(k => W.html[t][k].indexOf(STRIKE) < 0))));
    ok("with the pick the bank is the control's bank, line for line (nothing more is paid, nothing is taken)", J(E.db.get("bank")) === J(C.db.get("bank")));
  }

  // ── I. a trip, and the old chores / all breaks ──
  console.log("I. a trip and the old picks: identical to the control  (" + secs() + ")");
  for (const [name, brk] of (!want("I") ? [] : [["a trip", { pause: "trip", home: "2027-01-26", easy: 2 }], ["Morning and bedtime only (chores)", { pause: "chores" }], ["Nothing (all)", { pause: "all" }]])) {
    const N = await replay({ name: name + " now", shape: "tue", hol: SHORT, brk }), C = await replay({ name: name + " control", shape: "tue", hol: SHORT, brk, base: true });
    ok(name + ": the whole replay — database and every drawn list — is the control's, byte for byte (rows carrying the 🎄 switch included)", same(N, C), same(N, C) ? "" : firstDiff(N, C));
  }

  try { fs.unlinkSync(CONTROL_PATH); } catch (e) { }
  console.log("\n" + pass + " passed, " + fail + " failed  (" + secs() + ")");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("CRASH", e && e.stack || e); try { fs.unlinkSync(CONTROL_PATH); } catch (x) { } process.exit(1); });

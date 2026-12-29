/*
 * ⏸ BREAKSTAND — the house plan stands down on a chores break, as it already does on a trip's away day (her "Yes, build it" 2026-12-03
 * to the hub's "Should the plan also stop house chores on a 'School + chores' break?"; her words: "disney is a trip where chores wouldnt
 * be done while on the trip but hygeine would"). index.html BREAKSTAND (+ two marked lines in HOUSEENG, one each in hdOv, hdEnsure,
 * hdRtSteps, hdDerivePerson, hdCleanRows); house.js hpOv, 🔴 Now's reader and BREAKSTAND_UI (the plain "Chores paused" lines).
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on a made-up family (kid_a … kid_d, Mom, Dad) with a household
 * table (Take over on, the plan ON, roomy limits so every chore fits), the plan's weeks moved to January 2027 so the missed-chores rules
 * are in force. A made-up 10-day break "Snow Week": Tue 2027-01-19 → Thu 01-28; the day before is Mon 01-18, the first day after Fri 01-29.
 * "The app before" = this tree with BREAKSTAND taken out (test_fixtures/plan_break_standdown_out.js) — before the merge that was origin/main byte for byte.
 *   0. the marks: one block per file, every piece marked or typeof-guarded; taken out = the app before (and = origin/main when git has it).
 *   a. pause "chores": no plan built or stored on any break day, nothing of the plan's on any list (kids, Mom, Dad; the Morning list's
 *      house chore too; health and animal rows stay), with "👪 Grown-ups take a turn" off and on.
 *   b. the same for pause "all".
 *   c. pause "school" and a record with no pause: every stored day identical to the world with no break.
 *   d. a trip (away, home, easy days): every stored day, the click-off log and the bank identical to the app before.
 *   e. the day before, the first day after and the week after: nothing late, carried, waiting, dropped or skipped because of the break;
 *      every plan from the day before to a week after is the plan of a world with no break where every chore was done every day
 *      (daily, set-day and every-N chores alike).
 *   f. the look-ahead (hpRun, 29 days) made two days before agrees with what is built, day by day across the break; the 📅 Schedule,
 *      👤 By person (preview), 🔭 Tomorrow and today's stored-plan card say "Chores paused" in plain words where a day is empty.
 *   g. a holiday and a vacation overlapping (holiday first, as rtDailyCalOff); a one-day break; a break saved mid-day after today's
 *      plan was built (today's plan stays, as when a trip starts on a built day; nothing of it is owed afterwards).
 *   h. no break in range: 60 stored days and every Household tab byte-identical to the app before (also with a chores break far away).
 *   i. an older page: this house.js with the app before's index.html draws every Household tab, as the app before draws it.
 * No real family's names or dates.   run: node test_plan_break_standdown.js      (BS_INDEX / BS_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const BS = require(path.join(__dirname, "test_fixtures", "plan_break_standdown_out.js"));
const INDEX = process.env.BS_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HJS = fs.readFileSync(process.env.BS_HOUSE || path.join(__dirname, "house.js"), "utf8");
const B_SRC = BS.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), B_HJS = BS.out(fs.readFileSync(path.join(__dirname, "house.js"), "utf8"));
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"];
const B0 = "2027-01-19", B1 = "2027-01-28", EVE = "2027-01-18", FIRST = "2027-01-29", WEEK = add(FIRST, 6), FROM = "2027-01-11";
const BASE_PATH = path.join(os.tmpdir(), "plan_break_standdown_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const ONE = require("./test_fixtures/one_setup_out.js");   // 🧭 ONESETUP (2026-12-27) asks brkPaused too, guarded: left out of these two counts
const nA = s => count(s, "/*BRKSTAND*/"), nZ = s => count(s, "/*BRKSTAND_*/");
ok("index.html: one BREAKSTAND block, after TRIPMODE_END; every /*BRKSTAND*/ closed", count(SRC, "// ⏸ BREAKSTAND_START") === 1 && count(SRC, "// BREAKSTAND_END") === 1 && SRC.indexOf("// TRIPMODE_END") < SRC.indexOf("// ⏸ BREAKSTAND_START") && nA(SRC) === nZ(SRC) && nA(SRC) === 10, [nA(SRC), nZ(SRC)]);   // 7 + 1: 🎄 HOLHOME's widening of brkStandR / brkRuns (a short-list day stands the plan down too) goes with BREAKSTAND
ok("house.js: one BREAKSTAND_UI block; every /*BRKSTAND*/ closed", count(HJS, "// BREAKSTAND_UI_START") === 1 && count(HJS, "// BREAKSTAND_UI_END") === 1 && nA(HJS) === nZ(HJS) && nA(HJS) === 10, [nA(HJS), nZ(HJS)]);
ok("taken out, nothing of it is left (index.html)", !/BRKSTAND|BREAKSTAND|brkPaused|brkRuns|brkStandR|brkHdOv|restOv|BRK_EMPTY/.test(ONE.out(B_SRC)));
ok("taken out, nothing of it is left (house.js)", !/BRKSTAND|BREAKSTAND|brkPaused|brkRuns|brkStandR|hbrk/.test(B_HJS));
{ let G = null; try { const cp = require("child_process"), mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    G = { idx: cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), hjs: cp.execSync("git show " + mb + ":house.js", { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(), mb }; } catch (e) { G = null; }
  // Hub fix 2026-12-03 (her "Yes, fix it"): this check only means something BEFORE the merge. Once BREAKSTAND is on main, the merge
  // base holds BREAKSTAND itself, so "taken out = origin/main" can never be true again and failed on main for good. The test's
  // real baseline is this tree with BREAKSTAND taken out (B_SRC / B_HJS above); this git check now runs only while main lacks it.
  if (G && /BREAKSTAND_START/.test(G.idx)) console.log("  (BREAKSTAND is already on main: the before-the-merge byte check is skipped; the baseline is this tree minus BREAKSTAND)");
  else if (G && !process.env.BS_INDEX && !process.env.BS_HOUSE) { ok("index.html taken out = origin/main (merge base " + G.mb.slice(0, 8) + ") byte for byte", B_SRC === G.idx); ok("house.js taken out = origin/main byte for byte", B_HJS === G.hjs); }
  else console.log("  (no git here, or a copy under test: the byte-for-byte check against origin/main is skipped)"); }
{ const blk = SRC.slice(SRC.indexOf("// ⏸ BREAKSTAND_START"), SRC.indexOf("// BREAKSTAND_END"));
  ok("the block writes nothing (no db, no storage, no timer)", !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval|\.set\(|\.update\(/.test(blk.replace(/\/\/[^\n]*/g, "")));
  ok("only pause \"chores\" or \"all\" stands the plan down; the first record on the day decides; no pause = \"school\"", /if\(x\.p==="chores"\|\|x\.p==="all"\) r=\{name:x\.name,pause:x\.p\}; break;/.test(blk) && /p:v\.pause\|\|"school"/.test(blk) && /\[C\.holidays,C\.vacations\]/.test(blk));
  const hooks = ONE.out(SRC).split("\n").filter(l => /brkPaused\(|brkHdOv\(|brkStandR\(/.test(l) && l.indexOf("function brk") < 0 && !/^\/\//.test(l.trim())).filter(l => blk.indexOf(l) < 0);
  ok("every hook outside the block is typeof-guarded (7 lines: ✕ today has one, FSDAY's Pick a day one)", hooks.length === 7 && hooks.every(l => /typeof (brkPaused|brkHdOv|brkStandR)==="function"/.test(l)), hooks.length);
  const hh = HJS.split("\n").filter(l => /brkRunsOv\(|brkStandR\(|hbrk(Of|Line|Box|WeekRow)\(/.test(l) && !/^function hbrk/.test(l));
  ok("house.js: every use of an index.html piece or a BREAKSTAND_UI helper is typeof-guarded", hh.every(l => (l.match(/brkRunsOv\(|brkStandR\(/g) || []).length <= (l.match(/typeof (brkRunsOv|brkStandR)==="function"/g) || []).length && (!/hbrk(Of|Line|Box|WeekRow)\(/.test(l) || /typeof hbrk(Of|Line|Box|WeekRow)==="function"/.test(l))), hh.length);
  ok("the engine stays one pure function: restOv reads only what is passed in", /function restOv\(table,s,ov\)\{/.test(SRC) && !/calendarData|brkPaused|householdData/.test(SRC.slice(SRC.indexOf("function restOv("), SRC.indexOf("const RANK={daily:1"))));
  ok("no 🔀 anywhere in index.html; no em dash in the new words", SRC.indexOf("\u{1F500}") < 0 && !/—/.test((HJS.slice(HJS.indexOf("// BREAKSTAND_UI_START"), HJS.indexOf("// BREAKSTAND_UI_END")) + (HJS.match(/\/\*BRKSTAND\*\/(?:(?!\/\*BRKSTAND)[\s\S])*?\/\*BRKSTAND_\*\//g) || []).join("\n")).replace(/\/\/[^\n]*/g, ""))); }

// ── the engine alone: now and before ──
const engOf = s => { const w = {}; vm.createContext(w); const a = s.indexOf("// HOUSEENG_START"), b = s.indexOf("// HOUSEENG_END"); vm.runInContext(s.slice(a, b) + "\nthis.HouseEng=HouseEng;", w); return w.HouseEng; };
const E = engOf(SRC), E0 = engOf(B_SRC);

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
function tree(o) {
  o = o || {}; const fx = JSON.parse(J(FX.db));
  Object.values(fx.curriculum.lessons).forEach(L => Object.values(L).forEach(l => { if (l && l.date) l.date = add(l.date, 56); }));   // Wk 1 = Mon 2027-01-04
  fx.household = HW.household("on");
  const jb = fx.household.jobs;
  jb.c_c_dust = K({ label: "Dust the shelves", emoji: "🪶", who: "kid_c", slot: "chores", cad: "3d", minutes: 5, pts: 5, lastDone: "2027-01-10", order: 3 });
  jb.m_oven = K({ label: "Clean the oven", who: "mom", slot: "", cad: "14d", minutes: 15, lastDone: "2027-01-12", src: { kind: "momChore", id: "oven" }, order: 2 });
  jb.d_car = K({ label: "Wash the car", who: "dad", slot: "", cad: "wk:5", area: "pickup", minutes: 20, src: { kind: "dadChore", id: "car" }, order: 1 });
  jb.d_garage = K({ label: "Sweep the garage", who: "dad", slot: "", cad: "10d", minutes: 10, lastDone: "2027-01-15", src: { kind: "dadChore", id: "garage" }, order: 2 });
  jb.c_b_mop.lastDone = "2027-01-11";
  Object.keys(fx.household.people).forEach(w => { fx.household.people[w] = { school: w === "kid_d" ? 0 : 120, weekend: w === "kid_d" ? 0 : 120 }; });
  if (o.gu) fx.household.meta.grownupHelp = { on: true, every: 5 };
  fx.calendar.coops = {}; fx.calendar.holidays = {}; fx.calendar.vacations = {};
  if (o.brk) { const b = Object.assign({ name: "Snow Week", start: B0, end: B1 }, o.brk); if (b.pause === null) delete b.pause; fx.calendar[o.coll || "vacations"] = { v1: b }; }
  if (o.cal) Object.assign(fx.calendar, JSON.parse(J(o.cal)));
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2027, 0, 3, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20270119; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: o.name || "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? BASE_PATH : INDEX, globals: { Math: M } });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  vm.runInContext(o.base && !o.newHouse ? B_HJS : HJS, A.ctx, { filename: "house.js" });
  const W = { A, db, clock, sched, o, R: e => A.run(e) };
  W.at = async (iso, h, m) => { await sched.run(clock.now); const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime();
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); try { A.run("typeof hdTick==='function'&&hdTick()"); } catch (e) { } await sched.run(clock.now + 5000); A.run('tab="kids"; day=_todayDay;'); };
  // every kid ticks every row due (or late) today on their own lists; Mom and Dad tick every row on theirs
  W.tickAll = async () => { A.run('haMomOff(); tab="kids"; day=_todayDay;');
    for (const k of KIDS) {
      const morn = JSON.parse(A.run('JSON.stringify((function(){ return morningDueIdx("' + k + '",day).filter(function(i){ return !mStepDoneOn("' + k + '",day,i); }); })())'));
      for (const i of morn) { A.run('toggleMorningStep("' + k + '",' + i + ')'); await sched.run(clock.now + 300); }
      for (const sl of ["afternoon", "chores", "evening"]) {
        const due = JSON.parse(A.run('JSON.stringify((function(){ var s=rtStepsFor("' + sl + '","' + k + '")||[]; return s.map(function(st,i){ return i; }).filter(function(i){ return rtDueOrLate("' + sl + '","' + k + '",day,i,s[i])&&!rtDoneOn("' + sl + '","' + k + '",day,i); }); })())'));
        for (const i of due) { A.run('toggleRtStep("' + sl + '","' + k + '",' + i + ')'); await sched.run(clock.now + 300); }
      }
    }
    A.run("haMomOn()");
    for (const [w, all, done, tog] of [["mom", "mcAll", "mcDoneOn", "mcToggle"], ["dad", "dcAll", "dcDoneOn", "dcToggle"]]) {
      const ks = JSON.parse(A.run('JSON.stringify((function(){ var L=' + all + '(), t=_todayStr(); return Object.keys(L).filter(function(k){ return k.charAt(0)!=="_"&&L[k]&&cadDueOn(L[k].cad||"daily",_todayDay)&&!' + done + '(t,k); }); })())'));
      for (const k of ks) { A.run(tog + '(' + J(k) + ')'); await sched.run(clock.now + 300); } }
    await sched.run(clock.now + 3000); };
  W.hd = iso => db.get("houseDay/" + iso) || null;
  W.plan = iso => { const r = W.hd(iso); const o = {}; Object.keys((r && r.plan) || {}).sort().forEach(id => { const x = r.plan[id]; o[id] = { who: x.who, k: x.k, late: x.late || 0, mins: x.mins, from: x.from || "", sk: x.sk || 0 }; }); return o; };
  W.stored = iso => { const r = W.hd(iso); if (!r) return null; const o = {}; ["plan", "over", "miss", "wait", "grabs", "skip", "done"].forEach(k => { if (r[k]) o[k] = r[k]; }); if (o.done) { o.done = JSON.parse(J(o.done)); Object.values(o.done).forEach(d => { delete d.at; delete d.ts; }); } return o; };
  W.bank = () => { const b = db.get("bank") || {}, o = []; Object.keys(b).forEach(k => Object.keys((b[k] || {}).adjustments || {}).forEach(id => o.push(Object.assign({ kid: k, id }, b[k].adjustments[id])))); return o; };
  W.rlog = acts => { const L = db.get("routineLog") || {}, o = []; Object.keys(L).forEach(k => Object.keys(L[k] || {}).forEach(w => Object.keys(L[k][w] || {}).forEach(d => Object.keys(L[k][w][d] || {}).forEach(key => { const r = L[k][w][d][key]; if (r && acts.indexOf(r.act) >= 0) o.push({ kid: k, wk: w, day: d, key, act: r.act, label: r.label }); })))); return o; };
  // what is on everyone's lists today: kids' four lists (a house chore the plan hands out, shown; a plan row), Mom's and Dad's
  W.onLists = () => JSON.parse(A.run('JSON.stringify((function(){ var J=hhJobs(), out={kids:[],grown:[],keep:[]}; ROSTER.forEach(function(k){ ["morning","afternoon","chores","evening"].forEach(function(s){ var raw=rtStepsFor(s,k,true)||[], d=rtStepsFor(s,k,false,_todayDay)||[];'
    + ' d.forEach(function(st,i){ if(!st) return; var rw=raw[i], j=rw&&rw._hh&&J[rw._hh]; if(st.house) out.kids.push(k+" "+s+" plan "+st.label); else if(j&&hdManaged(j)&&st.cad!=="none") out.kids.push(k+" "+s+" row "+st.label); else if(st.cad!=="none") out.keep.push(k+" "+s+" "+st.label); }); }); });'
    + ' [["mom",mcAll()],["dad",dcAll()]].forEach(function(x){ Object.keys(x[1]).forEach(function(key){ var c=x[1][key]; if(key.charAt(0)==="_"||!c) return; var id=Object.keys(J).find(function(y){ return J[y].who===x[0]&&((J[y].src&&J[y].src.id)||y)===key; }); if(c.hd||(id&&hdManaged(J[id]))) out.grown.push(x[0]+" "+c.label); }); });'
    + ' return out; })())'));
  return W;
}
// a replay: every day from FROM to `to`: built at 7:00, lists read at 8:00, everything ticked at 20:30 (except days in `quiet`)
async function replay(o, to, each) {
  const W = await world(o); W.lists = {};
  for (const d of days(FROM, to)) {
    await W.at(d, 7, 0); W.lists[d] = W.onLists(); if (each) await each(W, d);
    if (!(o.quiet && o.quiet(d))) { await W.at(d, 20, 30); await W.tickAll(); }
  }
  return W;
}
const inBrk = d => d >= B0 && d <= B1;
const PEN = /^(cdrop_|czero_|hdrop_|camz_)/;

(async function () {
  const T0 = Date.now();
  // ── the engine, alone ──
  console.log("engine: ov.rest");
  { const W0 = await world({ name: "eng" }); const T = W0.db.get("household/jobs"), P = JSON.parse(W0.R("JSON.stringify(hdPeople())")), ov0 = JSON.parse(W0.R("JSON.stringify(hdOv(_todayStr()))"));
    const ov = Object.assign({}, ov0, { carry: [], lastDone: {} }); delete ov.rest;
    ok("no ov.rest: 60 days identical to the app before (missed-chores mode)", J(E.run({ jobs: T }, "2027-01-04", 60, P, ov)) === J(E0.run({ jobs: T }, "2027-01-04", 60, P, ov)));
    const ovm = Object.assign({}, ov); delete ovm.missed;
    ok("no ov.rest: 60 days identical to the app before (the old mode)", J(E.run({ jobs: T }, "2026-11-16", 60, P, ovm)) === J(E0.run({ jobs: T }, "2026-11-16", 60, P, ovm)));
    ok("an empty or broken ov.rest changes nothing", J(E.run({ jobs: T }, "2027-01-04", 40, P, Object.assign({}, ov, { rest: [] }))) === J(E0.run({ jobs: T }, "2027-01-04", 40, P, ov)) && J(E.run({ jobs: T }, "2027-01-04", 40, P, Object.assign({}, ov, { rest: [null, { s: "x" }, {}] }))) === J(E0.run({ jobs: T }, "2027-01-04", 40, P, ov)));
    const rest = [{ s: B0, e: B1, name: "Snow Week" }], r = E.run({ jobs: T }, "2027-01-11", 29, P, Object.assign({}, ov, { rest })), r0 = E0.run({ jobs: T }, "2027-01-11", 29, P, ov);
    ok("a rest day hands out nothing: no plan, no overflow, no carry, 0 of 0 minutes, its name", r.filter(p => inBrk(p.iso)).every(p => !Object.keys(p.plan).length && !p.over.length && !p.carryOut.length && p.rest === "Snow Week" && Object.values(p.limit).every(x => x === 0) && J(p.wait) === "[]"));
    ok("the days before it are the app before's", J(r.filter(p => p.iso < B0)) === J(r0.filter(p => p.iso < B0)));
    ok("the run hands out again after it", Object.keys(r.find(p => p.iso === FIRST).plan).length > 5);
    const st = (p, id) => p.plan[id] ? p.plan[id].late : null;
    ok("every-N after it: a turn that fell inside counts as done on its last turn there (3d dust: due again 3 days after its last turn inside)", (function () { const L = r.filter(p => p.iso > B1 && p.plan.c_c_dust).map(p => p.iso)[0]; const lastIn = days(B0, B1).filter(d => r.find(p => p.iso === add(d, 3))); return L && (L === FIRST || L === add(FIRST, 1) || L === add(FIRST, 2)) && st(r.find(p => p.iso === L), "c_c_dust") === 0; })());
    ok("…and no every-N chore is late on the first day after", Object.values(r.find(p => p.iso === FIRST).plan).every(x => !(x.late > 0)), r.find(p => p.iso === FIRST).plan);
    ok("the engine is pure: the input is not changed", (function () { const o = Object.assign({}, ov, { rest: [{ s: B0, e: B1 }], lastDone: { c_c_dust: "2027-01-18" } }), s0 = J(o), t0 = J(T); E.day({ jobs: T }, FIRST, P, o); return J(o) === s0 && J(T) === t0; })());
    ok("a rest day: the same input gives the same answer", J(E.day({ jobs: T }, B0, P, Object.assign({}, ov, { rest }))) === J(E.day({ jobs: T }, B0, P, Object.assign({}, ov, { rest })))); }

  // ── a + b + c + e: the replays ──
  const RUN = {};
  RUN.none = await replay({ name: "none" }, WEEK);
  RUN.chores = await replay({ name: "chores", brk: { pause: "chores" }, quiet: inBrk }, WEEK);
  RUN.all = await replay({ name: "all", brk: { pause: "all" }, quiet: inBrk }, add(FIRST, 1));
  RUN.choresGu = await replay({ name: "chores gu", brk: { pause: "chores" }, gu: true, quiet: inBrk }, add(FIRST, 1));
  RUN.noneGu = await replay({ name: "none gu", gu: true }, EVE);
  RUN.school = await replay({ name: "school", brk: { pause: "school" } }, add(FIRST, 1));
  RUN.nopause = await replay({ name: "no pause", brk: { pause: null } }, add(FIRST, 1));
  RUN.holChores = await replay({ name: "holiday chores", coll: "holidays", brk: { pause: "chores" }, quiet: inBrk }, FIRST);
  console.log("  (replays done in " + Math.round((Date.now() - T0) / 1000) + " s)");

  for (const [nm, W, Wc] of [["pause \"chores\"", RUN.chores, RUN.none], ["pause \"all\"", RUN.all, RUN.none], ["pause \"chores\", 👪 Grown-ups take a turn on (every 5)", RUN.choresGu, RUN.noneGu], ["pause \"chores\" saved as a holiday", RUN.holChores, RUN.none]]) {
    console.log((nm.indexOf("all") >= 0 ? "b. " : "a. ") + nm + ": nothing on any break day");
    const bd = days(B0, B1);
    ok("no houseDay/<day> on any of the 10 break days (nothing stored at all)", bd.every(d => W.hd(d) === null), bd.filter(d => W.hd(d) !== null));
    ok("the day before, the plan was built and stored as always", Object.keys(W.plan(EVE)).length > 5 && W.hd(EVE).built && W.hd(EVE).built.ok > 0);
    ok("nothing of the plan's on any kid's list on a break day (no plan row, no house chore of the plan's)", bd.every(d => W.lists[d].kids.length === 0), bd.map(d => W.lists[d].kids).find(x => x.length));
    ok("nothing of the plan's on Mom's or Dad's list on a break day", bd.every(d => W.lists[d].grown.length === 0), bd.map(d => W.lists[d].grown).find(x => x.length));
    if (nm.indexOf("all") < 0) ok("hygiene and animals still on the Morning list (Brush teeth, Feed the fish); \"Make your bed\" (a house chore on it) is not", bd.every(d => W.lists[d].keep.indexOf("kid_a morning Brush teeth") >= 0 && W.lists[d].keep.indexOf("kid_a morning Feed the fish") >= 0 && W.lists[d].keep.join("|").indexOf("Make your bed") < 0), W.lists[B0].keep);
    ok("the day before, the lists had the plan's rows (the check bites)", Wc.lists[EVE].kids.length > 3 && W.lists[EVE].kids.length > 3 && W.lists[EVE].grown.length >= 2, [W.lists[EVE].kids.length, W.lists[EVE].grown]);
    ok("the world with no break builds a plan on every one of those days", bd.every(d => Object.keys(RUN.none.plan(d)).length > 3));
    const pen = W.bank().filter(b => PEN.test(b.id) && b.id.indexOf("hdrop_") === 0), miss = W.rlog(["miss"]).filter(x => /^miss_h_/.test(x.key));
    ok("no house-plan drop (hdrop_) in the bank and no plan \"— not done\" line anywhere", pen.length === 0 && miss.length === 0, [pen, miss]);
  }
  console.log("a. the plan builder itself, on a break day: hdEnsure returns before its claim");
  { const W = RUN.chores; await W.at(B0, 9, 0); const m = W.db.log.length; W.R("_hdBusy={}; hdEnsure(); hdEnsure();"); await W.sched.run(W.clock.now + 5000);
    ok("hdEnsure on a break day writes nothing (no claim, no plan)", W.db.log.slice(m).filter(e => /houseDay/.test(J(e))).length === 0 && W.hd(B0) === null);
    ok("brkPaused(today) names the break; the kids' Afternoon and Chores lists are off as before (rtDailyCalOff)", J(JSON.parse(W.R("JSON.stringify(brkPaused(_todayStr()))"))) === J({ name: "Snow Week", pause: "chores" }) && W.R('rtDailyCalOff("chores",_todayStr())&&rtDailyCalOff("afternoon",_todayStr())&&!rtDailyCalOff("morning",_todayStr())&&!rtDailyCalOff("evening",_todayStr())') === true); }

  console.log("c. pause \"school\" and a record with no pause: every stored day = the world with no break");
  for (const [nm, W] of [["pause \"school\"", RUN.school], ["no pause saved", RUN.nopause]]) {
    const ds = days(FROM, add(FIRST, 1)), diff = ds.filter(d => J(W.stored(d)) !== J(RUN.none.stored(d)));
    ok(nm + ": houseDay identical on all " + ds.length + " days (plan, over, miss, wait, grabs, done)", diff.length === 0, diff);
    ok(nm + ": the lists on every break day are the no-break world's (the plan's rows there)", days(B0, B1).every(d => J(W.lists[d]) === J(RUN.none.lists[d])), days(B0, B1).find(d => J(W.lists[d]) !== J(RUN.none.lists[d])));
    ok(nm + ": brkPaused is null on every day", days(B0, B1).every(d => W.R("brkPaused(" + J(d) + ")") === null)); }

  console.log("e. the day before, the first day after and the week after: nothing owed for the break");
  { const W = RUN.chores, C = RUN.none, after = days(FIRST, WEEK);
    const st = W.stored(FIRST) || {};
    ok("the first day after (" + FIRST + "): built", Object.keys(st.plan || {}).length > 5);
    ok("…no row late, no row skipped (sk), nothing waiting, nothing dropped (miss), nothing over", Object.values(st.plan).every(x => !(x.late > 0) && !(x.sk > 0)) && !st.wait && !st.miss && !st.over, st);
    ok("…every row came due that day (since = the day): nothing carried from before or during the break", Object.values(st.plan).every(x => x.since === FIRST), Object.entries(st.plan).filter(([, x]) => x.since !== FIRST));
    ok("the week after: no row late, skipped, waiting or dropped on any day", after.every(d => { const s = W.stored(d) || {}; return Object.values(s.plan || {}).every(x => !(x.late > 0) && !(x.sk > 0)) && !s.wait && !s.miss; }), after.filter(d => { const s = W.stored(d) || {}; return !(Object.values(s.plan || {}).every(x => !(x.late > 0) && !(x.sk > 0)) && !s.wait && !s.miss); }));
    const cmp = days(FROM, WEEK).filter(d => !inBrk(d)), diff = cmp.filter(d => J(W.plan(d)) !== J(C.plan(d)));
    ok("every plan from " + FROM + " to the week after (break days aside) = the world with no break where every chore was done every day", diff.length === 0, diff.map(d => [d, W.plan(d), C.plan(d)]).slice(0, 1));
    const kinds = { daily: 0, set: 0, every: 0 }; cmp.filter(d => d >= FIRST).forEach(d => Object.values(W.plan(d)).forEach(x => { kinds[x.k] = (kinds[x.k] || 0) + 1; }));
    ok("…and those days have daily, set-day and every-N chores in them: " + J(kinds), kinds.daily > 20 && kinds.set > 1 && kinds.every > 2);
    const due = (id) => after.filter(d => W.plan(d)[id]);
    ok("set-day: Vacuum the den (Mon, Thu) is on its own days only after the break, none carried", J(due("c_a_vac")) === J(after.filter(d => [0, 3].includes((new Date(d + "T12:00:00").getDay() + 6) % 7))), due("c_a_vac"));
    ok("set-day: Wash the car (Sat; Sat 01-23 fell in the break) is on Sat 01-30 only", J(due("d_car")) === J(["2027-01-30"]), due("d_car"));
    ok("every 3 days: Dust the shelves (turns 01-19, 01-22, 01-25, 01-28 in the break) is due 01-31 and 02-03, not on the first day", J(due("c_c_dust")) === J(["2027-01-31", "2027-02-03"]), due("c_c_dust"));
    ok("every 7 days: Mop the kitchen (done 01-18, turn 01-25 in the break) is due 02-01, on time", J(due("c_b_mop")) === J(["2027-02-01"]) && W.plan("2027-02-01").c_b_mop.late === 0, due("c_b_mop"));
    ok("every 10 days, Dad: Sweep the garage (turn 01-25 in the break) is due 02-04", J(due("d_garage")) === J(["2027-02-04"]), due("d_garage"));
    ok("every 14 days, Mom: Clean the oven (turn 01-26 in the break) is not due in the week after", due("m_oven").length === 0 && C.plan("2027-01-26").m_oven, due("m_oven"));
    ok("the daily chores are all there on the first day, as on an ordinary day", ["c_a_dishes", "c_b_bath", "c_c_toys", "c_c_beds", "m_fridge", "d_trash", "c_a_morn"].every(id => W.plan(FIRST)[id]), Object.keys(W.plan(FIRST)));
    ok("the lists on the first day after have the plan's rows again", W.lists[FIRST].kids.length > 3 && W.lists[FIRST].grown.length >= 2);
    const g = RUN.choresGu.stored(FIRST) || {};
    ok("👪 grown-ups on: the first day after, nothing late, skipped, waiting or dropped either", Object.keys(g.plan || {}).length > 5 && Object.values(g.plan).every(x => !(x.late > 0) && !(x.sk > 0)) && !g.wait && !g.miss, g);
    ok("…and nothing of the kids' went to a grown-up because of the break (no row moved from a kid on the first day)", Object.values(g.plan || {}).every(x => !x.from || !KIDS.includes(x.from) || (RUN.none.plan(FIRST)[Object.keys(g.plan).find(id => g.plan[id] === x)] || {}).from === x.from));
    const s0 = RUN.chores.stored(EVE), c0 = RUN.none.stored(EVE);
    ok("the day before: stored exactly as in the world with no break", J(s0) === J(c0)); }

  // ── f. the look-ahead agrees with what is built ──
  console.log("f. the look-ahead (hpRun, 29 days) agrees with what gets built, day by day across the break");
  { let run = null; const H = {};
    const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId="";';
    const draw = (W, v, pre) => { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + (pre || "") + ' hhView="' + v + '";'); W.R('renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
    const mode = (W, m) => W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"' + m + '",on:"2026-11-09"}}); _hpMemo=null;');
    const W = await replay({ name: "look", brk: { pause: "chores" }, quiet: inBrk }, add(FIRST, 9), async (W, d) => {
      if (d === "2027-01-17") { run = JSON.parse(W.R('JSON.stringify(hpRun().map(function(p){ var o={}, J=hhJobs(); Object.keys(p.plan).forEach(function(id){ if(p.plan[id].house&&hdManaged(J[id])) o[id]=p.plan[id].who; }); var q={}; Object.keys(o).sort().forEach(function(k){ q[k]=o[k]; }); o=q; return {iso:p.iso,plan:o,rest:p.rest||"",over:p.over.length}; }))'));
        draw(W, "person", 'hpSel="kid_a"; hwKey=""; hwWk=0; hwDay="";'); W.R("hwWeek(1)"); H.week = draw(W, "person", 'hpSel="kid_a";');
        W.R('hwDay="2027-01-20"'); H.open = draw(W, "person", 'hpSel="kid_a";'); W.R("hwDay=''; hwWk=0;"); }
      if (d === EVE) { mode(W, "preview"); H.pWeek = draw(W, "person", 'hpSel="kid_b"; hwKey=""; hwWk=0;'); H.tom = W.R("hpTomorrowHTML()"); H.rooms = draw(W, "rooms"); mode(W, "on"); }
      if (d === B0) { H.on = draw(W, "person", 'hpSel="mom"; hwKey=""; hwWk=0;'); H.today = draw(W, "today"); mode(W, "preview"); H.pToday = draw(W, "person", 'hpSel="kid_b";'); mode(W, "off"); H.off = draw(W, "person", 'hpSel="kid_b";') + draw(W, "rooms"); mode(W, "on"); }
    });
    const built = d => { const o = {}; Object.entries(W.plan(d)).forEach(([id, x]) => { o[id] = x.who; }); return o; };
    const span = run.map(p => p.iso).filter(d => d <= add(FIRST, 9));
    ok("the run made 01-17 covers 01-17 … " + span[span.length - 1] + " (the break and 10 days after it)", span[0] === "2027-01-17" && span.length >= 22);
    ok("every break day in the run: no house chore, nothing over, named \"Snow Week\"", run.filter(p => inBrk(p.iso)).length === 10 && run.filter(p => inBrk(p.iso)).every(p => !Object.keys(p.plan).length && !p.over && p.rest === "Snow Week"));
    const bad = span.filter(d => inBrk(d) ? W.hd(d) !== null : J(built(d)) !== J(run.find(p => p.iso === d).plan));
    ok("each day: what was built = what the look-ahead said (who gets which chore the plan hands out); break days: nothing built, nothing shown", bad.length === 0, bad.map(d => [d, built(d), run.find(p => p.iso === d)]).slice(0, 1));
    ok("📅 Schedule, the break's week (Mon 01-18 … Sun 01-24): the 6 break days' boxes say \"⏸ Chores paused\"", count(H.week, "⏸ Chores paused</div>") === 6, count(H.week, "⏸ Chores paused</div>"));
    ok("📅 an open break day: \"Chores paused: Snow Week. The plan gives no house chores on this day.\" (no \"Nothing on this day.\")", H.open.indexOf("⏸ Chores paused: Snow Week. The plan gives no house chores on this day.") >= 0 && H.open.indexOf("Nothing on this day.") < 0);
    ok("✅ The plan is on, today a break day: \"No plan today: chores are paused for Snow Week. Nothing is owed for these days.\" (not \"being made\")", H.on.indexOf("⏸ No plan today: chores are paused for Snow Week. Nothing is owed for these days.") >= 0 && H.on.indexOf("Today’s plan is being made") < 0);
    ok("📅 Today tab draws on a break day (no error)", H.today.length > 200);
    ok("👤 By person (preview), This week from the day before: the 6 break days in it read \"⏸ Chores paused · Snow Week\"", count(H.pWeek, "⏸ Chores paused · Snow Week</span>") === 6, count(H.pWeek, "⏸ Chores paused · Snow Week</span>"));
    ok("🔭 Tomorrow would look like this (tomorrow the first break day): \"No house chores tomorrow: chores are paused for Snow Week.\"", H.tom.indexOf("⏸ No house chores tomorrow: chores are paused for Snow Week.") >= 0 && H.tom.indexOf("Would go to Up for Grabs") < 0, H.tom.slice(0, 600));
    ok("…and the room pages draw it (🗺 Rooms, preview)", H.rooms.length > 200);
    ok("👤 By person (preview), Today on a break day: \"No house chores today: chores are paused for Snow Week.\"", H.pToday.indexOf("⏸ No house chores today: chores are paused for Snow Week.") >= 0 && H.pToday.indexOf("No house chores for them today.") < 0);
    ok("plan off: no \"Chores paused\" line anywhere (the plan's own words only while it is on or previewed)", H.off.indexOf("Chores paused") < 0 && H.off.indexOf("chores are paused") < 0); }

  // ── d. a trip: identical to the app before ──
  console.log("d. a trip (away, home, easy days): identical to the app before");
  { const trip = { pause: "trip", home: "2027-01-26", easy: 2 }, to = add(B1, 4);
    const N = await replay({ name: "trip now", brk: trip, quiet: d => d >= B0 && d <= "2027-01-26" }, to), O = await replay({ name: "trip before", base: true, brk: trip, quiet: d => d >= B0 && d <= "2027-01-26" }, to);
    const ds = days(FROM, to), diff = ds.filter(d => J(N.stored(d)) !== J(O.stored(d)));
    ok("every stored day " + FROM + " … " + to + " (away, home, easy, after) = the app before's", diff.length === 0, diff);
    ok("the lists on every day = the app before's", ds.every(d => J(N.lists[d]) === J(O.lists[d])), ds.find(d => J(N.lists[d]) !== J(O.lists[d])));
    ok("the click-off log's misses and the bank = the app before's", J(N.rlog(["miss", "zero", "amz"])) === J(O.rlog(["miss", "zero", "amz"])) && J(N.bank().map(b => [b.kid, b.id, b.amount])) === J(O.bank().map(b => [b.kid, b.id, b.amount])));
    ok("the trip's away days built nothing (as before) and brkPaused never names a trip day", days(B0, "2027-01-26").every(d => N.hd(d) === null) && ds.every(d => N.R("brkPaused(" + J(d) + ")") === null)); }

  // ── g. overlaps, a one-day break, a break saved mid-day ──
  console.log("g. a holiday and a vacation overlapping; a one-day break; a break saved mid-day");
  { const W = await world({ name: "edges" });
    const agree = (cal, ds) => { W.R("calendarData.holidays=" + J(cal.holidays || {}) + "; calendarData.vacations=" + J(cal.vacations || {}) + ";"); return ds.filter(d => !!W.R("brkPaused(" + J(d) + ")") !== (W.R('rtDailyCalOff("chores",' + J(d) + ')&&!tripDay(' + J(d) + ')') === true)); };
    const D = days("2027-01-14", "2027-02-02");
    ok("a \"school\" holiday inside a \"chores\" vacation: the holiday wins (the plan runs that day), as rtDailyCalOff reads it", (function () { const c = { vacations: { v: { name: "Snow Week", start: B0, end: B1, pause: "chores" } }, holidays: { h: { name: "Fair Day", date: "2027-01-22", pause: "school" } } }; const a = agree(c, D); return !a.length && W.R('brkPaused("2027-01-22")') === null && !!W.R('brkPaused("2027-01-21")') && J(JSON.parse(W.R("JSON.stringify(brkRuns())"))) === J([{ s: B0, e: "2027-01-21", name: "Snow Week" }, { s: "2027-01-23", e: B1, name: "Snow Week" }]); })());
    ok("a \"chores\" holiday inside a \"school\" vacation: that day is paused, the others not", (function () { const c = { vacations: { v: { name: "Long Break", start: B0, end: B1, pause: "school" } }, holidays: { h: { name: "Fair Day", date: "2027-01-22", pause: "chores" } } }; return !agree(c, D).length && J(JSON.parse(W.R("JSON.stringify(brkRuns())"))) === J([{ s: "2027-01-22", e: "2027-01-22", name: "Fair Day" }]); })());
    ok("an \"all\" holiday and a \"chores\" vacation side by side: one run, each day named by its own record", (function () { const c = { vacations: { v: { name: "Snow Week", start: B0, end: B1, pause: "chores" } }, holidays: { h: { name: "Fair Day", start: "2027-01-29", end: "2027-01-30", pause: "all" } } }; return !agree(c, D).length && J(JSON.parse(W.R("JSON.stringify(brkRuns())"))) === J([{ s: B0, e: "2027-01-30", name: "Snow Week" }]) && JSON.parse(W.R('JSON.stringify(brkPaused("2027-01-30"))')).name === "Fair Day"; })());
    ok("a one-day (date only) break: that day only", (function () { const c = { holidays: { h: { name: "Fair Day", date: "2027-01-22", pause: "chores" } } }; return !agree(c, D).length && !!W.R('brkPaused("2027-01-22")') && W.R('brkPaused("2027-01-21")') === null && W.R('brkPaused("2027-01-23")') === null; })());
    ok("a date written 2027-1-22 reads as 2027-01-22 (calNormDate), a record with no name is \"Holiday\" / \"Vacation\"", (function () { const c = { holidays: { h: { date: "2027-1-22", pause: "all" } }, vacations: { v: { start: "2027-01-25", end: "2027-01-25", pause: "chores" } } }; return !agree(c, D).length && JSON.parse(W.R('JSON.stringify(brkPaused("2027-01-22"))')).name === "Holiday" && JSON.parse(W.R('JSON.stringify(brkPaused("2027-01-25"))')).name === "Vacation"; })());
    ok("a trip record, a \"school\" record and a record with no pause: never paused, no runs", (function () { const c = { holidays: { a: { name: "x", start: B0, end: B1, pause: "trip" }, b: { name: "y", start: FIRST, end: WEEK, pause: "school" } }, vacations: { c: { name: "z", start: "2027-02-10", end: "2027-02-12" } } }; return !agree(c, days("2027-01-14", "2027-02-14")).length && W.R("brkRuns().length") === 0 && W.R("brkRunsOv()") === null; })());
    ok("a record changed in place is read fresh (the memo is keyed on the records' own words)", (function () { W.R('calendarData.holidays={h:{name:"Fair Day",date:"2027-01-22",pause:"chores"}}; calendarData.vacations={};'); const a = !!W.R('brkPaused("2027-01-22")'); W.R('calendarData.holidays.h.pause="school";'); return a && W.R('brkPaused("2027-01-22")') === null; })());
    ok("a broken record (end before start, no dates) does not throw and pauses nothing beyond its own reading", (function () { W.R('calendarData.holidays={a:{name:"Bad",start:"2027-01-25",end:"2027-01-20",pause:"chores"},b:{pause:"all"},c:null}; calendarData.vacations={};'); return W.R("brkRuns().length") === 0 && W.R('brkPaused("2027-01-22")') === null; })());
  }
  for (const [pause, label] of [["chores", "pause \"chores\""], ["school", "pause \"school\" (the check bites)"]]) {
    const W = await replay({ name: "midday " + pause, quiet: d => d === "2027-01-14" }, "2027-01-15", async (W, d) => {
      if (d !== "2027-01-14") return; W.before = J(W.stored(d));
      await W.at(d, 10, 0); W.R('(function(){ var h={name:"Fair Day",date:"2027-01-14",pause:"' + pause + '"}; calendarData.holidays=Object.assign({},calendarData.holidays,{h1:h}); db.ref("calendar/holidays/h1").set(h); })()'); await W.sched.run(W.clock.now + 5000);
      W.R("hdTick()"); await W.sched.run(W.clock.now + 5000); W.after = J(W.stored(d)); W.mid = W.onLists(); });
    const st = W.stored("2027-01-15") || {}, late = Object.values(st.plan || {}).filter(x => x.late > 0 || x.since < "2027-01-15" || x.sk > 0);
    if (pause === "chores") {
      console.log("g. a one-day chores break saved at 10:00 after today's plan was built (nothing done that day after)");
      ok("today's stored plan stays as it was (as when a trip starts on a built day): nothing rebuilt, nothing removed", W.before === W.after && JSON.parse(W.after).plan && Object.keys(JSON.parse(W.after).plan).length > 5);
      ok("…and its rows stay on the lists today, as on a built day a trip starts (Mom's, Dad's and the kids' plan rows; the kids' Afternoon and Chores lists themselves are off for the break)", W.mid.grown.length >= 2 && W.mid.kids.some(x => / plan /.test(x)) && W.R('rtDailyCalOff("chores","2027-01-14")') === true, W.mid);
      ok("the next day: nothing of that day carried, late, skipped, waiting or dropped", late.length === 0 && !st.wait && !st.miss, [late, st.wait, st.miss]);
      ok("…and no plan \"— not done\" line for it", W.rlog(["miss"]).filter(x => /^miss_h_/.test(x.key)).length === 0);
    } else {
      ok("the same day under pause \"school\": the next day carries it (late or waiting or dropped)", late.length > 0 || !!st.wait || !!st.miss, st);
    }
  }

  // ── h. no break in range: 60 days and every Household tab = the app before ──
  console.log("h. no break in range: 60 stored days and every Household tab byte-identical to the app before");
  const TABS = ["rooms", "person", "review", "habits", "week", "area", "room", "levels", "rot", "laundry", "kitchen", "once", "proj", "today"];
  const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId="";';
  const drawAll = (W, who) => TABS.concat(["person:mom", "person:kid_c"]).map(v => { const [t, p] = v.split(":"); const c = W.A.ctx.document.getElementById("content"); try { c.innerHTML = ""; W.R(SETV + (p ? 'hpSel="' + p + '";' : "") + ' hhView="' + t + '"; hwKey=""; hwWk=0; hwDay="";'); W.R('renderMomsPlan(document.getElementById("content"))'); return v + "\n" + String(c.innerHTML); } catch (e) { return v + " ERROR " + String(e && e.message || e).slice(0, 200); } });
  for (const [nm, o] of [["no break at all", {}], ["a chores break months away", { cal: { vacations: { v9: { name: "Summer Break", start: "2027-06-14", end: "2027-06-25", pause: "chores" } } } }]]) {
    const to = add(FROM, 59), pages = { now: {}, before: {} }, at = [FROM, add(FROM, 20), add(FROM, 45), to];
    const mk = async (base) => { const W = await world(Object.assign({ name: nm + (base ? " before" : " now"), base }, o)); W.lists = {};
      for (const d of days(FROM, to)) { await W.at(d, 7, 0); if (at.includes(d)) { pages[base ? "before" : "now"][d] = drawAll(W); W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"preview",on:"2026-11-09"}}); _hpMemo=null;'); pages[base ? "before" : "now"][d] = pages[base ? "before" : "now"][d].concat(drawAll(W)); W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"on",on:"2026-11-09"}}); _hpMemo=null;'); }
        if (d.slice(8) % 3 && !(d >= "2027-02-15" && d <= "2027-02-19")) { await W.at(d, 20, 30); await W.tickAll(); } }   // some days left undone, and 5 in a row: carries, waits and drops too
      return W; };
    const N = await mk(false), O = await mk(true), ds = days(FROM, to), diff = ds.filter(d => J(N.stored(d)) !== J(O.stored(d)));
    ok("[" + nm + "] 60 stored days " + FROM + " … " + to + " identical (plan, over, miss, wait, grabs, done)", diff.length === 0 && ds.every(d => N.hd(d)), diff);
    ok("[" + nm + "] …and they carry and drop (the replay is not trivially clean)", ds.some(d => (N.stored(d) || {}).miss) && ds.some(d => Object.values((N.stored(d) || {}).plan || {}).some(x => x.late > 0)), [ds.filter(d => (N.stored(d) || {}).miss).length, ds.filter(d => Object.values((N.stored(d) || {}).plan || {}).some(x => x.late > 0)).length]);
    ok("[" + nm + "] the click-off log's misses and the bank identical", J(N.rlog(["miss", "zero", "amz"])) === J(O.rlog(["miss", "zero", "amz"])) && J(N.bank().map(b => [b.kid, b.id, b.amount])) === J(O.bank().map(b => [b.kid, b.id, b.amount])));
    const pd = at.map(d => [d, pages.now[d].filter((h, i) => h !== pages.before[d][i]).map(h => h.split("\n")[0])]).filter(x => x[1].length);
    ok("[" + nm + "] every Household tab (" + (TABS.length + 2) + " views, plan on and preview) on 4 days byte-identical", pd.length === 0 && at.every(d => pages.now[d].length === 2 * (TABS.length + 2) && pages.now[d].every(h => h.indexOf(" ERROR ") < 0 && h.length > 100)), pd);
  }

  // ── i. an older page: this house.js with the app before's index.html ──
  console.log("i. an older page (index.html without BREAKSTAND) + this house.js: every Household tab draws, as the app before draws it");
  { const OLD = await world({ name: "old page", base: true, newHouse: true, brk: { pause: "chores" } }), MAIN = await world({ name: "main", base: true, brk: { pause: "chores" } });
    const p = { old: {}, main: {} };
    for (const d of [EVE, B0, add(B0, 3)]) { for (const [k, W] of [["old", OLD], ["main", MAIN]]) { await W.at(d, 7, 0); p[k][d] = drawAll(W); W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"preview",on:"2026-11-09"}}); _hpMemo=null;'); p[k][d] = p[k][d].concat(drawAll(W)); W.R('householdData.meta=Object.assign({},householdData.meta,{engine:{mode:"on",on:"2026-11-09"}}); _hpMemo=null;'); } }
    const all = Object.keys(p.old).reduce((a, d) => a.concat(p.old[d]), []);
    ok("no tab throws or shows the Refresh note (" + all.length + " draws on 3 days, plan on and preview)", all.every(h => h.indexOf(" ERROR ") < 0 && h.indexOf("This part of Household could not open.") < 0 && h.length > 100), all.filter(h => h.indexOf(" ERROR ") >= 0 || h.indexOf("This part of Household could not open.") >= 0).map(h => h.slice(0, 200)));
    ok("…byte-identical to the app before's own house.js on that page (the new lines stay quiet)", Object.keys(p.old).every(d => J(p.old[d]) === J(p.main[d])), Object.keys(p.old).map(d => p.old[d].filter((h, i) => h !== p.main[d][i]).map(h => h.split("\n")[0])));
    ok("…on that older page the break days still build a plan (the stand-down is index.html's)", OLD.hd(B0) !== null); }

  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

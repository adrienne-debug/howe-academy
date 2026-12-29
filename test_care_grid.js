/*
 * 🐰 CAREGRID — the animal and health chores that are not daily join the plan's grid (her "Yes, build it" 2026-12-05: "with it being a
 * grid, like the school system, it should keep it on the grid and have it ready, and its formula number should be going up for all of the
 * chores"; the bunny bedding done on a Wednesday is next due a week from that day; "it's not going to double up"). index.html CAREGRID
 * (+ marked lines in HOUSEENG, hdShape, hdEnsure, hdMissedOv, hdStep, hdRtSteps, hdDerivePerson, hdUsed, hdSweepOff, hdCleanRows,
 * hdToggle, rtStepAvail); house.js: By person (no Give to, not counted, "Only theirs"), hdGive, hdRelay, 🔴 Now, the wait notes, How often.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js) on a made-up family (kid_a … kid_d, Mom, Dad) with the
 * household table of test_fixtures/house_world.js (Take over on, the plan ON) plus made-up care rows: a bunny's bedding on Saturdays
 * (kid_a), showers three days a week (kid_b), crickets every 3 days (kid_c, whose house limit is 10 minutes), a cage clean on
 * Tuesdays (kid_b), and Mom's "Swap the sponge" every 2 weeks. "The app before" = this tree with CAREGRID taken out
 * (test_fixtures/care_grid_out.js) — before the merge that is origin/main byte for byte.
 *   0. the marks.   e. the engine alone.   a. before Mon 12/07 (and with no such rows): byte for byte the app before.
 *   b. from 12/07: stored, on the owner's list in its own place, ticks stamp lastDone, nothing moves, no limit, dailies untouched.
 *   c. the bunny: done Wednesday with 🔄 → next due the following Wednesday.   d. not done: waits its wait, then drops the house way.
 *   f. Mom's row.   g. By person, Give to, Kid Off, Re-lay.   h. ⏸ Pause, ✓ Done…, trip, break, 🔭 preview / 📅 / 📊.
 * No real family's names.   run: node test_care_grid.js      (CG_INDEX / CG_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const CGO = require(path.join(__dirname, "test_fixtures", "care_grid_out.js"));
// 🐾 ANIMALS (Health slice 8, 2026-12-05): a newer slice, taken out of every copy here. With it in, the animal care rows leave the
// Household pages (their 📅 Schedule included) for ❤️ Health ▸ 🐾 Animals; test_health_animals.js checks that side.
const ANO = require(path.join(__dirname, "test_fixtures", "animals_out.js"));
const INDEX0 = process.env.CG_INDEX || path.join(__dirname, "index.html"), SRC = ANO.out(fs.readFileSync(INDEX0, "utf8"));
const INDEX = path.join(os.tmpdir(), "care_grid_now_" + process.pid + ".html"); fs.writeFileSync(INDEX, SRC); process.on("exit", () => { try { fs.unlinkSync(INDEX); } catch (e) { } });
const HJS = ANO.outHouse(fs.readFileSync(process.env.CG_HOUSE || path.join(__dirname, "house.js"), "utf8"));
const B_SRC = CGO.out(ANO.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))), B_HJS = CGO.out(ANO.outHouse(fs.readFileSync(path.join(__dirname, "house.js"), "utf8")));
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], FROM = "2026-12-07";
const BASE_PATH = path.join(os.tmpdir(), "care_grid_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const nA = s => count(s, "/*CAREGRID*/"), nZ = s => count(s, "/*CAREGRID_*/");
ok("index.html: one CAREGRID block, right after CHOREPAUSE_END; every /*CAREGRID*/ closed", count(SRC, "// CAREGRID_START") === 1 && count(SRC, "// CAREGRID_END") === 1 && SRC.indexOf("// CHOREPAUSE_END\n// CAREGRID_START") >= 0 && nA(SRC) === nZ(SRC) && nA(SRC) >= 20, [nA(SRC), nZ(SRC)]);
ok("house.js: no block, only marked lines; every /*CAREGRID*/ closed", count(HJS, "CAREGRID_START") === 0 && nA(HJS) === nZ(HJS) && nA(HJS) >= 9, [nA(HJS), nZ(HJS)]);
ok("taken out, nothing of it is left", !/CAREGRID|\bcgIs|cgInPlace|cgPersonRow|cgMissedOv|cgDayRow|cgOwnOn|cgBuiltOn|cgSeed|hdOwn\b|\.own=1|r\.plan\[id\]\.own|built\/cg/.test(B_SRC + B_HJS));
{ let G = null; try { const cp = require("child_process"), mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    G = { idx: cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), hjs: cp.execSync("git show " + mb + ":house.js", { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(), mb }; } catch (e) { G = null; }
  // Only meaningful BEFORE the merge: once CAREGRID is on main the merge base holds it, and the baseline is this tree minus CAREGRID.
  if (G && /CAREGRID_START/.test(G.idx)) console.log("  (CAREGRID is already on main: the before-the-merge byte check is skipped; the baseline is this tree minus CAREGRID)");
  else if (G && !process.env.CG_INDEX && !process.env.CG_HOUSE) { ok("index.html taken out = origin/main (merge base " + G.mb.slice(0, 8) + ") byte for byte", B_SRC === G.idx); ok("house.js taken out = origin/main byte for byte", B_HJS === G.hjs); }
  else console.log("  (no git here, or a copy under test: the byte-for-byte check against origin/main is skipped)"); }
{ const blk = SRC.slice(SRC.indexOf("// CAREGRID_START"), SRC.indexOf("// CAREGRID_END"));
  ok("the block writes nothing (no db, no storage, no timer)", !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval|\.set\(|\.update\(/.test(blk.replace(/\/\/[^\n]*/g, "")));
  const fns = ["cgMissedOv", "cgBuiltOn", "cgInPlace", "cgPersonRow", "cgOwnOn", "cgDayRow", "cgIs"], re = new RegExp("\\b(" + fns.join("|") + ")\\(", "g");
  const outside = (SRC.replace(blk, "") + "\n" + HJS).split("\n").filter(l => re.test(l) && !/^\s*\/\//.test(l)), bad = outside.filter(l => (l.match(re) || []).length > (l.match(/typeof cg[A-Za-z]+==="function"/g) || []).length);
  ok("every call into the block from outside it is typeof-guarded (" + outside.length + " lines)", outside.length >= 8 && bad.length === 0, bad.map(l => l.trim().slice(0, 160)));
  const marks = (SRC + HJS).match(/\/\*CAREGRID\*\/(?:(?!\/\*CAREGRID)[\s\S])*?\/\*CAREGRID_\*\//g) || [];
  ok("the engine stays one pure function: its CAREGRID lines read only ov.missed (care, seed)", /const CG=function\(id\)\{ return !!\(M&&M\.care&&M\.care\[id\]\); \}/.test(SRC) && !/hhJobs|householdData|routineLog|momdayData/.test(SRC.slice(SRC.indexOf("// HOUSEENG_START"), SRC.indexOf("// HOUSEENG_END"))));
  ok("no 🔀 anywhere; no em dash in the new words", SRC.indexOf("\u{1F500}") < 0 && !/—/.test(marks.join("\n") + blk.replace(/\/\/[^\n]*/g, "")) && HJS.indexOf("'Only theirs'") >= 0); }

// ── e. the engine alone ──
const engOf = s => { const w = {}; vm.createContext(w); const a = s.indexOf("// HOUSEENG_START"), b = s.indexOf("// HOUSEENG_END"); vm.runInContext(s.slice(a, b) + "\nthis.HouseEng=HouseEng;", w); return w.HouseEng; };
const E = engOf(SRC), E0 = engOf(B_SRC);
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
const CARE = () => ({
  an_a_bun: K({ label: "Change the bunny bedding", emoji: "🐰", who: "kid_a", slot: "chores", cad: "wk:5", area: "animals", minutes: 15, pts: 10, order: 7 }),
  h_b_shower: K({ label: "Take a shower", emoji: "🚿", who: "kid_b", slot: "evening", cad: "wk:0,2,4", area: "health", minutes: 10, pts: 2, order: 1 }),
  an_c_crick: K({ label: "Feed the crickets", emoji: "🦗", who: "kid_c", slot: "chores", cad: "3d", area: "animals", minutes: 5, pts: 3, lastDone: "2026-12-05", can: ["kid_c", "kid_a"], order: 3 }),
  an_b_cage: K({ label: "Clean the cage", emoji: "🧽", who: "kid_b", slot: "chores", cad: "wk:1", area: "animals", minutes: 20, pts: 10, can: ["kid_b", "kid_a"], order: 3 }),
  m_sponge: K({ label: "Swap the sponge", who: "mom", slot: "", cad: "2w", area: "health", minutes: 2, lastDone: "2026-11-30", src: { kind: "momChore", id: "sponge" }, order: 3 })
});
console.log("e. the engine alone");
{ const T = Object.assign(HW.jobs(), CARE()), P = { kid_a: { school: 30, weekend: 30, level: 3 }, kid_b: { school: 30, weekend: 30, level: 3 }, kid_c: { school: 10, weekend: 10, level: 3 }, kid_d: { school: 0, weekend: 0 }, mom: { school: 20, weekend: 20, level: 3 }, dad: { school: 15, weekend: 15, level: 3 } };
  const care = { an_a_bun: 1, h_b_shower: 1, an_c_crick: 1, an_b_cage: 1, m_sponge: 1 }, wait = { an_a_bun: 2, h_b_shower: 6, an_c_crick: 1, an_b_cage: 2, m_sponge: 4, c_a_vac: 1, c_b_mop: 2 };
  const base = { kids: KIDS, slots: ["morning", "afternoon", "chores", "evening"], on: "2026-11-09", minDefault: {}, rotPeriod: {} };
  const Mi = (o) => Object.assign({ from: FROM, wait: Object.assign({}, wait), keep: {}, roll: {}, cover: {}, done: {} }, o || {});
  const ov = Object.assign({}, base, { missed: Mi({ care, seed: { an_a_bun: "2026-12-02" } }) }), ovNo = Object.assign({}, base, { missed: Mi() });
  const r = E.run({ jobs: T }, "2026-11-23", 40, P, ov), r0 = E0.run({ jobs: T }, "2026-11-23", 40, P, ovNo);
  ok("before 12/07: every day the app before's, with the care map passed or not", J(r.filter(p => p.iso < FROM)) === J(r0.filter(p => p.iso < FROM)) && J(E.run({ jobs: T }, "2026-11-23", 40, P, ovNo)) === J(r0));
  ok("no care map (ov.missed.care absent): 40 days identical to the app before, the old mode too", J(E.run({ jobs: T }, "2026-11-16", 40, P, base)) === J(E0.run({ jobs: T }, "2026-11-16", 40, P, base)));
  const after = r.filter(p => p.iso >= FROM), mine = p => Object.keys(p.plan).filter(id => care[id]);
  ok("from 12/07 every care turn is its owner's, marked own, a plan row (house), never moved", after.every(p => mine(p).every(id => p.plan[id].who === T[id].who && p.plan[id].own === 1 && p.plan[id].house === true && !p.plan[id].from)) && after.some(p => mine(p).length >= 2));
  ok("…never in what fit nobody, never waiting for room", after.every(p => !p.over.some(o => care[o.id]) && !(p.wait || []).some(w => care[w.id])));
  ok("…never counted against a limit: every person's used minutes are the run without the care map's", J(after.map(p => p.used)) === J(r0.filter(p => p.iso >= FROM).map(p => p.used)));
  ok("…and the house chores are handed out exactly as without them", J(after.map(p => { const o = {}; Object.keys(p.plan).filter(id => !care[id]).forEach(id => { o[id] = p.plan[id]; delete o[id].order; }); return o; })) === J(r0.filter(p => p.iso >= FROM).map(p => { const o = {}; Object.keys(p.plan).filter(id => !care[id]).forEach(id => { o[id] = p.plan[id]; delete o[id].order; }); return o; })));
  ok("kid_c (10 minutes, full) still gets the crickets every 3 days from its last done (12/05): 12/08, 12/11, 12/14", ["2026-12-08", "2026-12-11", "2026-12-14"].every(d => (r.find(p => p.iso === d).plan.an_c_crick || {}).who === "kid_c") && after.filter(p => p.plan.an_c_crick).length === Math.ceil(after.length / 3));
  ok("the daily care rows (teeth, fish, vitamin, litter, dog, tea) are exactly as before on every day", after.every((p, i) => ["h_a_teeth", "an_a_fish", "h_b_vit", "an_a_cat", "an_c_dog", "m_tea"].every(id => J(Object.assign({}, p.plan[id], { order: 0 })) === J(Object.assign({}, r0.find(q => q.iso === p.iso).plan[id], { order: 0 })))));
  // a grown-up turn and 👪 Grown-ups take a turn never take a care row
  const ovG = Object.assign({}, ov, { gu: { on: true, every: 1, adults: ["mom", "dad"] } }), Tg = JSON.parse(J(T)); Tg.an_a_bun.kidRun = 9; Tg.an_a_bun.deepEvery = 1; Tg.an_a_bun.can = ["kid_a", "mom"];
  const rg = E.run({ jobs: Tg }, FROM, 21, Object.assign({}, P, { kid_a: { school: 0, weekend: 0, level: 3 } }), ovG);
  ok("a grown-up turn / 👪 Grown-ups take a turn / no room: the care row stays with its kid", rg.every(p => !p.plan.an_a_bun || (p.plan.an_a_bun.who === "kid_a" && p.plan.an_a_bun.why !== "deep")) && rg.some(p => p.plan.an_a_bun));
  // 🔄 the bunny: seed Wed 12/02 → Wed 12/09, then 7 days from each done
  const ovR = Object.assign({}, ov, { missed: Mi({ care, seed: { an_a_bun: "2026-12-02" }, roll: { an_a_bun: 7 } }) });
  const rr = E.run({ jobs: T }, FROM, 14, P, ovR);
  ok("🔄 the bunny (last tick Wed 12/02): due Wed 12/09, then Wed 12/16; not on the Saturdays", J(rr.filter(p => p.plan.an_a_bun).map(p => p.iso)) === J(["2026-12-09", "2026-12-16"]), rr.filter(p => p.plan.an_a_bun).map(p => p.iso));
  const ovR2 = Object.assign({}, ovR, { lastDone: { an_a_bun: "2026-12-09" } });
  ok("🔄 done Wed 12/09 → next Wed 12/16; with no 🔄, on its Saturday (12/12)", (E.day({ jobs: T }, "2026-12-16", P, ovR2).plan.an_a_bun || {}).who === "kid_a" && !E.day({ jobs: T }, "2026-12-12", P, ovR2).plan.an_a_bun && !!E.day({ jobs: T }, "2026-12-12", P, Object.assign({}, ov, { lastDone: { an_a_bun: "2026-12-09" } })).plan.an_a_bun);
  // waits, then drops; one row only
  const d1 = E.day({ jobs: T }, "2026-12-08", P, ov);   // Tue: the cage (wk:1)
  const c1 = d1.carryOut.filter(c => c.id === "an_b_cage").map(c => Object.assign({}, c, { by: "kid_b", sk: 1, listed: 1 }));
  ok("the cage, Tue: on kid_b's plan, own (no room question: not in what waits or fit nobody)", (d1.plan.an_b_cage || {}).who === "kid_b" && d1.plan.an_b_cage.own === 1 && !d1.carryOut.some(c => c.id === "an_b_cage"));
  const carry = [{ id: "an_b_cage", turn: "kid_b", k: "set", since: "2026-12-08", by: "kid_b", sk: 1, listed: 1 }];
  const d2 = E.day({ jobs: T }, "2026-12-09", P, Object.assign({}, ov, { carry })), d3 = E.day({ jobs: T }, "2026-12-10", P, Object.assign({}, ov, { carry: [Object.assign({}, carry[0], { sk: 2 })] })), d4 = E.day({ jobs: T }, "2026-12-11", P, Object.assign({}, ov, { carry: [Object.assign({}, carry[0], { sk: 3 })] }));
  ok("…Wed and Thu (its wait of 2): still kid_b's, 1 and 2 days late, skipped days counted", (d2.plan.an_b_cage || {}).late === 1 && d2.plan.an_b_cage.sk === 1 && (d3.plan.an_b_cage || {}).late === 2 && d3.plan.an_b_cage.who === "kid_b", [d2.plan.an_b_cage, d3.plan.an_b_cage]);
  ok("…Fri: past its wait it drops (missed \"wait\", by kid_b), the house way", !d4.plan.an_b_cage && d4.missed.some(m => m.id === "an_b_cage" && m.why === "wait" && m.by === "kid_b"), d4.missed);
  const tw = { an_b_cage: K({ label: "Clean the cage", who: "kid_b", slot: "chores", cad: "wk:0,2", area: "animals", pts: 10, minutes: 20 }) };
  const dd = E.day({ jobs: tw }, "2026-12-09", P, Object.assign({}, base, { missed: Mi({ care: { an_b_cage: 1 }, wait: { an_b_cage: 1 } }), carry: [{ id: "an_b_cage", turn: "kid_b", k: "set", since: "2026-12-07", by: "kid_b", sk: 2, listed: 1 }] }));
  ok("never doubles: its next turn comes while the old one waits → one row (today's), the old one drops \"its next day came\"", Object.keys(dd.plan).length === 1 && dd.plan.an_b_cage.late === 0 && dd.missed.length === 1 && dd.missed[0].why === "its next day came", [dd.plan, dd.missed]);
  // COVERED
  const dc = E.day({ jobs: T }, "2026-12-08", P, Object.assign({}, ov, { missed: Mi({ care, cover: { an_b_cage: 2 }, done: { an_b_cage: "2026-12-07" } }) }));
  ok("COVERED: the cage done Mon, its Tue turn is covered (not on the plan, listed as covered)", !dd.plan.an_b_cage_x && !dc.plan.an_b_cage && dc.covered.some(c => c.id === "an_b_cage" && c.done === "2026-12-07"));
  // Kid Off
  const dk = E.day({ jobs: T }, "2026-12-08", P, Object.assign({}, ov, { off: { kid_b: 1 } }));
  ok("😷 kid_b off: the cage waits with kid_b (not moved to kid_a, who can), unseen", !dk.plan.an_b_cage && dk.wait.some(w => w.id === "an_b_cage" && w.who === "kid_b") && dk.carryOut.some(c => c.id === "an_b_cage" && c.by === "kid_b"));
  const o1 = Object.assign({}, ovR), s1 = J(o1), t1 = J(T); E.day({ jobs: T }, "2026-12-09", P, o1);
  ok("the engine is pure: the input is not changed; the same input gives the same answer", J(o1) === s1 && J(T) === t1 && J(E.day({ jobs: T }, "2026-12-09", P, ovR)) === J(E.day({ jobs: T }, "2026-12-09", P, ovR)));
  ok("the seed counts only with no last-done: a lastDone (or ✕ skip) wins", (E.day({ jobs: T }, "2026-12-16", P, Object.assign({}, ovR, { lastDone: { an_a_bun: "2026-12-09" } })).plan.an_a_bun || {}).late === 0 && !E.day({ jobs: T }, "2026-12-09", P, Object.assign({}, ovR, { lastDone: { an_a_bun: "2026-12-05" } })).plan.an_a_bun); }

// ── the world ──
function tree(o) {
  o = o || {}; const fx = JSON.parse(J(FX.db));
  fx.household = HW.household("on"); const jb = fx.household.jobs;
  if (!o.noCare) Object.assign(jb, CARE());
  if (o.jobs) o.jobs(jb);
  fx.calendar.coops = {}; fx.calendar.holidays = {}; fx.calendar.vacations = {};
  if (o.cal) Object.assign(fx.calendar, JSON.parse(J(o.cal)));
  if (o.tree) o.tree(fx);
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2026, 10, 29, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20261205; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: o.name || "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? BASE_PATH : INDEX, globals: { Math: M } });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  vm.runInContext(o.base ? B_HJS : HJS, A.ctx, { filename: "house.js" });
  const W = { A, db, clock, sched, o, R: e => A.run(e) };
  W.at = async (iso, h, m) => { await sched.run(clock.now); const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime();
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); try { A.run("typeof hdTick==='function'&&hdTick()"); } catch (e) { } await sched.run(clock.now + 5000); A.run('tab="kids"; day=_todayDay;'); };
  // every kid ticks every row due (or late) today, except the chores named in `skip`; Mom and Dad tick their own rows
  W.tickAll = async (skip) => { skip = skip || []; A.run('haMomOff(); tab="kids"; day=_todayDay;');
    const sk = J(skip);
    for (const k of KIDS) {
      const morn = JSON.parse(A.run('JSON.stringify((function(){ var s=morningStepsFor("' + k + '")||[], raw=rtStepsFor("morning","' + k + '",true)||[]; return morningDueIdx("' + k + '",day).filter(function(i){ var id=(s[i]&&s[i].house)||(raw[i]&&raw[i]._hh); return !mStepDoneOn("' + k + '",day,i)&&' + sk + '.indexOf(id)<0; }); })())'));
      for (const i of morn) { A.run('toggleMorningStep("' + k + '",' + i + ')'); await sched.run(clock.now + 300); }
      for (const sl of ["afternoon", "chores", "evening"]) {
        const due = JSON.parse(A.run('JSON.stringify((function(){ var s=rtStepsFor("' + sl + '","' + k + '")||[], raw=rtStepsFor("' + sl + '","' + k + '",true)||[]; return s.map(function(st,i){ return i; }).filter(function(i){ var id=(s[i]&&s[i].house)||(raw[i]&&raw[i]._hh); return rtDueOrLate("' + sl + '","' + k + '",day,i,s[i])&&!rtDoneOn("' + sl + '","' + k + '",day,i)&&' + sk + '.indexOf(id)<0; }); })())'));
        for (const i of due) { A.run('toggleRtStep("' + sl + '","' + k + '",' + i + ')'); await sched.run(clock.now + 300); }
      }
    }
    A.run("haMomOn()");
    for (const [w, all, done, tog] of [["mom", "mcAll", "mcDoneOn", "mcToggle"], ["dad", "dcAll", "dcDoneOn", "dcToggle"]]) {
      const ks = JSON.parse(A.run('JSON.stringify((function(){ var L=' + all + '(), t=_todayStr(), J=hhJobs(); return Object.keys(L).filter(function(k){ var c=L[k]; if(k.charAt(0)==="_"||!c) return false; var id=c.hd||Object.keys(J).find(function(y){ return J[y].who==="' + w + '"&&((J[y].src&&J[y].src.id)||y)===k; }); return cadDueOn(c.cad||"daily",_todayDay)&&!' + done + '(t,k)&&' + sk + '.indexOf(id)<0; }); })())'));
      for (const k of ks) { A.run(tog + '(' + J(k) + ')'); await sched.run(clock.now + 300); } }
    await sched.run(clock.now + 3000); };
  W.hd = iso => db.get("houseDay/" + iso) || null;
  W.stored = iso => { const r = W.hd(iso); if (!r) return null; const o = {}; ["plan", "over", "miss", "wait", "grabs", "skip", "done"].forEach(k => { if (r[k]) o[k] = r[k]; }); if (o.done) { o.done = JSON.parse(J(o.done)); Object.values(o.done).forEach(d => { delete d.at; delete d.ts; delete d.min; }); } o.built = Object.assign({}, r.built); delete o.built.ok; return o; };
  W.job = id => db.get("household/jobs/" + id) || null;
  W.bank = () => { const b = db.get("bank") || {}, o = []; Object.keys(b).forEach(k => Object.keys((b[k] || {}).adjustments || {}).forEach(id => o.push(Object.assign({ kid: k, id }, b[k].adjustments[id])))); return o; };
  W.rlog = acts => { const L = db.get("routineLog") || {}, o = []; Object.keys(L).forEach(k => Object.keys(L[k] || {}).forEach(w => Object.keys(L[k][w] || {}).forEach(d => Object.keys(L[k][w][d] || {}).forEach(key => { const r = L[k][w][d][key]; if (r && acts.indexOf(r.act) >= 0) o.push({ kid: k, wk: w, day: d, key, label: r.label, pts: r.pts, drop: r.drop || null }); })))); return o; };
  // one kid's list today: [{i, label, house, hdOwn, cad, late, done}]
  W.list = (slot, kid) => JSON.parse(A.run('JSON.stringify((rtStepsFor("' + slot + '","' + kid + '",false,_todayDay)||[]).map(function(st,i){ return st?{i:i,label:st.label,house:st.house||"",own:!!st.hdOwn,cad:st.cad,late:st.house?(st.hdLate||0):0,done:' + (slot === "morning" ? 'mStepDoneOn("' + kid + '",_todayDay,i)' : 'rtDoneOn("' + slot + '","' + kid + '",_todayDay,i)') + '}:null; }))'));
  W.raw = (slot, kid) => JSON.parse(A.run('JSON.stringify((rtStepsFor("' + slot + '","' + kid + '",true)||[]).map(function(st){ return st&&st._hh; }))'));
  return W;
}
// a replay: every day from `from` to `to`: built at 7:00, lists read at 8:00, ticked at 20:30 (skip(d) = the chores not ticked that day)
async function replay(o, from, to, each) {
  const W = await world(o); W.snap = {};
  for (const d of days(from, to)) {
    await W.at(d, 8, 0); W.snap[d] = { kids: {}, mom: JSON.parse(W.R("JSON.stringify(mcAll())")), dad: JSON.parse(W.R("JSON.stringify(dcAll())")) };
    for (const k of KIDS) for (const s of HW.SLOTS) W.snap[d].kids[s + "/" + k] = W.list(s, k);
    if (each) await each(W, d);
    if (!(o.quiet && o.quiet(d))) { await W.at(d, 20, 30); await W.tickAll(o.skip ? o.skip(d) : []); }
  }
  return W;
}

(async function () {
  const T0 = Date.now();
  // ── a. before 12/07, and with no such rows: the app before ──
  console.log("a. before Mon 12/07, and a home with no such rows: byte for byte the app before");
  const RUN = {};
  RUN.pre = await replay({ name: "pre" }, "2026-11-30", "2026-12-06");
  RUN.pre0 = await replay({ name: "pre base", base: true }, "2026-11-30", "2026-12-06");
  ok("every write of the week before 12/07 (op, path, keys) is the app before's", J(RUN.pre.db.log.map(e => [e.op, e.path, e.keys || null, e.n, e.whole])) === J(RUN.pre0.db.log.map(e => [e.op, e.path, e.keys || null, e.n, e.whole])), RUN.pre.db.log.length + " vs " + RUN.pre0.db.log.length);
  ok("…and the whole database at the end of it", J(RUN.pre.db.get("")) === J(RUN.pre0.db.get("")));
  ok("…and every list on every day (kids, Mom, Dad)", J(RUN.pre.snap) === J(RUN.pre0.snap));
  ok("…the care rows were on their lists as before (the bunny on Sat 12/05 as its own row, not a plan row)", RUN.pre.snap["2026-12-05"].kids["chores/kid_a"].some(x => x && x.label === "Change the bunny bedding" && !x.house && x.cad === "wk:5"));
  RUN.no = await replay({ name: "no care", noCare: true }, "2026-12-06", "2026-12-12");
  RUN.no0 = await replay({ name: "no care base", noCare: true, base: true }, "2026-12-06", "2026-12-12");
  ok("no such rows: every write from 12/06 to 12/12 is the app before's (no built/cg, nothing marked own)", J(RUN.no.db.log.map(e => [e.op, e.path, e.keys || null, e.n, e.whole])) === J(RUN.no0.db.log.map(e => [e.op, e.path, e.keys || null, e.n, e.whole])) && J(RUN.no.db.get("houseDay")).indexOf('"cg"') < 0);
  ok("…the whole database and every list too", J(RUN.no.db.get("")) === J(RUN.no0.db.get("")) && J(RUN.no.snap) === J(RUN.no0.snap));
  console.log("  (" + Math.round((Date.now() - T0) / 1000) + " s)");

  // ── b. from 12/07 ──
  console.log("b. from 12/07: on the grid, with its owner, in its own place");
  // the old list's tick of the bunny on Wed 12/02 (Lincoln's real case, here a made-up kid): a tick in the Click-off Log
  const SKIP = d => d === "2026-12-05" || d === "2026-12-06" ? ["an_a_bun"] : d === "2026-12-08" ? ["an_b_cage"] : [];
  const W = await replay({ name: "main", skip: d => d === "2026-12-05" || d === "2026-12-06" ? ["an_a_bun"] : d === "2026-12-08" ? ["an_b_cage"] : d === "2026-12-09" ? ["an_b_cage", "an_a_bun"] : d === "2026-12-10" ? ["an_b_cage"] : [] }, "2026-12-01", "2026-12-08",
    async (W, d) => { if (d === "2026-12-02") { await W.at(d, 16, 0); W.R('haMomOff(); tab="kids"; day=_todayDay; (function(){ var raw=rtStepsFor("chores","kid_a",true); var i=raw.findIndex(function(s){ return s&&s._hh==="an_a_bun"; }); _rtMomTick=true; toggleRtStep("chores","kid_a",i); _rtMomTick=false; })(); haMomOn();'); await W.sched.run(W.clock.now + 3000); } });
  const bunTick = W.rlog(["on"]).filter(x => x.label === "Change the bunny bedding");
  ok("(set-up) the bunny was ticked on the old list Wed 12/02, no lastDone saved by it (as before)", bunTick.length >= 1 && !(W.job("an_a_bun").lastDone > "2026-12-01" && W.job("an_a_bun").lastDone < "2026-12-07"), [bunTick, W.job("an_a_bun").lastDone]);
  const h7 = W.hd("2026-12-07"), h8 = W.hd("2026-12-08");
  ok("12/07's stored day says it holds them (built/cg = 1); the days before do not", h7 && h7.built && h7.built.cg === 1 && days("2026-12-01", "2026-12-06").every(d => !W.hd(d) || !(W.hd(d).built || {}).cg));
  ok("Mon 12/07: kid_b's shower on the plan, kid_b's, own, house", J(h7.plan.h_b_shower && [h7.plan.h_b_shower.who, h7.plan.h_b_shower.own, h7.plan.h_b_shower.k]) === J(["kid_b", 1, "set"]), h7.plan.h_b_shower);
  ok("Tue 12/08: the cage on kid_b's plan (own); the crickets on kid_c's (3 days from 12/05) though kid_c's 10 minutes are taken", (h8.plan.an_b_cage || {}).who === "kid_b" && h8.plan.an_b_cage.own === 1 && (h8.plan.an_c_crick || {}).who === "kid_c" && h8.plan.an_c_crick.own === 1, [h8.plan.an_b_cage, h8.plan.an_c_crick]);
  const used8 = {}; Object.keys(h8.plan).forEach(id => { const p = h8.plan[id]; if (!p.own) used8[p.who] = (used8[p.who] || 0) + p.mins; });
  ok("…kid_c's house minutes without the care rows are still within 10 (the crickets take none)", (used8.kid_c || 0) <= 10, used8);
  const snap8 = W.snap["2026-12-08"].kids, raw8 = W.raw("chores", "kid_b"), ci = raw8.indexOf("an_b_cage");
  ok("on kid_b's Chores list the cage stays at its OWN position (" + ci + "), as the plan's row (done by chore)", ci >= 0 && snap8["chores/kid_b"][ci].house === "an_b_cage" && snap8["chores/kid_b"][ci].own === true && snap8["chores/kid_b"].filter(x => x && x.house === "an_b_cage").length === 1, snap8["chores/kid_b"]);
  const ki = W.raw("chores", "kid_c").indexOf("an_c_crick");
  ok("…kid_c's crickets at their own position too, and not appended a second time", ki >= 0 && snap8["chores/kid_c"][ki].house === "an_c_crick" && snap8["chores/kid_c"].filter(x => x && x.house === "an_c_crick").length === 1);
  const bi = W.raw("chores", "kid_a").indexOf("an_a_bun");
  ok("…the bunny, not due Tue, is hidden in place (cad none)", bi >= 0 && snap8["chores/kid_a"][bi].cad === "none" && !snap8["chores/kid_a"][bi].house);
  const crick = W.job("an_c_crick");
  ok("kid_c's tick (Tue 20:30) saved lastDone 12/08 and lastBy kid_c on household/jobs, a targeted write", crick.lastDone === "2026-12-08" && crick.lastBy === "kid_c" && W.db.log.some(e => e.op === "update" && (e.keys || []).some(k => /household\/jobs\/an_c_crick\/lastDone$/.test(k))) && !W.db.log.some(e => e.whole && /household/.test(e.path || "")), crick);
  ok("…paid its stars as the old row did (3)", W.bank().length >= 0 && W.rlog(["on"]).some(x => x.label === "Feed the crickets" && x.pts === 3 && x.day === "tuesday"));
  ok("…its old position key carries the plan's 0 ⭐ mark (hd:12/08), never a second pay", (function () { const k = W.R('hdOwnerKey("an_c_crick","2026-12-08")'), s = JSON.parse(W.R("JSON.stringify(slState[" + J(k) + "]||null)")); return !!k && s && s.done && s.pts === 0 && s.hd === "2026-12-08"; })());
  ok("the daily care rows on every list are byte for byte what the app before shows (teeth, fish, vitamin, litter, dog)", (function () { const pick = (sn) => { const o = {}; Object.keys(sn).forEach(d => { Object.keys(sn[d].kids).forEach(k => { o[d + k] = sn[d].kids[k].filter(x => x && /Brush teeth|Feed the fish|Take your vitamin|Scoop the litter|Fill the dog/.test(x.label)); }); }); return o; }; return J(pick({ "2026-12-07": W.snap["2026-12-07"] })) === J(pick({ "2026-12-07": RUN.no.snap["2026-12-07"] })) && J(pick({ "2026-12-08": W.snap["2026-12-08"] })) === J(pick({ "2026-12-08": RUN.no.snap["2026-12-08"] })); })());
  const TW = await replay({ name: "twin", jobs: jb => { ["an_a_bun", "h_b_shower", "an_c_crick", "an_b_cage", "m_sponge"].forEach(id => { jb[id].area = "custom"; }); }, skip: SKIP }, "2026-12-01", "2026-12-08");
  ok("the house chores' stored plan, over and waits on 12/07 and 12/08 are those of a twin home whose same rows are not animal or health, each person's rows in the same order (nothing moved for them)", ["2026-12-07", "2026-12-08"].every(d => { const a = W.stored(d), b = TW.stored(d); ["plan", "wait"].forEach(k => Object.keys(a[k] || {}).forEach(id => { if (a[k][id].own) delete a[k][id]; })); delete a.done; delete b.done; delete a.built.cg; delete a.built.sig; delete b.built.sig; delete a.built.at; delete b.built.at; const seq = s => { const o = {}; Object.keys(s.plan || {}).sort((x, y) => (s.plan[x].order - s.plan[y].order) || (x < y ? -1 : 1)).forEach(id => { (o[s.plan[id].who] = o[s.plan[id].who] || []).push(id); delete s.plan[id].order; }); const z = {}; Object.keys(o).sort().forEach(w => { z[w] = o[w]; }); return z; };   // the order NUMBERS shift (the twin's rows are routine rows ahead of them); each person's sequence is the same
    const qa = seq(a), qb = seq(b); return J(a) === J(b) && J(qa) === J(qb); }), [W.stored("2026-12-08"), TW.stored("2026-12-08")]);

  // ── d. not done: waits, then drops the house way ──
  console.log("d. the cage not done: it waits its wait, then drops the house way");
  const pay = {};
  for (const d of days("2026-12-09", "2026-12-11")) { await W.at(d, 8, 0); pay[d] = +W.R('(function(){ var s=rtStepsFor("chores","kid_b",false,_todayDay)['+ci+']; return s&&s.house?rtFallPay(s,s.hdLate||0,"kid_b"):-1; })()'); W.snap[d] = { kids: {} }; for (const k of KIDS) for (const s of HW.SLOTS) W.snap[d].kids[s + "/" + k] = W.list(s, k); if (d !== "2026-12-11") { await W.at(d, 20, 30); await W.tickAll(d === "2026-12-09" ? ["an_b_cage", "an_a_bun"] : ["an_b_cage"]); } }
  const p9 = W.hd("2026-12-09").plan.an_b_cage, p10 = W.hd("2026-12-10").plan.an_b_cage, h11 = W.hd("2026-12-11");
  ok("Wed and Thu: still kid_b's turn, 1 and 2 days late, its skipped days counted (sk 1, 2)", p9 && p9.who === "kid_b" && p9.late === 1 && p9.sk === 1 && p10 && p10.late === 2 && p10.sk === 2, [p9, p10]);
  const c9 = W.snap["2026-12-09"].kids["chores/kid_b"][ci];
  ok("…on kid_b's list in its own place, once, \"1 day late\"; a tick would pay 20% less a skipped day (8, then 6 of 10), as before", c9 && c9.house === "an_b_cage" && c9.late === 1 && W.snap["2026-12-09"].kids["chores/kid_b"].filter(x => x && x.house === "an_b_cage").length === 1 && pay["2026-12-09"] === 8 && pay["2026-12-10"] === 6 && pay["2026-12-11"] === -1, [c9, pay]);
  ok("Fri: dropped (miss: out wait, kid_b, sk 3) and gone from the plan", h11 && !h11.plan.an_b_cage && h11.miss && h11.miss.an_b_cage && h11.miss.an_b_cage.out === "wait" && h11.miss.an_b_cage.who === "kid_b", h11 && h11.miss);
  const dropLn = W.bank().filter(b => /^hdrop_/.test(b.id) && /an_b_cage/.test(b.id));
  ok("…its \"— not done\" line under Tue, and the drop's −20% once (−2 ⭐), as a house chore's", W.rlog(["miss"]).filter(x => x.key === "miss_h_an_b_cage").length === 1 && dropLn.length === 1 && dropLn[0].amount === -2, [W.rlog(["miss"]).filter(x => /cage/.test(x.label)), dropLn]);
  ok("…and the old row's own late rule filed nothing for it (no cdrop_, no second \"— not done\")", !W.bank().some(b => /^cdrop_/.test(b.id) && /kid_b/.test(b.id)) && W.rlog(["miss"]).filter(x => /Clean the cage/.test(x.label)).length === 1);

  // ── c. the bunny ──
  console.log("c. the bunny, done Wednesday with 🔄 → next due the following Wednesday");
  const bunD = days("2026-12-07", "2026-12-11").filter(d => W.hd(d) && W.hd(d).plan.an_a_bun);
  ok("no 🔄: its Saturday turn — it was not on the grid Mon–Fri (12/07–12/11)", bunD.length === 0, bunD);
  W.R("haMomOn(); cdrSet('an_a_bun','clock','roll')"); await W.sched.run(W.clock.now + 3000);
  ok("🔄 is offered on its chore card and saved (clock roll)", W.job("an_a_bun").clock === "roll" && /🔄 Rolling: every 7 days after last done/.test(W.R("(function(){ hcId='an_a_bun'; var h=hcCardHTML(); hcId=''; return h; })()")));
  const ovB = JSON.parse(W.R('JSON.stringify(hdOv(_todayStr()).missed)'));
  ok("the plan's clock for it starts from the Wed 12/02 tick (seed), and 🔄 is 7 days", ovB.care.an_a_bun === 1 && ovB.seed.an_a_bun === "2026-12-02" && ovB.roll.an_a_bun === 7, ovB);
  const run = JSON.parse(W.R("JSON.stringify(hpRun().map(function(p){ return [p.iso,(p.plan.an_a_bun||{}).who||'',(p.plan.an_a_bun||{}).late||0]; }))"));
  ok("🔭 the look-ahead: due now (Wed 12/09 + its wait: today Fri, 2 days late), not on Sat 12/12", (run.find(x => x[0] === "2026-12-11") || [])[1] === "kid_a" && !(run.find(x => x[0] === "2026-12-12") || [])[1], run.slice(0, 4));
  W.R("_hdBusy={}; hdRelay(_todayStr())"); await W.sched.run(W.clock.now + 3000);
  ok("🔁 Re-lay today puts it on today's plan (Fri, kid_a, own)", ((W.hd("2026-12-11").plan || {}).an_a_bun || {}).who === "kid_a" && W.hd("2026-12-11").plan.an_a_bun.own === 1);
  // kid_a does it (Mom's tap on her list counts as kid_a's own tick)
  await W.at("2026-12-11", 20, 30); await W.tickAll(["an_b_cage"]);
  ok("kid_a's tick Fri 12/11 saved lastDone 12/11, lastBy kid_a", W.job("an_a_bun").lastDone === "2026-12-11" && W.job("an_a_bun").lastBy === "kid_a", W.job("an_a_bun"));
  let mom14 = null;
  for (const d of days("2026-12-12", "2026-12-18")) { await W.at(d, 8, 0); if (d === "2026-12-14") mom14 = JSON.parse(W.R("JSON.stringify(mcAll())")); if (d < "2026-12-18") { await W.at(d, 20, 30); await W.tickAll([]); } }
  const bunAfter = days("2026-12-12", "2026-12-18").filter(d => W.hd(d) && W.hd(d).plan && W.hd(d).plan.an_a_bun);
  ok("…next due Fri 12/18, a week from that done (not Sat 12/12)", J(bunAfter) === J(["2026-12-18"]), bunAfter);

  // ── f. Mom's row ──
  console.log("f. Mom's \"Swap the sponge\" (every 2 weeks)");
  const sp = days("2026-12-07", "2026-12-18").filter(d => W.hd(d) && W.hd(d).plan.m_sponge);
  ok("on the plan on Mon 12/14 (2 weeks from 11/30), Mom's, own", J(sp) === J(["2026-12-14"]) && W.hd("2026-12-14").plan.m_sponge.who === "mom" && W.hd("2026-12-14").plan.m_sponge.own === 1, sp);
  ok("Mom's list that day: the sponge once, under its own key, as the plan's row (hd)", mom14 && mom14.sponge && mom14.sponge.hd === "m_sponge" && Object.keys(mom14).filter(k => mom14[k] && (mom14[k].hd === "m_sponge" || k === "sponge")).length === 1, mom14);
  ok("Mom's tick that evening saved lastDone 12/14 (lastBy mom)", W.job("m_sponge").lastDone === "2026-12-14" && W.job("m_sponge").lastBy === "mom", W.job("m_sponge"));

  // ── g. By person, Give to, Kid Off ──
  console.log("g. 👤 By person, → Give to…, 😷 Kid Off");
  await W.at("2026-12-18", 9, 0);
  const bp = W.R("hpOnHTML('kid_a')");
  ok("By person (kid_a, Fri 12/18): the bunny shows \"Only theirs\", with no → Give to… and no minutes", /Only theirs/.test(bp) && (function () { const i = bp.indexOf("Change the bunny bedding"); const row = bp.slice(i, bp.indexOf("</div></div>", i) + 1 || i + 1500); return !/Give to/.test(row.slice(0, 1200)) || row.indexOf("Only theirs") >= 0; })());
  const usedTxt = (bp.match(/(\d+) \/ (\d+) min/) || []).slice(1).map(Number), planMins = (function () { const r = W.hd("2026-12-18"); return Object.keys(r.plan).filter(id => r.plan[id].who === "kid_a" && !r.plan[id].own).reduce((a, id) => a + r.plan[id].mins, 0); })();
  ok("…its \"used\" is the house chores' minutes only", usedTxt[0] === planMins, [usedTxt, planMins]);
  const nd = JSON.parse(W.R("JSON.stringify(hhNeed(hhJobs().an_a_bun))"));
  ok("the need meter (the \"formula number\") reads its saved last done and rises: 7 days of 7 on Fri 12/18 = 100%", nd && nd.last === "2026-12-11" && nd.days === 7 && nd.pct === 100, nd);
  ok("hdGive refuses a care row (even back to its owner); hpGiveSel draws nothing for it", W.R("hdGive(_todayStr(),'an_a_bun','kid_b')") === null && W.R("hdGive(_todayStr(),'an_a_bun','kid_a')") === null && W.R("hpGiveSel(_todayStr(),'an_a_bun','kid_a')") === "" && W.hd("2026-12-18").plan.an_a_bun.who === "kid_a");
  ok("hdUsed counts no care row", JSON.parse(W.R("JSON.stringify(hdUsed(hdLive(_todayStr())))")).kid_a === planMins, [JSON.parse(W.R("JSON.stringify(hdUsed(hdLive(_todayStr())))")), planMins]);
  W.R("calendarData.kidOverrides=calendarData.kidOverrides||{}; calendarData.kidOverrides.kid_a={'2026-12-18':{school:false}}; hdSweepOff(_todayStr())"); await W.sched.run(W.clock.now + 3000);
  ok("😷 kid_a off today, swept: the bunny is not handed to anyone (still kid_a's)", W.hd("2026-12-18").plan.an_a_bun && W.hd("2026-12-18").plan.an_a_bun.who === "kid_a");
  W.R("delete calendarData.kidOverrides.kid_a");
  ok("the 🏡 House card on kid_a's day leaves the bunny out (it is not house work)", !JSON.parse(W.R("JSON.stringify(hdCleanRows('kid_a',_todayStr(),_todayDay,[]).map(function(x){ return x.id; }))")).includes("an_a_bun"));

  // ── h. Pause, Done…, previews ──
  console.log("h. ⏸ Pause, ✓ Done…, 🔭 / 📅 / 📊");
  W.R("haMomOn(); chpPause('an_a_bun')"); await W.sched.run(W.clock.now + 3000);
  ok("⏸ Pause: off today's plan and off kid_a's list", !W.hd("2026-12-18").plan.an_a_bun && !W.list("chores", "kid_a").some(x => x && x.label === "Change the bunny bedding" && x.cad !== "none"));
  W.R("chpResume('an_a_bun')"); await W.sched.run(W.clock.now + 3000);
  ok("▶ Resume: back from tomorrow, its 🔄 clock kept", W.job("an_a_bun").resumeOn === "2026-12-19" && !W.job("an_a_bun").hold);
  const dn = JSON.parse(W.R("JSON.stringify(doneOnSave('job','h_b_shower','2026-12-18'))"));
  await W.sched.run(W.clock.now + 3000);
  ok("✓ Done… on the shower (Fri, its day): off kid_b's list as done, lastDone 12/18", dn && dn.ok && W.job("h_b_shower").lastDone === "2026-12-18" && !!(W.hd("2026-12-18").done || {}).h_b_shower, dn);
  const hp = JSON.parse(W.R("JSON.stringify(hpRun().slice(0,7).map(function(p){ var o={}; Object.keys(p.plan).forEach(function(id){ if(p.plan[id].own) o[id]=p.plan[id].who; }); return [p.iso,o]; }))"));
  ok("🔭 / 📅 the look-ahead lays the care rows with their owners (showers Mon / Wed, cage Tue, crickets every 3 days)", hp.some(x => x[1].h_b_shower === "kid_b") && hp.some(x => x[1].an_b_cage === "kid_b") && hp.some(x => x[1].an_c_crick === "kid_c") && hp.every(x => Object.keys(x[1]).every(id => x[1][id] === W.job(id).who)), hp);
  const wk = W.R("(function(){ try{ var d=hwWeekData({k:'who',id:'kid_b'},1); return JSON.stringify(d.map(function(x){ return [x.iso,Object.keys(x.cells||{})]; })); }catch(e){ return String(e); } })()");
  const hlv = W.R('typeof hlvOn==="function"&&hlvOn()') === true;   // ❤️ HEALTHLEAVES (Health slice 4, 2026-12-07): a health row is not drawn on Household's 📅 Schedule; ❤️ Health shows it
  ok("📅 Schedule next week (kid_b): the cage on Tue, the shower Mon / Wed / Fri" + (hlv ? " (the shower is a health row: on ❤️ Health now, not here)" : ""), /"2026-12-22",\[[^\]]*"an_b_cage"/.test(wk) && (hlv ? !/"h_b_shower"/.test(wk) : /"2026-12-21",\[[^\]]*"h_b_shower"/.test(wk)), wk.slice(0, 400));

  // ── a trip and a break: the old rows, as before ──
  const ho = JSON.parse(W.R("(function(){ var X={t:_hhDayNum(_todayStr())}, j=hhJobs().an_b_cage; return JSON.stringify([hoStored('an_b_cage',j,_hhDayNum('2026-12-08'),null,X),hoStored('an_b_cage',j,_hhDayNum('2026-12-15'),null,X)||null,hoStored('an_b_cage',j,_hhDayNum('2026-12-01'),null,X)===undefined,hoStored('h_b_shower',hhJobs().h_b_shower,_hhDayNum('2026-12-04'),null,X)===undefined]); })()"));
  ok("📊 How often reads the stored turns: the 12/08 turn is kid_b's drop; 12/15 done on its day; 12/01 and the shower's Fri 12/04 (days stored before the mark) are the grid's, as before", ho[0] && ho[0].m === "drop" && ho[0].who === "kid_b" && ho[1] && ho[1].m === "on" && ho[2] === true && ho[3] === true, ho);
  console.log("h. a chores break and a trip's away day: these rows on their own lists, as before");
  const WB = await replay({ name: "break", cal: { vacations: { v1: { name: "Snow Days", start: "2026-12-09", end: "2026-12-10", pause: "chores" } } } }, "2026-12-07", "2026-12-10");
  ok("a chores-paused day: nothing stored; the shower (evening) shows as its own row (wk:0,2,4), not hidden", WB.hd("2026-12-09") === null && WB.snap["2026-12-09"].kids["evening/kid_b"].some(x => x && x.label === "Take a shower" && !x.house && x.cad === "wk:0,2,4"));
  const WT = await replay({ name: "trip", cal: { vacations: { t1: { name: "Beach", start: "2026-12-09", end: "2026-12-10", pause: "trip", home: "2026-12-10", easy: 0 } } } }, "2026-12-07", "2026-12-09");
  ok("a trip's away day: nothing stored; the care rows follow the old trip rule (no plan rows for them)", WT.hd("2026-12-09") === null && !Object.values(WT.snap["2026-12-09"].kids).some(L => L.some(x => x && x.own)));

  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

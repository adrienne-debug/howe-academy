/*
 * 🔗 HLGRID: linked chores, step 2 of 3 — the plan puts each follower on its lead's day (her words 2026-12-08: "things that are sticky,
 * which means that they stick together and they're always going to line up together … different people would do it … they would be done
 * the same day or scheduled the same day"; "fridge clean out, Lincoln hauls"; her "yes" 2026-12-09 to "make the grid put linked chores on
 * the same day"). index.html: marked /*HLGRID*\/ pieces in HOUSEENG (linkable, linksOn, day), hdShape and hdOv, and the HLGRID block
 * (hlEngOv); house.js: marked pieces in hpOv and HLINKS_UI (the page's sentence, "keeps its own days").
 *
 * e. the engine alone, on a made-up table: no links = the engine before, byte for byte; a follower lands on every day its lead is planned
 *    and on no other; for its own person, with no minutes taken; a link holds from the day after it was made; done since the lead's turn
 *    began = not again; a follower not done on the lead's day waits its own wait with its person, then drops; both not done = they carry
 *    together; Kid Off; a lead or follower the plan cannot line up keeps its own days; pure.
 * r. a replay: the WHOLE app in the vm sandbox (test_fixtures/demo_week_sandbox.js) on a made-up family with test_fixtures/house_world.js's
 *    household (Take over on, the plan ON), Mom's "Clean out the fridge" (Saturdays) leading kid_a's "Haul the fridge things" (every 7 days,
 *    last done on a Wednesday), and Mom's "Spot clean the couch" (every 14 days) leading kid_b's "Swap the seat covers". Two weeks, every
 *    day built and ticked: the stored days, the kids' lists, the tick, the look-ahead. Then a Saturday the kid does not haul.
 * n. no links stored: two weeks of stored days = the app before's (this tree with HLGRID taken out, test_fixtures/links_grid_out.js).
 * No real family's names.   run: node test_house_links_grid.js
 */
"use strict";
require("./test_fixtures/chore_remove_out.js").first();   // CHOREREMOVE (✕ Remove on each chore, 2026-12-27) is taken out first: this file compares with an older app; test_chore_remove.js checks the button
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HG = require(path.join(__dirname, "test_fixtures", "links_grid_out.js"));
// 🔗 HLWAIT (step 3, 2026-12-09: an "After" chore waits for its lead) is a newer step, taken out of every copy here; test_house_links_wait.js checks it.
const HWT = require(path.join(__dirname, "test_fixtures", "links_wait_out.js"));
const INDEX = path.join(os.tmpdir(), "links_grid_now_" + process.pid + ".html"), SRC = HWT.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), HJS = HWT.outHouse(fs.readFileSync(path.join(__dirname, "house.js"), "utf8"));
fs.writeFileSync(INDEX, SRC); process.on("exit", () => { try { fs.unlinkSync(INDEX); } catch (e) { } });
const B_SRC = HG.out(SRC), B_HJS = HG.outHouse(HJS);
const FX = HW.FX;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const add = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const days = (a, b) => { const o = []; for (let d = a; d <= b; d = add(d, 1)) o.push(d); return o; };
const KIDS = ["kid_a", "kid_b", "kid_c", "kid_d"], FROM = "2026-12-07";   // Mon 12-07; wk:5 = Sat 12-12, 12-19
const BASE_PATH = path.join(os.tmpdir(), "links_grid_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, B_SRC);
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const nA = s => count(s, "/*HLGRID*/"), nZ = s => count(s, "/*HLGRID_*/");
ok("index.html: one HLGRID block, right after HLINKS_END; 8 marked pieces, each closed", count(SRC, "// HLGRID_START") === 1 && count(SRC, "// HLGRID_END") === 1 && SRC.indexOf("// HLINKS_END\n// HLGRID_START") >= 0 && nA(SRC) === nZ(SRC) && nA(SRC) === 8, [nA(SRC), nZ(SRC)]);
ok("house.js: 4 marked pieces, each closed", nA(HJS) === nZ(HJS) && nA(HJS) === 4, [nA(HJS), nZ(HJS)]);
ok("her words and the date", /HLGRID_START[^\n]*2026-12-09/.test(SRC) && /HLGRID, linked chores step 2[\s\S]{0,200}2026-12-09/.test(SRC));
ok("taken out, nothing of it is left", !/HLGRID|linksOn|linkable|hlEngOv|hlOwnDays|\bLK\b|\bLC\b/.test(B_SRC + B_HJS));
{ let G = null; try { const cp = require("child_process"), mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    G = { idx: cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(), hjs: cp.execSync("git show " + mb + ":house.js", { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(), mb }; } catch (e) { G = null; }
  if (G && /HLGRID_START/.test(G.idx)) console.log("  (HLGRID is already on main: the before-the-merge byte check is skipped)");
  else if (G) { ok("index.html taken out = origin/main (merge base " + G.mb.slice(0, 8) + ") byte for byte", B_SRC === G.idx); ok("house.js taken out = origin/main byte for byte", B_HJS === G.hjs); }
  else console.log("  (no git here: the byte-for-byte check against origin/main is skipped)"); }
const code = s => s.replace(/\/\/[^\n]*/g, "");
{ const eng = SRC.slice(SRC.indexOf("// HOUSEENG_START"), SRC.indexOf("// HOUSEENG_END")), pcs = (eng.match(/\/\*HLGRID\*\/(?:(?!\/\*HLGRID)[\s\S])*?\/\*HLGRID_\*\//g) || []);
  ok("the engine: 6 marked pieces, pure (no householdData, no clock, no db, no app reader)", pcs.length === 6 && !/householdData|_todayStr|Date|\bdb\b|hhJobs|hlLive|document|HA_LS/.test(code(pcs.join("\n"))), pcs.length);
  const blk = code(SRC.slice(SRC.indexOf("// HLGRID_START"), SRC.indexOf("// HLGRID_END")));
  ok("the HLGRID block writes nothing (no db, no storage, no timers)", !/\bdb\b|HA_LS|localStorage|setTimeout|setInterval/.test(blk));
  ok("hdOv and hpOv hand the plan the same links, behind typeof hlEngOv", count(SRC, 'if(typeof hlEngOv==="function"){ const lk=hlEngOv(); if(lk) o.links=lk; }') === 1 && count(HJS, 'links:(typeof hlEngOv==="function"&&hlEngOv())||undefined') === 1);
  ok("no 🔀 in index.html", SRC.indexOf("\u{1F500}") < 0); }

// ── e. the engine alone ──
console.log("e. the engine alone");
const engOf = s => { const w = {}; vm.createContext(w); const a = s.indexOf("// HOUSEENG_START"), b = s.indexOf("// HOUSEENG_END"); vm.runInContext(s.slice(a, b) + "\nthis.HouseEng=HouseEng;", w); return w.HouseEng; };
const E = engOf(SRC), E0 = engOf(B_SRC);
const R = o => Object.assign({ status: "active", area: "cleaning", level: 1, minutes: 10 }, o);
const T = () => ({ jobs: {
  m_fridge: R({ label: "Clean out the fridge", who: "mom", cad: "wk:5", minutes: 20 }),
  a_haul: R({ label: "Haul the fridge things", who: "kid_a", cad: "7d", lastDone: "2026-12-02" }),
  m_couch: R({ label: "Spot clean the couch", who: "mom", cad: "14d", lastDone: "2026-11-28", minutes: 15 }),
  b_covers: R({ label: "Swap the seat covers", who: "kid_b", cad: "14d", lastDone: "2026-12-01" }),
  a_dust: R({ label: "Dust", who: "kid_a", cad: "3d", lastDone: "2026-12-05" }),
  b_sweep: R({ label: "Sweep", who: "kid_b", cad: "wk:0,2,4" }),
  h_teeth: R({ label: "Brush teeth", who: "kid_a", cad: "daily", area: "health" }),
  a_laundry: R({ label: "Start a load", who: "kid_a", cad: "7d", laundry: "wash" }),
  g_rug: R({ label: "Shake the rug", who: "grab", cad: "7d" }) } });
const P = () => ({ mom: { school: 120, weekend: 120, level: 3 }, dad: { school: 60, weekend: 60, level: 3 }, kid_a: { school: 30, weekend: 30, level: 1 }, kid_b: { school: 30, weekend: 30, level: 1 } });
const OV = (links, x) => Object.assign({ kids: ["kid_a", "kid_b"], slots: ["morning", "afternoon", "chores", "evening"], rotPeriod: {}, on: "2026-11-09", minDefault: {}, missed: { from: "2026-12-07", wait: { a_haul: 2, b_covers: 0, m_fridge: 1 }, keep: {}, roll: {} } }, links ? { links } : {}, x || {});
const LK = (made) => ({ lk_m_fridge: { lead: "m_fridge", f: { a_haul: "after" }, made: made || "2026-12-01" }, lk_m_couch: { lead: "m_couch", f: { b_covers: "same" }, made: made || "2026-12-01" } });
const on = (run, id) => run.filter(p => p.plan[id]).map(p => p.iso);
{ const a = E.run(T(), FROM, 28, P(), OV()), b = E0.run(T(), FROM, 28, P(), OV());
  ok("no links: 28 days = the engine before, byte for byte", J(a) === J(b));
  ok("links: {} or a link of chores not in the table: the same again", J(E.run(T(), FROM, 28, P(), OV({}))) === J(b) && J(E.run(T(), FROM, 28, P(), OV({ lk_x: { lead: "nope", f: { a_haul: "same" } }, lk_y: { lead: "m_fridge", f: { nope: "same" } } }))) === J(b));
  ok("before: the haul and the fridge are on different days (" + on(b, "a_haul").join(",") + " vs " + on(b, "m_fridge").join(",") + ")", J(on(b, "a_haul")) !== J(on(b, "m_fridge")) && on(b, "m_fridge").length === 4);
  const t0 = T(), p0 = P(), o0 = OV(LK()), sig = J([t0, p0, o0]), r = E.run(t0, FROM, 28, p0, o0);
  ok("linked: the haul is on every day the fridge is, and on no other (4 Saturdays)", J(on(r, "a_haul")) === J(on(r, "m_fridge")) && J(on(r, "m_fridge")) === J(["2026-12-12", "2026-12-19", "2026-12-26", "2027-01-02"]), on(r, "a_haul"));
  ok("linked: the seat covers are on every couch day, and on no other", J(on(r, "b_covers")) === J(on(r, "m_couch")) && on(r, "m_couch").length === 2, [on(r, "b_covers"), on(r, "m_couch")]);
  ok("the leads' own days did not move", J(on(r, "m_fridge")) === J(on(b, "m_fridge")) && J(on(r, "m_couch")) === J(on(b, "m_couch")));
  const d = r.find(p => p.iso === "2026-12-12"), x = d.plan.a_haul;
  ok("the follower's row: its own person, why \"linked\", its lead's kind and lateness, link = the lead", x.who === "kid_a" && x.why === "linked" && x.link === "m_fridge" && x.k === d.plan.m_fridge.k && x.late === 0 && x.house === true && x.mins === 10 && d.list.kid_a.indexOf("a_haul") >= 0, x);
  ok("nothing passed in was changed; the same input gives the same plan", J([t0, p0, o0]) === sig && J(E.run(T(), FROM, 28, P(), OV(LK()))) === J(r));
  const pz = P(); pz.kid_a.school = 0; pz.kid_a.weekend = 0; const z = E.day(T(), "2026-12-12", pz, OV(LK()));
  ok("no minutes left: the follower still lands, and takes no minutes (never Up for Grabs, never moved)", !!z.plan.a_haul && z.plan.a_haul.who === "kid_a" && z.used.kid_a === 0 && !z.over.some(o => o.id === "a_haul"), [z.used, z.over]);
  const m = E.run(T(), FROM, 7, P(), OV(LK("2026-12-12")));
  ok("a link made on Saturday 12/12 does not hold that day (the follower keeps its own days), and holds from Sunday", J(m.slice(0, 6)) === J(b.slice(0, 6)) && !m[5].plan.a_haul === !b[5].plan.a_haul);
  const tk = T(); tk.jobs.a_haul.lastDone = "2026-12-12"; const k = E.day(tk, "2026-12-12", P(), OV(LK()));
  ok("the follower already done today: not handed out again", !k.plan.a_haul && !!k.plan.m_fridge);
  const off = E.day(T(), "2026-12-12", P(), OV(LK(), { off: { kid_a: 1 } }));
  ok("😷 Kid Off: the follower is not on that kid's list", !off.plan.a_haul && !!off.plan.m_fridge);
  const sk = E.day(T(), "2026-12-12", P(), OV(LK(), { skip: { a_haul: 1 } }));
  ok("✕ skipped this time: not handed out", !sk.plan.a_haul);
  // the follower not done on the lead's day
  const t1 = T(); t1.jobs.m_fridge.lastDone = "2026-12-12";
  const c1 = [{ id: "a_haul", turn: "kid_a", k: "set", since: "2026-12-12", by: "kid_a", sk: 1 }];
  const s1 = E.day(t1, "2026-12-13", P(), OV(LK(), { carry: c1 })), s2 = E.day(t1, "2026-12-14", P(), OV(LK(), { carry: c1 })), s3 = E.day(t1, "2026-12-15", P(), OV(LK(), { carry: c1 }));
  ok("Mom did the fridge, the kid did not haul: Sunday and Monday it is still on the kid's list (carried, 1 and 2 days late; its wait is 2)", !!s1.plan.a_haul && s1.plan.a_haul.why === "carried" && s1.plan.a_haul.late === 1 && s1.plan.a_haul.who === "kid_a" && s1.plan.a_haul.link === "m_fridge" && !s1.plan.m_fridge && s2.plan.a_haul.late === 2, [s1.plan.a_haul, s2.plan.a_haul]);
  ok("…Tuesday, past its wait, it drops (missed \"wait\"), once", !s3.plan.a_haul && J(s3.missed.filter(x => x.id === "a_haul").map(x => [x.why, x.since, x.turn])) === J([["wait", "2026-12-12", "kid_a"]]), s3.missed);
  ok("…with 📌 it never drops", !!E.day(t1, "2026-12-20", P(), OV(LK(), { carry: c1, missed: { from: "2026-12-07", wait: { a_haul: 2 }, keep: { a_haul: 1 }, roll: {} }, skip: { m_fridge: 1 } })).plan.a_haul);
  const t2 = T(); t2.jobs.a_haul.lastDone = "2026-12-13"; ok("…done on Sunday: gone from Monday", !E.day(t2, "2026-12-14", P(), OV(LK(), { carry: c1 })).plan.a_haul);
  const c2 = c1.concat([{ id: "m_fridge", turn: "mom", k: "set", since: "2026-12-12", by: "mom", sk: 1 }]), s4 = E.day(T(), "2026-12-13", P(), OV(LK(), { carry: c2 }));
  ok("neither done on Saturday: Sunday they are together again, both 1 day late", !!s4.plan.m_fridge && !!s4.plan.a_haul && s4.plan.m_fridge.late === 1 && s4.plan.a_haul.late === 1 && s4.plan.a_haul.why === "linked", [s4.plan.m_fridge, s4.plan.a_haul]);
  // chores the plan cannot line up
  const no = { l1: { lead: "h_teeth", f: { a_dust: "same" }, made: "2026-12-01" }, l2: { lead: "m_couch", f: { a_laundry: "same", g_rug: "same" }, made: "2026-12-01" } };
  ok("a health lead, a laundry follower, an Up for Grabs follower: everything keeps its own days (= no links)", J(E.run(T(), FROM, 28, P(), OV(no))) === J(b));
  ok("linkable(): house chores the plan hands out only", E.linkable(T().jobs.a_haul) && !E.linkable(T().jobs.h_teeth) && !E.linkable(T().jobs.a_laundry) && !E.linkable(T().jobs.g_rug) && !E.linkable(R({ who: "kid_a", cad: "once" })) && !E.linkable(R({ who: "kid_a", cad: "7d", rot: "x" })) && !E.linkable(R({ who: "kid_a", cad: "7d", status: "retired" })) && !E.linkable(null));
  const ch = { l1: { lead: "m_fridge", f: { a_haul: "same" }, made: "2026-12-01" }, l2: { lead: "a_haul", f: { a_dust: "same" }, made: "2026-12-01" } }, rc = E.run(T(), FROM, 28, P(), OV(ch));
  ok("a lead that is a follower elsewhere (hand-made data): its own followers keep their days, nothing lost", J(on(rc, "a_haul")) === J(on(rc, "m_fridge")) && J(on(rc, "a_dust")) === J(on(b, "a_dust")), [on(rc, "a_dust"), on(b, "a_dust")]);
  const tO = T(); tO.jobs.a_haul.lastDone = "2026-11-18"; tO.jobs.b_covers.lastDone = "2026-11-10";
  const old = E.run(tO, "2026-11-23", 14, P(), OV(LK("2026-11-01"), { missed: undefined })), old0 = E0.run(tO, "2026-11-23", 14, P(), OV(null, { missed: undefined }));
  ok("before the missed-chores rules (an old date): the follower still lands on its lead's day; the leads as before", J(on(old, "a_haul")) === J(on(old, "m_fridge")) && J(on(old, "m_fridge")) === J(on(old0, "m_fridge")), [on(old, "a_haul"), on(old, "m_fridge")]);
}

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
const LINKS = { lk_m_fridgeout: { lead: "m_fridgeout", f: { c_a_haul: "after" }, made: "2026-12-01" }, lk_m_couch: { lead: "m_couch", f: { c_b_covers: "same" }, made: "2026-12-01" } };
function tree(o) {
  o = o || {}; const fx = JSON.parse(J(FX.db));
  fx.household = HW.household("on"); const jb = fx.household.jobs;
  jb.m_fridgeout = K({ label: "Clean out the fridge", emoji: "🥬", who: "mom", slot: "", cad: "wk:5", minutes: 20, src: { kind: "momChore", id: "fridgeout" }, order: 5 });
  jb.c_a_haul = K({ label: "Haul the fridge things", emoji: "🚚", who: "kid_a", slot: "chores", cad: "7d", minutes: 10, pts: 10, lastDone: "2026-12-02", order: 9 });
  jb.m_couch = K({ label: "Spot clean the couch", emoji: "🛋", who: "mom", slot: "", cad: "14d", minutes: 15, lastDone: "2026-11-26", src: { kind: "momChore", id: "couch" }, order: 6 });
  jb.c_b_covers = K({ label: "Swap the seat covers", emoji: "🧺", who: "kid_b", slot: "chores", cad: "14d", minutes: 10, pts: 10, lastDone: "2026-12-01", order: 9 });
  Object.keys(fx.household.people).forEach(w => { fx.household.people[w] = { school: w === "kid_d" ? 0 : 120, weekend: w === "kid_d" ? 0 : 120 }; });
  fx.calendar.coops = {}; fx.calendar.holidays = {}; fx.calendar.vacations = {};
  if (o.links) fx.household.links = JSON.parse(J(o.links));
  return fx;
}
async function world(o) {
  o = o || {};
  const clock = S.makeClock(new Date(2026, 11, 6, 0, 0, 30).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = HW.archBlind(HW.guarded(S.makeDb(tree(o), clock, sched)));
  let seed = 20261209; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const A = S.bootDevice({ name: "A", dev: "devA", db, clock, sched, family: FX.family, indexPath: o.base ? BASE_PATH : INDEX, globals: { Math: M } });
  A.momOn(); await sched.run(clock.now + 60000); A.fn("dayRollCheck")(); await sched.run(clock.now + 180000);
  vm.runInContext(o.base ? B_HJS : HJS, A.ctx, { filename: "house.js" });
  const W = { A, db, clock, sched, o, R: e => A.run(e) };
  W.set = (iso, h, m) => { const p = iso.split("-").map(Number); clock.now = new Date(p[0], p[1] - 1, p[2], h || 0, m || 0, 0).getTime(); };
  W.at = async (iso, h, m) => { await sched.run(clock.now); W.set(iso, h, m);
    A.run("haMomOn()"); try { A.fn("dayRollCheck")(); } catch (e) { } await sched.run(clock.now + 5000); try { A.run("typeof hdTick==='function'&&hdTick()"); } catch (e) { } await sched.run(clock.now + 5000); A.run('tab="kids"; day=_todayDay;'); };
  // every kid ticks every row due (or late) today on their own lists (but `skip`: [who, label] pairs); Mom and Dad tick every row on theirs
  W.tickAll = async (skip) => { skip = skip || []; A.run('haMomOff(); tab="kids"; day=_todayDay;');
    for (const k of KIDS) {
      const morn = JSON.parse(A.run('JSON.stringify((function(){ return morningDueIdx("' + k + '",day).filter(function(i){ return !mStepDoneOn("' + k + '",day,i); }); })())'));
      for (const i of morn) { A.run('toggleMorningStep("' + k + '",' + i + ')'); await sched.run(clock.now + 300); }
      for (const sl of ["afternoon", "chores", "evening"]) {
        const due = JSON.parse(A.run('JSON.stringify((function(){ var s=rtStepsFor("' + sl + '","' + k + '")||[]; return s.map(function(st,i){ return i; }).filter(function(i){ return rtDueOrLate("' + sl + '","' + k + '",day,i,s[i])&&!rtDoneOn("' + sl + '","' + k + '",day,i)&&!' + J(skip) + '.some(function(x){ return x[0]==="' + k + '"&&x[1]===s[i].label; }); }); })())'));
        for (const i of due) { A.run('toggleRtStep("' + sl + '","' + k + '",' + i + ')'); await sched.run(clock.now + 300); }
      }
    }
    A.run("haMomOn()");
    for (const [w, all, done, tog] of [["mom", "mcAll", "mcDoneOn", "mcToggle"], ["dad", "dcAll", "dcDoneOn", "dcToggle"]]) {
      const ks = JSON.parse(A.run('JSON.stringify((function(){ var L=' + all + '(), t=_todayStr(); return Object.keys(L).filter(function(k){ return k.charAt(0)!=="_"&&L[k]&&cadDueOn(L[k].cad||"daily",_todayDay)&&!' + done + '(t,k); }).map(function(k){ return [k,L[k].label]; }); })())')).filter(k => !skip.some(x => x[0] === w && x[1] === k[1]));
      for (const k of ks) { A.run(tog + '(' + J(k[0]) + ')'); await sched.run(clock.now + 300); } }
    await sched.run(clock.now + 3000); };
  W.hd = iso => db.get("houseDay/" + iso) || null;
  W.plan = iso => { const r = W.hd(iso); const o = {}; Object.keys((r && r.plan) || {}).sort().forEach(id => { const x = r.plan[id]; o[id] = { who: x.who, k: x.k, late: x.late || 0, why: x.why, link: x.link || "" }; }); return o; };
  W.stored = iso => { const r = JSON.parse(J(W.hd(iso))); if (!r) return null; const o = {}; ["plan", "over", "miss", "wait", "grabs", "skip", "done"].forEach(k => { if (r[k]) o[k] = r[k]; }); if (o.done) Object.values(o.done).forEach(d => { delete d.at; delete d.ts; }); return o; };
  W.kidList = (k) => JSON.parse(A.run('JSON.stringify((rtStepsFor("chores","' + k + '",false,_todayDay)||[]).filter(function(st){ return st&&st.house; }).map(function(st){ return st.label; }))'));
  W.job = id => JSON.parse(J(db.get("household/jobs/" + id) || null));
  return W;
}
async function replay(o, to, each) {
  const W = await world(o); W.lists = {};
  for (const d of days(FROM, to)) {
    await W.at(d, 7, 0); W.lists[d] = { kid_a: W.kidList("kid_a"), kid_b: W.kidList("kid_b") }; if (each) { await W.at(d, 10, 0); await each(W, d); }
    await W.at(d, 20, 30); await W.tickAll(o.skip && o.skip(d));
  }
  return W;
}
const TO = "2026-12-20", ALL = days(FROM, TO);

(async function () {
  // ── r. the replay ──
  console.log("r. two weeks, every day built and ticked");
  let look = null;
  const W = await replay({ links: LINKS }, TO, async (w, d) => { if (d === FROM) look = JSON.parse(w.R("JSON.stringify(hpRun().map(function(p){ return {iso:p.iso,ids:Object.keys(p.plan||{}).filter(function(id){ return (p.plan[id]||{}).house; }).sort()}; }))")); });
  const built = ALL.filter(d => W.hd(d) && W.hd(d).built && W.hd(d).built.ok);
  ok("every day's plan was built and stored (" + built.length + " of " + ALL.length + ")", built.length === ALL.length);
  const dOn = id => ALL.filter(d => W.plan(d)[id]);
  ok("stored: the haul is on the fridge's days and no other (Sat 12/12, Sat 12/19)", J(dOn("c_a_haul")) === J(dOn("m_fridgeout")) && J(dOn("m_fridgeout")) === J(["2026-12-12", "2026-12-19"]), [dOn("c_a_haul"), dOn("m_fridgeout")]);
  ok("stored: the seat covers are on the couch's day and no other (" + dOn("m_couch").join(", ") + ")", J(dOn("c_b_covers")) === J(dOn("m_couch")) && dOn("m_couch").length === 1, [dOn("c_b_covers"), dOn("m_couch")]);
  const p = W.plan("2026-12-12");
  ok("the stored row: kid_a, why \"linked\", link = m_fridgeout", p.c_a_haul && p.c_a_haul.who === "kid_a" && p.c_a_haul.why === "linked" && p.c_a_haul.link === "m_fridgeout", p.c_a_haul);
  ok("on kid_a's own list that Saturday, and on no other day", ALL.filter(d => W.lists[d].kid_a.indexOf("Haul the fridge things") >= 0).join() === "2026-12-12,2026-12-19", ALL.filter(d => W.lists[d].kid_a.indexOf("Haul the fridge things") >= 0));
  ok("on kid_b's own list on the couch's day only", ALL.filter(d => W.lists[d].kid_b.indexOf("Swap the seat covers") >= 0).join() === dOn("m_couch").join());
  const dn = (W.hd("2026-12-12").done || {}).c_a_haul;
  ok("the kid's tick: done by chore on that day, and the chore's last-done is that Saturday", !!dn && dn.who === "kid_a" && W.job("c_a_haul").lastDone === "2026-12-19" && (W.hd("2026-12-19").done || {}).c_a_haul.who === "kid_a", [dn, W.job("c_a_haul")]);
  ok("nothing of either follower was missed, waiting or Up for Grabs on any day", ALL.every(d => { const r = W.hd(d) || {}; return ["miss", "wait", "over", "grabs"].every(k => !(r[k] || {}).c_a_haul && !(r[k] || {}).c_b_covers); }));
  const lk = id => look.filter(x => x.ids.indexOf(id) >= 0 && x.iso <= TO).map(x => x.iso);
  ok("the look-ahead on Monday 12/07 (hpRun: 📅 Schedule, 🔗 Linked's next dates) = what was built, for all four chores", ["m_fridgeout", "c_a_haul", "m_couch", "c_b_covers"].every(id => J(lk(id)) === J(dOn(id))), ["m_fridgeout", "c_a_haul", "m_couch", "c_b_covers"].map(id => [lk(id), dOn(id)]));
  const pg = (() => { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; try { W.R("rlHistReady()"); } catch (e) { } W.R('tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId=""; hhView="links"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); })();
  ok("🔗 Linked: no \"not lined up yet\", no \"keeps its own days\"; the new sentence, not step 1's \"For now\"", pg.indexOf("Clean out the fridge") >= 0 && pg.indexOf("not lined up yet") < 0 && pg.indexOf("keeps its own days") < 0 && pg.indexOf("starting the day after you link them") >= 0 && pg.indexOf("For now this list") < 0, pg.length);

  console.log("s. a Saturday the kid does not haul");
  const W2 = await replay({ links: LINKS, skip: d => d === "2026-12-12" ? [["kid_a", "Haul the fridge things"]] : [] }, "2026-12-16");
  const wt = +W2.R('(function(){ var o=hdMissedOv(); return (o&&o.wait&&o.wait.c_a_haul)||0; })()'), q = d => W2.plan(d).c_a_haul, ms = d => ((W2.hd(d) || {}).miss || {}).c_a_haul;
  ok("Mom's fridge was done on Saturday; the haul was not", !!(W2.hd("2026-12-12").done || {}).m_fridgeout && !(W2.hd("2026-12-12").done || {}).c_a_haul);
  if (wt >= 1) { ok("the haul's own wait is " + wt + " day(s): Sunday it is still on kid_a's list, carried 1 day late, with no fridge beside it", !!q("2026-12-13") && q("2026-12-13").why === "carried" && q("2026-12-13").late === 1 && q("2026-12-13").who === "kid_a" && !W2.plan("2026-12-13").m_fridgeout && W2.lists["2026-12-13"].kid_a.indexOf("Haul the fridge things") >= 0, q("2026-12-13"));
    ok("…ticked on Sunday: gone from Monday on, nothing missed", !!(W2.hd("2026-12-13").done || {}).c_a_haul && !q("2026-12-14") && !q("2026-12-15") && ["2026-12-13", "2026-12-14", "2026-12-15", "2026-12-16"].every(d => !ms(d))); }
  else { ok("the haul's own wait is 0 days: Sunday it is off the list and noted as missed, once", !q("2026-12-13") && !!ms("2026-12-13") && !ms("2026-12-14"), [q("2026-12-13"), ms("2026-12-13")]); }
  ok("the next Saturday is not disturbed: no haul on any day from Monday to Wednesday", !q("2026-12-14") && !q("2026-12-15") && !q("2026-12-16"));

  // ── n. no links ──
  console.log("n. no links stored");
  const Wn = await replay({}, TO), Wb = await replay({ base: true }, TO);
  const diff = ALL.filter(d => J(Wn.stored(d)) !== J(Wb.stored(d)));
  ok("two weeks of stored days (plan, over, miss, wait, grabs, skip, done) = the app before's", diff.length === 0 && ALL.every(d => Wn.stored(d)), diff);
  ok("the kids' lists each day, the bank and the chore table = the app before's", J(Wn.lists) === J(Wb.lists) && J(Wn.db.get("bank")) === J(Wb.db.get("bank")) && J(Wn.db.get("household/jobs")) === J(Wb.db.get("household/jobs")));
  ok("the same number of writes", Wn.db.log.length === Wb.db.log.length, [Wn.db.log.length, Wb.db.log.length]);
  ok("before linking, the haul sat on its own days (" + ALL.filter(d => Wn.plan(d).c_a_haul).join(", ") + "), not the fridge's", J(ALL.filter(d => Wn.plan(d).c_a_haul)) !== J(ALL.filter(d => Wn.plan(d).m_fridgeout)));

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

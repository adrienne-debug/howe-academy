/*
 * 🆕 FIRSTWEEKASK (Andrew 2026-12-24, the brand-new family walk) — a replay. A brand-new family opens the app with no plan, so the
 * week's self-build returns at its first line; then Mom puts her first subject on the schedule. Before: nothing asked for the
 * build again and the Schedule stayed empty until the app was reopened. Now every later curriculum answer (this
 * device's own write or another device's) asks once more, only while no week was ever built on the device.
 *
 * The WHOLE app runs in the demo-week sandbox (test_fixtures/demo_week_sandbox.js: a pretend database in memory, one virtual
 * clock; nothing leaves the computer). The family is the synthetic living_demo_family.json with its curriculum held back.
 *
 *   A. the block and its two call lines
 *   B. control: with the ask switched off, the plan arrives and no week is built (the fault of the walk)
 *   C. the plan arrives from another device: both open devices ask, ONE builds (one committed claim), the week is on the board
 *   D. the plan is written on this device (its own write comes back as an echo): that answer asks, and the week is built
 *   E. a family already going: the ask says no and sets no timer
 *
 *   run:  node test_first_week_ask.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const INDEX = path.join(__dirname, "index.html");
const src = fs.readFileSync(INDEX, "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } }
const ms = (y, m, d, h, mi) => new Date(y, m - 1, d, h || 0, mi || 0, 30).getTime();

// ── A. the marks ──
const a = src.indexOf("// FIRSTWEEKASK_START"), b = src.indexOf("// FIRSTWEEKASK_END");
ok("A: one FIRSTWEEKASK block, right after AUTOBUILD (outside it: that block is run alone by its own tests)", a > 0 && b > a && src.indexOf("// FIRSTWEEKASK_START", a + 1) < 0 && src.slice(0, a).endsWith("// ABFIRST_END\n// AUTOBUILD_END\n"));
const blk = src.slice(a, b), code = blk.replace(/^\/\/.*$/gm, "");
ok("A: it only asks — the same autoGenerateWeekIfNeeded, no build, no write of its own", /setTimeout\(autoGenerateWeekIfNeeded,3000\)/.test(code) && !/db\.ref|\.set\(|\.update\(|gwCommit|generateWeek\(|_abBuild|HA_LS\.setItem/.test(code));
ok("A: gated on 'no week ever built here' and on today being in the plan", /_haNoWeekYet\(\)\) return false/.test(code) && /if\(!weekNumForDate\(_todayStr\(\)\)\) return false/.test(code));
ok("A: it wraps currOnValue from inside the block and asks only on a LATER answer (the first one asks by itself, as before)",
  /const fwaCurr0=currOnValue;\ncurrOnValue=function\(v\)\{/.test(code) && /const r=fwaCurr0\(v\);\n  if\(later\)\{ try\{ fwaAsk\(\); \}catch\(e\)\{\} \}/.test(code));
ok("A: no other line of the app names it (the listener, the Builder and the build are as they were)", (src.slice(0, a) + src.slice(b)).indexOf("fwaAsk") < 0);
ok("A: the listener still calls currOnValue by name, so the wrap is what runs", src.indexOf('db.ref("curriculum").on("value",s=>{ currOnValue(s.val()); });') > 0);
ok("A: no kid or family name in the block", !/lincoln|ellis|lucy|julian|andrew|howe|dewalt|burris/i.test(blk));

// ── the world: the demo family, its curriculum held back ──
function world() {
  const clock = S.makeClock(ms(2026, 11, 9, 9, 5)); clock.boot = clock.now;   // Monday of the demo grid's week 1, school has started
  const sched = S.makeScheduler(clock);
  const tree = JSON.parse(JSON.stringify(FX.db)); const curr = tree.curriculum; delete tree.curriculum;
  const db = S.makeDb(tree, clock, sched);
  const boot = (name, dev) => S.bootDevice({ name, dev, db, clock, sched, family: FX.family, indexPath: INDEX });
  const flush = async (msAhead) => { await sched.run(clock.now + (msAhead == null ? 30000 : msAhead)); };
  return { clock, sched, db, curr, boot, flush };
}
const weekTasks = db => Object.keys(db.get("week1/tasks") || {}).length;
const claims = (db, mark) => db.writesSince(mark).filter(w => w.op === "tx" && /^week1\/meta\/building$|building/.test(w.path) && w.committed);

(async () => {
  // ── B. control: the ask switched off ──
  {
    const W = world(), A = W.boot("mom", "devA"); A.momOn(); await W.flush(60000);
    ok("B premise: a brand-new family — no plan, no week, the self-build has nothing to do", !W.db.get("ha_active_wk") && !weekTasks(W.db) && A.fn("weekNumForDate")(A.fn("_todayStr")()) == null && A.fn("_haNoWeekYet")() === true);
    A.run("fwaAsk=function(){ return false; }");   // the wrap calls it by name, so this is the app before
    W.db.api("devX").ref("curriculum").set(W.curr); await W.flush(180000);
    ok("B: the plan arrived (today is in week 1) and, with no ask, no week was built in 3 minutes — the fault of the walk", A.fn("weekNumForDate")(A.fn("_todayStr")()) === 1 && !weekTasks(W.db) && !W.db.get("ha_active_wk"));
  }
  // ── C. the plan arrives from another device ──
  {
    const W = world(), A = W.boot("mom", "devA"), B = W.boot("kid", "devB"); A.momOn(); await W.flush(60000);
    ok("C premise: two devices open, no week", !weekTasks(W.db) && !W.db.get("ha_active_wk"));
    const mark = W.db.log.length;
    W.db.api("devX").ref("curriculum").set(W.curr); await W.flush(60000);
    const ws = W.db.writesSince(mark), txs = ws.filter(w => w.op === "tx" && w.committed && /^week1\//.test(w.path));
    ok("C: week 1 is on the board within a minute, ha_active_wk = week1", weekTasks(W.db) > 20 && W.db.get("ha_active_wk") === "week1", { tasks: weekTasks(W.db), wk: W.db.get("ha_active_wk") });
    ok("C: ONE device built it — the week's tasks were written by one device only", new Set(ws.filter(w => /^week1\/tasks/.test(w.path) || (w.op === "update" && (w.keys || []).some(k => /week1\/tasks/.test(k)))).map(w => w.dev)).size <= 1 && txs.length >= 1, txs.map(w => w.dev + " " + w.path));
    ok("C: both devices show the week", A.tasks().length > 20 && B.tasks().length === A.tasks().length, [A.tasks().length, B.tasks().length]);
    ok("C: once built, the ask says no on both", A.fn("fwaAsk")() === false && B.fn("fwaAsk")() === false);
    const m2 = W.db.log.length; W.db.api("devX").ref("curriculum/note").set("x"); await W.flush(60000);
    ok("C: a later curriculum change builds nothing again", !W.db.writesSince(m2).some(w => /^week\d+\/tasks/.test(w.path) || w.op === "tx"), W.db.writesSince(m2).map(w => w.op + " " + w.path).slice(0, 6));
  }
  // ── D. the plan is written on this device ──
  {
    const W = world(), A = W.boot("mom", "devA"); A.momOn(); await W.flush(60000);
    const asked0 = A.run("var __asks=0; (function(){ var f=fwaAsk; fwaAsk=function(){ var r=f(); if(r) __asks++; return r; }; })(); __asks");
    A.set("currData", JSON.parse(JSON.stringify(W.curr)));   // the Builder's apply changes the copy in memory, then writes
    A.run('lastCurrWrite=Date.now(); db.ref("curriculum").update(currData);');
    await W.flush(60000);
    ok("D: this device's own write came back as an echo and that answer asked", asked0 === 0 && A.get("__asks") >= 1, A.get("__asks"));
    ok("D: week 1 is on the board, ha_active_wk = week1", weekTasks(W.db) > 20 && W.db.get("ha_active_wk") === "week1", { tasks: weekTasks(W.db) });
    ok("D: asked again, it says no (a week exists)", A.fn("fwaAsk")() === false);
  }
  // ── E. a family already going ──
  {
    const clock = S.makeClock(ms(2026, 11, 9, 9, 5)); clock.boot = clock.now;
    const sched = S.makeScheduler(clock), db = S.makeDb(FX.db, clock, sched);
    const A = S.bootDevice({ name: "mom", dev: "devA", db, clock, sched, family: FX.family, indexPath: INDEX }); A.momOn();
    await sched.run(clock.now + 120000);
    ok("E premise: the family with a plan built its week by itself, as before", Object.keys(db.get("week1/tasks") || {}).length > 20);
    let timers = 0; const st = A.ctx.setTimeout; A.ctx.setTimeout = function () { timers++; return st.apply(null, arguments); };
    ok("E: the ask says no and sets no timer", A.fn("fwaAsk")() === false && timers === 0);
    A.ctx.setTimeout = st;
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

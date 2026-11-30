/*
 * NFMORN — a kid with NO Morning list at all is not "🌅 Morning routine not done" (new-family design 1.2 #11, slice 6;
 * the hub's go 2026-11-30). The rule is NOLISTS' (her decision 2026-11-29: "if there's no morning chores, then there's
 * really none of the rules are activated"): the alarms ask nlMorn, which is morningComplete for a kid with a list and
 * "no carried item open" for a kid without one.
 *
 * Two lines change: 🔴 Now on Home Base ("Morning routine not done: …") and the Schedule's 10:30 alert ("Morning tasks
 * still unchecked"). The gates, the slot records and every other caller are untouched.
 *
 * Checks:
 *   A. the two marked lines are there
 *   B. a made-up family with no Morning lists: no alarm on Home Base or the Schedule (the app before: both alarms)
 *   C. the same family where one kid has a list: that kid is named until it's done, the other never; done → no alarm
 *   D. Howe: every Howe kid always has a Morning list (any saved state), and Home Base + the Schedule alert are byte for
 *      byte the app before's — not done, half done, all done
 *
 *   run:  node test_newfam_morning_alarm.js
 *         NFMORN_BEFORE_SRC=<a clean index.html>  node test_newfam_morning_alarm.js   (take "the app before" from that file)
 *         NFMORN_INDEX=<a changed copy of index.html>  node test_newfam_morning_alarm.js   (a fault run)
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const S = require("./test_fixtures/demo_week_sandbox.js");

const INDEX = process.env.NFMORN_INDEX || path.join(__dirname, "index.html");
const src = fs.readFileSync(INDEX, "utf8");

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + String(extra).slice(0, 300) + ")" : "")); }
}

// ── the app before: this tree with the two NFMORN lines put back (or a clean file) ────────────────────────────────────────
const LINES = [
  ["  const morningWaiting=isSchoolDay?SL_KIDS.filter(k=>{ try{ return !((typeof nlMorn===\"function\")?nlMorn:morningComplete)(k,today); }catch(e){ return false; } }):[];   // NFMORN:",
   "  const morningWaiting=isSchoolDay?SL_KIDS.filter(k=>{ try{ return !morningComplete(k,today); }catch(e){ return false; } }):[];"],
  ["  const mornUndone=SL_KIDS.some(k2=>!((typeof nlMorn===\"function\")?nlMorn:morningComplete)(k2,day));   // NFMORN:",
   "  const mornUndone=SL_KIDS.some(k2=>!morningComplete(k2,day));"],
];
let beforePath = process.env.NFMORN_BEFORE_SRC;
if (!beforePath) {
  const real = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  let b = real;
  LINES.forEach(([now, was]) => {
    const i = b.indexOf(now); if (i < 0) return;
    const e = b.indexOf("\n", i);
    b = b.slice(0, i) + was + b.slice(e);
  });
  beforePath = path.join(os.tmpdir(), "nfmorn_before_" + process.pid + ".html");
  fs.writeFileSync(beforePath, b);
}
const beforeSrc = fs.readFileSync(beforePath, "utf8");

// A. the lines
ok("A1 🔴 Now's line asks nlMorn (marked NFMORN)", src.indexOf(LINES[0][0]) >= 0);
ok("A2 the Schedule's 10:30 alert asks nlMorn (marked NFMORN)", src.indexOf(LINES[1][0]) >= 0);
ok("A3 the app before has neither", beforeSrc.indexOf("// NFMORN:") < 0 && beforeSrc.indexOf(LINES[0][1]) >= 0 && beforeSrc.indexOf(LINES[1][1]) >= 0);
ok("A4 morningComplete itself is unchanged (byte for byte the app before's)",
  (() => { const f = s => { const a = s.indexOf("function morningComplete(kid,d){"); return a < 0 ? null : s.slice(a, s.indexOf("\n}\n", a)); }; return f(src) !== null && f(src) === f(beforeSrc); })());

// ── boot ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FAMILY = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day",
  firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" },
  roster: [{ id: "nora", name: "Nora", color: "#1e3a5f", badge: "#dbeafe", schoolAge: true }, { id: "teo", name: "Teo", color: "#c45e1a", badge: "#ffedd5", schoolAge: false }] };
const START = new Date(2026, 10, 24, 10, 45, 0).getTime();   // Tuesday 24 Nov 2026, 10:45 — a school day, inside the 10:30 alert
async function boot(indexPath, family, tree) {
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(tree || {}, clock, sched);
  const A = S.bootDevice({ name: family ? "newfam" : "howe", dev: "dev_a", db, clock, sched, family, indexPath });
  await sched.run(clock.now + 3000);
  A.momOn();
  await sched.run(clock.now + 3000);
  return { A, sched, clock };
}
function homeBase(B) {
  const c = B.A.ctx.document.getElementById("content"); c.innerHTML = "";
  B.A.run('tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="plan"; renderMomsPlan(document.getElementById("content"))');
  return String(c.innerHTML);
}
function schedAlert(B) {
  const el = B.A.ctx.document.getElementById("sl-alert"); el.textContent = ""; el.className = "";
  // the skylight draws only off Mom mode, on the Schedule tab (a kid's view of it): Mom mode off for the drawing, then back on
  B.A.run('haMomOff(); tab="schedule"; schedShowAdmin=false; schedShowHistory=false; schedShowPace=false; schedShowBoard=false; schedShowPeek=false; day=_todayDay; kid="all"; try{ renderSkylight(); } finally { haMomOn(); }');
  return String(el.textContent || "");
}
const alarm = h => { const m = String(h).match(/Morning routine not done: <b>([^<]*)<\/b>/); return m ? m[1] : null; };
const UNCHECKED = "Morning tasks still unchecked";
function markMorning(B, kidId, all) {
  B.A.run('(function(){ var k="' + kidId + '", d=_todayDay, n=morningStepsFor(k).length; for(var i=0;i<n;i++){ if(' + (all ? "true" : "i===0") + ') slState[activeWk()+"_"+d+"_"+k+"_mstep"+i]={done:true,ts:"10:40 AM"}; } slState[activeWk()+"_"+d+"_"+k+"_morning"]={done:morningComplete(k,d),ts:""}; })()');
}

(async () => {
  // B. a new family, no Morning lists
  {
    const N = await boot(INDEX, FAMILY), O = await boot(beforePath, FAMILY);
    ok("B0 the made-up family's kids have no Morning list", N.A.run("SL_KIDS.every(function(k){ return !nlHas(k,_todayDay); })"), N.A.run("JSON.stringify(SL_KIDS)"));
    const hN = homeBase(N), hO = homeBase(O);
    ok("B1 the app before named both kids on 🔴 Now (the bug)", alarm(hO) === "Nora, Teo", alarm(hO));
    ok("B2 now: no \"Morning routine not done\" on Home Base", alarm(hN) === null && hN.indexOf("Morning routine not done") < 0, alarm(hN));
    ok("B3 the app before's Schedule said \"" + UNCHECKED + "\"", schedAlert(O).indexOf(UNCHECKED) >= 0, schedAlert(O));
    ok("B4 now: the Schedule's 10:30 alert is quiet", schedAlert(N) === "", schedAlert(N));
    // with nothing else in 🔴 Now, its own empty line shows ("Nothing waiting on you right now …") — the one other change
    const EMPTY_NOW = /<div style="font-size:\d+px;color:var\(--muted\);padding:[^"]*">Nothing waiting on you right now[^<]*<\/div>/;
    ok("B5a 🔴 Now shows its own empty line instead", EMPTY_NOW.test(hN) && !EMPTY_NOW.test(hO));
    // the only other difference allowed is 🔴 Now's count (one row fewer), so numbers are blanked for this one comparison
    const noAlarm = hO.replace(/<div style="display:flex;align-items:center;gap:8px;padding:7px 10px;background:#fffbeb;border-left:3px solid #f59e0b;border-radius:8px;margin-bottom:6px"><span style="font-size:13px">🌅 Morning routine not done: <b>[^<]*<\/b><\/span><\/div>/, "");
    ok("B5 Home Base differs from the app before only by the alarm row (and 🔴 Now's count)", noAlarm !== hO && noAlarm.replace(/\d+/g, "#") === hN.replace(EMPTY_NOW, "").replace(/\d+/g, "#"), hN.length + " vs " + noAlarm.length);
    ok("B6 no timer errors", N.sched.errors.length === 0, N.sched.errors.map(String).join(" | "));
  }

  // C. one kid with a Morning list
  {
    const tree = { config: { routines: { morning: { nora: [{ label: "Make your bed", emoji: "🛏", cad: "daily" }, { label: "Brush teeth", emoji: "🪥", cad: "daily" }] } } } };
    const N = await boot(INDEX, FAMILY, tree), O = await boot(beforePath, FAMILY, tree);
    ok("C0 Nora has a list, Teo has none", N.A.run('nlHas("nora",_todayDay)&&!nlHas("teo",_todayDay)'));
    ok("C1 not done: 🔴 Now names Nora only", alarm(homeBase(N)) === "Nora", alarm(homeBase(N)));
    ok("C2 not done: the Schedule alert is on", schedAlert(N).indexOf(UNCHECKED) >= 0, schedAlert(N));
    ok("C3 the app before named Teo too", alarm(homeBase(O)) === "Nora, Teo", alarm(homeBase(O)));
    markMorning(N, "nora", false); markMorning(O, "nora", false);
    ok("C4 half done: still Nora only", alarm(homeBase(N)) === "Nora", alarm(homeBase(N)));
    markMorning(N, "nora", true); markMorning(O, "nora", true);
    ok("C5 all done: no alarm on Home Base", alarm(homeBase(N)) === null, alarm(homeBase(N)));
    ok("C6 all done: the Schedule alert is quiet", schedAlert(N) === "", schedAlert(N));
    ok("C7 all done: the app before still named Teo (the bug)", alarm(homeBase(O)) === "Teo", alarm(homeBase(O)));
    ok("C8 the slot record is the same in both apps (no record moves)", N.A.run('JSON.stringify(slState[activeWk()+"_"+_todayDay+"_teo_morning"]||null)') === O.A.run('JSON.stringify(slState[activeWk()+"_"+_todayDay+"_teo_morning"]||null)'));
  }

  // D. Howe: nothing changes
  {
    const N = await boot(INDEX, undefined), O = await boot(beforePath, undefined);
    const kids = JSON.parse(N.A.run("JSON.stringify(SL_KIDS)"));
    ok("D0 Howe boots with its own kids", kids.length >= 4, kids.join(","));
    // every saved state a Howe kid's Morning list can be in still leaves a list (the code default under it)
    const states = ["", 'routineCfg2.morning={};', 'routineCfg2.morning={}; SL_KIDS.forEach(function(k){ routineCfg2.morning[k]=[]; });',
      'morningRoutineCfg={}; SL_KIDS.forEach(function(k){ morningRoutineCfg[k]=[]; });', 'SL_KIDS.forEach(function(k){ morningRoutineCfg[k]={}; });'];
    const keep = N.A.run("JSON.stringify({r:routineCfg2.morning||null,m:morningRoutineCfg})");
    states.forEach((s, i) => {
      if (s) N.A.run("routineCfg2.morning=routineCfg2.morning||{}; " + s);
      ok("D1." + i + " every Howe kid has a Morning list" + (s ? " (" + s.slice(0, 60) + ")" : " (as booted)"),
        N.A.run('SL_KIDS.every(function(k){ return nlHas(k,_todayDay)&&nlMorn(k,_todayDay)===morningComplete(k,_todayDay); })'));
      N.A.run("(function(o){ if(o.r) routineCfg2.morning=o.r; else delete routineCfg2.morning; morningRoutineCfg=o.m; })(" + keep + ")");
    });
    const same = (what) => {
      const a = homeBase(N), b = homeBase(O);
      ok("D2 " + what + ": Home Base is byte for byte the app before's", a === b, a.length + " vs " + b.length);
      const x = schedAlert(N), y = schedAlert(O);
      ok("D3 " + what + ": the Schedule alert is the app before's", x === y, JSON.stringify([x, y]));
      return { a, x };
    };
    const r0 = same("nothing done");
    ok("D4 nothing done: Howe's alarm names its kids", !!alarm(r0.a) && r0.x.indexOf(UNCHECKED) >= 0, alarm(r0.a));
    markMorning(N, kids[0], true); markMorning(O, kids[0], true); markMorning(N, kids[1], false); markMorning(O, kids[1], false);
    same("one done, one half done");
    kids.forEach(k => { markMorning(N, k, true); markMorning(O, k, true); });
    const r2 = same("all done");
    ok("D5 all done: Howe's alarm is gone in both", alarm(r2.a) === null && r2.x === "", alarm(r2.a));
    ok("D6 no timer errors", N.sched.errors.length === 0, N.sched.errors.map(String).join(" | "));
  }

  if (!process.env.NFMORN_BEFORE_SRC) { try { fs.unlinkSync(beforePath); } catch (e) {} }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

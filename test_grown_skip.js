/*
 * GROWNSKIP: "✕ today" on Mom's and Dad's own chores, as the kids' rows have (her words 2026-12-27: "Yeah, add a skip just for today for mom
 * and dad's stuff as well."; index.html GROWNSKIP + the GSKIP pieces). The WHOLE app per device on a made-up family (house_world.js).
 *   0  taken out = the app before, byte for byte (while this is a branch)
 *   a  who: Mom, Dad on his link with his code; not Dad without it, a kid's device, a plain viewer
 *   b  her own chore: one update; grey row with "undo", not counted, not done; the console, Household and the 🏡 House card leave it out
 *   c  a chore the day's plan gave her: the kids' own skip record; no carry; a weekly comes next week, an every-N counts from today
 *   d  Undo (the strip, the row): the database is exactly what it was; a second device follows both ways
 *   e  tomorrow it is back; nothing says late or missed; "How often" does not count the day
 *   f  Dad's card, schedule and calendar; the editor still shows her own days; ?dryrun=1; the plan off
 *   g  Household ▸ By person's old ✕ Skip now takes it off her list; Remove beside it is unchanged
 *   run: node test_grown_skip.js     (GS_INDEX: another copy, for a fault run)
 */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js")), O = require(path.join(__dirname, "test_fixtures", "grown_skip_out.js"));
const INDEX = process.env.GS_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
let pass = 0, fail = 0; const J = x => JSON.stringify(x);
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : J(x)).slice(0, 900) + ")" : "")); } };
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
const canon = v => v && typeof v === "object" ? (Array.isArray(v) ? v.map(canon) : Object.keys(v).sort().reduce((o, k) => { o[k] = canon(v[k]); return o; }, {})) : v;
const T = "2026-12-08", dayOf = n => { const d = new Date(Date.UTC(2026, 11, 8 + n)); return d.toISOString().slice(0, 10); };   // a Tuesday
function tree(mode) { const h = W.household(mode); Object.assign(h.jobs, {
  m_plants: K({ label: "Water the plants", who: "mom", slot: "", cad: "wk:1", area: "cleaning", minutes: 5, src: { kind: "momChore", id: "plants" }, order: 2 }),
  m_filter: K({ label: "Change the filter", who: "mom", slot: "", cad: "30d", minutes: 5, lastDone: "2026-11-08", src: { kind: "momChore", id: "filter" }, order: 3 }),
  m_walk: K({ label: "Walk", who: "mom", slot: "afternoon", cad: "wk:1,3", area: "health", src: { kind: "momChore", id: "walk" }, order: 4 }),
  d_dogs: K({ label: "Brush the dogs", who: "dad", slot: "morning", cad: "daily", area: "animals", src: { kind: "dadChore", id: "dogs" }, order: 1 }) });
  h.people.mom = { school: 60, weekend: 60 }; return h; }
async function world(mode) { const w = await W.world({ household: tree(mode), index: INDEX }); w.A = w.boot("A", "devA", { mom: true }); await w.flush(); await w.at(2026, 12, 8, 9, 0);
  const prep = d => { d.run('window.__un=null;window.__say=[];toastUndo=function(m,f){ __un=f; __say.push(m); return true; };1'); return d; };
  w.A.run('haMomOn();tab="moms-plan";day=_todayDay;1'); prep(w.A); await w.tick(); w.prep = prep;
  w.JR = (e, d) => JSON.parse((d || w.A).run("JSON.stringify((function(){ " + e + " })())") || "null");
  w.tap = async (who, key, d) => { const m = w.mark(); const r = (d || w.A).run("gskTap('" + who + "','" + key + "')"); await w.flush(); return { r, log: w.since(m) }; };
  w.undo = async d => { (d || w.A).run("var f=__un; __un=null; f&&f(); 1"); await w.flush(); };
  w.my = (who, d) => (d || w.A).run("momDayStripHTML(_todayStr(),mdTodayName(),'" + who + "')");
  w.due = (who, d) => w.JR("var L=" + (who === "dad" ? "dcAll()" : "mcAll()") + "; return (" + (who === "dad" ? "ddDueToday" : "mcDueToday") + ")(_todayDay).map(function(k){ return L[k].label; });", d);
  w.snap = () => { const o = {}; ["household", "houseDay", "momday", "dadday", "routineLog", "bank"].forEach(k => { o[k] = w.get(k); }); return J(canon(o)); };
  return w; }
const n = (h, s) => String(h).split(s).length - 1;

(async () => {
  console.log("0. taken out");
  let was = null; try { was = cp.execSync("git show $(git merge-base HEAD origin/main):index.html", { cwd: __dirname, maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (/GROWNSKIP_START/.test(was)) was = null; } catch (e) {}
  if (was && !process.env.GS_INDEX) ok("taken out, index.html is main's, byte for byte", O.out(SRC) === was); else console.log("  (on main already, or no git: the byte check is skipped)");
  ok("every piece is closed; one block", n(SRC, "/*GSKIP*/") === n(SRC, "/*GSKIP_*/") && n(SRC, "// GROWNSKIP_START") === 1);

  for (const mode of ["on", "off"]) { console.log(mode === "on" ? "\n1. the plan on" : "\n2. the plan off");
    const w = await world(mode), s0 = w.snap(), due0 = w.due("mom");
    ok("her day has them all", ["Morning tea", "Wipe the fridge", "Water the plants", "Walk"].every(x => due0.includes(x)), due0);
    const h0 = w.my("mom"); ok("✕ today sits beside every Remove", n(h0, 'data-gsk="1"') === n(h0, 'data-rm="1"') && n(h0, 'data-gsk="1"') > 1, [n(h0, 'data-gsk="1"'), n(h0, 'data-rm="1"')]);
    w.A.run("mpSlot='morning';1"); const h1 = w.my("mom"); ok("…and Morning tea reads 0/1", /☀️ Morning<div[^>]*>0\/1</.test(h1));
    const r = await w.tap("mom", "tea");
    ok("her own chore: one update, one record: momday/" + T + "/skips/tea", r.r === true && r.log.length === 1 && J(r.log[0].keys || [r.log[0].path]).includes("momday/" + T + "/skips/tea") && Object.keys(w.get("momday/" + T)).join() === "skips" && w.get("momday/" + T + "/skips/tea").by === "mom", r.log);
    ok("…the words: \"Skipped just for today: Morning tea. Due again tomorrow\"", w.A.run("__say[__say.length-1]") === "Skipped just for today: Morning tea. Due again tomorrow", w.A.run("__say[__say.length-1]"));
    const h2 = w.my("mom"); ok("…the row is grey with undo, not counted, not offered as empty", /data-gskrow="1"[\s\S]{0,400}Morning tea<\/span> · skipped today/.test(h2) && />undo<\/button>/.test(h2) && /☀️ Morning<div[^>]*>0\/0</.test(h2) && !/Nothing set for morning/.test(h2) && !w.due("mom").includes("Morning tea"));
    ok("…not done, the chore itself untouched", !w.A.run("mcDoneOn(_todayStr(),'tea')") && J(canon(w.get("household"))) === J(JSON.parse(s0).household));
    ok("…off the console's Mom page", !w.A.run("(function(){ try{ return kkLaneHTML('mom'); }catch(e){ return 'ERR '+e.message; } })()").includes("Morning tea"));
    ok("…a tick on the skipped row's key still works from an old screen, and wins", (() => { w.A.run("mcToggle('tea');1"); const a = w.A.run("mcDoneOn(_todayStr(),'tea')"), b = w.due("mom").includes("Morning tea"); w.A.run("mcToggle('tea');1"); return a && b; })()); await w.flush();
    await w.undo(); ok("Undo: the database is what it was", w.snap() === s0 && J(w.due("mom")) === J(due0), w.get("momday"));
    // the grey row's own undo, on another device
    const B = w.prep(w.boot("B", "devB", { mom: true })); await w.flush(); B.run('haMomOn();tab="moms-plan";day=_todayDay;1'); await w.tick();
    await w.tap("mom", "walk"); ok("another device follows", !w.due("mom", B).includes("Walk") && /Walk<\/span> · skipped today/.test((B.run("mpSlot='afternoon';1"), w.my("mom", B)))); await w.tap("mom", "walk", B); ok("…and its undo puts it back on both", w.due("mom").includes("Walk") && w.snap() === s0);
    // practice mode
    w.A.run("_dr=_dryRun;_dryRun=function(){ return true; };1"); const p = await w.tap("mom", "tea"); ok("practice mode: the screen follows, nothing is saved", p.log.length === 0 && !w.due("mom").includes("Morning tea")); await w.undo(); w.A.run("_dryRun=_dr;1");
    // the house chores: weekly and every 30 days
    const rw = await w.tap("mom", "plants"); ok("the weekly one: skipped, \"Due again Tue, Dec 15\"", rw.log.length === 1 && w.A.run("__say[__say.length-1]") === "Skipped just for today: Water the plants. Due again Tue, Dec 15" && !w.due("mom").includes("Water the plants"), [rw.log.length, w.A.run("__say[__say.length-1]")]);
    if (mode === "on") { ok("…a plan chore: the kids' own record, and her day's", !!w.get("houseDay/" + T + "/skip/m_plants") && !!w.get("momday/" + T + "/skips/plants") && w.get("household/jobs/m_plants/lastSkip") === T && !!w.get("houseDay/" + T + "/plan/m_plants"));
      ok("…off the 🏡 House card's list (hhCleanRows)", !w.JR("return hhCleanRows('mom',_todayStr(),_todayDay).map(function(x){ return x.id; });").includes("m_plants"));
      const s1 = w.snap(); if (w.due("mom").includes("Change the filter")) { await w.tap("mom", "filter"); ok("every 30 days: \"Due again Thu, Jan 7\"", /Due again Thu, Jan 7$/.test(w.A.run("__say[__say.length-1]")), w.A.run("__say[__say.length-1]")); } else ok("(the 30-day chore is on today's plan)", false, due0); }
    ok("the editor still shows her own days, not \"none\"", w.JR("var c=mcAll().plants; return [c.cad,c.sk];").join() === "none,wk:1" && w.JR("var r=hhLiveRows().find(function(x){ return x.id==='m_plants'; }); return r&&r.fields.cad;") === "wk:1", w.JR("return mcAll().plants;"));
    await w.tap("mom", "tea");
    // tomorrow
    await w.at(2026, 12, 9, 7, 0); await w.tick(); w.A.run('tab="moms-plan";day=_todayDay;1'); const d1 = w.due("mom");
    ok("tomorrow: the daily one is back by itself; the weekly and the 30-day one are not", d1.includes("Morning tea") && !d1.includes("Water the plants") && (mode === "off" || !d1.includes("Change the filter")), d1);
    if (mode === "on") { const e = w.get("houseDay/2026-12-09") || {}; ok("…not carried, not waiting, not missed", ["plan", "wait", "over", "miss"].every(k => !(e[k] || {}).m_plants && !(e[k] || {}).m_filter), e); }
    ok("…nothing grey is left on the new day", !/data-gskrow/.test(w.my("mom")));
    ok("\"How often\" leaves the skipped day out, and counts one she didn't do", w.JR("var S=hhLogState(), n=_hhDayNum('" + T + "'), J=hhJobs(); return [_hhDayCheck(J.m_tea,n,S), _hhDayCheck(J.m_plants,n,S), _hhDayCheck(J.m_walk,n,S)&&_hhDayCheck(J.m_walk,n,S).done];").map(String).join() === "null,null,false");
    await w.at(2026, 12, 15, 7, 0); await w.tick(); w.A.run('day=_todayDay;1'); ok("next Tuesday the weekly one is due, and not late", w.due("mom").includes("Water the plants") && (mode === "off" || ((w.get("houseDay/2026-12-15/plan/m_plants") || {}).late || 0) === 0), [w.due("mom"), w.get("houseDay/2026-12-15/plan/m_plants")]); }

  console.log("\n3. Dad, and who may");
  { const w = await world("on"), s0 = w.snap(); ok("his chores on his card, each with Not today (DADOFF 2026-12-28: ✕ today is one of its choices)", n(w.my("dad"), ">Not today<") === 2 && n(w.my("dad"), 'data-gsk="1"') === 0, n(w.my("dad"), ">Not today<"));
    await w.tap("dad", "trash"); await w.tap("dad", "dogs"); const h = w.my("dad");
    ok("both skipped: grey on his 📋 Today and Ongoing, off his schedule", n(h, "data-gskrow") === 2 && !w.due("dad").length && !w.JR("return dadSchedItems(_todayDay).map(function(x){ return x.html; }).join('');").includes("Brush the dogs"), n(h, "data-gskrow"));
    ok("…today's calendar leaves the daily one out, tomorrow's has it", !w.JR("return _calDadChoresFor('" + T + "').map(function(x){ return x.label; });").includes("Brush the dogs") && w.JR("return _calDadChoresFor('" + dayOf(1) + "').map(function(x){ return x.label; });").includes("Brush the dogs"));
    ok("…saved under dadday, by Mom", w.get("dadday/" + T + "/skips/dogs").by === "mom" && w.get("dadday/" + T + "/skips/trash").by === "mom"); await w.tap("dad", "dogs"); await w.tap("dad", "trash"); ok("…undo on both: as before", w.snap() === s0);
    const tries = { "a plain viewer": {}, "a kid's device": { kid: true } };
    for (const who of Object.keys(tries)) { const X = w.prep(w.boot("X" + who.length, "devX" + who.length, tries[who])); await w.flush(); X.run('tab="moms-plan";momHere=function(){ return false; };1'); const m = w.mark(); const r = X.run("gskTap('mom','tea')"); await w.flush(); ok(who + ": no button, and the tap does nothing", r === null && w.since(m).length === 0 && !/data-gsk="1"/.test(w.my("mom", X))); }
    const D = w.prep(w.boot("D", "devD", { search: "?kiosk=dad" })); await w.flush(); D.run('_kioskD=function(){ return true; };momHere=function(){ return false; };dadAwardOk=function(){ return false; };tab="moms-plan";1');
    ok("Dad's link, no code: no button", !/data-gsk="1"/.test(w.my("dad", D)) && D.run("gskTap('dad','dogs')") === null); D.run("dadAwardOk=function(){ return true; };1"); await w.tap("dad", "dogs", D); ok("…with his code: skipped, by Dad", (w.get("dadday/" + T + "/skips/dogs") || {}).by === "dad", w.get("dadday")); }

  console.log("\n4. Household ▸ By person's ✕ Skip, and Remove");
  { const w = await world("on"), s0 = w.snap(); w.A.run(HJS.replace(/^"use strict";?/m, "") + ";1");
    w.A.run("hdSkipToggle(_todayStr(),'m_fridge','mom');1"); await w.flush(); ok("its ✕ Skip takes the chore off her list too (before: it stayed)", !w.due("mom").includes("Wipe the fridge") && !!w.get("momday/" + T + "/skips/fridge")); w.A.run("hdSkipToggle(_todayStr(),'m_fridge','mom');1"); await w.flush(); ok("…Put back: as before", w.snap() === s0);
    await w.tap("mom", "fridge"); w.A.run("chxTap('m_fridge');1"); await w.flush(); ok("Remove on a skipped chore: gone for good, no grey row", !/Wipe the fridge<\/span> · skipped/.test(w.my("mom")) && w.get("household/jobs/m_fridge/status") === "retired"); w.A.run("chorePutBack('m_fridge');1"); await w.flush(); ok("…put back: still skipped for today", /Wipe the fridge<\/span> · skipped/.test(w.my("mom")));
    ok("a done chore has no ✕ today", (() => { w.A.run("mcToggle('tea');mpSlot='morning';1"); const h = w.my("mom"); return !h.includes("gskTap('mom','tea')") && w.A.run("gskTap('mom','tea')") === null; })()); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("FAIL- threw", e.stack); process.exit(1); });

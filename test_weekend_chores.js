/*
 * test_weekend_chores.js — WKNDCAD: an "Every N days" or "Every 2 weeks" chore keeps its rhythm over the weekend (2026-12-26). A built
 * school week has no date for Saturday and Sunday, and a day with no date read as due: such a chore came up both days of every weekend.
 * The whole app on a MADE-UP family (test_fixtures/house_world.js), no network, no real data, beside the app without the change.
 *   A  chore plan off: four weeks of lists — each chore comes exactly every N days, on Mom's device and the tablet; before: both weekend days
 *   B  every other kind of chore is due on the same days as before
 *   C  a Saturday turn that is missed waits like any other turn; done, it doesn't; nothing from before the change shows up late
 *   D  a school day off keeps the rhythm too
 *   E  chore plan on: the plan hands out the same days as before
 *   run: node test_weekend_chores.js        WC_ONLY=A..E (some parts)
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const J = x => JSON.stringify(x), only = process.env.WC_ONLY || "", part = k => !only || only.indexOf(k) >= 0;
const NOW = path.join(__dirname, "index.html"), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "wknd_")), WAS = path.join(TMP, "index.html");
fs.writeFileSync(WAS, require("./test_fixtures/weekend_chores_out.js").out(fs.readFileSync(NOW, "utf8"))); process.on("exit", () => fs.rmSync(TMP, { recursive: true, force: true }));
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const D = n => new Date(2026, 11, 7 + n), isoN = n => { const d = D(n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };   // n = 0: Mon 12/07
const K = (label, cad, o) => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", room: "kitchen", verdict: "", note: "", level: 1, minutes: 5, slot: "chores", cad, pts: 5, who: "kid_a", label }, o || {});
const JOBS = () => ({ n2: K("Dust the fans", "2d", { order: 0 }), n3: K("Wipe the doors", "3d", { order: 1 }), n5: K("Sweep the steps", "5d", { order: 2, who: "kid_b" }), n10: K("Wash the bins out", "10d", { order: 3, who: "kid_b" }), w2: K("Clean the oven", "2w", { order: 4 }), day: K("Wipe the table", "daily", { order: 5 }), mwf: K("Vacuum the den", "wk:0,2,4", { order: 6 }), sat: K("Scrub the tub", "wk:5", { order: 7 }), sun: K("Water the ferns", "wk:6", { order: 8, who: "kid_b" }) });
const EVERY = { n2: 2, n3: 3, n5: 5, n10: 10, w2: 14 };
const PEOPLE = { kid_a: { school: 90, weekend: 90 }, kid_b: { school: 90, weekend: 90 }, kid_c: { school: 0, weekend: 0 }, kid_d: { school: 0, weekend: 0 }, mom: { school: 0, weekend: 0 }, dad: { school: 0, weekend: 0 } };
const QUIET = "gwShowToast=function(){};mwToast=function(){};confirm=function(){ return true; };haLazyLoad=(function(o){ return function(k){ return k==='house'?Promise.resolve():o.apply(this,arguments); }; })(haLazyLoad);1";
const world = async (index, on, more) => { const w = await W.world(Object.assign({ household: { jobs: JOBS(), people: PEOPLE, meta: { takeover: 1, engine: { mode: on ? "on" : "off", on: isoN(-7) } } }, longPlan: true, index }, more || {})), A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB");
  [A, B].forEach(d => { d.run(QUIET); d.run(HJS); }); A.run("tab='moms-plan';1"); B.run("tab='kids';1"); await w.flush(); return { w, A, B }; };
const go = async (w, n, h) => { const d = D(n); await w.at(d.getFullYear(), d.getMonth() + 1, d.getDate(), h == null ? 7 : h, 0); };
// today's open rows, by chore: {id: days late, 0 = its own day}
const today = d => JSON.parse(d.run("(function(){ const o={}, dn=_todayDay; ROSTER.forEach(function(k){ SL_SLOTS.forEach(function(s){ (rtStepsFor(s,k,false,dn)||[]).forEach(function(st,i){ const id=st&&(st.house||st._hh); if(!id||!rtDueOrLate(s,k,dn,i,st)) return; o[id]=(st.house?(+st.hdLate||0):(cadDueOn(st.cad||'daily',dn)?0:rtLateDays(s,k,i))); }); }); }); return JSON.stringify(o); })()"));
const tick = (d, id) => d.run("(function(){ const dn=_todayDay; ROSTER.forEach(function(k){ SL_SLOTS.forEach(function(s){ (rtStepsFor(s,k,false,dn)||[]).forEach(function(st,i){ if((st.house||st._hh)==='" + id + "'&&rtDueOrLate(s,k,dn,i,st)&&!rtDoneOn(s,k,dn,i)) mdKidTick(s,k,dn,i); }); }); }); return 1; })()");
const year = n => D(n).getFullYear();

(async () => {
  if (part("A") || part("B")) { const now = await world(NOW, false), was = await world(WAS, false), due = {}, old = {}, kid = {}, other = [];
    for (let n = 0; n < 25; n++) { await go(now.w, n); await go(was.w, n); const a = today(now.A), b = today(now.B), o = today(was.A);   // Mon 12/07 … Thu 12/31
      Object.keys(EVERY).forEach(id => { if (a[id] === 0) (due[id] = due[id] || []).push(n); if (b[id] === 0) (kid[id] = kid[id] || []).push(n); if (o[id] === 0) (old[id] = old[id] || []).push(n); });
      ["day", "mwf", "sat", "sun"].forEach(id => { if (a[id] !== o[id]) other.push([isoN(n), id, o[id], a[id]]); }); }
    const gaps = l => l.slice(1).map((x, i) => x - l[i]);
    if (part("A")) { console.log("\nA. four weeks, chore plan off"); console.log("     before: " + J(old)); console.log("     now:    " + J(due));
      ok("before the change each of them came both days of a weekend it had no turn on (the bug)", [12, 13].every(n => old.n3.indexOf(n) >= 0 && old.w2.indexOf(n) >= 0), old);
      Object.keys(EVERY).forEach(id => ok("every " + EVERY[id] + " days: exactly " + EVERY[id] + " days apart, weekends too", (due[id] || []).length >= Math.floor(25 / EVERY[id]) && gaps(due[id]).every(g => g === EVERY[id]), due[id]));
      ok("the tablet says the same days", J(kid) === J(due), kid); ok("no weekday turn was lost", Object.keys(EVERY).every(id => old[id].filter(n => n % 7 < 5).every(n => due[id].indexOf(n) >= 0)), [old, due]);
      const c = l => Object.values(l).reduce((x, y) => x + y.filter(n => n % 7 > 4).length, 0); console.log("     weekend turns of these 5 chores over 3 weekends: " + c(old) + " before, " + c(due) + " now"); ok("fewer weekend rows than before", c(due) < c(old)); }
    if (part("B")) { console.log("\nB. the others"); ok("daily, Mon/Wed/Fri, Saturday and Sunday chores: the same rows as before, every day", !other.length, other);
      const C = '["","daily","asneeded","none","once","sat","sun","wk:","wk:0","wk:5,6","wk:1,3,5","zzz"].map(function(c){ return DAYS_ALL.map(function(d){ return cadDueOn(c,d)?1:0; }).join(""); }).join("|")'; ok("cadDueOn: every other cadence, each weekday", now.A.run(C) === was.A.run(C), now.A.run(C)); } }

  if (part("C")) { console.log("\nC. a missed weekend turn");   // the list weeks of January
    const { w, A, B } = await world(NOW, false); let sat = -1; for (let n = 28; n < 60 && sat < 0; n++) { await go(w, n); tick(A, "day"); await w.flush(); if (n % 7 === 5 && today(A).n3 === 0) sat = n; }   // (a week with no check-off at all is never called late)
    ok("found a Saturday that is the every-3-days chore's own day", sat > 0, sat); if (sat > 0) { console.log("     " + isoN(sat)); const l = [];
      for (let k = 1; k <= 4; k++) { await go(w, sat + k); today(A); today(B); await w.flush(); const a = today(A).n3, b = today(B).n3;   // the first look reads last week's check-offs
        l.push([a === undefined ? "-" : a, b === undefined ? "-" : b]); }
      ok("Sunday: 1 day late, Monday: 2, Tuesday: its next day, then 1 late, on both devices", J(l) === J([[1, 1], [2, 2], [0, 0], [1, 1]]), l); }
    const X = await world(NOW, false); const look = async n => { await go(X.w, n); today(X.A); await X.w.flush(); return today(X.A).n3; }; for (let n = 28; n <= sat; n++) { await go(X.w, n); tick(X.A, "day"); await X.w.flush(); } tick(X.A, "n3"); await X.w.flush(); const s = [await look(sat + 1), await look(sat + 2)]; ok("ticked on Saturday: not on Sunday's or Monday's list", s[0] === undefined && s[1] === undefined && today(X.A).sat === 2, [s, today(X.A)]);
    const P = await world(NOW, false), seen = []; for (let n = 7; n <= 20; n++) { await go(P.w, n); today(P.A); await P.w.flush(); const t = today(P.A); tick(P.A, "day"); Object.keys(EVERY).forEach(id => { if (t[id] > 0) { const d = n - t[id]; if (d % 7 > 4) seen.push([isoN(n), id, t[id]]); } }); } ok("weekend turns from before 12/28 never show up late", !seen.length, seen); }

  if (part("D")) { console.log("\nD. a school day off"); const { w, A } = await world(NOW, false), Z = await world(WAS, false); const r = [], z = [];
    for (const q of [[A, r], [Z.A, z]]) { await go(q[0] === A ? w : Z.w, 9); q[0].run("(function(){ delete DAY_DT[_todayDay]; return 1; })()"); const t = q[0].run('JSON.stringify(["2d","3d","4d","5d","7d","2w"].map(function(c){ return cadDueOn(c,_todayDay)?1:0; }))'); q[1].push(...JSON.parse(t)); }
    const f = await world(NOW, false); await go(f.w, 9); const want = JSON.parse(f.A.run('JSON.stringify(["2d","3d","4d","5d","7d","2w"].map(function(c){ return cadDueOn(c,_todayDay)?1:0; }))'));
    ok("before: all of them came up on the day off", z.every(x => x === 1), z); ok("now: the same as if it had its date", J(r) === J(want) && want.some(x => !x), [r, want]);
    const all = A.run('JSON.stringify(DAYS_ALL.map(function(d){ return cadDateNum(d); }))'); A.run("DAY_DT=(function(o){ const n={}; n.wednesday=o.wednesday||'December 16'; return n; })(DAY_DT);1"); ok("one dated day is enough to place the whole week", A.run('JSON.stringify(DAYS_ALL.map(function(d){ return cadDateNum(d); }))') === all, all); }

  if (part("E")) { console.log("\nE. chore plan on"); const now = await world(NOW, true), was = await world(WAS, true), bad = [];
    for (let n = 0; n <= 14; n++) { await go(now.w, n); await go(was.w, n); const a = today(now.A), o = today(was.A), p = x => J(Object.keys(((x.w.get("houseDay/" + isoN(n)) || {}).plan) || {}).sort()); if (J(a) !== J(o) || p(now) !== p(was)) bad.push([isoN(n), o, a]); }
    ok("two weeks: the same chores handed out, the same rows on the lists", !bad.length, bad); }

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

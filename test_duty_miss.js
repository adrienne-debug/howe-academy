/*
 * DUTYMISS — ⚠️ a missed trash day tells Mom, and the turns keep going. Andrew's words 2026-12-15: "there should always also be someone
 * who's doing the downstairs trash and the upstairs trash. And I think that rotation has to keep going, even if the person doesn't do it
 * the day before. And there just needs to be an alert for mom, even if it's mom or dad who didn't do it."
 * duty.js runs in a bare vm with a recording database, and this proves:
 *   A  a year of days: every day has ONE person on the downstairs trash and ONE on the upstairs trash, never the same person;
 *   B  the turns keep going: with every day missed, with every day ticked, and with a mix, each day's people are the same (a tick
 *      never moves a turn), and a missed day is not handed to the next day's person;
 *   C  the alert on Mom's My day ▸ Ongoing: yesterday's missed trash turns by floor and name — a kid's, Mom's and Dad's alike; a
 *      ticked turn is not listed; the buddy and the kitchen table are never listed; nothing once both were ticked; only on today's
 *      page, only for Mom; nothing before the database has answered; nothing for a day before DUTY_MISS_FROM;
 *   D  "✓ Got it" hides it on this device (HA_LS), writes nothing to the database, and the next missed day shows again;
 *   E  Kids today: "missed yesterday" on the line of the kid who missed, not on the others, not on another day's line;
 *   F  it reads only: no database write from any of it; another family gets nothing; plain text, no shuffle emoji.
 *   run: node test_duty_miss.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } };
const DJS = fs.readFileSync(path.join(__dirname, "duty.js"), "utf8");
const isoOf = n => new Date(n * 864e5).toISOString().slice(0, 10), num = s => Math.round(Date.parse(s + "T00:00:00Z") / 864e5);
const add = (s, n) => isoOf(num(s) + n);

function mk(o) { o = o || {};
  const w = { writes: [], today: o.today || "2026-12-17", ls: {}, draws: 0 };
  const ctx = { console, Date, Math, JSON, Object, String, Number, Array,
    ROSTER: o.roster || ["lincoln", "ellis", "lucy", "julian"], HA_IS_HOWE: o.howe === undefined ? true : o.howe,
    _todayStr: () => w.today, nowTs: () => "3:05 PM", _dryRun: () => false, esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    renderAllSoon: () => {}, renderAll: () => { w.draws++; }, bankDirect: () => "bd1", bankDirectRemove: () => {},
    HA_LS: { getItem: k => (k in w.ls ? w.ls[k] : null), setItem: (k, v) => { w.ls[k] = String(v); } },
    db: { ref: p => ({ set: v => { w.writes.push(["set", p]); }, remove: () => { w.writes.push(["remove", p]); }, update: v => { w.writes.push(["update", p]); },
      orderByKey: () => ({ startAt: cut => ({ on: (ev, cb) => { w.listen = { path: p, cut, cb }; } }) }) }) } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(DJS + "\nthis.get=function(e){ return eval(e); };", ctx);
  w.c = ctx; w.run = e => ctx.get(e);
  w.hear = data => { w.run("dutyAttach()"); w.listen.cb({ val: () => data }); };   // the database answers
  return w; }
const J = JSON.stringify;
const trash = (w, iso) => w.run("dutyDay('" + iso + "')").filter(d => /^trash_/.test(d.id));

console.log("\n── A · every day has a person on each floor (a year) ──");
{ const w = mk(); let bad = [];
  for (let i = 0; i < 365; i++) { const iso = add("2026-12-10", i), T = trash(w, iso), dn = T.find(d => d.id === "trash_down"), up = T.find(d => d.id === "trash_up");
    if (!dn || !up || !dn.who || !up.who || dn.who === up.who || T.length !== 2) bad.push(iso); }
  ok("365 days: downstairs and upstairs each have one person, two different people", bad.length === 0, bad.slice(0, 5)); }

console.log("\n── B · the turns keep going whatever was ticked ──");
{ const days = []; for (let i = 0; i < 60; i++) days.push(add("2026-12-10", i));
  const who = w => J(days.map(d => trash(w, d).map(x => x.id + ":" + x.who)));
  const none = mk(), all = mk(), mix = mk(), dAll = {}, dMix = {};
  days.forEach((d, i) => { trash(all, d).forEach(x => { (dAll[d] = dAll[d] || {})[x.id] = { [x.who]: { ts: "x", pts: 0 } }; if (i % 3 === 0) (dMix[d] = dMix[d] || {})[x.id] = { [x.who]: { ts: "x", pts: 0 } }; }); });
  none.hear({}); all.hear(dAll); mix.hear(dMix);
  ok("nothing ticked for 60 days: the same people as with everything ticked", who(none) === who(all));
  ok("a mix of ticked and missed days: the same people again", who(mix) === who(all));
  const w = mk({ today: "2026-12-17" }); w.hear({});
  const y = trash(w, "2026-12-16"), t = trash(w, "2026-12-17");
  ok("the day after a missed day has that day's own people (the missed turn is not handed on)", J(t.map(x => x.who)) === J(trash(mk(), "2026-12-17").map(x => x.who)) && t.length === 2 && y.length === 2);
  ok("the kid's Ongoing list today shows only today's turn", (w.run("dutyRows('" + y[0].who + "','2026-12-17')")).filter(r => /^trash_/.test(r.id) && r.role === "lead").length <= 1); }

console.log("\n── C · the alert on Mom's My day ▸ Ongoing ──");
{ // 2026-12-16 = day 2 of the cycle (Ellis down, Lincoln up); 12-19 = day 5, cycle 2 → a parent downstairs
  const w = mk({ today: "2026-12-17" }); const T = trash(w, "2026-12-16");
  ok("12-16: Ellis downstairs, Lincoln upstairs (the cycle from 12-10)", J(T.map(x => x.who)) === J(["ellis", "lincoln"]), T);
  ok("before the database has answered: no alert", w.run("dutyParentHTML('mom','2026-12-17')").indexOf("duty-miss") < 0);
  w.hear({});
  const h = w.run("dutyParentHTML('mom','2026-12-17')");
  ok("both missed: the card names the day, both floors and both people", /Trash not checked off yesterday \(Wednesday\)/.test(h) && /Downstairs: <b>Ellis<\/b>/.test(h) && /Upstairs: <b>Lincoln<\/b>/.test(h), h);
  ok("the buddy (Julian) and the kitchen table are not listed", !/Julian|table/i.test(h.slice(0, h.indexOf("Got it"))));
  ok("Dad's page has no alert", w.run("dutyParentHTML('dad','2026-12-17')").indexOf("duty-miss") < 0);
  ok("another day's page has no alert", w.run("dutyParentHTML('mom','2026-12-18')").indexOf("duty-miss") < 0 && w.run("dutyParentHTML('mom','2026-12-16')").indexOf("duty-miss") < 0);
  w.hear({ "2026-12-16": { trash_down: { ellis: { ts: "x", pts: 20 } }, trash_up: { julian: { ts: "x", pts: 5 } } } });
  const h2 = w.run("dutyParentHTML('mom','2026-12-17')");
  ok("downstairs ticked, upstairs only the buddy ticked: only upstairs is listed", /Upstairs: <b>Lincoln<\/b>/.test(h2) && !/Downstairs/.test(h2), h2);
  w.hear({ "2026-12-16": { trash_down: { ellis: { ts: "x" } }, trash_up: { lincoln: { ts: "x" } } } });
  ok("both ticked: no alert", w.run("dutyParentHTML('mom','2026-12-17')").indexOf("duty-miss") < 0);
  // a parent's turn: find the first two day-5s from 12-15 on (Mom's and Dad's)
  const seen = {}; for (let i = 0; i < 20 && !(seen.mom && seen.dad); i++) { const d = add("2026-12-15", i), dn = trash(w, d)[0]; if ((dn.who === "mom" || dn.who === "dad") && !seen[dn.who]) seen[dn.who] = d; }
  ok("Mom and Dad each have a downstairs day in the next 20", !!(seen.mom && seen.dad), seen);
  ["mom", "dad"].forEach(p => { const d = seen[p], t = add(d, 1), x = mk({ today: t }); x.hear({});
    ok((p === "mom" ? "Mom" : "Dad") + " missed the downstairs trash: Mom's card says so", new RegExp("Downstairs: <b>" + (p === "mom" ? "Mom" : "Dad") + "</b>").test(x.run("dutyParentHTML('mom','" + t + "')"))); });
  const o = mk({ today: "2026-12-15" }); o.hear({});
  ok("a day before DUTY_MISS_FROM (12-14) is never reported", o.run("DUTY_MISS_FROM") === "2026-12-15" && o.run("dutyParentHTML('mom','2026-12-15')").indexOf("duty-miss") < 0 && o.run("dutyMissed('2026-12-14')").length === 0);
  ok("12-15 itself is judged on 12-16", (() => { const z = mk({ today: "2026-12-16" }); z.hear({}); return z.run("dutyParentHTML('mom','2026-12-16')").indexOf("duty-miss") >= 0; })()); }

console.log("\n── D · ✓ Got it ──");
{ const w = mk({ today: "2026-12-17" }); w.hear({});
  const h = w.run("dutyParentHTML('mom','2026-12-17')"), m = /onclick="(dutyMissGotIt\('2026-12-16'\))"/.exec(h);
  ok("the card has a ✓ Got it button for that day", !!m && /✓ Got it/.test(h));
  w.run(m[1]);
  ok("after the tap the card is gone, the page redraws, and the device remembers the day", w.run("dutyParentHTML('mom','2026-12-17')").indexOf("duty-miss") < 0 && w.draws === 1 && w.ls.ha_dutymiss_seen === "2026-12-16");
  ok("the tap wrote nothing to the database", w.writes.length === 0, w.writes);
  w.today = "2026-12-18";
  ok("the next missed day shows again", w.run("dutyParentHTML('mom','2026-12-18')").indexOf("duty-miss") >= 0); }

console.log("\n── E · Kids today ──");
{ const w = mk({ today: "2026-12-17" }); w.hear({ "2026-12-16": { trash_up: { lincoln: { ts: "x" } } } });   // Ellis missed downstairs
  const k = kid => w.run("dutyKtHTML('" + kid + "','2026-12-17')");
  ok("Ellis's line today says missed yesterday", /missed yesterday/.test(k("ellis")));
  ok("Lincoln (ticked), Lucy (no turn) and Julian (buddy) have no such note", !/missed/.test(k("lincoln") + k("lucy") + k("julian")));
  ok("another day's line has no note", !/missed/.test(w.run("dutyKtHTML('ellis','2026-12-18')") + w.run("dutyKtHTML('ellis','2026-12-16')")));
  ok("the line still starts with today's own trash note", /^<span>🗑️ /.test(k("ellis"))); }

console.log("\n── F · reads only ──");
{ const w = mk({ today: "2026-12-17" }); w.hear({});
  w.run("dutyParentHTML('mom','2026-12-17')"); w.run("dutyKtHTML('ellis','2026-12-17')"); w.run("dutyMissed('2026-12-16')");
  ok("no database write from drawing the alert", w.writes.length === 0, w.writes);
  const o = mk({ today: "2026-12-17", howe: false }); 
  ok("another family: nothing", o.run("dutyParentHTML('mom','2026-12-17')") === "" && o.run("dutyMissed('2026-12-16')").length === 0);
  ok("no shuffle emoji in duty.js", DJS.indexOf("\u{1F500}") < 0);
  ok("the DUTYMISS block is marked", DJS.indexOf("// DUTYMISS_START") > 0 && DJS.indexOf("// DUTYMISS_END") > DJS.indexOf("// DUTYMISS_START")); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

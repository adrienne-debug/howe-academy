/*
 * DUTYTABLE — 🧽 the kitchen table goes with the kitchen pickup (Andrew's ask 2026-12-09: "Another ongoing task could be cleaning,
 * spraying off the table, the kitchen table … I think that should be linked to whoever is picking up the kitchen that day"; Julian "a
 * buddy for wiping table for whoever is supposed to be kitchen cleaning"). duty.js in a bare vm with made-up lists, and this proves:
 *   A  whoever's Afternoon list shows "Pickup kitchen" that day has the table, every day of a week as the rotation moves it; an Evening
 *      kitchen pickup counts too; a hidden row, a "not scheduled" row, a row not due that day, another room do not;
 *   B  nobody has the kitchen (or a day outside the week on screen, or the lists not loaded) → no table duty, and trash is untouched;
 *   C  the kid's 🧹 Ongoing list ("🧽 Kitchen table +10 ⭐ · 🤝 with Julian"), Julian's ("🤝 Help … with the kitchen table +5 ⭐"), the
 *      Kids today line ("🧽 table"), a kid with trash and the table the same day has both rows;
 *   D  the tick: one targeted write duty/<iso>/table/<who>, 10 ⭐ (buddy 5), un-tick takes it back; not the holder → nothing;
 *   E  it only reads the lists (rtStepsFor is never asked for raw rows, nothing is written by looking).
 *   run: node test_duty_table.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } };
const DJS = fs.readFileSync(path.join(__dirname, "duty.js"), "utf8");
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], ISO = { monday: "2026-12-07", tuesday: "2026-12-08", wednesday: "2026-12-09", thursday: "2026-12-10", friday: "2026-12-11", saturday: "2026-12-12", sunday: "2026-12-13" };
const BIG = ["lincoln", "ellis", "lucy"], ROOMS = ["Pickup school room", "Pickup living room", "Pickup kitchen"];
// the made-up lists: the three rooms move one kid along each day (as the downstairs rotation does)
function lists(o) { return (slot, kid, raw, dn) => { if (raw) throw new Error("raw rows asked for"); const i = DAYS.indexOf(dn), k = BIG.indexOf(kid); if (o && o[slot + "|" + kid + "|" + dn] !== undefined) return o[slot + "|" + kid + "|" + dn];
  if (slot === "afternoon" && k >= 0) return [{ label: "Shower", cad: "daily" }, { label: ROOMS[(k + i) % 3], cad: "daily", pts: 20 }]; if (slot === "evening") return [{ label: "Brush Teeth" }, { label: "Pickup playroom" }]; return []; }; }
function mk(o) { o = o || {}; const w = { writes: [], bank: [], taken: [], today: o.today || "2026-12-10" };
  const ctx = { console, Date, Math, JSON, Object, String, Number, Array, ROSTER: ["lincoln", "ellis", "lucy", "julian"], SL_KIDS: ["lincoln", "ellis", "lucy", "julian"], HA_IS_HOWE: true, DAYS_ALL: DAYS,
    _todayStr: () => w.today, nowTs: () => "3:05 PM", _dryRun: () => false, esc: s => String(s), renderAll: () => { }, renderAllSoon: () => { },
    amIso: dn => ISO[dn], cadDueOn: (cad, dn) => cad === "daily" || (/^wk:/.test(cad) && cad.slice(3).split(",").map(Number).includes(DAYS.indexOf(dn))),
    bankDirect: (kid, pts, note) => { const id = "bd" + (w.bank.length + 1); w.bank.push({ id, kid, pts, note }); return id; }, bankDirectRemove: (kid, id) => { w.taken.push({ kid, id }); },
    db: { ref: p => ({ set: v => { w.writes.push(["set", p, JSON.parse(JSON.stringify(v))]); }, remove: () => { w.writes.push(["remove", p]); }, orderByKey: () => ({ startAt: () => ({ on: () => { } }) }) }) } };
  if (!o.noLists) ctx.rtStepsFor = lists(o.over);
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(DJS + "\nthis.get=function(e){ return eval(e); };", ctx); w.run = e => ctx.get(e); return w; }
const table = (w, iso) => w.run("dutyDay('" + iso + "')").find(d => d.id === "table");

console.log("\n── A · the table goes with the kitchen pickup ──");
{ const w = mk(), got = DAYS.map(dn => (table(w, ISO[dn]) || {}).who), want = DAYS.map((dn, i) => BIG.find((k, j) => ROOMS[(j + i) % 3] === "Pickup kitchen"));
  ok("Mon … Sun: the table is with whoever's Afternoon list shows \"Pickup kitchen\" that day", JSON.stringify(got) === JSON.stringify(want), [got, want]);
  ok("it moves every day with the room (all three big kids get it in a week)", new Set(got).size === 3);
  ok("10 ⭐, Julian the buddy for 5", DAYS.every(dn => { const t = table(w, ISO[dn]); return t.pts === 10 && t.buddy === "julian" && t.bpts === 5; }));
  const T = "thursday", I = ISO[T], hold = table(w, I).who, key = "afternoon|" + hold + "|" + T;
  const ev = mk({ over: { [key]: [{ label: "Shower" }], ["evening|lucy|" + T]: [{ label: "Pick up the kitchen", cad: "daily" }] } });
  ok("an Evening \"Pick up the kitchen\" counts when no Afternoon one is there", table(ev, I).who === "lucy");
  for (const [name, row] of [["hidden by the house plan (hdHidden)", { label: "Pickup kitchen", cad: "none", hdHidden: true }], ["not scheduled (cad none: a free turn)", { label: "Pickup kitchen", cad: "none" }], ["as needed", { label: "Pickup kitchen", cad: "asneeded" }], ["not due that day (Mondays only)", { label: "Pickup kitchen", cad: "wk:0" }], ["another kitchen job (\"Vacuum kitchen\")", { label: "Vacuum kitchen", cad: "daily" }]])
    ok("a row " + name + " does not give the table", !table(mk({ over: { [key]: [row] } }), I)); }

console.log("\n── B · no kitchen pickup, no table duty ──");
{ const T = "thursday", I = ISO[T], w0 = mk(), hold = table(w0, I).who, w = mk({ over: { ["afternoon|" + hold + "|" + T]: [] } });
  ok("nobody has the kitchen that day: no table duty", !table(w, I) && w.run("dutyRows('julian','" + I + "')").every(r => r.id !== "table"));
  ok("…and the trash is exactly as it was", JSON.stringify(w.run("dutyDay('" + I + "')")) === JSON.stringify(w0.run("dutyDay('" + I + "')").filter(d => d.id !== "table")));
  ok("a day outside the week on screen: no table duty (trash still there)", !table(w0, "2026-12-20") && w0.run("dutyDay('2026-12-20')").length === 2);
  const n = mk({ noLists: true }); ok("the lists not there (another page, a test world): no table duty, no error", !table(n, I) && n.run("dutyDay('" + I + "')").length === 2);
  const g = mk({ over: { ["afternoon|" + hold + "|" + T]: [] } }); g.run("SL_KIDS").length; ok("Julian is never the table's lead here (he has no kitchen pickup)", DAYS.every(dn => (table(w0, ISO[dn]) || {}).who !== "julian")); }

console.log("\n── C · what shows ──");
{ const w = mk(), I = "2026-12-10", hold = table(w, I).who, N = hold.charAt(0).toUpperCase() + hold.slice(1), other = BIG.find(k => k !== hold && !w.run("dutyRows('" + k + "','" + I + "')").length);
  const h = w.run("dutyKidHTML('" + hold + "')"), j = w.run("dutyKidHTML('julian')");
  ok(N + "'s 🧹 Ongoing list: \"🧽 Kitchen table +10 ⭐ · 🤝 with Julian\", a row to tap", /🧽 Kitchen table <span[^>]*>\+10 ⭐<\/span>.*🤝 with Julian/.test(h) && /spray and wipe the kitchen table/.test(h) && h.indexOf("dutyToggle('" + hold + "','" + I + "','table')") > 0, h.slice(0, 700));
  ok("Julian's list: \"🤝 Help " + N + " with the kitchen table +5 ⭐\", beside his upstairs trash row (0/2)", new RegExp("🤝 Help " + N + " with the kitchen table <span[^>]*>\\+5 ⭐").test(j) && /upstairs trash/.test(j) && />0\/2</.test(j), j.slice(0, 900));
  ok("Kids today: \"🧽 table\" for " + N + ", \"🧽 table 🤝 " + N + "\" for Julian, none for a kid without it", /<span>🧽 <b>table<\/b> \+ Julian<\/span>$/.test(w.run("dutyKtHTML('" + hold + "','" + I + "')")) && w.run("dutyKtHTML('julian','" + I + "')") === "<span>🗑️ <b>up</b> 🤝 helps Lucy</span><span>🧽 <b>table</b> 🤝 helps " + N + "</span>" && BIG.filter(k => k !== hold).every(k => w.run("dutyKtHTML('" + k + "','" + I + "')").indexOf("🧽") < 0), [w.run("dutyKtHTML('" + hold + "','" + I + "')"), w.run("dutyKtHTML('julian','" + I + "')")]);
  ok("the 🗑️ part of the line is unchanged (down / up / none first)", BIG.concat("julian").every(k => /^<span>🗑️ <b>(down|up|none)<\/b>/.test(w.run("dutyKtHTML('" + k + "','" + I + "')"))));
  const both = DAYS.map(dn => ISO[dn]).map(iso => [iso, BIG.find(k => w.run("dutyRows('" + k + "','" + iso + "')").length === 2)]).find(x => x[1]);
  ok("a kid with trash and the table on one day has both rows (2 to tick)", !!both && />0\/2</.test(w.run("dutyKidHTML('" + both[1] + "','" + both[0] + "')")), both);
  ok("Mom's / Dad's My day gets no table row", w.run("dutyParentHTML('mom','2026-12-14')").indexOf("table") < 0); }

console.log("\n── D · the tick ──");
{ const w = mk(), I = "2026-12-10", hold = table(w, I).who, not = BIG.find(k => k !== hold);
  ok("the holder ticks: ONE write duty/<iso>/table/<who> with 10 ⭐ banked", w.run("dutyToggle('" + hold + "','" + I + "','table')") === true && w.writes.length === 1 && w.writes[0][0] === "set" && w.writes[0][1] === "duty/" + I + "/table/" + hold && w.writes[0][2].pts === 10 && w.bank.length === 1 && w.bank[0].pts === 10 && /Kitchen table/.test(w.bank[0].note), w.writes);
  w.run("dutyToggle('julian','" + I + "','table')"); ok("Julian's buddy tick: his own record, 5 ⭐", w.writes[1][1] === "duty/" + I + "/table/julian" && w.bank[1].kid === "julian" && w.bank[1].pts === 5);
  ok("Kids today shows the ✓", /🧽 <b>table<\/b> \+ Julian <span[^>]*>✓/.test(w.run("dutyKtHTML('" + hold + "','" + I + "')")));
  const n = w.writes.length; ok("someone without the table: nothing", w.run("dutyToggle('" + not + "','" + I + "','table')") === false && w.writes.length === n && w.bank.length === 2);
  w.run("dutyToggle('" + hold + "','" + I + "','table')"); ok("un-tick: that record removed, that bank entry taken back", w.writes[n][0] === "remove" && w.writes[n][1] === "duty/" + I + "/table/" + hold && w.taken.length === 1 && w.taken[0].id === "bd1"); }

console.log("\n── E · read-only ──");
{ const w = mk(); DAYS.forEach(dn => { w.run("dutyDay('" + ISO[dn] + "')"); w.run("dutyKidHTML('lucy','" + ISO[dn] + "')"); w.run("dutyKtHTML('lucy','" + ISO[dn] + "')"); });
  ok("looking writes nothing and never asks for raw rows", w.writes.length === 0 && w.bank.length === 0);
  ok("the block is marked, with his words and the date", /\/\/ DUTYTABLE_START[^\n]*2026-12-09/.test(DJS) && /\/\/ DUTYTABLE_END/.test(DJS) && DJS.split("/*DUTYTABLE*/").length - 1 === 3 && DJS.split("/*DUTYTABLE_*/").length - 1 === 3);
  ok("no 🔀", DJS.indexOf("\u{1F500}") < 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

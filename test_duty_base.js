/*
 * DUTYBASE — 🗑️ 🧽 the trash and the kitchen table can be changed on the Rotating duties screen. Andrew's words 2026-12-16: "do this
 * Trash and kitchen table duties could move onto the new screen so you can edit them."
 * duty.js runs in a bare vm with a recording database, and this proves:
 *   A  nothing saved: every day of a year reads exactly as the built-in rule (people, stars, buddy), and an empty record changes
 *      nothing either;
 *   B  the screen: the three built-in duties are listed with ✎ Change; the form opens with their name, stars, buddy and the order
 *      as it runs from TOMORROW (downstairs = 10 turns with Mom then Dad, upstairs = 5); Save with nothing touched writes no order
 *      and changes nobody's day for 60 days;
 *   C  stars / name / buddy / "Tell Mom": ONE update of household/duties/<id>, used from then on (rows, stars banked, missed card);
 *   D  a new order: written for TOMORROW, today's person keeps today, from tomorrow the floor follows her order by the date,
 *      ticked or not; the other floor is untouched; the preview marks ⚠️ a day one person would have both floors;
 *   E  the table: "Whoever has Pickup kitchen" stays as built; "Its own order" gives it its own turns from tomorrow; back again;
 *      "Tell Mom" can be turned on for it;
 *   F  ⏹ Stop asks first, then one update; the duty leaves the lists; ↩ Start again one update; the days between are not missed;
 *   G  Mom only; ?dryrun=1 writes nothing; a built-in duty's record is never listed as one of her own; another family: nothing.
 *   run: node test_duty_base.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 800) + ")" : "")); } };
const DJS = fs.readFileSync(path.join(__dirname, "duty.js"), "utf8"), J = JSON.stringify;
const isoOf = n => new Date(n * 864e5).toISOString().slice(0, 10), num = s => Math.round(Date.parse(s + "T00:00:00Z") / 864e5), add = (s, n) => isoOf(num(s) + n);
function mk(o) { o = o || {};
  const w = { writes: [], today: o.today || "2026-12-17", ls: {}, toasts: [], bank: [], mom: o.mom === undefined ? true : o.mom, dry: !!o.dry, kitchen: o.kitchen || (() => "lucy") };
  const hd = { duties: JSON.parse(J(o.duties || {})) };
  const ctx = { console, Date, Math, JSON, Object, String, Number, Array, ROSTER: ["lincoln", "ellis", "lucy", "julian"], HA_IS_HOWE: o.howe === undefined ? true : o.howe,
    householdData: hd, householdOnValue: () => {}, momHere: () => w.mom, mwToast: m => { w.toasts.push(m); },
    _todayStr: () => w.today, nowTs: () => "3:05 PM", _dryRun: () => w.dry, esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    renderAllSoon: () => {}, renderAll: () => {}, bankDirect: (k, p, n) => { w.bank.push([k, p, n]); return "bd" + w.bank.length; }, bankDirectRemove: () => {},
    HA_LS: { getItem: k => (k in w.ls ? w.ls[k] : null), setItem: (k, v) => { w.ls[k] = String(v); } },
    db: { ref: p => ({ set: v => { w.writes.push(["set", p, JSON.parse(J(v))]); }, remove: () => { w.writes.push(["remove", p]); }, update: v => { w.writes.push(["update", p, JSON.parse(J(v))]); },
      orderByKey: () => ({ startAt: cut => ({ on: (ev, cb) => { w.listen = { path: p, cut, cb }; } }) }) }) } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(DJS + "\ndutyTableWho=function(iso){ return TABLEWHO(iso); };\nthis.get=function(e){ return eval(e); };", ctx);
  ctx.TABLEWHO = iso => w.kitchen(iso);
  w.hd = hd; w.run = e => ctx.get(e); w.hear = data => { w.run("dutyAttach()"); w.listen.cb({ val: () => data }); };
  w.day = iso => w.run("dutyDay('" + iso + "')"); w.who = (id, iso) => (w.day(iso).find(d => d.id === id) || {}).who || "-";
  w.seq = (id, n, from) => { const o = []; for (let i = 0; i < n; i++) o.push(w.who(id, add(from || w.today, i))); return o; };
  return w; }

console.log("\n── A · nothing saved: as built ──");
{ const a = mk(), b = mk({ duties: { trash_down: {}, trash_up: {}, table: {} } });
  const strip = d => d.map(x => [x.id, x.who, x.pts, x.buddy, x.bpts, x.label, x.sub, x.emoji].join(":"));
  let same = true; for (let i = 0; i < 365; i++) { const iso = add("2026-12-10", i); if (J(strip(a.day(iso))) !== J(strip(b.day(iso)))) same = false; }
  ok("a year of days: an empty record changes nothing", same);
  ok("the built-in turns: day 1 Lincoln down / Lucy up … day 5 Mom down / Lucy up, then Dad's cycle", J(a.seq("trash_down", 10, "2026-12-10")) === J(["lincoln", "ellis", "lincoln", "ellis", "mom", "lincoln", "ellis", "lincoln", "ellis", "dad"]) && J(a.seq("trash_up", 5, "2026-12-10")) === J(["lucy", "lincoln", "ellis", "lucy", "lucy"]));
  ok("stars and buddy as built: 20 / 15 with Julian 5 / 10 with Julian 5", J(a.day("2026-12-10").map(d => [d.id, d.pts, d.buddy, d.bpts])) === J([["trash_down", 20, "", 0], ["trash_up", 15, "julian", 5], ["table", 10, "julian", 5]]));
  ok("the trash tells Mom when missed, the table does not (as built)", J(a.day("2026-12-10").map(d => d.alert)) === J([true, true, false])); }

console.log("\n── B · the screen ──");
{ const w = mk(); w.run("dutyEdOpen()"); const list = w.run("dutyEdHTML()");   // today 12-17 = day 3 of cycle 2: Lincoln down, Ellis up
  ok("Built in: the three duties, each with ✎ Change and today's person", ["dutyEdOpen('trash_down')", "dutyEdOpen('trash_up')", "dutyEdOpen('table')", "Downstairs trash", "Upstairs trash", "Kitchen table", "goes with the kitchen pickup"].every(s => list.indexOf(s) >= 0) && /Downstairs trash.*today: <b>Lincoln<\/b>/.test(list), list.slice(list.indexOf("Built in"), list.indexOf("Built in") + 900));
  ok("the built-in ones are not counted or listed as her own", /None of your own yet/.test(list) && !/Rotating duties \(/.test(w.run("dutyEdDoorHTML('mom')")));
  w.run("dutyEdOpen('trash_down')"); const f = w.run("dutyEdHTML()"), x = w.run("JSON.parse(JSON.stringify(dutyEd.d))");
  ok("✎ Change on Downstairs trash: its name, 20 stars, no buddy, Tell Mom on", x.label === "Downstairs trash" && x.pts === 20 && x.buddy === "" && x.alert === true && /Downstairs trash/.test(f) && /💾 Save/.test(f) && /⏹ Stop this duty/.test(f));
  ok("the order as it runs from tomorrow: 10 turns, Mom's turn then Dad's", J(x.people) === J(w.seq("trash_down", 10, "2026-12-18")) && x.people.length === 10 && x.people.includes("mom") && x.people.includes("dad"), x.people);
  ok("the preview is the built-in week, no ⚠️", J(w.run("dutyEdNext()").map(n => n.who)) === J(w.seq("trash_down", 7)) && !/⚠️/.test(f));
  const before = J([w.seq("trash_down", 60), w.seq("trash_up", 60)]); w.run("dutyEdSave()");
  ok("Save with nothing touched: one update with no order in it, and 60 days read the same", w.writes.length === 1 && w.writes[0][0] === "update" && w.writes[0][1] === "household/duties/trash_down" && !Object.keys(w.writes[0][2]).some(k => /^v/.test(k)) && J([w.seq("trash_down", 60), w.seq("trash_up", 60)]) === before, w.writes);
  w.run("dutyEdOpen('trash_up')"); ok("Upstairs: 15 stars, Julian the buddy with 5, a 5-turn order", J(w.run("[dutyEd.d.pts,dutyEd.d.buddy,dutyEd.d.bpts,dutyEd.d.people.length]")) === J([15, "julian", 5, 5])); }

console.log("\n── C · stars, name, buddy, Tell Mom ──");
{ const w = mk({ today: "2026-12-17" }); w.hear({}); w.run("dutyEdOpen('trash_down')"); w.run("dutyEdField('pts',{value:'25'})"); w.run("dutyEdField('label',{value:'Kitchen and garage trash'})"); w.run("dutyEdSet('buddy','julian')"); w.run("dutyEdField('bpts',{value:'3'})"); w.run("dutyEdSave()");
  const W = w.writes;
  ok("ONE update of household/duties/trash_down with the new fields, no order", W.length === 1 && W[0][0] === "update" && W[0][1] === "household/duties/trash_down" && W[0][2].pts === 25 && W[0][2].label === "Kitchen and garage trash" && W[0][2].buddy === "julian" && W[0][2].bpts === 3 && !Object.keys(W[0][2]).some(k => /^v/.test(k)), W);
  const d = w.day("2026-12-17").find(x => x.id === "trash_down");
  ok("used from then on: the same person, the new name, 25 stars, Julian the buddy", d.who === "lincoln" && d.label === "Kitchen and garage trash" && d.pts === 25 && d.buddy === "julian" && d.bpts === 3, d);
  ok("the kid's list shows it; Julian's list shows him helping", /Kitchen and garage trash/.test(w.run("dutyKidHTML('lincoln')")) && /\+25 ⭐/.test(w.run("dutyKidHTML('lincoln')")) && /Help Lincoln with the kitchen and garage trash/.test(w.run("dutyKidHTML('julian')")));
  W.length = 0; w.run("dutyToggle('lincoln','2026-12-17','trash_down')");
  ok("a tick banks the new stars, at the trash's own path", J(w.bank) === J([["lincoln", 25, "🗑️ Kitchen and garage trash"]]) && W[0][1] === "duty/2026-12-17/trash_down/lincoln" && W[0][2].pts === 25);
  ok("Kids today still reads 🗑️ down", /🗑️ <b>down<\/b>/.test(w.run("dutyKtHTML('lincoln','2026-12-17')")));
  const q = mk({ today: "2026-12-17" }); q.hear({}); q.run("dutyEdOpen('trash_down')"); q.run("dutyEdSet('alert',false)"); q.run("dutyEdSave()");
  const card = q.run("dutyMissHTML('mom','2026-12-17')");
  ok("“Say nothing” on Downstairs: yesterday's missed downstairs turn is not on Mom's card, upstairs still is", /Upstairs/.test(card) && !/Downstairs/.test(card), card.slice(0, 500)); }

console.log("\n── D · a new order ──");
{ const w = mk({ today: "2026-12-17" }); w.hear({}); const upBefore = J(w.seq("trash_up", 40));
  w.run("dutyEdOpen('trash_down')"); w.run("dutyEd.d.people=['ellis','lincoln','dad']"); 
  ok("the form says the new order starts tomorrow", /new order starts tomorrow/.test(w.run("dutyEdHTML()")));
  ok("the preview: today as built, then her order", J(w.run("dutyEdNext()").map(n => n.who)) === J(["lincoln", "ellis", "lincoln", "dad", "ellis", "lincoln", "dad"]), w.run("dutyEdNext()"));
  w.run("dutyEdSave()"); const W = w.writes;
  ok("ONE update, the order under tomorrow's date", W.length === 1 && W[0][0] === "update" && J(W[0][2]["v/2026-12-18"]) === J({ people: ["ellis", "lincoln", "dad"], step: 1 }) && !W[0][2]["v/2026-12-17"], W);
  ok("today's person keeps today; from tomorrow her order, round and round", J(w.seq("trash_down", 8)) === J(["lincoln", "ellis", "lincoln", "dad", "ellis", "lincoln", "dad", "ellis"]), w.seq("trash_down", 8));
  ok("days before the change still read as they were", J(w.seq("trash_down", 7, "2026-12-10")) === J(mk().seq("trash_down", 7, "2026-12-10")));
  ok("the upstairs floor is untouched", J(w.seq("trash_up", 40)) === upBefore);
  const t = mk({ today: "2026-12-17", duties: w.hd.duties }), all = {}; for (let i = 0; i < 30; i++) { const d = add("2026-12-17", i); all[d] = { trash_down: { [t.who("trash_down", d)]: { ts: "x" } } }; }
  t.hear(all); ok("ticked every day or never: the same person each day", J(t.seq("trash_down", 30)) === J(w.seq("trash_down", 30)));
  w.run("dutyEdOpen('trash_down')");
  ok("opening it again shows her order", J(w.run("dutyEd.d.people")) === J(["ellis", "lincoln", "dad"]));
  w.run("dutyEdOpen('trash_up')"); w.run("dutyEd.d.people=['lincoln','ellis']"); const nx = w.run("dutyEdNext()"), f = w.run("dutyEdHTML()");
  ok("an upstairs order that gives one person both floors on a day: that day is marked ⚠️ and the form says why", nx.some(n => n.clash) && nx.filter(n => n.clash).every(n => n.who === w.who("trash_down", n.iso)) && /⚠️ That person also has the other trash floor/.test(f), nx);
  w.run("dutyEd.d.people=['lucy']"); w.writes.length = 0;
  ok("one turn only: not saved", w.run("dutyEdSave()") === null && w.writes.length === 0); }

console.log("\n── E · the kitchen table ──");
{ const kit = iso => ["lucy", "ellis", "lincoln"][num(iso) % 3];
  const w = mk({ today: "2026-12-17", kitchen: kit }); w.hear({});
  ok("as built: whoever has the kitchen pickup", J(w.seq("table", 6)) === J([0, 1, 2, 3, 4, 5].map(i => kit(add("2026-12-17", i)))));
  w.run("dutyEdOpen('table')"); let f = w.run("dutyEdHTML()");
  ok("the form: “Whoever has Pickup kitchen” picked, no order boxes, the next 7 days shown", /dutyEdSet\('follow',false\)/.test(f) && /class="ce-chip sel" onclick="dutyEdSet\('follow',true\)"/.test(f) && !/The order of turns/.test(f) && /The next 7 days/.test(f));
  w.run("dutyEdField('pts',{value:'12'})"); w.run("dutyEdSave()");
  ok("stars only: one update, still following the pickup, no order needed", w.writes.length === 1 && w.writes[0][2].pts === 12 && w.writes[0][2].follow === true && J(w.seq("table", 6)) === J([0, 1, 2, 3, 4, 5].map(i => kit(add("2026-12-17", i)))) && w.day("2026-12-17").find(d => d.id === "table").pts === 12, w.writes);
  w.writes.length = 0; w.run("dutyEdOpen('table')"); w.run("dutyEdSet('follow',false)"); f = w.run("dutyEdHTML()");
  ok("“Its own order” shows the order boxes", /The order of turns/.test(f) && /＋ Lucy/.test(f));
  w.run("dutyEdAddP('lucy')"); w.run("dutyEdAddP('julian')"); w.run("dutyEdSave()");
  ok("its own order: one update (follow off, the order under tomorrow)", w.writes.length === 1 && w.writes[0][2].follow === false && J(w.writes[0][2]["v/2026-12-18"]) === J({ people: ["lucy", "julian"], step: 1 }), w.writes);
  ok("today still with the pickup; from tomorrow Lucy, Julian, Lucy …; on Julian's day he has no buddy", w.who("table", "2026-12-17") === kit("2026-12-17") && J(w.seq("table", 4, "2026-12-18")) === J(["lucy", "julian", "lucy", "julian"]) && w.day("2026-12-19").find(d => d.id === "table").buddy === "" && w.day("2026-12-18").find(d => d.id === "table").buddy === "julian");
  w.writes.length = 0; w.run("dutyEdOpen('table')"); w.run("dutyEdSet('follow',true)"); w.run("dutyEdSave()");
  ok("back to the pickup: one update, and it follows the pickup again", w.writes.length === 1 && w.writes[0][2].follow === true && J(w.seq("table", 4, "2026-12-18")) === J([1, 2, 3, 4].map(i => kit(add("2026-12-17", i)))), w.writes);
  w.run("dutyEdOpen('table')"); w.run("dutyEdSet('alert',true)"); w.run("dutyEdSave()");
  const card = w.run("dutyMissHTML('mom','2026-12-17')");
  ok("“Tell Mom” turned on for the table: a missed table day is on her card, by name", /🧽 Kitchen table: <b>/.test(card) && /Not checked off yesterday/.test(card), card.slice(0, 600)); }

console.log("\n── F · ⏹ Stop and ↩ Start again ──");
{ const w = mk({ today: "2026-12-17" }); w.hear({}); w.run("dutyEdOpen('table')");
  ok("⏹ Stop asks first", w.run("dutyEdStop('table')") === false && w.writes.length === 0 && /Yes, stop it/.test(w.run("dutyEdHTML()")));
  ok("then ONE update (off = today); the table leaves the lists, the trash stays", w.run("dutyEdStop('table')") === true && J(w.writes) === J([["update", "household/duties/table", { off: "2026-12-17", on: null }]]) && w.who("table", "2026-12-17") === "-" && w.who("table", "2026-12-25") === "-" && w.who("trash_down", "2026-12-17") === "lincoln" && w.who("table", "2026-12-16") === "lucy", w.writes);
  const list = w.run("dutyEdHTML()");
  ok("the list has it under Stopped with ↩ Start again", list.indexOf("Stopped") > 0 && list.indexOf("dutyEdStart('table')") > list.indexOf("Stopped") && !/dutyEdOpen\('table'\)/.test(list));
  w.today = "2026-12-21"; w.writes.length = 0; w.run("dutyEdOpen('table')"); w.run("dutyEdSet('alert',true)"); w.run("dutyEdSave()"); w.writes.length = 0;
  ok("↩ Start again: ONE update (on = today); back on today's list", w.run("dutyEdStart('table')") === true && J(w.writes) === J([["update", "household/duties/table", { on: "2026-12-21" }]]) && w.who("table", "2026-12-21") === "lucy" && w.who("table", "2026-12-19") === "-", w.writes);
  ok("the days it was stopped are not missed turns", !/Kitchen table/.test(w.run("dutyMissHTML('mom','2026-12-21')")));
  w.run("dutyEdOpen('table')"); w.run("dutyEdStop('table')"); w.writes.length = 0; w.run("dutyEdStop('table')");
  ok("stopped a second time: off = today and the old on cleared", J(w.writes) === J([["update", "household/duties/table", { off: "2026-12-21", on: null }]]) && w.who("table", "2026-12-22") === "-"); }

console.log("\n── G · who, and what stays put ──");
{ const k = mk({ mom: false });
  ok("not Mom: the form does not open, Stop and Start do nothing", k.run("dutyEdOpen('trash_down')") === false && k.run("dutyEdStop('trash_down')") === false && k.run("dutyEdStart('table')") === false && k.writes.length === 0);
  const d = mk({ dry: true }); d.run("dutyEdOpen('trash_up')"); d.run("dutyEdField('pts',{value:'30'})"); d.run("dutyEd.d.people=['lucy','ellis']"); d.run("dutyEdSave()");
  ok("?dryrun=1: the device shows it, nothing is written", d.writes.length === 0 && d.day("2026-12-18").find(x => x.id === "trash_up").pts === 30 && d.who("trash_up", "2026-12-18") === "lucy");
  d.run("dutyEdOpen('trash_up')"); d.run("dutyEdStop('trash_up')"); d.run("dutyEdStop('trash_up')"); ok("?dryrun=1: Stop writes nothing", d.writes.length === 0);
  const o = mk({ duties: { trash_down: { pts: 25, v: { "2026-12-01": { people: ["ellis", "lincoln"], step: 1 } } }, own_x: { label: "Mail", from: "2026-12-01", v: { "2026-12-01": { people: ["lucy", "ellis"], step: 1 } } } } });
  ok("a built-in duty's record is never one of her own (no second row for it on any list)", o.day("2026-12-17").filter(x => x.id === "trash_down").length === 1 && o.day("2026-12-17").filter(x => x.own).length === 1 && J(Object.keys(o.run("dutyOwnAll()"))) === J(["own_x"]));
  const f = mk({ howe: false, duties: { trash_down: { pts: 25 } } }); ok("another family: nothing", f.run("dutyEdOpen('trash_down')") === false && f.run("dutyKidHTML('lincoln')") === "");
  const blk = DJS.slice(DJS.indexOf("// DUTYBASE_START"), DJS.indexOf("// DUTYBASE_END"));
  ok("the block is marked with his words and the date; its one write waits for a real database", /2026-12-16/.test(blk) && /could move onto the new screen/.test(blk) && (blk.match(/db\.ref\(/g) || []).length === 1 && /if\(dutyEdLive\(\)\) db\.ref\("household\/duties\/"\+id\)\.update\(\{on:t\}\)/.test(blk));
  ok("no shuffle emoji", DJS.indexOf("\u{1F500}") < 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

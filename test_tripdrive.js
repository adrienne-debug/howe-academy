/*
 * Node tests for 🧳 Trip planner slice 6 — tripdrive.js (Drive A: 🚗 The way there · 🏠 The way home), design 2026-11-30.
 *   · the write door: every path under trips/drive/<tid>/there|home — anything else refused; ?dryrun=1 writes nothing
 *   · the clock (pure): one-day leg, two-day leg with a 🛏 stop, a leg crossing midnight, an empty leg, after a move / delete
 *   · the gentle notes fire just past their edges (2½ h stretch, 10 h day, after 9 PM) and not at them
 *   · map links are well-formed and URL-encoded; the whole-day link carries at most three waypoints
 *   · gas maths and blanks; the paste box reads good and bad lines and writes nothing until "Add"
 *   · role "kid" draws nothing and attaches no listener; the listener is dropped on leave
 *   · no family names or real places in the file
 *   run:  node test_tripdrive.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} }; }
const nodes = {};
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} } };
const writes = [], listens = [], offs = [], opened = [];
let dryRun = false;
const db = { ref(p) { const P = p === undefined ? "" : p; return {
  set(v) { writes.push({ op: "set", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  update(v) { writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  remove() { writes.push({ op: "remove", path: P }); }, push(v) { writes.push({ op: "push", path: P, val: v }); },
  on(ev, fn) { listens.push({ path: P, fn }); }, off(ev, fn) { offs.push(P); }, once(ev, fn) { listens.push({ path: P, fn, once: true }); } }; } };
const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => "2026-12-20", _dryRun: () => dryRun,
  gwShowToast() {}, confirm: () => true,
  open() { const w = { html: "", document: { write(h) { w.html += h; }, close() {} }, print() { w.printed = true; } }; opened.push(w); return w; } };
ctx.window = ctx; vm.createContext(ctx);
const SRC = fs.readFileSync(path.join(__dirname, "tripdrive.js"), "utf8");
vm.runInContext(SRC, ctx);
const T = ctx._tpdTest, W = ctx;
const last = () => writes[writes.length - 1];
const keys = w => Object.keys(w.val);
const PEOPLE = [{ id: "mom", name: "Mom", kind: "mom" }, { id: "dad", name: "Dad", kind: "dad" }, { id: "ava", name: "Ava", kind: "kid", band: "upper" }];
const mkCtx = (o) => Object.assign({ tid: "t1", trip: { name: "Beach week", emoji: "🏖", place: "Pine Cove Cabins", from: "12 Oak Lane" },
  days: { start: "2027-01-16", end: "2027-01-25", home: "2027-01-25", n: 10 }, people: PEOPLE, role: "mom", me: "mom", redraw() {} }, o || {});
const root = el("drive");
// open the page with `data` already on the server
function open(data, o) {
  T.reset(); writes.length = 0; listens.length = 0; offs.length = 0;
  ctx.renderTripDrive(root, mkCtx(o));
  const L = listens.find(l => l.path === "trips/drive/" + ((o && o.tid) || "t1"));
  if (L) L.fn({ val: () => JSON.parse(JSON.stringify(data || {})) });
  writes.length = 0;
  return L;
}
const stop = (name, kind, leg, mins, x) => Object.assign({ name, kind, leg }, mins == null ? {} : { mins }, x || {});
const leg = (o) => Object.assign({ date: "2027-01-16", leave: "07:00" }, o);

console.log("\n# role kid: nothing drawn, nothing listened to");
{
  T.reset(); root.innerHTML = "old"; listens.length = 0;
  ctx.renderTripDrive(root, mkCtx({ role: "kid", me: "ava" }));
  ok("kid → empty page", root.innerHTML === "");
  ok("kid → no listener", listens.length === 0);
}

console.log("\n# Mom and Dad: one listener on this trip's drive, dropped when left");
{
  const L = open({});
  ok("Mom → ONE listener, on trips/drive/t1 only", listens.length === 1 && listens[0].path === "trips/drive/t1" && !listens[0].once, listens.map(l => l.path));
  ctx.renderTripDrive(root, mkCtx());
  ok("drawing again never adds another listener", listens.length === 1);
  ok("the two legs are tabs", /The way there/.test(root.innerHTML) && /The way home/.test(root.innerHTML));
  ctx.renderTripDrive(root, mkCtx({ tid: "t2" }));
  ok("another trip → old listener dropped, a new one on t2", offs.indexOf("trips/drive/t1") >= 0 && listens[listens.length - 1].path === "trips/drive/t2");
  ctx.tripDriveLeave();
  ok("tripDriveLeave() drops it", offs.indexOf("trips/drive/t2") >= 0 && !T.state().listening);
  const L2 = open({});
  root.isConnected = false; L2.fn({ val: () => ({}) }); delete root.isConnected;
  ok("a listener that fires after the page is gone drops itself", !T.state().listening);
  open({}); ctx.renderTripDrive(root, mkCtx({ role: "kid" }));
  ok("switching to a kid's view drops the listener", !T.state().listening && root.innerHTML === "");
  open({}, { role: "dad", me: "dad" });
  ok("Dad → the page draws and listens", T.state().listening && /Add a stop/.test(root.innerHTML));
  T.reset(); listens.length = 0; ctx.renderTripDrive(root, mkCtx({ tid: "../x" }));
  ok("a bad trip id → no listener", listens.length === 0 && /Pick a trip first/.test(root.innerHTML));
}

console.log("\n# the write door");
{
  open({});
  ok("refuses a path outside trips/drive", T.put({ "trips/list/t1/name": "x" }) === false && writes.length === 0);
  ok("refuses a mix (one bad path spoils the update)", T.put({ "trips/drive/t1/there/leave": "06:00", "settings/x": 1 }) === false && writes.length === 0);
  ok("refuses the whole trip node", T.put({ "trips/drive/t1": null }) === false && writes.length === 0);
  ok("refuses a leg that isn't there/home", T.put({ "trips/drive/t1/back/leave": "06:00" }) === false && writes.length === 0);
  ok("refuses Drive B's nodes (car, here, tripSecret)", T.put({ "trips/car/t1/a": {} }) === false && T.put({ "tripSecret/t1/bags/a": {} }) === false && T.put({ "trips/here/t1": {} }) === false);
  ok("allows a field of a leg, as ONE update at the root", T.put({ "trips/drive/t1/there/leave": "06:00", "trips/drive/t1/there/stops/s1/name": "A" }) === true
    && writes.length === 1 && last().op === "update" && last().path === "" && keys(last()).length === 2);
  ok("…and this page sees it now", T.data().there.leave === "06:00" && T.data().there.stops.s1.name === "A");
  ok("the only database paths in the file are trips/drive", (SRC.match(/db\.ref\("([^"]*)/g) || []).every(m => /db\.ref\("trips\/drive\//.test(m)) && /db\.ref\(\)\.update/.test(SRC));
  ok("no set() or remove() anywhere", !/\.set\(|\.remove\(/.test(SRC));
  dryRun = true; writes.length = 0;
  ok("dry run: put says yes, this page sees it…", T.put({ "trips/drive/t1/there/leave": "05:30" }) === true && T.data().there.leave === "05:30");
  ok("…but nothing is sent", writes.length === 0);
  W.tpdLegSet("mpg", "20"); W.tpdNew(); W.tpdSet("name", "Maple Rest Stop"); W.tpdSave();
  ok("dry run: taps send nothing either", writes.length === 0);
  dryRun = false;
}

console.log("\n# the clock — a one-day leg");
{
  const L = leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20), b: stop("Birch Diner", "food", 90, 45) }, order: ["a", "b"], last: 60 });
  const C = T.clock(L);
  ok("one day", C.days.length === 1 && C.span === 0);
  ok("reach the first stop 9:00, leave 9:20", C.rows[0].arrive === 540 && C.rows[0].leave === 560 && T.at(C.rows[0].arrive, C.date, false) === "9:00 AM");
  ok("reach the second 10:50, leave 11:35", C.rows[1].arrive === 650 && C.rows[1].leave === 695);
  ok("arrive 12:35 PM", C.arrive === 755 && T.at(C.arrive, C.date, false) === "12:35 PM");
  ok("totals: driving 4 h 30, stopped 1 h 5, door to door 5 h 35", C.totals.drive === 270 && C.totals.stop === 65 && C.totals.door === 335 && T.dur(335) === "5 h 35 min");
  ok("no notes on an easy day", C.notes.length === 0, C.notes);
  const C2 = T.clock(Object.assign({}, L, { leave: "08:15" }));
  ok("change the leave time → everything moves", C2.rows[0].arrive === 615 && C2.arrive === 830);
  const L3 = JSON.parse(JSON.stringify(L)); L3.stops.a.mins = 40;
  ok("change a stay → everything after moves", T.clock(L3).rows[1].arrive === 670 && T.clock(L3).arrive === 775);
  const L4 = JSON.parse(JSON.stringify(L)); delete L4.stops.b.mins;
  ok("no stay typed → the kind's starting value (food 45)", T.clock(L4).rows[1].stay === 45);
  ok("starting stays: bathroom 15 · food 45 · play 30 · gas 15", T.KINDS.map(k => k[0] + k[3]).join() === "bathroom15,food45,play30,gas15,sleep0");
  ok("no leave time → 7:00 AM", T.clock({ stops: {} }).start === 420);
}

console.log("\n# the clock — a two-day leg with a 🛏 sleep stop");
{
  const L = leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 150, 15), h: stop("Cedar Inn", "sleep", 200), c: stop("Fern Park", "play", 120, 30) },
    order: ["a", "h", "c"], last: 90 });
  const C = T.clock(L);
  ok("two days", C.days.length === 2, C.days.length);
  ok("day 1: leave 7:00, reach the inn 1:05 PM (Sat)", C.days[0].start === 420 && C.rows[1].arrive === 785 && T.at(785, C.date, true) === "Sat 1:05 PM");
  ok("day 2 starts at 8:00 AM the next day (Sun)", C.days[1].start === 1440 + 480 && T.at(C.days[1].start, C.date, true) === "Sun 8:00 AM" && C.days[1].date === "2027-01-17");
  ok("day 1 ends at the inn; day 2 starts from it", C.days[0].to === "h" && C.days[1].from === "h");
  ok("Fern Park at Sun 10:00 AM, arrive Sun 12:00 PM", C.rows[2].arrive === 1440 + 600 && T.at(C.arrive, C.date, true) === "Sun 12:00 PM");
  ok("per day: day 1 driving 5 h 50, stopped 15 min; day 2 driving 3 h 30, stopped 30 min",
    C.days[0].drive === 350 && C.days[0].stop === 15 && C.days[1].drive === 210 && C.days[1].stop === 30);
  ok("the night isn't counted as stopped", C.totals.stop === 45 && C.totals.drive === 560 && C.totals.door === 365 + 240);
  const L2 = JSON.parse(JSON.stringify(L)); L2.stops.h.leave = "06:30";
  ok("the sleep stop's own leave time starts day 2", T.clock(L2).days[1].start === 1440 + 390);
  const L3 = JSON.parse(JSON.stringify(L)); L3.stops.h.kind = "food"; L3.stops.h.mins = 45;
  ok("the same stops with no sleep stop → one day", T.clock(L3).days.length === 1);
  const L4 = leg({ leave: "18:00", stops: { h: stop("Cedar Inn", "sleep", 480) }, order: ["h"], last: 60 });
  const C4 = T.clock(L4);
  ok("a night drive reaching the inn at 2 AM still sleeps until 8 that morning", C4.rows[0].arrive === 1440 + 120 && C4.days[1].start === 1440 + 480);
  const three = leg({ stops: { h1: stop("Cedar Inn", "sleep", 300), h2: stop("Willow Motel", "sleep", 300) }, order: ["h1", "h2"], last: 60 });
  ok("two sleep stops → three days, each a day later", T.clock(three).days.map(d => d.date).join() === "2027-01-16,2027-01-17,2027-01-18");
}

console.log("\n# the clock — a leg crossing midnight");
{
  const L = leg({ leave: "19:00", stops: { a: stop("Maple Rest Stop", "gas", 240, 10) }, order: ["a"], last: 120 });
  const C = T.clock(L);
  ok("one driving day that reaches the next calendar day", C.days.length === 1 && C.span === 1);
  ok("the stop reads Sat 11:00 PM, arrive Sun 1:10 AM", T.at(C.rows[0].arrive, C.date, true) === "Sat 11:00 PM" && T.at(C.arrive, C.date, true) === "Sun 1:10 AM");
  ok("door to door 6 h 10 min", C.totals.door === 370);
  ok("a year end reads right too", T.at(1440 + 60, "2026-12-31", true) === "Fri 1:00 AM");
  ok("with no date it says next day", T.at(1440 + 60, "", true) === "next day 1:00 AM");
  ok("12 noon and midnight read right", T.at(720, "", false) === "12:00 PM" && T.at(1440, "2027-01-16", true) === "Sun 12:00 AM");
}

console.log("\n# the clock — an empty leg");
{
  const C = T.clock({});
  ok("no stops → one day, arrive when we leave, all zero", C.days.length === 1 && C.rows.length === 0 && C.arrive === 420 && C.totals.drive === 0 && C.totals.door === 0 && C.notes.length === 0);
  ok("null in → still a clock", T.clock(null).days.length === 1);
  open({}, { trip: { name: "Beach week" } });
  ok("an empty leg draws a hint and no map link for the day", /times fill in by themselves/.test(root.innerHTML) && !/See the whole day/.test(root.innerHTML));
}

console.log("\n# the clock — after a stop is moved or deleted (taps)");
{
  const data = { there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20), b: stop("Birch Diner", "food", 90, 45), c: stop("Fern Park", "play", 60, 30) },
    order: ["a", "b", "c"], last: 30 }) };
  open(data);
  W.tpdMove("c", -1);
  ok("move up → ONE write, only order", writes.length === 1 && keys(last()).join() === "trips/drive/t1/there/order" && last().val["trips/drive/t1/there/order"].join() === "a,c,b");
  let C = T.clock(T.eff("there"));
  ok("the clock follows the new order (each stop keeps its own drive time)", C.rows.map(r => r.id).join() === "a,c,b" && C.rows[1].arrive === 560 + 60 && C.arrive === 560 + 60 + 30 + 90 + 45 + 30);
  ok("a gentle reminder to check the drive times", /Check the drive times/.test(T.state().note));
  W.tpdMove("a", -1);
  ok("the first stop can't go further up (nothing written)", writes.length === 1);
  W.tpdEdit("c"); W.tpdDel();
  ok("delete asks first (nothing written yet)", writes.length === 1 && /Delete this stop\?/.test(root.innerHTML));
  W.tpdDelYes();
  const w = last().val;
  ok("delete → one write: the stop gone, order without it, its drive time onto the next stretch",
    writes.length === 2 && w["trips/drive/t1/there/stops/c"] === null && w["trips/drive/t1/there/order"].join() === "a,b" && w["trips/drive/t1/there/stops/b/leg"] === 150, w);
  C = T.clock(T.eff("there"));
  ok("…so the total driving is the same, and the times move", C.totals.drive === 120 + 60 + 90 + 30 && C.rows.map(r => r.id).join() === "a,b" && C.rows[1].arrive === 560 + 150);
  W.tpdEdit("b"); W.tpdDel(); W.tpdDelYes();
  ok("deleting the last stop hands its drive to the end", last().val["trips/drive/t1/there/last"] === 180 && T.clock(T.eff("there")).totals.drive === 300);
  ok("order: a stop missing from order goes after, oldest first; unknown ids skipped",
    T.orderOf({ stops: { s2: {}, s1: {}, s3: {} }, order: ["s3", "zz"] }).join() === "s3,s1,s2");
  ok("order read back as an object (Firebase) still works", T.orderOf({ stops: { a: {}, b: {} }, order: { 0: "b", 1: "a" } }).join() === "b,a");
}

console.log("\n# gentle notes — at their edges and not before");
{
  const one = (legMins) => T.clock(leg({ stops: { a: stop("A", "bathroom", legMins, 0) }, order: ["a"], last: 0 }));
  ok("a stretch of exactly 2½ h → no note", one(150).notes.filter(n => n.k === "stretch").length === 0);
  ok("2 h 31 → 'a long stretch'", one(151).notes.filter(n => n.k === "stretch").length === 1 && T.noteText(one(151).notes[0], one(151)) === "A long stretch — maybe a stop here?");
  ok("the last stretch counts too", T.clock(leg({ last: 151 })).notes.some(n => n.k === "stretch" && n.to === "end"));
  const day = (door) => T.clock(leg({ leave: "06:00", last: door }));   // no stops: door to door = the drive
  ok("exactly 10 h door to door → no day note", !day(600).notes.some(n => n.k === "day"));
  ok("10 h 1 min → a long-day note", day(601).notes.some(n => n.k === "day") && /long day/.test(T.noteText(day(601).notes.find(n => n.k === "day"), day(601))));
  const late = (leave, mins) => T.clock(leg({ leave, last: mins }));
  ok("getting in at 9:00 PM exactly → no late note", !late("19:00", 120).notes.some(n => n.k === "late"));
  ok("9:01 PM → late note", late("19:00", 121).notes.some(n => n.k === "late"));
  ok("past midnight is still late", late("20:00", 300).notes.some(n => n.k === "late"));
  const ln = late("19:00", 121).notes.find(n => n.k === "late");
  ok("the late note reads kindly with the time", /^We’d get in after 9 PM \(9:01 PM\)\. Leaving a little earlier would help\.$/.test(T.noteText(ln, late("19:00", 121))), T.noteText(ln, late("19:00", 121)));
  const two = T.clock(leg({ leave: "10:00", stops: { h: stop("Cedar Inn", "sleep", 661) }, order: ["h"], last: 60 }));
  ok("a day ending at a sleep stop can be long and late too, naming the stop",
    two.notes.some(n => n.k === "day" && n.day === 1) && /We’d reach Cedar Inn after 9 PM/.test(T.noteText(two.notes.find(n => n.k === "late"), two, two.rows.reduce((o, r) => (o[r.id] = r.s, o), {}))));
  ok("never scolding: no 'too', 'must', 'should not', 'warning' in the notes", !/\btoo\b|\bmust\b|should not|warning|dangerous/i.test(
    [T.noteText({ k: "stretch" }, two), T.noteText({ k: "day", day: 1, mins: 700 }, two), T.noteText({ k: "late", at: 1300 }, two)].join(" ")));
  open({ there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 200, 15) }, order: ["a"], last: 30 }) });
  ok("the page shows the stretch note", /A long stretch — maybe a stop here\?/.test(root.innerHTML));
}

console.log("\n# map links");
{
  const s = { name: "Maple Rest Stop & Café", q: "" };
  const u = T.stopLink(s);
  ok("Go to this stop = dir api=1, destination encoded, driving", u === "https://www.google.com/maps/dir/?api=1&destination=Maple%20Rest%20Stop%20%26%20Caf%C3%A9&travelmode=driving", u);
  ok("q wins over the name", T.stopLink({ name: "Lunch", q: "100 Elm St, Springfield" }) === "https://www.google.com/maps/dir/?api=1&destination=100%20Elm%20St%2C%20Springfield&travelmode=driving");
  ok("no name and no q → no link", T.stopLink({}) === "");
  const five = leg({ from: "12 Oak Lane", to: "Pine Cove Cabins", stops: { a: stop("A Stop", "bathroom", 60), b: stop("B Stop", "food", 60), c: stop("C Stop", "gas", 60), d: stop("D Stop", "play", 60), e: stop("E Stop", "bathroom", 60) },
    order: ["a", "b", "c", "d", "e"], last: 60 });
  const L = T.dayLinks(five)[0];
  const qs = L.url.split("?")[1].split("&").reduce((o, kv) => { const [k, v] = kv.split("="); o[k] = v; return o; }, {});
  ok("the whole-day link has origin, destination, waypoints, travelmode", L.url.indexOf("https://www.google.com/maps/dir/?api=1&") === 0 && qs.origin === "12%20Oak%20Lane" && qs.destination === "Pine%20Cove%20Cabins" && qs.travelmode === "driving", L.url);
  ok("at most three waypoints, pipe-joined and encoded", qs.waypoints.split("%7C").length === 3 && decodeURIComponent(qs.waypoints) === "A Stop|B Stop|C Stop" && L.shown === 3 && L.more === 2);
  ok("no raw spaces, pipes or ampersands inside values", !/[ |]/.test(L.url));
  open({ there: five });
  ok("the page says when there are more than three", /phones only take three/.test(root.innerHTML) && /See the whole day on the map/.test(root.innerHTML));
  const two = leg({ from: "12 Oak Lane", to: "Pine Cove Cabins", stops: { a: stop("A Stop", "bathroom", 60), h: stop("Cedar Inn", "sleep", 60), c: stop("C Stop", "gas", 60) }, order: ["a", "h", "c"], last: 60 });
  const D = T.dayLinks(two);
  ok("two days → one link per day", D.length === 2 && D.every(x => x.url));
  ok("day 1 ends at the inn, day 2 starts there", /destination=Cedar%20Inn/.test(D[0].url) && /waypoints=A%20Stop&/.test(D[0].url) && /origin=Cedar%20Inn/.test(D[1].url) && /destination=Pine%20Cove%20Cabins/.test(D[1].url));
  const noEnds = T.dayLinks(leg({ from: "", to: "", stops: { a: stop("A Stop", "bathroom", 60), b: stop("B Stop", "food", 60) }, order: ["a", "b"] }))[0];
  ok("no from → no origin (the phone's own spot); no to → the last stop is the destination", !/origin=/.test(noEnds.url) && /destination=B%20Stop/.test(noEnds.url) && /waypoints=A%20Stop&/.test(noEnds.url));
  ok("the trip's from/place are the starting guesses (swapped for the way home)", T.eff("there").from === "12 Oak Lane" && T.eff("there").to === "Pine Cove Cabins" && T.eff("home").from === "Pine Cove Cabins" && T.eff("home").to === "12 Oak Lane");
  ok("links open in a new tab, safely", /target="_blank" rel="noopener"/.test(root.innerHTML));
}

console.log("\n# gas");
{
  ok("590 ÷ 20 × 3.10 → about $91", T.gasCost({ miles: 590, mpg: 20, gas: 3.1 }) === 91);
  ok("typed as text with $ still works", T.gasCost({ miles: "590", mpg: "20", gas: "$3.10" }) === 91);
  ok("any blank → nothing", T.gasCost({ miles: 590, mpg: 20 }) === null && T.gasCost({ mpg: 20, gas: 3 }) === null && T.gasCost({}) === null && T.gasCost(null) === null);
  ok("zero mpg → nothing (never divide by zero)", T.gasCost({ miles: 590, mpg: 0, gas: 3 }) === null);
  open({ there: leg({ miles: 590, mpg: 20, gas: 3.1 }) });
  ok("shown on the leg: about $91 each way", /about \$91 each way/.test(root.innerHTML));
  W.tpdLegSet("mpg", "22.5");
  ok("typing mpg → one targeted write", keys(last()).join() === "trips/drive/t1/there/mpg" && last().val["trips/drive/t1/there/mpg"] === 22.5);
  W.tpdLegSet("gas", "");
  ok("clearing a box → null (removed)", last().val["trips/drive/t1/there/gas"] === null && !/each way/.test(root.innerHTML));
  // round trip (hub 2026-11-30): only when both legs have miles, mpg and a price
  ok("round trip: 590÷20×3.10 + 600÷20×3.00 → about $181 (summed, then rounded)", T.gasBoth({ miles: 590, mpg: 20, gas: 3.1 }, { miles: 600, mpg: 20, gas: 3 }) === 181);
  ok("round trip: one leg missing anything → nothing", T.gasBoth({ miles: 590, mpg: 20, gas: 3.1 }, { miles: 600, mpg: 20 }) === null && T.gasBoth({ miles: 590, mpg: 20, gas: 3.1 }, {}) === null && T.gasBoth(null, { miles: 600, mpg: 20, gas: 3 }) === null);
  open({ there: leg({ miles: 590, mpg: 20, gas: 3.1 }) });
  ok("only the way there filled → no there-and-back line", !/there and back/.test(root.innerHTML));
  open({ there: leg({ miles: 590, mpg: 20, gas: 3.1 }), home: leg({ miles: 600, mpg: 20, gas: 3 }) });
  ok("both legs filled → about $181 there and back (on the way there)", /about \$181 there and back/.test(root.innerHTML) && /about \$91 each way/.test(root.innerHTML));
  W.tpdTab("home");
  ok("…and on the way home too", /about \$181 there and back/.test(root.innerHTML) && /about \$90 each way/.test(root.innerHTML));
  W.tpdLegSet("miles", "");
  ok("clearing a box on one leg → the there-and-back line goes away", !/there and back/.test(root.innerHTML));
  ok("nothing is fetched from the internet", !/fetch\(|XMLHttpRequest|\$\.get|\.ajax\(/.test(SRC));
}

console.log("\n# leg settings: date, leave, defaults");
{
  open({});
  ok("way there date defaults to the trip's first day", T.eff("there").date === "2027-01-16");
  ok("way home date defaults to the home day", T.eff("home").date === "2027-01-25");
  open({}, { days: { start: "2027-01-16", end: "2027-01-24", n: 9 } });
  ok("…or the last day when there's no home day", T.eff("home").date === "2027-01-24");
  open({});
  W.tpdLegSet("leave", "5:45");
  ok("leave time saved as HH:MM, one path", keys(last()).join() === "trips/drive/t1/there/leave" && last().val["trips/drive/t1/there/leave"] === "05:45");
  const n = writes.length; W.tpdLegSet("leave", "25:00");
  ok("a bad time writes nothing", writes.length === n);
  W.tpdLegSet("date", "2027-01-17");
  ok("date saved", last().val["trips/drive/t1/there/date"] === "2027-01-17" && T.eff("there").date === "2027-01-17");
  W.tpdLegSet("from", "");
  ok("clearing From keeps it blank on purpose", last().val["trips/drive/t1/there/from"] === "" && T.eff("there").from === "");
  W.tpdLastSet("h", "1"); W.tpdLastSet("m", "30");
  ok("drive to the end typed as hours and minutes", last().val["trips/drive/t1/there/last"] === 90);
  W.tpdTab("home");
  ok("the way home tab works on its own record", T.state().leg === "home" && /2027-01-25/.test(root.innerHTML));
  W.tpdLegSet("leave", "09:00");
  ok("…and writes there", keys(last()).join() === "trips/drive/t1/home/leave");
  W.tpdTab("nope");
  ok("an unknown tab is ignored", T.state().leg === "home");
}

console.log("\n# add and edit a stop");
{
  open({ there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20) }, order: ["a"] }) });
  W.tpdNew();
  ok("the new-stop form shows the five kinds", ["🚻 Bathroom", "🍔 Food", "🛝 Play", "⛽ Gas", "🛏 Sleep"].every(k => root.innerHTML.indexOf(k) >= 0));
  W.tpdSave();
  ok("no name → kind error, nothing written", writes.length === 0 && /Give the stop a name/.test(root.innerHTML));
  W.tpdSet("name", "Birch Diner"); W.tpdKind("food");
  ok("picking food sets its starting stay (45)", T.state().edit.f.mins === "45");
  W.tpdSet("dh", "1"); W.tpdSet("dm", "45"); W.tpdSet("q", "Birch Diner, Exit 9"); W.tpdSet("note", "kids' menu");
  W.tpdSave();
  const w = last().val, id = Object.keys(w).find(k => /\/stops\//.test(k)).split("/").pop();
  ok("save → ONE write: the stop record and the new order", writes.length === 1 && keys(last()).length === 2 && w["trips/drive/t1/there/order"].join() === "a," + id);
  ok("the stop record", JSON.stringify(w["trips/drive/t1/there/stops/" + id]) === JSON.stringify({ name: "Birch Diner", kind: "food", leg: 105, mins: 45, q: "Birch Diner, Exit 9", note: "kids' menu" }), w);
  W.tpdNew(); W.tpdSet("name", "Second"); W.tpdSave(); W.tpdNew(); W.tpdSet("name", "Third"); W.tpdSave();
  const made = last().val["trips/drive/t1/there/order"].slice(1);
  ok("stop ids sort by when they were made (so a stray stop lands in order)", /^s[a-z0-9]+$/.test(id) && made.length === 3 && made.slice().sort().join() === made.join(), made);
  W.tpdEdit(id); W.tpdSet("mins", "60"); W.tpdKind("play");
  ok("a stay she typed is kept when the kind changes", T.state().edit.f.mins === "60");
  W.tpdKind("sleep");
  ok("sleep shows 'back on the road' instead of a stay", /Back on the road/.test(root.innerHTML) && !/We stay/.test(root.innerHTML));
  W.tpdSave();
  ok("a sleep stop saves its leave time, not mins (one path: the record)", keys(last()).length === 1 && last().val["trips/drive/t1/there/stops/" + id].leave === "08:00" && last().val["trips/drive/t1/there/stops/" + id].mins === undefined);
  W.tpdNew(); W.tpdSet("name", "X"); W.tpdSet("dh", "30"); const n = writes.length; W.tpdSave();
  ok("a 30-hour drive is refused kindly", writes.length === n && /hours and minutes/.test(root.innerHTML));
  W.tpdCancel();
  ok("cancel closes the form", T.state().edit === null);
}

console.log("\n# paste several");
{
  open({ there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20) }, order: ["a"] }) });
  const P = T.parsePaste([
    "Birch Diner — food — 1:30 — 45",
    "Fern Park – play – 2h 15m",
    "Cedar Inn | sleep | 3:00 | 7:30 AM",
    "Elm Fuel - gas - 45 - 10 - pay inside",
    "",
    "Nowhere — swimming — 1:00 — 10",
    "Oak Rest — bathroom — soon — 10",
    "Just a name",
    "End — end — 1:20"
  ].join("\n"));
  ok("good lines read", P.good.length === 4, P.good);
  ok("name — kind — h:mm — mins", JSON.stringify(P.good[0]) === JSON.stringify({ name: "Birch Diner", kind: "food", leg: 90, line: 1, mins: 45 }));
  ok("en dash, '2h 15m', no minutes → the kind's starting stay", P.good[1].leg === 135 && P.good[1].mins === 30 && P.good[1].kind === "play");
  ok("sleep's last part is the morning leave time", P.good[2].kind === "sleep" && P.good[2].leave === "07:30" && P.good[2].mins === undefined);
  ok("plain minutes and a note", P.good[3].leg === 45 && P.good[3].mins === 10 && P.good[3].note === "pay inside");
  ok("bad lines say why (kind, drive time, too short)", P.bad.length === 3 && /kind/.test(P.bad[0].why) && /drive time/.test(P.bad[1].why) && /name — kind/.test(P.bad[2].why), P.bad);
  ok("an 'end' line sets the drive to the end", P.last === 80);
  ok("kind words: restroom, lunch, hotel, ⛽", T.kindWord("restroom") === "bathroom" && T.kindWord("Lunch") === "food" && T.kindWord("hotel") === "sleep" && T.kindWord("⛽") === "gas" && T.kindWord("boat") === null);
  ok("drive times: 2:15 · 90 · 1.5h · 45 min · bad", T.durParse("2:15") === 135 && T.durParse("90") === 90 && T.durParse("1.5h") === 90 && T.durParse("45 min") === 45 && T.durParse("2:75") === null && T.durParse("soon") === null);
  ok("leave times: 8 · 8 AM · 7:30 pm · 20:00 · 13 PM bad", T.timeParse("8") === 480 && T.timeParse("8 AM") === 480 && T.timeParse("7:30 pm") === 1170 && T.timeParse("20:00") === 1200 && T.timeParse("13 PM") === null);
  ok("an empty box reads nothing", T.parsePaste("").good.length === 0 && T.parsePaste("").bad.length === 0);

  W.tpdPasteOpen(); W.tpdPasteTxt("Birch Diner — food — 1:30 — 45\nNowhere — swimming — 1:00\nEnd — end — 0:40"); W.tpdPasteRead();
  ok("the preview shows good and bad lines — and nothing is written", writes.length === 0 && /Nothing is saved yet/.test(root.innerHTML) && /Birch Diner/.test(root.innerHTML) && /Line 2/.test(root.innerHTML));
  ok("the listener doesn't wipe the preview", (listens[0].fn({ val: () => T.data() }), /Nothing is saved yet/.test(root.innerHTML)));
  W.tpdPasteBack();
  ok("'Fix the lines' goes back to the box with the text kept", /textarea/.test(root.innerHTML) && /Birch Diner — food/.test(root.innerHTML) && writes.length === 0);
  W.tpdPasteRead(); W.tpdPasteAdd();
  const w = last().val, ids = w["trips/drive/t1/there/order"];
  ok("Add → ONE write: the new stops after the old, order, and the end drive", writes.length === 1 && ids.length === 2 && ids[0] === "a" && w["trips/drive/t1/there/stops/" + ids[1]].name === "Birch Diner" && w["trips/drive/t1/there/last"] === 40);
  ok("the box closes", T.state().paste === null && /1 stop added/.test(root.innerHTML));
  W.tpdPasteOpen(); W.tpdPasteTxt("Nope"); W.tpdPasteRead(); const n = writes.length; W.tpdPasteAdd();
  ok("all-bad paste: no Add button, nothing written", writes.length === n && !/>Add /.test(root.innerHTML));
  W.tpdPasteClose();
  ok("no stops are baked into the code (the page starts empty)", (open({}), !/stop"\s*,\s*kind/.test(SRC) && /times fill in by themselves/.test(root.innerHTML)));
}

console.log("\n# the page draws a two-day leg");
{
  open({ there: leg({ from: "12 Oak Lane", to: "Pine Cove Cabins", stops: { a: stop("Maple Rest Stop", "bathroom", 150, 15), h: stop("Cedar Inn", "sleep", 200), c: stop("Fern Park", "play", 120, 30) },
    order: ["a", "h", "c"], last: 90 }) });
  const H = root.innerHTML;
  ok("Day 1 and Day 2 headings with their dates", /Day 1 · Sat Jan 16/.test(H) && /Day 2 · Sun Jan 17/.test(H));
  ok("the sleep stop says when we're back on the road", /back on the road <b>Sun 8:00 AM<\/b>/.test(H));
  ok("per-day totals and both days", /Both days: driving 9 h 20 min · stopped 45 min/.test(H));
  ok("a map link per day", (H.match(/See day \d on the map/g) || []).length === 2);
  ok("the tab shows when we get there", /get there Sun 12:00 PM/.test(H));
  ok("names are escaped", (open({ there: leg({ stops: { a: stop("<b>x</b>", "food", 10) }, order: ["a"] }) }), root.innerHTML.indexOf("<b>x</b>") < 0 && root.innerHTML.indexOf("&lt;b&gt;x&lt;/b&gt;") >= 0));
}

console.log("\n# print");
{
  open({ there: leg({ from: "12 Oak Lane", to: "Pine Cove Cabins", miles: 300, mpg: 20, gas: 3, stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20, { note: "clean ones" }) }, order: ["a"], last: 200 }) });
  const P = T.printHtml("there");
  ok("one plain page: trip name, leg, times, stop, note, totals, gas", /Beach week — The way there/.test(P) && /9:00 AM/.test(P) && /Maple Rest Stop/.test(P) && /clean ones/.test(P)
    && /Driving 5 h 20 min/.test(P) && /gas about \$45/.test(P) && /@page/.test(P));
  ok("the long stretch and its notes are on it", /a long stretch/.test(P));
  W.tpdPrint();
  ok("🖨 opens one print window with that page", opened.length === 1 && opened[0].html === P && typeof opened[0].onload === "function");
  ok("printing writes nothing", writes.length === 0);
}

console.log("\n# made for every family");
{
  const fam = fs.readFileSync(path.join(__dirname, "family-config.js"), "utf8");
  const names = [];
  (fam.match(/name:\s*"([^"]+)"/g) || []).forEach(m => names.push(m.replace(/name:\s*"|"/g, "")));
  (fam.match(/familyName:\s*"([^"]+)"/) || [, ""])[1].split(/\s+/).filter(w => w.length > 3 && !/^Academy$/i.test(w)).forEach(w => names.push(w));
  ok("the roster's names were read from family-config.js", names.length >= 4, names.length);
  const hits = names.filter(n => new RegExp("\\b" + n + "\\b", "i").test(SRC));
  ok("no family name anywhere in tripdrive.js", hits.length === 0, hits);
  ok("no real places, roads or stops", !/Disney|Orlando|Spencer|Savannah|Jacksonville|Florida|Georgia|Carolina|Buc-?ee|Peach World|I-\d{1,3}\b|SR \d|Daytona|Brunswick|Augustine|Orangeburg/i.test(SRC));
  ok("no 🔀", SRC.indexOf("🔀") < 0);
  ok("the file is marked TRIPDRIVE_START … TRIPDRIVE_END", SRC.indexOf("// TRIPDRIVE_START") >= 0 && SRC.indexOf("// TRIPDRIVE_END") > SRC.indexOf("// TRIPDRIVE_START"));
  ok("Drive B is not here (no car plan, bags, we-are-here paths)", !/trips\/car|tripSecret\/|trips\/here/.test(SRC.replace(/\/\/[^\n]*/g, "")));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

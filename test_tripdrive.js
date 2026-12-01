/*
 * Node tests for 🧳 Trip planner slice 6 — tripdrive.js (Drive A: 🚗 The way there · 🏠 The way home), design 2026-11-30.
 *   · the write door: every path under trips/drive/<tid>/there|home — anything else refused; ?dryrun=1 writes nothing
 *   · the clock (pure): one-day leg, two-day leg with a 🛏 stop, a leg crossing midnight, an empty leg, after a move / delete
 *   · the gentle notes fire just past their edges (2½ h stretch, 10 h day, after 9 PM) and not at them
 *   · map links are well-formed and URL-encoded; the whole-day link carries at most three waypoints
 *   · gas maths and blanks; the paste box reads good and bad lines and writes nothing until "Add"
 *   · role "kid" draws nothing and attaches no listener; the listener is dropped on leave
 *   · no family names or real places in the file
 *   Drive B (slice 10): the car plan follows the clock (a moved / deleted stop; a block whose stop is gone is kept in the last
 *   stretch) · each pacing hint at its edge · the idea bank (every band, no brands or places) · planning taps · kids' car ideas ·
 *   surprise bags never reach a kid · 🛒 with its ref · we are here (grown-ups only) · the kids' road (three reads, no times, only
 *   their own and everyone's things) · a kid's door · dry run · the Road-trip pages button · the printed car plan
 *   Gas into the money plan (2026-12-01): the button only with an estimate · loads tripmoney.js then calls · already loaded · missing
 *   function → Coming soon · failed load · cb(false) · new numbers → the button again · never for a kid · no write under trips/money
 *   run:  node test_tripdrive.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} }; }
const nodes = {};
const scripts = [];   // script tags the page adds (the lazy tripmoney.js load)
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild(s) { scripts.push(s); } } };
const writes = [], listens = [], offs = [], opened = [];
let dryRun = false;
const db = { ref(p) { const P = p === undefined ? "" : p; return {
  set(v) { writes.push({ op: "set", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  update(v) { writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  remove() { writes.push({ op: "remove", path: P }); }, push(v) { writes.push({ op: "push", path: P, val: v }); },
  on(ev, fn) { listens.push({ path: P, fn }); }, off(ev, fn) { offs.push(P); }, once(ev, fn) { listens.push({ path: P, fn, once: true }); } }; } };
const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => "2026-12-20", _dryRun: () => dryRun,
  gwShowToast() {}, confirm: () => true, setTimeout() { return 0; },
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

console.log("\n# role kid: the grown-ups' page is never drawn for a kid");
{
  T.reset(); root.innerHTML = "old"; listens.length = 0;
  ctx.renderTripDrive(root, mkCtx({ role: "kid", me: "ava" }));
  ok("kid → nothing drawn until the road's data is in (no grown-up page)", root.innerHTML === "" && !T.state().listening);
  ok("kid → never the grown-ups' listeners (no tripSecret)", listens.every(l => !/^tripSecret/.test(l.path)));
  T.reset(); listens.length = 0;
  ctx.renderTripDrive(root, mkCtx({ role: "kid", me: "mom" }));
  ok("a kid view for a grown-up's id → nothing drawn, nothing read", root.innerHTML === "" && listens.length === 0);
}

console.log("\n# Mom and Dad: one listener on this trip's drive, dropped when left");
{
  const L = open({});
  ok("Mom → four listeners: this trip's drive, kids' car ideas, we-are-here, surprise bags", listens.map(l => l.path).join() === "trips/drive/t1,trips/car/t1,trips/here/t1,tripSecret/t1/bags" && listens.every(l => !l.once), listens.map(l => l.path));
  ctx.renderTripDrive(root, mkCtx());
  ok("drawing again never adds another listener", listens.length === 4);
  ok("the two legs are tabs", /The way there/.test(root.innerHTML) && /The way home/.test(root.innerHTML));
  ctx.renderTripDrive(root, mkCtx({ tid: "t2" }));
  ok("another trip → old listeners dropped, new ones on t2", ["trips/drive/t1", "trips/car/t1", "trips/here/t1", "tripSecret/t1/bags"].every(p => offs.indexOf(p) >= 0) && listens.slice(-4).every(l => /t2/.test(l.path)));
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
  ok("refuses look-alikes of Drive B's nodes", T.put({ "trips/car/t1": null }) === false && T.put({ "tripSecret/t1": null }) === false && T.put({ "tripSecret/t1/cards/a": 1 }) === false
    && T.put({ "trips/here/t1/x/y": 1 }) === false && T.put({ "trips/drive/t1/snacks": null }) === false && T.put({ "trips/carx/t1/a": 1 }) === false && writes.length === 0);
  ok("allows a field of a leg, as ONE update at the root", T.put({ "trips/drive/t1/there/leave": "06:00", "trips/drive/t1/there/stops/s1/name": "A" }) === true
    && writes.length === 1 && last().op === "update" && last().path === "" && keys(last()).length === 2);
  ok("…and this page sees it now", T.data().there.leave === "06:00" && T.data().there.stops.s1.name === "A");
  ok("db.ref is only ever the root update, the drive listener, or a listener from a fixed list (paths checked where the listeners are)", (SRC.match(/db\.ref\(([^)]*)\)/g) || []).every(m => /^db\.ref\((|"trips\/drive\/"\+tid|L\[0\])\)$/.test(m)) && /db\.ref\(\)\.update/.test(SRC), SRC.match(/db\.ref\(([^)]*)\)/g));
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

// ══ Drive B (slice 10) ══
const KIDS = [{ id: "mom", name: "Mom", kind: "mom" }, { id: "dad", name: "Dad", kind: "dad" },
  { id: "ava", name: "Ava", kind: "kid", band: "upper" }, { id: "ben", name: "Ben", kind: "kid", band: "early" }, { id: "cora", name: "Cora", kind: "kid", band: "little" }];
const kctx = (o) => mkCtx(Object.assign({ people: KIDS }, o || {}));
// open the grown-ups' page with drive data + Drive B nodes
function openB(data, o, more) {
  T.reset(); writes.length = 0; listens.length = 0; offs.length = 0;
  ctx.renderTripDrive(root, kctx(o));
  const tid = (o && o.tid) || "t1", m = more || {};
  const fire = (p, v) => { const L = listens.find(l => l.path === p); if (L) L.fn({ val: () => JSON.parse(JSON.stringify(v == null ? null : v)) }); };
  fire("trips/drive/" + tid, data || {}); fire("trips/car/" + tid, m.car || null); fire("trips/here/" + tid, m.here || null); fire("tripSecret/" + tid + "/bags", m.bags || null);
  writes.length = 0;
  return fire;
}
const part = (n, mins, d) => Object.assign({ n }, mins == null ? {} : { mins }, d ? { do: d } : {});
const G0 = (rec) => T.plan(rec, T.clock(rec));
const hk = (rec, ppl) => T.hintsOf(rec, T.clock(rec), ppl || KIDS);
const one = (k) => [{ id: "x", name: "Xan", kind: "kid", band: k }];

console.log("\n# the car plan follows the clock (Drive B)");
{
  const data = { there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20), b: stop("Birch Diner", "food", 90, 45) }, order: ["a", "b"], last: 60,
    blocks: { b1: { after: "start", parts: { p1: part(1, 60, { all: { k: "listen", t: "songs" } }), p2: part(2, 999, { ava: { k: "screen", t: "a show" } }) } },
      b2: { after: "a", parts: { q1: part(1, null, { all: { k: "game", t: "I spy" } }) } } } }) };
  openB(data);
  let G = G0(T.eff("there"));
  ok("a stretch for start → first stop, between stops, and last stop → the end", G.map(g => g.after + ">" + g.next).join() === "start>a,a>b,b>end");
  ok("its times come from the clock", G[0].from === 420 && G[0].to === 540 && G[1].from === 560 && G[1].to === 650 && G[2].from === 695 && G[2].to === 755);
  ok("parts lie end to end; the LAST one runs to the next stop (its own mins aren't used)", G[0].parts.map(x => x.start + "+" + x.len).join() === "420+60,480+60" && G[0].parts[1].last);
  ok("a block with one part fills its stretch", G[1].parts.length === 1 && G[1].parts[0].len === 90);
  W.tpdMove("a", 1);
  G = G0(T.eff("there"));
  const ga = G.find(g => g.after === "a");
  ok("a stop moved → its block goes with it and takes the new times", ga && ga.parts[0].pid === "q1" && ga.from === 420 + 90 + 45 + 120 + 20 && ga.next === "end");
  ok("…and the start stretch now ends at the new first stop", G[0].next === "b" && G[0].to === 510 && G[0].parts[1].len === 30);
  W.tpdLegSet("leave", "06:00");
  ok("the leave time moves every part", G0(T.eff("there"))[0].parts[0].start === 360);
  W.tpdEdit("a"); W.tpdDel(); writes.length = 0; W.tpdDelYes();
  ok("a stop deleted → its blocks re-pointed to the stop before it, in the SAME update", writes.length === 1 && last().val["trips/drive/t1/there/blocks/b2/after"] === "b" && last().val["trips/drive/t1/there/stops/a"] === null, last().val);
  G = G0(T.eff("there"));
  ok("…so the plan joins the stretch that took its drive time (nothing lost)", G.length === 2 && G[1].after === "b" && G[1].parts.map(x => x.pid).join() === "q1" && G[1].mins === 120 + 60);
  openB({ there: leg({ stops: { a: stop("A", "bathroom", 60, 15) }, order: ["a"], last: 60, blocks: { b9: { after: "zz", parts: { r1: part(1, null, { all: { k: "quiet", t: "rest" } }) } } } }) });
  G = G0(T.eff("there"));
  ok("a block whose stop is gone another way is kept — in the leg's last stretch, marked", G[1].orphans.join() === "b9" && G[1].parts[0].pid === "r1" && /isn’t on the list any more/.test(root.innerHTML));
  ok("a first stop deleted → its blocks go to the start stretch", (openB({ there: leg({ stops: { a: stop("A", "bathroom", 60, 15) }, order: ["a"], last: 60, blocks: { b3: { after: "a" } } }) }),
    W.tpdEdit("a"), W.tpdDel(), W.tpdDelYes(), last().val["trips/drive/t1/there/blocks/b3/after"] === "start"));
  const two = { there: leg({ stops: { h: stop("Cedar Inn", "sleep", 300) }, order: ["h"], last: 120, blocks: { b1: { after: "h", parts: { p: part(1, null, { all: { k: "game", t: "x" } }) } } } }) };
  G = G0(two.there);
  ok("after a 🛏 stop the stretch is the next morning's, on day 2", G[1].day === 2 && G[1].from === 1440 + 480 && G[1].parts[0].len === 120);
  ok("parts longer than their stretch are flagged", G0(leg({ last: 60, blocks: { b: { after: "start", parts: { x: part(1, 70), y: part(2) } } } }))[0].over === true);
}

console.log("\n# pacing hints — each at its edge");
{
  const rec = (mins, d1, d2, o) => leg(Object.assign({ leave: "08:00", last: 240, blocks: { b: { after: "start", parts: { p1: part(1, mins, d1), p2: part(2, null, d2) } } } }, o || {}));
  const has = (H, k, who) => H.some(h => h.k === k && (!who || h.who === who));
  [["little", 15], ["early", 25], ["middle", 30], ["upper", 45]].forEach(([b, lim]) => {
    ok(b + ": " + lim + " min is fine, " + (lim + 1) + " says it's long", !has(hk(rec(lim, { x: { k: "game", t: "g" } }), one(b)), "long", "x")
      && has(hk(rec(lim + 1, { x: { k: "game", t: "g" } }), one(b)), "long", "x"));
  });
  ok("the long hint names the kid and offers a split", /That’s long for Cora — maybe split it/.test(hk(rec(16, { cora: { k: "game" } }), KIDS).map(h => h.text).join()));
  ok("no thing for that kid in the part → no long hint for them", !has(hk(rec(100, { ava: { k: "game" } }), KIDS), "long", "cora"));
  const scr = (a, b) => leg({ leave: "08:00", last: 240, blocks: { b: { after: "start", parts: { p1: part(1, a, { ava: { k: "screen" } }), p2: part(2, b, { all: { k: "screen" } }), p3: part(3, null, { all: { k: "game" } }) } } } });
  ok("screen: 30 + 15 = 45 min in a row is fine", !has(hk(scr(30, 15), one("upper").map(p => Object.assign(p, { id: "ava" }))), "screen"));
  ok("screen: 30 + 16 = 46 min says so", has(hk(scr(30, 16), [{ id: "ava", name: "Ava", kind: "kid", band: "upper" }]), "screen", "ava"));
  ok("screen with no kids on the trip → said for everyone", /screen in a row for everyone/.test(hk(leg({ leave: "08:00", last: 240, blocks: { b: { after: "start", parts: { p1: part(1, 46, { all: { k: "screen" } }), p2: part(2) } } } }), []).map(h => h.text).join())
    && !/screen/.test(hk(leg({ leave: "08:00", last: 240, blocks: { b: { after: "start", parts: { p1: part(1, 45, { all: { k: "screen" } }), p2: part(2, null, { all: { k: "game" } }) } } } }), []).map(h => h.k).join()));
  ok("a stop breaks a screen run", !has(hk(leg({ leave: "08:00", stops: { a: stop("A", "bathroom", 40, 15) }, order: ["a"], last: 40,
    blocks: { b: { after: "start", parts: { p: part(1, null, { all: { k: "screen" } }) } }, c: { after: "a", parts: { p: part(1, null, { all: { k: "screen" } }) } } } }), []), "screen"));
  // after lunch (no 🍔 stop between 11 and 2 → from 12:30 for 2½ h)
  const lunch = (mins, d1) => leg({ leave: "11:00", last: 240, blocks: { b: { after: "start", parts: { p1: part(1, mins, d1), p2: part(2, null, { all: { k: "game" } }) } } } });
  ok("little one, nothing quiet after lunch → said", has(hk(lunch(30, { all: { k: "game" } })), "rest", "cora"));
  ok("a 🤫 quiet part that ends right at 12:30 doesn't count (edge)", has(hk(lunch(90, { cora: { k: "quiet" } })), "rest", "cora"));
  ok("…one that runs to 12:31 does", !has(hk(lunch(91, { cora: { k: "quiet" } })), "rest"));
  ok("words like “nap” count as rest", !has(hk(lunch(120, { cora: { k: "listen", t: "nap time songs" } })), "rest"));
  ok("only the little one gets this hint", hk(lunch(30, { all: { k: "game" } })).filter(h => h.k === "rest").map(h => h.who).join() === "cora");
  const food = leg({ leave: "10:00", stops: { f: stop("Birch Diner", "food", 120, 45) }, order: ["f"], last: 240,
    blocks: { b: { after: "f", parts: { p1: part(1, 60, { all: { k: "game" } }), p2: part(2, null, { cora: { k: "quiet" } }) } } } });
  ok("after a 🍔 stop at noon, lunch time starts when we leave it (12:45)", !has(hk(food), "rest"));
  // the last two hours
  const end2 = (mins) => leg({ leave: "08:00", last: 300, blocks: { b: { after: "start", parts: { p1: part(1, mins, { all: { k: "game" } }), p2: part(2) } } } });
  ok("plan ends exactly 2 h before arriving → “save something good”", has(hk(end2(180)), "save"));
  ok("…one minute into the last two hours → no hint", !has(hk(end2(181)), "save"));
  ok("nothing planned at all → no hints (it's not nagging an empty plan)", hk(leg({ last: 600 })).length === 0);
  openB({ there: rec(100, { cora: { k: "game", t: "g" } }) });
  ok("hints show on the page, gently", /That’s long for Cora/.test(root.innerHTML) && /tpd-gentle/.test(root.innerHTML));
  W.tpdCar("start", "b", "p1"); W.tpdCarWho("cora"); W.tpdCarSet("t", "still long"); W.tpdCarSave();
  ok("hints never block saving", writes.length === 1 && last().val["trips/drive/t1/there/blocks/b/parts/p1/do/cora"].t === "still long");
}

console.log("\n# 💡 the idea bank");
{
  const I = T.IDEAS, bands = Object.keys(T.BAND);
  ok("short and good (12–40 ideas)", I.length >= 12 && I.length <= 40, I.length);
  ok("every band has ideas in every set (games, listening, quiet, queasy tummy)", bands.every(b => T.SETS.every(s => I.some(x => x.s === s[0] && x.b.indexOf(b) >= 0))));
  ok("every idea drops in as a real kind, with words", I.every(x => T.DO.some(d => d[0] === x.k) && x.t.length > 3 && x.b.length));
  const all = I.map(x => x.t).join(" | ");
  ok("no brands, shows, apps or stores", !/Disney|Netflix|YouTube|Spotify|Audible|Libby|Kindle|iPad|Nintendo|Lego|Pixar|Marvel|Wow in the World|Story Pirates|Tonies|Yoto|Amazon|Target|Walmart|Hoopla|Sesame|Bluey|Paw Patrol|Minecraft|Roblox|Mad Libs|Uno\b/i.test(all), all);
  ok("nothing to buy", !/\bbuy|purchase|order online|\$\d/i.test(all));
  ok("for one kid: only their band's ideas", T.ideasFor("cora", KIDS).every(x => x.b.indexOf("little") >= 0) && T.ideasFor("cora", KIDS).length >= 5);
  ok("for everyone: anything that suits someone going; no kids → all of it", T.ideasFor("all", []).length === I.length && T.ideasFor("all", KIDS.filter(p => p.id === "ava")).every(x => x.b.indexOf("upper") >= 0));
  openB({ there: leg({ last: 120 }) });
  W.tpdCar("start"); W.tpdCarWho("cora"); W.tpdCarBank();
  ok("the bank opens inside the part, by set", /Games — nothing to bring/.test(root.innerHTML) && /A queasy tummy — eyes out the front/.test(root.innerHTML) && /I spy a color/.test(root.innerHTML) && !/Twenty questions/.test(root.innerHTML));
  const i = I.findIndex(x => x.t === "I spy a color");
  W.tpdIdea(i); W.tpdCarSave();
  const pv = Object.entries(last().val).find(e => /\/parts\/[^/]+$/.test(e[0]));
  ok("tap an idea → it fills the part; Save writes it for that kid", pv && pv[1].do.cora.k === "game" && pv[1].do.cora.t === "I spy a color", last().val);
}

console.log("\n# planning a stretch (taps)");
{
  openB({ there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20) }, order: ["a"], last: 90 }) });
  ok("an empty stretch offers “＋ Plan this stretch”", (root.innerHTML.match(/Plan this stretch/g) || []).length === 2);
  W.tpdCar("start"); W.tpdCarWho("ava"); W.tpdCarKind("screen"); W.tpdCarSet("t", "a show"); W.tpdCarSave();
  let w = last().val, K = Object.keys(w);
  const bk = K.find(k => /\/after$/.test(k)), pk = K.find(k => /\/parts\//.test(k));
  ok("first save → ONE update: a new block after start + its first part", writes.length === 1 && w[bk] === "start" && w[pk].n === 1 && w[pk].mins === 120 && w[pk].do.ava.k === "screen" && w[pk].do.ava.t === "a show", w);
  const bid = bk.split("/")[5], pid = pk.split("/")[7];
  W.tpdCarWho("all"); W.tpdCarKind("game"); W.tpdCarSet("t", "I spy"); W.tpdCarSave();
  ok("the editor stays open for the next person; Everyone writes do/all", keys(last()).join() === "trips/drive/t1/there/blocks/" + bid + "/parts/" + pid + "/do/all");
  W.tpdCarWho("ben"); W.tpdCarKind("bag"); W.tpdCarSet("t", "SECRET WORDS"); W.tpdCarSave();
  ok("a 🎁 part stores {k:'bag'} only — never words (a kid's device reads this node)", JSON.stringify(last().val) === JSON.stringify({ ["trips/drive/t1/there/blocks/" + bid + "/parts/" + pid + "/do/ben"]: { k: "bag" } }));
  W.tpdCarWho("cora"); W.tpdCarSave();
  ok("Save with no kind → asks for one, writes nothing", writes.length === 3 && /Pick what kind/.test(root.innerHTML));
  W.tpdCarDone();
  ok("the part shows each person's thing", /<b>Ava<\/b> 📺 a show/.test(root.innerHTML) && /<b>Everyone<\/b> 🎲 I spy/.test(root.innerHTML) && /<b>Ben<\/b> 🎁 a surprise/.test(root.innerHTML));
  W.tpdSplit(bid, pid);
  w = last().val;
  const np = Object.keys(w).find(k => /parts\/[^/]+$/.test(k) && k.indexOf(pid) < 0);
  ok("✂ split → the part keeps the first half, a new empty part right after it", w["trips/drive/t1/there/blocks/" + bid + "/parts/" + pid + "/mins"] === 60 && w[np].mins === 60 && w[np].n > 1 && !w[np].do, w);
  let G = G0(T.eff("there"));
  ok("…and the plan now has two parts of an hour", G[0].parts.map(x => x.len).join() === "60,60" && G[0].parts[0].pid === pid);
  W.tpdSplit(bid, pid);
  G = G0(T.eff("there"));
  ok("splitting the first part again puts the new one BETWEEN (order by n)", G[0].parts.map(x => x.len).join() === "30,30,60" && G[0].parts[0].pid === pid && G[0].parts[2].pid === np.split("/").pop());
  const n0 = writes.length;
  W.tpdPartDel(bid, G[0].parts[1].pid);
  ok("✕ asks first", writes.length === n0 && /Take this part off\?/.test(root.innerHTML));
  W.tpdPartDel(bid, G[0].parts[1].pid, 1);
  ok("…then removes just that part (the block stays)", writes.length === n0 + 1 && keys(last()).length === 1 && /parts\/[^/]+$/.test(keys(last())[0]) && last().val[keys(last())[0]] === null);
  W.tpdCar("start", bid, pid); W.tpdCarSet("mins", "3"); W.tpdCarSave();
  ok("a part's minutes must be 5–600", writes.length === n0 + 1 && /5 to 600/.test(root.innerHTML));
  W.tpdCarSet("mins", "40"); W.tpdCarSave();
  ok("…a good length is saved with it", last().val["trips/drive/t1/there/blocks/" + bid + "/parts/" + pid + "/mins"] === 40);
  W.tpdCarClear();
  ok("Clear takes one person's thing off", Object.values(last().val)[0] === null && /\/do\/(all|ava)$/.test(keys(last())[0]));
}

console.log("\n# ✋ the kids' car ideas, on the grown-ups' page");
{
  const car = { k1: { t: "Card game", by: "ava", want: { ava: true, ben: true }, star: { ben: true }, ts: 1 }, k2: { t: "Sing songs", by: "cora", want: { cora: true }, ts: 2 } };
  openB({ there: leg({ last: 120 }) }, null, { car });
  ok("she sees what they want and who wants it", /What the kids want to do in the car/.test(root.innerHTML) && /Card game/.test(root.innerHTML) && /✋ Ava, Ben ⭐/.test(root.innerHTML));
  W.tpdCar("start"); W.tpdCarKids();
  ok("a part's ✏️ lists them to drop in", /The kids’ ideas \(2\)/.test(root.innerHTML));
  W.tpdCarIdea("k1"); W.tpdCarSave();
  const w = last().val;
  ok("dropping one in fills the words and marks it used, in the same update", w["trips/car/t1/k1/used"] === true && JSON.stringify(w).indexOf("Card game") > 0, w);
}

console.log("\n# 🎁 surprise bags — hidden from kids");
{
  const bags = { g1: { name: "SECRETBAG", when: "b1", for: "all", items: { i1: { t: "Stickers" }, i2: { t: "Glow sticks", have: true } } }, g2: { name: "DADBAG", for: "ava", dad: true } };
  const drive = { there: leg({ last: 120, blocks: { b1: { after: "start", parts: { p: part(1, null, { all: { k: "bag" } }) } } } }) };
  openB(drive, null, { bags });
  ok("Mom sees every bag, its list, and “Dad can see”", /SECRETBAG/.test(root.innerHTML) && /DADBAG/.test(root.innerHTML) && /Stickers/.test(root.innerHTML) && /Dad can see/.test(root.innerHTML));
  ok("a 🎁 part shows Mom which bag", /<b>Everyone<\/b> 🎁 SECRETBAG/.test(root.innerHTML));
  openB(drive, { role: "dad", me: "dad" }, { bags });
  ok("Dad sees only a bag Mom ticked for him, and no tick of his own", !/SECRETBAG/.test(root.innerHTML) && /DADBAG/.test(root.innerHTML) && !/Dad can see/.test(root.innerHTML));
  openB(drive, null, { bags });
  W.tpdBagDad("g1", true);
  ok("“Dad can see” is one write on that bag", JSON.stringify(last().val) === JSON.stringify({ "tripSecret/t1/bags/g1/dad": true }));
  W.tpdBagNew();
  const nb = keys(last())[0];
  ok("＋ A surprise bag → one bag record under tripSecret", /^tripSecret\/t1\/bags\/g[a-z0-9]+$/.test(nb) && last().val[nb].name === "Surprise bag 3" && last().val[nb].for === "all" && !last().val[nb].dad);
  W.tpdBagWhen("g1", "b:b1");
  ok("when = a stretch that has a block → that block's id", JSON.stringify(last().val) === JSON.stringify({ "tripSecret/t1/bags/g1/when": "b1" }));
  openB({ there: leg({ stops: { a: stop("A", "bathroom", 60, 15) }, order: ["a"], last: 60 }) }, null, { bags });
  W.tpdBagWhen("g1", "g:a");
  const ww = last().val, nbk = Object.keys(ww).find(k => /\/after$/.test(k));
  ok("when = a stretch with no block yet → a block is made for it in the same update", ww[nbk] === "a" && ww["tripSecret/t1/bags/g1/when"] === nbk.split("/")[5]);
  W.tpdBagSet("g1", "when", "at the state line");
  ok("…or words", last().val["tripSecret/t1/bags/g1/when"] === "at the state line");
  W.tpdRowAdd("bag", "g1", "Bubbles");
  ok("an item is added to the bag's own list", /^tripSecret\/t1\/bags\/g1\/items\/i[a-z0-9]+$/.test(keys(last())[0]) && Object.values(last().val)[0].t === "Bubbles");
  W.tpdBagDel("g1");
  ok("deleting a bag asks first", /Delete this bag and its list\?/.test(root.innerHTML));
  W.tpdBagDel("g1", 1);
  ok("…then removes it", JSON.stringify(last().val) === JSON.stringify({ "tripSecret/t1/bags/g1": null }));
  // a kid's device
  T.reset(); listens.length = 0; writes.length = 0;
  const kr = el("kidroad");
  ctx.renderTripDrive(kr, kctx({ role: "kid", me: "ava" }));
  ok("a kid's view listens to trips/drive, trips/here and trips/car of this trip — nothing else, never tripSecret", listens.map(l => l.path).join() === "trips/drive/t1,trips/here/t1,trips/car/t1" && listens.every(l => !l.once));
  listens.forEach(l => l.fn({ val: () => (l.path === "trips/drive/t1" ? JSON.parse(JSON.stringify(drive)) : null) }));
  ok("a 🎁 part shows the kid only “🎁 a surprise”", /🎁 a surprise/.test(kr.innerHTML) && !/SECRETBAG|DADBAG|Stickers/.test(kr.innerHTML));
  const kidSrc = SRC.slice(SRC.indexOf("THE KIDS' ROAD (role"));
  ok("the kids' code never names tripSecret or the bags", !/tripSecret|DB\b|bagsVisible/.test(kidSrc.slice(0, kidSrc.indexOf("Object.assign(window"))));
  ok("print shows a 🎁 as “a surprise”, never the bag", (openB(drive, null, { bags }), /a surprise/.test(T.printHtml("there")) && !/SECRETBAG/.test(T.printHtml("there"))));
}

console.log("\n# 🛒 bag items and snacks → the Shopping List (as trippack.js)");
{
  const gr = []; let dupFor = {}, haveFor = {};
  ctx.grCreate = (p, src, stores) => { gr.push({ p: JSON.parse(JSON.stringify(p)), src: JSON.parse(JSON.stringify(src)), stores }); return "g" + gr.length; };
  ctx.grFindDup = n => dupFor[n] || null; ctx.grHaveIt = n => haveFor[n] || "";
  const bags = { g1: { name: "Bag", items: { i1: { t: "Stickers" }, i2: { t: "Crayons" } } } };
  const snacks = { ava: { s1: { t: "Pretzels" } }, car: { s2: { t: "Water bottles" } } };
  openB({ there: leg({ last: 60 }), snacks }, null, { bags });
  ok("🛒 To the list shows on bag items and snacks", (root.innerHTML.match(/🛒 To the list/g) || []).length === 4);
  ok("snack boxes: one per kid and the car", /🍎 Ava/.test(root.innerHTML) && /🍎 Ben/.test(root.innerHTML) && /🍎 Cora/.test(root.innerHTML) && /🚗 The car/.test(root.innerHTML) && /Pretzels/.test(root.innerHTML));
  W.tpdShop("bag", "g1", "i1");
  ok("a bag item → grCreate once with ref {tpb} and src {k:'trip'}, then gr written on the item", gr.length === 1 && gr[0].p.ref.tpb === "t1/g1/i1" && gr[0].p.name === "Stickers" && gr[0].src.k === "trip" && gr[0].stores === null
    && JSON.stringify(last().val) === JSON.stringify({ "tripSecret/t1/bags/g1/items/i1/gr": "g1" }));
  W.tpdShop("snack", "car", "s2");
  ok("a snack → ref {tps:'t1/car/s2'}, gr on the snack", gr.length === 2 && gr[1].p.ref.tps === "t1/car/s2" && keys(last())[0] === "trips/drive/t1/snacks/car/s2/gr");
  W.tpdShop("bag", "g1", "i1");
  ok("already sent → not sent twice", gr.length === 2);
  dupFor = { Crayons: { kind: "item", id: "gX" } }; const n = writes.length;
  W.tpdShop("bag", "g1", "i2");
  ok("already on the list → asks first, nothing sent", gr.length === 2 && writes.length === n && /already on the Shopping List/.test(root.innerHTML));
  W.tpdShopSame();
  ok("“It's the same one” links it", last().val["tripSecret/t1/bags/g1/items/i2/gr"] === "gX");
  haveFor = { Pretzels: "in the pantry" };
  W.tpdShop("snack", "ava", "s1");
  ok("the house may have it → asks, with the place", gr.length === 2 && /in the pantry/.test(root.innerHTML));
  W.tpdShop("snack", "ava", "s1", 1);
  ok("Add it anyway → sent", gr.length === 3 && gr[2].p.ref.tps === "t1/ava/s1");
  W.tpdHave("snack", "ava", "s1");
  ok("✓ we have it is one write", JSON.stringify(last().val) === JSON.stringify({ "trips/drive/t1/snacks/ava/s1/have": true }));
  W.tpdRowAdd("snack", "ben", "Apple slices");
  ok("a snack is added to that kid's box", /^trips\/drive\/t1\/snacks\/ben\/i[a-z0-9]+$/.test(keys(last())[0]));
  const m = writes.length; W.tpdRowAdd("snack", "zed", "x");
  ok("…never to someone not on the trip", writes.length === m);
  dryRun = true; W.tpdShop("bag", "g1", "i2", 1); dryRun = false;
  ok("dry run → nothing sent to the Shopping List", gr.length === 3);
  delete ctx.grCreate; delete ctx.grFindDup; delete ctx.grHaveIt;
  openB({ there: leg({ last: 60 }), snacks }, null, { bags });
  W.tpdShop("bag", "g1", "i1");
  ok("no grCreate in the app → no button, nothing happens", !/To the list/.test(root.innerHTML) && gr.length === 3 && writes.length === 0);
}

console.log("\n# 📍 we are here");
{
  openB({ there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 60, 15), b: stop("Birch Diner", "food", 60, 30) }, order: ["a", "b"], last: 60 }) });
  ok("one chip per point: start, each stop, the end", /📍 We are here/.test(root.innerHTML) && /tpdHere\('start'\)/.test(root.innerHTML) && /tpdHere\('a'\)/.test(root.innerHTML) && /tpdHere\('end'\)/.test(root.innerHTML));
  T.setNow(5e6); W.tpdHere("a");
  ok("one tap → one write of trips/here/<tid>", JSON.stringify(last().val) === JSON.stringify({ "trips/here/t1": { leg: "there", stop: "a", at: 5e6 } }));
  ok("…and the chip shows the car", /🚗 🚻 Maple Rest Stop/.test(root.innerHTML));
  const n = writes.length; W.tpdHere("zz");
  ok("a stop that isn't on this leg → nothing", writes.length === n);
}

console.log("\n# the kids' road");
{
  const drive = { there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20), b: stop("Birch Diner", "food", 90, 45), c: stop("Fern Park", "play", 60, 30) }, order: ["a", "b", "c"], last: 60,
    blocks: { b1: { after: "a", parts: { p1: part(1, 30, { ava: { k: "listen", t: "story time" }, ben: { k: "game", t: "BENTHING" } }), p2: part(2, null, { all: { k: "screen", t: "a show" } }) } },
      b2: { after: "b", parts: { q: part(1, null, { all: { k: "game", t: "I spy" } }) } } } }) };
  const car = { k1: { t: "Card game", by: "ava", want: { ava: true }, ts: 1 }, k2: { t: "Sing songs", by: "ben", want: { ben: true }, ts: 2 },
    k3: { t: "Riddles", by: "ava", want: { ava: true, ben: true }, ts: 3 }, k4: { t: "Draw", by: "ava", want: { ava: true }, used: true, ts: 4 } };
  const kr = el("kidroad");
  function kidOpen(here, o) {
    T.reset(); listens.length = 0; writes.length = 0; offs.length = 0;
    ctx.renderTripDrive(kr, kctx(Object.assign({ role: "kid", me: "ava" }, o || {})));
    const fire = (p, v) => { const L = listens.find(l => l.path === p); if (L) L.fn({ val: () => JSON.parse(JSON.stringify(v == null ? null : v)) }); };
    fire("trips/drive/t1", drive); fire("trips/here/t1", here || null); fire("trips/car/t1", car);
    writes.length = 0; return fire;
  }
  kidOpen(null);
  ok("before we leave: the road, and how many stops", /🚗 The road/.test(kr.innerHTML) && /We haven’t left yet · 3 stops on the way/.test(kr.innerHTML) && /Maple Rest Stop/.test(kr.innerHTML) && /Beach week/.test(kr.innerHTML));
  const fire = kidOpen(null);
  T.setNow(1e9); fire("trips/here/t1", { leg: "there", stop: "a", at: 1e9 - 25 * 60000 });   // 25 min after "We're here" at a 20-min stop → 5 min into the stretch
  ok("“you are here” is where a grown-up tapped", /class="tpd-kpt here"[^]*Maple Rest Stop[^]*We’re here/.test(kr.innerHTML));
  ok("“2 more stops” and the next stop", /2 more stops/.test(kr.innerHTML) && /Next stop: 🍔 <b>Birch Diner<\/b>/.test(kr.innerHTML));
  ok("what I'm doing now / next — mine or everyone's", /Now: 🎧 story time/.test(kr.innerHTML) && /Next: 📺 a show/.test(kr.innerHTML) && /After the next stop: 🎲 I spy/.test(kr.innerHTML));
  ok("never a sibling's thing", !/BENTHING/.test(kr.innerHTML));
  ok("no clock times anywhere a kid reads", !/\d{1,2}:\d{2}|\bAM\b|\bPM\b/.test(kr.innerHTML.replace(/<style>[^]*?<\/style>/g, "")));
  T.setNow(1e9 + 30 * 60000); fire("trips/here/t1", { leg: "there", stop: "a", at: 1e9 - 25 * 60000 });
  ok("time passes → “now” moves on (worked out, never shown as a time)", /Now: 📺 a show/.test(kr.innerHTML) && !/Next: /.test(kr.innerHTML));
  fire("trips/here/t1", { leg: "there", stop: "end", at: 1e9 });
  ok("at the end: “We made it!”", /We made it!/.test(kr.innerHTML));
  fire("trips/here/t1", { leg: "there", stop: "c", at: 1e9 });
  ok("at the last stop: no more stops", /No more stops — next is the end!/.test(kr.innerHTML));
  T.setNow(null);
  kidOpen({ leg: "there", stop: "a", at: Date.now() - 21 * 60000 }, { me: "ben" });
  ok("Ben: his own game, not Ava's story", /Now: 🎲 BENTHING/.test(kr.innerHTML) && !/story time/.test(kr.innerHTML));
  ctx.renderTripDrive(kr, kctx({ role: "kid", me: "ava", trip: { name: "Fly away", by: "air" } }));
  ok("a trip by air → the road draws nothing, reads nothing", kr.innerHTML === "");
}

console.log("\n# ✋ things I want to do in the car (a kid's page)");
{
  const car = { k1: { t: "Card game", by: "ava", want: { ava: true }, ts: 1 }, k2: { t: "Sing songs", by: "ben", want: { ben: true }, ts: 2 },
    k3: { t: "Riddles", by: "ava", want: { ava: true, ben: true }, ts: 3 }, k4: { t: "Draw", by: "ava", want: { ava: true }, used: true, ts: 4 } };
  const kr = el("kidroad");
  T.reset(); listens.length = 0; writes.length = 0; offs.length = 0;
  ctx.renderTripDrive(kr, kctx({ role: "kid", me: "ava" }));
  listens.forEach(l => l.fn({ val: () => (l.path === "trips/car/t1" ? JSON.parse(JSON.stringify(car)) : null) }));
  ok("the list, three stars, and ＋ My idea", /Things I want to do in the car/.test(kr.innerHTML) && /☆☆☆/.test(kr.innerHTML) && /Sing songs/.test(kr.innerHTML) && /My idea/.test(kr.innerHTML));
  W.tpdKNew(); W.tpdKSet("  Twenty   questions "); W.tpdKAdd();
  const w = last().val, k = keys(last())[0];
  ok("add an idea → ONE write: {t, by:me, want:{me}, ts}", /^trips\/car\/t1\/k[a-z0-9]+$/.test(k) && w[k].t === "Twenty questions" && w[k].by === "ava" && JSON.stringify(w[k].want) === '{"ava":true}' && w[k].ts > 0, w);
  W.tpdKNew(); W.tpdKSet("card GAME"); W.tpdKAdd();
  ok("the same words again → “tap ✋ on it”, nothing written", writes.length === 1 && /on the list already/.test(kr.innerHTML));
  W.tpdKCancel();
  W.tpdKMe("k2");
  ok("✋ me too on a sibling's idea → only my own mark", JSON.stringify(last().val) === JSON.stringify({ "trips/car/t1/k2/want/ava": true }));
  W.tpdKStar("k1"); W.tpdKStar("k2"); W.tpdKStar("k3");
  ok("three ⭐ (a star also says me too)", writes.length === 5 && T.kid().car.k3.star.ava === true);
  const n = writes.length; W.tpdKStar(k.split("/").pop());
  ok("a fourth ⭐ → “all your stars are out”, nothing written", writes.length === n && /All 3 of your stars are out/.test(kr.innerHTML));
  W.tpdKMe("k1");
  ok("taking back ✋ takes my ⭐ back too", JSON.stringify(last().val) === JSON.stringify({ "trips/car/t1/k1/want/ava": null, "trips/car/t1/k1/star/ava": null }));
  ok("I can take off my own idea nobody else has marked; not Ben's, not one Ben wants, not one Mom used",
    T.kCanRemove(T.kid().car[k.split("/").pop()], "ava") && !T.kCanRemove(T.kid().car.k2, "ava") && !T.kCanRemove(T.kid().car.k3, "ava") && !T.kCanRemove(T.kid().car.k4, "ava"));
  const m = writes.length; W.tpdKDel(k.split("/").pop());
  ok("✕ asks with a second tap", writes.length === m && /Take it off\?/.test(kr.innerHTML));
  W.tpdKDel(k.split("/").pop());
  ok("…then removes it", JSON.stringify(last().val) === JSON.stringify({ [k]: null }));
  const before = writes.length;
  ok("refused: a sibling's mark, another trip, someone else's idea, the drive, we-are-here, the bags, a fake author", [
    { "trips/car/t1/k2/want/ben": null }, { "trips/car/t1/k2/star/cora": true }, { "trips/car/t2/k9": { t: "x", by: "ava", want: { ava: true } } },
    { "trips/car/t1/k2": null }, { "trips/car/t1/k3": null }, { "trips/car/t1/k4": null }, { "trips/car/t1/k2/t": "changed" }, { "trips/car/t1/k2/used": null },
    { "trips/drive/t1/there/leave": "05:00" }, { "trips/here/t1": { leg: "there", stop: "end", at: 1 } }, { "tripSecret/t1/bags/g1": null },
    { "trips/car/t1/kz": { t: "x", by: "ben", want: { ben: true } } }, { "trips/car/t1/kz": { t: "x", by: "ava", want: { ava: true }, used: true } },
    { "trips/car/t1/kz": { t: "x", by: "ava", want: { ava: true, ben: true } } }, { "trips/car/t1/kz": { t: "", by: "ava", want: { ava: true } } },
    { "trips/car/t1/kz/want/ava": true }
  ].every(u => T.kidPut(u) === false) && writes.length === before);
  ok("one bad path spoils a kid's whole update", T.kidPut({ "trips/car/t1/k2/want/ava": null, "trips/here/t1": null }) === false && writes.length === before);
  dryRun = true; W.tpdKMe("k2"); W.tpdKNew(); W.tpdKSet("Kites"); W.tpdKAdd(); dryRun = false;
  ok("dry run: a kid's taps show, but nothing is sent", writes.length === before && /Kites/.test(kr.innerHTML));
  W.tripDriveKidLeave();
  ok("tripDriveKidLeave() drops all three listeners", ["trips/drive/t1", "trips/here/t1", "trips/car/t1"].every(p => offs.indexOf(p) >= 0) && T.kid().refs.length === 0);
  T.reset(); listens.length = 0; offs.length = 0;
  ctx.renderTripDrive(kr, kctx({ role: "kid", me: "ava" }));
  ctx.renderTripDrive(kr, kctx({ role: "kid", me: "ava" }));
  ok("drawn again → no second set of listeners", listens.length === 3);
  kr.isConnected = false; listens[0].fn({ val: () => ({}) }); delete kr.isConnected;
  ok("the element gone → the next event drops them", offs.length === 3 && T.kid().refs.length === 0);
}

console.log("\n# “We're here” moves only by a grown-up; dry run writes nothing (Drive B)");
{
  ok("the kid's door refuses trips/here", T.kidOk("trips/here/t1", { leg: "there", stop: "a", at: 1 }) === false);
  ok("the kids' code has no tap that writes trips/here", !/trips\/here\/"\+kTid/.test(SRC));
  openB({ there: leg({ stops: { a: stop("A", "bathroom", 60, 15) }, order: ["a"], last: 60 }) }, null, { bags: { g1: { name: "B", items: { i: { t: "x" } } } } });
  dryRun = true;
  W.tpdHere("a"); W.tpdCar("start"); W.tpdCarKind("game"); W.tpdCarSave(); W.tpdBagNew(); W.tpdRowAdd("bag", "g1", "y"); W.tpdRowAdd("snack", "car", "z"); W.tpdBagDad("g1", true);
  ok("dry run: grown-ups' Drive B taps send nothing", writes.length === 0);
  dryRun = false;
}

console.log("\n# ⛽ gas into the money plan");
{
  const G1 = { miles: 590, mpg: 20, gas: 3.1 }, G2 = { miles: 600, mpg: 20, gas: 3 };   // $91 and $90 → $181 there and back
  const gasLeg = (o) => leg(Object.assign({ last: 60 }, o));
  const btn = () => (root.innerHTML.match(/→ Put \$(\d+) in the money plan/) || [])[1];
  scripts.length = 0; delete ctx.tripMoneyGas; delete ctx.location;
  open({ there: gasLeg(), home: gasLeg({ date: "2027-01-25" }) });
  ok("no gas numbers → no estimate, no button", !/money plan/.test(root.innerHTML) && T.gasPlan() === null);
  open({ there: gasLeg({ miles: 590, mpg: 20 }) });
  ok("a leg missing its price → no button", !/money plan/.test(root.innerHTML));
  open({ there: gasLeg(G1) });
  ok("only the way there has numbers → “about $91 one way” and the button for $91", /⛽ about \$91 one way/.test(root.innerHTML) && btn() === "91");
  W.tpdTab("home");
  ok("…the same line and button on the other tab", /⛽ about \$91 one way/.test(root.innerHTML) && btn() === "91");
  open({ home: gasLeg(Object.assign({ date: "2027-01-25" }, G2)) });
  ok("only the way home has numbers → $90 one way", /about \$90 one way/.test(root.innerHTML) && btn() === "90");
  open({ there: gasLeg(G1), home: gasLeg(Object.assign({ date: "2027-01-25" }, G2)) });
  ok("both legs → “about $181 there and back” and the button for $181", /⛽ about \$181 there and back/.test(root.innerHTML) && btn() === "181");
  ok("one button, not one per line", (root.innerHTML.match(/in the money plan/g) || []).length === 1);
  open({ there: gasLeg(G1) }, { role: "dad", me: "dad" });
  ok("Dad sees it too", btn() === "91");

  // tripmoney.js not here yet → loaded, then called
  open({ there: gasLeg(G1), home: gasLeg(Object.assign({ date: "2027-01-25" }, G2)) });
  scripts.length = 0; let calls = [], cbs = [];
  W.tpdGasMoney();
  ok("a tap without tripMoneyGas → tripmoney.js is asked for once (no cache-buster off github.io)", scripts.length === 1 && scripts[0].src === "tripmoney.js");
  ok("…the button waits while it loads", /disabled onclick="tpdGasMoney\(\)"/.test(root.innerHTML));
  W.tpdGasMoney();
  ok("…a second tap while loading asks for nothing more", scripts.length === 1);
  ctx.tripMoneyGas = (tid, amt, cb) => { calls.push({ tid, amt }); cbs.push(cb); };
  scripts[0].onload();
  ok("loaded → tripMoneyGas(tid, 181, cb) — whole dollars", calls.length === 1 && calls[0].tid === "t1" && calls[0].amt === 181);
  cbs[0](true);
  ok("cb(true) → “✓ Gas plan is $181” and no button", /✓ Gas plan is \$181/.test(root.innerHTML) && !btn());
  cbs[0](false);
  ok("a second callback is ignored", /✓ Gas plan is \$181/.test(root.innerHTML));
  ok("tripdrive.js wrote nothing (tripmoney.js does the write)", writes.length === 0);
  // the numbers change → the button again with the new amount
  W.tpdLegSet("gas", "3.5");
  ok("new gas numbers → the button again with the new amount", btn() === "193" && !/Gas plan is/.test(root.innerHTML), btn());
  W.tpdGasMoney();
  ok("already loaded → called straight away, nothing loaded", calls.length === 2 && calls[1].amt === 193 && scripts.length === 1);
  cbs[1](false);
  ok("cb(false) → “Couldn’t do that just now — try again” and the button stays", /Couldn’t do that just now — try again/.test(root.innerHTML) && btn() === "193");
  writes.length = 0;
  ctx.tripMoneyGas = (tid, amt, cb) => { calls.push({ tid, amt }); cb(true); };
  W.tpdGasMoney();
  ok("…try again → it takes", /✓ Gas plan is \$193/.test(root.innerHTML) && !/Couldn’t do that/.test(root.innerHTML));
  ctx.tripMoneyGas = () => { throw new Error("x"); };
  W.tpdLegSet("gas", "3.6");
  W.tpdGasMoney();
  ok("tripMoneyGas throws → the same plain line", /Couldn’t do that just now — try again/.test(root.innerHTML));
  writes.length = 0;

  // the file loads but has no tripMoneyGas → Coming soon (and the file is never run twice)
  delete ctx.tripMoneyGas; scripts.length = 0;
  open({ there: gasLeg(G1) });
  W.tpdGasMoney(); scripts[0].onload();
  ok("loaded without tripMoneyGas → “Coming soon”, button kept", /Coming soon/.test(root.innerHTML) && btn() === "91");
  W.tpdGasMoney();
  ok("…a second tap says the same without loading the file again", scripts.length === 1 && /Coming soon/.test(root.innerHTML));

  // the load fails → try again, and a later tap may load again
  scripts.length = 0;
  open({ there: gasLeg(G1) });
  W.tpdGasMoney(); scripts[0].onerror();
  ok("the load fails → “Couldn’t do that just now — try again”", /Couldn’t do that just now — try again/.test(root.innerHTML) && btn() === "91");
  W.tpdGasMoney();
  ok("…a tap after a failed load tries the file again", scripts.length === 2);
  scripts.length = 0;

  // github.io → cache-buster
  ctx.location = { hostname: "someone.github.io" };
  open({ there: gasLeg(G1) });
  W.tpdGasMoney();
  ok("on github.io the file is cache-busted (tripmoney.js?v=…)", scripts.length === 1 && /^tripmoney\.js\?v=\d+$/.test(scripts[0].src), scripts[0] && scripts[0].src);
  delete ctx.location; scripts.length = 0;

  // a late answer after leaving for another trip is dropped
  let late = null; ctx.tripMoneyGas = (tid, amt, cb) => { late = cb; };
  open({ there: gasLeg(G1) });
  W.tpdGasMoney();
  ctx.renderTripDrive(root, mkCtx({ tid: "t2" }));
  late(true);
  ok("an answer that comes after switching trips changes nothing", T.gas().gas === null && !/Gas plan is/.test(root.innerHTML));
  delete ctx.tripMoneyGas;

  // never for a kid; never a write under trips/money
  T.reset(); listens.length = 0; root.innerHTML = "";
  ctx.renderTripDrive(root, mkCtx({ role: "kid", me: "ava" }));
  const K = listens.find(l => l.path === "trips/drive/t1");
  if (K) K.fn({ val: () => ({ there: gasLeg(G1), home: gasLeg(Object.assign({ date: "2027-01-25" }, G2)) }) });
  ok("a kid's road never shows the gas or the button", K && !/money plan|⛽|\$181/.test(root.innerHTML));
  scripts.length = 0; W.tpdGasMoney();
  ok("…and a tap from a kid's page does nothing", scripts.length === 0 && writes.length === 0);
  open({ there: gasLeg(G1) }, { role: "kid", me: "ava" });
  ok("the kid ctx on the grown-ups' element → no button", !/money plan/.test(root.innerHTML));
  ok("trips/money is not on tripdrive.js's door", !T.okPath("trips/money/t1/gas") && !T.okPath("trips/money/t1"));
  ok("no db write anywhere in the gas code", (() => { const a = SRC.indexOf("function gasPlan"), b = SRC.indexOf("// bags", a); return a > 0 && b > a && !/put\(|db\.|\.ref\(/.test(SRC.slice(a, b)); })());
  ok("the file is marked TRIPDRIVE_GAS_START … TRIPDRIVE_GAS_END", SRC.indexOf("// TRIPDRIVE_GAS_START") > 0 && SRC.indexOf("// TRIPDRIVE_GAS_END") > SRC.indexOf("// TRIPDRIVE_GAS_START"));
}

// (runs last: its taps wait for the notebook loader)
async function pagesTests() {
  console.log("\n# 🖨 Road-trip pages");
  openB({ there: leg({ last: 60 }), home: leg({ date: "2027-01-25", last: 90 }) });
  ok("neither tripPagesPrint nor the notebook loader → no button", !/Road-trip pages/.test(root.innerHTML));
  let got = null; ctx.tripPagesPrint = (c, l) => { got = { c, l }; };
  openB({ there: leg({ last: 60 }), home: leg({ date: "2027-01-25", last: 90 }) });
  ok("tripPagesPrint there → the button shows", /🖨 Road-trip pages/.test(root.innerHTML));
  W.tpdTab("home"); W.tpdPages();
  ok("…a tap hands it the ctx and this leg's record with which:'home'", got && got.c.tid === "t1" && got.l.which === "home" && got.l.last === 90 && got.l.date === "2027-01-25" && writes.length === 0);
  delete ctx.tripPagesPrint; got = null;
  let loads = 0; ctx.haLoadNotebooksLib = () => { loads++; ctx.tripPagesPrint = (c, l) => { got = { c, l }; }; return Promise.resolve({}); };
  openB({ there: leg({ last: 60 }) });
  ok("only the notebook loader → the button still shows", /🖨 Road-trip pages/.test(root.innerHTML));
  await W.tpdPages();
  ok("a tap loads the notebooks first, then prints with which:'there'", loads === 1 && got && got.l.which === "there" && !/coming soon|Couldn’t/.test(root.innerHTML));
  delete ctx.tripPagesPrint; got = null;
  ctx.haLoadNotebooksLib = () => Promise.resolve({});
  await W.tpdPages();
  ok("loaded but no tripPagesPrint yet → “Road-trip pages are coming soon”", got === null && /Road-trip pages are coming soon/.test(root.innerHTML));
  ctx.haLoadNotebooksLib = () => Promise.reject(new Error("offline"));
  await W.tpdPages();
  ok("the load fails → “Couldn’t open the pages — try again”", /Couldn’t open the pages — try again/.test(root.innerHTML));
  ctx.tripPagesPrint = () => { throw new Error("x"); };
  W.tpdPages();
  ok("the pages themselves fail → the same plain line", /Couldn’t open the pages — try again/.test(root.innerHTML) && writes.length === 0);
  delete ctx.tripPagesPrint; delete ctx.haLoadNotebooksLib;
}

console.log("\n# the printed leg page gains the car plan");
{
  openB({ there: leg({ stops: { a: stop("Maple Rest Stop", "bathroom", 120, 20) }, order: ["a"], last: 60,
    blocks: { b1: { after: "start", parts: { p1: part(1, 60, { all: { k: "listen", t: "songs" } }), p2: part(2, null, { ava: { k: "screen", t: "a show" } }) } } } }) });
  const P = T.printHtml("there");
  ok("a plain timetable: time, stretch, who, what", /🚗 The car plan/.test(P) && /7:00 AM/.test(P) && /8:00 AM/.test(P) && /<b>Everyone:<\/b> 🎧 songs/.test(P) && /<b>Ava:<\/b> 📺 a show/.test(P));
  openB({ there: leg({ last: 60 }) });
  ok("no plan → no car-plan table", !/The car plan/.test(T.printHtml("there")));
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
  ok("the file is also marked TRIPDRIVE_B_START … TRIPDRIVE_B_END", SRC.indexOf("// TRIPDRIVE_B_START") > 0 && SRC.indexOf("// TRIPDRIVE_B_END") > SRC.indexOf("// TRIPDRIVE_B_START"));
}

pagesTests().catch(e => { fail++; console.log("  FAIL- pages tests threw: " + e); }).then(() => {
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
});

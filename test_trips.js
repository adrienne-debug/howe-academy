/*
 * Node tests for 🧳 Trips — slice 1, the shell (her ask 2026-11-30; DESIGN_trip_planner_2026-11-30.md §3.1–3.3, §3.5, §3.14, §4):
 * trips.js + its wiring in index.html (Mom's Day ▸ 🗓 Schedule ▸ 🧳 Trips, Dad's Day ▸ 🧳 Trips).
 *   · nothing loads without Mom (or Dad on his own link); Mom → listeners on trips/list, trips/dates, trips/card only, once
 *   · put(): ONE multi-path update, refused unless EVERY path is under trips/list|dates|card|book|wrap/<id>; ?dryrun=1 writes nothing
 *   · a trip's dates are READ from its break (calendarData.vacations) — the break, the calendar and seasons/ are never written
 *   · the countdown ("N sleeps to go" / "Day N of M") across a year end
 *   · ctx handed to the parts: exactly {tid, trip, days:{start,end,home,n}, people:[{id,name,kind,band?}], role, me, redraw}
 *   · a part file that is missing / fails to load → "Coming soon", fetched once; a part that throws doesn't break the page
 *   · 📌 Dates not to miss: add, tick, delete, sorted with days left, paste several (no dates baked into the code)
 *   · 🗓 Plan: the day strip (kinds + the calendar's event titles), three big days in a row, the tie to a 🧳 Trip season
 *   · 📇 Card: only changed fields, Mom and Dad
 *   · index.html: one small TRIPS block that evaluates, adds no db.ref, never reads trips/; pill, routes, area switch
 * Made-up roster (Ava / Ben / Cora / Dot) and made-up breaks — no family's names, places or dates.
 *
 *   run:  node test_trips.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } }; }
const nodes = {}; const root = el("content"); const made = [];
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { const e = el(t); e.tag = t; made.push(e); return e; }, head: { appendChild() {} } };
const writes = [], listens = [], onces = [];
let dryRun = false, mom = true, kiosk = false, TODAY = "2026-11-30";
const db = { ref(p) { const P = p === undefined ? "" : p; return {
  set(v) { writes.push({ op: "set", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  update(v) { writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  remove() { writes.push({ op: "remove", path: P }); }, push(v) { writes.push({ op: "push", path: P, val: v }); },
  on(ev, fn) { listens.push(P); }, once(ev, fn) { onces.push(P); } }; } };
const LS = {};
const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => TODAY, _dryRun: () => dryRun, momHere: () => mom, _kioskD: () => kiosk, gwShowToast() {},
  haAdult: (id, fb) => fb, HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } }, tab: "moms-plan", mpSubView: "trips", location: { hostname: "localhost" } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb',schoolAge:true,grade:'7'},{id:'ben',name:'Ben',color:'#16a34a',schoolAge:true,grade:'4'},"
  + "{id:'cora',name:'Cora',color:'#db2777',schoolAge:true,grade:'1'},{id:'dot',name:'Dot',color:'#f59e0b',schoolAge:false}];"
  + "var calendarData={events:{},holidays:{},vacations:{}};", ctx);
const SRC = fs.readFileSync(path.join(__dirname, "trips.js"), "utf8");
vm.runInContext(SRC, ctx, { filename: "trips.js" });
const T = ctx._tpTest, W = ctx;
const cal = () => vm.runInContext("calendarData", ctx);
const BREAK = () => ({ name: "Winter trip", start: "2027-01-16", end: "2027-01-25", pause: "school", createdAt: "x" });
const reset = (d, vac) => { writes.length = 0; T.reset(); T.setData(d || {}); T.setSeasons(null); cal().vacations = vac === undefined ? { wt: BREAK() } : vac; cal().events = {}; T.setRoot(root, "<nav/>", "mom"); mom = true; kiosk = false; dryRun = false; TODAY = "2026-11-30"; };
const last = () => writes[writes.length - 1];
const paths = w => Object.keys(w.val);
const calWrites = () => writes.filter(w => /^calendar|^seasons|^seasonSecret/.test(w.path) || (w.val && typeof w.val === "object" && Object.keys(w.val).some(p => /^(calendar|seasons|seasonSecret)\b/.test(p))));
const TRIP = () => ({ name: "Winter trip", emoji: "🎢", place: "A park town", vac: "wt", who: { ava: true, ben: true, cora: true, dot: true, mom: true, dad: true }, by: "car" });

console.log("\n# who can open it: Mom, or Dad on his own link — nothing loads for anyone else");
{
  mom = false; kiosk = false; const r = el("x"); ctx.renderTrips(r, "<nav/>");
  ok("no Mom, no Dad link → 'Mom and Dad only', no listener at all", /Mom and Dad only/.test(r.innerHTML) && listens.length === 0, listens);
  mom = true; ctx.renderTrips(r, "<nav/>");
  ok("Mom → listeners on trips/list, trips/dates, trips/card — and only there", listens.length === 3 && listens.slice().sort().join() === "trips/card,trips/dates,trips/list", listens);
  ctx.renderTrips(r, "<nav/>");
  ok("re-opening never adds another listener", listens.length === 3);
  ok("Mom's role is 'mom'", T.role() === "mom");
  mom = false; kiosk = true; ctx.renderTrips(r, "<nav/>", "dad");
  ok("Dad's own link opens it with role 'dad' (and no new listener)", T.role() === "dad" && listens.length === 3 && !/Mom and Dad only/.test(r.innerHTML));
  mom = true; ctx.renderTrips(r, "<nav/>", "dad");
  ok("Mom opening the Dad's Day door sees Dad's role", T.role() === "dad");
  ok("nothing written by opening it", writes.length === 0);
}

console.log("\n# put(): one multi-path update, only under trips/list|dates|card|book|wrap/<id>");
{
  reset();
  const refuse = up => { const n = writes.length; const r = T.put(up); return r === false && writes.length === n; };
  ok("calendar/vacations/<id> is refused", refuse({ "calendar/vacations/wt/start": "2027-01-17" }));
  ok("calendar/holidays/<id> is refused", refuse({ "calendar/holidays/x": null }));
  ok("seasons/list/<id> is refused", refuse({ "seasons/list/s1/name": "x" }));
  ok("another part's node (trips/pack, trips/money) is refused", refuse({ "trips/pack/t1/ava/x": { t: "hat" } }) && refuse({ "trips/money/t1/cats/c": {} }));
  ok("a whole node (trips/list, trips) is refused", refuse({ "trips/list": {} }) && refuse({ trips: null }) && refuse({ "trips/dates": null }));
  ok("one bad path refuses the whole update", refuse({ "trips/list/t1/name": "x", "week1/tasks/a": 1 }));
  ok("settings/ and week paths are refused", refuse({ "settings/codeVersion": 1 }) && refuse({ "config/x": 1 }));
  ok("an empty update writes nothing", refuse({}));
  T.put({ "trips/list/t1/name": "A", "trips/dates/t1/d1": { t: "x", on: "2027-01-05" }, "trips/card/t1/stay": "Inn", "trips/book/t1/2027-01-16/ava": "fun", "trips/wrap/t1/note": "ok" });
  ok("all five nodes in ONE update at the root", writes.length === 1 && last().op === "update" && last().path === "" && paths(last()).length === 5);
  dryRun = true; writes.length = 0;
  ok("?dryrun=1: put() writes nothing to the database", T.put({ "trips/list/t2/name": "B" }) === true && writes.length === 0);
  W.tpNew(); W.tpF("name", "Dry trip"); W.tpSave();
  ok("?dryrun=1: making a trip in the page writes nothing either", writes.length === 0 && !!T.data().list["dry-trip"]);
  dryRun = false;
}

console.log("\n# a new trip — its dates come from the break, which is never written");
{
  reset();
  T.draw();
  ok("no trips → the list says so, with ＋ New trip", /No trips yet/.test(root.innerHTML) && /tpNew\(\)/.test(root.innerHTML));
  W.tpNew();
  ok("the form lists the calendar's breaks to pick from", /Winter trip · Jan 16 – Jan 25/.test(root.innerHTML));
  ok("no break picked yet → it says so and points to Month ▸ + Add Vacation", /No break picked yet/.test(root.innerHTML) && /Month ▸ \+ Add Vacation/.test(root.innerHTML));
  ok("everyone is going by default (four kids, Mom, Dad)", Object.keys(T.form().f.who).sort().join() === "ava,ben,cora,dad,dot,mom");
  W.tpSave();
  ok("a trip needs a name", writes.length === 0 && /name first/.test(root.innerHTML));
  W.tpF("name", "Winter trip"); W.tpF("vac", "wt"); W.tpF("place", "A park town"); W.tpDoes("parks"); W.tpF("wash", true); W.tpF("low", "41"); W.tpSave();
  ok("Save = ONE update of ONE record: trips/list/winter-trip", writes.length === 1 && paths(last()).join() === "trips/list/winter-trip", writes.map(paths));
  const r = last().val["trips/list/winter-trip"];
  ok("the record: name, emoji, place, vac, who, by, wash, does, low — and no dates of its own", r.name === "Winter trip" && r.emoji === "🧳" && r.place === "A park town" && r.vac === "wt" && r.by === "car" && r.wash === true && r.does.parks === true && r.low === 41 && !("start" in r) && !("end" in r) && Object.keys(r.who).length === 6, r);
  ok("it opens on the new trip", T.tid() === "winter-trip" && /Winter trip/.test(root.innerHTML));
  ok("its dates are the break's: Sat Jan 16 – Mon Jan 25, 10 days", /Sat Jan 16 – Mon Jan 25 · 10 days/.test(root.innerHTML));
  ok("47 sleeps to go on Nov 30", /47 sleeps to go/.test(root.innerHTML));
  cal().vacations.wt.start = "2027-01-15"; T.draw();
  ok("move the break on the calendar → the trip moves with it", /Fri Jan 15 – Mon Jan 25 · 11 days/.test(root.innerHTML) && /46 sleeps to go/.test(root.innerHTML));
  W.tpNew(); W.tpF("name", "Winter trip"); W.tpSave();
  ok("a second trip with the same name gets its own id", paths(last()).join() === "trips/list/winter-trip-2");
  ok("nothing was ever written to calendar/, seasons/ or seasonSecret/", calWrites().length === 0);
}

console.log("\n# a trip with no break");
{
  reset({ list: { t1: Object.assign(TRIP(), { vac: undefined }) } }, {});
  delete T.data().list.t1.vac; W.tpOpen("t1");
  ok("no break on the calendar → 'No dates yet' and where to add one", /No dates yet/.test(root.innerHTML) && /Month ▸ \+ Add Vacation/.test(root.innerHTML));
  W.tpEdit();
  ok("the form says the calendar has no breaks yet", /There are no breaks on your calendar yet/.test(root.innerHTML));
  W.tpCancel();
  reset({ list: { t1: Object.assign(TRIP(), { vac: "gone" }) } });
  W.tpOpen("t1");
  ok("a break that was deleted → it says the break isn't on the calendar any more", /isn't on the calendar any more/.test(root.innerHTML));
  W.tpTabSet("pack");
  ok("a part tab with no dates asks for the break first, and loads nothing", /Pick this trip's break first/.test(root.innerHTML) && made.filter(m => m.tag === "script").length === 0);
}

console.log("\n# the countdown, across a year end");
{
  const d = { start: "2027-01-02", end: "2027-01-05", home: "2027-01-05", n: 4 };
  ok("Dec 30 → 3 sleeps to go", T.countdown(d, "2026-12-30").text === "3 sleeps to go");
  ok("Jan 1 → 1 sleep to go", T.countdown(d, "2027-01-01").text === "1 sleep to go");
  ok("Jan 2 → Day 1 of 4", T.countdown(d, "2027-01-02").text === "Day 1 of 4");
  ok("Jan 5 → Day 4 of 4", T.countdown(d, "2027-01-05").text === "Day 4 of 4");
  ok("Jan 6 → Home again", T.countdown(d, "2027-01-06").k === "after" && T.countdown(d, "2027-01-06").text === "Home again");
  ok("no dates → no countdown", T.countdown({ start: null }, "2027-01-01").k === "none");
  reset({ list: { t1: TRIP() } }, { nye: { name: "New Year", start: "2026-12-30", end: "2027-01-02" } });
  T.data().list.t1.vac = "nye";
  const dd = T.daysOf(T.data().list.t1);
  ok("a break over New Year: Dec 30 – Jan 2 is 4 days, home = its last day", dd.start === "2026-12-30" && dd.end === "2027-01-02" && dd.n === 4 && dd.home === "2027-01-02", dd);
  TODAY = "2026-12-31"; W.tpOpen("t1");
  ok("… on Dec 31 it is Day 2 of 4", /Day 2 of 4/.test(root.innerHTML));
  cal().vacations.nye.home = "2027-01-03";
  ok("a break's own home day (later slice) is passed through", T.daysOf(T.data().list.t1).home === "2027-01-03");
}

console.log("\n# ctx — exactly what every part gets (design §4)");
{
  reset({ list: { t1: Object.assign(TRIP(), { who: { cora: true, ava: true, dad: true, mom: true, dot: true } }) } });
  const c = T.ctxFor("t1");
  ok("keys: tid, trip, days, people, role, me, redraw", Object.keys(c).sort().join() === "days,me,people,redraw,role,tid,trip", Object.keys(c));
  ok("days: start, end, home, n", Object.keys(c.days).sort().join() === "end,home,n,start" && c.days.start === "2027-01-16" && c.days.end === "2027-01-25" && c.days.home === "2027-01-25" && c.days.n === 10);
  ok("people = the trip's who: kids in roster order, then Mom, Dad (Ben isn't going)", c.people.map(p => p.id).join() === "ava,cora,dot,mom,dad", c.people.map(p => p.id));
  ok("every person is {id, name, kind[, band]}", c.people.every(p => ["id", "name", "kind"].every(k => k in p) && Object.keys(p).every(k => ["id", "name", "kind", "band"].indexOf(k) >= 0)));
  ok("kinds: kid / mom / dad", c.people.map(p => p.kind).join() === "kid,kid,kid,mom,dad");
  ok("bands: 7th → upper · 1st → early · not school-age → little; adults have none", c.people[0].band === "upper" && c.people[1].band === "early" && c.people[2].band === "little" && !("band" in c.people[3]) && !("band" in c.people[4]), c.people);
  ok("4th grade → middle; K → little; no grade, school-age → middle", T.bandOf({ grade: "4" }) === "middle" && T.bandOf({ grade: "K" }) === "little" && T.bandOf({ grade: "PreK" }) === "little" && T.bandOf({ schoolAge: true }) === "middle" && T.bandOf({ grade: "6th" }) === "upper");
  ok("adults are named by haAdult (Mom / Dad here)", c.people[3].name === "Mom" && c.people[4].name === "Dad");
  ok("role and me: 'mom'", c.role === "mom" && c.me === "mom");
  c.trip.name = "changed"; c.trip.who.ben = true;
  ok("trip is a copy — a part can't change the shell's record", T.data().list.t1.name === "Winter trip" && !T.data().list.t1.who.ben);
  T.setRoot(root, "<nav/>", "dad");
  ok("on Dad's door: role and me are 'dad'", T.ctxFor("t1").role === "dad" && T.ctxFor("t1").me === "dad");
  ok("no unknown trip → null", T.ctxFor("nope") === null);
}

console.log("\n# the parts: lazy, and 'Coming soon' when their file isn't there");
{
  reset({ list: { t1: TRIP() } }); made.length = 0;
  W.tpOpen("t1"); W.tpTabSet("pack");
  const scripts = () => made.filter(m => m.tag === "script");
  ok("🎒 Packing → 'Opening…' and trippack.js is fetched once", /Opening…/.test(root.innerHTML) && scripts().length === 1 && scripts()[0].src === "trippack.js");
  T.draw();
  ok("drawing again while it loads fetches nothing more", scripts().length === 1);
  scripts()[0].onerror();
  ok("the file isn't there → 'Coming soon', and the page still works", /Coming soon/.test(root.innerHTML) && /📌 Dates not to miss/.test(root.innerHTML) && /tpTabSet\('plan'\)/.test(root.innerHTML));
  W.tpTabSet("plan"); W.tpTabSet("pack");
  ok("going back to the tab → still 'Coming soon', no second fetch", /Coming soon/.test(root.innerHTML) && scripts().length === 1);
  W.tpTabSet("jobs");
  ok("🧹 Before we go → tripjobs.js", scripts().length === 2 && scripts()[1].src === "tripjobs.js");
  scripts()[1].onload();
  ok("a file that loads but doesn't set renderTripJobs → 'Coming soon'", /Coming soon/.test(root.innerHTML) && T.part()["tripjobs.js"] === "fail");
  W.tpTabSet("drive");
  ok("🚗 Drive → tripdrive.js", scripts()[2].src === "tripdrive.js");
  let got = null, gotEl = null;
  ctx.renderTripMoney = (e, c) => { got = c; gotEl = e; e.innerHTML = "money page"; };
  W.tpTabSet("money");
  ok("💰 Money already there → renderTripMoney(el, ctx) is called, nothing fetched", !!got && gotEl === document.getElementById("tp-part") && scripts().length === 3 && /id="tp-part"/.test(root.innerHTML));
  ok("… with the trip's ctx", got.tid === "t1" && got.days.n === 10 && got.people.length === 6 && typeof got.redraw === "function");
  ctx.renderTripMoney = () => { throw new Error("boom"); };
  T.draw();
  ok("a part that throws → a plain message, the shell still draws", /couldn't open just now/.test(document.getElementById("tp-part").innerHTML) && /Winter trip/.test(root.innerHTML));
  delete ctx.renderTripMoney;
  ok("the parts map is exactly the four files of design §4 (+ each part's leave call)", JSON.stringify(T.PARTS) === JSON.stringify({ pack: { file: "trippack.js", fn: "renderTripPack", leave: "tripPackLeave" }, jobs: { file: "tripjobs.js", fn: "renderTripJobs", leave: "tripJobsLeave" }, drive: { file: "tripdrive.js", fn: "renderTripDrive", leave: "tripDriveLeave" }, money: { file: "tripmoney.js", fn: "renderTripMoney", leave: "tpmStop" } }));
  { const left = []; ctx.renderTripMoney = e => { e.innerHTML = "m"; }; ctx.tpmStop = () => left.push("money"); ctx.tripPackLeave = () => left.push("pack");
    W.tpTabSet("money"); W.tpTabSet("money"); W.tpTabSet("plan");
    ok("leaving the 💰 tab calls the part's own tpmStop() once (staying on it doesn't)", left.join() === "money");
    W.tpTabSet("money"); W.tpBack();
    ok("← All trips from a part tab calls its leave too", left.join() === "money,money");
    W.tpOpen("t1");
    ok("re-opening the trip lands back on 💰 and calls no leave", left.join() === "money,money" && T.tab() === "money");
    W.tpTabSet("jobs"); W.tpTabSet("plan");
    ok("💰 → 🧹 leaves Money; 🧹 → 🗓 with no tripJobsLeave yet is simply skipped", left.join() === "money,money,money");
    delete ctx.renderTripMoney; delete ctx.tpmStop; delete ctx.tripPackLeave; }
  ok("the six tabs, in order", ["🗓 Plan", "🎒 Packing", "🧹 Before we go", "🚗 Drive", "💰 Money", "📇 Card"].every((l, i, a) => root.innerHTML.indexOf(l) > 0 && (i === 0 || root.innerHTML.indexOf(a[i - 1]) < root.innerHTML.indexOf(l))));
  ok("opening tabs wrote nothing", writes.length === 0);
}

console.log("\n# 📌 Dates not to miss");
{
  reset({ list: { t1: TRIP() } });
  W.tpOpen("t1");
  ok("none yet → a plain hint, the add row, and 📋 Paste several", /anything with a last day/.test(root.innerHTML) && /id="tp-d-t"/.test(root.innerHTML) && /Paste several/.test(root.innerHTML));
  W.tpDateF("t", "Order the tickets"); W.tpDateAdd();
  ok("no date → not saved", writes.length === 0);
  W.tpDateF("on", "2027-01-05"); W.tpDateAdd();
  const p = paths(last())[0];
  ok("add = ONE record trips/dates/t1/<id> = {t, on}", writes.length === 1 && /^trips\/dates\/t1\/d[a-z0-9]+$/.test(p) && JSON.stringify(last().val[p]) === JSON.stringify({ t: "Order the tickets", on: "2027-01-05" }), last().val);
  const id = p.split("/").pop();
  T.put({ "trips/dates/t1/z1": { t: "Mail hold", on: "2027-01-12" }, "trips/dates/t1/z0": { t: "Book dinner", on: "2026-11-20" } }); T.draw();
  const h = root.innerHTML;
  ok("sorted by date, with days left", h.indexOf("Book dinner") < h.indexOf("Order the tickets") && h.indexOf("Order the tickets") < h.indexOf("Mail hold") && /Jan 5 · 36 days left/.test(h) && /Jan 12 · 43 days left/.test(h));
  ok("a date already gone and not done is marked late (10 days ago)", /tp-ln late[\s\S]*?Book dinner[\s\S]*?10 days ago/.test(h));
  writes.length = 0; W.tpDateTick(id);
  ok("tick = ONE field: …/done = true", writes.length === 1 && JSON.stringify(last().val) === JSON.stringify({ ["trips/dates/t1/" + id + "/done"]: true }));
  W.tpDateTick(id);
  ok("un-tick = …/done removed", JSON.stringify(last().val) === JSON.stringify({ ["trips/dates/t1/" + id + "/done"]: null }));
  W.tpDateDel(id);
  ok("✕ = the one record removed", JSON.stringify(last().val) === JSON.stringify({ ["trips/dates/t1/" + id]: null }) && !/Order the tickets/.test(root.innerHTML));
  // paste several
  writes.length = 0; W.tpPasteOpen();
  ok("📋 Paste several opens a box with the format", /id="tp-paste"/.test(root.innerHTML) && /Jan 5 — Book dinner/.test(root.innerHTML));
  W.tpPasteF("Jan 5 — Order the tickets\nJan 9: Book the rides\n\nsomething with no date\n1/13 - Buy the photos\nNov 17 — Dinner bookings open");
  W.tpPasteAdd();
  ok("ONE update with the four lines it could read", writes.length === 1 && paths(last()).length === 4 && paths(last()).every(x => /^trips\/dates\/t1\/d[a-z0-9]+$/.test(x)));
  const got = Object.values(last().val).map(v => v.on + " " + v.t).sort();
  ok("the year is the one nearest the trip (Jan → 2027, Nov → 2026)", JSON.stringify(got) === JSON.stringify(["2026-11-17 Dinner bookings open", "2027-01-05 Order the tickets", "2027-01-09 Book the rides", "2027-01-13 Buy the photos"]), got);
  ok("the line it couldn't read stays in the box, with a plain note", /something with no date/.test(document.getElementById("tp-paste").innerHTML || root.innerHTML) && /Couldn&#39;t read this line/.test(root.innerHTML) && /Added 4/.test(root.innerHTML));
  ok("readLine: date last works too; ISO and 1/5/2027", JSON.stringify(T.readLine("Mail hold — Jan 12", "2027-01-16")) === JSON.stringify({ on: "2027-01-12", t: "Mail hold" }) && T.readLine("2027-01-05 — x", "2026-11-30").on === "2027-01-05" && T.readLine("1/5/2027 - y", "2026-11-30").on === "2027-01-05");
  ok("readDate: no Feb 30, no month 13", T.readDate("Feb 30", "2027-01-16") === null && T.readDate("13/1", "2027-01-16") === null && T.readDate("September 3", "2027-01-16") === "2026-09-03" && T.readDate("Sept 3rd", "2027-01-16") === "2026-09-03" && T.readDate("Jan 5, 2028", "2027-01-16") === "2028-01-05");
  ok("trips.js holds no dates of its own (no 20xx-xx-xx in the code)", !/\b20\d\d-\d\d-\d\d\b/.test(SRC.replace(/^\s*\/\/.*$/gm, "")));
}

console.log("\n# 🗓 Plan — the day strip, big days, the ideas list");
{
  reset({ list: { t1: TRIP() } });
  cal().events = { e1: { title: "Park day one", date: "2027-01-18", time: "9:00 AM", emoji: "🎢" }, e2: { title: "Pool", date: "2027-01-19" }, e3: { title: "Not the trip", date: "2027-02-01" } };
  W.tpOpen("t1");
  const h = root.innerHTML;
  ok("one cell per trip day (10)", (h.match(/class="tp-day/g) || []).length === 10);
  ok("the calendar's event titles sit under their day", /Jan 18<\/span><span class="tp-dk">·<\/span><span class="tp-ev">🎢 Park day one/.test(h) && /Jan 19<\/span><span class="tp-dk">·<\/span><span class="tp-ev">Pool/.test(h) && !/Not the trip/.test(h));
  W.tpDay("2027-01-16");
  ok("tap a day → the four kinds to pick from", /Sat Jan 16 is a…/.test(root.innerHTML) && ["🚗 Drive day", "🎢 Big day", "🏊 Easy day", "🏠 Home"].every(l => root.innerHTML.indexOf(l) > 0));
  W.tpDayKind("2027-01-16", "drive");
  ok("pick = ONE field trips/list/t1/days/<iso>", JSON.stringify(last().val) === JSON.stringify({ "trips/list/t1/days/2027-01-16": "drive" }));
  W.tpDayKind("2027-01-16", "");
  ok("✕ Not set removes it", JSON.stringify(last().val) === JSON.stringify({ "trips/list/t1/days/2027-01-16": null }));
  const n = writes.length;
  W.tpDayKind("2027-02-01", "big"); W.tpDayKind("2027-01-17", "party");
  ok("a day outside the trip, or a kind that isn't one, is refused", writes.length === n);
  W.tpDayKind("2027-01-18", "big"); W.tpDayKind("2027-01-19", "big");
  ok("two big days in a row → no note", !/Three big days in a row/.test(root.innerHTML));
  W.tpDayKind("2027-01-20", "big");
  ok("three big days in a row → a gentle note with the days", /Three big days in a row, Mon Jan 18 – Wed Jan 20/.test(root.innerHTML) && T.bigRuns(T.data().list.t1).length === 1);
  // the ideas list
  ok("the Plan tab reads seasons/list ONCE (no listener) to find the trip lists", onces.indexOf("seasons/list") >= 0 && listens.indexOf("seasons/list") < 0);
  T.setSeasons({}); T.draw();
  ok("no 🧳 Trip season → a line to make one in 🎉 Seasons & Events, and a button there", /No 🧳 Trip list yet/.test(root.innerHTML) && /tpGoSeason\(''\)/.test(root.innerHTML));
  T.setSeasons({ s1: { name: "Christmas", emoji: "🎄", kind: "holiday" }, s2: { name: "Winter trip ideas", emoji: "🧳", kind: "trip" } }); T.draw();
  ok("only seasons of kind 'trip' are offered", /Winter trip ideas/.test(root.innerHTML) && !/Christmas/.test(root.innerHTML));
  writes.length = 0; W.tpTie("s1");
  ok("a season that isn't offered can't be tied", writes.length === 0);
  W.tpTie("s2");
  ok("tie = ONE field trips/list/t1/sid", writes.length === 1 && JSON.stringify(last().val) === JSON.stringify({ "trips/list/t1/sid": "s2" }));
  ok("tied → its name and 'Open ideas ›'", /Winter trip ideas<\/span><button class="tp-btn sm" onclick="tpGoSeason\('s2'\)">Open ideas ›/.test(root.innerHTML));
  let went = null; ctx.mpGoto = v => { went = v; }; ctx.snPick = s => { went += ":" + s; };
  W.tpGoSeason("s2");
  ok("Open ideas → Seasons & Events, on that list", went === "seasons:s2" && LS.ha_sn_sid === "s2");
  delete ctx.mpGoto; delete ctx.snPick;
  ok("nothing written under seasons/ or calendar/", calWrites().length === 0);
}

console.log("\n# 📇 Card — Mom and Dad; only the fields that changed");
{
  reset({ list: { t1: TRIP() }, card: { t1: { stay: "The Inn", phones: "555" } } });
  W.tpOpen("t1"); W.tpTabSet("card");
  ok("the card's fields, with what's saved", ["Where we're staying", "Booking numbers", "Phone numbers", "If we get split up, meet at", "Notes"].every(l => root.innerHTML.indexOf(esc(l)) > 0) && /The Inn<\/textarea>/.test(root.innerHTML));
  W.tpCardSave();
  ok("nothing typed → nothing written", writes.length === 0 && /Nothing changed/.test(root.innerHTML));
  W.tpCardF("meet", "  By the big clock "); W.tpCardF("phones", ""); W.tpCardSave();
  ok("ONE update: the new field (trimmed) and the emptied one (removed) — the rest untouched", writes.length === 1 && JSON.stringify(last().val) === JSON.stringify({ "trips/card/t1/phones": null, "trips/card/t1/meet": "By the big clock" }), last().val);
  T.setRoot(root, "<nav/>", "dad"); W.tpCardF("notes", "Bring snacks"); W.tpCardSave();
  ok("Dad can save the card too", JSON.stringify(last().val) === JSON.stringify({ "trips/card/t1/notes": "Bring snacks" }));
}

console.log("\n# ✏️ Edit, 🗑 Delete, and Dad's view");
{
  reset({ list: { t1: Object.assign(TRIP(), { days: { "2027-01-18": "big" }, sid: "s2" }) }, dates: { t1: { d1: { t: "x", on: "2027-01-05" } } }, card: { t1: { stay: "Inn" } } });
  W.tpOpen("t1"); W.tpEdit();
  ok("✏️ Edit opens the form with the trip's values", T.form().id === "t1" && T.form().f.name === "Winter trip" && T.form().f.vac === "wt");
  W.tpSave();
  ok("Save with nothing changed writes nothing", writes.length === 0 && !T.form());
  W.tpEdit(); W.tpF("place", "Somewhere else"); W.tpWho("dad"); W.tpF("closed", true); W.tpSave();
  ok("Save writes only the changed fields, each on its own path", writes.length === 1 && paths(last()).sort().join() === "trips/list/t1/closed,trips/list/t1/place,trips/list/t1/who" && last().val["trips/list/t1/closed"] === true && !last().val["trips/list/t1/who"].dad);
  ok("the day kinds and the season tie are left alone by ✏️ Edit", T.data().list.t1.days["2027-01-18"] === "big" && T.data().list.t1.sid === "s2");
  W.tpEdit(); W.tpWho("ava"); W.tpWho("ben"); W.tpWho("cora"); W.tpWho("dot"); W.tpWho("mom"); const n = writes.length; W.tpSave();
  ok("nobody going → not saved", writes.length === n && /Pick who is going/.test(root.innerHTML));
  W.tpCancel(); W.tpEdit(); W.tpF("low", "cold"); W.tpSave();
  ok("coldest it will be must be a number", writes.length === n && /a number/.test(root.innerHTML));
  W.tpCancel(); W.tpEdit(); W.tpDelAsk();
  ok("🗑 asks first", /Delete this trip, its dates and its card\?/.test(root.innerHTML) && writes.length === n);
  W.tpDelYes();
  ok("yes → ONE update removing the trip's own five records, nothing else", JSON.stringify(Object.keys(last().val).sort()) === JSON.stringify(["trips/book/t1", "trips/card/t1", "trips/dates/t1", "trips/list/t1", "trips/wrap/t1"]) && Object.values(last().val).every(v => v === null));
  ok("back on the list", T.tid() === null && /No trips yet/.test(root.innerHTML));
  reset({ list: { t1: TRIP() } }); T.setRoot(root, "<nav/>", "dad"); T.draw();
  ok("Dad: no ＋ New trip", !/tpNew\(\)/.test(root.innerHTML));
  W.tpNew();
  ok("… and tpNew does nothing for him", T.form() === null);
  W.tpOpen("t1");
  ok("Dad: the trip opens, without ✏️ Edit", /Winter trip/.test(root.innerHTML) && !/tpEdit\(\)/.test(root.innerHTML));
}

console.log("\n# trips.js: no family names, places or routes; no 🔀");
{
  const low = SRC.toLowerCase();
  ok("no Howe names or places in trips.js", !["lincoln", "ellis", "lucy", "julian", "adrienne", "disney", "magicband", "spencer", "savannah", "orlando"].some(w => low.indexOf(w) >= 0));
  ok("no 🔀", SRC.indexOf("\u{1F500}") < 0);
  ok("trips.js never names calendar/ or seasons/ in a write path", !/["'`]calendar\//.test(SRC) && !/["'`]seasons\/(?!list")/.test(SRC.replace(/^\s*\/\/.*$/gm, "")));
}

console.log("\n# index.html wiring");
{
  const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const a = src.indexOf("// TRIPS_START"), b = src.indexOf("// TRIPS_END"), BLOCK = src.slice(a, b);
  ok("one TRIPS block, right after SEASONS", a > 0 && b > a && src.indexOf("// TRIPS_START", a + 1) < 0 && src.indexOf("// SEASONS_END\n// TRIPS_START") > 0);
  ok("the block is small (under 3 KB)", Buffer.byteLength(src.slice(a, b + "// TRIPS_END\n".length)) < 3072, Buffer.byteLength(BLOCK));
  ok("it cites her words, the date and the design", /reused for other vacations/.test(BLOCK) && /2026-11-30/.test(BLOCK) && /DESIGN_trip_planner_2026-11-30\.md/.test(BLOCK));
  ok("the block adds no db.ref and writes nothing", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.on\(/.test(BLOCK.replace(/^\s*\/\/.*$/gm, "")));
  ok("index.html itself never reads trips/", !/db\.ref\(["'`]trips\b/.test(src) && !/["'`]trips\//.test(src));
  ok("no start-up db.ref was added: every db.ref in index.html was there before (count unchanged since the trips wiring)", (src.match(/db\.ref\(/g) || []).length === (src.replace(BLOCK, "").match(/db\.ref\(/g) || []).length);
  ok("routes: 'trips' → renderMPTrips(el), 'dadtrips' → renderMPTrips(el,1), inside renderMomsPlanView after the Mom gate",
    /if\(mpSubView==='trips'\)\{ return renderMPTrips\(el\); \}/.test(src) && /if\(mpSubView==='dadtrips'\)\{ return renderMPTrips\(el,1\); \}/.test(src)
    && src.indexOf("if(mpSubView==='trips')") > src.indexOf("if(!momGateOpen())") && src.indexOf("if(mpSubView==='trips')") > src.indexOf("function renderMomsPlanView"));
  ok("the Mom door (momGateOpen) is unchanged: a shared device without Mom mode or Dad's link meets the door", !/trips/.test(src.slice(src.indexOf("function momGateOpen"), src.indexOf("function momGateHTML"))));
  ok("'trips' and 'dadtrips' are not Today views (SS_OTHER_VIEWS); 'gifts' is still last", (() => { const l = JSON.parse(src.match(/const SS_OTHER_VIEWS=(\[[^\]]*\])/)[1]); return l.indexOf("trips") >= 0 && l.indexOf("dadtrips") >= 0 && l[l.length - 1] === "gifts"; })());
  ok("area switch: AREA_KEYS + AREA_LABEL + AREA_VIEWS (trips, dadtrips needs Dad's Day too)", /const AREA_KEYS=\[[^\]]*"trips"\]/.test(src) && /trips:"Trips"\}/.test(src) && /trips:\["trips"\],dadtrips:\["dad","trips"\]\}/.test(src));
  ok("the pill sits under the Seasons pill on both Schedule rows, guarded", /mpSeasonsPill\(false,'0 12px 8px'\):''\)[^\n]*\n    \+\(\(typeof mpTripsPill==="function"\)\?mpTripsPill\(false,'0 12px 8px'\):''\)/.test(src) && /h\+=mpSeasonsPill\(false\);[^\n]*\n  if\(typeof mpTripsPill==="function"\) h\+=mpTripsPill\(false\);/.test(src));
  ok("Dad's Day: the row comes right after the 🎁 Gifts entry, guarded", /h\+=giftDadEntryHTML\(\); \}catch\(e\)\{\}[^\n]*\n  try\{ if\(typeof tripsDadRow==="function"\) h\+=tripsDadRow\(\); \}catch\(e\)\{\}/.test(src));
  { const ka = src.indexOf("// TRIPKID_START"), kb = src.indexOf("// TRIPKID_END"), KB = ka >= 0 ? src.slice(ka, kb) : "";   // slice 5 has its own block (test_tripkid.js)
    ok("the Kids' Corner tile is not in this block: tripkid.js is named only in its own TRIPKID block", !/renderTripKid|tripkid\.js/.test(BLOCK) && src.split("tripkid.js").length === KB.split("tripkid.js").length); }
  ok("no 🔀 in index.html", src.indexOf("\u{1F500}") < 0);
  // run the block
  const mk = []; let momOn = false, kioskOn = false, areaT = true, got = null;
  const env = { mwBanner: s => "<ban>" + s + "</ban>", mpSubnav: v => "<nav>" + v + "</nav>", mpSeasonsPill: on => "<sn" + (on ? " lit" : "") + ">", momHere: () => momOn, _kioskD: () => kioskOn,
    areaOn: k => k !== "trips" || areaT, tab: "moms-plan", mpSubView: "trips", renderAll() {}, location: { hostname: "x.github.io" },
    document: { createElement: t => { const s = { tag: t }; mk.push(s); return s; }, head: { appendChild() {} } }, window: {} };
  const fnNames = ["mpTripsPill", "tripsDadRow", "renderMPTrips", "tripsLoad"];
  const F = new Function(...Object.keys(env), "let renderTrips=(...a)=>window.renderTrips(...a);\n" + BLOCK.replace(/^\/\/ TRIPS_START[^\n]*\n/, "") + "\nreturn {" + fnNames.join(",") + "};")(...Object.values(env));
  ok("the pill: unlit on the Schedule pages, lit on its own; says 🧳 Trips and opens 'trips'", /background:#fff/.test(F.mpTripsPill(false)) && /background:#2B7A78;color:#fff/.test(F.mpTripsPill(true)) && /\u{1F9F3} Trips/u.test(F.mpTripsPill(false)) && /mpGoto\('trips'\)/.test(F.mpTripsPill(false)));
  areaT = false;
  ok("Trips switched off (areaOn) → no pill, no Dad row", F.mpTripsPill(false) === "" && F.tripsDadRow() === "");
  areaT = true;
  ok("Dad's row: only on his link or with Mom mode", F.tripsDadRow() === "" && (kioskOn = true, /mpGoto\('dadtrips'\)/.test(F.tripsDadRow())) && (kioskOn = false, momOn = true, F.tripsDadRow() !== "") && (momOn = false, true));
  const E = { innerHTML: "" };
  F.renderMPTrips(E);
  ok("nobody → 'Mom and Dad only' and NO script is fetched", /Mom and Dad only/.test(E.innerHTML) && mk.length === 0);
  momOn = true; F.renderMPTrips(E);
  ok("Mom → 'Opening Trips…' under the banner, menu and lit pill; trips.js fetched once (cache-busted on the live site)", /Opening Trips/.test(E.innerHTML) && /<ban>/.test(E.innerHTML) && /<nav>cal<\/nav><sn>/.test(E.innerHTML) && /mp-trips-pill/.test(E.innerHTML) && mk.length === 1 && /^trips\.js\?v=\d+$/.test(mk[0].src));
  F.renderMPTrips(E);
  ok("a second draw while it loads fetches nothing more", mk.length === 1);
  mk[0].onerror();
  ok("it fails to load → a plain message to try again", /Couldn't load Trips/.test(E.innerHTML));
  env.window.renderTrips = (el, top, role) => { got = { top, role }; };
  F.renderMPTrips(E);
  ok("once loaded: renderTrips(el, top, 'mom')", got && got.role === "mom" && /mp-trips-pill/.test(got.top));
  momOn = false; kioskOn = true; F.renderMPTrips(E, 1);
  ok("Dad's door: renderTrips(el, top, 'dad') with a ← Dad's Day header", got.role === "dad" && /mpGoto\('dad'\)/.test(got.top) && /Dad\\u2019s Day|Dad’s Day/.test(got.top));
}

function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/'/g, "&#39;"); }
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

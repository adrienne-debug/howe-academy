/*
 * Node tests for 🏡 GUESTSTAY — a "Visit" plan in 🎉 Seasons & Events with 👪 Guests (another family's mom's picks 2026-12-03; approved
 * by Mom, the app's owner, 2026-12-04 "do all 5"): each household or person with adults / kids, arriving and leaving (day + optional
 * time) and staying overnight · every arrival and leaving is ONE ordinary calendar event through the planner's own apply() door (the
 * row keeps only the event ids) · a reset list kept once and reused, put on Mom's own list on each leaving day through the planner's
 * own to-do copy · jobs handed to a kid (the existing seasonJobs path, with its ⭐) or to a guest by name (the visit + the calendar
 * day only; never stars) · nothing changes for plans without guests.
 *
 * HOUSE RULE: the control is THIS tree's seasons.js with the feature taken out — the GUESTSTAY_START…GUESTSTAY_END block removed and
 * each tagged line put back from a literal before/after pair, each found exactly once. The test never reads another branch.
 *
 *   run:  node test_guest_stay.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "seasons.js"), "utf8");
const KSRC = fs.readFileSync(path.join(__dirname, "seasonkid.js"), "utf8");
const TODAY = "2026-12-20";

// ── the control: this tree, feature out ─────────────────────────────────────
const PAIRS = [   // [as it is in the feature, as it was before]
  ['if(snView==="cost"&&!isOut(s))snView="ideas";   // OUTING: an outing\'s 💵 Cost\n  if(isVisit(s))V.push(["guests","👪 Guests",gsTab(s)]);else if(snView==="guests")snView="ideas";   // GUESTSTAY: a visit\'s 👪 Guests\n',
   'if(snView==="cost"&&!isOut(s))snView="ideas";   // OUTING: an outing\'s 💵 Cost\n'],
  ['snView==="sup"?supViewHTML(s):snView==="guests"?gsViewHTML(s)/* GUESTSTAY */:snView==="food"?', 'snView==="sup"?supViewHTML(s):snView==="food"?'],
  ['snEdit.type==="season"?seasonSheet():gsSheetOf(snEdit.type)?gsSheet()/* GUESTSTAY */:snEdit.type==="menu"?', 'snEdit.type==="season"?seasonSheet():snEdit.type==="menu"?'],
  ['?v:"ideas";if(v==="guests")snView=v;/* GUESTSTAY */snAsk=null;draw();}', '?v:"ideas";snAsk=null;draw();}'],
  ['s.textContent=SN_CSS+OUT_CSS;/* OUTING */s.textContent+=GS_CSS;/* GUESTSTAY */', 's.textContent=SN_CSS+OUT_CSS;/* OUTING */'],
  ['up["seasons/extra/"+snEdit.id]=null;if(gsDelUp(snEdit.id,up)===false)return;/* GUESTSTAY */apply(up);', 'up["seasons/extra/"+snEdit.id]=null;apply(up);'],
];
const count = (s, x) => s.split(x).length - 1;
const A0 = SRC.indexOf("// GUESTSTAY_START"), A1 = SRC.indexOf("// GUESTSTAY_END");
const BLOCK = A0 >= 0 && A1 > A0 ? SRC.slice(A0, A1 + "// GUESTSTAY_END\n".length) : "";
let CONTROL = BLOCK ? SRC.replace(BLOCK, "") : SRC;
PAIRS.forEach(([now, was]) => { CONTROL = CONTROL.split(now).join(was); });

console.log("\n# the control really lacks the feature");
{
  ok("the block is there exactly once", count(SRC, "// GUESTSTAY_START") === 1 && count(SRC, "// GUESTSTAY_END") === 1 && BLOCK.length > 1000);
  PAIRS.forEach(([now], i) => ok("tagged line " + (i + 1) + " is in the feature exactly once", count(SRC, now) === 1));
  ok("every tagged line is marked GUESTSTAY", PAIRS.every(([now]) => /GUESTSTAY/.test(now)));
  ok("outside the block, GUESTSTAY appears only on the tagged lines", count(SRC.replace(BLOCK, ""), "GUESTSTAY") === PAIRS.length);
  ok("the control has no GUESTSTAY, no visit kind, no snGs handler, no guests view", !/GUESTSTAY|"visit"|snGs|gsViewHTML|isVisit|_snGuest|GS_CSS|gsDelUp/.test(CONTROL));
  let okSyntax = true; try { new vm.Script(CONTROL); new vm.Script(SRC); } catch (e) { okSyntax = false; }
  ok("both the feature and the control parse", okSyntax);
}

// ── a Mom's device ───────────────────────────────────────────────────────────
function world(src) {
  const el = id => ({ id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} });
  const nodes = {}, root = el("root");
  const o = { writes: [], timers: [], toasts: [], dry: false, mom: true, LS: {}, root, listens: [], css: "", bank: [], unbank: [], relay: [] };
  const document = { getElementById(id) { return id === "sn-style" ? null : (nodes[id] || (nodes[id] = el(id))); }, createElement(t) { return el(t); }, head: { appendChild(e) { if (e && e.textContent) o.css = e.textContent; } } };
  const db = { ref(p) { const P = p === undefined ? "" : p; return {
    update(v) { o.writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); }, set(v) { o.writes.push({ op: "set", path: P, val: v }); }, remove() { o.writes.push({ op: "remove", path: P }); },
    on(ev, fn) { o.listens.push(P); }, once(ev, fn) { o.listens.push("once:" + P); } }; } };
  let bid = 0;
  const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => TODAY, _dryRun: () => o.dry, momHere: () => o.mom, _kioskD: () => false,
    gwShowToast: m => o.toasts.push(m), HA_LS: { getItem: k => (k in o.LS ? o.LS[k] : null), setItem: (k, v) => { o.LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "seasons", momSchedView: false, renderMomsPlan() {}, mpGoto() {}, skJobsN: () => 0,
    bankDirect: (k, n, lbl, held) => { o.bank.push([k, n, lbl, !!held]); return "b" + (++bid); }, bankDirectRemove: (k, b) => { o.unbank.push([k, b]); }, choreVerifyOn: () => false,
    evHoldRelay: (id, was, now) => { o.relay.push(id); return false; },
    grData: { items: {} }, momdayData: {}, setTimeout: fn => { o.timers.push(fn); return o.timers.length; } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}}; var daddayData={};", ctx);
  vm.runInContext(src, ctx);
  o.W = ctx; o.T = ctx._snTest; o.G = ctx._snGsTest; o.cal = () => vm.runInContext("calendarData", ctx); o.md = () => vm.runInContext("momdayData", ctx);
  o.runT = () => { let i = 0; while (o.timers.length && i++ < 50) o.timers.shift()(); };
  o.set = (d, ev, md) => { o.runT(); const c = x => JSON.parse(JSON.stringify(x || {})); o.T.setData(c(d), {}); o.T.reset(); o.T.setJobs({}); o.cal().events = c(ev);
    vm.runInContext("momdayData=" + JSON.stringify(md || {}) + ";", ctx); o.T.setRoot(root, ""); o.T.ddFresh(true); o.writes.length = 0; o.toasts.length = 0; o.bank.length = 0; o.unbank.length = 0; o.relay.length = 0; };
  o.open = (sid, view) => { o.W.snPick(sid); if (view) o.W.snViewSet(view); return root.innerHTML; };
  o.paths = () => o.writes.reduce((a, w) => a.concat(w.val && typeof w.val === "object" && w.op === "update" ? Object.keys(w.val) : [w.op + ":" + w.path]), []);
  o.up = () => o.writes.reduce((a, w) => Object.assign(a, w.val), {});
  o.html = () => root.innerHTML;
  o.clear = () => { o.writes.length = 0; o.toasts.length = 0; o.relay.length = 0; };
  return o;
}
const VB = "seasons/extra/vis/visit/", VT = "seasons/extra/vis/todo/", RB = "seasons/extra/_guests/reset/";
const XMAS = () => ({ name: "Christmas 2026", emoji: "🎄", kind: "holiday", start: "2026-11-20", end: "2026-12-31", ts: 1 });
const VIS = () => ({ name: "Christmas visit", emoji: "🏡", kind: "visit", start: "2026-12-24", end: "2027-01-02", ts: 2 });
const DATA = extra => ({ list: { xmas: XMAS(), vis: VIS() }, ideas: {}, extra: extra || undefined });
const F = world(SRC), C = world(CONTROL);
function addGuest(o, f) {   // the taps: ＋ Add a household or person → type → Add
  o.W.snGsRow(""); Object.keys(f).forEach(k => o.W.snSet(k, f[k])); o.clear(); o.W.snGsSave();
  const up = o.up(), k = Object.keys(up).find(p => p.indexOf(VB + "who/") === 0 && up[p] && up[p].ev);
  return k ? k.slice((VB + "who/").length) : null;
}
const noTs = v => JSON.parse(JSON.stringify(v, (k, x) => (k === "ts" ? undefined : x)));

console.log("\n# 1. a new kind of plan, made and opened like any other");
{
  const o = F; o.set({}, {});
  o.T.setRoot(o.root, ""); o.T.draw();
  ok("the start page offers 🏡 Visit — guests beside the other kinds", /snNewSeason\('visit'\)">🏡<span>Visit — guests<\/span>/.test(o.html()));
  o.W.snNewSeason("visit"); o.W.snSet("name", "Christmas visit"); o.W.snSet("start", "2026-12-24"); o.W.snSet("end", "2027-01-02"); o.W.snSave();
  const p = o.paths(), rec = o.up()["seasons/list/christmas-visit"];
  ok("Save writes ONE seasons/list record with kind visit (nothing else)", p.length === 1 && rec && rec.kind === "visit" && rec.emoji === "🏡" && rec.start === "2026-12-24", p);
  o.set(DATA(), {});
  const h = o.open("vis");
  ok("a visit keeps everything a plan has: 💡 Ideas, 🧺 Supplies, 🍿 Food, ✅ To-dos — plus 👪 Guests", ["ideas", "sup", "food", "todo"].every(v => h.indexOf("snViewSet('" + v + "')") >= 0) && /snViewSet\('guests'\)">👪 Guests/.test(h));
  ok("a holiday plan has no 👪 Guests tab", !/snViewSet\('guests'\)/.test(o.open("xmas")));
  o.W.snViewSet("guests"); o.open("xmas");
  ok("asking for 👪 Guests on a plan that is not a visit shows its ideas", o.T.view() === "ideas" && !/Reset after they leave/.test(o.html()));
  const g = o.open("vis", "guests");
  ok("the Guests view: 👪 Guests, 🧹 Reset after they leave, 🙋 Jobs to hand out — empty, with the add buttons", /👪 Guests<\/div>/.test(g) && /No guests yet\./.test(g) && /🧹 Reset after they leave/.test(g) && /No reset list yet\. Make it once and every visit uses it\./.test(g) && /🙋 Jobs to hand out/.test(g) && /snGsRow\(''\)/.test(g) && /snGsJob\(''\)/.test(g));
  ok("opening the view writes nothing", (o.runT(), o.writes.length === 0), o.paths());
}

console.log("\n# 2. a guest row: targeted leaves, and its arriving / leaving events through the planner's own door");
{
  const o = F; o.set(DATA(), {}); o.open("vis", "guests");
  o.W.snGsRow("");
  const sh = o.html();
  ok("the pop-up: name, adults, kids, arriving day + time, leaving day + time, staying overnight, reset, note — plain words, no name supplied", /Name/.test(sh) && /Adults/.test(sh) && /Kids/.test(sh) && /Arriving time \(optional\)/.test(sh) && /Leaving time \(optional\)/.test(sh) && /🛏 Staying overnight/.test(sh) && /🧹 Put the reset list on my list the day they leave/.test(sh) && /placeholder="Who’s coming"/.test(sh));
  ok("a new guest starts on the plan's first and last day", o.T.edit().form.aD === "2026-12-24" && o.T.edit().form.lD === "2027-01-02" && o.T.edit().form.reset === true && o.T.edit().form.stay === false);
  o.W.snCancel();
  const gid = addGuest(o, { name: "  Family Nine  ", ad: "2", kd: "1", aD: "2026-12-24", aT: "3:00 PM", lD: "2026-12-25", stay: true });
  const P = o.paths(), U = o.up(), row = U[VB + "who/" + gid];
  ok("ONE update: the row + two calendar events, nothing else (no reset list yet)", o.writes.length === 1 && P.length === 3 && P.filter(p => p.indexOf("calendar/events/") === 0).length === 2, P);
  ok("the row is {name, ad, kd, stay, reset, ev:{a,l}, ts} — the same row as the outing's, and NO date or time on it", row && row.name === "Family Nine" && row.ad === 2 && row.kd === 1 && row.stay === true && row.reset === true && !!row.ev.a && !!row.ev.l && !("aD" in row) && !("date" in row) && JSON.stringify(row).indexOf("2026-12") < 0, row);
  const ea = U["calendar/events/" + row.ev.a], el = U["calendar/events/" + row.ev.l];
  ok("arriving = the calendar's own record: {title, date, time, who:family, emoji, addedBy:mom}", JSON.stringify(ea) === JSON.stringify({ title: "Family Nine arrive (staying over)", date: "2026-12-24", time: "3:00 PM", who: "family", emoji: "🚗", addedBy: "mom" }), ea);
  ok("leaving the same, with no time", JSON.stringify(el) === JSON.stringify({ title: "Family Nine leave", date: "2026-12-25", time: "", who: "family", emoji: "👋", addedBy: "mom" }), el);
  ok("never mins or hold: an arrival never moves school", !("mins" in ea) && !("hold" in ea) && !("hold" in el));
  ok("both events went to the calendar's one re-plan door (evHoldRelay), like any 📅 Schedule event", o.relay.length === 2 && o.relay.indexOf(row.ev.a) >= 0 && o.relay.indexOf(row.ev.l) >= 0, o.relay);
  ok("its event ids look like the planner's own (ev_<day>_…)", /^ev_20261224_/.test(row.ev.a) && /^ev_20261225_/.test(row.ev.l));
  const v = o.html();
  ok("the row reads: 2 adults · 1 kid · arrive Thu Dec 24 · 3:00 PM → leave Fri Dec 25 · 🛏 staying over · 🧹 reset after", v.indexOf("Family Nine<small>2 adults · 1 kid · arrive Thu Dec 24 · 3:00 PM → leave Fri Dec 25 · 🛏 staying over · 🧹 reset after</small>") >= 0);
  ok("the tab counts people: 3 people", /👪 Guests<small>3 people<\/small>/.test(v));
  // edit: only what changed
  o.W.snGsRow(gid); o.W.snSet("lD", "2026-12-26"); o.W.snSet("lT", "10:00 AM"); o.W.snSet("kd", "2"); o.clear(); o.W.snGsSave();
  ok("changing the leaving day, its time and the kids → exactly the leaves that changed", JSON.stringify(o.paths().sort()) === JSON.stringify([VB + "who/" + gid + "/kd", "calendar/events/" + row.ev.l + "/date", "calendar/events/" + row.ev.l + "/time"].sort()), o.paths());
  ok("…the same event moved (no new one) and it went through the door", o.cal().events[row.ev.l].date === "2026-12-26" && o.relay.join() === row.ev.l);
  o.W.snGsRow(gid); o.W.snSet("name", "Family Ten"); o.W.snSet("stay", false); o.clear(); o.W.snGsSave();
  ok("renaming / not staying over → the name leaf + each event's title leaf", JSON.stringify(o.paths().sort()) === JSON.stringify([VB + "who/" + gid + "/name", VB + "who/" + gid + "/stay", "calendar/events/" + row.ev.a + "/title", "calendar/events/" + row.ev.l + "/title"].sort()) && o.up()[VB + "who/" + gid + "/stay"] === null && o.cal().events[row.ev.a].title === "Family Ten arrive", o.paths());
  // the calendar is the one truth
  o.cal().events[row.ev.a].date = "2026-12-23"; o.cal().events[row.ev.a].time = "noon";
  ok("move the arrival in the calendar → the guest follows (nothing stored to go stale)", o.G.gsRows("vis")[0].a.d === "2026-12-23" && /arrive Wed Dec 23 · noon/.test(o.open("vis", "guests")));
  delete o.cal().events[row.ev.l];
  ok("its leaving event deleted in the calendar → the row says so plainly", o.G.gsRows("vis")[0].l === null && o.open("vis", "guests").indexOf("arrive Wed Dec 23 · noon · days only") >= 0);
  o.W.snGsRow(gid); o.T.edit().form.lD = "2026-12-27"; o.clear(); o.W.snGsSave();
  const nl = o.up()[VB + "who/" + gid + "/ev/l"];
  ok("…saving the guest makes a NEW leaving event and keeps its id (ev/l leaf)", !!nl && nl !== row.ev.l && o.cal().events[nl].date === "2026-12-27" && o.cal().events[nl].title === "Family Ten leave");
  // checks
  o.W.snGsRow(""); o.W.snSet("name", " "); o.clear(); o.W.snGsSave();
  ok("no name → says so, writes nothing", o.writes.length === 0 && /Type a name first\./.test(o.html()));
  o.W.snSet("name", "X"); o.W.snSet("aD", "2026-12-28"); o.W.snSet("lD", "2026-12-27"); o.W.snGsSave();
  ok("leaving before arriving → says so, writes nothing", o.writes.length === 0 && /They leave before they arrive/.test(o.html()));
  o.W.snSet("lD", ""); o.W.snSet("ad", "2.5"); o.W.snGsSave();
  ok("adults must be a whole number", o.writes.length === 0 && /whole numbers/.test(o.html()));
  o.W.snSet("ad", "1"); o.W.snSet("aD", ""); o.W.snGsSave();
  ok("no arriving day → says so", o.writes.length === 0 && /Pick the day they arrive\./.test(o.html()));
  o.W.snSet("aD", "2026-12-28"); o.W.snGsSave();
  const x = o.up(), xr = Object.keys(x).find(p => /\/who\/[^\/]+$/.test(p) && x[p] && x[p].name === "X");
  ok("no leaving day → ONE event, the arrival; no leave event at all (hub review 2026-12-04)", !!xr && JSON.stringify(Object.keys(x[xr].ev)) === JSON.stringify(["a"]) && Object.keys(x).filter(p => p.indexOf("calendar/events/") === 0).length === 1 && o.cal().events[x[xr].ev.a].date === "2026-12-28", Object.keys(x));
  const xid = xr.slice((VB + "who/").length);
  ok("…the row reads just its arrival, and they count as leaving that day", /X<small>1 adult · arrive Mon Dec 28 · days only/.test(o.open("vis", "guests")) && o.W._snGuest.heads("vis", "2026-12-28").n === 1 && o.W._snGuest.heads("vis", "2026-12-29").n === 0);
  o.W.snGsRow(xid); o.W.snSet("lD", "2026-12-30"); o.clear(); o.W.snGsSave();
  const xl = o.up()[VB + "who/" + xid + "/ev/l"];
  ok("giving them a leaving day later → a leave event appears then (ev/l leaf + the event)", !!xl && o.cal().events[xl].date === "2026-12-30" && o.cal().events[xl].title === "X leave" && o.paths().length === 2, o.paths());
  o.W.snGsRow(xid); o.W.snSet("lD", ""); o.clear(); o.W.snGsSave();
  ok("clearing the leaving day again → that leave event goes, and the row's ev/l leaf with it", JSON.stringify(o.paths().sort()) === JSON.stringify(["calendar/events/" + xl, VB + "who/" + xid + "/ev/l"].sort()) && o.up()["calendar/events/" + xl] === null && !o.cal().events[xl], o.paths());
  ok("…and the arrival stays", !!o.cal().events[x[xr].ev.a]);
  // remove
  o.W.snGsRow(gid); o.clear(); o.W.snGsDel();
  ok("Remove asks once first", o.writes.length === 0 && /Tap again to remove/.test(o.html()));
  o.W.snGsDel();
  ok("…then the row and both its events go, in ONE update", o.writes.length === 1 && JSON.stringify(o.paths().sort()) === JSON.stringify([VB + "who/" + gid, "calendar/events/" + row.ev.a, "calendar/events/" + nl].sort()) && Object.values(o.up()).every(v => v === null), o.paths());
  ok("…and the removed events went through the door too", o.relay.length === 2);
}

console.log("\n# 2b. the calendar not loaded yet — no doubles, nothing left behind (hub review 2026-12-04)");
{
  const o = F; o.set(DATA(), {}); o.open("vis", "guests");
  const g = addGuest(o, { name: "Family Nine", ad: "2", aD: "2026-12-24", lD: "2026-12-26" });
  o.W.snGsJob(""); o.W.snSet("t", "Bring ice"); o.W.snSet("d", "2026-12-25"); o.W.snGsTo("g:" + g); o.W.snGsJobSave();
  const row = o.G.gsRows("vis")[0], j = o.G.gsJobs("vis")[0], EV0 = JSON.parse(JSON.stringify(o.cal().events));
  o.cal().events = undefined;   // the app started from its cached copy: holidays etc., but no events until the live calendar comes in
  ok("before the calendar loads, her guest's days can't be seen yet", o.G.gsRows("vis")[0].a === null);
  o.W.snGsRow(g); o.W.snSet("kd", "3"); o.clear(); o.W.snGsSave();
  ok("editing a guest then → NOTHING is written (no new arrive/leave events = no doubles), and she is told why", o.writes.length === 0 && /calendar is still loading/.test(o.toasts.join()) && !!o.T.edit() && o.T.edit().type === "gsw");
  o.W.snCancel(); o.W.snGsRow(g); o.W.snGsDel(); o.clear(); o.W.snGsDel();
  ok("removing a guest then → nothing written (their events are not left behind); the row is still there", o.writes.length === 0 && o.G.gsRows("vis").length === 1);
  o.W.snCancel(); o.W.snGsRow(""); o.W.snSet("name", "Family Two"); o.W.snSet("aD", "2026-12-25"); o.clear(); o.W.snGsSave();
  ok("adding a guest then → waits too (this page never starts a calendar of its own before the real one is in)", o.writes.length === 0 && o.cal().events === undefined);
  o.W.snCancel(); o.W.snGsJob(j.id); o.W.snSet("d", "2026-12-26"); o.clear(); o.W.snGsJobSave();
  ok("changing a guest's job then → nothing written", o.writes.length === 0);
  o.W.snCancel(); o.W.snGsJob(j.id); o.W.snGsJobDel(); o.clear(); o.W.snGsJobDel();
  ok("deleting a guest's job then → nothing written", o.writes.length === 0 && o.G.gsJobs("vis").length === 1);
  o.W.snCancel(); o.W.snGsJob(""); o.W.snSet("t", "Set the table"); o.W.snSet("d", "2026-12-24"); o.W.snGsTo("ava"); o.clear(); o.W.snGsJobSave();
  ok("a kid's job writes no calendar, so it saves as usual", o.paths().length === 1 && o.paths()[0].indexOf(VT) === 0);
  o.W.snEditSeason(); o.W.snDelSeason(); o.clear(); o.W.snDelSeason();
  ok("deleting the whole visit then → nothing deleted (its events would be left behind), and she is told why", o.writes.length === 0 && !!o.T.season("vis") && /calendar is still loading/.test(o.toasts.join()));
  o.W.snCancel(); o.clear(); o.G.gsSyncAll();
  ok("the tidy-up waits too", o.writes.length === 0);
  o.cal().events = EV0;   // the live calendar comes in
  o.W.snGsRow(g); o.W.snSet("kd", "3"); o.clear(); o.W.snGsSave();
  ok("once it is in, the same edit writes only the changed leaf — the same two events, no new ones", JSON.stringify(o.paths()) === JSON.stringify([VB + "who/" + g + "/kd"]) && Object.keys(o.cal().events).length === Object.keys(EV0).length, o.paths());
  o.W.snGsRow(g); o.W.snGsDel(); o.clear(); o.W.snGsDel();
  ok("…and removing takes both its events and the job's event", o.up()["calendar/events/" + row.ev.a] === null && o.up()["calendar/events/" + row.ev.l] === null && o.up()["calendar/events/" + j.ev] === null);
  ok("a plan that is not a visit deletes as before while the calendar loads", (() => { o.set({ list: { xmas: XMAS() }, ideas: {} }, {}); o.cal().events = undefined; o.open("xmas"); o.W.snEditSeason(); o.W.snDelSeason(); o.clear(); o.W.snDelSeason(); const p = o.paths(); o.cal().events = {}; return JSON.stringify(p) === JSON.stringify(["seasons/list/xmas"]); })());
}

console.log("\n# 3. the reset list: kept once, reused, and on Mom's own list each leaving day");
const RESET = "Strip the beds\nRun the towels\nVacuum the guest room";
{
  const o = F; o.set(DATA(), {}); o.open("vis", "guests");
  const g1 = addGuest(o, { name: "Family One", ad: "2", aD: "2026-12-24", lD: "2026-12-26", stay: true });
  ok("a guest with 🧹 on but no reset list yet: nothing more is written", o.paths().length === 3);
  o.W.snGsReset();
  ok("✏️ Make the reset list: one thing per line, examples only as a placeholder", /One thing per line\. Make it once; every visit uses it\./.test(o.html()) && /placeholder="Strip the beds&#10;/.test(o.html()) && o.T.edit().form.txt === "");
  o.W.snSet("txt", RESET + "\n\n strip the BEDS \n"); o.clear(); o.W.snGsResetSave();
  const U = o.up(), P = o.paths(), R = Object.keys(U).filter(p => p.indexOf(RB) === 0);
  ok("Save: ONE update — 3 reset lines (blank and repeated lines dropped) at seasons/extra/_guests/reset/<id> {t, ts}", o.writes.length === 1 && R.length === 3 && R.map(p => U[p].t).join("|") === "Strip the beds|Run the towels|Vacuum the guest room" && R.every(p => Object.keys(U[p]).sort().join() === "t,ts"), R.map(p => U[p]));
  const I = o.G.gsResetItems(), tid = it => "tg20261226_" + it.id;
  ok("…and the leaving day (Sat Dec 26) gets the 3 as ordinary whole-plan to-dos, due that day", I.every(it => { const r = U[VT + tid(it)]; return r && r.t === it.t && r.who === "mom" && r.due === "2026-12-26" && r.gsDay === "2026-12-26" && r.gsItem === it.id && r.list === "2026-12-26"; }));
  ok("…each with ONE copy on Mom's own list for that day — the planner's own copy shape", I.every(it => { const c = U["momday/2026-12-26/todos/sn" + tid(it)]; return c && c.text === it.t + " (🏡 Christmas visit)" && c.done === false && c.src === "season" && c.sn === "vis/-/" + tid(it) && c.ts > 0; }));
  ok("nothing else: 3 + 3 + 3 paths", P.length === 9, P);
  const md = o.md();
  ok("Mom's day list holds them on that day (the running list shows a later day's to-dos when it comes)", Object.keys(md["2026-12-26"].todos).length === 3 && !md[TODAY]);
  ok("the planner sees each copy (so 🔴 NOW does not list them twice)", o.T.lines("vis", "todo").every(L => o.T.line("vis", "", "todo", L.id) && o.T.tdDue(L) === "2026-12-26") && o.T.nowItems().length === 0);
  const v = o.open("vis", "guests");
  ok("the Guests view: the list, then the day with who leaves, each line a normal to-do row", /Your reset list: Strip the beds · Run the towels · Vacuum the guest room/.test(v) && /Sat Dec 26 — after Family One leave/.test(v) && count(v, "snTodoTick('vis','','tg20261226_") === 3 && count(v, "✓ on your list") === 3);
  ok("…in the list's own order", v.indexOf("Strip the beds<small>") < v.indexOf("Run the towels<small>") && v.indexOf("Run the towels<small>") < v.indexOf("Vacuum the guest room<small>"));
  ok("the ✅ To-dos tab shows them too, as ordinary to-dos", count(o.open("vis", "todo"), "tg20261226_") >= 3);
  o.clear(); o.runT();
  ok("drawing and the tidy-up after it write nothing more", o.writes.length === 0, o.paths());
  // reuse: another guest leaving the same day → once; another day → its own; reset off → nothing
  o.open("vis", "guests");
  addGuest(o, { name: "Family Two", ad: "1", aD: "2026-12-25", lD: "2026-12-26" });
  ok("a second guest leaving the SAME day → no second copy (row + 2 events only)", o.paths().length === 3, o.paths());
  addGuest(o, { name: "Family Three", ad: "4", kd: "2", aD: "2026-12-26", lD: "2027-01-02" });
  const U3 = o.up();
  ok("a guest leaving Sat Jan 2 → the SAME reset list on that day, with no retyping (3 to-dos + 3 copies, same update)", o.writes.length === 1 && I.every(it => U3[VT + "tg20270102_" + it.id] && U3["momday/2027-01-02/todos/sntg20270102_" + it.id]), o.paths());
  addGuest(o, { name: "Family Four", ad: "1", aD: "2026-12-27", lD: "2026-12-29", reset: false });
  ok("a guest with 🧹 off → nothing on their leaving day", o.paths().length === 3 && !o.paths().some(p => /tg20261229|momday/.test(p)) && !o.up()[o.paths().find(p => /\/who\//.test(p))].reset);
  // a second visit uses the same list
  const d2 = o.T.data(); d2.list.vis2 = { name: "Spring visit", emoji: "🌷", kind: "visit", start: "2027-03-01", end: "2027-03-03", ts: 9 };
  o.W.snPick("vis2"); o.W.snViewSet("guests");
  ok("another visit shows the same reset list, ready", /Your reset list: Strip the beds · Run the towels · Vacuum the guest room/.test(o.html()));
  o.W.snGsRow(""); ["name:Family Five", "ad:2", "aD:2027-03-01", "lD:2027-03-03"].forEach(s => { const i = s.indexOf(":"); o.W.snSet(s.slice(0, i), s.slice(i + 1)); }); o.clear(); o.W.snGsSave();
  ok("…and its leaving day gets it too, on that plan", I.every(it => o.up()["seasons/extra/vis2/todo/tg20270303_" + it.id]));
  // tick, then move: a ticked line stays; the rest move with the day
  o.W.snPick("vis"); o.W.snViewSet("guests");
  const s0 = tid(I[0]), s1 = tid(I[1]);
  o.clear(); o.W.snTodoTick("vis", "", s0);
  ok("ticking a reset line ticks Mom's copy in the same update (the planner's own tick)", o.up()[VT + s0 + "/done"] === TODAY && o.up()["momday/2026-12-26/todos/sn" + s0 + "/done"] === true);
  o.W.snGsRow(g1); o.W.snSet("lD", "2026-12-27"); o.clear(); o.W.snGsSave();
  const U4 = o.up();
  ok("Family One now leaves Sun Dec 27, but Family Two still leaves Dec 26 → Dec 26 keeps its list; Dec 27 gets one", !(VT + s1 in U4) && I.every(it => U4[VT + "tg20261227_" + it.id]), o.paths());
  o.W.snGsRow(o.G.gsRows("vis").find(r => r.name === "Family Two").id); o.W.snSet("reset", false); o.clear(); o.W.snGsSave();
  const U5 = o.up();
  ok("Family Two's 🧹 off → Dec 26's unticked lines AND their copies come off; the ticked one stays", U5[VT + s1] === null && U5["momday/2026-12-26/todos/sn" + s1] === null && !(VT + s0 in U5) && !(("momday/2026-12-26/todos/sn" + s0) in U5), o.paths());
  // the list changes: a removed line leaves days to come; a new one joins them
  o.W.snGsReset(); o.W.snSet("txt", "Strip the beds\nVacuum the guest room\nTake out the trash"); o.clear(); o.W.snGsResetSave();
  const U6 = o.up(), I2 = o.G.gsResetItems(), trash = I2.find(x => x.t === "Take out the trash");
  ok("editing the list keeps the lines that stayed (same ids), drops one, adds one", I2.length === 3 && U6[RB + I[1].id] === null && !!trash && I2.some(x => x.id === I[0].id));
  ok("…the dropped line comes off every day still to come (and its copies); the new one is added to each", U6[VT + "tg20261227_" + I[1].id] === null && U6["momday/2027-01-02/todos/sntg20270102_" + I[1].id] === null && !!U6[VT + "tg20261227_" + trash.id] && !!U6[VT + "tg20270102_" + trash.id] && !!U6["seasons/extra/vis2/todo/tg20270303_" + trash.id], o.paths());
  ok("…the ticked line from Dec 26 is history: untouched", !Object.keys(U6).some(p => p.indexOf(s0) >= 0));
  const EVSAVE = JSON.parse(JSON.stringify(o.cal().events));
  // a guest's leaving event missing from the calendar: the tidy-up never takes a day's lines off on a guess
  const f3 = o.G.gsRows("vis").find(r => r.name === "Family Three"), keepEv = o.cal().events[f3.ev.l];
  delete o.cal().events[f3.ev.l]; o.clear(); o.open("vis", "guests"); o.runT();
  ok("its leaving event gone from the calendar → the Guests view's tidy-up leaves Jan 2's reset lines alone", !o.paths().some(p => /20270102/.test(p)), o.paths());
  o.cal().events[f3.ev.l] = keepEv;
  o.cal().events = {}; o.cal().events = undefined; o.clear(); o.G.gsSyncAll();
  ok("the calendar not loaded at all → the tidy-up does nothing", o.writes.length === 0);
  o.cal().events = {}; Object.keys(EVSAVE).forEach(k => { o.cal().events[k] = EVSAVE[k]; });
  // a day that went by is never touched
  o.W.snGsRow(g1); o.T.edit().form.aD = "2026-12-10"; o.T.edit().form.lD = "2026-12-12"; o.clear(); o.W.snGsSave();
  ok("a guest whose leaving day is already past gets no reset list (nothing is added for a day gone by)", !o.paths().some(p => /tg20261212/.test(p)));
}

console.log("\n# 4. handing a reset line to a kid — the existing to-do pop-up and the existing seasonJobs path");
{
  const o = F; o.set(DATA(), {}); o.open("vis", "guests");
  o.W.snGsReset(); o.W.snSet("txt", RESET); o.W.snGsResetSave();
  const g = addGuest(o, { name: "Family One", ad: "2", aD: "2026-12-24", lD: "2026-12-26" });
  const it = o.G.gsResetItems()[2], tid = "tg20261226_" + it.id;
  o.W.snLine("todo", "", tid);
  ok("tapping a reset line opens the planner's own to-do pop-up, with Who and ⭐", o.T.edit().type === "line" && o.T.edit().id === tid && /snLineWho\('ava'\)/.test(o.html()));
  o.W.snLineWho("ava"); o.W.snSet("stars", "3"); o.clear(); o.W.snSave();
  ok("…which saves who + stars as leaves (the existing saveLine)", JSON.stringify(o.paths().sort()) === JSON.stringify([VT + tid + "/stars", VT + tid + "/who"]));
  o.open("vis", "guests"); o.clear(); o.runT();
  const U = o.up();
  ok("the Guests view's tidy-up takes its copy off Mom's list (it's Ava's now)", U["momday/2026-12-26/todos/sn" + tid] === null && U[VT + tid + "/list"] === null, o.paths());
  ok("…and the existing seasonJobs sync sends it to Ava's jobs with its 3 ⭐, in the same pass", U["seasonJobs/ava/" + tid] && U["seasonJobs/ava/" + tid].stars === 3 && U["seasonJobs/ava/" + tid].due === "2026-12-26" && U[VT + tid + "/jobFor"] === "ava", o.paths());
  ok("nothing was paid by sending it", o.bank.length === 0);
  o.W.snGsRow(g); o.W.snSet("lD", "2026-12-27"); o.clear(); o.W.snGsSave();
  const U2 = o.up(), nt = "tg20261227_" + it.id;
  ok("moving the leaving day carries the hand-off: the new day's line is Ava's with 3 ⭐, and no copy on Mom's list", U2[VT + nt] && U2[VT + nt].who === "ava" && U2[VT + nt].stars === 3 && !U2[VT + nt].list && !(("momday/2026-12-27/todos/sn" + nt) in U2) && U2[VT + tid] === null, o.paths());
  o.clear(); o.runT(); o.open("vis", "guests"); o.runT();
  ok("…then the sync takes the old job off Ava's list and puts the new one on", o.up()["seasonJobs/ava/" + tid] === null && !!o.up()["seasonJobs/ava/" + nt], o.paths());
}

console.log("\n# 5. jobs to hand out — a kid's pays once through the existing path; a guest's never pays");
{
  const o = F; o.set(DATA(), {}); o.open("vis", "guests");
  const g = addGuest(o, { name: "Family Nine", ad: "2", aD: "2026-12-20", lD: "2026-12-27" });
  o.W.snGsJob("");
  const sh = o.html();
  ok("＋ Add a job: what, which day, and who — her kids and the guests she typed", /A job to hand out/.test(sh) && /snGsTo\('ava'\)/.test(sh) && /snGsTo\('ben'\)/.test(sh) && /snGsTo\('g:[^']+'\)">Family Nine/.test(sh) && o.T.edit().form.d === "2026-12-24");
  o.W.snSet("t", "Set the table"); o.W.snSet("d", TODAY); o.W.snGsTo("ava");
  ok("a kid picked → the ⭐ box and the words about Kids' Corner", /⭐ for doing it \(optional\)/.test(o.html()) && /Ava sees it in Kids’ Corner/.test(o.html()));
  o.W.snSet("stars", "2"); o.clear(); o.W.snGsJobSave();
  const P = o.paths(), tk = P[0].slice(VT.length), rec = o.up()[P[0]];
  ok("Save writes ONE ordinary whole-plan to-do {t, who, due, gsJob, stars} — never seasonJobs by itself", P.length === 1 && P[0].indexOf(VT) === 0 && JSON.stringify(rec) === JSON.stringify({ t: "Set the table", who: "ava", due: TODAY, gsJob: true, stars: 2 }), P);
  o.clear(); o.runT();
  const J = o.up()["seasonJobs/ava/" + tk];
  ok("the existing seasonJobs sync sends it to Ava's jobs, ⭐ 2, from today", J && J.t === "Set the table" && J.stars === 2 && J.show === TODAY && J.sn === "vis/-/" + tk, o.paths());
  ok("the visit shows it with the planner's own kid chip", /snTodoTick\('vis','','/.test(o.open("vis", "guests")) && /In Ava’s jobs/.test(o.html()));
  o.clear(); o.W.snTodoTick("vis", "", tk);
  ok("ticked (here, or by Ava on her page) → paid ONCE through bankDirect, the bank entry kept on the job", o.bank.length === 1 && o.bank[0][0] === "ava" && o.bank[0][1] === 2 && o.up()["seasonJobs/ava/" + tk + "/bid"] === "b1", o.bank);
  o.runT(); o.open("vis", "guests"); o.runT(); o.open("vis", "todo"); o.runT();
  ok("…and never again: the syncs and redraws after it pay nothing more", o.bank.length === 1);
  // a guest's job
  o.W.snGsJob(""); o.W.snSet("t", "Bring the ice"); o.W.snSet("d", "2026-12-26"); o.W.snGsTo("g:" + g);
  ok("a guest picked → no ⭐ box; it says guests get no stars and nothing to log in to", !/⭐ for doing it/.test(o.html()) && /No stars, nothing to log in to\./.test(o.html()));
  o.clear(); o.W.snGsJobSave();
  const U = o.up(), jk = Object.keys(U).find(p => p.indexOf(VB + "job/") === 0), jr = U[jk];
  ok("Save: the job on the visit {t, d, g, ev, ts} + ONE calendar event that day, in ONE update", o.writes.length === 1 && Object.keys(U).length === 2 && jr.t === "Bring the ice" && jr.d === "2026-12-26" && jr.g === g && !!jr.ev && JSON.stringify(U["calendar/events/" + jr.ev]) === JSON.stringify({ title: "Bring the ice — Family Nine", date: "2026-12-26", time: "", who: "family", emoji: "🙋", addedBy: "mom" }), U);
  ok("a guest's job never touches seasonJobs, the to-dos or the bank", !Object.keys(U).some(p => /seasonJobs|\/todo\//.test(p)) && o.bank.length === 1);
  const jid = jk.slice((VB + "job/").length);
  o.clear(); o.W.snGsJobTick(jid);
  ok("ticking it writes ONE leaf (done) and pays nothing", JSON.stringify(o.paths()) === JSON.stringify([VB + "job/" + jid + "/done"]) && o.bank.length === 1);
  o.runT(); o.open("vis", "guests"); o.runT();
  ok("…the syncs never send a guest's job anywhere", !o.paths().some(p => /seasonJobs\/[^\/]+\/j/.test(p)) && !Object.keys(o.W._snTest.jobs()).some(k => Object.keys(o.W._snTest.jobs()[k] || {}).some(id => id === jid)));
  ok("the Guests view lists it with her guest's name and day", /Bring the ice<small>Family Nine · Sat Dec 26 · guest<\/small>/.test(o.html()));
  o.W.snGsJobTick(jid);
  o.W.snGsJob(jid);
  ok("editing a guest's job offers guests only (no kids, no ⭐)", !/snGsTo\('ava'\)/.test(o.html()) && /snGsTo\('g:/.test(o.html()));
  o.W.snSet("d", "2026-12-27"); o.clear(); o.W.snGsJobSave();
  ok("…moving its day → the d leaf + its event's date leaf", JSON.stringify(o.paths().sort()) === JSON.stringify([VB + "job/" + jid + "/d", "calendar/events/" + jr.ev + "/date"].sort()), o.paths());
  o.W.snGsRow(g); o.W.snSet("name", "Family Eight"); o.clear(); o.W.snGsSave();
  ok("renaming the guest → their job's calendar title follows", o.up()["calendar/events/" + jr.ev + "/title"] === "Bring the ice — Family Eight");
  o.W.snGsJob(jid); o.W.snGsTo("ava");
  ok("a guest's job can't be turned into a kid's (no stars by the back door)", o.T.edit().form.to === "g:" + g);
  o.W.snCancel();
  o.W.snGsRow(g); o.W.snGsDel(); o.clear(); o.W.snGsDel();
  ok("removing the guest takes their unticked job and its event with them", o.up()[VB + "job/" + jid] === null && o.up()["calendar/events/" + jr.ev] === null);
  o.W.snGsJob(""); o.W.snSet("t", "x"); o.clear(); o.W.snGsJobSave();
  ok("a job with nobody picked → says so, writes nothing", o.writes.length === 0 && /Pick who does it\./.test(o.html()));
}

console.log("\n# 6. head count — from the visit's guest list, for any page that feeds the crowd");
{
  const o = F; o.set(DATA(), {}); o.open("vis", "guests");
  addGuest(o, { name: "Family One", ad: "2", aD: "2026-12-24", lD: "2026-12-25", stay: true });
  addGuest(o, { name: "Family Two", ad: "4", kd: "2", aD: "2026-12-26", lD: "2027-01-02" });
  addGuest(o, { name: "Family Three", ad: "2", kd: "3", aD: "2027-01-01", lD: "2027-01-01" });
  const H = o.W._snGuest.heads;
  ok("_snGuest.heads(plan, day): Dec 24 → 2 adults", H("vis", "2026-12-24").ad === 2 && H("vis", "2026-12-24").n === 2);
  ok("Dec 26 → 4 adults + 2 kids; Jan 1 → 6 adults + 5 kids; Jan 3 → nobody", H("vis", "2026-12-26").n === 6 && H("vis", "2027-01-01").ad === 6 && H("vis", "2027-01-01").kd === 5 && H("vis", "2027-01-03").n === 0);
  ok("each row says whether they sleep over (for breakfast counts)", H("vis", "2026-12-25").rows[0].stay === true && H("vis", "2027-01-01").rows.every(r => r.stay === false));
  const TOT = o.W._snGuest.total;   // snGuestHeads inside the closure — the name the crowd menu looks for
  ok("snGuestHeads(plan, day) = the family (2 kids + Mom + Dad) + the guests that day: Dec 26 → 10, Jan 3 → 4", TOT("vis", "2026-12-26") === 10 && TOT("vis", "2027-01-03") === 4);
  ok("…null for a plan that is not a visit, or a bad day", TOT("xmas", "2026-12-26") === null && TOT("vis", "soon") === null);
  ok("…and defined at the top of the planner's closure, by that name", /\nfunction snGuestHeads\(sid,iso\)\{/.test(BLOCK));
  ok("_snGuest.visits() lists visit plans only", o.W._snGuest.visits().map(s => s.id).join() === "vis");
  ok("the Guests view says the busiest day", /Most here at once: 11 people · Fri Jan 1/.test(o.open("vis", "guests")));
}

console.log("\n# 7. every write: targeted, through apply(), Mom only, nothing in a dry run");
{
  const o = F;
  const taps = gid => { o.W.snGsReset(); o.W.snSet("txt", RESET); o.W.snGsResetSave();
    o.W.snGsRow(""); o.W.snSet("name", "Family Nine"); o.W.snSet("aD", "2026-12-24"); o.W.snSet("lD", "2026-12-26"); o.W.snGsSave();
    const id = gid || (o.G.gsRows("vis")[0] || {}).id || "none";
    o.W.snGsRow(id); o.W.snSet("lD", "2026-12-27"); o.W.snGsSave();
    o.W.snGsJob(""); o.W.snSet("t", "Fold napkins"); o.W.snGsTo("ben"); o.W.snSet("stars", "1"); o.W.snGsJobSave();
    o.W.snGsJob(""); o.W.snSet("t", "Bring a dish"); o.W.snGsTo("g:" + id); o.W.snGsJobSave();
    const j = o.G.gsJobs("vis")[0]; if (j) o.W.snGsJobTick(j.id);
    o.W.snGsRow(id); o.W.snGsDel(); o.W.snGsDel(); };
  o.set(DATA(), {}); o.open("vis", "guests"); taps();
  const P = o.paths();
  ok("a run of taps: every write is ONE multi-path update from the root (no set, no remove)", o.writes.length >= 6 && o.writes.every(w => w.op === "update" && w.path === ""), o.writes.map(w => w.op + ":" + w.path));
  ok("every path is one of this feature's own leaves (GS_OK)", P.length > 20 && P.every(p => o.G.OK.test(p)), P.filter(p => !o.G.OK.test(p)));
  ok("…and inside the planner's own door (SN_OK) — SN_OK is unchanged", P.every(p => o.T.OK.test(p)) && String(o.T.OK) === String(C.T.OK));
  ok("never a whole node", !P.some(p => /\/visit$|\/visit\/(who|job)$|\/todo$|\/reset$|^seasons\/(list|extra)\/[^\/]+$|^calendar\/events$|^momday\/[^\/]+(\/todos)?$/.test(p)), P);
  ok("GS_OK refuses whole nodes and stray fields", ["seasons/extra/vis/visit", "seasons/extra/vis/visit/who", "seasons/extra/vis/todo", "seasons/extra/_guests/reset", "seasons/extra/_guests", "calendar/events", "calendar/events/x/hold", "calendar/events/x/mins", "seasons/extra/vis/visit/who/g/date", "seasons/extra/vis/todo/t/done", "seasonJobs/ava/t", "momday/2026-12-26/todos/x", "gifts/x"].every(p => !o.G.OK.test(p)));
  o.clear();
  ok("gsApply refuses a whole-node write and writes nothing", o.G.gsApply({ "seasons/extra/vis/visit": null }) === false && o.G.gsApply({ "seasons/extra/_guests": null }) === false && o.writes.length === 0);
  o.set(DATA(), {}); o.dry = true; o.open("vis", "guests"); taps(); o.runT();
  ok("?dryrun=1: the same taps reach the database zero times", o.writes.length === 0);
  ok("…and nothing goes to the bank", o.bank.length === 0);
  o.dry = false;
  o.set(DATA({ vis: { visit: { who: { g1: { name: "Family Nine", ad: 2, ev: { a: "e1", l: "e2" }, ts: 1 } } } } }), { e1: { title: "Family Nine arrive", date: "2026-12-24", time: "", who: "family", emoji: "🚗" }, e2: { title: "Family Nine leave", date: "2026-12-26", time: "", who: "family", emoji: "👋" } });
  o.open("vis", "guests"); o.mom = false; o.clear(); taps("g1"); o.runT();
  ok("not Mom: every tap writes nothing", o.writes.length === 0);
  ok("…and no pop-up opens", o.T.edit() === null);
  o.mom = true;
  const r = { innerHTML: "" }; o.mom = false; o.W.renderSeasons(r, ""); o.mom = true;
  ok("the page itself is still Mom only", /Mom only/.test(r.innerHTML) && !/Reset after they leave/.test(r.innerHTML));
}

console.log("\n# 8. deleting a whole visit plan takes its calendar events and Mom's unticked copies with it");
{
  const o = F; o.set(DATA(), {}); o.open("vis", "guests");
  o.W.snGsReset(); o.W.snSet("txt", "Strip the beds"); o.W.snGsResetSave();
  const g = addGuest(o, { name: "Family Nine", ad: "2", aD: "2026-12-24", lD: "2026-12-26" });
  o.W.snGsJob(""); o.W.snSet("t", "Bring ice"); o.W.snSet("d", "2026-12-25"); o.W.snGsTo("g:" + g); o.W.snGsJobSave();
  const row = o.G.gsRows("vis")[0], j = o.G.gsJobs("vis")[0], it = o.G.gsResetItems()[0];
  o.W.snEditSeason(); o.W.snDelSeason(); o.clear(); o.W.snDelSeason();
  const U = o.up();
  ok("Delete (asked once) → the plan, its extra node, both guest events, the guest job's event and Mom's copy — ONE update", o.writes.length === 1 && U["seasons/list/vis"] === null && U["seasons/extra/vis"] === null && U["calendar/events/" + row.ev.a] === null && U["calendar/events/" + row.ev.l] === null && U["calendar/events/" + j.ev] === null && U["momday/2026-12-26/todos/sntg20261226_" + it.id] === null, Object.keys(U));
  ok("…the shared reset list stays for the next visit", !Object.keys(U).some(p => p.indexOf("_guests") >= 0) && o.G.gsResetItems().length === 1);
  o.set({ list: { xmas: XMAS() }, ideas: {}, extra: { xmas: { sup: { x1: { name: "Tape" } } } } }, {});
  o.open("xmas"); o.W.snEditSeason(); o.W.snDelSeason(); o.clear(); o.W.snDelSeason();
  ok("deleting a plan that is not a visit writes exactly what it did before", JSON.stringify(o.paths().sort()) === JSON.stringify(["seasons/extra/xmas", "seasons/list/xmas"]));
}

console.log("\n# 9. other kinds of plan are identical to the control");
{
  const HOL = () => ({ list: { xmas: Object.assign(XMAS(), { kids: true }), sum: { name: "Summer 2027 bucket list", emoji: "☀️", kind: "summer", start: "2027-06-01", end: "2027-08-31", ts: 3 },
      po: { name: "Paint night", emoji: "🎨", kind: "outing", ts: 4 } },
    ideas: { xmas: { g1: { t: "Gingerbread houses", emoji: "🏠", by: "mom", ts: 2, ev: { e1: true }, want: { ava: true }, star: { ava: true }, sup: { u1: { name: "Frosting" } }, todo: { t1: { t: "Buy kits", who: "mom", before: 2 } }, food: { f1: { name: "Cocoa", ts: 1 } } },
      m1: { t: "Movie night", by: "ben", ts: 3, did: "2026-12-01" } } },
    extra: { xmas: { sup: { x1: { name: "Tape" } }, todo: { x2: { t: "Plan the week", who: "dad", due: "2026-12-22" }, x3: { t: "Wrap gifts", who: "ava", due: "2026-12-21", stars: 2 } } },
      po: { out: { who: { wa: { name: "The Lanes", ad: 2, ts: 1 } }, cost: { c1: { t: "Food", est: 40, ts: 1 } } } } } });
  const EVH = () => ({ e1: { title: "Gingerbread houses", date: "2026-12-22", time: "2:00 PM", who: "family", emoji: "🏠" } });
  const shots = o => { const out = [];
    o.set(HOL(), EVH());
    ["ideas", "sup", "food", "todo"].forEach(v => out.push(o.open("xmas", v)));
    o.W.snViewSet("ideas"); o.W.snOpenIdea("g1"); out.push(o.html()); o.W.snCancel();
    o.W.snEditSeason(); out.push(o.html()); o.W.snCancel();
    o.W.snSched("g1"); out.push(o.html()); o.W.snCancel();
    o.W.snLine("todo", "", "x3"); out.push(o.html()); o.W.snCancel();
    out.push(o.open("sum", "ideas")); out.push(o.open("sum", "todo")); out.push(o.open("po", "cost"));
    o.clear(); o.runT(); out.push(JSON.stringify(noTs(o.up())));
    o.W.snPick("xmas"); o.clear(); o.W.snKids(); out.push(JSON.stringify(o.paths())); out.push(o.html());
    o.W.snNewSeason("holiday"); out.push(o.html().replace('<button class="sn-f" onclick="snKind(\'visit\')">🏡 Visit — guests</button>', "")); o.W.snCancel();
    return out; };
  const a = shots(F), b = shots(C);
  const names = ["💡 Ideas", "🧺 Supplies", "🍿 Food", "✅ To-dos", "the idea pop-up", "the ✏️ plan pop-up", "📅 Schedule", "a kid's to-do pop-up", "a summer plan's ideas", "a summer plan's to-dos", "an outing's 💵 Cost",
    "the Dad / kids' jobs sync (what it writes)", "🧒 open-to-kids write", "after it", "the New plan pop-up (minus the one new chip)"];
  names.forEach((n, i) => ok("holiday / summer / outing — " + n + ": the same as the control", a[i] === b[i] && a[i].length > 1, i));
  ok("the kids' jobs sync really ran in that comparison (Ava's job went out)", /seasonJobs\/ava\/x3/.test(a[11]));
  ok("the control's New plan pop-up has no visit chip; the feature's has exactly one", !/snKind\('visit'\)/.test(b.join("")) && count((F.W.snNewSeason("holiday"), F.html()), "snKind('visit')") === 1);
  F.W.snCancel();
  ok("the start page differs only by the one 🏡 Visit button", (() => { F.set({}, {}); C.set({}, {}); F.T.draw(); C.T.draw();
    return F.html().replace('<button class="sn-kind" onclick="snNewSeason(\'visit\')">🏡<span>Visit — guests</span></button>', "") === C.html(); })());
  ok("🔴 NOW on Home Base is the same as the control", (() => { F.set(HOL(), EVH()); C.set(HOL(), EVH()); return JSON.stringify(F.W.seasonNowLines()) === JSON.stringify(C.W.seasonNowLines()); })());
  ok("the same listeners as the control (no new load, no new start-up listener)", (() => { const r1 = { innerHTML: "" }, r2 = { innerHTML: "" }; const f = world(SRC), c = world(CONTROL); f.W.renderSeasons(r1, ""); c.W.renderSeasons(r2, ""); return JSON.stringify(f.listens) === JSON.stringify(c.listens) && f.listens.length > 0; })());
  ok("loading the file starts nothing (no listener, no write, no timer)", (() => { const f = world(SRC); return f.listens.length === 0 && f.writes.length === 0 && f.timers.length === 0; })());
  ok("the same number of database calls in the source as the control; none in the block", count(SRC, "db.ref(") === count(CONTROL, "db.ref(") && count(BLOCK, "db.ref(") === 0 && count(BLOCK, ".on(") === 0 && count(BLOCK, ".once(") === 0);
  ok("its style goes in after the planner's own style", (() => { const f = world(SRC), c = world(CONTROL); f.W.renderSeasons({ innerHTML: "" }, ""); c.W.renderSeasons({ innerHTML: "" }, ""); return f.css.indexOf(c.css) === 0 && /\.sn-gsh\{/.test(f.css) && c.css.length > 1000; })());
}

console.log("\n# 10. house rules");
{
  const code = BLOCK.replace(/^\s*\/\/.*$/gm, "");
  ok("no regex lookbehind, no ?. or ??, no 🔀, no spread or destructuring", !/\(\?<[=!]/.test(BLOCK) && !/\?\.[a-zA-Z_(\[]|\?\?/.test(code) && BLOCK.indexOf("\u{1F500}") < 0 && !/\.\.\.[a-zA-Z_\[{(]/.test(code) && !/(const|let|var)\s*[\[{]/.test(code));
  ok("no family's names, no guest names (made-up rows only in this test), no confirm()/alert()", !/lincoln|ellis|\blucy\b|julian|howe|dewalt|burris|adrienne|kenzie|sara\b|grandma|grandpa|nana|papa|aunt|uncle/i.test(BLOCK) && !/\b(confirm|alert|prompt)\(/.test(code));
  ok("its window names all start snGs (WINNAMES)", (() => { const m = /Object\.assign\(window,\{([^}]*)\}\)/.exec(BLOCK); return !!m && m[1].split(",").every(n => /^snGs[A-Z]/.test(n.trim())); })());
  ok("index.html is not touched by this feature", !/GUESTSTAY|snGs[A-Z]|_snGuest|Visit — guests/.test(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));
  ok("the kids' page never reads seasons/extra (guest names, notes and jobs stay off kids' devices)", !/seasons\/extra|visit|_guests/.test(KSRC));
  ok("no fixed widths over 420px in its style", !/width:(42[1-9]|4[3-9]\d|[5-9]\d\d|\d{4,})px/.test(BLOCK));
  ok("the block writes only through gsApply (its one apply() call is inside gsApply; the plan-delete helper only adds paths)", count(code, "apply(up)") === 1 && count(code, "return apply(up);") === 1 && count(code, "gsApply(up)") >= 6);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

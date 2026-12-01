/*
 * Node tests for 🧳 Trip planner slice 4 — tripjobs.js (🧹 Before we go · 🚪 Walk out the door · 🏠 Home again), design 2026-11-30.
 *   · the write door: every path under trips/jobs/<tid>/<id> or a tp-copy on momday|dadday/<iso>/todos — anything else refused
 *   · ?dryrun=1 writes nothing
 *   · due days are worked out from the trip's dates each time (never stored), move with them, and cross a year end
 *   · Home again counts from days.home when set, else days.end
 *   · the starter is a preview — nothing is written until "Use these"
 *   · Dad's due/overdue jobs go onto his own list by themselves, once, never duplicated; a tick on either side reaches the other
 *   · Mom's copy only on her "→ My list today" tap
 *   · role "kid" draws nothing and attaches no listener; the listener is dropped when the page is left
 *   · ⭐ TRIPSTARS (her yes 2026-11-30): a kid's job pays its stars once, the Seasons way (bankDirect + choreVerifyOn hold, bid in the
 *     same update as done, un-tick takes back through cuUnpay / bankDirectRemove); grown-ups' and family jobs never pay
 *   · no family names in the file
 *   run:  node test_tripjobs.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} }; }
const nodes = {};
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} } };
const writes = [], listens = [], offs = [], onces = [];
let dryRun = false, todayStr = "2026-12-20", banked = 0;
const db = { ref(p) { const P = p === undefined ? "" : p; return {
  set(v) { writes.push({ op: "set", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  update(v) { writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  remove() { writes.push({ op: "remove", path: P }); }, push(v) { writes.push({ op: "push", path: P, val: v }); },
  on(ev, fn) { listens.push({ path: P, fn }); }, off(ev, fn) { offs.push(P); }, once(ev, fn) { onces.push({ path: P, fn }); } }; } };
const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => todayStr, _dryRun: () => dryRun,
  gwShowToast() {}, confirm: () => true };
// the app's own bank, faked the way index.html behaves: bankDirect(kid, pts, note, hold) → an entry id (held when hold && pts > 0);
// cuUnpay = Mom / Dad undoing a PAID entry → a minus entry, true; a held one (or no grown-up) → false; bankDirectRemove = gone
const B = { calls: [], removed: [], unpaid: [], verify: {}, grownUp: true, bank: {} };
ctx.bank = B.bank;
ctx.bankDirect = (k, p, n, h) => { banked++; const id = "bd" + banked; B.calls.push({ k, p, n, h: !!h, id });
  (B.bank[k] = B.bank[k] || { adjustments: {} }).adjustments[id] = Object.assign({ amount: p, note: n }, h && p > 0 ? { held: true } : {}); return id; };
ctx.bankDirectRemove = (k, id) => { B.removed.push(k + ":" + id); if (B.bank[k]) delete B.bank[k].adjustments[id]; };
ctx.cuUnpay = (k, bid, l) => { B.unpaid.push(k + ":" + bid); const a = B.bank[k] && B.bank[k].adjustments[bid];
  if (!B.grownUp || !a || a.held || !(a.amount > 0)) return false; ctx.bankDirect(k, -a.amount, "↩︎ Mom undid: " + l); return true; };
ctx.choreVerifyOn = k => !!B.verify[k];
const bal = k => Object.values((B.bank[k] || { adjustments: {} }).adjustments).reduce((n, a) => n + (a.held ? 0 : a.amount), 0);
const resetBank = () => { B.calls.length = 0; B.removed.length = 0; B.unpaid.length = 0; B.verify = {}; B.grownUp = true; Object.keys(B.bank).forEach(k => delete B.bank[k]); banked = 0; };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("var momdayData={}; var daddayData={};", ctx);
const SRC = fs.readFileSync(path.join(__dirname, "tripjobs.js"), "utf8");
vm.runInContext(SRC, ctx);
const T = ctx._tpjTest, W = ctx;
const md = () => vm.runInContext("momdayData", ctx), dd = () => vm.runInContext("daddayData", ctx);
const setMd = v => { vm.runInContext("momdayData=" + JSON.stringify(v || {}), ctx); }, setDd = v => { vm.runInContext("daddayData=" + JSON.stringify(v || {}), ctx); };
const last = () => writes[writes.length - 1];
const paths = w => Object.keys(w.val);
const PEOPLE = [{ id: "mom", name: "Mom", kind: "mom" }, { id: "dad", name: "Dad", kind: "dad" },
  { id: "ava", name: "Ava", kind: "kid", band: "upper" }, { id: "ben", name: "Ben", kind: "kid", band: "middle" }, { id: "cora", name: "Cora", kind: "kid", band: "little" }];
const mkCtx = (o) => Object.assign({ tid: "t1", trip: { name: "Beach week", emoji: "🏖" }, days: { start: "2027-01-02", end: "2027-01-10", n: 9 },
  people: PEOPLE, role: "mom", me: "mom", redraw() {} }, o || {});
const root = el("trip");
// open the page as `role` with `jobs` already on the server, the lists fresh
function open(jobs, o) {
  T.reset(); writes.length = 0; listens.length = 0; offs.length = 0; onces.length = 0;
  ctx.renderTripJobs(root, mkCtx(o));
  const L = listens.find(l => l.path === "trips/jobs/" + ((o && o.tid) || "t1"));
  if (L) L.fn({ val: () => JSON.parse(JSON.stringify(jobs || {})) });
  T.fresh(true, true); writes.length = 0;
  return L;
}

console.log("\n# role kid: nothing drawn, nothing listened to");
{
  T.reset(); root.innerHTML = "old";
  ctx.renderTripJobs(root, mkCtx({ role: "kid", me: "ava" }));
  ok("kid → empty page", root.innerHTML === "");
  ok("kid → no listener and no once()", listens.length === 0 && onces.length === 0, listens.map(l => l.path));
}

console.log("\n# Mom: one listener on this trip's jobs, dropped when left");
{
  const L = open({});
  ok("Mom → ONE listener, on trips/jobs/t1 only", listens.length === 1 && listens[0].path === "trips/jobs/t1", listens.map(l => l.path));
  ok("waits for the server's Dad and Mom lists once (never syncs on a stale copy)", onces.map(o => o.path).sort().join() === "dadday,momday");
  ctx.renderTripJobs(root, mkCtx());
  ok("drawing again never adds another listener", listens.length === 1);
  ok("the page draws the three parts", /Before we go/.test(root.innerHTML) && /Walk out the door/.test(root.innerHTML) && /Home again/.test(root.innerHTML));
  ctx.renderTripJobs(root, mkCtx({ tid: "t2" }));
  ok("another trip → the old listener is dropped, a new one on t2", offs.indexOf("trips/jobs/t1") >= 0 && listens[listens.length - 1].path === "trips/jobs/t2");
  ctx.tripJobsLeave();
  ok("tripJobsLeave() drops it", offs.indexOf("trips/jobs/t2") >= 0 && !T.state().listening);
  const L2 = open({});
  root.isConnected = false; L2.fn({ val: () => ({}) }); delete root.isConnected;
  ok("a listener that fires after the page is gone drops itself", offs.indexOf("trips/jobs/t1") >= 0 && !T.state().listening);
  open({}); ctx.renderTripJobs(root, mkCtx({ role: "kid" }));
  ok("switching to a kid's view drops the listener", !T.state().listening && root.innerHTML === "");
}

console.log("\n# the write door");
{
  open({});
  const bad = [{ "trips/list/t1/name": "x" }, { "trips/jobs/t1": null }, { "trips/pack/t1/ava/x": {} }, { "week1/tasks/x": 1 }, { "config/x": 1 },
    { "momday/2026-12-20/todos/sn1": {} }, { "dadday/2026-12-20/todos/t1": {} }, { "dadday/2026-12-20/win": 1 }, { "settings/codeVersion": 1 },
    { "trips/jobs/t1/j1/t": "ok", "calendar/vacations/v1": {} }];
  bad.forEach(up => { ok("refused: " + Object.keys(up).join(" + "), T.put(up) === false); });
  ok("…and nothing was written", writes.length === 0, writes);
  ok("a job field is allowed", T.put({ "trips/jobs/t1/j1/t": "Pack" }) === true);
  ok("…as ONE multi-path update at the root", writes.length === 1 && last().op === "update" && last().path === "" && paths(last()).join() === "trips/jobs/t1/j1/t");
  writes.length = 0;
  ok("tp-copies on Mom's and Dad's own lists are allowed, in one update", T.put({ "momday/2026-12-20/todos/tpj1": { text: "x" }, "dadday/2026-12-20/todos/tpj2/done": true, "trips/jobs/t1/j2/dadOn": "2026-12-20" }) === true && writes.length === 1);
  ok("the file's only db write is put()'s one update (no set/remove/push/transaction on a ref)", (SRC.match(/\.update\(/g) || []).length === 1 && !/\.ref\([^)]*\)\s*\.(set|remove|push|transaction)\(/.test(SRC));
}

console.log("\n# dry run writes nothing");
{
  todayStr = "2026-12-30"; setMd({}); setDd({});
  open({ j1: { t: "Fridge clean-out", who: "dad", kind: "before", days: 3 }, j2: { t: "Bathrooms", who: "mom", kind: "before", days: 2 } });
  dryRun = true;
  W.tpjTick("j2"); W.tpjMine("j2"); T.sync(); W.tpjStarter("door"); W.tpjStUse(); W.tpjNew(); W.tpjSet("t", "x"); W.tpjSave();
  ok("tick, my list, the Dad sync, the starter and a new job → no write at all", writes.length === 0, writes);
  ok("…and nothing was copied into the app's own lists", !Object.keys(md()).length && !Object.keys(dd()).length);
  dryRun = false;
}

console.log("\n# due days come from the trip's dates (never stored)");
{
  todayStr = "2026-12-20";
  open({ a: { t: "Car check", who: "", kind: "before", days: 14 }, b: { t: "Sheets", who: "", kind: "before", days: 2 },
    c: { t: "Trash out", who: "", kind: "door", days: 0 }, d: { t: "Empty my bag", who: "ava", kind: "home", days: 0 }, e: { t: "Mail", who: "", kind: "home", days: 1 } });
  const J = T.jobs();
  ok("2 days before Sat Jan 2 2027 = Thu Dec 31 2026 (crosses the year end)", T.due(J.b) === "2026-12-31", T.due(J.b));
  ok("14 days before = Dec 19 2026", T.due(J.a) === "2026-12-19");
  ok("the door job = the first trip day", T.due(J.c) === "2027-01-02");
  ok("home again with no home day → counts from the end of the break", T.due(J.d) === "2027-01-10" && T.due(J.e) === "2027-01-11");
  ok("the records hold no date", !Object.keys(J).some(k => Object.keys(J[k]).some(f => /due|date|on$/i.test(f))));
  ctx.renderTripJobs(root, mkCtx({ days: { start: "2027-01-09", end: "2027-01-17", home: "2027-01-16", n: 9 } }));
  ok("move the break a week → every job moves (Jan 7, Dec 26, Jan 9)", T.due(J.b) === "2027-01-07" && T.due(J.a) === "2026-12-26" && T.due(J.c) === "2027-01-09");
  ok("home day set → home again counts from it, not the end", T.due(J.d) === "2027-01-16" && T.due(J.e) === "2027-01-17");
  ok("…and the move wrote nothing", writes.length === 0);
  ctx.renderTripJobs(root, mkCtx({ days: { start: "2027-12-31", end: "2028-01-04", n: 5 } }));
  ok("a trip on New Year's Eve: home + 1 crosses into the next year", T.due(J.e) === "2028-01-05" && T.due(J.b) === "2027-12-29");
}

console.log("\n# plain headings, overdue at the top, the top line");
{
  ok("labels", T.label({ kind: "before", days: 14 }) === "2 weeks before" && T.label({ kind: "before", days: 2 }) === "2 days before"
    && T.label({ kind: "before", days: 1 }) === "The day before" && T.label({ kind: "door" }) === "The morning we leave" && T.label({ kind: "before", days: 7 }) === "1 week before", [T.label({ kind: "before", days: 14 })]);
  todayStr = "2026-12-20";
  open({ a: { t: "Car check", who: "", kind: "before", days: 14 }, b: { t: "Sheets", who: "", kind: "before", days: 2 }, c: { t: "Trash out", who: "", kind: "door", days: 0 }, x: { t: "Old one", who: "", kind: "before", days: 30, done: "2026-12-01" } });
  ok("an overdue job sits calmly at the top", /Still to do from earlier/.test(root.innerHTML) && root.innerHTML.indexOf("Car check") < root.innerHTML.indexOf("Sheets"));
  ok("grouped under plain headings with the day", /2 days before/.test(root.innerHTML) && /Thu Dec 31/.test(root.innerHTML));
  ok("top line: 3 to do · next is the overdue one", T.topLine() === "3 to do before we go · next: Car check (was Sat Dec 19)", T.topLine());
  W.tpjTick("a"); writes.length = 0;
  ok("after ticking it, next is Sheets", T.topLine() === "2 to do before we go · next: Sheets (Thu Dec 31)", T.topLine());
}

console.log("\n# the starter writes nothing until accepted");
{
  open({});
  ok("an empty part offers the ready list (Mom)", /Start from a ready list/.test(root.innerHTML));
  W.tpjStarter("before");
  const S = T.state().starter;
  ok("preview opens, nothing written", writes.length === 0 && S && S.kind === "before" && S.rows.length === ctx._tpjTest.START.before.length);
  const row = t => S.rows.find(r => r.t.indexOf(t) === 0);
  ok("grown-up jobs go to the first adult; the rest are left blank", row("Car check").who === "mom" && row("Mail and packages").who === "mom" && row("Bathrooms").who === "" && row("Fridge").who === "");
  ok("kid jobs are offered by band (Toys → the little one only; car spot → the older two)", JSON.stringify(row("Toys").kids) === '{"cora":true}' && Object.keys(row("Clean out my spot").kids).sort().join() === "ava,ben");
  ["Medicine", "Charge", "Tidy my room", "Toys"].forEach(t => W.tpjStRow(S.rows.indexOf(row(t))));
  W.tpjStKid(S.rows.indexOf(row("Clean out my spot")), "ben");
  W.tpjStWho(S.rows.indexOf(row("Bathrooms")), "dad");
  ok("trimming writes nothing", writes.length === 0);
  W.tpjStUse();
  ok("Use these = ONE update", writes.length === 1);
  const recs = Object.keys(last().val).map(p => [p, last().val[p]]);
  ok("every path is a whole job record under trips/jobs/t1", recs.every(([p]) => /^trips\/jobs\/t1\/j[a-z0-9]+$/.test(p)));
  ok("9 house jobs − 2 unticked + the car spot for Ava (two kid rows unticked) = 8 records", recs.length === 8, recs.map(r => r[1].t + ":" + r[1].who));
  const by = t => recs.map(r => r[1]).filter(r => r.t.indexOf(t) === 0);
  ok("the record shape: {t, who, kind, days} only", recs.every(([, r]) => Object.keys(r).sort().join() === "days,kind,t,who" && r.kind === "before"));
  ok("her picks kept: Bathrooms → Dad, car spot → Ava only, 14 days for the car check", by("Bathrooms")[0].who === "dad" && by("Clean out my spot").length === 1 && by("Clean out my spot")[0].who === "ava" && by("Car check")[0].days === 14);
  ok("the offer is gone once the part has jobs", !/Start from a ready list/.test(root.innerHTML));
  writes.length = 0; W.tpjTab("door"); W.tpjStNo("door");
  ok("No thanks → the offer goes, nothing written", !/Start from a ready list/.test(root.innerHTML) && writes.length === 0);
  W.tpjTab("home"); W.tpjStarter("home"); W.tpjStNo();
  ok("Not now on a preview → nothing written", writes.length === 0 && !T.state().starter);
  open({}, { role: "dad", me: "dad" });
  ok("Dad is not offered the starter", !/Start from a ready list/.test(root.innerHTML));
  open({}, { people: PEOPLE.filter(p => p.kind !== "kid") });
  W.tpjTab("home"); W.tpjStarter("home"); W.tpjStUse();
  ok("a family with no kids: kid jobs come as plain jobs, who blank", Object.values(last().val).some(r => r.t === "Empty my bag" && r.who === ""));
}

console.log("\n# Dad's copy: automatic, once, never duplicated; ticks reach both ways");
{
  todayStr = "2026-12-30"; setDd({}); setMd({});
  open({ j1: { t: "Fridge clean-out", who: "dad", kind: "before", days: 3 }, j2: { t: "Charge everything", who: "dad", kind: "before", days: 2 },
    j3: { t: "Bathrooms", who: "mom", kind: "before", days: 3 } });
  ok("nothing before the lists are fresh", (T.fresh(false, false), T.sync()) === 0 && writes.length === 0);
  T.fresh(true, true);
  T.sync();
  ok("due today (Dec 30) → ONE update puts it on Dad's list, on its due day", writes.length === 1 && last().val["dadday/2026-12-30/todos/tpj1"] !== undefined);
  const c = last().val["dadday/2026-12-30/todos/tpj1"];
  ok("the copy has the seasons dadSync shape {text, done, ts, src, tp}", Object.keys(c).sort().join() === "done,src,text,tp,ts" && c.done === false && c.src === "trip" && c.tp === "t1/j1" && c.text === "Fridge clean-out (🏖 Beach week)", c);
  ok("the job remembers the day (dadOn)", last().val["trips/jobs/t1/j1/dadOn"] === "2026-12-30");
  ok("not due yet (Dec 31) → not on his list; Mom's job → never auto-copied", paths(last()).every(p => !/tpj2|tpj3|momday/.test(p)));
  writes.length = 0; T.sync(); T.sync();
  ok("syncing again writes nothing (no duplicate)", writes.length === 0, writes);
  delete dd()["2026-12-30"].todos.tpj1;
  T.sync();
  ok("Dad ✕'d it off his list → not sent again", writes.length === 0, writes);
  todayStr = "2026-12-31"; T.sync();
  ok("next day: the other job comes; the ✕'d one still doesn't", writes.length === 1 && paths(last()).sort().join() === "dadday/2026-12-31/todos/tpj2,trips/jobs/t1/j2/dadOn");
  writes.length = 0;
  // Dad ticks his copy → the job is done here
  const cp = dd()["2026-12-31"].todos.tpj2; cp.done = true; cp.doneOn = "2026-12-31";
  ok("his tick shows as done here at once", T.isDone(T.jobs().j2, "j2"));
  T.sync();
  ok("…and the sync stores it on the job (done date, via dad)", writes.length === 1 && last().val["trips/jobs/t1/j2/done"] === "2026-12-31" && last().val["trips/jobs/t1/j2/via"] === "dad", last() && last().val);
  writes.length = 0; cp.done = false; delete cp.doneOn; T.sync();
  ok("he un-ticks it → the job is un-done", last().val["trips/jobs/t1/j2/done"] === null && T.jobs().j2.done === undefined);
  // a tick here ticks his copy in the same update
  writes.length = 0; W.tpjTick("j2");
  ok("a tick here → job done + his copy ticked, ONE update", writes.length === 1 && last().val["trips/jobs/t1/j2/done"] === "2026-12-31" && last().val["dadday/2026-12-31/todos/tpj2/done"] === true && last().val["dadday/2026-12-31/todos/tpj2/doneOn"] === "2026-12-31");
  writes.length = 0; T.sync();
  ok("…and the sync leaves his ticked copy alone", writes.length === 0, writes);
  W.tpjTick("j2");
  ok("un-tick here → his copy un-ticked too", last().val["dadday/2026-12-31/todos/tpj2/done"] === false && last().val["trips/jobs/t1/j2/done"] === null);
  // trip moves → an unticked copy moves with it
  writes.length = 0; todayStr = "2026-12-31";
  ctx.renderTripJobs(root, mkCtx({ days: { start: "2027-01-03", end: "2027-01-10", n: 8 } }));
  T.sync();
  ok("the break moves a day later → the unticked copy comes off Dec 31 (not due till Jan 1)", last().val["dadday/2026-12-31/todos/tpj2"] === null && last().val["trips/jobs/t1/j2/dadOn"] === null);
  writes.length = 0; todayStr = "2027-01-01"; T.sync();
  ok("…and goes on Jan 1 when it's due", last().val["dadday/2027-01-01/todos/tpj2"] && last().val["trips/jobs/t1/j2/dadOn"] === "2027-01-01");
  // a deleted job's unticked copy comes off
  writes.length = 0; W.tpjEdit("j2"); W.tpjDel();
  ok("delete → the job and his unticked copy, ONE update", writes.length === 1 && last().val["trips/jobs/t1/j2"] === null && last().val["dadday/2027-01-01/todos/tpj2"] === null);
  // after we've left, a before job isn't sent
  writes.length = 0; setDd({});
  open({ k: { t: "Car check", who: "dad", kind: "before", days: 14 }, h: { t: "Heat back", who: "dad", kind: "home", days: 0 } });
  todayStr = "2027-01-05"; T.sync();
  ok("once we've left, a before job is not sent; a home job waits for its day", writes.length === 0, writes);
  todayStr = "2027-01-10"; T.sync();
  ok("home day reached → the home job goes to Dad", writes.length === 1 && last().val["dadday/2027-01-10/todos/tpk"] === undefined && last().val["dadday/2027-01-10/todos/tph"]);
  writes.length = 0; open({ k: { t: "Car check", who: "dad", kind: "before", days: 1 } }, { role: "dad", me: "dad" });
  todayStr = "2027-01-01"; T.sync();
  ok("Dad's own device syncs the same way", writes.length === 1 && last().val["dadday/2027-01-01/todos/tpk"]);
}

console.log("\n# Mom's copy only on her tap");
{
  todayStr = "2026-12-30"; setMd({}); setDd({});
  open({ m: { t: "Bathrooms", who: "mom", kind: "before", days: 3 }, f: { t: "Sheets", who: "family", kind: "before", days: 2 }, d: { t: "Car", who: "dad", kind: "before", days: 20 } });
  T.sync();
  ok("the sync never writes to Mom's list", writes.every(w => paths(w).every(p => p.indexOf("momday") !== 0)));
  ok("her rows offer → My list today (not on Dad's job)", (root.innerHTML.match(/tpjMine\('/g) || []).length === 2 && root.innerHTML.indexOf("tpjMine('d')") < 0);
  writes.length = 0; W.tpjMine("m");
  ok("her tap → ONE update: today's copy + the job's list day", writes.length === 1 && paths(last()).sort().join() === "momday/2026-12-30/todos/tpm,trips/jobs/t1/m/list");
  const c = last().val["momday/2026-12-30/todos/tpm"];
  ok("the snTodoMine shape {text, done, ts, src, tp}", Object.keys(c).sort().join() === "done,src,text,tp,ts" && c.done === false && c.src === "trip" && c.tp === "t1/m");
  writes.length = 0; W.tpjMine("m");
  ok("a second tap writes nothing", writes.length === 0);
  W.tpjMine("d");
  ok("Dad's job can't be put on Mom's list", writes.length === 0);
  md()["2026-12-30"].todos.tpm.done = true; md()["2026-12-30"].todos.tpm.doneOn = "2026-12-30";
  T.sync();
  ok("she ticks it on her list → the job is done (via mom)", last().val["trips/jobs/t1/m/done"] === "2026-12-30" && last().val["trips/jobs/t1/m/via"] === "mom");
  writes.length = 0; md()["2026-12-30"].todos.tpm.done = false; T.sync();
  ok("she un-ticks her copy → the job is un-done", last().val["trips/jobs/t1/m/done"] === null);
  writes.length = 0; W.tpjTick("m");
  ok("a tick here ticks her copy in the same update", last().val["momday/2026-12-30/todos/tpm/done"] === true && last().val["trips/jobs/t1/m/done"] === "2026-12-30");
  open({ m: { t: "Bathrooms", who: "mom", kind: "before", days: 3 } }, { role: "dad", me: "dad" });
  W.tpjMine("m");
  ok("Dad's device has no → My list today", writes.length === 0 && root.innerHTML.indexOf("tpjMine(") < 0);
}

console.log("\n# add, edit");
{
  todayStr = "2026-12-20"; setMd({}); setDd({});
  open({});
  W.tpjNew(); W.tpjSave();
  ok("a job needs words", writes.length === 0 && /Type what needs doing/.test(root.innerHTML));
  W.tpjSet("t", "Water the plants"); W.tpjSet("who", "ben"); W.tpjDays(1); W.tpjDays(1); W.tpjStars(1); W.tpjStars(1);
  ok("− / + change nothing until saved", writes.length === 0);
  W.tpjSave();
  const p = paths(last())[0], r = last().val[p];
  ok("Add = ONE record {t, who, kind, days, stars}", writes.length === 1 && /^trips\/jobs\/t1\/j/.test(p) && r.t === "Water the plants" && r.who === "ben" && r.kind === "before" && r.days === 3 && r.stars === 2, r);
  const id = p.split("/").pop(); writes.length = 0;
  W.tpjEdit(id); W.tpjDays(-1); W.tpjStars(-1); W.tpjStars(-1); W.tpjSave();
  ok("edit writes only the fields that changed (days, stars off)", paths(last()).sort().join() === "trips/jobs/t1/" + id + "/days,trips/jobs/t1/" + id + "/stars" && last().val["trips/jobs/t1/" + id + "/stars"] === null);
  W.tpjEdit(id); W.tpjSet("who", "nobody-here"); W.tpjSave();
  ok("a who that isn't on the trip is not saved as-is", last().val["trips/jobs/t1/" + id + "/who"] === "");
  W.tpjTab("door"); W.tpjNew(); W.tpjDays(5); W.tpjSet("t", "Lock up"); W.tpjSave();
  ok("a door job always has days 0", Object.values(last().val)[0].days === 0 && Object.values(last().val)[0].kind === "door");
  writes.length = 0; W.tpjTab("before");
  const jid = Object.keys(T.jobs()).find(k => T.jobs()[k].t === "Water the plants");
  resetBank(); T.jobs()[jid].stars = 5; T.jobs()[jid].who = "ben"; W.tpjTick(jid);
  ok("a kid's job with ⭐ she just added pays when ticked (ben, 5)", B.calls.length === 1 && B.calls[0].k === "ben" && B.calls[0].p === 5 && last().val["trips/jobs/t1/" + jid + "/bid"] === "bd1");
  W.tpjTick(jid); resetBank();
}

console.log("\n# ⭐ TRIPSTARS: a kid's job pays its stars, the Seasons way");
{
  todayStr = "2026-12-20"; setMd({}); setDd({}); dryRun = false;
  const JB = () => ({ s1: { t: "Strip my bed", who: "ava", kind: "before", days: 2, stars: 3 } });
  const P = "trips/jobs/t1/s1/";
  resetBank(); open(JB());
  ok("before: the row shows ⭐ 3", /⭐ 3</.test(root.innerHTML) && !/⭐ 3 paid/.test(root.innerHTML));
  W.tpjTick("s1");
  ok("Mom ticks → bankDirect(kid, stars, label, choreVerifyOn(kid)) once", B.calls.length === 1 && JSON.stringify(B.calls[0]) === JSON.stringify({ k: "ava", p: 3, n: "🧳 Strip my bed", h: false, id: "bd1" }), B.calls);
  ok("…and bid is written in the SAME update as done (one write)", writes.length === 1 && last().val[P + "done"] === "2026-12-20" && last().val[P + "bid"] === "bd1");
  ok("after: the row shows ⭐ 3 paid", /⭐ 3 paid/.test(root.innerHTML));
  ok("the kid has 3 ⭐", bal("ava") === 3);
  W.tpjTick("s1");
  ok("un-tick (Mom) → takes back exactly that entry through cuUnpay, bid = null in the same update", B.unpaid.join() === "ava:bd1" && last().val[P + "done"] === null && last().val[P + "bid"] === null && bal("ava") === 0);
  W.tpjTick("s1");
  ok("re-tick → pays once more (the old one was taken back) — never more than 3 on the kid", B.calls.filter(c => c.p > 0).length === 2 && bal("ava") === 3 && last().val[P + "bid"] === "bd3");
  const seen = []; for (let i = 0; i < 5; i++) { W.tpjTick("s1"); seen.push(bal("ava")); }
  ok("a run of quick taps (double taps) never pays twice over: the balance goes 0 / 3 / 0 …, never 6", seen.join() === "0,3,0,3,0", seen);
}
{
  // the kid ticked it on their own page: the record comes back with done + bid
  resetBank(); open({ s1: { t: "Strip my bed", who: "ava", kind: "before", days: 2, stars: 3, done: "2026-12-20", bid: "bdK" } });
  B.bank.ava = { adjustments: { bdK: { amount: 3 } } };
  ok("a job the kid ticked shows ⭐ 3 paid on Mom's page", /⭐ 3 paid/.test(root.innerHTML));
  W.tpjTick("s1");
  ok("Mom's tap on it is an un-tick: takes back the kid's entry, never pays", B.unpaid.join() === "ava:bdK" && B.calls.filter(c => c.p > 0).length === 0 && bal("ava") === 0 && last().val["trips/jobs/t1/s1/bid"] === null);
  resetBank(); open({ s1: { t: "Strip my bed", who: "ava", kind: "before", days: 2, stars: 3, bid: "bdOld" } });
  W.tpjTick("s1");
  ok("a job that already holds a bid is never paid again (done written, bid left alone)", banked === 0 && last().val["trips/jobs/t1/s1/done"] === "2026-12-20" && !("trips/jobs/t1/s1/bid" in last().val));
}
{
  resetBank();
  open({ a: { t: "A", who: "ava", kind: "before", days: 1, stars: 0 }, b: { t: "B", who: "ava", kind: "before", days: 1 },
    c: { t: "C", who: "ava", kind: "before", days: 1, stars: 2.5 }, d: { t: "D", who: "ava", kind: "before", days: 1, stars: -4 },
    e: { t: "E", who: "mom", kind: "before", days: 1, stars: 5 }, f: { t: "F", who: "dad", kind: "before", days: 1, stars: 5 },
    g: { t: "G", who: "family", kind: "before", days: 1, stars: 5 }, h: { t: "H", who: "", kind: "before", days: 1, stars: 5 },
    i: { t: "I", who: "zed", kind: "before", days: 1, stars: 5 } });
  ["a", "b", "c", "d"].forEach(id => W.tpjTick(id));
  ok("0, missing, 2.5 or below-zero stars → bankDirect never called, no bid", banked === 0 && writes.every(w => paths(w).every(q => !/bid/.test(q))));
  ["e", "f", "g", "h", "i"].forEach(id => W.tpjTick(id));
  ok("Mom's, Dad's, the family's, nobody's or a not-on-the-trip job never pays", banked === 0 && writes.every(w => paths(w).every(q => !/bid/.test(q))));
  ["a", "b", "c", "d", "e", "f", "g", "h", "i"].forEach(id => W.tpjTick(id));
  ok("…and un-ticking them takes nothing (a trip job never costs stars)", B.unpaid.length === 0 && B.removed.length === 0 && banked === 0);
}
{
  // her chore check is on for this kid: held, the Seasons way
  resetBank(); B.verify.ava = true; open({ s1: { t: "Strip my bed", who: "ava", kind: "before", days: 2, stars: 3 } });
  W.tpjTick("s1");
  ok("chore check on → bankDirect(…, hold = true): held for Mom's check, not in the balance yet", B.calls[0].h === true && B.bank.ava.adjustments.bd1.held === true && bal("ava") === 0);
  ok("the row says it is saved until Mom checks it", /⭐ 3 saved until Mom checks it/.test(root.innerHTML));
  W.tpjTick("s1");
  ok("un-tick of a held one → cuUnpay says no, so bankDirectRemove takes it away (never a minus entry)", B.unpaid.join() === "ava:bd1" && B.removed.join() === "ava:bd1" && B.calls.length === 1 && !B.bank.ava.adjustments.bd1);
}
{
  resetBank(); open({ s1: { t: "Strip my bed", who: "ava", kind: "before", days: 2, stars: 3 } }, { role: "dad", me: "dad" });
  W.tpjTick("s1");
  ok("Dad ticks in Before we go → it pays the same way", B.calls.length === 1 && last().val["trips/jobs/t1/s1/bid"] === "bd1");
}
{
  resetBank(); open({ s1: { t: "Strip my bed", who: "ava", kind: "before", days: 2, stars: 3 } }); dryRun = true;
  W.tpjTick("s1"); W.tpjTick("s1");
  ok("?dryrun=1: nothing paid, nothing taken, nothing written", banked === 0 && B.unpaid.length === 0 && B.removed.length === 0 && writes.length === 0);
  dryRun = false;
}
{
  // a tick that reaches the job from Mom's own day list (sync) marks it done but never pays — sync can run on two grown-ups' devices
  todayStr = "2026-12-31"; resetBank();
  setMd({ "2026-12-31": { todos: { tps1: { text: "x", done: true, doneOn: "2026-12-31", src: "trip", tp: "t1/s1" } } } }); setDd({});
  open({ s1: { t: "Strip my bed", who: "ava", kind: "before", days: 2, stars: 3, list: "2026-12-31" } });
  T.sync();
  ok("a tick on Mom's list copy → done (via mom), no pay, no bid", writes.length === 1 && last().val["trips/jobs/t1/s1/done"] === "2026-12-31" && banked === 0 && !("trips/jobs/t1/s1/bid" in last().val));
  setMd({}); todayStr = "2026-12-20";
}
{
  const f = T.tripJobPay, kids = ["ava", "ben"];
  ok("tripJobPay is pure: it names no bank, db, document or global data", !/bank|db\.|document|calendarData|_todayStr|choreVerify/.test(f.toString()));
  ok("tripJobPay: tick → {pay, kid, label}; held-back cases → null",
    JSON.stringify(f({ t: "X", who: "ava", stars: 4 }, kids, true)) === JSON.stringify({ pay: 4, kid: "ava", label: "🧳 X" }) &&
    f({ t: "X", who: "ava", stars: 4, bid: "b" }, kids, true) === null && f({ t: "X", who: "cora", stars: 4 }, kids, true) === null &&
    f({ t: "X", who: "ava", stars: 60 }, kids, true).pay === 50 && f(null, kids, true) === null && f({ who: "ava", stars: 2 }, null, true) === null);
  ok("tripJobPay: un-tick → {back: bid} only for a kid's job that holds one",
    JSON.stringify(f({ t: "X", who: "ava", stars: 4, bid: "b9" }, kids, false)) === JSON.stringify({ back: "b9", kid: "ava", label: "🧳 X" }) &&
    f({ t: "X", who: "ava", stars: 4 }, kids, false) === null && f({ t: "X", who: "mom", bid: "b9" }, kids, false) === null);
  ok("the rule is handed to the kids' page: window.tripJobPay / tripJobBank / tripJobStarText", typeof W.tripJobPay === "function" && typeof W.tripJobBank === "function" && typeof W.tripJobStarText === "function");
  const code = SRC.replace(/^\s*\/\/.*$/gm, "");
  ok("the bank is reached in ONE place (tripJobBank)", (code.match(/bankDirect\(/g) || []).length === 1 && (code.match(/cuUnpay\(/g) || []).length === 1 && (code.match(/bankDirectRemove\(/g) || []).length === 1);
}

console.log("\n# 🧽 cleaning day only points the way");
{
  todayStr = "2026-12-20";
  open({ a: { t: "Sheets", who: "", kind: "before", days: 2 }, b: { t: "Bathrooms", who: "", kind: "before", days: 2 }, c: { t: "Fridge", who: "", kind: "before", days: 1 } });
  ok("the busiest day is offered", T.cleanDay() === "2026-12-31" && /Make Thu Dec 31 a cleaning day/.test(root.innerHTML));
  W.tpjClean("2026-12-31");
  ok("tap → tells her where it lives, writes nothing", writes.length === 0 && /Mom’s Day ▸ 🧽 Cleaning…/.test(root.innerHTML));
  open({ a: { t: "Sheets", who: "", kind: "before", days: 2 } }, { role: "dad", me: "dad" });
  ok("not on Dad's page", root.innerHTML.indexOf("cleaning day") < 0);
}

console.log("\n# plain and generic");
{
  ok("no family names or places in the file", !/Julian|Lincoln|Ellis|Lucy|Howe|Adrienne|Disney|Spencer|Savannah|Orlando/i.test(SRC));
  ok("no 🔀", SRC.indexOf("🔀") < 0);
  ok("never reads the calendar or the roster itself", !/calendarData|ROSTER|roster\(/.test(SRC));
  ok("never touches week*/config/settings", !/["'`](week|config\/|settings\/)/.test(SRC));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

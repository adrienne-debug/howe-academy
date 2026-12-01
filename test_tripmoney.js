/*
 * Node tests for 💰 Trip planner ▸ Money — TRIP slice 2 "Money A" (her ask 2026-11-30; DESIGN_trip_planner_2026-11-30.md §3.7, §3.14, §4).
 *   · put(): ONE db.ref().update, refused unless every path is under trips/money|spend|env|wants; dry-run writes nothing
 *   · ＋ $ is two taps: type the amount, tap a kind → exactly ONE record {amt, cat, day:today, by:me}; where / note are later taps
 *   · "Usual kinds" = one update of the twelve starter rows (Stay + Tickets set, the meal/snack/grocery rows food)
 *   · left to spend today: before the trip (not shown — "Before we go so far"), day 1, the last day, with and without set kinds,
 *     over the plan (calm, never red), after the trip
 *   · before / on the trip worked out from the day (never stored); food by place; by day (no empty days)
 *   · role "kid" draws nothing and listens to nothing; listeners drop when the trip changes or the element is left
 *   · made-up roster only (Ava / Ben / Cora); no family names or places in the file
 *   · 📸 receipt read (TPM_RCPT): the parse, the call (family key, shrunk photo / PDF), writes nothing itself, fills the amount
 *     (what she typed wins), lights the guessed kind; the kind tap saves ONE record with its day + store; photo never kept
 *
 *   · ✂️ split one receipt across kinds (TPM_SPLIT): parts must add up; ONE update, one entry per part sharing grp / day / by /
 *     where; "the rest" in one tap; where / note / Undo go to every part; each part counted once in every total and changed or
 *     deleted alone; the 📸 reader's parts are only a start (nothing saved until Save); dry-run writes nothing
 *   · ⛽ tripMoneyGas (TPM_GAS): reads trips/money/<tid>/cats ONCE (no listener), finds / flags / adds the gas kind, ONE update
 *     under …/cats; refuses a kid, bad amounts, bad ids, dry-run; the Gas starter carries gas:true
 *
 *   · 🧒 kids' spending money (TPM_KIDS, slice 9): off by default and inert; Mom's on / off; amounts and wants; Bought = ONE
 *     update (want got + spend entry + the kid's paid copy), Undo removes them; balances; 💤 sleep on it at its edge; counted once
 *     in the family totals; the kid's own page reads only kidsOn + its own env + wants, writes only its own un-bought wants,
 *     can never mark bought; stars / the Star Bank never touched
 *
 *   run:  node test_tripmoney.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

const SRC = fs.readFileSync(path.join(__dirname, "tripmoney.js"), "utf8");
const fields = {};   // input values the page would hold, by id
function mkEl() { return { innerHTML: "", isConnected: true }; }
const document = { getElementById(id) { return id in fields ? { value: fields[id], focus() {} } : null; }, querySelector() { return null; }, createElement() { return {}; }, head: { appendChild() {} } };
const writes = [], listens = [], offs = [], onces = [], onceData = {};
let onceFail = false;
let dryRun = false, TODAY = "2027-03-10";
function ref(p) {
  return {
    path: p,
    set(v) { writes.push({ op: "set", path: p, val: v }); }, push(v) { writes.push({ op: "push", path: p, val: v }); }, remove() { writes.push({ op: "remove", path: p }); },
    update(v) { writes.push({ op: "update", path: p, val: JSON.parse(JSON.stringify(v)) }); },
    on(ev, fn) { listens.push({ path: p, ev, fn, live: true }); },
    once(ev) { onces.push(p); if (onceFail) return Promise.reject(new Error("offline")); return Promise.resolve({ val: () => (p in onceData ? JSON.parse(JSON.stringify(onceData[p])) : null) }); },
    off(ev, fn) { offs.push({ path: p, ev, fn }); listens.forEach(l => { if (l.path === p && l.fn === fn) l.live = false; }); },
  };
}
const db = { ref };
const ctx = { console, Date, Math, JSON, String, Object, Array, Number, isNaN, setTimeout: () => 0, document, db, _todayStr: () => TODAY, _dryRun: () => dryRun, gwShowToast() {}, confirm: () => true };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(SRC, ctx);
const T = ctx._tpmTest, W = ctx;
const live = () => listens.filter(l => l.live);
function fire(p, val) { live().filter(l => l.path === p).forEach(l => l.fn({ val: () => val })); }
const PEOPLE = [{ id: "mom", name: "Mom", kind: "mom" }, { id: "dad", name: "Dad", kind: "dad" }, { id: "ava", name: "Ava", kind: "kid", band: "upper" }, { id: "ben", name: "Ben", kind: "kid", band: "middle" }, { id: "cora", name: "Cora", kind: "kid", band: "little" }];
const DAYS = { start: "2027-03-10", end: "2027-03-14", home: "2027-03-14", n: 5 };
const C0 = (role, tid) => ({ tid: tid || "t1", trip: { name: "Spring trip", emoji: "🏝" }, days: DAYS, people: PEOPLE, role: role || "mom", me: role === "dad" ? "dad" : "mom", redraw() {} });
const plain = o => JSON.parse(JSON.stringify(o));

console.log("\n# the file");
{
  ok("sets window.renderTripMoney and the _tpmTest hook", typeof W.renderTripMoney === "function" && !!T);
  ok("no family names or places in the file", !/lincoln|ellis|lucy|julian|howe|disney|orlando|spencer/i.test(SRC));
  ok("never writes with set / push / remove — only db.ref().update in put()", !/\.set\(|\.remove\(|ref\([^)]*\)\.push\(/.test(SRC) && (SRC.match(/db\.ref\(\)\.update\(/g) || []).length === 1);
  ok("no 🔀 emoji", SRC.indexOf("🔀") < 0);
}

console.log("\n# put(): the allowlist and dry-run");
{
  ok("allowed: trips/money, trips/spend, trips/env, trips/wants", ["trips/money/t1/cats/gas", "trips/spend/t1/s1", "trips/env/t1/ava", "trips/wants/t1/ava/w1"].every(T.okPath));
  ok("refused: other trips/ nodes, the week, settings, a bare node, odd keys", !["trips/list/t1", "trips/pack/t1/mom/x", "week1/tasks", "settings/codeVersion", "trips/money", "trips/money/", "trips/spend/t1/a.b", "trips/spend/../week1", "xtrips/money/t1", "trips/moneyx/t1"].some(T.okPath));
  writes.length = 0;
  const r = T.put({ "trips/spend/t1/a": { amt: 1 }, "week1/tasks/x": null });
  ok("one bad path refuses the whole update — nothing written", r === false && writes.length === 0);
  const r2 = T.put({ "trips/spend/t1/a": { amt: 1, cat: "gas", day: "2027-03-10", by: "mom" }, "trips/money/t1/cats/gas/plan": 50 });
  ok("a good put = exactly ONE db.ref().update with every path in it", r2 === true && writes.length === 1 && writes[0].op === "update" && writes[0].path === undefined && Object.keys(writes[0].val).length === 2, writes);
  ok("empty put refused", T.put({}) === false && writes.length === 1);
  dryRun = true; writes.length = 0;
  ok("dry-run: put writes nothing", T.put({ "trips/spend/t1/b": { amt: 2 } }) === false && writes.length === 0);
  dryRun = false;
}

console.log("\n# role kid: nothing drawn, nothing read");
{
  listens.length = 0; offs.length = 0;
  const el = mkEl(); el.innerHTML = "old";
  W.renderTripMoney(el, C0("kid"));
  ok("kid → empty element, no listener", el.innerHTML === "" && listens.length === 0, listens.map(l => l.path));
  W.renderTripMoney(el, null);
  ok("no ctx → nothing either", el.innerHTML === "" && listens.length === 0);
}

console.log("\n# Mom draws: two listeners, loading, then the page");
let el1;
{
  listens.length = 0; offs.length = 0; writes.length = 0;
  el1 = mkEl();
  W.renderTripMoney(el1, C0("mom"));
  ok("listeners on trips/money/t1 and trips/spend/t1 only", live().length === 2 && live().map(l => l.path).sort().join() === "trips/money/t1,trips/spend/t1", live().map(l => l.path));
  ok("loading until both arrive", /Loading money/.test(el1.innerHTML));
  W.renderTripMoney(el1, C0("mom"));
  ok("drawing again (same trip, same element) adds no listener", listens.length === 2 && offs.length === 0);
  fire("trips/money/t1", null); fire("trips/spend/t1", null);
  ok("empty trip: ＋ $, Start with the usual kinds, nothing written", /＋ \$/.test(el1.innerHTML) && /Start with the usual kinds/.test(el1.innerHTML) && writes.length === 0);
  ok("before the trip on day 1? today is day 1 → Left to spend today shows", /Left to spend today/.test(el1.innerHTML));
}

console.log("\n# Start with the usual kinds");
{
  writes.length = 0;
  W.tpmStarter();
  const up = writes.length === 1 ? writes[0].val : {};
  const keys = Object.keys(up);
  ok("ONE update with the twelve starter rows, all under trips/money/t1/cats/", writes.length === 1 && keys.length === 12 && keys.every(k => k.indexOf("trips/money/t1/cats/") === 0), keys);
  const names = keys.map(k => up[k].name);
  ok("the generic list, in order", names.join("|") === "Stay|Tickets|Passes & extras|Gas|Tolls & parking|Groceries|Quick meals|Sit-down meals|Snacks & treats|Souvenirs|Before-we-go buys|Other", names);
  ok("Stay + Tickets are set (paid or booked); nothing else is", keys.filter(k => up[k].set).map(k => up[k].name).join() === "Stay,Tickets");
  ok("food on Groceries, Quick meals, Sit-down meals, Snacks & treats", keys.filter(k => up[k].food).map(k => up[k].name).join() === "Groceries,Quick meals,Sit-down meals,Snacks & treats");
  ok("every plan starts at 0 (her numbers, typed by her)", keys.every(k => up[k].plan === 0));
  writes.length = 0; W.tpmStarter();
  ok("a second Start does nothing once kinds exist", writes.length === 0);
  ok("the page now shows the kinds and the plan editor", /Quick meals/.test(el1.innerHTML) && /Paid or booked/.test(el1.innerHTML));
}

console.log("\n# changing the plan: one field per write");
{
  writes.length = 0;
  W.tpmCat("quick", "plan", "$1,250.50");
  ok("plan → ONE path, a number", writes.length === 1 && JSON.stringify(writes[0].val) === JSON.stringify({ "trips/money/t1/cats/quick/plan": 1250.5 }), writes);
  W.tpmCat("stay", "set", false);
  ok("un-ticking 🔒 removes the flag (null)", writes.length === 2 && writes[1].val["trips/money/t1/cats/stay/set"] === null);
  W.tpmCat("stay", "set", true); W.tpmCat("gas", "name", "Fuel"); W.tpmCat("gas", "name", "   ");
  ok("rename writes the name; a blank name writes nothing", writes.length === 4 && writes[3].val["trips/money/t1/cats/gas/name"] === "Fuel");
  fields["tpm-newcat"] = "Pool day";
  const id = W.tpmCatAdd();
  ok("＋ Add a kind = ONE new row at the end", writes.length === 5 && Object.keys(writes[4].val)[0] === "trips/money/t1/cats/" + id && writes[4].val["trips/money/t1/cats/" + id].name === "Pool day" && writes[4].val["trips/money/t1/cats/" + id].order === 12);
  delete fields["tpm-newcat"];
  W.tpmCatDel(id);
  ok("remove a kind = ONE null at its row", writes.length === 6 && writes[5].val["trips/money/t1/cats/" + id] === null);
  W.tpmPlan();
  ok("✓ Done closes the plan editor", !T.state().planEdit && !/tpm-ped/.test(el1.innerHTML));
}

console.log("\n# ＋ $: two taps, one record");
let newId;
{
  writes.length = 0;
  W.tpmAdd();
  ok("tap ＋ $ → the amount sheet, nothing written", T.state().sheet === "add" && /How much\?/.test(el1.innerHTML) && /inputmode="decimal"/.test(el1.innerHTML) && writes.length === 0);
  ok("the kind chips are right there (no Next button)", /tpmPick\(&quot;quick&quot;\)/.test(el1.innerHTML) && !/Next/.test(el1.innerHTML));
  W.tpmPick("quick");
  ok("tapping a kind with no amount writes nothing", writes.length === 0 && T.state().sheet === "add");
  fields["tpm-amt"] = "18.5";
  newId = W.tpmPick("quick");
  ok("type 18.5, tap Quick meals → exactly ONE update with ONE record", writes.length === 1 && Object.keys(writes[0].val).length === 1 && Object.keys(writes[0].val)[0] === "trips/spend/t1/" + newId, writes);
  ok("the record is {amt, cat, day: today, by: me} — nothing else", JSON.stringify(writes[0].val["trips/spend/t1/" + newId]) === JSON.stringify({ amt: 18.5, cat: "quick", day: TODAY, by: "mom" }));
  delete fields["tpm-amt"];
  W.tpmPick("quick");
  ok("a double tap does not save twice", writes.length === 1);
  ok("after saving: ✓ Saved $18.50 and the where row", /Saved \$18\.50/.test(el1.innerHTML) && /Where\?/.test(el1.innerHTML));
  W.tpmWhere("Food court");
  ok("a where tap = ONE path …/where", writes.length === 2 && JSON.stringify(writes[1].val) === JSON.stringify({ ["trips/spend/t1/" + newId + "/where"]: "Food court" }));
  W.tpmNote("  extra fries ");
  ok("a note = ONE path …/note (trimmed)", writes.length === 3 && writes[2].val["trips/spend/t1/" + newId + "/note"] === "extra fries");
  W.tpmNote("extra fries");
  ok("the same note again writes nothing", writes.length === 3);
  W.tpmDone();
  ok("Done closes the sheet", T.state().sheet === null && !/How much/.test(el1.innerHTML));
  // Dad adds one too
  W.renderTripMoney(el1, C0("dad"));
  W.tpmAdd(); fields["tpm-amt"] = "40"; const d = W.tpmPick("gas"); delete fields["tpm-amt"];
  ok("Dad's entry: by dad", writes[writes.length - 1].val["trips/spend/t1/" + d].by === "dad");
  W.tpmAdd(); W.tpmAdd(); W.tpmClose();
  ok("learned places: the where chips offer this trip's earlier places", T.places(T.entries()).join() === "Food court");
  W.tpmAdd(); fields["tpm-amt"] = "5"; const u = W.tpmPick("snacks"); delete fields["tpm-amt"];
  ok("the after-sheet offers the learned place as a chip", /tpmWhere\(&quot;Food court&quot;\)/.test(el1.innerHTML));
  const n = writes.length; W.tpmUndo();
  ok("↩ Undo = ONE null on that record", writes.length === n + 1 && writes[n].val["trips/spend/t1/" + u] === null);
}

console.log("\n# changing and deleting an entry");
{
  writes.length = 0;
  const before = plain(T.state().spend[newId]);
  W.tpmEdit(newId);
  ok("edit sheet opens with its fields", T.state().sheet === "edit" && /Change this/.test(el1.innerHTML) && /type="date"/.test(el1.innerHTML));
  W.tpmF("amt", "21"); W.tpmF("cat", "sitdown", 1); W.tpmF("day", "2027-03-01"); W.tpmF("where", "  "); W.tpmF("note", "lunch");
  W.tpmEditSave();
  const rec = writes.length === 1 ? writes[0].val["trips/spend/t1/" + newId] : null;
  ok("Save = ONE write of that one record", writes.length === 1 && Object.keys(writes[0].val).length === 1 && !!rec, writes);
  ok("amount, kind, day, note changed; who added it kept; a blank where removed; no pre flag stored", rec && rec.amt === 21 && rec.cat === "sitdown" && rec.day === "2027-03-01" && rec.note === "lunch" && rec.by === before.by && !("where" in rec) && !("pre" in rec), rec);
  ok("moved before the start → counted as before we go (worked out, not stored)", T.isPre(T.state().spend[newId], DAYS));
  W.tpmEdit(newId); W.tpmF("amt", "0"); const r = W.tpmEditSave();
  ok("an amount of 0 is not saved", r === false && writes.length === 1);
  W.tpmEditDel();
  ok("Delete = ONE null at the record", writes.length === 2 && writes[1].val["trips/spend/t1/" + newId] === null && !T.state().spend[newId]);
}

console.log("\n# left to spend today");
{
  const C = [{ id: "stay", name: "Stay", plan: 1000, set: true }, { id: "food", name: "Food", plan: 500, food: true }, { id: "fun", name: "Fun", plan: 200 }];
  const E = [{ id: "e1", amt: 1000, cat: "stay", day: "2027-02-01" }, { id: "e2", amt: 50, cat: "fun", day: "2027-03-01" }];
  let L = T.leftToday(C, E, DAYS, "2027-03-05");
  ok("before the trip: no left-today, 'before we go so far' = $1,050, 5 days to go", L.phase === "before" && L.pre === 1050 && L.toGo === 5 && L.left === undefined, plain(L));
  L = T.leftToday(C, E, DAYS, "2027-03-10");
  ok("day 1, nothing spent yet: (700 − 50) ÷ 5 = $130", L.phase === "on" && L.n === 5 && L.share === 130 && L.left === 130, plain(L));
  L = T.leftToday(C, E.concat([{ id: "e3", amt: 30, cat: "food", day: "2027-03-10" }]), DAYS, "2027-03-10");
  ok("day 1 after a $30 lunch: $100 left today (today's share $130)", L.left === 100 && L.share === 130, plain(L));
  L = T.leftToday(C, E.concat([{ id: "e3", amt: 80, cat: "stay", day: "2027-03-10" }]), DAYS, "2027-03-10");
  ok("spending in a set kind (paid or booked) never touches left today", L.left === 130, plain(L));
  L = T.leftToday(C, E.concat([{ id: "e4", amt: 12, cat: "gone-kind", day: "2027-03-10" }]), DAYS, "2027-03-10");
  ok("spending in a removed kind counts as everyday money", L.left === 118, plain(L));
  const Elast = E.concat([10, 11, 12, 13].map(d => ({ id: "d" + d, amt: 100, cat: "food", day: "2027-03-" + d })), [{ id: "t", amt: 10, cat: "fun", day: "2027-03-14" }]);
  L = T.leftToday(C, Elast, DAYS, "2027-03-14");
  ok("last day: (700 − 50 − 400) ÷ 1 = $250 share, $10 spent today → $240", L.n === 1 && L.share === 250 && L.left === 240, plain(L));
  const Cnoset = C.map(c => Object.assign({}, c, { set: undefined }));
  L = T.leftToday(Cnoset, E, DAYS, "2027-03-10");
  ok("without set kinds: (1700 − 1050) ÷ 5 = $130", L.share === 130 && L.left === 130, plain(L));
  L = T.leftToday(Cnoset, E, DAYS, "2027-03-12");
  ok("without set kinds, day 3: (1700 − 1050) ÷ 3 = $216.67", L.n === 3 && L.share === 216.67, plain(L));
  const Eover = E.concat([{ id: "o", amt: 900, cat: "food", day: "2027-03-11" }]);
  L = T.leftToday(C, Eover, DAYS, "2027-03-12");
  ok("over the plan: share goes below 0 ( (700 − 950) ÷ 3 )", L.share === -83.33 && L.left === -83.33, plain(L));
  L = T.leftToday(C, E, DAYS, "2027-03-15");
  ok("after the last day: the trip is done (no left today)", L.phase === "after" && L.left === undefined);
  // the page, drawn over that data
  T.setData({ cats: { stay: { name: "Stay", emoji: "🏨", plan: 1000, set: true, order: 0 }, food: { name: "Food", emoji: "🍔", plan: 500, food: true, order: 1 }, fun: { name: "Fun", emoji: "🎡", plan: 200, order: 2 } } },
    { e1: { amt: 1000, cat: "stay", day: "2027-02-01", by: "mom" }, e2: { amt: 50, cat: "fun", day: "2027-03-01", by: "dad" }, o: { amt: 900, cat: "food", day: "2027-03-11", by: "mom" } });
  TODAY = "2027-03-05"; T.draw();
  ok("page before the trip: 'Before we go so far', no 'Left to spend today'", /Before we go so far/.test(el1.innerHTML) && !/Left to spend today/.test(el1.innerHTML));
  TODAY = "2027-03-12"; T.draw();
  const h = el1.innerHTML;
  ok("page over plan: $0 left today, said calmly", /Left to spend today<\/div><div class="tpm-big">\$0</.test(h) && /past its share/.test(h), h.slice(0, 600));
  ok("over-plan bars are calm: no red, no 'over budget', no 'missed'", !/#dc2626|#ef4444|#b91c1c|\bred\b|over budget|missed/i.test(h + SRC.replace(/\/\/.*$/gm, "")));
  ok("the food kind shows how far past its plan", /\$400 past the plan/.test(h));
  ok("🔒 tag on the paid-or-booked kind", /🔒 paid or booked/.test(h));
  TODAY = "2027-03-10";
}

console.log("\n# before / on the trip, by place, by day");
{
  const C = [{ id: "quick", food: true }, { id: "snacks", food: true }, { id: "gas" }, { id: "fun" }];
  const E = [
    { id: "a", amt: 40, cat: "gas", day: "2027-03-09" },             // before (the day before)
    { id: "b", amt: 12.25, cat: "quick", day: "2027-03-10", where: "Food Court" },   // first day = on the trip
    { id: "c", amt: 7.75, cat: "quick", day: "2027-03-10", where: "food court " },
    { id: "d", amt: 6, cat: "snacks", day: "2027-03-11" },
    { id: "e", amt: 30, cat: "fun", day: "2027-03-11", where: "Arcade" },
    { id: "f", amt: 15, cat: "quick", day: "2027-03-15", where: "Diner" },          // after the end still counts as the trip
    { id: "g", amt: 20, cat: "quick", day: "2027-02-20", where: "Diner" }];         // before
  const s = T.sums(C, E, DAYS, "2027-03-11");
  ok("before we go = $60 (Feb 20 + the day before); on the trip = $71", s.pre === 60 && s.on === 71, plain(s));
  ok("the first trip day counts as the trip; the day before as before", !T.isPre(E[1], DAYS) && T.isPre(E[0], DAYS));
  const P = T.byPlace(C, E);
  ok("food by place: food kinds only, same place any spelling, biggest first", JSON.stringify(plain(P)) === JSON.stringify([{ where: "Diner", amt: 35, n: 2 }, { where: "Food Court", amt: 20, n: 2 }, { where: "", amt: 6, n: 1 }]), plain(P));
  const Y = T.byDay(C, E, DAYS);
  ok("by day: one row per day with spending, in order, with food subtotal", JSON.stringify(plain(Y)) === JSON.stringify([
    { day: "2027-02-20", amt: 20, food: 20, n: 1, pre: true }, { day: "2027-03-09", amt: 40, food: 0, n: 1, pre: true },
    { day: "2027-03-10", amt: 20, food: 20, n: 2, pre: false }, { day: "2027-03-11", amt: 36, food: 6, n: 2, pre: false },
    { day: "2027-03-15", amt: 15, food: 15, n: 1, pre: false }]), plain(Y));
  ok("no row for a day with nothing spent (missed days are never called out)", !Y.some(y => y.day === "2027-03-12"));
  ok("money: whole dollars without cents, cents when needed, commas", T.money(12) === "$12" && T.money(12.5) === "$12.50" && T.money(1234.5) === "$1,234.50" && T.money(1000000) === "$1,000,000" && T.money(0.1 + 0.2) === "$0.30");
}

console.log("\n# listeners drop when the trip changes or the page is left");
{
  T.stop(); listens.length = 0; offs.length = 0;
  const el = mkEl();
  W.renderTripMoney(el, C0("mom", "t1"));
  const first = live().slice();
  W.renderTripMoney(el, C0("mom", "t2"));
  ok("a different trip: both t1 listeners are dropped (their own callbacks)", offs.length === 2 && first.every(l => offs.some(o => o.path === l.path && o.fn === l.fn)) && first.every(l => !l.live));
  ok("… and t2's two start", live().length === 2 && live().every(l => /\/t2$/.test(l.path)));
  first[0].fn({ val: () => ({ cats: { x: { name: "Old trip", plan: 1 } } }) });
  ok("a late snapshot from the old trip is ignored", !T.cats().length);
  fire("trips/money/t2", null); fire("trips/spend/t2", null);
  el.isConnected = false;
  fire("trips/spend/t2", { z: { amt: 1, cat: "x", day: TODAY } });
  ok("element left the page → the next snapshot drops both listeners", live().length === 0 && offs.length === 4 && T.state().el === null);
  const el2 = mkEl(), el3 = mkEl();
  W.renderTripMoney(el2, C0("mom", "t3"));
  W.renderTripMoney(el3, C0("mom", "t3"));
  ok("a different element (same trip) re-starts: old two dropped, new two live", offs.length === 6 && live().length === 2);
  W.renderTripMoney(el3, C0("kid", "t3"));
  ok("a kid drawn on that device → listeners dropped, nothing drawn", live().length === 0 && el3.innerHTML === "");
  W.renderTripMoney(el3, C0("mom", "t3")); W.tpmStop();
  ok("tpmStop() drops them too", live().length === 0);
}

// ── 📸 Receipt read (TPM_RCPT, her ask 2026-11-30 + her pick "Just read it") ──────────────────────────────────
(async () => {
console.log("\n# 📸 receipt read: the parse");
{
  const C = [{ id: "gas" }, { id: "quick" }, { id: "souvenirs" }];
  let r = T.rcParse('Sure! {"store":"Corner gas","date":"2027-03-09","total":42.18,"kind":"gas"} hope that helps', C, "2027-03-10");
  ok("store → where, printed date → day, total → amt, kind kept", JSON.stringify(plain(r)) === JSON.stringify({ amt: 42.18, day: "2027-03-09", where: "Corner gas", cat: "gas" }), plain(r));
  r = T.rcParse('{"store":null,"date":"2027-03-12","total":"$1,204.5","kind":"pool"}', C, "2027-03-10");
  ok("a day after today, a kind not on this trip, a null store are dropped; '$1,204.5' reads as 1204.5", JSON.stringify(plain(r)) === JSON.stringify({ amt: 1204.5 }), plain(r));
  r = T.rcParse('{"store":"Diner","date":"2025-03-09","total":0}', C, "2027-03-10");
  ok("a date over a year back (a misread year) and a $0 total are dropped", JSON.stringify(plain(r)) === JSON.stringify({ where: "Diner" }), plain(r));
  ok("no JSON / broken JSON → null", T.rcParse("I can't read this", C, "2027-03-10") === null && T.rcParse('{"total":', C, "2027-03-10") === null);
  const parts = [{ pdf: false, url: "data:image/jpeg;base64,AAA" }, { pdf: false, url: "data:image/png;base64,BBB" }, { pdf: true, url: "data:application/pdf;base64,CCC" }];
  const ct = plain(T.rcContent(parts, [{ id: "gas", name: "Gas" }, { id: "quick", name: "Quick meals" }]));
  ok("content: photos as images (numbered), a PDF as a document, then the ask", ct.map(b => b.type).join() === "text,image,text,image,document,text" && ct[1].source.media_type === "image/jpeg" && ct[3].source.data === "BBB" && ct[4].source.media_type === "application/pdf" && /Photo 1 of 2/.test(ct[0].text));
  ok("the ask: strict JSON only, the four fields, this trip's kind ids", /ONLY strict JSON/.test(ct[5].text) && /"store"/.test(ct[5].text) && /"total"/.test(ct[5].text) && /gas: Gas; quick: Quick meals/.test(ct[5].text));
}

console.log("\n# 📸 receipt read: in the ＋ $ sheet");
{
  // made-up browser bits: a photo shrinks to a small JPEG, a PDF reads as a data URL, Claude answers from `reply`
  ctx.URL = { createObjectURL: () => "blob:x", revokeObjectURL() {} };
  ctx.Image = class { set src(v) { this.width = 3200; this.height = 2400; Promise.resolve().then(() => this.onload()); } };
  document.createElement = t => t === "canvas" ? { getContext: () => ({ drawImage() {} }), toDataURL: () => "data:image/jpeg;base64,SU1H" } : {};
  ctx.FileReader = class { readAsDataURL(f) { this.result = "data:application/pdf;base64,UERG"; Promise.resolve().then(() => this.onload()); } };
  let reply = '{"store":"Corner gas","date":"2027-03-09","total":42.18,"kind":"gas"}', status = 200, key = "";
  const calls = [];
  ctx.fetch = async (url, opt) => { calls.push({ url, opt: plain(opt) }); return { ok: status === 200, status, json: async () => ({ content: [{ type: "text", text: reply }] }), text: async () => "err" }; };
  ctx.kitCapKey = () => key;
  T.stop(); listens.length = 0; offs.length = 0; writes.length = 0;
  const el = mkEl(); W.renderTripMoney(el, C0("dad", "r1"));
  const cats = {}; T.STARTERS.forEach((s, i) => { cats[s[0]] = { name: s[2], emoji: s[1], plan: 0, order: i }; });
  fire("trips/money/r1", { cats }); fire("trips/spend/r1", null);
  W.tpmAdd();
  ok("the ＋ $ sheet has a 📸 Receipt button (photo or PDF)", /📸 Receipt/.test(el.innerHTML) && /accept="image\/\*,application\/pdf"/.test(el.innerHTML) && /tpmRcpt\(this\)/.test(el.innerHTML));
  const photo = { name: "r.jpg", type: "image/jpeg", size: 3e6 };
  let res = await W.tpmRcpt({ files: [photo], value: "x" });
  ok("no family key → says so, never calls out, writes nothing", res === false && calls.length === 0 && writes.length === 0 && /family Claude key/.test(el.innerHTML));
  key = "sk-test-made-up";
  res = await W.tpmRcpt({ files: [photo], value: "x" });
  const c = calls[0] || { opt: { headers: {} } }, body = c.opt.body ? JSON.parse(c.opt.body) : {};
  ok("with a key: ONE call, to Claude, with the family key", calls.length === 1 && c.url === "https://api.anthropic.com/v1/messages" && c.opt.headers["x-api-key"] === "sk-test-made-up" && body.model === T.RC_MODEL);
  ok("the photo was shrunk on the phone before sending (a small JPEG)", body.messages && body.messages[0].content[0].type === "image" && body.messages[0].content[0].source.data === "SU1H");
  ok("reading writes NOTHING (the kind tap is still the one save)", res === true && writes.length === 0);
  ok("the amount fills in, and the sheet says what it read", T.state().amt === "42.18" && /✓ Read: \$42\.18 · Tue Mar 9 · Corner gas/.test(el.innerHTML), el.innerHTML.match(/tpm-rcmsg">[^<]*/));
  ok("the kind it guessed is lit up (not saved)", /tpm-chip guess" onclick="tpmPick\(&quot;gas&quot;\)/.test(el.innerHTML) && (el.innerHTML.match(/tpm-chip guess/g) || []).length === 1);
  const id = W.tpmPick("gas");
  const rec = writes.length === 1 ? writes[0].val["trips/spend/r1/" + id] : null;
  ok("the kind tap = ONE record with the receipt's amount, day and store", writes.length === 1 && JSON.stringify(rec) === JSON.stringify({ amt: 42.18, cat: "gas", day: "2027-03-09", by: "dad", where: "Corner gas" }), rec);
  ok("the photo is never kept: no photo in the record, no other path written", writes.length === 1 && Object.keys(writes[0].val).length === 1 && !/data:|photo|rcpt|\brc\b/.test(JSON.stringify(writes[0].val)));
  ok("a receipt from yesterday counts on yesterday (before the trip here)", T.isPre(T.state().spend[id], DAYS));
  W.tpmDone();
  // what she typed wins
  W.tpmAdd(); fields["tpm-amt"] = "40"; writes.length = 0;
  await W.tpmRcpt({ files: [{ name: "o.pdf", type: "application/pdf", size: 1000 }] });
  ok("a PDF goes as a document", JSON.parse(calls[calls.length - 1].opt.body).messages[0].content[0].type === "document");
  ok("an amount she already typed is kept over the read", T.state().amt === "40");
  const id2 = W.tpmPick("quick"); delete fields["tpm-amt"];
  ok("… and that's what saves (with the receipt's day and store)", writes.length === 1 && writes[0].val["trips/spend/r1/" + id2].amt === 40 && writes[0].val["trips/spend/r1/" + id2].where === "Corner gas");
  W.tpmDone();
  // a failed read
  W.tpmAdd(); writes.length = 0; status = 529;
  res = await W.tpmRcpt({ files: [photo] });
  ok("Claude busy → a plain message, nothing filled, nothing written", res === false && T.state().amt === "" && writes.length === 0 && /type the amount instead/.test(el.innerHTML));
  fields["tpm-amt"] = "7"; const id3 = W.tpmPick("snacks"); delete fields["tpm-amt"];
  ok("… and typing the amount still works as usual (today, no where)", JSON.stringify(writes[0].val["trips/spend/r1/" + id3]) === JSON.stringify({ amt: 7, cat: "snacks", day: TODAY, by: "dad" }));
  W.tpmDone(); status = 200;
  reply = "Sorry, that photo is too blurry.";
  W.tpmAdd(); res = await W.tpmRcpt({ files: [photo] });
  ok("an answer with no receipt in it → 'Couldn't find a total'", res === false && /find a total/.test(el.innerHTML));
  W.tpmClose();
  // closing the sheet while it reads
  reply = '{"store":"Diner","total":12}';
  W.tpmAdd(); const p = W.tpmRcpt({ files: [photo] }); W.tpmClose();
  res = await p;
  ok("closed while reading → the answer is dropped, nothing written", res === false && T.state().rc === null && T.state().sheet === null && T.state().amt === "" && writes.length === 1);
  ok("the receipt read never reaches a kid (role kid draws nothing)", (() => { const k = mkEl(); W.renderTripMoney(k, C0("kid", "r1")); return k.innerHTML === "" && !/Receipt/.test(k.innerHTML); })());
  T.stop();
}

// ── 🧒 Kids' spending money (TPM_KIDS, TRIP slice 9 — her ask 2026-11-30; an option, off until Mom turns it on) ─────────────
console.log("\n# 🧒 kids' money: off by default and inert");
const bankCalls = [];
ctx.bankDirect = (...a) => { bankCalls.push(a); };
const CK = (me, tid) => ({ tid: tid || "k2", trip: { name: "Spring trip" }, days: DAYS, people: PEOPLE, role: "kid", me, redraw() {} });
const lastW = () => writes[writes.length - 1].val;
let kel;
{
  T.stop(); listens.length = 0; offs.length = 0; writes.length = 0;
  kel = mkEl(); W.renderTripMoney(kel, C0("mom", "k1"));
  const cats = {}; T.STARTERS.forEach((s, i) => { cats[s[0]] = { name: s[2], emoji: s[1], plan: 0, order: i }; });
  fire("trips/money/k1", { cats }); fire("trips/spend/k1", null);
  ok("Mom, off: one line and 'Turn on for this trip' at the bottom", /Kids' spending money/.test(kel.innerHTML) && /Turn on for this trip/.test(kel.innerHTML) && kel.innerHTML.lastIndexOf("Kids' spending money") > kel.innerHTML.indexOf("Spent of planned"));
  ok("off reads nothing extra (only trips/money/k1 + trips/spend/k1) and writes nothing", live().map(l => l.path).sort().join() === "trips/money/k1,trips/spend/k1" && writes.length === 0, live().map(l => l.path));
  ok("off: no wants, no amounts, no Bought on the page", !/Things .* wants|Bought|Money to spend/.test(kel.innerHTML));
  W.renderTripMoney(kel, C0("dad", "k1"));
  ok("Dad, off: no kids' section at all", !/Kids' spending money/.test(kel.innerHTML));
  ok("Dad can't turn it on", W.tpmKidsOn(true) === false && writes.length === 0);
  ok("while off, the kids' taps write nothing", W.tpmKAmt("ava", "50") === false && W.tpmKElse("ava") === false && writes.length === 0);
  W.renderTripMoney(kel, C0("mom", "k1"));
  ok("Mom: Turn on = ONE write, kidsOn:true only", W.tpmKidsOn(true) === true && writes.length === 1 && JSON.stringify(writes[0].val) === JSON.stringify({ "trips/money/k1/kidsOn": true }), writes);
  ok("on: the kids' listeners start (trips/env/k1 + trips/wants/k1)", live().map(l => l.path).sort().join() === "trips/env/k1,trips/money/k1,trips/spend/k1,trips/wants/k1", live().map(l => l.path));
  ok("loading until they arrive", /Loading…/.test(kel.innerHTML));
  fire("trips/env/k1", null); fire("trips/wants/k1", null);
  ok("a card per kid, no amount suggested", /<b>Ava<\/b> <small>— no amount yet/.test(kel.innerHTML) && /<b>Ben<\/b>/.test(kel.innerHTML) && /<b>Cora<\/b>/.test(kel.innerHTML) && !/<b>Mom<\/b>/.test(kel.innerHTML) && !/value="\d/.test(kel.innerHTML.slice(kel.innerHTML.indexOf("tpm-kids"))));
  ok("kids' buys count in Souvenirs unless Mom picks", T.kidsCat() === "souvenirs" && /tpm-chip sm on" onclick="tpmKidsCat\(&quot;souvenirs&quot;\)/.test(kel.innerHTML));
  writes.length = 0;
  W.tpmKidsOn(false);
  ok("Turn off = ONE write kidsOn:false — nothing deleted", writes.length === 1 && JSON.stringify(writes[0].val) === JSON.stringify({ "trips/money/k1/kidsOn": false }));
  ok("off again: kids' listeners dropped, everything hidden", live().map(l => l.path).sort().join() === "trips/money/k1,trips/spend/k1" && /Turn on for this trip/.test(kel.innerHTML) && !/Ava/.test(kel.innerHTML));
  W.tpmKidsOn(true); fire("trips/env/k1", null); fire("trips/wants/k1", null);
}

console.log("\n# 🧒 amounts and Things I want (Mom / Dad)");
{
  writes.length = 0;
  W.tpmKAmt("ava", "$50");
  ok("an amount = ONE path trips/env/k1/ava/amt", writes.length === 1 && JSON.stringify(writes[0].val) === JSON.stringify({ "trips/env/k1/ava/amt": 50 }));
  W.tpmKCard("ava", true);
  ok("the gift-card tick = ONE path …/card", JSON.stringify(lastW()) === JSON.stringify({ "trips/env/k1/ava/card": true }));
  ok("only kids on this trip get an amount", W.tpmKAmt("mom", "5") === false && W.tpmKAmt("zed", "5") === false && writes.length === 2);
  W.tpmKAmt("ben", "40");
  fields["tpm-kw-t-ava"] = "Ears"; fields["tpm-kw-p-ava"] = "18";
  const w1 = W.tpmKWAdd("ava");
  ok("add a want = ONE record {t, price, by}", JSON.stringify(lastW()) === JSON.stringify({ ["trips/wants/k1/ava/" + w1]: { t: "Ears", by: "mom", price: 18 } }), lastW());
  fields["tpm-kw-t-ava"] = "Big set"; fields["tpm-kw-p-ava"] = "";
  const w2 = W.tpmKWAdd("ava"); delete fields["tpm-kw-t-ava"]; delete fields["tpm-kw-p-ava"];
  ok("a want with no price guess has no price", JSON.stringify(lastW()["trips/wants/k1/ava/" + w2]) === JSON.stringify({ t: "Big set", by: "mom" }));
  W.tpmKW("ava", w2, "price", "30");
  ok("change a price = ONE path …/price", JSON.stringify(lastW()) === JSON.stringify({ ["trips/wants/k1/ava/" + w2 + "/price"]: 30 }));
  W.renderTripMoney(kel, C0("dad", "k1"));
  fields["tpm-kw-t-ben"] = "Pin";
  const w3 = W.tpmKWAdd("ben"); delete fields["tpm-kw-t-ben"];
  ok("Dad can add one too (by dad)", lastW()["trips/wants/k1/ben/" + w3].by === "dad");
  const n = writes.length; W.tpmKWDel("ben", w3);
  ok("delete a want = ONE null", writes.length === n + 1 && lastW()["trips/wants/k1/ben/" + w3] === null);
  ok("each kid's line: $50 · spent $0 · $50 left", /<b>Ava<\/b> — \$50 · spent \$0 · \$50 left/.test(kel.innerHTML));
  ok("💤 sleep on it on the $30 want ($30 > half of $50), not on the $18 one", (kel.innerHTML.match(/💤 sleep on it/g) || []).length === 1 && kel.innerHTML.indexOf("💤") > kel.innerHTML.indexOf('value="Big set"'));
  ok("Dad sees no 'fine' (that's Mom's)", !/tpmKFine/.test(kel.innerHTML) && W.tpmKFine("ava", w2) === false);
  W.renderTripMoney(kel, C0("mom", "k1"));
  W.tpmKFine("ava", w2);
  ok("Mom's 'fine' = ONE path wait:false, and the tag goes", JSON.stringify(lastW()) === JSON.stringify({ ["trips/wants/k1/ava/" + w2 + "/wait"]: false }) && !/💤/.test(kel.innerHTML));
  W.tpmKFine("ava", w2);
  ok("tap '✓ fine' again → the tag comes back (wait removed)", lastW()["trips/wants/k1/ava/" + w2 + "/wait"] === null && /💤 sleep on it/.test(kel.innerHTML));
  T.state()._w = { w1, w2 };
}

console.log("\n# 🧒 Bought: one update, Undo removes both");
{
  const { w1, w2 } = T.state()._w;
  writes.length = 0;
  W.tpmKBuy("ava", w1);
  ok("tap Bought → asks the real price, pre-filled with the guess; nothing written yet", T.state().sheet === "kbuy" && /What did it really cost/.test(kel.innerHTML) && /id="tpm-kb-amt"[^>]*value="18"/.test(kel.innerHTML) && writes.length === 0);
  const id = W.tpmKBuySave();
  const up = writes.length === 1 ? writes[0].val : {};
  ok("✓ Bought = exactly ONE update", writes.length === 1 && id === w1);
  ok("… holding the want's got, ONE spend entry and the kid's paid copy — nothing else", Object.keys(up).sort().join() === ["trips/env/k1/ava/paid/" + w1, "trips/spend/k1/" + w1, "trips/wants/k1/ava/" + w1 + "/got"].sort().join(), Object.keys(up));
  ok("the spend entry is {amt, cat: Souvenirs, day, by, kid, note: the want's words}", JSON.stringify(up["trips/spend/k1/" + w1]) === JSON.stringify({ amt: 18, cat: "souvenirs", day: TODAY, by: "mom", kid: "ava", note: "Ears" }), up["trips/spend/k1/" + w1]);
  ok("got = today, paid copy = 18", up["trips/wants/k1/ava/" + w1 + "/got"] === TODAY && up["trips/env/k1/ava/paid/" + w1] === 18);
  ok("Ava's line: $50 · spent $18 · $32 left", /<b>Ava<\/b> — \$50 · spent \$18 · \$32 left/.test(kel.innerHTML), (kel.innerHTML.match(/<b>Ava<\/b>[^<]*/) || [])[0]);
  ok("a bought want can't be bought twice", W.tpmKBuy("ava", w1) === false && writes.length === 1);
  ok("the $30 want still has 💤 ($30 > half of the $32 left), the bought one has none", (kel.innerHTML.match(/💤 sleep on it/g) || []).length === 1 && !/value="Ears"/.test(kel.innerHTML) && /✓ Ears/.test(kel.innerHTML));
  const n = writes.length;
  W.tpmKUndo(w1);
  ok("↩ Undo = ONE update removing the spend entry, the paid copy and got", writes.length === n + 1 && JSON.stringify(lastW()) === JSON.stringify({ ["trips/spend/k1/" + w1]: null, ["trips/env/k1/ava/paid/" + w1]: null, ["trips/wants/k1/ava/" + w1 + "/got"]: null }), lastW());
  ok("… the want is back on the list and Ava has $50 left", !T.state().wants.ava[w1].got && T.state().wants.ava[w1].t === "Ears" && /\$50 left/.test(kel.innerHTML));
  W.tpmKBuy("ava", w1); fields["tpm-kb-amt"] = "19.5"; W.tpmKBuySave(); delete fields["tpm-kb-amt"];
  ok("the real price wins over the guess", T.state().spend[w1].amt === 19.5 && T.state().env.ava.paid[w1] === 19.5);
  W.tpmKElse("ben");
  ok("＋ Bought something else opens the same sheet with a 'What was it?' box", T.state().sheet === "kbuy" && /What was it\?/.test(kel.innerHTML));
  fields["tpm-kb-t"] = "Pin"; fields["tpm-kb-amt"] = "15";
  const n2 = writes.length, sid = W.tpmKBuySave(); delete fields["tpm-kb-t"]; delete fields["tpm-kb-amt"];
  ok("… = ONE update: the spend entry + Ben's paid copy, no want", writes.length === n2 + 1 && Object.keys(lastW()).sort().join() === ["trips/env/k1/ben/paid/" + sid, "trips/spend/k1/" + sid].join() && lastW()["trips/spend/k1/" + sid].kid === "ben" && lastW()["trips/spend/k1/" + sid].note === "Pin");
  ok("Ben's line: $40 · spent $15 · $25 left", /<b>Ben<\/b> — \$40 · spent \$15 · \$25 left/.test(kel.innerHTML));
  ok("an amount of 0 is not saved", (() => { W.tpmKElse("ben"); fields["tpm-kb-amt"] = "0"; const r = W.tpmKBuySave(); delete fields["tpm-kb-amt"]; W.tpmClose(); return r === false; })() && writes.length === n2 + 1);
  W.tpmKidsCat("other");
  ok("Mom picks the kids' kind → kidsCat written, the next buy goes there", JSON.stringify(lastW()) === JSON.stringify({ "trips/money/k1/kidsCat": "other" }) && T.kidsCat() === "other");
  W.tpmKElse("cora"); fields["tpm-kb-t"] = "Balloon"; fields["tpm-kb-amt"] = "12";
  const cid = W.tpmKBuySave(); delete fields["tpm-kb-t"]; delete fields["tpm-kb-amt"];
  ok("… Cora's buy: cat other", T.state().spend[cid].cat === "other");
  W.tpmKAmt("cora", "10");
  ok("going over is shown calmly: '$2 past', no red", /<b>Cora<\/b> — \$10 · spent \$12 · <span class="tpm-past">\$2 past<\/span>/.test(kel.innerHTML));
  W.tpmKidsCat("souvenirs");
  // family totals: kids' buys count once
  const s = T.sums(T.cats(), T.entries(), DAYS, TODAY);
  ok("kids' spending counts in the family totals exactly once ($19.50 + $15 + $12 = $46.50)", s.spent === 46.5 && s.byCat.souvenirs === 34.5 && s.byCat.other === 12, plain(s));
  ok("… and shows once in the spending list ('for Ava')", (kel.innerHTML.match(/tpmEdit\(/g) || []).length === 3 && /for Ava/.test(kel.innerHTML));
  ok("the paid copies match the spend entries", T.paidSum(T.state().env.ava) === T.kidSpent(T.entries(), "ava") && T.paidSum(T.state().env.ben) === T.kidSpent(T.entries(), "ben"));
  // the regular edit sheet keeps the kid's copy in step
  W.tpmEdit(sid); W.tpmF("amt", "16"); W.tpmEditSave();
  ok("changing a kid's buy in the edit sheet updates its paid copy in the same update", JSON.stringify(lastW()["trips/env/k1/ben/paid/" + sid]) === "16" && lastW()["trips/spend/k1/" + sid].amt === 16 && Object.keys(lastW()).length === 2);
  W.tpmEdit(w1); W.tpmEditDel();
  ok("deleting a kid's buy there un-buys it fully (entry, copy, got)", JSON.stringify(lastW()) === JSON.stringify({ ["trips/spend/k1/" + w1]: null, ["trips/env/k1/ava/paid/" + w1]: null, ["trips/wants/k1/ava/" + w1 + "/got"]: null }) && !T.state().wants.ava[w1].got);
  ok("a bought want can't be deleted from the list (↩ Undo first)", (() => { W.tpmKBuy("ava", w1); W.tpmKBuySave(); return W.tpmKWDel("ava", w1) === false; })());
}

console.log("\n# 🧒 sleep on it: the edge");
{
  ok("exactly half of what's left → no tag", T.sleepy({ t: "x", price: 16 }, 32) === false);
  ok("a cent over half → 💤", T.sleepy({ t: "x", price: 16.01 }, 32) === true);
  ok("Mom said fine → no tag; bought → no tag; no price → no tag", T.sleepy({ price: 30, wait: false }, 32) === false && T.sleepy({ price: 30, got: "2027-03-10" }, 32) === false && T.sleepy({ t: "x" }, 32) === false);
  ok("nothing left → any priced want gets the tag", T.sleepy({ price: 1 }, 0) === true && T.sleepy({ price: 1 }, -5) === true);
  ok("kids' balances worked out fresh: spent only from entries with kid set", T.kidSpent([{ amt: 5, kid: "ava" }, { amt: 7 }, { amt: 2.25, kid: "ava" }, { amt: 9, kid: "ben" }], "ava") === 7.25);
}

console.log("\n# 🧒 the kid's own page");
let kv;
{
  T.stop(); listens.length = 0; offs.length = 0; writes.length = 0;
  kv = mkEl();
  W.renderTripMoney(kv, CK("ava"));
  ok("a kid reads ONLY trips/money/k2/kidsOn at first", live().map(l => l.path).join() === "trips/money/k2/kidsOn", live().map(l => l.path));
  ok("nothing drawn while it loads", kv.innerHTML === "");
  fire("trips/money/k2/kidsOn", null);
  ok("option off → draws nothing, reads nothing more", kv.innerHTML === "" && live().length === 1);
  fire("trips/money/k2/kidsOn", true);
  ok("on → reads only its own env and wants (never trips/spend, the plan, or another kid)", live().map(l => l.path).sort().join() === "trips/env/k2/ava,trips/money/k2/kidsOn,trips/wants/k2/ava", live().map(l => l.path));
  fire("trips/env/k2/ava", { paid: {} }); fire("trips/wants/k2/ava", null);
  ok("on but no amount for this kid → draws nothing", kv.innerHTML === "");
  fire("trips/env/k2/ava", { amt: 50, card: true, paid: { w1: 18 } });
  fire("trips/wants/k2/ava", { w1: { t: "Ears", price: 18, got: "2027-03-10", by: "ava" }, w2: { t: "Big set", price: 30, by: "ava" }, w3: { t: "Pin", price: 10, by: "mom" } });
  const h = kv.innerHTML;
  ok("big 'You have $32 left' (from its own paid copy)", /You have \$32 left/.test(h) && /on your gift card/.test(h), h.slice(0, 300));
  ok("Things I want: the un-bought ones, 💤 on the $30 one only", /Things I want/.test(h) && /Big set/.test(h) && /Pin/.test(h) && (h.match(/💤 sleep on it/g) || []).length === 1);
  ok("Things I got: Ears $18", /Things I got/.test(h) && /✓ Ears<\/span><b>\$18/.test(h));
  ok("no family plan, no family spending, no ＋ $, no Bought, no other kid", !/＋ \$|Spent of planned|Left to spend today|Before we go|Food by place|Spending|Souvenirs|Bought|Ben|Cora|Kids' spending money|tpmK[A-Z]/.test(h));
  W.tpmMyOpen("w2");
  ok("tap a want → 'If you get this you'd have $2 left'", /If you get this you'd have \$2 left/.test(kv.innerHTML));
  W.tpmMyOpen("w2"); W.tpmMyOpen("w3");
  ok("… and the $10 one → $22 left", /you'd have \$22 left/.test(kv.innerHTML));
  writes.length = 0;
  fields["tpm-my-t"] = "Hat"; fields["tpm-my-p"] = "12";
  const nid = W.tpmMyAdd(); delete fields["tpm-my-t"]; delete fields["tpm-my-p"];
  ok("the kid adds a want = ONE record under its own wants {t, price, by: me}", writes.length === 1 && JSON.stringify(writes[0].val) === JSON.stringify({ ["trips/wants/k2/ava/" + nid]: { t: "Hat", by: "ava", price: 12 } }) && /Hat/.test(kv.innerHTML), writes);
  W.tpmMyEdit("w2"); fields["tpm-my-et"] = "Small set"; fields["tpm-my-ep"] = "14";
  W.tpmMySave("w2"); delete fields["tpm-my-et"]; delete fields["tpm-my-ep"];
  ok("the kid changes its own want = ONE update of t + price", writes.length === 2 && JSON.stringify(writes[1].val) === JSON.stringify({ "trips/wants/k2/ava/w2/t": "Small set", "trips/wants/k2/ava/w2/price": 14 }));
  ok("… and the 💤 goes ($14 is not over half of $32)", !/💤/.test(kv.innerHTML));
  W.tpmMyDel("w3");
  ok("the kid takes a want off = ONE null", writes.length === 3 && JSON.stringify(writes[2].val) === JSON.stringify({ "trips/wants/k2/ava/w3": null }));
  const n = writes.length;
  const refused = [
    { "trips/wants/k2/ava/w2/got": "2027-03-10" },                          // mark bought
    { "trips/wants/k2/ava/w2/wait": false },                                // dismiss the tag
    { "trips/wants/k2/ava/w1/t": "Ears!" },                                 // change a bought one
    { "trips/wants/k2/ava/w1": null },                                      // remove a bought one
    { "trips/wants/k2/ava/zz": { t: "x", by: "ava", got: "2027-03-10" } },   // a new one already bought
    { "trips/wants/k2/ava/zz": { t: "x", by: "mom" } },                      // pretend to be Mom
    { "trips/wants/k2/ben/zz": { t: "x", by: "ava" } },                      // another kid's list
    { "trips/spend/k2/zz": { amt: 1, cat: "souvenirs", day: TODAY, by: "ava", kid: "ava" } },
    { "trips/env/k2/ava/amt": 500 }, { "trips/env/k2/ava/paid/w2": 0 },
    { "trips/money/k2/kidsOn": false }, { "trips/wants/k1/ava/zz": { t: "x", by: "ava" } },
    { "trips/wants/k2/ava/zz": { t: "ok", by: "ava" }, "trips/wants/k2/ava/w2/got": TODAY }];   // one bad path spoils the lot
  ok("the kid's put refuses everything outside its own un-bought wants (got, wait, others, spend, env, money)", refused.every(u => T.put(u) === false) && writes.length === n, refused.filter(u => T.put(u) !== false));
  ok("the kid can never mark bought (the grown-up taps refuse)", W.tpmKBuy("ava", "w2") === false && W.tpmKElse("ava") === false && W.tpmKBuySave() === false && W.tpmKUndo("w1") === false && W.tpmKidsOn(false) === false && W.tpmKAmt("ava", "999") === false && writes.length === n);
  fire("trips/money/k2/kidsOn", false);
  ok("Mom turns it off → the kid's page empties and its env / wants listeners drop", kv.innerHTML === "" && live().map(l => l.path).join() === "trips/money/k2/kidsOn");
  ok("… and the kid can write nothing while it's off", T.put({ "trips/wants/k2/ava/zz": { t: "x", by: "ava" } }) === false && writes.length === n);
  // another kid on the same device sees only their own
  W.renderTripMoney(kv, CK("ben"));
  fire("trips/money/k2/kidsOn", true);
  ok("Ben's page reads only Ben's env and wants", live().map(l => l.path).sort().join() === "trips/env/k2/ben,trips/money/k2/kidsOn,trips/wants/k2/ben" && !live().some(l => /ava/.test(l.path)));
  ok("not a kid: role kid with me = mom / dad / a grown-up → nothing drawn, nothing read", (() => { const e = mkEl(); listens.length = 0; W.renderTripMoney(e, CK("mom")); W.renderTripMoney(e, CK("dad")); W.renderTripMoney(e, Object.assign(CK("x"), { people: [{ id: "x", name: "X", kind: "dad" }] })); return e.innerHTML === "" && listens.length === 0; })());
  T.stop();
}

console.log("\n# 🧒 stars are not touched");
{
  ok("the Star Bank's banking function is never called", bankCalls.length === 0);
  ok("the file never names it, nor stars → trip dollars", !/bankDirect|starBank|\bstars?:/.test(SRC.replace(/\/\/.*$/gm, "")));
}

// ── ✂️ Split one receipt across kinds (TPM_SPLIT) and ⛽ the Drive page's gas door (TPM_GAS) — her yes 2026-12-01 ──────────────
const fullCats = () => { const c = {}; T.STARTERS.forEach((s, i) => { c[s[0]] = Object.assign({ name: s[2], emoji: s[1], plan: 0, order: i }, s[3]); }); return c; };
const upOf = w => (w ? Object.keys(w.val) : []);

console.log("\n# ✂️ split: the parts must add up");
let sel, gIds;
{
  T.stop(); listens.length = 0; offs.length = 0; writes.length = 0;
  sel = mkEl(); W.renderTripMoney(sel, C0("mom", "sp1"));
  fire("trips/money/sp1", { cats: fullCats() }); fire("trips/spend/sp1", null);
  W.tpmAdd();
  ok("the ＋ $ sheet offers ✂️ Split", /onclick="tpmSplit\(\)">✂️ Split/.test(sel.innerHTML));
  ok("✂️ Split with no amount typed → stays on the sheet, nothing written", W.tpmSplit() === false && T.state().sheet === "add" && writes.length === 0);
  fields["tpm-amt"] = "100";
  ok("type $100, tap ✂️ Split → the split sheet, Left to place: $100", W.tpmSplit() === true && T.state().sheet === "split" && /✂️ Split \$100/.test(sel.innerHTML) && /Left to place: <b>\$100<\/b>/.test(sel.innerHTML));
  delete fields["tpm-amt"];
  fields["tpm-sp-amt"] = "60"; W.tpmSpPick("groceries"); delete fields["tpm-sp-amt"];
  ok("$60 + 🛒 Groceries → one part, Left to place: $40", T.spLeft() === 40 && /Left to place: <b>\$40<\/b>/.test(sel.innerHTML) && /<b>\$60<\/b> 🛒 Groceries/.test(sel.innerHTML));
  fields["tpm-sp-amt"] = "50";
  ok("a part bigger than what's left is refused", W.tpmSpPick("gas") === false && T.state().sp.parts.length === 1);
  delete fields["tpm-sp-amt"];
  ok("Save with one part is refused (a split needs two)", W.tpmSpSave() === false && writes.length === 0);
  W.tpmSpPick("gas");
  ok("amount left empty + tap ⛽ Gas = the rest ($40) in one tap", T.state().sp.parts.length === 2 && T.state().sp.parts[1].amt === 40 && T.spLeft() === 0 && /✓ All \$100 placed/.test(sel.innerHTML));
  ok("once it's all placed: no more parts, the amount box goes away", W.tpmSpPick("snacks") === false && !/id="tpm-sp-amt"/.test(sel.innerHTML) && /Save 2 parts/.test(sel.innerHTML));
  ok("nothing is written while she splits", writes.length === 0);
  W.tpmSpDel(1);
  ok("🗑 takes a part off (the $40 is back to place)", T.state().sp.parts.length === 1 && T.spLeft() === 40);
  fields["tpm-sp-amt"] = "15"; W.tpmSpPick("snacks"); delete fields["tpm-sp-amt"];
  fields["tpm-sp-amt"] = "5"; W.tpmSpPick("snacks"); delete fields["tpm-sp-amt"];
  ok("two parts of the same kind become one part ($20 snacks)", T.state().sp.parts.length === 2 && T.state().sp.parts[1].amt === 20 && T.spLeft() === 20);
  ok("Save while $20 is still to place is refused", W.tpmSpSave() === false && writes.length === 0);
  W.tpmSpDel(1); W.tpmSpPick("gas");
}

console.log("\n# ✂️ split: ONE update, one entry per part, a shared grp");
{
  writes.length = 0;
  gIds = W.tpmSpSave();
  const up = writes.length === 1 ? writes[0].val : {}, keys = Object.keys(up), recs = keys.map(k => up[k]);
  ok("Save = exactly ONE update with one entry per part", writes.length === 1 && keys.length === 2 && keys.every(k => k.indexOf("trips/spend/sp1/") === 0) && gIds.length === 2, keys);
  ok("the parts: $60 Groceries + $40 Gas, adding up to the $100", recs.map(r => r.amt + ":" + r.cat).join() === "60:groceries,40:gas" && recs.reduce((s, r) => s + r.amt, 0) === 100);
  ok("every part has the same grp, day (today) and by", !!recs[0].grp && recs.every(r => r.grp === recs[0].grp && r.day === TODAY && r.by === "mom"));
  ok("each part is {amt, cat, day, by, grp} — nothing else", recs.every(r => Object.keys(r).sort().join() === "amt,by,cat,day,grp"));
  ok("after saving: ✓ Saved $100 in 2 parts", T.state().sheet === "after" && /Saved \$100 in 2 parts/.test(sel.innerHTML));
  W.tpmWhereNew.call(null); // nothing typed → nothing
  W.tpmWhere("Corner market");
  ok("where → ONE update to every part", writes.length === 2 && upOf(writes[1]).length === 2 && gIds.every(id => writes[1].val["trips/spend/sp1/" + id + "/where"] === "Corner market"));
  W.tpmNote(" gas and snacks ");
  ok("note → ONE update to every part", writes.length === 3 && gIds.every(id => writes[2].val["trips/spend/sp1/" + id + "/note"] === "gas and snacks"));
  W.tpmUndo();
  ok("↩ Undo right after → ONE update removing every part", writes.length === 4 && upOf(writes[3]).length === 2 && gIds.every(id => writes[3].val["trips/spend/sp1/" + id] === null) && gIds.every(id => !T.state().spend[id]));
}

console.log("\n# ✂️ split: each part counted once, changed alone");
{
  writes.length = 0;
  W.tpmAdd(); fields["tpm-amt"] = "100"; W.tpmSplit(); delete fields["tpm-amt"];
  fields["tpm-sp-amt"] = "60"; W.tpmSpPick("groceries"); delete fields["tpm-sp-amt"];
  W.tpmSpPick("gas"); gIds = W.tpmSpSave(); W.tpmWhere("Corner market"); W.tpmDone();
  W.tpmAdd(); fields["tpm-amt"] = "20"; const q = W.tpmPick("quick"); delete fields["tpm-amt"]; W.tpmWhere("Diner"); W.tpmDone();
  const C = T.cats(), E = T.entries(), s = T.sums(C, E, DAYS, TODAY);
  ok("total spent = $120 (the $100 receipt once + $20)", s.spent === 120 && s.on === 120, s.spent);
  ok("by kind: Groceries $60, Gas $40, Quick meals $20", s.byCat.groceries === 60 && s.byCat.gas === 40 && s.byCat.quick === 20);
  const L = T.leftToday(C, E, DAYS, TODAY);
  ok("left today counts $120 spent today", L.phase === "on" && L.spentToday === 120);
  const P = T.byPlace(C, E);
  ok("food by place: only the food part ($60 at Corner market), then the Diner", P.map(x => x.where + ":" + x.amt + ":" + x.n).join() === "Corner market:60:1,Diner:20:1", P);
  const Y = T.byDay(C, E, DAYS);
  ok("by day: $120, food $80", Y.length === 1 && Y[0].amt === 120 && Y[0].food === 80);
  ok("the Spending list shows each part as its own row, marked ✂️", (sel.innerHTML.match(/part of a split/g) || []).length === 2);
  writes.length = 0;
  W.tpmEdit(gIds[1]); fields["tpm-e-amt"] = "45"; W.tpmEditSave(); delete fields["tpm-e-amt"];
  ok("changing one part = ONE path, that part only (its grp kept)", writes.length === 1 && upOf(writes[0]).join() === "trips/spend/sp1/" + gIds[1] && writes[0].val["trips/spend/sp1/" + gIds[1]].amt === 45 && !!writes[0].val["trips/spend/sp1/" + gIds[1]].grp && T.state().spend[gIds[0]].amt === 60);
  W.tpmEdit(gIds[0]); W.tpmEditDel();
  ok("deleting one part = ONE null, the other part stays", writes.length === 2 && upOf(writes[1]).join() === "trips/spend/sp1/" + gIds[0] && writes[1].val["trips/spend/sp1/" + gIds[0]] === null && !!T.state().spend[gIds[1]]);
  ok("a one-kind save still has no grp", !("grp" in T.state().spend[q]));
}

console.log("\n# ✂️ split: the 📸 reader's lines are only a start");
{
  const C = [{ id: "groceries" }, { id: "gas" }, { id: "snacks" }];
  let r = T.rcParse('{"store":"Corner market","total":100,"kind":"groceries","parts":[{"kind":"groceries","amt":50},{"kind":"gas","amt":40},{"kind":"groceries","amt":"10"},{"kind":"pool","amt":5},{"kind":"snacks","amt":0}]}', C, TODAY);
  ok("parts: one per kind (merged), unknown kinds and $0 dropped", JSON.stringify(plain(r.parts)) === JSON.stringify([{ amt: 60, cat: "groceries" }, { amt: 40, cat: "gas" }]), plain(r));
  r = T.rcParse('{"total":30,"parts":[{"kind":"gas","amt":30}]}', C, TODAY);
  ok("one kind only → no parts offered", r.amt === 30 && !("parts" in r));
  r = T.rcParse('{"parts":[{"kind":"gas","amt":30},{"kind":"snacks","amt":4.5}]}', C, TODAY);
  ok("no total printed → the parts' sum is the amount", r.amt === 34.5 && r.parts.length === 2);
  ok("the ask now includes parts", /"parts"/.test(T.rcPrompt(C)) && /two or more different kinds/.test(T.rcPrompt(C)));
  // in the sheet
  const calls = [];
  let reply = '{"store":"Corner market","date":"2027-03-09","total":100,"kind":"groceries","parts":[{"kind":"groceries","amt":70},{"kind":"gas","amt":30}]}';
  ctx.fetch = async () => { calls.push(1); return { ok: true, status: 200, json: async () => ({ content: [{ type: "text", text: reply }] }) }; };
  ctx.kitCapKey = () => "sk-test-made-up";
  writes.length = 0;
  W.tpmAdd();
  await W.tpmRcpt({ files: [{ name: "r.jpg", type: "image/jpeg", size: 1000 }] });
  ok("the read writes nothing, says it found 2 kinds, lights ✂️ Split", calls.length === 1 && writes.length === 0 && /looks like 2 kinds/.test(sel.innerHTML) && /tpm-link guess" onclick="tpmSplit\(\)"/.test(sel.innerHTML));
  W.tpmSplit();
  ok("✂️ Split starts with the receipt's parts — still nothing written", T.state().sp.parts.map(p => p.amt + ":" + p.cat).join() === "70:groceries,30:gas" && /From the receipt/.test(sel.innerHTML) && writes.length === 0);
  W.tpmSpDel(1); W.tpmSpBack();
  ok("↩ Back → the ＋ $ sheet, the amount still there, nothing written", T.state().sheet === "add" && T.state().amt === "100" && writes.length === 0);
  W.tpmSplit();
  W.tpmSpDel(1); W.tpmSpPick("snacks");
  const ids = W.tpmSpSave(), up = writes.length === 1 ? writes[0].val : {};
  ok("her tap saves: ONE update, the receipt's day and store on every part", writes.length === 1 && ids.length === 2 && ids.every(id => up["trips/spend/sp1/" + id].day === "2027-03-09" && up["trips/spend/sp1/" + id].where === "Corner market") && up["trips/spend/sp1/" + ids[1]].cat === "snacks");
  W.tpmDone();
  // parts that come to more than the whole
  reply = '{"total":50,"parts":[{"kind":"groceries","amt":40},{"kind":"gas","amt":30}]}';
  W.tpmAdd(); await W.tpmRcpt({ files: [{ name: "r.jpg", type: "image/jpeg", size: 1000 }] }); W.tpmSplit();
  writes.length = 0;
  ok("parts over the whole: shown calmly, Save refused", T.spLeft() === -20 && /\$20 more than the whole/.test(sel.innerHTML) && W.tpmSpSave() === false && writes.length === 0);
  W.tpmClose();
  ok("✕ closes it and nothing was written", T.state().sheet === null && T.state().sp === null && writes.length === 0);
}

console.log("\n# ✂️ split: dry-run writes nothing");
{
  dryRun = true; writes.length = 0;
  W.tpmAdd(); fields["tpm-amt"] = "10"; W.tpmSplit(); delete fields["tpm-amt"];
  fields["tpm-sp-amt"] = "3.33"; W.tpmSpPick("snacks"); delete fields["tpm-sp-amt"];
  fields["tpm-sp-amt"] = "3.33"; W.tpmSpPick("groceries"); delete fields["tpm-sp-amt"]; W.tpmSpPick("other");
  ok("to the cent: $3.33 + $3.33 + the rest = $3.34, all placed", T.state().sp.parts.map(p => p.amt).join() === "3.33,3.33,3.34" && T.spLeft() === 0);
  const ids = W.tpmSpSave();
  ok("dry-run: Save writes nothing to the database (the page still shows it)", writes.length === 0 && ids.length === 3 && ids.every(id => !!T.state().spend[id]));
  W.tpmUndo();
  ok("… and Undo writes nothing either", writes.length === 0 && ids.every(id => !T.state().spend[id]));
  dryRun = false;
  T.stop();
}

console.log("\n# ⛽ tripMoneyGas: the Drive page sets the gas plan");
{
  ok("the Gas starter carries gas:true (and only it)", T.STARTERS.filter(s => s[3].gas).map(s => s[0]).join() === "gas");
  const el = mkEl(); T.stop(); listens.length = 0; writes.length = 0;
  W.renderTripMoney(el, C0("mom", "st1")); fire("trips/money/st1", null); fire("trips/spend/st1", null); W.tpmStarter();
  ok("Start with the usual kinds writes gas:true on the Gas row only", Object.keys(writes[0].val).filter(k => writes[0].val[k].gas).join() === "trips/money/st1/cats/gas");
  T.stop(); listens.length = 0; offs.length = 0; writes.length = 0; onces.length = 0;
  const go = async (tid, amt, role) => { let got = "no cb"; const r = await W.tripMoneyGas(tid, amt, v => { got = v; }, role); return got === r ? r : "cb " + got + " / return " + r; };
  // 1. a kind flagged gas:true wins over one named Gas
  onceData["trips/money/g1/cats"] = { fuel: { name: "Fuel", emoji: "⛽", plan: 0, order: 3, gas: true }, g2: { name: "Gas", order: 1 } };
  let r = await go("g1", 181.6);
  ok("finds the kind flagged gas:true → cb(true), ONE update of its plan (whole dollars)", r === true && writes.length === 1 && JSON.stringify(writes[0].val) === JSON.stringify({ "trips/money/g1/cats/fuel/plan": 182 }), writes.map(w => w.val));
  ok("read trips/money/<tid>/cats ONCE and started NO listener", onces.join() === "trips/money/g1/cats" && listens.length === 0);
  // 2. one named Gas (no flag) → flagged
  onceData["trips/money/g2/cats"] = { a: { name: " gas ", order: 0 }, b: { name: "Gas money", order: 1 } };
  r = await go("g2", "$1,200");
  ok("no flag: the kind named Gas gets the plan AND the flag, in ONE update ('$1,200' reads as 1200)", r === true && writes.length === 2 && JSON.stringify(writes[1].val) === JSON.stringify({ "trips/money/g2/cats/a/plan": 1200, "trips/money/g2/cats/a/gas": true }), writes[1] && writes[1].val);
  // 3. none → adds ⛽ Gas at the end
  onceData["trips/money/g3/cats"] = { x: { name: "Food", order: 4 }, gone: null };
  r = await go("g3", 0);
  ok("no gas kind: adds ⛽ Gas {plan, order at the end, gas:true} (a $0 plan is fine)", r === true && JSON.stringify(writes[2].val) === JSON.stringify({ "trips/money/g3/cats/gas": { name: "Gas", emoji: "⛽", plan: 0, order: 5, gas: true } }), writes[2] && writes[2].val);
  // 4. the Money page never opened: nothing there at all
  r = await go("g4", 90);
  ok("a trip whose Money page was never opened: adds the Gas kind at order 0", r === true && JSON.stringify(writes[3].val) === JSON.stringify({ "trips/money/g4/cats/gas": { name: "Gas", emoji: "⛽", plan: 90, order: 0, gas: true } }));
  // 5. the id "gas" is taken by a renamed kind with no flag → a fresh id
  onceData["trips/money/g5/cats"] = { gas: { name: "Fuel", order: 0 } };
  r = await go("g5", 50);
  const k5 = Object.keys(writes[4].val)[0];
  ok("the 'gas' id taken by another name → the new kind gets its own id (nothing overwritten)", r === true && /^trips\/money\/g5\/cats\/c[a-z0-9]+$/.test(k5) && writes[4].val[k5].gas === true);
  ok("every write was ONE update under trips/money/<tid>/cats/", writes.length === 5 && writes.every(w => w.op === "update" && Object.keys(w.val).every(k => /^trips\/money\/g\d\/cats\//.test(k))));
  ok("no listener started by any of them", listens.length === 0);
  // refusals: nothing read, nothing written, cb(false)
  writes.length = 0; onces.length = 0;
  const bad = [["g1", -5], ["g1", NaN], ["g1", "abc"], ["g1", "-5"], ["g1", Infinity], ["g1", 200000], ["g1", null], ["g1", undefined], ["g1", {}], ["a/b", 10], ["", 10], [null, 10], ["a.b", 10]];
  const badR = []; for (const b of bad) badR.push(await go(b[0], b[1]));
  ok("bad amounts and bad trip ids → cb(false), nothing read or written", badR.every(x => x === false) && writes.length === 0 && onces.length === 0, badR);
  r = await go("g1", 100, "kid"); const r2 = await go("g1", 100, { role: "kid", me: "ava" });
  ok("a kid role (as text or as ctx) → cb(false), nothing read or written", r === false && r2 === false && writes.length === 0 && onces.length === 0);
  ok("mom / dad as the role are fine", (await go("g1", 100, "dad")) === true && (await go("g1", 101, { role: "mom" })) === true && writes.length === 2);
  writes.length = 0; onces.length = 0;
  const kv = mkEl(); W.renderTripMoney(kv, CK("ava", "g6"));
  ok("while a kid's money page is open here → refused", (await go("g1", 100)) === false && writes.length === 0 && onces.length === 0);
  T.stop(); listens.length = 0;
  dryRun = true;
  ok("dry-run → cb(false), nothing written", (await go("g1", 100)) === false && writes.length === 0);
  dryRun = false;
  onceFail = true;
  ok("the read fails (offline) → cb(false), nothing written", (await go("g1", 100)) === false && writes.length === 0);
  onceFail = false;
  // the Money page open for the same trip: the change shows at once, and still no new listener
  const mel = mkEl(); W.renderTripMoney(mel, C0("mom", "g7")); fire("trips/money/g7", { cats: fullCats() }); fire("trips/spend/g7", null);
  onceData["trips/money/g7/cats"] = fullCats(); const n = live().length;
  r = await go("g7", 240);
  ok("with the Money page open: ONE update of the flagged Gas plan, shown at once, no new listener", r === true && JSON.stringify(writes[writes.length - 1].val) === JSON.stringify({ "trips/money/g7/cats/gas/plan": 240 }) && T.state().money.cats.gas.plan === 240 && live().length === n && /⛽ Gas/.test(mel.innerHTML));
  ok("the file sets window.tripMoneyGas", typeof W.tripMoneyGas === "function");
  T.stop();
}


console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})();

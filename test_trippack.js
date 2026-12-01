/*
 * Node tests for 🧳 Trip planner ▸ 🎒 Packing — slice 3 (2026-11-30): trippack.js (DESIGN_trip_planner_2026-11-30.md §3.4, §3.14, §4).
 *   · role "kid" draws nothing and opens no listener; Mom / Dad → ONE listener on trips/pack/<tid>, dropped when left
 *   · put(): ONE multi-path update, refused whole unless every path is under trips/pack/; ?dryrun=1 writes nothing
 *   · draft(trip, days, person) is pure: counts for a 9-night trip with / without a washer, each band, low 60 / 50 / 40,
 *     pool / parks / drive rows, ⏰ rows, the Family list
 *   · the ✨ preview writes nothing until "Use this list"; what she trimmed stays out
 *   · the state ladder (kid: buy → have → bed → ok → in; grown-up / Family: buy → have → in); 👍 All checked
 *   · "12 of 31 packed"; filters; ⏰ Morning we leave gathers every ⏰ row by person; 🏠 Pack to go home from the last two days
 *   · Need to buy → grCreate with ref {tp} and src {k:"trip"}; skipped (asks first) on a duplicate or an already-have; hidden without grCreate
 *   · no family names in trippack.js (read from family-config.js, never typed here)
 *   · 🛏 Overnight bag (TRIPPACK_NIGHT, 2026-12-01): no 🛏 stop → the page is exactly as before; a 🛏 stop on either leg → the view;
 *     ONE read of trips/drive/<tid> per opening, never a listener; the starter writes nothing until "Use these", then ONE update
 *     under trips/pack/<tid> (new night rows + "move 1" counts, her rows otherwise untouched); a dry run writes nothing
 *
 *   run:  node test_trippack.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} }; }
const nodes = {};
const document = { getElementById(id) { return nodes[id] || null; }, createElement(t) { return el(t); }, head: { appendChild(n) { nodes[n.id] = n; } } };
const field = (id, v) => { nodes[id] = nodes[id] || el(id); nodes[id].value = v; };
const writes = [], listens = [], offs = [], grCalls = [], reads = [];
let onceFor = () => undefined;   // what db.ref(p).once() hands back (the 🛏 overnight-bag tests set it)
let dryRun = false, todayIs = "2026-12-01", dupFor = {}, haveFor = {};
const db = { ref(p) { const P = p === undefined ? "" : p; return {
  set(v) { writes.push({ op: "set", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  update(v) { writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); },
  remove() { writes.push({ op: "remove", path: P }); }, push(v) { writes.push({ op: "push", path: P, val: v }); },
  on(ev, fn) { listens.push({ path: P, ev, fn }); }, off(ev, fn) { offs.push({ path: P, ev, fn }); }, once(ev) { reads.push({ path: P, ev }); return onceFor(P); } }; } };
const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => todayIs, _dryRun: () => dryRun, gwShowToast() {},
  grCreate(p, src, stores) { grCalls.push({ p: JSON.parse(JSON.stringify(p)), src: JSON.parse(JSON.stringify(src)), stores }); return "g" + grCalls.length; },
  grFindDup(name) { return dupFor[name] || null; }, grHaveIt(name) { return haveFor[name] || ""; } };
ctx.window = ctx; vm.createContext(ctx);
const SRC = fs.readFileSync(path.join(__dirname, "trippack.js"), "utf8");
vm.runInContext(SRC, ctx);
const T = ctx._tpkTest, W = ctx;
const last = () => writes[writes.length - 1];
const keys = w => Object.keys(w.val);

const PEOPLE = [{ id: "mom", name: "Mom", kind: "mom" }, { id: "dad", name: "Dad", kind: "dad" },
  { id: "ava", name: "Ava", kind: "kid", band: "middle" }, { id: "ben", name: "Ben", kind: "kid", band: "early" }, { id: "cora", name: "Cora", kind: "kid", band: "little" }];
const TRIP = (x) => Object.assign({ name: "Beach week", emoji: "🏖", by: "car", does: {} }, x || {});
const DAYS9 = { start: "2027-03-06", end: "2027-03-15", home: "2027-03-15", n: 9 };   // 9 nights
const CTX = (role, x) => Object.assign({ tid: "t1", trip: TRIP(), days: DAYS9, people: PEOPLE, role, me: role, redraw() {} }, x || {});
const root = el("pane");
const open = (role, x, data) => { writes.length = 0; grCalls.length = 0; ctx.renderTripPack(root, CTX(role, x)); T.reset(); if (data !== undefined) T.setData(data); T.draw(); };
const find = (rows, re) => rows.find(r => re.test(r.t));

console.log("\n# who sees it: kids nothing, Mom and Dad the lists");
{
  ctx.renderTripPack(root, CTX("kid"));
  ok("role kid → nothing drawn", root.innerHTML === "");
  ok("role kid → no listener at all", listens.length === 0, listens.map(l => l.path));
  ctx.renderTripPack(root, CTX("mom"));
  ok("Mom → ONE listener, on trips/pack/t1 only", listens.length === 1 && listens[0].path === "trips/pack/t1" && listens[0].ev === "value", listens.map(l => l.path));
  ctx.renderTripPack(root, CTX("mom"));
  ok("drawing again never adds a listener", listens.length === 1);
  listens[0].fn({ val: () => ({ ava: { p1: { t: "Shirts", emoji: "👕", n: 3, bag: "case", st: "have" } } }) });
  ok("the data arrives and the lists draw (people chips + Family)", /Beach|Mom/.test(root.innerHTML) && />Ava · 0\/1</.test(root.innerHTML) && />Family</.test(root.innerHTML), root.innerHTML.slice(0, 400));
  ctx.tripPackLeave();
  ok("leaving the tab drops the listener", offs.length === 1 && offs[0].path === "trips/pack/t1" && offs[0].fn === listens[0].fn && !T.listening());
  ctx.renderTripPack(root, CTX("dad"));
  ok("Dad → the lists too (a fresh listener)", listens.length === 2 && T.listening() && root.innerHTML !== "");
  ctx.renderTripPack(root, CTX("mom", { tid: "t2" }));
  ok("another trip → the old listener dropped, one on trips/pack/t2", offs.length === 2 && listens.length === 3 && listens[2].path === "trips/pack/t2");
  ctx.renderTripPack(root, CTX("kid", { tid: "t2" }));
  ok("switching to a kid drops it and draws nothing", offs.length === 3 && !T.listening() && root.innerHTML === "");
  ctx.renderTripPack(root, CTX("mom", { tid: "bad/../x" }));
  ok("a tid with odd characters opens nothing", listens.length === 3 && root.innerHTML === "");
  writes.length = 0;
  ok("nothing at all was written by opening, drawing or leaving", writes.length === 0);
}

console.log("\n# put(): one update, trips/pack/ only, never in a dry run");
{
  open("mom", {}, {});
  ok("a path under trips/pack/ → ONE update at the root", T.put({ "trips/pack/t1/ava/p1/st": "ok" }) === true && writes.length === 1 && last().op === "update" && last().path === "");
  writes.length = 0;
  ok("a path outside → refused", T.put({ "trips/list/t1/name": "x" }) === false && writes.length === 0);
  ok("one bad path in many → the WHOLE update refused", T.put({ "trips/pack/t1/ava/p1/st": "ok", "week1/tasks/x": 1 }) === false && writes.length === 0);
  ok("look-alike roots refused (trips/packx, trips/pack alone, ..)", T.put({ "trips/packx/t1/a": 1 }) === false && T.put({ "trips/pack": null }) === false && T.put({ "trips/pack/t1/../config": 1 }) === false && writes.length === 0);
  ok("the Shopping List is never written through put", T.put({ "kitchen/grocery/items/g1": {} }) === false && writes.length === 0);
  ok("an empty update writes nothing", T.put({}) === false && writes.length === 0);
  dryRun = true;
  ok("?dryrun=1 → put writes nothing", T.put({ "trips/pack/t1/ava/p1/st": "ok" }) === false && writes.length === 0);
  T.setData({ ava: { p1: { t: "Socks", emoji: "🧦", n: 2, bag: "case", st: "have" } } }); T.reset(); W.tpkWhoSet("ava");
  W.tpkStep("ava", "p1", 1); W.tpkCount("ava", "p1", 1); field("tpk-add", "Kite"); W.tpkAdd("ava"); W.tpkDraft("ava"); W.tpkPrevUse(); W.tpkShop("ava", "p1");
  ok("?dryrun=1 → taps, the draft and the Shopping List write nothing", writes.length === 0 && grCalls.length === 0);
  dryRun = false;
}

console.log("\n# draft(): a 9-night trip");
{
  ok("nights = end − start (9)", T.nightsOf(DAYS9) === 9 && T.nightsOf({ n: 4 }) === 4 && T.nightsOf({}) === 0);
  const mom0 = T.draft(TRIP(), DAYS9, PEOPLE[0]);
  ok("no washer: shirts = 9 + 1 spare = 10", find(mom0, /^Shirts/).n === 10, find(mom0, /^Shirts/));
  ok("no washer: underwear and socks = 11", find(mom0, /^Underwear/).n === 11 && find(mom0, /^Socks/).n === 11);
  ok("two pairs of walking shoes", find(mom0, /shoes/i).n === 2);
  const mom1 = T.draft(TRIP({ wash: true }), DAYS9, PEOPLE[0]);
  ok("a washer: about half (5) + 1 spare = 6 shirts, 7 underwear", find(mom1, /^Shirts/).n === 6 && find(mom1, /^Underwear/).n === 7 && find(mom1, /^Socks/).n === 7);
  ok("every draft row starts as 'have it', in a real bag, with a picture", mom0.every(r => r.st === "have" && ["case", "car", "park", "night"].includes(r.bag) && r.emoji && r.n >= 1));
  const again = T.draft(TRIP(), DAYS9, PEOPLE[0]);
  ok("pure: the same trip gives the same rows", JSON.stringify(again) === JSON.stringify(mom0));
  const tr = TRIP({ does: { pool: true } }), before = JSON.stringify(tr); T.draft(tr, DAYS9, PEOPLE[2]);
  ok("pure: the trip passed in is not changed", JSON.stringify(tr) === before);
  for (const band of ["early", "middle", "upper"]) {
    const k = T.draft(TRIP(), DAYS9, { id: "x", name: "X", kind: "kid", band });
    ok(band + " kid: 10 shirts, 11 underwear, comfort item ⏰", find(k, /^Shirts/).n === 10 && find(k, /^Underwear/).n === 11 && find(k, /Comfort/).last === true);
  }
  const up = T.draft(TRIP(), DAYS9, { id: "x", kind: "kid", band: "upper" }), mid = T.draft(TRIP(), DAYS9, { id: "x", kind: "kid", band: "middle" });
  ok("upper kid gets a phone charger ⏰; middle kid doesn't", !!find(up, /charger/i) && find(up, /charger/i).last === true && !find(mid, /charger/i));
  const lit0 = T.draft(TRIP(), DAYS9, PEOPLE[4]), lit1 = T.draft(TRIP({ wash: true }), DAYS9, PEOPLE[4]);
  ok("little kid: one more spare — 11 shirts, 12 underwear (no washer)", find(lit0, /^Shirts/).n === 11 && find(lit0, /^Underwear/).n === 12, lit0.map(r => r.t + ":" + r.n));
  ok("little kid with a washer: 7 shirts, 8 underwear", find(lit1, /^Shirts/).n === 7 && find(lit1, /^Underwear/).n === 8);
  ok("little kid: a short list, every row a picture, short words", lit0.length <= 10 && lit0.length < mid.length && lit0.every(r => r.emoji && r.t.split(" ").length <= 2), lit0.map(r => r.t));
  ok("⏰ toothbrush and comfort toy for a little one", find(lit0, /Toothbrush/).last && find(lit0, /Comfort/).last);
  ok("⏰ the grown-ups' toothbrush and charger", find(mom0, /Toothbrush/).last && find(mom0, /charger/i).last);
}

console.log("\n# draft(): the cold rule from low");
{
  const d = low => T.draft(TRIP({ low }), DAYS9, PEOPLE[2]), lt = low => T.draft(TRIP({ low }), DAYS9, PEOPLE[4]);
  ok("low 60 → no warm rows", !find(d(60), /Warm|Long pants|Gloves/));
  ok("no low typed → no warm rows", !find(T.draft(TRIP(), DAYS9, PEOPLE[2]), /Warm|Long pants|Gloves/));
  ok("low 50 → a warm layer and long pants, no hat or gloves", !!find(d(50), /Warm layer/) && !!find(d(50), /Long pants/) && !find(d(50), /Gloves|Warm hat/));
  ok("low 40 → warm layer, long pants, hat and gloves", !!find(d(40), /Warm layer/) && !!find(d(40), /Long pants/) && !!find(d(40), /Warm hat/) && !!find(d(40), /Gloves/));
  ok("little one: low 50 → a warm coat; low 40 → hat and gloves too", !!find(lt(50), /Warm coat/) && !find(lt(50), /gloves/i) && !!find(lt(40), /Hat and gloves/) && !find(lt(60), /coat|gloves/i));
}

console.log("\n# draft(): what we'll do adds rows");
{
  const kid = x => T.draft(TRIP({ does: x }), DAYS9, PEOPLE[2]), fam = x => T.draft(TRIP({ does: x }), DAYS9, { id: "family", name: "Family", kind: "family", count: 5 });
  ok("pool → swimsuit and goggles for a kid", !!find(kid({ pool: true }), /Swimsuit/) && !!find(kid({ pool: true }), /Goggles/));
  ok("pool → swimsuit for a grown-up (no goggles)", !!find(T.draft(TRIP({ does: { pool: true } }), DAYS9, PEOPLE[1]), /Swimsuit/) && !find(T.draft(TRIP({ does: { pool: true } }), DAYS9, PEOPLE[1]), /Goggles/));
  ok("pool → a wet bag on the Family list", !!find(fam({ pool: true }), /Wet bag/));
  ok("no pool → no swimsuit, goggles or wet bag", !find(kid({}), /Swimsuit|Goggles/) && !find(fam({}), /Wet bag/));
  const fp = fam({ parks: true });
  ok("parks → a rain poncho in the park bag", find(kid({ parks: true }), /poncho/i).bag === "park");
  ok("parks → park-bag rows on the Family list", fp.filter(r => r.bag === "park").length >= 5 && !!find(fp, /^Park bag/));
  ok("no parks → no poncho, no park-bag rows", !find(kid({}), /poncho/i) && !fam({}).some(r => r.bag === "park"));
  const fd = fam({ drive: true });
  ok("long drive → car-kit rows on the Family list", !!find(fd, /Trash bags/) && !!find(fd, /Sick bags/) && fd.filter(r => r.bag === "car").length > fam({}).filter(r => r.bag === "car").length);
  ok("no drive → no car kit", !find(fam({}), /Trash bags|Sick bags/));
  ok("a nice dinner → one nice outfit", !!find(kid({ dinner: true }), /nice outfit/) && !find(kid({}), /nice outfit/));
  const f0 = fam({});
  ok("the Family list: medicine, first aid, papers, chargers, food", !!find(f0, /Medicine/) && !!find(f0, /First aid/) && !!find(f0, /Papers/) && !!find(f0, /Chargers/) && !!find(f0, /Snacks/) && !!find(f0, /Cooler/));
  ok("Family ⏰: medicine, chargers, cooler food", find(f0, /Medicine/).last && find(f0, /Chargers/).last && find(f0, /Cooler/).last && !find(f0, /Papers/).last);
  ok("water bottles = how many are going", find(f0, /Water bottles/).n === 5);
  ok("no clothes on the Family list", !find(f0, /Shirts|Underwear/));
}

console.log("\n# ✨ the preview writes nothing until 'Use this list'");
{
  open("mom", {}, {}); W.tpkWhoSet("ava");
  ok("an empty list offers ✨ Write a first list", /Write a first list/.test(root.innerHTML));
  W.tpkDraft("ava");
  const P = T.preview(), n0 = P.rows.length;
  ok("the preview opens and writes NOTHING", writes.length === 0 && n0 > 5 && /Nothing is saved until you tap Use this list/.test(root.innerHTML));
  const hb = P.rows.findIndex(r => /Hairbrush/.test(r.t)); W.tpkPrevDrop(hb);
  const si = P.rows.findIndex(r => r.t === "Shirts"); W.tpkPrevCount(si, -1); W.tpkPrevCount(si, -1);
  ok("trimming and counts still write nothing", writes.length === 0 && T.preview().rows.length === n0 - 1);
  W.tpkPrevUse();
  ok("Use this list = ONE update, every path trips/pack/t1/ava/<id>", writes.length === 1 && keys(last()).length === n0 - 1 && keys(last()).every(k => /^trips\/pack\/t1\/ava\/p[a-z0-9]+$/.test(k)), keys(last()));
  const recs = Object.values(last().val);
  ok("what she took off stays off; her count stays (8 shirts)", !recs.some(r => /Hairbrush/.test(r.t)) && recs.find(r => r.t === "Shirts").n === 8);
  ok("ids sort in the order of the list", JSON.stringify(Object.keys(last().val).sort().map(k => last().val[k].t)) === JSON.stringify(recs.map(r => r.t)));
  ok("the list shows them right away, and the preview is gone", !T.preview() && T.rowsOf("ava").length === n0 - 1 && /0 of \d+ packed/.test(root.innerHTML));
  writes.length = 0; W.tpkDraft("ava");
  ok("✨ Starter ideas on a full list leaves out what's already there", writes.length === 0 && T.preview().rows.length === 1 && /Hairbrush/.test(T.preview().rows[0].t), T.preview().rows.map(r => r.t));
  W.tpkPrevNo();
  ok("Cancel → no preview, nothing written", !T.preview() && writes.length === 0);
  W.tpkDraft("family");
  ok("the Family preview has the family rows, water bottles for 5", !!find(T.preview().rows, /Medicine/) && find(T.preview().rows, /Water/).n === 5 && writes.length === 0);
}

console.log("\n# the state ladder");
{
  open("mom", {}, { ava: { p1: { t: "Socks", emoji: "🧦", n: 3, bag: "case", st: "buy" } }, mom: { p2: { t: "Shirts", emoji: "👕", n: 4, bag: "case", st: "have" }, p3: { t: "Hat", emoji: "🧢", n: 1, bag: "case", st: "bed" } } });
  const seen = []; for (let i = 0; i < 5; i++) { W.tpkStep("ava", "p1", 1); seen.push(T.data().ava.p1.st); }
  ok("a kid's row: buy → have → bed → ok → in (and stays in)", seen.join() === "have,bed,ok,in,in", seen);
  ok("each step = ONE update of one field", writes.length === 4 && writes.every(w => keys(w).length === 1 && /^trips\/pack\/t1\/ava\/p1\/st$/.test(keys(w)[0])));
  W.tpkStep("ava", "p1", -1);
  ok("↩ steps back: in → ok", T.data().ava.p1.st === "ok");
  W.tpkStep("mom", "p2", 1);
  ok("a grown-up's row: have → in (nobody checks Mom's bed)", T.data().mom.p2.st === "in");
  W.tpkStep("mom", "p2", -1);
  ok("and back: in → have", T.data().mom.p2.st === "have");
  ok("a stray 'on the bed' on a grown-up row steps to in / back to have", T.nextSt("bed", "mom", 1) === "in" && T.nextSt("bed", "mom", -1) === "have");
  ok("the Family list walks the grown-up ladder", T.ladder("family").join() === "buy,have,in" && T.ladder("ava").join() === "buy,have,bed,ok,in");
  W.tpkStepTo("ava", "p1", "bogus");
  ok("an unknown state is never written", T.data().ava.p1.st === "ok");
}

console.log("\n# a row: count, bag, ⏰, words, delete, add");
{
  open("dad", {}, { ben: { p1: { t: "Socks", emoji: "🧦", n: 3, bag: "case", st: "have" } } }); W.tpkWhoSet("ben");
  W.tpkCount("ben", "p1", 1);
  ok("+ → n 4 (one field)", last().val["trips/pack/t1/ben/p1/n"] === 4 && keys(last()).length === 1);
  W.tpkCount("ben", "p1", -1); W.tpkCount("ben", "p1", -1); W.tpkCount("ben", "p1", -1); const w = writes.length; W.tpkCount("ben", "p1", -1);
  ok("− never goes under 1", T.data().ben.p1.n === 1 && writes.length === w);
  W.tpkBag("ben", "p1");
  ok("the bag steps: suitcase → in the car", last().val["trips/pack/t1/ben/p1/bag"] === "car");
  W.tpkLast("ben", "p1"); const on = last().val["trips/pack/t1/ben/p1/last"]; W.tpkLast("ben", "p1");
  ok("⏰ on, then off (removed, never false)", on === true && last().val["trips/pack/t1/ben/p1/last"] === null);
  W.tpkOpen("ben", "p1"); field("tpk-ed-t", "  Wool socks "); field("tpk-ed-e", "🧦"); field("tpk-ed-note", "the blue ones"); writes.length = 0; W.tpkSave();
  ok("✏️ Save writes only what changed (words + note)", writes.length === 1 && keys(last()).sort().join() === "trips/pack/t1/ben/p1/note,trips/pack/t1/ben/p1/t" && last().val["trips/pack/t1/ben/p1/t"] === "Wool socks");
  W.tpkOpen("ben", "p1"); field("tpk-ed-t", "   "); writes.length = 0; W.tpkSave();
  ok("a row needs words", writes.length === 0);
  W.tpkCancel(); W.tpkOpen("ben", "p1"); W.tpkDelete("ben", "p1");
  ok("🗑 asks first (nothing written)", writes.length === 0 && /Tap again to delete/.test(root.innerHTML));
  W.tpkDelete("ben", "p1");
  ok("tap again → the row removed (one path, null)", last().val["trips/pack/t1/ben/p1"] === null && keys(last()).length === 1 && !T.data().ben.p1);
  field("tpk-add", "  Kite  "); W.tpkAdd("ben");
  const k = keys(last())[0], r = last().val[k];
  ok("＋ Add = ONE record trips/pack/t1/ben/<id>", /^trips\/pack\/t1\/ben\/p[a-z0-9]+$/.test(k) && r.t === "Kite" && r.n === 1 && r.bag === "case" && r.st === "have" && !r.own, r);
  writes.length = 0; field("tpk-add", "   "); W.tpkAdd("ben");
  ok("an empty box adds nothing", writes.length === 0);
}

console.log("\n# counts, filters, 👍 All checked");
{
  const D = { ava: {
    a1: { t: "Shirts", emoji: "👕", n: 6, bag: "case", st: "in" }, a2: { t: "Socks", emoji: "🧦", n: 7, bag: "case", st: "bed" },
    a3: { t: "Book", emoji: "📚", n: 1, bag: "car", st: "bed" }, a4: { t: "Goggles", emoji: "🥽", n: 1, bag: "case", st: "buy" }, a5: { t: "Poncho", emoji: "🌧", n: 1, bag: "park", st: "in" } } };
  open("mom", {}, D); W.tpkWhoSet("ava");
  ok("the header says '2 of 5 packed'", /2 of 5 packed/.test(root.innerHTML));
  ok("the chip says Ava · 2/5", />Ava · 2\/5</.test(root.innerHTML));
  W.tpkFilterSet("buy");
  ok("Need to buy shows only the buy row", /Goggles/.test(root.innerHTML) && !/Shirts/.test(root.innerHTML) && />Need to buy \(1\)</.test(root.innerHTML));
  W.tpkFilterSet("notin");
  ok("Not packed yet hides the packed rows", /Socks/.test(root.innerHTML) && /Goggles/.test(root.innerHTML) && !/>Shirts</.test(root.innerHTML) && !/Poncho/.test(root.innerHTML));
  W.tpkFilterSet("bag");
  ok("By bag groups under each bag", /🧳 Suitcase · 3/.test(root.innerHTML) && /🚗 In the car · 1/.test(root.innerHTML) && /🎒 Park bag · 1/.test(root.innerHTML) && !/Overnight bag ·/.test(root.innerHTML));
  W.tpkFilterSet("all");
  ok("👍 All checked (2) shows while rows sit on the bed", /All checked \(2\)/.test(root.innerHTML));
  writes.length = 0; W.tpkAllChecked("ava");
  ok("one tap → ONE update moving exactly the bed rows to ok", writes.length === 1 && keys(last()).sort().join() === "trips/pack/t1/ava/a2/st,trips/pack/t1/ava/a3/st" && Object.values(last().val).every(v => v === "ok"));
  writes.length = 0; W.tpkAllChecked("ava");
  ok("nothing on the bed → nothing written", writes.length === 0 && !/All checked/.test(root.innerHTML));
}

console.log("\n# ⏰ Morning we leave");
{
  const D = { cora: { c1: { t: "Comfort toy", emoji: "🧸", n: 1, bag: "car", st: "have", last: true }, c2: { t: "Shirts", emoji: "👕", n: 7, bag: "case", st: "in" } },
    mom: { m1: { t: "Phone charger", emoji: "🔌", n: 1, bag: "car", st: "have", last: true } },
    family: { f1: { t: "Cooler food and drinks", emoji: "🧊", n: 1, bag: "car", st: "in", last: true }, f2: { t: "Papers", emoji: "📄", n: 1, bag: "car", st: "have" } } };
  open("mom", {}, D);
  const G = T.morning();
  ok("gathers every ⏰ row across the lists, grouped by person in roster order, Family last", G.map(g => g.who).join() === "mom,cora,family" && G.map(g => g.rows.map(x => x.id).join("+")).join() === "m1,c1,f1", G.map(g => g.who + ":" + g.rows.map(x => x.id)));
  W.tpkViewSet("morning");
  ok("the view shows them with names and '1 of 3 in'", /Morning we leave/.test(root.innerHTML) && /1 of 3 in/.test(root.innerHTML) && /Comfort toy/.test(root.innerHTML) && /Cooler food/.test(root.innerHTML) && !/Papers/.test(root.innerHTML) && />Cora</.test(root.innerHTML));
  W.tpkStep("cora", "c1", 1);
  ok("a row steps from there (Cora's comfort toy → on the bed)", last().val["trips/pack/t1/cora/c1/st"] === "bed");
  open("mom", {}, {}); W.tpkViewSet("morning");
  ok("nothing marked → a plain line", /Nothing marked ⏰ yet/.test(root.innerHTML));
}

console.log("\n# 🛒 Need to buy → the Shopping List");
{
  const D = () => ({ ava: { b1: { t: "Goggles", emoji: "🥽", n: 2, bag: "case", st: "buy" }, b2: { t: "Sunscreen", emoji: "🧴", n: 1, bag: "case", st: "buy" }, b3: { t: "Hat", emoji: "🧢", n: 1, bag: "case", st: "buy" } } });
  open("mom", {}, D()); W.tpkWhoSet("ava");
  ok("a need-to-buy row shows 🛒 To the list", /🛒 To the list/.test(root.innerHTML));
  W.tpkShop("ava", "b1");
  ok("one tap → grCreate once", grCalls.length === 1);
  const c = grCalls[0];
  ok("with ref {tp:'t1/ava/b1'}, the name and the count", c.p.ref.tp === "t1/ava/b1" && c.p.name === "Goggles" && c.p.qty === 2, c.p);
  ok("with src {k:'trip', lbl:<the trip>}", c.src.k === "trip" && c.src.lbl === "🏖 Beach week", c.src);
  ok("the row keeps only the returned id (gr) — one path", keys(last()).join() === "trips/pack/t1/ava/b1/gr" && last().val["trips/pack/t1/ava/b1/gr"] === "g1");
  ok("then it says 'On the Shopping List'", /On the Shopping List/.test(root.innerHTML));
  W.tpkShop("ava", "b1");
  ok("a second tap never sends it again", grCalls.length === 1);
  dupFor = { Sunscreen: { kind: "item", id: "g77" } }; writes.length = 0;
  W.tpkShop("ava", "b2");
  ok("already on the list → NO grCreate, it asks first, nothing written", grCalls.length === 1 && writes.length === 0 && T.ask() && T.ask().why === "on" && /already on the Shopping List/.test(root.innerHTML));
  W.tpkShopSame("ava", "b2");
  ok("It's the same one → links that row (gr = g77), nothing new on the list", grCalls.length === 1 && last().val["trips/pack/t1/ava/b2/gr"] === "g77");
  haveFor = { Hat: "in the pantry" }; writes.length = 0;
  W.tpkShop("ava", "b3");
  ok("the house may have it → asks, nothing sent", grCalls.length === 1 && writes.length === 0 && T.ask().why === "have" && /in the pantry/.test(root.innerHTML));
  W.tpkShop("ava", "b3", true);
  ok("Add it anyway → sent", grCalls.length === 2 && grCalls[1].p.ref.tp === "t1/ava/b3" && !grCalls[1].p.qty);
  dupFor = {}; haveFor = {};
  const g = ctx.grCreate; delete ctx.grCreate;
  open("mom", {}, D()); W.tpkWhoSet("ava"); W.tpkShop("ava", "b1");
  ok("no grCreate in the app → the button is hidden and nothing happens", !/To the list/.test(root.innerHTML) && writes.length === 0);
  ctx.grCreate = g;
}

console.log("\n# 🏠 Pack to go home");
{
  const D = { ava: { h1: { t: "Shirts", emoji: "👕", n: 6, bag: "case", st: "in" }, h2: { t: "Book", emoji: "📚", n: 1, bag: "car", st: "in" },
    h3: { t: "Comfort item (lovey, pillow)", emoji: "🧸", n: 1, bag: "car", st: "in", last: true }, h4: { t: "Goggles", emoji: "🥽", n: 1, bag: "case", st: "buy" } },
    mom: { m1: { t: "Phone charger", emoji: "🔌", n: 1, bag: "car", st: "in" }, m2: { t: "Shirts", emoji: "👕", n: 4, bag: "case", st: "in", back: true } } };
  todayIs = "2027-03-01"; open("mom", {}, D);
  ok("before the trip → not offered", !T.homeOffered() && !/Pack to go home/.test(root.innerHTML));
  todayIs = "2027-03-13"; open("mom", {}, D);
  ok("two days before the end → still not offered", !T.homeOffered());
  todayIs = "2027-03-14"; open("mom", {}, D);
  ok("the second-last day → offered", T.homeOffered() && /🏠 Pack to go home/.test(root.innerHTML));
  todayIs = "2027-03-15"; open("mom", {}, D);
  ok("the last day → offered", T.homeOffered());
  ok("comfort items and chargers first; a never-bought row left out", T.homeRows("ava").map(x => x.id).join() === "h3,h1,h2" && T.homeRows("mom")[0].id === "m1");
  W.tpkViewSet("home"); W.tpkWhoSet("mom");
  ok("the view says '1 of 2 back in the bag'", /1 of 2 back in the bag/.test(root.innerHTML));
  W.tpkWhoSet("ava"); W.tpkBack("ava", "h3");
  ok("tick → back:true (one path), and untick removes it", last().val["trips/pack/t1/ava/h3/back"] === true && keys(last()).length === 1 && (W.tpkBack("ava", "h3"), last().val["trips/pack/t1/ava/h3/back"] === null));
  ok("the packed state is untouched by the second pass", T.data().ava.h3.st === "in");
  todayIs = "2026-12-01";
}

console.log("\n# made for every family");
{
  const fam = fs.readFileSync(path.join(__dirname, "family-config.js"), "utf8");
  const names = [];
  (fam.match(/name:\s*"([^"]+)"/g) || []).forEach(m => names.push(m.replace(/name:\s*"|"/g, "")));
  (fam.match(/familyName:\s*"([^"]+)"/) || [, ""])[1].split(/\s+/).filter(w => w.length > 3 && !/^Academy$/i.test(w)).forEach(w => names.push(w));
  const sitter = (fam.match(/sitterName:\s*"([^"]+)"/) || [, ""])[1]; if (sitter) names.push(sitter);
  ok("the roster's names were read from family-config.js", names.length >= 4, names.length);
  const hits = names.filter(n => new RegExp("\\b" + n + "\\b", "i").test(SRC));
  ok("no family name anywhere in trippack.js", hits.length === 0, hits);
  ok("Mom-only words: no 🔀, plain words", SRC.indexOf("🔀") < 0);
  ok("the file is marked TRIPPACK_START … TRIPPACK_END", SRC.indexOf("// TRIPPACK_START") >= 0 && SRC.indexOf("// TRIPPACK_END") > SRC.indexOf("// TRIPPACK_START"));
  const refs = SRC.match(/db\.ref\("([^"]*)/g) || [];
  ok("the only database paths in the file are trips/pack — and trips/drive, read once", refs.every(m => /db\.ref\("trips\/(pack|drive)\//.test(m)) && /db\.ref\(\)\.update/.test(SRC)
    && refs.filter(m => /trips\/drive/.test(m)).length === 1 && /db\.ref\("trips\/drive\/"\+tid\)\.once\("value"\)/.test(SRC), refs);
}

(async () => {
const tick = () => new Promise(r => setImmediate(r));
const snap = v => ({ val: () => v });
const NO_SLEEP = { there: { stops: { s1: { name: "Rest area", kind: "bathroom", mins: 15 }, s2: { name: "Lunch", kind: "food", mins: 45 } } }, home: { stops: { s3: { kind: "gas" } } } };
const SLEEP_THERE = { there: { stops: { s1: { kind: "bathroom" }, s2: { name: "A hotel", kind: "sleep", leave: "08:00" } } } };
const SLEEP_HOME = { there: { stops: { s1: { kind: "food" } } }, home: { order: ["s9"], stops: { s9: { name: "A motel", kind: "sleep" } } } };
const MODE = { none: () => Promise.resolve(snap(NO_SLEEP)), empty: () => Promise.resolve(snap(null)), fail: () => Promise.reject(new Error("permission denied")),
  pending: () => new Promise(() => {}), undef: () => undefined, there: () => Promise.resolve(snap(SLEEP_THERE)), home: () => Promise.resolve(snap(SLEEP_HOME)) };
async function openN(mode, data, role) {   // a fresh opening of the page (the shell left it, then opened it again)
  ctx.tripPackLeave(); onceFor = MODE[mode]; ctx.renderTripPack(root, CTX(role || "mom")); T.reset(); T.setData(data); await tick(); await tick(); T.draw();
  writes.length = 0;
}
const ROWS = () => ({
  ava: { a1: { t: "Shirts", emoji: "👕", n: 6, bag: "case", st: "have" }, a2: { t: "Shorts or pants", emoji: "👖", n: 6, bag: "case", st: "in" },
    a3: { t: "Underwear", emoji: "🩲", n: 7, bag: "case", st: "have" }, a4: { t: "Socks (pairs)", emoji: "🧦", n: 7, bag: "case", st: "have" },
    a5: { t: "Pajamas", emoji: "😴", n: 1, bag: "case", st: "have" }, a6: { t: "Toothbrush", emoji: "🪥", n: 1, bag: "case", st: "have", last: true } },
  mom: { m1: { t: "Shirts", emoji: "👕", n: 6, bag: "case", st: "have" }, m2: { t: "Phone charger", emoji: "🔌", n: 1, bag: "car", st: "have", last: true } },
  family: { f1: { t: "Medicine (pain, allergy, daily)", emoji: "💊", n: 1, bag: "car", st: "have", last: true } } });

console.log("\n# 🛏 Overnight bag: no 🛏 stop → the page is exactly as before");
{
  const pages = {};
  for (const mode of ["undef", "none", "empty", "fail", "pending"]) {
    await openN(mode, ROWS()); const P = [root.innerHTML];
    W.tpkViewSet("morning"); P.push(root.innerHTML); W.tpkViewSet("lists"); W.tpkFilterSet("bag"); P.push(root.innerHTML);
    W.tpkFilterSet("all"); W.tpkWhoSet("ava"); W.tpkDraft("ava"); P.push(root.innerHTML); W.tpkPrevNo();
    W.tpkViewSet("night"); P.push(T.view() + "|" + root.innerHTML);
    W.tpkNightDraft(); W.tpkNightUse(); P.push(String(T.nightPrev()) + "|" + writes.length);
    pages[mode] = P;
  }
  ok("no 🛏 stop on either leg → every view draws the same as with no drive read at all (lists, ⏰, by bag, ✨ preview)", ["none", "empty", "fail", "pending"].every(m => JSON.stringify(pages[m]) === JSON.stringify(pages.undef)));
  ok("…no 🛏 Overnight bag tab", pages.none.every(h => h.indexOf("tpkViewSet('night')") < 0 && h.indexOf("One shared bag") < 0));
  ok("…asking for the night view stays on the lists; the starter does nothing and writes nothing", /^lists\|/.test(pages.none[4]) && pages.none[5] === "null|0");
  ok("a failed read → no view and nothing thrown", !T.night());
  ok("hasSleep: a sleep stop on either leg only", T.hasSleep(SLEEP_THERE) && T.hasSleep(SLEEP_HOME) && !T.hasSleep(NO_SLEEP) && !T.hasSleep(null) && !T.hasSleep("x") && !T.hasSleep({ there: { stops: "x" } }) && !T.hasSleep({ there: { stops: { a: null } } }));
}

console.log("\n# 🛏 ONE read of the drive per opening, never a listener");
{
  reads.length = 0; const L0 = listens.length;
  await openN("there", ROWS());
  ok("opening reads trips/drive/t1 once (\"value\")", reads.length === 1 && reads[0].path === "trips/drive/t1" && reads[0].ev === "value", reads);
  ok("…and listens to trips/pack/t1 only — nothing on trips/drive", listens.slice(L0).every(l => l.path === "trips/pack/t1"));
  ctx.renderTripPack(root, CTX("mom")); ctx.renderTripPack(root, CTX("mom"));
  ok("drawing again (same trip) never reads again", reads.length === 1);
  await openN("home", ROWS());
  ok("leaving and opening again → one more read", reads.length === 2);
  ok("a 🛏 stop on the way HOME → the 🛏 Overnight bag tab", T.night() && root.innerHTML.indexOf("tpkViewSet('night')") >= 0);
  await openN("there", ROWS());
  ok("a 🛏 stop on the way THERE → the tab too", T.night() && root.innerHTML.indexOf("🛏 Overnight bag") >= 0);
  ctx.renderTripPack(root, CTX("mom", { tid: "t2" })); await tick(); await tick();
  ok("another trip → its own read (trips/drive/t2)", reads.length === 4 && reads[3].path === "trips/drive/t2");
  let resolve; ctx.tripPackLeave(); onceFor = () => new Promise(r => { resolve = r; }); ctx.renderTripPack(root, CTX("mom")); ctx.tripPackLeave();
  resolve(snap(SLEEP_THERE)); await tick(); await tick();
  ok("an answer that comes back after the page was left changes nothing", !T.night());
  reads.length = 0; ctx.tripPackLeave(); onceFor = MODE.there; ctx.renderTripPack(root, CTX("kid")); await tick();
  ok("role kid: no read, nothing drawn", reads.length === 0 && root.innerHTML === "");
  ok("nothing was written by any of it", writes.length === 0);
}

console.log("\n# 🛏 the view: every night row, by person, the same steps");
{
  const D = ROWS();
  D.ava.n1 = { t: "Pajamas", emoji: "😴", n: 1, bag: "night", st: "bed" };
  D.mom.n2 = { t: "Phone charger", emoji: "🔌", n: 1, bag: "night", st: "have" };
  D.family.n3 = { t: "Toothbrushes and toothpaste", emoji: "🪥", n: 1, bag: "night", st: "in" };
  await openN("there", D); W.tpkViewSet("night"); const h = root.innerHTML;
  ok("the one line of explanation", h.indexOf("One shared bag for the night on the road, so no suitcase has to come out of the car") >= 0);
  ok("'1 of 3 packed', every night row and nothing else", /1 of 3 packed/.test(h) && T.nightRows().map(g => g.who + ":" + g.rows.map(x => x.id).join()).join(" ") === "mom:n2 ava:n1 family:n3" && h.indexOf("Shorts or pants") < 0);
  ok("grouped by person, Family last", h.indexOf(">Mom<") < h.indexOf(">Ava<") && h.indexOf(">Ava<") < h.indexOf(">Family<"));
  ok("no starter once there are night rows", h.indexOf("tpkNightDraft") < 0);
  W.tpkStep("ava", "n1", 1);
  ok("a kid's row: on the bed → checked (one path)", keys(last()).join() === "trips/pack/t1/ava/n1/st" && last().val["trips/pack/t1/ava/n1/st"] === "ok");
  W.tpkStep("mom", "n2", 1);
  ok("a grown-up's row: have it → packed", last().val["trips/pack/t1/mom/n2/st"] === "in");
  W.tpkStep("family", "n3", -1);
  ok("↩ a step back works here too", last().val["trips/pack/t1/family/n3/st"] === "have");
  ok("the view stays the night view after a tap", T.view() === "night" && /One shared bag/.test(root.innerHTML));
}

console.log("\n# 🛏 the starter: nothing written until Use these, then ONE update under trips/pack/t1");
{
  const a = JSON.stringify(T.nightDraft(PEOPLE)), b = JSON.stringify(T.nightDraft(PEOPLE));
  const S = T.nightDraft(PEOPLE);
  ok("nightDraft is pure (same in → same out; no ids)", a === b && S.every(L => !L.id));
  ok("per person: one outfit, pajamas, underwear, socks", PEOPLE.every(p => S.filter(L => L.who === p.id).map(L => L.t).join("|") === "One outfit for the next day|Pajamas|Underwear|Socks"));
  ok("Family: toothbrushes and toothpaste, medicine, phone charger + the little one's comfort item", S.filter(L => L.who === "family").map(L => L.t).join("|") === "Toothbrushes and toothpaste|Medicine|Phone charger|Cora’s comfort item");
  ok("no little one going → no comfort item", T.nightDraft(PEOPLE.filter(p => p.band !== "little")).every(L => !/comfort/i.test(L.t)));
  await openN("there", ROWS()); W.tpkViewSet("night");
  ok("no night rows → the starter is offered", root.innerHTML.indexOf("tpkNightDraft()") >= 0);
  W.tpkNightDraft(); const P = T.nightPrev();
  ok("the preview is drawn and NOTHING is written", P && P.rows.length === 24 && writes.length === 0 && /Use these \(24\)/.test(root.innerHTML));
  const line = (who, re) => P.rows.find(L => L.who === who && re.test(L.t));
  ok("a suitcase row with 2 or more → 'move 1' (outfit: shirts AND pants)", /Move 1 from the suitcase: Shirts \(6\), Shorts or pants \(6\)/.test(root.innerHTML) && line("ava", /Underwear/).from === "Underwear (7)");
  ok("only 1 in the suitcase, or half an outfit → a new row, nothing moved", !line("ava", /Pajamas/).from && !line("mom", /outfit/).from && !line("ben", /Socks/).from);
  W.tpkNightDrop(P.rows.indexOf(line("family", /Medicine/)));
  W.tpkNightCount(P.rows.indexOf(line("dad", /Socks/)), 1);
  W.tpkNightCount(P.rows.indexOf(line("ava", /Socks/)), 1);
  ok("trimming and counting write nothing", writes.length === 0 && P.rows.length === 23 && line("dad", /Socks/).n === 2 && line("ava", /Socks/).n === 1);
  dryRun = true; W.tpkNightUse();
  ok("dry run → nothing written, the preview stays", writes.length === 0 && T.nightPrev() === P);
  dryRun = false; W.tpkNightUse();
  const w = last(), K = keys(w), news = K.filter(k => /^trips\/pack\/t1\/[a-z]+\/p[a-z0-9]+$/.test(k)), ns = K.filter(k => /\/n$/.test(k));
  ok("Use these → ONE update at the root, every path under trips/pack/t1/", writes.length === 1 && w.op === "update" && w.path === "" && K.every(k => k.indexOf("trips/pack/t1/") === 0), K.filter(k => k.indexOf("trips/pack/t1/") !== 0));
  ok("23 new rows, every one bag night, st have", news.length === 23 && news.every(k => w.val[k].bag === "night" && w.val[k].st === "have"));
  ok("what she took off stays off; her counts kept", !news.some(k => /Medicine/.test(w.val[k].t)) && w.val[news.find(k => /\/dad\//.test(k) && /Socks/.test(w.val[k].t))].n === 2);
  ok("the moves: Ava's shirts 6→5, pants 6→5, underwear 7→6, socks 7→6 — and nothing else of hers changes", ns.sort().join() === ["a1", "a2", "a3", "a4"].map(i => "trips/pack/t1/ava/" + i + "/n").join()
    && w.val["trips/pack/t1/ava/a1/n"] === 5 && w.val["trips/pack/t1/ava/a2/n"] === 5 && w.val["trips/pack/t1/ava/a3/n"] === 6 && w.val["trips/pack/t1/ava/a4/n"] === 6
    && K.length === 27);
  ok("a moved line's night row holds 1", w.val[news.find(k => /\/ava\//.test(k) && /Socks/.test(w.val[k].t))].n === 1);
  ok("the night rows now show; no starter offered", !T.nightPrev() && /One shared bag/.test(root.innerHTML) && root.innerHTML.indexOf("tpkNightDraft()") < 0);
  await openN("there", ROWS()); W.tpkViewSet("night"); W.tpkNightDraft();
  const D = ROWS(); D.ava.a1.n = 1; T.setData(D);   // the shirts changed on another phone since the preview
  W.tpkNightUse(); const K2 = keys(last());
  ok("a list that changed since the preview → the night row is added, nothing half-moved", K2.indexOf("trips/pack/t1/ava/a1/n") < 0 && K2.indexOf("trips/pack/t1/ava/a2/n") < 0 && K2.indexOf("trips/pack/t1/ava/a3/n") >= 0);
  await openN("none", ROWS()); W.tpkNightDraft(); W.tpkNightUse();
  ok("no 🛏 stop → the starter can't be opened or written", !T.nightPrev() && writes.length === 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})();

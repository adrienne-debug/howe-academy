/*
 * Node tests for 🎁 Gifts — GIFTCATSTATUS (Andrew 2026-12-25: "an option on the gifts categories to change all status in that category for
 * that person so each individual doesn't need to be changed").
 *   · "Status ▾" on a category of a person's page changes every present showing there, for that person only; ↩ Undo puts it back
 *   · given, returned and dropped ones stay; a ✂️ split one changes only their part; other people and categories are untouched
 *
 *   run:  node test_gifts_cat_status.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const nodes = {}, writes = []; let draws = 0, html = "", dryOn = false, dad = false; const toasts = [];
const root = { querySelector() { return null; }, set innerHTML(v) { draws++; html = v; }, get innerHTML() { return html; } };
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(JSON.stringify(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => "2026-12-24", _dryRun: () => dryOn, momHere: () => !dad, _kioskD: () => dad, gwShowToast: m => toasts.push(m), confirm: () => true, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx, ups = () => writes.filter(x => x.op !== "push"), logs = () => writes.filter(x => x.path === "gifts/log").map(x => x.val.text), J = JSON.stringify;
const D = o => ({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } } }, share: { x: { k_ava: "edit" } },
  items: { a: Object.assign({ occ: "x", pids: ["k_ava", "k_ben"], sec: "main", name: "Lotion 2-pack", status: "out", paid: 20, ts: 1 }, o || {}), b: { occ: "x", pids: ["k_ava"], sec: "main", name: "Kite", status: "out", paid: 10, ts: 2 } } });
const start = (o, fn) => { T.setData(D(o)); T.reset(); T.setOcc("x"); T.setRoot(root, "<nav/>"); fn && fn(); writes.length = 0; };
const it = () => T.data().items.a, one = v => ups().length === 1 && ups()[0].op === "update" && ups()[0].path === "gifts/items/a" && J(ups()[0].val) === J(v);
const by = pid => T.personTot("x", pid).by, split = o => Object.assign({ each: true }, o);
const more = () => { const I = T.data().items, m = x => Object.assign({ occ: "x", pids: ["k_ava"], sec: "main", ts: 3 }, x); I.c = m({ name: "Ball", status: "here" }); I.d = m({ name: "Sock", status: "here", sec: "sock" }); I.e = m({ name: "Book", status: "given" }); I.f = m({ name: "Hat", status: "returned" }); I.g = m({ name: "Ben's", status: "here", pids: ["k_ben"] }); T.data().occasions.x.secs.sock = { name: "Stocking", emoji: "🧦", order: 1 }; };
const go = o => { start(o, more); W.gfOpenPerson("k_ava"); }, I = () => T.data().items, S = () => "abcdefg".split("").map(k => I()[k].status).join();
go(split()); ok("a button on each category that has something to change", (html.match(/gfCatMenu\('k_ava','(main|sock)'\)/g) || []).length === 2);
W.gfCatMenu("k_ava", "main"); ok("the menu says how many", /Change all 3 presents to:/.test(html) && (html.match(/gfCatPick/g) || []).length === 9 && !/shared ones change/.test(html));
W.gfCatPick("wrapped"); ok("only Main, only Ava's; given and returned stay", S() === "wrapped,wrapped,wrapped,here,given,returned,here" && ups().length === 3 && ups().every(u => J(u.val) === '{"status":"wrapped"}'), [S(), ups()]);
ok("one log line; the menu gives way to ↩ Undo", J(logs()) === '["Ava · Main: 3 presents → 🎀 Wrapped"]' && /✓ 3 presents → 🎀 Wrapped/.test(html) && !/gfCatPick/.test(html), logs());
W.gfCatBack(); ok("↩ Undo puts each one back", S() === "out,out,here,here,given,returned,here" && !/↩ Undo/.test(html), S());
go(split()); W.gfCatMenu("k_ava", "main"); W.gfCatPick("given"); ok("✅ Given: only Ava's part of the split one", J(I().a.gave) === '{"k_ava":true}' && I().a.status === "out" && I().b.status === "given" && !by("k_ben").given);
W.gfCatBack(); ok("…undone too", !I().a.gave && I().b.status === "out" && I().c.status === "here", I());
go(split({ gave: { k_ava: true } })); W.gfCatMenu("k_ava", "main"); W.gfCatPick("packed"); ok("a part Ava already has stays given", J(I().a.gave) === '{"k_ava":true}' && I().a.status === "out" && I().b.status === "packed");
go(); W.gfCatMenu("k_ava", "main"); ok("a shared one: it says it changes for everyone", /shared ones change for everyone/.test(html)); W.gfCatPick("given"); ok("…and does", by("k_ben").given === 1);
go(); W.gfCatMenu("k_ava", "main"); W.gfCatPick("wrapped"); I().b.status = "packed"; W.gfCatBack(); ok("Undo leaves one she's changed since", I().b.status === "packed" && I().c.status === "here");
go(); W.gfCatMenu("k_ava", "main"); W.gfCatMenu("k_ava", "main"); ok("the same button closes it, nothing written", writes.length === 0 && !/gfCatPick/.test(html));
go(); W.gfShareSet("own"); W.gfCatMenu("k_ava", "main"); ok("with 👤 Just theirs on, only those", /Change all 2 presents/.test(html)); W.gfCatPick("packed"); ok("…the shared one is untouched", I().a.status === "out" && I().b.status === "packed");
W.gfCatMenu("k_ava", "sock"); ok("one present: says so", /Change this present to:/.test(html)); W.gfOpenPerson("k_ben"); ok("another person's page starts closed", !/gfCatPick|↩ Undo/.test(html));
dryOn = true; go(); W.gfCatMenu("k_ava", "main"); W.gfCatPick("given"); W.gfCatBack(); ok("dry run writes nothing", writes.length === 0); dryOn = false;
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"); ok("one GIFTCATSTATUS block", SRC.split("// GIFTCATSTATUS_START").length === 2 && SRC.split("// GIFTCATSTATUS_END").length === 2);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

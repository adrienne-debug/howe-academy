/*
 * Node tests for 🎁 Gifts — GIFTOWN (Andrew 2026-12-25: "if its split then its two individual gifts and price is split between the people if
 * its shared its one item shared and the cost is split. so split would mean when one person status changes the others doesnt shared it would").
 *   · ✂️ Split = a present each: own status, the price divided to the cent; the other lists and totals just see two presents
 *   · 🤝 Shared puts them back together; ▸ Advanced keeps "given one person at a time" (test_gifts_each.js)
 *   · one update naming only those presents; a new present, a receipt's ✏️ Fix prices, an uneven split, dry run
 *
 *   run:  node test_gifts_split_own.js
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
const I = () => T.data().items, all = () => Object.keys(I()).filter(k => I()[k].name === "Lotion 2-pack"), of = pid => all().find(k => I()[k].pids.join() === pid);
const open1 = o => { start(o); W.gfEditItem("a"); };

console.log("\n# Split = one each");
open1(); ok("the choice is just Shared or Split, Shared on; the rest is under ▸ Advanced", /gf-pick on" onclick="gfOwn\(0\)">🤝 Shared/.test(html) && /gfOwn\(1\)">✂️ Split/.test(html) && /▸ Advanced/.test(html) && !/gfEach|Who has theirs/.test(html));
W.gfOwn(1); const u = ups();
ok("one update, naming just these two", u.length === 1 && u[0].op === "update" && u[0].path === "gifts/items" && Object.keys(u[0].val).length === 2 && !("b" in u[0].val), u);
ok("two presents, one person each, the price divided", all().length === 2 && I()[of("k_ava")].paid === 10 && I()[of("k_ben")].paid === 10 && of("k_ava") === "a", I());
ok("they start where it was, and stay on the sheet", I()[of("k_ben")].status === "out" && T.edit().id === "a" && /gf-pick on" onclick="gfOwn\(1\)"/.test(html) && /Ben's: 🎄 Under the tree/.test(html.replace(/&#39;/g, "'")));
ok("the holiday's money is the same", T.occTot("x").paid === 30 && T.personTot("x", "k_ben").paid === 10);
W.gfSetDraw("status", "given"); ok("Ava's given: Ben's hasn't changed", I().a.status === "given" && I()[of("k_ben")].status === "out" && by("k_ava").given === 1 && !by("k_ben").given);
W.gfOwnOpen(of("k_ben")); W.gfSetDraw("status", "ordered"); ok("Ben's goes to any status; Ava's hasn't changed", I()[of("k_ben")].status === "ordered" && I().a.status === "given");
W.gfCancel(); W.gfOpenPerson("k_ben"); ok("Ben's page: ✂️ split with Ava, his own next step", /✂️ split with Ava/.test(html) && new RegExp("gfNext\\('" + of("k_ben") + "'\\)").test(html));
open1(); W.gfOwn(1); W.gfTogglePid("k_ben"); ok("tapping Ben under For opens his own, never a second one", T.edit().id === of("k_ben") && J(I().a.pids) === '["k_ava"]' && all().length === 2);
open1({ paid: 10.01, plan: 9, tax: 0.03 }); W.gfOwn(1); ok("odd cents still add up", Math.round((I()[of("k_ava")].paid + I()[of("k_ben")].paid) * 100) === 1001 && I()[of("k_ben")].plan === 4.5);
open1({ split: { k_ava: 75, k_ben: 25 } }); W.gfOwn(1); ok("her own cost split is followed", I()[of("k_ava")].paid === 15 && I()[of("k_ben")].paid === 5 && !I().a.split);
start(); W.gfOpenPerson("k_ben"); W.gfEditItem("a"); W.gfOwn(1); ok("from Ben's page the sheet stays on Ben's", I()[T.edit().id].pids.join() === "k_ben");
open1({ each: true, gave: { k_ava: true } }); ok("one marked the earlier way: Shared, with its box ticked", /type="checkbox"[^>]* checked onchange="gfEach/.test(html));
W.gfOwn(1); ok("…Split makes one each: Ava's given, Ben's not", I()[of("k_ava")].status === "given" && I()[of("k_ben")].status === "out" && all().every(k => !I()[k].each && !I()[k].gave), I());
open1({ wish: "ben/w1" }); W.gfOwn(1); ok("a wish stays with the kid who made it", !I().a.wish && I()[of("k_ben")].wish === "ben/w1");

console.log("\n# back to Shared");
open1({ paid: 10.01 }); W.gfOwn(1); writes.length = 0; W.gfOwn(0);
ok("one present again, the price added up, one update", all().length === 1 && J(I().a.pids) === '["k_ava","k_ben"]' && I().a.paid === 10.01 && !I().a.splitOf && !I().a.split && ups().length === 1 && T.edit().id === "a", [ups(), I()]);
W.gfSetDraw("status", "given"); ok("…and one status for both", by("k_ava").given === 1 && by("k_ben").given === 1);
open1(); W.gfOwn(1); W.gfSetDraw("status", "given"); let asked = ""; ctx.confirm = m => { asked = m; return false; }; W.gfOwn(0); ok("different statuses: she's asked, and no = nothing changes", /Under the tree for everyone/.test(asked) && all().length === 2, asked);
ctx.confirm = () => true; W.gfOwn(0); ok("yes = the one with more left to do", all().length === 1 && I().a.status === "out");
open1(); W.gfOwn(1); I()[of("k_ben")].paid = 4; W.gfOwn(0); ok("different prices: each still carries their own", I().a.paid === 14 && T.personTot("x", "k_ben").paid === 4 && T.personTot("x", "k_ava").paid === 20, T.personTot("x", "k_ben"));
open1(); W.gfOwn(1); I()[of("k_ben")].occ = "other"; W.gfEditItem("a"); ok("one moved to another holiday is left out", !/gfOwn\(/.test(html));

console.log("\n# a new present, a receipt, Advanced, dry run");
start(); W.gfNewItem("k_ava", "main"); W.gfTogglePid("k_ben"); W.gfSet("name", "Lotion 2-pack"); W.gfSet("paid", "8"); I().a.name = "old"; W.gfOwn(1); ok("nothing is added while it's open", !ups().length); W.gfCancel();
ok("closing it adds one each, half the price", all().length === 2 && all().every(k => I()[k].paid === 4 && I()[k].splitOf), I());
open1({ rcpt: "r1" }); W.gfOwn(1); W.gfCancel(); T.data().receipts = { r1: { occ: "x", store: "Shop", lines: [{ t: "Lotion", item: "a", p: 20 }] } };
W.gfRcptFix("r1"); ok("✏️ Fix prices names both and says what it was altogether", /Ava \+ Ben/.test(html) && !/\(was /.test(html)); W.gfRfixIn("p", 0, "30"); W.gfSave(); ok("…a new price is divided over both", I().a.paid === 15 && I()[of("k_ben")].paid === 15, I());
open1(); W.gfOwnMore(); ok("▸ Advanced: given one person at a time", /gfEach\(this\.checked\)/.test(html)); W.gfEach(1); ok("…saves as before", I().a.each === true && all().length === 1); W.gfOwn(0); ok("Shared turns it off", !I().a.each && all().length === 1);
dryOn = true; open1(); W.gfOwn(1); ok("dry run writes nothing", !writes.length); dryOn = false;
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"); ok("one GIFTOWN block", SRC.split("// GIFTOWN_START").length === 2 && SRC.split("// GIFTOWN_END").length === 2);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

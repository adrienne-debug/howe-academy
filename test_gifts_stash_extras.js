/*
 * Node tests for 🎁 Gifts — GIFTEXTRA (Andrew 2026-12-25: "the split needs an option to also add more than one stash person and each stash person
 * shows as a stash option"; "u can keep what you added as an advanced option").
 *   · ▸ Advanced on a split present: ＋ One for the Stash, as many as she likes; each its own row in 🗄 Stash with its own Bring in
 *   · the price is divided over all of them; an extra's part isn't in the holiday's money until it's brought in
 *
 *   run:  node test_gifts_stash_extras.js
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

const ex = () => all().filter(k => I()[k].occ === "_hold"), tot = () => Math.round(all().reduce((a, k) => a + (I()[k].paid || 0), 0) * 100) / 100;
open1({ paid: 21 }); ok("not offered while it's one shared present", !/gfExtraAdd/.test(html)); W.gfOwn(1); ok("on a split one it's behind ▸ Advanced", /▸ Advanced/.test(html) && !/gfExtraAdd/.test(html));
W.gfOwnMore(); ok("…which shows ＋ One for the Stash", /gfExtraAdd/.test(html)); writes.length = 0; W.gfExtraAdd();
ok("one update, naming just these three", ups().length === 1 && ups()[0].path === "gifts/items" && Object.keys(ups()[0].val).length === 3 && !("b" in ups()[0].val), ups());
ok("the price is divided over all three", all().every(k => I()[k].paid === 7) && ex().length === 1 && !I()[ex()[0]].pids && I()[ex()[0]].status === "here", I());
W.gfExtraAdd(); ok("a second one; the cents still add up", ex().length === 2 && tot() === 21 && T.edit().id === "a", tot());
ok("the holiday carries only its people's parts", Math.abs(T.occTot("x").paid - 10 - I().a.paid - I()[of("k_ben")].paid) < 0.001);
W.gfCancel(); W.gfGo("closet"); ok("🗄 Stash: a row and a Bring in for each", ex().every(k => new RegExp("gfBringIn\\('" + k + "'\\)").test(html)), html.length);
const one1 = ex()[0]; W.gfBringIn(one1); ok("one brought in, the other still waits", I()[one1].occ === "x" && ex().length === 1);
W.gfEditItem(one1); W.gfTogglePid("k_ben"); ok("a brought-in one can be given to anyone, even someone with one already", T.edit().id === one1 && J(I()[one1].pids) === '["k_ben"]', T.edit());
open1(); W.gfOwn(1); W.gfOwnMore(); W.gfExtraAdd(); W.gfExtraDrop(); ok("− takes one back, the price goes back to the two", !ex().length && I().a.paid === 10 && I()[of("k_ben")].paid === 10, I());
open1(); W.gfOwn(1); I().a.paid = 15; W.gfEditItem("a"); W.gfOwnMore(); W.gfExtraAdd(); ok("a price she's changed is never moved; the extra starts without one", I().a.paid === 15 && I()[of("k_ben")].paid === 10 && I()[ex()[0]].paid === undefined, I());
open1(); W.gfOwn(1); W.gfOwnMore(); W.gfExtraAdd(); W.gfOwn(0); ok("back to Shared: the extra stays in the Stash with its part", ex().length === 1 && tot() === 20 && I().a.pids.length === 2, I());
start(); W.gfEditItem("b"); W.gfOwnMore(); W.gfExtraAdd(); { const k = Object.keys(I()).find(x => I()[x].occ === "_hold"); ok("a present for one person can have extras too", I().b.paid === 5 && I()[k].paid === 5 && I()[k].name === "Kite", I()); }
W.gfEditItem("b"); ok("…and isn't called split with anyone", !/gfOwn\(1\)/.test(html));
open1({ rcpt: "r1" }); W.gfOwn(1); W.gfOwnMore(); W.gfExtraAdd(); W.gfExtraAdd(); W.gfCancel(); T.data().receipts = { r1: { occ: "x", store: "Shop", lines: [{ t: "Lotion", item: "a", p: 20 }] } };
W.gfRcptFix("r1"); ok("a receipt: what it cost altogether counts the extras", !/\(was /.test(html)); W.gfRfixIn("p", 0, "40"); W.gfSave(); ok("…and ✏️ Fix prices divides over them too", all().length === 4 && all().every(k => I()[k].paid === 10), I());
dryOn = true; start(); W.gfEditItem("b"); W.gfExtraAdd(); ok("dry run writes nothing", !writes.length); dryOn = false;
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"); ok("one GIFTEXTRA block", SRC.split("// GIFTEXTRA_START").length === 2 && SRC.split("// GIFTEXTRA_END").length === 2);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

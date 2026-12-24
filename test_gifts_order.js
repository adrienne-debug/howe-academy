/*
 * Node tests for 🎁 Gifts — GIFTORDER (Andrew's ask 2026-12-24: a bought present links to its order and shows its uploaded receipt).
 *   · store, day, order #, total, status and the receipt's photos on the present's sheet; photos read once a visit, only then
 *   · 📦 Open the order: the pasted link, else an Amazon order's page; only a real web link is ever drawn
 *   · the link saves once on the receipt (every present on it), or on a present with no receipt; an idea shows none of this
 *
 *   run:  node test_gifts_order.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const nodes = {}, root = el("content"), writes = [], onces = []; let toasts = [], broken = false;
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const JPG = "data:image/jpeg;base64,AAAA", PDF = "data:application/pdf;base64,BBBB";
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(JSON.stringify(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { onces.push(p); return broken ? Promise.reject(new Error("x")) : Promise.resolve({ val: () => [JPG, PDF] }); } }; } };
const ctx = { console, setTimeout, Date, Math, JSON, Promise, document, db, _todayStr: () => "2026-12-24", _dryRun: () => false, momHere: () => true, gwShowToast(m) { toasts.push(m); }, confirm: () => true, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx, O = T.order, ups = () => writes.filter(x => x.op !== "push"), tick = () => new Promise(r => setTimeout(r, 0));
const it = (name, status, x) => Object.assign({ occ: "x", pids: ["k_ava"], sec: "main", name, status }, x || {});
const D = () => ({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } } },
  receipts: { r1: { store: "Amazon", iso: "2026-12-10", orderNo: "112-1234567-7654321", total: 61.5, photoCount: 2, occ: "x", lines: [{ t: "Doll", item: "a" }] }, r2: { store: "Target", iso: "2026-12-11", orderNo: "9021", photoCount: 0, occ: "x", lines: [] }, r3: { store: "Shop", iso: "2026-12-11", photoCount: 1, occ: "x", lines: [] } },
  items: { a: it("Doll", "ordered", { rcpt: "r1", paid: 20, due: "2026-12-20", orderNo: "112-1234567-7654321" }), b: it("Kite", "here", { rcpt: "r2", paid: 9, where: "Attic" }), c: it("Sled", "here", { paid: 30, store: "Garage sale" }), d: it("Wish", "idea"), e: it("Bat", "here", { rcpt: "r3" }), g: it("Bike", "ordered", { from: "p-jo" }) }, people: { "p-jo": { name: "Jo", group: "mom" } } });
const start = () => { writes.length = 0; toasts = []; T.setData(D()); T.reset(); T.setRoot(root, "<nav/>"); T.draw(); };
(async () => {
console.log("\n# What a bought present shows");
start(); ok("nothing is read until a present opens", onces.length === 0);
W.gfEditItem("a"); let h = O.part();
ok("status and late, store, day, order #, receipt total", /🛒 Ordered/.test(h) && /late — due Dec 20/.test(h) && /Amazon · bought Dec 10 · order #112-1234567-7654321 · receipt total \$61\.50/.test(h), h);
ok("📦 Open the order goes to that Amazon order, in a new tab", /href="https:\/\/www\.amazon\.com\/[^"]*orderID=112-1234567-7654321" target="_blank" rel="noopener noreferrer"/.test(h));
ok("a different link can still be pasted over it", /Different order page link \(optional\)/.test(h));
ok("its photos are being read", onces.join() === "giftPhotos/r1" && /Loading 2 photos/.test(root.innerHTML));
await tick(); await tick(); h = root.innerHTML;
ok("the open sheet then shows the photo and the PDF", /gfOrdPhoto\(0\)"><img alt="" src="data:image/.test(h) && /gfRcptPdf\('r1',1\)/.test(h));
W.gfOrdPhoto(0); ok("tap → big", /gf-rcbig/.test(root.innerHTML)); W.gfOrdPhoto(0); ok("tap again → small", !/gf-rcbig/.test(root.innerHTML));
W.gfCancel(); W.gfEditItem("a"); ok("opening it again doesn't read again", onces.length === 1); W.gfCancel();
W.gfEditItem("b"); h = O.part(); ok("another store: the order #, spot, and a box for its link; no photos to read", /order #9021/.test(h) && /📍 Attic/.test(h) && /Order page link/.test(h) && !/Open the order/.test(h) && /typed in by hand/.test(h) && onces.length === 1); W.gfCancel();
W.gfEditItem("c"); ok("no receipt says so", /No receipt is linked/.test(O.part())); W.gfCancel();
W.gfEditItem("d"); ok("an idea shows none of it", O.part() === ""); W.gfCancel();
W.gfEditItem("g"); ok("nor one someone else is buying", O.part() === ""); W.gfCancel();
W.gfNewItem("k_ava", "main"); ok("nor a new one", O.part() === ""); W.gfCancel();
broken = true; W.gfEditItem("e"); await tick(); await tick(); ok("a failed read says so", /couldn't load/.test(root.innerHTML)); broken = false; W.gfCancel();
W.gfEditItem("e"); await tick(); await tick(); ok("…and opening it again tries again", /gfOrdPhoto\(0\)/.test(root.innerHTML)); W.gfCancel();
ok("looking writes nothing", writes.length === 0, writes);

console.log("\n# The order page link");
W.gfEditItem("b"); W.gfSet("orderUrl", "target.com/o/1"); W.gfSave(); ok("not a web link: nothing saved, the sheet stays", ups().length === 0 && T.edit() && /should start with https/.test(T.edit().note));
W.gfSet("orderUrl", " https://www.target.com/orders/1 "); W.gfSave();
{ const u = ups(); ok("saved once, on the receipt only", u.length === 1 && u[0].op === "set" && u[0].path === "gifts/receipts/r2/orderUrl" && u[0].val === "https://www.target.com/orders/1", u); }
W.gfEditItem("b"); ok("…and the button uses it", /href="https:\/\/www\.target\.com\/orders\/1"/.test(O.part())); writes.length = 0; W.gfSave(); ok("saving again without a change writes nothing", ups().length === 0);
W.gfEditItem("b"); W.gfSet("orderUrl", ""); W.gfSave(); ok("clearing it removes it", ups()[0].op === "remove" && ups()[0].path === "gifts/receipts/r2/orderUrl");
writes.length = 0; W.gfEditItem("c"); W.gfSet("orderUrl", "https://x.com/9"); W.gfSave(); ok("no receipt: kept on the present, ONE leaf", ups().length === 1 && ups()[0].path === "gifts/items/c/orderUrl" && T.data().items.c.orderUrl === "https://x.com/9");
W.gfEditItem("c"); W.gfSet("name", "Red sled"); W.gfSave(); ok("…and a later edit keeps it", T.data().items.c.orderUrl === "https://x.com/9" && JSON.stringify(ups()[1].val) === '{"name":"Red sled"}');
ok("only a real web link counts; an Amazon-looking number from another store doesn't", O.url({ orderUrl: "javascript:alert(1)" }) === "" && O.url({ orderUrl: 'https://a.com/"x' }) === "" && O.url({ store: "Target", orderNo: "112-1234567-7654321" }) === "" && O.url({ store: "Amazon", orderNo: "123" }) === "");
W.gfGo("receipts"); W.gfRcptToggle("r1"); ok("the opened receipt in 🧾 Receipts has the button too", /Open the order/.test(root.innerHTML));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();

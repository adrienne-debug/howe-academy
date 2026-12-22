/*
 * Node tests for 🎁 Gifts — GIFTSTEPS (Andrew's ask 2026-12-22: wrapped presents go to the bottom of a list, and a list is split by
 * where its presents are, "so it's easy to look what's left to do").
 *   run:  node test_gifts_steps.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const nodes = {}, root = el("content"), writes = [];
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => "2026-12-22", _dryRun: () => false, momHere: () => true, gwShowToast() {}, confirm: () => true, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx, it = (name, status, x) => Object.assign({ occ: "x", pids: ["k_ava"], sec: "main", name, status, where: "Attic", paper: "Plaid" }, x || {});
T.setData({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 }, sock: { name: "Stocking", emoji: "🧦", order: 1 } } } },
  items: { a: it("Aa", "wrapped"), b: it("Bb", "dropped"), c: it("Cc", "here"), d: it("Dd", "given"), e: it("Ee", "idea"), f: it("Ff", "here"), g: it("Gg", "ordered"), h: it("Hh", "here", { sec: "sock" }), i: it("Ii", "packed"), n: it("Nn", "wrapped", { pids: null }), m: it("Mm", undefined, { pids: null }) } });
T.reset(); T.setRoot(root, "<nav/>");
const names = h => (h.match(/<b>([A-Z][a-z])<\/b>/g) || []).map(x => x.slice(3, 5)).join(), heads = h => (h.match(/class="gf-step"[^>]*>[^<]+/g) || []).map(x => x.split(">")[1]);

W.gfOpenPerson("k_ava"); let h = root.innerHTML, main = h.slice(h.indexOf("🎁 Main"), h.indexOf("🧦 Stocking")), sock = h.slice(h.indexOf("🧦 Stocking"));
ok("a section: idea, ordered, here, then wrapped, packed, given, and dropped last", names(main) === "Ee,Gg,Cc,Ff,Aa,Ii,Dd,Bb", names(main));
ok("a heading with a count for each step", heads(main).join("|") === "💭 Idea · 1|🛒 Ordered · 1|📦 Here · 2|🎀 Wrapped · 1|🚗 Packed · 1|✅ Given · 1|✕ Dropped · 1", heads(main));
ok("a list all on one step has no heading", names(sock) === "Hh" && heads(sock).length === 0);
W.gfNext("c"); h = root.innerHTML; ok("marking one wrapped moves it down to Wrapped", names(h.slice(h.indexOf("🎁 Main"), h.indexOf("🧦 Stocking"))) === "Ee,Gg,Ff,Aa,Cc,Ii,Dd,Bb");
T.data().items.c.status = "here"; writes.length = 0;
W.gfBack(); h = root.innerHTML; h = h.slice(h.indexOf("Not for anyone yet")); ok("not for anyone yet: no status counts as an idea, first", names(h) === "Mm,Nn", names(h));
W.gfGo("wrap"); ok("🎀 To wrap: ordered and here apart", heads(root.innerHTML).join("|") === "🛒 Ordered · 1|📦 Here · 3", heads(root.innerHTML));
W.gfGo("where"); ok("📍 a spot: here before wrapped", names(root.innerHTML).indexOf("Hh") < names(root.innerHTML).indexOf("Aa") && heads(root.innerHTML).indexOf("🎀 Wrapped · 2") > heads(root.innerHTML).indexOf("📦 Here · 3"), heads(root.innerHTML));
W.gfGo("papers"); W.gfPaperOpen("Plaid"); h = root.innerHTML; ok("🎨 a paper: left to do first, wrapped lower", heads(h)[0] === "💭 Idea · 2" && names(h).indexOf("Ff") < names(h).indexOf("Aa"), heads(h));
ok("looking writes nothing", writes.length === 0, writes);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

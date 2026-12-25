/*
 * Node tests for 🎁 Gifts — GIFTSTMENU (Andrew 2026-12-25: "it would be easier if that button when clicked just showed a small menu to
 * click the status change").
 *   · the status under a present's name opens a small menu right there; a pick = ONE update of that present, and the menu closes
 *   · the same button or a tap elsewhere closes it, nothing written; it never opens the present; ☑ Select shows a plain status
 *   · a ✂️ split present: one person's part
 *
 *   run:  node test_gifts_status_menu.js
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
const menu = () => (html.match(/<div class="gf-stm">.*?<\/div><\/div>/) || [""])[0], picks = () => (menu().match(/gf-pick/g) || []).length - 1;

console.log("\n# The menu");
start(); W.gfOpenPerson("k_ava"); ok("each row's status is a button; no menu yet", /gf-stb"[^>]*onclick="event.stopPropagation\(\);gfStMenu\('b','k_ava'\)">🎄 Under the tree ▾</.test(html) && !menu());
W.gfStMenu("b", "k_ava"); ok("a tap opens one menu with all nine statuses, this one marked", picks() === 9 && html.split('class="gf-stm"').length === 2 && /gf-pick on"[^>]*>🎄 Under the tree/.test(menu()) && !T.edit(), menu());
W.gfStMenu("a", "k_ava"); ok("another present's status moves it there", html.split('class="gf-stm"').length === 2); W.gfStMenu("a", "k_ava"); ok("the same button closes it", !menu());
W.gfStMenu("b", "k_ava"); ok("a tap anywhere else closes it", /class="gf-stx" onclick="gfStMenu\(\)"/.test(html)); W.gfStMenu(); ok("…nothing written", !menu() && writes.length === 0);
W.gfStMenu("b", "k_ava"); W.gfStPick("packed", "k_ava"); ok("a pick saves at once, closes it, one log line", !menu() && ups().length === 1 && ups()[0].path === "gifts/items/b" && J(ups()[0].val) === '{"status":"packed"}' && J(logs()) === '["Kite → 🚗 Packed"]', [ups(), logs()]);
writes.length = 0; W.gfStMenu("b", "k_ava"); W.gfStPick("packed", "k_ava"); ok("the same status again = nothing written", writes.length === 0 && !menu());
W.gfStMenu("b", "k_ava"); W.gfStPick("idea", "k_ava"); ok("it can go back a step too", T.data().items.b.status === "idea");
start(); W.gfGo("where"); W.gfStMenu("b", ""); ok("it works in the other lists", picks() === 9); W.gfStMenu(); W.gfSelToggle(); ok("☑ Select: a plain status", !/gf-stb/.test(html)); W.gfSelToggle();

console.log("\n# Two people");
start(); W.gfOpenPerson("k_ava"); W.gfStMenu("a", "k_ava"); W.gfStPick("given", "k_ava"); ok("shared: given for both", it().status === "given" && by("k_ben").given === 1);
start(split()); W.gfOpenPerson("k_ava"); W.gfStMenu("a", "k_ava"); W.gfStPick("given", "k_ava"); ok("split, on Ava's page: only Ava's", one({ status: "out", gave: { k_ava: true } }) && J(logs()) === '["Lotion 2-pack → ✅ Given (Ava\'s)"]', [ups(), logs()]);
W.gfStMenu("a", "k_ava"); ok("…Ava's menu now marks ✅ Given", /gf-pick on"[^>]*>✅ Given</.test(menu())); W.gfStPick("wrapped", "k_ava"); ok("…another status takes it back", it().status === "wrapped" && !it().gave, it());
start(split({ gave: { k_ava: true } })); W.gfGo("where"); W.gfStMenu("a", ""); ok("split, in another list: ✅ Given to whoever is waiting", /✅ Given to Ben</.test(menu()) && !/Given to Ava|>✅ Given</.test(menu()), menu()); W.gfStPick("given", "k_ben"); ok("…the last one = ✅ Given", it().status === "given" && !it().gave);

dryOn = true; start(); W.gfStMenu("b", ""); W.gfStPick("given", ""); ok("dry run writes nothing", writes.length === 0); dryOn = false;
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"); ok("one GIFTSTMENU block", SRC.split("// GIFTSTMENU_START").length === 2 && SRC.split("// GIFTSTMENU_END").length === 2);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

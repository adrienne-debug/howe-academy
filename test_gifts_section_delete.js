/*
 * Node tests for 🎁 Gifts — GIFTSECDEL (Andrew 2026-12-25: "i need the ability to delete sections").
 *   · 🗑 on each section, in a group's ✏️ Sections and in a holiday's ✏️; asked first; presents move to the first one left, never deleted
 *   · one update naming only the section, its presents and its own budgets; there's always one section left
 *
 *   run:  node test_gifts_section_delete.js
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
const it = (occ, pids, sec, name) => ({ occ, pids, sec, name, status: "here", paid: 5, ts: 1 });
let said = "", yes = true; ctx.confirm = m => { said = m; return yes; };
const start = fn => {
  T.setData({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 }, sock: { name: "Stocking", emoji: "🧦", order: 1 } } }, y: { name: "Easter", date: "2027-04-01", secs: { sock: { name: "Basket", order: 0 } } } },
    groups: { dad: { secs: { gifts: { name: "Gifts", emoji: "🎁", order: 0 }, eve: { name: "Christmas Eve", emoji: "🌙", order: 1 } } } }, people: { jo: { name: "Jo", group: "dad" }, sue: { name: "Sue", group: "mom" } },
    plan: { x: { k_ava: { budget: 50, sec: { sock: 10, main: 40 } }, g_kids: { secEach: { sock: 5 } }, jo: { sec: { eve: 9 } }, sue: { sec: { eve: 3 } } } },
    items: { a: it("x", ["k_ava"], "sock", "Socks"), b: it("x", ["k_ava"], "main", "Kite"), c: it("y", ["k_ava"], "sock", "Egg"), d: it("x", ["jo"], "eve", "Mug"), e: it("y", ["jo"], "eve", "Cup"), f: it("x", ["sue"], "eve", "Pan") } });
  T.reset(); T.setOcc("x"); T.setRoot(root, "<nav/>"); yes = true; said = ""; fn && fn(); writes.length = 0;
};
const I = () => T.data().items, dels = () => (html.match(/gfSecDel\(/g) || []).length, F = () => T.edit().form;

console.log("\n# a group's sections");
start(() => W.gfGrpSecs("dad")); ok("a 🗑 on each", dels() === 2); yes = false; W.gfSecDel(1); ok("asked first, with where its presents go; no = nothing", /"Christmas Eve"\? Its 2 presents move to Gifts\. The budget set for it goes too\./.test(said) && !ups().length && T.data().groups.dad.secs.eve, said);
yes = true; W.gfSecDel(1); ok("one update, naming only the section, its presents and its budget", ups().length === 1 && ups()[0].path === "gifts" && J(ups()[0].val) === J({ "groups/dad/secs/eve": null, "items/d/sec": "gifts", "items/e/sec": "gifts", "plan/x/jo/sec/eve": null }), ups());
ok("its presents moved, in every holiday; another group's stay", I().d.sec === "gifts" && I().e.sec === "gifts" && I().f.sec === "eve" && T.data().plan.x.sue.sec.eve === 3 && !T.data().groups.dad.secs.eve);
ok("the pop-up stays, without it; the last one, 🎁 Gifts, has no 🗑", T.edit().kind === "gsecs" && F().secs.length === 1 && !dels()); writes.length = 0; W.gfSave(); ok("closing writes nothing more", !ups().length, ups());
start(() => { delete T.data().groups.dad.secs.gifts; W.gfGrpSecs("dad"); }); W.gfSecDel(0); ok("a group's only section gives way to plain 🎁 Gifts", !T.data().groups.dad.secs && I().d.sec === "gifts" && F().secs.length === 1 && F().secs[0].virtual, T.data().groups);

console.log("\n# a holiday's sections (the kids')");
start(() => W.gfOccEdit()); W.gfSecDel(0); ok("Main deleted: its presents go to Stocking", I().b.sec === "sock" && I().a.sec === "sock" && !T.data().occasions.x.secs.main && !T.data().plan.x.k_ava.sec.main, ups());
ok("the last one can't be deleted", !dels()); writes.length = 0; W.gfSecDel(0); ok("…not even by a stray tap", !ups().length && T.data().occasions.x.secs.sock);
start(() => W.gfOccEdit()); W.gfSecDel(1); ok("only this holiday's: Easter's of the same name stays, and other groups' presents", I().a.sec === "main" && I().c.sec === "sock" && I().d.sec === "eve" && T.data().occasions.y.secs.sock && T.data().plan.x.g_kids.secEach.sock === undefined, ups());
W.gfCancel(); W.gfOpenPerson("k_ava"); ok("Ava's page: one section with both", !/Stocking/.test(html) && /Socks/.test(html) && /Kite/.test(html));

console.log("\n# not saved yet, renamed, dry run");
start(() => W.gfOccEdit()); W.gfSecAdd(); W.gfSecDel(2); ok("a new empty one just goes, no question", F().secs.length === 2 && !said && !ups().length);
W.gfSecEdit(1, "name", "Socks!"); W.gfSecDel(1); ok("a name typed just before is used in the question", /"Socks!"/.test(said), said);
dryOn = true; start(() => W.gfOccEdit()); W.gfSecDel(1); ok("?dryrun=1 writes nothing", !writes.length); dryOn = false;
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"); ok("one GIFTSECDEL block", SRC.split("// GIFTSECDEL_START").length === 2 && SRC.split("// GIFTSECDEL_END").length === 2);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

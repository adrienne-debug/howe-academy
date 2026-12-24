/*
 * Node tests for 🎁 Gifts — GIFTAUTOALL (Andrew 2026-12-24: "yes all save on their own please").
 *   · what's already there (budget, person, group, sections, occasion, paper, receipt prices, ⚖️, ⏰, 📍, 🛒) saves on a tap / on leaving
 *     a box, only what changed; nothing changed = nothing written; what can't be saved says ⚠ and Done waits for it
 *   · something new, and ↪ Move, saves when its pop-up closes any way; untouched adds nothing; "Don't add it" leaves without saving
 *   · one log line per visit; a second save never adds a section or a date twice; ?dryrun=1 writes nothing
 *
 *   run:  node test_gifts_autosave_all.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const nodes = {}, writes = []; let draws = 0, html = "", dryOn = false; const toasts = [];
const root = { querySelector() { return null; }, set innerHTML(v) { draws++; html = v; }, get innerHTML() { return html; } };
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(JSON.stringify(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => "2026-12-24", _dryRun: () => dryOn, momHere: () => true, gwShowToast: m => toasts.push(m), confirm: () => true, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx, ups = () => writes.filter(x => x.op !== "push"), logs = () => writes.filter(x => x.path === "gifts/log").map(x => x.val.text), J = JSON.stringify;
const D = () => ({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } }, y: { name: "Easter", kind: "other", date: "2027-04-01", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } } },
  groups: { mom: { name: "Mom's side", emoji: "👵", order: 1 } }, people: { "p-nan": { name: "Nan", group: "mom", note: "Tea", ts: 1 } },
  papers: { pp: { name: "Red dots", occ: "x", pids: ["k_ava"], ts: 1 } }, plan: { x: { k_ava: { more: { on: true, left: 10 } } } },
  receipts: { r1: { occ: "x", store: "Shop", total: 30, lines: [{ n: "Doll", p: 20, item: "a" }, { n: "Kite", p: 10, item: "b" }] } },
  items: { a: { occ: "x", pids: ["k_ava"], sec: "main", name: "Doll", status: "here", paid: 20, rcpt: "r1", ts: 1 }, b: { occ: "x", pids: ["k_ben"], sec: "main", name: "Kite", status: "here", paid: 10, rcpt: "r1", ts: 2 } } });
const start = fn => { T.setData(D()); T.reset(); T.setOcc("x"); T.setRoot(root, "<nav/>"); fn && fn(); writes.length = 0; toasts.length = 0; };
const only = (path, val) => ups().length === 1 && ups()[0].path === path && (val === undefined || J(ups()[0].val) === J(val));
const F = () => T.edit().form, note = () => nodes["gf-saved"].textContent || "";

console.log("\n# Already there: a tap or leaving a box saves");
start(() => W.gfBudget("k_ben")); ok("Done, and no Save or Cancel", />Done</.test(html) && !/>Save<|>Cancel</.test(html) && /Changes save as you make them/.test(html));
let d0 = draws; W.gfSet("budget", "150"); ok("typing alone writes nothing", writes.length === 0); W.gfAutoIn();
ok("budget: saved on leaving the box, sheet open, not redrawn", only("gifts/plan/x/k_ben", { budget: 150 }) && T.edit() && draws === d0 && note() === "✓ Saved", ups());
W.gfSet("budget", "175"); W.gfAutoIn(); ok("…no log or toast yet", logs().length === 0 && toasts.length === 0); W.gfSave();
ok("Done closes: one log line for the visit", !T.edit() && J(logs()) === J(["Budget Ben → $175"]) && ups().length === 2, logs());
start(() => W.gfBudget("k_ava")); W.gfSet("budget", "90"); W.gfCancel(); ok("✕ / a tap outside keeps what was typed (the 🛒 mark stays)", !T.edit() && only("gifts/plan/x/k_ava") && ups()[0].val.budget === 90 && ups()[0].val.more.left === 10, ups());
start(() => W.gfEditPerson("p-nan")); T.data().people["p-nan"].sizes = "M"; W.gfSet("note", "Tea and jam"); W.gfAutoIn();
ok("person: only the changed field; another device's change stays", only("gifts/people/p-nan", { note: "Tea and jam" }) && T.data().people["p-nan"].sizes === "M", ups());
W.gfPdTick("b", "card"); ok("…a tick saves on the tap", ups().length === 2 && J(ups()[1].val) === '{"bdayGets/card":true}');
W.gfSet("name", "  "); W.gfAutoIn(); ok("…a blank name isn't saved and says so", ups().length === 2 && /^⚠ Not saved yet: Needs a name/.test(note()) && T.data().people["p-nan"].name === "Nan");
W.gfSave(); ok("…Done waits and says why", T.edit() && toasts.pop() === "Needs a name"); W.gfCancel(); ok("…✕ closes, the old name stays", !T.edit() && T.data().people["p-nan"].name === "Nan" && logs().length === 1);
start(() => W.gfEditPerson("p-nan")); W.gfPdAdd(); W.gfAutoIn(); ok("a new empty date row: nothing written, no warning", writes.length === 0 && !/⚠/.test(T.edit().note || ""));
W.gfPdSet(0, "m", "6"); W.gfAutoIn(); ok("half a date: nothing written, ⚠", writes.length === 0 && /⚠/.test(note())); W.gfAutoIn(); W.gfSave(); ok("…Done waits (even asked twice)", T.edit() && toasts.length === 1);
W.gfPdSet(0, "d", "4"); W.gfAutoIn(); const id = Object.keys(ups()[0].val)[0]; W.gfPdTick(0, "card"); W.gfPdSet(0, "d", "5"); W.gfAutoIn();
ok("finished: added once, then only its changed leaves", /^dates\/[^/]+$/.test(id) && J(ups()[1].val) === J({ [id + "/gets/card"]: true }) && J(ups()[2].val) === J({ [id + "/date"]: "--06-05" }) && Object.keys(T.data().people["p-nan"].dates).length === 1, ups());
W.gfPdDel(0); ok("…removed on the tap", J(ups()[3].val) === J({ [id]: null }) && !T.data().people["p-nan"].dates);
start(() => W.gfEditGroup("mom")); W.gfSet("name", "Gran's side"); W.gfAutoIn(); ok("group: renamed on leaving the box", only("gifts/groups/mom") && ups()[0].val.name === "Gran's side");
start(() => W.gfGrpSecs("mom")); W.gfSecAdd(); { const i = F().secs.length - 1; W.gfSecEdit(i, "name", "Baking"); W.gfAutoIn(); const n = ups().length; W.gfSecEdit(i, "name", "Baking things"); W.gfAutoIn();
  const S = Object.values(T.data().groups.mom.secs).map(s => s.name); ok("group sections: a new one is added once, then renamed", n >= 1 && ups().length === n + 1 && ups()[n - 1].path === ups()[n].path && S.filter(x => /Baking/.test(x)).length === 1, ups()); }
start(() => W.gfOccEdit()); W.gfSecAdd(); W.gfAutoIn(); ok("occasion: an empty new section writes nothing", writes.length === 0);
W.gfSecEdit(1, "name", "Stocking"); W.gfAutoIn(); W.gfSecEdit(1, "name", "Stockings"); W.gfAutoIn(); { const S = T.data().occasions.x.secs;
  ok("…named: added once, then renamed, keeping its order", ups().length === 2 && ups().every(u => u.path === "gifts/occasions/x/secs/stocking") && J(S.stocking) === J({ name: "Stockings", emoji: "🎁", order: 1 }) && Object.keys(S).length === 2, ups()); }
W.gfSet("budget", "500"); W.gfAutoIn(); ok("…its budget: only that field", J(ups()[2].val) === '{"budget":500}' && ups()[2].path === "gifts/occasions/x"); W.gfSave(); ok("…one log line", J(logs()) === '["Edited Christmas 2026"]');
start(() => W.gfPaperEdit("pp")); W.gfPaperPid("k_ben"); ok("paper: a kid tapped saves", only("gifts/papers/pp") && J(ups()[0].val.pids) === '["k_ava","k_ben"]' && T.edit(), ups());
start(() => W.gfRcptFix("r1")); W.gfRfixIn("total", null, "40"); W.gfAutoIn(); ok("receipt prices: the receipt and its two presents, once", ups().map(u => u.path).join() === "gifts/receipts/r1,gifts/items/a,gifts/items/b" && T.data().items.a.paid === 20, ups());
start(() => W.gfEvenEdit()); W.gfSet("pct", "20"); W.gfAutoIn(); ok("⚖️ saves", only("gifts/settings/even", { pct: 20, n: 2 }));
start(() => W.gfPrTimes()); W.gfSet("present", "9"); W.gfAutoIn(); W.gfSet("have", "8"); W.gfAutoIn(); ok("⏰ saves only the number changed", J(ups().map(u => u.val)) === '[{"present":9},{"have":8}]', ups());
start(() => W.gfSpotPick("a,b")); W.gfSetDraw("where", "Attic"); ok("📍 a spot tapped saves both", J(ups().map(u => u.val)) === '[{"where":"Attic"},{"where":"Attic"}]' && T.edit());
start(() => W.gfMore("k_ava")); W.gfSet("left", "25"); W.gfAutoIn(); ok("🛒 $ left saves; ✅ Finished takes them off", only("gifts/plan/x/k_ava/more") && ups()[0].val.left === 25 && /Finished — take off the list/.test(html)); W.gfMoreDone(); ok("…off", ups()[1].op === "remove" && !T.edit());

console.log("\n# Opened and left alone = nothing written");
[["budget", () => W.gfBudget("k_ben")], ["person", () => W.gfEditPerson("p-nan")], ["kid", () => W.gfEditPerson("k_ava")], ["group", () => W.gfEditGroup("mom")], ["sections", () => W.gfGrpSecs("mom")], ["occasion", () => W.gfOccEdit()], ["paper", () => W.gfPaperEdit("pp")],
  ["prices", () => W.gfRcptFix("r1")], ["even", () => W.gfEvenEdit()], ["times", () => W.gfPrTimes()], ["spot", () => W.gfSpotPick("a")], ["more", () => W.gfMore("k_ava")], ["move", () => W.gfMove("a")],
  ["new present", () => W.gfNewItem("k_ava", "main")], ["new person", () => W.gfNewPerson()], ["new group", () => W.gfNewGroup()], ["new occasion", () => W.gfNewOcc()], ["new paper", () => W.gfPaperNew()], ["new receipt", () => W.gfRcptNew()]]
  .forEach(([n, f]) => { start(f); W.gfAutoIn(); W.gfCancel(); ok(n, writes.length === 0 && !T.edit(), [writes, T.edit()]); });

console.log("\n# Something new, and ↪ Move: saved when the pop-up closes");
const NEW = [["present", () => W.gfNewItem("k_ben", "main"), "Ball", /^gifts\/items\//], ["person", () => W.gfNewPerson(), "Uncle Ed", /^gifts\/people\/p-uncle-ed$/], ["group", () => W.gfNewGroup(), "Church", /^gifts\/groups\/church$/],
  ["occasion", () => W.gfNewOcc(), "Ava's birthday", /^gifts\/occasions\//], ["paper", () => W.gfPaperNew(), "Snowmen", /^gifts\/papers\//]];
NEW.forEach(([n, f, name, re]) => {
  start(f); ok("new " + n + ": Done · Don't add it", />Done</.test(html) && />Don't add it</.test(html) && !/>Save</.test(html));
  W.gfSet("name", name); W.gfAutoIn(); ok("…not added half-typed", writes.length === 0); W.gfCancel(); ok("…✕ or a tap outside adds it once", !T.edit() && ups().filter(u => re.test(u.path)).length === 1 && ups().length === 1, ups());
  start(f); W.gfSet("name", name); W.gfDrop(); ok("…Don't add it: nothing written", !T.edit() && writes.length === 0);
});
start(() => W.gfNewItem("k_ava", "main")); W.gfSetDraw("status", "ordered"); W.gfCancel(); ok("a new present with no name stays open and asks", T.edit() && writes.length === 0 && toasts.pop() === "What is it?");
start(() => W.gfMove("a")); W.gfTogglePid("k_ben"); ok("↪ Move: nothing until it closes", writes.length === 0 && />Don't move it</.test(html)); W.gfCancel(); ok("…then moved once", !T.edit() && ups().length === 1 && ups()[0].path === "gifts/items/a" && logs().length === 1, ups());
start(() => W.gfMove("a")); W.gfTogglePid("k_ben"); W.gfDrop(); ok("…Don't move it: nothing", writes.length === 0 && !T.edit());

console.log("\n# ?dryrun=1");
dryOn = true; start(() => W.gfBudget("k_ben")); W.gfSet("budget", "5"); W.gfAutoIn(); W.gfSave(); start(() => W.gfNewPerson()); W.gfSet("name", "Zed"); W.gfCancel(); ok("nothing written", writes.length === 0); dryOn = false;
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"); ok("one GIFTAUTOALL block", SRC.split("// GIFTAUTOALL_START").length === 2 && SRC.split("// GIFTAUTOALL_END").length === 2);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

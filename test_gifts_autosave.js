/*
 * Node tests for 🎁 Gifts — GIFTAUTO (Andrew's ask 2026-12-24: "automatically save when I click an option instead of having to push the
 * save button").
 *   · a tap on an option = ONE update of only what changed, at once; the sheet stays open; a typed box saves when she leaves it
 *   · a save from a typed box never redraws the sheet; Done / ✕ / a tap outside close it and keep what was typed
 *   · another device's change meanwhile stays; one log line and one "Done shopping?" at the end; a new present is added when its sheet closes
 *
 *   run:  node test_gifts_autosave.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const nodes = {}, writes = []; let draws = 0, html = "";
const root = { querySelector() { return null; }, set innerHTML(v) { draws++; html = v; }, get innerHTML() { return html; } };
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(JSON.stringify(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => "2026-12-24", _dryRun: () => false, momHere: () => true, gwShowToast() {}, confirm: () => true, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx, ups = () => writes.filter(x => x.op !== "push"), logs = () => writes.filter(x => x.path === "gifts/log").map(x => x.val.text), J = JSON.stringify;
const D = () => ({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 }, sock: { name: "Stocking", emoji: "🧦", order: 1 } } } },
  plan: { x: { k_ava: { more: { on: 1 } } } }, items: { a: { occ: "x", pids: ["k_ava"], sec: "main", name: "Doll", status: "here", paid: 20, returnBy: "2027-01-31", ts: 1 }, b: { occ: "x", pids: ["k_ava"], sec: "main", name: "Kite", status: "idea", ts: 2 } } });
const start = id => { T.setData(D()); T.reset(); T.setRoot(root, "<nav/>"); W.gfEditItem(id || "a"); writes.length = 0; };

console.log("\n# A tap saves");
start(); ok("the sheet has Done, not Save / Cancel", /onclick="gfSave\(\)">Done</.test(html) && !/>Cancel</.test(html) && /Changes save as you make them/.test(html));
W.gfSetDraw("status", "wrapped");
ok("one tap = ONE update of that field, right away", J(writes) === '[{"op":"update","path":"gifts/items/a","val":{"status":"wrapped"}}]', writes);
ok("the sheet stays open and says ✓ Saved", T.edit() && T.edit().id === "a" && /id="gf-saved"[^>]*>✓ Saved</.test(html));
W.gfSetDraw("sec", "sock"); W.gfTogglePid("k_ben"); W.gfNeed("build"); W.gfSetDraw("paper", "Plaid");
ok("section, who it's for, jobs and paper each save alone", ups().slice(1).map(x => J(x.val)).join("|") === '{"sec":"sock"}|{"pids":["k_ava","k_ben"]}|{"needs":{"build":true}}|{"paper":"Plaid"}', ups());
{ const n = ups().length; W.gfSetDraw("paper", "Plaid"); ok("tapping what's already picked writes nothing", ups().length === n); }
W.gfNeed("build"); ok("untick takes it away", J(ups().pop().val) === '{"needs":null}' && !("needs" in T.data().items.a));
ok("no log line yet", logs().length === 0);
W.gfSave(); ok("Done closes it: one log line, nothing more to save", T.edit() === null && logs().length === 1 && /^Edited: Doll → Ava \+ Ben \$20$/.test(logs()[0]), logs());
ok("fields the sheet doesn't show are untouched", T.data().items.a.returnBy === "2027-01-31" && T.data().items.a.ts === 1);

console.log("\n# Typed boxes");
start(); W.gfSet("paid", "18.5"); ok("nothing while typing", writes.length === 0);
{ const n = draws; W.gfAutoIn(); ok("leaving the box saves it, without redrawing the sheet", J(ups()) === '[{"op":"update","path":"gifts/items/a","val":{"paid":18.5}}]' && draws === n && nodes["gf-saved"].textContent === "✓ Saved", ups()); }
ok("the pop-up listens for changed boxes", /class="gf-sh" onchange="gfAutoIn\(\)"/.test(html));
W.gfSet("where", "Attic"); W.gfCancel(); ok("✕ keeps what was typed", T.edit() === null && T.data().items.a.where === "Attic");
start(); W.gfSet("name", "  "); W.gfSetDraw("status", "wrapped"); W.gfSave(); ok("a blank name is never saved; the rest is", T.data().items.a.name === "Doll" && T.data().items.a.status === "wrapped" && !ups().some(x => "name" in x.val));
start(); W.gfSet("fromNew", "Aunt Mo"); W.gfAutoIn(); W.gfAutoIn(); W.gfSave();
ok("a typed giver is added once and picked", ups().filter(x => /^gifts\/people/.test(x.path)).length === 1 && T.data().items.a.from === "p-aunt-mo", ups());

console.log("\n# Around it");
start(); W.gfCancel(); W.gfEditItem("a"); W.gfSave(); ok("open and close = no writes, no log", writes.length === 0, writes);
start(); T.data().items.a.paid = 99; W.gfSetDraw("status", "wrapped"); ok("a price changed on another device meanwhile stays", T.data().items.a.paid === 99 && J(ups()[0].val) === '{"status":"wrapped"}');
start("b"); W.gfSetDraw("status", "ordered"); ok("bought for someone still 🛒: not asked mid-edit", T.edit().kind === "item"); W.gfSave(); ok("…asked when it closes", T.edit() && T.edit().kind === "more", T.edit()); W.gfCancel();
start(); W.gfSetDraw("status", "wrapped"); W.gfMove("a"); ok("↪ Move from the sheet: saved and logged first", T.edit().kind === "move" && logs().length === 1);
start(); W.gfCancel(); W.gfNewItem("k_ava", "main"); W.gfSet("name", "Ball"); W.gfSetDraw("status", "here"); W.gfAutoIn();
ok("a new present: nothing until its sheet closes (Done · Don't add it)", writes.length === 0 && />Done</.test(html) && />Don't add it</.test(html));
W.gfSave(); ok("…then ONE set", ups().length === 1 && ups()[0].op === "set" && ups()[0].val.status === "here" && /^Added: Ball/.test(logs()[0]));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

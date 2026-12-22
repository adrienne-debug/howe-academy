/*
 * Node tests for 🎁 Gifts — GIFTFIND (Andrew's ask 2026-12-22: "search presents by the name of it to figure out who it belongs to").
 *   · every typed word must be in the name; capitals, accents, punctuation don't matter; nothing but the name is searched
 *   · this holiday first, then the Stash, then other holidays newest first; presents someone else is buying are found too
 *   · each answer says who it's for; ✕ brings the view back; typing redraws only what's under the box; nothing is ever written
 *
 *   run:  node test_gifts_search.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() { document.activeElement = this; }, setSelectionRange(a, b) { this.sel = [a, b]; }, appendChild() {} }; }
const nodes = {}, root = el("content"), writes = [];
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = op => p => v => { writes.push({ op, path: p, val: v }); };
const db = { ref(p) { return { set: w("set")(p), update: w("update")(p), remove: w("remove")(p), push: w("push")(p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => "2026-12-22", _dryRun: () => false, momHere: () => true, gwShowToast() {}, confirm: () => true,
  HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx, F = T.find;
const HOLD = (fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8").match(/GF_HOLD\s*=\s*"([^"]+)"/) || [])[1];
const D = () => ({
  occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25" }, y: { name: "Christmas 2025", kind: "christmas", date: "2025-12-25", closed: true }, z: { name: "Christmas 2024", kind: "christmas", date: "2024-12-25", closed: true } },
  people: { "p-jo": { name: "Grandma Jo", group: "mom" } },
  items: {
    old: { occ: "z", pids: ["k_ava"], name: "Lego car", status: "given" }, last: { occ: "y", pids: ["k_ben"], name: "Lego boat", status: "given" },
    held: { occ: HOLD, name: "LEGO flowers", status: "here" },
    a: { occ: "x", pids: ["k_ava", "k_ben"], name: "Lego's Treehouse", status: "here", where: "Attic" },
    b: { occ: "x", pids: ["k_ben"], name: "Kite", status: "here", where: "Lego bin", note: "lego" },
    g: { occ: "x", pids: ["k_ava"], name: "Pokémon Lego", from: "p-jo", status: "idea" } } });
const start = () => { writes.length = 0; T.setData(D()); T.reset(); T.setRoot(root, "<nav/>"); T.draw(); };
const ids = q => Array.from(F.hits(q), i => i.id).join();

console.log("\n# What it finds");
start();
ok("this holiday, then the Stash, then newest past holiday first", ids("lego") === "a,g,held,last,old", ids("lego"));
ok("only the name counts, not the spot or the note", ids("lego").split(",").indexOf("b") < 0);
ok("every word, any order; capitals, accents and punctuation don't matter", ids("TREE lego") === "a" && ids("legos") === "a" && ids("pokemon") === "g");
ok("nothing typed (or only spaces or marks) finds nothing", ids("") === "" && ids("  ") === "" && ids("!") === "");

console.log("\n# On screen");
ok("the box is at the top, empty, with the usual view under it", /id="gf-find"[^>]*value=""/.test(root.innerHTML) && /gf-prow/.test(root.innerHTML));
document.activeElement = null; const before = root.innerHTML;
W.gfFindSet("tree"); let h = nodes["gf-find-body"].innerHTML;
ok("typing redraws only what's under the box", root.innerHTML === before && /Treehouse/.test(h));
ok("the answer says who it's for, its holiday and where it is", /For Ava \+ Ben</.test(h) && /Christmas 2026/.test(h) && /📍 Attic/.test(h) && !/gf-prow/.test(h));
W.gfFindSet("lego"); h = nodes["gf-find-body"].innerHTML;
ok("one for no one, one from Grandma Jo, the Stash and past holidays all show", /Not for anyone yet/.test(h) && /from Grandma Jo/.test(h) && /🗄 Stash/.test(h) && /Christmas 2025[\s\S]*Christmas 2024/.test(h));
W.gfFindSet("<b>zzz"); h = nodes["gf-find-body"].innerHTML;
ok("no match says so, and what she typed is escaped", /No present with “&lt;b&gt;zzz” in its name/.test(h));
T.draw(); ok("a full redraw keeps what's typed", /value="&lt;b&gt;zzz"/.test(root.innerHTML) && /No present with/.test(root.innerHTML));
W.gfFindClear(); ok("✕ brings the view back", F.q() === "" && /gf-prow/.test(root.innerHTML));

console.log("\n# The cursor, ☑ Select, a fresh visit");
{ const box = nodes["gf-find"]; box.selectionStart = 2; box.selectionEnd = 2; document.activeElement = box; const fresh = el("gf-find");
  const get = document.getElementById; document.getElementById = id => id === "gf-find" ? fresh : get(id);
  T.draw(); ok("a redraw while typing puts the cursor back in the new box", document.activeElement === fresh && fresh.sel && fresh.sel.join() === "2,2", fresh.sel); document.getElementById = get; }
W.gfGo("wrap"); W.gfSelToggle(); W.gfFindSet("kite"); ok("typing turns ☑ Select off", T.selOn() === false && /gfEditItem\('b'\)/.test(root.innerHTML));
W.renderGifts(root, "<nav/>"); ok("a fresh visit starts with an empty box", F.q() === "");
T.setData({ occasions: D().occasions }); T.draw(); ok("no presents yet: no box", !/id="gf-find"/.test(root.innerHTML));
T.setData(D()); W.gfGo("dates"); ok("not on 🎂 People & dates", !/id="gf-find"/.test(root.innerHTML));
ok("nothing was ever written", writes.length === 0, writes);

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

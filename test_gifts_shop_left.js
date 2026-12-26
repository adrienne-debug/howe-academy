/*
 * Node tests for 🛍 Shop "what do I have left" (SHOPLEFT, her ask 2026-12-13): people with nothing yet show first.
 *   · ⚖️ Even: kids side by side by dollars (paid + still planned) AND number of gifts; a shared present counts for each kid
 *     with their share; returned/dropped don't count; amber past her thresholds (default 15% / 2 gifts; ✏️ = ONE set)
 *   · 🎀 To wrap (here, by paper) · 📍 Where (in the house, by spot) · 📦 Coming (ordered, late first) · 🛍 Shop (ideas by store)
 *     · 🗄 Closet (for no one yet) — groups ignore upper/lower case
 *   · ☑ Select + a status = one targeted update per present; "All wrapped" the same
 *   · 🌙 Eve: gather tick = ONE update (given ↔ what it was); jobs from 🔋/🔧/🔌; her own lines; copy last time's list
 *   · new fields: due + needs
 *
 *   run:  node test_gifts_views.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }

function el(id) { return { id, innerHTML: "", value: "", classList: { contains() { return false; }, add() {}, remove() {} }, querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const nodes = {}; const root = el("content");
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null };
const writes = [], listens = [];
let dryRun = false, mom = true;
const db = { ref(p) { return { set(v) { writes.push({ op: "set", path: p, val: JSON.parse(JSON.stringify(v)) }); }, update(v) { writes.push({ op: "update", path: p, val: JSON.parse(JSON.stringify(v)) }); }, remove() { writes.push({ op: "remove", path: p }); }, push(v) { writes.push({ op: "push", path: p, val: v }); }, on(ev, fn) { listens.push(p); } }; } };
const LS = {};
const ctx = { console, Date, Math, JSON, document, db, _todayStr: () => "2026-11-20", _dryRun: () => dryRun, momHere: () => mom, gwShowToast() {}, confirm: () => true,
  HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'lincoln',name:'Lincoln',color:'#2563eb'},{id:'ellis',name:'Ellis',color:'#16a34a'},{id:'lucy',name:'Lucy',color:'#db2777'},{id:'julian',name:'Julian',color:'#d97706'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx;
const reset = d => { writes.length = 0; T.setData(d || {}); T.reset(); for (const k in LS) delete LS[k]; };


const D = () => ({ people: { p_gma: { name: "Grandma", group: "other" }, p_bob: { name: "Uncle Bob", group: "other" } },
  occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { parents: { name: "From Mom & Dad", emoji: "🎁", order: 0 } } },
               b: { name: "Lucy's birthday", kind: "birthday", for: "k_lucy", date: "2027-03-01", secs: { parents: { name: "Gifts", order: 0 } } } },
  items: {
    a: { occ: "x", pids: ["k_lucy"], sec: "parents", name: "Treehouse", status: "here", paid: 80 },
    c: { occ: "x", pids: ["k_ellis"], sec: "parents", name: "Socks", status: "idea", plan: 10, store: "Target" },
    d: { occ: "x", pids: ["k_lincoln"], sec: "parents", name: "Returned", status: "returned", paid: 60 },
    e: { occ: "x", pids: ["k_julian"], sec: "parents", name: "Dino", status: "ordered", paid: 20, from: "Grandpa" },
    s: { occ: "x", pids: ["p_bob", "k_lucy"], sec: "parents", name: "Game", status: "ordered", paid: 30 } } });

console.log("\n# 🛍 Shop — what's left");
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("shop"); const h = root.innerHTML;
  const ny = h.slice(h.indexOf("👤 Nothing yet"), h.indexOf("🏬 Target"));
  ok("Nothing yet card comes before the ideas", h.indexOf("👤 Nothing yet") > 0 && h.indexOf("👤 Nothing yet") < h.indexOf("🏬 Target"));
  ok("Grandma (just added, nothing) is listed", /Grandma/.test(ny) && /nothing added yet/.test(ny));
  ok("Lincoln: only a returned present → nothing yet", /Lincoln/.test(ny));
  ok("Ellis has an idea → not in Nothing yet (his idea is in the store list)", !/Ellis/.test(ny) && /Socks/.test(h));
  ok("Lucy has one, Uncle Bob has a shared one → not listed", !/Lucy/.test(ny) && !/Uncle Bob/.test(ny));
  ok("Julian's present is from someone else → not 'nothing yet'", !/Julian/.test(ny));
  ok("count says 2 people", /2 people/.test(ny));
  ok("tap starts a new present for them (GIFTFAST)", /gfFastNew\('','p_gma'\)/.test(ny));
  writes.length = 0; W.gfGo("shop"); ok("display only — no writes", writes.length === 0);
}
{
  const d = D(); delete d.items.c; reset(d); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("shop"); const h = root.innerHTML;
  ok("no ideas left but people with nothing → no 🎉", !/Nothing left to buy/.test(h) && /No ideas waiting/.test(h) && /Ellis/.test(h));
}
{
  reset(D()); T.setOcc("b"); T.setRoot(root, "<nav/>"); W.gfGo("shop"); const h = root.innerHTML;
  ok("birthday: only the birthday person is asked about", /👤 Nothing yet/.test(h) && /Lucy/.test(h) && !/Grandma/.test(h) && !/Lincoln/.test(h));
}
{
  const d = D(); d.items.g = { occ: "x", pids: ["p_gma", "k_lincoln", "k_julian"], sec: "parents", name: "Puzzle", status: "idea", plan: 5 };
  reset(d); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("shop"); const h = root.innerHTML;
  ok("everyone has something → no Nothing yet card, 🎉 rules unchanged", !/👤 Nothing yet/.test(h) && /Puzzle/.test(h));
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

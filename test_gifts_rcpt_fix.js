/*
 * Node tests for 🧾 ✏️ Fix prices on a saved receipt (RCPTFIX, her ask + yes 2026-12-13).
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


const KIDS = ["k_lincoln", "k_ellis", "k_lucy", "k_julian"];
const D = () => { const items = {}, lines = [];
  for (let n = 0; n < 11; n++) { const id = "t" + n; items[id] = { occ: "x", pids: [n < 4 ? KIDS[n] : "p" + n], sec: "parents", name: "Mixtile " + (n + 1), status: "here", rcpt: "r1", store: "Mixtiles" }; lines.push({ t: "Mixtile " + (n + 1), item: id }); }
  lines.push({ t: "Gift card for me", p: 5 });   // not a gift
  items.o = { occ: "x", pids: ["k_lucy"], sec: "parents", name: "Other", status: "here", paid: 9 };
  return { occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { parents: { name: "From Mom & Dad", order: 0 } } } },
    items, receipts: { r1: { store: "Mixtiles", iso: "2026-12-01", lines, occ: "x", photoCount: 0, ts: 1 },
      r2: { store: "Target", iso: "2026-12-02", occ: "x", total: 30, tax: 2, lines: [{ t: "Book", p: 10, item: "b1", tax: 0.71 }, { t: "Game", p: 18, item: "b2", tax: 1.29 }] } } };
};
const D2 = () => { const d = D(); d.items.b1 = { occ: "x", pids: ["k_ellis"], sec: "parents", name: "Book", status: "here", paid: 10.71, tax: 0.71, rcpt: "r2" };
  d.items.b2 = { occ: "x", pids: ["k_lucy"], sec: "parents", name: "Game", status: "here", paid: 19.29, tax: 1.29, rcpt: "r2" }; return d; };

console.log("\n# the button");
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("receipts"); W.gfRcptToggle("r1");
  ok("open receipt has ✏️ Fix prices", /gfRcptFix\('r1'\)">✏️ Fix prices/.test(root.innerHTML));
  W.gfRcptFix("r1"); const h = root.innerHTML;
  ok("no prices → starts on ⚖️ Split evenly, for 11 presents", T.edit().kind === "rfix" && T.edit().form.mode === "even" && /these 11 presents/.test(h) && /✏️ Fix prices/.test(h));
}

console.log("\n# ⚖️ split evenly — 11 Mixtiles");
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("receipts"); W.gfRcptFix("r1");
  W.gfRfixIn("total", null, "187.05"); writes.length = 0; W.gfSave();
  const it = T.data().items, paid = Object.keys(it).filter(k => /^t/.test(k)).map(k => it[k].paid);
  ok("each present $17.00 or $17.01, adds to exactly $187.05", paid.every(p => p === 17 || p === 17.01) && Math.round(paid.reduce((a, b) => a + b, 0) * 100) === 18705, paid);
  ok("the leftover 5 cents go to the first five", paid.slice(0, 5).every(p => p === 17.01) && paid.slice(5).every(p => p === 17));
  const ru = writes.filter(w => w.path === "gifts/receipts/r1"), iu = writes.filter(w => /^gifts\/items\//.test(w.path));
  ok("ONE update on the receipt", ru.length === 1 && ru[0].op === "update");
  ok("receipt total = 187.05 + the $5 not-a-gift line", ru[0].val.total === 192.05 && T.data().receipts.r1.total === 192.05);
  ok("receipt lines carry the prices, the gift card keeps $5", ru[0].val.lines[0].p === 17.01 && ru[0].val.lines[10].p === 17 && ru[0].val.lines[11].p === 5 && ru[0].val.lines[11].item === undefined);
  ok("ONE update per present (11), only paid/tax/disc", iu.length === 11 && iu.every(w => w.op === "update" && Object.keys(w.val).sort().join() === "disc,paid,tax"));
  ok("present not on the receipt untouched", it.o.paid === 9 && !writes.some(w => w.path === "gifts/items/o"));
  ok("names, people, status kept", it.t0.name === "Mixtile 1" && it.t0.pids[0] === "k_lincoln" && it.t0.status === "here");
  ok("pop-up closed, a log", !T.edit() && writes.some(w => w.op === "push" && /Fixed prices: Mixtiles \$192\.05 · 11 presents \(split evenly\)/.test(w.val.text)));
  const E = Object.fromEntries(T.evenData("x").all.map(c => [c.pid, c.amt]));
  ok("Even now counts it (Lincoln $17.01, Lucy 17.01 + 9)", E.k_lincoln === 17.01 && Math.round(E.k_lucy * 100) === 2601, E);
}
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("receipts"); W.gfRcptFix("r1");
  writes.length = 0; W.gfRfixIn("total", null, "abc"); W.gfSave(); ok("not a number → nothing saved, stays open", writes.length === 0 && T.edit());
  W.gfRfixIn("total", null, ""); W.gfSave(); ok("no total, nothing changed → closes, nothing saved", writes.length === 0 && !T.edit());
}

console.log("\n# ✏️ price per line");
{
  reset(D2()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("receipts"); W.gfRcptFix("r2");
  ok("priced receipt → starts on per line with its prices + tax", T.edit().form.mode === "line" && T.edit().form.tax === "2" && /value="10"/.test(root.innerHTML));
  W.gfRfixIn("p", 0, "12"); W.gfRfixIn("tax", null, "3"); writes.length = 0; W.gfSave();
  const it = T.data().items, r = T.data().receipts.r2;
  ok("tax shared by price: 12→1.2, 18→1.8", it.b1.tax === 1.2 && it.b2.tax === 1.8 && it.b1.paid === 13.2 && it.b2.paid === 19.8, [it.b1, it.b2]);
  ok("receipt total 33, tax 3", r.total === 33 && r.tax === 3 && r.lines[0].p === 12);
  reset(D2()); T.setOcc("x"); W.gfRcptFix("r2"); W.gfRfixIn("p", 1, ""); writes.length = 0; W.gfSave();
  ok("a present with no price → not saved", writes.length === 0 && T.edit());
  W.gfSetDraw("mode", "even"); W.gfRfixIn("total", null, "40"); W.gfSave();
  ok("switch to even: 20 + 20, tax cleared", T.data().items.b1.paid === 20 && T.data().items.b2.paid === 20 && !T.data().items.b1.tax && T.data().receipts.r2.tax === undefined && T.data().receipts.r2.total === 40);
}
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("receipts"); W.gfRcptFix("r1"); W.gfRfixIn("total", null, "110");
  ok("preview lists each present with its person + new price", /gf-rfix-prev/.test(root.innerHTML));
  W.gfSetDraw("mode", "even"); const h = root.innerHTML;
  ok("redrawn preview: Mixtile 1 · Lincoln $10, total $115", /Mixtile 1<\/b> <span class="gf-pc">Lincoln<\/span><\/span><span class="gf-amt">\$10/.test(h) && /Receipt total<\/span><span class="gf-amt">\$115/.test(h));
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

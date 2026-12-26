/*
 * Node tests for 🛒 Still need to buy more (BUYMORE, her ask + yes 2026-12-13).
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


const D = () => ({ people: { p_gma: { name: "Grandma", group: "other" } },
  occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { parents: { name: "From Mom & Dad", emoji: "🎁", order: 0 } } },
               y: { name: "Easter 2027", kind: "other", date: "2027-04-01", secs: { parents: { name: "Gifts", order: 0 } } } },
  plan: { x: { k_lucy: { budget: 200, more: { on: true, left: 40 } } } },
  items: {
    a: { occ: "x", pids: ["k_lucy"], sec: "parents", name: "Treehouse", status: "here", paid: 80 },
    c: { occ: "x", pids: ["k_lucy"], sec: "parents", name: "Socks", status: "idea", plan: 10, store: "Target" },
    e: { occ: "x", pids: ["k_ellis"], sec: "parents", name: "Lego", status: "idea", plan: 30 } } });
const moreW = () => writes.filter(w => /\/more$/.test(w.path));

console.log("\n# 🛒 box on rows + pages");
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("people"); const h = root.innerHTML;
  ok("Lucy's row: ☑ 🛒 $40 left, between name and amount", /gfMore\('k_lucy'\)">☑ 🛒 \$40 left<\/span><span class="gf-amt">/.test(h));
  ok("Ellis's row: empty ☐ 🛒", /gfMore\('k_ellis'\)">☐ 🛒<\/span>/.test(h));
  ok("the box doesn't open the row (stops the tap)", /event\.stopPropagation\(\);gfMore\('k_ellis'\)/.test(h));
  W.gfOpenPerson("k_lucy"); ok("Lucy's page: ☑ 🛒 Still need more · $40 left", /☑ 🛒 Still need more · \$40 left/.test(root.innerHTML));
  T.setOcc("y"); W.gfGo("people"); ok("each holiday on its own: Easter Lucy unchecked", /gfMore\('k_lucy'\)">☐ 🛒<\/span>/.test(root.innerHTML));
}

console.log("\n# check / change / done = one targeted write");
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("people");
  W.gfMore("k_ellis"); ok("check opens the pop-up", /Still need to buy more for Ellis/.test(root.innerHTML) && /Put on the Shop list/.test(root.innerHTML));
  W.gfSet("left", "25"); writes.length = 0; W.gfMoreSave();
  const w = moreW();
  ok("ONE set at gifts/plan/x/k_ellis/more with left 25", w.length === 1 && w[0].op === "set" && w[0].path === "gifts/plan/x/k_ellis/more" && w[0].val.on === true && w[0].val.left === 25, writes);
  ok("only that write + a log", writes.filter(x => x.op !== "push").length === 1);
  ok("row now ☑ 🛒 $25 left, pop-up closed", /gfMore\('k_ellis'\)">☑ 🛒 \$25 left/.test(root.innerHTML) && !T.edit());
  W.gfMore("k_ellis"); W.gfSet("left", "abc"); writes.length = 0; W.gfMoreSave();
  ok("bad $ → not saved", writes.length === 0 && T.edit());
  W.gfSet("left", ""); W.gfMoreSave(); ok("blank $ → just 🛒 (no left)", moreW()[0].val.left === undefined && /gfMore\('k_ellis'\)">☑ 🛒<\/span>/.test(root.innerHTML));
  W.gfMore("k_ellis"); writes.length = 0; W.gfMoreDone();
  ok("✅ Done = ONE remove of just the more path", moreW().length === 1 && moreW()[0].op === "remove" && moreW()[0].path === "gifts/plan/x/k_ellis/more");
  ok("budget left alone in memory too", T.data().plan.x.k_lucy.budget === 200);
}

console.log("\n# 🛍 Shop shows checked people");
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("shop"); const h = root.innerHTML;
  ok("🛒 Still need more card with Lucy and $40 left", /🛒 Still need more/.test(h) && /Lucy/.test(h.slice(h.indexOf("🛒 Still need more"))) && /\$40 left/.test(h));
  ok("Ellis (unchecked, has an idea) not in that card", !/Ellis<span class="gf-pc">\d+ present/.test(h));
  const d = D(); d.plan.x.p_gma = { more: { on: true, left: 15 } }; reset(d); T.setOcc("x"); W.gfGo("shop"); const h2 = root.innerHTML;
  ok("checked + nothing yet → once, in Nothing yet, with 🛒 $15 left", /nothing added yet[^<]*· 🛒 \$15 left/.test(h2) && (h2.match(/gfFastNew\('','p_gma'\)/g) || []).length === 1);
}

console.log("\n# added or bought → 'Done shopping for …?'");
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("people");
  W.gfNewItem("k_lucy", "parents"); W.gfSet("name", "Doll"); W.gfSave();
  ok("new present for Lucy → asks Done shopping for Lucy?", T.edit() && T.edit().kind === "more" && /Done shopping for Lucy\?/.test(root.innerHTML) && /Not yet — keep on the list/.test(root.innerHTML));
  writes.length = 0; W.gfSet("left", "20"); W.gfMoreSave();
  ok("Not yet → stays, $ left updated", moreW()[0].op === "set" && moreW()[0].val.left === 20 && !T.edit());
  W.gfNext("c"); ok("➡ idea → bought asks again", T.edit() && T.edit().kind === "more");
  writes.length = 0; W.gfMoreDone(); ok("✅ Done → off the list", moreW()[0].op === "remove" && !T.data().plan.x.k_lucy.more && T.data().plan.x.k_lucy.budget === 200);
  W.gfNewItem("k_lucy", "parents"); W.gfSet("name", "Book"); W.gfSave(); ok("not checked any more → no question", !T.edit());
}
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("people");
  W.gfNewItem("k_ellis", "parents"); W.gfSet("name", "Car"); W.gfSave(); ok("unchecked person → no question", !T.edit());
  W.gfEditItem("a"); W.gfSet("note", "big"); W.gfSave(); ok("editing a bought present (no idea→bought) → no question", !T.edit());
  W.gfGo("shop"); W.gfSelToggle(); W.gfPick("c"); W.gfBulk("ordered"); ok("☑ Select idea → 🛒 ordered asks", T.edit() && T.edit().kind === "more");
}
{
  const d = D(); d.plan.x.k_ellis = { more: { on: true } }; d.items.s = { occ: "x", pids: ["k_lucy", "k_ellis"], sec: "parents", name: "Trampoline", status: "idea", plan: 300 };
  reset(d); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfGo("people");
  W.gfNext("s"); ok("shared present → asks for the first…", /Done shopping for Lucy\?/.test(root.innerHTML));
  W.gfMoreSave(); ok("…then the next", /Done shopping for Ellis\?/.test(root.innerHTML));
  W.gfMoreDone(); ok("then closes", !T.edit() && T.data().plan.x.k_lucy.more && !T.data().plan.x.k_ellis.more);
}

console.log("\n# 💲 Budget keeps the 🛒 mark");
{
  reset(D()); T.setOcc("x"); T.setRoot(root, "<nav/>"); W.gfOpenPerson("k_lucy");
  W.gfBudget("k_lucy"); W.gfSet("budget", "250"); writes.length = 0; W.gfSave();
  const w = writes.find(x => x.path === "gifts/plan/x/k_lucy");
  ok("budget set still carries more", w && w.val.budget === 250 && w.val.more && w.val.more.on === true && w.val.more.left === 40, w);
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

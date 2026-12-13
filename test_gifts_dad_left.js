/* Node tests for 🛍 What's left on Dad's side (DADLEFT, her ask 2026-12-13: "i want it for everyone where he can see the everyone whats left list"). run: node test_gifts_dad_left.js */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 400) + ")" : "")); } }
const GJS = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const ROSTER = "const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'},{id:'cal',name:'Cal',color:'#db2777'},{id:'dee',name:'Dee',color:'#d97706'}];";

// ── a gifts.js world ──────────────────────────────────────────────────────────
function el(id) { return { id, innerHTML: "", value: "", classList: { contains() { return false; }, add() {}, remove() {} }, querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
function gworld() {
  const nodes = {}, root = el("content");
  const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement(t) { return el(t); }, head: { appendChild() {} }, activeElement: null };
  const w = { writes: [], listens: [], offs: [], dry: false, mom: true, dadOpen: false, kioskD: false, root, LS: {} };
  const db = { ref(p) { return { set(v) { w.writes.push({ op: "set", path: p, val: JSON.parse(JSON.stringify(v)) }); }, update(v) { w.writes.push({ op: "update", path: p, val: JSON.parse(JSON.stringify(v)) }); }, remove() { w.writes.push({ op: "remove", path: p }); },
    push(v) { w.writes.push({ op: "push", path: p, val: v }); }, on() { w.listens.push(p); }, off() { w.offs.push(p); }, once() { w.listens.push(p); return { then() { return { catch() {} }; } }; } }; } };
  const ctx = { console, Date, Math, JSON, document, db, _todayStr: () => "2026-11-20", _dryRun: () => w.dry, momHere: () => w.mom, gwShowToast() {}, confirm: () => true,
    giftDadOpen: () => w.dadOpen, _kioskD: () => w.kioskD, dadUnlocked: false,
    HA_LS: { getItem: k => (k in w.LS ? w.LS[k] : null), setItem: (k, v) => { w.LS[k] = String(v); } }, tab: "moms-plan", mpSubView: "gifts" };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(ROSTER, ctx); vm.runInContext(GJS, ctx);
  w.W = ctx; w.T = ctx._gfTest; w.D = ctx._gfDadTest;
  w.reset = d => { w.writes.length = 0; w.listens.length = 0; w.offs.length = 0; w.T.setData(d || {}); w.T.reset(); w.T.setOcc("x"); w.T.setRoot(root, "<nav/>"); };
  w.shareW = () => w.writes.filter(x => /^gifts\/share\//.test(x.path));
  w.flagW = () => w.writes.filter(x => /^giftShare\//.test(x.path));
  w.logs = () => w.writes.filter(x => x.op === "push" && x.path === "gifts/log").map(x => x.val.text);
  return w;
}
const DATA = () => ({
  occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", budget: 2000,
      secs: { special: { name: "Special", emoji: "⭐", order: 0 }, parents: { name: "From Mom & Dad", emoji: "🎁", order: 1 }, stocking: { name: "Stocking", emoji: "🧦", order: 2 } } },
    y: { name: "Easter 2027", kind: "easter", date: "2027-03-28", secs: { basket: { name: "Basket", emoji: "🧺", order: 0 } } } },
  people: { "p-gma": { name: "Gma Rose", group: "mom" }, "p-pat": { name: "Uncle Pat", group: "mom" }, "p-sam": { name: "Sam", group: "dad" }, "p-nan": { name: "Nana Jo", group: "dad" } },
  plan: { x: { k_ava: { budget: 300 }, k_ben: { budget: 250 }, g_kids: { budget: 1111 } } },
  items: {
    a: { occ: "x", pids: ["k_ava"], sec: "parents", name: "Treehouse", status: "here", paid: 80, plan: 90, where: "Attic", paper: "Gold stars", note: "secret note", link: "https://example.com/t", rcpt: "r1" },
    b: { occ: "x", pids: ["k_ava", "k_ben"], sec: "special", name: "Trampoline", status: "ordered", paid: 300 },
    c: { occ: "x", pids: ["k_ben"], sec: "stocking", name: "Socks", status: "idea", plan: 10 },
    d: { occ: "x", pids: ["k_cal"], sec: "parents", name: "Filament", status: "wrapped", paid: 60 },
    e: { occ: "x", pids: ["p-gma"], sec: "gifts", name: "Scarf", status: "here", paid: 25 },
    f: { occ: "x", pids: ["p-sam"], sec: "gifts", name: "Wallet", status: "here", paid: 40 },
    g: { occ: "x", pids: ["k_ava", "p-sam"], sec: "parents", name: "Kite for two", status: "here", paid: 50 },
    h: { occ: "x", sec: "parents", name: "Spare puzzle", status: "here", paid: 15 },
    i: { occ: "_hold", pids: ["k_ava"], sec: "parents", name: "Held robot", status: "here", paid: 33 },
    j: { occ: "y", pids: ["k_ava"], sec: "basket", name: "Bunny", status: "idea", plan: 12 } },
  receipts: { r1: { store: "Shopmart", iso: "2026-11-01", total: 80, occ: "x", lines: [{ t: "Treehouse", p: 80, item: "a" }] } } });
function dadWorld(opts) {
  const w = gworld(), d = DATA(); d.share = { x: { k_ava: "edit", k_ben: "look" } }; d.people["p-sam"].isDad = true;
  if (opts && opts.data) opts.data(d);
  w.mom = false; w.reset(d); w.droot = el("dad"); return w;
}
const leftW = w => w.writes.filter(x => /^gifts\/shareLeft\//.test(x.path));
const L = d => { d.items.k = { occ: "x", pids: ["p-sam"], sec: "gifts", name: "Dad idea", status: "idea", plan: 20, store: "Lowes" };
  d.items.m = { occ: "x", pids: ["p-pat"], sec: "gifts", name: "Mug", status: "idea", plan: 8, store: "Target" };
  d.items.n = { occ: "x", sec: "parents", name: "Nobody idea", status: "idea", plan: 3 };
  d.plan.x.k_ben.more = { on: true, left: 35 }; d.plan.x["p-sam"] = { more: { on: true, left: 50 } }; };

console.log("\n# Mom — the switch on 🛍 Shop");
{
  const w = gworld(), d = DATA(); d.people["p-sam"].isDad = true; L(d); w.reset(d); w.W.gfGo("shop");
  ok("Shop shows 👨 Dad sees this list: Off picked", /👨 Dad sees this list/.test(w.root.innerHTML) && /class="gf-pick on" onclick="gfShareLeft\(false\)">Off/.test(w.root.innerHTML));
  w.writes.length = 0; w.W.gfShareLeft(true);
  ok("On = ONE set gifts/shareLeft/x = true", leftW(w).length === 1 && leftW(w)[0].op === "set" && leftW(w)[0].val === true);
  ok("…and the no-names flag giftShare/x goes on (nothing else was shared)", w.flagW().length === 1 && w.flagW()[0].op === "set" && w.flagW()[0].path === "giftShare/x");
  ok("only those two writes + a log", w.writes.filter(x => x.op !== "push").length === 2);
  w.writes.length = 0; w.W.gfShareLeft(true); ok("already on → nothing written", w.writes.length === 0);
  ok("Easter is its own holiday (still off)", !w.D.shareLeft("y"));
  w.writes.length = 0; w.W.gfShareLeft(false);
  ok("Off = ONE remove + flag removed", leftW(w).length === 1 && leftW(w)[0].op === "remove" && w.flagW().length === 1 && w.flagW()[0].op === "remove");
  const w2 = gworld(), d2 = DATA(); d2.share = { x: { k_ava: "look" } }; w2.reset(d2); w2.W.gfShareLeft(true);
  ok("someone already shared → flag already on, not rewritten", w2.flagW().length === 0 && leftW(w2).length === 1);
}

console.log("\n# Dad — 🛍 What's left, everyone, never his own");
{
  const w = dadWorld({ data: d => { d.share = {}; d.shareLeft = { x: true }; L(d); } }); w.dadOpen = true; w.W.renderGiftsDad(w.droot, "<nav/>");
  let h = w.droot.innerHTML;
  ok("holiday shows with no one shared, and the button", /Mom shared the 🛍 What's left list with you/.test(h) && /gdLeftGo\(\)">🛍 What's left — everyone/.test(h), h.slice(0, 600));
  ok("Easter (not shared) isn't there", !/Easter/.test(h));
  w.W.gdLeftGo(); h = w.droot.innerHTML;
  ok("Nothing yet: Cal? no (Filament) · Dee yes · Gma Rose no (Scarf) · Nana Jo yes", /Dee<span class="gf-pc">nothing added yet/.test(h) && /Nana Jo<span class="gf-pc">nothing added yet/.test(h) && !/Cal<span class="gf-pc">nothing/.test(h));
  ok("🛒 Still need more: Ben $35 left", /🛒 Still need more/.test(h) && /Ben<span class="gf-pc">[^<]*<\/span><\/span><span class="gf-amt">\$35 left/.test(h));
  ok("ideas by store: Socks (Ben), Mug (Uncle Pat, not shared with him) at Target", /Socks/.test(h) && /🏬 Target/.test(h) && /Mug/.test(h) && /👤 Uncle Pat/.test(h));
  ok("NEVER his own: no Sam row, no 'Dad idea', no $50 left, no Lowes", !/>Sam</.test(h) && !/Sam<span/.test(h) && !/Dad idea/.test(h) && !/\$50 left/.test(h) && !/Lowes/.test(h));
  ok("never an idea for no one", !/Nobody idea/.test(h));
  ok("look only: no ＋, no edit, rows not tappable (no one shared)", !/gdNew|gdEditItem|gfOpenPerson|gdOpen\(/.test(h) && /gd-ro/.test(h));
  ok("reading it wrote nothing", w.writes.length === 0);
  w.W.gdBack(); ok("← Back to the list", !w.D.left() && /gdLeftGo/.test(w.droot.innerHTML));
}
{
  const w = dadWorld({ data: d => { d.share = { x: { k_ben: "edit" } }; d.shareLeft = { x: true }; L(d); } }); w.dadOpen = true; w.W.renderGiftsDad(w.droot, "<nav/>");
  w.W.gdLeftGo(); const h = w.droot.innerHTML;
  ok("a person also shared with him (Ben) opens his page", /gdOpen\('k_ben'\)/.test(h) && !/gdOpen\('k_dee'\)/.test(h));
  w.W.gdOpen("k_ben"); ok("…and lands on Ben's page", w.D.pid() === "k_ben" && !w.D.left());
}
{
  const w = dadWorld({ data: d => { d.share = { x: { k_ben: "look" } }; L(d); } }); w.dadOpen = true; w.W.renderGiftsDad(w.droot, "<nav/>");
  ok("switch off → no What's left button", !/gdLeftGo/.test(w.droot.innerHTML));
  w.W.gdLeftGo(); ok("…and nothing drawn even if called", !/What's left for/.test(w.droot.innerHTML) && !w.D.left());
}
{
  const w = dadWorld({ data: d => { d.share = {}; d.shareLeft = { x: true }; } }); w.dadOpen = false; w.W.renderGiftsDad(w.droot, "<nav/>");
  ok("no code this visit → nothing read, nothing drawn", w.listens.length === 0 && !/What's left/.test(w.droot.innerHTML));
}
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

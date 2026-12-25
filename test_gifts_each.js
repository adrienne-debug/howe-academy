/*
 * Node tests for 🎁 Gifts — GIFTEACH (Andrew 2026-12-25: "Shared would mean that if it's checked off given, then it's given to the other
 * person. Split would mean that their portion won't be given until it's marked off").
 *   Since GIFTOWN this is ▸ Advanced on a 🤝 shared present; ✂️ Split itself is one present each (test_gifts_split_own.js).
 *   · shared (every present for 2+ people until it's marked split) works as before: one status for everyone
 *   · split: each person's part is given on its own; the present keeps its status until the last part, then it's ✅ Given
 *   · from the sheet, a person's page, the other lists, ☑ Select, ↪ Move and Dad's page; the money never changes
 *
 *   run:  node test_gifts_each.js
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
const AVA = { gave: { k_ava: true } };

console.log("\n# Shared: as it always was");
start(); W.gfOpenPerson("k_ava"); ok("the row says 🤝 with Ben, one ✅ button", /🤝 with Ben/.test(html) && /gfNext\('a'\)/.test(html));
W.gfNext("a"); ok("given to one = given to both", one({ status: "given" }) && by("k_ava").given === 1 && by("k_ben").given === 1, ups());
start({}, () => W.gfEditItem("a")); ok("the sheet asks shared or split, Shared on; ✅ Given is a status", /gf-pick on" onclick="gfOwn\(0\)">🤝 Shared/.test(html) && /'given'\)">✅ Given</.test(html) && !/Who has theirs/.test(html));
start({}, () => W.gfEditItem("b")); ok("a present for one person isn't asked", !/gfEach|gfOwn\(/.test(html));

console.log("\n# Split, from the present");
start({}, () => W.gfEditItem("a")); W.gfEach(1); ok("Split saves on the tap", one({ each: true }), ups());
ok("✅ Who has theirs? stands in for ✅ Given", /Who has theirs/.test(html) && !/'given'\)">/.test(html));
writes.length = 0; W.gfGave("k_ava"); ok("Ava's part only: the present keeps its status", one(AVA) && it().status === "out", ups());
ok("Ava's is given, Ben's isn't", by("k_ava").given === 1 && !by("k_ben").given && by("k_ben").out === 1);
writes.length = 0; W.gfGave("k_ben"); ok("the last part = ✅ Given", one({ status: "given", gave: null }) && by("k_ben").given === 1, ups());
writes.length = 0; W.gfGave("k_ben"); ok("a mis-tap taken back: Ben waits again, the status is back", it().status === "out" && J(it().gave) === J(AVA.gave), ups());
start({ status: "given" }, () => W.gfEditItem("a")); W.gfEach(1); ok("already given, then marked split: both have theirs", it().each && it().status === "given" && T.edit().form.gave.k_ben);
W.gfGave("k_ben"); ok("…tap Ben off: Ben's waits, Ava's stays given", J(it().gave) === J(AVA.gave) && it().status === "here" && by("k_ava").given === 1 && by("k_ben").here === 1, it());
W.gfSetDraw("status", "wrapped"); ok("…a status for what's left keeps Ava's given", it().status === "wrapped" && J(it().gave) === J(AVA.gave));
W.gfEach(0); ok("back to Shared: nothing of the split is left", !it().each && !it().gave && it().status === "wrapped", it());
start(split({ status: "given" }), () => W.gfEditItem("a")); W.gfSetDraw("status", "wrapped"); ok("all given → another status = nobody has theirs yet", it().status === "wrapped" && !it().gave && !by("k_ava").given);
start(split(AVA), () => W.gfEditItem("a")); W.gfTogglePid("k_ben"); ok("Ben taken off: the only one left has it = given", it().status === "given" && !it().each && !it().gave, it());
start({}, () => { W.gfEditItem("a"); }); W.gfSave(); ok("opened and closed = nothing written", writes.length === 0);

console.log("\n# Split, from the lists");
start(split()); W.gfOpenPerson("k_ava"); ok("Ava's page: 🤝 with Ben (one present), Ava's own ✅", /🤝 with Ben/.test(html) && /gfNext\('a','k_ava'\)/.test(html));
W.gfNext("a", "k_ava"); ok("✅ on Ava's page gives Ava's only, one log line", one({ status: "out", gave: { k_ava: true } }) && J(logs()) === J(["Lotion 2-pack → ✅ Given (Ava's)"]), [ups(), logs()]);
ok("…Ava's page shows it given, with no more button", !/gfNext\('a'/.test(html)); W.gfOpenPerson("k_ben"); ok("…Ben's page still has it to give, and says Ava has theirs", /gfNext\('a','k_ben'\)/.test(html) && /✅ Ava has theirs/.test(html));
W.gfNext("a", "k_ben"); ok("…then Ben's: all given", it().status === "given" && !it().gave);
start(split({ status: "wrapped" })); W.gfNext("a", "k_ava"); ok("before that step the button moves the whole present", one({ status: "out" }), ups());
start(split(AVA)); W.gfOpenPerson("k_ava"); W.gfSelToggle(); W.gfPick("a"); W.gfBulk("wrapped"); ok("☑ Select on Ava's page takes Ava's back", it().status === "wrapped" && !it().gave, it());
start(split()); W.gfOpenPerson("k_ben"); W.gfSelToggle(); W.gfPick("a"); W.gfPick("b"); W.gfBulk("given"); ok("☑ Select ▸ Given on Ben's page = Ben's part", J(it().gave) === '{"k_ben":true}' && it().status === "out" && T.data().items.b.status === "given");
start(split(AVA)); W.gfGo("eve"); ok("🌙 Eve names only who's still waiting", /Lotion 2-pack<\/b> — Ben/.test(html), (html.match(/Lotion[^/]*\/b>[^·<]*/) || [])[0]);
start(split(AVA));
ok("the money and the count don't change", T.personTot("x", "k_ava").paid === 20 && T.personTot("x", "k_ben").paid === 10 && T.occTot("x").paid === 30 && T.occTot("x").count === 2);
start(split(Object.assign({ status: "returned" }, AVA))); ok("returned: it's returned for both", !by("k_ava").given && T.personTot("x", "k_ben").paid === 0);

console.log("\n# ↪ Move");
start(split(AVA), () => W.gfMove("a")); W.gfTogglePid("k_ben"); W.gfSave(); ok("moved to only Ava, who has it = given", it().status === "given" && !it().each && !it().gave && ups().length === 1, it());
start(split(AVA), () => W.gfMove("a")); W.gfTogglePid("k_ava"); W.gfSave(); ok("moved to only Ben = still to give", it().status === "out" && !it().each && !it().gave, it());

console.log("\n# Dad's page, and ?dryrun=1");
start(split()); dad = true; W.giftDadOpen = () => true; W.renderGiftsDad(root, ""); W.gdPickOcc("x"); W.gdOpen("k_ava"); writes.length = 0;
ok("Dad's page for Ava: 🤝 shared, no name he wasn't given", /🤝 shared</.test(html) && !/Ben/.test(html)); W.gdEditItem("a"); W.gdSetDraw("status", "given"); W.gdSave();
ok("✅ Given there = Ava's part", one({ status: "out", gave: { k_ava: true } }), ups()); W.gdEditItem("a"); W.gdSave(); ok("…saved again unchanged = nothing", ups().length === 1); dad = false; W.gfDadLock();
dryOn = true; start(split()); W.gfNext("a", "k_ava"); ok("dry run writes nothing", writes.length === 0); dryOn = false;
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"); ok("one GIFTEACH block", SRC.split("// GIFTEACH_START").length === 2 && SRC.split("// GIFTEACH_END").length === 2);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

/*
 * Node tests — 🔒 the Star Store and stars are changed only inside Mom's Day (STARSDOOR, 2026-12-25), where no PIN is asked again.
 * Outside it, even with Mom mode left on (Kenzie set a reward to "$5 for 1 star", 2026-10-07), nothing can be edited; kids still view + buy.
 *   run:  node test_store_lock.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
function slice(name) { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } }
const CODE = cut("// STORELOCK_START", "// STORELOCK_END") + "\n" + ["_storeCfgSave", "storeToggleOpen", "storeToggleKid", "storeSetMode", "storeSetHour",
  "_rwEnsure", "_rwSave", "rwCatSet", "rwCatAdd", "rwCatDel", "rwCatMove", "storeSetThreshold", "storeToggleEdit", "rwCatalog",
  "_storeEditorHTML", "_storeCardHTML", "_cadDows"].map(slice).join("\n");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };
function world(o) {
  o = o || {}; const writes = [], els = {};
  const el = id => els[id] || (els[id] = { id, innerHTML: "", value: "", textContent: "", focus() {} });
  const ctx = { console, JSON, Object, Array, String, Number, Math, parseInt, setTimeout: () => {},
    window: {}, document: { getElementById: id => els[id] || null, createElement: () => el("store-pin-wrap"), body: { appendChild() {} } },
    tab: o.tab || "wins", momSchedView: false, momHere: () => o.mom !== false,   // Mom mode LEFT ON — the Kenzie case
    pinOk: v => v === "1234" || v === "0329", renderAll: () => {}, esc: s => String(s), cap: s => s[0].toUpperCase() + s.slice(1),
    RW_DEFAULT: [{ emoji: "🍬", label: "Candy", cost: 15 }, { emoji: "📺", label: "Control over the TV", cost: 60 }],
    rewardCatalog: [], storeEditOpen: false, storeCfg: { threshold: 100, open: true, mode: "always", hour: 16, closedFor: {} },
    bankBalance: () => 200, storeOpenFor: () => true, storeClosedReason: () => "", _prSectionHTML: () => "", _rwWds: () => [],
    _storeFmtHour: h => h + ":00", gbList: () => [],
    db: { ref: p => ({ set: v => writes.push(["set", p, JSON.parse(JSON.stringify(v))]), update: v => writes.push(["update", p, v]) }) } };
  vm.createContext(ctx);
  vm.runInContext(CODE + MD, ctx);
  return { ctx, writes, els };
}

const MD = cut("// PINONCE_START", "// PINONCE_END") + cut("// STARSDOOR_START", "// STARSDOOR_END");
const inMom = (o) => world(Object.assign({ tab: "moms-plan" }, o || {}));
console.log("── outside Mom's Day, Mom switch left on (Kenzie's tablet) ──");
{
  const { ctx: c, writes } = world();
  c.rwCatSet(0, "cost", "1"); c.rwCatSet(0, "label", "$5"); c.rwCatAdd(); c.rwCatDel(0); c.rwCatMove(0, 1);
  c.storeSetThreshold("1"); c.storeToggleOpen(); c.storeToggleKid("taylor"); c.storeSetMode("time"); c.storeSetHour("8");
  ok("no reward or store-setting change is written", writes.length === 0, writes);
  ok("the catalog and settings are untouched", c.rwCatalog()[0].cost === 15 && c.storeCfg.threshold === 100 && c.storeCfg.open === true);
  c.storeToggleEdit();
  ok("✏️ Edit store does nothing there and shows no PIN box", c.storeEditOpen === false && !c.document.getElementById("store-pin-wrap"));
  const h = c._storeCardHTML("taylor", true);
  ok("the store says where to change it — no settings, no editor, no PIN button", /Change the store in Mom’s Day/.test(h) && !/Store settings/.test(h) && !/rwCatSet/.test(h) && !/storeUnlockEdit/.test(h));
  ok("…and the shelf is still there to buy from", /storeBuy\('taylor',0\)/.test(h));
  ok("a kid's own card has no line about changing it", !/Change the store/.test(c._storeCardHTML("taylor", false)));
}
console.log("\n── inside Mom's Day ──");
{
  const { ctx: c, writes } = inMom();
  const h = c._storeCardHTML("taylor", true);
  ok("store settings and ✏️ Edit store show with no PIN", /Store settings/.test(h) && /storeToggleEdit/.test(h) && !/Change the store in/.test(h));
  c.storeToggleEdit();
  ok("the editor opens at once, no PIN box", c.storeEditOpen === true && !c.document.getElementById("store-pin-wrap") && /rwCatSet\(0,'cost'/.test(c._storeCardHTML("taylor", true)));
  c.rwCatSet(0, "cost", "20"); c.storeSetThreshold("50");
  ok("her price change and threshold are written (targeted paths)", writes.some(w => w[1] === "config/rewards" && w[2][0].cost === 20) && writes.some(w => w[1] === "config/storeCfg" && w[2].threshold === 50), writes);
  const n = writes.length; c.tab = "wins"; c.rwCatSet(0, "cost", "1");
  ok("leaving Mom's Day closes it — nothing more is written", writes.length === n && c.rwCatalog()[0].cost === 20);
  c.tab = "moms-plan"; c.storeEditLock();
  ok("closing the pop-up closes the editor", c.storeEditOpen === false);
}
{
  const { ctx: c, writes } = inMom({ mom: false }); c.rwCatSet(0, "cost", "1"); c.storeToggleEdit();
  ok("the Mom's Day page with Mom off (its door is showing) changes nothing", writes.length === 0 && c.storeEditOpen === false);
}
console.log("\n── Kids' Corner ──");
{
  const { ctx: c, writes } = world({ tab: "kids" });
  ok("Kids' Corner never gets the Mom store, even with Mom mode on", c.storeMomView(true) === false && world().ctx.storeMomView(true) === true && c.storeMomView(false) === false);
  c.storeToggleEdit(); c.rwCatSet(0, "cost", "1");
  ok("no PIN box and no edits there", !c.document.getElementById("store-pin-wrap") && writes.length === 0);
}
console.log("\n── 🏦 bank card and Slot Machine Points ──");
ok("give / dock / withdraw / restore follow Mom's Day, not just the Mom switch", world().ctx.starsMom(true) === false && world({ tab: "kids" }).ctx.starsMom(true) === false && inMom().ctx.starsMom(true) === true && inMom().ctx.starsMom(false) === false);
ok("both bank cards Mom can open ask starsMom", /_bankCardHTML\(popKid,starsMom\(momView\)\)/.test(src) && /_bankCardHTML\(kid,starsMom\(_mv\)\)/.test(src));
{ const i = src.indexOf("🎰 Slot Machine Points</div>"), j = src.indexOf('onclick="promptPtsPin()"', i);
  ok("Slot Machine Points shows ✏️ Edit only on Mom's Day", i > 0 && j > i && /if\(!momDayHere\(\)\)\{[^}]*\}\s*else if\(!pinOnceOpen\(ptsEditUnlocked\)\)\{/.test(src.slice(i, j))); }
console.log("\n── wiring in index.html ──");
ok("the store pop-up passes momView through storeMomView", /_storeCardHTML\(popKid,storeMomView\(momView\)\)/.test(src));
ok("opening and closing a pop-up both re-lock the store", /function popOpen\(kid,view\)\{ if\(typeof storeEditLock==="function"\) storeEditLock\(\);/.test(src) && /function popClose\(\)\{ if\(typeof storeEditLock==="function"\) storeEditLock\(\);/.test(src));
ok("no reward/store write is guarded by momHere() alone any more", !/function (rwCatSet|rwCatAdd|rwCatDel|rwCatMove|_storeCfgSave)\([^)]*\)\{ if\(!momHere\(\)\)/.test(src));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

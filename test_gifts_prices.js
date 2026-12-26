/*
 * Node tests for 🎁 Gifts — GIFTPRICES (Andrew 2026-12-25: "id like to do a quick edit to the price i spent on each of the hero kids … in sub
 * groups or whole groups u can edit prices directly in the list").
 *   · 💵 on a group or a sub-group = a price box per present, right in the list; each saves by itself, one targeted update
 *   · someone with no present yet: a price adds one · totals still computed · dry run writes nothing
 *
 *   run:  node test_gifts_prices.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const J = JSON.stringify, rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const toasts = [], nodes = {}, writes = [], LS = {}; let gone = false, dry = false, dad = false, html = "", today = "2026-12-20";
const root = { querySelector() { return null; }, set innerHTML(v) { html = v; }, get innerHTML() { return html; } }, sroot = el("sroot");
const document = { getElementById(id) { if (gone && /^prc-/.test(id)) return null; return nodes[id] || (nodes[id] = el(id)); }, createElement: el, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(J(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => today, _dryRun: () => dry, momHere: () => !dad, _kioskD: () => dad, gwShowToast(m) { toasts.push(m); }, confirm: () => true, HA_LS: { getItem: k => LS[k] || null, setItem: (k, v) => { LS[k] = v; } },
  setTimeout: () => 0, clearTimeout() {}, tab: "moms-plan", mpSubView: "gifts", skJobsN: () => 0, grData: { items: {} }, momdayData: {}, mpGoto(v) { ctx.mpSubView = v; } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}};", ctx);
vm.runInContext(rd("gifts.js"), ctx); vm.runInContext(rd("seasons.js"), ctx);
const T = ctx._gfTest, S = ctx._snTest, W = ctx, ups = () => writes.filter(x => x.op !== "push");
const start = give => {
  today = "2026-12-20"; dad = false; dry = false; ctx.mpSubView = "gifts";
  const P = (name, sub) => Object.assign({ name, group: "dad" }, sub ? { sub } : {}), It = (pids, name, status, paid) => ({ occ: "x", pids, sec: "gifts", name, status, paid, ts: 1 });
  T.setData({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", order: 0 } } } }, give: give ? { x: give } : {},
    groups: { dad: { subs: { eve: { name: "Christmas Eve", order: 0 }, rock: { name: "Rockhill", order: 1 } } } }, people: { "p-jo": P("Jo", "eve"), "p-al": P("Al", "eve"), "p-ed": P("Ed", "rock"), "p-mo": P("Mo") },
    items: { a: It(["p-jo"], "Kite", "idea"), b: It(["p-jo", "p-al"], "Drum", "here", 20), c: It(["p-ed"], "Ball", "here", 7) } });
  T.reset(); T.setOcc("x"); T.setRoot(root, "<nav/>"); T.gr.set("dad");
  S.setData({ list: { ev: { name: "Eve party", emoji: "🎉", kind: "holiday", start: "2026-12-24", ts: 1 } }, ideas: {} }, {}); S.reset(); S.setRoot(sroot, ""); T.draw(); writes.length = 0;
};
const D = () => T.data(), I = () => D().items, boxes = () => (html.match(/<input id="prc-[^"]+"/g) || []).map(x => x.slice(11, -1)), go = id => (html.match(new RegExp('id="' + id + '"[^>]*gfPrcType\\(this\\.id,\'([^\']+)\'')) || [])[1];
const type = (id, v) => { W.gfPrcType(id, go(id), v); W.gfPrcSet(id); };

console.log("\n# opening and closing");
start(); ok("off to begin with; a button on the group and on each sub-group", !boxes().length && /gfPrices\('dad',''\)/.test(html) && /gfPrices\('dad','eve'\)/.test(html) && /gfPrices\('dad','rock'\)/.test(html));
W.gfPrices("dad", "eve"); ok("a sub-group: only its people's presents, a shared one under both", J(boxes()) === J(["prc-a-p-jo", "prc-b-p-jo", "prc-b-p-al"]), boxes());
ok("it says a shared one's box is the whole price", /🤝 whole price, with Al/.test(html)); W.gfPrices("dad", ""); ok("the whole group: everyone, and two boxes for someone with nothing", J(boxes()) === J(["prc-a-p-jo", "prc-b-p-jo", "prc-b-p-al", "prc-c-p-ed", "prc-nm-p-mo", "prc-new-p-mo"]), boxes());
W.gfPrices("dad", ""); ok("✓ Done puts them away, nothing written", !boxes().length && !writes.length);

console.log("\n# prices");
start(); W.gfPrices("dad", ""); type("prc-a-p-jo", "$12.50"); ok("one update: the price, and an idea with a price is here (GIFTPAIDST)", J(ups()) === J([{ op: "update", path: "gifts/items/a", val: { paid: 12.5, status: "here" } }]) && I().a.status === "here", ups());
ok("the totals follow", T.personTot("x", "p-jo").paid === 22.5 && T.groupTot("x", "dad").paid === 39.5); writes.length = 0; type("prc-a-p-jo", "12.5"); W.gfPrcSet("prc-a-p-jo"); ok("the same again, or untouched = nothing", !writes.length);
type("prc-b-p-al", "30"); ok("a shared one = its whole price", I().b.paid === 30 && T.personTot("x", "p-al").paid === 15); writes.length = 0; type("prc-c-p-ed", "abc"); type("prc-c-p-ed", "-4"); ok("not a price: refused, the old one stays", !writes.length && I().c.paid === 7 && toasts.filter(x => /number/.test(x)).length === 2, toasts);
type("prc-c-p-ed", ""); ok("emptied = no price", J(ups()) === J([{ op: "update", path: "gifts/items/c", val: { paid: null } }]) && !("paid" in I().c), ups()); type("prc-c-p-ed", "0"); ok("0 is a price", I().c.paid === 0);

console.log("\n# someone with no present yet");
start(); W.gfPrices("dad", ""); const mo = () => Object.keys(I()).filter(k => (I()[k].pids || [])[0] === "p-mo"); type("prc-nm-p-mo", "Bell"); ok("a name alone waits for the price", !writes.length); type("prc-new-p-mo", "15"); const k = mo()[0];
ok("the price adds it, once: bought and here, in the group's section", mo().length === 1 && ups().length === 1 && ups()[0].op === "set" && I()[k].name === "Bell" && I()[k].paid === 15 && I()[k].status === "here" && I()[k].sec === "gifts" && I()[k].occ === "x", ups());
writes.length = 0; type("prc-new-p-mo", "16"); type("prc-nm-p-mo", "Big bell"); ok("the same two boxes go on editing that one", mo().length === 1 && J(ups()) === J([{ op: "update", path: "gifts/items/" + k, val: { paid: 16 } }, { op: "update", path: "gifts/items/" + k, val: { name: "Big bell" } }]), ups());
start(); W.gfPrices("dad", ""); type("prc-new-p-mo", "9"); ok("not named = \"Gift\"", I()[mo()[0]].name === "Gift"); type("prc-new-p-mo", ""); start(); W.gfPrices("dad", ""); type("prc-new-p-mo", ""); ok("nothing typed = nothing added", !mo().length);

console.log("\n# kept, left out, dry run");
start(); W.gfPrices("dad", ""); W.gfPrcType("prc-c-p-ed", "i/c", "8"); T.draw(); ok("a redraw keeps what's being typed", /id="prc-c-p-ed"[^>]*value="8"/.test(html) && !writes.length); W.gfPrices("dad", ""); ok("✓ Done saves it", I().c.paid === 8);
W.gfPrices("dad", ""); W.gfPrcType("prc-c-p-ed", "i/c", "11"); gone = true; W.gfOpenPerson("p-jo"); gone = false; ok("so does going somewhere else", I().c.paid === 11);
start(); I().a.from = "p-mo"; I().c.status = "returned"; W.gfPrices("dad", ""); ok("no box for one someone else is buying, or a returned one", !boxes().some(x => /^prc-[ac]-/.test(x)), boxes());
start(); T.gr.set("kids"); W.gfPrices("kids", ""); ok("👧 Kids has it too", J(boxes()) === J(["prc-nm-k_ava", "prc-new-k_ava", "prc-nm-k_ben", "prc-new-k_ben"]), boxes());
start(); dry = true; W.gfPrices("dad", ""); type("prc-c-p-ed", "3"); type("prc-new-p-mo", "3"); ok("?dryrun=1 writes nothing", !writes.length);
const SRC = rd("gifts.js"); ok("one GIFTPRICES block", SRC.split("// GIFTPRICES_START").length === 2 && SRC.split("// GIFTPRICES_END").length === 2);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

/*
 * Node tests for 🎁 Gifts — GIFTSHCOST (Andrew 2026-12-26: "Shared costs" for a group: "I pick who shares the costs with me … the whole cost, what
 * I bought, what they bought, what one of us sent the other, what came out of my own pocket, and whether we're even or who owes what").
 *   · made-up people: Mom buys 130, Bea buys 281, Mom sends 75.50 → whole 411, Mom's part 205.50, even
 *   · an entry turned into a payment leaves the group and Christmas totals as they were, and isn't a present any more
 *   · returned / dropped are out; a giver who isn't sharing is out; a group without shared costs is unchanged; not in the text, not on Dad's side
 *
 *   run:  node test_gifts_shared_costs.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const J = JSON.stringify, rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const toasts = [], nodes = {}, writes = [], LS = {}; let said = "", yes = true, gone = false, dry = false, dad = false, html = "", today = "2026-12-20";
const root = { querySelector() { return null; }, set innerHTML(v) { html = v; }, get innerHTML() { return html; } }, sroot = el("sroot");
const document = { getElementById(id) { if (gone && /^prc-/.test(id)) return null; return nodes[id] || (nodes[id] = el(id)); }, createElement: el, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(J(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => today, _dryRun: () => dry, momHere: () => !dad, _kioskD: () => dad, gwShowToast(m) { toasts.push(m); }, confirm: m => { said = m; return yes; }, HA_LS: { getItem: k => LS[k] || null, setItem: (k, v) => { LS[k] = v; } },
  setTimeout: () => 0, clearTimeout() {}, tab: "moms-plan", mpSubView: "gifts", skJobsN: () => 0, grData: { items: {} }, momdayData: {}, mpGoto(v) { ctx.mpSubView = v; } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}};", ctx);
vm.runInContext(rd("gifts.js"), ctx); vm.runInContext(rd("seasons.js"), ctx);
const T = ctx._gfTest, W = ctx, H = T.sh, ups = () => writes.filter(x => x.op !== "push"), D = () => T.data(), I = () => D().items, F = () => T.edit().form;
const P = (name, group) => ({ name, group }), It = (pids, name, paid, more) => Object.assign({ occ: "x", pids, sec: "gifts", name, status: "here", paid, ts: 1 }, more || {});
const start = (o = {}) => {
  today = "2026-12-26"; dad = dry = gone = false; yes = true; said = ""; toasts.length = 0; ctx.mpSubView = "gifts";
  T.setData({ occasions: { w: { name: "Christmas 2025", kind: "christmas", date: "2025-12-25", closed: true }, x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", order: 0 } } }, y: { name: "Christmas 2027", kind: "christmas", date: "2027-12-25" }, e: { name: "Easter 2027", kind: "easter", date: "2027-04-01" } },
    groups: { polar: { name: "Polar", emoji: "🚂", order: 50 } }, people: { mo: P("Mo", "polar"), al: P("Al", "polar"), bea: P("Bea", "friends"), cy: P("Cy", "friends"), pop: Object.assign(P("Pop", "friends"), { isDad: true }) },
    costs: o.off ? undefined : { x: { polar: Object.assign({ with: { bea: true } }, o.cost || {}) } }, share: { x: { mo: "edit", al: "look" } }, plan: { x: { g_polar: { budget: 300 } } },
    items: Object.assign({ a: It(["mo"], "Kite", 100), b: It(["mo", "al"], "Drum", 30), ev: It(["al"], "Evening up with Bea", 75.5), c: It(["mo"], "Train", 200, { from: "bea" }), d: It(["al"], "Boat", 81, { from: "bea" }), k: It(["k_ava"], "Doll", 40) }, o.items || {}) });
  T.reset(); T.setOcc("x"); T.setRoot(root, "<nav/>"); T.gr.set("polar"); T.draw(); writes.length = 0;
};
const S = (oid = "x") => H.sum(oid, "polar"), toPay = () => W.gfToPay("ev", "polar", "bea"), totals = () => [T.groupTot("x", "polar").paid, T.occTot("x").paid];
const row = t => { const m = html.match(new RegExp(">(?:💸 )?" + t + "[^$]*?</span><b>([^<]+)</b>")); return m && m[1]; };

console.log("\n# the sum");
start(); ok("before the tap the entry is still something bought, and a tap is offered", S().mine === 205.5 && S().whole === 486.5 && H.offers("x", "polar").length === 1 && /“Evening up with Bea” \$75\.50 is counted as a present/.test(html));
const was = totals(); yes = false; toPay(); ok("it asks first; no = nothing", /\(\$75\.50\) into money you sent Bea\?.*Your Polar and Christmas 2026 totals stay the same/.test(said) && !writes.length && !I().ev.pay, said);
yes = true; toPay(); ok("one update adding only the payment mark", J(ups()) === J([{ op: "update", path: "gifts/items/ev", val: { pay: { gid: "polar", who: "bea", was: true } } }]), ups());
ok("the group and Christmas totals are unchanged", J(totals()) === J(was) && J(was) === J([205.5, 245.5]), [was, totals()]);
ok("130 + 281, 75.50 sent: whole 411, part 205.50, pocket 205.50, even", J([S().mine, S().who[0].paid, S().who[0].sent, S().whole, S().part, S().pocket, S().who[0].owes]) === J([130, 281, 75.5, 411, 205.5, 205.5, 0]), S());
ok("the card says so", row("Whole cost") === "$411" && row("You bought") === "$130" && row("Bea bought") === "$281" && row("You sent Bea") === "$75.50" && row("Out of your own pocket") === "$205.50" && row("Your part, split evenly") === "$205.50" && /You and Bea are even/.test(html) && !/is counted as a present/.test(html));
ok("it isn't a present any more: no list, count, person or search has it", !T.items("x").some(i => i.id === "ev") && T.groupTot("x", "polar").count === 2 && T.personTot("x", "al").paid === 15 && !T.find.hits("evening").length);
W.gfGo("wrap"); ok("not in 🎀 To wrap", !/Evening up/.test(html) && /Kite/.test(html)); W.gfGo("people"); toPay(); ok("a second tap does nothing", ups().length === 1);
W.gfPay("polar", "ev"); W.gfPayBack(); ok("turned back: exactly as it was", !I().ev.pay && I().ev.paid === 75.5 && T.items("x").some(i => i.id === "ev") && J(totals()) === J(was) && J(ups()[1].val) === J({ pay: null }));

console.log("\n# who owes what");
start(); delete I().ev; ok("nothing sent: Mom owes 75.50", S().who[0].owes === -75.5); T.draw(); ok("…said on the card", /You owe Bea \$75\.50/.test(html));
W.gfPay("polar"); W.gfCancel(); ok("Add money sent, left alone = nothing", !writes.length && !T.edit()); W.gfPay("polar"); W.gfSave(); ok("no amount: it stays open and says why", T.edit() && toasts.length === 1 && !writes.length); W.gfSet("amt", "100"); W.gfSave();
const k = Object.keys(I()).find(x => I()[x].pay); ok("100 sent: one set; now Bea owes 24.50", ups().length === 1 && ups()[0].op === "set" && I()[k].paid === 100 && S().who[0].owes === 24.5 && /Bea owes you \$24\.50/.test(html), ups()); ok("what was sent is in Mom's Christmas total", T.occTot("x").paid === 270 && T.groupTot("x", "polar").paid === 230);
writes.length = 0; W.gfPay("polar", k); W.gfPayDir("bea", "in"); W.gfSet("amt", "20"); W.gfSave(); ok("changed to Bea sending 20: it comes off Mom's money", I()[k].paid === -20 && S().pocket === 110 && T.occTot("x").paid === 150 && S().who[0].owes === -95.5 && ups().every(u => u.path === "gifts/items/" + k && J(Object.keys(u.val)) === '["paid"]'), ups()); ok("the whole cost never moves", S().whole === 411 && /Bea sent you/.test(html));
W.gfPay("polar", k); W.gfDelete(); ok("deleted, after asking", !I()[k] && /Bea sent you \$20/.test(said) && ups().slice(-1)[0].op === "remove");
start({ items: { o: It(["mo"], "Odd", 0.01) } }); toPay(); ok("an odd cent is still even", S().whole === 411.01 && S().who[0].owes === 0);
start({ cost: { with: { bea: true, cy: true } }, items: { f: It(["mo"], "Cap", 9, { from: "cy" }) } }); toPay(); ok("three share: thirds, each settling with Mom", S().whole === 420 && S().part === 140 && S().who[0].owes === -65.5 && S().who[1].owes === 131, S().who);

console.log("\n# what's in and what's out");
start(); toPay(); I().a.status = "returned"; ok("Mom's returned one leaves both numbers", S().mine === 30 && S().whole === 311); I().d.status = "dropped"; ok("so does Bea's dropped one", S().who[0].paid === 200 && S().whole === 230);
start({ items: { f: It(["mo"], "Cap", 9, { from: "cy" }), g: It(["k_ava"], "Hat", 50, { from: "bea" }), h: It(["mo", "k_ava"], "Game", 20, { from: "bea" }) } }); toPay(); ok("Cy isn't sharing: out. Bea's for another group: out; half of one for both", S().whole === 421 && S().who.length === 1, S());
start({ items: { f: It(["mo"], "Cap", null, { from: "bea", plan: 12 }), g: It(["mo"], "Mug", null, { plan: 8 }) } }); delete I().f.paid; delete I().g.paid; T.draw(); ok("not bought yet is said, not split", S().toBuy === 20 && /Whole cost <small>\+ \$20 to buy/.test(html) && /Bea bought <small>\+ \$12 to buy/.test(html));
start(); W.gfEditItem("d"); ok("Bea's present can be marked as gone back", /Did it go back\?/.test(html)); W.gfShGone("returned"); ok("…one update of its status", I().d.status === "returned" && J(ups()) === J([{ op: "update", path: "gifts/items/d", val: { status: "returned" } }]) && S().who[0].paid === 200, ups()); W.gfShGone("returned"); ok("…and undone", I().d.status === "here"); W.gfCancel();

console.log("\n# prices on Bea's presents");
start({ items: { f: It(["mo"], "Cap", 9, { from: "cy" }) } }); W.gfOpenPerson("mo"); ok("the price shows on Bea's, not on Cy's", /gfEditItem\('c'\)[\s\S]*?\$200[\s\S]*?gfMove\('c'\)/.test(html) && !/\$9</.test(html)); W.gfGo("people"); W.gfPrices("polar", "");
ok("💵 has a box for Bea's, none for Cy's", /id="prc-c-mo"[^>]*value="200"/.test(html) && /id="prc-d-al"/.test(html) && !/prc-f-/.test(html) && /from Bea/.test(html)); const go = (html.match(/id="prc-c-mo"[^>]*gfPrcType\(this\.id,'([^']+)'/) || [])[1]; W.gfPrcType("prc-c-mo", go, "210"); W.gfPrcSet("prc-c-mo");
ok("typed: one update of its price; the shared sum follows, Mom's doesn't", J(ups()) === J([{ op: "update", path: "gifts/items/c", val: { paid: 210 } }]) && S().who[0].paid === 291 && T.groupTot("x", "polar").paid === 205.5, ups());
start({ items: { a: null, b: null, ev: null } }); ["a", "b", "ev"].forEach(x => delete I()[x]); W.gfPrices("polar", ""); ok("with only Bea's there, Mom can still add her own", /id="prc-c-mo"/.test(html) && /id="prc-new-mo"/.test(html));
start(); W.gfGo("others"); let sent = ""; ctx.navigator = { share: x => { sent = x.text; return Promise.resolve(); } }; W.gfFromText("bea"); ok("no price in the list she texts", /Train/.test(sent) && /Boat/.test(sent) && !/\$|200|81/.test(sent), sent);

console.log("\n# turning it on and off, the shared budget");
start({ off: true }); ok("off: no card, no offer, no price", !/Shared costs|counted as a present/.test(html) && !S()); W.gfOpenPerson("mo"); ok("…on their page either", !/\$200/.test(html)); W.gfGo("people"); W.gfEditItem("ev"); ok("…or in a present's pop-up", !/Not really a present/.test(html)); W.gfCancel();
W.gfGroupBudget("polar"); ok("the way in is the group's 💲", /gfCosts\('polar','x'\)/.test(html)); W.gfCosts("polar", "x"); ok("not the kids or Dad", /gfShWho\('bea'\)/.test(html) && !/gfShWho\('(k_ava|pop)'\)/.test(html) && !writes.length); W.gfShWho("bea");
ok("a tap saves it, and nothing else", ups().length === 1 && ups()[0].op === "update" && ups()[0].path === "gifts/costs/x/polar" && ups()[0].val.with.bea === true, ups()); W.gfSet("budget", "500"); W.gfSave();
ok("one budget counting what both buy; Mom's own stays", ups().length === 2 && J(ups()[1].val) === J({ budget: 500 }) && /Budget for everyone sharing \$500 · <b[^>]*>\$13\.50 left/.test(html) && T.groupTot("x", "polar").budget === 300, ups());
W.gfEditItem("ev"); ok("any present's pop-up can turn it into money sent", /It's money I sent Bea/.test(html.replace(/&#39;/g, "'"))); W.gfCancel(); toPay(); W.gfCosts("polar"); W.gfShWho("bea"); ok("Bea can't be taken off while there's money sent", F().with.bea && toasts.some(t => /Delete that first/.test(t))); W.gfCancel();
ok("nor the group deleted", T.ge.grpDelete("polar") === false && !D().groups.polar.gone); W.gfEditPerson("bea"); W.gfDelete(); ok("Bea off the list stays on the record", D().people.bea && D().people.bea.gone && S().whole === 411);

console.log("\n# next Christmas");
start({ cost: { budget: 500 } }); toPay(); writes.length = 0; W.gfPickOcc("y"); T.gr.set("polar"); T.draw(); ok("the same card, with last year's whole cost and Mom's part", /Shared costs with Bea/.test(html) && /Christmas 2026: \$411 whole cost · \$205\.50 your part/.test(html) && !writes.length); ok("it starts at nothing, no budget yet", S("y").whole === 0 && S("y").budget == null);
W.gfCosts("polar"); W.gfShWho("bea"); W.gfCancel(); ok("turned off for that year only", ups().length === 1 && ups()[0].path === "gifts/costs/y/polar" && ups()[0].val.off === true && !S("y") && S("x").whole === 411, ups());
ok("the one before, and Easter, don't get it", !S("w") && !S("e"));

console.log("\n# an entry that wasn't in this group; names");
start({ items: { ev: It(["bea"], "Evening up with Bea", 75.5) } }); ok("one put under Bea is offered too", H.offers("x", "polar").length === 1); toPay(); ok("…and says Polar goes up, Christmas doesn't", /Polar goes up by \$75\.50/.test(said) && T.occTot("x").paid === 245.5 && S().who[0].owes === 0, said);
ok("only names that say so", H.looks("Evening up with Bea", "bea", ["bea"]) && H.looks("Paid back Bea", "bea", ["bea"]) && !H.looks("Evening gown", "bea", ["bea"]) && !H.looks("Bea's mug", "bea", ["bea"]) && !H.looks("Evening up with Cy", "bea", ["bea", "cy"]));

console.log("\n# Dad's side, Mom only, dry run");
start(); toPay(); dad = true; ctx.mpSubView = "dadgifts"; ctx.giftDadOpen = () => true; let dh = ""; W.renderGiftsDad({ set innerHTML(v) { dh = v; }, get innerHTML() { return dh; }, querySelector() { return null; } }, ""); const list = dh; W.gdOpen("mo"); const mo = dh; W.gdOpen("al");
ok("Dad sees the people, and none of this", /Mo/.test(list) && /Train/.test(mo) && /Boat/.test(dh) && ![list, mo, dh].some(h => /Shared costs|Evening up|\$200|\$81|75\.5|411|owe/.test(h)));
start(); dry = true; toPay(); W.gfPay("polar"); W.gfSet("amt", "5"); W.gfSave(); W.gfCosts("polar"); W.gfShWho("cy"); W.gfCancel(); ok("?dryrun=1 writes nothing", !writes.length);
const SRC = rd("gifts.js"), IDX = rd("index.html"); ok("one GIFTSHCOST block; the app's own page knows nothing of it", SRC.split("// GIFTSHCOST_START").length === 2 && SRC.split("// GIFTSHCOST_END").length === 2 && !/GIFTSHCOST|gifts\/costs/.test(IDX));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

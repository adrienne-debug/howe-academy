/*
 * Node tests for 🎁 Gifts — GIFTFAST + GIFTPAIDST (Andrew's ask 2026-12-25): "4 left to give" and ✅ All given on each group and sub-group,
 * ＋ Present / Save and add another, 🛍 Shop's Nothing yet, a price paid on an Idea, ideas left out of 🚗 Going, the held present. Made-up people.
 *
 *   run:  node test_gifts_fast.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const el = id => ({ id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} });
const nodes = {}, writes = [], toasts = [], asked = []; let html = "", yes = true, today = "2026-12-24";
const root = { querySelector() { return null; }, set innerHTML(v) { html = v; }, get innerHTML() { return html; } };
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement: el, head: { appendChild() {} }, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(JSON.stringify(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {} }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => today, _dryRun: () => false, momHere: () => true, gwShowToast: m => toasts.push(m), confirm: m => { asked.push(m); return yes; }, HA_LS: { getItem: () => null, setItem() {} }, tab: "moms-plan", mpSubView: "gifts" };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}];", ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), ctx);
const T = ctx._gfTest, W = ctx, J = JSON.stringify, ups = () => writes.filter(x => x.op !== "push"), I = () => T.data().items, text = () => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const it = (pids, status, o) => Object.assign({ occ: "x", pids, sec: "gifts", name: "N", status, ts: 1 }, o);
const D = () => ({ occasions: { x: { name: "Christmas", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } }, y: { name: "Easter", kind: "easter", date: "2027-04-01", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } } },
  groups: { team: { name: "Team", order: 1, giveAt: "The rink", subs: { s1: { name: "Early", order: 0 }, s2: { name: "Late", order: 1 } } }, mom: { name: "Test side", order: 2 } },
  people: { pat: { name: "Pat", group: "team", sub: "s1" }, sam: { name: "Sam", group: "team", sub: "s2" }, kit: { name: "Kit", group: "team" }, jo: { name: "Jo", group: "mom" }, gil: { name: "Gil", group: "mom" } },
  items: { a: it(["pat"], "here", { name: "Kite", paid: 10 }), b: it(["pat"], "wrapped", { name: "Doll", paid: 5 }), c: it(["pat", "sam"], "ordered", { name: "Game", paid: 8 }), d: it(["kit"], "packed", { name: "Hat", paid: 4 }),
    i1: it(["sam"], "idea", { name: "Drum", plan: 9 }), i2: it(["kit"], "idea", { name: "Sled" }), g: it(["sam"], "given", { name: "Mug", paid: 3 }), r: it(["pat"], "returned", { name: "Lamp", paid: 7 }), f: it(["pat"], "here", { name: "Book", from: "jo" }), m: it(["gil"], "here", { name: "Pen", paid: 2 }) } });
const start = (fn, grp) => { T.setData(D()); T.reset(); T.setOcc("x"); T.setRoot(root, ""); fn && fn(I()); T.gr.set(grp || "team"); T.draw(); writes.length = asked.length = toasts.length = 0; };
const F = () => T.edit().form;

console.log("\n# 4 left to give");
start(); ok("the group's card says it in words, with the ideas apart", /4 left to give › · 2 ideas not bought yet ✅ All given ＋ Present/.test(text()), text().slice(0, 700));
ok("…before anything else on the card", html.indexOf("4 left to give") < html.indexOf("✏️ Sections"));
ok("each sub-group its own: a present for both counts in each", /🎉 Early.*?3 left to give/.test(text()) && /🎉 Late.*?1 left to give/.test(text()));
W.gfLeftList("g_team"); ok("a tap lists them by who they're for, the shared one once", /Kite/.test(html) && ["Pat · 2", "Kit · 1", "Pat + Sam · 1"].every(x => html.includes('gf-spot">' + x + "<")) && (html.match(/<b>Game<\/b>/g) || []).length === 1);
ok("…no idea, nothing given, returned or bought by someone else", !/<b>(Drum|Sled|Mug|Lamp|Book)</.test(html)); W.gfLeftList("g_team"); ok("…and again puts it away", !/Kite/.test(html));

console.log("\n# ✅ All given");
const tot = () => J([T.occTot("x").paid, T.occTot("x").toBuy, T.groupTot("x", "team").paid, T.groupTot("x", "team").toBuy, T.groupTot("x", "mom").paid]);
start(); const t0 = tot(); W.gfAllGiven("g_team");
ok("asks once, with the count and the ideas", asked.length === 1 && asked[0] === "Mark 4 presents given? 2 ideas not bought yet stay as they are.", asked);
ok("one update each, only the status", J(ups()) === J(["a", "b", "c", "d"].map(k => ({ op: "update", path: "gifts/items/" + k, val: { status: "given" } }))), ups());
ok("ideas, the returned one, someone else's and the other group's stay", I().i1.status === "idea" && I().i2.status === "idea" && I().r.status === "returned" && I().f.status === "here" && I().m.status === "here");
ok("says what it did; the card follows", toasts.pop() === "✅ 4 given · 2 ideas left alone" && /Everything bought is given ✅ · 2 ideas not bought yet/.test(text())); ok("the money is the same", tot() === t0, [t0, tot()]);
start(); yes = false; W.gfAllGiven("g_team"); ok("No = nothing", ups().length === 0); yes = true;
start(); W.gfAllGiven("s_s2"); ok("a sub-group: only its people's", J(ups().map(u => u.path)) === '["gifts/items/c"]');
start(() => {}, "kids"); ok("a group with nothing: only ＋ Present", !/left to give|All given/.test(html) && /gfFastNew\('kids'\)/.test(html));

console.log("\n# shared across two groups · person by person · one each");
start(I => { I.z = it(["kit", "jo"], "here", { name: "Tent", paid: 20 }); }); W.gfAllGiven("g_team");
ok("shared with another group: counted once, given for both, and it asks saying who", /^Mark 5 presents given\? 1 is shared with Jo, so it's given for them too\./.test(asked[0]) && I().z.status === "given" && T.fast.left("x", "g_mom").go.length === 1, asked);
start(I => { I.z = it(["kit", "jo"], "here", { name: "Tent", each: true }); }); ok("person by person: 1 left in each group", T.fast.left("x", "g_team").go.length === 5 && T.fast.left("x", "g_mom").go.length === 2);
W.gfAllGiven("g_team"); ok("…only this group's part", !/shared with/.test(asked[0]) && I().z.status === "here" && J(I().z.gave) === '{"kit":true}' && T.fast.left("x", "g_team").go.length === 0 && T.fast.left("x", "g_mom").go.length === 2, I().z);
W.gfAllGiven("g_mom"); ok("…then theirs = given", I().z.status === "given" && !I().z.gave);
start(I => { I.z = it(["pat", "sam", "jo"], "here", { name: "Tent", each: true }); }); W.gfAllGiven("g_team"); ok("…two of its people at once", J(I().z.gave) === '{"pat":true,"sam":true}' && I().z.status === "here");
start(I => { I.z = it(["kit"], "here", { name: "Sock", splitOf: "z", paid: 3 }); I.z2 = it(["jo"], "here", { name: "Sock", splitOf: "z", paid: 3 }); }); W.gfAllGiven("g_team"); ok("one each: only this group's own", I().z.status === "given" && I().z2.status === "here" && !/shared/.test(asked[0]));
start(I => { I.p = { occ: "x", name: "Money sent", status: "here", paid: 9, pay: { gid: "team", who: "jo" }, pids: ["pat"], ts: 1 }; }); ok("money sent for shared costs isn't a present", T.fast.left("x", "g_team").go.length === 4);

console.log("\n# 📅 the reminder opens on its button");
{ const G = d => { T.data().give = { x: { g_team: { date: d } } }; T.draw(); }, R = () => T.reminders(today, 9).filter(r => r.kind === "give").map(r => r.text);
  today = "2026-12-28"; start(); G("2026-12-26"); ok("after the day: how many bought ones aren't marked", R().length === 1 && /4 presents to give .* aren't marked given/.test(R()[0]), R());
  W.gfGiveGo("x", "g_team"); ok("…a tap opens the group, with ✅ All given", /gfAllGiven\('g_team'\)/.test(html)); W.gfAllGiven("g_team"); ok("…which ends the reminder, ideas or not", R().length === 0, R()); today = "2026-12-24"; }

console.log("\n# ＋ Present · Save and add another");
start(); W.gfFastNew("team"); { const n = ["Pat", "Sam", "Kit", "Ava", "Jo"].map(x => html.indexOf(">" + x + "</button>")); ok("the group's people come first, nobody picked", F().pids.length === 0 && Math.max(n[0], n[1], n[2]) < Math.min(n[3], n[4]) && F().sec === "gifts", n); }
W.gfSet("name", "Ball"); W.gfTogglePid("pat"); W.gfSaveMore();
ok("saved, and open for the next on the same group", ups().length === 1 && ups()[0].val.name === "Ball" && J(ups()[0].val.pids) === '["pat"]' && T.edit().kind === "item" && !T.edit().id && F().grp === "team" && F().name === "" && F().pids.length === 0 && toasts.pop() === "✓ Ball → Pat", ups());
W.gfSaveMore(); ok("no name: it stays and asks", ups().length === 1 && toasts.pop() === "What is it?"); W.gfCancel(); ok("✕ on the empty one adds nothing", !T.edit() && ups().length === 1);
start(); W.gfOpenPerson("kit"); W.gfNewItem("kit", "gifts"); W.gfSet("name", "Cup"); W.gfSaveMore(); ok("from a person's page the next is for them too", J(F().pids) === '["kit"]' && F().sec === "gifts");
start(); T.data().plan = { x: { pat: { more: { on: true } } } }; W.gfFastNew("team"); W.gfSet("name", "Ball"); W.gfTogglePid("pat"); W.gfSaveMore(); ok("🛒 Done shopping? doesn't break in…", T.edit().kind === "item"); W.gfCancel(); ok("…it's asked at the end", T.edit() && T.edit().kind === "more");

console.log("\n# 🛍 Shop");
start(I => { delete I.m; I.q = it(["gil"], "idea", { name: "Old idea", paid: 6 }); }); W.gfGo("shop"); ok("an idea with a price paid isn't still to buy", !/Old idea/.test(html) && /Drum/.test(html)); ok("…and isn't changed", I().q.status === "idea" && ups().length === 0);
W.gfFastNew("", "jo"); ok("a name under Nothing yet → a new present already for them", J(F().pids) === '["jo"]'); W.gfSet("name", "Vase"); W.gfSave(); ok("saving comes back to the list", !T.edit() && T.view() === "shop" && /Vase/.test(html) && !/gfFastNew\('','jo'\)/.test(html));

console.log("\n# a price paid on an Idea");
const typed = (k, v) => { W.gfSet(k, v); W.gfAutoIn(); };
start(); W.gfEditItem("i1"); typed("paid", "9"); ok("→ 📦 Here", J(ups()[0].val) === J({ status: "here", paid: 9 }), ups()); typed("due", "2026-12-30"); ok("…a date after it → 🛒 Ordered", I().i1.status === "ordered"); W.gfSetDraw("status", "idea"); ok("…her own pick stands", I().i1.status === "idea"); typed("note", "x"); ok("…and stays", I().i1.status === "idea");
start(I => { I.i1.due = "2026-12-30"; }); W.gfEditItem("i1"); typed("paid", "9"); ok("already has a date → 🛒 Ordered", I().i1.status === "ordered"); typed("paid", ""); ok("…price cleared again → back to 💭", I().i1.status === "idea" && I().i1.paid == null);
start(); W.gfEditItem("b"); typed("paid", "6"); ok("something past 💭 keeps its status", I().b.status === "wrapped"); W.gfCancel();
start(I => { I.q = it(["pat"], "idea", { paid: 6 }); }); W.gfEditItem("q"); typed("note", "hi"); ok("an old one, price not touched: stays", I().q.status === "idea"); W.gfCancel();
start(); W.gfNewItem("pat", "gifts"); W.gfSet("name", "Ball"); W.gfSet("paid", "3"); W.gfSave(); ok("a new one with a price is 📦 Here", ups()[0].val.status === "here");
start(); W.gfPrices("team", ""); W.gfPrcType("prc-i1-sam", "i/i1", "4"); W.gfPrcSet("prc-i1-sam"); ok("💵 Prices: the same, in one update", J(ups()) === J([{ op: "update", path: "gifts/items/i1", val: { paid: 4, status: "here" } }]), ups());

console.log("\n# 🚗 Going · 🗄 held");
start(); W.gfGo("going"); ok("All given there leaves the ideas out", /gfGivenAt\('a,b,c,d',2\)/.test(html), (html.match(/gfGivenAt\([^)]*\)/g))); W.gfGivenAt("a,b,c,d", 2); ok("…and says so", asked[0] === "Mark 4 presents given? 2 ideas not bought yet stay as they are." && I().i1.status === "idea");
start(I => { I.h = it(["kit"], "here", { name: "Puzzle", occ: "_hold", heldFrom: "x" }); I.e = it([], "here", { name: "Spare", occ: "_hold", heldFrom: "x", extra: true }); }); ok("a held present isn't offered to the holiday it left; an extra of a pack still is", /You have <b>1 present on hold/.test(html));
W.gfGo("closet"); ok("…listed there without Bring in", /Held from Christmas/.test(html) && !/gfBringIn\('h'\)/.test(html) && /gfBringIn\('e'\)/.test(html)); T.setOcc("y"); T.draw(); ok("…the next holiday is offered it", /gfBringIn\('h'\)/.test(html));
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"); ok("one block each", ["GIFTFAST", "GIFTPAIDST", "GIFTSAVE"].every(b => SRC.split("// " + b + "_START").length === 2 && SRC.split("// " + b + "_END").length === 2));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

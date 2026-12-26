/*
 * Node tests for 🥧 PARTYDISH — "Do you need to take anything?" (her ask 2026-12-26: "when there's parties, there needs to be like a
 * question like, do you need to take anything? … suggestions and then you could click it and it would remind you to make it as well
 * and put the groceries if needed or if it's in your pantry").
 * The PARTYDISH block of the index.html beside this file runs with party.js and the Kitchen's REAL matching code (grIngParse, grKey,
 * grHaveIt, grFindDup …) on a made-up family; the database is a fake that records every write.
 *   1. what counts as a get-together, and when 🔴 Now asks (10 days ahead; No, Undo, Later; "Ask me" on the form; not a kid's page)
 *   2. one tap on a dish: one to-do on its day, only what's missing on the Shopping List, the answer on the event — nothing else
 *   3. Dad, another day, "I have it", take it off (a ticked to-do and a thing in the cart stay)
 *   4. the event moves → its to-do moves; the event goes → its to-do and unbought groceries go; never with an empty calendar
 *   5. the ideas: foods left out, her own recipes, season, a dish taken before; every built-in dish is complete and tagged right
 *   6. the calendar form keeps the answer; dry run writes nothing; the feature can be taken out (control chain); no family names
 *   run:  node test_party_dish.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), PJ = fs.readFileSync(path.join(__dirname, "party.js"), "utf8"), SN = fs.readFileSync(path.join(__dirname, "seasons.js"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } };
const fn = name => { const i = SRC.indexOf("\nfunction " + name + "("); if (i < 0) throw new Error("missing " + name); let j = SRC.indexOf("{", SRC.indexOf(")", i)), d = 0; const nl = SRC.indexOf("\n", i + 1); const one = SRC.slice(i + 1, nl); try { new Function(one); return one; } catch (e) {} const k = SRC.indexOf("\n}", i); return SRC.slice(i + 1, k + 2); };
const line = s => { const i = SRC.indexOf("\n" + s); if (i < 0) throw new Error("missing " + s); return SRC.slice(i + 1, SRC.indexOf("\n", i + 1)); };
const BLOCK = SRC.slice(SRC.indexOf("// PARTYDISH_START"), SRC.indexOf("// PARTYDISH_END"));

function world(o) {
  o = o || {}; const W = [], toasts = []; let pop = "";
  const inputs = {};
  const ctx = { console, Math, JSON, Object, Array, String, Number, Date, RegExp, parseInt, isNaN, Set,
    TODAY: o.today || "2026-12-26", MOM: o.mom !== false, DAD: !!o.dad, DRY: !!o.dry, tab: "moms-plan", mpSubView: "plan", calEditId: null,
    calendarData: { events: {} }, momdayData: {}, daddayData: {}, kitMeals: {}, kitPantry: {}, kitStaples: {}, kitSettings: {}, grData: { items: {} }, location: { hostname: "x" },
    HA_LS: { setItem() {}, getItem() { return null; } }, renderAll() {}, mwToast: t => toasts.push(t), grSave() {}, grVirtualRows: () => [], grSecFor: () => "other", grMem: () => null, grHomeFor: () => [], grActiveStores: () => [], grSetHome() {}, panStatus: () => "fresh",
    grPop: h => { pop = h; }, grPopClose: () => { pop = ""; }, esc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"),
    document: { getElementById: id => inputs[id] || null, querySelector: () => null } };
  ctx.window = ctx; vm.createContext(ctx);
  ctx.db = { ref: p => ({ set: v => { W.push(["set", p, JSON.parse(JSON.stringify(v))]); }, remove: () => { W.push(["remove", p]); } }) };
  vm.runInContext("function _todayStr(){return TODAY;} function momHere(){return MOM;} function momHereReal(){return MOM;} function _kioskD(){return DAD;} function _dryRun(){return DRY;} function calEvents(){return calendarData.events||{};} let _g=0; function grNewId(p){return p+(++_g);}\n"
    + ["gwParseDate", "kitIsoPlus", "kitSlug", "_evWhen", "kitQtyParse", "grKey", "grFindDup", "grIngParse", "grIsBasic", "grHaveIt", "grMealFind", "grPut", "grCreate"].map(fn).join("\n") + "\n"
    + [/const GR_ING_UNITS\s*=[^\n]*\n/, /const GR_ING_DROP\s*=[^\n]*\n/, /const GR_BASICS\s*=[^\n]*\n/].map(r => (SRC.match(r) || [""])[0]).join("") + BLOCK + "\n" + PJ, ctx);
  if (o.events) Object.assign(ctx.calendarData.events, JSON.parse(JSON.stringify(o.events)));
  return { ctx, W, toasts, inputs, pop: () => pop, ev: id => ctx.calendarData.events[id], items: () => Object.values(ctx.grData.items).map(i => i.name).sort() };
}
const EV = { a: { title: "Cookie party", date: "2026-12-29", time: "5:30 PM", emoji: "🍪" }, d: { title: "Dentist", date: "2026-12-28" }, z: { title: "Potluck", date: "2027-01-20" } };

console.log("1. when it asks");
{ const w = world(), L = w.ctx.ptdLike;
  const yes = ["Cookie party", "New Year's Eve potluck", "Church carry-in", "Baby shower", "Dinner with the neighbors", "Christmas at Grandma's", "Aunt Jo's house", "Family get-together", "BBQ", "Game night", "Pizza party after practice"];
  const no = ["Dentist", "Look at the lights", "Soccer practice", "Grandma's doctor appointment", "Christmas party at our house", "Dance recital", "Co-op meeting", "Pick up cousins", "", null, "A surprise", "June's birthday"];
  ok("sounds like a get-together", yes.every(L), yes.filter(t => !L(t))); ok("doesn't", !no.some(L), no.filter(L)); }
{ const w = world({ events: EV }), c = w.ctx, N = () => c.ptdNowHTML();
  ok("one line: the party within 10 days, not the dentist, not next month's", N().n === 1 && /Cookie party/.test(N().html) && /Do you need to take anything\?/.test(N().html), N());
  ok("drawing it writes nothing", w.W.length === 0);
  ok("three answers", />Yes, show me ideas</.test(N().html) && />No</.test(N().html) && />Later</.test(N().html));
  c.ptdAnswer("a", "no"); ok("No: one write, on the event; the line stays with Undo and counts for nothing", w.W.length === 1 && w.W[0][1] === "calendar/events/a/take" && w.W[0][2].a === "no" && N().n === 0 && /Undo/.test(N().html), w.W);
  c.ptdUndoNo("a"); ok("Undo asks again", N().n === 1);
  c.ptdAnswer("a", "later"); ok("Later: quiet until 2 days before", N().n === 0 && w.ev("a").take.on === "2026-12-27", w.ev("a").take);
  c.TODAY = "2026-12-27"; ok("…then asks again", N().n === 1);
  c.TODAY = "2026-12-29"; ok("on the day there is no Later", N().n === 1 && !/>Later</.test(N().html));
  c.TODAY = "2026-12-30"; ok("the day after: nothing", N().n === 0);
  c.TODAY = "2027-01-10"; ok("the next one from exactly 10 days before", N().n === 1); c.TODAY = "2027-01-09"; ok("…not 11", N().n === 0); }
{ const w = world({ events: { r: { title: "Rock Hill", date: "2026-12-30", take: { a: "ask" } }, k: { title: "Pizza party", date: "2026-12-30", pending: true } } });
  ok("marked Ask me on the form: asks, whatever its name; a kid's waiting event never", w.ctx.ptdNowHTML().n === 1 && /Rock Hill/.test(w.ctx.ptdNowHTML().html)); }
{ const w = world({ mom: false, events: EV }); w.ctx.ptdOpen("a"); w.ctx.ptdAnswer("a", "no"); ok("not Mom or Dad: no line, no pop-up, no write", w.ctx.ptdNowHTML().n === 0 && !w.pop() && !w.W.length); }

console.log("2. one tap on a dish");
const stock = c => { ["Butter", "Vanilla extract"].forEach((n, i) => { c.kitPantry["p" + i] = { name: n }; }); c.kitStaples.s1 = { name: "Chocolate chips", state: "have" }; };
{ const w = world({ events: EV }), c = w.ctx; stock(c); c.ptdOpen("a");
  ok("the pop-up opens with five ideas and says what's in the house", (w.pop().match(/ptdPick\(/g) || []).length === 5 && /Have 3 of 4\.<\/b> Buy: Sweetened condensed milk/.test(w.pop()));
  ok("opening writes nothing", !w.W.length);
  c.ptdPick("b:fudge"); const td = c.momdayData["2026-12-28"].todos.ptd_a, x = w.ev("a").take.dish;
  ok("one to-do on Mom's list, the day before", td.text === "Make easy fudge for Cookie party" && !td.done && td.src === "dish" && td.ev === "a", td);
  ok("only the missing thing goes on the list (a pantry name for it counts)", JSON.stringify(w.items()) === '["Sweetened condensed milk"]', w.items());
  ok("the answer is on the event", x.k === "b:fudge" && x.who === "mom" && x.day === "2026-12-28" && x.for === "2026-12-29" && Object.keys(x.gr).length === 1);
  ok("three writes, each targeted", w.W.length === 3 && w.W.every(z => /^(kitchen\/grocery\/items\/g\d+|calendar\/events\/a\/take|momday\/2026-12-28\/todos\/ptd_a)$/.test(z[1])), w.W.map(z => z[1]));
  ok("it stops asking", c.ptdNowHTML().n === 0);
  ok("the to-do row gets 📖 Open", /ptdOpen\('a'\)/.test(c.ptdTodoBtn(td)) && c.ptdTodoBtn({ text: "x" }) === "");
  c.TODAY = "2026-12-29"; ok("on the day: Don't forget, not made yet", /Don’t forget: Easy fudge/.test(c.ptdGoHTML("2026-12-29")) && /not made yet/.test(c.ptdGoHTML("2026-12-29")));
  td.done = true; ok("…made", !/not made yet/.test(c.ptdGoHTML("2026-12-29"))); c.ptdPacked("a"); ok("✓ Packed: gone, one write", c.ptdGoHTML("2026-12-29") === "" && w.W[w.W.length - 1][1] === "calendar/events/a/take/packed"); }
{ const w = world({ events: EV, today: "2026-12-29" }); w.ctx.ptdOpen("a"); w.ctx.ptdPick("b:pretzels"); ok("a party today: the to-do is today, never in the past", !!w.ctx.momdayData["2026-12-29"].todos.ptd_a); }
{ const w = world({ events: EV }); w.ctx.grData.items.q = { name: "Butter", src: [{ k: "mom" }] }; w.ctx.ptdOpen("a"); w.ctx.ptdPick("b:crispy"); ok("a thing already on the list is left alone, never doubled", w.items().filter(n => n === "Butter").length === 1, w.items()); }
{ const w = world({ events: EV }), c = w.ctx; c.kitMeals.m1 = { name: "Corn casserole", ing: "1 can creamed corn\n1/2 cup butter\n1 tsp salt" }; c.ptdOpen("a"); w.inputs["ptd-own"] = { value: "corn casserole" }; c.ptdOwn();
  ok("typing the name of her own recipe uses it (salt is a basic, not bought)", w.ev("a").take.dish.k === "m:m1" && JSON.stringify(w.items()) === '["Butter","Creamed corn"]', w.items()); }
{ const w = world({ events: EV }), c = w.ctx; c.ptdOpen("a"); w.inputs["ptd-own"] = { value: "Grandma's rolls" }; c.ptdOwn(); w.inputs["ptd-need"] = { value: "yeast, 2 lb butter" }; c.ptdNeed();
  ok("a typed dish: its to-do, and what she types goes on the list", c.momdayData["2026-12-28"].todos.ptd_a.text === "Make Grandma's rolls for Cookie party" && w.items().join() === "Butter,Yeast", w.items()); }

console.log("3. changing it");
{ const w = world({ events: EV }), c = w.ctx; stock(c); c.ptdOpen("a"); c.ptdPick("b:fudge"); c.ptdWho("dad"); ok("Dad: it moves to his list", !c.momdayData["2026-12-28"].todos.ptd_a && !!c.daddayData["2026-12-28"].todos.ptd_a);
  c.ptdDay("2026-12-27"); ok("another day: it moves", !c.daddayData["2026-12-28"].todos.ptd_a && !!c.daddayData["2026-12-27"].todos.ptd_a);
  c.ptdRow("sweetenedcondensedmilk", "have"); ok("I have it: off the list", !w.items().length); c.ptdRow("sweetenedcondensedmilk", "add"); ok("Add to list: back on", w.items().length === 1);
  c.ptdRow("butter", "add"); ok("a thing the pantry has can still be added", w.items().join() === "Butter,Sweetened condensed milk");
  c.ptdView("pick"); c.ptdPick("b:beandip"); ok("a different dish: the old groceries go, the new ones come, still one to-do, still Dad's", w.items().indexOf("Sweetened condensed milk") < 0 && w.items().indexOf("Refried beans") >= 0 && Object.values(c.daddayData).filter(z => z.todos.ptd_a).length === 1, w.items());
  Object.values(c.grData.items).find(i => i.name === "Salsa").done = true; Object.values(c.grData.items).find(i => i.name === "Refried beans").src.push({ k: "meal", lbl: "Tacos" });
  c.ptdOff(); ok("Take it off asks once more", !!w.ev("a").take.dish); c.ptdOff(); ok("…then goes, but not a thing in the cart or one a meal wants too", w.ev("a").take.a === "no" && w.items().join() === "Refried beans,Salsa" && !Object.values(c.daddayData).some(z => z.todos.ptd_a), w.items()); }
{ const w = world({ events: EV }), c = w.ctx; c.ptdOpen("a"); c.ptdPick("b:fudge"); c.momdayData["2026-12-28"].todos.ptd_a.done = true; c.ptdOff(); c.ptdOff(); ok("a to-do already ticked stays as history", !!c.momdayData["2026-12-28"].todos.ptd_a); }

console.log("4. the event moves or goes");
{ const w = world({ events: EV }), c = w.ctx; c.ptdOpen("a"); c.ptdPick("b:fudge"); const n = w.W.length; c.ptdSync(); ok("nothing changed → no write", w.W.length === n);
  w.ev("a").date = "2027-01-02"; c.ptdSync(); ok("moved: its to-do keeps its distance", !c.momdayData["2026-12-28"].todos.ptd_a && !!c.momdayData["2027-01-01"].todos.ptd_a && w.ev("a").take.dish.for === "2027-01-02");
  const m = w.W.length; c.ptdSync(); ok("…once", w.W.length === m);
  w.ev("a").title = "Cookie swap"; c.ptdSync(); ok("renamed: the words follow", /Cookie swap/.test(c.momdayData["2027-01-01"].todos.ptd_a.text));
  w.ev("a").date = "2026-12-26"; c.ptdSync(); ok("moved to today: never in the past", !!c.momdayData["2026-12-26"].todos.ptd_a);
  delete c.calendarData.events.a; c.ptdSync(); ok("the event is gone: its to-do and groceries go", !c.momdayData["2026-12-26"].todos.ptd_a && !w.items().length, w.items()); }
{ const w = world({ events: { a: EV.a } }), c = w.ctx; c.ptdOpen("a"); c.ptdPick("b:fudge"); const n = w.W.length; c.calendarData = {}; c.ptdSync(); c.calendarData = { events: {} }; c.ptdSync(); ok("a calendar that isn't in yet never clears anything", w.W.length === n && !!c.momdayData["2026-12-28"].todos.ptd_a);
  c.MOM = false; c.calendarData = { events: { d: EV.d } }; c.ptdSync(); ok("never from a kid's device", w.W.length === n); }
{ const w = world({ events: EV }), c = w.ctx; c.ptdOpen("a"); c.ptdPick("b:fudge"); delete c.momdayData["2026-12-28"].todos.ptd_a; const n = w.W.length; c.ptdSync(); ok("a to-do she ✕'d herself doesn't come back", w.W.length === n); }

console.log("5. the ideas");
{ const w = world({ events: EV }), c = w.ctx, T = c.partyTest, names = () => c.partyIdeas("a").map(d => d.n);
  T.D.forEach(d => { const R = T.dishOf("b:" + d.k).rows, txt = d.ing.join("\n");
    if (!(d.n && d.e && /^(sweet|savory)$/.test(d.t) && R.length && R.every(r => r.id && r.name && r.amt) && (d.store || (d.steps.length >= 2 && d.min > 0 && /^(cold|oven|slow)$/.test(d.how) && d.ahead >= 0)))) ok("complete: " + d.n, false, d); });
  ok(T.D.length + " built-in dishes, each complete, no key twice", new Set(T.D.map(d => d.k)).size === T.D.length);
  const must = { dairy: /butter\b(?!.*peanut)|cheese|cream(?!ed corn)|milk|mozzarella|parmesan|ranch|chocolate chips/i, eggs: /\beggs?\b|mayo|ranch/i, nuts: /peanut/i, gluten: /pretzel|crispy rice|brownie mix|cake mix|crackers|rolls|cookies|soup|muffin mix|rotini|fried onions|meatballs/i, meat: /chicken|ham\b|meatballs/i };
  const miss = []; T.D.forEach(d => Object.keys(must).forEach(a => { d.ing.forEach(l => { const nm = l.split("|")[1]; if (must[a].test(nm) && !(a === "dairy" && /peanut butter|creamed corn/i.test(nm)) && String(d.has).split(",").indexOf(a) < 0) miss.push(d.n + ": " + nm + " → " + a); }); }));
  ok("every built-in dish is tagged for the foods its ingredients name", !miss.length, miss);
  const gf0 = names().length; c.ptdOpen("a"); c.ptdAvoid("gluten"); ok("Leave out Gluten: one targeted write, and none of those dishes", w.W.length === 1 && w.W[0][1] === "kitchen/settings/avoid/gluten" && names().length < gf0 && names().indexOf("Pasta salad") < 0 && names().indexOf("Easy fudge") >= 0);
  c.kitMeals = { a: { name: "Mac casserole", ing: "1 lb macaroni\n2 cups cheddar" }, b: { name: "Flourless brownies", ing: "2 cups almond flour\n2 eggs" }, c: { name: "Pasta bake salad", ing: "1 box gluten free rotini" }, d: { name: "Bread pudding", ing: "1 loaf bread", tags: ["gf"] }, e: { name: "Beef stew", ing: "beef" } };
  ok("her own recipes: ones that travel, sorted by their ingredients and her Gluten-free tag", ["Flourless brownies", "Pasta bake salad", "Bread pudding"].every(n => names().indexOf(n) >= 0) && names().indexOf("Mac casserole") < 0 && names().indexOf("Beef stew") < 0, names());
  c.ptdAvoid("gluten"); ok("tap again: allowed again", w.W[w.W.length - 1][0] === "remove" && names().indexOf("Pasta salad") >= 0);
  ok("the pop-up says to check labels", (c.ptdAvOpen(), /always check the labels/.test(w.pop())));
  ok("winter shows no watermelon", names().indexOf("Watermelon wedges") < 0); w.ev("a").date = "2027-07-04"; c.TODAY = "2027-06-30"; ok("July does, and no green bean casserole", names().indexOf("Watermelon wedges") >= 0 && names().indexOf("Green bean casserole") < 0); }
{ const w = world({ events: Object.assign({ p: { title: "Last year's party", date: "2025-12-20", take: { a: "yes", dish: { k: "b:veggie", n: "Veggie tray with ranch" } } }, q: { title: "Potluck", date: "2026-12-31", take: { a: "yes", dish: { k: "b:fudge", n: "Easy fudge" } } } }, EV) });
  w.ctx.ptdOpen("a"); const L = w.ctx.partyIdeas("a"); ok("a dish taken before is offered and says so; one already going to another party is not first", /You took this to Last year's party/.test(w.pop()) && L[0].k !== "b:fudge" && L.findIndex(d => d.k === "b:veggie") < L.findIndex(d => d.k === "b:fudge")); }
{ const w = world({ today: "2026-12-29", events: EV }); ok("a party today: something to buy is among the first", w.ctx.partyTest.firstFive(w.ctx.partyIdeas("a")).some(d => d.store)); }

console.log("6. the form, dry run, wiring");
{ const w = world({ events: EV }), c = w.ctx; c.ptdOpen("a"); c.ptdPick("b:fudge"); const e = { title: "Cookie party" }; c.ptdEntry(e, w.ev("a")); ok("saving the calendar form keeps the dish", e.take.dish.k === "b:fudge"); c.calEditId = "a"; ok("…and the form names it", /Easy fudge/.test(c.ptdFormRow(w.ev("a"))));
  w.inputs["cal-ev-take"] = { value: "ask" }; const n = {}; c.ptdEntry(n, null); ok("a new event marked Ask me", n.take.a === "ask"); w.inputs["cal-ev-take"] = { value: "" }; const m = { title: "x" }; c.ptdEntry(m, null); ok("left alone: nothing is stored", !("take" in m)); }
{ const w = world({ dry: true, events: EV }), c = w.ctx; c.ptdAnswer("a", "no"); c.ptdOpen("a"); c.ptdPick("b:fudge"); c.ptdAvoid("nuts"); c.ptdSync(); ok("dry run writes nothing", !w.W.length && !w.ev("a").take && !w.items().length); }
{ const w = world({ events: { h: { title: '<b>"x"</b> party', date: "2026-12-29" } } }), c = w.ctx; c.ptdOpen("h"); w.inputs["ptd-own"] = { value: '<img src=x onerror="1">' }; c.ptdOwn(); ok("typed words are escaped", !/<img|<b>"x"/.test(w.pop() + c.ptdNowHTML().html + c.ptdGoHTML("2026-12-29"))); }
{ const w = world({ events: EV }), c = w.ctx; ok("an idea's row: its next day, until it's answered", c.ptdIdeaAsk(["a"]) === "a" && c.ptdIdeaAsk(["d"]) === "" && c.ptdIdeaAsk([]) === ""); c.ptdOpen("a"); c.ptdPick("b:fudge"); ok("…then the dish", c.ptdIdeaAsk(["a"]) === "" && c.ptdIdeaDish(["a"]) === "🍫 Easy fudge"); }
ok("party.js: no database listener, no timer, loaded only by ptdOpen", !/\.on\(|\.once\(|setInterval|setTimeout/.test(PJ) && SRC.split('"party.js"').length === 2);
ok("seasons.js asks through index.html only", /ptChip\(it\)/.test(SN) && /ptBox\(it\)/.test(SN) && /ptAsk\(it\)/.test(SN) && !/party\.js"/.test(SN));
{ const F = require(path.join(__dirname, "test_fixtures", "party_dish_out.js")), S = F.out(SRC); ok("the control chain can take it out", !/ptd[A-Z]|PARTYDISH/.test(S) && F.out(S) === S); }
ok("no family names", !/Adrienne|Andrew|Lincoln|Ellis|Lucy|Julian|Howe\b/.test(BLOCK + PJ));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

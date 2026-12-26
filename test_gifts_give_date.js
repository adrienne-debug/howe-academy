/*
 * Node tests for 🎁 Gifts — GIFTWHEN / SNGIFTS (Andrew 2026-12-25: "by person it would be awesome to have an expected date to give so check
 * list can remind to wrap or buy or pack … linked to the events and season and events and vice versa").
 *   · 📅 Give date per person, a date and/or an event; the event's day is read live; saved as it's tapped, one record per person
 *   · the page says what's left; ⏰ reminders say it too, and Home Base's line never names a person, present or event
 *   · an event / idea in 🎉 Seasons & Events shows its people and can link or unlink them; the link is never written in seasons/
 *   · Mom only: Dad's TV gets nothing from either side
 *
 *   run:  node test_gifts_give_date.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
function el(id) { return { id, innerHTML: "", value: "", querySelector() { return null; }, style: {}, focus() {}, appendChild() {} }; }
const J = JSON.stringify, rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const nodes = {}, writes = [], LS = {}; let dry = false, dad = false, html = "", today = "2026-12-20";
const root = { querySelector() { return null; }, set innerHTML(v) { html = v; }, get innerHTML() { return html; } }, sroot = el("sroot");
const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement: el, head: { appendChild() {} }, activeElement: null, querySelector() { return null; } };
const w = (op, p) => v => { writes.push({ op, path: p, val: v == null ? v : JSON.parse(J(v)) }); };
const db = { ref(p) { return { set: w("set", p), update: w("update", p), remove: w("remove", p), push: w("push", p), on() {}, once() { return Promise.resolve({ val: () => null }); } }; } };
const ctx = { console, Date, Math, JSON, Promise, document, db, _todayStr: () => today, _dryRun: () => dry, momHere: () => !dad, _kioskD: () => dad, gwShowToast() {}, confirm: () => true, HA_LS: { getItem: k => LS[k] || null, setItem: (k, v) => { LS[k] = v; } },
  setTimeout: () => 0, clearTimeout() {}, tab: "moms-plan", mpSubView: "gifts", skJobsN: () => 0, grData: { items: {} }, momdayData: {}, mpGoto(v) { ctx.mpSubView = v; } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}};", ctx);
vm.runInContext(rd("gifts.js"), ctx); vm.runInContext(rd("seasons.js"), ctx);
const T = ctx._gfTest, S = ctx._snTest, W = ctx, ups = () => writes.filter(x => x.op !== "push");
const start = (give, st) => {
  today = "2026-12-20"; dad = false; dry = false; ctx.mpSubView = "gifts"; st = st || {};
  T.setData({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } } }, give: give || {},
    items: { a: { occ: "x", pids: ["k_ava"], sec: "main", name: "Kite", status: st.a || "idea", ts: 1 }, b: { occ: "x", pids: ["k_ava"], sec: "main", name: "Drum", status: st.b || "here", paid: 9, ts: 2 }, c: { occ: "x", pids: ["k_ben"], sec: "main", name: "Ball", status: st.c || "here", paid: 5, ts: 3 } } });
  T.reset(); T.setOcc("x"); T.setRoot(root, "<nav/>");
  S.setData({ list: { ev: { name: "Grandma's party", emoji: "🎉", kind: "holiday", start: "2026-12-23", end: "2026-12-23", ts: 1 }, old: { name: "Old", closed: true, ts: 2 } }, ideas: { ev: { i1: { t: "Cookie swap", by: "mom", ts: 1 }, i2: { t: "Nope", skip: true, ts: 2 } } } }, {});
  S.reset(); S.setRoot(sroot, ""); writes.length = 0;
};
const give = () => (T.data().give || {}).x || {}, REM = () => (vm.runInContext("1", ctx), T.giftReminders ? T.giftReminders(today, 12) : W._gfTest.reminders(today, 12)).filter(r => r.kind === "give").map(r => r.text);

console.log("\n# the give date");
start(); W.gfOpenPerson("k_ava"); ok("a 📅 Give date button, no line until there is one", /gfGive\('k_ava'\)/.test(html) && !/📅 Give (on|in|to|was)/.test(html));
W.gfGive("k_ava"); ok("it lists open events and their ideas, not 🌙 or past ones", /Grandma&#39;s party|Grandma's party/.test(html) && /Cookie swap/.test(html) && !/Nope|>Old/.test(html));
T.edit().form.date = "2026-12-22"; W.gfCancel(); ok("a date saves when it closes: one record, one person", ups().length === 1 && ups()[0].path === "gifts/give/x/k_ava" && J(ups()[0].val) === '{"date":"2026-12-22"}', ups());
W.gfOpenPerson("k_ava"); ok("the page says what's left", /1 to buy · 1 to wrap/.test(html));
writes.length = 0; W.gfGive("k_ava"); W.gfGiveEv("ev/"); W.gfCancel(); ok("an event: linked, with its day kept as the fallback", J(give().k_ava) === '{"date":"2026-12-23","sid":"ev"}' && ups().every(u => u.path === "gifts/give/x/k_ava"), ups());
S.data().list.ev.start = "2026-12-24"; W.gfOpenPerson("k_ava"); ok("move the event and the give date moves", /Grandma/.test(html) && REM().some(t => /Dec 24|4 days/.test(t)), REM());
delete S.data().list.ev; W.gfOpenPerson("k_ava"); ok("a deleted event: said, and the saved date stands", /its event was deleted/.test(html) && REM().length === 1);
start({ x: { k_ava: { date: "2026-12-22" } } }); W.gfGive("k_ava"); T.edit().form.date = ""; W.gfCancel(); ok("cleared = the record is removed", ups().length === 1 && ups()[0].op === "remove" && !T.data().give.x, ups());

console.log("\n# reminders");
start({ x: { k_ava: { date: "2026-12-22" } } });
ok("what's left, with no name of anyone or anything", REM().length === 1 && /1 to buy · 1 to wrap/.test(REM()[0]) && !/Ava|Kite|Drum|Christmas/.test(REM()[0]), REM());
{ const n = W.giftNowLines(), g = n.filter(r => r.kind === "give"); ok("🔴 NOW on Home Base: the same line, no names, no person passed on", g.length === 1 && /1 to buy · 1 to wrap/.test(g[0].text) && !/Ava|Kite|Drum|Christmas|k_ava/.test(J(g)), n);
  ok("…and the general wrap line counts only people without their own day", n.some(r => r.kind === "wrap" && r.n === 1), n);
  W.gfOpenPerson("k_ava"); ok("Gifts' own card names the person and opens their page", /gfGiveGo\('x','k_ava'\)/.test(html) && /📅 Ava: to give/.test(html)); }
today = "2026-12-07"; ok("nothing 15 days before", !REM().length, REM()); today = "2026-12-09"; ok("13 days before: still something to buy", REM().length === 1);
start({ x: { k_ava: { date: "2026-12-29" } } }, { a: "here" }); ok("only wrapping left: not until 7 days before", !REM().length, REM()); today = "2026-12-22"; ok("…then it says so", /2 to wrap/.test(REM()[0] || ""), REM());
start({ x: { k_ava: { date: "2026-12-18" } } }); ok("the day has gone by: not marked given (GIFTFAST: the one bought, not the idea)", /1 present .*isn't marked given/.test(REM()[0] || ""), REM());
start({ x: { k_ava: { date: "2026-12-18" } } }, { a: "given", b: "given" }); ok("all given = quiet", !REM().length, REM());

console.log("\n# from the event's side");
start({ x: { k_ava: { sid: "ev", iid: "i1", date: "2026-12-23" } } }); ctx.mpSubView = "seasons";
ok("who's linked, with what's left, and who could be", J(W.giftEvPeople("ev", "i1").map(p => [p.name, p.txt])) === '[["Ava","1 to buy · 1 to wrap"]]' && !W.giftEvPeople("ev", "").length && W.giftEvChoices("ev", "i1").people.some(p => p.pid === "k_ben"));
W.snPick("ev"); ok("the idea's row has a 🎁 chip, no present named", /🎁 Ava · 2 to give/.test(sroot.innerHTML) && !/Kite|Drum/.test(sroot.innerHTML));
W.snOpenIdea("i1"); ok("its pop-up lists them", /id="sn-gt"/.test(sroot.innerHTML) && /<b>Ava<\/b>/.test(sroot.innerHTML));
writes.length = 0; W.snGiftLink("ev", "", "x", "k_ben", 1); ok("link from there: one write, in gifts/ only", ups().length === 1 && ups()[0].path === "gifts/give/x/k_ben" && J(ups()[0].val) === '{"date":"2026-12-23","sid":"ev"}', ups());
W.snGiftLink("ev", "", "x", "k_ben", 0); ok("unlink keeps the date", J(give().k_ben) === '{"date":"2026-12-23"}' && !writes.some(x => /^season/.test(x.path)), give());
W.snGiftGo("x", "k_ava"); ok("Open goes to their page in Gifts", ctx.mpSubView === "gifts" && /Kite/.test(html));

console.log("\n# Mom only, dry run");
dad = true; ok("Dad's TV: nothing from either side", W.giftEvPeople("ev", "i1") === null && W.giftEvChoices("ev", "") === null && W.snGiftEvents() === null && W.snGiftEvent("ev", "") === null);
start(); dry = true; W.snGiftLink("ev", "", "x", "k_ben", 1); ok("?dryrun=1 writes nothing", !writes.length, writes);

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

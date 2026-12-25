/*
 * Node tests for 🎁 Gifts — GIFTSUBS (Andrew 2026-12-25: "could we add sub groups. so like dads side then we could do sub groups of different
 * parties like christmas eve, rockhill, mimi and pawpaws house" · "this could also be linked up the whole group to the date").
 *   · 🎉 Sub-groups on a group's card: name them, tick who's in each; the card lists people under them with a total each
 *   · one give date (a date and/or an event) for a whole sub-group or group; someone's own date beats it
 *   · one reminder line for the lot, with no name of any group on Home Base; events link groups too
 *
 *   run:  node test_gifts_subgroups.js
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
const start = give => {
  today = "2026-12-20"; dad = false; dry = false; ctx.mpSubView = "gifts";
  const P = (name, sub) => Object.assign({ name, group: "dad" }, sub ? { sub } : {}), It = (pids, name, status, paid) => ({ occ: "x", pids, sec: "gifts", name, status, paid, ts: 1 });
  T.setData({ occasions: { x: { name: "Christmas 2026", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", order: 0 } } } }, give: give ? { x: give } : {},
    groups: { dad: { subs: { eve: { name: "Christmas Eve", order: 0 }, rock: { name: "Rockhill", order: 1 } } } }, people: { "p-jo": P("Jo", "eve"), "p-al": P("Al", "eve"), "p-ed": P("Ed", "rock"), "p-mo": P("Mo") },
    items: { a: It(["p-jo"], "Kite", "idea"), b: It(["p-jo", "p-al"], "Drum", "here", 20), c: It(["p-ed"], "Ball", "here", 7) } });
  T.reset(); T.setOcc("x"); T.setRoot(root, "<nav/>"); T.gr.set("dad");
  S.setData({ list: { ev: { name: "Eve party", emoji: "🎉", kind: "holiday", start: "2026-12-24", ts: 1 } }, ideas: {} }, {}); S.reset(); S.setRoot(sroot, ""); T.draw(); writes.length = 0;
};
const D = () => T.data(), REM = () => T.reminders(today, 12).filter(r => r.kind === "give"), paths = () => ups().map(u => u.path), txt = () => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

console.log("\n# the group's card");
start(); ok("people sit under their sub-group, the rest last", /Christmas Eve 2 people · 2 presents · \$20.*Jo .*Al .*Rockhill 1 person · 1 present · \$7.*Ed .*Not in a sub-group.*Mo /.test(txt()), txt().slice(-900));
T.gr.set("kids"); T.draw(); ok("👧 Kids: no sub-groups, but a give date for everyone", !/gfSubs\(/.test(html) && /gfGive\('g_kids'\)/.test(html));
delete D().groups; T.gr.set("dad"); T.draw(); ok("a group with none looks as it did", !/gf-sub2/.test(html) && /gfSubs\('dad'\)/.test(html));

console.log("\n# making and changing them");
start(); W.gfSubs("dad"); W.gfSubAdd(); ok("an unnamed one isn't saved", !ups().length); W.gfSubPid(2, "p-mo"); ok("…and nobody can go in it yet", !T.edit().form.who["p-mo"]);
W.gfSubName(2, "Mimi and Pawpaw's house"); W.gfAutoIn(); const sid = Object.keys(D().groups.dad.subs).find(k => /Mimi/.test(D().groups.dad.subs[k].name)); ok("named = one write, on that sub-group", J(paths()) === J(["gifts/groups/dad/subs/" + sid]) && ups()[0].op === "update", ups());
writes.length = 0; W.gfSubPid(2, "p-mo"); ok("tap someone in = one write, on that person", J(ups()) === J([{ op: "update", path: "gifts/people/p-mo", val: { sub: sid } }]), ups());
writes.length = 0; W.gfSubPid(2, "p-ed"); ok("someone in another isn't taken from it", D().people["p-ed"].sub === "rock" && !ups().length); W.gfSubPid(1, "p-ed"); W.gfSubPid(2, "p-ed"); ok("tapped off there, then in here = moved", D().people["p-ed"].sub === sid); W.gfSubPid(2, "p-ed"); ok("tapped again = in none", !D().people["p-ed"].sub);
writes.length = 0; W.gfSubDel(0); ok("deleted: its people stay in the group, presents untouched", !D().groups.dad.subs.eve && !D().people["p-jo"].sub && D().people["p-jo"].group === "dad" && !paths().some(p => /items/.test(p)), ups());
W.gfCancel(); ok("one log line for the visit", writes.filter(x => x.path === "gifts/log").length === 1);
// Andrew 2026-12-25: "when subgroups pick a person lets take it off the list for the other subgroups"
const lists = () => [0, 1].map(i => (html.match(new RegExp("gfSubPid\\(" + i + ",'([^']+)'", "g")) || []).map(x => x.split("'")[1].slice(2)).join());
start(); W.gfSubs("dad"); ok("each lists its own people and whoever is in none", J(lists()) === J(["jo,al,mo", "ed,mo"]), lists());
W.gfSubPid(0, "p-mo"); ok("picked for one = off the other's list", J(lists()) === J(["jo,al,mo", "ed"]), lists()); W.gfSubPid(0, "p-jo"); ok("tapped off = back on both", J(lists()) === J(["jo,al,mo", "jo,ed"]), lists());
W.gfSubPid(0, "p-jo"); W.gfSubPid(0, "p-ed"); W.gfSubPid(1, "p-ed"); W.gfSubPid(0, "p-ed"); ok("when nobody's left it says so", /Everyone is already in another sub-group/.test(html) && lists()[1] === "", lists());
start(); W.gfSubs("dad"); W.gfCancel(); ok("opened and closed = nothing written", !writes.length);
W.gfEditPerson("p-mo"); W.gfSetDraw("sub", "rock"); ok("a person's own pop-up has it too", J(ups()) === J([{ op: "update", path: "gifts/people/p-mo", val: { sub: "rock" } }]), ups());
writes.length = 0; W.gfSetDraw("group", "mom"); ok("moved to another group = out of it", D().people["p-mo"].group === "mom" && !D().people["p-mo"].sub, ups());
start(); W.gfSubPerson("dad", "rock"); W.gfSet("name", "Sue"); W.gfCancel(); ok("＋ on a sub-group adds someone in it", Object.values(D().people).some(p => p.name === "Sue" && p.group === "dad" && p.sub === "rock"));

console.log("\n# one give date for all of them");
start(); W.gfGive("s_eve"); W.gfGiveEv("ev/"); W.gfCancel(); ok("saved once, for the sub-group", J(ups()) === J([{ op: "set", path: "gifts/give/x/s_eve", val: { date: "2026-12-24", sid: "ev" } }]), ups());
ok("the card says it, with what's left (a present two of them share counts once)", /Christmas Eve.*Give .*Eve party — 1 to buy · 1 to wrap/.test(txt()), txt().slice(-900));
W.gfOpenPerson("p-al"); ok("each one's page has it", /Eve party \(everyone in Christmas Eve\) — 1 to wrap/.test(txt()));
W.gfOpenPerson("p-ed"); ok("someone in another sub-group doesn't", !/Eve party/.test(html));
S.data().list.ev.start = "2026-12-23"; ok("one reminder for the lot; it follows the event", REM().length === 1 && /1 to buy · 1 to wrap/.test(REM()[0].text) && /Dec 23/.test(REM()[0].text), REM());
ok("…with no name on Home Base", !/Eve|Jo|Dad|Kite/.test(J(W.giftNowLines().filter(r => r.kind === "give"))));
W.gfGiveGo("x", "s_eve"); ok("…and Gifts' own names it and opens the group", /📅 Christmas Eve: to give/.test(html) && T.view() === "people" && T.gr.cur() === "dad");
start({ s_eve: { date: "2026-12-24" }, g_dad: { date: "2026-12-26" }, "p-al": { date: "2026-12-22" } }); { const by = k => (REM().find(r => r.pid === k) || {}).text || "";
  ok("own date, then the sub-group's, then the group's", /Dec 22/.test(by("p-al")) && /Dec 24/.test(by("s_eve")) && /Dec 26/.test(by("g_dad")) && REM().length === 3, REM()); }
W.gfGive("p-jo"); ok("a person's pop-up says what they follow", /Now: .*Dec 24, with everyone in Christmas Eve/.test(txt())); writes.length = 0; W.gfCancel(); ok("…and closing it writes nothing", !writes.length);
W.gfSubs("dad"); writes.length = 0; W.gfSubDel(0); ok("a deleted sub-group takes its date with it", paths().indexOf("gifts/give/x/s_eve") >= 0 && !D().give.x.s_eve);

console.log("\n# a party made as a section becomes a sub-group; marking someone moves them");
start(); { const g = D().groups.dad; delete g.subs; g.secs = { gifts: { name: "Gifts", order: 0 }, eve: { name: "Christmas Eve", emoji: "🌙", order: 1 }, rock: { name: "Rockhill", order: 2 } };
  Object.values(D().people).forEach(p => delete p.sub); const I = D().items; I.a.sec = I.b.sec = "eve"; I.c.sec = "rock"; I.k = { occ: "x", pids: ["k_ava"], sec: "eve", name: "Kid's", ts: 9 }; I.m = { occ: "x", pids: ["p-jo"], sec: "rock", name: "Mug", ts: 9 }; }
T.draw(); ok("before: every person's row lists the sections", (html.match(/class="gf-sc"/g) || []).length >= 6);
W.gfSubs("dad"); ok("the pop-up offers the sections, not 🎁 Gifts", /gfSubFrom\('eve'\)/.test(html) && /gfSubFrom\('rock'\)/.test(html) && !/gfSubFrom\('gifts'\)/.test(html));
ctx.confirm = () => false; W.gfSubFrom("eve"); ok("no = nothing changes", !ups().length && !D().groups.dad.subs); let said = ""; ctx.confirm = m => { said = m; return true; }; W.gfSubFrom("eve");
{ const S = D().groups.dad.subs, id = Object.keys(S)[0], P = D().people, I = D().items; ok("yes: one update; its people go in it", ups().length === 1 && ups()[0].path === "gifts" && S[id].name === "Christmas Eve" && P["p-jo"].sub === id && P["p-al"].sub === id && !P["p-ed"].sub && /Jo \+ Al go in it/.test(said), [ups(), said]);
  ok("their presents go to 🎁 Gifts, the section is gone; a kid's of the same id isn't touched", I.a.sec === "gifts" && I.b.sec === "gifts" && !D().groups.dad.secs.eve && I.k.sec === "eve" && I.m.sec === "rock"); }
W.gfSubFrom("rock"); ok("someone in both stays where they are, and it says so", /Ed goes in it.*Jo stays in Christmas Eve/.test(said) && D().items.m.sec === "gifts", said);
W.gfCancel(); ok("people are split by party, with no sections on their rows", !/class="gf-sc"/.test(html) && /Christmas Eve 2 people · 3 presents.*Jo .*Al .*Rockhill 1 person.*Ed .*Not in a sub-group.*Mo /.test(txt()), txt().slice(-700));
W.gfOpenPerson("p-mo"); const rk = Object.keys(D().groups.dad.subs)[1]; writes.length = 0; W.gfSubSet("p-mo", rk); ok("marked on their own page = one write", J(ups()) === J([{ op: "update", path: "gifts/people/p-mo", val: { sub: rk } }]), ups());
W.gfBack(); ok("…and they and their gifts are under it", /Rockhill 2 people.*Mo /.test(txt()) && !/Not in a sub-group/.test(html)); W.gfSubSet("p-mo", rk); ok("tapped again = in none", !D().people["p-mo"].sub);

console.log("\n# from the event's side, Mom only, dry run");
start(); ok("groups and sub-groups can be picked there", W.giftEvChoices("ev", "").people.some(p => p.pid === "s_eve" && p.name === "Everyone in Christmas Eve") && W.giftEvChoices("ev", "").people.some(p => p.pid === "g_dad"));
W.snGiftLink("ev", "", "x", "s_eve", 1); ok("linked, it shows how many", J(paths()) === '["gifts/give/x/s_eve"]' && W.giftEvPeople("ev", "")[0].name === "Christmas Eve (2)", W.giftEvPeople("ev", ""));
start(); dry = true; W.gfSubs("dad"); W.gfSubName(0, "New"); W.gfAutoIn(); W.gfGive("s_eve"); W.gfGiveEv("ev/"); ok("?dryrun=1 writes nothing", !writes.length);
const SRC = rd("gifts.js"); ok("one GIFTSUBS block", SRC.split("// GIFTSUBS_START").length === 2 && SRC.split("// GIFTSUBS_END").length === 2);

console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

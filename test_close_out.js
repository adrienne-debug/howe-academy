/*
 * Node tests for 🏁 CLOSEOUT — wrap up a holiday and budget the next one (Adrienne's ask 2026-12-27): closeout.js with the real gifts.js,
 * seasons.js and holidaysave.js. A made-up family, a stub database that keeps what is written, nothing live.
 *   run:  node test_close_out.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8"), J = JSON.stringify, C = x => JSON.parse(J(x));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : J(x)) + ")" : "")); } };

const I=(name,pids,sec,status,paid,more)=>Object.assign({occ:"christmas-2026",name,pids,sec,status,ts:1},paid==null?{}:{paid},more||{});
const gifts={occasions:{"christmas-2025":{name:"Christmas 2025",kind:"christmas",date:"2025-12-25",closed:true,secs:{special:{name:"Special",emoji:"⭐",order:0}},ts:1,budget:900},
 "christmas-2026":{name:"Christmas 2026",kind:"christmas",date:"2026-12-25",budget:1000,secs:{special:{name:"Santa surprise",emoji:"⭐",order:0},parents:{name:"From us",emoji:"🎁",order:1},sock:{name:"Sock",emoji:"🧦",order:2}},ts:2},
 "easter-2026":{name:"Easter 2026",kind:"easter",date:"2026-04-05",closed:true,secs:{basket:{name:"Basket",emoji:"🧺",order:0}},ts:1}},
 people:{gma:{name:"Grandma Jo",group:"mom",ts:1},unc:{name:"Uncle Ray",group:"dad",ts:1},teach:{name:"Ms. Lane",group:"teachers",ts:1}},
 plan:{"christmas-2026":{g_kids:{budget:600,secEach:{sock:30}},k_hazel:{budget:200},k_theo:{budget:200},k_june:{budget:200},g_mom:{budget:60},g_teachers:{budget:25}}},
 items:{a1:I("Bike helmet",["k_hazel"],"parents","given",42.5),a2:I("Art set",["k_hazel"],"parents","given",88),a3:I("Train set",["k_theo"],"special","given",131.2),a4:I("Books",["k_theo"],"parents","given",54),a5:I("Doll house",["k_june"],"special","given",160),a6:I("Sock things",["k_hazel","k_theo","k_june"],"sock","given",93.4),
  a7:I("Game",["k_june"],"parents","given",null),b1:I("Photo frame",["gma"],"gifts","wrapped",34),b2:I("Slippers",["gma"],"gifts","given",null,{plan:22}),c1:I("Mug set",["unc"],"gifts","here",18.75),d1:I("Caramels",[],"gifts","here",11.92),e1:I("Kite",["k_theo"],"parents","idea",null,{plan:25}),
  z1:{occ:"christmas-2025",name:"Scooter",pids:["k_hazel"],sec:"special",status:"given",paid:120,ts:1},z2:{occ:"christmas-2025",name:"Scarf",pids:["gma"],sec:"gifts",status:"given",paid:28,ts:1},
  y1:{occ:"easter-2026",name:"Basket",pids:["k_hazel","k_theo","k_june"],sec:"basket",status:"given",paid:61,ts:1}}};
const seasons={list:{xm:{name:"Christmas season 2026",emoji:"🎄",kind:"holiday",start:"2026-12-01",end:"2026-12-31",ts:1}},ideas:{xm:{
 i1:{t:"Look at the lights",emoji:"✨",by:"mom",did:"2026-12-12",ts:1},i2:{t:"Bake king cookies",emoji:"🍪",by:"mom",ev:{ev_1:true},ts:2},i3:{t:"Make candles",emoji:"🕯",by:"mom",ev:{ev_2:true},ts:3,sup:{s1:{name:"Wax",have:true},s2:{name:"Wicks"}}},
 i4:{t:"Movie night",by:"mom",ts:4},i5:{t:"New Year's puzzle",by:"mom",ev:{ev_3:true},ts:5}}},extra:{xm:{sup:{w1:{name:"Wrapping paper",have:true}},todo:{t1:{t:"Order cards",who:"mom",due:"2026-11-20",done:"2026-11-20"}}},
 out1:{out:{partOf:"xm",cost:{c1:{t:"Tickets",est:80,real:75,ts:1}},who:{w1:{name:"Ray",ad:1,paid:20,ts:1}}}}}};
seasons.list.out1={name:"Ice rink",emoji:"⛸",kind:"outing",start:"2026-12-19",ts:3};
const events={ev_1:{title:"Bake king cookies",date:"2026-12-20",who:"family",emoji:"🍪"},ev_2:{title:"Make candles",date:"2026-12-10",who:"family",emoji:"🕯"},ev_3:{title:"New Year's puzzle",date:"2026-12-30",who:"family",emoji:"🎉"}};

function world(edit, day) {
  const S = C({ gifts, seasons, calendar: { events }, holidaySave: null, momday: {}, seasonSecret: {} }); if (edit) edit(S);
  const w = { S, writes: [], today: day || "2026-12-28", dry: false, kids: false, dad: false, mom: true, money: true };
  const at = p => p ? p.split("/").reduce((o, k) => o == null ? null : o[k], S) : S;
  const put = (p, v) => { const a = p.split("/"); let o = S; for (let i = 0; i < a.length - 1; i++) { if (o[a[i]] == null || typeof o[a[i]] !== "object") o[a[i]] = {}; o = o[a[i]]; } if (v == null) delete o[a[a.length - 1]]; else o[a[a.length - 1]] = C(v); };
  const snap = v => ({ val: () => v == null ? null : C(v), child: p => snap(p.split("/").reduce((o, k) => o == null ? null : o[k], v)) });
  const P = { then(f) { f(); return P; } };
  const db = { ref: p => ({ on(e, cb) { if (cb) cb(snap(at(p))); }, off() {}, once(e, cb) { if (cb) cb(snap(at(p))); return P; },
    update(v) { w.writes.push({ p: p || "", v: C(v) }); Object.keys(v).forEach(k => put((p ? p + "/" : "") + k, v[k])); return P; }, set(v) { w.writes.push({ p, v: v == null ? null : C(v) }); put(p, v); return P; }, remove() { w.writes.push({ p, v: null }); put(p, null); return P; }, push(v) { return P; } }) };
  const nodes = {}, el = id => nodes[id] || (nodes[id] = { id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains: () => false, querySelector: () => null, remove() { delete nodes[id]; } });
  const document = { getElementById: id => nodes[id] || null, createElement: () => ({ set id(v) { nodes[v] = this; this._id = v; }, get id() { return this._id; }, innerHTML: "", style: {}, contains: () => false, querySelector: () => null, remove() { delete nodes[this._id]; } }), head: { appendChild() {} }, body: { appendChild() {} }, querySelector: () => null, activeElement: null };
  const LS = {}, c = { console: { log() {}, warn() {}, error: (...a) => { w.err = a.map(x => x && x.stack || String(x)).join(" "); } }, Date, Math, JSON, document, db, _todayStr: () => w.today, _dryRun: () => w.dry, momHere: () => w.mom, momHereReal: () => w.mom, _kioskD: () => w.dad, kidsDevice: () => w.kids, areaOn: a => a !== "budget" || w.money,
    HA_LS: { getItem: k => k in LS ? LS[k] : null, setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => { delete LS[k]; } }, tab: "moms-plan", mpSubView: "gifts", mpGoto() {}, renderAll() {}, renderAllSoon() {}, hbAlertsSoon() {}, giftHomeBase: () => false, mwToast() {}, gwShowToast() {}, giftsLoad() {}, seasonsLoad() {}, hsvReady: () => w.mom && w.money && !w.kids && !w.dad,
    setTimeout: () => 1, clearTimeout() {}, location: { hostname: "localhost" }, confirm: () => true, esc: s => String(s) };
  c.window = c; vm.createContext(c); vm.runInContext("const ROSTER_DEF=[{id:'hazel',name:'Hazel'},{id:'theo',name:'Theo'},{id:'june',name:'June'}]; var calendarData={}; var momdayData={}; var daddayData={};", c);
  vm.runInContext("calendarData=" + J(S.calendar), c); ["gifts.js", "seasons.js", "holidaysave.js", "closeout.js"].forEach(f => vm.runInContext(rd(f), c));
  c._snClose.ready(); c._gfClose.ready(); c.hsvIn();
  w.c = c; w.T = c._coTest; w.html = () => (nodes["co-wrap"] || {}).innerHTML || ""; w.card = a => c.coCard(a); w.E = () => w.T.E();
  w.open = (o, s) => { c.coOpen(o === undefined ? "christmas-2026" : o, s || ""); if (w.E().ask) c.coSame(0, 1); }; w.next = k => { w.open(); c.coStep(2); c.coStep(3); if (k) c.coNext(k); };
  w.val = id => { const m = new RegExp('id="co-r-' + id + '"[^>]*value="([^"]*)"').exec(w.html()); return m ? m[1] : null; };
  return w;
}
const O6 = "christmas-2026", O7 = "christmas-2027", S7 = "christmas-season-2027";

console.log("\n# when it offers itself");
ok("not on the day itself", !/Wrap it up/.test(world(null, "2026-12-25").card({ oid: O6 })));
ok("from the day after, on the holiday and on its plan", /Wrap it up/.test(world(null, "2026-12-26").card({ oid: O6 })) && /Wrap it up/.test(world(null, "2026-12-26").card({ sid: "xm" })));
ok("an outing or a visit never has it", world(null, "2027-02-01").card({ sid: "out1" }) === "");
{ const w = world(), L = () => w.c.giftNowLines().filter(x => x.kind === "close"); ok("one line on Home Base, with no holiday's own name", L().length === 1 && L()[0].text === "🏁 Christmas is over. Wrap it up and budget the next one", L());
  w.today = "2026-12-26"; ok("…from two days after", !L().length); w.today = "2027-01-24"; ok("…for a month", L().length === 1); w.today = "2027-01-25"; ok("…then it stops", !L().length);
  const b = world(s => { s.gifts.occasions[O6].kind = "birthday"; s.gifts.occasions[O6].for = "k_theo"; }); ok("a birthday has the card but no line", !b.c.giftNowLines().some(x => x.kind === "close") && /Wrap it up/.test(b.card({ oid: O6 }))); }
[["a device the kids use", w => { w.kids = true; }], ["Dad's link", w => { w.dad = true; }], ["Mom mode off", w => { w.mom = false; }]].forEach(([n, f]) => { const w = world(); f(w); w.c.coOpen(O6, ""); ok(n + ": no card, and the steps don't open", !w.card({ oid: O6 }) && !w.card({ sid: "xm" }) && !w.html()); });

console.log("\n# the same holiday in both places");
{ const w = world(); w.c.coOpen(O6, ""); ok("asked when the names differ", /Is this the same holiday/.test(w.html()) && /Yes, Christmas 2026 and Christmas season 2026/.test(w.html())); w.c.coSame(0, 1); ok("…one field remembers it", w.S.gifts.occasions[O6].season === "xm" && w.writes.length === 1); w.c.coClose(); w.c.coOpen("", "xm"); ok("…never asked again, from either side", /Presents not marked given/.test(w.html())); }
{ const w = world(); w.c.coOpen(O6, ""); w.c.coSame(0, 0); ok("No: only the presents, and not asked again", w.S.gifts.occasions[O6].season === "-" && !/activit/.test(w.html().split("Anything left")[0])); }
{ const w = world(s => { s.seasons.list.xm.name = "Christmas 2026"; }); w.c.coOpen(O6, ""); ok("the same name and year: no question", !w.E().ask && w.E().sid === "xm"); }
{ const w = world(s => { s.gifts.occasions[O6].kind = "birthday"; s.gifts.occasions[O6].for = "k_theo"; s.gifts.occasions[O6].name = "Theo's birthday 2026"; }); w.c.coOpen(O6, ""); ok("a birthday inside a season is never taken for it", !w.E().ask && !w.E().sid); }

console.log("\n# checking off");
{ const w = world(); w.open(); ok("three presents, four activities, the idea never bought is only mentioned", /Presents not marked given<small>3 to answer/.test(w.html()) && /Activities not checked off<small>4 to answer/.test(w.html()) && /1 idea never got bought/.test(w.html()));
  w.c.coGift("b1", "hold"); ok("save for later: to the Stash, from this holiday", w.S.gifts.items.b1.occ === "_hold" && w.S.gifts.items.b1.heldFrom === O6); w.c.coGift("b1", "hold"); ok("…tapped again: just as it was", J(w.S.gifts.items.b1) === J(gifts.items.b1), w.S.gifts.items.b1);
  w.c.coGift("b1", "given"); w.c.coGift("b1", "returned"); ok("a changed mind", w.S.gifts.items.b1.status === "returned"); w.c.coGivenAll(); ok("All given leaves what she already answered", w.S.gifts.items.b1.status === "returned" && w.S.gifts.items.c1.status === "given" && w.S.gifts.items.d1.status === "given");
  const I = w.S.seasons.ideas.xm; w.c.coAct("i2", "did"); ok("did it: on the day it was planned", I.i2.did === "2026-12-20"); w.c.coAct("i4", "did"); ok("…with no day: today", I.i4.did === "2026-12-28");
  w.c.coAct("i5", "keep"); ok("saved: a day still to come leaves the calendar", I.i5.keep && I.i5.skip && !w.S.calendar.events.ev_3); w.c.coAct("i5", "keep"); ok("…tapped again: back on it", J(w.S.calendar.events.ev_3) === J(events.ev_3) && J(I.i5) === J(seasons.ideas.xm.i5), I.i5);
  w.c.coAct("i3", "keep"); ok("a day that went by stays on the calendar", !!w.S.calendar.events.ev_2 && /They’ll keep/.test(w.html())); w.c.coAct("i2", "gone"); ok("let it go takes the tick off", !I.i2.did && I.i2.gone);
  w.c.coActs("keep"); ok("Save the others: only the ones with no answer", I.i5.keep && I.i2.gone && !I.i2.keep && I.i4.did); }

console.log("\n# 🗑 delete, and ↩ undo");
{ const w = world(), it = C(gifts.items.b1); w.open(); const P = w.S.gifts, D = () => (P.occasions[O6].wrap || {}).del || {};
  w.c.coDel("g", "b1"); ok("a gift with a price: asked once, nothing deleted yet", /Did you still pay for it\?/.test(w.html()) && /Yes, count \$34/.test(w.html()) && !!P.items.b1); w.c.coDel("g", "b1", "keep"); ok("…Don't delete: nothing happened", !!P.items.b1 && !/still pay/.test(w.html()));
  const T0 = w.T.spent(w.c._gfClose.occ(O6), w.c._snClose.season("xm")).all; w.c.coDel("g", "b1"); w.c.coDel("g", "b1", "yes"); const R = w.T.spent(w.c._gfClose.occ(O6), w.c._snClose.season("xm"));
  ok("yes: gone from the list, its price under Extras, the whole total the same", !P.items.b1 && R.extra === 34 && R.all === T0 && /deleted · \$34 counts under Extras/.test(w.html()), [R.extra, R.all, T0]);
  ok("…the heading counts what's left", /2 to answer/.test(w.html())); w.c.coStep(2); w.c.coCost("extra", "10"); ok("…on top of what she types there", w.T.spent(w.c._gfClose.occ(O6), w.c._snClose.season("xm")).extra === 44 && /on top of \$34 for what you deleted/.test(w.html())); w.c.coStep(3); ok("…and in the next budget", w.val("extra") === "60", w.val("extra")); w.c.coStep(1);
  w.c.coBack("b1"); ok("↩ Undo: just as it was", J(P.items.b1) === J(it) && !D().b1 && w.T.spent(w.c._gfClose.occ(O6), w.c._snClose.season("xm")).extra === 10);
  w.c.coDel("g", "c1"); w.c.coDel("g", "c1", "no"); ok("no: its price is dropped", !P.items.c1 && D().c1.paid == null && w.T.spent(w.c._gfClose.occ(O6), w.c._snClose.season("xm")).gifts === 615.02); }
{ const w = world(s => { delete s.gifts.items.b1.paid; }); w.open(); w.c.coDel("g", "b1"); ok("a gift with no price: no question", !w.S.gifts.items.b1 && !/still pay/.test(w.html())); }
{ const w = world(s => { s.seasons.extra.xm.gear = { s1: { who: "hazel", size: "6" } }; }), I = w.S.seasons.ideas.xm, b = J(w.S.seasons), cal = J(w.S.calendar); w.open(); w.c.coDel("a", "i3");
  ok("an activity: gone from the plan, the calendar and the gear list, with ↩ in its place", !I.i3 && !w.S.calendar.events.ev_2 && !(w.S.seasons.extra.xm.gear || {}).s1 && /Make candles<\/s><small>deleted/.test(w.html())); ok("…nothing of it is left where the kids' page reads", !/candles/.test(J(w.S.seasons)));
  w.c.coBack("i3"); const same = (x, y) => J(Object.keys(x).sort().map(k => [k, x[k]])) === J(Object.keys(y).sort().map(k => [k, y[k]])); ok("…↩ brings back all of it", same(I, JSON.parse(b).ideas.xm) && same(w.S.calendar.events, JSON.parse(cal).events) && w.S.seasons.extra.xm.gear.s1.size === "6");
  w.c.coDel("a", "i3"); w.c.coStep(2); w.c.coStep(3); w.c.coDone(); ok("a deleted one doesn't come along next year", !Object.values(w.S.seasons.ideas[S7]).some(x => x.t === "Make candles")); w.c.coUndo(); w.c.coStep(1); ok("after ↩ Undo of the closing it can still be put back", /Make candles<\/s><small>deleted/.test(w.html()));
  w.c.coDone(); w.c.coClose(); w.c.coReopen(O6, "xm"); w.open(); ok("…and after a reopen, another day", /Make candles<\/s><small>deleted/.test(w.html())); w.c.coBack("i3"); ok("…and is", I.i3.t === "Make candles" && !!w.S.calendar.events.ev_2 && /coAct\('i3','did'\)/.test(w.html())); w.c.coAct("i3", "keep"); ok("…with its buttons working", I.i3.keep); }
{ const w = world(s => { s.gifts = {}; s.seasons = { list: { su: { name: "Summer 2026", emoji: "☀️", kind: "summer", start: "2026-06-01", end: "2026-08-31", ts: 1 } }, ideas: { su: { a: { t: "Beach", by: "mom", ts: 1 } } } }; s.seasonSecret = { su: { z: { t: "Water park", hide: "none", by: "mom", on: { o: { d: "2026-07-04" } }, ts: 2 } } }; }), was = J(w.S.seasonSecret.su.z); w.open("", "su"); w.c.coDel("a", "z"); ok("a surprise: its words never leave the surprises", !w.S.seasonSecret.su.z && !/Water park/.test(J(w.S.seasons)) && /Water park<\/s><small>deleted/.test(w.html())); w.c.coBack("z"); ok("…and it comes back as one", J(w.S.seasonSecret.su.z) === was); }
{ const w = world(); w.dry = true; w.open(); w.c.coDel("a", "i4"); ok("?dryrun=1 deletes nothing", !w.writes.length && !!w.S.seasons.ideas.xm.i4); }

console.log("\n# what you did, and 🔁 do again");
{ const w = world(s => { s.seasons.ideas.xm.i6 = { t: "Cookie swap", by: "mom", note: "Brooke's house", did: "2026-12-05", ts: 6 }; s.seasons.ideas.xm.i7 = { t: "Long parade", by: "mom", did: "2026-12-06", ts: 7 }; }), I = w.S.seasons.ideas.xm; w.open();
  const h = w.html(), list = h.slice(h.indexOf("What you did")); ok("each one they did is listed, after what's still open, all on", h.indexOf("What you did") > h.indexOf("New Year") && ["Look at the lights", "Cookie swap", "Long parade"].every(t => list.includes(t)) && (list.match(/🔁 Do again/g) || []).length === 3);
  w.c.coAgain("i7"); ok("one tap: not again, nothing else on it changes", I.i7.once === true && I.i7.did === "2026-12-06" && /2 of 3 to do again/.test(w.html())); w.c.coAgain("i7"); ok("…tapped again: back on", !I.i7.once); w.c.coAgain("i7");
  w.c.coAct("i4", "did"); ok("one just ticked asks the same in its own row, and isn't listed twice", (w.html().match(/Movie night/g) || []).length === 2 && /Next year\?/.test(w.html()), (w.html().match(/Movie night/g) || []).length); w.c.coAct("i2", "keep"); w.c.coAct("i3", "gone"); w.c.coStep(2); w.c.coStep(3);
  ok("step 3 names them, saved and do again", /Saved:<\/b> 🍪 Bake king cookies, New Year/.test(w.html()) && /Do again:<\/b> ✨ Look at the lights, Movie night, Cookie swap/.test(w.html()) && !/Long parade/.test(w.html()) && /5 activities start there as ideas with no day yet/.test(w.html()), w.html().slice(w.html().indexOf("In the plan for"), w.html().indexOf("In the plan for") + 700));
  w.c.coPickDid(); ok("…and can still be changed there", /Long parade/.test(w.html())); w.c.coDone(); const N = Object.values(w.S.seasons.ideas[S7]); ok("next year: those by name, no day, not the one she wouldn't repeat", N.map(x => x.t).sort().join() === "Bake king cookies,Cookie swap,Look at the lights,Movie night,New Year's puzzle" && !N.some(x => x.ev || x.did || x.once), N);
  ok("…with the day they did it this year", N.find(x => x.t === "Cookie swap").note === "Brooke's house\nLast done Dec 5, 2026." && !N.find(x => x.t === "Bake king cookies").note, N.find(x => x.t === "Cookie swap").note); }

console.log("\n# what it cost");
{ const w = world(); w.open(); const T = w.c._gfTest.occTot(O6).paid; w.c.coStep(2); const R = w.T.spent(w.c._gfClose.occ(O6), w.c._snClose.season("xm"));
  ok("presents = the total Gifts shows", R.gifts === T && T === 633.77, [R.gifts, T]); ok("groups and the present for no one add up to it", Math.abs(R.groups.reduce((a, g) => a + g.spent, 0) + R.nobody - T) < 0.001 && R.nobody === 11.92);
  ok("an outing in the plan: what it really cost, less what was paid back", R.outs === 55); w.c.coCost("act", "85"); w.c.coCost("extra", "37.98"); ok("her activities and extras are added", w.T.spent(w.c._gfClose.occ(O6), w.c._snClose.season("xm")).all === 633.77 + 55 + 85 + 37.98 && /\$811\.75/.test(w.html()));
  w.c.coCost("act", "lots"); ok("words aren't an amount, and nothing is lost", /number/.test(w.html()) && w.S.gifts.occasions[O6].wrap.act === 85);
  ok("presents with no price are asked for", /Presents with no price/.test(w.html())); w.c.coPaid("a7", "20"); ok("…a price typed is saved on the present", w.S.gifts.items.a7.paid === 20 && w.S.gifts.items.a7.status === "given"); w.c.coPaid("a7", ""); ok("…and can be cleared", w.S.gifts.items.a7.paid == null);
  w.c.coNote("again", "The rink"); w.c.coClose(); ok("notes are kept when she stops halfway", w.S.gifts.occasions[O6].wrap.again === "The rink" && !w.S.gifts.occasions[O6].closed); }

console.log("\n# the first budget");
{ const w = world(); w.open(); w.c.coStep(2); w.c.coPaid("a7", "20"); w.c.coCost("act", "85"); w.c.coStep(3);
  ok("each group: what was spent, up to the next $5", w.val("kids") === "590" && w.val("dad") === "20", [w.val("kids"), w.val("dad")]); ok("a present with no price counts at its planned price, and says so", w.val("mom") === "60" && /\+ \$22 planned, no price typed/.test(w.html()));
  ok("nothing spent: left empty, last budget shown", w.val("teachers") === "" && /spent \$0 of \$25/.test(w.html())); ok("activities with the outing, and extras", w.val("act") === "140" && w.val("extra") === "15");
  ok("by Cyber Monday, over the months left", /value="2027-11-29"/.test(w.html()) && /\$825<\/b>/.test(w.html()) && /\$75 a month/.test(w.html()) && /11 months, January to November/.test(w.html()));
  w.c.coR("kids", "500"); ok("she changes one: the total follows", w.T.total() === 735); w.c.coR("kids", "abc"); w.c.coDone(); ok("a word in a box: nothing closes", /should be a number/.test(w.html()) && !w.S.gifts.occasions[O6].closed); }
ok("Christmas: the Monday after Thanksgiving, any year", w0("christmas", "2027-12-25") === "2027-11-29" && w0("christmas", "2028-12-25") === "2028-11-27"); function w0(k, d) { return world().T.saveBy(k, d); }
ok("anything else: two weeks before, or its day when that's too soon", w0("easter", "2027-03-28") === "2027-03-14" && w0("other", "2027-01-05") === "2027-01-05");
{ const T = world().T; ok("Easter and Thanksgiving move to their own day", T.nextYear("easter", "Easter 2026", "2026-04-05") === "2027-03-28" && T.easter(2028) === "2028-04-16" && T.nextYear("other", "Thanksgiving 2026", "2026-11-26") === "2027-11-25" && T.nextYear("other", "Leap", "2028-02-29") === "2029-02-28"); }

console.log("\n# closing");
{ const w = world(); w.open(); w.c.coAct("i2", "keep"); w.c.coSup("i2", "soon"); w.c.coAct("i3", "keep"); w.c.coAct("i4", "gone"); w.c.coLeft("w1", "have", "Wrapping paper"); w.c.coStep(2); w.c.coStep(3); const items = J(w.S.gifts.items), before = J(w.S), n = w.writes.length; w.c.coDone();
  const G = w.S.gifts, N = G.occasions[O7], P = G.plan[O7], I = Object.values(w.S.seasons.ideas[S7]), E = w.S.seasons.extra[S7], u = Object.values(w.S.momday["2026-12-28"].todos);
  ok("both closed, in one tap", G.occasions[O6].closed && w.S.seasons.list.xm.closed); ok("not one present or price changed", J(G.items) === items);
  ok("next year's holiday: a year on, her own section names, the budget", N.date === "2027-12-25" && N.secs.special.name === "Santa surprise" && N.secs.sock.name === "Sock" && N.budget === 665 && N.act === 55 && N.from === O6 && N.season === S7, N);
  ok("the budget for presents = its groups + extras", N.budget === P.g_kids.budget + P.g_mom.budget + P.g_dad.budget + 15); ok("each child's own budget follows the group's, evenly", P.k_hazel.budget === 190 && P.k_theo.budget === 190 && P.k_june.budget === 190 && P.g_kids.secEach.sock === 30, P);
  ok("saved, unanswered and done activities come; let go doesn't", I.map(x => x.t).sort().join() === "Bake king cookies,Look at the lights,Make candles,New Year's puzzle", I); ok("…with no day, no tick, no 🌙", !I.some(x => x.did || x.skip || x.keep || x.ev || x.supOk));
  const can = I.find(x => x.t === "Make candles"), ck = I.find(x => x.t === "Bake king cookies"), sup = Object.values(can.sup); ok("supplies in the house are on hand; the rest are to buy", sup.find(x => x.name === "Wax").have === true && !sup.find(x => x.name === "Wicks").have && !ck.sup); ok("left over paper is on hand", Object.values(E.sup).find(x => x.name === "Wrapping paper").have === true);
  ok("food to use up is on her list today", u.length === 1 && u[0].text === "Use up: supplies for Bake king cookies"); ok("the monthly question starts, for this holiday", w.S.holidaySave.goal === 720 && w.S.holidaySave.by === "2027-11-29" && w.S.holidaySave.occ === O7 && w.S.holidaySave.name === "Christmas");
  ok("three saves: the plan, the holiday, the goal", w.writes.length - n === 3, w.writes.slice(n).map(x => x.p)); ok("told what happened", /Christmas 2026 is closed/.test(w.html()) && /budget of \$720 and 4 activities/.test(w.html()), w.html().slice(-900));
  w.c.coUndo(); const bare = o => { if (!o || typeof o !== "object") return o; const r = {}; Object.keys(o).forEach(k => { const v = bare(o[k]); if (v != null && !(typeof v === "object" && !Object.keys(v).length)) r[k] = v; }); return r; }, same = k => J(bare(w.S[k])) === J(bare(JSON.parse(before)[k]));   // an empty node is no node
  ok("↩ Undo: everything as it was before the button", same("gifts") && same("seasons") && same("calendar") && !w.S.holidaySave && !Object.keys((w.S.momday["2026-12-28"] || {}).todos || {}).length);
  w.c.coDone(); w.c.coClose(); ok("the closed holiday says so, with Reopen", /is closed/.test(w.card({ oid: O6 })) && /coReopen/.test(w.card({ oid: O6 })) && /Open Christmas 2027/.test(w.card({ oid: O6 }))); ok("next year's shows last time", /came to <b>\$688\.77<\/b>/.test(w.card({ oid: O7 })) && /You already have:<\/b> Wrapping paper/.test(w.card({ oid: O7 })), w.card({ oid: O7 }));
  w.c.coReopen(O6, "xm"); ok("Reopen: open again, next year's stays", !w.S.gifts.occasions[O6].closed && !w.S.seasons.list.xm.closed && !!w.S.gifts.occasions[O7]);
  const k = Object.keys(w.S.seasons.ideas[S7]).length, oc = Object.keys(w.S.gifts.occasions).length; w.next(); ok("closing again: its own amounts, extras too", w.val("kids") === "570" && w.val("extra") === "15" && /already has a budget/.test(w.html())); w.c.coR("dad", "30"); w.c.coDone(); ok("…changes that budget, and adds nothing twice", Object.keys(w.S.seasons.ideas[S7]).length === k && Object.keys(w.S.gifts.occasions).length === oc && w.S.gifts.plan[O7].g_dad.budget === 30 && w.S.gifts.occasions[O7].budget === 675 && w.S.gifts.plan[O7].k_hazel.budget === 190); }
{ const w = world(); w.next(); w.c.coDone(); ok("nothing ticked at all: it closes, and every open activity is saved for next year", w.S.gifts.occasions[O6].closed && Object.keys(w.S.seasons.ideas[S7]).length === 5 && w.S.gifts.items.b1.status === "wrapped"); }
{ const w = world(); w.next("none"); w.c.coDone(); ok("Nothing yet: closed, nothing started, no goal", w.S.gifts.occasions[O6].closed && !w.S.gifts.occasions[O7] && !w.S.holidaySave); w.c.coClose(); ok("…it can be budgeted later", /coPlan/.test(w.card({ oid: O6 }))); w.c.coPlan(O6, "xm"); w.c.coDone(); ok("…and is", w.S.gifts.occasions[O7].budget === 665 && Object.keys(w.S.seasons.ideas[S7]).length === 5 && w.S.gifts.occasions[O6].closed); }
{ const w = world(); w.dry = true; w.next(); const n = w.writes.length; w.c.coDone(); ok("?dryrun=1 writes nothing", !w.writes.length && n === 0); }

console.log("\n# a different holiday next, and other kinds");
{ const w = world(); w.next("new"); ok("Easter next: worked out from last Easter, not from Christmas", w.val("kids") === "65" && w.val("mom") === null && /value="2027-03-28"/.test(w.html()) && /what you spent on Easter 2026/.test(w.html())); w.c.coDone(); const G = w.S.gifts;
  ok("…Christmas closes, Easter starts with its own sections", G.occasions[O6].closed && G.occasions["easter-2027"].secs.basket && G.occasions["easter-2027"].budget === 65 && !G.occasions[O7] && !w.S.seasons.list[S7]); ok("…and the question is about Easter", w.c.hsvQ() === null && w.S.holidaySave.name === "Easter"); w.today = "2027-01-02"; ok("…in January", w.c.hsvQ().label === "🐣 Set aside $22 for Easter this month?", w.c.hsvQ()); }
{ const w = world(); w.next("new"); w.c.coKind("other"); ok("one never done before starts empty: nothing is made up", w.val("kids") === "" && /no earlier one to go by/.test(w.html())); w.c.coDone(); ok("…needs a name", /Type what it is/.test(w.html())); w.c.coF("name", "Valentine's Day"); w.c.coDone(); ok("…and a date", /Pick the date/.test(w.html())); w.c.coF("date", "2027-02-14"); w.c.coR("kids", "45"); w.c.coDone(); ok("…then it starts", Object.values(w.S.gifts.occasions).some(o => o.name === "Valentine's Day 2027" && o.budget === 45)); }
{ const w = world(s => { s.gifts.occasions.e7 = { name: "Easter 2027", kind: "easter", date: "2027-03-28", secs: {}, ts: 3 }; }); w.next("o:e7"); ok("one already started: drafted into it", w.val("kids") === "65"); w.c.coDone(); ok("…not started twice", w.S.gifts.occasions.e7.budget === 65 && Object.values(w.S.gifts.occasions).filter(o => o.kind === "easter").length === 2 && w.S.gifts.plan.e7.g_kids.budget === 65); }
{ const w = world(s => { s.holidaySave = { goal: 500, had: 50, by: "2027-06-01", name: "Summer", occ: "x" }; }); w.next(); ok("a goal already running for something else is left alone, and it says so", /on Summer right now/.test(w.html())); w.c.coDone(); ok("…untouched", w.S.holidaySave.goal === 500); }
{ const w = world(s => { s.holidaySave = { goal: 900, had: 50, by: "2027-11-29" }; }); w.next(); ok("her own Christmas goal: changed only if she ticks it", /from \$900 to \$720/.test(w.html())); w.c.coTog("raise"); w.c.coDone(); ok("…what's saved so far stays", w.S.holidaySave.goal === 720 && w.S.holidaySave.had === 50); w.c.coUndo(); ok("…and Undo puts it back", w.S.holidaySave.goal === 900); }
{ const w = world(s => { s.gifts = {}; s.seasons = { list: { su: { name: "Summer 2026 bucket list", emoji: "☀️", kind: "summer", start: "2026-06-01", end: "2026-08-31", ts: 1 } }, ideas: { su: { a: { t: "Beach", by: "mom", did: "2026-07-01", ts: 1 }, b: { t: "Camp out", by: "mom", ts: 2 } } } }; });
  w.money = false; w.open("", "su"); w.c.coStep(2); w.c.coCost("act", "212"); w.c.coStep(3); ok("a season with no presents, Budget switched off: activities only", w.val("act") === "215" && w.val("kids") === null && !/bit by bit/.test(w.html())); w.c.coDone(); const n = "summer-2027-bucket-list"; ok("…next summer starts with both ideas and that budget", w.S.seasons.list.su.closed && w.S.seasons.list[n].start === "2027-06-01" && w.S.seasons.list[n].end === "2027-08-31" && Object.keys(w.S.seasons.ideas[n]).length === 2 && w.S.seasons.extra[n].bud === 215 && !Object.keys(w.S.gifts).length, w.S.seasons); }
{ const w = world(); w.c.coPast(O6, "xm"); ok("Past years: side by side, computed from the presents", /Christmas 2025/.test(w.html()) && /\$148/.test(w.html()) && /\$633\.77|\$688\.77/.test(w.html())); }

console.log("\n# the bugs fixed along the way");
{ const w = world(); w.c.gfStartOcc("christmas"); const o = w.S.gifts.occasions[O7]; ok("a new Christmas keeps the section names she changed", o && o.secs.special.name === "Santa surprise" && o.secs.sock && !o.secs.eve, o); const v = world(s => { s.gifts.occasions = {}; }); v.c.gfStartOcc("christmas"); ok("…the usual ones when there was none", v.S.gifts.occasions[O7].secs.special.name === "Special"); }
{ const w = world(), d = w.c._snTest.kindDefaults("holiday"); ok("a new Christmas list on Dec 28 is next year's, with its dates", d.name === "Christmas 2027" && d.start === "2027-12-01" && d.end === "2027-12-31", d); w.today = "2026-11-02"; ok("…in November it's this year's", w.c._snTest.kindDefaults("holiday").name === "Christmas 2026"); }
{ const w = world(s => { s.seasons.ideas.xm.i4.skip = true; s.seasons.ideas.xm.i4.gone = true; }), P = w.c._snCopyTest.cpPlan("xm", { name: "X", start: "2027-12-01", ideas: true, sup: true, todo: true }); ok("🔁 Copy to next year leaves out what she let go", P.n.ideas === 4); }

console.log("\n" + pass + " passed, " + fail + " failed"); if (fail) process.exit(1);

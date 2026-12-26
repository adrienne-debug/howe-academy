/*
 * Node tests for 👕 SNGEAR — gear for each child on a Seasons & Events supply (approved by Mom, the app's owner, 2026-12-26).
 *   · every field optional; a supply with none of them is drawn exactly as before and writes exactly what it wrote before
 *   · who, size, price and month are kept in seasons/extra/<sid>/gear — never on the line, which a kid's device can read
 *   · last year's: still fits (nothing to buy) · too small · hand down (the next child's says "try it on first"), and all of it undone
 *   · ONE try-on list, from the 1st of the month before the first buy-by, gone once answered or "Done trying on"
 *   · due things in 🔴 NOW with one tap to the Shopping List, and in the Mom's Day red number (index.html HBALERT) before seasons.js loads
 *   · never a size or a price in NOW, the red number's list or the Shopping List; a 🤫 surprise is only counted
 *   · 🔁 Copy to next year keeps who, size, price, month — not last year's answers — and last year's plan goes quiet
 *   A pretend family (Ava, Ben, Cal). Nothing here reaches a database.
 *   run:  node test_season_gear.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "seasons.js"), "utf8"), HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const KID = fs.readFileSync(path.join(__dirname, "seasonkid.js"), "utf8");

function world() {
  const el = id => ({ id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} });
  const nodes = {}, root = el("root");
  const o = { writes: [], today: "2027-01-10", dry: false, mom: true, kioskD: false, LS: {}, toasts: [], gotos: [], gr: [], dup: {}, root, bad: [] };
  const document = { getElementById(id) { return nodes[id] || (nodes[id] = el(id)); }, createElement: el, head: { appendChild() {} } };
  const db = { ref() { return { on() {}, once() {}, update(v) {
    const K = Object.keys(v); K.forEach(a => K.forEach(b => { if (a !== b && b.indexOf(a + "/") === 0) o.bad.push([a, b]); }));   // the real database refuses a path and its own child in one update
    o.writes.push(JSON.parse(JSON.stringify(v))); } }; } };
  const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, skJobsN: () => 0, _todayStr: () => o.today, _dryRun: () => o.dry, momHere: () => o.mom, _kioskD: () => o.kioskD,
    gwShowToast: m => o.toasts.push(m), HA_LS: { getItem: k => (k in o.LS ? o.LS[k] : null), setItem: (k, v) => { o.LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "seasons", momSchedView: false, renderMomsPlan() {}, mpGoto: v => { o.gotos.push(v); }, setTimeout: () => 1,
    grData: { items: {} }, momdayData: {}, grFindDup: n => o.dup[n] || null, grHaveIt: () => "",
    grCreate(p, src) { const id = "g" + (o.gr.length + 1); o.gr.push(JSON.parse(JSON.stringify({ p, src }))); ctx.grData.items[id] = { name: p.name, src: [src] }; return id; } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'},{id:'cal',name:'Cal',color:'#b45309'}]; var calendarData={events:{}}; var daddayData={};", ctx);
  vm.runInContext(SRC, ctx);
  o.ctx = o.W = ctx; o.T = ctx._snTest; o.G = ctx._snGearTest;
  o.set = (d, s) => { const c = x => JSON.parse(JSON.stringify(x || {})); o.T.setData(c(d), c(s)); o.T.reset(); o.T.setRoot(root, ""); ctx.grData.items = {}; o.gr = []; o.LS = {}; o.writes.length = 0; o.dup = {}; ctx.mpSubView = "seasons"; o.W.snPick("play"); o.W.snViewSet("sup"); };
  o.now = () => { ctx.mpSubView = "plan"; const r = o.W.seasonNowLines(); ctx.mpSubView = "seasons"; return r; };
  o.html = () => root.innerHTML; o.last = () => o.writes[o.writes.length - 1] || {};
  o.gear = id => (((o.T.data().extra || {}).play || {}).gear || {})[id] || {};
  o.st = id => o.T.supState(o.T.lines("play", "sup").find(L => L.id === id));
  o.cache = () => JSON.parse(o.LS.ha_sn_due || "[]");
  return o;
}
// A plan that runs Nov 2027 – Jan 2028. a1/b1 = the same thing for two children; p1 = a plain supply, saved before this.
const DATA = () => ({ list: { play: { name: "School play", emoji: "🎭", kind: "season", start: "2027-11-05", end: "2028-01-09", ts: 1, kids: true } },
  ideas: { play: { i1: { t: "Cast party", by: "mom", ts: 2, sup: { s1: { name: "Cups", qty: 8 } } } } },
  extra: { play: { sup: { p1: { name: "Safety pins", qty: 2 }, a1: { name: "Warm base layers" }, b1: { name: "warm base  layers" }, c1: { name: "Black shoes" }, w1: { name: "Water bottle" } },
    gear: { a1: { who: "ava", size: "12", price: 24.5, by: "2027-09" }, b1: { who: "ben", size: "10", by: "2027-09" }, c1: { who: "cal", size: "3", by: "2027-10" }, w1: { who: "ava", by: "2027-06" } } } } });
const o = world(), W = o.W, G = o.G;

console.log("\n# a supply without gear is just as it was");
{
  const d = DATA(); delete d.extra.play.gear; d.extra.play.sup = { p1: d.extra.play.sup.p1 }; o.set(d);
  const a = "'play','','p1'";
  ok("its row is the same HTML, letter for letter", o.html().indexOf('<div class="sn-ln"><button class="sn-tick" onclick="snSupHave(' + a + ')">☐</button><button class="sn-lt" onclick="snLine(\'sup\',\'\',\'p1\')">Safety pins <b>× 2</b><small></small></button><button class="sn-tool" onclick="snSupList(' + a + ')">🛒 To the list</button></div>') > 0);
  ok("no try-on button, nothing in NOW, nothing kept for the red number", !/Try-on/.test(o.html()) && o.now().n === 0 && o.cache().length === 0);
  W.snSupHave("play", "", "p1"); ok("☐ writes the one field", JSON.stringify(o.last()) === '{"seasons/extra/play/sup/p1/have":true}', o.last());
  W.snSupHave("play", "", "p1"); ok("☑ un-ticks it", JSON.stringify(o.last()) === '{"seasons/extra/play/sup/p1/have":null}');
  W.snLine("sup", "", ""); ok("the add pop-up keeps its one box, with one button for more", /snGearMore\(\)/.test(o.html()) && !/Buy it by/.test(o.html()));
  W.snSet("name", "tape, 3 ribbons"); W.snSave();
  ok("two names → two plain lines, no gear written", Object.keys(o.last()).length === 2 && Object.keys(o.last()).every(p => /^seasons\/extra\/play\/sup\/[^/]+$/.test(p)), o.last());
  o.writes.length = 0; W.snLine("sup", "", "p1"); W.snSave(); ok("open and Save with nothing changed writes nothing", o.writes.length === 0);
}

console.log("\n# who, size, price, month — each optional, never on the line itself");
{
  o.set(DATA()); W.snLine("sup", "", "p1"); W.snGearBy(9); W.snSave();
  ok("only a month → one field", JSON.stringify(o.last()) === '{"seasons/extra/play/gear/p1/by":"2027-09"}', o.last());
  W.snLine("sup", "", "p1"); W.snGearWho("ben"); W.snSet("gSize", " 10 "); W.snSet("gPrice", "$1,020.5"); W.snSave();
  ok("who, size and price", JSON.stringify(o.gear("p1")) === JSON.stringify({ by: "2027-09", who: "ben", size: "10", price: 1020.5 }), o.gear("p1"));
  W.snLine("sup", "", "p1"); W.snGearBy(9); W.snGearWho("ben"); W.snSet("gSize", ""); W.snSet("gPrice", ""); W.snSave();
  ok("each one comes off again", Object.keys(o.gear("p1")).length === 0, o.gear("p1"));
  o.writes.length = 0; W.snLine("sup", "", "p1"); W.snSet("gPrice", "lots"); W.snSave();
  ok("a price that isn't an amount: says so, saves nothing", o.writes.length === 0 && /is an amount/.test(o.html())); W.snCancel();
  W.snLine("sup", "", ""); W.snGearMore(); W.snSet("name", "hat, 2 gloves"); W.snGearWho("cal"); W.snGearBy(10); W.snSave();
  const K = Object.keys(o.last()); ok("on a new entry it goes on every line added", K.filter(p => /\/gear\/[^/]+\/who$/.test(p)).length === 2 && K.filter(p => /\/sup\//.test(p)).length === 2, K);
  W.snOpenIdea("i1"); W.snLine("sup", "i1", "s1"); W.snSet("gSize", "S"); W.snSet("gPrice", "5"); W.snGearWho("ava"); W.snSave();
  ok("on an idea the kids can open, size and price are NOT in the idea's record", !/size|price|gear/.test(JSON.stringify(o.T.data().ideas)) && o.gear("s1").size === "S");
  ok("…and the kids' page never reads seasons/extra", !/seasons\/extra/.test(KID.replace(/^\s*\/\/.*$/gm, "")));
}

console.log("\n# a month → which year");
{
  o.today = "2026-12-26"; const P = G.gmPick;
  ok("before the plan starts → the last one before it", P(9, "2027-11-05", "2028-01-09") === "2027-09");
  ok("inside the plan → that one", P(12, "2027-11-05", "2028-01-09") === "2027-12" && P(1, "2027-11-05", "2028-01-09") === "2028-01");
  ok("no dates → the next one to come, this month counts", P(12, "", "") === "2026-12" && P(3, "", "") === "2027-03");
  ok("a plan that is over → next time, never a month gone by", P(9, "2026-11-13", "2026-12-23") === "2027-09");
  ok("…and never today's red flag for a new pick", [1,2,3,4,5,6,7,8,9,10,11,12].every(m => P(m, "2026-03-01", "2026-04-01") >= "2026-12"));
  o.today = "2027-01-10";
}

console.log("\n# last year's: still fits · too small");
{
  o.set(DATA()); const need0 = /Supplies<small>(\d+) to get/.exec(o.html())[1];
  W.snGearView(); ok("the try-on list has everything worn (a size), by child; not the bottle or the pins", /Ava[\s\S]*Warm base layers[\s\S]*Ben[\s\S]*warm base  layers[\s\S]*Cal[\s\S]*Black shoes/.test(o.html()) && !/Water bottle|Safety pins/.test(o.html()));
  W.snGearLast("play", "", "a1", "fits"); ok("✓ Still fits = one tap, one field, nothing to buy", JSON.stringify(o.last()) === '{"seasons/extra/play/gear/a1/last":"fits"}' && o.st("a1") === "have");
  ok("the count to get goes down by one", /Supplies<small>(\d+) to get/.exec(o.html())[1] === String(need0 - 1));
  W.snSupHave("play", "", "a1"); ok("un-ticking its box takes the answer back", o.st("a1") === "need" && !o.gear("a1").last);
  W.snSupHave("play", "", "a1"); W.snGearLast("play", "", "a1", "small"); ok("Too small → back to buy, even if it was ticked", o.st("a1") === "need" && o.gear("a1").last === "small");
  ok("…and asks for the size to buy", /Size to buy/.test(o.html())); G.gmSizeSave("play", "", "a1", "14"); ok("typing it saves the new size", o.gear("a1").size === "14");
  W.snGearLast("play", "", "a1", "small"); ok("a second tap clears the answer", !o.gear("a1").last);
}

console.log("\n# hand down");
{
  o.set(DATA()); W.snGearView(); W.snGearHand("play", "", "a1"); ok("tap 1 shows the other children, writes nothing", o.writes.length === 0 && /snGearTo\('play','','a1','ben'\)/.test(o.html()) && !/snGearTo\('play','','a1','ava'\)/.test(o.html()));
  W.snGearTo("play", "", "a1", "ben"); const h = o.gear("b1").hd;
  ok("tap 2: the next child's own line of the same name says try it on first", h && h.from === "ava" && h.size === "12" && !h.made && /try Ava’s on first/.test(o.html()), h);
  ok("no extra line; the first child still needs the next size", Object.keys(o.T.data().extra.play.sup).length === 5 && o.st("a1") === "need");
  W.snGearTo("play", "", "a1", "ben"); ok("a double tap does it once", Object.keys(o.T.data().extra.play.sup).length === 5);
  o.gr = []; W.snSupAll("play", ""); ok("Send all leaves it to be tried on", !o.gr.some(x => x.p.name === "warm base  layers") && o.gr.length === 4, o.gr.map(x => x.p.name));
  W.snGearFit("play", "", "b1", "yes"); ok("It fits → nothing to buy", o.st("b1") === "have"); W.snGearFit("play", "", "b1", "no"); ok("Doesn't fit → buy it", o.st("b1") === "need");
  o.set(DATA()); W.snGearTo("play", "", "a1", "ben"); W.snGearHand("play", "", "a1"); ok("taking it back clears both", !o.gear("a1").last && !o.gear("a1").to && !o.gear("b1").hd);
  W.snGearTo("play", "", "a1", "cal"); const nid = Object.keys(o.T.data().extra.play.sup).find(k => !DATA().extra.play.sup[k]);
  ok("no line of that name → one is made for the child, with the month", nid && o.gear(nid).who === "cal" && o.gear(nid).hd.made && o.gear(nid).by === "2027-09" && o.st(nid) === "need");
  W.snGearHand("play", "", "a1"); ok("…and goes again when it's taken back", !o.T.data().extra.play.sup[nid] && !o.T.data().extra.play.gear[nid]);
  W.snGearTo("play", "", "a1", "ben"); W.snLine("sup", "", "a1"); W.snGearWho("cal"); W.snSave(); ok("changing who it's for drops an answer that was about someone else", !o.gear("a1").last && !o.gear("b1").hd && o.gear("a1").who === "cal");
  o.set(DATA()); W.snGearTo("play", "", "a1", "ben"); W.snLine("sup", "", "a1"); W.snLineDel(); W.snLineDel(); ok("a deleted line takes its gear with it", !o.T.data().extra.play.sup.a1 && !o.T.data().extra.play.gear.a1);
}

console.log("\n# the try-on list comes up once, a month before the first buy-by");
{
  o.set(DATA()); o.today = "2027-07-31"; ok("July 31 → not yet (first buy-by of what's worn is September)", !/Try-on/.test(o.now().html));
  o.today = "2027-08-01"; const N = o.now(); ok("August 1 → one line, one tap to the list", /Try-on time/.test(N.html) && /3 things to try on/.test(N.html) && /snNowOpen\('play','try'\)/.test(N.html));
  W.snNowOpen("play", "try"); ok("the tap opens it", o.T.view() === "try" && o.gotos.pop() === "seasons");
  ["a1", "b1", "c1"].forEach(id => W.snGearLast("play", "", id, "fits")); ok("all answered → gone", !/Try-on/.test(o.now().html));
  o.set(DATA()); W.snGearTried(); ok("Done trying on → gone for this plan", !/Try-on/.test(o.now().html) && o.T.data().extra.play.gearTried === "2027-08-01");
}

console.log("\n# 🔴 NOW and the Shopping List");
{
  o.set(DATA()); o.today = "2027-05-31"; ok("before its month: nothing", o.now().n === 0);
  o.today = "2027-06-01"; let N = o.now(); ok("the 1st of its month: the bottle shows, counted once", N.n === 1 && /Water bottle · Ava/.test(N.html) && /buy by the end of June/.test(N.html), N);
  o.today = "2027-07-01"; ok("the month is over → overdue", /overdue · June/.test(o.now().html));
  o.ctx.mpSubView = "plan"; W.snSupList("play", "", "w1"); ok("ONE tap → the Shopping List, through the Kitchen's own door", o.gr.length === 1 && o.gr[0].p.name === "Water bottle" && o.now().n === 0);
  delete o.ctx.grData.items.g1; ok("off the list → asks if she got it", /got it\?/.test(o.now().html)); o.ctx.mpSubView = "plan"; W.snSupHave("play", "", "w1"); ok("✓ Have it clears it", o.now().n === 0);
  o.today = "2027-09-02"; N = o.now(); ok("never a size or a price in NOW", /Warm base layers/.test(N.html) && !/size |\$|24\.5|\b12\b/.test(N.html.replace(/style="[^"]*"/g, "")), N.html);
  o.dup["Warm base layers"] = { kind: "item", id: "gX" }; o.ctx.grData.items.gX = { name: "Warm base layers" }; o.ctx.mpSubView = "plan"; W.snSupList("play", "", "a1");
  ok("already on the list → it asks right there, sends nothing", /already on the Shopping List/.test(o.now().html) && /snSupSame/.test(o.now().html));
  W.snAskNo(); o.dup = {}; o.gr = []; W.snSupList("play", "", "a1"); ok("no size or price on the Shopping List row", !/size|price|"12"|24\.5/.test(JSON.stringify(o.gr)), o.gr);
  const d = DATA(); for (let i = 0; i < 8; i++) { d.extra.play.sup["m" + i] = { name: "Thing " + i }; d.extra.play.gear["m" + i] = { by: "2027-06" }; }
  o.set(d); o.today = "2027-06-05"; N = o.now(); ok("nine due → five lines and one that opens the rest", N.n === 9 && (N.html.match(/To the list/g) || []).length === 5 && /\+4 more to buy/.test(N.html));
  o.mom = false; ok("not Mom → nothing", o.now().n === 0); o.mom = true; o.kioskD = true; ok("Dad's TV → nothing", o.now().n === 0); o.kioskD = false;
  o.today = "2028-02-01"; ok("the plan is over → it stops asking", o.now().n === 0);
}

console.log("\n# 🤫 a surprise is only counted");
{
  const d = DATA(); d.extra.play.sup = {}; d.extra.play.gear = { z9: { who: "ben", size: "S", price: 40, by: "2027-06" } };
  o.set(d, { play: { z: { t: "Backstage tour", hide: "none", by: "mom", sup: { z9: { name: "Tour jacket" } } } } }); o.today = "2027-06-05"; const N = o.now();
  ok("NOW says a surprise thing, no words", N.n === 1 && /1 surprise thing/.test(N.html) && !/Tour|jacket|Ben/.test(N.html) && /snNowOpen\('play','sup'\)/.test(N.html), N);
  ok("the red number's words don't name it", o.cache().length === 1 && o.cache()[0].t === "A surprise thing to buy", o.cache());
  W.snGearView(); ok("it is not on the try-on list, which a child stands in front of", !/Tour/.test(o.html()));
}

console.log("\n# the red number, before seasons.js has loaded");
{
  o.set(DATA()); o.today = "2027-01-10"; o.now(); const C = o.cache();
  ok("Home Base leaves what comes due on this device: words and days only", C.length === 5 && C.some(x => x.d === "2027-06-01" && x.t === "Buy: Water bottle for Ava") && C.some(x => x.d === "2027-08-01" && /Try-on time/.test(x.t)) && !/size|price|24/.test(JSON.stringify(C)), C);
  const a = HTML.indexOf("function hbLoad("), b = HTML.indexOf("function hbNotMomDevice(");
  const F = (day, area) => new Function("HA_LS", "_todayStr", "areaOn", "HB_KEEP", HTML.slice(a, b) + "\nreturn hbAlertItems();")({ getItem: k => (k in o.LS ? o.LS[k] : null) }, () => day, () => area, 400);
  ok("January: not counted", F("2027-01-10", true).length === 0); ok("June 1: counted, as a reminder that opens NOW", (x => x.length === 1 && x[0].kind === "remind" && x[0].sec === "hb-now" && /Water bottle/.test(x[0].label))(F("2027-06-01", true)));
  ok("October: the try-on list and four things", F("2027-10-01", true).length === 5, F("2027-10-01", true)); ok("Seasons & Events switched off → not counted", F("2027-10-01", false).length === 0);
  W.snSupHave("play", "", "w1"); ok("having it takes it off right away", F("2027-06-01", true).length === 0);
  const n = o.writes.length, was = o.LS.ha_sn_due; o.dry = true; W.snSupHave("play", "", "a1"); ok("?dryrun=1: no write, nothing kept", o.writes.length === n && o.LS.ha_sn_due === was); o.dry = false;
}

console.log("\n# 🔁 Copy to next year");
{
  o.set(DATA()); o.today = "2028-01-10"; W.snGearTo("play", "", "a1", "ben"); W.snGearLast("play", "", "c1", "fits"); o.T.data().extra.play.gear.s1 = { who: "ava", size: "M" };
  W.snCopyOpen(); ok("the preview says what comes along", /who, size, price and month come along/.test(o.html())); W.snCopySave();
  const X = o.T.data().extra["school-play-2028"] || {}, by = n => { const id = Object.keys(X.sup).find(k => X.sup[k].name === n); return X.gear[id]; };
  ok("who, size, price and month", JSON.stringify(by("Warm base layers")) === JSON.stringify({ who: "ava", size: "12", price: 24.5, by: "2028-09" }), by("Warm base layers"));
  ok("no last-year answers, no hand-downs, not done trying on", !/last|hd|"to"/.test(JSON.stringify(X.gear)) && !X.gearTried); ok("a supply on an idea keeps its own too", Object.keys(X.gear).length === 5, X.gear);
  o.today = "2028-09-02"; const N = o.now(); ok("only the copy asks; last year's plan is quiet", N.n > 0 && !/'play'/.test(N.html), N.n);
}
ok("no update ever holds a path and its own child (the database would refuse it)", o.bad.length === 0, o.bad);
ok("every pop-up tap keeps its place on the page", /function gmRedraw\(\)\{if\(typeof keepScroll==="function"\)keepScroll\("\.sn-sh",repaint\)/.test(SRC));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

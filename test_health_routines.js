/*
 * 🏠🚗 HEALTHROUT — My routines on Mom's Health page (Mom's asks 2026-12-24): a routine with home steps and leaving-the-house steps, and her
 * calendar picks which. health.js HEALTHROUT (the card, the builder, the saves) and one slot in HEALTHPAGE.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on a made-up family. Made-up steps only: this repository is public.
 *   0. the code: her words, the date, targeted saves, nothing kept on the device, no routine shipped in it.
 *   1. who sees it: Mom's page and 📋 Today on Mom's device; not a kid's or Dad's page, not a kid's device (which reads nothing).
 *   2. the builder: new, errors, paste, save = ONE set; change keeps its place; delete = ONE remove; cancel = nothing.
 *   3. home or leaving: co-op, a trip, events of each kind, one waiting for her OK, and no calendar yet.
 *   4. the steps: every day + home / leaving, a special day, the night before (across a week's and a year's end).
 *   5. changing one day: ONE leaf, and taking it back removes it. Dry run writes nothing.
 *   6. new data never redraws the page under a routine being typed. Typed text is shown as text.
 * run: node test_health_routines.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HJS = fs.readFileSync(path.join(__dirname, "health.js"), "utf8"), HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1, code = s => s.replace(/\/\/[^\n]*/g, "");

console.log("0. the code");
const BLK = HJS.slice(HJS.indexOf("// HEALTHROUT_START"), HJS.indexOf("// HEALTHROUT_END")), C = code(BLK);
ok("one HEALTHROUT block, with her words and the date", count(HJS, "// HEALTHROUT_START") === 1 && /2026-12-24/.test(BLK) && /lets make a builder that uses this idea/.test(BLK));
ok("every save is targeted: one routine or one day, never the whole node", (C.match(/db\.ref\("[^"]*"(\+\w+)?\)/g) || []).every(r => /routines\/"\+id|routineDays\/"\+iso|"wellness\/routines"\)|"wellness\/routineDays"\)|"calendar"\)/.test(r)) && !/db\.ref\("(wellness\/routines|wellness\/routineDays|calendar)"\)\.(set|update|remove|push)/.test(C));
ok("nothing is kept in this device's storage, no timers", !/HA_LS|localStorage|setTimeout|setInterval/.test(C));
ok("no em dash in the on-screen words, no 🔀", !/—/.test((C.match(/'[^'\n]*'|"[^"\n]*"/g) || []).join(" ")) && HJS.indexOf("\u{1F500}") < 0);

const PASTE = ["hello, some words before the labels", "Name: Test routine", "When: same day", "Every day: Always one", "Home:", "1. Home one", "2. Home two", "Leaving the house:", "Out one", "Out two",
  "Special day: Star One, Sunday", "First: Star first", "Instead: Star instead", "Special day: Star Two, Thursday", "Instead: Star two instead", "Notes:", "• Keep this: a rule with a colon", "• Second rule"].join("\n");
const writesOf = (w, m) => w.since(m).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on");
(async function () {
  const w = await HW.world({ household: HW.household("on"), index: path.join(__dirname, "index.html") });
  const A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB", { kid: "kid_b" });
  await w.flush(60000); await w.at(2026, 11, 18, 8, 0);   // a Wednesday
  // house_world.js boots the app with WELLPRIV taken out: its own rule for "Mom's private pages" is put back, read from index.html
  const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), RULE = (/^function wpHerOk\(\)\{[^\n]*$/m.exec(IDX) || [""])[0];
  ok("the app's own privacy rule (wpHerOk) is found", RULE.length > 40); [A, B].forEach(D => D.run("var _wpOpen=false; " + RULE));
  [A, B].forEach(D => { vm.runInContext(HOUSE, D.ctx, { filename: "house.js" }); vm.runInContext(HJS, D.ctx, { filename: "health.js" }); });
  const R = e => A.run(e), P = e => JSON.parse(R("JSON.stringify(" + e + ")"));
  const draw = (D, who, mom) => { const c = D.ctx.document.getElementById("content"); c.innerHTML = ""; D.run((mom ? "haMomOn(); " : "") + 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; mpSubView="health"; hpgWho="' + who + '"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
  const page = () => draw(A, "mom", true), now = () => String(A.ctx.document.getElementById("content").innerHTML);
  const did = async e => { const m = w.mark(); const r = R(e); await w.flush(0); return { r, w: writesOf(w, m) }; };
  const cal = async o => { R("calendarData=Object.assign({holidays:{},vacations:{},kidOverrides:{},events:{}}," + J(o) + ")"); };

  console.log("1. who sees it");
  ok("a fresh start: Health is set to open on Mom's page (2026-12-25)", R("hpgWho") === "mom");
  { const c = A.ctx.document.getElementById("content"); draw(A, "kid_a", true); const tab = /<button onclick="([^"]*)"[^>]*>❤️ Health<\/button>/.exec(String(c.innerHTML));
    R(tab ? tab[1] : ""); ok("a tap on the ❤️ Health tab, from a kid's page: Mom's page, the Mom chip lit, her card on it", !!tab && R("hpgWho") === "mom" && R("mpSubView") === "health", tab && tab[1]);
    R("hpgGo('today')"); ok("…and 📋 Today is still one tap away", R("hpgWho") === "today"); }
  page(); await w.flush(5000); page(); await w.flush(5000); let p = now();   // the chore history, then her routines, arrive; the page draws itself again
  ok("Mom's page: the card, empty, with ＋ New routine", count(p, "My routines") === 1 && /hrtNew\(\)/.test(p) && /Build a routine with steps/.test(p), p.slice(0, 300));
  const td = draw(A, "today", true);
  ok("📋 Today, the page Health opens on: the same card, once, above everyone's items (her question 2026-12-25)", count(td, "My routines") === 1 && /hrtNew\(\)/.test(td) && td.indexOf("My routines") < td.lastIndexOf("hpgGo('kid_a')\" style"), td.indexOf("My routines"));
  R("hrtNew()"); ok("…the builder opens there too, and Cancel closes it", /id="hrt-home"/.test(now()) && (R("hrtCancel()"), !/id="hrt-home"/.test(now())));
  ok("not on a kid's page or Dad's page", ["kid_a", "dad"].every(k => !/My routines/.test(draw(A, k, true))));
  B.run("haMomOff()"); draw(B, "today", false); draw(B, "mom", false);
  ok("a kid's device: no card, the routines are never read, and its taps do nothing", B.run('hrtCardHTML("mom")===""&&hrtOn===false') === true && (B.run("hrtNew()"), B.run("hrtF===null")) === true && B.run('hrtFlip("2026-11-18")') === false);

  console.log("2. the builder");
  page(); let d = await did("hrtNew()");
  ok("＋ New routine opens the boxes and writes nothing", d.w.length === 0 && /id="hrt-home"/.test(now()) && /id="hrt-out"/.test(now()));
  d = await did("hrtSave()"); ok("no name: says so, saves nothing", d.r === false && d.w.length === 0 && /Give the routine a name/.test(now()));
  d = await did('hrtSet("name","X"); hrtSave()'); ok("no steps: says so, saves nothing", d.r === false && d.w.length === 0 && /at least one step/.test(now()));
  R('hrtSet("paste","just words"); hrtFill()'); ok("a paste with no labels says so and changes nothing", /no labels/.test(now()) && P("hrtF.name") === "X");
  R("hrtSet('paste'," + J(PASTE) + "); hrtFill()"); const F = P("hrtF");
  ok("a paste fills every box; words before the first label are left out; a rule with a colon stays a rule", F.name === "Test routine" && F.when === "day" && F.all === "Always one" && F.home === "1. Home one\n2. Home two" && F.out === "Out one\nOut two" && F.notes === "• Keep this: a rule with a colon\n• Second rule" && !/hello/.test(J(F)), F);
  ok("…and both special days", J(F.special) === J([{ name: "Star One", day: "0", first: "Star first", instead: "Star instead" }, { name: "Star Two", day: "4", first: "", instead: "Star two instead" }]), F.special);
  d = await did('hrtSpSet(1,"day","0"); hrtSave()'); ok("two special days on one weekday: refused", d.r === false && d.w.length === 0 && /same day/.test(now()));
  d = await did('hrtSpSet(1,"day",""); hrtSave()'); ok("a special day with no weekday: refused", d.r === false && d.w.length === 0);
  d = await did('hrtSpSet(1,"day","4"); hrtSave()'); const id = P("hrtIds()")[0];
  ok("Save = ONE set of wellness/routines/<id>, and the boxes close", d.r === true && d.w.length === 1 && d.w[0].op === "set" && d.w[0].path === "wellness/routines/" + id && w.get("wellness/routines/" + id).home === "1. Home one\n2. Home two" && P("hrtF") === null, d.w);
  d = await did('hrtEdit("' + id + '"); hrtSet("home","Home one\\nHome two\\nHome three"); hrtSave()');
  ok("a change = ONE set of the same routine, its place kept", d.w.length === 1 && d.w[0].path === "wellness/routines/" + id && P("hrtIds()").length === 1);
  d = await did("hrtNew(); hrtSet('name','half'); hrtCancel()"); ok("Cancel writes nothing", d.w.length === 0 && P("hrtF") === null);

  console.log("3. home or leaving");
  const D0 = "2026-11-18", say = iso => P('hrtSay("' + (iso || D0) + '")');
  await cal({}); ok("nothing on the calendar: home", say().out === false);
  await cal({ coops: { c: { name: "Test Co-op", kids: ["kid_a"], mode: "timed", dates: [D0] } } }); ok("a co-op that day: leaving, and it says why; the next day is home", say().out && J(say().why) === J(["Test Co-op"]) && !say("2026-11-19").out);
  p = page(); ok("…on the card: leaving, because of Test Co-op, the leaving steps and no home step", /Today: 🚗 leaving the house/.test(p) && /Because of Test Co-op/.test(p) && /Out one/.test(p) && !/Home one/.test(p));
  const ev = async e => { await cal({ events: { e: Object.assign({ date: D0, title: "Thing", who: "family" }, e) } }); return say().out; };
  ok("an event with a clock time, a travel time or a Before leaving list: leaving", await ev({ time: "2:30 PM" }) && await ev({ travel: 20 }) && await ev({ go: { all: "Shoes" } }) && await ev({ time: "9 am", who: "kid_a" }));
  ok("an all-day event with none of them (a birthday), or one waiting for her OK: home", !(await ev({})) && !(await ev({ time: "2:30 PM", pending: true })));
  await cal({ vacations: { v: { name: "Beach", start: "2026-11-17", end: "2026-11-19", pause: "trip" } } }); ok("a trip's away day: leaving", say().out && say().why[0] === "Beach", say());
  R("calendarData={holidays:{},vacations:{},kidOverrides:{}}"); p = page();
  ok("before the live calendar is in: it waits, shows no steps, and a day can't be changed", /Checking your calendar/.test(p) && !/Always one/.test(p) && R('hrtFlip("' + D0 + '")') === false);

  console.log("4. the steps");
  const parts = (iso, x) => P('(function(){ var f=hrtFor(Object.assign({},hrtData.list["' + id + '"],' + J(x || {}) + '),"' + iso + '"); return [f.out,f.star].concat(f.parts.map(function(p){ return p[1]; })); })()');
  await cal({ coops: { c: { name: "Co", kids: ["kid_a"], mode: "timed", dates: ["2026-11-19", "2027-01-01"] } } });
  ok("a plain home day: every day + home, numbers and bullets taken off", J(parts(D0)) === J([false, "", ["Always one"], ["Home one", "Home two", "Home three"]]), parts(D0));
  ok("Thursday with co-op: the special day's own steps in place of every day, then leaving", J(parts("2026-11-19")) === J([true, "Star Two", ["Star two instead"], ["Out one", "Out two"]]), parts("2026-11-19"));
  ok("Sunday at home: first, in place, then home", J(parts("2026-11-22")) === J([false, "Star One", ["Star first"], ["Star instead"], ["Home one", "Home two", "Home three"]]), parts("2026-11-22"));
  ok("the night before: Wednesday takes Thursday's leaving steps, and Wednesday's own special day (none)", J(parts(D0, { when: "eve" })) === J([true, "", ["Always one"], ["Out one", "Out two"]]));
  ok("…and across the year's end", parts("2026-12-31", { when: "eve" })[0] === true && parts("2027-01-01", { when: "eve" })[0] === false);
  page(); R("hrtPick(1)"); ok("a tap on tomorrow shows tomorrow's steps", /Tomorrow: 🚗/.test(now()) && /Star Two/.test(now())); R("hrtPick(0)");

  console.log("5. changing one day");
  d = await did('hrtFlip("' + D0 + '")'); ok("I'm leaving = ONE set of that day's leaf, and the steps change", d.w.length === 1 && d.w[0].path === "wellness/routineDays/" + D0 && w.get("wellness/routineDays/" + D0) === "out" && /Out one/.test(now()) && /You set this day/.test(now()), d.w);
  d = await did('hrtFlip("' + D0 + '")'); ok("tapped back = ONE remove, the calendar decides again", d.w.length === 1 && w.get("wellness/routineDays/" + D0) == null && !say().mine && !say().out, d.w);
  R("var _dr=_dryRun; _dryRun=function(){ return true; }");
  d = await did('hrtFlip("' + D0 + '"); hrtFlip("' + D0 + '"); hrtEdit("' + id + '"); hrtSave()'); ok("dry run writes nothing", d.w.length === 0, d.w); R("_dryRun=_dr");

  console.log("6. typing is safe");
  R('hrtNew()'); const c = A.ctx.document.getElementById("content"); c.innerHTML = "KEEP"; R("hrtFed()");
  ok("new data does not redraw the page under a routine being typed", c.innerHTML === "KEEP");
  R('hrtSet("name","<img src=x onerror=1>"); hrtSet("all","<b>x</b>"); hrtSave()'); await w.flush(0);
  ok("typed text is shown as text, never as a tag", !/<img src=x|<b>x<\/b>/.test(now()) && /&lt;img src=x/.test(now()));
  const id2 = P("hrtIds()").find(x => x !== id); R("var _cf=(typeof confirm!=='undefined')?confirm:null; confirm=function(){ return false; }");
  d = await did('hrtEdit("' + id2 + '"); hrtDelete()'); ok("Delete asks first; No keeps it", d.w.length === 0 && P("hrtIds()").length === 2);
  R("confirm=function(){ return true; }"); d = await did("hrtDelete()"); ok("Yes = ONE remove of that routine only", d.w.length === 1 && d.w[0].path === "wellness/routines/" + id2 && P("hrtIds()").length === 1 && !!w.get("wellness/routines/" + id), d.w);

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

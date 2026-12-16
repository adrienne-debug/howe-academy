/*
 * Node tests for 🔁 Copy a plan to next year (SNCOPY in seasons.js, his ask 2026-12-15 for next Polar Express season).
 *   · the button sits on a plan's header (not an outing's); "Copied to …" once a copy exists
 *   · the preview writes NOTHING; "Make next year's plan" = ONE update, every path under seasons/ for the NEW plan only
 *   · name: a year in it goes up by one; dates: +1 year, or by the days between the two starts when she moves the start
 *   · supplies back to "need" (no have, no Shopping List link); to-dos not done, no copies on anyone's list, dates moved,
 *     "N days before" kept; ideas not scheduled, no ✋/⭐/did/🌙; food kept without its Menu spot
 *   · every id is new; 🤫 surprises stay behind (seasonSecret is never read for words nor written); the checkboxes work
 *   · this year's plan is unchanged; dry run writes nothing
 *   run:  node test_season_copy.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const MSRC = fs.readFileSync(path.join(__dirname, "seasons.js"), "utf8");
const TODAY = "2026-12-15";

function world() {
  const el = id => ({ id, innerHTML: "", value: "", style: {}, focus() {}, appendChild() {} });
  const nodes = {}, root = el("root");
  const o = { writes: [], toasts: [], dry: false, LS: {}, root };
  const document = { getElementById(id) { return id === "sn-style" ? null : (nodes[id] || (nodes[id] = el(id))); }, createElement(t) { return el(t); }, head: { appendChild() {} } };
  const db = { ref(p) { const P = p === undefined ? "" : p; return {
    update(v) { o.writes.push({ op: "update", path: P, val: JSON.parse(JSON.stringify(v)) }); }, set(v) { o.writes.push({ op: "set", path: P, val: v }); }, remove() { o.writes.push({ op: "remove", path: P }); },
    on() {}, once() {} }; } };
  const ctx = { console: { log: console.log, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => TODAY, _dryRun: () => o.dry, momHere: () => true, _kioskD: () => false,
    gwShowToast: m => o.toasts.push(m), HA_LS: { getItem: k => (k in o.LS ? o.LS[k] : null), setItem: (k, v) => { o.LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "seasons", renderMomsPlan() {}, mpGoto() {}, grData: { items: {} }, momdayData: {},
    setTimeout: () => 1, bankDirect() { return "b"; }, bankDirectRemove() {}, cuUnpay() { return false; }, choreVerifyOn: () => false, skJobsN: () => 0 };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}]; var calendarData={events:{}}; var daddayData={};", ctx);
  vm.runInContext(MSRC, ctx);
  o.W = ctx; o.T = ctx._snTest; o.C = ctx._snCopyTest;
  o.set = (d, sec) => { o.writes.length = 0; o.toasts.length = 0; const c = x => JSON.parse(JSON.stringify(x || {}));
    o.T.setData(c(d), c(sec)); o.T.reset(); vm.runInContext("calendarData", ctx).events = { e1: { title: "Train ride", date: "2026-12-05", who: "family", emoji: "🚂" } };
    o.T.setRoot(root, ""); o.T.ddFresh(true); };
  o.html = () => root.innerHTML;
  return o;
}
const DATA = () => ({
  list: {
    polar: { name: "Polar Express 2026", emoji: "🚂", kind: "party", start: "2026-11-13", end: "2026-12-23", stars: 4, kids: true, ts: 1 },
    out1: { name: "Pizza after the show", emoji: "🍕", kind: "outing", ts: 2 } },
  ideas: { polar: {
    i1: { t: "Ride the train", emoji: "🚂", by: "ava", size: "out", note: "Bring cocoa", want: { ava: true }, star: { ava: true }, ev: { e1: true }, did: "2026-12-05", bookBy: "2026-10-01", booked: true,
      sup: { s1: { name: "Cocoa", qty: 2, have: true, gr: "g9" } }, todo: { t1: { t: "Pack the bag", who: "dad", before: 1, done: "2026-12-04", dadOn: "2026-12-04" } },
      food: { f1: { name: "Hot cocoa", mid: "m1", ts: 1, menu: { "2026-12-05": { s: "s" } } } } },
    i2: { t: "Movie night", by: "mom", skip: true, ts: 3 } } },
  extra: { polar: {
    sup: { a: { name: "Mints", have: true, gr: "g1" }, b: { name: "Band-Aids", qty: 3 }, c: { name: "Leggings" } },
    todo: { d: { t: "Buy Polar supplies", who: "mom", due: "2026-10-15", done: "2026-10-14", list: "2026-10-14" },
            e: { t: "Wash costumes", who: "ava", due: "2026-11-10", stars: 5, ahead: 2, jobFor: "ava" },
            f: { t: "Check the first-aid bag", who: "dad" },
            g: { t: "Reset the guest room", who: "mom", due: "2026-11-12", gsItem: "x1", gsDay: "2026-11-12" } } } }
});
const SECRET = () => ({ polar: { z1: { t: "Golden ticket for Ava", hide: "none", by: "mom", on: { o1: { d: "2026-12-20" } } } } });

const o = world(), T = o.T, C = o.C, W = o.W;

console.log("\n# the button");
{
  o.set(DATA(), SECRET()); T.draw();
  ok("the plan's header offers 🔁 Copy to next year", /Doing this again next year\?/.test(o.html()) && /snCopyOpen\(\)/.test(o.html()));
  W.snPick("out1");
  ok("an outing has no copy button", !/snCopyOpen\(\)/.test(o.html()));
  W.snPick("polar");
}

console.log("\n# the preview writes nothing");
{
  o.set(DATA(), SECRET()); W.snPick("polar"); o.writes.length = 0;
  W.snCopyOpen(); const e = T.edit();
  ok("it opens a copy pop-up", e && e.type === "copy" && /Copy 🚂 Polar Express 2026 to next year/.test(o.html()));
  ok("the name's year goes up by one", e.form.name === "Polar Express 2027", e.form.name);
  ok("the dates move one year", e.form.start === "2027-11-13" && e.form.end === "2027-12-23", e.form);
  ok("counts: 4 supplies, 4 to-dos (the visit's reset to-do stays), 2 ideas", /Supplies \(4\)/.test(o.html()) && /To-dos \(4\)/.test(o.html()) && /Ideas \(2\)/.test(o.html()));
  ok("it says one surprise stays behind, without its words", /1 surprise stays/.test(C.copySheet()) && !/Golden ticket/.test(C.copySheet()));
  ok("nothing written by opening it", o.writes.length === 0);
  W.snCancel();
  ok("Cancel closes it, still nothing written", !T.edit() && o.writes.length === 0);
}

console.log("\n# Make next year's plan");
let up, nid;
{
  o.set(DATA(), SECRET()); W.snPick("polar"); o.writes.length = 0;
  const before = JSON.stringify(T.data().ideas.polar) + JSON.stringify(T.data().extra.polar) + JSON.stringify(T.data().list.polar);
  W.snCopyOpen(); W.snCopySave();
  ok("ONE update", o.writes.length === 1 && o.writes[0].op === "update" && o.writes[0].path === "", o.writes.length);
  up = o.writes[0].val; const P = Object.keys(up);
  nid = "polar-express-2027";
  ok("every path is the NEW plan's, under seasons/", P.every(p => /^seasons\/(list|ideas|extra)\/polar-express-2027(\/|$)/.test(p)), P);
  ok("this year's plan is untouched", before === JSON.stringify(T.data().ideas.polar) + JSON.stringify(T.data().extra.polar) + JSON.stringify(T.data().list.polar));
  ok("nothing under seasonSecret, calendar, momday, dadday, seasonJobs or kitchen", !P.some(p => /^(seasonSecret|calendar|momday|dadday|seasonJobs|kitchen)/.test(p)));
  const L = up["seasons/list/" + nid];
  ok("the plan record: name, emoji, kind, dates, stars, from — no kids, no closed", L && L.name === "Polar Express 2027" && L.emoji === "🚂" && L.kind === "party" && L.start === "2027-11-13" && L.end === "2027-12-23" && L.stars === 4 && L.from === "polar" && !("kids" in L) && !("closed" in L), L);
  const sup = P.filter(p => /\/extra\/[^/]+\/sup\//.test(p)).map(p => up[p]);
  ok("3 whole-season supplies, all back to need (no have, no Shopping List link), amounts kept", sup.length === 3 && sup.every(s => !("have" in s) && !("gr" in s)) && sup.some(s => s.name === "Band-Aids" && s.qty === 3), sup);
  const td = P.filter(p => /\/extra\/[^/]+\/todo\//.test(p)).map(p => up[p]);
  ok("3 whole-season to-dos (the visit's generated one stays behind)", td.length === 3 && !td.some(t => /guest room/.test(t.t)), td);
  const buy = td.find(t => /Buy Polar/.test(t.t)), wash = td.find(t => /Wash/.test(t.t)), chk = td.find(t => /first-aid/.test(t.t));
  ok("a dated to-do moves one year, not done, not on anyone's list", buy.due === "2027-10-15" && !("done" in buy) && !("list" in buy), buy);
  ok("a kid's to-do keeps who, ⭐ and show-early, but not jobFor", wash.who === "ava" && wash.stars === 5 && wash.ahead === 2 && wash.due === "2027-11-10" && !("jobFor" in wash), wash);
  ok("an undated to-do stays undated", chk.who === "dad" && !("due" in chk), chk);
  const ideas = P.filter(p => /^seasons\/ideas\//.test(p)).map(p => up[p]);
  ok("2 ideas, the surprise stays behind", ideas.length === 2 && !JSON.stringify(up).includes("Golden"), ideas.length);
  const i1 = ideas.find(i => i.t === "Ride the train");
  ok("an idea keeps words, picture, who added it, size, note", i1.emoji === "🚂" && i1.by === "ava" && i1.size === "out" && i1.note === "Bring cocoa");
  ok("…but not scheduled, no ✋/⭐, not done, not booked", !("ev" in i1) && !("on" in i1) && !("want" in i1) && !("star" in i1) && !("did" in i1) && !("booked" in i1));
  ok("…its book-by date moves a year", i1.bookBy === "2027-10-01", i1.bookBy);
  const s1 = Object.values(i1.sup || {})[0], t1 = Object.values(i1.todo || {})[0], f1 = Object.values(i1.food || {})[0];
  ok("…its supply back to need", s1 && s1.name === "Cocoa" && s1.qty === 2 && !("have" in s1) && !("gr" in s1), s1);
  ok("…its \"1 day before\" to-do kept, not done, no Dad's-list mark", t1 && t1.before === 1 && t1.who === "dad" && !("done" in t1) && !("dadOn" in t1), t1);
  ok("…its food kept, without its Menu spot", f1 && f1.name === "Hot cocoa" && f1.mid === "m1" && !("menu" in f1), f1);
  ok("a 🌙 idea comes back as a fresh idea", ideas.some(i => i.t === "Movie night" && !("skip" in i)));
  const old = JSON.stringify(DATA()), ids = [];
  P.forEach(p => { const v = up[p]; if (/\/(sup|todo)\/[^/]+$/.test(p)) ids.push(p.split("/").pop()); if (/^seasons\/ideas\//.test(p)) { ids.push(p.split("/").pop()); ["sup", "todo", "food"].forEach(k => Object.keys(v[k] || {}).forEach(x => ids.push(x))); } });
  ok("every id is new", ids.length === 11 && ids.every(id => !new RegExp('"' + id + '"').test(old)), ids);
  ok("the page moves to the new plan and says so", T.curSid() === nid && /Made 🚂 Polar Express 2027/.test(o.toasts.join()) && !T.edit());
  W.snPick("polar");
  ok("this year's header now says Copied to …", /Copied to/.test(o.html()) && /Polar Express 2027/.test(o.html()));
}

console.log("\n# moving the start moves the dates with it");
{
  o.set(DATA(), SECRET()); W.snPick("polar"); W.snCopyOpen(); W.snSet("start", "2027-11-12"); W.snCopySave();
  const u = o.writes[0].val, td = Object.keys(u).filter(p => /\/extra\/[^/]+\/todo\//.test(p)).map(p => u[p]);
  ok("start a day earlier → a dated to-do a day earlier", td.find(t => /Buy Polar/.test(t.t)).due === "2027-10-14");
}

console.log("\n# the checkboxes, the checks, dry run");
{
  o.set(DATA(), SECRET()); W.snPick("polar"); W.snCopyOpen(); W.snCopyTog("ideas"); W.snCopyTog("todo"); W.snCopySave();
  const P = Object.keys(o.writes[0].val);
  ok("only supplies → no ideas, no to-dos", !P.some(p => /^seasons\/ideas\//.test(p) || /\/todo\//.test(p)) && P.some(p => /\/sup\//.test(p)));
  o.set(DATA(), SECRET()); W.snPick("polar"); W.snCopyOpen(); W.snSet("name", "  "); W.snCopySave();
  ok("no name → a message, nothing written", o.writes.length === 0 && /Give it a name/.test(o.html()));
  W.snSet("name", "Polar 2027"); W.snSet("end", "2027-01-01"); W.snCopySave();
  ok("ends before it starts → a message, nothing written", o.writes.length === 0 && /ends before it starts/.test(o.html()));
  o.set(DATA(), SECRET()); W.snPick("polar"); W.snCopyOpen(); W.snCopySave(); W.snCopySave();
  ok("a double tap makes ONE copy", o.writes.length === 1);
  W.snPick("polar"); W.snCopyOpen(); W.snCopySave();
  ok("a second copy gets its own id", o.writes.length === 2 && "seasons/list/polar-express-2027-2" in o.writes[1].val, o.writes.length);
  o.dry = true; o.set(DATA(), SECRET()); W.snPick("polar"); W.snCopyOpen(); W.snCopySave();
  ok("dry run: nothing written to the database", o.writes.length === 0); o.dry = false;
}

console.log("\n# names and dates");
{
  ok("a name with no year gets next year's", C.cpName("Christmas", "2027-12-01") === "Christmas 2027");
  ok("no start either → this year + 1", C.cpName("Summer bucket list", "") === "Summer bucket list 2027");
  ok("Feb 29 → Feb 28", C.cpYear("2028-02-29") === "2029-02-28");
  ok("no start on this year's plan → every date moves exactly a year", C.cpMover({}, "2027-11-01")("2026-10-15") === "2027-10-15");
  ok("the write guard of the copy is seasons/ only", C.OK.source === "^seasons\\/(list|ideas|extra)\\/[^\\/]+(\\/|$)");
  ok("the main write guard is unchanged", T.OK.source === "^(seasons\\/(list|ideas|extra)\\/[^\\/]+|seasonSecret\\/[^\\/]+\\/[^\\/]+|calendar\\/events\\/[^\\/]+|(momday|dadday)\\/\\d{4}-\\d{2}-\\d{2}\\/todos\\/sn[^\\/]+|seasonJobs\\/[^\\/]+\\/[^\\/]+)(\\/|$)");
  const blk = MSRC.slice(MSRC.indexOf("// SNCOPY_START"), MSRC.indexOf("// SNCOPY_END"));
  ok("the block has no database call of its own and never names seasonSecret in code", !/db\.ref/.test(blk) && !/["']seasonSecret/.test(blk.replace(/^\s*\/\/.*$/gm, "")));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

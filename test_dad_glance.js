/*
 * Node tests — 👨 DADGLANCE (her ask 2026-12-26): "Today at a glance", the first card on Dad's Day, the two folds, and the drag
 * grips moved off the cards' buttons. Display only: nothing here may write.
 *   run:  node test_dad_glance.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra).slice(0, 400) + ")" : "")); } }
function fn(name) { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error(name); let d = 0;
  for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}" && --d === 0) return src.slice(i, k + 1); } }
const BLOCK = src.slice(src.indexOf("// DADGLANCE_START"), src.indexOf("// DADGLANCE_END"));
const ISO = "2026-12-08", NOW = Date.parse("2026-12-08T17:00:00Z");
const text = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

function world(o) {
  o = Object.assign({ tasks: [], checked: {}, chores: {}, dadday: {}, bills: {}, events: {}, areas: {} }, o);
  const log = { paints: 0, jumps: [] };
  const ctx = { console, Object, Array, String, Math, JSON, RegExp, Date: class extends Date { static now() { return NOW; } },
    document: { getElementById: () => ({}) }, renderMomsPlan: () => { log.paints++; }, dcRepaint: () => { log.paints++; }, ssJumpTo: id => log.jumps.push(id),
    _todayDay: "tuesday", _todayStr: () => ISO, schoolOffToday: () => !!o.off, brkTodayLineHTML: () => o.off ? '<div>No school today — ' + o.off.name + '</div>' : '',
    getActiveTasks: () => o.tasks, effectiveDay: t => t.day, checked: o.checked, taskTitleShow: t => t.title,
    esc: s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), cap: s => s.charAt(0).toUpperCase() + s.slice(1),
    SL_KIDS: o.kids || ["ava", "ben"], KID_COLOR: { ava: "#be185d" }, pageOn: () => !!o.helper, helperDadId: () => "dad", helperDadMine: () => o.helper || [],
    dcAll: () => o.chores, ddDueToday: () => Object.keys(o.chores), dcDoneOn: (iso, id) => !!(((o.dadday[iso] || {}).chores) || {})[id], daddayData: o.dadday,
    laundryNudgeList: () => o.late || [], laundryNudgeRowHTML: x => '<p>' + x.t + '<button onclick="laundryAdvance(1)"></button></p>', kitDuePrepHTML: () => ({ n: o.prep || 0 }), billsData: o.bills,
    gwParseDate: s => { const a = String(s).split("-").map(Number); return new Date(a[0], a[1] - 1, a[2]); }, billState: b => b.st, billDueLabel: st => st.days < 0 ? -st.days + "d overdue" : "due soon",
    areaOn: a => o.areas[a] !== false, calendarData: { events: o.events }, kitDinnerWord: () => o.word || "Dinner", kitPlanFor: () => o.plan || null, kitOutIs: () => !!o.out,
    kitSidesTxt: p => p.sides || "", momdayGet: () => "", mpGoto: () => {} };
  vm.createContext(ctx);
  vm.runInContext(["tdRunning", "calEvents", "calEventsOn", "calUpcoming", "_evWhen", "_boardTaskCounts"].map(fn).join("\n") + "\n" + BLOCK, ctx);
  ctx.log = log; ctx.run = e => vm.runInContext(e, ctx); ctx.html = () => ctx.run("dadGlanceHTML('" + ISO + "','tuesday')");
  return ctx;
}
const T = (id, who, title, x) => Object.assign({ id, who, title, day: "tuesday" }, x);
const TASKS = [T("a1", "ava", "Math · Lesson 42"), T("a2", "ava", "Reading · Lesson 9"), T("a3", "ava", "Morning Notebook"), T("a4", "ava", "Lunch"), T("a5", "ava", "Art", { day: "friday" }),
  T("a6", "ava", "Fell off", { _eowOverflow: true }), T("a7_c", "ava", "Copy"), T("b1", "ben", "Phonics · Lesson 3")];

console.log("1. School today");
{
  const w = world({ tasks: TASKS, checked: { a1: {}, a3: {}, b1: {} } }), t = text(w.html());
  ok("done of today's cards; lunch, copies, other days and fallen-off cards never count", /Ava 2 of 3 done/.test(t), t);
  ok("the count is the Board's own", ["ava", "ben"].every(k => { const b = w.run("_boardTaskCounts('" + k + "','tuesday')"); return b.total === w.run("dadGlCards('" + k + "','tuesday')").length; }));
  ok("every card done reads School done", /Ben ✓ School done/.test(t), t);
  ok("something to ask about: finished lessons, never the notebook", /Ask about: Math · Lesson 42/.test(t) && !/Notebook/.test(t), t);
  w.run("dadGlOpen('ava')"); const o = text(w.html());
  ok("a tap opens that kid's cards, done and not", w.log.paints === 1 && /✓ Math · Lesson 42/.test(o) && /○ Reading · Lesson 9/.test(o), o);
  w.run("dadGlOpen('ava')"); ok("a second tap folds them", !/○ Reading/.test(text(w.html())));
  ok("a break day says so and shows no counts", (() => { const x = text(world({ tasks: TASKS, off: { name: "Winter Break" } }).html()); return /No school today — Winter Break/.test(x) && !/ done/.test(x); })());
  ok("no cards for anyone: one line, not one per kid", (text(world({}).html()).match(/No school cards today/g) || []).length === 1);
}
console.log("2. Needs you");
{
  const st = d => ({ days: d, state: d < 0 ? "overdue" : d <= 5 ? "soon" : "later" });
  const w = world({ chores: { c1: { label: "Trash" }, c2: { label: "Dog" } }, dadday: { [ISO]: { chores: { c2: 1 }, todos: { t: { text: "Fix <gate>", ts: 1 } } }, "2026-12-01": { todos: { o: { text: "Old one", ts: 0 }, p: { text: "Finished", done: true, doneOn: "2026-12-02" } } } },
    late: [{ t: "Towels in the washer since 9:00" }], prep: 1, bills: { a: { name: "Water", st: st(-2) }, b: { name: "Rent", st: st(20) }, c: { name: "Gas", st: st(3) } }, helper: [T("h1", "ava", "Math")] });
  const h = w.html(), t = text(h);
  ok("his open chores and to-dos, with unfinished earlier ones; ticked ones gone", /3 left on your list: Trash, Old one \+ 1 more/.test(t) && !/Dog|Finished/.test(t), t);
  ok("late comes first: the load with how long and its own button, the late bill in days, prep due, and how many", /Late · 3 Towels in the washer since 9:00/.test(t) && /Water: 2 days late/.test(t) && /1 kitchen prep step due now/.test(t) && t.indexOf("Late") < t.indexOf("Needs you") && /laundryAdvance/.test(h), t);
  ok("a bill due soon is a plain line; one far off is not here", /Gas: due soon/.test(t) && !/Rent/.test(t));
  ok("nothing late: no empty box", !/dad-late|Late/.test(world({ chores: { c1: { label: "Trash" } } }).html()));
  ok("only something late: never says caught up", !/caught up/.test(text(world({ chores: { c: { label: "Dog" } }, dadday: { [ISO]: { chores: { c: 1 } } }, late: [{ t: "x" }] }).html())));
  ok("school cards Mom handed him", /1 school card to do with the kids/.test(t));
  ok("each line jumps to a section Dad's Day really has", (h.match(/ssJumpTo\('(\w+)'\)/g) || []).length >= 4 && (h.match(/ssJumpTo\('(\w+)'\)/g)).every(x => src.includes("_ss('" + x.slice(10, -2) + "'")));
  const done = text(world({ chores: { c: { label: "Dog" } }, dadday: { [ISO]: { chores: { c: 1 } } } }).html());
  ok("nothing left: all caught up", /all caught up/.test(done) && !/Start your list/.test(done));
  const f = world({}); ok("a new dad with an empty list is invited to start one, not told he is caught up", /Start your list/.test(f.html()) && !/caught up/.test(f.html()));
  f.run("dadGlStart()"); ok("…and that opens the add form and goes to it", f.run("dadFoldOpen.add") === true && f.log.jumps[0] === "myday");
  ok("typed text is escaped", !/<gate>/.test(world({ dadday: { [ISO]: { todos: { t: { text: "Fix <gate>" } } } } }).html()));
}
console.log("3. Tonight and coming up");
{
  const events = { e1: { title: "Practice", date: ISO, time: "5:30 PM", who: "ava" }, e2: { title: "Dentist", date: "2026-12-10", who: "ben" }, e3: { title: "Kid's idea", date: ISO, pending: true } };
  const t = text(world({ events, plan: { meal: { name: "Tacos" }, sides: "rice" }, word: "Supper" }).html());
  ok("today's event with its time and kid; one still waiting on Mom is not shown", /Practice · 5:30 PM · Ava/.test(t) && !/idea/.test(t), t);
  ok("dinner in the family's own word, with sides", /Supper: Tacos · rice/.test(t));
  ok("eating out, and not planned", /Dinner: Eating out/.test(text(world({ out: true }).html())) && /Dinner isn’t planned yet/.test(text(world({}).html())));
  ok("coming up: later days only", /Coming up Thursday 🎉 Dentist · Ben/.test(t), t);
  const off = text(world({ tasks: TASKS, areas: { kitchen: false, school: false } }).html());
  ok("a family with Kitchen or School off sees neither", !/Dinner|School today|Ava/.test(off), off);
}
console.log("4. Page, folds, grips");
{
  const dd = fn("renderDadsDay");
  ok("the card is above every section, so a saved section order can't bury it", dd.indexOf("dadGlanceHTML(iso,dn)") > 0 && dd.indexOf("dadGlanceHTML(iso,dn)") < dd.indexOf("_ss('kitchen'"));
  ok("a wash-today-bin load is said once: the old box stands down for the card", /if\(typeof dadGlanceHTML!=="function"\) h\+=laundryBinNowHTML\(\)/.test(dd));
  ok("display only: no write, listener or timer", !/\bdb\.|HA_LS|setTimeout|setInterval|addEventListener/.test(BLOCK.replace(/^\s*\/\/.*$/gm, "")));
  ok("no family's names in it", !/lincoln|ellis|lucy|julian|andrew|adrienne/i.test(BLOCK));
  const w = world({}); ok("a fold starts shut and stays open across a redraw", !/ open/.test(w.run("dadFold('add','x','y')")) && (w.run("dadFoldOpen.add=true"), / open /.test(w.run("dadFold('add','x','y')"))));
  ok("the add form is folded on Dad's page only", /dadFold\("?'?add/.test(fn("mdMine")) && (fn("mdMine").match(/dadFold\(/g) || []).length === 1);
  ok("blood pressure folds only when no reading was ever saved", /_bpNew=[^;]*!Object\.keys\(wellnessBPDad\|\|\{\}\)\.length/.test(dd));
  ok("his grips sit in the gap above a card, not on it", /\.ss-col-dad>\.ss-sec\{padding-top:8px\}/.test(src) && /\.ss-col-dad>\.ss-sec>\.ss-grip\{top:0;/.test(src));
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

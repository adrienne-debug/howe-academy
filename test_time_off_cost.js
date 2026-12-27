/*
 * 🗓 WHAT TIME OFF MOVES (Andrew's ask 2026-12-15): when a vacation, holiday, kid day off or co-op goes on (or comes off) the
 * calendar, a calm note says right away how that moves each subject's end date against its goal, so Mom can plan now.
 * It writes nothing and changes nothing in the scheduler: the live end-date projection is run with the calendar as it was
 * and as it is, and the note is the difference.
 *
 *   A. the pure parts (tocPart, tocWhat, tocHead, tocDiff, tocLine)
 *   B. REPLAY: the app's real off-day readers (smapIsOff, smapIsKidOff) and the real projection (projectPlans) under a
 *      Grid-column stub — a vacation added to the calendar moves the ends, the note says by how much, and taking it back
 *      leaves nothing to say
 *   B2. ⏰ an event that holds its time (Andrew 2026-12-16: "also do the new events"): the one school day it takes room from,
 *      whether that day's lessons still fit, and silence for an event that costs no school time
 *   E. before she saves (Andrew 2026-12-16): the open form's "what this would move" line — the same answer the note gives after
 *      the save, drawn into the form's box, nothing written
 *   C. the app side: the first live calendar is the baseline, Mom only, "That's okay", the note's words, nothing written
 *   D. wiring in index.html
 *
 *   run:  node test_time_off_cost.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) { console.error("markers not found: " + a); process.exit(1); } return src.slice(i, j); };
const code = cut("// TIMEOFFCOST_START", "// TIMEOFFCOST_END");
const stay = cut("// STAYONTRACK_START", "// STAYONTRACK_END");
const proj = cut("// PROJ_START", "// PROJ_END");
const fnSrc = name => { const i = src.indexOf("\nfunction " + name + "("); if (i < 0) { console.error("function not found: " + name); process.exit(1); } const j = src.indexOf("\n}\n", i); return src.slice(i, j + 3); };

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log("  ok  - " + name); }
  else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  (" + JSON.stringify(extra) + ")" : "")); }
}
const eq = (x, y) => JSON.stringify(x) === JSON.stringify(y);
const iso = d => d.toISOString().slice(0, 10);
const addD = (s, n) => iso(new Date(Date.parse(s + "T00:00:00Z") + n * 864e5));
const dowOf = s => new Date(s + "T00:00:00Z").getUTCDay();
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TODAY = "2026-12-15";   // a Tuesday

// The world: real STAYONTRACK + TIMEOFFCOST blocks, the real off-day readers and the real projection. The Grid column is a
// stub that lays each subject's lessons with projectPlans on the weekdays the REAL smapIsKidOff leaves open.
function mkEnv(o) {
  o = o || {};
  const env = {
    currData: o.currData || { lastEdit: "e1", subjects: {} },
    calendarData: o.calendar || { holidays: {}, vacations: {}, kidOverrides: {} },
    checked: {}, weekData: { tasks: [] }, scheduleOverrides: {},
    ROSTER: o.roster || ["lincoln", "lucy"], KID_COLOR: {},
    today: o.today || TODAY, mom: o.mom !== false, school: true,
    writes: [], renders: 0, gotos: [], columnRuns: 0,
    tab: "moms-plan", mpSubView: "cal", momSchedView: false,
    Date, Math, Object, JSON, String, Number, Array, parseInt, isNaN, console, RegExp, Set,
    setTimeout: () => 0, document: { getElementById: () => null },
  };
  env.cbTodayISO = () => env.today;
  env.momHere = () => env.mom;
  env._dryRun = () => false;
  env.areaOn = () => env.school;
  env.esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  env.cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  env.planBacked = (k, sk) => !!((((env.currData.subjects || {})[k] || {})[sk] || {}).planId);
  env.fxIsClass = () => false;
  env.cbFutureRows = () => [];
  env.cbDayCap = () => 0;
  env.coopFullDayFor = (kid, ds) => { const m = env.calendarData.coops || {}; for (const id in m) { const c = m[id]; if (c && c.mode === "fullDay" && (c.kids || []).indexOf(kid) >= 0 && (c.dates || []).indexOf(ds) >= 0) return c.name || "Co-op"; } return null; };
  const anyWrite = p => ({ update: u => env.writes.push({ p, u }), set: v => env.writes.push({ p, v }), remove: () => env.writes.push({ p }) });
  env.db = { ref: anyWrite };
  env.renderAll = () => { env.renders++; };
  env.mpGoto = v => { env.gotos.push(v); env.mpSubView = v; };
  env.window = env;
  vm.createContext(env);
  env.gwRules = () => ({ schoolStart: 600, schoolEnd: 975, lunchStart: 780, lunchEnd: 840 });   // 10:00–4:15, lunch 1–2: 5 h 15 of room
  env.famMinOn = () => env.famMin || 0;
  env.schedOvKidOff = () => false;
  const evMinSrc = (src.match(/\nfunction evMin\(s\)\{[^\n]*\n/) || [""])[0], evHeldSrc = (src.match(/\nfunction evHeld\(e\)\{[^\n]*\n/) || [""])[0];
  if (!evMinSrc || !evHeldSrc) { console.error("evMin / evHeld not found"); process.exit(1); }
  const evHmSrc = (src.match(/\nfunction evHoldMins\(time,end\)\{[^\n]*\n/) || [""])[0]; if (!evHmSrc) { console.error("evHoldMins not found"); process.exit(1); }
  new vm.Script(evHmSrc + evMinSrc + evHeldSrc + fnSrc("_cbSpread") + proj + fnSrc("calNormDate") + fnSrc("smapIsOff") + fnSrc("smapIsKidOff") + stay + code).runInContext(env);
  env.get = name => vm.runInContext(name, env);
  env.setCal = c => vm.runInContext("calendarData=(" + JSON.stringify(c) + ")", env);
  env.cal = () => vm.runInContext("calendarData", env);
  env.gvDerivedColumn = (kid, sk) => {
    env.columnRuns++;
    const s = ((env.currData.subjects || {})[kid] || {})[sk]; if (!s || !s.planId) return null;
    const rows = [];
    for (let d = env.today; d <= "2027-08-31"; d = addD(d, 1)) { const w = dowOf(d); if (w === 0 || w === 6) continue; rows.push({ date: d, dow: DOW[w], off: !!env.get("smapIsKidOff")(kid, d) }); }
    const lessons = Array.from({ length: s.left }, (_, i) => ({ lid: "L" + (i + 1), text: "Lesson " + (i + 1) }));
    const out = env.get("projectPlans")({ plans: [{ pid: "p", kid: kid, sk: sk, minutes: 20, cap: 1, tpw: s.pacing.tpw, allowedDays: s.pacing.days || [], lessons: lessons }], calendar: { [kid]: rows }, added: { [kid]: { [sk]: {} } }, todayISO: env.today });
    const byDate = {}; Object.keys(out.byDate).forEach(d => { const L = out.byDate[d][kid] || []; if (L.length) byDate[d] = { text: L[0].text, lid: L[0].lid, src: "plan" }; });
    return { byDate: byDate, dealt: {} };
  };
  return env;
}
const subj = (name, left, tpw, days, goal) => { const s = { display: name, planId: "p_" + name, left: left, pacing: { mode: "timesPerWeek", tpw: tpw, days: days || [] } }; if (goal) s.goalDate = goal; return s; };

// ── A. the pure parts ────────────────────────────────────────────────────────────────────
console.log("A. the pure parts");
{
  const e = mkEnv();
  const a = { holidays: { h1: { name: "Christmas", start: "2026-12-24", end: "2026-12-25" } }, vacations: {}, kidOverrides: {}, events: { x: { title: "party" } } };
  const b = { vacations: {}, kidOverrides: {}, holidays: { h1: { end: "2026-12-25", start: "2026-12-24", name: "Christmas" } }, events: { y: { title: "other" } }, cleaningDays: { "2026-12-16": true } };
  ok("the watched part reads the same whatever order the keys came in, and ignores events and cleaning days", e.tocPart(a) === e.tocPart(b));
  ok("…and differs when a vacation goes on", e.tocPart(a) !== e.tocPart(Object.assign({}, a, { vacations: { v1: { name: "Beach", start: "2027-03-08", end: "2027-03-12" } } })));
  ok("an empty calendar and a missing one read the same", e.tocPart({}) === e.tocPart(null));

  const base = { holidays: { h1: { name: "Christmas", start: "2026-12-24", end: "2026-12-25" } }, vacations: {}, kidOverrides: {}, coops: {} };
  const w = (now) => e.tocWhat(base, now, TODAY);
  ok("a vacation added", eq(w(Object.assign({}, base, { vacations: { v1: { name: "Beach week", start: "2027-03-08", end: "2027-03-12" } } })), [{ icon: "\u{1F3D6}", name: "Beach week", span: "Mar 8 – Mar 12", kind: "added" }]));
  ok("a holiday removed", eq(w(Object.assign({}, base, { holidays: {} })), [{ icon: "\u{1F5D3}", name: "Christmas", span: "Dec 24 – Dec 25", kind: "removed" }]));
  ok("a holiday's dates changed", eq(w(Object.assign({}, base, { holidays: { h1: { name: "Christmas", start: "2026-12-23", end: "2026-12-25" } } })), [{ icon: "\u{1F5D3}", name: "Christmas", span: "Dec 23 – Dec 25", kind: "changed" }]));
  ok("a rename alone is not a change", eq(w(Object.assign({}, base, { holidays: { h1: { name: "Christmas break", start: "2026-12-24", end: "2026-12-25" } } })), []));
  ok("a one-day holiday with only a date reads as one day", eq(w(Object.assign({}, base, { holidays: Object.assign({ h2: { name: "Field day", date: "2027-01-08" } }, base.holidays) }))[0].span, "Jan 8"));
  ok("a break wholly in the past says nothing", eq(w(Object.assign({}, base, { vacations: { old: { name: "Fall trip", start: "2026-10-05", end: "2026-10-09" } } })), []));
  ok("a kid's day off", eq(w(Object.assign({}, base, { kidOverrides: { lincoln: { "2026-12-17": { school: false, note: "Day off" } } } })), [{ icon: "\u{1F637}", name: "Lincoln off", span: "Dec 17", kind: "added" }]));
  ok("a kid's day off taken back", eq(e.tocWhat(Object.assign({}, base, { kidOverrides: { lincoln: { "2026-12-17": { school: false } } } }), base, TODAY), [{ icon: "\u{1F637}", name: "Lincoln off", span: "Dec 17", kind: "removed" }]));
  ok("a kid's past day off says nothing", eq(w(Object.assign({}, base, { kidOverrides: { lincoln: { "2026-12-01": { school: false } } } })), []));
  ok("a new full-day co-op", eq(w(Object.assign({}, base, { coops: { c1: { name: "Friday co-op", mode: "fullDay", kids: ["lucy"], dates: ["2027-01-08", "2027-01-15"] } } })), [{ icon: "\u{1F3EB}", name: "Friday co-op", span: "", kind: "added" }]));
  ok("a co-op whose dates are all past says nothing", eq(w(Object.assign({}, base, { coops: { c1: { name: "Fall co-op", mode: "fullDay", kids: ["lucy"], dates: ["2026-11-06"] } } })), []));

  ok("head: one thing added", e.tocHead([{ icon: "\u{1F3D6}", name: "Beach week", span: "Mar 8 – Mar 12", kind: "added" }]) === "\u{1F3D6} Beach week (Mar 8 – Mar 12) is on the calendar.");
  ok("head: one thing removed", e.tocHead([{ icon: "\u{1F5D3}", name: "Christmas", span: "Dec 24", kind: "removed" }]) === "\u{1F5D3} Christmas (Dec 24) is off the calendar.");
  ok("head: two things added", e.tocHead([{ icon: "a", name: "One", span: "", kind: "added" }, { icon: "b", name: "Two", span: "Jan 8", kind: "added" }]) === "a One, b Two (Jan 8) are on the calendar.");
  ok("head: mixed → changed; nothing named → plain", / changed on the calendar\.$/.test(e.tocHead([{ icon: "a", name: "One", span: "", kind: "added" }, { icon: "b", name: "Two", span: "", kind: "removed" }])) && e.tocHead([]) === "The calendar changed.");

  const S = (end, goal, over) => ({ kid: "lincoln", sk: "math", name: "Math", end: end, goal: goal || "", over: over || 0 });
  const d1 = e.tocDiff({ a: S("2027-05-14", "2027-05-20", 0) }, { a: S("2027-05-21", "2027-05-20", 1) });
  ok("diff: later and past the goal → past", d1.length === 1 && d1[0].kind === "past" && d1[0].was === "2027-05-14" && d1[0].now === "2027-05-21" && d1[0].overNow === 1);
  ok("words: past", e.tocLine(d1[0]) === "now ends May 21 (was May 14). The goal is May 20, so 1 lesson lands after it.", e.tocLine(d1[0]));
  const d2 = e.tocDiff({ a: S("2027-05-21", "2027-05-12", 3) }, { a: S("2027-05-28", "2027-05-12", 6) });
  ok("words: already past its goal", e.tocLine(d2[0]) === "now ends May 28 (was May 21). It was already past its May 12 goal — 6 lessons after it now.", e.tocLine(d2[0]));
  const d3 = e.tocDiff({ a: S("2027-04-23", "2027-05-14", 0) }, { a: S("2027-04-30", "2027-05-14", 0) });
  ok("diff + words: later, goal kept → ok", d3[0].kind === "ok" && e.tocLine(d3[0]) === "now ends Apr 30 (was Apr 23). Still ahead of its May 14 goal.");
  ok("words: right on the goal", e.tocLine(e.tocDiff({ a: S("2027-05-07", "2027-05-14", 0) }, { a: S("2027-05-14", "2027-05-14", 0) })[0]) === "now ends May 14 (was May 7). Right on its May 14 goal.");
  const d4 = e.tocDiff({ a: S("2027-04-23") }, { a: S("2027-04-30") });
  ok("diff + words: later, no goal → nogoal", d4[0].kind === "nogoal" && e.tocLine(d4[0]) === "now ends Apr 30 (was Apr 23). No goal date set.");
  const d5 = e.tocDiff({ a: S("2027-05-21", "2027-05-20", 1) }, { a: S("2027-05-14", "2027-05-20", 0) });
  ok("diff + words: sooner and on track again → back", d5[0].kind === "back" && e.tocLine(d5[0]) === "now ends May 14 (was May 21). Back on track for its May 20 goal.");
  const d6 = e.tocDiff({ a: S("2027-05-28", "2027-05-12", 6) }, { a: S("2027-05-21", "2027-05-12", 3) });
  ok("diff + words: sooner but still past → sooner", d6[0].kind === "sooner" && e.tocLine(d6[0]) === "now ends May 21 (was May 28). May 12 goal — 3 lessons still after it.");
  ok("diff: an end that did not move is left out; a subject new on one side is left out", eq(e.tocDiff({ a: S("2027-05-14"), b: S("2027-05-14") }, { a: S("2027-05-14"), c: S("2027-06-01") }), []));
  const many = e.tocDiff(
    { a: S("2027-04-01"), b: S("2027-04-01", "2027-05-01", 0), c: S("2027-05-01", "2027-05-03", 0), d: S("2027-05-01", "2027-05-03", 0) },
    { a: S("2027-04-08"), b: S("2027-04-08", "2027-05-01", 0), c: S("2027-05-10", "2027-05-03", 2), d: S("2027-05-12", "2027-05-03", 4) });
  ok("diff: past the goal first (most lessons over first), then goal kept, then no goal", eq(many.map(r => r.kind + r.overNow), ["past4", "past2", "ok0", "nogoal0"]));
}

// ── B. replay: the real off-day readers and the real projection ──────────────────────────
console.log("B. a vacation moves the real projection");
const world = () => mkEnv({
  currData: { lastEdit: "e1", subjects: {
    lincoln: { math: subj("Math", 60, 5, [], "2027-03-12"), latin: subj("Latin", 20, 2, ["Tue", "Thu"], "2027-06-30"), art: subj("Art", 10, 1, ["Fri"]) },
    lucy: { phonics: subj("Phonics", 40, 4, ["Mon", "Tue", "Wed", "Thu"], "2027-03-01") },
  } },
  calendar: { holidays: { h1: { name: "Christmas", start: "2026-12-24", end: "2026-12-25" } }, vacations: {}, kidOverrides: {}, events: {} },
});
{
  const e = world();
  const before = e.tocEnds();
  ok("every running subject has an end and its goal", Object.keys(before).sort().join() === "lincoln|art,lincoln|latin,lincoln|math,lucy|phonics" && before["lincoln|math"].goal === "2027-03-12" && before["lincoln|art"].goal === "");
  ok("to begin with nothing is past its goal", Object.keys(before).every(k => before[k].over === 0), before);
  ok("before the live calendar arrives nothing is compared", e.tocCheck(false) === null && e.tocNoteHTML() === "");
  e.tocCheck(true);                                                       // the calendar's own feed: this is the baseline
  ok("the baseline itself says nothing", e.tocCheck(false) === null && e.tocNoteHTML() === "");

  // she adds a two-week trip in January
  const live = e.cal(); live.vacations.v1 = { name: "Florida", start: "2027-01-11", end: "2027-01-22", pause: "school" };
  const calObj = e.cal();
  const note = e.tocCheck(false);
  ok("the calendar object is the same live one after the look back (the swap is undone)", e.cal() === calObj && !!e.cal().vacations.v1);
  ok("the note names what went on", !!note && eq(note.what, [{ icon: "\u{1F3D6}", name: "Florida", span: "Jan 11 – Jan 22", kind: "added" }]), note && note.what);
  const after = e.tocEnds();
  const R = k => note.rows.find(r => r.kid + "|" + r.sk === k);
  ok("every subject's 'was' is its end without the trip and 'now' its end with it", note.rows.length === 4 && note.rows.every(r => r.was === before[r.kid + "|" + r.sk].end && r.now === after[r.kid + "|" + r.sk].end && r.now > r.was), note.rows);
  ok("Math (5 a week) ends ten school days later and lands past its goal", R("lincoln|math").kind === "past" && R("lincoln|math").overNow > 0 && R("lincoln|math").overNow === after["lincoln|math"].over, R("lincoln|math"));
  ok("Latin ends later and keeps its goal; Art has no goal", R("lincoln|latin").kind === "ok" && R("lincoln|art").kind === "nogoal");
  ok("the subjects past a goal come first", note.rows[0].kind === "past");
  const runs = e.columnRuns; e.tocCheck(false); e.tocNoteHTML();
  ok("a redraw with nothing new does not project again", e.columnRuns === runs);

  const h = e.tocNoteHTML();
  ok("the note: what went on, the subjects past their goal, the others folded to one line each", /Florida \(Jan 11 – Jan 22\) is on the calendar\./.test(h) && /<b>Math<\/b> now ends /.test(h) && !/<b>Latin<\/b>/.test(h) && /1 subject ends later and still meets its goal date/.test(h) && /1 subject with no goal date ends later/.test(h), h);
  ok("the note asks, and offers the ways back and 'That's okay'", /Is that okay, or would you like to make it up now\?/.test(h) && /onclick="tocGo\(\)"/.test(h) && /onclick="tocOkay\(\)"/.test(h) && /See ways to make it up/.test(h));
  ok("calm words: nothing about behind, late, failing or warnings", !/behind|late\b|fail|warning|overdue|⚠/i.test(h.replace(/<[^>]+>/g, " ").replace(/ends later|end later/g, "")), h.replace(/<[^>]+>/g, " "));
  e.tocMore("ok");
  ok("a tap on a folded line lists its subjects", /<b>Latin<\/b> now ends .* Still ahead of its Jun 30 goal\./.test(e.tocNoteHTML()) && e.renders === 1);
  e.tocGo();
  ok("'See ways to make it up' goes to Mom's Day (the Stay on track card)", eq(e.gotos, ["plan"]));

  // she takes the trip back off: nothing left to say
  delete e.cal().vacations.v1;
  ok("the trip taken back: no note, no difference", e.tocCheck(false) === null && e.tocNoteHTML() === "");

  // on again, then "That's okay": this calendar is the one to compare with now
  e.cal().vacations.v1 = { name: "Florida", start: "2027-01-11", end: "2027-01-22" };
  ok("on again: the note is back", !!e.tocCheck(false));
  e.tocOkay();
  ok("That's okay: the note is gone and stays gone", e.tocNoteHTML() === "" && e.tocCheck(false) === null);
  // …then she shortens it by a week: time comes back
  e.cal().vacations.v1 = { name: "Florida", start: "2027-01-11", end: "2027-01-15" };
  const n2 = e.tocCheck(false);
  ok("the trip shortened: 'changed', and the ends come back in", !!n2 && n2.what[0].kind === "changed" && n2.rows.length === 4 && n2.rows.every(r => r.now < r.was), n2 && n2.rows);
  const h2 = e.tocNoteHTML();
  ok("good news is said plainly, with one button", /Got it/.test(h2) && !/See ways to make it up/.test(h2) && (/Back on track for its/.test(h2) || /end sooner|ends sooner/.test(h2)), h2);
  ok("nothing was written anywhere, and the calendar holds only what she put there", e.writes.length === 0 && eq(Object.keys(e.cal()).sort(), ["events", "holidays", "kidOverrides", "vacations"]));
}
{
  // one kid's day off moves only that kid
  const e = world(); e.tocCheck(true);
  e.cal().kidOverrides.lucy = { "2026-12-16": { school: false, note: "Day off" } };
  const n = e.tocCheck(false);
  ok("Lucy's day off: only Lucy's subject moves", !!n && n.what[0].name === "Lucy off" && n.rows.length === 1 && n.rows[0].kid === "lucy", n);
  // a break on days nobody had lessons anyway
  const e2 = world(); e2.tocCheck(true);
  e2.cal().holidays.h2 = { name: "Saturday fair", start: "2027-01-09", end: "2027-01-10" };
  const n2 = e2.tocCheck(false);
  ok("a holiday on a weekend: said, with 'no end date moves'", !!n2 && n2.rows.length === 0 && /No subject’s end date moves\. Every goal date stands\./.test(e2.tocNoteHTML()) && /Got it/.test(e2.tocNoteHTML()));
  // a change to something not watched
  const e3 = world(); e3.tocCheck(true);
  e3.cal().events.ev1 = { title: "Birthday", date: "2027-01-12" }; e3.cal().cleaningDays = { "2027-01-12": true };
  const r3 = e3.columnRuns;
  ok("a family event or cleaning day: nothing compared, nothing projected", e3.tocCheck(false) === null && e3.columnRuns === r3);
  // only the past changed
  const e4 = world(); e4.tocCheck(true);
  e4.cal().vacations.old = { name: "Fall trip", start: "2026-10-05", end: "2026-10-09" };
  ok("a break added in the past: no note, and it becomes the calendar to compare with", e4.tocCheck(false) === null && e4.get("_tocBase") === e4.tocPart(e4.cal()));
}

// ── B2. ⏰ an event that holds its time ──────────────────────────────────────────────────
console.log("B2. an event that holds its time");
{
  const e = world();
  ok("pure: durations", e.tocDur(90) === "1 h 30 min" && e.tocDur(45) === "45 min" && e.tocDur(120) === "2 h");
  ok("pure: the overlap with the school day, lunch aside", e.tocLoss([[750, 870]], 600, 975, 780, 840) === 60 && e.tocLoss([[1080, 1200]], 600, 975, 780, 840) === 0 && e.tocLoss([[540, 660]], 600, 975, 780, 840) === 60);
  ok("held blocks are read through evHeld: hold + a start + a length; pending or not held is left out",
    eq(e.tocHolds({ a: { title: "Dentist", date: "2027-01-12", time: "10:30 AM", mins: 90, hold: true, who: "lincoln" }, b: { title: "Party", date: "2027-01-12", time: "2:00 PM", mins: 60 }, c: { title: "Ask", date: "2027-01-12", time: "2:00 PM", mins: 60, hold: true, pending: true } }),
      { a: { t: "Dentist", d: "2027-01-12", w: "lincoln", s: 630, e: 720 } }));
  e.tocCheck(true);
  // Tue Jan 12 2027: Lincoln has Math (5/wk) + Latin (Tue/Thu) = 40 min planned
  const runs = e.columnRuns;
  e.cal().events.ev1 = { title: "Dentist", date: "2027-01-12", time: "10:30 AM", mins: 90, hold: true, who: "lincoln", emoji: "x" };
  const n = e.tocCheck(false);
  ok("a held event in school hours is noted: what it is and when", !!n && eq(n.what.map(w => [w.icon, w.name, w.span, w.kind]), [["\u23F0", "Dentist", "Jan 12, 10:30 AM – 12:00 PM", "added"]]), n && n.what);
  ok("it takes 1 h 30 of Lincoln's day, the lessons still fit, and no end date is said to move", n.rows.length === 0 && eq(n.days, [{ id: "ev1", title: "Dentist", date: "2027-01-12", kids: ["lincoln"], lost: 90, short: 0 }]), n.days);
  const h = e.tocNoteHTML();
  ok("the words", /Dentist \(Jan 12, 10:30 AM – 12:00 PM\) is on the calendar\./.test(h) && /Lincoln<\/span> · It takes 1 h 30 min of the school day on Tue, Jan 12\. That day’s lessons still fit around it\./.test(h) && /No subject’s end date moves/.test(h) && /Got it/.test(h) && !/See ways to make it up/.test(h), h);

  // a full day: 4 h of family time leaves 315 − 240 − 90 = −15 of room against 40 planned → 55 short
  e.famMin = 240; e.currData.lastEdit = "e2";
  const n2 = e.tocCheck(false);
  ok("a day already full: about 55 min of lessons won't fit", n2.days[0].short === 55 && /About 55 min of that day’s lessons won’t fit, so they will move to the next open days\./.test(e.tocNoteHTML()), n2.days);
  e.famMin = 0;

  // the whole family, all afternoon: kids with the same answer share a line
  e.tocOkay();
  e.cal().events.ev2 = { title: "Museum", date: "2027-01-13", time: "2:00 PM", mins: 135, hold: true, who: "family" };
  const n3 = e.tocCheck(false);
  ok("a family event: both kids on one line", n3.days.length === 1 && eq(n3.days[0].kids, ["lincoln", "lucy"]) && n3.days[0].lost === 135 && /Lincoln<\/span>, <span[^>]*>Lucy<\/span> · It takes 2 h 15 min/.test(e.tocNoteHTML()), n3.days);
  ok("only a held block changed: the end dates are not projected again", (() => { const r = e.columnRuns; e.currData.lastEdit = "e3"; e.tocCheck(false); const used = e.columnRuns - r; return used > 0 && used <= 4; })());
  // changed to a new time
  e.tocOkay();
  e.cal().events.ev2 = { title: "Museum", date: "2027-01-13", time: "3:00 PM", mins: 75, hold: true, who: "family" };
  const n4 = e.tocCheck(false);
  ok("its time changed: 'changed', with the new cost", n4.what[0].kind === "changed" && n4.days[0].lost === 75);
  // taken off
  e.tocOkay(); delete e.cal().events.ev2;
  const n5 = e.tocCheck(false);
  ok("taken off: said as off the calendar, no day line", !!n5 && n5.what[0].kind === "removed" && n5.days.length === 0 && /Museum .* is off the calendar\./.test(e.tocNoteHTML()));
}
{
  const quiet = (name, ev, pre) => { const e = world(); if (pre) pre(e); e.tocCheck(true); e.cal().events.x = ev; const r = e.columnRuns; ok(name + ": no note", e.tocCheck(false) === null && e.tocNoteHTML() === ""); };
  quiet("an evening event that holds its time", { title: "Recital", date: "2027-01-12", time: "6:00 PM", mins: 90, hold: true, who: "family" });
  quiet("a held event on a Saturday", { title: "Game", date: "2027-01-16", time: "11:00 AM", mins: 90, hold: true, who: "family" });
  quiet("a held event on a holiday", { title: "Lunch out", date: "2026-12-24", time: "11:00 AM", mins: 90, hold: true, who: "family" });
  quiet("a held event wholly inside lunch", { title: "Call", date: "2027-01-12", time: "1:00 PM", mins: 60, hold: true, who: "family" });
  quiet("an event that does not hold its time", { title: "Party", date: "2027-01-12", time: "11:00 AM", mins: 90, who: "family" });
  quiet("a held event in the past", { title: "Old", date: "2026-12-01", time: "11:00 AM", mins: 90, hold: true, who: "family" });
  quiet("a held event for someone not on the roster", { title: "Dad", date: "2027-01-12", time: "11:00 AM", mins: 90, hold: true, who: "someone" });   // Mom's and Dad's own held events count for every kid (test_calendar_savers.js)
  // a vacation and a held event together: both are said
  const e = world(); e.tocCheck(true);
  e.cal().vacations.v1 = { name: "Florida", start: "2027-01-18", end: "2027-01-22" };
  e.cal().events.ev1 = { title: "Dentist", date: "2027-01-12", time: "10:30 AM", mins: 90, hold: true, who: "lucy" };
  const n = e.tocCheck(false);
  ok("a vacation and a held event together: both named, end dates and the day both said", n.what.length === 2 && n.rows.length > 0 && n.days.length === 1 && /Florida/.test(e.tocNoteHTML()) && /It takes 1 h 30 min of the school day on Tue, Jan 12/.test(e.tocNoteHTML()));
  ok("still nothing written", e.writes.length === 0);
}

// ── C. the app side ──────────────────────────────────────────────────────────────────────
console.log("C. who sees it");
{
  const e = world(); e.tocCheck(true);
  e.mom = false;
  e.cal().vacations.v1 = { name: "Florida", start: "2027-01-11", end: "2027-01-22" };
  const r = e.columnRuns;
  ok("not Mom: no note and nothing projected", e.tocNoteHTML() === "" && e.tocCheck(false) === null && e.columnRuns === r);
  e.tocOkay(); ok("not Mom: 'That's okay' does nothing", e.renders === 0);
  e.mom = true;
  ok("a change made while Mom was not here is not held for later", e.tocCheck(false) === null);

  const f = world(); f.tocCheck(true); f.school = false;
  f.cal().vacations.v1 = { name: "Florida", start: "2027-01-11", end: "2027-01-22" };
  ok("school turned off for the family: no note", f.tocNoteHTML() === "");

  // the feed replaces the whole calendar object (another device added a holiday)
  const g = world(); g.tocCheck(true);
  g.setCal({ holidays: { h1: { name: "Christmas", start: "2026-12-24", end: "2026-12-25" }, h9: { name: "Snow week", start: "2027-02-01", end: "2027-02-05" } }, vacations: {}, kidOverrides: {}, events: {} });
  ok("a change from another device, arriving on the feed, is noted too", g.tocCheck(true) !== null && /Snow week/.test(g.tocNoteHTML()));

  // a projection that throws must never take the calendar with it
  const x = world(); x.tocCheck(true);
  const keep = x.cal(); let threw = false;
  try { x.get("_tocWith")({ vacations: { z: {} } }, () => { throw new Error("boom"); }); } catch (err) { threw = true; }
  ok("the look back puts the live calendar back even when the projection throws", threw && x.cal() === keep && !x.cal().vacations.z);
  x.gvDerivedColumn = () => { throw new Error("boom"); };
  x.cal().vacations.v1 = { name: "Florida", start: "2027-01-11", end: "2027-01-22" };
  ok("a column that cannot be projected: the note still names the change and never throws", /Florida/.test(x.tocNoteHTML()) && x.cal() === keep);
}

// ── E. before she saves: the form's preview ─────────────────────────────────────────────
console.log("E. the preview in the add form");
{
  const e = world(); e.tocCheck(true);
  const part = JSON.parse(e.tocPart(e.cal()));
  const hv = e.tocHypo(part, { mode: "vacation", id: "__new__", start: "2027-01-11", end: "2027-01-22", name: "Florida" });
  ok("pure: a vacation form laid over the calendar; the calendar's own object is not touched", eq(hv.vacations, { __new__: { name: "Florida", start: "2027-01-11", end: "2027-01-22" } }) && eq(part.vacations, {}) && eq(hv.holidays, part.holidays));
  ok("pure: no start date yet → nothing to compare", e.tocHypo(part, { mode: "holiday", id: "__new__", start: "", end: "" }) === null);
  ok("pure: an end before the start reads as one day", e.tocHypo(part, { mode: "holiday", id: "h9", start: "2027-02-05", end: "2027-02-01", name: "" }).holidays.h9.end === "2027-02-05");
  ok("pure: editing a holiday replaces that one entry", eq(Object.keys(e.tocHypo(part, { mode: "holiday", id: "h1", start: "2026-12-23", end: "2026-12-25", name: "Christmas" }).holidays), ["h1"]));
  ok("pure: a kid's day off / school on", eq(e.tocHypo(part, { mode: "override", kid: "lucy", date: "2026-12-16", type: "off" }).kidOverrides, { lucy: { "2026-12-16": { school: false } } }) && e.tocHypo(part, { mode: "override", kid: "lucy", date: "2026-12-24", type: "on" }).kidOverrides.lucy["2026-12-24"].school === true);
  ok("pure: an event holds only with the switch on and a start and an end", eq(e.tocHypo(part, { mode: "event", id: "__new__", date: "2027-01-12", time: "10:30 AM", end: "12:00 PM", hold: true, who: "lincoln", title: "Dentist" }).holds, { __new__: { t: "Dentist", d: "2027-01-12", w: "lincoln", s: 630, e: 720 } })
    && eq(e.tocHypo(part, { mode: "event", id: "__new__", date: "2027-01-12", time: "10:30 AM", end: "12:00 PM", hold: false, who: "lincoln" }).holds, {})
    && eq(e.tocHypo(part, { mode: "event", id: "__new__", date: "2027-01-12", time: "10:30 AM", end: "", hold: true, who: "lincoln" }).holds, {}));

  // the same answer the note gives once it is saved
  const form = { mode: "vacation", id: "__new__", start: "2027-01-11", end: "2027-01-22", name: "Florida" };
  const calObj = e.cal(), calTxt = JSON.stringify(e.cal());
  const pv = e.tocPreview(form);
  ok("the preview leaves the calendar exactly as it was, and no note appears from it", e.cal() === calObj && JSON.stringify(e.cal()) === calTxt && e.tocCheck(false) === null);
  e.cal().vacations.v1 = { name: "Florida", start: "2027-01-11", end: "2027-01-22" };
  const note = e.tocCheck(false);
  ok("what the preview promised is what the note says after the save", !!pv && eq(pv.rows, note.rows) && pv.rows.length === 4, [pv && pv.rows.length, note && note.rows.length]);
  delete e.cal().vacations.v1;
  const h = e.tocPreviewHTML(pv);
  ok("the preview's words", /Before you save — what this would move/.test(h) && /<b>Math<\/b> would end [A-Z][a-z]+ \d+ \(now [A-Z][a-z]+ \d+\)\. The goal is Mar 12, so \d+ lessons would land after it\./.test(h) && /1 subject would end later and still meet its goal date\./.test(h) && /1 subject with no goal date would end later\./.test(h) && /Nothing is saved until you tap Add\./.test(h), h);
  ok("no buttons and nothing to tap in the preview (a redraw would lose what she typed)", !/onclick|<button|<a /.test(h));
  const r0 = e.columnRuns; e.tocPreview(form);
  ok("the same form again does not project again", e.columnRuns === r0);
  ok("a form that changes nothing says nothing", e.tocPreview({ mode: "holiday", id: "h1", start: "2026-12-24", end: "2026-12-25", name: "Christmas" }) === null && e.tocPreviewHTML(null) === "");
  ok("a weekend holiday: 'no end date would move'", /No subject’s end date would move\./.test(e.tocPreviewHTML(e.tocPreview({ mode: "holiday", id: "__new__", start: "2027-01-09", end: "2027-01-10", name: "Fair" }))));
  const pe = e.tocPreview({ mode: "event", id: "__new__", date: "2027-01-12", time: "10:30 AM", end: "12:00 PM", hold: true, who: "lincoln", title: "Dentist" });
  ok("a held event: the day it takes room from", !!pe && pe.rows.length === 0 && pe.days.length === 1 && /Lincoln<\/span> · It takes 1 h 30 min of the school day on Tue, Jan 12\. That day’s lessons still fit around it\./.test(e.tocPreviewHTML(pe)) && !/end date would move/.test(e.tocPreviewHTML(pe)), pe);
  ok("an event without the hold switch, or in the evening: nothing", e.tocPreview({ mode: "event", id: "__new__", date: "2027-01-12", time: "10:30 AM", end: "12:00 PM", hold: false, who: "lincoln" }) === null && e.tocPreview({ mode: "event", id: "__new__", date: "2027-01-12", time: "6:00 PM", end: "7:00 PM", hold: true, who: "family" }) === null);
  const po = e.tocPreview({ mode: "override", kid: "lucy", date: "2026-12-16", type: "off" });
  ok("a kid's day off: only that kid's subjects", !!po && po.rows.length === 1 && po.rows[0].kid === "lucy");
  e.mom = false; ok("not Mom: no preview", e.tocPreview({ mode: "vacation", id: "x", start: "2027-02-01", end: "2027-02-05" }) === null); e.mom = true;
  ok("still nothing written", e.writes.length === 0);

  // the DOM side: read the open form, draw into its box above the buttons, take it away when there is nothing to say
  const mkEl = () => ({ id: "", style: {}, innerHTML: "", parentNode: null });
  const btns = { cls: "btns" }; const kids = [btns];
  const box = { querySelector: s => s === ".gcal-form-btns" ? btns : null, insertBefore: (el, ref) => { el.parentNode = box; kids.splice(kids.indexOf(ref), 0, el); }, appendChild: el => { el.parentNode = box; kids.push(el); }, removeChild: el => { kids.splice(kids.indexOf(el), 1); el.parentNode = null; } };
  const fields = { "cal-add-start": { value: "2027-01-11", closest: s => s === ".gcal-form" ? box : null }, "cal-add-end": { value: "2027-01-22" }, "cal-add-name": { value: "Florida" } };
  let listeners = [];
  e.document = { getElementById: id => id === "toc-preview" ? (kids.find(k => k.id === "toc-preview") || null) : (fields[id] || null), createElement: mkEl, addEventListener: (t, fn) => listeners.push([t, fn]) };
  let timers = []; e.setTimeout = fn => { timers.push(fn); return timers.length; }; e.clearTimeout = () => { timers = []; };
  e.calAddMode = "vacation"; e.calEditId = null; e.calOverrideKid = null;
  ok("the form's fields are read as they stand", eq(e.tocFormRead(), { mode: "vacation", id: "__new__", start: "2027-01-11", end: "2027-01-22", name: "Florida", box: "cal-add-start" }));
  e.tocPvSoon(); e.tocPvSoon();
  ok("a draw is asked for once, a moment later; one 'change' listener is added, once", timers.length === 1 && listeners.length === 1 && listeners[0][0] === "change");
  timers.pop()();
  ok("the preview is put in the form's box, just above its buttons", kids.length === 2 && kids[0].id === "toc-preview" && kids[1] === btns && /<b>Math<\/b> would end/.test(kids[0].innerHTML));
  fields["cal-add-end"].value = "2027-01-15"; const before = kids[0].innerHTML;
  listeners[0][1]({ target: { id: "cal-add-end" } }); timers.pop()();
  ok("a changed date redraws the same box with the new answer", kids.length === 2 && kids[0].innerHTML !== before && /would end/.test(kids[0].innerHTML));
  const t0 = timers.length; listeners[0][1]({ target: { id: "some-other-field" } });
  ok("a change somewhere else on the page asks for nothing", timers.length === t0);
  fields["cal-add-start"].value = ""; e.tocPvDraw();
  ok("the start date cleared: the preview is taken away", kids.length === 1 && kids[0] === btns);
  e.calAddMode = null; const t1 = timers.length; e.tocPvSoon();
  ok("no form open: nothing is asked for", timers.length === t1 && e.tocFormRead() === null);
}

// ── D. wiring ────────────────────────────────────────────────────────────────────────────
console.log("D. wiring");
{
  ok("the block writes nothing: no db, no storage, no schedule override", !/\bdb\b|\.set\(|\.update\(|\.remove\(|setItem|setSchedOverride|_rlwCurrDoor|relayWeek/.test(code.replace(/^\s*\/\/.*$/gm, "")));
  ok("the block changes nothing in Stay on track's own state", !/_stayBump|_staySaid|stayApply|stayUndo|staySetGoal/.test(code));
  ok("the calendar feed marks the live calendar", /db\.ref\("calendar"\)\.on\("value"[\s\S]{0,1400}tocCheck\(true\)/.test(src));
  const i = src.indexOf("h+=tocNoteHTML(); }catch(e){}   // \u{1F5D3} TIMEOFFCOST"), j = src.indexOf("h+=stayHomeHTML()");
  ok("Mom's Day ▸ Heads-up draws the note at its top, with Stay on track just below", i > 0 && j > i && j - i < 400);
  ok("the Month page draws it for Mom's own view (not a kid's month)", /if\(!kidWho&&typeof tocNoteHTML==="function"\) h\+=tocNoteHTML\(\)/.test(src));
  ok("the Month page asks for the form's preview (Mom's own view)", /if\(!kidWho&&typeof tocPvSoon==="function"\) tocPvSoon\(\)/.test(src));
  ok("the forms themselves carry nothing new", !/toc/.test(fnSrc("calRenderAddForm") + fnSrc("calRenderOverrideForm") + fnSrc("calRenderEventForm")));
  ok("the Stay on track card it points to is there", src.indexOf('id="stay-card"') > 0);
  ok("every button is Mom only", /function tocOkay\(\)\{ if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return;/.test(code) && /function tocNoteHTML\(\)\{\n  if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return "";/.test(code));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

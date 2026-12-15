/*
 * 🎯 STAY ON TRACK (Andrew's ask 2026-12-15): a goal date on a subject; when the subject's live end date passes it, a card on
 * Mom's Day ▸ Heads-up says so and offers ways back (one extra this week / next week / one a week / move the goal), each with
 * the end date it gives; her "Yes" writes the extra day(s) as Mom's ➕ make-up days (scheduleOverrides/<date>/<kid>/added/<sk>)
 * or the one goalDate leaf.
 *
 *   A. the pure planner (staySlots, stayOver, stayEndAfter, stayPlan, stayWords)
 *   B. REPLAY against the real projection (projectPlans, sliced from index.html): the end date a way promises is the end
 *      date the engine really lays once its days are handed in as hand-added days
 *   C. the app side with stubs: the goal, the scan, what a "Yes" writes (targeted, Mom only, dry run inert), Undo, the card
 *   D. wiring in index.html
 *
 *   run:  node test_stay_on_track.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) { console.error("markers not found: " + a); process.exit(1); } return src.slice(i, j); };
const code = cut("// STAYONTRACK_START", "// STAYONTRACK_END");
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
// weekdays from..to, as calendar rows
function weekdays(from, to, off) {
  const out = []; off = off || {};
  for (let d = from; d <= to; d = addD(d, 1)) { const w = dowOf(d); if (w === 0 || w === 6) continue; out.push({ date: d, dow: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][w], off: !!off[d] }); }
  return out;
}

function mkEnv(o) {
  o = o || {};
  const env = {
    currData: o.currData || { lastEdit: "e1", subjects: {} },
    checked: {}, weekData: { tasks: [] }, scheduleOverrides: o.overrides || {},
    ROSTER: o.roster || ["lincoln", "lucy"], KID_COLOR: {},
    today: o.today || "2026-12-15",                    // a Tuesday
    mom: o.mom !== false, dry: !!o.dry,
    writes: [], overrideCalls: [], doors: [], renders: 0, toasts: [], sheetRenders: 0,
    columns: o.columns || {},                          // "kid|sk" → {byDate} (the Grid's live column, stubbed)
    rows: o.rows || {},                                // "kid|sk" → cbFutureRows rows
    dayCap: o.dayCap || 0,
    Date, Math, Object, JSON, String, Number, Array, parseInt, isNaN, console, RegExp,
  };
  env.cbTodayISO = () => env.today;
  env.momHere = () => env.mom;
  env._dryRun = () => env.dry;
  env.esc = s => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  env.cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1);
  env.stJ = x => String(x == null ? "" : x).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  env.areaOn = () => true;
  env.planBacked = (k, sk) => !!((((env.currData.subjects || {})[k] || {})[sk] || {}).planId);
  env.fxIsClass = s => !!(s && s.fixedTime);
  env.gvDerivedColumn = (k, sk) => env.columns[k + "|" + sk] || null;
  env.cbFutureRows = (k, sk) => (env.rows[k + "|" + sk] || []).slice();
  env.cbDayCap = () => env.dayCap;
  env.db = { ref: p => ({ update: u => env.writes.push({ p, op: "update", u }), set: v => env.writes.push({ p, op: "set", v }), remove: () => env.writes.push({ p, op: "remove" }) }) };
  env.setSchedOverride = (d, kid, mut) => {
    const so = env.scheduleOverrides; if (!so[d]) so[d] = {}; if (!so[d][kid]) so[d][kid] = {};
    mut(so[d][kid]); const e = so[d][kid]; if (e.added && !Object.keys(e.added).length) delete e.added;
    env.overrideCalls.push({ d, kid, after: JSON.parse(JSON.stringify(e)) });
  };
  env._rlwCurrDoor = (label, pairs, undo, opt) => { env.doors.push({ label, pairs, undo, opt }); return pairs; };
  env.renderAll = () => { env.renders++; };
  env.ceRenderEditSheet = () => { env.sheetRenders++; };
  env.gwShowToast = m => env.toasts.push(m);
  env.window = env;
  vm.createContext(env);
  new vm.Script(code).runInContext(env);
  env.get = name => vm.runInContext(name, env);
  return env;
}

// ── A. the pure planner ──────────────────────────────────────────────────────────────────
console.log("A. the planner");
{
  const e = mkEnv();
  ok("slots: one per lesson, ascending, an extra sitting is a second entry, past days and empty cells left out",
    eq(e.staySlots({ "2026-12-18": { text: "L3" }, "2026-12-16": { text: "L1", extra: "L2" }, "2026-12-10": { text: "old" }, "2026-12-21": { text: "—" }, "2026-12-22": { text: "L4", extra: "L5 · L6" } }, "2026-12-15"),
      ["2026-12-16", "2026-12-16", "2026-12-18", "2026-12-22", "2026-12-22", "2026-12-22"]));
  const slots = ["2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-28", "2026-12-30"];
  ok("over counts the lessons after the goal", e.stayOver(slots, "2026-12-22") === 3 && e.stayOver(slots, "2026-12-30") === 0);
  ok("end after k extras is the (k+1)th-from-last date", e.stayEndAfter(slots, 0) === "2026-12-30" && e.stayEndAfter(slots, 1) === "2026-12-28" && e.stayEndAfter(slots, 3) === "2026-12-21" && e.stayEndAfter(slots, 9) === "");

  // one lesson over: Mon/Wed/Fri subject, today Tue Dec 15; Thursday is the lightest free day
  const s1 = ["2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-28"];
  const free1 = [{ date: "2026-12-15", usedMin: 90 }, { date: "2026-12-17", usedMin: 40 }, { date: "2026-12-22", usedMin: 60 }, { date: "2026-12-24", usedMin: 60 }, { date: "2026-12-29", usedMin: 0 }];
  const p1 = e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: free1 });
  ok("1 over: this week, next week, move — no weekly", eq(p1.options.map(o => o.id), ["this", "next", "move"]) && p1.over === 1 && p1.end === "2026-12-28");
  ok("this week takes the lightest free day", eq(p1.options[0].dates, ["2026-12-17"]));
  ok("this week gets back on track and is starred", p1.options[0].fixes && p1.options[0].star && p1.options[0].end === "2026-12-23" && p1.options[0].left === 0);
  ok("next week: the earlier of two equal days", eq(p1.options[1].dates, ["2026-12-22"]) && p1.options[1].fixes && !p1.options[1].star);
  ok("a free day on or after the end is never offered", !p1.options.some(o => o.dates.indexOf("2026-12-29") >= 0));
  ok("move the goal goes to the live end", eq(p1.options[2], { id: "move", dates: [], end: "2026-12-28", left: 0, fixes: true, star: false }));
  ok("words: this week", e.stayWords(p1.options[0]) === "One extra this week (Thu, Dec 17) → ends Dec 23, back on track", e.stayWords(p1.options[0]));
  ok("words: move", e.stayWords(p1.options[2]) === "Move the goal date to Dec 28");

  // three over: one extra a week for three weeks is the way that fixes it
  const s3 = []; for (let d = "2026-12-16"; s3.length < 12; d = addD(d, 1)) { const w = dowOf(d); if (w === 1 || w === 3 || w === 5) s3.push(d); }
  const free3 = weekdays("2026-12-16", "2027-01-20").filter(r => s3.indexOf(r.date) < 0).map(r => ({ date: r.date, usedMin: dowOf(r.date) === 2 ? 30 : 60 }));
  const goal3 = s3[s3.length - 4];
  const p3 = e.stayPlan({ slots: s3, goal: goal3, today: "2026-12-15", free: free3 });
  const wk = p3.options.find(o => o.id === "weekly");
  ok("3 over: weekly is offered, one day in each of three weeks", p3.over === 3 && !!wk && wk.dates.length === 3 && new Set(wk.dates.map(d => e._stayMon(d))).size === 3, wk);
  ok("weekly picks each week's lightest day (the Tuesdays; Thursday in the week that has begun)", eq(wk.dates, ["2026-12-17", "2026-12-22", "2026-12-29"]), wk && wk.dates);
  ok("weekly fixes it and is the starred one; this week alone says how many are left", wk.fixes && wk.star && wk.end === goal3 && p3.options[0].id === "this" && !p3.options[0].fixes && p3.options[0].left === 2 && !p3.options[0].star);
  ok("words: weekly + still over", e.stayWords(wk) === "One extra a week for 3 weeks → ends " + e.stayFmt(goal3) + ", back on track" && /still 2 over$/.test(e.stayWords(p3.options[0])));

  // far over with few weeks left: weekly helps but cannot fix — still starred as the most progress, move stays last
  const p9 = e.stayPlan({ slots: s3, goal: s3[2], today: "2026-12-15", free: free3 });
  const wk9 = p9.options.find(o => o.id === "weekly");
  ok("9 over: weekly takes every week it can and does not claim to fix it", p9.over === 9 && wk9 && !wk9.fixes && wk9.left === 9 - wk9.dates.length && wk9.star && wk9.dates.every(d => d < wk9.end));
  const pEdge = e.stayPlan({ slots: ["2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-28", "2026-12-30"], goal: "2026-12-23", today: "2026-12-15", free: [{ date: "2026-12-17", usedMin: 0 }, { date: "2026-12-24", usedMin: 0 }] });
  ok("an extra day that would fall after the end it makes is dropped (Dec 24 cannot pull the end to Dec 23): no weekly", eq(pEdge.options.map(o => o.id), ["this", "next", "move"]) && !pEdge.options.some(o => o.star));
  const pGap = e.stayPlan({ slots: ["2026-12-16", "2026-12-21", "2026-12-23"], goal: "2026-12-21", today: "2026-12-15", free: [{ date: "2026-12-22", usedMin: 0 }] });
  ok("a free day between the last two sittings is not offered (it would become the new last day, not pull the end in)", eq(pGap.options.map(o => o.id), ["move"]));
  ok("move is always the last way", p9.options[p9.options.length - 1].id === "move");

  ok("no free day (a five-day subject): only move the goal", eq(e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: [] }).options.map(o => o.id), ["move"]));
  ok("canAdd false (a class): only move the goal", eq(e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: free1, canAdd: false }).options.map(o => o.id), ["move"]));
  ok("on track: nothing to offer", eq(e.stayPlan({ slots: s1, goal: "2026-12-28", today: "2026-12-15", free: free1 }).options, []) && e.stayPlan({ slots: s1, goal: "2026-12-28", today: "2026-12-15", free: free1 }).over === 0);
  ok("no goal / no lessons: nothing", eq(e.stayPlan({ slots: s1, goal: "", today: "2026-12-15", free: free1 }).options, []) && eq(e.stayPlan({ slots: [], goal: "2026-12-23", today: "2026-12-15" }).options, []));
  ok("a day the subject already has is never an extra", !e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: [{ date: "2026-12-16", usedMin: 0 }, { date: "2026-12-17", usedMin: 50 }] }).options.some(o => o.dates.indexOf("2026-12-16") >= 0));
  const pSun = e.stayPlan({ slots: s1.slice(1), goal: "2026-12-23", today: "2026-12-20", free: free1 });   // a Sunday: its week is over
  ok("on a Sunday there is no 'this week' day; next week is offered", eq(pSun.options.map(o => o.id), ["next", "move"]) && eq(pSun.options[0].dates, ["2026-12-22"]));
}

// ── B. replay against the real projection ────────────────────────────────────────────────
console.log("B. the real projection agrees");
{
  const pe = { Date, Math, Object, JSON, String, Number, Array, parseInt, isNaN, console, Set };
  vm.createContext(pe);
  new vm.Script(fnSrc("_cbSpread") + proj).runInContext(pe);
  const e = mkEnv();
  const today = "2026-12-15";
  const off = { "2026-12-24": 1, "2026-12-25": 1, "2026-12-28": 1, "2026-12-29": 1, "2026-12-30": 1, "2026-12-31": 1, "2027-01-01": 1 };   // a winter break in the middle
  const cal = weekdays("2026-12-15", "2027-06-30", off);
  const lessons = n => Array.from({ length: n }, (_, i) => ({ lid: "L" + (i + 1), text: "Lesson " + (i + 1) }));
  const run = (plan, added) => {
    const out = pe.projectPlans({ plans: [Object.assign({ pid: "p", kid: "k", sk: "s", minutes: 20, cap: 1 }, plan, { lessons: lessons(plan.n) })], calendar: { k: cal.map(r => Object.assign({}, r)) }, added: { k: { s: added || {} } }, todayISO: today });
    const slots = []; Object.keys(out.byDate).sort().forEach(d => (out.byDate[d].k || []).forEach(() => slots.push(d)));
    return slots;
  };
  [
    { name: "3 a week, Mon/Wed/Fri", plan: { n: 30, tpw: 3, allowedDays: ["Mon", "Wed", "Fri"] }, over: 4 },
    { name: "3 a week, any day", plan: { n: 24, tpw: 3, allowedDays: [] }, over: 3 },
    { name: "2 a week, Tue/Thu", plan: { n: 18, tpw: 2, allowedDays: ["Tue", "Thu"] }, over: 1 },
    { name: "4 a week, Mon–Thu", plan: { n: 40, tpw: 4, allowedDays: ["Mon", "Tue", "Wed", "Thu"] }, over: 5 },
  ].forEach(c => {
    const base = run(c.plan);
    const goal = base[base.length - 1 - c.over];   // the plan slipped: c.over lessons now land after the goal (the next sitting back may share its date only with cap > 1)
    const free = cal.filter(r => !r.off && r.date > today).map(r => ({ date: r.date, usedMin: 0 }));
    const p = e.stayPlan({ slots: base, goal: goal, today: today, free: free });
    ok(c.name + ": the planner counts " + c.over + " over", p.over === c.over, p.over);
    p.options.filter(o => o.id !== "move").forEach(o => {
      const added = {}; o.dates.forEach(d => { added[d] = 1; });
      const after = run(c.plan, added);
      ok(c.name + " · " + o.id + " (" + o.dates.join(",") + "): the engine ends " + o.end, after[after.length - 1] === o.end && after.length === base.length, after[after.length - 1]);
      ok(c.name + " · " + o.id + ": 'back on track' is true exactly when the engine's end is by the goal", o.fixes === (after[after.length - 1] <= goal));
    });
    ok(c.name + ": a way that fixes it is starred", !!p.options.find(o => o.star && o.fixes), p.options.map(o => o.id + ":" + o.fixes));
  });
}

// ── C. the app side ──────────────────────────────────────────────────────────────────────
console.log("C. the app side");
function world(o) {
  o = o || {};
  const subjects = {
    lincoln: {
      phonics: { display: "Phonics", planId: "p1", minutes: 20, pacing: { mode: "timesPerWeek", tpw: 3 }, goalDate: "2026-12-30" },
      math: { display: "Math", planId: "p2", minutes: 30, pacing: { mode: "timesPerWeek", tpw: 4 } },                    // no goal yet
      latin: { display: "Latin", planId: "p3", pacing: { mode: "targetDate", targetDate: "2027-01-08" } },               // its Finish-by is the goal
      piano: { display: "Piano", planId: "p4", fixedTime: "2:00 PM", pacing: { mode: "timesPerWeek", tpw: 1 }, goalDate: "2026-12-20" },   // a class
      typing: { display: "Typing", tracking: "daily" },
      art: { display: "Art", planId: "p5", paused: true, pacing: { mode: "timesPerWeek", tpw: 1 }, goalDate: "2026-12-01" },
      hist: { display: "History", planId: "p6", pacing: { mode: "timesPerWeek", tpw: 2 }, goalDate: "none" },
    },
    lucy: { read: { display: "Reading", planId: "p7", pacing: { mode: "timesPerWeek", tpw: 2 }, goalDate: "2027-03-01" } },   // on track
  };
  const col = ds => { const bd = {}; ds.forEach((d, i) => { bd[d] = { text: "Lesson " + (i + 1), src: "plan" }; }); return { byDate: bd }; };
  const columns = {
    "lincoln|phonics": col(["2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-28", "2026-12-30", "2027-01-04", "2027-01-06"]),   // 2 over
    "lincoln|math": col(["2026-12-16", "2026-12-17", "2027-01-05"]),
    "lincoln|latin": col(["2026-12-16", "2027-01-11"]),                                                              // 1 over its Finish-by
    "lincoln|piano": col(["2026-12-16", "2026-12-23"]),
    "lincoln|hist": col(["2026-12-16", "2026-12-30"]),
    "lucy|read": col(["2026-12-16", "2027-02-01"]),
  };
  const rows = {
    "lincoln|phonics": [{ date: "2026-12-16", usedMin: 60 }, { date: "2026-12-17", usedMin: 50 }, { date: "2026-12-18", usedMin: 60 }, { date: "2026-12-21", usedMin: 60 }, { date: "2026-12-22", usedMin: 45, off: true }, { date: "2026-12-23", usedMin: 60 }, { date: "2026-12-24", usedMin: 45 }, { date: "2026-12-28", usedMin: 0 }, { date: "2027-01-05", usedMin: 0 }],
    "lincoln|latin": [{ date: "2026-12-17", usedMin: 0 }],
    "lincoln|piano": [{ date: "2026-12-17", usedMin: 0 }],
  };
  return mkEnv(Object.assign({ currData: { lastEdit: "e1", subjects }, columns, rows }, o));
}
{
  const e = world();
  ok("goal: her own date", e.stayGoal("lincoln", "phonics") === "2026-12-30");
  ok("goal: a Finish-by subject uses that date", e.stayGoal("lincoln", "latin") === "2027-01-08");
  ok("goal: none set, and 'none'", e.stayGoal("lincoln", "math") === "" && e.stayGoal("lincoln", "hist") === "");
  const sc = e.stayScan();
  ok("scan: off track = phonics (2 over), the class (1), latin (1) — most over first, then the earlier end; paused, daily and on-track subjects are not there",
    eq(sc.off.map(s => s.kid + "/" + s.sk + ":" + s.over), ["lincoln/phonics:2", "lincoln/piano:1", "lincoln/latin:1"]), sc.off.map(s => s.sk + ":" + s.over));
  ok("scan: no goal yet = Math only (History said 'none')", eq(sc.noGoal.map(g => g.sk), ["math"]));
  const st = e.stayState("lincoln", "phonics");
  ok("phonics: this week = Thu Dec 17 (Wed and Fri are its own days), next week skips the day off → Thu Dec 24", eq(st.options.map(o => o.id + ":" + o.dates.join("+")), ["this:2026-12-17", "next:2026-12-24", "weekly:2026-12-17+2026-12-24", "move:"]), st.options);
  ok("phonics: weekly is the starred way and ends on the goal", st.options[2].star && st.options[2].end === "2026-12-30" && st.options[2].fixes);
  ok("a class is offered only 'move the goal'", eq(e.stayState("lincoln", "piano").options.map(o => o.id), ["move"]));
  const e2 = world({ dayCap: 100 });
  ok("a day over the kid's day cap is not offered (50+20 fits, 60+… days are its own, 45+20 fits)", eq(e2.stayState("lincoln", "phonics").options[0].dates, ["2026-12-17"]));
  const e3 = world({ dayCap: 60 });
  ok("day cap 60: Thursday (50+20) no longer fits → no 'this week'; next week's Thursday (45+20) does not fit either", eq(e3.stayState("lincoln", "phonics").options.map(o => o.id), ["move"]));
  const e4 = world({ overrides: { "2026-12-17": { lincoln: { added: { phonics: true } } } } });
  ok("a day already hand-added is not offered again", e4.stayState("lincoln", "phonics").options[0].id === "next");
}
{
  // her "Yes" on the weekly way
  const e = world();
  ok("apply writes", e.stayApply("lincoln", "phonics", "weekly") === true);
  ok("two ➕ days through setSchedOverride, nothing else", e.overrideCalls.length === 2 && eq(e.overrideCalls.map(c => c.d + "/" + c.kid), ["2026-12-17/lincoln", "2026-12-24/lincoln"]) && e.overrideCalls.every(c => eq(c.after, { added: { phonics: true } })));
  // STAYDAYS: the days this card adds are marked, so 🧹 Clear old make-ups leaves them alone
  ok("…and one targeted update marks both days as Stay on track's own", e.writes.length === 1 && e.writes[0].p === "curriculum" && e.writes[0].op === "update" && eq(e.writes[0].u, { "subjects/lincoln/phonics/stayDays/2026-12-17": true, "subjects/lincoln/phonics/stayDays/2026-12-24": true }));
  ok("stayIsDay knows them, and only them", e.stayIsDay("lincoln", "phonics", "2026-12-17") && e.stayIsDay("lincoln", "phonics", "2026-12-24") && !e.stayIsDay("lincoln", "phonics", "2026-12-18") && !e.stayIsDay("lincoln", "math", "2026-12-17") && !e.stayIsDay("nobody", "phonics", "2026-12-17"));
  ok("one re-lay through the door for this week's day, with Undo paths for both days", e.doors.length === 1 && eq(e.doors[0].pairs, [{ kid: "lincoln", sk: "phonics" }]) && eq(e.doors[0].undo, [{ p: "scheduleOverrides/2026-12-17/lincoln/added/phonics", gone: true }, { p: "scheduleOverrides/2026-12-24/lincoln/added/phonics", gone: true }]));
  ok("the card says what was done and offers Undo", /Phonics: extra days added — Thu, Dec 17, Thu, Dec 24\./.test(e.stayHomeHTML()) && /stayUndo\('lincoln','phonics'\)/.test(e.stayHomeHTML()));
  ok("undo takes both days off and re-lays once more", e.stayUndo("lincoln", "phonics") === true && eq(e.scheduleOverrides["2026-12-17"].lincoln, {}) && eq(e.scheduleOverrides["2026-12-24"].lincoln, {}) && e.doors.length === 2);
  ok("undo takes the marks off too (nulls, one update) and leaves no empty stayDays behind", e.writes.length === 2 && eq(e.writes[1].u, { "subjects/lincoln/phonics/stayDays/2026-12-17": null, "subjects/lincoln/phonics/stayDays/2026-12-24": null }) && !e.stayIsDay("lincoln", "phonics", "2026-12-17") && e.currData.subjects.lincoln.phonics.stayDays === undefined);
  ok("undo is once", e.stayUndo("lincoln", "phonics") === false);
}
{
  // a dry run marks nothing in the database
  const e = world({ dry: true });
  e.stayApply("lincoln", "phonics", "this");
  ok("dry run: the mark is not written", e.writes.length === 0);
}
{
  const e = world();
  e.stayApply("lincoln", "phonics", "next");
  ok("next week only: the ➕ day is written, no re-lay of this week (its week reads it when it is built)", e.overrideCalls.length === 1 && e.overrideCalls[0].d === "2026-12-24" && e.doors.length === 0);
}
{
  const e = world();
  ok("move the goal", e.stayApply("lincoln", "phonics", "move") === true);
  ok("one targeted update: the goalDate leaf + lastEdit, under curriculum", e.writes.length === 1 && e.writes[0].p === "curriculum" && e.writes[0].op === "update" && eq(Object.keys(e.writes[0].u).sort(), ["lastEdit", "subjects/lincoln/phonics/goalDate"]) && e.writes[0].u["subjects/lincoln/phonics/goalDate"] === "2027-01-06");
  ok("no calendar change, no re-lay; phonics is on track now", e.overrideCalls.length === 0 && e.doors.length === 0 && !e.stayScan().off.some(s => s.sk === "phonics"));
  ok("undo puts the goal back", e.stayUndo("lincoln", "phonics") && e.currData.subjects.lincoln.phonics.goalDate === "2026-12-30" && e.writes[1].u["subjects/lincoln/phonics/goalDate"] === "2026-12-30");
}
{
  const e = world({ mom: false });
  ok("not Mom: no goal write, no apply, no undo, no choice", e.staySetGoal("lincoln", "math", "2027-01-05") === false && e.stayApply("lincoln", "phonics", "this") === false && e.stayUndo("lincoln", "phonics") === false && (e.stayChoose("lincoln", "phonics", "this"), e.get("stayPick") === null) && e.writes.length === 0 && e.overrideCalls.length === 0);
  const h = e.stayHomeHTML();
  ok("not Mom: the rows show, no button of any kind", /Phonics/.test(h) && /2 lessons over/.test(h) && !/<button/.test(h) && !/no goal date yet/.test(h));
}
{
  const e = world({ dry: true });
  ok("dry run: the goal changes on this screen only", e.staySetGoal("lincoln", "math", "2027-01-05") === true && e.currData.subjects.lincoln.math.goalDate === "2027-01-05" && e.writes.length === 0);
}
{
  const e = world();
  ok("goal values: a date, 'none', and cleared", e.staySetGoal("lincoln", "math", "2027-01-05") && e.writes[0].u["subjects/lincoln/math/goalDate"] === "2027-01-05"
    && e.staySetGoal("lincoln", "math", "none") && e.currData.subjects.lincoln.math.goalDate === "none"
    && e.staySetGoal("lincoln", "math", "") && !("goalDate" in e.currData.subjects.lincoln.math) && e.writes[2].u["subjects/lincoln/math/goalDate"] === null
    && e.staySetGoal("lincoln", "math", "next friday") && e.writes[3].u["subjects/lincoln/math/goalDate"] === null);
  ok("an unknown subject writes nothing", e.staySetGoal("lincoln", "nope", "2027-01-05") === false && e.writes.length === 4);
  e.stayGoalPick("lincoln", "math", "end");
  ok("'Goal: <where it ends now>' sets the live end date", e.currData.subjects.lincoln.math.goalDate === "2027-01-05");
}
{
  const e = world();
  let h = e.stayHomeHTML();
  ok("card: header counts, a row per subject with goal · now ends · over", /Stay on track/.test(h) && /3 past their goal/.test(h) && /Goal Dec 30 · now ends Jan 6 · 2 lessons over/.test(h) && /Goal Jan 8 · now ends Jan 11 · 1 lesson over/.test(h));
  ok("card: closed rows show no ways; the no-goal line counts Math", !/One extra/.test(h) && /1 subject has no goal date yet/.test(h));
  e.stayToggle("lincoln", "phonics"); h = e.stayHomeHTML();
  ok("open: the ways, the starred one marked", /One extra this week \(Thu, Dec 17\) → ends Jan 4, still 1 over/.test(h) && /⭐ One extra a week for 2 weeks → ends Dec 30, back on track/.test(h) && /Move the goal date to Jan 6/.test(h));
  ok("nothing is written by looking", e.writes.length === 0 && e.overrideCalls.length === 0);
  e.stayChoose("lincoln", "phonics", "weekly"); h = e.stayHomeHTML();
  ok("a tapped way asks first, naming the days", /Add 2 extra Phonics days to the calendar: <b>Thu, Dec 17, Thu, Dec 24<\/b>\?/.test(h) && /stayApply\('lincoln','phonics','weekly'\)/.test(h) && e.overrideCalls.length === 0);
  e.stayToggle("lincoln", "piano"); h = e.stayHomeHTML();
  ok("a class says there is no day to add", /No free school day to add/.test(h));
  e.stayNoGoalToggle(); h = e.stayHomeHTML();
  ok("no-goal list: Math with where it ends, the one-tap goal, a date box and No goal", /Math/.test(h) && /ends Jan 5 now/.test(h) && /stayGoalPick\('lincoln','math','end'\)/.test(h) && /type="date"/.test(h) && /stayGoalPick\('lincoln','math','none'\)/.test(h));
  ok("the card never uses the shuffle emoji and has no scrolling box of its own", h.indexOf("\u{1F500}") < 0 && !/overflow(-y)?:\s*(auto|scroll)/.test(h));
  const e5 = mkEnv({ currData: { lastEdit: "x", subjects: { lucy: { read: { display: "Reading", planId: "p", pacing: { mode: "timesPerWeek", tpw: 2 }, goalDate: "2027-03-01" } } } }, columns: { "lucy|read": { byDate: { "2026-12-16": { text: "L1" } } } } });
  ok("everything on track and every subject has a goal: no card", e5.stayHomeHTML() === "");
  e5.areaOn = () => false; ok("School off: no card", world().stayHomeHTML() !== "" && (function () { const w = world(); w.areaOn = () => false; return w.stayHomeHTML() === ""; })());
}
{
  const e = world();
  let h = e.stayCardHTML("lincoln", "phonics");
  ok("subject card: the goal box holds her date and says how far past", /value="2026-12-30"/.test(h) && /Now ends Jan 6 — 2 lessons past the goal/.test(h) && /staySetGoal\('lincoln','phonics',this\.value\)/.test(h));
  h = e.stayCardHTML("lincoln", "math");
  ok("subject card, no goal: empty box, what it is for, 'Use that date'", /value=""/.test(h) && /never changes the schedule/.test(h) && /staySetGoal\('lincoln','math','2027-01-05'\)/.test(h));
  ok("subject card: a Finish-by subject says which date is the goal", /Using its Finish-by date \(Jan 8\) as the goal/.test(e.stayCardHTML("lincoln", "latin")));
  ok("subject card: on track", /On track/.test(world().stayCardHTML("lucy", "read")));
  ok("subject card: a daily has no goal box", e.stayCardHTML("lincoln", "typing") === "");
}
{
  // a subject key with a quote cannot break out of the onclick
  const e = mkEnv({ currData: { lastEdit: "x", subjects: { lincoln: { "o'k": { display: "O'K <b>", planId: "p", pacing: { mode: "timesPerWeek", tpw: 2 }, goalDate: "2026-12-16" } } } }, columns: { "lincoln|o'k": { byDate: { "2026-12-16": { text: "a" }, "2026-12-18": { text: "b" } } } }, roster: ["lincoln"] });
  const h = e.stayHomeHTML();
  ok("names are escaped in the card", h.indexOf("O'K <b>") < 0 && h.indexOf("O'K &lt;b&gt;") >= 0 && h.indexOf("stayToggle('lincoln','o\\'k')") >= 0);
}

// ── D. wiring ────────────────────────────────────────────────────────────────────────────
console.log("D. wiring");
{
  ok("Mom's Day ▸ Heads-up draws the card right after the curriculum heads-up", /try\{ h\+=rmWeekHTML\(iso\); \}catch\(e\)\{\}\n\s*try\{ if\(typeof stayHomeHTML==="function"\) h\+=stayHomeHTML\(\); \}catch\(e\)\{\}/.test(src));
  ok("the subject card's Pace section draws the goal box", src.indexOf('if(typeof stayCardHTML==="function") h+=stayCardHTML(K,SK);') >= 0);
  ok("the Add steps ask for a goal date and save it with the subject", src.indexOf("afSet(\\'goalDate\\',this.value)") >= 0 && src.indexOf("staySetGoal(kid,key,afPace.goalDate)") >= 0 && /afPace=\{pages:false,targetDate:"",goalDate:""/.test(src));
  ok("the block writes only through setSchedOverride and targeted curriculum updates (the goal leaf, the stayDays marks)", (code.match(/db\.ref\(/g) || []).length === 2 && (code.match(/db\.ref\("curriculum"\)\.update\(u\)/g) || []).length === 2 && !/\.set\(|\.remove\(/.test(code.replace(/setSchedOverride\(/g, "")));
  ok("every write is behind momHere and the dry-run check", /function staySetGoal\(kid,sk,val\)\{\n\s*if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return false;/.test(code) && /db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)/.test(code) && /function stayApply\(kid,sk,id\)\{\n\s*if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return false;/.test(code));
  ok("the scheduler's own blocks do not mention the goal date", ["// PROJ_START|// PROJ_END", "// RPPAT_START|// RPPAT_END", "// RELAY_START|// RELAY4_START"].every(m => { const [a, b] = m.split("|"); return cut(a, b).indexOf("goalDate") < 0; }) && fnSrc("planMaterialize").indexOf("goalDate") < 0 && fnSrc("generateWeek").indexOf("goalDate") < 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

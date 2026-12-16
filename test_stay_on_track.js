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
  ok("words: move", e.stayWords(p1.options[2]) === "Don\u2019t worry about it \u2014 move the goal date to Dec 28", e.stayWords(p1.options[2]));

  // three over: one extra a week for three weeks is the way that fixes it
  const s3 = []; for (let d = "2026-12-16"; s3.length < 12; d = addD(d, 1)) { const w = dowOf(d); if (w === 1 || w === 3 || w === 5) s3.push(d); }
  const free3 = weekdays("2026-12-16", "2027-01-20").filter(r => s3.indexOf(r.date) < 0).map(r => ({ date: r.date, usedMin: dowOf(r.date) === 2 ? 30 : 60 }));
  const goal3 = s3[s3.length - 4];
  const p3 = e.stayPlan({ slots: s3, goal: goal3, today: "2026-12-15", free: free3 });
  const wk = p3.options.find(o => o.id === "weekly");
  ok("3 over: weekly is offered, one day in each of three weeks", p3.over === 3 && !!wk && wk.dates.length === 3 && new Set(wk.dates.map(d => e._stayMon(d))).size === 3, wk);
  ok("weekly picks each week's lightest day (the Tuesdays; Thursday in the week that has begun)", eq(wk.dates, ["2026-12-17", "2026-12-22", "2026-12-29"]), wk && wk.dates);
  ok("weekly fixes it and is the starred one; this week alone says how many are left", wk.fixes && wk.star && wk.end === goal3 && p3.options[0].id === "this" && !p3.options[0].fixes && p3.options[0].left === 2 && !p3.options[0].star);
  ok("words: weekly + still over", e.stayWords(wk) === "One extra a week for 3 weeks → ends " + e.stayFmt(goal3) + ", back on track" && /then 2 to go$/.test(e.stayWords(p3.options[0])));

  // far over with few weeks left: weekly helps but cannot fix — still starred as the most progress, move stays last
  const p9 = e.stayPlan({ slots: s3, goal: s3[2], today: "2026-12-15", free: free3 });
  const wk9 = p9.options.find(o => o.id === "weekly");
  ok("9 over: weekly takes every week it can and does not claim to fix it", p9.over === 9 && wk9 && !wk9.fixes && wk9.left === 9 - wk9.dates.length && wk9.dates.every(d => d < wk9.end) && p9.options.filter(o => o.star).length === 1 && /^weekly/.test(p9.options.find(o => o.star).id), p9.options);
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
  ok("card: header counts, a row per subject with goal · now ends · over", /Stay on track/.test(h) && /3 to look at/.test(h) && /Goal Dec 30 · now ends Jan 6 · 2 lessons over/.test(h) && /Goal Jan 8 · now ends Jan 11 · 1 lesson over/.test(h));
  ok("card: closed rows show no ways; the no-goal line counts Math", !/One extra/.test(h) && /1 subject has no goal date yet/.test(h));
  e.stayToggle("lincoln", "phonics"); h = e.stayHomeHTML();
  ok("open: the ways, the starred one marked", /One extra this week \(Thu, Dec 17\) → ends Jan 4, then 1 to go/.test(h) && /⭐ One extra a week for 2 weeks → ends Dec 30, back on track/.test(h) && /Don’t worry about it — move the goal date to Jan 6/.test(h), h);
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
  ok("subject card: a Finish-by subject says its Finish-by date is the goal, with no second date box (FINISHGOAL)", /Its Finish-by date \(Jan 8\) is the goal/.test(e.stayCardHTML("lincoln", "latin")) && !/<input/.test(e.stayCardHTML("lincoln", "latin")) && /1 lesson past it/.test(e.stayCardHTML("lincoln", "latin")));
  ok("subject card: on track", /On track/.test(world().stayCardHTML("lucy", "read")));
  ok("subject card: a daily has no goal box", e.stayCardHTML("lincoln", "typing") === "");
}
{
  // a subject key with a quote cannot break out of the onclick
  const e = mkEnv({ currData: { lastEdit: "x", subjects: { lincoln: { "o'k": { display: "O'K <b>", planId: "p", pacing: { mode: "timesPerWeek", tpw: 2 }, goalDate: "2026-12-16" } } } }, columns: { "lincoln|o'k": { byDate: { "2026-12-16": { text: "a" }, "2026-12-18": { text: "b" } } } }, roster: ["lincoln"] });
  const h = e.stayHomeHTML();
  ok("names are escaped in the card", h.indexOf("O'K <b>") < 0 && h.indexOf("O'K &lt;b&gt;") >= 0 && h.indexOf("stayToggle('lincoln','o\\'k')") >= 0);
}

// ── E. round 2: weekend school, double up, two a week, the short list, the cost line ──────
console.log("E. more ways (STAYSAT · STAYMORE · STAYSUN · STAYCOST)");
{
  const e = mkEnv();
  const s1 = ["2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-28"];
  const free1 = [{ date: "2026-12-17", usedMin: 40 }, { date: "2026-12-22", usedMin: 60 }, { date: "2026-12-24", usedMin: 60 }];
  const p = e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: free1, sat: "2026-12-19", sun: "2026-12-20", dbl: "2026-12-16" });
  ok("all the ways, in the order drawn, move last", eq(p.options.map(o => o.id), ["this", "dbl", "sat", "sun", "next", "move"]), p.options.map(o => o.id));
  const by = id => p.options.find(o => o.id === id);
  ok("double up goes on the subject's own next lesson day and gains one lesson", eq(by("dbl").dates, ["2026-12-16"]) && by("dbl").end === "2026-12-23" && by("dbl").fixes);
  ok("Saturday school gains one lesson", eq(by("sat").dates, ["2026-12-19"]) && by("sat").end === "2026-12-23" && by("sat").fixes);
  ok("Sunday school = the Sunday plus one extra weekday the week after, counted as ONE lesson gained", eq(by("sun").dates, ["2026-12-20", "2026-12-22"]) && by("sun").end === "2026-12-23" && by("sun").left === 0);
  ok("exactly one way is starred, and the plain weekday comes first", p.options.filter(o => o.star).length === 1 && by("this").star);
  ok("words: Saturday, Sunday, double up", /^Saturday school this week \(Sat, Dec 19\)/.test(e.stayWords(by("sat"))) && /^Sunday school this week \(Sun, Dec 20\)/.test(e.stayWords(by("sun"))) && /^Double up: two lessons on Wed, Dec 16/.test(e.stayWords(by("dbl"))));
  ok("the short list: the starred way and two more; the rest wait behind More ways", eq(e.stayFirst(p.options), ["this", "dbl", "sat"]));
  ok("the short list never holds move, and leads with the star wherever it is drawn", eq(e.stayFirst([{ id: "this" }, { id: "dbl" }, { id: "sat" }, { id: "weekly", star: true }, { id: "move" }]), ["weekly", "this", "dbl"]));
  // no free weekday next week → no Sunday school (the weekday is what gains the lesson)
  const p2 = e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: [{ date: "2026-12-17", usedMin: 0 }], sun: "2026-12-20" });
  ok("no free day the week after: Sunday school is not offered", !p2.options.some(o => o.id === "sun"));
  ok("a Saturday on or after the last-but-one sitting is not offered", !e.stayPlan({ slots: ["2026-12-16", "2026-12-18", "2026-12-21"], goal: "2026-12-18", today: "2026-12-15", free: [], sat: "2026-12-19" }).options.some(o => o.id === "sat"));
  ok("a class gets no weekend or double-up way", eq(e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", canAdd: false, free: free1, sat: "2026-12-19", sun: "2026-12-20", dbl: "2026-12-16" }).options.map(o => o.id), ["move"]));
  // levels and two a week
  const s3 = []; for (let d = "2026-12-14"; d <= "2027-02-26"; d = addD(d, 1)) { const w = dowOf(d); if (w === 1 || w === 3 || w === 5) s3.push(d); }
  const free3 = []; for (let d = "2026-12-15"; d <= "2027-02-26"; d = addD(d, 1)) { const w = dowOf(d); if (w === 2 || w === 4) free3.push({ date: d, usedMin: w === 2 ? 30 : 60 }); }
  const lv = n => e.stayPlan({ slots: s3.filter(d => d > "2026-12-15"), goal: s3[s3.length - 1 - n], today: "2026-12-15", free: free3 });
  ok("level grows with the lessons over: 1–2 quiet, 3–5 a little more, 6+ the most", lv(1).level === 1 && lv(2).level === 1 && lv(3).level === 2 && lv(5).level === 2 && lv(6).level === 3 && lv(0).level === 0);
  const p6 = lv(6), w1 = p6.options.find(o => o.id === "weekly"), w2 = p6.options.find(o => o.id === "weekly2");
  ok("6 over: two extra a week is offered, two days in a week, six days in all, done in half the weeks", !!w2 && w2.dates.length === 6 && new Set(w2.dates.map(d => e._stayMon(d))).size === 3 && w1.dates.length === 6 && w2.dates[5] < w1.dates[5], w2);
  ok("two a week is not offered under 4 over", !lv(3).options.some(o => o.id === "weekly2"));
  ok("words: two a week", /^Two extra a week — 6 extra days → ends /.test(e.stayWords(w2)), e.stayWords(w2));
  // the cost line
  ok("cost: weeks past the goal, said as a choice", e.stayCost({ name: "Phonics", over: 3, goal: "2026-12-30", end: "2027-01-20" }) === "As things stand, Phonics finishes Jan 20, 3 weeks after the goal. That is fine if it suits you. A little extra now brings it back.", e.stayCost({ name: "Phonics", over: 3, goal: "2026-12-30", end: "2027-01-20" }));
  ok("cost: says when it now runs into summer", /finishes Jun 12, 3 weeks after the goal, which runs into summer\./.test(e.stayCost({ name: "Math", over: 7, goal: "2027-05-22", end: "2027-06-12" })));
  ok("cost: a goal that was already in summer does not say it", !/summer/.test(e.stayCost({ name: "Math", over: 2, goal: "2027-06-10", end: "2027-06-20" })) && /10 days|1 week/.test(e.stayCost({ name: "Math", over: 2, goal: "2027-06-10", end: "2027-06-20" })));
  ok("cost: nothing over → no line; days under a week", e.stayCost({ name: "M", over: 0, goal: "2027-01-01", end: "2027-01-01" }) === "" && /, 2 days after the goal/.test(e.stayCost({ name: "M", over: 1, goal: "2027-01-04", end: "2027-01-06" })));
  ok("cost: no blame words", !/behind|late|missed|fail|should|must/i.test(e.stayCost({ name: "Math", over: 7, goal: "2027-05-22", end: "2027-06-12" })));
}
// the app side: a board, the Saturday switch, the next-lesson door and the Sunday switch, all stubbed
function world2(o) {
  const e = world(o);
  e.satOn = false; e.sunKids = {}; e.placed = []; e.satToggles = 0; e.twsNext = true; e.saved = []; e.stWrites = [];
  e.WK = "weeks/week16"; e.DAYISO = { monday: "2026-12-14", tuesday: "2026-12-15", wednesday: "2026-12-16", thursday: "2026-12-17", friday: "2026-12-18", saturday: "2026-12-19" };
  vm.runInContext("var twsNext=true;", e);
  e.weekData.tasks.push({ id: "ph1", who: "lincoln", subjectKey: "phonics", lid: "L1", day: "wednesday" }, { id: "ph2", who: "lincoln", subjectKey: "phonics", lid: "L2", day: "friday" });
  e.boardWeekIsThisWeek = () => true; e.currWeekNum = () => 16; e._twsDates = () => e.DAYISO; e.fdtIsoOf = dn => e.DAYISO[dn] || ""; e.fdtKidOff = () => false;
  e.effectiveDay = t => t.day; e.mpNextLesson = (k, sk) => (sk === "phonics" ? { id: "ph3", lid: "L3", title: "Lesson 3" } : null);
  e.gwEffectiveConfig = () => ({ saturday: e.satOn });
  e.twsToggleSaturday = () => { e.satToggles++; e.nextSeen = vm.runInContext("twsNext", e); e.satOn = !e.satOn; };
  e._twsSatDailies = () => []; e._twsSatNames = () => ["Typing", "Piano practice"];
  e.nlhPlace = (kid, dn, sk) => { if (e.noPlace) return null; const c = { id: "ph3", who: kid, day: dn, subjectKey: sk, lid: "L3", title: "Lesson 3", momAdded: true }; e.weekData.tasks.push(c); e.placed.push({ kid, dn, sk }); return c; };
  e.sv = (k, v) => e.saved.push(k);
  e.sucOn = k => !!e.sunKids[k]; e.sucSet = () => null;
  e.stWrite = u => { if (!e.mom) return false; e.stWrites.push(u); Object.keys(u).forEach(p => { const k = p.split("/").pop(); if (u[p]) e.sunKids[k] = true; else delete e.sunKids[k]; }); return true; };
  return e;
}
{
  const e = world2();
  const st = e.stayState("lincoln", "phonics");
  ok("on the board week: double up (Wed, its next lesson day), Saturday and Sunday join the ways", eq(st.options.map(o => o.id + ":" + o.dates.join("+")), ["this:2026-12-17", "dbl:2026-12-16", "sat:2026-12-19", "satwk:2026-12-19", "sun:2026-12-20+2026-12-24", "next:2026-12-24", "weekly:2026-12-17+2026-12-24", "move:"]), st.options.map(o => o.id + ":" + o.dates.join("+")));
  e.stayToggle("lincoln", "phonics"); let h = e.stayHomeHTML();
  ok("open row: the cost line, the kind line, three ways, More ways, and move", /As things stand, Phonics finishes Jan 6, 1 week after the goal\./.test(h) && /nothing has to be fixed today/.test(h) && (h.match(/stayChoose\(/g) || []).length === 4 && /More ways/.test(h) && /move the goal date to Jan 6/.test(h) && !/Sunday school/.test(h), (h.match(/stayChoose\(/g) || []).length);
  ok("the starred way is in the short list", /⭐ One extra a week for 2 weeks/.test(h));
  e.stayMoreToggle("lincoln", "phonics"); h = e.stayHomeHTML();
  ok("More ways shows the rest", /Saturday school this week \(Sat, Dec 19\)/.test(h) && /Sunday school this week \(Sun, Dec 20\)/.test(h) && !/More ways/.test(h));
  ok("the row is quiet at 2 over: an outline button that says See the options, no red anywhere", /See the options/.test(h.replace(/Close/, "See the options")) && !/#dc2626|#ef4444|#b91c1c|red/i.test(h));
  e.stayChoose("lincoln", "phonics", "sat"); h = e.stayHomeHTML();
  ok("Saturday asks first and says what switching Saturday on brings", /Add one Phonics lesson on <b>Sat, Dec 19<\/b>\?/.test(h) && /Saturday is switched on for this week, which also puts these on Saturday: Typing, Piano practice\./.test(h) && e.satToggles === 0 && !e.placed.length);
  ok("Saturday Yes: Saturday on for THIS week (not next), the next lesson's card on Saturday", e.stayApply("lincoln", "phonics", "sat") === true && e.satOn && e.satToggles === 1 && e.nextSeen === false && vm.runInContext("twsNext", e) === true && eq(e.placed, [{ kid: "lincoln", dn: "saturday", sk: "phonics" }]) && !e.overrideCalls.length && !e.writes.length);
  h = e.stayHomeHTML();
  ok("it says what it did, with Undo", /Phonics: Saturday school added — Sat, Dec 19 \(Lesson 3\)\./.test(h) && /stayUndo\('lincoln','phonics'\)/.test(h));
  ok("Undo: the card comes off with one targeted remove and Saturday goes back off", e.stayUndo("lincoln", "phonics") === true && !e.weekData.tasks.some(t => t.id === "ph3") && eq(e.writes, [{ p: "weeks/week16/tasks/ph3", op: "remove" }]) && !e.satOn && e.satToggles === 2);
}
{
  const e = world2(); e.satOn = true;
  ok("Saturday already on: the Yes only adds the card; Undo leaves Saturday on and re-lays", e.stayApply("lincoln", "phonics", "sat") && e.satToggles === 0 && e.stayUndo("lincoln", "phonics") && e.satOn && e.satToggles === 0 && e.doors.length === 1);
  e.stayApply("lincoln", "phonics", "sat"); e.checked.ph3 = true;
  ok("a Saturday lesson already checked off stays on Undo", e.stayUndo("lincoln", "phonics") && e.weekData.tasks.some(t => t.id === "ph3") && e.writes.length === 1 && /already checked off/.test(e.toasts.join("|")));
}
{
  const e = world2(); e.noPlace = true;
  ok("no card could be placed: Saturday goes back off and nothing is said to be done", e.stayApply("lincoln", "phonics", "sat") === false && !e.satOn && e.satToggles === 2 && /nothing was added/.test(e.toasts.join("|")));
}
{
  const e = world2({ dry: true });
  e.stayApply("lincoln", "phonics", "sat"); e.stayUndo("lincoln", "phonics");
  ok("dry run: the Saturday Undo sends nothing to the database", e.writes.length === 0);
  const k = world2({ mom: false });
  ok("not Mom: no Saturday, no double up, no Sunday", !k.stayApply("lincoln", "phonics", "sat") && !k.stayApply("lincoln", "phonics", "dbl") && !k.stayApply("lincoln", "phonics", "sun") && !k.placed.length && !k.satToggles && !k.stWrites.length && !k.overrideCalls.length);
}
{
  const e = world2();
  e.stayToggle("lincoln", "phonics"); e.stayChoose("lincoln", "phonics", "dbl");
  let h = e.stayHomeHTML();
  ok("a picked way outside the short list opens More ways by itself, and double up asks first", /Add a second Phonics lesson on <b>Wed, Dec 16<\/b>\?/.test(h));
  ok("double up Yes: the next lesson's card on the subject's own day; Saturday untouched", e.stayApply("lincoln", "phonics", "dbl") && eq(e.placed, [{ kid: "lincoln", dn: "wednesday", sk: "phonics" }]) && e.satToggles === 0 && !e.overrideCalls.length);
  ok("double up Undo: the card comes off, one targeted remove", e.stayUndo("lincoln", "phonics") && !e.weekData.tasks.some(t => t.id === "ph3") && eq(e.writes, [{ p: "weeks/week16/tasks/ph3", op: "remove" }]));
}
{
  const e = world2();
  e.stayToggle("lincoln", "phonics"); e.stayChoose("lincoln", "phonics", "sun");
  const h = e.stayHomeHTML();
  ok("Sunday asks first: the Sunday, the extra weekday, and that it switches Sunday catch-up on for the kid", /Show the next Phonics lesson on <b>Sun, Dec 20<\/b>, and add one extra Phonics day on <b>Thu, Dec 24<\/b>/.test(h) && /This switches on Sunday catch-up for Lincoln/.test(h) && !e.stWrites.length);
  ok("Sunday Yes: the kid's Sunday switch on, a mark on the Sunday and an extra day the week after; no re-lay of this week", e.stayApply("lincoln", "phonics", "sun") && eq(e.stWrites, [{ "config/rules/sundayCatchup/lincoln": true }]) && eq(e.overrideCalls.map(c => c.d), ["2026-12-20", "2026-12-24"]) && e.scheduleOverrides["2026-12-20"].lincoln.added.phonics === true && !e.doors.length && e.writes.length === 1 && eq(e.writes[0].u, { "subjects/lincoln/phonics/stayDays/2026-12-20": true, "subjects/lincoln/phonics/stayDays/2026-12-24": true }));   // STAYDAYS: the one write is the marks
  ok("the Sunday marks read back by date", eq(e.staySunMarks("2026-12-20"), { lincoln: { phonics: 1 } }) && eq(e.staySunMarks("2026-12-24"), {}) && eq(e.staySunMarks("2026-12-27"), {}));
  ok("Sunday Undo: both marks off and the switch back off", e.stayUndo("lincoln", "phonics") && !(e.scheduleOverrides["2026-12-20"].lincoln || {}).added && eq(e.stWrites[1], { "config/rules/sundayCatchup/lincoln": null }) && !e.sunKids.lincoln);
  const f = world2(); f.sunKids.lincoln = true;
  f.stayToggle("lincoln", "phonics"); f.stayChoose("lincoln", "phonics", "sun");
  ok("Sunday already on for the kid: nothing about the switch is said or written, and Undo leaves it on", !/This switches on/.test(f.stayHomeHTML()) && f.stayApply("lincoln", "phonics", "sun") && !f.stWrites.length && f.stayUndo("lincoln", "phonics") && !f.stWrites.length && f.sunKids.lincoln);
}
{
  // SUNDAYCU's own code with the STAYSUN lines: a mark adds one card of that subject for a kid whose Sunday is on — and nothing else changes
  const sun = cut("// SUNDAYCU_START", "// ── the switch (Settings ▸ School Day Times) ──");
  const mk = (marks, on) => {
    const v = { Date, Math, Object, JSON, String, Array, Set, RegExp, console, _todayDay: "sunday", rulesData: { sundayCatchup: on }, archive: {}, scheduleOverrides: marks,
      weekData: { week: "w17", tasks: [
        { id: "a1", who: "lincoln", subjectKey: "phonics", lid: "L3", day: "wednesday", time: "9:00 AM" }, { id: "a0", who: "lincoln", subjectKey: "phonics", lid: "L2", day: "monday", time: "9:00 AM" },
        { id: "m1", who: "lincoln", subjectKey: "math", lid: "M1", day: "monday", time: "10:00 AM" }, { id: "u1", who: "lucy", subjectKey: "phonics", lid: "U1", day: "monday", time: "9:00 AM" }] } };
    v.stTodayIso = () => "2026-12-20"; v.stIsoOk = x => /^\d{4}-\d\d-\d\d$/.test(x); v.calDateForWeekDay = () => "2026-12-21"; v.currWeekNum = () => 17; v.planBacked = () => true;
    v.toMin = t => { const m = /(\d+):(\d+) (AM|PM)/.exec(t); return (+m[1] % 12 + (m[3] === "PM" ? 12 : 0)) * 60 + +m[2]; }; v.lwGap = () => false;
    vm.createContext(v); new vm.Script(sun + "\n" + code.slice(code.indexOf("function staySunMarks("), code.indexOf("// STAYSAT: her \"Yes\"")) + "\nfunction _stayIso(v){ return /^\\d{4}-\\d{2}-\\d{2}$/.test(String(v||\"\")); }").runInContext(v);
    const s = vm.runInContext("sucSet()", v); return s ? Array.from(s).sort() : s;
  };
  const marks = { "2026-12-20": { lincoln: { added: { phonics: true } }, lucy: { added: { phonics: true } } } };
  ok("Sunday: a marked subject shows its earliest card on Sunday, for the kid whose Sunday is on — only that one card", eq(mk(marks, { lincoln: true }), ["a0"]), mk(marks, { lincoln: true }));
  ok("Sunday: no marks → exactly what Sunday catch-up picked before", eq(mk({}, { lincoln: true }), []) && mk({}, {}) === null);
  ok("Sunday: no kid switched on → nothing, marks or not (her 'Catch-up only' switch still rules)", mk(marks, {}) === null);
  ok("the Sunday block carries exactly three tagged STAYSUN lines", (sun.match(/\/\/ 🎯 STAYSUN/g) || []).length === 3);
}

// ── H. FINISHGOAL (Andrew's choice 2026-12-15): Finish by is the goal ─────────────────────────────────────────────
console.log("H. Finish by is the goal");
{
  const e = world(); e.rl = []; e.rlSet = (kid, sk, field, val, relay) => { e.rl.push({ kid, sk, field, val, relay }); const s = e.currData.subjects[kid][sk]; s.pacing[field.split("/")[1]] = val; e.currData.lastEdit = "e" + e.rl.length + "x"; };
  const L = e.currData.subjects.lincoln.latin;
  ok("one date: Finish by wins over a goal date saved on the subject earlier, which is left as it is", (L.goalDate = "2027-02-01", e.stayGoal("lincoln", "latin") === "2027-01-08" && L.goalDate === "2027-02-01"));
  delete L.goalDate;
  ok("a goal date is not saved on a Finish-by subject (no write)", e.staySetGoal("lincoln", "latin", "2027-02-02") === false && L.goalDate === undefined && e.writes.length === 0);
  ok("the card's question says Finish by moves and the pace eases", (e.stayToggle("lincoln", "latin"), e.stayChoose("lincoln", "latin", "move"), /Move Finish by to <b>Jan 11<\/b>\? The app eases the pace to match/.test(e.stayHomeHTML())));
  ok("Yes on 'move' goes through the card's own Finish-by door, once", e.stayApply("lincoln", "latin", "move") === true && eq(e.rl, [{ kid: "lincoln", sk: "latin", field: "pacing/targetDate", val: "2027-01-11", relay: true }]));
  ok("…and writes nothing else: no goalDate leaf, no ➕ day", e.writes.length === 0 && e.overrideCalls.length === 0 && L.goalDate === undefined);
  ok("the goal follows: Finish by is now Jan 11 and the subject is back on track", e.stayGoal("lincoln", "latin") === "2027-01-11" && e.stayState("lincoln", "latin").over === 0);
  ok("the card says so and offers Undo", /Latin: Finish by is now Jan 11/.test(e.stayHomeHTML()) && /stayUndo\('lincoln','latin'\)/.test(e.stayHomeHTML()));
  ok("Undo puts Finish by back through the same door", e.stayUndo("lincoln", "latin") === true && eq(e.rl[1], { kid: "lincoln", sk: "latin", field: "pacing/targetDate", val: "2027-01-08", relay: true }) && e.stayGoal("lincoln", "latin") === "2027-01-08");
}
{
  const e = world(); const S = e.currData.subjects.lincoln;
  S.pagebook = { display: "Page book", planId: "p9", pacing: { mode: "pages", tpw: 3, targetDate: "2027-02-05", pages: { totalPages: 120 } } };
  ok("a page book with a Finish-by date uses it as the goal, and is not listed as 'no goal date yet'", e.stayGoal("lincoln", "pagebook") === "2027-02-05" && !e.stayScan().noGoal.some(g => g.sk === "pagebook"));
  ok("a page book with no Finish-by date is as before (her own goal date, or none)", (delete S.pagebook.pacing.targetDate, e.stayGoal("lincoln", "pagebook") === "" && (S.pagebook.goalDate = "2027-03-03", e.stayGoal("lincoln", "pagebook") === "2027-03-03")));
  ok("an 'until a date' or times-a-week subject never reads a stray targetDate", (S.math.pacing.targetDate = "2027-01-01", e.stayGoal("lincoln", "math") === ""));
  ok("not Mom: 'move' on a Finish-by subject does nothing", (() => { const n = world({ mom: false }); n.rl = []; n.rlSet = () => n.rl.push(1); return n.stayApply("lincoln", "latin", "move") === false && n.rl.length === 0; })());
  ok("no database yet: 'move' on a Finish-by subject does nothing and says nothing was done", (() => { const n = world(); n.rl = []; n.rlSet = () => n.rl.push(1); n.db = null; return n.stayApply("lincoln", "latin", "move") === false && n.rl.length === 0 && !/Finish by is now/.test(n.stayHomeHTML()); })());
  ok("Add steps: with a Finish by typed, no second Goal date box, and no goalDate is saved", /if\(!p\.targetDate\)\{[^\n]*\n\s*h\+=L\("\\u\{1F3AF\} Goal date/.test(src) && src.indexOf("if((afPace||{}).goalDate&&!(afPace||{}).targetDate&&typeof staySetGoal===\"function\") staySetGoal(kid,key,afPace.goalDate);") >= 0);
  ok("the scheduler's own blocks are untouched by this: no stayFinishBy in them", ["// PROJ_START|// PROJ_END", "// PGAUTO_START|// PGAUTO_END", "// REPROJ_START|// REPROJ_END"].every(p => { const [x, y] = p.split("|"); const i = src.indexOf(x), j = src.indexOf(y); return i >= 0 && j > i && !/stayFinishBy|goalDate/.test(src.slice(i, j)); }));
}

// ── F. Saturday school every week (STAYSATWK) ─────────────────────────────────────────────
console.log("F. Saturday school every week (STAYSATWK)");
{
  const e = mkEnv();
  const s1 = ["2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-28", "2026-12-30"];
  const p = e.stayPlan({ slots: s1, goal: "2026-12-21", today: "2026-12-15", free: [], sat: "2026-12-19" });
  const w = p.options.find(o => o.id === "satwk");
  ok("3 over with a Saturday: every-week is offered right after Saturday, never starred, never claims a date", eq(p.options.map(o => o.id), ["sat", "satwk", "move"]) && w.weeks === 3 && !w.star && !w.fixes && eq(w.dates, ["2026-12-19"]));
  ok("words: every week", e.stayWords(w) === "Saturday school every week — one lesson each Saturday, about 3 weeks to catch up", e.stayWords(w));
  ok("1 over: one Saturday is enough, every-week is not offered", !e.stayPlan({ slots: s1, goal: "2026-12-28", today: "2026-12-15", free: [], sat: "2026-12-19" }).options.some(o => o.id === "satwk"));
  ok("already on: not offered again", !e.stayPlan({ slots: s1, goal: "2026-12-21", today: "2026-12-15", free: [], sat: "2026-12-19", satwk: true }).options.some(o => o.id === "satwk"));
  ok("no Saturday to use: not offered", !e.stayPlan({ slots: s1, goal: "2026-12-21", today: "2026-12-15", free: [] }).options.some(o => o.id === "satwk"));
}
{
  const e = world2();
  e.stayToggle("lincoln", "phonics"); e.stayChoose("lincoln", "phonics", "satwk");
  let h = e.stayHomeHTML();
  ok("every week asks first: this Saturday, each week until back on track, asks each week, can stop", /Add one Phonics lesson on <b>Sat, Dec 19<\/b>, and keep Saturday school going each week until Phonics is back on track\?/.test(h) && /Each new week this card asks before adding/.test(h) && !e.placed.length && !e.writes.length);
  ok("Yes: this week's Saturday lesson and ONE leaf, targeted", e.stayApply("lincoln", "phonics", "satwk") === true && eq(e.placed, [{ kid: "lincoln", dn: "saturday", sk: "phonics" }]) && e.satOn && e.currData.subjects.lincoln.phonics.staySat === true &&
    e.writes.length === 1 && e.writes[0].p === "curriculum" && e.writes[0].op === "update" && eq(Object.keys(e.writes[0].u).sort(), ["lastEdit", "subjects/lincoln/phonics/staySat"]) && e.writes[0].u["subjects/lincoln/phonics/staySat"] === true, e.writes);
  h = e.stayHomeHTML();
  ok("it says so, with Undo; the weekly line shows the lesson is on Saturday and offers Stop", /Saturday school is on every week, and this week’s lesson is added — Sat, Dec 19/.test(h) && /has its Saturday lesson this week\./.test(h) && /staySatWkStop\('lincoln','phonics'\)/.test(h) && !/staySatWkAdd\(/.test(h));
  ok("the every-week way is not offered while it is on", !e.stayState("lincoln", "phonics").options.some(o => o.id === "satwk"));
  ok("Undo: the leaf goes (null), the card comes off, Saturday back off", e.stayUndo("lincoln", "phonics") && e.currData.subjects.lincoln.phonics.staySat === undefined && e.writes.some(w => w.u && w.u["subjects/lincoln/phonics/staySat"] === null) && e.writes.some(w => w.op === "remove" && w.p === "weeks/week16/tasks/ph3") && !e.satOn);
}
{
  // a later week: the choice is on, the board's Saturday has no Phonics yet
  const e = world2(); e.currData.subjects.lincoln.phonics.staySat = true;
  let h = e.stayHomeHTML();
  ok("a new week: one line asks to add this week's Saturday lesson, with Add it and Stop Saturdays; nothing is placed by looking", /Saturday school: add this week’s lesson \(Sat, Dec 19\)\? It is fine to skip a week\./.test(h) && /staySatWkAdd\('lincoln','phonics'\)/.test(h) && /Stop Saturdays/.test(h) && !e.placed.length && !e.writes.length && !e.satToggles);
  ok("Add it: Saturday on for this week and the next lesson's card there, with Undo", e.staySatWkAdd("lincoln", "phonics") === true && e.satOn && eq(e.placed, [{ kid: "lincoln", dn: "saturday", sk: "phonics" }]) && /stayUndo\('lincoln','phonics'\)/.test(e.stayHomeHTML()));
  ok("a second tap adds nothing more", e.staySatWkAdd("lincoln", "phonics") === false && e.placed.length === 1);
  ok("Undo of the week's lesson keeps the standing choice", e.stayUndo("lincoln", "phonics") && e.currData.subjects.lincoln.phonics.staySat === true && !e.weekData.tasks.some(t => t.id === "ph3"));
  ok("Stop Saturdays: the leaf goes, the line goes", e.staySatWkStop("lincoln", "phonics") && e.currData.subjects.lincoln.phonics.staySat === undefined && !/Saturday school/.test(e.stayHomeHTML().replace(/Saturday school this week|Saturday school every week/g, "")));
}
{
  const e = world2(); e.currData.subjects.lucy.read.staySat = true;   // Reading is on track
  const h = e.stayHomeHTML();
  ok("back on track: the line says so and only offers to stop", /<b>Reading<\/b> is back on track\. Saturday school can stop whenever you like\./.test(h) && /staySatWkStop\('lucy','read'\)/.test(h) && !/staySatWkAdd\('lucy'/.test(h));
  const k = world2({ mom: false }); k.currData.subjects.lincoln.phonics.staySat = true;
  ok("not Mom: the line shows with no buttons, and neither tap does anything", /Saturday school: add this week/.test(k.stayHomeHTML()) && !/staySatWk(Add|Stop)\(/.test(k.stayHomeHTML()) && !k.staySatWkAdd("lincoln", "phonics") && !k.staySatWkStop("lincoln", "phonics") && k.currData.subjects.lincoln.phonics.staySat === true && !k.placed.length);
  const d = world2({ dry: true }); d.stayApply("lincoln", "phonics", "satwk"); d.staySatWkStop("lincoln", "phonics");
  ok("dry run: the leaf is never sent", d.writes.length === 0);
  ok("the scheduler never reads the leaf", (src.match(/staySat\b/g) || []).length === (code.match(/staySat\b/g) || []).length);
}

// ── G. a longer school day (STAYLONG) ─────────────────────────────────────────────────────
console.log("G. a longer school day (STAYLONG)");
{
  const e = mkEnv();
  const s1 = ["2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23", "2026-12-28"];
  const p = e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: [], full: ["2026-12-14", "2026-12-17", "2026-12-22", "2026-12-24", "2026-12-29", "2026-12-18"], longMin: 20 });
  const L = p.options.find(o => o.id === "longer");
  ok("full days before the last-but-one sitting count; past days, its own days and later days do not", !!L && L.opens === 2 && L.min === 20 && !L.star && !L.fixes && eq(p.options.map(o => o.id), ["longer", "move"]), L);
  ok("words: a longer day", e.stayWords(L) === "A longer school day — 20 more minutes makes room on 2 more days" && /on 1 more day$/.test(e.stayWords(Object.assign({}, L, { opens: 1 }))), e.stayWords(L));
  ok("no full day in the way, or no minutes given: not offered", !e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: [], full: [], longMin: 20 }).options.some(o => o.id === "longer") && !e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", free: [], full: ["2026-12-17"] }).options.some(o => o.id === "longer"));
  ok("a class is never offered a longer day", !e.stayPlan({ slots: s1, goal: "2026-12-23", today: "2026-12-15", canAdd: false, full: ["2026-12-17"], longMin: 20 }).options.some(o => o.id === "longer"));
}
function world3(o) {
  o = o || {};
  const e = world(Object.assign({ dayCap: o.cap === undefined ? 100 : o.cap }, o));
  e.rulesData = { schoolDay: o.schoolDay || {} }; e.stWrites = []; if (o.own) e.currData.dayCap = { lincoln: o.own };
  e.toMin = t => { const m = /^(\d+):(\d+) (AM|PM)$/.exec(String(t)); return m ? (+m[1] % 12 + (m[3] === "PM" ? 12 : 0)) * 60 + +m[2] : null; };
  e.fromMin = m => { let h = Math.floor(m / 60); const mn = m % 60, ap = h >= 12 ? "PM" : "AM"; if (h === 0) h = 12; else if (h > 12) h -= 12; return h + ":" + String(mn).padStart(2, "0") + " " + ap; };
  e.cbDayCapDefault = () => (e.toMin(e.rulesData.schoolDay.defaultEnd || "4:15 PM") - 600) - 60;   // 10:00 start, an hour's lunch
  e.cbDayCap = () => (e.currData.dayCap || {}).lincoln || e.cbDayCapDefault();
  e.stWrite = u => { if (!e.mom) return false; e.stWrites.push(JSON.parse(JSON.stringify(u))); if (e.dry) return true;
    Object.keys(u).forEach(p => { if (p === "curriculum/dayCap/lincoln") { if (u[p] == null) { delete (e.currData.dayCap || {}).lincoln; } else { (e.currData.dayCap = e.currData.dayCap || {}).lincoln = u[p]; } }
      if (p === "config/rules/schoolDay/defaultEnd") { if (u[p] == null) delete e.rulesData.schoolDay.defaultEnd; else e.rulesData.schoolDay.defaultEnd = u[p]; } }); return true; };
  e._rlwKidPairs = k => [{ kid: k, sk: "phonics" }, { kid: k, sk: "math" }]; e._rlwWas = p => ({ p, was: (e.currData.dayCap || {}).lincoln });
  return e;
}
{
  // Lincoln has her own limit of 65 minutes a day; Phonics is 20 → Thu Dec 17 (50 used) is full, Dec 24 (45) fits
  const e = world3({ own: 65 });
  const st = e.stayState("lincoln", "phonics"); const L = st.options.find(o => o.id === "longer");
  ok("her own limit makes days full: a longer day is offered and counts them", !!L && L.opens >= 1 && L.min === 20, st.options.map(o => o.id + ":" + (o.opens || "")));
  ok("her own limit, and the longer day still fits inside school hours: only her limit would change", eq(e.stayLongInfo("lincoln", "phonics"), { min: 20, capWas: 65, capNew: 85, endWas: "", endNew: "" }), e.stayLongInfo("lincoln", "phonics"));
  e.stayToggle("lincoln", "phonics"); e.stayChoose("lincoln", "phonics", "longer");
  let h = e.stayHomeHTML();
  ok("it asks first and says nothing changes for anyone else", /Let Lincoln’s school day hold <b>20 more minutes<\/b> of lessons\? School still ends at the same time, and nothing changes for anyone else\./.test(h) && /It adds no lesson by itself/.test(h) && !e.stWrites.length);
  ok("Yes: ONE targeted write of her limit (+ lastEdit), the kid's week re-laid with Undo, no lesson added", e.stayApply("lincoln", "phonics", "longer") === true && e.stWrites.length === 1 && e.stWrites[0]["curriculum/dayCap/lincoln"] === 85 && eq(Object.keys(e.stWrites[0]).sort(), ["curriculum/dayCap/lincoln", "curriculum/lastEdit"]) && e.doors.length === 1 && e.doors[0].pairs.length === 2 && e.doors[0].undo.length === 1 && !e.overrideCalls.length && !e.writes.length);
  h = e.stayHomeHTML();
  ok("the row stays open, it says what changed, with Undo", /Lincoln’s day holds 20 more minutes\. Any day that opened up is in Phonics’s options now\./.test(h) && /stayUndo\('lincoln','phonics'\)/.test(h) && /stayChoose\('lincoln','phonics'/.test(h));
  ok("Undo: her limit is back to 65", e.stayUndo("lincoln", "phonics") && e.stWrites[1]["curriculum/dayCap/lincoln"] === 65 && e.currData.dayCap.lincoln === 65 && e.doors.length === 2);
}
{
  // no limit of her own: the day is the school day (10:00–4:15 less lunch = 315). Make the days full with a low school end instead.
  const e = world3({ schoolDay: { defaultEnd: "12:05 PM" } });   // 65 minutes a day
  ok("no limit of her own: the school day's end would move, by the lesson's minutes", eq(e.stayLongInfo("lincoln", "phonics"), { min: 20, capWas: 0, capNew: 0, endWas: "12:05 PM", endNew: "12:25 PM", endFrom: "12:05 PM" }), e.stayLongInfo("lincoln", "phonics"));
  e.stayToggle("lincoln", "phonics"); e.stayChoose("lincoln", "phonics", "longer");
  ok("it asks first and says it is every school day for the whole family", /Move the end of the school day from <b>12:05 PM<\/b> to <b>12:25 PM<\/b>\? That is every school day, for the whole family/.test(e.stayHomeHTML()));
  ok("Yes: ONE targeted write of Settings' School ends; her limit untouched", e.stayApply("lincoln", "phonics", "longer") && eq(e.stWrites, [{ "config/rules/schoolDay/defaultEnd": "12:25 PM" }]) && /School now ends at 12:25 PM\./.test(e.stayHomeHTML()));
  ok("Undo: School ends is back", e.stayUndo("lincoln", "phonics") && eq(e.stWrites[1], { "config/rules/schoolDay/defaultEnd": "12:05 PM" }));
  const f = world3({});   // Settings never set: the default 4:15 PM
  f.rulesData.schoolDay = {};
  ok("a default never set in Settings: 4:15 → 4:35, and Undo clears the leaf again", f.stayLongInfo("lincoln", "phonics").endNew === "4:35 PM" && f.stayLongInfo("lincoln", "phonics").endWas === "");
  const g = world3({ own: 400 });   // her own limit is already the whole day and more
  ok("her own limit at or past the school day: both rise together", eq([g.stayLongInfo("lincoln", "phonics").capNew, g.stayLongInfo("lincoln", "phonics").endNew], [420, "4:35 PM"]));
  const late = world3({ schoolDay: { defaultEnd: "5:50 PM" } });
  ok("never past 6:00 PM: not offered", late.stayLongInfo("lincoln", "phonics") === null && !late.stayState("lincoln", "phonics").options.some(o => o.id === "longer"));
}
{
  const k = world3({ own: 65, mom: false });
  ok("not Mom: nothing is written", !k.stayApply("lincoln", "phonics", "longer") && !k.stWrites.length);
  ok("STAYLONG writes only through stWrite (no database call of its own)", !/db\.ref/.test(code.slice(code.indexOf("function stayLongInfo("), code.indexOf("// STAYSATWK: the standing choice"))));
  ok("the scheduler's own code is not touched: no STAYLONG name outside the block", (src.match(/stayLong|STAYLONG/g) || []).length === (code.match(/stayLong|STAYLONG/g) || []).length);
}

// ── D. wiring ────────────────────────────────────────────────────────────────────────────
console.log("D. wiring");
{
  ok("Mom's Day ▸ Heads-up draws the card right after the curriculum heads-up", /try\{ h\+=rmWeekHTML\(iso\); \}catch\(e\)\{\}\n\s*try\{ if\(typeof stayHomeHTML==="function"\) h\+=stayHomeHTML\(\); \}catch\(e\)\{\}/.test(src));
  ok("the subject card's Pace section draws the goal box", src.indexOf('if(typeof stayCardHTML==="function") h+=stayCardHTML(K,SK);') >= 0);
  ok("the Add steps ask for a goal date and save it with the subject", src.indexOf("afSet(\\'goalDate\\',this.value)") >= 0 && src.indexOf("staySetGoal(kid,key,afPace.goalDate)") >= 0 && /afPace=\{pages:false,targetDate:"",goalDate:""/.test(src));
  ok("the block writes only through setSchedOverride, stWrite (the Sunday switch), targeted curriculum updates (the goal leaf, the stayDays marks, the staySat leaf) and one card remove (Undo of a Saturday or doubled lesson)", (code.match(/db\.ref\(/g) || []).length === 4 && (code.match(/db\.ref\("curriculum"\)\.update\(u\)/g) || []).length === 3 && code.indexOf('db.ref(WK+"/tasks/"+r.card).remove()') >= 0 && !/\.set\(/.test(code.replace(/setSchedOverride\(/g, "")) && (code.match(/\.remove\(/g) || []).length === 1);
  ok("every write is behind momHere and the dry-run check", /function staySetGoal\(kid,sk,val\)\{\n\s*if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return false;/.test(code) && /db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)/.test(code) && /function stayApply\(kid,sk,id\)\{\n\s*if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return false;/.test(code));
  ok("the scheduler's own blocks do not mention the goal date", ["// PROJ_START|// PROJ_END", "// RPPAT_START|// RPPAT_END", "// RELAY_START|// RELAY4_START"].every(m => { const [a, b] = m.split("|"); return cut(a, b).indexOf("goalDate") < 0; }) && fnSrc("planMaterialize").indexOf("goalDate") < 0 && fnSrc("generateWeek").indexOf("goalDate") < 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

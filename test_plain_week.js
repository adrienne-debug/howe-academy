/*
 * 🗓 PLAINWEEK, step 1 (asked 2026-12-24: "build steps 1 to 4" of the plan "Practice week without lessons") — a PIN, no app change.
 * A family that uses only the notebooks and the drills (summer practice, children in a school, unschooling) has no
 * lessons-in-order subject, so nothing ever writes a row into its plan, and the app builds no school week. The plan for the fix
 * stands on one fact of the app as it is today: a week exists when the plan holds DATED ROWS, with or without a lesson in them
 * (the Builder already writes such empty rows to keep a grid continuous). The later steps only lay those rows; they change no
 * line of the scheduler. This file pins that fact, so a change that breaks it fails here first.
 *
 * The WHOLE app runs in the demo-week sandbox (test_fixtures/demo_week_sandbox.js: a pretend database in memory, one virtual
 * clock; nothing leaves the computer). The family is the synthetic living_demo_family.json.
 *
 *   A. today's fault: daily subjects and NO rows — no week number, no week, in three minutes
 *   B. the same family with EMPTY dated rows ({week,date} and nothing else): the unchanged app builds week 1 by itself
 *   C. the cards of that week: every child, only on the rows' dates, only daily subjects, Morning Notebook first, Closing last
 *   D. past the last row there is no week (why the rows will have to be kept topped up)
 *   E. a family already going has a child with empty rows today (the shape is not new)
 *
 *   run:  node test_plain_week.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const INDEX = path.join(__dirname, "index.html");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } }
const ms = (y, m, d, h, mi) => new Date(y, m - 1, d, h || 0, mi || 0, 30).getTime();
const KIDS = Object.keys(FX.db.curriculum.subjects);
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday"];

// the practice-only family: every lessons-in-order subject gone; rows = "empty" (a date and a week label) or "none"
function practiceTree(rows) {
  const tree = JSON.parse(JSON.stringify(FX.db)), c = tree.curriculum;
  KIDS.forEach(k => { Object.keys(c.subjects[k]).forEach(sk => { if (c.subjects[k][sk].tracking !== "daily") delete c.subjects[k][sk]; }); });
  if (rows === "none") { delete c.lessons; delete c.weekDays; }
  else KIDS.forEach(k => { Object.keys(c.lessons[k]).forEach(dn => { const r = c.lessons[k][dn]; if (r) c.lessons[k][dn] = { week: r.week, date: r.date }; }); });
  return tree;
}
function world(tree) {
  const clock = S.makeClock(ms(2026, 11, 9, 9, 5)); clock.boot = clock.now;   // Monday of the demo grid's week 1, school has started
  const sched = S.makeScheduler(clock), db = S.makeDb(tree, clock, sched);
  const A = S.bootDevice({ name: "mom", dev: "devA", db, clock, sched, family: FX.family, indexPath: INDEX }); A.momOn();
  return { clock, sched, db, A, flush: async (msAhead) => { await sched.run(clock.now + msAhead); } };
}
const tasksOf = db => Object.values(db.get("week1/tasks") || {});
const mins = t => { const m = /^(\d+):(\d+)\s*(AM|PM)$/i.exec(String(t || "").trim()); if (!m) return null; let h = parseInt(m[1], 10) % 12; if (/pm/i.test(m[3])) h += 12; return h * 60 + parseInt(m[2], 10); };

(async () => {
  // ── A. today's fault ──
  {
    const tree = practiceTree("none"), W = world(tree); await W.flush(180000);
    ok("A premise: the family has daily subjects for every child and no row in its plan",
      KIDS.every(k => Object.keys(tree.curriculum.subjects[k]).length >= 2) && !tree.curriculum.lessons && !tree.curriculum.weekDays);
    ok("A: today is in no week, and no week was built in three minutes",
      W.A.fn("weekNumForDate")(W.A.fn("_todayStr")()) == null && !tasksOf(W.db).length && !W.db.get("ha_active_wk"), { wk: W.db.get("ha_active_wk"), n: tasksOf(W.db).length });
  }
  // ── B, C, D. empty dated rows ──
  {
    const tree = practiceTree("empty"), W = world(tree);
    const cells = []; KIDS.forEach(k => Object.values(tree.curriculum.lessons[k]).forEach(r => { if (r) Object.keys(r).forEach(f => { if (f !== "week" && f !== "date") cells.push(k + "/" + f); }); }));
    ok("B premise: every row is a date and a week label, nothing else; no lessons-in-order subject is left",
      !cells.length && KIDS.every(k => Object.values(tree.curriculum.subjects[k]).every(s => s.tracking === "daily")), cells.slice(0, 5));
    await W.flush(180000);
    const T = tasksOf(W.db), meta = W.db.get("week1/meta") || {};
    ok("B: today is in week 1 and the week built itself — ha_active_wk = week1, cards on the board", W.A.fn("weekNumForDate")(W.A.fn("_todayStr")()) === 1 && W.db.get("ha_active_wk") === "week1" && T.length > 20, { wk: W.db.get("ha_active_wk"), n: T.length });
    ok("B: the week carries its real dates, Monday November 9 to Friday November 13", meta.dates && meta.dates.monday === "November 9" && meta.dates.friday === "November 13" && !meta.dates.saturday, meta.dates);
    ok("B: the device shows the same week", W.A.tasks().length === T.length, [W.A.tasks().length, T.length]);

    const kidOf = t => t.kid || t.child || t.who || t.student || null;
    const named = T.filter(t => KIDS.indexOf(kidOf(t)) >= 0);
    ok("C: every card belongs to a child of the family", named.length === T.length && T.length > 0, T.slice(0, 1));
    ok("C: every child has cards on each of the five days", KIDS.every(k => DAYS.every(d => T.some(t => kidOf(t) === k && t.day === d))),
      KIDS.map(k => k + ":" + DAYS.filter(d => T.some(t => kidOf(t) === k && t.day === d)).length));
    ok("C: no card on a day with no row (Saturday, Sunday)", !T.some(t => DAYS.indexOf(t.day) < 0), T.filter(t => DAYS.indexOf(t.day) < 0).slice(0, 2));
    const txt = t => [t.subject, t.label, t.title, t.name, t.text].filter(Boolean).join(" ");
    const lessonNames = /Math|Spelling|Science|History|Phonics|German|\bArt\b/;
    ok("C: only daily things are on the week — no card of a lessons-in-order subject", !T.some(t => lessonNames.test(txt(t))), T.filter(t => lessonNames.test(txt(t))).map(txt).slice(0, 3));
    let order = true, seen = 0; const bad = [];
    KIDS.forEach(k => DAYS.forEach(d => {
      const day = T.filter(t => kidOf(t) === k && t.day === d && mins(t.time) != null).sort((a, b) => mins(a.time) - mins(b.time));
      if (day.length < 2) return; seen++;
      // a child in a morning-and-afternoon split has two notebooks; the first card is a Morning Notebook and the last a Closing one either way
      if (!/Morning Notebook/.test(txt(day[0])) || !/Closing Notebook/.test(txt(day[day.length - 1]))) { order = false; bad.push(k + " " + d + ": " + day.map(t => t.time + " " + txt(t)).join(" | ")); }
    }));
    ok("C: each child's day starts with the Morning Notebook and ends with the Closing Notebook", order && seen >= KIDS.length * 4, bad.slice(0, 2).concat([seen]));

    const rows = Object.values(tree.curriculum.lessons[KIDS[0]]).filter(Boolean).map(r => r.date).sort(), last = rows[rows.length - 1];
    const d = new Date(last + "T12:00:00"); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
    const nextMon = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    ok("D: the last row's own date is in a week; the Monday after it is in none", W.A.fn("weekNumForDate")(last) > 1 && W.A.fn("weekNumForDate")(nextMon) == null, [last, nextMon, W.A.fn("weekNumForDate")(nextMon)]);
  }
  // ── E. a family already going ──
  {
    const L = FX.db.curriculum.lessons, emptyKid = KIDS.filter(k => Object.values(L[k]).every(r => !r || Object.keys(r).every(f => f === "week" || f === "date")));
    ok("E premise: the demo family as it is has a child whose rows are all empty, beside children with lessons", emptyKid.length >= 1 && emptyKid.length < KIDS.length, emptyKid);
    const W = world(JSON.parse(JSON.stringify(FX.db))); await W.flush(120000);
    const T = tasksOf(W.db), kidOf = t => t.kid || t.child || t.who || t.student || null;
    ok("E: that child gets a card on each of the five days of the family's week", T.length > 20 && emptyKid.every(k => DAYS.every(dd => T.some(t => kidOf(t) === k && t.day === dd))), T.length);
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

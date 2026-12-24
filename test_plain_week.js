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
 *   Step 2 (PLAINWEEK, the same ask): Mom's "Start our school weeks" card lays those rows.
 *   F. the block   G. the rows by hand   H. Mom taps: one write, the week builds itself, the next week too
 *   I. her own picks, the refusals, the practice run   J. a family already going: nothing shows, the same week card for card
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
  // ════ step 2: PLAINWEEK — Mom's "Start our school weeks" card lays the rows ════
  const src = fs.readFileSync(INDEX, "utf8");
  const a = src.indexOf("// PLAINWEEK_START"), b = src.indexOf("// PLAINWEEK_END");
  const blk = src.slice(a, b), code = blk.replace(/^\/\/.*$/gm, "");
  // ── F. the block ──
  ok("F: one PLAINWEEK block, right after NBFIRSTWEEK", a > 0 && b > a && src.indexOf("// PLAINWEEK_START", a + 1) < 0 && src.slice(0, a).endsWith("// NBFIRSTWEEK_END\n"));
  ok("F: ONE write in the block — a multi-path update under curriculum, behind db and the dry-run check", (code.match(/db\.ref\(/g) || []).length === 1 && /if\(!db\|\|_dryRun\(\)\)\{[^}]*\}[^\n]*return say\(/.test(code) && /db\.ref\("curriculum"\)\.update\(up\)/.test(code) && !/\.set\(|\.remove\(|\.transaction\(/.test(code));
  ok("F: it builds nothing itself and names no scheduler function", !/autoGenerateWeekIfNeeded|generateWeek\(|gwCommit|_abBuild|fwaAsk|reprojectSubjectWeek|relayWeek|dayRollCheck|MOMLOOP|DAYSTART|SCHOOLEND|REPROJ/.test(code));
  ok("F: Mom only, never a household, only while the plan has no week and no dated row", /if\(!momHere\(\)\) return false/.test(code) && /HA_HOUSEHOLD\) return false/.test(code) && /_maxPlanWeek\(\)!==0\) return false/.test(code) && /pwKids\(\)\.some\(pwKidHasRows\)\) return false/.test(code));
  ok("F: every tap checks pwShow first", ["pwSetStart", "pwToggle", "pwGo"].every(f => new RegExp("function " + f + "\\([^)]*\\)\\{[^]{0,160}?pwShow\\(\\)").test(code)));
  ok("F: it hooks in by wrapping Mom's Day's heads-up and the set-up row; no other line of the app names it", /const pwMomDay0=saMomDayHtml;\nsaMomDayHtml=function\(\)/.test(code) && /const pwSetupRow0=nbSetupRowHtml;\nnbSetupRowHtml=function\(kid\)/.test(code) && !/\b(pwShow|pwGo|pwPlan|pwMomDayHtml|pwNbLineHtml|pwToggle|pwSetStart|pwHasDaily|PW_WEEKS|PW_DAYS|plainWeeks)\b/.test(src.slice(0, a) + src.slice(b)));
  ok("F: no kid or family name in the block's code, and not the name of the spelling setting", !/lincoln|ellis|lucy|julian|howe|dewalt|burris/i.test(code) && !/Practice Week/i.test(blk));
  const FXO = require(path.join(__dirname, "test_fixtures", "plain_week_out.js"));
  ok("F: the fixture takes the block out whole and leaves a tree without it alone", FXO.out(src) === src.slice(0, a) + src.slice(b + "// PLAINWEEK_END\n".length) && FXO.out(FXO.out(src)) === FXO.out(src) && typeof FXO.controlChain === "string");

  // ── G. the rows, worked out by hand ──
  {
    const W = world(practiceTree("none")); await W.flush(60000);
    const plan = W.A.fn("pwPlan"), mon = W.A.fn("pwMonday");
    ok("G: the week's Monday — a Wednesday goes back, a Saturday goes back, a Sunday belongs to the coming week", mon("2026-11-11") === "2026-11-09" && mon("2026-11-14") === "2026-11-09" && mon("2026-11-15") === "2026-11-16" && mon("2026-11-09") === "2026-11-09" && mon("x") == null);
    const p = plan("2026-11-11", ["fri", "mon", "wed"], 2, ["a", "b"], k => k === "b");
    ok("G: Mon/Wed/Fri for two weeks = six rows, numbered in date order, week labels Wk 1 and Wk 2",
      JSON.stringify(p.rows.a) === JSON.stringify({ 1: { week: "Wk 1", date: "2026-11-09" }, 2: { week: "Wk 1", date: "2026-11-11" }, 3: { week: "Wk 1", date: "2026-11-13" }, 4: { week: "Wk 2", date: "2026-11-16" }, 5: { week: "Wk 2", date: "2026-11-18" }, 6: { week: "Wk 2", date: "2026-11-20" } })
      && JSON.stringify(p.weekDays.a) === JSON.stringify({ "Wk 1": [1, 2, 3], "Wk 2": [4, 5, 6] }), p.rows.a);
    ok("G: a child who already has school days is left alone; every path is a row or a week label of the other child",
      !p.rows.b && JSON.stringify(p.kids) === '["a"]' && Object.keys(p.up).length === 8 && Object.keys(p.up).every(k => /^lessons\/a\/\d+$|^weekDays\/a\/Wk \d+$/.test(k)), Object.keys(p.up));
    ok("G: no days picked, or no date = nothing to write", !Object.keys(plan("2026-11-09", [], 2, ["a"]).up).length && !Object.keys(plan("", ["mon"], 2, ["a"]).up).length);
    ok("G: a row over the clocks changing keeps its weekday (26 weeks from November cross March)", (() => { const q = plan("2026-11-09", ["mon"], 26, ["a"]); return Object.values(q.rows.a).every(r => new Date(r.date + "T12:00:00").getDay() === 1) && q.days === 26; })());
  }
  // ── H. Mom taps: one write, and the week builds itself ──
  {
    const tree = practiceTree("none"), W = world(tree), B = S.bootDevice({ name: "kid", dev: "devB", db: W.db, clock: W.clock, sched: W.sched, family: FX.family, indexPath: INDEX });
    await W.flush(60000);
    ok("H premise: no week, and the card shows to Mom only", !W.db.get("ha_active_wk") && W.A.fn("pwShow")() === true && B.fn("pwShow")() === false);
    const html = W.A.fn("saMomDayHtml")();
    ok("H: Mom's Day carries the card — its name, the first Monday (this week's), Mon to Fri lit, the button", /id="pw-card"/.test(html) && /Start our school weeks/.test(html) && /value="2026-11-09"/.test(html) && /Week 1 starts Monday, November 9\./.test(html) && (html.match(/background:#4338ca;color:#fff;border-radius:16px/g) || []).length === 5 && /onclick="pwGo\(\)"/.test(html), html.slice(0, 300));
    ok("H: the kid's device gets no card, and no line on its Notebook tab", B.fn("pwMomDayHtml")() === "" && B.fn("pwNbLineHtml")(KIDS[0]) === "");
    ok("H: the Notebook tab's note says where the card is", /Start your school weeks in Mom’s Day/.test(W.A.fn("pwNbLineHtml")(KIDS[0])));
    const mark = W.db.log.length;
    ok("H: the tap says yes", W.A.fn("pwGo")() === true);
    const ws0 = W.db.writesSince(mark);
    ok("H: at the tap, ONE write: an update on curriculum", ws0.length === 1 && ws0[0].op === "update" && ws0[0].path === "curriculum", ws0.map(w => w.op + " " + w.path));
    const keys = (ws0[0] && ws0[0].keys) || [];
    ok("H: its paths are rows, week labels, the record and the edit stamp — 26 weeks × 5 days for each of the four children",
      keys.length === 4 * (130 + 26) + 2 && keys.every(k => /^lessons\/[a-z_]+\/\d+$|^weekDays\/[a-z_]+\/Wk \d+$|^plainWeeks$|^lastEdit$/.test(k)), [keys.length, keys.filter(k => !/^lessons\/|^weekDays\//.test(k))]);
    await W.flush(60000);
    const c = W.db.get("curriculum");
    ok("H: the subjects are untouched and the record is saved", JSON.stringify(c.subjects) === JSON.stringify(tree.curriculum.subjects) && c.plainWeeks && c.plainWeeks.on === true && c.plainWeeks.start === "2026-11-09" && JSON.stringify(c.plainWeeks.days) === '["mon","tue","wed","thu","fri"]' && c.plainWeeks.weeks === 26, c.plainWeeks);
    const r1 = (c.lessons[KIDS[0]] || {})[1], r130 = (c.lessons[KIDS[0]] || {})[130];
    ok("H: row 1 is Monday November 9 in Wk 1, row 130 is a Friday in Wk 26, and a row is a date and a label only", r1 && r1.date === "2026-11-09" && r1.week === "Wk 1" && r130 && r130.week === "Wk 26" && new Date(r130.date + "T12:00:00").getDay() === 5 && Object.keys(r1).sort().join() === "date,week", [r1, r130]);
    const T = tasksOf(W.db);
    ok("H: within a minute week 1 is on the board, built once, without reopening the app", W.db.get("ha_active_wk") === "week1" && T.length > 20 && W.A.tasks().length === T.length && B.tasks().length === T.length, { wk: W.db.get("ha_active_wk"), n: T.length });
    const builders = new Set(W.db.writesSince(mark).filter(w => /^week1\/tasks/.test(w.path) || (w.op === "update" && (w.keys || []).some(k => /week1\/tasks/.test(k)))).map(w => w.dev));
    ok("H: ONE device built it", builders.size <= 1, Array.from(builders));
    ok("H: the card is gone on both devices, and a second tap does nothing", W.A.fn("pwShow")() === false && W.A.fn("saMomDayHtml")().indexOf("pw-card") < 0 && (() => { const m = W.db.log.length; const r = W.A.fn("pwGo")(); return r === false && !W.db.writesSince(m).length; })());
    // the next Sunday: the usual self-build makes week 2
    W.clock.now = ms(2026, 11, 15, 0, 0); [W.A, B].forEach(d => d.fn("dayRollCheck")()); await W.flush(120000);   // the sandbox runs no once-a-minute timer: the day is rolled by hand, as test_demo_week does
    ok("H: at the next Sunday the next week builds by itself, as for any family", W.db.get("ha_active_wk") === "week2" && Object.keys(W.db.get("week2/tasks") || {}).length > 20, { wk: W.db.get("ha_active_wk") });
  }
  // ── I. her own picks, the refusals, the practice run ──
  {
    const W = world(practiceTree("none")); await W.flush(60000);
    W.A.fn("pwToggle")("tue"); W.A.fn("pwToggle")("thu"); W.A.fn("pwToggle")("sat"); W.A.fn("pwSetStart")("2026-11-18");
    const html = W.A.fn("pwMomDayHtml")();
    ok("I: she picks Mon/Wed/Fri/Sat and a later week: the card shows it (any day of that week = its Monday)", /value="2026-11-16"/.test(html) && (html.match(/background:#4338ca;color:#fff;border-radius:16px/g) || []).length === 4);
    ["mon", "wed", "fri", "sat"].forEach(d => W.A.fn("pwToggle")(d));
    const m0 = W.db.log.length;
    ok("I: no day picked: the tap says so and writes nothing", W.A.fn("pwGo")() === false && /Pick at least one day/.test(W.A.fn("pwMomDayHtml")()) && !W.db.writesSince(m0).length);
    W.A.fn("pwToggle")("mon"); W.A.fn("pwToggle")("wed");
    W.A.run('HA_LS.setItem("ha_dryrun","1")');
    ok("I: a practice run (?dryrun=1) writes nothing", W.A.fn("pwGo")() === false && !W.db.writesSince(m0).length && !W.A.get("currData").plainWeeks);
    W.A.run('HA_LS.removeItem("ha_dryrun")');
    ok("I: for real: saved with her picks", W.A.fn("pwGo")() === true); await W.flush(60000);
    const c = W.db.get("curriculum");
    ok("I: Mondays and Wednesdays from November 16; today is before week 1, so no week is built yet", c.plainWeeks.start === "2026-11-16" && JSON.stringify(c.plainWeeks.days) === '["mon","wed"]' && c.lessons[KIDS[0]][1].date === "2026-11-16" && c.lessons[KIDS[0]][2].date === "2026-11-18" && Object.keys(c.lessons[KIDS[0]]).filter(k => c.lessons[KIDS[0]][k]).length === 52 && !W.db.get("ha_active_wk"), [c.plainWeeks, W.db.get("ha_active_wk")]);
    W.clock.now = ms(2026, 11, 15, 0, 0); W.A.fn("dayRollCheck")(); await W.flush(120000);
    const T = tasksOf(W.db);
    ok("I: on the Sunday before, week 1 builds itself with cards on Monday and Wednesday only", W.db.get("ha_active_wk") === "week1" && T.length > 4 && T.every(t => t.day === "monday" || t.day === "wednesday"), { wk: W.db.get("ha_active_wk"), days: Array.from(new Set(T.map(t => t.day))) });
  }
  {
    const tree = practiceTree("none"); delete tree.curriculum.subjects;   // nothing daily anywhere
    const W = world(tree); await W.flush(60000);
    const m0 = W.db.log.length, html = W.A.fn("pwMomDayHtml")();
    ok("I: nothing daily in the plan: the card says what to do first, the tap refuses and writes nothing", W.A.fn("pwShow")() === true && /First put one daily thing/.test(html) && W.A.fn("pwGo")() === false && !W.db.writesSince(m0).length);
  }
  // ── J. a family already going ──
  {
    const W = world(JSON.parse(JSON.stringify(FX.db))); await W.flush(120000);
    const T = tasksOf(W.db), m0 = W.db.log.length;
    ok("J: no card, no Notebook line, and the tap does nothing", W.A.fn("pwShow")() === false && W.A.fn("pwMomDayHtml")() === "" && W.A.fn("pwNbLineHtml")(KIDS[0]) === "" && W.A.fn("pwGo")() === false && !W.db.writesSince(m0).length);
    // the same family on the app with the block taken out: the same week, card for card
    const tmp = path.join(require("os").tmpdir(), "plain_week_before_" + process.pid + ".html"); fs.writeFileSync(tmp, FXO.out(src));
    try {
      const clock = S.makeClock(ms(2026, 11, 9, 9, 5)); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb(JSON.parse(JSON.stringify(FX.db)), clock, sched);
      const A0 = S.bootDevice({ name: "mom", dev: "devA", db, clock, sched, family: FX.family, indexPath: tmp }); A0.momOn(); await sched.run(clock.now + 120000);
      const norm = arr => JSON.stringify(arr.map(t => [t.day, t.time, t.kid || t.child || t.who || t.student, t.subject || t.label || t.title || t.name]).sort());
      ok("J: its week is the same, card for card, with the block and without it", T.length > 20 && norm(Object.values(db.get("week1/tasks") || {})) === norm(T), [T.length, Object.keys(db.get("week1/tasks") || {}).length]);
      ok("J: and Mom's Day heads-up is the same text", A0.fn("saMomDayHtml")() === W.A.fn("saMomDayHtml")());
    } finally { try { fs.unlinkSync(tmp); } catch (e) {} }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

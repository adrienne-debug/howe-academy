/*
 * Node tests — 📝 STKEEPGRADED: a Test First lesson's test stays until it's graded (her rule 2026-12-08, "Yes, fix it":
 * a lesson's test stays until it's graded; the deleted one comes back).
 * Live 2026-12-08: a Test First kid's Lesson 21 was ticked Mon 11:46 AM; the next sync (stHeal / Regenerate / sweep)
 * removed its not-yet-given test card (stSyncWeek's "lesson done → test goes"), and the add path + STPASTGUARD never
 * made it again — no test, no record. Now (Test First only) the card stays until the test is checked / claimed / graded /
 * "Didn't have time", and a gone one comes back: after its lesson (lesson day today or later) or on the first Mom day
 * left this week (lesson day past), today from now. Practice Week is byte-for-byte what it was.
 * STNEXTLESSON (her rule 2026-12-08, "the tests stay till taken but will show up in any line up before the next lesson"):
 * such a test sits right before the kid's next card of the same subject this week, and follows it; never locks it.
 * STNOTESTNOTE (her ask 2026-12-08): Mom's note on a lesson day with no spelling test (no word list in the app).
 * Runs the REAL SPELLTEST block (+ AAS data, ckResultTier). The control is THIS tree minus the feature (the STKEEPGRADED
 * + STNEXTLESSON edits reverted in memory), never another checkout.
 *   run:  node test_st_keep_until_graded.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return src.slice(i, j); };
function slice(name) { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("missing " + name);
  let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } }
const CODE = cut("// AAS_START", "// AAS_END") + "\n" + slice("ckResultTier") + "\n" + cut("// SPELLTEST_START", "// SPELLTEST_END");

// ── the control: this tree minus STKEEPGRADED + STNEXTLESSON (each edit reverted; each must match exactly once) ──
const REVERT = [
  ["if(dup||!w||(kept(w.L.id)&&!stKeepTest(w,o))){", "if(dup||!w||kept(w.L.id)){"],
  ["let T=tasks.find(x=>x&&x.stTest&&x.id===id), fresh=false, toDay=null;", "let T=tasks.find(x=>x&&x.stTest&&x.id===id), fresh=false, toDay=null, keepT=false;"],
  ["const keepT=kept(L.id)&&stKeepTest(w,o);", ""],
  ["const nx=(keepT&&!kept(id))?stNextLesson(tasks,o,L):null;", "const nx=null;"],
  ["if(!kept(T.id)&&!nx&&T.stBefore) delete T.stBefore;", ""],
  ["if(!T){ if(kept(L.id)&&!keepT) return;", "if(!T){ if(kept(L.id)) return;"],
  ["if(o.past&&o.past((o.dayOf&&o.dayOf(L))||L.day)){ if(!keepT) return;\n          if(!nx){ toDay=stNextMomDay(tasks,o,L.who); if(!toDay) return; } }", "if(o.past&&o.past((o.dayOf&&o.dayOf(L))||L.day)) return;"],
  ["if(kept(T.id)||(kept(L.id)&&!fresh&&!nx)) return;", "if(kept(T.id)||kept(L.id)) return;"],
  ["const day=nx?((o.dayOf&&o.dayOf(nx))||nx.day):(toDay||(o.dayOf&&o.dayOf(L))||L.day),", "const day=(o.dayOf&&o.dayOf(L))||L.day,"],
  ["if(nx){   // 📝 STNEXTLESSON", "if(false){   //"],
  ["if(after&&toDay){", "if(false){"],
];
let CONTROL = CODE;
REVERT.forEach(([a, b]) => { const n = CONTROL.split(a).length - 1; if (n !== 1) throw new Error("control edit matched " + n + "×: " + a); CONTROL = CONTROL.replace(a, () => b); });

const toMin = s => { const m = String(s || "").match(/(\d+):(\d+)\s*(AM|PM)/i); if (!m) return null; let h = +m[1]; if (m[3].toUpperCase() === "PM" && h !== 12) h += 12; if (m[3].toUpperCase() === "AM" && h === 12) h = 0; return h * 60 + +m[2]; };
const fromMin = m => { let h = Math.floor(m / 60), mn = m % 60; const ap = h >= 12 ? "PM" : "AM"; if (h === 0) h = 12; else if (h > 12) h -= 12; return h + ":" + String(mn).padStart(2, "0") + " " + ap; };

let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x) : "")); } };

const KID = "k1";
function world(o) {
  o = o || {};
  const writes = [];
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, Map, RegExp, Date, parseInt, isNaN,
    document: { body: { appendChild: () => {} }, getElementById: () => null, createElement: () => ({ style: {}, remove() {} }) },
    momHere: () => o.mom !== false, _dryRun: () => false, masteryData: { [KID]: [], [KID + "_spelltests"]: o.recs || {} },
    db: { ref: p => ({ set: v => writes.push(["set", p, v]), update: v => writes.push(["update", p, v]) }) },
    HA_LS: { setItem: () => {} }, gwShowToast: () => {}, renderAll: () => {}, renderUnits: () => {},
    checked: o.checked || {}, claimed: o.claimed || {}, toMin, fromMin, helperHolds: () => null,
    weekData: { tasks: JSON.parse(JSON.stringify(o.tasks || [])) } };
  vm.createContext(ctx);
  vm.runInContext(o.control ? CONTROL : CODE, ctx);
  ctx.unitStudies = { all_about_spelling: { id: "all_about_spelling", cardLessons: true, decks: ctx._aasDecks(),
    kidStage: { [KID]: { stage: 1, subject: "all_about_spelling_1", path: o.path } } } };
  return { ctx, writes };
}
const lesson = (id, day, time, title) => ({ id, who: KID, day, time, dur: 30, mom: "required",
  subjectKey: "all_about_spelling_1", title: "📄 All About Spelling 1 — " + (title || "L19 NG") });
const momCard = (id, day, time) => ({ id, who: KID, day, time, dur: 30, mom: "required", subjectKey: "singapore", title: "📄 Singapore — 3" });
const kidCard = (id, day, time) => ({ id, who: KID, day, time, dur: 20, mom: "none", subjectKey: "math", title: "📄 Math — x" });
const testCard = (lessonId, day, time, n) => ({ id: KID + "_st_L1-" + (n || 19), who: KID, day, time, dur: 10, mom: "required", device: "paper",
  subjectKey: "spelltest", stTest: true, stAfter: true, stFor: lessonId, stKey: "L1-" + (n || 19), stLevel: 1, stLesson: n || 19, origSubjectKey: "all_about_spelling_1",
  title: "📝 Spelling test: Lesson " + (n || 19) });
// "today" is Wednesday of this week: Monday and Tuesday are behind us. Optional "now" (minutes) for today.
const PAST = { monday: 1, tuesday: 1 };
const appGuards = w => ({ given: (k, key) => { const x = w.ctx.stRecs(k)[key]; return !!(x && (x.state === "graded" || x.state === "learning")); },
  paper: (k, key) => { const x = w.ctx.stRecs(k)[key]; return !!(x && x.state === "pending"); } });
const sctx = (w, extra) => Object.assign({ checked: w.ctx.checked, claimed: w.ctx.claimed, toMin, fromMin,
  win: () => ({ start: toMin("9:00 AM"), lunchStart: toMin("1:00 PM"), lunchEnd: toMin("2:00 PM") }),
  past: d => !!PAST[d] }, appGuards(w), extra || {});
// one sync in the feature tree and the same one in the control → {n, c} each {r, tasks}
function both(o, extra) {
  const run = control => { const w = world(Object.assign({}, o, { control })), T = w.ctx.weekData.tasks;
    const r = w.ctx.stSyncWeek(T, sctx(w, extra)); return { r, tasks: T, w }; };
  return { n: run(false), c: run(true) };
}
const card = x => x.tasks.find(t => t.stTest);
const same = (a, b) => JSON.stringify([a.r, a.tasks]) === JSON.stringify([b.r, b.tasks]);

console.log("── the control is this tree minus the feature ──");
{
  const x = both({ tasks: [lesson("L", "wednesday", "11:00 AM")], path: "first" });
  ok("an untouched Test First week lays the same in both (only the done-lesson rules differ)", same(x.n, x.c) && card(x.n) && card(x.n).time === "11:30 AM", card(x.n));
}

console.log("\n── (a) Test First: the lesson is ticked, the test not given → the card stays ──");
{
  const L = lesson("L", "wednesday", "11:00 AM"), t0 = testCard("L", "wednesday", "11:30 AM");
  const x = both({ tasks: [L, t0], path: "first", checked: { L: "11:46 AM Dec 8" } });
  ok("the test card is still there, same day and time", card(x.n) && card(x.n).day === "wednesday" && card(x.n).time === "11:30 AM" && !x.n.r.removed.length, x.n.r);
  ok("…the lesson didn't move", x.n.tasks.find(t => t.id === "L").time === "11:00 AM");
  ok("(the control removed it — the live bug)", !card(x.c) && x.c.r.removed[0] === KID + "_st_L1-19", x.c.r);
  const w = x.n.w, again = w.ctx.stSyncWeek(w.ctx.weekData.tasks, sctx(w));
  ok("a second pass changes nothing", !again.added.length && !again.removed.length && !again.moved.length, again);
}
{
  const L = lesson("L", "wednesday", "11:00 AM"), t0 = testCard("L", "wednesday", "11:30 AM");
  const x = both({ tasks: [L, t0], path: "first", claimed: { L: 1 } });
  ok("a claimed lesson keeps its test card too", card(x.n) && !card(x.c));
}
{
  const L = lesson("L", "monday", "11:00 AM"), t0 = testCard("L", "monday", "11:30 AM");
  const x = both({ tasks: [L, t0, momCard("S", "wednesday", "10:00 AM")], path: "first", checked: { L: "11:46 AM Dec 7" } });
  ok("a lesson ticked on a past day keeps its existing test card where it is (never moved)", card(x.n) && card(x.n).day === "monday" && card(x.n).time === "11:30 AM" && !x.n.r.moved.length, card(x.n));
}
{
  const L = lesson("L", "wednesday", "11:00 AM"), t0 = Object.assign(testCard("L", "wednesday", "11:30 AM"), { title: "📝 Grade the spelling test: Lesson 19" });
  const x = both({ tasks: [L, t0], path: "first", checked: { L: "11:46 AM Dec 8" }, recs: { "L1-19": { state: "pending", level: 1, lesson: 19, words: [] } } });
  ok("on paper, waiting to be graded (pending) → the Grade card stays", card(x.n) && /Grade the spelling test/.test(card(x.n).title) && !card(x.c));
}

console.log("\n── (b) Test First: the card is already gone → it comes back ──");
{
  const L = lesson("L", "monday", "11:00 AM"), S = momCard("S", "wednesday", "10:00 AM");
  const x = both({ tasks: [L, S], path: "first", checked: { L: "11:46 AM Dec 7" } }, { nowMin: d => d === "wednesday" ? toMin("10:02 AM") : null });
  const t = card(x.n), Ln = x.n.tasks.find(q => q.id === "L");
  ok("Monday's ticked lesson → its test comes back on TODAY (Wednesday)", x.n.r.added[0] === KID + "_st_L1-19" && t && t.day === "wednesday", t);
  ok("…in the first free 10 minutes from now (Singapore 10:00–10:30 is taken → 10:30)", t && t.time === "10:30 AM", t && t.time);
  ok("…for THIS lesson, after-marked, Mom gives it", t && t.stLesson === 19 && t.stAfter === true && t.stFor === "L" && t.mom === "required" && t.title === "📝 Spelling test: Lesson 19");
  ok("the done lesson never moves (still Monday 11:00)", Ln.day === "monday" && Ln.time === "11:00 AM");
  ok("(the control made no card — the live bug)", !card(x.c) && !x.c.r.added.length, x.c.r);
  const w = x.n.w, again = w.ctx.stSyncWeek(w.ctx.weekData.tasks, sctx(w, { nowMin: () => toMin("3:00 PM") }));
  ok("a later pass (later in the day) leaves it where it is", !again.added.length && !again.removed.length && !again.moved.length && card(x.n).time === "10:30 AM", again);
}
{
  const L = lesson("L", "monday", "11:00 AM"), S = momCard("S", "wednesday", "10:00 AM");
  const x = both({ tasks: [L, S], path: "first", checked: { L: 1 } }, { nowMin: d => d === "wednesday" ? toMin("12:57 PM") : null });
  ok("now is just before lunch → after lunch (2:00 PM)", card(x.n) && card(x.n).day === "wednesday" && card(x.n).time === "2:00 PM", card(x.n));
}
{
  const L = lesson("L", "tuesday", "11:00 AM"), K = kidCard("K", "wednesday", "10:00 AM"), S = momCard("S", "thursday", "9:00 AM");
  const x = both({ tasks: [L, K, S], path: "first", checked: { L: 1 } }, { nowMin: d => d === "wednesday" ? toMin("10:00 AM") : null });
  ok("no Mom lesson today (a co-op-style day) → the next Mom day this week (Thursday), first free 10 minutes (9:30)", card(x.n) && card(x.n).day === "thursday" && card(x.n).time === "9:30 AM", card(x.n));
}
{
  const L = lesson("L", "monday", "11:00 AM"), S = momCard("S", "tuesday", "10:00 AM");
  const x = both({ tasks: [L, S], path: "first", checked: { L: 1 } });
  ok("no Mom day left this week → no card (never reaches past the week)", !card(x.n) && !x.n.r.added.length, x.n.r);
}
{
  const L = lesson("L", "wednesday", "11:00 AM");
  const x = both({ tasks: [L], path: "first", checked: { L: 1 } });
  ok("ticked today and gone → back right after its lesson (11:30), the lesson stays", card(x.n) && card(x.n).day === "wednesday" && card(x.n).time === "11:30 AM" && x.n.tasks.find(q => q.id === "L").time === "11:00 AM", card(x.n));
  ok("…sitting right after its lesson in the week's list", x.n.tasks.indexOf(card(x.n)) === x.n.tasks.findIndex(q => q.id === "L") + 1);
}
{
  const L = lesson("L", "thursday", "10:00 AM");
  const x = both({ tasks: [L], path: "first", checked: { L: 1 } });
  ok("ticked early (Thursday's lesson) and gone → back after it on Thursday (10:30)", card(x.n) && card(x.n).day === "thursday" && card(x.n).time === "10:30 AM", card(x.n));
}
{
  const L = lesson("L", "monday", "11:00 AM"), S = momCard("S", "wednesday", "10:00 AM");
  const x = both({ tasks: [L, S], path: "first", checked: { L: 1 }, recs: { "L1-19": { state: "pending", level: 1, lesson: 19, words: [] } } });
  ok("given on paper, not graded, card gone → it comes back as a Grade card (STPAPERCARD)", card(x.n) && card(x.n).title === "📝 Grade the spelling test: Lesson 19" && card(x.n).day === "wednesday");
}
{
  const L = lesson("L", "monday", "11:00 AM"), S = momCard("S", "wednesday", "10:00 AM");
  const x = both({ tasks: [L, S], path: "first", checked: { L: 1 } }, { dismissed: t => t.id === "S" });
  ok("a Mom card that's skipped / dropped doesn't make a Mom day", !card(x.n));
}
{
  const L = lesson("L", "monday", "11:00 AM");
  const x = both({ tasks: [L], path: "first" });
  ok("an UNticked lesson on a past day still gets no new card (STPASTGUARD as before)", !card(x.n) && same(x.n, x.c));
}

console.log("\n── (c) graded → no card made, a checked card is kept ──");
for (const st of ["graded", "learning"]) {
  const recs = { "L1-19": { state: st, level: 1, lesson: 19, words: [] } };
  const a = both({ tasks: [lesson("L", "monday", "11:00 AM"), momCard("S", "wednesday", "10:00 AM")], path: "first", checked: { L: 1 }, recs });
  ok(st + ": lesson ticked on a past day, card gone → no card", !card(a.n) && same(a.n, a.c));
  const b = both({ tasks: [lesson("L", "wednesday", "11:00 AM")], path: "first", checked: { L: 1 }, recs });
  ok(st + ": lesson ticked today, card gone → no card", !card(b.n) && same(b.n, b.c));
  const c = both({ tasks: [lesson("L", "wednesday", "11:00 AM"), testCard("L", "wednesday", "11:30 AM")], path: "first", checked: { L: 1 }, recs });
  ok(st + ": an unchecked card left over with its lesson ticked → it goes, as before", !card(c.n) && same(c.n, c.c));
}
{
  const recs = { "L1-19": { state: "graded", level: 1, lesson: 19, words: [] } };
  const x = both({ tasks: [lesson("L", "wednesday", "11:00 AM"), testCard("L", "wednesday", "11:30 AM")], path: "first", checked: { L: 1, [KID + "_st_L1-19"]: 1 }, recs });
  ok("a checked test card (graded) is kept, never moved", card(x.n) && card(x.n).time === "11:30 AM" && !x.n.r.removed.length && !x.n.r.moved.length && same(x.n, x.c));
}

console.log("\n── (d) Practice Week: exactly as before in every case ──");
{
  const S = momCard("S", "wednesday", "10:00 AM");
  const cases = [
    ["untouched lesson today", { tasks: [lesson("L", "wednesday", "11:00 AM")] }],
    ["lesson ticked, its test card still there", { tasks: [lesson("L", "wednesday", "11:00 AM"), Object.assign(testCard("L", "wednesday", "10:50 AM"), { id: KID + "_st_L1-18", stKey: "L1-18", stLesson: 18, stAfter: undefined })], checked: { L: 1 } }],
    ["lesson ticked today, card gone", { tasks: [lesson("L", "wednesday", "11:00 AM")], checked: { L: 1 } }],
    ["lesson ticked on a past day, card gone", { tasks: [lesson("L", "monday", "11:00 AM"), S], checked: { L: 1 } }],
    ["lesson claimed, card gone", { tasks: [lesson("L", "monday", "11:00 AM"), S], claimed: { L: 1 } }],
    ["paper pending, lesson ticked, card gone", { tasks: [lesson("L", "monday", "11:00 AM"), S], checked: { L: 1 }, recs: { "L1-18": { state: "pending", level: 1, lesson: 18, words: [] } } }],
    ["graded, lesson ticked", { tasks: [lesson("L", "wednesday", "11:00 AM")], checked: { L: 1 }, recs: { "L1-18": { state: "graded", level: 1, lesson: 18, words: [] } } }],
    ["untouched lesson on a past day", { tasks: [lesson("L", "monday", "11:00 AM"), S] }],
  ];
  for (const [name, o] of cases) {
    const x = both(Object.assign({}, o, { path: undefined }), { nowMin: d => d === "wednesday" ? toMin("10:02 AM") : null });
    ok("Practice Week — " + name + ": same cards, same result as the tree minus the feature", same(x.n, x.c), [x.n.r, x.c.r]);
  }
  const x = both({ tasks: [lesson("L", "wednesday", "11:00 AM")], checked: { L: 1 } });
  ok("…and a ticked Practice Week lesson still gets no test after the fact", !card(x.n));
}

console.log("\n── (e) only this week's cards count ──");
{
  const old = { monday: 1, tuesday: 1, wednesday: 1, thursday: 1, friday: 1, saturday: 1, sunday: 1 };
  const x = both({ tasks: [lesson("L", "monday", "11:00 AM"), momCard("S", "friday", "10:00 AM")], path: "first", checked: { L: 1 } }, { past: d => !!old[d] });
  ok("an old week (every day behind us) → no card, nothing changed", !card(x.n) && same(x.n, x.c), x.n.r);
  const Lc = Object.assign(lesson("L_c", "wednesday", "11:00 AM"), { id: "L_c" });
  const y = both({ tasks: [Lc, momCard("S", "wednesday", "10:00 AM")], path: "first", checked: { L_c: 1 } });
  ok("a carried-over mirror of another week's lesson (…_c) never gets a test card", !card(y.n) && same(y.n, y.c));
  const Lo = Object.assign(lesson("L", "wednesday", "11:00 AM"), { _eowOverflow: true });
  const z = both({ tasks: [Lo], path: "first", checked: { L: 1 } });
  ok("an end-of-week overflow copy never gets one either", !card(z.n) && same(z.n, z.c));
}

console.log("\n── STHEAL: the real app context brings the gone card back with ONE targeted write ──");
{
  const now = new Date(), M = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dt = off => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off); return M[d.getMonth()] + " " + d.getDate(); };
  const w = world({ tasks: [lesson("L", "monday", "11:00 AM"), momCard("S", "wednesday", "8:00 AM")], path: "first", checked: { L: "11:46 AM" } });
  const T = w.ctx.weekData.tasks;
  Object.assign(w.ctx, { WK: "week9", sv: () => {}, dbg: () => {}, lastTasksWrite: 0, _haUnitsReady: true, fbTasksLoaded: true, fbCheckedLoaded: true, _haMastReady: true, momMoves: {},
    _todayDay: "wednesday", DAY_DT: { monday: dt(-2), tuesday: dt(-1), wednesday: dt(0), thursday: dt(1), friday: dt(2) } });
  const nm = now.getHours() * 60 + now.getMinutes();
  w.ctx.stHeal();
  const U = w.writes.filter(x => x[0] === "update" && x[1] === "week9/tasks").map(x => x[2]), u = U[0] || {}, t = u[KID + "_st_L1-19"];
  let b = Math.max(toMin("10:00 AM"), Math.ceil(nm / 5) * 5); if (b > toMin("12:55 PM") && b < toMin("2:00 PM")) b = toMin("2:00 PM");
  ok("one targeted update, carrying only the new card (no whole-node set, the lesson untouched)", U.length === 1 && t && Object.keys(u).length === 1 && !w.writes.some(x => x[0] === "set"), w.writes.map(x => x[0] + " " + x[1] + " " + Object.keys(x[2] || {})));
  ok("the card lands on today (stSyncCtx's own past + now)", t && t.day === "wednesday" && t.time === fromMin(Math.min(b, 1430)), t && [t.day, t.time, fromMin(b)]);
  ok("the done lesson is still Monday 11:00", T.find(x => x.id === "L").day === "monday" && T.find(x => x.id === "L").time === "11:00 AM");
  w.writes.length = 0; w.ctx.stHeal();
  ok("a second heal writes nothing (idempotent)", !w.writes.length, w.writes);
}

console.log("\n── STNEXTLESSON: a test not taken waits right before the next lesson (her rule 2026-12-08) ──");
{
  const T21 = KID + "_st_L1-21";
  const at = (x, id) => x.tasks.find(t => t.id === id);
  // (f) Lesson 21 done Monday, test never taken, Lesson 22 on Wednesday
  let x = both({ tasks: [lesson("L21", "monday", "11:00 AM", "L21 Suffixes"), lesson("L22", "wednesday", "11:00 AM", "L22 Plurals")], path: "first", checked: { L21: 1 } });
  let t = at(x.n, T21);
  ok("(f) the gone test comes back on Wednesday, right before Lesson 22 (10:50), not on its own", t && t.day === "wednesday" && t.time === "10:50 AM" && t.stBefore === "L22", t);
  ok("(f) …just before Lesson 22 in the week's list too; Lesson 22 keeps 11:00, Lesson 21 keeps Monday", x.n.tasks.indexOf(t) === x.n.tasks.findIndex(q => q.id === "L22") - 1 && at(x.n, "L22").time === "11:00 AM" && at(x.n, "L21").day === "monday");
  ok("(f) (the control made none)", !at(x.c, T21));
  const w = x.n.w, L22 = at(x.n, "L22");
  ok("(f) Lesson 22 is NOT locked behind it (placement only)", w.ctx.stLessonLock(L22) === null && w.ctx.stTapGate(L22) === false && !/🔒/.test(w.ctx.stCardRow(L22, false)));
  ok("(f) Mom's block pairs it IN FRONT of Lesson 22", w.ctx.stPairOrder([L22, t]).map(q => q.id).join() === T21 + ",L22");
  let again = w.ctx.stSyncWeek(w.ctx.weekData.tasks, sctx(w));
  ok("(f) a second pass changes nothing", !again.added.length && !again.removed.length && !again.moved.length, again);
  // (g) a re-lay moves Lesson 22 to Thursday → the test follows, still in front
  L22.day = "thursday"; L22.time = "3:00 PM";
  again = w.ctx.stSyncWeek(w.ctx.weekData.tasks, sctx(w));
  ok("(g) Lesson 22 moved to Thursday 3:00 → the test follows it (Thursday 2:50), still in front", t.day === "thursday" && t.time === "2:50 PM" && again.moved.indexOf(T21) >= 0 && w.ctx.weekData.tasks.indexOf(t) === w.ctx.weekData.tasks.indexOf(L22) - 1, t);
  L22.time = "9:00 AM";
  w.ctx.stSyncWeek(w.ctx.weekData.tasks, sctx(w));
  ok("(g) Lesson 22 at the day's start (no room before it) → the test takes its slot, the lesson follows (9:00 / 9:10)", t.time === "9:00 AM" && L22.time === "9:10 AM", [t.time, L22.time]);
  w.ctx.stSyncWeek(w.ctx.weekData.tasks, sctx(w, { dayOf: q => q.id === "L22" ? "friday" : q.day }));
  ok("(g) Mom pushes Lesson 22 to Friday → the test goes with it", t.day === "friday" && t.stBefore === "L22", t);
}
{
  const T21 = KID + "_st_L1-21";
  const x = both({ tasks: [lesson("L21", "monday", "11:00 AM", "L21 Suffixes"), testCard("L21", "monday", "11:30 AM", 21), lesson("L22", "wednesday", "11:00 AM", "L22 Plurals")], path: "first", checked: { L21: 1 } });
  const t = x.n.tasks.find(q => q.id === T21);
  ok("an existing test card left on Monday moves to just before Lesson 22", t.day === "wednesday" && t.time === "10:50 AM" && t.stBefore === "L22", t);
}
{
  const T21 = KID + "_st_L1-21";
  const x = both({ tasks: [lesson("L21", "wednesday", "10:00 AM", "L21 Suffixes"), lesson("L22", "thursday", "11:00 AM", "L22 Plurals")], path: "first", checked: { L21: 1 } });
  const t = x.n.tasks.find(q => q.id === T21);
  ok("ticked today with Lesson 22 tomorrow → it waits before Lesson 22 (Thursday 10:50), not after Lesson 21", t && t.day === "thursday" && t.time === "10:50 AM", t);
}
{
  const T21 = KID + "_st_L1-21";
  const x = both({ tasks: [lesson("L21", "wednesday", "10:00 AM", "L21 Suffixes"), lesson("L22", "thursday", "11:00 AM", "L22 Plurals")], path: "first" });
  const t = x.n.tasks.find(q => q.id === T21);
  ok("Lesson 21 still open → its test sits right after it (STAFTER), no next-lesson pairing, same as before", t && t.day === "wednesday" && t.time === "10:30 AM" && !t.stBefore && same(x.n, x.c), t);
}
{
  const T21 = KID + "_st_L1-21", T22 = KID + "_st_L1-22";
  const x = both({ tasks: [lesson("L21", "monday", "11:00 AM", "L21 Suffixes"), lesson("L22", "wednesday", "11:00 AM", "L22 Plurals")], path: "first", checked: { L21: 1 } });
  ok("Lesson 22's own test still sits after it: test 21, Lesson 22, test 22", x.n.tasks.map(q => q.id).slice(1).join() === [T21, "L22", T22].join(), x.n.tasks.map(q => q.id));
  const w = x.n.w;
  ok("…and Mom's block reads the same way", w.ctx.stPairOrder([x.n.tasks.find(q => q.id === "L22"), x.n.tasks.find(q => q.id === T22), x.n.tasks.find(q => q.id === T21)]).map(q => q.id).join() === [T21, "L22", T22].join());
}
{
  const T21 = KID + "_st_L1-21";
  const x = both({ tasks: [lesson("L21", "monday", "11:00 AM", "L21 Suffixes"), lesson("L22", "tuesday", "11:00 AM", "L22 Plurals"), momCard("S", "wednesday", "10:00 AM")], path: "first", checked: { L21: 1 } }, { nowMin: d => d === "wednesday" ? toMin("10:02 AM") : null });
  const t = x.n.tasks.find(q => q.id === T21);
  ok("the next lesson's day is behind us → the earlier rule (today, first free from now)", t && t.day === "wednesday" && t.time === "10:30 AM" && !t.stBefore, t);
}
// (h) graded → no card moved
for (const st of ["graded", "learning"]) {
  const recs = { "L1-21": { state: st, level: 1, lesson: 21, words: [] } };
  const base = () => [lesson("L21", "monday", "11:00 AM", "L21 Suffixes"), testCard("L21", "monday", "11:30 AM", 21), lesson("L22", "wednesday", "11:00 AM", "L22 Plurals")];
  const a = both({ tasks: base(), path: "first", checked: { L21: 1, [KID + "_st_L1-21"]: 1 }, recs });
  const t = a.n.tasks.find(q => q.id === KID + "_st_L1-21");
  ok("(h) " + st + ", card checked → it stays on Monday 11:30, not moved before Lesson 22", t && t.day === "monday" && t.time === "11:30 AM" && !t.stBefore && same(a.n, a.c), t);
  const b = both({ tasks: base(), path: "first", checked: { L21: 1 }, recs });
  ok("(h) " + st + ", card unchecked → it goes as before (nothing moved in front of Lesson 22)", !b.n.tasks.some(q => q.id === KID + "_st_L1-21") && same(b.n, b.c));
}
{
  const x = both({ tasks: [lesson("L21", "monday", "11:00 AM", "L21 Suffixes"), lesson("L22", "wednesday", "11:00 AM", "L22 Plurals")], checked: { L21: 1 } });
  ok("Practice Week with a next lesson: same as the tree minus the feature", same(x.n, x.c));
}
{
  // heal: an existing card moving before the next lesson writes day + time + stBefore as paths only
  const now = new Date(), M = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dt = off => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off); return M[d.getMonth()] + " " + d.getDate(); };
  const w = world({ tasks: [lesson("L21", "monday", "11:00 AM", "L21 Suffixes"), testCard("L21", "monday", "11:30 AM", 21), lesson("L22", "wednesday", "11:00 AM", "L22 Plurals")], path: "first", checked: { L21: 1, [KID + "_st_L1-22"]: 1 } });
  Object.assign(w.ctx, { WK: "week9", sv: () => {}, dbg: () => {}, lastTasksWrite: 0, _haUnitsReady: true, fbTasksLoaded: true, fbCheckedLoaded: true, _haMastReady: true, momMoves: {},
    _todayDay: "wednesday", DAY_DT: { monday: dt(-2), tuesday: dt(-1), wednesday: dt(0), thursday: dt(1), friday: dt(2) } });
  w.ctx.stHeal();
  const U = w.writes.filter(q => q[0] === "update").map(q => q[2]), u = U[0] || {}, id = KID + "_st_L1-21";
  ok("heal: one targeted update — the test's day, time and stBefore paths", U.length === 1 && u[id + "/day"] === "wednesday" && u[id + "/time"] === "10:50 AM" && u[id + "/stBefore"] === "L22" && !w.writes.some(q => q[0] === "set"), u);
  w.writes.length = 0; w.ctx.stHeal();
  ok("heal: a second pass writes nothing", !w.writes.length, w.writes);
}

console.log("\n── STNOTESTNOTE: Mom's note on a lesson day with no spelling test (her ask 2026-12-08) ──");
{
  const note = (path, title, o) => { o = o || {}; const L = lesson("L", "wednesday", "11:00 AM", title);
    const w = world({ tasks: [L], path, mom: o.mom, checked: o.checked }); if (o.sync) w.ctx.stSyncWeek(w.ctx.weekData.tasks, sctx(w));
    return { html: w.ctx.stCardRow(w.ctx.weekData.tasks.find(t => t.id === "L"), !!o.done), w }; };
  const STYLE = '<div style="margin-top:5px;font-size:11px;font-weight:700;color:#9a3412">';
  let x = note("first", "L5 Writing Phonograms");
  ok("Test First, Lesson 5 has no word list → Mom sees the note", x.html === STYLE + "📝 No spelling test for Lesson 5: no word list in the app</div>", x.html);
  x = note(undefined, "L7 Vowel Sounds");
  ok("Practice Week, Lesson 7 (Lesson 6 has no word list) → Mom sees the Practice Week note", x.html === STYLE + "📝 No spelling test today: Lesson 6 has no word list in the app</div>", x.html);
  ok("…same small-text style as the 🔒 After the spelling test line", /🔒 After the spelling test/.test(slice("stCardRow")) && slice("stCardRow").indexOf(STYLE.slice(0, -1).replace("<div ", "")) > 0);
  ok("kid view (not Mom) → no note", note("first", "L5 Writing Phonograms", { mom: false }).html === "" && note(undefined, "L7 Vowel Sounds", { mom: false }).html === "");
  ok("a checked (done) lesson card → no note", note("first", "L5 Writing Phonograms", { done: true }).html === "");
  x = note("first", "L19 NG", { sync: true });
  ok("a lesson that HAS a test (Test First L19) → no note", x.html === "" && x.w.ctx.weekData.tasks.some(t => t.stTest));
  x = note(undefined, "L19 NG", { sync: true });
  ok("Practice Week with a test (locked behind it) → the 🔒 line, not the note", /🔒 After the spelling test/.test(x.html) && !/No spelling test/.test(x.html));
  ok("Practice Week Lesson 1 (no lesson before it) → no note (never 'Lesson 0')", note(undefined, "L1 Phonograms").html === "");
  ok("a practice day (day 2 of 5) → no note", note("first", "L5 Writing Phonograms · day 2 of 5").html === "");
  x = note("first", "L5 Writing Phonograms", { sync: true });
  ok("the note makes no card and no write", !x.w.ctx.weekData.tasks.some(t => t.stTest) && !x.w.writes.length);
  const blk = cut("// STNOTESTNOTE_START", "// STNOTESTNOTE_END");
  ok("the note's code writes nothing and makes no card (no db / sv / tasks.push)", !/db\.|sv\(|\.push\(|\.set\(|\.update\(/.test(blk) && /momHere\(\)/.test(blk));
}

console.log("\n── wiring ──");
{
  const sc = slice("stSyncCtx");
  ok("stSyncCtx gives nowMin (today only) and still the given rule = graded or learning (pending is not given)", /nowMin:day=>\{[^\n]*_todayDay/.test(sc) && /given:\(kid,key\)=>\{[^\n]*r\.state==="graded"\|\|r\.state==="learning"\)\)/.test(sc));
  const blk = cut("// STKEEPGRADED_START", "// STKEEPGRADED_END");
  ok("the keep rule is Test First only", /stPath\(w\.ks\)==="first"/.test(blk));
  ok("no new listener, no new DB path in the block", !/\.on\(|db\.ref|addEventListener/.test(blk));
  const sw = slice("stSyncWeek");
  ok("old-iPad syntax in stSyncWeek + the block (no ?. ?? .at( replaceAll)", !/\?\.|\?\?|\.at\(|replaceAll/.test(sw + blk));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

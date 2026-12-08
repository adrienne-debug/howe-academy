/*
 * ➕ Next lesson here (NEXTLESSONHERE, her ask via the hub 2026-12-08). A past-day lesson was unchecked by mistake and the
 * cascade dropped the kid's next two lessons out of the week (a subject with set lesson days, one a day). Mom, on a kid's day
 * (today or later this week), taps ➕ Next lesson here, picks a subject, and its next lesson joins that day's LINEUP as a normal
 * unchecked lesson card; the week then re-lays by the normal rules (relayWeek "curriculum"). Her rule the same day: in the lineup,
 * relayed by the rules, a set time optional (the existing ⏰ sheet). It must never vanish (momAdded keeps it through the 📌 re-stamp).
 * Replays the REAL functions sliced from index.html, generic kid "k1":
 *   (a) the right next lesson is offered (earlier ones done, the following ones dropped from the week)
 *   (b) it joins the chosen later day at the subject's usual time, or the first free slot; one targeted set; the re-lay runs; dryrun inert
 *   (c) no offer for a past day, none in kid view
 *   (d) a pinned subject (lesson day Wed, days Mon–Wed): added on Wednesday it stays Wednesday through a re-lay; added on Thursday
 *       it is laid by the rules and never disappears (control: without momAdded the real re-stamp takes it off the week)
 *   (e) it still exists, with its lesson, after the real cascade (listener pass + 8 PM sweep) and the real subject re-lay
 *   (f) never offered twice for the same lesson; next week's plan treats it as done / owed normally
 *   (g) a spelling-subject card is picked up by stLessonTest
 * Controls = this tree minus the feature (momAdded taken away), never origin/main.
 *   run:  node test_next_lesson_here.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } };
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); if (i < 0 || j < 0) throw new Error("markers missing: " + a); return src.slice(i, j); };
function slice(name) {
  const sig = "function " + name + "("; const i = src.indexOf(sig); if (i < 0) throw new Error("function not found: " + name);
  let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (d === 0) return src.slice(i, k + 1); } }
  throw new Error("unbalanced: " + name);
}
const NLH = cut("// NEXTLESSONHERE_START", "// NEXTLESSONHERE_END");
const LD = cut("// LESSONDAY_START", "// LESSONDAY_END");
const SEQ = cut("// SEQFILL_START", "// SEQFILL_END");
const RealDate = Date;
const frozen = (iso, hhmm) => class F extends RealDate { constructor(...a) { if (!a.length) super(iso + "T" + (hhmm || "09:00") + ":00"); else super(...a); } static now() { return new RealDate(iso + "T" + (hhmm || "09:00") + ":00").getTime(); } };
const DAY_DT = { monday: "December 7", tuesday: "December 8", wednesday: "December 9", thursday: "December 10", friday: "December 11" };
const ISO = { monday: "2026-12-07", tuesday: "2026-12-08", wednesday: "2026-12-09", thursday: "2026-12-10", friday: "2026-12-11" };

// k1's subjects: spelling (the AAS subject), math (cards every day), a class, a paused one
const SUBJ = () => ({
  spell: { display: "All About Spelling 4", planId: "k1__spell", lessonIds: ["L0020", "L0021", "L0022", "L0023"], lessonSeq: ["Lesson 20", "Lesson 21", "Lesson 22", "Lesson 23"], minutes: 20, mom: "required" },
  math: { display: "Math 3", planId: "k1__math", lessonIds: ["L0100", "L0101", "L0102", "L0103", "L0104", "L0105"], lessonSeq: ["L1", "L2", "L3", "L4", "L5", "L6"], minutes: 25, mom: "none" },
  piano: { display: "Piano", planId: "k1__piano", fixedTime: "3:00 PM", lessonIds: ["L0001"], lessonSeq: ["a"] },
  rest: { display: "Resting", planId: "k1__rest", paused: true, lessonIds: ["L0001"], lessonSeq: ["a"] },
});
let N = 0;
const card = (day, time, dur, sk, title, x) => Object.assign({ id: "c" + (N++), who: "k1", day, time, dur, mom: "none", subjectKey: sk, title, device: "paper" }, x || {});
// Mon: spelling Lesson 20 done (10:30). Lessons 21–22 were dropped out of the week. Math every day 11:00.
function week() {
  N = 0;
  const t = [];
  ["monday", "tuesday", "wednesday", "thursday", "friday"].forEach((d, i) => {
    t.push(card(d, "10:00 AM", 5, "morning_nb", "📖 Morning Notebook"));
    t.push(Object.assign(card(d, "11:00 AM", 25, "math", "📐 Math 3 — L" + (i + 1), { lid: "L010" + i }), { id: "k1_k1__math_L010" + i }));
    t.push(card(d, "2:30 PM", 5, "closing_nb", "Closing Notebook"));
  });
  const sp = Object.assign(card("monday", "10:30 AM", 20, "spell", "✏️ All About Spelling 4 — Lesson 20", { lid: "L0020", mom: "required", detail: "words + dictation" }), { id: "k1_k1__spell_L0020" });
  t.push(sp);
  return { tasks: t, checked: { [sp.id]: "10:50 AM Dec 7" } };
}
function world(o) {
  const writes = [], toasts = [], relays = [], opened = [];
  const subs = o.subjects || SUBJ();
  const done = o.done || { spell: ["L0020"] };
  const ctx = {
    console, JSON, Object, Array, String, Number, Math, Set, RegExp, parseInt, isNaN, Date: frozen(o.today || ISO.tuesday, o.clock),
    weekData: { tasks: o.tasks }, checked: o.checked || {}, claimed: {}, momMoves: o.momMoves || {}, histState: {}, WK: "week30", lastTasksWrite: 0,
    DAY_DT, rulesData: { schoolDay: { defaultStart: "10:00 AM", defaultEnd: "4:15 PM", lunchStart: "1:00 PM", lunchEnd: "2:00 PM" } },
    currData: { subjects: { k1: subs } },
    calToday: () => o.today || ISO.tuesday, _mlNowMin: () => (o.now == null ? 9 * 60 : o.now),
    lidsFor: (k, sk) => (subs[sk] && subs[sk].lessonIds) || null, lidDoneSet: (k, sk) => new Set(done[sk] || []),
    planBacked: (k, sk) => !!(subs[sk] && subs[sk].planId), lessonDayStamp: t => t,
    effectiveDay: t => { const m = ctx.momMoves[t.id]; return (m && m.mode === "push" && m.toDay) || t.day; },
    momHereCards: () => o.mom !== false, momHere: () => o.mom !== false,
    schedOvKidOff: () => false, smapIsKidOff: () => false,
    relayWeek: (why, info) => relays.push([why, info]), fdtOpen: id => opened.push(id),
    sv: () => {}, dbg: () => {}, nowTs: () => "9:00 AM Dec 8", esc: s => String(s == null ? "" : s), cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1),
    gwShowToast: m => toasts.push(m), renderAll: () => {}, schedCascade: () => {}, closeDlg: () => {},
    _dryRun: () => !!o.dryrun, db: { ref: p => ({ update: u => writes.push([p, u]), set: v => writes.push([p, v, "SET"]) }) },
  };
  vm.createContext(ctx);
  const FNS = ["toMin", "fromMin", "mpNextLesson", "_seqFillTitle", "planIdFor", "fxIsClass", "fdtIsoOf", "fdtKidOff", "stJ",
    "stTodayIso", "stDsOf", "stNowMin", "stLunchWin", "stLunchFor", "stLunchLeaf", "stLunchRule", "_pushDateStr", "keepScroll"].map(slice).join("\n");
  vm.runInContext(FNS + "\n" + NLH, ctx);
  return { ctx, writes, toasts, relays, opened, run: e => vm.runInContext(e, ctx) };
}

console.log("(a) the right next lesson is offered");
{
  const W0 = week(); const W = world({ tasks: W0.tasks, checked: W0.checked });
  const L = W.run("nlhOffers('k1')");
  const sp = L.find(x => x.sk === "spell");
  ok("spelling offers Lesson 21 (20 done; 21 and 22 dropped from the week), named for Mom", sp && sp.nx.lid === "L0021" && sp.name === "All About Spelling 4: Lesson 21", sp && [sp.nx.lid, sp.name]);
  ok("the card id is the plan's own id for that lesson", sp && sp.nx.id === "k1_k1__spell_L0021", sp && sp.nx.id);
  const mt = L.find(x => x.sk === "math");
  ok("math (L1–L5 on this week's cards) offers L6, the first lesson not on the week", mt && mt.nx.lid === "L0105", mt && mt.nx.lid);
  ok("a fixed-time class and a paused subject are not offered", !L.some(x => x.sk === "piano" || x.sk === "rest"), L.map(x => x.sk));
}

console.log("(b) it joins the chosen day's lineup at the usual time, or the first free slot");
{
  const W0 = week(); const W = world({ tasks: W0.tasks, checked: W0.checked });
  const c = W.run("nlhPlace('k1','wednesday','spell')");
  ok("Wednesday (a later day): the card goes in at the subject's usual time, 10:30 AM (its card's time this week)", c && c.day === "wednesday" && c.time === "10:30 AM", c && [c.day, c.time]);
  ok("a normal unchecked lesson card: lesson 21, its title, 20 min, Mom, device and detail from the subject's card", c && c.lid === "L0021" && c.title === "✏️ All About Spelling 4 — Lesson 21" && c.dur === 20 && c.mom === "required" && c.device === "paper" && c.detail === "words + dictation" && !W.ctx.checked[c.id], c);
  ok("no master-pull / get-ahead bonus flags, no set time, no Mom-move record — it relays by the rules", c && !c.masterPull && !c.gotAhead && !c.pulledFrom && !c.fixedAt && !Object.keys(W.ctx.momMoves).length);
  ok("marked momAdded (only so the lesson re-stamp never takes it off the week)", c && c.momAdded === true);
  ok("it is in the week", W0.tasks.some(t => t.id === c.id));
  ok("ONE targeted write: set of the new card's own path (never a whole node)", W.writes.length === 1 && W.writes[0][0] === "week30/tasks/k1_k1__spell_L0021" && W.writes[0][2] === "SET" && W.writes[0][1].lid === "L0021", W.writes.map(w => w[0]));
  ok("then the week re-lays by the rules: relayWeek('curriculum') for this kid + subject", W.relays.length === 1 && W.relays[0][0] === "curriculum" && JSON.stringify(W.relays[0][1].subjects) === JSON.stringify([{ kid: "k1", sk: "spell" }]), W.relays);
  // Thursday: 10:30 taken → the first free slot after the Morning Notebook
  const W1 = week(); W1.tasks.push(card("thursday", "10:05 AM", 25, "art", "Art"), card("thursday", "10:30 AM", 30, "art", "Art 2"));
  const Wb = world({ tasks: W1.tasks, checked: W1.checked });
  const c2 = Wb.run("nlhPlace('k1','thursday','spell')");
  ok("usual 10:30 taken → first free slot that day (11:25 AM, after math 11:00–11:25)", c2 && c2.day === "thursday" && c2.time === "11:25 AM", c2 && c2.time);
  const W2 = week(); const Wt = world({ tasks: W2.tasks, checked: W2.checked, now: 12 * 60 + 10 });
  const c3 = Wt.run("nlhPlace('k1','tuesday','spell')");
  ok("today (12:10 PM) → after now, before lunch (12:10 PM)", c3 && c3.day === "tuesday" && c3.time === "12:10 PM", c3 && c3.time);
  const Wt2 = world({ tasks: week().tasks, checked: week().checked, now: 12 * 60 + 50 });
  const c4 = Wt2.run("nlhPlace('k1','tuesday','spell')");
  ok("today at 12:50 → a 20-min lesson steps over lunch to 2:00 PM", c4 && c4.time === "2:00 PM", c4 && c4.time);
  const W3 = week(); const Wd = world({ tasks: W3.tasks, checked: W3.checked, dryrun: true });
  const c5 = Wd.run("nlhPlace('k1','wednesday','spell')");
  ok("?dryrun=1 writes nothing to the database (the re-lay door is inert under dryrun itself)", c5 && Wd.writes.length === 0, Wd.writes.length);
}

console.log("(c) no offer for a past day, none in kid view");
{
  const W0 = week(); const W = world({ tasks: W0.tasks, checked: W0.checked });
  ok("Monday (yesterday): no button, and placing is refused", W.run("nlhBtnHTML('monday','k1')") === "" && W.run("nlhPlace('k1','monday','spell')") === null && W.writes.length === 0);
  ok("today and later days of the week show the button", /Next lesson here/.test(W.run("nlhBtnHTML('tuesday','k1')")) && /nlhOpen\('k1','friday'\)/.test(W.run("nlhBtnHTML('friday','k1')")));
  ok("the all-kids / Mom views show no button", W.run("nlhBtnHTML('wednesday','all')") === "" && W.run("nlhBtnHTML('wednesday','mom')") === "");
  const K = world({ tasks: week().tasks, checked: week().checked, mom: false });
  ok("kid view: no button, the list never opens, placing is refused", K.run("nlhBtnHTML('wednesday','k1')") === "" && (K.run("nlhOpen('k1','wednesday'); nlhState") === null) && K.run("nlhPlace('k1','wednesday','spell')") === null && K.writes.length === 0);
  ok("index.html: the day banner draws it (Mom checks are inside nlhBtnHTML)", /nlhBtnHTML\(day,kid\)/.test(src));
}

console.log("(d) a pinned subject: Wednesday stays Wednesday, Thursday is laid by the rules and never disappears");
const PIN = () => { const s = SUBJ(); s.spell.lessonDay = "Wed"; s.spell.lessonDayMissed = "wait"; s.spell.momDays = [1, 2, 3]; return s; };
// the REAL lesson re-stamp (seqFillNormalize, run on every week write)
function seqWorld(tasks, checked, subjects) {
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, RegExp, Date: frozen(ISO.tuesday), parseInt, isNaN,
    checked, claimed: {}, momMoves: {}, DAY_DT, currData: { subjects: { k1: subjects }, done: { k1: { spell: { L0020: { day: ISO.monday } } } } },
    planBacked: (k, sk) => !!(subjects[sk] && subjects[sk].planId), lidsFor: (k, sk) => (subjects[sk] && subjects[sk].lessonIds) || null,
    lidDoneSet: (k, sk) => new Set(sk === "spell" ? ["L0020"] : []), lessonDayStamp: t => t, dbg: () => {}, _todayStr: () => ISO.tuesday };
  vm.createContext(ctx);
  vm.runInContext(slice("toMin") + "\n" + LD + "\n" + SEQ, ctx);
  ctx.__t = tasks; vm.runInContext("seqFillNormalize(__t,'test')", ctx);
  return tasks;
}
const spellOf = (tasks, id) => tasks.find(x => x.id === id);
{
  const W0 = week(); const W = world({ tasks: W0.tasks, checked: W0.checked, subjects: PIN() });
  const c = W.run("nlhPlace('k1','wednesday','spell')");
  const t1 = JSON.parse(JSON.stringify(W0.tasks)); seqWorld(t1, W0.checked, PIN());
  const k = spellOf(t1, c.id);
  ok("added on Wednesday (its lesson day): the re-stamp keeps Lesson 21 on Wednesday", k && k.day === "wednesday" && k.lid === "L0021", k);
  const Wt = week(); const Wh = world({ tasks: Wt.tasks, checked: Wt.checked, subjects: PIN() });
  const ct = Wh.run("nlhPlace('k1','thursday','spell')");
  ok("Mom can add it on Thursday (not one of its days)", ct && ct.day === "thursday" && ct.lid === "L0021", ct && [ct.day, ct.lid]);
  const t2 = JSON.parse(JSON.stringify(Wt.tasks)); seqWorld(t2, Wt.checked, PIN());
  const k2 = spellOf(t2, ct.id);
  ok("the real re-stamp keeps it in the week holding Lesson 21 (never vanishes)", k2 && k2.lid === "L0021" && k2.title === "✏️ All About Spelling 4 — Lesson 21", k2);
  const t3 = JSON.parse(JSON.stringify(Wt.tasks)); t3.forEach(x => { delete x.momAdded; }); seqWorld(t3, Wt.checked, PIN());
  ok("(control: momAdded taken away) the same pass takes it off the week — the 2026-12-08 vanish", !spellOf(t3, ct.id), t3.filter(x => x.subjectKey === "spell").map(x => x.id));
  // unpinned: a momAdded card is an ordinary slot — the rules re-stamp it in order
  const s4 = SUBJ(); const t4 = JSON.parse(JSON.stringify(Wt.tasks));
  t4.push(Object.assign(card("wednesday", "10:30 AM", 20, "spell", "✏️ All About Spelling 4 — Lesson 23", { lid: "L0023" }), { id: "k1_k1__spell_L0023" }));
  seqWorld(t4, Wt.checked, s4);
  const sp4 = t4.filter(x => x.subjectKey === "spell" && !Wt.checked[x.id]).sort((a, b) => ["monday", "tuesday", "wednesday", "thursday", "friday"].indexOf(a.day) - ["monday", "tuesday", "wednesday", "thursday", "friday"].indexOf(b.day));
  ok("unpinned subject: it is re-stamped by the normal rules like any slot (Wed takes 21, Thu takes 22), still in the week", sp4.length === 2 && sp4[0].lid === "L0021" && sp4[1].lid === "L0022" && sp4[1].day === "thursday", sp4.map(x => x.day + ":" + x.lid));
  ok("index.html: the keep-not-drop is in seqFillNormalize, for momAdded only", /if\(c&&c\.momAdded\) _keep\[c\.id\]=1;/.test(slice("seqFillNormalize")));
}

console.log("(e) it still exists, with its lesson, after the real cascade");
{
  const FNS = ["toMin", "fromMin", "_parseCheckTs", "_dismissed", "_normOrderArr", "taskDevice", "taskSubject", "taskTier", "capFor", "capForDisplay",
    "catchupDayCap", "isCatchupCapped", "subjNoCarry", "applyStickyOrder", "packDay", "packAround", "cascadeIntraWeek",
    "fxSplitDay", "fxCtxWithClasses", "fxLaneOf", "fdtWinOf", "fdtPinned"].map(slice).join("\n");
  const WEEK = DAY_DT;
  function run(today, clock, tasks, momMoves, subjects, sweep) {
    const writes = [];
    const env = { DAY_DT: WEEK, WK: "week30", ROSTER: ["k1"], weekData: { tasks }, checked: {}, claimed: {}, histState: {}, momMoves,
      currData: { subjects: { k1: subjects } }, rulesData: {}, fbCurrLoaded: true, _cascNowMin: clock, DEFAULT_DAY_CAP: 2, lastTasksWrite: 0,
      smapIsKidOff: () => null, schedOv: () => null, schedOvKidOff: () => null, satCutoffMin: () => null, satApplyCutoff: () => {},
      gwGetSubjects: () => ({}), fxWindow: () => null,
      sv: () => {}, dbg: () => {}, renderAll: () => {}, safeWriteTasks: () => {}, lockHeldByOther: () => false, _dryRun: () => false,
      db: { ref: p => ({ update: o => { writes.push(o); return Promise.resolve(); }, set: () => Promise.resolve() }) }, Date: frozen(today, String(Math.floor(clock / 60)).padStart(2, "0") + ":" + String(clock % 60).padStart(2, "0")),
      console, JSON, Math, Object, Array, Set, Map, String, Number, parseInt, isNaN, Promise };
    const keys = Object.keys(env);
    new Function(...keys, "\"use strict\";" + LD + "\n" + FNS + "; cascadeIntraWeek(" + (sweep ? "true" : "") + "); return null;")(...keys.map(k => env[k]));
    return { tasks, writes };
  }
  const mk = (id, day, time, sk, title, x) => Object.assign({ id, who: "k1", day, time, dur: 20, device: "paper", mom: "none", subjectKey: sk, title }, x || {});
  const added = (day) => mk("k1_k1__spell_L0021", day, "10:30 AM", "spell", "✏️ All About Spelling 4 — Lesson 21", { lid: "L0021", momAdded: true });
  const busy = () => [mk("old_tue", "tuesday", "10:30 AM", "art", "Art — a", { dur: 30 }), mk("old_tue2", "tuesday", "11:00 AM", "art", "Art — b", { dur: 30 }),
    mk("th1", "thursday", "10:00 AM", "math", "📐 Math 3 — L4", { lid: "L0103", dur: 25 }), mk("th2", "thursday", "10:25 AM", "reading", "Reading", { dur: 30 })];
  const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  for (const subj of [["unpinned", SUBJ], ["pinned", PIN]]) for (const sweep of [false, true]) {
    const p = added("thursday"); const tasks = busy().concat([p]);
    const r = run(ISO.wednesday, sweep ? 20 * 60 : 9 * 60, tasks, {}, subj[1](), sweep);
    const q = r.tasks.find(t => t.id === p.id);
    ok(subj[0] + ", " + (sweep ? "8 PM sweep" : "listener pass") + " on Wednesday (Tuesday's leftovers sweep into Thursday): the added Thursday lesson is still in the week with Lesson 21, on Thursday or later", q && q.lid === "L0021" && q.title === "✏️ All About Spelling 4 — Lesson 21" && DAYS.indexOf(q.day) >= 3 && !r.tasks.some(t => t.day === "tuesday"), q && [q.day, q.time]);
  }
  { const p = added("wednesday"); const r = run(ISO.tuesday, 20 * 60, [mk("old_mon", "monday", "10:30 AM", "art", "Art", { dur: 30 }), p], {}, PIN(), true);
    const q = r.tasks.find(t => t.id === p.id);
    ok("added on Wednesday (an allowed day), Tuesday's 8 PM sweep leaves it on Wednesday", q && q.day === "wednesday" && q.lid === "L0021", q && q.day); }
  { const p = added("tuesday");
    const r = run(ISO.wednesday, 9 * 60, [p], {}, SUBJ(), false);
    ok("left undone past its day it is owed like any lesson (swept forward, still Lesson 21)", r.tasks[0].day !== "tuesday" && r.tasks[0].lid === "L0021", r.tasks[0].day); }
}

console.log("(e) the real subject re-lay (_reprojectPlan) never takes it off the week");
{
  const a = src.indexOf("function _reprojectPlan("); let i = src.indexOf("{", a), d = 0, j = i;
  for (; j < src.length; j++) { if (src[j] === "{") d++; else if (src[j] === "}") { d--; if (!d) break; } }
  const days = src.match(/const _RP_DAYS=[^;]+;/)[0];
  const toMin = s => { const m = /(\d+):(\d+)\s*([AP]M)/.exec(s || ""); if (!m) return 0; return (+m[1] % 12 + (m[3] === "PM" ? 12 : 0)) * 60 + +m[2]; };
  const fromMin = n => { let h = Math.floor(n / 60), m = n % 60, ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + String(m).padStart(2, "0") + " " + ap; };
  const RP = new Function(days + "\n" + src.slice(a, j + 1) + "\nreturn _reprojectPlan;")();
  const ID = "k1_k1__spell_L0021";
  const live = () => [{ id: ID, who: "k1", subjectKey: "spell", day: "thursday", time: "10:30 AM", dur: 20, lid: "L0021", title: "✏️ All About Spelling 4 — Lesson 21", momAdded: true }];
  const opts = { todayDay: "wednesday", nowMin: 540, checked: {}, claimed: {}, toMin, fromMin, dayCtx: () => ({}), packAround: null, dayCap: 1, doneLids: [] };
  const L1 = live(); const r1 = RP("k1", "spell", L1, [], opts);
  ok("the pattern has no slot for it this week → it stays (kept), nothing removed", r1.tasksAfter.some(t => t.id === ID) && r1.summary.kept.indexOf(ID) >= 0 && !(ID in r1.upd), r1.summary);
  const L2 = live(); const r2 = RP("k1", "spell", L2, [{ id: ID, who: "k1", subjectKey: "spell", day: "friday", time: null, dur: 20, lid: "L0021", title: "✏️ All About Spelling 4 — Lesson 21" }], opts);
  ok("the pattern wants it on another day → the rules move it there, still Lesson 21", r2.tasksAfter.some(t => t.id === ID && t.day === "friday" && t.lid === "L0021"), r2.summary);
}

console.log("(f) never offered twice; next week treats it normally");
{
  const W0 = week(); const W = world({ tasks: W0.tasks, checked: W0.checked });
  const c = W.run("nlhPlace('k1','wednesday','spell')");
  const sp = W.run("nlhOffers('k1')").find(x => x.sk === "spell");
  ok("after Lesson 21 is placed the list offers Lesson 22, never 21 again", c && sp && sp.nx.lid === "L0022", sp && sp.nx.lid);
  const c2 = W.run("nlhPlace('k1','thursday','spell')");
  ok("a second tap places Lesson 22 (a new card), not a copy of 21", c2 && c2.lid === "L0022" && W0.tasks.filter(t => t.lid === "L0021").length === 1);
  ok("a card already on the week with that id is never laid again", (function () { const n = W0.tasks.length; W.run("weekData.tasks.push({id:'k1_k1__spell_L0023',who:'k1',day:'friday',time:'10:30 AM',subjectKey:'spell',title:'x — Lesson 23',lid:'L0023'})"); const off = W.run("nlhOffers('k1')").find(x => x.sk === "spell"); return !off && W.run("nlhPlace('k1','friday','spell')") === null; })());
  // next week: done → the plan goes on after it; undone → it is owed
  const Wd = world({ tasks: [], done: { spell: ["L0020", "L0021"] } });
  ok("next week, Lesson 21 checked (done record): the plan's next is Lesson 22", Wd.run("mpNextLesson('k1','spell')").lid === "L0022");
  const Wu = world({ tasks: [], done: { spell: ["L0020"] } });
  ok("next week, Lesson 21 left undone: Lesson 21 is owed (offered again), and its id is the same plan id (no duplicate)", Wu.run("mpNextLesson('k1','spell')").lid === "L0021" && Wu.run("mpNextLesson('k1','spell')").id === "k1_k1__spell_L0021");
}

console.log("(g) the spelling test card logic recognises it");
{
  const W0 = week(); const W = world({ tasks: W0.tasks, checked: W0.checked });
  const c = W.run("nlhPlace('k1','wednesday','spell')");
  const ST = src.match(/const ST_DECK=[^;]+;/)[0];
  const ctx = { console, JSON, Object, Array, String, Number, Math, Set, RegExp,
    unitStudies: { u1: { cardLessons: true, kidStage: { k1: { subject: "spell", stage: 4, path: "week" } }, decks: [{ key: "AAS Words", cards: [{ stage: 4, lesson: 20, order: 1, front: "w1" }, { stage: 4, lesson: 21, order: 1, front: "w2" }] }] } } };
  vm.createContext(ctx);
  vm.runInContext(ST + "\n" + ["stEnroll", "stPath", "stParseLesson", "stIsLessonDay", "stWords", "stTarget", "stLessonTest"].map(slice).join("\n"), ctx);
  ctx.__c = c; const r = vm.runInContext("stLessonTest(__c)", ctx);
  ok("stLessonTest picks up the new Lesson 21 card (Practice Week → Lesson 20's words)", r && r.tg && r.tg.key === "L4-20", r && r.tg && r.tg.key);
  ctx.__x = Object.assign({}, c, { subjectKey: "math" });
  ok("(control) a non-spelling card gets no test", vm.runInContext("stLessonTest(__x)", ctx) === null);
}

console.log("the list pop-up, and the optional time");
{
  const els = {};
  const mkEl = id => ({ id, style: {}, innerHTML: "", scrollTop: 0, remove() { delete els[this.id]; } });
  const W0 = week(); const W = world({ tasks: W0.tasks, checked: W0.checked });
  W.ctx.document = { getElementById: id => els[id] || null, querySelector: sel => els[sel.replace("#", "")] || null, createElement: () => mkEl(""), body: { appendChild: el => { els[el.id] = el; } } };
  W.run("nlhOpen('k1','wednesday')");
  const h = (els["nlh-ov"] || {}).innerHTML || "";
  ok("lists each subject's next lesson as a tap row, with a ⏰ beside it", /All About Spelling 4: Lesson 21/.test(h) && /Math 3: L6/.test(h) && /nlhPick\('spell'\)/.test(h) && /nlhPick\('spell',1\)/.test(h), h.slice(0, 200));
  ok("the list redraws through keepScroll (a tap never jumps it to the top)", /keepScroll\("#nlh-list"/.test(slice("nlhRender")));
  W.run("nlhPick('spell')");
  ok("a row tap adds the card and closes the list; no time sheet", W0.tasks.some(t => t.id === "k1_k1__spell_L0021") && !els["nlh-ov"] && !W.opened.length && W.toasts.some(m => /Lesson 21 added to Wednesday/.test(m)), W.toasts);
  W.run("nlhOpen('k1','thursday')"); W.run("nlhPick('math',1)");
  ok("⏰ adds it and opens the card's own existing Set-a-time sheet (fdtOpen) on the new card", W.opened.length === 1 && W.opened[0] === "k1_k1__math_L0105" && W0.tasks.some(t => t.id === "k1_k1__math_L0105"), W.opened);
  ok("no Mom-move record, so the card's own ⏰ is not hidden (fdtKind hides it only for a card another button moved)", !Object.keys(W.ctx.momMoves).length && /if\(mv&&!fdtRec\(t\)\) return "";/.test(slice("fdtKind")));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

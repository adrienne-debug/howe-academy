// test_garden_jobs.js — GARDENJOBS (plan step 7, design NOTES_garden_jobs_design.md, approved 2026-12-03).
// gardenjobs.js alone, in a vm with a made-up family (kids "ava" and "ben") and a fake database whose writes can be answered
// (resolved) or refused (rejected) by hand. No garden.js, no index.html, no real database.
//   run:  node test_garden_jobs.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 300) + ")" : "")); } };
const SRC = fs.readFileSync(path.join(__dirname, "gardenjobs.js"), "utf8");
const TODAY = "2027-03-10";

function world(o) {
  o = o || {};
  const writes = [], listeners = {}, answers = [];
  const db = {
    ref: p => ({
      update: up => { writes.push(JSON.parse(JSON.stringify(up))); return new Promise((res, rej) => answers.push({ res, rej })); },
      on: (ev, fn) => { (listeners[p] = listeners[p] || []).push(fn); },
      off: (ev, fn) => { listeners[p] = (listeners[p] || []).filter(f => f !== fn); },
      once: () => Promise.resolve({ val: () => null })
    })
  };
  const w = {
    window: null, console: { warn: () => {}, log: () => {} }, Promise, JSON, Math, Date, Object, String, Number, Array, isFinite,
    setTimeout: (f) => { w._timers.push(f); return w._timers.length; }, clearTimeout: () => {}, _timers: [],
    _todayStr: () => o.today || TODAY, _dryRun: () => !!o.dry, momHere: () => o.role !== "dad" && o.role !== "kid", _kioskD: () => o.role === "dad",
    ROSTER_DEF: [{ id: "ava", name: "Ava", color: "#f00" }, { id: "ben", name: "Ben", color: "#00f" }],
    calendarData: { events: {} }, momdayData: {}, daddayData: {}, bank: {}, toasts: [],
    gwShowToast: m => w.toasts.push(m),
    document: { getElementById: () => null, createElement: () => ({}), head: { appendChild: () => {} } },
    bankDirect: () => { w.paid = (w.paid || 0) + 1; return "bdX"; }, bankDirectRemove: () => { w.paid = -99; }, cuUnpay: () => { w.paid = -99; }
  };
  if (o.db !== false) w.db = db;
  w.window = w;
  vm.createContext(w);
  vm.runInContext(SRC, w);
  const T = w._gjTest, marks = [], draws = { n: 0 };
  const ctx = { role: o.role === "dad" ? "dad" : "mom", isDone: o.isDone || (() => false), markDone: (r, d, id) => { marks.push([r, d, id]); return o.markOk !== false; }, redraw: () => draws.n++ };
  T.setCtx(ctx);
  return { w, T, J: w.HA_GARDEN_JOBS, writes, listeners, answers, marks, draws, ctx };
}
const lineS = { k: "s", crop: "tomato", key: "indoors-spring", year: 2027, season: "spring", how: "indoors", f: "sown", name: "Tomatoes", emoji: "🍅", act: "Start indoors under lights", start: "2027-03-01", due: "2027-03-20" };
const lineG = { k: "g", pid: "p1abc", step: "potup", f: "potted", crop: "pepper", name: "Peppers", emoji: "🫑", act: "Pot up", due: "2027-03-14" };
const lineU = { k: "u", crop: "bean", key: "pick", year: "2027", name: "Beans", emoji: "🫘", act: "Pick the beans", due: "2027-03-12" };
const lineU2 = { k: "u", crop: "bean", key: "water", pid: "p9xyz", name: "Beans", act: "Water" };

console.log("# the door: only its own paths, never school, never a held event");
{
  const { T } = world();
  const OK = T.OK;
  ["garden/jobs/j123abcd", "garden/jobs/j123abcd/mk", "momday/2027-03-10/todos/gdj123abcd", "dadday/2027-03-10/todos/gdj123abcd/done",
    "momday/2027-03-10/todos/gdj123abcd/doneOn", "gardenJobs/ava/j123abcd", "calendar/events/ev_20270310_ab12c"].forEach(p => ok("allowed: " + p, OK.test(p)));
  ["week12/tasks/ava", "week12_tasks", "config/schedule", "settings/codeVersion", "curriculum/lessons/x", "calendar/vacations/v1", "calendar/holidays/h1",
    "calendar/coops/c1", "calendar/kidOverrides/x", "calendar/coopMomDays/x", "calendar/events/ev_20270310_ab12c/hold", "calendar/events/ev_20270310_ab12c/mins",
    "calendar/events/abc", "calendar/events", "garden/plantings/p1", "garden/jobs", "garden/jobs/j123abcd/t", "garden/place", "seasonJobs/ava/x",
    "momday/2027-03-10/todos/t123", "momday/2027-03-10/todos/gdj123abcd/text", "gardenJobs/ava/j123abcd/done", "gardenJobs/ava/j123abcd/bid",
    "gardenJobs/ava", "bank/ava/adjustments/x", "momday/2027-03-10"].forEach(p => ok("refused: " + p, !OK.test(p)));
  const ev = { title: "🍅 Tomatoes", date: "2027-03-12", time: "", who: "family", emoji: "🌱", addedBy: "mom" };
  ok("an event with the calendar's six keys passes", T.evRecOk(ev));
  ok("an event with hold is refused", !T.evRecOk(Object.assign({}, ev, { hold: true })));
  ok("an event with mins is refused", !T.evRecOk(Object.assign({}, ev, { mins: 60 })));
  ok("an event with a time is refused (date only)", !T.evRecOk(Object.assign({}, ev, { time: "9:00 AM" })));
  ok("an event for one kid only is refused (family only)", !T.evRecOk(Object.assign({}, ev, { who: "ava" })));
  ok("a 61-letter title is refused", !T.evRecOk(Object.assign({}, ev, { title: "x".repeat(61) })));
}

console.log("\n# lines and refs");
{
  const { T } = world();
  ok("a start line's ref is crop|key|year (garden.js's lineMap id)", T.refOf(lineS) === "s|tomato|indoors-spring|2027");
  ok("a seedling step's ref is pid|step", T.refOf(lineG) === "g|p1abc|potup");
  ok("an upkeep line's ref carries its year, or its planting", T.refOf(lineU) === "u|bean|pick|y2027" && T.refOf(lineU2) === "u|bean|water|p9xyz");
  ok("the facts kept are only what the garden's Done needs", JSON.stringify(T.factsOf(lineS)) === JSON.stringify({ crop: "tomato", key: "indoors-spring", year: 2027, season: "spring", how: "indoors", f: "sown" })
    && JSON.stringify(T.factsOf(lineG)) === JSON.stringify({ pid: "p1abc", step: "potup", f: "potted", crop: "pepper" })
    && JSON.stringify(T.factsOf(lineU2)) === JSON.stringify({ crop: "bean", key: "water", pid: "p9xyz" }));
  ok("a line with a made-up kind can't be sent", !T.lineOk({ k: "x", crop: "a" }) && !T.lineOk({ k: "g", pid: "p1", step: "potup", f: "fly" }));
}

console.log("\n# Mom sends to her own list");
{
  const { w, T, writes, answers } = world();
  const s = T.sendUp(lineS, { to: "mom", day: TODAY, t: "🍅 Tomatoes: start indoors" }, "mom", "jA1bcdefg");
  ok("one update: the job record and the copy", !s.err && Object.keys(s.up).sort().join() === "garden/jobs/jA1bcdefg,momday/2027-03-10/todos/gdjA1bcdefg", s);
  const r = s.up["garden/jobs/jA1bcdefg"], c = s.up["momday/2027-03-10/todos/gdjA1bcdefg"];
  ok("the record: kind, words, who, day, by, the start facts", r.k === "s" && r.to === "mom" && r.day === TODAY && r.by === "mom" && r.crop === "tomato" && r.f === "sown" && r.year === 2027 && typeof r.ts === "number");
  ok("the copy is the seasons / trips shape with gd", Object.keys(c).sort().join() === "done,gd,src,text,ts" && c.done === false && c.src === "garden" && c.gd === "jA1bcdefg" && /\(🌱 Garden\)$/.test(c.text));
  ok("every path passes the door", Object.keys(s.up).every(p => T.okPath(p, s.up[p])));
  ok("put sends ONE update and the job says Saving…", T.put(s.up, ["jA1bcdefg"]) && writes.length === 1 && T.pending().jA1bcdefg && T.stateOf("jA1bcdefg", T.data().jA1bcdefg) === "saving");
  ok("Mom's list shows the copy now (memory)", w.momdayData["2027-03-10"].todos.gdjA1bcdefg.gd === "jA1bcdefg");
  answers[0].res();
  return Promise.resolve().then(() => Promise.resolve()).then(() => {
    ok("the database says yes → no longer Saving…, it is open", !T.pending().jA1bcdefg && T.stateOf("jA1bcdefg", T.data().jA1bcdefg) === "open");
  }).then(part2);
}

function part2() {
  console.log("\n# a refused write never looks sent");
  const { w, T, writes, answers, J } = world();
  const s = T.sendUp(lineU, { to: "ava", day: TODAY, t: "Pick the beans", stars: "3" }, "mom", "jB1bcdefg");
  T.put(s.up, ["jB1bcdefg"]);
  ok("while it is out: the kid's job is Saving…, never 'sent'", T.stateOf("jB1bcdefg", T.data().jB1bcdefg) === "saving");
  answers[0].rej({ code: "PERMISSION_DENIED" });
  return new Promise(r => setTimeout(r, 0)).then(() => {
    ok("refused → the record is gone from this screen", !T.data().jB1bcdefg);
    ok("…the kid's copy too", T.copies()["gardenJobs/ava/jB1bcdefg"] === null || T.copies()["gardenJobs/ava/jB1bcdefg"] === undefined);
    ok("…and the page says so plainly", T.msg() === "Couldn’t save — try again.");
    ok("…and the line shows no chip for it", !/Saving|🧒/.test(J.lineHTML(lineU)));
    // a refused list send takes the copy off Mom's list in memory too
    const { w: w2, T: T2, answers: a2 } = world();
    const s2 = T2.sendUp(lineS, { to: "mom", day: TODAY, t: "x" }, "mom", "jC1bcdefg");
    T2.put(s2.up, ["jC1bcdefg"]);
    a2[0].rej(new Error("nope"));
    return new Promise(r => setTimeout(r, 0)).then(() => ok("a refused list send leaves nothing on Mom's list", !((w2.momdayData["2027-03-10"] || {}).todos || {}).gdjC1bcdefg));
  }).then(part3);
}

function part3() {
  console.log("\n# a kid's job: Mom only, stars she types");
  {
    const { T } = world();
    const base = { to: "ava", day: TODAY, t: "Pick the beans" };
    const none = T.sendUp(lineU, Object.assign({}, base, { stars: "" }), "mom", "jD1bcdefg");
    const k0 = none.up["gardenJobs/ava/jD1bcdefg"];
    ok("empty stars → no stars field (never preloaded)", !none.err && !("stars" in k0) && k0.gd === "jD1bcdefg" && k0.show === TODAY && k0.due === "2027-03-12");
    ok("0 stars → no stars field", !("stars" in T.sendUp(lineU, Object.assign({}, base, { stars: "0" }), "mom", "jD2bcdefg").up["gardenJobs/ava/jD2bcdefg"]));
    ok("3 stars → stars:3", T.sendUp(lineU, Object.assign({}, base, { stars: "3" }), "mom", "jD3bcdefg").up["gardenJobs/ava/jD3bcdefg"].stars === 3);
    ["51", "-1", "2.5", "lots"].forEach(v => ok("stars " + v + " refused", !!T.sendUp(lineU, Object.assign({}, base, { stars: v }), "mom", "jD4bcdefg").err));
    ok("no words → refused", !!T.sendUp(lineU, Object.assign({}, base, { t: "  " }), "mom", "jD5bcdefg").err);
    ok("a show day after its due day → refused", !!T.sendUp(lineU, Object.assign({}, base, { day: "2027-03-13" }), "mom", "jD6bcdefg").err);
    ok("a day before today → refused", !!T.sendUp(lineU, Object.assign({}, base, { day: "2027-03-09" }), "mom", "jD7bcdefg").err);
    ok("a name not on the roster can't get a job", !!T.sendUp(lineU, Object.assign({}, base, { to: "zed" }), "mom", "jD8bcdefg").err);
    const s = T.sendUp(lineU, Object.assign({}, base, { stars: "2" }), "mom", "jD9bcdefg");
    ok("Mom's kid send passes the door", Object.keys(s.up).every(p => T.okPath(p, s.up[p])));
    ok("the kid record has only t, show, due, stars, gd, ts", Object.keys(s.up["gardenJobs/ava/jD9bcdefg"]).sort().join() === "due,gd,show,stars,t,ts");
  }
  {
    const { T } = world({ role: "dad" });
    const s = T.sendUp(lineU, { to: "ava", day: TODAY, t: "Pick", stars: "2" }, "dad", "jE1bcdefg");
    ok("Dad's kid send is refused by the door (stars are wages — Mom only)", !Object.keys(s.up).every(p => T.okPath(p, s.up[p])) && !T.put(s.up, ["jE1bcdefg"]));
    const d = T.sendUp(lineS, { to: "dad", day: "2027-03-12", t: "Tomatoes" }, "dad", "jE2bcdefg");
    ok("Dad may send to his own list, on a later day", Object.keys(d.up).join().indexOf("dadday/2027-03-12/todos/gdjE2bcdefg") >= 0 && T.put(d.up, ["jE2bcdefg"]));
    const m = T.sendUp(lineS, { to: "mom", day: TODAY, t: "Tomatoes" }, "dad", "jE3bcdefg");
    ok("…and to Mom's list", T.put(m.up, ["jE3bcdefg"]));
    const w3 = world({ role: "dad" }); w3.J.lineHTML(lineU); w3.w.gdjSend(w3.T.refOf(lineU));
    ok("Dad's open form: My list, Mom's list, the calendar — no kids", (() => { const h = w3.J.lineHTML(lineU); return /My list/.test(h) && /Mom’s list/.test(h) && /Family calendar/.test(h) && !/🧒/.test(h); })());
    w3.w.gdjTo("ava"); ok("…and gdjTo can't pick a kid on Dad's link", w3.T.form().to === "");
  }
  {
    const { T } = world({ role: "kid" });
    const s = T.sendUp(lineS, { to: "mom", day: TODAY, t: "x" }, "mom", "jF1bcdefg");
    ok("a kid's device (not Mom, not Dad) can write nothing", !T.put(s.up, ["jF1bcdefg"]));
  }

  console.log("\n# the calendar: one plain event");
  {
    const { w, T } = world();
    const s = T.sendUp(lineS, { to: "cal", day: "2027-03-15", t: "🍅 Start tomatoes" }, "mom", "jG1bcdefg", "ev_20270315_abcde");
    const e = s.up["calendar/events/ev_20270315_abcde"];
    ok("job + event in one update", Object.keys(s.up).length === 2 && s.up["garden/jobs/jG1bcdefg"].ev === "ev_20270315_abcde");
    ok("the event is exactly {title, date, time:'', who:'family', emoji:'🌱', addedBy}", JSON.stringify(e) === JSON.stringify({ title: "🍅 Start tomatoes", date: "2027-03-15", time: "", who: "family", emoji: "🌱", addedBy: "mom" }));
    ok("no hold, no mins", !("hold" in e) && !("mins" in e));
    T.put(s.up, ["jG1bcdefg"]);
    ok("the calendar shows it now", w.calendarData.events.ev_20270315_abcde.title === "🍅 Start tomatoes");
    const up = T.takeUp("jG1bcdefg");
    ok("✕ takes the event and the job off in one update", JSON.stringify(up) === JSON.stringify({ "garden/jobs/jG1bcdefg": null, "calendar/events/ev_20270315_abcde": null }));
    ok("…and it passes the door", T.put(up, []) && !w.calendarData.events.ev_20270315_abcde && !T.data().jG1bcdefg);
    ok("an event id not made the calendar's way is refused", !T.okPath("calendar/events/ev_x", { title: "a", date: TODAY, time: "", who: "family", emoji: "🌱", addedBy: "mom" }));
    const w2 = world(); w2.J.lineHTML(lineS); w2.w.gdjSend(w2.T.refOf(lineS)); w2.w.gdjTo("cal");
    ok("the form says, next to the button, that everyone will see it", /Everyone who sees the family calendar will see this\./.test(w2.J.lineHTML(lineS)));
    ok("…and picks the line's start day when it is still ahead", w2.T.form().day === TODAY || w2.T.form().day >= TODAY);
  }

  console.log("\n# dry run: writes nothing");
  {
    const { T, writes, J, w } = world({ dry: true });
    J.lineHTML(lineS); w.gdjSend(T.refOf(lineS)); w.gdjTo("mom"); w.gdjSave();
    ok("a send in a dry run sends no update", writes.length === 0 && w.toasts.some(t => /Dry run/.test(t)));
    T.setData({ jH1bcdefg: { k: "s", t: "x", to: "mom", day: TODAY, by: "mom", ts: 1, crop: "tomato", key: "k", year: 2027, season: "spring", how: "indoors", f: "sown" } }, { "momday/2027-03-10/todos/gdjH1bcdefg": { done: true, doneOn: TODAY } });
    ok("the sync does nothing in a dry run", J.sync() === 0 && writes.length === 0);
  }

  console.log("\n# the form, end to end");
  {
    const { T, J, w, writes } = world();
    const h0 = J.lineHTML(lineS);
    ok("a line shows 📤 Send for Mom", /📤 Send/.test(h0) && /gdjSend\(/.test(h0));
    w.gdjSend(T.refOf(lineS));
    const h1 = J.lineHTML(lineS);
    ok("the form offers My list, Dad's list, each kid by name, the calendar", /My list/.test(h1) && /Dad’s list/.test(h1) && /🧒 Ava/.test(h1) && /🧒 Ben/.test(h1) && /Family calendar/.test(h1));
    ok("Send waits for a choice", /disabled>Send/.test(h1));
    w.gdjTo("ava");
    const h2 = J.lineHTML(lineS);
    ok("a kid: the words box is prefilled from the line, the stars box is empty", /value="🍅 Tomatoes: start indoors under lights"/.test(h2) && /type="number"[^>]*value=""/.test(h2));
    ok("…and says the stars are held for Mom's check like that kid's chores", /held for your check like Ava’s chores/.test(h2));
    w.gdjSet("t", "Help start the tomato seeds"); w.gdjSet("stars", "2"); w.gdjSave();
    ok("Send writes one update: the job and Ava's job", writes.length === 1 && Object.keys(writes[0]).sort().join() === "garden/jobs/" + T.last() + ",gardenJobs/ava/" + T.last());
    ok("the line now shows Saving… for it", /Saving/.test(J.lineHTML(lineS)));
    w.gdjSend(T.refOf(lineS)); w.gdjTo("ava"); w.gdjSave();
    ok("the same line to the same kid again → 'already'", writes.length === 1 && /already/.test(T.msg()));
    w.gdjCancel();
    const L = J.listHTML();
    ok("📤 Jobs sent lists it, with ↩ Undo right after sending", /Jobs sent \(1\)/.test(L) && /gdjUndo/.test(L));
  }

  console.log("\n# take back");
  {
    const { T } = world();
    const j = { k: "s", t: "x", to: "mom", day: TODAY, by: "mom", ts: 1, crop: "tomato", key: "k", year: 2027, season: "spring", how: "indoors", f: "sown" };
    T.setData({ jI1bcdefg: j }, { "momday/2027-03-10/todos/gdjI1bcdefg": { text: "x", done: false, ts: 1, src: "garden", gd: "jI1bcdefg" } });
    ok("an unticked copy: the job and the copy go together", JSON.stringify(T.takeUp("jI1bcdefg")) === JSON.stringify({ "garden/jobs/jI1bcdefg": null, "momday/2027-03-10/todos/gdjI1bcdefg": null }));
    T.setData({ jI1bcdefg: j }, { "momday/2027-03-10/todos/gdjI1bcdefg": { text: "x", done: true, ts: 1, src: "garden", gd: "jI1bcdefg" } });
    ok("a ticked copy is history: no take back", T.takeUp("jI1bcdefg") === null);
    ok("…and the door won't delete a ticked copy", !T.okPath("momday/2027-03-10/todos/gdjI1bcdefg", null));
    T.setData({ jI1bcdefg: j }, {});
    ok("a copy not known yet: no take back (never risk a ticked one)", T.takeUp("jI1bcdefg") === null);
    const k = Object.assign({}, j, { to: "ava", k: "u", crop: "bean", key: "pick", year: "2027" }); delete k.season; delete k.how; delete k.f;
    T.setData({ jI2bcdefg: k }, { "gardenJobs/ava/jI2bcdefg": { t: "x", show: TODAY, due: TODAY, gd: "jI2bcdefg", ts: 1, done: TODAY } });
    ok("a kid's ticked job can't be taken back", T.takeUp("jI2bcdefg") === null && !T.okPath("gardenJobs/ava/jI2bcdefg", null));
    T.setData({ jI2bcdefg: k }, { "gardenJobs/ava/jI2bcdefg": { t: "x", show: TODAY, due: TODAY, gd: "jI2bcdefg", ts: 1 } });
    ok("an unticked one: Mom's ✕ takes it back", JSON.stringify(T.takeUp("jI2bcdefg")) === JSON.stringify({ "garden/jobs/jI2bcdefg": null, "gardenJobs/ava/jI2bcdefg": null }));
  }
  part4();
}

function part4() {
  console.log("\n# ticks come back: plan()");
  const { T } = world();
  const t = TODAY;
  const S = (to, extra) => Object.assign({ k: "s", t: "x", to, day: t, by: "mom", ts: 1, crop: "tomato", key: "k", year: 2027, season: "spring", how: "indoors", f: "sown" }, extra || {});
  const copy = (done, doneOn) => ({ text: "x", done, ts: 1, src: "garden", gd: "j", doneOn });
  const run = (J, C, E, ld) => T.plan(J, C, E, () => ld, t);
  let p = run({ ja0001: S("dad") }, { "dadday/2027-03-10/todos/gdja0001": copy(true, "2027-03-09") }, {}, false);
  ok("Dad ticked his copy → the garden is marked with his day, and the job is settled", p.marks.length === 1 && p.marks[0].day === "2027-03-09" && p.up["garden/jobs/ja0001/mk"] === "2027-03-09", p);
  p = run({ ja0001: S("dad") }, { "dadday/2027-03-10/todos/gdja0001": copy(true, "2027-03-09") }, {}, true);
  ok("…already done in the garden → no second mark, just settled", p.marks.length === 0 && p.up["garden/jobs/ja0001/mk"] === "2027-03-09");
  p = run({ ja0001: S("mom") }, { "momday/2027-03-10/todos/gdja0001": copy(false) }, {}, true);
  ok("done in the garden first → Mom's open copy is ticked (crossed off today), never deleted", p.up["momday/2027-03-10/todos/gdja0001/done"] === true && p.up["momday/2027-03-10/todos/gdja0001/doneOn"] === t && !("momday/2027-03-10/todos/gdja0001" in p.up) && p.up["garden/jobs/ja0001/mk"] === t);
  p = run({ ja0001: S("mom") }, { "momday/2027-03-10/todos/gdja0001": copy(false) }, {}, false);
  ok("open copy, garden not done → nothing", Object.keys(p.up).length === 0 && p.marks.length === 0);
  p = run({ ja0001: S("mom") }, { "momday/2027-03-10/todos/gdja0001": null }, {}, false);
  ok("the copy was deleted from her list → the job record goes (the line can be sent again)", p.up["garden/jobs/ja0001"] === null);
  p = run({ ja0001: S("mom") }, {}, {}, false);
  ok("the copy hasn't arrived yet → nothing", Object.keys(p.up).length === 0);
  p = run({ ja0001: S("mom") }, { "momday/2027-03-10/todos/gdja0001": copy(true, t) }, {}, null);
  ok("the garden can't tell yet → nothing", Object.keys(p.up).length === 0 && p.marks.length === 0);
  p = run({ jk0001: S("ava") }, { "gardenJobs/ava/jk0001": { t: "x", show: t, due: t, gd: "jk0001", ts: 1, done: "2027-03-10", bid: "bd1" } }, {}, false);
  ok("the kid ticked it → the garden is marked with the kid's day", p.marks.length === 1 && p.marks[0].day === "2027-03-10" && p.up["garden/jobs/jk0001/mk"] === "2027-03-10");
  p = run({ jk0001: S("ava") }, { "gardenJobs/ava/jk0001": { t: "x", show: t, due: t, gd: "jk0001", ts: 1 } }, {}, true);
  ok("done in the garden first, kid not yet → the kid's job is LEFT ALONE (they can still tick it)", Object.keys(p.up).length === 0);
  p = run({ jc0001: S("cal", { ev: "ev_20270315_abcde" }) }, {}, { other: {} }, false);
  ok("the calendar event is gone → the job record goes", p.up["garden/jobs/jc0001"] === null);
  p = run({ jc0001: S("cal", { ev: "ev_20270315_abcde" }) }, {}, { ev_20270315_abcde: { date: "2027-03-15" } }, true);
  ok("a garden line done never removes its calendar date", Object.keys(p.up).length === 0);
  p = run({ jc0001: S("cal", { ev: "ev_20270315_abcde" }) }, {}, null, false);
  ok("calendar not known → nothing", Object.keys(p.up).length === 0);
  p = run({ jo0001: S("mom", { mk: "2027-01-01" }), jn0001: S("mom", { mk: "2027-03-01" }) }, {}, {}, false);
  ok("settled jobs drop off after 30 days (and only then)", p.up["garden/jobs/jo0001"] === null && !("garden/jobs/jn0001" in p.up));
  p = run({ ja0001: S("mom", { mk: "2027-03-05" }) }, { "momday/2027-03-10/todos/gdja0001": copy(false) }, {}, true);
  ok("an un-tick on a settled copy never undoes the garden", p.marks.length === 0 && Object.keys(p.up).length === 0);
  p = run({ ja0001: S("dad") }, { "dadday/2027-03-10/todos/gdja0001": copy(true, "2027-04-01") }, {}, false);
  ok("a tick day in the future is held to today", p.marks[0].day === t);

  console.log("\n# sync(): marks through ctx.markDone, never pays");
  {
    const { T, J, marks, writes, w } = world();
    T.setData({ ja0001: S("dad"), jk0001: S("ava") }, { "dadday/2027-03-10/todos/gdja0001": copy(true, t), "gardenJobs/ava/jk0001": { t: "x", show: t, due: t, gd: "jk0001", ts: 1, done: t, bid: "bd1" } });
    const n = J.sync();
    ok("two garden lines marked, through the ctx", marks.length === 2 && n > 0 && writes.length === 1 && writes[0]["garden/jobs/ja0001/mk"] === t && writes[0]["garden/jobs/jk0001/mk"] === t);
    ok("no bank call from this file, ever", !w.paid);
  }
  {
    const { T, J, writes } = world({ markOk: false });
    T.setData({ ja0001: S("dad") }, { "dadday/2027-03-10/todos/gdja0001": copy(true, t) });
    J.sync();
    ok("garden.js refused the mark → the job is NOT settled (it tries again later)", writes.length === 0);
  }
  {
    // GARDENJOBSHOOK (the hub's turn 2026-12-03): garden.js needs the job's id to make the line's own record (one id per job)
    const { T, J, marks } = world();
    T.setData({ ja0001: S("dad"), jk0001: S("ava") }, { "dadday/2027-03-10/todos/gdja0001": copy(true, t), "gardenJobs/ava/jk0001": { t: "x", show: t, due: t, gd: "jk0001", ts: 1, done: t, bid: "bd1" } });
    J.sync();
    ok("markDone is handed the job's id too", marks.map(m => m[2]).sort().join() === "ja0001,jk0001");
  }
  {
    // GARDENJOBSHOOK: garden.js's GD_OK names every garden/ path — a job path must pass it as well as this file's own check
    const { T, J, ctx } = world();
    const rec = Object.assign({ t: "Pot up", to: "mom", day: TODAY, by: "mom", ts: 1 }, { k: "g", pid: "p1abc", step: "potup", f: "potted", crop: "pepper" });
    ok("HA_GARDEN_JOBS.okPath is the same check (garden.js put() uses it for garden/jobs)", J.okPath === T.okPath && T.okPath("garden/jobs/jok001", rec));
    T.setCtx(Object.assign({}, ctx, { OK: /^garden\/(place|plantings\/[a-z0-9]+)$/ }));
    ok("a GD_OK without garden/jobs → refused here too", !T.okPath("garden/jobs/jok001", rec) && !T.put({ "garden/jobs/jok001": rec }, []));
    T.setCtx(Object.assign({}, ctx, { OK: /^garden\/(place|jobs\/[A-Za-z0-9_-]{4,40}(\/mk)?)$/ }));
    ok("a GD_OK with it → allowed; the other paths (lists, kids, calendar) don't depend on GD_OK", T.okPath("garden/jobs/jok001", rec) && T.okPath("momday/" + TODAY + "/todos/gdjok001", { text: "x", done: false, ts: 1, src: "garden", gd: "jok001" }));
  }

  console.log("\n# listening: only while the page is open");
  {
    const { w, J, listeners } = world();
    J.start({ role: "mom", isDone: () => false, markDone: () => true, redraw: () => {} });
    ok("start listens to garden/jobs", (listeners["garden/jobs"] || []).length === 1);
    listeners["garden/jobs"][0]({ val: () => ({ ja0001: S("dad"), jc0001: S("cal", { ev: "ev_20270315_abcde" }), js0001: S("mom", { mk: t }) }) });
    ok("…and to each open copy — not the settled one, not the calendar one", (listeners["dadday/2027-03-10/todos/gdja0001"] || []).length === 1 && !listeners["momday/2027-03-10/todos/gdjs0001"] && Object.keys(listeners).length === 2);
    J.stop();
    ok("stop drops every listener", Object.keys(listeners).every(k => !listeners[k].length));
  }

  console.log("\n# the hub's fixes 2026-12-03: words cut at a word · the calendar day · listeners never throw");
  {
    const { w, T } = world();
    const long = { k: "u", crop: "collards", key: "keep", year: "2027", name: "Collards", emoji: "🥬", act: "Keep harvesting collards, kale, cabbage and Brussels sprouts every week" };
    w.HA_GARDEN_JOBS.lineHTML(long); w.gdjSend(T.refOf(long));
    const t0 = T.form().t, full = "🥬 Collards: keep harvesting collards, kale, cabbage and Brussels sprouts every week";
    ok("a long line's words: at most 60, end with …, cut at a word (" + t0 + ")", t0.length <= 60 && /…$/.test(t0) && full.indexOf(t0.slice(0, -1)) === 0 && full.charAt(t0.length - 1) === " ", t0);
    ok("…never 'Brus'", !/Brus…|Brus$/.test(t0));
    const jid = "jcut01", f = { to: "mom", day: TODAY, t: full };
    const up = T.sendUp(long, f, "mom", jid).up || {}, rec = up["garden/jobs/" + jid] || {}, cp = up["momday/" + TODAY + "/todos/gd" + jid] || {};
    ok("typed long words: the record and the list copy both end at a word with …", /…$/.test(rec.t) && rec.t.length <= 60 && cp.text === rec.t + " (🌱 Garden)" && T.jobRecOk(rec), [rec.t, cp.text]);
    const k = T.sendUp(long, { to: "ava", day: TODAY, t: full, stars: "" }, "mom", "jcut02").up || {};
    ok("…and a kid's job too (it passes the kid's check)", /…$/.test((k["gardenJobs/ava/jcut02"] || {}).t) && T.kidRecOk(k["gardenJobs/ava/jcut02"], "jcut02"));
    const e = T.sendUp(long, { to: "cal", day: TODAY, t: "x".repeat(58) + " 🍅🍅🍅" }, "mom", "jcut03", "ev_20270310_abcde").up || {};
    const et = (e["calendar/events/ev_20270310_abcde"] || {}).title || "";
    ok("…and the calendar title; never half an emoji", /…$/.test(et) && et.length <= 60 && !/[\uD800-\uDBFF]…$/.test(et) && T.evRecOk(e["calendar/events/ev_20270310_abcde"]), et);
    ok("short words are left exactly as they are", T.sendUp(lineS, { to: "mom", day: TODAY, t: "Water the pots" }, "mom", "jcut04").up["garden/jobs/jcut04"].t === "Water the pots");
  }
  {
    const { w, T } = world();
    const at = (L, to) => { w.HA_GARDEN_JOBS.lineHTML(L); w.gdjSend(T.refOf(L)); w.gdjTo(to); return T.form().day; };
    ok("📅 calendar: a line whose window starts later → that day", at(Object.assign({}, lineG, { start: "2027-03-23", due: "2027-04-06" }), "cal") === "2027-03-23");
    ok("📅 calendar: no start, a due day ahead → the due day", at(Object.assign({}, lineG, { start: "", due: "2027-03-14" }), "cal") === "2027-03-14");
    ok("📅 calendar: its date has passed (open now) → today", at(Object.assign({}, lineS, { start: "2027-03-01" }), "cal") === TODAY);
    ok("📅 calendar: no date at all → today", at(Object.assign({}, lineU2), "cal") === TODAY);
    ok("a list or a kid still starts on today", at(Object.assign({}, lineG, { start: "2027-03-23" }), "mom") === TODAY && at(Object.assign({}, lineG, { start: "2027-03-23", due: "2027-04-06" }), "ava") === TODAY);
  }
  {
    const { J, listeners } = world();
    J.start({ role: "mom", isDone: () => { throw new Error("boom"); }, markDone: () => { throw new Error("boom"); }, redraw: () => { throw new Error("boom"); } });
    let threw = false;
    try { listeners["garden/jobs"][0]({ val: () => ({ ja0001: S("dad") }) }); } catch (e) { threw = true; }
    try { listeners["garden/jobs"][0]({ val: () => { throw new Error("bad data"); } }); } catch (e) { threw = true; }
    const cp = Object.keys(listeners).find(p => /^dadday\//.test(p));
    try { listeners[cp][0]({ val: () => copy(true, t) }); listeners[cp][0]({ val: () => { throw new Error("bad data"); } }); } catch (e) { threw = true; }
    ok("a listener of this file never throws (bad data, a garden that throws, a redraw that throws)", !threw && !!cp);
    J.stop();
  }

  console.log("\n# the source");
  const code = SRC.replace(/^\s*\/\/.*$/gm, "");
  ok("one GARDENJOBS_START … _END", SRC.split("// GARDENJOBS_START").length === 2 && SRC.split("// GARDENJOBS_END").length === 2);
  ok("no bank call in this file (stars are paid only by the kid's own tick)", !/bankDirect|cuUnpay|bankDirectRemove/.test(code));
  ok("never the calendar's re-plan door, never a held event", !/evHoldRelay|relayWeek|hold\s*:|mins\s*:/.test(code));
  ok("no local storage", !/localStorage|HA_LS/.test(code));
  ok("never reads or writes week*, config, settings, curriculum or garden/plantings", !/["'`\/](week|config\/|settings\/|curriculum|garden\/plantings)/.test(code));
  ok("never names seasons or trips nodes", !/seasonJobs|trips\//.test(code));
  ok("every handler on window starts with gdj, every css class with gdj-", (() => { const m = SRC.match(/Object\.assign\(window,\{([^}]*)\}\)/); return m && m[1].split(",").every(n => /^gdj[A-Z]/.test(n.trim())); })() && (() => { const re = /(?:^|[\s,}>+~`"'])\.([a-z][a-z0-9]*-[a-z0-9-]+)(?=[\s,{:.>+~\[])/g; let m, all = []; while ((m = re.exec(SRC))) all.push(m[1]); return all.length > 10 && all.every(c => /^gdj-/.test(c)); })());
  ok("no 🔀", SRC.indexOf("\u{1F500}") < 0);
  ok("no family's names", !/lincoln|ellis|lucy|julian|adrienne|howe/i.test(SRC));
  ok("under 40 KB", Buffer.byteLength(SRC) < 40 * 1024, Buffer.byteLength(SRC));

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}

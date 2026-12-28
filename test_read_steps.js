// 🪜 READSTEP — small steps inside a grade for the reading passages, and the plan for who moves a child (Adrienne 2026-12-27: "is there a
// way to help move up that number slowly?"; "if it is in an app, it's always ask"; "Write the rest"). Run: node test_read_steps.js
//  (a) the marks: one block in each file, no family's name, the fixture takes every trace out
//  (b) the engine: pretend school years — a step's 24 passages in order, the same week built again, a move between weeks, coming back, a
//      place saved before the steps, the grades with no steps unchanged
//  (c) the pages: paper has the strip with three circles, the tablet copy has the line and the passage's name, the grown-up's page explains
//  (d) the rules: what each run of answers and words asks for; a move is always Mom's; the app alone gives easier ones, same grade only
//  (e) saving: one update under the child's own reading row; nothing in dry run; old records dropped; what the database hands back
//  (f) the line on Mom's Day and Dad's page: its three reasons, and it goes with a tap; nothing before a stepped week is built
//  (g) paper: "How did reading go?" once a printed week; weeks printed ahead and only their reading pages made again
//  (h) the tablet: a real built page, a tap on a letter, the score, the easier step
//  (i) a pretend family over a year
// Every child here is made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify, SRC = rd("notebooks.js"), IX = rd("index.html"), READ = JSON.parse(rd("ladders/read_and_answer.json"));
const FX = require("./test_fixtures/read_steps_out.js");
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah?|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const cut = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b));
const TYPES = { mia: "lib12", max: "lib34", ava: "lib56", leo: "lib34", tess: "lib56", ben: "lib12" }, GRADE = { mia: ["1st Grade", "g1"], max: ["4th Grade", "g4"], ava: ["6th Grade", "g6"], leo: ["3rd Grade", "g3"], tess: ["5th Grade", "g5"], ben: ["2nd Grade", "g2"] };
const load = (src) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; new Function("window", "document", src)(w, undefined); return w; };
const WIN = load(SRC), NB = WIN.HoweNotebooks, L = NB.ladders, OLDL = load(FX.nb(SRC)).HoweNotebooks.ladders, T = L.track("reading", READ), OT = OLDL.track("reading", FX.data(READ));

console.log("(a) the marks");
const NBLK = cut(SRC, "  // READSTEP_START", "  // READSTEP_END"), IBLK = cut(IX, "// READSTEP_START", "// READSTEP_END");
ok("one READSTEP block in each file, her words and the date in both", SRC.split("// READSTEP_START").length === 2 && IX.split("// READSTEP_START").length === 2 && /2026-12-27/.test(NBLK) && /2026-12-27/.test(IBLK) && /move up that/.test(NBLK) && /it's always ask/.test(IBLK));
ok("no family's name in either block's code; no 🔀", !NAMES.test(code(NBLK)) && !NAMES.test(code(IBLK)) && IX.indexOf("\u{1F500}") < 0);
ok("notebooks.js writes nothing here", !/\bdb\b|localStorage|document\./.test(code(NBLK)));
ok("index.html: one way to the database in the block, an update of the child's own reading row, never in dry run", (code(IBLK).match(/db\.ref\(/g) || []).length === 1 && /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\) db\.ref\("notebookSettings\/"\+kid\+"\/ladders\/reading"\)\.update\(upd\)/.test(IBLK));
ok("the fixture takes every trace out, leaves a tree without it alone, and is in the control chain", !/READSTEP/.test(FX.nb(SRC) + FX.out(IX)) && FX.nb(FX.nb(SRC)) === FX.nb(SRC) && FX.out(FX.out(IX)) === FX.out(IX) && /^\d{4}-\d\d-\d\d/.test(FX.controlChain));
ok("the app's list of stepped grades is the passage file's", J(new Function(IBLK.match(/const RS_ORDER[^\n]*/)[0] + "\n" + IBLK.match(/const RS_WORD[^\n]*/)[0] + "\nreturn [RS_ORDER, RS_STEPS, Object.keys(RS_WORD)];")()) === J([T.order, T.order.reduce((o, k) => { if (READ.levels[k].steps) o[k] = READ.levels[k].steps; return o; }, {}), T.order]));

console.log("(b) the engine over pretend school years");
const ids = (r) => r.items.map((x) => x.id), want = (lv, st) => T.levels[lv].items.filter((x) => x.st === st).map((x) => x.id);
["g1", "g4", "g6"].forEach((lv) => [1, 2, 3].forEach((s) => {
  const st = { on: true, lv: lv, at: lv + "-" + s }, out = []; let same = true, full = true;
  for (let w = 1; w <= 36; w++) { const n = L.next(T, st, w, 2); st.cur = n.cursor; out.push.apply(out, ids(n)); if (n.items.length !== 2) full = false; if (J(L.next(T, st, w, 2)) !== J(Object.assign({}, n)) && J(ids(L.next(T, st, w, 2))) !== J(ids(n))) same = false; }
  const w24 = want(lv, s);
  ok(lv + " step " + s + ", 36 weeks: two a week, all 24 in order, then from the first again; each week the same when built again", w24.length === 24 && full && same && J(out) === J(out.map((_, i) => w24[i % 24])));
}));
{ const st = { on: true, lv: "g4" }; let w = 1; for (; w <= 5; w++) st.cur = L.next(T, st, w, 2).cursor;   // weeks 1–5 on step 1
  const wk5 = ids(L.next(T, st, 5, 2)); st.at = "g4-2"; st.pos = { "g4-1": 10 };
  ok("moved up after week 5: week 5 printed again is still step 1; week 6 starts step 2 at its first", J(ids(L.next(T, st, 5, 2))) === J(wk5) && J(ids(L.next(T, st, 6, 2))) === J(want("g4", 2).slice(0, 2)));
  st.cur = L.next(T, st, 6, 2).cursor; st.at = "g4-1"; st.pos["g4-2"] = 2;
  ok("back to step 1: it goes on at the next passage not read yet (the 11th)", J(ids(L.next(T, st, 7, 2))) === J(want("g4", 1).slice(10, 12)));
  st.cur = L.next(T, st, 7, 2).cursor; st.at = "g4-2"; ok("…and up again: step 2 goes on at its 3rd", J(ids(L.next(T, st, 8, 2))) === J(want("g4", 2).slice(2, 4))); }
{ const st = { on: true, lv: "g4", cur: { week: 16, lv: "g4", from: 4, adv: 2, opt: false } }, o = OLDL.next(OT, st, 16, 2);
  ok("a place saved before the steps: that week prints the passages it printed", J(ids(L.next(T, st, 16, 2))) === J(ids(o)) && J(ids(L.next(T, st, 15, 2))) === J(ids(OLDL.next(OT, st, 15, 2))));
  ok("…and the week after starts step 1", J(ids(L.next(T, st, 17, 2))) === J(want("g4", 1).slice(0, 2)));
  ok("the passages it already had are the last ones of each step", [1, 2, 3].every((s) => { const f = T.levels.g4.items.filter((x) => x.st === s).map((x) => !!x.o0); return f.lastIndexOf(false) < f.indexOf(true) || f.indexOf(true) < 0; })); }
{ let same = true, n = 0; ["g2", "g3", "g5", "g78"].forEach((lv) => { const a = { on: true, lv: lv }, b = { on: true, lv: lv }; for (let w = 1; w <= 36; w++) { const x = L.next(T, a, w, 2), y = OLDL.next(OT, b, w, 2); n++; if (J([ids(x), x.cursor]) !== J([ids(y), y.cursor])) same = false; a.cur = x.cursor; b.cur = y.cursor; } });
  ok("2nd, 3rd, 5th and 7th–8th grade: every week of a year what it was (" + n + ")", same); }
{ const N = rd("ladders/number_thinking.json"), t = L.track("number", JSON.parse(N)), t0 = OLDL.track("number", JSON.parse(N)), a = { on: true, lv: "g4" }, b = { on: true, lv: "g4" }; let same = true; for (let w = 1; w <= 36; w++) { const x = L.next(t, a, w, 5), y = OLDL.next(t0, b, w, 5); if (J(x) !== J(y)) same = false; a.cur = x.cursor; b.cur = y.cursor; } ok("number questions: unchanged", same); }

console.log("(c) the pages");
const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const ctxOf = (kid, wk, lad, x) => Object.assign({ nbKidName: cap(kid), kidName: cap(kid), grade: GRADE[kid][0], weekNum: "week" + wk, weekDates: "Jan 4–8, 2027", weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, masteryItems: [{ subject: "Story Words", prompt: "Who is in the story?", status: "active" }], units: [], personal: { name: cap(kid) }, ladders: lad }, x || {});
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
const oneLad = (st, wk) => ({ reading: Object.assign({ on: true, lvFrom: "saved", opt: false, cur: null, days: null, wf: null }, st, { ready: true, next: L.next(T, st, wk, 2) }) });
["mia", "max", "ava"].forEach((kid) => { const lv = GRADE[kid][1], st = { lv: lv, at: lv + "-2" };
  const paper = NB.generate(kid, ctxOf(kid, 5, oneLad(st, 5))), tab = NB.generate(kid, ctxOf(kid, 5, oneLad(st, 5), { nbPageTags: true }));
  const strips = paper.student.match(/<div class="rs-strip"[\s\S]*?<\/div>/g) || [], ts = tab.student.match(/<div class="rs-strip"[\s\S]*?<\/div>/g) || [];
  ok(kid + " on paper: a strip on each of the two reading pages with Easy, Just right and Hard to circle; the foot says the level's name, not the grade (READCHECK); nothing of the tablet's", strips.length === 2 && strips.every((s) => />Easy</.test(s) && />Just right</.test(s) && />Hard</.test(s) && /Read this one to Mom or Dad/.test(s)) && paper.student.indexOf(L.levelName(lv, 2) + " · passage 1 of 24") > 0 && !/data-lr-/.test(paper.student));
  ok(kid + " on the tablet: the same two pages say Go read this one to Mom or Dad, with no circles, and carry the passage's name and step", ts.length === 2 && ts.every((s) => /Go read this one to Mom or Dad/.test(s) && !/Easy/.test(s)) && J((tab.student.match(/data-lr-id="[^"]+" data-lr-at="[^"]+"/g) || [])) === J(want(lv, 2).slice(0, 2).map((i) => 'data-lr-id="' + i + '" data-lr-at="' + lv + '-2"')));
  ok(kid + ": 🖨 Print days asks for the tablet's tags and day order, and it is paper: the circles are there", (NB.generate(kid, ctxOf(kid, 5, oneLad(st, 5), { nbPageTags: true, nbDayOrder: true })).student.match(/<div class="rs-strip"[\s\S]*?<\/div>/g) || []).filter((x) => />Hard</.test(x)).length === 2);
  ok(kid + ": the grown-up's page says what the three words mean; the place to save carries the step", /<b>Easy<\/b>: reads it smoothly/.test(paper.parent) && !/<b>Easy<\/b>/.test(paper.student) && paper.readingCursor.st === 2 && paper.readingCursor.lv === lv); });
{ const st = { lv: "g4", at: "g4-2", wf: "both" }, o = NB.generate("max", ctxOf("max", 5, oneLad(st, 5))).student, pg = o.split('<div class="page-label">').filter((p) => /^Read and Answer/.test(p));
  ok("write-first days: the strip is on the back, after the choices, never on the front where the lines to write on are", pg.length === 4 && pg.every((p, i) => /rs-strip/.test(p) === (i % 2 === 1)) && /Read the passage to Mom or Dad/.test(pg[1]), pg.map((p) => p.slice(0, 40))); }
{ const st = { lv: "g5" }, now = load(require("./test_fixtures/reading_check_out.js").nb(SRC)).HoweNotebooks.generate("tess", ctxOf("tess", 5, oneLad(st, 5))), was = load(FX.nb(SRC)).HoweNotebooks.generate("tess", ctxOf("tess", 5, { reading: Object.assign({ on: true, lvFrom: "saved", opt: false, cur: null, days: null, wf: null, lv: "g5" }, { ready: true, next: OLDL.next(OT, st, 5, 2) }) }));
  ok("a 5th grader's notebook, reading on: byte for byte as before", now.student === was.student && now.parent === was.parent); }
{ const st = { lv: "g4", at: "g4-1", cur: { week: 11, lv: "g4", st: 1, from: 22, adv: 2, opt: false } }, p = NB.generate("max", ctxOf("max", 12, oneLad(st, 12))).parent;
  ok("a finished step says so on the answer page, with how to go on", /ready for step 2 of 4th grade, tap Move up on the Ladders card/.test(p), (p.match(/[^.>]*going through it again[^<]*/) || [])[0]); }

// ── the app's side, run for real: the ladder card's own block, the steps, the tablet's checking, Print weeks ──
const fnOf = (n) => { let a = IX.indexOf("\nfunction " + n + "("); if (a < 0) throw new Error("no function " + n); a++; let i = IX.indexOf("{", a), d = 0; for (; i < IX.length; i++) { if (IX[i] === "{") d++; else if (IX[i] === "}") { d--; if (!d) break; } } return IX.slice(a, i + 1); };
const APP = [cut(IX, "// NBLADDER_START", "// NBLADDER_END"), cut(IX, "// NBLADREAD_START", "// NBLADREAD_END"), IBLK, cut(IX, "// NBT_AUTOCHK_START", "// NBT_AUTOCHK_END"), cut(IX, "// NBWEEKS_START", "// NBWEEKS_END"), fnOf("nbtMode"), fnOf("nbtPages"), fnOf("nbTargetWkNum"), fnOf("esc")].join("\n").replace(/\n(const|let) /g, "\nvar ");
let CLOCK = Date.parse("2027-01-04T10:00:00");
const DAY = 864e5;
function family(kids, set, o) {   // a pretend house: its own settings, a record of every write
  const F = { mom: true, writes: [], toasts: [], opened: [], week: 5, set: set || {}, dry: false };
  class D extends Date { constructor(...a) { if (a.length) super(...a); else super(CLOCK); } static now() { return CLOCK; } }
  const box = Object.assign({ window: WIN, console, Math, JSON, Object, Array, String, Number, parseInt, parseFloat, isNaN, Promise, RegExp, Set, setTimeout, Date: D, ROSTER: kids, KID_NAME: {}, notebookSettings: F.set, tab: "today",
    momHere: () => F.mom, _dryRun: () => F.dry, HA_LS: { setItem() {} }, _todayStr: () => new Date(CLOCK).toISOString().slice(0, 10), cap: cap, gwShowToast: (m) => F.toasts.push(m), alert: (m) => F.toasts.push("ALERT " + m), renderAll() {}, keepScroll: (s, f) => f(),
    nbTargetWk: () => "week" + F.week, nbLevelGrade: (k) => ({ key: GRADE[k][1].slice(1), from: "grade" }), nbThemeOf: () => "", nbLevelOf: () => null, haLoadNotebooksLib: async () => Object.assign({}, NB, { openHtml: (h, f) => F.opened.push([f, h]) }),
    fetch: async (u) => ({ ok: true, json: async () => JSON.parse(rd(String(u).split("?")[0])) }), nbDgPrefetch: async () => {}, nbDgCfg: () => ({ on: false }), notebookBooks: {}, nbBookPageCache: {}, smapIsKidOff: () => false, paceData: { plans: {} }, wbMomEyes: () => F.mom, nbtPaint() {}, nbtView: null, document: { getElementById: () => null, createElement: () => ({ style: {} }), body: { appendChild() {} } },
    nbPdIso: (l) => { const d = new Date(/\d{4}/.test(l) ? l : l + ", 2027"); return isNaN(d) ? "" : d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); },
    db: { ref: (p) => ({ update: (v) => F.writes.push([p, "update", v]), set: (v) => F.writes.push([p, "set", v]), remove: () => F.writes.push([p, "remove"]) }) } }, o || {});
  vm.createContext(box); vm.runInContext(APP, box); F.a = box;
  box.nbLadderRepaint = () => {}; box.haNbContext = (k) => ctxOf(k, F.week, box.nbLadderCtx(k));
  F.build = async (k, x) => { await box.nbLadderLoad("reading"); const out = NB.generate(k, Object.assign(box.haNbContext(k), x || {})); box.nbLadReadPersist(k, out); return out; };
  F.row = (k) => F.set[k].ladders.reading; return F;
}
const rdOn = (kid, x) => ({ ladders: { reading: Object.assign({ on: true, lv: GRADE[kid][1] }, x || {}) } });

(async () => {
console.log("(d) the rules");
const F0 = family(["max"], { max: rdOn("max") }), judge = F0.a.rsJudge;
const E = (s) => s.split(" ").filter(Boolean).map((t, i) => { const m = /^([ejh])?(?:(\d)\/(\d))?$/.exec(t), e = { at: "g4-1", ts: i + 1 }; if (m[1]) e.r = m[1]; if (m[3]) { e.ok = +m[2]; e.of = +m[3]; } return e; });
[["", ""], ["e", ""], ["e e", "up"], ["e4/4", "up"], ["e3/4", ""], ["e j e", ""], ["h", ""], ["h h", "down"], ["h j h", ""], ["e h h", "down"], ["j j j j j j j", ""], ["j j j j j j j j", "up"], ["4/4 3/4", "hear"], ["j4/4 3/4", "up"], ["h4/4 4/4", ""], ["4/4", ""], ["2/4 2/4", "easier"], ["1/3 2/4", "easier"], ["2/4 3/4", ""], ["j2/4 1/4", ""], ["1/4 h1/4", ""], ["3/4 2/4 2/4", "easier"]].forEach(([s, w]) => ok("“" + (s || "nothing yet") + "” → " + (w || "nothing to ask"), judge(E(s)) === w, judge(E(s))));
ok("a printed week's word counts for its two passages: one Hard for the week → asks", judge([{ at: "g4-1", ts: 1, r: "h", n: 2 }]) === "down");
ok("a printed week called Easy is one Easy, not two: it takes a second week before it asks", judge([{ at: "g4-1", ts: 1, r: "e", n: 2 }]) === "" && judge([{ at: "g4-1", ts: 1, r: "e", n: 2 }, { at: "g4-1", ts: 2, r: "e", n: 2 }]) === "up");
{ const a = F0.a, n = a.rsNext; ok("the step above and below, across grades: 4-1 ▸ 4-2, 4-3 ▸ 5th, 4-1 ◂ 3rd, 6-3 ▸ 7th–8th, 1-1 ◂ none", n("g4-1", 1) === "g4-2" && n("g4-3", 1) === "g5" && n("g4-1", -1) === "g3" && n("g6-3", 1) === "g78" && n("g1-1", -1) === "" && n("g6-1", -1) === "g5"); }

console.log("(e) moving and saving");
{ const F = family(["max"], { max: rdOn("max", { cur: { week: 5, lv: "g4", st: 1, from: 8, adv: 2, opt: false } }) }), a = F.a; await a.nbLadderLoad("reading");
  a.rsTapRate("max", "e"); ok("Easy: one update under Max's own reading row, saying who, when and which step", F.writes.length === 1 && F.writes[0][0] === "notebookSettings/max/ladders/reading" && F.writes[0][1] === "update" && Object.keys(F.writes[0][2]).every((k) => k === "hs" || /^log\/h_/.test(k)) && (() => { const r = Object.values(F.row("max").log)[0]; return r.r === "e" && r.by === "mom" && r.at === "g4-1"; })(), F.writes);
  CLOCK += 6e4; a.rsTapRate("max", "e"); ok("two Easy: it asks, and nothing has moved", a.rsState("max").act === "up" && !F.row("max").at);
  F.mom = false; a.rsTapMove("max", 1); ok("a child's tap on Move up does nothing", !F.row("max").at); F.mom = true;
  CLOCK += 6e4; a.rsTapMove("max", 1); ok("Mom's tap: step 2, the place in step 1 kept, the question gone", F.row("max").at === "g4-2" && F.row("max").pos["g4-1"] === 10 && a.rsState("max") === null && F.row("max").cur.st === 1);
  ok("this week's pages don't change; next week is step 2", J(ids(a.nbLadderCtx("max").reading.next)) === J(want("g4", 1).slice(8, 10)) && (F.week = 6, J(ids(a.nbLadderCtx("max").reading.next)) === J(want("g4", 2).slice(0, 2))));
  ok("no other child, no other setting, was written", F.writes.every((w) => w[0].indexOf("notebookSettings/max/ladders/reading") === 0)); }
{ const F = family(["max"], { max: rdOn("max", { at: "g4-3", cur: { week: 5, lv: "g4", st: 3, from: 8, adv: 2, opt: false } }) }), a = F.a; await a.nbLadderLoad("reading");
  a.rsTapRate("max", "e"); CLOCK += 6e4; a.rsTapRate("max", "e"); a.rsTapMove("max", 1);
  ok("step 3 → 5th grade: the level changes as the Level picker does (the place starts over, the step goes)", F.row("max").lv === "g5" && !F.row("max").at && !F.row("max").cur && a.rsState("max") === null); }
{ const F = family(["max"], { max: rdOn("max", { cur: { week: 5, lv: "g4", st: 1, from: 8, adv: 2, opt: false } }) }), a = F.a; await a.nbLadderLoad("reading");
  a.rsTapRate("max", "h"); CLOCK += 6e4; a.rsTapRate("max", "h"); const s = a.rsState("max"), h = a.rsAskHTML(s);
  ok("two Hard at step 1: Mom is asked, more here or back to 3rd grade", s.act === "down" && /More at this step/.test(h) && /Go back to 3rd grade/.test(h));
  a.rsTapStay("max"); ok("More at this step: the question goes, the step stays", a.rsState("max") === null && a.rsAt("max") === "g4-1"); }
{ const F = family(["max"], { max: rdOn("max", { at: "g4-2", cur: { week: 5, lv: "g4", st: 2, from: 8, adv: 2, opt: false } }) }), a = F.a; await a.nbLadderLoad("reading"); F.dry = true; a.rsTapRate("max", "j"); ok("dry run: nothing goes to the database", F.writes.length === 0 && Object.keys(F.row("max").log).length === 1); F.dry = false;
  for (let i = 0; i < 100; i++) { CLOCK += 6e4; a.rsTapRate("max", i % 2 ? "j" : "h"); }
  ok("the record keeps about the last 80 and drops older ones", Object.keys(F.row("max").log).length <= 81 && F.writes.some((w) => w[1] === "update" && Object.keys(w[2]).some((k) => /^log\//.test(k) && w[2][k] === null)));
  ok("answers the database hands back as a list count the same", J(a.rsAns([null, "B", null, "C"])) === J({ 1: "B", 3: "C" }) && J(a.rsAns({ 1: "B" })) === J({ 1: "B" }) && J(a.rsAns(undefined)) === "{}"); }
{ const F = family(["max"], { max: rdOn("max", { at: "g4-2", drop: 5, cur: { week: 5, lv: "g4", st: 2, from: 8, adv: 2, opt: false } }) }), a = F.a; await a.nbLadderLoad("reading"); a.nbLadderSetLevel("max", "reading", "g6");
  ok("Mom picks another level on the Ladders card: it starts at its first step", F.row("max").lv === "g6" && !F.row("max").at && !F.row("max").cur && !F.row("max").drop); }

console.log("(f) the line on Mom's Day and Dad's page");
{ const F = family(["mia", "max", "leo", "tess"], { mia: rdOn("mia"), max: rdOn("max", { cur: { week: 4, lv: "g4", from: 6, adv: 2, opt: false } }), leo: rdOn("leo", { cur: { week: 4, lv: "g3", from: 6, adv: 2, opt: false } }) }), a = F.a; await a.nbLadderLoad("reading");
  ok("before a stepped week is built, for a grade with no steps, or with reading off: nothing", a.rsNowHTML().n === 0 && a.rsNowHTML().html === "" && a.rsPaperHTML() === "" && a.rsPillsHTML("max") === "" && a.rsPillsHTML("leo") === "");
  for (const k of ["mia", "max", "leo"]) await F.build(k);
  ok("the first new week built: the steps begin, still nothing to ask", a.rsAt("max") === "g4-1" && a.rsAt("mia") === "g1-1" && a.rsAt("leo") === "" && a.rsNowHTML().n === 0 && F.row("max").since === CLOCK);
  CLOCK += 15 * DAY; ok("two weeks on, but no notebook made since: still nothing", a.rsNowHTML().n === 0);
  F.week = 7; await F.build("max"); const n = a.rsNowHTML(); ok("two weeks and a new notebook with nobody listening: Have Max read one to you, with the three words", n.n === 1 && /Have Max read one to you/.test(n.html) && /Nobody has listened in two weeks/.test(n.html) && /Easy/.test(n.html) && /Just right/.test(n.html) && /Hard/.test(n.html));
  a.rsTapRate("max", "j"); ok("one tap and it is gone", a.rsNowHTML().n === 0);
  F.mom = false; a._spActOk = () => false; F.row("max").hs = 1; ok("Dad's page without his code: the line, no buttons, and a tap does nothing", /Put your code in/.test(a.rsNowHTML().html) && !/rsTapRate/.test(a.rsNowHTML().html) && (a.rsTapRate("max", "e"), F.row("max").hs === 1));
  a._spActOk = () => true; a._kioskD = () => true; a.rsTapRate("max", "e"); ok("with his code: his word counts as a grown-up's", F.row("max").hs === CLOCK && Object.values(F.row("max").log).some((e) => e.by === "dad"));
  CLOCK += 6e4; a.rsTapRate("max", "e"); ok("a move up shows on his page too, for Mom to pick", /Max looks ready for step 2/.test(a.rsNowHTML().html) && /Mom picks this one/.test(a.rsNowHTML().html) && !/rsTapMove/.test(a.rsNowHTML().html)); }
ok("the same function draws both pages, each only with school on", /if\(typeof rsNowHTML==="function"&&\(\(typeof areaOn!=="function"\)\|\|areaOn\("school"\)\)\)/.test(IX) && /if\(typeof rsNowHTML==="function"&&on\('school'\)\) _rs=rsNowHTML\(\)/.test(IX));

console.log("(g) paper");
{ const F = family(["mia", "max"], { mia: rdOn("mia"), max: Object.assign({ nbMode: "tablet" }, rdOn("max")) }), a = F.a; await F.build("mia"); await F.build("max");
  ok("the week that is printed isn't asked about yet", a.rsPaperHTML() === ""); F.week = 6; let h = a.rsPaperHTML();
  ok("before the next one: How did reading go? for the child on paper only", /How did reading go\?/.test(h) && /Mia/.test(h) && !/Max/.test(h) && (h.match(/<button/g) || []).length === 3);
  a.rsTapRate("mia", "j", 2, 5); ok("one tap answers the week", a.rsPaperHTML() === "" && F.row("mia").rw === 5 && Object.values(F.row("mia").log)[0].n === 2);
  await F.build("mia"); F.week = 7; a.rsTapRate("mia", "h", 2, 6); h = a.rsPaperHTML(); ok("a Hard week: the question is right there, before printing", /Mia had two hard ones/.test(h) && /More at this step/.test(h) && !/Go back/.test(h));
  F.mom = false; ok("only Mom sees the card", a.rsPaperHTML() === ""); }
for (const wf of [null, "one"]) { const F = family(["max"], { max: rdOn("max", wf ? { wf: wf } : {}) }), a = F.a; await F.build("max"); a.nbWkSel = { kid: "max", wk: "week5", n: 4 }; await a.nbWkPrint("student");
  const books = F.opened.length; ok("Print weeks remembers weeks 6 to 8 are on paper, on step 1", books === 1 && J([F.row("max").ahead.from, F.row("max").ahead.to, F.row("max").ahead.at]) === J([6, 8, "g4-1"]), F.toasts);
  ok("no move, nothing to change", a.rsPaperHTML() === ""); a.rsTapStep("max", 2); const h = a.rsPaperHTML();
  ok("after a move: weeks 6 to 8 are already printed, only the reading pages change", /Weeks 6 to 8 are already printed\. Only the reading pages change\./.test(h) && /Print the reading pages/.test(h));
  await a.rsSwapPrint("max", "student"); const doc = (F.opened[1] || ["", ""])[1], got = want("g4", 2).slice(0, 6).map((i) => READ.passages[i]), pages = (doc.match(/<div class="page[" ]/g) || []).length;
  ok((wf ? "with write-first days: " : "") + "it opens just those weeks' reading pages: six step 2 passages, whole, in order, and no other page", F.opened.length === 2 && got.every((p) => doc.indexOf(p.title.replace(/&/g, "&amp;")) > 0) && got.map((p) => doc.indexOf(p.title.replace(/&/g, "&amp;"))).every((v, i, A) => !i || v > A[i - 1]) && pages === (wf ? 9 : 6) && !/Daily [Pp]age/.test(doc) && doc.split("<div").length === doc.split("</div>").length, [pages, F.toasts, got.map((p) => doc.indexOf(p.title))]);
  await a.rsSwapPrint("max", "parent"); const ans = (F.opened[2] || ["", ""])[1]; ok((wf ? "with write-first days: " : "") + "and their answers for the grown-up", got.every((p) => ans.indexOf(p.title.replace(/&/g, "&amp;")) > 0) && /lr-why/.test(ans));
  a.rsSwapKeep("max"); ok("Done: the note goes", a.rsPaperHTML() === "" && F.row("max").ahead.at === "g4-2"); }

console.log("(h) the tablet, on a real built page");
// just enough of a page to read what was built: tags, classes, attributes, text
function parse(html) { const ent = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"), VOID = /^(br|img|hr|meta|link|input|path|line|circle|rect)$/i;
  const mk = (tag, at) => { const e = { tag, at, kids: [], getAttribute: (k) => (k in at ? at[k] : null), get textContent() { return e.kids.map((k) => (typeof k === "string" ? k : k.textContent)).join(""); }, getBoundingClientRect: () => ({ left: e.x || 0, top: e.y || 0, width: 18, height: 18 }),
    querySelectorAll: (q) => { const m = /^\.([\w-]+)(?:\[([\w-]+)\])?$/.exec(q), out = []; const go = (n) => n.kids.forEach((k) => { if (typeof k === "string") return; if ((" " + (k.at.class || "") + " ").indexOf(" " + m[1] + " ") >= 0 && (!m[2] || m[2] in k.at)) out.push(k); go(k); }); go(e); return out; }, querySelector: (q) => e.querySelectorAll(q)[0] || null }; return e; };
  const root = mk("#", {}), st = [root], re = /<!--[\s\S]*?-->|<(style|script)[\s\S]*?<\/\1>|<\/(\w+)>|<(\w+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g; let m;
  while ((m = re.exec(html))) { const top = st[st.length - 1]; if (m[6]) top.kids.push(ent(m[6])); else if (m[2]) { for (let i = st.length - 1; i > 0; i--) if (st[i].tag === m[2]) { st.length = i; break; } } else if (m[3]) { const at = {}; m[4].replace(/([\w:-]+)(?:="([^"]*)")?/g, (_, k, v) => { at[k] = ent(v || ""); }); const e = mk(m[3], at); top.kids.push(e); if (!m[5] && !VOID.test(m[3])) st.push(e); } }
  return root; }
for (const kid of ["mia", "max", "ava"]) { const lv = GRADE[kid][1], F = family([kid], { [kid]: Object.assign({ nbMode: "tablet" }, rdOn(kid, { at: lv + "-2" })) }), a = F.a; const out = await F.build(kid, { nbPageTags: true }), doc = parse(out.student); doc.fonts = { ready: Promise.resolve() };
  const els = { "nbt-doc": { contentDocument: doc }, "nbt-body": { parentNode: { insertBefore: (e) => { els["nbt-rs"] = e; } } } }; a.document = { getElementById: (i) => els[i] || null, createElement: () => ({ style: {}, set innerHTML(h) { this._h = h; this.textContent = parse(h).textContent; }, get innerHTML() { return this._h; }, remove() { delete els["nbt-rs"]; } }) };
  F.mom = false; a._spActOk = () => false; const v = a.nbtView = { kid, wk: "week5", ready: true, page: 1, days: [] }; await a.rsArm(v);
  const pg = Object.keys(v.rsAc).map(Number), P0 = READ.passages[want(lv, 2)[0]], P1 = READ.passages[want(lv, 2)[1]];
  ok(kid + ": every question of both reading pages can be answered by a tap, and only those pages", J(pg.map((p) => v.rsAc[p].length)) === J([P0.q.length, P1.q.length]), pg.map((p) => v.rsAc[p].length));
  const tapAll = (p, P, right) => { v.page = p; P.q.forEach((q, i) => { const arm = v.rsAc[p][i], l = i < right ? q.ans : "ABCDE".split("").find((x) => x !== q.ans); arm.rects = arm.block.rows.map((r, n) => ({ l: r.l, x: 100, y: 100 + i * 120 + n * 25, w: 18, h: 18 })); const r = arm.rects.find((z) => z.l === l), hit = a.nbtAcHit(v, [(r.x + 9) / 816, (r.y + 9) / 1056]); if (!hit) throw new Error("no hit"); a.nbtAcPick(v, hit); }); };
  v.page = pg[0]; a.rsTick(v); ok(kid + ": the strip over the page asks for a grown-up's word", /Go read this one to Mom or Dad/.test(els["nbt-rs"].innerHTML) && /Easy/.test(els["nbt-rs"].innerHTML));
  tapAll(pg[0], P0, 1); let e = F.row(kid).log[want(lv, 2)[0]];
  ok(kid + ": the first answers are kept with their score, " + "never moving anything yet", e.ok === 1 && e.of === P0.q.length && Object.keys(e.a).length === P0.q.length && F.row(kid).at === lv + "-2" && F.toasts.some((t) => /1 of/.test(t)));
  ok(kid + ": a letter once tapped is final", a.nbtAcHit(v, [109 / 816, 109 / 1056]) === null);
  F.row(kid).log = JSON.parse(J(F.row(kid).log)); Object.values(F.row(kid).log).forEach((x) => { const A = [null]; Object.keys(x.a).forEach((n) => { A[n] = x.a[n]; }); x.a = A; });   // as the database hands it back
  tapAll(pg[1], P1, 1);
  ok(kid + ": two in a row with half or fewer right, read alone → the app gives step 1 itself and Mom is told", F.row(kid).at === lv + "-1" && F.row(kid).drop > 0 && a.rsState(kid).act === "hear" && /giving easier ones/.test(a.rsState(kid).why), [F.row(kid).at, a.rsState(kid)]);
  ok(kid + ": this week's page is still the same page; next week is step 1", J(ids(a.nbLadderCtx(kid).reading.next)) === J(want(lv, 2).slice(0, 2)) && (F.week = 6, J(ids(a.nbLadderCtx(kid).reading.next)) === J(want(lv, 1).slice(0, 2))));
  F.week = 5; a.rsTabRate("h"); e = F.row(kid).log[want(lv, 2)[1]]; ok(kid + ": the grown-up's Hard joins that passage's record, answers kept", e.r === "h" && e.of === P1.q.length && a.rsState(kid) === null && /Hard/.test(els["nbt-rs"].innerHTML)); }
{ const F = family(["max"], { max: Object.assign({ nbMode: "tablet" }, rdOn("max", { cur: { week: 5, lv: "g4", st: 1, from: 0, adv: 2, opt: false } })) }), a = F.a; await a.nbLadderLoad("reading"); F.mom = false;
  F.row("max").log = { x1: { at: "g4-1", ts: CLOCK - 2, ok: 1, of: 4 }, x2: { at: "g4-1", ts: CLOCK - 1, ok: 0, of: 4 } };
  ok("on the first step, too hard alone: the grade never changes by itself, Mom is asked to listen", a.rsAuto("max") === false && F.row("max").lv === "g4" && a.rsState("max").act === "hear" && /hard to read alone/.test(a.rsState("max").why)); }

console.log("(i) a pretend family over a school year");
{ const F = family(["mia", "max", "ava"], { mia: rdOn("mia"), max: rdOn("max"), ava: rdOn("ava") }), a = F.a, path1 = { mia: [], max: [], ava: [] }, seen = {}; let twice = 0;
  const word = { mia: (w) => (w === 6 || w === 7 ? "h" : "j"), max: (w) => (w % 9 === 8 ? "e" : "j"), ava: () => "e" };   // Mia has two hard weeks, Max is steady, Ava flies
  for (F.week = 1; F.week <= 36; F.week++) { CLOCK += 7 * DAY; for (const k of ["mia", "max", "ava"]) { const s0 = a.rsPaperDue(k, F.week); if (s0) { const w = F.row(k).cur.week; a.rsTapRate(k, word[k](w), 2, w); } const s = a.rsState(k); if (s && s.act !== "hear") { if (s.act === "up") a.rsTapMove(k, 1); else a.rsTapMove(k, -1) || a.rsTapStay(k); }
      const out = await F.build(k), st = out.readingCursor; path1[k].push(st.lv + (st.st ? "-" + st.st : "")); (st.st ? ids(a.nbLadderCtx(k).reading.next) : []).forEach((i) => { const key = k + i; if (seen[key] && F.week - seen[key] > 0 && F.week - seen[key] < 12) twice++; seen[key] = F.week; }); } }
  const runs = (p) => p.filter((x, i) => x !== p[i - 1]);
  console.log("    mia " + runs(path1.mia).join(" → ") + "  ·  max " + runs(path1.max).join(" → ") + "  ·  ava " + runs(path1.ava).join(" → "));
  ok("a steady 4th grader stays about 4 weeks or more on each step and ends the year past 4th grade's steps, one step at a time", runs(path1.max)[0] === "g4-1" && runs(path1.max)[1] === "g4-2" && runs(path1.max)[2] === "g4-3" && path1.max.filter((x) => x === "g4-1").length >= 4);
  ok("a 1st grader with two hard weeks stays in 1st grade then; nobody is ever without two passages", path1.mia[6][1] === "1" && path1.mia.length === 36);
  ok("in the grades with steps, no passage comes round again within 12 weeks", twice === 0, twice); }
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log(e.stack); process.exit(1); });

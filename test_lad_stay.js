// 🪜 LADSTAY: reading passages and number questions stay at the child's grade; Mom moves them up (Adrienne 2026-12-27, "Start the
// fixes", to "reading passages that push a child up a grade by week 7"). Run: node test_lad_stay.js
//   (a) a 36-week year at every level, saved week by week: never above the child's level, never an empty week, no other change
//   (b) the same week built again, an earlier week, a short place, a grade that went up, a place already above the grade, a bank
//   (c) 🧠 puzzles and the Daily skills ladders climb exactly as before
//   (d) the card: ⬆ Move up shows only when a level is finished, writes the level once, never for a path kid or before a question bank
//   (e) the grown-up's page says so
// Names here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + JSON.stringify(d).slice(0, 700) : "")); } }
const src = rd("notebooks.js"), IX = rd("index.html");
const load = (c, type) => { const w = { haNbTypeOf: () => type || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const NB = load(src), L = NB.ladders;
const old = load(src.replace("var LADDER_STAY = { reading: 1, number: 1 };", "var LADDER_STAY = {};")).ladders;   // the switch off = the climbing ladder
const F = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
const D = {}; Object.keys(F).forEach((k) => { D[k] = JSON.parse(rd("ladders/" + F[k] + ".json")); });
const J = JSON.stringify, ids = (n) => n.items.map((x) => x.lv + ":" + x.num);
const year = (E, kind, lv, opt, weeks) => { const t = E.track(kind, D[kind], { shared: true }), st = { on: true, lv: lv, opt: !!opt, cur: null }, out = [];
  for (let w = 1; w <= (weeks || 36); w++) { const n = E.next(t, st, w, E.perWeek[kind]), again = E.next(t, Object.assign({}, st, { cur: n.cursor }), w, E.perWeek[kind]);
    out.push({ ids: ids(n), same: J([ids(again), again.cursor]) === J([ids(n), n.cursor]), n: n }); st.cur = n.cursor; }
  return { t: t, st: st, weeks: out }; };

console.log("(a) a whole year at every level");
["reading", "number"].forEach((kind) => { const t = L.track(kind, D[kind], { shared: true });
  t.order.forEach((lv) => { [false, true].forEach((opt) => {
    if (opt && kind === "reading") return;
    const y = year(L, kind, lv, opt), of = y.weeks[0].n.items[0].of, o = year(old, kind, lv, opt);
    ok(y.weeks.every((w) => w.ids.length === L.perWeek[kind] && w.ids.every((x) => x.split(":")[0] === lv)) && y.weeks.every((w) => w.same),
      kind + " " + lv + (opt ? " + harder stage" : "") + ": 36 full weeks, every one at " + lv + ", each the same when built again", y.weeks.filter((w) => !w.same || w.ids.some((x) => x.split(":")[0] !== lv)).slice(0, 2).map((w) => w.ids));
    const till = Math.floor(of / L.perWeek[kind]), seq = [].concat.apply([], y.weeks.map((w) => w.ids.map((x) => +x.split(":")[1])));
    ok(seq.every((v, i) => v === (i % of) + 1), "  … in order, all " + of + ", then from the first again");
    ok(J(y.weeks.slice(0, till).map((w) => [w.ids, w.n.cursor])) === J(o.weeks.slice(0, till).map((w) => [w.ids, w.n.cursor])), "  … and the first " + till + " weeks (items and saved place) are what they were");
  }); }); });
const stepped = D.reading; D.reading = require("./test_fixtures/read_steps_out.js").data(stepped);   // the passages of that day (READSTEP, 2026-12-27, gave 1st, 4th and 6th 72 in three steps)
ok(year(old, "reading", "g3").weeks[6].ids[0].slice(0, 2) === "g4" && year(old, "reading", "g3").weeks[30].ids.length === 0, "before: a 3rd grader read 4th grade passages in week 7 and had none in week 31");
D.reading = stepped;

console.log("(b) places");
{ const t = L.track("reading", D.reading), y = year(L, "reading", "g3", false, 14);
  ok([1, 3, 5, 6, 7, 9, 12, 13].every((w) => J(ids(L.next(t, y.st, w, 2))) === J(y.weeks[w - 1].ids)), "an earlier week, across two times round, prints what it printed");
  const at = (lv, cur, wk) => L.next(t, { lv: lv, cur: cur }, wk, 2);
  ok(J(ids(at("g4", { week: 5, lv: "g3", from: 9, adv: 2, opt: false }, 6))) === J(["g4:1", "g4:2"]), "the grade went up to 4th: the ladder walks on into it");
  ok(J(ids(at("g3", { week: 9, lv: "g4", st: 1, from: 4, adv: 2, opt: false }, 10))) === J(["g4:7", "g4:8"]), "a child already above the grade isn't moved back");
  ok(J(ids(at("g3", { week: 9, lv: "g4", from: 9, adv: 2, opt: false }, 10))) === J(["g4:1", "g4:2"]), "… and stays on that level from now on");
  ok(at("g3", { week: 1, lv: "g3", from: 0, adv: 2, opt: false }, 2).cursor.rd === undefined, "a first time through saves the same place as before (no rd)");
  const tb = L.track("number", D.number), bank = tb.order.filter((k) => tb.levels[k].bank);
  ok(bank.length === 2 && L.next(tb, { lv: bank[0], cur: null }, 1, 5).stop.lv === bank[0], "a question-bank level still stops the ladder when it is picked", bank);
  const b3 = { lv: "g3", cur: { week: 12, lv: "g3", from: 55, adv: 5, opt: false } }, tbo = old.track("number", D.number);
  ok(tb.order.every((lv) => J(L.next(tb, { lv: lv, cur: { week: 12, lv: lv, from: 57, adv: 5, opt: false } }, 13, 5)) === J(old.next(tbo, { lv: lv, cur: { week: 12, lv: lv, from: 57, adv: 5, opt: false } }, 13, 5)) || ["g3", "g5"].indexOf(lv) < 0) &&
    L.next(tb, b3, 13, 5).stop.lv === "g4", "a child with their own 4th / 6th grade question bank next stops at it, exactly as before");
  const w = L.where(t, y.st); ok(w.again === 2 && w.up.lv === "g4" && w.lv === "g3", "where(): twice round, 4th grade is next", w);
  ok(L.where(t, { lv: "g78", cur: { week: 6, lv: "g78", from: 10, adv: 1, opt: false } }).up === null, "the last level has nothing above it");
  const opt = L.next(L.track("number", D.number, { shared: true }), { lv: "g5", opt: false, cur: { week: 14, lv: "g5", from: 62, adv: 3, opt: true } }, 15, 5);
  ok(opt.items.length === 5 && opt.items[0].lv === "g5" && opt.items[0].num === 1, "the harder stage switched off part-way: back to the level's first question"); }

console.log("(c) the other ladders climb as before");
["reasoning", "words", "language"].forEach((kind) => { const t = L.track(kind, D[kind], { shared: true }); if (!t) { ok(false, kind + " has a track"); return; }
  ok(t.order.every((lv) => J(year(L, kind, lv).weeks.map((w) => w.n)) === J(year(old, kind, lv).weeks.map((w) => w.n))), kind + ": every level, 36 weeks, the same"); });

console.log("(d) the Ladders card");
{ const a = IX.indexOf("function nbLadderUp("), b = IX.indexOf("function nbLadderRowHtml("), code = IX.slice(a, b), writes = [];
  let mom = true, state = null;
  const mk = new Function("nbLadderLib", "momHere", "nbLadderTrack", "nbLadderState", "nbLadderSetLevel", "cap", code + "\nreturn {nbLadderUp,nbLadderMoveUp,nbLadderUpHtml};");
  const T = { reading: L.track("reading", D.reading), number: L.track("number", D.number) };
  const A = mk(() => L, () => mom, (k) => T[k], () => state, (kid, k, lv) => writes.push([kid, k, lv]), (s) => s[0].toUpperCase() + s.slice(1));
  const half = { lv: "g3", lvFrom: "grade", cur: { week: 3, lv: "g3", from: 4, adv: 2, opt: false } }, done = { lv: "g3", lvFrom: "grade", cur: { week: 6, lv: "g3", from: 10, adv: 2, opt: false } };
  ok(A.nbLadderUpHtml("mia", "reading", T.reading, half) === "" && A.nbLadderUpHtml("mia", "reading", T.reading, { lv: "g3", cur: null }) === "", "no button while the level isn't finished");
  const h = A.nbLadderUpHtml("mia", "reading", T.reading, done); ok(/Move up to 4th grade/.test(h) && /until you move Mia up/.test(h), "finished: ⬆ Move up to 4th grade", h);
  state = done; A.nbLadderMoveUp("mia", "reading"); ok(J(writes) === J([["mia", "reading", "g4"]]), "one tap picks 4th grade, once", writes);
  mom = false; A.nbLadderMoveUp("mia", "reading"); ok(writes.length === 1, "only Mom"); mom = true;
  const n3 = { lv: "g3", lvFrom: "saved", cur: { week: 12, lv: "g3", from: 55, adv: 5, opt: false } }, TS = L.track("number", D.number, { shared: true });
  ok(A.nbLadderUpHtml("mia", "number", T.number, n3) === "" && /Move up to 4th grade/.test(A.nbLadderUpHtml("mia", "number", TS, n3)), "a child whose own question bank is next: no button (the ladder stops there); any other child gets it");
  ok(A.nbLadderUpHtml("mia", "number", TS, Object.assign({}, n3, { lvFrom: "stage" })) === "", "a Math Fluency Path child's level follows the stage: no button");
  ok(/nbLadderWhereText\(kid,kind,t,st\)\+'<\/div>'\+nbLadderUpHtml\(kid,kind,t,st\)/.test(IX) && /stay at that level until you move your child up/.test(IX), "it sits under the place, and the card's words say so"); }

console.log("(e) the grown-up's page");
{ const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
  const build = (type, grade, lv, from, wk) => { const N = load(src, type), lad = {}; ["reading", "number"].forEach((k) => { const t = N.ladders.track(k, D[k], { shared: true }), st = { on: true, lv: lv, lvFrom: "saved", opt: false, days: null, wf: null, cur: { week: wk - 1, lv: lv, from: from[k], adv: N.ladders.perWeek[k], opt: false } };
      if (k === "reading" && t.levels[lv].steps) { st.at = lv + "-3"; st.cur.st = 3; st.cur.from = 22; }   // READSTEP: the end of 1st, 4th and 6th grade is the end of step 3
      lad[k] = Object.assign(st, { ready: true, next: N.ladders.next(t, st, wk, N.ladders.perWeek[k]) }); });
    return N.generate("mia", { nbKidName: "Mia", kidName: "Mia", grade: grade, weekNum: "week" + wk, weekDates: "Jan 4–8, 2027", weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, masteryItems: [{ subject: "Story Words", prompt: "Who is in the story?", status: "active" }], units: [], personal: { name: "Mia" }, ladders: lad }); };
  [["lib12", "1st Grade", "g1", 28, "2nd grade"], ["lib34", "3rd Grade", "g3", 9, "4th grade"], ["lib56", "5th Grade", "g5", 9, "6th grade"], ["g4", "4th Grade", "g4", 9, "5th grade"], ["", "4th Grade", "g4", 9, "5th grade"]].forEach(([type, grade, lv, r, up]) => {
    const o = build(type, grade, lv, { reading: r, number: 55 }, 20), txt = o.parent, name = (type || "starter") + " · " + grade;
    const c = (txt.match(/is going through it again\. When your child is ready for/g) || []).length;
    ok(c === (type === "g4" ? 1 : 2) && txt.indexOf("ready for " + up + ", tap Move up on the Ladders card") > 0, name + (type === "g4" ? " (prints reading only)" : "") + ": every answer page says the level is finished and how to move up", [c]);
    ok(!/is going through it again/.test(o.student), name + ": nothing about it on the child's pages"); });
  const near = build("lib34", "3rd Grade", "g3", { reading: 7, number: 50 }, 20).parent;
  ok(/This finishes 3rd grade\. Next week starts it again/.test(near), "the week that finishes a level says so"); }
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

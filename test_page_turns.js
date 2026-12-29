// 🔁 PAGETURNS — a set number of notebook pages a day, and the weekly unit pages take turns (Andrew 2026-12-24: every unit that is
// on printed its own full page every week, with no limit and no day; "what would it look like if you did 4 pages a day", "the next
// week those ones at the bottom would get cycled in", "this applies to all ages"). Part 1: the builder. Run: node test_page_turns.js
//  (a) the marks: one PAGETURNS block right after WEEKPAGEDAYS, two marked lines in generate(); no DOM, no Firebase, no window
//  (b) off (no ctx.pageTurns, on:false, a bad number): every notebook byte for byte the tree with the block taken back out
//  (c) on, with room for every page: nothing waits; every weekly page gets a day, is tagged with it, and is named on that day's 📌
//      strip; a build that asked for no tags gets none
//  (d) on, with more pages than places: no day holds more than the number; pages wait; a page that moves a saved place (Number
//      thinking), Mom's extra pages, the units' own pages, My week and the quick daily sheets never wait; over the weeks every
//      waiting page comes back; the same week builds the same notebook; a day Mom ticked herself is kept
//  (e) every notebook kind builds with it on (the built-in ones, the Pre-K look, the starter, all four library bands)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

const RSTRIP = /  <div class="rs-strip"[\s\S]*?<\/div>\n/g, noStrip = (h) => h.replace(RSTRIP, "").replace(/ data-lr-(id|at)="[^"]*"/g, "").replace(/rsp\d+/g, "rsp");   // 🪜 READSTEP (2026-12-27): the read-it-to-Mom strip has circles on paper, none on the tablet

console.log("(a) the marks");
const S = "  // PAGETURNS_START", E = "  // PAGETURNS_END\n";
const B0 = SRC.indexOf(S), B1 = SRC.indexOf(E);
ok("one PAGETURNS block, right after WEEKPAGEDAYS", B0 === SRC.indexOf("  // WEEKPAGEDAYS_END\n") + "  // WEEKPAGEDAYS_END\n".length && B1 > B0 && SRC.indexOf("PAGETURNS_START", B0 + 20) < 0);
const BLK = SRC.slice(B0, B1 + E.length);
const REST = SRC.slice(0, B0) + SRC.slice(B1 + E.length);
const hooks = REST.split("\n").filter((l) => /PAGETURNS/.test(l));
ok("two marked lines outside it, both in generate() and both guarded", hooks.length === 2 && /if \(typeof ptPre === "function"\) ctx = ptPre\(kid, ctx\);/.test(hooks[0]) && /if \(typeof ptTrim === "function"\) out = ptTrim\(ctx, out\);/.test(hooks[1]), hooks);
ok("the block dates the ask and quotes it", /2026-12-24/.test(BLK) && /4 pages a day/.test(BLK) && /this applies to all ages/.test(BLK));
ok("no DOM, no Firebase, no window, no storage in the block", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("nothing else in the file names the block's parts", !/\bpt(Pre|Trim|Plan|Pages|On|Plain)\b|PT_(REF|QUICK|EVERY)|_ptPlan|_ptOwn|_ptTags/.test(REST.split("\n").filter((l) => !/PAGETURNS/.test(l)).join("\n")));
const BASE = REST.split("\n").filter((l) => !/PAGETURNS/.test(l)).join("\n");
ok("the fixture takes exactly the block and the two lines back out", require("./test_fixtures/page_turns_out.js").nb(SRC) === BASE && require("./test_fixtures/page_turns_out.js").nb(BASE) === BASE);

const TYPES = { ann: "lib12", bea: "lib34", cal: "lib56", dee: "lib78" };
const NB_SRC_GEN = () => { const a = SRC.indexOf("  function generate(kid, ctx) {"); return SRC.slice(a, SRC.indexOf("\n  }\n", a)); };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE), L = NB.ladders;
const FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
const lads = (nb, grade, from) => { const o = {}; Object.keys(FILES).forEach((k) => { const lv = nb.ladders.defaultLevel(k, grade); if (!lv) return;
  const st = { on: true, lv: lv, opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, st, { ready: true, lvFrom: from || "saved", next: nb.ladders.next(nb.ladders.track(k, JSON.parse(rd("ladders/" + FILES[k] + ".json"))), st, 18, nb.ladders.perWeek[k]) }); }); return o; };
const DATES = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
const DAYS = Object.keys(DATES);
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasks = (kid) => [].concat.apply([], DAYS.map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
// real cards from the starter units (deck, card, answer, being learned)
const ROWS = [["Clock","1:00","1 o'clock",1],["Clock","2:00","2 o'clock",1],["Clock","3:00","3 o'clock",0],["Clock","4:00","4 o'clock",0],["Clock","5:00","5 o'clock",0],["Clock","6:00","6 o'clock",0],["Coins","Penny","",1],["Coins","Nickel","",1],["Coins","Dime","",0],["Coins","Quarter","",0],["Add and Subtract","20 + 10","30",1],["Add and Subtract","30 + 20","50",1],["Add and Subtract","40 + 30","70",0],["Add and Subtract","50 + 40","90",0],["Add and Subtract","20 + 60","80",0],["Add and Subtract","10 + 70","80",0],["Measuring","Which pencil is longer, A or B?","Pencil A",1],["Measuring","Which ribbon is shorter, A or B?","Ribbon A",1],["Measuring","Which rope is longer, A or B?","Rope B",0],["Measuring","Which worm is shorter, A or B?","Worm B",0],["Measuring","Which tower is taller, A or B?","Tower B",0],["Sentences and Words","What kind of letter starts every sentence?","A capital letter",1],["Sentences and Words","What goes at the end of a telling sentence?","A period",1],["Sentences and Words","What goes at the end of an asking sentence?","A question mark",0],["Sentences and Words","What goes at the end of a sentence said with strong feeling?","An exclamation mark",0],["Sentences and Words","Which word is always a capital letter, even alone?","The word I",0],["Sentences and Words","Does a person's name start with a capital letter?","Yes, every name does",0],["Story Words","What is a character?","Who the story is about",1],["Story Words","Which story word means who the story is about?","Character",1],["Story Words","Can an animal be a character?","Yes",0],["Story Words","Who is the main character in “Pip Digs”?","Pip the puppy",0],["Story Words","Who is the main character in “The Flying Boat”?","Mia",0],["Story Words","Who is the main character in “Bear Bakes”?","Bear",0],["Vocabulary","brave","",1],["Vocabulary","calm","",1],["Vocabulary","curious","",0],["Vocabulary","eager","",0],["Vocabulary","fierce","",0],["Vocabulary","gentle","",0]];
const ITEMS = ROWS.map((r) => ({ subject: r[0], prompt: r[1], answer: r[2], definition: r[2], status: r[3] ? "introduction" : "mastered" }));
const UNIT = { id: "u1", title: "Rivers", emoji: "🌊", learning: [{ name: "The Nile", emoji: "🏞️", bio: "The longest river in Africa." }, { name: "The Amazon", emoji: "🌳", bio: "It carries more water than any other river." }], learned: [{ name: "Streams" }], next: [{ name: "Deltas" }], days: { tuesday: true } };
const ctxFor = (nb, kid, grade, extra) => Object.assign({ nbKidName: kid, kidName: "Sam", grade: grade, nbGrade: grade, weekNum: "week18", weekDates: "Jan 11–15, 2027",
  weekData: { dates: Object.assign({}, DATES), tasks: tasks(kid) }, extraPages: {} }, extra || {});
const FULL = (nb, kid, grade, extra) => ctxFor(nb, kid, grade, Object.assign({ masteryItems: ITEMS, calendarPath: { stage: 3 }, ladders: lads(nb, grade), aboutMePath: { on: true, step: 2 }, personal: { name: "Sam Carter" }, units: [UNIT] }, extra || {}));
const pagesOf = (h) => { const out = [], re = /<div class="page"( data-nb-day="([^"]*)" data-nb-name="([^"]*)")?/g; let m; while ((m = re.exec(h))) out.push({ day: m[2] || "", name: (m[3] || "").replace(/&amp;/g, "&") }); return out; };
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<X>>" + JSON.stringify(Object.keys(o).sort()) : "null");
const strips = (h) => { const out = {}, pg = h.split('<div class="page"'); pg.forEach((p) => { const d = (p.match(/^ data-nb-day="([a-z]+)" data-nb-name="Daily page"/) || [])[1]; if (!d) return;
  const m = p.match(/(Pages to do today|Extra pages today):<\/b>([\s\S]*?) — find them/); out[d] = m ? m[2].replace(/<[^>]+>/g, "") : ""; }); return out; };
const plain = (n) => String(n).replace(/^[^A-Za-z0-9]+/, "").trim();

console.log("(b) off: every notebook exactly as before");
const KIDS = Object.keys(NB.GENERATORS).map((k) => [k, ""]).concat([["zed", ""], ["ann", "1"], ["bea", "4"], ["cal", "5"], ["dee", "7"]]);
for (const [kid, grade] of KIDS) for (const tab of [false, true]) for (const pt of [undefined, null, { on: false, perDay: 4 }, { on: true, perDay: 0 }, { on: true }]) {
  const mk = (nb) => { const c = FULL(nb, kid, grade, { nbPageTags: tab }); if (pt !== undefined) c.pageTurns = pt; return c; };
  let a, b; try { a = both(NB.generate(kid, mk(NB))); } catch (e) { a = "THROW " + e.message; } try { const c = mk(OLD); delete c.pageTurns; b = both(OLD.generate(kid, c)); } catch (e) { b = "THROW " + e.message; }
  if (a !== b || /^THROW/.test(a)) ok(kid + (tab ? " (tablet)" : " (paper)") + " pageTurns " + JSON.stringify(pt) + ": byte for byte", false, [a.length, b.length, a.slice(0, 120)]);
}
ok("every notebook, paper and tablet, five ways of off: byte for byte the tree without the block", fail === 0);

console.log("(c) on, with room for every page");
{
  const asked = FULL(NB, "ann", "1", { nbPageTags: true }), base = NB.generate("ann", asked);
  const o = NB.generate("ann", Object.assign({}, asked, { pageTurns: { on: true, perDay: 9 } }));
  const bp = pagesOf(base.student), op = pagesOf(o.student);
  ok("the same pages, in the same order", JSON.stringify(bp.map((p) => p.name)) === JSON.stringify(op.map((p) => p.name)), [bp.length, op.length]);
  ok("nothing waits and the answer says so", o.pageTurns && o.pageTurns.perDay === 9 && Array.isArray(o.pageTurns.waiting) && o.pageTurns.waiting.length === 0);
  const QUICK = ["Months of the Year", "This Month", "About Me path"];
  const stillWeek = op.filter((p) => p.day === "week").map((p) => plain(p.name));
  ok("only the quick daily sheets are left with no day", stillWeek.length > 0 && stillWeek.every((n) => QUICK.indexOf(n) >= 0), stillWeek);
  const moved = Object.keys(o.pageTurns.days);
  ok("the weekly pages each got a school day", moved.length >= 5 && moved.every((n) => DAYS.indexOf(o.pageTurns.days[n]) >= 0), o.pageTurns.days);
  ok("each is tagged with that day", moved.every((n) => op.some((p) => p.name === n && p.day === o.pageTurns.days[n])));
  const st = strips(o.student);
  ok("each is named on that day's 📌 strip", moved.every((n) => (st[o.pageTurns.days[n]] || "").indexOf(plain(n)) >= 0), st);
  ok("a page Mom's unit day already put on Tuesday stays there, named once", op.some((p) => /Rivers/.test(p.name) && p.day === "tuesday") && (st.tuesday.match(/Rivers/g) || []).length === 1, st.tuesday);
  const paper = NB.generate("ann", Object.assign({}, asked, { nbPageTags: false, pageTurns: { on: true, perDay: 9 } }));
  ok("paper (no tags asked): no tag is left, student or parent", !/data-nb-day|data-nb-name/.test(paper.student + paper.parent));
  const bare = (h) => h.replace(/(<div class="page") data-nb-day="[^"]*" data-nb-name="[^"]*"/g, "$1");
  const oo = NB.generate("ann", Object.assign({}, asked, { nbDayOrder: true, pageTurns: { on: true, perDay: 9 } }));   // part 3: the paper is in day order; the tablet copy is when the app asks
  ok("paper is the tablet copy in day order with the tags off", paper.student === bare(oo.student) && paper.parent === bare(oo.parent));
  ok("…and the same pages as the tablet copy, each one whole", bare(o.student).replace(/ data-lr-(id|at)="[^"]*"/g, "").replace(RSTRIP, "").length === paper.student.replace(RSTRIP, "").length && bare(o.student).split('<div class="page"').length === paper.student.split('<div class="page"').length);
  ok("the places to save are the same as with it off", JSON.stringify([o.readingCursor, o.numberLadderCursor, o.wordCursor, o.reasoningLadderCursor]) === JSON.stringify([base.readingCursor, base.numberLadderCursor, base.wordCursor, base.reasoningLadderCursor]));
}

console.log("(d) on, with more pages than places");
{
  const N = 4, seenWait = {}, seenPrint = {};
  let all = null;
  for (let wk = 18; wk < 30; wk++) {
    const c = FULL(NB, "ann", "1", { nbPageTags: true, weekNum: "week" + wk, pageTurns: { on: true, perDay: N } });
    const base = NB.generate("ann", Object.assign({}, c, { pageTurns: null })), o = NB.generate("ann", c), op = pagesOf(o.student), bp = pagesOf(base.student);
    if (wk === 18) {
      all = bp.filter((p) => p.day === "week").map((p) => p.name);
      ok("pages wait (" + o.pageTurns.waiting.join(", ") + ")", o.pageTurns.waiting.length >= 1 && op.length === bp.length - o.pageTurns.waiting.length, [bp.length, op.length]);
      const load = {}; DAYS.forEach((d) => { load[d] = 0; });
      op.forEach((p) => { if (/^(My week|Week overview|Cover)$/.test(plain(p.name))) return; (p.day === "last" ? ["friday"] : p.day.split(" ")).forEach((d) => { if (load[d] != null) load[d]++; }); });
      ok("no day holds more than " + N + " pages a child does", DAYS.every((d) => load[d] <= N), load);
      ok("every day is full", DAYS.every((d) => load[d] === N), load);
      const NEVER = ["My week", "Months of the Year", "This Month", "About Me path", "My Words", "Word play", "Rivers", "Thinking puzzles", "Daily page", "Read and answer", "End of week", "Brain break", "Creative page"];
      ok("only weekly path pages wait", o.pageTurns.waiting.every((n) => NEVER.indexOf(plain(n)) < 0 && bp.some((p) => p.name === n && p.day === "week")), o.pageTurns.waiting);
      ok("My week, the quick daily sheets, Mom's extra pages and the unit's own page all print", ["My week", "Months of the Year", "This Month", "About Me path", "All About Me", "Rivers"].every((n) => op.some((p) => plain(p.name) === n)), op.map((p) => p.name));
      ok("a waiting page is in neither the notebook nor a 📌 strip", o.pageTurns.waiting.every((n) => o.student.indexOf('data-nb-name="' + n + '"') < 0 && Object.values(strips(o.student)).join(" ").indexOf(n) < 0));
      const again = NB.generate("ann", FULL(NB, "ann", "1", { nbPageTags: true, weekNum: "week" + wk, pageTurns: { on: true, perDay: N } }));
      ok("the same week builds the same notebook", again.student === o.student && JSON.stringify(again.pageTurns) === JSON.stringify(o.pageTurns));
      ok("the places to save are the same as with it off", JSON.stringify([o.readingCursor, o.numberLadderCursor, o.wordCursor, o.reasoningLadderCursor]) === JSON.stringify([base.readingCursor, base.numberLadderCursor, base.wordCursor, base.reasoningLadderCursor]));
    }
    o.pageTurns.waiting.forEach((n) => { seenWait[n] = 1; }); op.forEach((p) => { seenPrint[p.name] = (seenPrint[p.name] || 0) + 1; });
  }
  ok("over twelve weeks every page that waited also printed, at least three times", Object.keys(seenWait).length >= 4 && Object.keys(seenWait).every((n) => seenPrint[n] >= 3), [seenWait, seenPrint]);
  // a page that moves a saved place never waits: the weekly Number thinking page of a child on the library notebook
  const c2 = FULL(NB, "bea", "4", { nbPageTags: true, pageTurns: { on: true, perDay: 3 }, ladders: lads(NB, "4") });
  const b2 = NB.generate("bea", Object.assign({}, c2, { pageTurns: null })), o2 = NB.generate("bea", c2);
  const kept = pagesOf(b2.student).filter((p) => /^(Number thinking|Spelling)$/.test(p.name)).map((p) => p.name);
  ok("3rd–4th at 3 a day: pages wait, and none of them moves a saved place", o2.pageTurns.waiting.length >= 1 && o2.pageTurns.waiting.every((n) => !/^(Number thinking|Spelling)$/.test(n)) && kept.every((n) => pagesOf(o2.student).some((p) => p.name === n)), [o2.pageTurns.waiting, kept]);
  // a day Mom ticked herself is kept
  const c3 = FULL(NB, "ann", "1", { nbPageTags: true, pageTurns: { on: true, perDay: N }, weekPageDays: { telling_time: { friday: true } } });
  const o3 = NB.generate("ann", c3);
  ok("Mom's own day for a weekly page is kept, and that page does not wait", pagesOf(o3.student).some((p) => p.name === "Telling time" && p.day === "friday") && o3.pageTurns.waiting.indexOf("Telling time") < 0 && !("Telling time" in o3.pageTurns.days), o3.pageTurns);
  // days that are full before any weekly page asks, with the binder margin on (2026-12-28: the same pages waited every week and never came back)
  [["ann", "1"], ["bea", "4"], ["cal", "6"]].forEach(([k, g]) => {
    const wait = {}, came = {}, last = {}, gap = {}; let most = 0, margin = true;
    for (let wk = 18; wk < 34; wk++) {
      const c = FULL(NB, k, g, { nbPageTags: true, weekNum: "week" + wk, pageTurns: { on: true, perDay: 2 } }), o = NB.generate(k, c), m = NB.generate(k, Object.assign({}, c, { nbPageTags: false, bindingMargin: true }));
      margin = margin && !!m.pageTurns && JSON.stringify(m.pageTurns.waiting) === JSON.stringify(o.pageTurns.waiting) && JSON.stringify(m.pageTurns.days) === JSON.stringify(o.pageTurns.days);
      o.pageTurns.waiting.forEach((n) => { wait[n] = 1; }); Object.keys(o.pageTurns.days).forEach((n) => { came[n] = (came[n] || 0) + 1; if (last[n]) gap[n] = Math.max(gap[n] || 0, wk - last[n]); last[n] = wk; }); most = Math.max(most, Object.keys(o.pageTurns.days).length);
    }
    const W = Object.keys(wait); ok("grade " + g + ", days already full: every page that waits comes back at least every fourth week", W.length >= 3 && W.every((n) => came[n] >= 4 && gap[n] <= 4), W.map((n) => [n, came[n], gap[n]]));
    ok("grade " + g + ": the binder hole margin changes nothing about whose turn it is", margin);
  });
  // no school days: nothing to plan
  const c4 = FULL(NB, "ann", "1", { pageTurns: { on: true, perDay: N }, weekData: { dates: {}, tasks: [] } });
  const o4 = NB.generate("ann", c4), b4 = NB.generate("ann", Object.assign({}, c4, { pageTurns: null }));
  ok("a week with no school days is left alone", o4.student === b4.student && !o4.pageTurns);
}

console.log("(e) every notebook kind builds with it on");
for (const [kid, grade] of KIDS) {
  let o = null, err = ""; try { o = NB.generate(kid, FULL(NB, kid, grade, { pageTurns: { on: true, perDay: 3 } })); } catch (e) { err = e.message; }
  const b = NB.generate(kid, FULL(NB, kid, grade));
  // part 4 (2026-12-25, test_page_thin.js): a page that waits its turn is left out of the grown-up pages too, so the guide is the
  // old one minus those lines and pages — the same when nothing waits, and never anything new
  const guideOk = !!o && (o.pageTurns && o.pageTurns.waiting.length ? (o.parent.length <= b.parent.length && o.parent.split(/(?=<div )/).every((l) => b.parent.indexOf(l) >= 0)) : o.parent === b.parent);
  ok(kid + ": builds, no tags on paper, no page added, parent guide kept", !!o && !err && !/data-nb-day/.test(o.student) && pagesOf(o.student).length <= pagesOf(b.student).length && pagesOf(o.student).length >= 1 && guideOk, [err, o && pagesOf(o.student).length, pagesOf(b.student).length, guideOk]);
}

// (f) the paper copy never borrows the tablet's flag (2026-12-24: with the setting on, a printed page carried the tablet's read-aloud marks)
(() => {
  ["1", "4"].forEach((g) => { const kid = g === "1" ? "ann" : "bea";
    const c = FULL(NB, kid, g, { nbPageTags: false }), off = NB.generate(kid, Object.assign({}, c, { pageTurns: null })), on = NB.generate(kid, Object.assign({}, c, { pageTurns: { on: true, perDay: 9 } }));
    ok("grade " + g + " paper, on with room for all: no tablet mark of any kind", !/data-nb-/.test(on.student) && !/data-nb-/.test(on.parent));
    ok("grade " + g + " paper, on with room for all: as many pages as off (3rd–4th: less the every-other-week pages on their off week)", on.student.split('<div class="page"').length === off.student.split('<div class="page"').length - on.pageTurns.waiting.length && (g === "4" || on.pageTurns.waiting.length === 0));
  });
})();

// (g) 3rd–4th: how often a page comes (her pick 2026-12-24: "Yes, and Brain break doesn't count")
(() => {
  ok("the 3rd–4th table is in the block, dated, with her words", /var PT_BAND = \{ "3-4": \{/.test(BLK) && /Yes, and Brain break doesn't count/.test(BLK));
  const A = ["Big numbers", "Measure and graphs", "Word meanings", "Word building"], E = ["Multiplying and dividing", "Fractions and decimals", "Spell it", "Grammar", "Story words"];
  const run = (kid, g, wk, per) => { const c = FULL(NB, kid, g, { nbPageTags: true, weekNum: "week" + wk, pageTurns: { on: true, perDay: per } }); return { o: NB.generate(kid, c), b: NB.generate(kid, Object.assign({}, c, { pageTurns: null })) }; };
  const w18 = run("bea", "4", 18, 4), w19 = run("bea", "4", 19, 4), base = pagesOf(w18.b.student), names = base.filter((p) => p.day === "week").map((p) => p.name);
  const haveA = A.filter((n) => names.indexOf(n) >= 0), haveE = E.filter((n) => names.indexOf(n) >= 0);
  ok("the set-up prints at least one every-other-week page and one never-wait page", haveA.length >= 1 && haveE.length >= 1, [haveA, haveE, names]);
  ok("a never-wait page has a day in both weeks and never waits", haveE.every((n) => w18.o.pageTurns.days[n] && w19.o.pageTurns.days[n] && w18.o.pageTurns.waiting.indexOf(n) < 0 && w19.o.pageTurns.waiting.indexOf(n) < 0));
  ok("an every-other-week page prints in exactly one of two weeks in a row", haveA.every((n) => (!!w18.o.pageTurns.days[n]) !== (!!w19.o.pageTurns.days[n])), [w18.o.pageTurns, w19.o.pageTurns]);
  ok("…and on its off week it is on the waiting list and off the paper", haveA.every((n) => { const off = w18.o.pageTurns.days[n] ? w19 : w18; return off.o.pageTurns.waiting.indexOf(n) >= 0 && pagesOf(off.o.student).every((p) => p.name !== n); }));
  ok("…over 8 weeks it prints 4 times", haveA.every((n) => [20, 21, 22, 23, 24, 25, 26, 27].filter((wk) => !!run("bea", "4", wk, 4).o.pageTurns.days[n]).length === 4));
  // Brain break does not count: a day's load leaves it out
  const day = (o) => { const L = {}; pagesOf(o.student).forEach((p) => { if (DAYS.indexOf(p.day) >= 0 && p.name !== "Brain break" && p.name !== "My week") L[p.day] = (L[p.day] || 0) + 1; }); return L; };
  const hasBB = base.some((p) => p.name === "Brain break");
  ok("Brain break still prints on its own days", hasBB && pagesOf(w18.o.student).filter((p) => p.name === "Brain break").length === base.filter((p) => p.name === "Brain break").length);
  const L18 = day(w18.o), bbDays = DAYS.filter((d) => base.some((p) => p.day === d && p.name === "Brain break"));
  ok("a day with a Brain break can hold 4 work pages beside it when pages are waiting for a place", w18.o.pageTurns.waiting.filter((n) => A.indexOf(n) < 0).length === 0 || bbDays.some((d) => L18[d] === 4), [L18, w18.o.pageTurns.waiting]);
  // the other bands keep the plain turns
  const a18 = run("ann", "1", 18, 9), a19 = run("ann", "1", 19, 9), d18 = run("dee", "7", 18, 9), d19 = run("dee", "7", 19, 9);
  ok("1st–2nd and 7th–8th with room for all: nothing waits in either week (no every-other-week rule there)", [a18, a19, d18, d19].every((x) => x.o.pageTurns.waiting.length === 0));
  // 5th–6th: the same rule with its own lists (2026-12-25)
  ok("the 5th–6th row is in the table", /"5-6": \{\s*rest: \{ "Brain break": 1 \},\s*every: \{[^}]*"Upper grammar": 1[^}]*\},\s*alt: \["Ratios and percents", "Before algebra", "Factors and multiples", "Word meanings", "Measure and graphs", "Lines and angles"\]/.test(BLK));
  const A5 = ["Ratios and percents", "Before algebra", "Factors and multiples", "Word meanings", "Measure and graphs", "Lines and angles"], E5 = ["Multiplying and dividing", "Fractions and decimals", "Spell it", "Upper grammar", "Story words"];
  const c18 = run("cal", "5", 18, 5), c19 = run("cal", "5", 19, 5), n5 = pagesOf(c18.b.student).filter((p) => p.day === "week").map((p) => p.name);
  const hA5 = A5.filter((x) => n5.indexOf(x) >= 0), hE5 = E5.filter((x) => n5.indexOf(x) >= 0);
  ok("5th–6th set-up prints at least one every-other-week page and one never-wait page", hA5.length >= 1 && hE5.length >= 1, [hA5, hE5, n5]);
  ok("5th–6th: a never-wait page has a day in both weeks", hE5.every((x) => c18.o.pageTurns.days[x] && c19.o.pageTurns.days[x]));
  ok("5th–6th: an every-other-week page prints in exactly one of two weeks in a row and waits in the other", hA5.every((x) => (!!c18.o.pageTurns.days[x]) !== (!!c19.o.pageTurns.days[x]) && (c18.o.pageTurns.days[x] ? c19 : c18).o.pageTurns.waiting.indexOf(x) >= 0));
  ok("5th–6th: Brain break still prints", pagesOf(c18.o.student).filter((p) => p.name === "Brain break").length === pagesOf(c18.b.student).filter((p) => p.name === "Brain break").length);
})();

// (h) part 3: the paper prints in the order the week is done
(() => {
  ok("the order is in the block with her question", /function ptOrder\(html, days\)/.test(BLK) && /will the printed print the/.test(BLK));
  const gen = NB_SRC_GEN(), ids = (h) => h.replace(/rsp\d+/g, "rsp");   // a Thinking puzzles picture numbers its pattern from a counter that runs on from build to build
  ok("generate() takes the waiting pages out before the binding margin counts fronts and backs", gen.indexOf("ptTrim(ctx, out)") > 0 && gen.indexOf("ptTrim(ctx, out)") < gen.indexOf("ctx.bindingMargin && out"));
  const rankOf = (p) => (!p.day || p.day === "week" || ["My week", "Months of the Year", "This Month", "About Me path", "Cover", "Week overview", "Days & Seasons", "ABC", "My notebook"].indexOf(p.name.replace(/^[^A-Za-z]+/, "")) >= 0) ? 0 : p.day === "last" ? DAYS.length + 0.5 : Math.min.apply(null, p.day.split(" ").map((d) => DAYS.indexOf(d) + 1).filter((x) => x > 0));
  [["ann", "1", 4], ["bea", "4", 4], ["cal", "5", 5], ["zed", "2", 4]].forEach(([kid, g, per]) => {
    const c = FULL(NB, kid, g, { pageTurns: { on: true, perDay: per } });
    const tab = NB.generate(kid, Object.assign({}, c, { nbPageTags: true })), ord = NB.generate(kid, Object.assign({}, c, { nbPageTags: true, nbDayOrder: true })), paper = NB.generate(kid, c), off = NB.generate(kid, Object.assign({}, c, { pageTurns: null, nbPageTags: true }));
    const T = pagesOf(tab.student), O = pagesOf(ord.student), B = pagesOf(off.student).filter((p) => tab.pageTurns.waiting.indexOf(p.name) < 0);
    const ranks = O.map(rankOf);
    ok(kid + ": in day order — sheets with no day first, then Monday to Friday, the end-of-week page last", O.length > 3 && ranks.every((r, i) => i === 0 || ranks[i - 1] <= r), O.map((p) => p.day + ":" + p.name));
    ok(kid + ": the same pages as before, none lost or doubled", O.map((p) => p.day + ":" + p.name).sort().join("|") === T.map((p) => p.day + ":" + p.name).sort().join("|") && noStrip(ord.student).length === noStrip(tab.student).length, [O.length, T.length, ord.student.length, tab.student.length]);
    ok(kid + ": inside a day the builder's order stays", DAYS.every((d) => O.filter((p) => rankOf(p) === DAYS.indexOf(d) + 1).map((p) => p.name).join("|") === T.filter((p) => rankOf(p) === DAYS.indexOf(d) + 1).map((p) => p.name).join("|")));
    ok(kid + ": the tablet copy keeps the builder's page order (a child's writing is kept by page)", T.map((p) => p.name).join("|") === B.map((p) => p.name).join("|") && tab.pageTurns.ordered === false && ord.pageTurns.ordered === true);
    ok(kid + ": the paper is that ordered copy with the tags off", ids(paper.student) === ids(ord.student.replace(/ data-nb-[a-z-]+="[^"]*"/g, "")) && paper.pageTurns.ordered === true);
    ok(kid + ": the page still ends as a whole document", /<\/body>\s*<\/html>\s*$/.test(paper.student) && paper.student.indexOf("<!DOCTYPE") === off.student.indexOf("<!DOCTYPE"));
  });
  // binding margin: fronts and backs are counted after the order, so they alternate down the printed stack
  const cb = FULL(NB, "ann", "1", { bindingMargin: true, pageTurns: { on: true, perDay: 4 } }), pb = NB.generate("ann", cb);
  const sides = (pb.student.match(/<div class="page (pg-front|pg-back)"/g) || []).map((x) => /front/.test(x) ? "f" : "b");
  ok("binding margin on: every page is a front or a back, alternating, and no tag is left on the paper", sides.length > 3 && sides.every((x, i) => x === (i % 2 ? "b" : "f")) && !/data-nb-day/.test(pb.student) && (pb.student.match(/<div class="page[ "]/g) || []).length === sides.length);
  ok("binding margin on: the waiting pages are out", sides.length === (NB.generate("ann", Object.assign({}, cb, { pageTurns: null })).student.match(/<div class="page /g) || []).length - pb.pageTurns.waiting.length);
  // a page's label goes with its page, when the page moves and when it waits
  const labs = (h) => { const o = [], re = /<div class="page-label">([^<]*)<\/div>\s*<div class="page"( data-nb-day="[^"]*" data-nb-name="([^"]*)")?/g; let m; while ((m = re.exec(h))) o.push([m[1], (m[3] || "").replace(/&amp;/g, "&")]); return o; };
  const cl = FULL(NB, "zed", "2", { nbPageTags: true, pageTurns: { on: true, perDay: 4 } }), offL = labs(NB.generate("zed", Object.assign({}, cl, { pageTurns: null })).student), ordL = labs(NB.generate("zed", Object.assign({}, cl, { nbDayOrder: true })).student);
  const pair = (L) => L.map((x) => x.join("→")).sort().join("|");
  ok("every label still sits in front of its own page after the move", offL.length >= 3 && pair(ordL) === pair(offL) && ordL.map((x) => x[1]).join("|") !== offL.map((x) => x[1]).join("|"), [offL, ordL]);
  // 🖨 Print days is paper from a tagged build: it asks for the order
  const IX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), pd = IX.slice(IX.indexOf("// NBPRINTDAYS_START"), IX.indexOf("// NBPRINTDAYS_END"));
  ok("Print days asks for day order, and nothing else in the app does (the tablet copy keeps its page order)", /ctx\.nbPageTags=true; ctx\.nbDayOrder=true/.test(pd) && IX.split("nbDayOrder").length === 2);
  ok("the fixture takes that piece out and is in the control chain", (() => { const F = require("./test_fixtures/page_turns_order_out.js"), C = require("./test_fixtures/control_chain.js"); const b = F.out(IX); return !/nbDayOrder/.test(b) && b.length < IX.length && /ctx\.nbPageTags=true;   \/\/ the tablet's page tags/.test(b) && C.files().indexOf("page_turns_order_out.js") >= 0; })());
  // off = nothing moves
  const c0 = FULL(NB, "ann", "1", { pageTurns: { on: false, perDay: 4 }, nbDayOrder: true });
  ok("pages a day off: nothing is moved, even when the order is asked for", NB.generate("ann", c0).student === NB.generate("ann", Object.assign({}, c0, { pageTurns: null, nbDayOrder: false })).student);
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

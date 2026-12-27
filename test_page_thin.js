// 🔁 PAGETURNS part 4 — a blank page is not work, a nearly empty page shares a sheet, and the grown-up pages follow the week
// (Adrienne 2026-12-25, to the walk as a brand-new 3rd–4th family: "lets get the brand new families scores up on these"; the
// walk's rows 12, 13 and 16). Made-up children only. Run: node test_page_thin.js
//  (a) the marks: part 4 lives inside the PAGETURNS block; no DOM, no Firebase, nothing saved
//  (b) NOTES: a blank Notes page gets no day, takes no place and is not on the 📌 strip; it still prints; a day Mom ticked is kept
//  (c) THIN: two nearly empty library pages become one sheet that counts once — on the tablet copy and on paper; a page alone,
//      a page with a day Mom ticked, a page that is not nearly empty and every built-in notebook are left as they were
//  (d) THIN + turns: over many weeks and numbers of pages a day the plan and the paper always agree
//  (e) GUIDE: a page that waits its turn is not in the grown-up pages; everything else in them is untouched
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const SRC = require("./test_fixtures/first_fill_low_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // ✍️ FIRSTFILL part 2 (2026-12-27, test_first_fill_low.js) fills the nearly empty pages this test uses to show two sharing a sheet: taken out first, so the sharing rule is tested as it was built (it still serves every thin page part 2 does not fill)
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const B0 = SRC.indexOf("  // PAGETURNS_START"), B1 = SRC.indexOf("  // PAGETURNS_END\n"), BLK = SRC.slice(B0, B1);
const P4 = BLK.indexOf("  // PAGETURNS part 4 — ");
ok("part 4 is inside the one PAGETURNS block, dated, with her words and the walk's", P4 > 0 && BLK.indexOf("PAGETURNS part 4 — ", P4 + 10) < 0 && /2026-12-25/.test(BLK.slice(P4, P4 + 900)) && /lets get the brand new families scores up on these/.test(BLK) && /A blank Notes page is listed as one of Monday's four pages/.test(BLK));
ok("no DOM, no Firebase, no window, no storage", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("nothing outside the block names part 4's pieces", !/\bpt(ThinEst|Frame|Join|Guide)\b|PT_(BLANK|THIN_MAX|PAIR_MAX)/.test(SRC.slice(0, B0) + SRC.slice(B1)));
{
  const thin = +(/PT_THIN_MAX = (\d+)/.exec(BLK) || [])[1], pair = +(/PT_PAIR_MAX = (\d+)/.exec(BLK) || [])[1];
  ok("two shared pages are held well inside one sheet (a body is about 946 px)", thin > 0 && thin <= 400 && pair >= thin && pair <= 760, [thin, pair]);
}

const TYPES = { bea: "lib34", cal: "lib56", ann: "lib12" };
const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", SRC))(w, undefined); const NB = w.HoweNotebooks;
const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const DAYS = Object.keys(DATES);
const tasks = (kid) => [].concat.apply([], DAYS.map((d) => ["📓 Morning Notebook", "🃏 Daily Drill"].map((t, i) => ({ who: kid, day: d, title: t, time: (9 + i) + ":00 AM" }))));
// a brand-new 3rd grader's first cards, two in each unit (real cards from the starter units at the 3rd grade stages)
const ROWS3 = [["Sight Words", "about", ""], ["Sight Words", "better", ""], ["Clock", "11:02", "2 minutes past 11"], ["Clock", "3:07", "7 minutes past 3"], ["Measurements", "1 foot", "12 inches"], ["Measurements", "1 yard", "3 feet"],
  ["Shapes", "Line", ""], ["Shapes", "Line segment", ""], ["Story Words", "What is the plot of a story?", "What happens in it, in order"], ["Story Words", "What are the three parts of a story?", "Beginning, middle and end"],
  ["Geography", "compass rose", "the picture on a map that shows north, south, east and west"], ["Geography", "map key", "the little box that tells what the map's colours and marks mean"],
  ["World History", "Stone Age", "What: the very long time when people made their tools from stone · Where: all over the world · When: a very long time ago, until about 3000 BC"],
  ["Health and Safety", "What are the five food groups?", "Fruits, vegetables, grains, protein and dairy"], ["Health and Safety", "How much of your plate should be fruits and vegetables?", "About half"],
  ["Vocabulary", "plenty", "As much as you need, or more."], ["Vocabulary", "several", "More than two, but not very many."], ["Music", "rhythm", "the pattern of long and short sounds in music"], ["Music", "music note", "a sign that tells you which sound to play and how long to hold it"],
  ["Art Words", "Value", "How light or how dark a color is."], ["Art Words", "Tint", "A color with white mixed in. It is lighter."], ["Spelling", "boxes", ""], ["Spelling", "wishes", ""]];
const items = (rows) => rows.map((r, i) => ({ id: "c" + i, subject: r[0], prompt: r[1], answer: r[2], definition: r[2], status: "introduction" }));
const ctxFor = (kid, grade, extra) => Object.assign({ nbKidName: kid, kidName: "Maya", grade: grade, nbGrade: grade, weekNum: "week1", weekDates: "Jan 4–8, 2027",
  weekData: { dates: Object.assign({}, DATES), tasks: tasks(kid) }, extraPages: {}, masteryItems: items(ROWS3), pageTurns: { on: true, perDay: 4 }, nbPageTags: true }, extra || {});
const pagesOf = (h) => { const out = [], re = /<div class="page"( data-nb-day="([^"]*)" data-nb-name="([^"]*)")?/g; let m; while ((m = re.exec(h))) out.push({ at: m.index, day: m[2] || "", name: (m[3] || "").replace(/&amp;/g, "&") }); out.forEach((p, i) => { p.html = h.slice(p.at, i + 1 < out.length ? out[i + 1].at : h.length); }); return out; };
const labels = (h) => (h.match(/<div class="page-label">[^<]*/g) || []).map((x) => x.slice(24));
const strips = (h) => { const out = {}; pagesOf(h).forEach((p) => { if (p.name !== "Daily page") return; const m = p.html.match(/(Pages to do today|Extra pages today):<\/b>([\s\S]*?) — find them/); out[p.day] = m ? m[2].replace(/<[^>]+>/g, "") : ""; }); return out; };
const A = "Measure and graphs", Bn = "Lines and angles", JOINED = A + " + " + Bn;

console.log("(b) NOTES");
{
  const o = NB.generate("bea", ctxFor("bea", "3")), pg = pagesOf(o.student), notes = pg.filter((p) => p.name === "Notes"), st = strips(o.student);
  ok("the 3rd–4th notebook still prints its Notes page", notes.length === 1, pg.map((p) => p.name));
  ok("Notes has no day: any time this week", notes.length === 1 && notes[0].day === "week" && !Object.prototype.hasOwnProperty.call(o.pageTurns.days, "Notes") && o.pageTurns.waiting.indexOf("Notes") < 0, [notes[0] && notes[0].day, o.pageTurns.days]);
  ok("no day's 📌 strip names Notes", DAYS.every((d) => !/Notes/.test(st[d] || "")), st);
  const off = NB.generate("bea", ctxFor("bea", "3", { pageTurns: null }));
  ok("its Notes page is the same page as with pages a day off", pagesOf(off.student).filter((p) => p.name === "Notes")[0].html.replace(/ data-nb-day="[^"]*"/, "") === notes[0].html.replace(/ data-nb-day="[^"]*"/, ""));
  const tick = NB.generate("bea", ctxFor("bea", "3", { extraPages: { notes: { on: true, days: { tuesday: true } } } })), tn = pagesOf(tick.student).filter((p) => p.name === "Notes");
  ok("a day Mom ticked for Notes is kept, and that day's strip names it", tn.length === 1 && tn[0].day === "tuesday" && /Notes/.test(strips(tick.student).tuesday || ""), [tn[0] && tn[0].day, strips(tick.student).tuesday]);
  const el = NB.generate("ellis", ctxFor("ellis", "", { masteryItems: [] })), ep = pagesOf(el.student);
  ok("a built-in notebook with a Notes extra page: it prints, with no day and no place", ep.some((p) => p.name === "Notes" && p.day === "week") && !Object.prototype.hasOwnProperty.call(el.pageTurns.days, "Notes"), el.pageTurns.days);
  ok("the pad behind a write-first Read and answer is not counted either (one rule for both)", /if \(!\(R && R\.rest\[plain\]\) && !PT_BLANK\[plain\]\) ds\.forEach/.test(BLK) && /if \(PT_QUICK\[plain\] \|\| PT_BLANK\[plain\]\) return;/.test(BLK));
}

console.log("(c) THIN");
{
  const c = ctxFor("bea", "3"), o = NB.generate("bea", c), P = o.pageTurns, pg = pagesOf(o.student);
  const off = NB.generate("bea", Object.assign({}, c, { pageTurns: null })), pOff = pagesOf(off.student);
  ok("with pages a day off both pages print, each on its own sheet", pOff.filter((p) => p.name === A).length === 1 && pOff.filter((p) => p.name === Bn).length === 1);
  ok("the plan says the two share", Array.isArray(P.shared) && P.shared.length === 1 && P.shared[0][0] === A && P.shared[0][1] === Bn, P.shared);
  const j = pg.filter((p) => p.name === JOINED);
  ok("one sheet holds both, and neither prints alone", j.length === 1 && !pg.some((p) => p.name === A || p.name === Bn), pg.map((p) => p.name));
  ok("both are on the same day, neither waits", P.days[A] && P.days[A] === P.days[Bn] && j[0].day === P.days[A] && P.waiting.indexOf(A) < 0 && P.waiting.indexOf(Bn) < 0, [P.days, P.waiting]);
  ok("that day's 📌 strip names both", new RegExp(A).test(strips(o.student)[P.days[A]] || "") && new RegExp(Bn).test(strips(o.student)[P.days[A]] || ""), strips(o.student));
  const boxes = (h) => (h.match(/border-radius:12px/g) || []).length, a0 = pOff.filter((p) => p.name === A)[0], b0 = pOff.filter((p) => p.name === Bn)[0];
  ok("every box of both pages is on the sheet, the first page's on top", j[0].html.indexOf("1 yard") > 0 && j[0].html.indexOf("Draw a") > j[0].html.indexOf("1 yard") && boxes(j[0].html) === boxes(a0.html) + boxes(b0.html), [boxes(j[0].html), boxes(a0.html), boxes(b0.html)]);
  ok("the second page's name stands over its boxes, and the sheet keeps one header and one footer", />Lines and Angles<\/div>\n/.test(j[0].html) && j[0].html.split("Maya · ").length === 2 && (j[0].html.match(/class="body lb-b"/g) || []).length === 1);
  ok("the sheet's label names both", labels(o.student).indexOf("Measure and Graphs + Lines and Angles — Week 1") >= 0 && labels(o.student).indexOf("Lines and Angles — Week 1") < 0, labels(o.student));
  // the count: a shared sheet is one place
  const mine = pg.filter((p) => p.day === P.days[A] && p.name !== "Daily page" && p.name !== "Brain break" && p.name !== "My week" && p.name !== "Read and answer");
  const planned = Object.keys(P.days).filter((n) => P.days[n] === P.days[A]).map((n) => n.replace(/&amp;/g, "&"));
  ok("the two count as one place on their day", mine.length === planned.length - 1 && mine.length + 1 <= 4, [mine.map((p) => p.name), planned]);
  // paper
  const paper = NB.generate("bea", Object.assign({}, c, { nbPageTags: false }));
  ok("paper: the same sheet, no tablet mark left", !/data-nb-/.test(paper.student + paper.parent) && labels(paper.student).indexOf("Measure and Graphs + Lines and Angles — Week 1") >= 0 && labels(paper.student).filter((l) => /^(Measure and Graphs|Lines and Angles) — /.test(l)).length === 0);
  ok("paper and the tablet copy have the same pages", labels(paper.student).slice().sort().join("|") === labels(o.student).slice().sort().join("|"));
  ok("the same week builds the same notebook twice", NB.generate("bea", c).student.replace(/rsp\d+/g, "") === o.student.replace(/rsp\d+/g, ""));
  // left alone
  const alone = NB.generate("bea", ctxFor("bea", "3", { masteryItems: items(ROWS3.filter((r) => r[0] !== "Shapes" && r[0] !== "Sight Words" && r[0] !== "Clock")) }));
  ok("a nearly empty page with no partner prints as it was", !alone.pageTurns.shared && pagesOf(alone.student).filter((p) => p.name === A).length === 1, alone.pageTurns.shared);
  const ticked = NB.generate("bea", ctxFor("bea", "3", { weekPageDays: { measure_and_graphs: { friday: true } } })), tp = pagesOf(ticked.student);
  ok("a page with a day Mom ticked keeps its own sheet and its day", tp.filter((p) => p.name === A && p.day === "friday").length === 1 && !(ticked.pageTurns.shared || []).some((s) => s.indexOf(A) >= 0), [ticked.pageTurns.shared]);
  ["lincoln", "ellis", "lucy", "julian"].forEach((kid) => {
    let shared = 0; [3, 4, 5].forEach((n) => ["week1", "week2", "week3"].forEach((wk) => { const x = NB.generate(kid, ctxFor(kid, "", { pageTurns: { on: true, perDay: n }, weekNum: wk })); if (x.pageTurns && x.pageTurns.shared) shared++; if (/ \+ /.test(pagesOf(x.student).map((p) => p.name).join("|"))) shared++; }));
    ok(kid + "'s own notebook: no page ever shares a sheet", shared === 0, shared);
  });
  ok("a stretching box, a picture or a page outside the library frame is never judged thin", /if \(!b\) return null;/.test(BLK) && /\.length !== 1\) return null;/.test(BLK) && /<img /.test(BLK));
}

console.log("(d) THIN + turns: plan and paper agree");
{
  let bad = [], sharedWeeks = 0, rides = 0;
  [2, 3, 4, 5, 6].forEach((n) => ["week1", "week2", "week3", "week4", "week5", "week6"].forEach((wk) => {
    const o = NB.generate("bea", ctxFor("bea", "3", { pageTurns: { on: true, perDay: n }, weekNum: wk })), P = o.pageTurns, names = pagesOf(o.student).map((p) => p.name);
    const base = NB.generate("bea", ctxFor("bea", "3", { pageTurns: { on: true, perDay: n }, weekNum: wk, masteryItems: items(ROWS3).map((it) => it) })).pageTurns;
    (P.shared || []).forEach((s) => {
      sharedWeeks++;
      if (!(P.days[s[0]] && P.days[s[0]] === P.days[s[1]])) bad.push([n, wk, "days", s]);
      if (P.waiting.indexOf(s[0]) >= 0 || P.waiting.indexOf(s[1]) >= 0) bad.push([n, wk, "waits", s]);
      if (names.filter((x) => x === s[0] + " + " + s[1]).length !== 1 || names.indexOf(s[0]) >= 0 || names.indexOf(s[1]) >= 0) bad.push([n, wk, "pages", s]);
    });
    if (names.filter((x) => / \+ /.test(x)).length !== (P.shared || []).length) bad.push([n, wk, "count"]);
    P.waiting.forEach((x) => { if (names.indexOf(x.replace(/&amp;/g, "&")) >= 0 || Object.prototype.hasOwnProperty.call(P.days, x)) bad.push([n, wk, "waiting page printed", x]); });
    Object.keys(P.days).forEach((x) => { const nm = x.replace(/&amp;/g, "&"); if (!names.some((y) => y === nm || y.split(" + ").indexOf(nm) >= 0)) bad.push([n, wk, "placed page missing", x]); });
    if (JSON.stringify(base) !== JSON.stringify(P)) bad.push([n, wk, "not the same twice"]);
    if (n <= 3 && (P.shared || []).length) rides++;
  }));
  ok("30 weeks (2 to 6 pages a day, six weeks each): every shared pair is one sheet on one day, nothing that waits prints, nothing placed is missing", bad.length === 0, bad.slice(0, 6));
  ok("sheets were shared in those weeks", sharedWeeks >= 10, sharedWeeks);
}

console.log("(e) GUIDE");
{
  const c = ctxFor("bea", "3", { pageTurns: { on: true, perDay: 2 }, nbPageTags: false }), o = NB.generate("bea", c), P = o.pageTurns;
  const all = NB.generate("bea", Object.assign({}, c, { pageTurns: null }));
  const plain = (n) => n.replace(/&amp;/g, "&");
  const rowOf = (h, n) => h.toLowerCase().indexOf("<span>" + plain(n).toLowerCase() + " — ") >= 0 || h.toLowerCase().indexOf("<span>" + n.toLowerCase() + " — ") >= 0;
  const pageOf = (h, n) => labels(h).some((l) => l.toLowerCase() === "parent guide — " + plain(n).toLowerCase());
  ok("at 2 pages a day some pages wait", P.waiting.length >= 3, P.waiting);
  const had = P.waiting.filter((n) => rowOf(all.parent, n)), hadPg = P.waiting.filter((n) => pageOf(all.parent, n));
  ok("the full guide has lines and answer pages for pages that wait this week (the walk's row 16)", had.length >= 2 && hadPg.length >= 1, [had, hadPg]);
  ok("no waiting page has a line on the guide's first page", P.waiting.every((n) => !rowOf(o.parent, n)), P.waiting.filter((n) => rowOf(o.parent, n)));
  ok("no waiting page has its answers page", P.waiting.every((n) => !pageOf(o.parent, n)), labels(o.parent));
  const printing = Object.keys(P.days).filter((n) => rowOf(all.parent, n));
  ok("every page that prints this week keeps its line and its answers page", printing.length >= 2 && printing.every((n) => rowOf(o.parent, n)) && Object.keys(P.days).filter((n) => pageOf(all.parent, n)).every((n) => pageOf(o.parent, n)), printing);
  ok("nothing else in the guide changes: it is the full guide with those lines and pages taken out", o.parent.length < all.parent.length && o.parent.split(/(?=<div )/).every((l) => all.parent.indexOf(l.replace(/\s*<\/body>[\s\S]*$/, "").trim()) >= 0));
  const gone = all.parent.split(/(?=<div class="page-label">)/).filter((pg) => o.parent.indexOf(pg) < 0).map((pg) => labels(pg)[0]);
  ok("the only whole pages taken out are waiting pages' answers (and the first page, which lost lines)", gone.length === hadPg.length + 1 && gone[0] === labels(all.parent)[0] && gone.slice(1).every((l) => P.waiting.some((n) => l.toLowerCase() === "parent guide — " + plain(n).toLowerCase())), gone);
  ok("the lines that are not a page (the daily pages, Today's math answers, the ladders) stay", /Daily pages: 5/.test(o.parent) && /End of week — looking back/.test(o.parent) && labels(o.parent)[0] === labels(all.parent)[0]);
  // a notebook with plain turns (1st–2nd): with room for every page nothing waits
  const c1 = ctxFor("ann", "1", { pageTurns: { on: true, perDay: 12 }, nbPageTags: false }), room = NB.generate("ann", c1);
  ok("when nothing waits the guide is the full guide, byte for byte", room.pageTurns.waiting.length === 0 && room.parent === NB.generate("ann", Object.assign({}, c1, { pageTurns: null })).parent, room.pageTurns.waiting);
  ok("a second page of the list that is left with no line goes too", /This week, continued/.test(BLK));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

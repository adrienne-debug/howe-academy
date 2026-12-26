// 📎 MYPAGES — a family's own page sets, read by every notebook (Adrienne 2026-12-24: "I would like the option for other parents
// to add PDF things like how I have them … a learning page I want the kids to do daily like Lincoln and Ellis"; "this also needs
// to be an option for like Julian and for all kids"). Step 1: the builder's side. Run: node test_my_pages.js
//  (a) the marks: one MYPAGES block right after PAGETURNS, two marked lines in generate(); no DOM, no Firebase, no window
//  (b) off (no ctx.myPages, an empty list, a set switched off, a kind step 1 does not print, a bad id): every notebook byte for
//      byte the tree with the block taken back out
//  (c) on: one page of the set for each school day, right behind that day's Daily page, in order; the place to save; the key
//      pages in the parent book only; tagged for the tablet
//  (d) the place is kept: next week goes on, the same week is the same, a short week moves on by its own days, a week before
//      the set started prints nothing, the end of the set says so
//  (e) every notebook kind prints it (the built-in ones, Pre-K, the starter with no daily page, all four library bands)
//  (f) two sets side by side; with pages a day on; Daily Grams beside it is untouched
//  (g) a family's words and pictures are made safe
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // MYPAGES_START", E = "  // MYPAGES_END\n";
const B0 = SRC.indexOf(S), B1 = SRC.indexOf(E);
ok("one MYPAGES block, right after PAGETURNS", B0 === SRC.indexOf("  // PAGETURNS_END\n") + "  // PAGETURNS_END\n".length && B1 > B0 && SRC.indexOf("MYPAGES_START", B0 + 20) < 0);
const BLK = SRC.slice(B0, B1 + E.length);
const REST = SRC.slice(0, B0) + SRC.slice(B1 + E.length);
const hooks = REST.split("\n").filter((l) => /MYPAGES/.test(l));
ok("two marked lines outside it, both in generate() and both guarded", hooks.length === 2 && /if \(typeof mypPre === "function"\) ctx = mypPre\(kid, ctx\);/.test(hooks[0]) && /if \(typeof mypAppend === "function"\) out = mypAppend\(kid, ctx, out\);/.test(hooks[1]), hooks);
ok("the block dates the ask and quotes it", /2026-12-24/.test(BLK) && /add PDF things like how I have them/.test(BLK) && /for all kids/.test(BLK));
ok("no DOM, no Firebase, no window, no storage in the block", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("nothing else in the file names the block's parts", !/\bmyp(Pre|Append|Sets|DayPages|Insert|StudentPage|KeyPage|Tag0|Url|Esc|List)\b|MYP_THEME|_myp\b/.test(REST.split("\n").filter((l) => !/MYPAGES/.test(l)).join("\n")));
const BASE = REST.split("\n").filter((l) => !/MYPAGES/.test(l)).join("\n");
ok("the fixture takes exactly the block and the two lines back out", require("./test_fixtures/my_pages_out.js").nb(SRC) === BASE && require("./test_fixtures/my_pages_out.js").nb(BASE) === BASE);

const TYPES = { ann: "lib12", bea: "lib34", cal: "lib56", dee: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const DATES = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
const DAYS = Object.keys(DATES);
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasks = (kid, days) => [].concat.apply([], days.map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const ctxFor = (kid, grade, extra, wk, days) => { days = days || DAYS; const dates = {}; days.forEach((d) => { dates[d] = DATES[d]; });
  return Object.assign({ nbKidName: kid, kidName: "Sam", grade: grade, nbGrade: grade, weekNum: "week" + (wk || 18), weekDates: "Jan 11–15, 2027", weekData: { dates: dates, tasks: tasks(kid, days) }, extraPages: {} }, extra || {}); };
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<X>>" + JSON.stringify(Object.keys(o).sort()) : "null");
const pagesOf = (h) => { const out = [], re = /<div class="page"( data-nb-day="([^"]*)" data-nb-name="([^"]*)")?/g; let m; while ((m = re.exec(h))) out.push({ day: m[2] || "", name: (m[3] || "").replace(/&amp;/g, "&") }); return out; };
const img = (k, n) => "data:image/png;base64,SET" + k + "x" + n + "END";
// a 12-page set with a key: key page 101 covers pages 1–4, 102 covers 5–8, 103 covers 9–12
const setOf = (id, title, cursor, extra) => { const day = {}, ans = {}, dayAns = {}, ansMeta = {};
  for (let n = 1; n <= 12; n++) { day[n] = img(id, n); dayAns[n] = [101 + Math.floor((n - 1) / 4)]; }
  [101, 102, 103].forEach((p, i) => { ans[p] = img(id + "KEY", p); ansMeta[p] = { first: i * 4 + 1, last: i * 4 + 4 }; });
  return Object.assign({ id: id, title: title, kind: "daily", on: true, total: 12, cursor: cursor || null, dayAns: dayAns, ansMeta: ansMeta, pages: { day: day, ans: ans } }, extra || {}); };
const nums = (h, id) => { const out = [], re = new RegExp("base64,SET" + id + "x(\\d+)END", "g"); let m; while ((m = re.exec(h))) out.push(+m[1]); return out; };

console.log("(b) off: every notebook exactly as before");
const KIDS = Object.keys(NB.GENERATORS).map((k) => [k, ""]).concat([["zed", ""], ["ann", "1"], ["bea", "4"], ["cal", "5"], ["dee", "7"]]);
const OFFS = [undefined, null, [], {}, [setOf("a1", "Math review", null, { on: false })], [setOf("a1", "Boxes", null, { kind: "boxes" })], [setOf("bad id!", "X")], [null, 7, "x"]];
for (const [kid, grade] of KIDS) for (const tab of [false, true]) for (const off of OFFS) {
  const mk = () => { const c = ctxFor(kid, grade, { nbPageTags: tab }); if (off !== undefined) c.myPages = off; return c; };
  let a, b; try { a = both(NB.generate(kid, mk())); } catch (e) { a = "THROW " + e.message; } try { b = both(OLD.generate(kid, mk())); } catch (e) { b = "THROW " + e.message; }
  if (a !== b || /^THROW/.test(a)) ok(kid + (tab ? " (tablet)" : " (paper)") + " myPages " + JSON.stringify(off).slice(0, 60) + ": byte for byte", false, [a.length, b.length, a.slice(0, 120)]);
}
ok("every notebook, paper and tablet, eight ways of off: byte for byte the tree without the block", fail === 0);

console.log("(c) on: a page a day, right behind the Daily page");
{
  const c = ctxFor("ann", "1", { nbPageTags: true, myPages: [setOf("mr", "Math review")] });
  const base = NB.generate("ann", ctxFor("ann", "1", { nbPageTags: true })), o = NB.generate("ann", c);
  const bp = pagesOf(base.student), op = pagesOf(o.student);
  ok("five more pages, and no other page added, lost or moved", op.length === bp.length + 5 && JSON.stringify(op.filter((p) => p.name !== "📎 Math review")) === JSON.stringify(bp), [bp.length, op.length]);
  const idx = op.map((p, i) => (p.name === "📎 Math review" ? i : -1)).filter((i) => i >= 0);
  ok("each one sits right behind its own day's Daily page", idx.length === 5 && idx.every((i, k) => op[i - 1].name === "Daily page" && op[i - 1].day === DAYS[k] && op[i].day === DAYS[k]), idx.map((i) => [op[i - 1], op[i]]));
  ok("pages 1 to 5 of the set, in order", JSON.stringify(nums(o.student, "mr")) === "[1,2,3,4,5]", nums(o.student, "mr"));
  ok("the page says the set, its page and the day", /📎 Math review ·[^<]*<span[^>]*>page 3<\/span>/.test(o.student.replace(/<img[^>]*alt="📎"[^>]*>/g, "📎")) || /Math review — page 3 · Wednesday/.test(o.student));
  ok("the label carries the weekday (the tablet opens the day's page by it)", /<div class="page-label">Math review — page 1 · Monday<\/div>/.test(o.student));
  ok("the place to save: this week started on page 1 and used five", JSON.stringify(o.myPages) === JSON.stringify({ cursors: { mr: { week: 18, day: 1, adv: 5, from: 18 } } }), o.myPages);
  ok("the child's copy holds no key page", o.student.indexOf("SETmrKEY") < 0 && o.student.indexOf("Answer key") === base.student.indexOf("Answer key"));
  ok("the parent book holds the key pages for these days, once each (101 and 102)", JSON.stringify(nums(o.parent, "mrKEY")) === "[101,102]" && /Math review — Answer key · pages 1–4/.test(o.parent) && /Parent only/.test(o.parent), nums(o.parent, "mrKEY"));
  { const b = base.parent.lastIndexOf("</body>"); ok("the rest of the parent book is as it was (the key pages go in last)", b > 0 && o.parent.indexOf(base.parent.slice(0, b)) === 0 && o.parent.slice(-(base.parent.length - b)) === base.parent.slice(b) && o.parent.length > base.parent.length); }
  const paper = NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("mr", "Math review")] }));
  ok("paper: the same five pages and no tablet marks", JSON.stringify(nums(paper.student, "mr")) === "[1,2,3,4,5]" && paper.student.indexOf("data-nb-day") < 0);
  const nokey = NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("mr", "Math review", null, { dayAns: null, ansMeta: null })] }));
  ok("a set with no key adds nothing to the parent book", nokey.parent === NB.generate("ann", ctxFor("ann", "1")).parent && JSON.stringify(nums(nokey.student, "mr")) === "[1,2,3,4,5]");
}

console.log("(d) the place is kept");
{
  const run = (wk, cursor, days) => NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("mr", "Math review", cursor)] }, wk, days));
  const w18 = run(18, null), cur = w18.myPages.cursors.mr;
  const w19 = run(19, cur);
  ok("next week goes on from page 6", JSON.stringify(nums(w19.student, "mr")) === "[6,7,8,9,10]" && JSON.stringify(w19.myPages.cursors.mr) === JSON.stringify({ week: 19, day: 6, adv: 5, from: 18 }), [nums(w19.student, "mr"), w19.myPages]);
  ok("the same week built again is the same notebook and the same place", run(18, cur).student === w18.student && JSON.stringify(run(18, cur).myPages) === JSON.stringify(w18.myPages));
  ok("looking back at last week after this week printed shows last week's pages", JSON.stringify(nums(run(18, w19.myPages.cursors.mr).student, "mr")) === "[1,2,3,4,5]");
  const short = run(19, cur, ["monday", "tuesday", "thursday"]);
  ok("a three-day week uses three pages and says so", JSON.stringify(nums(short.student, "mr")) === "[6,7,8]" && short.myPages.cursors.mr.adv === 3);
  ok("the week after a three-day week starts at the next page, none skipped", JSON.stringify(nums(run(20, short.myPages.cursors.mr).student, "mr")) === "[9,10,11,12]");
  const before = run(17, cur), plainOut = NB.generate("ann", ctxFor("ann", "1", {}, 17));
  ok("a week before the set started prints nothing and stores nothing", before.student === plainOut.student && before.parent === plainOut.parent && before.myPages === undefined);
  const end = run(20, { week: 19, day: 6, adv: 5, from: 18 });
  ok("the end of the set: its last two pages print, and the grown-up is told", JSON.stringify(nums(end.student, "mr")) === "[11,12]" && end.myPages.cursors.mr.adv === 2 && (end.warnings || []).some((w) => /Math review: page 12 is the last page — 3 days this week print no page of it\./.test(w)), end.warnings);
  const past = run(21, end.myPages.cursors.mr);
  ok("past the end nothing prints and no place is stored", nums(past.student, "mr").length === 0 && past.myPages === undefined);
  const twice = run(18, null), again = run(18, null);
  ok("two builds of one week never share a place (a quiet build cannot move the real one)", twice.student === again.student);
}

console.log("(e) every notebook kind");
for (const [kid, grade] of KIDS) for (const tab of [false, true]) {
  let o, err = ""; try { o = NB.generate(kid, ctxFor(kid, grade, { nbPageTags: tab, myPages: [setOf("mr", "Math review")] })); } catch (e) { err = e.message; }
  const n = o ? nums(o.student, "mr") : [];
  ok(kid + (tab ? " (tablet)" : " (paper)") + ": pages 1 to 5, the place, the key for the grown-up only", !err && JSON.stringify(n) === "[1,2,3,4,5]" && o.myPages && o.myPages.cursors.mr.adv === 5 && o.student.indexOf("SETmrKEY") < 0 && JSON.stringify(nums(o.parent || "", "mrKEY")) === "[101,102]", [err, n, o && o.myPages]);
  if (o && tab) { const pg = pagesOf(o.student).filter((p) => p.name === "📎 Math review"); ok(kid + " (tablet): each page is tagged with its own day", JSON.stringify(pg.map((p) => p.day)) === JSON.stringify(DAYS), pg); }
}
{
  const o = NB.generate("zed", ctxFor("zed", "", { nbPageTags: true, myPages: [setOf("mr", "Math review")] })), base = NB.generate("zed", ctxFor("zed", "", { nbPageTags: true }));
  const op = pagesOf(o.student), bp = pagesOf(base.student);
  ok("the starter (no daily page): its own pages first, then the five", JSON.stringify(op.slice(0, bp.length)) === JSON.stringify(bp) && op.slice(bp.length).every((p) => p.name === "📎 Math review") && op.length === bp.length + 5);
}

console.log("(f) two sets, pages a day, Daily Grams beside it");
{
  const two = NB.generate("bea", ctxFor("bea", "4", { nbPageTags: true, myPages: [setOf("mr", "Math review"), setOf("hw", "Handwriting", { week: 17, day: 3, adv: 5, from: 17 })] }));
  const op = pagesOf(two.student), mon = op.findIndex((p) => p.name === "Daily page" && p.day === "monday");
  ok("both print each day, in the order given", op[mon + 1].name === "📎 Math review" && op[mon + 2].name === "📎 Handwriting" && JSON.stringify(nums(two.student, "mr")) === "[1,2,3,4,5]" && JSON.stringify(nums(two.student, "hw")) === "[8,9,10,11,12]", op.slice(mon, mon + 3));
  ok("each keeps its own place", two.myPages.cursors.mr.day === 1 && two.myPages.cursors.hw.day === 8 && two.myPages.cursors.hw.from === 17);
  const asObj = NB.generate("bea", ctxFor("bea", "4", { nbPageTags: true, myPages: { a: setOf("mr", "Math review") } }));
  ok("a list saved as a keyed object reads the same", JSON.stringify(nums(asObj.student, "mr")) === "[1,2,3,4,5]");
  const pt = NB.generate("bea", ctxFor("bea", "4", { myPages: [setOf("mr", "Math review")], pageTurns: { on: true, perDay: 4 } }));
  ok("with pages a day on: still pages 1 to 5, one place, no tablet marks on paper", JSON.stringify(nums(pt.student, "mr")) === "[1,2,3,4,5]" && pt.myPages.cursors.mr.adv === 5 && pt.student.indexOf("data-nb-day") < 0 && !!pt.pageTurns, [nums(pt.student, "mr"), pt.myPages]);
  const dg = { book: "dg4", title: "Daily Grams", total: 180, cursor: null, ansMeta: { 200: { first: 1, last: 5 } }, dayAns: { 1: [200], 2: [200], 3: [200], 4: [200], 5: [200] }, pages: { day: { 1: img("DG", 1), 2: img("DG", 2), 3: img("DG", 3), 4: img("DG", 4), 5: img("DG", 5) }, ans: { 200: img("DGKEY", 200) } } };
  for (const kid of ["lincoln", "ellis"]) {
    const a = NB.generate(kid, ctxFor(kid, "", { dailyGrams: dg })), b = NB.generate(kid, ctxFor(kid, "", { dailyGrams: dg, myPages: [setOf("mr", "Math review")] }));
    ok(kid + ": Daily Grams prints the same pages and keeps the same place with a set beside it", JSON.stringify(nums(b.student, "DG")) === "[1,2,3,4,5]" && JSON.stringify(a.dailyGramsCursor) === JSON.stringify(b.dailyGramsCursor) && JSON.stringify(nums(b.parent, "DGKEY")) === JSON.stringify(nums(a.parent, "DGKEY")) && JSON.stringify(nums(b.student, "mr")) === "[1,2,3,4,5]", [nums(b.student, "DG"), b.dailyGramsCursor]);
  }
}

console.log("(g) a family's words and pictures are made safe");
{
  const evil = setOf("ev", '<script>alert(1)</script> "Quotes" & more');
  evil.pages.day[1] = 'javascript:alert(1)'; evil.pages.day[2] = 'data:image/png;base64,AA" onerror="x'; evil.pages.day[3] = "https://example.com/p3.jpg"; evil.pages.day[4] = "http://example.com/p4.jpg";
  const o = NB.generate("ann", ctxFor("ann", "1", { myPages: [evil] }));
  ok("the title is shown as words, never as markup", o.student.indexOf("<script>alert(1)") < 0 && o.student.indexOf("&lt;script&gt;alert(1)&lt;/script&gt; &quot;Quotes&quot; &amp; more") >= 0);
  ok("only a picture address made of data or https is used", o.student.indexOf("javascript:alert") < 0 && o.student.indexOf('onerror="x') < 0 && o.student.indexOf('src="https://example.com/p3.jpg"') >= 0 && o.student.indexOf("http://example.com/p4.jpg") < 0);
  ok("a page with no usable picture prints a plain note and the grown-up is told which", /did not load — do this page from the book or the file/.test(o.student) && (o.warnings || []).some((w) => /no picture loaded for page 1, 2, 4 /.test(w)), o.warnings);
}

console.log("(h) step 4: a set with its own days");
{
  const dayOfPages = (h, id) => { const out = {}; h.split('<div class="page"').forEach((pg) => { const d = /^ data-nb-day="([^"]*)"/.exec(pg), n = new RegExp("base64,SET" + id + "x(\\d+)END").exec(pg); if (d && n) out[d[1]] = +n[1]; }); return out; };
  const mw = setOf("mw", "Maps", null, { days: ["monday", "wednesday"] });
  for (const [kid, grade] of [["ann", "1"], ["lucy", ""], ["julian", ""], ["zed", ""]]) {
    const o = NB.generate(kid, ctxFor(kid, grade, { myPages: [mw], nbPageTags: true }));
    ok(kid + ": Monday and Wednesday only, pages 1 and 2, no page skipped; the place moves on by two", JSON.stringify(dayOfPages(o.student, "mw")) === JSON.stringify({ monday: 1, wednesday: 2 }) && JSON.stringify(o.myPages.cursors.mw) === JSON.stringify({ week: 18, day: 1, adv: 2, from: 18 }), [dayOfPages(o.student, "mw"), o.myPages]);
  }
  const wk2 = NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("mw", "Maps", { week: 18, day: 1, adv: 2, from: 18 }, { days: ["monday", "wednesday"] })] }, 19));
  ok("next week goes on at page 3", JSON.stringify(nums(wk2.student, "mw")) === "[3,4]");
  const once = NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("fr", "Friday fun", null, { days: ["friday"] }), setOf("mr", "Math review")] }));
  ok("a once a week set beside an every day set: one page and five", JSON.stringify(nums(once.student, "fr")) === "[1]" && JSON.stringify(nums(once.student, "mr")) === "[1,2,3,4,5]" && once.myPages.cursors.fr.adv === 1 && once.myPages.cursors.mr.adv === 5);
  ok("the key follows the days printed", /this week: page 1–2/.test(NB.generate("ann", ctxFor("ann", "1", { myPages: [mw] })).parent));
  const short = NB.generate("ann", ctxFor("ann", "1", { myPages: [mw] }, 18, ["tuesday", "wednesday", "thursday"]));
  ok("a week without one of its days prints on the day it has", JSON.stringify(nums(short.student, "mw")) === "[1]" && short.myPages.cursors.mw.adv === 1);
  const none = NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("fr", "Friday fun", null, { days: ["friday"] })] }, 18, ["monday", "tuesday"]));
  ok("a week with none of its days prints nothing of it and stores no place", nums(none.student, "fr").length === 0 && !none.myPages);
  const base = both(NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("mr", "Math review")] })));
  for (const d of [null, undefined, [], {}, ["someday"], "monday", ["monday", "tuesday", "wednesday", "thursday", "friday"]]) {
    ok("days " + JSON.stringify(d) + ": every school day, as before", both(NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("mr", "Math review", null, { days: d })] }))) === base);
  }
}

console.log("(i) step 5: a fun set rides with the brain break");
{
  const order = (h) => h.split('<div class="page"').slice(1).map((pg) => { const m = /^ data-nb-day="([^"]*)" data-nb-name="([^"]*)"/.exec(pg); return m ? m[1] + ":" + m[2] : "-"; });
  const fun = (extra) => setOf("fn", "Coloring", null, Object.assign({ kind: "fun", dayAns: null, ansMeta: null }, extra || {}));
  for (const [kid, grade] of [["lucy", ""], ["ellis", ""], ["lincoln", ""], ["ann", "1"], ["bea", "4"], ["cal", "5"], ["dee", "7"]]) {
    const base = NB.generate(kid, ctxFor(kid, grade, { nbPageTags: true })), o = NB.generate(kid, ctxFor(kid, grade, { nbPageTags: true, myPages: [fun()] }));
    const ord = order(o.student), at = ord.map((x, i) => (/📎 Coloring$/.test(x) ? i : -1)).filter((i) => i >= 0), bbDays = Array.from(new Set(order(base.student).filter((x) => /:Brain break$/.test(x)).map((x) => x.split(":")[0])));
    ok(kid + ": one fun page right behind the brain break of each day that has one, in order, and the built-in page stays", at.length === bbDays.length && at.length > 0 && at.every((i) => ord[i - 1] === ord[i].split(":")[0] + ":Brain break") &&
      JSON.stringify(nums(o.student, "fn")) === JSON.stringify(at.map((_, i) => i + 1)) && order(o.student).filter((x) => /:Brain break$/.test(x)).length === order(base.student).filter((x) => /:Brain break$/.test(x)).length && o.myPages.cursors.fn.adv === at.length, [ord.filter((x) => /Brain|Color/.test(x)), bbDays]);
    ok(kid + ": taking the fun pages back out leaves the notebook as it was", o.student.split('<div class="page"').filter((pg) => !/SETfnx\d+END/.test(pg)).length === base.student.split('<div class="page"').length && o.parent === base.parent);
  }
  for (const kid of ["julian", "zed"]) {
    const o = NB.generate(kid, ctxFor(kid, "", { nbPageTags: true, myPages: [fun()] })), ord = order(o.student);
    ok(kid + " (no brain break page): the week's fun pages go after the notebook's own pages", JSON.stringify(nums(o.student, "fn")) === "[1,2,3,4,5]" && ord.slice(-5).every((x) => /📎 Coloring$/.test(x)), ord.slice(-6));
  }
  const mix = NB.generate("ann", ctxFor("ann", "1", { nbPageTags: true, myPages: [fun({ days: ["tuesday"] }), setOf("mr", "Math review")] })), mo = order(mix.student);
  ok("a fun set on Tuesday beside a learning set: one behind Tuesday's brain break, five behind the Daily pages", JSON.stringify(nums(mix.student, "fn")) === "[1]" && mo[mo.indexOf("tuesday:📎 Coloring") - 1] === "tuesday:Brain break" && JSON.stringify(nums(mix.student, "mr")) === "[1,2,3,4,5]" && ["monday", "friday"].every((d) => mo[mo.indexOf(d + ":📎 Math review") - 1] === d + ":Daily page"));
  ok("a learning set never rides with the brain break", order(NB.generate("ann", ctxFor("ann", "1", { nbPageTags: true, myPages: [setOf("mr", "Math review")] })).student).every((x, i, all) => !/📎 Math review$/.test(x) || /:Daily page$/.test(all[i - 1])));
  const fri = NB.generate("ann", ctxFor("ann", "1", { nbPageTags: true, myPages: [fun({ days: ["friday"] })] })), fo = order(fri.student);
  ok("a fun set on a day with no brain break page: its page goes at the back", JSON.stringify(nums(fri.student, "fn")) === "[1]" && fo[fo.length - 1] === "friday:📎 Coloring");
  const wk2 = NB.generate("ann", ctxFor("ann", "1", { myPages: [fun({ cursor: { week: 18, day: 1, adv: 4, from: 18 } })] }, 19));
  ok("next week goes on from the page after", nums(wk2.student, "fn")[0] === 5);
  ok("a fun set with a key by mistake still shows no key to the child", nums(NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("fn", "Coloring", null, { kind: "fun" })] })).student, "fnKEY").length === 0);
}

console.log("(j) step 6: a page of boxes");
{
  const A = () => setOf("aa", "Math review"), B = () => setOf("bb", "Maps", null, { dayAns: null, ansMeta: null }), C = () => setOf("cc", "Coloring", null, { kind: "fun", dayAns: null, ansMeta: null });
  const box = (extra) => Object.assign({ id: "bx", title: "Morning mix", on: true, layout: "2", boxes: ["aa", "bb"] }, extra || {});
  const sheets = (h) => h.split('<div class="page"').slice(1).filter((p) => /data-myp-box="1"/.test(p));
  const inBox = (p, id) => (new RegExp("SET" + id + "x(\\d+)END").exec(p) || [])[1];
  for (const [kid, grade] of [["ann", "1"], ["lucy", ""], ["ellis", ""], ["julian", ""], ["zed", ""], ["bea", "4"]]) {
    const base = NB.generate(kid, ctxFor(kid, grade, { nbPageTags: true })), o = NB.generate(kid, ctxFor(kid, grade, { nbPageTags: true, myPages: [A(), B()], myBoxes: [box()] })), sh = sheets(o.student);
    ok(kid + ": five sheets, each with page n of both sets, and neither set prints a page of its own", sh.length === 5 && sh.every((p, i) => inBox(p, "aa") === String(i + 1) && inBox(p, "bb") === String(i + 1)) && o.student.split('<div class="page"').length === base.student.split('<div class="page"').length + 5 &&
      JSON.stringify(o.myPages.cursors) === JSON.stringify({ aa: { week: 18, day: 1, adv: 5, from: 18 }, bb: { week: 18, day: 1, adv: 5, from: 18 } }), [sh.length, o.myPages]);
  }
  const o2 = NB.generate("ann", ctxFor("ann", "1", { nbPageTags: true, myPages: [A(), B()], myBoxes: [box()] })), ord = o2.student.split('<div class="page"').slice(1).map((pg) => { const m = /^ data-nb-day="([^"]*)" data-nb-name="([^"]*)"/.exec(pg); return m ? m[1] + ":" + m[2] : "-"; });
  ok("the sheet sits right behind each day's Daily page, tagged with the page's name", ["monday", "wednesday", "friday"].every((d) => ord[ord.indexOf(d + ":📎 Morning mix") - 1] === d + ":Daily page"));
  ok("the answer key of a set in a box still prints in the parent book, never on the sheet", /Answer key · pages 1–4/.test(o2.parent) && nums(o2.student, "aaKEY").length === 0);
  const three = sheets(NB.generate("ann", ctxFor("ann", "1", { myPages: [A(), B(), C()], myBoxes: [box({ layout: "3", boxes: ["cc", "aa", "bb"] })] })).student);
  ok("one big, two small: three boxes, the first spans the sheet, a fun set can sit in a box", three.length === 5 && (three[0].match(/data-myp-box=/g) || []).length === 3 && /data-myp-box="1" style="grid-column:1 \/ 3;/.test(three[0]) && inBox(three[0], "cc") === "1" && !/data-myp-box="2" style="grid-column/.test(three[0]));
  const four = sheets(NB.generate("ann", ctxFor("ann", "1", { myPages: [A(), B()], myBoxes: [box({ layout: "4", boxes: ["aa", "", "bb"] })] })).student);
  ok("four boxes with empty ones: four boxes drawn, two filled", (four[0].match(/data-myp-box=/g) || []).length === 4 && (four[0].match(/<img /g) || []).length === 2);
  const mw = NB.generate("ann", ctxFor("ann", "1", { myPages: [A(), B()], myBoxes: [box({ days: ["monday", "wednesday"] })] }));
  ok("a page of boxes with its own days: two sheets, pages 1 and 2, the place moves on by two", sheets(mw.student).length === 2 && inBox(sheets(mw.student)[1], "aa") === "2" && mw.myPages.cursors.aa.adv === 2);
  const uneven = sheets(NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("aa", "Math review", { week: 18, day: 10, adv: 5, from: 1 }), B()], myBoxes: [box()] })).student);
  ok("each set keeps its own place; a set that runs out leaves its box empty and the sheet still prints", uneven.length === 5 && inBox(uneven[0], "aa") === "10" && inBox(uneven[0], "bb") === "1" && inBox(uneven[2], "aa") === "12" && inBox(uneven[3], "aa") === undefined && inBox(uneven[3], "bb") === "4");
  const two = NB.generate("ann", ctxFor("ann", "1", { myPages: [A(), B(), C()], myBoxes: [box(), box({ id: "b2", title: "Second", boxes: ["aa", "cc"] })] }));
  ok("a set named by two pages of boxes prints in the first only", sheets(two.student).length === 10 && sheets(two.student).filter((p) => inBox(p, "aa")).length === 5 && JSON.stringify(nums(two.student, "aa")) === "[1,2,3,4,5]");
  const alone = both(NB.generate("ann", ctxFor("ann", "1", { myPages: [A(), B()] })));
  for (const off of [null, [], [box({ on: false })], [box({ id: "bad id!" })], [box({ boxes: ["zz", "yy"] })], [box({ boxes: null })], "x", [7, null]]) {
    ok("myBoxes " + JSON.stringify(off).slice(0, 40) + ": the sets print as pages of their own, as before", both(NB.generate("ann", ctxFor("ann", "1", { myPages: [A(), B()], myBoxes: off }))) === alone);
  }
  ok("pages of boxes with no sets at all change nothing", both(NB.generate("ann", ctxFor("ann", "1", { myBoxes: [box()] }))) === both(NB.generate("ann", ctxFor("ann", "1"))));
  const evil = sheets(NB.generate("ann", ctxFor("ann", "1", { myPages: [setOf("aa", "<b>x</b>"), B()], myBoxes: [box({ title: '<script>1</script>"' })] })).student)[0];
  ok("the page's name and the sets' names are shown as words", evil.indexOf("<script>1") < 0 && evil.indexOf("&lt;script&gt;1&lt;/script&gt;&quot;") >= 0 && evil.indexOf("<b>x</b>") < 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

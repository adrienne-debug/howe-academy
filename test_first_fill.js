// ✍️ FIRSTFILL — a first-week unit page is worth a child's time (Adrienne 2026-12-26: "5th to 6th what do we need to do to get it
// higher" and "lets get new families higher"; row 9 of the walk as a brand-new 5th–6th family: Upper grammar was two sentences,
// Lines and angles one cube, Art a blank drawing box). Made-up children only. Run: node test_first_fill.js
//  (a) the marks: one block, dated, with her words; no DOM, no Firebase; the fixture takes exactly that block out
//  (b) Upper grammar: the same written work from the cards, then Now you, the book hunt and Put it to work; the boxes drop
//      away as the cards fill the page; every kind of job has its own line; no answer is printed
//  (c) Lines and angles: one or two boxes get Find it and Draw it for the kinds on the page; three boxes are left alone
//  (d) Art: art words with no picture and nothing to hunt get a picture of the child's choosing; no meaning is printed
//  (e) left alone: the 1st–4th grade library notebooks and every built-in notebook, byte for byte
//  (f) pages a day: the filled pages keep their names and days, and are full sheets of their own
//  (g) in a browser (skipped without Playwright or with NO_CHROME=1): nothing runs off the sheet
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const SRC = require("./test_fixtures/la_upper78_out.js").nb(require("./test_fixtures/geom78_out.js").nb(require("./test_fixtures/first_fill_low_out.js").nb(require("./test_fixtures/math_fill_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")) /* ✍️ MATHFILL (2026-12-28) uses this block's helpers by name from its own block: taken out first */))),   // NB_GEOM78 (2026-12-28, test_geom78.js) adds its own rows to FF_LNA from its own block: taken out first ·   // ✍️ FIRSTFILL part 2 (2026-12-27, test_first_fill_low.js) fills the 1st–4th grade pages from the end of the same block: taken out first, so this file tests part 1 as it was built
   HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLD = require("./test_fixtures/first_fill_out.js").nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const A0 = SRC.indexOf("  // FIRSTFILL_START"), A1 = SRC.indexOf("  // FIRSTFILL_END\n"), BLK = SRC.slice(A0, A1);
ok("one marked block, right after the 5th–6th shapes block", A0 > 0 && A1 > A0 && SRC.indexOf("  // FIRSTFILL_START", A0 + 5) < 0 && SRC.slice(0, A0).endsWith("  // NB_GEOVOL_END\n"));
ok("dated, with her words and the walk's row", /Adrienne 2026-12-26/.test(BLK) && /5th to 6th what do we need to do to get it higher/.test(BLK) && /lets get new families higher/.test(BLK) && /Upper grammar 2 sentences, Lines and angles one cube, Art = blank draw box/.test(BLK) && /2026-12-18/.test(BLK));
ok("no DOM, no Firebase, no window, no storage", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("the fixture takes out exactly the block, and nothing outside it names its pieces", OLD.length === SRC.length - BLK.length - "  // FIRSTFILL_END\n".length && !/\bff(On|Lines|Ask|Head|Box|LauLeft|LauFill|LnaFill|ArtOn|ArtLook|Band|Gen0)\b|FF_(BANDS|LAU_OWN|LAU_HIDE|LNA|ART_DRAW|INK)/.test(OLD));
ok("the forbidden emoji is not in the block", BLK.indexOf("\u{1F500}") < 0);

const TYPES = { nora: "lib56", eli: "lib56", sev: "lib78", bea: "lib34", ann: "lib12" };
const load = (src) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", src))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), NB0 = load(OLD);
const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const DAYS = Object.keys(DATES);
const tasks = (kid) => [].concat.apply([], DAYS.map((d) => ["📓 Morning Notebook", "🃏 Daily Drill"].map((t, i) => ({ who: kid, day: d, title: t, time: (9 + i) + ":00 AM" }))));
const items = (rows, st) => rows.map((r, i) => ({ id: "c" + i, subject: r[0], prompt: r[1], answer: r[2] || "", definition: r[2] || "", status: r[3] || st || "introduction" }));
const ctxFor = (kid, grade, rows, extra) => Object.assign({ nbKidName: kid, kidName: "Nora", grade: grade, nbGrade: grade, weekNum: "week1", weekDates: "Jan 4–8, 2027",
  weekData: { dates: Object.assign({}, DATES), tasks: tasks(kid) }, extraPages: {}, masteryItems: items(rows), nbPageTags: true }, extra || {});
const pagesOf = (h) => { const out = [], re = /<div class="page"( data-nb-day="([^"]*)" data-nb-name="([^"]*)")?/g; let m; while ((m = re.exec(h))) out.push({ at: m.index, day: m[2] || "", name: (m[3] || "").replace(/&amp;/g, "&") }); out.forEach((p, i) => { p.html = h.slice(p.at, i + 1 < out.length ? out[i + 1].at : h.length); }); return out; };
const page = (o, name) => (pagesOf(o.student).filter((p) => p.name === name)[0] || { html: "" }).html;
const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const count = (h, s) => h.split(s).length - 1;

// a brand-new 5th and 6th grader's first cards in the three units (real cards: each is checked against index.html below)
const UG = [["Upper Grammar Practice", "Which word fits: By noon we ___ already eaten lunch\u2024 (had, have)", "had"], ["Upper Grammar Practice", "Which word fits: She ___ lived here since she was two\u2024 (has, had)", "has"]];
const SH5 = [["Shape Families", "Is every square a rectangle?", "Yes: 4 right angles"], ["Shape Families", "Is every rectangle a square?", "No: the sides need not be equal"]];
const SH6 = [["Shapes", "Face", ""], ["Shapes", "Edge", ""], ["Shape Families", "How many faces does a cube have?", "6"], ["Shape Families", "How many edges does a cube have?", "12"]];
const ART = [["Art Words", "Medium", "What a work of art is made with, such as oil paint, ink, clay or stone."], ["Art Words", "Composition", "The way an artist sets out the parts of a picture."]];
ok("the made-up child's cards are real cards of the starter units", ["By noon we ___ already eaten lunch", "She ___ lived here since she was two", "Is every square a rectangle?", "Is every rectangle a square?", "How many faces does a cube have?", "How many edges does a cube have?"].every((t) => HTML.indexOf(t) > 0) && /"Medium", "What a work of art is made with/.test(SRC));

console.log("(b) Upper grammar");
{
  const c = ctxFor("nora", "5", UG), o = NB.generate("nora", c), o0 = NB0.generate("nora", c), p = page(o, "Upper grammar"), p0 = page(o0, "Upper grammar");
  ok("before: two sentences and nothing else", count(p0, 'class="lau-job"') === 2 && p0.indexOf("ff-") < 0 && p0.length > 0);
  ok("the written work from the cards is the same box, first on the page", count(p, 'class="lau-job"') === 2 && p.indexOf(p0.slice(p0.indexOf('  <div class="lau-box"'), p0.lastIndexOf('</div>\n</div>\n<div style="flex-shrink:0;border-top:'))) > 0 && p.indexOf('class="lau-box"') < p.indexOf("ff-own"));
  ok("Now you: a sentence of the child's own for this kind of job, on two lines", count(p, 'class="ff-box ff-own"') === 1 && /data-k="fits"[^>]*>Write a sentence of your own that uses one of the words in the ovals\./.test(p));
  ok("the book hunt", /class="ff-ask ff-hunt"[^>]*>📖 Open a book you are reading\. Find one sentence like the ones on this page\. Copy it here\./.test(p));
  ok("Put it to work: the child's own sentences, lines to the foot of the sheet, a check list", count(p, 'class="ff-box ff-write"') === 1 && /write 4 or 5 sentences about something you did this week/.test(p) && count(p.slice(p.indexOf("ff-write")), 'class="ff-line"') === 14 && /class="ff-check"/.test(p));
  ok("with too little room left the browser leaves Put it to work out (one rule, on the page itself)", /<style>@container ffw \(max-height:\d+px\)\{\.ff-write\{display:none!important\}\}<\/style>/.test(p) && /container-type:size;container-name:ffw;/.test(p));
  const added = text(p.slice(p.indexOf("ff-own")));
  ok("nothing added is an answer: no card back, no word from the ovals", !/\b(had|has|have)\b/.test(added) && UG.every((r) => added.indexOf(" " + r[2] + " ") < 0), added.slice(0, 300));
  ok("the parent guide says the new boxes are the child's own writing", /Upper grammar — written work from the drill cards[^<]*Answers: 1 had · 2 has\.[^<]*The ✍️ Now you and 📝 Put it to work boxes are your child’s own writing with what these cards teach: any correct sentence counts\./.test(o.parent));
  ok("same name, same tag, one page", pagesOf(o.student).filter((x) => x.name === "Upper grammar").length === 1 && pagesOf(o.student).length === pagesOf(o0.student).length);
  ok("the same week builds the same page twice", page(NB.generate("nora", c), "Upper grammar") === p);
  // every kind of job has its own line, and it names nothing the kind does not practice
  const kinds = []; SRC.slice(SRC.indexOf("var LAU_KINDS = ["), SRC.indexOf("function lauEsc")).replace(/\{ k: "([a-z]+)"/g, (m, k) => { kinds.push(k); return m; });
  const own = {}; BLK.slice(BLK.indexOf("var FF_LAU_OWN = {"), BLK.indexOf("function ffLauLeft")).replace(/\n    ([a-z]+): "([^"]+)"/g, (m, k, t) => { own[k] = t; return m; });
  ok("every kind of Upper grammar job has a Now you line (" + kinds.length + ")", kinds.length >= 38 && kinds.every((k) => typeof own[k] === "string" && own[k].length > 30) && Object.keys(own).every((k) => kinds.indexOf(k) >= 0), kinds.filter((k) => !own[k]));
  ok("every line asks for the child's own writing", Object.keys(own).every((k) => /^Write /.test(own[k]) && /your own|you like/.test(own[k])), Object.keys(own).filter((k) => !/your own|you like/.test(own[k])));
  // as the drill's cards fill the page, the added boxes drop away
  const many = []; for (let i = 0; i < 16; i++) many.push(["Upper Grammar Practice", "Make it active: The cake number " + (i + 1) + " was eaten by the twins\u2024", "The twins ate the cake."]);
  const full = page(NB.generate("nora", ctxFor("nora", "5", many)), "Upper grammar");
  ok("a page full of written work gets no Now you box", count(full, 'class="lau-job"') >= 6 && full.indexOf("ff-own") < 0 && full.indexOf("ff-slot") > 0, count(full, 'class="lau-job"'));
  const some = []; for (let i = 0; i < 6; i++) some.push(["Upper Grammar Practice", "Find the gerund: Swimming number " + (i + 1) + " is good exercise\u2024", "Swimming"]);
  const mid = page(NB.generate("nora", ctxFor("nora", "5", some)), "Upper grammar");
  ok("a half-full page keeps one Now you line and drops the book hunt", count(mid, 'class="ff-ask"') === 1 && /class="ff-ask" data-k="gerund"/.test(mid) && mid.indexOf("ff-hunt") < 0, count(mid, 'class="ff-ask'));
  const two = page(NB.generate("nora", ctxFor("nora", "5", UG.concat([["Upper Grammar Practice", "Find the gerund: Swimming is good exercise\u2024", "Swimming"]]))), "Upper grammar");
  ok("two kinds of job on a nearly empty page: a line for each", /class="ff-ask" data-k="fits"/.test(two) && /class="ff-ask" data-k="gerund"/.test(two));
  ok("a 7th–8th grade library notebook gets the same", page(NB.generate("sev", ctxFor("sev", "7", UG)), "Upper grammar").indexOf("ff-own") > 0);
}

console.log("(c) Lines and angles");
{
  const c6 = ctxFor("eli", "6", SH6), o = NB.generate("eli", c6), o0 = NB0.generate("eli", c6), p = page(o, "Lines and angles"), p0 = page(o0, "Lines and angles");
  ok("before: one box (a cube to count)", count(p0, 'class="ou-box"') === 1 && p0.indexOf("ff-") < 0);
  ok("the box from the cards is the same, first on the page", count(p, 'class="ou-box"') === 1 && p.indexOf(p0.slice(p0.indexOf('  <div class="ou-box"'), p0.indexOf("</div>\n</div>\n", p0.indexOf('class="ou-box"')))) > 0 && p.indexOf('class="ou-box"') < p.indexOf("ff-find"));
  ok("Find it: real things shaped like the solids on the page", count(p, 'class="ff-box ff-find"') === 1 && /data-k="sol"[^>]*>Find 3 things in the house shaped like the solids on this page\. Write them\./.test(p));
  ok("Draw it: one drawing box that fills the sheet up to a set height", count(p, 'class="ff-box ff-draw"') === 1 && count(p, 'class="ff-cell"') === 1 && /min-height:170px;max-height:330px;/.test(p) && /Draw one of the things you found\./.test(p));
  ok("the parent guide keeps the answers and says the new boxes have no one right answer", /Lines and angles — [^<]*Answers, box by box: \(1\) cube: 6, 12\.[^<]*The 🔎 Find it and ✏️ Draw it boxes have no one right answer/.test(o.parent), (o.parent.match(/Lines and angles — [^<]*/) || [""])[0].slice(0, 400));
  const c5 = ctxFor("nora", "5", SH5), q = page(NB.generate("nora", c5), "Lines and angles"), q0 = page(NB0.generate("nora", c5), "Lines and angles");
  ok("a 5th grader's two boxes (always / sometimes / never, draw it) stay, with one hunt and one drawing after them", count(q0, 'class="ou-box"') === 2 && count(q, 'class="ou-box"') === 2 && count(q, 'data-k="srt"') === 2 && /Pick one sentence in the box above\. Find a real thing that shows your answer\./.test(q));
  ok("no answer in what was added", !/Yes: 4 right angles|need not be equal|\b(6|12)\b/.test(text(p.slice(p.indexOf("ff-find")))) && !/right angles|need not/.test(text(q.slice(q.indexOf("ff-find")))));
  // two kinds of box → a hunt and a drawing for each, side by side
  const mix = [["Shapes", "Face", ""], ["Shape Families", "How many faces does a cube have?", "6"], ["Shapes", "Line of symmetry", "", "mastered"]];
  const m = page(NB.generate("eli", ctxFor("eli", "6", mix)), "Lines and angles");
  ok("two kinds on the page: a hunt and a drawing for each", count(m, 'class="ou-box"') === 2 && count(m, 'class="ff-cell"') === 2 && /class="ff-cell" data-k="sol"/.test(m) && /class="ff-cell" data-k="sy"/.test(m) && /max-height:300px;/.test(m), [count(m, 'class="ou-box"'), count(m, 'class="ff-cell"')]);
  // three boxes: the page is as it was
  const three = [["Shapes", "Line", ""], ["Shapes", "Parallel lines", ""], ["Shapes", "Right angle", ""], ["Shapes", "Acute angle", ""], ["Shapes", "Line of symmetry", ""]];
  const c3 = ctxFor("eli", "6", three), t3 = NB.generate("eli", c3), t0 = NB0.generate("eli", c3);
  ok("a page with three boxes prints byte for byte as before, guide and all", count(page(t3, "Lines and angles"), 'class="ou-box"') === 3 && t3.student === t0.student && t3.parent === t0.parent);
  // every kind of box has a hunt and a drawing
  const base = JSON.parse((/var LNA_KINDS = (\[[^\]]+\]);/.exec(SRC) || [])[1]), more = JSON.parse((/var GVL_LNA = (\[[^\]]+\])/.exec(SRC) || [0, "[]"])[1]);
  const rows = {}; BLK.slice(BLK.indexOf("var FF_LNA = {"), BLK.indexOf("function ffLnaFill")).replace(/\n    ([a-z]+): \["([^"]+)", "([^"]+)"\]/g, (x, k, a, b) => { rows[k] = [a, b]; return x; });
  ok("every kind of Lines and angles box has a hunt and a drawing (" + (base.length + more.length) + ")", base.length === 10 && more.length >= 6 && base.concat(more).every((k) => rows[k] && rows[k][0].length > 30 && /^Draw |^Open |^Pick /.test(rows[k][1])), base.concat(more).filter((k) => !rows[k]));
}

console.log("(d) Art");
{
  const c = ctxFor("nora", "5", ART), o = NB.generate("nora", c), o0 = NB0.generate("nora", c), p = page(o, "Art"), p0 = page(o0, "Art");
  ok("before: the two words and a blank box to draw anything", /Draw anything you like\. Then tell someone about it\./.test(p0) && p0.indexOf("art-look") < 0 && p0.indexOf("art-hunt") < 0);
  ok("a picture of the child's choosing: look for a minute, then tell", count(p, 'class="art-look ff-art"') === 1 && /Choose a real picture: one on a wall, in a book or on a box\./.test(p) && /Look at it for one whole minute\./.test(p) && count(p, 'class="ff-art-pick"') === 1);
  ok("each of this week's art words: what it means, and how it shows in the picture", count(p, 'class="ff-art-means"') === 2 && count(p, 'class="ff-art-show"') === 2 && />Medium<\/b> means/.test(p) && />Composition<\/b> means/.test(p));
  ok("the drawing comes after, and asks for a sentence with an art word", p.indexOf("ff-art") < p.indexOf('class="art-draw"') && /Make a picture of your own\. Under it, write one sentence about it that uses one of your art words\./.test(p) && !/Draw anything you like/.test(p));
  ok("the child's page never prints a meaning", ART.every((r) => p.indexOf(r[2]) < 0 && p.indexOf(r[2].slice(0, 24)) < 0));
  ok("the grown-up pages have each meaning, and the guide line says what the page is", ART.every((r) => o.parent.indexOf(r[2]) > 0) && /This week your child picks a real picture and tells about it with this week’s art words\./.test(o.parent) && !/art word hunt/.test(o.parent));
  // a word with its own drawing task keeps that task
  const task = [["Art Words", "Medium", ART[0][2]], ["Art Words", "Focal point", "The part of a picture your eye goes to first."]], pt = page(NB.generate("nora", ctxFor("nora", "5", task)), "Art");
  ok("a word with a drawing task of its own keeps it", /class="art-look ff-art"/.test(pt) && /Draw a picture with one focal point\./.test(pt) && !/Make a picture of your own/.test(pt));
  // words with something drawn to hunt for, and a picture card: as before
  const hunt = [["Art Words", "Straight line", ""], ["Art Words", "Curved line", ""]], ch = ctxFor("nora", "5", hunt), h1 = NB.generate("nora", ch), h0 = NB0.generate("nora", ch);
  ok("art words with a drawing to hunt for: the art word hunt, byte for byte", /art-hunt/.test(page(h1, "Art")) && h1.student === h0.student && h1.parent === h0.parent);
  const pic = ART.concat([["Famous Pictures", "The Starry Night", "Vincent van Gogh, 1889"]]), cp = ctxFor("nora", "5", pic), p1 = NB.generate("nora", cp), pz = NB0.generate("nora", cp);
  ok("a child with a picture card: picture study, byte for byte", /art-pic/.test(page(p1, "Art")) && p1.student === pz.student && p1.parent === pz.parent);
}

console.log("(e) left alone");
{
  const ALL = UG.concat(SH5, SH6, ART);
  ["ann", "bea"].forEach((kid) => { const c = ctxFor(kid, kid === "ann" ? "2" : "4", ALL), a = NB.generate(kid, c), b = NB0.generate(kid, c);
    ok("the " + (kid === "ann" ? "1st–2nd" : "3rd–4th") + " grade library notebook with the same cards: byte for byte", a.student === b.student && a.parent === b.parent && a.student.indexOf("ff-") < 0 && a.student.length > 5000); });
  ["lincoln", "ellis", "lucy", "julian"].forEach((kid) => { const c = ctxFor(kid, "", ALL, { kidName: undefined }), a = NB.generate(kid, c), b = NB0.generate(kid, c);
    ok(kid + "'s own notebook with the same cards: byte for byte", !!a && a.student === b.student && a.parent === b.parent && a.student.indexOf("ff-") < 0 && a.student.length > 5000); });
  const none = ctxFor("nora", "5", [["Science", "matter", "anything that has mass and takes up space"]]), a = NB.generate("nora", none), b = NB0.generate("nora", none);
  ok("a 5th–6th grade child with none of these cards: byte for byte", a.student === b.student && a.parent === b.parent);
  const lin = NB.generate("lincoln", ctxFor("lincoln", "", ALL, { kidName: undefined }));
  ok("the 6th-grade notebook's own Upper grammar and Lines and angles pages are there, as their builders wrote them", /Upper grammar — Week 1/.test(lin.student) && /Lines and Angles — Week 1/.test(lin.student));
  ok("building a library notebook leaves nothing switched on for the next notebook", (() => { NB.generate("nora", ctxFor("nora", "5", ALL)); const x = NB.generate("bea", ctxFor("bea", "4", ALL)); return x.student === NB0.generate("bea", ctxFor("bea", "4", ALL)).student; })());
}

console.log("(f) pages a day");
{
  const ALL = UG.concat(SH5, ART), c = ctxFor("nora", "5", ALL, { pageTurns: { on: true, perDay: 5 } }), o = NB.generate("nora", c), o0 = NB0.generate("nora", c), pg = pagesOf(o.student);
  ok("before: the two nearly empty pages shared one sheet", !!o0.pageTurns && Array.isArray(o0.pageTurns.shared) && o0.pageTurns.shared.some((s) => s.indexOf("Upper grammar") >= 0 && s.indexOf("Lines and angles") >= 0), o0.pageTurns);
  ok("now each is a full sheet of its own, on a day", !o.pageTurns.shared && ["Upper grammar", "Lines and angles", "Art"].every((n) => pg.filter((p) => p.name === n).length === 1 && DAYS.indexOf(o.pageTurns.days[n]) >= 0), [o.pageTurns.shared, o.pageTurns.days]);
  ok("nothing waits that did not wait before", o.pageTurns.waiting.join("|") === o0.pageTurns.waiting.join("|"), [o.pageTurns.waiting, o0.pageTurns.waiting]);
  ok("each day's 📌 strip names them", DAYS.some((d) => new RegExp("Pages to do today[\\s\\S]{0,600}Upper grammar").test(pg.filter((p) => p.name === "Daily page" && p.day === o.pageTurns.days["Upper grammar"])[0].html)));
  const paper = NB.generate("nora", Object.assign({}, c, { nbPageTags: false }));
  ok("paper and the tablet copy carry the same added boxes", count(paper.student, 'class="ff-box') === count(o.student, 'class="ff-box') && count(paper.student, "ff-art") === count(o.student, "ff-art") && !/data-nb-/.test(paper.student));
}

(async () => {
  console.log("(g) in a browser");
  let chromium = null; try { if (!process.env.NO_CHROME) chromium = require("playwright").chromium; } catch (e) { chromium = null; }
  if (!chromium) { console.log("  skip - no browser here (Playwright missing or NO_CHROME set)"); return done(); }
  let b = null;
  try {
    b = await chromium.launch();
    const sets = [["nora", "5", UG.concat(SH5, ART)], ["eli", "6", UG.concat(SH6, ART)]];
    for (const s of sets) {
      const o = NB.generate(s[0], ctxFor(s[0], s[1], s[2])), pg = await b.newPage({ viewport: { width: 1000, height: 1200 } });
      await pg.setContent(o.student.replace(/<link [^>]*fonts\.googleapis[^>]*>/g, ""), { waitUntil: "load" });
      const res = await pg.evaluate(() => Array.prototype.slice.call(document.querySelectorAll('.page[data-nb-name="Upper grammar"], .page[data-nb-name="Lines and angles"], .page[data-nb-name="Art"]')).map((p) => {
        const body = p.querySelector(".body"), lim = body.getBoundingClientRect().bottom - parseFloat(getComputedStyle(body).paddingBottom), out = { name: p.getAttribute("data-nb-name"), off: [], last: 0, lines: 0 };
        Array.prototype.slice.call(body.querySelectorAll(".lau-box,.ou-box,.ff-box,.art-look,.art-draw")).forEach((e) => { const r = e.getBoundingClientRect(); if (!r.height) return; if (r.bottom > lim + 0.5) out.off.push(e.className); if (r.bottom > out.last) out.last = r.bottom; });
        const wr = p.querySelector(".ff-write"); if (wr) { const box = wr.querySelector(".ff-line").parentElement.getBoundingClientRect(); out.lines = Array.prototype.slice.call(wr.querySelectorAll(".ff-line")).filter((l) => l.getBoundingClientRect().bottom <= box.bottom + 0.5).length; }
        out.blank = Math.round(lim - out.last); return out; }));
      ok(s[1] + "th grade: the three pages are there and no box runs off the sheet", res.length === 3 && res.every((r) => !r.off.length), res);
      ok(s[1] + "th grade: Upper grammar and Art reach the foot of the sheet; Lines and angles leaves under a third of it", res.every((r) => r.name === "Lines and angles" ? r.blank < 320 : r.blank < 12), res.map((r) => [r.name, r.blank]));
      ok(s[1] + "th grade: Put it to work shows at least ten whole lines to write on", res.filter((r) => r.name === "Upper grammar")[0].lines >= 10, res);
      await pg.close();
    }
  } catch (e) { ok("the browser part ran", false, String(e && e.message)); }
  if (b) await b.close();
  done();
})();
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

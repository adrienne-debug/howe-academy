// ✍️ FIRSTFILL part 2 — a brand-new 1st–4th grader's first-week unit pages are worth their time (Adrienne 2026-12-27: "lets get
// the number up by doing those fixes in notebooks"; the fix list's row: thin, nearly empty unit pages in a new child's first
// school week below 5th grade). Made-up children only. Run: node test_first_fill_low.js
//  (a) the marks: part 2 sits at the end of the FIRSTFILL block, dated, with her words; no DOM, no Firebase; the fixture
//      takes out exactly part 2
//  (b) Grammar (3rd–4th): the same written work, then Now you, the book hunt and Put it to work; they drop away as the
//      cards fill the page; every kind of job has its own line; no answer is printed
//  (c) the pages made of boxes: Lines and Angles, Shape Parts, Fractions and Decimals, Measure and Graphs, Maps and My State,
//      Telling Time, Sight Words get Find it, Draw it and Tell about it for the kinds on the page; a full page is left alone
//  (d) every kind of box those pages can print has a line of its own, and a line asks only about its own kind
//  (e) left alone: her four children's own notebooks, the 5th–6th grade library notebook, a child with none of these cards
//  (f) pages a day: a filled page keeps its name and day and is a sheet of its own (pages that shared a sheet no longer do)
//  (g) in a browser (skipped without Playwright or with NO_CHROME=1): nothing runs off the sheet, and the sheet is used
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const SRC = require("./test_fixtures/chance_data_out.js").nb(require("./test_fixtures/math_fill_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")) /* ✍️ MATHFILL (2026-12-28) uses this block's helpers by name from its own block: taken out first */) /* 🎲 CHANCEDATA (2026-12-28) adds its own rows to FF_MEA by name: taken out first */, HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLD = require("./test_fixtures/first_fill_low_out.js").nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const A0 = SRC.indexOf("  // FIRSTFILL_START"), P2 = SRC.indexOf("  // ── FIRSTFILL part 2"), A1 = SRC.indexOf("  // FIRSTFILL_END\n"), BLK = SRC.slice(P2, A1);
ok("part 2 is one piece at the end of the FIRSTFILL block", A0 > 0 && P2 > A0 && A1 > P2 && SRC.indexOf("  // ── FIRSTFILL part 2", P2 + 5) < 0);
ok("dated, with her words and the walk's finding", /Adrienne 2026-12-27/.test(BLK) && /lets get the\s+\/\/ number up by doing those fixes in notebooks/.test(BLK) && /Grammar\s+\/\/ two sentences, Shape Parts \/ Lines and Angles one box/.test(BLK));
ok("no DOM, no Firebase, no window, no storage", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("the fixture takes out exactly part 2, and nothing outside it names its pieces", OLD.length === SRC.length - BLK.length && !/\bff(Low|More|Rows|Put|Wrap|BoxKinds|ClkRows|WstRows|LanLeft|LanFill)\b|FF_(LOW|YOUNG|FRN|MEA|GM|CLK|WST|LAN_OWN|NOTE)\b/.test(OLD));
ok("the forbidden emoji is not in it", BLK.indexOf("\u{1F500}") < 0);

const TYPES = { maya: "lib34", owen: "lib34", robin: "lib12", sam: "lib12", nora: "lib56" };
const load = (src) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", src))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), NB0 = load(OLD);
const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const DAYS = Object.keys(DATES);
const tasks = (kid) => [].concat.apply([], DAYS.map((d) => ["📓 Morning Notebook", "🃏 Daily Drill"].map((t, i) => ({ who: kid, day: d, title: t, time: (9 + i) + ":00 AM" }))));
const items = (rows) => rows.map((r, i) => ({ id: "c" + i, subject: r[0], prompt: r[1], answer: r[2] || "", definition: r[2] || "", status: r[3] || "introduction" }));
const ctxFor = (kid, grade, rows, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: grade, nbGrade: grade, weekNum: "week1", weekDates: "Jan 4–8, 2027",
  weekData: { dates: Object.assign({}, DATES), tasks: tasks(kid) }, extraPages: {}, masteryItems: items(rows), nbPageTags: true }, extra || {});
const pagesOf = (h) => { const out = [], re = /<div class="page"( data-nb-day="([^"]*)" data-nb-name="([^"]*)")?/g; let m; while ((m = re.exec(h))) out.push({ at: m.index, day: m[2] || "", name: (m[3] || "").replace(/&amp;/g, "&") }); out.forEach((p, i) => { p.html = h.slice(p.at, i + 1 < out.length ? out[i + 1].at : h.length); }); return out; };
const page = (o, name) => (pagesOf(o.student).filter((p) => p.name === name)[0] || { html: "" }).html;
const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const count = (h, s) => h.split(s).length - 1;
const added = (p) => { const i = p.indexOf('class="ff-'); return i < 0 ? "" : text(p.slice(p.lastIndexOf("<div", i))); };

// a brand-new child's first cards, as the one-tap unit start gives them (real cards: checked against index.html below)
const GR = [["Grammar", "noun", "a person, place, thing, or idea"], ["Grammar", "pronoun", "a word that takes the place of a noun"],
  ["Grammar Practice", "Find the two nouns: The puppy chewed a shoe\u2024", "puppy, shoe"], ["Grammar Practice", "Find the two nouns: My sister rode the bus\u2024", "sister, bus"]];
const SH3 = [["Shapes", "Line", ""], ["Shapes", "Line segment", ""]], SH4 = [["Shapes", "Quarter turn", ""], ["Shapes", "Half turn", ""]], SH1 = [["Shapes", "Side", ""], ["Shapes", "Corner", ""]];
const FR3 = [["Fractions", "What does the bottom number of a fraction tell?", "How many equal parts make the whole"], ["Fractions", "What does the top number of a fraction tell?", "How many of the parts we are counting"]];
const FR4 = [["Fractions", "½ is the same as how many fourths?", "²⁄₄ · two fourths"], ["Fractions", "½ is the same as how many sixths?", "³⁄₆ · three sixths"]];
const ME3 = [["Measurements", "1 foot", "12 inches"], ["Measurements", "1 yard", "3 feet"]];
const GE3 = [["Geography", "compass rose", "the picture on a map that shows north, south, east and west"], ["Geography", "map key", "the little box that tells what the map's colours and marks mean"]];
const CL3 = [["Clock", "11:02", "2 minutes past 11"], ["Clock", "3:07", "7 minutes past 3"]], CL1 = [["Clock", "1:00", "1 o'clock"], ["Clock", "2:00", "2 o'clock"]];
const SW3 = [["Sight Words", "about", ""], ["Sight Words", "better", ""], ["Sight Words", "bring", ""]];
const ALL3 = GR.concat(SH3, FR3, ME3, GE3, CL3, SW3), ALL1 = SH1.concat(CL1);
ok("the made-up children's cards are real cards of the starter units", ["The puppy chewed a shoe", "What does the bottom number of a fraction tell?", "is the same as how many fourths?", "compass rose", "Quarter turn", "Line segment"].every((t) => HTML.indexOf(t) > 0));

console.log("(b) Grammar");
{
  const c = ctxFor("maya", "3", GR), o = NB.generate("maya", c), o0 = NB0.generate("maya", c), p = page(o, "Grammar"), p0 = page(o0, "Grammar");
  ok("before: two sentences and the words box, nothing else", count(p0, 'class="lan-job"') === 2 && p0.indexOf("ff-") < 0 && p0.length > 0);
  ok("the written work from the cards is the same, first on the page", count(p, 'class="lan-job"') === 2 && p.indexOf(p0.slice(p0.indexOf('  <div class="lan-words"'), p0.lastIndexOf('</div>\n</div>\n<div style="flex-shrink:0;border-top:'))) > 0 && p.indexOf('class="lan-box"') < p.indexOf("ff-own"));
  ok("Now you: a sentence of the child's own for this kind of job", count(p, 'class="ff-box ff-own"') === 1 && /data-k="nouns"[^>]*>Write a sentence of your own with two nouns\. Circle both nouns\./.test(p));
  ok("the book hunt", /class="ff-ask ff-hunt"[^>]*>📖 Open a book you are reading\. Find one sentence like the ones on this page\. Copy it here\./.test(p));
  ok("Put it to work: 3 or 4 sentences of the child's own, lines to the foot of the sheet, a check list", count(p, 'class="ff-box ff-write"') === 1 && /write 3 or 4 sentences about something you did this week/.test(p) && count(p.slice(p.indexOf("ff-write")), 'class="ff-line"') === 12 && /class="ff-check"/.test(p));
  const add = added(p);
  ok("nothing added is an answer: no noun from the cards, no meaning of a grammar word", !/\b(puppy|shoe|sister|bus)\b/.test(add) && add.indexOf("a person, place, thing") < 0 && add.indexOf("takes the place") < 0, add.slice(0, 300));
  ok("the parent guide keeps the answers and says the new boxes are the child's own writing", /Grammar — written work from the drill cards[^<]*Answers: 1 puppy, shoe · 2 sister, bus[^<]*The ✍️ Now you and 📝 Put it to work boxes are your child’s own writing with what these cards teach: any correct sentence counts\./.test(o.parent), (o.parent.match(/Grammar — written work[^<]*/) || [""])[0].slice(0, 500));
  ok("same name, one page, the same number of pages", pagesOf(o.student).filter((x) => x.name === "Grammar").length === 1 && pagesOf(o.student).length === pagesOf(o0.student).length);
  ok("the same week builds the same page twice", page(NB.generate("maya", c), "Grammar") === p);
  const kinds = []; SRC.slice(SRC.indexOf("var LAN_KINDS = ["), SRC.indexOf("function lanEsc")).replace(/\{ k: "([a-z]+)"/g, (m, k) => { kinds.push(k); return m; });
  const own = {}; BLK.slice(BLK.indexOf("var FF_LAN_OWN = {"), BLK.indexOf("function ffLanLeft")).replace(/\n    ([a-z]+): "([^"]+)"/g, (m, k, t) => { own[k] = t; return m; });
  ok("every kind of Grammar job has a Now you line (" + kinds.length + ")", kinds.length >= 30 && kinds.every((k) => typeof own[k] === "string" && own[k].length > 30) && Object.keys(own).every((k) => kinds.indexOf(k) >= 0), kinds.filter((k) => !own[k]));
  ok("every line asks for the child's own writing", Object.keys(own).every((k) => /^Write /.test(own[k]) && /your own|you like/.test(own[k])), Object.keys(own).filter((k) => !/your own|you like/.test(own[k])));
  const many = []; for (let i = 0; i < 18; i++) many.push(["Grammar Practice", "Fix the run-on: The dog number " + (i + 1) + " ran it was fast\u2024", ""]);
  const full = page(NB.generate("maya", ctxFor("maya", "3", many)), "Grammar");
  ok("a page full of written work gets no Now you box", count(full, 'class="lan-job"') >= 6 && full.indexOf("ff-own") < 0, count(full, 'class="lan-job"'));
  const some = []; for (let i = 0; i < 8; i++) some.push(["Grammar Practice", "Find the adverb: The cat number " + (i + 1) + " ran quickly\u2024", "quickly"]);
  const mid = page(NB.generate("maya", ctxFor("maya", "3", some)), "Grammar");
  ok("a half-full page keeps one Now you line and drops the book hunt", count(mid, 'class="ff-ask"') === 1 && /class="ff-ask" data-k="adv"/.test(mid) && mid.indexOf("ff-hunt") < 0, count(mid, 'class="ff-ask'));
  ok("a 4th grader in the same notebook gets the same", page(NB.generate("owen", ctxFor("owen", "4", GR)), "Grammar").indexOf("ff-own") > 0);
}

console.log("(c) the pages made of boxes");
{
  const c = ctxFor("maya", "3", ALL3), o = NB.generate("maya", c), o0 = NB0.generate("maya", c);
  const want = [["Lines and angles", "ln", "ou-box", /Find 2 straight edges around you/, /Draw a picture made only of straight lines/],
    ["Fractions and decimals", "tb", "frn-box", /Find something cut into equal parts \(a pizza, a window, a bar\)/, /Write the two numbers: equal parts, and parts colored/],
    ["Measure and graphs", "siz", "mea-box", /Find a real thing about as big as each unit on this page/, /Draw one of the things you found/],
    ["Maps and my state", "rose", "gm-box", /which way is north from your front door/, /Draw a map of a room in your home\. Put a compass rose on it/],
    ["Telling time", "clk", "clk-box", /Move the hands of a real or toy clock to each time on this page/, /Pick one time on this page\. Draw a clock that shows it/],
    ["Sight words", "sight", "ou-box", /Open a book you are reading\. Hunt for these words/, /Pick one word from this page/]];
  want.forEach((w) => {
    const p = page(o, w[0]), p0 = page(o0, w[0]);
    ok(w[0] + ": before, one or two boxes and nothing more", p0.length > 0 && count(p0, 'class="' + w[2] + '"') >= 1 && count(p0, 'class="' + w[2] + '"') <= 2 && p0.indexOf("ff-") < 0, count(p0, 'class="' + w[2] + '"'));
    const cut = p0.lastIndexOf('</div>\n</div>\n<div style="flex-shrink:0;border-top:');
    ok(w[0] + ": the page's own boxes are untouched, and the added boxes come after them", cut > 0 && p.indexOf(p0.slice(0, cut)) === 0 && p.slice(cut).indexOf('  <div class="ff-slot ff-more"') === 0 && p.slice(p.indexOf("ff-more")).indexOf(p0.slice(cut)) > 0);
    ok(w[0] + ": Find it, Draw it and Tell about it, written for the kind of box on the page (" + w[1] + ")", count(p, 'class="ff-box ff-find') === 1 && count(p, 'class="ff-box ff-draw') === 1 && count(p, 'class="ff-box ff-tell') === 1 && new RegExp('class="ff-ask" data-k="' + w[1] + '"').test(p) && new RegExp('class="ff-cell" data-k="' + w[1] + '"').test(p) && w[3].test(p) && w[4].test(p));
    ok(w[0] + ": one rule on the page hides Draw it and Tell about it when the real page has no room", /<style>@container ffm \(max-height:\d+px\)\{\.ff-mf1\{display:none!important\}\}@container ffm \(max-height:\d+px\)\{\.ff-md1\{display:none!important\}\}@container ffm \(max-height:\d+px\)\{\.ff-mt1\{display:none!important\}\}<\/style>/.test(p) && /container-type:size;container-name:ffm;/.test(p));
  });
  const allAdded = want.map((w) => added(page(o, w[0]))).join(" ");
  ok("nothing added is a card's answer", ["12 inches", "3 feet", "2 minutes past 11", "7 minutes past 3", "How many equal parts make the whole", "the picture on a map that shows"].every((a) => allAdded.indexOf(a) < 0));
  ok("the parent guide says so on each of those pages' lines", count(o.parent, "The 🔎 Find it, ✏️ Draw it and ✍️ Tell about it boxes are more to do with the same cards and have no one right answer") === want.length && count(o0.parent, "🔎 Find it") === 0, count(o.parent, "The 🔎 Find it, ✏️ Draw it"));
  ok("the same number of pages, with the same names", pagesOf(o.student).map((x) => x.name).join("|") === pagesOf(o0.student).map((x) => x.name).join("|"));
  // a 4th grader: turns, equal fractions
  const c4 = ctxFor("owen", "4", SH4.concat(FR4)), o4 = NB.generate("owen", c4);
  ok("a 4th grader's turns and equal fractions get their own lines", /data-k="tu"[^>]*>Face a wall\. Make each turn on this page/.test(page(o4, "Lines and angles")) && /data-k="equiv"[^>]*>Fold a sheet of paper in half and color one half/.test(page(o4, "Fractions and decimals")));
  // a 1st grader: the shorter lines, one sentence to write
  const c1 = ctxFor("robin", "1", ALL1), o1 = NB.generate("robin", c1), o10 = NB0.generate("robin", c1), sp = page(o1, "Shape parts"), tt = page(o1, "Telling time");
  ok("a 1st grader's Shape Parts page: the short line for a 6 year old, and one sentence to write", page(o10, "Shape parts").indexOf("ff-") < 0 && /Find 3 flat shapes at home\. Write or draw each one\. Count its sides\./.test(sp) && /write one sentence about what you found or drew/.test(sp) && sp.indexOf("2 or 3 sentences") < 0 && /ff-mf1y/.test(sp));
  ok("a 1st grader's Telling Time page too", /Move the hands of a real or toy clock to each time on this page/.test(tt) && page(o10, "Telling time").indexOf("ff-") < 0);
  // a page with three boxes, and clocks in three rows, are left alone
  const three = [["Measuring", "Which pencil is longer, A or B?", "Pencil A"], ["Measuring", "Which ribbon is shorter, A or B?", "Ribbon A"]];
  const m1 = NB.generate("robin", ctxFor("robin", "1", three)), m0 = NB0.generate("robin", ctxFor("robin", "1", three));
  ok("a Measure and Graphs page with three boxes is left alone, byte for byte", count(page(m0, "Measure and graphs"), 'class="mea-box"') === 3 && m1.student === m0.student && m1.parent === m0.parent);
  const clocks = []; for (let h = 1; h <= 9; h++) clocks.push(["Clock", h + ":00", h + " o'clock", h < 4 ? "introduction" : "active"]);
  const k1 = NB.generate("robin", ctxFor("robin", "1", clocks)), k0 = NB0.generate("robin", ctxFor("robin", "1", clocks));
  ok("a Telling Time page with three rows of clocks is left alone, byte for byte", count(page(k0, "Telling time"), "<svg") >= 7 && k1.student === k0.student && k1.parent === k0.parent, count(page(k0, "Telling time"), "<svg"));
}

console.log("(d) every kind has its own line");
{
  const table = (name) => { const a = BLK.indexOf("var " + name + " = {"), t = {}; BLK.slice(a, BLK.indexOf("\n  };", a)).replace(/\n    "?([a-z]+)"?: \["([^"]+)", "([^"]+)"\]/g, (m, k, f, d) => { t[k] = [f, d]; return m; }); return t; };
  const list = (name) => { const m = new RegExp(name + " = \\[([^\\]]+)\\]").exec(SRC); return m ? m[1].replace(/"/g, "").split(",").map((x) => x.trim()) : []; };
  const FRN = table("FF_FRN"), MEA = table("FF_MEA"), GM = table("FF_GM"), frn = list("FRN_KINDS").concat(["tb"]), mea = list("MEA_KINDS").concat(["hvy", "cap", "siz", "unt", "chg", "per", "are", "scl", "plt", "ela"]), gm = list("GM_KINDS"), lna = list("LNA_KINDS");
  ok("Fractions and Decimals: all " + frn.length + " kinds", frn.length === 15 && frn.every((k) => FRN[k]) && Object.keys(FRN).every((k) => frn.indexOf(k) >= 0), frn.filter((k) => !FRN[k]));
  ok("Measure and Graphs: all " + mea.length + " kinds, the higher stages' too", mea.length === 18 && mea.every((k) => MEA[k]) && Object.keys(MEA).every((k) => mea.indexOf(k) >= 0) && ["hvy", "cap", "siz", "unt", "chg", "per", "are", "scl", "plt", "ela"].every((k) => SRC.indexOf('return "' + k + '"') > 0), mea.filter((k) => !MEA[k]));
  ok("Maps and My State: all " + gm.length + " kinds", gm.length === 6 && gm.every((k) => GM[k]) && Object.keys(GM).length === 6, gm.filter((k) => !GM[k]));
  const lnaT = {}; SRC.slice(SRC.indexOf("var FF_LNA = {"), SRC.indexOf("function ffLnaFill")).replace(/\n    ([a-z]+): \[/g, (m, k) => { lnaT[k] = 1; return m; });
  ok("Shape Parts / Lines and Angles: all " + lna.length + " kinds (part 1's lines)", lna.length === 10 && lna.every((k) => lnaT[k]), lna.filter((k) => !lnaT[k]));
  const every = [].concat(Object.values(FRN), Object.values(MEA), Object.values(GM), Object.values(table("FF_YOUNG")), Object.values(table("FF_CLK")), Object.values(table("FF_WST")));
  ok("each line is a thing to find or do, then a drawing; short enough to read (" + every.length + " lines)", every.length >= 47 && every.every((r) => /^(Find|Fold|Fill|Use|Cut|Line|Count|Look|Measure|Ask|Hold|Pick|Cover|Write|Move|Open) /.test(r[0]) && /^(Draw|Use a ruler\. Draw|Pick one (time|word) on this page\. Draw|Pick one word from this page\. Draw) /.test(r[1]) && r[0].length <= 130 && r[1].length <= 130), every.filter((r) => !/^(Find|Fold|Fill|Use|Cut|Line|Count|Look|Measure|Ask|Hold|Pick|Cover|Write|Move|Open) /.test(r[0]) || !/^(Draw|Use a ruler\. Draw|Pick one) /.test(r[1]) || r[0].length > 130 || r[1].length > 130));
  ok("the 1st–2nd grade lines are short sentences", Object.values(table("FF_YOUNG")).every((r) => r.join(" ").split(/[.?!]\s*/).filter(Boolean).every((s) => s.split(" ").length <= 10)), Object.values(table("FF_YOUNG")));
}

console.log("(e) left alone");
{
  ["lincoln", "ellis", "lucy", "julian"].forEach((kid) => { const c = ctxFor(kid, "", ALL3.concat(ALL1), { kidName: undefined }), a = NB.generate(kid, c), b = NB0.generate(kid, c);
    ok(kid + "'s own notebook with the same cards: byte for byte", !!a && a.student === b.student && a.parent === b.parent && a.student.length > 5000); });
  const c5 = ctxFor("nora", "5", ALL3), a5 = NB.generate("nora", c5), b5 = NB0.generate("nora", c5);
  ok("the 5th–6th grade library notebook with the same cards: byte for byte (part 1 is its own)", a5.student === b5.student && a5.parent === b5.parent && a5.student.indexOf("ff-more") < 0);
  const none = ctxFor("maya", "3", [["Science", "life cycle", "the stages a living thing goes through"]]), a = NB.generate("maya", none), b = NB0.generate("maya", none);
  ok("a 3rd grader with none of these cards: byte for byte", a.student === b.student && a.parent === b.parent);
  ok("building a 3rd–4th grade notebook leaves nothing switched on for the next notebook", (() => { NB.generate("maya", ctxFor("maya", "3", ALL3)); const x = NB.generate("nora", c5); return x.student === b5.student; })());
}

console.log("(f) pages a day");
{
  const c = ctxFor("maya", "3", ALL3, { pageTurns: { on: true, perDay: 4 } }), o = NB.generate("maya", c), o0 = NB0.generate("maya", c), pg = pagesOf(o.student), pg0 = pagesOf(o0.student);
  ok("before: nearly empty pages shared a sheet", !!o0.pageTurns && Array.isArray(o0.pageTurns.shared) && o0.pageTurns.shared.length >= 1, o0.pageTurns);
  ok("now a filled page is a sheet of its own, on a day", !(o.pageTurns.shared && o.pageTurns.shared.length) && Object.keys(o.pageTurns.days).filter((n) => ["Grammar", "Lines and angles", "Fractions and decimals", "Measure and graphs", "Maps and my state", "Telling time", "Sight words"].indexOf(n) >= 0).every((n) => pg.filter((p) => p.name === n).length === 1 && DAYS.indexOf(o.pageTurns.days[n]) >= 0), [o.pageTurns.shared, o.pageTurns.days]);
  ok("the week has at most one more sheet for each pair that used to share", pg.length - pg0.length <= o0.pageTurns.shared.length, [pg.length, pg0.length]);
  ok("a page that no longer fits this week waits its turn (it is not dropped)", o.pageTurns.waiting.length >= o0.pageTurns.waiting.length && o0.pageTurns.waiting.every((n) => o.pageTurns.waiting.indexOf(n) >= 0 || Object.keys(o.pageTurns.days).indexOf(n) >= 0), [o.pageTurns.waiting, o0.pageTurns.waiting]);
  const paper = NB.generate("maya", Object.assign({}, c, { nbPageTags: false }));
  ok("paper and the tablet copy carry the same added boxes", count(paper.student, 'class="ff-box') === count(o.student, 'class="ff-box') && !/data-nb-/.test(paper.student));
}

(async () => {
  console.log("(g) in a browser");
  let chromium = null; try { if (!process.env.NO_CHROME) chromium = require("playwright").chromium; } catch (e) { chromium = null; }
  if (!chromium) { console.log("  skip - no browser here (Playwright missing or NO_CHROME set)"); return done(); }
  let b = null;
  try {
    b = await chromium.launch();
    const names = ["Grammar", "Lines and angles", "Shape parts", "Fractions and decimals", "Measure and graphs", "Maps and my state", "Telling time", "Sight words"];
    const sets = [["maya", "3", ALL3, 7], ["owen", "4", GR.concat(SH4, FR4, ME3), 4], ["robin", "1", ALL1, 2], ["sam", "2", ALL1, 2]];
    for (const s of sets) {
      const o = NB.generate(s[0], ctxFor(s[0], s[1], s[2])), pg = await b.newPage({ viewport: { width: 1000, height: 1200 } });
      await pg.setContent(o.student.replace(/<link [^>]*fonts\.googleapis[^>]*>/g, ""), { waitUntil: "load" });
      const res = await pg.evaluate((names) => Array.prototype.slice.call(document.querySelectorAll(".page")).filter((p) => names.indexOf(p.getAttribute("data-nb-name")) >= 0).map((p) => {
        const body = p.querySelector(".body"), lim = body.getBoundingClientRect().bottom - parseFloat(getComputedStyle(body).paddingBottom), out = { name: p.getAttribute("data-nb-name"), off: [], last: 0, shown: 0 };
        Array.prototype.slice.call(body.querySelectorAll(".lan-box,.lan-words,.ou-box,.frn-box,.mea-box,.gm-box,.clk-box,.ff-box")).forEach((e) => { const r = e.getBoundingClientRect(); if (!r.height) return; if (/ff-box/.test(e.className)) out.shown++; if (r.bottom > lim + 0.5) out.off.push(e.className); if (r.bottom > out.last) out.last = r.bottom; });
        Array.prototype.slice.call(body.querySelectorAll(".ff-find .ff-line, .ff-find .ff-ask, .ff-own .ff-line")).forEach((e) => { const r = e.getBoundingClientRect(), bx = e.closest(".ff-box").getBoundingClientRect(); if (r.height && r.bottom > bx.bottom + 0.5) out.off.push("clipped " + e.className); });
        out.blank = Math.round(lim - out.last); return out; }), names);
      ok(s[1] + " grade: the " + s[3] + " pages are there and no box runs off the sheet or is cut", res.length === s[3] && res.every((r) => !r.off.length), res);
      ok(s[1] + " grade: each page shows at least Find it, and leaves under a quarter of the sheet blank", res.every((r) => r.shown >= 1 && r.blank < 240), res.map((r) => [r.name, r.shown, r.blank]));
      await pg.close();
    }
  } catch (e) { ok("the browser part ran", false, String(e && e.message)); }
  if (b) await b.close();
  done();
})();
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

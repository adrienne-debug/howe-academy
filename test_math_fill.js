// ✍️ MATHFILL — a first-week math page is worth a 7th or 8th grader's time (Adrienne 2026-12-28: "Yes, fix those three", the
// second being "fuller math pages in week one"; the walk as a brand-new 7th–8th family: "the Before algebra and Ratios pages
// are mostly empty in week one (two cards each)"). Made-up children only. Run: node test_math_fill.js
//  (a) the marks: one block, dated, with her words; no DOM, no Firebase; the fixture takes exactly that block out
//  (b) Before algebra, a new 7th and 8th grader: the same box from the cards, Once more with new numbers, Now you, Show how
//      you know; the Once more answers are on the grown-up's page only
//  (c) Ratios and percents, a new 7th and 8th grader: the same two boxes, then Now you and Show how you know
//  (d) every kind of box on the two pages has its own row; a row asks for the child's own work
//  (e) a page with three boxes, and every other notebook: byte for byte as before
//  (f) pages a day: same sheets, same days, nothing new waits
//  (g) in a browser (skipped without Playwright or with NO_CHROME=1): nothing runs off the sheet
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const SRC = require("./test_fixtures/math_lead_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")) /* 📈 MATHLEAD (2026-12-28, test_math_lead.js) uses this block's mfOn and mfWrap by name from its own block: taken out first */, HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLD = require("./test_fixtures/math_fill_out.js").nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const A0 = SRC.indexOf("  // MATHFILL_START"), A1 = SRC.indexOf("  // MATHFILL_END\n"), BLK = SRC.slice(A0, A1), FLAT = BLK.replace(/\n\s*\/\/\s*/g, " ");
ok("one marked block, right after the 7th–8th shapes block", A0 > 0 && A1 > A0 && SRC.indexOf("  // MATHFILL_START", A0 + 5) < 0 && SRC.slice(0, A0).endsWith("  // NB_GEOM78_END\n"));
ok("dated, with her words and the walk's finding", /Adrienne 2026-12-28/.test(BLK) && /Yes, fix those three/.test(FLAT) && /fuller math pages in week one/.test(FLAT) && /mostly empty in week one \(two cards each\)/.test(FLAT) && /2026-12-18/.test(BLK));
ok("no DOM, no Firebase, no window, no storage", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("the fixture takes out exactly the block, and nothing outside it names its pieces", OLD.length === SRC.length - BLK.length - "  // MATHFILL_END\n".length && !/\bmf(On|Again|Fill|Wrap)\b|MF_(BANDS|RPN|BFN|NOTE|NUM|SHOW_MIN|NOW_MIN)|MATHFILL/.test(OLD));
ok("the forbidden emoji is not in the block", BLK.indexOf("\u{1F500}") < 0);
ok("no child's or family's name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code(BLK)));

const TYPES = { sam: "lib78", tess: "lib78", nora: "lib56", bea: "lib34", ann: "lib12" };
const load = (src) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", src))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), NB0 = load(OLD);
const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const DAYS = Object.keys(DATES);
const tasks = (kid) => [].concat.apply([], DAYS.map((d) => ["📓 Morning Notebook", "🃏 Daily Drill"].map((t, i) => ({ who: kid, day: d, title: t, time: (9 + i) + ":00 AM" }))));
const items = (rows) => rows.map((r, i) => ({ id: "c" + i, subject: r[0], prompt: r[1], answer: r[2] || "", definition: r[2] || "", status: r[3] || "introduction" }));
const ctxFor = (kid, grade, rows, extra) => Object.assign({ nbKidName: kid, kidName: kid === "tess" ? "Tess" : "Sam", grade: grade, nbGrade: grade, weekNum: "week1", weekDates: "Jan 4–8, 2027",
  weekData: { dates: Object.assign({}, DATES), tasks: tasks(kid) }, extraPages: {}, masteryItems: items(rows), nbPageTags: true }, extra || {});
const pagesOf = (h) => { const out = [], re = /<div class="page"( data-nb-day="([^"]*)" data-nb-name="([^"]*)")?/g; let m; while ((m = re.exec(h))) out.push({ at: m.index, day: m[2] || "", name: (m[3] || "").replace(/&amp;/g, "&") }); out.forEach((p, i) => { p.html = h.slice(p.at, i + 1 < out.length ? out[i + 1].at : h.length); }); return out; };
const page = (o, name) => (pagesOf(o.student).filter((p) => p.name === name)[0] || { html: "" }).html;
const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const count = (h, s) => h.split(s).length - 1;
const FOOT = '</div>\n</div>\n<div style="flex-shrink:0;border-top:';
const guideOf = (o, head) => { const g = text(o.parent), i = g.indexOf(head); return i < 0 ? "" : g.slice(i, i + 1400); };

// a brand-new 7th and 8th grader's first cards in the two units (what the 🌱 start button gives them on day one)
const R7 = [["Ratios and Percents", "What is a proportion?", "An equation that says two ratios are equal"], ["Ratios and Percents", "How can you check that two ratios make a proportion?", "Cross multiply: the two cross products are equal"]];
const A7 = [["Algebra Steps", "What is a square number?", "A whole number times itself: 5 \u00d7 5 = 25"], ["Algebra Steps", "How many dots are in a square with 3 rows of 3?", "9 \u00b7 3\u00b2"]];
const R8 = [["Ratios and Percents", "12 dollars for 4 pounds is how many dollars per pound?", "3 dollars per pound"], ["Ratios and Percents", "45 dollars for 5 hours is how many dollars per hour?", "9 dollars per hour"]];
const A8 = [["Algebra Steps", "What do you do with the exponents when you multiply powers of the same base?", "Add them: 2\u00b3 \u00d7 2\u2074 = 2\u2077"], ["Algebra Steps", "Write 2\u00b3 \u00d7 2\u2074 as one power", "2\u2077 \u00b7 add the exponents"]];
ok("the made-up children's cards are cards of the starter units", [R7[0][1], R7[1][1], A7[0][1], A8[0][1]].every((t) => HTML.indexOf(t) > 0) && /as one power/.test(HTML) && / per /.test(HTML));

console.log("(b) Before algebra");
[["sam", "7", A7, "sqn", "square number"], ["tess", "8", A8, "exm", "as one power"]].forEach(([kid, g, rows, kind, word]) => {
  const c = ctxFor(kid, g, rows), o = NB.generate(kid, c), o0 = NB0.generate(kid, c), p = page(o, "Before algebra"), p0 = page(o0, "Before algebra");
  ok(g + "th: before, one box alone on the sheet", count(p0, 'class="bfn-box"') === 1 && p0.indexOf("mf-") < 0 && p0.indexOf("ff-") < 0 && p0.length > 0);
  const own0 = p0.slice(p0.indexOf('  <div class="bfn-box"'), p0.lastIndexOf(FOOT));
  ok(g + "th: the box from the cards is the same box, first on the page", own0.length > 200 && p.indexOf(own0) > 0 && p.indexOf(own0) < p.indexOf("mf-again") && new RegExp(word).test(text(own0)));
  const again = p.slice(p.indexOf('class="bfn-box mf-again"'), p.indexOf('class="ff-slot mf-slot"'));
  ok(g + "th: Once more, with new numbers: the same kind of box, the same directions, other numbers", count(p, 'class="bfn-box mf-again"') === 1 && /🔁 Once more, with new numbers — /.test(again) &&
    text(again).split(" — ")[1].split(".")[0] === text(own0).split(" — ")[1].split(".")[0] && text(again).split(".").slice(1).join(".") !== text(own0).split(".").slice(1).join("."), [text(again).slice(0, 200)]);
  ok(g + "th: Now you: one thing of the child's own and one real thing to find, each with room to work", count(p, 'class="ff-box mf-now"') === 1 && count(p, 'class="mf-cell" data-k="' + kind + '"') === 2 && /data-i="0"[^>]*><div class="mf-ask"[^>]*>Write /.test(p) && /data-i="1"[^>]*><div class="mf-ask"[^>]*>🔎 /.test(p) && count(p.slice(p.indexOf("mf-now"), p.indexOf("mf-show")), "border:2px dashed") === 2);
  ok(g + "th: Show how you know: the steps in words, lines to the foot of the sheet, a check list", count(p, 'class="ff-box mf-show"') === 1 && /pick the one on this page you found hardest\. Write each step you took, in words/.test(p) && count(p.slice(p.indexOf("mf-show")), 'class="ff-line"') === 12 && /class="mf-check"/.test(p) && /teach it to a grown-up/.test(p));
  ok(g + "th: with too little room the browser leaves the added boxes out (one rule, on the page itself)", /<style>@container mfs \(max-height:\d+px\)\{\.mf-show\{display:none!important\}\.mf-now\{max-height:none!important\}\}@container mfs \(max-height:\d+px\)\{\.mf-now\{display:none!important\}\}<\/style>/.test(p) && /container-type:size;container-name:mfs;/.test(p));
  const gd = guideOf(o, "Before algebra — only"), gd0 = guideOf(o0, "Before algebra — only"), m = /Once more box: ([^]*?)\. The ✍️ Now you/.exec(gd);
  ok(g + "th: the grown-up's page keeps its answers and adds the Once more answers and a line on the new boxes", !!m && m[1].length > 10 && gd0.indexOf("Once more") < 0 && gd.indexOf(gd0.slice(0, gd0.indexOf("Answers, box by box:") + 40)) === 0 && /The ✍️ Now you and 📝 Show how you know boxes are your child’s own work with what these cards teach and have no one right answer/.test(gd), gd.slice(0, 500));
  const kidText = text(p.slice(p.indexOf("mf-again")));
  ok(g + "th: no answer is printed on the child's page", !!m && m[1].split(" · ").filter((a) => / = /.test(a)).every((a) => kidText.indexOf(a) < 0) && kidText.indexOf("circled") < 0 && rows.every((r) => kidText.indexOf(r[2]) < 0), kidText.slice(0, 300));
  ok(g + "th: same name, same tag, one page, and the same week builds the same page twice", pagesOf(o.student).filter((x) => x.name === "Before algebra").length === 1 && pagesOf(o.student).length === pagesOf(o0.student).length && page(NB.generate(kid, c), "Before algebra") === p);
  ok(g + "th: another week brings other numbers in both boxes", (() => { const p2 = page(NB.generate(kid, Object.assign({}, c, { weekNum: "week2" })), "Before algebra"); return count(p2, "mf-again") === 1 && text(p2.slice(p2.indexOf("bfn-box"), p2.indexOf("mf-slot"))) !== text(p.slice(p.indexOf("bfn-box"), p.indexOf("mf-slot"))); })());
});

{
  // the second round never asks what the first round asked (her main chat's promise to her 2026-12-28: "the 'new numbers' box repeats two problems", fixed first)
  const SETS = [["square numbers", A7], ["powers", A8], ["square roots", [["Algebra Steps", "What does \u221a49 ask?", "What number times itself makes 49"]]], ["rational or irrational", [["Algebra Steps", "Is \u221a2 rational or irrational?", "Irrational"]]],
    ["words into numbers", [["Before Algebra", "Write it with numbers: 4 times the sum of 6 and 15", "4 \u00d7 (6 + 15)"]]], ["like terms", [["Before Algebra", "Simplify 2x + 3x", "5x"]]]];
  SETS.forEach(([nm, rows]) => { const bad = []; let seen = 0;
    for (let wk = 1; wk <= 40; wk++) { const o = NB.generate("sam", ctxFor("sam", "7", rows, { weekNum: "week" + wk })), g = guideOf(o, "Before algebra — only"), m = /Answers, box by box: \(1\) ([^]*?)\. Once more box: ([^]*?)\. The ✍️ Now you/.exec(g); if (!m) continue; seen++;
      const first = m[1].split(" · "), second = m[2].split(" · ").filter((x) => !/^circled: /.test(x)), q = (x) => x.split(/ = |: | (?=[RI]$)/)[0];
      if (second.some((x) => first.map(q).indexOf(q(x)) >= 0) || second.map(q).some((x, i, all) => all.indexOf(x) !== i)) bad.push([wk, m[1], m[2]]); }
    ok("40 weeks of " + nm + ": Once more never asks one of the first box's questions again, and asks nothing twice", seen === 40 && bad.length === 0, [seen, bad[0]]); });
}

console.log("(c) Ratios and percents");
[["sam", "7", R7, "prop", "proportion"], ["tess", "8", R8, "rate", "unit rate"]].forEach(([kid, g, rows, kind, word]) => {
  const c = ctxFor(kid, g, rows), o = NB.generate(kid, c), o0 = NB0.generate(kid, c), p = page(o, "Ratios and percents"), p0 = page(o0, "Ratios and percents");
  ok(g + "th: before, two boxes floating on the sheet", count(p0, 'class="rpn-box"') === 2 && p0.indexOf("mf-") < 0 && /justify-content:space-evenly;">\n  <div class="rpn-box"/.test(p0));
  const own0 = p0.slice(p0.indexOf('  <div class="rpn-box"'), p0.lastIndexOf(FOOT));
  ok(g + "th: the two boxes from the cards are the same boxes, first on the page, from the top", p.indexOf(own0) > 0 && p.indexOf(own0) < p.indexOf("mf-slot") && /justify-content:flex-start;">\n  <div class="rpn-box"/.test(p) && new RegExp(word).test(text(own0)));
  ok(g + "th: two boxes already: no Once more box", p.indexOf("mf-again") < 0 && count(p, 'class="rpn-box') === 2);
  ok(g + "th: Now you (this kind's own two lines) and Show how you know", count(p, 'class="mf-cell" data-k="' + kind + '"') === 2 && count(p, 'class="ff-box mf-now"') === 1 && count(p, 'class="ff-box mf-show"') === 1);
  const gd = guideOf(o, "Ratios and percents — only");
  ok(g + "th: the grown-up's page keeps its answers and gets the line on the new boxes, with no Once more line", /Answers, box by box: \(1\) /.test(gd) && gd.indexOf("Once more box") < 0 && /The ✍️ Now you and 📝 Show how you know boxes/.test(gd));
  ok(g + "th: nothing added is a card's back", rows.every((r) => text(p.slice(p.indexOf("mf-slot"))).indexOf(r[2]) < 0));
});
{
  // two different kinds on the page: one line for each kind
  const rows = R7.concat([["Ratios and Percents", "What is a unit rate?", "The rate for just 1", "review"]]), o = NB.generate("sam", ctxFor("sam", "7", rows)), p = page(o, "Ratios and percents");
  const ks = []; p.replace(/class="mf-cell" data-k="([a-z0-9]+)" data-i="(\d)"/g, (m, k, i) => { ks.push(k + i); return m; });
  ok("two kinds of box on the page: a line of the child's own for the first, a real thing to find for the second", count(p, 'class="rpn-box') >= 2 && (count(p, 'class="rpn-box') > 2 ? ks.length === 0 : ks.length === 2 && ks[0].slice(0, -1) !== ks[1].slice(0, -1) && /0$/.test(ks[0]) && /1$/.test(ks[1])), [count(p, 'class="rpn-box'), ks]);
}

console.log("(d) every kind has its row");
{
  const arr = (name) => JSON.parse((new RegExp("var " + name + " = (\\[[^\\]]+\\]);").exec(SRC) || [0, "[]"])[1]);
  const rowsOf = (from, to) => { const r = {}; BLK.slice(BLK.indexOf(from), BLK.indexOf(to)).replace(/\n    ([a-z0-9]+): \["([^"]+)", "([^"]+)"\]/g, (x, k, a, b) => { r[k] = [a, b]; return x; }); return r; };
  const rk = arr("RPN_KINDS").concat(arr("RP78_KINDS")), bk = arr("BFN_KINDS").concat(arr("ALN_KINDS")), RR = rowsOf("var MF_RPN = {", "var MF_BFN = {"), BR = rowsOf("var MF_BFN = {", "var MF_SHOW_MIN");
  ok("every kind of Ratios and percents box has a row (" + rk.length + ")", rk.length === 19 && rk.every((k) => RR[k]) && Object.keys(RR).every((k) => rk.indexOf(k) >= 0), rk.filter((k) => !RR[k]));
  ok("every kind of Before algebra box has a row (" + bk.length + ")", bk.length === 28 && bk.every((k) => BR[k]) && Object.keys(BR).every((k) => bk.indexOf(k) >= 0), bk.filter((k) => !BR[k]));
  const all = Object.keys(RR).map((k) => RR[k]).concat(Object.keys(BR).map((k) => BR[k]));
  ok("the first line of a row is the child's own work, the second a thing to find, do or tell", all.every((r) => /^(Write|Make|Draw|Choose) /.test(r[0]) && /your own|you notice/.test(r[0]) && r[0].length > 40 && r[1].length > 40 && r[0].length < 175 && r[1].length < 175), all.filter((r) => !(/^(Write|Make|Draw|Choose) /.test(r[0]) && /your own|you notice/.test(r[0]) && r[0].length < 175 && r[1].length < 175)));
  ok("plain words, and no angle bracket or quote that could break the page", all.every((r) => !/[<>"&]/.test(r[0] + r[1])));
}

console.log("(e) left alone");
{
  // three boxes on each page: as before
  const many = R7.concat([["Ratios and Percents", "What is a unit rate?", "", "review"], ["Ratios and Percents", "What does percent mean?", "", "review"]], A7, [["Algebra Steps", "Which two whole numbers is \u221a20 between?", "", "review"], ["Before Algebra", "Solve x + 3 = 7", "", "review"]]);
  const c3 = ctxFor("sam", "7", many), t3 = NB.generate("sam", c3), t0 = NB0.generate("sam", c3);
  ok("a Ratios and percents page with three boxes prints byte for byte as before, guide and all", count(page(t3, "Ratios and percents"), 'class="rpn-box"') === 3 && page(t3, "Ratios and percents") === page(t0, "Ratios and percents"), count(page(t3, "Ratios and percents"), 'class="rpn-box"'));
  const b3 = count(page(t0, "Before algebra"), 'class="bfn-box"');
  ok("a Before algebra page with three boxes prints byte for byte as before", b3 === 3 ? page(t3, "Before algebra") === page(t0, "Before algebra") && t3.parent === t0.parent : false, b3);
  const ALL = R7.concat(A7, R8, A8);
  [["nora", "5", "5th–6th"], ["bea", "4", "3rd–4th"], ["ann", "2", "1st–2nd"]].forEach(([kid, g, nm]) => { const c = ctxFor(kid, g, ALL), a = NB.generate(kid, c), b = NB0.generate(kid, c);
    ok("the " + nm + " grade library notebook with the same cards: byte for byte", a.student === b.student && a.parent === b.parent && a.student.indexOf("mf-") < 0 && a.student.length > 5000); });
  ["lincoln", "ellis", "lucy", "julian"].forEach((kid) => { const c = ctxFor(kid, "", ALL, { kidName: undefined }), a = NB.generate(kid, c), b = NB0.generate(kid, c);
    ok(kid + "'s own notebook with the same cards: byte for byte", !!a && a.student === b.student && a.parent === b.parent && a.student.indexOf("mf-") < 0 && a.student.length > 5000); });
  const none = ctxFor("sam", "7", [["Science", "matter", "anything that has mass and takes up space"]]), a = NB.generate("sam", none), b = NB0.generate("sam", none);
  ok("a 7th grader with none of these cards: byte for byte", a.student === b.student && a.parent === b.parent);
  const c7 = ctxFor("sam", "7", ALL), x = NB.generate("sam", c7), y = NB0.generate("sam", c7), cutPages = (o) => pagesOf(o.student).filter((p) => p.name !== "Before algebra" && p.name !== "Ratios and percents").map((p) => p.html).join("");
  ok("in the 7th–8th notebook every other page is byte for byte as before", cutPages(x) === cutPages(y) && cutPages(x).length > 5000);
  ok("building a 7th–8th notebook leaves nothing switched on for the next notebook", (() => { NB.generate("sam", c7); const z = NB.generate("nora", ctxFor("nora", "5", ALL)); return z.student === NB0.generate("nora", ctxFor("nora", "5", ALL)).student; })());
  const noFF = require("./test_fixtures/first_fill_out.js").nb(SRC); let loaded = null; try { loaded = load(noFF); } catch (e) { loaded = null; }
  ok("with the earlier fill block cut out the file still loads, and the pages print as before", !!loaded && page(loaded.generate("sam", ctxFor("sam", "7", A7)), "Before algebra").indexOf("mf-") < 0);
}

console.log("(f) pages a day");
{
  const ALL = R7.concat(A7), c = ctxFor("sam", "7", ALL, { pageTurns: { on: true, perDay: 5 } }), o = NB.generate("sam", c), o0 = NB0.generate("sam", c), pg = pagesOf(o.student);
  ok("each of the two pages is one sheet, on a day, as before", ["Ratios and percents", "Before algebra"].every((n) => pg.filter((p) => p.name === n).length === 1 && DAYS.indexOf(o.pageTurns.days[n]) >= 0 && o.pageTurns.days[n] === o0.pageTurns.days[n]), o.pageTurns.days);
  ok("the same number of sheets, and nothing waits that did not wait before", pg.length === pagesOf(o0.student).length && o.pageTurns.waiting.join("|") === o0.pageTurns.waiting.join("|") && !o.pageTurns.shared, [o.pageTurns.waiting, o0.pageTurns.waiting]);
  const paper = NB.generate("sam", Object.assign({}, c, { nbPageTags: false }));
  ok("paper and the tablet copy carry the same added boxes", count(paper.student, "mf-now") === count(o.student, "mf-now") && count(paper.student, "mf-again") === count(o.student, "mf-again") && count(o.student, "mf-again") === 1 && !/data-nb-/.test(paper.student));
}

(async () => {
  console.log("(g) in a browser");
  let chromium = null; try { if (!process.env.NO_CHROME) chromium = require("playwright").chromium; } catch (e) { chromium = null; }
  if (!chromium) { console.log("  skip - no browser here (Playwright missing or NO_CHROME set)"); return done(); }
  let b = null;
  try {
    b = await chromium.launch();
    for (const s of [["sam", "7", R7.concat(A7)], ["tess", "8", R8.concat(A8)]]) {
      const o = NB.generate(s[0], ctxFor(s[0], s[1], s[2])), pg = await b.newPage({ viewport: { width: 1000, height: 1200 } });
      await pg.setContent(o.student.replace(/<link [^>]*fonts\.googleapis[^>]*>/g, ""), { waitUntil: "load" });
      const res = await pg.evaluate(() => Array.prototype.slice.call(document.querySelectorAll('.page[data-nb-name="Ratios and percents"], .page[data-nb-name="Before algebra"]')).map((p) => {
        const body = p.querySelector(".body"), lim = body.getBoundingClientRect().bottom - parseFloat(getComputedStyle(body).paddingBottom), out = { name: p.getAttribute("data-nb-name"), off: [], last: 0, lines: 0, work: 999, shown: 0 };
        Array.prototype.slice.call(body.querySelectorAll(".rpn-box,.bfn-box,.ff-box")).forEach((e) => { const r = e.getBoundingClientRect(); if (!r.height) return; out.shown++; if (r.bottom > lim + 0.5 || e.scrollHeight > e.clientHeight + 2) out.off.push(e.className); if (r.bottom > out.last) out.last = r.bottom; });
        const sh = p.querySelector(".mf-show"); if (sh && sh.getBoundingClientRect().height) { const box = sh.querySelector(".ff-line").parentElement.getBoundingClientRect(); out.lines = Array.prototype.slice.call(sh.querySelectorAll(".ff-line")).filter((l) => l.getBoundingClientRect().bottom <= box.bottom + 0.5).length; }
        Array.prototype.slice.call(p.querySelectorAll(".mf-cell")).forEach((cell) => { const h = cell.lastElementChild.getBoundingClientRect().height; if (h < out.work) out.work = h; });
        out.blank = Math.round(lim - out.last); return out; }));
      ok(s[1] + "th grade: both pages are there, every box shows, and none runs off the sheet or is cut", res.length === 2 && res.every((r) => !r.off.length && r.shown === 4), res);
      ok(s[1] + "th grade: both pages reach the foot of the sheet", res.every((r) => r.blank < 12), res.map((r) => [r.name, r.blank]));
      ok(s[1] + "th grade: room to work (each Now you box at least 90 px tall) and at least three whole lines to write the steps on", res.every((r) => r.work >= 90 && r.lines >= 3), res.map((r) => [r.name, Math.round(r.work), r.lines]));
      await pg.close();
    }
  } catch (e) { ok("the browser part ran", false, String(e && e.message)); }
  if (b) await b.close();
  done();
})();
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

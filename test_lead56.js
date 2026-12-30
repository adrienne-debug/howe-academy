// 🧩 LEAD56 — the Before algebra page shows in a 5th or 6th grader's first week of a stage (Adrienne 2026-12-28, told "5th
// and 6th have a small gap too. A new child's Before algebra page doesn't show up in week one, the same thing we fixed for
// 8th grade": "Yes, fix 5th and 6th"). Made-up children only.
// Run: node test_lead56.js
//  (a) the marks: one block right after MATHLEAD, dated, with her words; no DOM, no Firebase; the fixture cuts exactly it
//  (g) the fill (her "Yes, fill it out"): a 5th–6th Before algebra page with one or two boxes is a full sheet, from the
//      7th–8th block's own rows; three boxes, the Ratios page and every other band are left alone
//  (b) a new 5th grader (the start button's real first two cards): no Before algebra page before, one now, from the
//      stage's own first kind of box; nothing else in the notebook changes
//  (c) a made-up 5th and 6th grader started at each of the unit's 17 stages (the real first two cards, read from
//      index.html): the page prints, with that stage's own kind and no other; a page that printed before is byte for byte
//  (d) a page that printed before is built exactly as before; the opening cards never change it
//  (e) left alone: every other band and her own four children's notebooks, byte for byte
//  (f) in a browser (skipped without Playwright or with NO_CHROME=1): nothing runs off the sheet, at any stage start
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLD = require("./test_fixtures/lead56_out.js").nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const A0 = SRC.indexOf("  // LEAD56_START"), A1 = SRC.indexOf("  // LEAD56_END\n"), BLK = SRC.slice(A0, A1), FLAT = BLK.replace(/\n\s*\/\/\s*/g, " ");
ok("one marked block, right after MATHLEAD", A0 > 0 && A1 > A0 && SRC.indexOf("  // LEAD56_START", A0 + 5) < 0 && SRC.slice(0, A0).endsWith("  // MATHLEAD_END\n"));
ok("dated, with her words", /Adrienne 2026-12-28/.test(BLK) && /Yes, fill it out/.test(FLAT) && /looks bare/.test(FLAT) && /Yes, fix 5th and 6th/.test(FLAT) && /doesn't show up in week one/.test(FLAT) && /2026-12-18/.test(BLK));
ok("no DOM, no Firebase, no window, no storage", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("the fixture takes out exactly the block, and nothing outside it names its pieces", OLD.length === SRC.length - BLK.length - "  // LEAD56_END\n".length && !/\bld56(Lead|Kind|On)\b|LD56_(LEAD|BANDS)|LEAD56/.test(OLD));
ok("the 7th–8th block's fixture takes this block out first", ["math_lead_out", "math_fill_out", "before_algebra_out"].every((f) => require("./test_fixtures/" + f + ".js").nb(SRC).indexOf("LEAD56") < 0));
ok("the forbidden emoji is not in the block, and no child's or family's name is in its code", BLK.indexOf("\u{1F500}") < 0 && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code(BLK)));

const TYPES = { sam: "lib78", tess: "lib78", nora: "lib56", finn: "lib56", bea: "lib34", ann: "lib12" };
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
const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const count = (h, s) => h.split(s).length - 1;
const NAME = "Before algebra";
const kindsOn = (p) => { const k = []; p.replace(/class="mf-cell" data-k="([a-z0-9]+)"/g, (m, x) => { if (k.indexOf(x) < 0) k.push(x); return m; }); return k; };
// the page's own boxes as the old page printed them (from the first box to the end of the last), to find inside the filled page
const own = (p0) => p0.slice(p0.indexOf('  <div class="bfn-box"'), p0.lastIndexOf('</div>\n</div>\n<div style="flex-shrink:0;border-top:'));
const keeps = (p, p0) => own(p0).length > 200 && p.indexOf(own(p0)) > 0;
// the words each kind of box opens with (the page's own box labels), to tell which kind a page holds
const SAYS = { pat: /go on with each pattern|two numbers are missing in each pattern/, io: /use the rule to fill in each table|find the rule for each table/, ord: /Parentheses first, then multiply and divide/, exp: /exponent|power/i, wnum: /with numbers/i,
  grid: /write the ordered pair for each point: across first, then up/, val: /value|when/i, like: /like terms/i, eq: /solve each equation: find the number the letter stands for/, rule: /rule|table/i,
  sqn: /square/i, like2: /put the like terms together\. Watch the signs/, eq2: /solve each equation in two steps/, ineq2: /draw it on the number line/, exm: /one power/i, sci: /in scientific notation/, irr: /write R under each rational number/ };

// a brand-new 5th grader's first two Before algebra cards (what the 🌱 start button gives on day one: stage 3)
const B5 = [["Before Algebra", "No parentheses: do you add first or multiply first?", "Multiply first"], ["Before Algebra", "What do you do first when a problem has parentheses?", "The part inside the parentheses"]];
ok("the made-up child's cards are cards of the starter unit", B5.every((r) => HTML.indexOf(r[1]) > 0));

console.log("(b) a new 5th grader");
{
  const c = ctxFor("nora", "5", B5), o = NB.generate("nora", c), o0 = NB0.generate("nora", c), p = page(o, NAME);
  ok("before: no Before algebra page at all", page(o0, NAME) === "" && o0.parent.indexOf("Before algebra — only") < 0);
  ok("now: one page, with two boxes of the stage's own first kind (order of operations)", pagesOf(o.student).filter((x) => x.name === NAME).length === 1 && count(p, 'class="bfn-box"') === 2 && /work each one out\. Parentheses first, then multiply and divide/.test(text(p)) && /one step at a time: underline what you do first/.test(text(p)));
  ok("the grown-up's page has its answers, box by box, and the line on the new boxes", /Before algebra — only[^<]*Answers, box by box: \(1\) [^<]*\(2\) [^<]*The ✍️ Now you and 📝 Show how you know boxes/.test(text(o.parent)));
  ok("nothing on the page is a card's back", B5.every((r) => text(p).indexOf(r[2]) < 0));
  ok("it is a full sheet: Now you (this kind's two lines) and Show how you know", kindsOn(p).join() === "ord" && count(p, 'class="ff-box mf-now"') === 1 && count(p, 'class="ff-box mf-show"') === 1 && p.indexOf("mf-again") < 0);
  const strip = (x) => x.html.replace(/<div class="page-label">[^<]*<\/div>\s*$/, "");
  ok("every other page is byte for byte as before, and the same week builds the same page twice", pagesOf(o.student).filter((x) => x.name !== NAME).map(strip).join("") === pagesOf(o0.student).map(strip).join("") && page(NB.generate("nora", c), NAME) === p);
  const pt = Object.assign({}, c, { pageTurns: { on: true, perDay: 5 } }), a = NB.generate("nora", pt);
  ok("pages a day: the page has a day or waits its turn like any weekly page", DAYS.indexOf(a.pageTurns.days[NAME]) >= 0 || a.pageTurns.waiting.indexOf(NAME) >= 0, a.pageTurns);
  const wk = [2, 3, 4].map((n) => page(NB.generate("nora", ctxFor("nora", "5", B5, { weekNum: "week" + n })), NAME));
  ok("a child still on the opening cards the next weeks gets the page again, with new numbers", wk.every((x) => x && count(x, 'class="bfn-box"') === 2) && text(wk[0]) !== text(p).replace("Week 1", "Week 2"));
}

console.log("(c) a child started at each stage");
(async () => {
  // the unit's real cards, stage by stage, from index.html (the 7th–8th start test's own boot)
  const T78 = fs.readFileSync(path.join(__dirname, "test_grade78.js"), "utf8");
  const boot = new Function("fs", "path", "require", "__dirname", T78.slice(T78.indexOf("const T56 ="), T78.indexOf('const A = "// GRADE78_START"')) + "\nreturn boot;")(fs, path, require, __dirname);
  const W = boot(HTML), u = W.STARTER_UNITS.before_algebra_path();
  const WANT = { 1: "pat", 2: "io", 3: "ord", 4: "exp", 5: "wnum", 6: "grid", 7: "val", 8: "like", 9: "eq", 10: "rule", 11: "sqn", 12: "like2", 13: "eq2", 14: "ineq2", 15: "exm", 16: "sci", 17: "irr" };
  const stageCards = (n) => W._ustCards(u, Number(n)).filter((c) => c._dk !== "Math Facts");
  ok("the unit has these 17 stages", (u.stages || []).map((s) => Number(s.n)).sort((a, b) => a - b).join() === Object.keys(WANT).join());
  let fixed = [], all = [];
  for (const [kid, g] of [["nora", "5"], ["finn", "6"]]) { const bad = [];
    Object.keys(WANT).forEach((n) => { const rows = stageCards(n).slice(0, 2).map((c) => [c._dk, c.name, "x"]), c = ctxFor(kid, g, rows);
      const p = page(NB.generate(kid, c), NAME), p0 = page(NB0.generate(kid, c), NAME), bx = count(p, 'class="bfn-box"'), t = text(p);
      if (!p0 && g === "5") fixed.push(Number(n));
      if (!p || bx < 1 || bx > 3 || !SAYS[WANT[n]].test(t) || kindsOn(p).join() !== WANT[n] || (p0 && !keeps(p, p0)) || count(p, 'class="ff-box mf-now"') !== 1 || count(p, 'class="ff-box mf-show"') !== 1) bad.push([n, rows.map((r) => r[1]), bx, !!p0, kindsOn(p)]);
      // a page the opening cards brought in holds that stage's kind and no other stage's
      if (!p0 && p) Object.keys(WANT).forEach((m) => { if (m !== n && ["ord", "grid", "eq", "like2", "eq2", "ineq2", "sci", "irr"].indexOf(WANT[m]) >= 0 && WANT[m] !== WANT[n] && SAYS[WANT[m]].test(t)) bad.push([n, "also", WANT[m]]); });
      all.push([kid, g, n, rows]); });
    ok("a " + g + "th grader started at any of the 17 stages with its first two cards: the page prints with that stage's own kind, as a full sheet, and a page that printed before keeps its own boxes", bad.length === 0, bad); }
  ok("the opening cards brought a page in at stages 3, 6 and 9 (and the later stages a child can be started at), and only where there was none", [3, 6, 9].every((n) => fixed.indexOf(n) >= 0) && [1, 2, 4, 5, 7, 8, 10].every((n) => fixed.indexOf(n) < 0), fixed);
  // every opening card of stages 3, 6 and 9 (up to the first worked card), held alone, reads as that stage's kind
  { const bad = []; let seen = 0; [3, 6, 9].forEach((n) => { const cs = stageCards(n); for (let i = 0; i < cs.length; i++) { const c = ctxFor("nora", "5", [[cs[i]._dk, cs[i].name, "x"]]);
      if (page(NB0.generate("nora", c), NAME)) break;   // the first worked card: the opening cards end here
      seen++; const p = page(NB.generate("nora", c), NAME); if (!p || !SAYS[WANT[n]].test(text(p))) bad.push([n, cs[i].name]); } });
    ok("each opening card of stages 3, 6 and 9, held alone, reads as its stage's kind (" + seen + " cards)", bad.length === 0 && seen >= 15, bad); }
  // every table row reads a real card
  { const rows = []; BLK.replace(/\["([a-z0-9]+)", \/(.+)\/\]/g, (x, k, re) => { rows.push([k, new RegExp(re)]); return x; });
    const names = []; [3, 6, 9].forEach((n) => stageCards(n).forEach((c) => names.push(c.name)));
    ok("three rows, and each reads at least three real cards of the unit", rows.length === 3 && rows.every((r) => names.filter((nm) => r[1].test(nm)).length >= 3), rows.map((r) => [r[0], names.filter((nm) => r[1].test(nm)).length])); }

  console.log("(d) a page that printed before is as before");
  {
    // a worked card beside the opening cards: the first try finds it, so the opening cards are never read
    const rows = [["Coordinate Grid", "What is an ordered pair?", "x"], ["Before Algebra", "What is an equation?", "x"], ["Before Algebra", "Write it with numbers: double 9, then add 1", "2 × 9 + 1", "review"]], c = ctxFor("nora", "5", rows);
    const p = page(NB.generate("nora", c), NAME), p0 = page(NB0.generate("nora", c), NAME);
    ok("a child who also holds a worked card: the page keeps the old page's own boxes, the opening cards add no box and no kind", !!p0 && keeps(p, p0) && kindsOn(p).join() === "wnum" && !SAYS.grid.test(text(p)) && !SAYS.eq.test(text(p)));
    const six = [["Before Algebra", "What is x + 9 when x = 6?", "15"], ["Before Algebra", "What is n − 4 when n = 13?", "9"]], c6 = ctxFor("finn", "6", six), a = NB.generate("finn", c6), b = NB0.generate("finn", c6);
    const strip = (x) => x.html.replace(/<div class="page-label">[^<]*<\/div>\s*$/, ""), rest = (o) => pagesOf(o.student).filter((x) => x.name !== NAME).map(strip).join("");
    ok("a new 6th grader (stage 7, which opens with a worked card): the page keeps its own boxes, and every other page is byte for byte", keeps(page(a, NAME), page(b, NAME)) && rest(a) === rest(b) && rest(a).length > 5000);
    ok("a parked card brings no page", page(NB.generate("nora", ctxFor("nora", "5", [["Before Algebra", "What is the order of operations?", "x", "parked"]])), NAME) === "");
    ok("a card of another deck with the same words brings no page", page(NB.generate("nora", ctxFor("nora", "5", [["Math Facts", "What is the order of operations?", "x"], ["Language Arts", "What is an equation?", "x"]])), NAME) === "");
  }

  console.log("(e) left alone");
  {
    const ALL = B5.concat([["Coordinate Grid", "What is an ordered pair?", "x"], ["Before Algebra", "What is an equation?", "x"], ["Algebra Steps", "What are like terms?", "x"], ["Algebra Steps", "What is scientific notation?", "x"]]);
    [["bea", "4", "3rd–4th"], ["ann", "2", "1st–2nd"]].forEach(([kid, g, nm]) => { const c = ctxFor(kid, g, ALL), a = NB.generate(kid, c), b = NB0.generate(kid, c);
      ok("the " + nm + " grade library notebook with the same cards: byte for byte", a.student === b.student && a.parent === b.parent && a.student.length > 5000); });
    { const c = ctxFor("tess", "8", ALL), a = NB.generate("tess", c), b = NB0.generate("tess", c);
      ok("the 7th–8th grade library notebook with the same cards: byte for byte", a.student === b.student && a.parent === b.parent && a.student.length > 5000); }
    ["lincoln", "ellis", "lucy", "julian"].forEach((kid) => { const c = ctxFor(kid, "", ALL, { kidName: undefined }), a = NB.generate(kid, c), b = NB0.generate(kid, c);
      ok(kid + "'s own notebook with the same cards: byte for byte", !!a && a.student === b.student && a.parent === b.parent && a.student.length > 5000); });
    // and with a fuller set of cards of this unit, as an older child of hers might hold
    const FULL = ALL.concat([["Before Algebra", "Solve x + 3 = 7", "4", "review"], ["Patterns and Rules", "What comes next: 2, 5, 8, 11?", "14", "review"], ["Before Algebra", "2 + 3 × 5", "17"], ["Coordinate Grid", "Where is the frog on the grid?", "(2, 3)"], ["Algebra Steps", "Is 16 a square number?", "Yes"]]);
    ["lincoln", "ellis", "lucy", "julian"].forEach((kid) => { const bad = []; for (let wk = 1; wk <= 6; wk++) { const c = ctxFor(kid, "", FULL, { kidName: undefined, weekNum: "week" + wk }), a = NB.generate(kid, c), b = NB0.generate(kid, c); if (!a || a.student !== b.student || a.parent !== b.parent) bad.push(wk); }
      ok(kid + "'s own notebook with worked cards of this unit too, six weeks: byte for byte", bad.length === 0, bad); });
    NB.generate("nora", ctxFor("nora", "5", ALL)); const z = NB.generate("bea", ctxFor("bea", "4", ALL));
    ok("building a 5th–6th notebook leaves nothing switched on for the next notebook", z.student === NB0.generate("bea", ctxFor("bea", "4", ALL)).student);
    const noML = SRC.replace(/  \/\/ MATHLEAD_START[\s\S]*?  \/\/ MATHLEAD_END\n/, ""); let ld = null; try { ld = load(noML); } catch (e) { ld = null; }
    ok("with the 7th–8th block cut out the file still loads, and stages 3, 6 and 9 still print", !!ld && noML.length < SRC.length && !!page(ld.generate("nora", ctxFor("nora", "5", B5)), NAME));
    const noFF = require("./test_fixtures/first_fill_out.js").nb(SRC); let lf = null; try { lf = load(noFF); } catch (e) { lf = null; }
    ok("with the earlier fill block cut out the file still loads and adds no page", !!lf && page(lf.generate("nora", ctxFor("nora", "5", B5)), NAME) === "");
  }

  console.log("(g) the fill");
  {
    const noFill = SRC.replace(/  \/\/ the fill: the 7th–8th block's own wrapped page[\s\S]*?\n  \}\)\(\);\n(?=  \/\/ LEAD56_END)/, ""), NBP = load(noFill);
    ok("the fill is one piece at the foot of the block", noFill.length < SRC.length && noFill.indexOf("MF_BANDS[b]") < 0);
    const one = ctxFor("nora", "5", [["Before Algebra", "Write it with numbers: double 9, then add 1", "2 × 9 + 1"]]), p1 = page(NB.generate("nora", one), NAME), q1 = page(NBP.generate("nora", one), NAME);
    ok("a page with one box: the same box, then Once more with new numbers, Now you and Show how you know", count(q1, 'class="bfn-box') === 1 && q1.indexOf("mf-") < 0 && keeps(p1, q1) && count(p1, "mf-again") === 1 && /Once more, with new numbers/.test(text(p1)) && count(p1, 'class="ff-box mf-now"') === 1 && count(p1, 'class="ff-box mf-show"') === 1);
    ok("the Once more box's answers are on the grown-up's page", /Once more box: [^<]+\./.test(text(NB.generate("nora", one).parent)));
    const three = ctxFor("nora", "5", [["Before Algebra", "2 + 3 × 5", "17"], ["Before Algebra", "What does 5³ mean?", "5 × 5 × 5"], ["Coordinate Grid", "Where is the frog on the grid?", "(2, 3)"]]), a3 = NB.generate("nora", three), b3 = NB0.generate("nora", three);
    ok("a page with three boxes prints byte for byte as before", count(page(b3, NAME), 'class="bfn-box"') === 3 && a3.student === b3.student && a3.parent === b3.parent);
    const rat = ctxFor("finn", "6", [["Ratios and Percents", "What is a ratio?", "x"], ["Ratios and Percents", "What is a unit rate?", "x"]]), ar = NB.generate("finn", rat), br = NB0.generate("finn", rat);
    ok("the 5th–6th Ratios and percents page is byte for byte as before (only the Before algebra page is filled)", ar.student === br.student && ar.parent === br.parent && page(ar, "Ratios and percents").length > 500 && page(ar, "Ratios and percents").indexOf("mf-") < 0, pagesOf(ar.student).map((x) => x.name));
    const rows = {}; SRC.slice(SRC.indexOf("var MF_BFN = {"), SRC.indexOf("var MF_SHOW_MIN")).replace(/\n    ([a-z0-9]+): \["/g, (x, k) => { rows[k] = 1; return x; });
    ok("every kind a 5th or 6th grader's page can hold has its row in the 7th–8th block's table", Object.keys(WANT).map((n) => WANT[n]).concat(["grid4", "dist", "ineq", "wexp"]).every((k) => rows[k]), Object.keys(rows));
    const pt = (nb) => nb.generate("nora", ctxFor("nora", "5", B5, { pageTurns: { on: true, perDay: 5 } })).pageTurns;
    ok("pages a day: the filled page has a day or waits its turn", DAYS.indexOf(pt(NB).days[NAME]) >= 0 || pt(NB).waiting.indexOf(NAME) >= 0);
  }

  console.log("(f) in a browser");
  let chromium = null; try { if (!process.env.NO_CHROME) chromium = require("playwright").chromium; } catch (e) { chromium = null; }
  if (!chromium) { console.log("  skip - no browser here (Playwright missing or NO_CHROME set)"); return done(); }
  let b = null;
  try {
    b = await chromium.launch();
    const pg = await b.newPage({ viewport: { width: 1000, height: 1200 } }), bad = []; let n = 0;
    for (const [kid, g, st, rows] of all) for (const wk of [1, 2]) {
      const o = NB.generate(kid, ctxFor(kid, g, rows, { weekNum: "week" + wk })), p = page(o, NAME); if (!p) { bad.push([g, st, wk, "no page"]); continue; }
      await pg.setContent(o.student.slice(0, o.student.indexOf('<div class="page"')).replace(/<link [^>]*fonts\.googleapis[^>]*>/g, "") + p, { waitUntil: "load" });
      const r = await pg.evaluate(() => { const p = document.querySelector(".page"), body = p.querySelector(".body") || p, lim = body.getBoundingClientRect().bottom - parseFloat(getComputedStyle(body).paddingBottom), out = { off: [], shown: 0, w: p.scrollWidth - p.clientWidth };
        out.own = p.querySelectorAll(".bfn-box").length; out.last = 0;
        Array.prototype.slice.call(p.querySelectorAll(".bfn-box,.ff-box")).forEach((e) => { const r = e.getBoundingClientRect(); if (!r.height) return; out.shown++; if (r.bottom > lim + 0.5 || e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2) out.off.push(e.className + " " + Math.round(r.bottom - lim)); if (r.bottom > out.last) out.last = r.bottom; }); out.blank = Math.round(lim - out.last); return out; });
      n++; if (r.off.length || r.shown < r.own + 1 || r.w > 2 || r.blank > 40) bad.push([g, st, wk, r]);
    }
    ok("every stage start, 5th and 6th, two weeks (" + n + " pages): every one of the page's own boxes shows with at least one added box, none runs off the sheet or is cut, and the page is filled to the foot", n === 68 && bad.length === 0, bad);
    await pg.close();
  } catch (e) { ok("the browser part ran", false, String(e && e.message)); }
  if (b) await b.close();
  done();
})();
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

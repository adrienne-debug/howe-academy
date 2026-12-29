// 📈 MATHLEAD — a math page shows in the first week of a stage (Adrienne 2026-12-28, told the 8th grade Lines and functions
// page "doesn't show until week two" and "the fix brings it into week one": "Yes, fix both"). Made-up children only.
// Run: node test_math_lead.js
//  (a) the marks: one block right after MATHFILL, dated, with her words; no DOM, no Firebase; the fixture cuts exactly it
//  (b) a new 8th grader: no Lines and functions page before, a full one now, from the stage's own first kind of box
//  (c) a child started at each stage of the two units (the real first two cards, read from index.html): the page prints,
//      with that stage's own kind and no other
//  (d) a page that printed before is built exactly as before; the opening cards never change it
//  (e) every Lines and functions kind has its row
//  (f) left alone: every other band and her own four children's notebooks, byte for byte
//  (g) in a browser (skipped without Playwright or with NO_CHROME=1): nothing runs off the sheet
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const SRC = require("./test_fixtures/lead56_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")) /* 🧩 LEAD56 (2026-12-28, test_lead56.js) reads this block's opening-card rows by name from its own block right after: taken out first */, HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLD = require("./test_fixtures/math_lead_out.js").nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const A0 = SRC.indexOf("  // MATHLEAD_START"), A1 = SRC.indexOf("  // MATHLEAD_END\n"), BLK = SRC.slice(A0, A1), FLAT = BLK.replace(/\n\s*\/\/\s*/g, " ");
ok("one marked block, right after MATHFILL", A0 > 0 && A1 > A0 && SRC.indexOf("  // MATHLEAD_START", A0 + 5) < 0 && SRC.slice(0, A0).endsWith("  // MATHFILL_END\n"));
ok("dated, with her words", /Adrienne 2026-12-28/.test(BLK) && /Yes, fix both/.test(FLAT) && /doesn't show until week two/.test(FLAT) && /the fix brings it into week one/.test(FLAT) && /2026-12-18/.test(BLK));
ok("no DOM, no Firebase, no window, no storage", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("the fixture takes out exactly the block, and nothing outside it names its pieces", OLD.length === SRC.length - BLK.length - "  // MATHLEAD_END\n".length && !/\bml(Lead|Kind|Week)\b|ML_(LEAD|LFN)|MATHLEAD/.test(OLD));
ok("the fill block's fixture takes this block out first", require("./test_fixtures/math_fill_out.js").nb(SRC).indexOf("MATHLEAD") < 0 && require("./test_fixtures/lines_functions_out.js").nb(SRC).indexOf("MATHLEAD") < 0);
ok("the forbidden emoji is not in the block, and no child's or family's name is in its code", BLK.indexOf("\u{1F500}") < 0 && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code(BLK)));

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
const kindsOn = (p) => { const k = []; p.replace(/class="mf-cell" data-k="([a-z0-9]+)"/g, (m, x) => { if (k.indexOf(x) < 0) k.push(x); return m; }); return k; };

// a brand-new 8th grader's first two Lines and functions cards (what the 🌱 start button gives on day one)
const L8 = [["Slope and Lines", "What is a rate of change?", "How much one amount changes each time the other goes up by 1"], ["Slope and Lines", "What is a constant rate of change?", "The same change every time: steady"]];
ok("the made-up child's cards are cards of the starter unit", L8.every((r) => HTML.indexOf(r[1]) > 0));

console.log("(b) a new 8th grader");
{
  const c = ctxFor("tess", "8", L8), o = NB.generate("tess", c), o0 = NB0.generate("tess", c), p = page(o, "Lines and functions");
  ok("before: no Lines and functions page at all", page(o0, "Lines and functions") === "" && o0.parent.indexOf("Lines and functions — only") < 0);
  ok("now: one page, with two boxes of the stage's own first kind (rate of change)", pagesOf(o.student).filter((x) => x.name === "Lines and functions").length === 1 && count(p, 'class="lfn-box') === 2 && /find the rate of change for each table/.test(text(p)) && /is the change steady\?/.test(text(p)));
  ok("it is a full sheet: Now you (this kind's two lines) and Show how you know", kindsOn(p).join() === "rate" && count(p, 'class="ff-box mf-now"') === 1 && count(p, 'class="ff-box mf-show"') === 1 && p.indexOf("mf-again") < 0);
  ok("the grown-up's page has its answers and the line on the new boxes", /Lines and functions — only[^<]*Answers, box by box: \(1\) [^<]*\(2\) [^<]*The ✍️ Now you and 📝 Show how you know boxes/.test(text(o.parent)));
  ok("nothing on the page is a card's back", L8.every((r) => text(p).indexOf(r[2]) < 0));
  ok("every other page is byte for byte as before, and the same week builds the same page twice", pagesOf(o.student).filter((x) => x.name !== "Lines and functions").map((x) => x.html.replace(/<div class="page-label">[^<]*<\/div>\s*$/, "")).join("") === pagesOf(o0.student).map((x) => x.html.replace(/<div class="page-label">[^<]*<\/div>\s*$/, "")).join("") && page(NB.generate("tess", c), "Lines and functions") === p);
  const pt = Object.assign({}, c, { pageTurns: { on: true, perDay: 5 } }), a = NB.generate("tess", pt);
  ok("pages a day: the page has a day or waits its turn like any weekly page", DAYS.indexOf(a.pageTurns.days["Lines and functions"]) >= 0 || a.pageTurns.waiting.indexOf("Lines and functions") >= 0, a.pageTurns);
}

console.log("(c) a child started at each stage");
(async () => {
  // the units' real cards, stage by stage, from index.html (the 7th–8th start test's own boot)
  const T78 = fs.readFileSync(path.join(__dirname, "test_grade78.js"), "utf8");
  const boot = new Function("fs", "path", "require", "__dirname", T78.slice(T78.indexOf("const T56 ="), T78.indexOf('const A = "// GRADE78_START"')) + "\nreturn boot;")(fs, path, require, __dirname);
  const W = boot(HTML), WANT = { lines_functions_path: ["Lines and functions", { 1: "rate", 2: "slope", 3: "slope2", 4: "mxb", 5: "line", 6: "func", 7: "lin", 8: "eq2", 9: "nsol", 10: "sys" }],
    before_algebra_path: ["Before algebra", { 11: "sqn", 12: "like2", 13: "eq2", 14: "ineq2", 15: "exm", 16: "sci", 17: "irr" }] };
  let fixed = 0;
  Object.keys(WANT).forEach((id) => { const u = W.STARTER_UNITS[id](), name = WANT[id][0], want = WANT[id][1]; const bad = [];
    Object.keys(want).forEach((n) => { const cards = W._ustCards(u, Number(n)).filter((c) => c._dk !== "Math Facts"), rows = cards.slice(0, 2).map((c) => [c._dk, c.name, "x"]);
      const c = ctxFor("tess", "8", rows), p = page(NB.generate("tess", c), name), p0 = page(NB0.generate("tess", c), name);
      if (!p0) fixed++;
      if (!p || kindsOn(p).join() !== want[n] || (p0 && name === "Before algebra" && p0 !== p)) bad.push([n, rows.map((r) => r[1]), kindsOn(p), !!p0]);
      // and with every opening card of the stage held (up to the first worked card), still that kind alone
      const lead = cards.slice(0, 8).map((c) => [c._dk, c.name, "x"]), pl = page(NB.generate("tess", ctxFor("tess", "8", lead)), name), kl = kindsOn(pl);
      if (!pl || (kl.length && kl[0] !== want[n] && Object.keys(want).map((k) => want[k]).indexOf(kl[0]) < 0)) bad.push([n, "lead", kl]); });
    ok(name + ": started at any of its " + Object.keys(want).length + " stages with the first two cards, the page prints with that stage's own kind", bad.length === 0, bad); });
  ok("the opening cards brought a page in where there was none (" + fixed + " of 17 stage starts)", fixed >= 12, fixed);
  // every opening card the table reads is a real card, and reads as a kind of its own stage only
  { const bad = []; Object.keys(WANT).forEach((id) => { const u = W.STARTER_UNITS[id](), want = WANT[id][1]; (u.stages || []).forEach((st) => { const k0 = want[st.n]; if (!k0) return;
      W._ustCards(u, Number(st.n)).filter((c) => c._dk !== "Math Facts").slice(0, 2).forEach((c) => { const p = page(NB.generate("tess", ctxFor("tess", "8", [[c._dk, c.name, "x"]])), WANT[id][0]); if (!p || kindsOn(p).join() !== k0) bad.push([st.n, c.name, kindsOn(p)]); }); }); });
    ok("each of a stage's first two cards, held alone, reads as that stage's kind", bad.length === 0, bad); }

  console.log("(d) a page that printed before is as before");
  {
    // a worked card beside the opening cards: the first try finds it, so the opening cards are never read
    const rows = L8.concat([["Slope and Lines", "What is the slope of the line through (0, 0) and (2, 6)?", "3", "review"]]), c = ctxFor("tess", "8", rows);
    const p = page(NB.generate("tess", c), "Lines and functions"), kn = kindsOn(p);
    ok("a child who also holds a worked card: the page is built from that card's kind, the opening cards add no kind", !!p && kn.indexOf("rate") < 0 && kn.join() === "slope", kn);
    const only = ctxFor("tess", "8", [["Slope and Lines", "What is the rate of change: x is 0, 1, 2, 3 and y is 4, 7, 10, 13?", "3"]]);
    const noFill = require("./test_fixtures/math_fill_out.js").nb(SRC), NBP = load(noFill), strip = (h) => h.slice(h.indexOf('  <div class="lfn-box"'), h.indexOf('class="ff-slot mf-slot"') > 0 ? h.lastIndexOf("</div>\n", h.indexOf('class="ff-slot mf-slot"')) : h.length);
    const a = page(NB.generate("tess", only), "Lines and functions"), b = page(NBP.generate("tess", only), "Lines and functions");
    ok("a page from a worked card keeps its own boxes, box for box", !!b && a.indexOf(b.slice(b.indexOf('  <div class="lfn-box"'), b.lastIndexOf('</div>\n</div>\n<div style="flex-shrink:0;border-top:'))) > 0, [a.length, b.length]);
    const b7 = ctxFor("sam", "7", [["Algebra Steps", "What is a square number?", "x"], ["Algebra Steps", "How many dots are in a square with 3 rows of 3?", "9"]]);
    ok("a new 7th grader's Before algebra page is byte for byte the page the fill block made", page(NB.generate("sam", b7), "Before algebra") === page(NB0.generate("sam", b7), "Before algebra") && page(NB.generate("sam", b7), "Before algebra").length > 500);
    const pk = ctxFor("tess", "8", [["Slope and Lines", "What is a rate of change?", "x", "parked"]]);
    ok("a parked card brings no page", page(NB.generate("tess", pk), "Lines and functions") === "");
  }

  console.log("(e) every Lines and functions kind has its row");
  {
    const kinds = JSON.parse((/var LFN_KINDS = (\[[^\]]+\]);/.exec(SRC) || [0, "[]"])[1]), R = {};
    BLK.slice(BLK.indexOf("var ML_LFN = {")).replace(/\n    ([a-z0-9]+): \["([^"]+)", "([^"]+)"\]/g, (x, k, a, b) => { R[k] = [a, b]; return x; });
    ok("ten kinds, ten rows", kinds.length === 10 && kinds.every((k) => R[k]) && Object.keys(R).every((k) => kinds.indexOf(k) >= 0), kinds.filter((k) => !R[k]));
    const all = Object.keys(R).map((k) => R[k]);
    ok("the first line is the child's own work; plain words; nothing that could break the page", all.every((r) => /^(Write|Make|Draw|Choose) /.test(r[0]) && /your own/.test(r[0]) && r[0].length > 40 && r[1].length > 40 && r[0].length < 175 && r[1].length < 175 && !/[<>"&]/.test(r[0] + r[1])), all.filter((r) => r[0].length >= 175 || r[1].length >= 175));
  }

  console.log("(f) left alone");
  {
    const ALL = L8.concat([["Algebra Steps", "What are like terms?", "x"], ["Algebra Steps", "What is scientific notation?", "x"], ["Functions", "What is a function?", "x"], ["Solving Equations", "What is a system of equations?", "x"]]);
    [["nora", "5", "5th–6th"], ["bea", "4", "3rd–4th"], ["ann", "2", "1st–2nd"]].forEach(([kid, g, nm]) => { const c = ctxFor(kid, g, ALL), a = NB.generate(kid, c), b = NB0.generate(kid, c);
      ok("the " + nm + " grade library notebook with the same cards: byte for byte, and still no page from them", a.student === b.student && a.parent === b.parent && page(a, "Lines and functions") === "" && a.student.length > 5000); });
    ["lincoln", "ellis", "lucy", "julian"].forEach((kid) => { const c = ctxFor(kid, "", ALL, { kidName: undefined }), a = NB.generate(kid, c), b = NB0.generate(kid, c);
      ok(kid + "'s own notebook with the same cards: byte for byte", !!a && a.student === b.student && a.parent === b.parent && a.student.indexOf("mf-") < 0 && a.student.length > 5000); });
    // and with a fuller set of cards of these units, as an older child of hers might hold
    const FULL = ALL.concat([["Before Algebra", "Solve x + 3 = 7", "4", "review"], ["Patterns and Rules", "What comes next: 2, 4, 6, 8", "10", "review"], ["Algebra Steps", "Is 16 a square number?", "Yes"], ["Slope and Lines", "What is the slope of the line through (0, 0) and (2, 6)?", "3"], ["Ratios and Percents", "What is a proportion?", "x"]]);
    ["lincoln", "ellis", "lucy", "julian"].forEach((kid) => { const bad = []; for (let wk = 1; wk <= 6; wk++) { const c = ctxFor(kid, "", FULL, { kidName: undefined, weekNum: "week" + wk }), a = NB.generate(kid, c), b = NB0.generate(kid, c); if (!a || a.student !== b.student || a.parent !== b.parent) bad.push(wk); }
      ok(kid + "'s own notebook with worked cards of these units too, six weeks: byte for byte", bad.length === 0, bad); });
    const c7 = ctxFor("tess", "8", ALL); NB.generate("tess", c7); const z = NB.generate("nora", ctxFor("nora", "5", ALL));
    ok("building a 7th–8th notebook leaves nothing switched on for the next notebook", z.student === NB0.generate("nora", ctxFor("nora", "5", ALL)).student);
    const noFF = require("./test_fixtures/first_fill_out.js").nb(SRC); let ld = null; try { ld = load(noFF); } catch (e) { ld = null; }
    ok("with the earlier fill block cut out the file still loads and adds no page", !!ld && page(ld.generate("tess", ctxFor("tess", "8", L8)), "Lines and functions") === "");
  }

  console.log("(g) in a browser");
  let chromium = null; try { if (!process.env.NO_CHROME) chromium = require("playwright").chromium; } catch (e) { chromium = null; }
  if (!chromium) { console.log("  skip - no browser here (Playwright missing or NO_CHROME set)"); return done(); }
  let b = null;
  try {
    b = await chromium.launch();
    const o = NB.generate("tess", ctxFor("tess", "8", L8)), pg = await b.newPage({ viewport: { width: 1000, height: 1200 } });
    await pg.setContent(o.student.replace(/<link [^>]*fonts\.googleapis[^>]*>/g, ""), { waitUntil: "load" });
    const res = await pg.evaluate(() => Array.prototype.slice.call(document.querySelectorAll('.page[data-nb-name="Lines and functions"]')).map((p) => {
      const body = p.querySelector(".body"), lim = body.getBoundingClientRect().bottom - parseFloat(getComputedStyle(body).paddingBottom), out = { off: [], last: 0, shown: 0 };
      Array.prototype.slice.call(body.querySelectorAll(".lfn-box,.ff-box")).forEach((e) => { const r = e.getBoundingClientRect(); if (!r.height) return; out.shown++; if (r.bottom > lim + 0.5 || e.scrollHeight > e.clientHeight + 2) out.off.push(e.className); if (r.bottom > out.last) out.last = r.bottom; });
      out.blank = Math.round(lim - out.last); return out; }));
    ok("the new page: four boxes show, none runs off the sheet or is cut, and it reaches the foot of the sheet", res.length === 1 && !res[0].off.length && res[0].shown === 4 && res[0].blank < 12, res);
    await pg.close();
  } catch (e) { ok("the browser part ran", false, String(e && e.message)); }
  if (b) await b.close();
  done();
})();
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

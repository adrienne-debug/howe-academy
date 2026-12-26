// The parent guide's first page ("<child> — this week's pages") flows onto a second page when its list is too long for one
// (GUIDEFLOW; found on the 2026-12-25 walk as a brand-new 5th–6th family: with 19–20 units on, the list ran 136–283 px past
// the bottom of the page and its last rows were lost). Run: node test_guide_flow.js
//   (a) the marks: one block in notebooks.js right under the guide page; the fixture takes exactly that out
//   (b) the split: rows are counted by the lines they take; every row lands once, in order; no page over its room
//   (c) a list that fits: every notebook is byte for byte as before
//   (d) a list that does not fit: a second page right behind the first, titled "continued", with the rest of the rows
// Names, words and numbers in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = rd("notebooks.js"), IX = rd("index.html"), FX = require("./test_fixtures/guide_flow_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // GUIDEFLOW_START", E = "  // GUIDEFLOW_END\n", A = src.indexOf(S), B = src.indexOf(E);
const BASE_END = '["Parent guide · Not for the child", "Week " + o.wn]);\n  }\n';
ok(A > 0 && B > A && once(src, "// GUIDEFLOW_START") && once(src, "// GUIDEFLOW_END"), "one GUIDEFLOW block");
ok(src.slice(A - BASE_END.length, A) === BASE_END && src.lastIndexOf("function lbGuidePage(o)", A) > 0 && src.slice(src.lastIndexOf("function lbGuidePage(o)", A), A).indexOf("lbGuidePage = function") < 0,
  "it sits right under the guide page itself, in front of every block that adds rows");
const BLK = src.slice(A, B + E.length), BC = code(BLK), oldSrc = FX.nb(src);
ok(oldSrc === src.slice(0, A) + src.slice(B + E.length) && FX.nb(oldSrc) === oldSrc && !/gfl[A-Z]|GFL_|GUIDEFLOW/.test(oldSrc) && !/GUIDEFLOW|gfl[A-Z]|GFL_/.test(IX), "the fixture cuts exactly the block; nothing of it is outside the block or in index.html");
ok(/2026-12-25/.test(BLK) && /lets get the brand new families scores up on these/.test(BLK.replace(/\n\s*\/\/\s*/g, " ")), "the block cites the ask and its date");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\//.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");

console.log("(b) the split");
{ const calls = [];
  const env = new Function("lbGuidePage", "lbPage", "lbCard", "lbLabel", "lbEsc", "lbT", "LB_INK", BLK + "\nreturn { page: lbGuidePage, split: gflSplit, px: gflRowPx, first: GFL_FIRST, next: GFL_NEXT, chars: GFL_CHARS };")(
    (o) => { calls.push(o); return "<BASE n=" + o.lines.length + ">"; },
    (label, eyebrow, title, right, sub, body) => "<PAGE title=" + title + ">" + body + "</PAGE>",
    (inner) => "<CARD>" + inner + "</CARD>", (t) => "<LABEL>" + t + "</LABEL>", (s) => String(s), () => ({ GP: "#eee" }), "#111");
  const line = (i, n) => ["•", "row " + i + " " + "x".repeat(Math.max(0, n - 5 - String(i).length))];
  ok(env.px(line(1, 40)) === 24 && env.px(line(1, env.chars)) === 24 && env.px(line(1, env.chars + 1)) === 41 && env.px(line(1, env.chars * 5)) === 24 + 17 * 4, "a row is 24 px for one line and 17 px more for each further line");
  ok(env.px(["•", "<strong>" + "x".repeat(env.chars - 2) + "</strong> &nbsp;"]) === 24, "tags and &-codes are not counted as letters");
  ok(env.px(["•", ""]) === 24 && env.px(null) === 24 && env.split(null).length === 1 && env.split([]).length === 1, "an empty row or list is safe");
  const short = []; for (let i = 0; i < 12; i++) short.push(line(i, 150));
  const o1 = { name: "Dee", wn: 3, weekDates: "x", band: "5-6", lines: short };
  ok(env.split(short).length === 1 && env.page(o1) === "<BASE n=12>" && calls[calls.length - 1] === o1, "a list that fits goes to the page untouched, as the same object");
  const long = []; for (let i = 0; i < 34; i++) long.push(line(i, [60, 260, 500, 663, 120][i % 5]));
  const parts = env.split(long), flat = [].concat.apply([], parts);
  ok(parts.length >= 2 && flat.length === long.length && flat.every((l, i) => l === long[i]), "a long list is cut into pages; every row lands once, in order", parts.map((p) => p.length));
  const sum = (p) => p.reduce((a, l) => a + env.px(l), 0);
  ok(sum(parts[0]) <= env.first && parts.slice(1).every((p) => sum(p) <= env.next), "no page holds more than its room", parts.map(sum));
  ok(env.first <= 800 && env.next <= 850 && env.first < env.next, "the room stays inside what was measured in the browser (the list card has about 850 px)");
  const huge = [line(0, env.chars * 80)].concat(short);
  ok(env.split(huge)[0].length === 1 && env.split(huge)[0][0] === huge[0], "one row taller than a page still prints, alone on its page");
  const html = env.page({ name: "Dee", wn: 3, weekDates: "x", band: "5-6", lines: long });
  ok(html.indexOf("<BASE n=" + parts[0].length + ">") === 0 && html.split("<PAGE ").length - 1 === parts.length - 1, "the first page gets the rows that fit; one more page for each further part");
  ok(/<PAGE title=Dee — this week’s pages, continued>/.test(html) && /This week, continued/.test(html), "the further page says it is the same list, continued");
  ok(long.every((l) => parts[0].indexOf(l) >= 0 || once(html, ">" + l[1] + "<")), "each row that left the first page is on a later page exactly once"); }

const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const c = (s, p, a, st) => ({ subject: s, prompt: p, answer: a, status: st || "active" });
const CARDS = [c("Math Facts", "⅜ as decimal", "0.375", "introduction"), c("Multiply and Divide", "46 × 27", "1,242", "introduction"), c("Fractions", "½ + ⅖", "⁹⁄₁₀"), c("Vocabulary", "advocate", "to speak up for"), c("Science", "nucleus", "the control center of a cell")];
const ctxFor = (kid, grade) => ({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: CARDS, units: [], aboutMePath: { on: true, step: 5 } });
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const pages = (h) => String(h || "").split('<div class="page"').length - 1;
const KIDS = [["ben", "1st Grade"], ["cy", "3rd Grade"], ["dee", "5th Grade"], ["dee", "6th Grade"], ["sam", "7th Grade"], ["zara", "4th Grade"], ["lincoln", "6th Grade"], ["ellis", "4th Grade"], ["lucy", "1st Grade"], ["julian", "Pre-K"]];

console.log("(c) a list that fits");
{ const NB = load(src, TYPES), OLD = load(oldSrc, TYPES);
  const bad = KIDS.filter((k) => { try { return both(NB.generate(k[0], ctxFor(k[0], k[1]))) !== both(OLD.generate(k[0], ctxFor(k[0], k[1]))); } catch (e) { return true; } }).map((k) => k.join(" "));
  ok(bad.length === 0, "every notebook and parent guide, each band and each child's own: byte for byte as before", bad);
  ok(/this week’s pages/.test(NB.generate("dee", ctxFor("dee", "5th Grade")).parent) && !/this week’s pages, continued/.test(NB.generate("dee", ctxFor("dee", "5th Grade")).parent), "the guide's first page is there, with no continued page"); }

console.log("(d) a list that does not fit");
{ ok(once(src, "var GFL_FIRST = 770, GFL_NEXT = 830,"), "the room is written once (this part builds with less room to make a real list too long)");
  const SMALL = load(src.replace("var GFL_FIRST = 770, GFL_NEXT = 830,", "var GFL_FIRST = 150, GFL_NEXT = 830,"), TYPES), OLD = load(oldSrc, TYPES);
  ["5th Grade", "6th Grade"].forEach((g) => {
    const o = SMALL.generate("dee", ctxFor("dee", g)), was = OLD.generate("dee", ctxFor("dee", g));
    ok(o.student === was.student, g + ": the child's notebook is untouched");
    ok(pages(o.parent) === pages(was.parent) + 1, g + ": the guide gains one page", [pages(o.parent), pages(was.parent)]);
    const i = o.parent.indexOf("this week’s pages"), j = o.parent.indexOf("this week’s pages, continued"), k = o.parent.indexOf('<div class="page"', j);
    ok(i >= 0 && j > i && o.parent.slice(i + 20, j).split('<div class="page"').length === 2, g + ": the continued page comes right behind the first");
    const rowsOf = (h) => (h.match(/<span style="flex-shrink:0;width:22px;">[\s\S]*?<\/span><span>[\s\S]*?<\/span><\/div>/g) || []);
    const firstOld = was.parent.slice(was.parent.indexOf('<div class="page"'), was.parent.indexOf('<div class="page"', was.parent.indexOf("this week’s pages")));
    const twoNew = o.parent.slice(o.parent.indexOf('<div class="page"'), k < 0 ? o.parent.length : k);
    const a = rowsOf(firstOld), b = rowsOf(twoNew);
    ok(a.length > 3 && a.length === b.length && a.every((r, n) => r === b[n]), g + ": the two pages together hold the same rows, in the same order", [a.length, b.length]);
    ok(o.parent.slice(k < 0 ? o.parent.length : k) === was.parent.slice(was.parent.indexOf('<div class="page"', was.parent.indexOf("this week’s pages"))), g + ": every later guide page is as before"); }); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

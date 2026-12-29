// 🧮 "Today's math" on the 📚 5th–6th grade notebook's daily page: three questions from the child's own math drill cards
// (LIB56MATH; Adrienne 2026-12-25, the 5th–6th build's piece 14; her rule 2026-12-18: everything in the notebook is tied to a
// unit that is on). Run: node test_lib56_math.js
//   (a) the marks: one block in notebooks.js right under LIB56RULE; the fixture takes exactly that out; nothing of it elsewhere
//   (b) cut out → the old notebook; with it, a child with no math card and every other notebook and band are byte for byte the same
//   (c) the card: three questions a day from the child's own cards, learning ones first, the new decks count, no card that
//       needs a picture or a long answer, at most two from one deck, a different set the next day
//   (d) the answers are only on the grown-up's page
//   (e) 3rd–4th: the same short-answer rule and the new decks; Short practice is left alone
// Names, words and numbers in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = require("./test_fixtures/lib78_out.js").nb(require("./test_fixtures/look_back_out.js").nb(rd("notebooks.js"))),   /* 🌱 LIB78 (2026-12-28, test_lib78.js) gives 7th–8th its own Today's math: taken out first */ IX = rd("index.html"), FX = require("./test_fixtures/lib56_math_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // LIB56MATH_START", E = "  // LIB56MATH_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// LIB56MATH_START") && once(src, "// LIB56MATH_END") && A === src.indexOf("  // LIB56RULE_END\n") + "  // LIB56RULE_END\n".length, "one LIB56MATH block, right under LIB56RULE");
const BLK = src.slice(A, B + E.length), BC = code(BLK), oldSrc = FX.nb(src);
ok(oldSrc === require("./test_fixtures/miss_back_out.js").nb(src.slice(0, A) + src.slice(B + E.length)) && FX.nb(oldSrc) === oldSrc && !/l5m[A-Z]|L5M_|LIB56MATH/.test(oldSrc) && !/LIB56MATH|l5m[A-Z]|L5M_/.test(IX), "the fixture cuts exactly the block; nothing of it is outside the block or in index.html");
ok(!/LIB56MATH/.test(require("./test_fixtures/lib56_rule_out.js").nb(src)) && !/LIB56MATH/.test(require("./test_fixtures/lib34_math_out.js").nb(src)), "the older fixtures take it out first");
ok(/2026-12-25/.test(BLK) && /please do for 5th 6th/.test(BLK.replace(/\n\s*\/\/\s*/g, " ")) && /2026-12-18/.test(BLK), "the block cites the ask, the rule and their dates");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\//.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC), "no child's or family's name in the block's code");
ok(/finally \{ lbDailyPage = l5mTop; LTM_CUR = null; \}/.test(BLK), "the week's state is put back after a build");

const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const NB = load(src, TYPES), OLD = load(oldSrc, TYPES);
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const c = (s, p, a, st, miss) => ({ subject: s, prompt: p, answer: a, status: st || "active", recentMiss: !!miss });
const OLD_DECKS = [c("Math Facts", "⅜ as decimal", "0.375", "introduction"), c("Multiply and Divide", "46 × 27", "1,242", "introduction"), c("Multiply and Divide", "288 ÷ 24", "12"), c("Fractions", "½ + ⅖", "⁹⁄₁₀ · ⁵⁄₁₀ + ⁴⁄₁₀"), c("Decimals", "1․5 − 0․7", "0.8"), c("Math Facts", "9 × 9", "81", "parked")];
const NEW_DECKS = [c("Ratios and Percents", "What percent of 20 is 5?", "25%", "introduction"), c("Negative Numbers", "What is the opposite of −9?", "9"), c("Patterns and Rules", "What comes next: 2, 5, 8, 11?", "14 · the rule is add 3"), c("Before Algebra", "Solve 42 = 6m", "m = 7 · divide both sides by 6", "active", true)];
const NOT_ASKED = [c("Ratios and Percents", "What is a ratio?", "A way to compare two amounts"), c("Ratios and Percents", "What is the ratio of circles to triangles?", "6 to 1 · 6:1"), c("Negative Numbers", "What number is the frog sitting on?", "−3"),
  c("Multiply and Divide", "Factor pairs of 18", "1 × 18, 2 × 9, 3 × 6"), c("Multiply and Divide", "First five multiples of 3", "3, 6, 9, 12, 15"), c("Decimals", "How do you divide by a decimal?", "Move both decimal points the same number of places, until you divide by a whole number"),
  c("Coordinate Grid", "Start at (2, 3) and go right 4: where are you?", "(6, 3)"), c("Before Algebra", "Where is the snail on the grid?", "(1, 7)"), c("Vocabulary", "advocate", "to speak up for"), c("Science", "nucleus", "the control center of a cell")];
const CARDS = OLD_DECKS.concat(NEW_DECKS, NOT_ASKED);
const ctxFor = (kid, grade, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], aboutMePath: { on: true, step: 5 } }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const text = (h) => String(h || "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const dailies = (o) => (o.student || "").split('<div class="page"').slice(1).filter((p) => /My goal for today/.test(p));
const MATH = "Today’s math";
const cardOf = (t) => { const i = t.indexOf(MATH); return i < 0 ? "" : t.slice(i, t.indexOf("Today’s work", i) > 0 ? t.indexOf("Today’s work", i) : i + 500); };

console.log("(b) nothing else changes");
{ const none = { masteryItems: [c("Vocabulary", "advocate", "x"), c("Science", "nucleus", "y"), c("Coordinate Grid", "How far is it from (1, 4) to (6, 4)?", "5 units")] };
  ok(both(NB.generate("dee", ctxFor("dee", "5th Grade", none))) === both(OLD.generate("dee", ctxFor("dee", "5th Grade", none))), "a 5th–6th child with no math card: byte for byte as before");
  const kids = [["ben", "1st Grade"], ["sam", "7th Grade"], ["zara", "4th Grade"], ["lincoln", "6th Grade"], ["ellis", "4th Grade"], ["lucy", "1st Grade"], ["julian", "Pre-K"]];
  const bad = kids.filter((k) => { try { return both(NB.generate(k[0], ctxFor(k[0], k[1], { masteryItems: CARDS }))) !== both(OLD.generate(k[0], ctxFor(k[0], k[1], { masteryItems: CARDS }))); } catch (e) { return true; } }).map((k) => k[0]);
  ok(bad.length === 0, "with the same math cards, 1st–2nd, 7th–8th, the 4th grade notebook and each child's own notebook are byte for byte as before", bad);
  ok(both(NB.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: OLD_DECKS }))) === both(OLD.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: OLD_DECKS }))), "a 3rd–4th child with short-answer cards of the older decks: byte for byte as before"); }

console.log("(c) the card");
const o = NB.generate("dee", ctxFor("dee", "5th Grade", { masteryItems: CARDS })), was = OLD.generate("dee", ctxFor("dee", "5th Grade", { masteryItems: CARDS }));
const D = dailies(o).map(text);
{ ok(D.length === 5 && D.every((t) => t.indexOf(MATH) >= 0) && text(was.student).indexOf(MATH) < 0, "each of the five daily pages carries Today's math (before: none)", D.length);
  ok((o.student || "").split('<div class="page"').length === (was.student || "").split('<div class="page"').length, "no page is added: the card sits on the daily page");
  const mon = cardOf(D[0]), tue = cardOf(D[1]), all = D.map(cardOf).join(" ");
  ok(/1\. /.test(mon) && /2\. /.test(mon) && /3\. /.test(mon) && !/4\. /.test(mon), "three questions a day");
  ok(["⅜ as decimal", "46 × 27", "What percent of 20 is 5?"].every((q) => mon.indexOf(q) >= 0), "Monday asks the three cards being learned first", mon);
  ok(mon !== tue && tue.indexOf("Solve 42 = 6m") >= 0, "Tuesday is a different set, and a card missed lately comes next", tue);
  ok(NEW_DECKS.every((x) => all.indexOf(x.prompt) >= 0), "cards of the four new decks are asked");
  ok(NOT_ASKED.every((x) => all.indexOf(x.prompt) < 0) && all.indexOf("9 × 9") < 0, "never asked: a card that needs its picture or grid, a what-is card, a list answer, a long answer, another deck, a parked card", NOT_ASKED.filter((x) => all.indexOf(x.prompt) >= 0).map((x) => x.prompt));
  const six = NB.generate("dee", ctxFor("dee", "6th Grade", { masteryItems: CARDS }));
  ok(dailies(six).map(text).every((t) => t.indexOf(MATH) >= 0), "a 6th grader gets it too");
  ok(both(NB.generate("dee", ctxFor("dee", "5th Grade", { masteryItems: CARDS }))) === both(o), "the same week built twice is the same"); }

console.log("(d) the answers");
{ const st = text(o.student), pa = text(o.parent);
  ok(/Today’s math on each daily page/.test(pa) && pa.indexOf("0.375") >= 0 && pa.indexOf("1,242") >= 0 && pa.indexOf("m = 7") >= 0, "the parent guide lists the answers, day by day");
  ok(st.indexOf("0.375") < 0 && st.indexOf("1,242") < 0 && st.indexOf("m = 7") < 0, "no answer is on the child's pages"); }

console.log("(e) 3rd–4th and Short practice");
{ const cy = NB.generate("cy", ctxFor("cy", "4th Grade", { masteryItems: CARDS })), cyOld = OLD.generate("cy", ctxFor("cy", "4th Grade", { masteryItems: CARDS }));
  const all = dailies(cy).map(text).map(cardOf).join(" "), allOld = dailies(cyOld).map(text).map(cardOf).join(" ");
  ok(allOld.indexOf("Factor pairs of 18") >= 0 && all.indexOf("Factor pairs of 18") < 0 && all.indexOf("How do you divide by a decimal?") < 0, "3rd–4th: a list answer or a long answer is no longer asked (before: it was)");
  ok(all.indexOf("What comes next: 2, 5, 8, 11?") >= 0 && allOld.indexOf("What comes next: 2, 5, 8, 11?") < 0, "3rd–4th: a card of a new deck is asked now (before: not)");
  const sh = { masteryItems: CARDS, nbShort: true };
  ok(both(NB.generate("dee", ctxFor("dee", "5th Grade", sh))) === both(OLD.generate("dee", ctxFor("dee", "5th Grade", sh))), "a ⏱ Short practice notebook is byte for byte as before"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

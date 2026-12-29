// 🌱 The 📚 7th–8th grade notebook follows the child's units (LIB78; Adrienne 2026-12-28, the 7th–8th build's pieces 21–23; her
// rule 2026-12-18: everything in the notebook is tied to a unit that is on). Run: node test_lib78.js
//   (a) the marks: one block in notebooks.js right under LIB56MATH; the fixture takes exactly that out; nothing of it elsewhere
//   (b) cut out → the old notebook; with it, every other notebook and band are byte for byte the same
//   (c) the three built-in pages wait for their units; Mom's switch wins; the guide names what waits
//   (d) Today's math: three questions a day from the child's own cards, the 7th–8th decks count, no card that needs a picture,
//       answers only on the grown-up's page; the 7th–8th decks are not asked in 3rd–4th or 5th–6th
//   (e) pages a day: the band's main pages never wait, the widening pages take every other week
//   (g) Money & Life Skills: an older list of things to do alone and older sums, in the 7th–8th notebook only
//   (f) Mom's Giving trouble card lists the decks the 7th–8th notebook brings back to paper, as 5th–6th (one word in MISSBACK)
// Names, words and numbers in here are made up, but for part (e)'s cards, which are the units' own day-one cards.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = rd("notebooks.js"), IX = rd("index.html"), FX = require("./test_fixtures/lib78_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // LIB78_START", E = "  // LIB78_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// LIB78_START") && once(src, "// LIB78_END") && A === src.indexOf("  // LIB56MATH_END\n") + "  // LIB56MATH_END\n".length, "one LIB78 block, right under LIB56MATH");
const BLK = src.slice(A, B + E.length), BC = code(BLK), oldSrc = FX.nb(src);
ok(oldSrc === src.slice(0, A) + src.slice(B + E.length) && FX.nb(oldSrc) === oldSrc && !/\bl78[A-Z]|\bL78_|LIB78/.test(oldSrc) && !/LIB78|\bl78[A-Z]|\bL78_/.test(IX), "the fixture cuts exactly the block; nothing of it is outside the block or in index.html");
ok(!/LIB78/.test(require("./test_fixtures/lib56_math_out.js").nb(src)) && !/LIB78/.test(require("./test_fixtures/lib56_rule_out.js").nb(src)) && !/LIB78/.test(require("./test_fixtures/lib34_math_out.js").nb(src)), "the older fixtures take it out first");
ok(/2026-12-28/.test(BLK) && /let's get that rolling/.test(BLK.replace(/\n\s*\/\/\s*/g, " ")) && /2026-12-18/.test(BLK) && /should be tied to a unit/.test(BLK.replace(/\n\s*\/\/\s*/g, " ")), "the block cites the ask, the rule and their dates");
ok(/finally \{ enPageMoneyLife = l78Life0; l78Life0 = null; \}/.test(BLK), "the Money & Life Skills builder is put back after a build");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\//.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC), "no child's or family's name in the block's code");
ok(/finally \{ lbDailyPage = l78Top; LTM_CUR = null; \}/.test(BLK) && /finally \{ l78On = false; l78Decks\(false\); \}/.test(BLK) && /finally \{ L34_CUR = null; \}/.test(BLK), "the week's state is put back after a build");

const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", tess: "lib78", zara: "g4" };
const NB = load(src, TYPES), OLD = load(oldSrc, TYPES);
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const c = (s, p, a, st, miss) => ({ subject: s, prompt: p, answer: a, status: st || "active", recentMiss: !!miss });
const OLD_DECKS = [c("Math Facts", "⅜ as decimal", "0.375", "introduction"), c("Ratios and Percents", "What percent of 20 is 5?", "25%"), c("Negative Numbers", "What is the opposite of −9?", "9"), c("Before Algebra", "Solve 42 = 6m", "m = 7")];
const NEW_DECKS = [c("Algebra Steps", "Solve 5c − 20 = 0", "c = 4", "introduction"), c("Algebra Steps", "Write 5 × 5⁶ as one power", "5⁷"), c("Slope and Lines", "A line rises 10 while it runs 2: what is its slope?", "5"), c("Functions", "f(x) = x + 6: which input gives the output 10?", "4"),
  c("Solving Equations", "Solve 8 − k = 3k", "k = 2"), c("Solving Equations", "Solve 3(2m + 1) = 5m + 9", "m = 6"), c("Slope and Lines", "What is the slope of y = 1 + 4x?", "4"), c("Functions", "Is it linear: x is 1, 2, 3, 4 and y is 1, 2, 4, 7?", "No")];
const NOT_ASKED = [c("Slope and Lines", "What is the slope of the line through R and S?", "½"), c("Functions", "Is a flat line the graph of a function?", "Yes"), c("Solving Equations", "One line goes through J and the other through K: where do the two lines cross?", "(−2, −1)"),
  c("Algebra Steps", "A price p goes up by 5 percent: why is p + 0․05p the same as 1․05p?", "They are like terms"), c("Algebra Steps", "What are like terms?", "Terms with the same letter part"), c("Algebra Steps", "Which does the number line show: x ≤ 5 or x is less than 5?", "x ≤ 5"),
  c("Graphs", "A spinner has 4 equal parts: what is the chance of red?", "¼"), c("Vocabulary", "What does refute mean in this made-up line?", "to prove wrong"), c("Science", "What goes into a made-up reaction?", "a reactant")];
const CARDS = OLD_DECKS.concat(NEW_DECKS, NOT_ASKED);
const ctxFor = (kid, grade, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], nbPageTags: true }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const text = (h) => String(h || "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const pagesOf = (o) => (o.student || "").split('<div class="page"').slice(1);
const names = (o) => pagesOf(o).map((p) => ((/data-nb-name="([^"]*)"/.exec(p) || [])[1] || "").replace(/&amp;/g, "&"));
const dailies = (o) => pagesOf(o).filter((p) => /My goal for today/.test(p));
const MATH = "Today’s math";
const cardOf = (t) => { const i = t.indexOf(MATH); if (i < 0) return ""; const ends = ["🔁 Look back", "Today’s work"].map((x) => t.indexOf(x, i)).filter((n) => n > 0); return t.slice(i, ends.length ? Math.min.apply(null, ends) : i + 500); };

console.log("(b) nothing else changes");
{ const kids = [["ben", "1st Grade"], ["cy", "3rd Grade"], ["dee", "5th Grade"], ["dee", "6th Grade"], ["zara", "4th Grade"], ["lincoln", "6th Grade"], ["ellis", "4th Grade"], ["lucy", "1st Grade"], ["julian", "Pre-K"]];
  for (const turns of [null, { on: true, perDay: 4 }]) {
    const bad = kids.filter((k) => { try { const x = turns ? { masteryItems: CARDS, pageTurns: turns } : { masteryItems: CARDS }; return both(NB.generate(k[0], ctxFor(k[0], k[1], x))) !== both(OLD.generate(k[0], ctxFor(k[0], k[1], x))); } catch (e) { return true; } }).map((k) => k[0] + " " + k[1]);
    ok(bad.length === 0, "with the same cards" + (turns ? " and pages a day on" : "") + ", 1st–2nd, 3rd–4th, 5th–6th, the 4th grade notebook and each child's own notebook are byte for byte as before", bad); }
  ok(both(NB.generate("sam", ctxFor("sam", "7th Grade"))) !== both(OLD.generate("sam", ctxFor("sam", "7th Grade"))), "the 7th–8th notebook does change"); }

console.log("(c) the built-in pages wait for their units");
{ const bare = NB.generate("sam", ctxFor("sam", "7th Grade")), was = OLD.generate("sam", ctxFor("sam", "7th Grade"));
  const WAITERS = ["All About Me", "Money & Life Skills", "Memory & Civics"];
  ok(WAITERS.every((n) => names(was).indexOf(n) >= 0), "before: all three printed with no unit on", names(was));
  ok(WAITERS.every((n) => names(bare).indexOf(n) < 0) && names(bare).indexOf("Wilderness Skills") >= 0 && names(bare).indexOf("Daily page") >= 0, "now: none of the three prints with no unit on; Wilderness Skills and the daily pages are left alone", names(bare));
  ok(/Waiting for a unit/.test(text(bare.parent)) && WAITERS.every((n) => text(bare.parent).indexOf(n) >= 0), "the parent guide names each page that is waiting");
  const wait = NB.waitingPages ? NB.waitingPages("sam", ctxFor("sam", "7th Grade")) : null;
  ok(!NB.waitingPages || (Array.isArray(wait) && wait.length >= 3), "NB.waitingPages lists them for the Notebook tab", wait);
  const money = NB.generate("tess", ctxFor("tess", "8th Grade", { masteryItems: [c("Money", "What is a budget?", "a plan for money")] }));
  ok(names(money).indexOf("Money & Life Skills") >= 0 && names(money).indexOf("All About Me") < 0 && names(money).indexOf("Memory & Civics") < 0, "a Money card brings the Money & Life Skills page, and only that one", names(money));
  const me = NB.generate("sam", ctxFor("sam", "7th Grade", { aboutMePath: { on: true, step: 5 } }));
  ok(names(me).indexOf("All About Me") >= 0, "the About Me path brings All About Me");
  const mom = NB.generate("sam", ctxFor("sam", "7th Grade", { extraPages: { memoryCivics: { on: true } } }));
  ok(names(mom).indexOf("Memory & Civics") >= 0, "Mom's own switch wins", names(mom));
}

console.log("(d) Today's math");
{ const o = NB.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: CARDS })), was = OLD.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: CARDS }));
  const D = dailies(o).map((p) => cardOf(text(p)));
  ok(dailies(was).every((p) => text(p).indexOf(MATH) < 0), "before: no Today's math on a 7th–8th daily page");
  ok(D.length === 5 && D.every((t) => /1\. .+ 2\. .+ 3\. /.test(t)), "now: three questions on each of the five daily pages", D);
  const all = D.join(" ");
  ok(/Solve 5c − 20 = 0/.test(D[0]) && /⅜ as decimal/.test(D[0]), "the cards being learned come first");
  ok(["Write 5 × 5⁶ as one power", "A line rises 10 while it runs 2", "f(x) = x + 6", "Solve 8 − k = 3k"].every((q) => all.indexOf(q) >= 0), "cards of the 7th–8th decks are asked");
  ok(NOT_ASKED.every((x) => all.indexOf(x.prompt) < 0), "no card that needs its picture, asks why, or belongs to another subject", NOT_ASKED.filter((x) => all.indexOf(x.prompt) >= 0).map((x) => x.prompt));
  ok(D[0] !== D[1], "a different set the next day");
  ok(CARDS.every((x) => dailies(o).every((p) => text(p).indexOf(x.prompt + " " + x.answer) < 0)) && /c = 4/.test(text(o.parent)), "the answers are only on the grown-up's page");
  for (const [kid, g] of [["dee", "6th Grade"], ["cy", "4th Grade"]]) { const t = dailies(NB.generate(kid, ctxFor(kid, g, { masteryItems: CARDS }))).map((p) => cardOf(text(p))).join(" ");
    ok(NEW_DECKS.every((x) => t.indexOf(x.prompt) < 0), g + ": the 7th–8th decks are not asked there"); }
  const none = NB.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: [c("Vocabulary", "refute", "x")] }));
  ok(dailies(none).every((p) => text(p).indexOf(MATH) < 0), "a child with no math card gets no Today's math"); }

console.log("(e) pages a day");
{ // the day-one cards a 7th grader gets from the start button, for the decks whose weekly pages the row names (the units' own
  // wording, copied 2026-12-28: a weekly page is built from the look of its unit's cards, so made-up ones bring no page)
  const DAY1 = [
    ["Math Facts", "½ as decimal", "0.5"],
    ["Math Facts", "¼ as decimal", "0.25"],
    ["Math Facts", "¾ as decimal", "0.75"],
    ["Science", "chemical bond", "the force that holds atoms together in a molecule"],
    ["Science", "chemical equation", "a way to write a reaction with symbols: what goes in, an arrow, and what comes out"],
    ["Graphs", "What do we call one possible result of an experiment?", "An outcome"],
    ["Graphs", "What do we call the list of all the possible outcomes?", "The sample space"],
    ["Shapes", "Center", ""],
    ["Shapes", "Radius", ""],
    ["Shape Families", "What do we call the distance from the center of a circle to its edge?", "The radius"],
    ["Shape Families", "What do we call the distance across a circle through its center?", "The diameter"],
    ["Story Words", "What does foreshadowing do for a reader?", "It builds suspense and makes the ending feel earned"],
    ["Story Words", "Why would an author use a flashback?", "To show something from the past that explains the present"],
    ["Grammar", "gerund", "a verb form ending in -ing that is used as a noun"],
    ["Grammar", "infinitive", "the base form of a verb with 'to' — like to run, to think"],
    ["Upper Grammar Practice", "Find the gerund: Swimming is good exercise․", "Swimming"],
    ["Upper Grammar Practice", "Find the gerund: My sister enjoys painting․", "painting"],
    ["Ratios and Percents", "What is a proportion?", "An equation that says two ratios are equal"],
    ["Ratios and Percents", "How can you check that two ratios make a proportion?", "Cross multiply: the two cross products are equal"],
    ["Algebra Steps", "What is a square number?", "A whole number times itself: 5 × 5 = 25"],
    ["Algebra Steps", "How many dots are in a square with 3 rows of 3?", "9 · 3²"],
    ["Government", "rule of law", "everyone must obey the law, even the leaders"],
    ["Government", "limited government", "the government may do only what the Constitution lets it do"],
    ["Civics", "Constitution", "the supreme law: the plan for our government"],
    ["Civics", "law", "a rule everyone must follow"],
    ["Civics", "citizen", "a member of a country, with rights and duties"],
    ["Vocabulary", "myriad", "Too many to count; a great number."],
    ["Vocabulary", "scant", "Barely enough, or less than enough."],
    ["Vocabulary", "profuse", "Given or flowing in large amounts."],
    ["Word Skills", "degree of a word", "how strong a word is next to others that mean almost the same, like glad, happy and jubilant"],
    ["Word Skills", "which is stronger: glad or jubilant", "jubilant"],
    ["Spelling", "account", ""],
    ["Spelling", "accuse", ""],
    ["Spelling", "accompany", ""],
    ["Spelling", "affirm", ""]].map((r) => c(r[0], r[1], r[2], "introduction"));
  const run = (wk, per, lib) => { const o = (lib || NB).generate("sam", ctxFor("sam", "7th Grade", { masteryItems: DAY1, weekNum: "week" + wk, pageTurns: { on: true, perDay: per } }));
    return { names: names(o).filter((n, i, a) => a.indexOf(n) === i), wait: ((o.pageTurns || {}).waiting || []).map((n) => String(n).replace(/&amp;/g, "&")) }; };
  const EVERY = ["Ratios and percents", "Before algebra", "Upper grammar", "Story words"], ALT = ["Measure and graphs", "Lines and angles", "Spell it", "Word meanings", "Science", "Civics and economics"];
  const w1 = run(16, 3), w2 = run(17, 3), r1 = run(16, 12), r2 = run(17, 12);
  ok(EVERY.every((n) => w1.names.indexOf(n) >= 0 && w2.names.indexOf(n) >= 0), "at three pages a day the band's four main pages print both weeks", [w1.names, w2.names]);
  const in1 = ALT.filter((n) => r1.names.indexOf(n) >= 0), in2 = ALT.filter((n) => r2.names.indexOf(n) >= 0);
  ok(in1.length === 3 && in2.length === 3 && ALT.every((n) => (in1.indexOf(n) >= 0) !== (in2.indexOf(n) >= 0)), "the six widening pages take every other week, three and three, even with room for all", { in1, in2 });
  ok(in1.every((n) => r1.wait.indexOf(n) < 0) && ALT.filter((n) => in1.indexOf(n) < 0).every((n) => r1.wait.indexOf(n) >= 0), "a widening page that sits a week out is named as waiting", r1.wait);
  const o1 = run(16, 12, OLD), o2 = run(17, 12, OLD);
  ok(ALT.every((n) => o1.names.indexOf(n) >= 0 && o2.names.indexOf(n) >= 0), "before: with room for all, every one of them printed every week (plain turns)", [o1.names, o2.names]);
  ok(w1.names.indexOf("Brain break") >= 0 && w2.names.indexOf("Brain break") >= 0, "Brain break is a rest: it prints both weeks at three pages a day"); }

console.log("(f) Mom's Giving trouble card");
{ const d = (kid, g) => NB.reviewDecks(kid, ctxFor(kid, g)).decks.map((x) => x.deck), d7 = d("sam", "7th Grade"), d5 = d("dee", "6th Grade");
  ok(["Spelling", "Vocabulary", "Word Skills", "Math Facts", "Algebra Steps", "Solving Equations"].every((x) => d7.indexOf(x) >= 0), "the 7th–8th notebook's list names spelling, vocabulary, word skills and math facts with the rest", d7);
  ok(JSON.stringify(d7.slice().sort()) === JSON.stringify(d5.slice().sort()), "it is the 5th–6th list"); }

console.log("(g) Money & Life Skills for an older child");
{ const M = [c("Money", "What is a budget?", "a plan for money")], pg = (o) => text(pagesOf(o).find((p) => /data-nb-name="Money &amp; Life Skills"/.test(p)) || "");
  const now = pg(NB.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: M }))), was = pg(OLD.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: M })));
  ok(/Tie my shoes/.test(was) && /Paid \$5\.00 for \$3\.75/.test(was), "before: a 7th grader got the young list (Tie my shoes) and change from $5");
  ok(!/Tie my shoes|Make my bed|Paid \$|Making Change/.test(now) && /Cook a simple dinner/.test(now) && /Keep a budget for a month/.test(now) && /\$40\.00 jacket is 25% off → you pay:/.test(now) && /tip is 15% → the tip:/.test(now) && /3 notebooks cost \$4\.50 → one costs:/.test(now), "now: ten things for a 12 to 14 year old, and three sums on sales, tips and unit prices", now.slice(300, 1000));
  ok(!/\$30|\$2\.70|\$1\.50/.test(now), "no answer to a sum is printed on the child's page");
  const f1 = (/Skill Focus This Week (.+?) ✏️/.exec(now) || [])[1], f2 = (/Skill Focus This Week (.+?) ✏️/.exec(pg(NB.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: M, weekNum: "week17" })))) || [])[1];
  ok(f1 && f2 && f1 !== f2 && /Cook|laundry|shopping|unit prices|budget|email|button|map|burn|bike/.test(f1), "the week's Skill Focus comes from the new list and moves on each week", [f1, f2]);
  const same = [["dee", "6th Grade"], ["cy", "4th Grade"], ["ben", "2nd Grade"], ["ellis", "4th Grade"], ["lincoln", "6th Grade"]].filter((k) => both(NB.generate(k[0], ctxFor(k[0], k[1], { masteryItems: M }))) !== both(OLD.generate(k[0], ctxFor(k[0], k[1], { masteryItems: M })))).map((k) => k[1]);
  ok(same.length === 0, "the page of every other notebook is byte for byte as before, and the list is put back after a build", same);
  ok(pg(NB.generate("dee", ctxFor("dee", "6th Grade", { masteryItems: M }))).indexOf("Tie my shoes") > 0, "(a 5th–6th page built right after a 7th–8th one still has its own list)"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

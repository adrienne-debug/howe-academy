// 🧮 "Today's math" on the 📚 3rd–4th grade notebook's daily page: three questions from the child's own math drill cards
// (LIB34MATH; Andrew 2026-12-24, the 3rd–4th build's piece 13; his rule 2026-12-18: everything in the notebook is tied to a unit
// that is on). Run: node test_lib34_math.js
//   (a) the marks: one block in notebooks.js right under LIB34RULE; the fixture takes exactly that out; nothing of it elsewhere
//   (b) cut out → the old notebook; with it, a child with no math card and every other notebook and band are byte for byte the same
//   (c) the card: three questions a day from the child's own cards, learning ones first, no parked card, no picture question,
//       no other deck, at most two from one deck, a different set the next day
//   (d) the answers are only on the grown-up's page
//   (e) Short practice is left alone; the same week built twice is the same
//   (f) with the daily ladders on (what the ✨ set-up does), the day's-practice daily page carries the card too, and the
//       daily page is the same builder again after a build (fix 2026-12-25, from the walk as a new 3rd and 4th grade family)
// Names, words and numbers in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = require("./test_fixtures/lib56_rule_out.js").nb(rd("notebooks.js")), IX = rd("index.html"), FX = require("./test_fixtures/lib34_math_out.js");   // 🌱 LIB56RULE (2026-12-25, test_lib56_rule.js) sits right under this block and wraps lurBuild too: taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // LIB34MATH_START", E = "  // LIB34MATH_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// LIB34MATH_START") && once(src, "// LIB34MATH_END") && A === src.indexOf("  // LIB34RULE_END\n") + "  // LIB34RULE_END\n".length, "one LIB34MATH block, right under LIB34RULE");
const BLK = src.slice(A, B + E.length), BC = code(BLK), oldSrc = FX.nb(src);
ok(oldSrc === src.slice(0, A) + src.slice(B + E.length) && FX.nb(oldSrc) === oldSrc && !/ltm[A-Z]|LTM_|LIB34MATH/.test(oldSrc) && !/LIB34MATH|ltm[A-Z]|LTM_/.test(IX), "the fixture cuts exactly the block; nothing of it is outside the block or in index.html");
ok(/2026-12-24/.test(BLK) && /get it\s+\/\/ all into units|get it all into units/.test(BLK.replace(/\n\s*\/\/\s*/g, " ")) && /2026-12-18/.test(BLK), "the block cites the ask, the rule and their dates");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\//.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC), "no child's or family's name in the block's code");
ok(/finally \{ lbDailyPage = ltmTop; LTM_CUR = null; \}/.test(BLK) && (BC.match(/lbDailyPage = /g) || []).length === 2, "the week's state and the daily page builder are put back after a build");

const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const NB = load(src, TYPES), OLD = load(oldSrc, TYPES);
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const c = (s, p, a, st, miss) => ({ subject: s, prompt: p, answer: a, status: st || "active", recentMiss: !!miss });
const CARDS = [c("Math Facts", "7×8", "56", "introduction"), c("Math Facts", "6×9", "54", "introduction"), c("Math Facts", "9×9", "81", "introduction"), c("Math Facts", "48÷6", "8"), c("Math Facts", "4×4", "16", "parked"),
  c("Multiply and Divide", "23 × 3", "69", "introduction"), c("Multiply and Divide Stories", "Each table seats 4 children and there are 7 tables: how many children can sit?", "28 children"),
  c("Fractions", "Which is bigger: ¼ or ¾?", "¾ · three fourths"), c("Fractions", "What part of the ribbon is colored?", "One third"), c("Word Problems", "A library had 1,250 books and bought 475 more: how many books does it have now?", "1,725 books", "active", true),
  c("Place Value", "Round 43 to the nearest 10", "40"), c("Add and Subtract", "347 + 235", "582"), c("Sight Words", "because", "a word"), c("Science", "volcano", "a mountain"), c("Money", "How much is a dime worth?", "10¢"), c("State Capitals", "Ohio", "Columbus")];
const ctxFor = (kid, grade, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], aboutMePath: { on: true, step: 5 } }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const text = (h) => String(h || "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const dailies = (o) => (o.student || "").split('<div class="page"').slice(1).filter((p) => /Daily page/.test(p) || /Today’s work|TODAY’S WORK|Today&rsquo;s work/i.test(p)).filter((p) => /My goal for today/.test(p));
const MATH = "Today’s math";

console.log("(b) nothing else changes");
{ ok(both(NB.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: [c("Sight Words", "because", "x"), c("Money", "How much is a dime worth?", "10¢"), c("State Capitals", "Ohio", "Columbus")] }))) === both(OLD.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: [c("Sight Words", "because", "x"), c("Money", "How much is a dime worth?", "10¢"), c("State Capitals", "Ohio", "Columbus")] }))), "a 3rd–4th child with no math card: byte for byte as before");
  const kids = [["ben", "1st Grade"], ["dee", "5th Grade"], ["sam", "7th Grade"], ["zara", "4th Grade"], ["lincoln", "6th Grade"], ["ellis", "4th Grade"], ["lucy", "1st Grade"], ["julian", "Pre-K"]];
  const bad = kids.filter((k) => { try { return both(NB.generate(k[0], ctxFor(k[0], k[1], { masteryItems: CARDS }))) !== both(OLD.generate(k[0], ctxFor(k[0], k[1], { masteryItems: CARDS }))); } catch (e) { return true; } }).map((k) => k[0]);
  ok(bad.length === 0, "with the same math cards, 1st–2nd, 5th–6th, 7th–8th, the 4th grade notebook and each child's own notebook are byte for byte as before", bad); }

console.log("(c) the card");
const o = NB.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: CARDS })), was = OLD.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: CARDS }));
const D = dailies(o).map(text), cardOf = (t) => { const i = t.indexOf(MATH); return i < 0 ? "" : t.slice(i, t.indexOf("Today’s work", i) > 0 ? t.indexOf("Today’s work", i) : i + 500); };
{ ok(D.length === 5 && D.every((t) => t.indexOf(MATH) >= 0) && text(was.student).indexOf(MATH) < 0, "each of the five daily pages carries Today's math (before: none)", D.length);
  ok((o.student || "").split('<div class="page"').length === (was.student || "").split('<div class="page"').length, "no page is added: the card sits on the daily page");
  const mon = cardOf(D[0]), tue = cardOf(D[1]), all = D.map(cardOf).join(" ");
  ok(/1\. 7×8 =/.test(mon) && /2\. 6×9 =/.test(mon) && /3\. 23 × 3 =/.test(mon) && mon.indexOf("9×9") < 0, "Monday: the cards being learned first, as the drill asks them, at most two from one deck (the third math fact waits)", mon);
  ok(tue.indexOf("7×8") < 0 && /9×9/.test(tue) && /A library had 1,250 books/.test(tue), "Tuesday: a different set, the next learning card and the one missed lately", tue);
  ok(all.indexOf("4×4") < 0 && all.indexOf("ribbon") < 0 && all.indexOf("because") < 0 && all.indexOf("volcano") < 0 && all.indexOf("dime") < 0 && all.indexOf("Ohio") < 0, "never a parked card, a picture question, or a card of another deck");
  ok(/Which is bigger: ¼ or ¾\?/.test(all) && /Round 43 to the nearest 10/.test(all) && /347 \+ 235 =/.test(all) && /Each table seats 4 children/.test(all), "over the week the other math decks take their turn (fractions, place value, adding, a word problem)");
  const one = NB.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: [c("Math Facts", "7×8", "56")] })), d1 = dailies(one).map(text).map(cardOf);
  ok(d1.every((t) => /1\. 7×8 =/.test(t) && !/2\./.test(t)), "a child with one math card gets that one question, not a padded list", d1[0]); }

console.log("(d) the answers");
{ const st = text(o.student), pa = text(o.parent);
  ok(st.indexOf("three fourths") < 0 && st.indexOf("1,725 books") < 0 && st.indexOf("28 children") < 0 && !/7×8 = 56/.test(st), "no answer is on the child's pages");
  ok(/Today’s math on each daily page/.test(pa) && /Monday: 1\. 56 · 2\. 54 · 3\. 69/.test(pa) && /1,725 books/.test(pa) && /Friday:/.test(pa), "the parent guide has one line per day with the answers", pa.slice(pa.indexOf("Today’s math"), pa.indexOf("Today’s math") + 300));
  const x = NB.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: [c("Math Facts", "<b>2+2</b>", "<i>4</i>")] }));
  ok((x.student || "").indexOf("<b>2+2</b>") < 0 && (x.parent || "").indexOf("<i>4</i>") < 0, "a card's words are escaped on both pages"); }

console.log("(e) Short practice, and the same week twice");
{ const sh = { masteryItems: CARDS, nbShort: true };
  ok(both(NB.generate("cy", ctxFor("cy", "3rd Grade", sh))) === both(OLD.generate("cy", ctxFor("cy", "3rd Grade", sh))), "a ⏱ Short practice notebook is byte for byte as before");
  ok(both(NB.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: CARDS }))) === both(o), "the same week built again is the same");
  const next = NB.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: CARDS, weekNum: "week17" })), N = dailies(next).map(text).map(cardOf);
  ok(N[0] === cardOf(D[0]) && N.join("|") !== D.map(cardOf).join("|"), "another week starts with the learning cards again and takes its own turn through the learned ones"); }

console.log("(f) with the daily ladders on");
{ const L = NB.ladders, FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" }, lads = {};
  Object.keys(FILES).forEach((k) => { const tr = L.track(k, JSON.parse(rd("ladders/" + FILES[k] + ".json")), k === "number" ? { shared: true } : undefined), lv = L.defaultLevel(k, "3") || null;
    const st = { on: true, lv: lv, lvFrom: "grade", opt: false, cur: null, days: null, wf: null };
    lads[k] = Object.assign(st, { ready: true, next: lv ? L.next(tr, st, 16, L.perWeek[k]) : null }); });
  const withLad = (extra) => ctxFor("cy", "3rd Grade", Object.assign({ masteryItems: CARDS, ladders: lads }, extra || {}));
  const lo = NB.generate("cy", withLad()), LD = dailies(lo).map(text), plain = NB.generate("cy", withLad({ masteryItems: [] }));
  ok(LD.length === 5 && LD.every((t) => /circle the letter/i.test(t)), "the ladders are on: each daily page is the day's-practice page", LD.length);
  ok(LD.every((t) => t.indexOf(MATH) >= 0) && /1\. 7×8 =/.test(cardOf(LD[0])) && /9×9/.test(cardOf(LD[1])), "each of those five pages carries Today's math, the same questions as without the ladders", LD.map((t) => t.indexOf(MATH) >= 0));
  ok(text(lo.student).split(MATH).length - 1 === 5 && /Monday: 1\. 56 · 2\. 54 · 3\. 69/.test(text(lo.parent)), "once a day on the child's pages, and the parent guide's answers match them");
  ok(text(plain.student).indexOf(MATH) < 0 && text(plain.parent).indexOf(MATH) < 0 && both(plain) === both(OLD.generate("cy", withLad({ masteryItems: [] }))), "the same child with no math card: no card, no answers line, byte for byte as before");
  ok(both(NB.generate("cy", withLad())) === both(lo) && both(NB.generate("cy", ctxFor("cy", "3rd Grade", { masteryItems: CARDS }))) === both(o), "built again, with and without the ladders: the same (the daily page builder was put back)");
  ok(both(NB.generate("dee", withLad({ nbKidName: "Dee", kidName: "Dee", grade: "5th Grade" }))) === both(OLD.generate("dee", withLad({ nbKidName: "Dee", kidName: "Dee", grade: "5th Grade" }))), "a 5th–6th notebook built right after, ladders on: byte for byte as before"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

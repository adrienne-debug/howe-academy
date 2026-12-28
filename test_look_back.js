// 🔁 LOOKBACK — the daily "Look back" box (2026-12-27, her "Build this mix"). Run: node test_look_back.js
//   (a) one block; which cards can be a printed question  (b) every notebook: how many a day, no card twice in a week, no page
//   added, answers on the guide only  (c) byte for byte as before: no cards, Short practice, ctx.lookBack false, Pre-K and K
//   (d) the test boxes and the word of the day do not change; Lincoln never has more than two long answers  (e) a notebook with no drills
"use strict";
const fs = require("fs"), path = require("path");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
let pass = 0, fail = 0;
const ok = (c, n, d) => { if (c) { pass++; console.log("  ✓ " + n); } else { fail++; console.log("  ✗ " + n + (d === undefined ? "" : "  → " + JSON.stringify(d).slice(0, 500))); } };
const OUT = require("./test_fixtures/look_back_out.js").nb;
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const load = (src) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; new Function("window", "document", src)(w, undefined); return w; };
const NB = load(SRC).HoweNotebooks, OLD = load(OUT(SRC)).HoweNotebooks;
const T = load(SRC.replace("  // LOOKBACK_END\n", "  window.LB = { ask: lbkAsk, week: lbkWeek };\n  // LOOKBACK_END\n")).LB;
const DN = ["monday", "tuesday", "wednesday", "thursday", "friday"], DATES = {}; DN.forEach((d, i) => { DATES[d] = "January " + (11 + i); });
const DECKS = { "State Capitals": ["Utah", "Salt Lake City"], "Vocabulary": ["brave", "not afraid"], "Science": ["seed", "it grows into a plant"], "Greek & Latin Roots": ["port", "carry"], "Measurements": ["1 foot", "12 inches"], "Multiply and Divide": ["6 × 7", "42"], "Grammar Practice": ["Past tense of: run", "ran"], "Presidents": ["1st President", "George Washington"] };
const cards = []; Object.keys(DECKS).forEach((d, i) => { for (let j = 0; j < 9; j++) { const p = DECKS[d][0], q = j ? (d === "Measurements" ? p.replace("foot", ["foot", "yard", "mile", "pint", "quart", "gallon", "cup", "ton", "pound"][j]) : d === "Presidents" ? (j + 1) + "th President" : d === "Multiply and Divide" ? (j + 30) + " × 7" : p + "abcdefghi"[j]) : p;
  cards.push({ id: "c" + i + "_" + j, subject: d, prompt: q, answer: DECKS[d][1] + (j && !/Measure/.test(d) ? " " + "abcdefghi"[j] : ""), status: j === 7 ? "introduction" : j === 8 ? "parked" : "active", tier: ["daily", "weekly", "bi_weekly", "monthly", "graduated"][j % 5], recentMiss: j === 2 && i % 2 ? 1 : 0, drop_count: 0 }); } });
const ctx = (k, g, over) => Object.assign({ kidName: "Rosie", nbKidName: "Rosie", grade: g, weekNum: "week20", weekDates: "January 11–15, 2027", weekData: { dates: DATES, tasks: DN.flatMap((d) => ["📖 Reading", "🧮 Math"].map((t) => ({ who: k, day: d, title: t, time: "8:00 AM" }))) }, extraPages: {}, units: [], masteryItems: cards, letterSounds: {} }, over || {});
const qs = (h) => [...h.matchAll(/<div class="lbk-q"[\s\S]*?<\/div>/g)].map((m) => m[0].replace(/<[^>]+>/g, "").replace(/ 🔁$/, "")), pages = (h) => (h.match(/class="page"/g) || []).length;

console.log("(a) the questions");
ok(SRC.split("// LOOKBACK_START").length === 2 && SRC.split("// LOOKBACK_END").length === 2, "one LOOKBACK block");
{ const q = (d, p, a) => { const x = T.ask({ subject: d, prompt: p, answer: a }); return x && x.q + " = " + x.a; };
  ok(q("State Capitals", "Ohio", "Columbus") === "What is the capital of Ohio? = Columbus" && q("World Geography", "Bahamas", "Nassau") === "What is the capital of the Bahamas? = Nassau", "capitals");
  ok(q("Math Facts", "8+6", "14") === "8 + 6 = = 14" && q("Vocabulary", "brave", "not afraid") === "What does “brave” mean? = not afraid", "a sum and a word");
  ok(["Letters", "Sight Words", "Spelling", "Flags", "Counting"].every((d) => q(d, "a", "b") === null), "decks with no written answer are left out");
  ok(q("Fractions", "What part is colored?", "½") === null && q("Vocabulary", "brave", "") === null && q("Nouns & Pronouns", "<u>dog</u>", "noun") === null, "a card that needs its picture, has no back or carries marks is left out"); }
console.log("(b) every notebook");
[["lucy", "1st Grade", 2], ["ellis", "4th Grade", 3], ["lincoln", "6th Grade", 4], ["zara", "4th Grade", 3], ["ben", "2nd Grade", 2], ["cy", "3rd Grade", 3], ["dee", "5th Grade", 4], ["sam", "8th Grade", 4]].forEach(([k, g, n]) => {
  const a = NB.generate(k, ctx(k, g)), b = OLD.generate(k, ctx(k, g)), Q = qs(a.student), bare = Q.map((x) => x.replace(/^\d\./, ""));
  ok(Q.length === n * 5 && new Set(bare).size === Q.length, k + ": " + n + " a day, no card twice in the week", [Q.length, new Set(bare).size]);
  ok(pages(a.student) === pages(b.student) && JSON.stringify(NB.generate(k, ctx(k, g))) === JSON.stringify(a), k + ": no page added, a reprint is the same", [pages(b.student), pages(a.student)]);
  ok(!bare.some((x) => /h mean|h\?|i mean|i\?/.test(x) && /brave[hi]|Utah[hi]|seed[hi]/.test(x)), k + ": no card still being learned, none parked");
  ok(/Look back/i.test(a.parent) && !qs(a.parent).length && !/Salt Lake City/.test(a.student.replace(/<style[\s\S]*?<\/style>/g, "").replace(b.student, "")) || /Salt Lake City/.test(b.student), k + ": the answers are on the guide, not on the child's page"); });
console.log("(c) as before");
{ const same = (k, g, over) => JSON.stringify(NB.generate(k, ctx(k, g, over))) === JSON.stringify(OLD.generate(k, ctx(k, g, over)));
  const K = [["lucy", "1st Grade"], ["ellis", "4th Grade"], ["lincoln", "6th Grade"], ["ben", "2nd Grade"], ["cy", "3rd Grade"], ["dee", "5th Grade"], ["sam", "8th Grade"], ["zara", "4th Grade"]];
  ok(K.every(([k, g]) => same(k, g, { masteryItems: [] })), "no cards"); ok(K.every(([k, g]) => same(k, g, { lookBack: false })), "the box turned off");
  ok(["ben", "cy", "dee", "sam"].every((k) => same(k, "3rd Grade", { nbShort: true })), "⏱ Short practice"); ok(["julian", "caleb"].every((k) => same(k, "Pre-K")), "Pre-K and K"); }
console.log("(d) the boys' test boxes");
{ const cut = (h) => h.split(/(?=<div)/).filter((x) => /CogAT|Iowa|Conventions|Which version fixes|WORD OF THE DAY/i.test(x)).map((x) => x.replace(/\s+/g, " ")).join("|");
  const bad = []; ["lincoln", "ellis"].forEach((k) => { for (let w = 16; w < 34; w += 3) { const c = ctx(k, k === "ellis" ? "4th Grade" : "6th Grade", { weekNum: "week" + w }); if (cut(NB.generate(k, c).student) !== cut(OLD.generate(k, c).student)) bad.push(k + w); } });
  ok(!bad.length, "Iowa, CogAT, language and word of the day: the same in six weeks", bad);
  let most = 0; for (let w = 1; w < 30; w++) { const P = T.week(ctx("lincoln", "6th Grade"), DN, w, { n: 4, most: 74, longs: 2 }); DN.forEach((d) => { most = Math.max(most, P[d].filter((c) => c.long).length); }); } ok(most > 0 && most <= 2, "Lincoln: two long answers a day at most", most);
  const L = NB.generate("lincoln", ctx("lincoln", "6th Grade")).student; ok(!/use <em>yesterday/.test(L) && /One thing I'm grateful/.test(L) && !/3 things I'm grateful/.test(L), "it takes the place of yesterday's word and two grateful lines"); }
console.log("(e) no drills");
{ const c = ctx("cy", "3rd Grade", { lookBack: "paper", masteryItems: cards.map((x, i) => Object.assign({}, x, x.status === "active" ? { lookBack: i % 3 ? "recent" : "wait" } : {})) }), o = NB.generate("cy", c), waits = c.masteryItems.filter((x) => x.lookBack === "wait").map((x) => T.ask(x)).filter(Boolean).map((x) => x.q), Q = qs(o.student).map((x) => x.replace(/^\d\./, ""));
  ok(Q.length === 15 && !Q.some((q) => waits.indexOf(q) >= 0), "a card whose week has not come waits"); ok((o.parent.match(/New cards this week/g) || []).length === 2 && !/New cards this week/.test(o.student), "one page of the week's new cards, for the grown-up"); }
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

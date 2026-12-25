// 🌱 The 📚 5th–6th grade notebook's Memory & Civics, Money & Life Skills and All About Me pages follow the units that are on
// (LIB56RULE; Adrienne 2026-12-25, the 5th–6th build's piece 13; her rule 2026-12-18: everything in the notebook is tied to a
// unit that is on). Run: node test_lib56_rule.js
//   (a) the marks: one block in notebooks.js right under LIB34MATH; the fixture takes exactly that out; nothing of it elsewhere
//   (b) cut out → the old notebook; with it, every other notebook and band, and a 5th–6th child with the units on, are byte for
//       byte the same
//   (c) each page waits for its own unit; Wilderness Skills is left alone
//   (d) Mom's switch wins; Short practice is left alone
//   (e) the parent guide and NB.waitingPages name what waits
// Names, words and numbers in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = require("./test_fixtures/lib56_math_out.js").nb(rd("notebooks.js")), IX = rd("index.html"), FX = require("./test_fixtures/lib56_rule_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // LIB56RULE_START", E = "  // LIB56RULE_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// LIB56RULE_START") && once(src, "// LIB56RULE_END"), "one LIB56RULE block, marked start and end");
ok(A === src.indexOf("  // LIB34MATH_END\n") + "  // LIB34MATH_END\n".length, "it sits right under LIB34MATH");
const BLK = src.slice(A, B + E.length), BC = code(BLK), oldSrc = FX.nb(src);
ok(oldSrc === src.slice(0, A) + src.slice(B + E.length) && FX.nb(oldSrc) === oldSrc && !/\bl56[A-Z]|\bL56_|LIB56RULE/.test(oldSrc), "the fixture cuts exactly the block; a tree without it is returned as it is; nothing of it is outside the block");
ok(!/LIB56RULE|\bl56[A-Z]|\bL56_/.test(IX), "index.html has nothing of it");   // whole names only: SPELL56 (2026-12-25) has names of its own that end in l56 (_spl56Was, spl56…), combined 2026-12-25
ok(/2026-12-25/.test(BLK) && /please do for 5th 6th/.test(BLK) && /2026-12-18/.test(BLK) && /should be tied to a unit/.test(BLK.replace(/\n\s*\/\/\s*/g, " ")), "the block cites the ask, the rule and their dates");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\//.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC), "no child's or family's name in the block's code");
ok(/finally \{ L34_CUR = null; \}/.test(BLK) && /typeof l34Plan === "function" && typeof lurBuild === "function"/.test(BLK), "the week's state is put back after a build; the block is inert when LIB34RULE is cut out");
{ const noRule = require("./test_fixtures/lib34_rule_out.js").nb(src);
  ok(!/LIB56RULE|LIB34RULE|LIB34MATH/.test(noRule), "the 3rd–4th rule's fixture takes this block out first (it asks that block's plan by name)"); }

const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const NB = load(src, TYPES), OLD = load(oldSrc, TYPES);
const T = { reading: JSON.parse(rd("ladders/read_and_answer.json")), number: JSON.parse(rd("ladders/number_thinking.json")), reasoning: JSON.parse(rd("ladders/reasoning.json")) };
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const ladFor = (N, lv) => { const L = N.ladders, o = {};
  Object.keys(T).forEach((k) => { const st = { on: true, lv: lv, lvFrom: "saved", opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, st, { ready: true, next: L.next(L.track(k, T[k]), st, 16, L.perWeek[k]) }); });
  return o; };
const ME = { name: "Dee Quillfeather", address: ["12 Oak Lane", "Springfield, NC 27000"], mom_phone: "555-0100", dad_phone: "555-0101" };
const ctxFor = (N, kid, grade, lv, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], personal: ME, ladders: lv ? ladFor(N, lv) : null }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const card = (deck, name) => ({ subject: deck, prompt: name, status: "active" });
const UNITS_ON = { masteryItems: [card("State Capitals", "North Carolina"), card("Money", "How much is a dime worth?")], aboutMePath: { on: true, step: 5 } };
const has = (o, label) => (o.student || "").indexOf(label) >= 0;
const CIV = "Memory Work &amp; Civics", MON = "Life Skills", WILD = "Wilderness &amp; Surv";
const cut = (o) => (o.student || "").split('<div class="page"').length;
const build = (N, extra, grade) => N.generate("dee", ctxFor(N, "dee", grade || "5th Grade", grade === "6th Grade" ? "g6" : "g5", extra));

console.log("(b) nothing else changes");
{ const kids = [["ben", "1st Grade", "g1"], ["cy", "3rd Grade", "g3"], ["sam", "7th Grade", "g7"], ["zara", "4th Grade", "g4"], ["lincoln", "6th Grade", null], ["ellis", "4th Grade", null], ["lucy", "1st Grade", null], ["julian", "Pre-K", null]];
  const bad = kids.filter((k) => { try { return both(NB.generate(k[0], ctxFor(NB, k[0], k[1], k[2]))) !== both(OLD.generate(k[0], ctxFor(OLD, k[0], k[1], k[2]))); } catch (e) { return true; } }).map((k) => k[0]);
  ok(bad.length === 0, "1st–2nd, 3rd–4th, 7th–8th, the 4th grade notebook and each child's own notebook are byte for byte as before, with no unit on", bad);
  ok(both(build(NB, UNITS_ON)) === both(build(OLD, UNITS_ON)) && both(build(NB, UNITS_ON, "6th Grade")) === both(build(OLD, UNITS_ON, "6th Grade")), "a 5th and a 6th grader with a State Capitals card, a Money card and the About Me path on: byte for byte as before");
  const o = build(OLD, {}); ok(has(o, CIV) && has(o, MON) && has(o, "All About Me") && has(o, WILD), "before: with no unit on, the 5th–6th notebook printed all four built-in pages"); }

console.log("(c) each page waits for its own unit");
{ const o = build(NB, {}), o6 = build(NB, {}, "6th Grade");
  ok(!has(o, CIV) && !has(o, MON) && !has(o, "Memory Test") && !has(o6, CIV) && !has(o6, MON), "no unit on: Memory & Civics, Money & Life Skills and All About Me do not print, in 5th or in 6th grade", [has(o, CIV), has(o, MON)]);
  ok(cut(o) === cut(build(OLD, {})) - 3 && has(o, "The week ahead") && has(o, "Looking back"), "the notebook is three pages shorter and the rest still prints", [cut(o), cut(build(OLD, {}))]);
  ok(has(o, WILD), "Wilderness Skills still prints: no unit teaches it, so it has nothing to wait for");
  const a = build(NB, { masteryItems: [card("State Capitals", "Ohio")] }); ok(has(a, CIV) && !has(a, MON), "a State Capitals card brings Memory & Civics back, and only it");
  const u = build(NB, { units: [{ us: { stage: 2 } }] }); ok(has(u, CIV), "so does the US Path");
  const m = build(NB, { masteryItems: [card("Money", "Saving: What is a budget?")] }); ok(has(m, MON) && !has(m, CIV), "a Money card brings Money & Life Skills back, and only it");
  const am = build(NB, { aboutMePath: { on: true, step: 2 } }), amOld = build(OLD, { aboutMePath: { on: true, step: 2 } });
  ok(cut(am) === cut(o) + (cut(amOld) - cut(build(OLD, {})) + 1), "the About Me path brings All About Me back", [cut(am), cut(o), cut(amOld)]);
  const x = build(NB, { masteryItems: [card("Vocabulary", "advocate"), card("Science", "nucleus")] }); ok(!has(x, CIV) && !has(x, MON), "cards of other decks start neither page"); }

console.log("(d) Mom's switch, Short practice");
{ const o = build(NB, { extraPages: { memoryCivics: { on: true }, moneyLife: { on: true } } });
  ok(has(o, CIV) && has(o, MON), "a page Mom set herself (on saved as true) prints with no unit on");
  const off = build(NB, { extraPages: { memoryCivics: { on: false } } });
  ok(!has(off, CIV) && (off.parent || "").indexOf("Memory & Civics (starts") < 0 && (off.parent || "").indexOf("Money & Life Skills (starts") >= 0, "a page Mom switched off stays off and is not named as waiting; the others are");
  const sh = { nbShort: true };
  ok(both(build(NB, sh)) === both(build(OLD, sh)) && NB.waitingPages("dee", ctxFor(NB, "dee", "5th Grade", "g5", sh)).length === 0, "a ⏱ Short practice notebook is byte for byte as before, and nothing is listed as waiting"); }

console.log("(e) the guide and the app's list");
{ const o = build(NB, {}), p = o.parent || "";
  ok(/Waiting for a unit: /.test(p) && p.indexOf("Memory & Civics (starts with the 🇺🇸 US Path") > 0 && p.indexOf("Money & Life Skills (starts with the 💰 Money Path)") > 0 && p.indexOf("All About Me (starts with the 🙋 About Me path") > 0, "the parent guide names the three waiting pages and what starts each");
  ok(!/Waiting for a unit/.test(build(NB, UNITS_ON).parent || ""), "no line when nothing waits");
  const w = NB.waitingPages("dee", ctxFor(NB, "dee", "5th Grade", "g5")), w2 = NB.waitingPages("dee", ctxFor(NB, "dee", "5th Grade", "g5", UNITS_ON)), w7 = NB.waitingPages("sam", ctxFor(NB, "sam", "7th Grade", "g7")), w3 = NB.waitingPages("cy", ctxFor(NB, "cy", "3rd Grade", "g3"));
  ok(Array.isArray(w) && w.length === 3 && /Memory & Civics/.test(w[0]) && w2.length === 0 && w7.length === 0, "NB.waitingPages lists the same three for the 5th–6th notebook, none with the units on, none for 7th–8th", [w, w2, w7]);
  ok(w3.length === 3 && JSON.stringify(w3) === JSON.stringify(OLD.waitingPages("cy", ctxFor(OLD, "cy", "3rd Grade", "g3"))), "the 3rd–4th notebook's waiting list is as before (three, each named once)", w3);
  const two = build(NB, {}); ok(both(two) === both(o), "the same week built twice is the same"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

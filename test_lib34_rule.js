// 🌱 The 📚 3rd–4th grade notebook's Memory & Civics, Money & Life Skills and All About Me pages follow the units that are on
// (LIB34RULE; Andrew 2026-12-24: "do research and all the things we did for the prek-k and 1st-2nd with 3rd 4th … and get it all
// into units"; his rule 2026-12-18: "Everything that he's learning in his notebook should be tied to a unit, and the unit should
// be on"). The readiness check of 2026-12-24 found the one-tap 3rd–4th notebook printing all three with no unit on.
// Run: node test_lib34_rule.js
//   (a) the marks: one block in notebooks.js right under NBWAITNOTE, no other line; the fixture takes exactly that out
//   (b) cut out → every notebook the old one; with it, every notebook that is not the 3rd–4th library one is byte for byte the
//       same, and so is a 3rd–4th child with the units on
//   (c) each page waits for its own unit and comes back with it
//   (d) Mom's own switch wins; a switched-off page stays off and is not named; Short practice is left alone
//   (e) the parent guide and the app's waiting list name each waiting page
// Names, words and numbers in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const src = require("./test_fixtures/lib34_math_out.js").nb(rd("notebooks.js")), IX = rd("index.html"), FX = require("./test_fixtures/lib34_rule_out.js");   // 🧮 LIB34MATH (2026-12-24, test_lib34_math.js) sits right under this block and wraps lurBuild too: taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // LIB34RULE_START", E = "  // LIB34RULE_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// LIB34RULE_START") && once(src, "// LIB34RULE_END"), "one LIB34RULE block, marked start and end");
ok(A === src.indexOf("  // NBWAITNOTE_END\n") + "  // NBWAITNOTE_END\n".length, "it sits right under NBWAITNOTE");
const BLK = src.slice(A, B + E.length), BC = code(BLK), oldSrc = FX.nb(src);
ok(oldSrc === src.slice(0, A) + src.slice(B + E.length) && FX.nb(oldSrc) === oldSrc && !/l34[A-Z]|(?<!SPEL)L34_|LIB34RULE/.test(oldSrc)   /* "L34_" is also the tail of NB_SPELL34_START / _END, another block's marks */, "the fixture cuts exactly the block; a tree without it is returned as it is; nothing of it is outside the block");
ok(!/LIB34RULE|l34Plan|L34_/.test(IX), "index.html has nothing of it");
ok(/2026-12-24/.test(BLK) && /get it all into units/.test(BLK) && /2026-12-18/.test(BLK) && /should be tied to a unit/.test(BLK), "the block cites the ask, the rule and their dates");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\//.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC), "no child's or family's name in the block's code");
ok(/finally \{ L34_CUR = null; \}/.test(BLK) && /typeof lbGuidePage === "function" && typeof xpOn === "function"/.test(BLK), "the week's state is put back after a build; the block is inert when the page library is cut out");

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
const ME = { name: "Cy Quillfeather", address: ["12 Oak Lane", "Springfield, NC 27000"], mom_phone: "555-0100", dad_phone: "555-0101" };
const ctxFor = (N, kid, grade, lv, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], personal: ME, ladders: lv ? ladFor(N, lv) : null }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const card = (deck, name) => ({ subject: deck, prompt: name, status: "active" });
const UNITS_ON = { masteryItems: [card("State Capitals", "North Carolina"), card("Money", "How much is a dime worth?")], aboutMePath: { on: true, step: 5 } };
const has = (o, label) => (o.student || "").indexOf(label) >= 0;
const CIV = "Memory Work &amp; Civics", MON = "Save · Spend · Give", ME_PAGE = "All About Me";
const build = (N, extra) => N.generate("cy", ctxFor(N, "cy", "3rd Grade", "g3", extra));

console.log("(b) nothing else changes");
{ const kids = [["ben", "1st Grade", "g1"], ["dee", "5th Grade", "g5"], ["sam", "7th Grade", "g7"], ["zara", "4th Grade", "g4"], ["lincoln", "6th Grade", null], ["ellis", "4th Grade", null], ["lucy", "1st Grade", null], ["julian", "Pre-K", null]];
  const bad = kids.filter((k) => { try { return both(NB.generate(k[0], ctxFor(NB, k[0], k[1], k[2]))) !== both(OLD.generate(k[0], ctxFor(OLD, k[0], k[1], k[2]))); } catch (e) { return true; } }).map((k) => k[0]);
  ok(bad.length === 0, "1st–2nd, 5th–6th, 7th–8th, the 4th grade notebook and each child's own notebook are byte for byte as before, with no unit on", bad);
  ok(both(build(NB, UNITS_ON)) === both(build(OLD, UNITS_ON)), "a 3rd–4th child with a State Capitals card, a Money card and the About Me path on: byte for byte as before");
  const o = build(OLD, {}); ok(has(o, CIV) && has(o, MON) && has(o, ME_PAGE), "before: with no unit on, the 3rd–4th notebook printed all three pages"); }

console.log("(c) each page waits for its own unit");
{ const o = build(NB, {});
  ok(!has(o, CIV) && !has(o, MON) && (o.student || "").indexOf("🙋 All About Me") < 0 && !has(o, "My full name"), "no unit on: Memory & Civics, Money & Life Skills and All About Me do not print", [has(o, CIV), has(o, MON)]);
  ok((o.student || "").split('<div class="page"').length < (build(OLD, {}).student || "").split('<div class="page"').length && has(o, "My week"), "the notebook is three pages shorter and the rest still prints");
  const a = build(NB, { masteryItems: [card("State Capitals", "Ohio")] }); ok(has(a, CIV) && !has(a, MON), "a State Capitals card brings Memory & Civics back, and only it");
  const u = build(NB, { units: [{ us: { stage: 2 } }] }); ok(has(u, CIV), "so does the US Path");
  const m = build(NB, { masteryItems: [card("Money", "How much is a nickel worth?")] }); ok(has(m, MON) && !has(m, CIV), "a Money card brings Money & Life Skills back, and only it");
  const am = build(NB, { aboutMePath: { on: true, step: 2 } }), amOld = build(OLD, { aboutMePath: { on: true, step: 2 } });
  const cut = (o) => (o.student || "").split('<div class="page"').length;
  ok(cut(am) === cut(build(NB, {})) + (cut(amOld) - cut(build(OLD, {})) + 1), "the About Me path brings All About Me back", [cut(am), cut(build(NB, {})), cut(amOld), cut(build(OLD, {}))]);
  const x = build(NB, { masteryItems: [card("Sight Words", "the"), card("Science", "volcano")] }); ok(!has(x, CIV) && !has(x, MON), "cards of other decks start neither page"); }

console.log("(d) Mom's switch, Short practice");
{ const o = build(NB, { extraPages: { memoryCivics: { on: true }, moneyLife: { on: true } } });
  ok(has(o, CIV) && has(o, MON), "a page Mom set herself (on saved as true) prints with no unit on");
  const off = build(NB, { extraPages: { memoryCivics: { on: false } } });
  ok(!has(off, CIV) && (off.parent || "").indexOf("Memory & Civics (starts") < 0 && (off.parent || "").indexOf("Money & Life Skills (starts") >= 0, "a page Mom switched off stays off and is not named as waiting; the others are");
  const sh = { nbShort: true };
  ok(both(build(NB, sh)) === both(build(OLD, sh)) && NB.waitingPages("cy", ctxFor(NB, "cy", "3rd Grade", "g3", sh)).length === 0, "a ⏱ Short practice notebook is byte for byte as before, and nothing is listed as waiting"); }

console.log("(e) the guide and the app's list");
{ const o = build(NB, {}), p = o.parent || "";
  ok(/Waiting for a unit: /.test(p) && p.indexOf("Memory & Civics (starts with the 🇺🇸 US Path") > 0 && p.indexOf("Money & Life Skills (starts with the 💰 Money Path)") > 0 && p.indexOf("All About Me (starts with the 🙋 About Me path") > 0, "the parent guide names the three waiting pages and what starts each");
  ok(!/Waiting for a unit/.test(build(NB, UNITS_ON).parent || ""), "no line when nothing waits");
  const w = NB.waitingPages("cy", ctxFor(NB, "cy", "3rd Grade", "g3")), w2 = NB.waitingPages("cy", ctxFor(NB, "cy", "3rd Grade", "g3", UNITS_ON)), wb = NB.waitingPages("dee", ctxFor(NB, "dee", "5th Grade", "g5"));
  ok(Array.isArray(w) && w.length === 3 && /Memory & Civics/.test(w[0]) && w2.length === 0 && wb.length === 0, "NB.waitingPages lists the same three for the 3rd–4th notebook, none with the units on, none for another band", [w, w2, wb]);
  ok(JSON.stringify(NB.waitingPages("ben", ctxFor(NB, "ben", "1st Grade", "g1"))) === JSON.stringify(OLD.waitingPages("ben", ctxFor(OLD, "ben", "1st Grade", "g1"))), "the 1st–2nd notebook's waiting list is as before"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

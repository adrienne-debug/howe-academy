// 📖 Read and answer waits for the 📖 Story Words Path (READWAIT; Andrew 2026-12-23, asked "Should the Read and answer page wait
// until Story Words is on? It prints either way now": "i think when its on"; his rule 2026-12-18: everything in the notebook is
// tied to a unit that is on).
// Run: node test_read_wait.js
// What this checks:
//   (a) the marks: one block in notebooks.js right under LIBUNITRULE, one guarded line in generate(), nothing else; the fixture
//       test_fixtures/read_wait_out.js takes exactly that out; no DOM, no Firebase, no window, no name; index.html untouched
//   (b) the 1st-grade notebook and the 📚 1st–2nd notebook with the reading ladder on and NO Story Words card: no Read and answer
//       page, no answers, no place saved; every other page is the page it was
//   (c) the same two with a Story Words card: byte for byte what they printed before (Read and answer and the Story words page)
//   (d) left alone, byte for byte: every other child's own notebook, the starter, a Pre-K look, 🤖 4th grade, 📚 3rd–4th, 5th–6th
//       and 7th–8th, a ⏱ Short practice notebook, and a notebook whose reading ladder is off
//   (e) the 📚 notebook's parent guide says what the pages wait for, only while they wait; the child's copy never does
// Names, words and cards in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 🌱 NBWAITNOTE (2026-12-23, test_nb_wait_note.js): the app's list of waiting pages names this block's helpers, taken out of notebooks.js first
const src = require("./test_fixtures/nb_wait_note_out.js").nb(rd("notebooks.js")), IX = rd("index.html"), FX = require("./test_fixtures/read_wait_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // READWAIT_START", E = "  // READWAIT_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// READWAIT_START") && once(src, "// READWAIT_END"), "one READWAIT block, marked start and end");
ok(A === src.indexOf("  // LIBUNITRULE_END\n") + "  // LIBUNITRULE_END\n".length, "it sits right under LIBUNITRULE");
const BLK = src.slice(A, B + E.length), BC = code(BLK);
const HOOK = '    if (typeof rdwBuild === "function") g = rdwBuild(kid, g);   // READWAIT: Read and answer waits for the 📖 Story Words Path (the 1st-grade and 📚 1st–2nd notebooks)\n';
const oldSrc = FX.nb(src);
ok(once(src, HOOK) && src.indexOf(HOOK) < src.indexOf("    var out = g.build(ctx);\n") && src.indexOf(HOOK) > src.indexOf("  function generate(kid, ctx) {"), "one guarded line in generate(), before the build");
ok(oldSrc === (src.slice(0, A) + src.slice(B + E.length)).replace(HOOK, "") && FX.nb(oldSrc) === oldSrc && !/rdw[A-Z]|RDW_|READWAIT/.test(oldSrc), "the fixture cuts exactly the block and the line; a tree without them is returned as it is");
ok(!/READWAIT|rdwBuild|RDW_/.test(IX), "index.html has nothing of it");
ok(/2026-12-23/.test(BLK) && /i think when its on/.test(BLK) && /2026-12-18/.test(BLK), "the block cites the ask, the rule and their dates");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\//.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC) && (BC.match(/lucy/gi) || []).every((w) => w === "lucy") && (BC.match(/GENERATORS\.lucy/g) || []).length === (BC.match(/lucy/g) || []).length, "no family name in the block's code; the 1st-grade notebook is named only as its builder's key");
ok(/finally \{ RDW_CUR = null; \}/.test(BLK), "the build's state is put back after a build");

const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const NB = load(src, TYPES), OLD = load(oldSrc, TYPES);
const T = { reading: JSON.parse(rd("ladders/read_and_answer.json")), number: JSON.parse(rd("ladders/number_thinking.json")), reasoning: JSON.parse(rd("ladders/reasoning.json")) };
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const ladFor = (N, lv, off) => { const L = N.ladders, o = {};
  Object.keys(T).forEach((k) => { const st = { on: !(off && off[k]), lv: lv, lvFrom: "saved", opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, st, { ready: true, next: L.next(L.track(k, T[k]), st, 16, L.perWeek[k]) }); });
  return o; };
// Story Words cards as the app sends them (index.html STORYWORDS: one flip deck, the question on the front)
const SW = [{ id: "sw1", subject: "Story Words", prompt: "What do we call who a story is about? (character)", status: "introduction" }, { id: "sw2", subject: "Story Words", prompt: "Who is the character in “Pip Digs”?", status: "introduction" }];
const ctxFor = (N, kid, grade, lv, extra, off) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], ladders: lv ? ladFor(N, lv, off) : null }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const labels = (h) => (String(h).match(/<div class="page-label">[^<]*/g) || []).map((s) => s.replace('<div class="page-label">', ""));
const reads = (o) => labels(o.student).filter((l) => /^Read and answer/i.test(l)).length;
const pages = (h) => { const m = {}; String(h).split('<div class="page-label">').slice(1).forEach((p) => { m[p.slice(0, p.indexOf("<"))] = p; }); return m; };
const gen = (N, kid, grade, lv, extra, off) => N.generate(kid, ctxFor(N, kid, grade, lv, extra, off));
const WHO = [["lucy", "the 1st-grade notebook"], ["ben", "the 📚 1st–2nd notebook"]];

console.log("(b) no Story Words card: the pages wait");
WHO.forEach(([kid, word]) => {
  const now = gen(NB, kid, "1st Grade", "g1"), was = gen(OLD, kid, "1st Grade", "g1");
  ok(reads(was) >= 1 && was.readingCursor, word + " without the block: Read and answer prints and its place is saved (what it did before)");
  ok(reads(now) === 0 && !/Read and answer/i.test(labels(now.student).join("|")) && !now.readingCursor && labels(now.parent).filter((l) => /Read and answer/i.test(l)).length === 0, word + ": no Read and answer page, no answer page, no place saved", labels(now.student));
  const pn = pages(now.student), po = pages(was.student), rest = Object.keys(po).filter((k) => !/^Read and answer/i.test(k));
  const moved = rest.filter((k) => pn[k] !== po[k]);
  ok(rest.length >= 8 && Object.keys(pn).length === rest.length && !moved.length, word + ": every other page is byte for byte the page it was (" + rest.length + " pages)", moved);
  ok(!!now.numberLadderCursor === !!was.numberLadderCursor && JSON.stringify(now.reasoningLadderCursor) === JSON.stringify(was.reasoningLadderCursor), word + ": the other ladders' places are saved as before");
});

console.log("(c) a Story Words card: as before");
WHO.forEach(([kid, word]) => {
  const now = gen(NB, kid, "1st Grade", "g1", { masteryItems: SW }), was = gen(OLD, kid, "1st Grade", "g1", { masteryItems: SW });
  ok(both(now) === both(was) && reads(now) >= 1 && JSON.stringify(now.readingCursor) === JSON.stringify(was.readingCursor) && now.readingCursor, word + ": byte for byte, Read and answer prints and its place is saved");
  ok(labels(now.student).some((l) => /^Story words/i.test(l)), word + ": the Story words page prints beside it");
});
{
  const other = [{ id: "x", subject: "Story Words", prompt: "  ", status: "introduction" }, { id: "y", subject: "Sight Words", prompt: "story", status: "introduction" }];
  ok(reads(gen(NB, "ben", "1st Grade", "g1", { masteryItems: other })) === 0, "a blank card, or a card in another deck, does not count as the unit being on");
}

console.log("(d) who is left alone");
{
  const others = Object.keys(NB.GENERATORS).filter((k) => k !== "lucy").map((k) => [k, "", null, {}]).concat([["zed", "1st Grade", null, {}], ["zed", "1st Grade", "g1", {}], ["zed", "Pre-K", null, { notebookTheme: Object.keys(NB.themes)[0] }],
    ["zara", "4th Grade", "g4", {}], ["cy", "3rd Grade", "g3", {}], ["dee", "5th Grade", "g5", {}], ["sam", "7th Grade", "g78", {}]]);
  const diff = others.filter(([kid, g, lv, x]) => { let a, b; try { a = both(gen(NB, kid, g, lv, x)); b = both(gen(OLD, kid, g, lv, x)); } catch (e) { a = "threw " + e.message; b = ""; } return a !== b; });
  ok(others.length >= 9 && !diff.length, others.length + " other notebooks (each other child's own, the starter with and without ladders, a Pre-K look, 🤖 4th grade, 📚 3rd–4th, 5th–6th, 7th–8th): byte for byte as before", diff.map((d) => d[0] + " " + d[1]));
  ok(reads(gen(NB, "cy", "3rd Grade", "g3")) >= 1 && reads(gen(NB, "sam", "7th Grade", "g78")) >= 1, "an older band still prints Read and answer with no Story Words card");
  WHO.forEach(([kid, word]) => ok(both(gen(NB, kid, "1st Grade", "g1", {}, { reading: true })) === both(gen(OLD, kid, "1st Grade", "g1", {}, { reading: true })) && both(gen(NB, kid, "1st Grade", null)) === both(gen(OLD, kid, "1st Grade", null)), word + " with the reading ladder off, or no ladders: byte for byte as before"));
  ok(both(gen(NB, "ben", "1st Grade", "g1", { nbShort: true })) === both(gen(OLD, "ben", "1st Grade", "g1", { nbShort: true })), "a ⏱ Short practice notebook: byte for byte as before");
}

console.log("(e) the parent guide");
{
  const LINE = /Waiting for a unit: 📖 Read and answer \(starts with the 📖 Story Words Path\)\. Start the unit on the Units tab and the pages print by themselves, from the passage the ladder is on\./;
  const wait = gen(NB, "ben", "1st Grade", "g1"), on = gen(NB, "ben", "1st Grade", "g1", { masteryItems: SW });
  ok(LINE.test(wait.parent) && !/Waiting for a unit: 📖/.test(wait.student), "while they wait, the 📚 notebook's parent guide says so and what starts them; the child's copy does not");
  ok(!/Waiting for a unit: 📖/.test(on.parent) && !/Waiting for a unit: 📖/.test(gen(NB, "ben", "1st Grade", "g1", {}, { reading: true }).parent), "no line once the unit is on, or when the reading ladder is off");
  ok(!/Waiting for a unit: 📖/.test(gen(NB, "sam", "7th Grade", "g78").parent) && both(gen(NB, "ben", "1st Grade", "g1", { masteryItems: SW })) === both(on), "a build after a waiting one starts clean (nothing carried over)");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

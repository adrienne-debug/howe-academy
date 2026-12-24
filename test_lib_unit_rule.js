// 🌱 The 📚 1st–2nd grade notebook's calendar pages, All About Me and the daily Number thinking question follow the units that are
// on (LIBUNITRULE; Andrew 2026-12-23: "go on all", to "Make the calendar, All About Me and daily practice pages follow the units
// that are on"; his rule 2026-12-18: "Everything that he's learning in his notebook should be tied to a unit, and the unit should
// be on"). The readiness check of 2026-12-21 found the one-tap notebook printing all of them with no unit on.
// Run: node test_lib_unit_rule.js
// What this checks:
//   (a) the marks: one block in notebooks.js right under LIBPAGEFIT, one guarded line in generate(), nothing else; the fixture
//       test_fixtures/lib_unit_rule_out.js takes exactly that out; no DOM, no Firebase, no window, no name
//   (b) cut out → every notebook the old one; with it, every notebook that is not the 1st–2nd library one is byte for byte the
//       same (each child's own, the starter, a Pre-K look, 🤖 4th grade, 📚 3rd–4th, 5th–6th, 7th–8th), and so is a 1st–2nd child
//       with every unit on and the About Me path at step 5 or 6
//   (c) the calendar pages: This Month from any stage of the Calendar Path, Months of the Year from stage 3, neither with no path
//   (d) All About Me: off the About Me path it waits; on it, only the boxes the path has reached, step by step
//   (e) the Number thinking question: prints on the Math Fluency Path (lvFrom "stage") and at a level Mom picked ("saved"); a
//       grade-guess level ("grade") waits, with no place saved for it; Thinking puzzles and Read and answer are left alone
//   (f) Mom's own switch wins, a switched-off page stays off and is not named, Short practice is left alone
//   (g) the parent guide names each waiting page and what starts it; no line when nothing waits
// Names, words and numbers in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
// 🌱 NBWAITNOTE (2026-12-23, test_nb_wait_note.js): the app's list of waiting pages names this block's helpers, taken out of notebooks.js first
const src = require("./test_fixtures/nb_wait_note_out.js").nb(require("./test_fixtures/read_wait_out.js").nb(rd("notebooks.js"))), IX = rd("index.html"), FX = require("./test_fixtures/lib_unit_rule_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const once = (s, x) => { const a = s.indexOf(x); return a >= 0 && s.indexOf(x, a + 1) < 0; };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // LIBUNITRULE_START", E = "  // LIBUNITRULE_END\n", A = src.indexOf(S), B = src.indexOf(E);
ok(A > 0 && B > A && once(src, "// LIBUNITRULE_START") && once(src, "// LIBUNITRULE_END"), "one LIBUNITRULE block, marked start and end");
ok(A === src.indexOf("  // LIBPAGEFIT_END\n") + "  // LIBPAGEFIT_END\n".length, "it sits right under LIBPAGEFIT");
const BLK = src.slice(A, B + E.length), BC = code(BLK);
const HOOK = '    if (typeof lurBuild === "function") g = lurBuild(kid, g);   // LIBUNITRULE: the 📚 1st–2nd notebook\'s calendar, About Me and number pages follow the units that are on\n';
const oldSrc = FX.nb(src);
ok(once(src, HOOK) && src.indexOf(HOOK + "    var out = g.build(ctx);\n") > 0, "one guarded line in generate(), right before the build");
ok(oldSrc === (src.slice(0, A) + src.slice(B + E.length)).replace(HOOK, "") && FX.nb(oldSrc) === oldSrc && !/lur[A-Z]|LUR_|LIBUNITRULE/.test(oldSrc), "the fixture cuts exactly the block and the line; a tree without them is returned as it is");
ok(!/LIBUNITRULE|lurBuild|LUR_/.test(IX), "index.html has nothing of it");
ok(/2026-12-23/.test(BLK) && /go on all/.test(BLK) && /2026-12-18/.test(BLK) && /should be tied to a unit/.test(BLK), "the block cites the ask, the rule and their dates");
ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(BC) && !/https?:\/\//.test(BLK) && !/🔀/.test(BLK), "no DOM, no Firebase, no storage, no window, no outside address, no 🔀");
ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC), "no child's or family's name in the block's code");
ok(/finally \{ LUR_CUR = null; \}/.test(BLK) && /typeof lbGuidePage === "function" && typeof lbAboutMeYoungPage === "function"/.test(BLK), "the week's state is put back after a build; the block is inert when the page library is cut out");

const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const TYPES = { ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", zara: "g4" };
const NB = load(src, TYPES), OLD = load(oldSrc, TYPES);
const T = { reading: JSON.parse(rd("ladders/read_and_answer.json")), number: JSON.parse(rd("ladders/number_thinking.json")), reasoning: JSON.parse(rd("ladders/reasoning.json")) };
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
// the ladders as the app sends them (index.html nbLadderState): lvFrom "stage" on the Math Fluency Path, "saved" = Mom's pick, "grade" = the grade's guess
const ladFor = (N, lv, numFrom, off) => { const L = N.ladders, o = {};
  Object.keys(T).forEach((k) => { const st = { on: !(off && off[k]), lv: lv, lvFrom: k === "number" ? numFrom : "grade", opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, st, { ready: true, next: L.next(L.track(k, T[k]), st, 16, L.perWeek[k]) }); });
  return o; };
const ME = { name: "Ben Quillfeather", address: ["12 Oak Lane", "Springfield, NC 27000"], mom_phone: "555-0100", dad_phone: "555-0101" };
const ctxFor = (N, kid, grade, lv, numFrom, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], personal: ME, ladders: lv ? ladFor(N, lv, numFrom) : null }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const labels = (h) => (String(h).match(/<div class="page-label">[^<]*/g) || []).map((s) => s.replace('<div class="page-label">', "").replace(" — Week 16", ""));
const page = (h, label) => String(h).split('<div class="page-label">').find((p) => p.indexOf(label) === 0) || "";
const ben = (numFrom, extra) => NB.generate("ben", ctxFor(NB, "ben", "1st Grade", "g1", numFrom, extra));
const benOld = (numFrom, extra) => OLD.generate("ben", ctxFor(OLD, "ben", "1st Grade", "g1", numFrom, extra));
const numQs = (h) => (String(h).match(/class="lnt-q[" ]/g) || []).length;
const waitLine = (o) => { const m = /Waiting for a unit: [^<]*/.exec(o.parent); return m ? m[0] : ""; };
const ALLON = { calendarPath: { stage: 3, label: "Months of the year" }, aboutMePath: { on: true, step: 5 } };

console.log("(b) who is left alone");
{
  const others = Object.keys(NB.GENERATORS).map((k) => [k, "", null, {}]).concat([["zed", "1st Grade", null, {}], ["zed", "1st Grade", "g1", {}], ["zed", "Pre-K", null, { notebookTheme: Object.keys(NB.themes)[0] }],
    ["zara", "4th Grade", "g4", {}], ["cy", "3rd Grade", "g3", {}], ["dee", "5th Grade", "g5", {}], ["sam", "7th Grade", "g78", {}]]);
  const diff = others.filter(([kid, g, lv, x]) => { let a, b; try { a = both(NB.generate(kid, ctxFor(NB, kid, g, lv, "grade", x))); b = both(OLD.generate(kid, ctxFor(OLD, kid, g, lv, "grade", x))); } catch (e) { a = "threw " + e.message; b = ""; } return a !== b; });
  ok(others.length >= 10 && !diff.length, others.length + " notebooks that are not the 📚 1st–2nd one (each child's own, the starter, a Pre-K look, 🤖 4th grade, 📚 3rd–4th, 5th–6th, 7th–8th): byte for byte as before", diff.map((d) => d[0] + " " + d[1]));
  ok(numQs(NB.generate("cy", ctxFor(NB, "cy", "3rd Grade", "g3", "grade")).student) === 5 && !/Waiting for a unit/.test(NB.generate("cy", ctxFor(NB, "cy", "3rd Grade", "g3", "grade")).parent), "an older band still prints its grade-level number questions with no unit on, and no waiting line");
  ok(both(ben("stage", ALLON)) === both(benOld("stage", ALLON)) && both(ben("stage", Object.assign({}, ALLON, { aboutMePath: { on: true, step: 6 } }))) === both(benOld("stage", Object.assign({}, ALLON, { aboutMePath: { on: true, step: 6 } }))),
    "a 1st grader with the Calendar Path at stage 3, the Math Fluency Path and the About Me path at step 5 or 6: byte for byte as before");
  ok(/Months of the Year/.test(labels(benOld("grade").student).join("|")) && numQs(benOld("grade").student) === 5, "cut out, the 1st–2nd notebook prints them all with no unit on (what the readiness check found)");
}

console.log("(c) the calendar pages");
{
  const L0 = labels(ben("stage").student), L1 = labels(ben("stage", { calendarPath: { stage: 1 } }).student), L2 = labels(ben("stage", { calendarPath: { stage: 2 } }).student), L3 = labels(ben("stage", { calendarPath: { stage: 3 } }).student), L7 = labels(ben("stage", { calendarPath: { stage: 7 } }).student);
  const has = (L, x) => L.indexOf(x) >= 0;
  ok(!has(L0, "This Month") && !has(L0, "Months of the Year"), "no Calendar Path: neither calendar page prints", L0);
  ok(has(L1, "This Month") && !has(L1, "Months of the Year") && has(L2, "This Month") && !has(L2, "Months of the Year"), "stages 1 and 2 (days, seasons): This Month prints, Months of the Year waits", L1);
  ok(has(L3, "This Month") && has(L3, "Months of the Year") && has(L7, "This Month") && has(L7, "Months of the Year"), "from stage 3 (Months of the year): both print", L3);
  ok(/My Calendar Path — stage 1/.test(page(ben("stage", { calendarPath: { stage: 1 } }).student, "This Month")), "This Month carries the stage's own questions, as before");
  const o1 = ben("stage", { calendarPath: { stage: 1 } }), old1 = benOld("stage", { calendarPath: { stage: 1 } });
  ok(page(o1.student, "This Month") === page(old1.student, "This Month") && page(o1.student, "Monday — Daily page") === page(old1.student, "Monday — Daily page"), "a page that prints is the page it always was");
}

console.log("(d) All About Me follows the About Me path");
{
  const am = (n, extra) => page(ben("stage", Object.assign({ aboutMePath: { on: true, step: n } }, extra)).student, "All About Me");
  const boxes = (pg) => (pg.match(/🙋 My [a-z]+ name|🏠 Where I live — [a-z ]+|📱 (?:Mom|Dad)’s phone number/g) || []).join(" | ");
  ok(am(1) && boxes(am(1)) === "🙋 My first name" && />Ben</.test(am(1)) && !/Quillfeather|Oak Lane|Springfield|555-01/.test(am(1)), "step 1: the first name only", boxes(am(1)));
  ok(boxes(am(2)) === "🙋 My full name" && /Ben Quillfeather/.test(am(2)) && !/Oak Lane|Springfield|555-01/.test(am(2)), "step 2: the whole name", boxes(am(2)));
  ok(boxes(am(3)) === "🙋 My full name | 📱 Mom’s phone number | 📱 Dad’s phone number" && /555-0100/.test(am(3)) && /555-0101/.test(am(3)) && !/Oak Lane|Springfield/.test(am(3)), "step 3: the phone numbers join", boxes(am(3)));
  ok(boxes(am(4)) === "🙋 My full name | 🏠 Where I live — my house number and street | 📱 Mom’s phone number | 📱 Dad’s phone number" && /12 Oak Lane/.test(am(4)) && !/Springfield/.test(am(4)), "step 4: the street joins, not the town yet", boxes(am(4)));
  const whole = page(benOld("stage", { aboutMePath: { on: true, step: 5 } }).student, "All About Me");
  ok(am(5) === whole && am(6) === whole && /Springfield/.test(whole), "steps 5 and 6: the whole page, as it always was");
  ok([1, 2, 3, 4].every((n) => /call <b[^>]*>911<\/b>/.test(am(n)) && /Learn these by heart/.test(am(n))), "the top line and the 911 line stay on every step");
  ok(am(2, { aboutMePath: { on: true, step: 2 }, extraPages: { allAboutMe: { on: true, days: {} } } }) === whole.split("Week 16").join("Week 16"), "Mom set the page herself: the whole page, whatever the step");
  ok(!page(ben("stage").student, "All About Me") && !page(ben("stage", { aboutMePath: { on: false, step: 3 } }).student, "All About Me"), "off the path (or the path switched off): the page waits");
  const one = page(ben("stage", { aboutMePath: { on: true, step: 4 }, personal: { name: "Ben Quillfeather", address: "12 Oak Lane, Springfield, NC 27000", mom_phone: "555-0100" } }).student, "All About Me");
  ok(/12 Oak Lane/.test(one) && !/Springfield/.test(one), "an address saved on one line is cut at its street the way the path cuts it");
  const none = page(ben("stage", { aboutMePath: { on: true, step: 3 }, personal: {} }).student, "All About Me");
  ok(/Ask a grown-up, then write it here/.test(none) && boxes(none) === "🙋 My full name | 📱 Mom’s phone number | 📱 Dad’s phone number", "nothing saved: the same boxes with a line to fill in; the page never supplies it");
}

console.log("(e) the daily Number thinking question");
{
  const st = ben("stage"), sv = ben("saved"), gr = ben("grade"), oldG = benOld("grade");
  ok(numQs(st.student) === 5 && st.numberLadderCursor && numQs(sv.student) === 5 && sv.numberLadderCursor, "on the Math Fluency Path, or at a level Mom picked: one a school day, the place saved");
  ok(numQs(gr.student) === 0 && !gr.numberLadderCursor && !/Number thinking — answers|slnk-/.test(gr.parent.replace(/<style>[\s\S]*?<\/style>/g, "")) , "a grade-guess level: no question, no answers, no place saved");
  ok(numQs(oldG.student) === 5 && (gr.student.match(/class="rs-card/g) || []).length === (oldG.student.match(/class="rs-card/g) || []).length && (oldG.student.match(/class="rs-card/g) || []).length === 5, "the Thinking puzzles stay, one a school day");
  ok(labels(gr.student).filter((l) => /^Read and Answer/.test(l)).length === labels(oldG.student).filter((l) => /^Read and Answer/.test(l)).length && gr.reasoningLadderCursor && gr.readingLadderCursor !== undefined === (oldG.readingLadderCursor !== undefined), "Read and answer stays, and the other places are saved as before");
  ok(/Today’s practice — one question/.test(gr.student) && !/Today’s practice — two questions/.test(gr.student), "the daily page says one question, not two");
  const noLv = NB.generate("ben", Object.assign(ctxFor(NB, "ben", "1st Grade", "g1", "grade"), { ladders: (() => { const l = ladFor(NB, "g1", "grade"); delete l.number.lvFrom; return l; })() }));
  ok(numQs(noLv.student) === 5, "a week built without the app's word on where the level comes from is left as it was");
}

console.log("(f) Mom's switch, Short practice");
{
  const picked = ben("grade", { extraPages: { months: { on: true, days: {} }, thisMonth: { on: true, days: { monday: true } } } }), L = labels(picked.student);
  ok(L.indexOf("Months of the Year") >= 0 && L.indexOf("This Month") >= 0 && L.indexOf("All About Me") < 0 && !/Months of the Year|This Month/.test(waitLine(picked)) && /All About Me/.test(waitLine(picked)), "a page Mom set herself under Extra pages prints with no unit on; the others wait", L);
  const off = ben("grade", { extraPages: { months: { on: false, days: {} } } });
  ok(labels(off.student).indexOf("Months of the Year") < 0 && !/Months of the Year/.test(waitLine(off)) && /This Month/.test(waitLine(off)), "a page Mom switched off stays off and is not named as waiting");
  const sh = NB.generate("ben", ctxFor(NB, "ben", "1st Grade", "g1", "grade", { nbShort: true })), shOld = OLD.generate("ben", ctxFor(OLD, "ben", "1st Grade", "g1", "grade", { nbShort: true }));
  ok(both(sh) === both(shOld) && numQs(sh.student) === 5, "a ⏱ Short practice notebook is byte for byte as before (its page is the ladders)");
}

console.log("(g) the parent guide");
{
  const w = waitLine(ben("grade"));
  ok(/🗒️ This Month \(starts with the 📅 Calendar Path\)/.test(w) && /📅 Months of the Year \(starts at stage 3 of the 📅 Calendar Path\)/.test(w) && /🙋 All About Me \(starts with the 🙋 About Me path, on the Notebook tab\)/.test(w) && /🔢 the daily Number thinking question \(starts with the 🧮 Math Fluency Path, or pick its level yourself on the Ladders card\)/.test(w), "nothing on: all four are named with what starts each", w);
  ok(/Start the unit on the Units tab and the page prints by itself\. A page you set yourself under Extra pages always prints\./.test(w), "and how to start one, or print it anyway");
  const w1 = waitLine(ben("stage", { calendarPath: { stage: 1 }, aboutMePath: { on: true, step: 2 } })), g1 = ben("stage", { calendarPath: { stage: 1 }, aboutMePath: { on: true, step: 2 } }).parent;
  ok(/Months of the Year/.test(w1) && !/This Month|All About Me|Number thinking/.test(w1) && /All About Me shows what the 🙋 About Me path has reached \(step 2 of 6\)/.test(g1), "only what still waits is named; a cut-down All About Me says which step it is at", w1);
  ok(!waitLine(ben("stage", ALLON)) && !/About Me path has reached/.test(ben("stage", ALLON).parent), "nothing waiting, nothing cut: no line");
  ok(!/Waiting for a unit/.test(ben("grade").student), "the child's copy never carries the line");
  const again = ben("stage", ALLON), after = NB.generate("sam", ctxFor(NB, "sam", "7th Grade", "g78", "grade"));
  ok(both(again) === both(benOld("stage", ALLON)) && !/Waiting for a unit/.test(after.parent), "a build after a waiting one starts clean (nothing carried over)");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

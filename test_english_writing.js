// ✍️ ENGWRITE — the high school class "English: writing" (Adrienne 2026-12-29, asked whether the other 17 high school classes
// should be built the way Algebra 1 was: "Yes, build all 17"; her rules for every class: drills hold only what is memorized,
// concepts and how-to are practiced in the notebook, no gaps on the page, Mom's notes print one to a line; high school is
// classes a mom picks in any order, practice beside the family's own courses, never called a credit).
// The class has no cards. Its pages are steps 17–26 of the ✏️ Writing path (the WRITEPATH blocks); block ENGWRITE in
// index.html puts it on the 🎓 class list and switches the path on when Mom ticks it.
//  (a) the ten high school steps follow step 16; steps 1–16 are as they were
//  (b) each step: Plan it and Write it, its own planner, a 💡 how-to card of rules and blank patterns, topics that turn
//  (c) the page gives no sentence to copy; the parent page: what to look for one to a line, any order, a grading guide one
//      trait to a line, practice and not a credit, only the ten high school steps listed
//  (d) a child below step 17 gets the pages they always got: no how-to card, no grading guide
//  (e) the class on the real class list (HSCOURSES run with the real WRITEPATH and ENGWRITE blocks): under English, usual in
//      9th and 10th, bundle "english", one part with no cards; what the other high school pieces read
//  (f) Save: the path switches on at step 17 with one field per write; a path already on is left on its step; a saved high
//      school step stands; ?dryrun=1 and not-Mom write nothing; a tick taken away leaves the path alone
//  (g) the marks and the fixture
//  (h) page fit: no page of steps 17–26 overflows, nothing slides under the footer, the last card reaches the foot
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const RAW = rd("index.html"), SRC = rd("notebooks.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("block not found: " + a); return s.slice(i, j + b.length); };

const w0 = { haNbTypeOf: () => "lib78" }; (new Function("window", "document", SRC))(w0, undefined);
const NB = w0.HoweNotebooks, P = NB.writingPath, HS = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26];
const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "9th Grade", weekNum: "week18", weekDates: "Jan 4–8, 2027",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: {}, pageTurns: null }, extra || {});
const wr = (n, extra) => NB.generate("sam", ctxFor("sam", Object.assign({ writingPath: { on: true, step: n } }, extra || {})));
const pagesOf = (h) => h.split('<div class="page"').slice(1).filter((p) => /^[^>]*data-wr="1"/.test(p));
const topicsOf = (pg) => (pg.match(/data-wr-topic="1"><span class="wr-box"><\/span>([^<]*)</g) || []).map((m) => m.replace(/^.*<\/span>/, "").replace(/<$/, ""));
const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

// ── (a) the steps ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the steps");
ok("26 steps; 1–16 are exactly as they were, so a saved step means the same thing", P.steps.length === 26 && J(P.steps.slice(0, 16).map((s) => [s.n, s.key])) === J([[1, "one"], [2, "three"], [3, "para"], [4, "opinion"], [5, "howto"], [6, "story"], [7, "fix"], [8, "notes"], [9, "link"], [10, "argue"], [11, "report"], [12, "dialog"], [13, "srcnotes"], [14, "quote"], [15, "counter"], [16, "research"]]));
ok("17–26: thesis and outline, writing about reading, argument essay, essay that explains, revising for style, how a writer persuades, research paper with citations, essay on the clock, personal essay, real-life writing",
  J(P.steps.slice(16).map((s) => [s.n, s.key, s.label])) === J([[17, "thesis", "A thesis and an outline"], [18, "lit", "Writing about what I read"], [19, "argessay", "An argument essay"], [20, "explain", "An essay that explains"], [21, "style", "Revising for style"],
    [22, "rhet", "How a writer persuades"], [23, "cited", "A research paper with citations"], [24, "timed", "An essay on the clock"], [25, "personal", "A personal essay"], [26, "reallife", "Writing for real life"]]));
ok("the grade guides: 17–21 are 9th–10th grade, 22–26 are 11th–12th grade; every step has its own picture", P.steps.slice(16, 21).every((s) => s.grade === "9th–10th grade") && P.steps.slice(21).every((s) => s.grade === "11th–12th grade") && new Set(P.steps.map((s) => s.emoji)).size === 26);

// ── (b) each step ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(b) each high school step");
const PLAN = { 17: [/First try at a thesis/, /My thesis, sharper/, /Point 3/, /Closing idea/], 18: [/My thesis/, /Evidence 1/, /a quote or a moment, with the page/, /So what\?/], 19: [/Reason 1/, /The counterclaim/, /My answer to it/, /where it comes from/],
  20: [/My reader/, /Part 3/, /A term to define/], 21: [/A sentence that drags/, /Three weak verbs/, /Words I can cut/], 22: [/Who it is for/, /An appeal to trust/, /An appeal to feeling/, /An appeal to reason/],
  23: [/Source 3/, /A quote I will use/, /\(author page\)/, /Section 3/], 24: [/My clock/, /What the prompt asks/, /Closing thought/], 25: [/The moment/, /What changed/, /What it shows about me/], 26: [/Who will read it/, /What I want/, /The facts they need/] };
const HOW = { 17: /_____ because _____\./, 18: /the claim → the quote \(page\) → what it shows/, 19: /how the evidence proves the reason/, 20: /_____ is a _____ that _____\./, 21: /Mix sentence lengths/, 22: /who<\/b> is speaking, to <b>whom<\/b>, and <b>what for/,
  23: /\(Author’s last name, page\)/, 24: /5 to plan, 30 to write, 5 to check/, 25: /one moment/, 26: /first two lines/ };
const seenTopics = new Set();
for (const n of HS) {
  const o = wr(n), S = pagesOf(o.student), K = pagesOf(o.parent), st = P.steps[n - 1];
  ok("step " + n + ": two pages at the end of the notebook (Plan it, Write it) and one parent page, each with its title and 'Step " + n + " of 26'", S.length === 2 && K.length === 1 && /Plan it/.test(S[0]) && /Write it/.test(S[1]) && S.every((p) => p.indexOf(st.label) >= 0 && p.indexOf("Step " + n + " of 26") >= 0) && o.student.lastIndexOf('<div class="page"') === o.student.lastIndexOf('<div class="page" data-wr="1"'));
  ok("step " + n + ": its own planner", PLAN[n].every((r) => r.test(S[0])) && count(S[0], 'data-wr-plan="1"') >= 6, PLAN[n].map((r) => r.test(S[0])));
  ok("step " + n + ": one 💡 how-to card on the plan page (how-to is taught in the notebook, not on a drill card), none on the write page", count(S[0], 'data-wr-how="' + st.key + '"') === 1 && count(S[0], "data-wr-how=") === 1 && HOW[n].test(S[0]) && count(S[1], "data-wr-how=") === 0);
  ok("step " + n + ": a job for each of the five days, three things to pick from, a checklist of five", count(S[0], 'data-wr-day="1"') === 5 && topicsOf(S[0]).length === 3 && count(S[1], 'class="wr-chk"') === 5);
  const weeks = [18, 19, 20, 21].map((wk) => topicsOf(pagesOf(wr(n, { weekNum: "week" + wk }).student)[0]).join("|"));
  ok("step " + n + ": a teen who stays on it gets new picks each week, twelve in all over four weeks", new Set(weeks).size === 4 && new Set(weeks.join("|").split("|")).size === 12);
  weeks.join("|").split("|").forEach((t) => seenTopics.add(t));
  ok("step " + n + ": the small line over the title names the class, and still says Writing path", S.concat(K).every((p) => /letter-spacing:0\.2em;text-transform:uppercase[^>]*>✏️ Writing path · English: writing</.test(p)));
  ok("step " + n + ": the tablet tag is the path's own", !!NB.generate("sam", ctxFor("sam", { writingPath: { on: true, step: n }, nbPageTags: true })).student.match(/Writing path/));
}
ok("120 picks in all, none used by two steps", seenTopics.size === 120);

// ── (c) nothing to copy; the parent page ──────────────────────────────────────────────────────────────────
console.log("(c) nothing to copy; the parent page");
const nblk = cut(SRC, "  // WRITEPATH_START", "  // WRITEPATH_END\n");
const howSrc = nblk.slice(nblk.indexOf("var WR_HOW = {"), nblk.indexOf("};", nblk.indexOf("var WR_HOW = {")));
const howLines = (howSrc.match(/"(?:[^"\\]|\\.)*"/g) || []).map((x) => JSON.parse(x)).filter((x) => x.length > 30 && !/^How to /.test(x));
ok("every how-to line is a rule or a blank pattern: none is a full example sentence a teen could copy as the answer (blanks, not words, stand where the teen's words go)", howLines.length === 40 && howLines.filter((l) => /_____/.test(l)).length >= 4 && !howLines.some((l) => /“[A-Za-z][^”_]{25,}”/.test(l)), howLines.length);
ok("no kid or family name in the high school steps or the class block", !NAMES.test(code(nblk)) && !NAMES.test(code(cut(RAW, "// ENGWRITE_START", "// ENGWRITE_END\n"))));
for (const n of [17, 23, 26]) {
  const K = pagesOf(wr(n).parent)[0], t = text(K);
  ok("step " + n + " parent page: what to look for, each thing on its own line", /What to look for/.test(K) && count(K.slice(K.indexOf("What to look for"), K.indexOf("How to help")), '<div style="font-size:12px;line-height:1.55;">• ') >= 5);
  ok("step " + n + " parent page: a grading guide, five traits, one to a line", count(K, 'data-wr-grade="1"') === 1 && count(K, 'data-wr-trait="1"') === 5 && ["Ideas:", "Order:", "Support:", "Style:", "Correctness:"].every((x) => K.indexOf(x) >= 0) && count(K, "4 strong · 3 solid · 2 getting there · 1 not yet") === 5);
  ok("step " + n + " parent page: practice beside your own course, not a credit; any order", /practice beside your own English course/.test(t) && /not a credit by themselves/.test(t) && (n === 26 || /can be done in any order/.test(t)));
  ok("step " + n + " parent page: lists the ten high school steps and none of the earlier ones; no 'done' or 'later' beside them", P.steps.slice(16).every((s) => K.indexOf(s.label) >= 0) && !/One good sentence|A story with dialogue|Quoting without copying/.test(K) && />this week</.test(K) && !/>done<|>later</.test(K));
  ok("step " + n + " parent page: help that fits a teen (be the reader first, typed is fine), not the young child's lines", /Be the reader first/.test(K) && /Typed is fine/.test(K) && !/Spelling can wait|handwriting book/.test(K));
}
ok("the last step says so; the others point on", /This is the last step/.test(pagesOf(wr(26).parent)[0]) && !/last step/.test(pagesOf(wr(25).parent)[0]) && /Next step/.test(pagesOf(wr(25).parent)[0]));

// ── (d) below step 17 ─────────────────────────────────────────────────────────────────────────────────────
console.log("(d) a child below step 17");
for (const n of [3, 7, 12, 16]) {
  const o = NB.generate("sam", ctxFor("sam", { grade: "7th Grade", writingPath: { on: true, step: n } })), S = pagesOf(o.student), K = pagesOf(o.parent)[0];
  ok("step " + n + ": no how-to card, no growing card, no grading guide, the old small line, the old help lines", !/data-wr-how=|data-wr-fill=/.test(S.join("")) && !/data-wr-grade=|data-wr-trait=/.test(K) && S.every((p) => />✏️ Writing path · notebook only</.test(p)) && /Spelling can wait/.test(K) && !/English: writing/.test(S.join("") + K));
  ok("step " + n + ": the parent page lists steps 1–16 and none of the high school steps", P.steps.slice(0, 16).every((s) => K.indexOf(s.label) >= 0) && !P.steps.slice(16).some((s) => K.indexOf(s.label) >= 0));
}
ok("step 16 now points on: the high school steps come next", /The high school steps, 17 and up, come next/.test(pagesOf(NB.generate("sam", ctxFor("sam", { grade: "8th Grade", writingPath: { on: true, step: 16 } })).parent)[0]));
ok("the path off → a 9th grader's notebook is byte for byte what it is with no path at all", NB.generate("sam", ctxFor("sam", { writingPath: { on: false, step: 20 } })).student === NB.generate("sam", ctxFor("sam")).student);

// ── (e) the class on the real class list ──────────────────────────────────────────────────────────────────
console.log("(e) the class on the class list");
const HSC = cut(RAW, "// HSCOURSES_START", "// HSCOURSES_END\n"), WRI = cut(RAW, "// WRITEPATH_START", "// WRITEPATH_END\n"), EWB = cut(RAW, "// ENGWRITE_START", "// ENGWRITE_END\n");
function mk(o) {
  o = o || {};
  const writes = [], el = { innerHTML: "", style: {}, setAttribute() {}, parentNode: null };
  const c = { notebookSettings: o.ns || {}, unitStudies: {}, STARTER_UNITS: {}, NB_LEVEL_CHOICES: ["8"], tab: "x", momHere: () => o.mom !== false, _dryRun: () => !!o.dry, renderAll: () => { c.renders = (c.renders || 0) + 1; }, renderNotebook: () => {},
    esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1), keepScroll: (s, fn) => fn(), HA_LS: { setItem: () => {} }, masteryFromApp: () => ({}), _haMastReady: true,
    nbLevelGrade: (k) => ({ key: (o.grades || {})[k] || "9", from: "family" }), gruEnroll: () => { c.enrolled = (c.enrolled || 0) + 1; return true; }, _ustCards: (u, n) => { const out = []; (u.decks || []).forEach((d) => (d.cards || []).forEach((x) => { if (x.stage === n) out.push(x); })); return out; },
    document: { getElementById: (id) => (id === "hsc-sheet" ? el : null), createElement: () => el, body: { appendChild() {} } },
    db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), transaction: () => { writes.push(["transaction", p]); return Promise.resolve({ committed: false }); } }) },
    window: { HoweNotebooks: { writingPath: o.noLib ? null : P, notebookTypes: () => [{ key: "a" }, { key: "b" }] } }, console };
  vm.createContext(c);
  vm.runInContext('function nbAmPathCardHtml(kid){ return ""; }\nvar nbSetupRowHtml=function(kid){ return ""; };\n' + HSC + "\n" + WRI + "\n" + (o.noClass ? "" : EWB) + "\nthis.D={hscAll,hscOf,hscSaved,hscPartState,hscOpen,hscTick,hscMix,hscSave,hscDone,hscSheetHtml,hscRowHtml,st:function(){return _hsc;}};", c);
  c.writes = writes; c.el = el; return c;
}
let C = mk();
const all = C.D.hscAll(), mine = all.filter((x) => x.key === "english_writing")[0];
ok("the class is on the list: English: writing, under English, usual in 9th and 10th grade, after nothing", !!mine && mine.name === "English: writing" && mine.subject === "english" && J(mine.usual) === J(["9", "10"]) && J(mine.after) === J([]) && /thesis/.test(mine.what) && /no cards/.test(mine.what));
ok("without the class block the list has no such class; with it the list is otherwise the same", (() => { const B = mk({ noClass: true }).D.hscAll(); return !B.some((x) => x.key === "english_writing") && J(B.map((x) => x.key)) === J(all.filter((x) => x.key !== "english_writing").map((x) => x.key)); })());
ok("until the notebook library has loaded the class is simply not offered (no step names yet)", !mk({ noLib: true }).D.hscAll().some((x) => x.key === "english_writing"));
ok("the list is handed back as the same object each time (the other pieces look classes up in it)", C.D.hscAll() === C.D.hscAll());
const part = mine.parts[0];
ok("one part, with no cards: the ten steps as its stages, starting at 17", mine.parts.length === 1 && part.stage === 17 && part.name === "Writing path" && J(part.u.decks) === J([]) && part.u.stages.length === 10 && part.u.stages[0].n === 17 && part.u.stages[0].label === "A thesis and an outline" && part.u.stages[9].n === 26);
ok("its record, where the other high school pieces read it: the key, bundle \"english\", needs [] (no card check)", part.u.course.key === "english_writing" && part.u.course.bundle === "english" && J(part.u.course.needs) === J([]) && part.u.course.subject === "english");
ok("the list never tries to start a unit for it: its part's state is \"none\" (no cards at that stage)", C.D.hscPartState("sam", part) === "none" && !("english_writing_class" in C.unitStudies));
ok("the sheet shows it under English with its words, and the usual-mix button ticks it for a 9th grader", (() => { C.D.hscOpen("sam"); const h = C.D.hscSheetHtml(); C.D.hscMix(); return /data-hsc="english_writing"/.test(h) && /English: writing/.test(h) && /usual in 9th grade/.test(h) && C.D.st().pick.english_writing === true; })());

// ── (f) Save ──────────────────────────────────────────────────────────────────────────────────────────────
console.log("(f) Save");
const save = (c, kid) => { c.D.hscOpen(kid); c.D.hscTick("english_writing"); c.D.hscSave(); return String((c.D.st() || {}).msg || ""); };
C = mk(); let msg = save(C, "sam");
ok("a new tick: the class is saved with one targeted set, then the path's step, then its switch, one field each, nothing else", C.writes.length === 3 && C.writes[0][0] === "set" && C.writes[0][1] === "notebookSettings/sam/courses/english_writing" && C.writes[0][2].on === true &&
  J(C.writes.slice(1)) === J([["set", "notebookSettings/sam/writingPath/step", 17], ["set", "notebookSettings/sam/writingPath/on", true]]), C.writes);
ok("the notebook's hook now says on, step 17; no unit was started and nothing under unitStudies or mastery was written", J(C.window.haWrPathOf("sam")) === J({ on: true, step: 17 }) && !C.enrolled && !C.writes.some((w) => /^(unitStudies|mastery)/.test(w[1])));
ok("the words after Save say the path is on at step 17, and do not talk about cards", /Sam is taking English: writing\./.test(msg) && /The Writing path is now on at step 17, A thesis and an outline\./.test(msg) && /in any order/.test(msg) && !/already had these cards|new cards are in/.test(msg), msg);
ok("the class reads as on for the teen, and the teen's place shows on its part (what My classes reads)", C.D.hscOf("sam").some((x) => x.key === "english_writing" && x.state === "on") && J(C.D.hscAll().filter((x) => x.key === "english_writing")[0].parts[0].u.kidStage) === J({ sam: { stage: 17 } }));
C = mk({ ns: { sam: { writingPath: { on: true, step: 14 } } } }); msg = save(C, "sam");
ok("a teen already on step 14 stays on step 14: only the class is saved, and Mom is told where the high school steps start", C.writes.length === 1 && C.window.haWrPathOf("sam").step === 14 && /already on at step 14 and stays there/.test(msg) && /start at step 17/.test(msg), [C.writes, msg]);
C = mk({ ns: { sam: { writingPath: { on: true, step: 22 } } } }); msg = save(C, "sam");
ok("a teen already on a high school step: nothing about the path is written", C.writes.length === 1 && C.window.haWrPathOf("sam").step === 22 && /already on at step 22, How a writer persuades/.test(msg));
C = mk({ ns: { sam: { writingPath: { step: 24 } } } }); msg = save(C, "sam");
ok("path off with a high school step saved before: that step stands, only the switch is written", J(C.writes.slice(1)) === J([["set", "notebookSettings/sam/writingPath/on", true]]) && C.window.haWrPathOf("sam").step === 24 && /now on at step 24/.test(msg));
C = mk({ ns: { sam: { writingPath: { step: 5 } } } }); save(C, "sam");
ok("path off with an old lower step saved: a teen ticking the high school class starts on step 17", J(C.writes.slice(1)) === J([["set", "notebookSettings/sam/writingPath/step", 17], ["set", "notebookSettings/sam/writingPath/on", true]]));
C = mk({ dry: true }); save(C, "sam");
ok("?dryrun=1 writes nothing", C.writes.length === 0);
C = mk({ mom: false }); C.D.hscOpen("sam");
ok("not Mom: no sheet, nothing written, the path untouched", C.D.st() === null && C.writes.length === 0 && C.window.haWrPathOf("sam") === null);
C = mk({ ns: { sam: { courses: { english_writing: { on: true, ts: 5 } }, writingPath: { on: true, step: 18 } } } }); msg = save(C, "sam");
ok("a tick taken away: that one key removed, the path left exactly as it is, and Mom is told where its switch is", J(C.writes) === J([["remove", "notebookSettings/sam/courses/english_writing"]]) && J(C.window.haWrPathOf("sam")) === J({ on: true, step: 18 }) && /the Writing path stays as it is until you switch it off/.test(msg), [C.writes, msg]);
C = mk({ ns: { sam: { courses: { english_writing: { on: true, ts: 5 } }, writingPath: { on: true, step: 18 } } } }); C.D.hscOpen("sam"); C.D.hscDone("english_writing");
ok("Finished: the class keeps its day for the class record; the path is not touched", C.writes.length === 1 && C.writes[0][1] === "notebookSettings/sam/courses/english_writing" && C.writes[0][2].on === false && C.writes[0][2].done > 0 && C.window.haWrPathOf("sam").step === 18);
C = mk({ grades: { sam: "9", ann: "11" } }); save(C, "ann");
ok("any year: an 11th grader ticks it the same way, and the other teen is untouched", J(C.window.haWrPathOf("ann")) === J({ on: true, step: 17 }) && C.window.haWrPathOf("sam") === null);

// ── (g) the marks and the fixture ─────────────────────────────────────────────────────────────────────────
console.log("(g) the marks and the fixture");
const FX = require("./test_fixtures/english_writing_out.js");
ok("one ENGWRITE block in index.html, none in notebooks.js (the pages live in the Writing path's own blocks)", count(RAW, "// ENGWRITE_START") === 1 && count(RAW, "// ENGWRITE_END\n") === 1 && SRC.indexOf("ENGWRITE") < 0 && count(SRC, "WRITEPATH_START") === 1);
ok("the fixture cuts exactly the block, leaves no trace, and says it is a high school class written after Algebra 1", FX.out(RAW) === RAW.replace(EWB, "") && FX.out(FX.out(RAW)) === FX.out(RAW) && FX.nb(SRC) === SRC && FX.hsClass === true && FX.controlChain === "2027-01-03f");
ok("the block writes through the path's and the list's own doors only: no db, no unitStudies or mastery write of its own", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(code(EWB)) && /nbWrPathWrite\(kid,"step",n\)/.test(EWB) && /nbWrPathWrite\(kid,"on",true\)/.test(EWB) && /if\(!momHere\(\)\|\|!kid\) return "";/.test(EWB));
ok("it pushes nothing onto the shared class lists (it has no deck and no cards)", !/HS_CLASS_REG|HS_CLASS_PAGES|STARTER_UNITS\[/.test(code(EWB)));
ok("no 🔀 anywhere", RAW.indexOf("\u{1F500}") < 0 && nblk.indexOf("\u{1F500}") < 0);
ok("Set up school: 9th grade and up start the path on step 17", /"8":14,"9":17,"10":17,"11":17,"12":17\}/.test(WRI));

// ── (h) page fit ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(h) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const page = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [], under = [], thin = [], gap = [];
  for (const [grade, wl, days] of [["9th Grade"], ["12th Grade"], ["", ""], ["9th Grade", "narrow"], ["9th Grade", "regular"], ["9th Grade", "wide"], ["10th Grade", "", 2]]) for (const n of HS) for (const wk of [18, 19, 20, 21]) {
    const o = wr(n, Object.assign({ grade, weekNum: "week" + wk, writeLines: wl, kidName: "Maximiliana-Josephine" }, days ? { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] } } : {}));
    for (const h of [o.student, o.parent]) {
      await page.setContent(h, { waitUntil: "load" });
      const r = await page.evaluate(() => { const ps = [...document.querySelectorAll('.page[data-wr="1"]')]; if (!ps.length) return [-1, -1, [], []]; let m = 0, u = 0; const f = [], g = [];
        ps.forEach((p) => { const r = p.getBoundingClientRect(); m = Math.max(m, p.scrollHeight - p.clientHeight); p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; });
          const body = p.querySelector(".wr-p"), br = body.getBoundingClientRect(), kids = [...body.children]; kids.forEach((e) => { u = Math.max(u, e.getBoundingClientRect().bottom - br.bottom); });
          p.querySelectorAll(".wr-card").forEach((c) => { if (c.scrollHeight - c.clientHeight > 1) m = Math.max(m, c.scrollHeight - c.clientHeight); });
          const fill = p.querySelector("[data-wr-fill]"); if (fill) { f.push(Math.round(fill.querySelector("[data-wr-fill-lines]").getBoundingClientRect().height)); g.push(Math.round(br.bottom - kids[kids.length - 1].getBoundingClientRect().bottom)); } });
        return [Math.round(m), Math.round(u), f, g]; });
      const tag = (grade || "no grade") + " " + (wl || "") + " step " + n + " wk " + wk + (days ? " 2 days" : ""); worst.push([tag, r[0]]); under.push([tag, r[1]]);
      r[2].forEach((v) => { if (v < (h === o.parent ? 26 : 45)) thin.push([tag, v]); }); r[3].forEach((v) => { if (v > 12) gap.push([tag, v]); });
    }
  }
  await b.close();
  ok("no page of steps 17–26 (student or parent; 9th, 12th, no grade, narrow, regular and wide lines, a two-day week; four weeks of picks) overflows its 8.5×11in sheet or any card", worst.every((x) => x[1] >= 0 && x[1] <= 1), worst.filter((x) => x[1] < 0 || x[1] > 1).slice(0, 12));
  ok("…and no card slides under the page footer", under.every((x) => x[1] <= 1), under.filter((x) => x[1] > 1).slice(0, 12));
  ok("no gap: where a page has a growing card it reaches the foot of the page, with room for at least a line and a half of writing (a line of notes on the parent page)", gap.length === 0 && thin.length === 0, [gap.slice(0, 6), thin.slice(0, 6)]);
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

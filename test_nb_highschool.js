// 🎓 The high school notebook (notebooks.js NB_HIGHSCHOOL + index.html HSNOTEBOOK; Adrienne 2026-12-28, the second shared high
// school piece: one notebook for 9th to 12th grade whose pages come from the classes a mom picked). Run: node test_nb_highschool.js
//   1. the marks: one block in each file, the fixture takes exactly those out
//   2. the notebook on the list, and its one Extra page
//   3. the app's side: the set-up button for a teen, and the classes handed to the builder
//   4. a teen's week: the pages, and none that come from no class
//   5. the My classes page
//   6. a class's page says whose it is; a page from a unit outside the classes does not
//   7. pages a day: a class's first page never waits
//   8. any order, any year: two teens, different classes, and a teen with none
//   9. ladders: 9th to 12th grade start on the top level each ladder has
//  10. nothing else changes: every other notebook byte for byte, with and without the block
//  11. her two fixes of 2026-12-29: the word page asks a teen to write, a class page with no look ends in room to work
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const HTML = rd("index.html"), SRC = rd("notebooks.js"), FX = require("./test_fixtures/hs_notebook_out.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const strip = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const A = "// HSNOTEBOOK_START", B = "// HSNOTEBOOK_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length), code = strip(blk);
const NA = "  // NB_HIGHSCHOOL_START", NZ = "  // NB_HIGHSCHOOL_END\n", nblk = SRC.slice(SRC.indexOf(NA), SRC.indexOf(NZ) + NZ.length), ncode = strip(nblk);
const OLDHTML = FX.out(HTML), OLDSRC = FX.nb(SRC);
const CA = "// HSCOURSES_START", CB = "// HSCOURSES_END\n", cblk = strip(HTML.slice(HTML.indexOf(CA), HTML.indexOf(CB) + CB.length));

// the 5th–6th test's boot (read from its file so the two never drift), with the class list and this block run after the units
const T56 = rd("test_grade56.js");
let bootSrc = T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"'));
const HOOK = "return { STARTER_UNITS,";
if (!once(bootSrc, HOOK)) throw new Error("test_nb_highschool: the 5th–6th boot changed shape");
bootSrc = bootSrc.replace(HOOK, "${o.after || \"\"}\n    return { hsn: { hsnOn, hsnCourses, ctx: (k) => haNbContext(k), plan: (k) => nbSetupPlan(k), hscAll, hscOf, ns: notebookSettings, stage: (u, n) => _ustStageDef(u, n) }, STARTER_UNITS,");
const WIN = "const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === \"own\" ? [] : [{ key: \"\" }, { key: \"lib56\" }]) } };";
if (!once(bootSrc, WIN)) throw new Error("test_nb_highschool: the 5th–6th boot's stand-in notebook list changed shape");
bootSrc = bootSrc.replace(WIN, "const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === \"own\" ? [] : (G.types || [{ key: \"\" }, { key: \"lib78\", label: \"7th–8th\" }, { key: \"libhs\", label: \"🎓 High school\" }])) } };");
const boot0 = new Function("require", "__dirname", bootSrc + "\nreturn boot;")(require, __dirname);
const PRE = `const NB_LEVEL_CHOICES=["PreK","K","1","2","3","4","5","6","7","8"]; function keepScroll(sel,fn){ fn(); }
  function nbLadStarter(kid){ return !(G.prek||{})[kid]; } function haNbContext(kid){ return { was: kid }; }\n`;
// what this block wraps, as plain stand-ins the checks can read (set right before the block runs)
const STAND = `nbTypeOf=function(kid){ return (G.type||{})[kid]||""; }; haNbContext=function(kid){ return { was: kid }; };
  nbSetupPlan=function(kid){ return { was: kid, type: "lib78", kinds: ["reading"], todo: true }; };\n`;
function boot(o) {
  o = Object.assign({}, o || {}); o.extra = PRE + (o.extra || ""); o.after = cblk + "\n" + STAND + code;
  const w = boot0(HTML, o);
  Object.assign(w.G.grade, { nine: { key: "9", from: "family" }, ten: { key: "10", from: "override" }, eleven: { key: "11", from: "family" }, eight: { key: "8", from: "family" }, maybe9: { key: "9", from: "before" }, own: { key: "9", from: "family" } });
  w.G.type = {}; w.G.prek = {};
  return w;
}
// the notebook file, loaded as the app loads it
const load = (c, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; new Function("window", "document", c)(w, undefined); return w.HoweNotebooks; };
const TYPES = { nine: "libhs", ten: "libhs", eleven: "libhs", none: "libhs", ben: "lib12", cy: "lib34", dee: "lib56", sam: "lib78", tess: "lib78", zara: "g4" };
const NB = load(SRC, TYPES), OLD = load(OLDSRC, Object.assign({}, TYPES, { nine: "lib78", ten: "lib78", eleven: "lib78", none: "lib78" }));
const DATES = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
const TITLES = ["📐 Algebra, lesson 61", "✏️ Essay draft", "🔬 Biology lab", "🃏 Daily Drill"];
const tasksFor = (kid) => [].concat.apply([], Object.keys(DATES).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const ctxFor = (kid, grade, extra) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: grade, weekNum: "week20", weekDates: "Jan 11–15, 2027",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: [], units: [], nbPageTags: true }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") : "null");
const text = (h) => String(h || "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const pagesOf = (o) => (o.student || "").split('<div class="page"').slice(1);
const nameOf = (p) => ((/data-nb-name="([^"]*)"/.exec(p) || [])[1] || "").replace(/&amp;/g, "&");
const names = (o) => pagesOf(o).map(nameOf);
const page = (o, n) => pagesOf(o).filter((p) => nameOf(p) === n)[0] || "";
const top = (p) => ((/letter-spacing:0\.2em;text-transform:uppercase;[^"]*">([^<]*)</.exec(p) || [])[1] || "").replace(/&amp;/g, "&");

// a teen in the app: the classes are saved, their first cards are in the drills (the first stage new, as the class list starts them)
function teen(w, kid, keys, more) {
  const all = w.hsn.hscAll(), items = [];
  w.hsn.ns[kid] = w.hsn.ns[kid] || {}; w.hsn.ns[kid].courses = w.hsn.ns[kid].courses || {};
  keys.forEach((k) => { const c = all.find((x) => x.key === k); if (!c) throw new Error("no class " + k);
    w.hsn.ns[kid].courses[k] = { on: true, ts: 5 };
    c.parts.forEach((p) => { (p.u.decks || []).forEach((d) => (d.cards || []).forEach((cd) => { if (cd.stage === p.stage) items.push({ subject: d.key, prompt: cd.name, answer: cd.def || "", status: "introduction" }); else if (more && cd.stage === p.stage + 1) items.push({ subject: d.key, prompt: cd.name, answer: cd.def || "", status: "active" }); })); }); });
  w.G.masteryData[kid] = (w.G.masteryData[kid] || []).concat(items); w.G.type[kid] = "libhs";
  return items;
}
const KEYS = ["algebra1_a", "geometry_start", "vocabulary", "civics_econ", "world_history", "money_teens"];

(async () => {
  console.log("\n1. the marks");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(CB) + CB.length === HTML.indexOf(A), "one HSNOTEBOOK block in index.html, right after the class list");
  ok(once(SRC, "// NB_HIGHSCHOOL_START") && once(SRC, "// NB_HIGHSCHOOL_END") && SRC.indexOf(NZ) + NZ.length === SRC.indexOf("\n  window.HoweNotebooks = {"), "one NB_HIGHSCHOOL block in notebooks.js, the last one before the file hands itself over");
  ok(OLDHTML === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) && !/HSNOTEBOOK|HSN_TYPE|hsn[A-Z]/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture cuts exactly the index.html block and leaves no trace");
  ok(OLDSRC === SRC.slice(0, SRC.indexOf(NA)) + SRC.slice(SRC.indexOf(NZ) + NZ.length) && !/NB_HIGHSCHOOL|HSN_[A-Z]|hsn[A-Z]|libhs/.test(OLDSRC) && FX.nb(OLDSRC) === OLDSRC, "the fixture cuts exactly the notebooks.js block and leaves no trace");
  { const chain = require("./test_fixtures/control_chain.js"), files = chain.files();
    ok(files.indexOf("hs_notebook_out.js") >= 0 && files.indexOf("hs_notebook_out.js") < files.indexOf("hs_courses_out.js") && FX.controlChain > require("./test_fixtures/hs_courses_out.js").controlChain && chain.stripNew(HTML).indexOf("HSNOTEBOOK") < 0, "the fixture is in the chain, taken out before the class list's"); }
  const words = (s) => s.replace(/\n\s*\/\/\s*/g, " ");
  ok(/2026-12-28/.test(blk) && /2026-12-28/.test(nblk) && /So have that freedom when it comes to the high school classes, please\./.test(words(blk)) && /So have that freedom when it comes to the high school classes, please\./.test(words(nblk)) && /should be tied to a unit, and the unit should be on/.test(words(nblk)) && /Beside their courses/.test(words(nblk)), "dated with her words, in both files");
  ok(HTML.indexOf("\u{1F500}") < 0 && nblk.indexOf("\u{1F500}") < 0, "no 🔀");
  ok(!/db\.ref|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS|innerHTML|document\./.test(code), "the app block writes nothing and draws nothing of its own");
  ok(!/db\.ref|firebase|localStorage|document\.|getElementById|window\./i.test(ncode) && !/https?:\/\//.test(nblk), "the notebook block: no DOM, no database, no storage, no window, no outside address");
  ok(!/_path\b|_starters\b/.test(code) && !/_path\b|_starters\b/.test(ncode), "no unit id is written out in either block");
  { const all = boot().hsn.hscAll(), bad = [];
    all.forEach((c) => c.parts.forEach((p) => { const plain = String(p.id).replace(/_path$/, "").replace(/_/g, " "), t = String(p.u.title || "").replace(/ Path$/, "");
      [plain, t].forEach((nm) => { if (nm.length > 5 && (ncode.toLowerCase().indexOf(nm.toLowerCase()) >= 0 || code.toLowerCase().indexOf(nm.toLowerCase()) >= 0)) bad.push(nm); }); }));
    ok(all.length >= 7 && !bad.length, "no unit of any class is named in either block (the pages of a class are found, not listed)", bad); }
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(ncode), "no child's or family's name in the code of either block");
  ok(/finally \{ HSN_CUR = was; \}/.test(nblk) && /finally \{ if \(had\) PT_BAND\[HSN_BAND\] = was; else delete PT_BAND\[HSN_BAND\]; \}/.test(nblk), "the week's state and the pages-a-day row are put back after a build");

  console.log("\n2. the notebook on the list");
  { const t = NB.notebookTypes("nine"), o = OLD.notebookTypes("nine");
    ok(t.length === o.length + 1 && t[t.length - 1].key === "libhs" && t[t.length - 1].label === "🎓 High school" && J(t.slice(0, -1)) === J(o), "🎓 High school is one more notebook Mom can pick, after the others", t);
    ok(J(NB.notebookTypes("lincoln")) === "[]" && J(NB.notebookTypes("lucy")) === "[]", "a child with a notebook of their own is offered nothing, as before");
    ok(J(NB.extraPageCatalog.libhs) === J([{ key: "notes", label: "Notes", emoji: "📝" }]), "its Extra pages: Notes, and nothing else", NB.extraPageCatalog.libhs);
    ok(!NB.pageLibrary.types.libhs && J(Object.keys(NB.pageLibrary.types)) === J(Object.keys(OLD.pageLibrary.types)) && NB.pageLibrary.bandOf("9th Grade") === OLD.pageLibrary.bandOf("9th Grade"), "the page library's own bands are as they were"); }

  console.log("\n3. the app's side");
  { const w = boot(), h = w.hsn;
    ok(J(h.plan("nine")) === J({ type: "libhs", label: "🎓 High school", band: "9-12", grade: "9th grade", kinds: [], add: [], todo: true }), "a 9th grader on the Starter: one tap offers the 🎓 High school notebook, and no ladder", h.plan("nine"));
    ok(h.plan("ten").type === "libhs" && h.plan("ten").grade === "10th grade" && h.plan("eleven").grade === "11th grade", "10th and 11th grade too");
    ok(J(h.plan("eight")) === J({ was: "eight", type: "lib78", kinds: ["reading"], todo: true }) && J(h.plan("maybe9")) === J({ was: "maybe9", type: "lib78", kinds: ["reading"], todo: true }) && J(h.plan("own")).indexOf("libhs") < 0, "an 8th grader, a guessed grade and a child with their own notebook: the plan as it was");
    w.G.type.nine = "libhs"; ok(h.plan("nine").todo === false && h.plan("nine").type === "libhs", "once it is on, there is nothing left to tap");
    w.G.type.nine = "lib78"; ok(h.plan("nine") === null, "a teen Mom gave another notebook: hers stands");
    w.G.type.nine = ""; w.G.prek.nine = true; ok(h.plan("nine") === null, "a teen with a Pre-K look: nothing offered"); w.G.prek.nine = false;
    w.G.types = [{ key: "" }, { key: "lib78" }]; ok(J(h.plan("nine")) === J({ was: "nine", type: "lib78", kinds: ["reading"], todo: true }), "a notebook file without the high school notebook: the plan as it was"); w.G.types = null;
    ok(J(h.ctx("eight")) === J({ was: "eight" }) && J(h.ctx("nine")) === J({ was: "nine" }), "no classes are handed over for a child who is not on the high school notebook");
    const items = teen(w, "nine", ["algebra1_a", "vocabulary"]);
    const c = h.ctx("nine").courses;
    ok(Array.isArray(c) && c.length === 2 && c[0].key === "algebra1_a" && c[0].name === "Algebra 1, the first half" && c[0].subject === "math" && c[0].state === "on" && c[1].key === "vocabulary", "a teen on it: the saved classes, in list order", c && c.map((x) => x.key));
    const mine = items.filter((it) => c[0].decks.indexOf(it.subject) >= 0);
    ok(c[0].cards === mine.length && c[0].fresh === mine.length && mine.length > 5 && c[0].parts.length === 1 && c[0].parts[0].stage === 1 && c[0].parts[0].label === h.stage(h.hscAll().find((x) => x.key === "algebra1_a").parts[0].u, 1).label && !!c[0].parts[0].label, "each class: its cards in the drills, how many are new, and the part the teen is on", [c[0].cards, c[0].fresh, c[0].parts]);
    ok(c[1].parts[0].stage === 33 && mine.every((it) => c[0].names[it.subject].indexOf(it.prompt) >= 0) && !Object.keys(c[1].names).some((d) => c[1].names[d].some((n) => (c[0].names[d] || []).indexOf(n) >= 0)), "each class carries its own cards' names, and no other class's");
    h.ns.nine.courses.vocabulary = { on: false, ts: 5, done: 9 };
    const d = h.ctx("nine").courses; ok(d[1].state === "done" && d[1].cards === 0, "a finished class is handed over as finished");
    w.unitStudies = w.units(); const u0 = h.hscAll().find((x) => x.key === "algebra1_a").parts[0];
    w.units()[u0.id] = Object.assign({}, u0.u, { kidStage: { nine: { stage: 3 } } });
    ok(h.ctx("nine").courses[0].parts[0].stage === 3 && h.ctx("nine").courses[0].parts[0].label === h.stage(u0.u, 3).label, "the part follows the teen as they move up the unit");
    ok(w.G.writes.length === 0 && w.G.tx.length === 0, "nothing was written by any of it", w.G.writes); }

  // one teen, built once for the next four parts
  const W = boot(), ITEMS = teen(W, "nine", KEYS, true), COURSES = W.hsn.ctx("nine").courses;
  const hsCtx = (kid, grade, extra) => ctxFor(kid, grade, Object.assign({ courses: COURSES, masteryItems: ITEMS }, extra || {}));
  // a unit that is on for the teen with no class behind it: the cards of a class that was never picked
  const OUTSIDE = []; { const c = W.hsn.hscAll().find((x) => x.key === "algebra_ready"); c.parts.forEach((p) => (p.u.decks || []).forEach((d) => (d.cards || []).forEach((cd) => { if (cd.stage === p.stage) OUTSIDE.push({ subject: d.key, prompt: cd.name, answer: cd.def || "", status: "introduction" }); }))); }
  const WEEK = NB.generate("nine", hsCtx("nine", "9th Grade"));

  console.log("\n4. a teen's week");
  { const n = names(WEEK), t = text(WEEK.student);
    ok(n[0] === "My week" && n[1] === "My classes" && n.filter((x) => x === "Daily page").length === 5 && n[n.length - 1] === "End of week", "the week page, My classes, a daily page for each school day, the end of the week", n);
    const OFF = ["Money & Life Skills", "Wilderness Skills", "Memory & Civics", "All About Me", "Brain break", "Creative page", "Math play", "Months of the Year", "This Month"];
    ok(!n.some((x) => OFF.indexOf(x) >= 0), "none of the pages that come from no class", n.filter((x) => OFF.indexOf(x) >= 0));
    const was = names(OLD.generate("nine", hsCtx("nine", "9th Grade")));
    ok(was.indexOf("Wilderness Skills") >= 0 && was.indexOf("Brain break") >= 0 && was.indexOf("Creative page") >= 0 && was.indexOf("My classes") < 0, "(before this a 9th grader got Wilderness Skills, a Brain break and a Creative page, and no My classes)", was);
    const on = NB.generate("nine", hsCtx("nine", "9th Grade", { extraPages: { wilderness: { on: true }, moneyLife: { on: true }, brainBreaks: { on: true }, creative: { on: true }, allAboutMe: { on: true }, memoryCivics: { on: true } } }));
    ok(J(names(on)) === J(n), "an old switch for one of those pages cannot bring it back: the notebook offers no such switch");
    ok(/9th Grade/.test(t) && !/7th|8th Grade/.test(text(page(WEEK, "My week") + page(WEEK, "My classes"))) && /11th Grade/.test(text(NB.generate("eleven", hsCtx("eleven", "11th Grade")).student)), "the pages say the teen's own grade");
    ok(n.indexOf("Notes") >= 0 && names(NB.generate("nine", hsCtx("nine", "9th Grade", { extraPages: { notes: { on: false } } }))).indexOf("Notes") < 0, "Notes prints until Mom switches it off");
    const P = text(WEEK.parent);
    ok(/This is the 🎓 high school notebook\. Its pages come from the classes picked for Nine and go beside your own books and courses\./.test(P) && !/page library for 7th–8th grade/.test(P) && /My classes — the classes picked for Nine: Algebra 1, the first half, Geometry, the first steps, Vocabulary, Civics and economics, World history, Money for teens\./.test(P), "the grown-up's page says what this notebook is and names the classes", P.slice(0, 700));
    ok(!/Waiting for a unit|Extra pages: [^.]*(Wilderness|Money & Life)/.test(P) && J(NB.waiting ? NB.waiting("nine", hsCtx("nine", "9th Grade")) : []) === "[]", "nothing is said to be waiting for a unit");
    ok(/Today’s math/.test(text(WEEK.student)) && /Today’s math on each daily page/.test(P), "Today's math on the daily page comes from the teen's own class cards, answers on the grown-up's page");
    const again = NB.generate("nine", hsCtx("nine", "9th Grade")); ok(both(again) === both(WEEK), "the same week builds the same again"); }

  console.log("\n5. the My classes page");
  { const p = page(WEEK, "My classes"), t = text(p);
    ok(!!p && /My classes/.test(t) && /These are the classes picked for you\. Each one puts practice cards in your drills and pages in this notebook\. They go beside your own book or course\./.test(t), "it says what the classes are, in plain words");
    ok(COURSES.every((c) => t.indexOf(c.name) >= 0 && t.indexOf("Now: " + c.parts[0].label) >= 0 && t.indexOf(c.cards + " cards in my drills, " + c.fresh + " new") >= 0), "each class: its name, the part the teen is on now, its cards in the drills and how many are new", t.slice(0, 600));
    ok((t.match(/Pages this week:/g) || []).length === COURSES.length && (t.match(/How it is going: I have it getting there I want help with/g) || []).length === COURSES.length && /My plan for my classes this week/.test(t), "each class names its pages this week and asks how it is going; a plan box takes the room that is left");
    const turns = NB.generate("nine", hsCtx("nine", "9th Grade", { pageTurns: { on: true, perDay: 5 } })), tp = text(page(turns, "My classes"));
    ok(turns.pageTurns && Object.keys(turns.pageTurns.days).every((n) => tp.indexOf(n.replace(/&amp;/g, "&") + " (" + turns.pageTurns.days[n][0].toUpperCase() + turns.pageTurns.days[n].slice(1, 3) + ")") >= 0), "with pages a day on, each page is named with its day", [turns.pageTurns, tp.slice(0, 500)]);
    const fin = NB.generate("nine", hsCtx("nine", "9th Grade", { courses: COURSES.concat([{ key: "old", name: "A made-up class", subject: "arts", state: "done", decks: [], parts: [] }]) }));
    ok(/Finished: A made-up class/.test(text(page(fin, "My classes"))) && !/A made-up class/.test(text(page(fin, "My classes")).split("Finished:")[0]), "a finished class is named once, under Finished");
    const many = []; for (let i = 0; i < 16; i++) many.push({ key: "m" + i, name: "Made-up class " + i, subject: "math", state: "on", decks: [], parts: [{ name: "x", label: "Part " + i }] });
    const big = NB.generate("nine", hsCtx("nine", "9th Grade", { courses: many })), bt = text(page(big, "My classes"));
    ok(names(big).filter((x) => x === "My classes").length === 1 && /Made-up class 13/.test(bt.split("Also on:")[0]) && /Also on: Made-up class 14, Made-up class 15/.test(bt) && !/How it is going/.test(bt) && /Its first cards are not in my drills yet\./.test(bt), "sixteen classes still make one page: shorter rows, the last two named in a line");
    const bad = NB.generate("nine", hsCtx("nine", "9th Grade", { courses: [null, 7, { name: "" }, { name: "<b>Odd & new</b>", state: "on" }, "x"] }));
    ok(/&lt;b&gt;Odd &amp; new&lt;\/b&gt;/.test(page(bad, "My classes")) && !/<b>Odd/.test(page(bad, "My classes")), "a class the app hands over badly is left out, and a name is never read as markup"); }

  console.log("\n6. whose page it is");
  { const by = {}; pagesOf(WEEK).forEach((p) => { const n = nameOf(p); if (["My week", "My classes", "Daily page", "End of week", "Notes"].indexOf(n) < 0) by[n] = top(p); });
    const pg = Object.keys(by);
    ok(pg.length >= 6 && pg.every((n) => COURSES.some((c) => by[n].slice(-c.name.length) === c.name || by[n].indexOf(c.name + " + ") >= 0)), "every page that comes from a class names the class on the small line at its top", by);
    ok(COURSES.every((c) => pg.some((n) => by[n].indexOf(c.name) >= 0)), "and every class with cards has a page that names it", by);
    ok(["My week", "My classes", "Daily page", "End of week"].every((n) => COURSES.every((c) => top(page(WEEK, n)).indexOf(c.name) < 0)), "the week, daily and end pages name no class");
    const extra = OUTSIDE;
    const out = NB.generate("nine", hsCtx("nine", "9th Grade", { masteryItems: ITEMS.concat(extra) })), more = names(out).filter((n) => names(WEEK).indexOf(n) < 0);
    ok(more.length >= 1 && more.every((n) => COURSES.every((c) => top(page(out, n)).indexOf(c.name) < 0)) && J(names(out).filter((n) => more.indexOf(n) < 0)) === J(names(WEEK)), "a unit that is on outside the class list still prints its page, with no class named on it", more);
    const one = NB.generate("nine", hsCtx("nine", "9th Grade", { courses: COURSES.map((c) => Object.assign({}, c, { names: null })) }));
    ok(names(one).length === names(WEEK).length, "classes handed over without their cards' names still build (pages are matched by deck)"); }

  console.log("\n7. pages a day");
  { const tight = NB.generate("nine", hsCtx("nine", "9th Grade", { pageTurns: { on: true, perDay: 2 } })), T = tight.pageTurns, n = names(tight);
    const mine = {}; pagesOf(WEEK).forEach((p) => { const nm = nameOf(p); COURSES.forEach((c) => { if (top(p).indexOf(c.name) >= 0 && !mine[c.key]) mine[c.key] = nm; }); });
    ok(T && T.perDay === 2 && COURSES.every((c) => mine[c.key] && n.indexOf(mine[c.key]) >= 0 && T.waiting.indexOf(mine[c.key]) < 0), "at two pages a day every class still has its first page this week", [mine, T]);
    const extra = OUTSIDE;
    const both2 = NB.generate("nine", hsCtx("nine", "9th Grade", { masteryItems: ITEMS.concat(extra), pageTurns: { on: true, perDay: 2 } }));
    ok(both2.pageTurns.waiting.length >= 1 && both2.pageTurns.waiting.every((x) => Object.keys(mine).every((k) => mine[k] !== x.replace(/&amp;/g, "&"))), "the pages that wait their turn are the ones from outside the classes", both2.pageTurns.waiting);
    const roomy = NB.generate("nine", hsCtx("nine", "9th Grade", { pageTurns: { on: true, perDay: 5 } }));
    ok(roomy.pageTurns.perDay === 5 && roomy.pageTurns.waiting.length === 0 && Object.keys(roomy.pageTurns.days).indexOf("My classes") < 0, "at five a day nothing waits, and My classes takes no place in a day", roomy.pageTurns);
    const seven = (k) => NB.generate(k, ctxFor(k, "7th Grade", { masteryItems: ITEMS, pageTurns: { on: true, perDay: 2 } })).pageTurns;
    ok(J(seven("sam")) === J(OLD.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: ITEMS, pageTurns: { on: true, perDay: 2 } })).pageTurns), "a 7th grader's turns are as they were, before and after a teen's build"); }

  console.log("\n8. any order, any year");
  { const w = boot(); const a = teen(w, "ten", ["world_history", "money_teens"]), ca = w.hsn.ctx("ten").courses; const b = teen(w, "eleven", ["algebra_ready", "civics_econ"]), cb = w.hsn.ctx("eleven").courses;
    const A1 = NB.generate("ten", ctxFor("ten", "10th Grade", { courses: ca, masteryItems: a })), B1 = NB.generate("eleven", ctxFor("eleven", "11th Grade", { courses: cb, masteryItems: b }));
    const ta = text(page(A1, "My classes")), tb = text(page(B1, "My classes"));
    ok(/World history/.test(ta) && /Money for teens/.test(ta) && !/Getting ready for algebra|Civics and economics/.test(ta) && /Getting ready for algebra/.test(tb) && /Civics and economics/.test(tb) && !/World history|Money for teens/.test(tb), "a 10th grader and an 11th grader with different classes each get their own");
    const na = names(A1).filter((x) => ["My week", "My classes", "Daily page", "End of week", "Notes"].indexOf(x) < 0), nb2 = names(B1).filter((x) => ["My week", "My classes", "Daily page", "End of week", "Notes"].indexOf(x) < 0);
    ok(na.length >= 2 && nb2.length >= 2 && !na.some((x) => nb2.indexOf(x) >= 0), "and their class pages are different pages", [na, nb2]);
    const none = NB.generate("none", ctxFor("none", "9th Grade")), tn = text(page(none, "My classes"));
    ok(J(names(none)) === J(["My week", "My classes", "Notes", "Daily page", "Daily page", "Daily page", "Daily page", "Daily page", "End of week"]) && /No classes are picked yet\. A grown-up picks them in the app: the Notebook tab, then 🎓 Pick classes\./.test(tn) && /no class is picked yet/.test(text(none.parent)), "a teen with no class picked: the week and daily pages, and My classes says how classes are picked", names(none)); }

  console.log("\n9. ladders");
  { const L = NB.ladders, O = OLD.ladders, kinds = ["reading", "number", "words", "language", "reasoning"];
    ok(kinds.every((k) => ["9", "10", "11", "12"].every((g) => L.defaultLevel(k, g) && L.defaultLevel(k, g) === O.defaultLevel(k, "8"))) && kinds.every((k) => O.defaultLevel(k, "9") === null), "9th to 12th grade start each ladder on its top level (there was none)", kinds.map((k) => L.defaultLevel(k, "9")));
    ok(kinds.every((k) => ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8", "", "13", "x"].every((g) => L.defaultLevel(k, g) === O.defaultLevel(k, g))), "every other grade's level is as it was");
    ok(!/on:\s*true|\.on\s*=\s*true/.test(ncode.slice(ncode.indexOf("LADDER_GRADE_LEVEL"))), "no ladder is switched on by the block"); }

  console.log("\n10. nothing else changes");
  { const kids = [["ben", "1st Grade"], ["cy", "3rd Grade"], ["dee", "5th Grade"], ["dee", "6th Grade"], ["sam", "7th Grade"], ["tess", "8th Grade"], ["tess", "9th Grade"], ["zara", "4th Grade"], ["plain", "9th Grade"], ["plain", "2nd Grade"], ["lincoln", "6th Grade"], ["ellis", "4th Grade"], ["lucy", "1st Grade"], ["julian", "Pre-K"]];
    for (const turns of [null, { on: true, perDay: 4 }]) {
      const diff = [];
      kids.forEach((k) => { [{}, { courses: COURSES, masteryItems: ITEMS }].forEach((x, i) => { const c1 = ctxFor(k[0], k[1], Object.assign({ pageTurns: turns }, x)), c2 = ctxFor(k[0], k[1], Object.assign({ pageTurns: turns }, x));
        let a, b; try { a = both(NB.generate(k[0], c1)); } catch (e) { a = "threw " + e.message; } try { b = both(OLD.generate(k[0], c2)); } catch (e) { b = "threw " + e.message; }
        if (a !== b) diff.push(k.join(" ") + (i ? " with cards" : "")); }); });
      ok(diff.length === 0, "every other notebook builds byte for byte the same" + (turns ? " with pages a day on" : "") + ": 📚 1st–2nd to 7th–8th, a 9th grader left on 7th–8th, 🤖 4th grade, the Starter, and each child's own", diff); }
    const NB2 = load(SRC, { nine: "libhs" }); NB2.generate("nine", hsCtx("nine", "9th Grade", { pageTurns: { on: true, perDay: 2 } }));
    const k = ["sam", "7th Grade"], t2 = { on: true, perDay: 2 };
    ok(both(NB2.generate("sam", ctxFor("sam", "7th Grade", { notebookType: "lib78", masteryItems: ITEMS, pageTurns: t2 }))) === both(OLD.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: ITEMS, pageTurns: t2 }))), "a 7th–8th notebook built right after a teen's is still byte for byte the same"); }

  console.log("\n11. a teen's word page asks for writing, and a class page with no look ends in room to work");
  { const wm = page(WEEK, "Word meanings"), t = text(wm), cnt = (h, x) => String(h).split(x).length - 1, n7x = () => OLD.generate("nine", hsCtx("nine", "9th Grade"));   // the same week before this block: the 7th–8th page a 9th grader got
    ok(wm && !/Draw a picture|🖍️|border:2px dashed/.test(wm) && /Write three or four sentences about something real/.test(t) && /Which other word from this week is closest to/.test(t) && cnt(wm, 'class="hsn-lines"') === 2 && cnt(wm.split("Which other word from this week")[1] || "", "flex:0 0 31px") === 4, "the word page's last box asks a teen to write with the word and to compare it with another (four lines), on lines; no drawing", t.slice(-400));
    { const chips = []; wm.replace(/class="vc-chip"[^>]*>([^<]*)</g, (m, w) => { chips.push(w); return m; }); const stems = []; wm.replace(/class="vc-stem"[\s\S]*?<b[^>]*>([^<]*)<\/b>/g, (m, w) => { stems.push(w); return m; }); const nums = []; wm.replace(/var\(--vc-mid\);">(\d+)\.</g, (m, n) => { nums.push(+n); return m; });
      const was = cnt(page(n7x(), "Word meanings"), 'class="vc-stem"');
      ok(chips.length >= 3 && stems.length === Math.min(chips.length, was + 3) && stems.length > was && new Set(stems).size === stems.length && stems.every((w) => chips.indexOf(w) >= 0) && J(nums) === J(nums.map((x, i) => i + 1)), "a week with few asks: more of the week's words get their own sentence lines (up to three more), each word once, numbered on", { chips, stems, nums, was });
      ok(new RegExp("Sentences \\(" + nums.join(", ") + "\\)").test(WEEK.parent), "the grown-up's line names every sentence number", (/Sentences \([^)]*\)/.exec(WEEK.parent) || [])[0]); }
    ok(!/>Drawing</.test(WEEK.parent) && /Writing<\/span><span>No one right answer\. Ask to hear it read aloud/.test(WEEK.parent), "the grown-up's line for that box says writing");
    const o7 = OLD.generate("sam", ctxFor("sam", "7th Grade", { masteryItems: ITEMS })), n7 = NB.generate("sam", ctxFor("sam", "7th Grade", { notebookType: "lib78", masteryItems: ITEMS }));
    ok(/Draw a picture|🖍️/.test(page(n7, "Word meanings")) && page(n7, "Word meanings") === page(o7, "Word meanings") && !/class="trm"/.test(n7.student), "a 7th grader's word page keeps its drawing box, and a 7th–8th notebook with no look gets no room added");
    const rooms = names(WEEK).filter((n) => /class="trm"/.test(page(WEEK, n)));
    ok(rooms.length >= 1 && rooms.every((n) => ["My week", "My classes", "Daily page", "End of week", "Notes"].indexOf(n) < 0 && cnt(page(WEEK, n), 'class="trm"') === 1 && /Work space|If you have time/.test(text(page(WEEK, n))) && /justify-content:flex-start/.test(page(WEEK, n))), "with no look picked, a class page whose boxes left the sheet half empty keeps them together and ends in room to work (once)", rooms);
    ok(rooms.every((n) => { const a = page(WEEK, n), b = page(OLD.generate("nine", hsCtx("nine", "9th Grade")), n); return !b || text(a).indexOf(text(b).replace(/\s+/g, " ").slice(60, 400)) >= 0 || text(a).length > text(b).length; }), "nothing on those pages is left out");
    const D = { design: "planner", fav: "nature", look: "teen", art: "" }, look = NB.generate("nine", hsCtx("nine", "9th Grade", { nbDesign: D }));
    const lp = look.student.split(/<div class="page(?=[ "])/).slice(1), lpage = (n) => lp.filter((p) => nameOf(p) === n)[0] || "";   // a look adds its own class names to a page
    ok(/class="page[^"]* trd /.test(look.student) && lp.every((p) => cnt(p, 'class="trm"') <= 1) && rooms.every((n) => cnt(lpage(n), 'class="trm"') === 1), "a notebook that wears a look is left to the look: one room on a page, never two", lp.filter((p) => cnt(p, 'class="trm"') > 1).map(nameOf));
    ok(!/Draw a picture|🖍️/.test(lpage("Word meanings")) && /Write three or four sentences/.test(text(lpage("Word meanings"))), "the writing box is there in a look too"); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

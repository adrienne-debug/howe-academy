/*
 * test_setup_books.js — 📚 SVYBOOKS, set-up knows the books already in the app (her words 2026-12-27: "the app should recognize
 * what books they already have in curriculum. So if the app already has the information once, they shouldn't need to do it again").
 * Runs the whole survey block (sliced from the index.html beside this file) with the app's REAL lesson-id functions around it and
 * a pretend database that keeps what is written. Pretend children only. Writes nothing.
 * run: node test_setup_books.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const A = src.indexOf("// SETUPSURVEY_START"), B = src.indexOf("// SETUPSURVEY_END"), block = src.slice(A, B);
const a1 = block.indexOf("// SVYBOOKS — "), b1 = block.indexOf("// SVYBOOKS (end)"), books = block.slice(a1, b1);
const fn = name => { const i = src.search(new RegExp("^function " + name + "\\(", "m")); if (i < 0) throw new Error("no " + name); const e = src.indexOf("\n}", i), l = src.indexOf("\n", i); return /\}\s*(\/\/.*)?$/.test(src.slice(i, l)) && src.slice(i, l).split("{").length === src.slice(i, l).split("}").length ? src.slice(i, l) : src.slice(i, e + 2); };
const real = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "planBacked", "lidUnfinish", "lidMarkDone", "_ceMarkDoneApply"].map(fn).join("\n");

console.log("\nThe block");
ok("it is inside the survey block, once", a1 > 0 && b1 > a1 && block.indexOf("// SVYBOOKS — ", a1 + 1) < 0);
ok("it writes only curriculum lesson marks, never a whole node", (books.match(/db\.ref\(/g) || []).length === 2 && (books.match(/db\.ref\("curriculum"\)\.update\(up\)/g) || []).length === 2 && !/\.set\(/.test(books));
ok("adding a book is the Curriculum page's own sheet", /ceOpenAdd\(k\)/.test(books) && !/curriculum\/subjects/.test(books));

const seq = (n, p) => Array.from({ length: n }, (_, i) => (p || "Lesson") + " " + (i + 1));
const book = (name, n, o) => Object.assign({ display: name, lessonSeq: seq(n), lessonIds: seq(n, "L").map(x => x.replace(" ", "")), nextLid: n + 1, doneImportedAt: "2026-10-01", planId: "p" }, o || {});
const doneN = n => Object.fromEntries(seq(n, "L").map((x, i) => [x.replace(" ", ""), { day: "2026-11-" + String(1 + i % 28).padStart(2, "0"), src: "check" }]));
const cp = v => JSON.parse(JSON.stringify(v));
function boot(o) {
  o = o || {}; const calls = [], updates = [];
  const S = { console, Date, JSON, Math, Object, Array, String, Number, parseInt, isFinite, Set, Map, RegExp,
    HA_LS: { getItem: () => null, setItem: () => {} }, ROSTER: o.kids || ["tess"], notebookSettings: o.ns || {}, unitStudies: o.units || {}, weekData: { tasks: [] }, paceData: {},
    NB_LEVEL_CHOICES: ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8"], STARTER_UNITS: {},
    SVM_ROWS: [["reading", "📖", "Reading", []], ["language", "💬", "Words and language", []], ["writing", "✍️", "Writing and handwriting", []], ["math", "🔢", "Math", []], ["science", "🔬", "Science and nature", []],
      ["world", "🌍", "Our country and world", []], ["arts", "🎨", "Art and music", []], ["health", "🛟", "Health and safety", []], ["memory", "🧠", "Memory work", []]],
    currData: { subjects: o.subs || {}, done: o.done || {}, lessons: {} }, cbBacklogStash: {}, cbGate: null, document: undefined, _gvDelUndo: null, cbMsg: "",
    esc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), cap: s => s.charAt(0).toUpperCase() + s.slice(1) };
  S._mom = true; S._dry = !!o.dry; S.momHere = () => S._mom; S._dryRun = () => S._dry;
  S.db = { ref: p => ({ update: v => { updates.push([p || "", cp(v)]); return { catch: () => {} }; }, set: v => { updates.push([p, cp(v)]); return { catch: () => {} }; }, on: () => {} }) };
  S._lidNorm = t => String(t || "").trim().toLowerCase(); S.cbTodayISO = () => "2027-01-04"; S.gvFilled = v => !!v; S.buildCurrPaceCum = () => {};
  S.grades = o.grades || { tess: "7" }; S.nbLvLabel = k => k + "th Grade"; S.nbLvShort = k => k + "th"; S.nbLevelGrade = k => S.grades[k] ? { key: S.grades[k], from: (o.from || {})[k] || "family" } : null;
  S.nbSetGradeOverride = (k, v) => { calls.push(["grade", k, v]); }; S.mldBandFor = () => ({ min: 15 }); S.mldDial = k => ({ minutes: null, sittings: 1, stored: false }); S.mldSet = () => true;
  S.ptwOf = () => ({ on: true, perDay: 4, from: "saved" }); S.ptwSet = () => {}; S.nbShortOf = () => false; S.nbShortDaysOf = () => []; S.nbSetShort = S.nbToggleShortDay = () => {};
  S.nbSetupPlan = () => null; S.nbSetupGo = () => false; S.svmRowOf = u => (u && u.row) || ""; S.svmRowsFor = () => S.SVM_ROWS.map(r => ({ key: r[0], units: [] })); S.gruGrade = () => "1"; S.gruPlan = () => []; S.gruGo = () => false; S.gruMsg = {};
  S.paceKidRowHtml = () => ""; S.saMomDayHtml = () => ""; S.rfOn = () => true; S.rfSaved = () => ({}); S.haNbContext = () => null; S.nbSetupRowHtml = () => ""; S.nbLadderCtx = k => (o.lad || {})[k] || null; S.NBLADDER_NAMES = {};
  S.famDefs = () => o.fam || {}; S.famList = x => x || []; S.famItemKids = b => b.kids; S.famLessonMap = () => ({ now: "Lesson 4" });
  S.buildSubjectLessons = (k, sk) => (S.currData.subjects[k][sk].lessonSeq || []).map(l => ({ lesson: l })); S.cbRemainingContent = (k, sk) => { S.cbBacklogStash[k + "|" + sk] = "asked"; return S.currData.subjects[k][sk].lessonSeq.slice(S.legacyDone || 0); };
  S.keepScroll = (q, f) => f(); S.renderAll = () => {}; S.ceOpenAdd = k => { calls.push(["add", k]); }; S.ceOpenEdit = (k, sk) => { calls.push(["card", k, sk]); }; S.ceCloseSheet = () => { calls.push(["close"]); };
  S.document = { getElementById: () => null }; S.window = S; vm.createContext(S);
  vm.runInContext("function _ceRelayAfterMark(k,sk,m){ relays.push(k+'/'+sk); }\nvar relays=[];\n" + real + "\n" + block + "\n;this.T={get svy(){return _svy;},set svy(v){_svy=v;}};this.relays=relays;", S);
  S.start = () => (S.T.svy = S.svyNew());
  return { S, calls, updates };
}

console.log("\nThe match, by name");
{ const { S } = boot(), m = n => { const r = S.svbMatch(n); return r.row + (r.part ? "+" : ""); };
  const T = { "Saxon Math 8/7": "math", "Saxon Phonics 1": "reading", "Saxon": "math", "Apologia Math 4": "math", "Apologia Biology": "science", "Exploring Creation (Apologia)": "science", "CLE Language Arts 4": "language", "Fix-It Grammar": "language", "IEW Fix-It Grammar": "language", "IEW Fables": "writing",
    "All About Spelling 4": "reading+", "AAS 2": "reading+", "All About Reading 3": "reading", "Reading": "reading", "Reading Eggs": "reading", "Handwriting Without Tears": "writing", "Cursive": "writing", "Story of the World": "world", "Daily Geography": "world", "World History": "world",
    "Piano practice": "arts", "Art": "arts", "Language Arts": "language", "Times tables": "math", "Life of Fred": "math", "Daily Science": "science", "Memory work": "memory", "First aid": "health", "Vocabulary": "language", "Spelling and Vocabulary": "language",
    "Typing": "other", "PE": "other", "Bible": "other", "Latin": "other", "Rosetta Stone French": "other", "Speech therapy": "other", "Co-op": "other",
    "The Good and the Beautiful 2": "", "Logic of English Foundations A": "", "Phonics and Arithmetic 2": "", "Map and science workbooks": "", "Workbook": "", "Science Reader": "" };
  const bad = Object.keys(T).filter(n => m(n) !== T[n]).map(n => n + " → " + m(n)); ok(Object.keys(T).length + " names land where a mom would file them, or are asked about", !bad.length, bad); }

const subs = () => ({ tess: { saxon: book("Saxon Math", 120), aas: book("All About Spelling 4", 38), gb: book("The Good and the Beautiful", 40), iew: book("IEW Structure", 20, { paused: true }), old: book("Vocabulary 1", 3), typing: { display: "Typing", tracking: "daily" },
  morning_notebook: { display: "Morning Notebook", tracking: "daily" }, drills_t: { display: "Drills" }, study: { display: "Memory", tracking: "daily", study: "s1" } }, cal: {} });
const dones = () => ({ tess: { saxon: doneN(50), aas: doneN(25), old: doneN(3) } });
const units = () => ({ sp: { title: "Letters", row: "reading", enrolled: { cal: true }, kidStage: { cal: { stage: 4 } } } });
const fam = { fb: { kids: ["tess", "cal"], items: [{ key: "his", name: "History" }] } };
const family = o => boot(Object.assign({ kids: ["tess", "cal"], grades: { tess: "7", cal: "K" }, subs: subs(), done: dones(), units: units(), fam }, o || {}));

console.log("\nWhat it finds");
{ const { S, updates } = family(), d = S.start().kids.tess, g = sk => d.books.find(b => b.sk === sk);
  ok("the books, not the app's own cards", d.books.map(b => b.sk).join() === "saxon,aas,gb,iew,old,typing,fam_fb_his", d.books.map(b => b.sk));
  ok("the lesson the child is on", g("saxon").next === "Lesson 51" && g("saxon").done === 50 && g("saxon").total === 120 && g("saxon").at === 50 && g("aas").next === "Lesson 26");
  ok("finished, paused, every day", g("old").state === "finished" && g("iew").state === "paused" && g("typing").state === "daily");
  ok("a Family time subject with its lesson", g("fam_fb_his").fam && g("fam_fb_his").next === "Lesson 4");
  ok("Math and History are hers already", d.subj.math === "own" && d.subj.world === "own");
  ok("spelling alone does not answer Reading; paused and finished books do not count", d.subj.reading === "ours" && d.subj.writing === "ours" && d.subj.language === "ours");
  ok("a child with books, in a family that uses the app, is already going: nothing starts by itself", d.using === true && d.start === false);
  ok("looking writes nothing", updates.length === 0 && Object.keys(S.cbBacklogStash).length === 0); }
{ const { S } = family({ subs: { tess: { m: book("Math", 10, { lessonIds: null, planId: null, doneImportedAt: null }) }, cal: {} }, done: {} }); S.legacyDone = 4; const b = S.start().kids.tess.books[0];
  ok("a book without lesson ids: the place is read the app's way, and its lesson is changed on its own card", b.next === "Lesson 5" && b.done === 4 && b.at === null && Object.keys(S.cbBacklogStash).length === 0);
  S.svbFix(0, 0); S.T.svy.step = "b"; ok("…with a link to it", /svbCard\(0,0\)/.test(S.svyHtml()) && !/svbPickLesson\(/.test(S.svyHtml())); }
{ const { S } = family({ units: Object.assign(units(), { fr: { title: "Fractions", row: "math", enrolled: { tess: true } } }) }), d = S.start().kids.tess;
  ok("a book AND a unit of ours: both stay as they are", d.subj.math === "ours" && /with your own Saxon Math/.test(S.svyNames(d, "ours").join())); }
{ const { S } = family({ lad: { tess: { number: { on: true } } } }), d = S.start().kids.tess;
  ok("the notebook questions a child gets now are kept", d.subj.math === "own" && d.own.math === true); }

console.log("\nThe screens");
{ const { S } = family(), y = S.start();
  ok("a family where every child is going is not asked how it will use the app", !/How will you use this/.test(S.svyHtml()) && /1 of 5/.test(S.svyHtml()) && /svyPickFaith/.test(S.svyHtml()));
  y.step = 2; ok("Next goes to Your books", /svyGo\('b'\)">?|svyGo\('b'\)/.test(S.svyHtml()));
  S.svyGo("b"); let h = S.svyHtml(); ok("Your books: 3 of 5, the place in words, one question", /3 of 5/.test(h) && /on Lesson 51 \(50 of 120 done\)/.test(h) && /What subject is this for Tess\?/.test(h) && /One book needs a subject/.test(h));
  ok("Family time is shown once", h.split("Family time, on Lesson 4").length === 2);
  S.svbPickRow(0, 2, "reading"); ok("her answer files the book and the row follows", y.kids.tess.subj.reading === "own" && !/What subject is this/.test(S.svyHtml()));
  S.svyGo(3); h = S.svyHtml(); ok("Subjects asks only about what is missing", /You already have these/.test(h) && /svyPickSubject\(-1,'science'/.test(h) && !/svyPickSubject\(-1,'world'/.test(h));
  ok("a subject one child has: asked for the other only", /<b>For Cal\.<\/b>/.test(h)); S.svyPickSubject(-1, "math", "skip");
  ok("\"everyone\" never touches a child who has a book for it", y.kids.tess.subj.math === "own" && y.kids.cal.subj.math === "skip");
  y.tab = "tess"; ok("a child's tab can open a settled row", /svbOpenRow\(0,'math'\)/.test(S.svyHtml()) && !/svyPickSubject\(0,'math'/.test(S.svyHtml())); S.svbOpenRow(0, "math"); ok("…and then change it", /svyPickSubject\(0,'math'/.test(S.svyHtml()));
  S.svyPickSubject(0, "math", "ours"); S.svbApply(y.kids.tess); ok("her own answer stands", y.kids.tess.subj.math === "ours");
  y.step = 4; ok("the plan names the books", /Our country and world \(History\)/.test(S.svyHtml())); }
{ const { S } = boot({ kids: ["ann"], grades: { ann: "2" }, subs: {} }), y = S.start(); ok("a family with nothing in the app: four steps, as before", y.hadBooks === false && /1 of 4/.test(S.svyHtml()) && /How will you use this/.test(S.svyHtml()) && y.kids.ann.start === true);
  y.step = 3; S.svyPickSubject(0, "math", "own"); y.tab = "ann"; ok("\"We have our own\" offers to add the book right there", /svbAdd\(0,'math'\)/.test(S.svyHtml())); }

console.log("\nAdding a book from set-up");
{ const { S, calls } = boot({ kids: ["ann"], grades: { ann: "2" }, subs: { ann: {} } }), y = S.start(); S.svbAdd(0, "reading"); ok("the app's own Add a subject sheet opens for the child", calls.some(c => c[0] === "add" && c[1] === "ann"));
  S.currData.subjects.ann.gb = book("The Good and the Beautiful", 40); S.ceCloseSheet();
  ok("back in set-up the book is there, under the subject it was added for", y.kids.ann.books.length === 1 && y.kids.ann.subj.reading === "own" && y.kids.ann.bookRow.gb === "reading"); }

console.log("\nPutting a lesson right");
{ const t = family(), { S, updates } = t, y = S.start(), was = cp(S.currData);
  S.svbPickLesson(0, 0, 53); S.svbPickLesson(0, 1, 20); y.step = 4; const h = S.svyHtml();
  ok("the plan says what will happen", /Saxon Math: on Lesson 54 \(3 more marked done\)/.test(h) && /All About Spelling 4: on Lesson 21/.test(h)); ok("nothing is saved yet", updates.length === 0 && JSON.stringify(S.currData) === JSON.stringify(was));
  S.svySave(); const D = S.currData.done.tess;
  ok("forward: exactly the lessons before it are done", Object.keys(D.saxon).length === 53 && D.saxon.L53.src === "manual" && !D.saxon.L54); ok("the old done records keep their days", JSON.stringify(D.saxon.L50) === JSON.stringify(was.done.tess.saxon.L50));
  ok("back: the lessons from there on are owed again", Object.keys(D.aas).length === 20 && D.aas.L20 && !D.aas.L21); ok("each is laid again through the app's own door", S.relays.join() === "tess/saxon,tess/aas");
  ok("no other book moved, no list changed", JSON.stringify(D.old) === JSON.stringify(was.done.tess.old) && ["saxon", "aas", "gb"].every(k => JSON.stringify(S.currData.subjects.tess[k].lessonSeq) === JSON.stringify(was.subjects.tess[k].lessonSeq)));
  ok("the last screen offers one way back", /svbUndo\(\)/.test(S.svyHtml())); S.svbUndo();
  ok("undo: every done record as it was", JSON.stringify(Object.entries(D.saxon).sort()) === JSON.stringify(Object.entries(was.done.tess.saxon).sort()) && JSON.stringify(Object.entries(D.aas).sort()) === JSON.stringify(Object.entries(was.done.tess.aas).sort()));
  ok("…and the last screen no longer says they moved", !/Lesson 54/.test(S.svyHtml()) && /back where they were/.test(S.svyHtml())); }
{ const { S, updates } = family({ dry: true }); S.start(); S.svbPickLesson(0, 0, 53); S.svySave(); ok("dry run: nothing is written or marked", updates.length === 0 && Object.keys(S.currData.done.tess.saxon).length === 50); }
{ const { S } = family(); S.start(); S.svbPickLesson(0, 0, 53); S.currData.done.tess.saxon.L51 = { src: "check" }; S.svySave(); ok("a lesson checked meanwhile on another device: hers is left alone, and she is told", Object.keys(S.currData.done.tess.saxon).length === 51 && /changed on another device/.test(S.svyHtml())); }

console.log("\nWhat Save writes, and the next time");
{ const { S, updates } = family(), y = S.start(); S.svbPickRow(0, 2, "reading"); S.svySave(); const p = updates[0][1], k = Object.keys(p).filter(x => /^notebookSettings/.test(x)).sort();
  ok("the answers and her one match, nothing about the books themselves", k.join() === ["notebookSettings/cal/setup/subjects/world", "notebookSettings/tess/setup/book/gb", "notebookSettings/tess/setup/subjects/math", "notebookSettings/tess/setup/subjects/reading", "notebookSettings/tess/setup/subjects/world"].join(), k);
  ok("no curriculum write without a lesson change", !updates.some(u => /^curriculum/.test(u[0])));
  S.T.svy = null; const z = S.start(); z.step = "b"; ok("opened again: nothing is asked twice", !/What subject is this/.test(S.svyHtml()) && z.kids.tess.subj.reading === "own"); updates.length = 0; S.svySave(); ok("saved again: only the date", Object.keys(updates[0][1]).join() === "settings/setup/doneAt", updates[0][1]); }
{ const { S, updates } = family(), y = S.start(); S.svbOpenRow(0, "math"); S.svyPickSubject(0, "math", "ours"); S.svySave(); ok("a book and ours too: kept as one mark", updates[0][1]["notebookSettings/tess/setup/both/math"] === true);
  S.T.svy = null; ok("…and not turned back the next time", S.start().kids.tess.subj.math === "ours"); }
{ const { S, calls } = family({ from: { tess: "before" } }), d = S.start().kids.tess; ok("a grade the app knows only from the child's record is filled in, and saved", d.grade === "7" && d.was.grade === ""); S.svySave(); ok("…through the grade's own door", calls.some(c => c[0] === "grade" && c[1] === "tess" && c[2] === "7")); }
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

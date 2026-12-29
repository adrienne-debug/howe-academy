// ⏱ NBSHORT — "Short practice": a 📚 library notebook cut down to the day's practice, for a child who is in school all day and does
// a little extra at home (Andrew 2026-12-18, the first piece of "Extra help plan for school families"). Run: node test_nb_short.js
//  (a) the marks: one NBSHORT block right after NBDAYWORK; one NBSHORT_WIRE block; the only write is one targeted field, Mom only,
//      never in dry run; the fixture takes both out exactly; no 🔀 in index.html
//  (b) off (nothing saved, false, a value it can't use) = byte for byte the tree without NBSHORT, every notebook, paper and tablet;
//      on for a notebook that is not a library one = as before too
//  (c) on: one practice page a school day with that day's items (the same items, the same places saved as the full size); no My
//      week, End of week, task list or non-practice extra page; Read and answer and the answer pages stay
//  (d) the parent guide opens with how to help; a week with nothing to practise prints no practice page and says so
//  (e) the app's hook: window.haNbShortOf(kid) switches it on; ctx.nbShort wins over the hook
//  (f) the wire, run: the row shows only for Mom and only for a library notebook; a tap writes exactly one path
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const DFX = require("./test_fixtures/nb_shortdays_out.js");   // 📅 NBSHORTDAYS (2026-12-20, test_nb_shortdays.js): Practice days — taken out first
// 🌱 LIBUNITRULE (2026-12-23, test_lib_unit_rule.js): the 1st–2nd pages that wait for a unit are taken out of notebooks.js first
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
// 🌱 NBWAITNOTE (2026-12-23, test_nb_wait_note.js): the app's list of waiting pages names these builders' helpers, taken out of notebooks.js first
const SRC = DFX.nb(require("./test_fixtures/lib_unit_rule_out.js").nb(require("./test_fixtures/read_wait_out.js").nb(require("./test_fixtures/nb_wait_note_out.js").nb(require("./test_fixtures/testprep_out.js").nb(rd("notebooks.js")))))), IX = DFX.out(require("./test_fixtures/setup_survey_out.js").out(require("./test_fixtures/nb_on_week_out.js").out(rd("index.html")) /* 📓 NBONWEEK (2026-12-25) reads Short practice for the notebook's minutes: out first */) /* 🧭 SETUPSURVEY (2026-12-25) calls the Size door from its own block: taken out first */), FX = require("./test_fixtures/nb_short_out.js"), BASE = FX.nb(SRC);   // 📝 TESTPREP (2026-12-27, test_testprep.js): Test prep taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const S = "  // NBSHORT_START", E = "  // NBSHORT_END\n", B0 = SRC.indexOf(S), B1 = SRC.indexOf(E);
ok("one NBSHORT block, right after NBDAYWORK", B0 > 0 && B1 > B0 && SRC.split("NBSHORT_START").length === 2 && SRC.indexOf("  // NBDAYWORK_END\n" + S) === B0 - "  // NBDAYWORK_END\n".length);
const BLK = SRC.slice(B0, B1 + E.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === SRC.slice(0, B0) + SRC.slice(B1 + E.length) && FX.nb(BASE) === BASE && !/NBSHORT|SH_CUR|shOn/.test(BASE));
ok("the block dates his words and the why", /2026-12-18/.test(BLK) && /a little extra help at home/.test(BLK) && /Cooper 2006/.test(BLK) && /Pomerantz 2019/.test(BLK));
ok("no DOM, no Firebase in the block; window only for the one hook", !/db\.ref|firebase|document\.|getElementById/i.test(BC) && (BC.match(/window\./g) || []).length === 2 && /window\.haNbShortOf\(ctx\.nbKid\) === true/.test(BC));
ok("no kid or family name, no theme word in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC) && !/snake|transformer|autobot|unicorn|dinosaur/i.test(BC));
ok("it wraps the library's builder and its pages, and puts the week's state back", /var shGen0 = generateLibrary;\n  generateLibrary = function/.test(BLK) && /var shDaily0 = lbDailyPage;\n  lbDailyPage = function/.test(BLK) && /var shGuide0 = lbGuidePage;\n  lbGuidePage = function/.test(BLK) && /finally \{ SH_CUR = null; \}/.test(BLK));
const iS = "// NBSHORT_WIRE_START", iE = "// NBSHORT_WIRE_END\n", W0 = IX.indexOf(iS), W1 = IX.indexOf(iE);
ok("one NBSHORT_WIRE block, right after NBSETUP", W0 === IX.indexOf("// NBSETUP_END\n") + "// NBSETUP_END\n".length && W1 > W0 && IX.split("NBSHORT_WIRE_START").length === 2);
const WIRE = IX.slice(W0, W1), WC = code(WIRE);
ok("the wire's one write: notebookSettings/<kid>/nbShort, set true or remove, db && !_dryRun() only", (WC.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("notebookSettings\/"\+kid\+"\/nbShort"\)/.test(WC) && /db&&!_dryRun\(\)/.test(WC) && /r\.set\(true\); else r\.remove\(\)/.test(WC) && !/\.update\(/.test(WC));
ok("the setter and the row are Mom only; no dialogs", /function nbSetShort\(kid,on\)\{ if\(!momHere\(\)\) return;/.test(WIRE) && /function nbShortRowHtml\(kid\)\{\n  if\(!momHere\(\)\) return "";/.test(WIRE) && !/alert\(|confirm\(|prompt\(/.test(WC));
ok("the row sits on the Customize card right under This notebook is:", IX.indexOf('lab("This notebook is:")+nbtSegHtml(kid)+\'</div>\'+   // 📱 NBTABLET\n    ((typeof nbShortRowHtml==="function")?nbShortRowHtml(kid):"")+') > 0 && IX.split("nbShortRowHtml(kid)").length === 3);
ok("its buttons are 44 px tall", /min-height:44px/.test(WIRE));
ok("the context line is untouched (the builder reads the hook)", !/nbShort:/.test(IX.slice(IX.indexOf("function haNbContext("), IX.indexOf("// LU_WORDS_WIRE_START"))));
ok("not in Same as another kid's copy", !/nbShort/.test(IX.slice(IX.indexOf("// NB_CUSTOM_COPY_START"), IX.indexOf("// NB_CUSTOM_COPY_END"))));
const IXB = FX.out(IX);
ok("the fixture takes the wire out exactly; a tree without it is returned as it is", IXB === IX.slice(0, W0) + IX.slice(W1 + iE.length).replace('    ((typeof nbShortRowHtml==="function")?nbShortRowHtml(kid):"")+   // ⏱ NBSHORT_WIRE: Size (a 📚 library notebook)\n', "") && FX.out(IXB) === IXB && !/NBSHORT|nbShort/.test(IXB) && typeof FX.controlChain === "string");
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── the two trees ───────────────────────────────────────────────────────────────────────────
const TYPES = { zara: "g4", ben: "lib12", cat: "lib34", dan: "lib56", sam: "lib78" };
const load = (s, hook) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; if (hook) w.haNbShortOf = hook; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE), L = NB.ladders;
const FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
const ALL = Object.keys(FILES), TR = {};
ALL.forEach((k) => { TR[k] = L.track(k, JSON.parse(rd("ladders/" + FILES[k] + ".json")), k === "number" ? { shared: true } : undefined); });
const WEEK = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const THREE = { monday: "December 21, 2026", tuesday: "December 22, 2026", wednesday: "December 23, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "📓 Closing Notebook"];
const tasksFor = (kid, dates) => [].concat.apply([], Object.keys(dates).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":15 AM", mom: i === 2 ? "required" : "" }))));
const lad = (kind, gk, o) => { o = o || {}; const lv = L.defaultLevel(kind, gk) || null;
  const st = { on: true, lv: lv, lvFrom: "grade", opt: false, cur: (lv && o.from != null) ? { week: 15, lv: lv, from: o.from, adv: 0, opt: false } : null, days: null, wf: null };
  return Object.assign(st, { ready: true, next: lv ? L.next(TR[kind], st, 16, L.perWeek[kind]) : null }); };
const GK = { zed: "5", zara: "4", ben: "2", cat: "4", dan: "6", sam: "7", lucy: "1", ellis: "4", lincoln: "6", julian: "PreK", caleb: "K" };
const ctxFor = (kid, kinds, o) => { o = o || {}; const lads = {}; (kinds || []).forEach((k) => { lads[k] = lad(k, GK[kid] || "3", o.lad); });
  const nm = kid.charAt(0).toUpperCase() + kid.slice(1);
  return Object.assign({ nbKidName: nm, kidName: nm, grade: (GK[kid] || "3") + "th Grade", weekNum: "week16", weekDates: "Dec 14–18, 2026",
    weekData: { dates: Object.assign({}, o.dates || WEEK), tasks: tasksFor(kid, o.dates || WEEK) }, extraPages: {}, ladders: (kinds && kinds.length) ? lads : null }, o.extra || {}); };
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.dailyGramsCursor, o.wordCursor, o.skillCursors, o.reasoningLadderCursor, o.warnings, Object.keys(o).sort()]) : "null");
const labels = (h) => (String(h).match(/<div class="page-label">[^<]*/g) || []).map((s) => s.replace('<div class="page-label">', ""));
const LIB = ["ben", "cat", "dan", "sam"];

// ── (b) off = as before ─────────────────────────────────────────────────────────────────────
console.log("(b) off: every notebook as before");
const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "zara"]).concat(LIB);
for (const kid of KIDS) for (const tab of [false, true]) for (const [nm, sv] of [["none", undefined], ["false", false], ["a string", "yes"], ["1", 1]]) {
  if (nm !== "none" && tab) continue;
  const c = () => ctxFor(kid, ALL, { extra: Object.assign({ nbPageTags: tab }, sv === undefined ? {} : { nbShort: sv }) });
  let a, b; try { a = both(NB.generate(kid, c())); } catch (e) { a = "THROW " + e.message; } try { b = both(OLD.generate(kid, c())); } catch (e) { b = "THROW " + e.message; }
  ok(kid + " (" + nm + (tab ? ", tablet" : ", paper") + "): byte for byte", a === b && !/^THROW/.test(a), [a.slice(0, 80), b.slice(0, 80)]);
}
for (const kid of Object.keys(NB.GENERATORS).concat(["zed", "zara"])) {
  const c = () => ctxFor(kid, ALL, { extra: { nbShort: true } });
  let a, b; try { a = both(NB.generate(kid, c())); } catch (e) { a = "THROW " + e.message; } try { b = both(OLD.generate(kid, ctxFor(kid, ALL, { extra: { nbShort: true } }))); } catch (e) { b = "THROW " + e.message; }
  ok(kid + ": on changes nothing for a notebook that is not a library one", a === b && !/^THROW/.test(a));
}

// ── (c) on ──────────────────────────────────────────────────────────────────────────────────
console.log("(c) on: one practice page a school day");
for (const kid of LIB) for (const [wn, dates] of [["five days", WEEK], ["three days", THREE]]) {
  const full = NB.generate(kid, ctxFor(kid, ALL, { dates: dates })), sh = NB.generate(kid, ctxFor(kid, ALL, { dates: dates, extra: { nbShort: true } }));
  const days = Object.keys(dates), lf = labels(full.student), ls = labels(sh.student), tag = kid + ", " + wn + ": ";
  ok(tag + "a practice page for each school day, in order", J(ls.filter((l) => / — Practice page$/.test(l))) === J(days.map((d) => d.charAt(0).toUpperCase() + d.slice(1) + " — Practice page")), ls);
  ok(tag + "no daily page, My week, End of week, Brain break or Creative page", !ls.some((l) => /Daily page|My week|End of week|Brain break|Creative|All About Me|Money|Wilderness|Civics|Notes|Months|This Month/i.test(l)), ls);
  ok(tag + "Read and answer stays, the same pages", J(ls.filter((l) => /Read and Answer/.test(l))) === J(lf.filter((l) => /Read and Answer/.test(l))) && ls.some((l) => /Read and Answer/.test(l)));
  ok(tag + "every page left is a practice page or a Read and answer page", ls.every((l) => / — Practice page$/.test(l) || /Read and Answer/.test(l)), ls);
  ok(tag + "far fewer pages than the full size", ls.length < lf.length && ls.length <= days.length + 2, [ls.length, lf.length]);
  ok(tag + "the same places are saved as the full size", J([sh.readingCursor, sh.numberLadderCursor, sh.skillCursors, sh.reasoningLadderCursor, sh.wordCursor]) === J([full.readingCursor, full.numberLadderCursor, full.skillCursors, full.reasoningLadderCursor, full.wordCursor]) && !!sh.numberLadderCursor && !!sh.reasoningLadderCursor);
  ok(tag + "no task from the board, no morning line, no closing box", ["Morning Notebook", "Lesson 4", "Lesson 12", "List 9", "Plants"].every((t) => sh.student.slice(sh.student.indexOf("</head>")).indexOf(t) < 0) && full.student.slice(full.student.indexOf("</head>")).indexOf("Morning Notebook") > 0 && !/My goal for today|Good morning!|Closing the day|Something I learned/.test(sh.student));
  ok(tag + "each page says how long and closes with the two check lines", (sh.student.match(/About 10 to 15 minutes\./g) || []).length === days.length && (sh.student.match(/I want help with/g) || []).length === days.length);
  // the day's items: every practice block the full daily page carries is on the short page of the same day
  const cutDay = (h, lab) => { const a = h.indexOf('<div class="page-label">' + lab); if (a < 0) return ""; const b = h.indexOf('<div class="page-label">', a + 10); return h.slice(a, b < 0 ? h.length : b); };
  const blocks = (pg) => (pg.match(/<div class="dy-cell">[\s\S]*?(?=<div class="dy-cell">|<\/div><\/div><\/div>\n)/g) || []);
  let same = true, n = 0;
  days.forEach((d) => { const D = d.charAt(0).toUpperCase() + d.slice(1), f = cutDay(full.student, D + " — Daily page"), s = cutDay(sh.student, D + " — Practice page"); blocks(f).forEach((b) => { n++; if (s.indexOf(b) < 0) same = false; });
    ["Word of the day", "Which word is spelled wrong?|Circle the letter\\."].forEach((re) => { if (new RegExp(re).test(f) !== new RegExp(re).test(s)) same = false; }); });
  ok(tag + "the day's puzzle and number question are the full size's, on the same day", same && n >= days.length, n);
  ok(tag + "the answer pages stay in the parent copy", J(labels(sh.parent).slice(1)) === J(labels(full.parent).slice(1).filter((l) => !/Brain Breaks/.test(l))), [labels(sh.parent), labels(full.parent)]);
  ok(tag + "pages are balanced HTML", (sh.student.match(/<div/g) || []).length === (sh.student.match(/<\/div>/g) || []).length && (sh.parent.match(/<div/g) || []).length === (sh.parent.match(/<\/div>/g) || []).length);
}
{
  const t = NB.generate("sam", ctxFor("sam", ALL, { extra: { nbShort: true, nbPageTags: true } })).student;
  ok("tablet: every page carries its day", (t.match(/<div class="page" data-nb-day="/g) || []).length === (t.match(/<div class="page"/g) || []).length && /data-nb-day="monday" data-nb-name="Daily page"/.test(t));
  const g = NB.generate("ben", ctxFor("ben", ALL, { extra: { nbShort: true } })).student, o = NB.generate("sam", ctxFor("sam", ALL, { extra: { nbShort: true } })).student;
  ok("a page a grown-up reads aloud says so, and never says on your own", /A grown-up reads the questions\./.test(g) && /I picked my own answers/.test(g) && /Try each one on your own first\./.test(o) && /I did it on my own/.test(o));
  const x = NB.generate("sam", ctxFor("sam", ALL, { extra: { nbShort: true, extraPages: { moneyLife: { on: true }, notes: { on: true }, brainBreaks: { on: true } } } }));
  ok("an extra page Mom switched on still does not print in Short practice", !labels(x.student).some((l) => /Money|Notes|Brain break/i.test(l)));
}

// ── (d) the parent guide ────────────────────────────────────────────────────────────────────
console.log("(d) the parent guide");
{
  const sh = NB.generate("sam", ctxFor("sam", ALL, { extra: { nbShort: true } })), g = sh.parent.slice(0, sh.parent.indexOf('<div class="page-label">', sh.parent.indexOf('<div class="page-label">') + 10));
  ok("it opens with how to help: short, alone first, help when asked, check together", /How to help/.test(g) && /Keep it short\./.test(g) && /Let your child start alone\./.test(g) && /Help when you are asked\./.test(g) && /Check it together afterward\./.test(g) && g.indexOf("How to help") < g.indexOf("This week"));
  ok("it counts the practice pages and names what is on each", /Practice pages: 5 \(one a school day\)\. On each one:/.test(g) && /Thinking puzzle/.test(g) && /Number thinking question/.test(g));
  ok("it does not list My week, End of week or the cards from the board", !/My week|End of week|cards from the board|Daily pages:/.test(g));
  ok("the full size's guide is untouched", !/How to help/.test(NB.generate("sam", ctxFor("sam", ALL)).parent));
  const none = NB.generate("sam", ctxFor("sam", [], { extra: { nbShort: true } }));
  ok("nothing switched on: no practice page, and the guide says why and where to fix it", labels(none.student).length === 0 && /No practice pages this week/.test(none.parent) && /Ladders/.test(none.parent));
  const one = NB.generate("sam", ctxFor("sam", ["number"], { extra: { nbShort: true } }));
  ok("one ladder on: still a page a day", labels(one.student).filter((l) => / — Practice page$/.test(l)).length === 5);
}

// ── (e) the app's hook ──────────────────────────────────────────────────────────────────────
console.log("(e) the app's hook");
{
  const asked = [], H = load(SRC, (k) => { asked.push(k); return k === "sam"; });
  const a = H.generate("sam", ctxFor("sam", ALL)), b = H.generate("dan", ctxFor("dan", ALL));
  ok("window.haNbShortOf(kid) true → Short practice; false → the full size", labels(a.student).some((l) => / — Practice page$/.test(l)) && labels(b.student).some((l) => / — Daily page$/.test(l)) && asked.indexOf("sam") >= 0 && asked.indexOf("dan") >= 0);
  ok("ctx.nbShort false wins over the hook", labels(H.generate("sam", ctxFor("sam", ALL, { extra: { nbShort: false } })).student).some((l) => / — Daily page$/.test(l)));
  const T = load(SRC, () => { throw new Error("x"); });
  ok("a hook that throws = the full size", labels(T.generate("sam", ctxFor("sam", ALL)).student).some((l) => / — Daily page$/.test(l)));
  const Y = load(SRC, () => "yes");
  ok("a hook that answers anything but true = the full size", labels(Y.generate("sam", ctxFor("sam", ALL)).student).some((l) => / — Daily page$/.test(l)));
}

// ── (f) the wire, run ───────────────────────────────────────────────────────────────────────
console.log("(f) the wire, run");
{
  const mk = (o) => { o = Object.assign({ mom: true, dry: false, lib: { sam: "7-8" }, saved: {} }, o || {});
    const writes = [], redraws = [];
    const env = { notebookSettings: JSON.parse(J(o.saved)), momHere: () => o.mom, _dryRun: () => o.dry, nbLibBandOf: (k) => o.lib[k] || "", HA_LS: { setItem: () => {} }, tab: "notebook",
      db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) }, document: { getElementById: () => ({}) }, renderNotebook: () => redraws.push(1), window: {} };
    const f = new Function("env", "with(env){" + WIRE + "\nreturn { nbShortOf, nbSetShort, nbShortRowHtml, hook: window.haNbShortOf }; }")(env);
    return { f, writes, redraws, env }; };
  let m = mk();
  ok("off by default; the row shows both sizes with Full day pressed", m.f.nbShortOf("sam") === false && /aria-pressed="true"[^>]*>📓 Full day/.test(m.f.nbShortRowHtml("sam")) && /aria-pressed="false"[^>]*>⏱ Short practice/.test(m.f.nbShortRowHtml("sam")));
  m.f.nbSetShort("sam", true);
  ok("Short practice: exactly one write, notebookSettings/sam/nbShort = true, and a redraw", J(m.writes) === J([["set", "notebookSettings/sam/nbShort", true]]) && m.redraws.length === 1 && m.f.nbShortOf("sam") === true && m.f.hook("sam") === true);
  ok("the row then shows Short practice pressed and says what prints", /aria-pressed="true"[^>]*>⏱ Short practice/.test(m.f.nbShortRowHtml("sam")) && /One practice page a school day/.test(m.f.nbShortRowHtml("sam")));
  m.f.nbSetShort("sam", false);
  ok("Full day: exactly one more write, a remove of the same path", J(m.writes[1]) === J(["remove", "notebookSettings/sam/nbShort"]) && m.writes.length === 2 && m.f.nbShortOf("sam") === false && !("nbShort" in m.env.notebookSettings.sam));
  m = mk({ mom: false, saved: { sam: { nbShort: true } } }); m.f.nbSetShort("sam", false);
  ok("not Mom: no row, no write, nothing changed", m.f.nbShortRowHtml("sam") === "" && m.writes.length === 0 && m.env.notebookSettings.sam.nbShort === true);
  m = mk({ dry: true }); m.f.nbSetShort("sam", true);
  ok("dry run: no write", m.writes.length === 0);
  m = mk({ saved: { lucy: { nbShort: true } } }); m.f.nbSetShort("lucy", true);
  ok("a child who is not on a library notebook: no row, no write, and never Short practice", m.f.nbShortRowHtml("lucy") === "" && m.writes.length === 0 && m.f.nbShortOf("lucy") === false && m.f.hook("lucy") === false);
  m = mk({ saved: { sam: { nbShort: "true" } } });
  ok("a saved value that is not true = Full day", m.f.nbShortOf("sam") === false);
  const row = mk().f.nbShortRowHtml("sam");
  ok("the row is balanced HTML with one id", (row.match(/<div/g) || []).length === (row.match(/<\/div>/g) || []).length && (row.match(/<button/g) || []).length === 2 && (row.match(/ id="/g) || []).length === 1);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

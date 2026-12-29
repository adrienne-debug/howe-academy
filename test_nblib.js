// 📚 NBLIB — the page library, slice 1 (phase 3 of the notebook master plan, 2026-12-11): the library as data, and a notebook built
// from it for a grade band (📚 1st–2nd grade, 📚 7th–8th grade), so a child with no notebook of their own gets a full notebook that
// borrows no other child's. Run: node test_nblib.js   (page fit: set CHROME_BIN, else it uses Google Chrome on a Mac, else skips)
//  (a) the marks: one NBLIB block, three marked lines outside it; no kid / family / theme word in the block's code; no DOM, no
//      Firebase; no 🔀 in index.html
//  (b) notebooks.js, this tree vs the tree with NBLIB taken back out (no git): every built-in notebook, the starter, a Pre-K look and
//      the 🤖 4th grade — byte for byte, paper and tablet; the choices, options, ladders and review answers for them unchanged
//  (c) the library: every page any notebook can switch today has an entry; bands, suggested-on and built lists are sane; bandOf
//  (d) a child on each library notebook: their name and grade, only their own cards, a daily page per school day in calendar order,
//      the week and end-of-week pages, the band's extra pages (each can be switched off), units, Spelling, Daily Grams with its
//      answers in the parent guide, both ladders at the child's level with answers only in the parent guide, the places to save,
//      the tablet tags; no other child's name or theme
//  (e) page fit (8.5×11in, nothing clipped) in headless Chrome: both bands, a light week and a heavy one, student and parent
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SKO = require("./test_fixtures/nb_skill_out.js");   // NBSKILL (2026-12-13, test_nb_skill.js): the Daily skills ladders (and 📚 3rd–4th / 5th–6th) taken out first
const LKO = require("./test_fixtures/nb_looks_out.js");   // NBLOOKS (2026-12-15, test_nb_looks.js): the library notebooks' looks, taken out before the Daily skills
// 🌱 LIBUNITRULE (2026-12-23, test_lib_unit_rule.js): the 1st–2nd pages that wait for a unit are taken out of notebooks.js first
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
const SRC = SKO.nb(LKO.nb(require("./test_fixtures/nb_day_out.js").nb(require("./test_fixtures/nb_theme_out.js").nb(require("./test_fixtures/nb_short_out.js").nb(require("./test_fixtures/lib_unit_rule_out.js").nb(require("./test_fixtures/read_wait_out.js").nb(require("./test_fixtures/first_fill_out.js").nb(require("./test_fixtures/testprep_out.js").nb(require("./test_fixtures/hs_notebook_out.js").nb(rd("notebooks.js")) /* 🎓 NB_HIGHSCHOOL (2026-12-29, test_nb_highschool.js): taken out first */))))))))), IX = SKO.ix(rd("index.html")), READ = JSON.parse(rd("ladders/read_and_answer.json")), NUM = JSON.parse(rd("ladders/number_thinking.json"));   // ☀️ NBDAYWORK (2026-12-15, test_nb_day.js): the day's practice on the library daily page — taken out first   // ⏱ NBSHORT (2026-12-18, test_nb_short.js): Short practice wraps the same builders — taken out first   // ✍️ FIRSTFILL (2026-12-26, test_first_fill.js): wraps the library builder to know the band — taken out first   // 📝 TESTPREP (2026-12-27, test_testprep.js): Test prep taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const THEME = /snake|serpent|reptile|transformer|autobot|unicorn|\bdino|dinosaur|🐍|🦄|🤖|🦕|🚜/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const B0 = SRC.indexOf("  // NBLIB_START"), B1 = SRC.indexOf("  // NBLIB_END\n");
ok("one NBLIB block, right after the NBTYPE block", B0 === SRC.indexOf("  // NBTYPE_END\n") + "  // NBTYPE_END\n".length && B1 > B0 && SRC.indexOf("NBLIB_START", B0 + 20) < 0);
const BLK = SRC.slice(B0, B1);
const marked = (SRC.slice(0, B0) + SRC.slice(B1 + "  // NBLIB_END\n".length)).split("\n").filter((l) => /📚 NBLIB/.test(l));
ok("four marked lines outside it: the notebook lookup, the Ladders card's answer, the review decks (slice 2), the public pageLibrary", marked.length === 4 && /if \(g && g\.lib === "1-2"\) g = \{ build: generateLucy \};/.test(marked.join("\n")) &&
  /return nbLibGen\(t\);/.test(marked.join("\n")) && /if \(g && g\.lib\) return \{ reading: true, number: true \};/.test(marked.join("\n")) && /pageLibrary: \{/.test(marked.join("\n")), marked.length);
ok("the block dates the plan and Andrew's call", /2026-12-11/.test(BLK) && /phase 3/.test(BLK));
const BLKC = code(BLK).replace(/home: \[[^\]]*\]/g, "").split('"Howe Academy · "').join("");   // home: the notebooks a page is built inside today (their ids are the data); the school word the block takes OFF the shared pages
ok("no kid or family name in the block's code (outside the home lists)", !NAMES.test(BLKC), (BLKC.match(NAMES) || [])[0]);
ok("no theme word in the block's code", !THEME.test(BLKC));
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\./i.test(code(BLK)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── the baseline: this tree with NBLIB taken back out ─────────────────────────────────────────────────────────
const BASE = (SRC.slice(0, B0) + SRC.slice(B1 + "  // NBLIB_END\n".length)).split("\n").filter((l) => !/📚 NBLIB/.test(l)).join("\n");
ok("the baseline holds nothing of NBLIB", !/NBLIB|nbLibGen|generateLibrary|LB_PAGES|LB_TYPES|lbBandOf/.test(BASE));
ok("the baseline is the tree with exactly the block and the four lines out", BASE.length === SRC.length - BLK.length - "  // NBLIB_END\n".length - marked.reduce((a, l) => a + l.length + 1, 0));
const HOOK = "_internal: {", T_HOOK = HOOK + " lnFullHtml: lnFullHtml, lr3AddCss: lr3AddCss,";
const load = (s, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const TYPES = { zara: "g4", ben: "lib12", sam: "lib78", amy: "lib12" };
const NB = load(SRC.replace(HOOK, T_HOOK), TYPES), OLD = load(BASE, TYPES), I = NB._internal, L = NB.ladders;
const TR = L.track("reading", READ), TN = L.track("number", NUM);

// ── fixtures ──────────────────────────────────────────────────────────────────────────────────────────────
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "📓 Closing Notebook"];
const HEAVY = TITLES.concat(["✍️ Writing — A long paragraph about something that happened at the park this weekend", "🌍 Geography — Map work", "🎹 Piano practice", "🧠 Logic puzzles",
  "🇪🇸 Spanish — Lesson 30", "🏃 PE — Run a mile", "🎨 Art — Still life", "📚 Free reading", "🧪 Lab write-up", "🗣️ Speech practice", "📐 Geometry — Proofs", "💻 Typing"]);
const tasksFor = (kid, titles, dates) => [].concat.apply([], Object.keys(dates || DATES).map((d) => titles.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + (i % 8)) + ":" + String(10 + i).slice(-2) + " AM", mom: i === 2 ? "required" : "" }))));
const OTHER = { who: "lincoln", day: "monday", title: "🐍 Someone else's card — Snake facts", time: "9:00 AM" };
const lad = (kind, st, wk) => { st = Object.assign({ on: true, lv: null, opt: false, cur: null, days: null, wf: null }, st || {}); return Object.assign({}, st, { ready: true, next: L.next(kind === "reading" ? TR : TN, st, wk || 16, L.perWeek[kind]) }); };
const DG = { book: "dg7", title: "Daily Grams Grade 7", total: 180, cursor: { week: 15, day: 41, adv: 5 }, ansMeta: { 3: { first: 46, last: 60 } }, dayAns: { 46: [3], 47: [3], 48: [3], 49: [3], 50: [3] },
  pages: { day: { 46: "data:image/png;base64,AAA", 47: "data:image/png;base64,AAB" }, ans: { 3: "data:image/png;base64,KEY" } } };
const UNIT = { id: "u1", title: "Rivers", emoji: "🌊", learning: [{ name: "The Nile", emoji: "🏞️", bio: "The longest river in Africa." }, { name: "The Amazon", emoji: "🌳", bio: "It carries more water than any other river." }], learned: [{ name: "Streams" }], next: [{ name: "Deltas" }], days: { tuesday: true } };
const ctxFor = (kid, name, grade, extra) => Object.assign({ nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1), kidName: name, grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid, TITLES).concat([OTHER]) }, extraPages: {} }, extra || {});
const pages = (h) => (String(h).match(/<div class="page"/g) || []).length;
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.dailyGramsCursor, o.warnings]) : "null");

// ── (b) before vs now for every notebook that existed ───────────────────────────────────────────────────────
console.log("(b) every notebook that existed builds exactly as before");
const BUILT = Object.keys(NB.GENERATORS);
const CASES = BUILT.map((k) => [k, {}]).concat([["zed", {}], ["zed", { notebookTheme: "shark" }], ["zara", {}], ["zed", { ladders: { reading: lad("reading", { lv: "g2" }), number: lad("number", { lv: "g2" }) } }],
  ["zara", { ladders: { reading: lad("reading", { lv: "g4" }) } }], ["lincoln", { notebookType: "lib78" }], ["lucy", { notebookType: "lib12" }]]);
for (const [kid, extra] of CASES) for (const tab of [false, true]) {
  const c = () => ctxFor(kid, "", "", Object.assign({ nbPageTags: tab }, extra, { weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid, TITLES) } }));
  let a, b; try { a = both(NB.generate(kid, c())); } catch (e) { a = "THROW " + e.message; } try { b = both(OLD.generate(kid, c())); } catch (e) { b = "THROW " + e.message; }
  ok(kid + (Object.keys(extra).length ? " " + Object.keys(extra).join("+") : "") + (tab ? " (tablet)" : " (paper)") + ": byte for byte", a === b && !/^THROW/.test(a), [a.length, b.length]);
}
for (const kid of BUILT.concat(["zed", "zara"])) {
  ok(kid + ": options, ladder pages and review decks as before", J(NB.notebookOptions(kid, {})) === J(OLD.notebookOptions(kid, {})) && J(NB.ladderPages(kid, {})) === J(OLD.ladderPages(kid, {})) && J(NB.reviewDecks(kid, {})) === J(OLD.reviewDecks(kid, {})));
}
ok("choices for a child with none: the old ones, then 📚 1st–2nd grade and 📚 7th–8th grade", J(NB.notebookTypes("zed")) === J(OLD.notebookTypes("zed").concat([{ key: "lib12", label: "📚 1st–2nd grade" }, { key: "lib78", label: "📚 7th–8th grade" }])), NB.notebookTypes("zed"));
ok("a built-in child is still offered nothing", BUILT.every((k) => NB.notebookTypes(k).length === 0));

// ── (c) the library ────────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the library as data");
const LIB = NB.pageLibrary, BANDS = LIB.bands, keys = LIB.pages.map((p) => p.key);
ok("six bands, Pre-K to 7th–8th", J(BANDS) === J(["pk", "k", "1-2", "3-4", "5-6", "7-8"]));
ok("one entry per page, ids unique", keys.length === new Set(keys).size && keys.length >= 20, keys.length);
const switched = new Set([].concat.apply([], Object.keys(NB.extraPageCatalog).filter((k) => !/^lib/.test(k)).map((k) => NB.extraPageCatalog[k].map((p) => p.key))));
ok("every page any notebook can switch today has a library entry (same key)", [...switched].every((k) => keys.includes(k)), [...switched].filter((k) => !keys.includes(k)));
ok("every entry: fits ⊆ bands, suggested-on ⊆ fits, built ⊆ fits", LIB.pages.every((p) => p.fits.length && p.fits.every((b) => BANDS.includes(b)) && p.on.every((b) => p.fits.includes(b)) && (!Array.isArray(p.lib) || p.lib.every((b) => p.fits.includes(b)))));
ok("pages still built inside one child's notebook say whose (home), so the next slices know what to lift out", LIB.pages.filter((p) => !p.lib).every((p) => Array.isArray(p.home) && p.home.length));
ok("bandOf: Pre-K, K, 1st…8th, and nothing for a word it can't read",
  J(["Pre-K", "Kindergarten", "1st Grade", "2nd Grade", "3rd Grade", "4th", "5th Grade", "6th", "7th Grade", "8th Grade", "12th Grade", "", "Ninth"].map(LIB.bandOf)) === J(["pk", "k", "1-2", "1-2", "3-4", "3-4", "5-6", "5-6", "7-8", "7-8", "7-8", null, null]));
ok("pagesFor(7–8): the daily page first; Wilderness suggested on; the Pre-K cover not there", (() => { const p = LIB.pagesFor("7-8"); return p[0].key === "daily" && p.find((x) => x.key === "wilderness").on && !p.find((x) => x.key === "cover"); })());
ok("each library notebook's Extra pages = its band's switchable pages that are built and suggested on",
  J(NB.notebookOptions("sam", {}).extraPages.map((p) => p.key)) === J(["allAboutMe", "moneyLife", "memoryCivics", "wilderness", "notes"]) && J(NB.notebookOptions("ben", {}).extraPages.map((p) => p.key)) === J(["thisMonth", "months", "allAboutMe", "myWords"]));
ok("each library notebook: one plain look; both ladders on the Ladders card", J(NB.notebookOptions("sam", {}).looks) === J([{ key: "", label: "📚 Plain" }]) && J(NB.ladderPages("sam", {})) === J({ reading: true, number: true }) && J(NB.ladderPages("ben", {})) === J({ reading: true, number: true }));

// ── (d) a child on each library notebook ───────────────────────────────────────────────────────────────────
console.log("(d) a child on a library notebook");
const scrub = (h) => String(h).replace(/<strong>[^<]*<\/strong> → [^<]*/g, "").replace(/<div class="page"[^]*?(?=<div class="page"|$)/g, (pg) => /Memory &amp; Civics|Memory Work/.test(pg) ? "" : pg);   // the shared Memory & Civics page names states, capitals and presidents
const visible = (h) => scrub(h).replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
for (const [kid, name, grade, band, lvR, lvN] of [["ben", "Ben", "2nd Grade", "1-2", "g2", "g2"], ["sam", "Sam", "7th Grade", "7-8", "g78", "g7"]]) {
  const o = NB.generate(kid, ctxFor(kid, name, grade));
  const S = o.student, P = o.parent;
  ok(name + ": the library notebook (a week page, 5 daily pages, the end of week)", /My week|The week ahead/.test(S) && (S.match(/Daily page<\/div>/g) || []).length === 5 && /looking back|Looking back/.test(S));
  ok(name + ": their name and grade in the title and headers", S.indexOf("<title>" + name + "'s Notebook — Week 16</title>") >= 0 && S.indexOf(name + "’s notebook · " + grade) >= 0);
  ok(name + ": only their own cards (another child's card on the board never prints)", S.indexOf("Someone else") < 0 && S.indexOf("Snake facts") < 0 && /Science/.test(S));
  ok(name + ": daily pages in calendar order, each with its date", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].every((d, i, a) => S.indexOf(d + " — Daily page") >= 0 && (i === 0 || S.indexOf(d + " — Daily page") > S.indexOf(a[i - 1] + " — Daily page"))) && S.indexOf("December 16, 2026") >= 0);
  ok(name + ": a card with Mom says so", /WITH MOM/.test(S));
  ok(name + ": no other child's name or theme anywhere on the pages", !NAMES.test(visible(S)) && !THEME.test(visible(S)) && !NAMES.test(visible(P)) && !THEME.test(visible(P)), (visible(S + P).match(NAMES) || visible(S + P).match(THEME) || [])[0]);
  ok(name + ": no unpainted colour token", S.indexOf("{{") < 0 && P.indexOf("{{") < 0);
  ok(name + ": the parent guide names the week's pages and is not for the child", /this week’s pages/.test(P) && /Not for the child/.test(P) && /Daily pages: 5/.test(P));
  const g0 = NB.generate(kid, ctxFor(kid, name, ""));
  ok(name + ": no grade set → the band's own word", g0.student.indexOf(name + "’s notebook · " + (band === "1-2" ? "1st–2nd grade" : "7th–8th grade")) >= 0);
  // the extra pages
  if (band === "7-8") {
    for (const [k, word] of [["allAboutMe", "All About Me"], ["moneyLife", "Money &amp; Life"], ["memoryCivics", "Memory Work"], ["wilderness", "Wilderness"], ["notes", "Notes &amp; Scratch"]]) {
      const off = NB.generate(kid, ctxFor(kid, name, grade, { extraPages: { [k]: { on: false } } })).student;
      ok(name + ": " + k + " prints, and not once switched off", S.indexOf(word) >= 0 && off.indexOf(word) < 0 && pages(off) === pages(S) - 1);
    }
    ok(name + ": the shared pages carry no school name", S.indexOf("Howe Academy") < 0);
    const day = NB.generate(kid, ctxFor(kid, name, grade, { extraPages: { notes: { on: true, days: { wednesday: true } } } })).student;
    ok(name + ": a page put on a day is named on that day's page", (day.split("Wednesday — Daily page")[1] || "").split("Thursday — Daily page")[0].indexOf("📝 <b>Notes</b>") >= 0 && (day.split("Monday — Daily page")[1] || "").split("Tuesday — Daily page")[0].indexOf("📝 <b>Notes</b>") < 0);
  } else {
    for (const [k, word] of [["thisMonth", "Calendar questions"], ["months", "Months of the Year"], ["allAboutMe", "Learn these by heart"]]) {
      const off = NB.generate(kid, ctxFor(kid, name, grade, { extraPages: { [k]: { on: false } } })).student;
      ok(name + ": " + k + " prints in the library look, and not once switched off", S.indexOf(word) >= 0 && off.indexOf(word) < 0 && pages(off) === pages(S) - 1);
    }
    ok(name + ": This Month marks this week's days on December's grid", /December 2026/.test(S) && (S.match(/lbm-cell thisweek/g) || []).length === 5);
    ok(name + ": Months of the Year stars this month", /⭐<\/span><div[^>]*>December</.test(S));
    ok(name + ": no sight-words deck and My Words not switched on → no sight word, no My Words page, no place to save", !/Sight word of the day/.test(S) && !/My Words/.test(S) && o.wordCursor === undefined);
    const PI = { name: "Ben Example", address: "12 Oak Lane\nSpringfield", mom_phone: "555-0100", dad_phone: "" };
    const ap = NB.generate(kid, ctxFor(kid, name, grade, { personal: PI })).student;
    ok(name + ": All About Me shows the saved info to trace and write; a missing number is a line to fill in", ap.indexOf("Ben Example") >= 0 && ap.indexOf("Springfield") >= 0 && ap.indexOf("555-0100") >= 0 && /Ask a grown-up, then write it here/.test(ap) && /class="lb-trace"/.test(ap));
    const MI = ["the", "and", "was", "said", "you", "they", "have"].map((p, i) => ({ id: "sw" + i, subject: "Sight Words", prompt: p, status: i < 2 ? "introduction" : "review", recentMiss: i === 3 ? 2 : 0 }))
      .concat(["cat", "dog"].map((p, i) => ({ id: "sp" + i, subject: "Spelling", prompt: p, status: "introduction" })));
    const sw = NB.generate(kid, ctxFor(kid, name, grade, { masteryItems: MI }));
    ok(name + ": the Sight Words drill cards → a sight word on each daily page (🔁 the one giving trouble), a My Words page with the Spelling words, the place to save",
      (sw.student.match(/Sight word of the day/g) || []).length === 5 && /🔁 practise again/.test(sw.student) && /My Words/.test(sw.student) && /cat/.test(sw.student) && sw.wordCursor && sw.wordCursor.week === 16 && sw.wordCursor.adv === 5);
    ok(name + ": the parent guide lists the week's sight words", /Sight words, one a day: /.test(sw.parent));
    const swOff = NB.generate(kid, ctxFor(kid, name, grade, { masteryItems: MI, extraPages: { myWords: { on: false } } }));
    ok(name + ": My Words off → no sight word and no My Words page", !/Sight word of the day/.test(swOff.student) && !/My Words/.test(swOff.student) && swOff.wordCursor === undefined);
    const dol = NB.generate(kid, ctxFor(kid, name, grade, { extraPages: { myWords: { on: true } } }));
    ok(name + ": no deck but My Words switched on → the starter word list", (dol.student.match(/Sight word of the day/g) || []).length === 5 && /starter word list/.test(dol.parent));
    ok(name + ": the needs card hears that this notebook brings Sight Words and Spelling back", J(NB.reviewDecks(kid, {}).decks.map((d) => d.deck)) === J(["Sight Words", "Spelling"]));
  }
  // units and Spelling
  const u = NB.generate(kid, ctxFor(kid, name, grade, { units: [UNIT] })).student;
  ok(name + ": a unit's pages print, and Tuesday's page names it", pages(u) > pages(S) && (u.split("Tuesday — Daily page")[1] || "").split("Wednesday — Daily page")[0].indexOf("Rivers") >= 0);
  // ladders
  const lo = NB.generate(kid, ctxFor(kid, name, grade, { ladders: { reading: lad("reading", { lv: lvR }), number: lad("number", { lv: lvN }) } }));
  ok(name + ": Read and answer prints at " + lvR + " on its days, right behind that day's daily page", /Read and Answer/.test(lo.student) && lo.readingCursor && lo.readingCursor.lv === lvR &&
    (lo.student.split("Tuesday — Daily page")[1] || "").split("Wednesday — Daily page")[0].indexOf("Read and Answer") >= 0);
  ok(name + ": Number thinking prints at " + lvN + ", one question per school day", /Number Thinking/.test(lo.student) && lo.numberLadderCursor && lo.numberLadderCursor.lv === lvN && lo.numberLadderCursor.adv === 5);
  ok(name + ": ladder answers only in the parent guide", /Read and Answer — answers/.test(lo.parent) && /Number Thinking — answers/.test(lo.parent) && !/— answers/.test(lo.student));
  const lo3 = NB.generate(kid, ctxFor(kid, name, grade, { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday, friday: DATES.friday }, tasks: tasksFor(kid, TITLES, { monday: 1, wednesday: 1, friday: 1 }) }, ladders: { number: lad("number", { lv: lvN }) } }));
  ok(name + ": a 3-day week = 3 daily pages and 3 number questions", (lo3.student.match(/Daily page<\/div>/g) || []).length === 3 && lo3.numberLadderCursor.adv === 3);
  // Daily Grams
  const dg = NB.generate(kid, ctxFor(kid, name, grade, { dailyGrams: DG }));
  ok(name + ": Daily Grams — each day's page right behind its daily page, the key in the parent guide, the place to save",
    (dg.student.split("Monday — Daily page")[1] || "").split("Tuesday — Daily page")[0].indexOf("Daily Grams Grade 7 — Day 46") >= 0 && /Answer key/.test(dg.parent) && !/Answer key/.test(dg.student) && dg.dailyGramsCursor && dg.dailyGramsCursor.day === 46);
  // tablet
  const tb = NB.generate(kid, ctxFor(kid, name, grade, { nbPageTags: true, ladders: { reading: lad("reading", { lv: lvR }) } })).student;
  const tags = (tb.match(/<div class="page" data-nb-day="[^"]*" data-nb-name="[^"]*"/g) || []);
  ok(name + ": tablet copy: every page says its day and name; each daily page its own day; the end of week the last day", tags.length === pages(tb) &&
    /data-nb-day="wednesday" data-nb-name="Daily page"/.test(tb) && /data-nb-day="last" data-nb-name="End of week"/.test(tb) && /data-nb-day="monday" data-nb-name="My week"/.test(tb), [tags.length, pages(tb)]);
  ok(name + ": paper copy carries no tablet tags", S.indexOf("data-nb-day") < 0);
  ok(name + ": the same week built twice is the same", both(NB.generate(kid, ctxFor(kid, name, grade))) === both(o));
}
const noDays = NB.generate("sam", ctxFor("sam", "Sam", "7th Grade", { weekData: { dates: {}, tasks: [] } }));
ok("a week with no school days: the week page says so, no daily pages, nothing breaks", /No school days on the calendar this week/.test(noDays.student) && !/Daily page<\/div>/.test(noDays.student));
const esc = NB.generate("sam", ctxFor("sam", "<b>Sam & Co</b>", "7th Grade", { weekData: { dates: { monday: DATES.monday }, tasks: [{ who: "sam", day: "monday", title: "📖 <i>Read</i> & write" }] } }));
ok("names and card titles are escaped", esc.student.indexOf("<b>Sam") < 0 && esc.student.indexOf("&lt;b&gt;Sam &amp; Co") >= 0 && esc.student.indexOf("<i>Read</i>") < 0);

// ── (e) page fit ───────────────────────────────────────────────────────────────────────────────────────────
console.log("(e) page fit (8.5×11in, nothing clipped) — headless Chrome");
(function fit() {
  const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Chrome at " + CHROME + "; set CHROME_BIN)"); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nblib-"));
  const MEASURE = function () {
    return [].map.call(document.querySelectorAll(".page"), function (pg) {
      var r = pg.getBoundingClientRect(), o = { lab: pg.getAttribute("data-lab") || "", h: Math.round(r.height), clip: pg.scrollHeight - pg.clientHeight, wide: pg.scrollWidth - pg.clientWidth };
      [].forEach.call(pg.querySelectorAll(".body, .body *"), function (e) { var q = e.getBoundingClientRect(); if (q.height && q.bottom > r.bottom + 0.5) o.clip = Math.max(o.clip, Math.round(q.bottom - r.bottom)); });
      return o;
    });
  };
  const run = (html, tag) => {
    const f = path.join(dir, tag + ".html");
    fs.writeFileSync(f, html.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, "").replace("</body>", "<script>window.addEventListener('load',function(){document.body.setAttribute('data-r',JSON.stringify((" + MEASURE.toString() + ")()));});</script></body>"));
    for (let n = 0; n < 3; n++) {
      const r = cp.spawnSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + path.join(dir, "p" + tag + n), "--virtual-time-budget=3000", "--dump-dom", "file://" + f], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28, timeout: 120000 });
      const m = /data-r="([^"]*)"/.exec(String(r.stdout || ""));
      if (m) return JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"));
    }
    return null;
  };
  const lab = (h, s) => h.replace(/<div class="page"/g, '<div class="page" data-lab="' + s + '"');
  for (const [kid, name, grade, lvR, lvN] of [["ben", "Ben", "2nd Grade", "g2", "g2"], ["sam", "Samantha-Jane", "7th Grade", "g78", "g7"]]) {
    for (const [wk, titles] of [["light", TITLES], ["heavy", HEAVY]]) {
      const o = NB.generate(kid, ctxFor(kid, name, grade, { weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid, titles) }, dailyGrams: DG, personal: { name: "A Long Full Name Here", address: "1234 Long Street Name, Some Town, ST 12345" },
        units: [UNIT], extraPages: { myWords: { on: true } }, ladders: { reading: lad("reading", { lv: lvR, wf: "both" }), number: lad("number", { lv: lvN }) } }));
      for (const [part, html] of [["student", o.student], ["parent", o.parent]]) {
        const res = run(lab(html, name + " " + wk + " " + part), kid + wk + part);
        if (!res) { console.log("  page measurement — SKIPPED (Chrome would not run headless here)"); return; }
        const bad = res.filter((p) => p.h !== 1056 || p.clip > 0 || p.wide > 0);
        ok(name + " (" + grade + "), " + wk + " week, " + part + ": " + res.length + " pages, each 11in, nothing clipped", res.length === pages(html) && !bad.length, bad.slice(0, 3));
      }
    }
  }
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

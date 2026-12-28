// ☀️ NBDAYWORK — the day's practice ON the daily page of the 📚 library notebooks (Andrew 2026-12-15, after building one for a 7th
// grader in another family: "the daily page wasn't building … it feels like we're not quite there yet"; step 3 of the fix order he
// said yes to: "Rebuild the daily page so the day's word, language question, a puzzle and a math question sit on it like your
// kids' pages"). Run: node test_nb_day.js   (page fit: set CHROME_BIN, else Google Chrome on a Mac, else that part is skipped)
//  (a) the marks: one NBDAYWORK block, right before generate(); nothing else in notebooks.js changed; index.html untouched; no DOM,
//      no Firebase, no kid or family name; the fixture cuts it exactly
//  (b) no ladder on (or none ready): every notebook byte for byte what the tree without NBDAYWORK prints — the library ones too
//  (c) every notebook that is not a library notebook: byte for byte, with all five ladders on
//  (d) a library child with the ladders on: each day's page carries that day's puzzle, number question, language question and
//      word; the Daily skills, Number thinking and Thinking puzzles pages are gone from the child's copy; the same items, in the
//      same order, as before; the answers on the same parent pages; the same places to save (five puzzles a week, not six)
//  (e) one ladder at a time; the 1st–2nd band (no Daily skills there); a short week; a reprint keeps its count
//  (f) the tablet tags, the looks and Print-weeks' cursors still work
//  (g) page fit in headless Chrome: every band, light and heavy task lists, several weeks of items
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 🌱 LIBUNITRULE (2026-12-23, test_lib_unit_rule.js): the 1st–2nd pages that wait for a unit are taken out of notebooks.js first
const SRC = require("./test_fixtures/nb_short_out.js").nb(require("./test_fixtures/lib_unit_rule_out.js").nb(require("./test_fixtures/testprep_out.js").nb(rd("notebooks.js")))), FX = require("./test_fixtures/nb_day_out.js"), BASE = FX.nb(SRC);   // ⏱ NBSHORT (2026-12-18, test_nb_short.js): Short practice wraps the same builders — taken out first   // 📝 TESTPREP (2026-12-27, test_testprep.js): Test prep taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const END = "  // NBDAYWORK_END\n", B0 = SRC.indexOf("  // NBDAYWORK_START"), B1 = SRC.indexOf(END);
ok("one NBDAYWORK block, right before generate()", B0 > 0 && B1 > B0 && SRC.split("NBDAYWORK_START").length === 2 && SRC.indexOf(END + "  function generate(kid, ctx) {\n") === B1);
const BLK = SRC.slice(B0, B1 + END.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === SRC.slice(0, B0) + SRC.slice(B1 + END.length) && FX.nb(BASE) === BASE && !/NBDAYWORK|dyBody|DY_CUR/.test(BASE));
ok("the block dates his words", /2026-12-15/.test(BLK) && /the daily page wasn't building/.test(BLK) && /step 3/.test(BLK));
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\./i.test(BC));
ok("no kid or family name, no theme word in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC) && !/snake|transformer|autobot|unicorn|dinosaur/i.test(BC));
ok("it wraps the library's builder, its daily page, its guide page and the puzzles' append — and puts the week's state back", /var dyGen0 = generateLibrary;\n  generateLibrary = function/.test(BLK) && /var dyPage0 = lbDailyPage;\n  lbDailyPage = function/.test(BLK) &&
  /var dyGuide0 = lbGuidePage;/.test(BLK) && /var dyRs0 = rsAppend;\n  rsAppend = function/.test(BLK) && /finally \{ DY_CUR = null; \}/.test(BLK));
ok("index.html does not know about it", !/NBDAYWORK|dyReasonDone/.test(rd("index.html")));
ok("no 🔀 in index.html", rd("index.html").indexOf("\u{1F500}") < 0);

// ── the two trees ───────────────────────────────────────────────────────────────────────────
const TYPES = { zara: "g4", ben: "lib12", cat: "lib34", dan: "lib56", sam: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE), L = NB.ladders;
const FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
const ALL = Object.keys(FILES), TR = {};
ALL.forEach((k) => { TR[k] = L.track(k, JSON.parse(rd("ladders/" + FILES[k] + ".json")), k === "number" ? { shared: true } : undefined); });
const WEEK = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const SHORT = { monday: "December 21, 2026", tuesday: "December 22, 2026", wednesday: "December 23, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "📓 Closing Notebook", "✍️ Writing — A long paragraph about something that happened at the park this weekend", "🌍 Geography — Map work",
  "🎹 Piano practice", "🧠 Logic puzzles", "🇪🇸 Spanish — Lesson 30", "🏃 PE — Run a mile", "🎨 Art — Still life", "📚 Free reading", "🧪 Lab write-up", "🗣️ Speech practice", "📐 Geometry — Proofs", "💻 Typing"];
const tasksFor = (kid, n, dates) => [].concat.apply([], Object.keys(dates).map((d) => TITLES.slice(0, n).map((t, i) => ({ who: kid, day: d, title: t, time: (8 + (i % 8)) + ":" + String(10 + i) + " AM", mom: i === 2 ? "required" : "" }))));
// a ladder's state as the app hands it over: on, the grade's level, the week's items from offset `from`
const lad = (kind, gk, o) => { o = o || {}; const lv = L.defaultLevel(kind, gk) || null;
  const st = { on: o.on !== false, lv: lv, lvFrom: "grade", opt: false, cur: (lv && o.from != null) ? { week: o.week || 15, lv: lv, from: o.from, adv: o.adv || 0, opt: false } : null, days: null, wf: null };
  return Object.assign(st, { ready: o.ready !== false, next: lv ? L.next(TR[kind], st, 16, L.perWeek[kind]) : null }); };
const GK = { zed: "5", zara: "4", ben: "2", cat: "4", dan: "6", sam: "7", lucy: "1", ellis: "4", lincoln: "6", julian: "PreK" };
const ctxFor = (kid, kinds, o) => { o = o || {}; const lads = {}; (kinds || []).forEach((k) => { lads[k] = lad(k, GK[kid] || "3", o.lad); });
  return Object.assign({ nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1), kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: (GK[kid] || "3") + "th Grade", weekNum: "week16", weekDates: "Dec 14–18, 2026",
    weekData: { dates: Object.assign({}, o.dates || WEEK), tasks: tasksFor(kid, o.tasks == null ? 6 : o.tasks, o.dates || WEEK) }, extraPages: {}, ladders: (kinds && kinds.length) ? lads : null }, o.extra || {}); };
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.dailyGramsCursor, o.wordCursor, o.skillCursors, o.reasoningLadderCursor, o.warnings, Object.keys(o).sort()]) : "null");
const labels = (h) => (String(h).match(/<div class="page-label">[^<]*/g) || []).map((s) => s.replace('<div class="page-label">', ""));
const pageOf = (h, lab) => { const a = h.indexOf('<div class="page-label">' + lab + "</div>"); if (a < 0) return ""; const b = h.indexOf('<div class="page-label">', a + 10); return h.slice(a, b < 0 ? h.length : b); };
const LIBS = ["ben", "cat", "dan", "sam"], DAYS = Object.keys(WEEK), CAP = (d) => d.charAt(0).toUpperCase() + d.slice(1);

// ── (b) nothing on → as before ──────────────────────────────────────────────────────────────
console.log("(b) no ladder on: byte for byte as before");
{
  const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "zara"]).concat(LIBS);
  ok("every notebook, no ladders", KIDS.every((k) => both(NB.generate(k, ctxFor(k, []))) === both(OLD.generate(k, ctxFor(k, [])))), KIDS.filter((k) => both(NB.generate(k, ctxFor(k, []))) !== both(OLD.generate(k, ctxFor(k, [])))));
  ok("the library notebooks with only the reading ladder on (it keeps its own pages)", LIBS.every((k) => both(NB.generate(k, ctxFor(k, ["reading"]))) === both(OLD.generate(k, ctxFor(k, ["reading"])))));
  ok("ladders saved but switched off, or not loaded yet", LIBS.every((k) => both(NB.generate(k, ctxFor(k, ALL, { lad: { on: false } }))) === both(OLD.generate(k, ctxFor(k, ALL, { lad: { on: false } })))) &&
    LIBS.every((k) => { const c = ctxFor(k, ALL); ALL.forEach((x) => { c.ladders[x].next = null; c.ladders[x].ready = false; }); return both(NB.generate(k, c)) === both(OLD.generate(k, c)); }));
  ok("a week with no school days", LIBS.every((k) => both(NB.generate(k, ctxFor(k, ALL, { dates: {} }))) === both(OLD.generate(k, ctxFor(k, ALL, { dates: {} })))));
}

// ── (c) not a library notebook → as before, ladders on ──────────────────────────────────────
console.log("(c) every other notebook: byte for byte with all five ladders on");
{
  const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "zara"]);
  const diff = KIDS.filter((k) => both(NB.generate(k, ctxFor(k, ALL))) !== both(OLD.generate(k, ctxFor(k, ALL))));
  ok("a child's own notebook, the starter and 🤖 4th grade", diff.length === 0, diff);
  const pk = (N) => both(N.generate("zed", Object.assign(ctxFor("zed", ALL), { notebookTheme: Object.keys(NB.themes)[0], grade: "Pre-K" })));
  ok("a Pre-K look", pk(NB) === pk(OLD));
}

// ── (d) a library child with the ladders on ─────────────────────────────────────────────────
console.log("(d) a library child, all five ladders on");
["cat", "dan", "sam"].forEach((kid) => {
  const now = NB.generate(kid, ctxFor(kid, ALL)), was = OLD.generate(kid, ctxFor(kid, ALL)), ln = labels(now.student), lw = labels(was.student);
  ok(kid + ": a daily page for each school day; no Daily skills, Number thinking or Thinking puzzles page in the child's copy", ln.filter((l) => / — Daily page$/.test(l)).length === 5 && !ln.some((l) => /Daily skills|Number Thinking|Thinking puzzles/.test(l)), ln);
  ok(kid + ": before, those were 5 + 1 + 1 separate pages; every other page is still there, in the same order", lw.filter((l) => /Daily skills|Number Thinking|Thinking puzzles/.test(l)).length === 7 && J(lw.filter((l) => !/Daily skills|Number Thinking|Thinking puzzles/.test(l))) === J(ln));
  const c = ctxFor(kid, ALL), rs = c.ladders.reasoning.next.items, nm = c.ladders.number.next.items, wd = c.ladders.words.next.items, lg = c.ladders.language.next.items;
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const miss = [];
  DAYS.forEach((d, i) => { const pg = pageOf(now.student, CAP(d) + " — Daily page");
    if (pg.indexOf("Today’s practice — two questions") < 0) miss.push(d + " practice");
    if ((pg.match(/class="rs-card"/g) || []).length !== 1 || pg.indexOf(esc(rs[i].item.ask)) < 0) miss.push(d + " puzzle");
    if ((pg.match(/class="lnt-q"/g) || []).length !== 1) miss.push(d + " number");
    if (pg.indexOf("📖 Word of the day · ") < 0 || pg.indexOf(">" + esc(wd[i].item.text) + "</div>") < 0 || pg.indexOf("Now write your own sentence") < 0) miss.push(d + " word");
    if (pg.indexOf(esc(lg[i].item.text)) < 0 || pg.indexOf("Write it the right way:") < 0) miss.push(d + " language");
    if (pg.indexOf("Today’s work — tick each one") < 0 || pg.indexOf("Closing the day") < 0 || pg.indexOf("My goal for today") < 0) miss.push(d + " frame");
    // the same number question that day i's slot of the weekly page showed
    const wk = pageOf(was.student, "Number Thinking — Week 16"), qs = wk.split('<div class="lnt-q">').slice(1).map((s) => s.slice(s.indexOf("</span>") + 7));
    const mine = pg.split('<div class="lnt-q">')[1] || "";
    if (!qs[i] || mine.slice(mine.indexOf("</span>") + 7).split("</div></div>")[0] !== qs[i].split("</div></div>")[0]) miss.push(d + " number item");
  });
  ok(kid + ": each day's page carries that day's puzzle, number question, language question and word, with the tasks and the closing box", miss.length === 0, miss);
  ok(kid + ": no answer on the child's pages (no key page, no rule line)", !/Teaching Companion|answers/.test(labels(now.student).join("|")) && now.student.indexOf("rs-key") < 0 || !/class="rs-key/.test(now.student));
  const pl = labels(now.parent), pw = labels(was.parent);
  ok(kid + ": the parent copy has the same answer pages as before", J(pl.slice().sort()) === J(pw.slice().sort()) && pl.some((l) => /Number Thinking · answers/.test(l)) && pl.some((l) => /^Daily skills — answers/.test(l)) && pl.some((l) => /Thinking puzzles · answers/.test(l)), [pl, pw]);
  ok(kid + ": the Number thinking and Daily skills answer pages are the very same pages", pageOf(now.parent, pl.find((l) => /Number Thinking · answers/.test(l))).trim() === pageOf(was.parent, pw.find((l) => /Number Thinking · answers/.test(l))).trim() &&
    pageOf(now.parent, pl.find((l) => /^Daily skills — answers/.test(l))).split("</body>")[0].trim() === pageOf(was.parent, pw.find((l) => /^Daily skills — answers/.test(l))).split("</body>")[0].trim());
  ok(kid + ": the parent guide says where the practice went", /On each daily page: a 🧠 Thinking puzzle \([^)]+\), a 🔢 Number thinking question \([^)]+\), a ✏️ Language question, the 📖 Word of the day — one a school day, answers at the back/.test(now.parent.replace(/<img[^>]*alt="([^"]*)"[^>]*>/g, "$1")));
  ok(kid + ": the same places to save for Number thinking and the Daily skills", J(now.numberLadderCursor) === J(was.numberLadderCursor) && J(now.skillCursors) === J(was.skillCursors) && J(now.readingCursor) === J(was.readingCursor));
  ok(kid + ": the puzzles' place moves on five (one a school day), not six", was.reasoningLadderCursor.adv === 6 && J(now.reasoningLadderCursor) === J(Object.assign({}, was.reasoningLadderCursor, { adv: 5 })));
  ok(kid + ": nothing of the block's own leaks out", !("dyReasonDone" in now) && J(Object.keys(now).sort()) === J(Object.keys(was).sort()));
  ok(kid + ": built twice, the same (no state kept between builds)", both(NB.generate(kid, ctxFor(kid, ALL))) === both(now) && both(NB.generate(kid, ctxFor(kid, []))) === both(OLD.generate(kid, ctxFor(kid, []))));
});

// ── (e) one at a time; 1st–2nd; a short week; a reprint ─────────────────────────────────────
console.log("(e) one ladder at a time, the youngest band, a short week, a reprint");
{
  const one = (kinds) => pageOf(NB.generate("sam", ctxFor("sam", kinds)).student, "Monday — Daily page");
  ok("only the puzzles: one question, full width", /Today’s practice — one question/.test(one(["reasoning"])) && /class="rs-card"/.test(one(["reasoning"])) && !/class="lnt-q"/.test(one(["reasoning"])) && /grid-template-columns:1fr;/.test(one(["reasoning"])));
  ok("only Number thinking: one question", /Today’s practice — one question/.test(one(["number"])) && /class="lnt-q"/.test(one(["number"])) && !/class="rs-card"/.test(one(["number"])));
  ok("only the word: beside the tasks, no practice row", !/Today’s practice/.test(one(["words"])) && /📖 Word of the day/.test(one(["words"])) && !/Write it the right way/.test(one(["words"])));
  ok("only the language question", !/Today’s practice/.test(one(["language"])) && /Write it the right way/.test(one(["language"])) && !/📖 Word of the day/.test(one(["language"])));
  ok("the box for something learned is kept in the room that is left", /Something I learned or figured out today/.test(one(ALL)));
  const long = pageOf(NB.generate("sam", ctxFor("sam", ALL, { tasks: 14 })).student, "Monday — Daily page");
  ok("a long task list (9 or more) makes the page tight: tasks full width in three columns, the word under them, a one-line closing box", /column-count:3/.test(long) && long.indexOf("Today’s work") < long.indexOf("📖 Word of the day") && !/Something I learned/.test(long) && !/Closing the day/.test(long) && /What went well/.test(long) && /Still to finish/.test(long));
  const y = NB.generate("ben", ctxFor("ben", ALL)), yw = OLD.generate("ben", ctxFor("ben", ALL)), yp = pageOf(y.student, "Monday — Daily page");
  ok("1st–2nd: the puzzle and the number question, with a grown-up; the faces, the jobs, the drawing box and the stars stay", /Today’s practice — two questions · circle the letter · with a grown-up/.test(yp) && /Good morning! Today I feel/.test(yp) && /My jobs today/.test(yp) && /Draw it here/.test(yp) && /Color the stars/.test(yp) && !/Word of the day/.test(yp));
  ok("1st–2nd: no Number thinking or Thinking puzzles page; the places as before (puzzles five)", !labels(y.student).some((l) => /Number Thinking|Thinking puzzles/.test(l)) && J(y.numberLadderCursor) === J(yw.numberLadderCursor) && y.reasoningLadderCursor.adv === 5 && y.skillCursors === undefined);
  const s3 = NB.generate("sam", ctxFor("sam", ALL, { dates: SHORT })), w3 = OLD.generate("sam", ctxFor("sam", ALL, { dates: SHORT }));
  ok("a three-day week: three daily pages with three of each; each place moves on three", labels(s3.student).filter((l) => / — Daily page$/.test(l)).length === 3 && (s3.student.match(/class="rs-card"/g) || []).length === 3 && (s3.student.match(/class="lnt-q"/g) || []).length === 3 &&
    s3.reasoningLadderCursor.adv === 3 && s3.numberLadderCursor.adv === 3 && J(s3.numberLadderCursor) === J(w3.numberLadderCursor) && J(s3.skillCursors) === J(w3.skillCursors));
  const re = NB.generate("sam", ctxFor("sam", ["reasoning"], { lad: { from: 10, adv: 4, week: 16 } }));
  ok("a reprint of a week that held four puzzles holds four again", (re.student.match(/class="rs-card"/g) || []).length === 4 && re.reasoningLadderCursor.adv === 4 && re.reasoningLadderCursor.from === 10);
  const pic = [0, 5, 10, 15, 20, 25, 30].map((from) => NB.generate("ben", ctxFor("ben", ["reasoning", "number"], { lad: { from: from } })).student).join("");
  ok("a number question with a picture takes the full width (the two stack)", /grid-template-columns:1fr;gap:7px/.test(pic) && /grid-template-columns:1fr 1fr;gap:10px/.test(pic));
}

// ── (f) tablet tags, looks, cursors for Print weeks ─────────────────────────────────────────
console.log("(f) the tablet tags and the looks");
{
  const t = NB.generate("sam", Object.assign(ctxFor("sam", ALL), { nbPageTags: true })), tw = OLD.generate("sam", Object.assign(ctxFor("sam", ALL), { nbPageTags: true }));
  const tags = (h) => (h.match(/data-nb-day="[^"]*"[^>]*data-nb-name="[^"]*"|data-nb-name="[^"]*"[^>]*data-nb-day="[^"]*"/g) || []);
  ok("the daily pages keep their day and name for the tablet; no page without a tag", tags(t.student).length > 0 && tags(t.student).filter((x) => /Daily page/.test(x)).length === tags(tw.student).filter((x) => /Daily page/.test(x)).length && (t.student.match(/<div class="page"/g) || []).length === (t.student.match(/<div class="page"[^>]*data-nb-/g) || []).length || tags(t.student).length === 0);
  const looks = NB.notebookOptions("sam", {}).looks.map((l) => l.key).filter((k) => k && k !== "lb-plain");
  if (looks.length) {
    const lk = NB.generate("sam", Object.assign(ctxFor("sam", ALL), { notebookTheme: looks[0] })), pl = NB.generate("sam", ctxFor("sam", ALL));
    ok("a look still paints the pages (and the practice with them): same pages, other colours", J(labels(lk.student)) === J(labels(pl.student)) && lk.student !== pl.student && lk.student.indexOf("#0f766e") < 0, looks[0]);
  } else console.log("  (no looks in this tree — skipped)");
}

// ── (g) page fit ────────────────────────────────────────────────────────────────────────────
console.log("(g) page fit (8.5×11in, nothing clipped) — headless Chrome");
(function fit() {
  const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Chrome at " + CHROME + "; set CHROME_BIN)"); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nbday-"));
  const MEASURE = function () {
    return [].map.call(document.querySelectorAll(".page"), function (pg) {
      var l = pg.previousElementSibling, lab = (l && /page-label/.test(l.className)) ? l.textContent : "", body = pg.querySelector(".body");
      if (!body || !/Daily page/.test(lab)) return null;
      var r = body.getBoundingClientRect(), o = { lab: lab, clip: body.scrollHeight - body.clientHeight, wide: 0 };
      [].forEach.call(body.querySelectorAll("*"), function (e) { var q = e.getBoundingClientRect(); if (q.height && q.bottom > r.bottom + 0.5) o.clip = Math.max(o.clip, Math.round(q.bottom - r.bottom)); if (q.width && q.right > r.right + 0.5) o.wide = Math.max(o.wide, Math.round(q.right - r.right)); });
      [].forEach.call(body.querySelectorAll(".rs-card, .lnt-q"), function (e) { if (e.scrollHeight - e.clientHeight > 1) o.clip = Math.max(o.clip, e.scrollHeight - e.clientHeight); if (e.scrollWidth - e.clientWidth > 1) o.wide = Math.max(o.wide, e.scrollWidth - e.clientWidth); });
      return o;
    }).filter(Boolean);
  };
  const run = (html, tag) => {
    const f = path.join(dir, tag + ".html");
    fs.writeFileSync(f, html.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, "").replace("</body>", "<script>window.addEventListener('load',function(){document.body.setAttribute('data-r',JSON.stringify((" + MEASURE.toString() + ")()));});</script></body>"));
    for (let n = 0; n < 3; n++) {
      const r = cp.spawnSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--user-data-dir=" + path.join(dir, "p" + tag + n), "--virtual-time-budget=3000", "--dump-dom", "file://" + f], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 28, timeout: 120000 });
      const m = /data-r="([^"]*)"/.exec(String(r.stdout || ""));
      if (m) { try { return JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&")); } catch (e) {} }
    }
    return null;
  };
  // every daily page of one document per band: several weeks of items × light / middling / heavy task lists
  const GR = { ben: ["1", "2"], cat: ["3", "4"], dan: ["5", "6"], sam: ["7", "8"] };
  let none = 0;
  LIBS.forEach((kid) => {
    const parts = [];
    GR[kid].forEach((gk) => { GK[kid] = gk; [0, 5, 10, 15, 20, 25, 30, 40, 50, 60].forEach((from, j) => {
      const out = NB.generate(kid, ctxFor(kid, ALL, { tasks: [6, 8, 9, 12, 16][j % 5], lad: { from: from } }));
      parts.push(j === 0 && gk === GR[kid][0] ? out.student.replace("</body>", "").replace("</html>", "") : out.student.slice(out.student.indexOf("<body"), out.student.lastIndexOf("</body>")).replace(/^<body[^>]*>/, ""));
    }); });
    const r = run(parts.join("\n") + "\n</body></html>", kid);
    if (!r) { none++; ok(kid + ": measured", false, "no result from Chrome"); return; }
    const bad = r.filter((x) => x.clip > 0 || x.wide > 0);
    ok(kid + " (" + GR[kid].join(", ") + "): " + r.length + " daily pages, nothing past the page or its box", r.length === 100 && bad.length === 0, bad.slice(0, 6));
  });
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

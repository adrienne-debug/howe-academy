// 🗓️ 🏁 NBLIBWK — the 📚 library notebook's week page and end-of-week page filled out (Andrew 2026-12-15, step 4 of the fix order
// after walking the builder as a new kid: "Fill out the week and end-of-week pages"): last week's stats, the pace check, and an
// end-of-week skill check, as the grade notebooks have. Run: node test_nb_libweek.js   (page fit: set CHROME_BIN, else it uses
// Google Chrome on a Mac, else skips)
//  (a) the marks: one NBLIBWK block inside the page library, two marked call lines; no kid / family / theme word, no DOM, no
//      Firebase in it; the daily page's code is not in it; no 🔀 in index.html
//  (b) this tree vs the tree with NBLIBWK taken back out (test_fixtures/nb_libweek_out.js): every built-in notebook, the starter
//      and the 🤖 4th grade byte for byte; on a library notebook ONLY the week page and the end-of-week page differ
//  (c) the week page: last week's numbers from ctx.prevSummary (none in week 1; a plain line when nothing is ticked yet; nothing
//      made up), the pace check from ctx.pace (six at most, clamped, none → no card), text escaped
//  (d) the end-of-week page: a row for each of the child's own subjects (not another child's, not the notebook cards), most met
//      first, capped; no cards → rows to write in; the younger band's own wording
//  (e) a picked look recolours the new parts with the page (none of the plain look's colours left)
//  (f) page fit (8.5×11in, nothing clipped) in headless Chrome: each band, a light week and a heavy one with everything on
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const OUT = require("./test_fixtures/nb_libweek_out.js");
const SRC = rd("notebooks.js"), IX = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const THEME = /snake|serpent|reptile|transformer|autobot|unicorn|\bdino|dinosaur|🐍|🦄|🤖|🦕|🚜/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const S0 = "  // NBLIBWK_START", E0 = "  // NBLIBWK_END\n", B0 = SRC.indexOf(S0), B1 = SRC.indexOf(E0);
ok("one NBLIBWK block", B0 > 0 && B1 > B0 && SRC.indexOf(S0, B0 + 20) < 0);
ok("it sits inside the page library, between the daily page and the parent guide", B0 > SRC.indexOf("  // NBLIB_START") && B1 < SRC.indexOf("  // NBLIB_END\n") && B0 > SRC.indexOf("  function lbDailyPage(o) {") && B1 < SRC.indexOf("  function lbGuidePage(o) {"));
const BLK = SRC.slice(B0, B1 + E0.length), REST = SRC.slice(0, B0) + SRC.slice(B1 + E0.length);
const marked = REST.split("\n").filter((l) => /NBLIBWK/.test(l));
ok("two marked lines outside it: the week page's call and the end page's call", marked.length === 2 && /lbWeekPage\(\{ band: wb,.*prev: ctx\.prevSummary, pace: ctx\.pace \}\)/.test(marked[0]) && /lbEndPage\(\{ band: wb,.*days: days, byDay: byDay \}\)/.test(marked[1]), marked.length);
ok("the block dates Andrew's word and says why", /Andrew 2026-12-15/.test(BLK) && /no last-week stats\/pace; end page has no skill check/.test(BLK));
ok("the block holds the two pages and nothing of the daily page", /function lbWeekPage\(o\)/.test(BLK) && /function lbEndPage\(o\)/.test(BLK) && !/function lbDailyPage|function skDayPage|function lbMorning|function lbClose/.test(BLK));
ok("no kid or family name in the block's code", !NAMES.test(code(BLK)), (code(BLK).match(NAMES) || [])[0]);
ok("no theme word in the block's code", !THEME.test(code(BLK)));
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\./i.test(code(BLK)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
ok("index.html already hands every notebook last week's stats and the pace rows", /prevSummary:prevSummary,/.test(IX) && /pace:pace,/.test(IX) && /function haPrevWeekSummary\(kid,forWkNum\)/.test(IX) && /function haPaceRows\(kid,forWkNum\)/.test(IX));

// ── the tree before: NBLIBWK taken back out ───────────────────────────────────────────────────────────────────
const BASE = OUT.nb(SRC);
ok("the tree before holds nothing of NBLIBWK", !/NBLIBWK|lbWkStats|lbWkPace|lbWkSkills|lbSkillCheck|LB_WK_META/.test(BASE));
ok("taking it out of a tree without it changes nothing", OUT.nb(BASE) === BASE);
const TYPES = { zara: "g4", ben: "lib12", max: "lib34", fay: "lib56", sam: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);

// ── fixtures ──────────────────────────────────────────────────────────────────────────────────────────────
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "📓 Closing Notebook"];
const HEAVY = TITLES.concat(["✍️ Writing — A long paragraph about something that happened at the park this weekend", "🌍 Geography — Map work", "🎹 Piano practice", "🧠 Logic puzzles",
  "🇪🇸 Spanish — Lesson 30", "🏃 PE — Run a mile", "🎨 Art — Still life", "📚 Free reading", "🧪 Lab write-up", "🗣️ Speech practice", "📐 Geometry — Proofs", "💻 Typing"]);
const tasksFor = (kid, titles) => [].concat.apply([], Object.keys(DATES).map((d) => titles.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + (i % 8)) + ":" + String(10 + i).slice(-2) + " AM" }))));
const OTHER = { who: "lincoln", day: "monday", title: "🐍 Someone else's card — Snake facts", time: "9:00 AM" };
const PREV = { days_done: 4, tasks_done: 27, tasks_total: 30, pct: 90, carried_over: 3, subjects_done: ["Math", "Reading", "Science", "Spelling", "Geography", "Piano practice"], subjects_behind: ["Writing", "Spanish"] };
const PACE = [{ subject: "Math", pct: 42, status: "on" }, { subject: "Reading", pct: 55, status: "ahead" }, { subject: "Science", pct: 30, status: "behind" }, { subject: "Spelling", pct: 40, status: "on" },
  { subject: "Writing & Grammar", pct: 38, status: "on" }, { subject: "History", pct: 47, status: "ahead" }];
const ctxFor = (kid, name, extra) => Object.assign({ nbKid: kid, kidName: name, weekNum: 16, weekDates: "December 14–18, 2026", weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid, TITLES).concat([OTHER]) } }, extra || {});
const gen = (N, kid, ctx) => { try { const o = N.generate(kid, ctx); return o || {}; } catch (e) { return { student: "THROW " + e.message, parent: "THROW " + e.message }; } };
// the pages of a document, by label: [{ lab, html }]
const pagesOf = (html) => String(html || "").split('<div class="page-label">').slice(1).map((p) => ({ lab: p.slice(0, p.indexOf("</div>")), html: p }));
const page = (html, re) => (pagesOf(html).filter((p) => re.test(p.lab))[0] || { html: "" }).html;
const WEEK = /^My week — /, END = /^End of week — /;
const text = (h) => h.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const LIB = [["ben", "Ben", "1-2"], ["max", "Max", "3-4"], ["fay", "Fay", "5-6"], ["sam", "Sam", "7-8"]];

// ── (b) nothing else changes ──────────────────────────────────────────────────────────────────────────────────
console.log("(b) this tree vs the tree with NBLIBWK taken back out");
for (const kid of Object.keys(NB.GENERATORS).concat(["zed", "zara"])) {
  for (const tab of [false, true]) {
    const c = () => Object.assign(ctxFor(kid, kid, { prevSummary: PREV, pace: PACE }), tab ? { tablet: true } : {});
    const a = gen(NB, kid, c()), b = gen(OLD, kid, c());
    ok(kid + (tab ? " (tablet)" : " (paper)") + ": byte for byte", a.student === b.student && a.parent === b.parent && !/^THROW/.test(String(a.student)), [String(a.student).length, String(b.student).length]);
  }
}
for (const [kid, name] of LIB) {
  const c = () => ctxFor(kid, name, { prevSummary: PREV, pace: PACE });
  const a = gen(NB, kid, c()), b = gen(OLD, kid, c());
  const pa = pagesOf(a.student), pb = pagesOf(b.student);
  const diff = pa.filter((p, i) => !pb[i] || p.html !== pb[i].html).map((p) => p.lab);
  ok(name + ": the same pages in the same order; only My week and End of week differ", pa.length === pb.length && pa.every((p, i) => p.lab === pb[i].lab) && diff.length === 2 && WEEK.test(diff[0]) && END.test(diff[1]), diff);
  ok(name + ": the parent guide is as before", a.parent === b.parent);
  ok(name + ": the same things to save", JSON.stringify(Object.keys(a).sort()) === JSON.stringify(Object.keys(b).sort()));
}

// ── (c) the week page ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the week page: last week's stats and the pace check");
for (const [kid, name, band] of LIB) {
  const young = band === "1-2";
  const wk = page(gen(NB, kid, ctxFor(kid, name, { prevSummary: PREV, pace: PACE })).student, WEEK), t = text(wk);
  ok(name + ": last week is named and its four numbers print", /Last week — Week 15/.test(t) && /> ?4<\/div>/.test(wk) && /27<span[^>]*> of 30<\/span>/.test(wk) && />90%<\/div>/.test(wk) && />3<\/div>/.test(wk), t.slice(0, 300));
  ok(name + ": the four labels in the band's words", young ? /Days all done/.test(t) && /Jobs done/.test(t) && /Finished/.test(t) && /Left over/.test(t) : /Days done/.test(t) && /Tasks done/.test(t) && /Completion/.test(t) && /Carried over/.test(t));
  ok(name + ": the finished subjects and the ones still going", PREV.subjects_done.every((s) => t.indexOf("✓ " + s) >= 0) && PREV.subjects_behind.every((s) => t.indexOf("… " + s) >= 0) && /all done/.test(t) && /still going/.test(t));
  ok(name + ": the pace check has a row for each subject, with its bar and word", PACE.every((p) => wk.indexOf(">" + p.subject.replace("&", "&amp;") + "</div>") >= 0 && wk.indexOf("width:" + p.pct + "%") >= 0) && /Ahead/.test(t) && /On track/.test(t) && (young ? /Keep going/.test(t) && !/Behind/.test(t) : /Behind/.test(t)));
  ok(name + ": the stats come before the board, the pace check after it, the goal last", wk.indexOf("Last week — Week 15") < wk.indexOf(young ? "My jobs this week" : "What’s on the board") && wk.indexOf("Monday") < wk.indexOf(young ? "my pace" : "Pace check") && wk.indexOf(young ? "my pace" : "Pace check") < wk.indexOf(young ? "This week I want to" : "My goals for this week"));
  ok(name + ": the board still lists the child's own cards, not another child's", /Reading/.test(t) && /Science/.test(t) && !/Snake facts/.test(t));
}
const wkOf = (extra) => page(gen(NB, "sam", ctxFor("sam", "Sam", extra)).student, WEEK);
ok("week 1 has no last week: no stats card at all", !/Last week/.test(wkOf({ weekNum: 1, prevSummary: PREV })));
const none = text(wkOf({}));
ok("nothing ticked off yet: one plain line, no numbers made up", /Last week — Week 15/.test(none) && /Last week’s numbers show here once the week’s cards are ticked off in the app\./.test(none) && !/Tasks done|Completion|Days done/.test(none));
ok("no pace rows: no pace card", !/Pace check/.test(none) && !/Pace check/.test(text(wkOf({ pace: [] }))) && !/Pace check/.test(text(wkOf({ pace: [{ subject: "  ", pct: 5 }] }))));
ok("a week with no stats and no pace is the week page as it was", wkOf({ weekNum: 1 }) === page(gen(OLD, "sam", ctxFor("sam", "Sam", { weekNum: 1 })).student, WEEK));
const seven = PACE.concat([{ subject: "Seventh subject", pct: 10, status: "on" }]);
ok("six pace rows at most", !/Seventh subject/.test(wkOf({ pace: seven })) && /History/.test(wkOf({ pace: seven })));
const odd = wkOf({ pace: [{ subject: "Over", pct: 250, status: "ahead" }, { subject: "Under", pct: -4, status: "what" }, { subject: "Bad", pct: "x" }] });
ok("a pace number is kept between 0 and 100, an unknown status reads On track", /width:100%/.test(odd) && !/width:250%|width:-4%|NaN/.test(odd) && (text(odd).match(/On track/g) || []).length === 2);
const esc = wkOf({ prevSummary: Object.assign({}, PREV, { subjects_done: ["<b>Art</b> & craft"], subjects_behind: ['"Quote"'] }), pace: [{ subject: "<i>Math</i>", pct: 20, status: "on" }] });
ok("subject names are escaped", esc.indexOf("&lt;b&gt;Art&lt;/b&gt; &amp; craft") >= 0 && esc.indexOf("&lt;i&gt;Math&lt;/i&gt;") >= 0 && esc.indexOf("<b>Art") < 0 && esc.indexOf("<i>Math") < 0);
const half = text(wkOf({ prevSummary: { tasks_total: 12, tasks_done: 12, pct: 100, days_done: 5, carried_over: 0, subjects_done: ["Math"] } }));
ok("a week with everything done: no 'still going' line", /✓ Math/.test(half) && !/still going/.test(half));
const many = text(wkOf({ prevSummary: Object.assign({}, PREV, { subjects_done: Array.from({ length: 14 }, (_, i) => "Subject " + (i + 1)) }) }));
ok("a long subject list is cut and counted", /Subject 10/.test(many) && !/Subject 11\b/.test(many) && /\+ 6 more/.test(many));
ok("a missing number prints a dash, never a guess", /–/.test(text(wkOf({ prevSummary: { tasks_total: 9 } }))) && !/undefined|null|NaN/.test(wkOf({ prevSummary: { tasks_total: 9 } })));

// ── (d) the end-of-week page ──────────────────────────────────────────────────────────────────────────────────
console.log("(d) the end-of-week page: the skill check");
for (const [kid, name, band] of LIB) {
  const young = band === "1-2";
  const end = page(gen(NB, kid, ctxFor(kid, name)).student, END), t = text(end);
  ok(name + ": a skill check with three choices, in the band's words", young ? /How did each one go\? Circle one in each row/.test(t) && /Got it/.test(t) && /Still learning/.test(t) && /Need help/.test(t) : /Skill self-check — circle one per row/.test(t) && /Got it/.test(t) && /Working on it/.test(t) && /Need help/.test(t));
  ok(name + ": a row for each of the week's own subjects", ["Reading", "Math", "Spelling", "Science"].every((s) => new RegExp("> ?\\S+ " + s + "</div>").test(end)));
  ok(name + ": the notebook cards and another child's card are not rows", !/Morning Notebook|Closing Notebook|Snake facts|Someone else/.test(t));
  ok(name + ": three circles a row (4 subjects → 12)", (end.match(/border-radius:50%;background:#fff;vertical-align:middle;/g) || []).length === 12);
  ok(name + ": the skill check comes first, the looking-back questions stay", end.indexOf(young ? "How did each one go" : "Skill self-check") < end.indexOf("The best part of my week") && (young ? /Draw your favorite part of the week/.test(t) && /Next week I want to/.test(t) : /Something I’m proud of/.test(t) && /One thing I want to get better at next week/.test(t)));
  const heavy = page(gen(NB, kid, ctxFor(kid, name, { weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid, HEAVY) } })).student, END);
  ok(name + ": a heavy week is capped at " + (young ? 6 : 8) + " rows", (heavy.match(/border-radius:50%;background:#fff;vertical-align:middle;/g) || []).length === (young ? 18 : 24));
  const empty = page(gen(NB, kid, ctxFor(kid, name, { weekData: { dates: Object.assign({}, DATES), tasks: [OTHER] } })).student, END);
  ok(name + ": no cards on the board → four rows to write the subjects in", /Write this week’s subjects, then circle one in each row\./.test(text(empty)) && (empty.match(/border-radius:50%;background:#fff;vertical-align:middle;/g) || []).length === 12);
}
const mostT = [{ who: "sam", day: "monday", title: "🎨 Art — Still life", time: "8:00 AM" }, { who: "sam", day: "monday", title: "🧮 Math — Lesson 1", time: "9:00 AM" }, { who: "sam", day: "tuesday", title: "🧮 Math — Lesson 2", time: "9:00 AM" },
  { who: "sam", day: "wednesday", title: "🧮 Math — Lesson 3", time: "9:00 AM" }, { who: "sam", day: "tuesday", title: "📖 Reading — Ch 2", time: "10:00 AM" }, { who: "sam", day: "friday", title: "📖 Reading — Ch 3", time: "10:00 AM" }, { who: "sam", day: "friday", title: "<u>Odd</u> card", time: "11:00 AM" }];
const mostE = page(gen(NB, "sam", ctxFor("sam", "Sam", { weekData: { dates: Object.assign({}, DATES), tasks: mostT } })).student, END);
ok("the subjects met most come first, then in the order they come", mostE.indexOf("Math</div>") > 0 && mostE.indexOf("Math</div>") < mostE.indexOf("Reading</div>") && mostE.indexOf("Reading</div>") < mostE.indexOf("Art</div>"));
ok("a subject is one row however many lessons it has", (mostE.match(/Math<\/div>/g) || []).length === 1);
ok("a card's title is escaped", mostE.indexOf("&lt;u&gt;Odd&lt;/u&gt; card") >= 0 && mostE.indexOf("<u>Odd") < 0);

// ── (e) a picked look ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(e) a picked look recolours the new parts");
for (const [kid, name, look] of [["ben", "Ben", "lb-ocean"], ["sam", "Sam", "lb-graphite"]]) {
  const plain = gen(NB, kid, ctxFor(kid, name, { prevSummary: PREV, pace: PACE })).student, o = gen(NB, kid, ctxFor(kid, name, { prevSummary: PREV, pace: PACE, notebookTheme: look })).student;
  const PLAIN = /#(1e293b|0f766e|0d9488|115e59|f0fdfa|99f6e4|cbd5e1|f8fafc)(?![0-9a-f])/i;
  for (const [re, what] of [[WEEK, "week"], [END, "end-of-week"]]) {
    const body = page(o, re).split('<div class="body')[1] || "";
    ok(name + " " + look + ": the " + what + " page is repainted — none of the plain look's colours left in its body", page(o, re) !== page(plain, re) && body.length > 500 && !PLAIN.test(body), (body.match(PLAIN) || [])[0]);
  }
}

// ── (f) page fit ──────────────────────────────────────────────────────────────────────────────────────────────
console.log("(f) page fit (8.5×11in, nothing clipped) — headless Chrome");
(function fit() {
  const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Chrome at " + CHROME + "; set CHROME_BIN)"); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nblibwk-"));
  const MEASURE = function () {
    return [].map.call(document.querySelectorAll(".page"), function (pg) {
      var r = pg.getBoundingClientRect(), o = { lab: pg.getAttribute("data-lab") || "", h: Math.round(r.height), clip: pg.scrollHeight - pg.clientHeight, wide: pg.scrollWidth - pg.clientWidth };
      [].forEach.call(pg.querySelectorAll(".body, .body *"), function (e) { var q = e.getBoundingClientRect(); if (q.height && q.bottom > r.bottom + 0.5) o.clip = Math.max(o.clip, Math.round(q.bottom - r.bottom)); if (e.scrollHeight - e.clientHeight > 1 && getComputedStyle(e).overflow !== "visible") o.clip = Math.max(o.clip, e.scrollHeight - e.clientHeight); });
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
  const LONG = { days_done: 5, tasks_done: 88, tasks_total: 100, pct: 88, carried_over: 12, subjects_done: Array.from({ length: 9 }, (_, i) => "A longer subject name " + (i + 1)), subjects_behind: ["Writing and composition", "Spanish"] };
  for (const [kid, name] of LIB) {
    for (const [wk, titles, extra] of [["light", TITLES, {}], ["heavy", HEAVY, { prevSummary: LONG, pace: PACE }]]) {
      const html = gen(NB, kid, ctxFor(kid, name, Object.assign({ weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid, titles) } }, extra))).student;
      const res = run(html.replace(/<div class="page-label">([^<]*)<\/div>\s*<div class="page"/g, (m, l) => m + ' data-lab="' + l.replace(/"/g, "") + '"'), kid + wk);
      if (!res) { console.log("  page measurement — SKIPPED (Chrome would not run headless here)"); return; }
      const mine = res.filter((p) => WEEK.test(p.lab) || END.test(p.lab)), bad = mine.filter((p) => p.h !== 1056 || p.clip > 0 || p.wide > 0);
      ok(name + ", " + wk + " week: the week page and the end-of-week page are each 11in, nothing clipped", mine.length === 2 && !bad.length, bad.length ? bad : mine.length);
    }
  }
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🎨 NBTHEME — real themed looks for the 📚 library notebooks (Andrew 2026-12-15, after walking the builder as a new kid: "the look
// changers to customize the look of the notebooks isnt where it needs to be either"; his "yes" to "real themed looks (mascot,
// banner, themed headings, footer; a grown-up set for 5th–8th)"). Run: node test_nb_theme.js
// (page fit: set CHROME_BIN, else Google Chrome on a Mac, else that part is skipped)
//  (a) the marks: one NBTHEME block, right after NBLIB_BB; nothing else in notebooks.js changed; index.html untouched; no DOM, no
//      Firebase, no kid or family name; the fixture cuts it exactly
//  (b) no look picked (or 📚 Plain, or a look the band does not have): every notebook byte for byte what the tree without NBTHEME
//      prints — the kids' own notebooks, the starter, 🤖 4th grade and the Pre-K looks too, paper and tablet
//  (c) a picked look: every library page gets the banner, the picture by its title, the marks on its headings, the footer
//      pictures; the younger bands get pictures, the 5th–8th bands an emblem and a ◆; the same pages and the same words as the
//      colour-only look; each colour family has its own pattern; twins share it
//  (d) page fit in headless Chrome: with a look, every page's writing area is exactly as tall as without NBTHEME, and nothing
//      runs past a page that did not before
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 🖼️ NBLOOKCARD (the picture picker, 2026-12-15) reads this block's banner; it is taken out first so this test sees NBTHEME alone
// 🎉 LOOKFUN (2026-12-23) changes two boxes of the 1st–2nd daily page and adds looks; it is taken out first too (its own test: test_look_fun.js)
const SRC = require("./test_fixtures/nb_lookshow_out.js").nb(require("./test_fixtures/look_fun_out.js").nb(// 🧒 YOUNGPAGE (2026-12-24, test_young_page.js): the 1st–2nd library pages sized for a 6 to 7 year old (bigger type, short directions, double lines) are taken out of notebooks.js first
require("./test_fixtures/look_count_out.js").nb(require("./test_fixtures/young_page_out.js").nb(require("./test_fixtures/nb_trail_out.js").nb(rd("notebooks.js")))))), FX = require("./test_fixtures/nb_theme_out.js"), BASE = FX.nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const END = "  // NBTHEME_END\n", B0 = SRC.indexOf("  // NBTHEME_START"), B1 = SRC.indexOf(END), BBE = "  // NBLIB_BB_END\n";
ok("one NBTHEME block, right after NBLIB_BB", B0 > 0 && B1 > B0 && SRC.split("NBTHEME_START").length === 2 && B0 === SRC.indexOf(BBE) + BBE.length);
const BLK = SRC.slice(B0, B1 + END.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === SRC.slice(0, B0) + SRC.slice(B1 + END.length) && FX.nb(BASE) === BASE && !/NBTHEME|NTH_|\bnth[A-Z]/.test(BASE));
ok("the block dates his words", /2026-12-15/.test(BLK) && /look changers to customize the look of the notebooks isnt where it needs to be/.test(BLK));
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\./i.test(BC));
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC));
ok("every hook-up waits on what it wraps, and the look being built is always put back", /if \(typeof NLK_FROM === "object" && typeof nlkFind === "function"\) \{/.test(BLK) && /if \(nthHead0\) slHead = function/.test(BLK) && /if \(nthFoot0\) slFoot = function/.test(BLK) &&
  /if \(nthLabel0\) lbLabel = function/.test(BLK) && /if \(nthEn0\) lbEnTheme = function/.test(BLK) && /finally \{ NTH_CUR = null; \}/.test(BLK));
ok("index.html does not know about it, and has no 🔀", !/NBTHEME|NTH_|nth-band/.test(rd("index.html")) && rd("index.html").indexOf("\u{1F500}") < 0);

// ── the two trees ───────────────────────────────────────────────────────────────────────────
const TYPES = { zara: "g4", ben: "lib12", cat: "lib34", dan: "lib56", sam: "lib78" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE), L = NB.ladders;
const FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
const ALL = Object.keys(FILES), TR = {};
ALL.forEach((k) => { TR[k] = L.track(k, JSON.parse(rd("ladders/" + FILES[k] + ".json")), k === "number" ? { shared: true } : undefined); });
const WEEK = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "🔬 Science — Plants", "📓 Closing Notebook", "✍️ Writing — A long paragraph about the park", "🌍 Geography — Map work",
  "🎹 Piano practice", "🧠 Logic puzzles", "🇪🇸 Spanish — Lesson 30", "🏃 PE — Run a mile"];
const tasksFor = (kid, n) => [].concat.apply([], Object.keys(WEEK).map((d) => TITLES.slice(0, n).map((t, i) => ({ who: kid, day: d, title: t, time: (8 + (i % 8)) + ":" + String(10 + i) + " AM", mom: i === 2 ? "required" : "" }))));
const GK = { zed: "5", zara: "4", ben: "2", cat: "4", dan: "6", sam: "7", lucy: "1", ellis: "4", lincoln: "6", julian: "PreK" };
const lad = (kind, gk) => { const lv = L.defaultLevel(kind, gk) || null, st = { on: true, lv: lv, lvFrom: "grade", opt: false, cur: null, days: null, wf: null };
  return Object.assign(st, { ready: true, next: lv ? L.next(TR[kind], st, 16, L.perWeek[kind]) : null }); };
const UNIT = { id: "u1", title: "Rivers", emoji: "🌊", learning: [{ name: "The Nile", emoji: "🏞️", bio: "The longest river in Africa." }], learned: [], next: [], days: { tuesday: true } };
const ctxFor = (kid, extra, tasks) => { const lads = {}; ALL.forEach((k) => { lads[k] = lad(k, GK[kid] || "3"); });
  return Object.assign({ nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1), kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: (GK[kid] || "3") + "th Grade", weekNum: "week16", weekDates: "Dec 14–18, 2026",
    weekData: { dates: Object.assign({}, WEEK), tasks: tasksFor(kid, tasks == null ? 6 : tasks) }, extraPages: {}, ladders: lads, units: [UNIT], personal: { name: "Kid Example", address: ["1 Elm St"] } }, extra || {}); };
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.dailyGramsCursor, o.wordCursor, o.skillCursors, o.reasoningLadderCursor, o.warnings, Object.keys(o).sort()]) : "null");
const gen = (N, kid, extra, tasks) => { try { return both(N.generate(kid, ctxFor(kid, extra, tasks))); } catch (e) { return "THROW " + e.message; } };
const labels = (h) => (String(h).match(/<div class="page-label">[^<]*/g) || []).map((s) => s.replace('<div class="page-label">', ""));
const LIBS = ["ben", "cat", "dan", "sam"], YOUNG = ["ben", "cat"];
const looksOf = (kid) => NB.notebookOptions(kid, {}).looks.map((l) => l.key).filter((k) => k && k !== "lb-plain");
const lookCard = (key) => NB.lookCard(key);

// ── (b) nothing picked → as before ──────────────────────────────────────────────────────────
console.log("(b) no look picked: byte for byte as before");
{
  const CASES = Object.keys(NB.GENERATORS).map((k) => [k, {}]).concat([["zed", {}], ["zed", { notebookTheme: Object.keys(NB.themes)[0], grade: "Pre-K" }], ["zara", {}], ["zara", { notebookTheme: "lb-ocean" }]],
    LIBS.map((k) => [k, {}]), LIBS.map((k) => [k, { notebookTheme: "lb-plain" }]), LIBS.map((k) => [k, { notebookTheme: "no-such-look" }]), [["lucy", { notebookTheme: "lb-space" }]]);
  const bad = [];
  for (const [kid, extra] of CASES) for (const tab of [false, true]) {
    const a = gen(NB, kid, Object.assign({ nbPageTags: tab }, extra)), b = gen(OLD, kid, Object.assign({ nbPageTags: tab }, extra));
    if (a !== b || /^THROW/.test(a)) bad.push(kid + " " + J(extra) + (tab ? " tablet" : ""));
  }
  ok(CASES.length * 2 + " builds (every kid's own notebook, the starter, 🤖 4th grade, a Pre-K look, the library with no look / 📚 Plain / an unknown look), paper and tablet", bad.length === 0, bad);
  ok("the looks on offer and their picture cards are as before", LIBS.every((k) => J(NB.notebookOptions(k, {})) === J(OLD.notebookOptions(k, {}))) && looksOf("ben").concat(looksOf("sam")).every((k) => J(NB.lookCard(k)) === J(OLD.lookCard(k))));
  ok("built with a look, then without: nothing is left over from the first build", (gen(NB, "sam", { notebookTheme: looksOf("sam")[0] }), gen(NB, "sam", {})) === gen(OLD, "sam", {}) && (gen(NB, "ben", { notebookTheme: looksOf("ben")[0] }), gen(NB, "zed", {})) === gen(OLD, "zed", {}));
}

// ── (c) a picked look ───────────────────────────────────────────────────────────────────────
console.log("(c) a picked look");
{
  const pagesOf = (h) => h.split('<div class="page-label">').slice(1);
  const words = (h, row) => { let t = h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, " ").replace(/◆/g, ""); row.concat(["📚"]).forEach((e) => { t = t.split(e).join(""); }); return t.replace(/\s+/g, " "); };
  const bandOf = (h) => { const m = /class="nth-band" style="height:12px;background:([^"]*);flex-shrink:0"/.exec(h); return m ? m[1] : ""; };
  const bands = {};
  LIBS.forEach((kid) => {
    const young = YOUNG.indexOf(kid) >= 0, keys = looksOf(kid);
    ok(kid + ": the band offers looks", keys.length >= 6, keys);
    const miss = [];
    keys.forEach((key) => {
      const row = lookCard(key).row, now = NB.generate(kid, ctxFor(kid, { notebookTheme: key })), was = OLD.generate(kid, ctxFor(kid, { notebookTheme: key }));
      const pn = pagesOf(now.student), pw = pagesOf(was.student);
      if (J(labels(now.student)) !== J(labels(was.student)) || J(labels(now.parent)) !== J(labels(was.parent))) miss.push(key + " pages");
      // the same words as the colour-only look, once the look's pictures, the ◆ and the 📚 the look's picture replaces in a footer are set aside
      if (words(now.student, row) !== words(was.student, row)) miss.push(key + " words");
      if (J([now.readingCursor, now.numberLadderCursor, now.skillCursors, now.reasoningLadderCursor, now.wordCursor]) !== J([was.readingCursor, was.numberLadderCursor, was.skillCursors, was.reasoningLadderCursor, was.wordCursor])) miss.push(key + " cursors");
      // every page that had the library's own header now has the banner, the title picture and the footer pictures; no other page does
      pn.forEach((p, i) => {
        const lib = pw[i].indexOf("padding:12px 40px 11px;") >= 0, lab = p.slice(0, p.indexOf("<"));
        const has = (p.match(/class="nth-band"/g) || []).length;
        if (lib && (has !== 1 || p.indexOf("padding:9px 40px 7px;") < 0 || p.indexOf("padding:12px 40px 11px;") >= 0)) miss.push(key + " banner: " + lab);
        if (!lib && has) miss.push(key + " banner on a page with its own header: " + lab);
        if (lib && p.indexOf('<span style="font-size:19px;line-height:1;margin-right:8px;">' + row[0] + "</span>") < 0) miss.push(key + " title picture: " + lab);
        if (lib && p.indexOf('<span class="nth-foot" style="font-size:9px;line-height:1;letter-spacing:4px;">' + (young ? row.join("") : row[0]) + "</span>") < 0) miss.push(key + " footer: " + lab);
        if (/height:5px;background:#[0-9a-f]{6};flex-shrink:0"><\/div>/.test(p) && lib) miss.push(key + " old strip left: " + lab);
      });
      const day = pn.find((p) => /^Monday — Daily page/.test(p)) || "";
      const marks = young ? (day.match(/<span style="font-size:9px;line-height:1;margin-right:5px;">[^<]+<\/span>/g) || []) : (day.match(/<span style="line-height:1;margin-right:5px;color:#[0-9a-f]{6};">◆<\/span>/g) || []);
      if (marks.length < 2) miss.push(key + " heading marks on the daily page: " + marks.length);
      if (young && !marks.every((m) => row.some((e) => m.indexOf(">" + e + "<") >= 0))) miss.push(key + " heading marks are not the look's pictures");
      if (!young && /<span style="font-size:9px;line-height:1;margin-right:5px;">/.test(now.student)) miss.push(key + " a picture mark in a grown-up look");
      if (now.student.indexOf("#0f766e") >= 0 || now.student.indexOf("#1e293b;padding") >= 0) miss.push(key + " plain colours left");
      if (/◆|nth-band|nth-foot/.test(now.parent) === false && labels(now.parent).length) miss.push(key + " the parent guide has no banner");
      const b = bandOf(now.student);
      if (!/^#[0-9a-f]{6} url\('data:image\/svg\+xml,[^'"<>\s]+'\) left center \/ auto 100% repeat-x$/.test(b)) miss.push(key + " banner picture: " + b.slice(0, 60));
      bands[key] = b;
    });
    ok(kid + ": each of its " + keys.length + " looks — the same pages, words and places to save as the colour-only look; the banner, the title picture and the footer on every library page and no other; " + (young ? "the look's pictures on the headings" : "a ◆ on the headings, no pictures there"), miss.length === 0, miss.slice(0, 8));
  });
  const twin = [["lb-ocean", "lb-navy"], ["lb-forest", "lb-evergreen"], ["lb-space", "lb-midnight"], ["lb-sunset", "lb-ember"], ["lb-berry", "lb-plum"], ["lb-sports", "lb-team"]];
  ok("twins share a banner; the eight colour families each have their own", twin.every((t) => bands[t[0]] && bands[t[0]] === bands[t[1]]) && new Set(twin.map((t) => bands[t[0]]).concat([bands["lb-garden"], bands["lb-graphite"]])).size === 8, Object.keys(bands));
  const am = NB.generate("sam", ctxFor("sam", { notebookTheme: "lb-navy" })).student, am0 = OLD.generate("sam", ctxFor("sam", { notebookTheme: "lb-navy" })).student;
  ok("the All About Me family of pages (their own header): the bar is the banner and the footer picture is the look's", am.split("height:6px;flex-shrink:0;background:" + bands["lb-navy"] + ";").length === am0.split("height:6px;flex-shrink:0;background:repeating-linear-gradient").length && am0.split("height:6px;flex-shrink:0;background:repeating-linear-gradient").length > 1 &&
    am.indexOf('<div style="font-size:13px;">⚓</div>') >= 0 && am.indexOf('<div style="font-size:13px;">📚</div>') < 0);
  const tab = NB.generate("sam", ctxFor("sam", { notebookTheme: "lb-navy", nbPageTags: true })).student;
  ok("the tablet copy: every page still tagged, banner on it", (tab.match(/<div class="page"/g) || []).length === (tab.match(/<div class="page"[^>]*data-nb-/g) || []).length && /nth-band/.test(tab));
}

// ── (d) page fit ────────────────────────────────────────────────────────────────────────────
console.log("(d) page fit (8.5×11in): the writing area is as tall as before, nothing new runs past a page — headless Chrome");
(function fit() {
  const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Chrome at " + CHROME + "; set CHROME_BIN)"); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nbtheme-"));
  const MEASURE = function () {
    return [].map.call(document.querySelectorAll(".page"), function (pg) {
      var l = pg.previousElementSibling, lab = (l && /page-label/.test(l.className)) ? l.textContent : "", body = pg.querySelector(".body");
      if (!body) return { lab: lab, h: Math.round(pg.scrollHeight - pg.clientHeight), clip: 0, none: 1 };
      var r = body.getBoundingClientRect(), o = { lab: lab, h: Math.round(r.height * 10) / 10, clip: Math.max(0, body.scrollHeight - body.clientHeight, pg.scrollHeight - pg.clientHeight) };
      [].forEach.call(body.querySelectorAll("*"), function (e) { var q = e.getBoundingClientRect(); if (q.height && q.bottom > r.bottom + 0.5) o.clip = Math.max(o.clip, Math.round(q.bottom - r.bottom)); });
      return o;
    });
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
  LIBS.forEach((kid) => {
    const keys = looksOf(kid), doc = (N) => {
      const parts = [];
      keys.forEach((key, j) => { const out = N.generate(kid, ctxFor(kid, { notebookTheme: key }, [6, 9, 12][j % 3]));
        parts.push(j === 0 ? out.student.replace("</body>", "").replace("</html>", "") : out.student.slice(out.student.indexOf("<body"), out.student.lastIndexOf("</body>")).replace(/^<body[^>]*>/, "")); });
      return parts.join("\n") + "\n</body></html>";
    };
    const a = run(doc(NB), kid + "a"), b = run(doc(OLD), kid + "b");
    if (!a || !b) { ok(kid + ": measured", false, "no result from Chrome"); return; }
    const bad = [];
    a.forEach((x, i) => { const y = b[i] || {}; if (x.lab !== y.lab) bad.push(["label", x.lab, y.lab]); else if (Math.abs(x.h - y.h) > 0.6) bad.push(["height", x.lab, x.h, y.h]); else if (x.clip > y.clip) bad.push(["clip", x.lab, x.clip, y.clip]); });
    ok(kid + ": " + a.length + " pages over " + keys.length + " looks — each writing area as tall as before, nothing new past the page", a.length === b.length && a.length > 50 && bad.length === 0, bad.slice(0, 6));
  });
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🎉 LOOKFUN — eight more looks, and a daily page that joins in, for the 📚 1st–2nd grade notebook (Andrew 2026-12-23: "i think 1st
// grade and 2nd grade need more themes in comparison to prek and kindergarden its less fun"). Run: node test_look_fun.js
// (page fit: set CHROME_BIN, else Google Chrome on a Mac, else that part is skipped)
//  (a) the marks: one LOOKFUN block, right after NBLOOKCARD; nothing else in notebooks.js changed; index.html untouched; no DOM, no
//      Firebase, no kid or family name; the fixture cuts it exactly
//  (b) no look picked (or 📚 Plain): every notebook byte for byte what the tree without LOOKFUN prints; a 3rd–8th notebook in one
//      of the older looks too
//  (c) the shelf: the kids' bands offer the seven older looks and then the eight new ones; the grown-up bands as before; every new
//      look has a card, colours that meet NBLOOKS' contrast rules, its own banner, and no twin
//  (d) the 1st–2nd daily page with a picture look on: a cheer from the look on each school day (five different ones), the soft
//      colour in the morning and closing boxes, five shapes to colour and their word; nothing else on any page changes; the
//      3rd–4th daily page, the parent guide and a tight day's short closing box are left alone
//  (e) page fit in headless Chrome: with any look, no page has more cut off than the same page in 📚 Plain
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 🐟 LOOKCOUNT (2026-12-24) reads this block's shapes for the Math play page; it is taken out first so this test sees LOOKFUN alone (its own test: test_look_count.js)
// 🧒 YOUNGPAGE (2026-12-24, test_young_page.js): the 1st–2nd library pages sized for a 6 to 7 year old (bigger type, short directions, double lines) are taken out of notebooks.js first
const SRC = require("./test_fixtures/look_count_out.js").nb(require("./test_fixtures/young_page_out.js").nb(require("./test_fixtures/look34_out.js").nb(rd("notebooks.js")))), FX = require("./test_fixtures/look_fun_out.js"), BASE = FX.nb(SRC), IX = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const END = "  // LOOKFUN_END\n", B0 = SRC.indexOf("  // LOOKFUN_START"), B1 = SRC.indexOf(END), PRE = "  // NBLOOKCARD_END\n";
ok("one LOOKFUN block, right after NBLOOKCARD", B0 > 0 && B1 > B0 && SRC.split("LOOKFUN_START").length === 2 && B0 === SRC.indexOf(PRE) + PRE.length);
const BLK = SRC.slice(B0, B1 + END.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === SRC.slice(0, B0) + SRC.slice(B1 + END.length) && FX.nb(BASE) === BASE && !/LOOKFUN|LKF_|\blkf[A-Z]/.test(BASE));
ok("the block dates his words", /2026-12-23/.test(BLK) && /need more themes in comparison to prek and kindergarden its less fun/.test(BLK));
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\./i.test(BC));
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC));
ok("every hook-up waits on what it joins or wraps", /if \(typeof NLK_LOOKS === "object" && typeof NLK_PAL === "object"\) \{/.test(BLK) && /if \(typeof NTH_BANDS === "object"\)/.test(BLK) &&
  /if \(typeof lbMorning === "function"\) \{/.test(BLK) && /if \(typeof lbClose === "function"\) \{/.test(BLK) && /typeof NTH_CUR === "undefined"/.test(BLK));
ok("index.html does not know about it, and has no 🔀", !/LOOKFUN|LKF_DAY|lkf-shape/.test(IX) && IX.indexOf("\u{1F500}") < 0);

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
const lad = (kind, gk) => { const lv = L.defaultLevel(kind, gk) || null, st = { on: true, lv: lv, lvFrom: "saved", opt: false, cur: null, days: null, wf: null };
  return Object.assign(st, { ready: true, next: lv ? L.next(TR[kind], st, 16, L.perWeek[kind]) : null }); };
const UNIT = { id: "u1", title: "Rivers", emoji: "🌊", learning: [{ name: "The Nile", emoji: "🏞️", bio: "The longest river in Africa." }], learned: [], next: [], days: { tuesday: true } };
const ctxFor = (kid, extra, tasks) => { const lads = {}; ALL.forEach((k) => { lads[k] = lad(k, GK[kid] || "3"); });
  return Object.assign({ nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1), kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: (GK[kid] || "3") + "th Grade", weekNum: "week16", weekDates: "Dec 14–18, 2026",
    weekData: { dates: Object.assign({}, WEEK), tasks: tasksFor(kid, tasks == null ? 6 : tasks) }, extraPages: {}, ladders: lads, units: [UNIT], personal: { name: "Kid Example", address: ["1 Elm St"] } }, extra || {}); };
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.dailyGramsCursor, o.wordCursor, o.skillCursors, o.reasoningLadderCursor, o.warnings, Object.keys(o).sort()]) : "null");
const gen = (N, kid, extra, tasks) => { try { return both(N.generate(kid, ctxFor(kid, extra, tasks))); } catch (e) { return "THROW " + e.message; } };
const OLD7 = ["lb-ocean", "lb-forest", "lb-space", "lb-sunset", "lb-berry", "lb-sports", "lb-garden"];
const NEW8 = ["lb-dino", "lb-unicorn", "lb-puppies", "lb-kittens", "lb-robots", "lb-dragons", "lb-trucks", "lb-horses"];
const KIDS15 = OLD7.concat(NEW8);

// ── (b) nothing picked ──────────────────────────────────────────────────────────────────────
console.log("(b) no look, 📚 Plain, and the notebooks this block is not for");
const CASES = Object.keys(NB.GENERATORS).map((k) => [k, {}]).concat([["zed", {}], ["zed", { notebookTheme: Object.keys(NB.themes)[0], grade: "Pre-K" }], ["zara", {}], ["zara", { notebookTheme: "lb-dino" }]],
  ["ben", "cat", "dan", "sam"].map((k) => [k, {}]), ["ben", "cat", "dan", "sam"].map((k) => [k, { notebookTheme: "lb-plain" }]));
const diffB = CASES.filter((c) => { const a = gen(NB, c[0], c[1]), b = gen(OLD, c[0], c[1]); return a !== b || a.indexOf("THROW") === 0; });   // (each built once: a puzzle picture's id counts up through a session)
ok(CASES.length + " notebooks with no look or 📚 Plain: byte for byte as before", diffB.length === 0, diffB.map((c) => c[0] + J(c[1])));
const CASES2 = [].concat(OLD7.map((k) => ["cat", { notebookTheme: k }]), ["lb-navy", "lb-evergreen", "lb-midnight", "lb-ember", "lb-plum", "lb-team", "lb-graphite"].map((k) => ["dan", { notebookTheme: k }]), [["sam", { notebookTheme: "lb-navy" }], ["sam", { notebookTheme: "lb-graphite" }]]);
const diffB2 = CASES2.filter((c) => gen(NB, c[0], c[1], 6) !== gen(OLD, c[0], c[1], 6));
ok(CASES2.length + " 3rd–8th notebooks in an older look: byte for byte as before", diffB2.length === 0, diffB2.map((c) => c[0] + J(c[1])));
ok("the paper stays the same when nothing changes: Pre-K look keys and the app's own choices as before", ["julian", "lucy", "ellis", "lincoln", "zed", "zara"].every((k) => J(NB.notebookOptions(k, {})) === J(OLD.notebookOptions(k, {}))));

// ── (c) the shelf ───────────────────────────────────────────────────────────────────────────
console.log("(c) the shelf");
const keysOf = (N, kid) => N.notebookOptions(kid, {}).looks.map((l) => l.key);
ok("1st–2nd and 3rd–4th: Plain, the seven older looks, then the eight new ones", J(keysOf(NB, "ben")) === J(["lb-plain"].concat(KIDS15)) && J(keysOf(NB, "cat")) === J(keysOf(NB, "ben")), keysOf(NB, "ben"));
ok("the older looks are where they were", J(keysOf(NB, "ben").slice(0, 8)) === J(keysOf(OLD, "ben")));
ok("5th–6th and 7th–8th: the shelf as before", J(keysOf(NB, "dan")) === J(keysOf(OLD, "dan")) && J(keysOf(NB, "sam")) === J(keysOf(OLD, "sam")) && keysOf(NB, "sam").length === 8);
const shelf = NB.notebookOptions("ben", {}).looks.filter((l) => NEW8.indexOf(l.key) >= 0);
ok("every new look has a name with its picture first", shelf.length === 8 && shelf.every((l) => /^\S+ [A-Z][a-z]+$/.test(l.label)), shelf.map((l) => l.label));
ok("a saved new look is on at 1st–2nd and 3rd–4th; at 5th–8th it has no twin → Plain", NEW8.every((k) => NB.notebookOptions("ben", { notebookTheme: k }).current === k && NB.notebookOptions("cat", { notebookTheme: k.toUpperCase() }).current === k &&
  NB.notebookOptions("dan", { notebookTheme: k }).current === "lb-plain" && NB.notebookOptions("sam", { notebookTheme: k }).current === "lb-plain"));
ok("without this block a new look's key is Plain (a family app that has not got it yet)", NEW8.every((k) => OLD.notebookOptions("ben", { notebookTheme: k }).current === "lb-plain"));
const cards = NEW8.map((k) => NB.lookCard(k));
ok("every new look has a picture card: three pictures, three colours, its header colour and its banner", cards.every((c, i) => c && c.key === NEW8[i] && c.row.length === 3 && c.emoji === c.row[0] && c.colors.length === 3 && c.colors.every((x) => /^#[0-9a-f]{6}$/.test(x)) && /^#[0-9a-f]{6}$/.test(c.dark) && /url\('data:image\/svg\+xml,/.test(c.band)), cards);
ok("fifteen banners, each its own", new Set(KIDS15.map((k) => NB.lookCard(k).band)).size === 15);
ok("fifteen first pictures, each its own; no picture shared inside a row", new Set(KIDS15.map((k) => NB.lookCard(k).emoji)).size === 15 && KIDS15.every((k) => new Set(NB.lookCard(k).row).size === 3));
ok("the Kids' Corner's key check (index.html _nlpOkKey) accepts every new key", (() => { const m = /function _nlpOkKey\(k\)\{ return typeof k==="string"&&(\/[^/]+\/)\.test\(k\); \}/.exec(IX); if (!m) return false; const re = eval(m[1]); return NEW8.every((k) => re.test(k)); })());
// contrast: the same bar NBLOOKS holds its looks to (test_nb_looks.js (e))
const lum = (h) => { h = h.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0); };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const PALS = new Function(BLK.slice(0, BLK.indexOf("  var LKF_LOOKS")) + "\nreturn LKF_PAL;")();
ok("eight colour sets", Object.keys(PALS).length === 8);
Object.keys(PALS).forEach((k) => { const p = PALS[k];
  ok(k + ": ink/header " + cr(p.dark, "#ffffff").toFixed(1) + ":1, main " + cr(p.main, "#ffffff").toFixed(1) + ":1, deep " + cr(p.deep, "#ffffff").toFixed(1) + ":1, accent " + cr(p.accent, "#ffffff").toFixed(1) + " / " + cr(p.accent, p.dark).toFixed(1),
    ["dark", "main", "accent", "deep", "wash", "tint", "line", "pale"].every((r) => /^#[0-9a-f]{6}$/.test(p[r] || "")) && Object.keys(p).length === 8 &&
    cr(p.dark, "#ffffff") >= 14 && cr(p.main, "#ffffff") >= 4.5 && cr(p.deep, "#ffffff") >= 4.5 && cr(p.accent, "#ffffff") >= 3 && cr(p.accent, p.dark) >= 3 && cr(p.line, "#ffffff") < 1.6 && cr(p.pale, "#ffffff") < 1.1 && cr(p.wash, "#ffffff") < 1.15); });
ok("a new look paints the unit pages too (the Units tab)", NEW8.every((k) => J(NB.unitPageTheme("ben", { notebookTheme: k })) !== J(NB.unitPageTheme("ben", {}))));

// ── (d) the daily page ──────────────────────────────────────────────────────────────────────
console.log("(d) the 1st–2nd daily page joins the look");
const DAY = new Function(BLK.slice(BLK.indexOf("  var LKF_DAY"), BLK.indexOf("  // the look being built")) + "\nreturn LKF_DAY;")();
ok("every kids' look has five cheers, a word and a drawing", J(Object.keys(DAY)) === J(KIDS15) && KIDS15.every((k) => DAY[k].say.length === 5 && new Set(DAY[k].say).size === 5 && DAY[k].say.every((s) => /^[A-Z0-9][^<>&"]{3,27}!$/.test(s)) && /^[a-z]+$/.test(DAY[k].noun) && /^(<(path|circle|ellipse) [^<>]*\/>)+$/.test(DAY[k].shape)));
ok("seventy-five cheers, no two the same across the looks but one horse-and-unicorn gallop", new Set([].concat.apply([], KIDS15.map((k) => DAY[k].say))).size >= 74);
const pagesOf = (h) => String(h).split('<div class="page-label">').slice(1).map((p) => ({ lab: p.slice(0, p.indexOf("<")), html: p }));
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], isDay = (p) => / — Daily page$/.test(p.lab);
const WASH = (k) => (NB.lookCard(k).colors[2]);
KIDS15.forEach((k) => {
  const out = NB.generate("ben", ctxFor("ben", { notebookTheme: k })), pg = pagesOf(out.student), days = pg.filter(isDay);
  const said = days.map((p) => { const m = /<span style="margin-right:6px;">([^<]+)<\/span>([^<]+!) Today I feel…/.exec(p.html); return m ? [m[1], m[2]] : null; });
  const d = DAY[k], row = NB.lookCard(k).row;
  ok(k + ": five daily pages, each with a cheer of its own and one of the look's pictures; no “Good morning!”", days.length === 5 && said.every((s) => s && d.say.indexOf(s[1]) >= 0 && row.indexOf(s[0]) >= 0) && new Set(said.map((s) => s && s[1])).size === 5 && out.student.indexOf("Good morning!") < 0, said);
  ok(k + ": five shapes to colour on each daily page, with their word; no plain stars", days.every((p) => (p.html.match(/<svg class="lkf-shape"/g) || []).length === 5 && p.html.indexOf("Color the " + d.noun + ".") >= 0 && p.html.indexOf("☆") < 0 && p.html.indexOf("Color the stars.") < 0));
  ok(k + ": the morning and closing boxes take the look's soft colour, the faces stay on white", days.every((p) => (p.html.match(new RegExp("background:" + WASH(k) + ";display:flex;flex-direction:column;", "g")) || []).length === 2 && (p.html.match(/border-radius:50%;background:#fff;border:2px solid/g) || []).length === 4));
  ok(k + ": the other pages carry none of it; the parent guide neither", pg.filter((p) => !isDay(p)).every((p) => !/lkf-shape|Today I feel/.test(p.html)) && !/lkf-shape|Today I feel/.test(out.parent || ""));
});
// an older look: line for line the notebook it was, but for the two boxes
OLD7.forEach((k) => {
  const a = NB.generate("ben", ctxFor("ben", { notebookTheme: k })), b = OLD.generate("ben", ctxFor("ben", { notebookTheme: k }));
  const la = a.student.split("\n"), lb = b.student.split("\n"), dif = la.map((x, i) => (x === lb[i] ? null : [x, lb[i]])).filter(Boolean);
  ok(k + ": the same notebook as before but for ten lines — each day's morning box and closing box", la.length === lb.length && dif.length === 10 && dif.every((p) => /Today I feel…|How did today go\?/.test(p[0]) && /Good morning! Today I feel…|Color the stars\./.test(p[1])) && a.parent === b.parent &&
    J([a.numberLadderCursor, a.skillCursors, a.reasoningLadderCursor, a.warnings]) === J([b.numberLadderCursor, b.skillCursors, b.reasoningLadderCursor, b.warnings]), dif.length);
});
ok("the same week printed twice is the same paper", KIDS15.every((k) => gen(NB, "ben", { notebookTheme: k }) === gen(NB, "ben", { notebookTheme: k })));
ok("3rd–4th with a new look: its colours, banner and pictures, and the daily page's own words as they were", NEW8.every((k) => { const s = NB.generate("cat", ctxFor("cat", { notebookTheme: k })).student; return /class="nth-band"/.test(s) && s.indexOf(NB.lookCard(k).emoji) >= 0 && !/lkf-shape/.test(s) && NB.lookCard(k).colors[0] && s.indexOf(NB.lookCard(k).colors[0]) >= 0; }));
(() => { const s = NB.generate("ben", ctxFor("ben", { notebookTheme: "lb-robots" }, 12)).student, days = pagesOf(s).filter(isDay);
  ok("a tight day (twelve jobs): the cheer is there, the one-line closing box is as it was", days.length === 5 && days.every((p) => /! Today I feel…/.test(p.html) && !/lkf-shape/.test(p.html) && /Tomorrow I will/.test(p.html))); })();
ok("no child's name and nothing a child must produce in the cheers", KIDS15.every((k) => !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb)\b/i.test(J(DAY[k]))));

// ── (e) page fit ────────────────────────────────────────────────────────────────────────────
console.log("(e) page fit (headless Chrome)");
(() => {
  const CHROME = process.env.CHROME_BIN || process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(CHROME)) { console.log("  page measurement — SKIPPED (no Chrome at " + CHROME + "; set CHROME_BIN)"); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lookfun-"));
  const MEASURE = function () {
    return [].map.call(document.querySelectorAll(".page"), function (pg) {
      var l = pg.previousElementSibling, lab = (l && /page-label/.test(l.className)) ? l.textContent : "", body = pg.querySelector(".body");
      if (!body) return { lab: lab, h: Math.round(pg.scrollHeight - pg.clientHeight), clip: 0, none: 1 };
      var r = body.getBoundingClientRect(), o = { lab: lab, h: Math.round(r.height * 10) / 10, clip: Math.max(0, body.scrollHeight - body.clientHeight, pg.scrollHeight - pg.clientHeight), wide: 0 };
      [].forEach.call(body.querySelectorAll("*"), function (e) { var q = e.getBoundingClientRect(); if (q.height && q.bottom > r.bottom + 0.5) o.clip = Math.max(o.clip, Math.round(q.bottom - r.bottom)); if (q.width && q.right > r.right + 0.5) o.wide = Math.max(o.wide, Math.round(q.right - r.right)); });
      var m = body.firstElementChild; o.top = m ? Math.round(m.getBoundingClientRect().height * 10) / 10 : 0;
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
  const doc = (keyOf) => { const parts = [];
    KIDS15.forEach((key, j) => { const out = NB.generate("ben", ctxFor("ben", { notebookTheme: keyOf(key) }, [6, 8, 12][j % 3]));
      parts.push(j === 0 ? out.student.replace("</body>", "").replace("</html>", "") : out.student.slice(out.student.indexOf("<body"), out.student.lastIndexOf("</body>")).replace(/^<body[^>]*>/, "")); });
    return parts.join("\n") + "\n</body></html>"; };
  const a = run(doc((k) => k), "a"), b = run(doc(() => "lb-plain"), "b");
  if (!a || !b) { ok("measured", false, "no result from Chrome"); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} return; }
  const bad = [];
  a.forEach((x, i) => { const y = b[i] || {}; if (x.lab !== y.lab) bad.push(["label", x.lab, y.lab]); else if (x.clip > y.clip) bad.push(["cut at the bottom", x.lab, x.clip, y.clip]); else if (x.wide > y.wide) bad.push(["cut at the side", x.lab, x.wide, y.wide]);
    else if (/ — Daily page$/.test(x.lab) && Math.abs(x.top - y.top) > 0.6) bad.push(["morning box height", x.lab, x.top, y.top]); });
  ok(a.length + " pages over fifteen looks — nothing cut that 📚 Plain does not cut, and the morning box is the height it was", a.length === b.length && a.length > 150 && bad.length === 0, bad.slice(0, 6));
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

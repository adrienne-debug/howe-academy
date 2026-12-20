// 📚 UNITPACK — several units share one notebook page (his ask 2026-12-18: "they all have their own separate sheet and there's a lot of
// blank paper. Is there a way that the notebook builder can place things like there's a formula of some sort where a unit only takes
// up a certain amount of page and multiple units could be on one page?"; his pick the same day: "Pack units onto shared pages").
// Runs the REAL notebooks.js against a baseline = this tree with the UNITPACK block swapped for the old one-unit-at-a-time loop.
//  · ONE UNIT, or nothing that can share = BYTE FOR BYTE the old notebook, from every generator;
//  · three small units → ONE "Unit Studies" page with three blocks in the units' order, two pages fewer, nothing else moved;
//  · each block: the name, one preview line (learned count + coming-up names), this week's cards with their stories, the Challenge;
//  · the formula: a block's height grows with its content, blocks go on the first page with room, a page never holds more than fits;
//  · a block alone on its page prints the old page instead; a unit too tall for a page keeps its old pages;
//  · cover, activity, United States Path stage and closing pages stay full pages, the very ones the old loop made;
//  · tablet tags: a shared page lists every day Mom ticked for a unit on it and is named for its units; paper carries no tag;
//  · read-only: no database call; text is escaped; nothing a child must produce is printed.
// Heights were measured in headless Chrome (1,500 random blocks: the formula was never under the real height) — this file checks
// the arithmetic and the content.   run: node test_unit_pack.js
const fs = require("fs"), path = require("path");
const nbSrc = require("./test_fixtures/unit_do_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // ✋ UNITDO (the hands-on box, newer) is taken out first: test_unit_do.js checks the block with it
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const cnt = (h, k) => h.split(k).length - 1;

console.log("── wiring ──");
const n0 = nbSrc.indexOf("  // UNITPACK_START"), n1 = nbSrc.indexOf("  // UNITPACK_END\n");
ok("notebooks.js: one UNITPACK block, right after USNB", n0 > 0 && n1 > n0 && cnt(nbSrc, "// UNITPACK_START") === 1 && cnt(nbSrc, "// UNITPACK_END") === 1 && nbSrc.lastIndexOf("  // USNB_END\n", n0) + "  // USNB_END\n".length === n0);
const blk = nbSrc.slice(n0, n1);
const hooks = nbSrc.split("\n").filter(l => /   \/\/ UNITPACK$/.test(l));
ok("six generators, one call each (Pre-K, the three grade notebooks, the starter, the library notebook)", hooks.length === 6 && hooks.every(l => /^\s+unitPackPages\(ctx, \w+, [\w.\[\]]+(, ("\d\w\w Grade"|T\.grade))?\)\.forEach\(function \(p\) \{ /.test(l)), hooks.length);
ok("no generator still loops the units itself", !/\(ctx\.units \|\| \[\]\)\.forEach\(function \(ins\) \{[^\n]*unitInsertPages/.test(nbSrc.slice(0, n0) + nbSrc.slice(n1)));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
ok("no kid or family name in the block's code", !NAMES.test(blk.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n").replace(/UNIT_INSERT_THEMES\.[a-z]+/g, "")));
ok("no database call (read-only), no 🔀", !/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|firebase/i.test(blk) && blk.indexOf("\u{1F500}") < 0);
const testTxt = fs.readFileSync(__filename, "utf8").split("\n").filter(l => !/^const NAMES =/.test(l) && !/^const KIDS =/.test(l) && !/names no real family/.test(l)).join("\n");
ok("this test file names no real family", !/\b(adrienne|sara|sarah|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i.test(testTxt));

// ── the library, and the baseline: the block swapped for the old loop ──
const OLDLOOP = "  function unitPackPages(ctx, weekNum, theme) { var out = []; ((ctx && ctx.units) || []).forEach(function (ins) { nbTagUnit(ctx, ins, unitInsertPages(ins, weekNum, theme)).forEach(function (p) { out.push(p); }); }); return out; }\n";
const TYPES = { libk: "lib78" };
const load = s => { const w = { haNbTypeOf: k => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const PEEK = "  window.__up = { H: upBlockH, pack: upPack, ROOM: UP_ROOM, GAP: UP_GAP, html: upBlockHTML };\n";
const wPeek = {}; (new Function("window", "document", nbSrc.slice(0, n1) + PEEK + nbSrc.slice(n1)))(wPeek, undefined);
const UP = wPeek.__up;
const NB = load(nbSrc), NB0 = load(nbSrc.slice(0, n0) + OLDLOOP + nbSrc.slice(n1 + "  // UNITPACK_END\n".length));
ok("library loads, with the block and with the old loop", !!NB && !!NB0 && !!UP);

const DAYS5 = ["monday", "tuesday", "wednesday", "thursday", "friday"];
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const KIDS = ["lincoln", "ellis", "lucy", "julian", "caleb", "kidz", "libk"];
const mk = (kid, units, extra) => Object.assign({ weekData: { dates, tasks: DAYS5.map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" })) }, weekNum: "week16",
  weekDates: "Dec 14–18, 2026", extraPages: {}, prevSummary: {}, pace: [], units: JSON.parse(JSON.stringify(units)), spelling: null, nbKidName: "Student", nbGrade: "7th Grade", masteryItems: [], reviewCap: 2 }, extra || {});
const card = (name, bio, group) => ({ name, group: group || "", sub: "", bio, portrait: { emoji: "🐸" } });
const unit = (id, title, emoji, nLearn, o) => Object.assign({ unitId: id, title, emoji, days: {}, learning: Array.from({ length: nLearn }, (_, i) => card(title + " card " + (i + 1), "STORY" + id + (i + 1) + " lives near the pond and eats bugs.", "Group " + id)),
  learned: Array.from({ length: 7 }, (_, i) => ({ name: "DONE" + id + i })), next: [{ name: "NEXT" + id + "a" }, { name: "NEXT" + id + "b" }], extras: [], activities: [] }, o || {});
const FROGS = unit("fr", "Frogs", "🐸", 2), SNAKES = unit("sn", "Snakes", "🐍", 3), ROCKS = unit("rk", "Rocks", "💎", 1);
const LONG = "A very long story about this animal that goes on and on with many words about where it lives and what it eats. ".repeat(4);
const bigUnit = (id, title) => unit(id, title, "🦕", 5, { learning: Array.from({ length: 5 }, (_, i) => card(title + " card " + (i + 1), LONG)) });
const pagesOf = h => cnt(h, '<div class="page"');
const gen = (N, kid, units, extra) => N.generate(kid, mk(kid, units, extra));

console.log("── nothing to share = the old notebook, byte for byte ──");
KIDS.forEach(kid => {
  const one = gen(NB, kid, [SNAKES]), one0 = gen(NB0, kid, [SNAKES]);
  ok(kid + ": one unit → identical (student and parent)", one.student === one0.student && one.parent === one0.parent && one.student.indexOf("Unit Study — Snakes (1/1)") > 0 && one.student.indexOf("Unit Studies — ") < 0);
  const none = gen(NB, kid, []), none0 = gen(NB0, kid, []);
  ok(kid + ": no unit → identical", none.student === none0.student && none.parent === none0.parent);
});
{ const two = [bigUnit("b1", "Big One"), bigUnit("b2", "Big Two")];
  ok("the fixture's big units are each over half a page, and still fit a page by themselves", UP.H(two[0]) * 2 + UP.GAP > UP.ROOM && UP.H(two[0]) <= UP.ROOM, UP.H(two[0]));
  KIDS.forEach(kid => { const a = gen(NB, kid, two), b = gen(NB0, kid, two); ok(kid + ": two units that cannot share a page → identical", a.student === b.student && a.parent === b.parent); });
  const bad = [SNAKES, null, "x", { title: "No cards" }];
  ok("junk in the units list is carried as before (never a throw, never a shared page)", (() => { try { const a = gen(NB, "kidz", bad), b = gen(NB0, "kidz", bad); return a.student === b.student; } catch (e) { return false; } })());
}

console.log("── three small units share one page ──");
KIDS.forEach(kid => {
  const h = gen(NB, kid, [FROGS, SNAKES, ROCKS]).student, h0 = gen(NB0, kid, [FROGS, SNAKES, ROCKS]).student;
  const lab = (h.match(/<div class="page-label">Unit Stud[^<]*/g) || []).map(s => s.replace('<div class="page-label">', ""));
  ok(kid + ": one shared page in place of three", lab.join("|") === "Unit Studies — Week 16 (1/1)" && cnt(h0, '<div class="page-label">Unit Study — ') === 3 && pagesOf(h) === pagesOf(h0) - 2, lab);
  const pg = h.slice(h.indexOf('<div class="page-label">Unit Studies — '));
  const page = pg.slice(0, pg.indexOf('<div class="page-label">', 10) > 0 ? pg.indexOf('<div class="page-label">', 10) : pg.length);
  ok(kid + ": three blocks, in the units' order", cnt(page, 'data-up="1"') === 3 && page.indexOf(">Frogs<") > 0 && page.indexOf(">Frogs<") < page.indexOf(">Snakes<") && page.indexOf(">Snakes<") < page.indexOf(">Rocks<"));
  ok(kid + ": every card of the week, with its story, once", ["fr1", "fr2", "sn1", "sn2", "sn3", "rk1"].every(k => cnt(page, "STORY" + k) === 1) && cnt(page, "Snakes card 3") === 1);
  ok(kid + ": the preview is one line a unit — the learned count and the coming-up names; no learned face", cnt(page, "Learned so far:</b> 7") === 3 && page.indexOf("NEXTfra, NEXTfrb") > 0 && page.indexOf("DONEfr") < 0 && page.indexOf("Your Journey") < 0);
  ok(kid + ": a Challenge with two blank lines in each block", cnt(page, "🎯 Challenge") === 3 && cnt(page, "border-bottom:1.5px solid #cbd5d1") === 6);
  const rest = s => s.replace(/<div class="page-label">Unit Stud[\s\S]*?(?=<div class="page-label">|<\/body>)/g, "").replace(/Unit pages: \d+/g, "");
  ok(kid + ": nothing else in the notebook moves", rest(h) === rest(h0) && rest(h).length > 1000);
});

console.log("── the formula ──");
{ const h1 = UP.H(unit("a", "A", "🐸", 1)), h2 = UP.H(unit("a", "A", "🐸", 2)), h3 = UP.H(unit("a", "A", "🐸", 3)), h4 = UP.H(unit("a", "A", "🐸", 4));
  ok("a block's height grows with its cards, two to a row (1 → 2 the same row; 3 and 4 add a row)", h1 > 100 && h2 >= h1 && h3 > h2 && h4 >= h3 && h4 < h3 + 30, [h1, h2, h3, h4]);
  ok("a one-card unit is under a quarter of the page; three cards under a third", h1 < UP.ROOM / 4 && h3 < UP.ROOM / 3, [h1, h3, UP.ROOM]);
  const short = unit("a", "A", "🐸", 2), long = unit("a", "A", "🐸", 2); long.learning[0].bio = LONG;
  ok("a longer story makes a taller block; wide letters (capitals, m, w) count for more", UP.H(long) > UP.H(short) + 80 &&
    UP.H(unit("a", "A", "🐸", 2, { learning: [card("x", "W".repeat(200)), card("y", "ok")] })) > UP.H(unit("a", "A", "🐸", 2, { learning: [card("x", "i".repeat(200)), card("y", "ok")] })));
  const wk = unit("a", "A", "🐸", 2, { week: { rows: [{ dn: "Mon", label: "Day 1 — x", chips: [] }, { dn: "Tue", label: "Day 2 — y", chips: [] }], more: 0 } });
  ok("the week list and the second deck each add their own height", UP.H(wk) > UP.H(short) + 60 && UP.H(unit("a", "A", "🐸", 2, { extras: [{ name: "e1", text: "t" }, { name: "e2", text: "t" }, { name: "e3", text: "t" }] })) === UP.H(short) + 7 + 16 + 28);
  ok("no preview line when nothing is learned or coming up", UP.H(unit("a", "A", "🐸", 2, { learned: [], next: [] })) === UP.H(short) - 16);
  ok("first page with room, in order", JSON.stringify(UP.pack([400, 400, 100, 500, 300], 955)) === "[[0,1,2],[3,4]]" && JSON.stringify(UP.pack([600, 600, 300], 955)) === "[[0,2],[1]]" && JSON.stringify(UP.pack([], 955)) === "[]");
  ok("the gap between blocks is counted: two that only fit without it go on two pages", UP.pack([477, 477], 955).length === 2 && UP.pack([471, 472], 955).length === 1);
  let seed = 5; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  let bad = 0; for (let t = 0; t < 300; t++) { const hs = Array.from({ length: 1 + Math.floor(rnd() * 9) }, () => 100 + Math.floor(rnd() * 800));
    const pg = UP.pack(hs, UP.ROOM), seen = [].concat.apply([], pg).sort((a, b) => a - b);
    if (seen.join() !== hs.map((_, i) => i).join() || pg.some(p => p.reduce((a, i) => a + hs[i], 0) + UP.GAP * (p.length - 1) > UP.ROOM)) bad++; }
  ok("300 random sets: every block placed once, no page over its room", bad === 0, bad);
}

console.log("── many units, a block left alone, a unit too tall ──");
{ const eight = Array.from({ length: 8 }, (_, i) => unit("u" + i, "Unit" + i, "🐸", 2));
  const h = gen(NB, "kidz", eight).student, labs = (h.match(/<div class="page-label">Unit Stud[^<]*/g) || []).length;
  const per = cnt(h, 'data-up="1"');
  ok("eight two-card units → two shared pages holding all eight blocks (eight pages before)", labs === 2 && per === 8 && h.indexOf("Unit Studies — Week 16 (1/2)") > 0 && h.indexOf("Unit Studies — Week 16 (2/2)") > 0 && cnt(gen(NB0, "kidz", eight).student, "Unit Study — Unit") === 8, [labs, per]);
  // A (big) + B (big) + C (small): C joins A's page, B is left alone → B prints its old page
  const A = bigUnit("ba", "Alpha"), B = bigUnit("bb", "Bravo"), C = unit("cc", "Charlie", "🐸", 1);
  const g = gen(NB, "kidz", [A, B, C]).student, g0 = gen(NB0, "kidz", [A, B, C]).student;
  const bOld = s => { const i = s.indexOf('<div class="page-label">Unit Study — Bravo'); return i < 0 ? "" : s.slice(i, s.indexOf('<div class="page-label">', i + 10) > 0 ? s.indexOf('<div class="page-label">', i + 10) : s.indexOf("</body>", i)); };
  ok("a block alone on its page prints the old page instead; the other two share", cnt(g, "Unit Studies — Week 16 (1/1)") === 1 && cnt(g, 'data-up="1"') === 2 && g.indexOf("Unit Study — Alpha") < 0 && g.indexOf("Unit Study — Charlie") < 0 &&
    bOld(g).length > 500 && bOld(g).trim() === bOld(g0).trim() && g.indexOf("Unit Studies — ") < g.indexOf("Unit Study — Bravo"));
  // too tall for any page: five very long stories + a full week list + lore
  const TALL = unit("tt", "Tall", "🦕", 5, { learning: Array.from({ length: 5 }, (_, i) => card("Tall " + i, LONG.repeat(3))), week: { rows: Array.from({ length: 5 }, (_, k) => ({ dn: "Mon", label: "Day " + k, chips: [] })), more: 0 } });
  const t = gen(NB, "kidz", [TALL, FROGS, ROCKS]).student, t0 = gen(NB0, "kidz", [TALL, FROGS, ROCKS]).student;
  ok("a unit too tall for a page keeps its old pages; the others still share", UP.H(TALL) > UP.ROOM && cnt(t, "Unit Study — Tall") === cnt(t0, "Unit Study — Tall") && cnt(t, "Unit Study — Tall") >= 1 && cnt(t, 'data-up="1"') === 2 && t.indexOf("Unit Study — Frogs") < 0);
}

console.log("── full pages stay full pages ──");
{ const ACT = { key: "draw", title: "Draw a frog", emoji: "🖍", desc: "Draw one.", kind: "sheet", lines: 0, points: 5, steps: ["Pick one", "Draw it"], entries: [], band: "middle" };
  const COVER = { title: "Snakes", emoji: "🐍", pic: null, nDays: 3, days: [{ dn: 1, t: "Day one" }], more: 0, counts: { books: 1, cards: 3, acts: 1, crafts: 0 } };
  const KEEP = { title: "Rocks", emoji: "💎", band: "middle", books: [{ t: "A rock book", by: "A. Writer" }], booksMore: 0, acts: [], actsMore: 0, words: [], wordsMore: 0 };
  const US = { unitId: "us_path", title: "United States Path", emoji: "🇺🇸", learning: [], learned: [], next: [{ name: "American flag" }], extras: [], activities: [], us: { stage: 1, label: "Symbols", grade: "4th Grade", cards: [] }, days: {} };
  const units = [Object.assign({}, FROGS, { activities: [ACT], activity: ACT }), Object.assign({}, SNAKES, { cover: COVER }), Object.assign({}, ROCKS, { keep: KEEP }), US];
  ["lincoln", "kidz"].forEach(kid => {
    const h = gen(NB, kid, units).student, h0 = gen(NB0, kid, units).student;
    const labels = s => (s.match(/<div class="page-label">[^<]*/g) || []).map(x => x.replace('<div class="page-label">', ""));
    const L = labels(h), L0 = labels(h0);
    ok(kid + ": four units → one shared page; four pages fewer… three, the US Path block included", cnt(h, 'data-up="1"') === 4 && L.filter(x => /^Unit Studies — /.test(x)).length === 1 && L.length === L0.length - 3, [L.length, L0.length]);
    const full = s => (s.match(/<div class="page-label">(?!Unit Stud)[\s\S]*?(?=<div class="page-label">|<\/body>)/g) || []);
    const a = full(h), b = full(h0);
    ok(kid + ": every other page (cover, activity, stage page, the two closing pages, the rest of the book) is the very page the old loop made", a.length === b.length && a.map(x => x.trim()).sort().join("") === b.map(x => x.trim()).sort().join("") && a.length >= 1 && a.join("").length > 5000, [a.length, b.length]);
    ok(kid + ": the cover comes first, then the shared page, then the activity, stage and closing pages", h.indexOf("This book belongs to") > 0 && h.indexOf("This book belongs to") < h.indexOf("Unit Studies — Week") && h.indexOf("Unit Studies — Week") < h.indexOf("Draw a frog") &&
      h.indexOf("Draw a frog") < h.indexOf("United States Path — Stage 1") && h.indexOf("Unit Studies — Week") < h.indexOf("My favorite part"));
  });
}

console.log("── no-card units, escaping, nothing the child must produce ──");
{ const NOCARD = t => ({ unitId: t, title: t, emoji: "🪨", learning: [], learned: [], next: [], extras: [], activities: [], week: { rows: [{ dn: "Mon", label: "Day 1 — " + t + " walk", chips: ["📚 book"] }], more: 0 } });
  const h = gen(NB, "kidz", [NOCARD("Rock Hunt"), FROGS]).student;
  ok("a unit with days this week and no card is a block too: its list, then a My page box (no Challenge of its own)", cnt(h, 'data-up="1"') === 2 && h.indexOf("Day 1 — Rock Hunt walk") > 0 && cnt(h, "✏️ My page") === 1 && cnt(h, "🎯 Challenge") === 1 && cnt(h, 'data-uw="1"') === 1);
  const X = unit("xx", 'Bad <b>"title"</b> & more', "🐸", 2); X.learning[0].name = "<i>name</i>"; X.learning[0].bio = 'bio <script>alert(1)</script> "q"'; X.learning[0].group = "<u>g</u>"; X.next = [{ name: "<em>next</em>" }];
  const e = gen(NB, "kidz", [X, FROGS]).student, page = e.slice(e.indexOf("Unit Studies — Week"));
  ok("titles, names, groups, stories and coming-up names are escaped", page.indexOf("<b>\"title\"") < 0 && page.indexOf("<i>name") < 0 && page.indexOf("<script>alert") < 0 && page.indexOf("<u>g") < 0 && page.indexOf("<em>next") < 0 &&
    page.indexOf("Bad &lt;b>&quot;title&quot;&lt;/b> &amp; more") > 0 && page.indexOf("&lt;i>name&lt;/i>") > 0 && page.indexOf("&lt;em>next&lt;/em>") > 0);
  const html = UP.html(FROGS, null);
  ok("a block prints only what the old page printed about a card (name, group, story) — every writing line is blank", html.replace(/<[^>]+>/g, "§").split("§").map(s => s.replace(/&nbsp;/g, " ").trim()).filter(Boolean).join("|") ===
    "🐸|Frogs|Unit study|✅ Learned so far:|7  ·|⏭️ Coming up next:|NEXTfra, NEXTfrb|🐸|Frogs card 1|Group fr|STORYfr1 lives near the pond and eats bugs.|🐸|Frogs card 2|Group fr|STORYfr2 lives near the pond and eats bugs.|🎯 Challenge|Tell someone one fact about each. Write your favorite:" &&
    html.indexOf("DONEfr") < 0 && !/<input|<textarea|contenteditable/i.test(html));
}

console.log("── tablet tags ──");
{ const units = [Object.assign({}, FROGS, { days: { tuesday: true } }), Object.assign({}, SNAKES, { days: { thursday: true, tuesday: true } }), ROCKS];
  const tags = h => { const out = [], re = /<div class="page"[^>]*>/g; let m; while ((m = re.exec(h))) { const d = /data-nb-day="([^"]*)"/.exec(m[0]), n = /data-nb-name="([^"]*)"/.exec(m[0]); out.push({ day: d && d[1], name: n && n[1] }); } return out; };
  KIDS.forEach(kid => {
    const on = gen(NB, kid, units, { nbPageTags: true }).student, off = gen(NB, kid, units).student;
    const sh = tags(on).filter(t => t.name === "📚 Unit studies");
    ok(kid + ": the shared page lists every ticked day of its units, named for them; paper has no tag and is otherwise the same", sh.length === 1 && sh[0].day === "tuesday thursday" && off.indexOf("data-nb-") < 0 &&
      on.replace(/ data-nb-day="[^"]*" data-nb-name="[^"]*"/g, "").replace(/ data-nb-say="[^"]*"/g, "") === off.replace(/ data-nb-say="[^"]*"/g, ""), sh);
  });
  const two = tags(gen(NB, "kidz", [FROGS, ROCKS], { nbPageTags: true }).student).filter(t => /Frogs/.test(t.name || ""));
  ok("two units on a page → named for both; no day ticked → week", two.length === 1 && two[0].name === "🐸 Frogs + 💎 Rocks" && two[0].day === "week", two);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

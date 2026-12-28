// 🧠 🎨 NBLIB_BB — Brain Breaks and the Creative page in the 📚 library notebooks (Andrew 2026-12-15: "yes" to the new-kid fix order,
// step 5 "Add Brain Breaks and the Creative page"). Run: node test_nblib_bb.js
//  (a) the marks: one NBLIB_BB block after NBLIB_MP, two marked hook-up lines in generateLibrary; no DOM, no Firebase, no window; no
//      child's, family's or mascot's word in the block's code; index.html is not touched by it
//  (b) notebooks.js, this tree vs the tree with the block taken back out (test_fixtures/nb_bb_out.js, no git): every built-in
//      notebook (the 4th-grade one among them), the starter and a Pre-K look — byte for byte, paper and tablet; a library notebook
//      with both switches off — byte for byte
//  (c) the library's data: both pages built and suggested on in the four school bands, both a switch on Extra pages
//  (d) a child on each library notebook: a Brain Break after every school day's pages but the last, the Creative page after the
//      last; each switch alone; a one-day week; the tablet tags; the child's name; the parent page holds every answer and the
//      child's pages hold none; the guide lines; no other child's name or theme anywhere
//  (e) the puzzles themselves, 40 weeks: every logic puzzle has exactly one answer and it is the printed one; every listed word
//      is in its word search (across or down) and the other squares hold no vowel; a scramble is the same letters in another
//      order; each sudoku is a real one; the code reads back; no riddle twice in a week; a new week is a new page; same week
//      twice = the same page
//  (f) a picked look paints the two pages
//  (g) page fit (8.5 × 11 in, nothing past the page body) in headless Chromium when Playwright is installed, else skipped
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const BBO = require("./test_fixtures/nb_bb_out.js");
const SRC = require("./test_fixtures/el_plain_out.js").nb(rd("notebooks.js"))   /* 📓 ELPLAIN (2026-12-28, test_el_plain.js), the 4th-grade notebook's plain words, is newer: taken out first */, IX = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const THEME = /snake|serpent|reptile|transformer|autobot|unicorn|\bdino|dinosaur|🐍|🦄|🤖|🦕|🚜/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// ── (a) the marks ───────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const B0 = SRC.indexOf("  // NBLIB_BB_START"), B1 = SRC.indexOf("  // NBLIB_BB_END\n");
ok("one NBLIB_BB block, right after NBLIB_MP", B0 === SRC.indexOf("  // NBLIB_MP_END\n") + "  // NBLIB_MP_END\n".length && B1 > B0 && SRC.split("NBLIB_BB_START").length === 2 && SRC.split("NBLIB_BB_END").length === 2);
const BLK = SRC.slice(B0, B1), BC = code(BLK);
ok("the block says whose ask it is and the day", /Andrew 2026-12-15/.test(BLK) && /step 5/.test(BLK) && /Brain Breaks and the Creative page/.test(BLK));
const hooks = SRC.split("\n").filter((l) => /\/\/ 🧠 NBLIB_BB/.test(l));
ok("two marked hook-up lines, both guarded with typeof", hooks.length === 2 && /typeof lbBbDay === "function"/.test(hooks[0]) && /typeof lbBbAnswers === "function"/.test(hooks[1]));
ok("both hook-ups are inside generateLibrary", hooks.every((l) => { const i = SRC.indexOf(l); return i > SRC.indexOf("  function generateLibrary(ctx, band) {") && i < SRC.indexOf("  function nbLibGen(t) {"); }));
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\.\w/i.test(BC));
ok("no child's or family's name in the block's code", !NAMES.test(BC), (BC.match(NAMES) || [])[0]);
ok("no mascot or theme word in the block's code", !THEME.test(BC), (BC.match(THEME) || [])[0]);
ok("the block writes nothing and asks nothing of the app", !/\.set\(|\.update\(|\.remove\(|localStorage|fetch\(/.test(BC));
ok("index.html has no word of it; no 🔀 in index.html", !/NBLIB_BB|lbBbDay/.test(IX) && IX.indexOf("\u{1F500}") < 0);
ok("it is in the notebook notes", /## NBLIB_BB/.test(rd("NOTES_notebook_hub_blocks.md")));

// ── the baseline: this tree with the block taken back out ──────────────────────────────────────────
const BASE = BBO.nb(SRC);
ok("the baseline holds nothing of it", !/NBLIB_BB|lbBbDay|lbBbAnswers|bbBreak/.test(BASE) && BASE.length < SRC.length);
const HOOK = "_internal: {", T_HOOK = HOOK + " bbBreak: bbBreak, bbWordSearch: bbWordSearch, bbSudoku: bbSudoku, bbCode: bbCode, bbRiddles: bbRiddles, bbScramble: bbScramble, lnRng: lnRng, BB_LOGIC: BB_LOGIC, BB_WORDS: BB_WORDS, BB_CODES: BB_CODES, BB_RIDDLES: BB_RIDDLES, BB_STORY: BB_STORY, BB_IMAGINE: BB_IMAGINE,";
const load = (s, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const TYPES = { zara: "g4", ben: "lib12", cam: "lib34", dot: "lib56", sam: "lib78" };
const NB = load(SRC.replace(HOOK, T_HOOK), TYPES), OLD = load(BASE, TYPES), I = NB._internal;

// ── fixtures ──────────────────────────────────────────────────────────────────────────────────────
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📝 Spelling — List 9", "📓 Closing Notebook"];
const tasksFor = (kid, dates) => [].concat.apply([], Object.keys(dates).map((d) => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":10 AM" }))));
const ctxFor = (kid, name, grade, extra, dates) => Object.assign({ nbKidName: kid.charAt(0).toUpperCase() + kid.slice(1), kidName: name, grade: grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, dates || DATES), tasks: tasksFor(kid, dates || DATES) }, extraPages: {} }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J(Object.keys(o).filter((k) => k !== "student" && k !== "parent").sort().map((k) => [k, o[k]])) : "null");
const labels = (h) => (String(h).match(/<div class="page-label">[^<]*/g) || []).map((x) => x.slice(24));
const pageOf = (h, label) => { const a = h.indexOf('<div class="page-label">' + label + "</div>"); if (a < 0) return ""; const b = h.indexOf('<div class="page-label">', a + 10); return h.slice(a, b < 0 ? h.indexOf("</body>") : b); };
const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
const KIDS = [["ben", "Benno", "2nd Grade", "1-2"], ["cam", "Camila", "4th Grade", "3-4"], ["dot", "Dorothea", "5th Grade", "5-6"], ["sam", "Samira", "7th Grade", "7-8"]];
const OFF = { brainBreaks: { on: false }, creative: { on: false } };
const DAYS = Object.keys(DATES), cap = (d) => d.charAt(0).toUpperCase() + d.slice(1);

// ── (b) byte for byte ─────────────────────────────────────────────────────────────────────────────
console.log("(b) everything that printed before prints the same");
const BUILT = Object.keys(NB.GENERATORS);
const CASES = BUILT.map((k) => [k, {}]).concat([["zed", {}], ["zed", { notebookTheme: "shark" }]]);   // (the 🤖 4th grade for another child: test_nbtype_words.js)
for (const [kid, extra] of CASES) for (const tab of [false, true]) {
  const c = () => ctxFor(kid, "", "", Object.assign({ nbPageTags: tab }, extra));
  let a, b; try { a = both(NB.generate(kid, c())); } catch (e) { a = "THROW " + e.message; } try { b = both(OLD.generate(kid, c())); } catch (e) { b = "THROW2 " + e.message; }
  ok(kid + (Object.keys(extra).length ? " " + J(extra) : "") + (tab ? " (tablet)" : " (paper)") + ": byte for byte", a === b && !/^THROW/.test(a), [a.length, b.length]);
}
for (const [kid, name, grade] of KIDS) for (const tab of [false, true]) {
  const c = () => ctxFor(kid, name, grade, { nbPageTags: tab, extraPages: JSON.parse(J(OFF)) });
  ok(kid + " with both switches off" + (tab ? " (tablet)" : " (paper)") + ": byte for byte the notebook as it was", both(NB.generate(kid, c())) === both(OLD.generate(kid, c())));
}
for (const kid of BUILT.concat(["zed", "zara"])) ok(kid + ": the Extra pages list is unchanged", J(NB.notebookOptions(kid, {}).extraPages) === J(OLD.notebookOptions(kid, {}).extraPages));

// ── (c) the library's data ───────────────────────────────────────────────────────────────────────
console.log("(c) the page library");
const PL = NB.pageLibrary, SCHOOL = ["1-2", "3-4", "5-6", "7-8"];
for (const key of ["brainBreaks", "creative"]) {
  const p = PL.pages.find((x) => x.key === key);
  ok(key + ": one entry, a switch, built and suggested on in the four school bands", PL.pages.filter((x) => x.key === key).length === 1 && p.xp === true && SCHOOL.every((b) => p.lib.indexOf(b) >= 0 && p.on.indexOf(b) >= 0 && p.fits.indexOf(b) >= 0));
  ok(key + ": the bands it was suggested on for before are still there", OLD.pageLibrary.pages.find((x) => x.key === key).on.every((b) => p.on.indexOf(b) >= 0));
}
for (const [kid, , , band] of KIDS) {
  const xp = NB.notebookOptions(kid, {}).extraPages.map((p) => p.key), was = OLD.notebookOptions(kid, {}).extraPages.map((p) => p.key);
  ok(kid + " (" + band + "): Extra pages offers 🧠 Brain Breaks and 🎨 Creative page, and everything it offered before in the same order", xp.indexOf("brainBreaks") >= 0 && xp.indexOf("creative") >= 0 && J(xp.filter((k) => k !== "brainBreaks" && k !== "creative")) === J(was), xp);
  const row = PL.pagesFor(band).filter((p) => p.key === "brainBreaks" || p.key === "creative");
  ok(kid + ": pagesFor says built, on, switchable", row.length === 2 && row.every((p) => p.built && p.on && p.xp));
}

// ── (d) a child on each library notebook ─────────────────────────────────────────────────────────
console.log("(d) a child on each library notebook");
const ANS = {};
for (const [kid, name, grade, band] of KIDS) {
  const o = NB.generate(kid, ctxFor(kid, name, grade)), was = OLD.generate(kid, ctxFor(kid, name, grade)), L = labels(o.student), L0 = labels(was.student);
  const mine = L.filter((l) => / — (Brain break|Creative page)$/.test(l));
  // PAGETHINK (2026-12-27): 3rd grade and up get two a week, Tuesday and Wednesday in week 16, Monday and Thursday in week 17
  const BI = band === "1-2" ? [0, 1, 2, 3] : [1, 2], BD = BI.map((i) => DAYS[i]), BN = band === "1-2" ? BI : [0, 3], tag = (i) => band === "1-2" ? "Challenge " + (i + 1) + " · after " + cap(DAYS[i]) : "After " + cap(DAYS[i]);
  ok(kid + ": its Brain Breaks and the Creative page (Fri), nothing else new", J(mine) === J(BD.map((d) => cap(d) + " — Brain break").concat(["Friday — Creative page"])) && J(L.filter((l) => mine.indexOf(l) < 0)) === J(L0), mine);
  ok(kid + ": each comes after its own day's pages and before the next day's daily page", DAYS.every((d, i) => { if (i < 4 && BI.indexOf(i) < 0) return true; const at = L.indexOf(cap(d) + (i < 4 ? " — Brain break" : " — Creative page")); return at > L.indexOf(cap(d) + " — Daily page") && (i === 4 ? at < L.indexOf("End of week — Week 16") : at === L.indexOf(cap(DAYS[i + 1]) + " — Daily page") - 1); }));
  const bbPages = BD.map((d) => pageOf(o.student, cap(d) + " — Brain break")), cr = pageOf(o.student, "Friday — Creative page");
  ok(kid + ": every one is a whole page in the library look with the child's name and grade", bbPages.concat([cr]).every((p) => (p.match(/<div class="page">/g) || []).length === 1 && p.indexOf(name + "’s notebook · " + grade) > 0 && /class="body lb-b"/.test(p)));
  ok(kid + ": 1st–2nd's are numbered 1–4; from 3rd grade each says it is just for fun", bbPages.every((p, i) => band === "1-2" ? p.indexOf("Challenge " + (i + 1)) > 0 : p.indexOf("Just for fun, skip any time") > 0 && !/Challenge \d/.test(p)));
  ok(kid + ": no other child's name, no mascot", !NAMES.test(text(bbPages.join("") + cr)) && !THEME.test(bbPages.join("") + cr), (text(bbPages.join("") + cr).match(NAMES) || (bbPages.join("") + cr).match(THEME) || [])[0]);
  ok(kid + ": no unfilled colour token, no 'undefined' / 'NaN' on the pages", !/\{\{\w+:|undefined|NaN/.test(bbPages.join("") + cr));
  // the answers
  const key = pageOf(o.parent, "Brain Breaks — answers — Week 16");
  ok(kid + ": the parent copy gains one page, the answers; every other parent page but the guide is as it was", labels(o.parent).length === labels(was.parent).length + 1 && key.length > 0 && /Parent guide · Not for the child/.test(key));
  const ans = BI.map((i) => I.bbBreak(band, 16, i).ans); ANS[kid] = ans;
  ok(kid + ": the answers page names each challenge and holds each answer", ans.every((list, i) => key.indexOf(tag(BI[i])) > 0 && list.every((a) => key.indexOf("<b>" + a[0] + ":</b> " + a[1]) > 0)));
  const flat = [].concat.apply([], ans.map((list, i) => list.filter((a) => !/^(Sudoku|What comes next|Connect the dots|Mirror)$/.test(a[0])).map((a) => [i, a])));
  const leaks = flat.filter(([i, a]) => text(a[1]).split(" · ").some((bit) => bit.trim().length > 3 && text(bbPages[i]).toLowerCase().indexOf(bit.trim().toLowerCase()) >= 0));
  ok(kid + ": no riddle, code, logic or unscramble answer is printed on the child's page", flat.length > 0 === (band !== "1-2") && leaks.length === 0, leaks.slice(0, 2));
  ok(kid + ": 'Answer' is not a word on the child's pages", !/answer/i.test(text(bbPages.join(""))));
  const guide = pageOf(o.parent, "Parent guide — Week 16");
  ok(kid + ": the guide has a Brain Breaks line and a Creative page line", (band === "1-2" ? /Brain Breaks — 4 puzzle pages, one after each school day but the last/ : /Brain Breaks — 2 puzzle pages, just for fun, so skip any of them/).test(guide) && /Creative page — after the last school day/.test(guide));
  // each switch alone
  const noBb = NB.generate(kid, ctxFor(kid, name, grade, { extraPages: { brainBreaks: { on: false } } })), noCr = NB.generate(kid, ctxFor(kid, name, grade, { extraPages: { creative: { on: false } } }));
  ok(kid + ": Brain Breaks off → none print, no answers page, the Creative page stays", !/Brain break/.test(labels(noBb.student).join("|")) && /Friday — Creative page/.test(labels(noBb.student).join("|")) && !/Brain Breaks — answers/.test(noBb.parent) && !/Brain Breaks — \d/.test(noBb.parent));
  ok(kid + ": Creative page off → it does not print, the Brain Breaks and their answers stay", !/Creative page/.test(labels(noCr.student).join("|")) && labels(noCr.student).filter((l) => /Brain break/.test(l)).length === BI.length && /Brain Breaks — answers/.test(noCr.parent) && !/Creative page — after/.test(noCr.parent));
  // a one-day week, a three-day week
  const one = NB.generate(kid, ctxFor(kid, name, grade, {}, { wednesday: DATES.wednesday })), three = NB.generate(kid, ctxFor(kid, name, grade, {}, { monday: DATES.monday, wednesday: DATES.wednesday, thursday: DATES.thursday }));
  ok(kid + ": a one-day week → the Creative page only, no answers page", J(labels(one.student).filter((l) => /Brain break|Creative/.test(l))) === '["Wednesday — Creative page"]' && !/Brain Breaks/.test(one.parent));
  ok(kid + ": a three-day week → two Brain Breaks, then the Creative page after the last day", J(labels(three.student).filter((l) => /Brain break|Creative/.test(l))) === '["Monday — Brain break","Wednesday — Brain break","Thursday — Creative page"]' && /Brain Breaks — 2 puzzle pages/.test(three.parent));
  // the tablet
  const tab = NB.generate(kid, ctxFor(kid, name, grade, { nbPageTags: true }));
  ok(kid + ": tablet tags — each Brain Break is its day's, named 'Brain break'; the Creative page is the last day's", BD.every((d) => new RegExp('<div class="page" data-nb-day="' + d + '" data-nb-name="Brain break">').test(pageOf(tab.student, cap(d) + " — Brain break"))) && /<div class="page" data-nb-day="friday" data-nb-name="Creative page">/.test(pageOf(tab.student, "Friday — Creative page")));
  ok(kid + ": tablet tags change nothing else", tab.student.replace(/ data-nb-day="[^"]*" data-nb-name="[^"]*"/g, "") === o.student);
  ok(kid + ": the same week twice is the same notebook", both(NB.generate(kid, ctxFor(kid, name, grade))) === both(o));
  const next = NB.generate(kid, ctxFor(kid, name, grade, { weekNum: "week17" }));
  ok(kid + ": next week's Brain Breaks and Creative page are new ones (1st–2nd's Make a Creature is the one page that stays)", BN.every((i, k) => { const p = pageOf(next.student, cap(DAYS[i]) + " — Brain break"); return p.length > 0 && ((band === "1-2" && i === 1) || p.replace(/Week 17/g, "Week 16") !== bbPages[k]); }) && pageOf(next.student, "Friday — Creative page").replace(/Week 17/g, "Week 16") !== cr);
}
ok("the name is escaped", pageOf(NB.generate("ben", ctxFor("ben", "A<b>&", "2nd Grade")).student, "Friday — Creative page").indexOf("Way to go, A&lt;b&gt;&amp;!") > 0);
ok("1st–2nd: the four kinds in turn (dots, creature, mirror + patterns, maze)", J(DAYS.slice(0, 4).map((d, i) => I.bbBreak("1-2", 16, i).title)) === '["Brain Break","Make a Creature","Mirror & Patterns","Maze Time"]' && /class="bb-dots"/.test(I.bbBreak("1-2", 16, 0).body) && /class="bb-mirror"/.test(I.bbBreak("1-2", 16, 2).body) && /class="bb-maze"/.test(I.bbBreak("1-2", 16, 3).body));
ok("3rd–4th: word search, unscramble, riddles, would you rather, design it, a move break on every page", [0, 1, 2, 3].every((i) => { const b = I.bbBreak("3-4", 16, i).body; return /class="bb-ws"/.test(b) && /Unscramble/.test(b) && /Riddles/.test(b) && /Would you rather/.test(b) && /Design it/.test(b) && /Move break/.test(b); }));
ok("5th–8th: maze · sudoku · secret code · logic puzzles in turn, in both bands", ["5-6", "7-8"].every((b) => /class="bb-maze"/.test(I.bbBreak(b, 16, 0).body) && /class="bb-sudoku"/.test(I.bbBreak(b, 16, 1).body) && /Secret code/.test(I.bbBreak(b, 16, 2).body) && (I.bbBreak(b, 16, 3).body.match(/class="bb-logic"/g) || []).length === 2));

// ── (e) the puzzles themselves ───────────────────────────────────────────────────────────────────
console.log("(e) the puzzles");
function perms(a) { return a.length <= 1 ? [a] : [].concat.apply([], a.map((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map((p) => [x].concat(p)))); }
I.BB_LOGIC.forEach((p, n) => {
  const fits = perms(p.cols).filter((perm) => p.k.every(([t, r, c]) => (perm[p.rows.indexOf(r)] === c) === (t === "is")));
  ok("logic puzzle " + (n + 1) + ": square, one clue line per printed clue group, exactly one answer fits and it is the printed one", p.rows.length === p.cols.length && p.k.every(([t, r, c]) => /^(is|not)$/.test(t) && p.rows.indexOf(r) >= 0 && p.cols.indexOf(c) >= 0) &&
    fits.length === 1 && p.rows.every((r, i) => p.ans[r] === fits[0][i]) && p.clues.length >= 2 && !NAMES.test(J(p)), fits.length);
});
let wsBad = [], scrBad = [], suBad = [], codeBad = [], ridBad = [], seqBad = [];
const VOWEL = /[AEIOU]/;
for (let wn = 1; wn <= 40; wn++) {
  const seen = {};
  for (let pos = 0; pos < 4; pos++) {
    const seed = wn * 100 + pos;
    for (const set of I.BB_WORDS) {
      const w = I.bbWordSearch(seed, set[1].slice(0, 5)), g = w.grid, placed = {};
      const lines = g.map((r) => r.map((c) => c || "#").join("")).concat(g[0].map((_, x) => g.map((r) => r[x] || "#").join("")));
      if (w.words.length !== 5 || !w.words.every((word) => lines.some((l) => l.indexOf(word) >= 0))) wsBad.push([wn, pos, set[0]]);
      const cells = (w.html.match(/margin:-0\.5px;">([A-Z])</g) || []).map((m) => m.slice(-2, -1));
      if (cells.length !== 100) wsBad.push([wn, pos, "cells", cells.length]);
      g.forEach((r, y) => r.forEach((c, x) => { if (!c && VOWEL.test(cells[y * 10 + x])) wsBad.push([wn, pos, "vowel"]); if (c && cells[y * 10 + x] !== c) wsBad.push([wn, pos, "cell"]); }));
    }
    const r = I.lnRng(seed);
    for (const set of I.BB_WORDS) for (const word of set[1]) { const s = I.bbScramble(r, word); if (s === word || s.split("").sort().join("") !== word.split("").sort().join("")) scrBad.push([word, s]); }
    const su = I.bbSudoku(seed, 30), sol = su.ans.map((l) => l.replace(/[^1-6]/g, "").split("").map(Number));
    const okSet = (a) => a.slice().sort().join("") === "123456", given = (su.html.match(/">(\d|&nbsp;)<\/td>/g) || []).map((m) => (/\d/.test(m) ? +m.match(/\d/)[0] : 0));
    const boxes = [0, 2, 4].map((y) => [0, 3].map((x) => [sol[y][x], sol[y][x + 1], sol[y][x + 2], sol[y + 1][x], sol[y + 1][x + 1], sol[y + 1][x + 2]]));
    if (sol.length !== 6 || !sol.every(okSet) || ![0, 1, 2, 3, 4, 5].every((x) => okSet(sol.map((row) => row[x]))) || ![].concat.apply([], boxes).every(okSet) || given.length !== 36 || !given.every((v, i) => !v || v === sol[Math.floor(i / 6)][i % 6]) || given.filter(Boolean).length < 10) suBad.push(seed);
    const cd = I.bbCode(seed), shift = (seed % 11) + 3, enc = (text(cd.html).match(/message: ([A-Z ]+)/) || [])[1] || "";
    const dec = enc.trim().split("").map((ch) => (ch === " " ? " " : String.fromCharCode((ch.charCodeAt(0) - 65 - shift + 26) % 26 + 65))).join("");
    if (I.BB_CODES.indexOf(dec) < 0 || dec.toLowerCase() !== cd.ans[0].toLowerCase() || text(cd.html).indexOf(dec) >= 0) codeBad.push([seed, dec]);
    const rid = I.bbRiddles(wn, pos, 3, 22); rid.ans.forEach((a, i) => { const q = I.BB_RIDDLES.find((x) => x[1] === a && rid.html.indexOf(x[0].replace(/&/g, "&amp;")) >= 0); if (!q) ridBad.push([wn, pos, a]); });
    (rid.html.match(/line-height:1\.45;">[^<]+/g) || []).forEach((q) => { if (seen[q]) ridBad.push([wn, pos, "twice"]); seen[q] = 1; });
    const b0 = I.bbBreak("7-8", wn, pos), sq = b0.ans.find((a) => a[0] === "What comes next");
    if (pos !== 3 && (!sq || sq[1].split(" · ").length !== 4 || !sq[1].split(" · ").every((v) => /^\d+$/.test(v)) || (b0.body.match(/border:1\.5px dashed [^;]+;background:#fff;">&nbsp;<\/span>/g) || []).length !== 4)) seqBad.push([wn, pos, sq]);
  }
}
ok("40 weeks: every listed word is in its word search, across or down; 100 squares; the other squares hold no vowel", wsBad.length === 0, wsBad.slice(0, 3));
ok("40 weeks: a scrambled word is the same letters in another order", scrBad.length === 0, scrBad.slice(0, 3));
ok("40 weeks: each sudoku's answer is a real 6×6 solution and the printed digits agree with it", suBad.length === 0, suBad.slice(0, 3));
ok("40 weeks: the secret code reads back to a message on the list, which is not printed on the page", codeBad.length === 0, codeBad.slice(0, 3));
ok("40 weeks: each riddle's answer is its own; no riddle twice in one week", ridBad.length === 0, ridBad.slice(0, 3));
ok("40 weeks: four number rows, four answers, four empty boxes", seqBad.length === 0, seqBad.slice(0, 2));
ok("the riddle list is the 6th-grade notebook's without its mascot's; every list is plain", I.BB_RIDDLES.length >= 20 && !THEME.test(J([I.BB_RIDDLES, I.BB_CODES, I.BB_WORDS, I.BB_STORY, I.BB_IMAGINE])) && !NAMES.test(J([I.BB_RIDDLES, I.BB_CODES, I.BB_WORDS, I.BB_STORY, I.BB_IMAGINE])));
ok("word-search words: capitals only, 3–7 letters, six to a set", I.BB_WORDS.every((s) => s[1].length === 6 && s[1].every((w) => /^[A-Z]{3,7}$/.test(w))));

// ── (f) a picked look paints the two pages ─────────────────────────────────────────────────────────
console.log("(f) looks");
{
  const plain = NB.generate("sam", ctxFor("sam", "Samira", "7th Grade")), navy = NB.generate("sam", ctxFor("sam", "Samira", "7th Grade", { notebookTheme: "lb-navy" }));
  const p0 = pageOf(plain.student, "Tuesday — Brain break"), p1 = pageOf(navy.student, "Tuesday — Brain break"), c1 = pageOf(navy.student, "Friday — Creative page");
  ok("📚 Plain: the pages wear the starter's teal", /#0f766e/.test(p0));
  ok("⚓ Navy: the Brain Break and the Creative page wear the look's colours and none of the plain look's", p1 !== p0 && !/#0f766e|#1e293b|#cbd5e1/.test(p1 + c1) && /#0369a1/.test(p1) && /#0369a1/.test(c1));
  ok("⚓ Navy: the answers page too", !/#0f766e/.test(pageOf(navy.parent, "Brain Breaks — answers — Week 16")));
}

// ── (g) page fit ───────────────────────────────────────────────────────────────────────────────────
(async () => {
  console.log("(g) page fit");
  let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
  if (!pw) console.log("  (Playwright is not installed here — page fit skipped)");
  else {
    let br = null; try { br = await pw.chromium.launch(); } catch (e) { br = null; console.log("  (no Chromium to launch here — page fit skipped)"); }
    if (br) {
      const pg = await br.newPage({ viewport: { width: 900, height: 1200 } }), bad = [];
      let n = 0;
      for (const [kid, name, grade] of KIDS) for (const wk of [1, 2, 3, 4, 5, 6, 7, 8, 16, 33]) {
        const o = NB.generate(kid, ctxFor(kid, name + " Longername-Hyphenated", grade, { weekNum: "week" + wk }));
        for (const html of [o.student, o.parent]) {
          await pg.setContent(html, { waitUntil: "domcontentloaded" });
          const res = await pg.evaluate(() => [...document.querySelectorAll(".page-label")].filter((l) => /Brain break|Creative page|Brain Breaks/.test(l.textContent)).map((l) => {
            const p = l.nextElementSibling, body = p.querySelector(".body"), pr = p.getBoundingClientRect(), br2 = body.getBoundingClientRect(); let over = 0;
            body.querySelectorAll("*").forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && r.height) over = Math.max(over, r.bottom - br2.bottom, r.right - br2.right, br2.left - r.left); });
            p.querySelectorAll("div").forEach((e) => { if (getComputedStyle(e).overflow === "hidden" && e.scrollHeight > e.clientHeight + 1) over = Math.max(over, e.scrollHeight - e.clientHeight); });
            return [l.textContent, Math.round(pr.width), Math.round(pr.height), Math.round(over), body.scrollHeight - body.clientHeight];
          }));
          res.forEach((r) => { n++; if (r[1] !== 816 || r[2] !== 1056 || r[3] > 1 || r[4] > 1) bad.push([kid, wk].concat(r)); });
        }
      }
      await br.close();
      ok(n + " pages (four bands × ten weeks, a long name): each is 8.5 × 11 in and nothing runs past the page body", n === 4 * 10 * 6 && bad.length === 0, bad.slice(0, 4));
    }
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

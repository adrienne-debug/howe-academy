// ✍️ NBCURSIVE — the Cursive path, a notebook-only pathway (Andrew 2026-12-24: "send out tons of sessions and get all the things
// built and done", on the 3rd–4th readiness report's "Missing subjects" list; "we use the handwritting without tears currciulum
// for all writing just for guidance on that"). Run: node test_nb_cursive.js   (page fit: uses Playwright's Chromium when it can, else skips)
//  (a) the marks: one NBCURSIVE block in notebooks.js (+ its call in generate and its export line) and one in index.html (no
//      other line); no kid / family name; writes only one field of notebookSettings/<kid>/cursivePath, Mom only, through
//      db && !_dryRun(); no 🔀; the font's licence travels with it
//  (b) off, nothing saved, or no app hook → every notebook byte for byte as before (paper and tablet)
//  (c) the path: 13 steps in the Handwriting Without Tears order, every small letter and capital once, and every join and word
//      made only of letters the child has had so far
//  (d) the pages: one for each school day, a letter a day then review days, letters shared on a short week, the copy step's
//      date / line / name, the parent page, the tablet's day tags, the app hook
//  (e) the Notebook tab card's code in a sandbox: Mom-only, one field per write, step bounds, ➡ Next step, dry run, the hook
//  (f) the control chain takes it out of index.html (test_fixtures/nb_cursive_out.js)
//  (g) page fit: no Cursive page runs off its sheet and no model runs off its line
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = require("./test_fixtures/setup_survey_out.js").out(rd("index.html"));   // 🧭 SETUPSURVEY (2026-12-26, SVYWRITE) starts this path through its doors, so it names them: taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "").replace(/'HoweCursive'|data-cu|Howe Upright Cursive/g, "");
const count = (s, x) => s.split(x).length - 1;

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const nS = "  // NBCURSIVE_START", nE = "  // NBCURSIVE_END\n", nA = SRC.indexOf(nS), nB = SRC.indexOf(nE);
ok("notebooks.js: one NBCURSIVE block, after generate()", nA > 0 && nB > nA && count(SRC, "NBCURSIVE_START") === 1 && SRC.lastIndexOf("  function generate(kid, ctx) {", nA) > 0);
const NBLK = SRC.slice(nA, nB + nE.length);
const nbMarked = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => /NBCURSIVE/.test(l));
ok("two marked lines outside it: the call in generate (after the About Me path) and the export", nbMarked.length === 2 && /out = amAppend\(kid, ctx, out\);[^\n]*\n(?:    out = wrAppend\(kid, ctx, out\);[^\n]*\n)?    if \(typeof cuAppend === "function"\) out = cuAppend\(kid, ctx, out\);/.test(SRC) && /cursivePath: CU_PATH,/.test(nbMarked.join("\n")), nbMarked);
const BASE = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => !/NBCURSIVE/.test(l)).join("\n");
ok("cut out, notebooks.js has no trace of it", !/cuAppend|CU_PATH|CU_STEPS|haCursivePathOf|HoweCursive/.test(BASE));
ok("the block dates Andrew's words", /2026-12-24/.test(NBLK) && /Handwriting Without Tears/.test(NBLK));
ok("no kid or family name in the block's code", !NAMES.test(code(NBLK.replace(/var CU_FONT_B64 = "[^"]*";/, ""))));
ok("notebooks.js block: no DOM, no Firebase, reads the app only through window.haCursivePathOf", !/db\.ref|firebase|document\.|getElementById/i.test(code(NBLK)) && (code(NBLK).match(/window\.[A-Za-z]+/g) || []).every((w) => w === "window.haCursivePathOf"));
const font = (NBLK.match(/var CU_FONT_B64 = "([^"]*)";/) || [])[1] || "";
ok("the letters' font is held in the file (a woff2), and the drawings and how it is built are in fonts/cursive/", Buffer.from(font, "base64").slice(0, 4).toString() === "wOF2" && font.length > 8000 && font.length < 60000 &&
  /our own/.test(rd("fonts/cursive/README.md")) && fs.existsSync(path.join(__dirname, "fonts/cursive/letters.py")) && fs.existsSync(path.join(__dirname, "fonts/cursive/build.py")));
// her words 2026-12-24 ("look up the rules from hand writing without tears to formulate the letters"): the drawings keep the rules
{
  const LP = rd("fonts/cursive/letters.py"), BP = rd("fonts/cursive/build.py");
  ok("our own letters: the capitals that join are the program's list, and o w b v end high", /CAP_JOIN = "ACEJKLMNQRUYZ"/.test(LP) && /HIGH_END = "owbv"/.test(LP));
  ok("our own letters: all 26 small letters and 26 capitals are drawn", "abcdefghijklmnopqrstuvwxyz".split("").every((c) => new RegExp('^ "' + c + '": \\(', "m").test(LP)) && "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").every((c) => new RegExp('^ "' + c + '": \\(', "m").test(LP)));
  ok("our own letters: base-line letters start on the base line and travel away along it", /return \("M 0 0 C/.test(LP) && /L \{x\+24\} 0"/.test(LP) && !/ 18"/.test(LP));
  ok("our own letters: every small letter has a form for after a base-line letter and after a high letter", /\.low/.test(BP) && /\.high/.test(BP) && /feature calt/.test(BP));
  ok("the old open-licence font files are gone with the font", !fs.existsSync(path.join(__dirname, "fonts/cursive/OFL.txt")) && !fs.existsSync(path.join(__dirname, "fonts/cursive/build_upright.py")));
  ok("the tips match the letters: c starts like a print c, h and k have no loop", /like a print c/.test(NBLK) && !/"Loop up to the top, come straight down/.test(NBLK) && !/Playwrite/.test(NBLK));
}
const iS = "// NBCURSIVE_START", iE = "// NBCURSIVE_END\n", iA = IX.indexOf(iS), iB = IX.indexOf(iE);
ok("index.html: one NBCURSIVE block", iA > 0 && iB > iA && count(IX, "NBCURSIVE_START") === 1);
const IBLK = IX.slice(iA, iB + iE.length);
ok("index.html block: no kid or family name", !NAMES.test(code(IBLK)));
const refs = IBLK.match(/db\.ref\([^)]*\)/g) || [];
ok("index.html block: one Firebase path, a single field of notebookSettings/<kid>/cursivePath", J(refs) === J(['db.ref("notebookSettings/"+kid+"/cursivePath/"+field)']) && /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\)\{ const r=db\.ref/.test(IBLK) && /if\(!momHere\(\)\|\|!kid\|\|\["on","step"\]\.indexOf\(field\)<0\) return false;/.test(IBLK));
const ixMarked = (IX.slice(0, iA) + IX.slice(iB + iE.length)).split("\n").filter((l) => /NBCURSIVE|nbCursive/.test(l));
ok("no line outside it changed: the card rides under the Ladders card by wrapping its builder", ixMarked.length === 0 && /if\(typeof nbLadderCardHtml==="function"\)\{ const nbCursiveLad0=nbLadderCardHtml; nbLadderCardHtml=function\(kid\)\{ return nbCursiveLad0\(kid\)\+nbCursiveCardHtml\(kid\); \}; \}/.test(IBLK) && IX.indexOf("function nbLadderCardHtml(kid){") > 0 && (IX.indexOf("// NB_CUSTOM_END\n// NBCURSIVE_START") > 0 || IX.indexOf("// NB_CUSTOM_END\n// WRITEPATH_START") > 0 && IX.indexOf("// WRITEPATH_END\n// NBCURSIVE_START") > 0) && !/nbAmPath|NBAMPATH/.test(IBLK), ixMarked.length);
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── loading ────────────────────────────────────────────────────────────────────────────────────────────────
const TYPES = { ben: "lib12", sam: "lib78", zara: "g4", tess: "lib34" };
const load = (s, hook) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; if (hook) w.haCursivePathOf = hook; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const daysOf = (n) => { const d = {}; Object.keys(DATES).slice(0, n).forEach((k) => { d[k] = DATES[k]; }); return d; };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: {} }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.reasoningLadderCursor, o.warnings]) : "null");
const gen = (N, kid, extra) => { try { return both(N.generate(kid, ctxFor(kid, extra))); } catch (e) { return "THROW " + e.message; } };

// ── (b) off = before ──────────────────────────────────────────────────────────────────────────────────────
console.log("(b) off, nothing saved, or no hook → byte for byte");
const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "ben", "sam", "zara", "tess"]);
for (const kid of KIDS) for (const extra of [{}, { cursivePath: { on: false, step: 3 } }, { cursivePath: null }, { nbPageTags: true }]) {
  const a = gen(NB, kid, extra), b = gen(OLD, kid, extra);
  ok(kid + " " + J(extra) + ": as before", a === b && !/^THROW/.test(a), [a.length, b.length]);
}
const OFFHOOK = load(SRC, () => null);
ok("a hook that says off → as before", ["ben", "lucy", "zed"].every((k) => gen(OFFHOOK, k, {}) === gen(OLD, k, {})));

// ── (c) the path ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the path: order, letters, joins and words");
const P = NB.cursivePath;
const dA = NBLK.indexOf("  var CU_STEPS"), dB = NBLK.indexOf("  function cuEsc");
const DATA = (new Function(NBLK.slice(dA, dB) + "; return { CU_STEPS: CU_STEPS, CU_LINES: CU_LINES };"))();
const STEPS = DATA.CU_STEPS;
ok("13 steps, each with a number, a picture and a name", P.steps.length === 13 && STEPS.length === 13 && P.steps.every((s, i) => s.n === i + 1 && s.emoji && s.label && s.key));
ok("small letters first, in the Handwriting Without Tears groups", J(P.steps.slice(0, 8).map((s) => s.letters)) === J(["c a d g", "h t p", "e l f", "u y i j", "k r s", "o w b v", "m n", "x q z"]));
ok("then the small letters together, the three groups of capitals, and a line a day", P.steps[8].key === "small" && P.steps[8].letters === "" &&
  J(P.steps.slice(9, 12).map((s) => s.letters)) === J(["C A O U Y V W X Z", "P B R N M H K", "T F I J D L G S E Q"]) && P.steps[12].key === "copy");
const lower = STEPS.slice(0, 8).map((s) => s.letters.map((l) => l[0]).join("")).join(""), caps = STEPS.slice(9, 12).map((s) => s.letters.map((l) => l[0]).join("")).join("");
ok("every small letter once, every capital once", lower.split("").sort().join("") === "abcdefghijklmnopqrstuvwxyz" && caps.split("").sort().join("") === "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
let had = ""; const badWord = [], thin = [];
STEPS.slice(0, 8).forEach((s) => s.letters.forEach((l) => {
  had += l[0];
  l[2].concat(l[3]).forEach((x) => { if (!/^[a-z]+$/.test(x) || !x.split("").every((c) => had.indexOf(c) >= 0)) badWord.push(l[0] + ":" + x); });
  l[2].forEach((x) => { if (x.indexOf(l[0]) < 0) badWord.push(l[0] + " join without it:" + x); });
  if (!l[1] || l[1].length < 20 || !l[2].length) thin.push(l[0]);
}));
ok("every join and word of a small letter uses only letters had so far (and a join has its own letter)", badWord.length === 0, badWord);
ok("every small letter says how to make it and has a join", thin.length === 0, thin);
const badCap = [];
STEPS.slice(9, 12).forEach((s) => s.letters.forEach((l) => { if (!l[1] || l[3].length < 2) badCap.push(l[0]); l[3].forEach((x) => { if (x.charAt(0) !== l[0] || !/^[A-Z][a-z]+( [A-Z][a-z]+)?$/.test(x)) badCap.push(x); }); }));
ok("every capital says how to make it and has two or more names that start with it", badCap.length === 0, badCap);
ok("capital steps are marked as capitals, small steps are not", STEPS.every((s, i) => !!s.cap === (i >= 9 && i <= 11)));
const mix = STEPS[8].mix;
ok("the small-letters-together step: ten days of joins, words and a phrase, all small letters", mix.length === 10 && mix.every((m) => m.joins.length === 4 && m.words.length === 3 && /^[a-z ]+$/.test(m.line) && m.joins.concat(m.words).every((x) => /^[a-z]+$/.test(x))));
ok("25 lines to copy, each short enough for one line, no two the same", DATA.CU_LINES.length === 25 && DATA.CU_LINES.every((l) => l.length <= 44 && /^[A-Z]/.test(l) && /\.$/.test(l)) && new Set(DATA.CU_LINES).size === 25);
ok("sharing a group over the week: a letter a day then review; a short week shares; no days → one page", J(P.plan(["a", "b", "c", "d"], 5).map((p) => (p.review ? "R" : p.letters.join("")))) === J(["a", "b", "c", "d", "R"]) &&
  J(P.plan(["a", "b"], 5).map((p) => (p.review ? "R" : p.letters.join("")))) === J(["a", "b", "R", "R", "R"]) && J(P.plan(["a", "b", "c", "d"], 3).map((p) => p.letters.join(""))) === J(["ab", "c", "d"]) &&
  J(P.plan("ABCDEFGHIJ".split(""), 3).map((p) => p.letters.join(""))) === J(["ABCD", "EFG", "HIJ"]) && P.plan(["a", "b"], 0).length === 1 && P.plan(["a", "b"], 0)[0].review === true);

// ── (d) the pages ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(d) the pages");
const cuPages = (h) => h.split('<div class="page-label">').slice(1).filter((p) => /data-cu="1"/.test(p)).map((p) => p.replace(/<\/body>[\s\S]*$/, ""));
const run = (kid, extra) => NB.generate(kid, ctxFor(kid, extra));
const rowsOf = (pg) => (pg.match(/<div class="cu-row"[^>]*>(?:<i[^>]*><\/i>)+<span>/g) || []).length;
for (let n = 1; n <= 13; n++) {
  const o = run("tess", { grade: "3rd Grade", cursivePath: { on: true, step: n } }), pgs = cuPages(o.student), key = cuPages(o.parent), st = P.steps[n - 1];
  const plain = run("tess", { grade: "3rd Grade" });
  ok("step " + n + ": a page for each of the 5 school days at the end of the student notebook, one in the parent guide", pgs.length === 5 && key.length === 1 && o.student.lastIndexOf('<div class="page"') === o.student.lastIndexOf('<div class="page" data-cu="1"'));
  ok("step " + n + ": everything before it is the notebook as built", o.student.indexOf(plain.student.slice(plain.student.indexOf("<body"), plain.student.lastIndexOf("</body>")).trim().slice(0, 4000)) >= 0);
  ok("step " + n + ": each page names its day, the step and 'Step " + n + " of 13'", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].every((d, i) => pgs[i].indexOf("Cursive path — " + d) === 0 && pgs[i].indexOf("Step " + n + " of 13") > 0 && pgs[i].indexOf(st.label) > 0 && pgs[i].indexOf(DATES[d.toLowerCase()]) > 0));
  ok("step " + n + ": every page has a model to trace and empty lines to write on", pgs.every((p) => /class="cu-g"/.test(p) && rowsOf(p) >= 2 && /<div class="cu-row"[^>]*><i class="cu-m"><\/i><i class="cu-b"><\/i><\/div>/.test(p)));
  ok("step " + n + ": the parent page says the step, how a day goes and how to move on", /Not for the child/.test(key[0]) && /Next step/.test(key[0]) && /How a day goes/.test(key[0]) && key[0].indexOf("step " + n + " of 13") > 0 && /this week/.test(key[0]));
  ok("step " + n + ": the font and its lines ride along once, in both books", count(o.student, "font-family:'HoweCursive';font-style:normal") === 1 && count(o.parent, "font-family:'HoweCursive';font-style:normal") === 1);
}
const s1 = cuPages(run("tess", { cursivePath: { on: true, step: 1 } }).student);
ok("step 1 (c a d g): Monday c, Tuesday a, Wednesday d, Thursday g, Friday the four together", ["c", "a", "d", "g"].every((l, i) => s1[i].indexOf('<div class="cu-lab">✍️ Letter <span style="text-transform:none;font-size:12px;">' + l + "</span></div>") > 0 && count(s1[i], '<div class="cu-lab">✍️ ') === 1) && /This week’s letters/.test(s1[4]) && !/This week’s letters/.test(s1[0]));
ok("step 1: the day's letter comes with how to make it; c has no words yet, d has dad and add", /Start just under the middle line/.test(s1[0]) && !/✏️ Words/.test(s1[0]) && />dad<span class="cu-sp">/.test(s1[2]) && />add<span class="cu-sp">/.test(s1[2]));
const s2 = cuPages(run("tess", { cursivePath: { on: true, step: 2 } }).student);
ok("step 2 (h t p): three letter days, two review days, and earlier letters kept fresh", [0, 1, 2].every((i) => !/This week’s letters/.test(s2[i])) && [3, 4].every((i) => /This week’s letters/.test(s2[i])) && /🔁 Keep it fresh/.test(s2[0]) && !/🔁 Keep it fresh/.test(s1[0]));
const wordsOn = (pg) => (pg.match(/<span>([A-Za-z ]+)<span class="cu-sp"><\/span><span class="cu-g">\1<\/span>/g) || []).map((m) => /<span>([A-Za-z ]+)</.exec(m)[1]);
let hadBy = ""; const leak = [];
for (let n = 1; n <= 8; n++) {
  hadBy += P.steps[n - 1].letters.replace(/ /g, "");
  for (const wk of ["week16", "week17", "week30"]) cuPages(run("tess", { weekNum: wk, cursivePath: { on: true, step: n } }).student).forEach((pg) => wordsOn(pg).forEach((w) => { if (!w.split("").every((c) => hadBy.indexOf(c) >= 0)) leak.push(n + ":" + w); }));
}
ok("steps 1–8, three different weeks: nothing printed to trace uses a letter the child has not had", leak.length === 0, leak.slice(0, 10));
const wkA = cuPages(run("tess", { weekNum: "week16", cursivePath: { on: true, step: 6 } }).student).join(""), wkB = cuPages(run("tess", { weekNum: "week17", cursivePath: { on: true, step: 6 } }).student).join("");
ok("a second week on the same step brings different words", J(wordsOn(wkA)) !== J(wordsOn(wkB)));
const three = cuPages(run("tess", { weekData: { dates: daysOf(3), tasks: [] }, cursivePath: { on: true, step: 10 } }).student);
ok("a three-day week on the nine capitals: three pages, three capitals each, every one with a name to write", three.length === 3 && three.every((p) => count(p, '<div class="cu-lab">✍️ Capital ') === 3 && /✏️ Words/.test(p)) && /Capital <span[^>]*>C</.test(three[0]) && /Capital <span[^>]*>Z</.test(three[2]));
const noDays = cuPages(run("tess", { weekData: { dates: {}, tasks: [] }, cursivePath: { on: true, step: 3 } }).student);
ok("no school days known: one page for the week", noDays.length === 1 && /Cursive path — Week 16/.test(noDays[0]) && /This week’s letters/.test(noDays[0]));
const cp = cuPages(run("tess", { kidName: "Tess Example", cursivePath: { on: true, step: 13 } }).student);
const lineOf = (pg) => (/📜 Today’s line[^<]*<\/div><div class="cu-row"[^>]*><i class="cu-m"><\/i><i class="cu-b"><\/i><span>([^<]+)<\/span>/.exec(pg) || [])[1];
ok("a line a day: today's date to trace, a line to read and trace, room to copy it, and the child's own name to sign", cp.every((p, i) => p.indexOf(">" + DATES[Object.keys(DATES)[i]] + '<span class="cu-sp">') > 0 && DATA.CU_LINES.indexOf(lineOf(p).replace(/&amp;/g, "&")) >= 0 && /Now copy the line/.test(p) && />Tess Example<span class="cu-sp">/.test(p)));
ok("…a different line each day, and different lines the next week", new Set(cp.map(lineOf)).size === 5 && cuPages(run("tess", { weekNum: "week17", cursivePath: { on: true, step: 13 } }).student).every((p) => cp.map(lineOf).indexOf(lineOf(p)) < 0));
ok("a step out of range → step 1", cuPages(run("tess", { cursivePath: { on: true, step: 99 } }).student)[0].indexOf("Step 1 of 13") > 0);
const tab = run("lucy", { nbPageTags: true, cursivePath: { on: true, step: 2 } }).student;
ok("on the tablet each page belongs to its own day", ["monday", "tuesday", "wednesday", "thursday", "friday"].every((d) => count(tab, '<div class="page" data-nb-day="' + d + '" data-nb-name="✍️ Cursive" data-cu="1"') === 1));
ok("every notebook kind prints it: built-in, starter, Pre-K look, library, 4th grade", KIDS.every((k) => cuPages(run(k, { cursivePath: { on: true, step: 2 } }).student).length === 5) && cuPages(run("zed", { notebookTheme: "shark", cursivePath: { on: true, step: 2 } }).student).length === 5);
ok("with the About Me path on too, it comes after it", (() => { const h = run("ben", { aboutMePath: { on: true, step: 1 }, cursivePath: { on: true, step: 1 } }).student; return h.indexOf('data-am="1"') > 0 && h.indexOf('data-am="1"') < h.indexOf('data-cu="1"'); })());
const HOOK = load(SRC, (k) => (k === "ben" ? { on: true, step: 5 } : null));
ok("the app's hook (window.haCursivePathOf) is read when the context has none", /Step 5 of 13/.test(cuPages(HOOK.generate("ben", ctxFor("ben")).student)[0]) && HOOK.generate("sam", ctxFor("sam")).student.indexOf('data-cu="1"') < 0);
ok("no unescaped info: a name with < > & prints escaped", cuPages(run("ben", { kidName: "<b>Al & Co</b>", cursivePath: { on: true, step: 13 } }).student)[0].indexOf("&lt;b&gt;Al &amp; Co&lt;/b&gt;") >= 0);

// ── (e) the card's code in a sandbox ──────────────────────────────────────────────────────────────────────
console.log("(e) the Notebook tab card");
const mk = (mom, dry) => {
  const writes = [], ctx = { notebookSettings: { ben: {} }, momHere: () => mom, _dryRun: () => dry, renderAll: () => { ctx.renders++; }, renders: 0, esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    HA_LS: { setItem: () => {} }, db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) }, window: { HoweNotebooks: { cursivePath: P } } };
  vm.createContext(ctx); vm.runInContext(IBLK, ctx); ctx.writes = writes; return ctx;
};
let C = mk(true, false);
C.nbCursiveSetOn("ben", true);
ok("on: one field written, Mom here", J(C.writes) === J([["set", "notebookSettings/ben/cursivePath/on", true]]) && C.notebookSettings.ben.cursivePath.on === true && C.renders === 1);
ok("the hook says on, step 1", J(C.window.haCursivePathOf("ben")) === J({ on: true, step: 1 }) && C.window.haCursivePathOf("sam") === null);
C.nbCursiveNext("ben"); C.nbCursiveNext("ben");
ok("➡ Next step twice → step 3, one field each", J(C.writes.slice(1)) === J([["set", "notebookSettings/ben/cursivePath/step", 2], ["set", "notebookSettings/ben/cursivePath/step", 3]]) && C.window.haCursivePathOf("ben").step === 3);
const mid = C.nbCursiveCardHtml("ben");
ok("the card: on, the 13 steps with their letters, this week marked, ➡ Next step", /Cursive path/.test(mid) && /on — step 3 of 13/.test(mid) && (mid.match(/nbCursiveSetStep\('ben',\d+\)/g) || []).length === 13 && /nbCursiveNext\('ben'\)/.test(mid) && /this week/.test(mid) && /c a d g/.test(mid) && /Handwriting Without Tears/.test(mid));
C.nbCursiveSetStep("ben", 13); C.nbCursiveNext("ben"); C.nbCursiveSetStep("ben", 14); C.nbCursiveSetStep("ben", 0); C.nbCursiveSetStep("ben", "x");
ok("step 13 is the last: Next does nothing past it, a step out of range is never written", C.writes.length === 4 && C.writes[3][2] === 13 && !/nbCursiveNext/.test(C.nbCursiveCardHtml("ben")));
C.nbCursiveSetOn("ben", false);
ok("off: the on field removed, the step kept; the hook says off", J(C.writes[4]) === J(["remove", "notebookSettings/ben/cursivePath/on"]) && C.notebookSettings.ben.cursivePath.step === 13 && C.window.haCursivePathOf("ben") === null);
ok("off: the card shows only the switch and what it is", !/nbCursiveSetStep/.test(C.nbCursiveCardHtml("ben")) && /off/.test(C.nbCursiveCardHtml("ben")));
const K = mk(false, false); K.nbCursiveSetOn("ben", true); K.nbCursiveNext("ben");
ok("Mom not here: nothing written, no card", K.writes.length === 0 && K.nbCursiveCardHtml("ben") === "" && !K.notebookSettings.ben.cursivePath);
const D = mk(true, true); D.nbCursiveSetOn("ben", true);
ok("dry run: saved on this device only, nothing to Firebase", D.writes.length === 0 && D.notebookSettings.ben.cursivePath.on === true);
const W = mk(true, false); W.nbCursiveWrite("ben", "steps", 2); W.nbCursiveWrite("ben", "on", "yes");
ok("only the two fields; anything but true turns it off", J(W.writes) === J([["remove", "notebookSettings/ben/cursivePath/on"]]));
const WR = (() => { const ctx = { notebookSettings: { ben: { cursivePath: { on: true, step: 2 } } }, momHere: () => true, _dryRun: () => true, renderAll: () => {}, esc: (s) => String(s), cap: (s) => s, HA_LS: { setItem: () => {} }, window: { HoweNotebooks: { cursivePath: P } } };
  vm.createContext(ctx); vm.runInContext('function nbLadderCardHtml(kid){ return "<LAD " + kid + ">"; }\n' + IBLK, ctx); return ctx; })();
ok("in the app the card comes right after the Ladders card", WR.nbLadderCardHtml("ben").indexOf("<LAD ben>") === 0 && /id="nbcursive-card"/.test(WR.nbLadderCardHtml("ben")) && /on — step 2 of 13/.test(WR.nbLadderCardHtml("ben")));
ok("the card and the notebook agree on how many steps there are", /const NBCURSIVE_STEPS=13;/.test(IBLK) && P.steps.length === 13);

// ── (f) the control chain ─────────────────────────────────────────────────────────────────────────────────
console.log("(f) the control chain");
const FX = require("./test_fixtures/nb_cursive_out.js"), CH = require("./test_fixtures/control_chain.js");
const outIx = FX.out(IX);
ok("the fixture takes the block out of index.html", !/NBCURSIVE|nbCursive|haCursivePathOf/.test(outIx) && outIx.length === IX.length - IBLK.length);
ok("…and leaves a tree without it alone", FX.out(outIx) === outIx);
ok("it is in the control chain (opted in by its own file)", CH.files().indexOf("nb_cursive_out.js") >= 0 && typeof FX.controlChain === "string");

// ── (g) page fit ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(g) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const pg = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [], wide = []; let fontOk = true, seen = 0;
  for (const [kid, nd, wk] of [["tess", 5, "week16"], ["ben", 4, "week17"], ["zed", 3, "week23"], ["lucy", 5, "week40"]]) for (let n = 1; n <= 13; n++) {
    const o = NB.generate(kid, ctxFor(kid, { weekNum: wk, kidName: "Maximilian Featherstonehaugh", weekData: { dates: Object.assign(daysOf(nd), nd === 5 ? { wednesday: "September 23, 2026" } : {}), tasks: [] }, cursivePath: { on: true, step: n } }));
    for (const h of [o.student, o.parent]) {
      await pg.setContent(h, { waitUntil: "load" });
      const r = await pg.evaluate(async () => {
        await document.fonts.load("400 30px 'HoweCursive'", "abc"); await document.fonts.ready;
        const res = { over: [], wide: 0, font: document.fonts.check("400 30px 'HoweCursive'"), n: 0 };
        document.querySelectorAll('.page[data-cu="1"]').forEach((p) => {
          res.n++; const r0 = p.getBoundingClientRect(); let m = p.scrollHeight - p.clientHeight; const body = p.querySelector(".cu-p"); m = Math.max(m, body.scrollHeight - body.clientHeight);
          p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.height && q.bottom - r0.bottom > m) m = q.bottom - r0.bottom; });
          res.over.push(Math.round(m));
          p.querySelectorAll(".cu-row").forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) res.wide++; });
        });
        return res;
      });
      seen += r.n; if (!r.font) fontOk = false;
      r.over.forEach((v) => worst.push([kid + " step " + n, v])); if (r.wide) wide.push([kid + " step " + n, r.wide]);
    }
  }
  await b.close();
  ok("the letters' font loads from the page itself", fontOk && seen > 200, seen);
  ok("no Cursive page (student or parent, 4 notebooks × 13 steps, 3–5 day weeks) runs off its 8.5×11in sheet", worst.every((x) => x[1] <= 1), worst.filter((x) => x[1] > 1).slice(0, 8));
  ok("no model, word, date, long name or line to copy runs off its writing line", wide.length === 0, wide.slice(0, 8));
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

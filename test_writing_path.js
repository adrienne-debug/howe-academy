// ✏️ WRITEPATH — the Writing path, a notebook-only pathway like the About Me path (Andrew 2026-12-24: the 3rd–4th build list's
// choice 4 "writing path yes (notebook-only)", lower steps from 1st grade; "we use the handwritting without tears currciulum for
// all writing just for guidance on that"). Run: node test_writing_path.js   (page fit: uses Playwright's Chromium when it can, else skips)
//  (a) the marks: one WRITEPATH block in notebooks.js (+ its call in generate and its export line) and one in index.html (no other
//      index.html line changed); no kid / family name; writes only one field of notebookSettings/<kid>/writingPath, Mom only,
//      through db && !_dryRun(); no 🔀
//  (b) off, nothing saved, or no app hook → every notebook byte for byte as before (paper and tablet)
//  (c) the steps, in order, each with a grade guide: the seven first ones here, steps 8–12 (5th–6th, 2026-12-25) in test_writing_path_56.js, steps 13–16 (7th–8th, 2026-12-28) in test_writing_path_78.js
//  (d) the pages for each step: one page for steps 1–2, two for 3–7; a topic to pick (never a sentence), new topics each week,
//      double lines for a young writer and single lines from 4th grade, a job for each school day, the parent page, the tablet
//      tag, the app hook, after the About Me page
//  (e) the Notebook tab card's code in a sandbox: Mom-only, one field per write, step bounds, ➡ Next step, dry run, the hook,
//      and it shows right under the About Me card
//  (f) the control chain takes it out of index.html (test_fixtures/writing_path_out.js)
//  (g) page fit: no Writing path page overflows its sheet
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = require("./test_fixtures/setup_survey_out.js").out(require("./test_fixtures/english_writing_out.js").out(rd("index.html")));   // ✍️ ENGWRITE (2026-12-29, the class English: writing) switches this path on through its doors: taken out first · 🧭 SETUPSURVEY (2026-12-26, SVYWRITE) starts this path through its doors, so it names them: taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const count = (s, x) => s.split(x).length - 1;

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const nS = "  // WRITEPATH_START", nE = "  // WRITEPATH_END\n", nA = SRC.indexOf(nS), nB = SRC.indexOf(nE);
ok("notebooks.js: one WRITEPATH block, after generate()", nA > 0 && nB > nA && count(SRC, "WRITEPATH_START") === 1 && count(SRC, "WRITEPATH_END") === 1 && SRC.lastIndexOf("  function generate(kid, ctx) {", nA) > 0);
const NBLK = SRC.slice(nA, nB + nE.length);
const nbMarked = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => /WRITEPATH/.test(l));
ok("three marked lines outside it: the line size put on the context before the build, the call in generate (after the About Me path) and the export", nbMarked.length === 3 && /    ctx = wrLinesCtx\(kid, ctx\);[^\n]*\n[\s\S]{0,3000}?\n    var out = g\.build\(ctx\);/.test(SRC) && /out = amAppend\(kid, ctx, out\);[^\n]*\n(?:    [^\n]*\n){0,6}    out = wrAppend\(kid, ctx, out\);/.test(SRC) && /writingPath: WR_PATH,/.test(nbMarked.join("\n")), nbMarked);
const BASE = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => !/WRITEPATH/.test(l)).join("\n");
ok("cut out, notebooks.js has no trace of it", !/wrAppend|WR_PATH|WR_STEPS|haWrPathOf|writingPath|wrLinesCtx|haWriteLinesOf/.test(BASE));
ok("the block dates Andrew's word and his handwriting rule", /2026-12-24/.test(NBLK) && /notebook-only/.test(NBLK) && /handwritting without tears/.test(NBLK));
ok("no kid or family name in the block's code", !NAMES.test(code(NBLK)));
ok("no page or font of the handwriting curriculum: the block uses no tracing font", !/NoTears|dotted\(|fontFacesCss/.test(code(NBLK)));
ok("notebooks.js block: no DOM, no Firebase, reads the app only through window.haWrPathOf and window.haWriteLinesOf", !/db\.ref|firebase|document\.|getElementById/i.test(code(NBLK)) && (code(NBLK).match(/window\.[A-Za-z]+/g) || []).every((w) => w === "window.haWrPathOf" || w === "window.haWriteLinesOf"));
const iS = "// WRITEPATH_START", iE = "// WRITEPATH_END\n", iA = IX.indexOf(iS), iB = IX.indexOf(iE);
ok("index.html: one WRITEPATH block", iA > 0 && iB > iA && count(IX, "WRITEPATH_START") === 1 && count(IX, "WRITEPATH_END") === 1);
const IBLK = IX.slice(iA, iB + iE.length), IREST = IX.slice(0, iA) + IX.slice(iB + iE.length);
ok("index.html block: no kid or family name", !NAMES.test(code(IBLK)));
const refs = IBLK.match(/db\.ref\([^)]*\)/g) || [];
ok("index.html block: two Firebase paths, a single field of notebookSettings/<kid>/writingPath and the one value notebookSettings/<kid>/writeLines", J(refs) === J(['db.ref("notebookSettings/"+kid+"/writingPath/"+field)', 'db.ref("notebookSettings/"+kid+"/writeLines")']) && /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\)\{ const w=db\.ref/.test(IBLK) && /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\)\{ const r=db\.ref/.test(IBLK) && /if\(!momHere\(\)\|\|!kid\|\|\["on","step"\]\.indexOf\(field\)<0\) return false;/.test(IBLK));
ok("no whole-node write: only .set of one value and .remove of one value, for each of the two", !/\.update\(|\.push\(|\.transaction\(/.test(code(IBLK)) && count(code(IBLK), ".set(") === 2 && count(code(IBLK), ".remove()") === 2);
ok("nothing outside the block names it in index.html", !/WRITEPATH|nbWrPath|haWrPathOf|writingPath|nbWriteLines|haWriteLinesOf|WRITELINES/.test(IREST));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── loading ────────────────────────────────────────────────────────────────────────────────────────────────
const TYPES = { ben: "lib12", tia: "lib34", sam: "lib78", zara: "g4" };
const load = (s, hook) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; if (hook) w.haWrPathOf = hook; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const PI = { name: "Ari Bell Example", address: "12 Oak Lane\nSpringfield, IL 62701", mom_phone: "555-201-0100" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: kid === "lucy" ? Object.assign({}, PI, { address: PI.address.split("\n") }) : PI }, extra || {});
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.reasoningLadderCursor, o.warnings]) : "null");
const gen = (N, kid, extra) => { try { return both(N.generate(kid, ctxFor(kid, extra))); } catch (e) { return "THROW " + e.message; } };

// ── (b) off = before ──────────────────────────────────────────────────────────────────────────────────────
console.log("(b) off, nothing saved, or no hook → byte for byte");
const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "ben", "tia", "sam", "zara"]);
for (const kid of KIDS) for (const extra of [{}, { writingPath: { on: false, step: 3 } }, { writingPath: null }, { nbPageTags: true }, { aboutMePath: { on: true, step: 2 } }]) {
  const a = gen(NB, kid, extra), b = gen(OLD, kid, extra);
  ok(kid + " " + J(extra) + ": as before", a === b && !/^THROW/.test(a), [a.length, b.length]);
}
const OFFHOOK = load(SRC, () => null);
ok("a hook that says off → as before", ["ben", "lucy", "zed"].every((k) => gen(OFFHOOK, k, {}) === gen(OLD, k, {})));

// ── (c) the steps ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the steps");
const P = NB.writingPath;
ok("the first seven steps: one sentence, three sentences, paragraph, opinion, how-to, story, fixing my own work (12 in all since 2026-12-25, 16 since 2026-12-28)", P.steps.length === 26 && J(P.steps.slice(0, 7).map((s) => s.key)) === J(["one", "three", "para", "opinion", "howto", "story", "fix"]) && P.steps.every((s, i) => s.n === i + 1 && s.emoji && s.label));
ok("the first two steps are 1st grade; step 7 is 3rd–4th grade", P.steps[0].grade === "1st grade" && P.steps[1].grade === "1st grade" && P.steps[6].grade === "3rd–4th grade" && P.steps.every((s) => /grade$/.test(s.grade)));

// ── (d) the pages ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(d) the pages for each step");
const pagesOf = (h) => h.split('<div class="page"').slice(1).filter((p) => /^[^>]*data-wr="1"/.test(p));
const wr = (kid, grade, n, extra) => NB.generate(kid, ctxFor(kid, Object.assign({ grade, writingPath: { on: true, step: n } }, extra || {})));
const topicsOf = (pg) => (pg.match(/data-wr-topic="1"><span class="wr-box"><\/span>([^<]*)</g) || []).map((m) => m.replace(/^.*<\/span>/, "").replace(/<$/, ""));
for (let n = 1; n <= 7; n++) {
  const o = wr("ben", "2nd Grade", n), S = pagesOf(o.student), K = pagesOf(o.parent), st = P.steps[n - 1], all = S.join("\n");
  const plain = NB.generate("ben", ctxFor("ben", { grade: "2nd Grade" }));
  ok("step " + n + ": " + (n <= 2 ? "one page" : "two pages") + " at the end of the student notebook, one in the parent guide", S.length === (n <= 2 ? 1 : 2) && K.length === 1 && count(o.student, '<div class="page"') === count(plain.student, '<div class="page"') + S.length && o.student.lastIndexOf('<div class="page"') === o.student.lastIndexOf('<div class="page" data-wr="1"'));
  ok("step " + n + ": everything before it is the notebook as built", o.student.indexOf(plain.student.slice(plain.student.indexOf("<body"), plain.student.lastIndexOf("</body>")).trim().slice(0, 4000)) >= 0);
  ok("step " + n + ": its title and 'Step " + n + " of 26' on every page", S.every((p) => p.indexOf(st.label) >= 0 && p.indexOf("Step " + n + " of 26") >= 0));
  if (n === 1) {
    ok("step 1: a sentence a school day, each with its own topic and the three boxes (capital, spaces, end mark)", count(all, 'data-wr-sent="1"') === 5 && ["Monday.", "Tuesday.", "Wednesday.", "Thursday.", "Friday."].every((d) => all.indexOf(d) >= 0) && count(all, "end mark</div>") === 5 && new Set(all.match(/Write one sentence about <b>[^<]+<\/b>/g)).size === 5);
  } else {
    ok("step " + n + ": a job and a tick box for each of the 5 school days", count(S[0], 'data-wr-day="1"') === 5 && /Mon/.test(S[0]) && /Fri/.test(S[0]));
  }
  if (n >= 2 && n <= 6) ok("step " + n + ": three topics to pick from, and a line for the child's own", topicsOf(S[0]).length === 3 && new Set(topicsOf(S[0])).size === 3 && /or use your own idea/.test(S[0]) && /My topic:/.test(S[0]));
  if (n >= 3 && n <= 6) {
    ok("step " + n + ": page 1 is the plan (a few words a row, helping words), page 2 the writing with a checklist", /Plan it/.test(S[0]) && count(S[0], 'data-wr-plan="1"') >= 5 && /Words that help/.test(S[0]) && /Write it/.test(S[1]) && /data-wr-lines="\d+"/.test(S[1]) && count(S[1], 'class="wr-chk"') === 5);
  }
  if (n === 7) ok("step 7: fix it up (make it better, make it right, the marks, ask a reader), then a final copy", /Fix it up/.test(S[0]) && /Make it better/.test(S[0]) && /Make it right/.test(S[0]) && /The marks writers use/.test(S[0]) && /Ask a reader/.test(S[0]) && /Final copy/.test(S[1]) && /data-wr-lines="\d+"/.test(S[1]));
  ok("step " + n + ": the parent page says what to look for, how to help and when to move on", /What to look for/.test(K[0]) && /The words are theirs/.test(K[0]) && /When to move on/.test(K[0]) && /Not for the child/.test(K[0]) && /Next step/.test(K[0]) && !/last step/.test(K[0]) && P.steps.slice(0, 16).every((s) => K[0].indexOf(s.label) >= 0));
}
// the page gives topics, never the sentences
const allTopics = []; for (let wk = 1; wk <= 12; wk++) for (let n = 2; n <= 6; n++) topicsOf(pagesOf(wr("ben", "2nd Grade", n, { weekNum: "week" + wk }).student)[0]).forEach((t) => allTopics.push(t));
ok("a topic is a few words to write about, never a sentence to copy (no full stop, at most 8 words)", allTopics.length === 12 * 5 * 3 && allTopics.every((t) => !/[.!]$/.test(t) && t.split(/\s+/).length <= 8), allTopics.filter((t) => /[.!]$/.test(t) || t.split(/\s+/).length > 8));
const wkTopics = (n, wk) => J(n === 1 ? pagesOf(wr("ben", "2nd Grade", 1, { weekNum: "week" + wk }).student)[0].match(/Write one sentence about <b>[^<]+<\/b>/g) : topicsOf(pagesOf(wr("ben", "2nd Grade", n, { weekNum: "week" + wk }).student)[0]));
ok("a child who stays on a step gets new topics the next week (steps 1–6)", [1, 2, 3, 4, 5, 6].every((n) => wkTopics(n, 16) !== wkTopics(n, 17) && wkTopics(n, 17) !== wkTopics(n, 18)));
ok("the same week builds the same page again", J(pagesOf(wr("ben", "2nd Grade", 4).student)) === J(pagesOf(wr("ben", "2nd Grade", 4).student)));
// the lines follow the child's grade
const lines = (kid, grade, n) => pagesOf(wr(kid, grade, n).student).join("\n");
ok("K, 1st grade and a child with no grade: wide double lines (a base line and a middle line, 5/16 in), with a drawing box", /class="wr-dl" style="height:30px/.test(lines("ben", "1st Grade", 3)) && /class="wr-dl" style="height:30px/.test(lines("ben", "Kindergarten", 1)) && /class="wr-dl" style="height:30px/.test(lines("zed", "", 1)) && /🎨 Draw a picture/.test(lines("zed", "", 1)));
ok("2nd grade: regular double lines, with a drawing box", /class="wr-dl" style="height:20px/.test(lines("ben", "2nd Grade", 3)) && !/class="wr-sl"|height:30px/.test(lines("ben", "2nd Grade", 3)) && /🎨 Draw a picture/.test(lines("ben", "2nd Grade", 3)));
// 📏 a child's own line size wins over the grade (her answer 2026-12-24: "allow it to be changed per child even if in another grade level")
const sized = (grade, w, n) => pagesOf(wr("ben", grade, n || 3, { writeLines: w }).student).join("\n");
ok("Mom's pick wins over the grade: a 4th grader on wide lines, a 1st grader on single lines, narrow and regular too", /class="wr-dl" style="height:30px/.test(sized("4th Grade", "wide")) && /class="wr-sl"/.test(sized("1st Grade", "single")) && !/class="wr-dl"/.test(sized("1st Grade", "single")) && /class="wr-dl" style="height:13px/.test(sized("1st Grade", "narrow")) && /class="wr-dl" style="height:20px/.test(sized("7th Grade", "regular")));
ok("a pick that is not one of the four → by grade", sized("4th Grade", "huge") === sized("4th Grade", undefined) && sized("1st Grade", "") === sized("1st Grade", undefined));
const LHOOK = load(SRC); { const w = { haNbTypeOf: (k) => TYPES[k] || "", haWriteLinesOf: (k) => (k === "ben" ? "single" : "") }; (new Function("window", "document", SRC))(w, undefined); LHOOK.g = w.HoweNotebooks; }
ok("the app's hook (window.haWriteLinesOf) is read when the context has none; the context wins when it has one", /class="wr-sl"/.test(pagesOf(LHOOK.g.generate("ben", ctxFor("ben", { grade: "1st Grade", writingPath: { on: true, step: 3 } })).student).join("")) && /height:30px/.test(pagesOf(LHOOK.g.generate("ben", ctxFor("ben", { grade: "1st Grade", writeLines: "wide", writingPath: { on: true, step: 3 } })).student).join("")) && /height:30px/.test(pagesOf(LHOOK.g.generate("tia", ctxFor("tia", { grade: "1st Grade", writingPath: { on: true, step: 3 } })).student).join("")));
ok("the same setting reaches the 1st–2nd pages: a 2nd grader's library notebook changes when wide is picked, and not for a pick it has no size for", gen(NB, "ben", { grade: "2nd Grade", writeLines: "wide" }) !== gen(NB, "ben", { grade: "2nd Grade" }) && gen(LHOOK.g, "ben", { grade: "2nd Grade" }) === gen(NB, "ben", { grade: "2nd Grade" }));
ok("no pick, no hook: the hook-less build is the build as before (off = before, above)", gen(NB, "ben", { grade: "2nd Grade" }) === gen(OLD, "ben", { grade: "2nd Grade" }));
ok("3rd grade: narrower double lines; 4th grade and up: single lines, no drawing box on the writing page", /class="wr-dl" style="height:13px/.test(lines("tia", "3rd Grade", 3)) && /class="wr-sl"/.test(lines("zara", "4th Grade", 3)) && !/class="wr-dl"/.test(lines("sam", "7th Grade", 6)) && !/🎨 Draw a picture/.test(lines("zara", "4th Grade", 3)));
ok("a bigger child gets more lines to write on", [["ben", "2nd Grade"], ["tia", "3rd Grade"], ["zara", "4th Grade"]].map((x) => parseInt(/data-wr-lines="(\d+)"/.exec(lines(x[0], x[1], 3))[1], 10)).every((v, i, a) => v >= 12 && (i === 0 || v > a[i - 1])));
const short = pagesOf(wr("ben", "2nd Grade", 3, { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] } }).student)[0];
ok("a two-day week: two day boxes that still cover every job", count(short, 'data-wr-day="1"') === 2 && /Pick and plan, then Start writing, then Finish writing/.test(short) && /Check and fix, then Read it aloud/.test(short));
ok("a two-day week on step 1: two sentences", count(pagesOf(wr("ben", "1st Grade", 1, { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] } }).student)[0], 'data-wr-sent="1"') === 2);
const nodays = pagesOf(wr("ben", "1st Grade", 1, { weekData: { dates: {}, tasks: [] } }).student)[0];
ok("no dated days: step 1 still gives three sentences (Day 1–3); the other steps just leave the day boxes out", count(nodays, 'data-wr-sent="1"') === 3 && /Day 3\./.test(nodays) && count(pagesOf(wr("ben", "2nd Grade", 4, { weekData: { dates: {}, tasks: [] } }).student)[0], 'data-wr-day="1"') === 0);
ok("a step out of range → step 1", pagesOf(wr("ben", "2nd Grade", 99).student)[0].indexOf("Step 1 of 26") >= 0);
const tab = wr("lucy", "", 3, { nbPageTags: true }).student;
ok("in every notebook (the 1st-grade one here), both pages tagged for the tablet as week pages", count(tab, 'data-wr="1"') === 2 && count(tab, 'data-nb-name="✏️ Writing path"') === 2 && pagesOf(tab).every((p) => /data-nb-day="week"/.test(p)));
ok("every notebook kind prints it: built-in, starter, Pre-K look, library, 4th grade", KIDS.every((k) => count(NB.generate(k, ctxFor(k, { writingPath: { on: true, step: 2 } })).student, 'data-wr="1"') === 1) && count(NB.generate("zed", ctxFor("zed", { notebookTheme: "shark", writingPath: { on: true, step: 2 } })).student, 'data-wr="1"') === 1);
const withAm = wr("ben", "2nd Grade", 2, { aboutMePath: { on: true, step: 2 } }).student;
ok("with the About Me path on too: its page first, then the writing page", withAm.indexOf('data-am="1"') > 0 && withAm.indexOf('data-am="1"') < withAm.indexOf('<div class="page" data-wr="1"') && count(withAm, 'data-am="1"') === 1);
const HOOK = load(SRC, (k) => (k === "ben" ? { on: true, step: 5 } : null));
ok("the app's hook (window.haWrPathOf) is read when the context has none", /Step 5 of 26/.test(pagesOf(HOOK.generate("ben", ctxFor("ben")).student)[0]) && HOOK.generate("sam", ctxFor("sam")).student.indexOf('data-wr="1"') < 0);
ok("a name with < > & prints escaped", pagesOf(wr("ben", "2nd Grade", 2, { kidName: "<b>Al & Co</b>" }).student)[0].indexOf("&lt;b&gt;Al &amp; Co&lt;/b&gt;") >= 0 && pagesOf(wr("ben", "2nd Grade", 2, { kidName: "<b>Al & Co</b>" }).parent)[0].indexOf("<b>Al &") < 0);
ok("no personal info on a writing page", [1, 4, 7].every((n) => { const o = wr("ben", "2nd Grade", n); return pagesOf(o.student).concat(pagesOf(o.parent)).every((p) => p.indexOf("Oak Lane") < 0 && p.indexOf("555-201") < 0 && p.indexOf("Ari Bell") < 0); }));

// ── (e) the card's code in a sandbox ──────────────────────────────────────────────────────────────────────
console.log("(e) the Notebook tab card");
const mk = (mom, dry) => {
  const writes = [], ctx = { notebookSettings: { ben: {} }, momHere: () => mom, _dryRun: () => dry, renderAll: () => { ctx.renders++; }, renders: 0, esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    HA_LS: { setItem: () => {} }, db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) }, window: { HoweNotebooks: { writingPath: P } } };
  vm.createContext(ctx); vm.runInContext('function nbAmPathCardHtml(kid){ return momHere()?"<am:"+kid+">":""; }\n' + IBLK, ctx); ctx.writes = writes; return ctx;
};
let C = mk(true, false);
C.nbWrPathSetOn("ben", true);
ok("on: one field written, Mom here", J(C.writes) === J([["set", "notebookSettings/ben/writingPath/on", true]]) && C.notebookSettings.ben.writingPath.on === true && C.renders === 1);
ok("the hook says on, step 1", J(C.window.haWrPathOf("ben")) === J({ on: true, step: 1 }) && C.window.haWrPathOf("sam") === null);
C.nbWrPathNext("ben"); C.nbWrPathNext("ben");
ok("➡ Next step twice → step 3, one field each", J(C.writes.slice(1)) === J([["set", "notebookSettings/ben/writingPath/step", 2], ["set", "notebookSettings/ben/writingPath/step", 3]]) && C.window.haWrPathOf("ben").step === 3);
C.nbWrPathSetStep("ben", 26); C.nbWrPathNext("ben"); C.nbWrPathSetStep("ben", 27); C.nbWrPathSetStep("ben", 0); C.nbWrPathSetStep("ben", "x");
ok("step 26 is the last (16 until 2026-12-29): Next does nothing past it, a step out of range is never written", C.writes.length === 4 && C.writes[3][2] === 26);
const card = C.nbWrPathCardHtml("ben");
ok("the card: on, the twenty-six steps (16 until the high school steps of 2026-12-29) with their grade guide, this week marked, no Next on the last step", /Writing path/.test(card) && /on — step 26 of 26/.test(card) && (card.match(/nbWrPathSetStep\('ben',\d+\)/g) || []).length === 26 && !/nbWrPathNext/.test(card) && /this week/.test(card) && /1st grade/.test(card) && /3rd–4th grade/.test(card));
ok("it shows right under the About Me card, with the line size card after it, and the About Me card is still there", C.nbAmPathCardHtml("ben") === "<am:ben>" + card + C.nbWriteLinesCardHtml("ben"));
C.nbWrPathSetOn("ben", false);
ok("off: the on field removed, the step kept; the hook says off", J(C.writes[4]) === J(["remove", "notebookSettings/ben/writingPath/on"]) && C.notebookSettings.ben.writingPath.step === 26 && C.window.haWrPathOf("ben") === null);
ok("off: the card shows only the switch and what it is", !/nbWrPathSetStep/.test(C.nbWrPathCardHtml("ben")) && /off/.test(C.nbWrPathCardHtml("ben")));
const K = mk(false, false); K.nbWrPathSetOn("ben", true); K.nbWrPathNext("ben");
ok("Mom not here: nothing written, no card", K.writes.length === 0 && K.nbWrPathCardHtml("ben") === "" && K.nbAmPathCardHtml("ben") === "" && !K.notebookSettings.ben.writingPath);
const D = mk(true, true); D.nbWrPathSetOn("ben", true);
ok("dry run: saved on this device only, nothing to Firebase", D.writes.length === 0 && D.notebookSettings.ben.writingPath.on === true);
const W = mk(true, false); W.nbWrPathWrite("ben", "steps", 2); W.nbWrPathWrite("ben", "on", "yes");
ok("only the two fields; anything but true turns it off", J(W.writes) === J([["remove", "notebookSettings/ben/writingPath/on"]]));
// 📏 the line size card
{ const L = mk(true, false), lc = L.nbWriteLinesCardHtml("ben");
  ok("line size card: five choices, By grade marked at first", (lc.match(/nbWriteLinesSet\('ben','[a-z]*'\)/g) || []).length === 5 && /aria-pressed="true"[^>]*>By grade</.test(lc.replace(/title="[^"]*" /g, "")) && L.window.haWriteLinesOf("ben") === "");
  ok("pick Wide: one value written, the hook says wide, the card marks it", L.nbWriteLinesSet("ben", "wide") === true && J(L.writes) === J([["set", "notebookSettings/ben/writeLines", "wide"]]) && L.window.haWriteLinesOf("ben") === "wide" && /aria-pressed="true"[^>]*>Wide</.test(L.nbWriteLinesCardHtml("ben").replace(/title="[^"]*" /g, "")) && L.renders === 1);
  ok("the same pick again writes nothing; a size that is not on the list is refused", L.nbWriteLinesSet("ben", "wide") === false && L.nbWriteLinesSet("ben", "huge") === false && L.writes.length === 1);
  L.nbWriteLinesSet("ben", "single"); L.nbWriteLinesSet("ben", "");
  ok("By grade removes the value (and only it)", J(L.writes.slice(1)) === J([["set", "notebookSettings/ben/writeLines", "single"], ["remove", "notebookSettings/ben/writeLines"]]) && !("writeLines" in L.notebookSettings.ben) && L.window.haWriteLinesOf("ben") === "");
  const NK = mk(false, false); ok("Mom not here: nothing written, no card", NK.nbWriteLinesSet("ben", "wide") === false && NK.writes.length === 0 && NK.nbWriteLinesCardHtml("ben") === "");
  const ND = mk(true, true); ND.nbWriteLinesSet("ben", "narrow"); ok("dry run: kept on this device only", ND.writes.length === 0 && ND.notebookSettings.ben.writeLines === "narrow");
  const NJ = mk(true, false); NJ.notebookSettings.ben.writeLines = "enormous"; ok("a saved value that is not one of the four reads as By grade", NJ.window.haWriteLinesOf("ben") === ""); }
ok("the About Me path's own saved place is never touched", !/aboutMePath/.test(code(IBLK)));

// ── (f) the control chain ─────────────────────────────────────────────────────────────────────────────────
console.log("(f) the control chain");
const FX = require("./test_fixtures/writing_path_out.js"), CH = require("./test_fixtures/control_chain.js");
const outIx = FX.out(IX);
ok("the fixture takes the block out of index.html, and nothing else", outIx === IREST && !/WRITEPATH|nbWrPath|haWrPathOf/.test(outIx));
ok("…and leaves a tree without it alone", FX.out(outIx) === outIx);
ok("it is in the control chain (opted in by its own file)", CH.files().indexOf("writing_path_out.js") >= 0 && typeof FX.controlChain === "string");

// ── (g) page fit ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(g) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const pg = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [];
  for (const [kid, grade, w] of [["ben", "1st Grade"], ["ben", "2nd Grade"], ["tia", "3rd Grade"], ["zara", "4th Grade"], ["zed", ""], ["lucy", ""], ["zara", "4th Grade", "wide"], ["sam", "7th Grade", "regular"], ["ben", "1st Grade", "single"]]) for (let n = 1; n <= 16; n++) {
    const o = wr(kid, grade, n, { weekNum: "week" + (10 + n), kidName: kid === "zed" ? "Maximiliana-Josephine" : undefined, writeLines: w });
    for (const h of [o.student, o.parent]) {
      await pg.setContent(h, { waitUntil: "load" });
      const ov = await pg.evaluate(() => { const ps = [...document.querySelectorAll('.page[data-wr="1"]')]; if (!ps.length) return -1; let m = 0; ps.forEach((p) => { const r = p.getBoundingClientRect(); m = Math.max(m, p.scrollHeight - p.clientHeight); p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; }); }); return Math.round(m); });
      worst.push([kid + " " + n, ov]);
    }
  }
  await b.close();
  ok("no Writing path page (student or parent, 9 notebooks and line sizes × 16 steps) overflows its 8.5×11in sheet", worst.every((x) => x[1] >= 0 && x[1] <= 1), worst.filter((x) => x[1] < 0 || x[1] > 1));
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

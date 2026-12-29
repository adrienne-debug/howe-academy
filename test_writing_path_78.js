// ✏️ WRITEPATH steps 13–16 — the 7th–8th grade steps of the Writing path (Adrienne 2026-12-28: 7th–8th grade notebooks done the
// way 3rd–4th and 5th–6th were, with anything missing lower down built too, "let's get that rolling"; the readiness report's
// piece 9, "Writing: catch-up notes, own words, listing sources, then argument with a counterclaim, research writing, quoting
// without copying").
// Run: node test_writing_path_78.js   (page fit: uses Playwright's Chromium when it can, else skips)
//  (a) the steps: the first twelve exactly as they were (a child already on the path keeps their place), then 13 notes from
//      sources in my own words (the catch-up), 14 quoting without copying, 15 an argument with a counterclaim, 16 a research paper
//  (b) each new step: two pages (Plan it, Write it) at the end of the notebook, a job a day, three picks that turn with the
//      week and are never sentences, a planner, a five-line checklist, the parent page
//  (c) what each step is for: notes kept apart by source and how to list a source; quote, paraphrase, summarize with blank
//      patterns only; the other side at its strongest and an answer with evidence; a narrowed question, three sources, a thesis
//  (d) every notebook prints them, the 7th–8th library notebook among them, on single lines; Mom's own line size still wins,
//      and on double lines the planner leaves off its marked rows so the page still fits
//  (e) the Notebook tab card: sixteen steps, ➡ Next step goes from 12 to 13 with one field written, 16 is the last
//  (f) Set up school starts a 7th grader on the catch-up (13) and an 8th grader on 14; the writing-sample check has a rung for 13
//  (g) all of it stays inside the blocks it belongs to; no kid or family name; nothing new is written anywhere
//  (h) page fit: no page of steps 13–16 overflows its sheet, and no card slides under the page footer
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const RAW = rd("index.html"), SRC = rd("notebooks.js"), IX = require("./test_fixtures/setup_survey_out.js").out(require("./test_fixtures/english_writing_out.js").out(RAW));   // ✍️ ENGWRITE (2026-12-29) switches this path on through its doors: taken out first · 🧭 SETUPSURVEY names this path's doors: taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const count = (s, x) => s.split(x).length - 1;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

const TYPES = { ben: "lib12", tia: "lib34", fay: "lib56", sam: "lib78", zara: "g4" };
const w0 = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", SRC))(w0, undefined);
const NB = w0.HoweNotebooks, P = NB.writingPath, NEW = [13, 14, 15, 16];
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: {}, pageTurns: null }, extra || {});
const wr = (kid, grade, n, extra) => NB.generate(kid, ctxFor(kid, Object.assign({ grade, writingPath: { on: true, step: n } }, extra || {})));
const pagesOf = (h) => h.split('<div class="page"').slice(1).filter((p) => /^[^>]*data-wr="1"/.test(p));
const topicsOf = (pg) => (pg.match(/data-wr-topic="1"><span class="wr-box"><\/span>([^<]*)</g) || []).map((m) => m.replace(/^.*<\/span>/, "").replace(/<$/, ""));

// ── (a) the steps ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the steps");
ok("steps 1–12 are exactly as they were: same order, keys and grade guides, so a saved step means the same thing", J(P.steps.slice(0, 12).map((s) => [s.n, s.key, s.grade])) === J([[1, "one", "1st grade"], [2, "three", "1st grade"], [3, "para", "2nd–3rd grade"], [4, "opinion", "2nd–3rd grade"], [5, "howto", "2nd–3rd grade"], [6, "story", "3rd–4th grade"], [7, "fix", "3rd–4th grade"], [8, "notes", "4th–5th grade"], [9, "link", "4th–5th grade"], [10, "argue", "5th–6th grade"], [11, "report", "5th–6th grade"], [12, "dialog", "5th–6th grade"]]));
ok("steps 13–16: notes from sources in my own words, quoting without copying, an argument with a counterclaim, a research paper", P.steps.length === 26 && J(P.steps.slice(12, 16).map((s) => [s.n, s.key, s.label])) === J([[13, "srcnotes", "Notes from sources, in my own words"], [14, "quote", "Quoting without copying"], [15, "counter", "An argument with a counterclaim"], [16, "research", "A research paper"]]));
ok("the catch-up comes first and is marked a grade lower (6th–7th); the three after it are 7th–8th grade", P.steps[12].grade === "6th–7th grade" && P.steps.slice(13, 16).every((s) => s.grade === "7th–8th grade") && P.steps.every((s) => s.emoji) && new Set(P.steps.map((s) => s.emoji)).size === 26);
ok("a child on step 12 builds the same two pages as before, now as step 12 of 26, with none of the new cards", (() => { const S = pagesOf(wr("fay", "6th Grade", 12).student); return S.length === 2 && /Plan it/.test(S[0]) && count(S[0], 'data-wr-talk="1"') === 1 && S.every((p) => /Step 12 of 26/.test(p)) && !/data-wr-own|data-wr-src|data-wr-quote|data-wr-counter/.test(S.join("")); })());
ok("steps 1–12 get none of the new cards and lose no planner row on any line size", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].every((n) => ["wide", "regular", "narrow", "single"].every((wl) => { const a = pagesOf(wr("fay", "5th Grade", n, { writeLines: wl }).student).join(""); return !/data-wr-own|data-wr-src|data-wr-quote|data-wr-counter/.test(a) && (n < 3 || n === 7 || count(a, 'data-wr-plan="1"') === count(pagesOf(wr("fay", "5th Grade", n).student).join(""), 'data-wr-plan="1"')); })));

// ── (b) each new step ────────────────────────────────────────────────────────────────────────────────────
console.log("(b) each new step");
const PICK = { 13: [/Pick a question to look up in two sources/, /My question:/], 14: [/Pick something to read and quote from/, /Title and author:/], 15: [/Pick a question people disagree on/, /My question:/], 16: [/Pick a subject to research, then narrow it to one question/, /My research question:/] };
for (const n of NEW) {
  const o = wr("sam", "7th Grade", n), S = pagesOf(o.student), K = pagesOf(o.parent), st = P.steps[n - 1];
  const plain = NB.generate("sam", ctxFor("sam", { grade: "7th Grade" }));
  ok("step " + n + ": two pages at the end of the 7th–8th notebook, one in the parent guide", S.length === 2 && K.length === 1 && count(o.student, '<div class="page"') === count(plain.student, '<div class="page"') + 2 && o.student.lastIndexOf('<div class="page"') === o.student.lastIndexOf('<div class="page" data-wr="1"'));
  ok("step " + n + ": Plan it, then Write it, each with its title and 'Step " + n + " of 26'", /Plan it/.test(S[0]) && /Write it/.test(S[1]) && S.every((p) => p.indexOf(st.label) >= 0 && p.indexOf("Step " + n + " of 26") >= 0));
  ok("step " + n + ": a job and a tick box for each of the 5 school days, its own jobs", count(S[0], 'data-wr-day="1"') === 5 && !/Start writing/.test(S[0]));
  ok("step " + n + ": three picks, its own asking line and a line for the child's own", topicsOf(S[0]).length === 3 && new Set(topicsOf(S[0])).size === 3 && PICK[n][0].test(S[0]) && PICK[n][1].test(S[0]) && !/My topic:/.test(S[0]));
  ok("step " + n + ": a planner of a few words a row, helping words, no sketch box", count(S[0], 'data-wr-plan="1"') >= 6 && /not whole sentences yet/.test(S[0]) && /Words that help/.test(S[0]) && /tell your plan out loud/.test(S[0]) && !/🎨/.test(S.join("")));
  ok("step " + n + ": the writing page has 24 single lines, a five-line checklist and the 'use what you know' line", /data-wr-lines="24"/.test(S[1]) && /class="wr-sl"/.test(S[1]) && count(S[1], 'class="wr-chk"') === 5 && count(S[1], 'data-wr-more="1"') === 1);
  ok("step " + n + ": the parent page says what to look for, how to help and when to move on, and lists all sixteen steps below high school (step 16 points on too, since the high school steps of 2026-12-29)", /What to look for/.test(K[0]) && /The words are theirs/.test(K[0]) && /When to move on/.test(K[0]) && /Not for the child/.test(K[0]) && P.steps.slice(0, 16).every((s) => K[0].indexOf(s.label) >= 0) && /Next step/.test(K[0]) && !/last step/.test(K[0]));
}
const all = []; for (let wk = 1; wk <= 12; wk++) for (const n of NEW) topicsOf(pagesOf(wr("sam", "7th Grade", n, { weekNum: "week" + wk }).student)[0]).forEach((t) => all.push(t));
ok("a pick is a few words to write about, never a sentence to copy (no full stop, at most 8 words)", all.length === 12 * 4 * 3 && all.every((t) => !/[.!]$/.test(t) && t.split(/\s+/).length <= 8), all.filter((t) => /[.!]$/.test(t) || t.split(/\s+/).length > 8));
ok("each step has twelve different picks, so four weeks pass before one comes back", NEW.every((n) => { const s = new Set(); for (let wk = 1; wk <= 4; wk++) topicsOf(pagesOf(wr("sam", "7th Grade", n, { weekNum: "week" + wk }).student)[0]).forEach((t) => s.add(t)); return s.size === 12; }));
ok("no pick of a new step repeats a pick of an older step", (() => { const old = new Set(); for (let wk = 1; wk <= 4; wk++) for (let n = 2; n <= 12; n++) { if (n === 7) continue; topicsOf(pagesOf(wr("sam", "7th Grade", n, { weekNum: "week" + wk }).student)[0]).forEach((t) => old.add(t)); } const twice = all.filter((t) => old.has(t)); return twice.every((t) => /^A (chapter of the book you are reading|page from your (science|history) book)$/.test(t)); })());
ok("the step-12 parent page no longer calls itself the last step, and points on", (() => { const k = pagesOf(wr("fay", "6th Grade", 12).parent)[0]; return !/last step/.test(k) && /Next step/.test(k) && /does a job in the story/.test(k); })());

// ── (c) what each step is for ────────────────────────────────────────────────────────────────────────────
console.log("(c) what each step is for");
const pg = (n, extra) => pagesOf(wr("sam", "7th Grade", n, extra).student), key = (n) => pagesOf(wr("sam", "7th Grade", n).parent)[0];
ok("13 the catch-up: two sources, notes kept apart by source, in the child's own words", /Source 1/.test(pg(13)[0]) && /Source 2/.test(pg(13)[0]) && /Notes from source 1/.test(pg(13)[0]) && /Notes from source 2/.test(pg(13)[0]) && /close the book, then write/.test(pg(13)[0]) && /Where they agree or differ/.test(pg(13)[0]));
ok("13: how to put it in your own words (five moves) and how to list a source (author, title, where, date, ABC order)", count(pg(13)[0], 'data-wr-own="1"') === 1 && /Close the book or cover the screen/.test(pg(13)[0]) && /Changing a word or two is still copying/.test(pg(13)[0]) && count(pg(13)[0], 'data-wr-src="1"') === 1 && /Author’s last name, first name\. Title\. Where it is from/.test(pg(13)[0]) && /ABC order/.test(pg(13)[0]));
ok("13: the checklist asks for own words, the source of each note, both sources used and a full source list", /not copied/.test(pg(13)[1]) && /which source it came from/.test(pg(13)[1]) && /I used both sources/.test(pg(13)[1]) && /author, title, where and date/.test(pg(13)[1]));
ok("14 quoting without copying: the exact words, why them, the same idea reworded, the child's own point, a summary", /The words I will quote/.test(pg(14)[0]) && /copied exactly/.test(pg(14)[0]) && /Why these words\?/.test(pg(14)[0]) && /The same idea in my own words/.test(pg(14)[0]) && /My point/.test(pg(14)[0]) && /Another part, in short/.test(pg(14)[0]));
ok("14: the three ways to use a source, each naming the source", count(pg(14)[0], 'data-wr-quote="1"') === 1 && /<b>Quote:<\/b>/.test(pg(14)[0]) && /<b>Paraphrase:<\/b>/.test(pg(14)[0]) && /<b>Summarize:<\/b>/.test(pg(14)[0]) && /all three name the source/.test(pg(14)[0]));
ok("14: the lead-in to a quote is a pattern with blanks, never a quote to copy", /According to _____, “_____\.”/.test(pg(14)[0]) && /_____ writes that “_____\.”/.test(pg(14)[0]) && !/“[A-Za-z]/.test(pg(14).join("")));
ok("14: the checklist asks for exact words in quotation marks, who said them, a real paraphrase, and the child's own sentence after", /match the source, in quotation marks/.test(pg(14)[1]) && /who wrote or said them/.test(pg(14)[1]) && /my own words and shape/.test(pg(14)[1]) && /I say why it matters/.test(pg(14)[1]));
ok("15 an argument with a counterclaim: a claim, reasons with evidence and how it proves them, the counterclaim at its strongest, what is true in it, an answer with evidence", /My claim/.test(pg(15)[0]) && count(pg(15)[0], ">Reason ") === 2 && count(pg(15)[0], "how it proves the reason") === 2 && /The counterclaim/.test(pg(15)[0]) && /the strongest point the other side would make, said fairly/.test(pg(15)[0]) && /What is true in it/.test(pg(15)[0]) && /My answer to it/.test(pg(15)[0]) && /the evidence for my answer/.test(pg(15)[0]));
ok("15: the card on a fair counterclaim, and the checklist", count(pg(15)[0], 'data-wr-counter="1"') === 1 && /not its weakest/.test(pg(15)[0]) && /Grant what is true in it/.test(pg(15)[0]) && /Opponents argue that/.test(pg(15)[0]) && /state the counterclaim fairly/.test(pg(15)[1]) && /answer the counterclaim with evidence/.test(pg(15)[1]) && /calm and formal/.test(pg(15)[1]));
ok("15: it is a step up from step 10 (the other side in one row), not a second copy of it", /The other side says/.test(pagesOf(wr("sam", "7th Grade", 10).student)[0]) && !/counterclaim/i.test(pagesOf(wr("sam", "7th Grade", 10).student).join("")) && !/The other side says/.test(pg(15)[0]));
ok("16 a research paper: a narrowed question, three sources, whether to trust them, a thesis, three sections, a quote", /My research question/.test(pg(16)[0]) && /narrow enough/.test(pg(16)[0]) && (pg(16)[0].match(/>Source \d</g) || []).length === 3 && /Can I trust them\?/.test(pg(16)[0]) && /who wrote it, when, and why/.test(pg(16)[0]) && /My thesis/.test(pg(16)[0]) && count(pg(16)[0], ">Section ") === 3 && /the source number/.test(pg(16)[0]) && /A quote I will use/.test(pg(16)[0]));
ok("16: how to list a source again, and a checklist for thesis, headings, own words, sources named, the source list", count(pg(16)[0], 'data-wr-src="1"') === 1 && /my thesis/.test(pg(16)[1]) && /has a heading/.test(pg(16)[1]) && /exact words in quotation marks/.test(pg(16)[1]) && /names its source/.test(pg(16)[1]) && /ABC order/.test(pg(16)[1]));
ok("16: it is a step up from step 11 (two sources, parts), not a second copy of it", (pagesOf(wr("sam", "7th Grade", 11).student)[0].match(/>Source \d</g) || []).length === 2 && !/thesis|trust/i.test(pagesOf(wr("sam", "7th Grade", 11).student).join("")));
ok("no page of a new step gives the child a sentence to copy: the cards hold rules and blanks", NEW.every((n) => !/“[A-Za-z]/.test(pg(n).join(""))));
ok("the parent pages name the skill: traceable notes, exact and credited quotes, a fair counterclaim, a thesis and trusted sources", /Each note can be traced to its source/.test(key(13)) && /Changing a word or two in a copied sentence is still copying/.test(key(13)) && /match the source exactly/.test(key(14)) && /one the other side would really make/.test(key(15)) && /A thesis: the answer in one sentence/.test(key(16)) && /a reason to trust each/.test(key(16)) && /two or three weeks/.test(key(16)));

// ── (d) every notebook, the lines, the tablet tag ────────────────────────────────────────────────────────
console.log("(d) every notebook, the lines, the tablet tag");
const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "ben", "tia", "fay", "sam", "zara"]);
ok("every notebook kind prints each new step as two pages: built-in, starter, library 1st–2nd to 7th–8th, 4th grade", KIDS.every((k) => NEW.every((n) => { try { return count(NB.generate(k, ctxFor(k, { writingPath: { on: true, step: n } })).student, 'data-wr="1"') === 2; } catch (e) { return false; } })), KIDS);
ok("off for a child → no writing page, whatever the step saved", KIDS.every((k) => NB.generate(k, ctxFor(k, { writingPath: { on: false, step: 15 } })).student.indexOf('data-wr="1"') < 0));
ok("the path off → the 7th–8th notebook is byte for byte what it was with no path at all", NB.generate("sam", ctxFor("sam", { grade: "7th Grade", writingPath: { on: false, step: 16 } })).student === NB.generate("sam", ctxFor("sam", { grade: "7th Grade" })).student);
const lines = (n, wl) => pg(n, { writeLines: wl }).join("\n");
ok("Mom's own line size still wins: a 7th grader on wide or narrow double lines", /class="wr-dl" style="height:30px/.test(lines(14, "wide")) && /class="wr-dl" style="height:13px/.test(lines(16, "narrow")) && !/class="wr-sl"/.test(lines(14, "wide")));
ok("on double lines (wide, regular) the planner leaves off its marked rows: the argument's 'What is true in it' and 'Closing', the paper's trust and quote rows and its source-list card", ["wide", "regular"].every((wl) => !/What is true in it/.test(lines(15, wl)) && !/>Closing</.test(lines(15, wl)) && /The counterclaim/.test(lines(15, wl)) && /My answer to it/.test(lines(15, wl)) && !/Can I trust them/.test(lines(16, wl)) && !/A quote I will use/.test(lines(16, wl)) && !/data-wr-src/.test(lines(16, wl)) && /My thesis/.test(lines(16, wl)) && (lines(16, wl).match(/>Source \d</g) || []).length === 3 && /data-wr-src/.test(lines(13, wl))));
ok("on narrow and single lines every row is there", ["narrow", "single"].every((wl) => /What is true in it/.test(lines(15, wl)) && /Can I trust them/.test(lines(16, wl)) && /data-wr-src/.test(lines(16, wl))));
const tab = wr("sam", "7th Grade", 14, { nbPageTags: true }).student;
ok("tagged for the tablet (and pages a day) as week pages under the name the path always had, ✏️ Writing path", count(tab, 'data-wr="1"') === 2 && count(tab, 'data-nb-name="✏️ Writing path"') === 2 && pagesOf(tab).every((p) => /data-nb-day="week"/.test(p)));
const short = pagesOf(wr("sam", "7th Grade", 16, { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] } }).student)[0];
ok("a two-day week: two day boxes that still cover all five jobs", count(short, 'data-wr-day="1"') === 2 && /Narrow the question, find three sources, then Take notes with source numbers, then Thesis and outline/.test(short) && /Write the draft, then Source list, check and share/.test(short));
ok("a name with < > & prints escaped", pagesOf(wr("sam", "7th Grade", 15, { kidName: "<b>Al & Co</b>" }).student)[0].indexOf("&lt;b&gt;Al &amp; Co&lt;/b&gt;") >= 0);
const H = { haNbTypeOf: (k) => TYPES[k] || "", haWrPathOf: (k) => (k === "sam" ? { on: true, step: 15 } : null) }; (new Function("window", "document", SRC))(H, undefined);
ok("the app's hook hands over a step past 12; a step past the last falls back to step 1", /Step 15 of 26/.test(pagesOf(H.HoweNotebooks.generate("sam", ctxFor("sam")).student)[0]) && /Step 1 of 26/.test(pagesOf(wr("sam", "7th Grade", 27).student)[0]));

// ── (e) the Notebook tab card ────────────────────────────────────────────────────────────────────────────
console.log("(e) the Notebook tab card");
const iS = "// WRITEPATH_START", iE = "// WRITEPATH_END\n", iA = IX.indexOf(iS), iB = IX.indexOf(iE), IBLK = IX.slice(iA, iB + iE.length), IREST = IX.slice(0, iA) + IX.slice(iB + iE.length);
const mk = (mom, dry, saved) => {
  const writes = [], c = { notebookSettings: { ben: saved || {} }, momHere: () => mom, _dryRun: () => dry, renderAll: () => {}, esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    HA_LS: { setItem: () => {} }, db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) }, window: { HoweNotebooks: { writingPath: P } } };
  vm.createContext(c); vm.runInContext('function nbAmPathCardHtml(kid){ return ""; }\n' + IBLK + "\nthis.D={nbWrPathStartPlan,nbWrPathStart,WRITEPATH_GRADE_STEP};", c); c.writes = writes; return c;
};
let C = mk(true, false, { writingPath: { on: true, step: 12 } });
ok("a child saved on step 12 is still on step 12, and nothing is written by loading", J(C.window.haWrPathOf("ben")) === J({ on: true, step: 12 }) && C.writes.length === 0);
ok("on step 12 the card now offers ➡ Next step and all sixteen steps", /nbWrPathNext\('ben'\)/.test(C.nbWrPathCardHtml("ben")) && (C.nbWrPathCardHtml("ben").match(/nbWrPathSetStep\('ben',\d+\)/g) || []).length === 26 && /on — step 12 of 26/.test(C.nbWrPathCardHtml("ben")) && /7th–8th grade/.test(C.nbWrPathCardHtml("ben")) && /A research paper/.test(C.nbWrPathCardHtml("ben")));
C.nbWrPathNext("ben");
ok("➡ Next step from 12 → 13: one field written", J(C.writes) === J([["set", "notebookSettings/ben/writingPath/step", 13]]) && C.window.haWrPathOf("ben").step === 13);
C.nbWrPathSetStep("ben", 26); C.nbWrPathNext("ben"); C.nbWrPathSetStep("ben", 27);
ok("26 is the last (16 until the high school steps of 2026-12-29): no Next past it, 27 is never written, and the card says so", C.writes.length === 2 && C.writes[1][2] === 26 && !/nbWrPathNext/.test(C.nbWrPathCardHtml("ben")) && /The last step/.test(C.nbWrPathCardHtml("ben")));
ok("the card's words name the new steps, after the ones it always named", /a report from sources and a story with dialogue, and last to notes from sources in your own words, quoting without copying, an argument with a counterclaim and a research paper/.test(C.nbWrPathCardHtml("ben")));
let D = mk(true, true, { writingPath: { on: true, step: 12 } }); D.nbWrPathNext("ben");
let K2 = mk(false, false, { writingPath: { on: true, step: 12 } }); K2.nbWrPathNext("ben");
ok("?dryrun=1 writes nothing; not Mom → nothing changes and no card", D.writes.length === 0 && K2.writes.length === 0 && K2.window.haWrPathOf("ben").step === 12 && K2.nbWrPathCardHtml("ben") === "");

// ── (f) Set up school and the placement check ────────────────────────────────────────────────────────────
console.log("(f) Set up school and the placement check");
const S0 = mk(true, false, {}), st = (g) => { const p = S0.D.nbWrPathStartPlan("nora", g); return p ? p.step : 0; };
ok("a new 7th grader starts on the catch-up (13), an 8th grader on 14, 9th and up on the first high school step (17); younger grades start where they did", ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "12"].map(st).join() === "0,0,1,3,3,6,8,10,13,14,17,17");
ok("the plan carries the step's own name, and asking writes nothing", S0.D.nbWrPathStartPlan("nora", "7").label === "Notes from sources, in my own words" && S0.D.nbWrPathStartPlan("nora", "8").label === "Quoting without copying" && S0.writes.length === 0);
ok("a step Mom saved before stands", (() => { const c = mk(true, false, { writingPath: { step: 5 } }); const p = c.D.nbWrPathStartPlan("ben", "7"); return p.step === 5 && p.kept === true; })());
ok("the writing-sample check: its last rung points at step 13, the line ends at 16, and the path's top is 16", /\["wr13",8,"Sources, quotes and the other side",[^\n]*\[\["~writing",13\]\]\]\n/.test(RAW) && /key:"sample",name:"A writing sample",from:2,aloud:true,ends:\{"~writing":16\}/.test(RAW) && /writing:\{name:"Writing path",max:16,/.test(RAW));
ok("the new rung's four things to look for are things Mom sees in the writing, with no name in them", (() => { const m = /\["wr13",8,"[^"]*","[^"]*",(\[[^\]]*\])/.exec(RAW), a = m ? JSON.parse(m[1]) : []; return a.length === 4 && a.every((t) => t.length < 80 && !NAMES.test(t)); })());

// ── (g) the marks ────────────────────────────────────────────────────────────────────────────────────────
console.log("(g) the marks");
const nS = "  // WRITEPATH_START", nE = "  // WRITEPATH_END\n", nA = SRC.indexOf(nS), nB = SRC.indexOf(nE), NBLK = SRC.slice(nA, nB + nE.length), NREST = SRC.slice(0, nA) + SRC.slice(nB + nE.length);
ok("still one WRITEPATH block in each file; the new steps live inside them", count(SRC, "WRITEPATH_START") === 1 && count(IX, "WRITEPATH_START") === 1 && /key: "research"/.test(NBLK) && /const WRITEPATH_STEPS=26;/.test(IBLK));
ok("nothing outside the blocks knows the new steps", !/srcnotes|data-wr-own|data-wr-src|data-wr-quote|data-wr-counter/.test(NREST) && !/WRITEPATH_STEPS|nbWrPath/.test(IREST));
ok("both blocks date her word for the 7th–8th steps", /2026-12-28/.test(NBLK) && /piece 9/.test(NBLK) && /let's get that rolling/.test(NBLK) && /2026-12-28/.test(IBLK) && /They follow step 12; no saved value changes/.test(IBLK));
ok("no kid or family name in either block's code", !NAMES.test(code(NBLK)) && !NAMES.test(code(IBLK)));
ok("the notebook block still reads the app only through its two hooks, and touches no DOM or Firebase", !/db\.ref|firebase|document\.|getElementById/i.test(code(NBLK)) && (code(NBLK).match(/window\.[A-Za-z]+/g) || []).every((w) => w === "window.haWrPathOf" || w === "window.haWriteLinesOf"));
ok("the app block still writes only the two paths it always did, one value at a time", J(IBLK.match(/db\.ref\([^)]*\)/g)) === J(['db.ref("notebookSettings/"+kid+"/writingPath/"+field)', 'db.ref("notebookSettings/"+kid+"/writeLines")']) && !/\.update\(|\.push\(|\.transaction\(/.test(code(IBLK)));
ok("no 🔀 in index.html or in the path", RAW.indexOf("\u{1F500}") < 0 && NBLK.indexOf("\u{1F500}") < 0);

// ── (h) page fit ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(h) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const page = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [], under = [];
  for (const [kid, grade, wl, days] of [["sam", "7th Grade"], ["sam", "8th Grade"], ["fay", "6th Grade"], ["lincoln", ""], ["tia", "3rd Grade"], ["sam", "7th Grade", "wide"], ["sam", "7th Grade", "regular"], ["sam", "7th Grade", "narrow"], ["sam", "7th Grade", "", 2]]) for (const n of NEW) for (const wk of [21, 22, 23, 24]) {
    const o = wr(kid, grade, n, Object.assign({ weekNum: "week" + wk, writeLines: wl, kidName: kid === "sam" ? "Maximiliana-Josephine" : undefined }, days ? { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] } } : {}));
    for (const h of [o.student, o.parent]) {
      await page.setContent(h, { waitUntil: "load" });
      const r = await page.evaluate(() => { const ps = [...document.querySelectorAll('.page[data-wr="1"]')]; if (!ps.length) return [-1, -1]; let m = 0, u = 0;
        ps.forEach((p) => { const r = p.getBoundingClientRect(); m = Math.max(m, p.scrollHeight - p.clientHeight); p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; });
          const body = p.querySelector(".wr-p"), br = body.getBoundingClientRect(); [...body.children].forEach((e) => { u = Math.max(u, e.getBoundingClientRect().bottom - br.bottom); }); });
        return [Math.round(m), Math.round(u)]; });
      const tag = kid + " " + (grade || "") + " " + (wl || "") + " step " + n + " wk " + wk; worst.push([tag, r[0]]); under.push([tag, r[1]]);
    }
  }
  await b.close();
  ok("no page of steps 13–16 (student or parent; 7th, 8th, 6th, the built-in 5th grader, 3rd, wide, regular and narrow lines, a two-day week; four weeks of picks) overflows its 8.5×11in sheet", worst.every((x) => x[1] >= 0 && x[1] <= 1), worst.filter((x) => x[1] < 0 || x[1] > 1));
  ok("…and no card of theirs slides under the page footer", under.every((x) => x[1] <= 1), under.filter((x) => x[1] > 1));
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

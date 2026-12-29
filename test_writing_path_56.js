// ✏️ WRITEPATH steps 8–12 — the 5th–6th grade steps of the Writing path (Adrienne 2026-12-25, the 5th–6th build: "what we did for
// each age group to close th egaps please do for 5th 6th"; the readiness report's piece 10, "Writing path, steps 8 and up").
// Run: node test_writing_path_56.js   (page fit: uses Playwright's Chromium when it can, else skips)
//  (a) the steps: the first seven exactly as they were (a child already on the path keeps their place), then 8 notes and a
//      summary, 9 paragraphs that link, 10 an opinion piece with evidence, 11 a report from sources, 12 a story with dialogue
//  (b) each new step: two pages (Plan it, Write it) at the end of the notebook, a job a day, three picks that turn with the
//      week and are never sentences, a planner, a five-line checklist, the "use what you know" line, the parent page
//  (c) what each step is for: own-words notes; linking words by their job; evidence and the other side; two sources and a
//      source list; the rules for talking marks
//  (d) every notebook prints them — the 5th–6th library notebook and the built-in 5th grader's among them — on single lines
//      from 4th grade, on Mom's own line size when she picked one, tagged for the tablet under the same name as before
//  (e) the Notebook tab card: twelve steps, ➡ Next step goes from 7 to 8 with one field written, 12 is the last
//  (f) all of it stays inside the two WRITEPATH blocks; no kid or family name; nothing new is written anywhere
//  (g) page fit: no page of steps 8–12 overflows its sheet
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = require("./test_fixtures/setup_survey_out.js").out(require("./test_fixtures/english_writing_out.js").out(rd("index.html")));   // ✍️ ENGWRITE (2026-12-29, the class English: writing) switches this path on through its doors: taken out first · 🧭 SETUPSURVEY (2026-12-26, SVYWRITE) starts this path through its doors, so it names them: taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const count = (s, x) => s.split(x).length - 1;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

const TYPES = { ben: "lib12", tia: "lib34", fay: "lib56", sam: "lib78", zara: "g4" };
const w0 = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", SRC))(w0, undefined);
const NB = w0.HoweNotebooks, P = NB.writingPath;
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: {}, pageTurns: null }, extra || {});
const wr = (kid, grade, n, extra) => NB.generate(kid, ctxFor(kid, Object.assign({ grade, writingPath: { on: true, step: n } }, extra || {})));
const pagesOf = (h) => h.split('<div class="page"').slice(1).filter((p) => /^[^>]*data-wr="1"/.test(p));
const topicsOf = (pg) => (pg.match(/data-wr-topic="1"><span class="wr-box"><\/span>([^<]*)</g) || []).map((m) => m.replace(/^.*<\/span>/, "").replace(/<$/, ""));

// ── (a) the steps ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the steps");
ok("steps 1–7 are exactly as they were: same order, names and grade guides, so a saved step means the same thing", J(P.steps.slice(0, 7).map((s) => [s.n, s.key, s.label, s.grade])) === J([[1, "one", "One good sentence", "1st grade"], [2, "three", "Three sentences about one thing", "1st grade"], [3, "para", "A paragraph", "2nd–3rd grade"], [4, "opinion", "My opinion, and why", "2nd–3rd grade"], [5, "howto", "How to do something", "2nd–3rd grade"], [6, "story", "A story", "3rd–4th grade"], [7, "fix", "Fixing my own work", "3rd–4th grade"]]));
ok("steps 8–12: notes and a summary, paragraphs that link, an opinion piece with evidence, a report from sources, a story with dialogue", P.steps.length === 26 && J(P.steps.slice(7, 12).map((s) => [s.n, s.key, s.label])) === J([[8, "notes", "Notes and a summary"], [9, "link", "Paragraphs that link"], [10, "argue", "An opinion piece with evidence"], [11, "report", "A report from sources"], [12, "dialog", "A story with dialogue"]]));
ok("the two skills the big pieces lean on come first (4th–5th grade), the three big pieces are 5th–6th grade", P.steps[7].grade === "4th–5th grade" && P.steps[8].grade === "4th–5th grade" && P.steps.slice(9, 12).every((s) => s.grade === "5th–6th grade") && P.steps.every((s) => s.emoji));
ok("a child on step 7 builds the same two pages as before (fix it up, final copy), now as step 7 of 26 (2026-12-28)", (() => { const S = pagesOf(wr("zara", "4th Grade", 7).student); return S.length === 2 && /Fix it up/.test(S[0]) && /Final copy/.test(S[1]) && S.every((p) => /Step 7 of 26/.test(p)) && !/data-wr-more/.test(S.join("")); })());
ok("steps 1–7 get none of the new cards", [1, 2, 3, 4, 5, 6, 7].every((n) => { const a = pagesOf(wr("fay", "5th Grade", n).student).join(""); return !/data-wr-more|data-wr-link|data-wr-talk/.test(a) && (n < 3 || n === 7 || /🎨 Sketch it/.test(a)); }));

// ── (b) each new step ────────────────────────────────────────────────────────────────────────────────────
console.log("(b) each new step");
const PICK = { 8: [/Pick something to read/, /Title and author:/], 9: [/Pick a subject for three paragraphs/, /My subject:/], 10: [/Pick a question to take a side on/, /My question:/], 11: [/Pick a question to find out about/, /My question:/], 12: [/Pick a scene where people talk/, /My scene:/] };
for (let n = 8; n <= 12; n++) {
  const o = wr("fay", "5th Grade", n), S = pagesOf(o.student), K = pagesOf(o.parent), st = P.steps[n - 1];
  const plain = NB.generate("fay", ctxFor("fay", { grade: "5th Grade" }));
  ok("step " + n + ": two pages at the end of the 5th–6th notebook, one in the parent guide", S.length === 2 && K.length === 1 && count(o.student, '<div class="page"') === count(plain.student, '<div class="page"') + 2 && o.student.lastIndexOf('<div class="page"') === o.student.lastIndexOf('<div class="page" data-wr="1"'));
  ok("step " + n + ": Plan it, then Write it, each with its title and 'Step " + n + " of 26'", /Plan it/.test(S[0]) && /Write it/.test(S[1]) && S.every((p) => p.indexOf(st.label) >= 0 && p.indexOf("Step " + n + " of 26") >= 0));
  ok("step " + n + ": a job and a tick box for each of the 5 school days, its own jobs", count(S[0], 'data-wr-day="1"') === 5 && !/Start writing/.test(S[0]));
  ok("step " + n + ": three picks, its own asking line and a line for the child's own", topicsOf(S[0]).length === 3 && new Set(topicsOf(S[0])).size === 3 && PICK[n][0].test(S[0]) && PICK[n][1].test(S[0]) && !/My topic:/.test(S[0]));
  ok("step " + n + ": a planner of a few words a row, and a card of helping words", count(S[0], 'data-wr-plan="1"') >= 5 && /not whole sentences yet/.test(S[0]) && (n === 9 ? /Linking words/.test(S[0]) : /Words that help/.test(S[0])) && /tell your plan out loud/.test(S[0]));
  ok("step " + n + ": the writing page has lines, a five-line checklist and the 'use what you know' line (vocabulary and grammar cards, more room)", /data-wr-lines="\d+"/.test(S[1]) && count(S[1], 'class="wr-chk"') === 5 && count(S[1], 'data-wr-more="1"') === 1 && /vocabulary cards/.test(S[1]) && /grammar cards/.test(S[1]) && /lined paper/.test(S[1]));
  ok("step " + n + ": the parent page says what to look for, how to help and when to move on, and lists every step (step 12 points on too, since the 7th–8th steps of 2026-12-28)", /What to look for/.test(K[0]) && /The words are theirs/.test(K[0]) && /When to move on/.test(K[0]) && /Not for the child/.test(K[0]) && P.steps.slice(0, 16).every((s) => K[0].indexOf(s.label) >= 0) && /Next step/.test(K[0]) && !/last step/.test(K[0]));
}
const all = []; for (let wk = 1; wk <= 12; wk++) for (let n = 8; n <= 12; n++) topicsOf(pagesOf(wr("fay", "5th Grade", n, { weekNum: "week" + wk }).student)[0]).forEach((t) => all.push(t));
ok("a pick is a few words to write about, never a sentence to copy (no full stop, at most 8 words)", all.length === 12 * 5 * 3 && all.every((t) => !/[.!]$/.test(t) && t.split(/\s+/).length <= 8), all.filter((t) => /[.!]$/.test(t) || t.split(/\s+/).length > 8));
ok("each step has twelve different picks, so four weeks pass before one comes back", [8, 9, 10, 11, 12].every((n) => { const s = new Set(); for (let wk = 1; wk <= 4; wk++) topicsOf(pagesOf(wr("fay", "5th Grade", n, { weekNum: "week" + wk }).student)[0]).forEach((t) => s.add(t)); return s.size === 12; }));
ok("a child who stays on a step gets new picks the next week; the same week builds the same page", [8, 9, 10, 11, 12].every((n) => J(topicsOf(pagesOf(wr("fay", "5th Grade", n).student)[0])) !== J(topicsOf(pagesOf(wr("fay", "5th Grade", n, { weekNum: "week17" }).student)[0])) && J(pagesOf(wr("fay", "5th Grade", n).student)) === J(pagesOf(wr("fay", "5th Grade", n).student))));
ok("the step-7 parent page no longer calls itself the last step, and points on", (() => { const k = pagesOf(wr("fay", "5th Grade", 7).parent)[0]; return !/last step/.test(k) && /Next step/.test(k) && /they show up in the final copy/.test(k); })());

// ── (c) what each step is for ────────────────────────────────────────────────────────────────────────────
console.log("(c) what each step is for");
const pg = (n, g) => pagesOf(wr("fay", g || "5th Grade", n).student), key = (n) => pagesOf(wr("fay", "5th Grade", n).parent)[0];
ok("8 notes and a summary: the main idea, four notes in the child's own words, a new word; the summary is checked for own words and for being shorter", /It is mostly about/.test(pg(8)[0]) && count(pg(8)[0], ">Note ") === 4 && /in my own words/.test(pg(8)[0]) && /A new word I met/.test(pg(8)[0]) && /not copied/.test(pg(8)[1]) && /shorter than what I read/.test(pg(8)[1]) && /starts with the main idea/.test(pg(8)[1]));
ok("9 paragraphs that link: an opening, three paragraphs, a closing, and linking words sorted by their job (add, example, difference, why, when, wrap up)", ["Opening", "Paragraph 1", "Paragraph 2", "Paragraph 3", "Closing"].every((t) => pg(9)[0].indexOf(">" + t + "<") >= 0) && count(pg(9)[0], 'data-wr-link="1"') === 6 && ["in addition", "for example", "in contrast", "as a result", "meanwhile", "in conclusion"].every((t) => pg(9)[0].indexOf(t) >= 0) && /linking word joins each paragraph/.test(pg(9)[1]));
ok("10 an opinion piece with evidence: a claim, three reasons each with evidence, the other side, where the evidence came from", /My claim/.test(pg(10)[0]) && count(pg(10)[0], ">Reason ") === 3 && count(pg(10)[0], "the evidence for it") === 3 && /The other side says/.test(pg(10)[0]) && /Where I found my evidence/.test(pg(10)[0]) && /Each reason has evidence/.test(pg(10)[1]) && /what the other side would say/.test(pg(10)[1]));
ok("10: it is a step up from step 4 (reasons with because), not a second copy of it", /Reason 1/.test(pg(4)[0]) && !/evidence/i.test(pg(4).join("")) && !/other side/.test(pg(4).join("")));
ok("11 a report from sources: two sources by title and author, three parts of notes in the child's own words, a source list at the end", /Source 1/.test(pg(11)[0]) && /Source 2/.test(pg(11)[0]) && /title and who wrote it/.test(pg(11)[0]) && count(pg(11)[0], ">Part ") === 3 && /notes in my own words/.test(pg(11)[0]) && /I list my sources at the end/.test(pg(11)[1]) && /The facts are in my own words/.test(pg(11)[1]));
ok("12 a story with dialogue: who is talking and what each one wants, the rules for talking marks (quotation marks, new speaker new paragraph, marks inside), speaker words", /Who is talking\?/.test(pg(12)[0]) && /What does each one want\?/.test(pg(12)[0]) && count(pg(12)[0], 'data-wr-talk="1"') === 1 && /quotation marks/.test(pg(12)[0]) && /new paragraph each time a new person speaks/.test(pg(12)[0]) && /<b>inside<\/b> the closing marks/.test(pg(12)[0]) && />whispered</.test(pg(12)[0]) && /quotation marks around them/.test(pg(12)[1]));
ok("12: the page shows the pattern of speech with blanks, never a line of speech to copy", /“_____,” said _____\./.test(pg(12)[0]) && !/“[A-Za-z]/.test(pg(12).join("")));
ok("the parent pages name the skill: own words, linking words that fit, evidence and the other side, sources listed, new paragraph for each speaker", /not copied sentences/.test(key(8)) && /Linking words that fit their job/.test(key(9)) && /The other side is named fairly and answered/.test(key(10)) && /A list of sources at the end/.test(key(11)) && /A new paragraph for each new speaker/.test(key(12)));

// ── (d) every notebook, the lines, the tablet tag ────────────────────────────────────────────────────────
console.log("(d) every notebook, the lines, the tablet tag");
const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "ben", "tia", "fay", "sam", "zara"]);
ok("every notebook kind prints each new step as two pages: built-in (the 5th grader's too), starter, library 1st–2nd to 7th–8th, 4th grade", KIDS.indexOf("lincoln") >= 0 && KIDS.every((k) => [8, 9, 10, 11, 12].every((n) => { try { return count(NB.generate(k, ctxFor(k, { writingPath: { on: true, step: n } })).student, 'data-wr="1"') === 2; } catch (e) { return false; } })), KIDS);
ok("off for a child → no writing page, whatever the step saved", KIDS.every((k) => NB.generate(k, ctxFor(k, { writingPath: { on: false, step: 10 } })).student.indexOf('data-wr="1"') < 0));
const lines = (grade, n, wl) => pagesOf(wr("fay", grade, n, { writeLines: wl }).student).join("\n");
ok("5th and 6th grade: single lines, 25 of them on the writing page, no drawing box", ["5th Grade", "6th Grade"].every((g) => [8, 10, 12].every((n) => /class="wr-sl"/.test(lines(g, n)) && !/class="wr-dl"/.test(lines(g, n)) && /data-wr-lines="25"/.test(lines(g, n)) && !/🎨/.test(lines(g, n)))));
ok("Mom's own line size still wins: a 5th grader on wide or narrow double lines", /class="wr-dl" style="height:30px/.test(lines("5th Grade", 10, "wide")) && /class="wr-dl" style="height:13px/.test(lines("5th Grade", 11, "narrow")) && !/class="wr-sl"/.test(lines("5th Grade", 10, "wide")));
const tab = wr("fay", "5th Grade", 11, { nbPageTags: true }).student;
ok("tagged for the tablet (and pages a day) as week pages under the name the path always had, ✏️ Writing path", count(tab, 'data-wr="1"') === 2 && count(tab, 'data-nb-name="✏️ Writing path"') === 2 && pagesOf(tab).every((p) => /data-nb-day="week"/.test(p)));
const short = pagesOf(wr("fay", "5th Grade", 11, { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] } }).student)[0];
ok("a two-day week: two day boxes that still cover all five jobs", count(short, 'data-wr-day="1"') === 2 && /Pick a question, find sources, then Take notes, then Plan and start writing/.test(short) && /Finish writing, then Check, fix and share/.test(short));
ok("a name with < > & prints escaped", pagesOf(wr("fay", "5th Grade", 9, { kidName: "<b>Al & Co</b>" }).student)[0].indexOf("&lt;b&gt;Al &amp; Co&lt;/b&gt;") >= 0);
const H = { haNbTypeOf: (k) => TYPES[k] || "", haWrPathOf: (k) => (k === "fay" ? { on: true, step: 11 } : null) }; (new Function("window", "document", SRC))(H, undefined);
ok("the app's hook hands over a step past 7; a step past the last falls back to step 1", /Step 11 of 26/.test(pagesOf(H.HoweNotebooks.generate("fay", ctxFor("fay")).student)[0]) && /Step 1 of 26/.test(pagesOf(wr("fay", "5th Grade", 27).student)[0]));

// ── (e) the Notebook tab card ────────────────────────────────────────────────────────────────────────────
console.log("(e) the Notebook tab card");
const iS = "// WRITEPATH_START", iE = "// WRITEPATH_END\n", iA = IX.indexOf(iS), iB = IX.indexOf(iE), IBLK = IX.slice(iA, iB + iE.length), IREST = IX.slice(0, iA) + IX.slice(iB + iE.length);
const mk = (mom, dry, saved) => {
  const writes = [], c = { notebookSettings: { ben: saved || {} }, momHere: () => mom, _dryRun: () => dry, renderAll: () => {}, esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    HA_LS: { setItem: () => {} }, db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) }, window: { HoweNotebooks: { writingPath: P } } };
  vm.createContext(c); vm.runInContext('function nbAmPathCardHtml(kid){ return ""; }\n' + IBLK, c); c.writes = writes; return c;
};
let C = mk(true, false, { writingPath: { on: true, step: 7 } });
ok("a child saved on step 7 is still on step 7, and nothing is written by loading", J(C.window.haWrPathOf("ben")) === J({ on: true, step: 7 }) && C.writes.length === 0);
ok("on step 7 the card now offers ➡ Next step and every step", /nbWrPathNext\('ben'\)/.test(C.nbWrPathCardHtml("ben")) && (C.nbWrPathCardHtml("ben").match(/nbWrPathSetStep\('ben',\d+\)/g) || []).length === 26 && /on — step 7 of 26/.test(C.nbWrPathCardHtml("ben")) && /5th–6th grade/.test(C.nbWrPathCardHtml("ben")) && /A report from sources/.test(C.nbWrPathCardHtml("ben")));
C.nbWrPathNext("ben");
ok("➡ Next step from 7 → 8: one field written", J(C.writes) === J([["set", "notebookSettings/ben/writingPath/step", 8]]) && C.window.haWrPathOf("ben").step === 8);
C.nbWrPathSetStep("ben", 12);
ok("12 is no longer the last (2026-12-28): the card offers ➡ Next step from it", C.writes.length === 2 && C.writes[1][2] === 12 && /nbWrPathNext/.test(C.nbWrPathCardHtml("ben")) && !/The last step/.test(C.nbWrPathCardHtml("ben")));
ok("the card's words name the new steps", /notes and a summary, linked paragraphs, an opinion piece with evidence, a report from sources and a story with dialogue/.test(C.nbWrPathCardHtml("ben")));
let D = mk(true, true, { writingPath: { on: true, step: 7 } }); D.nbWrPathNext("ben");
let K2 = mk(false, false, { writingPath: { on: true, step: 7 } }); K2.nbWrPathNext("ben");
ok("?dryrun=1 writes nothing; not Mom → nothing changes and no card", D.writes.length === 0 && K2.writes.length === 0 && K2.window.haWrPathOf("ben").step === 7 && K2.nbWrPathCardHtml("ben") === "");

// ── (f) the marks ────────────────────────────────────────────────────────────────────────────────────────
console.log("(f) the marks");
const nS = "  // WRITEPATH_START", nE = "  // WRITEPATH_END\n", nA = SRC.indexOf(nS), nB = SRC.indexOf(nE), NBLK = SRC.slice(nA, nB + nE.length), NREST = SRC.slice(0, nA) + SRC.slice(nB + nE.length);
ok("still one WRITEPATH block in each file; the new steps live inside them", count(SRC, "WRITEPATH_START") === 1 && count(IX, "WRITEPATH_START") === 1 && /key: "dialog"/.test(NBLK) && /const WRITEPATH_STEPS=26;/.test(IBLK));
ok("nothing outside the blocks knows the new steps", !/WR_PICK|WR_LINKS|wrHelpCard|data-wr-more|data-wr-talk|data-wr-link/.test(NREST) && !/WRITEPATH_STEPS|nbWrPath/.test(IREST));
ok("both blocks date her word for the 5th–6th steps", /2026-12-25/.test(NBLK) && /5th 6th/.test(NBLK) && /piece 10/.test(NBLK) && /2026-12-25/.test(IBLK) && /keeps the same step/.test(IBLK));
ok("no kid or family name in either block's code", !NAMES.test(code(NBLK)) && !NAMES.test(code(IBLK)));
ok("the notebook block still reads the app only through its two hooks, and touches no DOM or Firebase", !/db\.ref|firebase|document\.|getElementById/i.test(code(NBLK)) && (code(NBLK).match(/window\.[A-Za-z]+/g) || []).every((w) => w === "window.haWrPathOf" || w === "window.haWriteLinesOf"));
ok("the app block still writes only the two paths it always did, one value at a time", J(IBLK.match(/db\.ref\([^)]*\)/g)) === J(['db.ref("notebookSettings/"+kid+"/writingPath/"+field)', 'db.ref("notebookSettings/"+kid+"/writeLines")']) && !/\.update\(|\.push\(|\.transaction\(/.test(code(IBLK)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── (g) page fit ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(g) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const page = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [];
  for (const [kid, grade, wl, days] of [["fay", "5th Grade"], ["fay", "6th Grade"], ["lincoln", ""], ["sam", "7th Grade"], ["tia", "3rd Grade"], ["fay", "5th Grade", "wide"], ["fay", "5th Grade", "regular"], ["fay", "5th Grade", "", 2]]) for (let n = 8; n <= 12; n++) {
    const o = wr(kid, grade, n, Object.assign({ weekNum: "week" + (20 + n), writeLines: wl, kidName: kid === "sam" ? "Maximiliana-Josephine" : undefined }, days ? { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] } } : {}));
    for (const h of [o.student, o.parent]) {
      await page.setContent(h, { waitUntil: "load" });
      const ov = await page.evaluate(() => { const ps = [...document.querySelectorAll('.page[data-wr="1"]')]; if (!ps.length) return -1; let m = 0; ps.forEach((p) => { const r = p.getBoundingClientRect(); m = Math.max(m, p.scrollHeight - p.clientHeight); p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; }); }); return Math.round(m); });
      worst.push([kid + " " + (grade || "") + " " + (wl || "") + " step " + n, ov]);
    }
  }
  await b.close();
  ok("no page of steps 8–12 (student or parent; 5th, 6th, the built-in 5th grader, 7th, 3rd, wide and regular lines, a two-day week) overflows its 8.5×11in sheet", worst.every((x) => x[1] >= 0 && x[1] <= 1), worst.filter((x) => x[1] < 0 || x[1] > 1));
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

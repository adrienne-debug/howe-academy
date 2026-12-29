// 🗓️ PLANPATH — the Planning path (planning and study skills), a notebook-only pathway like the Writing path (Adrienne 2026-12-28,
// the 7th–8th build: the same steps as 3rd–4th and 5th–6th, lower-level gaps included; the readiness report's piece 19: "plan a
// week with due dates, notes and summary page, own progress graph"). Run: node test_plan_path.js
//   (page fit: uses Playwright's Chromium when it can, else skips)
//  (a) the marks: one PLANPATH block in notebooks.js (+ its call in generate and its export line) and one in index.html (no other
//      index.html line changed); no kid / family name; writes only one field of notebookSettings/<kid>/planPath, Mom only,
//      through db && !_dryRun(); no 🔀
//  (b) off, nothing saved, or no app hook → every notebook byte for byte as before (paper and tablet)
//  (c) the six steps, in order, each with a grade guide (3rd grade up to 7th–8th)
//  (d) the pages for each step: the week plan on every step (a list, then guesses and real times, then due dates), the big job
//      page on step 4 and its strip from step 5, the notes and summary page from step 5, the progress graph on step 6; the page
//      gives the frame and never the plan; a box for each school day; the parent page; the tablet tags; the app hook
//  (e) the Notebook tab card's code in a sandbox: Mom-only, one field per write, step bounds, ➡ Next step, dry run, the hook,
//      the start door (nothing calls it), and it shows under the other path cards
//  (f) the control chain takes it out of index.html (test_fixtures/plan_path_out.js)
//  (g) page fit: no Planning path page overflows its sheet
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const HSPFX = require("./test_fixtures/hs_planning_out.js"), SRC = HSPFX.nb(rd("notebooks.js")), IX = HSPFX.out(rd("index.html"));   // 🎓 HSPLANNING (2026-12-29) adds steps 7 to 12 from its own two blocks, which wrap this path’s functions: taken out first (test_hs_planning.js holds that steps 1 to 6 print the same with it in)
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const count = (s, x) => s.split(x).length - 1;

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const nS = "  // PLANPATH_START", nE = "  // PLANPATH_END\n", nA = SRC.indexOf(nS), nB = SRC.indexOf(nE);
ok("notebooks.js: one PLANPATH block, after generate()", nA > 0 && nB > nA && count(SRC, "PLANPATH_START") === 1 && count(SRC, "PLANPATH_END") === 1 && SRC.lastIndexOf("  function generate(kid, ctx) {", nA) > 0);
const NBLK = SRC.slice(nA, nB + nE.length);
const nbMarked = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => /PLANPATH/.test(l));
ok("two marked lines outside it: the guarded call in generate (after the other paths) and the export", nbMarked.length === 2 && /out = cuAppend\(kid, ctx, out\);[^\n]*\n    if \(typeof pskAppend === "function"\) out = pskAppend\(kid, ctx, out\);/.test(SRC) && /\n    planPath: PSK_PATH,/.test(SRC));
const BASE = (SRC.slice(0, nA) + SRC.slice(nB + nE.length)).split("\n").filter((l) => !/PLANPATH/.test(l)).join("\n");
ok("cut out, notebooks.js has no trace of it", !/pskAppend|PSK_|haPlanPathOf|planPath|psk[A-Z]/.test(BASE));
ok("the block dates her word and names the report's piece", /2026-12-28/.test(NBLK) && /notebook-only/.test(NBLK) && /piece 19/.test(NBLK));
ok("no kid or family name in the block's code", !NAMES.test(code(NBLK)));
ok("notebooks.js block: no DOM, no Firebase, reads the app only through window.haPlanPathOf", !/db\.ref|firebase|document\.|getElementById/i.test(code(NBLK)) && (code(NBLK).match(/window\.[A-Za-z]+/g) || []).every((w) => w === "window.haPlanPathOf"));
const iS = "// PLANPATH_START", iE = "// PLANPATH_END\n", iA = IX.indexOf(iS), iB = IX.indexOf(iE);
ok("index.html: one PLANPATH block", iA > 0 && iB > iA && count(IX, "PLANPATH_START") === 1 && count(IX, "PLANPATH_END") === 1);
const IBLK = IX.slice(iA, iB + iE.length), IREST = require("./test_fixtures/grade78_out.js").out(IX.slice(0, iA) + IX.slice(iB + iE.length));   // 🌱 GRADE78 (2026-12-28) calls the two doors from the start button, guarded by typeof: taken out first (test_grade78.js pins it)
ok("index.html block: no kid or family name", !NAMES.test(code(IBLK)));
const refs = IBLK.match(/db\.ref\([^)]*\)/g) || [];
ok("index.html block: one Firebase path, a single field of notebookSettings/<kid>/planPath, behind db && !_dryRun()", J(refs) === J(['db.ref("notebookSettings/"+kid+"/planPath/"+field)']) && /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\)\{ const r=db\.ref\(/.test(IBLK));
ok("no whole-node write: only .set of one value and .remove of one value", !/\.update\(|\.push\(|\.transaction\(/.test(code(IBLK)) && count(code(IBLK), ".set(") === 1 && count(code(IBLK), ".remove()") === 1);
ok("nothing outside the block names it in index.html (so nothing switches it on by itself)", !/PLANPATH|nbPlanPath|haPlanPathOf|planPath/.test(IREST));
ok("the other paths' saved places are never touched", !/aboutMePath|writingPath|cursivePath|memPath/.test(code(IBLK)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── loading ────────────────────────────────────────────────────────────────────────────────────────────────
const TYPES = { ben: "lib12", tia: "lib34", lee: "lib56", sam: "lib78", zara: "g4" };
const load = (s, hook) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; if (hook) w.haPlanPathOf = hook; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const PI = { name: "Ari Bell Example", address: "12 Oak Lane\nSpringfield, IL 62701", mom_phone: "555-201-0100" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: kid === "lucy" ? Object.assign({}, PI, { address: PI.address.split("\n") }) : PI }, extra || {});
// builds are not byte-equal run to run in one spot (the Thinking puzzles' picture ids count up), so those ids are evened out
const norm = (s) => String(s).replace(/rsp\d+/g, "rspN");
const both = (o) => (o ? norm((o.student || "") + "\n<<P>>\n" + (o.parent || "")) + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.reasoningLadderCursor, o.warnings]) : "null");
const gen = (N, kid, extra) => { try { return both(N.generate(kid, ctxFor(kid, extra))); } catch (e) { return "THROW " + e.message; } };

// ── (b) off = before ──────────────────────────────────────────────────────────────────────────────────────
console.log("(b) off, nothing saved, or no hook → byte for byte");
const KIDS = Object.keys(NB.GENERATORS).concat(["zed", "ben", "tia", "lee", "sam", "zara"]);
for (const kid of KIDS) for (const extra of [{}, { planPath: { on: false, step: 3 } }, { planPath: null }, { nbPageTags: true }, { writingPath: { on: true, step: 2 } }]) {
  const a = gen(NB, kid, extra), b = gen(OLD, kid, extra);
  ok(kid + " " + J(extra) + ": as before", a === b && !/^THROW/.test(a), [a.length, b.length]);
}
const OFFHOOK = load(SRC, () => null);
ok("a hook that says off → as before", ["ben", "lucy", "sam"].every((k) => gen(OFFHOOK, k, {}) === gen(OLD, k, {})));

// ── (c) the steps ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the steps");
const P = NB.planPath;
ok("six steps: week list, how long, due dates, big jobs, notes and a summary, own progress graph", P.steps.length === 6 && J(P.steps.map((s) => s.key)) === J(["list", "time", "due", "big", "notes", "graph"]) && P.steps.every((s, i) => s.n === i + 1 && s.label && s.emoji));
ok("the grade guide runs from 3rd–4th grade (the catch-up steps) to 7th–8th grade", P.steps[0].grade === "3rd–4th grade" && P.steps[4].grade === "7th–8th grade" && P.steps[5].grade === "7th–8th grade" && P.steps.every((s) => /grade$/.test(s.grade)));

// ── (d) the pages ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(d) the pages for each step");
const pagesOf = (h) => h.split('<div class="page"').slice(1).filter((p) => /^[^>]*data-psk="/.test(p));
const kindOf = (p) => (/^[^>]*data-psk="([a-z]+)"/.exec(p) || [])[1];
const pl = (kid, grade, n, extra) => NB.generate(kid, ctxFor(kid, Object.assign({ grade, planPath: { on: true, step: n } }, extra || {})));
const KINDS = { 1: ["plan"], 2: ["plan"], 3: ["plan"], 4: ["plan", "big"], 5: ["plan", "notes"], 6: ["plan", "notes", "graph"] };
for (let n = 1; n <= 6; n++) {
  const o = pl("sam", "7th Grade", n), S = pagesOf(o.student), K = pagesOf(o.parent), st = P.steps[n - 1];
  const plain = NB.generate("sam", ctxFor("sam", { grade: "7th Grade" }));
  ok("step " + n + ": " + KINDS[n].join(" + ") + " at the end of the student notebook, one page in the parent guide", J(S.map(kindOf)) === J(KINDS[n]) && K.length === 1 && kindOf(K[0]) === "guide" && count(o.student, '<div class="page"') === count(plain.student, '<div class="page"') + S.length && o.student.lastIndexOf('<div class="page"') === o.student.lastIndexOf('<div class="page" data-psk="'));
  ok("step " + n + ": everything before it is the notebook as built", norm(o.student).indexOf(norm(plain.student.slice(plain.student.indexOf("<body"), plain.student.lastIndexOf("</body>")).trim().slice(0, 4000))) >= 0);
  ok("step " + n + ": 'Step " + n + " of 6' on every page", S.concat(K).every((p) => p.indexOf("Step " + n + " of 6") >= 0));
  ok("step " + n + ": the week plan has a box for each of the 5 school days, with its date", count(S[0], 'data-psk-day="1"') === 5 && /Mon 14/.test(S[0]) && /Fri 18/.test(S[0]) && count(S[0], 'data-psk-tip="1"') === 1);
  if (n === 1) ok("step 1: three must-do jobs and a look back", count(S[0], 'data-psk-must="1"') === 3 && /Look back/.test(S[0]) && /My week list/.test(S[0]) && count(S[0], "data-psk-row") === 0);
  if (n === 2) ok("step 2: a table for the guess, the real time and the difference", /My guess \(minutes\)/.test(S[0]) && /Real time \(minutes\)/.test(S[0]) && /Was I close\?/.test(S[0]) && count(S[0], 'data-psk-row="1"') === 7);
  if (n >= 3) ok("step " + n + ": the due table (subject, what, due, the day to do it, done)", ["Subject", "What I have to do", "Due", "I will do it on", "Done"].every((t) => S[0].indexOf("%;\">" + t + "</th>") >= 0) && count(S[0], 'data-psk-row="1"') === (n >= 5 ? 7 : 8) && /Coming up after this week/.test(S[0]) && /Plan my week/.test(S[0]));
  ok("step " + n + ": the big job strip is on the week plan only once the big job step is done", count(S[0], 'data-psk-strip="1"') === (n >= 5 ? 1 : 0));
  if (n === 4) ok("step 4: the big job page works backward from the due date in steps, thinks ahead and checks the plan", /work backward/.test(S[1]) && count(S[1], 'data-psk-row="1"') === 9 && /What could get in the way\?/.test(S[1]) && /Check my plan/.test(S[1]) && /spare day/.test(S[1]));
  if (n >= 5) ok("step " + n + ": the notes page has two columns, a summary, and saying it back from memory on three days", count(S[1], 'data-psk-note="1"') === 20 && /Key words and questions/.test(S[1]) && /in my own words/.test(S[1]) && /Summary/.test(S[1]) && count(S[1], 'data-psk-test="1"') === 1 && /Cover the notes side/.test(S[1]) && /two days later/.test(S[1]));
  if (n === 6) ok("step 6: the graph page has a number to pick, a goal, a number for each day, a grid with the days under it and blank numbers up the side, and a look back", count(S[2], 'data-psk-count="1"') === 4 && /My own:/.test(S[2]) && /My goal for this week/.test(S[2]) && count(S[2], 'data-psk-num="1"') === 5 && count(S[2], 'data-psk-graph="1"') === 1 && count(S[2], 'data-psk-x="1"') === 5 && count(S[2], "<rect ") === 10 && !/<text/.test(S[2]) && /Next week&#39;s goal|Next week's goal/.test(S[2]));
  ok("step " + n + ": the parent page says what to look for, how to help and when to move on", /What to look for/.test(K[0]) && /The plan is theirs/.test(K[0]) && /When to move on/.test(K[0]) && /Not for the child/.test(K[0]) && (n < 6 ? /Next step/.test(K[0]) && !/last step/.test(K[0]) : /last step/.test(K[0]) && !/Next step/.test(K[0])) && P.steps.every((s) => K[0].indexOf(s.label) >= 0));
}
// the page gives the frame, never the plan
const blank = (pg) => (pg.match(/<td[^>]*>([\s\S]*?)<\/td>/g) || []).every((c) => /^<td[^>]*>(<span class="psk-box"[^>]*><\/span>)?<\/td>$/.test(c));
ok("every table cell a child fills is empty: no job, no date, no number is supplied", [1, 2, 3, 4, 5, 6].every((n) => pagesOf(pl("sam", "7th Grade", n).student).every(blank)));
const tipOf = (wk) => (/data-psk-tip="1"[^>]*>[\s\S]*?<\/b> ([^<]*)</.exec(pagesOf(pl("sam", "7th Grade", 3, { weekNum: "week" + wk }).student)[0]) || [])[1];
ok("the tip turns with the week: twelve different ones, then round again", new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(tipOf)).size === 12 && tipOf(13) === tipOf(1) && tipOf(1).length > 10);
ok("the same week builds the same pages again", J(pagesOf(pl("sam", "7th Grade", 6).student)) === J(pagesOf(pl("sam", "7th Grade", 6).student)));
const short = pagesOf(pl("sam", "7th Grade", 6, { weekData: { dates: { monday: DATES.monday, wednesday: DATES.wednesday }, tasks: [] } }).student);
ok("a two-day week: two day boxes, two numbers and two days under the graph", count(short[0], 'data-psk-day="1"') === 2 && count(short[2], 'data-psk-num="1"') === 2 && count(short[2], 'data-psk-x="1"') === 2 && /Wed 16/.test(short[2]));
const nodays = pagesOf(pl("sam", "7th Grade", 6, { weekData: { dates: {}, tasks: [] } }).student);
ok("no dated days: Day 1 to Day 5", count(nodays[0], 'data-psk-day="1"') === 5 && /Day 5/.test(nodays[0]) && count(nodays[2], 'data-psk-x="1"') === 5);
ok("a step out of range → step 1", pagesOf(pl("sam", "7th Grade", 99).student)[0].indexOf("Step 1 of 6") >= 0 && pagesOf(pl("sam", "7th Grade", 0).student).length === 1);
const tab = pl("sam", "7th Grade", 6, { nbPageTags: true, pageTurns: null }).student;
ok("the tablet: each page tagged as a week page under its own name", J(pagesOf(tab).map((p) => (/data-nb-name="([^"]*)"/.exec(p) || [])[1])) === J(["🗓️ Plan my week", "🗒️ Notes and summary", "📈 My progress graph"]) && pagesOf(tab).every((p) => /data-nb-day="week"/.test(p)));
ok("step 4 on the tablet: the big job page has its own name", J(pagesOf(pl("sam", "7th Grade", 4, { nbPageTags: true, pageTurns: null }).student).map((p) => (/data-nb-name="([^"]*)"/.exec(p) || [])[1])) === J(["🗓️ Plan my week", "🧩 My big job"]));
const turns = NB.generate("sam", ctxFor("sam", { grade: "7th Grade", planPath: { on: true, step: 6 }, pageTurns: { on: true, perDay: 2 } })).student;
ok("pages a day: the three pages print every week, they never wait a turn (a planner that skips a week is no planner)", J(pagesOf(turns).map(kindOf).sort()) === J(["graph", "notes", "plan"]));
ok("every notebook kind prints it: built-in, starter, library (1st–2nd to 7th–8th), 4th grade", KIDS.every((k) => pagesOf(NB.generate(k, ctxFor(k, { planPath: { on: true, step: 3 } })).student).length === 1));
const withWr = pl("sam", "7th Grade", 3, { writingPath: { on: true, step: 2 } }).student;
ok("with the Writing path on too: its page first, then the week plan", withWr.indexOf('data-wr="1"') > 0 && withWr.indexOf('data-wr="1"') < withWr.indexOf('<div class="page" data-psk="plan"'));
const HOOK = load(SRC, (k) => (k === "sam" ? { on: true, step: 5 } : null));
ok("the app's hook (window.haPlanPathOf) is read when the context has none", /Step 5 of 6/.test(pagesOf(HOOK.generate("sam", ctxFor("sam")).student)[0]) && pagesOf(HOOK.generate("ben", ctxFor("ben")).student).length === 0);
ok("a name with < > & prints escaped", pagesOf(pl("sam", "7th Grade", 2, { kidName: "<b>Al & Co</b>" }).student)[0].indexOf("&lt;b&gt;Al &amp; Co&lt;/b&gt;") >= 0 && pagesOf(pl("sam", "7th Grade", 2, { kidName: "<b>Al & Co</b>" }).parent)[0].indexOf("<b>Al &") < 0);
ok("no personal info on a planning page", [1, 4, 6].every((n) => { const o = pl("sam", "7th Grade", n); return pagesOf(o.student).concat(pagesOf(o.parent)).every((p) => p.indexOf("Oak Lane") < 0 && p.indexOf("555-201") < 0 && p.indexOf("Ari Bell") < 0); }));

// ── (e) the card's code in a sandbox ──────────────────────────────────────────────────────────────────────
console.log("(e) the Notebook tab card");
const mk = (mom, dry) => {
  const writes = [], ctx = { notebookSettings: { ben: {} }, momHere: () => mom, _dryRun: () => dry, renderAll: () => { ctx.renders++; }, renders: 0, esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    HA_LS: { setItem: () => {} }, db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) }, window: { HoweNotebooks: { planPath: P } } };
  vm.createContext(ctx); vm.runInContext('function nbAmPathCardHtml(kid){ return momHere()?"<am:"+kid+">":""; }\n' + IBLK, ctx); ctx.writes = writes; return ctx;
};
let C = mk(true, false);
ok("nothing saved: off, the hook says so, the card shows only the switch and what it is", C.window.haPlanPathOf("ben") === null && /Planning path/.test(C.nbPlanPathCardHtml("ben")) && />off</.test(C.nbPlanPathCardHtml("ben")) && !/nbPlanPathSetStep/.test(C.nbPlanPathCardHtml("ben")));
C.nbPlanPathSetOn("ben", true);
ok("on: one field written, Mom here", J(C.writes) === J([["set", "notebookSettings/ben/planPath/on", true]]) && C.notebookSettings.ben.planPath.on === true && C.renders === 1);
ok("the hook says on, step 1", J(C.window.haPlanPathOf("ben")) === J({ on: true, step: 1 }) && C.window.haPlanPathOf("sam") === null);
C.nbPlanPathNext("ben"); C.nbPlanPathNext("ben");
ok("➡ Next step twice → step 3, one field each", J(C.writes.slice(1)) === J([["set", "notebookSettings/ben/planPath/step", 2], ["set", "notebookSettings/ben/planPath/step", 3]]) && C.window.haPlanPathOf("ben").step === 3);
C.nbPlanPathSetStep("ben", 6); C.nbPlanPathNext("ben"); C.nbPlanPathSetStep("ben", 7); C.nbPlanPathSetStep("ben", 0); C.nbPlanPathSetStep("ben", "x");
ok("step 6 is the last: Next does nothing past it, a step out of range is never written", C.writes.length === 4 && C.writes[3][2] === 6);
const card = C.nbPlanPathCardHtml("ben");
ok("the card: on, the six steps with their grade guide, this week marked, no Next on the last step", /on — step 6 of 6/.test(card) && (card.match(/nbPlanPathSetStep\('ben',\d+\)/g) || []).length === 6 && !/nbPlanPathNext/.test(card) && /this week/.test(card) && /3rd–4th grade/.test(card) && /7th–8th grade/.test(card));
ok("it shows under the other path cards, and they are still there", C.nbAmPathCardHtml("ben") === "<am:ben>" + card);
C.nbPlanPathSetOn("ben", false);
ok("off: the on field removed, the step kept; the hook says off", J(C.writes[4]) === J(["remove", "notebookSettings/ben/planPath/on"]) && C.notebookSettings.ben.planPath.step === 6 && C.window.haPlanPathOf("ben") === null);
const K = mk(false, false); K.nbPlanPathSetOn("ben", true); K.nbPlanPathNext("ben"); K.nbPlanPathStart("ben", "7");
ok("Mom not here: nothing written, no card", K.writes.length === 0 && K.nbPlanPathCardHtml("ben") === "" && K.nbAmPathCardHtml("ben") === "" && !K.notebookSettings.ben.planPath);
const D = mk(true, true); D.nbPlanPathSetOn("ben", true);
ok("dry run: saved on this device only, nothing to Firebase", D.writes.length === 0 && D.notebookSettings.ben.planPath.on === true);
const W = mk(true, false); W.nbPlanPathWrite("ben", "steps", 2); W.nbPlanPathWrite("ben", "on", "yes");
ok("only the two fields; anything but true turns it off", J(W.writes) === J([["remove", "notebookSettings/ben/planPath/on"]]));
// the start door
{ const S = mk(true, false);
  ok("the door's plan by grade: 3rd → 1, 4th → 2, 5th → 3, 6th → 4, 7th → 5, 8th and up → 6; none below 3rd grade", J(["3", "4", "5", "6", "7", "8", "12"].map((g) => S.nbPlanPathStartPlan("ben", g).step)) === J([1, 2, 3, 4, 5, 6, 6]) && ["", "k", "prek", "1", "2", null, undefined].every((g) => S.nbPlanPathStartPlan("ben", g) === null) && S.writes.length === 0);
  ok("the plan names the step", S.nbPlanPathStartPlan("ben", "7").label === "Notes and a summary" && S.nbPlanPathStartPlan("ben", "7").kept === false);
  const r = S.nbPlanPathStart("ben", "7");
  ok("the door switches it on at that step: two one-field writes", r && r.step === 5 && J(S.writes) === J([["set", "notebookSettings/ben/planPath/step", 5], ["set", "notebookSettings/ben/planPath/on", true]]) && J(S.window.haPlanPathOf("ben")) === J({ on: true, step: 5 }));
  ok("a path that is on is never touched", S.nbPlanPathStartPlan("ben", "8") === null && S.nbPlanPathStart("ben", "8") === null && S.writes.length === 2);
  const T = mk(true, false); T.notebookSettings.ben.planPath = { step: 2 }; const t = T.nbPlanPathStart("ben", "8");
  ok("a step Mom saved before stands", t && t.kept === true && t.step === 2 && J(T.writes) === J([["set", "notebookSettings/ben/planPath/on", true]]));
  ok("nothing in the app calls the door: the path stays Mom's switch until she says otherwise", !/nbPlanPathStart/.test(IREST)); }

// ── (f) the control chain ─────────────────────────────────────────────────────────────────────────────────
console.log("(f) the control chain");
const FX = require("./test_fixtures/plan_path_out.js"), CH = require("./test_fixtures/control_chain.js");
const outIx = require("./test_fixtures/grade78_out.js").out(FX.out(IX));   // GRADE78 names the two doors: taken out on both sides
ok("the fixture takes the block out of index.html, and nothing else", outIx === IREST && !/PLANPATH|nbPlanPath|haPlanPathOf/.test(outIx));
ok("…and leaves a tree without it alone", FX.out(outIx) === outIx);
ok("it is in the control chain (opted in by its own file)", CH.files().indexOf("plan_path_out.js") >= 0 && typeof FX.controlChain === "string");

// ── (g) page fit ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(g) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const pg = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [];
  for (const [kid, grade, days] of [["tia", "3rd Grade"], ["zara", "4th Grade"], ["lee", "5th Grade"], ["sam", "7th Grade"], ["sam", "8th Grade", { monday: DATES.monday, wednesday: DATES.wednesday }], ["lucy", ""], ["zed", "", {}]]) for (let n = 1; n <= 6; n++) {
    const o = pl(kid, grade, n, Object.assign({ weekNum: "week" + (10 + n), kidName: kid === "zed" ? "Maximiliana-Josephine" : undefined }, days ? { weekData: { dates: days, tasks: [] } } : {}));
    for (const h of [o.student, o.parent]) {
      await pg.setContent(h, { waitUntil: "load" });
      const ov = await pg.evaluate(() => { const ps = [...document.querySelectorAll(".page[data-psk]")]; if (!ps.length) return -1; let m = 0; ps.forEach((p) => { const r = p.getBoundingClientRect(); m = Math.max(m, p.scrollHeight - p.clientHeight); p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; }); }); return m; });
      worst.push([kid + " " + n, ov]);
    }
  }
  await b.close();
  ok("no Planning path page (student or parent, 7 notebooks × 6 steps) overflows its 8.5×11in sheet", worst.every((x) => x[1] >= 0 && x[1] <= 1), worst.filter((x) => x[1] < 0 || x[1] > 1));
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

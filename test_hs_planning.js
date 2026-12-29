// 🎓 HSPLANNING / NB_HSPLAN — Planning, a high school class with no drill cards (Adrienne 2026-12-29: "Yes, build all 17", the
// other high school classes built the same way as Algebra 1). Her rules: drills hold only what is memorized and how-to is
// practiced in the notebook (so this class is all notebook), no gaps on the page, earlier steps are not changed for a child
// already on them, no second system (so the class is steps 7 to 12 of the 🗓️ Planning path, in that path's own saved place).
// Run: node test_hs_planning.js      (page fit: uses Playwright's Chromium when it can, else skips)
//  (a) the marks: one block in notebooks.js and one in index.html, no other line of either file changed; no kid or family
//      name; one Firebase path (one field), Mom only, behind db && !_dryRun(); no card, deck or unit; no 🔀
//  (b) the fixture takes both blocks out and is in the control chain; the Planning path's own fixture takes it out first
//  (c) off, or on steps 1 to 6: every notebook byte for byte as without the class (paper and tablet)
//  (d) steps 7 to 12: two pages a week (the week plan and the step's page), each with its how-to; the page gives the frame and
//      never the plan; one part of every page grows to fill it; the parent page; the tablet names; the app hook
//  (e) the app side in a sandbox: the class on the class list, Save starts the path at step 7 (and keeps a place already
//      held), taking the tick away leaves the path alone, the card for a teen and for everyone else, step bounds, dry run
//  (f) page fit: no page overflows its sheet and none ends with a gap
// Names in here are made up.
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = rd("index.html"), FX = require("./test_fixtures/hs_planning_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const count = (s, x) => s.split(x).length - 1;
const blockOf = (s, A, B) => { const a = s.indexOf(A), b = s.indexOf(B, a); return a < 0 || b < 0 ? "" : s.slice(a, b + B.length); };

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const NBLK = blockOf(SRC, "  // NB_HSPLAN_START", "  // NB_HSPLAN_END\n"), IBLK = blockOf(IX, "// HSPLANNING_START", "// HSPLANNING_END\n");
ok("notebooks.js: one block, right under the Planning path's pages", NBLK && count(SRC, "NB_HSPLAN_START") === 1 && count(SRC, "NB_HSPLAN_END") === 1 && SRC.indexOf("  // PLANPATH_END\n  // NB_HSPLAN_START") > 0);
ok("index.html: one block, right under the Planning path's card", IBLK && count(IX, "HSPLANNING_START") === 1 && count(IX, "HSPLANNING_END") === 1 && IX.indexOf("// PLANPATH_END\n// HSPLANNING_START") > 0 && IX.indexOf("// HSCOURSES_END") < IX.indexOf("// HSPLANNING_START"));
ok("both blocks date her word and give her rules", [NBLK, IBLK].every((b) => /2026-12-29/.test(b) && /Yes, build all 17/.test(b) && /memorized/.test(b) && /second system/.test(b)));
ok("no kid or family name in either block's code", !NAMES.test(code(NBLK)) && !NAMES.test(code(IBLK)));
ok("notebooks.js block: no DOM, no Firebase, reads the app only through the path's own hook", !/db\.ref|firebase|document\.|getElementById/i.test(code(NBLK)) && (code(NBLK).match(/window\.[A-Za-z]+/g) || []).every((w) => w === "window.haPlanPathOf"));
const refs = code(IBLK).match(/db\.ref\([^)]*\)/g) || [];
ok("index.html block: one Firebase path, the one field planPath/step, behind db && !_dryRun()", J(refs) === J(['db.ref("notebookSettings/"+kid+"/planPath/step")']) && /if\(typeof db!=="undefined"&&db&&!_dryRun\(\)\) db\.ref\(/.test(IBLK));
ok("no whole-node write, no remove, no transaction of its own", !/\.update\(|\.push\(|\.transaction\(|\.remove\(/.test(code(IBLK)) && count(code(IBLK), ".set(") === 1);
ok("no card, deck or unit comes with the class", !/STARTER_UNITS|gruEnroll|_ustWrite|_ustApply|mastery|HS_CLASS_REG|decks?:/.test(code(IBLK)) && !/HS_CLASS_PAGES|mastery|unitStudies/.test(code(NBLK)));
ok("never called a credit", !/credit/i.test(code(IBLK)) && !/credit/i.test(code(NBLK)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── (b) the fixture ────────────────────────────────────────────────────────────────────────────────────────
console.log("(b) the fixture");
const IX0 = FX.out(IX), SRC0 = FX.nb(SRC), CH = require("./test_fixtures/control_chain.js");
ok("it cuts exactly the two blocks", IX0 === IX.replace(IBLK, "") && SRC0 === SRC.replace(NBLK, "") && IX0.length < IX.length && SRC0.length < SRC.length);
ok("…and leaves a tree without it alone", FX.out(IX0) === IX0 && FX.nb(SRC0) === SRC0);
ok("it is in the control chain, ahead of the Planning path's fixture", CH.files().indexOf("hs_planning_out.js") >= 0 && CH.files().indexOf("hs_planning_out.js") < CH.files().indexOf("plan_path_out.js") && FX.controlChain === "2027-01-03j");
ok("the Planning path's fixture takes it out first", !/hsk[A-Z]|HSK_|nbPlanPath/.test(require("./test_fixtures/grade78_out.js").out(require("./test_fixtures/plan_path_out.js").out(IX)).split("\n").filter((l) => l.length < 5000).join("\n")));

// ── loading the notebook library ───────────────────────────────────────────────────────────────────────────
const TYPES = { ben: "lib12", tia: "lib34", lee: "lib56", sam: "lib78", zara: "g4" };
const load = (s, hook) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; if (hook) w.haPlanPathOf = hook; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(SRC0);
const DATES = { monday: "January 4, 2027", tuesday: "January 5, 2027", wednesday: "January 6, 2027", thursday: "January 7, 2027", friday: "January 8, 2027" };
const PI = { name: "Ari Bell Example", address: "12 Oak Lane\nSpringfield, IL 62701", mom_phone: "555-201-0100" };
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade: "", weekNum: "week19", weekDates: "Jan 4–8, 2027",
  weekData: { dates: Object.assign({}, DATES), tasks: [] }, extraPages: {}, personal: PI }, extra || {});
const norm = (s) => String(s).replace(/rsp\d+/g, "rspN");
const both = (o) => (o ? norm((o.student || "") + "\n<<P>>\n" + (o.parent || "")) + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.reasoningLadderCursor, o.warnings]) : "null");
const gen = (N, kid, extra) => { try { return both(N.generate(kid, ctxFor(kid, extra))); } catch (e) { return "THROW " + e.message; } };
const pagesOf = (html) => { const out = []; let i = 0; for (;;) { const a = html.indexOf('<div class="page" data-psk="', i); if (a < 0) break; let b = html.indexOf('<div class="page-label">', a); if (b < 0) b = html.indexOf("</body>", a); if (b < 0) b = html.length; out.push(html.slice(a, b)); i = b; } return out; };
const kindOf = (p) => (/data-psk="([^"]+)"/.exec(p) || [])[1];
const pl = (kid, grade, step, extra) => NB.generate(kid, ctxFor(kid, Object.assign({ grade: grade, planPath: { on: true, step: step } }, extra || {})));

// ── (c) off, or steps 1 to 6: as before ────────────────────────────────────────────────────────────────────
console.log("(c) off, or on steps 1 to 6 → byte for byte as without the class");
const KIDS = ["zed", "ben", "tia", "lee", "sam", "zara"].concat(Object.keys(NB.GENERATORS).slice(0, 2));
for (const kid of KIDS) for (const extra of [{}, { planPath: { on: false, step: 9 } }, { planPath: null }, { planPath: { on: true, step: 1 } }, { planPath: { on: true, step: 4 } }, { planPath: { on: true, step: 6 } }, { planPath: { on: true, step: 6 }, nbPageTags: true }]) {
  const a = gen(NB, kid, extra), b = gen(OLD, kid, extra);
  ok(kid + " " + J(extra) + ": as before", a === b && !/^THROW/.test(a), [a.length, b.length]);
}
ok("a step that is no step (0, 13, junk) is handed to the path as before", [0, 13, "x"].every((n) => gen(NB, "sam", { planPath: { on: true, step: n } }) === gen(OLD, "sam", { planPath: { on: true, step: n } })));
ok("the path's six steps are still six; the class's six are listed beside them as 7 to 12", NB.planPath.steps.length === 6 && J(NB.planPath.hs.map((s) => s.n)) === J([7, 8, 9, 10, 11, 12]) && OLD.planPath.hs === undefined);

// ── (d) steps 7 to 12 ──────────────────────────────────────────────────────────────────────────────────────
console.log("(d) the class's pages");
const HS = NB.planPath.hs, KEYS = ["hours", "ahead", "test", "notes", "paper", "review"];
ok("six steps in order, each with a picture and a plain name", J(HS.map((s) => s.key)) === J(KEYS) && HS.every((s) => s.emoji && s.label && !/credit/i.test(s.label)));
const blank = (pg) => (pg.match(/<td[^>]*>([\s\S]*?)<\/td>/g) || []).every((c) => /^<td[^>]*>(<span class="psk-box"[^>]*><\/span>)?<\/td>$/.test(c));
const grows = (pg) => count(pg, 'class="psk-card" style="flex:1;min-height:0;display:flex;flex-direction:column;"') === 1;
for (let n = 7; n <= 12; n++) {
  const o = pl("sam", "9th Grade", n), S = pagesOf(o.student), K = pagesOf(o.parent), st = HS[n - 7], w = "Step " + (n - 6) + " of 6";
  ok("step " + n + ": two pages a week, the week plan and " + st.label, S.length === 2 && J(S.map(kindOf)) === J(["hs-plan", "hs-" + st.key]) && S.every((p) => p.indexOf(w) >= 0 && /high school class · notebook only/.test(p)), S.map(kindOf));
  ok("step " + n + ": the pages come last in the notebook, and the lower path's pages are not printed too", o.student.lastIndexOf('<div class="page"') === o.student.indexOf('<div class="page" data-psk="hs-' + st.key + '"') && !/data-psk="(plan|big|notes|graph)"/.test(o.student));
  ok("step " + n + ": the week plan has every class's due table, the long job strip, a box for each school day and the weekend, a tip and a look back", ["Class", "What I have to do", "Due", "I will work on it", "Done"].every((t) => S[0].indexOf("%;\">" + t + "</th>") >= 0) && count(S[0], 'data-psk-row="1"') === (n >= 10 ? 6 : 7) && count(S[0], 'data-hsk-strip="job"') === 1 && count(S[0], 'data-hsk-day="1"') === 6 && />Weekend</.test(S[0]) && /Mon 4/.test(S[0]) && count(S[0], 'data-psk-tip="1"') === 1 && /One thing I will change next week/.test(S[0]));
  ok("step " + n + ": the next test keeps a strip on the week plan once the test step is behind", count(S[0], 'data-hsk-strip="test"') === (n >= 10 ? 1 : 0));
  ok("step " + n + ": its page opens with one short how-to", count(S[1], 'data-hsk-how="' + st.key + '"') === 1 && /<b>How:<\/b>/.test(S[1]) && count(S[0], "data-hsk-how") === 0);
  ok("step " + n + ": the pages give the frame, never the plan (every table cell is empty)", S.every(blank));
  ok("step " + n + ": one part of each page grows to fill it, so no page ends with a gap", S.every(grows));
  ok("step " + n + ": the parent page says what to look for, how to help and when to move on", K.length === 1 && kindOf(K[0]) === "hs-guide" && /What to look for/.test(K[0]) && /Ask, do not tell/.test(K[0]) && /beside your own courses/.test(K[0]) && /When to move on/.test(K[0]) && /Not for the teen/.test(K[0]) && /no drill cards/.test(K[0]) && (n < 12 ? /Next step/.test(K[0]) && !/last step/.test(K[0]) : /last step/.test(K[0]) && !/Next step/.test(K[0])) && HS.every((s) => K[0].indexOf(s.label) >= 0) && count(K[0], 'data-hsk-row="1"') === 6 && /Steps 4 to 6 of the Planning path/.test(K[0]));
}
const pg = (n) => pagesOf(pl("sam", "9th Grade", n).student)[1];
ok("7 My week by the hour: seven days by fifteen hours, planned hours against real ones", count(pg(7), 'data-hsk-col="1"') === 7 && count(pg(7), 'data-hsk-hour="1"') === 15 && />7 AM</.test(pg(7)) && />9 PM</.test(pg(7)) && />Sat</.test(pg(7)) && />Sun</.test(pg(7)) && /Study hours I planned/.test(pg(7)) && /Study hours I really did/.test(pg(7)));
ok("8 Six weeks ahead: a row for each of six weeks, the crowded week named", count(pg(8), 'data-hsk-week="1"') === 6 && />This week</.test(pg(8)) && />In 5 weeks</.test(pg(8)) && /Tests and quizzes/.test(pg(8)) && /My most crowded week/.test(pg(8)) && /What I will start early/.test(pg(8)));
ok("9 Study for a test: sessions counted back, questions for a closed book, a look back after", count(pg(9), 'data-psk-row="1"') === 5 && /count back from test day/.test(pg(9)) && /quiz myself/.test(pg(9)) && count(pg(9), 'data-hsk-q="1"') === 7 && /with the book closed/.test(pg(9)) && /After the test/.test(pg(9)) && /What I got/.test(pg(9)));
ok("10 Notes I can study from: a skim first, two columns, a summary, what is not clear, saying it back on three days", /Before I read or listen/.test(pg(10)) && count(pg(10), 'data-hsk-note="1"') === 16 && /in my own words/.test(pg(10)) && /Summary/.test(pg(10)) && /Still not clear, and who I will ask/.test(pg(10)) && count(pg(10), 'data-psk-test="1"') === 1 && /two days later/.test(pg(10)) && /before the test/.test(pg(10)));
ok("11 A long paper or project: milestones from the bottom up, sources, two check-ins", count(pg(11), 'data-psk-row="1"') === 8 && /from the bottom up/.test(pg(11)) && count(pg(11), 'data-hsk-src="1"') === 5 && /Where I looked/.test(pg(11)) && /Halfway, on/.test(pg(11)) && /Two days before it is due/.test(pg(11)));
ok("12 Weekly review and goals: a line for each class, the plan against the week, what helped, one goal that can be counted", count(pg(12), 'data-hsk-class="1"') === 7 && /Where I stand/.test(pg(12)) && /Jobs planned/.test(pg(12)) && count(pg(12), 'data-hsk-help="1"') === 6 && /something I can count/.test(pg(12)) && /How I will know I reached it/.test(pg(12)));
ok("the two best supported study habits are taught: quizzing yourself, and spreading it over days", /quiz yourself with the book closed/.test(pg(9)) && /spread short sessions over several days/.test(pg(9)));
ok("the tip turns with the week, twelve of them", new Set(Array.from({ length: 12 }, (_, i) => /Try this week:<\/b> ([^<]+)/.exec(pagesOf(pl("sam", "9th Grade", 7, { weekNum: "week" + (i + 1) }).student)[0])[1])).size === 12);
ok("no dated days → Day 1 to Day 5 and the weekend", count(pagesOf(pl("sam", "9th Grade", 7, { weekData: { dates: {}, tasks: [] } }).student)[0], 'data-hsk-day="1"') === 6 && />Day 5</.test(pagesOf(pl("sam", "9th Grade", 7, { weekData: { dates: {}, tasks: [] } }).student)[0]));
const tagged = pagesOf(pl("sam", "9th Grade", 9, { nbPageTags: true, pageTurns: null }).student);
ok("tablet: both pages are tagged for the week, with picture-first names (so pages a day never makes them wait a turn)", J(tagged.map((p) => (/data-nb-name="([^"]*)"/.exec(p) || [])[1])) === J(["🗓️ Plan my week", "🧠 Study for a test"]) && tagged.every((p) => /data-nb-day="week"/.test(p)), tagged.map((p) => p.slice(0, 200)));
ok("every notebook kind prints it", KIDS.every((k) => pagesOf(NB.generate(k, ctxFor(k, { planPath: { on: true, step: 8 } })).student).length === 2));
const HOOK = load(SRC, (k) => (k === "sam" ? { on: true, step: 11 } : null));
ok("the app's hook is read when the context has none", J(pagesOf(HOOK.generate("sam", ctxFor("sam")).student).map(kindOf)) === J(["hs-plan", "hs-paper"]) && pagesOf(HOOK.generate("ben", ctxFor("ben")).student).length === 0);
ok("a name with < > & prints escaped", pagesOf(pl("sam", "9th Grade", 7, { kidName: "<b>Al & Co</b>" }).student)[0].indexOf("&lt;b&gt;Al &amp; Co&lt;/b&gt;") >= 0 && pagesOf(pl("sam", "9th Grade", 7, { kidName: "<b>Al & Co</b>" }).parent)[0].indexOf("<b>Al &") < 0);
ok("no personal info on a page", [7, 12].every((n) => { const o = pl("sam", "9th Grade", n); return pagesOf(o.student).concat(pagesOf(o.parent)).every((p) => p.indexOf("Oak Lane") < 0 && p.indexOf("555-201") < 0 && p.indexOf("Ari Bell") < 0); }));
ok("the header keeps the standard small line the high school notebook reads", pagesOf(pl("sam", "9th Grade", 7).student).every((p) => /letter-spacing:0\.2em;text-transform:uppercase/.test(p)));

// ── (e) the app side in a sandbox ──────────────────────────────────────────────────────────────────────────
console.log("(e) the class list, Save and the card");
const PBLK = blockOf(IX, "// PLANPATH_START", "// PLANPATH_END\n"), CBLK = blockOf(IX, "// HSCOURSES_START", "// HSCOURSES_END\n");
const mk = (o) => {
  o = o || {}; const writes = [], els = {}, enrolled = [];
  const ctx = { notebookSettings: { kai: {}, ben: {} }, momHere: () => o.mom !== false, _dryRun: () => !!o.dry, renderAll: () => { ctx.renders++; }, renders: 0, esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
    HA_LS: { setItem: () => {} }, db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) },
    STARTER_UNITS: {}, NB_LEVEL_CHOICES: ["7", "8"], unitStudies: {}, tab: "x", keepScroll: (s, f) => f(), gruEnroll: (id) => { enrolled.push(id); return true; }, _haMastReady: true,
    nbLevelGrade: (k) => ({ key: k === "kai" ? "9" : "7", from: "mom" }),
    document: { getElementById: (id) => els[id] || null, createElement: () => ({ style: {}, setAttribute() {} }), body: { appendChild: (e) => { els[e.id] = e; } } },
    window: { HoweNotebooks: { planPath: NB.planPath, notebookTypes: () => ["a", "b"] } } };
  vm.createContext(ctx);
  vm.runInContext('function nbAmPathCardHtml(kid){ return ""; }\nfunction nbSetupRowHtml(kid){ return ""; }\n' + CBLK + PBLK + (o.without ? "" : IBLK) + "\nfunction __st(){ return _hsc; }", ctx);
  ctx.writes = writes; ctx.enrolled = enrolled; return ctx;
};
const tick = (C, kid) => { C.hscOpen(kid); C.hscTick("planning"); C.hscSave(); return C.__st().msg; };
{ const C = mk(), all = C.hscAll(), c = all.find((x) => x.key === "planning");
  ok("the class is on the class list under Life skills, usual in 9th grade, with no parts", all.length === 1 && c && c.name === "Planning" && c.subject === "life" && J(c.usual) === J(["9"]) && J(c.parts) === "[]" && /no cards/.test(c.what) && C.hscAll() === all && C.hscAll().length === 1, all);
  ok("without the block it is not there", mk({ without: true }).hscAll().length === 0);
  C.hscOpen("kai"); const sheet = C.hscSheetHtml();
  ok("the sheet shows it", /Life skills/.test(sheet) && /data-hsc="planning"/.test(sheet) && />Planning</.test(sheet) && /usual in 9th grade/.test(sheet));
  C.hscClose();
  const m = tick(C, "kai");
  ok("Save on a new tick: the class's own word, then the path's two fields (step 7, on). Nothing else", C.writes.length === 3 && C.writes[0][1] === "notebookSettings/kai/courses/planning" && C.writes[0][2].on === true && J(C.writes.slice(1)) === J([["set", "notebookSettings/kai/planPath/step", 7], ["set", "notebookSettings/kai/planPath/on", true]]), C.writes);
  ok("no unit is enrolled and no card is added", C.enrolled.length === 0);
  ok("the message says there are no cards and where the pages print", /Kai is taking Planning\./.test(m) && /Planning has no cards: two planning pages a week print at the end of Kai\u2019s notebook, starting with step 7, My week by the hour\./.test(m) && !/already had these cards/.test(m) && !/drills/.test(m), m);
  ok("the notebook's hook now says step 7, and the class list says she is taking it", J(C.window.haPlanPathOf("kai")) === J({ on: true, step: 7 }) && C.hscOf("kai").length === 1 && C.hscOf("kai")[0].state === "on");
  C.hscTick("planning"); C.hscSave(); const m2 = C.__st().msg;
  ok("taking the tick away removes only the class's word; the path is left as it is, and the message says where to switch it off", J(C.writes.slice(3)) === J([["remove", "notebookSettings/kai/courses/planning"]]) && J(C.window.haPlanPathOf("kai")) === J({ on: true, step: 7 }) && /Planning pages keep printing until you switch the path off/.test(m2), [C.writes.slice(3), m2]);
}
{ const C = mk(); C.notebookSettings.kai.planPath = { on: true, step: 5 }; const m = tick(C, "kai");
  ok("a teen already on a lower step keeps that place: only the class's word is written, and the message says where the class is", C.writes.length === 1 && C.writes[0][1] === "notebookSettings/kai/courses/planning" && J(C.window.haPlanPathOf("kai")) === J({ on: true, step: 5 }) && /Kai is on step 5 of the Planning path, and that place is kept\. The class is steps 7 to 12/.test(m), [C.writes, m]); }
{ const C = mk(); C.notebookSettings.kai.planPath = { on: true, step: 9 }; const m = tick(C, "kai");
  ok("a teen already on one of the class's steps: nothing but the class's word", C.writes.length === 1 && /already on step 9/.test(m), m); }
{ const C = mk(); C.notebookSettings.kai.planPath = { step: 3 }; tick(C, "kai");
  ok("the path was off with an old lower step: it starts at step 7", J(C.writes.slice(1)) === J([["set", "notebookSettings/kai/planPath/step", 7], ["set", "notebookSettings/kai/planPath/on", true]])); }
{ const C = mk(); C.notebookSettings.kai.planPath = { step: 10 }; tick(C, "kai");
  ok("the path was off on one of the class's steps (taking it again): that step stands, one field written", J(C.writes.slice(1)) === J([["set", "notebookSettings/kai/planPath/on", true]]) && C.window.haPlanPathOf("kai").step === 10); }
{ const C = mk({ dry: true }); tick(C, "kai");
  ok("dry run: nothing to Firebase, saved on this device only", C.writes.length === 0 && C.notebookSettings.kai.planPath.on === true && C.notebookSettings.kai.planPath.step === 7); }
{ const C = mk({ mom: false }); C.hscOpen("kai");
  ok("not Mom: no sheet, no write, no start", C.__st() === null && C.hskClassStart("kai") === null && C.nbPlanPathWrite("kai", "step", 8) === false && C.writes.length === 0); }
{ const C = mk(); tick(C, "kai"); C.hscDone("planning");
  ok("Finished keeps the class with its day and leaves the path alone", C.writes.length === 4 && C.writes[3][1] === "notebookSettings/kai/courses/planning" && C.writes[3][2].on === false && C.writes[3][2].done > 0 && C.hscOf("kai")[0].state === "done"); }
// the card
{ const A = mk(), B = mk({ without: true }); let same = true;
  for (const st of [undefined, { on: true }, { on: true, step: 1 }, { on: true, step: 6 }, { step: 4 }]) { [A, B].forEach((X) => { if (st) X.notebookSettings.ben.planPath = Object.assign({}, st); else delete X.notebookSettings.ben.planPath; }); if (A.nbPlanPathCardHtml("ben") !== B.nbPlanPathCardHtml("ben") || J(A.window.haPlanPathOf("ben")) !== J(B.window.haPlanPathOf("ben"))) same = false; }
  ok("a child below 9th grade on steps 1 to 6, or off: the card and the hook are byte for byte as without the class", same);
  A.notebookSettings.ben.planPath = { on: true, step: 6 }; A.nbPlanPathNext("ben");
  ok("…and step 6 is still that child's last step: ➡ Next step writes nothing", A.writes.length === 0 && /The last step/.test(A.nbPlanPathCardHtml("ben")));
  A.nbPlanPathSetStep("ben", 3);
  ok("…and the lower steps are written through the path's own code", J(A.writes) === J([["set", "notebookSettings/ben/planPath/step", 3]]));
  A.notebookSettings.ben.planPath = { on: true, step: 9 };
  ok("a younger child Mom put on one of the class's steps sees them too", /id="hsk-steps"/.test(A.nbPlanPathCardHtml("ben")) && A.window.haPlanPathOf("ben").step === 9); }
{ const C = mk();
  ok("a teen, path off: the path's card with one line that points to the class list", /id="hsk-hint"/.test(C.nbPlanPathCardHtml("kai")) && />off</.test(C.nbPlanPathCardHtml("kai")) && /Tick it on Kai\u2019s class list/.test(C.nbPlanPathCardHtml("kai")) && /<\/div><\/div>$/.test(C.nbPlanPathCardHtml("kai")));
  C.notebookSettings.kai.planPath = { on: true, step: 6 }; const h = C.nbPlanPathCardHtml("kai");
  ok("a teen on step 6: all twelve steps, the class's six under their own heading, and ➡ Next step", count(h, "nbPlanPathSetStep(") === 12 && /id="hsk-steps"/.test(h) && NB.planPath.hs.every((s) => h.indexOf(s.n + ". " + s.emoji + " " + s.label) > 0) && /nbPlanPathNext\('kai'\)/.test(h) && !/The last step/.test(h) && /step 6 of 6/.test(h));
  for (let i = 0; i < 8; i++) C.nbPlanPathNext("kai");
  ok("➡ Next step walks 7 to 12, one field each, and stops at 12", J(C.writes) === J([7, 8, 9, 10, 11, 12].map((n) => ["set", "notebookSettings/kai/planPath/step", n])) && C.window.haPlanPathOf("kai").step === 12 && C.renders === 6);
  const h12 = C.nbPlanPathCardHtml("kai");
  ok("step 12: the last step, said as the class's step 6 of 6", /The last step/.test(h12) && !/nbPlanPathNext/.test(h12) && /Planning, the high school class: step 6 of 6/.test(h12) && /12\. 🎯 Weekly review and goals <span style="color:#0f766e">— this week/.test(h12));
  C.nbPlanPathSetStep("kai", 9);
  ok("any step can be tapped, in any order", J(C.writes[6]) === J(["set", "notebookSettings/kai/planPath/step", 9]) && C.window.haPlanPathOf("kai").step === 9);
  ok("step bounds: 0, 13, 7.5 and a word are refused", [0, 13, 7.5, "9"].every((v) => C.nbPlanPathWrite("kai", "step", v) === false) && C.writes.length === 7);
  C.nbPlanPathSetOn("kai", false);
  ok("switching the path off is the path's own one-field remove", J(C.writes[7]) === J(["remove", "notebookSettings/kai/planPath/on"]) && C.window.haPlanPathOf("kai") === null);
  ok("the card never says credit", !/credit/i.test(h + h12)); }

// ── (f) page fit ───────────────────────────────────────────────────────────────────────────────────────────
console.log("(f) page fit");
let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
if (!pw) { console.log("  skip — Playwright not available"); finish(); }
else (async () => {
  let b; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); return finish(); }
  const page = await b.newPage({ viewport: { width: 900, height: 1100 } });
  const worst = [], gaps = [];
  for (const [kid, grade, days] of [["sam", "9th Grade"], ["sam", "11th Grade", { monday: DATES.monday, wednesday: DATES.wednesday }], ["lee", "6th Grade"], ["zara", "4th Grade"], ["zed", "", {}]]) for (let n = 7; n <= 12; n++) {
    const o = pl(kid, grade, n, Object.assign({ weekNum: "week" + (10 + n), kidName: kid === "zed" ? "Maximiliana-Josephine" : undefined }, days ? { weekData: { dates: days, tasks: [] } } : {}));
    for (const h of [o.student, o.parent]) {
      await page.setContent(h, { waitUntil: "load" });
      const r = await page.evaluate(() => { const ps = [...document.querySelectorAll(".page[data-hsk]")]; if (!ps.length) return { ov: -1, gap: 0 }; let m = 0, g = 0;
        ps.forEach((p) => { const r = p.getBoundingClientRect(); m = Math.max(m, p.scrollHeight - p.clientHeight); p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; });
          if (p.getAttribute("data-hsk") !== "guide") { const body = p.querySelector(".psk-p"), kids = [...body.children], last = kids[kids.length - 1].getBoundingClientRect(), bb = body.getBoundingClientRect(); g = Math.max(g, bb.bottom - last.bottom);
            for (let i = 1; i < kids.length; i++) g = Math.max(g, kids[i].getBoundingClientRect().top - kids[i - 1].getBoundingClientRect().bottom); } });
        return { ov: m, gap: g }; });
      worst.push([kid + " " + n, r.ov]); gaps.push([kid + " " + n, r.gap]);
    }
  }
  await b.close();
  ok("no page (student or parent, 5 notebooks × 6 steps) overflows its 8.5×11in sheet", worst.every((x) => x[1] >= 0 && x[1] <= 1), worst.filter((x) => x[1] < 0 || x[1] > 1));
  ok("no student page has a gap: the parts sit a few points apart and the last one ends at the bottom of the page", gaps.every((x) => x[1] <= 12), gaps.filter((x) => x[1] > 12));
  finish();
})();
function finish() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

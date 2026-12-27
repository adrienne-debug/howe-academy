/*
 * test_setup_survey.js — 🧭 SETUPSURVEY, the new family's set-up survey, first version (her go 2026-12-24: "survey screens yes go").
 * Runs the block itself (sliced from the index.html beside this file) with the doors it saves through replaced by recorders, so
 * the test sees exactly which door is asked for what, and which paths the one update holds. Writes nothing.
 * run: node test_setup_survey.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const A = src.indexOf("// SETUPSURVEY_START"), B = src.indexOf("// SETUPSURVEY_END");
ok("the block is there once", A > 0 && B > A && src.indexOf("// SETUPSURVEY_START", A + 1) < 0);
const block = src.slice(A, B);
ok("it sits right after the subject map", src.slice(0, A).endsWith("// SURVEYMAP_END\n"));
ok("the listener hook line is there once", src.split('if(typeof svyListen==="function") svyListen();').length === 2);
ok("no shuffle emoji", block.indexOf("\u{1F500}") < 0);
const noBooks = b => b.slice(0, b.indexOf("// SVYBOOKS — ")) + b.slice(b.indexOf("// SVYBOOKS (end)"));   // 📚 SVYBOOKS (2026-12-27, test_setup_books.js) has its own writes and its own test
ok("every write is guarded for the dry run", (noBooks(block).match(/db\.ref\(/g) || []).length === 3 && (noBooks(block).match(/db&&!_dryRun\(\)\) db\.ref\(/g) || []).length === 2 && /_svyListening\|\|typeof db==="undefined"\|\|!db/.test(block));
ok("no whole-node set", !/db\.ref\("(settings|notebookSettings|settings\/setup)"\)\.set\(/.test(block));
ok("a same-screen redraw keeps its scroll place", /function svyDraw\(\)\{[^]*?keepScroll\("#svy-body"/.test(block));
const FX = require("./test_fixtures/setup_survey_out.js");
const outS = FX.out(src);
ok("fixture: nothing of the block is left", !/SETUPSURVEY|function svy[A-Z]|SVY_|svyListen/.test(outS) && outS.length < src.length);
ok("fixture: a tree without it comes back as it is", FX.out(outS) === outS);

// ── a pretend app around the block ──
function boot(o) {
  o = o || {};
  const calls = [], updates = [], sets = [];
  const store = {};
  const S = {
    console, Date, JSON, Math, Object, Array, String, Number, parseInt, isFinite,
    HA_LS: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    ROSTER: o.kids || ["robin", "sam"],
    notebookSettings: o.ns || {},
    unitStudies: o.units || {},
    NB_LEVEL_CHOICES: ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8"],
    SVM_ROWS: [["reading", "📖", "Reading", ["reading"]], ["language", "🗣", "Language", ["words"]], ["writing", "✏️", "Writing", ["writing"]], ["math", "🔢", "Math", ["numbers"]],
      ["science", "🔬", "Science", ["science"]], ["world", "🌍", "History and geography", ["world"]], ["arts", "🎨", "Art and music", ["arts"]], ["health", "🍎", "Health and safety", ["health"]], ["memory", "🧠", "Memory work", ["memory"]]],
    STARTER_UNITS: { pk_letters: () => ({ family: "reading" }), pk_numbers: () => ({ family: "numbers" }) },
    _mom: o.mom !== false, _dry: !!o.dry, grades: o.grades || { robin: "1", sam: "4" }, dials: o.dials || {}, pt: o.pt || {}, short: o.short || {}, shortDays: {},
    nbPlan: o.nbPlan || {}, gru: o.gru || {}, pku: o.pku || {},
    esc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1),
    document: undefined
  };
  S.momHere = () => S._mom; S._dryRun = () => S._dry;
  S.db = o.nodb ? null : { ref: p => ({ update: v => updates.push([p || "", JSON.parse(JSON.stringify(v))]), set: v => sets.push([p, v]), on: () => {} }) };
  S.nbLvLabel = k => k === "PreK" ? "Pre-K" : k === "K" ? "Kindergarten" : k + " Grade"; S.nbLvShort = k => k === "PreK" ? "Pre-K" : k === "K" ? "K" : k + (k === "1" ? "st" : k === "2" ? "nd" : k === "3" ? "rd" : "th");
  S.nbLevelGrade = k => S.grades[k] ? { key: S.grades[k], from: "family" } : null;
  S.nbSetGradeOverride = (k, v) => { calls.push(["grade", k, v]); S.grades[k] = v; };
  S.mldBandFor = g => g < 0 ? { min: 12 } : g <= 2 ? { min: 15 } : g <= 4 ? { min: 25 } : { min: 35 };
  S.mldDial = k => ({ minutes: S.dials[k] || null, sittings: 1, stored: !!S.dials[k] });
  S.mldSet = (k, m, s) => { calls.push(["dial", k, m, s]); S.dials[k] = m; return { moved: [1] }; };
  S.ptwOf = k => S.pt[k] ? { on: true, perDay: S.pt[k], from: "saved" } : { on: true, perDay: (parseInt(S.grades[k], 10) >= 5 ? 5 : (S.grades[k] === "PreK" || S.grades[k] === "K") ? 3 : 4), from: "grade" };
  S.ptwSet = (k, f, v) => { calls.push(["pages", k, f, v]); S.pt[k] = v; };
  S.nbShortOf = k => S.short[k] === true; S.nbSetShort = (k, on) => { calls.push(["short", k, on]); S.short[k] = on; };
  S.nbShortDaysOf = k => { const d = Object.keys(S.shortDays[k] || {}); return d.length ? d : null; };
  S.nbToggleShortDay = (k, d) => { calls.push(["day", k, d]); S.shortDays[k] = S.shortDays[k] || {}; if (S.shortDays[k][d]) delete S.shortDays[k][d]; else S.shortDays[k][d] = true; };
  S.nbSetupPlan = k => S.nbPlan[k] || null; S.nbSetupGo = k => { calls.push(["notebook", k]); return true; };
  // the 1st grade and up start asks the survey itself (as the live one does); the Pre-K one is wrapped by the block
  S.svmRowOf = (u, id) => ({ reading: "reading", numbers: "math", science: "science" })[u && u.family] || "";
  S.svmRowsFor = g => S.SVM_ROWS.map(r => ({ key: r[0], units: r[0] === "math" && g ? [{ id: "m", name: "Math Fluency Path", stage: 1 }] : [] }));
  S.gruGrade = k => (S.gru[k] ? S.grades[k] : "");
  const enrol = (k, pl) => pl.forEach(p => { const u = S.unitStudies[p.id] = S.unitStudies[p.id] || { title: p.name }; u.enrolled = u.enrolled || {}; u.enrolled[k] = true; });
  S.gruMsg = {}; S.pkuMsg = {}; S.slow = o.slow || null; S.timers = []; if (o.slow) S.setTimeout = fn => { S.timers.push(fn); };
  S.gruPlan = k => (S.gru[k] || []).filter(p => { const a = S.svySubject(k, p.row); return a === "ours"; }).map(p => Object.assign({ id: p.name }, p)).filter(p => !((S.unitStudies[p.id] || {}).enrolled || {})[k]);
  S.gruGo = k => { const pl = S.gruPlan(k); calls.push(["units", k, pl.map(p => p.name)]); if (S.slow) { S.gruMsg[k] = "Starting\u2026"; S.slow.push(() => { enrol(k, S.slowDrop ? pl.slice(1) : pl); S.gruMsg[k] = "Started"; }); } else enrol(k, pl); return true; };
  S.pkuPlan = k => (S.pku[k] || []).slice(); S.pkuGo = k => { calls.push(["pkunits", k, S.pkuPlan(k).map(p => p.name)]); enrol(k, S.pkuPlan(k)); return true; };
  S.paceKidRowHtml = kids => "<kid-row>"; S.saMomDayHtml = () => "<stage-notes>";
  S.rfSavedBy = o.rf || {}; S.rfSaved = k => S.rfSavedBy[k] || {}; S.rfOn = k => S.rfSaved(k).on !== false;
  S.NBLADDER_NAMES = { reading: "📖 Reading passages", number: "🔢 Number thinking", reasoning: "🧠 Thinking puzzles", words: "📖 Word of the day", language: "✏️ Language — spelling, capitals, usage" };
  S.lad = o.lad || {}; S.nbLadderCtx = k => S.lad[k] || null; S.haNbContext = k => ({ kid: k, ladders: S.lad[k] || null, other: 1 }); S.nbSetupRowHtml = k => "<setup-row>";
  S.planAll = o.planAll || {}; S.gruPlanAll = k => (S.planAll[k] || []).slice(); S.cardsOf = o.cardsOf || {}; S.items = o.items || {};
  S.svmUnits = () => [{ id: "mf", name: "Math Fluency", row: "math", grades: { "3": { stage: 7, what: "times tables" }, "5": { stage: 9, what: "fractions" } } }, { id: "frac", name: "Fractions", row: "math", grades: { "5": { stage: 6, what: "" } } },
    { id: "clock", name: "Clock", row: "math", grades: { "3": { stage: 6, what: "" } } }, { id: "sci", name: "Science Starters", row: "science", grades: { "3": { stage: 8, what: "" }, "5": { stage: 19, what: "" } } }];
  S.svmCode = id => ({ id: id, code: true }); S._ustCards = (src, st) => (src && src.id === "frac" && S.noFrac) ? [] : [{ _dk: "deck-" + src.id }]; S.masteryFromApp = () => S.items;
  S.keepScroll = (sel, fn) => fn(); S.renderAll = () => { calls.push(["renderAll"]); };
  S.window = S; vm.createContext(S);
  vm.runInContext(block + "\n;this.T={get svy(){return _svy;},set svy(v){_svy=v;},get fam(){return svyFam;},set fam(v){svyFam=v;},svyNew,svySave,svySavePaths,svyHtml};" +
    "this.svySubject=svySubject;this.svyFaith=svyFaith;this.svyUse=svyUse;this.svyOwnPractice=svyOwnPractice;this.svyBand=svyBand;this.svyNbMin=svyNbMin;this.svyDrillChoices=svyDrillChoices;this.svyPageChoices=svyPageChoices;" +
    "this.F={svyPickUse,svyPickFaith,svyPickGrade,svyPickMin,svyPickPages,svyPickShort,svyPickDay,svyPickSubject,svyPickOwn,svyPickStart,svyStartPlan,svyGo,svyInviteHtml,svyInviteOff,svyDoorHtml,svyOpen,svyUsing,svyDayLine,svyChanges};this.wrapped={paceKidRowHtml,saMomDayHtml,pkuPlan};this.F.svyPickLevel=svyPickLevel;this.F.svyPlcGrade=svyPlcGrade;this.F.svyPlcHook=svyPlcHook;this.F.svyPickTab=svyPickTab;Object.assign(this.F,{svyGapNone,svyGapRow,svyGapKid,svyFull,svyGaps,svyGapAmount,svyPickKid});this.svyLevel=svyLevel;", S);
  return { S, calls, updates, sets, store };
}

console.log("\nA family that never opened the survey");
{ const { S, updates, sets } = boot();
  ok("content setting reads secular", S.svyFaith() === "secular" && S.svyFaith("robin") === "secular");
  ok("every subject reads \"ours\"", S.SVM_ROWS.every(r => S.svySubject("robin", r[0]) === "ours"));
  ok("no use, no practice beside", S.svyUse() === "" && S.svyOwnPractice("robin", "math") === false);
  ok("nothing is written on load", updates.length === 0 && sets.length === 0); }

console.log("\nHow much a day, by grade");
{ const { S } = boot();
  ok("recommended pages: 3 Pre-K and K, 4 for 1st to 4th, 5 from 5th", ["PreK", "K", "1", "2", "3", "4", "5", "8"].map(g => S.svyBand(g).pages).join() === "3,3,4,4,4,4,5,5");
  ok("about minutes at the recommended pages", ["K", "1", "3", "6"].map(g => S.svyNbMin(g, S.svyBand(g).pages)).join() === "25,30,40,45");
  ok("a page more or less: 6 minutes to 2nd, 8 from 3rd", S.svyNbMin("1", 5) === 36 && S.svyNbMin("1", 3) === 24 && S.svyNbMin("4", 5) === 48 && S.svyNbMin("4", 3) === 32);
  ok("three page choices around the recommended one", S.svyPageChoices("1").join() === "3,4,5" && S.svyPageChoices("6").join() === "4,5,6");
  ok("Light, Regular, Full around the grade's dial start", S.svyDrillChoices("1").join() === "10,15,20" && S.svyDrillChoices("4").join() === "15,25,35" && S.svyDrillChoices("PreK").join() === "7,12,17" && S.svyDrillChoices("6").join() === "25,35,45");
  ok("no grade, no numbers", S.svyBand("") === null && S.svyDrillChoices("").length === 0); }

console.log("\nA new family: two new children");
{ const t = boot({ nbPlan: { robin: { type: "lib12", todo: true, label: "1st–2nd" } }, gru: { robin: [{ name: "Math Fluency Path", row: "math" }, { name: "Sight Words Path", row: "reading" }], sam: [{ name: "Science Starters", row: "science" }] } });
  const { S, calls, updates } = t; S.T.svy = S.T.svyNew(); const d = S.T.svy;
  ok("a new child opens on the recommended amounts", d.kids.robin.min === 15 && d.kids.robin.pages === 4 && d.kids.sam.min === 25 && d.kids.sam.pages === 4 && d.kids.robin.start === true && !d.kids.robin.using);
  S.F.svyPickUse("extra");
  ok("extra practice: Light cards and Short practice to start", d.kids.robin.min === 10 && d.kids.robin.short === true);
  S.F.svyPickUse("main"); S.F.svyPickFaith("christian");
  ok("main school: back on Regular and the full notebook", d.kids.robin.min === 15 && d.kids.robin.short === false && d.kids.robin.pages === 4);
  S.F.svyPickSubject(0, "reading", "own"); S.F.svyPickOwn(0, "reading", true); S.F.svyPickSubject(-1, "arts", "skip"); S.F.svyPickPages(1, 5);
  ok("\"Same for everyone\" sets the row for every child", d.kids.robin.subj.arts === "skip" && d.kids.sam.subj.arts === "skip");
  ok("the plan lists what would start, with the answers on the screen", S.F.svyStartPlan("robin").units.join() === "Math Fluency Path" && S.F.svyStartPlan("robin").notebook === "1st–2nd");
  ok("looking at the plan saves nothing", updates.length === 0 && calls.length === 0 && S.svySubject("robin", "reading") === "ours");
  d.step = 4; const html = S.T.svyHtml();
  ok("plan screen: Save, the children, own and skipped rows", /svySave\(\)/.test(html) && /Robin/.test(html) && /Your own:<\/b> Reading/.test(html) && /Skipped:<\/b> Art and music/.test(html));
  ok("Save goes through", S.T.svySave() === true);
  ok("the answers go in ONE multi-path update at the root", updates.length === 1 && updates[0][0] === "");
  const p = updates[0][1];
  ok("exactly these paths", Object.keys(p).sort().join("|") === ["notebookSettings/robin/setup/ownPractice/reading", "notebookSettings/robin/setup/subjects/arts", "notebookSettings/robin/setup/subjects/reading", "notebookSettings/sam/setup/subjects/arts", "settings/setup/doneAt", "settings/setup/faith", "settings/setup/use"].join("|"), Object.keys(p));
  ok("with these values", p["settings/setup/use"] === "main" && p["settings/setup/faith"] === "christian" && p["notebookSettings/robin/setup/subjects/reading"] === "own" && p["notebookSettings/robin/setup/ownPractice/reading"] === true && p["notebookSettings/sam/setup/subjects/arts"] === "skip");
  ok("the readers answer from the saved answers", S.svySubject("robin", "reading") === "own" && S.svyOwnPractice("robin", "reading") && S.svySubject("sam", "arts") === "skip" && S.svyFaith() === "christian" && S.svyUse() === "main");
  const of = k => calls.filter(c => c[1] === k).map(c => c[0]).join();
  ok("Robin: the notebook, pages a day, the dial, then the one-tap start", of("robin") === "notebook,pages,dial,units", of("robin"));
  ok("the one-tap left out the row on \"our own\"", JSON.stringify(calls.find(c => c[0] === "units" && c[1] === "robin")[2]) === '["Math Fluency Path"]');
  ok("Sam: 5 pages a day, 25 minutes, Science started", JSON.stringify(calls.filter(c => c[1] === "sam")) === JSON.stringify([["pages", "sam", "perDay", 5], ["dial", "sam", 25, 1], ["units", "sam", ["Science Starters"]]]), calls.filter(c => c[1] === "sam"));
  ok("no grade door: the grades did not change", !calls.some(c => c[0] === "grade"));
  ok("a second Save does nothing", S.T.svySave() === false && updates.length === 1);
  ok("the last screen says what was done", /Saved/.test(S.T.svyHtml()) && /started Math Fluency Path/.test(S.T.svyHtml())); }

console.log("\nA family already using the app");
{ const units = { sci: { title: "Science Starters", family: "science", enrolled: { sam: true }, kidStage: { sam: 8 } } };
  const t = boot({ units, dials: { sam: 30 }, pt: { sam: 6 }, gru: { sam: [{ name: "Fractions", row: "math" }] }, kids: ["sam"], grades: { sam: "4" } });
  const { S, calls, updates } = t; S.T.svy = S.T.svyNew(); const d = S.T.svy.kids.sam;
  ok("the child is seen as already going", d.using === true && S.F.svyUsing("sam"));
  ok("opens on what the child has now", d.min === 30 && d.pages === 6 && d.short === false && d.start === false);
  S.F.svyPickUse("light");
  ok("picking a use does not move a child who is already going", d.min === 30 && d.pages === 6 && d.short === false);
  S.T.svy.step = 2; const h2 = S.T.svyHtml();
  ok("children screen: Now line for an amount off the three choices", /Now: about 30 minutes a day \(kept\)/.test(h2) && /Now: 6 pages a day/.test(h2));
  ok("children screen: one even row of three", (h2.match(/grid-template-columns:repeat\(3,1fr\)/g) || []).length === 2 && !/flex-wrap:wrap[^>]*>\s*<button[^>]*svyPickMin/.test(h2));
  ok("children screen: Recommended marks and about minutes", (h2.match(/Recommended/g) || []).length === 2 && /about 25 min/.test(h2) && /about 40 min/.test(h2));
  S.T.svy.step = 3; S.T.svy.tab = "sam";
  ok("subjects screen: the unit the child is on, with its stage", /On now:<\/b> Science Starters \(Stage 8\)/.test(S.T.svyHtml()));
  ok("subjects screen: nine rows, three answers each", (S.T.svyHtml().match(/>Use yours</g) || []).length === 9 && (S.T.svyHtml().match(/>We have our own</g) || []).length === 9 && (S.T.svyHtml().match(/>Skip</g) || []).length === 9);
  S.T.svySave();
  ok("Save with nothing moved: only the family lines are written", Object.keys(updates[0][1]).sort().join() === "settings/setup/doneAt,settings/setup/faith,settings/setup/use", Object.keys(updates[0][1]));
  ok("no door is touched for the child", calls.length === 0, calls); }
{ const units = { sci: { title: "Science Starters", family: "science", enrolled: { sam: true } } };
  const t = boot({ units, dials: { sam: 30 }, gru: { sam: [{ name: "Fractions", row: "math" }] }, kids: ["sam"], grades: { sam: "4" }, ns: { sam: { setup: { subjects: { math: "own" }, ownPractice: { math: true } } } } });
  const { S, calls, updates } = t; S.T.svy = S.T.svyNew(); const d = S.T.svy.kids.sam;
  ok("saved answers come back on the screen", d.subj.math === "own" && d.own.math === true);
  S.F.svyPickSubject(0, "math", "ours"); S.F.svyPickMin(0, 25); S.F.svyPickStart(0, true); S.T.svySave();
  const p = updates[0][1];
  ok("back to \"ours\" clears the saved row and its practice mark", p["notebookSettings/sam/setup/subjects/math"] === null && p["notebookSettings/sam/setup/ownPractice/math"] === null);
  ok("only what Mom moved: the dial, and the start she ticked", JSON.stringify(calls) === JSON.stringify([["dial", "sam", 25, 1], ["units", "sam", ["Fractions"]]]), calls); }

console.log("\nShort practice and its days");
{ const t = boot({ kids: ["robin"], grades: { robin: "2" } }); const { S, calls } = t; S.T.svy = S.T.svyNew();
  S.F.svyPickUse("extra"); S.F.svyPickDay(0, "monday"); S.F.svyPickDay(0, "wednesday"); S.F.svyPickStart(0, false); S.T.svySave();
  ok("Short practice on, two practice days, Light cards; no pages door", JSON.stringify(calls) === JSON.stringify([["short", "robin", true], ["day", "robin", "monday"], ["day", "robin", "wednesday"], ["dial", "robin", 10, 1]]), calls); }

console.log("\nA new grade");
{ const t = boot({ kids: ["robin"], grades: {} }); const { S, calls } = t; S.T.svy = S.T.svyNew();
  ok("no grade: no amounts picked for the child", S.T.svy.kids.robin.min === null);
  S.F.svyPickGrade(0, "K"); S.F.svyPickGrade(0, "9th");
  ok("a grade off the list is not taken", S.T.svy.kids.robin.grade === "K" && S.T.svy.kids.robin.min === 15 && S.T.svy.kids.robin.pages === 3);
  S.T.svySave();
  ok("the grade is saved first, through the Notebook grade door", calls[0].join() === "grade,robin,K" && calls.some(c => c[0] === "dial")); }

console.log("\nGuards");
{ const t = boot({ mom: false }); const { S, calls, updates, sets } = t; S.T.svy = S.T.svyNew();
  ok("not Mom: Save does nothing", S.T.svySave() === false && updates.length === 0 && calls.length === 0);
  S.F.svyInviteOff(); ok("not Mom: the note cannot be closed", sets.length === 0 && S.F.svyInviteHtml() === "" && S.F.svyDoorHtml() === ""); }
{ const t = boot({ dry: true }); const { S, updates, sets } = t; S.T.svy = S.T.svyNew(); S.F.svyPickSubject(0, "math", "skip"); S.T.svySave(); S.F.svyInviteOff();
  ok("dry run: nothing reaches the database", updates.length === 0 && sets.length === 0);
  ok("dry run: the last screen says so", /Dry run/.test(S.T.svyHtml())); }
{ const t = boot({ nodb: true }); const { S } = t; S.T.svy = S.T.svyNew(); ok("no database: Save still finishes", S.T.svySave() === true); }

console.log("\nThe door and the note");
{ const t = boot(); const { S, sets, calls } = t;
  ok("the note shows for a family that has not answered", /Set up school/.test(S.F.svyInviteHtml()) && /Not now/.test(S.F.svyInviteHtml()));
  ok("it rides in front of the stage notes on Mom's Day", S.wrapped.saMomDayHtml !== undefined && vm.runInContext("saMomDayHtml()", S).indexOf("svy-invite") >= 0 && vm.runInContext("saMomDayHtml()", S).endsWith("<stage-notes>"));
  ok("the door is on top of the Pace page, above the child row", /^<div id="svy-door"/.test(vm.runInContext('paceKidRowHtml([])', S)) && vm.runInContext('paceKidRowHtml([])', S).endsWith("<kid-row>"));
  ok("no other page is given a door", (block.match(/svyDoorHtml\(\)/g) || []).length === 2 && !/mpSchoolFrame|renderNotebook/.test(block));
  S.F.svyInviteOff();
  ok("Not now writes its one field and the note is gone for good", JSON.stringify(sets) === '[["settings/setup/inviteOff",true]]' && S.F.svyInviteHtml() === "" && calls.some(c => c[0] === "renderAll"));
  ok("the door stays", /svyOpen\(\)/.test(S.F.svyDoorHtml())); }
{ const t = boot(); const { S } = t; S.T.fam = { doneAt: 1 }; ok("a family that has answered sees no note", S.F.svyInviteHtml() === "" && /Last saved/.test(S.F.svyDoorHtml())); }

console.log("\nPre-K and Kindergarten one-tap start");
{ const t = boot({ kids: ["jo"], grades: { jo: "PreK" }, pku: { jo: [{ id: "pk_letters", name: "Letters" }, { id: "pk_numbers", name: "Numbers" }] }, ns: { jo: { setup: { subjects: { math: "skip" } } } } });
  const { S, calls } = t;
  ok("a skipped row is left out of the start", vm.runInContext('pkuPlan("jo")', S).map(p => p.name).join() === "Letters");
  S.T.svy = S.T.svyNew(); S.T.svySave();
  ok("Save starts the rest through the Pre-K door", JSON.stringify(calls.find(c => c[0] === "pkunits")) === '["pkunits","jo",["Letters"]]', calls); }

console.log("\nThe reading paths");
{ const t = boot({ kids: ["a", "b", "c", "d"], grades: { a: "1", b: "1", c: "1", d: "1" }, rf: { c: { on: true }, d: { on: false } }, ns: { b: { setup: { subjects: { reading: "own" } } }, c: { setup: { subjects: { reading: "skip" } } }, d: { setup: { subjects: { math: "skip" } } } } });
  const on = k => vm.runInContext("rfOn(" + JSON.stringify(k) + ")", t.S);
  ok("a child on \"use yours\" flows as before", on("a") === true);
  ok("Reading on \"our own\": the next reading unit does not start by itself", on("b") === false);
  ok("Mom\u2019s own switch ON for the child wins", on("c") === true);
  ok("another row on skip does not touch reading; Mom\u2019s OFF stays off", on("d") === false); }

console.log("\nThe notebook\u2019s own questions");
{ const all = () => ({ reading: { on: true, lv: 2 }, number: { on: true, lv: 3 }, reasoning: { on: true }, words: { on: true }, language: { on: false } });
  const t = boot({ kids: ["a", "b", "c", "d"], grades: { a: "1", b: "1", c: "1", d: "1" }, lad: { a: all(), b: all(), c: all() },
    ns: { b: { setup: { subjects: { reading: "own", math: "skip", language: "skip", science: "skip" } } }, c: { setup: { subjects: { reading: "own", math: "own" }, ownPractice: { reading: true } } } } });
  const ctx = k => vm.runInContext("haNbContext(" + JSON.stringify(k) + ")", t.S), row = k => vm.runInContext("nbSetupRowHtml(" + JSON.stringify(k) + ")", t.S);
  ok("a child on \"use yours\": the context is the one built before, untouched", ctx("a").ladders === t.S.lad.a && ctx("a").svyHeld === undefined && row("a") === "<setup-row>");
  const b = ctx("b");
  ok("own or skip: Read and answer, Number thinking and Word of the day are left out", b.ladders.reading.on === false && b.ladders.number.on === false && b.ladders.words.on === false);
  ok("Thinking puzzles stay; a ladder that was off stays as it was; levels are kept", b.ladders.reasoning.on === true && b.ladders.language.on === false && b.ladders.reading.lv === 2 && b.other === 1);
  ok("Mom\u2019s saved switches are not changed", t.S.lad.b.reading.on === true && t.S.lad.b.number.on === true && t.updates.length === 0 && t.sets.length === 0);
  ok("the Customize card says what is left out and why", /svy-nb-note/.test(row("b")) && /Reading passages: Reading is on \u201CWe have our own\u201D/.test(row("b")) && /Number thinking: Math is on \u201CSkip\u201D/.test(row("b")) && row("b").indexOf("<setup-row>") === 0);
  const c = ctx("c");
  ok("\"Yes, a little\" keeps that row\u2019s question; the other row is still left out", c.ladders.reading.on === true && c.ladders.number.on === false && !/Reading passages/.test(row("c")));
  ok("a child with no ladders: nothing to do", ctx("d").ladders === null && row("d") === "<setup-row>");
  t.S._mom = false; ok("the note is Mom only", row("b") === "<setup-row>"); }

console.log("\nA subject planned for another grade");
{ const base = [{ id: "mf", name: "Math Fluency", stage: 7 }, { id: "clock", name: "Clock", stage: 6 }, { id: "sci", name: "Science Starters", stage: 8 }];
  const t = boot({ kids: ["sam", "ann", "jo"], grades: { sam: "3", ann: "3", jo: "K" }, gru: { sam: [], ann: [] }, planAll: { sam: base, ann: base, jo: [] },
    units: { frac: { id: "frac", title: "Fractions", enrolled: { ann: true } } }, items: { ann: [{ subject: "deck-mf" }] },
    ns: { ann: { setup: { level: { math: "5" } } }, jo: { setup: { level: { math: "5" } } } } });
  const { S, updates } = t, plan = k => vm.runInContext("gruPlanAll(" + JSON.stringify(k) + ")", S);
  ok("no level moved: the start plan is the one built before", JSON.stringify(plan("sam")) === JSON.stringify(base) && S.svyLevel("sam", "math") === "");
  S.T.svy = S.T.svyNew(); const d = S.T.svy.kids.sam;
  S.F.svyPickLevel(0, "math", "5"); S.F.svyPickLevel(0, "science", "3"); S.F.svyPickLevel(0, "reading", "12");
  ok("a pick is kept on the screen only; the child\u2019s own grade or a grade off the list is no pick", d.level.math === "5" && d.level.science === "" && d.level.reading === "" && S.svyLevel("sam", "math") === "");
  S.T.svy.step = 3; S.T.svy.tab = "sam"; const h = S.T.svyHtml();
  ok("subjects screen: the line reads \"Work planned for\", with the child\u2019s grade marked", (h.match(/Work planned for <select/g) || []).length === 9 && />3rd grade \(Sam\u2019s grade\)</.test(h) && /<option value="5" selected>5th grade</.test(h));
  ok("no word that judges the child", !/behind|below|suggested|remedial|catch up/i.test(h));
  S.T.svy.step = 4; ok("plan screen names the grade the work is planned for", /Math \(planned for 5th grade\)/.test(S.T.svyHtml()));
  S.T.svySave(); const p = updates[0][1];
  ok("Save writes the one level answer", p["notebookSettings/sam/setup/level/math"] === "5" && Object.keys(p).filter(x => /\/level\//.test(x)).length === 1);
  ok("the reader answers after Save", S.svyLevel("sam", "math") === "5" && S.svyLevel("sam", "science") === "");
  const ps = plan("sam");
  ok("the start plan swaps that row to the other grade\u2019s units and stages; other rows stay", JSON.stringify(ps.map(x => [x.id, x.stage])) === JSON.stringify([["sci", 8], ["mf", 9], ["frac", 6]]), ps);
  ok("a unit the family does not have yet is marked to add", ps.find(x => x.id === "mf").add === true && ps.find(x => x.id === "frac").add === false);
  ok("a unit the child is in and a deck the child has cards in are left alone", plan("ann").map(x => x.id).join() === "sci", plan("ann"));
  S.noFrac = true; ok("a unit with no cards at that stage is left out", !plan("sam").some(x => x.id === "frac")); S.noFrac = false;
  ok("Pre-K and Kindergarten: the plan is untouched", JSON.stringify(plan("jo")) === "[]");
  S.notebookSettings.sam.setup.subjects = { math: "own" }; ok("a row on \"our own\" ignores its level", !plan("sam").some(x => x.id === "frac"));
  S.T.svy = S.T.svyNew(); S.F.svyPickSubject(0, "math", "ours"); S.F.svyPickLevel(0, "math", "3"); S.T.svySave();
  ok("back on the child\u2019s grade clears the saved level", updates[1][1]["notebookSettings/sam/setup/level/math"] === null); }

console.log("\nTwo new children: one after another");
{ const slow = [], G = [{ name: "Math Fluency Path", row: "math" }, { name: "Science Starters", row: "science" }];
  const t = boot({ kids: ["ann", "eli"], grades: { ann: "5", eli: "5" }, gru: { ann: G, eli: G }, slow });
  const { S, calls } = t; S.T.svy = S.T.svyNew(); S.T.svySave();
  const starts = () => calls.filter(c => c[0] === "units").map(c => c[1]).join();
  ok("the first child\u2019s start is asked; the second waits", starts() === "ann" && S.timers.length === 1);
  ok("the last screen says the units are starting", /Ann:<\/b>[^<]*starting the units/.test(S.T.svyHtml()) && /Eli:<\/b>[^<]*starting the units/.test(S.T.svyHtml()));
  S.timers.shift()();
  ok("still waiting while the first child\u2019s units are not there", starts() === "ann" && S.timers.length === 1);
  slow.shift()(); S.timers.shift()();
  ok("then the second child is started", starts() === "ann,eli");
  ok("the first child\u2019s line names what really started", /Ann:<\/b>[^<]*started Math Fluency Path, Science Starters\./.test(S.T.svyHtml()));
  S.slowDrop = true; slow.shift()(); S.timers.shift()();
  ok("a unit that did not start is said plainly, not named as started", /Eli:<\/b>[^<]*started Science Starters\. <span[^>]*>1 of 2 units did not start/.test(S.T.svyHtml()), S.T.svyHtml().slice(-700)); }
{ const slow = [], G = [{ name: "Math Fluency Path", row: "math" }];
  const t = boot({ kids: ["ann", "eli"], grades: { ann: "5", eli: "5" }, gru: { ann: G, eli: G }, slow });
  const { S, calls } = t; S.T.svy = S.T.svyNew(); S.T.svySave(); S.T.svy = null;
  slow.shift()(); S.timers.shift()();
  ok("closing the sheet does not stop the second child\u2019s start", calls.filter(c => c[0] === "units").map(c => c[1]).join() === "ann,eli"); }

console.log("\nThe notebook builder is not loaded yet");
{ const t = boot({ kids: ["ann"], grades: { ann: "1" }, nbPlan: { ann: { type: "lib12", todo: true, label: "1st\u20132nd" } }, gru: { ann: [{ name: "Math Fluency Path", row: "math" }] } });
  const { S, calls, updates } = t; let done = null, asked = 0; S.haLoadNotebooksLib = () => { asked++; return { then: (a) => { done = a; } }; };
  S.T.svy = S.T.svyNew(); S.T.svy.step = 4;
  ok("Save waits for it and writes nothing yet", S.T.svySave() === true && asked === 1 && updates.length === 0 && calls.length === 0 && /Getting ready/.test(S.T.svyHtml()));
  ok("a second tap while waiting does nothing", S.T.svySave() === false && asked === 1);
  S.HoweNotebooks = {}; done();
  ok("once it is there, Save goes through with the notebook and the units", updates.length === 1 && calls.some(c => c[0] === "notebook") && calls.some(c => c[0] === "units"));
  const t2 = boot({ kids: ["ann"], grades: { ann: "1" } }); let d2 = null; t2.S.haLoadNotebooksLib = () => ({ then: (a, b) => { d2 = b; } });
  t2.S.T.svy = t2.S.T.svyNew(); t2.S.T.svySave(); d2();
  ok("if it cannot load, Save still saves the answers (it asks once)", t2.updates.length === 1); }

console.log("\nThe school weeks step on the last screen");
{ const t = boot({ kids: ["robin"], grades: { robin: "1" } }); const { S, calls, updates } = t;
  S.pwShow = () => S._noWeeks === true; S.mpGoto = v => calls.push(["goto", v]);
  S.T.svy = S.T.svyNew(); S.T.svySave();
  ok("a family that already has weeks sees no extra step", !/svy-weeks/.test(S.T.svyHtml()));
  S._noWeeks = true;
  ok("a family with no school week is pointed to the card on Mom\u2019s Day", /svy-weeks/.test(S.T.svyHtml()) && /start your school weeks/.test(S.T.svyHtml()) && /svyToWeeks\(\)/.test(S.T.svyHtml()));
  const n = updates.length; vm.runInContext("svyToWeeks()", S);
  ok("the button only goes to Mom\u2019s Day home; it writes nothing", JSON.stringify(calls[calls.length - 1]) === JSON.stringify(["goto", "plan"]) && updates.length === n);
  S.T.svy = S.T.svyNew(); S.T.svy.step = 4; ok("the step is on the last screen only", !/svy-weeks/.test(S.T.svyHtml())); }

console.log("\nPlanner only: where are the holes?");
{ const SCI = { name: "Science Starters", row: "science" }, MATH = { name: "Math Fluency Path", row: "math" };
  const fam = () => boot({ kids: ["nora", "tess", "kit"], grades: {}, nbPlan: { nora: { type: "lib56", todo: true, label: "5th\u20136th" }, tess: { type: "lib34", todo: true, label: "3rd\u20134th" }, kit: { type: "pk", todo: true, label: "Kindergarten" } },
    gru: { nora: [SCI, MATH], tess: [SCI, MATH] }, pku: { kit: [{ id: "pk_letters", name: "Letters" }] } });
  const start = t => { const { S } = t; S.T.svy = S.T.svyNew(); S.F.svyPickUse("beside"); S.F.svyPickGrade(0, "6"); S.F.svyPickGrade(1, "3"); S.F.svyPickGrade(2, "K"); };
  const page = (S, n) => { S.T.svy.step = n; return S.T.svyHtml(); };
  const pressed = (h, lbl) => { const re = /<button[^>]*aria-pressed="(true|false)"[^>]*>(.*?)<\/button>/g; let m; while ((m = re.exec(h))) if (m[2].indexOf(lbl) >= 0) return m[1] === "true"; return false; };
  { const t = fam(), { S, calls, updates } = t; start(t);
    ok("the use line is the planner one", /Plan and track our own books here/.test(page(S, 1)));
    const h3 = page(S, 3);
    ok("screen 3 asks for the holes, with None first and already chosen", /Where are the holes you\u2019d like help with\?/.test(h3) && pressed(h3, "None, we\u2019re all set") && h3.indexOf("None, we") < h3.indexOf("svy-gap-grid"));
    ok("nine subject names in rows of three", (h3.match(/svyGapRow\(/g) || []).length === 9 && /id="svy-gap-grid" style="display:grid;grid-template-columns:repeat\(3,/.test(h3));
    ok("before a hole is picked: no subject details, no rows of three buttons", !/svy-gap-line/.test(h3) && !/We have our own/.test(h3) && !/Skip/.test(h3));
    const h2 = page(S, 2);
    ok("the children screen asks the grade only", /svy-gap-none/.test(h2) && !/Drill cards each day/.test(h2) && !/pages/.test(h2) && !/no daily limit/.test(h2));
    const h4 = page(S, 4);
    ok("the plan names no minutes, notebook or units", (h4.match(/Your own books only\.<\/b> Nothing of ours starts\./g) || []).length === 3 && !/ min/.test(h4) && !/Starts:/.test(h4) && !/type="checkbox"/.test(h4) && !/notebook and/.test(h4));
    S.T.svySave();
    ok("Save starts nothing of ours: only the three grades go through a door", calls.length === 3 && calls.every(c => c[0] === "grade"), JSON.stringify(calls));
    const p = updates[0][1];
    ok("every subject is saved as our own, with the family\u2019s mark", p["settings/setup/gaps"] === true && p["settings/setup/use"] === "beside" && ["nora", "tess", "kit"].every(k => S.SVM_ROWS.every(r => p["notebookSettings/" + k + "/setup/subjects/" + r[0]] === "own")) && !Object.keys(p).some(k => /ownPractice/.test(k)));
    // opening it again
    S.T.svy = S.T.svyNew(); const d = S.T.svy.kids.nora;
    ok("opening set-up again: still no amounts and no start tick", S.F.svyGaps() && d.min === null && d.pages === null && d.start === false && pressed(page(S, 3), "None, we\u2019re all set"));
    const n = calls.length; S.T.svySave();
    ok("saving again without a change does nothing", calls.length === n && Object.keys(updates[1][1]).join() === "settings/setup/doneAt", JSON.stringify(updates[1][1])); }
  { const t = fam(), { S, calls, updates } = t; start(t);
    S.F.svyGapRow("science");
    let h3 = page(S, 3);
    ok("a picked subject opens one line with every child on, and None goes off", (h3.match(/svy-gap-line/g) || []).length === 1 && (h3.match(/svyGapKid\(/g) || []).length === 3 && !pressed(h3, "None, we\u2019re all set") && pressed(h3, "Nora") && pressed(h3, "Kit"));
    S.F.svyGapNone(); ok("None clears the subjects she picked", !/svy-gap-line/.test(page(S, 3)) && S.T.svy.kids.nora.min === null);
    S.F.svyGapRow("science"); S.F.svyGapKid(1, "science"); S.F.svyGapKid(2, "science");
    const k = S.T.svy.kids;
    ok("the child with a hole gets the smaller amounts and a start tick; the others get nothing", k.nora.min === S.svyDrillChoices("6")[0] && k.nora.pages === S.svyBand("6").pages - 1 && k.nora.start === true && k.tess.min === null && k.tess.start === false && k.kit.pages === null);
    S.F.svyPickKid(0); const h2 = page(S, 2); ok("amounts show for the child with a hole, in rows of three", /Drill cards each day/.test(h2) && /Science/.test(h2) && !/svy-gap-none/.test(h2));
    S.F.svyPickKid(1); ok("and not for a child without one", /svy-gap-none/.test(page(S, 2)));
    const h4 = page(S, 4);
    ok("the plan says what starts and about how long, with Change the amount", /Help from us:<\/b> Science/.test(h4) && /about \d+ min/.test(h4) && /svyGapAmount\(0\)/.test(h4) && /Starts:<\/b> the 6 Grade notebook and our units for Science\. Nothing else of ours\./.test(h4) && (h4.match(/Nothing of ours starts/g) || []).length === 2);
    S.F.svyFull(true); h3 = page(S, 3);
    ok("See every subject shows the full list with the same answers", /We have our own/.test(h3) && /Back to the short list/.test(h3) && S.T.svy.kids.nora.subj.science === "ours" && S.T.svy.kids.tess.subj.science === "own");
    S.F.svyFull(false); h3 = page(S, 3);
    ok("going back keeps them", /Where are the holes/.test(h3) && pressed(h3, "Nora") && !pressed(h3, "Tess"));
    S.F.svyPickUse("main");
    ok("another use gives that use\u2019s own start", k.nora.subj.math === "ours" && k.nora.min === S.svyDrillChoices("6")[1] && k.tess.start === true && k.tess.pages === S.svyBand("3").pages);
    S.F.svyPickUse("beside");
    ok("coming back to Beside, her holes are still there", k.nora.subj.science === "ours" && k.nora.subj.math === "own" && k.tess.subj.science === "own" && k.tess.min === null && k.nora.min === S.svyDrillChoices("6")[0]);
    S.T.svySave();
    const did = calls.filter(c => c[0] !== "grade");
    ok("Save starts science for that child only", JSON.stringify(did.filter(c => c[0] === "units" || c[0] === "pkunits")) === JSON.stringify([["units", "nora", ["Science Starters"]]]) && did.every(c => c[1] === "nora") && did.some(c => c[0] === "notebook") && did.some(c => c[0] === "dial" && c[2] === S.svyDrillChoices("6")[0]), JSON.stringify(did));
    ok("that child\u2019s science is left unsaved (ours); the rest is our own", !("notebookSettings/nora/setup/subjects/science" in updates[0][1]) && updates[0][1]["notebookSettings/nora/setup/subjects/math"] === "own" && updates[0][1]["notebookSettings/tess/setup/subjects/science"] === "own");
    // later: add a hole
    S.nbPlan.nora.todo = false; S.unitStudies["Science Starters"].family = "science";
    S.T.svy = S.T.svyNew(); const k2 = S.T.svy.kids;
    h3 = page(S, 3);
    ok("opening set-up again shows the saved holes", S.F.svyGaps() && pressed(h3, "Science") && pressed(h3, "Nora") && !pressed(h3, "Tess") && k2.nora.using === true && k2.nora.start === false);
    let n = calls.length; S.T.svySave(); ok("saving without a change starts nothing", calls.length === n);
    S.T.svy = S.T.svyNew(); S.F.svyGapRow("math"); S.F.svyGapKid(1, "math"); S.F.svyGapKid(2, "math");
    ok("a new hole ticks the start for that child", S.T.svy.kids.nora.start === true && S.T.svy.kids.nora.min === S.svyDrillChoices("6")[0]);
    n = calls.length; S.T.svySave();
    ok("adding a hole later starts only that subject", JSON.stringify(calls.slice(n)) === JSON.stringify([["units", "nora", ["Math Fluency Path"]]]), JSON.stringify(calls.slice(n)));
    S.T.svy = S.T.svyNew(); S.F.svyGapRow("science"); h3 = page(S, 3);
    ok("taking a hole away says the work already begun stays on", /Work already begun stays on: Nora\u2019s Science/.test(h3) && S.T.svy.kids.nora.start === false);
    n = calls.length; S.T.svySave(); ok("and it stops nothing", calls.length === n); }
  { const t = boot({ dials: { robin: 15 } }), { S } = t; S.T.svy = S.T.svyNew(); S.F.svyPickUse("beside");
    const h3 = page(S, 3), d = S.T.svy.kids;
    ok("a family with a child already using the app keeps today\u2019s subject list", !S.F.svyGaps() && /Subjects/.test(h3) && /We have our own/.test(h3) && !/Where are the holes/.test(h3));
    ok("and the same amounts as before", d.robin.min === 15 && d.robin.subj.math === "ours" && d.sam.min === S.svyDrillChoices("4")[1] && d.sam.pages === S.svyBand("4").pages - 1 && d.sam.start === true); }
  { const t = fam(), { S } = t; S.T.svy = S.T.svyNew(); S.F.svyPickGrade(0, "6");
    const d = S.T.svy.kids.nora, dc = S.svyDrillChoices("6"), b = S.svyBand("6"), got = {};
    ["main", "extra", "light"].forEach(u => { S.F.svyPickUse(u); got[u] = [d.min, d.pages, d.short, d.start, d.subj.math].join(); });
    ok("the other three choices start as before", got.main === [dc[1], b.pages, false, true, "ours"].join() && got.extra === [dc[0], b.pages, true, true, "ours"].join() && got.light === [dc[0], b.pages - 1, false, true, "ours"].join(), JSON.stringify(got)); }
}

console.log("\nPlacement checks on the survey screens");
{ const t = boot({ kids: ["robin", "sam"], grades: { robin: "3", sam: "" } }), { S, updates, sets } = t;
  S.T.svy = S.T.svyNew(); S.T.svy.step = 2;
  ok("without the checks block the screens are as before", !/plc-row/.test(S.T.svyHtml()) && !/svy-plc-found/.test((S.T.svy.step = 3, S.F.svyPickTab(0), S.T.svyHtml())));
  S.found = {}; S.plcRowHtml = k => '<div id="plc-row">check ' + k + '</div>'; S.plcFoundGrade = (k, row) => (S.found[k] || {})[row] || null; S.plcOpen = () => true; S.plcGradeFor = null; S.plcOnDone = null;
  S.T.svy.step = 2; S.F.svyPickKid(0);
  ok("the children screen shows the check\u2019s own door under the grade", /id="plc-row">check robin/.test(S.T.svyHtml()) && /kept as soon as you finish it/.test(S.T.svyHtml()));
  S.F.svyPickKid(1); ok("not before a grade is picked", !/plc-row/.test(S.T.svyHtml()));
  S.F.svyPlcHook();
  ok("a check starts from the grade on the screen", typeof S.plcGradeFor === "function" && S.plcGradeFor("robin", "math") === "3" && (S.F.svyPickGrade(1, "5"), S.plcGradeFor("sam", "math") === "5"));
  S.F.svyPickLevel(0, "math", "2"); ok("or from the grade a subject is planned for", S.plcGradeFor("robin", "math") === "2" && S.plcGradeFor("robin", "reading") === "3");
  S.F.svyPickLevel(0, "math", "3");
  S.found.robin = { math: "2", reading: "3" }; S.T.svy.step = 3; S.F.svyPickTab(0);
  let h = S.T.svyHtml();
  ok("the subjects screen says what a check found, in \u201Cplanned for\u201D words", (h.match(/svy-plc-found/g) || []).length === 2 && /Robin\u2019s check points to work planned for 2nd grade\./.test(h) && /Plan for 2nd grade/.test(h) && !/behind|below|suggest/i.test(h));
  ok("a subject already planned for that grade has no button", /planned for 3rd grade\. That is what is planned here\./.test(h) && (h.match(/Plan for /g) || []).length === 1);
  const m = /onclick="(svyPickLevel\(0,'math','2'\))"/.exec(h); ok("the button plans that subject for the found grade", !!m && (vm.runInContext(m[1], S), S.T.svy.kids.robin.level.math === "2") && !/Plan for 2nd grade/.test(S.T.svyHtml()));
  S.F.svyPickSubject(0, "math", "own"); ok("no check line on a subject that is our own", (S.T.svyHtml().match(/svy-plc-found/g) || []).length === 1);
  S.F.svyPickTab(-1); ok("nor on Same for everyone", !/svy-plc-found/.test(S.T.svyHtml()));
  ok("nothing is written by any of this", updates.length === 0 && sets.length === 0);
  const g = boot({ kids: ["nora"], grades: {} }); g.S.plcRowHtml = k => '<div id="plc-row"></div>'; g.S.T.svy = g.S.T.svyNew(); g.S.F.svyPickUse("beside"); g.S.F.svyPickGrade(0, "6"); g.S.T.svy.step = 2;
  ok("a planner-only child with no hole is not offered a check", !/plc-row/.test(g.S.T.svyHtml()));
  g.S.F.svyGapRow("math"); ok("with a hole, the check is offered", /plc-row/.test(g.S.T.svyHtml())); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

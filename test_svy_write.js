/*
 * test_svy_write.js — 🧭 SVYWRITE: "Writing and handwriting: use yours" on Set up school really starts the ✏️ Writing path and,
 * where the grade fits, the ✍️ Cursive path (Adrienne 2026-12-26: "5th to 6th what do we need to do to get it higher" and "lets get
 * new families higher"; the walk as a brand-new 5th–6th family, 2026-12-25, row 10).
 * Runs the three real blocks together (SETUPSURVEY, WRITEPATH, NBCURSIVE, sliced from the index.html beside this file) with the
 * real step lists from the notebooks.js beside it, a pretend family and a recorder in place of the database. Writes nothing.
 * run: node test_svy_write.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const IX = rd("index.html"), NBSRC = rd("notebooks.js");
const cut = (a, b) => { const A = IX.indexOf(a), B = IX.indexOf(b, A); if (A < 0 || B < 0 || IX.indexOf(a, A + 1) >= 0) throw new Error("block not found once: " + a); return IX.slice(A, B + b.length); };
const SVY = cut("// SETUPSURVEY_START", "// SETUPSURVEY_END\n"), WR = cut("// WRITEPATH_START", "// WRITEPATH_END\n"), CU = cut("// NBCURSIVE_START", "// NBCURSIVE_END\n");
const NB = (() => { const w = {}; (new Function("window", "document", NBSRC))(w, undefined); return w.HoweNotebooks; })();

console.log("the marks");
const sA = SVY.indexOf("// SVYWRITE \u2014"), sB = SVY.indexOf("// SVYWRITE (end)");
const SUB = SVY.slice(sA, sB);
ok("the survey part is one marked piece at the end of the survey block", sA > 0 && sB > sA && SVY.slice(sB).split("\n").length === 3);
ok("the survey part writes nothing itself: no database call, only the two paths' doors behind typeof guards", !/db\.|HA_LS|notebookSettings/.test(SUB) && /typeof nbWrPathStartPlan==="function"/.test(SUB) && /typeof nbCursiveStartPlan==="function"/.test(SUB));
ok("the survey block still has its three database calls", (SVY.replace(/\/\/ SVYBOOKS — [^]*?\/\/ SVYBOOKS \(end\)/, "").match(/db\.ref\(/g) || []).length === 3);
ok("each path's block still writes one field at a time, never under ?dryrun=1", (WR.match(/db\.ref\(/g) || []).length === 2 && (CU.match(/db\.ref\(/g) || []).length === 1 && !/\.update\(|\.transaction\(/.test(WR + CU));
ok("no shuffle emoji", (SVY + WR + CU).indexOf("\u{1F500}") < 0);
const rest = require("./test_fixtures/setup_survey_out.js").out(IX);
ok("outside the survey block nothing else calls the doors", !/nbWrPathStart|nbCursiveStart|svyWrite/.test(rest.replace(WR, "").replace(CU, "")));
ok("nothing starts by itself: the doors are called only from the survey's Save", (SVY.match(/nbWrPathStart\(/g) || []).length === 1 && (SVY.match(/nbCursiveStart\(/g) || []).length === 1 && /svySave=function\(\)\{[^]*nbWrPathStart\(k,/.test(SUB));

// ── a pretend app around the three blocks ──
function boot(o) {
  o = o || {};
  const calls = [], updates = [], writes = [], store = {};
  const S = {
    console, Date, JSON, Math, Object, Array, String, Number, parseInt, isFinite,
    HA_LS: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    ROSTER: o.kids || ["nora", "eli"], notebookSettings: o.ns || {}, unitStudies: o.units || {},
    NB_LEVEL_CHOICES: ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
    SVM_ROWS: [["reading", "📖", "Reading", ["reading"]], ["language", "💬", "Words and language", ["words"]], ["writing", "✍️", "Writing and handwriting", ["writing"]], ["math", "🔢", "Math", ["numbers"]],
      ["science", "🔬", "Science and nature", ["science"]], ["world", "🌍", "Our country and world", ["world"]], ["arts", "🎨", "Art and music", ["arts"]], ["health", "🛟", "Health and safety", ["health"]], ["memory", "🧠", "Memory work", ["memory"]]],
    STARTER_UNITS: {}, _mom: o.mom !== false, _dry: !!o.dry, grades: o.grades || { nora: "5", eli: "6" }, dials: o.dials || {}, pt: {}, short: {}, gru: o.gru || {},
    esc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1), document: undefined, HoweNotebooks: o.nolib ? undefined : NB
  };
  S.momHere = () => S._mom; S._dryRun = () => S._dry;
  S.db = { ref: p => ({ update: v => updates.push([p || "", JSON.parse(JSON.stringify(v))]), set: v => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), on: () => {} }) };
  S.nbLvLabel = k => k === "PreK" ? "Pre-K" : k === "K" ? "Kindergarten" : k + " Grade"; S.nbLvShort = k => k === "PreK" ? "Pre-K" : k === "K" ? "K" : k + (k === "1" ? "st" : k === "2" ? "nd" : k === "3" ? "rd" : "th");
  S.nbLevelGrade = k => S.grades[k] ? { key: S.grades[k], from: "family" } : null;
  S.nbSetGradeOverride = (k, v) => { calls.push(["grade", k, v]); S.grades[k] = v; };
  S.mldBandFor = g => ({ min: 15 }); S.mldDial = k => ({ minutes: S.dials[k] || null, sittings: 1, stored: !!S.dials[k] }); S.mldSet = (k, m) => { S.dials[k] = m; return { moved: [1] }; };
  S.ptwOf = k => S.pt[k] ? { on: true, perDay: S.pt[k], from: "saved" } : { on: true, perDay: 4, from: "grade" }; S.ptwSet = (k, f, v) => { S.pt[k] = v; };
  S.nbShortOf = k => false; S.nbSetShort = () => {}; S.nbShortDaysOf = k => null; S.nbToggleShortDay = () => {};
  S.nbSetupPlan = k => null; S.nbSetupGo = k => true;
  S.svmRowOf = (u, id) => (u && u.row) || ""; S.svmRowsFor = g => S.SVM_ROWS.map(r => ({ key: r[0], units: [] }));
  S.gruGrade = k => (S.gru[k] ? S.grades[k] : ""); S.gruMsg = {}; S.pkuMsg = {};
  S.gruPlan = k => (S.gru[k] || []).filter(p => !((S.unitStudies[p.id] || {}).enrolled || {})[k]);
  S.gruGo = k => { S.gruPlan(k).forEach(p => { S.unitStudies[p.id] = { title: p.name, row: "math", enrolled: { [k]: true } }; }); return true; };
  S.pkuPlan = k => []; S.pkuGo = k => true; S.paceKidRowHtml = () => ""; S.saMomDayHtml = () => ""; S.rfSaved = k => ({}); S.rfOn = k => true;
  S.nbLadderCtx = k => null; S.haNbContext = k => ({ kid: k, ladders: null }); S.nbSetupRowHtml = k => ""; S.gruPlanAll = k => [];
  S.svmUnits = () => []; S.svmCode = id => null; S._ustCards = () => []; S.masteryFromApp = () => ({});
  S.keepScroll = (sel, fn) => fn(); S.renderAll = () => { calls.push(["renderAll"]); };
  S.nbAmPathCardHtml = k => ""; S.nbLadderCardHtml = k => "";
  S.window = S; vm.createContext(S);
  vm.runInContext(SVY + WR + CU + "\n;this.T={get svy(){return _svy;},set svy(v){_svy=v;},svyNew,svyHtml,svyPickSubject,svyPickStart,svyPickLevel,svyPickGrade,svyPickUse,svyGapKid,svyWritePlan,svyWriteGrade};" +
    "this.run={save:function(){return svySave();},plan:function(k){return svyStartPlan(k);}};this.D={nbWrPathStartPlan,nbWrPathStart,nbCursiveStartPlan,nbCursiveStart,WRITEPATH_GRADE_STEP,NBCURSIVE_GRADES,nbWrPathSetOn,nbWrPathSetStep,nbCursiveSetOn};", S);
  return { S, calls, updates, writes };
}
const J = JSON.stringify;

console.log("\nthe starting step, by grade");
{ const { S } = boot(); const st = g => { const p = S.D.nbWrPathStartPlan("nora", g); return p ? p.step : 0; }, cu = g => { const p = S.D.nbCursiveStartPlan("nora", g); return p ? p.step : 0; };
  ok("Writing path: 1st → 1, 2nd and 3rd → 3, 4th → 6, 5th → 8, 6th → 10, 7th → 13 (the catch-up), 8th → 14, 9th and up → 17 (the first high school step, 2026-12-29); none for Pre-K and Kindergarten", ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8", "12", "", "x"].map(st).join() === "0,0,1,3,3,6,8,10,13,14,17,0,0");
  const gradesOf = lab => { const m = String(lab).match(/\d+/g).map(Number); return [m[0], m[m.length - 1]]; };
  ok("each starting step is the FIRST step whose grade guide reaches the grade (the guide printed on the card)", ["1", "2", "3", "4", "5", "6", "7", "8"].every(g => { const n = Number(g), first = NB.writingPath.steps.filter(s => { const r = gradesOf(s.grade); return n >= r[0] && n <= r[1]; })[0]; return first && first.n === st(g); }));
  ok("9th grade and up start on the first high school step, whatever the year (a class is taken in any year)", st("9") === NB.writingPath.steps.filter(s => /^9th/.test(s.grade))[0].n && ["10", "11", "12"].every(g => st(g) === st("9")));
  ok("every starting step is a real step", Object.keys(S.D.WRITEPATH_GRADE_STEP).every(g => S.D.WRITEPATH_GRADE_STEP[g] >= 1 && S.D.WRITEPATH_GRADE_STEP[g] <= NB.writingPath.steps.length));
  ok("Cursive path: 3rd to 6th grade, on step 1; no other grade", ["PreK", "K", "1", "2", "3", "4", "5", "6", "7", "8", ""].map(cu).join() === "0,0,0,0,1,1,1,1,0,0,0" && J(S.D.NBCURSIVE_GRADES) === '["3","4","5","6"]');
  ok("the plan carries the step's own name", S.D.nbWrPathStartPlan("nora", "5").label === "Notes and a summary" && S.D.nbCursiveStartPlan("nora", "5").label === NB.cursivePath.steps[0].label);
  ok("asking writes nothing", S.notebookSettings.nora === undefined); }

console.log("\na brand-new 5th and 6th grade family, Writing on \u201CUse yours\u201D");
{ const t = boot({ gru: { nora: [{ id: "mf", name: "Math Fluency Path" }], eli: [{ id: "mf", name: "Math Fluency Path" }] } }); const { S, writes, updates } = t;
  S.T.svy = S.T.svyNew(); const d = S.T.svy;
  ok("a new child: Writing reads ours and the start box is ticked", d.kids.nora.subj.writing === "ours" && d.kids.nora.start === true);
  d.step = 3; d.tab = "nora"; const h3 = S.T.svyHtml();
  ok("Subjects screen: the Writing row names the two paths (no more \u201CNothing ready-made\u201D)", /Writing and handwriting<\/div><div[^>]*>Ours, planned for 5th grade: Writing path \(step 8, Notes and a summary\), Cursive path \(step 1, /.test(h3), h3.slice(h3.indexOf("Writing and handwriting"), h3.indexOf("Writing and handwriting") + 400));
  ok("the plan lists them with the units", J(S.run.plan("nora").units) === J(["Math Fluency Path", "Writing path (step 8, Notes and a summary)", "Cursive path (step 1, " + NB.cursivePath.steps[0].label + ")"]) && /Writing path \(step 10, An opinion piece with evidence\)/.test(S.run.plan("eli").units.join()));
  d.step = 4; const h4 = S.T.svyHtml();
  ok("plan screen: Starts now … Writing path, Cursive path", /Starts now:<\/b> Math Fluency Path, Writing path \(step 8, Notes and a summary\), Cursive path \(step 1/.test(h4));
  ok("looking writes nothing", writes.length === 0 && updates.length === 0 && !S.notebookSettings.nora);
  ok("Save goes through", S.run.save() === true);
  ok("each path: its step, then on, one field at a time, for each child", J(writes) === J([
    ["set", "notebookSettings/nora/writingPath/step", 8], ["set", "notebookSettings/nora/writingPath/on", true], ["set", "notebookSettings/nora/cursivePath/step", 1], ["set", "notebookSettings/nora/cursivePath/on", true],
    ["set", "notebookSettings/eli/writingPath/step", 10], ["set", "notebookSettings/eli/writingPath/on", true], ["set", "notebookSettings/eli/cursivePath/step", 1], ["set", "notebookSettings/eli/cursivePath/on", true]]), writes);
  ok("the answers still go in the one update, with no writing or cursive path in it", updates.length === 1 && !Object.keys(updates[0][1]).some(p => /writingPath|cursivePath/.test(p)));
  ok("the notebook builder's hooks now see both paths", J(S.haWrPathOf("nora")) === '{"on":true,"step":8}' && J(S.haCursivePathOf("eli")) === '{"on":true,"step":1}' && S.haWrPathOf("eli").step === 10);
  const h5 = S.T.svyHtml();
  ok("the last screen says so for each child", /Nora:<\/b>[^<]*the Writing path \(step 8, Notes and a summary\) · the Cursive path \(step 1/.test(h5) && /Eli:<\/b>[^<]*the Writing path \(step 10/.test(h5), h5);
  const n = writes.length; ok("a second Save does nothing", S.run.save() === false && writes.length === n); }

console.log("\nthe row is not ours, or the box is not ticked");
{ const { S, writes } = boot(); S.T.svy = S.T.svyNew(); S.T.svyPickSubject(0, "writing", "own"); S.T.svyPickSubject(1, "writing", "skip");
  ok("\u201CWe have our own\u201D and \u201CSkip\u201D: nothing planned", S.T.svyWritePlan("nora", S.T.svy.kids.nora).length === 0 && S.T.svyWritePlan("eli", S.T.svy.kids.eli).length === 0 && S.run.plan("nora").units.length === 0);
  S.run.save(); ok("…and nothing switched on", writes.length === 0); }
{ const { S, writes } = boot(); S.T.svy = S.T.svyNew(); S.T.svyPickStart(0, false); S.run.save();
  ok("box unticked for one child: only the other child's paths start", writes.length === 4 && writes.every(w => /\/eli\//.test(w[1]))); }
{ const { S, writes } = boot({ grades: { nora: "K", eli: "PreK" } }); S.T.svy = S.T.svyNew(); S.run.save();
  ok("Pre-K and Kindergarten: nothing (the steps start in 1st grade)", writes.length === 0 && S.T.svyWritePlan("nora", { grade: "K", level: {}, subj: { writing: "ours" } }).length === 0); }
{ const { S, writes } = boot({ grades: { nora: "1", eli: "2" } }); S.T.svy = S.T.svyNew(); S.run.save();
  ok("1st and 2nd grade: the Writing path only (steps 1 and 3), no cursive", J(writes) === J([["set", "notebookSettings/nora/writingPath/step", 1], ["set", "notebookSettings/nora/writingPath/on", true], ["set", "notebookSettings/eli/writingPath/step", 3], ["set", "notebookSettings/eli/writingPath/on", true]]), writes); }
{ const { S, writes } = boot({ grades: { nora: "8", eli: "3" } }); S.T.svy = S.T.svyNew(); S.run.save();
  ok("8th grade: Writing path on step 14, no cursive; 3rd grade: step 3 and cursive", J(writes.map(w => w[1].split("/").slice(1).join("/") + "=" + w[2])) === J(["nora/writingPath/step=14", "nora/writingPath/on=true", "eli/writingPath/step=3", "eli/writingPath/on=true", "eli/cursivePath/step=1", "eli/cursivePath/on=true"]), writes); }

console.log("\nwork planned for another grade");
{ const { S, writes } = boot(); S.T.svy = S.T.svyNew(); S.T.svyPickLevel(0, "writing", "2");
  ok("Writing planned for 2nd grade for a 5th grader: step 3, no cursive", J(S.T.svyWritePlan("nora", S.T.svy.kids.nora).map(x => x.name)) === J(["Writing path (step 3, A paragraph)"]));
  S.T.svyPickLevel(0, "math", "3"); ok("another row's level does not move it", S.T.svyWriteGrade(S.T.svy.kids.eli) === "6");
  S.run.save(); ok("Save starts it there", writes.filter(w => /nora/.test(w[1])).length === 2 && writes[0][2] === 3); }
{ const { S } = boot(); S.T.svy = S.T.svyNew(); S.T.svyPickGrade(0, "4"); S.T.svy.step = 4; const h = S.T.svyHtml();
  ok("a grade picked on the survey: the plan screen adds one sentence", /Starts:<\/b> the notebook and units for 4 Grade\. Also: Writing path \(step 6, A story\), Cursive path \(step 1/.test(h), h.slice(h.indexOf("Starts:"), h.indexOf("Starts:") + 300)); }

console.log("\na child already going (her own four must not change)");
{ const ns = { nora: { writingPath: { on: true, step: 4 }, cursivePath: { on: true, step: 9 } }, eli: { writingPath: { step: 5 } } };
  const { S, writes } = boot({ ns, dials: { nora: 20, eli: 20 }, units: { u1: { title: "Math", row: "math", enrolled: { nora: true, eli: true } } } });
  S.T.svy = S.T.svyNew(); const d = S.T.svy;
  ok("already using: the start box opens unticked", d.kids.nora.using && d.kids.nora.start === false && d.kids.eli.start === false);
  ok("paths that are on are not offered again", S.T.svyWritePlan("nora", d.kids.nora).length === 0);
  d.step = 3; d.tab = "nora"; ok("Subjects screen says what is on now", /Writing path \(on now, step 4\), Cursive path \(on now, step 9\)/.test(S.T.svyHtml()));
  ok("a step Mom picked before stands", J(S.T.svyWritePlan("eli", d.kids.eli).map(x => x.name)) === J(["Writing path (step 5, How to do something)", "Cursive path (step 1, " + NB.cursivePath.steps[0].label + ")"]));
  d.step = 4; ok("plan screen: Could start, behind the box", /Could start:<\/b> Writing path \(step 5/.test(S.T.svyHtml()));
  S.run.save();
  ok("Save with the box unticked changes nothing for them", writes.length === 0 && J(S.notebookSettings) === J(ns)); }
{ const ns = { nora: { writingPath: { on: true, step: 4 }, cursivePath: { on: true, step: 9 } }, eli: { writingPath: { step: 5 } } };
  const { S, writes } = boot({ ns, dials: { nora: 20, eli: 20 } }); S.T.svy = S.T.svyNew(); S.T.svyPickStart(0, true); S.T.svyPickStart(1, true); S.run.save();
  ok("box ticked by Mom: a path already on is untouched, a saved step is kept, only the switch is written", J(writes) === J([["set", "notebookSettings/eli/writingPath/on", true], ["set", "notebookSettings/eli/cursivePath/step", 1], ["set", "notebookSettings/eli/cursivePath/on", true]]) && S.notebookSettings.nora.writingPath.step === 4 && S.notebookSettings.nora.cursivePath.step === 9, writes); }

console.log("\nplanner-only family (the holes question)");
{ const { S, writes } = boot(); S.T.svy = S.T.svyNew(); S.T.svyPickUse("beside"); const d = S.T.svy;
  ok("no hole named: Writing is our own books, nothing planned", d.kids.nora.subj.writing === "own" && S.T.svyWritePlan("nora", d.kids.nora).length === 0);
  S.T.svyGapKid(0, "writing");
  ok("Writing named as a hole for one child: planned for that child only", S.T.svyWritePlan("nora", d.kids.nora).length === 2 && S.T.svyWritePlan("eli", d.kids.eli).length === 0);
  S.run.save(); ok("…and started for that child only", writes.length === 4 && writes.every(w => /\/nora\//.test(w[1]))); }

console.log("\nthe guards");
{ const { S, writes } = boot({ dry: true }); S.T.svy = S.T.svyNew(); S.run.save();
  ok("?dryrun=1: nothing reaches the database", writes.length === 0); }
{ const { S, writes } = boot({ mom: false }); S.T.svy = S.T.svyNew(); S.run.save();
  ok("Mom not here: nothing saved, nothing switched on", writes.length === 0 && !S.notebookSettings.nora && S.D.nbWrPathStart("nora", "5") === null && S.D.nbCursiveStart("nora", "5") === null && writes.length === 0); }
{ const { S } = boot({ nolib: true });
  ok("before the notebook builder is loaded the plan still has its step, just no name", J(S.D.nbWrPathStartPlan("nora", "5")) === '{"step":8,"kept":false,"label":""}'); }
{ const { S, writes } = boot(); S.D.nbWrPathSetOn("nora", true); S.D.nbCursiveSetOn("nora", true); const n = writes.length;
  ok("the door does nothing for a child the path is on for", S.D.nbWrPathStart("nora", "5") === null && S.D.nbCursiveStart("nora", "5") === null && writes.length === n); }
{ const S = { console, Date, JSON, Math, Object, Array, String, Number, parseInt, isFinite, HA_LS: { getItem: () => null, setItem: () => {} }, ROSTER: ["nora"], notebookSettings: {}, unitStudies: {}, NB_LEVEL_CHOICES: ["5"],
    SVM_ROWS: [["writing", "✍️", "Writing and handwriting", ["writing"]]], momHere: () => true, _dryRun: () => false, db: { ref: () => ({ update: () => {}, on: () => {} }) }, nbLevelGrade: () => ({ key: "5", from: "family" }),
    saMomDayHtml: () => "", haNbContext: () => ({}), nbSetupRowHtml: () => "", keepScroll: (a, fn) => fn(), document: undefined };
  vm.createContext(S); vm.runInContext(SVY + "\n;_svy=svyNew();this.r=[svyWritePlan('nora',_svy.kids.nora).length,svyStartPlan('nora').units.length,svySave()];", S);
  ok("a tree without the two paths: the survey still plans and saves, and starts no writing", J(S.r) === "[0,0,true]", S.r); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🌱 The start button, the weekly feed and the grade starts table serve 7th and 8th graders, and the tap turns on the Planning
// path for them (GRADE78; Adrienne 2026-12-28, the 7th–8th build's piece 20). Run: node test_grade78.js
//   1. the marks: one block right after GRADE56; the fixture takes exactly that out
//   2. 7th and 8th grade: the button is offered, each unit starts at its grade's stage, every stage has cards
//   3. the tap starts them all with targeted writes
//   4. a parent's-choice stage is never a start, for any grade, from the table or from a unit's own record
//   5. the weekly feed lines the same units up
//   6. the Planning path goes on with the tap, once, and is left alone when anything is saved for it
//   7. left alone: grades 1 to 6, a guessed grade, a unit the child is in
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FX = require("./test_fixtures/grade78_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
// the same boot the 5th–6th test uses (its helper, read from its file so the two never drift)
const T56 = fs.readFileSync(path.join(__dirname, "test_grade56.js"), "utf8");
const boot0 = new Function(T56.slice(T56.indexOf("const J ="), T56.indexOf('const A = "// GRADE56_START"')) + "\nreturn boot;")();
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const tick = () => new Promise((r) => setTimeout(r, 0));
// the Planning path's doors sit further down the file than the slice the boot reads: stand-ins that keep what was asked
const PLAN = `
  const PP={ saved:{}, calls:[] }; G.PP=PP;
  function nbPlanPathSaved(kid){ return PP.saved[kid]||{}; }
  function nbPlanPathStartPlan(kid,grade){ if(!kid||(PP.saved[kid]||{}).on===true) return null; const st={"7":5,"8":6}[String(grade)]; return st?{step:st,kept:false,label:st===5?"Notes and a summary":"My own progress graph"}:null; }
  function nbPlanPathStart(kid,grade){ const p=nbPlanPathStartPlan(kid,grade); if(!p) return null; PP.calls.push([kid,String(grade),p.step]); PP.saved[kid]={on:true,step:p.step}; return p; }
  function gruRepaint(){}
`;
function boot(src, o) { o = Object.assign({}, o || {}); if (o.plan !== false) o.extra = PLAN + (o.extra || ""); const w = boot0(src, o); w.G.grade.eight = { key: "8", from: "family" }; w.G.grade.maybe8 = { key: "8", from: "before" }; return w; }
const A = "// GRADE78_START", B = "// GRADE78_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
// each grade's units and stages: [unit id, stage]
const WANT = {
  "7": [["math_fluency_path", 8], ["ratio_path", 11], ["before_algebra_path", 11], ["shapes_path", 11], ["measure_path", 24], ["la_upper_path", 9], ["spelling_path", 17], ["first_vocabulary", 28], ["word_roots", 1],
    ["story_words_path", 23], ["science_starters", 32], ["geography_path", 22], ["civics_econ_path", 1], ["world_history_path", 1], ["money_path", 16], ["health_safety_path", 16], ["art_path", 12], ["music_path", 11]],
  "8": [["math_fluency_path", 8], ["ratio_path", 11], ["before_algebra_path", 15], ["lines_functions_path", 1], ["shapes_path", 16], ["measure_path", 28], ["la_upper_path", 9], ["spelling_path", 21], ["first_vocabulary", 33], ["word_roots", 1],
    ["story_words_path", 26], ["science_starters", 37], ["geography_path", 22], ["civics_econ_path", 1], ["world_history_path", 1], ["money_path", 18], ["health_safety_path", 16], ["art_path", 16], ["music_path", 14]]
};
const sortJ = (a) => J(a.slice().sort((x, y) => (x[0] < y[0] ? -1 : 1)));
const isChoice = (sd) => !!sd && (/parent[’']s choice/i.test(String(sd.label || "")) || /parent/i.test(String(sd.pick || "")));

(async () => {
  console.log("\n1. the marks");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// GRADE56_END\n") + "// GRADE56_END\n".length === HTML.indexOf(A), "one GRADE78 block, right after GRADE56");
  { const H2 = require("./test_fixtures/us_start_out.js").out(HTML);   // 🇺🇸 USSTART sits right under the block and is taken out with it
  ok(OLDHTML === H2.slice(0, H2.indexOf(A)) + H2.slice(H2.indexOf(B) + B.length) && !/GRADE78|GS78_(?:AT|GRADES)|gs78[A-Z]/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture cuts exactly the block and leaves no trace"); }
  ok(require("./test_fixtures/grade56_out.js").out(HTML).indexOf("GRADE78") < 0 && require("./test_fixtures/one_tap_out.js").out(HTML).indexOf("GS78_AT") < 0 && require("./test_fixtures/grade_starts_out.js").out(HTML).indexOf("GS78_AT") < 0, "the 5th–6th, one-tap and grade starts fixtures take it out first");
  ok(/2026-12-28/.test(blk) && /let's get that rolling/.test(blk.replace(/\n\/\/\s*/g, " ")) && /yes, please add/.test(blk.replace(/\n\/\/\s*/g, " ")) && !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|document\./i.test(code) && HTML.indexOf("\u{1F500}") < 0, "dated with her words; nothing in the block writes by itself; no 🔀");
  ok(!/_path\b|_starters\b/.test(code), "no unit id is written out in the block (units go by their id without the ending)");
  ok(!/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(code), "no child's or family's name in the block's code");
  ok(/typeof nbPlanPathStartPlan!=="function"/.test(code) && /typeof nbPlanPathStart==="function"/.test(code) && /if\(!momHere\(\)/.test(code), "the Planning path's doors are asked for by typeof, Mom only");

  for (const [kid, g] of [["seven", "7"], ["eight", "8"]]) {
    console.log("\n2–3. grade " + g);
    const w = boot(HTML), o = boot(OLDHTML), all = w.gruPlanAll(kid), one = w.gruPlan(kid);
    ok(o.gruGrade(kid) === "" && o.gruPlanAll(kid).length === 0 && o.gruRowHtml(kid) === "", "before: no button for this grade");
    ok(w.gruGrade(kid) === g && w.GRU_GRADES[g] === (g === "7" ? "7th grade" : "8th grade") && /🌱 Start /.test(w.gruRowHtml(kid)), "now: the button is offered");
    ok(sortJ(all.map((p) => [p.id, p.stage])) === sortJ(WANT[g]), "each unit and the stage it starts at", all.map((p) => [p.id, p.stage]));
    ok(all.every((p) => p.what && p.later !== true && w._ustCards(w.STARTER_UNITS[p.id](), p.stage).length > 0) && J(one) === J(all), "every start has its words, cards at that stage, and comes on the one tap");
    ok(all.every((p) => p.id !== "us_path" && p.id !== "all_about_spelling" && p.id !== "language_arts" && p.id !== "muldiv_path" && p.id !== "fractions_path" && p.id !== "addsub_path"), "units Mom starts herself, and the units that end at 6th grade work, are not on the list (the United States unit only once its cards are fetched: test_us_start.js)");
    ok(all.every((p) => !isChoice((w.STARTER_UNITS[p.id]().stages || []).filter((s) => Number(s.n) === p.stage)[0])), "no start is a parent's-choice stage");
    w.gruGo(kid); for (let i = 0; i < 120; i++) await tick();
    const U = w.units();
    ok(all.every((p) => U[p.id] && U[p.id].enrolled && U[p.id].enrolled[kid] === true && U[p.id].kidStage[kid].stage === p.stage), "the tap puts the child in every one of them at its stage", all.filter((p) => !(U[p.id] && U[p.id].enrolled && U[p.id].enrolled[kid])).map((p) => p.id));
    ok(w.gruPlanAll(kid).length === 0 && w.G.writes.length > 0 && w.G.writes.every((x) => x[0] === "update" || (x[0] === "set" && !/^(mastery|unitStudies)$/.test(x[1]))), "nothing is left to start, and every write is a targeted one");
    const got = []; w.G.writes.forEach((x) => { if (x[0] === "update") Object.keys(x[2]).forEach((k) => { const v = x[2][k], p = (x[1] ? x[1] + "/" : "") + k; if (/^mastery\//.test(p)) (Array.isArray(v) ? v : [v]).forEach((c) => { if (c && c.prompt) got.push(c); }); }); });
    const choiceNames = new Set(); Object.keys(w.STARTER_UNITS).forEach((id) => { const u = w.STARTER_UNITS[id](); if (!u || u._shell || !u.stages) return; u.stages.filter(isChoice).forEach((sd) => w._ustCards(u, sd.n).forEach((c) => choiceNames.add(c._dk + "|" + c.name))); });
    ok(choiceNames.size > 40 && got.every((c) => !choiceNames.has(c.subject + "|" + c.prompt)), "no card of a parent's-choice stage reaches the child's drill on the tap (" + got.length + " cards written)");
  }

  console.log("\n4. a parent's-choice stage is never a start");
  { const w = boot(HTML); const bad = [], seen = [];
    Object.keys(w.STARTER_UNITS).forEach((id) => { const u = w.STARTER_UNITS[id](); if (!u || u._shell || !u.stages) return; const ch = u.stages.filter(isChoice).map((s) => Number(s.n)); if (ch.length) seen.push(id);
      Object.keys(u.gradeStart || {}).forEach((g) => { if (ch.indexOf(Number(u.gradeStart[g].stage)) >= 0) bad.push([id, g, u.gradeStart[g].stage]); }); });
    ok(["health_safety_path", "science_starters", "geography_path"].every((id) => seen.indexOf(id) >= 0) && bad.length === 0, "no unit's start for any grade names one (units with such stages: " + seen.join(", ") + ")", bad);
    const us = w.STARTER_UNITS.us_path(); ok(!us || !us.gradeStart || (!us.gradeStart["7"] && !us.gradeStart["8"]), "the United States unit, with its cards not fetched, names no 7th or 8th grade start (its start is the next block's: test_us_start.js)");
    // a unit whose own record names a parent's-choice stage for 7th grade loses that start
    const w2 = boot(HTML, { plan: true, extra: "" }), mk = w2.STARTER_UNITS.health_safety_path, base = mk();
    const side = base.stages.filter(isChoice)[0];
    ok(!!side && /gs78Open\(u,u\.gradeStart\[g\]\.stage\)/.test(code) && /delete gs\[g\]/.test(code), "the block drops a 7th or 8th grade start whose stage is a parent's-choice one (read from the stage's own name or mark)", side && side.label);
    for (const kid of ["seven", "eight"]) { const feed = w.ufAll(kid); ok(feed.every((p) => !isChoice((w.STARTER_UNITS[p.id]().stages || []).filter((s) => Number(s.n) === p.stage)[0])), "grade " + w.gruGrade(kid) + ": the weekly feed never targets one"); } }

  console.log("\n5. the weekly feed");
  for (const [kid, g] of [["seven", "7"], ["eight", "8"]]) {
    const w = boot(HTML), o = boot(OLDHTML), feed = w.ufAll(kid);
    ok(o.ufAll(kid).length === 0 && feed.length >= 10 && feed.every((p) => p.what && WANT[g].some((x) => x[0] === p.id && x[1] === p.stage)), "grade " + g + ": the feed lines up " + feed.length + " of the same units at the same stages (before: none)", feed.map((p) => [p.id, p.stage])); }

  console.log("\n6. the Planning path");
  { const w = boot(HTML);
    ok(/The tap also turns on the 🗓️ Planning path for Seven, at step 5 \(notes and a summary\)/.test(w.gruRowHtml("seven")) && /at step 6 \(my own progress graph\)/.test(w.gruRowHtml("eight")), "the words under the button say the tap turns it on, and at which step");
    w.gruGo("seven"); for (let i = 0; i < 120; i++) await tick();
    ok(J(w.G.PP.calls) === J([["seven", "7", 5]]), "the tap turns it on once, at the 7th grade step", w.G.PP.calls);
    ok(/The Planning path is on for Seven, at step 5/.test(w.gruRowHtml("seven")) && !/The tap also turns on/.test(w.gruRowHtml("seven")), "after the tap the row says it is on");
    const w2 = boot(HTML, { extra: 'PP.saved.eight={on:false};' });
    ok(!/Planning path/.test(w2.gruRowHtml("eight")), "a child with anything saved for the path: no word of it under the button");
    w2.gruGo("eight"); for (let i = 0; i < 120; i++) await tick();
    ok(w2.G.PP.calls.length === 0 && Object.keys(w2.units()).length >= 15, "… and the tap starts the units but leaves the path as Mom set it");
    const w3 = boot(HTML); w3.gruGo("six"); for (let i = 0; i < 120; i++) await tick();
    ok(w3.G.PP.calls.length === 0 && !/Planning path/.test(boot(HTML).gruRowHtml("six")), "a 6th grader's tap does not touch the path");
    const w4 = boot(HTML, { plan: false }); let threw = false; try { w4.gruRowHtml("seven"); w4.gruGo("seven"); for (let i = 0; i < 120; i++) await tick(); } catch (e) { threw = true; }
    ok(!threw && !/Planning path/.test(w4.gruRowHtml("seven")) && Object.keys(w4.units()).length >= 15, "without the path's doors the button still works and says nothing of it"); }

  console.log("\n7. left alone");
  { const w = boot(HTML), o = boot(OLDHTML);
    for (const kid of ["robin", "sam", "pat", "quinn", "big", "six"]) ok(J(w.gruPlanAll(kid)) === J(o.gruPlanAll(kid)) && w.gruPlanAll(kid).length > 0 && J(w.ufAll(kid)) === J(o.ufAll(kid)) && w.gruRowHtml(kid) === o.gruRowHtml(kid), "grade " + w.gruGrade(kid) + ": the button's list, its row and the feed are as before");
    ok(w.gruPlanAll("maybe8").length === 0 && w.gruRowHtml("maybe8") === "" && w.gruPlanAll("kit").length === 0, "a guessed 8th grade and a kindergartner still get no button");
    const bad = Object.keys(w.STARTER_UNITS).filter((id) => { const a = w.STARTER_UNITS[id](), b = o.STARTER_UNITS[id](); if (!a || !b || a._shell) return false; const gs = (x) => { const y = Object.assign({}, x.gradeStart || {}); delete y["7"]; delete y["8"]; return y; };
      return J(gs(a)) !== J(gs(b)) || J(a.flowAfter || null) !== J(b.flowAfter || null) || J(Object.assign({}, a, { gradeStart: 0 })) !== J(Object.assign({}, b, { gradeStart: 0 })); });
    ok(bad.length === 0, "no unit's starts for the other grades, no unit path step and nothing else on a unit's record changed", bad);
    const first = w.gruPlan("seven")[0]; const w2 = boot(HTML, { units: (() => { const u = w.STARTER_UNITS[first.id](); u.enrolled = { seven: true }; u.kidStage = { seven: { stage: first.stage } }; const x = {}; x[first.id] = u; return x; })() });
    ok(w2.gruPlanAll("seven").every((p) => p.id !== first.id) && w2.gruPlanAll("seven").length === w.gruPlanAll("seven").length - 1, "a unit the child is already in is not on the list");
    const w3 = boot(HTML, { mastery: { seven: [{ subject: "Graphs", prompt: "made-up card", status: "active" }] } });
    ok(w3.gruPlanAll("seven").every((p) => p.id !== "measure_path"), "a unit whose deck the child already has cards in is left alone"); }

  console.log("same cards (the build list's piece 24)");
{ const w = boot(HTML), all = {}, choice = {};
  const isCh = (sd) => /a parent’s choice/.test(String(sd.label || "")) || sd.pick === "parent choice";
  Object.keys(w.STARTER_UNITS).forEach((id) => { let u; try { u = w.STARTER_UNITS[id](); } catch (e) { return; } if (!u || !u.stages) return;
    u.stages.forEach((sd) => { let cs = []; try { cs = w._ustCards(u, sd.n) || []; } catch (e) {} cs.forEach((c) => { const k = c._dk + "/" + String(c.name).trim().toLowerCase(); all[k] = 1; if (isCh(sd)) choice[k] = 1; }); }); });
  const a = HTML.indexOf("const SAME_CARDS=["), ROWS = new Function("return " + HTML.slice(a + "const SAME_CARDS=".length, HTML.indexOf("\n];", a) + 2))();
  const at = ROWS.findIndex((r) => r[0][1] === "zoning"), mine = at < 0 ? [] : ROWS.slice(at);
  const miss = []; mine.forEach((r) => r.forEach((c) => { if (!all[c[0] + "/" + c[1].toLowerCase()] && !(c[0] === "Rocks and Gems" && HTML.indexOf('["' + c[1] + '","A black rock') > 0)) miss.push(c.join("/")); }));   // (the rock unit is an interest unit, outside STARTER_UNITS)
  ok(mine.length === 17 && miss.length === 0, "the 17 rows for the 7th–8th stages each name real cards of real decks", miss);
  ok(ROWS.every((r) => r.every((c) => !choice[c[0] + "/" + c[1].toLowerCase()])), "no row names a card of a parent's-choice stage", ROWS.filter((r) => r.some((c) => choice[c[0] + "/" + c[1].toLowerCase()]))); }

console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

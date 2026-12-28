// 🌱 The start button, the weekly feed and the grade starts table serve 5th and 6th graders (GRADE56; Adrienne 2026-12-25, the
// 5th–6th build's piece 15). Run: node test_grade56.js
//   1. the marks: one block right after ONETAP; the fixture takes exactly that out
//   2. 5th and 6th grade: the button is offered, each unit starts at its grade's stage, every stage has cards
//   3. the tap starts them all with targeted writes
//   4. ratios wait for 6th grade and for the end of the fraction stages
//   5. the weekly feed lines the same units up
//   6. left alone: grades 1 to 4, a 7th grader, a guessed grade, a unit the child is in
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/grade78_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🌱 GRADE78 (2026-12-28, test_grade78.js) sits right under this block and serves 7th and 8th grade: taken out first
const FX = require("./test_fixtures/grade56_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const tick = () => new Promise((r) => setTimeout(r, 0));
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// READFLOW_START"));   // the units, every block that adds one, GRADEUNITS, UNITFEED and this block
  const BANKS = src.slice(src.indexOf("const MAST_LINCOLN_BANK="), src.indexOf("const MAST_FLASH_KIDS"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const G = { writes: [], tx: [], renders: 0, masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, content: { innerHTML: "" },
    grade: { robin: { key: "1", from: "family" }, sam: { key: "2", from: "override" }, pat: { key: "3", from: "family" }, quinn: { key: "4", from: "family" }, kit: { key: "K", from: "family" }, own: { key: "3", from: "family" }, guess: { key: "3", from: "before" }, big: { key: "5", from: "family" }, six: { key: "6", from: "family" }, seven: { key: "7", from: "family" }, maybe: { key: "5", from: "before" } } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction(fn) { const v = fn(null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === "own" ? [] : [{ key: "" }, { key: "lib56" }]) } };
  const w = new Function("G", "db", "window", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=true;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){} function renderNotebook(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbLevelGrade(kid){ return G.grade[kid]||null; }
    function nbSetupRowHtml(kid){ return '<div id="nbsetup-row">BASE</div>'; }
    let masteryKid="robin"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    const navigator={}; const MAST_ANIMAL_EMOJI={};
    ${BANKS}
    ${CMAP}
    ${GATE}
    ${o.extra || ""}
    ${block}
    ${CADD}
    return { STARTER_UNITS, GRU_LIST, GRU_GRADES, gruRows:()=>gruRows(), gruGrade, gruPlan:(k)=>gruPlan(k), gruPlanAll:(k)=>gruPlanAll(k), gruGo, gruRowHtml:(k)=>gruRowHtml(k), ufAll:(k)=>ufAll(k), units:()=>unitStudies, _ustCards, _ustStagesWithCards,
      GST_AT: typeof GST_AT!=="undefined"?GST_AT:null };`)(G, db, window);
  w.G = G; return w;
}
const A = "// GRADE56_START", B = "// GRADE56_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
// each grade's units and stages: [unit id, stage]
const WANT = {
  "5": [["math_fluency_path", 8], ["muldiv_path", 13], ["fractions_path", 11], ["before_algebra_path", 3], ["shapes_path", 9], ["measure_path", 16], ["la_upper_path", 1], ["spelling_path", 8],
    ["first_vocabulary", 16], ["word_roots", 1], ["story_words_path", 16], ["science_starters", 19], ["geography_path", 16], ["addsub_path", 19], ["money_path", 10], ["health_safety_path", 10], ["world_history_path", 1], ["art_path", 12], ["music_path", 7]],
  "6": [["math_fluency_path", 8], ["muldiv_path", 15], ["fractions_path", 16], ["ratio_path", 1], ["before_algebra_path", 7], ["shapes_path", 10], ["measure_path", 18], ["la_upper_path", 1], ["spelling_path", 12],
    ["first_vocabulary", 21], ["word_roots", 1], ["story_words_path", 19], ["science_starters", 25], ["geography_path", 16], ["addsub_path", 19], ["money_path", 13], ["health_safety_path", 10], ["world_history_path", 1], ["art_path", 12], ["music_path", 8]]
};
const sortJ = (a) => J(a.slice().sort((x, y) => (x[0] < y[0] ? -1 : 1)));

(async () => {
  console.log("\n1. the marks");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// ONETAP_END\n") + "// ONETAP_END\n".length === HTML.indexOf(A), "one GRADE56 block, right after ONETAP");
  ok(OLDHTML === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) && !/GRADE56|G56_(?:AT|NOT|FLOW|GRADES)/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture cuts exactly the block and leaves no trace");
  ok(require("./test_fixtures/one_tap_out.js").out(HTML).indexOf("GRADE56") < 0 && require("./test_fixtures/grade_starts_out.js").out(HTML).indexOf("G56_AT") < 0, "the one-tap and grade starts fixtures take it out first");
  ok(/2026-12-25/.test(blk) && /please do for 5th 6th/.test(blk) && /2026-12-24/.test(blk) && !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|document\./i.test(code) && HTML.indexOf("\u{1F500}") < 0, "dated with her words; nothing in the block writes; no 🔀");
  ok(!/_path\b|_starters\b/.test(code.replace(/_\(path\|starters\)\$/, "")), "no unit id is written out in the block (units go by their id without the ending)");

  for (const [kid, g] of [["big", "5"], ["six", "6"]]) {
    console.log("\n2–3. grade " + g);
    const w = boot(HTML), o = boot(OLDHTML), all = w.gruPlanAll(kid), one = w.gruPlan(kid);
    ok(o.gruGrade(kid) === "" && o.gruPlanAll(kid).length === 0 && o.gruRowHtml(kid) === "", "before: no button for this grade");
    ok(w.gruGrade(kid) === g && w.GRU_GRADES[g] === (g === "5" ? "5th grade" : "6th grade") && /🌱 Start /.test(w.gruRowHtml(kid)), "now: the button is offered");
    ok(sortJ(all.map((p) => [p.id, p.stage])) === sortJ(WANT[g]), "each unit and the stage it starts at", all.map((p) => [p.id, p.stage]));
    ok(all.every((p) => p.what && p.later !== true && w._ustCards(w.STARTER_UNITS[p.id](), p.stage).length > 0) && J(one) === J(all), "every start has its words, cards at that stage, and comes on the one tap");
    ok(all.every((p) => p.id !== "us_path" && p.id !== "all_about_spelling" && p.id !== "language_arts"), "units Mom starts herself are not on the list");
    const hs = w.STARTER_UNITS.health_safety_path(), sd = (hs.stages || []).filter((s) => Number(s.n) === 6)[0];
    ok(sd && !sd.sideOnly, "the health stage the button starts is an open one, not a parent's-choice stage");
    w.gruGo(kid); for (let i = 0; i < 80; i++) await tick();
    const U = w.units();
    ok(all.every((p) => U[p.id] && U[p.id].enrolled && U[p.id].enrolled[kid] === true && U[p.id].kidStage[kid].stage === p.stage), "the tap puts the child in every one of them at its stage", all.filter((p) => !(U[p.id] && U[p.id].enrolled && U[p.id].enrolled[kid])).map((p) => p.id));
    ok(w.gruPlanAll(kid).length === 0 && w.G.writes.length > 0 && w.G.writes.every((x) => x[0] === "update" || (x[0] === "set" && !/^(mastery|unitStudies)$/.test(x[1]))), "nothing is left to start, and every write is a targeted one");
  }

  console.log("\n4. ratios");
  { const w = boot(HTML), o = boot(OLDHTML), r = w.STARTER_UNITS.ratio_path(), ro = o.STARTER_UNITS.ratio_path();
    ok(ro.gradeStart && ro.gradeStart["5"] && ro.flowAfter && ro.flowAfter.stage === 10, "before: its record offered 5th grade and waited for fractions stage 10");
    ok(r.gradeStart && !r.gradeStart["5"] && r.gradeStart["6"] && r.gradeStart["6"].stage === 1, "now: offered from 6th grade, at stage 1");
    ok(r.flowAfter && r.flowAfter.stage === 16 && r.flowAfter.unit === ro.flowAfter.unit && r.flowAfter.level === ro.flowAfter.level && w._ustCards(w.STARTER_UNITS.fractions_path(), 16).length > 0, "its unit path step waits for fractions stage 16 (same unit, same level)", r.flowAfter);
    ok(J(Object.assign({}, r, { gradeStart: 0, flowAfter: 0 })) === J(Object.assign({}, ro, { gradeStart: 0, flowAfter: 0 })), "nothing else on its record changes"); }

  console.log("\n5. the weekly feed");
  for (const [kid, g] of [["big", "5"], ["six", "6"]]) {
    const w = boot(HTML), o = boot(OLDHTML), feed = w.ufAll(kid);
    ok(o.ufAll(kid).length === 0 && feed.length >= 10 && feed.every((p) => p.what && WANT[g].some((x) => x[0] === p.id && x[1] === p.stage)), "grade " + g + ": the feed lines up " + feed.length + " of the same units at the same stages (before: none)", feed.map((p) => [p.id, p.stage])); }

  console.log("\n6. left alone");
  { const w = boot(HTML), o = boot(OLDHTML);
    for (const kid of ["robin", "sam", "pat", "quinn"]) ok(J(w.gruPlanAll(kid)) === J(o.gruPlanAll(kid)) && w.gruPlanAll(kid).length > 0 && J(w.ufAll(kid)) === J(o.ufAll(kid)), "grade " + w.gruGrade(kid) + ": the button's list and the feed are as before");
    ok(w.gruPlanAll("seven").length === 0 && w.gruRowHtml("seven") === "" && w.gruPlanAll("maybe").length === 0 && w.gruPlanAll("kit").length === 0, "a 7th grader, a guessed 5th grade and a kindergartner still get no button");
    const bad = Object.keys(w.STARTER_UNITS).filter((id) => { const a = w.STARTER_UNITS[id](), b = o.STARTER_UNITS[id](); if (!a || !b || a._shell) return false; const gs = (x) => { const y = Object.assign({}, x.gradeStart || {}); delete y["5"]; delete y["6"]; return y; };
      return J(gs(a)) !== J(gs(b)) || (id !== "ratio_path" && J(a.flowAfter || null) !== J(b.flowAfter || null)); });
    ok(bad.length === 0, "no unit's starts for the other grades, and no other unit path step, changed", bad);
    const first = w.gruPlan("big")[0]; const w2 = boot(HTML, { units: (() => { const u = w.STARTER_UNITS[first.id](); u.enrolled = { big: true }; u.kidStage = { big: { stage: first.stage } }; const x = {}; x[first.id] = u; return x; })() });
    ok(w2.gruPlanAll("big").every((p) => p.id !== first.id) && w2.gruPlanAll("big").length === w.gruPlanAll("big").length - 1, "a unit the child is already in is not on the list");
    const w3 = boot(HTML, { mastery: { big: [{ subject: "Fractions", prompt: "½ + ⅓", status: "active" }] } });
    ok(w3.gruPlanAll("big").every((p) => p.id !== "fractions_path"), "a unit whose deck the child already has cards in is left alone"); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

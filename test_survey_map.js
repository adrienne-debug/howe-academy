// 🧭 SURVEYMAP — one table that files every ready-made unit under a subject row and a starting stage per grade, for the new
// family's set-up survey (Andrew 2026-12-24: "do you want this unit or do you have your own?"; "will you make sure when things
// are added this is also updated"). Runs the app's own units (STARTER_UNITS … LOOSEDECKS), UNITFAM, PKUNITS' list, GRADEUNITS
// and the block. Run: node test_survey_map.js
//   1. the block: one, right after READFLOW; dated; reads only; the fixture takes it out
//   2. the rows: every unit family sits in exactly one subject row
//   3. EVERY ready-made unit in the app is filed: a subject row, and a starting grade or a written reason (the guard for new units)
//   4. the starting stage is the one the 🌱 buttons use (1st–2nd list, Pre-K / K list), and is a real stage with cards
//   5. a new unit joins with two words on its own record; one without them is reported
//   6. the rows for one grade
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const once = (s, a) => s.split(a).length === 2;
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); if (i < 0 || j < 0) throw new Error("markers " + a); return HTML.slice(i, j + b.length); };
const A = "// SURVEYMAP_START", B = "// SURVEYMAP_END\n";
const BLK = cut(A, B), CODE = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

// The ready-made units: the STARTER_UNITS region, plus every marked block elsewhere that sets a unit of its own
// (STARTER_UNITS[...]= / STARTER_UNITS.x=), found by itself — so a unit added in its own block is checked too.
const U0 = HTML.indexOf("// STARTER_UNITS_START"), U1 = HTML.indexOf("// LOOSEDECKS_END");
const OUTSIDE = [], LOOSE = [];
{ const re = /STARTER_UNITS(?:\[[^\]\n]+\]|\.[A-Za-z_$][\w$]*)\s*=(?!=)/g; let m;
  while ((m = re.exec(HTML))) { const at = m.index; if (at >= U0 && at < U1) continue;
    if (/^\s*\/\//.test(HTML.slice(HTML.lastIndexOf("\n", at) + 1, at + 1))) continue;   // a comment line
    if (OUTSIDE.some((x) => at >= x.a && at < x.b)) continue;
    const heads = [...HTML.slice(0, at).matchAll(/^\/\/ ([A-Z0-9_]+)_START/gm)]; let found = null;
    for (let i = heads.length - 1; i >= 0 && !found; i--) { const e = HTML.indexOf("// " + heads[i][1] + "_END", heads[i].index); if (e > at) found = { name: heads[i][1], a: heads[i].index, b: e, src: HTML.slice(heads[i].index, e) }; }
    if (found) OUTSIDE.push(found); else LOOSE.push(HTML.slice(at, at + 60)); } }
// a block that sits after the 1st–2nd button's block may use its list (the grade starts table does): loaded after it
const GRU_AT = HTML.indexOf("// GRADEUNITS_END"), EARLY = OUTSIDE.filter((x) => x.a < GRU_AT), LATE = OUTSIDE.filter((x) => x.a > GRU_AT);
function boot(o) {
  o = o || {};
  const fnSrc = (n) => { const i = HTML.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = HTML.indexOf("{", i); k < HTML.length; k++) { if (HTML[k] === "{") d++; else if (HTML[k] === "}") { d--; if (!d) return HTML.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut"].map(fnSrc).join("\n");
  const cm = HTML.indexOf("const MAST_COLOR_MAP={"), CMAP = HTML.slice(cm, HTML.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(HTML) || [""])[0];
  const units = HTML.slice(U0, U1) + "\n" + EARLY.map((x) => x.src).join("\n");
  const pk = HTML.slice(HTML.indexOf("const PKU_UNITS={"), HTML.indexOf("// What one tap would start for this child: [{key,name,id,stage,what,add}]"));
  // missing globals read as "not there": the units' own code touches many app names this test has no use for
  const sandbox = new Proxy({}, { has: (t, k) => typeof k === "string" && !(k in globalThis) && !/^(G|db|window|arguments)$/.test(k) && !(k in t), get: (t, k) => t[k], set: (t, k, v) => { t[k] = v; return true; } });
  const body = `
    const masteryData={}, currData={subjects:{},done:{}}, notebookSettings={}; let unitStudies={}; let masteryKid="x"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s; } function esc(v){ return String(v); }
    function nbSetupRowHtml(){ return ""; } function nbLevelGrade(){ return null; } function masteryFromApp(){ return {}; }
    ${CMAP}
    ${GATE}
    ${units}
    ${CADD}
    ${o.extra || ""}
    ${cut("// UNITFAM_START", "// UNITFAM_END\n")}
    ${pk}
    ${cut("// GRADEUNITS_START", "// GRADEUNITS_END\n")}
    ${LATE.map((x) => x.src).join("\n")}
    ${o.noBlock ? "" : BLK}
    return { STARTER_UNITS, UFAM_LIST, GRU_LIST, PKU_UNITS, pkuUnitId, gruRows, _ustCards, ufamPlace,
      SVM_ROWS: typeof SVM_ROWS!=="undefined"?SVM_ROWS:null, SVM_GRADES: typeof SVM_GRADES!=="undefined"?SVM_GRADES:null, SVM_NOSTART: typeof SVM_NOSTART!=="undefined"?SVM_NOSTART:null,
      svmRowOf: typeof svmRowOf!=="undefined"?svmRowOf:null, svmStart: typeof svmStart!=="undefined"?svmStart:null, svmUnits: typeof svmUnits!=="undefined"?svmUnits:null,
      svmRowsFor: typeof svmRowsFor!=="undefined"?svmRowsFor:null, svmMissing: typeof svmMissing!=="undefined"?svmMissing:null, svmPlain: typeof svmPlain!=="undefined"?svmPlain:null };`;
  return new Function("G", "db", "window", "sandbox", "with(sandbox){ return (function(){" + body + "})(); }")({}, null, { HoweNotebooks: { notebookTypes: () => [{ key: "" }, { key: "lib12" }] } }, sandbox);
}

console.log("── 1. the block ──");
{
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// UNITFLOW_END\n" + A) > 0, "one SURVEYMAP block, right after UNITFLOW (which follows READFLOW)");
  ok(/Andrew 2026-12-24/.test(BLK) && /HOW A NEW UNIT JOINS THE SURVEY/.test(BLK), "dated, in his words, and says how a new unit joins");
  ok(!/\bdb\b|\.set\(|\.update\(|\.remove\(|\.transaction\(|unitEnroll|_ustApply|_ustWrite|starterUnitAdd|HA_LS|localStorage/.test(CODE), "it never writes and starts nothing");
  ok(!/masteryData|masteryFromApp|notebookSettings|kidStage|enrolled/.test(CODE) && !/lincoln|ellis|lucy|julian|taylor|makenzie|caleb/i.test(CODE), "it reads no child's cards or place and names no child");
  ok(!/\.on\(|addEventListener|setTimeout|setInterval|innerHTML|document\./.test(CODE), "no listener, no timer, nothing drawn");
  const HTML1 = require("./test_fixtures/setup_survey_out.js").out(require("./test_fixtures/home_first_out.js").out(HTML)), FX = require("./test_fixtures/survey_map_out.js"), OLD = FX.out(HTML1);   // 🧭 SETUPSURVEY (test_setup_survey.js) reads this block’s rows: taken out first
  ok(!/function svm[A-Z]|SVM_|SURVEYMAP/.test(OLD) && OLD.length === HTML1.length - BLK.length && FX.out(OLD) === OLD && require("./test_fixtures/control_chain.js").files().indexOf("survey_map_out.js") >= 0, "the fixture takes the whole block out and is in the control chain");
  ok(HTML.indexOf("\u{1F500}") < 0, "no shuffle emoji in index.html");
}

const W = boot();
console.log("\n── 2. the rows ──");
{
  const fams = W.UFAM_LIST.map((f) => f[0]), inRows = [].concat.apply([], W.SVM_ROWS.map((r) => r[3]));
  ok(fams.every((f) => inRows.filter((x) => x === f).length === 1), "every unit family sits in exactly one subject row", fams.filter((f) => inRows.filter((x) => x === f).length !== 1));
  ok(inRows.every((f) => fams.indexOf(f) >= 0), "a row names only real families", inRows.filter((f) => fams.indexOf(f) < 0));
  ok(W.SVM_ROWS.length <= 10 && new Set(W.SVM_ROWS.map((r) => r[0])).size === W.SVM_ROWS.length && W.SVM_ROWS.every((r) => r[2] && r[2].length <= 26), "ten rows at most, each with its own key and a short plain name");
  ok(W.SVM_GRADES.join() === "PreK,K,1,2,3,4,5,6,7,8,9,10,11,12", "grades Pre-K to 12th");
}

console.log("\n── 3. every ready-made unit is filed ──");
const ALL = W.svmUnits();
{
  const staged = Object.keys(W.STARTER_UNITS).filter((id) => { const u = W.STARTER_UNITS[id](); return u && !u._shell && u.stages; });
  ok(!LOOSE.length, "every ready-made unit is set inside the units' region or in a marked block of its own (so this test can load it)" + (OUTSIDE.length ? " — also loaded: " + OUTSIDE.map((x) => x.name).join(", ") : ""), LOOSE);
  ok(ALL.length >= 20 && ALL.length === staged.length, "every ready-made unit with stages is on the table (" + ALL.length + ")", [ALL.length, staged.length]);
  ok(W.svmMissing().length === 0, "NONE is unfiled: each has a subject row, and a starting grade or a written reason", W.svmMissing());
  ok(ALL.every((u) => W.svmRowOf(null, u.id) === u.row && W.SVM_ROWS.some((r) => r[0] === u.row)), "each unit's row is a real row, the same from its id alone");
  const plain = ALL.map((u) => W.svmPlain(u.id));
  const every = Object.keys(W.STARTER_UNITS).map((id) => W.svmPlain(id));   // a unit that loads later (a shell here) may carry a reason too
  ok(Object.keys(W.SVM_NOSTART).every((k) => every.indexOf(k) >= 0), "every reason names a real ready-made unit", Object.keys(W.SVM_NOSTART).filter((k) => every.indexOf(k) < 0));
  ok(Object.keys(W.SVM_NOSTART).every((k) => { const id = Object.keys(W.STARTER_UNITS).find((x) => W.svmPlain(x) === k), u = W.STARTER_UNITS[id](); return u._shell || u.stages; }), "…one with stages (or still loading): a unit without stages needs no reason",
    Object.keys(W.SVM_NOSTART).filter((k) => { const id = Object.keys(W.STARTER_UNITS).find((x) => W.svmPlain(x) === k), u = id && W.STARTER_UNITS[id](); return !u || !(u._shell || u.stages); }));
  ok(Object.keys(W.SVM_NOSTART).every((k) => { const u = ALL.find((x) => W.svmPlain(x.id) === k); return !u || !Object.keys(u.grades).length; }), "a unit with a reason has no starting grade (a reason is not left behind once a unit gets one)",
    Object.keys(W.SVM_NOSTART).filter((k) => { const u = ALL.find((x) => W.svmPlain(x.id) === k); return u && Object.keys(u.grades).length; }));
  ok(Object.keys(W.SVM_NOSTART).every((k) => W.SVM_NOSTART[k].length > 10), "each reason is written out");
}

console.log("\n── 4. the starting stage ──");
{
  const bad = [];
  ALL.forEach((u) => Object.keys(u.grades).forEach((g) => { const a = u.grades[g], c = W.STARTER_UNITS[u.id](); if (!(W._ustCards(c, a.stage).length > 0) || !a.what) bad.push([u.id, g, a]); }));
  ok(!bad.length, "every starting stage is a real stage with cards, and says in plain words what it starts with", bad);
  const gr = W.gruRows(); let same = gr.length > 10;
  gr.forEach((r) => ["1", "2"].forEach((g) => { const a = W.svmStart(r.id, g), b = r.at[g]; if (!!a !== !!b || (a && (a.stage !== b.stage || a.later !== !!b.later))) same = false; }));
  ok(same, "1st and 2nd grade: the same units and stages as the 🌱 button (" + gr.length + " units)");
  const pkIds = Object.keys(W.PKU_UNITS).map((k) => [W.pkuUnitId(W.PKU_UNITS[k].deck), W.PKU_UNITS[k].stage]);
  ok(pkIds.length === 5 && pkIds.every((x) => x[0] && (W.svmStart(x[0], "PreK") || {}).stage === x[1] && (W.svmStart(x[0], "K") || {}).stage >= x[1]), "Pre-K: the five units of the Pre-K / K 🌱 button, at its stages; K: the same five, at that stage or the grade starts table's later one", pkIds.map((x) => [x[0], W.svmStart(x[0], "PreK"), W.svmStart(x[0], "K")]));
  ok(W.svmStart("letters_path", "13") === null && W.svmStart("letters_path", "") === null && W.svmStart("no_such_unit", "1") === null, "a grade or a unit that is not there: nothing");
  ok(ALL.filter((u) => u.grades["1"]).length >= 14 && ALL.filter((u) => u.grades["PreK"]).length >= 5, "a 1st grader is offered 14+ units, a Pre-K child 5+");
}

console.log("\n── 5. a new unit ──");
{
  const mk = (id, extra) => `STARTER_UNITS["${id}"]=()=>Object.assign({id:"${id}",starter:"${id}",title:"${id}",stages:[{n:1,label:"One"},{n:2,label:"Two"}],decks:[{key:"${id} deck",cards:[{name:"a",stage:1},{name:"b",stage:2}]}]},${extra});`;
  const N = boot({ extra: mk("tides_path", '{family:"science",gradeStart:{"3":{stage:2,what:"high and low tide"},"K":{stage:1,what:"waves",later:true}}}') + mk("lost_path", "{}") + mk("half_path", '{family:"arts"}') });
  const t = N.svmUnits().find((u) => u.id === "tides_path");
  ok(t && t.row === "science" && t.grades["3"].stage === 2 && t.grades["3"].what === "high and low tide" && t.grades.K.later === true && Object.keys(t.grades).length === 2, "family + gradeStart on its own record puts it on the table, for the grades it names", t);
  ok(N.svmRowsFor("3").find((r) => r.key === "science").units.some((x) => x.id === "tides_path" && x.stage === 2), "…and in the 3rd grade science row");
  const miss = N.svmMissing().filter((m) => !W.svmMissing().some((x) => x.id === m.id));
  ok(miss.length === 2 && miss.some((m) => m.id === "lost_path" && m.why === "no family") && miss.some((m) => m.id === "half_path" && m.why === "no starting grade"), "a unit with no family, or a family but no starting grade, is reported", miss);
}

console.log("\n── 6. the rows for one grade ──");
{
  const r1 = W.svmRowsFor("1");
  ok(r1.length === W.SVM_ROWS.length && r1.map((r) => r.key).join() === W.SVM_ROWS.map((r) => r[0]).join(), "every row comes back, in order");
  const names = (k) => r1.find((r) => r.key === k).units.map((u) => u.name);
  ok(names("reading").length >= 4 && names("math").length >= 5 && names("science").length >= 1, "1st grade: reading, math and science each have units", [names("reading"), names("math"), names("science")]);
  ok(r1.every((r) => r.units.every((u) => typeof u.stage === "number" && u.what)), "each unit carries its stage and plain words");
  ok(W.svmRowsFor("12").every((r) => Array.isArray(r.units)), "a grade with nothing yet still gets every row (empty)");
  ok(boot({ noBlock: true }).svmUnits === null, "without the block nothing else changes (its names are simply not there)");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🌱 The start button is one tap again (ONETAP; her words 2026-12-24: "so lets retire the second taps etc since we have a new fix
// for that problem"). Run: node test_one_tap.js
//   1. the marks: one block right after GRADESTARTS; the fixture takes exactly that out
//   2. one tap's list is every unit the two taps had, in the same order, at the same stages; nothing waits
//   3. the tap starts them all, and no "Start more" is offered after it
//   4. what was left alone is still left alone (a unit the child is in, a grade with no button)
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/grade56_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🌱 GRADE56 (2026-12-25, test_grade56.js) sits right under this block: taken out first
const FX = require("./test_fixtures/one_tap_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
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
    grade: { robin: { key: "1", from: "family" }, sam: { key: "2", from: "override" }, pat: { key: "3", from: "family" }, quinn: { key: "4", from: "family" }, kit: { key: "K", from: "family" }, own: { key: "3", from: "family" }, guess: { key: "3", from: "before" }, big: { key: "5", from: "family" } } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction(fn) { const v = fn(null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === "own" ? [] : [{ key: "" }, { key: "lib34" }]) } };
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
const A = "// ONETAP_START", B = "// ONETAP_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

(async () => {
  console.log("\n1. the marks");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// GRADESTARTS_END\n") + "// GRADESTARTS_END\n".length === HTML.indexOf(A), "one ONETAP block, right after GRADESTARTS");
  ok(OLDHTML === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) && OLDHTML.indexOf("ONETAP") < 0 && OLDHTML.indexOf("_otAll") < 0 && FX.out(OLDHTML) === OLDHTML, "the fixture cuts exactly the block and leaves no trace");
  ok(/2026-12-24/.test(blk) && /retire the second taps/.test(blk) && !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|document\./i.test(code) && HTML.indexOf("\u{1F500}") < 0, "dated with her words; nothing in the block writes; no 🔀");

  for (const [kid, g] of [["robin", "1"], ["sam", "2"], ["pat", "3"], ["quinn", "4"]]) {
    console.log("\n2–3. grade " + g);
    const w = boot(HTML), o = boot(OLDHTML), all = w.gruPlanAll(kid), was = o.gruPlanAll(kid), one = w.gruPlan(kid);
    ok(was.some((p) => p.later) && o.gruPlan(kid).length < was.length, "before: some units waited for a second tap (" + was.filter((p) => p.later).length + ")");
    ok(J(all.map((p) => [p.id, p.stage, p.what, p.add])) === J(was.map((p) => [p.id, p.stage, p.what, p.add])) && all.every((p) => p.later !== true), "now: the same units, order, stages and words, and none waits");
    ok(J(one) === J(all) && one.length === was.length, "one tap's list is all of them (" + one.length + ")");
    const row = w.gruRowHtml(kid), oldRow = o.gruRowHtml(kid);
    ok(/🌱 Start /.test(row) && !/second tap/.test(row) && /second tap/.test(oldRow) && all.every((p) => row.indexOf(p.name.replace(/&/g, "&amp;")) >= 0), "the row names every unit and no longer says anything waits for a second tap");
    w.gruGo(kid); for (let i = 0; i < 60; i++) await tick();
    const U = w.units();
    ok(all.every((p) => U[p.id] && U[p.id].enrolled && U[p.id].enrolled[kid] === true && U[p.id].kidStage[kid].stage === p.stage), "the tap puts the child in every one of them at its stage", all.filter((p) => !(U[p.id] && U[p.id].enrolled && U[p.id].enrolled[kid])).map((p) => p.id));
    ok(w.gruPlanAll(kid).length === 0 && !/Start more|🌱 Start /.test(w.gruRowHtml(kid)), "after the tap nothing is left to start and no \"Start more\" is offered");
    ok(w.G.writes.every((x) => x[0] === "update" || (x[0] === "set" && !/^(mastery|unitStudies)$/.test(x[1]))), "every write is a targeted one");
  }

  console.log("\n4. left alone");
  { const w = boot(HTML), o = boot(OLDHTML);
    ok(w.gruPlanAll("big").length === 0 && w.gruPlanAll("guess").length === 0 && w.gruPlanAll("kit").length === 0 && w.gruRowHtml("big") === "", "a grade with no button, and a guessed grade, still get nothing");
    const first = o.gruPlan("pat")[0]; const w2 = boot(HTML, { units: (() => { const u = o.STARTER_UNITS[first.id](); u.enrolled = { pat: true }; u.kidStage = { pat: { stage: first.stage } }; const x = {}; x[first.id] = u; return x; })() });
    ok(w2.gruPlanAll("pat").every((p) => p.id !== first.id) && w2.gruPlanAll("pat").length === w.gruPlanAll("pat").length - 1, "a unit the child is already in is not on the list"); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

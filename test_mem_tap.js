// 🎤 MEMTAP — the 🌱 start button also switches on the Memory Path for a new 5th or 6th grader (Adrienne 2026-12-25, "Build all
// five pieces", on the check of the all-grade units for 5th–6th holes: the Memory Path is "not a unit, so not in one-tap").
// Run: node test_mem_tap.js
//   1. the marks: one block right above MEMPATH; the fixture takes exactly that out
//   2. before the tap: the words under the button say what it will do; nothing is written by drawing
//   3. REPLAY — Mom taps for a 5th and a 6th grader: the units start as before, and the Memory Path and its skills come on at
//      level 4, with targeted writes only; the notebook is handed the levels
//   4. left alone: a child whose Memory Path has anything saved, grades 1 to 4 and 7, a guessed grade, a tap that starts nothing,
//      a device that is not Mom's, dry run
// The 5th and 6th grade button itself is GRADE56's; where this tree does not have it yet the test switches those grades on.
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FX = require("./test_fixtures/mem_tap_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const tick = () => new Promise((r) => setTimeout(r, 0));
const A = "// MEMTAP_START", B = "// MEMTAP_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// READFLOW_START"));   // the units, the 🌱 button, the grade starts
  const BANKS = src.slice(src.indexOf("const MAST_LINCOLN_BANK="), src.indexOf("const MAST_FLASH_KIDS"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  // the Memory Path's own readers and its one writer, as the app has them
  const MEMW = 'const MEMW_SKILLS=["say","back","do","look"];\n' + ["memwSaved", "memwOn", "memwLv", "memwWrite"].map(fnSrc).join("\n");
  const a = src.indexOf("// MEMTAP_START"), TAP = a < 0 ? "" : src.slice(a, src.indexOf("// MEMTAP_END\n", a));
  const G = { writes: [], tx: [], renders: 0, ls: 0, mom: true, dry: false, masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, content: { innerHTML: "" }, nbs: o.nbs || {},
    grade: { pat: { key: "3", from: "family" }, quinn: { key: "4", from: "family" }, robin: { key: "1", from: "family" }, big: { key: "5", from: "family" }, six: { key: "6", from: "family" }, seven: { key: "7", from: "family" }, maybe: { key: "5", from: "before" },
      had: { key: "5", from: "family" }, lv: { key: "6", from: "family" }, piece: { key: "5", from: "family" }, sk: { key: "6", from: "family" } } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); },
    transaction(fn) { const v = fn(null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const window = { HoweNotebooks: { notebookTypes: () => [{ key: "" }, { key: "lib56" }] } };
  const w = new Function("G", "db", "window", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings=G.nbs; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=true;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){} function renderNotebook(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){ G.ls++; } }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbLevelGrade(kid){ return G.grade[kid]||null; }
    function nbSetupRowHtml(kid){ return '<div id="nbsetup-row">BASE</div>'; }
    let masteryKid="pat"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    const navigator={}; const MAST_ANIMAL_EMOJI={};
    ${BANKS}
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    if(!GRU_GRADES["5"]){ GRU_GRADES["5"]="5th grade"; GRU_GRADES["6"]="6th grade"; if(typeof _gstSeen!=="undefined") _gstSeen={}; }   // GRADE56, where this tree has no such block yet
    ${o.door ? 'const _door0=gruRowHtml; gruRowHtml=function(kid){ return \'<div id="placecheck-row">DOOR</div>\'+_door0(kid); };' : ""}
    ${MEMW}
    ${TAP}
    return { gruGrade, gruPlan:(k)=>gruPlan(k), gruGo:(k)=>gruGo(k), gruRowHtml:(k)=>gruRowHtml(k), setup:(k)=>nbSetupRowHtml(k), units:()=>unitStudies, nbs:()=>notebookSettings,
      will: typeof memtapWill==="function" ? (k)=>memtapWill(k) : null, LEVEL: typeof MEMTAP_LEVEL!=="undefined" ? MEMTAP_LEVEL : null };`)(G, db, window);
  w.G = G; return w;
}
const memWrites = (w, kid) => w.G.writes.filter((x) => new RegExp("^notebookSettings/" + kid + "/memPath").test(x[1]));

(async () => {
  console.log("\n1. the marks");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(B) + B.length === HTML.indexOf("// MEMPATH_START") && HTML.indexOf(A) > HTML.indexOf("// GRADEUNITS_END"), "one MEMTAP block, right above the Memory Path's own, after the 🌱 button's");
  ok(OLDHTML === HTML.replace(blk, "") && !/MEMTAP|memtap/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture cuts exactly the block and leaves no trace");
  ok(/2026-12-25/.test(blk) && /Build all five pieces/.test(blk) && /start it at a low level/.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated with her words; no 🔀");
  ok(!/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i.test(code) && (code.match(/memwWrite\(/g) || []).length === 3 && !/overflow(-y)?:\s*(auto|scroll)/.test(code), "the block has no write of its own: it goes through the Memory Path's one writer (on, skOn, each kind's level); no scrolling box");
  ok(/momHere\(\)/.test(code.slice(code.indexOf("function memtapWill"), code.indexOf("function memtapApply"))) && /momHere\(\)/.test(code.slice(code.indexOf("function memtapApply"), code.indexOf("const MEMTAP_WHAT"))), "Mom only: the check and the switch both ask momHere()");
  { const cf = require("./test_fixtures/control_chain.js").files(); ok(cf.indexOf("mem_tap_out.js") >= 0 && cf.indexOf("mem_tap_out.js") < cf.indexOf("mem_path_out.js"), "control_chain.js finds the fixture, before the Memory Path's own"); }

  for (const [kid, g] of [["big", "5"], ["six", "6"]]) {
    console.log("\n2–3. grade " + g);
    const w = boot(HTML), o = boot(OLDHTML), plan = w.gruPlan(kid).map((p) => p.id);
    ok(w.gruGrade(kid) === g && plan.length > 0 && w.LEVEL[g] === 4 && w.will(kid) === 4, "the button is offered and the tap would switch the Memory Path on at level 4");
    const before = w.gruRowHtml(kid), b0 = o.gruRowHtml(kid);
    ok(before.replace(/<div id="memtap-line"[^>]*>.*?<\/div>/, "") === b0 && once(before, 'id="memtap-line"') && /<\/div><\/div>$/.test(before), "the row is the button's own row with one more line inside its box");
    ok(/The tap also turns on the 🎤 Memory Path for (Big|Six): two or three minutes of memory skills a day, starting at level 4 of 6 \(say back 5 numbers, say 3 backward, follow 4 steps, tell 8 pictures\)\. You pick any poems to learn by heart later\./.test(before), "the line says what the tap will do, in plain words", before.slice(-420));
    ok(w.G.writes.length === 0 && w.G.ls === 0 && J(w.nbs()) === "{}", "drawing the row writes nothing");
    ok(w.setup(kid).indexOf('id="memtap-line"') > 0, "the Customize card's row carries it");
    // the tap
    ok(w.gruGo(kid) === true && o.gruGo(kid) === true, "Mom taps"); await tick(); await tick();
    const mw = memWrites(w, kid), unitW = (x) => J(x.G.writes.filter((y) => !/memPath/.test(y[1])).map((y) => [y[0], y[1]])) + J(x.G.tx);
    ok(J(mw) === J([["set", "notebookSettings/" + kid + "/memPath/on", true], ["set", "notebookSettings/" + kid + "/memPath/skOn", true], ["set", "notebookSettings/" + kid + "/memPath/sk/say", 4], ["set", "notebookSettings/" + kid + "/memPath/sk/back", 4], ["set", "notebookSettings/" + kid + "/memPath/sk/do", 4], ["set", "notebookSettings/" + kid + "/memPath/sk/look", 4]]), "six targeted writes under the child's own Memory Path: on, skills on, each kind at level 4", mw);
    ok(unitW(w) === unitW(o) && J(Object.keys(w.units()).sort()) === J(Object.keys(o.units()).sort()) && J(Object.keys(w.units()).filter((id) => (w.units()[id].enrolled || {})[kid]).sort()) === J(plan.slice().sort()), "the units start exactly as they did before this block: the same writes, the same units");
    ok(J(w.nbs()[kid].memPath) === J({ on: true, skOn: true, sk: { say: 4, back: 4, do: 4, look: 4 } }) && !("list" in w.nbs()[kid].memPath), "saved for the child: on, skills on, the four levels; no by heart piece is picked", w.nbs()[kid]);
    const after = w.gruRowHtml(kid);
    ok(/🎤 The Memory Path is on for (Big|Six): a Memory skills page each week, every kind at level 4 of 6/.test(after) && /open 📏 Level on this card/.test(after) && !/The tap also turns on/.test(after), "after the tap the line says what it did and where to change it", after.slice(-420));
    ok(w.will(kid) === 0 && (w.gruGo(kid), true) && memWrites(w, kid).length === 6, "a second tap writes nothing more to the Memory Path");
    ok(!o.nbs()[kid] && memWrites(o, kid).length === 0, "before this block the tap left the Memory Path off");
  }

  console.log("\n4. left alone");
  { const saved = { had: { memPath: { on: true } }, lv: { memPath: { sk: { say: 2 } } }, piece: { memPath: { list: { pledge: { o: 1, t: "The Pledge of Allegiance" } } } }, sk: { memPath: { skOn: true } } };
    const w = boot(HTML, { nbs: JSON.parse(J(saved)) });
    for (const kid of ["had", "lv", "piece", "sk"]) { const row = w.gruRowHtml(kid); w.gruGo(kid); await tick(); await tick();
      ok(w.will(kid) === 0 && row.indexOf("memtap-line") < 0 && memWrites(w, kid).length === 0 && J(w.nbs()[kid]) === J(saved[kid]) && w.gruRowHtml(kid).indexOf("memtap-line") < 0, "a child whose Memory Path has something saved (" + Object.keys(saved[kid].memPath)[0] + "): no line, no write, the units still start"); }
    ok(Object.keys(w.units()).some((id) => (w.units()[id].enrolled || {}).had), "…their units did start"); }
  { const w = boot(HTML), o = boot(OLDHTML);
    for (const kid of ["robin", "pat", "quinn", "seven", "maybe"]) { const row = w.gruRowHtml(kid); w.gruGo(kid); o.gruGo(kid); await tick(); await tick();
      ok(w.will(kid) === 0 && row === o.gruRowHtml.call(null, kid) || (row.indexOf("memtap") < 0 && memWrites(w, kid).length === 0 && !((w.nbs()[kid] || {}).memPath)), "grade " + (w.G.grade[kid].from === "before" ? "guessed" : w.G.grade[kid].key) + ": the button and its tap are as before"); }
    ok(memWrites(w, "robin").concat(memWrites(w, "pat"), memWrites(w, "quinn"), memWrites(w, "seven"), memWrites(w, "maybe")).length === 0 && J(w.G.writes.map((y) => [y[0], y[1]])) === J(o.G.writes.map((y) => [y[0], y[1]])), "…no Memory Path write for any of them; every write is one the button made before"); }
  { const w = boot(HTML); w.G.mom = false; const row = w.gruRowHtml("big"); w.gruGo("big"); await tick();
    ok(row === "" && w.will("big") === 0 && w.G.writes.length === 0 && J(w.nbs()) === "{}", "a device that is not Mom's: no row, no tap, nothing written"); }
  { const w = boot(HTML); w.G.dry = true; w.gruGo("big"); await tick(); await tick();
    ok(w.G.writes.length === 0 && w.G.tx.length === 0, "dry run: nothing reaches the database"); }
  { // every unit already started: the button has nothing to start, so it is not drawn and the Memory Path is not touched
    const w = boot(HTML); w.gruGo("big"); await tick(); await tick(); let n = 0; while (w.gruPlan("big").length && n++ < 4) { w.gruGo("big"); await tick(); await tick(); }
    const w2 = boot(HTML, { units: JSON.parse(J(w.units()).replace(/"big"/g, '"six"')), mastery: { six: [{ subject: "x", prompt: "y" }] } });
    w2.G.grade.six = { key: "6", from: "family" };
    if (!w2.gruPlan("six").length) { const r = w2.gruGo("six"); await tick();
      ok(r === false && memWrites(w2, "six").length === 0 && w2.gruRowHtml("six").indexOf("memtap") < 0, "a tap that has nothing to start does not switch the Memory Path on"); }
    else ok(true, "(a child with every unit started could not be set up here: " + w2.gruPlan("six").length + " left)"); }
  { const w = boot(HTML, { door: true }), row = w.gruRowHtml("big");
    ok(row.indexOf('<div id="placecheck-row">DOOR</div>') === 0 && /id="memtap-line"[^>]*>[^<]*<\/div><\/div>$/.test(row), "another row drawn above the button (the placement check's door) stays whole: the line still lands inside the button's box"); }

  console.log("\n5. the notebook is handed the levels");
  { const src = HTML, fnSrc = (n) => { const i = src.indexOf("function " + n + "("); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
    const i = src.indexOf("window.haMemPathOf=function(kid){"), of = src.slice(i, src.indexOf("\n", src.indexOf("sk:S.skOn===true", i)) + 1);
    const api = new Function("notebookSettings", `const window={}; const masteryData={}; function memwApi(){ return null; } function memwClean(t){ return String(t||""); } function memwName(t){ return String(t||""); } const MEMW_DECK="By Heart";
      ${["memwSaved", "memwOn", "memwLv", "memwList", "memwStatus", "memwPlan"].map(fnSrc).join("\n")}
      ${of}
      return window.haMemPathOf;`)({ big: { memPath: { on: true, skOn: true, sk: { say: 4, back: 4, do: 4, look: 4 } } } });
    const st = api("big");
    ok(st && st.on === true && st.cur === null && J(st.sk) === J({ say: 4, back: 4, do: 4, look: 4 }) && api("six") === null, "what the tap saves reads back as: path on, no piece yet, every skill at level 4", st); }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

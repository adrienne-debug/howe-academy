// 🧭 PLACECHECK — on-screen placement checks (reading, written math, spelling) that Mom gives a new child, and how a result
// sets where the child's units start (her words 2026-12-25: "get all of these ready", to "Placement tests are missing for
// reading, written math and spelling, so a new mom still has to guess levels"). Runs the app's own units, the start buttons,
// the weekly feed, the reading path and the block. Run: node test_place_check.js
//   1. the block: one, dated, Mom only, one targeted write, the fixture takes it out
//   2. the table: every rung names a real unit and a stage with cards; a unit sits on one line; the answer key adds up
//   3. the ladder walk (pure): it finds the child's place from any starting rung, in few rungs
//   4. which lines a grade is asked, and where each starts
//   5. what a result says about each unit (start here · knows it · the reading path brings it later)
//   6. the start buttons and the weekly feed use it; with no check nothing changes; a child in a unit is never moved
//   7. the sheet: taps, Next, Back, the one write at the end, dry run, not Mom
//   8. the door row, the survey's list, the printed pages
//   9. every unit that needs a check has one (her words 2026-12-25: "make sure placement test for all units that need it are
//      done as well"): the guard, the grammar ladder across three units, colors to K only, "knows it all" starts the next stage,
//      the writing and cursive paths, the survey's subject grade
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FX = require("./test_fixtures/place_check_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 1200) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const A = "// PLACECHECK_START", B = "// PLACECHECK_END\n", BLK = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
const CODE = BLK.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// READFLOW_END"));   // the units, the start buttons, the weekly feed, the grade starts, the one tap, the reading path
  const mine = src.indexOf(A) >= 0 ? src.slice(src.indexOf(A), src.indexOf(B) + B.length) : "";
  const BANKS = src.slice(src.indexOf("const MAST_LINCOLN_BANK="), src.indexOf("const MAST_FLASH_KIDS"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "haUnitOut", "keepScroll"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2), CADD = (/\nif\(typeof COLP_HEX!=="undefined"\) Object\.assign\(MAST_COLOR_MAP,COLP_HEX\);/.exec(src) || [""])[0];
  const els = {};
  const mkEl = (id) => ({ id: id, style: {}, innerHTML: "", scrollTop: 0, parentNode: null, removeChild(c) { delete els[c.id]; c.parentNode = null; }, appendChild(c) { c.parentNode = this; els[c.id] = c; } });
  const body = mkEl("body");
  const G = { writes: [], tx: [], renders: 0, opened: [], mom: true, dry: false, masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: o.units || {}, els: els,
    ns: o.ns || {}, pk: o.pk || {},
    grade: { pip: { key: "PreK", from: "family" }, kit: { key: "K", from: "family" }, robin: { key: "1", from: "family" }, sam: { key: "2", from: "override" }, pat: { key: "3", from: "family" }, quinn: { key: "4", from: "family" }, big: { key: "6", from: "family" }, own: { key: "3", from: "family" } } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); },
    on() {}, transaction(fn) { const v = fn(null); G.tx.push([p, v === undefined ? "left" : "created"]); return Promise.resolve({ committed: v !== undefined }); } }; } };
  const window = { HoweNotebooks: { notebookTypes: (kid) => (kid === "own" ? [] : [{ key: "" }, { key: "lib34" }]) }, pageXOffset: 0, pageYOffset: 0,
    open() { const w = { html: "", document: { open() {}, write(h) { w.html += h; }, close() {} }, focus() {}, print() {} }; G.opened.push(w); return w; } };
  const document = { body: body, getElementById: (id) => (id === "content" ? { innerHTML: "" } : els[id] || null), createElement: () => mkEl(""), querySelector: (s) => els[String(s).replace(/^#/, "")] || null };
  const w = new Function("G", "db", "window", "document", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings=G.ns; let unitStudies=G.unitStudies; let tab="notebook"; var _haMastReady=true;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
    function renderUnits(){} function renderNotebook(){ G.renders++; } function openUnit(){} const HA_LS={ setItem(){}, getItem(){ return null; } };
    function ldPin(){ return null; } function ugpCardHtml(){ return ""; } function subjName(k,s){ return s; } function gwShowToast(){}
    function masteryFromApp(){ const out={}; Object.keys(masteryData).forEach(k=>{ if(Array.isArray(masteryData[k])) out[k]=masteryData[k]; }); return out; }
    function nbLevelGrade(kid){ return G.grade[kid]||null; }
    G.path=G.path||{};
    window.nbWrPathOn=function(k){ return !!(G.path[k+"/w/on"]); }; window.nbWrPathStep=function(k){ return G.path[k+"/w/step"]||1; }; window.nbWrPathSetOn=function(k,v){ G.path[k+"/w/on"]=v; }; window.nbWrPathSetStep=function(k,n){ G.path[k+"/w/step"]=n; };
    window.nbCursiveOn=function(k){ return !!(G.path[k+"/c/on"]); }; window.nbCursiveStep=function(k){ return G.path[k+"/c/step"]||1; }; window.nbCursiveSetOn=function(k,v){ G.path[k+"/c/on"]=v; }; window.nbCursiveSetStep=function(k,n){ G.path[k+"/c/step"]=n; };
    function nbSetupRowHtml(kid){ return '<div id="nbsetup-row">BASE</div>'; }
    let masteryKid="robin"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    const navigator={}; const MAST_ANIMAL_EMOJI={};
    ${BANKS}
    ${CMAP}
    ${GATE}
    ${block}
    ${CADD}
    nbPkStartInfo=function(kid){ return G.pk[kid]||null; };
    ${mine}
    const has=(n)=>{ try{ return eval("typeof "+n)!=="undefined"; }catch(e){ return false; } };
    return { STARTER_UNITS, gruPlanAll:(k)=>gruPlanAll(k), gruPlan:(k)=>gruPlan(k), gruGo:(k)=>gruGo(k), gruRowHtml:(k)=>gruRowHtml(k), pkuPlan:(k)=>pkuPlan(k), pkuRowHtml:(k)=>pkuRowHtml(k), ufAll:(k)=>ufAll(k),
      units:()=>unitStudies, _ustCards, _ustStageDef, rfOn:(k)=>rfOn(k), rfSteps:(k)=>rfSteps(k), rfUnit:(d)=>rfUnit(d),
      P: has("PLC_CHECKS")?{ PLC_CHECKS, PLC_GRADES, plcCheck, plcRung, plcRungs, plcGi, plcLinesFor, plcStartIdx, plcStep, plcUnitId, plcLineStages, plcSaved, plcAt, plcStages, plcStage, plcPlanFix, plcSays, plcChecksFor,
        plcWrite, plcOpen, plcClose, plcBegin, plcTap, plcAll, plcAns, plcNext, plcBack, plcClear, plcHome, plcPrint, plcPrintHtml, plcRowHtml, plcAskNow, PLC_NOCHECK, PLC_PATHS, plcPathFound, plcPathSet, plcFoundGrade, plcMins, plcNextStage, setGradeFor:(f)=>{ plcGradeFor=f; }, ui:()=>plcUi, setDone:(f)=>{ plcOnDone=f; } }:null };`)(G, db, window, document);
  w.G = G; return w;
}
// a saved result: { check: { line: rungKey } } → the notebookSettings shape
const saved = (kid, res) => { const p = {}; Object.keys(res).forEach((c) => { p[c] = { ts: 1, r: res[c] }; }); return { [kid]: { setup: { placement: p } } }; };
const byId = (plan) => { const m = {}; plan.forEach((p) => { m[p.id] = p.stage; }); return m; };

console.log("── 1. the block ──");
{
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// PAGETURNS_WIRE_END\n" + A) > 0, "one PLACECHECK block, right after the pages-a-day wiring (so it wraps the start buttons after every other block has)");
  ok(/2026-12-25/.test(BLK) && /get all of these ready/.test(BLK) && /HOW A NEW UNIT JOINS/.test(BLK), "dated, in her words, and says how a new unit joins");
  const refs = CODE.match(/db\.ref\([^)]*\)/g) || [];
  ok(refs.length === 1 && /db\.ref\("notebookSettings\/"\+kid\+"\/setup\/placement\/"\+checkKey\)/.test(refs[0]), "ONE place is written: notebookSettings/<kid>/setup/placement/<check>", refs);
  ok(/db&&!_dryRun\(\)\)\{ const ref=db\.ref/.test(CODE) && !/\.update\(|\.transaction\(/.test(CODE), "through db only when db && !_dryRun(); a targeted set or remove, never an update of a wider node");
  ok(!/_ustApply|_ustWrite|unitEnroll|masteryData|bankDirect|kidStage\s*\[|enrolled\s*\[[^\]]*\]\s*=/.test(CODE), "it starts no unit, writes no card and moves no stage itself");
  ok(/function plcWrite\(kid,checkKey,obj\)\{\s*if\(typeof momHere!=="function"\|\|!momHere\(\)/.test(CODE) && /function plcOpen\(kid,checkKey\)\{\s*if\(typeof momHere!=="function"\|\|!momHere\(\)/.test(CODE), "the write and the door are Mom only");
  ok(!/"[a-z]+(_[a-z]+)*_path"/.test(CODE) && !/lincoln|ellis|lucy|julian|taylor|makenzie|caleb/i.test(CODE), "no unit's id and no child's name is written in the block");
  ok(/keepScroll\("#plc-sheet",fill\)/.test(CODE), "a tap inside the sheet keeps its scroll place");
  const H78 = require("./test_fixtures/place78_out.js").out(require("./test_fixtures/hs_catchup_out.js").out(HTML));   // 🧭 PLACE78 (2026-12-28) sits right after this block and adds steps to it: the fixture takes it out first
  ok(OLDHTML === H78.slice(0, H78.indexOf(A)) + H78.slice(H78.indexOf(B) + B.length) && !/PLACECHECK|plc[A-Z]|PLC_/.test(require("./test_fixtures/setup_survey_out.js").out(OLDHTML)) && FX.out(OLDHTML) === OLDHTML && require("./test_fixtures/control_chain.js").files().indexOf("place_check_out.js") >= 0, "the fixture takes the whole block out and is in the control chain");
  ok(HTML.indexOf("\u{1F500}") < 0, "no shuffle emoji in index.html");
}

const W = boot(HTML), P = W.P;
console.log("\n── 2. the table ──");
{
  ok(P.PLC_CHECKS.map((c) => c.key).join() === "reading,math,spelling,grammar,life,writing", "six checks: reading, math, spelling, grammar, shapes-measuring-time-money, writing");
  const bad = [], twice = [], order = [], keys = [], sizes = [], lineOf = {};
  P.PLC_CHECKS.forEach((c) => c.lines.forEach((l) => {
    const seen = {}, last = {};
    P.plcRungs(l).forEach((r) => {
      if (seen[r.key]) keys.push([l.key, r.key]); seen[r.key] = 1;
      if (r.items.length < 4 || r.items.length > 5 || r.need !== r.items.length - 1) sizes.push([l.key, r.key]);
      r.to.forEach((t) => {
        if (t[0][0] === "~") { const mx = { "~writing": 16, "~cursive": 13 }[t[0]]; if (!mx || t[1] < 1 || t[1] > mx) bad.push([l.key, r.key, t]); if (last[t[0]] != null && t[1] <= last[t[0]]) order.push([l.key, r.key, t]); last[t[0]] = t[1]; return; }
        const id = P.plcUnitId(t[0]), u = id && W.STARTER_UNITS[id]();
        if (!u || !u.stages || !(W._ustCards(u, t[1]).length > 0)) bad.push([l.key, r.key, t]);
        if (lineOf[t[0]] && lineOf[t[0]] !== c.key + "/" + l.key) twice.push(t[0]); lineOf[t[0]] = c.key + "/" + l.key;
        if (last[t[0]] != null && t[1] <= last[t[0]]) order.push([l.key, r.key, t]); last[t[0]] = t[1];
      });
    });
  }));
  ok(!bad.length, "every rung names a real ready-made unit and a stage of it that has cards", bad);
  ok(!twice.length, "a unit sits on one line only (so two results can never disagree about it)", twice);
  ok(!order.length, "down a line, a unit's stages only go up", order);
  ok(!keys.length && !sizes.length, "rung keys are their own; each rung asks four or five things and is known at all but one", [keys, sizes]);
  ok(Object.keys(lineOf).length >= 11, "eleven units or more are placed by a check (" + Object.keys(lineOf).sort().join(", ") + ")");
  // the answer key: every plain sum is right
  const wrong = []; let sums = 0;
  const num = (s) => Number(String(s).replace(/,/g, ""));
  P.PLC_CHECKS.forEach((c) => c.lines.forEach((l) => P.plcRungs(l).forEach((r) => r.items.forEach((it) => {
    if (!Array.isArray(it)) return;
    const m = /^([\d,]+) ([+\u2212\u00D7\u00F7]) ([\d,]+)$/.exec(it[0]); if (!m) return; sums++;
    const a = num(m[1]), b = num(m[3]), want = m[2] === "+" ? a + b : m[2] === "\u2212" ? a - b : m[2] === "\u00D7" ? a * b : null;
    if (want != null) { if (num(it[1]) !== want) wrong.push(it); }
    else { const q = Math.floor(a / b), rem = a % b; if (rem ? !(new RegExp("^" + q + " with " + rem + " left over$").test(it[1])) : num(it[1]) !== q) wrong.push(it); }
  }))));
  ok(sums >= 30 && !wrong.length, "the " + sums + " plain sums on the answer key are right", wrong);
  // the words a child reads or spells are the unit's own, where the unit has them as cards
  const miss = [];
  const cardsOf = (name, stage, deck) => { const u = W.STARTER_UNITS[P.plcUnitId(name)](); return W._ustCards(u, stage).filter((x) => x._dk === deck).map((x) => x.name); };
  P.plcCheck("reading").lines.find((l) => l.key === "sight").rungs.forEach((a) => { const r = P.plcRung(a), have = cardsOf("sight words", r.to[0][1], "Sight Words"); r.items.forEach((x) => { if (have.indexOf(x) < 0) miss.push(x); }); });
  P.plcCheck("spelling").lines[0].rungs.forEach((a) => { const r = P.plcRung(a); if (!r.to.length) return; const have = cardsOf("spelling", r.to[0][1], "Spelling"); r.items.forEach((x) => { if (have.indexOf(x) < 0) miss.push(x); }); });
  ok(!miss.length, "every sight word and every Spelling Path word asked is a card of the stage it stands for", miss);
  const pre = P.plcRungs(P.plcCheck("spelling").lines[0]).filter((r) => r.pre);
  ok(pre.length === 6 && pre.every((r) => !r.to.length), "the six early spelling rungs sit below the Spelling Path and start nothing by themselves");
  const text = J(P.PLC_CHECKS);
  ok(!/\bhe\b|\bshe\b|\bhis\b|\bher\b(?! )/.test(P.PLC_CHECKS.map((c) => c.lines.map((l) => l.how + l.rungs.map((r) => r[3]).join(" ")).join(" ")).join(" ")) && text.indexOf("{kid}") > 0, "the directions name the child, never he or she");
}

console.log("\n── 3. the ladder walk ──");
{
  let bad = [], most = 0;
  for (let n = 1; n <= 17; n++) for (let start = 0; start < n; start++) for (let level = 0; level <= n; level++) {
    const marks = {}; let asked = 0, st = P.plcStep(n, start, marks);
    while (st.ask != null && asked < 40) { marks[st.ask] = st.ask < level; asked++; st = P.plcStep(n, start, marks); }
    if (st.at !== level) bad.push([n, start, level, st]);
    const far = Math.abs(level - start) + 2; if (asked > far) bad.push(["long", n, start, level, asked]); most = Math.max(most, asked);
  }
  ok(!bad.length, "from any starting rung the walk ends at the first rung the child does not know (every ladder size, start and level)", bad.slice(0, 5));
  ok(J(P.plcStep(5, 2, {})) === J({ ask: 2 }) && J(P.plcStep(5, 2, { 2: true })) === J({ ask: 3 }) && J(P.plcStep(5, 2, { 2: true, 3: false })) === J({ at: 3 }), "known at the start → the next rung up; not known there → that is the place");
  ok(J(P.plcStep(5, 2, { 2: false })) === J({ ask: 1 }) && J(P.plcStep(5, 2, { 2: false, 1: true })) === J({ at: 2 }) && J(P.plcStep(5, 2, { 2: false, 1: false, 0: false })) === J({ at: 0 }), "not known at the start → the rung below, down to the bottom");
  ok(J(P.plcStep(3, 2, { 2: true })) === J({ at: 3 }), "known at the top rung → past the whole line");
  // a child right at grade level is asked two rungs
  const marks = {}; let st = P.plcStep(8, 3, marks), asked = 0; while (st.ask != null) { marks[st.ask] = st.ask < 4; asked++; st = P.plcStep(8, 3, marks); }
  ok(asked === 2 && st.at === 4, "a child one rung past the grade's start is asked two rungs, not the ladder");
}

console.log("\n── 4. which lines, and where they start ──");
{
  const lines = (kid, c) => P.plcLinesFor(P.plcCheck(c), P.plcGi(kid)).map((l) => l.key).join();
  const start = (kid, c, l) => { const L = P.plcCheck(c).lines.find((x) => x.key === l); return L.rungs[P.plcStartIdx(L, P.plcGi(kid))][0]; };
  ok(lines("pip", "reading") === "sounds" && lines("pip", "math") === "facts" && lines("pip", "spelling") === "", "Pre-K: letters and numbers only; no sight words, no spelling");
  ok(P.plcChecksFor("pip").map((c) => c.key).join() === "reading,math,life", "…so a Pre-K child is offered three checks (no spelling, grammar or writing)");
  ok(start("pip", "reading", "sounds") === "bigL" && start("kit", "reading", "sounds") === "sound" && start("kit", "math", "facts") === "n20", "Pre-K starts at big letters; Kindergarten at letter sounds and numbers 11 to 20");
  ok(lines("robin", "reading") === "sounds,sight" && lines("robin", "math") === "facts,bigger" && lines("robin", "spelling") === "dictate", "1st grade: sounding out + sight words; facts + bigger adding; spelling");
  ok(start("robin", "reading", "sounds") === "shortAI" && start("sam", "reading", "sounds") === "silentE" && start("robin", "reading", "sight") === "sw3" && start("sam", "reading", "sight") === "sw4", "1st starts at short a and i words, 2nd at silent e; sight words at the grade's own list");
  ok(lines("pat", "math") === "facts,bigger,times,parts" && start("pat", "math", "facts") === "timesFacts" && start("pat", "math", "bigger") === "to1000" && start("pat", "math", "times") === "groups" && start("quinn", "math", "times") === "timesTens", "3rd and 4th grade: all four math lines, each from the grade's own spot");
  ok(start("pat", "spelling", "dictate") === "spEnd" && start("quinn", "spelling", "dictate") === "spY" && start("big", "spelling", "dictate") === "spDouble2", "spelling starts on the Spelling Path's rungs from 3rd grade");
  ok(P.plcGi("nobody") === -1 && lines("nobody", "math") === "facts,bigger,times,parts,ratio,algebra,lines" && start("nobody", "reading", "sounds") === "bigL", "a child with no grade set is asked every line from its first rung");
  // the grade's starting rung leads to the stage the start button uses for that grade
  const m = byId(W.gruPlanAll("robin")), wf = P.plcUnitId("word families"), mf = P.plcUnitId("math fluency");
  ok(m[wf] === 1 && P.plcRung(P.plcCheck("reading").lines[0].rungs.find((r) => r[0] === "shortAI")).to[0][1] === m[wf], "1st grade's first reading rung is the stage the 🌱 button starts Word Families at");
  ok(typeof m[mf] === "number", "the math facts unit is on the 1st grade button");
}

console.log("\n── 5. what a result says about each unit ──");
{
  const L = P.plcCheck("reading").lines[0], at = (k) => L.rungs.findIndex((r) => r[0] === k);
  ok(J(P.plcLineStages(L, at("shortOEU"))) === J({ letters: { stage: 4 }, "word families": { stage: 2 }, blends: { stage: 1 }, syllables: { stage: 1 } }), "stuck at short o, e, u words → Word Families stage 2, letter teams, and the later units from their start", P.plcLineStages(L, at("shortOEU")));
  ok(J(P.plcLineStages(L, at("syl1"))) === J({ letters: { past: true }, "word families": { past: true }, blends: { past: true }, syllables: { stage: 1 } }), "reads everything up to two-part words → only Syllables starts");
  ok(Object.values(P.plcLineStages(L, L.rungs.length)).every((x) => x.past), "knows the whole line → every unit on it is known");
  const S = P.plcCheck("spelling").lines[0];
  ok(J(P.plcLineStages(S, 1)) === "{}" && J(P.plcLineStages(S, 8)) === J({ spelling: { stage: 3 } }), "spelling: an early rung starts nothing; a Spelling Path rung starts that stage");
  const sg = P.plcCheck("reading").lines[1];
  ok(J(P.plcLineStages(sg, 2)) === J({ "sight words": { stage: 3 }, "first words": { past: true } }), "sight words through the primer list → the First 100 Words unit is not needed");

  // the reading path (on by default) brings the later units by itself
  const id = (n) => P.plcUnitId(n);
  const w1 = boot(HTML, { ns: saved("robin", { reading: { sounds: "sound", sight: "sw1" } }) }), s1 = w1.P.plcStages("robin");
  ok(w1.rfOn("robin") === true, "the reading path is on for a new child");
  ok(s1[id("letters")].stage === 3 && !s1[id("letters")].wait && s1[id("word families")].wait && s1[id("sight words")].wait && s1[id("blends")].wait && s1[id("syllables")].wait, "does not know letter sounds yet → Letters starts at letter sounds; Word Families, Sight Words, Blends and Syllables wait for the reading path", s1);
  const w2 = boot(HTML, { ns: saved("robin", { reading: { sounds: "shortAI", sight: "sw2" } }) }), s2 = w2.P.plcStages("robin");
  ok(s2[id("word families")].stage === 1 && !s2[id("word families")].wait && s2[id("sight words")].stage === 2 && !s2[id("sight words")].wait && s2[id("blends")].wait && s2[id("syllables")].wait, "knows the sounds, not yet reading cat → Word Families starts now, sight words at the list found, Blends and Syllables wait", s2);
  const w3 = boot(HTML, { ns: saved("robin", { reading: { sounds: "ngnk" } }) }), s3 = w3.P.plcStages("robin");
  ok(s3[id("word families")].stage === 4 && s3[id("blends")].stage === 1 && !s3[id("blends")].wait && s3[id("syllables")].wait, "placed past the short families → Blends is not left waiting on a stage the child will never pass off; it starts now", s3);
  // the reading path switched off for the child → nothing waits
  const ns4 = saved("robin", { reading: { sounds: "sound" } }); ns4.robin.readFlow = { on: false };
  const s4 = boot(HTML, { ns: ns4 }).P.plcStages("robin");
  ok(!Object.keys(s4).some((k) => s4[k].wait) && s4[id("word families")].stage === 1, "with the reading path off for the child nothing waits: each unit starts at its stage");
  ok(w1.P.plcStage("robin", id("letters")).stage === 3 && w1.P.plcStage("robin", id("muldiv")) === null && w1.P.plcStage("sam", id("letters")) === null, "plcStage: one unit's answer; null for a unit no check spoke for and for another child");
  // a result with a rung key that no longer exists is passed over
  ok(J(boot(HTML, { ns: saved("robin", { reading: { sounds: "gone" } }) }).P.plcStages("robin")) === "{}", "a saved rung that is no longer on the table is passed over");
  const says = w2.P.plcSays("robin", "reading").map((x) => x.kind + ":" + x.text);
  ok(says.some((t) => /^start:Word Families: start at Short a/.test(t)) && says.some((t) => /^wait:Blends: starts by itself later/.test(t)) && says.some((t) => /^start:Letters: start at Letter teams/.test(t)), "the result in plain words, one line per unit", says);
}

console.log("\n── 6. the start buttons and the weekly feed ──");
(async () => {
  const id = (n) => P.plcUnitId(n);
  const O = boot(OLDHTML);
  for (const kid of ["robin", "sam", "pat", "quinn", "big", "own"]) ok(J(W.gruPlanAll(kid)) === J(O.gruPlanAll(kid)) && J(W.ufAll(kid)) === J(O.ufAll(kid)), kid + ": with no check given, the button's list and the weekly feed are exactly as before");
  ok(J(boot(HTML, { pk: { pip: { units: [{ key: "letters", name: "Letters", on: false }, { key: "numbers", name: "Numbers", on: false }] } } }).pkuPlan("pip")) === J(boot(OLDHTML, { pk: { pip: { units: [{ key: "letters", name: "Letters", on: false }, { key: "numbers", name: "Numbers", on: false }] } } }).pkuPlan("pip")), "…and the Pre-K / K button's list too");

  // 1st grader: reads short words through ck, knows the facts to 10 only
  const w = boot(HTML, { ns: saved("robin", { reading: { sounds: "teams1", sight: "sw2" }, math: { facts: "partners", bigger: "tens2" } }) });
  const base = byId(O.gruPlanAll("robin")), got = byId(w.gruPlanAll("robin"));
  ok(got[id("word families")] === 4 && base[id("word families")] === 1 && got[id("letters")] === 4 && got[id("sight words")] === 2 && base[id("sight words")] === 3, "1st grader after the reading check: Word Families at stage 4 (was 1), Sight Words at the primer list (was the 1st grade list)", [base, got]);
  ok(got[id("blends")] === 1 && got[id("math fluency")] === 5 && got[id("addsub")] === 1, "Blends starts now (the child is past its waiting point); math stays where the check and the grade agree");
  const untouched = Object.keys(base).filter((k) => [id("letters"), id("word families"), id("blends"), id("syllables"), id("sight words"), id("first words"), id("math fluency"), id("addsub")].indexOf(k) < 0);
  ok(untouched.length >= 5 && untouched.every((k) => got[k] === base[k]), "every unit no check spoke for keeps the grade's stage (" + untouched.length + " units)");
  const row = w.gruPlanAll("robin").find((p) => p.id === id("word families"));
  ok(row.placed === true && /double letters/i.test(row.what) && row.later === false, "a changed row says the stage's own words and is marked as placed", row);

  // a strong 2nd grader: knows the whole reading line and the facts → those units are not started; spells well → Spelling Path joins
  const w2 = boot(HTML, { ns: saved("sam", { reading: { sounds: "top", sight: "top" }, math: { facts: "top", bigger: "to1000" }, spelling: { dictate: "spDrop" } }) });
  const b2 = byId(O.gruPlanAll("sam")), g2 = byId(w2.gruPlanAll("sam"));
  ok(b2[id("letters")] && b2[id("word families")] && b2[id("sight words")] && b2[id("math fluency")] && [id("letters"), id("word families"), id("syllables"), id("sight words"), id("math fluency")].every((k) => !(k in g2)), "a strong 2nd grader: the reading units and the facts the check shows are known are not started");
  ok(g2[id("addsub")] === 8 && b2[id("addsub")] === 1 && g2[id("spelling")] === 2 && !(id("spelling") in b2), "…Bigger Adding starts at numbers to 1,000 (was stage 1), and the Spelling Path, not on the 2nd grade button, joins at the stage found", [b2[id("addsub")], g2]);

  // a 3rd grader who still needs phonics: the reading units the grade does not offer join the list
  const w3 = boot(HTML, { ns: saved("pat", { reading: { sounds: "silentE", sight: "sw3" }, spelling: { dictate: "spE" } }) });
  const b3 = byId(O.gruPlanAll("pat")), g3 = byId(w3.gruPlanAll("pat"));
  ok(!(id("word families") in b3) && g3[id("word families")] === 5 && g3[id("letters")] === 5 && g3[id("sight words")] === 3 && b3[id("sight words")] === 5, "a 3rd grader stuck at silent e: Word Families (not on the 3rd grade button) joins at silent e, Sight Words drops to the 1st grade list", [b3, g3]);
  ok(g3[id("spelling")] === b3[id("spelling")] && g3[id("spelling")] === 1, "…an early spelling rung leaves the Spelling Path at the grade's own stage");

  // a child already in a unit is never moved; a deck the child has cards in is left alone
  const wfId = id("word families");
  const units = {}; units[wfId] = W.STARTER_UNITS[wfId](); units[wfId].enrolled = { robin: true }; units[wfId].kidStage = { robin: { stage: 2 } };
  const w4 = boot(HTML, { units: units, ns: saved("robin", { reading: { sounds: "silentE" } }) });
  ok(!w4.gruPlanAll("robin").some((p) => p.id === wfId) && w4.units()[wfId].kidStage.robin.stage === 2 && !w4.G.writes.length, "a child already in Word Families is not on the list and is not moved");
  ok(w4.P.plcSays("robin", "reading").some((x) => x.kind === "in" && /already in it, on Short o, e & u families\. The check points to Silent-e families\. Nothing is changed/.test(x.text)), "…the result says where the check points and that nothing is changed");
  const w5 = boot(HTML, { mastery: { robin: [{ id: "x", subject: "Word Families", prompt: "ake family", status: "introduction" }] }, ns: saved("robin", { reading: { sounds: "silentE" } }) });
  ok(!w5.gruPlanAll("robin").some((p) => p.id === wfId), "a deck the child already has cards in is left alone, as the buttons do");
  // no button for the child (a notebook of their own) → nothing joins anything
  ok(J(boot(HTML, { ns: saved("own", { reading: { sounds: "silentE" } }) }).gruPlanAll("own")) === "[]", "a child with no start button gets no list from a check");

  // the tap starts the units at the checked stages (the button's own writes)
  const before = w.gruPlanAll("robin"); w.gruGo("robin"); await new Promise((r) => setTimeout(r, 5));
  const us = w.units();
  ok(us[wfId] && us[wfId].kidStage.robin.stage === 4 && us[id("sight words")].kidStage.robin.stage === 2 && us[id("letters")].kidStage.robin.stage === 4, "🌱 tap: Word Families starts at stage 4, Sight Words at 2, Letters at 4");
  ok(w.gruPlanAll("robin").length === 0 && before.length >= 10, "…and nothing is left to start");

  // the weekly feed: stage replaced, known and waiting units dropped, nothing added
  const f0 = O.ufAll("pat"), wf3 = boot(HTML, { ns: saved("pat", { math: { facts: "top", bigger: "thousands", times: "timesTens", parts: "equalFr" }, reading: { sounds: "silentE" } }) }), f1 = wf3.ufAll("pat");
  const fm0 = byId(f0), fm1 = byId(f1);
  ok(fm0[id("muldiv")] === 1 && fm1[id("muldiv")] === 4 && fm1[id("fractions")] === 5 && fm1[id("addsub")] === 14 && !(id("math fluency") in fm1), "weekly feed, 3rd grade: Multiplying at stage 4, Fractions at 5, Bigger Adding at thousands; the facts unit (known) is dropped", [fm0, fm1]);
  ok(f1.every((p) => f0.some((q) => q.id === p.id)), "the feed never gains a unit from a check (the reading units are not fed)");

  // Pre-K / K button
  const pk = { kit: { units: [{ key: "letters", name: "Letters", on: false }, { key: "numbers", name: "Numbers", on: false }, { key: "shapes", name: "Shapes", on: false }] } };
  const k0 = byId(boot(OLDHTML, { pk: pk }).pkuPlan("kit"));
  const wk = boot(HTML, { pk: pk, ns: saved("kit", { reading: { sounds: "sound" }, math: { facts: "tens" } }) }), k1 = byId(wk.pkuPlan("kit"));
  ok(k0[id("letters")] === 1 && k1[id("letters")] === 3 && k1[id("math fluency")] === 4 && k1[id("shapes_")] === undefined && Object.keys(k1).length === Object.keys(k0).length, "Kindergarten button: Letters at letter sounds, Numbers at tens; the other units as before; Word Families waits for the reading path", [k0, k1]);
  const wk2 = boot(HTML, { pk: pk, ns: saved("kit", { reading: { sounds: "shortOEU" } }) }), k2 = wk2.pkuPlan("kit");
  ok(k2.some((p) => p.id === wfId && p.stage === 2 && p.key === wfId && p.add === true), "a Kindergartner who reads short a and i words: Word Families joins the button at stage 2", byId(k2));

  console.log("\n── 7. the sheet ──");
  {
    const w = boot(HTML), p = w.P, G = w.G, sheet = () => G.els["plc-sheet"];
    ok(p.plcOpen("robin") === true && sheet() && /Find Robin\u2019s starting place/.test(sheet().innerHTML) && /Reading check/.test(sheet().innerHTML) && /Math check/.test(sheet().innerHTML) && /Spelling check/.test(sheet().innerHTML), "the door opens a sheet with the three checks");
    p.plcBegin("reading");
    let a = p.plcAskNow();
    ok(a.rung.key === "shortAI" && /Part 1 of 2: Letters and sounding out/.test(sheet().innerHTML) && />cat</.test(sheet().innerHTML) && /Next \(0 of 5 right\)/.test(sheet().innerHTML), "1st grade reading starts at short a and i words, the words big on the screen");
    sheet().scrollTop = 77; p.plcTap(0); p.plcTap(1);
    ok(sheet().scrollTop === 77 && /Next \(2 of 5 right\)/.test(sheet().innerHTML) && /aria-pressed="true"/.test(sheet().innerHTML), "a tap marks a word and the sheet keeps its scroll place");
    p.plcAll(true); ok(/Next \(5 of 5 right\)/.test(sheet().innerHTML), "✓ All of them");
    p.plcNext(); a = p.plcAskNow(); ok(a.rung.key === "shortOEU" && sheet().scrollTop === 0, "Next → the next rung up, from the top of the sheet");
    p.plcTap(0); p.plcTap(1); p.plcTap(2); p.plcNext();   // 3 of 5: not known
    ok(p.ui().lines[p.ui().li] === "sight" && p.plcAskNow().rung.key === "sw3" && !G.writes.length, "3 of 5 is not known: the line ends there and the sight words begin; nothing saved yet");
    p.plcNext();   // none right → down
    ok(p.plcAskNow().rung.key === "sw2", "none right → the rung below");
    p.plcBack(); ok(p.plcAskNow().rung.key === "sw3", "◂ Back asks the rung before again");
    p.plcNext(); p.plcAll(true); p.plcNext();   // sw3 not known, sw2 known → at sw3
    ok(p.ui().view === "done" && G.writes.length === 1 && G.writes[0][0] === "set" && G.writes[0][1] === "notebookSettings/robin/setup/placement/reading" && J(G.writes[0][2].r) === J({ sounds: "shortOEU", sight: "sw3" }) && G.writes[0][2].ts > 0, "the end: ONE set of notebookSettings/robin/setup/placement/reading with the first rung not known on each line", G.writes);
    ok(/Word Families: start at Short o, e &amp; u families/.test(sheet().innerHTML) && /Sight Words: start at First grade words/.test(sheet().innerHTML), "the result screen says where each unit starts");
    ok(byId(w.gruPlanAll("robin"))[P.plcUnitId("word families")] === 2, "…and the 🌱 button's list has it at once");
    let told = null; p.setDone((k) => { told = k; }); const r0 = G.renders; p.plcClose();
    ok(!sheet() && told === "robin" && G.renders === r0 + 1, "Close takes the sheet away, tells the survey's hook and repaints the Notebook tab");

    // math: answers hidden until asked
    p.plcOpen("pat", "math");
    ok(p.plcAskNow().rung.key === "timesFacts" && /6 \u00D7 7/.test(sheet().innerHTML) && !/Answer:/.test(sheet().innerHTML) && /Show answers/.test(sheet().innerHTML), "math: the answers are hidden until Mom taps Show answers");
    p.plcAns(); ok(/Answer: 42/.test(sheet().innerHTML) && /Hide answers/.test(sheet().innerHTML), "Show answers shows them");
    p.plcHome(); ok(p.ui().view === "home" && G.writes.length === 1, "Stop for now saves nothing");
    // Clear
    p.plcClose(); p.plcOpen("robin"); p.plcClear("reading");
    ok(G.writes.length === 2 && J(G.writes[1]) === J(["remove", "notebookSettings/robin/setup/placement/reading"]) && J(p.plcStages("robin")) === "{}", "Clear removes that one result");
    p.plcClose();

    // dry run: the result is kept on the device only
    G.dry = true; p.plcOpen("robin", "spelling"); p.plcNext();   // spAI not known → bottom
    ok(p.ui().view === "done" && G.writes.length === 2 && p.plcSaved("robin").spelling.r.dictate === "spAI", "?dryrun=1: nothing goes to the database");
    ok(/still learning short a and i words/.test(sheet().innerHTML), "an early spelling result says so in plain words");
    p.plcClose(); G.dry = false;
    // not Mom
    G.mom = false;
    ok(p.plcOpen("robin") === false && !sheet() && p.plcWrite("robin", "math", { ts: 1, r: {} }) === false && p.plcRowHtml("robin") === "" && G.writes.length === 2, "not Mom: no sheet, no write, no row");
    G.mom = true;
    ok(p.plcWrite("robin", "nope", { ts: 1, r: {} }) === false && p.plcWrite("a/b", "math", { ts: 1, r: {} }) === false && G.writes.length === 2, "an unknown check or a name that is not one key is refused");
  }

  console.log("\n── 8. the door, the survey's list, the printed pages ──");
  {
    const w = boot(HTML), p = w.P;
    const row = w.gruRowHtml("robin");
    ok(/^<div id="plc-row"/.test(row) && /Find Robin\u2019s starting place/.test(row) && /onclick="plcOpen\('robin'\)"/.test(row) && row.indexOf("plc-row") < row.indexOf("gradeunits-row"), "the 🧭 row sits above the 🌱 button");
    ok(boot(HTML).gruRowHtml("own") === boot(OLDHTML).gruRowHtml("own"), "a child with no start button has no row");
    const wd = boot(HTML, { ns: saved("robin", { reading: { sounds: "top", sight: "top" } }) });
    ok(/See or redo Robin\u2019s checks/.test(wd.gruRowHtml("robin")) && /Checked: Reading\./.test(wd.gruRowHtml("robin")), "after a check the row says what was checked");
    const list = wd.P.plcChecksFor("robin");
    ok(list.length === 6 && list[0].key === "reading" && list[0].done === true && list[0].says.length >= 4 && list[1].done === false && list[1].says.length === 0 && list[0].mins > 0, "plcChecksFor: the survey's list, with what each finished check found");
    const pkw = boot(HTML, { pk: { pip: { units: [{ key: "letters", name: "Letters", on: false }] } } });
    ok(/plc-row/.test(pkw.pkuRowHtml("pip")) && /Find Pip/.test(pkw.pkuRowHtml("pip")), "the Pre-K / K button gets the row too");
    const html = p.plcPrintHtml("pat", "math"), kidPage = html.split('<div class="pb"></div>')[0], mom = html.split('<div class="pb"></div>')[1];
    ok(/6 \u00D7 7/.test(kidPage) && !/\u2192|\b72\b|37,788/.test(kidPage) && /6 \u00D7 7  \u2192  42/.test(mom) && /Not known yet: start Math Fluency, \u00D7 and \u00F7 facts/.test(mom), "printed math: the child's page has no answers; the grown-up page has them and where each part leads");
    const sp = p.plcPrintHtml("pat", "spelling").split('<div class="pb"></div>');
    ok(!/boxes|running|believe/.test(sp[0]) && /1\. ____/.test(sp[0]) && /boxes/.test(sp[1]), "printed spelling: blank lines for the child, the words on the grown-up page only");
    p.plcOpen("pat"); p.plcPrint("math");
    ok(w.G.opened.length === 1 && /Math check/.test(w.G.opened[0].html), "🖨 opens the page to print");
  }

  console.log("\n── 9. every unit that needs a check has one ──");
  {
    const w = boot(HTML), p = w.P, onLine = {}, lineBy = {};
    p.PLC_CHECKS.forEach((c) => c.lines.forEach((l) => { lineBy[l.key] = l; l.rungs.forEach((r) => r[5].forEach((t) => { const id = p.plcUnitId(t[0]); if (id) onLine[id] = 1; })); }));
    const none = {}; Object.keys(p.PLC_NOCHECK).forEach((n) => { const id = p.plcUnitId(n); none[id || ("?" + n)] = p.PLC_NOCHECK[n]; });
    const staged = Object.keys(w.STARTER_UNITS).filter((id) => { try { const u = w.STARTER_UNITS[id](); return !!(u && Array.isArray(u.stages) && u.stages.length); } catch (e) { return false; } });
    const missing = staged.filter((id) => !onLine[id] && !none[id]);
    ok(staged.length >= 30 && !missing.length, "THE GUARD: every staged ready-made unit (" + staged.length + ") is on a check's line or listed in PLC_NOCHECK with a reason", missing);
    const both = Object.keys(none).filter((id) => onLine[id]), ghost = Object.keys(none).filter((id) => id[0] === "?"), thin = Object.keys(p.PLC_NOCHECK).filter((n) => String(p.PLC_NOCHECK[n]).length < 12);
    ok(!both.length && !ghost.length && !thin.length, "no unit is both checked and excused; every excused name is a real unit; every reason is written out", [both, ghost, thin]);
    ok(["grammar"].every((k) => lineBy[k].chain) && ["colors", "shapes", "measure", "clock", "money", "calendar", "ratio", "algebra", "sample", "cursive"].every((k) => !!lineBy[k]), "the new lines are there: grammar, colors, shapes, measuring, clock, money, calendar, ratios, before algebra, writing sample, cursive");
    // which grades
    const lines = (kid, c) => p.plcLinesFor(p.plcCheck(c), p.plcGi(kid)).map((l) => l.key).join();
    ok(lines("pip", "life") === "colors,shapes" && lines("kit", "life") === "colors,shapes,measure,clock,money,calendar" && lines("robin", "life") === "shapes,measure,clock,money,calendar" && lines("big", "life") === "shapes,measure,money", "colors are asked to Kindergarten only; clock and calendar stop after 4th grade");
    ok(lines("quinn", "math") === "facts,bigger,times,parts" && lines("big", "math") === "facts,bigger,times,parts,ratio,algebra", "ratios and before algebra are asked from 5th grade");
    ok(lines("kit", "grammar") === "" && lines("robin", "grammar") === "grammar" && lines("robin", "writing") === "sample" && lines("pat", "writing") === "sample,cursive", "grammar and the writing sample from 1st grade, cursive from 3rd");
    ok(p.plcMins(p.plcCheck("life"), 1) >= 12 && p.plcMins(p.plcCheck("reading"), 2) === 5, "a check with more parts says it takes longer");
    // grammar: one ladder over three units
    const first = p.plcUnitId("la first"), next = p.plcUnitId("la next"), upper = p.plcUnitId("language arts: upper steps");
    let wg = boot(HTML, { ns: saved("quinn", { grammar: { grammar: "contract" } }) }), st = wg.P.plcStages("quinn");
    ok(st[first].stage === 6 && !st[first].later && st[next].later === true && st[upper].later === true, "grammar, a 4th grader still on contractions: First Steps starts at stage 6; Next Steps and Upper Steps come later", st);
    ok(!wg.gruPlanAll("quinn").some((x) => x.id === next || x.id === upper) && wg.gruPlanAll("quinn").some((x) => x.id === first && x.stage === 6 && x.placed), "…the 🌱 button starts First Steps there and leaves the two later ones out");
    ok(wg.P.plcSays("quinn", "grammar").some((x) => /comes after the unit before it/.test(x.text)), "…and the result says so in plain words");
    wg = boot(HTML, { ns: saved("big", { grammar: { grammar: "fragment" } }) }); st = wg.P.plcStages("big");
    ok(st[first].past && st[next].past && st[upper].stage === 4 && !st[upper].later, "a 6th grader who knows it through clauses: the first two are known, Upper Steps starts at stage 4", st);
    wg = boot(HTML, { ns: saved("big", { grammar: { grammar: "top" } }) }); st = wg.P.plcStages("big");
    ok(st[first].past && st[next].past && st[upper].stage === 12 && !st[upper].later, "every grammar rung known: First Steps and Next Steps are known, and Upper Steps starts at the first stage past the last rung (stage 12, the 7th–8th grade stages of 📘 LAU78, 2026-12-28, which the check does not ask about yet)", st[upper]);
    // knows it all → the next stage, when the unit has one
    const money = p.plcUnitId("money"), clock = p.plcUnitId("clock"), fr = p.plcUnitId("fractions");
    let wm = boot(HTML, { ns: saved("quinn", { life: { money: "top", clock: "top" }, math: { parts: "top" } }) }); st = wm.P.plcStages("quinn");
    ok(st[money].stage === 8 && !st[money].past, "knows the coins through making change: the Money Path starts at stage 8 (money sense), not at coins", st[money]);
    ok(st[clock].past === true, "knows the clock through time that passes, and the unit has nothing after: known");
    ok(st[fr].stage === 22, "knows every fractions and decimals rung: starts at the stage after the last one asked", st[fr]);
    ok(p.plcNextStage(money, 7) === 8 && p.plcNextStage(clock, 8) === null && p.plcNextStage(money, 99) === null, "plcNextStage: the first stage with cards after a number, or none (so a stage added later is picked up by itself)");
    wm = boot(HTML, { ns: saved("robin", { life: { money: "coinWorth", shapes: "solid", measure: "longer" } }) }); st = wm.P.plcStages("robin");
    ok(st[money].stage === 2 && st[p.plcUnitId("shapes")].stage === 3 && st[p.plcUnitId("measure")].stage === 1, "a 1st grader: coins at what each is worth, shapes at solid shapes, measuring at longer and shorter", st);
    const wc = boot(HTML, { ns: saved("pip", { life: { colors: "mixing", shapes: "shape1" } }), pk: { pip: { units: [] } } });
    ok(wc.P.plcStages("pip")[p.plcUnitId("colors")].stage === 3 && wc.P.plcStages("pip")[p.plcUnitId("shapes")].stage === 1, "Pre-K: colors at mixing, shapes at basic shapes");
    const wr = boot(HTML, { ns: saved("big", { math: { ratio: "percent", algebra: "expo" }, spelling: { dictate: "spIon" } }) }); st = wr.P.plcStages("big");
    ok(st[p.plcUnitId("ratio")].stage === 4 && st[p.plcUnitId("before algebra")].stage === 4 && st[p.plcUnitId("spelling")].stage === 11, "6th grade: ratios at what percent means, before algebra at exponents, spelling at the ion ending", st);
    // the writing and cursive paths
    const ww = boot(HTML, { ns: saved("pat", { writing: { sample: "wr3", cursive: "cu4" } }) }), q = ww.P, G = ww.G;
    ok(q.plcPathFound("pat", "writing") === 3 && q.plcPathFound("pat", "cursive") === 4 && q.plcPathFound("robin", "writing") === null, "writing sample → Writing path step 3; cursive letters → Cursive path step 4; no result → nothing");
    ok(Object.keys(q.plcStages("pat")).length === 0 && ww.gruPlanAll("pat").length === boot(HTML).gruPlanAll("pat").length, "a writing result names no unit and changes no start list");
    const says = q.plcSays("pat", "writing");
    ok(says.length === 2 && says[0].path === "writing" && says[0].step === 3 && /Writing path: start at step 3 \(A paragraph\)\./.test(says[0].text) && says[1].path === "cursive", "the result says the step of each path", says);
    q.plcOpen("pat"); const before = G.writes.length;
    ok(/plcPathSet\('writing'\)/.test(G.els["plc-sheet"].innerHTML) && /Turn it on at step 3/.test(G.els["plc-sheet"].innerHTML), "…with one button to turn the path on at that step");
    G.mom = false; ok(q.plcPathSet("writing") === false && !G.path["pat/w/on"], "not Mom: the button does nothing"); G.mom = true;
    ok(q.plcPathSet("writing") === true && G.path["pat/w/on"] === true && G.path["pat/w/step"] === 3 && G.writes.length === before, "Mom's tap: the Writing path's OWN two setters are called (on, step 3); this block writes nothing itself");
    ok(q.plcSays("pat", "writing")[0].kind === "in" && !q.plcSays("pat", "writing")[0].path && !/plcPathSet\('writing'\)/.test(G.els["plc-sheet"].innerHTML), "after that the result says it is on, and the button is gone");
    const wt = boot(HTML, { ns: saved("big", { writing: { sample: "top", cursive: "top" } }) });
    ok(wt.P.plcPathFound("big", "writing") === 0 && wt.P.plcPathFound("big", "cursive") === 13 && /already does what this path teaches/.test(wt.P.plcSays("big", "writing")[0].text), "every writing rung true: the path is not needed; every cursive rung: the last step (a line a day)");
    // the survey's subject grade
    const ws = boot(HTML, { ns: saved("big", { math: { facts: "top", bigger: "top", times: "groups", parts: "mixed", ratio: "ratio", algebra: "pattern" }, grammar: { grammar: "top" } }) }), s = ws.P;
    ok(s.plcFoundGrade("big", "math") === "3" && s.plcFoundGrade("big", "language") === null && s.plcFoundGrade("big", "reading") === null, "plcFoundGrade: the lowest grade among the first things not known on a subject's lines (math → 3rd); nothing when all was known or not checked");
    s.setGradeFor((kid, row) => (row === "math" ? "3" : null));
    ok(s.plcGi("big", "math") === 4 && s.plcGi("big", "language") === 7 && s.plcGi("big") === 7, "plcGradeFor (the survey's \"Planned for 3rd grade\"): that subject is checked from 3rd grade; the others from the child's own grade");
    ok(s.plcChecksFor("big").find((c) => c.key === "math") && (s.plcOpen("big", "math"), s.plcAskNow().rung.key) === "timesFacts", "…so the math check opens at the 3rd grade rung");
    s.setGradeFor(null);
    ok(s.plcGi("big", "math") === 7, "with no planned grade the check goes by the child's own grade");
    // the printed pages
    const life = p.plcPrintHtml("robin", "life").split('<div class="pb"></div>');
    ok(/done out loud or with real things/.test(life[0]) && !/penny|4:15/.test(life[0]) && /penny/.test(life[1]) && /Not known yet: start Money, /.test(life[1]), "printed: a part done with real things has no child's page; the grown-up page has it all");
    const wp = p.plcPrintHtml("pat", "writing").split('<div class="pb"></div>');
    ok(/Not known yet: start Writing path, step 3/.test(wp[1]) && /Cursive path, step 1/.test(wp[1]), "printed writing check: each part says which step of the path it leads to");
  }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

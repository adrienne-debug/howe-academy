// STAGEFRONT — the Pre-K/K stages that sit in front of a unit (numbered below 1: Story Words, Science Starters, First
// Vocabulary), made friendly. Andrew 2026-12-23 (the Pre-K/K levels: "and coordinating notebook pages go"); the three things
// here were named to him that day as what those stages left behind. Made-up kids only. Run: node test_stage_front.js
//   1. index.html: one STAGEFRONT block right after STARTER_UNITS_END, dated; it is the only change
//   2. the words: a stage below 1 is an "Early stage"; any text without one is returned as it is
//   3. Units: the kid's row, the ➡ button, the Start form's list and the Add card read kindly, for all three units; a unit
//      with no early stage draws byte for byte as before
//   4. the Start form opens on the lowest early stage for a Pre-K or K child, and on Stage 1 for any other child
//   5. by itself: between early stages it still moves on; from the LAST early stage it waits for Mom's ➡ (Mom's Day says
//      waiting); from Stage 1 on it moves as before; Mom's own ➡ still goes to Stage 1
//   6. the fixture: test_fixtures/stage_front_out.js takes it out (control_chain.js finds it; stage_auto_out runs it first)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FIX = require("./test_fixtures/stage_front_out.js");
const OLDHTML = FIX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// STAGEFRONT_START", B = "// STAGEFRONT_END\n";
function boot(src) {
  const a = src.indexOf("// STARTER_UNITS_START"), e = src.indexOf("// STARTER_UNITS_END\n") + "// STARTER_UNITS_END\n".length;
  let block = src.slice(a, e); if (src.indexOf(A) >= 0) block += src.slice(src.indexOf(A), src.indexOf(B) + B.length);
  { const x = src.indexOf("// LOOSEDECKS_START"), y = src.indexOf("// PKVOCAB_END"); if (x > e && y > x) block = block.replace("// STARTER_UNITS_END\n", "// STARTER_UNITS_END\n" + src.slice(x, y) + "\n"); }   // First Vocabulary's record and its Pre-K/K stages live just after the registry
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, grade: {}, toasts: [] };
  const at = p => { const ks = p.split("/"); let t = { unitStudies: G.unitStudies }; for (const k of ks.slice(0, -1)) { t = t && t[k]; } return [t, ks[ks.length - 1]]; };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); },
    transaction(fn) { const [t, k] = at(p), v = fn(t ? t[k] : null); if (v === undefined) return Promise.resolve({ committed: false }); G.writes.push(["tx", p, v]); return Promise.resolve({ committed: true }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    const _haMastReady=true, _haUnitsReady=true;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function renderAll(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function confirm(){ return true; } function gwShowToast(m){ G.toasts.push(m); }
    function utsEsc(v){ return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;"); } function utsJ(v){ return String(v); }
    function nbLevelGrade(kid){ const k=G.grade[kid]; return k?{key:k,from:"family"}:null; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, _ustStagesWithCards, _unitStageRowsHtml, _starterUnitsHtml,
      saCan, saOn, saLook, saRowHtml, saAfterDrill, suPlan, suHtml, form: () => unitStageForm, setSu: v => { suView = v; },
      sf: (typeof sfWords === "function") ? { sfWords, sfHolds, sfEarly, sfStartStage } : null };`)(G, db);
  w.G = G; return w;
}
const mk = (w, id) => { const u = w.STARTER_UNITS[id](); w.G.unitStudies[id] = u; return u; };
const tick = () => new Promise(r => setTimeout(r, 0));

(async () => {
console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// STARTER_UNITS_END\n" + A) > 0, "one STAGEFRONT block, right after STARTER_UNITS_END");
ok(/2026-12-23/.test(blk) && /NOTES_app_blocks\.md § STAGEFRONT/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## STAGEFRONT/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(OLDHTML.length + blk.length === HTML.length && HTML.replace(blk, "") === OLDHTML, "the block is the only change in index.html (every other line is as it was)");
const w = boot(HTML), old = boot(OLDHTML), S = w.sf;
const ids = Object.keys(w.STARTER_UNITS).filter(k => { try { return (w.STARTER_UNITS[k]().stages || []).some(s => s.n < 0); } catch (e) { return false; } });
ok(ids.length >= 3 && ids.indexOf("story_words_path") >= 0 && ids.indexOf("first_vocabulary") >= 0, "at least three starter units have early stages (minus numbers): Story Words, Science Starters, First Vocabulary (more since 2026-12-24)", ids);
ok(ids.every(k => w.STARTER_UNITS[k]().stages.every(s => s.n !== 0 && (s.n >= 1 || /\((Pre-K–K|K)\)$/.test(s.label)))), "none uses 0, and every early stage's label says who it is for", ids.map(k => w.STARTER_UNITS[k]().stages.filter(s => s.n < 1).map(s => s.label)));

console.log("\n2. The words");
ok(S.sfWords("Stage -4 · Who is in the story (Pre-K–K)") === "Early stage · Who is in the story (Pre-K–K)" && S.sfWords("➡ Start Stage -3: Where it happens") === "➡ Start: Where it happens" && S.sfWords("➡ Stage -1 starts by itself when Sam is ready") === "➡ The next early stage starts by itself when Sam is ready", "a row, the ➡ button and the by-itself line");
ok(S.sfWords('<option value="-4" selected>-4. Who</option><option value="1">1. Characters</option>') === '<option value="-4" selected>Who</option><option value="1">1. Characters</option>' && S.sfWords("-2. Weather · -1. Living things · 1. Plants") === "Weather · Living things · 1. Plants" && S.sfWords("Sam (Stage -2): nothing; skipped: Stage -1 · x, stage -3") === "Sam (Early stage): nothing; skipped: Early stage · x, early stage", "the Start form's list keeps its values and loses the minus numbers; other mentions read Early stage");
const plain = ["Stage 4 · Main idea", "➡ Start Stage 2: Setting", "1. Characters · 2. Setting", "10 - 4 = 6", "margin:-4px", "Sam-2. x", "", "Stage 12 starts by itself"];
ok(plain.every(t => S.sfWords(t) === t) && S.sfWords(null) === null && S.sfWords(undefined) === undefined, "a text with no stage below 1 comes back exactly as it is");
ok(S.sfEarly(-1) && S.sfEarly(-4) && !S.sfEarly(0) && !S.sfEarly(1) && !S.sfEarly(11) && !S.sfEarly(undefined) && !S.sfEarly("x"), "early = a minus stage number (not 0: NC Envirothon has a Stage 0 of its own)");

console.log("\n3. Units");
for (const id of ids) {
  const u = mk(w, id), lo = w._ustStagesWithCards(u)[0], kid = "k" + ids.indexOf(id);
  w.G.grade[kid] = "PreK"; w.unitStageFormOpen(id, kid);
  const form = w._unitStageRowsHtml(u, [kid]);
  ok(form.indexOf('<option value="' + lo.n + '" selected>' + lo.label.replace(/&/g, "&amp;") + "</option>") > 0 && />1\. /.test(form) && !/Stage -\d|>-\d+\. /.test(form), id + ": the Start form lists the early stages by name alone, then 1., 2. … as before", (form.match(/<option[^<]*<\/option>/g) || []).slice(0, 5));
  w.unitStageEnroll(); w.G.masteryData[kid].forEach(i => { i.status = "active"; });
  const row = w._unitStageRowsHtml(u, [kid]), nx = w._ustStagesWithCards(u)[1];
  ok(u.kidStage[kid].stage === lo.n && row.indexOf("Early stage · " + lo.label.replace(/&/g, "&amp;")) > 0 && row.indexOf("➡ Start: " + nx.label.replace(/&/g, "&amp;")) > 0 && !/Stage -\d/.test(row), id + ": the kid's row reads “Early stage · " + lo.label + "” and ➡ names the next stage; the saved stage is still " + lo.n, row.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 300));
}
{ const h = boot(HTML)._starterUnitsHtml(), h0 = boot(OLDHTML)._starterUnitsHtml(); ok(/(>| · )-\d+\. /.test(h0) && typeof h === "string" && h.length > 500 && !/(>| · )-\d+\. /.test(h) && /Who is in the story \(Pre-K–K\) · /.test(h) && /1\. Characters/.test(h), "the Add card lists each unit's stages without minus numbers"); }
{ const u1 = mk(w, "clock_path"), u0 = mk(old, "clock_path"); [w, old].forEach(x => { x.G.grade.kidz = "1"; x.unitStageFormOpen("clock_path", "kidz"); });
  const f1 = w._unitStageRowsHtml(u1, ["kidz"]), f0 = old._unitStageRowsHtml(u0, ["kidz"]); [w, old].forEach(x => { x.unitStageEnroll(); });
  ok(f1 === f0 && w._unitStageRowsHtml(u1, ["kidz"]) === old._unitStageRowsHtml(u0, ["kidz"]) && J(u1.kidStage) .replace(/"ts":\d+/g, "") === J(u0.kidStage).replace(/"ts":\d+/g, "") && f0.length > 200, "a unit with no early stage (Clock Path): the Start form, the join and the row are byte for byte as before"); }

console.log("\n4. The Start form");
{ const x = boot(HTML), o = boot(OLDHTML); const open = (b, id, kid, g) => { if (!b.G.unitStudies[id]) mk(b, id); if (g) b.G.grade[kid] = g; else delete b.G.grade[kid]; b.unitStageFormOpen(id, kid); return b.form().stage; };
  ok(ids.every(id => open(x, id, "a", "PreK") === x._ustStagesWithCards(x.G.unitStudies[id])[0].n && open(x, id, "b", "K") === x._ustStagesWithCards(x.G.unitStudies[id])[0].n), "a Pre-K or K child: the form opens on the lowest early stage (all three units)");
  ok(ids.every(id => ["1", "2", "5"].every(g => open(x, id, "c", g) === 1)), "a 1st, 2nd or 5th grader: it opens on Stage 1 (all three units)", ids.map(id => open(x, id, "c", "1")));
  ok(ids.every(id => open(x, id, "d", "") === 1) && ids.every(id => open(o, id, "d", "2") < 1), "a child with no grade set: Stage 1 too, as before the early stages existed (without this block even a 2nd grader opened on an early stage)");
  ok(open(x, "story_words_path", "c", "1") === 1 && (x.unitStageFormSet("stage", "-2"), x.form().stage === -2) && (x.unitStageEnroll(), x.G.unitStudies.story_words_path.kidStage.c.stage === -2), "Mom can still pick any stage: a 1st grader put on an early stage joins there");
  ok(open(x, "clock_path", "a", "PreK") === 1 && open(x, "clock_path", "c", "2") === 1 && open(x, "shapes_path", "a", "PreK") === open(o, "shapes_path", "a", "PreK"), "a unit with no early stage opens where it always did"); }

console.log("\n5. By itself");
{ const x = boot(HTML), u = mk(x, "story_words_path"), md = x.G.masteryData, ready = k => { const n = u.kidStage[k].stage; u.decks[0].cards.filter(c => c.stage === n).forEach(c => { const it = md[k].find(i => i.subject === "Story Words" && i.prompt === c.name); if (it) it.status = "active"; else md[k].push({ id: k + "_" + md[k].length, subject: "Story Words", prompt: c.name, answer: c.def, status: "active" }); }); };
  const join = (kid, n) => { x.G.grade[kid] = "K"; x.unitStageFormOpen("story_words_path", kid); x.unitStageFormSet("stage", String(n)); x.unitStageEnroll(); ready(kid); };
  join("ann", -4); join("ben", -1); join("cal", 1); x.G.writes.length = 0;
  ok(x.saCan(u, "ann") && !x.saCan(u, "ben") && x.saCan(u, "cal") && x.saOn(u, "ben") && x.sf.sfHolds(u, "ben") && !x.sf.sfHolds(u, "ann") && !x.sf.sfHolds(u, "cal"), "only the child on the LAST early stage is held (the switch itself is untouched)");
  ok(x.saLook(u, "ben", Date.now()).kind === "waiting" && x.saLook(u, "ben", Date.now()).stage === 1 && x.saLook(u, "ann", Date.now()).kind === "due" && x.saLook(u, "cal", Date.now()).kind === "due", "Mom's Day: ready and waiting for ➡ for that child; the others start by themselves", x.saLook(u, "ben", Date.now()));
  ok(/waits for your tap/.test(x.saRowHtml(u, "ben", true)) && !/<button/.test(x.saRowHtml(u, "ben", true)) && x.saRowHtml(u, "ben", false) === "" && /The next early stage starts by itself when Ann is ready/.test(x.saRowHtml(u, "ann", true)) && /Stage 2 starts by itself when Cal is ready/.test(x.saRowHtml(u, "cal", true)), "the row says so in plain words (Mom only); the other rows keep their switch");
  const n1 = x.saAfterDrill("ben"); await tick(); const n2 = x.saAfterDrill("ann"); await tick(); const n3 = x.saAfterDrill("cal"); await tick();
  ok(n1 === 0 && u.kidStage.ben.stage === -1 && !x.G.writes.some(z => /ben/.test(z[1])), "after a drill, the child on the last early stage stays there: nothing is written", [n1, u.kidStage.ben]);
  ok(n2 === 1 && u.kidStage.ann.stage === -3 && u.kidStage.ann.autoAt && n3 === 1 && u.kidStage.cal.stage === 2, "…a child on an earlier early stage moves on by itself (−4 → −3), and so does a child on Stage 1 (→ 2)", [n2, u.kidStage.ann, n3, u.kidStage.cal]);
  x.unitStageMoveUp("story_words_path", "ben");
  ok(u.kidStage.ben.stage === 1 && md.ben.some(i => i.prompt === "What is a character?"), "Mom's own ➡ still takes that child to Stage 1 · Characters");
  ready("ben"); const n4 = x.saAfterDrill("ben"); await tick();
  ok(n4 === 1 && u.kidStage.ben.stage === 2, "…and from there by itself works again");
  const o = boot(OLDHTML), uo = mk(o, "story_words_path"); o.unitStageFormOpen("story_words_path", "ben"); o.unitStageFormSet("stage", "-1"); o.unitStageEnroll(); uo.decks[0].cards.filter(c => c.stage === -1).forEach(c => { const it = o.G.masteryData.ben.find(i => i.prompt === c.name); if (it) it.status = "active"; else o.G.masteryData.ben.push({ id: "b" + c.order, subject: "Story Words", prompt: c.name, answer: c.def, status: "active" }); });
  const n0 = o.saAfterDrill("ben"); await tick();
  ok(n0 === 1 && uo.kidStage.ben.stage === 1, "(without this block that child rolled on into Stage 1 by itself)"); }

console.log("\n6. The fixture");
ok(!/STAGEFRONT|sfWords|sfHolds/.test(OLDHTML) && FIX.out(OLDHTML) === OLDHTML, "test_fixtures/stage_front_out.js takes the block out; a tree without it comes back as it is");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files(); ok(files.indexOf("stage_front_out.js") === 0 || (files.indexOf("stage_front_out.js") >= 0 && files.indexOf("stage_front_out.js") < files.indexOf("stage_auto_out.js")), "test_drill_pause.js takes it out (through control_chain.js), before the by-itself fixture"); }
ok(/^  s = require\("\.\/stage_front_out\.js"\)\.out\(s\);/m.test(fs.readFileSync(path.join(__dirname, "test_fixtures", "stage_auto_out.js"), "utf8")), "stage_auto_out.js takes it out first (the block wraps that feature's row and rule by name)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})();

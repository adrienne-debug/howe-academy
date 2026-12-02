// 🔷 The Pre-K notebook's ⭐ Shapes Path follows the kid's REAL stage on the Shapes Path, and the Shape of the Day comes from the
// unit's own cards — notebooks.js NB_SHAPESTAGE + index.html NB_SHAPESTAGE_WIRE. Her "Yes, start them", 2026-12-01, to "Notebook
// follows the real stage" and "Shape of the Day from the one source". Made-up kids only.
// Run: node test_nb_shapes_stage.js   (NO_CHROME=1 skips the page-fit measurement)
//   1. wiring: one marked block in each file, the hooks, read-only, no names, her dated yes; the hand copy vs SP_STAGES; drawings
//   2. the app side: ctx.shapeStage from nsKidArea / nsCardsFor (stage 1–3, not enrolled, no unit); the read-only Notebook tab line
//   3. a kid NOT on the path, a family without the unit, a path kid with the switch OFF, every school-age notebook, the Notebook
//      tab's level card: byte for byte the baseline (= this tree minus the feature), many deck states, two weeks, four looks
//   4. a kid ON the path at each stage, switch on, follow the drills on and off: before → after, and the rules on top
//   5. every Pre-K page and guide for a path kid still fits (headless Google Chrome)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const once = (s, a) => s.split(a).length === 2;

// ── 1. wiring ───────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n1. Wiring");
const NB_A = "  // NB_SHAPESTAGE_START", NB_B = "  // NB_SHAPESTAGE_END\n";
ok(once(SRC, NB_A) && once(SRC, NB_B) && SRC.indexOf(NB_A) === SRC.indexOf("  // NB_NUMSTAGE_END\n") + "  // NB_NUMSTAGE_END\n".length + 1, "one NB_SHAPESTAGE block in notebooks.js, right after NB_NUMSTAGE_END");
const nbBlock = SRC.slice(SRC.indexOf(NB_A), SRC.indexOf(NB_B));
ok(/2026-12-01/.test(nbBlock) && /"Yes, start them"/.test(nbBlock), "the block quotes her dated yes");
ok(nbBlock.split("\n").filter((l) => /^  \/\/ /.test(l)).length <= 6, "the block's header is 6 lines or fewer (the long notes live in NOTES_notebook_hub_blocks.md)");
const HOOK = "    cur = shapeStageCur(cur, ctx, lv);   // NB_SHAPESTAGE: ⭐ Shapes Path on + a kid on the 🔷 path → the real stage's shapes\n";
ok(once(SRC, HOOK) && SRC.indexOf(HOOK) === SRC.indexOf("// NB_NUMSTAGE: a kid on the 🧮 path → the stage's numbers + one ten\n") + "// NB_NUMSTAGE: a kid on the 🧮 path → the stage's numbers + one ten\n".length, "one hook line in generatePreK, right after the curriculum is built");
const BASE = (SRC.slice(0, SRC.indexOf(NB_A) - 1) + SRC.slice(SRC.indexOf(NB_B) + NB_B.length)).replace(HOOK, "");
ok(!/shapeStage|SHAPESTAGE/.test(BASE), "the baseline (this notebooks.js minus the feature) has none of it");
ok(!FB.test(nbBlock) && !NAMES.test(nbBlock), "notebooks.js block: no Firebase or storage, no family or kid name");
const W_A = "// NB_SHAPESTAGE_WIRE_START", W_B = "// NB_SHAPESTAGE_WIRE_END\n";
const wire = HTML.slice(HTML.indexOf(W_A), HTML.indexOf(W_B) + W_B.length);
ok(once(HTML, W_A) && once(HTML, W_B) && HTML.indexOf(W_A) === HTML.indexOf("// NB_NUMSTAGE_WIRE_END\n") + "// NB_NUMSTAGE_WIRE_END\n".length, "one NB_SHAPESTAGE_WIRE block in index.html, right after NB_NUMSTAGE_WIRE_END");
ok(/2026-12-01/.test(wire) && /"Yes, start them"/.test(wire) && wire.split("\n").filter((l) => /^\/\/ /.test(l)).length <= 6, "the wire block quotes her dated yes; header 6 lines or fewer");
ok(!FB.test(wire) && !NAMES.test(wire), "wire block: no Firebase or storage write, no family or kid name");
ok(/nsKidArea\(kid,"shapes"\)/.test(wire) && /nsCardsFor\(kid,"shapes","notebook"\)/.test(wire) && !/kidStage/.test(wire.replace(/^\/\/[^\n]*\n/gm, "")), "the stage comes only through nsKidArea / nsCardsFor (no kidStage read of its own)");
const H_CTX = 'shapeStage:((typeof nbShapeStageCtx==="function")?nbShapeStageCtx(kid):null), mathPlay:((typeof nbMathPlayCtx==="function")?nbMathPlayCtx(kid):null), numStage:';   // hub merge 2026-12-02: mathPlay (NB_MATHPLAY_WIRE) sits between
const H_ROW = `+((d.key==="nbShapesAhead"&&typeof nbShapeStageRowHtml==="function")?nbShapeStageRowHtml(sel,lookOpts,d.on):'')).join("");   // NB_SHAPESTAGE_WIRE: 🔷 the stage, read-only, under ⭐ Shapes Path`;
ok(once(HTML, H_CTX), "haNbContext hands it over as ctx.shapeStage (just before numStage, so the pinned end of the line is untouched)");
ok(once(HTML, H_ROW), "the Notebook tab's level card: the line right under the ⭐ Shapes Path switch row");
const outsideW = HTML.slice(0, HTML.indexOf(W_A)) + HTML.slice(HTML.indexOf(W_B) + W_B.length);
ok((outsideW.match(/nbShapeStage\w*/g) || []).length === 4, "outside the wire block only the two hooks name it", (outsideW.match(/nbShapeStage\w*/g) || []));
ok(!/<button[^>]*nbSetLevel|nbFollowSet|role="switch"|type="checkbox"/.test(wire) && /Units ▸/.test(wire) && /nbNumStageGo\(/.test(wire) && !/function nb\w*Go\(/.test(wire), "no new switch or level control; the Units ▸ tap reuses nbNumStageGo (no second copy)");
// the hand copy in notebooks.js vs the app's SP_STAGES, name by name
const spSrc = HTML.slice(HTML.indexOf("const SP_STAGES=["), HTML.indexOf("function _spDecks()"));
const SP_STAGES = new Function(spSrc + "; return SP_STAGES;")();
const cbSrc = SRC.slice(SRC.indexOf("  var CB_SHAPE_STAGES = ["), SRC.indexOf("  var CB_COLORS_DEFAULT"));
const CB_SHAPE_STAGES = new Function(cbSrc + "; return CB_SHAPE_STAGES;")();
const SPN = SP_STAGES.map((st) => [].concat(...st.fams.map((f) => f[1])));
ok(J(SPN) === J(CB_SHAPE_STAGES), "CB_SHAPE_STAGES (the notebook's hand copy) matches SP_STAGES name by name, stage by stage (" + SPN.map((a) => a.length).join(" + ") + " shapes)", { sp: SPN, cb: CB_SHAPE_STAGES });

// ── 2. the app side ─────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n2. The app side: ctx.shapeStage and the Notebook tab line");
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const NWIRE = HTML.slice(HTML.indexOf("// NB_NUMSTAGE_WIRE_START"), HTML.indexOf("// NB_NUMSTAGE_WIRE_END"));
function world(G) {
  return new Function("G", `
    const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(s){ return String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null;
    function ldPin(){ return null; } let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
    ${VOCAB}
    ${GATE}
    ${SU}
    ${NWIRE}
    ${wire}
    return { STARTER_UNITS, nbShapeStageCtx, nbShapeStageRowHtml, nbNumStageCtx, nbNumStageRowHtml, esc };`)(G);
}
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {} };
const Wd = world(G);
ok(Wd.nbShapeStageCtx("sam") === null && Wd.nbShapeStageRowHtml("sam", { prek: true }, true) === "", "a family without the unit: no stage, no line");
const U = Wd.STARTER_UNITS.shapes_path();
G.unitStudies.shapes_path = U;
ok(Wd.nbShapeStageCtx("sam") === null && Wd.nbShapeStageRowHtml("sam", { prek: true }, true) === "", "the unit, but the kid not on it: no stage, no line");
U.kidStage = { sam: { stage: 2 } };
ok(Wd.nbShapeStageCtx("sam") === null, "a stage but not enrolled: no stage (nsKidArea's rule)");
U.enrolled = { sam: true };
const STAGE = {};
[1, 2, 3].forEach((n) => {
  U.kidStage.sam = { stage: n };
  const S = Wd.nbShapeStageCtx("sam"); STAGE[n] = S;
  const want = [].concat(...SPN.slice(0, n));
  ok(S && S.stage === n && J(S.names) === J(want) && S.unitId === "shapes_path" && S.label === SP_STAGES[n - 1].label && S.title === "Shapes Path",
    "stage " + n + " (" + (S && S.label) + "): " + (S && S.names.length) + " shapes, the unit's order (" + want.slice(0, 3).join(", ") + " … " + want[want.length - 1] + ")", S);
});
U.kidStage.sam = { stage: 2 };
const line = Wd.nbShapeStageRowHtml("sam", { prek: true }, true);
ok(/🔷 Shapes follow Shapes Path · stage 2 \(More flat shapes\)/.test(line) && /nbNumStageGo\('sam','shapes_path'\)/.test(line) && /Units ▸/.test(line), "the line: “🔷 Shapes follow Shapes Path · stage 2 (More flat shapes)” and the same Units ▸ tap to the kid's row");
ok(Wd.nbShapeStageRowHtml("sam", { prek: true }, false) === "", "⭐ Shapes Path off: no line (the shapes don't follow the stage then)");
ok(Wd.nbShapeStageRowHtml("sam", { prek: false }, true) === "" && Wd.nbShapeStageRowHtml("sam", null, true) === "", "a school-age notebook (no Pre-K level card): no line");
ok(Wd.nbNumStageCtx("sam") === null && Wd.nbNumStageRowHtml("sam", { prek: true }) === "", "a kid on the Shapes Path only: the numbers line and ctx.numStage stay empty");
const fbU = JSON.parse(J(U)); fbU.decks = Object.assign({}, fbU.decks); fbU.decks[0].cards = Object.assign({}, fbU.decks[0].cards); fbU.stages = Object.assign({}, fbU.stages);
const Wf = world({ masteryData: G.masteryData, unitStudies: { shapes_path: fbU } });
ok(J(Wf.nbShapeStageCtx("sam")) === J(STAGE[2]), "Firebase's object-shaped lists give the same answer");
const cpU = JSON.parse(J(U)); cpU.id = "u_family_copy"; const Wc = world({ masteryData: G.masteryData, unitStudies: { u_family_copy: cpU } });
ok(Wc.nbShapeStageCtx("sam") && Wc.nbShapeStageCtx("sam").unitId === "u_family_copy", "a family's own copy of the starter (another id) is found, and the tap goes to it");

// ── 3. not on the path / switch off: byte for byte ──────────────────────────────────────────────────────────────────
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(BASE);
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek);
ok(!!preK && !!kinder && school.length >= 3, "found the pre-K notebooks and the school-age ones (" + school.length + ")");
const allDrawn = [].concat(...SPN).filter((nm) => NEW.juSvgShape(nm).indexOf("NO DRAWING") >= 0);
ok(!allDrawn.length, "every shape on the path (" + [].concat(...SPN).length + ") has a real drawing in juSvgShape — none left out", allDrawn);
const card = (subject, prompt, status, tier, extra) => Object.assign({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 }, extra || {});
const other = [].concat(
  ["A", "B", "C", "D"].map((l) => card("Letters", l, "active", "monthly")), [card("Letters", "E", "introduction", "daily")],
  ["1", "2", "3"].map((n) => card("Numbers", n, "active", "monthly")), [card("Numbers", "4", "introduction", "daily")],
  ["Red", "Blue", "Green", "Yellow"].map((c) => card("Colors", c, "active", "graduated")),
  ["Lion", "Giraffe", "Shark", "Dog"].map((a) => card("Animals", a, "active", "graduated")));
const Kn = (s) => card("Shapes", s, "active", "monthly"), Wk = (s) => card("Shapes", s, "active", "weekly"), Ln = (s) => card("Shapes", s, "introduction", "daily");
const BASIC = SPN[0], FLAT2 = SPN[1], SOLID = SPN[2];
const histFor = (items) => { const mv = items.find((i) => i.subject === "Shapes" && i.status === "active"), sh = items.filter((i) => i.subject === "Shapes" && i.status === "introduction");
  return { "20261126": { date: "2026-11-26", items: (mv ? [{ id: mv.id, prompt: mv.prompt, result: "c", oldTier: "every_third_day" }] : []).concat(sh.map((i) => ({ id: i.id, result: "shown", tier: "daily" }))) } }; };
const DATES = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const ctxOf = (N, shapes, extra, follow) => { const items = other.concat(shapes);
  const c = Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30–Dec 4, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, reviewCap: 2, extraPages: {},
    letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
  if (follow) c.followDrills = { on: true, decks: N.followDrillsDecks(items, histFor(items), { asOf: "2026-11-30" }) };
  else c.followDrills = { on: false };
  return c; };
const planOf = (N, kid, c) => kid === preK ? N.juPlanPreview(c) : N.planFor(kid, c);
const build = (N, kid, c) => { const r = N.generate(kid, c); return J([r.student, r.parent, r.letterCursor, r.numberCursor, r.followNotes, r.warnings, planOf(N, kid, c)]); };
console.log("\n3. Not on the path / no unit / switch off / school-age: byte for byte the baseline");
const STATES = {
  "no Shapes cards": [],
  "basic 4 learning (2 at a time)": [Ln("Circle"), Ln("Square")],
  "basic 4 known": BASIC.map(Kn),
  "basic 4 + hexagon, oval learning": BASIC.map(Kn).concat([Ln("Hexagon"), Ln("Oval")]),
  "all flat known, cube learning": BASIC.concat(FLAT2).map(Kn).concat([Ln("Cube")]),
  "a missed shape (🔁) + a parked one": BASIC.map((s) => s === "Triangle" ? card("Shapes", s, "active", "daily", { recentMiss: 2 }) : Kn(s)).concat([card("Shapes", "Star", "parked", "daily"), Ln("Hexagon")]),
  "a shape of Mom's own (no drawing)": BASIC.map(Kn).concat([Ln("Blob")]),
};
const LOOKS = [[preK, {}, "dino"], [kinder, {}, "construction"], ["sam", { notebookTheme: "shark" }, "shark"], ["sam", { notebookTheme: "dino" }, "sam dino"]];
const LEVELS = [{}, { nbLevel: { nbShapesAhead: true } }, { nbLevel: { nbShapesAhead: false } }];
let same = 0; const diff = [];
Object.keys(STATES).forEach((nm) => [false, true].forEach((follow) => ["week12", "week13"].forEach((wk) => LOOKS.forEach(([kid, lk, lnm]) => LEVELS.forEach((lvl) => {
  [{}, { shapeStage: null }].forEach((ss) => {
    const e = Object.assign({ weekNum: wk }, lk, lvl, ss);
    if (build(NEW, kid, ctxOf(NEW, STATES[nm], e, follow)) === build(OLD, kid, ctxOf(OLD, STATES[nm], e, follow))) same++;
    else diff.push(nm + " · " + lnm + " · " + wk + " · " + (follow ? "follow" : "off") + " · " + J(lvl) + " · " + J(ss));
  });
})))));
ok(!diff.length, "not on the path: 7 deck states × follow on/off × 2 weeks × 4 looks × switch (kid's default / on / off) × (no field / null): notebook, guide, plan, saved places, lines and warnings byte for byte (" + same + " builds)", diff.slice(0, 4).join(" | "));
// a path kid with ⭐ Shapes Path OFF: exactly today's notebook
const offDiff = []; let offSame = 0;
Object.keys(STATES).forEach((nm) => [false, true].forEach((follow) => LOOKS.forEach(([kid, lk, lnm]) => [1, 2, 3].forEach((st) => {
  const lv = kid === preK ? {} : { nbLevel: { nbShapesAhead: false } };   // the dinosaur notebook's own default is off
  const a = build(NEW, kid, ctxOf(NEW, STATES[nm], Object.assign({ shapeStage: STAGE[st] }, lk, lv), follow)), b = build(OLD, kid, ctxOf(OLD, STATES[nm], Object.assign({}, lk, lv), follow));
  if (a === b) offSame++; else offDiff.push(nm + " · " + lnm + " · stage " + st + (follow ? " · follow" : ""));
}))));
ok(!offDiff.length, "a kid ON the path with ⭐ Shapes Path off: byte for byte today's notebook, stage 1–3, every deck state, 4 looks, follow on/off (" + offSame + " builds)", offDiff.slice(0, 4).join(" | "));
// school-age notebooks never read it — even WITH a stage in the context
const sdiff = [];
school.forEach((kid) => ["week12", "week13"].forEach((wk) => [null, STAGE[1], STAGE[3]].forEach((S) => {
  const e = { weekNum: wk, shapeStage: S, kidName: undefined, nbLevel: { nbShapesAhead: true } };
  let a, b; try { a = NEW.generate(kid, ctxOf(NEW, STATES["basic 4 known"], e, true)); b = OLD.generate(kid, ctxOf(OLD, STATES["basic 4 known"], e, true)); } catch (err) { sdiff.push(kid + " threw " + err.message); return; }
  if (!(a && b && a.student === b.student && a.parent === b.parent)) sdiff.push(kid + " " + wk + " " + (S ? "stage " + S.stage : "none"));
})));
ok(!sdiff.length, "every school-age notebook (" + school.length + "), 2 weeks, with and without a stage in the context: byte for byte", sdiff.slice(0, 4).join(" | "));
// the Notebook tab's level card: the switch rows, today vs now
const LVX = HTML.slice(HTML.indexOf("const lvRows=(lookOpts.levels||[]).map(d=>"), HTML.indexOf(H_ROW) + H_ROW.length);
const LVX0 = LVX.replace(H_ROW, ").join(\"\");");
const rows = (expr, sel, lookOpts, fn) => new Function("sel", "lookOpts", "esc", "nbShapeStageRowHtml", expr + "\nreturn lvRows;")(sel, lookOpts, Wd.esc, fn);
const tabDiff = [];
[["sam", { notebookTheme: "shark" }], ["sam", { notebookTheme: "shark", nbLevel: { nbShapesAhead: true } }], [kinder, {}], [kinder, { nbLevel: { nbShapesAhead: false } }], [preK, {}], [preK, { nbLevel: { nbShapesAhead: true } }]].forEach(([kid, opt]) => {
  const lo = NEW.notebookOptions(kid, Object.assign({ isPreK: true }, opt));
  [Wd, world({ masteryData: G.masteryData, unitStudies: {} })].forEach((W, wi) => {
    U.kidStage.sam = { stage: 2 }; U.enrolled = { sam: true };
    const a = rows(LVX, "zed", lo, W.nbShapeStageRowHtml), b = rows(LVX0, "zed", lo, null);
    if (a !== b) tabDiff.push(kid + " " + J(opt) + " world " + wi);
  });
});
ok(!tabDiff.length && LVX0 !== LVX && rows(LVX0, "zed", NEW.notebookOptions(kinder, {}), null).indexOf("⭐ Shapes Path") > 0, "the Notebook tab's switch rows for a kid not on the path (unit there or not), switch on or off: byte for byte", tabDiff);
const loOn = NEW.notebookOptions("sam", { isPreK: true, notebookTheme: "shark", nbLevel: { nbShapesAhead: true } }), loOff = NEW.notebookOptions("sam", { isPreK: true, notebookTheme: "shark", nbLevel: { nbShapesAhead: false } });
const onRows = rows(LVX, "sam", loOn, Wd.nbShapeStageRowHtml), onBase = rows(LVX0, "sam", loOn, null);
const starAt = onBase.indexOf("⭐ Shapes Path"), afterStar = onBase.indexOf("</div>", starAt) + 6;
ok(onRows === onBase.slice(0, afterStar) + Wd.nbShapeStageRowHtml("sam", loOn, true) + onBase.slice(afterStar) && /🔷 Shapes follow/.test(onRows), "a path kid, switch on: the one line sits right under the ⭐ Shapes Path row; nothing else moves");
ok(rows(LVX, "sam", loOff, Wd.nbShapeStageRowHtml) === rows(LVX0, "sam", loOff, null), "a path kid, switch off: the rows are today's");

// ── 4. on the path: before → after ──────────────────────────────────────────────────────────────────────────────────
console.log("\n4. A kid on the path, ⭐ Shapes Path on: before → after (weeks 12 and 13)");
const SCEN = [
  { nm: "Stage 1, just started (circle, square learning)", st: 1, it: [Ln("Circle"), Ln("Square")] },
  { nm: "Stage 1, basic 4 known", st: 1, it: BASIC.map(Kn) },
  { nm: "Stage 2, just moved up (deck still the basic 4)", st: 2, it: BASIC.map(Kn), wrong: true },
  { nm: "Stage 2 mid-way (diamond, star learning)", st: 2, it: BASIC.map(Kn).concat(["Hexagon", "Oval"].map(Kn), [Ln("Diamond"), Ln("Star")]) },
  { nm: "Stage 1 + a cube added by hand", st: 1, it: BASIC.map(Kn).concat([Wk("Cube")]), wrong: true },
  { nm: "Stage 3, started there (no Shapes cards)", st: 3, it: [], wrong: true },
  { nm: "Stage 3, all flat known, cube + sphere learning", st: 3, it: BASIC.concat(FLAT2).map(Kn).concat([Ln("Cube"), Ln("Sphere")]) },
];
const KIDS4 = [["sam", { notebookTheme: "construction" }, "construction"], ["sam", { notebookTheme: "shark" }, "shark"], [preK, {}, "dino"]];
const ON = { nbLevel: { nbShapesAhead: true } };
function weekOf(N, kid, lk, sc, follow, withStage, wk, extra) {
  const e = Object.assign({ weekNum: wk }, lk, ON, extra || {}); if (withStage) e.shapeStage = STAGE[sc.st];
  const c = ctxOf(N, sc.it, e, follow);
  const p = N.planFor(kid === preK ? "sam" : kid, kid === preK ? Object.assign({}, c, { notebookTheme: "dino" }) : c);
  return { days: p.subjects.shapes.slots.map((s) => s.prompt), list: p.subjects.shapes.items.map((i) => i.prompt), slots: p.subjects.shapes.slots, r: N.generate(kid, c), plan: p };
}
const coverShapes = (html) => { const m = /<div class="learn-lab">Shapes<\/div><div class="learn-val"[^>]*>([\s\S]*?)<\/div><\/div><\/div>/.exec(html); return m ? (m[1].match(/<svg/g) || []).length : -1; };
const table = [];
const uniq = (a) => a.filter((v, i) => a.indexOf(v) === i);
SCEN.forEach((sc) => [false, true].forEach((follow) => {
  const B = ["week12", "week13"].map((wk) => weekOf(OLD, "sam", KIDS4[0][1], sc, follow, false, wk)), A = ["week12", "week13"].map((wk) => weekOf(NEW, "sam", KIDS4[0][1], sc, follow, true, wk));
  table.push([sc.nm, follow, B, A]);
  const allowed = STAGE[sc.st].names.concat(sc.it.filter((i) => i.status !== "parked").map((i) => i.prompt));
  const shown = [].concat(...A.map((w) => w.days));
  ok(shown.every((s) => allowed.indexOf(s) >= 0) && A.every((w) => J(w.list.slice().sort()) === J(uniq(STAGE[sc.st].names.concat(sc.it.filter((i) => i.status !== "parked").map((i) => i.prompt))).sort())),
    sc.nm + (follow ? " · follow on" : " · follow off") + ": the list is the stage's " + STAGE[sc.st].names.length + " shapes (+ the kid's own extra; turned so the ones being learned open it), every day's shape from it", { shown, list: A[0].list });
  ok(A.every((w) => coverShapes(w.r.student) === uniq(w.days).length), sc.nm + (follow ? " · follow on" : " · follow off") + ": the cover shows this week's shapes (" + uniq(A[0].days).length + ")");
}));
const fmtW = (ws) => ws.map((w) => w.days.join(" ")).join(" | ");
console.log("\n    Before → after (construction look; ⭐ Shapes Path on): the list size, then the Shape of the Day, Mon–Fri, weeks 12 | 13");
table.forEach(([nm, follow, B, A]) => console.log("    " + (nm + (follow ? " · follow on" : " · follow off")).padEnd(64) + ("[" + B[0].list.length + "] " + fmtW(B)).padEnd(96) + " → [" + A[0].list.length + "] " + fmtW(A)));
// the rules, one by one
const W = (i, f, wk, x, kid) => weekOf(NEW, kid || "sam", (KIDS4.find((k) => k[0] === (kid || "sam")) || KIDS4[0])[1], SCEN[i], f, true, wk || "week12", x);
const Wb = (i, f, wk, x) => weekOf(OLD, "sam", KIDS4[0][1], SCEN[i], f, false, wk || "week12", x);
ok(Wb(2, false).list.length === 4 && W(2, false).list.length === 21 && ["week12", "week13", "week14", "week15"].some((wk) => W(2, false, wk).days.some((s) => FLAT2.indexOf(s) >= 0)),
  "the wrong guess, moved up: a stage-2 kid whose deck holds only the basic 4 — before 4 shapes (guessed stage 1), now the 21 of stage 2");
ok(Wb(4, false).list.length === 26 && J(W(4, false).list.slice().sort()) === J(BASIC.concat(["Cube"]).sort()), "the wrong guess, one hard shape by hand: a stage-1 kid + a cube — before all 26 (guessed stage 3), now the basic 4 + the cube (" + W(4, false).list.join(", ") + ")");
ok(Wb(5, false).list.length === 4 && W(5, false).list.length === 26, "started on stage 3 with no Shapes cards: before the 4 starter shapes, now all 26 of stages 1–3");
ok(J(W(3, false).days.slice(0, 2)) === J(["Diamond", "Star"]) && J(W(6, false).days.slice(0, 2)) === J(["Cube", "Sphere"]), "the ones being learned in the drill still open the week (Diamond, Star · Cube, Sphere)");
ok(J(W(0, false)) === J(Wb(0, false)) || J(W(0, false).days) === J(Wb(0, false).days), "stage 1 just started: the same week as before (the guess was right)");
ok(J(W(3, true).days) === J(Wb(3, true).days) && J(W(3, false).days) === J(Wb(3, false).days), "stage 2 mid-way: the same week as before (the guess was right), follow on and off");
// Mom's pick still wins
const pk = W(2, false, "week12", { juPicks: { shapes: { 2: "Kite" } } }).slots[2];
ok(pk.prompt === "Kite" && pk.picked, "Mom's day-by-day pick (Kite, a stage-2 shape) wins its slot");
// a missed shape still comes back 🔁
const missIt = BASIC.map((s) => s === "Triangle" ? card("Shapes", s, "active", "daily", { recentMiss: 2 }) : Kn(s)).concat(["Hexagon", "Oval"].map(Kn), [Ln("Diamond"), Ln("Star")]);
const ms = weekOf(NEW, "sam", KIDS4[0][1], { st: 2, it: missIt }, false, true, "week13").slots;
ok(ms.some((s) => s.prompt === "Triangle" && s.review), "a missed shape (Triangle) still comes back 🔁", ms);
// 🔗 follow the drills on top: passed-off shapes are left out
const passIt = BASIC.map((s) => card("Shapes", s, "active", "graduated")).concat(["Hexagon", "Oval"].map(Wk), [Ln("Diamond"), Ln("Star")]);
const fp = weekOf(NEW, "sam", KIDS4[0][1], { st: 2, it: passIt }, true, true, "week12");
ok(fp.days.every((s) => BASIC.indexOf(s) < 0) && /Left out Circle, Square, Triangle, Rectangle: passed off in drills/.test(J(fp.r.followNotes)), "🔗 follow the drills on top: the passed-off basic 4 are still left out (" + J(fp.r.followNotes) + ")", fp.days);
// a unit card the notebook can't draw is left out, with no warning
const odd = { stage: 2, label: "More flat shapes", unitId: "shapes_path", title: "Shapes Path", names: BASIC.concat(["Blob"], FLAT2) };
const oc = ctxOf(NEW, BASIC.map(Kn), Object.assign({ shapeStage: odd, notebookTheme: "construction" }, ON), false), oo = NEW.planFor("sam", oc), og = NEW.generate("sam", oc);
ok(oo.subjects.shapes.items.every((i) => i.prompt !== "Blob") && oo.subjects.shapes.items.length === 21 && !og.warnings, "a card on the unit with no drawing (Blob) is left out of the list, and leaves no “no drawing” warning");
// a shape Mom put in the drill herself still prints (with today's warning when it has no drawing)
const mc = ctxOf(NEW, BASIC.map(Kn).concat([Ln("Blob")]), Object.assign({ shapeStage: STAGE[1], notebookTheme: "construction" }, ON), false);
ok(NEW.planFor("sam", mc).subjects.shapes.items.some((i) => i.prompt === "Blob") && /Blob/.test(J(NEW.generate("sam", mc).warnings)), "a shape Mom added to the drill herself stays in (and still warns “no drawing”, as today)");
// the dinosaur notebook (own planner) prints the same shapes as the plan
const dn = weekOf(NEW, preK, {}, SCEN[2], false, true, "week12");
ok(dn.days.every((s) => dn.r.student.indexOf(NEW.juSvgShape(s, { dashed: false, stroke: "#000", size: 22 }).slice(0, 20)) >= 0) && coverShapes(dn.r.student) === uniq(dn.days).length, "the dinosaur notebook with the switch on: the same week, and its cover shows it");
// the guide lists this week's shapes
ok(W(2, false).days.every((s) => W(2, false).r.parent.indexOf(s) >= 0), "the guide names this week's shapes");

// ── 5. pages still fit ─────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n5. Pages still fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  [SCEN[2], SCEN[4], SCEN[5], SCEN[6], SCEN[3]].forEach((sc) => {
    [[preK, {}, "dino"], [kinder, {}, "construction"], ["sam", { notebookTheme: "shark" }, "shark"]].forEach(([kid, lk, lnm]) => [true, false].forEach((follow) => {
      const r = NEW.generate(kid, ctxOf(NEW, sc.it, Object.assign({ shapeStage: STAGE[sc.st] }, lk, ON), follow));
      const nm = sc.nm + " · " + lnm + (follow ? " · follow" : " · off");
      docs.push({ name: nm + " student", html: r.student }); docs.push({ name: nm + " guide", html: r.parent });
    }));
  });
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section,.learn-card').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "out.push(worst);});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-shapestage-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(docs.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + path.join(dir, "m.html")],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024, timeout: 400000 }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("  Chrome page measurement — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 120)); return; } }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom); let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const over = []; let pages = 0, worst = -1e9;
  docs.forEach((d, i) => { res[i].forEach((v, p) => { pages++; if (v > worst) worst = v; if (v > 0) over.push(d.name + " page " + p + " +" + v + "px"); }); });
  console.log("  measured " + docs.length + " documents, " + pages + " pages; worst " + worst + "px");
  ok(!over.length && pages > 100, "every page of a path kid's Pre-K notebook and guide fits, 0 px over (5 stage cases, three looks, follow on and off)", over.join(" | "));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🔷 SHAPESONE — the notebook's ⭐ Shapes Path run-ahead reads the app's ONE list of Shapes Path stages (index.html SP_STAGES);
// the hand copy CB_SHAPE_STAGES in notebooks.js is gone. Her "Yes, fix it", 2026-12-09. Made-up kids only.
// Run: node test_shapes_one_list.js
//   1. source: the hand copy is gone; one SHAPESONE block reads SP_STAGES by name (typeof-guarded), never window.SP_STAGES
//   2. loading like the app: SP_STAGES is a top-level const of one classic script → seen by name in notebooks.js, not on window
//   3. byte for byte: a made-up Pre-K-look kid and the built-in Kindergarten notebook, shape stages 1–3, paper and tablet, vs a
//      baseline = this notebooks.js with the change put back (the hand copy restored as the app's list today)
//   4. one source: change SP_STAGES in a sandbox copy → the run-ahead shapes follow it
//   5. no app list (notebooks.js loaded alone): it still builds; the run-ahead lists only the drilled shapes
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;

// ── 1. source ───────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n1. Source");
const A = "  // SHAPESONE_START", B = "  // SHAPESONE_END\n";
ok(!/CB_SHAPE_STAGES/.test(SRC), "CB_SHAPE_STAGES (the hand copy) is gone from notebooks.js");
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf(A) < SRC.indexOf(B), "one SHAPESONE block in notebooks.js");
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
ok(/2026-12-09/.test(blk) && /"Yes, fix it"/.test(blk), "the block quotes her dated yes");
ok(/typeof SP_STAGES === "undefined"/.test(blk) && !/window\.SP_STAGES|window\[/.test(blk.replace(/^ *\/\/[^\n]*\n/gm, "")), "it reads SP_STAGES by name, typeof-guarded (not window.SP_STAGES)");
ok(!FB.test(blk) && !NAMES.test(blk), "no Firebase or storage, no family or kid name");
const USE = "        var stg = 0, stages = cbShapeStages();   // SHAPESONE: the app's SP_STAGES\n";
ok(once(SRC, USE) && (SRC.match(/cbShapeStages\(/g) || []).length === 2, "pkCurriculum's ⭐ run-ahead is its one user");
const SP_A = "const SP_STAGES=[", SP_B = "function _spDecks()";
ok(once(HTML, SP_A) && /\nconst SP_STAGES=\[/.test(HTML), "index.html: SP_STAGES is one top-level const (the app's one list)");
const spSrc = HTML.slice(HTML.indexOf(SP_A), HTML.indexOf(SP_B));
const SP = new Function(spSrc + "; return SP_STAGES;")();
const SPN = SP.map((st) => [].concat(...st.fams.map((f) => f[1])));
ok(SPN.length === 6 && SPN.every((a) => a.length), "SP_STAGES has 6 stages of names (SHAPESUP 2026-12-13: + Shape parts, Lines & angles; SHAPESANG 2026-12-24: + Measuring angles) (" + SPN.map((a) => a.length).join(" + ") + ")");

// the baseline = this notebooks.js with the change put back: the hand copy (as the app's list) and the two old lines
const OLD_DECL = "  // The Shapes Path's stages (index.html SP_STAGES, same order) — the notebook runs ahead through his current stage.\n" +
  "  var CB_SHAPE_STAGES = [\n" + SPN.map((a) => "    " + J(a).replace(/","/g, '", "')).join(",\n") + "];\n";
const NEW_LOOP = USE +
  "        cur.shapes.forEach(function (nm) { stages.forEach(function (st, si) { if (st.indexOf(nm) >= 0 && si > stg) stg = si; }); });\n" +
  "        for (var si2 = 0; si2 <= stg && si2 < stages.length; si2++) stages[si2].forEach(function (nm) { if (cur.shapes.indexOf(nm) < 0) cur.shapes.push(nm); });\n";
const OLD_LOOP = "        var stg = 0;\n" +
  "        cur.shapes.forEach(function (nm) { CB_SHAPE_STAGES.forEach(function (st, si) { if (st.indexOf(nm) >= 0 && si > stg) stg = si; }); });\n" +
  "        for (var si2 = 0; si2 <= stg; si2++) CB_SHAPE_STAGES[si2].forEach(function (nm) { if (cur.shapes.indexOf(nm) < 0) cur.shapes.push(nm); });\n";
ok(once(SRC, NEW_LOOP), "the run-ahead loop reads the stages list (and stops at its end)");
const BASE = SRC.replace(blk, OLD_DECL).replace(NEW_LOOP, OLD_LOOP);
ok(BASE !== SRC && /var CB_SHAPE_STAGES = \[/.test(BASE) && !/SHAPESONE|cbShapeStages/.test(BASE), "baseline built: the hand copy and the old lines put back");

// ── 2. loading like the app ─────────────────────────────────────────────────────────────────────────────────────────
console.log("\n2. Loading like the app (classic scripts share one global scope)");
// index.html's script runs first (SP_STAGES at its top level); notebooks.js comes later as its own classic <script>
function load(src, sp) {
  const c = { window: {}, console }; vm.createContext(c);
  if (sp !== null) vm.runInContext(sp === undefined ? spSrc : sp, c, { filename: "index.html" });
  vm.runInContext(src, c, { filename: "notebooks.js" });
  return c.window.HoweNotebooks;
}
const NEW = load(SRC), OLD = load(BASE, null);
const C2 = { window: {}, console }; vm.createContext(C2); vm.runInContext(spSrc, C2); vm.runInContext(SRC, C2);
const vis = vm.runInContext('[typeof SP_STAGES, typeof window.SP_STAGES, typeof globalThis.SP_STAGES]', C2);
ok(J(vis) === J(["object", "undefined", "undefined"]), "a top-level const is seen by name from the later script, and is NOT a property of window / the global object", vis);

// ── 3. byte for byte ────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n3. Byte for byte vs the baseline: a made-up Pre-K-look kid and the built-in Kindergarten notebook");
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
ok(!!preK && !!kinder && GEN[kinder].prek.level && GEN[kinder].prek.level.nbShapesAhead === true, "found the built-in Kindergarten notebook (⭐ Shapes Path on by default) and the Pre-K one");
const card = (subject, prompt, status, tier, extra) => Object.assign({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 }, extra || {});
const other = [].concat(
  ["A", "B", "C", "D"].map((l) => card("Letters", l, "active", "monthly")), [card("Letters", "E", "introduction", "daily")],
  ["a", "c", "o"].map((l) => card("Lowercase", l, "active", "weekly")), [card("Lowercase", "s", "introduction", "daily")],
  ["1", "2", "3", "11"].map((n) => card("Numbers", n, "active", "monthly")), [card("Numbers", "12", "introduction", "daily")],
  ["Red", "Blue", "Green", "Yellow"].map((c) => card("Colors", c, "active", "graduated")));
const Kn = (s) => card("Shapes", s, "active", "monthly"), Ln = (s) => card("Shapes", s, "introduction", "daily");
const [BASIC, FLAT2, SOLID] = SPN;
const STAGES = {
  "stage 1 (circle, square learning)": [Ln(BASIC[0]), Ln(BASIC[1])],
  "stage 1 (basic 4 known)": BASIC.map(Kn),
  "stage 2 (hexagon, oval learning)": BASIC.map(Kn).concat([Ln(FLAT2[0]), Ln(FLAT2[1])]),
  "stage 2 (half the flat shapes known, a parked one)": BASIC.concat(FLAT2.slice(0, 8)).map(Kn).concat([card("Shapes", FLAT2[8], "parked", "daily"), Ln(FLAT2[9])]),
  "stage 3 (cube, sphere learning)": BASIC.concat(FLAT2).map(Kn).concat([Ln(SOLID[0]), Ln(SOLID[1])]),
  "stage 3 (all solid known)": BASIC.concat(FLAT2, SOLID).map(Kn),
};
const DATES = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const ctxOf = (shapes, extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30–Dec 4, 2026", weekData: { dates: DATES, tasks: [] },
  masteryItems: other.concat(shapes), reviewCap: 2, extraPages: {}, letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null, followDrills: { on: false } }, extra || {});
const planOf = (N, kid, c) => kid === preK ? N.juPlanPreview(c) : N.planFor(kid, c);
const build = (N, kid, c) => { const r = N.generate(kid, c); return J([r.student, r.parent, r.letterCursor, r.numberCursor, r.followNotes, r.warnings, planOf(N, kid, c)]); };
const WHO = [["a made-up Pre-K-look kid (shark)", "sam", { notebookTheme: "shark", nbLevel: { nbShapesAhead: true } }],
  ["a made-up Pre-K-look kid (dinosaur)", "pip", { notebookTheme: "dino", nbLevel: { nbShapesAhead: true } }],
  ["the built-in Kindergarten notebook", kinder, {}],
  ["the built-in Kindergarten notebook, ⭐ off", kinder, { nbLevel: { nbShapesAhead: false } }]];
const MEDIA = [["paper", { bindingMargin: true }], ["paper, no prongs", {}], ["tablet", { bindingMargin: false, nbPageTags: true }]];
let same = 0; const diff = [];
Object.keys(STAGES).forEach((st) => WHO.forEach(([who, kid, e]) => MEDIA.forEach(([md, m]) => ["week12", "week13"].forEach((wk) => {
  const c = () => ctxOf(STAGES[st], Object.assign({ weekNum: wk }, e, m));
  if (build(NEW, kid, c()) === build(OLD, kid, c())) same++; else diff.push(st + " · " + who + " · " + md + " · " + wk);
}))));
ok(!diff.length, "6 deck states (stages 1–3) × 4 notebooks × paper / tablet × 2 weeks: notebook, guide, plan, saved places and warnings byte for byte (" + same + " builds)", diff.slice(0, 4).join(" | "));
// and the run-ahead really is on in those builds (so the comparison means something)
const lvOn = { nbShapesAhead: true };
const runAhead = Object.keys(STAGES).map((st) => NEW._internal.pkCurriculum(other.concat(STAGES[st]), lvOn).shapes.length);
const S13 = SPN.slice(0, 3).flat().length;   // SHAPESUP (2026-12-13): stages 4–5 exist, but a stage-3 kid runs ahead only through stage 3
ok(J(runAhead) === J([4, 4, 4 + FLAT2.length, 4 + FLAT2.length, S13, S13]), "the run-ahead lists stage 1 → 4 shapes, stage 2 → 4 + " + FLAT2.length + ", stage 3 → stages 1–3 (" + S13 + "), never stage 4 or 5", runAhead);
ok(J(NEW._internal.cbCurriculum(other.concat(STAGES["stage 2 (hexagon, oval learning)"]))) === J(OLD._internal.cbCurriculum(other.concat(STAGES["stage 2 (hexagon, oval learning)"]))), "cbCurriculum (the Kindergarten curriculum) is the same object as before");

// ── 4. one source ───────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n4. One source: change SP_STAGES in a sandbox copy → the notebook follows it");
// a copy of the app's list with stage 1 gaining Hexagon, stage 2 losing Kite, and a new stage-2 family
const SP2 = spSrc.replace('["Basic 4",["Circle","Square","Triangle","Rectangle"]]', '["Basic 5",["Circle","Square","Triangle","Rectangle","Hexagon"]]')
  .replace('["Hexagon & oval",["Hexagon","Oval"]]', '["Oval",["Oval"]]').replace('["Parallelogram & kite",["Parallelogram","Kite"]]', '["Parallelogram",["Parallelogram"]]')
  .replace('["Count the sides: 7, 9, 10",["Heptagon","Nonagon","Decagon"]]]}', '["Count the sides: 7, 9, 10",["Heptagon","Nonagon","Decagon"]],["Ring",["Ring"]]]}');
ok(SP2 !== spSrc && (SP2.match(/Hexagon/g) || []).length === 1 && SP2.indexOf('"Ring"') > 0 && SP2.indexOf('"Kite"') < 0, "the sandbox copy differs as meant");
const CH = load(SRC, SP2);
const s1 = (N) => N._internal.pkCurriculum(other.concat(STAGES["stage 1 (basic 4 known)"]), lvOn).shapes;
const s2 = (N) => N._internal.pkCurriculum(other.concat(STAGES["stage 2 (hexagon, oval learning)"]), lvOn).shapes;
ok(J(s1(CH)) === J(["Circle", "Square", "Triangle", "Rectangle", "Hexagon"]) && J(s1(NEW)) === J(BASIC), "stage 1: the run-ahead now includes Hexagon (moved into stage 1 in the copy)", { changed: s1(CH), app: s1(NEW) });
ok(s2(CH).indexOf("Kite") < 0 && s2(CH).indexOf("Ring") > 0 && s2(NEW).indexOf("Kite") > 0 && s2(NEW).indexOf("Ring") < 0, "stage 2: Kite is gone and Ring is there, as in the copy", { changed: s2(CH) });
const b1 = (N) => build(N, kinder, ctxOf(STAGES["stage 1 (basic 4 known)"]));
ok(b1(CH) !== b1(NEW) && b1(NEW) === b1(OLD), "the Kindergarten notebook's build changes with the copy (and the app's own list builds today's)");
const b2 = (N) => build(N, "sam", ctxOf(STAGES["stage 1 (basic 4 known)"], { notebookTheme: "shark", nbLevel: lvOn }));
ok(b2(CH) !== b2(NEW) && b2(NEW) === b2(OLD), "so does the made-up Pre-K-look kid's (⭐ Shapes Path on)");

// ── 5. no app list ──────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n5. No app list (notebooks.js loaded alone)");
const ALONE = load(SRC, null);
let threw = null; try { ALONE.generate(kinder, ctxOf(STAGES["stage 2 (hexagon, oval learning)"])); ALONE.generate("sam", ctxOf(STAGES["stage 3 (cube, sphere learning)"], { notebookTheme: "shark", nbLevel: lvOn })); } catch (e) { threw = e.message; }
ok(!threw, "both notebooks still build", threw);
const drilled = STAGES["stage 2 (hexagon, oval learning)"].map((c) => c.prompt);
ok(J(s2(ALONE)) === J(drilled), "the ⭐ run-ahead lists only the drilled shapes", s2(ALONE));
ok(J(ALONE._internal.pkCurriculum(other, lvOn).shapes) === J(NEW._internal.pkCurriculum(other, lvOn).shapes), "no Shapes deck → the kindergarten starter list, as before");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

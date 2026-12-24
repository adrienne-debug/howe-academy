// 🔷 SHAPESUP — the Shapes Path past solid shapes: stage 4 Shape parts (sides and corners, equal parts, prisms) and stage 5 Lines &
// angles (lines, rays, parallel / perpendicular, angles, triangle kinds, symmetry). Andrew's ask 2026-12-13 ("could be expanded upon
// from the preschool, kindergarten math lane … like with the shapes") and his pick the same day, "Both, one PR each". Made-up kids only.
// Run: node test_shapes_up.js
//   1. index.html: SP_STAGES has 5 stages, the new names in order; SHAPESUP block (SP_GEO + spGeoVis) between mastShapeVis and
//      SHAPE_SIDES; one hook line in mastShapeVis; strands (prisms solid); starterVer 2; no 🔀; nothing written
//   2. drawings: every new name draws a real picture in the drill (not its first letter) and in the notebook (no NO DRAWING), the
//      SVG well formed; the same geometry in both files; every old shape's drill and notebook picture unchanged
//   3. byte for byte: the Pre-K-look and Kindergarten notebooks at shape stages 1–3 are the same as the tree with SHAPESUP taken out
//   4. a stage 4 / 5 kid's notebook prints the new shapes with their drawings
//   5. the fixtures: shapes_up_out.js takes SHAPESUP out of index.html; one of test_drill_pause's fixtures takes it out too
const fs = require("fs"), path = require("path"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
// 📐 SHAPESANG (2026-12-24) added stage 6 after these two: it is taken out here, so this file still checks stages 4 and 5 as they were built (test_shapes_ang.js checks stage 6)
const HTML = require("./test_fixtures/shapes_ang_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const NEWN = ["Side", "Corner", "Halves", "Thirds", "Fourths", "Rectangular prism", "Triangular prism", "Line", "Line segment", "Ray", "Parallel lines", "Perpendicular lines",
  "Right angle", "Acute angle", "Obtuse angle", "Right triangle", "Equilateral triangle", "Isosceles triangle", "Scalene triangle", "Line of symmetry"];

// ── 1. index.html ──
console.log("\n1. index.html");
const spSrc = HTML.slice(HTML.indexOf("const SP_STAGES=["), HTML.indexOf("function _spDecks(){"));
const SP = new Function(spSrc + "; return SP_STAGES;")();
ok(J(SP.map((s) => [s.n, s.label])) === J([[1, "Basic shapes"], [2, "More flat shapes"], [3, "Solid shapes"], [4, "Shape parts"], [5, "Lines & angles"]]), "SP_STAGES: 5 stages, the two new ones last");
const flat = (st) => st.fams.reduce((a, f) => a.concat(f[1]), []);
ok(J(flat(SP[3]).concat(flat(SP[4]))) === J(NEWN), "stages 4 and 5 hold the 20 new names, in order");
ok(J(SP.slice(0, 3).map((s) => flat(s).length)) === J([4, 17, 5]), "stages 1–3 unchanged (4 + 17 + 5)");
const A = "// SHAPESUP_START", B = "// SHAPESUP_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("function mastShapeVis(") && HTML.indexOf(B) < HTML.indexOf("// SHAPE_SIDES_START"), "one SHAPESUP block, between mastShapeVis and SHAPE_SIDES (so every slice of the drill picture carries it)");
ok(/2026-12-13/.test(blk) && /Both, one PR each/.test(blk) && /NOTES_app_blocks\.md § SHAPESUP/.test(blk), "its header: the dated ask and pick, the notes pointer");
ok(!FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "no Firebase or storage, no kid or family name; no 🔀 in index.html");
ok(once(HTML, '  if(typeof spGeoVis==="function"){ const g=spGeoVis(name,px); if(g) return g; }   // SHAPESUP'), "one hook line in mastShapeVis, after every old picture");
ok(/shapes_path:\(\)=>\(\{ id:"shapes_path", starter:"shapes_path", starterVer:2,/.test(HTML), "the starter unit is starterVer 2, so a family's copy is offered ＋ Add the new stages (Mom's tap)");
ok(/\(st\.label==="Solid shapes"\|\|fam==="Prisms"\)\?"solid":"flat"/.test(HTML), "strands: the Prisms family is solid; the rest of stages 4–5 flat");

// ── 2. drawings ──
console.log("\n2. Drawings");
const vs = HTML.indexOf("function mastShapeVis("), ve = HTML.indexOf("// SHAPE_SIDES_START");
const ps = HTML.indexOf("function mastShapePoly("), pe = HTML.indexOf("let mastSides=");
const vis = new Function(HTML.slice(vs, ve) + "\n" + HTML.slice(ps, pe) + "\nreturn mastShapeVis;")();
// "before" = this tree with SHAPESUP taken out (index.html by its fixture, notebooks.js by its block and one line), never git
const OLDHTML = require("./test_fixtures/shapes_up_out.js").out(HTML);
const HOOK = '    var geo = juGeoShape(s, A, stroke);   // SHAPESUP: stages 4 and 5 of the Shapes Path (parts, lines, angles); null for every other name\n    if (geo) body = geo;\n    else if (s === "circle"';
const OLDSRC = SRC.slice(0, SRC.indexOf("  // SHAPESUP_START")) + SRC.slice(SRC.indexOf("  // SHAPESUP_END\n") + "  // SHAPESUP_END\n".length).replace(HOOK, '    if (s === "circle"');
const visOld = (() => { const M = OLDHTML; try { return new Function(M.slice(M.indexOf("function mastShapeVis("), M.indexOf("// SHAPE_SIDES_START")) + "\n" + M.slice(M.indexOf("function mastShapePoly("), M.indexOf("let mastSides=")) + "\nreturn mastShapeVis;")(); } catch (e) { return null; } })();
const wellFormed = (s) => /^<svg[^>]*>[\s\S]*<\/svg>$/.test(s) && (s.match(/<(polygon|polyline|circle|path|line|rect|ellipse)\b[^>]*\/>/g) || []).length === (s.match(/<(polygon|polyline|circle|path|line|rect|ellipse)\b/g) || []).length && !/NaN|undefined/.test(s);
ok(NEWN.every((n) => vis(n, 60) !== n.charAt(0) && wellFormed(vis(n, 60))), "drill: every new name draws a real, well-formed picture", NEWN.filter((n) => vis(n, 60) === n.charAt(0) || !wellFormed(vis(n, 60))));
const OLDN = SP.slice(0, 3).reduce((a, s) => a.concat(flat(s)), []);
ok(!visOld || OLDN.every((n) => [26, 54, 210].every((px) => vis(n, px) === visOld(n, px))), "drill: every old shape's picture is the same as before SHAPESUP, at every size");
global.window = {};
eval(SRC);
const NB = window.HoweNotebooks;
ok(NEWN.every((n) => !/NO DRAWING/.test(NB.juSvgShape(n)) && wellFormed(NB.juSvgShape(n)) && !/NO DRAWING/.test(NB.juSvgShape(n.toLowerCase()))), "notebook: every new name has a drawing (any letter case)", NEWN.filter((n) => /NO DRAWING/.test(NB.juSvgShape(n))));
const NA = "  // SHAPESUP_START", NB_ = "  // SHAPESUP_END\n";
const nblk = SRC.slice(SRC.indexOf(NA), SRC.indexOf(NB_) + NB_.length);
ok(once(SRC, NA) && once(SRC, NB_) && /2026-12-13/.test(nblk) && !FB.test(nblk) && !NAMES.test(nblk), "notebooks.js: one SHAPESUP block, dated, no Firebase, no names");
const geoOf = (s, re) => JSON.parse(re.exec(s)[1].replace(/\s+/g, " "));
ok(J(geoOf(nblk, /var JU_GEO = (\{[\s\S]*?\n  \});/)) === J(geoOf(blk, /const SP_GEO=(\{[\s\S]*?\n\});/)), "the same geometry in the drill (SP_GEO) and the notebook (JU_GEO)");
const OLDNB = (() => { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(OLDSRC, c); return c.window.HoweNotebooks; })();
const opts = [undefined, { size: 40 }, { fill: "#fde68a", dashed: false }, { stroke: "#111", size: 120 }];
ok(OLDN.concat(["round", "ball", "rhombus", "7gon", "Blob"]).every((n) => opts.every((o) => NB.juSvgShape(n, o) === OLDNB.juSvgShape(n, o))), "notebook: every old shape (and an unknown one) draws byte for byte as before SHAPESUP");

// ── 3. byte for byte ──
console.log("\n3. Byte for byte at shape stages 1–3");
const spOld = OLDHTML;
const spOldSrc = spOld.slice(spOld.indexOf("const SP_STAGES=["), spOld.indexOf("function _spDecks(){"));
function load(src, sp) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(sp, c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC, spSrc), OLD = load(OLDSRC, spOldSrc);
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const card = (subject, prompt, status, tier) => ({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 });
const other = [].concat(["A", "B", "C"].map((l) => card("Letters", l, "active", "monthly")), ["1", "2", "3"].map((n) => card("Numbers", n, "active", "monthly")));
const Kn = (s) => card("Shapes", s, "active", "monthly"), Ln = (s) => card("Shapes", s, "introduction", "daily");
const [S1, S2, S3, S4, S5] = SP.map(flat);
const STAGES = { s1: [Ln(S1[0]), Ln(S1[1])], s2: S1.map(Kn).concat([Ln(S2[0]), Ln(S2[1])]), s3: S1.concat(S2).map(Kn).concat([Ln(S3[0])]), s3all: S1.concat(S2, S3).map(Kn) };
const DATES = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const ctxOf = (shapes, extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30–Dec 4, 2026", weekData: { dates: DATES, tasks: [] },
  masteryItems: other.concat(shapes), reviewCap: 2, extraPages: {}, letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const WHO = [["sam", { notebookTheme: "shark", nbLevel: { nbShapesAhead: true } }], ["pip", { notebookTheme: "dino" }], [kinder, {}], [preK, {}]];
let same = 0; const diff = [];
Object.keys(STAGES).forEach((st) => WHO.forEach(([kid, e]) => ["week12", "week13"].forEach((wk) => [{}, { nbPageTags: true }].forEach((m) => {
  const c = ctxOf(STAGES[st], Object.assign({ weekNum: wk }, e, m));
  if (J(NEW.generate(kid, JSON.parse(J(c)))) === J(OLD.generate(kid, JSON.parse(J(c))))) same++; else diff.push(st + " " + kid + " " + wk);
}))));
ok(!diff.length && same === 64, "shape stages 1–3 × 4 notebooks × 2 weeks × paper / tablet: byte for byte with the tree before SHAPESUP (notebooks.js and the 3-stage list) (" + same + ")", diff.slice(0, 4));

// ── 4. a stage 4 / 5 kid ──
console.log("\n4. A kid on stage 4 or 5");
const all = S1.concat(S2, S3).map(Kn);
[[4, all.concat([Ln(S4[0]), Ln(S4[1])]), S4], [5, all.concat(S4.map(Kn), [Ln(S5[0]), Ln(S5[1])]), S5]].forEach(([n, items, names]) => {
  const r = NEW.generate(kinder, ctxOf(items)), cur = NEW._internal.pkCurriculum(items, { nbShapesAhead: true });
  ok(names.every((nm) => cur.shapes.indexOf(nm) >= 0) && (n === 5 || !S5.some((nm) => cur.shapes.indexOf(nm) >= 0)), "stage " + n + ": the ⭐ run-ahead lists the stage's shapes" + (n === 4 ? ", never stage 5's" : ""), cur.shapes.slice(-14));
  ok(!/NO DRAWING/.test(r.student) && !(r.warnings || []).some((w) => /drawing/i.test(w)), "stage " + n + ": the Kindergarten notebook builds with no ‘no drawing’ box or warning");
});

// ── 5. the fixture ──
console.log("\n5. The fixture");
ok(!/SHAPESUP|spGeoVis|SP_GEO|Lines & angles/.test(OLDHTML) && /starterVer:1,\n    title:"Shapes Path"/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/shapes_up_out.js takes every SHAPESUP change out (no trace left)");
ok(!/SHAPESUP|juGeoShape|JU_GEO/.test(OLDSRC) && once(SRC, HOOK), "notebooks.js before = without the block and its one hook");
// test_drill_pause.js rebuilds "the app before" through a chain of fixtures. SHAPESUP must be taken out by one of them: its own
// shapes_up_out.js, or a later fixture that took it in (nb_combo_out.js, the combined notebook merge of 2026-12-13). Where in the
// chain does not matter (2026-12-13: NBTDATE's nb_datenow_out.js went innermost, which broke the old "innermost" check).
const DP_FIX = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();   // CONTROLCHAIN (2026-12-15): the chain lives there now
ok(DP_FIX.some((f) => fs.existsSync(path.join(__dirname, "test_fixtures", f)) && /SHAPESUP/.test(fs.readFileSync(path.join(__dirname, "test_fixtures", f), "utf8"))),
  "test_drill_pause.js takes SHAPESUP out through one of its fixtures", DP_FIX.slice(-4));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

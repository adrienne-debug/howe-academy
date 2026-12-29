// 📐 GEOM78 — Geometry for 7th–8th grade: the Shapes Path gets stages 11–20 (parts of a circle and missing angles as the
// catch-up, then angle pairs, circles and pi, slices of solids, flips / turns / slides, similar shapes, parallel lines, the
// Pythagorean theorem, the volume of cylinders, cones and spheres); the weekly Lines and angles page prints a box for each new
// kind, and a Formula card page prints the formulas the child holds a card for.
// Adrienne 2026-12-28, the 7th–8th readiness list, piece 3 (done the way 3rd–4th and 5th–6th were, lower-level holes filled
// too); her rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is on and feeds the drill).
// Made-up cards only.
// Run: node test_geom78.js
//   1. index.html: one GEOM78 block, dated, right after GEOVOL's; it writes nothing and edits no other line
//   2. the Shapes Path record: ten stages after Stage 10; every card and stage that was there is the same; every back with a
//      number worked out again here from the numbers in its question
//   3. the nineteen new names each have a drawing; every older name is drawn as before
//   4. a family that already has the path: ＋ Add the new stages writes the record only; a kid keeps stage and cards; a new kid
//      joins at a new stage with targeted writes
//   5. the notebooks: a box for each new kind, never past the cards; the Formula card; every page that printed before is the same
//   6. the fixture: test_fixtures/geom78_out.js takes GEOM78 out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = require("./test_fixtures/miss_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // 🔁 MISSBACK (2026-12-27) asks the page's kinds by name: taken out first, as test_geo_vol.js does
const FIX = require("./test_fixtures/geom78_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const ANG = ["angPt", "angHead", "angLine", "angDeg", "angProtractor", "angTurn", "angDraw", "spAngVis"].map(fnSrc).join("\n");   // spAngVis lives after the registry; the app hoists it
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: o.md || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, bank: o.bank || {}, dry: !!o.dry };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function confirm(){ return true; }
    let masteryKid="kida"; const MAST_BANK_MAP=G.bank; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${ANG}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaPlanAttach, uaApplyAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, suPlan, suPending, _ustStagesWithCards, meaVis, meaPic, spAngVis,
      gy8: (typeof GY8_STAGES !== "undefined") ? { GY8_STAGES, gy8Shape } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const flat = (u) => [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c))));

console.log("\n1. index.html");
const A = "// GEOM78_START", B = "// GEOM78_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// CHANCEDATA_END\n" + A) > HTML.indexOf("// GEOVOL_END\n") && HTML.indexOf("// GEOVOL_END\n") > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one GEOM78 block, after GEOVOL's and the chance and data block that follows it since the combine (inside STARTER_UNITS)");
ok(/2026-12-28/.test(blk) && /NOTES_app_blocks\.md § GEOM78/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## GEOM78\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")) && /\n## NB_GEOM78\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "both notes files have their section");
ok(HTML.replace(blk, "") === OLDHTML && !/GEOM78|GY8_/.test(OLDHTML), "the block is the only change to index.html: no other line is edited");
const w = boot(HTML), old = boot(OLDHTML), K = w.gy8;
const sp = w.STARTER_UNITS.shapes_path(), sp0 = old.STARTER_UNITS.shapes_path();

console.log("\n2. The Shapes Path");
const sc = flat(sp), sc0 = flat(sp0), mine = sc.filter(c => c.stage > 10).sort((a, b) => a.order - b.order), ss = n => mine.filter(c => c.stage === n), q = n => ss(n).filter(c => c.deck === "Shape Families");
const LABELS = [[11, "Parts of a circle"], [12, "Missing angles"], [13, "Angle pairs"], [14, "Circles and pi"], [15, "Slices of solids"], [16, "Flips, turns and slides"], [17, "Similar shapes"], [18, "Parallel lines and angles"], [19, "The Pythagorean theorem"], [20, "Volume of cylinders, cones and spheres"]];
ok(sp.id === "shapes_path" && sp.starterVer === 5 && sp0.starterVer === 4 && sp.title === sp0.title && sp.desc.indexOf(sp0.desc) === 0 && /7th and 8th grade/.test(sp.desc.slice(sp0.desc.length)), "the same unit, starterVer 5; its description goes on to say what is new");
ok(J(sp.stages.slice(0, sp0.stages.length)) === J(sp0.stages) && sp0.stages.length === 10 && J(sp.stages.slice(10)) === J(LABELS.map(r => ({ n: r[0], label: r[1], weeklyFrom: 0 }))), "ten stages after Stage 10; the ten that were there are unchanged");
ok(J(sc.filter(c => c.stage <= 10).sort((a, b) => a.order - b.order)) === J(sc0.slice().sort((a, b) => a.order - b.order)) && J(sp.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J(sp0.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) && sp.decks.length === 2, "every card that was there is the same card (name, back, family, stage, order); the same two decks");
ok(mine.every((c, i) => c.order === sc0.length + 1 + i) && mine.every(c => c.name && c.family) && mine.filter(c => c.deck === "Shape Families").every(c => c.def && String(c.def).length <= 34), "the new cards are numbered after the ones that were there; each question has a short back");
ok(J(LABELS.map(r => ss(r[0]).length)) === J([17, 15, 22, 21, 15, 19, 20, 17, 22, 15]) && mine.length === 183, "cards per stage: 17, 15, 22, 21, 15, 19, 20, 17, 22, 15 (183)", LABELS.map(r => ss(r[0]).length));
const NAMES = [[11, "Center"], [11, "Radius"], [11, "Diameter"], [11, "Chord"], [11, "Circumference"], [13, "Complementary angles"], [13, "Supplementary angles"], [13, "Vertical angles"], [13, "Adjacent angles"], [15, "Cross section"], [16, "Translation"], [16, "Reflection"], [16, "Rotation"],
  [17, "Dilation"], [18, "Transversal"], [18, "Corresponding angles"], [18, "Alternate interior angles"], [19, "Hypotenuse"], [19, "Legs of a right triangle"]];
ok(J(mine.filter(c => c.deck === "Shapes").map(c => [c.stage, c.name])) === J(NAMES) && mine.filter(c => c.deck === "Shapes").every(c => c.def === undefined), "nineteen new names in the Shapes deck (a picture card has no back)");
const FORMULAS = ["circumference of a circle", "area of a circle", "Pythagorean theorem", "volume of a cylinder", "volume of a cone", "volume of a sphere"];
ok(new Set(sc.map(c => c.deck + "\u0001" + c.name)).size === sc.length && new Set(sc.map(c => c.name.toLowerCase())).size === sc.length && mine.every(c => !/[.$#\[\]\/]/.test(c.name)) && J(mine.filter(c => c.deck === "Shape Families" && !/\?$/.test(c.name)).map(c => c.name)) === J(FORMULAS),
  "names unique and legal keys (no '.', so a decimal is only on a back); every card is a question but the six formula cards", mine.filter(c => /[.$#\[\]\/]/.test(c.name)).map(c => c.name));
ok(mine.every(c => !/π/.test(c.name)) && mine.filter(c => /^Leave pi in the answer: /.test(c.name)).every(c => /^\d+π (units|square units|cubic units)$/.test(c.def)) && mine.filter(c => /^Use pi to two decimal places: /.test(c.name)).every(c => /^\d+(\.\d{1,2})? (units|square units|cubic units)$/.test(c.def)), "pi is the word on a front and π on a back; a 'leave pi' back is a whole number of π, a 'use pi' back has two decimal places at most");
// every back with a number, worked out again here from the question's own numbers
const N = (s) => (s.match(/-?\d+/g) || []).map(Number), dg = n => n + " degrees", un = n => n + (n === 1 ? " unit" : " units"), r2 = x => String(Math.round(x * 100) / 100);
const WORK = [
  [/^A circle has a radius of (\d+) units?: how long is its diameter\?$/, m => un(2 * m[1])], [/^A circle has a diameter of (\d+) units?: how long is its radius\?$/, m => un(m[1] / 2)],
  [/^Two angles make a straight line and one is (\d+) degrees/, m => dg(180 - m[1])], [/^Two angles make a right angle and one is (\d+) degrees/, m => dg(90 - m[1])],
  [/^Three angles go all the way around a point and two are (\d+) and (\d+) degrees/, m => dg(360 - m[1] - m[2])], [/^A quadrilateral has angles of (\d+), (\d+) and (\d+) degrees/, m => dg(360 - m[1] - m[2] - m[3])],
  [/^An isosceles triangle has a top angle of (\d+) degrees/, m => dg((180 - m[1]) / 2)], [/^A right triangle has one angle of (\d+) degrees/, m => dg(90 - m[1])],
  [/^What is the complement of a (\d+) degree angle\?$/, m => dg(90 - m[1])], [/^What is the supplement of a (\d+) degree angle\?$/, m => dg(180 - m[1])],
  [/^Two lines cross and one angle is (\d+) degrees: how big is the angle across from it\?$/, m => dg(+m[1])], [/^Two lines cross and one angle is (\d+) degrees: how big is the angle next to it\?$/, m => dg(180 - m[1])],
  [/^Leave pi in the answer: what is the circumference of a circle with a diameter of (\d+) units?\?$/, m => m[1] + "π units"], [/^Leave pi in the answer: what is the circumference of a circle with a radius of (\d+) units?\?$/, m => (2 * m[1]) + "π units"],
  [/^Use pi to two decimal places: what is the circumference of a circle with a diameter of (\d+) units?\?$/, m => r2(3.14 * m[1]) + " units"],
  [/^Leave pi in the answer: what is the area of a circle with a radius of (\d+) units?\?$/, m => (m[1] * m[1]) + "π square units"], [/^Leave pi in the answer: what is the area of a circle with a diameter of (\d+) units?\?$/, m => (m[1] * m[1] / 4) + "π square units"],
  [/^Use pi to two decimal places: what is the area of a circle with a radius of (\d+) units?\?$/, m => r2(3.14 * m[1] * m[1]) + " square units"],
  [/^A circle has a circumference of (\d+) pi units: what is its diameter\?$/, m => un(+m[1])], [/^A circle has an area of (\d+) pi square units: what is its radius\?$/, m => un(Math.sqrt(m[1]))],
  [/^Leave pi in the answer: what is the area of half a circle with a radius of (\d+) units\?$/, m => (m[1] * m[1] / 2) + "π square units"],
  [/^The point \((-?\d+), (-?\d+)\) slides (\d+) (right|left) and (\d+) (up|down): where does it land\?$/, m => "(" + (+m[1] + (m[4] === "right" ? 1 : -1) * m[3]) + ", " + (+m[2] + (m[6] === "up" ? 1 : -1) * m[5]) + ")"],
  [/^The point \((-?\d+), (-?\d+)\) is flipped over the (x|y)-axis: where does it land\?$/, m => m[3] === "x" ? "(" + (+m[1]) + ", " + (-m[2]) + ")" : "(" + (-m[1]) + ", " + (+m[2]) + ")"],
  [/^The point \((-?\d+), (-?\d+)\) makes a half turn about \(0, 0\)/, m => "(" + (-m[1]) + ", " + (-m[2]) + ")"],
  [/^The point \((-?\d+), (-?\d+)\) makes a quarter turn counterclockwise about \(0, 0\)/, m => "(" + (-m[2]) + ", " + (+m[1]) + ")"], [/^The point \((-?\d+), (-?\d+)\) makes a quarter turn clockwise about \(0, 0\)/, m => "(" + (+m[2]) + ", " + (-m[1]) + ")"],
  [/^A side of (\d+) units? is dilated by a scale factor of (\d+): how long is the new side\?$/, m => un(m[1] * m[2])], [/^A side of (\d+) units is dilated by a scale factor of one half/, m => un(m[1] / 2)],
  [/^A triangle with sides of (\d+), (\d+) and (\d+) units is dilated by a scale factor of (\d+)/, m => (m[1] * m[4]) + ", " + (m[2] * m[4]) + " and " + (m[3] * m[4]) + " units"],
  [/^A side grows from (\d+) units? to (\d+) units in a dilation/, m => String(m[2] / m[1])], [/^Two similar triangles: sides of (\d+) and (\d+) units on the small one match sides of (\d+) and how many/, m => un(m[2] * m[3] / m[1])],
  [/^The point \((\d+), (\d+)\) is dilated from \(0, 0\) by a scale factor of (\d+)/, m => "(" + (m[1] * m[3]) + ", " + (m[2] * m[3]) + ")"], [/^A shape is dilated by a scale factor of (\d+): how many times as big is its area\?$/, m => (m[1] * m[1]) + " times"],
  [/one angle is (\d+) degrees: how big is its (corresponding|alternate interior) angle\?$/, m => dg(+m[1])], [/one inside angle is (\d+) degrees: how big is the inside angle on the same side\?$/, m => dg(180 - m[1])],
  [/^A triangle has inside angles of (\d+) and (\d+) degrees: how big is the outside angle/, m => dg(+m[1] + +m[2])],
  [/^A right triangle has legs of (\d+) and (\d+) units: how long is the hypotenuse\?$/, m => un(Math.sqrt(m[1] * m[1] + m[2] * m[2]))], [/^A right triangle has a hypotenuse of (\d+) units and one leg of (\d+) units/, m => un(Math.sqrt(m[1] * m[1] - m[2] * m[2]))],
  [/^Is a triangle with sides of (\d+), (\d+) and (\d+) units a right triangle\?$/, m => { const a = m[1] * m[1], b = m[2] * m[2], c = m[3] * m[3]; return (a + b === c ? "Yes: " + a + " + " + b + " = " + c : "No: " + a + " + " + b + " is not " + c); }],
  [/^The foot of a ladder is (\d+) feet from a wall and its top is (\d+) feet up the wall/, m => Math.sqrt(m[1] * m[1] + m[2] * m[2]) + " feet"],
  [/^How far apart are the points \((\d+), (\d+)\) and \((\d+), (\d+)\)\?$/, m => un(Math.sqrt((m[3] - m[1]) ** 2 + (m[4] - m[2]) ** 2))], [/^A rectangle is (\d+) units by (\d+) units: how long is its diagonal\?$/, m => un(Math.sqrt(m[1] * m[1] + m[2] * m[2]))],
  [/^Leave pi in the answer: what is the volume of a cylinder with a radius of (\d+) units? and a height of (\d+) units?\?$/, m => (m[1] * m[1] * m[2]) + "π cubic units"], [/^Use pi to two decimal places: what is the volume of a cylinder with a radius of (\d+) units? and a height of (\d+) units?\?$/, m => r2(3.14 * m[1] * m[1] * m[2]) + " cubic units"],
  [/^Leave pi in the answer: what is the volume of a cone with a radius of (\d+) units? and a height of (\d+) units?\?$/, m => (m[1] * m[1] * m[2] / 3) + "π cubic units"], [/^Leave pi in the answer: what is the volume of a sphere with a radius of (\d+) units?\?$/, m => (4 * m[1] ** 3 / 3) + "π cubic units"],
  [/^A cylinder has a volume of (\d+) pi cubic units: what is the volume of a cone with the same base and height\?$/, m => (m[1] / 3) + "π cubic units"]];
const FIXED = { "Two angles are supplementary and one is twice as big as the other: how big is the smaller one?": "60 degrees", "What do we call two angles that add up to 90 degrees?": "Complementary angles", "What do we call two angles that add up to 180 degrees?": "Supplementary angles",
  "How many times as long as the radius is the diameter?": "2 times", "A scale factor is less than 1: does the shape get bigger or smaller?": "Smaller", "Which holds more, a sphere with a radius of 3 units or a cylinder with a radius of 3 units and a height of 3 units?": "The sphere" };
{ const got = mine.filter(c => c.deck === "Shape Families" && /\d/.test(c.name)).map(c => { const r = WORK.find(x => x[0].test(c.name)); return [c.name, c.def, r ? r[1](r[0].exec(c.name)) : (FIXED[c.name] || null)]; });
  ok(got.length >= 100 && got.every(g => g[2] !== null && g[1] === g[2] && !/NaN|undefined|Infinity/.test(g[1])), "every back with a number in its question (" + got.length + ") is worked out again from that question's own numbers", got.filter(g => g[1] !== g[2]));
  ok(got.filter(g => /hypotenuse|other leg|diagonal|far apart|ladder/.test(g[0])).every(g => /^\d+ (units|feet)$/.test(g[1])) && got.filter(g => /cone|sphere/.test(g[0]) && /^Leave/.test(g[0])).every(g => /^\d+π/.test(g[1])), "Pythagorean cards come out to whole numbers; cone and sphere volumes to a whole number of π"); }
{ const sph = 4 * 27 / 3, cylv = 9 * 3; ok(sph === 36 && cylv === 27 && sph > cylv && q(20).find(c => /^Which holds more/.test(c.name)).def === "The sphere", "the sphere of radius 3 (36π) does hold more than the cylinder of radius 3 and height 3 (27π)"); }
ok(q(15).filter(c => / is sliced /.test(c.name) && /what shape is the slice\?$/.test(c.name)).length === 10 && q(15).filter(c => /what shape is the slice\?$/.test(c.name)).every(c => /^A (square|circle|rectangle|triangle)$/.test(c.def)), "slices: each of the eleven cuts names a flat shape");
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "shapes_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO) && J(old.UA_ATTACH) === J(w.UA_ATTACH), "every other starter unit, every How-to and every hook-up row are unchanged");
ok(!sp.gradeStart && !sp.flowAfter && J(Object.keys(sp).sort()) === J(Object.keys(sp0).sort()), "the record gets no grade start and no unit-path step here (the shared 7th–8th tables belong to the readiness thread)");

console.log("\n3. The pictures");
ok(NAMES.every(r => { const v = w.spAngVis(r[1], 120); return /^<svg width="120"/.test(v) && !/NaN|undefined/.test(v) && v !== w.spAngVis("Protractor", 120); }) && new Set(NAMES.map(r => w.spAngVis(r[1], 120))).size === NAMES.length, "each new name has its own drawing in the drill");
ok(sc0.every(c => w.spAngVis(c.name, 90) === old.spAngVis(c.name, 90)) && K.gy8Shape("Circle", {}) === null && K.gy8Shape("Quadrilateral", {}) === null && K.gy8Shape(null, {}) === null, "every older name is drawn exactly as before; any other name is not this block's");
ok(NAMES.every(r => !/<text/.test(w.spAngVis(r[1], 120))), "no drawing has a word or a number on it (the front never shows the answer)");

console.log("\n4. Families and kids");
{ const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/shapes_path\/(kidStage|enrolled)\/kid[ab])$/;
  const x = boot(HTML), us = x.STARTER_UNITS.shapes_path(); x.G.unitStudies.shapes_path = us; const md = x.G.masteryData;
  x.unitStageFormOpen("shapes_path", "kida"); x.unitStageFormSet("stage", "13"); x.unitStageEnroll();
  const ma = md.kida || [];
  ok(ma.some(i => i.subject === "Shapes" && i.prompt === "Complementary angles") && ma.some(i => i.subject === "Shape Families" && i.answer && ss(13).some(c => c.name === i.prompt)) && ma.every(i => ss(13).some(c => c.name === i.prompt)) && us.kidStage.kida.stage === 13 && x.G.writes.length > 0 && x.G.writes.every(z => WR.test(z[1])),
    "a 7th grader joins at Stage 13: a picture card and question cards start learning, each question with its back; targeted writes only", [ma.map(i => i.subject + ":" + i.prompt), x.G.writes.map(z => z[1]).filter(p => !WR.test(p))]);
  x.G.writes.length = 0;
  x.unitStageFormOpen("shapes_path", "kidb"); x.unitStageFormSet("stage", "20"); x.unitStageEnroll();
  const mb = md.kidb || [];
  ok(mb.length > 0 && mb.every(i => i.subject === "Shape Families" && ss(20).some(c => c.name === i.prompt && c.def === i.answer)) && x.G.writes.every(z => WR.test(z[1])), "an 8th grader joins at Stage 20 (no picture card there): formula cards with their backs; targeted writes only", mb.map(i => i.prompt + " → " + i.answer));
  const dry = boot(HTML, { dry: true }); dry.G.unitStudies.shapes_path = dry.STARTER_UNITS.shapes_path(); dry.unitStageFormOpen("shapes_path", "kida"); dry.unitStageFormSet("stage", "13"); dry.unitStageEnroll();
  ok(dry.G.writes.length === 0, "?dryrun=1: joining writes nothing");
}
{ const o = boot(HTML), cs = JSON.parse(J(sp0)); cs.kidStage = { lincoln: { stage: 9, knows: "", subject: "", map: "", ts: 5 } }; cs.enrolled = { lincoln: true }; o.G.unitStudies.shapes_path = cs;
  const had = sc0.filter(c => c.stage >= 7 && c.stage <= 9);
  o.G.masteryData.lincoln = had.map((c, i) => ({ id: "l_" + i, subject: c.deck, prompt: c.name, answer: c.def, status: "active" }));
  o.G.masteryData.lincoln_custom_items = had.map(c => ({ cat: c.deck, name: c.name }));
  const before = J(o.unitStageStatus(cs, "lincoln")), md0 = J(o.G.masteryData), ps = o.suPending(cs), PS = o.suPlan("shapes_path", 1);
  ok(ps && ps.cards === 183 && ps.stages === 10, "a family's copy shows ＋ Add the new stages: 183 cards, 10 stages", ps);
  ok(PS.ok && PS.writes.every(z => /^unitStudies\/shapes_path\//.test(z.path)) && !PS.writes.some(z => /kidStage|enrolled|mastery/.test(z.path)), "Mom's tap writes the unit's record only — nothing under mastery/, no kid's stage", PS.writes.map(z => z.path).filter(p => !/cards\//.test(p)));
  PS.writes.forEach(z => { const ks = z.path.split("/").slice(2); let t = cs; ks.slice(0, -1).forEach((k, i) => { if (t[k] == null) t[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; t = t[k]; }); t[ks[ks.length - 1]] = z.value; });
  ok(J(o.unitStageStatus(cs, "lincoln")) === before && cs.kidStage.lincoln.stage === 9 && J(o.G.masteryData) === md0 && o.suPending(cs) === null && J(o._ustStagesWithCards(cs).map(s => s.n)) === J(sp.stages.map(s => s.n)), "after the tap a child on Stage 9 has the same stage, cards and count; the copy has all 20 stages");
}

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_GEOM78_START"), END = "  // NB_GEOM78_END\n", e = NBSRC.indexOf(END), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_GEOM78_START") && NBSRC.indexOf("  // NB_CHANCEDATA_END\n  // NB_GEOM78_START") > NBSRC.indexOf("  // FIRSTFILL_END\n") && NBSRC.indexOf("  // FIRSTFILL_END\n") > NBSRC.indexOf("  // NB_GEOVOL_END") && /2026-12-28/.test(nblk) && /NOTES_notebook_hub_blocks\.md § NB_GEOM78/.test(nblk) && !FB.test(nblk), "notebooks.js: one NB_GEOM78 block after the pages it joins (NB_GEOVOL, FIRSTFILL), dated, writes nothing");
  ok(NBSRC.slice(0, a) + NBSRC.slice(e + END.length) === OLDNB, "the block is the only change to notebooks.js: no other line is edited");
  const draw = (s) => { const i = s.indexOf("// GY8DRAW_START"), j = s.indexOf("// GY8DRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// GY8DRAW_START") && once(NBSRC, "// GY8DRAW_START"), "the nineteen drawings are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay|LIBREAD|READFLOW|rfListen|v34[A-Z]|NBLADREAD3|🎚 Pace|nbLevelGrade|nbSetupRowHtml/.test(nblk) && !/READFLOW|rfListen|v34[A-Z]|🎚 Pace/.test(blk), "the blocks keep clear of the words older tests look for");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const pageOf = (h, title) => { const i = h.search(new RegExp('<div class="page-label">(?:\\S+ )?' + title)); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const boxes = (pg, cls) => pg.split('<div class="' + cls + '"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const C = (deck, p, s, ans) => ({ subject: deck, prompt: p, status: s || "introduction", answer: ans });
  const sof = (ns, learn) => mine.filter(c => ns.indexOf(c.stage) >= 0).map(c => C(c.deck, c.name, c.stage === learn ? "introduction" : "active", c.def));
  const L78 = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78", pageTurns: null };
  const gen = (items, wk, ex) => NB.generate("zed", ctx("zed", items, ex || L78, wk));
  const ln = (items, wk, ex) => pageOf(gen(items, wk, ex).student, "Lines and Angles"), fc = (items, wk, ex) => pageOf(gen(items, wk, ex).student, "Formula Card");
  const mineBoxes = (pg) => boxes(pg, "ou-box").map(b => b.split("🔎 Find it around you")[0].trim());   // FIRSTFILL's two boxes follow the page's own
  const WEEKS = ["week14", "week15", "week16", "week17", "week18", "week19", "week20", "week21"];
  const lkind = (b) => /part of the circle|trace around a cup/.test(b) ? "cir" : /find each missing angle/.test(b) ? "mis" : /pair of angles|find each angle\. Say how you know|shows (COMPLEMENTARY|SUPPLEMENTARY|VERTICAL|ADJACENT) angles/.test(b) ? "apr"
    : /of each circle\. Leave π|find 3 round things/.test(b) ? "pic" : /sliced with one straight cut|slice it for real/.test(b) ? "slc" : /where each point lands|math word for the move|Write its new corners/.test(b) ? "mov"
    : /rectangles are similar|scale factor of 2: every side|write YES or NO\. For each NO/.test(b) ? "sim" : /transversal|outside angle|parallel lines/.test(b) ? "ptl" : /right triangle|corner-to-corner/.test(b) ? "pyt" : /volume of each solid|find a can in the kitchen/.test(b) ? "v3" : "old";
  const KIND = [[11, "cir"], [12, "mis"], [13, "apr"], [14, "pic"], [15, "slc"], [16, "mov"], [17, "sim"], [18, "ptl"], [19, "pyt"], [20, "v3"]];
  ok(KIND.every(([n, k]) => WEEKS.every(wk => { const bx = mineBoxes(ln(sof([n], n), wk)); return bx.length === 2 && bx.every(b => lkind(b) === k); })), "a kid with one new stage's cards: a Lines and angles page of that one kind (its two pages), eight weeks running — never another kind", KIND.map(([n, k]) => [k, mineBoxes(ln(sof([n], n), "week16")).map(lkind)]));
  ok(KIND.every(([n, k], i) => WEEKS.every(wk => { const upto = KIND.slice(0, i + 1).map(z => z[0]), bx = mineBoxes(ln(sof(upto, n), wk)), allowed = KIND.slice(0, i + 1).map(z => z[1]); return bx.length >= 2 && bx.length <= 3 && lkind(bx[0]) === k && bx.every(b => allowed.indexOf(lkind(b)) >= 0); })), "stage by stage: the kind being learned first, never a kind from a later stage, three boxes at most");
  ok(KIND.every(([n]) => WEEKS.every(wk => { const pg = ln(sof([n], 0), wk); return pg && !/NaN|undefined|null|Infinity/.test(text(pg)) && !/NaN|undefined|Infinity/.test(pg.replace(/<text[^>]*>[^<]*<\/text>/g, "")); })), "no box prints NaN, undefined or null, any week (nor does a drawing)");
  // never past the cards
  { const all = (items) => WEEKS.map(wk => mineBoxes(ln(items, wk)).join(" ")).join(" ");
    const names = (ns) => mine.filter(c => c.deck === "Shapes" && ns.indexOf(c.name) >= 0).map(c => C(c.deck, c.name));
    const t1 = all(names(["Center", "Radius"]));
    ok(/center, radius\./.test(t1) && !/diameter|chord|circumference/.test(t1), "circle parts: with only Center and Radius, only those two are asked");
    const t2 = all(q(12).filter(c => /straight line/.test(c.name)).map(c => C(c.deck, c.name)));
    ok(/A straight line is 180 degrees\./.test(t2) && !/right angle is 90|around a point|quadrilateral|triangle/.test(t2), "missing angles: with only the straight-line cards, no right angle, point or shape is asked");
    const t3 = all(names(["Complementary angles"]));
    ok(/shows COMPLEMENTARY angles/.test(t3) && !/supplement|complement of|x =/.test(t3), "angle pairs: with only the Complementary card, find-the-complementary pictures and nothing to work out yet");
    const t4 = all(q(14).filter(c => c.family === "Pi" || c.family === "Circumference").map(c => C(c.deck, c.name)));
    ok(/C = π units/.test(t4.replace(/\s+/g, " ")) && !/A = |the area/.test(t4), "circles: with the circumference cards only, no area is asked", t4.slice(0, 300));
    const t5 = all(q(15).filter(c => /^A (cube|cone) is sliced/.test(c.name)).map(c => C(c.deck, c.name)));
    ok(/a cube, sliced|a cone, sliced/.test(t5) && !/cylinder|sphere|pyramid|prism/.test(t5.replace(/slice it for real[^.]*\./g, "")), "slices: only the solids and cuts the child holds a card for");
    const t6 = all(q(16).filter(c => / slides /.test(c.name)).map(c => C(c.deck, c.name)));
    ok(/ slides \d/.test(t6) && !/flipped over|turn about|quarter turn|half turn|mirror/.test(t6), "moves: with only the slide cards, no flip or turn is asked");
    const t7 = all(q(19).filter(c => /how long is the hypotenuse/.test(c.name)).map(c => C(c.deck, c.name)));
    ok(/missing side/.test(t7) && !/Right triangle\? /.test(t7), "Pythagorean theorem: with only the find-the-hypotenuse cards, no is-it-a-right-triangle box");
    { const only = q(19).filter(c => /how long is the hypotenuse/.test(c.name)).map(c => C(c.deck, c.name)), pgs = WEEKS.map(wk => ln(only, wk)).join(" ");
      const tri = pgs.split("<svg").filter(s2 => /<polygon points="16,62 104,62 16,12"/.test(s2)).map(s2 => (s2.match(/<text[^>]*>([^<]*)<\/text>/g) || []).map(t => t.replace(/<[^>]+>/g, "")));
      ok(tri.length >= 3 && tri.every(t => t[2] === "?" && t[0] !== "?" && t[1] !== "?"), "…and the side to find is always the hypotenuse (a leg is asked only once its card is held)", tri.slice(0, 4)); }
    const t8 = all(q(20).filter(c => c.family === "Cylinders" || c.name === "volume of a cylinder").map(c => C(c.deck, c.name)));
    ok(/find the volume of each solid/.test(t8) && !/cone|sphere/.test(t8), "volume: with only the cylinder cards, no cone or sphere is asked", (t8.match(/.{60}(cone|sphere).{40}/) || [t8.slice(0, 200)])[0]);
    const t9 = all(names(["Transversal"]));
    ok(/How many angles does the transversal make/.test(t9) && !/corresponding|alternate interior|outside angle/.test(t9), "parallel lines: with only the Transversal card, no corresponding or alternate interior angle is asked");
  }
  // the answers the page prints are right: pulled back out of the grown-up's line and worked out from the page's own numbers
  { let okAll = true, seen = 0; const bad = [];
    WEEKS.forEach(wk => { const g = gen(sof([14, 19, 20], 0), wk), pg = pageOf(g.student, "Lines and Angles");
      (pg.split('<div class="ou-cell"').slice(1)).forEach(cell => { const t = text(cell.slice(cell.indexOf(">") + 1)); let m;
        if ((m = /radius (\d+) · height (\d+) V =/.exec(t))) { seen++; const cyl = m[1] * m[1] * m[2], cone = cyl / 3; if (!new RegExp("(cylinder " + cyl + "π|cone " + cone + "π)").test(g.parent)) { okAll = false; bad.push(t); } }
        else if ((m = /^radius (\d+) V =/.exec(t))) { seen++; if (g.parent.indexOf("sphere " + (4 * m[1] ** 3 / 3) + "π") < 0) { okAll = false; bad.push(t); } } }); });
    ok(okAll && seen >= 3, "volume boxes: the grown-up's answer is the one the numbers on the page give (" + seen + " checked)", bad);
    const tri = []; WEEKS.forEach(wk => { const g = gen(q(19).map(c => C(c.deck, c.name, "active")), wk), pg = pageOf(g.student, "Lines and Angles");
      pg.split("<svg").filter(s2 => /<polygon points="16,62 104,62 16,12"/.test(s2)).forEach(s2 => { const t = (s2.match(/<text[^>]*>([^<]*)<\/text>/g) || []).map(z => z.replace(/<[^>]+>/g, "")); tri.push(t); }); });
    ok(tri.length >= 3 && tri.every(t => { const a = +t[0], b = t[1] === "?" ? null : +t[1], c = t[2] === "?" ? null : +t[2]; const miss = b === null ? Math.sqrt(c * c - a * a) : Math.sqrt(a * a + b * b); return Number.isInteger(miss) && miss > 0 && [t[1], t[2]].filter(z => z === "?").length === 1; }), "right triangles on the page: one side to find, and it comes out to a whole number", tri.slice(0, 5)); }
  { const g = gen(sof([11, 12, 13], 13)), line = (/Lines and angles — only the kinds[^<]*/.exec(g.parent) || [""])[0];
    ok(/Answers, box by box: \(1\) .+; \(2\) .+; \(3\) .+/.test(line) && !/box by box/.test(g.student), "the library notebook's parent guide has the answers, box by box; none on the child's page", line); }
  ok(ln([C("Shape Families", "What is a rhomboid?", "active"), C("Measuring", "What is a cross section?", "active"), C("Math Facts", "Pythagorean theorem", "active")]) === "", "a card with no kind the page knows, or a look-alike in another deck: no page");
  // every new card has its kind, and an older card keeps its own
  { const kindSrc = NBSRC.slice(NBSRC.indexOf("  function gy8Kind("), NBSRC.indexOf("  var GY8_S = "));
    const kf = new Function("GVL_FAM", "GY8_NAMES", kindSrc + "; return gy8Kind;")("Shape Families", (() => { const o = {}; NAMES.forEach(r => { o[r[1].toLowerCase()] = KIND.find(k => k[0] === r[0])[1]; }); return o; })());
    ok(mine.every(c => kf(c.deck, c.name) === KIND.find(k => k[0] === c.stage)[1]), "every card of stages 11–20 is its own stage's kind", mine.filter(c => kf(c.deck, c.name) !== KIND.find(k => k[0] === c.stage)[1]).map(c => [c.stage, c.name, kf(c.deck, c.name)]));
    ok(sc0.every(c => kf(c.deck, c.name) === ""), "no older Shapes Path card is taken for a new kind", sc0.filter(c => kf(c.deck, c.name) !== "").map(c => c.name)); }
  // find it around you
  { const pg = text(ln(sof([13], 13), "week16"));
    ok(KIND.every(([n]) => { const p = ln(sof([n], n), "week16"); return /Find it around you/.test(p) && /Draw it yourself/.test(p) && (p.match(/class="ff-ask" data-k="/g) || []).length === 1; }) && /Find two lines that cross around you/.test(pg) && /Draw two lines that cross with a ruler/.test(pg), "a first-week page of one new kind gets its own Find it around you and Draw it yourself boxes (FIRSTFILL)"); }
  // the Formula card
  { const F = (names, st) => mine.filter(c => names.indexOf(c.name) >= 0).map(c => C(c.deck, c.name, st || "active", c.def));
    const rowsOf = (pg) => pg.split('<tr class="gy8-formula"').slice(1).map(r => text(r.slice(r.indexOf(">") + 1, r.indexOf("</tr>"))));
    ok(fc(sof([11, 12, 13], 13)) === "" && fc([]) === "" && fc([C("Measurements", "area of triangle", "active"), C("Measurements", "volume of a box", "active")]) === "", "no formula card of stages 14–20: no Formula card page (a child with only Ellis's rule cards prints as before)");
    const p1 = fc(F(["circumference of a circle"]));
    ok(rowsOf(p1).length === 1 && /Circumference of a circle π × diameter/.test(rowsOf(p1)[0]) && !/a² \+ b²|radius × radius/.test(text(p1)) && /Make your own/.test(p1), "with the circumference card only: one formula on the page, a Make your own box, nothing of a formula not yet held", rowsOf(p1));
    const p2 = fc(F(FORMULAS).concat([C("Measurements", "area of triangle", "active"), C("Measurements", "volume of a box", "active"), C("Measurements", "1 foot", "active")]));
    ok(rowsOf(p2).length === 8 && /^Area of a triangle ½ × base × height/.test(rowsOf(p2)[0]) && /Volume of a sphere 4\/3 × π × radius × radius × radius/.test(rowsOf(p2)[7]) && !/Make your own/.test(p2), "with all six and two of Ellis's rule cards: eight formulas, the older rules first", rowsOf(p2));
    ok(FORMULAS.every(n => { const c = mine.find(x => x.name === n), row = rowsOf(fc(F([n])))[0] || ""; return row.indexOf(c.def) >= 0; }), "each formula on the page is the back of its own drill card, sign for sign");
    const asks = WEEKS.map(wk => (fc(F(FORMULAS), wk).match(/class="gy8-ask"/g) || []).length);
    ok(asks.every(n => n === 3) && new Set(WEEKS.map(wk => text(fc(F(FORMULAS), wk)))).size >= 4, "three which-formula questions a week, and they change from week to week", asks);
    const g = gen(F(FORMULAS)), line = (/Formula card — [^<]*/.exec(g.parent) || [""])[0];
    ok(/question by question: \(1\) .+; \(2\) .+; \(3\) .+\.$/.test(line) && !/about \d/.test(text(pageOf(g.student, "Formula Card"))), "the answers are in the parent guide, not on the child's page", line);
    // the answers, worked out again from the questions
    const src = NBSRC.slice(NBSRC.indexOf("  var GY8_FORMULAS = ["), NBSRC.indexOf("  // the formulas the child has a drill card for")), FR = new Function("GVL_FAM", src + "; return GY8_FORMULAS;")("Shape Families");
    const chk = (f, qa) => { const n = N(qa[0]), a = qa[1], near = (x) => { const m = /about ([\d.]+)$/.exec(a); return m && Math.abs(+m[1] - x) < 0.006; }, pi = (k) => a.indexOf(k + "π ") === 0;
      switch (f[1]) { case "area of triangle": return a.indexOf(n[0] * n[1] / 2 + " square") === 0; case "area of parallelogram": return a.indexOf(n[0] * n[1] + " square") === 0; case "volume of a box": return a.indexOf(n[0] * n[1] * n[2] + " cubic") === 0;
        case "circumference of a circle": return pi(n[0]) && near(3.14 * n[0]); case "area of a circle": return pi(n[0] * n[0]) && near(3.14 * n[0] * n[0]); case "pythagorean theorem": return a.indexOf(Math.sqrt(n[0] * n[0] + n[1] * n[1]) + " ") === 0;
        case "volume of a cylinder": return pi(n[0] * n[0] * n[1]) && near(3.14 * n[0] * n[0] * n[1]); case "volume of a cone": return pi(n[0] * n[0] * n[1] / 3) && near(3.14 * n[0] * n[0] * n[1] / 3); case "volume of a sphere": return pi(4 * n[0] ** 3 / 3) && near(3.14 * 4 * n[0] ** 3 / 3); }
      return false; };
    ok(FR.length === 9 && FR.every(f => f[5].length === 2 && f[5].every(qa => chk(f, qa))), "all eighteen real-life answers are worked out again from the numbers in their questions", [].concat(...FR.map(f => f[5].filter(qa => !chk(f, qa)))));
    const tagged = NB.generate("zed", ctx("zed", F(FORMULAS).concat(sof([13], 0)), Object.assign({}, L78, { nbPageTags: true })));
    ok(/data-nb-page="[^"]*Formula card/.test(tagged.student) || /Formula card/.test(J(tagged.pages || tagged.pageList || "")) || /nb-day[^>]*>[^<]*Formula card/.test(tagged.student) || pageOf(tagged.student, "Formula Card") !== "", "the page is in the notebook under its plain name, Formula card"); }
  ok(NAMES.every(r => { const g = NB.generate("julian", ctx("julian", [C("Shapes", r[1], "active")], {})); return !(g.warnings || []).some(x => /No drawing/.test(x)) && g.student.indexOf("NO DRAWING") < 0; }), "a Pre-K / K notebook asked to draw one of the nineteen new names draws it (never the NO DRAWING box)");
  // Lincoln's own notebook follows too
  { const g = NB.generate("lincoln", ctx("lincoln", sof([11, 12], 12), {})), pg = pageOf(g.student, "Lines and Angles");
    ok(boxes(pg, "gvl-box").length >= 2 && boxes(pg, "gvl-box").every(b => ["cir", "mis"].indexOf(lkind(b)) >= 0) && /Lines and angles, box by box:<\/b> \(1\) /.test(g.parent), "Lincoln's own notebook: once he is on Stage 11 or 12 his Lines and Angles page prints the new boxes, answers in his Teaching Companion", boxes(pg, "gvl-box").map(lkind)); }
  // every page that printed before prints the same
  const was = sc0.map(c => C(c.deck, c.name, c.stage === 10 ? "introduction" : "active", c.def));
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Avery", grade: "4th grade", notebookType: "lib34" }], ["zed", { kidName: "Avery", grade: "6th grade", notebookType: "lib56" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  const same = (items, wk) => kids.every(([k, ex]) => { let p, q2; try { p = NB.generate(k, ctx(k, items, ex, wk)); } catch (err) { p = "T" + err.message; } try { q2 = OLD.generate(k, ctx(k, items, ex, wk)); } catch (err) { q2 = "T" + err.message; } return J(p) === J(q2); });
  ok(["week16", "week17", "week18"].every(wk => same(was, wk)) && same([], "week16") && same([C("Measurements", "area of triangle", "active"), C("Colors", "Red", "active")], "week16"), "a child with every card of the path as it was (and a child with none): eight notebooks print byte for byte as before, three weeks");
}

console.log("\n6. The fixture");
{ const chain = require("./test_fixtures/control_chain.js");
  ok(chain.files().indexOf("geom78_out.js") >= 0 && chain.files().indexOf("geom78_out.js") < chain.files().indexOf("geo_vol_out.js"), "geom78_out.js is in the control chain, taken out before the fixture of the block it grows from");
  ok(FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB && !/GEOM78/.test(OLDNB), "a tree without GEOM78 comes back as it is");
  let threw = false; try { FIX.out(HTML.replace("// GEOM78_END\n", "")); } catch (e) { threw = true; } ok(threw, "a block that is no longer one piece throws");
  const GV = require("./test_fixtures/geo_vol_out.js"); let fine = true; try { GV.out(HTML); GV.nb(NBSRC); } catch (e) { fine = false; } ok(fine, "geo_vol_out.js (the block this one grows from) still comes out clean: it takes GEOM78 out first");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

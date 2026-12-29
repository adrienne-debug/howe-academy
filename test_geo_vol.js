// 🧊 GEOVOL — Geometry, volume and data: the Shapes Path gets stages 7–10 (shape families and symmetry for 3rd–4th, sorting
// shapes, faces / edges / nets) and the Measure and Graphs Path stages 16–21 (volume, changing units with decimals, area of
// triangles and parallelograms, surface area, mean / median / mode / range, dot plots and histograms); the weekly Measure and
// graphs page and the Lines and angles page print a box for each new kind, and Lincoln's own notebook gets both pages.
// Adrienne 2026-12-25, the 5th–6th readiness list, piece 5 ("what we did for each age group to close th egaps please do for 5th
// 6th … lower levels that should have been learned and isnt covered then add those to the units"); her rule 2026-12-18
// (everything a kid learns in the notebook comes from a unit that is on and feeds the drill). Made-up cards only.
// Run: node test_geo_vol.js
//   1. index.html: one GEOVOL block, dated, right after MEASUREUP's; it writes nothing and edits no other line
//   2. the Measure and Graphs record: six stages after Stage 15; every card and stage that was there is the same; every back
//      worked out again here; Ellis's "area of triangle" is Stage 18's rule card, name for name and back for back
//   3. the Shapes Path record: four stages after Stage 6, a second (flip) deck, six new names with pictures
//   4. the front of a card never shows its answer
//   5. a family that already has the paths: ＋ Add the new stages writes the records only; a kid keeps stage and cards;
//      a new kid joins at a new stage with targeted writes; Ellis's hook-up still writes enrolled + kidStage only
//   6. the notebooks: a box for each new kind, never past the cards; Lincoln's pages; every page that printed before is the same
//   7. the fixture: test_fixtures/geo_vol_out.js takes GEOVOL out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/chance_data_out.js").out(require("./test_fixtures/geom78_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));   // 🎲 CHANCEDATA (2026-12-28): stages 22–29 are taken out first, so this test reads the path as GEOVOL left it   // GEOM78 (2026-12-28, test_geom78.js) adds Shapes stages 11–20 on top of this block: taken out first, so this file tests GEOVOL as it was built
const NBSRC = require("./test_fixtures/chance_data_out.js").nb(require("./test_fixtures/geom78_out.js").nb(require("./test_fixtures/miss_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))));   // NB_GEOM78 (2026-12-28) wraps this block's boxes: taken out too ·   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first (and 🎲 CHANCEDATA, as above)
const FIX = require("./test_fixtures/geo_vol_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const EL = (() => { const m = /"Measurements":(\[[^\]]*\])/.exec(HTML); return m ? JSON.parse(m[1]) : []; })();
const DEF = (n) => { const m = new RegExp('(?:"' + n + '"|[,{\\n]' + n + '):"([^"]*)"').exec(HTML.slice(HTML.indexOf('"1 foot":"12 inches"') - 5)); return m ? m[1] : null; };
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
      gvl: (typeof GVL_STAGES !== "undefined") ? { GVL_STAGES, GVL_SHAPES, GVL_SETS, GVL_DOTS, GVL_HISTS, gvlStat, gvlBox, gvlFlat, gvlNet, gvlDots, gvlHist, gvlShape } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const flat = (u) => [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c))));

console.log("\n1. index.html");
const A = "// GEOVOL_START", B = "// GEOVOL_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// MEASUREUP_END\n" + A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one GEOVOL block, right after MEASUREUP's (inside STARTER_UNITS)");
ok(/2026-12-25/.test(blk) && /NOTES_app_blocks\.md § GEOVOL/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## GEOVOL\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")) && /\n## NB_GEOVOL\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "both notes files have their section");
ok(HTML.replace(blk, "") === OLDHTML && !/GEOVOL|GVL_|gvl[A-Z]/.test(OLDHTML), "the block is the only change to index.html: no other line is edited");
const w = boot(HTML), old = boot(OLDHTML), K = w.gvl;
const u = w.STARTER_UNITS.measure_path(), u0 = old.STARTER_UNITS.measure_path(), sp = w.STARTER_UNITS.shapes_path(), sp0 = old.STARTER_UNITS.shapes_path();

console.log("\n2. The Measure and Graphs Path");
ok(u.id === "measure_path" && u.starterVer === 3 && u0.starterVer === 2 && u.title === u0.title && u.desc.indexOf(u0.desc) === 0 && /5th and 6th grade/.test(u.desc.slice(u0.desc.length)), "the same unit, starterVer 3; its description goes on to say what is new");
ok(J(u.stages.slice(0, u0.stages.length)) === J(u0.stages) && J(u.stages.slice(u0.stages.length)) === J([[16, "Volume"], [17, "Changing units with decimals"], [18, "Area of triangles and parallelograms"], [19, "Surface area"], [20, "Mean, median, mode and range"], [21, "Dot plots and histograms"]].map(r => ({ n: r[0], label: r[1], weeklyFrom: 0 }))), "six stages after Stage 15; the seventeen that were there are unchanged", u.stages.map(s => s.n));
const cards = flat(u), cards0 = flat(u0), mine = cards.filter(c => c.stage > 15).sort((a, b) => a.order - b.order), st = n => mine.filter(c => c.stage === n), pic = c => w.meaPic(c.name);
ok(J(cards.filter(c => c.stage <= 15).sort((a, b) => a.order - b.order)) === J(cards0.slice().sort((a, b) => a.order - b.order)) && J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J(u0.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])), "every card that was there is the same card (name, back, family, stage, order); the same three decks");
ok(mine.every((c, i) => c.order === cards0.length + 1 + i) && mine.every(c => c.name && c.def && c.family), "the new cards are numbered after the ones that were there; each has a name, a back and a family");
ok(J([16, 17, 18, 19, 20, 21].map(n => st(n).length)) === J([16, 16, 15, 10, 20, 20]), "cards per stage: 16, 16, 15, 10, 20, 20 (97)", [16, 17, 18, 19, 20, 21].map(n => st(n).length));
ok(new Set(cards.map(c => c.deck + "\u0001" + c.name)).size === cards.length && mine.every(c => !/[.$#\[\]\/]/.test(c.name)) && mine.filter(c => c.deck !== "Measurements").every(c => /\?$/.test(c.name)), "names unique and legal keys (no '.', so a decimal is only on a back); every Measuring and Graphs card is a question", mine.filter(c => /[.$#\[\]\/]/.test(c.name)).map(c => c.name));
ok(mine.every(c => c.deck === (["volume of a box", "area of triangle", "area of parallelogram"].indexOf(c.name) >= 0 ? "Measurements" : c.stage >= 20 ? "Graphs" : "Measuring")), "decks: the three rule cards in Measurements, data in Graphs, the rest in Measuring");
ok(EL.indexOf("area of triangle") >= 0 && mine.find(c => c.name === "area of triangle").stage === 18 && mine.find(c => c.name === "area of triangle").def === DEF("area of triangle") && cards.filter(c => c.deck === "Measurements" && EL.indexOf(c.name) >= 0).length === EL.length, "Ellis's area of triangle card is Stage 18's rule card, with the code's own back: his whole Measurements deck is now in the path");
// the backs, worked out here
ok(st(16).filter(c => pic(c)).length === 11 && st(16).filter(c => pic(c)).every(c => { const p = pic(c); return p[0] === "box" && (p[4] === "cubes") === /^Count the cubes/.test(c.name) && c.def === (p[1] * p[2] * p[3]) + " cubic units" && [p[1], p[2], p[3]].every(n => c.name.indexOf(String(n)) > 0); }), "volume: the back is long × wide × tall of the box drawn; counting cards show the cubes");
ok(st(16).filter(c => !pic(c) && c.deck === "Measuring").every(c => { let m; if ((m = /covers (\d+) square units on the bottom and is (\d+) units tall/.exec(c.name))) return c.def === (m[1] * m[2]) + " cubic units"; if ((m = /holds (\d+) cubic units and is (\d+) units long and (\d+) units wide/.exec(c.name))) return c.def === (m[1] / m[2] / m[3]) + " units";
  if ((m = /box of (\d+) cubic units sits on a box of (\d+) cubic units/.exec(c.name))) return c.def === (+m[1] + +m[2]) + " cubic units"; return c.def === "Volume"; }), "the volume ideas cards: the back follows from the numbers in the question");
{ const up = { meters: [100, "centimeters"], centimeters: [10, "millimeters"], kilometers: [1000, "meters"], kilograms: [1000, "grams"], liters: [1000, "milliliters"], feet: [12, "inches"], yards: [3, "feet"], pounds: [16, "ounces"], gallons: [4, "quarts"], hours: [60, "minutes"], minutes: [60, "seconds"] };
  ok(st(17).slice(1).every(c => { const m = /^How many ([a-z]+) are in ([\d,]+) ([a-z]+)\?$/.exec(c.name), r = m && up[m[1]]; return r && r[1] === m[3] && c.def === String(+m[2].replace(/,/g, "") / r[0]) + " " + m[1] && /^\d+(\.\d{1,2})? /.test(c.def); }) && st(17)[0].def === "10 millimeters" && st(17).filter(c => /\./.test(c.def)).length >= 10, "changing units: the back is the number divided by the unit size, two decimal places at most", st(17).map(c => c.name + " → " + c.def).slice(0, 4)); }
ok(st(18).filter(c => pic(c)).length === 11 && st(18).filter(c => pic(c)).every(c => { const p = pic(c), a = p[2], b = p[3], h = p[4]; return p[0] === "flat" && c.name.indexOf(p[1] === "tri" ? "triangle" : p[1] === "para" ? "parallelogram" : "trapezoid") > 0 && c.def === (p[1] === "tri" ? a * h / 2 : p[1] === "para" ? a * h : (a + b) * h / 2) + " square units" && Number.isInteger(parseFloat(c.def)); }), "area: half base × height (triangle), base × height (parallelogram), half the two sides × height (trapezoid) of the shape drawn; whole numbers");
ok(st(18).filter(c => /what is its height\?$/.test(c.name)).every(c => { const m = /^A (triangle|parallelogram) has an area of (\d+) square units and a base of (\d+) units/.exec(c.name); return m && c.def === (m[1] === "triangle" ? 2 * m[2] / m[3] : m[2] / m[3]) + " units"; }), "find the height: the back follows from the area and the base");
ok(st(19).filter(c => pic(c)).length === 7 && st(19).filter(c => pic(c)).every(c => { const p = pic(c); return p[0] === "box" && p[4] === "sides" && c.def === (2 * (p[1] * p[2] + p[1] * p[3] + p[2] * p[3])) + " square units"; }) && st(19).find(c => /area of one face/.test(c.name)).def === "9 square units", "surface area: the back is the six faces of the box drawn, added up");
{ const S = (k, a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; if (k === "range") return s[n - 1] - s[0]; if (k === "median") return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; if (k === "mean") return s.reduce((t, x) => t + x, 0) / n;
    const c = {}; s.forEach(x => { c[x] = (c[x] || 0) + 1; }); const top = Math.max(...Object.values(c)), best = Object.keys(c).filter(x => c[x] === top); return best.length === 1 ? +best[0] : NaN; };
  const stats = st(20).filter(c => /^What is the /.test(c.name));
  ok(stats.length === 16 && stats.every(c => { const m = /^What is the (range|mode|median|mean) of ([\d, ]+) and (\d+)\?$/.exec(c.name), a = m && m[2].split(",").map(x => +x).concat([+m[3]]); return m && c.def === String(S(m[1], a)) && Number.isInteger(+c.def); }), "range, mode, median and mean: every back worked out again from the numbers in the question; one mode, whole-number answers", stats.map(c => c.name + " → " + c.def).slice(0, 3));
  ok(J(st(20).filter(c => /^Which data word/.test(c.name)).map(c => c.def).sort()) === J(["Mean", "Median", "Mode", "Range"]), "four data word cards, one for each word");
  const dAns = (c) => { const m = /^(\w+) dot plot: (.+)\?$/.exec(c.name), P = m && K.GVL_DOTS[m[1]]; if (!P || pic(c)[1] !== m[1]) return "wrong plot"; const all = []; P.counts.forEach((x, i) => { for (let j = 0; j < x; j++) all.push(P.lo + i); }); let x;
    if (/dots are on the plot/.test(m[2])) return String(all.length); if (/mode/.test(m[2])) return String(S("mode", all)); if (/range/.test(m[2])) return String(S("range", all)); if (/median/.test(m[2])) return String(S("median", all));
    if ((x = /above (\d+)$/.exec(m[2]))) return String(all.filter(v => v > +x[1]).length); return "?"; };
  ok(st(21).filter(c => / dot plot: /.test(c.name)).length === 10 && st(21).filter(c => / dot plot: /.test(c.name)).every(c => c.def === dAns(c)), "dot plots: every back is counted from the dots", st(21).filter(c => / dot plot: /.test(c.name) && c.def !== dAns(c)).map(c => [c.name, c.def, dAns(c)]));
  ok(Object.keys(K.GVL_DOTS).every(g => { const P = K.GVL_DOTS[g], top = Math.max(...P.counts); return P.counts.length === P.hi - P.lo + 1 && P.counts.filter(v => v === top).length === 1 && top <= 6 && P.counts[0] > 0 && P.counts[P.counts.length - 1] > 0 && P.counts.reduce((s, v) => s + v, 0) % 2 === 1; }), "each dot plot has one tallest stack, a dot at both ends, and an odd count (one middle dot)");
  const hAns = (c) => { const m = /^(\w+) histogram: (.+)\?$/.exec(c.name), H = m && K.GVL_HISTS[m[1]]; if (!H || pic(c)[1] !== m[1]) return "wrong one"; const cn = H.counts, q = m[2]; let x;
    if (/in all$/.test(q)) return String(cn.reduce((s, v) => s + v, 0)); if (/most/.test(q)) { const t = cn.indexOf(Math.max(...cn)); return H.bins[t][0] + " to " + H.bins[t][1] + " " + H.unit; }
    if ((x = /(\d+) to (\d+) /.exec(q))) return String(cn[H.bins.findIndex(b => b[0] === +x[1] && b[1] === +x[2])]);
    if ((x = /(?:less|shorter) than (\d+) /.exec(q))) return String(cn.filter((v, i) => H.bins[i][1] < +x[1]).reduce((s, v) => s + v, 0)); if ((x = /(\d+) \w+ or (?:more|taller)$/.exec(q))) return String(cn.filter((v, i) => H.bins[i][0] >= +x[1]).reduce((s, v) => s + v, 0)); return "?"; };
  ok(st(21).filter(c => / histogram: /.test(c.name)).length === 10 && st(21).filter(c => / histogram: /.test(c.name)).every(c => c.def === hAns(c)), "histograms: every back is read off the bars", st(21).filter(c => / histogram: /.test(c.name) && c.def !== hAns(c)).map(c => [c.name, c.def, hAns(c)]));
  ok(Object.keys(K.GVL_HISTS).every(g => { const H = K.GVL_HISTS[g], top = Math.max(...H.counts); return H.bins.length === H.counts.length && H.counts.filter(v => v === top).length === 1 && top <= 8 * H.step && H.bins.every((b, i) => !i || b[0] === H.bins[i - 1][1] + 1); }), "each histogram has one tallest bar that fits the picture, and groups that follow one another"); }

console.log("\n3. The Shapes Path");
const sc = flat(sp), sc0 = flat(sp0), smine = sc.filter(c => c.stage > 6).sort((a, b) => a.order - b.order), ss = n => smine.filter(c => c.stage === n);
ok(sp.id === "shapes_path" && sp.starterVer === 4 && sp0.starterVer === 3 && sp.title === sp0.title && sp.desc.indexOf(sp0.desc) === 0 && /is every square a rectangle/.test(sp.desc), "the same unit, starterVer 4; its description goes on to say what is new");
ok(J(sp.stages.slice(0, 6)) === J(sp0.stages) && J(sp.stages.slice(6)) === J([[7, "Shape families"], [8, "Symmetry"], [9, "Sorting shapes"], [10, "Faces, edges and nets"]].map(r => ({ n: r[0], label: r[1], weeklyFrom: 0 }))), "four stages after Stage 6; the six that were there are unchanged");
ok(J(sc.filter(c => c.stage <= 6)) === J(sc0) && J(sp.decks[0].cards.slice(0, sc0.length).map(c => c.name)) === J(sc0.map(c => c.name)) && J([sp.decks[0].key, sp.decks[0].mode, sp.decks[0].introCap, sp.decks[0].groupBy]) === J([sp0.decks[0].key, sp0.decks[0].mode, sp0.decks[0].introCap, sp0.decks[0].groupBy]), "every Shapes card that was there is the same card, in the same deck");
ok(sp.decks.length === 2 && J([sp.decks[1].key, sp.decks[1].mode, sp.decks[1].introCap, sp.decks[1].groupBy]) === J(["Shape Families", "flip", 2, "family"]) && w.STARTER_HOWTO["Shape Families"] && w.STARTER_HOWTO["Shape Families"].main.length <= 240 && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "a second deck, Shape Families (flip), with its How-to; every other How-to is unchanged");
ok(J(smine.filter(c => c.deck === "Shapes").map(c => [c.stage, c.name])) === J([[7, "Quadrilateral"], [7, "Rhombus"], [10, "Face"], [10, "Edge"], [10, "Vertex"], [10, "Net of a cube"]]) && J([7, 8, 9, 10].map(n => ss(n).filter(c => c.deck === "Shape Families").length)) === J([13, 15, 22, 13]), "six new names in the Shapes deck; 13, 15, 22 and 13 question cards (69 new cards)", [7, 8, 9, 10].map(n => ss(n).filter(c => c.deck === "Shape Families").length));
ok(smine.every((c, i) => c.order === sc0.length + 1 + i) && new Set(sc.map(c => c.deck + "\u0001" + c.name)).size === sc.length && smine.every(c => !/[.$#\[\]\/]/.test(c.name) && c.family) && smine.filter(c => c.deck === "Shape Families").every(c => /\?$/.test(c.name) && c.def && String(c.def).length <= 26), "numbered after the ones that were there; names unique and legal keys; every question has a short back");
ok(ss(9).filter(c => /third angle\?$/.test(c.name)).length === 3 && ss(9).filter(c => /third angle\?$/.test(c.name)).every(c => { const m = /angles of (\d+) and (\d+) degrees/.exec(c.name); return c.def === (180 - m[1] - m[2]) + " degrees"; }), "the third angle of a triangle: 180 take away the two in the question");
ok(ss(9).find(c => c.name === "Is a trapezoid a parallelogram?").def.indexOf("No") === 0 && ss(7).find(c => /only 1 pair of parallel sides/.test(c.name)).def === "A trapezoid", "a trapezoid has only one pair of parallel sides, in both places it is asked");
ok(smine.filter(c => c.deck === "Shapes").every(c => { const v = w.spAngVis(c.name, 120); return /^<svg width="120"/.test(v) && !/NaN|undefined/.test(v) && v !== w.spAngVis("Protractor", 120); }) && sc0.every(c => w.spAngVis(c.name, 90) === old.spAngVis(c.name, 90)) && K.gvlShape("Circle", {}) === null, "each new name has its own drawing in the drill; every older name is drawn exactly as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "measure_path" || k === "shapes_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)), "every other starter unit and the Add card's order are unchanged");
{ const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "shapes_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(all.indexOf("Shape Families") < 0, "no other starter unit has a Shape Families deck"); }

console.log("\n4. The front never shows the answer");
ok(mine.every(c => { const v = w.meaVis(c.name); return pic(c) ? (/<svg /.test(v) && v.indexOf("NaN") < 0 && v.indexOf("undefined") < 0) : v === ""; }) && w.meaVis("Red") === "" && w.meaVis(null) === "", "every card with a picture draws it; a card without one, and any other card, draws nothing");
ok(cards0.every(c => w.meaVis(c.name) === old.meaVis(c.name) && J(w.meaPic(c.name)) === J(old.meaPic(c.name))), "every older card of the path draws exactly as before");
ok(mine.filter(c => pic(c) && pic(c)[0] === "box").every(c => { const p = pic(c), t = text(w.meaVis(c.name)); return p[4] === "cubes" ? t === "" : J(t.split(" ").map(Number).sort()) === J([p[1], p[2], p[3]].sort()); }), "a box shows its cubes (no numbers) or its three lengths — never its volume or surface area");
ok(mine.filter(c => pic(c) && pic(c)[0] === "flat").every(c => { const p = pic(c), t = text(w.meaVis(c.name)).split(" ").map(Number).sort((a, b) => a - b); return J(t) === J((p[1] === "trap" ? [p[2], p[3], p[4]] : [p[2], p[4]]).sort((a, b) => a - b)); }), "a triangle, parallelogram or trapezoid shows its base and height — never its area");
ok(st(21).filter(c => pic(c)[0] === "dots").every(c => { const P = K.GVL_DOTS[pic(c)[1]], v = w.meaVis(c.name); return (v.match(/<circle /g) || []).length === P.counts.reduce((s, x) => s + x, 0) && J(text(v).split(" ").filter(x => /^\d+$/.test(x))) === J(Array.from({ length: P.hi - P.lo + 1 }, (_, i) => String(P.lo + i))); }), "a dot plot: one dot for each number, the number line's own numbers, no count written");
ok(K.gvlDots("T", "x", 2, 6, [1, 2, 3, 1, 1], 250, true).indexOf("<circle ") < 0 && K.gvlHist("T", "x", ["a", "b"], [3, 4], 1, 260, true).indexOf("<rect ") < 0 && K.gvlNet(3, 2, 1, "grid", 300).indexOf("<text") < 0 && K.gvlFlat("tri", 6, 0, 4, "grid", 200).indexOf("<text") < 0, "a blank plot or histogram (the notebook's) has no dot or bar; a net or shape on squares has no number");

console.log("\n5. Families and kids");
{ const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/(measure|shapes)_path\/(kidStage|enrolled)\/kid[ab])$/;
  const x = boot(HTML), ux = x.STARTER_UNITS.measure_path(), us = x.STARTER_UNITS.shapes_path(); x.G.unitStudies.measure_path = ux; x.G.unitStudies.shapes_path = us; const md = x.G.masteryData;
  x.unitStageFormOpen("measure_path", "kida"); x.unitStageFormSet("stage", "16"); x.unitStageEnroll();
  ok((md.kida || []).length > 0 && (md.kida || []).every(i => i.status === "introduction" && i.answer && st(16).some(c => c.name === i.prompt)) && ux.kidStage.kida.stage === 16 && x.G.writes.length > 0 && x.G.writes.every(z => WR.test(z[1])), "a 5th grader joins at Stage 16: volume cards start learning, each with its back; targeted writes only", [(md.kida || []).map(i => i.prompt), x.G.writes.map(z => z[1]).filter(p => !WR.test(p))]);
  md.kida.forEach(i => { i.status = "active"; }); for (let k = 0; k < 60 && ux.kidStage.kida.stage < 18; k++) { x.unitStageMoveUp("measure_path", "kida"); md.kida.forEach(i => { i.status = "active"; }); }
  ok(ux.kidStage.kida.stage === 18 && md.kida.some(i => i.subject === "Measurements" && i.prompt === "area of triangle" && i.answer === DEF("area of triangle")), "➡ on to Stage 18 brings the area of triangle rule card with its back", ux.kidStage.kida);
  x.G.writes.length = 0;
  x.unitStageFormOpen("shapes_path", "kidb"); x.unitStageFormSet("stage", "7"); x.unitStageEnroll();
  const mb = md.kidb || [];
  ok(mb.some(i => i.subject === "Shapes" && i.prompt === "Quadrilateral") && mb.some(i => i.subject === "Shape Families" && i.answer) && (md.kidb_settings.cat_modes || {})["Shape Families"] === "flip" && x.G.writes.every(z => WR.test(z[1])), "a 3rd grader joins the Shapes Path at Stage 7: a picture card and question cards (flip, with backs); targeted writes only", [mb.map(i => i.subject + ":" + i.prompt), x.G.writes.map(z => z[1]).filter(p => !WR.test(p))]);
}
{ const o = boot(HTML), copy = JSON.parse(J(u0)); copy.kidStage = { ellis: { stage: 13, knows: "", subject: "", map: "", ts: 5 } }; copy.enrolled = { ellis: true };
  o.G.unitStudies.measure_path = copy;
  const had = cards0.filter(c => c.stage >= 9 && c.stage <= 13);
  o.G.masteryData.ellis = had.map((c, i) => ({ id: "e_" + i, subject: c.deck, prompt: c.name, answer: c.def, status: "active" }));
  o.G.masteryData.ellis_custom_items = had.map(c => ({ cat: c.deck, name: c.name }));
  const before = J(o.unitStageStatus(copy, "ellis")), md0 = J(o.G.masteryData), pend = o.suPending(copy);
  ok(pend && pend.cards === 97 && pend.stages === 6, "a family's copy shows ＋ Add the new stages: 97 cards, 6 stages", pend);
  const P = o.suPlan("measure_path", 1);
  ok(P.ok && P.writes.every(z => /^unitStudies\/measure_path\//.test(z.path)) && !P.writes.some(z => /kidStage|enrolled|mastery/.test(z.path)), "Mom's tap writes the unit's record only — nothing under mastery/, no kid's stage", P.writes.map(z => z.path).filter(p => !/cards\//.test(p)));
  P.writes.forEach(z => { const ks = z.path.split("/").slice(2); let t = copy; ks.slice(0, -1).forEach((k, i) => { if (t[k] == null) t[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; t = t[k]; }); t[ks[ks.length - 1]] = z.value; });
  ok(J(o.unitStageStatus(copy, "ellis")) === before && copy.kidStage.ellis.stage === 13 && J(o.G.masteryData) === md0 && o.suPending(copy) === null && J(o._ustStagesWithCards(copy).map(s => s.n)) === J(u.stages.map(s => s.n)), "after the tap a child on Stage 13 has the same stage, cards and count; the copy has all 23 stages");
  const cs = JSON.parse(J(sp0)); cs.kidStage = { lucy: { stage: 4, knows: "", subject: "", map: "", ts: 5 } }; cs.enrolled = { lucy: true }; o.G.unitStudies.shapes_path = cs;
  const ps = o.suPending(cs), PS = o.suPlan("shapes_path", 1);
  ok(ps && ps.cards === 69 && ps.stages === 4 && PS.ok && PS.writes.every(z => /^unitStudies\/shapes_path\//.test(z.path)) && !PS.writes.some(z => /kidStage|enrolled|mastery/.test(z.path)), "the Shapes Path the same: 69 cards, 4 stages, the record only", [ps, PS.writes.map(z => z.path).filter(p => !/cards\//.test(p))]);
}
{ const mk = (names) => names.map((n, i) => ({ id: "el_" + i, subject: "Measurements", type: "measurements", prompt: n, answer: DEF(n), status: "active", tier: "weekly", review_mode: "flip" }));
  const x = boot(HTML, { bank: { ellis: { Measurements: EL.slice() }, kida: {} }, md: { ellis: mk(EL), ellis_custom_items: [], ellis_settings: { cat_modes: { Measurements: "flip" }, definitions: {} } } });
  x.G.unitStudies.measure_path = x.STARTER_UNITS.measure_path(); const before = J(x.G.masteryData), P = x.uaPlanAttach("measure_path", "ellis", 111);
  ok(P.ok && P.sum.stage === 9 && P.sum.later === 3 && !P.sum.stray.length && !P.sum.backDiffers.length && P.writes.length === 2 && P.writes[0].path === "unitStudies/measure_path/enrolled/ellis" && P.writes[1].path === "unitStudies/measure_path/kidStage/ellis" && J(x.G.masteryData) === before,
    "Ellis's hook-up is still Stage 9 and still writes enrolled + kidStage only; his area of triangle card now counts for later (no card of his is left outside the path)", P.why || P.sum);
  ok(J(Object.keys(x.UA_ATTACH)) === J(Object.keys(old.UA_ATTACH)) && J(x.UA_ATTACH.measure_path) === J(old.UA_ATTACH.measure_path), "no hook-up row is added or changed (Lincoln has no shape or measuring deck)");
}

console.log("\n6. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_GEOVOL_START"), END = "  // NB_GEOVOL_END\n", e = NBSRC.indexOf(END), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_GEOVOL_START") && NBSRC.indexOf("  // OLDERUNITS_END\n  // NB_GEOVOL_START") > 0 && /2026-12-25/.test(nblk) && !FB.test(nblk), "notebooks.js: one NB_GEOVOL block right after the older-units pages, dated, writes nothing");
  const rest = NBSRC.slice(0, a) + NBSRC.slice(e + END.length), two = rest.split("\n").filter(l => /\/\/ NB_GEOVOL: /.test(l));
  ok(two.length === 2 && two.every(l => /gvlp/.test(l)) && rest.split("\n").filter(l => !/\/\/ NB_GEOVOL: /.test(l)).join("\n") === OLDNB, "outside the block: two marked lines in Lincoln's notebook, nothing else");
  const draw = (s) => { const i = s.indexOf("// GVLDRAW_START"), j = s.indexOf("// GVLDRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// GVLDRAW_START") && once(NBSRC, "// GVLDRAW_START"), "the drawings (box, flat shapes, net, dot plot, histogram, the six shape names) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay|LIBREAD|READFLOW|rfListen|v34[A-Z]/.test(nblk) && !/READFLOW|rfListen|v34[A-Z]/.test(blk), "the blocks keep clear of the words older tests look for");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const pageOf = (h, title) => { const i = h.search(new RegExp('<div class="page-label">(?:\\S+ )?' + title)); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const boxes = (pg, cls) => pg.split('<div class="' + cls + '"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const C = (deck, p, s) => ({ subject: deck, prompt: p, status: s || "introduction" });
  const of = (ns, learn) => mine.filter(c => ns.indexOf(c.stage) >= 0).map(c => C(c.deck, c.name, c.stage === learn ? "introduction" : "active"));
  const sof = (ns, learn) => smine.filter(c => ns.indexOf(c.stage) >= 0).map(c => C(c.deck, c.name, c.stage === learn ? "introduction" : "active"));
  const L56 = { kidName: "Avery", grade: "5th grade", notebookType: "lib56" };
  const lb = (items, wk) => pageOf(NB.generate("zed", ctx("zed", items, L56, wk)).student, "Measure and Graphs"), ln = (items, wk) => pageOf(NB.generate("zed", ctx("zed", items, L56, wk)).student, "Lines and Angles");
  const WEEKS = ["week14", "week15", "week16", "week17", "week18", "week19", "week20", "week21"];
  const kindOf = (b) => /dot plot|histogram/.test(b) ? "dot" : /In order:/.test(b) ? "avg" : /unfolded flat|pair of faces/.test(b) ? "sur" : /find the area of each shape|base and the height/.test(b) ? "tri" : /bigger unit|bigger amount/.test(b) ? "dec" : /volume|ONE layer/.test(b) ? "vol" : "?";
  const NEW = [[16, "vol"], [17, "dec"], [18, "tri"], [19, "sur"], [20, "avg"], [21, "dot"]];
  ok(NEW.every(([n, k]) => WEEKS.every(wk => { const bx = boxes(lb(of([n], n), wk), "mea-box"); return bx.length === 2 && bx.every(b => kindOf(b) === k); })), "a kid with one new stage's cards: a page of that one kind (its two pages), eight weeks running — never another kind", NEW.map(([n, k]) => [k, boxes(lb(of([n], n), "week16"), "mea-box").map(kindOf)]));
  ok(NEW.every(([n, k], i) => WEEKS.every(wk => { const upto = NEW.slice(0, i + 1).map(z => z[0]), bx = boxes(lb(of(upto, n), wk), "mea-box"), allowed = NEW.slice(0, i + 1).map(z => z[1]); return bx.length >= 2 && bx.length <= 3 && kindOf(bx[0]) === k && bx.every(b => allowed.indexOf(kindOf(b)) >= 0); })), "stage by stage: the kind being learned first, never a kind from a later stage");
  { const cubes = st(16).filter(c => /^Count the cubes/.test(c.name)).map(c => C(c.deck, c.name)), tc = WEEKS.map(wk => boxes(lb(cubes, wk), "mea-box").join(" ")).join(" ");
    ok(/count the cubes/.test(tc) && /ONE layer/.test(tc) && !/length × width × height|three lengths/.test(tc), "volume: with only the counting cards, cubes and layers — no length × width × height yet");
    const met = st(17).filter(c => c.family === "Metric lengths").map(c => C(c.deck, c.name)), tm = WEEKS.map(wk => boxes(lb(met, wk), "mea-box").join(" ")).join(" ");
    ok(/meters|centimeters/.test(tm) && !/feet|yards|pounds|gallons|ounces|hours|seconds/.test(tm), "changing units: with only the metric cards, only metric units are asked");
    const tri = st(18).filter(c => c.family === "Area of a triangle").map(c => C(c.deck, c.name)), pgT = WEEKS.map(wk => lb(tri, wk)).join(" ");
    ok(boxes(lb(tri, "week16"), "mea-box").every(b => kindOf(b) === "tri") && !/top <span|bottom <span/.test(pgT) && /base <span/.test(pgT), "area: with only the triangle cards, no trapezoid (top and bottom) is asked");
    const rng = st(20).filter(c => c.family === "Range" || c.family === "Mode").map(c => C(c.deck, c.name)), tr = WEEKS.map(wk => boxes(lb(rng, wk), "mea-box").join(" ")).join(" ");
    ok(/range/.test(tr) && /mode/.test(tr) && !/median|mean/.test(tr), "data: with only the range and mode cards, median and mean are not asked");
    const dots = st(21).filter(c => / dot plot: /.test(c.name)).map(c => C(c.deck, c.name)), td = WEEKS.map(wk => boxes(lb(dots, wk), "mea-box").join(" ")).join(" ");
    ok(/dot plot/.test(td) && !/histogram/.test(td), "plots: with only the dot plot cards, no histogram yet"); }
  ok(NEW.every(([n]) => WEEKS.every(wk => { const pg = lb(of([n], 0), wk); return pg.indexOf("<svg") !== 0 && !/NaN|undefined|null/.test(text(pg)); })), "no box prints NaN, undefined or null, any week");
  ok(lb([C("Math Facts", "volume of a box", "active"), C("Measuring", "Is a circle a polygon?", "active"), C("Shape Families", "What is the volume of a cube with sides 3 units long?", "active")]) === "", "a look-alike in another deck, or a card with no kind the page knows: no page");
  { const g = NB.generate("zed", ctx("zed", of([16, 18, 20], 20), L56)), line = (/Measure and graphs — only the kinds[^<]*/.exec(g.parent) || [""])[0];
    ok(/Answers, box by box: \(1\) .+; \(2\) .+; \(3\) .+\.$/.test(line), "the library notebook's parent guide has the answers, box by box", line); }
  // the Lines and angles page
  const lkind = (b) => /four-sided shape:|Fill in its row/.test(b) ? "qf" : /kind of triangle by its ANGLES|Draw each kind of triangle|equilateral, isosceles or scalene/.test(b) ? "tk" : /EVERY line of symmetry|dashed line is a line of symmetry/.test(b) ? "sm" : /always, S for sometimes|write CANNOT/.test(b) ? "srt" : /missing angle|angles inside a shape/.test(b) ? "asm" : /each solid|folds into a cube/.test(b) ? "sol" : "old";
  const SNEW = [[7, ["qf", "tk"]], [8, ["sm"]], [9, ["srt", "asm"]], [10, ["sol"]]];
  ok(SNEW.every(([n, ks]) => WEEKS.every(wk => { const bx = boxes(ln(sof([n], n), wk), "ou-box"); return bx.length >= 2 && bx.length <= 3 && bx.every(b => ks.indexOf(lkind(b)) >= 0); })), "a kid with one new Shapes stage: a Lines and angles page of that stage's kinds only, eight weeks running", SNEW.map(([n]) => boxes(ln(sof([n], n), "week16"), "ou-box").map(lkind)));
  ok(WEEKS.every(wk => { const bx = boxes(ln(sof([7, 8], 8).concat(sc0.filter(c => c.stage >= 4).map(c => C("Shapes", c.name, "active"))), wk), "ou-box"); return bx.length === 3 && lkind(bx[0]) === "sm" && bx.some(b => lkind(b) === "old") && bx.every(b => ["sm", "qf", "tk", "old"].indexOf(lkind(b)) >= 0); }), "with the older stages too: the kind being learned first, the page's own boxes keep a place, never a later stage's kind");
  { const two = [C("Shape Families", "Is every square a rectangle?"), C("Shape Families", "Is a trapezoid a parallelogram?")], t = WEEKS.map(wk => boxes(ln(two, wk), "ou-box").join(" ")).join(" ");
    ok(/A square is a rectangle\./.test(t) && /A trapezoid is a parallelogram\./.test(t) && !/rhombus|circle|triangle has 2/.test(t), "always, sometimes, never: only the sentences the child holds a card for");
    const faces = ss(10).filter(c => /faces does a cube/.test(c.name)).map(c => C(c.deck, c.name)), tf = WEEKS.map(wk => boxes(ln(faces, wk), "ou-box").join(" ")).join(" ");
    ok(/Faces/.test(tf) && !/Edges|Vertices|prism|pyramid|folds into a cube/.test(tf), "solids: with only the cube's faces card, only the cube's faces are counted (no edges, no nets)"); }
  ok(SNEW.every(([n]) => WEEKS.every(wk => !/NaN|undefined|null/.test(text(ln(sof([n], 0), wk))))) && ln([C("Shape Families", "What is a flat closed shape with straight sides called?", "active"), C("Measuring", "Is every square a rectangle?", "active")]) === "", "no box prints NaN, undefined or null; a card with no kind, or a look-alike in another deck, makes no page");
  ok(smine.filter(c => c.deck === "Shapes").every(c => { const g = NB.generate("julian", ctx("julian", [C("Shapes", c.name, "active")], {})); return !(g.warnings || []).some(x => /No drawing/.test(x)) && g.student.indexOf("NO DRAWING") < 0; }), "a Pre-K / K notebook asked to draw one of the six new names draws it (never the NO DRAWING box)");
  // Lincoln's own notebook
  { const items = of([16, 17, 18, 19, 20, 21], 21).concat(sof([7, 8, 9, 10], 10)), g = NB.generate("lincoln", ctx("lincoln", items, {})), g0 = NB.generate("lincoln", ctx("lincoln", [], {}));
    const labs = (h) => (h.match(/<div class="page-label">[^<]*/g) || []).map(z => z.slice(24)), plus = (a2, b2) => labs(a2).filter(z => labs(b2).indexOf(z) < 0);
    ok(J(plus(g.student, g0.student)) === J(["📏 Measure and Graphs — Week 16", "📐 Lines and Angles — Week 16"]) && labs(g.student).indexOf("📏 Measure and Graphs — Week 16") < labs(g.student).findIndex(z => /Monday|Daily|Day 1/i.test(z) || false) + 9999, "Lincoln's notebook gets the Measure and Graphs page and the Lines and Angles page", plus(g.student, g0.student));
    ok(J(plus(g.parent, g0.parent)) === J(["Measuring and shapes answers — Week 16"]) && /Measure and graphs, box by box:<\/b> \(1\) /.test(g.parent) && /Lines and angles, box by box:<\/b> \(1\) /.test(g.parent) && !/box by box/.test(g.student), "…and one grown-up page with both pages' answers in his Teaching Companion; no answer on his own pages");
    ok(!/\{\{ln:/.test(g.student + g.parent) && !/NaN|undefined/.test(text(pageOf(g.student, "Measure and Graphs") + pageOf(g.student, "Lines and Angles"))) && boxes(pageOf(g.student, "Lines and Angles"), "gvl-box").length === 3 && boxes(pageOf(g.student, "Measure and Graphs"), "mea-box").length === 3, "his pages are painted in his notebook's colours, three boxes each, nothing unprinted");
    ok(J(NB.generate("lincoln", ctx("lincoln", [], {}))) === J(OLD.generate("lincoln", ctx("lincoln", [], {}))) && J(NB.generate("lincoln", ctx("lincoln", [C("Vocabulary", "advocate", "active"), C("Math Facts", "2³", "active")], {}))) === J(OLD.generate("lincoln", ctx("lincoln", [C("Vocabulary", "advocate", "active"), C("Math Facts", "2³", "active")], {}))), "with the cards he has today (no shape or measuring card) his notebook prints byte for byte as before"); }
  // every page that printed before prints the same
  const was = cards0.map(c => C(c.deck, c.name, c.stage >= 14 ? "introduction" : "active")).concat(sc0.map(c => C("Shapes", c.name, c.stage === 6 ? "introduction" : "active")));
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Avery", grade: "4th grade", notebookType: "lib34" }], ["zed", L56], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  const same = (items, wk) => kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, items, ex, wk)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, items, ex, wk)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); });
  ok(["week16", "week17", "week18"].every(wk => same(was, wk)) && same([], "week16") && same([C("Colors", "Red", "active"), C("Clock", "3:00", "active")], "week16"), "a child with every card of the paths as they were (and a child with none): seven notebooks print byte for byte as before, three weeks");
}

console.log("\n7. The fixture");
{ const chain = require("./test_fixtures/control_chain.js");
  ok(chain.files().indexOf("geo_vol_out.js") >= 0 && chain.files().indexOf("geo_vol_out.js") < chain.files().indexOf("measure_up_out.js") && chain.files().indexOf("geo_vol_out.js") < chain.files().indexOf("shapes_ang_out.js"), "geo_vol_out.js is in the control chain, taken out before the fixtures of the blocks it wraps");
  ok(FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB && !/GEOVOL/.test(OLDNB), "a tree without GEOVOL comes back as it is");
  let threw = false; try { FIX.out(HTML.replace("// GEOVOL_END\n", "")); } catch (e) { threw = true; } ok(threw, "a block that is no longer one piece throws");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

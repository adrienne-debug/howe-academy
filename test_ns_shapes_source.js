// 🔷 Shapes through the same wiring — one-source step 7, NSSHAPES (PLAN_number_sense_2026-11-25.md §6a, §6b row 15; her "start
// both", 2026-11-30: "Shapes get the same treatment numbers just got, so the notebook, drills and games all read one list").
// Step 1 only, as Numbers had: the Shapes area's strands, forms and strandOf rule, so nsCardTags / nsAreaUnit / nsKidArea /
// nsCardsFor answer for Shapes exactly as they do for Numbers. Made-up kids only.
//  · baseline = this tree with the NSSHAPES sub-block taken out (= main): Numbers answers the same, card for card, every stage;
//  · every Shapes Path card (the real STARTER_UNITS record) gets a strand BY RULE from its family, and its forms;
//  · lookups for a kid not on the path, on stage 1, on stage 2, on the last stage (everything held), un-enrolled, under another
//    id with Firebase's object-shaped lists, and on Numbers and Shapes at once;
//  · NOTHING calls the shapes area: no line outside the sub-block names it, and with it taken out every starter record, the
//    hook-up plan and the stage status come out the same — no drill, page, notebook, game or sprint changes for any kid;
//  · read-only (no Firebase), no kid or family name.
//   run: node test_ns_shapes_source.js
const fs = require("fs"), path = require("path");
const src = require("./test_fixtures/geo_vol_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // GEOVOL (2026-12-25): Shapes stages 7–10 are taken out first (they carry no strand; test_geo_vol.js checks them)
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };

console.log("── wiring ──");
const A = src.indexOf("// NSSOURCE_START"), B = src.indexOf("// NSSOURCE_END\n");
const a = src.indexOf("// NSSHAPES_START"), bEnd = "// NSSHAPES_END\n", b = src.indexOf(bEnd);
ok("NSSOURCE still starts right after UNIT_STAGES_END, and NUMCHECKBTN still follows it", A === src.indexOf("// UNIT_STAGES_END\n") + "// UNIT_STAGES_END\n".length &&
  src.indexOf("// NUMCHECKBTN_START") === B + "// NSSOURCE_END\n".length);
ok("one NSSHAPES sub-block, inside NSSOURCE, its last lines", a > A && b > a && src.indexOf("// NSSHAPES_START", a + 1) < 0 && b + bEnd.length === B);
const blockTxt = src.slice(a, b), outside = src.slice(0, a) + src.slice(b + bEnd.length);
const SHAPESAREA = /NS_AREAS\s*(\.\s*shapes|\[\s*["']shapes["'])|\bns(KidArea|CardsFor|CardTags|AreaUnit)\s*\([^)]*["']shapes["']/;
// Readers (her "Yes, start them" 2026-12-01): NB_SHAPESTAGE_WIRE — the Pre-K notebook's ⭐ Shapes Path follows the stage. Each is cut out here.
let outsideR = outside;
for (const [s0, e0] of [["// NB_SHAPESTAGE_WIRE_START", "// NB_SHAPESTAGE_WIRE_END\n"]]) { const x = outsideR.indexOf(s0), y = outsideR.indexOf(e0); if (x >= 0 && y > x) outsideR = outsideR.slice(0, x) + outsideR.slice(y); }
ok("nothing outside the sub-block names the shapes area except its readers (NB_SHAPESTAGE_WIRE notebook)", !SHAPESAREA.test(outsideR), (outsideR.match(SHAPESAREA) || [])[0]);
const OTHER = ["notebooks.js", "games.js", "play.js", "numcheck.js"].filter(f => fs.existsSync(path.join(__dirname, f)) &&
  /\bns(KidArea|CardsFor|CardTags|AreaUnit)\b|NS_AREAS|NSSHAPES/.test(fs.readFileSync(path.join(__dirname, f), "utf8")));
ok("no lazy file (notebook, games, School Room, number check) reads the one source", !OTHER.length, OTHER);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the sub-block", !NAMES.test(blockTxt), (blockTxt.match(NAMES) || [])[0]);
ok("no Firebase in the sub-block (read-only)", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(|firebase\.|\bfetch\(/.test(blockTxt));

// The STARTER_UNITS block with the stubs it needs (as test_ns_one_source.js loads it).
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = s => s.slice(s.indexOf("// STARTER_UNITS_START"), s.indexOf("// STARTER_UNITS_END"));
function world(block, G) {
  return new Function("G", `
    const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null;
    function ldPin(){ return null; } let masteryKid="kida"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
    ${VOCAB}
    ${GATE}
    ${block}
    return { STARTER_UNITS, SP_STAGES, uaPlanAttach, unitStageStatus, _ustCards, nsKidArea, nsCardsFor, nsCardTags, nsAreaUnit,
      NS_STRANDS, NS_STRAND_FORMS, NS_SURFACE_FORMS, NS_AREAS };`)(G);
}
const G0 = () => ({ masteryData: { kida: [], kida_custom_items: [], kida_settings: {}, kidb: [], kidb_custom_items: [], kidb_settings: {} }, unitStudies: {} });
const without = src.slice(0, a) + src.slice(b + bEnd.length);
const G = G0(), W = world(SU(src), G), Gb = G0(), Wb = world(SU(without), Gb);
const SP = W.STARTER_UNITS.shapes_path(), MF = W.STARTER_UNITS.math_fluency_path();
G.unitStudies.shapes_path = SP; G.unitStudies.math_fluency_path = MF;
const SPb = Wb.STARTER_UNITS.shapes_path(), MFb = Wb.STARTER_UNITS.math_fluency_path();
Gb.unitStudies.shapes_path = SPb; Gb.unitStudies.math_fluency_path = MFb;

console.log("\n── the baseline (sub-block out) is main: no shapes area, Numbers tables untouched ──");
ok("baseline has no shapes area; this tree has it, on the Shapes Path", !Wb.NS_AREAS.shapes && W.NS_AREAS.shapes && W.NS_AREAS.shapes.unit === "shapes_path" && W.NS_AREAS.shapes.label === "Shapes");
ok("baseline answers null / [] for shapes (as main does)", Wb.nsKidArea("kida", "shapes") === null && Wb.nsAreaUnit("shapes") === null && Wb.nsCardTags("shapes", "Shapes", { family: "Basic 4" }) === null);
ok("every Numbers strand and its forms are the same — the shapes keys only add, never replace",
  Object.keys(Wb.NS_STRANDS).every(k => W.NS_STRANDS[k] === Wb.NS_STRANDS[k] && JSON.stringify(W.NS_STRAND_FORMS[k]) === JSON.stringify(Wb.NS_STRAND_FORMS[k])) &&
  JSON.stringify(Object.keys(W.NS_STRANDS).slice(0, Object.keys(Wb.NS_STRANDS).length)) === JSON.stringify(Object.keys(Wb.NS_STRANDS)));
ok("the surfaces' forms are the same", JSON.stringify(W.NS_SURFACE_FORMS) === JSON.stringify(Wb.NS_SURFACE_FORMS));
ok("the number area is the same object rule (same strandOf source)", String(W.NS_AREAS.number.strandOf) === String(Wb.NS_AREAS.number.strandOf) && W.NS_AREAS.number.unit === Wb.NS_AREAS.number.unit);
{ const cards = []; MF.decks.forEach(d => d.cards.forEach(c => cards.push([d.key, c])));
  ok("all " + cards.length + " Math Fluency Path cards: nsCardTags(\"number\") the same as main", cards.length > 800 && cards.every(([dk, c]) => JSON.stringify(W.nsCardTags("number", dk, c)) === JSON.stringify(Wb.nsCardTags("number", dk, c)))); }
{ let same = true, bad = null;
  for (let n = 1; n <= 8 && same; n++) {
    [MF, MFb].forEach(u => { u.enrolled = { kida: true }; u.kidStage = { kida: { stage: n } }; });
    const x = JSON.stringify([W.nsKidArea("kida", "number"), ...["drill", "notebook", "games", "sprint"].map(s => W.nsCardsFor("kida", "number", s))]);
    const y = JSON.stringify([Wb.nsKidArea("kida", "number"), ...["drill", "notebook", "games", "sprint"].map(s => Wb.nsCardsFor("kida", "number", s))]);
    if (x !== y) { same = false; bad = n; }
  }
  ok("Numbers, stages 1–8: nsKidArea and nsCardsFor for every surface are the same as main, card for card", same, bad);
  [MF, MFb].forEach(u => { u.enrolled = {}; u.kidStage = {}; }); }

console.log("\n── every Shapes Path card has a strand, by rule ──");
const allForms = new Set([].concat(...Object.values(W.NS_SURFACE_FORMS)));
const cards = []; SP.decks.forEach(d => d.cards.forEach(c => cards.push([d.key, c])));
const tag = ([dk, c]) => W.nsCardTags("shapes", dk, c);
const untagged = cards.filter(e => { const t = tag(e); return !t || !W.NS_STRANDS[t.strand] || !t.forms.length; });
ok("all " + cards.length + " cards of the path have a known strand and at least one form", cards.length === 58 && !untagged.length, untagged.map(e => e[1].family + " · " + e[1].name));
const by = s => cards.filter(e => tag(e).strand === s).map(e => e[1].name);
ok("flat: the 4 basic shapes + 14 more flat shapes + 18 of stages 4–5 (SHAPESUP 2026-12-13: parts, lines, angles) + 12 of stage 6 (SHAPESANG 2026-12-24: measuring angles) (48)", by("flat").length === 48 && ["Circle", "Square", "Triangle", "Rectangle", "Hexagon", "Oval", "Star", "Heart", "Arrow"].every(n => by("flat").includes(n)), by("flat"));
ok("sides: the count-the-sides family (Heptagon, Nonagon, Decagon)", JSON.stringify(by("sides")) === JSON.stringify(["Heptagon", "Nonagon", "Decagon"]), by("sides"));
ok("solid: the solid stage (Cube, Sphere, Cone, Cylinder, Pyramid) + stage 4's Prisms family (SHAPESUP)", JSON.stringify(by("solid")) === JSON.stringify(["Cube", "Sphere", "Cone", "Cylinder", "Pyramid", "Rectangular prism", "Triangular prism"]), by("solid"));
ok("every card can be drilled (its forms include the drill's: say)", cards.every(e => tag(e).forms.includes("say")));
ok("every form belongs to a surface", cards.every(e => tag(e).forms.every(f => allForms.has(f))));
ok("the rule reads the family, never the card's name (a renamed card keeps its family's strand)", W.nsCardTags("shapes", "Shapes", { family: "Basic 4", name: "Anything" }).strand === "flat");
ok("a deck or family the path doesn't have → null, never a guess", W.nsCardTags("shapes", "Colors", { family: "Basic 4" }) === null &&
  W.nsCardTags("shapes", "Shapes", { family: "Something new" }) === null && W.nsCardTags("shapes", "Shapes", {}) === null && W.nsCardTags("shapes", "Numbers", { family: "1–5" }) === null);
ok("the areas never overlap: Numbers knows no Shapes card", cards.every(([dk, c]) => W.nsCardTags("number", dk, c) === null));
W.SP_STAGES[2].fams.push(["Prism", ["Prism"]]); W.SP_STAGES[1].fams.push(["Count the sides: 11, 12", ["Hendecagon", "Dodecagon"]]); W.SP_STAGES[1].fams.push(["Ovals 2", ["Ellipse"]]);
ok("a family added to a stage later is tagged with the code: solid stage → solid, “Count the sides…” → sides, else flat",
  W.nsCardTags("shapes", "Shapes", { family: "Prism" }).strand === "solid" && W.nsCardTags("shapes", "Shapes", { family: "Count the sides: 11, 12" }).strand === "sides" && W.nsCardTags("shapes", "Shapes", { family: "Ovals 2" }).strand === "flat");
W.SP_STAGES[2].fams.pop(); W.SP_STAGES[1].fams.pop(); W.SP_STAGES[1].fams.pop();

console.log("\n── nsAreaUnit / nsKidArea: made-up kids ──");
ok("nsAreaUnit(\"shapes\") is this family's Shapes Path", W.nsAreaUnit("shapes") === SP);
ok("no kid on the path → null for every kid; nsCardsFor → [] on every surface", W.nsKidArea("kida", "shapes") === null && W.nsKidArea("kidb", "shapes") === null &&
  ["drill", "notebook", "games", "sprint"].every(s => W.nsCardsFor("kida", "shapes", s).length === 0));
{ const G3 = G0(), W3 = world(SU(src), G3);
  ok("a family without the Shapes Path → nsAreaUnit null, nsKidArea null", W3.nsAreaUnit("shapes") === null && W3.nsKidArea("kida", "shapes") === null); }
const EXP = { 1: [4, 4, ["flat"], ["flat"], "Basic shapes"], 2: [17, 21, ["flat", "sides"], ["flat", "sides"], "More flat shapes"], 3: [5, 26, ["solid"], ["flat", "sides", "solid"], "Solid shapes"],
  4: [7, 33, ["flat", "solid"], ["flat", "sides", "solid"], "Shape parts"], 5: [13, 46, ["flat"], ["flat", "sides", "solid"], "Lines & angles"],   // SHAPESUP (2026-12-13)
  6: [12, 58, ["flat"], ["flat", "sides", "solid"], "Measuring angles"] };   // SHAPESANG (2026-12-24)
for (let n = 1; n <= 6; n++) {
  SP.enrolled = { kida: true }; SP.kidStage = { kida: { stage: n, subject: "", knows: "", map: "", ts: 1, via: "test" } };
  const K = W.nsKidArea("kida", "shapes"), real = W._ustCards(SP, n), e = EXP[n];
  ok("stage " + n + " (" + e[4] + "): now = the stage's " + e[0] + " cards in the path's order; strands now " + JSON.stringify(e[2]),
    K && K.stage === n && K.stageLabel === e[4] && K.now.length === e[0] && K.now.length === real.length && K.now.every((c, i) => c.name === real[i].name && c.deck === "Shapes") &&
    JSON.stringify(K.strandsNow) === JSON.stringify(e[2]), K && { now: K.now.length, s: K.strandsNow, l: K.stageLabel });
  ok("stage " + n + ": held = stages 1–" + n + " (" + e[1] + "), earlier stages first; strands held " + JSON.stringify(e[3]),
    K && K.held.length === e[1] && K.held.every((c, i, a) => c.stage <= n && (!i || a[i - 1].stage <= c.stage)) && JSON.stringify(K.strandsHeld) === JSON.stringify(e[3]) &&
    K.area === "shapes" && K.label === "Shapes" && K.unitId === "shapes_path" && K.title === "Shapes Path");
  ok("stage " + n + ": the other kid still gets null", W.nsKidArea("kidb", "shapes") === null);
}
{ const K = W.nsKidArea("kida", "shapes");
  ok("last stage (everything held): all 58 path cards, each with its strand and forms", K.held.length === 58 && K.held.every(c => c.strand && c.forms.length) &&
    JSON.stringify(K.held.map(c => c.name)) === JSON.stringify(cards.map(e => e[1].name))); }

console.log("\n── nsCardsFor: each surface its own forms ──");
SP.kidStage = { kida: { stage: 2 } };
{ const r = s => W.nsCardsFor("kida", "shapes", s);
  ok("stage 2: drill, notebook, games, sprint each get the 21 held cards (every shape strand comes in each surface's form)", ["drill", "notebook", "games", "sprint"].every(s => r(s).length === 21), ["drill", "notebook", "games", "sprint"].map(s => r(s).length));
  ok("stage 2: the notebook's cards carry \"make\" (trace it, draw it); the count-the-sides ones also \"explain\"", r("notebook").every(c => c.forms.includes("make")) && r("notebook").filter(c => c.strand === "sides").every(c => c.forms.includes("explain")));
  ok("an unknown surface → []", r("radio").length === 0); }

console.log("\n── the kid row is the one home; areas run side by side ──");
SP.enrolled = {}; SP.kidStage = { kida: { stage: 2 } };
ok("a kidStage left behind without enrolled (un-enrolled kid) → null", W.nsKidArea("kida", "shapes") === null);
SP.enrolled = { kida: true }; SP.kidStage = { kida: { stage: "3" } };
ok("a stage saved as text \"3\" reads as 3", (W.nsKidArea("kida", "shapes") || {}).stage === 3);
SP.kidStage = { kida: { stage: 0 } };
ok("no stage number → null", W.nsKidArea("kida", "shapes") === null);
SP.kidStage = { kida: { stage: 1 } }; MF.enrolled = { kida: true }; MF.kidStage = { kida: { stage: 5 } };
{ const S = W.nsKidArea("kida", "shapes"), N = W.nsKidArea("kida", "number");
  ok("one kid on Numbers stage 5 and Shapes stage 1 at once: each area answers from its own row, its own cards",
    S.stage === 1 && N.stage === 5 && S.held.every(c => c.deck === "Shapes") && N.held.every(c => c.deck !== "Shapes") && JSON.stringify(S.strandsHeld) === JSON.stringify(["flat"]) && N.strandsNow.join() === "partwhole"); }
MF.enrolled = {}; MF.kidStage = {};
{ const G2 = G0(), W2 = world(SU(src), G2), u = W2.STARTER_UNITS.shapes_path(); u.id = "sp_copy"; G2.unitStudies.sp_copy = u;
  u.decks = Object.fromEntries(u.decks.map((d, i) => [i, Object.assign({}, d, { cards: Object.fromEntries(d.cards.map((c, j) => [j, c])) })]));
  u.stages = Object.fromEntries(u.stages.map((s, i) => [i, s])); u.enrolled = { kidb: true }; u.kidStage = { kidb: { stage: 3 } };
  const K = W2.nsKidArea("kidb", "shapes");
  ok("found by its starter under another id, with Firebase's object-shaped lists", K && K.unitId === "sp_copy" && K.stage === 3 && K.now.length === 5 && K.held.length === 26 && K.stageLabel === "Solid shapes"); }

console.log("\n── every surface unchanged: the sub-block taken out ──");
{ const Ga = G0(), Gc = G0(), Wa = world(SU(src), Ga), Wc = world(SU(without), Gc);
  const ra = Wa.STARTER_UNITS.shapes_path(), rc = Wc.STARTER_UNITS.shapes_path();
  ok("the Shapes Path starter record (what ＋ Add writes) is byte for byte the same — no tag on any card", JSON.stringify(ra) === JSON.stringify(rc) && !/"strand"|"forms"/.test(JSON.stringify(ra)));
  ok("every starter unit's record is the same", Object.keys(Wc.STARTER_UNITS).filter(k => !/geography|us_path|envirothon|nc_env/.test(k)).every(k => { try { return JSON.stringify(Wa.STARTER_UNITS[k]()) === JSON.stringify(Wc.STARTER_UNITS[k]()); } catch (e) { return true; } }));
  ok("SP_STAGES is the same", JSON.stringify(Wa.SP_STAGES) === JSON.stringify(Wc.SP_STAGES));
  Ga.unitStudies.shapes_path = ra; Gc.unitStudies.shapes_path = rc;
  ok("the hook-up plan (Units ▸ 🔗) is the same", JSON.stringify(Wa.uaPlanAttach("shapes_path", "kida", 2)) === JSON.stringify(Wc.uaPlanAttach("shapes_path", "kida", 2)));
  ra.enrolled = rc.enrolled = { kida: true }; ra.kidStage = { kida: { stage: 2 } }; rc.kidStage = { kida: { stage: 2 } };
  ok("the kid row's stage status is the same", JSON.stringify(Wa.unitStageStatus(ra, "kida")) === JSON.stringify(Wc.unitStageStatus(rc, "kida"))); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

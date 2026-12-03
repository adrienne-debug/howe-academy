// 🧮 One source for every surface — step 1 NSSOURCE (PLAN_number_sense_2026-11-25.md §6a, §6b row 3; her words 2026-11-25:
// "interchangeable" "means used by mastery, unit, notebook, games etc"). The strand + forms tags on the Math Fluency Path's
// cards and nsKidArea / nsCardsFor, the one question every surface will ask. Made-up kids only.
//  · every card of the path (the real STARTER_UNITS record) has a strand and at least one form, and the drill's form;
//  · nsKidArea for a kid on each stage 1–8, for a kid on none, for a kid whose row lacks enrolled, and with Firebase's
//    object-shaped lists; nsCardsFor per surface;
//  · NOTHING calls it yet: no line outside the block names it, and with the block taken out the starter record, the
//    hook-up plan and the stage status come out byte for byte the same — every surface is unchanged for every kid;
//  · read-only (no Firebase), no kid or family name.
//   run: node test_ns_one_source.js
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };

console.log("── wiring ──");
const a = src.indexOf("// NSSOURCE_START"), b = src.indexOf("// NSSOURCE_END\n");
ok("one NSSOURCE block, right after UNIT_STAGES_END, inside STARTER_UNITS", a === src.indexOf("// UNIT_STAGES_END\n") + "// UNIT_STAGES_END\n".length && b > a &&
  src.indexOf("// NSSOURCE_START", a + 1) < 0 && b < src.indexOf("// STARTER_UNITS_END"));
const blockTxt = src.slice(a, b), outsideAll = src.slice(0, a) + src.slice(b + "// NSSOURCE_END\n".length);
// Readers so far (her approvals 2026-11-30): step 2 NSROW — the Units kid row's read-only number-skills line; step 4 NSGAMES —
// the games' number rule; step 6 NSLADLVL (her "Yes, start them" 2026-12-01) — the Number thinking ladder's level from the stage;
// step 5 NSSPRINT (same yes) — the card sprints' number rule;
// step 3 NB_NUMSTAGE_WIRE (same yes) — the Pre-K notebook's numbers follow the stage;
// Shapes follow-up NB_SHAPESTAGE_WIRE (her "Yes, start them" 2026-12-01) — the Pre-K notebook's ⭐ Shapes Path follows the stage.
// slice 6 NB_MATHPLAY_WIRE (her words 2026-12-01, "the weekly "Make it" page") — the Pre-K Math play page's asks.
// custom paths slice 1 ROUTESEE (her "Yes, start them" 2026-12-02) — the kid row's read-only "🧭 Running beside Stage N" lines.
// custom paths slice 2 NSEXTRAS (same yes): NB_MP_LINE_WIRE hands the extras to the Math play page in the notebook's forms (NS_SURFACE_FORMS).
// Each reader's own block is cut out here; nothing else may name the source yet.
let outside = outsideAll;
for (const [s0, e0] of [["// NSROW_START", "// NSROW_END\n"], ["// NSGAMES_START", "// NSGAMES_END\n"], ["// NSLADLVL_START", "// NSLADLVL_END\n"], ["// NB_NUMSTAGE_WIRE_START", "// NB_NUMSTAGE_WIRE_END\n"], ["// NB_SHAPESTAGE_WIRE_START", "// NB_SHAPESTAGE_WIRE_END\n"], ["// NSSPRINT_START", "// NSSPRINT_END\n"], ["// NB_MATHPLAY_WIRE_START", "// NB_MATHPLAY_WIRE_END\n"], ["// ROUTESEE_START", "// ROUTESEE_END\n"], ["// NB_MP_LINE_WIRE_START", "// NB_MP_LINE_WIRE_END\n"], ["// ROUTEBUILD_START", "// ROUTEBUILD_END\n"]]) {   // ✎ ROUTEBUILD (custom paths slice 4): the kid's path reads the areas and the kid's rows
  const x = outside.indexOf(s0), y = outside.indexOf(e0);
  if (x >= 0 && y > x) outside = outside.slice(0, x) + outside.slice(y);
}
const NSNAMES = /\b(nsKidArea|nsCardsFor|nsCardTags|nsAreaUnit|_nsRows|NS_AREAS|NS_STRANDS|NS_SURFACE_FORMS|NS_STRAND_FORMS)\b/;
ok("nothing outside the block names it except its readers (NSROW kid-row line, NSGAMES games rule, NSLADLVL ladder level, NB_NUMSTAGE_WIRE notebook, NB_SHAPESTAGE_WIRE notebook shapes, NSSPRINT sprints rule, NB_MATHPLAY_WIRE Math play page, ROUTESEE kid-row path lines, NB_MP_LINE_WIRE the extras for Math play)", !NSNAMES.test(outside), (outside.match(NSNAMES) || [])[0]);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block", !NAMES.test(blockTxt), (blockTxt.match(NAMES) || [])[0]);
ok("no Firebase in the block (read-only)", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(blockTxt));

// The STARTER_UNITS block with the stubs it needs (as test_attach_mathpath_*.js load it).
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
    const has=n=>{ try{ return eval("typeof "+n)!=="undefined"; }catch(e){ return false; } };
    return { STARTER_UNITS, UA_ATTACH, uaPlanAttach, unitStageStatus, _ustCards,
      nsKidArea: has("nsKidArea")?nsKidArea:null, nsCardsFor: has("nsCardsFor")?nsCardsFor:null, nsCardTags: has("nsCardTags")?nsCardTags:null,
      NS_STRANDS: has("NS_STRANDS")?NS_STRANDS:null, NS_SURFACE_FORMS: has("NS_SURFACE_FORMS")?NS_SURFACE_FORMS:null };`)(G);
}
const G0 = () => ({ masteryData: { kida: [], kida_custom_items: [], kida_settings: {}, kidb: [], kidb_custom_items: [], kidb_settings: {} }, unitStudies: {} });
const G = G0(), W = world(SU(src), G);
const U = W.STARTER_UNITS.math_fluency_path();
G.unitStudies.math_fluency_path = U;

console.log("\n── every path card has a strand and its forms ──");
const allForms = new Set([].concat(...Object.values(W.NS_SURFACE_FORMS)));
const cards = []; U.decks.forEach(d => d.cards.forEach(c => cards.push([d.key, c])));
const untagged = cards.filter(([dk, c]) => { const t = W.nsCardTags("number", dk, c); return !t || !W.NS_STRANDS[t.strand] || !t.forms.length; });
ok("all " + cards.length + " cards of the path have a known strand and at least one form", cards.length > 800 && !untagged.length, untagged.slice(0, 5).map(e => e[0] + " · " + e[1].family + " · " + e[1].name));
ok("every card can be drilled (its forms include the drill's: say)", cards.every(([dk, c]) => W.nsCardTags("number", dk, c).forms.includes("say")));
ok("every form belongs to a surface", cards.every(([dk, c]) => W.nsCardTags("number", dk, c).forms.every(f => allForms.has(f))));
const st = (dk, fam) => (W.nsCardTags("number", dk, { family: fam }) || {}).strand;
ok("strands by the plan's examples: “42” numerals · counting the pictures how many · “4 and ? make 5” parts and wholes · “10 + 4” tens and ones · bigger compare · one more counting words · thirty… counting words",
  st("Numbers", "1–5") === "numerals" && st("Counting", "6–10") === "howmany" && st("Number Sense", "Make 5") === "partwhole" && st("Number Sense", "Teen numbers") === "placevalue" &&
  st("Number Sense", "Bigger") === "compare" && st("Number Sense", "One more · to 20") === "count" && st("Counting", "Count by 10s") === "count");
ok("Math Facts: + − and × ÷ facts · halves fractions · squares beyond · customary units measure", st("Math Facts", "+ − · 7 family") === "facts" && st("Math Facts", "× ÷ · 12s") === "facts" &&
  st("Math Facts", "Halves & fourths") === "fractions" && st("Math Facts", "Squares to 15²") === "beyond" && st("Math Facts", "Customary units") === "measure");
ok("a deck or family the code doesn't know → no tags (null), never a guess", W.nsCardTags("number", "Spelling", { family: "x" }) === null && W.nsCardTags("number", "Number Sense", { family: "Something new" }) === null && W.nsCardTags("patterns", "Patterns", { family: "AB" }) === null && W.nsCardTags("number", "Shapes", { family: "Basic 4" }) === null);   // NSSHAPES: shapes is an area now (test_ns_shapes_source.js); patterns isn't yet
ok("a new Numbers-deck family (e.g. a later 21–100 stage) is numerals by rule", st("Numbers", "Decades") === "numerals");

console.log("\n── nsKidArea: a kid on each stage, a kid on none ──");
ok("no kid on the unit → null for every kid; nsCardsFor → []", W.nsKidArea("kida", "number") === null && W.nsKidArea("kidb", "number") === null && W.nsCardsFor("kida", "number", "notebook").length === 0);
ok("an unknown area → null", W.nsKidArea("kida", "patterns") === null);
const EXP = { 1: [20, ["howmany", "numerals"]], 2: [20, ["howmany", "numerals"]], 3: [48, ["count", "compare"]], 4: [24, ["count", "placevalue"]], 5: [22, ["partwhole"]],
  6: [200, ["facts"]], 7: [313, ["facts"]], 8: [-1, ["fractions", "beyond", "measure"]] };
let heldPrev = 0;
for (let n = 1; n <= 8; n++) {
  U.enrolled = { kida: true }; U.kidStage = { kida: { stage: n, subject: "", knows: "", map: "", ts: 1, via: "test" } };
  const K = W.nsKidArea("kida", "number"), real = W._ustCards(U, n);
  const nowOk = K && K.stage === n && K.now.length === real.length && K.now.every((c, i) => c.name === real[i].name && c.deck === real[i]._dk) && (EXP[n][0] < 0 || K.now.length === EXP[n][0]);
  ok("stage " + n + " (" + (K && K.stageLabel) + "): now = the stage's " + (K && K.now.length) + " cards in order; strands now " + JSON.stringify(K && K.strandsNow), nowOk && JSON.stringify(K.strandsNow) === JSON.stringify(EXP[n][1]), K && { now: K.now.length, real: real.length, s: K.strandsNow });
  ok("stage " + n + ": held = stages 1–" + n + " (" + (K && K.held.length) + "), earlier stages first", K && K.held.length > heldPrev && K.held.every(c => c.stage <= n) && K.held.every((c, i, a) => !i || a[i - 1].stage <= c.stage) && K.label === "Numbers" && K.unitId === "math_fluency_path");
  heldPrev = K ? K.held.length : heldPrev;
  ok("stage " + n + ": the other kid still gets null", W.nsKidArea("kidb", "number") === null);
}
{ const K = W.nsKidArea("kida", "number");
  ok("stage 8: strandsHeld lists every strand the path has, in order (no Quick look yet — slice 5 adds it)", JSON.stringify(K.strandsHeld) === JSON.stringify(["count", "howmany", "numerals", "compare", "partwhole", "placevalue", "facts", "fractions", "beyond", "measure"]), K.strandsHeld); }

console.log("\n── nsCardsFor: each surface its own forms ──");
U.kidStage = { kida: { stage: 3 } };
{ const dr = W.nsCardsFor("kida", "number", "drill"), nb = W.nsCardsFor("kida", "number", "notebook"), gm = W.nsCardsFor("kida", "number", "games"), sp = W.nsCardsFor("kida", "number", "sprint");
  ok("stage 3: the drill may use all 88 held cards", dr.length === 88, dr.length);
  ok("stage 3: notebook, games, sprints each get the cards that come in their forms", nb.length === 88 && gm.length === 88 && sp.length === 88 - 10, [nb.length, gm.length, sp.length]);
  ok("an unknown surface → []", W.nsCardsFor("kida", "number", "radio").length === 0); }

console.log("\n── the kid row is the one home ──");
U.enrolled = {}; U.kidStage = { kida: { stage: 2 } };
ok("a kidStage left behind without enrolled (un-enrolled kid) → null", W.nsKidArea("kida", "number") === null);
U.enrolled = { kida: true }; U.kidStage = { kida: { stage: "2" } };
ok("a stage saved as text \"2\" reads as 2", (W.nsKidArea("kida", "number") || {}).stage === 2);
U.kidStage = { kida: { stage: 0 } };
ok("no stage number → null", W.nsKidArea("kida", "number") === null);
{ const G2 = G0(), W2 = world(SU(src), G2), u = W2.STARTER_UNITS.math_fluency_path(); u.id = "mfp_copy"; G2.unitStudies.mfp_copy = u;
  u.decks = Object.fromEntries(u.decks.map((d, i) => [i, Object.assign({}, d, { cards: Object.fromEntries(d.cards.map((c, j) => [j, c])) })]));
  u.stages = Object.fromEntries(u.stages.map((s, i) => [i, s])); u.enrolled = { kidb: true }; u.kidStage = { kidb: { stage: 5 } };
  const K = W2.nsKidArea("kidb", "number");
  ok("found by its starter under another id, with Firebase's object-shaped lists", K && K.unitId === "mfp_copy" && K.stage === 5 && K.now.length === 22 && K.stageLabel === "Number partners"); }

console.log("\n── every surface unchanged: the block taken out ──");
{ const without = SU(src.slice(0, a) + src.slice(b + "// NSSOURCE_END\n".length));
  const Ga = G0(), Gb = G0(), Wa = world(SU(src), Ga), Wb = world(without, Gb);
  ok("the block-free STARTER_UNITS has no ns helpers", Wb.nsKidArea === null && Wb.NS_STRANDS === null);
  const ra = Wa.STARTER_UNITS.math_fluency_path(), rb = Wb.STARTER_UNITS.math_fluency_path();
  ok("the Math Fluency Path starter record (what ＋ Add writes) is byte for byte the same — no tag on any card", JSON.stringify(ra) === JSON.stringify(rb) && !/"strand"|"forms"/.test(JSON.stringify(ra)));
  ok("every starter unit's record is the same", Object.keys(Wb.STARTER_UNITS).filter(k => !/geography|us_path|envirothon|nc_env/.test(k)).every(k => { try { return JSON.stringify(Wa.STARTER_UNITS[k]()) === JSON.stringify(Wb.STARTER_UNITS[k]()); } catch (e) { return true; } }));
  Ga.unitStudies.math_fluency_path = ra; Gb.unitStudies.math_fluency_path = rb;
  ok("the hook-up plan (Units ▸ 🔗) is the same", JSON.stringify(Wa.uaPlanAttach("math_fluency_path", "kida", 5)) === JSON.stringify(Wb.uaPlanAttach("math_fluency_path", "kida", 5)));
  ra.enrolled = rb.enrolled = { kida: true }; ra.kidStage = { kida: { stage: 2 } }; rb.kidStage = { kida: { stage: 2 } };
  ok("the kid row's stage status is the same", JSON.stringify(Wa.unitStageStatus(ra, "kida")) === JSON.stringify(Wb.unitStageStatus(rb, "kida")));
  ok("notebooks.js is untouched by this step (no NS reader there)", !/nsKidArea|NSSOURCE/.test(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

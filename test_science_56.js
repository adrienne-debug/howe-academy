// 🔬 SCI56 — 5th and 6th grade science on top of Science Starters, three catch-up stages for 3rd–4th grade (body systems,
// simple machines, the planets), Lincoln's loose science words moved into the unit, and the weekly Science notebook page.
// Adrienne 2026-12-25, on the 5th–6th readiness check ("so what we did for each age group to close the gaps please do for 5th
// 6th and then after you do research if u find holes of things and then they have lower levels that should have been learned
// and isnt covered then add those to the units and make sure all is hooked up to the lower subjects") and her rule 2026-12-18
// (everything a kid learns in the notebook comes from a unit that is on and feeds the drill). Made-up cards only.
// Run: node test_science_56.js
//   1. index.html: one SCI56 block inside SCISTART, dated; fourteen stages 16–29; same Science flip deck; every card has a back
//   2. nothing below stage 16 changed: stages, cards, order, backs, pictures; Lucy's and Ellis's rows
//   3. Lincoln's words are the seed list: 29 of his 30, exact names, exact backs, each once — so his cards are never written
//   4. a brand-new 5th grader joins at stage 19, a 6th grader at stage 25; a kid on stage 15 moves up to 16; targeted writes only
//   4b. Lincoln hooks up at stage 19: his cards stay untouched, the new stage-19 words join his list with their backs
//   5. notebooks.js: the page's table is the unit's; who gets the page; what is on it; never ahead of the drill
//   6. the fixture: test_fixtures/science_56_out.js takes SCI56 and NB_SCI56 out (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const FX78 = require("./test_fixtures/science_78_out.js");   // SCI78 (2026-12-28): the 7th–8th grade stages are taken out first — this test holds the unit as it stood on 2026-12-25
const HTML = FX78.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), NBSRC = FX78.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FX = require("./test_fixtures/science_56_out.js");
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const bank = k => { const i = HTML.indexOf("const MAST_" + k + "_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); };
const VOCAB = (() => { const i = HTML.indexOf("const MAST_VOCAB_DEFS={"); return HTML.slice(i, HTML.indexOf("\nif(typeof _wrSlashDefs", i)); })();
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } throw new Error("open " + n); };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys",
    "haBuildUnitInsight", "_unitCharDeck", "_unitPortrait", "_nbActKeys", "_unitActs", "mastTierAtLeast"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function nbUnitDays(){ return []; } function uapSpec(u,a){ return {key:a.key,title:a.title}; }
    const MAST_TIER_ORDER=["daily","every_other_day","every_third_day","weekly","bi_weekly","monthly","learned","graduated"];
    let masteryKid="kida"; ${bank("LUCY")} ${bank("ELLIS")} ${bank("LINCOLN")}
    const MAST_BANK_MAP={lucy:MAST_LUCY_BANK,ellis:MAST_ELLIS_BANK,lincoln:MAST_LINCOLN_BANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, uaPlanAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      haBuildUnitInsight, MAST_LINCOLN_BANK, MAST_VOCAB_DEFS, mastFullBank,
      s56: (typeof SCI56_SEED!=="undefined") ? { SCI56_SEED, SCI56_STAGES, SCI56_PIC } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// SCI56_START", B = "// SCI56_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) === HTML.indexOf("// SCI34_END\n") + "// SCI34_END\n".length && HTML.indexOf(B) + B.length === HTML.indexOf("// SCISTART_END"), "one SCI56 block, the last thing inside SCISTART (right after the 3rd–4th block)");
ok(/2026-12-25/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § SCI56/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
{ const notes = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8"), i = notes.indexOf("\n## SCI56");
  ok(i > 0 && notes.indexOf("\n## ", i + 5) > 0, "NOTES_app_blocks.md has its section, and not at the end of the file"); }
const w = boot(HTML), old = boot(OLDHTML), S = w.s56, LW = w.MAST_LINCOLN_BANK.Science;
const u = w.STARTER_UNITS.science_starters(), uOld = old.STARTER_UNITS.science_starters();
ok(u.id === "science_starters" && u.starter === "science_starters" && u.starterVer === 4 && uOld.starterVer === 3 && u.title === "Science Starters", "the same unit, starterVer 3 → 4 (＋ Add the new stages)");
ok(u.family === "science", "the record names its unit family: science");
const LABELS = ["Body systems (3rd\u20134th)", "Simple machines (3rd\u20134th)", "The planets (3rd\u20134th)", "Matter & its particles", "Mixtures & changes", "Food webs & cycles of matter", "Earth\u2019s systems & water",
  "Stars, gravity & seasons", "Fair tests", "Cells", "Energy & heat", "Plates & the rock cycle", "Weather & climate", "Atoms & elements"];
const NS = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29];
{ const s = u.stages.filter(x => x.n >= 16);
  ok(J(s.map(x => x.n)) === J(NS) && J(s.map(x => x.label)) === J(LABELS) && s.every(x => x.weeklyFrom === 0), "fourteen new stages, numbered 16–29", u.stages.map(x => x.n + " " + x.label));
  ok(J(u.stages.map(x => x.n)) === J([-3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].concat(NS)), "all stages in number order, no 0");
  ok(s.every(x => x.openFrom === undefined && x.sideOnly === undefined), "plain stages: none opens early, none is side-only (nothing new beside ➡)"); }
const deck = u.decks[0], all = deck.cards, cards = all.filter(c => c.stage >= 16), back = {}; all.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n);
ok(u.decks.length === 1 && deck.key === "Science" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "still one deck: Science (flip), two new cards at a time");
ok(J(NS.map(n => st(n).length)) === J([22, 13, 15, 16, 16, 18, 18, 15, 19, 19, 18, 18, 17, 19]) && cards.length === 243 && all.length === 496, "cards per stage: 22, 13, 15 · 16, 16, 18, 18, 15, 19 · 19, 18, 18, 17, 19 (243 new; the deck is 496)", NS.map(n => st(n).length));
ok(cards.every(c => c.name && typeof c.def === "string" && c.def && c.family) && cards.every((c, i) => c.order === 254 + i && (!i || c.stage >= cards[i - 1].stage)), "every new card has a name, a back and a group; order 254 up, in stage order");
ok(new Set(all.map(c => c.name.toLowerCase())).size === all.length && all.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique across the whole deck (whatever the capitals), legal keys", all.map(c => c.name.toLowerCase()).filter((n, i, a) => a.indexOf(n) !== i));
ok(NS.every(n => new Set(st(n).map(c => c.family)).size >= 2), "every new stage has two or more groups");
ok(cards.every(c => /^[A-Za-z][A-Za-z'-]*( [A-Za-z][A-Za-z'-]*){0,3}$/.test(c.name) && c.name.length <= 22), "every card is a short name of one to four words, never a question", cards.filter(c => !/^[A-Za-z][A-Za-z'-]*( [A-Za-z][A-Za-z'-]*){0,3}$/.test(c.name) || c.name.length > 22).map(c => c.name));
const mine = cards.filter(c => LW.indexOf(c.name) < 0);
ok(mine.every(c => !new RegExp("\\b" + c.name + "\\b", "i").test(c.def)), "no new back says its own word", mine.filter(c => new RegExp("\\b" + c.name + "\\b", "i").test(c.def)).map(c => c.name));
ok(mine.every(c => !/\b(he|she|his|her)\b/i.test(c.def) && c.def.length <= 110), "backs name no child and are one or two short sentences", mine.filter(c => c.def.length > 110).map(c => c.name));
ok(mine.every(c => { const d = w.MAST_VOCAB_DEFS[c.name.toLowerCase()]; return !d || d === c.def; }) && back.variable === w.MAST_VOCAB_DEFS.variable && back.evidence === w.MAST_VOCAB_DEFS.evidence, "a new word that already has a built-in back uses that back (variable, evidence)", mine.filter(c => w.MAST_VOCAB_DEFS[c.name.toLowerCase()]).map(c => c.name));
ok(back.lever === "a bar that turns on a fixed point to lift or move something, like a seesaw" && back.Jupiter === "the fifth planet from the sun, and the largest planet" && back.matter === "anything that has mass and takes up space" &&
  back["fair test"] === "a test in which only one thing is changed at a time" && back.proton === "a particle with a positive charge in the center of an atom", "a few backs, by name");
ok(["skeletal system", "muscular system", "circulatory system", "respiratory system", "digestive system", "nervous system"].every(n => st(16).some(c => c.name === n)), "Body systems: bones, muscles, heart and lungs, digestion, brain and nerves");
ok(["lever", "wheel and axle", "pulley", "inclined plane", "wedge", "screw"].every(n => st(17).some(c => c.name === n)) && J(st(18).map(c => c.name).filter(n => /^[A-Z]/.test(n))) === J(["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"]), "Simple machines: all six; The planets: all eight by name, in order from the sun");
ok(["particle", "conservation of matter", "solubility"].every(n => st(19).some(c => c.name === n)) && ["solution", "dissolve", "chemical reaction"].every(n => st(20).some(c => c.name === n)) &&
  ["food web", "decay", "invasive species"].every(n => st(21).some(c => c.name === n)) && ["geosphere", "hydrosphere", "biosphere", "groundwater", "glacier"].every(n => st(22).some(c => c.name === n)) &&
  ["apparent brightness", "gravitational force", "tilt", "solstice"].every(n => st(23).some(c => c.name === n)) && ["hypothesis", "fair test", "independent variable", "criteria", "constraint"].every(n => st(24).some(c => c.name === n)), "the 5th grade words are in their stages (19–24)");
ok(["cell", "vacuole", "unicellular"].every(n => st(25).some(c => c.name === n)) && ["chemical energy", "conservation of energy", "inertia"].every(n => st(26).some(c => c.name === n)) &&
  ["mantle", "tectonic plate", "Pangaea", "rock cycle"].every(n => st(27).some(c => c.name === n)) && ["air pressure", "front", "cumulus", "greenhouse effect"].every(n => st(28).some(c => c.name === n)) &&
  ["proton", "electron", "molecule", "periodic table"].every(n => st(29).some(c => c.name === n)), "the 6th grade words are in their stages (25–29)");
ok(!cards.some(c => /puberty|hormone|reproduc|pregnan/i.test(c.name + " " + c.def)), "no growing-up topic is here (those stay a parent's choice on the Health and Safety Path)");
const V = u.visuals || {};
ok(Object.keys(S.SCI56_PIC).every(n => V["Science_" + n] === S.SCI56_PIC[n] && cards.some(c => c.name === n)) && Object.keys(V).every(k => /^Science_/.test(k) && back[k.slice(8)]), "pictures ride the unit; every picture belongs to a card", Object.keys(S.SCI56_PIC).filter(n => !cards.some(c => c.name === n)));
ok(/5th grade science/.test(u.desc) && /6th grade science/.test(u.desc) && u.desc.indexOf(uOld.desc) === 0, "the unit's description keeps its words and says what was added");

console.log("\n2. Nothing below stage 16 changed");
ok(J(all.slice(0, 253)) === J(uOld.decks[0].cards) && uOld.decks[0].cards.length === 253, "the first 253 cards are the same cards: name, back, group, stage, order");
ok(J(u.stages.filter(x => x.n < 16)) === J(uOld.stages), "stages −3 to 15: same numbers, same labels");
ok(Object.keys(uOld.visuals).every(k => V[k] === uOld.visuals[k]) && J(u.activities) === J(uOld.activities), "their pictures and the three activity pages are as they were");
ok(J(w.UA_ATTACH.science_starters.lucy) === J(old.UA_ATTACH.science_starters.lucy) && J(w.UA_ATTACH.science_starters.ellis) === J(old.UA_ATTACH.science_starters.ellis) && J(Object.keys(w.UA_ATTACH.science_starters)) === J(["lucy", "ellis", "lincoln"]), "Lucy's and Ellis's hook-up rows are as they were; Lincoln's is the only new one");
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "science_starters").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }), "no other starter unit changed; the list of units is the same");
ok(Object.keys(old.UA_ATTACH).filter(k => k !== "science_starters").every(k => J(old.UA_ATTACH[k]) === J(w.UA_ATTACH[k])) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "no other hook-up row or How-to changed");

console.log("\n3. Lincoln's words are the seed list");
const SEEDED = LW.filter(n => n !== "photosynthesis");
ok(LW.length === 30 && new Set(LW).size === 30 && SEEDED.length === 29, "his built-in list has 30 words; photosynthesis is already the unit's card");
ok(J(Object.keys(S.SCI56_SEED).sort()) === J(SEEDED.slice().sort()), "SCI56_SEED is exactly his other 29 words");
ok(SEEDED.every(n => S.SCI56_SEED[n] && S.SCI56_SEED[n] === w.MAST_VOCAB_DEFS[n]), "every back is the one his card shows today, letter for letter", SEEDED.filter(n => S.SCI56_SEED[n] !== w.MAST_VOCAB_DEFS[n]));
ok(LW.every(n => all.filter(c => c.name === n).length === 1 && back[n] === w.MAST_VOCAB_DEFS[n]), "each of his 30 words is a card of the unit once, same name, same back");
ok(all.find(c => c.name === "photosynthesis").stage === 9 && J(all.find(c => c.name === "photosynthesis")) === J(uOld.decks[0].cards.find(c => c.name === "photosynthesis")), "photosynthesis stays the stage-9 card it was");
ok(J(NS.map(n => st(n).filter(c => LW.indexOf(c.name) >= 0).length)) === J([0, 0, 0, 2, 3, 0, 0, 0, 0, 10, 6, 5, 0, 3]), "where his words went: 2 Matter, 3 Mixtures & changes, 10 Cells, 6 Energy & heat, 5 Plates, 3 Atoms & elements", NS.map(n => st(n).filter(c => LW.indexOf(c.name) >= 0).length));

console.log("\n4. A new kid joins; a kid on the unit moves up");
const WR = /^(mastery\/kid[abc](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/science_starters\/(kidStage|enrolled)\/kid[abc])$/;
{ w.G.unitStudies.science_starters = u; const md = w.G.masteryData;
  ok(!w.uaLocked(u, "kida") && !w.uaSpec(u, "kida"), "no hook-up row for any other kid: the plain way (Mom picks the stage)");
  w.unitStageFormOpen("science_starters", "kida"); w.unitStageFormSet("stage", "19"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Science");
  ok(J(it.map(i => i.prompt)) === J(["matter", "mass"]) && it.every(i => i.status === "introduction" && i.answer === back[i.prompt]), "5th grade start (stage 19): matter and mass start learning, each with its back", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  ok((md.kida_settings.cat_modes || {}).Science === "flip" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(w.mastFullBank("kida").Science) === J(st(19).map(c => c.name)), "only the stage-19 cards are on the kid's list; the other stages wait");
  w.G.writes.length = 0;
  w.unitStageFormOpen("science_starters", "kidb"); w.unitStageFormSet("stage", "25"); w.unitStageEnroll();
  const mb = (md.kidb || []).filter(i => i.subject === "Science");
  ok(J(mb.map(i => i.prompt)) === J(["cell", "organelle"]) && w.G.writes.every(x => WR.test(x[1])) && u.kidStage.kidb.stage === 25, "6th grade start (stage 25): cell and organelle start", mb.map(i => i.prompt));
  w.unitStageFormOpen("science_starters", "kidc"); w.unitStageFormSet("stage", "15"); w.unitStageEnroll();
  const s15 = w.unitStageStatus(u, "kidc");
  ok(s15 && s15.stage === 15 && s15.next && s15.next.n === 16 && s15.next.label === "Body systems (3rd\u20134th)" && !s15.side, "a kid on stage 15 has Body systems next, and nothing is offered beside ➡", s15 && s15.next);
  u.kidStage.kidc.stage = 18; const s18 = w.unitStageStatus(u, "kidc");
  ok(s18 && s18.next && s18.next.n === 19 && s18.next.label === "Matter & its particles", "after The planets comes the first 5th grade stage", s18 && s18.next);
  u.kidStage.kida.stage = 29; const s29 = w.unitStageStatus(u, "kida");
  ok(s29 && s29.stage === 29 && !s29.next, "stage 29 is the last one", s29 && s29.next);
  u.kidStage.kida.stage = 19;
  u.enrolled = u.enrolled || {}; u.enrolled.kida = true;
  const ins = w.haBuildUnitInsight("kida", u);
  ok(ins && ins.unitId === "science_starters" && J(ins.learning.map(c => c.name)) === J(["matter", "mass"]) && ins.learning.every(c => c.group === "What matter is" && c.bio === back[c.name]), "the notebook's unit block gets the words being learned, each with its group and meaning", ins && ins.learning);
}

console.log("\n4b. Lincoln hooks up, and his cards are not touched");
{ const w2 = boot(HTML), u2 = w2.STARTER_UNITS.science_starters(), md = w2.G.masteryData; w2.G.unitStudies.science_starters = u2;
  // his live cards (made up): 29 of his words on the ladder, one still learning, one of his own that is no unit card
  md.lincoln = LW.slice(0, 29).map((n, i) => ({ id: "ln_" + i, subject: "Science", prompt: n, status: "active", tier: i % 2 ? "weekly" : "monthly", next_due: 100 + i, consecutive_correct: i }))
    .concat([{ id: "ln_l", subject: "Science", prompt: LW[29], status: "introduction", tier: "daily", tally_dots: 2 }, { id: "ln_own", subject: "Science", prompt: "black hole", status: "active", tier: "weekly" },
      { id: "ln_v", subject: "Vocabulary", prompt: "matter", status: "active", tier: "monthly" }]);
  md.lincoln_settings = { cat_modes: { Science: "flip" }, cat_intro_max: { Science: 3 }, definitions: { "black hole": "a place in space where gravity is very strong" } };
  const before = J(md.lincoln), beforeSet = J(md.lincoln_settings);
  ok(J(w2.UA_ATTACH.science_starters.lincoln) === J({ stage: 19, fill: true, backs: true, keepLater: true, strayOk: true }) && w2.uaLocked(u2, "lincoln"), "his row: stage 19, through the hook-up (the plain start stays closed for him)");
  ok(w2.uaLocked(u2, "lucy") && w2.uaLocked(u2, "ellis") && !w2.uaLocked(u2, "kida"), "Lucy's and Ellis's hook-ups are still there; another kid has none");
  w2.unitStageFormOpen("science_starters", "lincoln"); w2.unitStageEnroll();
  ok(J(md.lincoln) === before && !w2.G.writes.length, "the plain start does nothing for him");
  const P = w2.uaPlanAttach("science_starters", "lincoln", 1234);
  ok(P.ok && P.sum.stage === 19 && P.sum.label === "Matter & its particles" && P.sum.total === 16, "the plan is good: Stage 19 · Matter & its particles", P.why);
  ok(P.sum.liveKept === 2 && P.sum.earlier === 1 && P.sum.later === 27 && J(P.sum.stray) === J(["Science · black hole"]) && !P.sum.backDiffers.length, "his 2 stage-19 cards count as they are, photosynthesis (stage 9) and his 27 cards of later stages are kept, his own card is left as it is; no back differs", P.sum);
  const newW = st(19).map(c => c.name).filter(n => LW.indexOf(n) < 0);
  ok(newW.length === 14 && J(P.sum.added) === J(newW) && J(P.sum.backsAdded) === J(newW), "the 14 new stage-19 cards join his list, each with its back", [P.sum.added, P.sum.backsAdded]);
  const paths = P.writes.map(x => x.path);
  ok(paths.every(p => /^(unitStudies\/science_starters\/(enrolled|kidStage)\/lincoln|mastery\/lincoln_custom_items\/\d+|mastery\/lincoln_settings\/definitions\/[^\/]+)$/.test(p)) && !paths.some(p => /^mastery\/lincoln(\/|$)/.test(p)), "writes: enrolled, the marker, list entries and backs — never a card, never his deck's style", paths);
  ok(P.writes.filter(x => /_custom_items/.test(x.path)).every(x => J(Object.keys(x.value)) === J(["cat", "name"]) && x.value.cat === "Science"), "a list entry is {cat, name} only");
  P.writes.forEach(x => { if (/kidStage/.test(x.path)) { u2.kidStage = u2.kidStage || {}; u2.kidStage.lincoln = x.value; } else if (/enrolled/.test(x.path)) { u2.enrolled = u2.enrolled || {}; u2.enrolled.lincoln = true; } });
  ok(J(md.lincoln) === before && J(md.lincoln_settings) === beforeSet, "making the plan changed none of his cards or settings");
  const stt = w2.unitStageStatus(u2, "lincoln");
  ok(stt && stt.stage === 19 && stt.total === 16 && stt.next && stt.next.n === 20, "on his row: Matter & its particles; Mixtures & changes is next", stt);
  ok(J(w2.mastFullBank("lincoln").Science.slice(0, 30)) === J(LW), "his own list keeps its order");
  u2.kidStage.lincoln.stage = 25; const s25 = w2.unitStageStatus(u2, "lincoln");
  ok(s25 && s25.stage === 25 && s25.total === 19 && s25.on === 10, "on stage 25, his 10 cell cards already count: 10 of 19 on the ladder", s25);
}

console.log("\n5. notebooks.js: the Science page");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const na = NBSRC.indexOf("  // NB_SCI56_START"), ne = NBSRC.indexOf("  // NB_SCI56_END\n"), nblk = NBSRC.slice(na, ne);
ok(na > 0 && ne > na && once(NBSRC, "// NB_SCI56_START") && /2026-12-25/.test(nblk) && /2026-12-18/.test(nblk) && !FB.test(nblk), "one NB_SCI56 block, dated, writes nothing");
const TB = (() => { const m = /var SC56 = (\[[\s\S]*?\n  \]);\n/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
{ const want = S.SCI56_STAGES.map(s => [s.n, s.label, s.fams.map(f => [f[0], f[1].map(c => Array.isArray(c) ? c[0] : c).join("^")])]);
  ok(TB && J(TB.map(s => [s[0], s[1], s[3].map(f => [f[0], f[1]])])) === J(want), "the page's table is the unit's: every stage, label, group and card name, in order");
  ok(TB.every(s => typeof s[2] === "string" && /^(Draw|Find|Plan) /.test(s[2]) && s[3].every(f => /[?.]$/.test(f[2]) && f[2].length > 20 && f[3] && f[3].length <= 200)), "every stage has something to draw; every group has a question and an answer for the grown-up");
  ok(TB.every(s => s[3].every(f => !f[1].split("^").some(nm => back[nm] && f[2].indexOf(back[nm]) >= 0))), "no question prints a card's back");
  ok(TB.every(s => s.length === 5 && Number.isInteger(s[4]) && s[4] >= -1 && s[4] < s[3].length), "every stage says which group its drawing is about (or the whole stage)"); }
const NB = load(NBSRC), OLD = load(OLDNB);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (p, s, subj) => ({ subject: subj || "Science", prompt: p, status: s || "active" });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const upTo = (n, learn, from) => cards.filter(c => c.stage <= n && c.stage >= (from || 16)).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active"));
const pageOf = (h) => { const i = h.indexOf('<div class="page-label">Science — Week'); if (i < 0) return ""; const a = h.indexOf('<div class="page"', i), b = h.indexOf("\n</div>", a); return h.slice(i, b + 7); };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const wordsOf = (pg) => pg.split('class="sc-word"').slice(1).map(h => txt("<" + h.split("</div>")[0] + "</div>").replace(/^[^>]*>/, "").trim());
const boxOf = (pg, head) => { const i = pg.indexOf(head); if (i < 0) return ""; const j = pg.indexOf('<div class="sc-box"', i); return pg.slice(i, j < 0 ? pg.length : j); };
const chipsOf = (h) => h.split('class="sc-chip"').slice(1).map(x => txt("<" + x.split("</span>")[0]).replace(/^[^>]*>/, "").trim());
const sortHeads = (pg) => pg.split('class="sc-sort"').slice(1).map(h => txt("<" + h.split("</div>")[0] + "</div>").replace(/^[^>]*>/, "").trim());
const qOf = (pg) => { const m = /class="sc-q"[^>]*>([^<]*)</.exec(pg); return m ? txt(m[1]) : ""; };
const other = [C("Red", "active", "Colors"), C("plant", "active"), C("life cycle", "introduction"), C("solar system", "active")];   // Science cards of stages below 16 never make the page
const L56 = { kidName: "Taylor", grade: "5th grade", notebookType: "lib56" };
const KIDS = [["Lincoln's", "lincoln", {}], ["the library's (5th grade)", "zed", L56], ["the library's (6th grade)", "zed", { kidName: "Sam", grade: "6th grade", notebookType: "lib56" }],
  ["the library's (4th grade)", "zed", { kidName: "Makenzie", grade: "4th grade", notebookType: "lib34" }]];
KIDS.forEach(([label, kid, ex]) => {
  const items = other.concat(upTo(19, ["matter", "mass"]));
  const g1 = NB.generate(kid, ctx(kid, items, ex)), g0 = NB.generate(kid, ctx(kid, other, ex)), o0 = OLD.generate(kid, ctx(kid, other, ex)), o1 = OLD.generate(kid, ctx(kid, items, ex));
  const pg = pageOf(g1.student);
  ok(pg && g1.student.split("Science — Week").length === 2 && g0.student.indexOf("Science — Week") < 0 && g0.student.indexOf("sc-box") < 0, label + " notebook: one Science page for a kid with cards of stages 16 and up, none without");
  ok(J(g0) === J(o0), label + ": with no such card the whole notebook (child's and grown-up's) is byte for byte as before");
  ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === o1.student.replace(/\n+/g, "\n"), label + ": that page is the only difference in the child's book");
  ok(!/\{\{[a-z]+:/.test(pg) && pg.indexOf("undefined") < 0 && pg.indexOf("NaN") < 0, label + ": the page is painted in the notebook's own colors (no token left, nothing undefined)", (pg.match(/\{\{[a-z]+:[^}]*\}\}/) || [])[0]);
  const tagged = NB.generate(kid, ctx(kid, items, Object.assign({ nbPageTags: true }, ex))).student, ti = tagged.indexOf('<div class="page-label">Science — Week');
  ok(/^<div class="page" data-nb-day="week" data-nb-name="Science"/.test(tagged.slice(tagged.indexOf('<div class="page"', ti))), label + ": on the tablet the page is tagged for the week, named Science");
});
["julian", "lucy", "ellis"].forEach(kid => { const items = other.concat(upTo(19, ["matter"]));
  ok(J(NB.generate(kid, ctx(kid, items, {}))) === J(OLD.generate(kid, ctx(kid, items, {}))), kid + "'s own notebook is not given the page (as before, byte for byte)"); });
{ const g = NB.generate("zed", ctx("zed", upTo(19, ["matter", "mass"]), L56)), g0 = NB.generate("zed", ctx("zed", [], L56));
  ok(/Science — from the Science drill cards \(Units ▸ Science Starters, Stage 19\)\./.test(g.parent) && /Sort them: /.test(g.parent) && /Think it through: The bowling ball, both times/.test(g.parent) && g0.parent.indexOf("Science — from") < 0, "the library notebook's grown-up guide names the page and gives the answers");
  ok(g.student.indexOf("Science — Week") < g.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page"); }
const pk = (items, wk) => pageOf(NB.generate("zed", ctx("zed", items, L56, wk)).student);
{ const items = upTo(19, ["matter", "mass"]), have = new Set(items.map(i => i.prompt)), p = pk(items);
  ok(J(wordsOf(p)) === J(["matter", "mass"]), "my science words: the cards being learned", wordsOf(p));
  ok(/Stage 19 · Matter &amp; its particles/.test(p), "the page says the stage the week is about");
  const sb = boxOf(p, "Sort them"), heads = sortHeads(p), bankW = chipsOf(sb);
  const fams = {}; cards.forEach(c => { (fams[c.family] = fams[c.family] || []).push(c.name); });
  ok(heads.length === 2 && heads[0] === "What matter is" && heads.every(h => fams[h] && st(19).some(c => c.family === h)) && bankW.length >= 4 && bankW.length <= 8 && bankW.every(n => have.has(n) && heads.some(h => fams[h].indexOf(n) >= 0)), "sort them: two groups of the week's own stage, the words all the child's own", [heads, bankW]);
  ok(qOf(p) === "A bowling ball and a beach ball are about the same size. Which has more mass? Which is more dense? Why?", "think it through: the question of the group being learned", qOf(p));
  const db = boxOf(p, "Draw and label"), lab = chipsOf(db);
  ok(/Draw the particles in a solid, in a liquid and in a gas/.test(txt(db)) && lab.length === 8 && lab.every(n => st(19).some(c => c.name === n) && have.has(n)), "draw and label: the stage's picture, with up to eight of the child's words from that stage", lab);
  const printed = txt(p);
  let rest = printed; Array.from(have).sort((x, y) => y.length - x.length).forEach(n => { rest = rest.split(n).join(" "); });   // the child's own names taken out first ("conservation of matter" is not the card "conservation")
  ok(cards.filter(c => !have.has(c.name) && c.name.length > 5).every(c => !new RegExp("\\b" + c.name + "\\b").test(rest)), "no card the child does not have is printed (never ahead of the drill)", cards.filter(c => !have.has(c.name) && c.name.length > 5 && new RegExp("\\b" + c.name + "\\b").test(rest)).map(c => c.name));
  ok(items.every(i => printed.indexOf(back[i.prompt]) < 0) && printed.indexOf("The bowling ball, both times") < 0, "no meaning and no answer is printed on the child's page"); }
{ const p = pk([C("matter", "introduction")]);
  ok(J(wordsOf(p)) === J(["matter"]) && p.indexOf("Sort them") < 0 && p.indexOf("Think it through") < 0 && /Draw and label/.test(p) && J(chipsOf(boxOf(p, "Draw and label"))) === J(["matter"]), "a child with one card: the word and the drawing only (no sort, no question about cards not yet met)"); }
{ const p = pk(upTo(18)), ws = wordsOf(p);
  ok(ws.length === 3 && ws.every(n => cards.some(c => c.name === n && c.stage <= 18)) && /Stage 1[678] · /.test(p), "with nothing being learned, three learned cards take a turn", ws);
  const a = pk(upTo(18), "week7"), b = pk(upTo(18), "week7"), c = pk(upTo(18), "week8");
  ok(a === b && a !== c, "the same week prints the same page again; another week is different"); }
{ const p = pk(upTo(27, ["Pangaea", "fault"], 19)), lab = chipsOf(boxOf(p, "Draw and label"));
  ok(/Draw the inside of Earth/.test(txt(p)) && J(lab.slice(0, 4)) === J(["mantle", "outer core", "inner core", "tectonic plate"]) && lab.length === 8, "the words of the group the drawing is about come first (Earth's layers for the inside of Earth)", lab); }
{ const p = pk(upTo(29, ["proton"], 29).concat(upTo(25)));
  ok(/Stage 29 · Atoms &amp; elements/.test(p) && qOf(p) === "Which particles are in the center of an atom? Which ones move around it?" && /Draw a model of an atom/.test(txt(p)), "a 6th grader on Atoms & elements gets that stage's question and picture", qOf(p)); }
ok(pk([C("Stone Age", "active", "World History"), C("matter", "active", "Vocabulary"), C("some other card", "introduction")]) === "", "a card of another deck, or a Science card the unit does not have, makes no page");
{ // every stage's page builds and fits the same frame: four boxes at most, one page
  const bad = NS.filter(n => { const p = pk(upTo(n, [st(n)[0].name, st(n)[1].name], n)); return !p || p.split('class="sc-box"').length - 1 !== 4 || p.indexOf("undefined") >= 0 || !new RegExp("Stage " + n + " · ").test(p); });
  ok(!bad.length, "every stage 16–29 builds its page with all four boxes", bad); }

console.log("\n6. The fixture");
ok(FX.controlChain === "2026-12-25s" && OLDHTML.indexOf("SCI56") < 0 && OLDHTML.length === HTML.length - blk.length && FX.out(OLDHTML) === OLDHTML, "science_56_out.out cuts the block from index.html and nothing else; a tree without it comes back as it is");
ok(!/scNbPages|SC56|NB_SCI56/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && (NBSRC.match(/^    scNbPages\(/gm) || []).length === 2, "science_56_out.nb cuts NB_SCI56 and its two hook-up lines from notebooks.js");
ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("SCI56") < 0 && require("./test_fixtures/science_34_out.js").out(HTML).indexOf("SCI") === require("./test_fixtures/science_34_out.js").out(OLDHTML).indexOf("SCI"), "control_chain.js finds the fixture by itself; science_34_out takes SCI56 out first");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

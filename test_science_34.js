// 🔬 SCI34 — 3rd and 4th grade science on top of Science Starters, and the small 2nd grade Land & water stage, with Ellis's 35
// loose science words moved into the unit. Andrew 2026-12-24, on the 3rd–4th readiness check ("do research and all the things we
// did for the prek-k and 1st-2nd with 3rd 4th … look at ellis's and get it all into units"; "make sure current families have
// credit for what they have done") and his rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is
// on and feeds the drill). Made-up cards only. Run: node test_science_34.js
//   1. index.html: one SCI34 block inside SCISTART, dated; nine stages 7–15; same Science flip deck; every card has a back
//   2. nothing below stage 7 changed: stages, cards, order, backs, pictures; Lucy's row
//   3. Ellis's words are the seed list: all 35, exact names, exact backs, each once — so his cards are never written
//   4. a brand-new 3rd grader joins at stage 8, a 4th grader at stage 12; a kid on stage 6 moves up to 7; targeted writes only
//   5. Ellis hooks up: his cards stay untouched, the new stage-8 words join his list with their backs
//   6. the notebook: the unit hands its learning words to the notebook's unit page
//   7. the fixture: test_fixtures/science_34_out.js takes SCI34 out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/science_56_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // SCI56 (2026-12-25): the 5th–6th grade stages are taken out first — this test holds the unit as it stood through 4th grade
const OLDHTML = require("./test_fixtures/science_34_out.js").out(HTML);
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
    let masteryKid="kida"; ${bank("LUCY")} ${bank("ELLIS")}
    const MAST_BANK_MAP={lucy:MAST_LUCY_BANK,ellis:MAST_ELLIS_BANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, uaPlanAttach, uaApplyAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      haBuildUnitInsight, MAST_ELLIS_BANK, MAST_VOCAB_DEFS, mastFullBank, mastBankEligible,
      s34: (typeof SCI34_SEED!=="undefined") ? { SCI34_SEED, SCI34_STAGES, SCI34_PIC } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// SCI34_START", B = "// SCI34_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// SCIPREK_END") && HTML.indexOf(B) + B.length === HTML.indexOf("// SCISTART_END"), "one SCI34 block, the last thing inside SCISTART (after the Pre-K–K block)");
ok(/2026-12-24/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § SCI34/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## SCI34/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), old = boot(OLDHTML), S = w.s34, EW = w.MAST_ELLIS_BANK.Science;
const u = w.STARTER_UNITS.science_starters(), uOld = old.STARTER_UNITS.science_starters();
ok(u.id === "science_starters" && u.starter === "science_starters" && u.starterVer === 3 && uOld.starterVer === 2 && u.title === "Science Starters", "the same unit, starterVer 2 → 3 (＋ Add the new stages)");
const LABELS = ["Land & water", "Life cycles & traits", "Habitats & food chains", "Forces & magnets", "Weather & the water cycle", "Rocks & changing land", "Energy & electricity", "Light & sound", "Sun, Earth & moon"];
const NS = [7, 8, 9, 10, 11, 12, 13, 14, 15];
{ const s = u.stages.filter(x => x.n >= 7);
  ok(J(s.map(x => x.n)) === J(NS) && J(s.map(x => x.label)) === J(LABELS) && s.every(x => x.weeklyFrom === 0), "nine new stages, numbered 7–15", u.stages.map(x => x.n + " " + x.label));
  ok(J(u.stages.map(x => x.n)) === J([-3, -2, -1, 1, 2, 3, 4, 5, 6].concat(NS)), "all stages in number order, no 0"); }
const deck = u.decks[0], all = deck.cards, cards = all.filter(c => c.stage >= 7), back = {}; all.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n);
ok(u.decks.length === 1 && deck.key === "Science" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "still one deck: Science (flip), two new cards at a time");
ok(J(NS.map(n => st(n).length)) === J([14, 15, 18, 13, 15, 18, 17, 16, 15]) && cards.length === 141 && all.length === 253, "cards per stage: 14, 15, 18, 13, 15, 18, 17, 16, 15 (141 new; the deck is 253)", NS.map(n => st(n).length));
ok(cards.every(c => c.name && typeof c.def === "string" && c.def && c.family) && cards.every((c, i) => c.order === 113 + i && (!i || c.stage >= cards[i - 1].stage)), "every new card has a name, a back and a group; order 113 up, in stage order");
ok(new Set(all.map(c => c.name)).size === all.length && all.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique across the whole deck, legal keys", all.map(c => c.name).filter((n, i, a) => a.indexOf(n) !== i));
ok(NS.every(n => new Set(st(n).map(c => c.family)).size >= 2), "every new stage has two or more groups");
ok(cards.every(c => /^[a-z]+( [a-z]+)?$/.test(c.name) && c.name.length <= 19), "every card is one or two small words, never a question", cards.filter(c => !/^[a-z]+( [a-z]+)?$/.test(c.name) || c.name.length > 19).map(c => c.name));
ok(cards.filter(c => EW.indexOf(c.name) < 0).every(c => !new RegExp("\\b" + c.name + "\\b", "i").test(c.def)), "no new back says its own word", cards.filter(c => EW.indexOf(c.name) < 0 && new RegExp("\\b" + c.name + "\\b", "i").test(c.def)).map(c => c.name));
ok(cards.every(c => !/\b(he|she|his|her)\b/i.test(c.def) && c.def.length <= 90), "backs name no child and are one short line", cards.filter(c => c.def.length > 90).map(c => c.name));
ok(cards.filter(c => EW.indexOf(c.name) < 0).every(c => { const d = w.MAST_VOCAB_DEFS[c.name.toLowerCase()]; return !d || d === c.def; }), "a new word that already has a built-in back uses that back (climate)", cards.filter(c => EW.indexOf(c.name) < 0 && w.MAST_VOCAB_DEFS[c.name.toLowerCase()]).map(c => c.name));
ok(back.landform === "a natural shape of the land, like a mountain or a valley" && back["life cycle"] === "the stages a living thing goes through: it is born, grows, has young and dies" && back.herbivore === "an animal that eats only plants" &&
  back.opaque === "lets no light through" && back.axis === "the imaginary line through Earth, from pole to pole, that it spins around", "a few backs, by name");
ok(["landform", "mountain", "hill", "valley", "plain", "island", "ocean", "lake", "river", "pond", "stream", "ice", "flood", "sand"].every(n => st(7).some(c => c.name === n)), "Land & water: land shapes, where water is, wind and water change the land");
ok(["life cycle", "metamorphosis", "trait", "inherit", "offspring"].every(n => st(8).some(c => c.name === n)) && ["herbivore", "carnivore", "omnivore", "predator", "prey"].every(n => st(9).some(c => c.name === n)) &&
  ["balanced forces", "attract", "repel", "static electricity"].every(n => st(10).some(c => c.name === n)) && ["climate", "forecast", "hurricane", "drought"].every(n => st(11).some(c => c.name === n)) &&
  ["mineral", "rock layers", "magma", "tsunami"].every(n => st(12).some(c => c.name === n)) && ["energy", "battery", "collision", "fossil fuel"].every(n => st(13).some(c => c.name === n)) &&
  ["wave", "amplitude", "wavelength", "reflect", "opaque"].every(n => st(14).some(c => c.name === n)) && ["planet", "axis", "eclipse", "constellation"].every(n => st(15).some(c => c.name === n)), "the new words for 3rd–4th are in their stages");
const V = u.visuals || {};
ok(Object.keys(S.SCI34_PIC).every(n => V["Science_" + n] === S.SCI34_PIC[n] && cards.some(c => c.name === n)) && Object.keys(V).every(k => /^Science_/.test(k) && back[k.slice(8)]), "pictures ride the unit; every picture belongs to a card", Object.keys(S.SCI34_PIC).filter(n => !cards.some(c => c.name === n)));
ok(/3rd and 4th grade science/.test(u.desc) && u.desc.indexOf(uOld.desc) === 0, "the unit's description keeps its words and says what was added");

console.log("\n2. Nothing below stage 7 changed");
ok(J(all.slice(0, 112)) === J(uOld.decks[0].cards) && uOld.decks[0].cards.length === 112, "the first 112 cards are the same cards: name, back, group, stage, order");
ok(J(u.stages.filter(x => x.n < 7)) === J(uOld.stages), "stages −3 to 6: same numbers, same labels");
ok(Object.keys(uOld.visuals).every(k => V[k] === uOld.visuals[k]) && J(u.activities) === J(uOld.activities), "their pictures and the three activity pages are as they were");
ok(J(w.UA_ATTACH.science_starters.lucy) === J(old.UA_ATTACH.science_starters.lucy) && J(Object.keys(w.UA_ATTACH.science_starters)) === J(["lucy", "ellis"]), "Lucy's hook-up row is as it was; Ellis's is the only new one");
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "science_starters").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }), "no other starter unit changed; the list of units is the same");
ok(Object.keys(old.UA_ATTACH).filter(k => k !== "science_starters").every(k => J(old.UA_ATTACH[k]) === J(w.UA_ATTACH[k])) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "no other hook-up row or How-to changed");

console.log("\n3. Ellis's words are the seed list");
ok(EW.length === 35 && new Set(EW).size === 35, "his built-in list has 35 words");
ok(J(Object.keys(S.SCI34_SEED).sort()) === J(EW.slice().sort()), "SCI34_SEED is exactly his 35 words");
ok(EW.every(n => S.SCI34_SEED[n] && S.SCI34_SEED[n] === w.MAST_VOCAB_DEFS[n]), "every back is the one his card shows today, letter for letter", EW.filter(n => S.SCI34_SEED[n] !== w.MAST_VOCAB_DEFS[n]));
ok(EW.every(n => all.filter(c => c.name === n).length === 1 && back[n] === w.MAST_VOCAB_DEFS[n]), "each of his words is a card of the unit once, same name, same back");
ok(J(NS.map(n => st(n).filter(c => EW.indexOf(c.name) >= 0).length)) === J([0, 0, 8, 4, 4, 9, 5, 0, 5]), "where his words went: 8 Habitats, 4 Forces, 4 Water cycle, 9 Rocks, 5 Energy, 5 Sun, Earth & moon", NS.map(n => st(n).filter(c => EW.indexOf(c.name) >= 0).length));

console.log("\n4. A new kid joins; a kid on the unit moves up");
const WR = /^(mastery\/kid[abc](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/science_starters\/(kidStage|enrolled)\/kid[abc])$/;
{ w.G.unitStudies.science_starters = u; const md = w.G.masteryData;
  ok(!w.uaLocked(u, "kida") && !w.uaSpec(u, "kida"), "no hook-up row for any other kid: the plain way (Mom picks the stage)");
  w.unitStageFormOpen("science_starters", "kida"); w.unitStageFormSet("stage", "8"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Science");
  ok(J(it.map(i => i.prompt)) === J(["life cycle", "hatch"]) && it.every(i => i.status === "introduction" && i.answer === back[i.prompt]), "3rd grade start (stage 8): life cycle and hatch start learning, each with its back", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  ok((md.kida_settings.cat_modes || {}).Science === "flip" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(w.mastFullBank("kida").Science) === J(st(8).map(c => c.name)), "only the stage-8 cards are on the kid's list; the other stages wait");
  w.G.writes.length = 0;
  w.unitStageFormOpen("science_starters", "kidb"); w.unitStageFormSet("stage", "12"); w.unitStageEnroll();
  const mb = (md.kidb || []).filter(i => i.subject === "Science");
  ok(J(mb.map(i => i.prompt)) === J(["mineral", "igneous rock"]) && w.G.writes.every(x => WR.test(x[1])) && u.kidStage.kidb.stage === 12, "4th grade start (stage 12): mineral and igneous rock start", mb.map(i => i.prompt));
  // a 2nd grader who has finished stage 6: Land & water is next, and their cards are where they were
  w.unitStageFormOpen("science_starters", "kidc"); w.unitStageFormSet("stage", "6"); w.unitStageEnroll();
  const s6 = w.unitStageStatus(u, "kidc");
  ok(s6 && s6.stage === 6 && s6.next && s6.next.n === 7 && s6.next.label === "Land & water", "a kid on stage 6 has Land & water next", s6 && s6.next);
  u.kidStage.kida.stage = 15; const s15 = w.unitStageStatus(u, "kida");
  ok(s15 && s15.stage === 15 && !s15.next, "stage 15 is the last one", s15 && s15.next);
  u.kidStage.kida.stage = 8;
}

console.log("\n5. Ellis hooks up, and his cards are not touched");
{ const w2 = boot(HTML), u2 = w2.STARTER_UNITS.science_starters(), md = w2.G.masteryData; w2.G.unitStudies.science_starters = u2;
  // his live cards (made up): 30 of his words on the ladder, one still learning, one of his own that is no unit card
  md.ellis = EW.slice(0, 30).map((n, i) => ({ id: "el_" + i, subject: "Science", prompt: n, status: "active", tier: i % 2 ? "weekly" : "monthly", next_due: 100 + i, consecutive_correct: i }))
    .concat([{ id: "el_l", subject: "Science", prompt: EW[30], status: "introduction", tier: "daily", tally_dots: 2 }, { id: "el_own", subject: "Science", prompt: "black hole", status: "active", tier: "weekly" },
      { id: "el_v", subject: "Vocabulary", prompt: "trait", status: "active", tier: "monthly" }]);
  md.ellis_settings = { cat_modes: { Science: "flip" }, cat_intro_max: { Science: 3 }, definitions: { "black hole": "a place in space where gravity is very strong" } };
  const before = J(md.ellis), beforeSet = J(md.ellis_settings);
  ok(J(w2.UA_ATTACH.science_starters.ellis) === J({ stage: 8, fill: true, backs: true, keepLater: true, strayOk: true }) && w2.uaLocked(u2, "ellis"), "his row: stage 8, through the hook-up (the plain start stays closed for him)");
  ok(w2.uaLocked(u2, "lucy") && !w2.uaLocked(u2, "kida"), "Lucy's hook-up is still there; another kid has none");
  w2.unitStageFormOpen("science_starters", "ellis"); w2.unitStageEnroll();
  ok(J(md.ellis) === before && !w2.G.writes.length, "the plain start does nothing for him");
  const P = w2.uaPlanAttach("science_starters", "ellis", 1234);
  ok(P.ok && P.sum.stage === 8 && P.sum.label === "Life cycles & traits" && P.sum.total === 15, "the plan is good: Stage 8 · Life cycles & traits", P.why);
  ok(P.sum.liveKept === 0 && P.sum.later === 31 && J(P.sum.stray) === J(["Science · black hole"]) && !P.sum.backDiffers.length, "his 31 cards of later stages are kept, his own card is left as it is; no back differs", P.sum);
  const newW = st(8).map(c => c.name);
  ok(J(P.sum.added) === J(newW) && J(P.sum.backsAdded) === J(newW), "the 15 stage-8 cards join his list, each with its back", [P.sum.added, P.sum.backsAdded]);
  const paths = P.writes.map(x => x.path);
  ok(paths.every(p => /^(unitStudies\/science_starters\/(enrolled|kidStage)\/ellis|mastery\/ellis_custom_items\/\d+|mastery\/ellis_settings\/definitions\/[^\/]+)$/.test(p)) && !paths.some(p => /^mastery\/ellis(\/|$)/.test(p)), "writes: enrolled, the marker, list entries and backs — never a card, never his deck's style", paths);
  ok(P.writes.filter(x => /_custom_items/.test(x.path)).every(x => J(Object.keys(x.value)) === J(["cat", "name"]) && x.value.cat === "Science"), "a list entry is {cat, name} only");
  P.writes.forEach(x => { if (/kidStage/.test(x.path)) { u2.kidStage = u2.kidStage || {}; u2.kidStage.ellis = x.value; } else if (/enrolled/.test(x.path)) { u2.enrolled = u2.enrolled || {}; u2.enrolled.ellis = true; } });
  ok(J(md.ellis) === before && J(md.ellis_settings) === beforeSet, "making the plan changed none of his cards or settings");
  const stt = w2.unitStageStatus(u2, "ellis");
  ok(stt && stt.stage === 8 && stt.total === 15 && stt.next && stt.next.n === 9, "on his row: Life cycles & traits; Habitats & food chains is next", stt);
  ok(J(w2.mastFullBank("ellis").Science.slice(0, 35)) === J(EW), "his own list keeps its order");
  // his cards count when he gets there: on stage 9 his 8 Habitats words are already on the ladder
  u2.kidStage.ellis.stage = 9; const s9 = w2.unitStageStatus(u2, "ellis");
  ok(s9 && s9.stage === 9 && s9.total === 18 && s9.on === 8, "on stage 9, his 8 cards already count: 8 of 18 on the ladder", s9);
}

console.log("\n6. The notebook gets the unit's words");
{ const md = w.G.masteryData; u.enrolled = u.enrolled || {}; u.enrolled.kida = true;
  const ins = w.haBuildUnitInsight("kida", u);
  ok(ins && ins.unitId === "science_starters" && J(ins.learning.map(c => c.name)) === J(["life cycle", "hatch"]) && ins.learning.every(c => c.group === "Life cycles" && c.bio === back[c.name]), "learning: life cycle, hatch, each with its group and meaning", ins && ins.learning);
  ok(ins.learning[1].portrait && ins.learning[1].portrait.emoji === S.SCI34_PIC.hatch, "a card with a picture brings it along");
  // "Coming up next" is not held here: haBuildUnitInsight fills it by card order from the top of the deck (Plants), whatever the kid's stage — an older limit of every staged unit, left for its own change.
}

console.log("\n7. The fixture");
ok(!/SCI34/.test(OLDHTML) && OLDHTML.length === HTML.length - blk.length, "test_fixtures/science_34_out.js takes the whole SCI34 block out, and nothing else");
ok(require("./test_fixtures/science_34_out.js").out(OLDHTML) === OLDHTML, "a tree without it is returned as it is");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("science_34_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

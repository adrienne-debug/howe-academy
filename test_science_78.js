// 🔬 SCI78 — 7th and 8th grade science on top of Science Starters, two catch-up stages (germs and how cells divide · waves,
// light and sound), two parent's-choice stages (natural selection · Earth's history), and their rows on the weekly Science
// notebook page. Adrienne 2026-12-28, on the 7th–8th readiness check (the same steps as 3rd–4th and 5th–6th, lower-level gaps
// included: "let's get that rolling"); her answer the same day on the two stages families differ on: "I like the parent
// choice"; her rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is on and feeds the drill).
// Made-up cards only.
// Run: node test_science_78.js
//   1. index.html: one SCI78 block inside SCISTART, dated; fourteen stages 30–43; same Science flip deck; every card has a back
//   2. nothing below stage 30 changed: stages, cards, order, backs, pictures; the three children's hook-up rows
//   3. a new 7th grader joins at stage 32, an 8th grader at 37; a kid on stage 29 moves up to 30; targeted writes only
//   4. the parent's choice: ➡ never goes to 42 or 43; each has its own button from stage 37 on; ➡ comes back to the child's place
//   5. notebooks.js: the page's table is the unit's; who gets the page; what is on it; never ahead of the drill
//   6. the fixture: test_fixtures/science_78_out.js takes SCI78 and NB_SCI78 out (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/science_78_out.js");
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
  const G = { writes: [], asked: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function confirm(m){ G.asked.push(m); return true; }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function nbUnitDays(){ return []; } function uapSpec(u,a){ return {key:a.key,title:a.title}; }
    const MAST_TIER_ORDER=["daily","every_other_day","every_third_day","weekly","bi_weekly","monthly","learned","graduated"];
    let masteryKid="kida"; ${bank("LUCY")} ${bank("ELLIS")} ${bank("LINCOLN")}
    const MAST_BANK_MAP={lucy:MAST_LUCY_BANK,ellis:MAST_ELLIS_BANK,lincoln:MAST_LINCOLN_BANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp,
      sides:(u,k)=>{ const st=unitStageStatus(u,k); return geocSides(u,(u.kidStage||{})[k]||{},st.next,k,st.side); },
      haBuildUnitInsight, MAST_VOCAB_DEFS, mastFullBank,
      s78: (typeof SCI78_STAGES!=="undefined") ? { SCI78_STAGES, SCI78_PIC } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// SCI78_START", B = "// SCI78_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) === HTML.indexOf("// SCI56_END\n") + "// SCI56_END\n".length && HTML.indexOf(B) + B.length === HTML.indexOf("// SCISTART_END"), "one SCI78 block, the last thing inside SCISTART (right after the 5th–6th block)");
ok(/2026-12-28/.test(blk) && /2026-12-18/.test(blk) && /I like the parent choice/.test(blk) && /NOTES_app_blocks\.md § SCI78/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with her answer and the notes pointer; no Firebase in the block; no 🔀");
{ const notes = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8"), i = notes.indexOf("\n## SCI78");
  ok(i > 0 && notes.indexOf("\n## ", i + 5) > 0, "NOTES_app_blocks.md has its section, and not at the end of the file"); }
const w = boot(HTML), old = boot(OLDHTML), S = w.s78;
const u = w.STARTER_UNITS.science_starters(), uOld = old.STARTER_UNITS.science_starters();
ok(u.id === "science_starters" && u.starter === "science_starters" && u.starterVer === 5 && uOld.starterVer === 4 && u.title === "Science Starters" && u.family === "science", "the same unit in the same family, starterVer 4 → 5 (＋ Add the new stages)");
const LABELS = ["Germs & how cells divide (5th\u20136th)", "Waves, light & sound (4th\u20136th)", "Chemical reactions", "Energy in the body", "Photosynthesis & cycles", "Ecosystems", "People & resources",
  "Forces & motion", "Sound & light waves", "Electricity & magnetism", "Earth in space", "Genetics", "Natural selection (8th, a parent\u2019s choice)", "Earth\u2019s history (8th, a parent\u2019s choice)"];
const NS = [30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43], CH = [42, 43];
{ const s = u.stages.filter(x => x.n >= 30);
  ok(J(s.map(x => x.n)) === J(NS) && J(s.map(x => x.label)) === J(LABELS) && s.every(x => x.weeklyFrom === 0), "fourteen new stages, numbered 30–43", u.stages.map(x => x.n + " " + x.label));
  ok(J(u.stages.map(x => x.n)) === J(uOld.stages.map(x => x.n).concat(NS)) && uOld.stages[uOld.stages.length - 1].n === 29, "all stages in number order, straight on from 29");
  ok(s.filter(x => x.n < 42).every(x => x.openFrom === undefined && x.sideOnly === undefined) && s.filter(x => x.n >= 42).every(x => x.sideOnly === true && x.openFrom === 37),
    "30–41 are plain stages; 42 and 43 are side stages offered from Stage 37 (the first 8th grade stage)"); }
const deck = u.decks[0], all = deck.cards, cards = all.filter(c => c.stage >= 30), back = {}; all.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n);
ok(u.decks.length === 1 && deck.key === "Science" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "still one deck: Science (flip), two new cards at a time");
ok(J(NS.map(n => st(n).length)) === J([19, 18, 22, 20, 17, 20, 22, 20, 25, 24, 22, 24, 22, 22]) && cards.length === 297 && all.length === 793, "cards per stage: 19, 18 · 22, 20, 17, 20, 22 · 20, 25, 24, 22, 24 · 22, 22 (297 new; the deck is 793)", NS.map(n => st(n).length));
ok(cards.every(c => c.name && typeof c.def === "string" && c.def && c.family) && cards.every((c, i) => c.order === 497 + i && (!i || c.stage >= cards[i - 1].stage)), "every new card has a name, a back and a group; order 497 up, in stage order");
ok(new Set(all.map(c => c.name.toLowerCase())).size === all.length && all.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique across the whole deck (whatever the capitals), legal keys", all.map(c => c.name.toLowerCase()).filter((n, i, a) => a.indexOf(n) !== i));
ok(NS.every(n => new Set(st(n).map(c => c.family)).size >= 2), "every new stage has two or more groups");
{ const RX = /^[A-Za-z][A-Za-z'-]*( [A-Za-z][A-Za-z'-]*){0,3}$/;
  ok(cards.every(c => RX.test(c.name) && c.name.length <= 24), "every card is a short name of one to four words, never a question", cards.filter(c => !RX.test(c.name) || c.name.length > 24).map(c => c.name)); }
ok(cards.every(c => !new RegExp("\\b" + c.name + "\\b", "i").test(c.def)), "no back says its own word", cards.filter(c => new RegExp("\\b" + c.name + "\\b", "i").test(c.def)).map(c => c.name));
ok(cards.every(c => !/\b(he|she|his|her)\b/i.test(c.def) && c.def.length <= 110), "backs name no child and are one or two short sentences", cards.filter(c => c.def.length > 110).map(c => c.name));
ok(cards.every(c => { const d = w.MAST_VOCAB_DEFS[c.name.toLowerCase()]; return !d || d === c.def; }), "a new word that already has a built-in back uses that back", cards.filter(c => w.MAST_VOCAB_DEFS[c.name.toLowerCase()]).map(c => c.name));
ok(back.mitosis === "the way a cell\u2019s nucleus divides so that each new cell gets a full copy of the DNA" && back.catalyst === "a substance that speeds up a reaction without being used up" &&
  back["Newton's first law"] === "an object stays at rest or keeps moving the same way unless an unbalanced force acts on it" && back.gene === "a section of DNA that carries the instructions for one trait", "a few backs, by name");
const has = (n, names) => names.every(x => st(n).some(c => c.name === x));
ok(has(30, ["virus", "immune system", "antibiotic", "mitosis", "chromosome"]) && has(31, ["crest", "trough", "frequency", "medium", "decibel", "prism", "reflection"]), "the catch-up words are in their stages (30 germs and cell division, 31 waves)");
ok(has(32, ["chemical equation", "conservation of mass", "catalyst", "exothermic", "endothermic", "acid", "base"]) && has(33, ["carbohydrate", "enzyme", "metabolism", "aerobic respiration", "homeostasis"]) &&
  has(34, ["stomata", "autotroph", "carbon cycle", "nitrogen cycle"]) && has(35, ["biotic factor", "abiotic factor", "symbiosis", "carrying capacity", "succession"]) &&
  has(36, ["ore", "petroleum", "deforestation", "sustainable", "natural hazard"]), "the 7th grade words are in their stages (32–36)");
ok(has(37, ["displacement", "Newton's first law", "Newton's second law", "Newton's third law", "net force", "momentum"]) && has(38, ["transverse wave", "longitudinal wave", "electromagnetic spectrum", "refraction", "digital signal"]) &&
  has(39, ["electric charge", "voltage", "series circuit", "parallel circuit", "electromagnet", "generator"]) && has(40, ["lunar eclipse", "solar eclipse", "ellipse", "nuclear fusion"]) &&
  has(41, ["gene", "allele", "dominant", "recessive", "genotype", "phenotype", "Punnett square", "mutation"]), "the 8th grade words are in their stages (37–41)");
ok(has(42, ["natural selection", "evolution", "common ancestor", "fossil record"]) && has(43, ["superposition", "radiometric dating", "geologic time scale", "age of Earth", "big bang theory"]), "the parent's-choice words are in stages 42 and 43");
{ const SENS = /evolution|evolv|natural selection|ancestor|descended|darwin|billion|million years|big bang|geologic|\bera\b|\beras\b|universe began/i;
  const leak = cards.filter(c => c.stage < 42 && SENS.test(c.name + " " + c.def)).map(c => c.name);
  ok(!leak.length, "what families differ on is only in the two parent's-choice stages: no open 7th–8th card tells how life changed, how old Earth is or how the universe began", leak);
  const q = S.SCI78_STAGES.filter(x => x.n < 42); ok(q.length === 12 && S.SCI78_STAGES.filter(x => x.choice).map(x => x.n).join() === "42,43" && S.SCI78_STAGES.filter(x => x.choice).every(x => x.from === 37), "the block marks exactly those two as a parent's choice"); }
ok(!cards.some(c => /puberty|hormone|pregnan|sexual reproduction|fertiliz/i.test((c.name + " " + c.def).replace(/asexual reproduction/g, ""))) && cards.filter(c => /reproduc/i.test(c.name)).map(c => c.name).join() === "asexual reproduction",
  "no growing-up topic is here; the one card about making offspring is the one-parent kind");
const V = u.visuals || {};
ok(Object.keys(S.SCI78_PIC).every(n => V["Science_" + n] === S.SCI78_PIC[n] && cards.some(c => c.name === n)) && Object.keys(V).every(k => /^Science_/.test(k) && back[k.slice(8)]), "pictures ride the unit; every picture belongs to a card", Object.keys(S.SCI78_PIC).filter(n => !cards.some(c => c.name === n)));
ok(/7th grade science/.test(u.desc) && /8th grade science/.test(u.desc) && /a parent\u2019s choice/.test(u.desc) && u.desc.indexOf(uOld.desc) === 0, "the unit's description keeps its words and says what was added");

console.log("\n2. Nothing below stage 30 changed");
ok(J(all.slice(0, 496)) === J(uOld.decks[0].cards) && uOld.decks[0].cards.length === 496, "the first 496 cards are the same cards: name, back, group, stage, order");
ok(J(u.stages.filter(x => x.n < 30)) === J(uOld.stages), "stages −3 to 29: same numbers, same labels");
ok(Object.keys(uOld.visuals).every(k => V[k] === uOld.visuals[k]) && J(u.activities) === J(uOld.activities), "their pictures and the activity pages are as they were");
ok(J(w.UA_ATTACH.science_starters) === J(old.UA_ATTACH.science_starters) && J(Object.keys(w.UA_ATTACH.science_starters)) === J(["lucy", "ellis", "lincoln"]), "Lucy's, Ellis's and Lincoln's hook-up rows are as they were; no new row");
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "science_starters").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }), "no other starter unit changed; the list of units is the same");
ok(Object.keys(old.UA_ATTACH).filter(k => k !== "science_starters").every(k => J(old.UA_ATTACH[k]) === J(w.UA_ATTACH[k])) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "no other hook-up row or How-to changed");

console.log("\n3. A new kid joins; a kid on the unit moves up");
const WR = /^(mastery\/kid[a-z](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/science_starters\/(kidStage|enrolled)\/kid[a-z])$/;
const give = (W, kid, n) => { const md = W.G.masteryData; md[kid] = (md[kid] || []).concat(all.filter(c => c.stage === n).map((c, i) => ({ id: kid + n + "_" + i, subject: "Science", prompt: c.name, status: "active", tier: "weekly" }))); };
{ w.G.unitStudies.science_starters = u; const md = w.G.masteryData;
  w.unitStageFormOpen("science_starters", "kida"); w.unitStageFormSet("stage", "32"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Science");
  ok(J(it.map(i => i.prompt)) === J(["chemical bond", "chemical equation"]) && it.every(i => i.status === "introduction" && i.answer === back[i.prompt]), "7th grade start (stage 32): chemical bond and chemical equation start learning, each with its back", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  ok((md.kida_settings.cat_modes || {}).Science === "flip" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(w.mastFullBank("kida").Science) === J(st(32).map(c => c.name)), "only the stage-32 cards are on the kid's list; the other stages wait");
  w.G.writes.length = 0;
  w.unitStageFormOpen("science_starters", "kidb"); w.unitStageFormSet("stage", "37"); w.unitStageEnroll();
  const mb = (md.kidb || []).filter(i => i.subject === "Science");
  ok(J(mb.map(i => i.prompt)) === J(["reference point", "distance"]) && w.G.writes.every(x => WR.test(x[1])) && u.kidStage.kidb.stage === 37, "8th grade start (stage 37): reference point and distance start", mb.map(i => i.prompt));
  w.unitStageFormOpen("science_starters", "kidc"); w.unitStageFormSet("stage", "29"); w.unitStageEnroll();
  const s29 = w.unitStageStatus(u, "kidc");
  ok(s29 && s29.stage === 29 && s29.next && s29.next.n === 30 && s29.next.label === LABELS[0] && !s29.side && !w.sides(u, "kidc").length, "a kid on stage 29 has Germs & how cells divide next, and nothing is offered beside ➡", s29 && s29.next);
  u.kidStage.kidc.stage = 31; const s31 = w.unitStageStatus(u, "kidc");
  ok(s31 && s31.next && s31.next.n === 32 && s31.next.label === "Chemical reactions", "after the two catch-up stages comes the first 7th grade stage", s31 && s31.next);
  u.enrolled = u.enrolled || {}; u.enrolled.kida = true;
  const ins = w.haBuildUnitInsight("kida", u);
  ok(ins && ins.unitId === "science_starters" && J(ins.learning.map(c => c.name)) === J(["chemical bond", "chemical equation"]) && ins.learning.every(c => c.group === "What happens in a reaction" && c.bio === back[c.name]), "the notebook's unit block gets the words being learned, each with its group and meaning", ins && ins.learning);
}

console.log("\n4. The parent's choice: natural selection and Earth's history");
{ const w2 = boot(HTML), u2 = w2.STARTER_UNITS.science_starters(), md = w2.G.masteryData; w2.G.unitStudies.science_starters = u2;
  const start = (kid, n) => { w2.unitStageFormOpen("science_starters", kid); w2.unitStageFormSet("stage", String(n)); w2.unitStageEnroll(); };
  const nx = kid => { const s = w2.unitStageStatus(u2, kid); return s && s.next ? s.next.n : null; }, sd = kid => w2.sides(u2, kid).map(s => s.n);
  start("kida", 36); give(w2, "kida", 36);
  ok(nx("kida") === 37 && !sd("kida").length && !w2.unitStageStatus(u2, "kida").side, "a 7th grader on stage 36: ➡ goes to Forces & motion, and neither parent's-choice stage is offered yet");
  start("kidb", 37); give(w2, "kidb", 37);
  ok(nx("kidb") === 38 && J(sd("kidb")) === J(CH) && !w2.unitStageStatus(u2, "kidb").side, "an 8th grader on stage 37: ➡ goes to stage 38; both parent's-choice stages have their own button", [nx("kidb"), sd("kidb")]);
  ok(!(md.kidb || []).some(i => st(42).concat(st(43)).some(c => c.name === i.prompt)) && !(w2.mastFullBank("kidb").Science || []).some(n => st(42).concat(st(43)).some(c => c.name === n)), "none of their cards is given before that tap");
  // walking the whole path with ➡ never lands on 42 or 43
  { start("kidw", 29); const seen = []; for (let i = 0; i < 20; i++) { const n = nx("kidw"); if (n == null) break; seen.push(n); give(w2, "kidw", n); u2.kidStage.kidw = Object.assign({}, u2.kidStage.kidw, { stage: n }); }
    ok(J(seen) === J([30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41]), "➡ walks 30 to 41 in order and stops: it never goes to a parent's-choice stage", seen);
    ok(nx("kidw") === null && J(sd("kidw")) === J(CH), "after Genetics there is no ➡; the two parent's-choice buttons are still there"); }
  // Mom taps the Natural selection button
  w2.G.writes.length = 0; w2.G.asked.length = 0;
  w2.unitStageMoveUp("science_starters", "kidb", undefined, 42);
  ok(w2.G.asked.length === 1 && /^Start Natural selection \(8th, a parent\u2019s choice\) for Kidb now\?/.test(w2.G.asked[0]), "the button asks first, by the stage's name", w2.G.asked);
  ok(u2.kidStage.kidb.stage === 42 && w2.G.writes.length > 0 && w2.G.writes.every(x => WR.test(x[1])), "then the child is on stage 42; targeted writes only", w2.G.writes.map(x => x[1]));
  { const list = w2.mastFullBank("kidb").Science || [], got = (md.kidb || []).filter(i => st(42).some(c => c.name === i.prompt));
    ok(st(42).every(c => list.indexOf(c.name) >= 0) && !st(43).some(c => list.indexOf(c.name) >= 0) && (md.kidb_settings.definitions || {})["natural selection"] === back["natural selection"], "the stage-42 cards are now on the child's list with their backs (they start as the two-at-a-time limit allows); no stage-43 card is", [list.length, got.map(i => i.prompt + ":" + i.status)]); }
  ok(nx("kidb") === 38 && J(sd("kidb")) === J([43]), "➡ comes back to the child's own place (stage 38 after 37); Earth's history still has its button", [nx("kidb"), sd("kidb")]);
  w2.unitStageMoveUp("science_starters", "kidb", undefined, 43);
  ok(u2.kidStage.kidb.stage === 43 && nx("kidb") === 38 && !sd("kidb").length, "after both, in a row, ➡ still comes back to stage 38 (the place is read from the cards the child holds)", [u2.kidStage.kidb, nx("kidb")]);
  w2.unitStageMoveUp("science_starters", "kidb");
  ok(u2.kidStage.kidb.stage === 38 && nx("kidb") === 39 && !sd("kidb").length, "➡ goes on up the path; a stage already given is not offered again");
  // a tap for a stage that is not offered does nothing
  w2.G.writes.length = 0; w2.unitStageMoveUp("science_starters", "kida", undefined, 42);
  ok(!w2.G.writes.length && u2.kidStage.kida.stage === 36, "a child below stage 37 cannot be moved to a parent's-choice stage by its button");
  // a child a grown-up starts right on stage 42 from the Start form
  start("kidd", 42);
  ok(u2.kidStage.kidd.stage === 42 && nx("kidd") === 37 && J(sd("kidd")) === J([43]), "a child started right on stage 42: ➡ goes to stage 37, the stage it opens from", [nx("kidd"), sd("kidd")]);
  // other units get the answers they always got
  const o2 = boot(OLDHTML), same = [];
  ["geography_path", "letters_path"].forEach(id => { if (!w2.STARTER_UNITS[id]) return; [1, 3, 11].forEach(n => {
    const run = (W) => { let r; try { r = W.STARTER_UNITS[id](); } catch (e) { return "x"; } W.G.unitStudies[id] = r; r.kidStage = { kidz: { stage: n } }; let s, sid; try { s = W.unitStageStatus(r, "kidz"); sid = W.sides(r, "kidz"); } catch (e) { return "e:" + e.message; } return J([s && s.next && s.next.n, s && s.side && s.side.n, (sid || []).map(x => x.n)]); };
    same.push([id, n, run(w2), run(o2)]); }); });
  ok(same.length >= 3 && same.every(x => x[2] === x[3] && !/^e:/.test(x[2])) && same.some(x => /\d/.test(x[2])), "another unit's ➡ and side buttons are what they were (Geography, Letters)", same);
}

console.log("\n5. notebooks.js: the Science page");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const na = NBSRC.indexOf("  // NB_SCI78_START"), ne = NBSRC.indexOf("  // NB_SCI78_END\n"), nblk = NBSRC.slice(na, ne);
ok(na > 0 && ne > na && once(NBSRC, "// NB_SCI78_START") && na === NBSRC.indexOf("  // NB_SCI56_END\n") + "  // NB_SCI56_END\n".length && /2026-12-28/.test(nblk) && /2026-12-18/.test(nblk) && !FB.test(nblk), "one NB_SCI78 block right after NB_SCI56, dated, writes nothing");
ok((NBSRC.match(/^    scNbPages\(/gm) || []).length === 2 && !/scNbPages/.test(nblk), "no notebook got a new line: the same two notebooks call the same page");
const TB = (() => { const m = /var SC78 = (\[[\s\S]*?\n  \]);\n/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
{ const want = S.SCI78_STAGES.map(s => [s.n, s.label, s.fams.map(f => [f[0], f[1].map(c => c[0]).join("^")])]);
  ok(TB && J(TB.map(s => [s[0], s[1], s[3].map(f => [f[0], f[1]])])) === J(want), "the page's table is the unit's: every stage, label, group and card name, in order");
  ok(TB.every(s => typeof s[2] === "string" && /^(Draw|Find|Plan) /.test(s[2]) && s[3].every(f => /[?.]$/.test(f[2]) && f[2].length > 20 && f[3] && f[3].length <= 200)), "every stage has something to draw; every group has a question and an answer for the grown-up");
  ok(TB.every(s => s[3].every(f => !cards.some(c => f[2].indexOf(c.def) >= 0))), "no question prints a card's back");
  ok(TB.every(s => s.length === 5 && Number.isInteger(s[4]) && s[4] >= -1 && s[4] < s[3].length), "every stage says which group its drawing is about (or the whole stage)");
  const SENS = /evolution|natural selection|ancestor|darwin|billion|million years|big bang|\bera\b/i;
  ok(TB.filter(s => s[0] < 42).every(s => !SENS.test(s[2]) && s[3].every(f => !SENS.test(f[2] + " " + f[3]))), "no question, answer or drawing of an open stage brings up what the parent's-choice stages are about"); }
const NB = load(NBSRC), OLD = load(OLDNB);
const dates = { monday: "December 28", tuesday: "December 29", wednesday: "December 30", thursday: "December 31", friday: "January 1" };
const C = (p, s, subj) => ({ subject: subj || "Science", prompt: p, status: s || "active" });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week18", weekDates: "December 28 – January 1", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const upTo = (n, learn, from) => cards.filter(c => c.stage <= n && c.stage >= (from || 30)).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active"));
const pageOf = (h) => { const i = h.indexOf('<div class="page-label">Science — Week'); if (i < 0) return ""; const a = h.indexOf('<div class="page"', i), b = h.indexOf("\n</div>", a); return h.slice(i, b + 7); };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const wordsOf = (pg) => pg.split('class="sc-word"').slice(1).map(h => txt("<" + h.split("</div>")[0] + "</div>").replace(/^[^>]*>/, "").trim());
const boxOf = (pg, head) => { const i = pg.indexOf(head); if (i < 0) return ""; const j = pg.indexOf('<div class="sc-box"', i); return pg.slice(i, j < 0 ? pg.length : j); };
const chipsOf = (h) => h.split('class="sc-chip"').slice(1).map(x => txt("<" + x.split("</span>")[0]).replace(/^[^>]*>/, "").trim());
const sortHeads = (pg) => pg.split('class="sc-sort"').slice(1).map(h => txt("<" + h.split("</div>")[0] + "</div>").replace(/^[^>]*>/, "").trim());
const qOf = (pg) => { const m = /class="sc-q"[^>]*>([^<]*)</.exec(pg); return m ? txt(m[1]) : ""; };
const lower = [C("plant", "active"), C("matter", "active"), C("atom", "introduction"), C("Red", "active", "Colors")];   // cards of stages below 30: the page they make is NB_SCI56's own
const L78 = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" };
const KIDS = [["the library's (7th grade)", "zed", L78], ["the library's (8th grade)", "zed", { kidName: "Sam", grade: "8th grade", notebookType: "lib78" }],
  ["the library's (6th grade)", "zed", { kidName: "Jo", grade: "6th grade", notebookType: "lib56" }], ["Lincoln's", "lincoln", {}]];
KIDS.forEach(([label, kid, ex]) => {
  const items = [C("Red", "active", "Colors")].concat(upTo(32, ["chemical bond", "chemical equation"]));
  const g1 = NB.generate(kid, ctx(kid, items, ex)), o1 = OLD.generate(kid, ctx(kid, items, ex)), g0 = NB.generate(kid, ctx(kid, lower, ex)), o0 = OLD.generate(kid, ctx(kid, lower, ex));
  const pg = pageOf(g1.student);
  ok(pg && g1.student.split("Science — Week").length === 2 && o1.student.indexOf("Science — Week") < 0, label + " notebook: one Science page for a kid with cards of stages 30 and up (before, none)");
  ok(J(g0) === J(o0), label + ": with no such card the whole notebook (child's and grown-up's) is byte for byte as before");
  ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === o1.student.replace(/\n+/g, "\n"), label + ": that page is the only difference in the child's book");
  ok(!/\{\{[a-z]+:/.test(pg) && pg.indexOf("undefined") < 0 && pg.indexOf("NaN") < 0, label + ": the page is painted in the notebook's own colors (no token left, nothing undefined)");
});
["julian", "lucy", "ellis"].forEach(kid => { const items = upTo(32, ["chemical bond"]);
  ok(J(NB.generate(kid, ctx(kid, items, {}))) === J(OLD.generate(kid, ctx(kid, items, {}))), kid + "'s own notebook is not given the page (as before, byte for byte)"); });
{ const g = NB.generate("zed", ctx("zed", upTo(32, ["chemical bond", "chemical equation"]), L78));
  ok(/Science — from the Science drill cards \(Units ▸ Science Starters, Stage 32\)\./.test(g.parent) && /Sort them: /.test(g.parent) && /Think it through: Into the air, as gases/.test(g.parent), "the library notebook's grown-up guide names the page and gives the answers"); }
const pk = (items, wk) => pageOf(NB.generate("zed", ctx("zed", items, L78, wk)).student);
{ const items = upTo(32, ["chemical bond", "chemical equation"]), have = new Set(items.map(i => i.prompt)), p = pk(items);
  ok(J(wordsOf(p)) === J(["chemical bond", "chemical equation"]), "my science words: the cards being learned", wordsOf(p));
  ok(/Stage 32 · Chemical reactions/.test(p), "the page says the stage the week is about");
  const sb = boxOf(p, "Sort them"), heads = sortHeads(p), bankW = chipsOf(sb);
  const fams = {}; cards.forEach(c => { (fams[c.family] = fams[c.family] || []).push(c.name); });
  ok(heads.length === 2 && heads[0] === "What happens in a reaction" && heads.every(h => fams[h] && st(32).some(c => c.family === h)) && bankW.length >= 4 && bankW.length <= 8 && bankW.every(n => have.has(n) && heads.some(h => fams[h].indexOf(n) >= 0)), "sort them: two groups of the week's own stage, the words all the child's own", [heads, bankW]);
  ok(/^A log burns down to a small pile of ash\./.test(qOf(p)), "think it through: the question of the group being learned", qOf(p));
  const db = boxOf(p, "Draw and label"), lab = chipsOf(db);
  ok(/Draw the molecules before and after a reaction/.test(txt(db)) && lab.length === 8 && lab.every(n => st(32).some(c => c.name === n) && have.has(n)), "draw and label: the stage's picture, with up to eight of the child's words from that stage", lab);
  const printed = txt(p);
  let rest = printed; Array.from(have).sort((x, y) => y.length - x.length).forEach(n => { rest = rest.split(n).join(" "); });
  ok(cards.filter(c => !have.has(c.name) && c.name.length > 6).every(c => !new RegExp("\\b" + c.name + "\\b").test(rest)), "no card the child does not have is printed (never ahead of the drill)", cards.filter(c => !have.has(c.name) && c.name.length > 6 && new RegExp("\\b" + c.name + "\\b").test(rest)).map(c => c.name));
  ok(items.every(i => printed.indexOf(back[i.prompt]) < 0) && printed.indexOf("Into the air, as gases") < 0, "no meaning and no answer is printed on the child's page"); }
{ // an 8th grader on stage 41 who was never given the parent's-choice stages: nothing of them is printed, any week
  const items = upTo(41, ["gene", "allele"], 37), bad = [];
  for (let wk = 1; wk <= 12; wk++) { const p = txt(pk(items, "week" + wk)); if (!p || /natural selection|evolution|ancestor|Darwin|billion|big bang|Mesozoic|radiometric/i.test(p)) bad.push(wk); }
  ok(!bad.length, "a child never given stages 42 and 43 sees nothing of them on any week's page", bad);
  const p = pk(items); ok(/Stage 41 · Genetics/.test(p) && /Draw a Punnett square/.test(txt(p)), "…and gets the Genetics page"); }
{ const p = pk(upTo(42, ["natural selection", "species"], 42).concat(upTo(37, [], 37)));
  ok(/Stage 42 · Natural selection \(8th, a parent\u2019s choice\)/.test(p) && J(wordsOf(p)) === J(["natural selection", "species"]) && /^Green beetles and brown beetles/.test(qOf(p)), "a child whose grown-up turned Natural selection on gets its page", qOf(p)); }
{ const bad = NS.filter(n => { const p = pk(upTo(n, [st(n)[0].name, st(n)[1].name], n)); return !p || p.split('class="sc-box"').length - 1 !== 4 || p.indexOf("undefined") >= 0 || p.indexOf("Stage " + n + " · ") < 0; });
  ok(!bad.length, "every stage 30–43 builds its page with all four boxes", bad); }
{ const a = pk(upTo(31), "week7"), b = pk(upTo(31), "week7"), c = pk(upTo(31), "week8");
  ok(a && a === b && a !== c, "the same week prints the same page again; another week is different"); }

console.log("\n6. The fixture");
ok(FX.controlChain === "2026-12-28s" && !/SCI78|sci78/.test(OLDHTML) && OLDHTML.length === HTML.length - blk.length && FX.out(OLDHTML) === OLDHTML, "science_78_out.out cuts the block from index.html and nothing else; a tree without it comes back as it is");
ok(!/SC78|NB_SCI78/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && OLDNB.length === NBSRC.length - nblk.length - "  // NB_SCI78_END\n".length, "science_78_out.nb cuts NB_SCI78 from notebooks.js and nothing else");
{ const F56 = require("./test_fixtures/science_56_out.js");
  ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("SCI78") < 0 && F56.out(HTML).indexOf("SCI") === F56.out(OLDHTML).indexOf("SCI") && !/SC56|SC78/.test(F56.nb(NBSRC)), "control_chain.js finds the fixture by itself; science_56_out takes SCI78 and NB_SCI78 out first"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

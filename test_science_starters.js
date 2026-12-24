// 🌱 SCISTART — Science Starters: Plants, Weather and My Body as a unit for 1st–2nd grade, with Lucy's 44 loose science words
// moved into it. Andrew's "go on all" 2026-12-23 on the 1st–2nd readiness list ("Build four new units: … Science starters …";
// "Move Lucy's loose drills into units: … science …") and his rule 2026-12-18 (everything a kid learns in the notebook comes
// from a unit that is on and feeds the drill). Made-up cards only. Run: node test_science_starters.js
//   1. index.html: one SCISTART block, dated; 6 stages; one Science flip deck; every card has a back
//   2. Lucy's words are the seed list: all 44, exact names, exact backs, each once — so her cards are never written
//   3. a brand-new kid joins at Plants; targeted writes only
//   4. Lucy hooks up: her cards stay untouched, the new Plants words join her list with their backs, later stages she has
//      already done are passed over
//   5. the notebook: the unit hands its learning / learned words to the notebook's unit page
//   6. the fixture: test_fixtures/science_starters_out.js takes SCISTART out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/science_34_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // SCI34 (2026-12-24): the 3rd–4th grade stages are taken out first — this test holds the 1st–2nd unit as it was; the new stages are held by test_science_34.js
const OLDHTML = require("./test_fixtures/science_starters_out.js").out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const lineOf = (src, start) => { const i = src.indexOf(start); if (i < 0) throw new Error("missing " + start); return src.slice(i, src.indexOf("\n", i)); };
const LUCY = (() => { const i = HTML.indexOf("const MAST_LUCY_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); })();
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
    let masteryKid="kida"; ${LUCY}
    const MAST_BANK_MAP={lucy:MAST_LUCY_BANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, uaPlanAttach, uaApplyAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      haBuildUnitInsight, MAST_LUCY_BANK, MAST_VOCAB_DEFS, mastFullBank, mastBankEligible,
      sci: (typeof SCI_SEED!=="undefined") ? { SCI_SEED, SCI_STAGES, SCI_PIC, SCI_UNIT_ID, SCI_DECK } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// SCISTART_START", B = "// SCISTART_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one SCISTART block, inside STARTER_UNITS");
ok(/2026-12-23/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § SCISTART/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## SCISTART/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), S = w.sci, LWORDS = w.MAST_LUCY_BANK.Science, u = w.STARTER_UNITS.science_starters && w.STARTER_UNITS.science_starters();
ok(u && u.id === "science_starters" && u.starter === "science_starters" && u.starterVer === 2 && u.title === "Science Starters", "a starter unit: science_starters (starterVer 2 since the Pre-K–K stages went in front, SCIPREK 2026-12-23)");
ok(u.nbInsert !== false, "its notebook pages are on (the unit block prints on the notebook's Unit Studies page)");
{ const s12 = u.stages.filter(s => s.n >= 1);   // SCIPREK (2026-12-23): the Pre-K–K stages sit in front with numbers below 1 — test_science_prek.js; the 1st–2nd stages keep 1–6
  ok(J(s12.map(s => s.label)) === J(["Plants", "Weather & seasons", "My body", "Earth & sky", "Animal groups", "Push, pull & matter"]) && J(s12.map(s => s.n)) === J([1, 2, 3, 4, 5, 6]), "6 stages for 1st–2nd, numbered 1–6: Plants, Weather & seasons, My body first", u.stages.map(s => s.label)); }
const deck = u.decks[0], allCards = deck.cards, cards = allCards.filter(c => c.stage >= 1), back = {}; allCards.forEach(c => back[c.name] = c.def);   // SCIPREK: cards = the 1st–2nd cards (the Pre-K–K ones are held by test_science_prek.js)
const st = n => cards.filter(c => c.stage === n);
ok(u.decks.length === 1 && deck.key === "Science" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "one deck: Science (flip), two new cards at a time");
ok(cards.every(c => c.name && typeof c.def === "string" && c.def && c.family && c.stage >= 1 && c.stage <= 6) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(new Set(allCards.map(c => c.name)).size === allCards.length && allCards.every(c => !/[.$#\[\]\/]/.test(c.name)) && allCards.slice(0, cards.length).every((c, i) => c === cards[i]), "names unique across the whole deck, legal keys; the 1st–2nd cards are the first 81, as before", allCards.length);
ok(J([1, 2, 3, 4, 5, 6].map(n => st(n).length)) === J([17, 21, 19, 8, 6, 10]), "cards per stage: 17, 21, 19, 8, 6, 10 (81)", [1, 2, 3, 4, 5, 6].map(n => st(n).length));
ok([1, 2, 3].every(n => new Set(st(n).map(c => c.family)).size >= 3), "Plants, Weather and My body each have three or more groups");
ok(cards.every(c => /^[a-z]+$/.test(c.name) && c.name.length <= 11), "every card is one small word (the notebook's boxes and word search print card names), never a question", cards.filter(c => !/^[a-z]+$/.test(c.name)).map(c => c.name));
ok(cards.every(c => !new RegExp("\\b" + c.name + "\\b", "i").test(c.def) || LWORDS.indexOf(c.name) >= 0), "no new back says its own word", cards.filter(c => new RegExp("\\b" + c.name + "\\b", "i").test(c.def)).map(c => c.name));
ok(cards.every(c => !/\b(he|she|his|her)\b/i.test(c.def)), "backs name no child");
ok(back.stem === "the part of a plant that holds it up and carries water to the leaves" && back.senses === "the five ways your body learns about the world: sight, hearing, smell, taste and touch" && back.thermometer === "a tool that measures how hot or cold it is" && back.lungs === "two soft bags in your chest that fill with air when you breathe", "a few backs, by name");
ok(["stem", "fruit", "sunlight", "sprout", "bud", "petal", "trunk", "branch"].every(n => st(1).some(c => c.name === n)) && ["weather", "fog", "hail", "storm", "thunder", "lightning", "rainbow", "temperature", "thermometer", "season"].every(n => st(2).some(c => c.name === n)) &&
  ["senses", "eyes", "ears", "nose", "tongue", "skin", "brain", "heart", "lungs", "stomach", "bones", "muscles", "blood", "skeleton", "healthy", "germs", "teeth", "exercise", "sleep"].every(n => st(3).some(c => c.name === n)), "the new words for 1st–2nd are in their stages");
const V = u.visuals || {};
ok(Object.keys(S.SCI_PIC).every(n => V["Science_" + n] === S.SCI_PIC[n]) && Object.keys(V).filter(k => cards.some(c => "Science_" + c.name === k)).length === Object.keys(S.SCI_PIC).length && Object.keys(V).every(k => /^Science_/.test(k) && back[k.slice(8)]), "pictures ride the unit; every picture belongs to a card", Object.keys(V).filter(k => !back[k.slice(8)]));
ok(Array.isArray(u.activities) && J(u.activities.map(a => a.key)) === J(["grow_a_seed", "weather_watch", "my_body"]) && u.activities.every(a => a.title && a.desc && a.kind === "sheet"), "three activity pages: grow a seed, weather watch, my body");
const H = w.STARTER_HOWTO["Science"];
ok(H && H.main.length <= 240 && H.kid.length <= 240, "the How-to fits the box", H && H.main.length);
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.science_starters && !old.sci && !old.STARTER_HOWTO.Science && !old.UA_ATTACH.science_starters && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "science_starters")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && Object.keys(old.UA_ATTACH).every(k => J(old.UA_ATTACH[k]) === J(w.UA_ATTACH[k])) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "no other unit, hook-up row or How-to changed");
{ const others = [].concat(...Object.keys(old.STARTER_UNITS).map(k => { try { const x = old.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(others.indexOf("Science") < 0, "no other starter unit has a Science deck"); }

console.log("\n2. Lucy's words are the seed list");
const LW = w.MAST_LUCY_BANK.Science;
ok(LW.length === 44 && new Set(LW).size === 44, "her built-in list has 44 words");
ok(J(Object.keys(S.SCI_SEED).sort()) === J(LW.slice().sort()), "SCI_SEED is exactly her 44 words");
ok(LW.every(n => S.SCI_SEED[n] === w.MAST_VOCAB_DEFS[n] && S.SCI_SEED[n]), "every back is the one her card shows today, letter for letter", LW.filter(n => S.SCI_SEED[n] !== w.MAST_VOCAB_DEFS[n]));
ok(LW.every(n => cards.filter(c => c.name === n).length === 1 && back[n] === w.MAST_VOCAB_DEFS[n]), "each of her words is a card of the unit once, same name, same back");
ok(st(4).concat(st(5), st(6)).every(c => LW.indexOf(c.name) >= 0), "stages 4–6 hold only her words for now");
ok(J([1, 2, 3, 4, 5, 6].map(n => st(n).filter(c => LW.indexOf(c.name) >= 0).length)) === J([9, 11, 0, 8, 6, 10]), "where her words went: 9 Plants, 11 Weather, 8 Earth & sky, 6 Animal groups, 10 Push, pull & matter");
ok(cards.filter(c => LW.indexOf(c.name) < 0).every(c => !w.MAST_VOCAB_DEFS[c.name.toLowerCase()]), "no new card's name is already a word with a built-in back", cards.filter(c => LW.indexOf(c.name) < 0 && w.MAST_VOCAB_DEFS[c.name.toLowerCase()]).map(c => c.name));

console.log("\n3. A brand-new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/science_starters\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.science_starters = u; const md = w.G.masteryData;
  ok(!w.uaLocked(u, "kida") && !w.uaSpec(u, "kida"), "no hook-up row for any other kid: the plain way (Mom picks the stage)");
  w.unitStageFormOpen("science_starters", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Science");
  ok(J(it.map(i => i.prompt)) === J(["plant", "seed"]) && it.every(i => i.status === "introduction" && i.answer === back[i.prompt]), "Plants: plant and seed start learning, each with its back", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {}).Science === "flip" && defs.stem === back.stem && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {}).Science) === J(H.main), "the How-to rides along to the drill");
  ok(J(w.mastFullBank("kida").Science) === J(st(1).map(c => c.name)), "only the Plants cards are on the kid's list; the other stages wait");
  w.G.writes.length = 0;
  w.unitStageFormOpen("science_starters", "kidb"); w.unitStageFormSet("stage", "3"); w.unitStageEnroll();
  const mb = (md.kidb || []).filter(i => i.subject === "Science");
  ok(J(mb.map(i => i.prompt)) === J(["senses", "eyes"]) && w.G.writes.every(x => WR.test(x[1])) && u.kidStage.kidb.stage === 3, "a kid can join at My body: senses and eyes start", mb.map(i => i.prompt));
}

console.log("\n4. Lucy hooks up, and her cards are not touched");
{ const w2 = boot(HTML), u2 = w2.STARTER_UNITS.science_starters(), md = w2.G.masteryData; w2.G.unitStudies.science_starters = u2;
  // her live cards (made up): all of Earth & sky, Animal groups and Push, pull & matter on the ladder, some Plants and Weather, one still learning, one of her own
  const done = st(4).concat(st(5), st(6)).map(c => c.name), some = ["plant", "seed", "root", "cloud", "rain"];
  md.lucy = done.concat(some).map((n, i) => ({ id: "luc_" + n, subject: "Science", prompt: n, status: "active", tier: i % 2 ? "weekly" : "monthly", next_due: 100 + i, consecutive_correct: i }))
    .concat([{ id: "luc_leaf", subject: "Science", prompt: "leaf", status: "introduction", tier: "daily", tally_dots: 2 }, { id: "luc_own", subject: "Science", prompt: "volcano", status: "active", tier: "weekly" },
      { id: "luc_sw", subject: "Sight Words", prompt: "water", status: "active", tier: "monthly" }]);
  md.lucy_settings = { cat_modes: { Science: "flip" }, cat_intro_max: { Science: 3 }, definitions: { volcano: "a mountain that can erupt" } };
  const before = J(md.lucy), beforeSet = J(md.lucy_settings);
  ok(J(w2.UA_ATTACH.science_starters) === J({ lucy: { stage: 1, fill: true, backs: true, keepLater: true, strayOk: true } }) && w2.uaLocked(u2, "lucy"), "her row: Plants, through the hook-up (the plain start stays closed for her)");
  w2.unitStageFormOpen("science_starters", "lucy"); w2.unitStageEnroll();
  ok(J(md.lucy) === before && !w2.G.writes.length, "the plain start does nothing for her");
  const P = w2.uaPlanAttach("science_starters", "lucy", 1234);
  ok(P.ok && P.sum.stage === 1 && P.sum.label === "Plants" && P.sum.total === 17, "the plan is good: Stage 1 · Plants", P.why);
  ok(P.sum.liveKept === 4 && P.sum.onLadder === 3 && P.sum.learning === 1 && P.sum.later === 26 && J(P.sum.stray) === J(["Science · volcano"]) && !P.sum.backDiffers.length, "her 4 Plants cards are kept, 26 cards of later stages too, her own card is left as it is; no back differs", P.sum);
  const newW = st(1).map(c => c.name).filter(n => LW.indexOf(n) < 0);
  ok(J(P.sum.added) === J(newW) && newW.length === 8 && J(P.sum.backsAdded) === J(newW), "the 8 new Plants cards join her list, each with its back", P.sum.added);
  const paths = P.writes.map(x => x.path);
  ok(paths.every(p => /^(unitStudies\/science_starters\/(enrolled|kidStage)\/lucy|mastery\/lucy_custom_items\/\d+|mastery\/lucy_settings\/definitions\/[^\/]+)$/.test(p)) && !paths.some(p => /^mastery\/lucy(\/|$)/.test(p)), "writes: enrolled, the marker, list entries and backs — never a card, never her deck's style", paths);
  ok(P.writes.filter(x => /_custom_items/.test(x.path)).every(x => J(Object.keys(x.value)) === J(["cat", "name"]) && x.value.cat === "Science"), "a list entry is {cat, name} only");
  ok(J(P.sum.next10Before) === J(P.sum.next10After.slice(0, P.sum.next10Before.length)) || P.sum.next10After.slice(0, 10).every((n, i) => n === P.sum.next10Before[i]), "the next new cards from her own list don't change", [P.sum.next10Before, P.sum.next10After]);
  // apply it by hand (uaApplyAttach's writes), then: nothing of hers changed
  P.writes.forEach(x => { if (/kidStage/.test(x.path)) { u2.kidStage = u2.kidStage || {}; u2.kidStage.lucy = x.value; } else if (/enrolled/.test(x.path)) { u2.enrolled = u2.enrolled || {}; u2.enrolled.lucy = true; } });
  ok(J(md.lucy) === before && J(md.lucy_settings) === beforeSet, "making the plan changed none of her cards or settings");
  const stt = w2.unitStageStatus(u2, "lucy");
  ok(stt && stt.stage === 1 && stt.total === 17 && stt.on === 3 && stt.learn === 1 && !stt.ready && stt.next && stt.next.n === 2, "on her row: Plants, 3 of 17 on the ladder, 1 learning; Weather & seasons is next", stt);
  // once Plants, Weather and My body are done, stages 4–6 (all hers already) are passed over
  u2.kidStage.lucy.stage = 3; const st3 = w2.unitStageStatus(u2, "lucy");
  ok(st3 && st3.next === null && J((st3.skipped || []).map(s => s.n)) === J([4, 5, 6]), "after My body, Earth & sky, Animal groups and Push, pull & matter are already done, so they are passed over", st3 && [st3.next, st3.skipped]);
  ok(J(w2.mastFullBank("lucy").Science.slice(0, 44)) === J(LW), "her own list keeps its order");
}

console.log("\n5. The notebook gets the unit's words");
{ const md = w.G.masteryData; u.enrolled = u.enrolled || {}; u.enrolled.kida = true;
  md.kida.push({ id: "k_root", subject: "Science", prompt: "root", status: "active", tier: "weekly" });
  const ins = w.haBuildUnitInsight("kida", u);
  ok(ins && ins.unitId === "science_starters" && ins.title === "Science Starters" && J(ins.learning.map(c => c.name)) === J(["plant", "seed"]) && J(ins.learned.map(c => c.name)) === J(["root"]), "learning: plant, seed · learned: root", ins && [ins.learning, ins.learned]);
  ok(ins.learning.every(c => c.group === "Parts of a plant" && c.bio === back[c.name]) && ins.learning[0].portrait && ins.learning[0].portrait.emoji === S.SCI_PIC.plant, "each with its group, its meaning and its picture");
  ok(J(ins.next.map(c => c.name)) === J(["stem", "leaf", "flower", "fruit", "tree", "water"]), "next up: the rest of Plants, in order", ins.next.map(c => c.name));
}

console.log("\n6. The fixture");
ok(!/SCISTART|SCI_SEED|SCI_STAGES|_sciDecks|science_starters|sciUnitRecord/.test(OLDHTML) && OLDHTML.length === HTML.length - blk.length, "test_fixtures/science_starters_out.js takes the whole SCISTART block out, and nothing else");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("science_starters_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

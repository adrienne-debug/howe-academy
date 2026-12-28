// 🌱 SCIPREK + 🔬 NB_SCIPK — Pre-K and Kindergarten stages in front of Science Starters, and their weekly First Science page in
// the Pre-K / K notebook. Andrew 2026-12-23, on the new units: "should any of these have a prek and kindergarden level", then
// "and coordinating notebook pages go"; his rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that
// is on and feeds the drill). Made-up kids and cards only. Run: node test_science_prek.js
//   1. index.html: one SCIPREK block inside SCISTART, dated; the fixture takes it out and nothing else
//   2. the record: three stages numbered below 1 in front, 31 picture cards after the 81; the 1st–2nd stages and cards as before
//   3. each back is one short fact that Fact time can ask (the word the child says is left off)
//   4. a new Pre-K kid joins at the first stage and moves −3 → −2 → −1 → 1 by ➡'s own rule
//   5. kids already on the unit keep their place and cards: same status, same hook-up plan as the tree before
//   6. a family's older copy: ＋ Add the new stages adds the stages, cards and pictures — and writes no kid anything
//   7. notebooks.js: one NB_SCIPK block + two hook lines; byte for byte without Pre-K–K Science cards
//   8. the First Science page: the child's own cards only, learning first, never the fact; the Weather watch strip
const fs = require("fs"), path = require("path"), vm = require("vm");
// SCI34 (2026-12-24): the 3rd–4th grade stages are taken out first — this test holds the Pre-K–K stages as they were; the new stages are held by test_science_34.js
const HTML = require("./test_fixtures/science_34_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/science_prek_out.js");
const OLDHTML = FX.out(HTML), OLDSRC = FX.nb(SRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const LUCY = (() => { const i = HTML.indexOf("const MAST_LUCY_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); })();
const VOCAB = (() => { const i = HTML.indexOf("const MAST_VOCAB_DEFS={"); return HTML.slice(i, HTML.indexOf("\nif(typeof _wrSlashDefs", i)); })();
const FT = (() => { const i = HTML.indexOf("const FT_MIN_BACK="); return HTML.slice(i, HTML.indexOf("function _ftAttr(", i)); })();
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
    ${FT}
    return { STARTER_UNITS, UA_ATTACH, uaPlanAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, _ustStagesWithCards, _ustCards, suPlan, suPending,
      MAST_LUCY_BANK, MAST_VOCAB_DEFS, mastFullBank, ftIsFactCard, ftBlank, form: () => unitStageForm,
      pk: (typeof SCIPK_STAGES!=="undefined") ? { SCIPK_STAGES, SCIPK_PIC } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// SCIPREK_START", B = "// SCIPREK_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// SCISTART_START") && HTML.indexOf(B) + B.length === HTML.indexOf("// SCISTART_END\n"), "one SCIPREK block, the last thing inside SCISTART");
ok(/2026-12-23/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § SCIPREK/.test(blk) && !FB.test(blk) && !NAMES.test(blk.replace(/Andrew/g, "")) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase, no kid or family name; no 🔀");
ok(/\n## SCIPREK\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(OLDHTML.length === HTML.length - blk.length && !/SCIPREK|SCIPK_|scipkRecord/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture takes the whole block out and nothing else; a tree without it is returned as it is");
ok(FX.controlChain > require("./test_fixtures/science_starters_out.js").controlChain && require("./test_fixtures/control_chain.js").stripNew(HTML).indexOf("SCIPREK") < 0, "the control chain finds the fixture (newer than SCISTART's)");

console.log("\n2. The record");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.science_starters(), u0 = old.STARTER_UNITS.science_starters();
const deck = u.decks[0], cards = deck.cards, pkc = cards.filter(c => c.stage < 1), PIC = w.pk.SCIPK_PIC, V = u.visuals;
ok(u.starterVer === 2 && u0.starterVer === 1 && u.id === u0.id && u.title === u0.title && u.decks.length === 1 && deck.key === "Science" && deck.mode === "flip" && deck.introCap === 2, "same unit, same one Science deck; starterVer 1 → 2");
ok(J(u.stages.map(s => s.n)) === J([-3, -2, -1, 1, 2, 3, 4, 5, 6]) && !u.stages.some(s => s.n === 0), "stages −3, −2, −1 in front of 1–6; no Stage 0", u.stages.map(s => s.n));
ok(J(u.stages.slice(0, 3).map(s => s.label)) === J(["My senses & my body (Pre-K–K)", "Weather (Pre-K–K)", "Living things (Pre-K–K)"]) && u.stages.slice(0, 3).every(s => s.weeklyFrom === 0), "the three new stages, each label ending (Pre-K–K)", u.stages.slice(0, 3));
ok(J(u.stages.slice(3)) === J(u0.stages), "the 1st–2nd stages: the same records as before, numbers 1–6");
ok(J(cards.slice(0, 81)) === J(u0.decks[0].cards) && u0.decks[0].cards.length === 81, "the 81 cards from before: same names, backs, stages and order, first in the deck");
ok(pkc.length === 31 && J(cards.slice(81)) === J(pkc) && pkc.every((c, i) => c.order === 82 + i), "31 new cards, added after them (order 82 up)", pkc.length);
ok(J([-3, -2, -1].map(n => pkc.filter(c => c.stage === n).length)) === J([14, 9, 8]), "cards per new stage: 14, 9, 8");
ok(J([-3, -2, -1].map(n => [...new Set(pkc.filter(c => c.stage === n).map(c => c.family))])) === J([["My five senses", "My body"], ["Weather today", "What I wear"], ["Alive or not", "What living things need", "Babies"]]), "their groups, easiest first");
ok(new Set(cards.map(c => c.name)).size === cards.length && pkc.every(c => /^[a-z]+$/.test(c.name) && c.name.length <= 11), "every new card is one small word, and no name is used twice in the deck (so no 1st–2nd card moves)", pkc.filter(c => !/^[a-z]+$/.test(c.name)).map(c => c.name));
ok(pkc.every(c => !w.MAST_VOCAB_DEFS[c.name] && w.MAST_LUCY_BANK.Science.indexOf(c.name) < 0), "no new card is a word with a built-in back or a word on the seed list", pkc.filter(c => w.MAST_VOCAB_DEFS[c.name]).map(c => c.name));
ok(pkc.every(c => PIC[c.name] && V["Science_" + c.name] === PIC[c.name]) && Object.keys(PIC).length === 31, "every new card has a picture, and it rides the unit");
ok(Object.keys(u0.visuals).every(k => V[k] === u0.visuals[k]) && Object.keys(V).length === Object.keys(u0.visuals).length + 31, "the pictures from before are unchanged");
ok(J(u.activities) === J(u0.activities) && u.desc.indexOf(u0.desc) > 0 && /^For Pre-K and Kindergarten/.test(u.desc), "the activity pages are the same; the description names the new stages first");
ok(Object.keys(old.STARTER_UNITS).every(k => k === "science_starters" || (() => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } })()) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.UA_ATTACH.science_starters) === J(w.UA_ATTACH.science_starters), "no other starter unit changed; the registry order and the hook-up row are the same");

console.log("\n3. Each back is a fact that Fact time can ask");
const WANT = { see: "eyes", hear: "ears", smell: "nose", taste: "tongue", touch: "skin", face: "face", hair: "head", mouth: "mouth", arms: "arms", hands: "hands", fingers: "fingers", legs: "legs", feet: "feet", toes: "toes",
  sunny: "sun", rainy: "sky", cloudy: "clouds", windy: "leaves", snowy: "white", stormy: "thunder", umbrella: "rain", coat: "cold", boots: "snow",
  alive: "alive", nonliving: "grow", grow: "bigger", food: "strong", drink: "water", home: "live", baby: "parents", egg: "egg" };
ok(pkc.every(c => typeof c.def === "string" && /^[A-Z].*\.$/.test(c.def) && c.def.length <= 52), "every back is one short sentence (52 letters at most)", pkc.filter(c => c.def.length > 52).map(c => c.name));
ok(pkc.every(c => w.ftIsFactCard({ preK: true, mode: "flip", back: c.def })), "every one is a Fact time card for a Pre-K child (Hear it · Say it together · Ask)", pkc.filter(c => !w.ftIsFactCard({ preK: true, mode: "flip", back: c.def })).map(c => c.name));
ok(pkc.every(c => { const b = w.ftBlank(c.def); return b && b.word === WANT[c.name] && /…$/.test(b.ask); }) && Object.keys(WANT).length === 31, "the question leaves off the word the child should say (You see things with your two …)", pkc.map(c => [c.name, (w.ftBlank(c.def) || {}).word]).filter(x => x[1] !== WANT[x[0]]));
ok(pkc.every(c => !/\b(he|she|his|her)\b/i.test(c.def)), "backs name no child");

console.log("\n4. A new Pre-K kid joins and moves up");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/science_starters\/(kidStage|enrolled)\/kid[ab])$/;
{ const md = w.G.masteryData; w.G.unitStudies.science_starters = u;
  ok(J(w._ustStagesWithCards(u).map(s => s.n)) === J([-3, -2, -1, 1, 2, 3, 4, 5, 6]), "the Start form lists the stages in order, the Pre-K–K ones first");
  w.unitStageFormOpen("science_starters", "kida");
  ok(w.form() && w.form().stage === -3, "the form opens on the first stage (My senses & my body)", w.form());
  w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Science");
  ok(J(it.map(i => i.prompt)) === J(["see", "hear"]) && it.every(i => i.status === "introduction" && i.answer === WANT_BACK(i.prompt)), "see and hear start learning, each with its fact on the back", (md.kida || []).map(i => i.prompt));
  ok(u.kidStage.kida.stage === -3 && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])) && J(w.mastFullBank("kida").Science) === J(pkc.filter(c => c.stage === -3).map(c => c.name)), "the place is saved as −3; targeted writes only; only that stage's 14 cards are on the kid's list", w.G.writes.map(x => x[1]));
  const walk = []; let guard = 0;
  while (guard++ < 12) { const s = w.unitStageStatus(u, "kida"); walk.push(s.stage); if (!s.next) break; u.kidStage.kida = Object.assign({}, u.kidStage.kida, { stage: s.next.n }); }
  ok(J(walk) === J([-3, -2, -1, 1, 2, 3, 4, 5, 6]), "➡ goes −3 → −2 → −1 → Stage 1 (Plants) → … → 6 by the rule that was already there", walk);
  const stA = (u.kidStage.kida = { stage: -1 }, w.unitStageStatus(u, "kida"));
  ok(stA.next && stA.next.n === 1 && stA.next.label === "Plants" && stA.total === 8, "from Living things the next stage is Plants", stA);
}
function WANT_BACK(n) { return (pkc.find(c => c.name === n) || {}).def; }

console.log("\n5. Kids already on the unit keep their place and cards");
{ const mk = (W) => { const U = W.STARTER_UNITS.science_starters(); W.G.unitStudies.science_starters = U; const md = W.G.masteryData;
    md.kidb = ["plant", "seed", "root", "stem"].map((n, i) => ({ id: "b_" + n, subject: "Science", prompt: n, status: i < 3 ? "active" : "introduction", tier: "weekly" }));
    U.enrolled = { kidb: true }; U.kidStage = { kidb: { stage: 1, knows: "", subject: "", map: "", ts: 5 } }; return U; };
  const a = boot(HTML), b = boot(OLDHTML), ua = mk(a), ub = mk(b);
  const same = [1, 2, 3, 4, 5, 6].every(n => { ua.kidStage.kidb.stage = n; ub.kidStage.kidb.stage = n; return J(a.unitStageStatus(ua, "kidb")) === J(b.unitStageStatus(ub, "kidb")); });
  ok(same, "a kid on any of stages 1–6: the same row (cards counted, ready, next stage) as the tree before");
  ua.kidStage.kidb.stage = 1; const s1 = a.unitStageStatus(ua, "kidb");
  ok(s1.stage === 1 && s1.total === 17 && s1.on === 3 && s1.learn === 1 && s1.next.n === 2, "on Plants: still Plants, 3 on the ladder, 1 learning; Weather & seasons is next", s1);
  ok(J(a.G.masteryData.kidb) === J(b.G.masteryData.kidb) && !a.G.writes.length, "none of the kid's cards is touched, and nothing is written");
  // the hook-up kid (made-up cards): the plan is the same plan, write for write
  const plan = (W) => { const U = W.STARTER_UNITS.science_starters(); W.G.unitStudies.science_starters = U;
    W.G.masteryData.lucy = ["sun", "moon", "plant", "seed", "cloud"].map((n, i) => ({ id: "l_" + n, subject: "Science", prompt: n, status: "active", tier: "weekly", next_due: 50 + i }));
    W.G.masteryData.lucy_settings = { cat_modes: { Science: "flip" } }; return W.uaPlanAttach("science_starters", "lucy", 1234); };
  const pa = plan(boot(HTML)), pb = plan(boot(OLDHTML));
  ok(pa.ok && pb.ok && J(pa.writes) === J(pb.writes) && J(pa.sum) === J(pb.sum) && pa.sum.stage === 1, "the hook-up plan (Stage 1 · Plants) is the same plan as before, write for write", [pa.why, pb.why]);
}

console.log("\n6. A family's older copy catches up by Mom's tap");
{ const W = boot(HTML), copy = JSON.parse(J(old.STARTER_UNITS.science_starters())), md = W.G.masteryData;
  copy.enrolled = { kidb: true, kidc: true }; copy.kidStage = { kidb: { stage: 2, ts: 1 }, kidc: { stage: 6, ts: 1 } };
  md.kidb = [{ id: "b1", subject: "Science", prompt: "plant", status: "active", tier: "weekly" }]; md.kidb_custom_items = [{ cat: "Science", name: "plant" }];
  md.kidc = []; md.kidc_custom_items = [{ cat: "Science", name: "push" }];
  W.G.unitStudies.science_starters = copy; const before = J(copy), kb = J(md);
  const pend = W.suPending(copy), P = W.suPlan("science_starters", 777);
  ok(pend && pend.cards === 31 && pend.stages === 3, "＋ Add the new stages shows on the older copy: 31 cards, 3 stages", pend);
  ok(P.ok && P.sum.from === 1 && P.sum.to === 2 && P.sum.cards === 31 && J(P.sum.stages.map(s => s.n)) === J([-3, -2, -1]), "the plan: version 1 → 2, the three stages, 31 cards", P.why || P.sum);
  const paths = P.writes.map(x => x.path);
  ok(paths.every(p => /^unitStudies\/science_starters\/(decks\/0\/cards\/\d+|stages\/\d+|visuals\/[^\/]+|starterVer)$/.test(p)) && !paths.some(p => /^mastery\//.test(p)), "writes: new cards, new stages, their pictures and the version — nothing under a kid", paths.filter(p => !/^unitStudies\/science_starters\//.test(p)));
  ok(J(paths.filter(p => /\/cards\//.test(p)).map(p => +p.split("/").pop())) === J(Array.from({ length: 31 }, (_, i) => 81 + i)) && J(paths.filter(p => /\/stages\//.test(p)).map(p => +p.split("/").pop())) === J([6, 7, 8]) && paths.filter(p => /\/visuals\//.test(p)).length === 31, "the cards go after the 81 and the stages after the six: no saved card or stage is moved");
  ok(P.sum.kids.every(k => !Object.keys(k.added).length) && J(md) === kb && J(copy) === before, "both kids on the unit: nothing added to their lists; making the plan changes nothing");
  ok(W.suPending(JSON.parse(J(u))) === null, "a copy added today is current: no row");
}

console.log("\n7. notebooks.js");
const NA = "  // NB_SCIPK_START", NB = "  // NB_SCIPK_END\n";
const nblk = SRC.slice(SRC.indexOf(NA), SRC.indexOf(NB) + NB.length);
ok(once(SRC, NA) && once(SRC, NB) && SRC.indexOf(NA) > SRC.indexOf("  // NB_ANIMALSTUDY_END"), "one NB_SCIPK block, after Animal study's");
ok(/2026-12-23/.test(nblk) && /2026-12-18/.test(nblk) && /NOTES_notebook_hub_blocks\.md § NB_SCIPK/.test(nblk) && !FB.test(nblk) && !NAMES.test(nblk.replace(/Andrew/g, "")) && !/\beval\s*\(/.test(nblk) && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("\n## NB_SCIPK\n") > 0, "dated, the notes pointer and its section; no Firebase or storage, no kid or family name, no eval");
ok(once(SRC, FX.H1) && once(SRC, FX.H2) && SRC.indexOf(FX.H2) + FX.H2.length === SRC.indexOf('    if (astudy) parts.push(nbTag(ctx, asPage('), "two hook lines in generatePreK (its CSS; its page just before Animal study, which stays last)");
ok(!/NB_SCIPK|sckWeek|SCK_CSS|sckPage/.test(OLDSRC) && OLDSRC.length === require("./test_fixtures/miss_back_out.js").nb(SRC).length - nblk.length - FX.H1.length - FX.H2.length && FX.nb(OLDSRC) === OLDSRC, "the fixture takes the block and the two lines out, and nothing else");
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(OLDSRC), GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const DATES = { monday: "Dec 21", tuesday: "Dec 22", wednesday: "Dec 23", thursday: "Dec 24", friday: "Dec 25" };
const card = (subject, prompt, status) => ({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 });
const base = [].concat(["A", "B", "C"].map((l) => card("Letters", l)), ["1", "2"].map((n) => card("Numbers", n)), [card("Shapes", "Circle"), card("Animals", "Cow")]);
const ctxOf = (items, extra) => Object.assign({ kidName: "Sam", weekNum: "week16", weekDates: "Dec 21–25, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, reviewCap: 2, extraPages: {} }, extra || {});
const WHO = [["sam", { notebookTheme: "shark" }], ["pip", { notebookTheme: "dino" }], [kinder, {}], [preK, {}]].filter(x => x[0]);
const sci = (n, st) => card("Science", n, st);
{ let same = 0; const diff = [];
  const sets = [base, [], base.concat([sci("plant"), sci("seed", "introduction"), sci("eyes"), sci("rain")]), base.concat([sci("see", "parked"), card("Vocabulary", "see"), card("Sight Words", "see", "introduction")])];
  WHO.forEach(([kid, extra]) => sets.forEach((items, n) => { const a = NEW.generate(kid, ctxOf(items, extra)), b = OLD.generate(kid, ctxOf(items, extra)); if (a.student === b.student && a.parent === b.parent) same++; else diff.push(kid + "#" + n); }));
  ok(same === WHO.length * sets.length && !diff.length, "no Pre-K–K Science card (none at all, only 1st–2nd science words, a parked one, the same word in another deck): the same notebook (" + same + " books)", diff);
}
{ const i = nblk.indexOf("var SCK = {"), tbl = new Function(nblk.slice(i, nblk.indexOf("};", i) + 2) + " return SCK;")();
  ok(J(Object.keys(tbl)) === J(pkc.map(c => c.name)), "the page knows every Pre-K–K card and no other word, in the unit's order", Object.keys(tbl).filter(n => !PIC[n]));
  ok(Object.keys(tbl).every(n => tbl[n][0] === PIC[n]), "its pictures are the unit's pictures", Object.keys(tbl).filter(n => tbl[n][0] !== PIC[n]));
  ok(Object.keys(tbl).every(n => tbl[n][1].length <= 56 && tbl[n][2].length <= 42 && (!tbl[n][3] || tbl[n][3].length === 6)), "each has a short line to read aloud, a short thing to do, and six pictures when there is a row to circle");
  const strip = s => s.toLowerCase().replace(/[^a-z ]/g, "");
  ok(pkc.every(c => { const b = w.ftBlank(c.def), t = strip(tbl[c.name][1] + " " + tbl[c.name][2]); return strip(c.def) !== t && (b.word === c.name || !new RegExp("\\b" + b.word + "\\b").test(t)); }), "the page never prints the word the drill asks the child to say", pkc.filter(c => { const b = w.ftBlank(c.def); return b.word !== c.name && new RegExp("\\b" + b.word + "\\b").test(strip(tbl[c.name][1] + " " + tbl[c.name][2])); }).map(c => c.name));
}

console.log("\n8. The First Science page");
const pagesOf = (h) => h.split('<div class="page-label">'), text = (p) => p.replace(/<[^>]+>/g, " ");
const sciPage = (g) => pagesOf(g.student).find(p => /^First Science — Week/.test(p)) || "";
const namesOn = (p) => (p.match(/class="sck-name nt-disp">([a-z]+)</g) || []).map(s => s.replace(/.*>([a-z]+)<$/, "$1"));
WHO.forEach(([kid, extra]) => {
  const items = base.concat([sci("see"), sci("hear"), sci("smell"), sci("taste", "introduction"), sci("touch", "introduction"), sci("plant"), sci("face", "parked")]);
  const g = NEW.generate(kid, ctxOf(items, extra)), o = OLD.generate(kid, ctxOf(items, extra)), P = pagesOf(g.student), p = sciPage(g);
  ok(p && P.length === pagesOf(o.student).length + 1 && P.indexOf(p) === P.length - 1 && g.parent.replace(/<style[\s\S]*?<\/style>/, "") === o.parent.replace(/<style[\s\S]*?<\/style>/, "") && g.student.replace(/<style[\s\S]*?<\/style>/, "").indexOf(o.student.replace(/<style[\s\S]*?<\/style>/, "").replace(/<\/body>\n<\/html>$/, "")) === 0, kid + ": one new page, after every page that was there; the grown-up guide says the same (only the shared style sheet grew)");
  const nm = namesOn(p);
  ok(J(nm.slice(0, 2)) === J(["taste", "touch"]) && nm.length === 4 && nm.slice(2).every(n => ["see", "hear", "smell"].indexOf(n) >= 0) && nm.indexOf("plant") < 0 && nm.indexOf("face") < 0, kid + ": the two cards being learned first, then learned ones, four in all; no 1st–2nd word, no parked card", nm);
  ok((p.match(/class="sck-draw"/g) || []).length === 4 && (p.match(/New this week/g) || []).length === 2 && (p.match(/You know this one/g) || []).length === 2 && /A grown-up reads each one out loud/.test(p), kid + ": every card has a box to draw in and says new or known; the top line tells a grown-up to read aloud");
  ok(pkc.every(c => text(p).indexOf(c.def) < 0) && !/\b(tongue|skin|eyes|ears)\b/.test(text(p)), kid + ": no card's fact is printed (the child gives it in the drill)");
  ok(p.indexOf("sck-wx") < 0, kid + ": no Weather watch strip without weather cards");
});
{ const kid = WHO[1][0], extra = WHO[1][1], gen = (items, x) => NEW.generate(kid, ctxOf(base.concat(items), Object.assign({}, extra, x || {})));
  const p1 = sciPage(gen([sci("sunny", "introduction")]));
  ok(J(namesOn(p1)) === J(["sunny"]) && p1.indexOf("sck-wx") < 0, "one weather card: its card, no strip yet (one picture is nothing to choose from)");
  const p2 = sciPage(gen([sci("sunny"), sci("rainy"), sci("windy", "introduction"), sci("hands"), sci("feet"), sci("toes")]));
  const strip = p2.slice(p2.indexOf('sck-wx'));
  ok(p2.indexOf("sck-wx") > 0 && (strip.match(/class="sck-day"/g) || []).length === 5 && ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].every(d => strip.indexOf(">" + d + "<") > 0), "three weather cards: a Weather watch strip, one box for each school day");
  const day1 = strip.slice(strip.indexOf('class="sck-day"'), strip.indexOf('class="sck-day"', strip.indexOf('class="sck-day"') + 5));
  ok(J((day1.match(/class="sck-it">[^<]+</g) || []).map(s => s.slice(15, -1))) === J([PIC.sunny, PIC.rainy, PIC.windy]), "each day shows only the weather the child has cards for (sunny, rainy, windy), never a kind not learned yet", day1);
  ok(namesOn(p2).length === 3 && namesOn(p2)[0] === "windy", "with the strip the page takes three cards, the one being learned first", namesOn(p2));
  const g3 = gen([sci("sunny"), sci("rainy")], { weekData: { dates: { monday: "Dec 21", wednesday: "Dec 23" }, tasks: [] } }), s3 = sciPage(g3);
  ok((s3.match(/class="sck-day"/g) || []).length === (pagesOf(g3.student).filter(p => /^(Mon|Tues|Wednes|Thurs|Fri)day/.test(p)).length || 2), "a short week: one Weather watch box for each day the notebook has");
  const known = ["see", "hear", "smell", "taste", "touch", "face", "hair"].map(n => sci(n)), wk = (n) => J(namesOn(sciPage(NEW.generate(kid, ctxOf(base.concat(known), Object.assign({}, extra, { weekNum: "week" + n }))))));
  ok(wk(16) !== wk(17) && new Set([16, 17, 18, 19, 20, 21, 22].map(wk)).size >= 3, "learned cards take turns week by week");
  const many = sciPage(gen(["see", "hear", "smell", "taste", "touch", "face"].map(n => sci(n, "introduction"))));
  ok(namesOn(many).length === 4, "never more than four cards on the page");
  const circ = sciPage(gen([sci("alive", "introduction"), sci("egg", "introduction")]));
  ok((circ.match(/class="sck-row"/g) || []).length === 2 && (circ.match(/Draw one more\./g) || []).length === 2 && (circ.match(/class="sck-it"/g) || []).length === 12, "a card with pictures to circle: six pictures, then draw one more");
  const gA = NEW.generate(kid, ctxOf(base.concat([sci("see"), card("Animal Homes", "Where does a cow live?")]), extra)), PA = pagesOf(gA.student);
  ok(/^Animal Study/.test(PA[PA.length - 1]) && /^First Science/.test(PA[PA.length - 2]), "with an Animal study page too: First Science is just before it (Animal study stays last)");
}

console.log("\n" + pass + " passed, " + fail + " failed");
if (fail) process.exit(1);

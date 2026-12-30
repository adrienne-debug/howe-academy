// 🟰 SAMECARD — one card, one home. Andrew 2026-12-24, on the units that overlap: "i think we actually need to merge these
// overlaps and make sure current families have credit for what they have done". A card a child already has in one unit is not
// handed out again by another unit that teaches the same thing, and a card they passed counts in both. Made-up kids only.
// Run: node test_same_card.js
//   1. index.html: one SAMECARD block, dated, reads only; every row of SAME_CARDS names real cards of real decks
//   2. starting a stage: a twin the child has (on the ladder, learning, parked, in the bank) is left out; the rest start as before
//   3. credit: a twin on the ladder counts in the other unit's stage count, "ready" and "already done"
//   4. a child with no twin: every starter unit × every stage starts and counts exactly as the tree without the block
//   5. nothing saved is changed, and the fixture takes the block out
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/mathwork_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // ✏️ MATHWORK (2026-12-28) wraps functions by name from its own block: taken out first (test_mathwork_app.js covers it)
const FX = require("./test_fixtures/same_card_out.js");
const OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// SAMECARD_START", B = "// SAMECARD_END\n";
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const same = src.indexOf(A) < 0 ? "" : src.slice(src.indexOf(A), src.indexOf(B) + B.length);
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const am = src.indexOf("const MAST_ANIMAL_EMOJI={"), AMAP = src.slice(am, src.indexOf("};", am) + 2);
  const G = { writes: [], masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${AMAP}
    ${GATE}
    ${block}
    ${same}
    return { STARTER_UNITS, unitStageStatus:(u,k)=>unitStageStatus(u,k), _ustApply:(...a)=>_ustApply(...a), _ustCards, _ustStagesWithCards,
      sdoneIs:(...a)=>sdoneIs(...a), sdoneNext:(...a)=>sdoneNext(...a),
      SAME_CARDS: typeof SAME_CARDS!=="undefined"?SAME_CARDS:null, sameTwin: typeof sameTwin==="function"?sameTwin:null, sameHeld: typeof sameHeld==="function"?sameHeld:null };`)(G, db);
  w.G = G; return w;
}
const unitOf = (w, id) => { const u = w.G.unitStudies[id] = w.STARTER_UNITS[id]({ home: "" }); u.id = u.id || id; return u; };
const it = (deck, name, status, i) => ({ id: "x" + (i || 0) + "_" + name, subject: deck, prompt: name, status: status || "active", tier: "weekly", review_mode: "flash" });
const newNames = (wr) => Object.values((wr || {}).iu || {}).map(i => i.subject + "/" + i.prompt + "/" + i.status);
const bankNames = (wr) => Object.values((wr || {}).bu || {}).map(c => c.cat + "/" + c.name);

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
{ const H56 = require("./test_fixtures/vocab56_out.js").out(HTML);   // VOCAB56 (2026-12-25) sits between the two: taken out for this one look
  ok(once(HTML, A) && once(HTML, B) && H56.indexOf("// VOCAB34_END\n") + "// VOCAB34_END\n".length === H56.indexOf(A), "one SAMECARD block, right after VOCAB34 (VOCAB56, which rides on VOCAB34, between them)"); }
ok(/Andrew 2026-12-24/.test(blk) && !FB.test(blk) && !/masteryData\[[^\]]+\]\s*=[^=]/.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated with his words; nothing in the block writes or assigns a child's cards; no 🔀");
{ const w = boot(HTML), all = {};
  Object.keys(w.STARTER_UNITS).forEach(id => { let u; try { u = w.STARTER_UNITS[id]({ home: "" }); } catch (e) { return; } ((u && u.decks) || []).forEach(d => (d.cards || []).forEach(c => { all[d.key + "\u0001" + String(c.name).trim().toLowerCase()] = 1; })); });
  const lucy = /"Science":\[([^\]]*)\]/g; let m; const own = {}; while ((m = lucy.exec(HTML))) m[1].split(",").forEach(x => { own["Science\u0001" + x.replace(/"/g, "").trim().toLowerCase()] = 1; });
  // the Vocabulary deck's words are built outside STARTER_UNITS, from the word tables of the vocabulary blocks: a word is a row that starts ["word", there
  { const va = HTML.indexOf("// LOOSEDECKS_START"), vb = HTML.indexOf("// VOCAB56_END"), tab = va >= 0 && vb > va ? HTML.slice(va, vb) : "", re = /\[\["?([a-z]+)"?,|\],\["([a-z]+)",/g; let v;
    while ((v = re.exec(tab))) own["Vocabulary\u0001" + (v[1] || v[2])] = 1; }
  const miss = []; w.SAME_CARDS.forEach(row => row.forEach(a => { const k = a[0] + "\u0001" + a[1].toLowerCase(); if (!all[k] && !own[k]) miss.push(a.join("/")); }));
  // The 3rd–4th grade science stages (SCI34, its own PR) bring these Science words; until that block is in the tree a row may name them ahead of time.
  const COMING = ["ocean", "island", "lake", "river", "mountain", "valley", "plain", "canyon", "atmosphere", "mineral", "magma", "lava", "fossil", "carnivore", "camouflage"];
  const sci34 = HTML.indexOf("// SCI34_START") >= 0, wait = miss.filter(x => /^Science\//.test(x) && COMING.indexOf(x.slice(8)) >= 0 && !sci34);
  // the 7th–8th rows (2026-12-28) name cards of blocks that join their units after STARTER_UNITS_END, which this boot does not
  // run: test_grade78.js boots the whole tree and checks each of these is a real card
  const LATER78 = /^(Government|Economics|Civics|Algebra Steps|Solving Equations)\/|^Vocabulary\/(arid|incentive)$|^(Decimals\/What is a repeating decimal\?|Negative Numbers\/What is a rational number\?)$/;
  const real = miss.filter(x => wait.indexOf(x) < 0 && !LATER78.test(x));
  ok(w.SAME_CARDS.length === 67 && real.length === 0, "67 rows; every [deck, name] is a card of a starter or interest unit or of a child's own Science deck" + (wait.length ? " (" + wait.length + " Science words wait for the 3rd–4th science stages)" : ""), real);
  { const has = (x, y) => w.SAME_CARDS.some(r => r.length === 2 && r[0].join("/") === x && r[1].join("/") === y);   // the unit sizes, compared card by card 2026-12-25
    ok(has("Measurements/1 foot", "Math Facts/Inches in a foot") && has("Measurements/1 kilogram", "Math Facts/Grams in a kilogram") && has("Measurements/1 hour", "Clock/How many minutes are in one hour?") && has("Measurements/1 day", "Clock/How many hours are in one day?")
      && !w.SAME_CARDS.some(r => r.some(c => /Inches in a yard|Cups in a quart|Cups in a gallon|Millimeters in a meter|1 minute|1 week|1 year/.test(c[1]))), "unit sizes: the 15 pairs that ask the very same fact are rows; a size with no twin is in no row"); }
  { const row = (...n) => w.SAME_CARDS.some(r => r.length === n.length && n.every((x, i) => r[i].join("/") === x));   // the 5th–6th grade stages' twins, compared back by back 2026-12-25
    ok(row("Geography/equator", "Science/equator") && row("Geography/elevation", "Science/elevation") && row("Geography/glacier", "Science/glacier") && row("Geography/coast", "Vocabulary/coast") && row("Geography/cliff", "Vocabulary/cliff")
      && ["climate", "variable", "evidence", "melt", "migrate", "transparent"].every(x => row("Science/" + x, "Vocabulary/" + x)) && row("Geography/valley", "Science/valley", "Vocabulary/valley") && row("Cat Words/Habitat", "Science/habitat", "Vocabulary/habitat")
      && !w.SAME_CARDS.some(r => r.some(c => /^(effort|reflect|switch|grow|solid)$/i.test(c[1]))), "5th–6th: eleven new rows, valley and habitat gain their Vocabulary twin; a word with another meaning in the other deck (effort, reflect, switch, grow, solid) is in no row"); }
  { const row = (...n) => w.SAME_CARDS.some(r => r.length === n.length && n.every((x, i) => r[i].join("/") === x));   // the 7th–8th grade stages' twins, compared 2026-12-28
    ok(row("Geography/zoning", "Government/zoning laws") && row("Geography/tariff", "Economics/import tariff") && row("Geography/embargo", "Economics/trade embargo") && row("Geography/globalization", "Economics/economic globalization")
      && row("Geography/gross domestic product", "Economics/GDP") && row("Geography/standard of living", "Economics/living standards") && row("Geography/biome", "Science/biome") && row("Geography/arid", "Vocabulary/arid")
      && ["Civics/citizen", "Civics/vote", "Economics/incentive"].every(x => row(x, "Vocabulary/" + x.split("/")[1])) && row("Rocks and Gems/Coal", "Science/coal")
      && row("Decimals/What is a repeating decimal?", "Algebra Steps/What is a repeating decimal?") && row("Negative Numbers/What is a rational number?", "Algebra Steps/What is a rational number?")
      && ["Solve 2x + 3x = 35", "Solve 3(x + 2) = 21", "How do you check a solution?"].every(x => row("Algebra Steps/" + x, "Solving Equations/" + x))
      && !w.SAME_CARDS.some(r => r.some(c => /^(catalyst|metamorphosis|host|medium|subject|landscape|species|Federal Reserve.*)$/i.test(c[1]) || /simple interest/i.test(c[1]))),
      "7th–8th: seventeen new rows (civics beside Geography, shared words, five Algebra Steps cards); a word with another meaning, a parent's-choice card (species) and the Federal Reserve are in no row"); }
  const seen = {}; let dup = 0, same = 0; w.SAME_CARDS.forEach(row => { if (new Set(row.map(a => a[0])).size !== row.length) same++; row.forEach(a => { const k = a.join("\u0001").toLowerCase(); if (seen[k]) dup++; seen[k] = 1; }); });
  ok(dup === 0 && same === 0, "no card is in two rows, and a row never names one deck twice", [dup, same]); }

console.log("\n2. Starting a stage leaves out a twin the child has");
{ const w = boot(HTML, { mastery: { kida: [it("Animal Groups", "What is a mammal?", "active", 1), it("Animal Groups", "What is a bird?", "introduction", 2), it("Animal Groups", "What is a fish?", "parked", 3)], kida_custom_items: [{ cat: "Animal Groups", name: "What is a reptile?" }] } });
  const u = unitOf(w, "science_starters"); const n0 = w.G.masteryData.kida.length;
  const wr = w._ustApply(u, "kida", 5, "", "", ""), got = newNames(wr).concat(bankNames(wr)).join(" ");
  ok(wr && !/Science\/(mammal|bird|fish|reptile)\b/.test(got), "Science stage 5 for a child who has What is a mammal? (ladder), a bird (learning), a fish (parked), a reptile (bank) in Animal Groups: none of the four is handed out or banked", got);
  ok(/Science\/animal\//.test(got) && /Science\/insect/.test(got), "animal (no twin) and insect (twin not held) start as before", got);
  ok(u.decks.find(d => d.key === "Science").cards.filter(c => c.stage === 5).length === 6 && w.G.masteryData.kida.slice(0, n0).every((x, i) => x.subject === "Animal Groups"), "the unit's own card list is not changed, and the child's Animal Groups cards are untouched"); }
{ const w = boot(HTML, { mastery: { kida: ["mammal", "bird", "fish", "reptile", "insect"].map((n, i) => it("Science", n, "active", i)) } });
  const u = unitOf(w, "animals_path"), wr = w._ustApply(u, "kida", 4, "", "", ""), got = newNames(wr).concat(bankNames(wr)).join(" ");
  ok(wr && !/Animal Groups\/What is an? (mammal|bird|fish|reptile|insect)\?/.test(got) && /Animal Groups\/What is an amphibian\?/.test(got), "the other way round: Animals stage 4 for a child with the five Science words hands out What is an amphibian?, not the five group cards", got);
  ok(/Animal Groups\/What kind of animal is a dog\?/.test(got), "the sorting cards (What kind of animal is a dog?) are not twins and still come", got); }
{ const w = boot(HTML, { mastery: { kida: [it("Science", "volcano", "active", 1), it("Rock Words", "Volcano", "active", 2)] } });
  const u = unitOf(w, "geography_path"), wr = w._ustApply(u, "kida", 6, "", "", ""), got = newNames(wr).concat(bankNames(wr)).join(" ");
  ok(wr && !/Geography\/volcano/.test(got) && /Geography\/(evaporation|precipitation|isthmus)/.test(got), "Geography stage 6 for a child with volcano elsewhere: volcano is left out, the other words come", got.slice(0, 300)); }
{ const w = boot(HTML, { mastery: { kida: [it("Animal Groups", "What is a mammal?", "active", 1), it("Science", "mammal", "introduction", 2)] } });
  const u = unitOf(w, "science_starters"), wr = w._ustApply(u, "kida", 5, "", "", "");
  ok(wr && w.G.masteryData.kida.filter(x => /mammal/.test(x.prompt)).length === 2, "a child who already has both twins keeps both"); }

console.log("\n3. Credit counts in both units");
{ const five = ["mammal", "bird", "fish", "reptile", "insect"];
  const w = boot(HTML, { mastery: { kida: five.map((n, i) => it("Science", n, i < 3 ? "active" : i === 3 ? "introduction" : "parked", i)) } });
  const u = unitOf(w, "animals_path"); u.enrolled = { kida: true }; u.kidStage = { kida: { stage: 4 } };
  const o = boot(OLDHTML, { mastery: { kida: w.G.masteryData.kida.slice() } }), uo = unitOf(o, "animals_path"); uo.enrolled = { kida: true }; uo.kidStage = { kida: { stage: 4 } };
  const st = w.unitStageStatus(u, "kida"), so = o.unitStageStatus(uo, "kida");
  ok(so.on === 0 && so.learn === 0 && st.on === 3 && st.learn === 1 && st.total === so.total, "Animals stage 4 for a child with Science mammal, bird, fish on the ladder, reptile learning, insect parked: 3 on the ladder, 1 learning (before: 0 and 0); the total is the same", [st.on, st.learn, st.total, so.on, so.learn]);
  ok(w.G.writes.length === 0, "reading the count writes nothing"); }
{ const names = ["animal", "insect", "bird", "fish", "mammal", "reptile"];
  const mine = [it("Science", "animal", "active", 0)].concat(["an insect", "a bird", "a fish", "a mammal", "a reptile"].map((n, i) => it("Animal Groups", "What is " + n + "?", "active", i + 1)));
  const w = boot(HTML, { mastery: { kida: mine } }), u = unitOf(w, "science_starters");
  const o = boot(OLDHTML, { mastery: { kida: mine.slice() } }), uo = unitOf(o, "science_starters");
  ok(w.sdoneIs(u, "kida", 5, w.G.masteryData.kida) === true && o.sdoneIs(uo, "kida", 5, o.G.masteryData.kida) === false, "Science stage 5 is “already done” for a child with animal + the five group cards on the ladder (before: not done)");
  u.enrolled = { kida: true }; u.kidStage = { kida: { stage: 4 } };
  const st = w.unitStageStatus(u, "kida");
  ok((st.skipped || []).some(s => s.n === 5) && (!st.next || st.next.n > 5), "so ➡ from stage 4 passes over stage 5", [st.next && st.next.n, st.skipped]);
  mine[2].status = "introduction";
  const w2 = boot(HTML, { mastery: { kida: mine } }), u2 = unitOf(w2, "science_starters");
  ok(w2.sdoneIs(u2, "kida", 5, w2.G.masteryData.kida) === false, "one twin still being learned: the stage is not done"); }

console.log("\n4. A child with no twin: every unit × every stage as before");
{ let n = 0, bad = [];
  const ids = Object.keys(boot(HTML).STARTER_UNITS);
  ids.forEach(id => { let stages; try { const p = boot(HTML); stages = p._ustStagesWithCards(p.STARTER_UNITS[id]({ home: "" })).map(s => s.n); } catch (e) { return; }
    stages.forEach(sn => { const run = src => { const w = boot(src, { mastery: { kida: [it("Other", "zebra crossing", "active", 1)] } }); const u = unitOf(w, id); const wr = w._ustApply(u, "kida", sn, "", "", ""); u.enrolled = { kida: true }; u.kidStage = { kida: { stage: sn } }; const st = w.unitStageStatus(u, "kida"); return J([wr, st && [st.on, st.learn, st.total, st.ready, st.next && st.next.n, st.skipped], w.sdoneIs(u, "kida", sn, w.G.masteryData.kida)]); };
      n++; if (run(HTML) !== run(OLDHTML)) bad.push(id + ":" + sn); }); });
  ok(n > 100 && bad.length === 0, n + " stage starts and counts are the same with and without the block", bad); }

console.log("\n5. Nothing saved changes; the fixture");
{ const mine = [it("Animal Groups", "What is a mammal?", "active", 1), it("Science", "volcano", "introduction", 2)], before = J(mine);
  const w = boot(HTML, { mastery: { kida: mine } }), u = unitOf(w, "science_starters"); u.enrolled = { kida: true }; u.kidStage = { kida: { stage: 5 } };
  w.unitStageStatus(u, "kida"); w.sdoneIs(u, "kida", 5, mine); w.sdoneNext(u, "kida", 4, mine);
  ok(J(mine) === before && w.G.writes.length === 0, "counting and checking “already done” leave the child's cards as they were and write nothing"); }
ok(OLDHTML.indexOf("SAMECARD") < 0 && OLDHTML.indexOf("SAME_CARDS") < 0 && OLDHTML.indexOf("sameTwin") < 0 && OLDHTML.length === HTML.length - blk.length && FX.out(OLDHTML) === OLDHTML, "same_card_out.js takes the whole block out and nothing else; a tree without it is returned as it is");
ok(FX.controlChain === "2026-12-24s", "the fixture is in the control chain");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

/*
 * Node tests — 📚 VOCAB56 + NB_VOCAB56: First Vocabulary and its Word Skills deck grow up to 5th and 6th grade, the lower level
 * the readiness check found in no unit is added, and the Word meanings page opens to the 5th–6th grade library notebook and the
 * built-in 6th grade notebook (Adrienne 2026-12-25: "what we did for each age group to close the gaps please do for 5th 6th and
 * then … if u find holes … lower levels that should have been learned and isnt covered then add those to the units and make sure
 * all is hooked up to the lower subjects"; the 5th–6th build list, piece 7; her rule 2026-12-18: everything a kid learns comes
 * from a unit that is on for them, the notebook never ahead of the drill).
 *   · twelve more stages on the SAME unit (16–20 5th grade words, 21–25 6th grade words, 26–27 upper study words): the Word of
 *     the day ladder's own words and meanings, one card per word, a word the unit already has keeps its place and its back;
 *   · every word of the built-in 6th grade Vocabulary list is a card of the unit with the built-in back;
 *   · Word Skills for 5th–6th grade, and the lower level on the 3rd–4th grade stages (beginnings and endings of words, using a
 *     dictionary and a thesaurus, Greek and Latin word parts);
 *   · REPLAY — a family that already has the unit: ＋ Add the new stages writes inside the unit, plus the lower-level cards at
 *     the END of the list of a kid who was already given that stage's Word Skills cards; every card and place is kept;
 *   · REPLAY — the 4th grader's hook-up and Lucy's still land where they did; a new 5th grader walks 16 → 17;
 *   · the Word Roots unit says it starts after the Greek and Latin word parts stage; nothing else of its record changes;
 *   · the notebook: a weekly Word Meanings page in the 5th–6th library notebook and the built-in 6th grade notebook, only for a
 *     child with Vocabulary cards, only from those cards; no cards → byte for byte the notebook before.
 *   run: node test_vocab56.js
 */
const fs = require("fs"), path = require("path");
const src = require("./test_fixtures/lin_vocab_out.js").out(require("./test_fixtures/vocab78_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));   // the 6th grader's hook-up row (LINVOCAB) is pinned by its own test
const NBSRC = require("./test_fixtures/vocab78_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // VOCAB78 / NB_VOCAB78 (2026-12-28, the 7th–8th grade stages) are pinned by test_vocab78.js: this test reads the tree with them out
const LADDER = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "word_of_day.json"), "utf8"));
const FX = require("./test_fixtures/vocab56_out.js"), FX34 = require("./test_fixtures/vocab34_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify;
const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
const la = src.indexOf("// LOOSEDECKS_START"), va = src.indexOf("// VOCAB34_END") + "// VOCAB34_END\n".length;
const ma = src.indexOf("// VOCAB56_START"), mb = src.indexOf("// VOCAB56_END");
const mine = src.slice(ma, mb), older = src.slice(la, va);
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "ftPlain", "ftIsFactCard", "_mastVisNorm", "haKeyOk", "haKey", "_wrKeys", "_wrMatch"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const DEFS = new Function(VOCAB + "; return MAST_VOCAB_DEFS;")();
const BANKS = new Function(src.slice(src.indexOf("const MAST_LINCOLN_BANK={"), src.indexOf("const MAST_FLASH_KIDS=")) + "; return {n:MAST_LINCOLN_BANK,e:MAST_ELLIS_BANK,l:MAST_LUCY_BANK};")();
const NV = BANKS.n["Vocabulary"], EV = BANKS.e["Vocabulary"], LV = BANKS.l["Vocabulary"], NR = BANKS.n["Greek & Latin Roots"];
const KEYOK = n => !/[.#$\[\]\/]/.test(n);

console.log("1. The block");
ok("one VOCAB56 block, right after VOCAB34_END and dated", ma > 0 && mb > ma && src.indexOf("// VOCAB56_START", ma + 1) < 0 && src.slice(0, ma).endsWith("// VOCAB34_END\n") && /2026-12-25/.test(mine));
ok("the block writes nothing (no db, no set/update/remove, no storage)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/.test(mine));
ok("no \u{1F500} in the block", mine.indexOf("\u{1F500}") < 0);
{ const cutOut = src.slice(0, ma) + src.slice(mb + "// VOCAB56_END\n".length), a = cutOut.split("\n"), b = FX.out(src).split("\n"), diff = a.filter((l, i) => l !== b[i]);
  ok("one other index.html line changed (v34Other: each new grade keeps to its own wrong choices); the fixture puts it back and takes the block out", a.length === b.length && diff.length === 1 && /g3=n=>/.test(diff[0]) && FX.out(src).indexOf("VOCAB56") < 0, diff.length); }
ok("a tree without it is returned as it is; it is in the control chain; the older fixture takes it out first", FX.out(FX.out(src)) === FX.out(src) && FX.nb(FX.nb(NBSRC)) === FX.nb(NBSRC) && typeof FX.controlChain === "string" && FX34.out(src).indexOf("VOCAB34") < 0 && FX34.out(src) === FX34.out(FX.out(src)) && FX34.nb(NBSRC) === FX34.nb(FX.nb(NBSRC)));
ok("no grade start is written in the block (the 5th–6th rows are added in one place)", !/gradeStart/.test(mine.replace(/\/\/[^\n]*/g, "")));

// the world: the unit code with LOOSEDECKS + PKVOCAB + VOCAB34, with or without VOCAB56 after them
function world(o) {
  o = o || {};
  const mk = (pre, names, nOn, nLearn) => names.slice(0, nOn + nLearn).map((n, i) => i < nOn
    ? { id: pre + i, subject: "Vocabulary", type: "vocabulary", prompt: n, status: "active", tier: ["weekly", "bi_weekly", "monthly"][i % 3], next_due: 200 + i, review_mode: "flip", consecutive_correct: 3 }
    : { id: pre + i, subject: "Vocabulary", type: "vocabulary", prompt: n, status: "introduction", tier: "daily", tally_dots: 2, review_mode: "flip" });
  const G = { writes: [], rendered: 0, content: { innerHTML: "" }, mom: true, dry: false, howe: o.howe !== false,
    masteryData: { lucy: mk("luc_V", LV, 14, 3), lucy_custom_items: [], lucy_settings: { cat_modes: { Vocabulary: "flip" }, cat_intro_max: {}, definitions: {} }, lucy_bank_order: {},
      ellis: [{ id: "ell_m1", subject: "Math Facts", prompt: "6×7", status: "active", tier: "monthly" }].concat(mk("ell_V", EV, 40, 3)),
      ellis_custom_items: [], ellis_settings: { cat_modes: { Vocabulary: "flip" }, cat_intro_max: { Vocabulary: 3 }, definitions: {} }, ellis_bank_order: {},
      milo: [], milo_custom_items: [], milo_settings: {}, milo_bank_order: {} },
    currData: { subjects: { lucy: {}, ellis: {}, milo: {} }, done: {} }, unitStudies: {} };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "BANKS", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies; const window={}; const HA_IS_HOWE=G.howe;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){ G.rendered++; } const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } let masteryKid="lucy"; function subjName(k,s){ return s; }
    const MAST_BANK_MAP={lucy:BANKS.l,ellis:BANKS.e,milo:{}}; ${VOCAB}
    const FT_MIN_BACK=24;
    ${GATE}
    ${block}
    ${older}
    ${o.before ? "" : mine}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaSpec, uaPlanAttach, looseFrontier, _ustApply, _ustCards, _ustStagesWithCards, _ustFamilies, unitStageStatus, suPlan, suPending, window, _wrMatch,
      SETS:V34_SETS, SKILLS:V34_SKILLS, ask34:v34Ask, V56:(typeof V56_SETS!=="undefined"?{SETS:V56_SETS,SKILLS:V56_SKILLS}:null) };`)(G, db, BANKS);
  w.G = G; return w;
}
const W = world(), W0 = world({ before: true });
const U = W.STARTER_UNITS.first_vocabulary(), U0 = W0.STARTER_UNITS.first_vocabulary();
const SETS = W.V56.SETS, SKILLS = W.V56.SKILLS, API = W.window.haVocab34;
const voc = U.decks[0], skd = U.decks[2], voc0 = U0.decks[0], skd0 = U0.decks[2];
const flat = sets => sets.reduce((o, st) => o.concat(st.groups.reduce((p, g) => p.concat(g[1].map(x => ({ st: st.n, g: g[0], w: x[0], def: x[1], syn: x[2], ex: x[3] }))), [])), []);
const rows = flat(SETS), rowsOld = flat(W0.SETS), had = new Set(voc0.cards.map(c => c.name));

console.log("\n2. The word table is the Word of the day ladder's");
ok("the shared tables hold the older rows first, untouched, then these", J(W.SETS.slice(0, W0.SETS.length)) === J(W0.SETS) && J(W.SETS.slice(W0.SETS.length)) === J(SETS) && J(W.SKILLS.slice(0, W0.SKILLS.length)) === J(W0.SKILLS) && J(W.SKILLS.slice(W0.SKILLS.length)) === J(SKILLS));
[["g5", [16, 17, 18, 19, 20], "5th grade"], ["g6", [21, 22, 23, 24, 25], "6th grade"]].forEach(([lv, sts, name]) => {
  const items = Object.values(LADDER.levels[lv].items).sort((a, b) => a.o - b.o), plain = items.filter(x => x.group !== "Two-meaning words");
  const tab = rows.filter(r => sts.indexOf(r.st) >= 0);
  ok(name + ": 120 words, the ladder's own, in the ladder's order", plain.length === 120 && J(tab.map(r => r.w)) === J(plain.map(x => x.text)));
  ok(name + ": every meaning, synonym line and example is the ladder's, word for word", tab.every((r, i) => r.def === plain[i].def && r.syn === plain[i].syn && r.ex === plain[i].ex && r.g === plain[i].group), tab.filter((r, i) => r.def !== plain[i].def).map(r => r.w));
  ok(name + ": five stages, five groups to a stage (the last has four), a group never split, the stage named for the grade", J(sts.map(n => SETS.find(s => s.n === n).groups.length)) === "[5,5,5,5,4]" && SETS.filter(s => sts.indexOf(s.n) >= 0).every(s => s.groups.every(g => g[1].length === 5) && s.label.indexOf(name + " words, set ") === 0));
  const two = items.filter(x => x.group === "Two-meaning words").map(x => x.text);
  if (lv === "g5") ok(name + ": the ladder's five two-meaning words are Word Skills cards, both meanings on the back, and not Vocabulary cards", two.length === 5 && two.every(w => skd.cards.some(c => c.name === "two meanings: " + w && c.def.split(" \u00b7 ").length === 2 && c.stage === 19) && !voc.cards.some(c => c.name === w)), two);
  else ok(name + ": its five two-meaning words are not Vocabulary cards (one word, one back)", two.length === 5 && two.every(w => !voc.cards.some(c => c.name === w)), two);
});
{ const study = rows.filter(r => r.st >= 26), earlier = new Set(rowsOld.map(r => r.w).concat(LV, rows.filter(r => r.st < 26).map(r => r.w)));
  ok("upper study words: the built-in 6th grade Vocabulary list, less the twelve words an earlier stage holds (28)", study.length === 28 && J(study.map(r => r.w).sort()) === J(NV.filter(w => !earlier.has(w)).sort()) && NV.filter(w => earlier.has(w)).length === 12, NV.filter(w => earlier.has(w)));
  ok("they carry no meaning of their own (the card's back is the app's), and each example uses the word", study.every(r => r.def === null && DEFS[r.w] && new RegExp("\\b" + r.w + "\\b", "i").test(r.ex) && r.syn));
  ok("no word twice in these rows; every word a plain lower-case word", new Set(rows.map(r => r.w)).size === rows.length && rows.every(r => /^[a-z]+$/.test(r.w)));
}

console.log("\n3. The unit");
ok("the app before: nineteen stages, three decks, version 3 (the control)", U0.stages.length === 19 && U0.decks.length === 3 && U0.starterVer === 3);
ok("now: thirty-one stages in order, −4 … −1, 1 … 27, never 0", J(U.stages.map(s => s.n)) === J([-4, -3, -2, -1].concat(Array.from({ length: 27 }, (x, i) => i + 1))) && J(W._ustStagesWithCards(U).map(s => s.n)) === J(U.stages.map(s => s.n)));
ok("the nineteen older stages are the same records", J(U.stages.slice(0, 19)) === J(U0.stages));
ok("the 297 older Vocabulary cards are byte for byte the ones before, at the front of the deck", J(voc.cards.slice(0, 297)) === J(voc0.cards) && voc.key === "Vocabulary" && voc.mode === voc0.mode && voc.introCap === voc0.introCap);
ok("the Picture Vocabulary deck and every picture are the ones before", J(U.decks[1]) === J(U0.decks[1]) && J(U.visuals) === J(U0.visuals) && U.decks.length === 3);
ok("ONE card per word: no deck holds a name twice", U.decks.every(d => new Set(d.cards.map(c => c.name)).size === d.cards.length));
{ const shared = rows.filter(r => had.has(r.w)).map(r => r.w), fresh = rows.filter(r => !had.has(r.w));
  ok("a ladder word the unit already had (abundant, peril, scrutinize …) stays on its older stage and is not written again", shared.length > 20 && shared.every(w => voc.cards.filter(c => c.name === w).length === 1 && voc.cards.find(c => c.name === w).stage <= 15) && ["abundant", "peril", "scrutinize", "ancient", "barren"].every(w => shared.indexOf(w) >= 0), shared.length);
  ok("the new Vocabulary cards are the rest, in the table's order, order numbers counting on", voc.cards.length === 297 + fresh.length && J(voc.cards.slice(297).map(c => c.name)) === J(fresh.map(r => r.w)) && voc.cards.slice(297).every((c, i, a) => c.stage >= 16 && c.stage === fresh[i].st && (!i || c.order === a[i - 1].order + 1)));
  ok("a word the app already has a back for keeps that back; every other back is the ladder's meaning", voc.cards.slice(297).every(c => { const r = rows.find(x => x.w === c.name); return typeof c.def === "string" && c.def && c.def === (DEFS[c.name] != null ? DEFS[c.name] : r.def); }), voc.cards.slice(297).filter(c => !c.def).map(c => c.name));
  ok("EVERY word of the built-in 6th grade list is a card of the unit with the built-in back (same deck + same word = the same card)", NV.length === 40 && NV.every(w => voc.cards.some(c => c.name === w && c.def === DEFS[w])), NV.filter(w => !voc.cards.some(c => c.name === w && c.def === DEFS[w])));
  ok("every word of the built-in 4th grade and 1st–2nd lists still is, where it was", EV.every(w => voc.cards.some(c => c.name === w && c.def === DEFS[w] && c.stage >= 9 && c.stage <= 15)) && LV.every(w => voc.cards.some(c => c.name === w && c.stage >= 1 && c.stage <= 3)));
  const per = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27].map(n => W._ustCards(U, n).filter(c => c._dk === "Vocabulary").length);
  ok("13 to 25 words to a new stage", per.every(n => n >= 13 && n <= 25) && per.reduce((a, b) => a + b, 0) === fresh.length, per);
  ok("families are a group and its words", W._ustCards(U, 16).filter(c => c._dk === "Vocabulary")[0].family.indexOf("How much \u00b7 ") === 0 && W._ustCards(U, 26)[0].family === "Saying and showing \u00b7 advocate convey denounce depict interpret justify");
}
{ const strip = c => ({ name: c.name, def: c.def, family: c.family, stage: c.stage }), mineCards = skd.cards.slice(71);
  ok("Word Skills: still a side deck of flip cards, two new at a time; its 71 older cards come first and are the same cards", skd.key === "Word Skills" && skd.side === true && skd.mode === "flip" && skd.introCap === 2 && J(skd.cards.slice(0, 71).map(strip)) === J(skd0.cards.map(strip)) && skd.cards.every((c, i, a) => !i || c.order === a[i - 1].order + 1));
  ok("127 new Word Skills cards, each with a back", mineCards.length === 127 && mineCards.every(c => typeof c.def === "string" && c.def && c.family));
  ok("every front can be a database key (no . # $ [ ] /) and no front is a Vocabulary word", U.decks.every(d => d.cards.every(c => KEYOK(c.name))) && skd.cards.every(c => !voc.cards.some(v => v.name === c.name)), skd.cards.filter(c => !KEYOK(c.name) || voc.cards.some(v => v.name === c.name)).map(c => c.name));
  ok("the lower level sits on the 3rd and 4th grade stages: beginnings, endings, using a dictionary, dictionary and thesaurus, Greek and Latin word parts", J(SKILLS.filter(s => s.n < 16).map(s => [s.n, s.fam])) === J([[4, "Beginnings of words"], [5, "Endings of words"], [6, "Using a dictionary"], [9, "Dictionary and thesaurus"], [10, "Greek and Latin word parts"]]));
  ok("5th and 6th grade: one family a stage, 16 … 27", J(SKILLS.filter(s => s.n >= 16).map(s => [s.n, s.fam])) === J([[16, "Kinds of context clues"], [17, "Shades of meaning"], [18, "Adages and sayings"], [19, "Homographs"], [20, "5th grade synonyms and antonyms"], [21, "Personification"], [22, "Hyperbole"], [23, "Analogies"], [24, "Connotation"], [25, "6th grade synonyms and antonyms"], [26, "Greek and Latin parts in big words"], [27, "Looking words up"]]));
  ok("no family name is used on two stages (a family is one stage's set)", new Set(W.SKILLS.map(s => s.fam)).size === W.SKILLS.length);
  const syn = mineCards.filter(c => /^a synonym for /.test(c.name)), ant = mineCards.filter(c => /^the opposite of /.test(c.name));
  ok("a synonym card asks about a new word of its own stage and its back is that word's synonym line", syn.length === 8 && syn.every(c => { const r = rows.find(x => x.w === c.name.slice(14)); return r && r.st === c.stage && r.syn === c.def && !had.has(r.w); }), syn.filter(c => !rows.find(x => x.w === c.name.slice(14) && x.syn === c.def && x.st === c.stage)).map(c => c.name));
  ok("an antonym card asks about a new word of its own stage and its back is not one of that word's synonyms", ant.length === 8 && ant.every(c => { const r = rows.find(x => x.w === c.name.slice(16)); return r && r.st === c.stage && !had.has(r.w) && r.syn.split(", ").indexOf(c.def) < 0; }), ant.map(c => c.name));
  const parts = mineCards.filter(c => / \+ /.test(c.name));
  ok("a word-part card: the two parts put together spell the word its back starts with", parts.length === 32 && parts.every(c => c.name.replace(" + ", "") === c.def.split(": ")[0] && c.def.split(": ").length === 2), parts.filter(c => c.name.replace(" + ", "") !== c.def.split(": ")[0]).map(c => c.name));
  const wr = W.STARTER_UNITS.word_roots().decks[0].cards, greek = parts.filter(c => c.stage === 10 || c.stage === 26);
  ok("every Greek and Latin part card starts with a part the Word Roots unit teaches (the two units are linked)", greek.length === 18 && greek.every(c => W._wrMatch(c.name.split(" + ")[0], wr)), greek.filter(c => !W._wrMatch(c.name.split(" + ")[0], wr)).map(c => c.name));
  ok("no part card is a Word Roots card: nothing is in two decks", !skd.cards.some(c => wr.some(r => r.name === c.name)));
}
ok("version 4, the words family; the description still starts with the older one and names 5th and 6th grade; same id and title", U.starterVer === 4 && U.family === "words" && U.desc.indexOf(U0.desc) === 0 && /5th and 6th grade/.test(U.desc) && U.title === U0.title && U.id === "first_vocabulary" && U.nbInsert === false);
ok("the grade starts are the ones before (3rd and 4th); none is added here", J(U.gradeStart) === J(U0.gradeStart));
ok("a fresh record on every call; the how-tos and First 100 Words are untouched", W.STARTER_UNITS.first_vocabulary() !== U && J(W.STARTER_HOWTO) === J(W0.STARTER_HOWTO) && J(W.STARTER_UNITS.first_words()) === J(W0.STARTER_UNITS.first_words()));

console.log("\n4. Word Roots is linked");
{ const R = W.STARTER_UNITS.word_roots(), R0 = W0.STARTER_UNITS.word_roots(), bare = JSON.parse(J(R)); delete bare.flowAfter; delete bare.family;
  ok("its record says it starts after Stage 10 here is mostly passed, in the words family", J(R.flowAfter) === J({ unit: "first_vocabulary", stage: 10, level: "most" }) && R.family === "words" && R0.flowAfter === undefined);
  ok("nothing else of its record changes: same version, stages and cards", J(bare) === J(R0) && R.starterVer === R0.starterVer);
  ok("Stage 10 here is the Greek and Latin word parts stage", W._ustCards(U, 10).some(c => c._dk === "Word Skills" && c.name === "tele + scope"));
  const miss = NR.filter(n => !W._wrMatch(n, R.decks[0].cards));
  ok("the built-in 6th grade roots: all 30 are Word Roots cards (some with a dash); omni joined on 2026-12-25 (WROMNI)", NR.length === 30 && J(miss) === '[]', miss);
}

console.log("\n5. REPLAY — a family that already has the unit");
{ const w = world();
  const copy = JSON.parse(J(U0)); copy.enrolled = { lucy: true, milo: true }; copy.kidStage = { lucy: { stage: 2, subject: "", knows: "", map: "", ts: 1, via: "attach" }, milo: { stage: 5, subject: "", knows: "", map: "", ts: 2 } };
  w.G.unitStudies.first_vocabulary = copy;
  // milo was given Stages 4 and 5 (words and Word Skills cards on his list, two being learned)
  [4, 5].forEach(n => W0._ustCards(U0, n).forEach(c => w.G.masteryData.milo_custom_items.push({ cat: c._dk, name: c.name })));
  w.G.masteryData.milo.push({ id: "m1", subject: "Word Skills", prompt: "synonym", status: "active", tier: "weekly" }, { id: "m2", subject: "Vocabulary", prompt: "plenty", status: "introduction", tier: "daily" });
  const before = J(w.G.masteryData), ks0 = J(copy.kidStage), stL = J(w.unitStageStatus(copy, "lucy")), stM = J(w.unitStageStatus(copy, "milo")), n0 = w.G.masteryData.milo_custom_items.length;
  ok("the unit's row offers ＋ Add the new stages: 12 stages", (p => p && p.stages === 12 && p.cards === voc.cards.length - 297 + 127)(w.suPending(copy)), w.suPending(copy));
  const P = w.suPlan("first_vocabulary", 5);
  ok("the plan is OK: version 3 → 4", P.ok !== false && P.sum && P.sum.from === 3 && P.sum.to === 4 && P.writes.length > 0, P.why);
  const paths = P.writes.map(x => x.path), unitPath = /^unitStudies\/first_vocabulary\/(decks\/0\/cards\/\d+|decks\/2\/cards\/\d+|stages\/\d+|starterVer)$/, kidPath = /^mastery\/milo_(custom_items\/\d+|settings\/definitions\/[^/]+)$/;
  ok("in the unit it writes only new cards after the ones there (297 words, 71 skills), 12 stages and the version", paths.filter(p => /^unitStudies/.test(p)).every(p => unitPath.test(p)) && paths.filter(p => /decks\/0\/cards\//.test(p)).every(p => +p.split("/").pop() >= 297) && paths.filter(p => /decks\/2\/cards\//.test(p)).length === 127 && paths.filter(p => /decks\/2\/cards\//.test(p)).every(p => +p.split("/").pop() >= 71) && paths.filter(p => /\/stages\//.test(p)).length === 12 && paths.filter(p => /\/stages\//.test(p)).every(p => +p.split("/").pop() >= 19), paths.filter(p => /^unitStudies/.test(p) && !unitPath.test(p)));
  ok("no write touches a kid's place, an older card, an older stage, a picture or Lucy", !paths.some(p => /kidStage|enrolled|visuals|decks\/1|stages\/(\d|1[0-8])$|lucy|^mastery\/milo\/|^mastery\/milo$/.test(p)) && paths.filter(p => !/^unitStudies/.test(p)).every(p => kidPath.test(p)), paths.filter(p => !/^unitStudies/.test(p) && !kidPath.test(p)));
  const adds = P.writes.filter(x => /^mastery\/milo_custom_items\/\d+$/.test(x.path));
  const low = SKILLS.filter(s => s.n === 4 || s.n === 5).reduce((o, s) => o.concat(s.cards.map(c => c[0])), []);
  ok("the kid on Stage 5 gets the lower-level cards of the stages he was given (beginnings and endings, 17) at the END of his list, in order, nothing else", low.length === 17 && J(adds.map(x => x.value.name)) === J(low) && adds.every((x, i) => +x.path.split("/").pop() === n0 + i && J(x.value) === J({ cat: "Word Skills", name: low[i] })), adds.map(x => x.value.name));
  ok("each of those cards gets its back saved for him", P.writes.filter(x => /^mastery\/milo_settings\/definitions\//.test(x.path)).length === 17 && P.writes.some(x => /definitions\/un \+ lock$/.test(x.path) && x.value === "unlock: to open what was locked"));
  ok("the plan says so in words: Lucy gets nothing, the later cards wait for their stage", (k => k.find(x => x.kid === "lucy") && J(k.find(x => x.kid === "lucy").added) === "{}" && k.find(x => x.kid === "milo").added["Word Skills"] === 17 && k.find(x => x.kid === "milo").later["Word Skills"] === 110)(P.sum.kids), P.sum.kids);
  P.writes.filter(x => /^unitStudies/.test(x.path)).forEach(x => { const k = x.path.replace("unitStudies/first_vocabulary/", "").split("/"); let o = copy; k.slice(0, -1).forEach(s => { o = o[s] = o[s] || {}; }); o[k[k.length - 1]] = JSON.parse(J(x.value)); });
  ok("after: the copy holds thirty-one stages and three decks, nothing more to add", W._ustStagesWithCards(copy).length === 31 && copy.decks.length === 3 && w.suPending(copy) === null);
  ok("after: both stage records are the same records; planning changed no card, list or setting", J(copy.kidStage) === ks0 && J(w.G.masteryData) === before && !w.G.writes.length);
  ok("after: both rows read the same — same stage, same counts, same ➡", J(w.unitStageStatus(copy, "lucy")) === stL && J(w.unitStageStatus(copy, "milo")) === stM);
  ok("Lucy's hook-up is still where her cards are (Stage 2)", w.UA_ATTACH.first_vocabulary.lucy.stage === 2 && w.looseFrontier(copy, "lucy") === 2);
  const top = JSON.parse(J(copy)); top.kidStage.milo.stage = 15; W._ustCards(top, 15).filter(c => c._dk === "Vocabulary").forEach((c, i) => w.G.masteryData.milo.push({ id: "t" + i, subject: "Vocabulary", prompt: c.name, status: "active", tier: "weekly" }));
  ok("after: with Stage 15 learned, ➡ now leads on to Stage 16 (5th grade words) instead of ending", (s => s.stage === 15 && s.next && s.next.n === 16)(w.unitStageStatus(top, "milo")), w.unitStageStatus(top, "milo"));
}

console.log("\n6. REPLAY — the hook-ups, and a new 5th grader");
{ const w = world(), w0 = world({ before: true }); const u = w.G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary(), u0 = w0.G.unitStudies.first_vocabulary = w0.STARTER_UNITS.first_vocabulary();
  const P = w.uaPlanAttach("first_vocabulary", "ellis", 333), P0 = w0.uaPlanAttach("first_vocabulary", "ellis", 333);
  const extra = SKILLS.find(s => s.n === 9).cards.map(c => c[0]), key = x => x.path.replace(/\/\d+$/, "/#") + J(x.value);
  ok("the 4th grader's hook-up still lands on Stage 9 and writes no card of his (only the first cards of Word Skills, new to him)", w.uaSpec(u, "ellis").stage === 9 && P.ok !== false && P.writes.filter(x => /^mastery\/ellis(\/|$)/.test(x.path)).every(x => Number(x.path.split("/")[2]) >= (w.G.masteryData.ellis || []).length && x.value.subject === "Word Skills"));
  ok("his plan is the plan from before plus Stage 9's six dictionary and thesaurus cards (list entry + back each)", P.writes.length === P0.writes.length + 12 && P0.writes.every(x => P.writes.some(y => key(y) === key(x))) && extra.every(n => P.writes.some(x => /custom_items/.test(x.path) && x.value.name === n && x.value.cat === "Word Skills")), [P.writes.length, P0.writes.length]);
  ok("Lucy's hook-up plan is the plan from before, write for write", (p => p.ok !== false && J(p.writes) === J(w0.uaPlanAttach("first_vocabulary", "lucy", 222).writes))(w.uaPlanAttach("first_vocabulary", "lucy", 222)));
  const start = (n) => { const r = w._ustApply(u, "milo", n); u.enrolled = u.enrolled || {}; u.enrolled.milo = true; u.kidStage = u.kidStage || {}; u.kidStage.milo = { stage: n, subject: "", knows: "", map: "" }; return r; };
  const r = start(16), got = w.G.masteryData.milo, S = w.G.masteryData.milo_settings, first = W._ustCards(U, 16).filter(c => c._dk === "Vocabulary").map(c => c.name);
  ok("a new 5th grader started on Stage 16: the first three words and the first two context clue cards, being learned", r && J(got.filter(i => i.subject === "Vocabulary").map(i => i.prompt)) === J(first.slice(0, 3)) && J(got.filter(i => i.subject === "Word Skills").map(i => i.prompt)) === '["definition clue","synonym clue"]' && got.every(i => i.status === "introduction"), got.map(i => i.prompt));
  ok("the backs are saved; no word of an earlier stage or a lower-level card is handed over", S.definitions[first[0]] === voc.cards.find(c => c.name === first[0]).def && !w.G.masteryData.milo_custom_items.some(x => x.name === "abundant" || x.name === "un + lock" || x.name === "plenty"));
  got.forEach(i => { if (i.subject === "Vocabulary") i.status = "active"; });
  first.forEach((n, i) => { if (!got.some(x => x.subject === "Vocabulary" && x.prompt === n)) got.push({ id: "m" + i, subject: "Vocabulary", prompt: n, status: "active", tier: "weekly" }); });
  const s2 = w.unitStageStatus(u, "milo");
  ok("the side deck does not hold the stage back, and Stage 17 is next", s2.total === first.length && s2.on === first.length && s2.next && s2.next.n === 17, [s2.total, s2.on]);
  start(27);
  ok("the last stage is Stage 27 and nothing follows it", (s => s.stage === 27 && !s.next)(w.unitStageStatus(u, "milo")));
}

console.log("\n7. What the notebook is handed (window.haVocab34)");
ok("word(): the meaning, synonyms and example for every new word; an older word answers as before", rows.filter(r => !had.has(r.w)).every(r => { const x = API.word(r.w.toUpperCase()); return x && x.syn === r.syn && x.ex === r.ex && x.stage === r.st && x.def === (DEFS[r.w] != null ? DEFS[r.w] : r.def); }) && rowsOld.every(r => J(API.word(r.w)) === J(W0.window.haVocab34.word(r.w))) && API.word("zebra") === null);
ok("other(): a word from a far-off group, never the word itself", rows.every((r, i) => { const o = API.other(r.w, i * 7 + 3), me = API.word(r.w); const gr = n => n < 16 ? 0 : n < 21 ? 5 : n < 26 ? 6 : 7; return o && o.w !== r.w && o.group !== me.group && gr(o.stage) === gr(me.stage); }), rows.filter((r, i) => { const o = API.other(r.w, i * 7 + 3), me = API.word(r.w); return !o || o.group === me.group; }).map(r => r.w));
{ const all = skd.cards.map((c, i) => [c, API.ask(c.name, i * 13 + 5), i * 13 + 5]), terms = SKILLS.reduce((o, s) => o.concat(s.cards.filter(x => x[2]).map(x => x[0])), []);
  ok("ask(): an older card is asked exactly as before", all.slice(0, 71).every(a => J(a[1]) === J(W0.window.haVocab34.ask(a[0].name, a[2]))) && API.ask === W.window.haVocab34.ask);
  ok("ask(): a card that names an idea is never asked on paper", J(terms) === J(["prefix", "base word", "suffix", "dictionary", "root", "shades of meaning", "adage", "homograph", "personification", "hyperbole", "analogy", "connotation"]) && all.filter(a => terms.indexOf(a[0].name) >= 0).every(a => a[1] === null));
  const real = all.slice(71).filter(a => terms.indexOf(a[0].name) < 0);
  ok("ask(): every other new card makes a question with one right choice from its own back and a different wrong one", real.length === 115 && real.every(a => a[1] && a[1].q && a[1].right && a[1].wrong && a[1].right !== a[1].wrong && a[0].def.indexOf(a[1].right) >= 0 && a[0].def.indexOf(a[1].wrong) < 0), real.filter(a => !a[1] || a[1].right === a[1].wrong || a[0].def.indexOf(a[1].right) < 0 || a[0].def.indexOf(a[1].wrong) >= 0).map(a => a[0].name));
  const q = n => API.ask(n, 4);
  ok("ask(): word parts — the parts, the word they make, and what it means", (a => a.q === "Put the parts together: un + lock. What does unlock mean?" && a.right === "to open what was locked" && a.w === "unlock" && /^(not fair|to read again|to build again|to heat before you cook|to not agree|to spell the wrong way)$/.test(a.wrong))(q("un + lock")));
  ok("ask(): ABC order, stronger and kinder words give the two words of the card", (a => a.q === "Which word comes first in ABC order?" && a.right === "camp" && a.wrong === "cart")(q("ABC order: camp or cart")) && (a => a.q === "Which word is stronger?" && a.right === "furious" && a.wrong === "annoyed")(q("which is stronger: furious or annoyed")) && (a => a.q === "Which word sounds kinder?" && a.right === "thrifty" && a.wrong === "stingy")(q("kinder word: thrifty or stingy")));
  ok("ask(): an analogy is finished with one word; a saying asks what it means", (a => a.q === "Finish it: finger is to hand as toe is to _____" && a.right === "foot" && !/\(/.test(a.wrong))(q("finger is to hand as toe is to")) && (a => a.q === "What does \u201CThis backpack weighs a ton\u201D mean?" && a.right === "the backpack is very heavy")(q("This backpack weighs a ton")));
  ok("ask(): the question never holds the right choice; not a card of the deck → null", real.every(a => a[1].q.toLowerCase().indexOf(a[1].right.toLowerCase()) < 0) && API.ask("plenty", 1) === null && API.ask("", 1) === null, real.filter(a => a[1].q.toLowerCase().indexOf(a[1].right.toLowerCase()) >= 0).map(a => a[0].name));
}

console.log("\n8. The notebook: Word Meanings in the 5th–6th grade library notebook and the built-in 6th grade notebook");
const A = "  // NB_VOCAB56_START", B = "  // NB_VOCAB56_END\n\n", na = NBSRC.indexOf(A), nb = NBSRC.indexOf(B), nbMine = NBSRC.slice(na, nb);
ok("notebooks.js: one NB_VOCAB56 block right after NB_VOCAB34_END, dated, writes nothing, no \u{1F500}", na > 0 && nb > na && NBSRC.indexOf(A, na + 1) < 0 && NBSRC.slice(0, na).endsWith("  // NB_VOCAB34_END\n\n") && /2026-12-25/.test(nbMine) && !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/i.test(nbMine) && nbMine.indexOf("\u{1F500}") < 0);
const load = (s, api) => { const win = api ? { haVocab34: api } : {}; new Function("window", s)(win); return win.HoweNotebooks; };
const NB = load(NBSRC, API), OLD = load(FX.nb(NBSRC), API);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (w, s, d) => ({ subject: d || "Vocabulary", prompt: w, status: s || "active" });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKid: kid, nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").replace(/ ([.?”])/g, "$1").replace(/“ /g, "“").trim();
const cut = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
const page = (g) => cut(g.student, "Word Meanings — Week");
const chips = (pg) => (pg.match(/<span class="vc-chip"[^>]*>([^<]*)<\/span>/g) || []).map(txt);
const part = (pg, cls) => { const i = pg.indexOf('<div class="' + cls + '"'); if (i < 0) return ""; const m = /\n  <div class="vc-(?:match|which|stems|draw|act)"/.exec(pg.slice(i + 10)); return m ? pg.slice(i, i + 10 + m.index) : pg.slice(i); };
const matchOf = (pg) => { const h = part(pg, "vc-match"); return { words: (h.match(/<span class="vc-mw"[^>]*>([^<]*)<\/span>/g) || []).map(txt), defs: (h.match(/<span class="vc-def"[^>]*>([^<]*)<\/span>/g) || []).map(txt) }; };
const qs = (pg) => part(pg, "vc-which").split('<div class="vc-q"').slice(1).map(h => ({ q: txt(h.slice(h.indexOf(">") + 1, h.indexOf('<span class="vc-picks"'))).replace(/^\d+\. /, ""), picks: (h.match(/<span class="vc-pick"[^>]*>([^<]*)<\/span>/g) || []).map(txt) }));
const L5 = { kidName: "Taylor", grade: "5th grade", notebookType: "lib56" }, L6 = { kidName: "Taylor", grade: "6th grade", notebookType: "lib56" }, L3 = { kidName: "Taylor", grade: "3rd grade", notebookType: "lib34" };
const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Sight Words", prompt: "the", status: "introduction" }];
const cardsOf = n => W._ustCards(U, n).filter(c => c._dk === "Vocabulary").map(c => c.name);
const g5w = cardsOf(16), g6w = cardsOf(21).concat(cardsOf(26));
const fifth = other.concat(g5w.slice(0, 9).map(w => C(w)), g5w.slice(9, 12).map(w => C(w, "introduction")), [C(g5w[15], "parked"), C("shades of meaning", "active", "Word Skills"), C("which is stronger: big or gigantic", "introduction", "Word Skills"), C("definition clue", "active", "Word Skills"), C("a synonym for urgent", "parked", "Word Skills")]);
const sixth = other.concat(g6w.slice(0, 12).map(w => C(w)), g6w.slice(12, 15).map(w => C(w, "introduction")), [C("finger is to hand as toe is to", "introduction", "Word Skills"), C("bene + fit", "active", "Word Skills")]);
const NEWQ = /^Which word is stronger\?|^Which word sounds kinder\?|^Finish it: |^Put the parts together: |^Which word comes first in ABC order\?|^What does “|^Which word means almost the same as |^Which word is the opposite of |^One meaning of /;
[["5th grade", L5, fifth, g5w.slice(9, 12), g5w.slice(0, 9)], ["6th grade", L6, sixth, g6w.slice(12, 15), g6w.slice(0, 12)]].forEach(([label, ex, items, learn, known]) => {
  const g = NB.generate("zed", ctx("zed", items, ex)), pg = page(g), t = txt(pg), ch = chips(pg), m = matchOf(pg), q = qs(pg);
  ok(label + ": the notebook prints one Word Meanings page, tagged for its week", pg && g.student.split('<div class="page-label">Word Meanings — Week').length === 2);
  ok(label + ": five words, the three being learned first, then learned ones; a parked card is not used", ch.length === 5 && J(ch.slice(0, 3)) === J(learn) && ch.slice(3).every(w => known.indexOf(w) >= 0), ch);
  ok(label + ": match has four words and four meanings, mixed up, and no meaning names a word of the week", m.words.length === 4 && J(m.words) === J(ch.slice(0, 4)) && m.defs.length === 4 && m.words.every(w => m.defs.every(d => !new RegExp("\\b" + w + "\\b", "i").test(d))), m);
  ok(label + ": Which one? asks, two for the week's words and two from the Word Skills cards, two choices each", q.length === 4 && q.every(x => x.picks.length === 2 && x.picks[0] !== x.picks[1]) && q.slice(0, 2).every(x => /^Which word fits\? .*_______|^Which word means almost the same as /.test(x.q)) && q.slice(2).every(x => NEWQ.test(x.q)), q);
  const stemH = part(pg, "vc-stems"), drawH = part(pg, "vc-draw");
  ok(label + ": the two newest words get a sentence to write; a box to draw one of the week's words", learn.slice(0, 2).every(w => new RegExp("\\b" + w + "\\b").test(txt(stemH))) && /Write a sentence with the word/.test(stemH) && ch.some(w => txt(drawH).indexOf("Draw a picture that shows " + w + ".") >= 0));
  ok(label + ": the child's page marks no answer", !/answer|correct|✓|✔/i.test(t) && !/data-|title=/.test(pg.slice(pg.indexOf('class="vc-b"'))), t.match(/.{30}(answer|correct).{20}/i));
  const key = txt(cut(g.parent, "Parent guide — Word Meanings"));
  ok(label + ": the grown-up's page has the matches and one of the two choices for each ask", key && m.words.every(w => key.indexOf(w + " → ") >= 0) && q.every(x => x.picks.some(p => key.indexOf(x.q + " " + p + ".") >= 0)), key.slice(0, 400));
  ok(label + ": the guide's first page lists the page and its words", /Word meanings — this week’s Vocabulary drill words used a new way \(match, choose, write, draw\)/.test(txt(g.parent)));
  const wk = (n) => page(NB.generate("zed", ctx("zed", items, ex, "week" + n)));
  const seen = {}; let bad = 0;
  for (let n = 1; n <= 40; n++) { const p = wk(n), c = chips(p); c.forEach(w => seen[w] = 1); if (c.length !== 5 || matchOf(p).words.length !== 4 || qs(p).length < 3) bad++; }
  ok(label + ": over a school year every learned word comes around; the same week prints the same page", !bad && known.every(w => seen[w]) && wk(7) === wk(7) && wk(7) !== wk(8), [bad, Object.keys(seen).length]);
});
{ const g = NB.generate("zed", ctx("zed", sixth, L6)), q = qs(page(g));
  ok("6th grade: the Word Skills asks are an analogy to finish and word parts to put together", q.some(x => x.q === "Finish it: finger is to hand as toe is to _____" && x.picks.indexOf("foot") >= 0) && q.some(x => x.q === "Put the parts together: bene + fit. What does benefit mean?" && x.picks.indexOf("something that does you good") >= 0), q);
  const low = other.concat(cardsOf(4).slice(0, 5).map(w => C(w)), [C("un + lock", "introduction", "Word Skills"), C("ABC order: camp or cart", "introduction", "Word Skills")]);
  const q3 = qs(page(NB.generate("zed", ctx("zed", low, L3))));
  ok("3rd grade notebook: the lower-level cards are asked on the Word Meanings page too", q3.some(x => /^Put the parts together: un \+ lock/.test(x.q)) && q3.some(x => x.q === "Which word comes first in ABC order?" && J(x.picks.slice().sort()) === '["camp","cart"]'), q3);
}
{ // the built-in 6th grade notebook
  const mineItems = other.concat(NV.slice(0, 10).map(w => C(w)), NV.slice(10, 13).map(w => C(w, "introduction")));
  const g = NB.generate("lincoln", ctx("lincoln", mineItems, {})), o = OLD.generate("lincoln", ctx("lincoln", mineItems, {})), pg = page(g), m = matchOf(pg);
  ok("built-in 6th grade notebook: one Word Meanings page from his own Vocabulary cards, the three being learned first", pg && g.student.split('<div class="page-label">Word Meanings — Week').length === 2 && J(chips(pg).slice(0, 3)) === J(NV.slice(10, 13)) && chips(pg).length === 5);
  ok("his words are matched to the cards' own backs and asked with their sentences", m.words.length === 4 && m.defs.every(d => m.words.some(w => DEFS[w].replace(new RegExp("\\b" + w + "(?:s|es|d|ed|ing|ly)?\\b", "gi"), "_____") === d)) && qs(pg).length === 3, m);
  ok("the page is added to his notebook and every other page is the same", g.student.replace(pg, "").replace(/\s+/g, " ") === o.student.replace(/\s+/g, " ") && !page(o));
  const ans = cut(g.parent, "Teaching Companion — Word Meanings");
  ok("his Teaching Companion gains one answers page and nothing else changes there", ans && m.words.every(w => txt(ans).indexOf(w + " → ") >= 0) && g.parent.replace(ans, "").replace(/\s+/g, " ") === o.parent.replace(/\s+/g, " "));
  ok("the page takes its colors from his notebook's look (no library color names left in it)", !/\{\{|undefined|NaN/.test(pg) && /--vc-dark:#?[\w(),.% -]+;/.test(pg));
}

console.log("\n9. Nothing else changes");
{ const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", L3], ["zed", { kidName: "Taylor", grade: "4th grade", notebookType: "lib34" }], ["zed", L5], ["zed", L6], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }], ["zed", {}]];
  const same = (k, ex, items) => { let p, q; try { p = NB.generate(k, ctx(k, items, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, items, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); };
  const mineNb = ([k, ex]) => ex.notebookType === "lib56" || k === "lincoln";
  ok("with no Vocabulary cards every notebook prints exactly as it did before the block (the 5th–6th and 6th grade ones too)", kids.every(([k, ex]) => same(k, ex, other)), kids.filter(([k, ex]) => !same(k, ex, other)).map(x => x[0] + J(x[1])));
  const old3 = other.concat(cardsOf(4).slice(0, 8).map(w => C(w)), [C("a synonym for huge", "introduction", "Word Skills")]);
  ok("with Vocabulary cards every notebook but those two prints as before (the 1st–2nd and 3rd–4th pages and the 7th–8th notebook unchanged)", kids.filter(k => !mineNb(k)).every(([k, ex]) => same(k, ex, old3) && same(k, ex, fifth)), kids.filter(k => !mineNb(k) && !(same(k[0], k[1], old3) && same(k[0], k[1], fifth))).map(x => x[0] + J(x[1])));
  const g = NB.generate("zed", ctx("zed", fifth, L5)), o = OLD.generate("zed", ctx("zed", fifth, L5));
  const strip = (h) => { const p = cut(h, "Word Meanings — Week"), q = cut(h, "Parent guide — Word Meanings"); return h.replace(p, "").replace(q, ""); };
  ok("the 5th–6th notebook with cards: the one page is added and every other page is the same", strip(g.student).replace(/\s+/g, " ") === o.student.replace(/\s+/g, " ") && !page(o));
  ok("the grown-up's side gains the answers page and one line on the guide", strip(g.parent).length > o.parent.length && strip(g.parent).length - o.parent.length < 900);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

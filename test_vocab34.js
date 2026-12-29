/*
 * Node tests — 📚 VOCAB34 + NB_VOCAB34: First Vocabulary grows up to 3rd and 4th grade, and the Word meanings page opens to the
 * 3rd–4th grade library notebook (Dad 2026-12-24, the 3rd–4th grade build list, piece 6; "merge these overlaps and make sure
 * current families have credit for what they have done"; his rule 2026-12-18: everything a kid learns comes from a unit that is
 * on for them, the notebook never ahead of the drill).
 *   · twelve more stages on the SAME unit (4–8 3rd grade words, 9–13 4th grade words, 14–15 science and study words): the Word
 *     of the day ladder's own words and meanings, one card per word, a word the app already has keeps its place and its back;
 *   · a side deck, Word Skills (synonyms, antonyms, similes, sayings, metaphors, idioms, proverbs, two-meaning words);
 *   · REPLAY — a family that already has the unit, Lucy on Stage 2: ＋ Add the new stages writes only inside the unit; she keeps
 *     stage, cards and row, and Stage 3 now leads on to Stage 4;
 *   · REPLAY — the 4th grader's hook-up: no card of his is written, the first 4th grade stage, its words join the end of his list;
 *   · REPLAY — a new 3rd grader walks 4 → 5; the side deck never holds a stage back;
 *   · the notebook: a weekly Word Meanings page in the 3rd–4th library notebook only for a child with Vocabulary cards, only
 *     from those cards; no cards → byte for byte the notebook before; every other notebook as before.
 *   run: node test_vocab34.js
 */
const fs = require("fs"), path = require("path");
// VOCAB56 (2026-12-25, the 5th and 6th grade stages) rides on this feature; it is taken out first, so this file still tests the
// 3rd and 4th grade work on its own. test_vocab56.js tests the two together.
const F56 = require("./test_fixtures/vocab56_out.js");
const src = F56.out(require("./test_fixtures/mathwork_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));   // ✏️ MATHWORK (2026-12-28) wraps v34Frontier: taken out first
const NBSRC = F56.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const LADDER = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "word_of_day.json"), "utf8"));
const FX = require("./test_fixtures/vocab34_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify;
const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
const la = src.indexOf("// LOOSEDECKS_START"), pb = src.indexOf("// PKVOCAB_END");
const va = src.indexOf("// VOCAB34_START"), vb = src.indexOf("// VOCAB34_END");
const mine = src.slice(va, vb), older = src.slice(la, pb);
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "ftPlain", "ftIsFactCard", "_mastVisNorm", "haKeyOk", "haKey"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const DEFS = new Function(VOCAB + "; return MAST_VOCAB_DEFS;")();
const BANKS = new Function(src.slice(src.indexOf("const MAST_ELLIS_BANK={"), src.indexOf("const MAST_FLASH_KIDS=")) + "; return {e:MAST_ELLIS_BANK,l:MAST_LUCY_BANK};")();
const EV = BANKS.e["Vocabulary"], LV = BANKS.l["Vocabulary"];
const KEYOK = n => !/[.#$\[\]\/]/.test(n);

console.log("1. The block");
ok("one VOCAB34 block, right after PKVOCAB_END and dated", va > 0 && vb > va && src.indexOf("// VOCAB34_START", va + 1) < 0 && src.slice(0, va).endsWith("// PKVOCAB_END\n") && /2026-12-24/.test(mine));
ok("the block writes nothing (no db, no set/update/remove, no storage)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/.test(mine));
ok("no \u{1F500} in the block", mine.indexOf("\u{1F500}") < 0);
ok("the fixture takes the feature out of both files, and the older fixtures still work on what is left", (o => o.indexOf("VOCAB34") < 0 && o.length < src.length && require("./test_fixtures/pk_vocab_out.js").out(src).indexOf("PKVOCAB") < 0)(FX.out(src)) && FX.nb(NBSRC).length < NBSRC.length && require("./test_fixtures/vocab_page_out.js").nb(NBSRC).indexOf("vcWeek") < 0);
ok("a tree without it is returned as it is; it is in the control chain", FX.out(FX.out(src)) === FX.out(src) && FX.nb(FX.nb(NBSRC)) === FX.nb(NBSRC) && typeof FX.controlChain === "string");
ok("no other index.html line changed: taking the block out leaves every other line", FX.out(src) === src.slice(0, va) + src.slice(vb + "// VOCAB34_END\n".length));

// the world: the unit code with LOOSEDECKS + PKVOCAB, with or without VOCAB34 after them
function world(o) {
  o = o || {};
  const mk = (pre, names, nOn, nLearn) => names.slice(0, nOn + nLearn).map((n, i) => i < nOn
    ? { id: pre + i, subject: "Vocabulary", type: "vocabulary", prompt: n, status: "active", tier: ["weekly", "bi_weekly", "monthly"][i % 3], next_due: 200 + i, review_mode: "flip", consecutive_correct: 3 }
    : { id: pre + i, subject: "Vocabulary", type: "vocabulary", prompt: n, status: "introduction", tier: "daily", tally_dots: 2, review_mode: "flip" });
  const G = { writes: [], rendered: 0, content: { innerHTML: "" }, mom: true, dry: false, howe: o.howe !== false,
    masteryData: { lucy: mk("luc_V", LV, 14, 3), lucy_custom_items: [], lucy_settings: { cat_modes: { Vocabulary: "flip" }, cat_intro_max: {}, definitions: {} }, lucy_bank_order: {},
      ellis: [{ id: "ell_m1", subject: "Math Facts", prompt: "6×7", status: "active", tier: "monthly" }].concat(mk("ell_V", EV, o.eOn == null ? 40 : o.eOn, o.eL == null ? 3 : o.eL)),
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaSpec, uaPlanAttach, looseFrontier, _ustApply, _ustCards, _ustStagesWithCards, _ustFamilies, unitStageStatus, suPlan, suPending, window,
      V34:(typeof V34_SETS!=="undefined"?{SETS:V34_SETS,SKILLS:V34_SKILLS,frontier:v34Frontier}:null) };`)(G, db, BANKS);
  w.G = G; return w;
}
const W = world(), W0 = world({ before: true });
const U = W.STARTER_UNITS.first_vocabulary(), U0 = W0.STARTER_UNITS.first_vocabulary();
const SETS = W.V34.SETS, SKILLS = W.V34.SKILLS, API = W.window.haVocab34;
const voc = U.decks[0], skd = U.decks[2];
const rows = SETS.reduce((o, st) => o.concat(st.groups.reduce((p, g) => p.concat(g[1].map(x => ({ st: st.n, g: g[0], w: x[0], def: x[1], syn: x[2], ex: x[3] }))), [])), []);

console.log("\n2. The word table is the Word of the day ladder's");
[["g3", [4, 5, 6, 7, 8], "3rd grade"], ["g4", [9, 10, 11, 12, 13], "4th grade"]].forEach(([lv, sts, name]) => {
  const items = Object.values(LADDER.levels[lv].items).sort((a, b) => a.o - b.o), plain = items.filter(x => x.group !== "Two-meaning words");
  const tab = rows.filter(r => sts.indexOf(r.st) >= 0);
  ok(name + ": 120 words, the ladder's own, in the ladder's order", plain.length === 120 && J(tab.map(r => r.w)) === J(plain.map(x => x.text)));
  ok(name + ": every meaning, synonym line and example is the ladder's, word for word", tab.every((r, i) => r.def === plain[i].def && r.syn === plain[i].syn && r.ex === plain[i].ex && r.g === plain[i].group), tab.filter((r, i) => r.def !== plain[i].def).map(r => r.w));
  ok(name + ": five stages, five groups to a stage (the last has four), a group never split", J(sts.map(n => SETS.find(s => s.n === n).groups.length)) === "[5,5,5,5,4]" && SETS.filter(s => sts.indexOf(s.n) >= 0).every(s => s.groups.every(g => g[1].length === 5)));
  const two = items.filter(x => x.group === "Two-meaning words").map(x => x.text);
  ok(name + ": the ladder's five two-meaning words are Word Skills cards, both meanings on the back, and not Vocabulary cards", two.length === 5 && two.every(w => skd.cards.some(c => c.name === "two meanings: " + w && c.def.split(" \u00b7 ").length === 2) && !voc.cards.some(c => c.name === w)), two);
});
{ const study = rows.filter(r => r.st >= 14), inLadder = new Set(rows.filter(r => r.st < 14).map(r => r.w));
  ok("science and study words: the built-in 4th grade Vocabulary list, less the six words the ladder already has (39)", study.length === 39 && J(study.map(r => r.w).sort()) === J(EV.filter(w => !inLadder.has(w)).sort()) && EV.filter(w => inLadder.has(w)).length === 6, EV.filter(w => inLadder.has(w)));
  ok("they carry no meaning of their own (the card's back is the app's), and each example uses the word", study.every(r => r.def === null && DEFS[r.w] && new RegExp("\\b" + r.w + "\\b", "i").test(r.ex) && r.syn));
  ok("no word twice in the table; every word a plain lower-case word", new Set(rows.map(r => r.w)).size === rows.length && rows.every(r => /^[a-z]+$/.test(r.w)));
}

console.log("\n3. The unit");
ok("the app before: seven stages, two decks, version 2 (the control)", U0.stages.length === 7 && U0.decks.length === 2 && U0.starterVer === 2);
ok("now: nineteen stages in order, −4 … −1, 1 … 15, never 0", J(U.stages.map(s => s.n)) === J([-4, -3, -2, -1].concat(Array.from({ length: 15 }, (x, i) => i + 1))) && J(W._ustStagesWithCards(U).map(s => s.n)) === J(U.stages.map(s => s.n)));
ok("the seven older stages are the same records", J(U.stages.slice(0, 7)) === J(U0.stages));
ok("the 30 older Vocabulary cards are byte for byte the ones before, at the front of the deck", J(voc.cards.slice(0, 30)) === J(U0.decks[0].cards) && voc.key === "Vocabulary" && voc.mode === U0.decks[0].mode && voc.introCap === U0.decks[0].introCap);
ok("the Picture Vocabulary deck and every picture are the ones before", J(U.decks[1]) === J(U0.decks[1]) && J(U.visuals) === J(U0.visuals));
ok("ONE card per word: no deck holds a name twice", U.decks.every(d => new Set(d.cards.map(c => c.name)).size === d.cards.length));
{ const shared = rows.filter(r => LV.indexOf(r.w) >= 0).map(r => r.w);
  ok("the 12 ladder words the unit already had stay on Stages 1–3 and are not written again", shared.length === 12 && shared.every(w => voc.cards.filter(c => c.name === w).length === 1 && voc.cards.find(c => c.name === w).stage <= 3), shared);
  ok("267 new Vocabulary cards (120 + 120 + 39 − 12), order numbers keep counting", voc.cards.length === 297 && voc.cards.slice(30).every((c, i, a) => c.stage >= 4 && (!i || c.order === a[i - 1].order + 1)) && voc.cards[30].order > Math.max.apply(null, U0.decks.reduce((o, d) => o.concat(d.cards.map(c => c.order)), [])));
  ok("a word the app already has a back for keeps that back; every other back is the ladder's meaning", voc.cards.slice(30).every(c => { const r = rows.find(x => x.w === c.name); return typeof c.def === "string" && c.def === (DEFS[c.name] != null ? DEFS[c.name] : r.def); }), voc.cards.slice(30).filter(c => c.def == null).map(c => c.name));
  ok("every word of the built-in 4th grade list is a card of the unit with the built-in back (same deck + same word = the same card)", EV.every(w => voc.cards.some(c => c.name === w && c.def === DEFS[w] && c.stage >= 9)), EV.filter(w => !voc.cards.some(c => c.name === w && c.def === DEFS[w])));
  ok("every word of the built-in 1st–2nd list still is, on Stages 1–3", LV.every(w => voc.cards.some(c => c.name === w && c.def === DEFS[w] && c.stage >= 1 && c.stage <= 3)));
  ok("about 25 words to a stage", J([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(n => W._ustCards(U, n).filter(c => c._dk === "Vocabulary").length)) === "[24,20,25,24,20,22,23,25,25,20,20,19]");
  ok("families are a ladder group and its five words", W._ustCards(U, 4)[0].family === "How much \u00b7 plenty several entire amount empty" && W._ustFamilies(U, 4).length >= 5);
}
ok("Word Skills: a side deck of flip cards, two new at a time, on Stages 4–13 only", skd.key === "Word Skills" && skd.side === true && skd.mode === "flip" && skd.introCap === 2 && skd.cards.length === 71 && skd.cards.every(c => c.stage >= 4 && c.stage <= 13 && typeof c.def === "string" && c.def));
ok("every front can be a database key (no . # $ [ ] /) and no front is a Vocabulary word", U.decks.every(d => d.cards.every(c => KEYOK(c.name))) && skd.cards.every(c => !voc.cards.some(v => v.name === c.name)), skd.cards.filter(c => !KEYOK(c.name)).map(c => c.name));
{ const syn = skd.cards.filter(c => /^a synonym for /.test(c.name)), ant = skd.cards.filter(c => /^the opposite of /.test(c.name));
  ok("a synonym card asks about a word of its own stage and its back is that word's synonym line", syn.length === 10 && syn.every(c => { const r = rows.find(x => x.w === c.name.slice(14)); return r && r.st === c.stage && r.syn === c.def; }), syn.filter(c => !rows.find(x => x.w === c.name.slice(14) && x.syn === c.def)).map(c => c.name));
  ok("an antonym card asks about a word of its own stage and its back is not one of that word's synonyms", ant.length === 10 && ant.every(c => { const r = rows.find(x => x.w === c.name.slice(16)); return r && r.st === c.stage && r.syn.split(", ").indexOf(c.def) < 0; }));
  ok("3rd grade stages: synonyms, antonyms, similes, everyday sayings, two meanings; 4th grade: synonyms and antonyms, metaphors, idioms, proverbs, two meanings", J(SKILLS.map(s => [s.n, s.fam])) === J([[4, "Synonyms"], [5, "Antonyms"], [6, "Similes"], [7, "Everyday sayings"], [8, "Words with two meanings"], [9, "Synonyms and antonyms"], [10, "Metaphors"], [11, "Idioms"], [12, "Proverbs"], [13, "Two meanings and context clues"]]));
  ok("no back gives its own front away", skd.cards.every(c => c.def.toLowerCase().indexOf(c.name.toLowerCase()) < 0));
}
ok("version 3; the description still starts with the older one and names 3rd and 4th grade; same id and title", U.starterVer === 3 && U.desc.indexOf(U0.desc) === 0 && /3rd and 4th grade/.test(U.desc) && U.title === U0.title && U.id === "first_vocabulary" && U.nbInsert === false);
ok("the record says where a new 3rd and 4th grader begins (Stage 4, Stage 9) and names no younger grade", J(Object.keys(U.gradeStart)) === '["3","4"]' && U.gradeStart["3"].stage === 4 && U.gradeStart["4"].stage === 9);
ok("a fresh record on every call", W.STARTER_UNITS.first_vocabulary() !== U && W.STARTER_UNITS.first_vocabulary().decks[0].cards !== voc.cards);
ok("a how-to for the new deck; the older how-tos and First 100 Words are untouched", /what it means/.test(W.STARTER_HOWTO["Word Skills"].main) && J(W.STARTER_HOWTO.Vocabulary) === J(W0.STARTER_HOWTO.Vocabulary) && J(W.STARTER_HOWTO["Picture Vocabulary"]) === J(W0.STARTER_HOWTO["Picture Vocabulary"]) && J(W.STARTER_UNITS.first_words()) === J(W0.STARTER_UNITS.first_words()));

console.log("\n4. REPLAY — a family that already has the unit: Lucy keeps her place");
{ const w = world();
  const copy = JSON.parse(J(U0)); copy.enrolled = { lucy: true }; copy.kidStage = { lucy: { stage: 2, subject: "", knows: "", map: "", ts: 1, via: "attach" } };
  w.G.unitStudies.first_vocabulary = copy;
  const cards0 = J(w.G.masteryData.lucy), set0 = J(w.G.masteryData.lucy_settings), st0 = J(w.unitStageStatus(copy, "lucy")), ks0 = J(copy.kidStage);
  ok("before the tap her row reads exactly as it did (Stage 2, next = Stage 3)", st0 === J(world({ before: true }).unitStageStatus(copy, "lucy")) && JSON.parse(st0).stage === 2 && JSON.parse(st0).next.n === 3);
  ok("the unit's row offers ＋ Add the new stages: 12 stages, 338 cards", J(w.suPending(copy)) === J({ cards: 338, stages: 12, settings: 0 }), w.suPending(copy));
  const P = w.suPlan("first_vocabulary", 5);
  ok("the plan is OK: version 2 → 3", P.ok !== false && P.sum && P.sum.from === 2 && P.sum.to === 3 && P.writes.length > 0, P.why);
  const paths = P.writes.map(x => x.path), okPath = /^unitStudies\/first_vocabulary\/(decks\/0\/cards\/\d+|decks\/2|stages\/\d+|starterVer)$/;
  ok("it writes only inside the unit: 267 new Vocabulary cards after the 30, the Word Skills deck, 12 stages, the version", paths.every(p => okPath.test(p)) && paths.filter(p => /decks\/0\/cards\//.test(p)).length === 267 && paths.filter(p => /decks\/0\/cards\//.test(p)).every(p => +p.split("/").pop() >= 30) && paths.filter(p => /\/stages\//.test(p)).length === 12 && paths.filter(p => /\/stages\//.test(p)).every(p => +p.split("/").pop() >= 7), paths.filter(p => !okPath.test(p)));
  ok("no write touches a kid, an older card, an older stage or a picture", !paths.some(p => /kidStage|enrolled|^mastery|visuals|decks\/1|stages\/[0-6]$/.test(p)) && P.sum.kids.every(k => J(k.added) === "{}"), P.sum.kids);
  P.writes.forEach(x => { const k = x.path.replace("unitStudies/first_vocabulary/", "").split("/"); let o = copy; k.slice(0, -1).forEach(s => { o = o[s] = o[s] || {}; }); o[k[k.length - 1]] = JSON.parse(J(x.value)); });
  ok("after: the copy holds nineteen stages and three decks, nothing more to add", W._ustStagesWithCards(copy).length === 19 && copy.decks.length === 3 && w.suPending(copy) === null);
  ok("after: her stage record is the same record; every card and setting of hers is byte-identical", J(copy.kidStage) === ks0 && J(copy.enrolled) === '{"lucy":true}' && J(w.G.masteryData.lucy) === cards0 && J(w.G.masteryData.lucy_settings) === set0);
  ok("after: her row reads the same — same stage, same counts, same ➡", J(w.unitStageStatus(copy, "lucy")) === st0);
  ok("her hook-up is still where her cards are (Stage 2), never a 3rd grade stage", w.UA_ATTACH.first_vocabulary.lucy.stage === 2 && w.looseFrontier(copy, "lucy") === 2);
  w.G.masteryData.lucy.forEach(i => { i.status = "active"; }); copy.kidStage.lucy.stage = 3;
  ok("after: with Stage 3 learned, ➡ now leads on to Stage 4 (3rd grade words) instead of ending", (s => s.stage === 3 && s.next && s.next.n === 4)(w.unitStageStatus(copy, "lucy")));
  ok("planning and reading wrote nothing", !w.G.writes.length);
}

console.log("\n5. REPLAY — the 4th grader's hook-up: his cards stay, the first 4th grade stage");
{ const w = world(); const u = w.G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary();
  const cards0 = J(w.G.masteryData.ellis), set0 = J(w.G.masteryData.ellis_settings);
  const spec = w.uaSpec(u, "ellis");
  ok("his row: Stage 9, the first 4th grade stage with a word not on his ladder yet", spec && spec.stage === 9 && spec.keepLater && spec.strayOk && spec.fill && w.V34.frontier(u, "ellis", 9) === 9);
  const P = w.uaPlanAttach("first_vocabulary", "ellis", 333), paths = P.writes.map(x => x.path);
  ok("the plan is OK", P.ok !== false && !P.why && P.writes.length > 0, P.why);
  ok("it puts him in the unit on Stage 9", P.writes.some(x => x.path === "unitStudies/first_vocabulary/enrolled/ellis" && x.value === true) && P.writes.some(x => x.path === "unitStudies/first_vocabulary/kidStage/ellis" && x.value.stage === 9 && x.value.via === "attach"));
  ok("HOOKSTART: only cards of Word Skills, the deck new to him, start; each has its answer", (a => a.length > 0 && a.every(x => x.value.subject === "Word Skills" && x.value.status === "introduction" && x.value.answer && Number(x.path.split("/").pop()) >= w.G.masteryData.ellis.length))(P.writes.filter(x => /^mastery\/ellis\//.test(x.path))));
  ok("no write touches a card of his, his card styles for Vocabulary, or another kid", !paths.some(p => (/^mastery\/ellis\//.test(p) && Number(p.split("/").pop()) < w.G.masteryData.ellis.length) || /^mastery\/ellis$|cat_modes\/Vocabulary|cat_intro_max\/Vocabulary|lucy|milo/.test(p)), paths.filter(p => /^mastery\/ellis\/|lucy|milo/.test(p)));
  const adds = P.writes.filter(x => /^mastery\/ellis_custom_items\/\d+$/.test(x.path)).map(x => x.value);
  const st9 = w._ustCards(u, 9), lack = st9.filter(c => c._dk === "Vocabulary" && EV.indexOf(c.name) < 0).map(c => c.name);
  ok("the Stage 9 words he lacks join the end of his list (20: scarce and miniature are his already), with the 8 Word Skills cards of that stage", lack.length === 20 && J(adds.filter(a => a.cat === "Vocabulary").map(a => a.name)) === J(lack) && adds.filter(a => a.cat === "Word Skills").length === 8 && adds.length === 28 && adds.every(a => J(Object.keys(a)) === '["cat","name"]'), adds.slice(0, 4));
  const defs = P.writes.filter(x => /^mastery\/ellis_settings\/definitions\//.test(x.path));
  ok("each added card gets its back saved; a back the app already has is not written", defs.length === 28 && !defs.some(x => /definitions\/(scarce|miniature)$/.test(x.path)) && defs.some(x => /definitions\/portion$/.test(x.path) && x.value === "A portion is one part or share of something larger."), defs.length);
  ok("every Vocabulary card he has counts: 2 on this stage, 41 from other stages kept (none is a stray)", P.sum.liveKept === 2 && P.sum.later === 41 && w.G.masteryData.ellis.filter(i => i.subject === "Vocabulary").length === 43 && !P.sum.stray.length && !P.sum.backDiffers.length, P.sum);
  ok("the Word Skills deck starts as flip cards, two new at a time, with its how-to", P.writes.some(x => x.path === "mastery/ellis_settings/cat_modes/Word Skills" && x.value === "flip") && P.writes.some(x => x.path === "mastery/ellis_settings/cat_intro_max/Word Skills" && x.value === 2) && P.sum.styled.indexOf("Word Skills") >= 0 && P.sum.styled.indexOf("Vocabulary") < 0);
  ok("planning wrote nothing and changed nothing of his", !w.G.writes.length && J(w.G.masteryData.ellis) === cards0 && J(w.G.masteryData.ellis_settings) === set0);
  // a copy that has not had ＋ Add the new stages yet
  const w2 = world(); w2.G.unitStudies.first_vocabulary = JSON.parse(J(U0)); const P2 = w2.uaPlanAttach("first_vocabulary", "ellis", 1);
  ok("before ＋ Add the new stages the hook-up says to tap that first and writes nothing", !P2.writes.length && /Add the new stages/.test(P2.why), P2.why);
  // all of Stage 9 on his ladder → the next one
  const w3 = world(); const u3 = w3.G.unitStudies.first_vocabulary = w3.STARTER_UNITS.first_vocabulary();
  w3._ustCards(u3, 9).filter(c => c._dk === "Vocabulary" && EV.indexOf(c.name) < 0).forEach((c, i) => w3.G.masteryData.ellis.push({ id: "x" + i, subject: "Vocabulary", prompt: c.name, status: "active", tier: "weekly" }));
  w3.G.masteryData.ellis.forEach(i => { i.status = "active"; });
  ok("with every Stage 9 word on his ladder his row reads Stage 10 (the side deck never counts)", w3.uaSpec(u3, "ellis").stage === 10);
  const w4 = world({ howe: false }); const u4 = w4.G.unitStudies.first_vocabulary = w4.STARTER_UNITS.first_vocabulary();
  ok("in another family there is no such row (a kid there starts the stock way)", w4.uaSpec(u4, "ellis") === null);
  const wl = world(), wl0 = world({ before: true }); wl.G.unitStudies.first_vocabulary = wl.STARTER_UNITS.first_vocabulary(); wl0.G.unitStudies.first_vocabulary = wl0.STARTER_UNITS.first_vocabulary();
  ok("Lucy's hook-up plan is the plan from before, write for write", (p => p.ok !== false && J(p.writes) === J(wl0.uaPlanAttach("first_vocabulary", "lucy", 222).writes))(wl.uaPlanAttach("first_vocabulary", "lucy", 222)));
}

console.log("\n6. REPLAY — a new 3rd grader starts on Stage 4 and walks on");
{ const w = world(); const u = w.G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary();
  const start = (n) => { const r = w._ustApply(u, "milo", n); u.enrolled = u.enrolled || {}; u.enrolled.milo = true; u.kidStage = u.kidStage || {}; u.kidStage.milo = { stage: n, subject: "", knows: "", map: "" }; return r; };
  const r = start(4), got = w.G.masteryData.milo, S = w.G.masteryData.milo_settings;
  ok("started on Stage 4: the first three words and the first two Word Skills cards, being learned", r && J(got.filter(i => i.subject === "Vocabulary").map(i => i.prompt)) === '["plenty","several","entire"]' && J(got.filter(i => i.subject === "Word Skills").map(i => i.prompt)) === '["synonym","a synonym for huge"]' && got.every(i => i.status === "introduction"), got.map(i => i.prompt));
  ok("both decks are flip cards; three new words and two new skills at a time; the backs are saved", S.cat_modes.Vocabulary === "flip" && S.cat_modes["Word Skills"] === "flip" && S.cat_intro_max.Vocabulary === 3 && S.cat_intro_max["Word Skills"] === 2 && S.definitions.plenty === "As much as you need, or more." && S.definitions["a synonym for huge"] === "giant, enormous");
  ok("the rest of the stage waits on the list in the ladder's order; no word of Stages 1–3 or of a later stage is given", (b => b.filter(x => x.cat === "Vocabulary").length === 24 && b.filter(x => x.cat === "Word Skills").length === 7 && J(b.filter(x => x.cat === "Vocabulary").slice(0, 6).map(x => x.name)) === J(["plenty", "several", "entire", "amount", "empty", "huge"]) && !b.some(x => x.name === "brave" || x.name === "afraid"))(w.G.masteryData.milo_custom_items));
  const s1 = w.unitStageStatus(u, "milo");
  ok("his row: Stage 4, next = Stage 5", s1.stage === 4 && s1.next && s1.next.n === 5);
  // every Vocabulary word of the stage learned, the Word Skills cards still being learned
  w._ustCards(u, 4).filter(c => c._dk === "Vocabulary").forEach((c, i) => { if (!got.some(x => x.subject === "Vocabulary" && x.prompt === c.name)) got.push({ id: "m" + i, subject: "Vocabulary", prompt: c.name, status: "active", tier: "weekly" }); });
  got.forEach(i => { if (i.subject === "Vocabulary") i.status = "active"; });
  const s2 = w.unitStageStatus(u, "milo"), cnt = w._ustCards(u, 4).filter(c => c._dk === "Vocabulary").length;
  ok("the side deck does not hold the stage back: the stage counts its 24 words only", s2.total === cnt && s2.on === cnt, [s2.total, s2.on, s2.learn]);
  start(5);
  ok("Stage 5 gives the next words (afraid …) and the antonym cards; brave, a Stage 1 word, is not given again", w.G.masteryData.milo_custom_items.some(x => x.name === "afraid") && w.G.masteryData.milo_custom_items.some(x => x.name === "the opposite of afraid") && !w.G.masteryData.milo_custom_items.some(x => x.name === "brave"));
}

console.log("\n7. What the notebook is handed (window.haVocab34)");
ok("word(): the meaning, synonyms and example for every table word; a study word's meaning is the card's back; anything else null", rows.every(r => { const x = API.word(r.w.toUpperCase()); return x && x.syn === r.syn && x.ex === r.ex && x.def === (DEFS[r.w] != null ? DEFS[r.w] : r.def); }) && API.word("zebra") === null && API.word("") === null && API.deck === "Word Skills");
ok("other(): a word from a far-off group of the same grade, never the word itself", rows.every((r, i) => { const o = API.other(r.w, i * 7 + 3), me = API.word(r.w); return o && o.w !== r.w && o.group !== me.group && (o.stage < 9) === (me.stage < 9) && (o.stage < 14) === (me.stage < 14); }));
{ const asks = skd.cards.map((c, i) => [c, API.ask(c.name, i * 13 + 5)]), terms = SKILLS.reduce((o, s) => o.concat(s.cards.filter(x => x[2]).map(x => x[0])), []);
  ok("ask(): a card that names an idea (synonym, simile, idiom …) is never asked on paper", J(terms) === J(["synonym", "antonym", "simile", "idiom", "metaphor", "proverb", "context clues"]) && asks.filter(a => terms.indexOf(a[0].name) >= 0).every(a => a[1] === null));
  const real = asks.filter(a => terms.indexOf(a[0].name) < 0);
  ok("ask(): every other card makes a question with one right choice from its own back and a different wrong one", real.length === 64 && real.every(a => a[1] && a[1].q && a[1].right && a[1].wrong && a[1].right !== a[1].wrong && a[0].def.indexOf(a[1].right) >= 0 && a[0].def.indexOf(a[1].wrong) < 0), real.filter(a => !a[1] || a[0].def.indexOf(a[1].right) < 0).map(a => a[0].name));
  ok("ask(): the wrong choice for an antonym is a synonym of the word; the question never holds the right choice", real.filter(a => /^the opposite of /.test(a[0].name)).every(a => API.word(a[1].w).syn.split(", ")[0] === a[1].wrong) && real.every(a => a[1].q.toLowerCase().indexOf(a[1].right.toLowerCase()) < 0));
  ok("ask(): not a card of the deck → null", API.ask("plenty", 1) === null && API.ask("", 1) === null);
}

console.log("\n8. The notebook: Word Meanings in the 3rd–4th grade library notebook");
const A = "  // NB_VOCAB34_START", B = "  // NB_VOCAB34_END\n\n", na = NBSRC.indexOf(A), nb = NBSRC.indexOf(B), nbMine = NBSRC.slice(na, nb);
ok("notebooks.js: one NB_VOCAB34 block right after NB_PICVOCAB_END, dated, writes nothing, no \u{1F500}", na > 0 && nb > na && NBSRC.indexOf(A, na + 1) < 0 && NBSRC.slice(0, na).endsWith("  // NB_PICVOCAB_END\n\n") && /2026-12-24/.test(nbMine) && !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/i.test(nbMine) && nbMine.indexOf("\u{1F500}") < 0);
const load = (s, api) => { const win = api ? { haVocab34: api } : {}; new Function("window", s)(win); return win.HoweNotebooks; };
const NB = load(NBSRC, API), OLD = load(FX.nb(NBSRC), API), BARE = load(NBSRC, null);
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
const L3 = { kidName: "Taylor", grade: "3rd grade", notebookType: "lib34" }, L4 = { kidName: "Taylor", grade: "4th grade", notebookType: "lib34" };
const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Sight Words", prompt: "the", status: "introduction" }];
const g3w = rows.filter(r => r.st === 4).map(r => r.w), g4w = rows.filter(r => r.st === 9 || r.st === 10).map(r => r.w);
const third = other.concat(g3w.slice(0, 8).map(w => C(w)), g3w.slice(8, 11).map(w => C(w, "introduction")), [C(g3w[20], "parked"), C("synonym", "active", "Word Skills"), C("a synonym for huge", "introduction", "Word Skills"), C("a synonym for entire", "active", "Word Skills"), C("a synonym for quick", "parked", "Word Skills")]);
const fourth = other.concat(g4w.slice(0, 12).map(w => C(w)), g4w.slice(12, 15).map(w => C(w, "introduction")), [C("The classroom was a zoo", "introduction", "Word Skills"), C("the opposite of scarce", "active", "Word Skills")]);
[["3rd grade", L3, third, g3w.slice(8, 11), g3w.slice(0, 8)], ["4th grade", L4, fourth, g4w.slice(12, 15), g4w.slice(0, 12)]].forEach(([label, ex, items, learn, known]) => {
  const g = NB.generate("zed", ctx("zed", items, ex)), pg = page(g), t = txt(pg), ch = chips(pg), m = matchOf(pg), q = qs(pg);
  ok(label + ": the notebook prints one Word Meanings page", pg && g.student.split('<div class="page-label">Word Meanings — Week').length === 2);
  ok(label + ": five words, the three being learned first, then learned ones; a parked card is not used", ch.length === 5 && J(ch.slice(0, 3)) === J(learn) && ch.slice(3).every(w => known.indexOf(w) >= 0), ch);
  ok(label + ": match has four words and their four meanings, mixed up, and no meaning names a word of the week", m.words.length === 4 && J(m.words) === J(ch.slice(0, 4)) && m.defs.length === 4 && !m.words.every((w, i) => m.defs[i] === API.word(w).def) && m.words.every(w => m.defs.every(d => !new RegExp("\\b" + w + "\\b", "i").test(d))), m);
  ok(label + ": four Which one? asks, two for the week's words and two from the Word Skills cards, two choices each", q.length === 4 && q.every(x => x.picks.length === 2 && x.picks[0] !== x.picks[1]) && q.slice(0, 2).every(x => /^Which word fits\? .*_______|^Which word means almost the same as /.test(x.q)) && q.slice(2).every(x => /^Which word means almost the same as |^Which word is the opposite of |^What does “/.test(x.q)), q);
  ok(label + ": a sentence with a gap never shows its own word, and the word is one of the two choices", q.filter(x => /_______/.test(x.q)).length >= 1 && q.filter(x => /_______/.test(x.q)).every(x => { const r = rows.find(y => y.ex.replace(new RegExp("\\b" + y.w + "\\b", "i"), "_______") === x.q.replace("Which word fits? ", "")); return r && x.picks.indexOf(r.w) >= 0 && ch.indexOf(r.w) >= 0; }), q);
  const stemH = part(pg, "vc-stems"), drawH = part(pg, "vc-draw");
  ok(label + ": the two newest words get a sentence to write, two lines each; a box to draw one of the week's words", learn.slice(0, 2).every(w => new RegExp("\\b" + w + "\\b").test(txt(stemH))) && (stemH.match(/class="vc-line"/g) || []).length === 4 && /Write a sentence with the word/.test(stemH) && ch.some(w => txt(drawH).indexOf("Draw a picture that shows " + w + ".") >= 0) && !part(pg, "vc-act"));
  ok(label + ": the child's page marks no answer", !/\bright\b|answer|correct|✓|✔/i.test(t.replace(/right now/g, "")) && !/data-|title=/.test(pg.slice(pg.indexOf('class="vc-b"'))), t.match(/.{30}(right|answer|correct).{20}/i));
  const key = txt(cut(g.parent, "Parent guide — Word Meanings"));
  ok(label + ": the grown-up's page has the matches, one of the two choices for each ask, and says where the asks come from", key && m.words.every(w => key.indexOf(w + " → ") >= 0) && q.every(x => x.picks.some(p => key.indexOf(x.q + " " + p + ".") >= 0)) && /Word Skills cards/.test(key) && !/act it out/i.test(key), key.slice(0, 400));
  ok(label + ": the guide's first page lists the page and its words", /Word meanings — this week’s Vocabulary drill words used a new way \(match, choose, write, draw\)/.test(txt(g.parent)));
  const wk = (n) => page(NB.generate("zed", ctx("zed", items, ex, "week" + n)));
  const seen = {}; let bad = 0, firstRight = {};
  for (let n = 1; n <= 40; n++) { const p = wk(n), c = chips(p), kk = txt(cut(NB.generate("zed", ctx("zed", items, ex, "week" + n)).parent, "Parent guide — Word Meanings")); c.forEach(w => seen[w] = 1); if (c.length !== 5 || matchOf(p).words.length !== 4 || qs(p).length < 3) bad++;
    qs(p).forEach(x => { firstRight[kk.indexOf(x.q + " " + x.picks[0] + ".") >= 0] = 1; }); }
  ok(label + ": over a school year every learned word comes around, and the right choice is sometimes first, sometimes second", !bad && known.every(w => seen[w]) && firstRight[true] && firstRight[false], [bad, Object.keys(seen).length]);
  ok(label + ": the same week prints the same page; the next week a different one", wk(7) === wk(7) && wk(7) !== wk(8));
});
{ // a child still on Stages 1–3 in the 3rd–4th notebook keeps the 1st–2nd asks; study words; a word Mom added
  const p1 = page(NB.generate("zed", ctx("zed", [C("brave"), C("calm"), C("plenty", "introduction")], L3)));
  ok("a Stage 1–3 word keeps its own ask (Who is brave?) beside a 3rd grade word", /Who is brave \?|Who is brave\?/.test(txt(p1)) && J(chips(p1)) === J(["plenty", "brave", "calm"]) && matchOf(p1).words.length === 3);
  const p2 = page(NB.generate("zed", ctx("zed", [C("barren"), C("evidence"), C("thrive"), C("estimate", "introduction"), C("theory", "introduction")], L4))), m2 = matchOf(p2);
  ok("science and study words: matched to the card's own back, and asked with their sentences", m2.words.length === 4 && m2.words.every(w => m2.defs.indexOf(DEFS[w]) >= 0) && qs(p2).length === 3);
  const p3 = page(NB.generate("zed", ctx("zed", [C("gigantic", "introduction")], L3)));
  ok("a word Mom added to the deck still gets a sentence to write and a picture to draw", p3 && !part(p3, "vc-match") && !part(p3, "vc-which") && /Draw a picture that shows gigantic\./.test(txt(p3)));
  const p4 = page(BARE.generate("zed", ctx("zed", third, L3)));
  ok("without the app's word table the page still prints: sentences and a drawing, nothing made up (only a Stage 1–3 word keeps its ask)", p4 && chips(p4).length === 5 && !part(p4, "vc-match") && qs(p4).every(x => /narrow/.test(x.q)) && /Write a sentence with the word/.test(p4));
  ok("Word Skills cards alone, or cards that are not plain words, make no page", !page(NB.generate("zed", ctx("zed", [C("a synonym for huge", "active", "Word Skills")], L3))) && !page(NB.generate("zed", ctx("zed", [C("<b>x</b>"), C("")], L3))));
}

console.log("\n9. Nothing else changes");
{ const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", L3], ["zed", L4], ["zed", { kidName: "Taylor", grade: "5th grade", notebookType: "lib56" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }], ["zed", {}]];
  const same = (k, ex, items) => { let p, q; try { p = NB.generate(k, ctx(k, items, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, items, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); };
  ok("with no Vocabulary cards every notebook prints exactly as it did before the block (the 3rd–4th one too)", kids.every(([k, ex]) => same(k, ex, other)), kids.filter(([k, ex]) => !same(k, ex, other)).map(x => x[0]));
  ok("with Vocabulary and Word Skills cards every notebook but the 3rd–4th library one prints as before (Lucy's and the 1st–2nd page unchanged)", kids.filter(([k, ex]) => ex.notebookType !== "lib34").every(([k, ex]) => same(k, ex, third)) && kids.filter(([k, ex]) => ex.notebookType !== "lib34").every(([k, ex]) => same(k, ex, other.concat(LV.slice(0, 12).map(w => C(w))))), kids.filter(([k, ex]) => ex.notebookType !== "lib34" && !same(k, ex, third)).map(x => x[0] + J(x[1])));
  const g = NB.generate("zed", ctx("zed", third, L3)), o = OLD.generate("zed", ctx("zed", third, L3));
  const guideLine = /<[^<>]*>[^<>]*Word meanings — this week’s Vocabulary drill words[^<>]*<[^<>]*>/;
  const strip = (h) => { const p = cut(h, "Word Meanings — Week"), q = cut(h, "Parent guide — Word Meanings"); return h.replace(p, "").replace(q, ""); };
  ok("the 3rd–4th notebook with cards: the one page is added to the child's notebook and every other page is the same", strip(g.student).replace(/\s+/g, " ") === o.student.replace(/\s+/g, " ") && !page(o));
  ok("the grown-up's side gains the answers page and one line on the guide", strip(g.parent).length > o.parent.length && strip(g.parent).length - o.parent.length < 900 && guideLine.test(g.parent) && !guideLine.test(o.parent));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

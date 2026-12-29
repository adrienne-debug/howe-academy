/*
 * Node tests — 📚 VOCAB78 + NB_VOCAB78: First Vocabulary and its Word Skills deck grow up to 7th and 8th grade, and the Word
 * meanings page opens to the 7th–8th grade library notebook (Adrienne 2026-12-28, the 7th–8th grade readiness check: the same
 * steps as 3rd–4th and 5th–6th, lower-level gaps included; the build list's piece 6: "Vocabulary: new stages on First Vocabulary
 * and Word Skills — 7th and 8th grade words, shades of meaning, analogies, allusions"; her rule 2026-12-18: everything a kid
 * learns comes from a unit that is on for them, the notebook never ahead of the drill).
 *   · nine more stages on the SAME unit (28–32 7th grade words = the Word of the day ladder's g7 level; 33–36 8th grade words),
 *     one card per word, a word the unit already has keeps its place and its back;
 *   · Word Skills for 7th–8th grade, one family a stage, and the 6th grade ladder's two-meaning words on Stage 25;
 *   · REPLAY — a family that already has the unit: ＋ Add the new stages writes inside the unit only; every card and place kept;
 *   · REPLAY — the hook-ups land where they did; a new 7th grader walks 28 → 29; Stage 36 is the last;
 *   · the notebook: the weekly Word Meanings page in the 7th–8th library notebook, only for a child with Vocabulary cards, only
 *     from those cards; no cards → byte for byte the notebook before; the 5th–6th notebook is the one before.
 *   run: node test_vocab78.js
 */
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const LADDER = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "word_of_day.json"), "utf8"));
const FX = require("./test_fixtures/vocab78_out.js"), FX56 = require("./test_fixtures/vocab56_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify;
const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
const la = src.indexOf("// LOOSEDECKS_START"), ma = src.indexOf("// VOCAB78_START"), mb = src.indexOf("// VOCAB78_END");
const older = src.slice(la, ma), mine = src.slice(ma, mb);
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "ftPlain", "ftIsFactCard", "_mastVisNorm", "haKeyOk", "haKey", "_wrKeys", "_wrMatch"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const DEFS = new Function(VOCAB + "; return MAST_VOCAB_DEFS;")();
const BANKS = new Function(src.slice(src.indexOf("const MAST_LINCOLN_BANK={"), src.indexOf("const MAST_FLASH_KIDS=")) + "; return {n:MAST_LINCOLN_BANK,e:MAST_ELLIS_BANK,l:MAST_LUCY_BANK};")();
const NV = BANKS.n["Vocabulary"], EV = BANKS.e["Vocabulary"], LV = BANKS.l["Vocabulary"];
const KEYOK = n => !/[.#$\[\]\/]/.test(n);

console.log("1. The block");
ok("one VOCAB78 block, right after LINVOCAB_END and dated", ma > 0 && mb > ma && src.indexOf("// VOCAB78_START", ma + 1) < 0 && src.slice(0, ma).endsWith("// LINVOCAB_END\n") && /2026-12-28/.test(mine));
ok("the block writes nothing (no db, no set/update/remove, no storage)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/.test(mine));
ok("no \u{1F500} in the block", mine.indexOf("\u{1F500}") < 0);
{ const cutOut = src.slice(0, ma) + src.slice(mb + "// VOCAB78_END\n".length), a = cutOut.split("\n"), b = FX.out(src).split("\n"), diff = a.filter((l, i) => l !== b[i]);
  ok("one other index.html line changed (v34Other: 7th and 8th grade keep to their own wrong choices); the fixture puts it back and takes the block out", a.length === b.length && diff.length === 1 && /g3=n=>/.test(diff[0]) && FX.out(src).indexOf("VOCAB78") < 0, diff.length); }
ok("a tree without it is returned as it is; it is in the control chain, newer than the 5th–6th fixture, which takes it out first", FX.out(FX.out(src)) === FX.out(src) && FX.nb(FX.nb(NBSRC)) === FX.nb(NBSRC) && typeof FX.controlChain === "string" && FX.controlChain > FX56.controlChain && FX56.out(src).indexOf("VOCAB78") < 0 && FX56.nb(NBSRC).indexOf("VOCAB78") < 0 && require("./test_fixtures/control_chain.js").optedIn().some(x => x.f === "vocab78_out.js"));
ok("no grade start is written in the block (the 7th–8th rows are added in one place)", !/gradeStart/.test(mine.replace(/\/\/[^\n]*/g, "")));
ok("the block never names another unit or the shared start and path blocks", !/GRADEUNITS|UNITFLOW|word_roots/.test(mine));

// the world: the unit code with everything up to LINVOCAB, with or without VOCAB78 after it
function world(o) {
  o = o || {};
  const mk = (pre, names, nOn, nLearn) => names.slice(0, nOn + nLearn).map((n, i) => i < nOn
    ? { id: pre + i, subject: "Vocabulary", type: "vocabulary", prompt: n, status: "active", tier: ["weekly", "bi_weekly", "monthly"][i % 3], next_due: 200 + i, review_mode: "flip", consecutive_correct: 3 }
    : { id: pre + i, subject: "Vocabulary", type: "vocabulary", prompt: n, status: "introduction", tier: "daily", tally_dots: 2, review_mode: "flip" });
  const G = { writes: [], rendered: 0, content: { innerHTML: "" }, mom: true, dry: false, howe: true,
    masteryData: { lucy: mk("luc_V", LV, 14, 3), lucy_custom_items: [], lucy_settings: { cat_modes: { Vocabulary: "flip" }, cat_intro_max: {}, definitions: {} }, lucy_bank_order: {},
      ellis: mk("ell_V", EV, 40, 3), ellis_custom_items: [], ellis_settings: { cat_modes: { Vocabulary: "flip" }, cat_intro_max: { Vocabulary: 3 }, definitions: {} }, ellis_bank_order: {},
      lincoln: mk("lin_V", NV, 30, 3), lincoln_custom_items: [], lincoln_settings: { cat_modes: { Vocabulary: "flip" }, cat_intro_max: {}, definitions: {} }, lincoln_bank_order: {},
      milo: [], milo_custom_items: [], milo_settings: {}, milo_bank_order: {} },
    currData: { subjects: { lucy: {}, ellis: {}, lincoln: {}, milo: {} }, done: {} }, unitStudies: {} };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "BANKS", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies; const window={}; const HA_IS_HOWE=G.howe;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){ G.rendered++; } const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } let masteryKid="lucy"; function subjName(k,s){ return s; }
    const MAST_BANK_MAP={lucy:BANKS.l,ellis:BANKS.e,lincoln:BANKS.n,milo:{}}; ${VOCAB}
    const FT_MIN_BACK=24;
    ${GATE}
    ${block}
    ${o.before ? FX.out(older) : older}
    ${o.before ? "" : mine}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaSpec, uaPlanAttach, _ustApply, _ustCards, _ustStagesWithCards, unitStageStatus, suPlan, suPending, window,
      SETS:V34_SETS, SKILLS:V34_SKILLS, K56:V56_SKILLS, V78:(typeof V78_SETS!=="undefined"?{SETS:V78_SETS,SKILLS:V78_SKILLS}:null) };`)(G, db, BANKS);
  w.G = G; return w;
}
const W = world(), W0 = world({ before: true });
const U = W.STARTER_UNITS.first_vocabulary(), U0 = W0.STARTER_UNITS.first_vocabulary();
const SETS = W.V78.SETS, SKILLS = W.V78.SKILLS, API = W.window.haVocab34, API0 = W0.window.haVocab34;
const voc = U.decks[0], skd = U.decks[2], voc0 = U0.decks[0], skd0 = U0.decks[2], NV0 = voc0.cards.length, NS0 = skd0.cards.length;
const flat = sets => sets.reduce((o, st) => o.concat(st.groups.reduce((p, g) => p.concat(g[1].map(x => ({ st: st.n, g: g[0], w: x[0], def: x[1], syn: x[2], ex: x[3] }))), [])), []);
const rows = flat(SETS), rowsOld = flat(W0.SETS), had = new Set(voc0.cards.map(c => c.name));

console.log("\n2. The word table");
ok("the shared tables hold the older rows first, untouched, then these", J(W.SETS.slice(0, W0.SETS.length)) === J(W0.SETS) && J(W.SETS.slice(W0.SETS.length)) === J(SETS) && J(W.SKILLS.slice(0, W0.SKILLS.length)) === J(W0.SKILLS) && J(W.SKILLS.slice(W0.SKILLS.length)) === J(SKILLS) && J(W.K56.slice(W0.K56.length)) === J(SKILLS));
{ const items = Object.values(LADDER.levels.g7.items).sort((a, b) => a.o - b.o), plain = items.filter(x => x.group !== "Two-meaning words"), sts = [28, 29, 30, 31, 32];
  const tab = rows.filter(r => r.st <= 32);
  ok("7th grade: 120 words, the ladder's own (its 7th–8th level), in the ladder's order", plain.length === 120 && J(tab.map(r => r.w)) === J(plain.map(x => x.text)));
  ok("7th grade: every meaning, synonym line and example is the ladder's, word for word", tab.every((r, i) => r.def === plain[i].def && r.syn === plain[i].syn && r.ex === plain[i].ex && r.g === plain[i].group));
  ok("7th grade: five stages, five groups to a stage (the last has four), a group never split, the stage named for the grade", J(sts.map(n => SETS.find(s => s.n === n).groups.length)) === "[5,5,5,5,4]" && SETS.filter(s => s.n <= 32).every(s => s.groups.every(g => g[1].length === 5) && s.label.indexOf("7th grade words, set ") === 0));
  const two = items.filter(x => x.group === "Two-meaning words").map(x => x.text);
  ok("7th grade: the ladder's five two-meaning words are Word Skills cards on Stage 32, both meanings on the back, and not Vocabulary cards", two.length === 5 && two.every(w => skd.cards.some(c => c.name === "two meanings: " + w && c.def.split(" \u00b7 ").length === 2 && c.stage === 32) && !voc.cards.some(c => c.name === w)), two);
  const two6 = Object.values(LADDER.levels.g6.items).filter(x => x.group === "Two-meaning words").map(x => x.text);
  ok("the lower level: the 6th grade ladder's five two-meaning words, in no deck before, are Word Skills cards on Stage 25", two6.length === 5 && two6.every(w => skd.cards.some(c => c.name === "two meanings: " + w && c.def.split(" \u00b7 ").length === 2 && c.stage === 25) && !skd0.cards.some(c => c.name === "two meanings: " + w) && !voc.cards.some(c => c.name === w)), two6);
}
{ const e = rows.filter(r => r.st >= 33);
  ok("8th grade: eighty words, four stages of four groups of five, the stage named for the grade", e.length === 80 && J(SETS.filter(s => s.n >= 33).map(s => [s.n, s.groups.length])) === "[[33,4],[34,4],[35,4],[36,4]]" && SETS.filter(s => s.n >= 33).every(s => s.groups.every(g => g[1].length === 5) && s.label === "8th grade words, set " + (s.n - 32)));
  ok("8th grade: every word is new to the unit and to the app's own backs, with a meaning, a synonym line and an example that uses the word as it stands", e.every(r => !had.has(r.w) && DEFS[r.w] == null && r.def && /, /.test(r.syn) && new RegExp("\\b" + r.w + "\\b").test(r.ex) && /[.?!]$/.test(r.ex) && /\.$/.test(r.def)), e.filter(r => had.has(r.w) || DEFS[r.w] != null || !new RegExp("\\b" + r.w + "\\b").test(r.ex)).map(r => r.w));
  ok("8th grade: a meaning never uses its own word, and no synonym is the word", e.every(r => !new RegExp("\\b" + r.w + "\\b", "i").test(r.def) && r.syn.split(", ").indexOf(r.w) < 0), e.filter(r => new RegExp("\\b" + r.w + "\\b", "i").test(r.def)).map(r => r.w));
  ok("no word twice in these rows; every word a plain lower-case word; no group name twice", new Set(rows.map(r => r.w)).size === rows.length && rows.every(r => /^[a-z]+$/.test(r.w)) && new Set(SETS.reduce((o, s) => o.concat(s.groups.map(g => g[0])), [])).size === 40);
}

console.log("\n3. The unit");
ok("the app before: thirty-one stages, three decks, version 4 (the control)", U0.stages.length === 31 && U0.decks.length === 3 && U0.starterVer === 4);
ok("now: forty stages in order, −4 … −1, 1 … 36, never 0", J(U.stages.map(s => s.n)) === J([-4, -3, -2, -1].concat(Array.from({ length: 36 }, (x, i) => i + 1))) && J(W._ustStagesWithCards(U).map(s => s.n)) === J(U.stages.map(s => s.n)));
ok("the thirty-one older stages are the same records", J(U.stages.slice(0, 31)) === J(U0.stages));
ok("the older Vocabulary cards are byte for byte the ones before, at the front of the deck", J(voc.cards.slice(0, NV0)) === J(voc0.cards) && voc.key === "Vocabulary" && voc.mode === voc0.mode && voc.introCap === voc0.introCap);
ok("the Picture Vocabulary deck and every picture are the ones before", J(U.decks[1]) === J(U0.decks[1]) && J(U.visuals) === J(U0.visuals) && U.decks.length === 3);
ok("ONE card per word: no deck holds a name twice", U.decks.every(d => new Set(d.cards.map(c => c.name)).size === d.cards.length));
{ const shared = rows.filter(r => had.has(r.w)).map(r => r.w), fresh = rows.filter(r => !had.has(r.w));
  ok("a ladder word the unit already had (convey, deliberate, diminish, formidable) stays on its older stage and is not written again", J(shared.slice().sort()) === J(["convey", "deliberate", "diminish", "formidable"]) && shared.every(w => voc.cards.filter(c => c.name === w).length === 1 && voc.cards.find(c => c.name === w).stage <= 27), shared);
  ok("the new Vocabulary cards are the rest (196), in the table's order, order numbers counting on", fresh.length === 196 && voc.cards.length === NV0 + 196 && J(voc.cards.slice(NV0).map(c => c.name)) === J(fresh.map(r => r.w)) && voc.cards.slice(NV0).every((c, i, a) => c.stage === fresh[i].st && (!i || c.order === a[i - 1].order + 1)));
  ok("every new back is the table's meaning", voc.cards.slice(NV0).every(c => c.def && c.def === rows.find(x => x.w === c.name).def));
  ok("every word of the three built-in lists is still a card where it was", NV.every(w => voc.cards.some(c => c.name === w && c.def === DEFS[w] && c.stage <= 27)) && EV.every(w => voc.cards.some(c => c.name === w && c.stage >= 9 && c.stage <= 15)) && LV.every(w => voc.cards.some(c => c.name === w && c.stage >= 1 && c.stage <= 3)));
  const per = [28, 29, 30, 31, 32, 33, 34, 35, 36].map(n => W._ustCards(U, n).filter(c => c._dk === "Vocabulary").length);
  ok("19 to 25 words to a new stage", per.every(n => n >= 19 && n <= 25) && per.reduce((a, b) => a + b, 0) === 196, per);
  ok("families are a group and its words", W._ustCards(U, 28).filter(c => c._dk === "Vocabulary")[0].family === "How much \u00b7 myriad scant profuse paltry plethora" && W._ustCards(U, 33).filter(c => c._dk === "Vocabulary")[0].family === "Arguing a point \u00b7 contend refute acquiesce substantiate assertion");
}
{ const strip = c => ({ name: c.name, def: c.def, family: c.family, stage: c.stage }), mineCards = skd.cards.slice(NS0);
  ok("Word Skills: still a side deck of flip cards, two new at a time; its older cards come first and are the same cards", skd.key === "Word Skills" && skd.side === true && skd.mode === "flip" && skd.introCap === 2 && J(skd.cards.slice(0, NS0).map(strip)) === J(skd0.cards.map(strip)) && skd.cards.every((c, i, a) => !i || c.order === a[i - 1].order + 1));
  ok("101 new Word Skills cards, each with a back", mineCards.length === 101 && mineCards.every(c => typeof c.def === "string" && c.def && c.family));
  ok("every front can be a database key (no . # $ [ ] /) and no front is a Vocabulary word", U.decks.every(d => d.cards.every(c => KEYOK(c.name))) && skd.cards.every(c => !voc.cards.some(v => v.name === c.name)));
  ok("one family a stage, 28 … 36, after the lower-level row on Stage 25", J(SKILLS.map(s => [s.n, s.fam])) === J([[25, "6th grade words with two meanings"], [28, "Stronger and weaker words"], [29, "Kinder and harsher words"], [30, "Allusions from myths"], [31, "7th grade analogies"], [32, "7th grade synonyms, antonyms and two meanings"], [33, "Allusions from the Bible and from books"], [34, "Roots that word families share"], [35, "Irony and puns"], [36, "8th grade analogies and close words"]]));
  ok("no family name is used twice", new Set(W.SKILLS.map(s => s.fam)).size === W.SKILLS.length);
  const syn = mineCards.filter(c => /^a synonym for /.test(c.name)), ant = mineCards.filter(c => /^the opposite of /.test(c.name));
  ok("a synonym card asks about a new word of its own stage and its back is that word's synonym line", syn.length === 7 && syn.every(c => { const r = rows.find(x => x.w === c.name.slice(14)); return r && r.st === c.stage && r.syn === c.def && !had.has(r.w); }));
  ok("an antonym card asks about a new word of its own stage and its back is not one of that word's synonyms", ant.length === 6 && ant.every(c => { const r = rows.find(x => x.w === c.name.slice(16)); return r && r.st === c.stage && !had.has(r.w) && r.syn.split(", ").indexOf(c.def) < 0; }));
  const pick = mineCards.filter(c => /^(which is stronger|kinder word): /.test(c.name));
  ok("a stronger or kinder card: its back is one of its two words", pick.length === 20 && pick.every(c => { const m = /: (.+) or (.+)$/.exec(c.name); return m && (c.def === m[1] || c.def === m[2]) && m[1] !== m[2]; }));
  const roots = mineCards.filter(c => /^the root in /.test(c.name));
  ok("a shared-root card: both words hold the root on its back, and no two roots mean the same", roots.length === 10 && roots.every(c => { const m = /^the root in (.+) and (.+)$/.exec(c.name), r = c.def.split(": "); return r.length === 2 && m[1].indexOf(r[0]) >= 0 && m[2].indexOf(r[0]) >= 0; }) && new Set(roots.map(c => c.def.split(": ")[1])).size === 10, roots.filter(c => { const m = /^the root in (.+) and (.+)$/.exec(c.name), r = c.def.split(": "); return m[1].indexOf(r[0]) < 0 || m[2].indexOf(r[0]) < 0; }).map(c => c.name));
  ok("allusions: myths on Stage 30, the Bible and books on Stage 33", ["an Achilles heel", "a Trojan horse", "the Midas touch"].every(n => mineCards.some(c => c.name === n && c.stage === 30)) && ["a Good Samaritan", "David and Goliath", "a Scrooge", "Jekyll and Hyde"].every(n => mineCards.some(c => c.name === n && c.stage === 33)));
}
ok("version 5, still the words family; the description still starts with the older one and names 7th and 8th grade; same id and title", U.starterVer === 5 && U.family === "words" && U.desc.indexOf(U0.desc) === 0 && /7th and 8th grade/.test(U.desc) && U.title === U0.title && U.id === "first_vocabulary");
ok("the grade starts are the ones before; none is added here", J(U.gradeStart) === J(U0.gradeStart));
ok("a fresh record on every call; the how-tos, First 100 Words and the roots unit are untouched", W.STARTER_UNITS.first_vocabulary() !== U && J(W.STARTER_HOWTO) === J(W0.STARTER_HOWTO) && J(W.STARTER_UNITS.first_words()) === J(W0.STARTER_UNITS.first_words()) && J(W.STARTER_UNITS["word" + "_roots"]()) === J(W0.STARTER_UNITS["word" + "_roots"]()));

console.log("\n4. REPLAY — a family that already has the unit");
{ const w = world();
  const copy = JSON.parse(J(U0)); copy.enrolled = { lucy: true, milo: true }; copy.kidStage = { lucy: { stage: 2, subject: "", knows: "", map: "", ts: 1, via: "attach" }, milo: { stage: 22, subject: "", knows: "", map: "", ts: 2 } };
  w.G.unitStudies.first_vocabulary = copy;
  // milo was given Stages 21 and 22 (words and Word Skills cards on his list): Stage 25's new lower-level cards are not his yet
  [21, 22].forEach(n => W0._ustCards(U0, n).forEach(c => w.G.masteryData.milo_custom_items.push({ cat: c._dk, name: c.name })));
  w.G.masteryData.milo.push({ id: "m1", subject: "Word Skills", prompt: "personification", status: "active", tier: "weekly" }, { id: "m2", subject: "Vocabulary", prompt: "copious", status: "introduction", tier: "daily" });
  const before = J(w.G.masteryData), ks0 = J(copy.kidStage), stL = J(w.unitStageStatus(copy, "lucy")), stM = J(w.unitStageStatus(copy, "milo"));
  ok("the unit's row offers ＋ Add the new stages: 9 stages, 196 words and 101 skill cards", (p => p && p.stages === 9 && p.cards === 297)(w.suPending(copy)), w.suPending(copy));
  const P = w.suPlan("first_vocabulary", 5);
  ok("the plan is OK: version 4 → 5", P.ok !== false && P.sum && P.sum.from === 4 && P.sum.to === 5 && P.writes.length > 0, P.why);
  const paths = P.writes.map(x => x.path), unitPath = /^unitStudies\/first_vocabulary\/(decks\/0\/cards\/\d+|decks\/2\/cards\/\d+|stages\/\d+|starterVer)$/;
  ok("it writes only inside the unit: new cards after the ones there, 9 stages and the version; every write is to one card, one stage or the version", paths.every(p => unitPath.test(p)) && paths.filter(p => /decks\/0\/cards\//.test(p)).length === 196 && paths.filter(p => /decks\/0\/cards\//.test(p)).every(p => +p.split("/").pop() >= NV0) && paths.filter(p => /decks\/2\/cards\//.test(p)).length === 101 && paths.filter(p => /decks\/2\/cards\//.test(p)).every(p => +p.split("/").pop() >= NS0) && paths.filter(p => /\/stages\//.test(p)).length === 9 && paths.filter(p => /\/stages\//.test(p)).every(p => +p.split("/").pop() >= 31), paths.filter(p => !unitPath.test(p)));
  ok("no write touches a kid's place, list, an older card, an older stage or a picture", !paths.some(p => /kidStage|enrolled|visuals|decks\/1|^mastery/.test(p)));
  P.writes.forEach(x => { const k = x.path.replace("unitStudies/first_vocabulary/", "").split("/"); let o = copy; k.slice(0, -1).forEach(s => { o = o[s] = o[s] || {}; }); o[k[k.length - 1]] = JSON.parse(J(x.value)); });
  ok("after: the copy holds forty stages and three decks, nothing more to add", W._ustStagesWithCards(copy).length === 40 && copy.decks.length === 3 && w.suPending(copy) === null);
  ok("after: both stage records are the same records; planning changed no card, list or setting and wrote nothing", J(copy.kidStage) === ks0 && J(w.G.masteryData) === before && !w.G.writes.length);
  ok("after: both rows read the same — same stage, same counts, same ➡", J(w.unitStageStatus(copy, "lucy")) === stL && J(w.unitStageStatus(copy, "milo")) === stM);
  const top = JSON.parse(J(copy)); top.kidStage.milo.stage = 27; W._ustCards(top, 27).filter(c => c._dk === "Vocabulary").forEach((c, i) => w.G.masteryData.milo.push({ id: "t" + i, subject: "Vocabulary", prompt: c.name, status: "active", tier: "weekly" }));
  ok("after: with Stage 27 learned, ➡ now leads on to Stage 28 (7th grade words) instead of ending", (s => s.stage === 27 && s.next && s.next.n === 28)(w.unitStageStatus(top, "milo")), w.unitStageStatus(top, "milo"));
}

console.log("\n5. REPLAY — the hook-ups, and a new 7th grader");
{ const w = world(), w0 = world({ before: true }); const u = w.G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary(); w0.G.unitStudies.first_vocabulary = w0.STARTER_UNITS.first_vocabulary();
  ["lucy", "ellis", "lincoln"].forEach((kid, i) => { const a = w.uaPlanAttach("first_vocabulary", kid, 111 * (i + 1)), b = w0.uaPlanAttach("first_vocabulary", kid, 111 * (i + 1));
    ok(kid + "'s hook-up lands on the same stage and its plan is the plan from before, write for write", a.ok !== false && w.uaSpec(u, kid).stage === w0.uaSpec(w0.G.unitStudies.first_vocabulary, kid).stage && J(a.writes) === J(b.writes), [a.writes.length, b.writes.length]); });
  const start = (n) => { const r = w._ustApply(u, "milo", n); u.enrolled = u.enrolled || {}; u.enrolled.milo = true; u.kidStage = u.kidStage || {}; u.kidStage.milo = { stage: n, subject: "", knows: "", map: "" }; return r; };
  const r = start(28), got = w.G.masteryData.milo, S = w.G.masteryData.milo_settings, first = W._ustCards(U, 28).filter(c => c._dk === "Vocabulary").map(c => c.name);
  ok("a new 7th grader started on Stage 28: the first three words and the first two stronger-word cards, being learned", r && J(got.filter(i => i.subject === "Vocabulary").map(i => i.prompt)) === J(first.slice(0, 3)) && J(got.filter(i => i.subject === "Word Skills").map(i => i.prompt)) === '["degree of a word","which is stronger: glad or jubilant"]' && got.every(i => i.status === "introduction"), got.map(i => i.prompt));
  ok("the backs are saved; no word of an earlier stage is handed over", S.definitions[first[0]] === voc.cards.find(c => c.name === first[0]).def && !w.G.masteryData.milo_custom_items.some(x => x.name === "copious" || x.name === "two meanings: harbor"));
  got.forEach(i => { if (i.subject === "Vocabulary") i.status = "active"; });
  first.forEach((n, i) => { if (!got.some(x => x.subject === "Vocabulary" && x.prompt === n)) got.push({ id: "m" + i, subject: "Vocabulary", prompt: n, status: "active", tier: "weekly" }); });
  const s2 = w.unitStageStatus(u, "milo");
  ok("the side deck does not hold the stage back, and Stage 29 is next", s2.total === first.length && s2.on === first.length && s2.next && s2.next.n === 29, [s2.total, s2.on]);
  start(36);
  ok("the last stage is Stage 36 and nothing follows it", (s => s.stage === 36 && !s.next)(w.unitStageStatus(u, "milo")));
}

console.log("\n6. What the notebook is handed (window.haVocab34)");
ok("word(): the meaning, synonyms and example for every new word; an older word answers as before", rows.filter(r => !had.has(r.w)).every(r => { const x = API.word(r.w.toUpperCase()); return x && x.syn === r.syn && x.ex === r.ex && x.stage === r.st && x.def === r.def; }) && rowsOld.every(r => J(API.word(r.w)) === J(API0.word(r.w))) && API.word("zebra") === null);
ok("other(): a word from a far-off group of the same grade, never the word itself; an older word gets the same one as before", rows.filter(r => !had.has(r.w)).every((r, i) => { const o = API.other(r.w, i * 7 + 3), me = API.word(r.w); return o && o.w !== r.w && o.group !== me.group && (o.stage >= 33) === (me.stage >= 33) && o.stage >= 28; }) && rowsOld.every((r, i) => J(API.other(r.w, i * 5 + 1)) === J(API0.other(r.w, i * 5 + 1))));
{ const all = skd.cards.map((c, i) => [c, API.ask(c.name, i * 13 + 5), i * 13 + 5]), terms = SKILLS.reduce((o, s) => o.concat(s.cards.filter(x => x[2]).map(x => x[0])), []);
  ok("ask(): an older card is asked exactly as before", all.slice(0, NS0).every(a => J(a[1]) === J(API0.ask(a[0].name, a[2]))));
  ok("ask(): a card that names an idea is never asked on paper", J(terms) === J(["degree of a word", "allusion", "word family", "verbal irony", "pun"]) && all.filter(a => terms.indexOf(a[0].name) >= 0).every(a => a[1] === null));
  const real = all.slice(NS0).filter(a => terms.indexOf(a[0].name) < 0);
  ok("ask(): every other new card makes a question with one right choice from its own back and a different wrong one", real.length === 96 && real.every(a => a[1] && a[1].q && a[1].right && a[1].wrong && a[1].right !== a[1].wrong && a[0].def.indexOf(a[1].right) >= 0 && a[0].def.indexOf(a[1].wrong) < 0), real.filter(a => !a[1] || a[1].right === a[1].wrong || a[0].def.indexOf(a[1].right) < 0 || a[0].def.indexOf(a[1].wrong) >= 0).map(a => a[0].name));
  ok("ask(): the question never holds the right choice; not a card of the deck → null", real.every(a => a[1].q.toLowerCase().indexOf(a[1].right.toLowerCase()) < 0) && API.ask("myriad", 1) === null && API.ask("the root in apple and pear", 1) === null && API.ask("", 1) === null, real.filter(a => a[1].q.toLowerCase().indexOf(a[1].right.toLowerCase()) >= 0).map(a => a[0].name));
  const q = n => API.ask(n, 4);
  ok("ask(): a shared root — the two words, what the root means, another root's meaning as the wrong choice", (a => a.q === "Belligerent and bellicose share a root. What does that root mean?" && a.right === "war" && a.w === "bell" && /^(to go|to believe|to look|good|time|to hear|hand|to say|to break)$/.test(a.wrong))(q("the root in belligerent and bellicose")));
  ok("ask(): stronger, kinder, an analogy, an allusion and an ironic line are asked the way the 5th–6th cards are", (a => a.q === "Which word is stronger?" && a.right === "jubilant" && a.wrong === "glad")(q("which is stronger: glad or jubilant")) && (a => a.q === "Which word sounds kinder?" && a.right === "resolute" && a.wrong === "bullheaded")(q("kinder word: resolute or bullheaded")) && (a => a.q === "Finish it: chapter is to book as act is to _____" && a.right === "play" && !/\(/.test(a.wrong))(q("chapter is to book as act is to")) && (a => a.q === "What does \u201Can Achilles heel\u201D mean?" && a.right === "the one weak spot of someone who is otherwise strong")(q("an Achilles heel")) && (a => a.right === "not clear at all")(q("as clear as mud")));
}

console.log("\n7. The notebook: Word Meanings in the 7th–8th grade library notebook");
const A = "  // NB_VOCAB78_START", B = "  // NB_VOCAB78_END\n\n", na = NBSRC.indexOf(A), nb = NBSRC.indexOf(B), nbMine = NBSRC.slice(na, nb);
ok("notebooks.js: one NB_VOCAB78 block right after NB_VOCAB56_END, dated, writes nothing, no \u{1F500}", na > 0 && nb > na && NBSRC.indexOf(A, na + 1) < 0 && NBSRC.slice(0, na).endsWith("  // NB_VOCAB56_END\n\n") && /2026-12-28/.test(nbMine) && !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/i.test(nbMine) && nbMine.indexOf("\u{1F500}") < 0);
{ const a = (NBSRC.slice(0, na) + NBSRC.slice(nb + B.length)).split("\n"), b = FX.nb(NBSRC).split("\n"), diff = a.filter((l, i) => l !== b[i]);
  ok("one other notebooks.js line changed (the library's Word meanings hook-up); the fixture puts it back", a.length === b.length && diff.length === 1 && /v78Lib\(band, ctx, wn\)/.test(diff[0])); }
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
const qs = (pg) => part(pg, "vc-which").split('<div class="vc-q"').slice(1).map(h => ({ q: txt(h.slice(h.indexOf(">") + 1, h.indexOf('<span class="vc-picks"'))).replace(/^\d+\. /, ""), picks: (h.match(/<span class="vc-pick"[^>]*>([^<]*)<\/span>/g) || []).map(txt) }));
const L7 = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }, L8 = { kidName: "Taylor", grade: "8th grade", notebookType: "lib78" }, L6 = { kidName: "Taylor", grade: "6th grade", notebookType: "lib56" };
const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Sight Words", prompt: "the", status: "introduction" }];
const cardsOf = n => W._ustCards(U, n).filter(c => c._dk === "Vocabulary").map(c => c.name);
const g7w = cardsOf(28), g8w = cardsOf(33);
const seventh = other.concat(g7w.slice(0, 9).map(w => C(w)), g7w.slice(9, 12).map(w => C(w, "introduction")), [C(g7w[15], "parked"), C("degree of a word", "active", "Word Skills"), C("which is stronger: glad or jubilant", "introduction", "Word Skills"), C("an Achilles heel", "active", "Word Skills")]);
const eighth = other.concat(g8w.slice(0, 12).map(w => C(w)), g8w.slice(12, 15).map(w => C(w, "introduction")), [C("the root in belligerent and bellicose", "introduction", "Word Skills"), C("as clear as mud", "active", "Word Skills")]);
const SKQ = /^Which word is stronger\?|^Which word sounds kinder\?|^Finish it: |^What does “|share a root\. What does that root mean\?$/;
[["7th grade", L7, seventh, g7w.slice(9, 12), g7w.slice(0, 9), g7w[15]], ["8th grade", L8, eighth, g8w.slice(12, 15), g8w.slice(0, 12), ""]].forEach(([label, ex, items, learn, known, parked]) => {
  const g = NB.generate("zed", ctx("zed", items, ex)), g0 = OLD.generate("zed", ctx("zed", items, ex)), pg = page(g), cs = chips(pg), q = qs(pg);
  ok(label + ": the 7th–8th library notebook gains one Word Meanings page; before it had none", pg && !page(g0) && g.student.split('<div class="page-label">Word Meanings — Week').length === 2);
  ok(label + ": five words — the three being learned first, then learned ones; never a parked card or a word that is not the child's", cs.length === 5 && J(cs.slice(0, 3)) === J(learn) && cs.slice(3).every(w => known.indexOf(w) >= 0) && (!parked || cs.indexOf(parked) < 0), cs);
  ok(label + ": the Which one? box has asks from the child's own Word Skills cards, each with two choices", q.length >= 2 && q.every(x => x.picks.length === 2 && x.picks[0] !== x.picks[1]) && q.some(x => SKQ.test(x.q)), q.map(x => x.q));
  ok(label + ": taking the page out leaves the notebook that printed before", g.student.replace(pg, "") === g0.student || g.student.length - pg.length === g0.student.length);
  ok(label + ": the grown-up's guide names the page and its words", /Word meanings/.test(txt(g.companion || g.guide || g.parent || J(g))) );
});
{ const none = other.concat([C("glad", "active", "Sight Words")]);
  ok("no Vocabulary cards: the 7th–8th notebook is byte for byte the notebook before", J(NB.generate("zed", ctx("zed", none, L7))) === J(OLD.generate("zed", ctx("zed", none, L7))));
  ok("only parked Vocabulary cards: no page", !page(NB.generate("zed", ctx("zed", other.concat(g7w.slice(0, 4).map(w => C(w, "parked"))), L7))));
  const six = other.concat(cardsOf(21).slice(0, 8).map(w => C(w)));
  ok("the 5th–6th library notebook is byte for byte the one before", J(NB.generate("zed", ctx("zed", six, L6))) === J(OLD.generate("zed", ctx("zed", six, L6))));
  ok("the built-in notebooks are byte for byte the ones before", ["lincoln", "ellis", "lucy"].every(k => J(NB.generate(k, ctx(k, six))) === J(OLD.generate(k, ctx(k, six)))));
  const wk = n => chips(page(NB.generate("zed", ctx("zed", seventh, L7, "week" + n)))).slice(3).join(",");
  ok("the learned words take turns from week to week", new Set([16, 17, 18, 19].map(wk)).size > 1);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

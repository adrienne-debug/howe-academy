/*
 * Node tests — 🔗 LINVOCAB: the 6th grader's own Vocabulary words are hooked up to First Vocabulary (Adrienne 2026-12-25: "what
 * we did for each age group to close the gaps please do for 5th 6th … and make sure all is hooked up to the lower subjects that
 * would be applicable"; the 5th–6th build list, piece 17).
 *   · one marked block right after VOCAB56, a row made when it is read, writes nothing;
 *   · REPLAY — his hook-up: Stage 16 (the first 5th grade stage with a word not on his ladder), his 40 cards kept and counted,
 *     the stage's words he lacks at the END of his list, no card, card style or other kid touched;
 *   · the other kids' rows are as they were; another family never reads the row; without the block there is no row.
 *   run: node test_lin_vocab.js
 */
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const LADDER = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "word_of_day.json"), "utf8"));
const FX = require("./test_fixtures/lin_vocab_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify;
const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
const la = src.indexOf("// LOOSEDECKS_START"), va = src.indexOf("// VOCAB34_END") + "// VOCAB34_END\n".length;
const ma = src.indexOf("// VOCAB56_START"), mb = src.indexOf("// VOCAB56_END");
const mine = src.slice(ma, mb + "// VOCAB56_END\n".length), older = src.slice(la, va);
const xa = src.indexOf("// LINVOCAB_START"), xb = src.indexOf("// LINVOCAB_END");
const LIN = src.slice(xa, xb);
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "ftPlain", "ftIsFactCard", "_mastVisNorm", "haKeyOk", "haKey", "_wrKeys", "_wrMatch"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const DEFS = new Function(VOCAB + "; return MAST_VOCAB_DEFS;")();
const BANKS = new Function(src.slice(src.indexOf("const MAST_LINCOLN_BANK={"), src.indexOf("const MAST_FLASH_KIDS=")) + "; return {n:MAST_LINCOLN_BANK,e:MAST_ELLIS_BANK,l:MAST_LUCY_BANK};")();
const NV = BANKS.n["Vocabulary"], EV = BANKS.e["Vocabulary"], LV = BANKS.l["Vocabulary"], NR = BANKS.n["Greek & Latin Roots"];
const KEYOK = n => !/[.#$\[\]\/]/.test(n);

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
      lincoln: [{ id: "lin_m1", subject: "Math Facts", prompt: "25% of 80", status: "active", tier: "monthly" }].concat(mk("lin_V", NV, o.nOn == null ? 37 : o.nOn, o.nL == null ? 3 : o.nL)),
      lincoln_custom_items: [], lincoln_settings: { cat_modes: { Vocabulary: "flip" }, cat_intro_max: { Vocabulary: 3 }, definitions: {} }, lincoln_bank_order: {},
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
    ${older}
    ${mine}
    ${o.before ? "" : LIN}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaSpec, uaPlanAttach, looseFrontier, _ustApply, _ustCards, _ustStagesWithCards, _ustFamilies, unitStageStatus, suPlan, suPending, window, _wrMatch,
      frontier:v34Frontier, SETS:V34_SETS, SKILLS:V34_SKILLS, ask34:v34Ask, V56:(typeof V56_SETS!=="undefined"?{SETS:V56_SETS,SKILLS:V56_SKILLS}:null) };`)(G, db, BANKS);
  w.G = G; return w;
}

console.log("1. The block");
ok("one LINVOCAB block, right after VOCAB56_END, dated, with her words", xa > 0 && xb > xa && src.indexOf("// LINVOCAB_START", xa + 1) < 0 && src.slice(0, xa).endsWith("// VOCAB56_END\n") && /2026-12-25/.test(LIN) && /please do for 5th 6th/.test(LIN.replace(/\n\/\/\s*/g, " ")) && /2026-12-18/.test(LIN));
{ const code = LIN.replace(/\/\/[^\n]*/g, "");
  ok("the block writes nothing (no db, no set/update/remove, no storage)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage|HA_LS/.test(code));
  ok("no \u{1F500} in the block, and no unit id written out beyond its own unit's row table", LIN.indexOf("\u{1F500}") < 0 && !/_path\b|_starters\b/.test(code)); }
ok("the fixture cuts exactly the block; a tree without it is returned as it is", FX.out(src) === src.slice(0, xa) + src.slice(xb + "// LINVOCAB_END\n".length) && FX.out(FX.out(src)) === FX.out(src) && FX.out(src).indexOf("LINVOCAB") < 0 && typeof FX.controlChain === "string");
ok("the vocabulary fixture takes it out first", require("./test_fixtures/vocab56_out.js").out(src).indexOf("LINV_") < 0);

console.log("\n2. REPLAY — his hook-up");
{ const w = world(); const u = w.G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary();
  const cards0 = J(w.G.masteryData.lincoln), set0 = J(w.G.masteryData.lincoln_settings);
  const spec = w.uaSpec(u, "lincoln");
  ok("his row: Stage 16, the first 5th grade stage with a word not on his ladder yet", spec && spec.stage === 16 && spec.keepLater && spec.strayOk && spec.fill && spec.backs && spec.newDeckStyle && w.frontier(u, "lincoln", 16) === 16, spec);
  const P = w.uaPlanAttach("first_vocabulary", "lincoln", 333), paths = P.writes.map(x => x.path);
  ok("the plan is OK", P.ok !== false && !P.why && P.writes.length > 0, P.why);
  ok("it puts him in the unit on Stage 16", P.writes.some(x => x.path === "unitStudies/first_vocabulary/enrolled/lincoln" && x.value === true) && P.writes.some(x => x.path === "unitStudies/first_vocabulary/kidStage/lincoln" && x.value.stage === 16 && x.value.via === "attach"));
  ok("HOOKSTART: only cards of Word Skills, the deck new to him, start; each has its answer", (a => a.length > 0 && a.every(x => x.value.subject === "Word Skills" && x.value.status === "introduction" && x.value.answer && Number(x.path.split("/").pop()) >= w.G.masteryData.lincoln.length))(P.writes.filter(x => /^mastery\/lincoln\//.test(x.path))));
  ok("no write touches a card of his, his card styles for Vocabulary, or another kid", !paths.some(p => (/^mastery\/lincoln\//.test(p) && Number(p.split("/").pop()) < w.G.masteryData.lincoln.length) || /^mastery\/lincoln$|cat_modes\/Vocabulary|cat_intro_max\/Vocabulary|lucy|ellis|milo/.test(p)), paths.filter(p => /^mastery\/lincoln\/|lucy|ellis|milo/.test(p)));
  const adds = P.writes.filter(x => /^mastery\/lincoln_custom_items\/\d+$/.test(x.path)).map(x => x.value);
  const st = w._ustCards(u, 16), lack = st.filter(c => c._dk === "Vocabulary" && NV.indexOf(c.name) < 0).map(c => c.name);
  ok("the Stage 16 words he lacks join the end of his list, in the stage's order, as plain entries", lack.length > 0 && J(adds.filter(a => a.cat === "Vocabulary").map(a => a.name)) === J(lack) && adds.every(a => J(Object.keys(a)) === '["cat","name"]'), [lack.length, adds.length]);
  ok("every Vocabulary card he has counts: none is a stray, no back differs", w.G.masteryData.lincoln.filter(i => i.subject === "Vocabulary").length === 40 && P.sum.liveKept + (P.sum.earlier || 0) + P.sum.later === 40 && !P.sum.stray.length && !P.sum.backDiffers.length, P.sum);
  ok("every one of his 40 words is a card of the unit", NV.length === 40 && NV.every(n => u.decks[0].cards.some(c => c.name === n)));
  ok("planning wrote nothing and changed nothing of his", !w.G.writes.length && J(w.G.masteryData.lincoln) === cards0 && J(w.G.masteryData.lincoln_settings) === set0);
  const w2 = world({ before: true }); const u2 = w2.G.unitStudies.first_vocabulary = w2.STARTER_UNITS.first_vocabulary();
  ok("without the block there is no row for him", !w2.uaSpec(u2, "lincoln") && !Object.prototype.hasOwnProperty.call(w2.UA_ATTACH.first_vocabulary, "lincoln"));
  ok("the other kids' rows are as they were", J(w.uaSpec(u, "ellis")) === J(w2.uaSpec(u2, "ellis")) && J(w.uaSpec(u, "lucy")) === J(w2.uaSpec(u2, "lucy")) && w.UA_ATTACH.first_vocabulary.lucy.stage === 2);
  const w3 = world({ howe: false }); const u3 = w3.G.unitStudies.first_vocabulary = w3.STARTER_UNITS.first_vocabulary();
  ok("another family never reads the row", !w3.uaSpec(u3, "lincoln"));
  // a copy that has not had ＋ Add the new stages yet
  const w4 = world(), w0 = world({ before: true });
  const old = JSON.parse(J(w0.STARTER_UNITS.first_vocabulary())); old.stages = old.stages.filter(s => s.n < 16); old.decks.forEach(d => { d.cards = d.cards.filter(c => !(c.stage >= 16)); });
  w4.G.unitStudies.first_vocabulary = old; const P4 = w4.uaPlanAttach("first_vocabulary", "lincoln", 1);
  ok("before ＋ Add the new stages the hook-up says to tap that first and writes nothing", !P4.writes.length && /Add the new stages/.test(P4.why), P4.why);
  // all of Stage 16 on his ladder → the next one
  const w5 = world(); const u5 = w5.G.unitStudies.first_vocabulary = w5.STARTER_UNITS.first_vocabulary();
  w5._ustCards(u5, 16).filter(c => c._dk === "Vocabulary").forEach((c, i) => w5.G.masteryData.lincoln.push({ id: "x" + i, subject: "Vocabulary", prompt: c.name, status: "active", tier: "weekly" }));
  ok("with all of Stage 16 on his ladder his row moves to Stage 17", w5.uaSpec(u5, "lincoln").stage === 17);
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

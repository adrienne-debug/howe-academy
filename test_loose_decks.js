/*
 * Node tests — 👀📚 LOOSEDECKS: Lucy's two loose drill decks become units (Dad's go 2026-12-22, item 7 of the 1st–2nd grade
 * list: "Move Lucy's loose drills into units: sight words … and vocabulary"; his rule 2026-12-18: everything a kid learns
 * comes from a unit that is on for them).
 *   · first_words (👀 First 100 Words) = the 100 most-used words, 4 stages of 25, on the "Sight Words" deck; her built-in list
 *     is this list in this order; first_vocabulary (📚 First Vocabulary) = her 30 words, 3 stages, backs = MAST_VOCAB_DEFS;
 *   · her hook-up (UNITATTACH) lands on the first stage not yet all on the ladder (looseFrontier), writes enrolled + kidStage
 *     and (First 100 Words only) the words of that stage her list lacks — never a card, a card style, a back, the notebook;
 *   · every card she has is byte-identical after; a word Mom added herself stays; later-stage cards stay;
 *   · refusals (a kid, ?dryrun=1) write nothing; another family's "lucy" is not locked; another kid joins the stock way;
 *   · the next stage (the stock ➡) never makes a second card for a word she holds.
 * A made-up Lucy (her live cards are not in the repo).
 *   run: node test_loose_decks.js
 */
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify;
const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
const la = src.indexOf("// LOOSEDECKS_START"), lb = src.indexOf("// LOOSEDECKS_END");
const mine = src.slice(la, lb);
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const LBANK = new Function(src.slice(src.indexOf("const MAST_LUCY_BANK={"), src.indexOf("const MAST_FLASH_KIDS=")) + "; return MAST_LUCY_BANK;")();
const SW = LBANK["Sight Words"], VO = LBANK["Vocabulary"];

ok("one LOOSEDECKS block, right after PACKAUTO and outside the STARTER_UNITS block", la > 0 && lb > la && src.indexOf("// LOOSEDECKS_START", la + 1) < 0 && la > src.indexOf("// STARTER_UNITS_END") && src.slice(0, la).endsWith("// PACKAUTO_END\n"));
ok("the block writes nothing (no db, no set/update/remove)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage/.test(mine));
ok("the block names no other kid", !/julian|ellis|lincoln|caleb/i.test(mine));

// cards(kid, deck, names, nOn, nLearn): the first nOn on the ladder, the next nLearn being learned
const mk = (deck, names, nOn, nLearn) => names.slice(0, nOn + nLearn).map((n, i) => i < nOn
  ? { id: "luc_" + deck[0] + i, subject: deck, type: deck.toLowerCase(), prompt: n, status: "active", tier: ["weekly", "bi_weekly", "monthly"][i % 3], next_due: 200 + i, review_mode: deck === "Vocabulary" ? "flip" : "flash", drop_count: i % 2, consecutive_correct: 3, tally_dots: 5 }
  : { id: "luc_" + deck[0] + i, subject: deck, type: deck.toLowerCase(), prompt: n, status: "introduction", tier: "daily", tally_dots: 2, review_mode: deck === "Vocabulary" ? "flip" : "flash" });

function world(o) {
  o = o || {};
  const items = [{ id: "luc_m1", subject: "Math Facts", prompt: "1+1", status: "active", tier: "monthly", next_due: 210 }]
    .concat(mk("Sight Words", SW, o.sw == null ? 40 : o.sw, o.swL == null ? 3 : o.swL), mk("Vocabulary", VO, o.vo == null ? 14 : o.vo, o.voL == null ? 3 : o.voL), o.extra || []);
  const G = { writes: [], rendered: 0, content: { innerHTML: "" }, mom: o.mom !== false, dry: !!o.dry, howe: o.howe,
    masteryData: { lucy: items, lucy_custom_items: [{ cat: "Math Facts", name: "9+9" }], lucy_settings: { cat_modes: { "Sight Words": "flash", Vocabulary: "flip" }, cat_intro_max: { "Sight Words": 2 }, definitions: {}, auto_pull: true }, lucy_bank_order: {}, caleb: [], caleb_custom_items: [], caleb_settings: {} },
    currData: { subjects: { lucy: {}, caleb: {} }, done: {} }, unitStudies: {} };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "LBANK", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    ${o.howe === false ? "const HA_IS_HOWE=false;" : ""}
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){ G.rendered++; } const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } let masteryKid="lucy"; function subjName(k,s){ return s; }
    const MAST_BANK_MAP={lucy:LBANK,caleb:{}}; ${VOCAB}
    ${GATE}
    ${block}
    ${mine}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, FW_STAGES, FV_STAGES, MAST_VOCAB_DEFS, uaSpec, uaLocked, uaHooked, uaPlanAttach, uaApplyAttach, uaAttachOpen, uaAttachHtml, looseFrontier, looseSpec, _ustApply, _ustCards, unitStageStatus, mastFullBank, pkuUnitId:(typeof pkuUnitId==="function"?pkuUnitId:null) };`)(G, db, LBANK);
  if (!o.noUnit) { G.unitStudies.first_words = w.STARTER_UNITS.first_words(); G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary(); }
  w.G = G; return w;
}
const tick = () => new Promise(r => setTimeout(r, 0));

(async () => {
  // ── the two units ──
  { const w = world(), fw = w.STARTER_UNITS.first_words(), fv = w.STARTER_UNITS.first_vocabulary();
    const names = fw.decks[0].cards.map(c => c.name);
    ok("First 100 Words: one Sight Words flash deck, 100 different words, 4 stages of 25, three new at a time", fw.decks.length === 1 && fw.decks[0].key === "Sight Words" && fw.decks[0].mode === "flash" && fw.decks[0].introCap === 3 && names.length === 100 && new Set(names).size === 100 && J([1, 2, 3, 4].map(n => w._ustCards(fw, n).length)) === "[25,25,25,25]" && fw.stages.length === 4 && fw.nbInsert === false);
    ok("Lucy's built-in Sight Words list IS this list, in this order (85 of the 100)", SW.length === 85 && J(names.filter(n => SW.indexOf(n) >= 0)) === J(SW));
    ok("the 15 her list lacks", J(names.filter(n => SW.indexOf(n) < 0)) === J("and a that with this or word use an up them write number people oil".split(" ")));
    ok("families of five, named by their words", w._ustCards(fw, 1)[0].family === "Words 1\u201325 \u00b7 the of and a to" && new Set(fw.decks[0].cards.map(c => c.family)).size === 20);
    ok("no word card has a back (a sight word is read, not explained)", fw.decks[0].cards.every(c => c.def == null));
    const vn = fv.decks[0].cards.map(c => c.name);
    ok("First Vocabulary: one Vocabulary flip deck = her 30 words in her order, stages of 12, 8 and 10", fv.decks.length === 1 && fv.decks[0].key === "Vocabulary" && fv.decks[0].mode === "flip" && J(vn) === J(VO) && J([1, 2, 3].map(n => w._ustCards(fv, n).length)) === "[12,8,10]" && fv.nbInsert === false);
    ok("every back is MAST_VOCAB_DEFS's own, byte for byte", fv.decks[0].cards.every(c => typeof c.def === "string" && c.def === w.MAST_VOCAB_DEFS[c.name]));
    ok("fresh object per call; ids match the registry keys", w.STARTER_UNITS.first_words() !== fw && fw.id === "first_words" && fv.id === "first_vocabulary" && fw.starter === fw.id && fv.starter === fv.id);
    ok("the Sight Words Path keeps its deck for the Pre-K starter lookup (it comes first)", !w.pkuUnitId || w.pkuUnitId("Sight Words") === "sight_words_path");
    ok("a How-to for Vocabulary ships with the unit", w.STARTER_HOWTO.Vocabulary && /mean/.test(w.STARTER_HOWTO.Vocabulary.kid));
    ok("kid-safe: no 🔀 and the backs are not shown in the block's own text", mine.indexOf("\u{1F500}") < 0);
  }

  // ── where she is ──
  { const w = world(), fwU = w.G.unitStudies.first_words, fvU = w.G.unitStudies.first_vocabulary;
    ok("40 on the ladder + 3 learning → First 100 Words stage 2 (stage 1's 20 are all on; one stage-2 word is still being learned)", w.looseFrontier(fwU, "lucy") === 2);
    ok("14 on + 3 learning → First Vocabulary stage 2", w.looseFrontier(fvU, "lucy") === 2);
    ok("no cards at all → stage 1", world({ sw: 0, swL: 0, vo: 0, voL: 0 }).looseFrontier(fwU, "lucy") === 1);
    ok("every word on the ladder → the last stage", (x => x.looseFrontier(fwU, "lucy") === 4 && x.looseFrontier(fvU, "lucy") === 3)(world({ sw: 85, swL: 0, vo: 30, voL: 0 })));
    ok("exactly stage 1 on the ladder, nothing started after → stage 2", world({ sw: 20, swL: 0 }).looseFrontier(fwU, "lucy") === 2);
    ok("a parked word holds the stage", (x => { x.G.masteryData.lucy[3].status = "parked"; return x.looseFrontier(fwU, "lucy") === 1; })(world()));
    ok("the row is made when read: stage + fill + strayOk + keepLater", J(w.UA_ATTACH.first_words.lucy) === J({ stage: 2, fill: true, strayOk: true, keepLater: true }) && J(Object.keys(w.UA_ATTACH.first_words)) === '["lucy"]' && J(Object.keys(w.UA_ATTACH.first_vocabulary)) === '["lucy"]');
    ok("before the unit is added the row still reads (from the code's record)", world({ noUnit: true }).looseSpec("first_words", "lucy").stage === 2);
  }

  // ── First 100 Words: the plan and the Yes ──
  { const w = world(), before = J(w.G.masteryData), P = w.uaPlanAttach("first_words", "lucy", 111);
    ok("the plan is OK at stage 2 · Words 26–50", P.ok && P.sum.stage === 2 && P.sum.label === "Words 26\u201350", P.why);
    ok("21 stage cards kept (20 on the ladder, 1 learning), 20 earlier, 2 later, no stray", P.sum.liveKept === 21 && P.sum.onLadder === 20 && P.sum.learning === 1 && P.sum.earlier === 20 && P.sum.later === 2 && !P.sum.stray.length, P.sum);
    ok("writes: enrolled, kidStage, and the 4 stage words her list lacks — nothing else", P.writes.length === 6 && P.writes[0].path === "unitStudies/first_words/enrolled/lucy" && P.writes[0].value === true
      && P.writes[1].path === "unitStudies/first_words/kidStage/lucy" && J(P.writes[1].value) === J({ stage: 2, subject: "", knows: "", map: "", ts: 111, via: "attach" })
      && J(P.writes.slice(2).map(x => [x.path, x.value])) === J(["or", "word", "use", "an"].map((n, i) => ["mastery/lucy_custom_items/" + (1 + i), { cat: "Sight Words", name: n }])), P.writes);
    ok("no write touches a card, a setting, a back or the notebook", P.writes.every(x => /^unitStudies\/first_words\/(enrolled|kidStage)\/lucy$|^mastery\/lucy_custom_items\/\d+$/.test(x.path)));
    ok("the next new cards are her own list's next words, same as today", J(P.sum.next10Before) === J(P.sum.next10After.slice(0, P.sum.next10Before.length)) && P.sum.next10After[0] === SW[43], [P.sum.next10Before, P.sum.next10After]);
    ok("planning changed nothing in memory", J(w.G.masteryData) === before && !w.G.writes.length);
    ok("she is locked to the hook-up (the stock join is closed for her), another kid is not", w.uaLocked(w.G.unitStudies.first_words, "lucy") && !w.uaLocked(w.G.unitStudies.first_words, "caleb") && w._ustApply(w.G.unitStudies.first_words, "lucy", 1) === null);
    const cardsBefore = J(w.G.masteryData.lucy), setBefore = J(w.G.masteryData.lucy_settings);
    ok("Yes → one multi-path update", w.uaApplyAttach(P) === true && w.G.writes.length === 1 && w.G.writes[0][0] === "update" && w.G.writes[0][1] === "" && J(Object.keys(w.G.writes[0][2])) === J(P.writes.map(x => x.path)));
    await tick();
    ok("after: every card and every setting byte-identical", J(w.G.masteryData.lucy) === cardsBefore && J(w.G.masteryData.lucy_settings) === setBefore);
    ok("after: she is in the unit at stage 2, no longer locked", w.uaHooked(w.G.unitStudies.first_words, "lucy") && !w.uaLocked(w.G.unitStudies.first_words, "lucy") && w.G.unitStudies.first_words.kidStage.lucy.stage === 2);
    const st = w.unitStageStatus(w.G.unitStudies.first_words, "lucy");
    ok("her row reads 20 of 25 on the ladder, 1 learning, next = Words 51–75", st.total === 25 && st.on === 20 && st.learn === 1 && !st.ready && st.next && st.next.n === 3, st);
    ok("her list: her 85 first in her order, then the 4", (L => J(L.slice(0, 85)) === J(SW) && J(L.slice(85)) === '["or","word","use","an"]')(w.mastFullBank("lucy")["Sight Words"]));
    // the next stage, the stock way: no second card for a word she holds
    w.G.masteryData.lucy.forEach(i => { if (i.subject === "Sight Words") { i.status = "active"; i.tier = "weekly"; } });
    const n0 = w.G.masteryData.lucy.length, held = new Set(w.G.masteryData.lucy.filter(i => i.subject === "Sight Words").map(i => i.prompt));
    const r = w._ustApply(w.G.unitStudies.first_words, "lucy", 3);
    const added = w.G.masteryData.lucy.slice(n0);
    ok("➡ stage 3: new learning cards only for words she has no card for, up to HER number at a time (2)", r && added.length === 2 && added.every(i => i.subject === "Sight Words" && i.status === "introduction" && !held.has(i.prompt)), added);
    ok("➡ stage 3: no word is twice among her cards", (a => new Set(a).size === a.length)(w.G.masteryData.lucy.filter(i => i.subject === "Sight Words").map(i => i.prompt)));
    ok("➡ stage 3: her own 'new at a time' (2) is kept", w.G.masteryData.lucy_settings.cat_intro_max["Sight Words"] === 2);
  }

  // ── First Vocabulary: the plan and the Yes ──
  { const w = world(), P = w.uaPlanAttach("first_vocabulary", "lucy", 222);
    ok("the plan is OK at stage 2 · Where words", P.ok && P.sum.stage === 2 && P.sum.label === "Where words", P.why);
    ok("exactly two writes: enrolled + kidStage (her list already holds all 30)", P.writes.length === 2 && P.writes[0].path === "unitStudies/first_vocabulary/enrolled/lucy" && J(P.writes[1].value) === J({ stage: 2, subject: "", knows: "", map: "", ts: 222, via: "attach" }) && !P.sum.added.length);
    ok("5 stage cards kept (2 on the ladder, 3 learning), 12 earlier, no stray, no back differs", P.sum.liveKept === 5 && P.sum.onLadder === 2 && P.sum.learning === 3 && P.sum.earlier === 12 && !P.sum.stray.length && !P.sum.backDiffers.length, P.sum);
    const cardsBefore = J(w.G.masteryData.lucy), setBefore = J(w.G.masteryData.lucy_settings), custBefore = J(w.G.masteryData.lucy_custom_items);
    w.uaApplyAttach(P); await tick();
    ok("after Yes: cards, settings and her saved list byte-identical; in the unit at stage 2", J(w.G.masteryData.lucy) === cardsBefore && J(w.G.masteryData.lucy_settings) === setBefore && J(w.G.masteryData.lucy_custom_items) === custBefore && w.G.unitStudies.first_vocabulary.kidStage.lucy.stage === 2);
    ok("the hook-up card says her cards stay as they are", (h => /stay exactly as they are/.test(h) && /Hook up Lucy/.test(h))((w2 => { w2.uaAttachOpen("first_vocabulary", "lucy"); return w2.uaAttachHtml(w2.G.unitStudies.first_vocabulary, "lucy", v => String(v), () => ""); })(world())));
  }

  // ── edges and refusals ──
  { const w = world({ extra: [{ id: "luc_x", subject: "Sight Words", prompt: "because", status: "active", tier: "weekly" }] }), P = w.uaPlanAttach("first_words", "lucy", 1);
    ok("a word Mom added to the deck herself is named and left as it is; the plan still stands", P.ok && J(P.sum.stray) === '["Sight Words · because"]');
  }
  { const w = world({ dry: true }), P = w.uaPlanAttach("first_words", "lucy", 1);
    ok("?dryrun=1: Yes writes nothing", P.ok && w.uaApplyAttach(P) === false && !w.G.writes.length && !w.uaHooked(w.G.unitStudies.first_words, "lucy"));
  }
  { const w = world({ mom: false }), P = w.uaPlanAttach("first_words", "lucy", 1);
    ok("a kid's tap writes nothing", w.uaApplyAttach(P) === false && !w.G.writes.length);
  }
  { const w = world({ noUnit: true }), P = w.uaPlanAttach("first_words", "lucy", 1);
    ok("unit not added yet → the plan says to add it, no writes", !P.ok && /Add this unit first/.test(P.why) && !P.writes.length);
  }
  { const w = world({ howe: false });
    ok("another family's kid called lucy: no row, not locked, joins the stock way", w.uaSpec(w.G.unitStudies.first_words, "lucy") === null && !w.uaLocked(w.G.unitStudies.first_vocabulary, "lucy"));
  }
  { const w = world(), r = w._ustApply(w.G.unitStudies.first_words, "caleb", 1, "", "", "");
    ok("another kid joins First 100 Words the stock way: 3 learning cards, the first three words", r && J(w.G.masteryData.caleb.map(i => i.prompt + ":" + i.status)) === J(["the", "of", "and"].map(n => n + ":introduction")));
    const r2 = w._ustApply(w.G.unitStudies.first_vocabulary, "caleb", 1, "", "", "");
    ok("…and First Vocabulary: 3 learning cards with their backs, flip", r2 && (v => v.length === 3 && v.every(i => i.answer === w.MAST_VOCAB_DEFS[i.prompt]))(w.G.masteryData.caleb.filter(i => i.subject === "Vocabulary")) && w.G.masteryData.caleb_settings.cat_modes.Vocabulary === "flip");
  }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

/*
 * Node tests — 🖼️ PKVOCAB + NB_PICVOCAB: First Vocabulary gets a Pre-K and kindergarten level and its notebook page (Dad
 * 2026-12-23, of the new units: "should any of these have a prek and kindergarden level" … "and coordinating notebook pages go";
 * his rule 2026-12-18: everything a kid learns comes from a unit that is on for them, the notebook never ahead of the drill).
 *   · four easier stages IN FRONT of the unit's three (numbers −4 … −1): opposites, where words, feelings words, doing words —
 *     44 picture cards on their own "Picture Vocabulary" deck, every back short enough that Fact time never reads it out;
 *   · REPLAY — a family that already has the unit, with Lucy on Stage 2: after ＋ Add the new stages she is on the same stage with
 *     the same cards, the same row and the same ➡; no write touches a kid, a card of hers or a setting;
 *   · REPLAY — a new Pre-K child started on Opposites walks −4 → −3 → −2 → −1 → Stage 1 with the stock ➡;
 *   · Lucy's hook-up never lands on a Pre-K–K stage;
 *   · the notebook: a weekly Word Pictures page in the Pre-K / K notebook only for a child with Picture Vocabulary cards, only
 *     from those cards, nothing to read or write; no cards → the notebook is byte for byte the one before.
 *   run: node test_pk_vocab.js
 */
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/pk_vocab_out.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = JSON.stringify;
const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
const la = src.indexOf("// LOOSEDECKS_START"), lb = src.indexOf("// LOOSEDECKS_END");
const pa = src.indexOf("// PKVOCAB_START"), pb = src.indexOf("// PKVOCAB_END");
const loose = src.slice(la, lb), mine = src.slice(pa, pb);
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "ftPlain", "ftIsFactCard", "_mastVisNorm"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const LBANK = new Function(src.slice(src.indexOf("const MAST_LUCY_BANK={"), src.indexOf("const MAST_FLASH_KIDS=")) + "; return MAST_LUCY_BANK;")();
const VO = LBANK["Vocabulary"];
const FT_MIN_BACK = +/const FT_MIN_BACK=(\d+);/.exec(src)[1];

console.log("1. The block");
ok("one PKVOCAB block, right after LOOSEDECKS_END and dated", pa > 0 && pb > pa && src.indexOf("// PKVOCAB_START", pa + 1) < 0 && src.slice(0, pa).endsWith("// LOOSEDECKS_END\n") && /2026-12-23/.test(mine));
ok("the block writes nothing (no db, no set/update/remove, no storage)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|localStorage/.test(mine));
ok("the block names no kid", !/julian|ellis|lincoln|caleb|lucy(?!’|'s hook-up)/i.test(mine.replace(/Lucy too|Lucy's hook-up/g, "")));
ok("no 🔀 in the block", mine.indexOf("\u{1F500}") < 0);
ok("the fixture takes the feature out of index.html: the block and the one LOOSEDECKS line", (o => o.indexOf("PKVOCAB") < 0 && o.length < src.length && require("./test_fixtures/loose_decks_out.js").out(o).indexOf("LOOSEDECKS_START") < 0)(FX.out(src)));
ok("a tree without it is returned as it is", FX.out(FX.out(src)) === FX.out(src) && FX.nb(FX.nb(NBSRC)) === FX.nb(NBSRC));

// the world: the unit code with LOOSEDECKS, with or without PKVOCAB after it (before = the app before this change)
function world(o) {
  o = o || {};
  const mk = (names, nOn, nLearn) => names.slice(0, nOn + nLearn).map((n, i) => i < nOn
    ? { id: "luc_V" + i, subject: "Vocabulary", type: "vocabulary", prompt: n, status: "active", tier: ["weekly", "bi_weekly", "monthly"][i % 3], next_due: 200 + i, review_mode: "flip", consecutive_correct: 3 }
    : { id: "luc_V" + i, subject: "Vocabulary", type: "vocabulary", prompt: n, status: "introduction", tier: "daily", tally_dots: 2, review_mode: "flip" });
  const G = { writes: [], rendered: 0, content: { innerHTML: "" }, mom: true, dry: false,
    masteryData: { lucy: [{ id: "luc_m1", subject: "Math Facts", prompt: "1+1", status: "active", tier: "monthly" }].concat(mk(VO, o.vo == null ? 14 : o.vo, o.voL == null ? 3 : o.voL)),
      lucy_custom_items: [], lucy_settings: { cat_modes: { Vocabulary: "flip" }, cat_intro_max: {}, definitions: {} }, lucy_bank_order: {},
      milo: [], milo_custom_items: [], milo_settings: {}, milo_bank_order: {} },
    currData: { subjects: { lucy: {}, milo: {} }, done: {} }, unitStudies: {} };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, remove() { G.writes.push(["remove", p]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "LBANK", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){ G.rendered++; } const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } let masteryKid="lucy"; function subjName(k,s){ return s; }
    const MAST_BANK_MAP={lucy:LBANK,milo:{}}; ${VOCAB}
    const FT_MIN_BACK=${FT_MIN_BACK};
    ${GATE}
    ${block}
    ${o.before ? FX.out(src.slice(la, pb + 15)) .slice(0, -1) : loose + mine}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaPlanAttach, looseFrontier, looseSpec, _ustApply, _ustCards, _ustStagesWithCards, _ustFamilies, unitStageStatus, suPlan, suPending, sdoneNext, ftIsFactCard, _mastVisNorm,
      picvWhereSvg:(typeof picvWhereSvg==="function"?picvWhereSvg:null), PICV_STAGES:(typeof PICV_STAGES!=="undefined"?PICV_STAGES:null) };`)(G, db, LBANK);
  w.G = G; return w;
}
const W = world(), W0 = world({ before: true });
const U = W.STARTER_UNITS.first_vocabulary(), U0 = W0.STARTER_UNITS.first_vocabulary();
const pvDeck = U.decks[1], pvNames = pvDeck.cards.map(c => c.name);

console.log("\n2. The unit");
ok("the app before: 3 stages, one deck, version 1 (the control)", U0.stages.length === 3 && U0.decks.length === 1 && U0.starterVer === 1);
ok("now: seven stages in order −4 −3 −2 −1 1 2 3, never 0", J(U.stages.map(s => s.n)) === "[-4,-3,-2,-1,1,2,3]" && J(W._ustStagesWithCards(U).map(s => s.n)) === "[-4,-3,-2,-1,1,2,3]");
ok("the three older stages are the same records", J(U.stages.slice(4)) === J(U0.stages));
ok("the Vocabulary deck is byte for byte the one before (30 words, same order numbers, same backs)", J(U.decks[0]) === J(U0.decks[0]));
ok("the four new labels say who they are for", U.stages.slice(0, 4).every(s => /\(Pre-K\u2013K\)$/.test(s.label)) && J(U.stages.slice(0, 4).map(s => s.label.replace(/ \(.*/, ""))) === J(["Opposites", "Where words", "Feelings words", "Doing words"]));
ok("their own deck, Picture Vocabulary: flip, two new at a time, 16 + 12 + 8 + 8 = 44 different words", U.decks.length === 2 && pvDeck.key === "Picture Vocabulary" && pvDeck.mode === "flip" && pvDeck.introCap === 2 && J([-4, -3, -2, -1].map(n => W._ustCards(U, n).length)) === "[16,12,8,8]" && new Set(pvNames).size === 44);
ok("no new word is one of the 30 older words, and card order keeps counting after them", pvNames.every(n => VO.indexOf(n) < 0) && pvDeck.cards[0].order === 31 && pvDeck.cards[43].order === 74);
ok("every word is plain and short (a card name holds no period, comma or slash)", pvNames.every(n => /^[a-z]+( [a-z]+){0,2}$/.test(n) && n.length <= 12), pvNames.filter(n => !/^[a-z]+( [a-z]+){0,2}$/.test(n)));
ok("every back is plain, and short enough that Fact time never reads it out", pvDeck.cards.every(c => typeof c.def === "string" && c.def.length >= 8 && c.def.length <= FT_MIN_BACK && !W.ftIsFactCard({ preK: true, mode: "flip", back: c.def })), pvDeck.cards.filter(c => c.def.length > FT_MIN_BACK).map(c => c.name));
ok("no back gives the word itself away", pvDeck.cards.every(c => !new RegExp("\\b" + c.name + "\\b").test(c.def)), pvDeck.cards.filter(c => new RegExp("\\b" + c.name + "\\b").test(c.def)).map(c => c.name));
ok("families of four, named by their words", W._ustCards(U, -4)[0].family === "Opposites (Pre-K\u2013K) \u00b7 big, little, hot, cold" && J(W._ustFamilies(U, -3).length) === "3" && new Set(pvDeck.cards.map(c => c.family)).size === 11);
ok("opposites come as pairs, side by side", (c => c.every((x, i) => i % 2 || W.PICV_STAGES[0].cards[i + 1]))(W._ustCards(U, -4)) && J(W._ustCards(U, -4).slice(0, 4).map(c => c.name)) === J(["big", "little", "hot", "cold"]));
ok("a picture for every card: an emoji, or a drawing for the 12 where words", pvNames.every(n => W._mastVisNorm(U.visuals["Picture Vocabulary_" + n], "unit")) && W._ustCards(U, -3).every(c => /^data:image\/svg\+xml;utf8,%3Csvg/.test(U.visuals["Picture Vocabulary_" + c.name].svg)) && pvDeck.cards.filter(c => c.stage !== -3).every(c => typeof U.visuals["Picture Vocabulary_" + c.name] === "string"));
ok("the 12 drawings are 12 different pictures", new Set(W._ustCards(U, -3).map(c => W.picvWhereSvg(c.name))).size === 12 && W.picvWhereSvg("big") === "");
ok("version 2, and the description says so in plain words", U.starterVer === 2 && U.desc.indexOf(U0.desc) === 0 && /Pre-K and kindergarten/.test(U.desc) && U.title === U0.title && U.id === "first_vocabulary" && U.nbInsert === false);
ok("a fresh record on every call", W.STARTER_UNITS.first_vocabulary() !== U && W.STARTER_UNITS.first_vocabulary().decks[1].cards !== pvDeck.cards);
ok("a how-to for the new deck: read out loud, show or tell", /out loud/.test(W.STARTER_HOWTO["Picture Vocabulary"].main) && /Show me or tell me/.test(W.STARTER_HOWTO["Picture Vocabulary"].kid) && J(W.STARTER_HOWTO.Vocabulary) === J(W0.STARTER_HOWTO.Vocabulary));
ok("First 100 Words is untouched", J(W.STARTER_UNITS.first_words()) === J(W0.STARTER_UNITS.first_words()));

console.log("\n3. REPLAY — a family that already has the unit: Lucy keeps her place");
{ const w = world();
  // the family's saved copy = the record before this change, Lucy hooked up on Stage 2 (Where words)
  const copy = JSON.parse(J(U0)); copy.enrolled = { lucy: true }; copy.kidStage = { lucy: { stage: 2, subject: "", knows: "", map: "", ts: 1, via: "attach" } };
  w.G.unitStudies.first_vocabulary = copy;
  const cards0 = J(w.G.masteryData.lucy), set0 = J(w.G.masteryData.lucy_settings), st0 = J(w.unitStageStatus(copy, "lucy")), ks0 = J(copy.kidStage);
  ok("before the tap her row reads exactly as it did (Stage 2, next = Stage 3)", st0 === J(world({ before: true }).unitStageStatus(copy, "lucy")) && JSON.parse(st0).stage === 2 && JSON.parse(st0).next.n === 3);
  ok("the unit's row offers ＋ Add the new stages: 4 stages, 44 cards", J(w.suPending(copy)) === J({ cards: 44, stages: 4, settings: 0 }), w.suPending(copy));
  const P = w.suPlan("first_vocabulary", 5);
  ok("the plan is OK: version 1 → 2", P.ok !== false && P.sum && P.sum.from === 1 && P.sum.to === 2 && P.writes.length > 0, P.why);
  const paths = P.writes.map(x => x.path);
  ok("it writes only inside the unit: the new deck, its 44 pictures, the 4 stages, the version", paths.every(p => /^unitStudies\/first_vocabulary\/(decks\/1|visuals\/[^/]+|stages\/[3-6]|starterVer)$/.test(p)) && paths.filter(p => /\/visuals\//.test(p)).length === 44 && paths.filter(p => /\/stages\//.test(p)).length === 4, paths.filter(p => !/^unitStudies\/first_vocabulary\/(decks\/1|visuals\/[^/]+|stages\/[3-6]|starterVer)$/.test(p)));
  ok("no write touches a kid: no kidStage, no enrolled, no mastery, no older card or stage", !paths.some(p => /kidStage|enrolled|^mastery|decks\/0|stages\/[0-2](\/|$)/.test(p)) && P.sum.kids.every(k => J(k.added) === "{}" && J(k.later) === "{}"), P.sum.kids);
  ok("the plan says plainly that Lucy is given none of the 44 new cards", J(P.sum.kids.map(k => [k.kid, k.stage, k.notGiven])) === J([["lucy", 2, { "Picture Vocabulary": 44 }]]), P.sum.kids);
  // apply the plan to the copy in memory, the way the saved record will read afterwards
  P.writes.forEach(x => { const k = x.path.replace("unitStudies/first_vocabulary/", "").split("/"); let o = copy; k.slice(0, -1).forEach(s => { o = o[s] = o[s] || {}; }); o[k[k.length - 1]] = JSON.parse(J(x.value)); });
  ok("after: the copy holds seven stages and both decks, nothing more to add", J(w._ustStagesWithCards(copy).map(s => s.n)) === "[-4,-3,-2,-1,1,2,3]" && copy.decks.length === 2 && w.suPending(copy) === null);
  ok("after: her stage record is the same record", J(copy.kidStage) === ks0 && J(copy.enrolled) === '{"lucy":true}');
  ok("after: every card and setting of hers is byte-identical", J(w.G.masteryData.lucy) === cards0 && J(w.G.masteryData.lucy_settings) === set0);
  ok("after: her row reads the same — same stage, same counts, same ➡", J(w.unitStageStatus(copy, "lucy")) === st0);
  w.G.masteryData.lucy.forEach(i => { i.status = "active"; }); copy.kidStage.lucy.stage = 3;
  ok("after: on the last stage with everything learned, ➡ offers nothing — never a Pre-K–K stage", (s => s.stage === 3 && s.next === null && !s.side)(w.unitStageStatus(copy, "lucy")));
  ok("planning and reading wrote nothing", !w.G.writes.length);
}

console.log("\n4. Lucy's hook-up never lands on a Pre-K–K stage");
{ const at = (o) => { const w = world(o); w.G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary(); return [w.looseFrontier(w.G.unitStudies.first_vocabulary, "lucy"), w.UA_ATTACH.first_vocabulary.lucy.stage]; };
  ok("14 on + 3 learning → Stage 2, as before", J(at()) === "[2,2]" && world({ before: true }).looseSpec("first_vocabulary", "lucy").stage === 2);
  ok("no cards at all → Stage 1 (not −4)", J(at({ vo: 0, voL: 0 })) === "[1,1]");
  ok("all 30 on the ladder → Stage 3", J(at({ vo: 30, voL: 0 })) === "[3,3]");
  const w = world(); w.G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary(); const P = w.uaPlanAttach("first_vocabulary", "lucy", 222), w0 = world({ before: true }); w0.G.unitStudies.first_vocabulary = w0.STARTER_UNITS.first_vocabulary();
  ok("her hook-up plan is the plan from before, write for write", P.ok && J(P.writes) === J(w0.uaPlanAttach("first_vocabulary", "lucy", 222).writes) && P.writes.length === 2);
}

console.log("\n5. REPLAY — a new Pre-K child walks the four stages, then Stage 1");
{ const w = world(); const u = w.G.unitStudies.first_vocabulary = w.STARTER_UNITS.first_vocabulary();
  const start = (n) => { const r = w._ustApply(u, "milo", n); u.enrolled = u.enrolled || {}; u.enrolled.milo = true; u.kidStage = u.kidStage || {}; u.kidStage.milo = { stage: n, subject: "", knows: "", map: "" }; return r; };
  const learnAll = () => w.G.masteryData.milo.forEach(i => { i.status = "active"; });
  const r = start(-4), got = w.G.masteryData.milo;
  ok("started on Opposites: the first two cards (a pair), on the Picture Vocabulary deck, being learned", r && got.length === 2 && J(got.map(i => i.prompt)) === '["big","little"]' && got.every(i => i.subject === "Picture Vocabulary" && i.status === "introduction"), got);
  ok("the deck is set to flip, two new at a time, with its how-to", w.G.masteryData.milo_settings.cat_modes["Picture Vocabulary"] === "flip" && w.G.masteryData.milo_settings.cat_intro_max["Picture Vocabulary"] === 2 && r.howto && /out loud/.test(r.howto.main["Picture Vocabulary"] || ""), r && r.howto);
  ok("the rest of the stage waits on the child's list, in order", (b => b.length === 16 && J(b.slice(0, 4).map(x => x.name)) === J(["big", "little", "hot", "cold"]) && b.every(x => x.cat === "Picture Vocabulary"))(w.G.masteryData.milo_custom_items), w.G.masteryData.milo_custom_items.slice(0, 3));
  ok("no Vocabulary (1st–2nd) card was made", !got.some(i => i.subject === "Vocabulary") && !w.G.masteryData.milo_custom_items.some(x => x.cat === "Vocabulary"));
  const walk = [];
  for (let k = 0; k < 8; k++) { const st = w.unitStageStatus(u, "milo"); walk.push(st.stage); if (!st.next) break;
    // learn the whole stage (cards the stage has not handed out yet join as learned), then take the stock ➡
    w._ustCards(u, st.stage).forEach(c => { if (!w.G.masteryData.milo.some(i => i.subject === c._dk && i.prompt === c.name)) w.G.masteryData.milo.push({ id: "m" + c.order, subject: c._dk, prompt: c.name, status: "active" }); }); learnAll();
    const s2 = w.unitStageStatus(u, "milo"); if (k === 0) ok("Opposites all learned → ready, ➡ = Where words", s2.ready && s2.total === 16 && s2.on === 16 && s2.next.n === -3, s2);
    start(s2.next.n); }
  ok("the walk: −4 → −3 → −2 → −1 → 1 → 2 → 3", J(walk) === "[-4,-3,-2,-1,1,2,3]", walk);
  ok("Stage 1 gave him 1st–2nd Vocabulary cards, on the Vocabulary deck", w.G.masteryData.milo.some(i => i.subject === "Vocabulary" && i.prompt === "brave"));
  ok("no word is twice among his cards", (a => new Set(a).size === a.length)(w.G.masteryData.milo.map(i => i.subject + "|" + i.prompt)));
  const w2 = world(); const u2 = w2.G.unitStudies.first_vocabulary = w2.STARTER_UNITS.first_vocabulary(); w2._ustApply(u2, "milo", 1);
  ok("a 1st grader started on Stage 1 gets no Picture Vocabulary card", w2.G.masteryData.milo.length > 0 && w2.G.masteryData.milo.every(i => i.subject === "Vocabulary") && !w2.G.masteryData.milo_custom_items.some(x => x.cat === "Picture Vocabulary"));
}

console.log("\n6. The notebook page");
{ const load = (s) => { const win = {}; new Function("window", s)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_PICVOCAB_START"), e = NBSRC.indexOf("  // NB_PICVOCAB_END\n"), nbBlock = NBSRC.slice(a, e);
  ok("notebooks.js: one NB_PICVOCAB block, dated, and two hook-up lines", a > 0 && e > a && NBSRC.indexOf("// NB_PICVOCAB_START", a + 5) < 0 && /2026-12-23/.test(nbBlock) && (NBSRC.match(/^    (?:var picvw = |if \(picvw\) )/gm) || []).length === 2);
  const NB = load(NBSRC), OLD = load(FX.nb(NBSRC));
  const TABLE = new Function(nbBlock.slice(nbBlock.indexOf("var PICV_WORDS = {"), nbBlock.indexOf("function picvEsc")) + "; return PICV_WORDS;")();
  const nbSvg = new Function(nbBlock.slice(nbBlock.indexOf("function picvWhereSvg"), nbBlock.indexOf("// this week's words")) + "; return picvWhereSvg;")();
  ok("the page knows exactly the unit's 44 words", J(Object.keys(TABLE).sort()) === J(pvNames.slice().sort()));
  ok("each word's picture is the drill card's picture", pvNames.every(n => TABLE[n][1] ? TABLE[n][1] === U.visuals["Picture Vocabulary_" + n] : nbSvg(n) === W.picvWhereSvg(n)), pvNames.filter(n => !(TABLE[n][1] ? TABLE[n][1] === U.visuals["Picture Vocabulary_" + n] : nbSvg(n) === W.picvWhereSvg(n))));
  ok("the other picture in “circle it” is always one of the unit's words of the same kind, never the word itself", pvNames.every(n => TABLE[n][0] === "do" ? TABLE[n][2] === "" : (TABLE[TABLE[n][2]] && TABLE[TABLE[n][2]][0] === TABLE[n][0] && TABLE[n][2] !== n)));
  ok("each word's kind matches its stage", pvDeck.cards.every(c => TABLE[c.name][0] === { "-4": "opp", "-3": "where", "-2": "feel", "-1": "do" }[c.stage]));
  ok("every line a grown-up reads is short, plain and uses the word", pvNames.every(n => [TABLE[n][3], TABLE[n][4]].filter(Boolean).every(t => new RegExp("\\b" + n + "\\b", "i").test(t) && t.split(" ").length <= 9 && !/'|’/.test(t) && /[.!]$/.test(t))), pvNames.filter(n => ![TABLE[n][3], TABLE[n][4]].filter(Boolean).every(t => new RegExp("\\b" + n + "\\b", "i").test(t) && t.split(" ").length <= 9)));
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s, d) => ({ subject: d || "Picture Vocabulary", prompt: p, status: s || "introduction" });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + (label || "Word Pictures")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const bold = (pg, cls) => pg.split('class="' + cls + '"').slice(1).map(c => (/<b>([^<]+)<\/b>/.exec(c.slice(0, c.indexOf("</div>") + 1 || 400)) || [])[1]).map(x => String(x).toLowerCase());
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Letters", prompt: "A", status: "active" }, C("brave", "active", "Vocabulary")];
  const known = ["big", "little", "hot", "cold", "up", "down", "in", "on", "happy", "sad", "jump"].map(n => C(n, "active"));
  const mineC = known.concat([C("fast"), C("slow"), C("under"), C("hop"), C("wet", "parked")]), have = mineC.filter(c => c.status !== "parked").map(c => c.prompt);

  const g1 = NB.generate("julian", ctx("julian", other.concat(mineC))), g0 = NB.generate("julian", ctx("julian", other)), pg = page(g1.student);
  ok("Pre-K / K notebook: a child with Picture Vocabulary cards gets one Word Pictures page", pg.length > 0 && g1.student.split('<div class="page-label">Word Pictures').length === 2);
  ok("no cards → no page, and the whole notebook is byte for byte the one before this change", page(g0.student) === "" && g0.student === OLD.generate("julian", ctx("julian", other)).student && g0.parent === OLD.generate("julian", ctx("julian", other)).parent);
  ok("with cards, every other page is unchanged (the page is one added page)", g1.student.replace(pg, "") === g0.student, [g1.student.replace(pg, "").length, g0.student.length]);
  ok("it sits before the Animal study page and after the daily pages", g1.student.indexOf('<div class="page-label">Word Pictures') > g1.student.lastIndexOf("Daily page"));
  const circ = bold(pg, "picv-say").slice(0, pg.split('class="picv-cell"').length - 1), shows = pg.split('class="picv-show"').slice(1).map(c => (/<b>([^<]+)<\/b>/.exec(c) || [])[1].toLowerCase());
  const used = Array.from(new Set((pg.match(/<b>([^<]+)<\/b>/g) || []).map(x => x.replace(/<\/?b>/g, "").toLowerCase())));
  ok("every word asked is one of the child's own cards — never ahead of the drill", used.length >= 4 && used.every(x => have.indexOf(x) >= 0), used);
  ok("a parked card is never asked", used.indexOf("wet") < 0);
  ok("the words being learned come first (up to three)", ["fast", "slow", "under"].every(x => used.indexOf(x) >= 0), used);
  ok("three jobs: circle it (3), draw it (2), show it (4)", pg.split('class="picv-pic"').length - 1 === 6 && pg.split('class="picv-draw"').length - 1 === 2 && shows.length === 4, [pg.split('class="picv-pic"').length - 1, pg.split('class="picv-draw"').length - 1, shows.length]);
  ok("nothing to read alone or write: no writing line, no blank to fill", !/border-bottom:2(\.5)?px solid|_{3,}/.test(pg.slice(pg.indexOf('class="body"'))));
  ok("no 1st–2nd Vocabulary word is on it", used.indexOf("brave") < 0 && pg.indexOf("brave") < 0);
  const gp = page(g1.parent, "Grown-Up Guide — Word Pictures");
  ok("the grown-up guide gets one page: how to use it and which picture is right", gp.length > 0 && /out loud/.test(gp) && (gp.match(/the picture on the (left|right)/g) || []).length === 3 && page(g0.parent, "Grown-Up Guide — Word Pictures") === "");
  // the right picture really is on the side the guide says
  const cells = pg.split('class="picv-cell"').slice(1, 4).map(c => { const w = (/<b>([^<]+)<\/b>/.exec(c) || [])[1], pics = c.split('class="picv-pic"').slice(1, 3); return { w, pics }; });
  const sides = (gp.match(/font-weight:800;">([^<]+)<\/span><span>the picture on the (left|right)/g) || []).map(x => /">([^<]+)<\/span><span>the picture on the (left|right)/.exec(x).slice(1));
  const picOf = (n) => TABLE[n][1] || nbSvg(n).slice(60, 200);
  ok("the guide's side is the side the word's picture is printed on", sides.length === 3 && sides.every((s, i) => cells[i].w === s[0] && cells[i].pics[s[1] === "left" ? 0 : 1].indexOf(picOf(s[0])) >= 0 && cells[i].pics[s[1] === "left" ? 1 : 0].indexOf(picOf(TABLE[s[0]][2])) >= 0), sides);
  const weeks = ["week16", "week17", "week18", "week19"].map(wk => Array.from(new Set((page(NB.generate("julian", ctx("julian", mineC, {}, wk)).student).match(/<b>([^<]+)<\/b>/g) || []))).join());
  ok("the learned words take turns week by week", new Set(weeks).size >= 3, weeks);
  ok("same week, same page (no chance in it)", page(NB.generate("julian", ctx("julian", other.concat(mineC))).student) === pg);
  const one = page(NB.generate("julian", ctx("julian", [C("jump")])).student);
  ok("just joined, one doing word: no circle box, one drawing, one thing to show", one.length > 0 && one.indexOf('class="picv-pic"') < 0 && one.split('class="picv-draw"').length === 2 && one.split('class="picv-show"').length === 2);
  const own = page(NB.generate("julian", ctx("julian", [C("giant"), C("<b>x", "active")])).student);
  ok("a word Mom added to the deck herself: a drawing and a show-me, its name printed safely", /Draw it: <b>giant<\/b>/.test(own) && /Show me or tell me: <b>giant<\/b>/.test(own) && own.indexOf("<b><b>x") < 0 && own.indexOf("&lt;b&gt;x") > 0);
  ok("Lucy's notebook and the library notebooks print no Word Pictures page", [["lucy", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }]].every(([k, ex]) => page(NB.generate(k, ctx(k, other.concat(mineC), ex)).student) === ""));
  ok("a picked look (the construction notebook) gets the page too", ["construction", "shark", "dino"].every(t => page(NB.generate("zed", ctx("zed", mineC, { grade: "Kindergarten", notebookTheme: t })).student).length > 0));
  ok("no 🔀 and no answer supplied on the child's page", pg.indexOf("\u{1F500}") < 0 && !/the picture on the (left|right)/.test(pg));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

/*
 * Node tests — ＋ GEOBOTH: the shapes deck beside the capitals (Andrew's ask 2026-12-14: "they're learning the capitals and
 * they're learning what they look like … have both turned on for both kids"). Replays a made-up kid hooked onto the Geography
 * Path at Stage 5 through the real hook-up (test_attach_geo_capitals.js's fixture), then:
 *   · offered: "＋ State Shapes too" (Stage 4, 50 cards) for a kid at Stage 5; Countries not yet (Stage 6 is ahead of him);
 *     a kid at Stage 7 gets both; a kid at Stage 4 / not on the path / with any State Shapes card gets none;
 *   · one tap: every State Shapes card into his list, the first 3 learning, flash style, How-to — and nothing else: no stage
 *     marker, no Geography words, every card he had byte-identical; only the allowed paths written, each a targeted update;
 *   · offered no more after; a second tap writes nothing; dry run / not Mom / declined writes nothing; the row is Mom's only.
 *   run: node test_geo_both.js
 */
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const UNIT = "geography_path", KID = "kida", OTHER = "kidc", D = "State Capitals", W = "Geography";
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const GATE = ["mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey"].map(fnSrc).join("\n");
const VOCAB = src.slice(src.indexOf("const MAST_VOCAB_DEFS={"), src.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const VOCAB_GEO = (() => { const s = src.indexOf('if(typeof geoVocabDefs==="function")'); return src.slice(s, src.indexOf("\n", s)); })();
const builtIn = deck => JSON.parse(new RegExp('"' + deck + '":(\\[[^\\]]*\\])').exec(src)[1]);   // the built-in list, read from the page
const CAPS = builtIn(D), WORLD = builtIn("World Geography");
const VD = new Function(VOCAB + "\nreturn MAST_VOCAB_DEFS;")();   // the built-in backs only (before GEOADOPT adds the 30 more)

// ── the fixture: a made-up 4th-grader, shaped like §3 ──
const RUNG = [["active", "monthly"], ["active", "monthly"], ["active", "monthly"], ["active", "monthly"], ["active", "monthly"], ["active", "monthly"],
  ["active", "bi_weekly"], ["active", "bi_weekly"], ["active", "bi_weekly"], ["active", "bi_weekly"], ["active", "bi_weekly"], ["active", "weekly"],
  ["active", "every_other_day"], ["active", "every_other_day"], ["introduction", "daily"], ["introduction", "daily"]];
const WORDS_LIVE = [   // [prompt, status, tier, review_mode] — 7 Stage-4, 2 Stage-6, 4 not on the path
  ["lines of latitude", "active", "monthly", "flash"], ["lines of longitude", "active", "monthly", "flash"], ["atmosphere", "active", "monthly", "flash"],
  ["cardinal directions", "active", "monthly", "flash"], ["intermediate directions", "active", "monthly", "flash"], ["carbon footprint", "active", "monthly", "flash"],
  ["glacier", "active", "bi_weekly", "recite"], ["peak", "active", "bi_weekly", "recite"], ["elevation", "active", "bi_weekly", "recite"],
  ["contour lines", "active", "weekly", "recite"], ["irrigation", "active", "every_other_day", "recite"], ["barge", "introduction", "daily", "recite"], ["fertilizer", "introduction", "daily", "recite"]];
const NOT_PATH = { "carbon footprint": "the total amount of greenhouse gases a person or thing puts into the air", irrigation: "bringing water to crops through pipes or ditches",
  barge: "a long flat-bottomed boat for carrying heavy loads", fertilizer: "something added to soil to help plants grow", industry: "the making of goods in factories", fumarole: "an opening in the ground that lets out steam and gases" };
const PATH_WORDS = ["cardinal directions", "intermediate directions", "lines of latitude", "lines of longitude", "elevation", "contour lines", "peak",
  "tributaries", "glacier", "atmosphere", "tectonic plates", "caldera", "geyser", "precipitation", "evaporation", "biome", "tundra", "taiga"];   // 7 Stage-4 + 11 Stage-6 path words in the list
function fixture(unitWords) {
  const back = n => NOT_PATH[n] != null ? NOT_PATH[n] : unitWords[n];
  const items = [];
  for (let i = 0; i < 40; i++) items.push({ id: "kid_mf" + i, subject: "Math Facts", type: "math facts", prompt: i + " × 3", answer: String(i * 3), status: "active", tier: "weekly", review_mode: "flash", cycle: 1, consecutive_correct: 2, tally_dots: 5, next_due: 30 + i, drop_count: 0 });
  CAPS.slice(0, 16).forEach((s, i) => items.push({ id: "kid_sc" + i, subject: D, type: "state capitals", prompt: s, answer: VD[s.toLowerCase()], status: RUNG[i][0], tier: RUNG[i][1], review_mode: "flash", cycle: 1, consecutive_correct: i, tally_dots: i % 6, next_due: 40 + i, drop_count: 0 }));
  WORDS_LIVE.forEach(([p, st, t, rm], i) => items.push({ id: "kid_geo" + i, subject: W, type: "geography", prompt: p, answer: back(p), status: st, tier: t, review_mode: rm, cycle: 1, consecutive_correct: i, tally_dots: i % 6, next_due: 41 + i, drop_count: 0 }));
  const custom = [];
  for (let i = 0; i < 60; i++) custom.push({ cat: "Vocabulary", name: "word" + i });
  PATH_WORDS.concat(Object.keys(NOT_PATH)).forEach((n, i) => custom.push(i % 2 ? { cat: W, name: n } : { cat: W, name: n, def: back(n) }));
  const definitions = {}; PATH_WORDS.concat(Object.keys(NOT_PATH)).forEach(n => { definitions[n] = back(n); });
  return { items, custom, settings: { cat_modes: { [W]: "flip", "Math Facts": "quiz" }, cat_intro_max: { [W]: 2 }, definitions, auto_pull: true } };
}

function world(o) {
  o = o || {};
  const G = { writes: [], rendered: 0, content: { innerHTML: "" }, mom: o.mom !== false, dry: !!o.dry, masteryData: {}, currData: { subjects: { [KID]: {}, [OTHER]: {} }, done: {} }, unitStudies: {} };
  const db = o.noDb ? null : { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "BANKS", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){ G.rendered++; } const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    let masteryKid="${KID}"; const MAST_BANK_MAP=BANKS; ${VOCAB}
    ${GATE}
    ${block}
    ${VOCAB_GEO}
    return { STARTER_UNITS, UA_ATTACH, uaSpec, uaLocked, uaHooked, uaPlanAttach, uaApplyAttach, uaAttachOpen, uaAttachClose, uaAttachReorder, uaAttachHtml, _unitStageRowsHtml, _ustApply, _ustCards,
      unitStageStatus, unitStageMoveUp, unitStageFormOpen, unitStageFormSet, unitStageEnroll, mastFullBank, geoAdoptSpec, geoUnitRecord, geoBothOffer, geoBothStart, geoBothRowHtml, geoPicOf, GEO_DECK_KEYS, MAST_VOCAB_DEFS,
      get view(){ return uaAttachView; }, get form(){ return unitStageForm; } };`)(G, db, { [KID]: { [D]: CAPS.slice() }, [OTHER]: {} });
  const u = w.STARTER_UNITS.geography_path(); if (!o.noUnit) G.unitStudies[UNIT] = u;
  const unitWords = {}; u.decks.find(d => d.key === W).cards.forEach(c => { unitWords[c.name] = c.def; });
  const fx = fixture(unitWords);
  Object.assign(G.masteryData, { [KID]: fx.items, [KID + "_custom_items"]: fx.custom, [KID + "_settings"]: fx.settings, [OTHER]: [], [OTHER + "_custom_items"]: [], [OTHER + "_settings"]: {} });
  if (o.pre) o.pre(G, u);
  w.G = G; w.u = u; return w;
}
const S = "State Shapes", C = "Countries";
const deep = o => JSON.parse(JSON.stringify(o));
async function hooked(o) {
  const w = world(o);
  const dry = w.G.dry; w.G.dry = false;
  w.uaAttachOpen(UNIT, KID); w.uaApplyAttach(w.view.plan); await new Promise(res => setTimeout(res, 0));
  w.G.dry = dry; w.G.writes.length = 0; return w;
}
(async () => {
  global.confirm = () => true;
  { const w = await hooked();
    ok("the hook-up put the kid at Stage 5", ((w.u.kidStage || {})[KID] || {}).stage === 5);
    const off = w.geoBothOffer(w.u, KID);
    ok("offered: State Shapes only, its 50 cards", off.length === 1 && off[0].deck === S && off[0].stage === 4 && off[0].n === 50, off);
    const row = w._unitStageRowsHtml(w.u, [KID]);
    ok("the kid's row shows the button", row.indexOf("geoBothStart('" + UNIT + "','" + KID + "','" + S + "')") > 0 && row.indexOf("＋ State Shapes too · 50 cards") > 0);
    const before = deep(w.G.masteryData[KID]), beforeBank = deep(w.G.masteryData[KID + "_custom_items"]), stageBefore = deep(w.u.kidStage[KID]);
    const r = w.geoBothStart(UNIT, KID, S);
    ok("started", r === true);
    const items = w.G.masteryData[KID], bank = w.G.masteryData[KID + "_custom_items"];
    ok("every card he had is byte-identical", JSON.stringify(items.slice(0, before.length)) === JSON.stringify(before));
    ok("his list kept, then the 50 State Shapes appended", JSON.stringify(bank.slice(0, beforeBank.length)) === JSON.stringify(beforeBank) && bank.slice(beforeBank.length).length === 50 && bank.slice(beforeBank.length).every(b => b.cat === S));
    const added = items.slice(before.length);
    ok("the first 3 learning, all State Shapes", added.length === 3 && added.every(i => i.subject === S && i.status === "introduction" && i.answer === undefined), added);
    ok("no Geography word added", !items.slice(before.length).some(i => i.subject === W) && !bank.slice(beforeBank.length).some(b => b.cat === W));
    ok("stage marker untouched", JSON.stringify(w.u.kidStage[KID]) === JSON.stringify(stageBefore));
    const paths = w.G.writes.map(x => x[0] + " " + x[1]);
    const allowed = new Set(["update mastery/" + KID, "update mastery/" + KID + "_custom_items", "update mastery/" + KID + "_settings/cat_modes", "update mastery/" + KID + "_settings/cat_intro_max", "update mastery/" + KID + "_settings/cat_instructions", "update mastery/" + KID + "_settings/cat_instructions_kid"]);
    ok("only the allowed paths, each an update", paths.length >= 3 && paths.every(p => allowed.has(p)), paths);
    const modes = w.G.writes.find(x => x[1] === "mastery/" + KID + "_settings/cat_modes");
    ok("cat_modes: State Shapes flash, nothing else", modes && JSON.stringify(modes[2]) === JSON.stringify({ [S]: "flash" }), modes);
    const iu = w.G.writes.find(x => x[1] === "mastery/" + KID);
    ok("the card write names only the 3 new indexes", iu && Object.keys(iu[2]).map(Number).every(k => k >= before.length) && Object.keys(iu[2]).length === 3);
    ok("offered no more", w.geoBothOffer(w.u, KID).length === 0 && w._unitStageRowsHtml(w.u, [KID]).indexOf("geoBothStart(") < 0);
    const n = w.G.writes.length; ok("a second tap writes nothing", w.geoBothStart(UNIT, KID, S) === false && w.G.writes.length === n);
  }
  { const w = await hooked(); w.u.kidStage[KID] = Object.assign({}, w.u.kidStage[KID], { stage: 7 });
    const off = w.geoBothOffer(w.u, KID).map(o => o.deck + ":" + o.n);
    ok("a kid at Stage 7: State Shapes and Countries", JSON.stringify(off) === JSON.stringify([S + ":50", C + ":195"]), off);
    w.geoBothStart(UNIT, KID, C);
    const items = w.G.masteryData[KID];
    ok("Countries started, State Shapes still offered", items.filter(i => i.subject === C && i.status === "introduction").length === 3 && JSON.stringify(w.geoBothOffer(w.u, KID).map(o => o.deck)) === JSON.stringify([S])); }
  { const w = await hooked(); w.u.kidStage[KID] = Object.assign({}, w.u.kidStage[KID], { stage: 4 });
    ok("a kid at Stage 4: nothing offered", w.geoBothOffer(w.u, KID).length === 0); }
  { const w = await hooked(); ok("a kid not on the path: nothing", w.geoBothOffer(w.u, OTHER).length === 0); }
  { const w = await hooked(); w.G.masteryData[KID + "_custom_items"].push({ cat: S, name: "Ohio" });
    ok("a kid with a State Shapes card in his list: nothing", w.geoBothOffer(w.u, KID).length === 0); }
  { const w = await hooked(); w.G.masteryData[KID].push({ id: "x", subject: S, prompt: "Ohio", status: "active" });
    ok("a kid with a State Shapes card: nothing", w.geoBothOffer(w.u, KID).length === 0); }
  { const w = await hooked({ dry: true }); const b = deep(w.G.masteryData[KID]); w.geoBothStart(UNIT, KID, S);
    ok("dry run writes nothing", w.G.writes.length === 0); }
  { const w = await hooked(); w.G.mom = false; const b = JSON.stringify(w.G.masteryData);
    ok("not Mom: nothing, no row", w.geoBothStart(UNIT, KID, S) === false && w.G.writes.length === 0 && JSON.stringify(w.G.masteryData) === b && w._unitStageRowsHtml(w.u, [KID]).indexOf("geoBothStart(") < 0); }
  { const w = await hooked(); global.confirm = () => false; const b = JSON.stringify(w.G.masteryData);
    ok("declined: nothing", w.geoBothStart(UNIT, KID, S) === false && w.G.writes.length === 0 && JSON.stringify(w.G.masteryData) === b); global.confirm = () => true; }
  { const blk = src.slice(src.indexOf("// GEOBOTH_START"), src.indexOf("// GEOBOTH_END"));
    ok("GEOBOTH block once, no set() / remove()", blk.length > 0 && src.split("// GEOBOTH_START").length === 2 && !/\.set\(|\.remove\(/.test(blk)); }
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();

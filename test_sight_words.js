// 👀 SIGHTWORDS — the Sight Words Path: the 220 Dolch words by level, in the app's "Sight Words" deck (so the Sight-Word Dash game
// reads them). Andrew's ask 2026-12-13 ("maybe even some sightwords?"). Made-up kids only. Run: node test_sight_words.js
//   1. index.html: one SIGHTWORDS block, dated; 5 stages (Pre-primer … Third grade), 40 + 52 + 41 + 46 + 41 = 220 words, none twice
//   2. a kid joins at stage 1 → "a", "and", "away" start (three at a time); a kid who already holds "the" in Sight Words gets no
//      second "the" card and keeps their own new-card count; targeted writes
//   3. the fixture: test_fixtures/sight_words_out.js takes SIGHTWORDS out of index.html (test_drill_pause uses it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLDHTML = require("./test_fixtures/sight_words_out.js").out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, unitStageFormOpen, unitStageFormSet, unitStageEnroll };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// SIGHTWORDS_START", B = "// SIGHTWORDS_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one SIGHTWORDS block, inside STARTER_UNITS");
ok(/2026-12-13/.test(blk) && /maybe even some sightwords/.test(blk) && /Dolch/.test(blk) && /NOTES_app_blocks\.md § SIGHTWORDS/.test(blk) && !FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated with his words, the source, the notes pointer; no Firebase, no names; no 🔀");
const w = boot(HTML), u = w.STARTER_UNITS.sight_words_path && w.STARTER_UNITS.sight_words_path();
ok(u && u.starterVer === 1 && u.nbInsert === false && u.decks.length === 1 && u.decks[0].key === "Sight Words" && u.decks[0].mode === "flash" && u.decks[0].introCap === 3, "a new starter path on the app's own Sight Words deck: flash, three at a time");
ok(J(u.stages.map(s => s.label)) === J(["Pre-primer words", "Primer words", "First grade words", "Second grade words", "Third grade words"]), "5 stages, Pre-primer to Third grade");
const cards = u.decks[0].cards;
ok(J([1, 2, 3, 4, 5].map(n => cards.filter(c => c.stage === n).length)) === J([40, 52, 41, 46, 41]) && new Set(cards.map(c => c.name)).size === 220, "40 + 52 + 41 + 46 + 41 = 220 words, none twice");
ok(["the", "said", "was", "because", "together", "I", "don't"].every(x => cards.some(c => c.name === x)) && cards.every(c => !/[.$#\[\]\/]/.test(c.name) && c.def == null), "the usual words are there; legal keys; no backs (the kid reads)");
ok(cards.every(c => c.family.split(": ")[1].split(" ").indexOf(c.name) >= 0 && c.family.split(": ")[1].split(" ").length <= 5), "each family names its (up to) five words");
const H = w.STARTER_HOWTO["Sight Words"];
ok(H && H.main.length <= 240 && H.kid.length <= 240, "its How-to fits the box");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.sight_words_path && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "sight_words_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");

console.log("\n2. Kids join");
w.G.unitStudies.sight_words_path = u; const md = w.G.masteryData;
w.unitStageFormOpen("sight_words_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
const it = (md.kida || []).filter(i => i.subject === "Sight Words");
ok(J(it.map(i => i.prompt)) === J(["a", "and", "away"]) && it.every(i => i.status === "introduction"), "stage 1: a, and, away start (three at a time)", it.map(i => i.prompt));
ok(w.G.writes.every(x => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/sight_words_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "targeted writes only", w.G.writes.map(x => x[1]));
md.kidb = [{ id: "kid_the", subject: "Sight Words", prompt: "the", status: "active", tier: "weekly" }];
md.kidb_custom_items = [{ cat: "Sight Words", name: "the" }];
md.kidb_settings = { cat_modes: { "Sight Words": "flash" }, cat_intro_max: { "Sight Words": 5 }, cat_instructions: { "Sight Words": "Mom's own note" } };
w.unitStageFormOpen("sight_words_path", "kidb"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
ok(md.kidb.filter(i => i.prompt === "the").length === 1 && md.kidb_custom_items.filter(c => c.name === "the").length === 1, "a kid who already has “the” keeps one card (no second one in the list or the bank)");
ok(md.kidb_settings.cat_intro_max["Sight Words"] === 5 && md.kidb_settings.cat_instructions["Sight Words"] === "Mom's own note", "their own new-card count and Mom's own note are kept");

console.log("\n3. The fixture");
ok(!/SIGHTWORDS|SW_STAGES|sight_words_path/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/sight_words_out.js takes every SIGHTWORDS change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("sight_words_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js, CONTROLCHAIN 2026-12-15)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

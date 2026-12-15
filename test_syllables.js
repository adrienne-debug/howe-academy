// ✂️ SYLLABLES — the Syllable Types Path: its own starter path, the six kinds of syllable (+ y at the end) in Beyond the Page Age 6–8
// Reading's order (semester 2 Lessons 2–5, 8, 9, 11). Andrew's pick 2026-12-13 ("i think syllable types is a hole"). Made-up kids only.
// Run: node test_syllables.js
//   1. index.html: one SYLLABLES block, dated; 6 stages; each opens with its kind card; every word card is split with a dot, its
//      parts rejoin to a word, and its back names one kind per part; names never clash with another starter deck
//   2. a kid joins at stage 1 → "Closed syllable" and "Open syllable" start; flip deck; backs saved under those names; targeted writes
//   3. the fixture: test_fixtures/syllables_out.js takes SYLLABLES out of index.html (test_drill_pause uses it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLDHTML = require("./test_fixtures/syllables_out.js").out(HTML);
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
const A = "// SYLLABLES_START", B = "// SYLLABLES_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one SYLLABLES block, inside STARTER_UNITS");
ok(/2026-12-13/.test(blk) && /syllable types is a hole/.test(blk) && /Beyond the Page/.test(blk) && /NOTES_app_blocks\.md § SYLLABLES/.test(blk) && !FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated with her words, the source of the order, the notes pointer; no Firebase, no names; no 🔀");
const w = boot(HTML), u = w.STARTER_UNITS.syllables_path && w.STARTER_UNITS.syllables_path();
ok(u && u.starterVer === 1 && u.nbInsert === false && u.decks.length === 1 && u.decks[0].key === "Syllables" && u.decks[0].mode === "flip" && u.decks[0].introCap === 2, "a new starter path: one Syllables flip deck, two at a time");
ok(J(u.stages.map(s => s.label)) === J(["Closed & open", "Bossy r", "Ending y", "Silent e", "Vowel teams", "Consonant-le"]), "6 stages in Beyond the Page's order (Lessons 3, 4, 5, 8, 9, 11)");
const cards = u.decks[0].cards, isWord = (c) => /·/.test(c.name);
const KINDS = ["closed", "open", "r-controlled", "silent e", "vowel team", "consonant-le"];
ok([1, 2, 3, 4, 5, 6].every(n => { const cs = cards.filter(c => c.stage === n); return cs.length >= 4 && !isWord(cs[0]); }), "each stage opens with its kind card, then words");
const badW = cards.filter(isWord).filter(c => { const parts = c.name.split("·"), m = /^([a-z -]+?) \+ ([a-z -]+?):/.exec(c.def || "");
  return parts.length !== 2 || !parts.every(p => /^[a-z]+$/.test(p)) || !m || ![m[1], m[2]].every(k => KINDS.indexOf(k) >= 0) || (c.def.split(":")[1] || "").indexOf(parts[0]) < 0; });
ok(!badW.length, "every word card: two parts split with a dot, and a back naming each part's kind", badW.map(c => c.name));
ok(cards.filter(c => !isWord(c)).every(c => c.def && c.def.length > 30), "every kind card's back says what makes it, with examples");
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "syllables_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => (d.cards || []).map(c => c.name))); } catch (e) { return []; } }));
ok(new Set(cards.map(c => c.name)).size === cards.length && !cards.some(c => all.indexOf(c.name) >= 0) && cards.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique, no other starter deck has them (word cards carry the dot), legal keys");
const H = w.STARTER_HOWTO.Syllables;
ok(H && H.main.length <= 240 && H.kid.length <= 240, "its How-to fits the box");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.syllables_path && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "syllables_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");

console.log("\n2. A kid joins");
w.G.unitStudies.syllables_path = u; const md = w.G.masteryData;
w.unitStageFormOpen("syllables_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
const it = (md.kida || []).filter(i => i.subject === "Syllables");
ok(J(it.map(i => i.prompt)) === J(["Closed syllable", "Open syllable"]) && it.every(i => i.status === "introduction"), "stage 1: the closed and open kind cards start", it.map(i => i.prompt));
ok((md.kida_settings.cat_modes || {}).Syllables === "flip" && /SHORT sound/.test(md.kida_settings.definitions["Closed syllable"]), "flip deck; the back saved under the card's name");
ok(w.G.writes.every(x => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/syllables_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "targeted writes only", w.G.writes.map(x => x[1]));

console.log("\n3. The fixture");
ok(!/SYLLABLES|SY_STAGES|syllables_path/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/syllables_out.js takes every SYLLABLES change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("syllables_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js, CONTROLCHAIN 2026-12-15)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

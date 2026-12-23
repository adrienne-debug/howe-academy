// 🏠 WORDFAMILIES — the Word Families Path: its own starter path (runs alongside the Letters Path or alone), one card per word
// family in Beyond the Page's Age 5–7 Reading order. Andrew's ask 2026-12-13: "a separate one that could run at the same time or
// separately … Beyond the Page, I like their word families and do it in the order that their lessons do word families".
// Made-up kids only. Run: node test_word_families.js
//   1. index.html: one WORDFAMILIES block, dated; Beyond the Page's order where it is public (Lessons 1, 2, 5, 12, 13); 6 stages;
//      every family's words really end in it; names never clash with another starter deck; a new starter unit, starterVer 1
//   2. a kid joins at stage 1 → "at family" and "ap family" start; flash deck; targeted writes; no backs (the kid reads)
//   3. the drill card: the ending big and every word with the ending coloured; nothing else on the card draws differently
//   4. the fixture: test_fixtures/word_families_out.js takes WORDFAMILIES out of index.html (test_drill_pause uses it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/wf_spell_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 📝 WFSPELL (the spell-it side, 2026-12-23) is taken out first: test_wf_spell.js holds it
const OLDHTML = require("./test_fixtures/word_families_out.js").out(HTML);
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
    return { STARTER_UNITS, STARTER_HOWTO, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp,
      wfVis: typeof wfVis==="function"?wfVis:null, wfWords: typeof wfWords==="function"?wfWords:null, WF_STAGES: typeof WF_STAGES==="undefined"?null:WF_STAGES };`)(G, db);
  w.G = G; return w;
}

// ── 1. index.html ──
console.log("\n1. index.html");
const A = "// WORDFAMILIES_START", B = "// WORDFAMILIES_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one WORDFAMILIES block, inside STARTER_UNITS");
ok(/2026-12-13/.test(blk) && /Beyond the Page/.test(blk) && /Lessons 3–4 aren't public/.test(blk) && /NOTES_app_blocks\.md § WORDFAMILIES/.test(blk), "its header: the dated ask, the source of the order, what is our fill, the notes pointer");
ok(!FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "no Firebase or storage, no kid or family name; no 🔀 in index.html");
const w = boot(HTML), u = w.STARTER_UNITS.word_families_path && w.STARTER_UNITS.word_families_path();
ok(u && u.id === "word_families_path" && u.starter === "word_families_path" && u.starterVer === 1 && u.nbInsert === false && /alongside the Letters Path/.test(u.desc), "a new starter path: word_families_path, starterVer 1, says it runs alongside the Letters Path or alone");
const D = u.decks, cards = D[0].cards, rimes = cards.map(c => c.name.replace(/ family$/, ""));
ok(D.length === 1 && D[0].key === "Word Families" && D[0].mode === "flash" && D[0].introCap === 2 && D[0].groupBy === "family", "one Word Families deck: flash, two at a time, by family");
ok(J(u.stages.map(s => s.label)) === J(["Short a & i families", "Short o, e & u families", "More short families", "Double letters, -ng & -nk", "Silent-e families", "Vowel-team families"]), "6 stages, in Beyond the Page's order");
// Beyond the Page Age 5–7 Reading, where it is public: Lesson 1 (-at -ap), Lesson 2 (-it -in -ig -ip), Lesson 5 (-am -an -ag, -ack -eck -ick -ock -uck)
ok(J(rimes.slice(0, 6)) === J(["at", "ap", "it", "in", "ig", "ip"]), "stage 1 = their Lessons 1–2: -at -ap, then -it -in -ig -ip");
ok(J(cards.filter(c => c.stage === 3).map(c => c.name.replace(/ family$/, ""))) === J(["am", "an", "ag", "ack", "eck", "ick", "ock", "uck"]), "stage 3 = their Lesson 5: -am -an -ag, then -ack -eck -ick -ock -uck");
ok(["ell", "ill", "all", "ang", "ing", "ank", "ink"].every(r => cards.find(c => c.name === r + " family").stage === 4) && ["ake", "ine", "ope"].every(r => cards.find(c => c.name === r + " family").stage === 5) && ["ain", "ay", "eep", "ight", "oat", "oy", "aw"].every(r => cards.find(c => c.name === r + " family").stage === 6), "then double letters and -ng / -nk (Lessons 12–13), silent e, vowel teams (semester 2)");
ok(cards.every((c, i) => c.order === i + 1) && new Set(rimes).size === rimes.length, "order runs 1–" + cards.length + ", every family once");
const bad = []; cards.forEach(c => { const ws = w.wfWords(c.name); if (!ws || ws.length < 2 || ws.some(([o, r]) => !o || r !== c.name.replace(/ family$/, ""))) bad.push(c.name); });
ok(!bad.length, "every family has 2+ words, each a first sound + the family's own ending", bad);
const others = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "word_families_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => (d.cards || []).map(c => c.name))); } catch (e) { return []; } }));
ok(!cards.some(c => others.indexOf(c.name) >= 0) && cards.every(c => !/[.$#\[\]\/]/.test(c.name)), "named “at family”: no other starter deck has the name (answers are kept by name); legal Firebase keys");
ok(cards.every(c => c.def == null), "no backs: the kid reads the words, the card never answers for them");
const H = w.STARTER_HOWTO["Word Families"];
ok(H && H.main.length <= 240 && H.kid.length <= 240 && !NAMES.test(H.main + H.kid), "its How-to fits the box; no names");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.word_families_path && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "word_families_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");

// ── 2. a kid ──
console.log("\n2. A kid joins");
w.G.unitStudies.word_families_path = u; const md = w.G.masteryData;
w.unitStageFormOpen("word_families_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
const it = (md.kida || []).filter(i => i.subject === "Word Families");
ok(J(it.map(i => i.prompt)) === J(["at family", "ap family"]) && it.every(i => i.status === "introduction"), "stage 1: “at family” and “ap family” start learning", it.map(i => i.prompt));
ok((md.kida_settings.cat_modes || {})["Word Families"] === "flash" && !Object.keys((md.kida_settings || {}).definitions || {}).some(k => / family$/.test(k)), "flash deck; no back saved");
ok(w.G.writes.every(x => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/word_families_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "writes are targeted paths only", w.G.writes.map(x => x[1]));
const st = w.unitStageStatus(u, "kida");
ok(st && st.next && st.next.n === 2 && !st.ready, "stage 2 is next, once stage 1 is learned");

// ── 3. the drill card ──
console.log("\n3. The drill card");
const v = w.wfVis("at family");
ok(/>-at<\/div>/.test(v) && ["s", "m", "f", "p", "c"].every(o => v.indexOf(">" + o + '<span style="color:#c2410c">at</span>') >= 0) && /NoTears/.test(v), "the ending big, then each word: its first sound + the ending in colour, in the handwriting font");
ok(w.wfVis("zz family") === null && w.wfVis("Cat") === null, "any other card: no Word Families picture");
ok(once(HTML, 'if(!bigVis&&cat==="Word Families"&&typeof wfVis==="function") bigVis=wfVis(it.prompt);'), "one hook line in the drill's big card, for the Word Families deck only");

// ── 4. the fixture ──
console.log("\n4. The fixture");
ok(!/WORDFAMILIES|WF_STAGES|wfVis|word_families_path|key:"Word Families"/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/word_families_out.js takes every WORDFAMILIES change out (no trace left)");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("word_families_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js, CONTROLCHAIN 2026-12-15)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

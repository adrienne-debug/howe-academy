// 🧱 BLENDS — the Blends Path: its own starter path, one card per blend in Beyond the Page Age 5–7 Reading's lesson order (8 blends
// with s, 9 with l, 10 with r, 11 ending blends, 14 three-letter blends, 15 more ending blends). Andrew's ask 2026-12-13 ("what would
// be next? … let's build this up a little bit more"). Made-up kids only. Run: node test_blends.js
//   1. index.html: one BLENDS block, dated; 6 stages in that order; every word starts (or ends) with its blend; names never clash
//   2. a kid joins at stage 1 → the first two s blends start; flash deck; targeted writes; no backs (the kid reads)
//   3. the drill card: the blend big and each word with the blend coloured where it sits; one hook line
//   4. the fixture: test_fixtures/blends_out.js takes BLENDS out of index.html (test_drill_pause uses it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLDHTML = require("./test_fixtures/blends_out.js").out(HTML);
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
    return { STARTER_UNITS, STARTER_HOWTO, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus,
      blVis: typeof blVis==="function"?blVis:null, blWords: typeof blWords==="function"?blWords:null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// BLENDS_START", B = "// BLENDS_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one BLENDS block, inside STARTER_UNITS");
ok(/2026-12-13/.test(blk) && /Beyond the Page/.test(blk) && /NOTES_app_blocks\.md § BLENDS/.test(blk) && !FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, the source of the order, the notes pointer; no Firebase, no names; no 🔀");
const w = boot(HTML), u = w.STARTER_UNITS.blends_path && w.STARTER_UNITS.blends_path();
ok(u && u.starterVer === 1 && u.nbInsert === false && /on its own/.test(u.desc), "a new starter path: blends_path, starterVer 1, runs with the other paths or alone");
const cards = u.decks[0].cards, key = (c) => c.name.replace(/ (blend|ending)$/, "");
ok(u.decks.length === 1 && u.decks[0].key === "Blends" && u.decks[0].mode === "flash" && u.decks[0].introCap === 2, "one Blends deck: flash, two at a time");
ok(J(u.stages.map(s => s.label)) === J(["Blends with s", "Blends with l", "Blends with r", "Ending blends", "Three-letter blends", "More ending blends"]), "6 stages in Beyond the Page's lesson order (8, 9, 10, 11, 14, 15)");
ok(cards.filter(c => c.stage === 4 || c.stage === 6).every(c => / ending$/.test(c.name) && /^-/.test(c.name)) && cards.filter(c => c.stage !== 4 && c.stage !== 6).every(c => / blend$/.test(c.name)), "a start blend is “st blend”, an ending one “-st ending”");
const bad = cards.filter(c => { const x = w.blWords(c.name); return !x || x[1].length < 2 || x[1].some(t => x[2] ? !t.endsWith(x[0]) || t === x[0] && false : !t.startsWith(x[0]) || t.length <= x[0].length); });
ok(!bad.length, "every word starts (or ends) with its blend, 2+ words each", bad.map(c => c.name));
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "blends_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => (d.cards || []).map(c => c.name))); } catch (e) { return []; } }));
ok(new Set(cards.map(c => c.name)).size === cards.length && !cards.some(c => all.indexOf(c.name) >= 0) && cards.every(c => !/[.$#\[\]\/]/.test(c.name)) && cards.every(c => c.def == null), "names unique, no other starter deck has them, legal keys; no backs");
const H = w.STARTER_HOWTO.Blends;
ok(H && H.main.length <= 240 && H.kid.length <= 240, "its How-to fits the box");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.blends_path && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "blends_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");

console.log("\n2. A kid joins");
w.G.unitStudies.blends_path = u; const md = w.G.masteryData;
w.unitStageFormOpen("blends_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
const it = (md.kida || []).filter(i => i.subject === "Blends");
ok(J(it.map(i => i.prompt)) === J(["sn blend", "sp blend"]) && it.every(i => i.status === "introduction"), "stage 1: “sn blend” and “sp blend” start learning", it.map(i => i.prompt));
ok((md.kida_settings.cat_modes || {}).Blends === "flash" && w.G.writes.every(x => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/blends_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "flash deck; targeted writes only", w.G.writes.map(x => x[1]));

console.log("\n3. The drill card");
const v = w.blVis("st blend"), e = w.blVis("-mp ending");
ok(/>st-<\/div>/.test(v) && v.indexOf('<span style="color:#c2410c">st</span>op') >= 0, "a start blend: “st-” big, “stop” with st coloured at the front");
ok(/>-mp<\/div>/.test(e) && e.indexOf('la<span style="color:#c2410c">mp</span>') >= 0, "an ending blend: “-mp” big, “lamp” with mp coloured at the end");
ok(w.blVis("cat") === null && once(HTML, 'if(!bigVis&&cat==="Blends"&&typeof blVis==="function") bigVis=blVis(it.prompt);'), "any other card: nothing; one hook line in the drill");

console.log("\n4. The fixture");
ok(!/BLENDS|BL_STAGES|blVis|blends_path/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/blends_out.js takes every BLENDS change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("blends_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js, CONTROLCHAIN 2026-12-15)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

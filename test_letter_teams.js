// 🔤 LETTERTEAMS — the Letters Path past Letter sounds: Logic of English's 50 multi-letter phonograms ("letter teams": sh, igh, ou)
// in their teaching order, three stages (4 Letter teams, 5 More letter teams, 6 Tricky letter teams). Andrew's ask 2026-12-13:
// "after the capital letters and the lowercase letters and the letter sounds … look on Logic of English and do their combo letters
// that make sounds". Made-up kids only. Run: node test_letter_teams.js
//   1. index.html: one LETTERTEAMS block, dated; the 50 teams in LOE's order; 3 stages; card names never clash; starterVer 2
//   2. a kid: Letter sounds done → ➡ Stage 4 → "qu sound" and "sh sound" start, their sounds saved under those names, flip deck
//   3. ＋ Add the new stages: a family's starterVer 1 copy gets the Letter Teams deck and stages 4–6, nothing else written
//   4. the drill card: the team alone in the handwriting font + "What sound does it make?" (no answer on the front); the old
//      little-letter and sound cards draw byte for byte as before
//   5. the fixture: test_fixtures/letter_teams_out.js takes LETTERTEAMS out of index.html (test_drill_pause uses it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const OLDHTML = require("./test_fixtures/letter_teams_out.js").out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
// Logic of English, Foundations scope & sequence: each multi-letter phonogram where it is first taught (lessons 12–120).
const LOE = ["qu", "sh", "th", "ck", "igh", "ch", "ee", "er", "wh", "oi", "oy", "ai", "ay", "ng",
  "ar", "or", "tch", "ow", "ou", "ough", "ea", "oa", "ir", "ur", "ear", "wor", "wr", "oo",
  "kn", "es", "gn", "bu", "gu", "dge", "ph", "ei", "ey", "eigh", "cei", "ew", "ui", "oe", "ed", "aw", "au", "augh", "ie", "ti", "si", "ci"];
// how many sounds LOE's chart gives each team (our key words must cover every one)
const NSOUNDS = { qu: 2, th: 2, ch: 3, ow: 2, ou: 5, ough: 6, ea: 3, oo: 3, es: 2, gu: 2, ei: 3, ey: 2, eigh: 2, ew: 2, oe: 2, ed: 3, augh: 2, si: 2 };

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
    return { STARTER_UNITS, STARTER_HOWTO, mastLetterVis, suPlan, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp,
      LT_STAGES: typeof LT_STAGES==="undefined"?null:LT_STAGES, AAS_DATA: typeof AAS_DATA==="undefined"?null:AAS_DATA };`)(G, db);
  w.G = G; return w;
}

// ── 1. index.html ──
console.log("\n1. index.html");
const A = "// LETTERTEAMS_START", B = "// LETTERTEAMS_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// 🔤 LETTERS_PATH") && HTML.indexOf(B) < HTML.indexOf("// LETTERS_PATH_END"), "one LETTERTEAMS block, inside LETTERS_PATH");
ok(/2026-12-13/.test(blk) && /Logic of English/.test(blk) && /NOTES_app_blocks\.md § LETTERTEAMS/.test(blk), "its header: the dated ask, the source of the order, the notes pointer");
ok(!FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "no Firebase or storage, no kid or family name; no 🔀 in index.html");
const w = boot(HTML), u = w.STARTER_UNITS.letters_path(), deck = (x, k) => x.decks.find(d => d.key === k);
const LT = deck(u, "Letter Teams");
ok(LT && LT.mode === "flip" && LT.introCap === 2 && LT.groupBy === "family", "a Letter Teams deck: flip, two at a time, by family");
ok(J(LT.cards.map(c => c.name.replace(/ sound$/, ""))) === J(LOE), "the 50 teams in Logic of English's teaching order", LT.cards.map(c => c.name));
ok(J(u.stages.map(s => [s.n, s.label])) === J([[1, "Big letters"], [2, "Little letters"], [3, "Letter sounds"], [4, "Letter teams"], [5, "More letter teams"], [6, "Tricky letter teams"]]), "6 stages: the old 3, then Letter teams · More letter teams · Tricky letter teams");
ok(J([4, 5, 6].map(n => LT.cards.filter(c => c.stage === n).length)) === J([14, 14, 22]) && LT.cards.every(c => c.order === LT.cards.indexOf(c) + 1), "stage 4 = LOE lessons 12–60 (14), 5 = 64–90 (14), 6 = 94–120 (22); order runs 1–50");
ok(LT.cards.every(c => c.family && c.name.replace(/ sound$/, "") && c.family.split(" ").indexOf(c.name.replace(/ sound$/, "")) >= 0), "each team sits in a family named for its teams (2–4 at a time)");
const all = [].concat(...u.decks.map(d => d.cards.map(c => c.name))), aas = new Set([].concat(...["p", "r", "s", "w"].map(k => (w.AAS_DATA[k] || []).map(r => r[2]))));
ok(LT.cards.every(c => / sound$/.test(c.name)) && new Set(all).size === all.length && !LT.cards.some(c => aas.has(c.name)), "named “sh sound”: unique in the path, and never an All About Spelling card name (answers are kept by name)");
ok(LT.cards.every(c => !/[.$#\[\]\/]/.test(c.name)), "every card name is a legal Firebase key");
const nS = c => (c.def.match(/\/[^\/]+\/ — /g) || []).length;
ok(LT.cards.every(c => /^\/[^\/]+\/ — \S/.test(c.def) && nS(c) === (NSOUNDS[c.name.replace(/ sound$/, "")] || 1)), "every card's back: each of the team's sounds with a key word (as many as LOE's chart lists)", LT.cards.filter(c => nS(c) !== (NSOUNDS[c.name.replace(/ sound$/, "")] || 1)).map(c => c.name));
ok(/id:"letters_path", starter:"letters_path", starterVer:2,/.test(HTML) && /letter teams/.test(u.desc), "starterVer 2 (＋ Add the new stages, Mom's tap); the description names letter teams");
const H = w.STARTER_HOWTO["Letter Teams"];
ok(H && H.main.length <= 240 && H.kid.length <= 240 && /not the letter names/.test(H.main) && !NAMES.test(H.main + H.kid), "its How-to: say the sounds, not the names; fits the box; no names");
const old = boot(OLDHTML), uo = old.STARTER_UNITS.letters_path();
ok(J(u.decks.slice(0, 3)) === J(uo.decks) && J(u.stages.slice(0, 3)) === J(uo.stages), "Letters · Lowercase · Letter Sounds and stages 1–3 byte for byte as before");

// ── 2. a kid ──
console.log("\n2. A kid moves up from Letter sounds");
w.G.unitStudies.letters_path = u; const md = w.G.masteryData;
w.unitStageFormOpen("letters_path", "kida"); w.unitStageFormSet("stage", "3"); w.unitStageFormSet("knows", "f q x z"); w.unitStageEnroll();
let st = w.unitStageStatus(u, "kida");
ok(st && st.ready && st.next && st.next.n === 4 && st.next.label === "Letter teams", "Stage 3 known → ✓ ready, next = Stage 4 Letter teams", st);
const before = w.G.writes.length;
w.unitStageMoveUp("letters_path", "kida");
const lt = (md.kida || []).filter(i => i.subject === "Letter Teams");
ok(J(lt.map(i => i.prompt)) === J(["qu sound", "sh sound"]) && lt.every(i => i.status === "introduction"), "➡ Stage 4: “qu sound” and “sh sound” start learning (two at a time)", lt.map(i => i.prompt));
const defs = (md.kida_settings || {}).definitions || {};
ok(defs["sh sound"] === "/sh/ — ship 🚢" && defs.sh == null && defs.s == null, "the sound is saved under the team card's name only", defs);
ok((md.kida_settings.cat_modes || {})["Letter Teams"] === "flip", "Letter Teams drills flip (front: the team, back: its sounds)");
ok((md.kida_custom_items || []).filter(c => c.cat === "Letter Teams").length === 14, "the bank holds stage 4's 14 teams, in order");
ok(w.G.writes.slice(before).every(x => /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/letters_path\/(kidStage|enrolled)\/kida)$/.test(x[1])), "writes are targeted paths only", w.G.writes.slice(before).map(x => x[1]));

// ── 3. ＋ Add the new stages ──
console.log("\n3. A family's copy catches up (Mom's tap)");
const s = boot(HTML), copy = JSON.parse(J(old.STARTER_UNITS.letters_path()));
copy.enrolled = { kida: true }; copy.kidStage = { kida: { stage: 3 } }; copy.decks[2].cards[0].def = "/a/ — ant 🐜";   // Mom's own back
s.G.unitStudies.letters_path = copy;
const P = s.suPlan("letters_path", 1765600000000), S = P.sum || {};
ok(P.ok && S.from === 1 && S.to === 2, "the plan: version 1 → 2", P.why);
ok(J((S.decks || []).map(d => [d.key, d.added, !!d.isNew])) === J([["Letter Teams", 50, true]]) && J((S.stages || []).map(x => x.n)) === J([4, 5, 6]), "adds the Letter Teams deck (50) and stages 4, 5, 6 — nothing else", S);
ok(P.writes.every(x => /^unitStudies\/letters_path\/(decks\/3|stages\/[345]|starterVer)$/.test(x.path)), "every write is a new path (deck 3, stages 3–5, starterVer); no old card, back, kid or stage touched", P.writes.map(x => x.path));
ok(S.backsMine === 1 && copy.decks[2].cards[0].def === "/a/ — ant 🐜" && !P.writes.some(x => /decks\/2\//.test(x.path)), "Mom's own back on an old card is left alone (and the plan counts it)");

// ── 4. the drill card ──
console.log("\n4. The drill card");
const v = w.mastLetterVis("igh sound", "Letter Teams"), v4 = w.mastLetterVis("eigh sound", "Letter Teams");
ok(/NoTears/.test(v) && />igh<\/span>/.test(v) && /What sound does it make\?/.test(v) && !/light/.test(v) && !/sound</.test(v), "the team alone, in the handwriting font, + “What sound does it make?” (no key word on the front)");
ok(/font-size:150px/.test(v4) && /font-size:190px/.test(v) && /font-size:220px/.test(w.mastLetterVis("sh sound", "Letter Teams")), "longer teams draw smaller so they fit (2 → 220, 3 → 190, 4 → 150 px)");
ok(["a", "g", "q"].every(l => w.mastLetterVis(l, "Lowercase") === old.mastLetterVis(l, "Lowercase") && w.mastLetterVis(l + " sound", "Letter Sounds") === old.mastLetterVis(l + " sound", "Letter Sounds")), "little-letter and letter-sound cards draw byte for byte as before");
ok(once(HTML, '(cat==="Lowercase"||cat==="Letter Sounds"||cat==="Letter Teams")&&typeof mastLetterVis==="function"'), "the drill's big-card hook includes Letter Teams");

// ── 5. the fixture ──
console.log("\n5. The fixture");
ok(!/LETTERTEAMS|LT_STAGES|_ltCards|Letter Teams|Letter teams/.test(OLDHTML) && /starter:"letters_path", starterVer:1,\n/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/letter_teams_out.js takes every LETTERTEAMS change out (no trace left)");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("letter_teams_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js, CONTROLCHAIN 2026-12-15)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// ✖️ MULDIVPATH — the Multiplying & Dividing Path: what × and ÷ mean, bigger multiplying and dividing, and word problems, as a
// unit with a drill, and the notebooks' Multiplying & Dividing page following that drill. Andrew 2026-12-24, on the 3rd–4th
// grade build list ("send out tons of sessions and get all the things built and done": piece 1, with the 2nd grade equal groups
// and arrays stage in front) and his rule 2026-12-18 (everything in the notebook comes from a unit that is on and feeds the
// drill; the notebook does not run ahead). Made-up cards only. Run: node test_muldiv_path.js
//   1. index.html: one MULDIVPATH block, dated; 10 stages; two flip decks; every back worked out here from the card's own numbers
//   2. each stage holds only its own kinds of problem; no fact card (those stay in Math Fluency)
//   3. a new kid joins at stage 1 and at stage 5; targeted writes only
//   4. the drill card: the answer-card line and the picture line
//   5. the notebooks: the library's, Lucy's and Ellis's Multiplying & Dividing page — the child's own cards, new problems of
//      the same kinds only, the child's word problems, no answer on the child's page; a kid with no such cards prints as before
//   6. the fixture: test_fixtures/muldiv_path_out.js takes MULDIVPATH out of index.html and notebooks.js
const fs = require("fs"), path = require("path");
const UP = require("./test_fixtures/muldiv_up_out.js");   // MULDIVUP (stages 11 to 17, 2026-12-25) sits inside this block: taken out first, so this file checks the ten stages as they were (test_muldiv_up.js checks the rest)
const HTML = UP.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
const NBSRC = UP.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FX = require("./test_fixtures/muldiv_path_out.js");
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const X = "\u00d7", D = "\u00f7", num = s => parseInt(String(s).replace(/,/g, ""), 10);
// a card worked out HERE, not by the app's code: [kind, back] from the name alone
function work(name) {
  let m;
  if ((m = /^(\d+) (groups|rows) of (\d+): how many in all\?$/.exec(name))) return [m[2] === "rows" ? "arr" : "grp", String(m[1] * m[3])];
  if (/^\d+( \+ \d+)+$/.test(name)) return ["rep", String(name.split(" + ").reduce((t, x) => t + +x, 0))];
  if ((m = /^What does (\d+) × (\d+) mean\?$/.exec(name))) return ["mx", m[1] + " groups of " + m[2]];
  if ((m = /^(\d+) groups of (\d+): write it with ×$/.exec(name))) return ["wx", m[1] + " × " + m[2] + " = " + m[1] * m[2]];
  if ((m = /^(\d+) × (\d+) is the same as \2 × __$/.exec(name))) return ["turn", m[1]];
  if ((m = /^What does (\d+) ÷ (\d+) mean\?$/.exec(name))) return ["md", m[1] + " in " + m[2] + " equal groups"];
  if ((m = /^(\d+) × __ = (\d+)$/.exec(name)) || (m = /^__ × (\d+) = (\d+)$/.exec(name))) return ["miss", String(m[2] / m[1])];
  if ((m = /^(\d+) ÷ __ = (\d+)$/.exec(name))) return ["miss", String(m[1] / m[2])];
  if ((m = /^(\d+) × (\d+) = (\d+), so \3 ÷ \2 = __$/.exec(name))) return ["fam", String(m[3] / m[2])];
  if ((m = /^([\d,]+) × ([\d,]+)$/.exec(name))) { const a = num(m[1]), b = num(m[2]), hi = Math.max(a, b), lo = Math.min(a, b), tens = n => /^[1-9]0+$/.test(String(n));
    const k = hi <= 10 ? "fact" : lo <= 9 ? (tens(hi) ? (hi < 100 ? "x10" : "x100") : hi < 100 ? (String(hi).split("").every(d => d * lo < 10) ? "m21" : "m21T") : hi < 1000 ? "m31" : "m41") : (tens(hi) && tens(lo) ? "xtt" : "m22");
    return [k, (a * b).toLocaleString("en-US")]; }
  if ((m = /^([\d,]+) ÷ (\d)$/.exec(name))) { const a = num(m[1]), b = +m[2], q = Math.floor(a / b), r = a % b;
    if (r) return [q <= 9 ? "rem" : "dR", q + " remainder " + r];
    const z = String(a).replace(/0+$/, ""), d10 = q > 10 && z.length < String(a).length && [z, z + "0", z + "00"].some(t => t.length < String(a).length && +t % b === 0 && +t / b <= 9);
    return [q <= 10 ? "dfact" : d10 ? "d10" : "d" + String(a).length + "1", q.toLocaleString("en-US")]; }
  return null;
}
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll,
      mdp: (typeof mdpSolve==="function") ? { mdpSolve, mdpCardName, mdpCalc, mdpStoryAns, mdpVis, MDP_STAGES } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// MULDIVPATH_START", B = "// MULDIVPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one MULDIVPATH block, inside STARTER_UNITS");
ok(/2026-12-24/.test(blk) && /NOTES_app_blocks\.md § MULDIVPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no shuffle emoji");
ok(/## MULDIVPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.muldiv_path && w.STARTER_UNITS.muldiv_path(), K = w.mdp;
ok(u && u.id === "muldiv_path" && u.starter === "muldiv_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Multiplying & Dividing Path" && u.family === "numbers", "a new starter path: muldiv_path, starterVer 1, in the numbers family");
ok(J(u.stages.map(s => s.label)) === J(["Equal groups & arrays", "What × means", "What ÷ means", "Tens and hundreds", "Two-digit times one-digit", "Bigger multiplying", "Dividing with leftovers", "Long division", "Word problems", "Bigger word problems"]) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), "10 stages, easiest first (the 2nd grade equal groups and arrays stage in front)", u.stages.map(s => s.label));
const SD = u.decks[0], WD = u.decks[1], cards = SD.cards.concat(WD.cards);
const st = n => cards.filter(c => c.stage === n);
ok(u.decks.length === 2 && SD.key === "Multiply and Divide" && WD.key === "Multiply and Divide Stories" && u.decks.every(d => d.mode === "flip" && d.introCap === 2 && d.groupBy === "family"), "two decks: Multiply and Divide and Multiply and Divide Stories (flip), two new cards at a time");
ok(cards.every(c => c.name && typeof c.def === "string" && c.def && !/undefined|null|NaN/.test(c.def) && c.family && c.stage >= 1 && c.stage <= 10) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/%]/.test(c.name)), "names unique, legal keys (no period anywhere)", cards.length);
ok(J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => st(n).length)) === J([24, 18, 20, 26, 18, 18, 12, 22, 16, 14]) && SD.cards.length === 158 && WD.cards.length === 30, "cards per stage: 24, 18, 20, 26, 18, 18, 12, 22, 16, 14 (158 problems, 30 stories)", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => st(n).length));
ok(SD.cards.every(c => c.stage <= 8 && work(c.name)) && WD.cards.every(c => c.stage >= 9 && !work(c.name) && /\?$/.test(c.name)), "stages 1–8 are problem cards (named by their problem); stages 9 and 10 are stories with a question");
ok(SD.cards.every(c => c.def === work(c.name)[1]), "every problem card's back is its answer, worked out here from the card's own numbers", SD.cards.filter(c => c.def !== work(c.name)[1]).map(c => c.name + " = " + c.def + " / " + work(c.name)[1]));
ok(SD.cards.every(c => { const p = K.mdpSolve(c.name); return p && p.k === work(c.name)[0] && p.ans === c.def && p.t === c.name; }), "mdpSolve reads every card back: the same kind as worked out here, and its back", SD.cards.filter(c => (K.mdpSolve(c.name) || {}).k !== work(c.name)[0]).map(c => c.name));
ok(SD.cards.every(c => c.name.indexOf("*") < 0 && !/\dx\d|\d x \d/.test(c.name) && c.name.indexOf("/") < 0), "a times card has a real × and a dividing card a real ÷");
{ const hand = { "3 groups of 4: how many in all?": "12", "5 rows of 5: how many in all?": "25", "3 + 3 + 3 + 3": "12", "What does 5 × 6 mean?": "5 groups of 6", "2 groups of 8: write it with ×": "2 × 8 = 16", "7 × 3 is the same as 3 × __": "7", "What does 12 ÷ 3 mean?": "12 in 3 equal groups", "5 × __ = 35": "7", "__ × 3 = 27": "9", "40 ÷ __ = 8": "5", "5 × 9 = 45, so 45 ÷ 9 = __": "5", "6 × 50": "300", "5 × 700": "3,500", "50 × 40": "2,000", "1,800 ÷ 3": "600", "13 × 3": "39", "79 × 8": "632", "647 × 8": "5,176", "4,076 × 6": "24,456", "38 × 47": "1,786", "19 ÷ 5": "3 remainder 4", "75 ÷ 9": "8 remainder 3", "91 ÷ 7": "13", "3,612 ÷ 6": "602", "407 ÷ 3": "135 remainder 2" };
  ok(Object.keys(hand).every(q => (SD.cards.find(c => c.name === q) || {}).def === hand[q]), "25 problem cards checked by hand (some from every family)", Object.keys(hand).filter(q => (SD.cards.find(c => c.name === q) || {}).def !== hand[q])); }
// the stories
{ const src = [].concat(...K.MDP_STAGES.filter(s => s.n >= 9).map(s => [].concat(...s.fams.map(f => f[2]))));
  ok(src.length === 30 && src.every(c => { const card = WD.cards.find(x => x.name === c[0]), ans = K.mdpStoryAns(c); return card && ans >= 1 && ans <= 100 && card.def === ans + " " + c[2]; }), "every story's back is its number sentence's answer and what it counts (“24 apples”)");
  ok(src.every(c => { const inSum = c[1].match(/\d+/g), inStory = c[0].match(/\d+/g) || []; return inStory.every(n => inSum.indexOf(n) >= 0) && inSum.every(n => inStory.indexOf(n) >= 0); }), "every number in a story's number sentence is a number from its story, and no other number is in the story", src.filter(c => { const inSum = c[1].match(/\d+/g), inStory = c[0].match(/\d+/g) || []; return !(inStory.every(n => inSum.indexOf(n) >= 0) && inSum.every(n => inStory.indexOf(n) >= 0)); }).map(c => c[1]));
  ok(src.every(c => (c[0].match(/\d+/g) || []).indexOf(String(K.mdpStoryAns(c))) < 0 && c[0].split(":").length === 2), "no story holds its own answer; each is one sentence with a colon before its question", src.filter(c => (c[0].match(/\d+/g) || []).indexOf(String(K.mdpStoryAns(c))) >= 0).map(c => c[0]));
  const hand = { "A spider has 8 legs: how many legs do 5 spiders have?": "40 legs", "A garden has 6 rows with 7 plants in each row: how many plants are in the garden?": "42 plants", "3 friends share 27 stickers equally: how many stickers does each friend get?": "9 stickers", "28 children line up in teams of 7: how many teams are there?": "4 teams", "A blue rope is 8 feet long and a red rope is 40 feet long: how many times as long is the red rope?": "5 times as long", "33 children are going on a trip and each van holds 7 children: how many vans are needed?": "5 vans", "A baker has 50 eggs and each cake takes 8 eggs: how many whole cakes can she make?": "6 cakes", "Sam has 47 stickers and puts 5 on each page until he cannot fill another page: how many stickers are left over?": "2 stickers", "There are 70 books and each box holds 8 books: how many boxes are needed to hold them all?": "9 boxes", "Mia buys 3 packs of 12 pencils and gives 5 pencils away: how many pencils does she have left?": "31 pencils", "Ben has 20 red and 16 blue blocks and puts them all in stacks of 4: how many stacks does he make?": "9 stacks", "A book has 96 pages and Zoe reads 8 pages a day for 7 days: how many pages are left to read?": "40 pages", "Ana packs 132 oranges into bags of 6 and sells each bag for 3 dollars: how many dollars does she get?": "66 dollars" };
  ok(Object.keys(hand).every(q => (WD.cards.find(c => c.name === q) || {}).def === hand[q]), "13 stories checked by hand (every leftover story, and the two-step ones with a bracket or × before −)", Object.keys(hand).filter(q => (WD.cards.find(c => c.name === q) || {}).def !== hand[q]));
  ok(st(9).every(c => src.find(x => x[0] === c.name)[1].match(/\d+/g).length === 2) && st(10).filter(c => c.family === "Two steps").every(c => src.find(x => x[0] === c.name)[1].match(/\d+/g).length === 3), "a stage 9 story has one step; a Two steps story two");
  ok(src.filter(c => c[3]).length === 4 && src.filter(c => c[3]).every(c => { const m = c[1].split("÷"); return m[0] % m[1] !== 0; }) && src.filter(c => !c[3]).every(c => K.mdpCalc(c[1]) !== null), "the four leftover stories do not come out even; every other story does");
  ok(!/Lincoln|Ellis|Lucy|Julian|Adrienne|Taylor|Makenzie|Caleb|Zuri|Andrew/.test(J(src)), "no story names a child of the families"); }
ok(K.mdpCalc("3×12-5") === 31 && K.mdpCalc("96-8×7") === 40 && K.mdpCalc("(20+16)÷4") === 9 && K.mdpCalc("132÷6×3") === 66 && K.mdpCalc(" 4 × 8 + 6 ") === 38 && [null, "", "a×b", "7÷2", "3×", "(3+4", "3.5×2", "5-9", "4÷0", "3**2"].every(x => K.mdpCalc(x) === null), "mdpCalc: × and ÷ before + and −, brackets first; nothing else is read, and a division that does not come out even is refused");
ok([null, "", "hello", "6 × 0", "1 × 5", "23 x 3", "1800 ÷ 3", "12 ÷ 0", "5 + 5 + 4", "7 × 3 is the same as 4 × __", "What does 13 ÷ 3 mean?", "3 × __ = 13", "4 × 6 = 25, so 25 ÷ 6 = __", "__ × __ = 12", "123,456 × 2", "9 groups of 4: how many in all?"].every(x => K.mdpSolve(x) === null), "mdpSolve reads nothing that is not one of its cards");
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "muldiv_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
ok(all.indexOf("Multiply and Divide") < 0 && all.indexOf("Multiply and Divide Stories") < 0 && !/\n  "?(Multiply and Divide|Multiply and Divide Stories)"?:\[/.test(HTML), "no other starter unit (and no built-in list) has either deck");
const H1 = w.STARTER_HOWTO["Multiply and Divide"], H2 = w.STARTER_HOWTO["Multiply and Divide Stories"];
ok(H1 && H2 && [H1, H2].every(H => H.main.length <= 240 && H.kid.length <= 240 && !/\d/.test(H.kid)), "the two How-tos fit the box and say no number to the kid", H1 && [H1.main.length, H2.main.length]);
ok(!w.UA_ATTACH.muldiv_path && !w.uaLocked(u, "ellis") && !w.uaLocked(u, "lucy"), "no hook-up row: every kid joins the plain way (a grown-up picks the stage)");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.muldiv_path && !old.mdp && !old.STARTER_HOWTO["Multiply and Divide"] && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "muldiv_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the hook-up rows and the other How-tos");
{ const ks = Object.keys(w.STARTER_UNITS); ok(ks.indexOf("muldiv_path") === ks.indexOf("addsub_path") + 1 && ks.indexOf("muldiv_path") < ks.indexOf("all_about_spelling"), "on the Add card it sits with the other paths, right after Bigger Adding & Subtracting"); }

console.log("\n2. Each stage holds only its own kinds");
{ const kinds = n => [...new Set(st(n).map(c => work(c.name)[0]))].sort();
  ok(J(kinds(1)) === J(["arr", "grp", "rep"]) && st(1).every(c => +c.def <= 40 && (work(c.name)[0] === "rep" || +c.def <= 25)), "stage 1 (2nd grade): equal groups, rows and adding the same number; the pictures hold 25 dots at most", kinds(1));
  ok(J(kinds(2)) === J(["mx", "turn", "wx"]) && J(kinds(3)) === J(["fam", "md", "miss"]), "stage 2: what × means; stage 3: what ÷ means, missing numbers, fact families", [kinds(2), kinds(3)]);
  ok(J(kinds(4)) === J(["d10", "x10", "x100", "xtt"]), "stage 4: tens and hundreds only", kinds(4));
  ok(J(kinds(5)) === J(["m21", "m21T"]) && st(5).findIndex(c => work(c.name)[0] === "m21T") === 8, "stage 5: two-digit times one-digit, the eight without trading first", kinds(5));
  ok(J(kinds(6)) === J(["m22", "m31", "m41"]) && J(kinds(7)) === J(["rem"]) && J(kinds(8)) === J(["d21", "d31", "d41", "dR"]), "stage 6: bigger multiplying; stage 7: leftovers with a one-digit answer; stage 8: long division", [kinds(6), kinds(7), kinds(8)]);
  ok(SD.cards.every(c => ["fact", "dfact"].indexOf(work(c.name)[0]) < 0), "no fact card is in the path (6 × 7 and 42 ÷ 6 stay in Math Fluency's Math Facts deck)");
  ok(SD.cards.every(c => SD.cards.filter(x => x.family === c.family).every(x => x.stage === c.stage)) && WD.cards.every(c => WD.cards.filter(x => x.family === c.family).every(x => x.stage === c.stage)), "a family never crosses two stages"); }

console.log("\n3. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/muldiv_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.muldiv_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("muldiv_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Multiply and Divide");
  ok(J(it.map(i => i.prompt)) === J(["2 groups of 3: how many in all?", "3 groups of 2: how many in all?"]) && it.every(i => i.status === "introduction") && !(md.kida || []).some(i => i.subject === "Multiply and Divide Stories"), "stage 1: the first two equal-groups cards start learning; no story yet", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})["Multiply and Divide"] === "flip" && defs["2 groups of 3: how many in all?"] === "6" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {})["Multiply and Divide"]) === J(H1.main), "the How-to rides along to the drill");
  w.G.writes.length = 0;
  w.unitStageFormOpen("muldiv_path", "kidb"); w.unitStageFormSet("stage", "5"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Multiply and Divide" && i.status === "introduction");
  ok(J(mx.map(i => i.prompt)) === J(["23 × 3", "12 × 4"]) && ((md.kidb_settings || {}).definitions || {})["23 × 3"] === "69" && w.G.writes.every(x => WR.test(x[1])), "stage 5 (a 4th grader who knows the facts): 23 × 3 and 12 × 4 start learning; targeted writes only", [(md.kidb || []).filter(i => i.subject === "Multiply and Divide").map(i => i.prompt + ":" + i.status).slice(0, 6), w.G.writes.map(x => x[1])]);
}

console.log("\n4. The drill card");
ok(once(HTML, '||cat==="Multiply and Divide"||cat==="Multiply and Divide Stories")&&_catMode==="flip"&&!!_vocabDef);') && OLDHTML.indexOf('cat==="Multiply and Divide"') < 0, "the answer-card line: a Multiply and Divide or Multiply and Divide Stories flip card with a back counts as an answer card");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain (those lines untouched)");
ok(once(HTML, 'if(!bigVis&&cat==="Multiply and Divide"&&typeof mdpVis==="function") bigVis=mdpVis(it.prompt)||"";'), "the picture line: one line, only for this deck");
{ const g = K.mdpVis("3 groups of 4: how many in all?"), a = K.mdpVis("4 rows of 5: how many in all?");
  ok((g.match(/<rect /g) || []).length === 3 && (g.match(/<circle /g) || []).length === 12 && (a.match(/<circle /g) || []).length === 20 && (a.match(/<rect /g) || []).length === 0, "an equal-groups card draws 3 rings of 4 dots; a rows card draws 20 dots");
  ok([g, a].every(s => !/<text|>\s*\d+\s*</.test(s)), "a picture carries no numeral, so never its answer");
  ok(SD.cards.filter(c => c.stage === 1 && work(c.name)[0] !== "rep").every(c => K.mdpVis(c.name)) && SD.cards.filter(c => c.stage > 1 || work(c.name)[0] === "rep").every(c => K.mdpVis(c.name) === "") && K.mdpVis("hello") === "", "every equal-groups and rows card has its picture; no other card has one"); }

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MULDIV_START"), e = NBSRC.indexOf("  // NB_MULDIV_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_MULDIV_START") && /2026-12-24/.test(NBSRC.slice(a, e)), "notebooks.js: one NB_MULDIV block, dated");
  const core = (s, ind) => { const i = s.indexOf(ind + "// MDPCORE_START"), j = s.indexOf(ind + "// MDPCORE_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.replace(/^\s+/, "")).join("\n"); };
  ok(core(HTML, "") && core(HTML, "") === core(NBSRC, "  ") && once(HTML, "// MDPCORE_START") && once(NBSRC, "// MDPCORE_START"), "the card reader and the pictures (MDPCORE) are the same text in index.html and notebooks.js");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s) => ({ subject: "Multiply and Divide", prompt: p, status: s || "introduction" }), W = (p, s) => ({ subject: "Multiply and Divide Stories", prompt: p, status: s || "introduction" });
  const defs = {}; WD.cards.forEach(c => defs[c.name] = c.def);
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, letterSounds: defs }, extra || {});
  const page = (h) => { const i = h.indexOf('<div class="page-label">Multiplying and Dividing —'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Math Facts", prompt: "6×7", status: "active" }];
  const box = (pg, cls) => { const i = pg.indexOf('<div class="' + cls + '"'); if (i < 0) return ""; const nx = ["mdp-mine", "mdp-fresh", "mdp-words"].map(c => pg.indexOf('<div class="' + c + '"', i + 10)).filter(x => x > 0); return pg.slice(i, nx.length ? Math.min(...nx) : pg.length); };
  const probs = (h) => [...h.matchAll(/class="mdp-prob" data-k="[^"]*" data-p="([^"]+)"/g)].map(m => m[1]);
  const qs = (pg) => [...pg.matchAll(/class="mdp-q"[^>]*>\d+\. ([^<]+)</g)].map(m => m[1]);
  const upTo = (n, learnN, from) => { const cs = SD.cards.filter(c => c.stage <= n && c.stage >= (from || 1)); return cs.map((c, i) => C(c.name, i >= cs.length - learnN ? "introduction" : "active")); };
  const LIB4 = { kidName: "Mak", grade: "4th grade", notebookType: "lib34" };
  const KIDS = [["Lucy's", "lucy", {}], ["Ellis's", "ellis", {}], ["the library's (2nd grade)", "zed", { kidName: "Sam", grade: "2nd grade", notebookType: "lib12" }], ["the library's (4th grade)", "zed", LIB4], ["the library's (7th grade)", "zed", { kidName: "Tay", grade: "7th grade", notebookType: "lib78" }]];
  const mine = upTo(5, 2).concat([W(WD.cards[0].name, "active"), W(WD.cards[1].name), W(WD.cards[2].name)]), have = mine.map(c => c.prompt);
  KIDS.forEach(([label, kid, ex]) => {
    const g1 = NB.generate(kid, ctx(kid, other.concat(mine), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), m = probs(box(pg, "mdp-mine")), f = probs(box(pg, "mdp-fresh")), q = qs(pg);
    ok(pg && g1.student.split('<div class="page-label">Multiplying and Dividing').length === 2 && g0.student.indexOf("Multiplying and Dividing") < 0 && g0.student.indexOf("mdp-") < 0, label + ": one Multiplying & Dividing page for a kid with the cards, none without");
    ok(m.length === 6 && m.every(t => have.indexOf(t) >= 0) && m[0] === "36 × 9" && m[1] === "84 × 6", label + ": six of the child's own cards, the two being learned first", m);
    ok(f.length === 6 && f.every(t => work(t) && have.indexOf(t) < 0) && new Set(f.concat(m)).size === 12, label + ": six new problems, none a card the child has, none twice", f);
    ok(J([...new Set(f.map(t => work(t)[0]))].sort()) === J(["d10", "m21", "m21T"]) && f.every(t => K.mdpSolve(t)), label + ": every new problem is one of the three hardest kinds the child's cards hold — nothing past stage 5", f.map(t => work(t)[0]));
    ok(q.length === 2 && q[0] === WD.cards[1].name && q[1] === WD.cards[2].name, label + ": two of the child's stories, the ones being learned first", q);
    const txt = pg.replace(/<[^>]+>/g, " ");
    ok(m.concat(f).every(t => !new RegExp("=[ \\t]*" + work(t)[1].replace(/,/g, ",?") + "\\b").test(txt)) && !/=[ \t]*\d/.test(txt.replace(/\d+ × \d+ = \d+, so/g, "").replace(/× __ = \d+|÷ __ = \d+/g, "")) && q.every(x => txt.indexOf(defs[x]) < 0), label + ": no answer is printed on the child's page");
    const rest = g1.student.replace(pg, "");
    ok(kid === "lucy" ? rest.replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n") : g1.student.length > g0.student.length, label + (kid === "lucy" ? ": that page is the only difference in the child's book" : ": the page is added"));
  });
  { const g1 = NB.generate("zed", ctx("zed", mine, LIB4)), g0 = NB.generate("zed", ctx("zed", [], LIB4)), pg = page(g1.student);
    ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), "the library notebook: the page is the only difference in the child's book");
    ok(g1.student.indexOf("Multiplying and Dividing — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page", g1.student.match(/<div class="page-label">[^<]*/g).slice(-3));
    const line = (/Multiplying and dividing — from the[^<]*/.exec(g1.parent) || [""])[0], m = probs(box(pg, "mdp-mine")), f = probs(box(pg, "mdp-fresh"));
    ok(line.indexOf("from the drill: " + m.map((t, i) => (i + 1) + ") " + work(t)[1]).join(" · ") + ".") > 0 && line.indexOf("New ones: " + f.map((t, i) => (i + 1) + ") " + work(t)[1]).join(" · ") + ".") > 0 && line.indexOf("Word problems: 40 legs; 28 children.") > 0 && g0.parent.indexOf("Multiplying and dividing") < 0 && g1.parent.split('<div class="page-label">').length === g0.parent.split('<div class="page-label">').length, "the parent guide's line has the answers in the order printed (worked out here), and adds no page", line);
    const gl = NB.generate("lucy", ctx("lucy", mine)), gl0 = NB.generate("lucy", ctx("lucy", [])), comp = gl.parent.slice(gl.parent.indexOf("Teaching Companion — Multiplying and Dividing"));
    ok(gl.parent.split("Teaching Companion — Multiplying and Dividing").length === 2 && gl0.parent.indexOf("Multiplying and Dividing") < 0 && probs(page(gl.student)).every(t => comp.indexOf(t + ": " + work(t)[1]) > 0) && comp.indexOf("40 legs.") > 0, "Lucy's Companion: one answers page, every problem with its answer (worked out here) and the stories' backs");
    const ge = NB.generate("ellis", ctx("ellis", mine)), ge0 = NB.generate("ellis", ctx("ellis", [])), ea = ge.parent.slice(ge.parent.indexOf("Multiplying and Dividing · answers"));
    ok(ge.parent.split("Multiplying and Dividing · answers —").length === 2 && ge0.parent.indexOf("Multiplying") < 0 && probs(page(ge.student)).every(t => ea.indexOf(t + ": " + work(t)[1]) > 0) && ea.indexOf("28 children.") > 0 && ge.student.indexOf("{{el:") < 0 && ge.student.indexOf("Spelling — Week") < 0, "Ellis's notebook: one grown-up answers page, every answer worked out here; its colours are painted in"); }
  // who gets what
  const lb = (items, wk, ex) => page(NB.generate("zed", ctx("zed", items, Object.assign({}, LIB4, ex || {}), wk)).student);
  ok(lb([{ subject: "Math Facts", prompt: "23 × 3", status: "active" }, { subject: "Word Problems", prompt: WD.cards[0].name, status: "active" }]) === "", "a times-looking card in another deck is not a Multiply and Divide card: no page");
  ok(lb([C("hello"), C("6 × 7"), C("42 ÷ 6"), C("23 x 3")]) === "", "a card in the deck the page cannot work (words, a plain fact, an x for ×): no page");
  { const p = lb([C("2 groups of 3: how many in all?"), C("3 groups of 2: how many in all?")]), m = probs(box(p, "mdp-mine")), f = probs(box(p, "mdp-fresh"));
    ok(J(m) === J(["2 groups of 3: how many in all?", "3 groups of 2: how many in all?"]) && f.length === 6 && f.every(t => work(t)[0] === "grp" && +work(t)[1] <= 25) && qs(p).length === 0 && p.indexOf("mdp-words") < 0, "just joined (two equal-groups cards): the two cards, six new equal-groups pictures to 25, no rows yet, no empty story box", [m, f]);
    ok((p.match(/<svg class="mdp-pic"/g) || []).length === 8 && p.indexOf(" groups of ") > 0 && !/data-pic="g\dx\d"[^>]*>[^<]*<text/.test(p) && p.replace(/<[^>]+>/g, " ").indexOf("how many in all") < 0, "…each one a picture to count with blanks to fill (never the numbers)"); }
  { const p = lb(upTo(8, 2, 7)), f = probs(box(p, "mdp-fresh")), ks = [...new Set(f.map(t => work(t)[0]))].sort();
    ok(f.length === 6 && J(ks) === J(["d31", "d41", "dR"]) && ks.every(k => f.filter(t => work(t)[0] === k).length === 2), "a kid on stage 8: the new problems are the three hardest kinds held, two of each", f.map(t => work(t)[0]));
    ok(f.every(t => p.indexOf('data-k="' + work(t)[0] + '" data-p="' + t + '"') > 0) && (p.match(/border-radius:9px 0 0 0/g) || []).length === 12, "…each printed as a long-division bracket with room to work"); }
  { const p = lb([W(WD.cards[5].name, "active")]); ok(probs(p).length === 0 && J(qs(p)) === J([WD.cards[5].name]) && p.indexOf("mdp-mine") < 0 && p.indexOf("mdp-fresh") < 0, "story cards only: one story, no empty problem boxes"); }
  { const p = lb([C("23 × 3", "active"), C("23 × 3", "active"), C("84 ÷ 4", "active")]); ok(J(probs(box(p, "mdp-mine")).sort()) === J(["23 × 3", "84 ÷ 4"]), "the same card twice is printed once"); }
  { const known = upTo(5, 0), a16 = probs(lb(known, "week16")), a17 = probs(lb(known, "week17"));
    ok(J(a16) !== J(a17) && J(a16) === J(probs(lb(known, "week16"))) && J(probs(lb(known, "week16", { kidName: "Zoe" })).slice(6)) !== J(a16.slice(6)), "the learned cards take turns and the new problems change week by week; the same week always prints the same; another child gets other new problems"); }
  { let bad = 0, n = 0; for (let wk = 1; wk <= 36; wk++) for (let s = 1; s <= 8; s++) { const mineS = upTo(s, 2), p = lb(mineS, "week" + wk), held = new Set(mineS.map(c => work(c.prompt)[0])), have2 = mineS.map(c => c.prompt), f = probs(box(p, "mdp-fresh")); n += f.length;
      if (f.length !== 6 || new Set(f).size !== 6 || f.some(t => !work(t) || !held.has(work(t)[0]) || have2.indexOf(t) >= 0 || (K.mdpSolve(t) || {}).ans !== work(t)[1])) bad++; }
    ok(bad === 0 && n === 36 * 8 * 6, "36 weeks × stages 1–8: always six new problems, each a kind held, never a card the child has, each one's answer agreeing with the one worked out here", bad); }
  { const x = NB.generate("zed", ctx("zed", [W('Is <b>this</b> "ok" & fine?')], LIB4)).student; ok(x.indexOf("<b>this</b>") < 0 && x.indexOf("Is &lt;b&gt;this&lt;/b&gt; &quot;ok&quot; &amp; fine?") > 0, "a story's words are printed as plain text"); }
  { const g = NB.generate("zed", ctx("zed", [W("A story with no saved back: how many?")], LIB4)); ok(/Word problems: on the back of its drill card\./.test(g.parent), "a story with no saved back: the guide points to the drill card"); }
  // every notebook with no such cards is the same as with the block and its lines taken out
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(OLD && OLDNB.length < NBSRC.length && !/mdp[A-Z]|mdpw|MDP_/.test(OLDNB), "notebooks.js with the block and its lines taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Sam", grade: "2nd grade", notebookType: "lib12" }], ["zed", LIB4], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no such cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4 and 7–8) builds exactly as before");
  ok(["julian", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, mine)); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K notebook and Lincoln's own notebook have no Multiplying & Dividing page (not built for them)");
  { const a1 = NB.generate("lucy", ctx("lucy", [{ subject: "Word Problems", prompt: "Mia has 24 stickers and gets 15 more: how many stickers does she have now?", status: "active" }].concat(mine))).student;
    ok(a1.indexOf('<div class="page-label">Adding and Subtracting') > 0 && (a1.split('<div class="page-label">Adding and Subtracting')[1] || "").split('<div class="page-label">')[0].indexOf("spider") < 0, "the Adding & Subtracting page never prints a multiplying story (the stories have their own deck)"); }
}

console.log("\n6. The fixture");
ok(!/MULDIVPATH|MDP_STAGES|_mdpDecks|muldiv_path|mdpSolve|Multiply and Divide/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/muldiv_path_out.js takes every MULDIVPATH change out of index.html");
{ const cc = require(path.join(__dirname, "test_fixtures", "control_chain.js")), cf = cc.files();
  ok(cf.indexOf("muldiv_path_out.js") >= 0 && cf.indexOf("muldiv_path_out.js") < cf.indexOf("story_words_out.js"), "test_drill_pause.js takes it out (through test_fixtures/control_chain.js), before the Story Words fixture (they share the answer-card line)");
  ok(require("./test_fixtures/story_words_out.js").out(HTML).indexOf("MULDIVPATH") < 0 && /muldiv_path_out\.js"\)\.out\(s\)/.test(fs.readFileSync(path.join(__dirname, "test_fixtures", "story_words_out.js"), "utf8")), "the Story Words fixture runs it first, so every older path's test takes it out by itself"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

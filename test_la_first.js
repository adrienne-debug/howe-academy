// 📝 LAFIRST — Language Arts: First Steps: the young grammar (1st–2nd grade) that comes before the Language Arts unit, as its
// own staged path with a drill, and the notebooks' Sentences and Words page printing that drill's cards as written work.
// Andrew 2026-12-23 ("go on all", to the 1st–2nd grade list: "Extend … Language Arts (young grammar)") and his rule 2026-12-18
// ("Everything that he's learning in his notebook should be tied to a unit, and the unit should be on … everything should be
// intertwined"). Made-up kids only. Run: node test_la_first.js
//   1. index.html: one LAFIRST block, dated; 10 stages; one Sentences and Words flip deck; names legal, backs checked
//   2. the Language Arts unit is untouched: same record, still plain (no stages), la_unit.js byte for byte as on main's hash
//   3. a new kid joins at stage 1 and at stage 6; targeted writes only; a kid on Language Arts is not written
//   4. the drill card: the answer-card line
//   5. the notebooks: Lucy's and the library's Sentences and Words page — only the child's own cards, never an answer on the
//      child's page; a kid with none of these cards prints exactly as before
//   6. the fixture: test_fixtures/la_first_out.js takes LAFIRST out of index.html and notebooks.js (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/story_words_out.js").out(require("./test_fixtures/grade_units_out.js").out(require("./test_fixtures/unit_feed_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))));   // 📖 STORYWORDS (a later path: it added to the answer-card line) and 🌱 GRADEUNITS (its list names this deck to find the unit) are taken out first
const NBSRC = require("./test_fixtures/look_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FIX = require("./test_fixtures/la_first_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const DECK = "Sentences and Words", DOT = "\u2024";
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
    return { STARTER_UNITS, STARTER_HOWTO, unitStageFormOpen, unitStageFormSet, unitStageEnroll, _ustStagesWithCards };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// LAFIRST_START", B = "// LAFIRST_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END") && HTML.indexOf(A) > HTML.indexOf("// LASTARTER_END"), "one LAFIRST block, inside STARTER_UNITS, after the Language Arts starter");
ok(/2026-12-23/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § LAFIRST/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## LAFIRST/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.la_first_path && w.STARTER_UNITS.la_first_path();
ok(u && u.id === "la_first_path" && u.starter === "la_first_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Language Arts: First Steps" && !u._shell, "a new starter path: la_first_path, starterVer 1, built without a lazy file");
const LABELS = ["Capital and end mark", "Naming words", "Doing words", "Describing words", "Kinds of sentences", "Contractions", "Compound words", "More than one and endings", "Opposites", "ABC order"];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) && w._ustStagesWithCards(u).length === 10, "10 stages, easiest first, every one with cards", u.stages.map(s => s.label));
const deck = u.decks[0], cards = deck.cards, back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n), rest = (c, p) => c.name.indexOf(p) === 0 ? c.name.slice(p.length) : null;
ok(u.decks.length === 1 && deck.key === DECK && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "one deck: Sentences and Words (flip), two new cards at a time");
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 10) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/<>&"]/.test(c.name)) && cards.every(c => !/[<>&]/.test(c.def)), "names unique and legal as database keys (a period in a name is ․); no markup in a name or a back", cards.length);
ok(J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => st(n).length)) === J([14, 14, 12, 12, 12, 19, 21, 29, 21, 16]) && cards.length === 170, "cards per stage: 14, 14, 12, 12, 12, 19, 21, 29, 21, 16 (170)", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => st(n).length));
// the backs, worked out here from the card
{ const fx = st(1).filter(c => rest(c, "Fix it: ") != null);
  ok(fx.length === 8 && fx.every(c => { const r = rest(c, "Fix it: "); return r === r.toLowerCase() && !/[.?!\u2024]$/.test(r) && /^[A-Z]/.test(c.def) && /[.?!]$/.test(c.def) && c.def.slice(0, -1).toLowerCase() === r; }), "Fix it: the front has no capital and no end mark; the back is the same words with both", fx.map(c => c.def));
  ok(fx.filter(c => /\?$/.test(c.def)).every(c => /^(Where|Can|What) /.test(c.def)) && fx.filter(c => /\?$/.test(c.def)).length === 3, "…three of them are asking sentences (a question mark)"); }
{ const find = (n, p) => st(n).filter(c => rest(c, p) != null);
  ok([[2, "Find the naming word: "], [3, "Find the doing word: "], [4, "Find the describing word: "]].every(([n, p]) => { const f = find(n, p); return f.length === 6 && f.every(c => { const s = rest(c, p); return s.slice(-1) === DOT && s.replace(DOT, "").split(" ").indexOf(c.def) >= 0; }); }), "Find the word: six sentences a stage, each ends with its period and holds the word on its back");
  const kinds = st(5).filter(c => rest(c, "What kind of sentence: ") != null), end = c => rest(c, "What kind of sentence: ").slice(-1);
  ok(kinds.length === 8 && kinds.every(c => (c.def === "Asking") === (end(c) === "?") && (c.def === "Exclaiming") === (end(c) === "!") && (c.def === "Telling" || c.def === "A command" ? end(c) === DOT : true)) && J(["Telling", "Asking", "Exclaiming", "A command"].map(k => kinds.filter(c => c.def === k).length)) === J([2, 2, 2, 2]), "Kinds of sentences: two of each kind, and the end mark on the card matches its kind"); }
{ const con = st(6).filter(c => rest(c, "Contraction for: ") != null);
  ok(con.length === 17 && con.every(c => /^[A-Za-z]+'[a-z]+$/.test(c.def) && c.def[0] === rest(c, "Contraction for: ")[0]) && back["Contraction for: will not"] === "won't" && back["Contraction for: I am"] === "I'm", "Contractions: 17 pairs, every back one word with an apostrophe", con.filter(c => !/^[A-Za-z]+'[a-z]+$/.test(c.def)));
  const put = st(7).filter(c => rest(c, "Put together: ") != null), apart = st(7).filter(c => rest(c, "What two words make: ") != null);
  ok(put.length === 12 && put.every(c => c.def === rest(c, "Put together: ").split(", ").join("")) && apart.length === 8 && apart.every(c => c.def.split(" and ").join("") === rest(c, "What two words make: ")) && !put.some(c => apart.some(x => rest(x, "What two words make: ") === c.def)), "Compound words: 12 to put together, 8 to take apart, each back made of its own two words; no word is in both"); }
{ const pl = st(8).filter(c => rest(c, "More than one: ") != null), fam = f => pl.filter(c => c.family === f);
  ok(pl.length === 21 && fam("Add s").every(c => c.def === rest(c, "More than one: ") + "s") && fam("Add es").every(c => c.def === rest(c, "More than one: ") + "es") && fam("Change y to i and add es").every(c => c.def === rest(c, "More than one: ").slice(0, -1) + "ies") && J(fam("Words that change").map(c => c.def)) === J(["feet", "teeth", "men", "children", "mice"]), "More than one: add s, add es, y to ies, then the five that change");
  const en = st(8).filter(c => /^Add (ing|ed): /.test(c.name));
  ok(en.length === 8 && J(en.map(c => c.def)) === J(["jumping", "jumped", "playing", "played", "running", "hopped", "making", "baked"]), "Endings: ing and ed, the plain ones first, then double the letter and drop the e"); }
{ const op = st(9).filter(c => rest(c, "Opposite of: ") != null), words = op.map(c => rest(c, "Opposite of: "));
  ok(op.length === 20 && new Set(words.concat(op.map(c => c.def))).size === 40, "Opposites: 20 pairs, no word used twice");
  const abc = st(10).filter(c => rest(c, "ABC order: ") != null);
  ok(abc.length === 14 && abc.every(c => { const ws = rest(c, "ABC order: ").split(", "), sorted = ws.slice().sort(); return ws.length >= 3 && J(ws) !== J(sorted) && c.def === sorted.join(", "); }) && abc.filter(c => c.family === "By the second letter").every(c => new Set(rest(c, "ABC order: ").split(", ").map(x => x[0])).size === 1), "ABC order: 14 lists, none already in order, every back the same words sorted; the second-letter lists share a first letter"); }
const H = w.STARTER_HOWTO[DECK];
ok(H && H.main && H.kid && !/[<>]/.test(H.main + H.kid), "the deck has its How-to for the drill");

console.log("\n2. The Language Arts unit is untouched");
{ const w0 = boot(OLDHTML), keys = Object.keys(w.STARTER_UNITS), keys0 = Object.keys(w0.STARTER_UNITS);
  ok(J(keys.filter(k => k !== "la_first_path")) === J(keys0) && keys0.indexOf("la_first_path") < 0 && keys.indexOf("la_first_path") === keys.indexOf("language_arts") + 1, "the registry: every other unit in the same order; First Steps sits right after Language Arts");
  ok(J(w.STARTER_UNITS.language_arts()) === J(w0.STARTER_UNITS.language_arts()) && !w.STARTER_UNITS.language_arts().stages, "the Language Arts record is the same as before, and still has no stages");
  ok(keys0.every(k => { let a, b; try { a = J(w.STARTER_UNITS[k]()); b = J(w0.STARTER_UNITS[k]()); } catch (e) { return false; } return a === b; }), "every other starter unit builds exactly as before");
  const la = fs.readFileSync(path.join(__dirname, "la_unit.js"), "utf8"); let git = null; try { git = require("child_process").execSync("git show origin/main:la_unit.js", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }).toString(); } catch (e) { git = null; }
  ok(git == null ? !/Sentences and Words|la_first/.test(la) : la === git, "la_unit.js (the older kids' cards) is not changed");
  const LA = require("./la_unit.js"), names = new Set(); LA.decks.forEach(d => d.cards.forEach(c => names.add(c.name)));
  ok(!cards.some(c => names.has(c.name)) && LA.decks.every(d => d.key !== DECK), "no First Steps card shares a name with a Language Arts card (a back is saved by card name), and the deck name is new"); }

console.log("\n3. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/la_first_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.la_first_path = u; const md = w.G.masteryData;
  md.kidz = [{ id: "kid_x", subject: "Capitalization", prompt: "The pronoun I", status: "active" }]; const z0 = J(md.kidz);
  w.G.unitStudies.language_arts = { id: "language_arts", title: "Language Arts", decks: [], enrolled: { kidz: true } }; const la0 = J(w.G.unitStudies.language_arts);
  w.unitStageFormOpen("la_first_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === DECK);
  ok(J(it.map(i => i.prompt)) === J(["What kind of letter starts every sentence?", "What goes at the end of a telling sentence?"]) && it.every(i => i.status === "introduction" && i.answer), "stage 1: the first two cards start learning, each with its back", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})[DECK] === "flip" && defs["Fix it: i have a new bike"] === "I have a new bike." && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {})[DECK]) === J(H.main), "the How-to rides along to the drill");
  ok((md.kida_custom_items || []).filter(e => e.cat === DECK).length === 14, "only stage 1's 14 cards are in the kid's list (the next stage waits for ➡)");
  w.G.writes.length = 0;
  w.unitStageFormOpen("la_first_path", "kidb"); w.unitStageFormSet("stage", "6"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === DECK);
  ok(J(mx.map(i => i.prompt)) === J(["What is a contraction?", "What mark takes the place of the missing letters in a contraction?"]) && w.G.writes.every(x => WR.test(x[1])) && (md.kidb_custom_items || []).length === 19, "stage 6 (a 2nd grader who knows the earlier steps): the contraction cards start; targeted writes only", [mx.map(i => i.prompt), w.G.writes.map(x => x[1])]);
  ok(J(md.kidz) === z0 && J(w.G.unitStudies.language_arts) === la0 && !w.G.writes.some(x => /kidz|language_arts/.test(x[1])), "an older kid on Language Arts: their cards, their unit and their place are not written"); }

console.log("\n4. The drill card");
ok(once(HTML, '||cat==="Sentences and Words")&&_catMode==="flip"&&!!_vocabDef);') && /\|\|\(\(cat==="Calendar"\|\|[^\n;]*\|\|cat==="Sentences and Words"\)&&_catMode==="flip"/.test(HTML) && /\|\|\(\(cat==="Calendar"\|\|[^\n;]*\)&&_catMode==="flip"&&!!_vocabDef\);/.test(OLDHTML) && OLDHTML.indexOf("Sentences and Words") < 0, "the answer-card line: a Sentences and Words flip card with a back counts as an answer card, as a Clock card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain (those lines untouched)");
ok(!/const _ruleStyle=[^\n]*Sentences and Words/.test(HTML), "it is not a rule card (no “Why is this capitalized?” line over it)");

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_LAFIRST_START"), e = NBSRC.indexOf("  // NB_LAFIRST_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_LAFIRST_START") && /2026-12-23/.test(NBSRC.slice(a, e)) && !/MP_|lvG\(|mplay/.test(NBSRC.slice(a, e)), "notebooks.js: one NB_LAFIRST block, dated");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (c, s) => ({ subject: DECK, prompt: c.name, answer: c.def, status: s || "introduction" });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h) => { const i = h.indexOf('<div class="page-label">Sentences and Words'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Clock", prompt: "3:00", status: "active" }, { subject: "Capitalization", prompt: "Fix it: this is another deck", status: "active" }];
  const txt = (s) => s.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/\s+/g, " ");
  const jobs = (pg) => pg.split('<div class="laf-job"').slice(1).map(x => ({ k: /^ data-k="(\w+)"/.exec(x)[1], words: [...x.matchAll(/class="laf-w"[^>]*>([^<]*)</g)].map(m => m[1]) }));
  const upto = (n, learn) => { const m = cards.filter(c => c.stage <= n); return m.map((c, i) => C(c, i >= m.length - (learn == null ? 2 : learn) ? "introduction" : "active")); };
  const KIDS = [["Lucy's", "lucy", {}], ["the library's (2nd grade)", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["the library's (7th grade)", "zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  KIDS.forEach(([label, kid, ex]) => {
    const mine = upto(8), g1 = NB.generate(kid, ctx(kid, other.concat(mine), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), js = jobs(pg);
    ok(pg && g1.student.split('<div class="page-label">Sentences and Words').length === 2 && g0.student.indexOf("Sentences and Words") < 0 && g0.student.indexOf("laf-") < 0, label + ": one Sentences and Words page for a kid with the cards, none without");
    const names = mine.map(i => i.prompt.replace(/\u2024/g, "."));
    ok(js.length >= 8 && js.length <= 16 && js.every(j => j.words.length && j.words.every(x => names.some(n => n.indexOf(x.replace(/   /g, ", ")) >= 0 || x.split("   ").every(y => n.indexOf(y) >= 0)))), label + ": 8 to 16 jobs, every printed word from a card the child has", js.length);
    const learnNames = mine.filter(i => i.status === "introduction").map(i => i.prompt);
    ok(learnNames.every(n => { const m = /^Add (ing|ed): (\w+)$/.exec(n); return m && js.some(j => j.k === "end" && j.words[0] === m[2] && j.words[1] === m[1]); }), label + ": the two cards being learned are on the page", learnNames);
    // each job's own piece of the page must not hold the back of the card it came from
    const chunks = pg.split('<div class="laf-job"').slice(1).map(x => txt(x)), PRE = { fix: "Fix it: ", con: "Contraction for: ", plural: "More than one: ", opp: "Opposite of: ", split: "What two words make: ", abc: "ABC order: " };
    const cardOf = (j) => j.k === "join" ? "Put together: " + j.words[0] + ", " + j.words[1] : j.k === "end" ? "Add " + j.words[1] + ": " + j.words[0] : PRE[j.k] ? PRE[j.k] + j.words[0].replace(/   /g, ", ") : null;
    const leaks = js.map((j, i) => { const n = cardOf(j); if (!n) return null; const b = back[n]; return (b == null || new RegExp("(^|[^A-Za-z'])" + b.replace(/[.?]/g, "\\$&") + "([^A-Za-z']|$)").test(chunks[i])) ? n : null; }).filter(Boolean);
    ok(js.some(j => cardOf(j)) && leaks.length === 0, label + ": no written job shows the back of its card", leaks);
    ok(!/[A-Z][a-z ]+[.?!]/.test(jobs(pg).filter(j => j.k === "fix").map(j => j.words.join(" ")).join(" | ")) && !/<(b|u|i|script)\b/i.test(pg.slice(pg.indexOf('class="laf-box"'))), label + ": a sentence to fix is printed unfixed (no capital, no end mark)");
    const restOf = g1.student.replace(pg, "");
    ok(kid === "zed" ? g1.student.length > g0.student.length : (restOf.replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n") && g1.parent === g0.parent), label + (kid === "zed" ? ": the page is added" : ": that page is the only difference (the grown-up's pages are the same)"));
  });
  { const ex = KIDS[1][2], mine = upto(10), g1 = NB.generate("zed", ctx("zed", mine, ex)), g0 = NB.generate("zed", ctx("zed", [], ex)), pg = page(g1.student);
    ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), "the library notebook: the Sentences and Words page is the only difference in the child's book");
    ok(g1.student.indexOf("Sentences and Words — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page", g1.student.match(/<div class="page-label">[^<]*/g).slice(-3));
    const line = (/Sentences and Words — written work from the drill cards[^<]*/.exec(g1.parent) || [""])[0], n = jobs(pg).length;
    ok(line.indexOf("Units ▸ Language Arts: First Steps") > 0 && line.indexOf(n + " to do") > 0 && (line.match(/ · /g) || []).length === n - 1 && g0.parent.indexOf("Sentences and Words") < 0, "the parent guide names the unit and lists one answer for each job", line);
    const noAns = NB.generate("zed", ctx("zed", mine.map(i => ({ subject: i.subject, prompt: i.prompt, status: i.status })), ex));
    ok(page(noAns.student) === pg && /The answers are on the backs of the drill cards/.test(noAns.parent), "cards that carry no back: the same child's page, and the guide points to the drill cards"); }
  // who gets what
  const lu = (items, wk) => page(NB.generate("lucy", ctx("lucy", items, {}, wk)).student);
  ok(lu(st(2).slice(0, 2).map(c => C(c))) === "" && lu([C(st(6)[0]), C(st(9)[0], "active")]) === "", "a kid with only plain question cards (“What is a naming word?”): no page yet");
  ok(lu([{ subject: "Capitalization", prompt: "Fix it: the cat is on the bed", status: "active" }, { subject: "Sight Words", prompt: "Opposite of: hot", status: "active" }]) === "", "a look-alike card in another deck is not a Sentences and Words card: no page");
  { const p = lu(st(1).slice(6, 8).map(c => C(c))), js = jobs(p); ok(js.length === 2 && js.every(j => j.k === "fix") && J(js.map(j => j.words[0])) === J(["the cat is on the bed", "my dog can run fast"]), "just joined (two Fix it cards): two sentences to fix", js); }
  { const c = st(9)[1], p = lu([C(c, "active"), C(c, "active")]); ok(jobs(p).length === 1, "the same card twice is printed once"); }
  { const known = upto(10, 0), a16 = jobs(lu(known, "week16")), a17 = jobs(lu(known, "week17"));
    ok(J(a16) !== J(a17) && J(a16) === J(jobs(lu(known, "week16"))), "the learned cards take turns: next week's jobs are different, the same week always prints the same");
    const seen = new Set(); for (let wk = 1; wk <= 36; wk++) jobs(lu(known, "week" + wk)).forEach(j => seen.add(j.k));
    ok(seen.size === 15, "over a school year every kind of job comes up (15 kinds)", [...seen]); }
  { const x = NB.generate("lucy", ctx("lucy", [{ subject: DECK, prompt: "Opposite of: <b>hot</b>", status: "active" }, { subject: DECK, prompt: "Opposite of: big", answer: "<i>little</i>", status: "active" }])).student, p = page(x);
    ok(x.indexOf("<b>hot</b>") < 0 && x.indexOf("<i>little</i>") < 0 && J(jobs(p).map(j => j.words[0])) === J(["big"]), "only plain words are ever printed (a card with markup in it never reaches the page)"); }
  // every notebook with no such cards is the same as with the block and its two calls taken out
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  const calls = NBSRC.split("\n").filter(l => /lafWeek\(ctx, /.test(l) && /NB_LAFIRST/.test(l));
  ok(calls.length === 2 && OLD && !/laf[A-Z]\w*\(|LAF_/.test(OLDNB) && OLDNB.length < NBSRC.length, "notebooks.js with the block and its two calls taken out still loads", calls.length);
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Sentences and Words cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before");
  ok(["julian", "ellis", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, upto(10))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K notebook and Ellis's and Lincoln's own notebooks have no Sentences and Words page (not built for them yet)");
}

console.log("\n6. The fixture");
ok(!/LAFIRST|LAF_STAGES|_lafDecks|la_first_path|lafRecord|Sentences and Words/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/la_first_out.js takes every LAFIRST change out of index.html");
ok(FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "a tree without the feature is returned as it is");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("la_first_out.js") >= 0 && require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("la_first_out.js") < require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("clock_path_out.js"), "test_drill_pause.js takes it out, ahead of the paths it was written after (through test_fixtures/control_chain.js; a later path may come out before it)", require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().slice(0, 3));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

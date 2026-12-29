// 📗 LANEXT — Language Arts: Next Steps: the 3rd and 4th grade grammar between Language Arts: First Steps and the Language Arts
// unit, as its own staged path with a drill, and the notebooks' Grammar page printing its practice cards as written work.
// Andrew 2026-12-24 (to the 3rd–4th grade build list: "send out tons of sessions and get all the things built and done"; on
// overlaps: "i think we actually need to merge these overlaps and make sure current families have credit for what they have
// done") and his rule 2026-12-18 ("Everything that he's learning in his notebook should be tied to a unit, and the unit should
// be on … everything should be intertwined"). Made-up kids only. Run: node test_la_next.js
//   1. index.html: one LANEXT block, dated; 12 stages; three kinds of deck; names legal, backs checked against their fronts
//   2. nothing is taught twice: the 20 grammar words ARE the built-in 3rd–4th Grammar list; 63 Language Arts cards byte for
//      byte; no new card repeats a First Steps or Language Arts card
//   3. every other unit builds as before; Language Arts and la_unit.js are untouched
//   4. a new kid joins at stage 1 and at stage 10; a kid with Language Arts cards keeps them (no second card)
//   5. Ellis hooks up by a tap: not one card written; no row once Language Arts was grown; another family's "ellis" has no row
//   6. the notebooks: the library's and the 4th-grade notebook's Grammar page — only the child's own cards, never an answer on
//      the child's page; a kid with none of these cards prints exactly as before
//   7. the fixture: test_fixtures/la_next_out.js takes LANEXT out of index.html and notebooks.js (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const LAU = require("./test_fixtures/la_upper_out.js");   // 📘 LAUPPER (2026-12-25, test_la_upper.js): the 5th–6th grammar unit sits right after this block and its page right after this page; taken out first, so this test sees Next Steps as it was written
const L78 = require("./test_fixtures/la_upper78_out.js");   // 📘 LAU78 (2026-12-28, test_la_upper78.js): the 7th–8th grade stages 12–16 and their kinds of job add to this unit and its page from blocks of their own: taken out first, so this test sees the feature as it was written
const HTML = LAU.out(L78.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")));
const NBSRC = LAU.nb(L78.nb(require("./test_fixtures/first_fill_low_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))));   // ✍️ FIRSTFILL part 2 (2026-12-27, test_first_fill_low.js) adds boxes to this page in the 1st–4th grade library notebooks and names its pieces: taken out first
const FIX = require("./test_fixtures/la_next_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const ID = "la_next_path", TERMS = "Grammar", DECK = "Grammar Practice", DOT = "\u2024";
const LADECKS = ["Nouns & Pronouns", "Verb Tenses", "Plural Nouns", "Punctuation", "Subject-Verb Agreement", "Capitalization"];
const fnSrc = (src, n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const EBANK = new Function(HTML.slice(HTML.indexOf("const MAST_ELLIS_BANK={"), HTML.indexOf("const MAST_LUCY_BANK=")) + "; return MAST_ELLIS_BANK;")();
// the app's unit code (STARTER_UNITS … END holds UNITATTACH and LANEXT) over a made-up family. o: {howe, dry, grown, md}
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(n => fnSrc(src, n)).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: o.md || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, dry: !!o.dry, grown: !!o.grown };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "EBANK", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    ${o.howe === false ? "const HA_IS_HOWE=false;" : ""}
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function laGrowRetired(kid,deck){ return G.grown&&kid==="ellis"&&deck==="Grammar"; }
    let masteryKid="kida"; const MAST_BANK_MAP={ellis:EBANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, MAST_VOCAB_DEFS, LAN_SHARED:(typeof LAN_SHARED!=="undefined"?LAN_SHARED:null), uaSpec, uaLocked, uaPlanAttach, uaApplyAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, _ustStagesWithCards, _ustCards, gruRows:(typeof gruRows==="function"?gruRows:null) };`)(G, db, EBANK);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// LANEXT_START", B = "// LANEXT_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END") && HTML.slice(0, HTML.indexOf(A)).endsWith("// LAFIRST_END\n"), "one LANEXT block, inside STARTER_UNITS, right after First Steps");
ok(/2026-12-24/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § LANEXT/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## LANEXT/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(!/julian|lucy|lincoln|caleb/i.test(blk), "the block names no kid but the one hook-up row (Ellis)");
const w = boot(HTML), u = w.STARTER_UNITS[ID] && w.STARTER_UNITS[ID]();
ok(u && u.id === ID && u.starter === ID && u.starterVer === 1 && u.nbInsert === false && u.title === "Language Arts: Next Steps" && !u._shell, "a new starter path: la_next_path, starterVer 1, built without a lazy file");
const LABELS = ["Nouns and pronouns", "Verbs and their tenses", "More than one, and whose it is", "Adjectives, adverbs and comparing", "Subject, predicate and matching verbs", "Joining words and kinds of sentences", "Commas", "Quotation marks and titles", "Words that sound alike", "Prepositions, objects and interjections", "Helping words and word order", "Whole sentences and capitals"];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) && w._ustStagesWithCards(u).length === 12, "12 stages, 3rd grade first then the 4th grade list, every one with cards", u.stages.map(s => s.label));
const deckOf = {}; u.decks.forEach(d => deckOf[d.key] = d);
const terms = deckOf[TERMS].cards, prac = deckOf[DECK].cards, back = {}; prac.forEach(c => back[c.name] = c.def);
ok(J(u.decks.map(d => d.key)) === J([TERMS].concat(["Nouns & Pronouns", "Verb Tenses", "Plural Nouns", "Punctuation", "Subject-Verb Agreement", "Capitalization"], [DECK])) && u.decks.every(d => d.mode === "flip" && d.introCap === 2 && d.groupBy === "family" && !d.side && !d.bankOnly), "eight decks: the grammar words, six Language Arts decks, the practice deck; all flip, two new cards at a time");
ok(u.decks.every(d => d.cards.every((c, i) => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 12 && c.order === i + 1 && (!i || c.stage >= d.cards[i - 1].stage)) && new Set(d.cards.map(c => c.name)).size === d.cards.length), "every card has a name, a back, a family and a stage; in stage order; no name twice in a deck");
const perStage = n => u.decks.reduce((t, d) => t + d.cards.filter(c => c.stage === n).length, 0);
ok(terms.length === 20 && prac.length === 193 && u.decks.reduce((t, d) => t + d.cards.length, 0) === 276 && J(LABELS.map((l, i) => perStage(i + 1))) === J([34, 34, 35, 30, 20, 17, 17, 15, 13, 22, 16, 23]), "276 cards: 20 grammar words, 63 shared rule cards, 193 practice cards; per stage 34, 34, 35, 30, 20, 17, 17, 15, 13, 22, 16, 23", LABELS.map((l, i) => perStage(i + 1)));
ok(prac.every(c => !/[.$#\[\]\/<>&"]/.test(c.name) && !/[<>&]/.test(c.def)) && terms.every(c => !/[.$#\[\]\/<>&"]/.test(c.name)), "new names legal as database keys (a period in a name is ․); no markup in a new name or back");
ok(u.family === "language" && u.familyOrder === 0.5, "it names its family for the Units tab: language, between First Steps and Language Arts");
ok(u.gradeStart === undefined, "the record carries no grade start of its own (the one-tap start for 3rd and 4th grade adds it)");
// the backs, worked out here from the fronts
const rest = (c, p) => c.name.indexOf(p) === 0 ? c.name.slice(p.length).replace(/\u2024/g, ".") : null, kind = p => prac.filter(c => rest(c, p) != null);
{ const FIND = ["Find the helping verb: ", "Find the linking verb: ", "Find the adjective: ", "Find the adverb: ", "Find the subject: ", "Find the predicate: ", "Find the conjunction: ", "Find the preposition: ", "Find the prepositional phrase: ", "Find the direct object: ", "Find the indirect object: ", "Find the interjection: "];
  const badFind = []; FIND.forEach(p => kind(p).forEach(c => { if (new RegExp("(^|[ ,])" + c.def.replace(/[.?]/g, "\\$&") + "([ ,.!?]|$)").test(rest(c, p)) === false) badFind.push(c.name); }));
  ok(FIND.every(p => kind(p).length >= 3) && !badFind.length, "Find the … cards (12 kinds): the back is words of the sentence on the front", badFind);
  const nn = kind("Find the two nouns: "); ok(nn.length === 6 && nn.every(c => { const ws = c.def.split(", "); return ws.length === 2 && ws.every(x => rest(c, "Find the two nouns: ").indexOf(x) >= 0); }), "Find the two nouns: six sentences, both nouns on the back are in the sentence");
  const sp = kind("Find the subject: "), pp = kind("Find the predicate: ");
  ok(sp.length === 4 && sp.every(c => { const s = rest(c, "Find the subject: "), p = pp.find(x => rest(x, "Find the predicate: ") === s); return p && c.def + " " + p.def + "." === s; }), "subject and predicate: the same four sentences, and the two backs together are the whole sentence"); }
{ const fits = kind("Which word fits: ");
  ok(fits.length === 36 && fits.every(c => { const m = /^(.+) \(([^()]+)\)$/.exec(rest(c, "Which word fits: ")); return m && /___/.test(m[1]) && m[2].split(", ").length >= 2 && m[2].split(", ").indexOf(c.def) >= 0; }), "Which word fits (36): a sentence with a blank and two or three choices; the back is one of the choices", fits.filter(c => !/^(.+) \(([^()]+)\)$/.test(rest(c, "Which word fits: "))).map(c => c.name));
  const ord = kind("Which sounds right: "); ok(ord.length === 4 && ord.every(c => { const m = /^(.+) or (.+)$/.exec(rest(c, "Which sounds right: ")); return m && (c.def === m[1] || c.def === m[2]) && m[1].split(" ").filter(x => !/^an?$/.test(x)).sort().join() === m[2].split(" ").filter(x => !/^an?$/.test(x)).sort().join(); }), "Which sounds right: the same words in two orders; the back is one of them");
  const PICK = [["Common or proper noun: ", ["Common", "Proper"]], ["Can you touch it: ", ["Yes", "No"]], ["Past, present or future: ", ["Past", "Present", "Future"]], ["Adjective or adverb: ", ["Adjective", "Adverb"]], ["Simple, compound or complex: ", ["Simple", "Compound", "Complex"]], ["Sentence, fragment or run-on: ", ["Sentence", "Fragment", "Run-on"]]];
  ok(PICK.every(([p, ch]) => { const cs = kind(p); return cs.length >= 4 && cs.every(c => ch.some(x => c.def === x || c.def.indexOf(x + ".") === 0)) && ch.every(x => cs.some(c => c.def.indexOf(x) === 0)); }), "pick-one cards (6 kinds): every back starts with one of the choices, and every choice is used");
  const cm = kind("Add the commas: "), qm = kind("Add the quotation marks: "), ti = kind("Write the title with capitals: "), ro = kind("Fix the run-on: ");
  ok(cm.length === 8 && cm.every(c => c.def.replace(/,/g, "") === rest(c, "Add the commas: ") && /,/.test(c.def)), "Add the commas: the back is the same sentence with commas, nothing else changed");
  ok(qm.length === 4 && qm.every(c => c.def.replace(/[\u201c\u201d]/g, "") === rest(c, "Add the quotation marks: ") && /^[^\u201c]*\u201c[^\u201c\u201d]+\u201d[^\u201d]*$/.test(c.def)), "Add the quotation marks: the back is the same sentence with one pair of quotation marks");
  ok(ti.length === 4 && ti.every(c => c.def.toLowerCase() === rest(c, "Write the title with capitals: ") && /^[A-Z]/.test(c.def)), "Titles: the back is the same title with capitals");
  ok(ro.length === 4 && ro.every(c => c.def.split(". ").length === 2 && c.def.replace(/\. ([A-Z])/, (m, x) => " " + x.toLowerCase()).replace(" i ", " I ") === rest(c, "Fix the run-on: ")), "Fix the run-on: the back is the same words as two sentences", ro.map(c => c.def));
  const pt = kind("Past tense of: "), pl = kind("More than one: "), c2 = kind("Comparing two: "), c3 = kind("Comparing three or more: ");
  ok(pt.length === 12 && pt.every(c => !/ed$/.test(c.def) && c.def !== rest(c, "Past tense of: ")), "Past tense: 12 verbs that break the rule (no back ends in ed)");
  ok(pl.length === 13 && J(pl.map(c => c.def)) === J(["leaves", "wolves", "knives", "shelves", "geese", "women", "people", "oxen", "sheep", "deer", "heroes", "cities", "keys"]), "More than one: 13 plurals past add-s");
  ok(c2.length === 6 && c3.length === 6 && J(c2.map(c => rest(c, "Comparing two: "))) === J(c3.map(c => rest(c, "Comparing three or more: "))) && J(c3.map(c => c.def)) === J(["tallest", "biggest", "happiest", "best", "worst", "most careful"]), "Comparing: the same six words for two and for three or more");
  const KINDS = ["Find the two nouns: ", "Common or proper noun: ", "Can you touch it: ", "Which word fits: ", "Find the helping verb: ", "Find the linking verb: ", "Past tense of: ", "Past, present or future: ", "More than one: ", "Show who owns it: ", "Find the adjective: ", "Find the adverb: ", "Adjective or adverb: ", "Comparing two: ", "Comparing three or more: ", "Find the subject: ", "Find the predicate: ", "Find the conjunction: ", "Simple, compound or complex: ", "Add the commas: ", "Add the quotation marks: ", "Write the title with capitals: ", "Find the preposition: ", "Find the prepositional phrase: ", "Find the direct object: ", "Find the indirect object: ", "Find the interjection: ", "Which sounds right: ", "Sentence, fragment or run-on: ", "Fix the run-on: "];
  ok(prac.every(c => KINDS.filter(p => c.name.indexOf(p) === 0).length === 1), "every practice card is one of the 30 kinds, by the first words of its front"); }
const H = w.STARTER_HOWTO[DECK], HT = w.STARTER_HOWTO[TERMS];
ok(H && H.main && H.kid && HT && HT.main && HT.kid && !/[<>]/.test(H.main + H.kid + HT.main + HT.kid), "both new decks have their How-to for the drill");

console.log("\n2. Nothing is taught twice");
const LA = require("./la_unit.js");
{ ok(J(terms.map(c => c.name).sort()) === J(EBANK.Grammar.slice().sort()) && terms.every(c => w.MAST_VOCAB_DEFS[c.name] === c.def), "the 20 grammar words are the built-in 3rd–4th Grammar list, name for name, and each back is the app's own back for that word", terms.filter(c => w.MAST_VOCAB_DEFS[c.name] !== c.def).map(c => c.name));
  const laOf = {}; LA.decks.forEach(d => laOf[d.key] = d);
  const shared = []; LADECKS.forEach(k => deckOf[k].cards.forEach(c => shared.push([k, c])));
  ok(shared.length === 63 && shared.every(([k, c]) => laOf[k] && laOf[k].cards.some(x => x.name === c.name && x.def === c.def)), "63 shared cards: each is a Language Arts card of the same deck, front and back byte for byte", shared.filter(([k, c]) => !(laOf[k] && laOf[k].cards.some(x => x.name === c.name && x.def === c.def))).map(x => x[1].name));
  ok(LADECKS.every(k => laOf[k].mode === deckOf[k].mode && laOf[k].introCap === deckOf[k].introCap), "…and each shared deck has the card style and start count Language Arts gives it");
  ok(J(LADECKS.map(k => deckOf[k].cards.length)) === J([15, 5, 6, 18, 4, 15]) && !deckOf.Articles && LA.decks.reduce((t, d) => t + d.cards.length, 0) === 107, "15 Nouns & Pronouns, 5 Verb Tenses, 6 Plural Nouns, 18 Punctuation, 4 Subject-Verb Agreement, 15 Capitalization of the 107; 44 stay Language Arts' own");
  const laNames = new Set(); LA.decks.forEach(d => d.cards.forEach(c => laNames.add(c.name)));
  const first = w.STARTER_UNITS.la_first_path(), fNames = new Set(); first.decks.forEach(d => d.cards.forEach(c => fNames.add(c.name)));
  ok(!prac.concat(terms).some(c => laNames.has(c.name) || fNames.has(c.name)) && first.decks.every(d => d.key !== DECK && d.key !== TERMS) && LA.decks.every(d => d.key !== DECK && d.key !== TERMS), "no new card has the name of a First Steps or Language Arts card, and neither unit has these two decks");
  const fWords = p => first.decks[0].cards.filter(c => c.name.indexOf(p) === 0).map(c => c.name.slice(p.length));
  ok(!kind("More than one: ").some(c => fWords("More than one: ").indexOf(rest(c, "More than one: ")) >= 0), "More than one: none of the words First Steps already asks");
  ok(!/synonym|antonym|simile|metaphor|idiom|opposite/i.test(prac.map(c => c.name + " " + c.def).join(" ")), "no synonym, antonym, simile, metaphor or idiom card (those are First Vocabulary's Word Skills deck)");
  // any other starter unit that lists one of this path's cards lists the SAME card (deck + name + back)
  const clash = []; Object.keys(w.STARTER_UNITS).forEach(id => { if (id === ID) return; let o; try { o = w.STARTER_UNITS[id](); } catch (e) { return; } ((o && o.decks) || []).forEach(d => { if (!d || !deckOf[d.key]) return; (d.cards || []).forEach(c => { const m = deckOf[d.key].cards.find(x => x.name === c.name); if (m && c.def != null && m.def !== c.def) clash.push(id + ":" + d.key + ":" + c.name); }); }); });
  ok(!clash.length, "no other starter unit has a card of the same deck and name with a different back", clash); }

console.log("\n3. Every other unit is as before");
{ const w0 = boot(OLDHTML), keys = Object.keys(w.STARTER_UNITS), keys0 = Object.keys(w0.STARTER_UNITS);
  ok(J(keys.filter(k => k !== ID)) === J(keys0) && keys0.indexOf(ID) < 0 && keys.indexOf(ID) === keys.indexOf("la_first_path") + 1, "the registry: every other unit in the same order; Next Steps sits right after First Steps");
  ok(keys0.every(k => { let a, b; try { a = J(w.STARTER_UNITS[k]()); b = J(w0.STARTER_UNITS[k]()); } catch (e) { return false; } return a === b; }) && !w.STARTER_UNITS.language_arts().stages, "every other starter unit builds exactly as before; Language Arts still has no stages");
  ok(J(Object.keys(w.STARTER_HOWTO).filter(k => k !== DECK && k !== TERMS).map(k => w.STARTER_HOWTO[k])) === J(Object.keys(w0.STARTER_HOWTO).filter(k => k !== TERMS).map(k => w0.STARTER_HOWTO[k])) && J(Object.keys(w.UA_ATTACH).filter(k => k !== ID)) === J(Object.keys(w0.UA_ATTACH)), "every other How-to and hook-up row is as before");
  const la = fs.readFileSync(path.join(__dirname, "la_unit.js"), "utf8"); let git = null; try { git = require("child_process").execSync("git show origin/main:la_unit.js", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }).toString(); } catch (e) { git = null; }
  ok(git == null ? !/Grammar Practice|la_next/.test(la) : la === git, "la_unit.js (the Language Arts cards) is not changed");
  ok(HTML.replace(blk, "") === OLDHTML, "index.html: the block is the only change (no other line of the app)");
  if (w.gruRows && w0.gruRows) ok(J(w.gruRows().map(x => [x.id, x.at])) === J(w0.gruRows().map(x => [x.id, x.at])) && !w.gruRows().some(x => x.id === ID), "the one-tap start for 1st and 2nd grade: every row as before, and this unit is not on it");
  else ok(true, "the one-tap start is not in this tree (nothing to compare)"); }

console.log("\n4. A kid joins");
const WR = /^(mastery\/kid[abz](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/la_next_path\/(kidStage|enrolled)\/kid[abz])$/;
{ w.G.unitStudies[ID] = u; const md = w.G.masteryData;
  w.unitStageFormOpen(ID, "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const by = k => (md.kida || []).filter(i => i.subject === k);
  ok(J(by(TERMS).map(i => i.prompt)) === J(["noun", "pronoun"]) && J(by(DECK).map(i => i.prompt)) === J(["Find the two nouns: The puppy chewed a shoe" + DOT, "Find the two nouns: My sister rode the bus" + DOT]) && by("Nouns & Pronouns").length === 2 && (md.kida || []).every(i => i.status === "introduction" && i.answer), "stage 1: two grammar words, two rule cards and two practice cards start learning, each with its back", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const S = md.kida_settings || {};
  ok([TERMS, DECK, "Nouns & Pronouns"].every(k => (S.cat_modes || {})[k] === "flip") && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "flip decks; targeted writes only", w.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  ok(J((S.cat_instructions || {})[DECK]) === J(H.main), "the How-to rides along to the drill");
  ok((md.kida_custom_items || []).length === 34 && !(md.kida_custom_items || []).some(e => LADECKS.indexOf(e.cat) >= 0 && e.cat !== "Nouns & Pronouns"), "only stage 1's 34 cards are in the kid's list (the next stage waits for ➡)");
  w.G.writes.length = 0;
  w.unitStageFormOpen(ID, "kidb"); w.unitStageFormSet("stage", "10"); w.unitStageEnroll();
  ok(J((md.kidb || []).filter(i => i.subject === TERMS).map(i => i.prompt)) === J(["preposition", "direct object"]) && (md.kidb || []).filter(i => i.subject === DECK).every(i => /^Find the preposition: /.test(i.prompt)) && w.G.writes.every(x => WR.test(x[1])), "stage 10 (a 4th grader who knows the 3rd grade steps): the preposition cards start; targeted writes only", (md.kidb || []).map(i => i.prompt));
  // a kid who already has Language Arts cards: the same card is never made twice
  const laCards = deckOf["Nouns & Pronouns"].cards.filter(c => c.stage === 1);
  md.kidz = laCards.map((c, i) => ({ id: "z" + i, subject: "Nouns & Pronouns", prompt: c.name, answer: c.def, status: "active", tier: "monthly", next_due: 300 + i })).concat([{ id: "zc", subject: "Capitalization", prompt: "Malachi and <u>I</u> went fishing today.", status: "active", tier: "weekly" }]);
  const z0 = J(md.kidz.slice());
  w.G.unitStudies.language_arts = { id: "language_arts", title: "Language Arts", decks: [], enrolled: { kidz: true } }; const la0 = J(w.G.unitStudies.language_arts);
  w.G.writes.length = 0;
  w.unitStageFormOpen(ID, "kidz"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const zn = md.kidz.filter(i => i.subject === "Nouns & Pronouns");
  ok(zn.length === laCards.length && J(md.kidz.slice(0, laCards.length + 1)) === z0 && new Set(zn.map(i => i.prompt)).size === zn.length, "a kid who has the nine Language Arts cards of stage 1: they stay as they are (same progress, same due day) and no second card is made", zn.length);
  ok(J(w.G.unitStudies.language_arts) === la0 && !w.G.writes.some(x => /language_arts/.test(x[1])) && w.G.writes.every(x => WR.test(x[1])), "…and the Language Arts unit and their place on it are not written"); }

console.log("\n5. Ellis hooks up by a tap");
{ const mkEllis = () => EBANK.Grammar.map((n, i) => i < 12 ? { id: "el_g" + i, subject: "Grammar", prompt: n, status: "active", tier: ["weekly", "bi_weekly", "monthly"][i % 3], next_due: 200 + i, review_mode: "flip", consecutive_correct: 3 } : i < 14 ? { id: "el_g" + i, subject: "Grammar", prompt: n, status: "introduction", tier: "daily", review_mode: "flip" } : null).filter(Boolean)
    .concat([{ id: "el_m", subject: "Math Facts", prompt: "6x7", status: "active", tier: "monthly" }, { id: "el_p", subject: "Nouns & Pronouns", prompt: "I fixed <u>myself</u> a sandwich.", status: "active", tier: "weekly" }]);
  const world = (o) => { const md = { ellis: mkEllis(), ellis_custom_items: [{ cat: "Math Facts", name: "9x9" }], ellis_settings: { cat_modes: { Grammar: "flip" }, cat_intro_max: { Grammar: 2 }, definitions: {} } }; const x = boot(HTML, Object.assign({ md }, o || {})); if (!(o && o.noUnit)) x.G.unitStudies[ID] = x.STARTER_UNITS[ID](); return x; };
  const e = world(), before = J(e.G.masteryData.ellis), P = e.uaPlanAttach(ID, "ellis", 111);
  ok(e.uaLocked(e.G.unitStudies[ID], "ellis") && J(e.uaSpec(e.G.unitStudies[ID], "ellis")) === J({ stage: 1, fill: true, backs: true, strayOk: true, keepLater: true, newDeckStyle: true }), "in the Howe family Ellis has a hook-up row: stage 1, his other cards stay");
  ok(P.ok && P.sum.stage === 1 && P.sum.label === "Nouns and pronouns" && P.sum.liveKept === 2 && P.sum.onLadder === 2 && P.sum.total === 34, "the plan: stage 1; his noun and pronoun cards are stage cards already", [P.why, P.sum]);
  ok(P.sum.later === 12 && P.sum.stray.length === 1 && /myself/.test(P.sum.stray[0]), "his 12 grammar words from later stages stay and count when he gets there; a Language Arts card of his that is not on this path is named and left alone", [P.sum.later, P.sum.stray]);
  const paths = P.writes.map(x => x.path);
  ok(paths.every(p => /^(unitStudies\/la_next_path\/(enrolled|kidStage)\/ellis|mastery\/ellis\/\d+|mastery\/ellis_custom_items\/\d+|mastery\/ellis_settings\/(definitions|cat_modes|cat_intro_max|cat_instructions|cat_instructions_kid)\/[^/]+)$/.test(p)), "it writes his place, the list entries he lacks and the style of decks new to him — plus the backs and the first cards of that deck", paths.filter(p => !/custom_items/.test(p)));
  const added = P.writes.filter(x => /custom_items/.test(x.path)).map(x => x.value);
  ok(added.length === 31 && added.filter(a => a.cat === DECK).length === 22 && added.filter(a => a.cat === "Nouns & Pronouns").length === 9 && !added.some(a => a.cat === TERMS), "added to his lists: the 22 practice cards and 9 rule cards of stage 1; no grammar word (noun, pronoun and abstract noun are his already)", added.filter(a => a.cat === TERMS));
  ok(J(P.sum.styled) === J([DECK]) && !paths.some(p => /cat_modes\/Grammar$|cat_intro_max\/Grammar$/.test(p)), "the one deck new to him gets the path's card style; his Grammar deck's style and start count are not written", P.sum.styled);
  const nw = P.sum.added.filter(n => added.some(a => a.cat === DECK && a.name === n)), backOf = n => u.decks.find(d => d.key === DECK).cards.find(c => c.name === n).def, defW = P.writes.filter(x => /definitions/.test(x.path));
  ok(nw.length > 20 && nw.every(n => defW.some(x => x.path.endsWith("/" + n) && x.value === backOf(n))), "every practice card added has its answer saved (2026-12-27: they were saved with none, so the card flipped to a blank)", defW.length);
  const st = P.writes.filter(x => /^mastery\/ellis\/\d+$/.test(x.path)), n0 = JSON.parse(before).length;   // HOOKSTART
  ok(st.length === 2 && st.every((x, i) => x.path === "mastery/ellis/" + (n0 + i) && x.value.subject === DECK && x.value.prompt === nw[i] && x.value.answer === backOf(nw[i]) && x.value.status === "introduction"), "the practice deck is new to him: its first 2 cards start, with their answers, after every card he has", st);
  ok(J(e.G.masteryData.ellis) === before && e.G.writes.length === 0, "making the plan writes nothing and changes none of his cards");
  ok(e.uaApplyAttach(P) === true && e.G.writes.length === 1 && e.G.writes[0][0] === "update" && e.G.writes[0][1] === "" && J(Object.keys(e.G.writes[0][2])) === J(paths) && J(e.G.masteryData.ellis.slice(0, n0)) === before, "Mom's Yes: one multi-path update of exactly the plan; every card he has is byte for byte the same");
  const d = world({ dry: true }), Pd = d.uaPlanAttach(ID, "ellis", 1); ok(Pd.ok && d.uaApplyAttach(Pd) === false && d.G.writes.length === 0, "?dryrun=1: Yes writes nothing");
  const g = world({ grown: true }); ok(g.uaSpec(g.G.unitStudies[ID], "ellis") == null && !g.uaLocked(g.G.unitStudies[ID], "ellis") && !g.uaPlanAttach(ID, "ellis", 1).ok, "once Language Arts was grown for him (nine grammar words moved onto other cards) there is no hook-up row: it would start those nine again");
  const o = world({ howe: false }); ok(o.uaSpec(o.G.unitStudies[ID], "ellis") == null && !o.uaLocked(o.G.unitStudies[ID], "ellis"), "another family's child named Ellis has no row: they join the usual way");
  const n = world({ noUnit: true }), Pn = n.uaPlanAttach(ID, "ellis", 1); ok(!Pn.ok && /Add this unit first/.test(Pn.why) && !Pn.writes.length, "before the unit is added: the plan says to add it first, and writes nothing"); }

console.log("\n6. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_LANEXT_START"), e = NBSRC.indexOf("  // NB_LANEXT_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_LANEXT_START") && /2026-12-24/.test(NBSRC.slice(a, e)) && NBSRC.slice(0, a).endsWith("  // NB_LAFIRST_END\n"), "notebooks.js: one NB_LANEXT block, dated, right after First Steps' page");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const all = []; u.decks.forEach(d => d.cards.forEach(c => all.push({ subject: d.key, prompt: c.name, answer: c.def, stage: c.stage })));
  const upto = (n, learn) => all.filter(c => c.stage <= n).map(c => ({ subject: c.subject, prompt: c.prompt, answer: c.answer, status: (c.stage === n && learn !== 0) ? "introduction" : "active" }));
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const cutPage = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const ends = [h.indexOf('<div class="page-label">', i + 10), h.indexOf("\n\n", i), h.indexOf("</body>", i)].filter(x => x > 0); return h.slice(i, ends.length ? Math.min.apply(null, ends) : h.length); };   // pages are joined by a blank line (the 4th-grade notebook) or start with a label (the library)
  const page = h => cutPage(h, "Grammar — Week");
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Grammar", prompt: "gerund", status: "introduction" }, { subject: "Punctuation", prompt: "Find the adverb: this is another deck", status: "active" }, { subject: "Sentences and Words", prompt: "More than one: cat", answer: "cats", status: "active" }];
  const txt = (s) => s.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
  const jobs = (pg) => pg.split('<div class="lan-job"').slice(1).map(x => ({ k: /^ data-k="(\w+)"/.exec(x)[1], words: [...x.matchAll(/class="lan-w"[^>]*>((?:[^<]|<span style="display:inline-block[^>]*><\/span>)*)</g)].map(m => m[1].replace(/<span[^>]*><\/span>/g, "___")), picks: [...x.matchAll(/class="lan-p"[^>]*>([^<]*)</g)].map(m => m[1]), text: txt(x) }));
  const LIB = { kidName: "Makenzie", grade: "4th grade", notebookType: "lib34" };
  const KIDS = [["the library's (4th grade)", "zed", LIB], ["the library's (3rd grade)", "zed", { kidName: "Taylor", grade: "3rd grade", notebookType: "lib34" }], ["the library's (6th grade)", "zed", { kidName: "Sam", grade: "6th grade", notebookType: "lib56" }], ["the 4th-grade notebook's", "ellis", {}]];
  const names = all.filter(c => c.subject === DECK).map(c => c.prompt.replace(/\u2024/g, "."));
  KIDS.forEach(([label, kid, ex]) => {
    const mine = upto(6), g1 = NB.generate(kid, ctx(kid, other.concat(mine), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), js = jobs(pg);
    ok(pg && g1.student.split('<div class="page-label">Grammar — Week').length === 2 && page(g0.student) === "" && g0.student.indexOf("lan-") < 0, label + ": one Grammar page for a kid with the cards, none without");
    ok(js.length >= 8 && js.length <= 18 && js.every(j => j.words.concat(j.picks).length && j.words.every(x => names.some(n => n.indexOf(x) >= 0))), label + ": 8 to 18 jobs, every printed word from a card the child has", js.map(j => j.words));
    const learn = mine.filter(i => i.subject === DECK && i.status === "introduction").slice(0, 6).map(i => i.prompt.replace(/\u2024/g, "."));
    ok(learn.length === 6 && learn.every(n => js.some(j => j.words.some(x => n.indexOf(x) >= 0))), label + ": the cards being learned are on the page (six at most)", learn);
    // a job's own piece of the page never holds the whole back of its card, unless the back is a word of the sentence to mark or one of the printed choices
    const WRITE = { past: "Past tense of: ", plural: "More than one: ", owns: "Show who owns it: ", two: "Comparing two: ", most: "Comparing three or more: ", commas: "Add the commas: ", quotes: "Add the quotation marks: ", title: "Write the title with capitals: ", runon: "Fix the run-on: " };
    const leaks = js.filter(j => WRITE[j.k]).filter(j => { const b = back[(WRITE[j.k] + j.words[0]).replace(/\./g, DOT)]; return b == null || j.text.indexOf(b) >= 0; }).map(j => j.words[0]);
    ok(js.some(j => WRITE[j.k]) && !leaks.length, label + ": no written job shows the back of its card", leaks);
    ok(!/<(b|u|i|script)\b/i.test(pg.slice(pg.indexOf('class="lan-'))) && js.filter(j => j.k === "kind" || j.k === "tense" || j.k === "whole").every(j => j.picks.length === 3), label + ": no markup from a card; a pick-one job prints all of its choices");
    const tw = [...pg.matchAll(/class="lan-t"[^>]*>([^<]*)</g)].map(m => m[1]);
    ok(J(tw) === J(["conjunction", "simple sentence", "compound sentence", "complex sentence"]) && pg.indexOf("gerund") < 0, label + ": the grammar words being learned are named in one box (another family's Grammar card that is not a path word is not)", tw);
    if (kid === "ellis") { const ans = cutPage(g1.parent, "Grammar answers — Week");
      ok(g1.student.replace(pg, "").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n") && ans && g1.parent.replace(ans, "").replace(/\n+/g, "\n") === g0.parent.replace(/\n+/g, "\n"), label + ": that page and its answers page for the grown-up are the only differences");
      ok(g1.student.indexOf("Grammar — Week") < g1.student.indexOf("<!-- DAILY PAGE"), label + ": the page comes before the daily pages");
      const n = js.length; ok(/Units ▸ Language Arts: Next Steps/.test(ans) && ans.indexOf(n + " to do") > 0 && (/<b>Answers:<\/b> ([^<]*)/.exec(ans) || ["", ""])[1].split(" · ").length === n, label + ": the grown-up's page names the unit and lists one answer for each job"); }
    else { ok(g1.student.replace(pg, "").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), label + ": that page is the only difference in the child's book");
      ok(g1.student.indexOf("Grammar — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), label + ": End of week stays the last page");
      const line = (/Grammar — written work from the drill cards[^<]*/.exec(g1.parent) || [""])[0], n = js.length;
      ok(line.indexOf("Units ▸ Language Arts: Next Steps") > 0 && line.indexOf(n + " to do") > 0 && (line.split(" Answers: ")[1] || "").split(". Grammar words")[0].split(" · ").length === n && g0.parent.indexOf("Language Arts: Next Steps") < 0, label + ": the parent guide names the unit and lists one answer for each job", line); }
  });
  const lib = (items, wk) => page(NB.generate("zed", ctx("zed", items, LIB, wk)).student);
  const C = (name, s, ans) => ({ subject: DECK, prompt: name, answer: ans, status: s || "introduction" });
  ok(lib(all.filter(c => c.subject !== DECK).map(c => ({ subject: c.subject, prompt: c.prompt, answer: c.answer, status: "introduction" }))) === "", "a kid with grammar words and rule cards but no practice card yet: no page");
  ok(lib([{ subject: "Sentences and Words", prompt: "Past tense of: go", status: "active" }, { subject: "Capitalization", prompt: "Find the adverb: The dog ran quickly" + DOT, status: "active" }]) === "", "a look-alike card in another deck is not a Grammar Practice card: no page");
  { const p = lib([C("Find the two nouns: The puppy chewed a shoe" + DOT), C("Find the two nouns: My sister rode the bus" + DOT)]), js = jobs(p); ok(js.length === 2 && js.every(j => j.k === "nouns") && J(js.map(j => j.words[0])) === J(["The puppy chewed a shoe.", "My sister rode the bus."]) && p.indexOf("lan-words") < 0, "just joined (two cards): two sentences, the period printed as a period, no words box", js); }
  { const p = lib([C("Past tense of: go", "active"), C("Past tense of: go", "active")]); ok(jobs(p).length === 1, "the same card twice is printed once"); }
  { const p = lib([C("Which word fits: ___ dog is barking" + DOT + " (Their, There, They're)", "active", "Their")]), j = jobs(p)[0]; ok(j && j.k === "fits" && J(j.picks) === J(["Their", "There", "They&#39;re"].map(x => x.replace("&#39;", "'"))) && j.words[0] === "___ dog is barking.", "Which word fits: the sentence with a blank to see, and every choice to circle", j); }
  { const known = upto(12, 0), a16 = jobs(lib(known, "week16")), a17 = jobs(lib(known, "week17"));
    ok(J(a16) !== J(a17) && J(a16) === J(jobs(lib(known, "week16"))), "the learned cards take turns: next week's jobs are different, the same week always prints the same");
    const seen = new Set(); for (let wk = 1; wk <= 36; wk++) jobs(lib(known, "week" + wk)).forEach(j => seen.add(j.k));
    ok(seen.size === 30, "over a school year every kind of job comes up (30 kinds)", [...seen].length); }
  { const x = NB.generate("zed", ctx("zed", [C("Past tense of: <b>go</b>", "active"), C("Past tense of: eat", "active", "<i>ate</i>")], LIB)), p = page(x.student);
    ok(x.student.indexOf("<b>go</b>") < 0 && x.parent.indexOf("<i>ate</i>") < 0 && J(jobs(p).map(j => j.words[0])) === J(["eat"]), "only plain words are ever printed (a card with markup in it never reaches the page or the guide)"); }
  // room on the page: the budget lanWeek keeps (measured in Chromium 2026-12-24: 1,728 pages, every stage and week, the fullest leaves 59px)
  { const W = { nouns: 1.1, proper: 0.6, touch: 0.6, helping: 1.1, linking: 1.1, past: 0.6, tense: 1.7, plural: 0.6, owns: 1.2, adj: 1.1, adv: 1.1, adjadv: 0.6, two: 0.6, most: 0.6, subject: 1.1, predicate: 1.1, conj: 1.1, kind: 1.7, commas: 2.2, quotes: 2.2, title: 1.2, fits: 1.7, prep: 1.1, phrase: 1.1, dobj: 1.1, iobj: 1.1, interj: 1.1, order: 1.1, whole: 1.7, runon: 2.2 };
    let worst = 0, most = 0; for (let n = 1; n <= 12; n++) for (let wk = 1; wk <= 36; wk++) [0, 1].forEach(l => { const p = lib(upto(n, l), "week" + wk), js = jobs(p), ks = new Set(js.map(j => j.k)); const cost = js.reduce((t, j) => t + W[j.k], 0) + ks.size * 1.5 + (p.indexOf('class="lan-words"') >= 0 ? 2.5 : 0); worst = Math.max(worst, cost); most = Math.max(most, js.length); });
    ok(worst <= 28.001 && most <= 18, "the page keeps to its size budget in every stage and week (18 jobs at most)", [worst, most]); }
  // every notebook with no such cards is the same as with the block and its lines taken out
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(OLD && !/\blan[A-Z]\w*\(|\bLAN_|\blanw\b/.test(OLDNB) && OLDNB.length < NBSRC.length && NBSRC.split("\n").filter(l => /NB_LANEXT:/.test(l)).length === 3, "notebooks.js with the block and its three lines taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", LIB], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Grammar Practice cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4 and 7–8) builds exactly as before");
  ok(["julian", "lucy", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, upto(12))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K, 1st-grade and 6th-grade notebooks of their own have no Grammar page (not built for them)");
}

console.log("\n7. The fixture");
ok(!/LANEXT|LAN_STAGES|_lanDecks|la_next_path|lanRecord|Grammar Practice/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/la_next_out.js takes every LANEXT change out of index.html");
ok(FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "a tree without the feature is returned as it is");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("la_next_out.js") >= 0 && files.indexOf("la_next_out.js") < files.indexOf("la_first_out.js"), "the control tests take it out, ahead of First Steps (through test_fixtures/control_chain.js)", files.slice(0, 8)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

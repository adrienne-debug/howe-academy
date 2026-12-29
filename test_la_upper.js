// 📘 LAUPPER — Language Arts: Upper Steps: the 5th and 6th grade grammar after Language Arts: Next Steps, as its own staged path
// with a drill, and the notebooks' Upper grammar page printing its practice cards as written work.
// Adrienne 2026-12-25 (the go for the 5th–6th grade build: "so what we did for each age group to close th egaps please do for
// 5th 6th and then after you do research if u find holes of things and then they have lower levels that should have been learned
// and isnt covered then add those to the units and make sure all is hooked up to the lower subjects that would be applicable"),
// her word 2026-12-24 on overlaps ("merge these overlaps and make sure current families have credit for what they have done")
// and her rule 2026-12-18 ("Everything that he's learning in his notebook should be tied to a unit, and the unit should be on …
// everything should be intertwined"). Made-up kids only. Run: node test_la_upper.js
//   1. index.html: one LAUPPER block, dated; 11 stages; three kinds of deck; names legal, backs checked against their fronts
//   2. nothing is taught twice: the 24 grammar words ARE the built-in 5th–6th Grammar list; 16 Language Arts cards byte for
//      byte, none of them one Next Steps shares; no sentence of Next Steps' practice deck is used again
//   3. every other unit builds as before; Language Arts, First Steps, Next Steps and la_unit.js are untouched
//   4. a new kid joins at stage 1 (only the new deck) and at stage 7; a kid with Language Arts cards keeps them
//   5. Lincoln hooks up by a tap: not one card written; no row once Language Arts was grown; another family's "lincoln" has none
//   6. the lists a new unit must join: unit family, the language unit path (flowAfter), the survey's row and starting grades
//   7. the notebooks: the library's and the 6th-grade notebook's Upper grammar page — only the child's own cards, never an
//      answer on the child's page; a kid with none of these cards prints exactly as before
//   8. the fixture: test_fixtures/la_upper_out.js takes LAUPPER out of index.html and notebooks.js (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const L78 = require("./test_fixtures/la_upper78_out.js");   // 📘 LAU78 (2026-12-28, test_la_upper78.js): the 7th–8th grade stages 12–16 and their kinds of job add to this unit and its page from blocks of their own: taken out first, so this test sees the feature as it was written
const HTML = L78.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
const NBSRC = L78.nb(require("./test_fixtures/first_fill_low_out.js").nb(require("./test_fixtures/look_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))));   // ✍️ FIRSTFILL part 2 (2026-12-27, test_first_fill_low.js) fills other pages of the 1st–4th grade library notebooks and names its pieces: taken out first
const FIX = require("./test_fixtures/la_upper_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(require("./test_fixtures/first_fill_out.js").nb(NBSRC));   // ✍️ FIRSTFILL (2026-12-26) adds to this page in the 5th–8th grade library notebooks and names its pieces: taken out first
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const ID = "la_upper_path", NEXT = "la_next_path", TERMS = "Grammar", DECK = "Upper Grammar Practice", DOT = "\u2024";
const LADECKS = ["Punctuation", "Nouns & Pronouns"];
const fnSrc = (src, n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const LBANK = new Function(HTML.slice(HTML.indexOf("const MAST_LINCOLN_BANK={"), HTML.indexOf("const MAST_ELLIS_BANK=")) + "; return MAST_LINCOLN_BANK;")();
// the app's unit code (STARTER_UNITS … END holds UNITATTACH, LANEXT and LAUPPER) over a made-up family. o: {howe, dry, grown, md}
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(n => fnSrc(src, n)).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: o.md || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, dry: !!o.dry, grown: !!o.grown };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "LBANK", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    ${o.howe === false ? "const HA_IS_HOWE=false;" : ""}
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function laGrowRetired(kid,deck){ return G.grown&&kid==="lincoln"&&deck==="Grammar"; }
    let masteryKid="kida"; const MAST_BANK_MAP={lincoln:LBANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, MAST_VOCAB_DEFS, uaSpec, uaLocked, uaPlanAttach, uaApplyAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, _ustStagesWithCards, _ustCards };`)(G, db, LBANK);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// LAUPPER_START", B = "// LAUPPER_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END") && HTML.slice(0, HTML.indexOf(A)).endsWith("// LANEXT_END\n"), "one LAUPPER block, inside STARTER_UNITS, right after Next Steps");
ok(/2026-12-25/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § LAUPPER/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
{ const notes = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8");
  ok(/\n## LAUPPER\n/.test(notes) && notes.indexOf("\n## LAUPPER\n") > notes.indexOf("\n## LANEXT\n") && notes.indexOf("\n## LAUPPER\n") < notes.length - 20000, "NOTES_app_blocks.md has its section, after Next Steps' and not at the end of the file"); }
ok(!/julian|lucy|ellis|caleb/i.test(blk) && blk.split("\n").filter(l => /lincoln/i.test(l)).length === 1, "the block names no kid but the one hook-up row (Lincoln)");
ok(!/la_unit|LASTARTER/.test(blk), "the block does not name the Language Arts card file or its block (their control tests look for those words)");
const w = boot(HTML), u = w.STARTER_UNITS[ID] && w.STARTER_UNITS[ID]();
ok(u && u.id === ID && u.starter === ID && u.starterVer === 1 && u.nbInsert === false && u.title === "Language Arts: Upper Steps" && !u._shell, "a new starter path: la_upper_path, starterVer 1, built without a lazy file");
const LABELS = ["Perfect tenses and keeping the tense", "Kinds of conjunctions", "Clauses", "Fragments, run-ons and comma splices", "Commas for openers, yes and no, and names", "Semicolons and colons", "Pronoun cases and clear pronouns", "Extra information: commas, dashes and parentheses", "Verb forms that do other jobs", "Active and passive voice", "Modifiers and matching patterns"];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]) && w._ustStagesWithCards(u).length === 11, "11 stages: the 5th grade list, the 6th grade list, then the built-in list's words past 6th grade; every one with cards", u.stages.map(s => s.label));
const deckOf = {}; u.decks.forEach(d => deckOf[d.key] = d);
const terms = deckOf[TERMS].cards, prac = deckOf[DECK].cards, back = {}; prac.forEach(c => back[c.name] = c.def);
ok(J(u.decks.map(d => d.key)) === J([TERMS].concat(LADECKS, [DECK])) && u.decks.every(d => d.mode === "flip" && d.introCap === 2 && d.groupBy === "family" && !d.side && !d.bankOnly), "four decks: the grammar words, two Language Arts decks, the practice deck; all flip, two new cards at a time");
ok(u.decks.every(d => d.cards.every((c, i) => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 11 && c.order === i + 1 && (!i || c.stage >= d.cards[i - 1].stage)) && new Set(d.cards.map(c => c.name)).size === d.cards.length), "every card has a name, a back, a family and a stage; in stage order; no name twice in a deck");
const perStage = n => u.decks.reduce((t, d) => t + d.cards.filter(c => c.stage === n).length, 0);
ok(terms.length === 24 && prac.length === 241 && u.decks.reduce((t, d) => t + d.cards.length, 0) === 281 && J(LABELS.map((l, i) => perStage(i + 1))) === J([24, 29, 22, 22, 24, 25, 45, 23, 24, 16, 27]), "281 cards: 24 grammar words, 16 shared rule cards, 241 practice cards; per stage 24, 29, 22, 22, 24, 25, 45, 23, 24, 16, 27", LABELS.map((l, i) => perStage(i + 1)));
ok(prac.every(c => !/[.$#\[\]\/<>&"]/.test(c.name) && !/[<>&]/.test(c.def)) && terms.every(c => !/[.$#\[\]\/<>&"]/.test(c.name)), "new names legal as database keys (a period in a name is ․); no markup in a new name or back");
ok(J(Array.from(new Set(w._ustCards(u, 1).map(c => c._dk)))) === J([DECK]), "stage 1 fills ONLY the new practice deck (the unit paths never start a unit whose first stage uses a deck the child already has cards in, and a Next Steps child has Grammar cards)", Array.from(new Set(w._ustCards(u, 1).map(c => c._dk))));
// the backs, worked out here from the fronts
const rest = (c, p) => c.name.indexOf(p) === 0 ? c.name.slice(p.length).replace(/\u2024/g, ".") : null, kind = p => prac.filter(c => rest(c, p) != null);
const KINDS = ["Which word fits: ", "Which perfect tense: ", "Same tense or a shift: ", "Fix the tense: ", "Coordinating or subordinating: ", "Find the subordinating conjunction: ", "Find the conjunction pair: ", "Join the two sentences: ", "Independent or dependent clause: ", "Find the dependent clause: ", "Find the relative clause: ", "Fragment, run-on or comma splice: ", "Fix the comma splice: ", "Join the fragment to the sentence: ", "Add the comma: ", "Does it need a comma: ", "Underline or quotation marks: ", "Semicolon or comma: ", "Add the semicolon: ", "Add the colon: ", "Colon or no colon: ", "Subjective, objective or possessive: ", "Find the antecedent: ", "Clear or unclear pronoun: ", "Find the appositive: ", "Add the two commas: ", "Commas or no commas: ", "Add the two dashes: ", "Find the gerund: ", "Find the infinitive: ", "Find the participial phrase: ", "Gerund or participle: ", "Active or passive: ", "Make it active: ", "Modifier clear or not clear: ", "Fix the modifier: ", "Parallel or not parallel: ", "Make it parallel: "];
ok(KINDS.length === 38 && prac.every(c => KINDS.filter(p => c.name.indexOf(p) === 0).length === 1) && KINDS.every(p => kind(p).length >= 3), "every practice card is one of the 38 kinds, by the first words of its front; each kind has three cards or more");
{ const FIND = ["Find the subordinating conjunction: ", "Find the dependent clause: ", "Find the relative clause: ", "Find the antecedent: ", "Find the appositive: ", "Find the gerund: ", "Find the infinitive: ", "Find the participial phrase: "];
  const badFind = []; FIND.forEach(p => kind(p).forEach(c => { if (new RegExp("(^|[ ,])" + c.def.replace(/[.?()]/g, "\\$&") + "([ ,.!?]|$)").test(rest(c, p)) === false) badFind.push(c.name); }));
  ok(!badFind.length, "Find the … cards (8 kinds): the back is words of the sentence on the front", badFind);
  const pr = kind("Find the conjunction pair: "); ok(pr.length === 5 && pr.every(c => { const ps = c.def.split(", "), s = rest(c, "Find the conjunction pair: "); return ps.length === 2 && s.indexOf(ps[0]) >= 0 && s.indexOf(" " + ps[1] + " ") > s.indexOf(ps[0]); }), "Find the conjunction pair: both parts on the back are in the sentence, in order");
  const an = kind("Find the antecedent: "); ok(an.length === 6 && an.every(c => /\((it|she|he|they|their)\)/.test(rest(c, "Find the antecedent: "))), "Find the antecedent: each sentence marks one pronoun with ( )"); }
{ const fits = kind("Which word fits: ");
  ok(fits.length === 24 && fits.every(c => { const m = /^(.+) \(([^()]+)\)$/.exec(rest(c, "Which word fits: ")); return m && /___/.test(m[1]) && m[2].split(", ").length === 2 && m[2].split(", ").indexOf(c.def) >= 0; }), "Which word fits (24): a sentence with a blank and two choices; the back is one of the choices", fits.filter(c => !/^(.+) \(([^()]+)\)$/.test(rest(c, "Which word fits: "))).map(c => c.name));
  const PICK = [["Which perfect tense: ", ["Past perfect", "Present perfect", "Future perfect"]], ["Same tense or a shift: ", ["Same tense", "A shift"]], ["Coordinating or subordinating: ", ["Coordinating", "Subordinating"]], ["Independent or dependent clause: ", ["Independent", "Dependent"]], ["Fragment, run-on or comma splice: ", ["Fragment", "Run-on", "Comma splice"]], ["Does it need a comma: ", ["Yes", "No"]], ["Underline or quotation marks: ", ["Underline", "Quotation marks"]], ["Semicolon or comma: ", ["Semicolon", "Comma"]], ["Colon or no colon: ", ["Colon", "No colon"]], ["Subjective, objective or possessive: ", ["Subjective", "Objective", "Possessive"]], ["Clear or unclear pronoun: ", ["Clear", "Unclear"]], ["Commas or no commas: ", ["Commas", "No commas"]], ["Gerund or participle: ", ["Gerund", "Participle"]], ["Active or passive: ", ["Active", "Passive"]], ["Modifier clear or not clear: ", ["Clear", "Not clear"]], ["Parallel or not parallel: ", ["Parallel", "Not parallel"]]];
  const badPick = PICK.filter(([p, ch]) => { const cs = kind(p); return !(cs.length >= 4 && cs.every(c => ch.some(x => c.def === x || c.def.indexOf(x + ".") === 0)) && ch.every(x => cs.some(c => c.def === x || c.def.indexOf(x + ".") === 0))); }).map(x => x[0]);
  ok(!badPick.length, "pick-one cards (16 kinds): every back is one of the choices (some add why), and every choice is used", badPick);
  { const sc = kind("Semicolon or comma: "), cn = kind("Colon or no colon: ");
    ok(sc.every(c => /___/.test(rest(c, "Semicolon or comma: ")) && (c.def === "Comma") === /___ (and|but|so) /.test(rest(c, "Semicolon or comma: "))) && cn.every(c => /___/.test(rest(c, "Colon or no colon: ")) && (c.def.indexOf("No colon") === 0) === /(are|were) ___/.test(rest(c, "Colon or no colon: "))), "Semicolon or comma: a comma only where a joining word follows the blank; no colon right after are or were"); }
  { const gp = kind("Gerund or participle: "); ok(gp.length === 6 && gp.every(c => { const m = /^(.+) \(([^()]+)\)$/.exec(rest(c, "Gerund or participle: ")); return m && m[1].indexOf(m[2]) >= 0 && /ing$/.test(m[2]); }), "Gerund or participle: the word in ( ) is an -ing word of the sentence"); }
  const words = s => s.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
  const same = (a, b) => J(words(a)) === J(words(b)), bag = s => words(s).sort().join(" ");
  const ONLYMARK = [["Add the comma: ", /,/g, 1], ["Add the two commas: ", /,/g, 2], ["Add the semicolon: ", /;/g, 1], ["Add the colon: ", /:/g, 1], ["Add the two dashes: ", /\u2014/g, 2]];
  const badMark = []; ONLYMARK.forEach(([p, re, n]) => kind(p).forEach(c => { const f = rest(c, p); if (!(same(c.def, f) && (c.def.match(re) || []).length - (f.match(re) || []).length === n && c.def.replace(re, "").replace(/ +/g, " ") === f.replace(/ +/g, " "))) badMark.push(c.name); }));
  ok(!badMark.length && kind("Add the comma: ").length === 12, "Add the comma / two commas / semicolon / colon / two dashes: the back is the same sentence with only those marks added", badMark);
  const ft = kind("Fix the tense: "); ok(ft.length === 6 && ft.every(c => { const a = words(rest(c, "Fix the tense: ")), b = words(c.def); return a.length === b.length && a.filter((x, i) => x !== b[i]).length === 1; }), "Fix the tense: the back is the same sentence with exactly one word changed");
  const cs = kind("Fix the comma splice: "); ok(cs.length === 5 && cs.every(c => { const f = rest(c, "Fix the comma splice: "); return /, (so|but|and) /.test(c.def) && same(c.def.replace(/, (so|but|and) /, ", "), f); }), "Fix the comma splice: the back adds one joining word after the comma, nothing else");
  const fj = kind("Join the fragment to the sentence: "); ok(fj.length === 5 && fj.every(c => { const f = rest(c, "Join the fragment to the sentence: "); return same(c.def, f) && c.def.split(". ").length === 1 && f.split(". ").length === 2; }), "Join the fragment: the back is the same words as one sentence");
  const jn = kind("Join the two sentences: "); ok(jn.length === 4 && jn.every(c => { const m = /^(.+) \(([^()]+)\)$/.exec(rest(c, "Join the two sentences: ")); return m && bag(c.def) === bag(m[1] + " " + m[2]) && c.def.split(". ").length === 1; }), "Join the two sentences: the back is the two sentences' words plus the joining word, as one sentence");
  const ma = kind("Make it active: "); ok(ma.length === 6 && ma.every(c => / (was|were) \w+ by /.test(rest(c, "Make it active: ")) && !/ (was|were) | by /.test(c.def)), "Make it active: a passive sentence with its doer on the front; no was, were or by on the back");
  const fm = kind("Fix the modifier: "); ok(fm.length === 5 && fm.every(c => bag(c.def) === bag(rest(c, "Fix the modifier: ")) && /^[A-Z]\w+ing [^,]+, /.test(c.def)), "Fix the modifier: the back is the same words with the describing words moved to the front");
  const mp = kind("Make it parallel: "), pn = kind("Parallel or not parallel: ").filter(c => c.def === "Not parallel").map(c => rest(c, "Parallel or not parallel: "));
  ok(mp.length === 5 && mp.every(c => c.def !== rest(c, "Make it parallel: ") && /, and /.test(c.def)) && pn.every(s => mp.some(c => rest(c, "Make it parallel: ") === s)), "Make it parallel: every list marked not parallel also has its fix card"); }
const H = w.STARTER_HOWTO[DECK], HT = w.STARTER_HOWTO[TERMS];
ok(H && H.main && H.kid && H.main.length <= 240 && HT && HT.main && HT.kid && !/[<>]/.test(H.main + H.kid + HT.main + HT.kid), "the practice deck has its How-to for the drill (240 characters at most); the Grammar deck keeps the one it has");

console.log("\n2. Nothing is taught twice");
const LA = require("./la_unit.js");
const next = w.STARTER_UNITS[NEXT](), nextOf = {}; next.decks.forEach(d => nextOf[d.key] = d);
{ ok(J(terms.map(c => c.name).sort()) === J(LBANK.Grammar.slice().sort()) && terms.every(c => w.MAST_VOCAB_DEFS[c.name] === c.def), "the 24 grammar words are the built-in 5th–6th Grammar list, name for name, and each back is the app's own back for that word", terms.filter(c => w.MAST_VOCAB_DEFS[c.name] !== c.def).map(c => c.name));
  ok(!terms.some(c => nextOf[TERMS].cards.some(x => x.name === c.name)), "no grammar word is also a Next Steps word (the two units share the deck, not a card)");
  const laOf = {}; LA.decks.forEach(d => laOf[d.key] = d);
  const shared = []; LADECKS.forEach(k => deckOf[k].cards.forEach(c => shared.push([k, c])));
  ok(shared.length === 16 && shared.every(([k, c]) => laOf[k] && laOf[k].cards.some(x => x.name === c.name && x.def === c.def)), "16 shared cards: each is a Language Arts card of the same deck, front and back byte for byte", shared.filter(([k, c]) => !(laOf[k] && laOf[k].cards.some(x => x.name === c.name && x.def === c.def))).map(x => x[1].name));
  ok(LADECKS.every(k => laOf[k].mode === deckOf[k].mode && laOf[k].introCap === deckOf[k].introCap), "…and each shared deck has the card style and start count Language Arts gives it");
  ok(J(LADECKS.map(k => deckOf[k].cards.length)) === J([8, 8]) && !shared.some(([k, c]) => nextOf[k] && nextOf[k].cards.some(x => x.name === c.name)), "8 Punctuation (semicolons, colons, parentheses) and 8 Nouns & Pronouns (I and me, myself); none is one of the 63 Next Steps shares");
  const laNames = new Set(); LA.decks.forEach(d => d.cards.forEach(c => laNames.add(c.name)));
  const first = w.STARTER_UNITS.la_first_path(), oNames = new Set(); [first, next].forEach(o => o.decks.forEach(d => d.cards.forEach(c => oNames.add(c.name))));
  ok(!prac.some(c => laNames.has(c.name) || oNames.has(c.name)) && [first, next].every(o => o.decks.every(d => d.key !== DECK)) && LA.decks.every(d => d.key !== DECK && d.key !== TERMS), "no practice card has the name of a First Steps, Next Steps or Language Arts card, and none of those units has the practice deck");
  const strip = n => n.replace(/^[^:]+: /, ""), used = new Set(nextOf["Grammar Practice"].cards.map(c => strip(c.name)));
  ok(!prac.some(c => used.has(strip(c.name))), "no sentence of Next Steps' Grammar Practice deck is used again", prac.filter(c => used.has(strip(c.name))).map(c => c.name));
  ok(!/synonym|antonym|simile|metaphor|idiom/i.test(prac.map(c => c.name + " " + c.def).join(" ")), "no synonym, antonym, simile, metaphor or idiom card (those are First Vocabulary's Word Skills deck)");
  // any other starter unit that lists one of this path's cards lists the SAME card (deck + name + back)
  const clash = []; Object.keys(w.STARTER_UNITS).forEach(id => { if (id === ID) return; let o; try { o = w.STARTER_UNITS[id](); } catch (e) { return; } ((o && o.decks) || []).forEach(d => { if (!d || !deckOf[d.key]) return; (d.cards || []).forEach(c => { const m = deckOf[d.key].cards.find(x => x.name === c.name); if (m && c.def != null && m.def !== c.def) clash.push(id + ":" + d.key + ":" + c.name); }); }); });
  ok(!clash.length, "no other starter unit has a card of the same deck and name with a different back", clash); }

console.log("\n3. Every other unit is as before");
{ const w0 = boot(OLDHTML), keys = Object.keys(w.STARTER_UNITS), keys0 = Object.keys(w0.STARTER_UNITS);
  ok(J(keys.filter(k => k !== ID)) === J(keys0) && keys0.indexOf(ID) < 0 && keys.indexOf(ID) === keys.indexOf(NEXT) + 1, "the registry: every other unit in the same order; Upper Steps sits right after Next Steps");
  ok(keys0.every(k => { let a, b; try { a = J(w.STARTER_UNITS[k]()); b = J(w0.STARTER_UNITS[k]()); } catch (e) { return false; } return a === b; }) && !w.STARTER_UNITS.language_arts().stages, "every other starter unit builds exactly as before; Language Arts still has no stages");
  ok(J(Object.keys(w.STARTER_HOWTO).filter(k => k !== DECK).map(k => w.STARTER_HOWTO[k])) === J(Object.keys(w0.STARTER_HOWTO).map(k => w0.STARTER_HOWTO[k])) && J(Object.keys(w.UA_ATTACH).filter(k => k !== ID)) === J(Object.keys(w0.UA_ATTACH)), "every other How-to and hook-up row is as before");
  const la = fs.readFileSync(path.join(__dirname, "la_unit.js"), "utf8"); let git = null; try { git = require("child_process").execSync("git show origin/main:la_unit.js", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }).toString(); } catch (e) { git = null; }
  ok(git == null ? !/Upper Grammar Practice|la_upper/.test(la) : la === git, "la_unit.js (the Language Arts cards) is not changed");
  ok(HTML.replace(blk, "") === OLDHTML, "index.html: the block is the only change (no other line of the app)"); }

console.log("\n4. A kid joins");
const WR = /^(mastery\/kid[abz](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/la_upper_path\/(kidStage|enrolled)\/kid[abz])$/;
{ w.G.unitStudies[ID] = u; const md = w.G.masteryData;
  w.unitStageFormOpen(ID, "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const by = k => (md.kida || []).filter(i => i.subject === k);
  ok(J(by(DECK).map(i => i.prompt)) === J(["Which word fits: By noon we ___ already eaten lunch" + DOT + " (had, have)", "Which word fits: She ___ lived here since she was two" + DOT + " (has, had)"]) && (md.kida || []).length === 2 && (md.kida || []).every(i => i.status === "introduction" && i.answer), "stage 1: two practice cards start learning, each with its back; no card in any other deck", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const S = md.kida_settings || {};
  ok((S.cat_modes || {})[DECK] === "flip" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck; targeted writes only", w.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  ok(J((S.cat_instructions || {})[DECK]) === J(H.main), "the How-to rides along to the drill");
  ok((md.kida_custom_items || []).length === 24 && (md.kida_custom_items || []).every(e => e.cat === DECK), "only stage 1's 24 cards are in the kid's list (the next stage waits for ➡)");
  w.G.writes.length = 0;
  w.unitStageFormOpen(ID, "kidb"); w.unitStageFormSet("stage", "7"); w.unitStageEnroll();
  ok(J((md.kidb || []).filter(i => i.subject === TERMS).map(i => i.prompt)) === J(["subjective case", "objective case"]) && (md.kidb || []).filter(i => i.subject === DECK).every(i => /^Subjective, objective or possessive: /.test(i.prompt)) && (md.kidb || []).filter(i => i.subject === "Nouns & Pronouns").length === 2 && w.G.writes.every(x => WR.test(x[1])), "stage 7 (a 6th grader who knows the 5th grade steps): the pronoun case cards start; targeted writes only", (md.kidb || []).map(i => i.prompt));
  // a kid who already has the Language Arts cards of a stage: the same card is never made twice
  const laCards = deckOf["Punctuation"].cards.filter(c => c.stage === 6);
  md.kidz = laCards.map((c, i) => ({ id: "z" + i, subject: "Punctuation", prompt: c.name, answer: c.def, status: "active", tier: "monthly", next_due: 300 + i }));
  const z0 = J(md.kidz.slice());
  w.G.unitStudies.language_arts = { id: "language_arts", title: "Language Arts", decks: [], enrolled: { kidz: true } }; const la0 = J(w.G.unitStudies.language_arts);
  w.G.writes.length = 0;
  w.unitStageFormOpen(ID, "kidz"); w.unitStageFormSet("stage", "6"); w.unitStageEnroll();
  const zn = md.kidz.filter(i => i.subject === "Punctuation");
  ok(laCards.length === 5 && zn.length === 5 && J(md.kidz.slice(0, 5)) === z0 && new Set(zn.map(i => i.prompt)).size === 5, "a kid who has the five Language Arts cards of stage 6: they stay as they are (same progress, same due day) and no second card is made", zn.length);
  ok(J(w.G.unitStudies.language_arts) === la0 && !w.G.writes.some(x => /language_arts/.test(x[1])) && w.G.writes.every(x => WR.test(x[1])), "…and the Language Arts unit and their place on it are not written"); }

console.log("\n5. Lincoln hooks up by a tap");
{ const mkLn = () => LBANK.Grammar.map((n, i) => i < 14 ? { id: "ln_g" + i, subject: "Grammar", prompt: n, status: "active", tier: ["weekly", "bi_weekly", "monthly"][i % 3], next_due: 200 + i, review_mode: "flip", consecutive_correct: 3 } : i < 16 ? { id: "ln_g" + i, subject: "Grammar", prompt: n, status: "introduction", tier: "daily", review_mode: "flip" } : null).filter(Boolean)
    .concat([{ id: "ln_m", subject: "Math Facts", prompt: "25% of 80", status: "active", tier: "monthly" }, { id: "ln_p", subject: "Nouns & Pronouns", prompt: "I fixed <u>myself</u> a sandwich.", status: "active", tier: "weekly" }]);
  const world = (o) => { const md = { lincoln: mkLn(), lincoln_custom_items: [{ cat: "Math Facts", name: "9x9" }], lincoln_settings: { cat_modes: { Grammar: "flip" }, cat_intro_max: { Grammar: 2 }, definitions: {} } }; const x = boot(HTML, Object.assign({ md }, o || {})); if (!(o && o.noUnit)) x.G.unitStudies[ID] = x.STARTER_UNITS[ID](); return x; };
  const e = world(), before = J(e.G.masteryData.lincoln), P = e.uaPlanAttach(ID, "lincoln", 111);
  ok(e.uaLocked(e.G.unitStudies[ID], "lincoln") && J(e.uaSpec(e.G.unitStudies[ID], "lincoln")) === J({ stage: 1, fill: true, backs: true, strayOk: true, keepLater: true, newDeckStyle: true }), "in the Howe family Lincoln has a hook-up row: stage 1, his other cards stay");
  ok(P.ok && P.sum.stage === 1 && P.sum.label === "Perfect tenses and keeping the tense" && P.sum.total === 24, "the plan: stage 1, 24 cards", [P.why, P.sum]);
  ok(J(P.sum.decks) === J([DECK]) && P.sum.later === 0 && P.sum.stray.length === 0 && P.sum.liveKept === 0 && !P.sum.backDiffers.length, "stage 1 is only the new deck, so the plan does not read his Grammar cards or his Language Arts cards at all: none is counted, none is called a stray", [P.sum.decks, P.sum.later, P.sum.stray]);
  const paths = P.writes.map(x => x.path);
  ok(paths.every(p => /^(unitStudies\/la_upper_path\/(enrolled|kidStage)\/lincoln|mastery\/lincoln\/\d+|mastery\/lincoln_custom_items\/\d+|mastery\/lincoln_settings\/(definitions|cat_modes|cat_intro_max|cat_instructions|cat_instructions_kid)\/[^/]+)$/.test(p)), "it writes his place, the list entries he lacks and the style of the deck new to him — plus the backs and the first cards of that deck", paths.filter(p => !/custom_items/.test(p)));
  const added = P.writes.filter(x => /custom_items/.test(x.path)).map(x => x.value);
  ok(added.length === 24 && added.every(a => a.cat === DECK), "added to his lists: the 24 practice cards of stage 1; no grammar word", added.filter(a => a.cat !== DECK));
  ok(J(P.sum.styled) === J([DECK]) && !paths.some(p => /cat_modes\/Grammar$|cat_intro_max\/Grammar$/.test(p)), "the one deck new to him gets the path's card style; his Grammar deck's style and start count are not written", P.sum.styled);
  const nw = P.sum.added.filter(n => added.some(a => a.cat === DECK && a.name === n)), backOf = n => u.decks.find(d => d.key === DECK).cards.find(c => c.name === n).def, defW = P.writes.filter(x => /definitions/.test(x.path));
  ok(nw.length > 20 && nw.every(n => defW.some(x => x.path.endsWith("/" + n) && x.value === backOf(n))), "every practice card added has its answer saved (2026-12-27: they were saved with none, so the card flipped to a blank)", defW.length);
  const st = P.writes.filter(x => /^mastery\/lincoln\/\d+$/.test(x.path)), n0 = JSON.parse(before).length;   // HOOKSTART
  ok(st.length === 2 && st.every((x, i) => x.path === "mastery/lincoln/" + (n0 + i) && x.value.subject === DECK && x.value.prompt === nw[i] && x.value.answer === backOf(nw[i]) && x.value.status === "introduction"), "the practice deck is new to him: its first 2 cards start, with their answers, after every card he has", st);
  ok(J(e.G.masteryData.lincoln) === before && e.G.writes.length === 0, "making the plan writes nothing and changes none of his cards");
  ok(e.uaApplyAttach(P) === true && e.G.writes.length === 1 && e.G.writes[0][0] === "update" && e.G.writes[0][1] === "" && J(Object.keys(e.G.writes[0][2])) === J(paths) && J(e.G.masteryData.lincoln.slice(0, n0)) === before, "Mom's Yes: one multi-path update of exactly the plan; every card he has is byte for byte the same");
  const d = world({ dry: true }), Pd = d.uaPlanAttach(ID, "lincoln", 1); ok(Pd.ok && d.uaApplyAttach(Pd) === false && d.G.writes.length === 0, "?dryrun=1: Yes writes nothing");
  const g = world({ grown: true }); ok(g.uaSpec(g.G.unitStudies[ID], "lincoln") == null && !g.uaLocked(g.G.unitStudies[ID], "lincoln") && !g.uaPlanAttach(ID, "lincoln", 1).ok, "once Language Arts was grown for him (his Grammar list retired) there is no hook-up row: it would start those words again");
  const o = world({ howe: false }); ok(o.uaSpec(o.G.unitStudies[ID], "lincoln") == null && !o.uaLocked(o.G.unitStudies[ID], "lincoln"), "another family's child named Lincoln has no row: they join the usual way");
  ok(e.uaSpec(e.G.unitStudies[ID], "ellis") == null && e.uaSpec(e.G.unitStudies[ID], "kida") == null, "no other child has a row on this unit");
  const n = world({ noUnit: true }), Pn = n.uaPlanAttach(ID, "lincoln", 1); ok(!Pn.ok && /Add this unit first/.test(Pn.why) && !Pn.writes.length, "before the unit is added: the plan says to add it first, and writes nothing"); }

console.log("\n6. The lists a new unit joins");
{ ok(u.family === "language" && u.familyOrder === 0.7 && next.familyOrder === 0.5, "unit family: language, after Next Steps (0.5) and before Language Arts (1)");
  const UFAM = HTML.slice(HTML.indexOf("// UNITFAM_START"), HTML.indexOf("// UNITFAM_END"));
  ok(/\["language",/.test(UFAM) && !/la upper|la_upper/.test(HTML.replace(blk, "")), "…named only on its own record: no other block of index.html writes this unit's id");
  ok(J(u.flowAfter) === J({ unit: NEXT, stage: 12, level: "most" }) && u.flowStage === undefined && next.stages.length === 12, "the language unit path: it waits for Next Steps' last stage (12) to be mostly passed off, and starts at its own first stage");
  const RF = HTML.slice(HTML.indexOf("const RF_LEVELS="), HTML.indexOf("\n", HTML.indexOf("const RF_LEVELS=")));
  const decl = new Function(RF + "\n" + fnSrc(HTML, "_rfId") + "\nfunction ufamKnown(k){ return k==='language'||k==='numbers'||k==='reading'; }\n" + fnSrc(HTML, "uflDeclStep") + "\nreturn uflDeclStep;")();
  ok(J(decl(u)) === J({ fam: "language", unit: ID, stage: null, after: { unit: NEXT, stage: 12, level: "most" } }) && decl(next) === null, "the unit paths' own reader turns the record into one step in the language family (Next Steps names none)", decl(u));
  ok(J(Object.keys(u.gradeStart)) === J(["5", "6"]) && ["5", "6"].every(g => u.gradeStart[g].stage === 1 && typeof u.gradeStart[g].what === "string" && u.gradeStart[g].what && !u.gradeStart[g].later && w._ustCards(u, 1).length > 0), "starting grades for the setup survey: 5th and 6th, both at stage 1, with plain words");
  const SVM = HTML.slice(HTML.indexOf("const SVM_ROWS=["), HTML.indexOf("const SVM_GRADES="));
  ok(/\["language","[^"]*","Words and language",\["words","language","stories"\]\]/.test(SVM), "the survey's Words and language row holds the language family, so the unit is on it with no line changed there"); }

console.log("\n7. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_LAUPPER_START"), e = NBSRC.indexOf("  // NB_LAUPPER_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_LAUPPER_START") && /2026-12-25/.test(NBSRC.slice(a, e)) && NBSRC.slice(0, a).endsWith("  // NB_LANEXT_END\n") && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_LAUPPER block, dated, right after Next Steps' page");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const all = []; u.decks.forEach(d => d.cards.forEach(c => all.push({ subject: d.key, prompt: c.name, answer: c.def, stage: c.stage })));
  const upto = (n, learn) => all.filter(c => c.stage <= n).map(c => ({ subject: c.subject, prompt: c.prompt, answer: c.answer, status: (c.stage === n && learn !== 0) ? "introduction" : "active" }));
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, pageTurns: null }, extra || {});
  const cutPage = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const ends = [h.indexOf('<div class="page-label">', i + 10), h.indexOf("\n\n", i), h.indexOf("</body>", i)].filter(x => x > 0); return h.slice(i, ends.length ? Math.min.apply(null, ends) : h.length); };
  const page = h => cutPage(h, "Upper grammar — Week");
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Grammar", prompt: "noun", status: "introduction" }, { subject: "Punctuation", prompt: "Find the gerund: this is another deck", status: "active" }, { subject: "Grammar Practice", prompt: "Past tense of: go", answer: "went", status: "active" }];
  const txt = (s) => s.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
  const jobs = (pg) => pg.split('<div class="lau-job"').slice(1).map(x => ({ k: /^ data-k="(\w+)"/.exec(x)[1], words: [...x.matchAll(/class="lau-w"[^>]*>((?:[^<]|<span style="display:inline-block[^>]*><\/span>)*)</g)].map(m => m[1].replace(/<span[^>]*><\/span>/g, "___")), picks: [...x.matchAll(/class="lau-p"[^>]*>([^<]*)</g)].map(m => m[1]), boxed: [...x.matchAll(/class="lau-b"[^>]*>([^<]*)</g)].map(m => m[1]), text: txt(x) }));
  const LIB = { kidName: "Makenzie", grade: "5th grade", notebookType: "lib56" };
  const KIDS = [["the library's (5th grade)", "zed", LIB], ["the library's (6th grade)", "zed", { kidName: "Sam", grade: "6th grade", notebookType: "lib56" }], ["the library's (4th grade, working ahead)", "zed", { kidName: "Taylor", grade: "4th grade", notebookType: "lib34" }], ["the library's (7th grade, catching up)", "zed", { kidName: "Quinn", grade: "7th grade", notebookType: "lib78" }], ["the 6th-grade notebook's", "lincoln", {}]];
  const names = all.filter(c => c.subject === DECK).map(c => c.prompt.replace(/\u2024/g, "."));
  KIDS.forEach(([label, kid, ex]) => {
    const mine = upto(4), g1 = NB.generate(kid, ctx(kid, other.concat(mine), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), js = jobs(pg);
    ok(pg && g1.student.split('<div class="page-label">Upper grammar — Week').length === 2 && page(g0.student) === "" && g0.student.indexOf("lau-") < 0, label + ": one Upper grammar page for a kid with the cards, none without");
    ok(js.length >= 8 && js.length <= 16 && js.every(j => j.words.length && j.words.every(x => names.some(n => n.indexOf(x) >= 0))), label + ": 8 to 16 jobs, every printed sentence from a card the child has", js.map(j => j.words));
    const learn = mine.filter(i => i.subject === DECK && i.status === "introduction").slice(0, 6).map(i => i.prompt.replace(/\u2024/g, "."));
    ok(learn.length === 6 && learn.every(n => js.some(j => j.words.some(x => n.indexOf(x) >= 0))), label + ": the cards being learned are on the page (six at most)", learn);
    // a job's own piece of the page never holds the whole back of its card, unless the back is one of the printed choices
    const WRITE = { fixtense: "Fix the tense: ", join: "Join the two sentences: ", splice: "Fix the comma splice: ", fragjoin: "Join the fragment to the sentence: ", comma: "Add the comma: ", addsemi: "Add the semicolon: ", addcolon: "Add the colon: ", twocommas: "Add the two commas: ", dashes: "Add the two dashes: ", active: "Make it active: ", fixmod: "Fix the modifier: ", makepar: "Make it parallel: " };
    const leaks = js.filter(j => WRITE[j.k]).filter(j => { const b = back[(WRITE[j.k] + j.words[0] + (j.k === "join" ? " (" + j.boxed[0] + ")" : "")).replace(/\./g, DOT)]; return b == null || j.text.indexOf(b) >= 0; }).map(j => j.words[0]);
    ok(js.some(j => WRITE[j.k]) && !leaks.length, label + ": no written job shows the back of its card", leaks);
    ok(!/<(b|u|i|script)\b/i.test(pg.slice(pg.indexOf('class="lau-'))) && js.filter(j => j.k === "fault").every(j => j.picks.length === 3) && js.filter(j => j.k === "indep" || j.k === "coordsub").every(j => j.picks.length === 2), label + ": no markup from a card; a pick-one job prints all of its choices");
    const tw = [...pg.matchAll(/class="lau-t"[^>]*>([^<]*)</g)].map(m => m[1]);
    ok(J(tw) === J(["sentence fragment", "run-on sentence", "comma splice"]) && pg.indexOf(">noun<") < 0, label + ": the grammar words being learned are named in one box (a Next Steps word in the same deck is not)", tw);
    if (kid === "lincoln") { const ans = cutPage(g1.parent, "Upper grammar answers — Week");
      ok(g1.student.replace(pg, "").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n") && ans && g1.parent.replace(ans, "").replace(/\n+/g, "\n") === g0.parent.replace(/\n+/g, "\n"), label + ": that page and its answers page for the grown-up are the only differences");
      ok(g1.student.indexOf("Upper grammar — Week") < g1.student.indexOf("Daily page") || g1.student.indexOf("Upper grammar — Week") < g1.student.lastIndexOf('<div class="page-label">'), label + ": the page comes before the last page of the book");
      const n = js.length; ok(/Units ▸ Language Arts: Upper Steps/.test(ans) && ans.indexOf(n + " to do") > 0 && (/<b>Answers:<\/b> ([^<]*)/.exec(ans) || ["", ""])[1].split(" · ").length === n, label + ": the grown-up's page names the unit and lists one answer for each job", ans.slice(0, 300)); }
    else { ok(g1.student.replace(pg, "").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), label + ": that page is the only difference in the child's book");
      ok(g1.student.indexOf("Upper grammar — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), label + ": End of week stays the last page");
      const line = (/Upper grammar — written work from the drill cards[^<]*/.exec(g1.parent) || [""])[0], n = js.length;
      ok(line.indexOf("Units ▸ Language Arts: Upper Steps") > 0 && line.indexOf(n + " to do") > 0 && (line.split(" Answers: ")[1] || "").split(". A writing job")[0].split(" · ").length === n && g0.parent.indexOf("Language Arts: Upper Steps") < 0, label + ": the parent guide names the unit and lists one answer for each job", line); }
  });
  const lib = (items, wk) => page(NB.generate("zed", ctx("zed", items, LIB, wk)).student);
  const C = (name, s, ans) => ({ subject: DECK, prompt: name, answer: ans, status: s || "introduction" });
  ok(lib(all.filter(c => c.subject !== DECK).map(c => ({ subject: c.subject, prompt: c.prompt, answer: c.answer, status: "introduction" }))) === "", "a kid with grammar words and rule cards but no practice card yet: no page");
  ok(lib([{ subject: "Grammar Practice", prompt: "Find the gerund: Swimming is good exercise" + DOT, status: "active" }, { subject: "Punctuation", prompt: "Make it active: The cake was eaten by the twins" + DOT, status: "active" }]) === "", "a look-alike card in another deck is not an Upper Grammar Practice card: no page");
  { const p = lib([C("Find the gerund: Swimming is good exercise" + DOT), C("Find the gerund: My sister enjoys painting" + DOT)]), js = jobs(p); ok(js.length === 2 && js.every(j => j.k === "gerund") && J(js.map(j => j.words[0])) === J(["Swimming is good exercise.", "My sister enjoys painting."]) && p.indexOf("lau-words") < 0, "just joined (two cards): two sentences, the period printed as a period, no words box", js); }
  { const p = lib([C("Make it active: The letter was written by Ana" + DOT, "active"), C("Make it active: The letter was written by Ana" + DOT, "active")]); ok(jobs(p).length === 1, "the same card twice is printed once"); }
  { const p = lib([C("Which word fits: He not only sings ___ dances" + DOT + " (but also, or also)", "active", "but also")]), j = jobs(p)[0]; ok(j && j.k === "fits" && J(j.picks) === J(["but also", "or also"]) && j.words[0] === "He not only sings ___ dances.", "Which word fits: the sentence with a blank to see, and every choice to circle", j); }
  { const p = lib([C("Join the two sentences: Jon studied hard" + DOT + " He passed the test" + DOT + " (so)", "active", "Jon studied hard, so he passed the test."), C("Gerund or participle: The barking dog woke us" + DOT + " (barking)", "active", "Participle. It describes the dog."), C("Find the antecedent: Dad said (he) would be late" + DOT, "active", "Dad")]), js = jobs(p);
    const jn = js.find(j => j.k === "join"), gp = js.find(j => j.k === "gerpart"), an = js.find(j => j.k === "ante");
    ok(jn && J(jn.boxed) === J(["so"]) && jn.words[0] === "Jon studied hard. He passed the test." && gp && J(gp.boxed) === J(["barking"]) && J(gp.picks) === J(["gerund", "participle"]) && an && an.words[0] === "Dad said (he) would be late.", "a join job prints its joining word, a gerund-or-participle job its word, an antecedent job its pronoun in ( )", js); }
  { const known = upto(11, 0), a16 = jobs(lib(known, "week16")), a17 = jobs(lib(known, "week17"));
    ok(J(a16) !== J(a17) && J(a16) === J(jobs(lib(known, "week16"))), "the learned cards take turns: next week's jobs are different, the same week always prints the same");
    const seen = new Set(); for (let wk = 1; wk <= 36; wk++) jobs(lib(known, "week" + wk)).forEach(j => seen.add(j.k));
    ok(seen.size === 38, "over a school year every kind of job comes up (38 kinds)", [...seen].length); }
  { const x = NB.generate("zed", ctx("zed", [C("Make it active: The <b>cake</b> was eaten", "active"), C("Find the gerund: Reading helps me relax" + DOT, "active", "<i>Reading</i>")], LIB)), p = page(x.student);
    ok(x.student.indexOf("<b>cake</b>") < 0 && x.parent.indexOf("<i>Reading</i>") < 0 && J(jobs(p).map(j => j.words[0])) === J(["Reading helps me relax."]), "only plain words are ever printed (a card with markup in it never reaches the page or the guide)"); }
  // room on the page: the budget lauWeek keeps (measured in Chromium 2026-12-25: 1,584 pages, every stage and week in the library's
  // and the 6th-grade notebook, the fullest leaves 87px)
  { const KS = new Function(NBSRC.slice(NBSRC.indexOf("  var LAU_KINDS = ["), NBSRC.indexOf("  function lauEsc(")) + "; return LAU_KINDS;")(), W = {}; KS.forEach(K => W[K.k] = K.w);
    let worst = 0, most = 0; for (let n = 1; n <= 11; n++) for (let wk = 1; wk <= 36; wk++) [0, 1].forEach(l => { const p = lib(upto(n, l), "week" + wk), js = jobs(p), ks = new Set(js.map(j => j.k)); const cost = js.reduce((t, j) => t + W[j.k], 0) + ks.size * 1.5 + (p.indexOf('class="lau-words"') >= 0 ? 2.5 : 0); worst = Math.max(worst, cost); most = Math.max(most, js.length); });
    ok(worst <= 30.001 && most <= 16 && KS.length === 38, "the page keeps to its size budget in every stage and week (room 30, 16 jobs at most)", [worst, most]); }
  // pages a day: the page is tagged as a weekly page with a plain name, so it takes its turn with the other unit pages
  ok(NBSRC.split("\n").filter(l => /NB_LAUPPER:/.test(l) && /nbTag\(ctx, lau(Lb|Theme)Page\([^;]*, "week", "Upper grammar"\)/.test(l)).length === 2, "both notebooks tag the page \"week\" with the plain name Upper grammar (pages a day reads the tag)");
  // every notebook with no such cards is the same as with the block and its lines taken out
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(OLD && !/\blau[A-Z]\w*\(|\bLAU_|\blauw\b/.test(OLDNB) && OLDNB.length < NBSRC.length && NBSRC.split("\n").filter(l => /NB_LAUPPER:/.test(l)).length === 3, "notebooks.js with the block and its three lines taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Taylor", grade: "4th grade", notebookType: "lib34" }], ["zed", LIB], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Upper Grammar Practice cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8) builds exactly as before");
  ok(["julian", "lucy", "ellis"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, upto(11))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return page(p.student) === "" && p.student.indexOf("lau-") < 0; }), "the Pre-K / K, 1st-grade and 4th-grade notebooks of their own have no Upper grammar page (not built for them)");
}

console.log("\n8. The fixture");
ok(!/LAUPPER|LAU_STAGES|_lauDecks|la_upper_path|lauRecord|Upper Grammar Practice/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/la_upper_out.js takes every LAUPPER change out of index.html");
ok(FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "a tree without the feature is returned as it is");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("la_upper_out.js") >= 0 && files.indexOf("la_upper_out.js") < files.indexOf("la_next_out.js"), "the control tests take it out, ahead of Next Steps (through test_fixtures/control_chain.js)", files.slice(0, 8)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

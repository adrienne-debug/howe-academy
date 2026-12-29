// 📘 LAU78 — Language Arts: Upper Steps goes on for 7th and 8th grade: Stages 12–17 on the same unit and decks, and the
// notebooks' Upper grammar page reading the new kinds of card.
// Adrienne 2026-12-28 (the go for the 7th–8th grade build: 7th–8th grade notebooks done the same way 3rd–4th and 5th–6th were,
// with anything missing at the lower levels built too; piece 5 of that day's check, "Grammar"), her word 2026-12-24 on overlaps
// ("merge these overlaps and make sure current families have credit for what they have done") and her rule 2026-12-18
// ("Everything that he's learning in his notebook should be tied to a unit, and the unit should be on … everything should be
// intertwined"). Made-up kids only. Run: node test_la_upper78.js
//   1. index.html: one LAU78 block right after LAUPPER, dated; the only change; no Firebase; no kid named
//   2. the unit: 17 stages, starterVer 2; every card of stages 1–11 as it was; 16 grammar words and 121 practice cards more
//   3. nothing is taught twice: the three catch-up words ARE Next Steps' cards; no practice sentence of either unit is reused
//   4. the backs, worked out here from the fronts
//   5. every other unit builds as before; the hook-up row and its plan are as before; no grade start is added here
//   6. a kid joins at stage 12 and at stage 15; a kid who has Next Steps' three words keeps them, none is made twice
//   7. a family that already has the unit gets the stages by ＋ Add the new stages (the plan, nothing written to a kid)
//   8. the notebooks: one NB_LAU78 block; every new practice card has a paper job; never an answer on the child's page;
//      a kid with none of the new cards prints exactly as before; the page keeps its size budget and fits the sheet
//   9. the fixture: test_fixtures/la_upper78_out.js (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/hs_usage_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // ✒️ HSUSAGE 2026-12-29 taken out: the usage class names some of these grammar words for its twin cards, and has its own test
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FIX = require("./test_fixtures/la_upper78_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const ID = "la_upper_path", NEXT = "la_next_path", TERMS = "Grammar", DECK = "Upper Grammar Practice", DOT = "\u2024";
const fnSrc = (src, n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const LBANK = new Function(HTML.slice(HTML.indexOf("const MAST_LINCOLN_BANK={"), HTML.indexOf("const MAST_ELLIS_BANK=")) + "; return MAST_LINCOLN_BANK;")();
// the app's unit code (STARTER_UNITS … END) over a made-up family, as test_la_upper.js boots it
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(n => fnSrc(src, n)).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: o.md || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, dry: !!o.dry };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", "LBANK", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    function laGrowRetired(){ return false; }
    let masteryKid="kida"; const MAST_BANK_MAP={lincoln:LBANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, MAST_VOCAB_DEFS, mastDefKeyOk, uaSpec, uaPlanAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, _ustStagesWithCards, _ustCards, _suUnitDiff, suPlan };`)(G, db, LBANK);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// LAU78_START", B = "// LAU78_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTERUP_START") && HTML.slice(0, HTML.indexOf(A)).endsWith("// LAUPPER_END\n"), "one LAU78 block, inside STARTER_UNITS, right after LAUPPER");
ok(/Adrienne 2026-12-28/.test(blk) && /2026-12-24/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § LAU78/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with her words and the notes pointer; no Firebase in the block; no 🔀");
ok(require("./test_fixtures/place78_out.js").out(HTML).replace(blk, "") === OLDHTML && OLDHTML.length < HTML.length,   // 🧭 PLACE78 (2026-12-28) asks about these stages by name in the grammar check: the fixture takes it out first
   "index.html: the block is the only change (no other line of the app)");
ok(!/julian|lucy|ellis|lincoln|caleb|taylor/i.test(blk) && !/la_unit|LASTARTER|gradeStart|la_upper_path/.test(blk), "the block names no kid, no grade start, and not the unit's id or the Language Arts card file");
{ const notes = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8"), nn = fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8");
  ok(/\n## LAU78\n/.test(notes) && notes.indexOf("\n## LAU78\n") > notes.indexOf("\n## LAUPPER\n") && /NB_LAU78/.test(nn), "NOTES_app_blocks.md has its section after LAUPPER's; the notebook notes name NB_LAU78"); }

console.log("\n2. The unit");
const w = boot(HTML), w0 = boot(OLDHTML), u = w.STARTER_UNITS[ID](), u0 = w0.STARTER_UNITS[ID]();
const NEWLABELS = ["Simple, compound and complex sentences", "Phrases and clauses", "The four kinds of sentence", "Verb moods", "The ellipsis: a pause or words left out", "Commas between describing words"];
ok(u.id === ID && u.starterVer === 2 && u0.starterVer === 1 && u.title === u0.title && u.emoji === u0.emoji && u.nbInsert === false, "the same unit, starterVer 1 → 2");
ok(u.stages.length === 17 && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]) && J(u.stages.slice(0, 11)) === J(u0.stages) && J(u.stages.slice(11).map(s => s.label)) === J(NEWLABELS) && w._ustStagesWithCards(u).length === 17, "17 stages: 1–11 as they were, then the catch-up and the five 7th–8th grade stages; every one with cards", u.stages.map(s => s.label));
const deckOf = {}, deck0 = {}; u.decks.forEach(d => deckOf[d.key] = d); u0.decks.forEach(d => deck0[d.key] = d);
ok(J(u.decks.map(d => d.key)) === J(u0.decks.map(d => d.key)) && u.decks.every(d => { const o = deck0[d.key]; return J(d.cards.slice(0, o.cards.length)) === J(o.cards) && J(Object.assign({}, d, { cards: 0 })) === J(Object.assign({}, o, { cards: 0 })); }), "the same four decks with the same settings; every card of stages 1–11 keeps its name, back, family, stage and order");
const terms = deckOf[TERMS].cards.slice(24), prac = deckOf[DECK].cards.slice(241), back = {}; prac.forEach(c => back[c.name] = c.def);
const perStage = n => u.decks.reduce((t, d) => t + d.cards.filter(c => c.stage === n).length, 0);
ok(terms.length === 16 && prac.length === 121 && J(["Punctuation", "Nouns & Pronouns"].map(k => deckOf[k].cards.length)) === J([8, 8]) && J([12, 13, 14, 15, 16, 17].map(perStage)) === J([19, 30, 19, 36, 19, 14]), "137 more cards: 16 grammar words and 121 practice cards; per stage 19, 30, 19, 36, 19, 14", [terms.length, prac.length, [12, 13, 14, 15, 16, 17].map(perStage)]);
ok(u.decks.every(d => d.cards.every((c, i) => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 17 && c.order === i + 1 && (!i || c.stage >= d.cards[i - 1].stage)) && new Set(d.cards.map(c => c.name)).size === d.cards.length), "every card has a name, a back, a family and a stage; in stage order; no name twice in a deck");
ok(prac.every(c => !/[.$#\[\]\/<>&"]/.test(c.name) && !/[<>&]/.test(c.def) && w.mastDefKeyOk(c.name)) && terms.every(c => !/[.$#\[\]\/<>&"]/.test(c.name) && w.mastDefKeyOk(c.name)), "new names legal as database keys (a period in a name is ․, an ellipsis three of them); no markup in a new name or back");
ok(J(Array.from(new Set(w._ustCards(u, 1).map(c => c._dk)))) === J([DECK]), "stage 1 still fills only the practice deck (the unit paths' rule)");
ok(/5th to 8th grade/.test(u.desc) && /verb moods/.test(u.desc) && /ellipsis/.test(u.desc) && /commas between describing words/.test(u.desc) && /Upper grammar page/.test(u.desc) && u.desc !== u0.desc, "the unit's words about itself name the new stages");
ok(J(w.STARTER_HOWTO) === J(w0.STARTER_HOWTO), "the How-to of both decks is as it was (the new cards are the same kinds of card)");

console.log("\n3. Nothing is taught twice");
const next = w.STARTER_UNITS[NEXT](), nextOf = {}; next.decks.forEach(d => nextOf[d.key] = d);
{ const three = terms.filter(c => c.stage === 12);
  ok(J(three.map(c => c.name)) === J(["simple sentence", "compound sentence", "complex sentence"]) && three.every(c => nextOf[TERMS].cards.some(x => x.name === c.name && x.def === c.def && x.stage === 6)), "the catch-up stage's three grammar words are Next Steps' own cards (same deck, same name, same back), so a child who has them has these", three);
  const rest12 = terms.filter(c => c.stage > 12);
  ok(rest12.length === 13 && rest12.every(c => w.MAST_VOCAB_DEFS[c.name] === undefined && !nextOf[TERMS].cards.some(x => x.name === c.name)) && !Object.keys(LBANK).some(k => (LBANK[k] || []).some(n => rest12.some(c => c.name === n))), "the other 13 grammar words are new: no built-in list and no other unit's Grammar deck has them", rest12.filter(c => w.MAST_VOCAB_DEFS[c.name] !== undefined).map(c => c.name));
  const strip = n => n.replace(/^[^:]+: /, ""), used = new Set(nextOf["Grammar Practice"].cards.map(c => strip(c.name))), mine = new Set(deck0[DECK].cards.map(c => c.name));
  ok(!prac.some(c => used.has(strip(c.name))) && !prac.some(c => mine.has(c.name)), "no sentence of Next Steps' Grammar Practice deck is used again, and no new card has the name of a card of stages 1–11", prac.filter(c => used.has(strip(c.name))).map(c => c.name));
  const clash = []; Object.keys(w.STARTER_UNITS).forEach(id => { if (id === ID) return; let o; try { o = w.STARTER_UNITS[id](); } catch (e) { return; } ((o && o.decks) || []).forEach(d => { if (!d || !deckOf[d.key]) return; (d.cards || []).forEach(c => { const m = deckOf[d.key].cards.find(x => x.name === c.name); if (m && c.def != null && m.def !== c.def) clash.push(id + ":" + d.key + ":" + c.name); }); }); });
  ok(!clash.length, "no other starter unit has a card of the same deck and name with a different back", clash);
  ok(!/synonym|antonym|simile|metaphor|idiom/i.test(prac.map(c => c.name + " " + c.def).join(" ")), "no synonym, antonym, simile, metaphor or idiom card (those are First Vocabulary's Word Skills deck)"); }

console.log("\n4. The backs, worked out from the fronts");
const rest = (c, p) => c.name.indexOf(p) === 0 ? c.name.slice(p.length).replace(/\u2024/g, ".") : null, kind = p => prac.filter(c => rest(c, p) != null);
const KINDS = ["Simple, compound or complex: ", "Join the two sentences: ", "Phrase or clause: ", "Adjective or adverb phrase: ", "Which kind of clause: ", "Find the adverb clause: ", "Which of the four kinds of sentence: ", "Join the three sentences: ", "Which word fits: ", "Which verb mood: ", "Same mood or a shift: ", "Same voice or a shift: ", "Fix the shift: ", "Pause or words left out: ", "Put an ellipsis at the pause: ", "Leave out the words in parentheses: ", "Comma between the describing words: ", "Add the comma: "];
ok(prac.every(c => KINDS.filter(p => c.name.indexOf(p) === 0).length === 1) && KINDS.every(p => kind(p).length >= 4), "every new practice card is one of 18 kinds, by the first words of its front (three of them kinds stages 1–11 already had); each has four cards or more");
{ const words = s => s.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean), bag = s => words(s).sort().join(" ");
  const PICK = [["Simple, compound or complex: ", ["Simple", "Compound", "Complex"]], ["Phrase or clause: ", ["Phrase", "Clause"]], ["Adjective or adverb phrase: ", ["Adjective phrase", "Adverb phrase"]], ["Which kind of clause: ", ["Adjective clause", "Adverb clause", "Noun clause"]], ["Which of the four kinds of sentence: ", ["Simple", "Compound", "Complex", "Compound-complex"]], ["Which verb mood: ", ["Indicative", "Imperative", "Interrogative", "Conditional", "Subjunctive"]], ["Same mood or a shift: ", ["Same mood", "A shift"]], ["Same voice or a shift: ", ["Same voice", "A shift"]], ["Pause or words left out: ", ["A pause", "Words left out"]], ["Comma between the describing words: ", ["Comma", "No comma"]]];
  const badPick = PICK.filter(([p, ch]) => { const cs = kind(p); return !(cs.every(c => ch.some(x => c.def === x || c.def.indexOf(x + ".") === 0)) && ch.every(x => cs.some(c => c.def === x || c.def.indexOf(x + ".") === 0))); }).map(x => x[0]);
  ok(!badPick.length, "pick-one cards (10 kinds): every back is one of the choices (some add why), and every choice is used", badPick);
  const ind = /(^|, (and|but|or|so) )/, cnt = (s) => { const dep = (s.match(/\b(when|because|although|after|before|until|if|while)\b/gi) || []).length, joins = (s.match(/, (and|but|or|so) /g) || []).length; return [joins + 1, dep]; };
  const kindOf = (s) => { const [i, d] = cnt(s); return i > 1 && d ? "Compound-complex" : i > 1 ? "Compound" : d ? "Complex" : "Simple"; };
  const k3 = kind("Simple, compound or complex: "), k4 = kind("Which of the four kinds of sentence: ");
  ok(k3.length === 8 && k4.length === 8 && k3.concat(k4).every(c => kindOf(rest(c, c.name.slice(0, c.name.indexOf(": ") + 2))) === c.def), "the kinds of sentence: the back is what the sentence's joining words make it (a comma and and / but / or / so = one more independent clause; when, because, although … = a dependent clause)", k3.concat(k4).filter(c => kindOf(rest(c, c.name.slice(0, c.name.indexOf(": ") + 2))) !== c.def).map(c => c.name));
  const pc = kind("Phrase or clause: "); ok(pc.length === 8 && pc.every(c => !/[A-Z.]/.test(rest(c, "Phrase or clause: "))), "Phrase or clause: a group of words, not a sentence (no capital, no period)");
  const par = [["Adjective or adverb phrase: ", 6], ["Which kind of clause: ", 6]]; ok(par.every(([p, n]) => kind(p).length === n && kind(p).every(c => (rest(c, p).match(/\([^()]+\)/g) || []).length === 1)), "a phrase's or a clause's job: each sentence marks one group of words with ( )");
  const ac = kind("Find the adverb clause: "); ok(ac.length === 5 && ac.every(c => rest(c, "Find the adverb clause: ").indexOf(c.def) >= 0 && /^(when|because|as|if|although)\b/i.test(c.def)), "Find the adverb clause: the back is words of the sentence, starting with its joining word");
  const jn = kind("Join the two sentences: "), j3 = kind("Join the three sentences: ");
  ok(jn.length === 8 && j3.length === 4 && jn.concat(j3).every(c => { const m = /^(.+) \(([^()]+)\)$/.exec(rest(c, c.name.slice(0, c.name.indexOf(": ") + 2))); return m && bag(c.def) === bag(m[1] + " " + m[2]) && c.def.split(". ").length === 1; }) && j3.every(c => kindOf(c.def) === "Compound-complex"), "Join the sentences: the back is the sentences' words plus the joining words, as one sentence; three sentences make a compound-complex one");
  const fits = kind("Which word fits: "); ok(fits.length === 12 && fits.every(c => { const m = /^(.+) \(([^()]+)\)$/.exec(rest(c, "Which word fits: ")); return m && /___/.test(m[1]) && m[2].split(", ").length === 2 && m[2].split(", ").indexOf(c.def) >= 0; }), "Which word fits (12): a sentence with a blank and two choices; the back is one of the choices");
  const sh = kind("Same mood or a shift: ").concat(kind("Same voice or a shift: ")).filter(c => /^A shift/.test(c.def)).map(c => strip2(c.name)), fx = kind("Fix the shift: ");
  function strip2(n) { return n.replace(/^[^:]+: /, ""); }
  ok(fx.length === 5 && sh.length === 5 && sh.every(s => fx.some(c => strip2(c.name) === s)) && fx.every(c => c.def !== rest(c, "Fix the shift: ") && prac.some(x => /^Same (mood|voice)$/.test(x.def) && strip2(x.name).replace(/\u2024/g, ".") === c.def)), "Fix the shift: every sentence marked a shift also has its fix card, and the fix is the sentence the same-mood or same-voice card shows");
  const el = kind("Pause or words left out: "); ok(el.length === 8 && el.every(c => (rest(c, "Pause or words left out: ").match(/ \.\.\. /g) || []).length === 1) && el.filter(c => c.def === "A pause").length === 4, "What the ellipsis shows: each sentence has one ellipsis, typed as three periods with a space each side; four of each answer");
  const ep = kind("Put an ellipsis at the pause: "); ok(ep.length === 5 && ep.every(c => rest(c, "Put an ellipsis at the pause: ").replace("(pause)", "...") === c.def), "An ellipsis at the pause: the back is the same sentence with ... where the front says (pause)");
  const ec = kind("Leave out the words in parentheses: "); ok(ec.length === 5 && ec.every(c => rest(c, "Leave out the words in parentheses: ").replace(/\([^()]+\)/, "...") === c.def), "An ellipsis for words left out: the back is the same sentence with ... in place of the words in ( )"); }

{ const cb = kind("Comma between the describing words: "), ac = kind("Add the comma: ");
  ok(cb.length === 8 && cb.every(c => { const f = rest(c, "Comma between the describing words: "), m = /^(.+) ___ (.+)$/.exec(f); return m && c.def.indexOf((/^Comma/.test(c.def) ? "You can say " : "You cannot say ") + m[1] + " and " + m[2] + ".") > 0; }) && cb.filter(c => /^Comma/.test(c.def)).length === 4, "Comma between the describing words: a blank between the two words; the back tries the word and between them; four of each answer");
  ok(ac.length === 5 && ac.every(c => { const f = rest(c, "Add the comma: "); return (c.def.match(/,/g) || []).length === 1 && c.def.replace(",", "") === f; }) && cb.filter(c => /^Comma/.test(c.def)).every(c => { const f = rest(c, "Comma between the describing words: ").replace(" ___ ", ", "); return ac.some(x => x.def.toLowerCase().indexOf(f.replace(/^an? /, "")) >= 0); }), "Add the comma (5 more): the back is the same sentence with one comma added"); }

console.log("\n5. Everything else is as before");
{ const keys = Object.keys(w.STARTER_UNITS), keys0 = Object.keys(w0.STARTER_UNITS);
  ok(J(keys) === J(keys0) && keys0.filter(k => k !== ID).every(k => { let a, b; try { a = J(w.STARTER_UNITS[k]()); b = J(w0.STARTER_UNITS[k]()); } catch (e) { return false; } return a === b; }), "the registry is in the same order and every other starter unit builds exactly as before");
  ok(J(u.flowAfter) === J(u0.flowAfter) && u.family === "language" && u.familyOrder === 0.7 && J(u.gradeStart) === J(u0.gradeStart) && J(Object.keys(u.gradeStart)) === J(["5", "6"]), "its place in the unit family, its step on the language unit path and its 5th and 6th grade starts are as they were; no 7th or 8th grade start is added here (the 7th–8th grade starts table has them)");
  const mkLn = () => LBANK.Grammar.slice(0, 10).map((n, i) => ({ id: "ln_g" + i, subject: "Grammar", prompt: n, status: "active", tier: "weekly", next_due: 200 + i }));
  const plan = (src) => { const x = boot(src, { md: { lincoln: mkLn(), lincoln_custom_items: [], lincoln_settings: { cat_modes: { Grammar: "flip" }, definitions: {} } } }); x.G.unitStudies[ID] = x.STARTER_UNITS[ID](); const P = x.uaPlanAttach(ID, "lincoln", 111); return [J(x.uaSpec(x.G.unitStudies[ID], "lincoln")), P.ok, J(P.sum), J(P.writes)]; };
  const p1 = plan(HTML), p0 = plan(OLDHTML);
  ok(p1[1] === true && p1[0] === p0[0] && p1[2] === p0[2] && p1[3] === p0[3], "the hook-up row and its plan (stage 1, 24 cards) are byte for byte as before: no new card is in it"); }

console.log("\n6. A kid joins");
const WR = /^(mastery\/kid[abz](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/la_upper_path\/(kidStage|enrolled)\/kid[abz])$/;
{ w.G.unitStudies[ID] = u; const md = w.G.masteryData;
  w.unitStageFormOpen(ID, "kida"); w.unitStageFormSet("stage", "12"); w.unitStageEnroll();
  ok(J((md.kida || []).filter(i => i.subject === TERMS).map(i => i.prompt)) === J(["simple sentence", "compound sentence"]) && J((md.kida || []).filter(i => i.subject === DECK).map(i => i.prompt)) === J(["Simple, compound or complex: The old bridge creaked" + DOT, "Simple, compound or complex: The old bridge creaked, but it held" + DOT]) && (md.kida || []).every(i => i.status === "introduction" && i.answer) && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "stage 12 (the catch-up): two grammar words and two practice cards start, each with its back; targeted writes only", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  w.G.writes.length = 0;
  w.unitStageFormOpen(ID, "kidb"); w.unitStageFormSet("stage", "15"); w.unitStageEnroll();
  ok(J((md.kidb || []).filter(i => i.subject === TERMS).map(i => i.prompt)) === J(["indicative mood", "imperative mood"]) && (md.kidb || []).filter(i => i.subject === DECK).every(i => /^Which verb mood: /.test(i.prompt)) && w.G.writes.every(x => WR.test(x[1])), "stage 15 (an 8th grader): the verb mood cards start; targeted writes only", (md.kidb || []).map(i => i.prompt));
  // a kid who learned the three words in Next Steps: the same card is never made twice
  md.kidz = ["simple sentence", "compound sentence", "complex sentence"].map((n, i) => ({ id: "z" + i, subject: TERMS, prompt: n, answer: nextOf[TERMS].cards.find(c => c.name === n).def, status: "active", tier: "monthly", next_due: 300 + i }));
  const z0 = J(md.kidz.slice()); w.G.writes.length = 0;
  w.unitStageFormOpen(ID, "kidz"); w.unitStageFormSet("stage", "12"); w.unitStageEnroll();
  const zt = md.kidz.filter(i => i.subject === TERMS);
  ok(zt.length === 3 && J(md.kidz.slice(0, 3)) === z0 && md.kidz.filter(i => i.subject === DECK).length === 2 && w.G.writes.every(x => WR.test(x[1])), "a kid who has Next Steps' three sentence words: they stay as they are (same progress, same due day), no second card is made, and the practice cards start", md.kidz.map(i => i.subject + ":" + i.prompt + ":" + i.status)); }

console.log("\n7. A family that already has the unit");
{ const copy = JSON.parse(J(u0)); copy.enrolled = { kidq: true }; copy.kidStage = { kidq: 11 };
  const R = w._suUnitDiff(copy, w.STARTER_UNITS[ID](copy));
  const paths = R.writes.map(x => x.path);
  ok(R.stages.length === 6 && R.cards === 137 && R.newCards.length === 137 && paths.every(p => /^unitStudies\/la_upper_path\/(stages|decks\/\d+\/cards)\/\d+$|^unitStudies\/la_upper_path\/(starterVer|desc)$/.test(p)), "＋ Add the new stages: the plan adds stages 12–17 and their 137 cards to the family's copy, each at a path of its own; no card, back or stage the copy has is written", [R.stages.length, R.cards, paths.filter(p => !/stages|cards/.test(p))]);
  const same = w._suUnitDiff(JSON.parse(J(u)), w.STARTER_UNITS[ID]()); ok(same.writes.filter(x => /stages|cards/.test(x.path)).length === 0, "a copy that has them is offered nothing more"); }

console.log("\n8. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_LAU78_START"), e = NBSRC.indexOf("  // NB_LAU78_END\n"), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_LAU78_START") && /Adrienne 2026-12-28/.test(nblk) && /2026-12-18/.test(nblk) && NBSRC.slice(0, a).endsWith("  // FIRSTFILL_END\n") && !FB.test(nblk) && NBSRC.replace(nblk + "  // NB_LAU78_END\n", "") === OLDNB, "notebooks.js: one NB_LAU78 block, dated, right after FIRSTFILL (whose Now you list it adds to); the only change");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const all = []; u.decks.forEach(d => d.cards.forEach(c => all.push({ subject: d.key, prompt: c.name, answer: c.def, stage: c.stage })));
  const upto = (n, learn) => all.filter(c => c.stage <= n).map(c => ({ subject: c.subject, prompt: c.prompt, answer: c.answer, status: (c.stage === n && learn !== 0) ? "introduction" : "active" }));
  const only = (n) => all.filter(c => c.stage === n).map(c => ({ subject: c.subject, prompt: c.prompt, answer: c.answer, status: "introduction" }));
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, pageTurns: null }, extra || {});
  const cutPage = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const ends = [h.indexOf('<div class="page-label">', i + 10), h.indexOf("\n\n", i), h.indexOf("</body>", i)].filter(x => x > 0); return h.slice(i, ends.length ? Math.min.apply(null, ends) : h.length); };
  const page = h => cutPage(h, "Upper grammar — Week");
  const txt = (s) => s.replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
  const jobs = (pg) => pg.split('<div class="lau-job"').slice(1).map(x => ({ k: /^ data-k="(\w+)"/.exec(x)[1], words: [...x.matchAll(/class="lau-w"[^>]*>((?:[^<]|<span style="display:inline-block[^>]*><\/span>)*)</g)].map(m => m[1].replace(/<span[^>]*><\/span>/g, "___")), picks: [...x.matchAll(/class="lau-p"[^>]*>([^<]*)</g)].map(m => m[1]), boxed: [...x.matchAll(/class="lau-b"[^>]*>([^<]*)</g)].map(m => m[1]) }));
  const L7 = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }, L8 = { kidName: "Sam", grade: "8th grade", notebookType: "lib78" }, L5 = { kidName: "Makenzie", grade: "5th grade", notebookType: "lib56" };
  const lib = (items, wk, L) => page(NB.generate("zed", ctx("zed", items, L || L7, wk)).student);
  const C = (name, s, ans) => ({ subject: DECK, prompt: name, answer: ans, status: s || "introduction" });
  // every new practice card, alone on a page, is a paper job that shows its sentence and never its back
  const bad = [], kindsSeen = new Set();
  prac.forEach(c => { const p = lib([C(c.name, "active", c.def)]), js = jobs(p); if (js.length !== 1) { bad.push("no job: " + c.name); return; } kindsSeen.add(js[0].k);
    const front = c.name.replace(/^[^:]+: /, "").replace(/\u2024/g, "."), shown = js[0].words[0] + (js[0].boxed.length ? " (" + js[0].boxed[0] + ")" : js[0].picks.length && /^Which word fits/.test(c.name) ? " (" + js[0].picks.join(", ") + ")" : "");
    if (shown !== front) bad.push("front: " + c.name + " → " + shown);
    const child = txt(p), long = c.def.length > 22 && c.def.indexOf(" ") > 0;
    if (long && front.indexOf(c.def) < 0 && child.indexOf(c.def) >= 0) bad.push("answer printed: " + c.name); });
  ok(!bad.length && kindsSeen.size === 18, "every one of the 121 new practice cards has a paper job (18 kinds) that prints the card's own sentence, and a written answer is never on the child's page", bad.slice(0, 6));
  { const KS = [...NBSRC.slice(a, e).matchAll(/\{ k: "(\w+)", re: [^\n]*?t: "(\w+)"[^\n]*?label: "([^"]+)"/g)].map(m => [m[1], m[2], m[3]]), own = {}; nblk.slice(nblk.indexOf("var LAU78_OWN = {"), nblk.indexOf("Object.keys(LAU78_OWN)")).replace(/\n\s+([a-z0-9]+): "([^"]+)"/g, (m, k, t) => { own[k] = t; return m; });
    ok(KS.length === 15 && KS.every(k => typeof own[k[0]] === "string" && own[k[0]].length > 30) && Object.keys(own).length === 15 && !/[<>]/.test(KS.map(k => k[2]).join("") + Object.keys(own).map(k => own[k]).join("")), "15 new kinds of job, each with plain directions and a ✍️ Now you line", KS.filter(k => !own[k[0]]));
    const p = lib(only(15).filter(c => c.subject === DECK).slice(0, 2)); ok(/class="ff-ask" data-k="mood"/.test(p) && p.indexOf("Write one sentence of your own as a command and one as a wish.") > 0, "a first-week page (two verb mood cards) gets its Now you line"); }
  { const p = lib([C("Which verb mood: Please pass the salt" + DOT, "active", "Imperative"), C("Which of the four kinds of sentence: Although it was late, nobody wanted to go home" + DOT, "active", "Complex")]), js = jobs(p);
    ok(js.length === 2 && J(js.find(j => j.k === "mood").picks) === J(["indicative", "imperative", "interrogative", "conditional", "subjunctive"]) && J(js.find(j => j.k === "four").picks) === J(["simple", "compound", "complex", "compound-complex"]), "a mood job shows all five moods to circle, a four-kinds job all four", js); }
  { const p = lib([C("Join the three sentences: I was tired" + DOT + " I finished my report" + DOT + " It was due today" + DOT + " (but, because)", "active", "I was tired, but I finished my report because it was due today."), C("Leave out the words in parentheses: The library (which opened in 1910) is the oldest building in town" + DOT, "active", "The library ... is the oldest building in town."), C("Pause or words left out: Um " + DOT + DOT + DOT + " can you say that again?", "active", "A pause")]), js = jobs(p);
    ok(js.length === 3 && J(js.find(j => j.k === "join3").boxed) === J(["but, because"]) && js.find(j => j.k === "ellicut").words[0] === "The library (which opened in 1910) is the oldest building in town." && js.find(j => j.k === "elli").words[0] === "Um ... can you say that again?" && p.indexOf("The library ... is") < 0, "a join job prints its joining words, a leave-out job its words in ( ), and an ellipsis prints as three periods", js); }
  { const p = lib(only(13)), tw = [...p.matchAll(/class="lau-t"[^>]*>([^<]*)</g)].map(m => m[1]); ok(J(tw) === J(["phrase", "clause", "prepositional phrase"]), "the new grammar words being learned are named in the words box", tw); }
  // the grown-up's answers
  { const g = NB.generate("zed", ctx("zed", only(16).filter(c => /^(Pause or words|Put an ellipsis)/.test(c.prompt)).slice(6, 10), L8)), line = (/Upper grammar — written work from the drill cards[^<]*/.exec(g.parent) || [""])[0]; ok(/Answers: 1 A pause · 2 Words left out · 3 I thought I heard something \.\.\. never mind\. · 4 And the winner is \.\.\. Team Blue!/.test(line) && txt(page(g.student)).indexOf("something ... never mind") < 0, "the parent guide lists the answers, an ellipsis printed as three periods", line.slice(0, 300));
    const ln = NB.generate("lincoln", ctx("lincoln", only(15))), pg = page(ln.student), ans = cutPage(ln.parent, "Upper grammar answers — Week");
    ok(pg && jobs(pg).length >= 6 && /<b>Answers:<\/b> 1 /.test(ans), "the 6th-grade notebook of its own prints the same jobs when its child reaches these stages, with its answers page", [jobs(pg).length, ans.slice(0, 120)]); }
  // a kid with none of the new cards prints exactly as before
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Tia", grade: "4th grade", notebookType: "lib34" }], ["zed", L5], ["zed", L7]];
  const sameAll = (items) => kids.filter(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, items, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, items, ex)); } catch (err) { q = "T" + err.message; } return J(p) !== J(q); }).map(x => x[0] + ":" + (x[1].notebookType || ""));
  ok(!sameAll(upto(11)).length && !sameAll(upto(5)).length && !sameAll([{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Grammar Practice", prompt: "Simple, compound or complex: The dog barked" + DOT, answer: "Simple", status: "active" }, { subject: "Grammar", prompt: "simple sentence", status: "introduction" }]).length, "with only cards of stages 1–11 (or none, or Next Steps' own look-alike cards) every notebook builds byte for byte as before: Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8", sameAll(upto(11)));
  // room on the page: the page's own budget, with the new kinds' weights
  { const W = {}; [...NBSRC.matchAll(/\{ k: "(\w+)", re: [^\n]*?w: ([\d.]+)/g)].forEach(m => W[m[1]] = Number(m[2]));
    let worst = 0, most = 0; const seen = new Set(); for (let n = 12; n <= 17; n++) for (let wk = 1; wk <= 36; wk++) [0, 1].forEach(l => { const p = lib(upto(n, l), "week" + wk), js = jobs(p), ks = new Set(js.map(j => j.k)); js.forEach(j => seen.add(j.k)); const cost = js.reduce((t, j) => t + W[j.k], 0) + ks.size * 1.5 + (p.indexOf('class="lau-words"') >= 0 ? 2.5 : 0); worst = Math.max(worst, cost); most = Math.max(most, js.length); });
    ok(worst <= 30.001 && most <= 16 && Object.keys(W).length >= 53, "the page keeps to its size budget in every new stage and week (room 30, 16 jobs at most)", [worst, most]);
    ok(seen.size === 53, "over a school year every kind of job comes up (53 kinds)", seen.size);
    const done = new Set(); for (let wk = 1; wk <= 36; wk++) jobs(lib(upto(17, 0), "week" + wk)).forEach(j => done.add(j.k));
    const done0 = new Set(); for (let wk = 1; wk <= 36; wk++) jobs(page(OLD.generate("zed", ctx("zed", upto(17, 0), L7, "week" + wk)).student)).forEach(j => done0.add(j.k));
    ok(done.size === 53 && done0.size < 40 && J(jobs(lib(upto(17, 0), "week9"))) === J(jobs(lib(upto(17, 0), "week9"))), "a child who has finished all 17 stages still meets every kind in a year: the learned cards' turn goes round the whole longer list (without the block's turn only the first " + done0.size + " kinds came up); the same week always prints the same", [done.size, done0.size]); }
  ok(NBSRC.split("\n").filter(l => /nbTag\(ctx, lau(Lb|Theme)Page\([^;]*, "week", "Upper grammar"\)/.test(l)).length === 2 && !/nbTag|lbPage\(|page-label/.test(nblk), "no new page and no new name: the page is still tagged \"week\", Upper grammar, so pages a day gives it the same turn");
}

console.log("\n9. The fixture");
ok(!/LAU78|Verb moods|compound-complex/.test(OLDHTML) && !/LAU78|ellicut|moodshift|coordadj/.test(OLDNB), "test_fixtures/la_upper78_out.js takes every LAU78 change out of index.html and notebooks.js");
ok(FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "a tree without the feature is returned as it is");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("la_upper78_out.js") >= 0 && files.indexOf("la_upper78_out.js") < files.indexOf("la_upper_out.js"), "the control tests take it out, ahead of LAUPPER (through test_fixtures/control_chain.js)", files.slice(0, 8)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

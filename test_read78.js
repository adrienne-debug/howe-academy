// 📖 READ78 — reading skills for 7th and 8th grade: six more stages on the END of the Story Words Path (23 foreshadowing,
// flashback and suspense, 24 irony, 25 symbols and allusions, 26 arguments and counterclaims, 27 weak reasoning, 28 book
// against film) and the Story words notebook page that follows them. Adrienne 2026-12-28, the go for the 7th–8th grade build
// (the same steps as 3rd–4th and 5th–6th, "let's get that rolling"; the list's piece 8); the rule of 2026-12-18 (everything
// in the notebook comes from a unit that is on and feeds the drill) and of 2026-12-24 ("make sure current families have
// credit for what they have done"). Made-up cards only. Run: node test_read78.js
//   1. index.html: one READ78 block, dated; the nine texts; 162 cards whose backs are their text's own answers
//   2. the path's record: six stages after the path's own; every card and stage that was there is the same, in the same place
//   3. a child who finishes Stage 22 goes on to Stage 23; a new 7th grader can join at Stage 23, an 8th grader at 26
//   4. a family that already has the unit: ＋ Add the new stages writes the record only — a kid keeps the stage and every card
//   5. the drill card: the text is on the front (a poem in its lines), the answer is not
//   6. the notebook: the Story words page asks these skills once the drill reaches them — only texts of skills reached, no
//      answer on the child's page, the answers in the guide; every notebook without a card of these stages builds exactly as
//      before
//   7. the fixture: test_fixtures/read78_out.js takes READ78 out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
const NBSRC = require("./test_fixtures/read_wait_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FIX = require("./test_fixtures/read78_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const lb = src.indexOf("const MAST_LINCOLN_BANK={"), LBANK = src.slice(lb, src.indexOf("\n};", lb) + 3);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function confirm(){ return true; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    ${LBANK}
    return { STARTER_UNITS, STARTER_HOWTO, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, suPlan, suPending, _ustStagesWithCards, LBANK: MAST_LINCOLN_BANK,
      form: () => unitStageForm, stwVis, stwText, r78: (typeof R78_TEXTS !== "undefined") ? { R78_TEXTS, R78_ASK, R78_STAGES, R78_HINT, R78_IRONY, R78_SYMBOL, R78_ALLUDE, R78_WEAK, R78_MEDIUM } : null };`)(G, db);
  w.G = G; return w;
}
const Q = t => "\u201C" + t + "\u201D";

console.log("\n1. index.html");
const A = "// READ78_START", B = "// READ78_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// READ56_END\n" + A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B + "// CLOCKPATH_START") > 0, "one READ78 block, right after the 5th–6th grade block (inside STARTER_UNITS)");
ok(/2026-12-28/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § READ78/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## READ78\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(OLDHTML + blk === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) + blk && OLDHTML.length + blk.length === HTML.length, "the block is the only change in index.html (no other line is touched)");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.story_words_path(), u0 = old.STARTER_UNITS.story_words_path(), K = w.r78, TX = K.R78_TEXTS;
const deck = u.decks[0], cards = deck.cards, N0 = u0.decks[0].cards.length, mine = cards.filter(c => c.stage >= 23), back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n);
const NUMS = [23, 24, 25, 26, 27, 28], SK = ["hint", "irony", "symbol", "argue", "weak", "film"];
const words = x => x.split(/\s+/).filter(t => t && !/^\/+$/.test(t)).length, flat = s => J(Object.keys(s).map(k => s[k])).replace(/"/g, "");
const poem = TX.find(s => s.st), play = TX.find(s => s.ls), pairs = TX.filter(s => s.parts), fields = s => Object.keys(s).filter(k => K.R78_ASK[k]);
ok(TX.length === 9 && J(TX.map(s => s.k)) === J(["story", "story", "play", "poem", "argue", "pair", "weak", "weak", "pair"]) && J(TX.map(s => s.sk)) === J(["hint", "irony", "irony", "symbol", "argue", "argue", "weak", "weak", "film"]) && new Set(TX.map(s => s.t)).size === 9 &&
  TX.every(s => s.t && s.e && s.x && !/[.$#\[\]\/]/.test(s.t) && !/[\u201C\u201D\u2018\u2019'<>&]/.test(flat(s))), "nine texts: two stories, a play, a poem, an argument, two letters, two with weak reasoning, a scene on page and screen; each belongs to one skill; plain words only (no quote marks, nothing a card name cannot hold in a title)");
{ const r56 = boot(OLDHTML), longest56 = 125;
  ok(TX.filter(s => !s.st).every(s => words(s.x) >= 140 && words(s.x) <= 190) && words(poem.x) > 80 && poem.st.length === 4 && TX.filter(s => !s.st).every(s => words(s.x) > longest56), "the longer texts: 140 to 190 words each (the 5th–6th ones stop at 125), and the poem has four stanzas", TX.map(s => words(s.x))); }
ok(poem.st.every(a => a.length === 4) && poem.x === poem.st.map(a => a.join(" / ")).join(" // ") && play.ls.length >= 9 && /^CAST: /.test(play.ls[0]) && /^SETTING: /.test(play.ls[1]) && play.x === play.ls.join(" ") &&
  pairs.length === 2 && pairs.every(s => s.parts.length === 2 && s.parts.every(p => p.h && words(p.x) >= 70) && s.x === s.parts.map(p => p.x).join(" ")), "the poem is kept in its lines, the play in its speeches, and each pair in its two named parts");
ok(TX.every(s => !/\b(foreshadow\w*|flashback|suspense|iron(y|ic)|symbol\w*|allusion|counterclaim|rebuttal|fallac\w+|bandwagon|slippery|circular|adaptation|claim|evidence)\b/i.test(s.x + (s.parts ? s.parts.map(p => p.h).join(" ") : ""))), "no text names the skill it is asked about");
{ const T = k => TX.find(s => s[k]), inX = (s, v) => s.x.indexOf(v) >= 0;
  ok(["concede", "turn"].every(k => inX(T(k), T(k)[k])) && inX(T("counter"), "Some people argue") && T("counter").x.indexOf("Some people argue") < T("counter").x.indexOf(T("concede").concede) && T("counter").x.indexOf(T("concede").concede) < T("counter").x.indexOf("However"),
    "the argument brings up the other side, grants it, then answers it, in that order, word for word");
  ok(["band", "attack", "either", "circ"].every(k => inX(T(k), T(k)[k])) && T("loaded").loaded.toLowerCase().split(", ").every(x => T("loaded").x.toLowerCase().indexOf(x) >= 0) && TX.filter(s => s.sk === "weak").every(s => s.sound), "each weak-reasoning text holds the sentences its cards name, word for word, and one part that is sound");
  const p = T("claim1"); ok(inX(p, p.claim1) && p.parts[0].x.indexOf(p.claim1) === 0 && /England/.test(p.parts[0].x) && /England/.test(p.parts[1].x) && /\bI agree\b/.test(p.parts[1].x), "the two letters: each opens with what it argues for, both speak of the same study, and the second grants a point");
  const f = T("same"); ok(/novel/.test(f.parts[0].h) && /film/.test(f.parts[1].h) && /thought of his mother/.test(f.parts[0].x) && /letter from his mother/.test(f.parts[1].x) && /alone/.test(f.parts[1].x), "page and screen: the novel tells a thought, the film notes show it and change who ties the knot"); }
{ const lad = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "read_and_answer.json"), "utf8")), titles = Object.keys(lad.passages).map(k => lad.passages[k].title);
  const olds = new Set(); u0.decks[0].cards.forEach(c => { const m = /\u201C([^\u201D]+)\u201D/.exec(c.name); if (m) olds.add(m[1]); });
  ok(olds.size === 36 && TX.every(s => !olds.has(s.t) && titles.indexOf(s.t) < 0), "no text shares a title with the path's other thirty-six or with a Read and answer passage", olds.size); }

console.log("\n2. The path's record");
ok(u.starterVer === 5 && u0.starterVer === 4 && u.id === "story_words_path" && u.title === u0.title && u.desc.indexOf(u0.desc) === 0 && /7th and 8th grade/.test(u.desc.slice(u0.desc.length)), "starterVer 4 → 5; the same unit, its description says the 7th and 8th grade skills are there");
ok(J(u.stages.slice(0, u0.stages.length)) === J(u0.stages) && J(u.stages.slice(u0.stages.length).map(s => s.n)) === J(NUMS), "six stages after the path's own (23 … 28); every stage that was there is what it was, in its place", u.stages.map(s => s.n));
ok(J(u.stages.slice(-6).map(s => s.label)) === J(["Foreshadowing, flashback and suspense", "Irony", "Symbols and allusions", "Arguments and counterclaims", "Weak reasoning", "Book against film"]), "the six skills, in order", u.stages.slice(-6).map(s => s.label));
ok(u.decks.length === 1 && deck.key === "Story Words" && J(Object.assign({}, deck, { cards: 0 })) === J(Object.assign({}, u0.decks[0], { cards: 0 })) && J(cards.slice(0, N0)) === J(u0.decks[0].cards) && N0 === 428, "the same one deck; the 428 cards that were there are the same, in the same places, with the same order numbers (credit is kept)", N0);
ok(mine.length === 162 && J(cards.slice(N0)) === J(mine) && mine.every((c, i) => c.order === N0 + 1 + i && (!i || c.stage >= mine[i - 1].stage)), "162 new cards, after them (order 429 …), in stage order", mine.length);
ok(J(NUMS.map(n => st(n).length)) === J([20, 27, 30, 28, 33, 24]), "cards per stage: 20, 27, 30, 28, 33, 24", NUMS.map(n => st(n).length));
ok(new Set(cards.map(c => c.name)).size === cards.length && mine.every(c => c.name && c.def && c.family && !/[.$#\[\]\/]/.test(c.name) && String(c.def).length <= 100 && !/undefined/.test(c.name + c.def)), "names unique and legal keys; every card has a back of one line");
ok(TX.every(s => fields(s).length >= 5 && fields(s).every(k => back[K.R78_ASK[k](s)] === s[k] && st(23 + SK.indexOf(s.sk)).some(c => c.name === K.R78_ASK[k](s)))) && mine.filter(c => /\u201C/.test(c.name)).length === TX.reduce((t, s) => t + fields(s).length, 0),
  "every text card's back is its text's own answer, in the stage of that text's skill; a card is written only for a text that has that answer");
const SORTS = [["Foreshadowing or flashback: ", "R78_HINT", 23, 6], ["Which kind of irony: ", "R78_IRONY", 24, 9], ["What does it often stand for: ", "R78_SYMBOL", 25, 8], ["Which old story does it point to: ", "R78_ALLUDE", 25, 8], ["Which weak reasoning: ", "R78_WEAK", 27, 8], ["Book, film or both: ", "R78_MEDIUM", 28, 6]];
const isSort = n => SORTS.some(x => n.indexOf(x[0]) === 0);
ok(NUMS.every(n => { const c = st(n), firstText = c.findIndex(x => /\u201C/.test(x.name) || isSort(x.name)); return firstText >= 8 && c.slice(0, firstText).every(x => !/\u201C/.test(x.name) && !isSort(x.name)); }), "in each stage the word cards come first (at least eight), then the cards to sort and the cards about a text");
ok(SORTS.every(([lead, list, n, len]) => { const c = st(n).filter(x => x.name.indexOf(lead) === 0); return c.length === len && J(c.map(x => [x.name.slice(lead.length), x.def])) === J(K[list]); }) &&
  [3, 3, 3].every((x, i) => K.R78_IRONY.filter(y => y[1] === ["Verbal", "Situational", "Dramatic"][i]).length === x) && K.R78_HINT.filter(x => x[1] === "Flashback").length === 3 && new Set(K.R78_WEAK.map(x => x[1])).size === 8 && K.R78_MEDIUM.filter(x => x[1] === "Both").length === 2,
  "the cards to sort are the six lists: irony three of each kind, hints three and three, eight kinds of weak reasoning, book, film or both two of each");
{ const names = st(27).filter(c => !/\u201C/.test(c.name) && !isSort(c.name)).map(c => c.name.toLowerCase());
  ok(K.R78_WEAK.every(x => names.some(n => n.indexOf(x[1].toLowerCase().replace(/ fallacy$/, "")) >= 0)), "every kind of weak reasoning to sort is one the stage's word cards teach", K.R78_WEAK.filter(x => !names.some(n => n.indexOf(x[1].toLowerCase()) >= 0)).map(x => x[1])); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "story_words_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "every other starter unit, the Add card's order and every How-to are unchanged");
{ const all = {}; Object.keys(w.STARTER_UNITS).forEach(k => { if (k === "story_words_path") return; let r; try { r = w.STARTER_UNITS[k](); } catch (e) { return; } (r.decks || []).forEach(d => (d.cards || []).forEach(c => { all[String(c.name).toLowerCase()] = k; })); });
  const twice = mine.filter(c => all[c.name.toLowerCase()]).map(c => c.name);
  ok(Object.keys(all).length > 5000 && twice.length === 0 && !/simile|metaphor|idiom|personification|hyperbole|synonym|antonym/i.test(J(mine)), "no new card has the name of a card in any other starter unit; similes, hyperbole and the other figures of speech are left to the vocabulary unit", twice);
  ok(["What is foreshadowing?", "What is a flashback?", "What is a claim?", "What is bias?"].every(n => u0.decks[0].cards.filter(c => c.name === n).length === 1 && mine.every(c => c.name !== n)), "foreshadowing, flashback, claim and bias keep the one card each they already had (Stages 16 and 20)"); }

console.log("\n3. A child moves on from Stage 22; a 7th grader joins at Stage 23, an 8th grader at Stage 26");
const WR = /^(mastery\/kid[abc](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/story_words_path\/(kidStage|enrolled)\/kid[abc])$/;
{ w.G.unitStudies.story_words_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("story_words_path", "kida"); w.unitStageFormSet("stage", "22"); w.unitStageEnroll();
  const it = k => (md[k] || []).filter(i => i.subject === "Story Words");
  ok(u.kidStage.kida.stage === 22 && it("kida").length > 0 && it("kida").every(i => u0.decks[0].cards.some(c => c.name === i.prompt)), "a child on Stage 22 has only cards the path already had");
  const walk = [];
  for (let k = 0; k < 6; k++) { md.kida.forEach(i => { i.status = "active"; }); const s = w.unitStageStatus(u, "kida"); walk.push([s.stage, s.next && s.next.n]); w.unitStageMoveUp("story_words_path", "kida"); }
  md.kida.forEach(i => { i.status = "active"; });
  ok(J(walk) === J([[22, 23], [23, 24], [24, 25], [25, 26], [26, 27], [27, 28]]) && u.kidStage.kida.stage === 28 && !w.unitStageStatus(u, "kida").next, "➡ goes 22 → 23 → … → 28 by stage number, and Stage 28 is the last", walk);
  ok(it("kida").some(i => i.prompt === "What is a film adaptation?") && w.G.writes.every(x => WR.test(x[1])), "targeted writes only, all the way up", w.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  w.unitStageFormOpen("story_words_path", "kidb"); w.unitStageFormSet("stage", "23"); w.unitStageEnroll();
  w.unitStageFormOpen("story_words_path", "kidc"); w.unitStageFormSet("stage", "26"); w.unitStageEnroll();
  ok(u.kidStage.kidb.stage === 23 && J(it("kidb").map(i => i.prompt)) === J(st(23).slice(0, 2).map(c => c.name)) && u.kidStage.kidc.stage === 26 && J(it("kidc").map(i => i.prompt)) === J(["What is a counterclaim?", "What is a rebuttal?"]) && it("kidb").concat(it("kidc")).every(i => i.status === "introduction" && i.answer),
    "a new 7th grader started on Stage 23 and an 8th grader on Stage 26: the first two words of that stage start learning, each with its back", [it("kidb").map(i => i.prompt), it("kidc").map(i => i.prompt)]);
  ok(w.G.writes.every(x => WR.test(x[1])), "targeted writes only for them too");
}

console.log("\n4. A family that already has the unit");
{ const o = boot(HTML), copy = JSON.parse(J(u0)); copy.kidStage = { lincoln: { stage: 20, knows: "", subject: "", map: "", ts: 5 } }; copy.enrolled = { lincoln: true };
  o.G.unitStudies.story_words_path = copy;
  const had = u0.decks[0].cards.filter(c => c.stage >= 16 && c.stage <= 20);
  o.G.masteryData.lincoln = had.map((c, i) => ({ id: "ln_" + i, subject: "Story Words", prompt: c.name, answer: c.def, status: i < had.length - 2 ? "active" : "introduction" }));
  o.G.masteryData.lincoln_custom_items = had.map(c => ({ cat: "Story Words", name: c.name }));
  const before = J(o.unitStageStatus(copy, "lincoln")), md0 = J(o.G.masteryData);
  ok(J(o.suPending(copy)) === J({ cards: 162, stages: 6, settings: 0 }), "the unit's card shows ＋ Add the new stages: 162 cards, 6 stages", o.suPending(copy));
  const P = o.suPlan("story_words_path", 1);
  ok(P.ok && P.writes.length === 169 && P.writes.every(x => /^unitStudies\/story_words_path\/(decks\/0\/cards\/\d+|stages\/\d+|starterVer)$/.test(x.path)), "Mom's tap writes the record only: 162 cards, 6 stages, the version (169 writes) — nothing under mastery/, no kid's stage", P.writes.length);
  ok(J(P.writes.filter(x => /cards\//.test(x.path)).map(x => +x.path.split("/").pop())) === J(mine.map((c, i) => N0 + i)) && J(P.writes.filter(x => /stages\//.test(x.path)).map(x => +x.path.split("/").pop())) === J(NUMS.map((n, i) => u0.stages.length + i)), "the cards go in after the 428, the stages after the 26: nothing that is there is moved or written over");
  ok(P.sum.kids.length === 1 && J(P.sum.kids[0].added) === "{}" && P.sum.kids[0].stage === 20, "a child on Stage 20 is given none of them", P.sum.kids);
  P.writes.forEach(x => { const ks = x.path.split("/").slice(2); let t = copy; ks.slice(0, -1).forEach(k => { t = t[k]; }); t[ks[ks.length - 1]] = x.value; });
  ok(J(o.unitStageStatus(copy, "lincoln")) === before && J(copy.kidStage.lincoln) === J({ stage: 20, knows: "", subject: "", map: "", ts: 5 }) && J(o.G.masteryData) === md0 && o.unitStageStatus(copy, "lincoln").next.n === 21, "after the tap the child is on Stage 20 with the same cards and the same count, and ➡ still goes to Stage 21");
  ok(o.suPending(copy) === null, "the copy is current");
}

console.log("\n5. The drill card");
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tcards = mine.filter(c => /\u201C/.test(c.name));
{ const front = s => txt(s.e + " " + s.t + " " + (s.st ? s.st.map(a => a.join(" ")).join(" ") : s.ls ? s.ls.join(" ") : s.parts ? s.parts.map(p => p.h + " " + p.x).join(" ") : s.x));
  ok(tcards.length === 53 && tcards.every(c => { const s = w.stwText(c.name); return s && TX.indexOf(s) >= 0 && txt(w.stwVis(c.name)) === front(s); }), "a text card's front is its text only: the picture, the title and the words", [tcards.length, txt(w.stwVis(tcards[0].name)).slice(0, 80)]); }
{ const inText = /^Which (sentence|words?|line) |turns from the counterclaim|argue for in/;   // these answers are words of the text itself; nothing marks them
  const shown = tcards.filter(c => w.stwVis(c.name).indexOf(c.def) >= 0);
  ok(shown.every(c => inText.test(c.name)) && tcards.every(c => !/<(b|u|mark|strong|em)\b/.test(w.stwVis(c.name))), "the back is on the front only where the card asks for words of the text itself, and nothing in a text is marked", shown.filter(c => !inText.test(c.name)).map(c => c.name)); }
ok((w.stwVis(K.R78_ASK.sym(poem)).match(/<br>/g) || []).length === 12 && (w.stwVis(K.R78_ASK.aud(play)).match(/<div style="margin:0 0 3px">/g) || []).length === play.ls.length && pairs.every(s => w.stwVis(K.R78_ASK[fields(s)[0]](s)).indexOf(s.parts[1].h) > 0) && /font-size:14\.5px/.test(w.stwVis(K.R78_ASK.hint(TX[0]))), "the poem keeps its lines and stanzas, the play its speeches, a pair says who wrote each part; the print is 14.5px for these longer texts");
ok(u0.decks[0].cards.every(c => w.stwVis(c.name) === old.stwVis(c.name)) && w.stwText("Red") === null && w.stwText(null) === null && w.stwText("What is the symbol in " + Q("No Such Story") + "?") === null && txt(w.stwVis("What is irony?")) === "\u{1F4D6}", "the path's other cards draw exactly as before; a word card shows the open book");
ok(once(HTML, `if(!bigVis&&cat==="Story Words"&&typeof stwVis==="function") bigVis=stwVis(it.prompt)||"";`), "the drill's own lines are untouched (the same picture line draws them)");

console.log("\n6. The notebook");
{ const load = (src, types) => { const win = { haNbTypeOf: k => (types || {})[k] || "" }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_READ78_START"), e = NBSRC.indexOf("  // NB_READ78_END\n"), NBLK = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_READ78_START") && NBSRC.indexOf("  // NB_READ56_END\n\n  // NB_READ78_START") > 0 && /2026-12-28/.test(NBLK) && !FB.test(NBLK) && !/document\.|window\./.test(NBLK), "notebooks.js: one NB_READ78 block right after the 5th–6th grade block, dated, writes nothing, no DOM");
  ok(OLDNB === NBSRC.slice(0, a) + NBSRC.slice(e + "  // NB_READ78_END\n\n".length) && !/NB_READ78|R78_|\br78[A-Z]/.test(OLDNB), "the block is the only change in notebooks.js (no other line is touched)");
  const IN = new Function("var swWeek=function(){return null;},swBody=function(){return 'OLD';},swKey=function(){return [];},SW_SEC='',SW_HOW='',R56_BOX='';function swEsc(v){return String(v);}function cap(s){return s;}function rdkQ(){return '';}function rdkLine(){return '';}function rdkRow(){return '';}function rdkPills(){return '';}function r56Head(){return '';}function r56TextHtml(){return '';}\n" + NBLK + "\nreturn { R78_TEXTS: R78_TEXTS, R78_HINT: R78_HINT, R78_IRONY: R78_IRONY, R78_SYMBOL: R78_SYMBOL, R78_ALLUDE: R78_ALLUDE, R78_WEAK: R78_WEAK, R78_MEDIUM: R78_MEDIUM, R78_KINDS: R78_KINDS, R78_PQ: R78_PQ, R78_READ: R78_READ, R78_READQ: R78_READQ, r78KindOf: r78KindOf, r78Fields: r78Fields };")();
  ok(J(IN.R78_TEXTS) === J(TX) && ["R78_HINT", "R78_IRONY", "R78_SYMBOL", "R78_ALLUDE", "R78_WEAK", "R78_MEDIUM"].every(k => J(IN[k]) === J(K[k])), "the nine texts and the six sorting lists are the same in notebooks.js and index.html, word for word");
  ok(J(IN.R78_KINDS) === J(SK) && mine.every(c => IN.R78_KINDS.indexOf(IN.r78KindOf(c.name)) === c.stage - 23), "every card of Stages 23–28 is known for its own stage's skill by its name", mine.filter(c => IN.R78_KINDS.indexOf(IN.r78KindOf(c.name)) !== c.stage - 23).map(c => c.stage + " " + c.name + " → " + IN.r78KindOf(c.name)));
  ok(u0.decks[0].cards.every(c => IN.r78KindOf(c.name) === ""), "no card of the Pre-K/K stages or Stages 1–22 is taken for one of these", u0.decks[0].cards.filter(c => IN.r78KindOf(c.name)).map(c => c.name));
  ok(TX.every(s => J(IN.r78Fields(s)) === J(fields(s))) && Object.keys(IN.R78_PQ).length === Object.keys(K.R78_ASK).length && Object.keys(IN.R78_PQ).every(k => K.R78_ASK[k] && /[.?]$/.test(IN.R78_PQ[k])), "the page asks a text exactly what its drill cards ask (the same words on the text, one ask each)");
  ok(Object.keys(IN.R78_READ).every(k => IN.R78_READ[k].every(x => IN.R78_READQ[x] && SK.indexOf(x) >= 0)), "a Read and answer passage is asked only skills of these stages");
  const TYPES = { cy: "lib78", bo: "lib56", ben: "lib34" }, NB = load(NBSRC, TYPES), OLD = load(OLDNB, TYPES);
  const T = { reading: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/read_and_answer.json"), "utf8")), number: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/number_thinking.json"), "utf8")), reasoning: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/reasoning.json"), "utf8")) };
  const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
  const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
  const tasksFor = kid => [].concat.apply([], Object.keys(DATES).map(d => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
  const LV = { g78: { reading: "g78", number: "g7", reasoning: "g7" } };
  const ladFor = (N, lv) => { const L = N.ladders, o = {}; Object.keys(T).forEach(k => { const s = { on: true, lv: (LV[lv] || {})[k] || lv, lvFrom: "saved", opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, s, { ready: true, next: L.next(L.track(k, T[k]), s, 16, L.perWeek[k]) }); }); return o; };
  const GR = { cy: "7th Grade", bo: "6th Grade", ben: "4th Grade", lucy: "1st Grade" };
  const ctx = (N, kid, items, lv, wk, more) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: GR[kid], weekNum: wk || "week17", weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: items, units: [], ladders: lv ? ladFor(N, lv) : null }, more || {});
  const gen = (N, kid, items, lv, wk, more) => N.generate(kid, ctx(N, kid, items, lv, wk, more));
  const all = o => Object.keys(o).map(k => typeof o[k] === "string" ? o[k] : "").join("\n<<>>\n");
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + (label || "Story Words — Week")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const C = (p, s) => ({ subject: "Story Words", prompt: p, status: s || "active" });
  const lower = u0.decks[0].cards.filter(c => c.stage >= 1);
  const upTo = (n, from) => cards.filter(c => c.stage >= (from || 23) && c.stage <= n).map(c => C(c.name, c.stage === n ? "introduction" : "active"));
  const done = n => upTo(n).map(c => Object.assign({}, c, { status: "active" }));
  const other = [{ subject: "Sight Words", prompt: "the", status: "active" }];
  const chips = pg => { const m = /My reading words<\/span>(.*?)<\/div>/.exec(pg); return m ? txt(m[1].replace(/<\/span>/g, "|")).split("|").map(x => x.trim()).filter(Boolean) : null; };
  const textsOf = pg => TX.filter(s => pg.indexOf(">" + s.t + "</div>") >= 0);
  const WORDS = ["Foreshadowing and suspense", "Irony", "Symbols and allusions", "Arguments and counterclaims", "Weak reasoning", "Book against film"];
  const boxOf = pg => (/class="(?:rdk-book |r78-sort )(r78-[a-z]+)"/.exec(pg) || [])[1];
  const top = pg => pg.split(/class="(?:rdk-book |r78-sort )r78-/)[0];
  const labels = h => (h.match(/<div class="page-label">[^<]*/g) || []);
  const bare = (items, more) => Object.assign({ nbKidName: "lincoln", weekNum: "week17", weekDates: "December 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, extraPages: {} }, more || {});
  // (a) nothing changes without a card of these stages
  { const cases = [["cy", [], "g78"], ["cy", other, "g78"], ["cy", lower.map(c => C(c.name)), "g78"], ["cy", lower.map(c => C(c.name)), null, "week3"], ["bo", lower.map(c => C(c.name, c.stage === 22 ? "introduction" : "active")), "g6"], ["ben", lower.filter(c => c.stage <= 13).map(c => C(c.name)), "g4"], ["lucy", lower.filter(c => c.stage <= 4).map(c => C(c.name)), "g1"], ["lucy", [], null]];
    const diff = cases.filter(([kid, items, lv, wk]) => all(gen(NB, kid, items, lv, wk)) !== all(gen(OLD, kid, items, lv, wk))).map(x => x[0] + " " + x[1].length);
    const ln = [[], lower.map(c => C(c.name))].filter(items => all(NB.generate("lincoln", bare(items))) !== all(OLD.generate("lincoln", bare(items)))).length;
    ok(diff.length === 0 && ln === 0, "without a card of Stages 23–28, every notebook (7th–8th, 5th–6th and 3rd–4th library, 1st-grade, 6th-grade) builds exactly as before, with and without earlier Story Words cards", [diff, ln]); }
  // (b) the page once the drill reaches these stages
  { const g0 = gen(OLD, "cy", lower.map(c => C(c.name)), "g78"), g = gen(NB, "cy", upTo(25), "g78"), pg = page(g.student);
    ok(pg && g.student.split('<div class="page-label">Story Words — Week').length === 2 && /class="sw-b rdk-b r56-b r78-b"/.test(pg), "the 📚 7th–8th notebook: one Story words page, now asking the 7th–8th skills");
    ok(J(labels(g.student)) === J(labels(g0.student)), "the same pages in the same order as with Stage 1–22 cards (the page keeps its place)");
    const s = textsOf(pg);
    ok(J(chips(pg)) === J(WORDS.slice(0, 3)) && s.length === 1 && s[0].sk === "symbol", "on Stage 25, being learned, it shows the three skills reached and the text of the newest one", [chips(pg), s.map(x => x.t)]);
    const asks = Object.keys(IN.R78_PQ).filter(k => s[0][k] && top(pg).indexOf(">" + IN.R78_PQ[k] + "<") > 0), kidAns = asks.map(k => s[0][k]).filter(x => s[0].x.indexOf(x) < 0 && x !== "The lamp");
    ok(asks.length >= 4 && kidAns.length >= 3 && kidAns.every(x => pg.indexOf(x) < 0), "it asks that text's own questions, and no answer is on the child's page", [asks, kidAns.filter(x => pg.indexOf(x) >= 0)]);
    const guide = all(g).replace(g.student, "");
    ok(guide.indexOf("“" + s[0].t + "” · ") > 0 && kidAns.every(x => guide.indexOf(x) > 0), "the answers are on the grown-up's page");
    const tg = gen(NB, "cy", upTo(25), null, "week1", { nbPageTags: true });
    ok(/<div class="page" data-nb-day="week" data-nb-name="Story words"/.test(page(tg.student)), "the page keeps the tag the pages-a-day turns know it by: Story words (week)"); }
  { const WK = [1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17, 19, 20, 22, 23];
    const per = NUMS.map((n, j) => { const sk = new Set(), newest = []; WK.slice(0, 6).forEach(wk => ["g78", null].forEach(lv => { const s = textsOf(page(gen(NB, "cy", upTo(n), lv, "week" + wk).student)); s.forEach(x => sk.add(SK.indexOf(x.sk))); newest.push(s.length === 1 && s[0].sk === SK[j]); })); return [[...sk], newest.every(Boolean)]; });
    ok(per.every(([sk, nw], j) => nw && sk.every(i => i <= j)), "at every stage, over many weeks with and without Read and answer: while a skill is being learned its own text is the one on the page, and never a text of a skill the drill has not reached", per.map(x => x[0]));
    const seenT = new Set(), boxes = new Set(); let same = true, one = true;
    WK.forEach(wk => ["g78", null].forEach(lv => { const p = page(gen(NB, "cy", done(28), lv, "week" + wk).student), s = textsOf(p); if (s.length !== 1) one = false; s.forEach(x => seenT.add(x.t)); boxes.add(boxOf(p)); if (p !== page(gen(NB, "cy", done(28), lv, "week" + wk).student)) same = false; }));
    ok(one && seenT.size === 9 && same, "a child who has learned the last stage gets one text a week, and all nine come up in turn; the same week always prints the same", [...seenT]);
    ok(["r78-hint", "r78-irony", "r78-symbol", "r78-weak", "r78-film", "r78-argue", "r78-book"].every(b => boxes.has(b)), "the last box takes turns: five kinds of lines to sort, a book and its film, an argument met this week, a book I am reading", [...boxes]); }
  { const g = gen(NB, "cy", upTo(24), null, "week1"), p = page(g.student), held = upTo(24).map(c => c.prompt), lines = K.R78_IRONY.filter(x => p.indexOf(">" + x[0][0].toUpperCase() + x[0].slice(1) + "<") > 0);
    ok(boxOf(p) === "r78-irony" && lines.length >= 3 && lines.every(x => held.indexOf("Which kind of irony: " + x[0]) >= 0) && lines.every(x => new RegExp(">" + x[1].toLowerCase() + "<").test(p)) && /Which kind of irony<\/span><span>1 [a-z]+, 2 [a-z]+, 3 [a-z]+/.test(all(g).replace(g.student, "")), "lines to sort: ones the child has the card for, the kinds given as words to choose from, which is which only on the grown-up's page");
    const few = page(gen(NB, "cy", st(24).slice(0, 4).map(c => C(c.name, "introduction")), null, "week1").student);
    ok(boxOf(few) === "r78-book" && textsOf(few).length === 1 && textsOf(few)[0].sk === "irony", "a child with only word cards so far: the first text of that skill, and the last box is about a book the child is reading");
    const al = page(gen(NB, "cy", done(25), null, "week16").student), names = K.R78_ALLUDE.map(x => x[1].split(",")[0]);
    ok(boxOf(al) === "r78-symbol" && /Which old story does each line point to/.test(al) && names.filter(x => al.indexOf(">" + x + "<") > 0).length >= 3 && K.R78_ALLUDE.every(x => al.indexOf(x[1]) < 0), "old stories to match: the names to choose from keep their capitals, and what each story is about stays off the page", boxOf(al)); }
  { const rd = [1, 2, 4, 5, 7, 8].map(wk => page(gen(NB, "cy", done(28), "g78", "week" + wk).student)).filter(p => /This week’s reading/.test(p));
    ok(rd.length >= 1 && rd.every(p => Object.keys(IN.R78_READQ).some(k => p.indexOf(">" + IN.R78_READQ[k] + "<") > 0)) && /Look back at the passage together/.test(all(gen(NB, "cy", done(28), "g78", "week1"))), "in a week with Read and answer pages the page asks one of these skills about those passages too, and the guide says how to check", rd.length); }
  { const both = lower.map(c => C(c.name)).concat(upTo(26)), back3 = page(gen(NB, "cy", both, "g78", "week3").student), fwd = page(gen(NB, "cy", both, "g78", "week4").student), alone = page(gen(NB, "cy", upTo(26), "g78", "week3").student);
    ok(/class="sw-b rdk-b r56-b"/.test(back3) && !/r78-b/.test(back3) && back3 === page(gen(OLD, "cy", lower.map(c => C(c.name)), "g78", "week3").student) && /r78-b/.test(fwd) && /r78-b/.test(alone), "every third week looks back: a child who also has earlier Story Words cards gets that page, built from those cards only; a child without them keeps the 7th–8th page"); }
  { const p = page(gen(NB, "cy", [C(K.R78_ASK.claim(TX[4]), "introduction"), C(K.R78_ASK.hint(TX[0])), C(K.R78_ASK.hint(TX[0]))], null, "week1").student);
    ok(textsOf(p).length === 1 && textsOf(p)[0] === TX[4] && J(chips(p)) === J(WORDS.slice(1, 4)), "a text being learned comes first; the same card twice is one card", textsOf(p).map(x => x.t)); }
  { const g = NB.generate("lincoln", bare(upTo(24))), g0 = NB.generate("lincoln", bare([])), pg = page(g.student);
    ok(pg && /r78-b/.test(pg) && g.student.split('<div class="page-label">Story Words — Week').length === 2 && J(labels(g.student).filter(x => !/Story Words/.test(x))) === J(labels(g0.student)) && !/var\(--lu-|undefined/.test(pg) && /--sw-dark:#[0-9a-f]{3,6}/i.test(pg), "the 6th-grade notebook follows too: one Story words page with these cards, in its own colours; every other page is where it was");
    const ans = page(g.parent, "Story Words answers");
    ok(ans && textsOf(pg).every(x => ans.indexOf("“" + x.t + "” · ") > 0), "its answers are a page of the Teaching Companion");
    const lu = page(gen(NB, "lucy", upTo(23), "g1").student);
    ok(/r78-b/.test(lu) && textsOf(lu)[0] === TX[0], "any child the drill takes this far gets the page, whatever the notebook"); }
  ok(load(OLDNB, TYPES) && typeof OLD.generate === "function", "notebooks.js with the block taken out still loads");
}

console.log("\n7. The fixture");
ok(!/READ78|R78_|_r78/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/read78_out.js takes every READ78 change out of both files");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("read78_out.js") >= 0 && files.indexOf("read78_out.js") < files.indexOf("read56_out.js"), "test_drill_pause.js takes it out (through test_fixtures/control_chain.js), before the path's older fixtures", files.slice(0, 12)); }
ok(require("./test_fixtures/read56_out.js").out(HTML).indexOf("READ78") < 0 && require("./test_fixtures/read56_out.js").nb(NBSRC).indexOf("NB_READ78") < 0, "read56_out.js runs it first, so the older tests of this path see the tree without it");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

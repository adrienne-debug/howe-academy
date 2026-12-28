// 📖 READSKILLS — reading skills for 3rd and 4th grade: nine more stages on the END of the Story Words Path (5 problem and
// solution, 6 character traits, 7 cause and effect, 8 lesson and theme, 9 point of view, 10 fact or opinion, 11 key details and
// summary, 12 nonfiction parts, 13 clues and inferences) and the Story words notebook page that follows them. Andrew 2026-12-24,
// on the 3rd–4th grade build list: "send out tons of sessions and get all the things built and done" (the list's piece 8), and
// the same day on overlaps: "make sure current families have credit for what they have done"; his rule 2026-12-18 (everything a
// kid learns in the notebook comes from a unit that is on and feeds the drill). Made-up cards only. Run: node test_read_skills.js
//   1. index.html: one READSKILLS block, dated; the ten texts; 139 cards whose backs are their text's own answers
//   2. the path's record: nine stages after the path's own; every card and stage that was there is the same, in the same place
//   3. a child who finishes Stage 4 goes on to Stage 5; a new 3rd grader can join at Stage 5; targeted writes only
//   4. a family that already has the unit: ＋ Add the new stages writes the record only — a kid keeps the stage and every card
//   5. the drill card: the text is on the front, the answer is not
//   6. the notebook: the Story words page asks these skills once the drill reaches them — only the skills reached, no answer on
//      the child's page, the answers in the guide; every notebook without a card of these stages builds exactly as before
//   7. the fixture: test_fixtures/read_skills_out.js takes READSKILLS out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
// 📖 READ56 (Stages 14–22 on the end of the same path, 2026-12-25, test_read56.js) is newer: this test checks the tree with it taken out
const R56FIX = require("./test_fixtures/read56_out.js");
const HTML = R56FIX.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
const NBSRC = R56FIX.nb(require("./test_fixtures/read_wait_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")));
const FIX = require("./test_fixtures/read_skills_out.js");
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
    return { STARTER_UNITS, STARTER_HOWTO, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, suPlan, suPending, _ustStagesWithCards,
      form: () => unitStageForm, stwVis, stwText, STW_TEXTS, stk: (typeof STK_TEXTS !== "undefined") ? STK_TEXTS : [], rsk: (typeof RSK_TEXTS !== "undefined") ? { RSK_TEXTS, RSK_ASK, RSK_BACK, RSK_STAGES } : null };`)(G, db);
  w.G = G; return w;
}
const Q = t => "\u201C" + t + "\u201D";

console.log("\n1. index.html");
const A = "// READSKILLS_START", B = "// READSKILLS_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// STORYTIME_END\n" + A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B + "// CLOCKPATH_START") > 0, "one READSKILLS block, right after the path's Pre-K/K block (inside STARTER_UNITS)");
ok(/2026-12-24/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § READSKILLS/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## READSKILLS/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(OLDHTML + blk === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) + blk && OLDHTML.length + blk.length === HTML.length, "the block is the only change in index.html (no other line is touched)");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.story_words_path(), u0 = old.STARTER_UNITS.story_words_path(), K = w.rsk, TX = K.RSK_TEXTS;
const deck = u.decks[0], cards = deck.cards, N0 = u0.decks[0].cards.length, mine = cards.filter(c => c.stage >= 5), back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n);
const made = TX.filter(s => s.made), facts = TX.filter(s => !s.made);
ok(TX.length === 10 && made.length === 6 && facts.length === 4 && new Set(TX.map(s => s.t)).size === 10 && TX.every(s => s.t && s.e && s.x && s.cq && s.cause && s.iq && s.inf && s.sum && !/[.$#\[\]\/]/.test(s.t + s.cq + s.iq) && !/[\u201C\u201D\u2018\u2019"'<>&]/.test(J(Object.keys(s).map(k => s[k])).replace(/"/g, ""))), "ten texts: six stories and four with true facts; plain words only (no quote marks or apostrophes anywhere)");
ok(TX.every(s => { const n = s.x.split(/\s+/).length, sen = s.x.split(/[.!?]\s*/).filter(Boolean).length; return n >= 45 && n <= 70 && sen >= 5 && sen <= 6; }), "each text is five or six sentences, 45 to 70 words (the path's first ten are three sentences)", TX.map(s => s.x.split(/\s+/).length));
ok(made.filter(s => s.pov === "first").length === 3 && made.filter(s => s.pov === "third").length === 3 && made.every(s => (s.pov === "first") === /\bI\b/.test(s.x) && (s.pov === "first") === !!s.teller && s.prob && s.sol && s.who && s.trait && s.how && s.lesson && s.themes.length === 3 && s.themes.map(x => x.toLowerCase()).indexOf(s.theme.toLowerCase()) >= 0), "three stories are told by a character with I, three by a narrator outside; each has a problem, a solution, a trait with its proof, a lesson and a theme among three to pick from");
ok(facts.every(s => s.x.split(s.op + ".").length === 2 && /\b(cutest|best|most exciting|most wonderful)\b/.test(s.op) && s.x.indexOf(s.fact) >= 0 && s.op.indexOf(s.fact) < 0 && !s.prob && !s.pov), "each text with true facts has ONE opinion sentence in it, word for word, and its key detail is one of its other sentences");
ok(TX.every(s => !/\b(problem|solution|lesson|theme|opinion|fact|narrator|because of this)\b/i.test(s.x)), "no text names the skill it is asked about");
ok(TX.every(s => w.STW_TEXTS.concat(w.stk).every(o => o.t !== s.t)), "no text shares a title with the path's other sixteen");
{ const lad = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "read_and_answer.json"), "utf8")), titles = Object.keys(lad.passages).map(k => lad.passages[k].title);
  ok(TX.every(s => titles.indexOf(s.t) < 0), "…or with a Read and answer passage"); }

console.log("\n2. The path's record");
const NUMS = [5, 6, 7, 8, 9, 10, 11, 12, 13];
ok(u.starterVer === 3 && u0.starterVer === 2 && u.id === "story_words_path" && u.title === u0.title && u.desc.indexOf(u0.desc) === 0 && /3rd and 4th grade/.test(u.desc.slice(u0.desc.length)), "starterVer 2 → 3; the same unit, its description says the 3rd and 4th grade skills are there");
ok(J(u.stages.slice(0, u0.stages.length)) === J(u0.stages) && J(u.stages.slice(u0.stages.length).map(s => s.n)) === J(NUMS), "nine stages after the path's own (5 … 13); every stage that was there is what it was, in its place", u.stages.map(s => s.n));
ok(J(u.stages.slice(-9).map(s => s.label)) === J(["Problem and solution", "Character traits", "Cause and effect", "Lesson and theme", "Point of view", "Fact or opinion", "Key details and summary", "Nonfiction parts", "Clues and inferences"]), "problem and solution · character traits · cause and effect · lesson and theme · point of view · fact or opinion · key details and summary · nonfiction parts · clues and inferences");
ok(u.decks.length === 1 && deck.key === "Story Words" && J(Object.assign({}, deck, { cards: 0 })) === J(Object.assign({}, u0.decks[0], { cards: 0 })) && J(cards.slice(0, N0)) === J(u0.decks[0].cards) && N0 === 83, "the same one deck; the 83 cards that were there are the same, in the same places, with the same order numbers (credit is kept)");
ok(mine.length === 139 && J(cards.slice(N0)) === J(mine) && mine.every((c, i) => c.order === N0 + 1 + i && (!i || c.stage >= mine[i - 1].stage)), "139 new cards, after them (order 84 …), in stage order");
ok(J(NUMS.map(n => st(n).length)) === J([17, 11, 14, 16, 17, 20, 18, 13, 13]), "cards per stage: 17, 11, 14, 16, 17, 20, 18, 13, 13", NUMS.map(n => st(n).length));
ok(new Set(cards.map(c => c.name)).size === cards.length && mine.every(c => c.name && c.def && c.family && !/[.$#\[\]\/]/.test(c.name) && String(c.def).length <= 100), "names unique and legal keys; every card has a back of one line");
ok(made.every(s => back[K.RSK_ASK.prob(s)] === s.prob && back[K.RSK_ASK.sol(s)] === s.sol && back[K.RSK_ASK.trait(s)] === s.trait + ": " + s.how && back[K.RSK_ASK.lesson(s)] === s.lesson && back[K.RSK_ASK.theme(s)] === s.theme && back[K.RSK_ASK.teller(s)] === (s.teller || "A narrator outside the story") && back[K.RSK_ASK.pov(s)] === (s.pov === "first" ? "First person" : "Third person")) &&
  facts.every(s => back[K.RSK_ASK.op(s)] === s.op && back[K.RSK_ASK.fact(s)] === s.fact && back[K.RSK_ASK.prob(s)] === undefined && back[K.RSK_ASK.pov(s)] === undefined) && made.every(s => back[K.RSK_ASK.op(s)] === undefined) &&
  TX.every(s => back[K.RSK_ASK.cause(s)] === s.cause && back[K.RSK_ASK.sum(s)] === s.sum && back[K.RSK_ASK.inf(s)] === s.inf), "every text card's back is its text's own answer; a story has no opinion card, true facts have no problem or teller card");
ok(NUMS.every(n => { const c = st(n), firstText = c.findIndex(x => /\u201C/.test(x.name) || /^Fact or opinion: /.test(x.name)); return firstText < 0 || (firstText >= 3 && c.slice(0, firstText).every(x => !/\u201C/.test(x.name))); }) && st(12).every(c => !/\u201C/.test(c.name)), "in each stage the word cards come first (at least three), then the cards about a text");
{ const fo = st(10).filter(c => /^Fact or opinion: /.test(c.name)); ok(fo.length === 12 && fo.filter(c => c.def === "Fact").length === 6 && fo.filter(c => c.def === "Opinion").length === 6 && fo.every(c => c.def === "Fact" || /best|terrible|should|better|more fun|prettiest/.test(c.name)), "fact or opinion: twelve sentences to sort, six of each; every opinion has a clue word in it"); }
{ const i5 = st(5).map(c => c.name), s0 = made[0]; ok(i5.indexOf(K.RSK_ASK.sol(s0)) === i5.indexOf(K.RSK_ASK.prob(s0)) + 1 && st(9).map(c => c.name).indexOf(K.RSK_ASK.pov(s0)) === st(9).map(c => c.name).indexOf(K.RSK_ASK.teller(s0)) + 1, "a story's problem card comes right before its solution card; who tells it right before which person it is"); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "story_words_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "every other starter unit, the Add card's order and every How-to are unchanged");
// no other unit teaches these (Andrew 2026-12-24: share a card instead of writing it twice)
{ const all = {}; Object.keys(w.STARTER_UNITS).forEach(k => { if (k === "story_words_path") return; let r; try { r = w.STARTER_UNITS[k](); } catch (e) { return; } (r.decks || []).forEach(d => (d.cards || []).forEach(c => { all[String(c.name).toLowerCase()] = k; })); });
  const twice = mine.filter(c => all[c.name.toLowerCase()]).map(c => c.name);
  ok(twice.length === 0 && !/simile|metaphor|idiom|synonym|antonym/i.test(J(mine)), "no new card has the name of a card in any other starter unit; similes, metaphors, idioms, synonyms and antonyms are left to the vocabulary unit", twice); }

console.log("\n3. A child moves on from Stage 4, and a 3rd grader joins at Stage 5");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/story_words_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.story_words_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("story_words_path", "kida"); w.unitStageFormSet("stage", "4"); w.unitStageEnroll();
  const it = k => (md[k] || []).filter(i => i.subject === "Story Words");
  ok(u.kidStage.kida.stage === 4 && it("kida").length > 0 && it("kida").every(i => u0.decks[0].cards.some(c => c.name === i.prompt)), "a child on Stage 4 has only cards the path already had");
  const walk = [];
  for (let k = 0; k < 9; k++) { md.kida.forEach(i => { i.status = "active"; }); const s = w.unitStageStatus(u, "kida"); walk.push([s.stage, s.next && s.next.n]); w.unitStageMoveUp("story_words_path", "kida"); }
  ok(J(walk) === J([[4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]]) && u.kidStage.kida.stage === 13, "➡ goes 4 → 5 → … → 13 by stage number, with no step of its own", walk);
  ok(it("kida").some(i => i.prompt === "What is an inference?") && w.G.writes.every(x => WR.test(x[1])), "targeted writes only, all the way up", w.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  w.unitStageFormOpen("story_words_path", "kidb"); w.unitStageFormSet("stage", "5"); w.unitStageEnroll();
  ok(u.kidStage.kidb.stage === 5 && J(it("kidb").map(i => i.prompt)) === J(["What is the plot of a story?", "What are the three parts of a story?"]) && it("kidb").every(i => i.status === "introduction" && i.answer), "a new 3rd grader started on Stage 5: the first two word cards start learning, each with its back", it("kidb").map(i => i.prompt));
}

console.log("\n4. A family that already has the unit");
{ const o = boot(HTML), copy = JSON.parse(J(u0)); copy.kidStage = { lucy: { stage: 2, knows: "", subject: "", map: "", ts: 5 } }; copy.enrolled = { lucy: true };
  o.G.unitStudies.story_words_path = copy;
  const two = u0.decks[0].cards.filter(c => c.stage >= 1 && c.stage <= 2);
  o.G.masteryData.lucy = two.map((c, i) => ({ id: "luc_" + i, subject: "Story Words", prompt: c.name, answer: c.def, status: i < two.length - 2 ? "active" : "introduction" }));
  o.G.masteryData.lucy_custom_items = two.map(c => ({ cat: "Story Words", name: c.name }));
  const before = J(o.unitStageStatus(copy, "lucy")), md0 = J(o.G.masteryData);
  ok(J(o.suPending(copy)) === J({ cards: 139, stages: 9, settings: 0 }), "the unit's card shows ＋ Add the new stages: 139 cards, 9 stages", o.suPending(copy));
  const P = o.suPlan("story_words_path", 1);
  ok(P.ok && P.writes.length === 149 && P.writes.every(x => /^unitStudies\/story_words_path\/(decks\/0\/cards\/\d+|stages\/\d+|starterVer)$/.test(x.path)), "Mom's tap writes the record only: 139 cards, 9 stages, the version (149 writes) — nothing under mastery/, no kid's stage", P.writes.map(x => x.path).filter(p => !/cards\//.test(p)));
  ok(J(P.writes.filter(x => /cards\//.test(x.path)).map(x => +x.path.split("/").pop())) === J(mine.map((c, i) => N0 + i)) && J(P.writes.filter(x => /stages\//.test(x.path)).map(x => +x.path.split("/").pop())) === J(NUMS.map((n, i) => u0.stages.length + i)), "the cards go in after the 83, the stages after the 8: nothing that is there is moved or written over");
  ok(P.sum.kids.length === 1 && J(P.sum.kids[0].added) === "{}" && P.sum.kids[0].stage === 2, "Lucy (on Stage 2) is given none of them", P.sum.kids);
  P.writes.forEach(x => { const ks = x.path.split("/").slice(2); let t = copy; ks.slice(0, -1).forEach(k => { t = t[k]; }); t[ks[ks.length - 1]] = x.value; });
  ok(J(o.unitStageStatus(copy, "lucy")) === before && J(copy.kidStage.lucy) === J({ stage: 2, knows: "", subject: "", map: "", ts: 5 }) && J(o.G.masteryData) === md0 && o.unitStageStatus(copy, "lucy").next.n === 3, "after the tap she is on Stage 2 with the same cards and the same count, and ➡ still goes to Stage 3");
  ok(o.suPending(copy) === null, "the copy is current");
  // a family whose copy is older still (before the Pre-K/K stages): one tap brings both
  const o1 = boot(HTML), u1 = boot(require("./test_fixtures/story_time_out.js").out(HTML)).STARTER_UNITS.story_words_path(), c1 = JSON.parse(J(u1)); o1.G.unitStudies.story_words_path = c1;
  ok(u1.starterVer === 1 && J(o1.suPending(c1)) === J({ cards: 175, stages: 13, settings: 0 }), "a copy from before the Pre-K/K stages gets both sets by the same tap (175 cards, 13 stages)", o1.suPending(c1));
}

console.log("\n5. The drill card");
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tcards = mine.filter(c => /\u201C/.test(c.name));
ok(tcards.length === 80 && tcards.every(c => { const s = w.stwText(c.name), f = txt(w.stwVis(c.name)); return s && TX.indexOf(s) >= 0 && (f === s.e + " " + s.t + " " + s.x || f === s.e + s.t + " " + s.x); }), "a text card's front is its text only: the picture, the title and the words", [tcards.length, txt(w.stwVis(tcards[0].name))]);
ok(tcards.filter(c => !/is an opinion\?$|key detail in /.test(c.name)).every(c => w.stwVis(c.name).indexOf(c.def) < 0 && w.stwVis(c.name).indexOf(c.def.split(": ")[0] + ":") < 0) && tcards.every(c => !/<(b|u|mark|strong|em)\b/.test(w.stwVis(c.name))), "the back is nowhere on the front (an opinion or key detail card's answer is one of the text's sentences, and nothing marks which)");
ok(tcards.every(c => /font-size:18px;line-height:1\.4;font-weight:600/.test(w.stwVis(c.name)) && !/font-size:22px;line-height:1\.45/.test(w.stwVis(c.name))), "these longer texts are set a little smaller on the big card");
ok(u0.decks[0].cards.every(c => w.stwVis(c.name) === old.stwVis(c.name)) && w.stwText("Red") === null && w.stwText(null) === null && w.stwText("What is the problem in " + Q("No Such Story") + "?") === null && txt(w.stwVis("What is a fact?")) === "\u{1F4D6}", "the path's other cards draw exactly as before; a word card shows the open book");
ok(once(HTML, `if(!bigVis&&cat==="Story Words"&&typeof stwVis==="function") bigVis=stwVis(it.prompt)||"";`), "the drill's own lines are untouched (the same picture line draws them)");

console.log("\n6. The notebook");
{ const load = (src, types) => { const win = { haNbTypeOf: k => (types || {})[k] || "" }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_READSKILLS_START"), e = NBSRC.indexOf("  // NB_READSKILLS_END\n"), NBLK = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_READSKILLS_START") && NBSRC.indexOf("  // NB_STORYTIME_END\n\n  // NB_READSKILLS_START") > 0 && /2026-12-24/.test(NBLK) && !FB.test(NBLK) && !/document\.|window\./.test(NBLK), "notebooks.js: one NB_READSKILLS block right after the Story time block, dated, writes nothing, no DOM");
  ok(OLDNB === NBSRC.slice(0, a) + NBSRC.slice(e + "  // NB_READSKILLS_END\n\n".length), "the block is the only change in notebooks.js (it wraps swWeek, swBody and swKey; no other line is touched)");
  const IN = new Function("var swWeek=function(){return null;},swBody=function(){return 'OLD';},swKey=function(){return [];},SW_SEC='';function swEsc(v){return String(v);}function cap(s){return s;}\n" + NBLK + "\nreturn { RDK_TEXTS: RDK_TEXTS, RDK_KINDS: RDK_KINDS, rdkKindOf: rdkKindOf, rdkWeek: rdkWeek, rdkFits: rdkFits };")();
  ok(J(IN.RDK_TEXTS) === J(TX), "the ten texts are the same in notebooks.js and index.html, word for word");
  ok(IN.RDK_KINDS.length === 9 && mine.every(c => IN.RDK_KINDS.indexOf(IN.rdkKindOf(c.name)) === c.stage - 5), "every card of Stages 5–13 is known for its own stage's skill by its name", mine.filter(c => IN.RDK_KINDS.indexOf(IN.rdkKindOf(c.name)) !== c.stage - 5).map(c => c.stage + " " + c.name + " → " + IN.rdkKindOf(c.name)));
  ok(u0.decks[0].cards.every(c => IN.rdkKindOf(c.name) === ""), "no card of the Pre-K/K stages or Stages 1–4 is taken for one of these", u0.decks[0].cards.filter(c => IN.rdkKindOf(c.name)).map(c => c.name));
  const TYPES = { cy: "lib34", ben: "lib12" }, NB = load(NBSRC, TYPES), OLD = load(OLDNB, TYPES);
  const T = { reading: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/read_and_answer.json"), "utf8")), number: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/number_thinking.json"), "utf8")), reasoning: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/reasoning.json"), "utf8")) };
  const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
  const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
  const tasksFor = kid => [].concat.apply([], Object.keys(DATES).map(d => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
  const ladFor = (N, lv) => { const L = N.ladders, o = {}; Object.keys(T).forEach(k => { const s = { on: true, lv: lv, lvFrom: "saved", opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, s, { ready: true, next: L.next(L.track(k, T[k]), s, 16, L.perWeek[k]) }); }); return o; };
  const GR = { cy: "3rd Grade", ben: "2nd Grade", lucy: "1st Grade" };
  const ctx = (N, kid, items, lv, wk) => ({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: GR[kid], weekNum: wk || "week16", weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: items, units: [], ladders: lv ? ladFor(N, lv) : null });
  const gen = (N, kid, items, lv, wk) => N.generate(kid, ctx(N, kid, items, lv, wk));
  const all = o => Object.keys(o).map(k => typeof o[k] === "string" ? o[k] : "").join("\n<<>>\n");
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + (label || "Story Words — Week")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const C = (p, s) => ({ subject: "Story Words", prompt: p, status: s || "active" });
  const path14 = u0.decks[0].cards.filter(c => c.stage >= 1);
  const upTo = n => cards.filter(c => c.stage >= 1 && c.stage <= n).map(c => C(c.name, c.stage === n ? "introduction" : "active"));
  const other = [{ subject: "Sight Words", prompt: "the", status: "active" }];
  const chips = pg => { const m = /My reading words<\/span>(.*?)<\/div>/.exec(pg); return m ? txt(m[1].replace(/<\/span>/g, "|")).split("|").map(x => x.trim()).filter(Boolean) : null; };
  const textsOf = pg => TX.filter(s => pg.indexOf(">" + s.t + "</div>") >= 0 && pg.indexOf(s.x) >= 0);
  const WORDS = ["Problem and solution", "Character traits", "Cause and effect", "Lesson and theme", "Point of view", "Fact or opinion", "Summary", "Nonfiction parts", "Clues"];
  // which skills a page asks, from the words printed on it
  const ASKED = [["plot", /What is the problem\?/], ["trait", / like\?<|main character like\?/], ["cause", null], ["lesson", /What lesson does it teach\?/], ["pov", /Who tells it\? Circle one\./], ["fo", /sentence that is an opinion|Write one fact from it:/], ["sum", /Write a short summary\./], ["parts", /class="rdk-parts"/], ["infer", null]];
  const asked = pg => { const body = pg.split('class="rdk-book"')[0]; return ASKED.map(([k, re], i) => (re ? re.test(body) : (TX.some(s => body.indexOf(">" + (k === "cause" ? s.cq : s.iq) + "?<") >= 0) || (k === "cause" && /Write one thing that happens, and why\./.test(body)))) ? i : -1).filter(i => i >= 0); };
  // (a) nothing changes without a card of these stages
  { const cases = [["cy", [], "g3"], ["cy", other, "g3"], ["cy", path14.map(c => C(c.name)), "g3"], ["ben", path14.map(c => C(c.name)), "g2"], ["lucy", path14.map(c => C(c.name)), "g1"], ["lucy", [], "g1"], ["cy", u0.decks[0].cards.map(c => C(c.name)), null], ["cy", [{ subject: "Reading", prompt: "What is a fact?", status: "active" }, C("Plot"), C("  ")], "g3"]];
    ok(cases.every(([k, it, lv]) => J(gen(NB, k, it, lv)) === J(gen(OLD, k, it, lv))) && page(gen(NB, "cy", path14.map(c => C(c.name)), "g3").student).indexOf("My story words") > 0, "with no card of Stages 5–13 every notebook builds byte for byte as before (3rd–4th, 1st–2nd, the 1st-grade one; with Stages 1–4 cards the Story words page is the one it was)");
    const kids = [["julian", {}], ["ellis", {}], ["lincoln", {}]];
    ok(kids.every(([k]) => { let p, q; const c = { nbKidName: k, weekNum: "week16", weekDates: "December 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: upTo(13), extraPages: {} }; try { p = J(NB.generate(k, JSON.parse(J(c)))); } catch (err) { p = "T" + err.message; } try { q = J(OLD.generate(k, JSON.parse(J(c)))); } catch (err) { q = "T" + err.message; } return p === q; }), "the notebooks that never had a Story words page (Pre-K, Ellis's, Lincoln's) build as before even with these cards"); }
  // (b) the page follows the drill
  for (const [kid, lv, name] of [["cy", "g3", "the 📚 3rd–4th notebook"], ["lucy", "g1", "the 1st-grade notebook"]]) {
    const g0 = gen(OLD, kid, upTo(4), lv), g = gen(NB, kid, upTo(9), lv), pg = page(g.student);
    ok(pg && g.student.split('<div class="page-label">Story Words — Week').length === 2 && /class="sw-b rdk-b"/.test(pg) && pg.indexOf("My story words") < 0, name + ": one Story words page, now asking the reading skills");
    ok(labelsEq(g.student, g0.student), name + ": the same pages in the same order as with Stage 1–4 cards (the page keeps its place)");
    ok(J(chips(pg)) === J(WORDS.slice(lv ? 1 : 0, 5)) && asked(pg).length >= 3 && asked(pg).every(i => i <= 4), name + ": on Stage 9 it asks only skills up to point of view", [chips(pg), asked(pg)]);
    const s = textsOf(pg);
    ok(s.length === 1 && upTo(9).some(c => c.prompt.indexOf(Q(s[0].t)) >= 0) && /This week’s reading/.test(pg) && (pg.match(/class="sw-read"/g) || []).length >= 1, name + ": one of the unit's texts the child has a card for, then this week's Read and answer passages");
    const ans = s[0], kid9 = [ans.prob, ans.sol, ans.trait + ":", ans.how, ans.cause, ans.lesson, ans.theme, ans.sum, ans.inf].filter(Boolean);
    ok(kid9.every(x => pg.indexOf(x) < 0) && !/First person|Third person|narrator/i.test(pg) && !/sw-pick"[^>]*(checked|solid var\(--sw-dark\)|font-weight:800)/.test(pg), name + ": no answer on the child's page; both circle-one choices are drawn the same way");
    const guide = all(g).replace(g.student, "");
    ok(guide.indexOf(Q(ans.t).replace(/\u201C/g, "“").replace(/\u201D/g, "”") + " · ") > 0 && asked(pg).filter(i => i !== 7 && !(i === 2 && pg.indexOf(">" + ans.cq + "?<") < 0) /* a cause asked of this week's own passage has its own line (READSTEP 2026-12-27 changed which passages come) */).every(i => guide.indexOf([ans.prob, ans.trait, ans.cause, ans.lesson, ans.pov === "first" ? "A character in it" : "Someone outside it", "", ans.sum][i] || ans.t) > 0), name + ": the answers are on the grown-up's page");
  }
  function labelsEq(x, y) { const L = h => (h.match(/<div class="page-label">[^<]*/g) || []).map(s => s.replace(/Week \d+/, "")); return J(L(x)) === J(L(y)); }
  { const stage = n => { const out = new Set(); for (let wk = 1; wk <= 12; wk++) for (const lv of ["g3", null]) asked(page(gen(NB, "cy", upTo(n), lv, "week" + wk).student)).forEach(i => out.add(i)); return [...out].sort((x, y) => x - y); };
    const seen = NUMS.map(stage);
    ok(seen.every((sk, j) => sk.length && sk[sk.length - 1] === j && sk.every(i => i <= j)), "at every stage, over twelve weeks with and without Read and answer: the newest skill is asked, and never one the drill has not reached", seen);
    ok(seen[8].length === 9, "a child on the last stage still gets every earlier skill in turn", seen[8]); }
  { const only = n => st(n).slice(0, 2).map(c => C(c.name, "introduction"));
    ok(J(chips(page(gen(NB, "cy", only(7), null).student))) === J(WORDS.slice(0, 3)) && textsOf(page(gen(NB, "cy", only(7), null).student)).length >= 1, "a child who joined at cause and effect, with only word cards so far: the earlier skills come along, on the first text the drill will open"); }
  { const pg = page(gen(NB, "cy", upTo(13), null, "week3").student), s = textsOf(pg);
    ok(s.length === 2 && s[0].made !== s[1].made && !/This week’s reading/.test(pg), "a week with no Read and answer pages: two texts, one story and one with true facts"); }
  { const pg12 = page(gen(NB, "cy", upTo(12), "g3", "week4").student), pg11 = page(gen(NB, "cy", upTo(11), "g3", "week4").student), key = all(gen(NB, "cy", upTo(12), "g3", "week4"));
    const nums = (pg12.split('class="rdk-mini"')[1] || "").split('class="rdk-bank"')[0].split('class="rdk-num"').slice(1).map(x => +/>(\d)</.exec(x)[1]);
    ok(/class="rdk-parts"/.test(pg12) && !/class="rdk-parts"/.test(pg11) && /class="rdk-book"/.test(pg11) && J(nums.slice().sort()) === J([1, 2, 3, 4]) && (pg12.match(/class="rdk-part"/g) || []).length === 4, "nonfiction parts: a small book page with four numbered parts to name, only once that stage is reached; before it, a box about the child's own book", nums);
    const m = /The parts of a nonfiction page<\/span><span>([^<]*)</.exec(key), want = ["title", "heading", "bold word", "caption"].map((p, j) => [nums[j], p]).sort((x, y) => x[0] - y[0]).map(x => x[0] + " " + x[1]).join(", ") + ".";
    ok(m && m[1] === want && pg12.split('class="rdk-bank"')[1].split("</div>")[0].indexOf("title") > 0, "the grown-up's page names each number's part; the child's page gives the four names to pick from, not which is which", [m && m[1], want]);
    const o1 = page(gen(NB, "cy", upTo(12), "g3", "week5").student).split('class="rdk-mini"')[1].split('class="rdk-bank"')[0].split('class="rdk-num"').slice(1).map(x => +/>(\d)</.exec(x)[1]);
    ok(J(o1) !== J(nums), "the numbers take turns by week"); }
  { const seenT = new Set(); let same = true; for (let wk = 1; wk <= 30; wk++) { const p = page(gen(NB, "cy", upTo(13).map(c => Object.assign({}, c, { status: "active" })), "g3", "week" + wk).student); textsOf(p).forEach(s => seenT.add(s.t)); if (p !== page(gen(NB, "cy", upTo(13).map(c => Object.assign({}, c, { status: "active" })), "g3", "week" + wk).student)) same = false; }
    ok(seenT.size === 10 && same, "over 30 weeks all ten learned texts take a turn; the same week always prints the same", [...seenT]); }
  { const p = page(gen(NB, "cy", [C(K.RSK_ASK.prob(made[3]), "introduction"), C(K.RSK_ASK.prob(made[1])), C(K.RSK_ASK.prob(made[1]))], "g3").student);
    ok(textsOf(p).length === 1 && textsOf(p)[0] === made[3], "a text being learned comes first; the same card twice is one card"); }
  { const seenL = new Set(); for (let wk = 1; wk <= 10; wk++) seenL.add(textsOf(page(gen(NB, "cy", upTo(13), "g3", "week" + wk).student))[0].t);
    ok(seenL.size === 10, "texts being learned take turns by week too", [...seenL]); }
  ok(!/RDK_|\brdk[A-Z]|NB_READSKILLS/.test(OLDNB) && load(OLDNB, TYPES) && typeof OLD.generate === "function", "notebooks.js with the block taken out still loads");
}

console.log("\n7. The fixture");
ok(!/READSKILLS|RSK_|_rsk/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/read_skills_out.js takes every READSKILLS change out of both files");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("read_skills_out.js") >= 0 && files.indexOf("read_skills_out.js") < files.indexOf("story_time_out.js") && files.indexOf("story_time_out.js") < files.indexOf("story_words_out.js"), "test_drill_pause.js takes it out (through test_fixtures/control_chain.js), before the path's older fixtures"); }
ok(require("./test_fixtures/story_time_out.js").out(HTML).indexOf("READSKILLS") < 0 && require("./test_fixtures/story_time_out.js").nb(NBSRC).indexOf("NB_READSKILLS") < 0 && require("./test_fixtures/story_words_out.js").out(HTML).indexOf("READSKILLS") < 0, "the path's older fixtures take it out first (index.html and notebooks.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

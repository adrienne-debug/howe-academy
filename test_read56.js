// 📖 READ56 — reading skills for 5th and 6th grade: nine more stages on the END of the Story Words Path (14 poem and play
// words and 15 kinds of stories, the two lower holes the research found; then 16 parts of a plot, 17 theme and central idea,
// 18 compare and contrast, 19 how a text is built, 20 purpose, claims and evidence, 21 mood and tone, 22 first-hand and
// second-hand sources), the Story words notebook page that follows them, and the page in the 6th-grade notebook. Adrienne
// 2026-12-25, the go for the 5th–6th grade build ("so what we did for each age group to close th egaps please do for 5th 6th
// … and make sure all is hooked up to the lower subjects that would be applicable"; the list's piece 9); the rule of 2026-12-18
// (everything in the notebook comes from a unit that is on and feeds the drill) and of 2026-12-24 ("make sure current
// families have credit for what they have done"). Made-up cards only. Run: node test_read56.js
//   1. index.html: one READ56 block, dated; the ten texts; 206 cards whose backs are their text's own answers
//   2. the path's record: nine stages after the path's own; every card and stage that was there is the same, in the same place
//   3. a child who finishes Stage 13 goes on to Stage 14; a new 5th grader can join at Stage 16; targeted writes only
//   4. a family that already has the unit: ＋ Add the new stages writes the record only — a kid keeps the stage and every card
//   5. the drill card: the text is on the front (a poem in its lines), the answer is not
//   6. the notebook: the Story words page asks these skills once the drill reaches them — only the skills reached, no answer on
//      the child's page, the answers in the guide; every notebook without a card of these stages builds exactly as before;
//      the 6th-grade notebook gets the page only with Story Words cards
//   7. the fixture: test_fixtures/read56_out.js takes READ56 out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
// 📖 READ78 (Stages 23–28 on the end of the same path, 2026-12-28, test_read78.js) is newer: this test checks the tree with it taken out
const R78FIX = require("./test_fixtures/read78_out.js");
const HTML = R78FIX.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
const NBSRC = R78FIX.nb(require("./test_fixtures/read_wait_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")));
const FIX = require("./test_fixtures/read56_out.js");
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
      form: () => unitStageForm, stwVis, stwText, r56: (typeof R56_TEXTS !== "undefined") ? { R56_TEXTS, R56_ASK, R56_BACK, R56_STAGES, R56_GENRE, R56_SRC } : null };`)(G, db);
  w.G = G; return w;
}
const Q = t => "\u201C" + t + "\u201D";

console.log("\n1. index.html");
const A = "// READ56_START", B = "// READ56_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// READSKILLS_END\n" + A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B + "// CLOCKPATH_START") > 0, "one READ56 block, right after the 3rd–4th grade block (inside STARTER_UNITS)");
ok(/2026-12-25/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § READ56/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## READ56\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(OLDHTML + blk === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) + blk && OLDHTML.length + blk.length === HTML.length, "the block is the only change in index.html (no other line is touched)");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.story_words_path(), u0 = old.STARTER_UNITS.story_words_path(), K = w.r56, TX = K.R56_TEXTS;
const deck = u.decks[0], cards = deck.cards, N0 = u0.decks[0].cards.length, mine = cards.filter(c => c.stage >= 14), back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n);
const words = x => x.split(/\s+/).filter(Boolean).length, flat = s => J(Object.keys(s).map(k => s[k])).replace(/"/g, "");
const byK = k => TX.filter(s => s.k === k), poem = byK("poem")[0], play = byK("play")[0], pair = byK("pair")[0];
ok(TX.length === 10 && J(TX.map(s => s.k)) === J(["story", "story", "poem", "play", "facts", "facts", "facts", "persuade", "persuade", "pair"]) && new Set(TX.map(s => s.t)).size === 10 &&
  TX.every(s => s.t && s.e && s.x && s.genre && !/[.$#\[\]\/]/.test(s.t) && !/[\u201C\u201D\u2018\u2019'<>&]/.test(flat(s))), "ten texts: two stories, a poem, a play, three with true facts, two that argue, one event told twice; plain words only (no quote marks, nothing a card name cannot hold in a title)");
ok(TX.every(s => words(s.x) >= 85 && words(s.x) <= 125), "each text is about a hundred words (85 to 125): longer than the 3rd–4th ones", TX.map(s => words(s.x)));
ok(poem.st.length === 3 && poem.st.every(a => a.length === 4) && poem.x === poem.st.map(a => a.join(" / ")).join(" // ") && poem.stanzas === "Three" && poem.plines === "Four" &&
  poem.rhymes.every(r => poem.st.some(a => new RegExp("\\b" + r[0] + "[;,.]?$").test(a[1]) && new RegExp("\\b" + r[1].toLowerCase() + "[;,.]?$").test(a[3]))), "the poem: three stanzas of four lines; each rhyming pair on its cards ends the second and fourth lines of a stanza");
ok(play.ls.length >= 8 && /^CAST: /.test(play.ls[0]) && /^SETTING: /.test(play.ls[1]) && play.x === play.ls.join(" ") && play.cast.split(/, | and /).every(n => play.ls[0].indexOf(n.toUpperCase()) > 0) && play.ls[1].indexOf(play.pset) > 0 &&
  play.ls.filter(l => /\([^)]+\)/.test(l)).length >= 5 && play.ls[2].toLowerCase().indexOf("(" + play.dir.toLowerCase().replace(/^hold /, "holding ") + ")") > 0, "the play: a cast line, a setting line, speeches with stage directions in ( ); the first direction is the one its card asks for");
ok(pair.parts.length === 2 && /diary/.test(pair.parts[0].h) && /\bI\b/.test(pair.parts[0].x) && /history/.test(pair.parts[1].h) && !/\b(I|we|my|our)\b/i.test(pair.parts[1].x) && /two hundred homes/.test(pair.parts[1].x) && !/hundred homes/.test(pair.parts[0].x) && pair.x === pair.parts.map(p => p.x).join(" "),
  "the event told twice: a diary (I, we) and a history book (no I or we); only the book has the number of homes");
ok(byK("persuade").every(s => s.x.split(s.unsup + ".").length === 2 && s.x.indexOf(s.claim.replace(/^The town/, "our town")) >= 0 && s.purpose === "To persuade" && s.reason && s.evid && s.tone) && byK("facts").every(s => s.purpose === "To inform" && s.main && s.struct) &&
  byK("facts").filter(s => s.signal).every(s => s.signal.replace(/ and /g, ", ").split(", ").every(x => s.x.toLowerCase().indexOf(x.toLowerCase()) >= 0)) && new Set(byK("facts").map(s => s.struct)).size === 3,
  "each piece that argues holds its claim and ONE claim with nothing behind it, word for word; the three texts with true facts are built three different ways, and every signal word named is in its text");
ok(TX.every(s => !/\b(conflict|climax|theme|central idea|mood|tone|claim|evidence|stanzas?|first-hand|second-hand|compare|genre|purpose|persuade)\b/i.test(s.x + (s.parts ? s.parts.map(p => p.h).join(" ") : ""))), "no text names the skill it is asked about");
{ const lad = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "read_and_answer.json"), "utf8")), titles = Object.keys(lad.passages).map(k => lad.passages[k].title);
  const olds = new Set(); u0.decks[0].cards.forEach(c => { const m = /\u201C([^\u201D]+)\u201D/.exec(c.name); if (m) olds.add(m[1]); });
  ok(olds.size === 26 && TX.every(s => !olds.has(s.t) && titles.indexOf(s.t) < 0), "no text shares a title with the path's other twenty-six or with a Read and answer passage", olds.size); }

console.log("\n2. The path's record");
const NUMS = [14, 15, 16, 17, 18, 19, 20, 21, 22];
ok(u.starterVer === 4 && u0.starterVer === 3 && u.id === "story_words_path" && u.title === u0.title && u.desc.indexOf(u0.desc) === 0 && /5th and 6th grade/.test(u.desc.slice(u0.desc.length)), "starterVer 3 → 4; the same unit, its description says the 5th and 6th grade skills are there");
ok(J(u.stages.slice(0, u0.stages.length)) === J(u0.stages) && J(u.stages.slice(u0.stages.length).map(s => s.n)) === J(NUMS), "nine stages after the path's own (14 … 22); every stage that was there is what it was, in its place", u.stages.map(s => s.n));
ok(J(u.stages.slice(-9).map(s => s.label)) === J(["Poem and play words (3rd\u20134th)", "Kinds of stories (3rd\u20134th)", "Parts of a plot", "Theme and central idea", "Compare and contrast", "How a text is built", "Purpose, claims and evidence", "Mood and tone", "First-hand and second-hand sources"]),
  "the two lower stages first (marked 3rd–4th), then the seven 5th–6th skills", u.stages.slice(-9).map(s => s.label));
ok(u.decks.length === 1 && deck.key === "Story Words" && J(Object.assign({}, deck, { cards: 0 })) === J(Object.assign({}, u0.decks[0], { cards: 0 })) && J(cards.slice(0, N0)) === J(u0.decks[0].cards) && N0 === 222, "the same one deck; the 222 cards that were there are the same, in the same places, with the same order numbers (credit is kept)", N0);
ok(mine.length === 206 && J(cards.slice(N0)) === J(mine) && mine.every((c, i) => c.order === N0 + 1 + i && (!i || c.stage >= mine[i - 1].stage)), "206 new cards, after them (order 223 …), in stage order", mine.length);
ok(J(NUMS.map(n => st(n).length)) === J([32, 36, 22, 14, 11, 19, 28, 23, 21]), "cards per stage: 32, 36, 22, 14, 11, 19, 28, 23, 21", NUMS.map(n => st(n).length));
ok(new Set(cards.map(c => c.name)).size === cards.length && mine.every(c => c.name && c.def && c.family && !/[.$#\[\]\/]/.test(c.name) && String(c.def).length <= 100 && !/undefined/.test(c.name + c.def)), "names unique and legal keys; every card has a back of one line");
{ const A_ = K.R56_ASK, tb = (k, s) => back[A_[k](s)];
  ok(TX.every(s => tb("genre", s) === s.genre) && TX.filter(s => s.purpose).every(s => tb("purpose", s) === s.purpose) && tb("purpose", pair) === undefined &&
    TX.filter(s => s.conflict).every(s => tb("conflict", s) === s.conflict && tb("ckind", s) === s.ckind) && byK("story").every(s => tb("climax", s) === s.climax && tb("res", s) === s.res && tb("themeS", s) === s.themeS && tb("change", s) === s.change) &&
    tb("themeS", poem) === poem.themeS && tb("stanzas", poem) === "Three" && tb("rhyme0", poem) === poem.rhymes[0][1] && tb("build", poem) === poem.build && tb("cast", play) === play.cast && tb("dir", play) === play.dir && tb("form", poem) === "A poem" && tb("form", play) === "A play" && tb("form", TX[0]) === "Prose" &&
    TX.filter(s => s.cmp).length === 2 && TX.filter(s => s.cmp).every(s => tb("alike", s) === s.cmp.alike && tb("differ", s) === s.cmp.differ) && byK("facts").every(s => tb("struct", s) === s.struct && tb("main", s) === s.main) &&
    byK("persuade").every(s => tb("claim", s) === s.claim && tb("reason", s) === s.reason && tb("evid", s) === s.evid && tb("unsup", s) === s.unsup && tb("tone", s) === s.tone && tb("struct", s) === "Problem and solution") &&
    TX.filter(s => s.mood).length === 4 && TX.filter(s => s.mood).every(s => tb("mood", s) === s.mood) && tb("first", pair) === pair.first && tb("both", pair) === pair.both && tb("only1", pair) === pair.only1 && tb("only2", pair) === pair.only2 && tb("use", pair) === "The history book",
    "every text card's back is its text's own answer; a card is written only for a text that has that answer"); }
ok(NUMS.every(n => { const c = st(n), firstText = c.findIndex(x => /\u201C/.test(x.name) || /^(Which kind of story|Which mood|Which tone|First-hand or second-hand): /.test(x.name)); return firstText >= 5 && c.slice(0, firstText).every(x => !/\u201C/.test(x.name)); }), "in each stage the word cards come first (at least five), then the cards to sort and the cards about a text");
{ const g = st(15).filter(c => /^Which kind of story: /.test(c.name)), s22 = st(22).filter(c => /^First-hand or second-hand: /.test(c.name)), kinds = st(15).filter(c => /^What is (a|an)? ?[^\u201C]+\?$/.test(c.name)).map(c => c.name.replace(/^What is (a |an )?/, "").replace(/\?$/, "").toLowerCase());
  ok(g.length === 12 && J(g.map(c => [c.name.slice(21), c.def])) === J(K.R56_GENRE) && new Set(g.map(c => c.def)).size === 12 && g.every(c => kinds.indexOf(c.def.toLowerCase()) >= 0), "kinds of stories: twelve one-line stories to sort, one of each kind, and every kind is one the stage's word cards teach", g.filter(c => kinds.indexOf(c.def.toLowerCase()) < 0).map(c => c.def));
  ok(s22.length === 8 && J(s22.map(c => [c.name.slice(27), c.def])) === J(K.R56_SRC) && s22.filter(c => c.def === "First-hand").length === 4 && s22.filter(c => c.def === "Second-hand").length === 4, "sources: eight to sort, four first-hand and four second-hand"); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "story_words_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "every other starter unit, the Add card's order and every How-to are unchanged");
// no other unit teaches these, and none of Lincoln's own cards is one of them (share a card instead of writing it twice)
{ const all = {}; Object.keys(w.STARTER_UNITS).forEach(k => { if (k === "story_words_path") return; let r; try { r = w.STARTER_UNITS[k](); } catch (e) { return; } (r.decks || []).forEach(d => (d.cards || []).forEach(c => { all[String(c.name).toLowerCase()] = k; })); });
  const twice = mine.filter(c => all[c.name.toLowerCase()]).map(c => c.name);
  ok(twice.length === 0 && !/simile|metaphor|idiom|personification|hyperbole|synonym|antonym/i.test(J(mine)), "no new card has the name of a card in any other starter unit; similes, personification and the other figures of speech are left to the vocabulary unit", twice);
  const lin = [].concat.apply([], Object.keys(w.LBANK).map(k => Array.isArray(w.LBANK[k]) ? w.LBANK[k].map(x => String(typeof x === "string" ? x : (x && (x.name || x.prompt || x.q)) || "").toLowerCase()) : []));
  const terms = mine.filter(c => !/\u201C/.test(c.name)).map(c => (/^What (?:is|are) (?:a |an |the )?(.+?)\?$/.exec(c.name) || [])[1]).filter(Boolean).map(x => x.toLowerCase());
  ok(lin.length >= 200 && Object.keys(w.LBANK).indexOf("Story Words") < 0 && mine.every(c => lin.indexOf(c.name.toLowerCase()) < 0) && terms.every(t => lin.indexOf(t) < 0), "Lincoln's own decks have no reading deck and none of these words or cards, so none is written twice", [lin.length, terms.filter(t => lin.indexOf(t) >= 0)]); }

console.log("\n3. A child moves on from Stage 13, and a 5th grader joins at Stage 16");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/story_words_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.story_words_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("story_words_path", "kida"); w.unitStageFormSet("stage", "13"); w.unitStageEnroll();
  const it = k => (md[k] || []).filter(i => i.subject === "Story Words");
  ok(u.kidStage.kida.stage === 13 && it("kida").length > 0 && it("kida").every(i => u0.decks[0].cards.some(c => c.name === i.prompt)), "a child on Stage 13 has only cards the path already had");
  const walk = [];
  for (let k = 0; k < 9; k++) { md.kida.forEach(i => { i.status = "active"; }); const s = w.unitStageStatus(u, "kida"); walk.push([s.stage, s.next && s.next.n]); w.unitStageMoveUp("story_words_path", "kida"); }
  ok(J(walk) === J([[13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 21], [21, 22]]) && u.kidStage.kida.stage === 22, "➡ goes 13 → 14 → … → 22 by stage number, with no step of its own", walk);
  ok(it("kida").some(i => i.prompt === "What is a source?") && w.G.writes.every(x => WR.test(x[1])), "targeted writes only, all the way up", w.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  w.unitStageFormOpen("story_words_path", "kidb"); w.unitStageFormSet("stage", "16"); w.unitStageEnroll();
  ok(u.kidStage.kidb.stage === 16 && J(it("kidb").map(i => i.prompt)) === J(["What is the exposition of a story?", "What is the conflict in a story?"]) && it("kidb").every(i => i.status === "introduction" && i.answer), "a new 5th grader started on Stage 16, past the two lower stages: the first two plot words start learning, each with its back", it("kidb").map(i => i.prompt));
}

console.log("\n4. A family that already has the unit");
{ const o = boot(HTML), copy = JSON.parse(J(u0)); copy.kidStage = { ellis: { stage: 9, knows: "", subject: "", map: "", ts: 5 } }; copy.enrolled = { ellis: true };
  o.G.unitStudies.story_words_path = copy;
  const had = u0.decks[0].cards.filter(c => c.stage >= 5 && c.stage <= 9);
  o.G.masteryData.ellis = had.map((c, i) => ({ id: "el_" + i, subject: "Story Words", prompt: c.name, answer: c.def, status: i < had.length - 2 ? "active" : "introduction" }));
  o.G.masteryData.ellis_custom_items = had.map(c => ({ cat: "Story Words", name: c.name }));
  const before = J(o.unitStageStatus(copy, "ellis")), md0 = J(o.G.masteryData);
  ok(J(o.suPending(copy)) === J({ cards: 206, stages: 9, settings: 0 }), "the unit's card shows ＋ Add the new stages: 206 cards, 9 stages", o.suPending(copy));
  const P = o.suPlan("story_words_path", 1);
  ok(P.ok && P.writes.length === 216 && P.writes.every(x => /^unitStudies\/story_words_path\/(decks\/0\/cards\/\d+|stages\/\d+|starterVer)$/.test(x.path)), "Mom's tap writes the record only: 206 cards, 9 stages, the version (216 writes) — nothing under mastery/, no kid's stage", P.writes.length);
  ok(J(P.writes.filter(x => /cards\//.test(x.path)).map(x => +x.path.split("/").pop())) === J(mine.map((c, i) => N0 + i)) && J(P.writes.filter(x => /stages\//.test(x.path)).map(x => +x.path.split("/").pop())) === J(NUMS.map((n, i) => u0.stages.length + i)), "the cards go in after the 222, the stages after the 17: nothing that is there is moved or written over");
  ok(P.sum.kids.length === 1 && J(P.sum.kids[0].added) === "{}" && P.sum.kids[0].stage === 9, "a child on Stage 9 is given none of them", P.sum.kids);
  P.writes.forEach(x => { const ks = x.path.split("/").slice(2); let t = copy; ks.slice(0, -1).forEach(k => { t = t[k]; }); t[ks[ks.length - 1]] = x.value; });
  ok(J(o.unitStageStatus(copy, "ellis")) === before && J(copy.kidStage.ellis) === J({ stage: 9, knows: "", subject: "", map: "", ts: 5 }) && J(o.G.masteryData) === md0 && o.unitStageStatus(copy, "ellis").next.n === 10, "after the tap the child is on Stage 9 with the same cards and the same count, and ➡ still goes to Stage 10");
  ok(o.suPending(copy) === null, "the copy is current");
}

console.log("\n5. The drill card");
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tcards = mine.filter(c => /\u201C/.test(c.name));
{ const front = s => txt(s.e + " " + s.t + " " + (s.st ? s.st.map(a => a.join(" ")).join(" ") : s.ls ? s.ls.join(" ") : s.parts ? s.parts.map(p => p.h + " " + p.x).join(" ") : s.x));
  ok(tcards.length === 86 && tcards.every(c => { const s = w.stwText(c.name); return s && TX.indexOf(s) >= 0 && txt(w.stwVis(c.name)) === front(s); }), "a text card's front is its text only: the picture, the title and the words", [tcards.length, txt(w.stwVis(tcards[0].name)).slice(0, 80)]); }
{ const inText = /nothing to back it up\?$|What is the claim in|in the cast of|scene take place|rhymes with/;   // these answers are words of the text itself; nothing marks them
  ok(tcards.filter(c => !inText.test(c.name)).every(c => w.stwVis(c.name).indexOf(c.def) < 0) && tcards.every(c => !/<(b|u|mark|strong|em)\b/.test(w.stwVis(c.name))), "the back is nowhere on the front, and nothing in a text is marked", tcards.filter(c => !inText.test(c.name) && w.stwVis(c.name).indexOf(c.def) >= 0).map(c => c.name)); }
ok((w.stwVis(K.R56_ASK.mood(poem)).match(/<br>/g) || []).length === 9 && (w.stwVis(K.R56_ASK.cast(play)).match(/<div style="margin:0 0 3px">/g) || []).length === play.ls.length && w.stwVis(K.R56_ASK.first(pair)).indexOf(pair.parts[1].h) > 0 && /font-size:15\.5px/.test(w.stwVis(K.R56_ASK.genre(TX[0]))), "the poem keeps its lines and stanzas, the play its speeches, the event told twice says who wrote each part; the print is smaller for these longer texts");
ok(u0.decks[0].cards.every(c => w.stwVis(c.name) === old.stwVis(c.name)) && w.stwText("Red") === null && w.stwText(null) === null && w.stwText("What is the mood of " + Q("No Such Story") + "?") === null && txt(w.stwVis("What is a claim?")) === "\u{1F4D6}", "the path's other cards draw exactly as before; a word card shows the open book");
ok(once(HTML, `if(!bigVis&&cat==="Story Words"&&typeof stwVis==="function") bigVis=stwVis(it.prompt)||"";`), "the drill's own lines are untouched (the same picture line draws them)");

console.log("\n6. The notebook");
{ const load = (src, types) => { const win = { haNbTypeOf: k => (types || {})[k] || "" }; new Function("window", "document", src)(win, undefined); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_READ56_START"), e = NBSRC.indexOf("  // NB_READ56_END\n"), NBLK = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_READ56_START") && NBSRC.indexOf("  // NB_READSKILLS_END\n\n  // NB_READ56_START") > 0 && /2026-12-25/.test(NBLK) && !FB.test(NBLK) && !/document\.|window\./.test(NBLK), "notebooks.js: one NB_READ56 block right after the 3rd–4th grade block, dated, writes nothing, no DOM");
  { const NB0 = require("./test_fixtures/miss_back_out.js").nb(NBSRC), a = NB0.indexOf("  // NB_READ56_START"), e = NB0.indexOf("  // NB_READ56_END\n"), cut = NB0.slice(0, a) + NB0.slice(e + "  // NB_READ56_END\n\n".length), lines = cut.split("\n").filter(l => /NB_READ56/.test(l));
    ok(lines.length === 2 && lines.every(l => /swk56/.test(l)) && OLDNB === cut.split("\n").filter(l => !/NB_READ56/.test(l)).join("\n"), "the block and two marked lines in the 6th-grade notebook are the only change in notebooks.js", lines.length); }
  const IN = new Function("var swWeek=function(){return null;},swBody=function(){return 'OLD';},swKey=function(){return [];},SW_SEC='',SW_HOW='';function swEsc(v){return String(v);}function cap(s){return s;}function swKeyRows(){return '';}function rdkQ(){return '';}function rdkLine(){return '';}function rdkRow(){return '';}function rdkPills(){return '';}\n" + NBLK + "\nreturn { R56_TEXTS: R56_TEXTS, R56_GENRE: R56_GENRE, R56_SRC: R56_SRC, R56_KINDS: R56_KINDS, r56KindOf: r56KindOf };")();
  ok(J(IN.R56_TEXTS) === J(TX) && J(IN.R56_GENRE) === J(K.R56_GENRE) && J(IN.R56_SRC) === J(K.R56_SRC), "the ten texts and the two sorting lists are the same in notebooks.js and index.html, word for word");
  ok(IN.R56_KINDS.length === 9 && mine.every(c => IN.R56_KINDS.indexOf(IN.r56KindOf(c.name)) === c.stage - 14), "every card of Stages 14–22 is known for its own stage's skill by its name", mine.filter(c => IN.R56_KINDS.indexOf(IN.r56KindOf(c.name)) !== c.stage - 14).map(c => c.stage + " " + c.name + " → " + IN.r56KindOf(c.name)));
  ok(u0.decks[0].cards.every(c => IN.r56KindOf(c.name) === ""), "no card of the Pre-K/K stages or Stages 1–13 is taken for one of these", u0.decks[0].cards.filter(c => IN.r56KindOf(c.name)).map(c => c.name));
  const TYPES = { cy: "lib56", ben: "lib34", ada: "lib12" }, NB = load(NBSRC, TYPES), OLD = load(OLDNB, TYPES);
  const T = { reading: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/read_and_answer.json"), "utf8")), number: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/number_thinking.json"), "utf8")), reasoning: JSON.parse(fs.readFileSync(path.join(__dirname, "ladders/reasoning.json"), "utf8")) };
  const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
  const TITLES = ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"];
  const tasksFor = kid => [].concat.apply([], Object.keys(DATES).map(d => TITLES.map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
  const ladFor = (N, lv) => { const L = N.ladders, o = {}; Object.keys(T).forEach(k => { const s = { on: true, lv: lv, lvFrom: "saved", opt: false, cur: null, days: null, wf: null }; o[k] = Object.assign({}, s, { ready: true, next: L.next(L.track(k, T[k]), s, 16, L.perWeek[k]) }); }); return o; };
  const GR = { cy: "5th Grade", ben: "4th Grade", ada: "2nd Grade", lucy: "1st Grade", lincoln: "6th Grade", ellis: "4th Grade", julian: "Pre-K" };
  const ctx = (N, kid, items, lv, wk, more) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), kidName: kid[0].toUpperCase() + kid.slice(1), grade: GR[kid], weekNum: wk || "week17", weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, DATES), tasks: tasksFor(kid) }, extraPages: {}, masteryItems: items, units: [], ladders: lv ? ladFor(N, lv) : null }, more || {});
  const gen = (N, kid, items, lv, wk, more) => N.generate(kid, ctx(N, kid, items, lv, wk, more));
  const all = o => Object.keys(o).map(k => typeof o[k] === "string" ? o[k] : "").join("\n<<>>\n");
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + (label || "Story Words — Week")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const C = (p, s) => ({ subject: "Story Words", prompt: p, status: s || "active" });
  const lower = u0.decks[0].cards.filter(c => c.stage >= 1);
  const upTo = (n, from) => cards.filter(c => c.stage >= (from || 1) && c.stage <= n).map(c => C(c.name, c.stage === n ? "introduction" : "active"));
  const other = [{ subject: "Sight Words", prompt: "the", status: "active" }];
  const chips = pg => { const m = /My reading words<\/span>(.*?)<\/div>/.exec(pg); return m ? txt(m[1].replace(/<\/span>/g, "|")).split("|").map(x => x.trim()).filter(Boolean) : null; };
  const textsOf = pg => TX.filter(s => pg.indexOf(">" + s.t + "</div>") >= 0);
  const WORDS = ["Poem and play words", "Kinds of stories", "Parts of a plot", "Theme", "Compare and contrast", "Text structure", "Purpose and evidence", "Mood and tone", "Sources"];
  // which skills a page asks, from the words printed on it (above its last box)
  const ASKED = [/How many stanzas\?|Who is in the cast\?|a poem, a play or prose\? Circle/, /What kind of writing is it\?/, /What is the conflict\?/, /Write its theme|central idea/, / alike\?|both accounts agree/, /How is it built\?|three stanzas fit together/, /Why was it written\?/, /What is the mood\?|tone of the author\?/, /Which account is first-hand\?/];
  const top = pg => pg.split(/class="(?:r56-genre|r56-src|r56-mountain|rdk-book r56-book)"/)[0];
  const asked = pg => ASKED.map((re, i) => re.test(top(pg)) ? i : -1).filter(i => i >= 0);
  const boxOf = pg => (/class="(r56-genre|r56-src|r56-mountain|rdk-book r56-book)"/.exec(pg) || [])[1];
  // (a) nothing changes without a card of these stages
  { const cases = [["cy", [], "g5"], ["cy", other, "g5"], ["cy", lower.map(c => C(c.name)), "g5"], ["ben", lower.map(c => C(c.name)), "g4"], ["ada", lower.map(c => C(c.name)), "g2"], ["lucy", lower.map(c => C(c.name)), "g1"], ["lucy", [], "g1"], ["cy", u0.decks[0].cards.map(c => C(c.name)), null], ["cy", [{ subject: "Reading", prompt: "What is a claim?", status: "active" }, C("Plot"), C("  "), C("What is the mood of " + Q("No Such Story") + "?")], "g5"]];
    ok(cases.every(([k, it, lv]) => J(gen(NB, k, it, lv)) === J(gen(OLD, k, it, lv))) && /class="sw-b rdk-b"/.test(page(gen(NB, "cy", lower.map(c => C(c.name)), "g5").student)), "with no card of Stages 14–22 every notebook builds byte for byte as before (5th–6th, 3rd–4th, 1st–2nd, the 1st-grade one; with Stages 1–13 cards the Story words page is the one it was)");
    const bare = (k, items) => ({ nbKidName: k, weekNum: "week17", weekDates: "December 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, extraPages: {} });
    const same = (k, items) => { let p, q; try { p = J(NB.generate(k, JSON.parse(J(bare(k, items))))); } catch (err) { p = "T" + err.message; } try { q = J(OLD.generate(k, JSON.parse(J(bare(k, items))))); } catch (err) { q = "T" + err.message; } return p === q && p[0] !== "T"; };
    ok(same("julian", upTo(22)) && same("ellis", upTo(22)), "the notebooks that have no Story words page (Pre-K, Ellis's) build as before even with these cards");
    ok(same("lincoln", []) && same("lincoln", other) && same("lincoln", [{ subject: "Reading", prompt: "What is a claim?", status: "active" }]), "the 6th-grade notebook with no Story Words card builds byte for byte as before"); }
  // (b) the page follows the drill
  function labelsEq(x, y) { const L = h => (h.match(/<div class="page-label">[^<]*/g) || []).map(s => s.replace(/Week \d+/, "")); return J(L(x)) === J(L(y)); }
  for (const [kid, lv, name] of [["cy", "g5", "the 📚 5th–6th notebook"], ["lucy", "g1", "the 1st-grade notebook"]]) {
    const g0 = gen(OLD, kid, upTo(13), lv), g = gen(NB, kid, upTo(18), lv), pg = page(g.student);
    ok(pg && g.student.split('<div class="page-label">Story Words — Week').length === 2 && /class="sw-b rdk-b r56-b"/.test(pg), name + ": one Story words page, now asking the 5th–6th skills");
    ok(labelsEq(g.student, g0.student), name + ": the same pages in the same order as with Stage 1–13 cards (the page keeps its place)");
    ok(J(chips(pg)) === J(WORDS.slice(1, 5)) && asked(pg).length >= 2 && asked(pg).every(i => i <= 4), name + ": on Stage 18 it asks only skills up to compare and contrast", [chips(pg), asked(pg)]);
    const s = textsOf(pg);
    ok(s.length >= 1 && s.every(x => upTo(18).some(c => c.prompt.indexOf(Q(x.t)) >= 0)), name + ": the texts are ones the child has a card for", s.map(x => x.t));
    const kidAns = [].concat.apply([], s.map(x => [x.conflict, x.climax, x.themeS, x.main, x.cmp && x.cmp.alike, x.cmp && x.cmp.differ, x.both, x.pdiff, x.genre === "Realistic fiction" || x.genre === "Informational text" ? x.genre : null])).filter(Boolean);
    ok(kidAns.length >= 2 && kidAns.every(x => top(pg).indexOf(x) < 0) && !/sw-pick"[^>]*(checked|solid var\(--sw-dark\)|font-weight:800)/.test(pg), name + ": no answer on the child's page; the circle-one choices are all drawn the same way");
    const guide = all(g).replace(g.student, "");
    ok(s.every(x => guide.indexOf("“" + x.t + "” · ") > 0) && kidAns.filter(x => guide.indexOf(x) > 0).length >= 2, name + ": the answers are on the grown-up's page");
  }
  { const stage = n => { const out = new Set(), tops = new Set(); for (let wk = 1; wk <= 15; wk++) { if (wk % 4 === 0) continue; for (const lv of ["g5", null]) { const pg = page(gen(NB, "cy", upTo(n, 14), lv, "week" + wk).student); asked(pg).forEach(i => out.add(i)); tops.add(Math.max.apply(null, asked(pg).concat([-1]))); } } return [[...out].sort((x, y) => x - y), tops]; };
    const seen = NUMS.map(stage);
    ok(seen.every(([sk, tops], j) => sk.length && sk[sk.length - 1] === j && sk.every(i => i <= j) && tops.size === 1), "at every stage, over many weeks with and without Read and answer: the newest skill is asked every week, and never one the drill has not reached", seen.map(x => x[0]));
    const done = new Set(); for (let wk = 1; wk <= 23; wk++) { if (wk % 4 === 0) continue; for (const lv of ["g5", null]) asked(page(gen(NB, "cy", upTo(22, 14).map(c => Object.assign({}, c, { status: "active" })), lv, "week" + wk).student)).forEach(i => done.add(i)); }
    ok(done.size === 9, "a child who has learned the last stage still gets every skill in turn", [...done].sort()); }
  { const only = n => st(n).slice(0, 2).map(c => C(c.name, "introduction")), p14 = page(gen(NB, "cy", only(14), null).student), p19 = page(gen(NB, "cy", only(19), null).student);
    ok(J(chips(p14)) === J(WORDS.slice(0, 1)) && textsOf(p14).length === 1 && textsOf(p14)[0] === poem && J(chips(p19)) === J(WORDS.slice(2, 6)) && textsOf(p19).length === 1 && !!textsOf(p19)[0].struct && st(19).filter(c => /\u201C/.test(c.name))[0].name.indexOf(Q(textsOf(p19)[0].t)) > 0, "a child with only word cards so far: on poem and play words the poem; a child who joined at how a text is built gets a text built one of those ways", [textsOf(p14).map(x => x.t), textsOf(p19).map(x => x.t)]); }
  { const lit = x => x.k === "story" || x.k === "poem" || x.k === "play"; let two = 0, mixed = true, one = true;
    for (let wk = 1; wk <= 7; wk++) { if (wk % 4 === 0) continue; const s = textsOf(page(gen(NB, "cy", upTo(22, 14), null, "week" + wk).student)), r = page(gen(NB, "cy", upTo(22, 14), "g5", "week" + wk).student); if (s.length === 2) { two++; if (lit(s[0]) === lit(s[1])) mixed = false; } if (/This week’s reading/.test(r) && textsOf(r).length !== 1) one = false; }
    ok(two >= 4 && mixed && one, "a week with no Read and answer pages: two texts, one a story, poem or play and one with facts or an argument; with them, one text and this week's reading", [two, mixed, one]); }
  { const pg = wk => page(gen(NB, "cy", upTo(22, 14).map(c => Object.assign({}, c, { status: "active" })), null, "week" + wk).student), boxes = new Set(), seenT = new Set(); let same = true;
    for (let wk = 1; wk <= 31; wk++) { if (wk % 4 === 0) continue; boxes.add(boxOf(pg(wk))); textsOf(pg(wk)).forEach(s => seenT.add(s.t)); if (pg(wk) !== pg(wk)) same = false; }
    ok(boxes.size === 4 && seenT.size === 10 && same, "over the weeks the last box takes turns (a plot mountain, stories to sort, sources to sort, a book I am reading) and all ten texts come up; the same week always prints the same", [[...boxes], seenT.size]);
    const g = gen(NB, "cy", upTo(15, 14), null, "week1"), p15 = page(g.student), held = upTo(15, 14).map(c => c.prompt), lines = K.R56_GENRE.filter(x => p15.indexOf(">" + x[0][0].toUpperCase() + x[0].slice(1) + "<") > 0);
    ok(boxOf(p15) === "r56-genre" && lines.length === 3 && lines.every(x => held.indexOf("Which kind of story: " + x[0]) >= 0) && lines.every(x => new RegExp(">" + x[1].toLowerCase() + "<").test(p15)) && /Which kind of story<\/span><span>1 [a-z ]+, 2 [a-z ]+, 3 [a-z ]+\.</.test(all(g).replace(g.student, "")), "stories to sort: three the child has the card for, the kinds given as words to choose from, which is which only on the grown-up's page");
    const few = page(gen(NB, "cy", st(15).slice(0, 4).map(c => C(c.name)), null, "week1").student);
    ok(boxOf(few) === "rdk-book r56-book", "before the child has three sorting cards, the last box is about a book the child is reading"); }
  { const both = lower.map(c => C(c.name)).concat(upTo(20, 14)), back4 = page(gen(NB, "cy", both, "g5", "week4").student), fwd = page(gen(NB, "cy", both, "g5", "week5").student), alone = page(gen(NB, "cy", upTo(20, 14), "g5", "week4").student);
    ok(/class="sw-b rdk-b"/.test(back4) && !/r56-b/.test(back4) && back4 === page(gen(OLD, "cy", lower.map(c => C(c.name)), "g5", "week4").student) && /r56-b/.test(fwd) && /r56-b/.test(alone), "every fourth week looks back: a child who also has the 3rd–4th cards gets that page, built from those cards only; a child without them keeps the 5th–6th page"); }
  { const p = page(gen(NB, "cy", [C(K.R56_ASK.genre(TX[5]), "introduction"), C(K.R56_ASK.genre(TX[1])), C(K.R56_ASK.genre(TX[1]))], null, "week1").student);
    ok(textsOf(p).length === 2 && p.indexOf(">" + TX[5].t + "</div>") < p.indexOf(">" + TX[1].t + "</div>") && p.split(">" + TX[1].t + "</div>").length === 2, "a text being learned comes first; the same card twice is one card", textsOf(p).map(x => x.t)); }
  // (c) the 6th-grade notebook
  { const bare = (items, more) => Object.assign({ nbKidName: "lincoln", weekNum: "week17", weekDates: "December 14–18, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, extraPages: {} }, more || {});
    const g = NB.generate("lincoln", bare(upTo(20, 14))), g0 = NB.generate("lincoln", bare([])), pg = page(g.student), L = h => (h.match(/<div class="page-label">[^<]*/g) || []);
    ok(pg && /class="sw-b rdk-b r56-b"/.test(pg) && g.student.split('<div class="page-label">Story Words — Week').length === 2 && J(L(g.student).filter(x => !/Story Words/.test(x))) === J(L(g0.student)) && L(g.student).findIndex(x => /Story Words/.test(x)) < L(g.student).findIndex(x => /Daily Page/.test(x)), "the 6th-grade notebook: one Story words page with these cards, before the daily pages; every other page is where it was", L(g.student).slice(0, 12));
    ok(!/\{\{ln:/.test(pg) && !/var\(--lu-|undefined/.test(pg) && /--sw-dark:#[0-9a-f]{3,6}/i.test(pg), "it is drawn in that notebook's own colours");
    const ans = page(g.parent, "Story Words answers"), s = textsOf(pg);
    ok(ans && s.length >= 1 && s.every(x => ans.indexOf("“" + x.t + "” · ") > 0) && g.parent.replace(ans, "").length < g.parent.length && page(g0.parent, "Story Words answers") === "", "its answers are a page of the Teaching Companion, only when the page prints");
    const tg = NB.generate("lincoln", bare(upTo(20, 14), { nbPageTags: true }));
    ok(/<div class="page" data-nb-day="week" data-nb-name="Story words"/.test(page(tg.student)) && /data-nb-name="Story words"/.test(page(gen(NB, "cy", upTo(20, 14), null, "week1", { nbPageTags: true }).student)), "the page keeps the tag the pages-a-day turns know it by: Story words (week)");
    const low = NB.generate("lincoln", bare(lower.map(c => C(c.name))));
    ok(/class="sw-b rdk-b"/.test(page(low.student)) && !/r56-b/.test(page(low.student)), "with only 3rd–4th Story Words cards it prints that page (the page follows whatever stage the drill is on)"); }
  ok(!/R56_|\br56[A-Z]|NB_READ56|swk56/.test(OLDNB) && load(OLDNB, TYPES) && typeof OLD.generate === "function", "notebooks.js with the block taken out still loads");
}

console.log("\n7. The fixture");
ok(!/READ56|R56_|_r56/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/read56_out.js takes every READ56 change out of both files");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("read56_out.js") >= 0 && files.indexOf("read56_out.js") < files.indexOf("read_skills_out.js") && files.indexOf("read_skills_out.js") < files.indexOf("story_time_out.js"), "test_drill_pause.js takes it out (through test_fixtures/control_chain.js), before the path's older fixtures"); }
ok(require("./test_fixtures/read_skills_out.js").out(HTML).indexOf("READ56") < 0 && require("./test_fixtures/read_skills_out.js").nb(NBSRC).indexOf("NB_READ56") < 0 && require("./test_fixtures/story_words_out.js").out(HTML).indexOf("READ56") < 0, "the path's older fixtures take it out first (index.html and notebooks.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

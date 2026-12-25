// 📖 STORYWORDS — the Story Words Path: the words for talking about a story (characters, setting, real or made up, main idea) as
// a unit with a drill, and the notebooks' weekly Story words page asking the same things on paper — about the unit's own little
// stories and about that week's Read and answer passages. Andrew 2026-12-23 ("go on all", to the 1st–2nd grade build list:
// "Build four new units: … and Story Words") and his rule 2026-12-18 (everything a kid learns in the notebook comes from a unit
// that is on and feeds the drill). Made-up cards only. Run: node test_story_words.js
//   1. index.html: one STORYWORDS block, dated; 4 stages; one Story Words flip deck; every back checked against its text
//   2. the front of a card never shows its answer
//   3. a new kid joins at stage 1 and at stage 3; targeted writes only
//   4. the drill card: two lines (the picture, the answer-card line)
//   5. the notebooks: Lucy's and the library's Story words page — only the story words the drill has reached, only texts the
//      child has a card for, the week's Read and answer passages by their kind, no answer on the child's page; a kid with no
//      Story Words cards prints exactly as before
//   6. the fixture: test_fixtures/story_words_out.js takes STORYWORDS out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const STK = require("./test_fixtures/story_time_out.js");   // 📖 STORYTIME (the Pre-K/K stages in front, 2026-12-23; test_story_time.js) is taken out: this test is about the 1st–2nd path as it was built
const HTML = STK.out(require("./test_fixtures/muldiv_path_out.js").out(require("./test_fixtures/money_56_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))));   // 🏦 MONEY56 (2026-12-25) comes out first too: this file's own fixture takes it out through the Ratios path's, and the Money Path's record would differ   // ✖️ MULDIVPATH (2026-12-24, a later path: it added to the answer-card line) comes out first
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
const NBSRC = STK.nb(require("./test_fixtures/read_wait_out.js").nb(require("./test_fixtures/muldiv_path_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))));
const FIX = require("./test_fixtures/story_words_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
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
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll,
      stw: (typeof stwVis==="function") ? { stwVis, stwText, STW_TEXTS, STW_ASK } : null };`)(G, db);
  w.G = G; return w;
}
const Q = t => "\u201C" + t + "\u201D";

console.log("\n1. index.html");
const A = "// STORYWORDS_START", B = "// STORYWORDS_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one STORYWORDS block, inside STARTER_UNITS");
ok(/2026-12-23/.test(blk) && /NOTES_app_blocks\.md § STORYWORDS/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## STORYWORDS/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.story_words_path && w.STARTER_UNITS.story_words_path(), K = w.stw, TX = K.STW_TEXTS;
ok(u && u.id === "story_words_path" && u.starter === "story_words_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Story Words Path", "a new starter path: story_words_path, starterVer 1");
ok(J(u.stages.map(s => s.label)) === J(["Characters", "Setting", "Real or made up", "Main idea"]) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4]), "4 stages: characters, setting, real or made up, main idea", u.stages.map(s => s.label));
const deck = u.decks[0], cards = deck.cards, back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n), story = c => K.stwText(c.name);
ok(u.decks.length === 1 && deck.key === "Story Words" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "one deck: Story Words (flip), two new cards at a time");
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 4 && /\?$/.test(c.name)) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card is a question with a back, a family and a stage; in stage order");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique, legal keys", cards.length);
ok(J([1, 2, 3, 4].map(n => st(n).length)) === J([9, 12, 14, 12]), "cards per stage: 9, 12, 14, 12 (47)", [1, 2, 3, 4].map(n => st(n).length));
ok([1, 2, 3, 4].every(n => { const f = st(n), k = f.findIndex(story); return k >= 2 && f.slice(0, k).every(c => !story(c)) && f.slice(k).every(story); }), "in each stage the word cards come first, then the story cards");
ok(TX.length === 10 && TX.filter(s => s.made).length === 6 && new Set(TX.map(s => s.t)).size === 10 && TX.every(s => s.t && s.e && s.x && s.main && !/[.$#\[\]\/]/.test(s.t) && !/[\u201C\u201D"'<>&]/.test(s.t + s.x)), "ten little texts: six made-up stories, four with true facts; plain words only");
ok(TX.every(s => { const n = s.x.split(/\s+/).length, sen = s.x.split(/[.!?]\s*/).filter(Boolean).length; return n >= 12 && n <= 26 && sen === 3; }), "each text is three short sentences (12 to 26 words)", TX.map(s => s.x.split(/\s+/).length));
ok(TX.every(s => s.made ? (s.who && s.where) : (!s.who && !s.where && !s.when)), "a made-up story has a character and a setting card; true facts have neither");
const last = v => v.toLowerCase().split(" ").pop();
ok(TX.filter(s => s.made).every(s => ["who", "where", "when"].every(k => !s[k] || s.x.toLowerCase().indexOf(last(s[k])) >= 0)), "the character, the place and the time are in the story's own words (the child can find them)");
ok(TX.every(s => back[K.STW_ASK.real(s.t)] === (s.made ? "Made up" : "Real") && back[K.STW_ASK.main(s.t)] === s.main) && TX.filter(s => s.made).every(s => back[K.STW_ASK.who(s.t)] === s.who && back[K.STW_ASK.where(s.t)] === s.where && (s.when ? back[K.STW_ASK.when(s.t)] === s.when : back[K.STW_ASK.when(s.t)] === undefined)), "every story card's back is its text's own answer");
ok(st(1).filter(story).length === 6 && st(2).filter(story).length === 10 && st(2).filter(c => /^When /.test(c.name)).length === 4 && st(3).filter(story).length === 10 && st(4).filter(story).length === 10, "who: the 6 stories · where 6 + when 4 · real or made up: all 10 · mostly about: all 10");
ok(TX.filter(s => s.made).every(s => /can talk|can fly|bakes|snowman|dragon|Fox goes to a school/.test(s.x)), "every made-up story has something that could not really happen, so “made up” is clear from its words");
ok(back["What is a character?"] === "Who the story is about" && back["What is the setting of a story?"] === "Where and when it happens" && back["What is the big word for a made-up story?"] === "Fiction" && back["What is the big word for writing that is true?"] === "Nonfiction" && back["What is the main idea?"] === "What it is mostly about", "the word cards: character, setting, fiction, nonfiction, main idea");
ok(cards.filter(c => !story(c)).every(c => c.name.toLowerCase().indexOf(String(c.def).toLowerCase()) < 0), "no word card's question holds its own answer");
ok(cards.every(c => String(c.def).length <= 28), "every back is short", cards.filter(c => String(c.def).length > 28).map(c => c.def));
{ const lad = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "read_and_answer.json"), "utf8")), titles = Object.keys(lad.passages).map(k => lad.passages[k].title);
  ok(titles.length > 50 && TX.every(s => titles.indexOf(s.t) < 0), "no little text shares its title with a Read and answer passage"); }
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "story_words_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
ok(all.indexOf("Story Words") < 0 && !/\n  "?Story Words"?:\[/.test(HTML), "no other starter unit (and no built-in list) has a Story Words deck");
const H = w.STARTER_HOWTO["Story Words"];
ok(H && H.main.length <= 240 && H.kid.length <= 240 && TX.every(s => H.main.indexOf(s.main) < 0), "the How-to fits the box", H && H.main.length);
ok(!w.UA_ATTACH.story_words_path && !w.uaLocked(u, "lucy"), "no hook-up row: every kid joins the plain way (Mom picks the stage)");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.story_words_path && !old.stw && !old.STARTER_HOWTO["Story Words"] && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "story_words_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the hook-up rows and the other How-tos");
{ const ks = Object.keys(w.STARTER_UNITS); ok(ks.indexOf("story_words_path") === ks.indexOf("sight_words_path") + 1, "on the Add card it sits right after the Sight Words Path"); }

console.log("\n2. The front never shows the answer");
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
ok(cards.filter(story).every(c => { const s = story(c), f = txt(K.stwVis(c.name)); return f === (s.e + " " + s.t + " " + s.x) || f === (s.e + s.t + " " + s.x); }), "a story card's front is its text only: the picture, the title and the words", txt(K.stwVis(cards.filter(story)[0].name)));
ok(st(3).concat(st(4)).filter(story).every(c => K.stwVis(c.name).indexOf(c.def) < 0) && TX.every(s => !/made up|made-up|\breal\b|fiction/i.test(s.x)), "a real-or-made-up or main-idea card's back is nowhere on its front, and no text says it is real or made up");
ok(cards.filter(c => !story(c)).every(c => txt(K.stwVis(c.name)) === "\u{1F4D6}") && K.stwText("Red") === null && K.stwText(null) === null && K.stwText("Who is in " + Q("No Such Story") + "?") === null, "a word card shows an open book; any other name finds no text");

console.log("\n3. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/story_words_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.story_words_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("story_words_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Story Words");
  ok(J(it.map(i => i.prompt)) === J(["What is a character?", "Which story word means who the story is about?"]) && it.every(i => i.status === "introduction"), "stage 1: the first two character cards start learning", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})["Story Words"] === "flip" && defs["What is a character?"] === "Who the story is about" && defs[K.STW_ASK.who("Pip Digs")] === "Pip the puppy" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {})["Story Words"]) === J(H.main), "the How-to rides along to the drill");
  w.G.writes.length = 0;
  w.unitStageFormOpen("story_words_path", "kidb"); w.unitStageFormSet("stage", "3"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Story Words");
  ok(J(mx.map(i => i.prompt)) === J(["What is a made-up story?", "What does real writing give us?"]) && mx.every(i => i.status === "introduction") && w.G.writes.every(x => WR.test(x[1])), "stage 3 (a kid who knows characters and setting): the first two real-or-made-up cards start learning; targeted writes only", [(md.kidb || []).map(i => i.subject + ":" + i.prompt), w.G.writes.map(x => x[1])]);
}

console.log("\n4. The drill card");
ok(once(HTML, `if(!bigVis&&cat==="Story Words"&&typeof stwVis==="function") bigVis=stwVis(it.prompt)||"";`) && OLDHTML.indexOf("stwVis") < 0, "the picture: a Story Words card's big picture is its little story");
ok(once(require("./test_fixtures/hs_path_out.js").out(HTML), '||cat==="Story Words")&&_catMode==="flip"&&!!_vocabDef);') && OLDHTML.indexOf('cat==="Story Words"') < 0 && /\|\|cat==="[^"]+"\)&&_catMode==="flip"&&!!_vocabDef\);/.test(OLDHTML), "the answer-card line: a Story Words flip card with a back counts as an answer card, as a Calendar, Money, Clock or adding card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain (those lines untouched)");

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_STORYWORDS_START"), e = NBSRC.indexOf("  // NB_STORYWORDS_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_STORYWORDS_START") && /2026-12-23/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_STORYWORDS block, dated, writes nothing");
  { const m = /var SW_TEXTS = (\[[\s\S]*?\]);\n/.exec(NBSRC.slice(a, e)), nbTx = m ? new Function("return " + m[1])() : null;
    ok(nbTx && J(nbTx) === J(TX), "the ten texts are the same in notebooks.js and index.html, word for word"); }
  const NB = load(NBSRC), OLD = load(OLDNB), L = NB.ladders, TR = L.track("reading", JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "read_and_answer.json"), "utf8")));
  const rl = (lv) => { const s = { on: true, lv: lv, opt: false, cur: null, days: null }; return { reading: Object.assign({}, s, { lvFrom: "saved", ready: true, next: L.next(TR, s, 12, 2) }) }; };
  const kinds = (lad, ks, titles) => { lad = JSON.parse(J(lad)); lad.reading.next.items.forEach((x, i) => { x.item.kind = ks[i]; if (titles) x.item.title = titles[i]; }); return lad; };
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s) => ({ subject: "Story Words", prompt: p, status: s || "active" });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
  const page = (h) => { const i = h.indexOf('<div class="page-label">Story Words — Week'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Calendar", prompt: "What day comes after Sunday?", status: "introduction" }];
  const upTo = (n, learn) => cards.filter(c => c.stage <= n).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active"));
  // read the page back: the texts printed, the passages asked about, and the asks under each
  const asksOf = (h) => ["Who is the main character?", "Where does it happen?", "When does it happen?", "Is it real or made up?", "What is it mostly about?"].filter(q => h.indexOf(q) >= 0).map(q => q.split(" ")[0] === "Is" ? "real" : q.split(" ")[0] === "What" ? "main" : q.split(" ")[0].toLowerCase());
  const textsOf = (pg) => pg.split('<div class="sw-text"').slice(1).map(h => { h = h.split('<div class="sw-reads"')[0].split('<div class="sw-draw"')[0]; const s = TX.find(s => h.indexOf(">" + s.t + "</div>") >= 0); return { t: s ? s.t : "?", whole: !!s && h.indexOf(s.x) >= 0, asks: asksOf(h) }; });
  const readsOf = (pg) => pg.split('<div class="sw-read"').slice(1).map(h => { h = h.split('<div class="sw-draw"')[0]; const m = /— “([^”]+)”<\/div>/.exec(h); return { title: m ? m[1].replace(/&#39;|&apos;/g, "'") : "?", asks: asksOf(h) }; });
  const wordsOf = (pg) => { const m = /<div class="sw-words"[^>]*>([\s\S]*?)<\/div>/.exec(pg); return m ? txt(m[1]).replace("My story words", "").trim() : ""; };

  const KIDS = [["Lucy's", "lucy", { ladders: rl("g1") }], ["the library's (1st grade)", "zed", { kidName: "Andrew", grade: "1st grade", notebookType: "lib12", ladders: rl("g1") }], ["the library's (2nd grade)", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12", ladders: rl("g2") }]];
  KIDS.forEach(([label, kid, ex]) => {
    const exS = { ...ex, ladders: kinds(ex.ladders, ["story", "facts"]) }, learn = [K.STW_ASK.main("Bear Bakes")];
    const g1 = NB.generate(kid, ctx(kid, other.concat(upTo(4, learn)), exS)), g0 = NB.generate(kid, ctx(kid, other, exS)), o0 = OLD.generate(kid, ctx(kid, other, exS));
    const pg = page(g1.student), tx = textsOf(pg), rd = readsOf(pg), want = exS.ladders.reading.next.items.map(x => x.item.title);
    ok(pg && g1.student.split('<div class="page-label">Story Words').length === 2 && g0.student.indexOf("Story Words") < 0 && g0.student.indexOf("sw-") < 0, label + ": one Story words page for a kid with Story Words cards, none without");
    ok(J(g0) === J(o0), label + ": with no Story Words cards the whole notebook (child's and grown-up's) is byte for byte as before");
    ok(tx.length === 1 && tx[0].t === "Bear Bakes" && tx[0].whole && J(tx[0].asks) === J(["who", "where", "when", "real", "main"]), label + ": the little story is the one being learned, printed whole, with all five asks", tx);
    ok(J(rd.map(r => r.title)) === J(want) && J(rd[0].asks) === J(["who", "real", "main"]) && J(rd[1].asks) === J(["real", "main"]), label + ": this week's two Read and answer passages are asked about — a made-up story: who, real or made up, mostly about · true facts: real or made up, mostly about", rd);
    ok(wordsOf(pg) === "Character Setting Real or made up Main idea" && pg.indexOf("Draw a character in a setting") > 0, label + ": the four story words at the top; a box to draw a character in a setting", wordsOf(pg));
    const s = TX.find(s => s.t === "Bear Bakes"), body = pg.replace(s.x, "");
    ok([s.who, s.where, s.when, s.main, "Made up", "Fiction", "Nonfiction"].every(v => txt(body).replace("Bear Bakes", "").indexOf(v) < 0) && (pg.match(/class="sw-pick"[^>]*>real</g) || []).length === 3 && (pg.match(/class="sw-pick"[^>]*>made up</g) || []).length === 3 && !/sw-pick"[^>]*(checked|data-|font-weight:800)/.test(pg), label + ": no answer on the child's page — “real” and “made up” are both there to circle, drawn the same way");
    const par = g1.parent, k0 = par.indexOf("Story Words");
    ok(k0 > 0 && [s.who, s.where, s.when, s.main].every(v => par.indexOf(v) > 0) && par.indexOf("Made up — the writer invented it") > 0 && par.indexOf("Real — it gives true facts") > 0 && par.indexOf("Look back at the passage together") > 0 && g0.parent.indexOf("Story Words") < 0, label + ": the grown-up's pages have one good answer for each (a passage's real or made up from its kind; the rest: look back together)");
    const rest = g1.student.replace(pg, "");
    ok(kid === "zed" ? g1.student.length > g0.student.length : rest.replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), label + (kid === "zed" ? ": the page is added" : ": that page is the only difference in the child's book"));
  });
  { const ex = KIDS[1][2], g1 = NB.generate("zed", ctx("zed", upTo(4), ex)), g0 = NB.generate("zed", ctx("zed", [], ex)), pg = page(g1.student);
    ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), "the library notebook: the Story words page is the only difference in the child's book");
    ok(g1.student.indexOf("Story Words — Week") < g1.student.lastIndexOf('<div class="page-label">End of') && g1.student.indexOf("Story Words — Week") > g1.student.lastIndexOf("Read and Answer"), "…it comes after the Read and answer pages, and End of week stays the last page", g1.student.match(/<div class="page-label">[^<]*/g).slice(-3));
    ok(/Story words — from the 📖 Story Words Path drill cards/.test(g1.parent) && g0.parent.indexOf("Story words") < 0, "the parent guide's list names the page"); }
  // who gets what (the library notebook, 1st grade)
  const LB = { kidName: "Andrew", grade: "1st grade", notebookType: "lib12" };
  const pk = (items, extra, wk) => page(NB.generate("zed", ctx("zed", items, Object.assign({}, LB, extra || {}), wk)).student);
  { const p = pk(cards.slice(0, 2).map(c => C(c.name, "introduction")));
    ok(wordsOf(p) === "Character" && J(textsOf(p)) === J([{ t: "Pip Digs", whole: true, asks: ["who"] }]) && readsOf(p).length === 0 && p.indexOf("Draw a character from a story you like") > 0, "just joined (two word cards, no story card yet): the first story the drill will open, asked who only", [wordsOf(p), textsOf(p)]); }
  { const p = pk(upTo(1), { ladders: kinds(rl("g1"), ["facts", "poem"]) });
    ok(wordsOf(p) === "Character" && textsOf(p).every(t => J(t.asks) === J(["who"])) && readsOf(p).length === 0 && !/Where does|When does|real or made up|mostly about/.test(p), "a kid on Characters: who only — and a week whose passages are true facts and a poem is not asked about yet (nothing to ask)", [textsOf(p), readsOf(p)]); }
  { const p = pk(upTo(2), { ladders: kinds(rl("g1"), ["story", "facts"]) }), rd = readsOf(p);
    ok(wordsOf(p) === "Character Setting" && textsOf(p).every(t => t.asks.indexOf("who") >= 0 && t.asks.indexOf("where") >= 0 && t.asks.indexOf("real") < 0 && t.asks.indexOf("main") < 0) && rd.length === 1 && J(rd[0].asks) === J(["who"]), "a kid on Setting: who, where and when — never real or made up or the main idea; only the made-up passage is asked about (who)", [textsOf(p), rd]); }
  { const p = pk(upTo(3)), tx = textsOf(p);
    ok(wordsOf(p) === "Character Setting Real or made up" && tx.length === 2 && tx.every(t => t.asks.indexOf("real") >= 0 && t.asks.indexOf("main") < 0), "a kid on Real or made up, a week with no Read and answer: two little texts, no main idea yet", tx);
    const made = tx.map(t => TX.find(s => s.t === t.t).made); ok(made[0] !== made[1], "…one made-up story and one with true facts", tx.map(t => t.t)); }
  { const p = pk(st(3).slice(0, 2).map(c => C(c.name, "introduction"))), tx = textsOf(p);
    ok(wordsOf(p) === "Character Setting Real or made up" && tx.length === 1 && J(tx[0].asks) === J(["who", "where", "when", "real"]), "a kid who joined at stage 3 is asked the earlier story words too (who, where, when), not the main idea", [wordsOf(p), tx]); }
  { const p = pk(upTo(4), { ladders: kinds(rl("g1"), ["poem", "letter"]) }), rd = readsOf(p);
    ok(rd.length === 2 && rd.every(r => J(r.asks) === J(["main"])), "a poem or a letter is only asked what it is mostly about", rd); }
  { const mine = [C(K.STW_ASK.who("Fox Reads")), C(K.STW_ASK.who("The Shy Dragon")), C("What is a character?")], p = pk(mine), tx = textsOf(p);
    ok(J(tx.map(t => t.t).sort()) === J(["Fox Reads", "The Shy Dragon"]), "only texts the child has a card for are printed", tx); }
  { const p = pk([C(K.STW_ASK.main("Our Sun")), C(K.STW_ASK.main("Our Sun")), C(K.STW_ASK.real("Our Sun"))]); ok(textsOf(p).length === 1 && textsOf(p)[0].t === "Our Sun", "the same card twice is one card; one text is printed once"); }
  { const a16 = textsOf(pk(upTo(4), null, "week16")).map(t => t.t), a17 = textsOf(pk(upTo(4), null, "week17")).map(t => t.t);
    ok(J(a16) !== J(a17) && J(a16) === J(textsOf(pk(upTo(4), null, "week16")).map(t => t.t)), "the learned texts take turns: next week's are different, the same week always prints the same", [a16, a17]); }
  ok(pk([{ subject: "Vocabulary", prompt: "What is a character?", status: "active" }, { subject: "Reading", prompt: K.STW_ASK.who("Pip Digs"), status: "active" }]) === "" && pk([C("Plot"), C("Author")]) === "", "the same words in another deck, or other cards in a deck with this name, are not this unit's: no page");
  { const lad = kinds(rl("g1"), ["story", "story"], ['<b>Tom & "Jo"</b>', "Leo's Kite"]), x = NB.generate("zed", ctx("zed", upTo(4).concat([C('Who is the main character in “<i>X</i>”?')]), Object.assign({}, LB, { ladders: lad }))), p = page(x.student);
    ok(p.indexOf("<b>Tom") < 0 && p.indexOf("<i>X</i>") < 0 && p.indexOf("&lt;b&gt;Tom &amp; &quot;Jo&quot;&lt;/b&gt;") > 0, "a passage's title is printed as plain words; a card's words never reach the page"); }
  // every notebook with no Story Words cards is the same as with the block and its four calls taken out
  ok(!/swk|swWeek|SW_TEXTS|NB_STORYWORDS/.test(OLDNB) && (NBSRC.match(/^.*\/\/ NB_STORYWORDS: .*$/gm) || []).length === 4, "notebooks.js with the block and its four calls taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Story Words cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before");
  ok(["julian", "ellis", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, upTo(4))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K notebook and Ellis's and Lincoln's own notebooks have no Story words page (not built for them)");
}

console.log("\n6. The fixture");
ok(!/STORYWORDS|STW_|_stwDecks|story_words_path|stwVis|cat==="Story Words"/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/story_words_out.js takes every STORYWORDS change out of both files");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("story_words_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");
ok(require("./test_fixtures/la_first_out.js").out(HTML).indexOf("STORYWORDS") < 0 && require("./test_fixtures/money_path_out.js").nb(NBSRC).indexOf("NB_STORYWORDS") < 0, "the older paths' fixtures take it out first (la_first_out, measure_path_out and addsub_path_out for index.html, money_path_out for notebooks.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

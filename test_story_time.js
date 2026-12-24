// 📖 STORYTIME — the Pre-K/K level of the Story Words Path: four read-aloud stages in FRONT of the path (who is in the story,
// where it happens, first-next-last, could it really happen) and the Pre-K/K notebook's weekly Story time page. Andrew
// 2026-12-23, on the new units: "should any of these have a prek and kindergarden level", then, to the plan of easier first
// stages of the same units with their own notebook pages: "and coordinating notebook pages go"; his rule 2026-12-18 (everything
// a kid learns in the notebook comes from a unit that is on and feeds the drill). Made-up cards only. Run: node test_story_time.js
//   1. index.html: one STORYTIME block, dated; the six stories; 36 cards whose backs are in the story's own words
//   2. the path's record: four stages below 1 in front; every card and stage that was there is the same, in the same place
//   3. a new Pre-K kid joins at the lowest stage; ➡ walks −4 → −3 → −2 → −1 → Stage 1; targeted writes only
//   4. a family that already has the unit: ＋ Add the new stages writes the record only — a kid on Stage 2 keeps the stage
//      and every card, and no kid's list is written
//   5. the drill card: the story is on the front, the answer is not
//   6. the Pre-K/K notebook: the Story time page — only with these cards, only the asks the drill has reached, no answer on
//      the child's page, the answers in the guide; every notebook without these cards builds exactly as before; the 1st–2nd
//      Story words page never counts these cards
//   7. the fixture: test_fixtures/story_time_out.js takes STORYTIME out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
// 📖 READSKILLS (Stages 5–13 on the end of the same path, 2026-12-24, test_read_skills.js) is newer: this test checks the tree with it taken out
const RSKFIX = require("./test_fixtures/read_skills_out.js");
const HTML = RSKFIX.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
const NBSRC = RSKFIX.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FIX = require("./test_fixtures/story_time_out.js");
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
      form: () => unitStageForm, stwVis, stwText, STW_TEXTS, stk: (typeof STK_TEXTS !== "undefined") ? { STK_TEXTS, STK_ASK, STK_STAGES } : null };`)(G, db);
  w.G = G; return w;
}
const Q = t => "\u201C" + t + "\u201D";

console.log("\n1. index.html");
const A = "// STORYTIME_START", B = "// STORYTIME_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// STORYWORDS_END\n" + A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B + "// CLOCKPATH_START") > 0, "one STORYTIME block, right after the path's own block (inside STARTER_UNITS)");
ok(/2026-12-23/.test(blk) && /NOTES_app_blocks\.md § STORYTIME/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## STORYTIME/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(OLDHTML + blk === HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) + blk && OLDHTML.length + blk.length === HTML.length, "the block is the only change in index.html (no other line is touched)");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.story_words_path(), u0 = old.STARTER_UNITS.story_words_path(), K = w.stk, TX = K.STK_TEXTS;
const deck = u.decks[0], cards = deck.cards, mine = cards.filter(c => c.stage < 1), back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n);
ok(TX.length === 6 && TX.filter(s => s.real).length === 3 && new Set(TX.map(s => s.t)).size === 6 && TX.every(s => s.t && s.e && s.x && s.who && s.where && s.ev.length === 3 && !/[.$#\[\]\/]/.test(s.t) && !/[\u201C\u201D"'<>&]/.test(s.t + s.x + s.who + s.where + s.ev.join(""))), "six stories: three that could happen, three pretend; plain words only");
ok(TX.every(s => { const n = s.x.split(/\s+/).length, sen = s.x.split(/[.!?]\s*/).filter(Boolean); return n >= 12 && n <= 22 && sen.length === 3 && /^Then /.test(sen[2]); }), "each story is three short sentences to read out loud (12 to 22 words); the last begins with Then", TX.map(s => s.x.split(/\s+/).length));
const lastW = v => v.toLowerCase().split(" ").pop();
ok(TX.every(s => s.x.indexOf(s.who) === 0 && s.t.indexOf(s.who) === 0 && s.x.split(". ")[0].toLowerCase().indexOf(lastW(s.where)) > 0), "who it is about is the story's first word (and in its title); the place is said in the first sentence");
ok(TX.every(s => { const sen = s.x.toLowerCase().split(/\.\s*/); return s.ev.every((e, i) => e.indexOf(s.who + " ") === 0 && (sen[i].indexOf(" " + e.split(" ")[1] + " ") >= 0 || e === "Nell waters the seed")); }), "what happens first, next and last are the three sentences, in order, each said with the story's own doing word");
ok(TX.every(s => !/pretend|really|\breal\b|made up/i.test(s.x + s.t)) && TX.filter(s => !s.real).every(s => /pajamas|rocket|pours a cup of tea/.test(s.x)), "no story says whether it could happen; each pretend one has an animal doing what only people do");
ok(TX.every(s => w.STW_TEXTS.every(o => o.t !== s.t)), "no story shares a title with the path's own ten texts");
{ const lad = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "read_and_answer.json"), "utf8")), titles = Object.keys(lad.passages).map(k => lad.passages[k].title);
  ok(TX.every(s => titles.indexOf(s.t) < 0), "…or with a Read and answer passage"); }

console.log("\n2. The path's record");
ok(u.starterVer === 2 && u0.starterVer === 1 && u.id === "story_words_path" && u.title === u0.title && u.desc.indexOf(u0.desc) === 0 && /Pre-K and K/.test(u.desc.slice(u0.desc.length)), "starterVer 1 → 2; the same unit, its description says the Pre-K and K stages are there");
ok(J(u.stages.map(s => s.n)) === J([-4, -3, -2, -1, 1, 2, 3, 4]) && J(u.stages.slice(4)) === J(u0.stages) && u.stages.every(s => s.n !== 0), "four stages below 1 in front (−4 … −1, never 0); Stages 1–4 are what they were", u.stages.map(s => s.n));
ok(J(u.stages.slice(0, 4).map(s => s.label)) === J(["Who is in the story (Pre-K–K)", "Where it happens (Pre-K–K)", "First, next, last (Pre-K–K)", "Could it really happen? (K)"]), "who is in the story · where it happens · first, next, last · could it really happen", u.stages.slice(0, 4).map(s => s.label));
ok(J(w._ustStagesWithCards(u).map(s => s.n)) === J([-4, -3, -2, -1, 1, 2, 3, 4]), "Units lists them lowest first, then the path as it was");
ok(u.decks.length === 1 && deck.key === "Story Words" && J(Object.assign({}, deck, { cards: 0 })) === J(Object.assign({}, u0.decks[0], { cards: 0 })) && J(cards.slice(0, 47)) === J(u0.decks[0].cards) && u0.decks[0].cards.length === 47, "the same one deck; the 47 cards that were there are the same, in the same places, with the same order numbers");
ok(mine.length === 36 && J(cards.slice(47)) === J(mine) && mine.every((c, i) => c.order === 48 + i && (!i || c.stage >= mine[i - 1].stage)), "36 new cards, after them (order 48 …), in stage order");
ok(J([-4, -3, -2, -1].map(n => st(n).length)) === J([6, 6, 18, 6]), "cards per stage: 6, 6, 18, 6", [-4, -3, -2, -1].map(n => st(n).length));
ok(new Set(cards.map(c => c.name)).size === cards.length && mine.every(c => c.name && c.def && c.family && /\?$/.test(c.name) && !/[.$#\[\]\/]/.test(c.name) && String(c.def).length <= 28), "names unique and legal keys; every card is a question with a short back");
ok(TX.every(s => back[K.STK_ASK.who(s.t)] === s.who && back[K.STK_ASK.where(s.t)] === s.where && back[K.STK_ASK.first(s.t)] === s.ev[0] && back[K.STK_ASK.next(s.t)] === s.ev[1] && back[K.STK_ASK.last(s.t)] === s.ev[2] && back[K.STK_ASK.real(s.t)] === (s.real ? "Yes, it could" : "No, it is pretend")), "every card's back is its story's own answer");
ok(J(st(-2).slice(0, 3).map(c => c.name)) === J(["first", "next", "last"].map(k => K.STK_ASK[k]("Duck Takes a Bath"))) && new Set(st(-2).map(c => c.family)).size === 6 && [-4, -3, -1].every(n => new Set(st(n).map(c => c.family)).size === 1), "first, next, last: a story's three cards come together, in order (a family for each story)");
// the words the 1st–2nd Story words page looks for (notebooks.js SW_RE)
{ const m = /var SW_RE = (\{[^\n]*\});\n/.exec(NBSRC), RE = m ? new Function("return " + m[1])() : null;
  ok(RE && Object.keys(RE).length === 4 && mine.every(c => Object.keys(RE).every(k => !RE[k].test(c.name))) && u0.decks[0].cards.some(c => RE.who.test(c.name)), "no new card's name matches the 1st–2nd page's story words (character, setting, made up, mostly about)"); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "story_words_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "every other starter unit, the Add card's order and every How-to are unchanged");

console.log("\n3. A new Pre-K kid joins, and moves up");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/story_words_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.story_words_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("story_words_path", "kida");
  ok(w.form() && w.form().stage === -4, "the Start form opens on the lowest stage", w.form());
  w.unitStageFormSet("stage", "-4"); w.unitStageEnroll();
  const it = () => (md.kida || []).filter(i => i.subject === "Story Words");
  ok(J(it().map(i => i.prompt)) === J([K.STK_ASK.who("Duck Takes a Bath"), K.STK_ASK.who("Nell Plants a Seed")]) && it().every(i => i.status === "introduction" && i.answer), "stage −4: the first two who cards start learning, each with its back", it().map(i => i.prompt));
  ok(u.kidStage.kida.stage === -4 && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])) && J((md.kida_settings.cat_instructions || {})["Story Words"]) === J(w.STARTER_HOWTO["Story Words"].main), "targeted writes only; the deck's How-to (read the little story out loud) rides along", w.G.writes.map(x => x[1]));
  const bank = (md.kida_custom_items || []).map(c => c.name);
  ok(bank.length === 6 && bank.every(n => /^Who is /.test(n)), "only that stage's six cards are on the kid's list (nothing of the 1st–2nd stages)", bank);
  const walk = [];
  for (let k = 0; k < 4; k++) { const s = w.unitStageStatus(u, "kida"); walk.push([s.stage, s.next && s.next.n, s.total]);
    md.kida.forEach(i => { i.status = "active"; }); w.unitStageMoveUp("story_words_path", "kida"); md.kida.forEach(i => { i.status = "active"; }); }
  ok(J(walk) === J([[-4, -3, 6], [-3, -2, 6], [-2, -1, 18], [-1, 1, 6]]) && u.kidStage.kida.stage === 1, "➡ goes −4 → −3 → −2 → −1 → Stage 1 · Characters, by stage number, with no step of its own", [walk, u.kidStage.kida]);
  ok(it().some(i => i.prompt === "What is a character?") && w.G.writes.every(x => WR.test(x[1])), "…so a child who finishes the Pre-K/K stages goes straight on into the 1st–2nd path, on the same unit");
}

console.log("\n4. A family that already has the unit");
{ const o = boot(HTML), copy = JSON.parse(J(u0)); copy.kidStage = { lucy: { stage: 2, knows: "", subject: "", map: "", ts: 5 } }; copy.enrolled = { lucy: true };
  o.G.unitStudies.story_words_path = copy;
  const two = u0.decks[0].cards.filter(c => c.stage <= 2);
  o.G.masteryData.lucy = two.map((c, i) => ({ id: "luc_" + i, subject: "Story Words", prompt: c.name, answer: c.def, status: i < two.length - 2 ? "active" : "introduction" }));
  o.G.masteryData.lucy_custom_items = two.map(c => ({ cat: "Story Words", name: c.name }));
  const before = J(o.unitStageStatus(copy, "lucy")), md0 = J(o.G.masteryData);
  ok(J(o.suPending(copy)) === J({ cards: 36, stages: 4, settings: 0 }), "the unit's card shows ＋ Add the new stages: 36 cards, 4 stages", o.suPending(copy));
  const P = o.suPlan("story_words_path", 1);
  ok(P.ok && P.writes.length === 41 && P.writes.every(x => /^unitStudies\/story_words_path\/(decks\/0\/cards\/\d+|stages\/\d+|starterVer)$/.test(x.path)), "Mom's tap writes the record only: 36 cards, 4 stages, the version (41 writes) — nothing under mastery/, no kid's stage", P.writes.map(x => x.path).filter(p => !/cards\//.test(p)));
  ok(J(P.writes.filter(x => /cards\//.test(x.path)).map(x => +x.path.split("/").pop())) === J(mine.map((c, i) => 47 + i)) && J(P.writes.filter(x => /stages\//.test(x.path)).map(x => +x.path.split("/").pop())) === J([4, 5, 6, 7]), "the cards go in after the 47 (places 47–82), the stages after the 4: nothing that is there is moved or written over");
  ok(P.sum.kids.length === 1 && J(P.sum.kids[0].added) === "{}" && P.sum.kids[0].stage === 2, "Lucy (on Stage 2) is given none of them", P.sum.kids);
  P.writes.forEach(x => { const ks = x.path.split("/").slice(2); let t = copy; ks.slice(0, -1).forEach(k => { t = t[k]; }); t[ks[ks.length - 1]] = x.value; });
  ok(J(o.unitStageStatus(copy, "lucy")) === before && J(copy.kidStage.lucy) === J({ stage: 2, knows: "", subject: "", map: "", ts: 5 }) && J(o.G.masteryData) === md0 && o.unitStageStatus(copy, "lucy").next.n === 3, "after the tap she is on Stage 2 with the same cards and the same count, and ➡ still goes to Stage 3");
  ok(o.suPending(copy) === null && J(o._ustStagesWithCards(copy).map(s => s.n)) === J([-4, -3, -2, -1, 1, 2, 3, 4]), "the copy is current; its stages list lowest first");
}

console.log("\n5. The drill card");
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
ok(mine.every(c => { const s = w.stwText(c.name), f = txt(w.stwVis(c.name)); return s && TX.indexOf(s) >= 0 && (f === s.e + " " + s.t + " " + s.x || f === s.e + s.t + " " + s.x); }), "a Pre-K/K card's front is its story only: the picture, the title and the words to read out loud", txt(w.stwVis(mine[0].name)));
ok(st(-1).every(c => w.stwVis(c.name).indexOf(c.def) < 0), "a could-it-really-happen card's back is nowhere on its front");
ok(u0.decks[0].cards.every(c => w.stwVis(c.name) === old.stwVis(c.name)) && w.stwText("Red") === null && w.stwText(null) === null && w.stwText("Who is " + Q("No Such Story") + " about?") === null && txt(w.stwVis("Red")) === "\u{1F4D6}", "the path's own cards draw exactly as before; any other name finds no story");
ok(once(HTML, `if(!bigVis&&cat==="Story Words"&&typeof stwVis==="function") bigVis=stwVis(it.prompt)||"";`), "the drill's own lines are untouched (the same picture line draws them)");

console.log("\n6. The Pre-K/K notebook");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_STORYTIME_START"), e = NBSRC.indexOf("  // NB_STORYTIME_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_STORYTIME_START") && /2026-12-23/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_STORYTIME block, dated, writes nothing");
  { const m = /var STK_TEXTS = (\[[\s\S]*?\]);\n/.exec(NBSRC.slice(a, e)), nbTx = m ? new Function("return " + m[1])() : null;
    ok(nbTx && J(nbTx) === J(TX), "the six stories are the same in notebooks.js and index.html, word for word"); }
  const PICS = new Function("return " + /var STK_PICS = (\[[\s\S]*?\]);\n/.exec(NBSRC.slice(a, e))[1])();
  ok(PICS.length === 6 && new Set(PICS.map(p => p.w)).size === 6 && new Set(PICS.map(p => p.p)).size === 6 && new Set(PICS.map(p => p.pn)).size === 6 && PICS.every((p, i) => p.ev.length === 3 && new Set(p.ev).size === 3 && !!p.why === !TX[i].real && TX[i].where.toLowerCase().indexOf(p.pn.split(" ").pop()) >= 0), "a picture for each who, each place and each thing that happens; a reason for each pretend story");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s) => ({ subject: "Story Words", prompt: p, status: s || "active" });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + (label || "Story Time — Week")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Letters", prompt: "A", status: "introduction" }];
  const upTo = (n, learn) => mine.filter(c => c.stage <= n).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active"));
  const asks = pg => ["stk-who", "stk-where", "stk-seq", "stk-real"].filter(k => pg.indexOf('class="stk-ask ' + k + '"') >= 0).map(k => k.slice(4));
  const storyOf = pg => TX.find(s => pg.indexOf(">" + s.t + "</div>") >= 0 && pg.indexOf(s.x) >= 0);
  const picks = (pg, k) => { const h = pg.split('class="stk-ask stk-' + k + '"')[1].split('class="stk-ask ')[0].split('class="stk-draw"')[0]; return h.split('class="stk-pick"').slice(1).map(x => txt("<" + x.split("</div>")[0])); };
  const PK = [["Julian's (Pre-K)", "julian", {}], ["a new Pre-K kid's", "zed", { kidName: "Sam", grade: "Pre-K", notebookType: "", startUnits: true }]];
  { const learn = [K.STK_ASK.real("Bunny Goes to Bed")], g1 = NB.generate("julian", ctx("julian", other.concat(upTo(-1, learn)))), g0 = NB.generate("julian", ctx("julian", other)), o0 = OLD.generate("julian", ctx("julian", other));
    const pg = page(g1.student), s = storyOf(pg);
    ok(pg && g1.student.split('<div class="page-label">Story Time').length === 2 && g0.student.indexOf("Story Time") < 0 && g0.student.indexOf("stk-") < 0, "one Story time page for a kid with these cards, none without");
    ok(J(g0) === J(o0), "with no such card the whole notebook (child's and grown-up's) is byte for byte as before");
    ok(g1.student.replace(pg + "\n", "") === g0.student || g1.student.replace(pg, "").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), "that page is the only difference in the child's book");
    ok(s && s.t === "Bunny Goes to Bed" && J(asks(pg)) === J(["who", "where", "seq", "real"]) && /A grown-up reads the story out loud/.test(pg), "the story is the one being learned, printed whole to read out loud, with all four asks", [s && s.t, asks(pg)]);
    const who = picks(pg, "who"), where = picks(pg, "where"), real = picks(pg, "real");
    ok(who.length === 3 && new Set(who).size === 3 && who.filter(x => x.indexOf("Bunny") >= 0).length === 1 && where.length === 3 && new Set(where).size === 3 && where.filter(x => /a bedroom/.test(x)).length === 1, "who and where: three different pictures to circle, the right one among them once", [who, where]);
    ok(J(real.map(x => x.replace(/^\S+ /, ""))) === J(["It could really happen", "It is pretend"]) && !/stk-pick"[^>]*(checked|data-|solid|font-weight:800)/.test(pg), "could it really happen: both are there to circle, drawn the same way", real);
    const ev = pg.split('class="stk-ev"').slice(1).map(x => s.ev.findIndex(t => x.indexOf(">" + t + "<") >= 0));
    ok(ev.length === 3 && J(ev.slice().sort()) === J([0, 1, 2]) && J(ev) !== J([0, 1, 2]) && (pg.match(/class="stk-num"/g) || []).length === 3 && !/class="stk-num"[^>]*>[^<]/.test(pg), "first, next, last: the three things that happen, each with an empty box for 1, 2, 3 — not printed in story order", ev);
    const par = page(g1.parent, "Grown-Up Guide — Story Time");
    ok(par && /Bunny \((the first|the middle|the last) picture\)/.test(par) && /In her bedroom \(/.test(par) && par.indexOf("The boxes, left to right: " + ev.map(x => x + 1).join(", ")) > 0 && /No, it is pretend: a bunny does not wear pajamas/.test(par) && g0.parent.indexOf("Story Time") < 0 && g1.parent.replace(par, "") === g0.parent, "the guide ends with the answers for that story (which picture, the box numbers, why it is pretend); nothing else in the guide changes");
    ok(g1.student.indexOf("Story Time — Week") > g1.student.lastIndexOf("Daily Page"), "the page comes after the daily pages"); }
  const pk = (items, wk, kid, ex) => page(NB.generate(kid || "julian", ctx(kid || "julian", items, ex, wk)).student);
  ok(J(asks(pk(upTo(-4)))) === J(["who"]) && J(asks(pk(upTo(-3)))) === J(["who", "where"]) && J(asks(pk(upTo(-2)))) === J(["who", "where", "seq"]), "the page follows the drill: on who → who only; on where → who and where; on first-next-last → those three; never ahead");
  ok(J(asks(pk([C(K.STK_ASK.first("Cat on the Moon"), "introduction")]))) === J(["who", "where", "seq"]) && storyOf(pk([C(K.STK_ASK.first("Cat on the Moon"), "introduction")])).t === "Cat on the Moon", "a kid who joined at first-next-last is asked who and where too");
  { const p = pk([C(K.STK_ASK.who("Pig Has a Picnic")), C(K.STK_ASK.who("Max Makes a Snack"))]); ok(["Pig Has a Picnic", "Max Makes a Snack"].indexOf(storyOf(p).t) >= 0 && pk([C(K.STK_ASK.who("Pig Has a Picnic")), C(K.STK_ASK.who("Pig Has a Picnic"))]) !== "", "only a story the child has a card for is printed; the same card twice is one card"); }
  { const seen = {}; let never = true, same = true; for (let wk = 1; wk <= 30; wk++) { const p = pk(upTo(-1), "week" + wk), s = storyOf(p); seen[s.t] = 1; const ev = p.split('class="stk-ev"').slice(1).map(x => s.ev.findIndex(t => x.indexOf(">" + t + "<") >= 0)); if (J(ev) === J([0, 1, 2])) never = false; if (p !== pk(upTo(-1), "week" + wk)) same = false;
      ["who", "where"].forEach(k => { const c = picks(p, k); if (c.length !== 3 || new Set(c).size !== 3) never = false; }); }
    ok(Object.keys(seen).length === 6 && never && same, "over 30 weeks the six learned stories all take a turn; the pictures are never in story order; the same week always prints the same", Object.keys(seen)); }
  PK.slice(1).forEach(([label, kid, ex]) => { const g1 = NB.generate(kid, ctx(kid, other.concat(upTo(-4)), ex)), g0 = NB.generate(kid, ctx(kid, other, ex)), o0 = OLD.generate(kid, ctx(kid, other, ex));
    ok(J(g0) === J(o0) && (page(g1.student) !== "") === (g1.student.indexOf("Daily Page") > 0 || page(g1.student) !== ""), label + " notebook: as before without the cards" + (page(g1.student) ? "; the page prints with them" : "")); });
  ok(pk([{ subject: "Reading", prompt: K.STK_ASK.who("Pig Has a Picnic"), status: "active" }]) === "" && pk([C("Who is " + Q("No Such Story") + " about?"), C("Plot")]) === "" && pk(u0.decks[0].cards.map(c => C(c.name))) === "", "the same words in another deck, other cards in this deck, or the 1st–2nd cards alone: no Story time page");
  // the 1st–2nd notebooks
  const LB = { kidName: "Andrew", grade: "1st grade", notebookType: "lib12" }, sw = h => page(h, "Story Words — Week");
  { const one = u0.decks[0].cards.filter(c => c.stage === 1).map(c => C(c.name));
    const a1 = NB.generate("zed", ctx("zed", one, LB)), b1 = NB.generate("zed", ctx("zed", one.concat(upTo(-1)), LB));
    ok(sw(a1.student) && J(a1) === J(b1), "a 1st grader who came up through the Pre-K/K stages: the Story words page is exactly what it is without those cards (still asked who only)");
    const a2 = NB.generate("lucy", ctx("lucy", one)), b2 = NB.generate("lucy", ctx("lucy", one.concat(upTo(-1))));
    ok(J(a2) === J(b2) && J(NB.generate("zed", ctx("zed", upTo(-1), LB))) === J(NB.generate("zed", ctx("zed", [], LB))) && J(NB.generate("lucy", ctx("lucy", upTo(-1)))) === J(NB.generate("lucy", ctx("lucy", []))), "Lucy's and the library notebooks never count the Pre-K/K cards (and have no Story time page: it is the Pre-K/K notebook's)"); }
  ok(!/stkw|stkWeek|STK_|NB_STORYTIME/.test(OLDNB) && (NBSRC.match(/^.*\/\/ NB_STORYTIME: .*$/gm) || []).length === 2, "notebooks.js with the block and its two calls taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no such card every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before");
}

console.log("\n7. The fixture");
ok(!/STORYTIME|STK_|_stkCards/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/story_time_out.js takes every STORYTIME change out of both files");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("story_time_out.js") >= 0 && require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("story_time_out.js") < require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("story_words_out.js"), "test_drill_pause.js takes it out (through test_fixtures/control_chain.js), before the path's own fixture");
ok(require("./test_fixtures/story_words_out.js").out(HTML).indexOf("STORYTIME") < 0 && require("./test_fixtures/story_words_out.js").nb(NBSRC).indexOf("NB_STORYTIME") < 0, "the path's own fixture takes it out first (index.html and notebooks.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

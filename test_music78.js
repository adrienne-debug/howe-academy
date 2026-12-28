// 🎵 MUSIC78 + NB_MUSIC78 — the Music Path's 7th–8th grade stages (11 Romantic music · 12 The blues · 13 Jazz · 14 Opera ·
// 15 Musicals · 16 Instruments of the world · 17 World music styles) and the weekly Music notebook page following them.
// Adrienne 2026-12-28, on 7th–8th grade notebooks done the way 3rd–4th and 5th–6th were: "let's get that rolling"; piece 18 of
// the 7th–8th readiness check's build list; her rule 2026-12-18 (the notebook comes from a unit that is on and never runs
// ahead of the drill). Made-up kids and cards only.
// Run: node test_music78.js
//   1. index.html: one MUSIC78 block, the last thing inside MUSICPATH; the fixture takes it out and nothing else
//   2. the record: seven stages and 135 cards after the ten stages and 181 cards, which are exactly as they were
//   3. the cards: legal, unused names; a person's back; the blues backs hold what the page asks
//   4. a new kid joins at stage 11 or 14; the path goes on from stage 10; targeted writes only
//   5. notebooks.js: one NB_MUSIC78 block, no hook line; its tables are the cards; a younger child's notebook byte for byte
//   6. the Music page: listening notes, the blues, instruments of the world; never an answer; the grown-up gets the answers
//   7. taking turns, missed cards, and the look-back box
const fs = require("fs"), path = require("path"), vm = require("vm");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/music78_out.js");
const OLDHTML = FX.out(HTML), OLDSRC = FX.nb(SRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const NAMES = /\b(julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const LUCY = (() => { const i = HTML.indexOf("const MAST_LUCY_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); })();
const VOCAB = (() => { const i = HTML.indexOf("const MAST_VOCAB_DEFS={"); return HTML.slice(i, HTML.indexOf("\nif(typeof _wrSlashDefs", i)); })();
const A = "// MUSIC78_START", B = "// MUSIC78_END\n", OUTER = "// MUSICPATH_END\n";
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf(OUTER) + OUTER.length);   // the starter units and every block up to the end of the Music block
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } throw new Error("open " + n); };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys",
    "haBuildUnitInsight", "_unitCharDeck", "_unitPortrait", "_nbActKeys", "_unitActs", "mastTierAtLeast", "_mastVisNorm"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function nbUnitDays(){ return []; } function uapSpec(u,a){ return {key:a.key,title:a.title}; }
    const MAST_TIER_ORDER=["daily","every_other_day","every_third_day","weekly","bi_weekly","monthly","learned","graduated"];
    let masteryKid="kida"; ${LUCY}
    const MAST_BANK_MAP={lucy:MAST_LUCY_BANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, MAST_VOCAB_DEFS, mastFullBank, mastDefKeyOk, haKeyOk,
      S78: (typeof MUS78_STAGES!=="undefined") ? MUS78_STAGES : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// MUSICPATH_START") && HTML.slice(HTML.indexOf(B) + B.length).indexOf(OUTER) === 0, "one MUSIC78 block, the last thing inside MUSICPATH");
ok(/Adrienne 2026-12-28/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § MUSIC78/.test(blk) && !FB.test(blk) && !NAMES.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase, no kid or family name; no 🔀");
ok(/\n## MUSIC78\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(OLDHTML.length === HTML.length - blk.length && !/MUSIC78|MUS78|mus78/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture takes the whole block out and nothing else; a tree without it is returned as it is");
ok(require("./test_fixtures/control_chain.js").files().indexOf("music78_out.js") >= 0 && require("./test_fixtures/control_chain.js").stripNew(HTML).indexOf("MUSIC78") < 0, "the control chain finds the fixture");
ok(/require\("\.\/test_fixtures\/music78_out\.js"\)/.test(fs.readFileSync(path.join(__dirname, "test_music_path.js"), "utf8")), "test_music_path.js reads the tree with this block taken out, so it still checks the ten stages");

console.log("\n2. The record");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.music_path(), u0 = old.STARTER_UNITS.music_path();
const deck = u.decks[0], cards = deck.cards, mine = cards.filter(c => c.stage > 10), back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n), nm = cs => cs.map(c => c.name);
ok(u.id === "music_path" && u.title === "Music Path" && u.starterVer === 2 && u0.starterVer === 1 && u.family === "arts" && u.nbInsert === false && u.decks.length === 1 && deck.key === "Music" && deck.mode === "flip", "the same unit and the same one Music flip deck; starterVer 2, so a family's copy gets the stages by Mom's tap on ＋ Add the new stages");
ok(J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]) && J(u.stages.slice(10).map(s => s.label)) === J(["Romantic music", "The blues", "Jazz", "Opera", "Musicals", "Instruments of the world", "World music styles"]) && u.stages.every(s => s.weeklyFrom === 0 && !s.sideOnly),
  "seventeen stages: 11 Romantic music, 12 The blues, 13 Jazz, 14 Opera, 15 Musicals, 16 Instruments of the world, 17 World music styles", u.stages.slice(10).map(s => s.label));
ok(mine.length === 135 && cards.length === 316 && J([11, 12, 13, 14, 15, 16, 17].map(n => st(n).length)) === J([26, 12, 23, 20, 15, 19, 20]), "135 new cards: 26, 12, 23, 20, 15, 19, 20", [11, 12, 13, 14, 15, 16, 17].map(n => st(n).length));
ok(J(cards.slice(0, 181)) === J(u0.decks[0].cards) && J(u.stages.slice(0, 10)) === J(u0.stages) && J(u.visuals) === J(u0.visuals) && J(u.gradeStart) === J(u0.gradeStart), "the ten stages, their 181 cards, the pictures and the grade starts are exactly as they were");
ok(cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)) && mine.every(c => c.name && c.def && c.family), "every card has a name, a back and a group; in stage order, numbered on from 181");
ok(/seventeen stages from Pre-K to 8th/.test(u.desc) && /7th and 8th: Romantic music, the blues, jazz, opera, musicals/.test(u.desc) && /no recordings/.test(u.desc) && u.desc.length <= 1000, "the description names the new stages", u.desc.length);
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "music_path").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) &&
  J(old.UA_ATTACH) === J(w.UA_ATTACH) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "no other unit, hook-up row or How-to changed");

console.log("\n3. The cards");
ok(new Set(nm(cards)).size === cards.length && mine.every(c => !/[.$#\[\]\/]/.test(c.name) && w.haKeyOk(c.name) && w.mastDefKeyOk(c.name) && c.name === c.name.trim() && c.name.length <= 26), "names: unique in the deck, legal database keys, short", mine.filter(c => c.name.length > 26).map(c => c.name));
ok(mine.every(c => !w.MAST_VOCAB_DEFS[c.name] && !w.MAST_VOCAB_DEFS[c.name.toLowerCase()]), "no name is a word with a built-in back (a back is saved by name)", mine.filter(c => w.MAST_VOCAB_DEFS[c.name.toLowerCase()]).map(c => c.name));
{ const other = {}; Object.keys(old.STARTER_UNITS).filter(k => k !== "music_path").forEach(k => { try { (old.STARTER_UNITS[k]().decks || []).forEach(d => (d.cards || []).forEach(c => { other[String(c.name).toLowerCase()] = k; })); } catch (e) {} });
  ok(Object.keys(other).length > 5000 && mine.every(c => !other[c.name.toLowerCase()]), "no name is a card of another starter unit", mine.filter(c => other[c.name.toLowerCase()]).map(c => c.name + " in " + other[c.name.toLowerCase()])); }
ok(mine.every(c => c.def.length >= 12 && c.def.length <= 170 && !/[<>"]/.test(c.def) && !/\s\s|\s$/.test(c.def) && !/\.$/.test(c.def)), "each back is short, plain text, with no end dot (as the older backs)", mine.filter(c => c.def.length > 170 || /\.$/.test(c.def)).map(c => c.name));
const NBX = new Function(SRC.slice(SRC.indexOf("  // NB_MUSIC_START"), SRC.indexOf("  // NB_MUSIC_END\n")) + "\n return { muWeek, muRhythm, muKey, muBody, MUS_COMP, MUS_INST, M78_COMP, M78_WORLD, M78_HOW, M78_BARS, M78_VERSE, M78_CHORDS, M78_WORDS, M78_ASK, m78Week, m78Is };")();
const people = Object.keys(NBX.M78_COMP), yrs = n => /\((?:about )?(\d{4})\u2013(\d{4})\)/.exec(back[n]);
ok(people.length === 39 && people.every(n => back[n]) && mine.filter(c => /\(\d{4}\u2013\d{4}\)|born in \d{4}|team/.test(c.def)).every(c => NBX.M78_COMP[c.name]), "39 person cards, and every back with a life span, a birth year or a team is one of them", mine.filter(c => /\(\d{4}\u2013\d{4}\)|born in \d{4}|team/.test(c.def) && !NBX.M78_COMP[c.name]).map(c => c.name));
ok(people.every(n => { const inside = back[n].toLowerCase().indexOf(" " + n.toLowerCase() + " ") > 0, comp = /composer/.test(back[n]); return inside !== comp; }), "a person's back says composer, or else has the name inside it (so the look-back box never asks what a name means)", people.filter(n => (back[n].toLowerCase().indexOf(" " + n.toLowerCase() + " ") > 0) === /composer/.test(back[n])));
ok(people.filter(n => /born in \d{4}/.test(back[n])).length === 2 && people.filter(n => /born in \d{4}/.test(back[n])).every(n => !/composer|\bwas\b/.test(back[n])), "a living person's back has no 'was' and is never asked as 'Who was'");
ok(people.filter(n => yrs(n)).length === 35 && people.filter(n => yrs(n)).every(n => { const y = yrs(n), a = +y[2] - +y[1]; return a >= 26 && a <= 95 && +y[1] > 1700 && +y[2] < 2026; }), "each life span is a believable one", people.filter(n => yrs(n)).map(n => n + " " + (yrs(n)[2] - yrs(n)[1])).filter(x => +x.split(" ").pop() < 26 || +x.split(" ").pop() > 95));
ok(mine.every(c => !/\b(he|she|his|her)\b/i.test(c.def) || NBX.M78_COMP[c.name]), "only a person's back says he or she", mine.filter(c => /\b(he|she|his|her)\b/i.test(c.def) && !NBX.M78_COMP[c.name]).map(c => c.name));
ok(back["12-bar blues"].indexOf("I I I I, IV IV I I, V IV I I") > 0 && NBX.M78_CHORDS.join(" ") === "I I I I IV IV I I V IV I I" && /first line, the first line again, then a new line that answers/.test(back["AAB blues verse"]) &&
  /I chord/.test(back.tonic) && /IV chord/.test(back.subdominant) && /V chord/.test(back["dominant (music)"]), "the 12-bar blues back holds the chord order the page asks for, and the verse card the AAB shape");
ok(/1803\u20131869/.test(back["Hector Berlioz"]) && /1901\u20131971/.test(back["Louis Armstrong"]) && /Rigoletto/.test(back["Giuseppe Verdi"]) && /West Side Story/.test(back["Leonard Bernstein"]) && /13 strings/.test(back.koto) && /India/.test(back.sitar) && /five notes/.test(back["pentatonic scale"]), "a few backs, by name");

console.log("\n4. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/music_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.music_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("music_path", "kida"); w.unitStageFormSet("stage", "11"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Music");
  ok(J(it.map(i => i.prompt)) === J(["program music", "absolute music"]) && it.every(i => i.status === "introduction" && i.answer === back[i.prompt]) && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a 7th grader joins at Romantic music: the first two cards start, each with its back; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(w.mastFullBank("kida").Music) === J(nm(st(11))), "only stage 11's cards are on the kid's list; the other stages wait");
  const s11 = w.unitStageStatus(u, "kida");
  ok(s11 && s11.stage === 11 && s11.total === 26 && s11.next && s11.next.n === 12, "on the row: stage 11, 26 cards, The blues is next", s11 && [s11.stage, s11.total, s11.next]);
  w.G.writes.length = 0;
  w.unitStageFormOpen("music_path", "kidb"); w.unitStageFormSet("stage", "14"); w.unitStageEnroll();
  ok(J((md.kidb || []).filter(i => i.subject === "Music").map(i => i.prompt)) === J(["aria", "recitative"]) && w.G.writes.every(x => WR.test(x[1])), "an 8th grader can join at Opera: aria and recitative start");
  const s17 = w.unitStageStatus(Object.assign({}, u, { kidStage: { kidb: { stage: 17 } } }), "kidb"), s10 = w.unitStageStatus(Object.assign({}, u, { kidStage: { kidb: { stage: 10 } } }), "kidb");
  ok(s10 && s10.next && s10.next.n === 11 && s17 && !s17.next, "a child on stage 10 now has Romantic music next; stage 17 is the last", [s10 && s10.next, s17 && s17.next]);
}

console.log("\n5. notebooks.js");
const NA = "  // NB_MUSIC78_START", NBE = "  // NB_MUSIC78_END\n";
const nblk = SRC.slice(SRC.indexOf(NA), SRC.indexOf(NBE) + NBE.length);
ok(once(SRC, NA) && once(SRC, NBE) && SRC.indexOf(NA) > SRC.indexOf("  // NB_MUSIC_START") && SRC.slice(SRC.indexOf(NBE) + NBE.length).indexOf("  // NB_MUSIC_END\n") === 0, "one NB_MUSIC78 block, the last thing inside NB_MUSIC");
ok(/Adrienne 2026-12-28/.test(nblk) && /2026-12-18/.test(nblk) && /NOTES_notebook_hub_blocks\.md § NB_MUSIC78/.test(nblk) && !FB.test(nblk) && !NAMES.test(nblk) && !/\beval\s*\(/.test(nblk) && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("\n## NB_MUSIC78\n") > 0, "dated, the notes pointer and its section; no Firebase or storage, no eval");
ok(OLDSRC.length === SRC.length - nblk.length && !/MUSIC78|\bM78_|\bm78[A-Z]|\bm78-/.test(OLDSRC) && FX.nb(OLDSRC) === OLDSRC, "the fixture takes the block out and nothing else (no hook line: it wraps the page's three functions itself)");
{ const tab = people.concat(Object.keys(NBX.M78_WORLD), [NBX.M78_BARS, NBX.M78_VERSE], NBX.M78_WORDS);
  ok(new Set(tab).size === tab.length && tab.length === 135 && J(tab.slice().sort()) === J(nm(mine).sort()), "the page's tables are exactly the 135 cards, each in one table", [tab.filter(n => !back[n]), nm(mine).filter(n => tab.indexOf(n) < 0)]);
  ok(J(Object.keys(NBX.M78_WORLD)) === J(nm(st(16))) && Object.keys(NBX.M78_WORLD).every(n => NBX.M78_HOW[NBX.M78_WORLD[n][1]] && back[n].indexOf(NBX.M78_WORLD[n][0].replace(/^the |, from African roots$| of South America$/g, "").replace("America", "America")) >= 0), "every Instruments of the world card has its row, and its place is on the card's back", Object.keys(NBX.M78_WORLD).filter(n => back[n].indexOf(NBX.M78_WORLD[n][0].replace(/^the |, from African roots$| of South America$/g, "")) < 0));
  ok(people.every(n => { const r = NBX.M78_COMP[n]; return r[0] && n.indexOf(r[0].split(" ").pop()) >= 0 && r[1].length <= 60 && NBX.M78_ASK[r[2]] && J(NBX.MUS_COMP[n]) === J([r[0], r[1]]); }) && Object.keys(NBX.MUS_COMP).length === 23 + 39, "each person has a short name, one piece to find and a kind of music, and is in the page's own picker");
  const kindOf = { 11: "r", 12: "b", 13: "j", 14: "o", 15: "m", 17: "w" };
  ok(people.every(n => kindOf[cards.find(c => c.name === n).stage] === NBX.M78_COMP[n][2]), "a person's kind of music is the stage's"); }
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(OLDSRC), GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const DATES = { monday: "Dec 28", tuesday: "Dec 29", wednesday: "Dec 30", thursday: "Dec 31", friday: "Jan 1" };
const card = (subject, prompt, status, more) => Object.assign({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 }, more || {});
const mu = (n, s, more) => card("Music", n, s, more);
const ctxOf = (items, extra, wk) => Object.assign({ kidName: "Sam", weekNum: "week" + (wk || 17), weekDates: "Dec 28 – Jan 1", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, reviewCap: 2, extraPages: {} }, extra || {});
const LIB = (g, t) => ["zed", { kidName: "Sam", grade: g, notebookType: t }];
const WHO = [[preK, {}], [kinder, {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], LIB("2nd grade", "lib12"), LIB("4th grade", "lib34"), LIB("6th grade", "lib56"), LIB("7th grade", "lib78")].filter(x => x[0]);
{ let same = 0; const diff = [];
  const young = [mu("drum"), mu("piano"), mu("flute", "introduction"), mu("loud sound")];
  const mid = [mu("trombone"), mu("brass family"), mu("quarter note"), mu("half note"), mu("whole note"), mu("staff"), mu("treble line 1"), mu("treble line 2"), mu("treble space 1", "introduction"), mu("Ludwig van Beethoven"), mu("allegro"), mu("syncopation", "introduction", { recentMiss: 2 })];
  const all10 = cards.slice(0, 181).map(c => mu(c.name));
  const sets = [[], young, mid, all10, [mu("sitar", "parked"), card("Vocabulary", "sitar"), card("Science", "12-bar blues", "introduction"), card("Art Words", "Giuseppe Verdi")]];
  WHO.forEach(([kid, extra]) => sets.forEach((items, n) => [17, 18].forEach(wk => { const a = NEW.generate(kid, ctxOf(items, extra, wk)), b = OLD.generate(kid, ctxOf(items, extra, wk)); if (a.student === b.student && a.parent === b.parent) same++; else diff.push(kid + "#" + n + "/" + wk); })));
  ok(same === WHO.length * sets.length * 2 && !diff.length, "a child with no card of stages 11–17 (none, the ten stages' cards, a parked one, the same name in another deck): the same notebook, byte for byte (" + same + " books)", diff);
}

console.log("\n6. The Music page");
const pagesOf = (h) => h.replace(/\n<\/body>\n<\/html>\s*$/, "").split('<div class="page-label">').slice(1).map(p => p.replace(/\s+$/, "")), musPage = (g) => pagesOf(g.student).filter(p => /^Music — Week/.test(p));
const boxesOf = (p) => (p.match(/class="mu-box (?:mu-[a-z]+ )?(?:m78-|mu-)[a-z]+/g) || []).map(x => x.split(/mu-box (?:mu-listen )?/)[1]);
const wk = (items, n) => NBX.muWeek({ masteryItems: items }, "week" + n);
{ const items = [mu("program music"), mu("tone poem"), mu("nocturne", "introduction"), mu("Hector Berlioz", "introduction"), mu("Franz Liszt"), mu("quarter note"), mu("half note"), mu("treble line 1"), mu("cello")];
  const g = NEW.generate("zed", ctxOf(items, LIB("7th grade", "lib78")[1])), o = OLD.generate("zed", ctxOf(items, LIB("7th grade", "lib78")[1])), P = musPage(g);
  ok(P.length === 1 && musPage(o).length === 1 && pagesOf(g.student).length === pagesOf(o.student).length, "7th grade notebook: still one Music page (no page is added)");
  ok(J(boxesOf(P[0])) === J(["mu-inst", "m78-listen", "mu-words"]), "an instrument to look at, Listen and take notes, My music words", boxesOf(P[0]));
  ok(/Listen and take notes/.test(P[0]) && /Hector Berlioz/.test(P[0]) && /Symphonie fantastique: A Ball/.test(P[0]) && /Which instruments or voices do you hear\?/.test(P[0]) && /What story or scene could this music be telling\?/.test(P[0]) && /What changes as the music goes on\?/.test(P[0]) && P[0].split('class="m78-line"').length === 5,
    "the piece of the person being learned, three asks (the middle one fits Romantic music) and four lines to write on");
  ok(!/Circle what you hear/.test(P[0]) && !/1803/.test(P[0]) && !/from France/.test(P[0]) && !/mu-free/.test(P[0]), "no circle-and-draw for the older child, no drawing box left over, and the card's back is not printed");
  ok(/>nocturne</.test(P[0]) && /Listen · Berlioz: Find any recording of Symphonie fantastique/.test(g.parent) && /Notes can be a few words each\./.test(g.parent), "the word being learned is on My music words; the guide tells the grown-up how to find the piece");
  ok(pagesOf(g.student).filter(p => !/^Music — Week/.test(p)).join("") === pagesOf(o.student).filter(p => !/^Music — Week/.test(p)).join(""), "every other page is the same"); }
{ const items = [mu("the blues"), mu("call and response"), mu("12-bar blues", "introduction"), mu("AAB blues verse", "introduction"), mu("blue note"), mu("Bessie Smith"), mu("tonic")];
  const g = NEW.generate("zed", ctxOf(items, LIB("7th grade", "lib78")[1])), P = musPage(g)[0] || "";
  ok(J(boxesOf(P)) === J(["m78-listen", "m78-blues", "mu-words"]), "the blues cards: Listen and take notes, The blues, My music words", boxesOf(P));
  ok(P.split('class="m78-bar"').length === 13 && /Write the chord for each bar: I, IV or V\./.test(P) && /Write a blues verse of your own\. Line 1 tells a trouble\. Line 2 says it again\. Line 3 answers it\./.test(P) && /Which line do you hear twice\?/.test(P), "twelve empty bars to fill and a verse to write; the listening ask fits a blues");
  ok(!/I I I I|IV IV|V IV I I/.test(P) && !/>12-bar blues<\/span><\/div>\n    <div style="font-size:14\.5px;font-weight:700/.test(P) && !/class="mu-word"[^>]*>(12-bar blues|AAB blues verse)</.test(P), "the chord order is never on the child's page, and the two blues cards are not asked again as words");
  ok(/The blues: Bars 1 to 12: I I I I \| IV IV I I \| V IV I I\. The verse: any words are right when line 2 says line 1 again and line 3 answers them\./.test(g.parent), "the grown-up gets the chord order and what makes a verse right");
  const only = wk([mu("12-bar blues", "introduction"), mu("the blues")], 5), b = NBX.muBody(only, "");
  ok(only.blues.bars && !only.blues.verse && /m78-bars/.test(b) && !/Write a blues verse/.test(b) && /count the twelve bars out loud/.test(b), "before the verse card is reached the page does not ask for a verse"); }
{ const items = [mu("sitar"), mu("tabla"), mu("djembe", "introduction"), mu("koto", "introduction"), mu("steel pan"), mu("folk music"), mu("raga", "introduction"), mu("Giuseppe Verdi"), mu("aria")];
  const g = NEW.generate("zed", ctxOf(items, LIB("8th grade", "lib78")[1])), P = musPage(g)[0] || "", names = (P.match(/class="m78-name"[^>]*>([^<]+)</g) || []).map(x => x.split(">")[1].replace("<", ""));
  ok(J(boxesOf(P)) === J(["m78-listen", "m78-world", "mu-words"]) && J(names) === J(["djembe", "koto", "sitar"]), "world cards: Listen and take notes, Instruments of the world (the two being learned first, three in all), My music words", [boxesOf(P), names]);
  ok(/What kind of voice sings: high or low, one or many\?/.test(P) && /Rigoletto: La donna \u00E8 mobile/.test(P) && /Write where each one is from and circle how it is played\. Then find the places on a map or a globe\./.test(P), "the listening ask fits an opera; the instruments ask where from and how played");
  ok(!/West Africa|Japan|India/.test(P) && !/class="mu-word"[^>]*>(sitar|tabla|djembe|koto|steel pan)</.test(P) && /class="mu-word"[^>]*>raga</.test(P), "no place is printed on the child's page; an instrument is not asked again as a word");
  ok(/Instruments of the world: djembe: West Africa, hit or click\. koto: Japan, pluck or strum\. sitar: India, pluck or strum\. To hear one, search for its name with a grown-up\./.test(g.parent), "the grown-up gets each place and way of playing");
  const two = wk([mu("sitar", "introduction"), mu("tabla", "introduction")], 5), b2 = NBX.muBody(two, "");
  ok(J(two.boxes) === J(["world"]) && /m78-world/.test(b2) && /mu-free/.test(b2), "only instruments so far: their box and the page's drawing box"); }
{ [[preK, {}], ["lucy", {}], LIB("4th grade", "lib34")].filter(x => x[0]).forEach(([kid, extra]) => {
    const g = NEW.generate(kid, ctxOf([mu("drum"), mu("Miles Davis", "introduction"), mu("jazz")], extra)), P = musPage(g)[0] || "";
    ok(/Listen and take notes/.test(P) && /Miles Davis/.test(P) && /So What/.test(P) && /Which instrument or voice leads\?/.test(P), kid + ": a child of any notebook who is on the jazz cards gets the jazz listening box"); }); }

console.log("\n7. Turns, missed cards and the look-back box");
{ const all = cards.map(c => mu(c.name));
  const seenB = [], seenW = []; let three = true, people2 = new Set();
  for (let n = 1; n <= 30; n++) { const x = wk(all, n); if (x.boxes.indexOf("blues") >= 0) seenB.push(n); if (x.boxes.indexOf("world") >= 0) seenW.push(n); if (x.boxes.length > 3) three = false; if (x.comp) people2.add(x.comp.name); }
  ok(three && J(seenB.slice(0, 3)) === J([1, 4, 7]) && J(seenW.slice(0, 3)) === J([2, 5, 8]), "a child who has learned every card: three boxes a week; The blues comes one week in three and Instruments of the world another", [seenB, seenW]);
  ok(J(wk(all, 5)) === J(wk(all, 5)) && wk(all, 3).m78 === true, "the same week prints the same page");
  const seenI = new Set(); for (let n = 2; n <= 200; n += 3) (wk(all, n).world || []).forEach(x => seenI.add(x));
  ok(seenI.size === 19, "over the weeks every world instrument takes a turn", seenI.size);
  const l = wk(all.map(c => c.prompt === "koto" || c.prompt === "AAB blues verse" ? mu(c.prompt, "introduction") : c), 6);
  ok(l.boxes.indexOf("blues") >= 0 && l.boxes.indexOf("world") >= 0 && l.boxes.length === 3 && l.world[0] === "koto", "a card being learned brings its box that week, whatever the turn", l.boxes);
  const w0 = wk(cards.slice(0, 181).map(c => mu(c.name)), 5);
  ok(!w0.m78 && !w0.blues && !w0.world && !(w0.comp && w0.comp.notes), "a child on the ten stages only: the page's own answer, untouched");
  const miss = [mu("jazz"), mu("big band"), mu("quarter note"), mu("half note"), mu("treble line 1"), mu("cello"), mu("Louis Armstrong"), mu("sitar", "active", { recentMiss: 2 }), mu("tabla"), mu("koto")];
  const gm = NEW.generate("zed", ctxOf(miss, LIB("7th grade", "lib78")[1], 18)), gn = NEW.generate("zed", ctxOf(miss.map(c => Object.assign({}, c, { recentMiss: 0 })), LIB("7th grade", "lib78")[1], 18));
  ok(/m78-world/.test(musPage(gm)[0]) && !/m78-world/.test(musPage(gn)[0]) && /class="m78-name"[^>]*>sitar</.test(musPage(gm)[0]), "a world instrument the child missed in the drill comes back on the page that week (the missed-cards rule), though it is not its turn"); }
{ // the look-back box's own question maker, cut out of notebooks.js
  const a = SRC.indexOf("  var LBK_CUR = null;"), b = SRC.indexOf("  // a 1st-grade fact is no use");
  const lbkAsk = (a > 0 && b > a) ? new Function(SRC.slice(a, b) + "\n return lbkAsk;")() : null;
  const asked = mine.map(c => ({ c, q: lbkAsk && lbkAsk({ subject: "Music", prompt: c.name, answer: c.def }) }));
  ok(lbkAsk && asked.filter(x => x.q).length >= 100, "the look-back box can ask most of the new cards", asked.filter(x => x.q).length);
  ok(asked.filter(x => NBX.M78_COMP[x.c.name] && x.q).every(x => x.q.q === "Who was " + x.c.name + "?" && /composer/.test(x.c.def) && yrs(x.c.name)) && asked.filter(x => NBX.M78_COMP[x.c.name] && x.q).length >= 25, "a person is asked only as Who was …?, and only someone who composed and has died", asked.filter(x => NBX.M78_COMP[x.c.name] && x.q && x.q.q !== "Who was " + x.c.name + "?").map(x => x.q.q));
  ok(asked.filter(x => !NBX.M78_COMP[x.c.name] && x.q).every(x => /^In music, what does \u201C.+\u201D mean\?$/.test(x.q.q)), "a word is asked as In music, what does … mean?"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🎵 MUSICPATH + NB_MUSIC — the Music Path (instruments, notes and composers as a unit for every grade) and its weekly Music
// notebook page. Andrew 2026-12-24, on the "Missing subjects, Pre-K to 8th" list of the 3rd–4th readiness report (no unit at
// any grade for music): "send out tons of sessions and get all the things built and done"; his rule 2026-12-18 (everything a
// kid learns in the notebook comes from a unit that is on and feeds the drill). Made-up kids and cards only.
// Run: node test_music_path.js
//   1. index.html: one MUSICPATH block, dated, right after the starter units; the fixture takes it out and nothing else
//   2. the record: ten stages, one Music flip deck, 181 cards with legal, unused names; no other unit changed
//   3. Pre-K–K stages: a picture on every card, a back Fact time can ask
//   4. the tables and drawings: every instrument, note, staff place and composer card has its row; a picture never answers
//   5. a new kid joins at any stage; targeted writes only
//   6. notebooks.js: one NB_MUSIC block + five hook lines; the same MUSDRAW text; byte for byte without Music cards
//   7. the Music page: only the kinds of card the child has, learning first, never an answer; the grown-up gets the answers
//   8. the rhythm maker: measures of four beats from the child's own notes
const fs = require("fs"), path = require("path"), vm = require("vm");
const M78 = require("./test_fixtures/music78_out.js");   // 🎵 MUSIC78 (2026-12-28, the 7th–8th grade stages) sits inside these blocks: taken out first, so this file checks the ten stages as they were
const HTML = M78.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), SRC = M78.nb(require("./test_fixtures/miss_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")));   // 🔁 MISSBACK (2026-12-27) asks this block by name: taken out first
const FX = require("./test_fixtures/music_path_out.js");
const OLDHTML = FX.out(HTML), OLDSRC = FX.nb(SRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const NAMES = /\b(adrienne|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const LUCY = (() => { const i = HTML.indexOf("const MAST_LUCY_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); })();
const VOCAB = (() => { const i = HTML.indexOf("const MAST_VOCAB_DEFS={"); return HTML.slice(i, HTML.indexOf("\nif(typeof _wrSlashDefs", i)); })();
const FT = (() => { const i = HTML.indexOf("const FT_MIN_BACK="); return HTML.slice(i, HTML.indexOf("function _ftAttr(", i)); })();
const A = "// MUSICPATH_START", B = "// MUSICPATH_END\n", END = "// STARTER_UNITS_END\n", NEXT = HTML.slice(HTML.indexOf("// MUSICPATH_END\n") + 17).split("\n")[0] + "\n";   // the line right after the block (the next block's first line)
function boot(src) {
  const has = src.indexOf(A) >= 0;
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), has ? src.indexOf(B) + B.length : src.indexOf(NEXT));   // both trees stop at the same place   // through the blocks that follow the starter units (they need nothing else), the Music block last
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
    ${FT}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, MAST_VOCAB_DEFS, mastFullBank, mastDefKeyOk, haKeyOk, ftIsFactCard, ftBlank, _mastVisNorm,
      mu: (typeof MUS_STAGES!=="undefined") ? { MUS_STAGES, MUS_EMOJI, MUS_INST, MUS_NOTE, MUS_STAFF, MUS_COMP, MUS_DRAWN, musPic, musStaffSvg, musRhythmSvg, MUS_UNIT_ID, MUS_DECK } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf(END) && HTML.indexOf(B) < HTML.indexOf("\nfunction renderUnits(el){"), "one MUSICPATH block, after the starter units (outside the region the older unit tests cut out), before the Units page");
ok(/2026-12-24/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § MUSICPATH/.test(blk) && !FB.test(blk) && !NAMES.test(blk.replace(/Andrew/g, "")) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase, no kid or family name; no 🔀");
ok(/\n## MUSICPATH\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(OLDHTML.length === HTML.length - blk.length && !/MUSICPATH|MUS_|musPic|music_path/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the fixture takes the whole block out and nothing else; a tree without it is returned as it is");
ok(require("./test_fixtures/control_chain.js").files().indexOf("music_path_out.js") >= 0 && require("./test_fixtures/control_chain.js").stripNew(HTML).indexOf("MUSICPATH") < 0, "the control chain finds the fixture");

console.log("\n2. The record");
const w = boot(HTML), old = boot(OLDHTML), M = w.mu, u = w.STARTER_UNITS.music_path && w.STARTER_UNITS.music_path();
ok(u && u.id === "music_path" && u.starter === "music_path" && u.starterVer === 1 && u.title === "Music Path" && u.nbInsert === false && u.family === "arts", "a starter unit: music_path, Music Path, in the arts family; its notebook page is NB_MUSIC, so the plain unit block is off");
ok(J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) && u.stages.every(s => s.weeklyFrom === 0) &&
  J(u.stages.map(s => s.label)) === J(["Instruments I know", "Sound words", "Instrument families", "Beat and notes", "First composers", "The staff and note names", "Music words", "The orchestra and voices", "More composers and their times", "Keys, scales and the bass staff"]),
  "ten stages, numbered 1–10, youngest first", u.stages.map(s => s.label));
const deck = u.decks[0], cards = deck.cards, back = {}; cards.forEach(c => back[c.name] = c.def);
const st = n => cards.filter(c => c.stage === n), nm = cs => cs.map(c => c.name);
ok(u.decks.length === 1 && deck.key === "Music" && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "one deck: Music (flip), two new cards at a time");
ok(cards.length === 181 && J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => st(n).length)) === J([12, 12, 17, 14, 9, 19, 28, 23, 19, 28]), "181 cards: 12, 12, 17, 14, 9, 19, 28, 23, 19, 28", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => st(n).length));
ok(cards.every(c => c.name && typeof c.def === "string" && c.def && c.family) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back and a group; in stage order");
ok(new Set(nm(cards)).size === cards.length && cards.every(c => !/[.$#\[\]\/]/.test(c.name) && w.haKeyOk(c.name) && w.mastDefKeyOk(c.name) && c.name === c.name.trim() && c.name.length <= 26), "names: unique, legal database keys, short", cards.filter(c => c.name.length > 26).map(c => c.name));
ok(cards.every(c => !w.MAST_VOCAB_DEFS[c.name] && !w.MAST_VOCAB_DEFS[c.name.toLowerCase()]), "no card's name is a word with a built-in back (a back is saved by name)", cards.filter(c => w.MAST_VOCAB_DEFS[c.name.toLowerCase()]).map(c => c.name));
ok(cards.every(c => !/\b(he|she|his|her)\b/i.test(c.def) || /composer|pianist|born in/.test(c.def)), "only a composer's back says he or she");
ok(back["quarter note"] === "1 beat. Its head is filled in and it has a stem" && back["treble line 1"].charAt(0) === "E" && back["piano (p)"] === "soft" && back.allegro === "fast and lively" && /1756\u20131791/.test(back["Wolfgang Amadeus Mozart"]) && /Peter and the Wolf/.test(back["Sergei Prokofiev"]), "a few backs, by name");
const H = w.STARTER_HOWTO.Music;
ok(H && H.main.length <= 240 && H.kid.length <= 240, "the How-to fits the box", H && H.main.length);
ok(!old.STARTER_UNITS.music_path && !old.mu && !old.STARTER_HOWTO.Music && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "music_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "no other unit, hook-up row or How-to changed");
{ const others = [].concat(...Object.keys(old.STARTER_UNITS).map(k => { try { const x = old.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(others.indexOf("Music") < 0 && !/"Music"/.test(OLDHTML), "no other unit or deck is called Music"); }
ok(u.desc.length <= 900 && /no recordings/.test(u.desc) && !w.UA_ATTACH.music_path, "the description says the app has no recordings; no hook-up row");
ok(J(Object.keys(u.gradeStart)) === J(["3", "4", "5", "6", "7", "8", "PreK", "K"]) && !u.gradeStart["1"] && !u.gradeStart["2"] && Object.keys(u.gradeStart).every(g => st(u.gradeStart[g].stage).length && u.gradeStart[g].what) && u.gradeStart.PreK.stage === 1 && u.gradeStart["8"].stage === 10, "a starting stage for each grade (Pre-K, K, 3rd–8th); 1st and 2nd are left to the one-tap start, which has its own cap", Object.keys(u.gradeStart));

console.log("\n3. Pre-K and Kindergarten stages");
const V = u.visuals, pk = st(1).concat(st(2));
ok(pk.every(c => V["Music_" + c.name]), "every card of stages 1 and 2 has a picture", pk.filter(c => !V["Music_" + c.name]).map(c => c.name));
ok(pk.every(c => w.ftIsFactCard({ preK: true, mode: "flip", back: c.def }) && /^[A-Z].*\.$/.test(c.def) && c.def.length <= 60), "each back is one or two short sentences that Fact time takes", pk.filter(c => !w.ftIsFactCard({ preK: true, mode: "flip", back: c.def })).map(c => c.name));
ok(pk.every(c => { const b = w.ftBlank(c.def); return b && b.word.length >= 3 && b.ask.length >= 12; }), "Fact time can ask each one with its last key word left off", pk.filter(c => !w.ftBlank(c.def)).map(c => c.name));
ok(J(w.ftBlank(back.violin)) === J({ ask: "You play a violin with a …", word: "bow" }) && w.ftBlank(back["soft sound"]).word === "whisper", "for example: You play a violin with a … (bow)");
ok(st(1).every(c => M.MUS_INST[c.name]) && J([...new Set(nm(st(1)).map(n => M.MUS_INST[n][0]))].sort()) === J(["B", "K", "P", "S", "W"]), "stage 1 is twelve instruments, from every family");

console.log("\n4. The tables and the drawings");
const famOf = c => c.family, inFam = re => cards.filter(c => re.test(famOf(c)));
ok(Object.keys(M.MUS_INST).every(n => back[n]) && Object.keys(M.MUS_NOTE).every(n => back[n]) && Object.keys(M.MUS_STAFF).every(n => back[n]) && Object.keys(M.MUS_COMP).every(n => back[n]), "every row of the four tables is a card");
ok(cards.filter(c => / note$| rest$/.test(c.name) && !/^music /.test(c.name)).every(c => M.MUS_NOTE[c.name]) && Object.keys(M.MUS_NOTE).length === 11, "every note and rest card has its row (11)");
ok(cards.filter(c => /^(treble|bass) (line|space) \d$/.test(c.name)).length === 18 && cards.filter(c => /^(treble|bass) (line|space) \d$/.test(c.name) || c.name === "middle C").every(c => M.MUS_STAFF[c.name]) && Object.keys(M.MUS_STAFF).length === 19, "every staff place has its row (18 lines and spaces + middle C)");
ok(inFam(/omposers/).filter(c => c.name !== "composer").every(c => M.MUS_COMP[c.name]) && Object.keys(M.MUS_COMP).length === 23 && Object.keys(M.MUS_COMP).every(n => M.MUS_COMP[n][0] && n.indexOf(M.MUS_COMP[n][0].split(" ").pop()) >= 0 && M.MUS_COMP[n][1].length <= 60), "every composer card has its row: a short name and one piece to listen to (23)");
ok(Object.keys(M.MUS_STAFF).every(n => back[n].charAt(0) === M.MUS_STAFF[n][2] && /^[A-G]\. /.test(back[n])), "a staff card's back starts with the letter the table holds");
{ const L = "CDEFGAB", letter = (clef, step) => L[((clef === "t" ? 2 : 4) + step + 70) % 7];   // the bottom line is E (treble) or G (bass); one step up = the next letter
  ok(Object.keys(M.MUS_STAFF).every(n => letter(M.MUS_STAFF[n][0], M.MUS_STAFF[n][1]) === M.MUS_STAFF[n][2]), "each letter is right for its clef and its place, counted from the bottom line", Object.keys(M.MUS_STAFF).filter(n => letter(M.MUS_STAFF[n][0], M.MUS_STAFF[n][1]) !== M.MUS_STAFF[n][2])); }
{ const BEATS = { 0.25: /^a quarter of a beat/, 0.5: /^half a beat/, 1: /^1 beat/, 1.5: /^one and a half beats/, 2: /^2 beats/, 3: /^3 beats/, 4: /^4 beats/ };
  ok(Object.keys(M.MUS_NOTE).every(n => BEATS[M.MUS_NOTE[n][1]].test(back[n]) && /r$/.test(M.MUS_NOTE[n][0]) === / rest$/.test(n)), "a note's beats in the table are the beats on its back", Object.keys(M.MUS_NOTE).filter(n => !BEATS[M.MUS_NOTE[n][1]].test(back[n]))); }
{ const FAMWORD = { S: "string", W: "woodwind", B: "brass", P: "percussion" };
  ok(["cello", "harp", "double bass", "clarinet", "recorder", "trombone", "tuba", "French horn", "cymbals"].every(n => { const c = cards.find(x => x.name === n); return ({ Strings: "S", Woodwinds: "W", Brass: "B", "Percussion and keys": "P" })[c.family] === M.MUS_INST[n][0]; }) &&
    Object.keys(FAMWORD).every(k => { const b = back[FAMWORD[k] + " family"]; return Object.keys(M.MUS_INST).filter(n => new RegExp("\\b" + n + "\\b").test(b)).every(n => M.MUS_INST[n][0] === k); }), "an instrument's family in the table agrees with its group and with the family cards"); }
const pics = Object.keys(V), svgOf = k => (V[k] && V[k].svg) ? decodeURIComponent(V[k].svg.replace("data:image/svg+xml;utf8,", "")) : "";
ok(pics.every(k => /^Music_/.test(k) && back[k.slice(6)]) && pics.every(k => typeof V[k] === "string" ? V[k] === M.MUS_EMOJI[k.slice(6)] : (/^data:image\/svg\+xml;utf8,/.test(V[k].svg) && V[k].credit === "")), "every picture belongs to a card: an emoji, or a drawing made here");
ok(Object.keys(M.MUS_NOTE).concat(Object.keys(M.MUS_STAFF), Object.keys(M.MUS_DRAWN), ["staff", "treble clef", "bass clef", "measure", "bar line", "repeat sign", "time signature", "four-four time", "three-four time", "two-four time", "six-eight time", "sharp sign", "flat sign", "natural sign", "key signature", "fermata", "crescendo", "decrescendo", "staccato", "musical tie", "slur", "ledger line"]).every(n => svgOf("Music_" + n)), "the notes, rests, staff places, signs and six instruments are drawn");
ok(pics.filter(k => V[k].svg).every(k => { const s = svgOf(k); return /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+">/.test(s) && /<\/svg>$/.test(s) && s.split("<g").length === s.split("</g>").length && !/NaN|undefined/.test(s); }), "each drawing is a whole SVG");
ok(Object.keys(M.MUS_STAFF).every(n => !/<text/.test(svgOf("Music_" + n))) && pics.filter(k => V[k].svg && !/ time$|time signature/.test(k)).every(k => !/<text/.test(svgOf(k))), "a staff picture shows where the note sits and never its letter (only a time signature has numbers)");
ok(svgOf("Music_treble line 1") !== svgOf("Music_treble line 2") && new Set(Object.keys(M.MUS_STAFF).map(n => svgOf("Music_" + n))).size === 19 && new Set(Object.keys(M.MUS_NOTE).map(n => svgOf("Music_" + n))).size === 11, "every staff place and every note has its own drawing");
ok(w._mastVisNorm(V["Music_quarter note"], "live").img === V["Music_quarter note"].svg && w._mastVisNorm(V.Music_drum, "live").emoji === "\u{1F941}", "the drill shows a drawing as the card's picture, an emoji as an emoji");
ok(J(u).length < 125000, "the family's copy of the unit stays small (under 125 KB)", J(u).length);

console.log("\n5. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/music_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.music_path = u; const md = w.G.masteryData;
  ok(!w.uaLocked(u, "kida") && !w.uaSpec(u, "kida"), "the plain way: a grown-up picks the stage");
  w.unitStageFormOpen("music_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Music");
  ok(J(it.map(i => i.prompt)) === J(["drum", "bell"]) && it.every(i => i.status === "introduction" && i.answer === back[i.prompt]), "stage 1: drum and bell start learning, each with its back", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {}).Music === "flip" && defs.piano === back.piano && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(w.mastFullBank("kida").Music) === J(nm(st(1))), "only stage 1's cards are on the kid's list; the other stages wait");
  w.G.writes.length = 0;
  w.unitStageFormOpen("music_path", "kidb"); w.unitStageFormSet("stage", "6"); w.unitStageEnroll();
  const mb = (md.kidb || []).filter(i => i.subject === "Music");
  ok(J(mb.map(i => i.prompt)) === J(["staff", "treble clef"]) && w.G.writes.every(x => WR.test(x[1])) && u.kidStage.kidb.stage === 6, "an older kid can join at The staff and note names: staff and treble clef start", mb.map(i => i.prompt));
  const stt = w.unitStageStatus(u, "kidb");
  ok(stt && stt.stage === 6 && stt.total === 19 && stt.next && stt.next.n === 7, "on the row: stage 6 of 10, 19 cards, Music words is next", stt && [stt.stage, stt.total, stt.next]);
}

console.log("\n6. notebooks.js");
const NA = "  // NB_MUSIC_START", NBE = "  // NB_MUSIC_END\n";
const nblk = SRC.slice(SRC.indexOf(NA), SRC.indexOf(NBE) + NBE.length);
ok(once(SRC, NA) && once(SRC, NBE) && SRC.indexOf(NBE) < SRC.indexOf("  // NB_CLOCKPATH_START") && SRC.indexOf(NA) > SRC.indexOf("  // NB_CALSTAGE"), "one NB_MUSIC block, with the other weekly path pages (before the Telling time page's)");
ok(/2026-12-24/.test(nblk) && /2026-12-18/.test(nblk) && /NOTES_notebook_hub_blocks\.md § NB_MUSIC/.test(nblk) && !FB.test(nblk) && !NAMES.test(nblk.replace(/Andrew|Lucy\u2019s|Lucy's/g, "")) && !/\beval\s*\(/.test(nblk) && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("\n## NB_MUSIC\n") > 0, "dated, the notes pointer and its section; no Firebase or storage, no eval");
ok(FX.HOOKS.length === 5 && FX.HOOKS.every(h => once(SRC, h)) && SRC.split("muWeek(").length === 5 && SRC.split("// NB_MUSIC:").length === 6, "five hook lines: the Pre-K / K notebook (page, guide), Lucy's (page, Companion), the library notebooks (page and guide line)");
ok(!/NB_MUSIC|muWeek|MUS_INST|musPic/.test(OLDSRC) && OLDSRC.length === SRC.length - nblk.length - FX.HOOKS.join("").length && FX.nb(OLDSRC) === OLDSRC, "the fixture takes the block and the five lines out, and nothing else");
const drawOf = (s, a, b, ind) => s.slice(s.indexOf(a), s.indexOf(b) + b.length).split("\n").map(l => ind ? l.replace(/^  /, "") : l).join("\n");
ok(once(HTML, "// MUSDRAW_START") && once(SRC, "// MUSDRAW_START") && drawOf(HTML, "// MUSDRAW_START", "// MUSDRAW_END") === drawOf(SRC, "  // MUSDRAW_START", "  // MUSDRAW_END", true).replace(/^  /, "") && drawOf(HTML, "// MUSDRAW_START", "// MUSDRAW_END").length > 9000, "MUSDRAW (the tables and the drawings) is the same text in index.html and notebooks.js");
const NBX = new Function(nblk + "\n return { muWeek, muRhythm, muKey, muBody, MU_EMOJI, MU_DO, MUS_INST, MUS_NOTE, MUS_STAFF, MUS_COMP };")();
ok(Object.keys(NBX.MU_EMOJI).every(n => NBX.MU_EMOJI[n] === M.MUS_EMOJI[n] && M.MUS_INST[n]) && Object.keys(M.MUS_EMOJI).filter(n => M.MUS_INST[n]).length === Object.keys(NBX.MU_EMOJI).length, "the page's instrument pictures are the unit's");
ok(J(Object.keys(NBX.MU_DO)) === J(nm(st(2))) && Object.keys(NBX.MU_DO).every(n => NBX.MU_DO[n].length <= 56), "every Sound words card has one short thing to do, read aloud");
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(OLDSRC), GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const DATES = { monday: "Dec 21", tuesday: "Dec 22", wednesday: "Dec 23", thursday: "Dec 24", friday: "Dec 25" };
const card = (subject, prompt, status) => ({ id: subject.slice(0, 3) + "_" + prompt, subject, prompt, status: status || "active", tier: status === "introduction" ? "daily" : "weekly", drop_count: 0 });
const mu = (n, s) => card("Music", n, s);
const base = [].concat(["A", "B", "C"].map((l) => card("Letters", l)), ["1", "2"].map((n) => card("Numbers", n)), [card("Shapes", "Circle"), card("Animals", "Cow")]);
const ctxOf = (items, extra) => Object.assign({ kidName: "Sam", weekNum: "week16", weekDates: "Dec 21–25, 2026", weekData: { dates: DATES, tasks: [] }, masteryItems: items, letterSounds: {}, reviewCap: 2, extraPages: {} }, extra || {});
const LIB = (g, t) => ["zed", { kidName: "Sam", grade: g, notebookType: t }];
const WHO = [[preK, {}], [kinder, {}], ["sam", { notebookTheme: "shark" }], ["lucy", {}], ["ellis", {}], ["lincoln", {}], LIB("2nd grade", "lib12"), LIB("4th grade", "lib34"), LIB("7th grade", "lib78")].filter(x => x[0]);
{ let same = 0; const diff = [];
  const sets = [base, [], base.concat([mu("drum", "parked"), card("Vocabulary", "drum"), card("Sight Words", "quarter note", "introduction"), card("Science", "Wolfgang Amadeus Mozart")])];
  WHO.forEach(([kid, extra]) => sets.forEach((items, n) => { const a = NEW.generate(kid, ctxOf(items, extra)), b = OLD.generate(kid, ctxOf(items, extra)); if (a.student === b.student && a.parent === b.parent) same++; else diff.push(kid + "#" + n); }));
  ok(same === WHO.length * sets.length && !diff.length, "no Music card (none at all, a parked one, the same name in another deck): the same notebook, byte for byte (" + same + " books)", diff);
}

console.log("\n7. The Music page");
const pagesOf = (h) => h.replace(/\n<\/body>\n<\/html>\s*$/, "").split('<div class="page-label">').slice(1).map(p => p.replace(/\s+$/, "")), musPage = (g) => pagesOf(g.student).filter(p => /^Music — Week/.test(p)), boxesOf = (p) => (p.match(/class="mu-box mu-[a-z]+/g) || []).map(x => x.split("mu-box mu-")[1]);
{ const items = base.concat([mu("drum"), mu("piano"), mu("flute", "introduction"), mu("tambourine", "introduction"), mu("loud sound"), mu("steady beat")]);
  [[preK, {}], [kinder, {}]].filter(x => x[0]).forEach(([kid, extra]) => {
    const g = NEW.generate(kid, ctxOf(items, extra)), o = OLD.generate(kid, ctxOf(items, extra)), P = musPage(g);
    ok(P.length === 1 && pagesOf(g.student).length === pagesOf(o.student).length + 1 && J(boxesOf(P[0])) === J(["inst", "do"]), kid + ": one Music page more, with an instrument to look at and Sing and move", boxesOf(P[0] || ""));
    ok(/class="mu-name"[^>]*>flute</.test(P[0]) && /hit or shake/.test(P[0]) && !/Which family/.test(P[0]) && !/You blow across/.test(P[0]), kid + ": the card being learned (flute) is the instrument; how it is played is asked, never told; no family ask before the family cards");
    ok(/Grown-Up Guide — Music/.test(g.parent) && /How it is played: blow\./.test(g.parent) && !/Grown-Up Guide — Music/.test(o.parent), kid + ": the grown-up's guide gets the answer");
    ok(pagesOf(g.student).filter(p => !/^Music — Week/.test(p)).join("") === pagesOf(o.student).join(""), kid + ": every other page is the same");
  }); }
{ const items = base.concat([mu("drum"), mu("violin"), mu("string family"), mu("cello", "introduction"), mu("rhythm"), mu("quarter note"), mu("half note"), mu("quarter rest", "introduction"), mu("composer"), mu("Wolfgang Amadeus Mozart", "introduction")]);
  const g = NEW.generate("lucy", ctxOf(items, {})), o = OLD.generate("lucy", ctxOf(items, {})), P = musPage(g);
  ok(P.length === 1 && J(boxesOf(P[0])) === J(["inst", "rhythm", "listen"]), "Lucy's notebook: an instrument, a rhythm to clap and a piece to listen to", boxesOf(P[0] || ""));
  ok(/class="mu-name"[^>]*>cello</.test(P[0]) && /Which family\? Circle one\./.test(P[0]) && /Eine kleine Nachtmusik/.test(P[0]) && !/1756/.test(P[0]) && !/Austria/.test(P[0]), "the family is asked once a family card is there; the piece is named, the card's back is not printed");
  ok(/Teaching Companion — Music/.test(g.parent) && /Family: strings\./.test(g.parent) && /Find any recording of Eine kleine Nachtmusik/.test(g.parent) && !/Teaching Companion — Music/.test(o.parent), "the Companion gets a page: the family, the beats, how to find the piece");
  ok(pagesOf(g.student).filter(p => !/^Music — Week/.test(p)).join("") === pagesOf(o.student).join(""), "every other page of hers is the same"); }
{ const items = [mu("trombone"), mu("brass family"), mu("quarter note"), mu("half note"), mu("whole note"), mu("staff"), mu("treble line 1"), mu("treble line 2"), mu("treble space 1", "introduction"), mu("Ludwig van Beethoven"), mu("allegro")];
  [LIB("2nd grade", "lib12"), LIB("4th grade", "lib34"), LIB("7th grade", "lib78")].forEach(([kid, extra]) => {
    const g = NEW.generate(kid, ctxOf(items, extra)), o = OLD.generate(kid, ctxOf(items, extra)), P = musPage(g);
    ok(P.length === 1 && J(boxesOf(P[0])) === J(["inst", "rhythm", "staff"]) && pagesOf(g.student).length === pagesOf(o.student).length + 1, "library " + extra.grade + ": one Music page, the staff first to be picked (a card being learned), then the instrument and the rhythm", boxesOf(P[0] || ""));
    ok(/Music Path drill cards/.test(g.parent) && /Name the notes · left to right: [EGF], [EGF], [EGF] \(treble staff\)/.test(g.parent) && !/Music Path drill cards/.test(o.parent), "library " + extra.grade + ": the guide line has the answers");
  }); }
{ const wk = (items, n) => NBX.muWeek({ masteryItems: items }, "week" + n);
  ok(wk(base, 3) === null && wk([mu("drum", "parked")], 3) === null && wk([card("Vocabulary", "drum")], 3) === null, "no Music card: no page");
  const all = cards.map(c => mu(c.name)), wa = wk(all, 5);
  ok(wa.boxes.length === 3 && J(wa.boxes) === J(["inst", "rhythm", "staff"]) && wa.chips.length === 0, "a child with every card learned: three boxes, no more");
  const w2 = wk(all.map(c => c.prompt === "Claude Debussy" || c.prompt === "syncopation" ? mu(c.prompt, "introduction") : c), 5);
  ok(J(w2.boxes) === J(["inst", "comp", "words"]) && w2.comp.short === "Debussy" && w2.comp.piece === "Clair de lune" && w2.words[0] === "syncopation" && J(w2.chips) === J(["Claude Debussy", "syncopation"]), "the kinds with a card being learned come first: the composer and the word", [w2.boxes, w2.words]);
  const w3 = wk([mu("quarter note"), mu("treble line 1", "introduction"), mu("rhythm", "introduction"), mu("Antonio Vivaldi")], 5);
  ok(J(w3.boxes) === J(["rhythm", "staff", "comp", "words"]), "three boxes with no room to draw: the listening box joins them", w3.boxes);
  const w4 = wk([mu("rhythm", "introduction"), mu("music note", "introduction")], 5), b4 = NBX.muBody(w4, "");
  ok(J(w4.boxes) === J(["words"]) && /mu-box mu-free/.test(b4) && /Draw yourself making music/.test(b4), "only word cards so far: the words and a box to draw in");
  ok(J(wk(all, 5)) === J(wk(all, 5)) && J(wk(all, 5).inst) !== J(wk(all, 6).inst) && J(wk(all, 5).staff.steps) !== J(wk(all, 6).staff.steps), "the same week prints the same page; the next week brings another instrument and other notes");
  const seen = new Set(); for (let n = 1; n <= 40; n++) seen.add(wk(all, n).inst.name);
  ok(seen.size === Object.keys(M.MUS_INST).length, "over the weeks every instrument card takes a turn", seen.size);
  const tb = wk(nm(st(6)).concat(nm(st(10))).map(n => mu(n)), 4), tt = wk(nm(st(6)).concat(nm(st(10))).map(n => mu(n)), 5);
  ok(tb.staff.clef === "b" && tt.staff.clef === "t" && tb.staff.steps.length === 6 && tb.staff.steps.every((s, i) => NBX.MUS_STAFF[Object.keys(NBX.MUS_STAFF).find(k => NBX.MUS_STAFF[k][0] === "b" && NBX.MUS_STAFF[k][1] === s)][2] === tb.staff.letters[i]), "with both staffs the weeks take turns, treble then bass; six notes, each letter the right one");
  const one = wk([mu("treble line 3"), mu("treble space 4", "introduction")], 2);
  ok(J(one.staff.steps.slice().sort()) === J([4, 7]) && J(one.staff.letters.slice().sort()) === J(["B", "E"]), "only the lines and spaces the child has cards for are on the staff");
  const body = NBX.muBody(wa, ""), key = NBX.muKey(wa);
  ok(!/>\s*[A-G]\s*</.test(body.replace(/<svg[\s\S]*?<\/svg>/g, "")) && key.length === 3 && /^Name the notes/.test(key[2][0]) && wa.staff.letters.join(", ") + " (" + (wa.staff.clef === "b" ? "bass" : "treble") + " staff)." === key[2][1], "the page prints no letter name; the grown-up's lines do");
  ok(!/<text/.test(body) && body.split("<svg").length === 3 && body.split("mu-measure").length === 3, "two drawings (the rhythm and the staff) and two empty measures to fill");
}

console.log("\n8. The rhythm maker");
{ const BE = { q: 1, h: 2, w: 4, dh: 3, ee: 1, qr: 1, hr: 2, dq: 1.5, e: 0.5 }, sum = m => m.kinds.reduce((a, k) => a + BE[k], 0);
  const KINDS = [["q"], ["q", "h"], ["h"], ["w"], ["e"], ["q", "qr"], ["q", "h", "w", "e", "dh", "qr", "hr"], ["dq", "e", "q"], ["h", "hr"], ["q", "s", "wr", "er"]];
  let good = 0; const bad = [];
  KINDS.forEach(ks => { for (let n = 1; n <= 30; n++) { const r = NBX.muRhythm(ks, n, 2);
    const allow = {}; ks.forEach(k => { if (k === "e") allow.ee = 1; else if (k !== "s" && k !== "wr" && k !== "er") allow[k] = 1; }); if (ks.indexOf("dq") >= 0 && ks.indexOf("e") >= 0) allow.e = 1;
    if (r && r.length === 2 && r.every(m => sum(m) === 4 && m.kinds.every(k => allow[k]) && m.kinds.some(k => !/r$/.test(k)) && m.beats.length === m.kinds.length)) good++; else bad.push(ks.join("+") + "#" + n); } });
  ok(good === KINDS.length * 30 && !bad.length, "every measure adds up to 4 beats, uses only the child's kinds of note and rest, and has a note in it (" + good + " rhythms)", bad.slice(0, 8));
  ok(NBX.muRhythm(["s"], 3, 2) === null && NBX.muRhythm(["qr", "hr"], 3, 2) === null && NBX.muRhythm([], 3, 2) === null && NBX.muRhythm(["dh"], 3, 2) === null, "only rests, only sixteenth notes, or a note that cannot fill a measure by itself: no rhythm box");
  ok(J(NBX.muRhythm(["q", "h", "e"], 7, 2)) === J(NBX.muRhythm(["q", "h", "e"], 7, 2)) && new Set([1, 2, 3, 4, 5, 6, 7, 8].map(n => J(NBX.muRhythm(["q", "h", "e"], n, 2)))).size >= 5, "the same week gives the same rhythm; other weeks give others");
  const r = NBX.muRhythm(["dq", "e"], 2, 2);
  ok(r.every(m => m.kinds.every((k, i) => k === "dq" ? m.kinds[i + 1] === "e" && m.beats[i] === "1½" && m.beats[i + 1] === "½" : true)), "a dotted quarter note is followed by its eighth note: 1½ and ½", r);
  ok(M.musRhythmSvg([["q", "ee", "h"], ["w"]], true).split("<ellipse").length >= 6 && !/NaN|undefined/.test(M.musRhythmSvg([["q", "qr", "dq", "e"], ["dh", "hr"]], true)), "the rhythm draws"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

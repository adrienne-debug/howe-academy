// 💡 WHDEEP — World History for older kids: a "why it mattered" side for stages 7–10 of the World History Path, cards for the
// thin topics (feudal Japan, early Russia, the French and Industrial Revolutions, Latin American independence), westward and
// immigration cards on the United States Path, and the My timeline page following all of it. Adrienne 2026-12-25 ("Build all
// five pieces", on the check of the all-grade units for 5th–6th grade holes) and her rule 2026-12-18 (everything a kid learns
// in the notebook comes from a unit that is on and feeds the drill). Made-up kids only. Run: node test_wh_deep.js
//   1. index.html: one WHDEEP piece inside the World History block; the record keeps every older card as it was
//   2. the new who/where/when cards and the Why It Mattered side deck
//   3. a kid joins; a family that has the unit catches up with ＋ Add the new cards
//   4. the United States Path's westward and immigration cards (us.js)
//   5. notebooks.js: the timeline takes the new cards; the "Why did it matter?" box
//   6. the fixture: test_fixtures/wh_deep_out.js takes all of it out of both files
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/algebra1_out.js").later(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), "out")   /* 🎓 every class written after Algebra 1 is taken out first (each has its own test; a history class holds twins of this unit’s cards by name) */, NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/wh_deep_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
const USD = require("./us.js");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const LUCY = (() => { const i = HTML.indexOf("const MAST_LUCY_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); })();
const VOCAB = (() => { const i = HTML.indexOf("const MAST_VOCAB_DEFS={"); return HTML.slice(i, HTML.indexOf("\nif(typeof _wrSlashDefs", i)); })();
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys",
    "haBuildUnitInsight", "_unitCharDeck", "_unitPortrait", "_nbActKeys", "_unitActs", "mastTierAtLeast"].map(fnSrc).join("\n");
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, unitStageFormOpen, unitStageFormSet, unitStageEnroll, mastFullBank, MAST_VOCAB_DEFS, suPending, suPlan, unitStageStatus, STARTERUP_WAS, US_PATH_SHIP, US_PATH_STAGES, US_PATH_STAGE_CARDS, whd: (typeof WHD_MORE!=="undefined") ? { WHD_MORE, WHD_WHY, WHD_DECK, whdWhyName } : null,
      wh: (typeof WH_STAGES!=="undefined") ? { WH_STAGES, WH_SHARED, WH_SHARED_Y, WH_UNIT_ID, WH_DECK, WH_US_DECK, whBack } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// WHDEEP_START", B = "// WHDEEP_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// WORLDHIST_START") && HTML.indexOf(B) + B.length === HTML.indexOf("// WORLDHIST_END\n"), "one WHDEEP piece, the last thing inside the World History block");
ok(/2026-12-25/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § WHDEEP/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; nothing in the piece saves anything; no 🔀");
ok(/## WHDEEP/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), wOld = boot(OLDHTML), S = w.whd, u = w.STARTER_UNITS.world_history_path(), uOld = wOld.STARTER_UNITS.world_history_path();
ok(u.id === "world_history_path" && u.starterVer === 3 && uOld.starterVer === 2 && u.family === "world" && u.nbInsert === false, "the same unit, version 3 (it was 2)");
ok(J(u.stages) === J(uOld.stages), "no stage is added or changed: twelve stages as before (so the grade starts, the weekly feed and the survey row stand)");
const deck = u.decks[0], usDeck = u.decks[1], why = u.decks[2], oldDeck = uOld.decks[0];
ok(u.decks.length === 3 && deck.key === "World History" && usDeck.key === "U.S. History" && why.key === "Why It Mattered" && J(usDeck) === J(uOld.decks[1]), "three decks: World History, the five shared United States cards as before, and Why It Mattered");
ok(J(deck.cards.slice(0, oldDeck.cards.length)) === J(oldDeck.cards) && J(Object.assign({}, deck, { cards: 0 })) === J(Object.assign({}, oldDeck, { cards: 0 })), "every older World History card is as it was: name, back, group, stage, order, family version");
ok(u.desc.indexOf(uOld.desc) === 0 && /why it mattered/.test(u.desc.slice(uOld.desc.length)), "the description keeps its words and adds one sentence about the why cards");

console.log("\n2. The new cards");
const more = deck.cards.slice(oldDeck.cards.length), raw = []; S.WHD_MORE.forEach(([n, fam, cs]) => cs.forEach(c => raw.push({ c, n, fam })));
ok(more.length === 21 && raw.length === 21 && more.every((c, i) => c.name === raw[i].c[0] && c.stage === raw[i].n && c.family === raw[i].fam && c.order === oldDeck.cards.length + i + 1 && !c.faith), "21 more who/where/when cards, after the deck's own (orders 132–152), for every family");
ok(J([7, 8, 9, 10].map(n => more.filter(c => c.stage === n).length)) === J([4, 0, 3, 14]), "4 in stage 7, 3 in stage 9, 14 in stage 10", more.map(c => c.stage));
const fams = n => more.filter(c => c.stage === n).map(c => c.family).filter((f, i, a) => a.indexOf(f) === i);
ok(J(fams(7)) === J(["Japan of the shoguns"]) && J(fams(9)) === J(["Early Russia"]) && J(fams(10)) === J(["Russia\u2019s empress", "France in revolution", "Life in the factory age", "Freedom in Latin America", "Japan opens"]), "in groups of their own: feudal Japan, early Russia, the French Revolution, the factory age, Latin American independence");
ok(more.every(c => /^(Who|What): .+ \u00B7 Where: .+ \u00B7 When: .+$/.test(c.def)) && raw.every(r => (r.c[1] === "p" || r.c[1] === "t") && Number.isFinite(r.c[5]) && !/\.$/.test(r.c[4])), "each back says who or what, where and when, like every card of the deck");
ok(new Set(deck.cards.map(c => c.name)).size === deck.cards.length && more.every(c => !/[.$#\[\]\/?]/.test(c.name) && c.name.length <= 24), "names are unique in the deck, legal keys, short, never a question", more.filter(c => c.name.length > 24).map(c => c.name));
ok(more.every(c => !new RegExp("\\b" + c.name.replace(/^The /, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(c.def.split(" \u00B7 Where: ")[0])), "no back's first part says its own name", more.filter(c => new RegExp("\\b" + c.name + "\\b", "i").test(c.def.split(" \u00B7 Where: ")[0])).map(c => c.name));
ok(raw.every(r => r.c[5] >= 800 && r.c[5] <= 1900 && r.c[4].indexOf(String(r.c[5])) >= 0), "every year it sorts by stands in its When", raw.filter(r => r.c[4].indexOf(String(r.c[5])) < 0).map(r => r.c[0]));
ok(raw.filter(r => r.c[6]).every(r => u.visuals["World History_" + r.c[0]] === r.c[6]) && Object.keys(u.visuals).length === Object.keys(uOld.visuals).length + raw.filter(r => r.c[6]).length, "a new card's picture rides on the record; no older picture changes");
const wc = why.cards, rawWhy = []; S.WHD_WHY.forEach(([n, cs]) => cs.forEach(c => rawWhy.push({ c, n })));
ok(why.mode === "flip" && why.introCap === 1 && why.side === true && why.groupBy === "family", "Why It Mattered: a flip deck, one new card at a time, a side deck (it never holds a stage back)");
ok(wc.length === 30 && J([7, 8, 9, 10].map(n => wc.filter(c => c.stage === n).length)) === J([7, 5, 7, 11]) && wc.every(c => c.stage >= 7 && c.stage <= 10), "30 why cards on stages 7–10: 7 · 5 · 7 · 11");
ok(wc.every((c, i) => c.order === i + 1 && c.name === "Why " + rawWhy[i].c[0] + " mattered" && c.def === rawWhy[i].c[1] && c.family === "Why: " + u.stages.find(s => s.n === c.stage).label), "a card's front is a name, “Why … mattered”; its group is the stage's own name");
ok(wc.every(c => !/[.$#\[\]\/?]/.test(c.name) && c.name.length <= 40 && /\.$/.test(c.def) && c.def.length >= 60 && c.def.length <= 190 && c.def.indexOf("?") < 0), "never a question; each back is one or two plain sentences", wc.filter(c => c.def.length > 190 || c.def.length < 60).map(c => c.name + " " + c.def.length));
ok(new Set(wc.map(c => c.name)).size === 30 && wc.every(c => !/\u2014|\u2192/.test(c.def)), "no why card twice");
{ const h = w.STARTER_HOWTO["Why It Mattered"]; ok(h && h.main.length > 60 && h.main.length <= 240 && h.kid === "Say why it mattered. Then flip!" && wc.every(c => h.main.indexOf(c.def) < 0), "a How-to note for the deck, inside the 240-character box, that gives no answer away", h && h.main.length); }
{ const mine = more.map(c => c.name).concat(wc.map(c => c.name)), lower = mine.map(n => n.toLowerCase()), clash = [];
  Object.keys(w.STARTER_UNITS).forEach(id => { if (id === "world_history_path") return; let r = null; try { r = w.STARTER_UNITS[id](); } catch (e) { r = null; }
    ((r && r.decks) || []).forEach(d => (d.cards || []).forEach(c => { if (c && lower.indexOf(String(c.name).toLowerCase()) >= 0) clash.push(id + ":" + c.name); })); });
  USD.cards.forEach(c => { if (lower.indexOf(c.name.toLowerCase()) >= 0) clash.push("us:" + c.name); });
  Object.keys(w.MAST_VOCAB_DEFS).forEach(k => { if (lower.indexOf(k.toLowerCase()) >= 0) clash.push("built-in:" + k); });
  ok(!clash.length, "no new card has the name of a card of any other unit, of the United States Path, or of a built-in back", clash); }

console.log("\n3. A kid joins; a family that has the unit catches up");
const WR = /^(mastery\/kid[a-z](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/world_history_path\/(kidStage|enrolled)\/kid[a-z])$/;
{ w.G.unitStudies.world_history_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("world_history_path", "kida"); w.unitStageFormSet("stage", "9"); w.unitStageEnroll();
  const it = (md.kida || []), by = s => it.filter(i => i.subject === s).map(i => i.prompt);
  ok(J(by("World History")) === J(["Renaissance", "Johannes Gutenberg"]) && J(by("Why It Mattered")) === J(["Why the Renaissance mattered"]) && it.every(i => i.status === "introduction"), "a kid put on stage 9: two who/where/when cards and one why card start learning", it.map(i => i.subject + ":" + i.prompt));
  ok(it.find(i => i.subject === "Why It Mattered").answer === wc.find(c => c.name === "Why the Renaissance mattered").def && ((md.kida_settings || {}).cat_modes || {})["Why It Mattered"] === "flip" && (md.kida_settings.cat_intro_max || {})["Why It Mattered"] === 1, "the why card carries its back; the deck is flip, one at a time");
  ok(J(w.mastFullBank("kida")["Why It Mattered"]) === J(wc.filter(c => c.stage === 9).map(c => c.name)) && w.mastFullBank("kida")["World History"].indexOf("Ivan the Great") >= 0 && w.mastFullBank("kida")["World History"].indexOf("Shogun") < 0, "stage 9's cards only are on the kid's list: its why cards and Early Russia, nothing of stage 7");
  ok(w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "targeted writes only", w.G.writes.map(x => x[1]));
  w.G.writes.length = 0; w.unitStageFormOpen("world_history_path", "kidb"); w.unitStageFormSet("stage", "2"); w.unitStageEnroll();
  ok(!(md.kidb || []).some(i => i.subject === "Why It Mattered") && !((w.mastFullBank("kidb") || {})["Why It Mattered"] || []).length, "a kid on an early stage (2) has no why card: the side begins at stage 7"); }
{ // a family that added the unit before today: the copy is the older record, one kid on stage 10 with its cards, one on stage 3
  const f = boot(HTML), copy = JSON.parse(J(uOld)), md = f.G.masteryData; f.G.unitStudies.world_history_path = copy;
  copy.enrolled = { kidc: true, kidd: true }; copy.kidStage = { kidc: { stage: 10, knows: "", ts: 1 }, kidd: { stage: 3, knows: "", ts: 1 } };
  const s10 = oldDeck.cards.filter(c => c.stage === 10 && !c.faith).map(c => c.name);
  md.kidc = s10.slice(0, 2).map((n, i) => ({ id: "kc" + i, subject: "World History", prompt: n, status: "introduction", tier: "daily" }));
  md.kidc_custom_items = s10.map(n => ({ cat: "World History", name: n })); md.kidc_settings = { cat_modes: { "World History": "flip" }, definitions: {} };
  md.kidd = []; md.kidd_custom_items = oldDeck.cards.filter(c => c.stage === 3).map(c => ({ cat: "World History", name: c.name })); md.kidd_settings = {};
  const before = J(md), pend = f.suPending(copy);
  ok(pend && pend.cards === 51 && pend.stages === 0, "the row shows: 51 new cards, no new stage", pend);
  const P = f.suPlan("world_history_path", 1), paths = P.writes.map(x => x.path);
  ok(P.writes.some(x => /^unitStudies\/world_history_path\/decks\/\d+$/.test(x.path) && x.value.key === "Why It Mattered" && x.value.cards.length === 30 && x.value.side === true) &&
    P.writes.filter(x => /^unitStudies\/world_history_path\/decks\/0\/cards\/\d+$/.test(x.path)).length === 21 && P.writes.some(x => x.path === "unitStudies/world_history_path/starterVer" && x.value === 3), "the plan adds the Why It Mattered deck whole, the 21 cards and version 3", paths.slice(0, 6));
  ok(paths.every(p => !/kidStage|enrolled|\/stages\//.test(p)) && !P.writes.some(x => /^unitStudies\/world_history_path\/decks\/0\/cards\/\d+$/.test(x.path) && oldDeck.cards.some(c => c.name === x.value.name)), "no stage, no kid's place and no older card is written");
  const kc = P.writes.filter(x => /^mastery\/kidc/.test(x.path)), kd = P.writes.filter(x => /^mastery\/kidd/.test(x.path));
  const got = kc.filter(x => /_custom_items\/\d+$/.test(x.path)).map(x => x.value.name);
  ok(J(got) === J(more.filter(c => c.stage === 10).map(c => c.name)) && kc.every(x => /^mastery\/kidc_custom_items\/\d+$/.test(x.path) || /^mastery\/kidc_settings\/definitions\//.test(x.path)), "the kid on stage 10 gets stage 10's 14 new cards after what is there, in path order; no live card is touched", kc.map(x => x.path + "=" + J(x.value)).slice(0, 5));
  ok(!kd.length && J(md) === before, "the kid on stage 3 gets nothing now (stage 7's and 9's cards come with ➡); planning writes nothing", kd.map(x => x.path)); }
{ const st = boot(HTML), rec = st.STARTER_UNITS.world_history_path(), md = st.G.masteryData; st.G.unitStudies.world_history_path = rec;
  st.unitStageFormOpen("world_history_path", "kide"); st.unitStageFormSet("stage", "8"); st.unitStageEnroll();
  const s0 = st.unitStageStatus(rec, "kide");
  (md.kide_custom_items || []).filter(c => c.cat === "World History").forEach((c, k) => { if (!(md.kide || []).some(i => i.subject === c.cat && i.prompt === c.name)) md.kide.push({ id: "x" + k, subject: "World History", prompt: c.name }); });
  (md.kide || []).forEach(i => { if (i.subject === "World History") Object.assign(i, { status: "active", tier: "weekly", tally_dots: 5, consecutive_correct: 5 }); });
  const s1 = st.unitStageStatus(rec, "kide");
  ok(s0 && s1 && s0.ready === false && s1.ready === true && s1.total === 11 && s1.on === 11 && (md.kide || []).some(i => i.subject === "Why It Mattered" && i.status === "introduction") && s1.total === rec.decks[0].cards.filter(c => c.stage === 8).length, "the stage counts the who/where/when cards only: all passed = the stage is passed, with a why card still being learned", [s0, s1]); }

console.log("\n4. The United States Path: going west, and coming to America");
const NEWUS = [[8, "Westward", ["Erie Canal", "The Alamo", "Manifest Destiny", "Texas joins the Union", "Pony Express", "Homestead Act", "Battle of the Little Bighorn", "Oklahoma Land Rush"]], [8, "Newcomers", ["Irish and German newcomers"]],
  [9, "Coming to America", ["Great wave of immigration", "Chinese Exclusion Act", "Angel Island", "Great Migration", "Immigration Act of 1924", "Immigration Act of 1965"]]];
const usC = n => USD.cards.filter(c => c.name === n);
ok(NEWUS.every(([st, fam, ns]) => ns.every(n => usC(n).length === 1 && usC(n)[0].deck === "U.S. History" && usC(n)[0].stage === st && usC(n)[0].family === fam)) && USD.cards.filter(c => c.stage <= 10).length === 385, "15 new cards on the U.S. History deck (385 in Stages 1–10; Stages 11–15 came 2026-12-28, test_us_deep.js): 9 in stage 8, 6 in stage 9", NEWUS.flatMap(x => x[2]).filter(n => usC(n).length !== 1));
ok(NEWUS.flatMap(x => x[2]).every(n => /^\d{4}s?([–-]\d{4}s?)? — \S/.test(usC(n)[0].def) && usC(n)[0].def.length <= 130 && !usC(n)[0].builtin), "each back begins with its year, like the deck's other cards, and none is a built-in back", NEWUS.flatMap(x => x[2]).filter(n => !/^\d{4}s?([–-]\d{4}s?)? — \S/.test(usC(n)[0].def)));
{ const west = USD.cards.filter(c => c.deck === "U.S. History" && c.stage === 8 && c.family === "Westward").sort((a, b) => a.order - b.order).map(c => parseInt(c.def, 10));
  ok(west.length === 17 && west.every((y, i) => !i || y >= west[i - 1]), "the Westward group is still in time order, 1803 to 1889", west); }
{ const icons = { "Manifest Destiny": "icon:manifest", "Homestead Act": "icon:homestead", "Great wave of immigration": "icon:newcomers", "Chinese Exclusion Act": "icon:exclusion", "Immigration Act of 1924": "icon:quota", "Immigration Act of 1965": "icon:opendoor" };
  const wf = t => typeof t === "string" && /^<svg [^>]*viewBox="0 0 300 300"/.test(t) && /<\/svg>$/.test(t) && t.indexOf("undefined") < 0 && t.indexOf("NaN") < 0 && (t.match(/<g /g) || []).length === (t.match(/<\/g>/g) || []).length;
  ok(Object.keys(icons).every(n => usC(n)[0].pic === icons[n] && wf(USD.text(icons[n])) && USD.credit("U.S. History", n) === USD.credits.drawing.line), "six of them get a drawing of their own (whole SVGs, credited as ours)", Object.keys(icons).filter(n => !wf(USD.text(icons[n]))));
  const pins = NEWUS.flatMap(x => x[2]).filter(n => !icons[n]);
  ok(pins.length === 9 && pins.every(n => usC(n)[0].pic === "pin:" + n && USD.data.pins[n]) && ["Erie Canal", "Pony Express", "Great Migration"].every(n => USD.data.pins[n][0] === "route" && USD.data.pins[n].length === 4), "nine get a map: six pins and three routes (the canal, the mail riders' road, the road north)");
  ok(Object.keys(USD.credits).filter(k => /^photo:/.test(k)).length === 104, "no new photo: 104 as before"); }
ok(w.US_PATH_SHIP.ver >= 5 && w.US_PATH_STAGE_CARDS[8] === 34 && w.US_PATH_STAGE_CARDS[9] === 32 && [8, 9].every(n => USD.cards.filter(c => c.stage === n).length === w.US_PATH_STAGE_CARDS[n]), "the code ships version 5 or later (6 = the closer looks, 2026-12-28); the shell's counts are us.js's (34 and 32)");
ok(USD.stages.find(s => s.n === 8).readyAt === 30 && USD.stages.find(s => s.n === 9).readyAt === 28 && w.US_PATH_STAGES.find(s => s.n === 8).readyAt === 30 && w.US_PATH_STAGES.find(s => s.n === 9).readyAt === 28 && J(w.STARTERUP_WAS.us_path) === J({ 8: { readyAt: [22] }, 9: { readyAt: [23] } }) && wOld.STARTERUP_WAS.us_path === undefined,
  "“ready at” keeps its share (30 of 34, 28 of 32), and a family's copy may take the new numbers in place of the old 22 and 23");

console.log("\n5. notebooks.js: the My timeline page follows");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const na = NBSRC.indexOf("  // NB_WHDEEP_START"), ne = NBSRC.indexOf("  // NB_WHDEEP_END\n"), nblk = NBSRC.slice(na, ne);
ok(na > NBSRC.indexOf("  // NB_WORLDHIST_START") && ne + "  // NB_WHDEEP_END\n".length === NBSRC.indexOf("  // NB_WORLDHIST_END\n") && once(NBSRC, "// NB_WHDEEP_START") && /2026-12-25/.test(nblk) && /2026-12-18/.test(nblk) && !FB.test(nblk), "one NB_WHDEEP piece, the last thing inside the timeline's block, dated, writes nothing");
{ const m = /var WHD_TL = (\[[\s\S]*?\n  \]);\n/.exec(nblk), TL = m ? new Function("return " + m[1])() : [], tl = [];
  TL.forEach(s => s[1].split("^").forEach(c => { const p = c.split("|"); tl.push({ name: p[0], y: +p[1], when: p[2], stage: s[0] }); }));
  const want = raw.map(r => ({ name: r.c[0], y: r.c[5], stage: r.n }));
  ok(J(tl.map(c => ({ name: c.name, y: c.y, stage: c.stage }))) === J(want), "the timeline's table of new cards is the unit's: every name, stage and year, in order");
  ok(tl.every(c => { const r = raw.find(x => x.c[0] === c.name); return c.when === r.c[4] || (c.when.indexOf(String(c.y)) >= 0 && r.c[4].indexOf(String(c.y)) >= 0); }) && tl.every(c => c.when.length <= 20), "each short date holds the card's year", tl.filter(c => c.when.length > 20).map(c => c.name));
  const mu = /WH_US_TL \+= "\^([^"]*)";/.exec(nblk), rows = mu ? mu[1].split("^").map(c => c.split("|")) : [];
  ok(rows.length === 8 && rows.every(r => usC(r[0]).length === 1 && usC(r[0])[0].deck === "U.S. History" && usC(r[0])[0].def.indexOf(r[1]) === 0 && r[2].indexOf(r[1]) >= 0), "eight more “in America” cards, each a United States Path history card with the year its back begins with", rows.filter(r => usC(r[0]).length !== 1).map(r => r[0])); }
const NB = load(NBSRC), OLD = load(OLDNB);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (p, s, subj, ans) => { const o = { subject: subj || "World History", prompt: p, status: s || "active" }; if (ans) o.answer = ans; return o; };
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const pageOf = (h) => { const i = h.indexOf('<div class="page-label">My Timeline — Week'); if (i < 0) return ""; const a = h.indexOf('<div class="page"', i), b = h.indexOf("\n</div>", a); return h.slice(i, b + 7); };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const cellsOf = (pg) => { const whens = pg.split('class="wh-when"').slice(1).map(h => txt("<" + h.split("</div>")[0])); const row = pg.slice(pg.indexOf("align-items:start"), pg.indexOf("longer ago"));
  const names = row.split(/<div class="wh-(?=ask|name)/).slice(1).map(h => /^ask/.test(h) ? null : txt("<" + h).replace(/ ←$/, "").replace(/ ★ in America$/, "").trim()); return whens.map((wn, i) => ({ when: wn, name: names[i] })); };
const whyOf = (pg) => pg.split('class="wh-why"').slice(1).map(h => txt("<" + h.split("</div>")[0] + "</div>").replace(/^[^>]*>/, ""));
const L5 = { kidName: "Makenzie", grade: "5th grade", notebookType: "lib56" }, L4 = { kidName: "Sam", grade: "4th grade", notebookType: "lib34" };
const oldUpTo = (n, learn) => oldDeck.cards.filter(c => c.stage <= n && !c.faith).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active"));
const whyC = (x, s) => { const c = wc.find(k => k.name === "Why " + x + " mattered"); return C(c.name, s, "Why It Mattered", c.def); };
const pk = (items, wk, ex) => pageOf(NB.generate("zed", ctx("zed", items, ex || L5, wk)).student);
{ const KIDS = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Sam" }], ["zed", L4], ["zed", L5], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  const items = oldUpTo(10, ["Napoleon", "Sim\u00F3n Bol\u00EDvar"]).concat([C("Red", "active", "Colors")]);
  ok(KIDS.every(([kid, ex]) => J(NB.generate(kid, ctx(kid, items, ex))) === J(OLD.generate(kid, ctx(kid, items, ex))) && J(NB.generate(kid, ctx(kid, [], ex))) === J(OLD.generate(kid, ctx(kid, [], ex)))), "a child with none of the new cards: all eight kinds of notebook print byte for byte as before, child's book and grown-up's");
  const withWhy = items.concat([whyC("the French Revolution", "introduction"), whyC("Napoleon", "introduction")]);
  ok(KIDS.every(([kid, ex]) => { const g = NB.generate(kid, ctx(kid, withWhy, ex)), p = pageOf(g.student); return p && J(whyOf(p)) === J(["Why did the French Revolution matter?", "Why did Napoleon matter?"]) && g.student.split("My Timeline — Week").length === 2 && p.indexOf("undefined") < 0; }), "with why cards, every notebook's My timeline page gets the box: “Why did the French Revolution matter?”, “Why did Napoleon matter?”"); }
{ const base = oldUpTo(10, ["Napoleon", "Sim\u00F3n Bol\u00EDvar"]), items = base.concat([whyC("the French Revolution", "introduction"), whyC("Napoleon", "introduction"), whyC("the steam engine", "introduction"), whyC("Isaac Newton")]);
  const g = NB.generate("zed", ctx("zed", items, L5)), p = pageOf(g.student), p0 = pk(base);
  ok(whyOf(p).length === 2 && /Why did it matter\? Write what changed because of it\. Then flip your card to check\./.test(txt(p)) && p.indexOf("Why did it matter") < p.indexOf("Draw one of them") && p.indexOf("Why did it matter") > p.indexOf("What happened first"), "the cards being learned, two at most, between “what happened first” and the draw box");
  ok(wc.every(c => txt(p).indexOf(c.def) < 0 && txt(p).indexOf(c.def.slice(0, 30)) < 0), "the page asks and never answers: no reason is printed on the child's page");
  const i0 = p.lastIndexOf('<div class="wh-box"', p.indexOf("Why did it matter")), i1 = p.lastIndexOf('<div class="wh-box"', p.indexOf("Draw one of them"));
  ok(i0 > 0 && i1 > i0 && p.slice(0, i0) + p.slice(i1) === p0, "the box is the only difference on the page");
  ok(/Why did it matter\? One true reason each \(any true reason counts\): the French Revolution: It spread the idea.*Napoleon: His armies carried/.test(txt(g.parent)), "the library notebook's grown-up page gives the reasons, from the child's own drill cards");
  const g2 = NB.generate("zed", ctx("zed", base.concat([C("Why Napoleon mattered", "introduction", "Why It Mattered")]), L5));
  ok(whyOf(pageOf(g2.student)).length === 1 && /The back of each Why It Mattered drill card gives one reason/.test(txt(g2.parent)), "a why card with no back saved still gets its box; the grown-up page points to the drill card"); }
{ const base = oldUpTo(10), known = ["Isaac Newton", "the Enlightenment", "the steam engine", "Napoleon"].map(x => whyC(x));
  const seen = new Set(); for (let k = 1; k <= 8; k++) { const y = whyOf(pk(base.concat(known), "week" + k)); if (y.length === 1) seen.add(y[0]); else seen.add("BAD" + y.length); }
  ok(seen.size === 4 && ![...seen].some(x => /^BAD/.test(x)), "nothing new this week: one learned why card takes its turn, a different one week by week", [...seen]);
  ok(pk([whyC("Napoleon", "introduction")]) === "" && whyOf(pk(base.concat([C("Why Napoleon mattered", "introduction", "Science")]))).length === 0, "why cards alone (no World History card) make no page; a card of that name on another deck is not a why card");
  ok(whyOf(pk(base.concat([C("Why did it happen", "introduction", "Why It Mattered")]))).length === 0, "a card on the deck that is not one of ours (Mom's own) is left off the page"); }
{ const items = oldUpTo(9).concat(more.filter(c => c.stage <= 10).map(c => C(c.name, /^(Reign of Terror|Miguel Hidalgo)$/.test(c.name) ? "introduction" : "active"))), p = pk(items), cs = cellsOf(p);
  const blanks = cs.filter(c => !c.name).map(c => c.when);
  ok(cs.length === 8 && J(blanks) === J(["1793 to 1794", "September 16, 1810"]) && cs.filter(c => c.name).every(c => more.some(m => m.name === c.name)) && /Stage 10 · Revolutions/.test(p), "the new cards stand on the timeline: the two being learned are blanks with their dates, the learned ones nearest in the story around them", cs);
  const ys = cs.map(c => { const m = /(\d{3,4})/.exec(c.when); return +m[1]; });
  ok(ys.every((y, i) => !i || y >= ys[i - 1]), "…in time order", ys);
  const us = items.concat(["Erie Canal", "Gold Rush", "Jamestown"].map(n => C(n, "active", "U.S. History"))), pu = pk(us), cu = cellsOf(pu);
  ok((pu.match(/★ in America/g) || []).length >= 1 && cu.some(c => c.name === "Erie Canal" || c.name === "Gold Rush") && txt(pu).indexOf("Jamestown") < 0, "a kid on both paths: a westward card from the same years stands on the line, marked “in America”", cu); }
{ const a = pk(oldUpTo(10).concat([whyC("Napoleon")]), "week7"), b = pk(oldUpTo(10).concat([whyC("Napoleon")]), "week7");
  ok(a === b && a.length > 0, "the same week prints the same page again"); }

console.log("\n6. The fixture");
ok(FX.controlChain === "2026-12-25w" && !/WHDEEP|WHD_|USWEST/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML && OLDHTML.length < HTML.length && /WORLDHIST_START/.test(OLDHTML), "wh_deep_out.out takes the piece and the four United States lines out of index.html; a tree without it comes back as it is");
ok(!/NB_WHDEEP|WHD_TL|whdWhy/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && /NB_WORLDHIST_START/.test(OLDNB) && (NBSRC.match(/NB_WHDEEP: /g) || []).length === 2, "wh_deep_out.nb takes NB_WHDEEP and its two hook lines out of notebooks.js");
ok(require("./test_fixtures/world_history_out.js").out(HTML).indexOf("WHDEEP") < 0 && require("./test_fixtures/world_history_out.js").nb(NBSRC).indexOf("whd") < 0, "taking World History out takes this out with it");
ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("WHDEEP") < 0, "control_chain.js finds the fixture by itself");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

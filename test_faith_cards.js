// ✝ FAITHCARDS — a unit card can belong to one family version, secular or Christian. Her words 2026-12-24 on the World History
// cards about religion: "im secular but i do think their will be religious versions needed as well so probably need to decide
// which ones need to be assigned where and adjust and then on the questionaire it can be set to secular or christianity".
// Made-up cards only. Run: node test_faith_cards.js
//   1. index.html: one FAITHCARDS block, dated; reads the survey's setting behind a guard; unset = secular
//   2. the filter: a tagged card reaches only the matching family version, wherever a stage's cards are read for a child
//   3. the World History Path: what a secular family gets, what a Christian family gets
//   4. every other unit is untouched, under both settings
//   5. the notebook's My timeline page prints the Christian version's cards for a child who has them
//   6. the fixture: test_fixtures/faith_cards_out.js (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/wh_deep_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")),   // 💡 WHDEEP (2026-12-25) adds cards and a side deck to the record: taken out first; test_wh_deep.js checks the two versions with it in
  NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/faith_cards_out.js"), OLDHTML = FX.out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const LUCY = (() => { const i = HTML.indexOf("const MAST_LUCY_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); })();
const VOCAB = (() => { const i = HTML.indexOf("const MAST_VOCAB_DEFS={"); return HTML.slice(i, HTML.indexOf("\nif(typeof _wrSlashDefs", i)); })();
function boot(src, faith) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys",
    "haBuildUnitInsight", "_unitCharDeck", "_unitPortrait", "_nbActKeys", "_unitActs", "mastTierAtLeast"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { faith: faith, writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function nbUnitDays(){ return []; } function uapSpec(u,a){ return {key:a.key,title:a.title}; }
    const MAST_TIER_ORDER=["daily","every_other_day","every_third_day","weekly","bi_weekly","monthly","learned","graduated"];
    const svyFaith = G.faith === undefined ? undefined : function(){ if (G.faith === "throw") throw new Error("x"); return G.faith; };
    let masteryKid="kida"; ${LUCY}
    const MAST_BANK_MAP={lucy:MAST_LUCY_BANK}; ${VOCAB}
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, unitStageFormOpen, unitStageFormSet, unitStageEnroll, mastFullBank, MAST_VOCAB_DEFS,
      _ustCards: (u,n)=>_ustCards(u,n), _ustCardsAll: (typeof _ustCardsAll!=="undefined") ? _ustCardsAll : null, faithNow: (typeof faithNow!=="undefined") ? faithNow : null, faithOk: (typeof faithOk!=="undefined") ? faithOk : null, sdoneIs,
      wh: (typeof WH_STAGES!=="undefined") ? { WH_STAGES, WH_SHARED, WH_SHARED_Y, WH_UNIT_ID, WH_DECK, WH_US_DECK, whBack } : null };`)(G, db);
  w.G = G; return w;
}


console.log("\n1. index.html");
const A = "// FAITHCARDS_START", B = "// FAITHCARDS_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one FAITHCARDS block, inside STARTER_UNITS");
ok(/2026-12-24/.test(blk) && /NOTES_app_blocks\.md § FAITHCARDS/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; nothing in the block saves anything; no 🔀");
ok(/## FAITHCARDS/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(/typeof svyFaith==="function"/.test(blk) && (HTML.match(/svyFaith\(\)/g) || []).length >= 1 && !/settings\/setup\/faith['"]\)/.test(HTML.replace(blk, "")), "it reads the survey's setting through svyFaith(), behind a typeof guard, and never writes it");
const none = boot(HTML), sec = boot(HTML, "secular"), chr = boot(HTML, "christian");
ok(none.faithNow() === "secular" && sec.faithNow() === "secular" && chr.faithNow() === "christian", "no survey yet = secular; the survey's answer otherwise");
ok(boot(HTML, "").faithNow() === "secular" && boot(HTML, null).faithNow() === "secular" && boot(HTML, "Christian!").faithNow() === "secular" && boot(HTML, "throw").faithNow() === "secular", "nothing saved, a value it does not know, or a survey that fails all read secular");
ok(sec.faithOk({ name: "x" }) && sec.faithOk({ name: "x", faith: "secular" }) && !sec.faithOk({ name: "x", faith: "christian" }) && chr.faithOk({ name: "x" }) && chr.faithOk({ name: "x", faith: "christian" }) && !chr.faithOk({ name: "x", faith: "secular" }), "a card with no tag is for every family; a tagged card only for its version");

console.log("\n2. The filter");
const names = (w, u, n) => w._ustCards(u, n).map(c => c.name);
{ const U = { id: "made_up", stages: [{ n: 1, label: "One" }, { n: 2, label: "Two" }], decks: [{ key: "Made Up", mode: "flip", introCap: 9, groupBy: "family", cards: [
    { name: "both a", def: "a", family: "f", stage: 1, order: 1 }, { name: "only christian", def: "b", family: "f", stage: 1, order: 2, faith: "christian" },
    { name: "only secular", def: "c", family: "f", stage: 1, order: 3, faith: "secular" }, { name: "both b", def: "d", family: "f", stage: 2, order: 4 }] }] };
  ok(J(names(sec, U, 1)) === J(["both a", "only secular"]) && J(names(chr, U, 1)) === J(["both a", "only christian"]) && J(names(none, U, 1)) === J(["both a", "only secular"]) && J(names(chr, U, 2)) === J(["both b"]), "a stage's cards for a child: untagged + the family's own version, in order");
  ok(J(sec._ustCardsAll(U, 1).map(c => c.name)) === J(["both a", "only christian", "only secular"]) && J(U.decks[0].cards.map(c => c.name)).indexOf("only christian") > 0, "the unit's record still holds every card (nothing is frozen into the saved copy)");
  [["secular", sec, "only secular", "only christian"], ["christian", chr, "only christian", "only secular"]].forEach(([nm, w, mine, other]) => {
    w.G.unitStudies.made_up = JSON.parse(J(U)); w.unitStageFormOpen("made_up", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
    const got = (w.G.masteryData.kida || []).filter(i => i.subject === "Made Up").map(i => i.prompt), bank = w.mastFullBank("kida")["Made Up"] || [];
    ok(got.indexOf(mine) >= 0 && got.indexOf(other) < 0 && bank.indexOf(other) < 0 && !((w.G.masteryData.kida_settings || {}).definitions || {})[other], "a " + nm + " family's child starts the stage: the other version's card is not on the list, in the bank or among the saved backs", [got, bank]);
    const items = [{ subject: "Made Up", prompt: "both a", status: "weekly" }, { subject: "Made Up", prompt: mine, status: "weekly" }];
    ok(w.sdoneIs(w.G.unitStudies.made_up, "kida", 1, items), "…and the stage counts as done without the card the family never gets"); }); }

console.log("\n3. The World History Path");
{ const u = sec.STARTER_UNITS.world_history_path(), tagged = u.decks[0].cards.filter(c => c.faith);
  ok(J(tagged.map(c => [c.name, c.faith, c.stage])) === J([["Abraham", "christian", 1], ["Moses and the Exodus", "christian", 2], ["King David", "christian", 2], ["Jesus of Nazareth", "secular", 5], ["Jesus Christ", "christian", 5], ["The first Christians", "christian", 5], ["Apostle Paul", "christian", 5]]), "seven tagged cards: one for the secular version, six for the Christian version", tagged.map(c => c.name));
  const all = w => [].concat(...u.stages.map(s => names(w, u, s.n).filter(n => u.decks[0].cards.some(c => c.name === n))));
  const S = all(sec), C = all(chr);
  ok(S.length === 125 && S.indexOf("Jesus of Nazareth") >= 0 && tagged.filter(c => c.faith === "christian").every(c => S.indexOf(c.name) < 0), "a secular family (Howe): the 125 cards of before, the neutral Jesus of Nazareth card among them, none of the six");
  ok(C.length === 130 && C.indexOf("Jesus of Nazareth") < 0 && tagged.filter(c => c.faith === "christian").every(c => C.indexOf(c.name) >= 0), "a Christian family: 130 cards — Jesus Christ in place of the neutral card, and five Bible history cards in their stages");
  ok(J(S.filter(n => n !== "Jesus of Nazareth")) === J(C.filter(n => !tagged.some(c => c.name === n))) && ["The Buddha", "Muhammad", "Martin Luther", "The Crusades", "Confucius"].every(n => S.indexOf(n) >= 0 && C.indexOf(n) >= 0), "every other card is the same for both, the other religions' history cards included");
  const back = n => u.decks[0].cards.find(c => c.name === n).def;
  ok(back("Jesus of Nazareth") === "Who: a Jewish teacher whose followers began the religion of Christianity \u00B7 Where: Judea, a land ruled by Rome \u00B7 When: about 2,000 years ago; our calendar counts its years from about then" && /^Who: the Son of God, born in Bethlehem; Christians follow his teaching and believe that he died and rose again \u00B7 Where: Judea/.test(back("Jesus Christ")), "the two Jesus cards read as written");
  ok(tagged.every(c => /^Who: .+ \u00B7 Where: .+ \u00B7 When: .+$/.test(c.def)) && /about 2000 BC$/.test(back("Abraham")) && /about 1400 BC$/.test(back("Moses and the Exodus")) && /about 1000 BC$/.test(back("King David")) && /about AD 50$/.test(back("Apostle Paul")), "each of the six says who, where and when");
  ok(u.starterVer === 2, "the unit's version is 2, so a family that added it before gets “＋ Add the new cards”"); }

console.log("\n4. Every other unit");
{ const old = boot(OLDHTML, "christian"); let n = 0, bad = [];
  ok(!old.faithNow && !old._ustCardsAll, "with the block taken out there is no filter");
  Object.keys(old.STARTER_UNITS).forEach(k => { let a, b; try { a = old.STARTER_UNITS[k](k === "geography_path" ? { home: "North Carolina" } : undefined); b = chr.STARTER_UNITS[k](k === "geography_path" ? { home: "North Carolina" } : undefined); } catch (e) { return; }
    if (!a || !a.decks || k === "world_history_path") return; n++;
    if ((a.decks || []).some(d => (d.cards || []).some(c => c && c.faith))) bad.push(k + ":tag");
    (a.stages || []).forEach(s => { if (J(old._ustCards(a, s.n)) !== J(chr._ustCards(b, s.n)) || J(old._ustCards(a, s.n)) !== J(sec._ustCards(b, s.n))) bad.push(k + ":" + s.n); }); });
  ok(n >= 20 && !bad.length, "no other starter unit has a tagged card, and every stage of every one reads the same cards as before under both settings (" + n + " units)", bad); }

console.log("\n5. The notebook");
{ const win = {}; new Function("window", NBSRC)(win); const NB = win.HoweNotebooks;
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s) => ({ subject: "World History", prompt: p, status: s || "active" });
  const pg = items => { const h = NB.generate("zed", { nbKidName: "Zed", kidName: "Sam", grade: "4th grade", notebookType: "lib34", weekNum: "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }).student, i = h.indexOf('<div class="page-label">My Timeline'); return i < 0 ? "" : h.slice(i, h.indexOf("\n</div>", h.indexOf('<div class="page"', i))); };
  const p = pg([C("Ziggurat"), C("Abraham"), C("Hammurabi"), C("Moses and the Exodus", "introduction")]);
  ok(p.indexOf("Abraham") > 0 && p.indexOf("about 2000 BC") > 0 && p.indexOf("about 1400 BC") > 0 && p.indexOf("Ziggurat") < p.indexOf("Abraham") && p.indexOf("Abraham") < p.indexOf("Hammurabi"), "a child who has the Christian version's cards sees them on the timeline in their place in time (Ziggurat, Abraham, Hammurabi; Moses as the blank to fill)");
  const q = pg([C("Ziggurat"), C("Hammurabi"), C("Great Pyramid", "introduction")]);
  ok(q && ["Abraham", "Moses", "King David", "Jesus"].every(n => q.indexOf(n) < 0), "a child without them never sees one: the page only prints cards the child has"); }

console.log("\n6. The fixture");
ok(FX.controlChain === "2026-12-24x" && OLDHTML.indexOf("FAITHCARDS_START") < 0 && OLDHTML.length === HTML.length - blk.length && FX.out(OLDHTML) === OLDHTML, "faith_cards_out.out cuts the block and nothing else; a tree without it comes back as it is");
ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("FAITHCARDS") < 0, "control_chain.js finds the fixture by itself");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

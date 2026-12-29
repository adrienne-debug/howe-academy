// ⛑️ HSPATH — the Health and Safety Path: a unit with a drill ("what would you do" cards) and the notebooks' weekly My healthy
// habits page, Pre-K to 8th. Andrew 2026-12-24, to the report's "Missing subjects" list ("A Health and Safety Path with “what
// would you do” cards and a weekly habits page. Sensitive stages stay off unless a parent turns them on"; "Passwords and
// staying safe online fit as one stage"): "send out tons of sessions and get all the things built and done"; his rule
// 2026-12-18 (everything a kid learns in the notebook comes from a unit that is on and feeds the drill). Made-up kids only.
// Run: node test_hs_path.js
//   1. index.html: one HSPATH block, dated; the block and one shared line (_learnFlip) are the only changes
//   2. the unit's record: 11 stages, one flip deck, every card a legal key with a back; no card name is another unit's;
//      nothing of Science Starters is repeated
//   3. Pre-K–K: a picture and a rule a grown-up reads; Fact time leaves off the word the child says
//   4. a kid joins and moves up: the Start form, ➡ along the path, targeted writes only
//   5. the parent's-choice stages: never ➡'s stage, never skipped into, each its own tap, the place on the path is kept
//      however many are taken; every other unit answers as before
//   6. the notebook: the My healthy habits page in the Pre-K / K, Lucy's and the library notebooks — only with these
//      cards, rows only for habits a card is about, no answer on the child's page, a parent's-choice card never on it
//   7. the fixture: test_fixtures/hs_path_out.js takes HSPATH out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HS56 = require("./test_fixtures/hs56_out.js");   // ⛑️ HS56 (the 5th–6th grade stages, 2026-12-25) is newer: this test reads the tree without it (test_hs56.js tests it)
const HTML = HS56.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
const NBSRC = HS56.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FIX = require("./test_fixtures/hs_path_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const ID = "health_safety_path", DECK = "Health and Safety";
// the app's unit code, from the tree: the ready-made units through the end of this block (or, for a tree without the
// block, through the block before it)
function boot(src) {
  const end = src.indexOf("// HSPATH_END") >= 0 ? src.indexOf("// HSPATH_END") : src.indexOf("// STAGEFRONT_END");
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), end);
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys", "ftPlain", "ftIsFactCard", "ftBlank"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const f0 = src.indexOf("const FT_MIN_BACK"), FT = src.slice(f0, src.indexOf("// PURE: the fact as plain text"));
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, grade: null, asked: [] };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function confirm(m){ G.asked.push(m); return true; }
    function nbLevelGrade(){ return G.grade; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${FT}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, unitStageFormOpen:(a,b)=>unitStageFormOpen(a,b), unitStageFormSet, unitStageEnroll, unitStageStatus:(u,k)=>unitStageStatus(u,k),
      unitStageMoveUp:(a,b,c,d)=>unitStageMoveUp(a,b,c,d), _ustStagesWithCards, sides:(u,k)=>{ const st=unitStageStatus(u,k); return geocSides(u,(u.kidStage||{})[k]||{},st.next,k,st.side); },
      saCan:(typeof saCan==="function")?((u,k)=>saCan(u,k)):null, form: () => unitStageForm, rows:(u,r)=>_unitStageRowsHtml(u,r), ftBlank, ftIsFactCard,
      hsp: (typeof HSP_STAGES!=="undefined") ? { HSP_STAGES, HSP_PIC, HSP_UNIT_ID, HSP_DECK } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// HSPATH_START", B = "// HSPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// STAGEFRONT_END\n" + A) > HTML.indexOf("// STARTER_UNITS_END"), "one HSPATH block, right after STAGEFRONT (after the ready-made units it joins)");
ok(/2026-12-24/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § HSPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## HSPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")) && /## NB_HSPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "NOTES_app_blocks.md and NOTES_notebook_hub_blocks.md have its sections");
{ const cut = HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length), a = cut.split("\n"), b = OLDHTML.split("\n"), diff = a.filter((l, i) => l !== b[i]);
  ok(a.length === b.length && diff.length === 1 && /^    const _learnFlip=/.test(diff[0]) && once(HTML, '||cat==="Story Words"||cat==="Health and Safety"'), "outside the block one line changed: the drill's _learnFlip names the deck (its card says “tap to see the answer”)", diff.length); }
const w = boot(HTML), old = boot(OLDHTML), S = w.hsp, u = w.STARTER_UNITS[ID] && w.STARTER_UNITS[ID]();

console.log("\n2. The unit's record");
ok(u && u.id === ID && u.starter === ID && u.starterVer === 1 && u.title === "Health and Safety Path" && u.nbInsert === false && u.family === "health" && !old.STARTER_UNITS[ID], "a new ready-made unit: health_safety_path (its own notebook page, so the Unit Studies block is off)");
ok(J(u.stages.map(s => s.n)) === J([-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9]) && u.stages.every(s => s.n !== 0 && s.label && s.weeklyFrom === 0), "11 stages: two below 1 for Pre-K–K (never 0), then 1–9", u.stages.map(s => s.n));
ok(/\(Pre-K–K\)$/.test(u.stages[0].label) && /\(Pre-K–K\)$/.test(u.stages[1].label) && /passwords/i.test(u.stages.find(s => s.n === 6).label) && /online/i.test(u.stages.find(s => s.n === 6).label), "the early stages are labeled (Pre-K–K); Stage 6 is the one on passwords and staying safe online");
const sideSt = u.stages.filter(s => s.sideOnly);
ok(J(sideSt.map(s => s.n)) === J([7, 8, 9]) && J(sideSt.map(s => s.openFrom)) === J([-2, 4, 4]) && sideSt.every(s => /parent’s choice/.test(s.label)) && u.stages.filter(s => !s.sideOnly).every(s => s.openFrom === undefined && !/parent/.test(s.label)), "Stages 7–9 are the parent's-choice stages (side only), and say so in their names; no other stage is", sideSt);
const deck = u.decks[0], cards = deck.cards, st = n => cards.filter(c => c.stage === n), back = {}; cards.forEach(c => back[c.name] = c.def);
ok(u.decks.length === 1 && deck.key === DECK && deck.mode === "flip" && deck.introCap === 2 && deck.groupBy === "family", "one deck: Health and Safety (flip), two new cards at a time");
ok(cards.length === 131 && J(u.stages.map(s => st(s.n).length)) === J([12, 11, 11, 13, 11, 13, 11, 15, 14, 10, 10]) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "131 cards in path order; every stage has cards", u.stages.map(s => st(s.n).length));
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => c.name && c.def && c.family && !/[.$#\[\]\/]/.test(c.name) && c.name === c.name.trim() && !/[<>&"]/.test(c.name + c.def)), "names unique and legal keys (no . $ # [ ] /); every card has a back and a family");
ok(cards.filter(c => c.stage >= 1).every(c => /\?$/.test(c.name) && c.def.length <= 95) && cards.filter(c => c.stage >= 1 && /^What would you do /.test(c.name)).length >= 50, "from Stage 1 up every card is a question with one good answer on the back; most are “What would you do …?”", cards.filter(c => c.stage >= 1 && /^What would you do /.test(c.name)).length);
ok(u.stages.filter(s => s.n >= 1).every(s => st(s.n).some(c => /^What would you do /.test(c.name))), "every stage from 1 up has “what would you do” cards");
{ const names = {}, sci = [];
  Object.keys(w.STARTER_UNITS).forEach(k => { if (k === ID) return; let r; try { r = w.STARTER_UNITS[k](); } catch (e) { return; } (r.decks || []).forEach(d => (d.cards || []).forEach(c => { names[String(c.name).trim().toLowerCase()] = k; if (k === "science_starters") sci.push(c.name); })); });
  const clash = cards.filter(c => names[c.name.toLowerCase()]);
  ok(Object.keys(names).length > 3000 && !clash.length, "no card name here is a card name of any other ready-made unit (a child's backs are kept by the card's front)", clash.map(c => c.name));
  ok(["healthy", "germs", "teeth", "exercise", "sleep"].every(n => sci.indexOf(n) >= 0 && !back[n]) && u.decks.every(d => d.key !== "Science"), "Science Starters' My body words (healthy, germs, teeth, exercise, sleep) are not repeated, and its deck is not listed here"); }
ok(J(Object.keys(u.visuals).sort()) === J(st(-2).concat(st(-1)).map(c => DECK + "_" + c.name).sort()) && Object.keys(u.visuals).every(k => typeof u.visuals[k] === "string" && u.visuals[k].length <= 3 && !/[.$#\[\]\/]/.test(k)), "a picture for each Pre-K–K card and for no other card");
ok(J(w.STARTER_HOWTO[DECK]) && /flip to check/.test(w.STARTER_HOWTO[DECK].main) && w.STARTER_HOWTO[DECK].kid && !old.STARTER_HOWTO[DECK], "the deck's How-to: say what you would do, then flip to check");
ok(Object.keys(old.STARTER_UNITS).every(k => { let a, b; try { a = J(old.STARTER_UNITS[k]()); } catch (e) { a = "T"; } try { b = J(w.STARTER_UNITS[k]()); } catch (e) { b = "T"; } return a === b; }) && J(Object.keys(old.STARTER_UNITS).concat([ID])) === J(Object.keys(w.STARTER_UNITS)) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "every other ready-made unit and How-to is unchanged; the new unit is last on the Add card");
ok(J(u).length < 30000, "the record is small (under 30 KB)", J(u).length);
// what the cards teach: a few rules that must not drift
ok(back["How long do you scrub your hands with soap?"] === "About 20 seconds" && back["How long should you move and play each day?"] === "At least 60 minutes" && back["About how many hours of sleep does a child your age need each night?"] === "9 to 12 hours" && back["About how many hours of sleep does a teenager need each night?"] === "8 to 10 hours" &&
  back["What would you do if your clothes caught fire?"] === "Stop, drop and roll" && back["What number do you call in an emergency?"] === "9-1-1" && /1-800-222-1222/.test(back["Who can a grown-up call when someone swallows something that may be poison?"]) && back["Who are the only people you share a password with?"] === "My parents", "the rules that are numbers or fixed words: 20 seconds, 60 minutes, 9 to 12 hours, stop drop and roll, 9-1-1, Poison Help, passwords only with parents");
ok(st(6).length === 15 && st(6).filter(c => /password/i.test(c.name)).length >= 5 && st(6).some(c => /asked to meet/.test(c.name)) && st(6).every(c => !/grown-up/.test(c.def) || true) && st(6).filter(c => /parent/.test(c.def)).length >= 9, "Stage 6: passwords, private information, people and messages — most answers end with a parent");

console.log("\n3. Pre-K–K cards");
{ const pk = st(-2).concat(st(-1));
  ok(pk.length === 23 && pk.every(c => !/\?/.test(c.name) && c.name.split(" ").length <= 4 && S.HSP_PIC[c.name]) && J(Object.keys(S.HSP_PIC)) === J(pk.map(c => c.name)), "23 cards, each a few words with a picture");
  ok(pk.every(c => /^[A-Z].*\.$/.test(c.def) && c.def.split(" ").length <= 12 && w.ftIsFactCard({ preK: true, mode: "flip", back: c.def })), "each back is one or two short sentences a grown-up reads aloud; Fact time takes every one", pk.filter(c => !w.ftIsFactCard({ preK: true, mode: "flip", back: c.def })).map(c => c.name));
  const WANT = { "wash my hands": "soap", "brush my teeth": "night", "cover my cough": "elbow", "bath time": "clean", "fruits and vegetables": "strong", "a drink of water": "water", "run and play": "play", "bedtime": "sleep",
    "feeling happy": "happy", "feeling sad": "hug", "feeling mad": "breath", "feeling scared": "grown-up", "the hot stove": "hot", "medicine bottle": "medicine", "matches": "grown-up", "the smoke alarm": "house",
    "crossing the street": "hand", "in the car": "buckle", "bike helmet": "helmet", "near the water": "grown-up", "when I am lost": "grown-up", "calling 9-1-1": "9-1-1", "safe grown-ups": "trust" };
  const got = {}; pk.forEach(c => { const b = w.ftBlank(c.def); got[c.name] = b && b.word; });
  ok(J(got) === J(WANT), "Fact time's Ask leaves off the word the child should say (soap, night, elbow … helmet, 9-1-1, trust)", got); }

console.log("\n4. A kid joins and moves up");
const WR = /^(mastery\/kid[a-z](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/health_safety_path\/(kidStage|enrolled)\/kid[a-z])$/;
const learnAll = (md, kid) => (md[kid] || []).forEach(i => { i.status = "active"; });
{ const md = w.G.masteryData; w.G.unitStudies[ID] = u;
  w.G.grade = { key: "PreK" }; w.unitStageFormOpen(ID, "kida");
  ok(w.form() && w.form().stage === -2, "a Pre-K child: the Start form opens on the first early stage", w.form());
  w.unitStageEnroll();
  const it = () => (md.kida || []).filter(i => i.subject === DECK);
  ok(J(it().map(i => i.prompt)) === J(["wash my hands", "brush my teeth"]) && it().every(i => i.status === "introduction" && i.answer === back[i.prompt]), "Healthy me: the first two picture cards start learning, each with its back", it().map(i => i.prompt));
  ok(u.kidStage.kida.stage === -2 && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])) && md.kida_settings.cat_modes[DECK] === "flip" && md.kida_settings.cat_instructions[DECK] === w.STARTER_HOWTO[DECK].main, "targeted writes only; the deck is a flip deck with its How-to", w.G.writes.map(x => x[1]));
  ok((md.kida_custom_items || []).length === 12 && md.kida_custom_items.every(c => c.cat === DECK && st(-2).some(x => x.name === c.name)), "only that stage's 12 cards are on the kid's list (nothing of a later stage, nothing of a parent's-choice stage)");
  const walk = [], can = [];
  for (let k = 0; k < 8; k++) { learnAll(md, "kida"); const s = w.unitStageStatus(u, "kida"); walk.push([s.stage, s.next ? s.next.n : null]); if (w.saCan) { try { can.push(w.saCan(u, "kida")); } catch (e) { can.push("T"); } } if (s.next) w.unitStageMoveUp(ID, "kida"); }
  ok(J(walk) === J([[-2, -1], [-1, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, null]]) && u.kidStage.kida.stage === 6, "➡ walks −2 → −1 → 1 → 2 → 3 → 4 → 5 → 6 and stops: after Stage 6 there is no ➡ (never Stage 7, 8 or 9)", walk);
  ok(!w.saCan || can[1] === false, "from the last early stage, “starts by itself” waits for Mom's tap (the rule for every unit's early stages)", can);
  ok(w.G.writes.every(x => WR.test(x[1])) && !(md.kida || []).some(i => st(7).concat(st(8), st(9)).some(c => c.name === i.prompt)) && !(md.kida_custom_items || []).some(b => cards.find(c => c.name === b.name).stage >= 7), "the whole walk: targeted writes only, and not one card of a parent's-choice stage was given");
  ok(/function saAfterDrill\(kid\)\{[\s\S]{0,900}const st=unitStageStatus\(u,kid\); if\(!st\|\|!st\.ready\|\|!st\.next/.test(HTML), "“starts by itself” asks unitStageStatus for the next stage, so it can never start a parent's-choice stage"); }
{ const o = boot(HTML), uu = o.STARTER_UNITS[ID](); o.G.unitStudies[ID] = uu;
  o.unitStageFormOpen(ID, "kidb");
  ok(o.form().stage === 1, "a child with no grade set (or 1st grade up): the Start form opens on Stage 1", o.form());
  o.G.grade = { key: "3" }; o.unitStageFormOpen(ID, "kidc"); ok(o.form().stage === 1, "…a 3rd grader too (Mom picks Stage 4 herself)"); }

console.log("\n5. The parent's-choice stages");
{ const o = boot(HTML), uu = o.STARTER_UNITS[ID](), md = o.G.masteryData; o.G.unitStudies[ID] = uu;
  const start = (kid, n) => { o.unitStageFormOpen(ID, kid); o.unitStageFormSet("stage", String(n)); o.unitStageEnroll(); };
  const sides = kid => o.sides(uu, kid).map(s => s.n), stage = kid => uu.kidStage[kid].stage, next = kid => { const s = o.unitStageStatus(uu, kid); return s.next ? s.next.n : null; };
  start("kidb", 2);
  ok(stage("kidb") === 2 && J(sides("kidb")) === J([7]) && next("kidb") === 3 && o.unitStageStatus(uu, "kidb").side === null, "a 1st–2nd child on Stage 2 is offered one side button, Stage 7 (My body belongs to me); 8 and 9 are not offered yet");
  { const row = o.rows(uu, ["kidb"]).replace(/<[^>]+>/g, "|");
    ok(/\|\u27A1 Start Stage 3: Getting help \(1st–2nd\)\|/.test(row) && /\|or \u27A1 Stage 7: My body belongs to me \(a parent’s choice\)\|/.test(row) && !/Stage [89]/.test(row) && !/\(early\)/.test(row), "the child's row in Units: ➡ Start Stage 3, and one more button — “or ➡ Stage 7: My body belongs to me (a parent’s choice)”", row.replace(/\|+/g, "|").slice(0, 400)); }
  o.unitStageMoveUp(ID, "kidb", undefined, 8);
  ok(stage("kidb") === 2 && !o.G.asked.length, "a tap for a stage that is not offered does nothing");
  learnAll(md, "kidb"); o.unitStageMoveUp(ID, "kidb", undefined, 7);
  ok(stage("kidb") === 7 && o.G.asked.length === 1 && /^Start My body belongs to me/.test(o.G.asked[0]) && /comes back to Getting help/.test(o.G.asked[0]), "Mom's tap on its button asks first, then starts Stage 7", o.G.asked);
  ok((md.kidb || []).filter(i => st(7).some(c => c.name === i.prompt)).length === 2 && next("kidb") === 3 && J(sides("kidb")) === J([]), "its first two cards start; ➡ now goes back to Stage 3; still no button for 8 or 9 (the child's own place is Stage 2)", [next("kidb"), sides("kidb")]);
  learnAll(md, "kidb"); o.unitStageMoveUp(ID, "kidb");
  ok(stage("kidb") === 3 && J(sides("kidb")) === J([]) && next("kidb") === 4, "➡ → Stage 3; Stage 7 is not offered twice");
  learnAll(md, "kidb"); o.unitStageMoveUp(ID, "kidb");
  ok(stage("kidb") === 4 && J(sides("kidb")) === J([8, 9]), "on Stage 4 the two 5th-grade-up stages get their buttons", sides("kidb"));
  o.unitStageMoveUp(ID, "kidb", undefined, 8); const a8 = [stage("kidb"), next("kidb"), sides("kidb")];
  o.unitStageMoveUp(ID, "kidb", undefined, 9); const a9 = [stage("kidb"), next("kidb"), sides("kidb")];
  ok(J(a8) === J([8, 5, [9]]) && J(a9) === J([9, 5, []]), "two side stages taken one after the other: ➡ still goes back to Stage 5, where the path was left", [a8, a9]);
  learnAll(md, "kidb"); o.unitStageMoveUp(ID, "kidb");
  ok(stage("kidb") === 5 && next("kidb") === 6 && o.G.writes.every(x => WR.test(x[1])), "➡ → Stage 5, then 6 as always; targeted writes only");
  // a stage already done is passed over — never into a side stage
  (md.kidb_custom_items || []).length; st(6).forEach((c, i) => md.kidb.push({ id: "x" + i, subject: DECK, prompt: c.name, answer: c.def, status: "active" }));
  learnAll(md, "kidb");
  ok(next("kidb") === null, "a child who already knows every Stage 6 card: Stage 6 is passed over and ➡ ends there — it does not land on a side stage", o.unitStageStatus(uu, "kidb"));
  // started right on a side stage
  start("kidd", 7);
  ok(stage("kidd") === 7 && next("kidd") === -2 && J(sides("kidd")) === J([]), "a child Mom started right on Stage 7 (never on the path): ➡ goes to the first early stage, where Stage 7 opens from", [next("kidd"), sides("kidd")]);
  start("kide", 9);
  ok(stage("kide") === 9 && next("kide") === 4 && J(sides("kide")) === J([7, 8]), "…and one started right on Stage 9 goes to Stage 4 next (where Stages 8 and 9 open from), with the other two side buttons", [next("kide"), sides("kide")]); }
// every other unit: the three wrapped answers are what they were
{ const a = boot(HTML), b = boot(OLDHTML), walkGeo = o => { const g = o.STARTER_UNITS.geography_path(); o.G.unitStudies.geography_path = g; const outp = [];
    o.unitStageFormOpen("geography_path", "kidg"); o.unitStageFormSet("stage", "3"); o.unitStageEnroll();
    const snap = () => { const s = o.unitStageStatus(g, "kidg"); outp.push([s.stage, s.next && s.next.n, s.side && s.side.n, o.sides(g, "kidg").map(x => x.n)]); };
    snap(); o.unitStageMoveUp("geography_path", "kidg", undefined, 11); snap(); o.unitStageMoveUp("geography_path", "kidg", undefined, 10); snap(); learnAll(o.G.masteryData, "kidg"); o.unitStageMoveUp("geography_path", "kidg"); snap();
    return [outp, o.G.writes.map(x => x[1])]; };
  let ga, gb; try { ga = J(walkGeo(a)); gb = J(walkGeo(b)); } catch (e) { ga = "T" + e.message; gb = ""; }
  ok(ga === gb && /\[3,4,10,\[10,11(?:,12,13,14,15)?(?:,16,17,18,19,20,21)?(?:,22,23,24,25,26,27)?\]\]/.test(ga), "the Geography Path's side stages (Landmarks early, Maps & my community) answer exactly as before", ga.slice(0, 300)); }

console.log("\n6. The notebook");
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_HSPATH_START"), e = NBSRC.indexOf("  // NB_HSPATH_END\n"), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_HSPATH_START") && /2026-12-24/.test(nblk) && /2026-12-18/.test(nblk) && !FB.test(nblk) && NBSRC.indexOf("  // NB_SCIPK_END\n\n  // NB_HSPATH_START") > 0, "notebooks.js: one NB_HSPATH block (right after NB_SCIPK), dated, writes nothing");
  const NBPK = new Function("return " + /var HSP_NB_PK = (\{[\s\S]*?\n  \});\n/.exec(nblk)[1])(), NBSIDE = new Function("return " + /var HSP_NB_SIDE = (\[[\s\S]*?\]);\n/.exec(nblk)[1])();
  const HAB = new Function("return " + /var HSP_NB_HABITS = (\[[\s\S]*?\]\]);\n/.exec(nblk)[1])();
  ok(J(Object.keys(NBPK)) === J(Object.keys(S.HSP_PIC)) && Object.keys(NBPK).every(k => NBPK[k][0] === S.HSP_PIC[k] && /\?|!|\.$/.test(NBPK[k][1]) && /^Draw /.test(NBPK[k][2])), "the 23 Pre-K–K cards and their pictures are the same in notebooks.js and index.html; each has an ask to read aloud and a thing to draw");
  ok(Object.keys(NBPK).every(k => (NBPK[k][1] + " " + NBPK[k][2]).toLowerCase().indexOf(back[k].toLowerCase().replace(/\.$/, "")) < 0 && back[k].split(/\. /).every(sen => (NBPK[k][1] + " " + NBPK[k][2]).indexOf(sen.replace(/\.$/, "")) < 0)), "a picture card's ask on paper is never the card's rule (the page does not answer the drill)");
  ok(J(NBSIDE) === J(st(7).concat(st(8), st(9)).map(c => c.name)), "the parent's-choice cards notebooks.js keeps off the child's page are exactly the cards of Stages 7–9", NBSIDE.length);
  ok(HAB.length === 14 && new Set(HAB.map(h => h[0])).size === 14 && HAB.every(h => cards.some(c => c.stage < 7 && h[3].test(c.name))) && HAB.every(h => !st(7).concat(st(8), st(9)).some(c => h[3].test(c.name) && h[0] !== "sleep")) && J(HAB.map(h => h[4]).filter(Boolean)) === J(["germs", "teeth", "exercise", "sleep"]), "14 chart rows, each one from a card of the path; four also count a Science Starters My body card (germs, teeth, exercise, sleep)");
  ok(u.stages.filter(s => !s.sideOnly && s.n !== 3).every(s => HAB.some(h => st(s.n).some(c => h[3].test(c.name)))), "every stage of the path but Getting help gives the chart at least one row");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (c, s) => ({ subject: DECK, prompt: c.name, answer: c.def, status: s || "active" });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + (label || "My Healthy Habits — Week")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Letters", prompt: "A", status: "introduction" }];
  const of = (lo, hi, learn) => { const cs = cards.filter(c => c.stage >= lo && c.stage <= hi); return cs.map((c, i) => C(c, i >= cs.length - (learn == null ? 2 : learn) ? "introduction" : "active")); };
  const rows = pg => pg.split('class="hsp-row hsp-habit" data-habit="').slice(1).map(x => x.split('"')[0]);
  const asks = pg => pg.split('class="hsp-ask"').slice(1).map(x => txt("<" + x.split("</div>")[0]).replace(/^> ?/, "").replace(/^\d\. /, ""));
  const pics = pg => pg.split('class="hsp-pic"').slice(1).map(x => txt("<" + x.split("</span></div>")[0]).replace(/^> ?/, "").replace(/^\S+ /, ""));
  const LB2 = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }, LB4 = { kidName: "Makenzie", grade: "4th grade", notebookType: "lib34" }, LB7 = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" };
  const BOOKS = [["the Pre-K / K notebook (Julian)", "julian", {}, of(-2, -1), "Grown-Up Guide — My Healthy Habits"], ["a new Pre-K kid's notebook", "zed", { kidName: "Sam", grade: "Pre-K", notebookType: "", startUnits: true }, of(-2, -1), "Grown-Up Guide — My Healthy Habits"],
    ["Lucy's notebook", "lucy", {}, of(1, 2), "Teaching Companion — My Healthy Habits"], ["the 1st–2nd library notebook", "zed", LB2, of(1, 3), "Parent guide — My Healthy Habits"],
    ["the 3rd–4th library notebook", "zed", LB4, of(4, 6), "Parent guide — My Healthy Habits"], ["the 7th–8th library notebook", "zed", LB7, of(4, 6), "Parent guide — My Healthy Habits"]];
  BOOKS.forEach(([label, kid, ex, items, plabel]) => {
    const g1 = NB.generate(kid, ctx(kid, other.concat(items), ex)), g0 = NB.generate(kid, ctx(kid, other, ex)), o0 = OLD.generate(kid, ctx(kid, other, ex)), pg = page(g1.student), par = page(g1.parent, plabel);
    ok(pg && g1.student.split('<div class="page-label">My Healthy Habits').length === 2 && g0.student.indexOf("My Healthy Habits") < 0 && g0.student.indexOf("hsp-") < 0 && J(g0) === J(o0), label + ": one My healthy habits page with the cards; without them the whole book is byte for byte as before");
    const young = /Pre-K/.test(label), shown = young ? pics(pg) : asks(pg), mine = items.map(i => i.prompt);
    ok(rows(pg).length >= 3 && rows(pg).length <= (young ? 5 : 6) && (pg.match(/class="hsp-dot"/g) || []).length === rows(pg).length * 7 && shown.length >= 2 && shown.every(q => mine.indexOf(q) >= 0), "…a chart of " + rows(pg).length + " habits, a circle for each of the 7 days, and " + shown.length + (young ? " picture cards" : " questions") + " that are the child's own cards", [rows(pg), shown]);
    ok(items.every(i => pg.indexOf(">" + i.answer + "<") < 0 && (i.answer.length < 12 || pg.indexOf(i.answer) < 0)) && par && shown.every(q => par.indexOf(back[q]) >= 0) && g0.parent.indexOf("My Healthy Habits") < 0, "…no card's back is on the child's page; the grown-up's page has one good answer for each");
    ok(g1.student.replace(pg, "").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n") || young || /library/.test(label), "…and the page is the only difference in the child's book" + (young || /library/.test(label) ? " (checked for Lucy's)" : ""));
  });
  const lb = (items, wk, ex) => NB.generate("zed", ctx("zed", items, ex || LB2, wk)), pgOf = (items, wk, ex) => page(lb(items, wk, ex).student);
  ok(J(rows(pgOf([C(st(1)[0])]))) === J(["hands"]) && J(rows(pgOf([C(st(1)[0]), C(st(1)[4])]))) === J(["hands", "teeth"]), "the chart follows the drill: one hand-washing card → the hand-washing row only; the tooth-brushing card adds its row");
  ok(J(rows(pgOf([C(st(1)[0]), { subject: "Science", prompt: "teeth", status: "active" }, { subject: "Science", prompt: "sleep", status: "introduction" }, { subject: "Science", prompt: "plant", status: "active" }]))) === J(["hands", "teeth", "sleep"]), "a child's Science Starters cards teeth and sleep add their rows (the two units share the chart); any other Science card adds none");
  ok(pgOf([{ subject: "Science", prompt: "teeth", status: "active" }, { subject: "Science", prompt: "germs", status: "active" }]) === "" && pgOf([{ subject: "Reading", prompt: st(1)[0].name, status: "active" }]) === "" && pgOf([C(st(1)[0], "parked")]) === "" && pgOf([{ subject: DECK, prompt: "my own card", status: "active" }]) === "", "Science cards alone, the same words in another deck, a parked card or a card Mom wrote that is not a question: no page");
  { const g = pgOf(of(3, 3)); ok(g && rows(g).length === 0 && g.indexOf("hsp-chart") < 0 && asks(g).length === 3, "a child with only Getting help cards: no chart (no habit card yet), three questions instead"); }
  // parent's-choice cards
  { const side = of(7, 9, 0).map((i, k) => Object.assign(i, { status: k % 3 ? "active" : "introduction" })), all = of(4, 6, 0).concat(side);
    let never = true, talked = 0; const seenQ = {};
    for (let wk = 1; wk <= 40; wk++) { [LB4, LB7].forEach(ex => { const g = lb(all, "week" + wk, ex), pg = page(g.student), par = page(g.parent, "Parent guide — My Healthy Habits"); asks(pg).forEach(q => { seenQ[q] = 1; });
        if (NBSIDE.some(q => g.student.indexOf(q) >= 0) || side.some(i => g.student.indexOf(i.answer) >= 0)) never = false; if (/class="hsp-talk"/.test(par) && NBSIDE.some(q => par.indexOf(q) >= 0)) talked++; }); }
    ok(never && Object.keys(seenQ).length >= 20 && Object.keys(seenQ).every(q => NBSIDE.indexOf(q) < 0), "over 40 weeks, 3rd–4th and 7th–8th: no card of a parent's-choice stage is ever on the child's page (not its question, not its answer)", Object.keys(seenQ).length);
    ok(talked === 80, "…the ones being learned are on the grown-up's page, under “Talk it over”", talked);
    ok(pgOf(side, "week3", LB7) === "" && lb(side, "week3", LB7).parent.indexOf("My Healthy Habits") < 0, "a child with ONLY parent's-choice cards gets no page at all");
    ["julian", "lucy"].forEach(kid => { const g = NB.generate(kid, ctx(kid, (kid === "julian" ? of(-2, -1) : of(1, 2)).concat(side)));
      ok(page(g.student) && !NBSIDE.some(q => g.student.indexOf(q) >= 0) && /hsp-talk/.test(g.parent), cap(kid) + "'s notebook: the same — never on the child's page, talked over from the grown-up's"); }); }
  // turns and sameness
  { const seen = {}, all = of(1, 3, 0); let same = true; for (let wk = 1; wk <= 30; wk++) { const p = pgOf(all, "week" + wk); asks(p).forEach(q => { seen[q] = 1; }); if (p !== pgOf(all, "week" + wk)) same = false; }
    ok(Object.keys(seen).length >= 20 && same, "learned cards take turns week by week (" + Object.keys(seen).length + " different questions in 30 weeks); the same week always prints the same"); }
  { const items = of(1, 2, 0); items[20].status = "introduction"; const p = pgOf(items, "week9"); ok(asks(p)[0] === items[20].prompt, "a card being learned is asked first"); }
  ok(!/hspw|hspWeek|HSP_|NB_HSPATH/.test(OLDNB) && (NBSRC.match(/^.*\/\/ NB_HSPATH: .*$/gm) || []).length === 6, "notebooks.js with the block and its six calls taken out still loads (two calls each: Pre-K / K, Lucy's, library)");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", LB2], ["zed", LB4], ["zed", LB7]];
  ok(kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no such card every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4 and 7–8) builds exactly as before");
  { const g = NB.generate("ellis", ctx("ellis", other.concat(of(4, 5)))), g0 = NB.generate("ellis", ctx("ellis", other)); ok(J(g) === J(g0), "Ellis's and Lincoln's own notebooks do not take the page (said in the PR)"); }
}
function cap(s) { return s[0].toUpperCase() + s.slice(1); }

console.log("\n7. The fixture");
ok(!/HSPATH|HSP_|health_safety_path|Health and Safety/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB && OLDNB.length < NBSRC.length, "test_fixtures/hs_path_out.js takes every HSPATH change out of both files");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("hs_path_out.js") >= 0 && typeof FIX.controlChain === "string", "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

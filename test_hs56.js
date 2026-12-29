// ⛑️ HS56 — the Health and Safety Path goes on for 5th and 6th grade: Stages 10–14, the parent's-choice Stage 15 (When a
// worry is too big), and the notebooks' weekly My healthy habits page following them, the 6th-grade notebook included.
// Adrienne 2026-12-25 ("Build all five pieces", to the check of the all-grade units for 5th–6th holes; this is piece 2);
// her rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is on and feeds the drill).
// Made-up kids only. Run: node test_hs56.js
//   1. index.html: one HS56 block, the last thing inside HSPATH, dated; the block is the only change
//   2. the unit's record: everything below Stage 10 is what it was; 100 new question cards in six stages; no card name
//      is another card's, here or in any other ready-made unit; the rules the cards teach
//   3. a kid moves up: ➡ goes 6 → 10 … 14 and stops; Stage 15 is a parent's choice, offered from Stage 10 on
//   4. the notebook: Stage 15 never on the child's page; the new chart rows only from the new cards; the plan box for a
//      child on these stages; the library notebooks and the 6th-grade notebook; nothing changes for a child without them
//   5. the fixture: test_fixtures/hs56_out.js takes it out of both files (control_chain.js finds it; hs_path_out.js calls it)
const fs = require("fs"), path = require("path");
const HS78 = require("./test_fixtures/hs78_out.js");   // ⛑️ HS78 (the 7th–8th grade stages, 2026-12-28) is newer: this test reads the tree without it (test_hs78.js tests it)
const HTML = HS78.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));
const NBSRC = HS78.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const FIX = require("./test_fixtures/hs56_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const ID = "health_safety_path", DECK = "Health and Safety";
// the app's unit code, from the tree: the ready-made units through the end of this block (or, without it, of HSPATH)
function boot(src) {
  const end = src.indexOf("// HS56_END") >= 0 ? src.indexOf("// HS56_END") : src.indexOf("// HSPATH_END");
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
      unitStageMoveUp:(a,b,c,d)=>unitStageMoveUp(a,b,c,d), sides:(u,k)=>{ const st=unitStageStatus(u,k); return geocSides(u,(u.kidStage||{})[k]||{},st.next,k,st.side); },
      form: () => unitStageForm, rows:(u,r)=>_unitStageRowsHtml(u,r), suPlan:(typeof suPlan==="function")?suPlan:null,
      S: (typeof HS56_STAGES!=="undefined") ? HS56_STAGES : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// HS56_START", B = "// HS56_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(B + "// HSPATH_END\n") > HTML.indexOf(A), "one HS56 block, the last thing inside HSPATH (whose record it builds on)");
ok(/2026-12-25/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § HS56/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## HS56/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")) && /## NB_HS56/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "NOTES_app_blocks.md and NOTES_notebook_hub_blocks.md have its sections");
ok(HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) === OLDHTML && !/HS56|hs56/.test(OLDHTML), "the block is the only change to index.html (no other line names it)");
const w = boot(HTML), old = boot(OLDHTML), S = w.S, u = w.STARTER_UNITS[ID](), u0 = old.STARTER_UNITS[ID]();

console.log("\n2. The unit's record");
const deck = u.decks[0], cards = deck.cards, st = n => cards.filter(c => c.stage === n), back = {}; cards.forEach(c => back[c.name] = c.def);
const fresh = cards.slice(u0.decks[0].cards.length);
ok(u0.starterVer === 1 && u.starterVer === 2 && u.id === ID && u.family === "health" && u.nbInsert === false && u.decks.length === 1 && deck.key === DECK && deck.mode === "flip", "the same unit and the same one flip deck; starterVer 1 → 2 (＋ Add the new stages)");
ok(J(u.stages.slice(0, u0.stages.length)) === J(u0.stages) && J(cards.slice(0, 131)) === J(u0.decks[0].cards) && u0.decks[0].cards.length === 131 && J(u.visuals) === J(u0.visuals), "nothing below Stage 10 changes: the 11 stages, their labels and the 131 cards (names, backs, order) are what they were");
ok(J(u.stages.map(s => s.n)) === J([-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) && u.stages.slice(11).every(s => s.label && s.weeklyFrom === 0), "six new stages: 10–15", u.stages.map(s => s.n));
ok(u.stages.filter(s => s.n >= 10 && s.n <= 14).every(s => /\(5th–6th\)$/.test(s.label) && !s.sideOnly && s.openFrom === undefined) && /stress/.test(u.stages[11].label) && /saying no/.test(u.stages[12].label) && /Food labels/.test(u.stages[13].label) && /First aid/.test(u.stages[14].label) && /home alone/.test(u.stages[14].label) && /Online/.test(u.stages[15].label),
  "Stages 10–14 are labeled (5th–6th): feelings and stress, choices and saying no, food labels, first aid and home alone, online");
{ const s15 = u.stages[16];
  ok(s15.n === 15 && s15.sideOnly === true && s15.openFrom === 10 && /parent’s choice/.test(s15.label) && /worry is too big/.test(s15.label) && J(u.stages.filter(s => s.sideOnly).map(s => s.n)) === J([7, 8, 9, 15]), "Stage 15 (When a worry is too big) is a parent's-choice stage, offered from Stage 10 on, and says so in its label"); }
ok(fresh.length === 100 && cards.length === 231 && J([10, 11, 12, 13, 14, 15].map(n => st(n).length)) === J([15, 16, 18, 20, 20, 11]) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "100 new cards after the 131, in path order", [10, 11, 12, 13, 14, 15].map(n => st(n).length));
ok(new Set(cards.map(c => c.name.toLowerCase())).size === cards.length && fresh.every(c => c.name && c.def && c.family && !/[.$#\[\]\/]/.test(c.name) && c.name === c.name.trim() && !/[<>&"]/.test(c.name + c.def)), "names unique in the whole deck and legal keys (no . $ # [ ] /); every card has a back and a family");
ok(fresh.every(c => /\?$/.test(c.name) && c.def.length <= 105 && c.name.length <= 100) && fresh.filter(c => /^What would you do /.test(c.name)).length >= 45 && [10, 11, 12, 13, 14, 15].every(n => st(n).some(c => /^What would you do /.test(c.name))),
  "every new card is a question with one good answer on the back; every stage has “what would you do” cards", fresh.filter(c => c.def.length > 105 || c.name.length > 100).map(c => c.name));
{ const names = {};
  Object.keys(w.STARTER_UNITS).forEach(k => { if (k === ID) return; let r; try { r = w.STARTER_UNITS[k](); } catch (e) { return; } (r.decks || []).forEach(d => (d.cards || []).forEach(c => { names[String(c.name).trim().toLowerCase()] = k; })); });
  const clash = fresh.filter(c => names[c.name.toLowerCase()]);
  ok(Object.keys(names).length > 3000 && !clash.length, "no new card name is a card name of any other ready-made unit (a child's backs are kept by the card's front)", clash.map(c => c.name)); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === ID) return true; let a, b; try { a = J(old.STARTER_UNITS[k]()); } catch (e) { a = "T"; } try { b = J(w.STARTER_UNITS[k]()); } catch (e) { b = "T"; } return a === b; }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "every other ready-made unit, the list of units and the How-tos are what they were");
ok(J(u).length < 60000 && u.desc.indexOf(u0.desc) === 0 && /5th and 6th grade/.test(u.desc) && /parent’s choice/.test(u.desc.slice(u0.desc.length)), "the description goes on to say what the new stages are; the record stays small", J(u).length);
// what the cards teach: rules that must not drift
ok(back["About how many hours of sleep does a 5th or 6th grader need each night?"] === "9 to 12 hours" && /25 grams/.test(back["About how much added sugar a day is the most a child should have?"]) && /^No\./.test(back["Are energy drinks okay for kids?"]) &&
  /60 minutes every day/.test(back["What kinds of exercise does your body need each week?"]) && /5 is low and 20 is high/.test(back["What does the percent Daily Value on a food label tell you?"]), "Stage 12: 9 to 12 hours of sleep, 25 grams of added sugar, no energy drinks, 60 active minutes, 5 low and 20 high");
ok(/cool running water for at least 10 minutes/.test(back["What would you do for a small burn?"]) && /lean forward/.test(back["What would you do if your nose kept bleeding?"]) && /9-1-1/.test(back["What would you do if someone was choking and could not talk?"]) &&
  back["What would you do if the ground started to shake in an earthquake?"] === "Drop, cover and hold on" && back["How long do you wait to go back outside after the last thunder?"] === "30 minutes" && /lowest floor/.test(back["What would you do if a tornado warning sounded?"]) &&
  back["Who decides if you are ready to stay home alone?"] === "My parents" && /Never say I am alone/.test(back["What would you do if a caller asked if your parents were home?"]) && /Get out of the house first/.test(back["What would you do if you smelled smoke or gas while home alone?"]), "Stage 13: burns, nosebleeds, choking, earthquake, thunder, tornado; home alone is the parents' call");
ok(back["What is the youngest age most social media sites allow?"] === "13" && st(14).filter(c => /parent|grown-up/.test(c.def)).length >= 8 && st(14).some(c => /cyberbullying/i.test(c.name)) && st(14).some(c => /phishing/.test(c.name)) && st(14).some(c => /digital footprint/.test(c.name)), "Stage 14: footprint, cyberbullying, scams, age 13; eight answers end with telling a parent or a grown-up");
ok(/^9-8-8/.test(back["What number can anyone call or text for help in a crisis?"]) && st(15).filter(c => /trusted grown-up|parent/.test(c.def)).length >= 3 && /even if they asked me to keep it secret/.test(back["What would you do if a friend said they wanted to hurt themselves?"]) && st(15).every(c => !/suicid|kill|die\b|cut /i.test(c.name + c.def)),
  "Stage 15: the signs, 9-8-8, and always “tell a trusted grown-up”, in plain words");
ok(st(10).concat(st(11), st(12), st(13), st(14)).every(c => !/depress|anxiety|hurt themselves|hopeless|9-8-8/i.test(c.name + c.def)), "no card of Stages 10–14 is about the warning signs: those are Stage 15's alone");

console.log("\n3. A kid moves up");
const WR = /^(mastery\/kid[a-z](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/health_safety_path\/(kidStage|enrolled)\/kid[a-z])$/;
const learnAll = (md, kid) => (md[kid] || []).forEach(i => { i.status = "active"; });
{ const o = boot(HTML), uu = o.STARTER_UNITS[ID](), md = o.G.masteryData; o.G.unitStudies[ID] = uu;
  const start = (kid, n) => { o.unitStageFormOpen(ID, kid); o.unitStageFormSet("stage", String(n)); o.unitStageEnroll(); };
  const sides = kid => o.sides(uu, kid).map(s => s.n), stage = kid => uu.kidStage[kid].stage, next = kid => { const s = o.unitStageStatus(uu, kid); return s.next ? s.next.n : null; };
  start("kida", 6);
  ok(stage("kida") === 6 && next("kida") === 10 && J(sides("kida")) === J([7, 8, 9]), "a child on Stage 6: ➡ is now Stage 10 (it used to end there); the side buttons are 7, 8 and 9, not 15 yet", [next("kida"), sides("kida")]);
  { const row = o.rows(uu, ["kida"]).replace(/<[^>]+>/g, "|");
    ok(/\|\u27A1 Start Stage 10: Feelings and stress \(5th–6th\)\|/.test(row) && !/Stage 15/.test(row), "the child's row in Units: ➡ Start Stage 10: Feelings and stress (5th–6th)", row.replace(/\|+/g, "|").slice(0, 400)); }
  const walk = [];
  for (let k = 0; k < 6; k++) { learnAll(md, "kida"); const s = o.unitStageStatus(uu, "kida"); walk.push([s.stage, s.next ? s.next.n : null]); if (s.next) o.unitStageMoveUp(ID, "kida"); }
  ok(J(walk) === J([[6, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, null]]) && stage("kida") === 14, "➡ walks 6 → 10 → 11 → 12 → 13 → 14 and stops (never 7, 8, 9 or 15)", walk);
  ok(o.G.writes.length > 0 && o.G.writes.every(x => WR.test(x[1])) && !(md.kida || []).some(i => st(15).concat(st(7), st(8), st(9)).some(c => c.name === i.prompt)), "the whole walk: targeted writes only, and not one card of a parent's-choice stage was given", o.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  start("kidb", 10);
  ok(stage("kidb") === 10 && J((md.kidb || []).filter(i => i.subject === DECK).map(i => i.prompt)) === J(st(10).slice(0, 2).map(c => c.name)) && (md.kidb || []).every(i => i.answer === back[i.prompt]) && (md.kidb_custom_items || []).length === 15,
    "a new 5th or 6th grader started on Stage 10: its first two cards start learning with their backs; only that stage's 15 cards are on the list");
  ok(J(sides("kidb")) === J([7, 8, 9, 15]), "on Stage 10 the fourth side button appears: Stage 15", sides("kidb"));
  { const row = o.rows(uu, ["kidb"]).replace(/<[^>]+>/g, "|");
    ok(/\|or \u27A1 Stage 15: When a worry is too big \(5th up, a parent’s choice\)\|/.test(row), "…named in full on the child's row: “or ➡ Stage 15: When a worry is too big (5th up, a parent’s choice)”", row.replace(/\|+/g, "|").slice(0, 600)); }
  learnAll(md, "kidb"); o.G.asked.length = 0; o.unitStageMoveUp(ID, "kidb", undefined, 15);
  ok(stage("kidb") === 15 && o.G.asked.length === 1 && /^Start When a worry is too big/.test(o.G.asked[0]), "Mom's tap on its button asks first, then starts Stage 15", o.G.asked);
  ok((md.kidb || []).filter(i => st(15).some(c => c.name === i.prompt)).length === 2 && next("kidb") === 11 && sides("kidb").indexOf(15) < 0, "its first two cards start; ➡ goes back to the path where it was left (Stage 11); Stage 15 is not offered twice", [next("kidb"), sides("kidb")]);
  start("kidc", 15);
  ok(stage("kidc") === 15 && next("kidc") === 10, "a child Mom started right on Stage 15 goes to Stage 10 next (where it opens from)", next("kidc"));
  start("kidd", 5);
  ok(J(sides("kidd")) === J([7, 8, 9]) && next("kidd") === 6, "a 3rd–4th child on Stage 5 is offered what they were before: 7, 8, 9"); }
{ const o = boot(HTML), uu = o.STARTER_UNITS[ID](); o.G.unitStudies[ID] = uu;
  o.G.grade = { key: "PreK" }; o.unitStageFormOpen(ID, "kida"); const a = o.form().stage; o.G.grade = null; o.unitStageFormOpen(ID, "kidb");
  ok(a === -2 && o.form().stage === 1, "the Start form opens where it did: the first early stage for Pre-K, Stage 1 otherwise"); }
ok(/health_safety:\{[^\n]*"3":\{stage:4/.test(HTML) && !/"5":\{stage:1[0-5]/.test(blk) && !/gradeStart|GST_AT|svm|UNITFEED|ufl/i.test(blk.replace(/^\/\/.*$/gm, "")), "the block sets no grade start, feed or survey row itself (the grade starts table gives 5th and 6th their stage)");

console.log("\n4. notebooks.js: the My healthy habits page");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const na = NBSRC.indexOf("  // NB_HS56_START"), ne = NBSRC.indexOf("  // NB_HS56_END\n"), nblk = NBSRC.slice(na, ne);
ok(na > 0 && ne > na && once(NBSRC, "// NB_HS56_START") && NBSRC.indexOf("  // NB_HSPATH_END\n\n  // NB_HS56_START") > 0 && /2026-12-25/.test(nblk) && /2026-12-18/.test(nblk) && !FB.test(nblk), "one NB_HS56 block, right after NB_HSPATH, dated, writes nothing");
const TB = (() => { const m = /var HS56_NB = (\{[\s\S]*?\n  \});\n/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
ok(TB && J(Object.keys(TB).map(Number)) === J(S.map(s => s.n)) && S.every(s => J(TB[s.n]) === J([].concat(...s.fams.map(f => f[1].map(c => c[0]))))), "the notebook's list of card names is the unit's, stage by stage");
const ROWS = (() => { const m = /\n  (\[\["cope"[\s\S]*?\]\])\.forEach/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
ok(ROWS && ROWS.length === 7 && ROWS.every(r => r.length === 5 && r[3] instanceof RegExp && /^I /.test(r[2]) && !u0.decks[0].cards.some(c => r[3].test(c.name)) && st(10).concat(st(11), st(12), st(13), st(14)).some(c => r[3].test(c.name)) && !st(15).some(c => r[3].test(c.name))),
  "seven new chart rows; each comes from a Stage 10–14 card and from no card below Stage 10 (a younger child's chart is what it was)", ROWS && ROWS.filter(r => u0.decks[0].cards.some(c => r[3].test(c.name))).map(r => r[0]));
const NB = load(NBSRC), OLD = load(OLDNB);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (p, s, subj) => ({ subject: subj || DECK, prompt: p, answer: back[p] || "", status: s || "active" });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const of = (ns, learn) => [].concat(...ns.map(n => st(n))).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active"));
const pageOf = (h) => { const i = h.indexOf('<div class="page-label">My Healthy Habits — Week'); if (i < 0) return ""; const a = h.indexOf('<div class="hsp-b"', i), b = h.indexOf('<div class="page-label">', a); return h.slice(i, b < 0 ? h.length : b); };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const habits = (pg) => (pg.match(/data-habit="([a-z0-9]+)"/g) || []).map(x => x.slice(12, -1));
const other = [C("Red", "active", "Colors"), C("plant", "active", "Science")];
const L5 = { kidName: "Taylor", grade: "5th grade", notebookType: "lib56" }, L6 = { kidName: "Sam", grade: "6th grade", notebookType: "lib56" }, L3 = { kidName: "Makenzie", grade: "3rd grade", notebookType: "lib34" };
const LEARN = ["What is a coping skill?", "What are three healthy ways to cope with stress?"];
[["the 6th-grade", "lincoln", {}], ["the library's (5th grade)", "zed", L5], ["the library's (6th grade)", "zed", L6]].forEach(([label, kid, ex]) => {
  const items = other.concat(of([10], LEARN));
  const g1 = NB.generate(kid, ctx(kid, items, ex)), g0 = NB.generate(kid, ctx(kid, other, ex)), o0 = OLD.generate(kid, ctx(kid, other, ex));
  const pg = pageOf(g1.student);
  ok(pg && g1.student.split("My Healthy Habits — Week").length === 2 && g0.student.indexOf("My Healthy Habits") < 0, label + " notebook: one My healthy habits page for a child with Stage 10 cards, none without");
  ok(J(g0) === J(o0), label + ": with no card of the deck the whole notebook (child's and grown-up's) is byte for byte as before");
  ok(!/\{\{[a-z]+:/.test(pg) && pg.indexOf("undefined") < 0 && pg.indexOf("NaN") < 0, label + ": the page is painted in the notebook's own colors (no token left, nothing undefined)", (pg.match(/\{\{[a-z]+:[^}]*\}\}/) || [])[0]);
  ok(J(habits(pg)) === J(["cope", "askhelp"]) && /I used a healthy way to calm down/.test(pg) && /I asked for help when I needed it/.test(pg), label + ": the chart's rows are the habits Stage 10's cards are about", habits(pg));
  const asks = pg.split('class="hsp-ask"').slice(1).map(h => txt("<" + h.split("</div>")[0] + "</div>").replace(/^[^>]*>\s*/, "").replace(/^\d+\.\s*/, ""));
  ok(J(asks) === J(LEARN) && st(10).every(c => pg.indexOf(c.def) < 0), label + ": What would you do? asks the two cards being learned, and prints no card's back", asks);
  ok(/class="hsp-goal hs56-plan"/.test(pg) && /My plan for this week/.test(pg) && /What could get in the way:/.test(pg) && pg.split('class="hs56-row"').length === 5 && !/Draw yourself doing it/.test(pg), label + ": the last box is My plan for this week (four lines to write on), not the drawing box");
  const grown = g1.parent;
  ok(typeof grown === "string" && LEARN.every(q => grown.indexOf(back[q]) >= 0), label + ": one good answer for each is on the grown-up's pages", Object.keys(g1));
  const tagged = NB.generate(kid, ctx(kid, items, Object.assign({ nbPageTags: true, pageTurns: null }, ex))).student, ti = tagged.indexOf('<div class="page-label">My Healthy Habits — Week');
  ok(ti > 0 && /data-nb-day="week"[^>]*data-nb-name="My healthy habits"|data-nb-name="My healthy habits"[^>]*data-nb-day="week"/.test(tagged.slice(Math.max(0, ti - 400), ti + 400)), label + ": the page is tagged a weekly page named “My healthy habits”, so pages-a-day gives it a turn", tagged.slice(Math.max(0, ti - 200), ti + 80)); });
// Stage 15 never on the child's page
[["lincoln", {}], ["zed", L5]].forEach(([kid, ex]) => {
  const s15 = st(15).map((c, i) => C(c.name, i < 3 ? "introduction" : "active")), g = NB.generate(kid, ctx(kid, other.concat(of([10]), s15), ex)), pg = pageOf(g.student), grown = g.parent;
  ok(pg && st(15).every(c => g.student.indexOf(c.name) < 0) && !/depress|anxiety|9-8-8|hopeless/i.test(txt(pg)), kid + ": with Stage 15 started, not one of its questions is in the child's book");
  ok(/Talk it over/.test(grown) && st(15).slice(0, 3).every(c => grown.indexOf(c.name) >= 0 && grown.indexOf(c.def.replace(/’/g, "’")) >= 0), kid + ": its cards being learned are on the grown-up's page under “Talk it over”, with their backs");
  const only = NB.generate(kid, ctx(kid, other.concat(s15), ex));
  ok(only.student.indexOf("My Healthy Habits") < 0, kid + ": a child who has only Stage 15 cards gets no page at all"); });
// a younger child's page is what it was
{ const young = [].concat(...[4, 5, 6].map(n => st(n))).map((c, i) => C(c.name, i % 7 === 0 ? "introduction" : "active"));
  [["zed", L3, "week16"], ["zed", L3, "week17"], ["lucy", {}, "week16"]].forEach(([kid, ex, wk]) => {
    ok(J(NB.generate(kid, ctx(kid, other.concat(young), ex, wk))) === J(OLD.generate(kid, ctx(kid, other.concat(young), ex, wk))), kid + " (" + (ex.grade || "her own notebook") + ", " + wk + ") with Stage 4–6 cards only: the whole notebook is byte for byte as before (the drawing box stays, no new row)"); });
  const pk = [].concat(st(-2), st(-1)).map(c => C(c.name));
  ok(J(NB.generate("julian", ctx("julian", pk, {}))) === J(OLD.generate("julian", ctx("julian", pk, {}))), "the Pre-K / K notebook with the picture cards: byte for byte as before"); }
// rows across the stages, over the weeks
{ const seen = {}; for (let k = 1; k <= 12; k++) habits(pageOf(NB.generate("zed", ctx("zed", of([10, 11, 12, 13, 14]), L5, "week" + k)).student)).forEach(h => { seen[h] = 1; });
  ok(["cope", "askhelp", "think", "label", "active", "post", "screen", "sleep", "online"].every(h => seen[h]) && Object.keys(seen).length === 9, "a child with all five stages: over the weeks the chart takes turns through nine rows (the seven new ones, bedtime and online)", Object.keys(seen));
  const pg = pageOf(NB.generate("zed", ctx("zed", of([10, 11, 12, 13, 14]), L5)).student);
  ok(habits(pg).length === 6 && /hs56-plan/.test(pg), "six rows a week, with the plan box"); }
ok((NBSRC.match(/^    (?:var hs56ln = |if \(hs56ln\) )[^\n]*$/gm) || []).length === 2 && /var hs56ln = hs56Week\(ctx, wn\); if \(hs56ln\) parts\.push\(nbTag\(ctx, hs56ThemePage\(wn, hs56ln, LN_UNIT, false\), "week", "My healthy habits"\)\);/.test(NBSRC), "two hook-up lines in the 6th-grade notebook: the page (a weekly page) and its answers");
{ const g = NB.generate("ellis", ctx("ellis", other.concat(of([10])), {}));
  ok(J(g) === J(OLD.generate("ellis", ctx("ellis", other.concat(of([10])), {}))), "the 4th-grade notebook is not given the page (as before, byte for byte)"); }

console.log("\n5. The fixture");
ok(!/HS56|hs56/.test(OLDHTML) && !/HS56|hs56/.test(OLDNB) && OLDHTML.length < HTML.length && OLDNB.length < NBSRC.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "hs56_out.js takes the feature out of both files and leaves a tree without it alone");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("hs56_out.js") >= 0 && typeof FIX.controlChain === "string" && FIX.controlChain > require("./test_fixtures/hs_path_out.js").controlChain, "control_chain.js finds it, and takes it out before HSPATH");
{ const H = require("./test_fixtures/hs_path_out.js"); let a, b;
  try { a = H.out(HTML); b = H.nb(NBSRC); } catch (e) { a = String(e); }
  ok(typeof a === "string" && typeof b === "string" && !/HSPATH|HS56|health_safety_path/.test(a) && !/hspw|hs56|NB_HSPATH/.test(b) && a === H.out(OLDHTML) && b === H.nb(OLDNB), "hs_path_out.js still takes the whole health unit out of this tree (it calls hs56_out first)", a && a.slice(0, 200)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

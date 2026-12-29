// ⛑️ HS78 — Health for teens: the Health and Safety Path goes on for 7th and 8th grade. Stages 16–19 (taking care of my
// mind, healthy friendships, food, sleep and a growing body, social media and me), the parent's-choice Stages 20 (When
// someone is in real danger) and 21 (Pressure, pictures and dating), and the notebooks' weekly My healthy habits page
// following them. Adrienne 2026-12-28 (7th–8th grade notebooks done the way 3rd–4th and 5th–6th were; piece 15 of that
// build list); her rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is on and feeds the drill).
// Made-up kids only. Run: node test_hs78.js
//   1. index.html: one HS78 block, the last thing inside HSPATH, dated; the block is the only change
//   2. the unit's record: everything below Stage 16 is what it was; 98 new question cards in six stages; no card name
//      is another card's, here or in any other ready-made unit; the rules the cards teach; the sensitive words stay in
//      the parent's-choice stages
//   3. a kid moves up: ➡ goes 14 → 16 … 19 and stops; Stages 20 and 21 are a parent's choice, offered from Stage 16 on
//   4. the notebook: Stages 20 and 21 never on the child's page; the new chart rows only from the new cards; the
//      check-in above the plan box for a teen; the 7th–8th library notebook; nothing changes for a child without them
//   5. the fixture: test_fixtures/hs78_out.js takes it out of both files (control_chain.js finds it; hs56_out.js calls it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/health_class_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))   /* 🩺 HLTHCLASS 2026-12-29: the high school Health class names this unit's deck for its twin cards; this test reads the tree without it */;
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FIX = require("./test_fixtures/hs78_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const ID = "health_safety_path", DECK = "Health and Safety";
const HARD = /eating disorder|self-harm|suicid|9-8-8|hurting (yourself|their own|themselves)|private picture|sextortion|dating|consent/i;   // the parent's-choice stages' words
// the app's unit code, from the tree: the ready-made units through the end of this block (or, without it, of HSPATH)
function boot(src) {
  const end = src.indexOf("// HSPATH_END");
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
      S: (typeof HS78_STAGES!=="undefined") ? HS78_STAGES : null };`)(G, db);
  w.G = G; return w;
}


console.log("\n1. index.html");
const A = "// HS78_START", B = "// HS78_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(B + "// HSPATH_END\n") > HTML.indexOf(A) && HTML.indexOf("_END\n" + A) > 0, "one HS78 block, the last thing inside HSPATH (whose record it builds on)");
ok(/2026-12-28/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § HS78/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## HS78/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")) && /## NB_HS78/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "NOTES_app_blocks.md and NOTES_notebook_hub_blocks.md have its sections");
ok(HTML.slice(0, HTML.indexOf(A)) + HTML.slice(HTML.indexOf(B) + B.length) === OLDHTML && !/HS78|hs78/.test(OLDHTML), "the block is the only change to index.html (no other line names it)");
const w = boot(HTML), old = boot(OLDHTML), S = w.S, u = w.STARTER_UNITS[ID](), u0 = old.STARTER_UNITS[ID]();

console.log("\n2. The unit's record");
const deck = u.decks[0], cards = deck.cards, st = n => cards.filter(c => c.stage === n), back = {}; cards.forEach(c => back[c.name] = c.def);
const N0 = u0.decks[0].cards.length, fresh = cards.slice(N0), OPEN = [16, 17, 18, 19], ALL = [16, 17, 18, 19, 20, 21];
const open = [].concat(...OPEN.map(st)), side = st(20).concat(st(21));
ok(u0.starterVer === 2 && u.starterVer === 3 && u.id === ID && u.family === "health" && u.nbInsert === false && u.decks.length === 1 && deck.key === DECK && deck.mode === "flip", "the same unit and the same one flip deck; starterVer 2 → 3 (＋ Add the new stages)");
ok(N0 === 231 && J(u.stages.slice(0, u0.stages.length)) === J(u0.stages) && J(cards.slice(0, N0)) === J(u0.decks[0].cards) && J(u.visuals) === J(u0.visuals), "nothing below Stage 16 changes: the 17 stages, their labels and the 231 cards (names, backs, order) are what they were");
ok(J(u.stages.map(s => s.n)) === J([-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]) && u.stages.slice(17).every(s => s.label && s.weeklyFrom === 0), "six new stages: 16–21", u.stages.map(s => s.n));
ok(u.stages.filter(s => s.n >= 16 && s.n <= 19).every(s => /\(7th–8th\)$/.test(s.label) && !s.sideOnly && s.openFrom === undefined) && /my mind/.test(u.stages[17].label) && /friendships/.test(u.stages[18].label) && /Food, sleep/.test(u.stages[19].label) && /Social media/.test(u.stages[20].label),
  "Stages 16–19 are labeled (7th–8th): my mind, friendships, food and sleep, social media");
ok(u.stages.slice(21).every(s => s.sideOnly === true && s.openFrom === 16 && /\(7th up, a parent’s choice\)$/.test(s.label)) && /real danger/.test(u.stages[21].label) && /pictures and dating/.test(u.stages[22].label) && J(u.stages.filter(s => s.sideOnly).map(s => s.n)) === J([7, 8, 9, 15, 20, 21]),
  "Stages 20 and 21 are parent's-choice stages, offered from Stage 16 on, and say so in their labels");
ok(fresh.length === 98 && cards.length === 329 && J(ALL.map(n => st(n).length)) === J([18, 18, 18, 20, 12, 12]) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "98 new cards after the 231, in path order", ALL.map(n => st(n).length));
ok(new Set(cards.map(c => c.name.toLowerCase())).size === cards.length && fresh.every(c => c.name && c.def && c.family && !/[.$#\[\]\/]/.test(c.name) && c.name === c.name.trim() && !/[<>&"]/.test(c.name + c.def)), "names unique in the whole deck and legal keys (no . $ # [ ] /); every card has a back and a family");
ok(fresh.every(c => /\?$/.test(c.name) && c.def.length <= 105 && c.name.length <= 100) && fresh.filter(c => /^What would you do /.test(c.name)).length >= 40 && ALL.every(n => st(n).some(c => /^What would you do /.test(c.name))),
  "every new card is a question with one good answer on the back; every stage has “what would you do” cards", fresh.filter(c => c.def.length > 105 || c.name.length > 100).map(c => c.name));
{ const names = {};
  Object.keys(w.STARTER_UNITS).forEach(k => { if (k === ID) return; let r; try { r = w.STARTER_UNITS[k](); } catch (e) { return; } (r.decks || []).forEach(d => (d.cards || []).forEach(c => { names[String(c.name).trim().toLowerCase()] = k; })); });
  const clash = fresh.filter(c => names[c.name.toLowerCase()]);
  ok(Object.keys(names).length > 3000 && !clash.length, "no new card name is a card name of any other ready-made unit (a child's backs are kept by the card's front)", clash.map(c => c.name)); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === ID) return true; let a, b; try { a = J(old.STARTER_UNITS[k]()); } catch (e) { a = "T"; } try { b = J(w.STARTER_UNITS[k]()); } catch (e) { b = "T"; } return a === b; }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "every other ready-made unit, the list of units and the How-tos are what they were");
ok(J(u).length < 90000 && u.desc.indexOf(u0.desc) === 0 && /7th and 8th grade/.test(u.desc) && /parent’s choice/.test(u.desc.slice(u0.desc.length)), "the description goes on to say what the new stages are; the record stays small", J(u).length);
// what the cards teach: rules that must not drift
ok(/^8 hours\. 8 to 10 hours/.test(back["What is the least sleep a 13-year-old should get on a school night?"]) && /body clock shifts later/.test(back["Why do many teens not feel sleepy until late at night?"]) && back["Where is the best place for your phone overnight?"] === "Charging outside my bedroom" &&
  /^Little or none/.test(back["How much caffeine is good for a young teen?"]) && /^Drink water/.test(back["What would you do if you wanted a sports drink after a normal gym class?"]) && /Ask a doctor or a parent first/.test(back["What would you do before trying a protein powder or a muscle supplement?"]) && /slow growth/.test(back["Why is dieting risky for a growing teen?"]),
  "Stage 18: 8 to 10 hours of sleep, the later body clock, the phone out of the bedroom, little or no caffeine, water, no supplements or diets without a doctor or a parent");
ok(st(16).filter(c => /adult|counselor|helper/.test(c.name + c.def)).length >= 4 && /smart and brave/.test(back["What is stigma?"]) && st(17).some(c => /boundary/.test(c.name)) && st(17).some(c => /apology/.test(c.name)) && st(17).some(c => /upstander/.test(c.name)),
  "Stage 16 teaches who helps and how to ask; Stage 17 boundaries, apologies and standing up");
ok(/keeps me watching/.test(back["What does a social media algorithm do?"]) && /^No\./.test(back["Can a disappearing message really disappear?"]) && st(19).some(c => /deepfake/.test(c.name)) && st(19).some(c => /likes/.test(c.name)) && st(19).some(c => /location/.test(c.name)) && /people I know in real life/.test(back["What would you do if someone you did not know sent a follow request?"]),
  "Stage 19: how the feed works, likes, location, deepfakes, strangers, and nothing really disappears");
ok(open.every(c => !HARD.test(c.name + c.def) && !/depress|anxiety|hopeless/i.test(c.name + c.def)), "no card of Stages 16–19 names an eating disorder, self-harm, suicide, 9-8-8, private pictures or dating: those are the parent's-choice stages' alone", open.filter(c => HARD.test(c.name + c.def)).map(c => c.name));
ok(st(20).filter(c => /9-8-8/.test(c.def)).length === 2 && /9-1-1/.test(back["What would you do if someone’s life was in danger right now?"]) && st(20).filter(c => /adult|doctors/.test(c.def)).length >= 5 && /^Tell anyway/.test(back["What would you do if a friend in crisis made you promise not to tell?"]) && /^No\. Asking shows I care/.test(back["Does asking a friend if they are thinking about suicide put the idea in their head?"]) &&
  st(20).every(c => !/\b(cut|cutting|pills?|overdos|hang|starv|purg|calorie|pounds?)\b/i.test(c.name + c.def)), "Stage 20: 9-8-8 and 9-1-1, a trusted adult every time, a promise to keep it secret is not kept, and no card names a method or a number to copy");
ok(/^Say no and not send it/.test(back["What would you do if someone asked you to send a private picture of yourself?"]) && /^Not pay, stop replying, save the messages and tell a parent/.test(back["What would you do if someone threatened to share a picture of you unless you paid?"]) && /^No\./.test(back["Is it your fault if someone tricks or threatens you over a picture?"]) &&
  /^Take It Down/.test(back["What free tool helps take a private picture of a minor off the internet?"]) && /not a yes/.test(back["What does consent mean?"]) && st(21).filter(c => /parent|adult/.test(c.def)).length >= 5, "Stage 21: never send, never pay, it is not your fault, Take It Down, what consent means, and telling a parent or a trusted adult");

console.log("\n3. A kid moves up");
const WR = /^(mastery\/kid[a-z](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/health_safety_path\/(kidStage|enrolled)\/kid[a-z])$/;
const learnAll = (md, kid) => (md[kid] || []).forEach(i => { i.status = "active"; });
{ const o = boot(HTML), uu = o.STARTER_UNITS[ID](), md = o.G.masteryData; o.G.unitStudies[ID] = uu;
  const start = (kid, n) => { o.unitStageFormOpen(ID, kid); o.unitStageFormSet("stage", String(n)); o.unitStageEnroll(); };
  const sides = kid => o.sides(uu, kid).map(s => s.n), stage = kid => uu.kidStage[kid].stage, next = kid => { const s = o.unitStageStatus(uu, kid); return s.next ? s.next.n : null; };
  start("kida", 14);
  ok(stage("kida") === 14 && next("kida") === 16 && J(sides("kida")) === J([7, 8, 9, 15]), "a child on Stage 14: ➡ is now Stage 16 (it used to end there); the side buttons are 7, 8, 9 and 15, not 20 or 21 yet", [next("kida"), sides("kida")]);
  { const row = o.rows(uu, ["kida"]).replace(/<[^>]+>/g, "|");
    ok(/\|\u27A1 Start Stage 16: Taking care of my mind \(7th–8th\)\|/.test(row) && !/Stage 2[01]/.test(row), "the child's row in Units: ➡ Start Stage 16: Taking care of my mind (7th–8th)", row.replace(/\|+/g, "|").slice(0, 400)); }
  const walk = [];
  for (let k = 0; k < 5; k++) { learnAll(md, "kida"); const s = o.unitStageStatus(uu, "kida"); walk.push([s.stage, s.next ? s.next.n : null]); if (s.next) o.unitStageMoveUp(ID, "kida"); }
  ok(J(walk) === J([[14, 16], [16, 17], [17, 18], [18, 19], [19, null]]) && stage("kida") === 19, "➡ walks 14 → 16 → 17 → 18 → 19 and stops (never 15, 20 or 21)", walk);
  ok(o.G.writes.length > 0 && o.G.writes.every(x => WR.test(x[1])) && !(md.kida || []).some(i => side.concat(st(15), st(7), st(8), st(9)).some(c => c.name === i.prompt)), "the whole walk: targeted writes only, and not one card of a parent's-choice stage was given", o.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  start("kidb", 16);
  ok(stage("kidb") === 16 && J((md.kidb || []).filter(i => i.subject === DECK).map(i => i.prompt)) === J(st(16).slice(0, 2).map(c => c.name)) && (md.kidb || []).every(i => i.answer === back[i.prompt]) && (md.kidb_custom_items || []).length === 18,
    "a new 7th or 8th grader started on Stage 16: its first two cards start learning with their backs; only that stage's 18 cards are on the list");
  ok(J(sides("kidb")) === J([7, 8, 9, 15, 20, 21]), "on Stage 16 the two new side buttons appear: Stages 20 and 21", sides("kidb"));
  { const row = o.rows(uu, ["kidb"]).replace(/<[^>]+>/g, "|");
    ok(/\|or \u27A1 Stage 20: When someone is in real danger \(7th up, a parent’s choice\)\|/.test(row) && /\|or \u27A1 Stage 21: Pressure, pictures and dating \(7th up, a parent’s choice\)\|/.test(row), "…each named in full on the child's row", row.replace(/\|+/g, "|").slice(0, 900)); }
  learnAll(md, "kidb"); o.G.asked.length = 0; o.unitStageMoveUp(ID, "kidb", undefined, 20);
  ok(stage("kidb") === 20 && o.G.asked.length === 1 && /^Start When someone is in real danger/.test(o.G.asked[0]), "Mom's tap on its button asks first, then starts Stage 20", o.G.asked);
  ok((md.kidb || []).filter(i => st(20).some(c => c.name === i.prompt)).length === 2 && next("kidb") === 17 && sides("kidb").indexOf(20) < 0 && sides("kidb").indexOf(21) >= 0, "its first two cards start; ➡ goes back to the path where it was left (Stage 17); Stage 20 is not offered twice, Stage 21 still is", [next("kidb"), sides("kidb")]);
  learnAll(md, "kidb"); o.G.asked.length = 0; o.unitStageMoveUp(ID, "kidb", undefined, 21);
  ok(stage("kidb") === 21 && o.G.asked.length === 1 && next("kidb") === 17, "the same for Stage 21: it asks first, and ➡ still goes back to Stage 17", [stage("kidb"), o.G.asked, next("kidb")]);
  start("kidd", 10);
  ok(J(sides("kidd")) === J([7, 8, 9, 15]) && next("kidd") === 11, "a 5th–6th child on Stage 10 is offered what they were before: 7, 8, 9, 15", sides("kidd")); }
ok(!/gradeStart|GST_AT|svm|UNITFEED|ufl/i.test(blk.replace(/^\/\/.*$/gm, "")), "the block sets no grade start, feed or survey row itself (the grade starts table gives 7th and 8th their stage)");

console.log("\n4. notebooks.js: the My healthy habits page");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const na = NBSRC.indexOf("  // NB_HS78_START"), ne = NBSRC.indexOf("  // NB_HS78_END\n"), nblk = NBSRC.slice(na, ne);
ok(na > 0 && ne > na && once(NBSRC, "// NB_HS78_START") && NBSRC.indexOf("_END\n\n  // NB_HS78_START") > 0 && /2026-12-28/.test(nblk) && /2026-12-18/.test(nblk) && !FB.test(nblk), "one NB_HS78 block, right after the 5th–6th one, dated, writes nothing");
const TB = (() => { const m = /var HS78_NB = (\{[\s\S]*?\n  \});\n/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
ok(TB && J(Object.keys(TB).map(Number)) === J(S.map(s => s.n)) && S.every(s => J(TB[s.n]) === J([].concat(...s.fams.map(f => f[1].map(c => c[0]))))), "the notebook's list of card names is the unit's, stage by stage");
const ROWS = (() => { const m = /\n  (\[\["named"[\s\S]*?\]\])\.forEach/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
ok(ROWS && ROWS.length === 9 && ROWS.every(r => r.length === 5 && r[3] instanceof RegExp && /^(I|My) /.test(r[2]) && /^[a-z0-9]+$/.test(r[0]) && !u0.decks[0].cards.some(c => r[3].test(c.name)) && open.some(c => r[3].test(c.name)) && !side.some(c => r[3].test(c.name))),
  "nine new chart rows; each comes from a Stage 16–19 card and from no card below Stage 16 (a younger child's chart is what it was)", ROWS && ROWS.filter(r => u0.decks[0].cards.some(c => r[3].test(c.name)) || !open.some(c => r[3].test(c.name))).map(r => r[0]));
const NB = load(NBSRC), OLD = load(OLDNB);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (p, s, subj) => ({ subject: subj || DECK, prompt: p, answer: back[p] || "", status: s || "active" });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const of = (ns, learn) => [].concat(...ns.map(n => st(n))).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active"));
const pageOf = (h) => { const i = h.indexOf('<div class="page-label">My Healthy Habits — Week'); if (i < 0) return ""; const a = h.indexOf('<div class="hsp-b"', i), b = h.indexOf('<div class="page-label">', a); return h.slice(i, b < 0 ? h.length : b); };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const habits = (pg) => (pg.match(/data-habit="([a-z0-9]+)"/g) || []).map(x => x.slice(12, -1));
const other = [C("Red", "active", "Colors"), C("plant", "active", "Science")];
const L7 = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }, L8 = { kidName: "Sam", grade: "8th grade", notebookType: "lib78" }, L5 = { kidName: "Makenzie", grade: "5th grade", notebookType: "lib56" };
const LEARN = ["What is a thinking trap?", "What is self-talk?"];
[["the library's (7th grade)", "zed", L7], ["the library's (8th grade)", "zed", L8], ["the 6th-grade", "lincoln", {}]].forEach(([label, kid, ex]) => {
  const items = other.concat(of([16], LEARN));
  const g1 = NB.generate(kid, ctx(kid, items, ex)), g0 = NB.generate(kid, ctx(kid, other, ex)), o0 = OLD.generate(kid, ctx(kid, other, ex));
  const pg = pageOf(g1.student);
  ok(pg && g1.student.split("My Healthy Habits — Week").length === 2 && g0.student.indexOf("My Healthy Habits") < 0, label + " notebook: one My healthy habits page for a child with Stage 16 cards, none without");
  ok(J(g0) === J(o0), label + ": with no card of the deck the whole notebook (child's and grown-up's) is byte for byte as before");
  ok(!/\{\{[a-z]+:/.test(pg) && pg.indexOf("undefined") < 0 && pg.indexOf("NaN") < 0, label + ": the page is painted in the notebook's own colors (no token left, nothing undefined)", (pg.match(/\{\{[a-z]+:[^}]*\}\}/) || [])[0]);
  ok(J(habits(pg)) === J(["named", "selftalk", "reach"]) && /I named how I felt/.test(pg) && /I checked in on a friend/.test(pg), label + ": the chart's rows are the habits Stage 16's cards are about", habits(pg));
  const asks = pg.split('class="hsp-ask"').slice(1).map(h => txt("<" + h.split("</div>")[0] + "</div>").replace(/^[^>]*>\s*/, "").replace(/^\d+\.\s*/, ""));
  ok(J(asks) === J(LEARN) && st(16).every(c => pg.indexOf(c.def) < 0), label + ": the page asks the two cards being learned, and prints no card's back", asks);
  ok(/class="hs78-check"/.test(pg) && /How was my week\?/.test(pg) && pg.split('class="hs78-rate"').length === 5 && ["Sleep", "Mood", "Friends", "Screens"].every(k => pg.indexOf(">" + k + "<") > 0) && pg.indexOf('class="hs78-check"') < pg.indexOf('class="hsp-goal ') && /My plan for this week/.test(pg) && !/Draw yourself doing it/.test(pg),
    label + ": How was my week? (sleep, mood, friends, screens, 1 to 5) sits above My plan for this week; no drawing box");
  const grown = g1.parent;
  ok(typeof grown === "string" && LEARN.every(q => grown.indexOf(back[q]) >= 0), label + ": one good answer for each is on the grown-up's pages", Object.keys(g1));
  const tagged = NB.generate(kid, ctx(kid, items, Object.assign({ nbPageTags: true, pageTurns: null }, ex))).student, ti = tagged.indexOf('<div class="page-label">My Healthy Habits — Week');
  ok(ti > 0 && /data-nb-day="week"[^>]*data-nb-name="My healthy habits"|data-nb-name="My healthy habits"[^>]*data-nb-day="week"/.test(tagged.slice(Math.max(0, ti - 400), ti + 400)), label + ": the page is tagged a weekly page named “My healthy habits”, so pages-a-day gives it a turn", tagged.slice(Math.max(0, ti - 200), ti + 80)); });
// Stages 20 and 21 never on the child's page
[["zed", L7], ["lincoln", {}]].forEach(([kid, ex]) => {
  const hard = side.map((c, i) => C(c.name, (i % 12) < 2 ? "introduction" : "active")), g = NB.generate(kid, ctx(kid, other.concat(of([16]), hard), ex)), pg = pageOf(g.student), grown = g.parent;
  ok(pg && side.every(c => g.student.indexOf(c.name) < 0) && !HARD.test(txt(pg)), kid + ": with Stages 20 and 21 started, not one of their questions or words is in the child's book");
  ok(/Talk it over/.test(grown) && [st(20)[0], st(20)[1], st(21)[0], st(21)[1]].every(c => grown.indexOf(c.name) >= 0 && grown.indexOf(c.def) >= 0), kid + ": their cards being learned are on the grown-up's page under “Talk it over”, with their backs");
  const only = NB.generate(kid, ctx(kid, other.concat(hard), ex));
  ok(only.student.indexOf("My Healthy Habits") < 0, kid + ": a child who has only parent's-choice cards gets no page at all"); });
// a younger child's page is what it was
{ const young = [].concat(...[10, 11, 12, 13, 14].map(n => st(n))).map((c, i) => C(c.name, i % 7 === 0 ? "introduction" : "active")), low = [].concat(...[4, 5, 6].map(n => st(n))).map((c, i) => C(c.name, i % 7 === 0 ? "introduction" : "active"));
  [["zed", L5, "week16", young], ["zed", L5, "week17", young], ["lincoln", {}, "week16", young], ["zed", L7, "week16", young], ["lucy", {}, "week16", low], ["zed", L7, "week16", low]].forEach(([kid, ex, wk, its]) => {
    ok(J(NB.generate(kid, ctx(kid, other.concat(its), ex, wk))) === J(OLD.generate(kid, ctx(kid, other.concat(its), ex, wk))), kid + " (" + (ex.grade || "own notebook") + ", " + wk + ") with only cards below Stage 16: the whole notebook is byte for byte as before (no check-in, no new row)"); });
  const pk = [].concat(st(-2), st(-1)).map(c => C(c.name));
  ok(J(NB.generate("julian", ctx("julian", pk, {}))) === J(OLD.generate("julian", ctx("julian", pk, {}))), "the Pre-K / K notebook with the picture cards: byte for byte as before"); }
// rows across the stages, over the weeks; no older row comes from a teen card
{ const seen = {}; for (let k = 1; k <= 12; k++) habits(pageOf(NB.generate("zed", ctx("zed", of(OPEN), L7, "week" + k)).student)).forEach(h => { seen[h] = 1; });
  ok(J(Object.keys(seen).sort()) === J(ROWS.map(r => r[0]).sort()), "a teen with all four stages: over the weeks the chart takes turns through the nine new rows and no row written for a younger child", Object.keys(seen));
  const pg = pageOf(NB.generate("zed", ctx("zed", of(OPEN), L7)).student);
  ok(habits(pg).length === 6 && /hs78-check/.test(pg) && /hs56-plan/.test(pg), "six rows a week, with the check-in and the plan box"); }
{ const g = NB.generate("ellis", ctx("ellis", other.concat(of([16])), {}));
  ok(J(g) === J(OLD.generate("ellis", ctx("ellis", other.concat(of([16])), {}))), "the 4th-grade notebook is not given the page (as before, byte for byte)"); }

console.log("\n5. The fixture");
ok(!/HS78|hs78/.test(OLDHTML) && !/HS78|hs78/.test(OLDNB) && OLDHTML.length < HTML.length && OLDNB.length < NBSRC.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "hs78_out.js takes the feature out of both files and leaves a tree without it alone");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("hs78_out.js") >= 0 && typeof FIX.controlChain === "string" && FIX.controlChain > require("./test_fixtures/hs56_out.js").controlChain, "control_chain.js finds it, and takes it out before the 5th–6th block");
{ const H = require("./test_fixtures/hs_path_out.js"); let a, b;
  try { a = H.out(HTML); b = H.nb(NBSRC); } catch (e) { a = String(e); }
  ok(typeof a === "string" && typeof b === "string" && !/HSPATH|HS78|health_safety_path/.test(a) && !/hspw|hs78|NB_HSPATH/.test(b) && a === H.out(OLDHTML) && b === H.nb(OLDNB), "hs_path_out.js still takes the whole health unit out of this tree (the chain reaches this block first)", a && a.slice(0, 200)); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

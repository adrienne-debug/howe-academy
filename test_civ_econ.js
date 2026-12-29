// 🏛️ CIVECON — the Civics & Economics Path: how our government works and how an economy works, as a unit with a drill for 7th
// and 8th grade, and the notebooks' weekly "Civics and economics" page. Adrienne 2026-12-28 (the 7th–8th grade readiness check,
// piece 12 of its build list: "Civics and economics, NEW unit: how laws are made, checks and balances, courts, rights and duties,
// elections, state and local government, supply and demand, trade, inflation") and her rule 2026-12-18 (everything a kid learns
// in the notebook comes from a unit that is on and feeds the drill). Made-up children only. Run: node test_civ_econ.js
//   1. index.html: one CIVECON block, dated; 11 stages; two decks of its own whose cards are words with a meaning
//   2. the United States Path and the Money Path are shared, not repeated: same decks, same names, same backs
//   3. it joins by its own record: the Units tab family, the survey row, 7th and 8th grade starts, the placement list
//   4. a brand-new kid joins at stage 1 (or further along); targeted writes only
//   5. notebooks.js: the stage table is the unit's; the page prints only for a child with the unit's own cards
//   6. the page: match, think it through (never ahead of the drill), use it, find it in real life; the answers
//   7. the fixture: test_fixtures/civ_econ_out.js takes the feature out of both files (control_chain.js finds it)
"use strict";
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/algebra1_out.js").later(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), "out")   /* 🎓 every class written after Algebra 1 is taken out first (each has its own test; a history class holds twins of this unit’s cards by name) */, NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/civ_econ_out.js"), OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const LUCY = (() => { const i = HTML.indexOf("const MAST_LUCY_BANK={"); return HTML.slice(i, HTML.indexOf("\n};", i) + 3); })();
const VOCAB = (() => { const i = HTML.indexOf("const MAST_VOCAB_DEFS={"); return HTML.slice(i, HTML.indexOf("\nif(typeof _wrSlashDefs", i)); })();
function boot(src) {
  const end = src.indexOf("// CIVECON_END") >= 0 ? src.indexOf("// CIVECON_END") : src.indexOf("// ALGSTEPS_END") >= 0 ? src.indexOf("// ALGSTEPS_END") : src.indexOf("// BEFOREALG_END");   // ALGSTEPS (2026-12-28) sits between the Before Algebra Path and this block since the 7th–8th combine
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), end);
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, uaSpec, unitStageFormOpen, unitStageFormSet, unitStageEnroll, mastFullBank, MAST_VOCAB_DEFS,
      ce: (typeof CE_STAGES!=="undefined") ? { CE_STAGES, CE_SHARED, CE_SHARED_DECK, CE_UNIT_ID, CE_GOV, CE_ECO } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// CIVECON_START", B = "// CIVECON_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_END") && HTML.indexOf(A) === HTML.indexOf("// ALGSTEPS_END\n") + 16, "one CIVECON block, after the starter units, right after the Before Algebra Path's blocks (BEFOREALG, then its 7th–8th stages, ALGSTEPS)");
ok(/2026-12-28/.test(blk) && /2026-12-18/.test(blk) && /NOTES_app_blocks\.md § CIVECON/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no shuffle emoji");
ok(/## CIVECON/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), S = w.ce, u = w.STARTER_UNITS.civics_econ_path && w.STARTER_UNITS.civics_econ_path();
ok(u && u.id === "civics_econ_path" && u.starter === "civics_econ_path" && u.starterVer === 1 && u.title === "Civics & Economics Path" && u.emoji === "\u{1F3DB}\uFE0F", "a starter unit: civics_econ_path");
ok(u.nbInsert === false, "no unit block of its own in the notebook (the Civics and economics page is its paper)");
const LABELS = ["Why we have government", "Three branches, checks and balances", "How a law is made", "The courts", "Rights and duties", "Elections", "State and local government",
  "Scarcity and choices", "Supply and demand", "Trade", "Inflation and the whole economy"];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), "11 stages: seven of civics, then four of economics", u.stages.map(s => s.label));
ok(/Every child starts at stage 1/.test(u.desc) && /United States Path and the Money Path already teach are the same cards here/.test(u.desc), "the description tells Mom: start at stage 1, and that the shared words are not learned twice");
const gov = u.decks[0], eco = u.decks[1], own = gov.cards.concat(eco.cards), st = (d, n) => d.cards.filter(c => c.stage === n);
ok(u.decks.length === 5 && gov.key === "Government" && eco.key === "Economics" && [gov, eco].every(d => d.mode === "flip" && d.introCap === 2 && d.groupBy === "family"), "two decks of its own: Government and Economics (flip), two new cards at a time");
ok(gov.cards.length === 125 && eco.cards.length === 75 && J([1, 2, 3, 4, 5, 6, 7].map(n => st(gov, n).length)) === J([16, 15, 16, 21, 16, 23, 18]) && J([8, 9, 10, 11].map(n => st(eco, n).length)) === J([17, 20, 18, 20]) && !gov.cards.some(c => c.stage > 7) && !eco.cards.some(c => c.stage < 8),
  "200 cards of its own: 125 Government in stages 1–7, 75 Economics in stages 8–11", [gov.cards.length, eco.cards.length, [1, 2, 3, 4, 5, 6, 7].map(n => st(gov, n).length), [8, 9, 10, 11].map(n => st(eco, n).length)]);
ok([gov, eco].every(d => d.cards.every((c, i) => c.name && c.def && c.family && c.order === i + 1 && (!i || c.stage >= d.cards[i - 1].stage))), "every card has a word, a meaning, a family; in stage order");
ok(new Set(own.map(c => c.name.toLowerCase())).size === own.length && own.every(c => !/[.$#\[\]\/?]/.test(c.name) && c.name.length <= 26), "the words are unique, legal keys, short, and never a question", own.filter(c => /[.$#\[\]\/?]/.test(c.name) || c.name.length > 26).map(c => c.name));
ok(own.every(c => !new RegExp("\\b" + c.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(c.def) && !/\.$/.test(c.def) && c.def.length <= 130), "no meaning says its own word; meanings are short", own.filter(c => new RegExp("\\b" + c.name + "\\b", "i").test(c.def) || c.def.length > 130).map(c => c.name));
ok([["rule of law", 1], ["judicial review", 2], ["filibuster", 3], ["burden of proof", 4], ["due process", 4], ["civic duty", 5], ["Electoral College", 6], ["reserved powers", 7], ["scarcity", 8], ["equilibrium price", 9], ["import tariff", 10], ["GDP", 11]].every(([n, s]) => own.some(c => c.name === n && c.stage === s)), "a well-known word in each stage is where it belongs");
ok(own.find(c => c.name === "Electoral College").def === "the 538 electors who formally choose the President; 270 wins" && own.find(c => c.name === "cloture").def === "a vote of 60 senators that ends a filibuster" && own.find(c => c.name === "import tariff").def === "a tax on goods brought in from another country", "three backs read as written");
const V = u.visuals || {};
ok(Object.keys(V).length >= 12 && Object.keys(V).every(k => own.some(c => "Government_" + c.name === k || "Economics_" + c.name === k)), "pictures are keyed to its own cards");
const H = w.STARTER_HOWTO;
ok(H.Government && H.Economics && [H.Government, H.Economics].every(h => h.main.length <= 240 && h.kid.length <= 240 && /what it means in their own words/.test(h.main)), "the two How-tos fit the box: say what it means, then flip");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.civics_econ_path && !old.ce && !old.STARTER_HOWTO.Government && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "civics_econ_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is still there, in the same order");
ok(Object.keys(old.STARTER_UNITS).every(k => { let a, b; try { a = J(old.STARTER_UNITS[k]()); } catch (e) { return true; } try { b = J(w.STARTER_UNITS[k]()); } catch (e) { b = null; } return a === b; }) && J(old.UA_ATTACH) === J(w.UA_ATTACH), "no other unit's record and no hook-up row changes");
const others = Object.keys(old.STARTER_UNITS).map(k => { try { const x = old.STARTER_UNITS[k](k === "geography_path" ? { home: "North Carolina" } : undefined); return { id: k, decks: (x && x.decks) || [] }; } catch (e) { return { id: k, decks: [] }; } });
ok([].concat(...others.map(x => x.decks.map(d => d.key))).every(k => k !== "Government" && k !== "Economics") && !/\n  (Government|Economics):\[/.test(HTML), "no other starter unit (and no built-in list) has a Government or Economics deck");
{ // backs share the kid's definitions map by card name: a word of this unit must not be any other card's name
  const taken = new Set([].concat(...others.map(x => [].concat(...x.decks.map(d => (d.cards || []).map(c => String(c.name).toLowerCase()))))));
  ok(others.filter(x => x.decks.length).length >= 20 && taken.size > 5000 && own.every(c => !taken.has(c.name.toLowerCase())), "no word of this unit is the name of a card in any other starter unit", own.filter(c => taken.has(c.name.toLowerCase())).map(c => c.name));
  ok(own.every(c => w.MAST_VOCAB_DEFS[c.name.toLowerCase()] == null && w.MAST_VOCAB_DEFS[c.name] == null), "…nor a word with a built-in back", own.filter(c => w.MAST_VOCAB_DEFS[c.name.toLowerCase()] != null).map(c => c.name)); }

console.log("\n2. The United States Path and the Money Path are shared, not repeated");
const USD = (() => { const s = fs.readFileSync(path.join(__dirname, "us.js"), "utf8"), i = s.indexOf("const US_DATA=") + 14; let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}") { d--; if (!d) break; } } return JSON.parse(s.slice(i, j + 1)); })();
const dk = k => u.decks.find(d => d.key === k);
ok(J(u.decks.slice(2).map(d => d.key)) === J(["Civics", "Amendments", "Money"]) && dk("Civics").cards.length === 33 && dk("Amendments").cards.length === 7 && dk("Money").cards.length === 9, "49 cards sit on the other paths' own decks: 33 Civics, 7 Amendments, 9 Money");
["Civics", "Amendments"].forEach(k => {
  const src = USD.cards.filter(c => c.deck === k), conf = USD.decks.find(d => d.key === k);
  ok(dk(k).cards.every(c => { const s = src.filter(x => x.name === c.name); return s.length === 1 && s[0].def === c.def && S.CE_SHARED[k][c.name] === c.def; }) && Object.keys(S.CE_SHARED[k]).length === dk(k).cards.length, k + ": each is one of the United States Path's cards by its exact name, with its exact back (us.js)", dk(k).cards.filter(c => !src.some(x => x.name === c.name && x.def === c.def)).map(c => c.name));
  ok(conf.mode === dk(k).mode && conf.introCap === dk(k).introCap, "…on a deck set up the same way there");
});
ok(J(dk("Civics").cards.map(c => c.name).sort()) === J(USD.cards.filter(c => c.deck === "Civics").map(c => c.name).sort()), "every Civics word of the United States Path has its place in a stage here: none is written a second time");
{ const mon = old.STARTER_UNITS.money_path(), md = mon.decks.find(d => d.key === "Money");
  ok(dk("Money").cards.every(c => { const s = md.cards.filter(x => x.name === c.name); return s.length === 1 && s[0].def === c.def && S.CE_SHARED.Money[c.name] === c.def; }) && md.mode === dk("Money").mode && md.introCap === dk("Money").introCap, "Money: each is one of the Money Path's cards by its exact name, with its exact back, on a deck set up the same way");
  ok(["price", "consumer", "producer", "opportunity cost", "entrepreneur", "profit"].every(x => dk("Money").cards.some(c => c.stage === 8 && (c.name + " " + c.def).toLowerCase().indexOf(x) >= 0)) && dk("Money").cards.filter(c => c.stage === 7).length === 2 && J(dk("Money").cards.filter(c => c.stage === 11).map(c => c.name)) === J(["Investing: What is inflation?"]), "price, consumer, producer, opportunity cost, entrepreneur and profit stand in stage 8; sales and property tax in stage 7; what inflation is in stage 11");
  const usNames = new Set(USD.cards.map(c => c.name.toLowerCase())), mTerms = ["inflation", "profit", "opportunity cost", "price", "consumer", "producer", "entrepreneur", "sales tax", "property tax", "income tax", "imports", "exports"];
  ok(own.every(c => !usNames.has(c.name.toLowerCase())) && own.every(c => mTerms.indexOf(c.name.toLowerCase()) < 0), "no word of this unit is a twin of a United States Path card or of a word those paths (or the Geography Path) teach", own.filter(c => usNames.has(c.name.toLowerCase())).map(c => c.name)); }

console.log("\n3. It joins by its own record");
ok(u.family === "world", "its family for the Units tab and the survey's Our country and world row: world");
ok(J(u.gradeStart) === J({ "7": { stage: 1, what: "why we have government" }, "8": { stage: 1, what: "why we have government" } }), "offered to 7th and 8th grade, both at stage 1 (no younger grade, so the 5th and 6th grade starts do not change)");
ok(once(HTML, FX.ROW) && HTML.indexOf(FX.ROW) > HTML.indexOf("const PLC_NOCHECK={") && HTML.indexOf(FX.ROW) < HTML.indexOf("};", HTML.indexOf("const PLC_NOCHECK={")), "one row on the placement checks' no-check list, with its reason");

console.log("\n4. A brand-new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/civics_econ_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.civics_econ_path = u; const md = w.G.masteryData;
  ok(!w.uaLocked(u, "kida") && !w.uaSpec(u, "kida"), "no hook-up row: the plain way (Mom picks the stage)");
  w.unitStageFormOpen("civics_econ_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []), g = it.filter(i => i.subject === "Government"), c = it.filter(i => i.subject === "Civics");
  ok(J(g.map(i => i.prompt)) === J(["rule of law", "limited government"]) && g.every(i => i.status === "introduction" && i.answer === own.find(x => x.name === i.prompt).def), "stage 1: rule of law and limited government start learning, each with its back", it.map(i => i.subject + ":" + i.prompt));
  ok(J(c.map(i => i.prompt)) === J(["Constitution", "law", "citizen"]) && c.every(i => i.answer === S.CE_SHARED.Civics[i.prompt]), "…and the first three Civics words start on the United States Path's deck, with its backs", c.map(i => i.prompt));
  ok(((md.kida_settings || {}).cat_modes || {}).Government === "flip" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "flip decks; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J((((md.kida_settings || {}).cat_instructions) || {}).Government) === J(H.Government.main), "the How-to rides along to the drill");
  ok(J(w.mastFullBank("kida").Government) === J(st(gov, 1).map(x => x.name)) && !it.some(i => i.subject === "Economics" || i.subject === "Money" || i.subject === "Amendments"), "only stage 1's cards are on the kid's list; nothing of the later stages");
  w.G.writes.length = 0;
  w.unitStageFormOpen("civics_econ_path", "kidb"); w.unitStageFormSet("stage", "9"); w.unitStageEnroll();
  const mb = (md.kidb || []);
  ok(J(mb.filter(i => i.subject === "Economics").map(i => i.prompt)) === J(["consumer demand", "market supply"]) && w.G.writes.every(x => WR.test(x[1])) && u.kidStage.kidb.stage === 9, "an older kid can be put further along (stage 9): consumer demand and market supply start", mb.map(i => i.subject + ":" + i.prompt));
}

console.log("\n5. notebooks.js: the table and who gets the page");
const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
const na = NBSRC.indexOf("  // NB_CIVECON_START"), ne = NBSRC.indexOf("  // NB_CIVECON_END\n"), nblk = NBSRC.slice(na, ne);
ok(na > 0 && ne > na && once(NBSRC, "// NB_CIVECON_START") && /2026-12-28/.test(nblk) && /2026-12-18/.test(nblk) && !FB.test(nblk), "one NB_CIVECON block, dated, writes nothing");
const TB = (() => { const m = /var CE_NB = (\[[\s\S]*?\n  \]);\n/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
const ASK = (() => { const m = /var CE_ASK = (\[[\s\S]*?\n  \]);\n/.exec(nblk); return m ? new Function("return " + m[1])() : null; })();
ok(TB && TB.length === 11 && TB.every((r, i) => r[0] === i + 1 && r[1] === LABELS[i] && J(r[2].split("|")) === J(own.filter(c => c.stage === r[0]).map(c => c.name))), "the page's table is the unit's: each stage's label and its own words, in order", (TB || []).filter((r, i) => J(r[2].split("|")) !== J(own.filter(c => c.stage === r[0]).map(c => c.name))).map(r => r[0]));
{ const stageOf = {}; u.decks.forEach(d => d.cards.forEach(c => { stageOf[c.name] = c.stage; }));
  ok(ASK && ASK.length === 33 && [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].every(n => ASK.filter(a => a[0] === n).length === 3), "three problems to think through for every stage");
  ok(ASK.every(a => a[1].split("|").every(nm => stageOf[nm] === a[0])), "every problem leans only on cards of its own stage (this unit's, or the shared ones the stage lists)", ASK.filter(a => !a[1].split("|").every(nm => stageOf[nm] === a[0])).map(a => a[1]));
  ok(ASK.every(a => /\?|\.$/.test(a[2]) && a[3] && !/[<>]/.test(a[2] + a[3]) && a[2].length <= 170), "each has a question and an answer for the grown-up page"); }
const NB = load(NBSRC), OLD = load(OLDNB);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const C = (p, s, subj, a) => ({ subject: subj || "Government", prompt: p, status: s || "active", answer: a });
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, JSON.parse(J(extra || {})));
const upTo = (n, learn) => [].concat(...u.decks.map(d => d.cards.filter(c => c.stage <= n).map(c => C(c.name, (learn || []).indexOf(c.name) >= 0 ? "introduction" : "active", d.key, c.def))));
const pageOf = (h) => { const i = h.indexOf('<div class="page-label">Civics and Economics — Week'); if (i < 0) return ""; const a = h.indexOf('<div class="page"', i), b = h.indexOf("\n</div>", a); return h.slice(i, b + 7); };
const txt = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const part = (pg, cls) => pg.split('class="' + cls + '"').slice(1).map(h => txt("<" + h.split(/<div class="ce-/)[0]).replace(/\s*<div$/, ""));
const wordsOf = pg => part(pg, "ce-word").map(t => t.replace(/^[^>]*>\s*/, "").replace(/^\d\. /, ""));
const meansOf = pg => part(pg, "ce-mean").map(t => t.replace(/^[^>]*>\s*/, "").replace(/^[A-F] /, ""));
const asksOf = pg => part(pg, "ce-ask").map(t => t.replace(/^[^>]*>\s*/, "").replace(/^\d\. /, ""));
const usesOf = pg => part(pg, "ce-use").map(t => t.replace(/^[^>]*>\s*/, ""));
const other = [C("Red", "active", "Colors"), C("What day comes after Sunday?", "introduction", "Calendar")];
const L78 = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" };
const KIDS = [["the library's (7th grade)", "zed", L78, true], ["the library's (5th grade)", "zed", { kidName: "Sam", grade: "5th grade", notebookType: "lib56" }, true], ["the library's (4th grade)", "zed", { kidName: "Makenzie", grade: "4th grade", notebookType: "lib34" }, true],
  ["Lincoln's", "lincoln", {}, true], ["Julian's (Pre-K)", "julian", {}, false], ["Lucy's", "lucy", {}, false], ["Ellis's", "ellis", {}, false]];
KIDS.forEach(([label, kid, ex, has]) => {
  const items = other.concat(upTo(2, ["veto override", "impeachment"]));
  const g1 = NB.generate(kid, ctx(kid, items, ex)), g0 = NB.generate(kid, ctx(kid, other, ex)), o0 = OLD.generate(kid, ctx(kid, other, ex)), o1 = OLD.generate(kid, ctx(kid, items, ex));
  ok(J(g0) === J(o0), label + " notebook: with no cards of the unit the whole notebook (child's and grown-up's) is byte for byte as before");
  if (!has) { ok(J(g1) === J(o1), label + " notebook does not take the page (a 7th and 8th grade unit): nothing changes"); return; }
  const pg = pageOf(g1.student);
  ok(pg && g1.student.split("Civics and Economics — Week").length === 2 && g0.student.indexOf("Civics and Economics") < 0 && g0.student.indexOf("ce-box") < 0, label + ": one Civics and economics page for a kid with the unit's cards, none without");
  ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === o1.student.replace(/\n+/g, "\n"), label + ": that page is the only difference in the child's book");
  ok(!/\{\{[a-z]+:/.test(pg) && pg.indexOf("undefined") < 0 && pg.indexOf("NaN") < 0, label + ": the page is painted in the notebook's own colors (no token left, nothing undefined)");
  const tagged = NB.generate(kid, ctx(kid, items, Object.assign({ nbPageTags: true, pageTurns: null }, ex))).student, ti = tagged.indexOf('<div class="page-label">Civics and Economics');
  ok(/^<div class="page" data-nb-day="week" data-nb-name="Civics and economics"/.test(tagged.slice(tagged.indexOf('<div class="page"', ti))), label + ": the page is tagged for the week, named Civics and economics (so it takes its turn with pages a day)");
});
{ const g = NB.generate("zed", ctx("zed", upTo(2, ["veto override", "impeachment"]), L78)), g0 = NB.generate("zed", ctx("zed", [], L78));
  ok(/Civics and economics — from the Government and Economics drill cards \(Units ▸ Civics &amp; Economics Path\)\. Match: 1 [A-F], 2 [A-F]/.test(g.parent) && /Think it through: 1\. /.test(g.parent) && g0.parent.indexOf("Civics and economics") < 0, "the library notebook's grown-up guide names the page and gives the answers");
  ok(g.student.indexOf("Civics and Economics — Week") < g.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page");
  const only = upTo(7).filter(c => c.subject === "Civics" || c.subject === "Amendments" || c.subject === "Money");
  ok(only.length === 42 && NB.generate("zed", ctx("zed", only, L78)).student.indexOf("Civics and Economics") < 0, "a kid with only United States Path and Money Path cards (the unit is not on) gets no page");
  ok(NB.generate("zed", ctx("zed", [C("tariff", "active", "Vocabulary", "x"), C("Our own card", "introduction", "Government", "y")], L78)).student.indexOf("Civics and Economics") < 0, "…nor does a word in another deck, or a Government card the unit does not have"); }

console.log("\n6. The page");
const pk = (items, wk) => pageOf(NB.generate("zed", ctx("zed", items, L78, wk)).student);
const back = n => { for (const d of u.decks) { const c = d.cards.find(x => x.name === n); if (c) return c.def; } return null; };
{ const p = pk(upTo(3, ["filibuster", "cloture", "lobbyist"])), ws = wordsOf(p), ms = meansOf(p), as = asksOf(p), us = usesOf(p);
  ok(ws.length === 6 && J(ws.slice(0, 3)) === J(["lobbyist", "filibuster", "cloture"]) && ws.every(n => upTo(3).some(c => c.prompt === n)), "match: six of the child's words, the three being learned first", ws);
  ok(ms.length === 6 && J(ms.slice().sort()) === J(ws.map(back).sort()) && J(ms) !== J(ws.map(back)), "…with their own cards' meanings, printed mixed up", ms);
  ok(as.length === 2 && ASK.some(a => a[0] === 3 && a[2] === as[0]) && ASK.some(a => a[0] < 3 && a[2] === as[1]), "think it through: one problem from the newest stage, one from an earlier stage", as);
  ok(J(us) === J(["lobbyist", "filibuster"]) && /Find it in real life/.test(p) && /Stage 3 · How a law is made/.test(p), "use it: two of the words being learned; find it in real life; the header names the stage", us);
  const ansTxt = ASK.filter(a => as.indexOf(a[2]) >= 0).map(a => a[3]);
  const think = txt(p.slice(p.indexOf("Think it through"), p.indexOf("Use it. Write")));
  const open = ASK.filter(a => a[2].indexOf(a[3]) < 0);   // a "this or that?" problem names its choices; every other answer is never on the child's page
  ok(ansTxt.length === 2 && open.length >= 28 && open.every(a => think.indexOf(a[3]) < 0), "the box never prints a problem's answer", open.filter(a => think.indexOf(a[3]) >= 0).map(a => a[3])); }
{ // never ahead of the drill: a problem prints only when the child has every card it leans on
  const first = [C("Constitution", "introduction", "Civics", back("Constitution")), C("law", "introduction", "Civics", back("law")), C("citizen", "introduction", "Civics", back("citizen")), C("rule of law", "introduction", "Government", back("rule of law")), C("limited government", "introduction", "Government", back("limited government"))];
  const p = pk(first), as = asksOf(p);
  ok(J(as) === J([ASK[0][2]]) && wordsOf(p).length === 4 && usesOf(p).length === 2 && /Stage 1 · Why we have government/.test(p), "the first week (five new cards): a match, the one problem the child's cards cover (the rule of law), two words to use", as);
  const none = pk([C("natural rights", "introduction", "Government", back("natural rights")), C("common good", "active", "Government", back("common good"))]);
  ok(asksOf(none).length === 0 && none.indexOf("Think it through") < 0 && wordsOf(none).length === 2, "no problem's cards yet: the box is left out, the rest of the page prints");
  let bad = [];
  for (let n = 1; n <= 11; n++) for (let wkn = 1; wkn <= 12; wkn++) { const its = upTo(n).filter(c => c.prompt !== "veto override"), have = new Set(its.map(c => c.prompt));
    asksOf(pk(its, "week" + wkn)).forEach(q => { const a = ASK.find(x => x[2] === q); if (!a || !a[1].split("|").every(nm => have.has(nm))) bad.push([n, wkn, q]); }); }
  ok(!bad.length, "at every stage, every week: each printed problem's cards are all in the child's hands", bad.slice(0, 3)); }
{ const all = upTo(11), seenW = new Set(), seenA = new Set(); let bad = [];
  for (let wkn = 1; wkn <= 36; wkn++) { const p = pk(all, "week" + wkn), ws = wordsOf(p), as = asksOf(p);
    ws.forEach(x => seenW.add(x)); as.forEach(x => seenA.add(x));
    if (ws.length !== 6 || meansOf(p).length !== 6 || as.length !== 2 || usesOf(p).length !== 2 || !ASK.some(a => a[0] === 11 && a[2] === as[0])) bad.push(wkn); }
  ok(!bad.length, "a kid who has learned everything: every week six words to match, two problems (one of the last stage), two words to use", bad);
  ok(seenW.size >= 60 && seenA.size >= 20, "…and the words and problems take turns week by week (" + seenW.size + " words, " + seenA.size + " problems in a school year)"); }
{ const a = pk(upTo(6), "week7"), b = pk(upTo(6), "week7"), c = pk(upTo(6), "week8");
  ok(a === b && a !== c, "the same week prints the same page again; another week is different");
  const noBack = pk(upTo(2).map(c => Object.assign({}, c, { answer: undefined })));
  ok(noBack && wordsOf(noBack).length === 0 && usesOf(noBack).length === 2, "cards that carry no back: the match box is left out, never a blank meaning"); }

console.log("\n7. The fixture");
ok(FX.controlChain === "2026-12-28c" && OLDHTML.indexOf("CIVECON") < 0 && OLDHTML.length === HTML.length - blk.length - FX.ROW.length && FX.out(OLDHTML) === OLDHTML, "civ_econ_out.out cuts the block and the placement row from index.html and nothing else; a tree without it comes back as it is");
ok(!/ceNbPages|CE_NB|NB_CIVECON/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && (NBSRC.match(/^    ceNbPages\(/gm) || []).length === 2, "civ_econ_out.nb cuts NB_CIVECON and its two hook-up lines from notebooks.js");
ok(require("./test_fixtures/control_chain.js").stripAll(HTML).indexOf("CIVECON") < 0, "control_chain.js finds the fixture by itself");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

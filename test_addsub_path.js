// ➕ ADDSUBPATH — the Bigger Adding & Subtracting Path: two-digit adding and subtracting as a unit with a drill, and the notebooks'
// Adding & Subtracting page following that drill. Andrew 2026-12-22, on the 1st–2nd grade readiness list ("go on all": item 5,
// the new unit Bigger Adding and Subtracting — two-digit numbers with and without regrouping, plus word problems) and his rule
// 2026-12-18 (everything in the notebook comes from a unit that is on and feeds the drill; the notebook does not run ahead).
// Made-up cards only. Run: node test_addsub_path.js
//   1. index.html: one ADDSUBPATH block, dated; 7 stages; two flip decks; every back worked out here from the card's own numbers
//   2. each stage holds only its own kind of problem (no trading before stage 4, sums within 100)
//   3. a new kid joins at stage 1 and at stage 3; targeted writes only
//   4. the drill card: one line (the answer-card line)
//   5. the notebooks: Lucy's and the library's Adding & Subtracting page — the child's own cards, new problems of the same kinds
//      only, the child's word problems, no answer on the child's page; a kid with no such cards prints exactly as before
//   6. the fixture: test_fixtures/addsub_path_out.js takes ADDSUBPATH out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/measure_path_out.js").out(require("./test_fixtures/la_first_out.js").out(require("./test_fixtures/story_words_out.js").out(require("./test_fixtures/big_numbers_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")))));   // 📏 MEASUREPATH (a later path: it added to the same answer-card line and sits right under this block) comes out first · 📝 LAFIRST (later still: it added Sentences and Words to the answer-card line) comes out first of all · 📖 STORYWORDS (later still, the same line) before it
// 🧒 YOUNGPAGE (2026-12-24, test_young_page.js): the 1st–2nd library pages sized for a 6 to 7 year old (bigger type, short directions, double lines) are taken out of notebooks.js first
const NBSRC = require("./test_fixtures/big_numbers_out.js").nb(require("./test_fixtures/young_page_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")));   // 🔢 BIGNUMS (2026-12-24, its notebook block sits inside NB_ADDSUB) comes out first: test_big_numbers.js holds it
const OLDHTML = require("./test_fixtures/addsub_path_out.js").out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const MINUS = "\u2212";
// a sum card read back: "34 + 25" → { a, b, add, ans }
const sum = s => { const m = /^(\d{1,3}) ([+\u2212]) (\d{1,3})$/.exec(s); return m ? { a: +m[1], b: +m[3], add: m[2] === "+", ans: m[2] === "+" ? +m[1] + +m[3] : +m[1] - +m[3] } : null; };
const trade = p => p.add ? (p.a % 10 + p.b % 10 >= 10) : (p.a % 10 < p.b % 10);
const kind = p => (p.add ? "+" : "-") + ((p.a % 10 === 0 && p.b % 10 === 0) ? "tens" : p.b < 10 ? (trade(p) ? "onesT" : "ones") : p.b % 10 === 0 ? "addtens" : (trade(p) ? "twoT" : "two"));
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
      asp: (typeof aspAns==="function") ? { aspAns, aspName, ASP_STAGES } : null };`)(G, db);
  w.G = G; return w;
}


console.log("\n1. index.html");
const A = "// ADDSUBPATH_START", B = "// ADDSUBPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one ADDSUBPATH block, inside STARTER_UNITS");
ok(/2026-12-22/.test(blk) && /NOTES_app_blocks\.md § ADDSUBPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## ADDSUBPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.addsub_path && w.STARTER_UNITS.addsub_path(), K = w.asp;
ok(u && u.id === "addsub_path" && u.starter === "addsub_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Bigger Adding & Subtracting Path", "a new starter path: addsub_path, starterVer 1");
ok(J(u.stages.map(s => s.label)) === J(["Adding & taking away tens", "Tens and ones", "Two-digit numbers, no trading", "Adding with a new ten", "Taking away with a trade", "Word problems", "Two-step word problems"]) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7]), "7 stages, easiest first", u.stages.map(s => s.label));
const SD = u.decks[0], WD = u.decks[1], cards = SD.cards.concat(WD.cards);
const st = n => cards.filter(c => c.stage === n);
ok(u.decks.length === 2 && SD.key === "Add and Subtract" && WD.key === "Word Problems" && u.decks.every(d => d.mode === "flip" && d.introCap === 2 && d.groupBy === "family"), "two decks: Add and Subtract and Word Problems (flip), two new cards at a time");
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 7) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/%]/.test(c.name)), "names unique, legal keys (no period anywhere)", cards.length);
ok(J([1, 2, 3, 4, 5, 6, 7].map(n => st(n).length)) === J([16, 24, 16, 18, 18, 16, 6]) && SD.cards.length === 92 && WD.cards.length === 22, "cards per stage: 16, 24, 16, 18, 18, 16, 6 (92 sums, 22 word problems)", [1, 2, 3, 4, 5, 6, 7].map(n => st(n).length));
ok(SD.cards.every(c => c.stage <= 5 && sum(c.name)) && WD.cards.every(c => c.stage >= 6 && !sum(c.name) && /\?$/.test(c.name)), "stages 1–5 are sum cards (named by their problem); stages 6 and 7 are questions");
// the backs, worked out here from the numbers on the card
ok(SD.cards.every(c => c.def === String(sum(c.name).ans)), "every sum card's back is its answer, worked out here from the card's own numbers", SD.cards.filter(c => c.def !== String(sum(c.name).ans)).map(c => c.name + "=" + c.def));
ok(SD.cards.every(c => { const p = sum(c.name); return p.ans >= 1 && p.ans <= 100 && p.a <= 100 && p.b >= 1 && (p.add || p.a > p.b); }), "sums stay within 100; taking away never goes below 1");
ok(SD.cards.filter(c => !sum(c.name).add).every(c => c.name.indexOf(MINUS) > 0 && c.name.indexOf("-") < 0), "a taking-away card has a real minus sign");
// a word problem: the numbers in its story, in order, with its family's signs, must give its back
{ const SIGNS = { "24+15": 1 }; const src = [].concat(...K.ASP_STAGES.filter(s => s.n >= 6).map(s => [].concat(...s.fams.map(f => f[1]))));
  ok(src.length === 22 && src.every(c => { const card = WD.cards.find(x => x.name === c[0]); const ans = K.aspAns(c[1]); return card && card.def === ans + " " + c[2] && ans >= 1 && ans <= 100; }), "every word problem's back is its sum's answer and what it counts (“39 stickers”)");
  ok(src.every(c => { const inSum = c[1].match(/\d+/g), inStory = c[0].match(/\d+/g) || []; return inStory.every(n => inSum.indexOf(n) >= 0) && inSum.filter(n => inStory.indexOf(n) < 0).length <= 0 || c[1] === "35+35+10"; }), "every number in a word problem's sum is a number from its story (and no other number is in the story)", src.filter(c => { const inSum = c[1].match(/\d+/g), inStory = c[0].match(/\d+/g) || []; return !(inStory.every(n => inSum.indexOf(n) >= 0) && inSum.every(n => inStory.indexOf(n) >= 0)); }).map(c => c[1]));
  ok(src.every(c => (c[0].match(/\d+/g) || []).indexOf(String(K.aspAns(c[1]))) < 0 && c[0].split(":").length === 2), "no story holds its own answer; each is one sentence with a colon before its question");
  const hand = { "Mia has 24 stickers and gets 15 more: how many stickers does she have now?": "39 stickers", "A baker made 50 rolls and sold 28: how many rolls are left?": "22 rolls", "Max is 62 inches tall and Ivy is 48 inches tall: how many inches taller is Max?": "14 inches", "Ben has 25 toy cars: how many more does he need to have 60?": "35 cars", "Sam had 20 grapes, ate 8, and then got 15 more: how many grapes does he have now?": "27 grapes", "A bus had 45 riders, then 18 got off and 9 got on: how many riders are on the bus now?": "36 riders", "Leo has 35 cents and Max has 10 cents more than Leo: how many cents do they have together?": "80 cents", "There were 64 books, then 25 were taken out and 13 came back: how many books are there now?": "52 books" };
  ok(Object.keys(hand).every(q => (WD.cards.find(c => c.name === q) || {}).def === hand[q]), "eight word problems checked by hand (one from each family, all the two-step ones with a take-away)", Object.keys(hand).filter(q => (WD.cards.find(c => c.name === q) || {}).def !== hand[q]));
  ok(st(7).every(c => { const s = src.find(x => x[0] === c.name)[1]; return s.match(/\d+/g).length === 3; }) && st(6).every(c => src.find(x => x[0] === c.name)[1].match(/\d+/g).length === 2), "a stage 6 problem has one step, a stage 7 problem two");
  ok(!/Lincoln|Ellis|Lucy|Julian|Adrienne|Taylor|Makenzie|Caleb|Zuri|Andrew/.test(J(src)), "no word problem names a child of the families"); }
ok(K.aspAns("34+25") === 59 && K.aspAns("68-23") === 45 && K.aspAns("52 " + MINUS + " 27") === 25 && K.aspAns("20-8+15") === 27 && [null, "", "34", "a+b", "3.5+2", "34+", "+34", "34*2", "1234+1"].every(x => K.aspAns(x) === null) && K.aspName("52-27") === "52 " + MINUS + " 27", "aspAns works a sum left to right and reads nothing else; aspName writes it with spaces and a real minus");
ok(cards.every(c => String(c.def).length < 24), "every back is short (under the 24 letters where a Pre-K fact strip would read it out)");
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "addsub_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
ok(all.indexOf("Add and Subtract") < 0 && all.indexOf("Word Problems") < 0 && !/\n  (Add and Subtract|Word Problems):\[/.test(HTML), "no other starter unit (and no built-in list) has either deck");
const H1 = w.STARTER_HOWTO["Add and Subtract"], H2 = w.STARTER_HOWTO["Word Problems"];
ok(H1 && H2 && [H1, H2].every(H => H.main.length <= 240 && H.kid.length <= 240 && !/\d/.test(H.kid)), "the two How-tos fit the box and say no number to the kid", H1 && [H1.main.length, H2.main.length]);
ok(!w.UA_ATTACH.addsub_path && !w.uaLocked(u, "julian") && !w.uaLocked(u, "lucy"), "no hook-up row: every kid joins the plain way (Mom picks the stage)");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.addsub_path && !old.asp && !old.STARTER_HOWTO["Add and Subtract"] && !old.STARTER_HOWTO["Word Problems"] && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "addsub_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the hook-up rows and the other How-tos");
{ const ks = Object.keys(w.STARTER_UNITS); ok(ks.indexOf("addsub_path") === ks.indexOf("clock_path") + 1 && ks.indexOf("addsub_path") < ks.indexOf("all_about_spelling"), "on the Add card it sits with the other paths"); }

console.log("\n2. Each stage holds only its own kind");
{ const kinds = n => [...new Set(st(n).map(c => kind(sum(c.name))))].sort();
  ok(J(kinds(1)) === J(["+tens", "-tens"]), "stage 1: tens with tens only", kinds(1));
  ok(J(kinds(2)) === J(["+addtens", "+ones", "-addtens", "-ones"]), "stage 2: ones or tens with a two-digit number, no trading", kinds(2));
  ok(J(kinds(3)) === J(["+two", "-two"]), "stage 3: two-digit numbers, no trading", kinds(3));
  ok(J(kinds(4)) === J(["+onesT", "+twoT"]) && st(4).every(c => trade(sum(c.name))), "stage 4: adding only, every card makes a new ten", kinds(4));
  ok(J(kinds(5)) === J(["-onesT", "-twoT"]) && st(5).every(c => trade(sum(c.name))), "stage 5: taking away only, every card trades a ten", kinds(5));
  ok([1, 2, 3].every(n => st(n).every(c => !trade(sum(c.name)))), "no card trades before stage 4");
  ok(SD.cards.every((c, i) => { const f = SD.cards.filter(x => x.family === c.family); return f.every(x => sum(x.name).add === sum(c.name).add); }), "a family is all adding or all taking away"); }

console.log("\n3. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/addsub_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.addsub_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("addsub_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Add and Subtract");
  ok(J(it.map(i => i.prompt)) === J(["20 + 10", "30 + 20"]) && it.every(i => i.status === "introduction") && !(md.kida || []).some(i => i.subject === "Word Problems"), "stage 1: the first two adding-tens cards start learning; no word problem yet", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})["Add and Subtract"] === "flip" && defs["20 + 10"] === "30" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {})["Add and Subtract"]) === J(H1.main), "the How-to rides along to the drill");
  w.G.writes.length = 0;
  w.unitStageFormOpen("addsub_path", "kidb"); w.unitStageFormSet("stage", "3"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Add and Subtract" && i.status === "introduction");
  ok(J(mx.map(i => i.prompt)) === J(["34 + 25", "42 + 13"]) && ((md.kidb_settings || {}).definitions || {})["34 + 25"] === "59" && w.G.writes.every(x => WR.test(x[1])), "stage 3 (a kid who knows tens and ones): 34 + 25 and 42 + 13 start learning; targeted writes only", [(md.kidb || []).filter(i => i.subject === "Add and Subtract").map(i => i.prompt + ":" + i.status).slice(0, 6), w.G.writes.map(x => x[1])]);
}

console.log("\n4. The drill card");
ok(once(HTML, '||((cat==="Calendar"||cat==="Money"||cat==="Clock"||cat==="Add and Subtract"||cat==="Word Problems")&&_catMode==="flip"&&!!_vocabDef);') && once(OLDHTML, '||((cat==="Calendar"||cat==="Money"||cat==="Clock")&&_catMode==="flip"&&!!_vocabDef);'), "the answer-card line: an Add and Subtract or Word Problems flip card with a back counts as an answer card, as a Clock card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain (those lines untouched)");
ok(/else if\(!_ruleStyle&&!_faceName\) c\+='<div class="mast-slide-name">'\+it\.prompt\+'<\/div>';/.test(HTML), "the front prints the card's name — the problem, never its answer (the name line untouched)");

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_ADDSUB_START"), e = NBSRC.indexOf("  // NB_ADDSUB_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_ADDSUB_START") && /2026-12-22/.test(NBSRC.slice(a, e)), "notebooks.js: one NB_ADDSUB block, dated");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s) => ({ subject: "Add and Subtract", prompt: p, status: s || "introduction" }), W = (p, s) => ({ subject: "Word Problems", prompt: p, status: s || "introduction" });
  const defs = {}; WD.cards.forEach(c => defs[c.name] = c.def);
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, letterSounds: defs }, extra || {});
  const page = (h) => { const i = h.indexOf('<div class="page-label">Adding and Subtracting'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Math Facts", prompt: "3+4", status: "active" }];
  // read the page back
  const box = (pg, cls) => { const i = pg.indexOf('<div class="' + cls + '"'); if (i < 0) return ""; const j = pg.indexOf('<div class="ads-', i + 10); const nx = ["ads-mine", "ads-fresh", "ads-words"].map(c => pg.indexOf('<div class="' + c + '"', i + 10)).filter(x => x > 0); return pg.slice(i, nx.length ? Math.min(...nx) : pg.length); };
  const probs = (h) => [...h.matchAll(/class="ads-prob" data-p="([^"]+)"/g)].map(m => m[1]);
  const qs = (pg) => [...pg.matchAll(/class="ads-q"[^>]*>\d+\. ([^<]+)</g)].map(m => m[1]);
  const upTo = (n, learnN) => { const cs = SD.cards.filter(c => c.stage <= n); return cs.map((c, i) => C(c.name, i >= cs.length - learnN ? "introduction" : "active")); };
  const LIB2 = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
  const KIDS = [["Lucy's", "lucy", {}], ["the library's (1st grade)", "zed", { kidName: "Sam", grade: "1st grade", notebookType: "lib12" }], ["the library's (2nd grade)", "zed", LIB2], ["the library's (4th grade)", "zed", { kidName: "Mak", grade: "4th grade", notebookType: "lib34" }]];
  const mine = upTo(3, 2).concat([W(WD.cards[0].name, "active"), W(WD.cards[1].name), W(WD.cards[2].name)]), have = mine.map(c => c.prompt);
  KIDS.forEach(([label, kid, ex]) => {
    const g1 = NB.generate(kid, ctx(kid, other.concat(mine), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), m = probs(box(pg, "ads-mine")), f = probs(box(pg, "ads-fresh")), q = qs(pg);
    ok(pg && g1.student.split('<div class="page-label">Adding and Subtracting').length === 2 && g0.student.indexOf("Adding and Subtracting") < 0 && g0.student.indexOf("ads-") < 0, label + ": one Adding & Subtracting page for a kid with the cards, none without");
    ok(m.length === 6 && m.every(t => have.indexOf(t) >= 0) && m[0] === "79 " + MINUS + " 56" && m[1] === "86 " + MINUS + " 33", label + ": six of the child's own cards, the two being learned first", m);
    ok(f.length === 6 && f.every(t => sum(t) && have.indexOf(t) < 0) && new Set(f.concat(m)).size === 12, label + ": six new problems, none a card the child has, none twice", f);
    const held = new Set(mine.filter(c => c.subject === "Add and Subtract").map(c => kind(sum(c.prompt))));
    ok(f.every(t => held.has(kind(sum(t))) && !trade(sum(t)) && sum(t).ans >= 1 && sum(t).ans <= 100), label + ": every new problem is a kind the child's cards hold — no trading for a kid on stage 3", f.map(t => kind(sum(t))));
    ok(q.length === 2 && q[0] === WD.cards[1].name.replace(/&/g, "&amp;") && q[1] === WD.cards[2].name, label + ": two of the child's word problems, the ones being learned first", q);
    const txt = pg.replace(/<[^>]+>/g, " ");
    ok(m.concat(f).every(t => !new RegExp("=\\s*" + sum(t).ans + "\\b").test(txt)) && !/=\s*\d/.test(txt) && q.every(x => txt.indexOf(defs[x]) < 0) && txt.indexOf("stickers ") === txt.lastIndexOf("stickers ") , label + ": no answer is printed on the child's page");
    const rest = g1.student.replace(pg, "");
    ok(kid === "zed" ? g1.student.length > g0.student.length : rest.replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), label + (kid === "zed" ? ": the page is added" : ": that page is the only difference in the child's book"));
  });
  { const g1 = NB.generate("zed", ctx("zed", mine, LIB2)), g0 = NB.generate("zed", ctx("zed", [], LIB2)), pg = page(g1.student);
    ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), "the library notebook: the page is the only difference in the child's book");
    ok(g1.student.indexOf("Adding and Subtracting — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page", g1.student.match(/<div class="page-label">[^<]*/g).slice(-3));
    const line = (/Adding and subtracting — from the[^<]*/.exec(g1.parent) || [""])[0], m = probs(box(pg, "ads-mine")), f = probs(box(pg, "ads-fresh"));
    ok(line.indexOf("from the drill: " + m.map(t => sum(t).ans).join(", ") + ".") > 0 && line.indexOf("New ones: " + f.map(t => sum(t).ans).join(", ") + ".") > 0 && line.indexOf("Word problems: 78 apples; 62 pages.") > 0 && g0.parent.indexOf("Adding and subtracting") < 0 && g1.parent.split('<div class="page-label">').length === g0.parent.split('<div class="page-label">').length, "the parent guide's line has the answers in the order printed (worked out here), and adds no page", line);
    const gl = NB.generate("lucy", ctx("lucy", mine)), gl0 = NB.generate("lucy", ctx("lucy", [])), comp = gl.parent.slice(gl.parent.indexOf("Teaching Companion — Adding and Subtracting"));
    ok(gl.parent.split("Teaching Companion — Adding and Subtracting").length === 2 && gl0.parent.indexOf("Adding and Subtracting") < 0 && probs(page(gl.student)).every(t => comp.indexOf(t + " = " + sum(t).ans) > 0) && comp.indexOf("78 apples.") > 0, "Lucy's Companion: one answers page, every sum with its answer (worked out here) and the word problems' backs"); }
  // who gets what
  const lb = (items, wk, ex) => page(NB.generate("zed", ctx("zed", items, Object.assign({}, LIB2, ex || {}), wk)).student);
  ok(lb([{ subject: "Math Facts", prompt: "34 + 25", status: "active" }, { subject: "Clock", prompt: "3:30", status: "active" }]) === "", "a sum-looking card in another deck is not an Add and Subtract card: no page");
  ok(lb([C("3 + 4"), C("hello"), C("34 x 2"), C("20 " + MINUS + " 50")].slice(1)) === "" , "a card in the deck that is not a sum the page can work (words, ×, below zero): no page");
  { const p = lb([C("20 + 10"), C("30 + 20")]), m = probs(box(p, "ads-mine")), f = probs(box(p, "ads-fresh"));
    ok(J(m) === J(["20 + 10", "30 + 20"]) && f.length === 12 && f.every(t => kind(sum(t)) === "+tens") && qs(p).length === 0 && p.indexOf("ads-words") < 0, "just joined (two adding-tens cards): the two cards, twelve new adding-tens problems, no taking away yet, no empty word-problem box", [m, f]); }
  { const p = lb(upTo(5, 2)), f = probs(box(p, "ads-fresh")), ks = [...new Set(f.map(t => kind(sum(t))))].sort();
    ok(f.length === 12 && J(ks) === J(["+onesT", "+twoT", "-onesT", "-twoT"]) && ks.every(k => f.filter(t => kind(sum(t)) === k).length === 3), "a kid on stage 5: the new problems are the four hardest kinds held, three of each", f.map(t => kind(sum(t)))); }
  { const p = lb([W(WD.cards[5].name, "active")]); ok(probs(p).length === 0 && J(qs(p)) === J([WD.cards[5].name]) && p.indexOf("ads-mine") < 0 && p.indexOf("ads-fresh") < 0, "word-problem cards only: one word problem, no empty sums boxes"); }
  { const p = lb([C("34 + 25", "active"), C("34 + 25", "active"), C("68 " + MINUS + " 23", "active")]); ok(J(probs(box(p, "ads-mine")).sort()) === J(["34 + 25", "68 " + MINUS + " 23"]), "the same card twice is printed once"); }
  { const known = upTo(3, 0), a16 = probs(lb(known, "week16")), a17 = probs(lb(known, "week17"));
    ok(J(a16) !== J(a17) && J(a16) === J(probs(lb(known, "week16"))) && J(probs(lb(known, "week16", { kidName: "Zoe" })).slice(6)) !== J(a16.slice(6)), "the learned cards take turns and the new problems change week by week; the same week always prints the same; another child gets other new problems"); }
  { let bad = 0, n = 0; for (let wk = 1; wk <= 36; wk++) for (let s = 1; s <= 5; s++) { const p = lb(upTo(s, 2), "week" + wk), held = new Set(upTo(s, 2).map(c => kind(sum(c.prompt)))), have2 = upTo(s, 2).map(c => c.prompt), f = probs(box(p, "ads-fresh")); n += f.length;
      if (f.length !== 12 || new Set(f).size !== 12 || f.some(t => !sum(t) || !held.has(kind(sum(t))) || have2.indexOf(t) >= 0 || sum(t).ans < 1 || sum(t).ans > 100 || sum(t).a > 100)) bad++; }
    ok(bad === 0 && n === 36 * 5 * 12, "36 weeks × stages 1–5: always twelve new problems, each a kind held, within 100, never a card the child has", bad); }
  { const x = NB.generate("zed", ctx("zed", [W('Is <b>this</b> "ok" & fine?')], LIB2)).student; ok(x.indexOf("<b>this</b>") < 0 && x.indexOf("Is &lt;b&gt;this&lt;/b&gt; &quot;ok&quot; &amp; fine?") > 0, "a word problem's words are printed as plain text"); }
  { const g = NB.generate("zed", ctx("zed", [W("A story with no saved back: how many?")], LIB2)); ok(/Word problems: on the back of its drill card\./.test(g.parent), "a word problem with no saved back: the guide points to the drill card"); }
  // every notebook with no such cards is the same as with the block and its calls taken out
  const calls = NBSRC.split("\n").filter(l => /NB_ADDSUB/.test(l) && /adsw/.test(l));
  const OLDNB = calls.reduce((s, l) => s.replace(l + "\n", ""), NBSRC.slice(0, a) + NBSRC.slice(e + "  // NB_ADDSUB_END\n".length));
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(calls.length === 3 && OLD && !/ads[A-Z]\w*\(|ADS_[A-Z]+|adsw/.test(OLDNB), "notebooks.js with the block and its three lines taken out still loads", calls.length);
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", LIB2], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no such cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before");
  ok(["julian", "ellis", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, mine)); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K notebook and Ellis's and Lincoln's own notebooks have no Adding & Subtracting page (not built for them yet)");
  ok(!/\bas(Week|Card|Page|HomeHtml|GroupHtml)\b|AS_(PIC|CLUES|CSS)\b/.test(NBSRC.slice(a, e)), "the block uses none of the Animal Study page's names (as…)");
}

console.log("\n6. The fixture");
ok(!/ADDSUBPATH|ASP_STAGES|_aspDecks|addsub_path|aspAns|cat==="Add and Subtract"|Word Problems/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/addsub_path_out.js takes every ADDSUBPATH change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("addsub_path_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");
{ const cf = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files(); ok(cf.indexOf("addsub_path_out.js") < cf.indexOf("clock_path_out.js"), "…before the Clock Path's fixture (they share the answer-card line)"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

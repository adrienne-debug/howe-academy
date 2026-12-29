// 🔢 BIGNUMS — Big Numbers: stages 8 to 18 of the Bigger Adding & Subtracting Path (place value to a million, rounding,
// comparing, three- and four-digit adding and subtracting, estimating), and the notebooks' Big numbers page following those
// cards. Andrew 2026-12-24, on the 3rd–4th grade build list ("send out tons of sessions and get all the things built and done",
// piece 3) and "we actually need to merge these overlaps and make sure current families have credit for what they have done";
// his rule 2026-12-18 (everything in the notebook comes from a unit that is on and feeds the drill; the notebook does not run
// ahead). Made-up cards only. Run: node test_big_numbers.js
//   1. index.html: one BIGNUMS block inside ADDSUBPATH, dated; the path's seven stages and 114 cards exactly as they were;
//      eleven stages after them; every new back worked out HERE from the card's own numbers
//   2. each stage holds only its own kind of card; the Place Value deck is the Numbers to 1,000 pack's deck and shares its cards
//   3. children keep their place and credit: joining at a new stage; a child who has the pack; a family's older copy
//   4. the notebooks: the Big numbers page — only kinds the child's cards hold, no answer on the child's page, the answers in
//      the guide worked out here; the Adding & Subtracting page as before; a kid with no such cards prints exactly as before
//   5. the fixture: test_fixtures/big_numbers_out.js takes BIGNUMS out of index.html and notebooks.js
const fs = require("fs"), path = require("path");
const FIX = require("./test_fixtures/big_numbers_out.js");
// 🔢 BIGBILLIONS (2026-12-25, test_big_billions.js): Stage 19, Millions and billions, sits inside the BIGNUMS block and is taken out first, so this test reads stages 8 to 18 as they were written
const HTML = require("./test_fixtures/big_billions_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), OLDHTML = FIX.out(HTML);
// 🧒 YOUNGPAGE (2026-12-24, test_young_page.js): the 1st–2nd library pages sized for a 6 to 7 year old (bigger type, short directions, double lines) are taken out of notebooks.js first
const NBSRC = require("./test_fixtures/young_page_out.js").nb(require("./test_fixtures/look_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))), OLDNB   /* 🧒 YOUNGPAGE (2026-12-24) resizes the 1st–2nd pages for a 6 to 7 year old (fewer sums in bigger type): this test reads the pages as their own blocks draw them */ = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const MINUS = "\u2212";
// ── this test's own arithmetic (nothing below calls the app's helpers to check the app) ──
const num = s => { s = String(s).replace(/,/g, ""); return /^\d+$/.test(s) ? parseInt(s, 10) : NaN; };
const fmt = n => { let s = String(n), o = ""; while (s.length > 3) { o = "," + s.slice(-3) + o; s = s.slice(0, -3); } return s + o; };
const sum = s => { const m = /^([\d,]+) ([+\u2212]) ([\d,]+)$/.exec(s); if (!m) return null; const a = num(m[1]), b = num(m[3]), add = m[2] === "+"; return { a, b, add, ans: add ? a + b : a - b }; };
const digits = n => String(n).split("").map(Number).reverse();
const trades = p => { const A = digits(p.a), B = digits(p.b); let c = 0, n = 0; for (let i = 0; i < Math.max(A.length, B.length); i++) { const x = A[i] || 0, y = B[i] || 0; c = p.add ? (x + y + c > 9 ? 1 : 0) : (x - c < y ? 1 : 0); n += c; } return n; };
const roundTo = (n, p) => { const r = n % p; return r * 2 >= p ? n - r + p : n - r; };
const WORDS = { "six thousand forty-two": 6042, "twenty-five thousand three hundred": 25300, "four hundred seven thousand nineteen": 407019, "eight hundred ninety thousand": 890000, "one hundred fifty thousand eight": 150008 };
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, unitStageFormOpen, unitStageFormSet, unitStageEnroll, suPlan, suPending, MFP_PV_FAM,
      big: (typeof bigRecord==="function") ? { bigAns, bigName, bigFmt, bigRound, bigExp, bigWords, bigPv, BIG_STAGES } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// BIGNUMS_START", B = "// BIGNUMS_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// ADDSUBPATH_START") && HTML.indexOf(B) + B.length === HTML.indexOf("// ADDSUBPATH_END\n"), "one BIGNUMS block, inside ADDSUBPATH, just above its end");
ok(/2026-12-24/.test(blk) && /NOTES_app_blocks\.md § BIGNUMS/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## BIGNUMS\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(HTML.length - OLDHTML.length === blk.length && OLDHTML === HTML.replace(blk, ""), "the block is the whole change to index.html — no other line");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.addsub_path(), u0 = old.STARTER_UNITS.addsub_path(), K = w.big;
ok(u.id === "addsub_path" && u.starter === "addsub_path" && u.title === u0.title && u.emoji === u0.emoji && u.nbInsert === false && u.starterVer === 2 && u0.starterVer === 1, "the same unit (not a new one): addsub_path, starterVer 1 → 2");
ok(u.desc.indexOf(u0.desc) === 0 && /place value to a million/.test(u.desc), "its description keeps the old words and adds the new stages");
ok(J(u.stages.slice(0, 7)) === J(u0.stages) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]), "the seven stages exactly as they were, then stages 8 to 18");
ok(J(u.stages.slice(7).map(s => s.label)) === J(["Numbers to 1,000", "Hundreds, and tens past 100", "Three-digit numbers, no trading", "Three-digit numbers with trading", "Rounding to the nearest 10 and 100", "Estimating", "Thousands", "Four-digit adding and subtracting", "Place value to a million", "Adding and subtracting big numbers", "Word problems with big numbers"]), "the eleven new stages, in learning order", u.stages.slice(7).map(s => s.label));
const SD = u.decks[0], WD = u.decks[1], PD = u.decks[2], cards = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const st = n => cards.filter(c => c.stage === n), fam = f => cards.filter(c => c.family === f);
ok(u.decks.length === 3 && SD.key === "Add and Subtract" && WD.key === "Word Problems" && PD.key === "Place Value" && u.decks.every(d => d.mode === "flip" && d.introCap === 2 && d.groupBy === "family"), "three flip decks: the path's two, and Place Value");
ok(J(SD.cards.slice(0, u0.decks[0].cards.length)) === J(u0.decks[0].cards) && J(WD.cards.slice(0, u0.decks[1].cards.length)) === J(u0.decks[1].cards) && u0.decks[0].cards.length + u0.decks[1].cards.length === 114, "all 114 cards the path had: same name, back, family, stage and order");
ok(cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)) && cards.filter(c => c.stage >= 8).every(c => c.order > 114 && c.name && c.def && c.family), "the new cards are numbered after the old ones, in stage order; each has a name, a back and a family");
ok(new Set(cards.map(c => c.deck + "|" + c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/%<>]/.test(c.name)), "names unique in their deck, legal keys (no period), no < or > that a card face could read as a tag", cards.length);
ok(J([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map(n => st(n).length)) === J([20, 36, 16, 30, 15, 10, 31, 12, 32, 10, 12]), "cards per stage 8 to 18: 20, 36, 16, 30, 15, 10, 31, 12, 32, 10, 12 (224 new)", [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map(n => st(n).length));
ok(J([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map(n => [...new Set(st(n).map(c => c.deck))].join())) === J(["Place Value", "Add and Subtract", "Add and Subtract", "Add and Subtract", "Place Value", "Add and Subtract", "Place Value", "Add and Subtract", "Place Value", "Add and Subtract", "Word Problems"]), "each stage is one deck: place value and sums take turns, word problems last");
ok(cards.filter(c => c.stage >= 8).every(c => String(c.def).length <= 24) , "every new back is short", cards.filter(c => c.stage >= 8 && String(c.def).length > 24).map(c => c.def));
ok(!/Lincoln|Ellis|Lucy|Julian|Adrienne|Taylor|Makenzie|Caleb|Zuri|Andrew/.test(J(K.BIG_STAGES)), "no card names a child of the families");
ok(w.STARTER_HOWTO["Place Value"] && w.STARTER_HOWTO["Place Value"].main.length <= 240 && !/\d/.test(w.STARTER_HOWTO["Place Value"].kid) && !old.STARTER_HOWTO["Place Value"] && J(w.STARTER_HOWTO["Add and Subtract"]) === J(old.STARTER_HOWTO["Add and Subtract"]), "a How-to for the Place Value deck; the path's two How-tos unchanged");
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "addsub_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.UA_ATTACH) === J(w.UA_ATTACH), "every other starter unit: the same list, each record unchanged");

console.log("\n2. Each stage holds only its own kind; every back worked out here");
// sums
{ const sums = cards.filter(c => c.stage >= 8 && c.deck === "Add and Subtract" && c.stage !== 13);
  ok(sums.length === 104 && sums.every(c => { const p = sum(c.name); return p && c.def === fmt(p.ans) && p.ans >= 1 && (p.a > 100 || p.ans > 100); }), "every new sum card's back is its answer; each is past 100 (the sums within 100 are stages 1 to 5)", sums.filter(c => { const p = sum(c.name); return !p || c.def !== fmt(p.ans); }).map(c => c.name + "=" + c.def));
  ok(sums.filter(c => !sum(c.name).add).every(c => c.name.indexOf(MINUS) > 0 && c.name.indexOf("-") < 0) && sums.every(c => { const p = sum(c.name); return c.name === fmt(p.a) + (p.add ? " + " : " " + MINUS + " ") + fmt(p.b); }), "a taking-away card has a real minus sign; four digits and more are written with commas");
  ok(sums.every(c => fam(c.family).every(x => sum(x.name).add === sum(c.name).add)), "a family is all adding or all taking away");
  const T = f => fam(f).map(c => trades(sum(c.name)));
  ok(st(9).every(c => { const p = sum(c.name); return Math.max(p.a, p.b) < 1000 && p.ans <= 1000 && !(p.a % 10 && String(p.b).replace(/0/g, "").length !== 1); }) && st(9).filter(c => /three-digit number$/.test(c.family)).every(c => trades(sum(c.name)) === 0), "stage 9: hundreds with hundreds, tens past 100, or one place added to a three-digit number with no trading");
  ok(st(10).length === 16 && st(10).every(c => { const p = sum(c.name); return trades(p) === 0 && p.a > 99 && p.b > 99 && p.a < 1000 && p.ans < 1000; }), "stage 10: three-digit with three-digit, never a trade");
  ok(T("Adding three-digit numbers, one trade").every(t => t === 1) && T("Taking away three-digit numbers, one trade").every(t => t === 1) && T("Adding three-digit numbers, two trades").every(t => t === 2) && T("Taking away three-digit numbers, two trades").every(t => t === 2), "stage 11: the one-trade families trade once, the two-trade families twice", [T("Adding three-digit numbers, one trade"), T("Taking away three-digit numbers, one trade")]);
  ok(fam("Taking away across a zero").length === 6 && fam("Taking away across a zero").every(c => { const p = sum(c.name); return Math.floor(p.a / 10) % 10 === 0 && p.a % 10 < p.b % 10 && trades(p) === 2; }) && st(11).every(c => { const p = sum(c.name); return p.a < 1000 && p.b > 99 && p.ans < 1000; }), "…and across a zero: the tens place is 0 and the ones need a trade; all within 1,000");
  ok(st(15).every(c => { const p = sum(c.name); return p.a > 999 && p.b > 999 && p.a < 10000 && p.ans < 10000; }) && st(17).every(c => { const p = sum(c.name); return p.a > 9999 && p.ans <= 1000000; }) && st(17).some(c => c.def === "100,000") && st(17).some(c => c.def === "999,999"), "stage 15: four-digit numbers within 10,000; stage 17: five digits and more, up to a million");
  const hand = { "347 + 285": "632", "400 \u2212 137": "263", "80 + 50": "130", "5,273 \u2212 1,848": "3,425", "6,045 + 2,987": "9,032", "207,845 + 356,278": "564,123", "100,000 \u2212 37,250": "62,750", "8,000 \u2212 2,364": "5,636" };
  ok(Object.keys(hand).every(q => (SD.cards.find(c => c.name === q) || {}).def === hand[q]), "eight sums checked by hand", Object.keys(hand).filter(q => (SD.cards.find(c => c.name === q) || {}).def !== hand[q])); }
// estimating
{ const es = st(13);
  ok(es.length === 10 && es.every(c => { const m = /^Estimate (.+) to the nearest (10|100)$/.exec(c.name), p = m && sum(m[1]), pl = m && +m[2]; if (!p) return false; const ra = roundTo(p.a, pl), rb = roundTo(p.b, pl), r = p.add ? ra + rb : ra - rb;
    return c.def === "about " + fmt(r) + " (" + fmt(ra) + (p.add ? " + " : " " + MINUS + " ") + fmt(rb) + ")" && r > 0 && Math.abs(r - p.ans) < pl && p.a % pl && p.b % pl; }), "stage 13: each Estimate card's back is the rounded numbers and their answer, and it is close to the real answer", es.map(c => c.name + " → " + c.def));
  ok((SD.cards.find(c => c.name === "Estimate 398 + 204 to the nearest 100") || {}).def === "about 600 (400 + 200)" && (SD.cards.find(c => c.name === "Estimate 91 " + MINUS + " 38 to the nearest 10") || {}).def === "about 50 (90 " + MINUS + " 40)", "two checked by hand: 398 + 204 → about 600; 91 − 38 → about 50"); }
// place value
{ const pv = PD.cards, bad = [];
  pv.forEach(c => { const s = c.name; let m, want = null;
    if ((m = /^([\d,]+) (more|less) than ([\d,]+)$/.exec(s))) want = fmt(m[2] === "more" ? num(m[3]) + num(m[1]) : num(m[3]) - num(m[1]));
    else if ((m = /^([\d,]+) or ([\d,]+): which is (bigger|smaller)\?$/.exec(s))) want = fmt(m[3] === "bigger" ? Math.max(num(m[1]), num(m[2])) : Math.min(num(m[1]), num(m[2])));
    else if ((m = /^Round ([\d,]+) to the nearest ([\d,]+)$/.exec(s))) want = fmt(roundTo(num(m[1]), num(m[2])));
    else if ((m = /^([\d,]+): what is the (\d) worth\?$/.exec(s))) { const d = String(num(m[1])), i = d.indexOf(m[2]); want = (i >= 0 && i === d.lastIndexOf(m[2])) ? fmt(+m[2] * Math.pow(10, d.length - 1 - i)) : "the digit is not in the number once"; }
    else if (/^[\d,]+( \+ [\d,]+)+$/.test(s)) { const ps = s.split(" + ").map(num); want = (ps.every((p, i) => /^[1-9]0*$/.test(String(p)) && (!i || p < ps[i - 1])) ? fmt(ps.reduce((a, b) => a + b, 0)) : "not expanded form"); }
    else if ((m = /^(\d) thousands?, (\d) hundreds?, (\d) tens? and (\d) ones?$/.exec(s))) want = fmt(+m[1] * 1000 + +m[2] * 100 + +m[3] * 10 + +m[4]);
    else if ((m = /^Write it in digits: (.+)$/.exec(s))) want = WORDS[m[1]] ? fmt(WORDS[m[1]]) : "words not known to this test";
    else if (c.family === "Hundreds" || c.family === "Ten times as much" || s === "10 thousands") want = c.def;   // checked just below, by hand
    if (want !== c.def) bad.push(c.name + " → " + c.def + " (here: " + want + ")"); });
  ok(pv.length === 98 && !bad.length, "all 98 Place Value cards: the back is the answer this test works out from the card's own words", bad);
  const raw = {}; pv.filter(c => c.family === "Ten times as much" || c.name === "10 thousands").forEach(c => raw[c.name] = c.def);
  ok(J(raw) === J({ "10 thousands": "10,000", "10 ten-thousands": "100,000", "10 hundred-thousands": "1,000,000", "The 5 in 500 is how many times the 5 in 50?": "10 times", "The 3 in 3,000 is how many times the 3 in 30?": "100 times", "How many thousands make a million?": "1,000 thousands" }), "the six cards with typed backs, checked by hand", raw);
  const packH = (w.MFP_PV_FAM.find(f => f[0] === "Hundreds") || [0, []])[1];
  ok(packH.length === 8 && J(fam("Hundreds").map(c => [c.name, c.def])) === J(packH) && fam("Hundreds").every(c => c.stage === 8 && c.deck === "Place Value") && /const MFP_PV_LABEL="Numbers to 1,000", MFP_PV_DECK="Place Value"/.test(HTML), "stage 8 lists the Numbers to 1,000 pack's eight Hundreds cards: same deck, same names, same backs — one card, not two");
  const packAll = new Set([].concat(...w.MFP_PV_FAM.map(f => f[1].map(c => c[0]))));
  ok(pv.filter(c => c.family !== "Hundreds").every(c => !packAll.has(c.name)), "no other new card repeats a pack card under the same name");
  const others = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "addsub_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => (d.cards || []).map(c => d.key + "|" + c.name))); } catch (e) { return []; } }));
  ok(cards.filter(c => c.stage >= 8).every(c => others.indexOf(c.deck + "|" + c.name) < 0) && !others.some(x => /^(Place Value|Add and Subtract|Word Problems)\|/.test(x)), "no other starter unit teaches any of these cards (so nothing else to share)");
  ok(st(8).every(c => { const ns = (c.name.match(/[\d,]*\d/g) || []).map(num); return ns.every(n => n <= 1000); }) && st(12).every(c => /^Round /.test(c.name)) && st(14).every(c => (c.name.match(/[\d,]*\d/g) || []).map(num).every(n => n <= 10000)) && st(16).some(c => c.def === "1,000,000"), "stage 8 stays within 1,000, stage 14 within 10,000, stage 16 reaches a million");
  ok(J([...new Set(st(16).map(c => c.family))]) === J(["Ten times as much", "What a digit is worth, big numbers", "Expanded form, big numbers", "Number words", "Bigger or smaller, big numbers", "Round big numbers"]), "place value to a million: ten times as much, digit values, expanded form, number words, comparing, rounding");
  ok(K.bigWords(6042) === "six thousand forty-two" && K.bigWords(999999) === "nine hundred ninety-nine thousand nine hundred ninety-nine" && K.bigWords(1000000) === "one million" && K.bigWords(13) === "thirteen" && K.bigRound(150, 100) === 200 && K.bigRound(149, 100) === 100 && K.bigExp(406080) === "400,000 + 6,000 + 80" && K.bigAns("1,500 " + MINUS + " 350 + 825") === 1975 && [null, "", "12", "a+b", "3.5+2", "12345678+1"].every(x => K.bigAns(x) === null), "the block's helpers: number words, a half rounds up, expanded form, a sum left to right"); }
// word problems
{ const src = [].concat(...K.BIG_STAGES.filter(s => s.n === 18).map(s => [].concat(...s.fams.map(f => f[1]))));
  ok(src.length === 12 && src.every(c => { const card = WD.cards.find(x => x.name === c[0]), ns = c[1].match(/\d+/g).map(Number), ops = c[1].match(/[+-]/g); let r;
    if (c[3]) { const rr = ns.map(n => roundTo(n, c[3])); r = "about " + fmt(ops[0] === "+" ? rr[0] + rr[1] : rr[0] - rr[1]) + " " + c[2]; } else r = fmt(ns.slice(1).reduce((t, n, i) => ops[i] === "+" ? t + n : t - n, ns[0])) + " " + c[2];
    return card && card.stage === 18 && card.def === r; }), "every word problem's back is its sum's answer and what it counts (“1,725 books”, “about 700 fans”)");
  ok(src.every(c => { const inSum = c[1].match(/\d+/g), inStory = (c[0].match(/[\d,]*\d/g) || []).map(x => x.replace(/,/g, "")); return J(inStory.slice().sort()) === J(inSum.slice().sort()); }), "the numbers in a story are exactly the numbers of its sum");
  ok(src.every(c => c[0].split(":").length === 2 && /\?$/.test(c[0]) && (c[0].match(/[\d,]*\d/g) || []).indexOf(String(WD.cards.find(x => x.name === c[0]).def).replace(/[^\d,]/g, "")) < 0) && src.filter(c => c[3]).every(c => /about how many/.test(c[0]) && /to the nearest (hundred|thousand)\?$/.test(c[0])), "one sentence with a colon before its question; no story holds its own answer; an estimate story says “about” and the place");
  const hand = { "A library had 1,250 books and bought 475 more: how many books does it have now?": "1,725 books", "A town has 8,402 people and 3,517 of them are children: how many are grown-ups?": "4,885 grown-ups", "A book has 318 pages and Ana has read 189: about how many pages are left, to the nearest hundred?": "about 100 pages", "Sam had 1,500 points, lost 350, and then won 825: how many points does he have now?": "1,975 points" };
  ok(Object.keys(hand).every(q => (WD.cards.find(c => c.name === q) || {}).def === hand[q]), "four checked by hand"); }

console.log("\n3. Children keep their place and credit");
const WR = /^(mastery\/kid[a-d](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/addsub_path\/(kidStage|enrolled)\/kid[a-d])$/;
{ const W = boot(HTML), md = W.G.masteryData; W.G.unitStudies.addsub_path = u;
  W.unitStageFormOpen("addsub_path", "kida"); W.unitStageFormSet("stage", "8"); W.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Place Value");
  ok(J(it.map(i => i.prompt)) === J(["10 tens", "3 hundreds, 4 tens and 5 ones"]) && it.every(i => i.status === "introduction"), "a new child joins at stage 8: the first two Place Value cards start learning", (md.kida || []).map(i => i.subject + ":" + i.prompt + ":" + i.status));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})["Place Value"] === "flip" && defs["10 tens"] === "100" && J((md.kida_settings.cat_instructions || {})["Place Value"]) === J(W.STARTER_HOWTO["Place Value"].main) && W.G.writes.length > 0 && W.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs and How-to saved; targeted writes only", W.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  // a child who already has the Numbers to 1,000 pack: its Hundreds cards are known, its how-to is its own
  const packH = W.MFP_PV_FAM.find(f => f[0] === "Hundreds")[1];
  md.kidb = packH.map((c, i) => ({ id: "kidb_pv_" + i, subject: "Place Value", type: "place value", prompt: c[0], answer: c[1], status: "active", tier: "weekly" }));
  md.kidb_custom_items = packH.map(c => ({ cat: "Place Value", name: c[0] }));
  md.kidb_settings = { cat_modes: { "Place Value": "flip" }, cat_instructions: { "Place Value": "the pack's own note" }, cat_instructions_kid: { "Place Value": "kid note" }, definitions: {} }; packH.forEach(c => md.kidb_settings.definitions[c[0]] = c[1]);
  const before = J(md.kidb.slice(0, 8)); W.G.writes.length = 0;
  W.unitStageFormOpen("addsub_path", "kidb"); W.unitStageFormSet("stage", "8"); W.unitStageEnroll();
  const pb = md.kidb.filter(i => i.subject === "Place Value"), names = pb.map(i => i.prompt);
  ok(J(md.kidb.slice(0, 8)) === before && new Set(names).size === names.length && packH.every(c => names.filter(n => n === c[0]).length === 1), "a child who has the pack: the eight Hundreds cards are kept as they are, none twice", names);
  ok(J(pb.filter(i => i.status === "introduction").map(i => i.prompt)) === J(["100 more than 254", "100 less than 530"]) && md.kidb_settings.cat_instructions["Place Value"] === "the pack's own note", "…their new cards start at 100 more, 100 less — past what they have done; their How-to note is kept", pb.filter(i => i.status === "introduction").map(i => i.prompt));
  ok(W.G.writes.every(x => WR.test(x[1])), "…targeted writes only", W.G.writes.map(x => x[1]).filter(p => !WR.test(p)));
  W.unitStageFormOpen("addsub_path", "kidc"); W.unitStageFormSet("stage", "11"); W.unitStageEnroll();
  ok(J((md.kidc || []).filter(i => i.status === "introduction").map(i => i.subject + ":" + i.prompt)) === J(["Add and Subtract:347 + 235", "Add and Subtract:428 + 156"]), "a 3rd grader joins at stage 11: the first two one-trade sums start learning", (md.kidc || []).filter(i => i.status === "introduction").map(i => i.prompt));
}
{ // a family's copy made before today
  const W = boot(HTML), copy = JSON.parse(J(u0)), md = W.G.masteryData;
  copy.enrolled = { kida: true, kidb: true }; copy.kidStage = { kida: { stage: 3, ts: 1 }, kidb: { stage: 7, ts: 1 } };
  md.kida = [{ id: "a1", subject: "Add and Subtract", prompt: "34 + 25", status: "active", tier: "weekly" }]; md.kida_custom_items = [{ cat: "Add and Subtract", name: "34 + 25" }];
  md.kidb = [{ id: "b1", subject: "Word Problems", prompt: u0.decks[1].cards[21].name, status: "introduction" }]; md.kidb_custom_items = [{ cat: "Word Problems", name: u0.decks[1].cards[21].name }];
  W.G.unitStudies.addsub_path = copy; const kb = J(md), cb = J(copy);
  const pend = W.suPending(copy), P = W.suPlan("addsub_path", 777);
  ok(pend && pend.cards === 224 && pend.stages === 11, "＋ Add the new stages shows on a copy made before today: 224 cards, 11 stages", pend);
  ok(P.ok && P.sum.from === 1 && P.sum.to === 2 && P.sum.cards === 224 && J(P.sum.stages.map(s => s.n)) === J([8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]), "the plan: version 1 → 2, stages 8 to 18, 224 cards", P.why || P.sum);
  const paths = P.writes.map(x => x.path);
  ok(paths.every(p => /^unitStudies\/addsub_path\/(decks\/[01]\/cards\/\d+|decks\/2|stages\/\d+|starterVer)$/.test(p)) && !paths.some(p => /^mastery\//.test(p)), "writes: new cards after the old ones, the Place Value deck, the new stages and the version — nothing under a child", paths.filter(p => !/^unitStudies\/addsub_path\/(decks\/[01]\/cards\/\d+|decks\/2|stages\/\d+|starterVer)$/.test(p)));
  ok(paths.filter(p => /decks\/0\/cards\//.test(p)).every(p => +p.split("/").pop() >= 92) && paths.filter(p => /decks\/1\/cards\//.test(p)).every(p => +p.split("/").pop() >= 22) && J(paths.filter(p => /\/stages\//.test(p)).map(p => +p.split("/").pop())) === J([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]), "no saved card or stage is moved or written over");
  ok(P.sum.kids.every(k => !Object.keys(k.added).length) && J(md) === kb && J(copy) === cb && J(copy.kidStage) === J({ kida: { stage: 3, ts: 1 }, kidb: { stage: 7, ts: 1 } }), "both children on the path keep their stage and their cards; making the plan changes nothing");
  ok(W.suPending(JSON.parse(J(u))) === null, "a copy added today is current: no row");
}

console.log("\n4. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_BIGNUMS_START"), e = NBSRC.indexOf("  // NB_BIGNUMS_END\n");
  ok(a > NBSRC.indexOf("  // NB_ADDSUB_START") && e > a && e < NBSRC.indexOf("  // NB_ADDSUB_END\n") && once(NBSRC, "// NB_BIGNUMS_START") && /2026-12-24/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_BIGNUMS block (inside NB_ADDSUB), dated, writes nothing");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const defs = {}; cards.forEach(c => defs[c.name] = c.def);
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, letterSounds: defs }, extra || {});
  const pageOf = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const page = h => pageOf(h, "Big Numbers");
  const box = (pg, cls) => { const i = pg.indexOf('<div class="' + cls + '"'); if (i < 0) return ""; const nx = ["bn-pv", "bn-mine", "bn-fresh", "bn-est"].map(c => pg.indexOf('<div class="' + c + '"', i + 10)).filter(x => x > 0); return pg.slice(i, nx.length ? Math.min(...nx) : pg.length); };
  const probs = h => [...h.matchAll(/class="bn-prob" data-p="([^"]+)"/g)].map(m => m[1]);
  const asks = pg => [...box(pg, "bn-pv").matchAll(/class="bn-ask" data-k="([a-z]+)"[^>]*>(.*?)<\/div>\n/g)].map(m => ({ k: m[1], t: m[2].replace(/<span style="display:inline-block;width:30px[^>]*><\/span>/g, " (ring) ").replace(/<span style="display:inline-block[^>]*><\/span>/g, " ___ ").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim() }));
  const ests = pg => [...box(pg, "bn-est").matchAll(/class="bn-estrow" data-p="([^"]+)"[^>]*>.*?\(nearest ([\d,]+)\)/g)].map(m => ({ p: sum(m[1]), t: m[1], place: num(m[2]) }));
  const held = (upTo, learnN, from) => { const cs = cards.filter(c => c.stage <= upTo && c.stage >= (from || 1)); return cs.map((c, i) => ({ subject: c.deck, prompt: c.name, status: i >= cs.length - learnN ? "introduction" : "active" })); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Math Facts", prompt: "3+4", status: "active" }];
  const shape = p => { const one = v => /^[1-9]0*$/.test(String(v)), t = trades(p), d = Math.min(String(Math.max(p.a, p.b)).length, 6); return (p.add ? "+" : "-") + d + (one(p.a) && one(p.b) && p.a >= 100 && p.b >= 100 ? "h" : (p.a % 10 === 0 && p.b % 10 === 0 && p.a < 200 && p.b < 100) ? "r" : t >= 2 ? "t2" : t === 1 ? "t1" : one(p.b) ? "s" : "n"); };
  const key = g => { const m = /🔢<\/[^>]+>\s*(.*?)(?=<\/div>|<\/li>|<\/tr>)/.exec(g) || /Big numbers — from the Big Numbers stages[^<]*/.exec(g); return m ? m[0].replace(/<[^>]+>/g, " ") : ""; };
  const LIB3 = { kidName: "Sam", grade: "3rd grade", notebookType: "lib34" }, LIB4 = { kidName: "Mak", grade: "4th grade", notebookType: "lib34" };
  const KIDS = [["Lucy's", "lucy", {}], ["the library's (2nd grade)", "zed", { kidName: "Ann", grade: "2nd grade", notebookType: "lib12" }], ["the library's (3rd grade)", "zed", LIB3], ["the library's (4th grade)", "zed", LIB4]];
  KIDS.forEach(([label, kid, ex]) => {
    // a child on stage 11, with the last three cards being learned
    const mine = held(11, 3), have = mine.map(c => c.prompt);
    const g1 = NB.generate(kid, ctx(kid, other.concat(mine), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), m = probs(box(pg, "bn-mine")), f = probs(box(pg, "bn-fresh")), q = asks(pg);
    ok(pg && g1.student.split('<div class="page-label">Big Numbers').length === 2 && g0.student.indexOf("Big Numbers") < 0 && g0.student.indexOf("bn-") < 0, label + ": one Big Numbers page for a child with the cards, none without");
    ok(g1.student.indexOf('<div class="page-label">Big Numbers') > g1.student.indexOf('<div class="page-label">Adding and Subtracting') && g1.student.indexOf('<div class="page-label">Adding and Subtracting') > 0, label + ": it comes right after the Adding & Subtracting page");
    ok(m.length === 6 && m.every(t => have.indexOf(t) >= 0 && (sum(t).a > 100 || sum(t).ans > 100)) && J(m.slice(0, 3)) === J(["600 " + MINUS + " 399", "802 " + MINUS + " 446", "900 " + MINUS + " 512"]), label + ": six of the child's own sums past 100, the three being learned first", m);
    const kindsHeld = new Set(mine.filter(c => c.subject === "Add and Subtract").map(c => sum(c.prompt)).filter(p => p && (p.a > 100 || p.ans > 100)).map(shape));
    ok(f.length === 6 && f.every(t => sum(t) && have.indexOf(t) < 0) && new Set(f.concat(m)).size === 12 && f.every(t => kindsHeld.has(shape(sum(t))) && Math.max(sum(t).a, sum(t).b) < 1000 && sum(t).ans <= 1000 && sum(t).ans >= 1), label + ": six new sums, none a card the child has, each a kind the child's cards hold, all within 1,000", f.map(t => t + " " + shape(sum(t))));
    ok(q.length === 8 && q.every(x => x.k === "ml" || x.k === "cmp") && q.every(x => (x.t.match(/[\d,]*\d/g) || []).map(num).every(n => n <= 1000)) && !box(pg, "bn-est"), label + ": the place value box asks only 100 more / less and < > with three-digit numbers (stage 8's kinds); no rounding, no estimating yet", q);
    ok(q.filter(x => x.k === "cmp").every(x => /^\d+\. \d+ \(ring\) \d+$/.test(x.t)) && /In a ring write &lt; \(is less than\) or &gt; \(is greater than\)\./.test(pg), label + ": comparing is asked a different way than the drill — the child writes < or > in a ring", q.filter(x => x.k === "cmp"));
    const txt = pg.replace(/<[^>]+>/g, " ");
    const printed = [...pg.matchAll(/class="bn-prob"[^>]*>(.*?)<\/div><\/div>/g)].map(x => x[1].replace(/<[^>]+>/g, " ")).join(" ").match(/[\d,]*\d/g) || [];
    ok(J(printed.slice().sort()) === J([].concat(...m.concat(f).map(t => [fmt(sum(t).a), fmt(sum(t).b)])).sort()) && !/=\s*\d/.test(txt), label + ": the sums' boxes print the two numbers of each sum and nothing else — no answer on the child's page", printed);
    const guide = g1.parent, gk = guide.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
    ok(m.concat(f).every(t => gk.indexOf(t + " = " + fmt(sum(t).ans)) >= 0), label + ": the grown-up's page has every sum's answer, as this test works it out", m.concat(f).filter(t => gk.indexOf(t + " = " + fmt(sum(t).ans)) < 0));
    ok(q.every((x, i) => { let mm; if ((mm = /^\d+\. (\d+) \(ring\) (\d+)$/.exec(x.t))) return gk.indexOf((i + 1) + ". " + mm[1] + (+mm[1] < +mm[2] ? " < " : " > ") + mm[2]) >= 0; mm = /^\d+\. 100 less than (\d+) is ___ and 100 more is ___$/.exec(x.t); return mm && gk.indexOf((i + 1) + ". " + fmt(+mm[1] - 100) + " and " + fmt(+mm[1] + 100)) >= 0; }), label + ": …and every place value answer", q);
    // the Adding & Subtracting page: only the sums within 100, as before
    const ap = pageOf(g1.student, "Adding and Subtracting"), aps = [...ap.matchAll(/class="ads-prob" data-p="([^"]+)"/g)].map(x => x[1]);
    const gOld = OLD.generate(kid, ctx(kid, other.concat(mine.filter(c => !(c.subject === "Add and Subtract" && sum(c.prompt) && (sum(c.prompt).a > 100 || sum(c.prompt).ans > 100)))), ex));
    ok(aps.length === 12 && aps.every(t => sum(t).a <= 100 && sum(t).ans <= 100) && ap === pageOf(gOld.student, "Adding and Subtracting"), label + ": the Adding & Subtracting page keeps to the sums within 100 — the page the child had before these cards", aps);
  });
  // growing with the drill
  const gen = (items, ex, wk) => NB.generate("zed", ctx("zed", items, ex || LIB4, wk));
  { const pg = page(gen(held(8, 2, 8), LIB3).student), q = asks(pg);
    ok(pg && !box(pg, "bn-mine") && !box(pg, "bn-fresh") && !box(pg, "bn-est") && q.length >= 4 && q.every(x => x.k === "ml" || x.k === "cmp"), "a child on stage 8 only: a page with the place value box alone (no sums yet)", q); }
  { const pg = page(gen(held(12, 2, 12), LIB3).student), q = asks(pg);
    ok(q.length === 8 && q.every(x => x.k === "rnd") && q.every(x => { const mm = /Round ([\d,]+) to the nearest (10|100):/.exec(x.t); return mm && num(mm[1]) <= 9999; }), "a child with only rounding cards: eight rounding asks, to the nearest 10 and 100 only", q);
    const g = gen(held(12, 2, 12), LIB3).parent.replace(/<[^>]+>/g, " ");
    ok(q.every((x, i) => { const mm = /Round ([\d,]+) to the nearest (10|100):/.exec(x.t); return new RegExp("(^|[ ·])" + (i + 1) + "\\. " + fmt(roundTo(num(mm[1]), +mm[2])) + "( ·|\\.)").test(g); }), "…each rounding answer in the guide is the one this test works out (a half goes up)"); }
  { const pg = page(gen(held(13, 2, 13), LIB3).student), es = ests(pg);
    ok(es.length === 3 && es.every(x => x.p && (x.place === 10 || x.place === 100) && String(Math.max(x.p.a, x.p.b)).length === String(x.place).length && x.p.a % x.place && x.p.b % x.place) && !box(pg, "bn-pv") && !box(pg, "bn-mine"), "a child with only Estimate cards: three new estimates to the nearest 10 or 100, with room for both rounded numbers", es);
    const g = gen(held(13, 2, 13), LIB3).parent.replace(/<[^>]+>/g, " ");
    ok(es.every(x => { const ra = roundTo(x.p.a, x.place), rb = roundTo(x.p.b, x.place); return g.indexOf(fmt(ra) + (x.p.add ? " + " : " " + MINUS + " ") + fmt(rb) + " = " + fmt(x.p.add ? ra + rb : ra - rb)) >= 0; }), "…the guide has the rounded numbers and their answer"); }
  { const all = held(18, 4), g = gen(all, LIB4, "week20"), pg = page(g.student), q = asks(pg), f = probs(box(pg, "bn-fresh")), m = probs(box(pg, "bn-mine"));
    ok(q.length === 8 && q.some(x => x.k === "words") && q.some(x => x.k === "val" || x.k === "exp" || x.k === "rnd" || x.k === "cmp") && q.every(x => (x.t.replace(/^\d+\. /, "").match(/[\d,]*\d/g) || []).map(num).every(n => n <= 1000000)), "a 4th grader with every card: eight place value asks of the hardest kinds (digit values, expanded form, rounding, number words), never past a million", q);
    ok(m.length === 4 && f.length === 4 && f.concat(m).every(t => { const p = sum(t); return p && p.a <= 1000000 && p.ans <= 1000000 && p.ans >= 1; }) && f.every(t => Math.max(sum(t).a, sum(t).b) > 9999), "…four of their own big sums and four new ones (big numbers print four to a row), all within a million", f);
    const wq = q.filter(x => x.k === "words"), gk = g.parent.replace(/<[^>]+>/g, " ");
    ok(wq.length === 2 && wq.every(x => { const mm = /^\d+\. (.+): ___$/.exec(x.t); return mm && WORDS[mm[1]] && gk.indexOf(fmt(WORDS[mm[1]])) >= 0 && pg.replace(/<[^>]+>/g, " ").indexOf(fmt(WORDS[mm[1]])) < 0; }), "…two of their own number-word cards: the words on the page, the digits only in the guide", wq);
    ok(pageOf(g.student, "Adding and Subtracting").indexOf("A school has 347 boys") > 0 || pageOf(g.student, "Adding and Subtracting").indexOf("ads-word") > 0, "…and their word problems are on the Adding & Subtracting page, as word problems always were"); }
  { const a1 = gen(held(11, 3), LIB3, "week16").student, a2 = gen(held(11, 3), LIB3, "week16").student, b1 = gen(held(11, 3), LIB3, "week17").student;
    ok(page(a1) === page(a2) && J(probs(box(page(a1), "bn-fresh"))) !== J(probs(box(page(b1), "bn-fresh"))), "the same week prints the same page twice; the next week has new numbers"); }
  { const x = gen([{ subject: "Place Value", prompt: 'Write it in digits: <b>six</b> & "two"', status: "introduction" }], LIB4).student; ok(x.indexOf("<b>six</b>") < 0 && x.indexOf("&lt;b&gt;six&lt;/b&gt; &amp; &quot;two&quot;") > 0, "a card's words are printed as plain text"); }
  { const pack = [].concat(...w.MFP_PV_FAM.map(f => f[1].map(c => ({ subject: "Place Value", prompt: c[0], status: "active" }))));
    ok(pack.length === 34 && page(gen(pack, LIB3).student) === "" && J(NB.generate("zed", ctx("zed", pack, LIB3))) === J(OLD.generate("zed", ctx("zed", pack, LIB3))), "a child with only the Numbers to 1,000 pack: no Big Numbers page (those cards are the Math play page's), the notebook exactly as before"); }
  // every notebook with no such cards, and with only the path's old cards, is what it was
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Ann", grade: "2nd grade", notebookType: "lib12" }], ["zed", LIB4], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  const same = items => kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, items, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, items, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); });
  ok(OLD && !/NB_BIGNUMS|bn[A-Z]\w*\(|BN_[A-Z]+|bnw/.test(OLDNB) && same(other), "with no such cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4 and 7–8) builds exactly as before");
  ok(same(other.concat(held(7, 3))), "a child on the path's first seven stages (all 114 old cards): every notebook exactly as before");
}

console.log("\n5. The fixture");
ok(!/BIGNUMS|bigRecord|BIG_STAGES|_bigBase|bigPv/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/big_numbers_out.js takes every BIGNUMS line out of index.html and notebooks.js; a tree without it is returned as it is");
const NEWER = x => require("./test_fixtures/measure_path_out.js").out(require("./test_fixtures/la_first_out.js").out(require("./test_fixtures/story_words_out.js").out(x)));   // the paths written after it share its answer-card line: out first, as in test_addsub_path.js
ok(require("./test_fixtures/addsub_path_out.js").out(NEWER(HTML)).indexOf("ADDSUBPATH") < 0 && require("./test_fixtures/addsub_path_out.js").out(NEWER(HTML)) === require("./test_fixtures/addsub_path_out.js").out(NEWER(OLDHTML)), "addsub_path_out.js still takes the whole path out (it takes this block out first)");
{ const cc = require(path.join(__dirname, "test_fixtures", "control_chain.js")), cf = cc.files();
  ok(cf.indexOf("big_numbers_out.js") >= 0 && cf.indexOf("big_numbers_out.js") < cf.indexOf("addsub_path_out.js"), "control_chain.js finds it, before the path's own fixture"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

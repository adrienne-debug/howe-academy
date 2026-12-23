// 🔢 The Numbers to 1,000 pack on the weekly Math play page — notebooks.js NB_MP_PV, the notebook half of index.html MFP_PV1000
// (ready-check for a new 1st / 2nd grade family, list item 6; Dad's words 2026-12-22: "go on all"). Made-up kids only.
// Run: node test_nb_mp_pv.js   (CHROME_BIN=<a Chrome> measures the pages; without one that part is skipped. DUMP=<dir> writes pages.)
//   1. wiring: one marked block after NB_MATHPLAY_END, a short dated header, only mpAddKind; the engine's one new rule (own)
//   2. the eight kinds register, and every card of the pack feeds at least one of them
//   3. every ask built for every card: nothing the child writes is printed, a one-line guide with the right answer
//   4. the wire: only cards the drill has started reach the page (the paper never runs ahead of the drill), as this-stage work
//   5. pages: at least two pack asks a week, every kind shows up, a reprint is the same page
//   6. byte for byte: a kid without the pack = this file minus the block and minus the engine's new rule
//   7. every page fits (headless Chrome), 0 px over
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const SHE = /\b(he|she|him|her|his|hers)\b/i;
const IDS = ["skipn", "tenboth", "evod", "cmp2", "hbuild", "hread", "hexp", "hcount"];

// ── 1. wiring ──
console.log("\n1. Wiring");
const A = "  // NB_MP_PV_START", B = "  // NB_MP_PV_END\n";
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf(A) > SRC.indexOf("  // NB_MATHPLAY_END\n") && SRC.indexOf(A) < SRC.indexOf("  window.HoweNotebooks = {"), "one NB_MP_PV block in notebooks.js, after NB_MATHPLAY_END");
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n).join("\n"); };
ok(head(blk).split("\n").length <= 6 && /2026-12-22/.test(head(blk)) && /go on all/.test(head(blk)) && /NOTES_notebook_hub_blocks\.md § NB_MP_PV/.test(head(blk)), "its header: 6 lines or fewer, the dated words, the notes pointer");
const code = blk.replace(/^\s*\/\/.*$/gm, "");
ok((code.match(/mpAddKind\(/g) || []).length === 8 && /if \(typeof mpAddKind === "function"\)/.test(code) && !/MP_[A-Z]|mpWeek|mpPage|mpAnswers|mpRoom|\bcss\b/.test(code), "only mpAddKind (eight kinds, behind a typeof guard)");
ok(/^## NB_MP_PV$/m.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "NOTES_notebook_hub_blocks.md has its § NB_MP_PV");
ok(!FB.test(blk) && !NAMES.test(blk) && !SHE.test(code) && blk.indexOf("\u{1F500}") < 0 && !/Math\.random/.test(blk), "no Firebase or storage, no family or kid name, no guessed he / she, no Math.random");
ok(!/class="(?!mp-num|mp-word|mp-art|mp-svg)[^"]*"/.test(code), "no new CSS class (the engine's own only)");
const RULE_A = "    // NB_MP_PV (2026-12-22): a kind marked `own`", RULE_B = "    var cur = own.concat(take(curL, k - r - own.length)), rev = take(revL, k - cur.length);\n";
ok(once(SRC, RULE_A) && once(SRC, RULE_B) && SRC.indexOf(RULE_A) < SRC.indexOf(RULE_B) && SRC.indexOf(RULE_A) > SRC.indexOf("  function mpWeek(") && SRC.indexOf(RULE_B) < SRC.indexOf("  // NB_MATHPLAY_END\n"),
  "the engine's one new rule (own kinds first, up to two) sits in mpWeek, marked");
// the baseline: this file minus the block, the engine's rule put back as it was
const BASE_SRC = SRC.replace(blk, "").replace(SRC.slice(SRC.indexOf(RULE_A), SRC.indexOf(RULE_B) + RULE_B.length), "    var cur = take(curL, k - r), rev = take(revL, k - cur.length);\n");
ok(!/NB_MP_PV|own\b.*take\(ownL/.test(BASE_SRC) && BASE_SRC.length < SRC.length, "baseline = this file minus the feature");

function load(src, expose) {
  if (expose) src = src.replace("  window.HoweNotebooks = {", "  window.__mp = { kinds: MP_KINDS, cardNum: mpCardNum };\n  window.HoweNotebooks = {");
  const c = { window: { haNbTypeOf: (k) => ({ b12: "lib12", b34: "lib34" })[k] || "" }, console }; vm.createContext(c); vm.runInContext(src, c); return c.window;
}
const WN = load(SRC, true), NEW = WN.HoweNotebooks, OLD = load(BASE_SRC).HoweNotebooks;
const KINDS = WN.__mp.kinds, K = {}; KINDS.forEach((k) => { K[k.id] = k; });

// the real wire (nbMathPlayCtx → nsKidArea / nsCardsFor → nbMpLinePack) and the real starter unit
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } throw new Error("open " + n); };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const WIRE = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MP_LINE_WIRE_END"));
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {}, nbs: {} };
const Wd = new Function("G", `
  const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
  function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
  let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={}; function ldPin(){ return null; } let tab="units";
  ${VOCAB}
  ${GATE}
  ${SU}
  ${WIRE}
  return { STARTER_UNITS, nbMathPlayCtx, _mfpPvCards, _mfpNum100Cards };`)(G);
const U = Wd.STARTER_UNITS.math_fluency_path(); U.enrolled = { sam: true }; G.unitStudies.math_fluency_path = U;
const PV = Wd._mfpPvCards(), DECK = "Place Value";
const item = (c, st) => ({ id: "sam_pv_" + c.name, subject: DECK, prompt: c.name, answer: c.def, status: st || "active", tier: "daily" });
const ctxAt = (stage, items, bank) => { U.kidStage = { sam: { stage } }; G.masteryData.sam = items || []; G.masteryData.sam_custom_items = bank || []; return Wd.nbMathPlayCtx("sam"); };
const BANK = PV.map((c) => ({ cat: DECK, name: c.name }));
const pvOf = (M) => M.cards.filter((c) => c.deck === DECK);

// ── 2. the kinds ──
console.log("\n2. The kinds and the pack's cards");
ok(IDS.every((id) => K[id]) && KINDS.length === 36 && IDS.every((id) => K[id].own === true && J(K[id].strands) === J(["bignum"])) && KINDS.filter((k) => k.own).length === 8,
  "eight kinds joined the table (36 in all), each for the pack's own strand, each marked own; no other kind is", KINDS.map((k) => k.id));
ok(PV.length === 34, "the pack has 34 cards");
const feeds = PV.map((c) => [c.name, IDS.filter((id) => K[id].value({ name: c.name, family: c.family }) != null)]);
ok(feeds.every((f) => f[1].length >= 1), "every card of the pack feeds at least one ask kind", feeds.filter((f) => !f[1].length));
const by = {}; feeds.forEach(([n, ks]) => ks.forEach((k) => { (by[k] = by[k] || []).push(n); }));
ok(by.skipn.length === 8 && by.tenboth.length === 6 && by.evod.length === 6 && by.cmp2.length === 6 && by.hbuild.length === 6 && J(by.hread) === J(by.hbuild) && J(by.hexp) === J(by.hbuild) && J(by.hcount) === J(["10 tens", "10 hundreds"]),
  "count by ← the 8 count-by cards · 10 less / more ← 6 · even or odd ← 6 · compare ← 6 · the three hundreds asks ← the 6 hundreds cards · count them ← 10 tens, 10 hundreds", by);
ok(IDS.every((id) => ["7", "seven", "10 + 4", "3 + 4", "4 tens and 7 ones", "2 × 5"].every((n) => K[id].value({ name: n, family: "x" }) == null)) &&
  IDS.every((id) => PV.every((c) => K[id].value({ name: c.name, family: "Some other set" }) == null)), "no other deck's card (and no card outside the pack's own sets) feeds them");

// ── 3. every ask ──
console.log("\n3. Every ask: nothing the child writes is printed");
const C = { dark: "var(--ju-dark)", deep: "var(--ju-deep)", mid: "var(--ju-mid)", light: "var(--ju-light)", pale: "var(--ju-pale)", ink: "var(--ink)" };
const rnd = () => 0.3;
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const artNums = (h) => [...h.matchAll(/<text[^>]*>(.*?)<\/text>/g)].flatMap((m) => (m[1].match(/\d+/g) || []).map(Number));
const built = []; const bad = [];
PV.forEach((c) => IDS.forEach((id) => { const v = K[id].value({ name: c.name, family: c.family }); if (v == null) return;
  const b = K[id].build(v, { stage: 6, label: "", current: true, cardStage: 6, shift: 0 }, rnd, C); built.push({ id, c, v, b });
  if (!b || typeof b.ask !== "string" || typeof b.say !== "string" || typeof b.work !== "string" || typeof b.guide !== "string" || ["s", "m"].indexOf(b.size) < 0 || J(b.shows) !== "[]") bad.push([id, c.name, "shape"]);
  else if (/<script|onclick|href=/i.test(b.ask + b.work) || !/^<div class="mp-art">/.test(b.work) || /[<>]/.test(b.say)) bad.push([id, c.name, "html"]); }));
ok(built.length === 8 + 6 + 6 + 6 + 18 + 2 && !bad.length, "46 asks build (one per card and kind): ask, 🔊 words, work, guide, a size the page knows, no number borrowed from another card", bad);
const shown = (x) => artNums(x.b.work).concat((text(x.b.ask).match(/\d+/g) || []).map(Number));
const of = (id) => built.filter((x) => x.id === id);
ok(of("skipn").every((x) => { const n = shown(x), nx = [3, 4, 5].map((i) => x.v.s + i * x.v.d); return J(artNums(x.b.work)) === J([0, 1, 2].map((i) => x.v.s + i * x.v.d)) && nx.every((a) => n.indexOf(a) < 0) && x.b.guide.indexOf(nx.join(", ")) > 0 && (x.b.work.match(/<rect /g) || []).length === 6; }),
  "Count by: six boxes, the card's three numbers printed, the next three (the card's own back first) never printed; the guide lists all six");
ok(of("skipn").every((x) => String(x.v.s + 3 * x.v.d) === x.c.def), "…and the first empty box is the card's own back");
ok(of("tenboth").every((x) => { const n = shown(x).filter((a) => a !== 10); return n.every((a) => a === x.v) && x.b.guide.indexOf((x.v - 10) + " and " + (x.v + 10)) === 0 && x.v - 10 >= 0; }),
  "10 less · 10 more: only the middle number printed; the guide starts with both answers; never below 0");
ok(of("tenboth").every((x) => { const m = /^10 (more|less) than/.exec(x.c.name); return String(m[1] === "more" ? x.v + 10 : x.v - 10) === x.c.def; }), "…and one of its two boxes is the card's own back");
ok(of("evod").every((x) => { const dots = (x.b.work.match(/<circle /g) || []).length, w = text(x.b.work); return (x.v <= 20 ? dots === x.v : dots === 0) && /even/.test(w) && /odd/.test(w) && new RegExp("^" + x.v + " is " + x.c.def + "\\b").test(x.b.guide); }),
  "Even or odd: up to 20 the dots are there to ring (exactly that many), past 20 the number; both words offered, neither marked; the guide says the card's back");
ok(of("cmp2").every((x) => { const w = text(x.b.work); return J(artNums(x.b.work)) === J([x.v.a, x.v.b]) && !/[<>=]/.test(w) && x.b.guide.indexOf(Math.max(x.v.a, x.v.b) + " is bigger, so " + x.v.a + (x.v.a < x.v.b ? " < " : " > ") + x.v.b) === 0; }),
  "Compare: the card's two numbers and an empty ring — no sign printed; the guide gives the bigger one and the sign");
ok(of("hbuild").every((x) => J(artNums(x.b.work)) === J([100, 10, 1]) && text(x.b.ask).indexOf(String(x.v)) > 0 && (x.b.work.match(/<circle /g) || []).length === 1), "Build it: the number in the words, a key (= 100, = 10, = 1) and an empty hundreds | tens | ones area");
ok(of("hread").every((x) => { const h = Math.floor(x.v / 100), t = Math.floor(x.v / 10) % 10, o = x.v % 10; return shown(x).length === 0 && (x.b.work.match(/<path /g) || []).length === h && (x.b.work.match(/<circle /g) || []).length === o && (x.b.work.match(/<rect /g) || []).length === h + t + 1 && x.b.guide.indexOf("It is " + x.v) === 0; }),
  "What number?: exactly the right squares, sticks and dots, one empty box, no numeral anywhere; the guide says the number");
ok(of("hexp").every((x) => { const h = Math.floor(x.v / 100) * 100, t = (Math.floor(x.v / 10) % 10) * 10; return J(artNums(x.b.work)) === J([x.v]) && x.b.guide.indexOf(x.v + " = " + h + " + " + t + " + " + (x.v % 10)) === 0; }),
  "In parts: the number, three empty boxes; the guide gives hundreds + tens + ones");
ok(of("hcount").every((x) => shown(x).length === 0 && (x.b.work.match(/rx="8"/g) || []).length === 10 && x.b.guide.indexOf(x.v === 10 ? "10, 20, 30" : "100, 200, 300") === 0 && x.b.guide.indexOf(x.v === 10 ? "make 100." : "make 1,000.") > 0),
  "Count them: ten sticks (or ten squares), ten empty boxes, no numeral; the guide counts to 100 (or 1,000)");
ok(built.every((x) => !SHE.test(text(x.b.ask) + " " + x.b.guide) && !NAMES.test(x.b.ask + x.b.guide)), "no he / she, no name, in any ask or guide");

// ── 4. the wire ──
console.log("\n4. The wire: the paper follows the drill");
const none = ctxAt(6, [], []);
ok(pvOf(none).length === 0 && !none.cards.some((c) => c.strand === "bignum"), "a kid without the pack: no pack card in ctx.mathPlay");
const bankOnly = ctxAt(6, [], BANK);
ok(pvOf(bankOnly).length === 0, "the pack added but no card started in the drill yet: still none (a card only in the list waits)");
const three = ctxAt(6, PV.slice(0, 3).map((c) => item(c, "introduction")), BANK);
ok(J(pvOf(three).map((c) => c.name)) === J(PV.slice(0, 3).map((c) => c.name)) && pvOf(three).every((c) => c.stage === 6 && c.strand === "bignum" && (c.when === undefined || c.when === "now")),
  "three cards learning in the drill → exactly those three reach the page, as this-stage work (stage 6)", pvOf(three));
const parked = ctxAt(6, [item(PV[0], "parked"), item(PV[1])], BANK);
ok(J(pvOf(parked).map((c) => c.name)) === J([PV[1].name]), "a parked card stays off the page");
const all6 = ctxAt(6, PV.map((c) => item(c)), BANK), all8 = ctxAt(8, PV.map((c) => item(c)), BANK);
ok(pvOf(all6).length === 34 && pvOf(all8).length === 34 && pvOf(all8).every((c) => c.stage === 8), "every card in the drill → all 34, at whatever stage the kid is on");
{ const n100 = Wd._mfpNum100Cards(); const M = ctxAt(6, n100.map((c) => ({ id: "n" + c.name, subject: "Numbers", prompt: c.name, status: "active", tier: "daily" })), []);
  const M2 = ctxAt(6, [], n100.map((c) => ({ cat: "Numbers", name: c.name })));
  ok(M.cards.filter((c) => c.deck === "Numbers" && +c.name > 20).length === n100.length && M.cards.filter((c) => c.deck === "Numbers" && +c.name > 20).every((c) => c.stage === 4) && M2.cards.filter((c) => +c.name > 20).length === n100.length,
    "the other packs are as before: Numbers 21–100 still arrives from the list or the drill, as stage-4 work"); }

// ── 5. pages ──
console.log("\n5. Pages");
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" }, DATES3 = { monday: "Nov 30", wednesday: "Dec 2", friday: "Dec 4" };
const ITEMS = ["1", "2", "3"].map((n) => ({ id: "n_" + n, subject: "Numbers", prompt: n, status: "active", tier: "monthly", drop_count: 0, recentMiss: 0 }));
const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: ITEMS, reviewCap: 2, extraPages: {}, letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const kindsOn = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => /^ mp-(\w+)"/.exec(b)[1]);
const seen = {}, perWeek = []; let same = true, weeks = 0;
[["6", all6], ["8", all8], ["6 · three cards", three], ["5", ctxAt(5, PV.map((c) => item(c)), BANK)]].forEach(([nm, M]) => { for (let w = 1; w <= 36; w++) {
  const c = ctxOf({ weekNum: "week" + w, mathPlay: M }), r = gen(NEW, kinder, c), pg = pageOf(r.student, "Math Play"); if (!pg) { perWeek.push([nm, w, "no page"]); continue; }
  const ks = kindsOn(pg), own = ks.filter((k) => IDS.indexOf(k) >= 0); weeks++; own.forEach((k) => { seen[k] = 1; });
  if (ks.length !== 5 || own.length < 1 || (nm !== "6 · three cards" && own.length < 2) || (nm === "6" && own.length > 3)) perWeek.push([nm, w, ks]);
  if (w % 9 === 0 && gen(NEW, kinder, c).student !== r.student) same = false;
  const gp = pageOf(r.parent, "Grown-Up Guide — Math Play"); if (!gp || gp.split('<div class="mp-key">').length !== 6) perWeek.push([nm, w, "guide"]);
} });
ok(weeks === 144 && !perWeek.length, "36 weeks × 4 kids: five asks a week, at least two from the pack (at least one for a kid with only three cards started), five lines in the guide", perWeek.slice(0, 6));
ok(IDS.every((k) => seen[k]), "every one of the eight kinds lands on a page", IDS.filter((k) => !seen[k]));
ok(same, "a reprint is the same page");
{ const r = gen(NEW, kinder, ctxOf({ mathPlay: all6, weekData: { dates: DATES3, tasks: [] } })), ks = kindsOn(pageOf(r.student, "Math Play"));
  ok(ks.length === 3 && ks.filter((k) => IDS.indexOf(k) >= 0).length >= 1, "a three-day week: three asks, the pack still there", ks); }
{ const lib = Object.keys(NEW.library || {}).length; const r = gen(NEW, kinder, ctxOf({ mathPlay: all6, nbPageTags: true })), pg = pageOf(r.student, "Math Play");
  ok((pg.match(/data-nb-say="/g) || []).length === 5 && !/data-nb-say="[^"]*[<>]/.test(pg), "the tablet copy: every ask carries its 🔊 words, plain", lib); }

// the 📚 library notebooks (1st–2nd grade and up) use the same engine for their own Math play page
const LIBCTX = (kid, extra) => Object.assign({ nbKid: kid, kidName: "Sam", grade: { b12: "2nd Grade", b34: "3rd Grade" }[kid], weekNum: "week12", weekDates: "Dec 14 – 18, 2026",
  weekData: { dates: { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" }, tasks: [] }, extraPages: {} }, extra || {});
{ const badL = []; ["b12", "b34"].forEach((kid) => ["week12", "week13", "week20"].forEach((wk) => { const r = gen(NEW, kid, LIBCTX(kid, { weekNum: wk, mathPlay: all6 })), pg = pageOf(r.student, "Math Play");
    const ks = pg ? kindsOn(pg) : []; if (ks.length !== 5 || ks.filter((k) => IDS.indexOf(k) >= 0).length < 2) badL.push([kid, wk, ks]);
    const o = gen(OLD, kid, LIBCTX(kid, { weekNum: wk, mathPlay: none })), nn = gen(NEW, kid, LIBCTX(kid, { weekNum: wk, mathPlay: none })); if (o.student !== nn.student || o.parent !== nn.parent) badL.push([kid, wk, "baseline differs"]); }));
  ok(!badL.length, "a 1st–2nd (and 3rd–4th) grade library notebook: its Math play page carries at least two pack asks; without the pack it is the baseline", badL); }

// ── 6. byte for byte ──
console.log("\n6. Byte for byte without the pack");
{ const bad6 = []; let n = 0;
  [1, 2, 3, 4, 5, 6, 7, 8].forEach((st) => { const M = ctxAt(st, [], []); [preK, kinder].forEach((kid) => ["week3", "week12", "week20", "week31"].forEach((wk) => [DATES5, DATES3].forEach((dt) => {
    const c = ctxOf({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: M }), a = gen(NEW, kid, c), b = gen(OLD, kid, c); n++;
    if (a.student !== b.student || a.parent !== b.parent) bad6.push([st, kid, wk]); }))); });
  { const n100 = Wd._mfpNum100Cards(), M = ctxAt(6, [], n100.map((c) => ({ cat: "Numbers", name: c.name }))); ["week5", "week12"].forEach((wk) => { const c = ctxOf({ weekNum: wk, mathPlay: M }), a = gen(NEW, kinder, c), b = gen(OLD, kinder, c); n++; if (a.student !== b.student || a.parent !== b.parent) bad6.push(["6 + 21–100", wk]); }); }
  kids.forEach((kid) => { const c = ctxOf({}), a = gen(NEW, kid, c), b = gen(OLD, kid, c); n++; if (a.student !== b.student || a.parent !== b.parent) bad6.push(["no math play", kid]); });
  ok(n > 130 && !bad6.length, n + " notebooks (stages 1–8, every built-in kid, with and without the 21–100 pack): this file = the baseline, child's pages and guide", bad6.slice(0, 5)); }

// ── 7. pages fit ──
console.log("\n7. Pages fit (headless Chrome)");
(function chromeMeasure() {
  const docs = [];
  const only = (ids) => Object.assign({}, all6, { cards: all6.cards.filter((c) => c.deck === DECK && ids.some((id) => K[id].value(c) != null)) });   // five asks, all from the pack
  [["mixed", all6], ["hundreds", only(["hbuild", "hread", "hexp", "hcount"])], ["small", only(["skipn", "tenboth", "evod", "cmp2"])]].forEach(([nm, M]) => [[preK, {}], [kinder, {}]].concat(Object.keys(NEW.themes).map((k) => [kinder, { notebookTheme: k }])).forEach(([kid, lk]) =>
    ["week12", "week15", "week22"].forEach((wk) => [false, true].forEach((tags) => { if (tags && wk !== "week12") return;
      const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, mathPlay: M, kidName: "Maximiliana" }, lk, tags ? { nbPageTags: true } : {})));
      docs.push({ name: nm + " · " + (lk.notebookTheme || kid) + " · " + wk + (tags ? " · tablet" : "") + " page", html: r.student }); docs.push({ name: nm + " · " + (lk.notebookTheme || kid) + " · " + wk + " guide", html: r.parent }); }))));
  ["b12", "b34"].forEach((kid) => [["mixed", all6], ["hundreds", only(["hbuild", "hread", "hexp", "hcount"])], ["small", only(["skipn", "tenboth", "evod", "cmp2"])]].forEach(([nm, M]) => ["week12", "week15"].forEach((wk) => {
    const r = gen(NEW, kid, LIBCTX(kid, { weekNum: wk, mathPlay: M, kidName: "Maximiliana" })); docs.push({ name: nm + " · library " + kid + " · " + wk + " page", html: r.student }); docs.push({ name: nm + " · library " + kid + " · " + wk + " guide", html: r.parent }); })));
  if (process.env.DUMP) { fs.mkdirSync(process.env.DUMP, { recursive: true }); docs.slice(0, 400).forEach((d, i) => { if (/^(mixed|hundreds|small) · \w+ · week(12|15) (page|guide)$/.test(d.name) && d.name.indexOf(kinder) > 0 || /library b12 · week12 page/.test(d.name)) fs.writeFileSync(path.join(process.env.DUMP, d.name.replace(/[^\w]+/g, "_") + ".html"), d.html); }); }
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){if(!pg.querySelector('.mp-ask,.mp-key'))return;var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2),Math.round(ar.left-r.left+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));});" +
    "out.push({w:worst,mp:pg.querySelectorAll('.mp-ask').length});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mp-pv-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(docs.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + path.join(dir, "m.html")], { maxBuffer: 256 * 1024 * 1024, timeout: 900000, stdio: ["ignore", "pipe", "ignore"] }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("  Chrome page measurement — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 120)); return; } }
  let res = null; try { res = JSON.parse(/RESULT([\s\S]*?)ENDRESULT/.exec(dom)[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const over = []; let pages = 0, five = 0;
  res.forEach((pgs, i) => pgs.forEach((p) => { pages++; if (p.mp === 5) five++; if (p.w > 0) over.push(docs[i].name + " +" + p.w + "px"); }));
  ok(pages >= docs.length && five >= docs.length / 2 && !over.length, pages + " Math play pages and guides measured (every look, five pack asks at once included): 0 px over", over.slice(0, 8));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

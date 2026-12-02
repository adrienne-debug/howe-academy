// 🚂 "Fill the path" — a Math play ask kind (notebooks.js NB_MP_PATH), the paper partner of the 🔢 Number Train game (number sense
// slice 8, PLAN_number_sense_2026-11-25.md §6b row 8). Her words 2026-12-01: "build the number train". Made-up kids only.
// Run: node test_nb_mp_path.js   (NO_CHROME=1 skips the page-fit measurement)
//   1. wiring: one marked block after NB_MATHPLAY_END, a short dated header, only mpAddKind (the engine untouched), no Firebase / names
//   2. the kind: it registers (form "place", stages 1–4); one example of each step (a–e), straight from the build
//   3. not on the page, stage 5+ and school-age notebooks: byte for byte the baseline (= this notebooks.js minus NB_MP_PATH)
//   4. kids at stages 1, 2, 3, 4 (with and without the Numbers 21–100 pack): the engine picks Fill the path; every car is one of the
//      kid's numbers; the cars to write are never printed (art, words, the 🔊); a reprint is the same page; the guide's line
//   5. every page and guide fits (headless Google Chrome), every Pre-K look: 0 px over, the train inside its box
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

// ── 1. wiring ────────────────────────────────────────────────────────────────────────────────
console.log("\n1. Wiring");
const A_ = "  // NB_MP_PATH_START", B_ = "  // NB_MP_PATH_END\n", ENG_END = "  // NB_MATHPLAY_END\n";
ok(once(SRC, A_) && once(SRC, B_) && SRC.indexOf(A_) > SRC.indexOf(ENG_END) && SRC.indexOf(A_) < SRC.indexOf("  window.HoweNotebooks = {"), "one NB_MP_PATH block in notebooks.js, after NB_MATHPLAY_END (the table exists when it runs)");
const block = SRC.slice(SRC.indexOf(A_), SRC.indexOf(B_) + B_.length);
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n).join("\n"); };
ok(head(block).split("\n").length <= 6 && /2026-12-01/.test(head(block)) && /"build the number train"/.test(head(block)) && /NOTES_notebook_hub_blocks\.md § NB_MP_PATH/.test(head(block)), "its header: 6 lines or fewer, her dated words, the notes pointer");
ok(/## NB_MP_PATH\b/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "the longer notes: NOTES_notebook_hub_blocks.md § NB_MP_PATH");
const code = block.replace(/^\s*\/\/.*$/gm, "");
ok((code.match(/mpAddKind\(/g) || []).length === 1 && !/MP_KINDS|mpWeek|mpPage|mpAnswers|MP_CSS|MP_SIZES|mpRoom/.test(code), "one mpAddKind call; the block never touches the engine's table, page, room or CSS");
ok(!FB.test(block) && !NAMES.test(block), "no Firebase or storage, no family or kid name");
ok(!SHE.test(code), "nothing the page or guide says guesses he / she (they / your child)");
ok(!/<style|class="mp-(?!art|svg|word|num)/.test(code), "no CSS of its own: the train is one inline SVG in the look's colours, wrapped in the engine's .mp-art");

// ── 2. the kind ──────────────────────────────────────────────────────────────────────────────
console.log("\n2. The kind");
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src.replace("  window.HoweNotebooks = {", "  window.__mp = { kinds: MP_KINDS };\n  window.HoweNotebooks = {"), c); return c.window; }
const NEWW = load(SRC), NEW = NEWW.HoweNotebooks;
const BASE = SRC.replace(block, ""), OLD = load(BASE).HoweNotebooks;
const K = NEWW.__mp.kinds.find((k) => k.id === "path");
ok(K && K.form === "place" && J(K.strands) === J(["numerals", "count"]) && J(K.stages) === J([1, 4]) && K.tag === "🚂 Fill the path", "it registers: id path, form “place” (a notebook form), strands numerals + counting, stages 1–4", K && { form: K.form, strands: K.strands, stages: K.stages });
ok(J(NEWW.__mp.kinds.map((k) => k.id).slice(0, 4)) === J(["dots", "color", "more", "less"]), "the engine's own kinds come first, unchanged");
const C = { dark: "var(--ju-dark)", deep: "var(--ju-deep)", mid: "var(--ju-mid)", light: "var(--ju-light)", pale: "var(--ju-pale)", ink: "var(--ink)" };
const texts = (svg) => [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const dashed = (svg) => (svg.match(/stroke-dasharray/g) || []).length;
const gapsOf = (guide) => ((/^The missing numbers: ([\d, ]+)\./.exec(guide) || [])[1] || "").split(", ").filter(Boolean).map(Number);
// a built ask → its cars {on, gaps}, read back from what the child sees (art) and what the grown-up reads (guide)
const carsOf = (b) => ({ on: texts(b.work).map(Number), gaps: gapsOf(b.guide) });
const EX = [
  ["(a) count on in 1–10", { name: "4", family: "1–5", strand: "numerals" }, [4, 5], [6, 7, 8], null],
  ["(b) past 10", { name: "13", family: "11–15", strand: "numerals" }, [8, 9], [10, 11, 12], "Watch the step from 9 to 10."],
  ["(c) across any ten", { name: "thirty", family: "Count by 10s", strand: "count" }, [28, 29], [30, 31, 32], "Watch the step from 29 to 30."],
  ["(c) back across a ten", { name: "31", family: "31–39", strand: "numerals" }, [32, 31], [30, 29, 28], "Watch the step from 30 down to 29."],
  ["(d) count back in 1–10", { name: "1 less than 4", family: "One less · to 10", strand: "count" }, [9, 8], [7, 6, 5], null],
  ["(d) count back across 10", { name: "1 less than 13", family: "One less · to 20", strand: "count" }, [12, 11], [10, 9, 8], "Watch the step from 10 down to 9."],
  ["(e) by tens", { name: "10, 20, 30, what comes next?", family: "Count by 10s", strand: "count" }, [10, 20], [30, 40, 50], "“thirty, forty, fifty”"]];
const EXOUT = [];
EX.forEach(([nm, card, on, gaps, watch]) => {
  const v = K.value(card), b = v && K.build(v, { stage: 4, label: "", current: true, cardStage: 4, shift: 0 }, () => 0.5, C), c = b && carsOf(b);
  const plain = b && b.ask.replace(/<[^>]+>/g, "");
  EXOUT.push(nm + ": " + (c ? c.on.join(", ") + ", __, __, __ → " + c.gaps.join(", ") : "none"));
  ok(b && J(c.on) === J(on) && J(c.gaps) === J(gaps) && dashed(b.work) === 3 && J(b.shows) === J(on.concat(gaps)) && b.size === "l" && (!watch || b.guide.indexOf(watch) > 0) &&
    !gaps.some((g) => new RegExp("\\b" + g + "\\b").test(plain + " " + b.say + " " + texts(b.work).join(" "))),
    nm + ": " + on.join(", ") + ", __, __, __ (the guide: " + gaps.join(", ") + ") — every car in shows, the gaps nowhere the child sees", b && { v, on: c.on, gaps: c.gaps, guide: b.guide, say: b.say });
});
console.log("    " + EXOUT.join("\n    "));
ok(["one more", "1 more than 4", "Which is bigger: 3 or 7?", "10 + 4", "4 and ? make 5"].every((n) => K.value({ name: n, family: n === "1 more than 4" ? "One more · to 10" : "x", strand: n === "10 + 4" ? "placevalue" : "count" }) === null)
  && K.value({ name: "0", strand: "numerals" }) === null && K.value({ name: "101", strand: "numerals" }) === null,
  "cards that aren't a path (one more — the engine's “more” has those —, bigger, teen numbers, partners, 0, past 100): no value");
ok(K.build({ s: 98, d: 1 }, {}, () => 0, C) === null && K.build({ s: 2, d: -1 }, {}, () => 0, C) === null && K.build({ s: 70, d: 10 }, {}, () => 0, C) === null && K.build({ s: 3, d: 2 }, {}, () => 0, C) === null,
  "a path that would leave 1–100 or step oddly is no ask (the engine drops it)");
const allVals = []; for (let n = 1; n <= 100; n++) allVals.push(K.value({ name: String(n), strand: "numerals" }));
for (let n = 2; n <= 20; n++) allVals.push(K.value({ name: "1 less than " + n, family: n <= 10 ? "One less · to 10" : "One less · to 20", strand: "count" }));
["thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "one hundred"].forEach((w) => allVals.push(K.value({ name: w, family: "Count by 10s", strand: "count" })));
[[10, 20, 30], [20, 30, 40], [30, 40, 50], [40, 50, 60], [50, 60, 70], [60, 70, 80], [70, 80, 90]].forEach((s) => allVals.push(K.value({ name: s.join(", ") + ", what comes next?", family: "Count by 10s", strand: "count" })));
const allB = allVals.map((v) => v && K.build(v, {}, () => 0, C));
ok(allVals.every(Boolean) && allB.every((b) => b && b.shows.length === 5 && b.shows.every((n) => n >= 1 && n <= 100)), "every numeral 1–100, every one-less card, every count-by-tens card gives a five-car path inside 1–100 (" + allVals.length + " cards)");
ok(allB.every((b, i) => { const v = allVals[i], c = carsOf(b); return J(c.on) === J([v.s, v.s + v.d]) && J(c.gaps) === J([2, 3, 4].map((k) => v.s + k * v.d)); }), "…the first two cars printed, the next three empty, a step apart (on 1, back 1, or by tens)");
const crossing = allB.filter((b, i) => { const v = allVals[i]; return v.d !== 10 && (v.s > 10 || v.d === 1 && v.s >= 7) && !/Watch the step from/.test(b.guide); });
ok(!crossing.length, "past 10 and every path beyond it crosses a ten among the cars to write (the Number Train's rule: … 29 → 30, back 30 → 29), and the guide names that step", crossing.map((b) => b.guide));

// ── 3. kids it doesn't apply to: byte for byte ─────────────────────────────────────────────────────────────────────
// ctx.mathPlay exactly as the app makes it: index.html's wire over the starter's 🧮 Math Fluency Path (as test_nb_mathplay.js does)
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const WIRE = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END"));
const PACK = fnSrc(HTML, "_mfpNum100Cards");
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {}, nbs: {} };
const Wd = new Function("G", `
  const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
  function momHere(){ return false; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
  function esc(s){ return String(s||""); } function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null; let tab="units";
  function renderNotebook(){} function ldPin(){ return null; } let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
  ${VOCAB}
  ${GATE}
  ${SU}
  ${WIRE}
  ${PACK}
  return { STARTER_UNITS, nbMathPlayCtx, _mfpNum100Cards, NS_STRAND_FORMS };`)(G);
const U = Wd.STARTER_UNITS.math_fluency_path(); U.enrolled = { sam: true }; U.kidStage = { sam: { stage: 1 } }; G.unitStudies.math_fluency_path = U;
const MPC = {};
for (let n = 1; n <= 8; n++) { U.kidStage.sam = { stage: n }; MPC[n] = Wd.nbMathPlayCtx("sam"); }
// The Numbers 21–100 pack runs BESIDE the stage, its cards in the code (MFP_NUM100). The Math play wire doesn't hand them over yet;
// when it does they are numeral cards — held numbers with no stage of their own ("held"), or tagged with the kid's stage ("staged").
const packCards = (stage) => Wd._mfpNum100Cards().map((c) => Object.assign({ deck: "Numbers", name: c.name, family: c.family, strand: "numerals", forms: Wd.NS_STRAND_FORMS.numerals.slice() }, stage ? { stage } : {}));
const withPack = (M, staged) => Object.assign({}, M, { cards: M.cards.concat(packCards(staged ? M.stage : 0)) });
ok([1, 2, 3, 4].every((n) => MPC[n] && MPC[n].on && MPC[n].stage === n && MPC[n].cards.length) && Wd._mfpNum100Cards().length === 80, "ctx.mathPlay for stages 1–8 from the app's own wire and starter unit; the pack's 80 cards from MFP_NUM100");

const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek), LOOKKEYS = Object.keys(NEW.themes);
const card = (subject, prompt, status, tier) => ({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 });
const ITEMS = [].concat(["A", "B", "C"].map((l) => card("Letters", l, "active", "monthly")), [card("Letters", "D", "introduction", "daily")],
  ["Circle", "Square"].map((s) => card("Shapes", s, "active", "graduated")), ["1", "2", "3", "4", "5"].map((n) => card("Numbers", n, "active", "monthly")));
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const DATES3 = { monday: "Nov 30", wednesday: "Dec 2", friday: "Dec 4" };
const ALL_ON = { nbLowercase: true, nbFindIt: true, nbTeens: true, nbShapesAhead: true, nbSkipNoSchoolDays: false };
const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: ITEMS, reviewCap: 2, extraPages: {},
  letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const KL = [[preK, {}], [kinder, {}]].concat(LOOKKEYS.map((k) => ["sam", { notebookTheme: k }]));
ok(!!preK && !!kinder && school.length >= 3 && LOOKKEYS.length >= 3, "found the Pre-K / K notebooks, " + school.length + " school-age ones and " + LOOKKEYS.length + " looks");

console.log("\n3. Kids it doesn't apply to: byte for byte the baseline (this notebooks.js minus NB_MP_PATH)");
let same = 0; const diff = [];
const NOT = [{}, { mathPlay: null }, { mathPlay: Object.assign({}, MPC[3], { on: false }) }, { mathPlay: MPC[5] }, { mathPlay: MPC[6] }, { mathPlay: MPC[8] }, { mathPlay: withPack(MPC[5], true) }];
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => NOT.forEach((m) => [false, true].forEach((tags) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] } }, lk, lv, m, tags ? { nbPageTags: true } : {}));
  if (J(gen(NEW, kid, c)) === J(gen(OLD, kid, c))) same++; else diff.push(kid + "/" + (lk.notebookTheme || "own") + "/" + wk + "/" + (m.mathPlay ? "stage " + m.mathPlay.stage + (m.mathPlay.on ? "" : " off") : J(m)));
}))))));
ok(!diff.length && same >= 500, "no page / page off / stages 5, 6, 8 (and 5 with the pack): Pre-K and K notebooks, every look, both levels, two weeks, 5- and 3-day weeks, paper and tablet — " + same + " builds byte for byte", diff.slice(0, 4));
const SC = []; school.forEach((k) => [{}, { mathPlay: MPC[2] }, { mathPlay: withPack(MPC[4], true) }].forEach((m) => SC.push(J(gen(NEW, k, ctxOf(m))) === J(gen(OLD, k, ctxOf(m))))));
ok(SC.length >= 9 && SC.every(Boolean), "every school-age notebook, even with a stage 2 or stage 4 ctx.mathPlay: byte for byte (" + SC.length + " builds)");

// ── 4. kids at stages 1–4 ───────────────────────────────────────────────────────────────────────────────────────────
console.log("\n4. Kids at stages 1–4: the page");
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const asksOf = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => {
  const day = /<span class="mp-day">(\w+)<\/span>/.exec(b)[1], words = /<span class="mp-words">(.*?)<\/span>(<span class="mp-tag">|<\/div>)/.exec(b)[1];
  return { day, kind: /^ mp-(\w+)"/.exec(b)[1], words, plain: words.replace(/<[^>]+>/g, ""), work: b.slice(b.indexOf('<div class="mp-work"')), html: b.slice(0, b.indexOf('</div></div></div>') + 18), say: (/data-nb-say="([^"]*)"/.exec(b) || [])[1] };
});
const keysOf = (gpg) => [...gpg.matchAll(/<span class="mp-key-d">(\w+)<\/span><div><span class="mp-key-a">(.*?)<\/span> <span class="mp-key-r">— (.*?)<\/span><\/div><span class="mp-key-w">(.*?)<\/span>/g)].map((m) => ({ d: m[1], a: m[2], g: m[3], w: m[4] }));
const held = (M) => { const W = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"], s = new Set();
  const D = ["thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "one hundred"];   // the engine reads stage 4's decade words too (MP_DECADES, her yes 2026-12-02)
  M.cards.forEach((c) => { const t = String(c.name).toLowerCase(); if (/^\d+$/.test(t)) s.add(+t); else if (W.indexOf(t) > 0) s.add(W.indexOf(t)); else if (D.indexOf(t) >= 0) s.add(30 + 10 * D.indexOf(t)); else { const m = /^10 \+ (\d)$/.exec(t); if (m) s.add(10 + +m[1]); } }); return s; };
const stepOf = (on, gaps) => { const d = on[1] - on[0], all = on.concat(gaps); if (!all.every((n, i) => !i || n - all[i - 1] === d)) return "?";
  return d === 10 ? "e" : d === -1 ? (all[0] <= 10 ? "d" : all[0] <= 20 ? "d×10" : "c back") : all[4] <= 10 ? "a" : all[4] <= 20 ? "b" : "c"; };
const VARS = [];
[1, 2, 3, 4].forEach((st) => { VARS.push({ st, pack: "", M: MPC[st] }); VARS.push({ st, pack: "pack held", M: withPack(MPC[st], false) }); VARS.push({ st, pack: "pack staged", M: withPack(MPC[st], true) }); });
const WEEKS = []; for (let w = 1; w <= 36; w++) WEEKS.push("week" + w);
const STEPS = {}, bad = [], cover = {}, leaks = [], otherHas = [];
let built = 0, pathAsks = 0;
VARS.forEach((V) => KL.slice(0, 4).forEach(([kid, lk]) => WEEKS.forEach((wk, wi) => {
  const dt = wi % 6 === 5 ? DATES3 : DATES5, c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: V.M }, lk));
  const r = gen(NEW, kid, c), pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play"), tag = "stage " + V.st + " " + V.pack + " " + (lk.notebookTheme || (kid === preK ? "Pre-K own look" : "K own look")) + " " + wk;
  built++;
  if (!pg || !gpg) { bad.push(tag + ": no page"); return; }
  if (wi % 6 === 0 && J(gen(NEW, kid, c)) !== J(r)) bad.push(tag + ": reprint differs");
  const A = asksOf(pg), Ks = keysOf(gpg), H = held(V.M), vk = "stage " + V.st + (V.pack ? " + " + V.pack : "");
  A.forEach((a, i) => {
    if (a.kind !== "path") return;
    pathAsks++;
    const k = Ks[i], on = texts(a.work).map(Number), gaps = gapsOf(k ? k.g : ""), all = on.concat(gaps), st = stepOf(on, gaps);
    (STEPS[vk] = STEPS[vk] || {})[st + (k && k.w === "this stage" ? "" : "↩")] = 1;
    cover[V.st + (V.pack ? "p" : "")] = (cover[V.st + (V.pack ? "p" : "")] || 0) + 1;
    if (on.length !== 2 || gaps.length !== 3 || dashed(a.work) !== 3 || st === "?") bad.push(tag + ": not two printed + three to write a step apart " + J({ on, gaps }));
    if (!all.every((n) => H.has(n))) bad.push(tag + ": a car the kid has no card for " + J(all.filter((n) => !H.has(n))));
    // the cars to write: not in the box's words, its art's printed numbers, any text the child sees in the box, or the 🔊
    // (the box's own ask number, 1–5 in its circle, is the engine's numbering of the days — left out)
    const boxText = a.html.replace(/<span class="mp-n lnt-n">\d<\/span>/, "").replace(/<svg[\s\S]*?<\/svg>/g, (s) => texts(s).join(" ")).replace(/<[^>]+>/g, " ");
    const leak = gaps.filter((g) => new RegExp("(^|[^\\d])" + g + "([^\\d]|$)").test(boxText));
    if (leak.length) leaks.push(tag + " " + J(leak));
    // …nor anywhere else in the asks or the how-to line (a different ask's own number that happens to match is counted, not failed)
    const rest = pg.slice(pg.indexOf('<div class="mp-how">'), pg.indexOf('<div class="mp-asks">')).replace(/<[^>]+>/g, " ");
    if (gaps.some((g) => new RegExp("(^|[^\\d])" + g + "([^\\d]|$)").test(rest))) leaks.push(tag + " how-to line");
    A.forEach((o, j) => { if (j !== i && o.kind !== "path" && gaps.some((g) => new RegExp("(^|[^\\d])" + g + "([^\\d]|$)").test(o.plain))) otherHas.push(tag + ": " + o.plain); });
    if (!k || k.a.indexOf("Count ") !== 0 || k.a.indexOf("starts " + on.join(", ") + ".") < 0 || !/Did they say/.test(k.g) || k.w !== (k.w === "this stage" ? "this stage" : "look back · stage " + /\d/.exec(k.w)[0])) bad.push(tag + ": the guide's line " + J(k));
  });
})));
ok(!bad.length && built >= 400, built + " builds (stages 1–4 with no pack / the pack held / the pack staged, 4 looks, 36 weeks, 5- and 3-day weeks): " + pathAsks + " Fill the path asks — two printed + three empty cars a step apart, every car one of the kid's numbers, the guide's line, a reprint the same", bad.slice(0, 5));
ok(!leaks.length && pathAsks > 200, "no car to write is printed on the child's page: not in the ask's words, the train's numbers, any text in its box, the tablet's 🔊 words or the how-to line", leaks.slice(0, 5));
console.log("    (a different day's ask printing a number that is also a car to write — e.g. “Draw 10 dots” — happened in " + otherHas.length + " of " + pathAsks + "; it is that ask's own number, not a hint)");
ok(["1", "2", "3", "4", "1p", "2p", "3p", "4p"].every((k) => cover[k] > 0), "the engine's own choice gives Fill the path to stage 1, 2, 3 and 4 kids, with and without the pack", cover);
console.log("    steps seen (↩ = as a look back):\n    " + Object.keys(STEPS).map((k) => k + ": " + Object.keys(STEPS[k]).sort().join(" ")).join("\n    "));
const S = (k) => STEPS[k] || {};
ok(J(Object.keys(S("stage 1")).sort()) === J(["a"]) && S("stage 2").b && !S("stage 2").c && S("stage 3").d && S("stage 3")["d×10"] && !S("stage 3").b,
  "stage 1 → count on in 1–10 (a); stage 2 → past 10 (b), looking back at a; stage 3 → count back (d), in 1–10 and across 10");
// her yes 2026-12-02 ("Yes, add the tens"): the decade words are held numbers, so by tens prints with no pack; across a ten still needs 28, 29 …
ok(S("stage 4").e && !Object.keys(S("stage 4")).some((s) => /^c/.test(s)) && S("stage 4 + pack held").e && S("stage 4 + pack held").c && S("stage 4 + pack staged").e,
  "stage 4 → by tens (e) from the decade words, pack or not; across any ten (c) only once the kid holds 21–100 (without the pack there is no card for 28, 29, 31 …)");
ok(!Object.keys(S("stage 2 + pack held")).some((s) => /^c/.test(s)) && Object.keys(S("stage 2 + pack staged")).some((s) => /^c/.test(s)),
  "a pack held beside stage 2 lets nothing new in; pack cards tagged with the stage start paths across any ten (c)");
// the tablet copy: the 🔊 says the ask and the two printed cars, never a car to write
let tabOk = 0; const tabBad = [];
[1, 2, 3, 4].forEach((st) => WEEKS.slice(0, 12).forEach((wk) => {
  const r = gen(NEW, preK, ctxOf({ weekNum: wk, mathPlay: withPack(MPC[st], false), nbPageTags: true })), pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play");
  const A = asksOf(pg), Ks = keysOf(gpg);
  A.forEach((a, i) => { if (a.kind !== "path") return; const on = texts(a.work), gaps = gapsOf(Ks[i].g);
    if (a.say && a.say.indexOf(a.day + ". Count ") === 0 && a.say.indexOf("starts " + on.join(", ") + ".") > 0 && !gaps.some((g) => new RegExp("(^|[^\\d])" + g + "([^\\d]|$)").test(a.say))) tabOk++; else tabBad.push(a.say); });
}));
ok(tabOk > 10 && !tabBad.length, "tablet: the 🔊 says the day, the ask and the two printed cars (" + tabOk + " asks) — never a car to write", tabBad.slice(0, 3));
const pg0 = pageOf(gen(NEW, preK, ctxOf({ mathPlay: MPC[2] })).student, "Math Play — Week");
ok(!/data-nb-say/.test(pg0), "paper: no tablet marks");

// ── 5. pages fit ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n5. Pages fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  // every look × stages 1–4 (± the pack) × both levels × 5- and 3-day weeks, the week chosen so the page HAS a Fill the path ask
  const hasPath = (r) => /class="mp-ask lnt-q mp-path"/.test(r.student);
  [1, 2, 3, 4].forEach((st) => [MPC[st], withPack(MPC[st], true)].forEach((M, pi) => KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => [DATES5, DATES3].forEach((dt) => {
    if (pi && (lv.nbLevel || dt === DATES3)) return;
    let r = null;
    for (let w = 1; w <= 40 && !r; w++) { const x = gen(NEW, kid, ctxOf(Object.assign({ weekNum: "week" + w, weekData: { dates: dt, tasks: [] }, mathPlay: M, kidName: lv.nbLevel ? "Maximiliana" : "Sam" }, lk, lv))); if (hasPath(x)) r = x; }
    const nm = "stage " + st + (pi ? " + pack" : "") + " · " + (lk.notebookTheme || kid) + (lv.nbLevel ? " · K level" : "") + " · " + Object.keys(dt).length + "d";
    if (!r) { docs.push({ name: nm, missing: true }); return; }
    docs.push({ name: nm + " page", html: r.student }); docs.push({ name: nm + " guide", html: r.parent });
  })))));
  // the tallest week this kind can share: only "l" asks — Fill the path with two-frame one more / one less (the room rule takes four)
  const tallM = { on: true, kid: "sam", stage: 3, label: "More & less", title: "Math Fluency Path", cards: [11, 12, 13, 14, 15, 16, 17, 18].map((n, i) => ({ deck: "Number Sense", name: "1 " + (i % 2 ? "less" : "more") + " than " + n, family: i % 2 ? "One less · to 20" : "One more · to 20", stage: 3, strand: "count", forms: ["place"] }))
    .concat([...Array(20)].map((_, i) => ({ deck: "Numbers", name: String(i + 1), family: "x", stage: 3, strand: "none", forms: [] }))) };
  KL.forEach(([kid, lk]) => { for (let w = 1; w <= 40; w++) { const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: "week" + w, mathPlay: tallM }, lk))); if (hasPath(r)) { docs.push({ name: "only tall asks · " + (lk.notebookTheme || kid), html: r.student, tall: true }); break; } } });
  const missing = docs.filter((d) => d.missing).map((d) => d.name);
  ok(!missing.length, "every look and stage has a week whose page carries Fill the path", missing.slice(0, 4));
  const D = docs.filter((d) => !d.missing);
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "var cars=[];pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2),Math.round(ar.left-r.left+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));" +
    "if(/mp-path/.test(a.className)){a.querySelectorAll('svg text').forEach(function(t){var r=t.getBoundingClientRect();cars.push(Math.round(r.width));});var sv=a.querySelector('svg');if(sv)cars.push('svg'+Math.round(sv.getBoundingClientRect().height));}});" +
    "out.push({w:worst,mp:pg.querySelectorAll('.mp-ask').length,path:pg.querySelectorAll('.mp-ask.mp-path').length,cars:cars,kind:Array.from(pg.querySelectorAll('.mp-ask')).map(function(a){return a.className;}).join(' ')});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mp-path-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(D.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + path.join(dir, "m.html")],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024, timeout: 400000 }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("  Chrome page measurement — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 120)); return; } }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom); let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const over = [], wide = []; let pages = 0, pathPages = 0, worst = -1e9, tallSeen = 0, svgH = 0;
  D.forEach((d, i) => { res[i].forEach((v, p) => { pages++; if (v.path) pathPages++; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " page " + p + " +" + v.w + "px");
    v.cars.forEach((c) => { if (typeof c === "string") svgH = Math.max(svgH, +c.slice(3)); else if (c > 76) wide.push(d.name + " " + c + "px"); });
    if (d.tall && v.path && v.mp === 4) tallSeen++; }); });
  console.log("  measured " + D.length + " documents, " + pages + " pages (" + pathPages + " with Fill the path); worst " + worst + "px; train " + svgH + " px tall");
  ok(!over.length && pages > 300 && pathPages >= 60, "every page and guide fits, 0 px over, the train and the words inside the box, the art no taller than “l” promises (stages 1–4, ± pack, every Pre-K look, Pre-K and K levels, a long name, 5- and 3-day weeks)", over.slice(0, 6).join(" | "));
  ok(!wide.length && svgH > 0 && svgH <= 130, "every printed number sits inside its 84 px car (100 too)", wide.slice(0, 4));
  ok(tallSeen === KL.length, "the tallest week it can share (only “l” asks): the room rule takes four, and they fit in every look", tallSeen + " of " + KL.length);
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

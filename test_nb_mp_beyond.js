// ⬆️ The Math play page covers all of stage 8 — notebooks.js NB_MP_BEYOND. Andrew's ask 2026-12-18: "I think I also saw that math
// only went up to 3rd grade. I don't know if that math path can go any further for a kid's notebook as well." Six ask kinds through
// the engine's mpAddKind (NB_MATHPLAY), from the kid's own 🧮 Math Fluency Path stage 8 cards: percents (pgrid), squares (sqr),
// primes (prime), powers (pow), signed numbers (ihop), units of measure (utab). Made-up kids only.
// Run: node test_nb_mp_beyond.js   (CHROME_BIN=<chrome> to also measure that the pages fit; skipped when no Chrome is found)
//   1. the block: one, after NB_MP_UP, dated header, only mpAddKind, no CSS, no Firebase, no names; the one index.html line + fixture
//   2. the kinds: registered, forms, strands, stage 8; values from the real stage 8 cards
//   3. byte for byte: not on the path, stages 1–7, school-age notebooks — the same as notebooks.js without the block
//   4. stage 8: a full week, reprint identical, nothing the child makes printed, every kind comes up
//   5. pages fit (headless Chrome, when there is one)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const SHE = /\b(he|she|him|her|his|hers)\b/i;
const UP = { pgrid: 8, sqr: 8, prime: 8, pow: 8, ihop: 8, utab: 8 };
const IDS = Object.keys(UP);

// ── 1. the block ──
console.log("\n1. The block");
const A = "  // NB_MP_BEYOND_START", B = "  // NB_MP_BEYOND_END\n";
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf("  // NB_MP_UP_END\n" + A) > 0, "one NB_MP_BEYOND block, right after NB_MP_UP_END");
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n).join("\n"); };
ok(head(blk).split("\n").length <= 6 && /2026-12-18/.test(head(blk)) && /math only went up to 3rd grade/.test(head(blk)) && /NOTES_notebook_hub_blocks\.md § NB_MP_BEYOND/.test(head(blk)), "its header: 6 lines or fewer, the dated ask, the notes pointer");
const code = blk.replace(/^\s*\/\/.*$/gm, "");
ok((code.match(/mpAddKind\(/g) || []).length === 6 && !/MP_KINDS|MP_CSS|MP_SIZES|mpRoom|mpWeek|<style/.test(code), "only six mpAddKind calls: the engine's table, CSS and room rule untouched");
ok(!FB.test(blk) && !NAMES.test(blk.replace(/Andrew's ask/, "")) && !SHE.test(code), "no Firebase or storage, no kid or family name, no guessed he / she");
ok(!/🔀/.test(blk), "no 🔀");
const classes = [...code.matchAll(/class="([^"]+)"/g)].map((m) => m[1]).join(" ").split(/\s+/);
ok(classes.every((c) => /^mp-/.test(c)), "every class it prints is the engine's own mp- class", classes);
ok(/^## NB_MP_BEYOND$/m.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "NOTES_notebook_hub_blocks.md has its § NB_MP_BEYOND");
// the app side is ONE line: the stage 8 strands gain the notebook's forms (nothing else in index.html changes)
const FX = require("./test_fixtures/mp_beyond_out.js"), CHAIN = require("./test_fixtures/control_chain.js");
ok(once(HTML, 'beyond:["say","make","place","explain","match","speed"], measure:["say","make","match"] };   // NB_MP_BEYOND'), "index.html: beyond and measure cards come in the notebook's forms (one line, marked NB_MP_BEYOND)");
const OUT = FX.out(HTML);
ok(OUT !== HTML && !/NB_MP_BEYOND/.test(OUT) && once(OUT, 'beyond:["say","match","speed"], measure:["say","match"] };\n') && OUT.length < HTML.length && FX.out(OUT) === OUT, "the fixture takes exactly that line back out (and leaves a tree without it alone)");
ok(CHAIN.files().indexOf("mp_beyond_out.js") >= 0, "the fixture is in the control chain");

// ── 2. the kinds ──
console.log("\n2. The kinds");
const SRCK = SRC.replace("  window.HoweNotebooks = {", "  window.__mp = { kinds: MP_KINDS.map(function (k) { return { id: k.id, form: k.form, strands: k.strands, stages: k.stages, tag: k.tag }; }), value: function (id, c) { return MP_KINDS.filter(function (k) { return k.id === id; })[0].value(c); } };\n  window.HoweNotebooks = {");
const ck = { window: {}, console }; vm.createContext(ck); vm.runInContext(SRCK, ck);
const KK = ck.window.__mp.kinds;
const kb = IDS.map((id) => KK.find((k) => k.id === id));
ok(kb.every(Boolean) && kb.every((k) => k.stages[0] === 8 && k.stages[1] === 99) && J(kb.map((k) => k.form)) === J(["show", "make", "explain", "make", "place", "make"]), "six kinds joined the table, all from stage 8, every form a notebook form", kb);
ok(J(kb.map((k) => k.strands[0])) === J(["fractions", "beyond", "beyond", "beyond", "beyond", "measure"]) && kb.every((k) => k.strands.length === 1), "strands: fractions (percents), beyond (squares, primes, powers, signs), measure (units)");
const V = (id, name, family) => J(ck.window.__mp.value(id, { name, family }));
ok(V("pgrid", "¾ as percent", "Halves & fourths") === J({ f: "¾", n: 3, d: 4 }) && V("pgrid", "³⁄₁₀ as percent", "Fifths & tenths") === J({ f: "³⁄₁₀", n: 3, d: 10 }) && V("pgrid", "¾ as decimal", "Halves & fourths") === "null" && V("pgrid", "⅛ as percent", "Eighths") === "null" && V("pgrid", "⅓ as percent", "Thirds & sixths") === "null",
  "pgrid: the “as percent” card of a fraction that fills whole small squares (no eighths, no thirds)");
ok(V("sqr", "6²", "Squares to 15²") === "6" && V("sqr", "1²", "Squares to 15²") === "null" && V("sqr", "10²", "Squares to 15²") === "null" && V("sqr", "√36", "Squares to 15²") === "null" && V("sqr", "6²", "Cubes to 5³") === "null", "sqr: 2² to 9² (the square fits the grid)");
ok(V("prime", "Prime? 15", "Prime or not?") === "15" && V("prime", "Prime? 13", "Prime or not?") === "13" && V("prime", "Prime? 91", "Prime or not?") === "91" && V("prime", "Prime? 1", "Prime or not?") === "null" && V("prime", "Prime? 2", "Prime or not?") === "null" && V("prime", "Prime? 15", "Squares to 15²") === "null",
  "prime: the primes from 5 and every look-alike (never 1, 2 or 3)");
ok(V("pow", "2⁵", "Powers of 10 & 2") === J({ p: "2⁵", b: 2, e: 5 }) && V("pow", "10⁴", "Powers of 10 & 2") === J({ p: "10⁴", b: 10, e: 4 }) && V("pow", "4³", "Cubes to 5³") === J({ p: "4³", b: 4, e: 3 }) && V("pow", "1³", "Cubes to 5³") === "null" && V("pow", "2⁷", "Powers of 10 & 2") === "null" && V("pow", "2¹⁰", "Powers of 10 & 2") === "null" && V("pow", "10⁻²", "Powers of 10 & 2") === "null" && V("pow", "∛27", "Cubes to 5³") === "null",
  "pow: cubes 2³–5³, 10³–10⁶, 2⁴–2⁶ (six boxes at most, no negative power)");
ok(V("ihop", "−3 + 7", "Integer signs") === J({ t: "−3 + 7", x: -3, op: "+", y: 7 }) && V("ihop", "8 + (−11)", "Integer signs") === J({ t: "8 + (−11)", x: 8, op: "+", y: -11 }) && V("ihop", "−6 − (−2)", "Integer signs") === J({ t: "−6 − (−2)", x: -6, op: "−", y: -2 })
  && V("ihop", "−7 + (−6)", "Integer signs") === "null" && V("ihop", "−4 × −5", "Integer signs") === "null" && V("ihop", "−12 ÷ 3", "Integer signs") === "null" && V("ihop", "−3 + 7", "Metric") === "null", "ihop: + and − of signed numbers that stay on the −10 to 10 line (no × ÷)");
ok(V("utab", "Inches in a foot", "Customary units") === J("Inches in a foot") && V("utab", "Grams in a kilogram", "Metric") === J("Grams in a kilogram") && V("utab", "Feet in a mile", "Customary units") === "null" && V("utab", "kilo- means", "Metric") === "null", "utab: “X in a Y” cards (not feet in a mile, not the prefixes)");

// the app side: ctx.mathPlay from the real starter unit at each stage (as test_nb_mp_bonds.js builds it)
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const WIRE = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END"));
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
  return { STARTER_UNITS, nbMathPlayCtx };`)(G);
const U = Wd.STARTER_UNITS.math_fluency_path();
G.unitStudies.math_fluency_path = U; U.enrolled = { sam: true };
const MPC = {};
for (let n = 1; n <= 8; n++) { U.kidStage = { sam: { stage: n } }; MPC[n] = Wd.nbMathPlayCtx("sam"); }
const reach = (st) => IDS.filter((id) => MPC[st].cards.some((c) => { const K = KK.find((k) => k.id === id); return K.strands.indexOf(c.strand) >= 0 && ck.window.__mp.value(id, c) != null; }));
ok(J(reach(8)) === J(IDS) && [1, 2, 3, 4, 5, 6, 7].every((n) => !reach(n).length), "the real cards: stage 8 reaches all six kinds, stages 1–7 none", [reach(7), reach(8)]);
const cnt = (id) => new Set(MPC[8].cards.filter((c) => KK.find((k) => k.id === id).strands.indexOf(c.strand) >= 0).map((c) => ck.window.__mp.value(id, c)).filter((v) => v != null).map(J)).size;
ok(J(IDS.map(cnt)) === J([11, 8, 23, 11, 9, 16]), "how many different asks the real stage 8 cards give: 11 percents, 8 squares, 23 primes, 11 powers, 9 signed sums, 16 unit tables", IDS.map(cnt));

// ── 3. byte for byte ──
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(SRC.replace(blk, ""));
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek);
const LOOKKEYS = Object.keys(NEW.themes);
const card = (subject, prompt, status, tier) => ({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 });
const ITEMS = [].concat(["A", "B", "C"].map((l) => card("Letters", l, "active", "monthly")), ["Circle", "Square"].map((s) => card("Shapes", s, "active", "graduated")), ["1", "2", "3", "4", "5"].map((n) => card("Numbers", n, "active", "monthly")));
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const DATES3 = { monday: "Nov 30", wednesday: "Dec 2", friday: "Dec 4" };
const ALL_ON = { nbLowercase: true, nbFindIt: true, nbTeens: true, nbShapesAhead: true, nbSkipNoSchoolDays: false };
const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: ITEMS, reviewCap: 2, extraPages: {},
  letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const KL = [[preK, {}], [kinder, {}]].concat(LOOKKEYS.map((k) => ["sam", { notebookTheme: k }]));
console.log("\n3. Byte for byte: not on the path, stages 1–7, school-age notebooks");
let same = 0; const diff = [];
const OTHER = [{}, { mathPlay: null }, { mathPlay: Object.assign({}, MPC[8], { on: false }) }].concat([1, 2, 3, 4, 5, 6, 7].map((n) => ({ mathPlay: MPC[n] })));
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => OTHER.forEach((m) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] } }, lk, lv, m));
  if (J(gen(NEW, kid, c)) === J(gen(OLD, kid, c))) same++; else diff.push(kid + "/" + (lk.notebookTheme || "own") + "/" + wk + "/" + (m.mathPlay ? "stage " + m.mathPlay.stage : "none"));
})))));
ok(!diff.length && same >= 300, "Pre-K and K (every look), both levels, two weeks, 5- and 3-day weeks; no unit, switch off, stages 1–7: " + same + " builds byte for byte", diff.slice(0, 4));
const SC = []; school.forEach((k) => SC.push(J(gen(NEW, k, ctxOf({ mathPlay: MPC[8] }))) === J(gen(OLD, k, ctxOf({ mathPlay: MPC[8] })))));
ok(SC.length >= 3 && SC.every(Boolean), "every school-age notebook unchanged with a stage 8 ctx (" + SC.length + " builds)");

// ── 4. stage 8 ──
console.log("\n4. Stage 8");
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const asksOf = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => {
  const words = /<span class="mp-words">(.*?)<\/span>(<span class="mp-tag">|<\/div>)/.exec(b)[1], work = b.slice(b.indexOf('<div class="mp-work"'));
  return { day: /<span class="mp-day">(\w+)<\/span>/.exec(b)[1], words, plain: words.replace(/<[^>]+>/g, ""), work, kind: /^ mp-(\w+)"/.exec(b)[1], say: (/data-nb-say="([^"]*)"/.exec(b) || [])[1] };
});
const keysOf = (gpg) => [...gpg.matchAll(/<span class="mp-key-d">(\w+)<\/span><div><span class="mp-key-a">(.*?)<\/span> <span class="mp-key-r">— (.*?)<\/span><\/div><span class="mp-key-w">(.*?)<\/span>/g)].map((m) => ({ d: m[1], a: m[2], g: m[3], w: m[4] }));
const svgText = (w) => [...w.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const nums = (s) => (String(s).replace(/<[^>]+>/g, " ").match(/\d+/g) || []).map(Number);
// what the child must produce never prints: the art holds only the given numbers / words, every box and grid is white
function checkAsk(a, k, fails) {
  if (!UP[a.kind]) return;
  const T = svgText(a.work), W = nums(a.words);
  if (/<(rect|circle|polygon)\b[^>]*style="fill:(?!#fff|none)[^"]*"/.test(a.work)) fails.push(a.kind + ": a filled box / part");
  if (a.kind === "pgrid") { const m = / = (\d+)%/.exec(k.g); if (!m || T.some((t) => /\d\d/.test(t)) || W.indexOf(+m[1]) >= 0 || J(T.slice(1)) !== J(["=", "%"])) fails.push("pgrid: the percent printed " + T); if ((a.work.match(/<line /g) || []).length !== 18) fails.push("pgrid: not a 10 × 10 grid"); }
  if (a.kind === "sqr") { const n = W[0], m = / = (\d+)\)/.exec(k.g); if (!m || +m[1] !== n * n || J(T) !== J([n + "²", "="]) || W.indexOf(n * n) >= 0) fails.push("sqr: printed " + T); }
  if (a.kind === "prime") { const n = W[0], yes = /^Yes: (\d+) rows of (\d+) /.exec(k.g), isP = n > 1 && ![2, 3, 5, 7].some((p) => p < n && n % p === 0);
    if (J(T) !== J(["yes", "no"])) fails.push("prime: art text " + T); if (isP ? !/^No: /.test(k.g) || !/is prime\./.test(k.g) : !yes || yes[1] * yes[2] !== n || +yes[1] > 7 || +yes[2] > 20) fails.push("prime: the guide for " + n + ": " + k.g); }
  if (a.kind === "pow") { const m = /^([\d ×]+) = ([\d,]+)\. /.exec(k.g), f = m && m[1].split(" × ").map(Number), boxes = (a.work.match(/<rect /g) || []).length;
    if (!m || f.reduce((x, y) => x * y, 1) !== +m[2].replace(/,/g, "") || boxes !== f.length + 1 || T.some((t) => /\d/.test(t))) fails.push("pow: " + k.g + " / " + T); }
  if (a.kind === "ihop") { const m = /^(−?\d+) ([+−]) \(?(−?\d+)\)? = (−?\d+): (\d+) hops? to the (right|left) from /.exec(k.g), num = (s) => +s.replace("−", "-");
    if (!m || (m[2] === "+" ? num(m[1]) + num(m[3]) : num(m[1]) - num(m[3])) !== num(m[4]) || (num(m[4]) > num(m[1])) !== (m[6] === "right") || +m[5] !== Math.abs(num(m[3]))) fails.push("ihop: the guide " + k.g);
    if (T.length !== 21 || T[0] !== "−10" || T[10] !== "0" || T[20] !== "10") fails.push("ihop: line labels " + T.length); }
  if (a.kind === "utab") { const m = /^([\d,]+), ([\d,]+), ([\d,]+), ([\d,]+)\. /.exec(k.g), f = m && +m[1].replace(/,/g, "");
    if (!m || [2, 3, 4].some((i) => +m[i].replace(/,/g, "") !== f * i) || J(T.filter((t) => /\d/.test(t))) !== J(["1", "2", "3", "4"]) || (a.work.match(/<rect /g) || []).length !== 8 || nums(a.words).length) fails.push("utab: " + k.g + " / " + T); }
  if (SHE.test(a.plain) || SHE.test(k.g)) fails.push(a.kind + ": he / she");
}
const bad = [], seen = {}; let n = 0; let EX = null;
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13", "week14", "week15", "week16", "week17"].forEach((wk) => [DATES5, DATES3].forEach((dt) => [false, true].forEach((tags) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: MPC[8] }, lk, lv, tags ? { nbPageTags: true } : {}));
  const r = gen(NEW, kid, c), r2 = gen(NEW, kid, c), pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play");
  const tag = (lk.notebookTheme || kid) + (lv.nbLevel ? " K" : "") + " " + wk + " " + Object.keys(dt).length + "d" + (tags ? " tablet" : ""), fails = [];
  n++;
  if (!pg || !gpg) { bad.push(tag + ": no page"); return; }
  if (J(r) !== J(r2)) fails.push("reprint differs");
  const As = asksOf(pg), Ks = keysOf(gpg), k = Object.keys(dt).length;
  if (As.length !== k || Ks.length !== k) fails.push(As.length + " asks for " + k + " days");
  if (Ks.filter((x) => x.w === "this stage").length !== k - Math.round(k * 2 / 5)) fails.push("this stage: not " + (k - Math.round(k * 2 / 5)) + " of " + k);
  As.forEach((a, i) => { if (UP[a.kind]) { seen[a.kind] = 1; if (Ks[i].w !== "this stage") fails.push(a.kind + " is " + Ks[i].w); } checkAsk(a, Ks[i], fails);
    if (tags ? !(a.say && a.say.indexOf(a.day + ". ") === 0) : a.say !== undefined) fails.push("🔊 words"); });
  const ids = As.map((a) => a.kind + "|" + a.plain);
  if (new Set(ids).size !== ids.length) fails.push("an ask twice");
  const cur = As.filter((a, i) => Ks[i].w === "this stage").map((a) => a.kind);
  if (new Set(cur).size !== cur.length) fails.push("a kind twice among this stage's asks: " + cur);
  if (fails.length) bad.push(tag + ": " + fails.join("; "));
  if (k === 5 && !tags && !lv.nbLevel && kid === preK && !EX) EX = As.map((a, i) => a.day.slice(0, 3) + " " + a.kind + ": " + a.plain + " [" + Ks[i].w + "]");
})))));
ok(!bad.length && n >= 300, n + " builds at stage 8 (every look, both levels, 6 weeks, 5- and 3-day, paper and tablet): this stage's asks + look-backs, reprint identical, nothing the child makes printed, no kind twice", bad.slice(0, 4));
console.log("    a stage 8 week:\n      " + EX.join("\n      "));
const first = {}; for (let w = 12; w <= 51; w++) { const r = gen(NEW, preK, ctxOf({ weekNum: "week" + w, mathPlay: MPC[8] })), gp = keysOf(pageOf(r.parent, "Grown-Up Guide — Math Play")), fl = [];
  asksOf(pageOf(r.student, "Math Play — Week")).forEach((a, i) => { if (first[a.kind] === undefined) first[a.kind] = w; checkAsk(a, gp[i], fl); }); if (fl.length) bad.push("week" + w + ": " + fl.join("; ")); }
ok(!bad.length && IDS.concat(["fshade", "fline"]).every((id) => first[id] !== undefined), "over a school year (40 weeks, one kid) every new kind comes up, and the two fraction kinds still do", first);

// ── 5. pages fit ──
console.log("\n5. Pages fit (headless Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  [8].forEach((st) => KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13", "week14"].forEach((wk) => {
    const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, mathPlay: MPC[st], kidName: lv.nbLevel ? "Maximiliana" : "Sam" }, lk, lv)));
    docs.push({ name: "stage " + st + " · " + (lk.notebookTheme || kid) + (lv.nbLevel ? " · K" : "") + " · " + wk, html: pageOnly(r.student, "Math Play — Week") });
    docs.push({ name: "stage " + st + " guide · " + (lk.notebookTheme || kid) + " · " + wk, html: pageOnly(r.parent, "Grown-Up Guide — Math Play") });
  }))));
  function pageOnly(doc, label) { const pg = pageOf(doc, label); return doc.slice(0, doc.indexOf("<body") ) + "<body>" + pg + "</body></html>"; }
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.p-sec,.p-sec-b,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));});" +
    "out.push({w:worst,two:Array.from(pg.querySelectorAll('.mp-ask')).filter(function(a){return a.querySelector('.mp-words').getBoundingClientRect().height>32;}).map(function(a){return a.className.split(' ').pop();})});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mp-beyond-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(docs.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
    "(async function(){var res=[];for(var h of D){var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=h;});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push(M(d));f.remove();}document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})()" +
    ".catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e)})+'ENDRESULT';});</script>");
  let dom = "";
  try { dom = cp.execFileSync(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files", "--virtual-time-budget=600000", "--dump-dom", "file://" + path.join(dir, "m.html")],
    { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024, timeout: 400000 }).toString(); }
  catch (e) { dom = String((e && e.stdout) || ""); if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("  Chrome page measurement — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 120)); return; } }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom); let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page measurement ran", res && res.error); return; }
  const over = [], two = []; let pages = 0, worst = -1e9;
  docs.forEach((d, i) => res[i].forEach((v) => { pages++; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " +" + v.w + "px"); v.two.forEach((k) => { if (UP[k]) two.push(d.name + " " + k); }); }));
  console.log("  measured " + pages + " pages; worst " + worst + "px");
  ok(!over.length && pages >= 40, "every Math play page and guide at stage 8 fits, 0 px over, every ask's words and art inside its box and its height class", over.slice(0, 6));
  ok(!two.length, "every new ask's words take one line", two.slice(0, 6));
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

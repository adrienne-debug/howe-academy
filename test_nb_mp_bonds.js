// 🔗 Number bonds on the weekly "Math play" page — notebooks.js NB_MP_BONDS (number sense slice 9, notebook half;
// PLAN_number_sense_2026-11-25.md §6b row 9). Her words 2026-12-01: "start these New Pre-K pages and decks: … number bonds …".
// Three ask kinds through the engine's mpAddKind (NB_MATHPLAY): bond (whole given, two empty parts), bondcolor (a frame coloured in
// two colours, the parts written), bondpart (one part as dots, the other empty). Made-up kids only.
// Run: node test_nb_mp_bonds.js   (NO_CHROME=1 skips the page-fit measurement)
//   1. the block: one, after the engine, short dated header, only mpAddKind, no CSS, no Firebase, no names, no NS reader
//   2. the kinds: registered, their forms, the values they take from the stage 5 "Number partners" cards (no teens: no such card)
//   3. byte for byte: kids not on the path, stages 1–4, school-age notebooks — the same as this notebooks.js minus the block
//   4. stage 5: three bonds asks + two look-backs, a reprint the same, nothing the child makes printed, the guide's lines
//   5. stage 6: the bonds come back as look-backs
//   6. pages fit (headless Google Chrome): 0 px over in every Pre-K look, every ask's art inside its box and its height class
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
const BONDS = ["bond", "bondcolor", "bondpart"];

// ── 1. the block ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n1. The block");
const A = "  // NB_MP_BONDS_START", B = "  // NB_MP_BONDS_END\n";
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf(A) > SRC.indexOf("  // NB_MATHPLAY_END\n") && SRC.indexOf(A) < SRC.indexOf("  function generateLincoln(") , "one NB_MP_BONDS block in notebooks.js, after the engine's NB_MATHPLAY_END");
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n).join("\n"); };
ok(head(blk).split("\n").length <= 6 && /2026-12-01/.test(head(blk)) && /number bonds/.test(head(blk)) && /NOTES_notebook_hub_blocks\.md § NB_MP_BONDS/.test(head(blk)), "its header: 6 lines or fewer, her dated words, the notes pointer");
const code = blk.replace(/^\s*\/\/.*$/gm, "");
ok((code.match(/mpAddKind\(/g) || []).length === 3 && !/MP_KINDS|MP_CSS|MP_SIZES|mpRoom|mpWeek|<style/.test(code), "only three mpAddKind calls: the engine's table, CSS and room rule untouched (styles inline, so no other page's CSS changes)");
ok(!FB.test(blk) && !NAMES.test(blk) && !SHE.test(code), "no Firebase or storage, no family or kid name, no guessed he / she");
ok(!/nsKidArea|NSSOURCE/.test(SRC), "notebooks.js still has no one-source reader (test_ns_one_source's rule)");
const classes = [...code.matchAll(/class="([^"]+)"/g)].map((m) => m[1]).join(" ").split(/\s+/);
ok(classes.every((c) => /^mp-/.test(c)), "every class it prints is an mp- class (the engine's own, or mp-given for the printed dots)", classes);

// ── 2. the kinds ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n2. The kinds");
const SRCK = SRC.replace("  window.HoweNotebooks = {", "  window.__mp = { kinds: MP_KINDS.map(function (k) { return { id: k.id, form: k.form, strands: k.strands, stages: k.stages, tag: k.tag }; }), value: function (id, c) { return MP_KINDS.filter(function (k) { return k.id === id; })[0].value(c); } };\n  window.HoweNotebooks = {");
const ck = { window: {}, console }; vm.createContext(ck); vm.runInContext(SRCK, ck);
const KK = ck.window.__mp.kinds;
const kb = BONDS.map((id) => KK.find((k) => k.id === id));
ok(kb.every(Boolean) && J(kb.map((k) => k.form)) === J(["explain", "show", "make"]) && kb.every((k) => J(k.strands) === J(["partwhole"]) && J(k.stages) === J([5, 99]) && k.tag === "🔗 Bonds"),
  "bond (explain), bondcolor (show), bondpart (make) joined the table: strand partwhole, stage 5 on, tag “🔗 Bonds”", kb);
const V = (id, name) => J(ck.window.__mp.value(id, { name }));
ok(V("bond", "3 and ? make 5") === "5" && V("bond", "7 and ? make 10") === "10" && V("bond", "4 + ? = 10") === "10" && V("bondcolor", "1 and ? make 5") === "5",
  "the open kinds take the card's whole (5 or 10)");
ok(V("bondpart", "3 and ? make 5") === J({ p: 3, w: 5 }) && V("bondpart", "4 + ? = 10") === J({ p: 4, w: 10 }) && V("bondpart", "4 and ? make 10") === V("bondpart", "4 + ? = 10"),
  "bondpart takes the part and the whole; “4 and ? make 10” and “4 + ? = 10” are the same ask (never twice on a page)");
ok(["10 + 4", "4 and ? make 14", "1 more than 4", "7", "seven", "0 and ? make 5", "5 and ? make 5", "Which is bigger: 3 or 7?"].every((n) => BONDS.every((id) => V(id, n) === "null")),
  "no teen (no 10-and-some part-whole card exists; “10 + 4” is a Tens and ones card), no other card, no zero or whole part");

// the app side, as test_nb_mathplay.js builds it: ctx.mathPlay from the real starter unit at each stage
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
G.unitStudies.math_fluency_path = U; U.enrolled = { sam: true }; U.kidStage = { sam: { stage: 1 } };
const MPC = {};
for (let n = 1; n <= 8; n++) { U.kidStage.sam = { stage: n }; MPC[n] = Wd.nbMathPlayCtx("sam"); }
const pw5 = MPC[5].cards.filter((c) => c.strand === "partwhole");
ok(pw5.length === 22 && pw5.every((c) => c.stage === 5) && J([...new Set(pw5.map((c) => c.family))]) === J(["Make 5", "Make 10", "Partners of 10"]),
  "the real stage 5 cards: 22 part-whole cards (Make 5, Make 10, Partners of 10), every one stage 5", pw5.map((c) => c.name));
ok(pw5.every((c) => BONDS.every((id) => V(id, c.name) !== "null")) && J([...new Set(pw5.map((c) => V("bond", c.name)))]) === J(["5", "10"]),
  "every one of them gives each kind a value; the wholes are 5 and 10");
ok([1, 2, 3, 4].every((n) => !MPC[n].cards.some((c) => c.strand === "partwhole")), "stages 1–4 hold no part-whole card (so no bonds ask can reach them)");

// ── 3. byte for byte ────────────────────────────────────────────────────────────────────────────────────────────────
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const BASE = SRC.replace(blk, "");
const NEW = load(SRC), OLD = load(BASE);
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek);
const LOOKKEYS = Object.keys(NEW.themes);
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
console.log("\n3. Byte for byte: not on the path, stages 1–4, school-age notebooks");
let same = 0; const diff = [];
const OTHER = [{}, { mathPlay: null }, { mathPlay: Object.assign({}, MPC[5], { on: false }) }, { mathPlay: MPC[1] }, { mathPlay: MPC[2] }, { mathPlay: MPC[3] }, { mathPlay: MPC[4] }];
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => OTHER.forEach((m) => [false, true].forEach((tags) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] } }, lk, lv, m, tags ? { nbPageTags: true } : {}));
  if (J(gen(NEW, kid, c)) === J(gen(OLD, kid, c))) same++; else diff.push(kid + "/" + (lk.notebookTheme || "own") + "/" + wk + "/" + (m.mathPlay ? "stage " + m.mathPlay.stage + (m.mathPlay.on ? "" : " off") : "none"));
}))))));
ok(!diff.length && same >= 500, "Pre-K and K (own looks + " + LOOKKEYS.length + " looks), both levels, two weeks, 5- and 3-day weeks, paper and tablet; no unit, switch off, stages 1–4: " + same + " builds byte for byte", diff.slice(0, 4));
const SC = []; school.forEach((k) => [{}, { mathPlay: MPC[5] }, { mathPlay: MPC[6] }].forEach((m) => SC.push(J(gen(NEW, k, ctxOf(m))) === J(gen(OLD, k, ctxOf(m))))));
ok(SC.length >= 9 && SC.every(Boolean), "every school-age notebook unchanged, even with a stage 5 / 6 ctx (" + SC.length + " builds)");

// ── 4. stage 5 ──────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n4. Stage 5: three bonds asks and two look-backs");
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const asksOf = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => {
  const words = /<span class="mp-words">(.*?)<\/span>(<span class="mp-tag">|<\/div>)/.exec(b)[1], work = b.slice(b.indexOf('<div class="mp-work"'));
  return { day: /<span class="mp-day">(\w+)<\/span>/.exec(b)[1], words, plain: words.replace(/<[^>]+>/g, ""), work, kind: /^ mp-(\w+)"/.exec(b)[1], say: (/data-nb-say="([^"]*)"/.exec(b) || [])[1] };
});
const keysOf = (gpg) => [...gpg.matchAll(/<span class="mp-key-d">(\w+)<\/span><div><span class="mp-key-a">(.*?)<\/span> <span class="mp-key-r">— (.*?)<\/span><\/div><span class="mp-key-w">(.*?)<\/span>/g)].map((m) => ({ d: m[1], a: m[2], g: m[3], w: m[4] }));
const nums = (s) => (String(s).replace(/<[^>]+>/g, " ").match(/\d+/g) || []).map(Number);
const svgText = (w) => [...w.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
const given = (w) => (w.match(/<circle class="mp-given"/g) || []).length;
// the child's own spots: the bond's part circles (r="34") and the write-in boxes — none may hold a printed mark
const filledSpots = (w) => (w.match(/<(circle|rect)\b(?![^>]*class="mp-given")[^>]*style="fill:(?!#fff)[^"]*"[^>]*>/g) || []).filter((t) => !/r="25"/.test(t));
// one ask's check: what it prints, and that nothing the child makes is on the page
function checkAsk(a, k, fails) {
  if (BONDS.indexOf(a.kind) < 0) return;
  const w = nums(a.words)[0], g = k.g;
  if (!(w === 5 || w === 10)) fails.push(a.kind + ": whole " + w);
  if (nums(a.words).some((n) => n !== w) || nums(a.say || "").some((n) => n !== w)) fails.push(a.kind + ": a number other than the whole in the words");
  if (svgText(a.work).some((t) => t !== String(w) && !/^(and)$/.test(t))) fails.push(a.kind + ": art text " + svgText(a.work));
  if (filledSpots(a.work).length) fails.push(a.kind + ": a part, box or frame cell already filled");
  if (a.kind === "bond") {
    if (given(a.work) || J(svgText(a.work)) !== J([String(w)])) fails.push("bond: a part printed");
    if (g !== "Any two parts that make " + w + " are right, written or drawn as dots. Did they find a different way from last time?") fails.push("bond guide: " + g);
  }
  if (a.kind === "bondcolor") {
    if (given(a.work) || /<circle(?![^>]*r="9")/.test(a.work.replace(/<svg[\s\S]*?<\/svg>/, ""))) fails.push("bondcolor: dots in the frame");
    if (J(svgText(a.work)) !== J(["and"]) || !new RegExp('<svg class="mp-svg" width="226" height="' + (w === 5 ? 50 : 94) + '"').test(a.work)) fails.push("bondcolor: art (a " + (w === 5 ? "five" : "ten") + "-frame)");
    if (!/^Any two parts that make (5|10) are right when every box is colored and each number matches its color\. Did they find a different way from last time\?$/.test(g)) fails.push("bondcolor guide: " + g);
  }
  if (a.kind === "bondpart") {
    const p = given(a.work), m = /^The other part is (\d+) \((\d+) and (\d+) make (\d+)\)\. Did they count the (\d+) dots? first, then count on to (\d+)\?$/.exec(g);
    if (!(p >= 1 && p < w) || !m || +m[1] !== w - p || +m[2] !== p || +m[4] !== w || +m[5] !== p) fails.push("bondpart: " + p + " dots, guide " + g);
    if (nums(a.words).indexOf(w - p) >= 0 && w - p !== w) fails.push("bondpart: the answer printed");
  }
}
const PAGES = {}; let n5 = 0; const bad5 = [];
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13", "week14", "week15"].forEach((wk) => [DATES5, DATES3, { tuesday: "Dec 1" }].forEach((dt) => [false, true].forEach((tags) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: MPC[5] }, lk, lv, tags ? { nbPageTags: true } : {}));
  const r = gen(NEW, kid, c), r2 = gen(NEW, kid, c), pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play");
  const tag = (lk.notebookTheme || kid) + (lv.nbLevel ? " K" : "") + " " + wk + " " + Object.keys(dt).length + "d" + (tags ? " tablet" : ""), fails = [];
  n5++;
  if (!pg || !gpg) { bad5.push(tag + ": no page"); return; }
  if (J(r) !== J(r2)) fails.push("reprint differs");
  const As = asksOf(pg), Ks = keysOf(gpg), k = Object.keys(dt).length;
  if (As.length !== k || Ks.length !== k) fails.push(As.length + " asks for " + k + " days");
  const cur = Ks.filter((x) => x.w === "this stage").length, rev = k - cur, want = Math.round(k * 2 / 5);
  if (cur !== k - want || rev !== want) fails.push("not three and two: " + cur + "+" + rev);
  As.forEach((a, i) => {
    const isB = BONDS.indexOf(a.kind) >= 0;
    if (isB !== (Ks[i].w === "this stage")) fails.push(a.kind + " is " + Ks[i].w);
    if (tags ? !(a.say && a.say.indexOf(a.day + ". ") === 0) : a.say !== undefined) fails.push("🔊 words wrong for " + (tags ? "tablet" : "paper"));
    checkAsk(a, Ks[i], fails);
  });
  const ids = As.map((a, i) => a.kind + "|" + nums(a.words).join(",") + "|" + given(a.work));
  if (new Set(ids).size !== ids.length) fails.push("an ask twice");
  if (k === 5 && new Set(As.filter((a) => BONDS.indexOf(a.kind) >= 0).map((a) => a.kind)).size !== 3) fails.push("not one of each bonds kind: " + As.map((a) => a.kind));
  if (fails.length) bad5.push(tag + ": " + fails.join("; "));
  if (k === 5 && !tags && !lv.nbLevel) PAGES[(lk.notebookTheme || kid) + "/" + wk] = { As, Ks };
})))));
ok(!bad5.length && n5 >= 300, n5 + " stage-5 builds (" + KL.length + " looks, both levels, 4 weeks, 5-, 3- and 1-day weeks, paper and tablet): 3 bonds asks + 2 look-backs (one of each bonds kind in a full week), reprint identical, nothing the child makes printed, the guide's lines", bad5.slice(0, 4));
const p12 = PAGES[preK + "/week12"];
console.log("    e.g. " + p12.As.map((a, i) => a.day.slice(0, 3) + " " + a.kind + ": " + a.plain + " [" + p12.Ks[i].w + "]").join("\n         "));
const seen = {}; Object.values(PAGES).forEach((P) => P.As.forEach((a) => { if (BONDS.indexOf(a.kind) >= 0) seen[a.kind + nums(a.words)[0]] = 1; }));
ok(["bond5", "bond10", "bondcolor5", "bondcolor10"].every((x) => seen[x]), "over the weeks and looks both wholes come up for the open kinds (five-frame and ten-frame)", Object.keys(seen));
const bp = []; Object.values(PAGES).forEach((P) => P.As.forEach((a) => { if (a.kind === "bondpart") bp.push(a.work.indexOf('class="mp-given"') < a.work.indexOf('cx="184"') ? "L" : "R"); }));
ok(bp.indexOf("L") >= 0 && bp.indexOf("R") >= 0, "bondpart's dots sit on either side (a seeded pick, the same on a reprint)", bp);
ok(J(gen(NEW, preK, ctxOf({ mathPlay: MPC[5] }))) !== J(gen(OLD, preK, ctxOf({ mathPlay: MPC[5] }))) && /All 5 look back/.test(pageOf(gen(OLD, preK, ctxOf({ mathPlay: MPC[5] })).parent, "Grown-Up Guide — Math Play")),
  "without the block, the same stage-5 kid got five look-backs (the hand-over note's “until a part-whole kind registers”)");

// ── 5. stage 6 ──────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n5. Stage 6: the bonds look back");
const bad6 = []; let b6 = 0;
KL.forEach(([kid, lk]) => ["week12", "week13", "week14"].forEach((wk) => {
  const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, mathPlay: MPC[6] }, lk))), As = asksOf(pageOf(r.student, "Math Play — Week")), Ks = keysOf(pageOf(r.parent, "Grown-Up Guide — Math Play")), fails = [];
  As.forEach((a, i) => { if (BONDS.indexOf(a.kind) >= 0) { b6++; if (Ks[i].w !== "look back · stage 5") fails.push(a.kind + " " + Ks[i].w); checkAsk(a, Ks[i], fails); } });
  if (As.length !== 5) fails.push(As.length + " asks");
  if (fails.length) bad6.push((lk.notebookTheme || kid) + " " + wk + ": " + fails.join("; "));
}));
ok(!bad6.length && b6 >= KL.length, "stage 6 (+ − facts, no Math play kind yet): five look-backs, " + b6 + " of them bonds asks marked “look back · stage 5”, with the same rules", bad6.slice(0, 4));

// ── 6. pages fit ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n6. Pages fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  // the tallest week the bonds allow: only part-whole cards held (every held numeral tagged as nothing a kind uses) → five bonds asks
  const allBonds = Object.assign({}, MPC[5], { cards: MPC[5].cards.map((c) => c.strand === "partwhole" ? c : Object.assign({}, c, { strand: "none" })) });
  [5, 6].forEach((st) => KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => [DATES5, DATES3].forEach((dt) => ["week12", "week13"].forEach((wk) => {
    if (dt === DATES3 && (lv.nbLevel || wk === "week13")) return;
    const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: MPC[st], kidName: lv.nbLevel ? "Maximiliana" : "Sam" }, lk, lv)));
    const nm = "stage " + st + " · " + (lk.notebookTheme || kid) + (lv.nbLevel ? " · K level" : "") + " · " + wk + " · " + Object.keys(dt).length + "d";
    docs.push({ name: nm + " page", html: r.student }); docs.push({ name: nm + " guide", html: r.parent });
  })))));
  KL.forEach(([kid, lk]) => ["week12", "week13"].forEach((wk) => { const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, mathPlay: allBonds }, lk))); docs.push({ name: "five bonds asks · " + (lk.notebookTheme || kid) + " " + wk, html: r.student, tall: true }); }));
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2),Math.round(ar.left-r.left+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));});" +
    "out.push({w:worst,mp:Array.from(pg.querySelectorAll('.mp-ask')).map(function(a){return a.className.split(' ').pop();}),wh:Array.from(pg.querySelectorAll('.mp-ask')).map(function(a){var x=a.querySelector('.mp-words');return Math.round(x.getBoundingClientRect().height);})});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mp-bonds-"));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script>var D=' + JSON.stringify(docs.map((d) => d.html)).replace(/</g, "\\u003c") + ",M=" + M + ";" +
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
  const over = [], twoLines = []; let pages = 0, bondPages = 0, worst = -1e9, tallBonds = 0, tallDocs = 0;
  docs.forEach((d, i) => { res[i].forEach((v, p) => { pages++; const nb = v.mp.filter((k) => /^mp-bond/.test(k)).length; if (nb) bondPages++; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " page " + p + " +" + v.w + "px");
    if (d.tall && v.mp.length) { tallDocs++; if (nb === v.mp.length && nb >= 4) tallBonds++; }
    v.mp.forEach((k, j) => { if (/^mp-bond/.test(k) && v.wh[j] > 32) twoLines.push(d.name + " " + k + " " + v.wh[j] + "px"); }); }); });
  console.log("  measured " + docs.length + " documents, " + pages + " pages (" + bondPages + " with bonds asks); worst " + worst + "px");
  ok(!over.length && pages > 300 && bondPages >= KL.length * 6, "every page and guide fits, 0 px over, every bonds ask's words and art inside its box and no taller than its height class (stages 5 and 6; every look; Pre-K and K levels; a long name; 5- and 3-day weeks)", over.slice(0, 6).join(" | "));
  ok(!twoLines.length, "every bonds ask's words take one line, whatever the day (the engine keeps only 20 px spare for a two-line ask)", twoLines.slice(0, 4));
  ok(tallDocs === KL.length * 2 && tallBonds === tallDocs, "the tallest bonds-only week (every ask a bonds ask; the room rule decides how many “l” asks) fits in every look", tallBonds + " of " + tallDocs);
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

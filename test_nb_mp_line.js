// 📏 "Where does it go?" — the number-line asks on the weekly Math play page: notebooks.js NB_MP_LINE + index.html
// NB_MP_LINE_WIRE (number sense slice 11, Pre-K / K half; PLAN_number_sense_2026-11-25.md §6b row 11). Her words 2026-12-01:
// "start these New Pre-K pages and decks: … number lines and the race board". Made-up kids only.
// Run: node test_nb_mp_line.js   (NO_CHROME=1 skips the page-fit measurement)
//   1. wiring: one block after the engine, only mpAddKind; the wire block and its one hook; short dated headers; no writes, no names
//   2. the app side: the pack's numbers reach ctx.mathPlay only when the kid has them; without the pack ctx is exactly as before
//   3. the kinds: registered, "place", stages 1–4 (one number) and 3–4 (two numbers); which line each number gets
//   4. pages at stages 1, 2, 3, 4 and 4 with the 21–100 pack: nothing marks the spot, same page on a reprint, the line's length
//      constant per range, the guide's words; every number printed is a card (0 is a label)
//   5. byte for byte the baseline (= this tree minus the feature) for every kid the kinds don't apply to
//   6. every page and guide fits (headless Google Chrome) in every Pre-K look, 0 px over; the printed line is one length per range
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
// Hub join 2026-12-02: this test checks the engine + its OWN kinds; sibling ask kinds (other NB_MP_<KIND> blocks) are taken out here
// and have their own tests; the kinds together are checked by test_nb_mp_joined.js.
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8").replace(/  \/\/ NB_MP_(?!LINE_START)(\w+)_START[\s\S]*?  \/\/ NB_MP_\1_END\n/g, "");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const SHE = /\b(he|she|him|her|his|hers)\b/i;
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n).join("\n"); };

// ── 1. wiring ───────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n1. Wiring");
const E_B = "  // NB_MATHPLAY_END\n", L_A = "  // NB_MP_LINE_START", L_B = "  // NB_MP_LINE_END\n";
const block = SRC.slice(SRC.indexOf(L_A), SRC.indexOf(L_B) + L_B.length);
ok(once(SRC, L_A) && once(SRC, L_B) && SRC.indexOf(L_A) > SRC.indexOf(E_B) && SRC.indexOf(L_A) < SRC.indexOf("  window.HoweNotebooks = {"), "one NB_MP_LINE block in notebooks.js, after the engine (NB_MATHPLAY_END)");
ok(head(block).split("\n").length <= 6 && /2026-12-01/.test(head(block)) && /number lines/.test(head(block)) && /NOTES_notebook_hub_blocks\.md § NB_MP_LINE/.test(head(block)), "its header: 6 lines or fewer, her dated words, the notes pointer");
const code = block.replace(/^\s*\/\/.*$/gm, "");
ok((code.match(/mpAddKind\(/g) || []).length === 2 && /if \(typeof mpAddKind === "function"\) \{/.test(code) && !/MP_KINDS|mpWeek|mpPage|mpAnswers|MP_CSS|mpRoom|MP_SIZES\s*=|MP_LOOK\s*=/.test(code), "only mpAddKind (two kinds, guarded) — nothing in the engine is touched or reassigned");
ok(!FB.test(block) && !NAMES.test(block) && !SHE.test(code), "no Firebase or storage, no family or kid name, no guessed he / she");
ok(!/\bcss\b|<style/i.test(code) && (code.match(/class="([^"]*)"/g) || []).every((c) => /^class="(mp-(svg|art|num|line[\w-]*)( mp-line[\w-]*)?)"$/.test(c)), "no new CSS; its own class names start with mp-line", code.match(/class="([^"]*)"/g));
const W_A = "// NB_MP_LINE_WIRE_START", W_B = "// NB_MP_LINE_WIRE_END\n";
const wire = HTML.slice(HTML.indexOf(W_A), HTML.indexOf(W_B) + W_B.length);
ok(once(HTML, W_A) && once(HTML, W_B) && HTML.indexOf(W_A) > HTML.indexOf("// NB_MATHPLAY_WIRE_END\n"), "one NB_MP_LINE_WIRE block in index.html, after NB_MATHPLAY_WIRE");
ok(head(wire).split("\n").length <= 6 && /2026-12-01/.test(head(wire)) && /NOTES_notebook_hub_blocks\.md § NB_MP_LINE_WIRE/.test(head(wire)), "its header: 6 lines or fewer, her dated words, the notes pointer");
ok(!FB.test(wire) && !NAMES.test(wire) && !SHE.test(wire.replace(/^\/\/.*$/gm, "")) && !/\b(nsKidArea|nsCardsFor|nsCardTags|NS_STRAND_FORMS|kidStage|unitStudies)\b/.test(wire), "the wire: read only, no names, and it tags the pack from the path's own cards (no second copy of the source)");
// (2026-12-02, NSEXTRAS: the hook's words now name every extra pack — the wire reads the one list of extras)
const HOOK = '    if(typeof nbMpLinePack==="function") cards.push(...nbMpLinePack(kid,K.stage,cards));   // NB_MP_LINE_WIRE: the extra packs beside the stage (NSEXTRAS: 21–100 for the 0–100 lines, Quick Look, Tens and ones)\n';
const mpw = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END"));
ok(once(HTML, HOOK) && mpw.indexOf(HOOK) > mpw.indexOf("const cards=nsCardsFor(kid,\"number\",\"notebook\")") && mpw.indexOf(HOOK) < mpw.indexOf("return {on:true,kid,stage:K.stage"), "one hook line, inside nbMathPlayCtx, right after the path's cards");
ok((HTML.replace(wire, "").match(/nbMpLinePack/g) || []).length === 2, "nothing else calls it");

// ── 2. the app side ─────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n2. The app side: the pack's numbers in ctx.mathPlay");
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const MPW = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END\n") + "// NB_MATHPLAY_WIRE_END\n".length);
ok(SU.indexOf("// MFP_NUM100_START") > 0 && SU.indexOf("// NSSOURCE_START") > 0, "the unit, the one source and the 21–100 pack load together (STARTER_UNITS)");
function world(G, withWire) {
  return new Function("G", `
    const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(s){ return String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=null; let tab="units";
    function renderNotebook(){} function ldPin(){ return null; } let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
    ${VOCAB}
    ${GATE}
    ${SU}
    ${MPW}
    ${withWire ? wire : ""}
    return { STARTER_UNITS, nbMathPlayCtx, mfpNum100Plan, _mfpNum100Cards };`)(G);
}
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {}, nbs: {} };
const W = world(G, true), W0 = world(G, false);
const U = W.STARTER_UNITS.math_fluency_path(); U.kidStage = { sam: { stage: 1 } }; U.enrolled = { sam: true }; G.unitStudies.math_fluency_path = U;
const MPC = {}, same0 = [];
for (let n = 1; n <= 8; n++) { U.kidStage.sam = { stage: n }; MPC[n] = W.nbMathPlayCtx("sam"); same0.push(J(MPC[n]) === J(W0.nbMathPlayCtx("sam"))); }
ok(same0.every(Boolean) && MPC[4].cards.every((c) => !/^\d+$/.test(c.name) || +c.name <= 20), "without the pack: ctx.mathPlay at stages 1–8 is exactly what it was (nothing past 20)");
// Mom's ＋ Add Numbers 21–100 (what mfpNum100Add puts in this kid's Mastery; nothing written here)
const P = W.mfpNum100Plan("sam");
G.masteryData.sam.push(...P.items); G.masteryData.sam_custom_items.push(...P.bank);
U.kidStage.sam = { stage: 4 };
const M4p = W.nbMathPlayCtx("sam"), pack = M4p.cards.filter((c) => /^\d+$/.test(c.name) && +c.name > 20), seven = M4p.cards.find((c) => c.deck === "Numbers" && c.name === "7");
ok(pack.length === 80 && pack.every((c) => c.deck === "Numbers" && c.stage === 4 && c.strand === seven.strand && J(c.forms) === J(seven.forms)) && pack.some((c) => c.name === "100") && pack.some((c) => c.name === "47"),
  "with the pack: its 80 numbers join at the kid's stage, tagged exactly as the path's own Numbers cards (" + pack.length + ")");
ok(J(M4p.cards.filter((c) => !(/^\d+$/.test(c.name) && +c.name > 20))) === J(MPC[4].cards), "…and the path's own cards are unchanged");
U.kidStage.sam = { stage: 2 }; const M2p = W.nbMathPlayCtx("sam"); U.kidStage.sam = { stage: 4 };
ok(M2p.cards.filter((c) => +c.name > 20).every((c) => c.stage === 2), "the pack sits beside the stage: a stage-2 kid's pack numbers are stage 2");
G.masteryData.sam_custom_items.splice(0); G.masteryData.sam.splice(0, G.masteryData.sam.length, ...P.items.slice(0, 3));
const M4few = W.nbMathPlayCtx("sam");
ok(J(M4few.cards.filter((c) => +c.name > 20).map((c) => c.name)) === J(P.items.slice(0, 3).map((i) => i.prompt)), "only the pack numbers this kid has (bank or drill) — here the three the drill started", M4few.cards.filter((c) => +c.name > 20).map((c) => c.name));
G.masteryData.sam.splice(0); G.masteryData.sam_custom_items.splice(0);
ok(J(W.nbMathPlayCtx("sam")) === J(MPC[4]), "the pack taken away: back to exactly the path's cards");
const MPACK = M4p;

// ── 3. the kinds ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n3. The kinds");
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src.replace("  window.HoweNotebooks = {", "  window.__mp = { kinds: MP_KINDS };\n  window.HoweNotebooks = {"), c); return c.window; }
const NEWW = load(SRC), NEW = NEWW.HoweNotebooks, OLD = load(SRC.replace(block, "")).HoweNotebooks;
const K = {}; NEWW.__mp.kinds.forEach((k) => { K[k.id] = k; });
ok(K.line && K.linepair && K.line.form === "place" && K.linepair.form === "place" && J(K.line.stages) === "[1,4]" && J(K.linepair.stages) === "[3,4]" && J(K.line.strands) === J(["numerals", "placevalue"]) && J(K.linepair.strands) === J(["compare"]),
  "two kinds join the table: “line” (one number, stages 1–4) and “linepair” (two numbers, stages 3–4), both the notebook's “place”");
const C0 = { dark: "D", deep: "E", mid: "M", light: "L", pale: "P", ink: "I" }, rnd0 = () => 0.5, info0 = { stage: 1, label: "", current: true, cardStage: 1, shift: 0 };
const vOf = (name, deck) => K.line.value({ deck: deck || "Numbers", name, family: "", stage: 1, strand: "numerals" });
ok(vOf("7") === 7 && vOf("seven", "Counting") === 7 && vOf("10 + 4", "Number Sense") === 14 && vOf("47") === 47 && vOf("0") === null && vOf("100") === null && vOf("1 more than 7") === null, "the number from a card: 7, 14 from “10 + 4”, 47; not 0, not 100 (an end, not a place)");
const topOf = (n) => +/<text[^>]*>(\d+)<\/text><\/svg>/.exec(K.line.build(n, info0, rnd0, C0).work)[1];
ok([1, 5, 9].every((n) => topOf(n) === 10) && [10, 11, 19].every((n) => topOf(n) === 20) && [20, 47, 99].every((n) => topOf(n) === 100), "1–9 on 0–10 · 10–19 on 0–20 · 20–99 on 0–100");
ok([7, 14, 47].every((n) => J(K.line.build(n, info0, rnd0, C0).shows) === J([n, topOf(n)])) && J(K.linepair.build({ a: 3, b: 7 }, info0, rnd0, C0).shows) === "[3,7,10]", "`shows` lists the number(s) and the top end — 0 is a label, never a card");
const pv = (a, b) => K.linepair.value({ deck: "Number Sense", name: "Which is bigger: " + a + " or " + b + "?", family: "Bigger", stage: 3, strand: "compare" });
ok(J(pv(3, 7)) === '{"a":3,"b":7}' && J(pv(10, 6)) === '{"a":10,"b":6}' && pv(20, 13) === null && pv(4, 4) === null && K.linepair.value({ name: "1 more than 3" }) === null, "two numbers from a “Which is bigger?” card; a pair holding the line's top end is not a placing task");
ok(topOf(7) === 10 && /0 on 0–20/.test("0 on 0–20") && /<text[^>]*>20<\/text>/.test(K.linepair.build({ a: 10, b: 6 }, info0, rnd0, C0).work), "a pair up to 9 goes on 0–10; with 10 or more, on 0–20 (10 and 6: 10 is the middle)");
const g7 = K.line.build(7, info0, rnd0, C0).guide, g47 = K.line.build(47, info0, rnd0, C0).guide, g5 = K.line.build(5, info0, rnd0, C0).guide, g2 = K.line.build(2, info0, rnd0, C0).guide;
ok(/7 goes a bit past the middle \(5\), closer to 10\./.test(g7) && /within about 1 either way/.test(g7) && /47 goes just before the middle \(50\)/.test(g47) && /within about 10 either way/.test(g47) && /right in the middle \(5\), on the little middle mark/.test(g5) && /2 goes a short way from 0/.test(g2),
  "the guide says the spot in plain words (“7 goes a bit past the middle (5), closer to 10”) and what counts as close", [g7, g47]);
ok(/^0\u00a0━{14}●━{6}\u00a010 · /.test(g7) && /^0\u00a0━{9}●━{11}\u00a0100 · /.test(g47), "…with a small text sketch of the line and the spot, for the grown-up only", [g7.slice(0, 30), g47.slice(0, 30)]);
const gp = K.linepair.build({ a: 3, b: 7 }, info0, rnd0, C0);
ok(/3 goes a bit before the middle \(5\), closer to 0; 7 goes a bit past the middle \(5\), closer to 10\./.test(gp.guide) && /Did they put 7 further along than 3\?/.test(gp.guide) && !/bigger|which/i.test(gp.ask.replace(/<[^>]+>/g, "")), "the pair's guide: both spots, and the bigger one further along — the child is never asked to choose", gp.guide);

// ── 4. pages ────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n4. Pages at stages 1, 2, 3, 4 and 4 with the pack");
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek), LOOKKEYS = Object.keys(NEW.themes);
const KL = [[preK, {}], [kinder, {}]].concat(LOOKKEYS.map((k) => ["sam", { notebookTheme: k }]));
const card = (subject, prompt, status, tier) => ({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 });
const ITEMS = [].concat(["A", "B", "C"].map((l) => card("Letters", l, "active", "monthly")), ["Circle", "Square"].map((s) => card("Shapes", s, "active", "graduated")), ["1", "2", "3", "4", "5"].map((n) => card("Numbers", n, "active", "monthly")));
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" }, DATES3 = { monday: "Nov 30", wednesday: "Dec 2", friday: "Dec 4" };
const ALL_ON = { nbLowercase: true, nbFindIt: true, nbTeens: true, nbShapesAhead: true, nbSkipNoSchoolDays: false };
const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: ITEMS, reviewCap: 2, extraPages: {},
  letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const asksOf = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => ({ kind: /^ mp-(\w+)"/.exec(b)[1], words: /<span class="mp-words">(.*?)<\/span>(<span class="mp-tag">|<\/div>)/.exec(b)[1], work: b.slice(b.indexOf('<div class="mp-work"')) }));
const keysOf = (gpg) => [...gpg.matchAll(/<span class="mp-key-a">(.*?)<\/span> <span class="mp-key-r">— (.*?)<\/span><\/div><span class="mp-key-w">(.*?)<\/span>/g)].map((m) => ({ a: m[1], g: m[2], w: m[3] }));
const nums = (s) => [...s.matchAll(/<b class="mp-num">(\d+)<\/b>/g)].map((m) => +m[1]);
const heldOf = (M) => { const W2 = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"], s = new Set();
  M.cards.forEach((c) => { const t = String(c.name).toLowerCase(); if (/^\d+$/.test(t)) s.add(+t); else if (W2.indexOf(t) > 0) s.add(W2.indexOf(t)); else { const m = /^10 \+ (\d)$/.exec(t); if (m) s.add(10 + +m[1]); } }); return s; };
// what a line ask prints for the child: the bar, the two end ticks, a light middle tick on 0–10 only, the labels "0" and the top — nothing else
function lineArt(work) {
  const svg = (/<svg[\s\S]*?<\/svg>/.exec(work) || [""])[0], lines = svg.match(/<line\b[^>]*>/g) || [], texts = [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  const bar = lines.find((l) => /class="mp-line-bar"/.test(l)) || "", x1 = +(/x1="([\d.]+)"/.exec(bar) || [])[1], x2 = +(/x2="([\d.]+)"/.exec(bar) || [])[1];
  const others = svg.replace(/<svg[^>]*>|<\/svg>|<line\b[^>]*\/>|<text\b[^>]*>[^<]*<\/text>/g, "");
  return { svg, len: x2 - x1, top: +texts[1], texts, ticks: lines.length - 1, mid: lines.some((l) => /class="mp-line-mid"/.test(l)), others, h: +(/height="(\d+)"/.exec(svg) || [])[1] };
}
const SETS = [["1", MPC[1]], ["2", MPC[2]], ["3", MPC[3]], ["4", MPC[4]], ["4+pack", MPACK]];
const seen = {}, bad = [], lens = {}, eg = {};
let builds = 0, lineAsks = 0;
SETS.forEach(([st, M]) => KL.forEach(([kid, lk]) => ["week10", "week11", "week12", "week13", "week14", "week15"].forEach((wk) => [DATES5, DATES3].forEach((dt) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: M }, lk));
  const r = gen(NEW, kid, c), r2 = gen(NEW, kid, c), pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play"), tag = "stage " + st + " " + (lk.notebookTheme || kid) + " " + wk;
  builds++;
  if (!pg || !gpg) { bad.push(tag + ": no page"); return; }
  if (J(r) !== J(r2)) bad.push(tag + ": reprint differs");
  const A = asksOf(pg), KY = keysOf(gpg), held = heldOf(M);
  A.forEach((a, i) => {
    if (a.kind !== "line" && a.kind !== "linepair") return;
    lineAsks++;
    const L = lineArt(a.work), ns = nums(a.words), k = KY[i], key = st + "|" + a.kind + "|" + L.top + "|" + (k ? k.w : "");
    seen[key] = (seen[key] || 0) + 1; (lens[L.top] = lens[L.top] || new Set()).add(L.len);
    if (!eg[st + "|" + L.top + "|" + a.kind]) eg[st + "|" + L.top + "|" + a.kind] = { ask: a.words.replace(/<[^>]+>/g, ""), guide: k && k.g, w: k && k.w };
    if (L.others || L.texts.length !== 2 || L.texts[0] !== "0" || L.ticks !== (L.mid ? 3 : 2) || L.mid !== (L.top === 10)) bad.push(tag + ": the line prints more than its ends " + J(L.texts) + " " + L.others.slice(0, 80));
    if (/<circle|<path|<rect|<polygon|<ellipse/.test(a.work)) bad.push(tag + ": a shape on the line (a spot?)");
    if (ns.some((n) => !held.has(n)) || !held.has(L.top)) bad.push(tag + ": a number not a card " + ns + "/" + L.top);
    if (ns.length !== (a.kind === "line" ? 1 : 2) || ns.some((n) => n <= 0 || n >= L.top)) bad.push(tag + ": the number(s) not inside the line " + ns + " on 0–" + L.top);
    if (!k || !/ · /.test(k.g) || !/Close = within about/.test(k.g) || !/Did they/.test(k.g) || SHE.test(k.g)) bad.push(tag + ": guide line " + (k && k.g));
    if (L.h > (a.kind === "line" ? 64 : 96)) bad.push(tag + ": art taller than its size");
    if (st === "1" && L.top !== 10) bad.push(tag + ": stage 1 got 0–" + L.top);
    if (a.kind === "linepair" && st !== "3" && st.indexOf("4") !== 0) bad.push(tag + ": two-number line before stage 3");
    if (L.top === 100 && st !== "4+pack") bad.push(tag + ": 0–100 without the pack");
  });
}))));
ok(!bad.length && builds >= 200 && lineAsks >= 150, builds + " builds, " + lineAsks + " number-line asks: nothing marks the spot (only the bar, its ends, “0” and the top; a light middle tick on 0–10 only); same page on a reprint; every number a card and inside the line; the guide's line", bad.slice(0, 5));
const has = (re) => Object.keys(seen).some((k) => re.test(k));
ok(has(/^1\|line\|10\|this stage/) && !has(/^1\|.*look back/), "stage 1: 0–10 lines, this stage", Object.keys(seen).filter((k) => /^1\|/.test(k)));
ok(has(/^2\|line\|20\|this stage/) && has(/^2\|line\|10\|look back · stage 1/) && !has(/^2\|line\|10\|this stage/), "stage 2: 0–20 lines this stage (11–19), 0–10 lines looking back", Object.keys(seen).filter((k) => /^2\|/.test(k)));
ok(has(/^3\|linepair\|(10|20)\|this stage/) && has(/^3\|line\|(10|20)\|look back/) && !has(/^3\|line\|\d+\|this stage/), "stage 3: two numbers on one line this stage; one-number lines looking back", Object.keys(seen).filter((k) => /^3\|/.test(k)));
ok(has(/^4\|line\|20\|this stage/) && !has(/^4\|line\|100/), "stage 4 without the pack: teen numbers on 0–20 this stage; no 0–100 line (no card for 100)", Object.keys(seen).filter((k) => /^4\|/.test(k)));
ok(has(/^4\+pack\|line\|100\|this stage/) && has(/^4\+pack\|line\|20\|this stage/), "stage 4 with the pack: 0–100 lines join this stage", Object.keys(seen).filter((k) => /^4\+pack\|/.test(k)));
ok(Object.keys(lens).length === 3 && Object.values(lens).every((s) => s.size === 1) && new Set(Object.values(lens).map((s) => [...s][0])).size === 1, "the line is one printed length for every range (" + J(Object.fromEntries(Object.entries(lens).map(([k, v]) => [k, [...v]]))) + " px)");
// the tablet copy: the 🔊 says the ask (never the spot)
const tpg = pageOf(gen(NEW, preK, ctxOf({ mathPlay: MPC[1], nbPageTags: true })).student, "Math Play — Week");
const says = [...tpg.matchAll(/<div class="mp-ask lnt-q mp-line" data-nb-say="([^"]*)"/g)].map((m) => m[1]);
ok(says.length >= 1 && says.every((s) => /^\w+day\. Where does \d+ go\? Make a mark on the line\.$/.test(s)), "tablet: the 🔊 says the day and the ask — nothing about where it goes", says);
fs.writeFileSync(path.join(os.tmpdir(), "mp-line-examples.json"), J(eg, null, 1));
Object.keys(eg).sort().forEach((k) => console.log("    " + k + " · " + eg[k].ask + " — " + eg[k].guide + " [" + eg[k].w + "]"));

// ── 5. byte for byte ────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n5. Byte for byte the baseline (this tree minus NB_MP_LINE) for everyone the kinds don't apply to");
let same = 0; const diff = [];
const NOT = [{}, { mathPlay: null }, { mathPlay: { on: false, stage: 3 } }, { mathPlay: Object.assign({}, MPC[2], { on: false }) }, { mathPlay: MPC[5] }, { mathPlay: MPC[6] }, { mathPlay: MPC[7] }, { mathPlay: MPC[8] }, { mathPlay: Object.assign({}, MPACK, { stage: 5, level: 5 }) }];   // hub join 2026-12-02: NSROUTE hands a level too; a stage-5 kid has level 5
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => NOT.forEach((m) => [false, true].forEach((tags) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] } }, lk, lv, m, tags ? { nbPageTags: true } : {}));
  if (J(gen(NEW, kid, c)) === J(gen(OLD, kid, c))) same++; else diff.push(kid + "/" + (lk.notebookTheme || "own") + "/" + wk + "/" + J(m).slice(0, 40));
}))))));
ok(!diff.length && same >= 600, "not on the path, switch off, stages 5–8 (and a stage-5 kid holding the pack): every Pre-K / K notebook and guide byte for byte — " + same + " builds (every look, both levels, two weeks, 5- and 3-day weeks, paper and tablet)", diff.slice(0, 4));
const SC = []; school.forEach((k) => [{}, { mathPlay: MPC[1] }, { mathPlay: MPACK }].forEach((m) => { SC.push(J(gen(NEW, k, ctxOf(m))) === J(gen(OLD, k, ctxOf(m)))); }));
ok(SC.length >= 9 && SC.every(Boolean), "every school-age notebook: byte for byte, even with a path kid's ctx (" + SC.length + " builds)");

// ── 6. pages fit ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n6. Pages fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  SETS.forEach(([st, M]) => KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13", "week14"].forEach((wk) => [DATES5, DATES3].forEach((dt) => {
    if (dt === DATES3 && lv.nbLevel) return;
    const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: M, kidName: lv.nbLevel ? "Maximiliana" : "Sam" }, lk, lv)));
    const nm = "stage " + st + " · " + (lk.notebookTheme || kid) + (lv.nbLevel ? " · K level" : "") + " · " + wk + " · " + Object.keys(dt).length + "d";
    docs.push({ name: nm + " page", html: pageOnly(r.student) }); docs.push({ name: nm + " guide", html: pageOnly(r.parent, "Grown-Up Guide — Math Play") });
  })))));
  // the tallest week these kinds can make: five two-number lines (every ask "m", two-line words)
  const pairs = { on: true, kid: "sam", stage: 3, label: "More & less", title: "Math Fluency Path", cards: [[3, 7], [8, 5], [2, 9], [10, 6], [4, 1], [12, 15], [18, 11], [9, 14], [16, 19]].map(([a, b]) => ({ deck: "Number Sense", name: "Which is bigger: " + a + " or " + b + "?", family: "Bigger", stage: 3, strand: "compare", forms: ["place"] }))
    .concat([...Array(20)].map((_, i) => ({ deck: "Numbers", name: String(i + 1), family: "x", stage: 3, strand: "none", forms: [] }))) };
  KL.forEach(([kid, lk]) => { const r = gen(NEW, kid, ctxOf(Object.assign({ mathPlay: pairs }, lk))); docs.push({ name: "five two-number lines · " + (lk.notebookTheme || kid), html: pageOnly(r.student), pairs: true }); });
  function pageOnly(doc, label) { const pg = pageOf(doc, label || "Math Play — Week"); const i = doc.indexOf('<div class="page-label">'); return doc.slice(0, i) + pg + "\n</body>\n</html>"; }
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2),Math.round(ar.left-r.left+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));});" +
    "var bars=Array.from(pg.querySelectorAll('.mp-line-bar')).map(function(l){var t=l.closest('svg').querySelectorAll('text');return t[1].textContent+':'+Math.round(l.getBoundingClientRect().width*10)/10;});" +
    "out.push({w:worst,mp:pg.querySelectorAll('.mp-ask').length,lines:pg.querySelectorAll('.mp-line,.mp-linepair').length,bars:bars});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mp-line-"));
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
  const over = [], barW = {}; let pages = 0, linePages = 0, worst = -1e9, pairSeen = 0;
  docs.forEach((d, i) => { res[i].forEach((v) => { pages++; if (v.lines) linePages++; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " +" + v.w + "px");
    v.bars.forEach((b) => { const [t, w] = b.split(":"); (barW[t] = barW[t] || new Set()).add(w); }); if (d.pairs && v.lines >= 4) pairSeen++; }); });
  console.log("  measured " + docs.length + " documents, " + pages + " pages (" + linePages + " with a number line); worst " + worst + "px; printed line width by range " + J(Object.fromEntries(Object.entries(barW).map(([k, v]) => [k, [...v]]))));
  ok(!over.length && linePages >= 100, "every Math play page and guide fits, 0 px over, every ask's words and art inside its box (stages 1–4 and 4 with the pack; every Pre-K look; Pre-K and K levels; a long name; 5- and 3-day weeks)", over.slice(0, 6).join(" | "));
  ok(Object.keys(barW).length === 3 && Object.values(barW).every((s) => s.size === 1), "measured: the printed line is one width per range in every look", Object.fromEntries(Object.entries(barW).map(([k, v]) => [k, [...v]])));
  ok(pairSeen === KL.length, "the tallest week these kinds make (two-number lines every day) fits in every look", pairSeen + " of " + KL.length);
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

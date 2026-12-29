// 🎲 The weekly "Math play" page (Pre-K / K) and its first asks, "Make it" — notebooks.js NB_MATHPLAY + index.html
// NB_MATHPLAY_WIRE (number sense slice 6, PLAN_number_sense_2026-11-25.md §6a / §6b row 6). Her words 2026-12-01: "start these
// New Pre-K pages and decks: … the weekly "Make it" page". Made-up kids only.
// Run: node test_nb_mathplay.js   (NO_CHROME=1 skips the page-fit measurement)
//   1. wiring: one marked block in each file, the hooks, short dated headers, no Firebase in the engine, one targeted write on a tap
//   2. the app side: ctx.mathPlay from nsKidArea / nsCardsFor (no unit, not enrolled, stages 1–8, switch off); the Notebook tab switch
//   3. a kid NOT on the path / a family without the unit / the switch off: every notebook and guide byte for byte the baseline
//      (= this notebooks.js minus NB_MATHPLAY), several looks, both levels, two weeks, every built-in notebook
//   4. a kid ON the path at stages 1, 2, 3, 4, 5: the page's rules (one per school day, three and two, stable, nothing filled in,
//      only the kid's numbers, never twice, the guide's lines, the tablet's 🔊 words and Today tag)
//   5. the ask-kind table: the contract (a later kind added in its own block, the engine untouched), refusals, the room rule
//   6. every page and guide fits (headless Google Chrome): 0 px over, every ask's art inside its box
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
// The engine and its own four kinds only: later ask kinds (each in its own `// NB_MP_<NAME>_START … _END` block after the engine,
// e.g. NB_MP_BONDS) are taken out here and checked by their own tests (test_nb_mp_bonds.js …), so these checks stay the engine’s.
// NBLIB_MP (2026-12-15, test_nblib_mp.js) puts the page in the 📚 library notebooks with the engine's own functions: taken out first.
const SRC = require("./test_fixtures/nblib_mp_out.js").nb(require("./test_fixtures/hs_notebook_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")) /* 🎓 NB_HIGHSCHOOL (2026-12-29, test_nb_highschool.js): taken out first */).replace(/  \/\/ NB_MP_(\w+)_START[\s\S]*?  \/\/ NB_MP_\1_END\n/g, "");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const SHE = /\b(he|she|him|her|his|hers)\b/i;

// ── 1. wiring ───────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n1. Wiring");
const NB_A = "  // NB_MATHPLAY_START", NB_B = "  // NB_MATHPLAY_END\n";
ok(once(SRC, NB_A) && once(SRC, NB_B) && SRC.indexOf(NB_A) === SRC.indexOf("  // NBLADTAB_SAY_END\n") + "  // NBLADTAB_SAY_END\n".length, "one NB_MATHPLAY block in notebooks.js, right after NBLADTAB_SAY_END");
const nbBlock = SRC.slice(SRC.indexOf(NB_A), SRC.indexOf(NB_B) + NB_B.length);
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n).join("\n"); };
ok(head(nbBlock).split("\n").length <= 6 && /2026-12-01/.test(head(nbBlock)) && /"Make it" page/.test(head(nbBlock)) && /NOTES_notebook_hub_blocks\.md § NB_MATHPLAY/.test(head(nbBlock)), "its header: 6 lines or fewer, her dated words, the notes pointer");
const HOOKS = [
  "    var mplay = mpWeek(ctx, days, kidId, weekNum); if (mplay) css += MP_CSS;   // NB_MATHPLAY: the weekly Math play page (a kid on the 🧮 path, its switch on), else null → nothing new\n",
  '    if (mplay) parts.push(nbTag(ctx, mpPage(weekNum, weekDates, mplay, P, ctx), "week", "Math play"));   // NB_MATHPLAY: last, so no page moves · any time this week on the tablet\n',
  '    if (mplay) parent = parent.slice(0, parent.lastIndexOf("\\n</body>")) + "\\n" + mpAnswers(weekNum, weekDates, mplay, T) + "\\n</body>\\n</html>";   // NB_MATHPLAY: what a right one looks like, last in the guide\n'];
ok(HOOKS.every((h) => once(SRC, h)), "three hook lines in generatePreK (the week, the page, the guide's page), each once");
const gp = SRC.slice(SRC.indexOf("  function generatePreK("), SRC.indexOf("  function generateJulian("));
ok(HOOKS.every((h) => gp.indexOf(h) > 0) && gp.indexOf(HOOKS[0]) > gp.indexOf("if (lnum) css += LNT_CSS_PK;") && gp.indexOf(HOOKS[1]) > gp.indexOf('lntPkPage(weekNum') && gp.indexOf(HOOKS[2]) > gp.indexOf("lntPkAnswers("),
  "the page and its guide page come LAST (after Number thinking), so no page of the notebook moves");
let BASE = SRC.replace(nbBlock, "");
HOOKS.forEach((h) => { BASE = BASE.replace(h, ""); });
BASE = BASE.replace(/  \/\/ NB_MP_(\w+)_START[\s\S]*?  \/\/ NB_MP_\1_END\n/g, "");   // later ask kinds (each its own NB_MP_<KIND> block after the engine) go with it
// a test kind joins the table after every later kind block, as one more later block would
const KINDS_END = [...SRC.matchAll(/  \/\/ NB_MP_\w+_END\n/g)].reduce((e, m) => Math.max(e, m.index + m[0].length), SRC.indexOf(NB_B) + NB_B.length);
const afterKinds = (ins) => SRC.slice(0, KINDS_END) + ins + SRC.slice(KINDS_END);
ok(!/mplay|mpWeek|MP_|NB_MATHPLAY|mathPlay/.test(BASE.replace(/  \/\/ PAGETHINK_START[\s\S]*?\/\/ PAGETHINK_END\n/, "")), "the baseline (this notebooks.js minus the feature) has none of it");
ok(!FB.test(nbBlock) && !NAMES.test(nbBlock), "notebooks.js block: no Firebase or storage, no family or kid name");
ok(!SHE.test(nbBlock.replace(/^\s*\/\/.*$/gm, "")), "nothing the page or guide says guesses he / she (they / your child)");
const W_A = "// NB_MATHPLAY_WIRE_START", W_B = "// NB_MATHPLAY_WIRE_END\n";
const wire = HTML.slice(HTML.indexOf(W_A), HTML.indexOf(W_B) + W_B.length);
ok(once(HTML, W_A) && once(HTML, W_B) && HTML.indexOf(W_A) === HTML.indexOf("// NB_SHAPESTAGE_WIRE_END\n") + "// NB_SHAPESTAGE_WIRE_END\n".length, "one NB_MATHPLAY_WIRE block in index.html, right after NB_SHAPESTAGE_WIRE_END (which follows NB_NUMSTAGE_WIRE_END; hub merge 2026-12-02)");
ok(head(wire).split("\n").length <= 6 && /2026-12-01/.test(head(wire)) && /"Make it" page/.test(head(wire)) && /NOTES_notebook_hub_blocks\.md § NB_MATHPLAY_WIRE/.test(head(wire)), "its header: 6 lines or fewer, her dated words, the notes pointer");
ok(!NAMES.test(wire) && !SHE.test(wire.replace(/^\/\/.*$/gm, "")), "wire block: no family or kid name, no guessed he / she");
const writes = wire.match(/db\.ref\([^)]*\)\.\w+\(/g) || [];
ok(writes.length === 1 && writes[0] === 'db.ref("notebookSettings/"+kid+"/mathPlay").set(' && /function nbMathPlaySet\(kid\)\{ if\(!momHere\(\)\) return;/.test(wire) && /db&&!_dryRun\(\)\) db\.ref\("notebookSettings\/"\+kid\+"\/mathPlay"\)/.test(wire),
  "the only write: notebookSettings/<kid>/mathPlay, one value, on Mom's tap, never under ?dryrun=1", writes);
ok((wire.match(/nbMathPlaySet\(/g) || []).length === 2 && !/nbMathPlaySet/.test(HTML.replace(wire, "")), "nothing calls the write but the switch's own button (nothing on load)");
ok(/nsKidArea\(kid,"number"\)/.test(wire) && /nsCardsFor\(kid,"number","notebook"\)/.test(wire) && !/kidStage|unitStudies/.test(wire.replace(/^\/\/[^\n]*\n/gm, "")), "the stage and cards come only through nsKidArea / nsCardsFor (the level's one home)");
ok(once(HTML, 'mathPlay:((typeof nbMathPlayCtx==="function")?nbMathPlayCtx(kid):null), numStage:((typeof nbNumStageCtx==="function")?nbNumStageCtx(kid):null), followDrills:'), "haNbContext hands it over as ctx.mathPlay (before numStage; the line's end is pinned by other tests)");
ok(once(HTML, "nbNumStageRowHtml(sel,lookOpts):'')+((typeof nbMathPlayRowHtml===\"function\")?nbMathPlayRowHtml(sel,lookOpts):''),"), "the Notebook tab's level card gets the switch, after the 🧮 stage line");
const outsideW = HTML.replace(wire, "");
ok((outsideW.match(/nbMathPlay\w*/g) || []).length === 4, "outside the wire block only the two hooks name it", outsideW.match(/nbMathPlay\w*/g));

// ── 2. the app side ─────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n2. The app side: ctx.mathPlay and the Notebook tab switch");
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
function world(G) {
  return new Function("G", `
    const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
    function momHere(){ return G.mom; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function esc(s){ return String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>null }; const db=G.db; let tab="units";
    function renderNotebook(){} function ldPin(){ return null; } let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={};
    ${VOCAB}
    ${GATE}
    ${SU}
    ${wire}
    return { STARTER_UNITS, nbMathPlayCtx, nbMathPlayRowHtml, nbMathPlaySet, nbMathPlayOn };`)(G);
}
const dbLog = [];
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {}, nbs: {}, mom: true, dry: true,
  db: { ref: (p) => ({ set: (v) => dbLog.push([p, v]), update: () => dbLog.push(["update", p]), remove: () => dbLog.push(["remove", p]) }) } };
const Wd = world(G);
ok(Wd.nbMathPlayCtx("sam") === null && Wd.nbMathPlayRowHtml("sam", { prek: true }) === "", "a family without the unit: no ctx, no switch");
const U = Wd.STARTER_UNITS.math_fluency_path();
G.unitStudies.math_fluency_path = U;
ok(Wd.nbMathPlayCtx("sam") === null && Wd.nbMathPlayRowHtml("sam", { prek: true }) === "", "the unit, but the kid not on it: no ctx, no switch");
U.kidStage = { sam: { stage: 2 } };
ok(Wd.nbMathPlayCtx("sam") === null && Wd.nbMathPlayRowHtml("sam", { prek: true }) === "", "a stage but not enrolled: no ctx, no switch (nsKidArea's rule)");
U.enrolled = { sam: true };
const MPC = {};
for (let n = 1; n <= 8; n++) {
  U.kidStage.sam = { stage: n };
  const M = Wd.nbMathPlayCtx("sam"); MPC[n] = M;
  ok(M && M.on === true && M.kid === "sam" && M.stage === n && M.label && M.cards.length > 0 && M.cards.every((c) => c.stage <= n && typeof c.strand === "string" && Array.isArray(c.forms) && c.forms.some((f) => ["make", "place", "explain"].indexOf(f) >= 0)),
    "stage " + n + " (" + (M && M.label) + "): on, " + (M && M.cards.length) + " held cards, each in a notebook form");
}
U.kidStage.sam = { stage: 2 };
const row = Wd.nbMathPlayRowHtml("sam", { prek: true });
ok(/🎲 Math play page/.test(row) && /nbMathPlaySet\('sam'\)/.test(row) && /background:#16a34a/.test(row) && !/stage|level/i.test(row.replace(/<[^>]+>/g, "").replace("follow the stage", "")), "the switch: “🎲 Math play page”, ON by default, a page on / off only (no level control)");
ok(Wd.nbMathPlayRowHtml("sam", { prek: false }) === "" && Wd.nbMathPlayRowHtml("sam", null) === "", "a school-age notebook (no Pre-K level card): no switch");
G.mom = false; Wd.nbMathPlaySet("sam");
ok(!dbLog.length && Wd.nbMathPlayOn("sam") === true, "not Mom: the tap does nothing");
G.mom = true; Wd.nbMathPlaySet("sam");
ok(!dbLog.length && Wd.nbMathPlayOn("sam") === false && J(Wd.nbMathPlayCtx("sam")) === J({ on: false, stage: 2 }) && /background:#d1d5db/.test(Wd.nbMathPlayRowHtml("sam", { prek: true })),
  "Mom's tap under ?dryrun=1: off, nothing written; ctx says {on:false} so nothing prints");
G.dry = false; Wd.nbMathPlaySet("sam");
ok(J(dbLog) === J([["notebookSettings/sam/mathPlay", true]]) && Wd.nbMathPlayOn("sam") === true, "Mom's tap, live: one value at notebookSettings/sam/mathPlay", dbLog);
const fbU = JSON.parse(J(U)); fbU.decks = Object.assign({}, fbU.decks); fbU.decks[0].cards = Object.assign({}, fbU.decks[0].cards);
const Wf = world(Object.assign({}, G, { unitStudies: { math_fluency_path: fbU }, nbs: {} }));
ok(J(Wf.nbMathPlayCtx("sam")) === J(MPC[2]), "Firebase's object-shaped lists give the same answer");

// ── 3. not on the path: byte for byte ───────────────────────────────────────────────────────────────────────────────
function load(src) { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window.HoweNotebooks; }
const NEW = load(SRC), OLD = load(BASE);
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner);
const school = kids.filter((k) => !GEN[k].prek);
const LOOKKEYS = Object.keys(NEW.themes);
ok(!!preK && !!kinder && school.length >= 3 && LOOKKEYS.length >= 3, "found the Pre-K / K notebooks, " + school.length + " school-age ones and " + LOOKKEYS.length + " looks");
const card = (subject, prompt, status, tier, extra) => Object.assign({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 }, extra || {});
const ITEMS = [].concat(["A", "B", "C"].map((l) => card("Letters", l, "active", "monthly")), [card("Letters", "D", "introduction", "daily")],
  ["Circle", "Square"].map((s) => card("Shapes", s, "active", "graduated")), ["Red", "Blue"].map((c) => card("Colors", c, "active", "graduated")),
  ["1", "2", "3", "4", "5"].map((n) => card("Numbers", n, "active", "monthly")), [card("Numbers", "6", "introduction", "daily")]);
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
const DATES3 = { monday: "Nov 30", wednesday: "Dec 2", friday: "Dec 4" };
const ALL_ON = { nbLowercase: true, nbFindIt: true, nbTeens: true, nbShapesAhead: true, nbSkipNoSchoolDays: false };
const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: ITEMS, reviewCap: 2, extraPages: {},
  letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
console.log("\n3. Not on the path / no unit / switch off: byte for byte the baseline");
let same = 0; const diff = [];
const NOT = [{}, { mathPlay: null }, { mathPlay: { on: false, stage: 3 } }, { mathPlay: Object.assign({}, MPC[3], { on: false }) }, { mathPlay: { on: true, stage: 0, cards: [] } }];   // the switch off even with the cards there
const KL = [[preK, {}], [kinder, {}]].concat(LOOKKEYS.map((k) => ["sam", { notebookTheme: k }]));
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => NOT.forEach((m) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] } }, lk, lv, m)), base = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] } }, lk, lv));
  [false, true].forEach((tags) => {
    const a = gen(NEW, kid, Object.assign({}, c, tags ? { nbPageTags: true } : {})), b = gen(OLD, kid, Object.assign({}, base, tags ? { nbPageTags: true } : {}));
    if (J(a) === J(b)) same++; else diff.push(kid + "/" + (lk.notebookTheme || "own") + "/" + wk + "/" + J(m));
  });
})))));
ok(!diff.length && same >= 400, "Pre-K and K notebooks (their own looks + " + LOOKKEYS.length + " looks), both levels, two weeks, 5- and 3-day weeks, paper and tablet: " + same + " builds byte for byte", diff.slice(0, 4));
const SC = []; school.forEach((k) => [{}, { mathPlay: MPC[3] }].forEach((m) => { const a = gen(NEW, k, ctxOf(m)), b = gen(OLD, k, ctxOf({})); SC.push(J(a) === J(b)); }));
ok(SC.length >= 6 && SC.every(Boolean), "every school-age notebook ignores ctx.mathPlay, even for a kid on the path (" + SC.length + " builds)");
ok(NEW.notebookOptions && J(NEW.notebookOptions("sam", { notebookTheme: "shark" })) === J(OLD.notebookOptions("sam", { notebookTheme: "shark" })), "the Notebook tab's options from the notebook (looks, level switches) are unchanged");

// ── 4. a kid on the path ────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n4. A kid on the path: the page's rules");
const DAYN = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday" };
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
const asksOf = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => {
  const day = /<span class="mp-day">(\w+)<\/span>/.exec(b)[1], words = /<span class="mp-words">(.*?)<\/span>(<span class="mp-tag">|<\/div>)/.exec(b)[1];
  const work = b.slice(b.indexOf('<div class="mp-work"')), kind = /^ mp-(\w+)"/.exec(b)[1];
  return { day, words, plain: words.replace(/<[^>]+>/g, ""), work, kind, num: (/<b class="mp-num">(\d+)<\/b>/.exec(words) || [])[1], say: (/data-nb-say="([^"]*)"/.exec(b) || [])[1] };
});
const keysOf = (gpg) => [...gpg.matchAll(/<span class="mp-key-d">(\w+)<\/span><div><span class="mp-key-a">(.*?)<\/span> <span class="mp-key-r">— (.*?)<\/span><\/div><span class="mp-key-w">(.*?)<\/span>/g)].map((m) => ({ d: m[1], a: m[2], g: m[3], w: m[4] }));
const heldNums = (M) => { const W = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"]; const s = new Set();
  M.cards.forEach((c) => { const t = String(c.name).toLowerCase(); if (/^\d+$/.test(t)) s.add(+t); else if (W.indexOf(t) > 0) s.add(W.indexOf(t)); else { const m = /^10 \+ (\d)$/.exec(t); if (m) s.add(10 + +m[1]); } }); return s; };
// what an ask's art prints for the child: the given dots (one more / less) and nothing in the child's part
const circles = (s) => (s.match(/<circle /g) || []).length;
const filledShapes = (s) => (s.match(/<(path|ellipse|polygon|rect|circle)\b[^>]*style="fill:(?!#fff|none)[^"]*"[^>]*>/g) || []).filter((t) => !/r="1\.9"/.test(t) && !/class="mp-given"/.test(t));
const STAGES = [1, 2, 3, 4, 5], PAGES = {};
let checked = 0; const bad = [];
STAGES.forEach((st) => KL.slice(0, 5).forEach(([kid, lk]) => ["week12", "week13", "week14"].forEach((wk) => [DATES5, DATES3, { tuesday: "Dec 1" }].forEach((dt) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: MPC[st] }, lk));
  const r = gen(NEW, kid, c), r2 = gen(NEW, kid, c), pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play");
  const tag = "stage " + st + " " + kid + "/" + (lk.notebookTheme || "own") + " " + wk + " " + Object.keys(dt).length + "d";
  checked++;
  const fails = [];
  if (!pg || !gpg) { bad.push(tag + ": no page"); return; }
  if (J(r) !== J(r2)) fails.push("reprint differs");
  const A = asksOf(pg), K = keysOf(gpg), days = Object.keys(dt);
  if (A.length !== Math.min(5, days.length) || A.some((a, i) => a.day !== DAYN[days[i]])) fails.push("not one per school day: " + A.map((a) => a.day));
  if (K.length !== A.length || K.some((k, i) => k.a !== A[i].plain.replace(/&amp;/g, "&"))) fails.push("guide lines ≠ asks");
  const keys = A.map((a) => a.kind + "|" + (a.num || a.work.length)); if (new Set(keys).size !== keys.length) fails.push("an ask twice");
  const held = heldNums(MPC[st]);
  A.forEach((a) => {
    if (a.num && !held.has(+a.num)) fails.push("number " + a.num + " not a card");
    if (a.kind === "dots" && (circles(a.work) || +a.num < 2 || +a.num > 20)) fails.push("dots ask pre-filled or out of range");
    if (a.kind === "color" && filledShapes(a.work).length) fails.push("a picture already colored");
    if (a.kind === "more" || a.kind === "less") {
      const i = a.work.indexOf('<span class="mp-arrow">'), given = circles(a.work.slice(0, i)), yours = circles(a.work.slice(i));
      if (yours || !held.has(given) || a.num) fails.push("one more / less: given " + given + ", child's frame " + yours);
      if (st < 3) fails.push("one more / less before stage 3");
    }
    if (a.say !== undefined) fails.push("paper copy carries 🔊 words");
  });
  const cur = K.filter((k) => k.w === "this stage").length, rev = K.length - cur, k = A.length;
  const wantRev = st === 1 ? 0 : Math.round(k * 2 / 5);
  if (st === 1 && rev) fails.push("stage 1 looked back");
  if ((st === 2 || st === 3) && (rev !== wantRev || cur !== k - wantRev)) fails.push("not three and two: " + cur + "+" + rev);
  if (st === 4 && (cur < 1 || rev < wantRev)) fails.push("stage 4 mix " + cur + "+" + rev);
  if (st === 5 && cur) fails.push("stage 5 had a this-stage ask (no Make it kind fits number partners yet)");
  if (fails.length) bad.push(tag + ": " + fails.join("; "));
  if (wk === "week12" && Object.keys(dt).length === 5) PAGES[st + "/" + (lk.notebookTheme || kid)] = { A, K, r };
}))));
ok(!bad.length && checked >= 200, checked + " path-kid builds (stages 1–5, 5 looks, 3 weeks, 5-, 3- and 1-day weeks): a page and a guide page; reprint identical; one ask per school day; the guide's line for each; never twice; nothing filled in; only the kid's numbers; three and two", bad.slice(0, 5));
const s3 = PAGES["3/" + preK];
ok(s3 && s3.A.filter((a) => a.kind === "more" || a.kind === "less").length >= 2 && s3.A.some((a) => a.kind === "dots" || a.kind === "color"), "stage 3: this week's asks are one more / one less; the look-backs make a set", s3 && s3.A.map((a) => a.plain));
const s2 = PAGES["2/" + preK];
ok(s2 && s2.K.filter((k) => k.w === "this stage").every((k, i) => { const a = s2.A.find((x) => x.plain === k.a); return a && +a.num >= 11; }) && s2.K.filter((k) => k.w !== "this stage").every((k) => /stage 1/.test(k.w)),
  "stage 2: this week's asks use 11–20, the look-backs stage 1's 1–10");
const wkDiff = STAGES.filter((st) => { const a = gen(NEW, preK, ctxOf({ weekNum: "week12", mathPlay: MPC[st] })), b = gen(NEW, preK, ctxOf({ weekNum: "week13", mathPlay: MPC[st] })); return pageOf(a.student, "Math Play — Week") .replace(/Week 1\d/g, "") !== pageOf(b.student, "Math Play — Week").replace(/Week 1\d/g, ""); });
ok(wkDiff.length === STAGES.length, "a new week is a new page (stable within the week, not the same every week)", wkDiff);
// the tablet copy: the Today list's tag, and the 🔊 words NBLADTAB_SAY speaks
const tab = gen(NEW, preK, ctxOf({ mathPlay: MPC[3], nbPageTags: true })), tpg = pageOf(tab.student, "Math Play — Week");
const TA = asksOf(tpg);
ok(/<div class="page" data-nb-day="week" data-nb-name="Math play">/.test(tpg), "tablet: the page is an any-time-this-week page named “Math play” on the Today list");
ok(TA.length === 5 && TA.every((a) => a.say && a.say.indexOf(a.day + ". ") === 0 && a.say.length > a.day.length + 10 && !/\d+ dots in the empty|\b(?:→)\b/.test(a.say)) && TA.every((a) => /class="mp-n lnt-n"/.test(tpg)),
  "tablet: every ask carries its 🔊 words (the day, then the ask — never the answer), on .lnt-q beside .lnt-n as NBLADTAB_SAY expects", TA.map((a) => a.say));
const tabSay = HTML.slice(HTML.indexOf("// NBLADTAB_SAY_START"), HTML.indexOf("// NBLADTAB_SAY_END"));
ok(/querySelectorAll\("\.lnt-q\[data-nb-say\]"\)/.test(tabSay) && /querySelector\("\.lnt-n"\)/.test(tabSay), "…and the tablet's 🔊 layer reads exactly those marks (no new tablet code)");
ok(J(gen(NEW, preK, ctxOf({ mathPlay: MPC[3] })).student) === J(gen(NEW, preK, ctxOf({ mathPlay: MPC[3] })).student) && !/data-nb-say/.test(pageOf(gen(NEW, preK, ctxOf({ mathPlay: MPC[3] })).student, "Math Play — Week")), "paper: no tablet marks");
// the guide's lines are a parent's words: one per ask, what a right one looks like
ok(PAGES["1/" + preK].K.every((k, i) => !/^(dots|color|more|less)$/.test(PAGES["1/" + preK].A[i].kind) || /Did they (stop at \d+|count \d+ first)/.test(k.g)) && s3.K.every((k) => /Did they/.test(k.g)), "each guide line says what a right one looks like and what to watch for (“Did they stop at 6?”)");

// ── 4b. the decade words (her yes 2026-12-02: "Yes, add the tens") ──────────────────────────────────────────────────────
// Checked on the REAL page (the engine + every later kind block), against the same notebooks.js with the one decade line taken out.
console.log("\n4b. The decade words: stage 4's “thirty” … “one hundred” are held numbers");
const DEC_LINE = "    if (MP_DECADES.indexOf(s) >= 0) return 30 + 10 * MP_DECADES.indexOf(s);\n";
const FULL = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
ok(once(FULL, DEC_LINE) && once(nbBlock, DEC_LINE), "mpCardNum reads the decade words, in one line of the engine");
const expo = (src) => { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src.replace("  window.HoweNotebooks = {", "  window.__mp = { cardNum: mpCardNum, kinds: MP_KINDS };\n  window.HoweNotebooks = {"), c); return c.window; };
const DN = expo(FULL), DP = expo(FULL.replace(DEC_LINE, ""));   // DP = the page as it was before the decade words
const DECW = ["thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "one hundred"];
ok(J(DECW.map((w) => DN.__mp.cardNum({ name: w }))) === J([30, 40, 50, 60, 70, 80, 90, 100]) && DN.__mp.cardNum({ name: " One Hundred " }) === 100, "“thirty” … “ninety”, “one hundred” → 30 … 100 (trimmed, any case)");
const PROBE = [...new Set(["hundred", "a hundred", "twenty-one", "fifty-nine", "thirty one", "thirty-five", "thirtieth", "zero", "ten", "twenty", "10 + 4", "100", "seven", "fifteen"]
  .concat(...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => MPC[n].cards.map((c) => c.name))))];
const moved = PROBE.filter((nm) => DN.__mp.cardNum({ name: nm }) !== DP.__mp.cardNum({ name: nm }));
ok(J(moved.sort()) === J(DECW.slice().sort()), "…and nothing else reads differently: " + PROBE.length + " names (every card on stages 1–8, “hundred”, “twenty-one”, “fifty-nine”, “thirty one” …)", moved);
// the 21–100 pack as the app's wire hands it over (index.html nbMpLinePack): numerals at min(stage, 4)
const packAt = (M) => { const ps = Math.min(M.stage, 4), tagged = M.cards.some((c) => c.when), P = [];
  for (let n = 21; n <= 100; n++) P.push(Object.assign({ deck: "Numbers", name: String(n), family: "21–100", stage: ps, strand: "numerals", forms: ["say", "make", "place", "choose", "match", "order", "speed"] }, tagged ? { when: ps === M.stage ? "now" : "back" } : {}));
  return Object.assign({}, M, { cards: M.cards.concat(P) }); };
let dSame = 0; const dDiff = [];
const DSAME = [MPC[1], MPC[2], MPC[3]].concat([1, 2, 3, 4, 5, 6, 7, 8].map((n) => packAt(MPC[n])), [null, { on: false, stage: 4 }, Object.assign({}, MPC[4], { on: false })]);
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => DSAME.forEach((M) => [false, true].forEach((tags) => {
  if (tags && (wk !== "week12" || dt !== DATES5)) return;
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: M }, lk, lv, tags ? { nbPageTags: true } : {}));
  if (J(gen(DN.HoweNotebooks, kid, c)) === J(gen(DP.HoweNotebooks, kid, c))) dSame++; else dDiff.push((M ? "stage " + M.stage + (M.cards && M.cards.length > 100 ? " + pack" : "") : "off") + " " + (lk.notebookTheme || kid) + " " + wk);
}))))));
school.forEach((k) => [MPC[4], MPC[8]].forEach((M) => { if (J(gen(DN.HoweNotebooks, k, ctxOf({ mathPlay: M }))) === J(gen(DP.HoweNotebooks, k, ctxOf({ mathPlay: M })))) dSame++; else dDiff.push("school-age " + k); }));
ok(!dDiff.length && dSame >= 1000, "byte for byte as before: stages 1–3 (they hold no decade word), every stage 1–8 WITH the 21–100 pack (it already held 30 … 100), off the path, switch off, school-age — " + dSame + " builds, every look, both levels, 5- and 3-day weeks, paper and tablet", dDiff.slice(0, 4));
// what changes is stage 4 (and look-backs at 5–8) without the pack — and nothing there that should NOT print
const MK = {}; DN.__mp.kinds.forEach((k) => { MK[k.id] = k; });
const decCards = MPC[4].cards.filter((c) => DECW.indexOf(String(c.name).toLowerCase()) >= 0);   // as the engine sees them: strand "count"
const takes = (id, c) => MK[id].strands.indexOf(c.strand) >= 0 && MK[id].value(c) != null;
ok(decCards.length === 8 && decCards.every((c) => ["dots", "color", "more", "less", "line", "linepair", "bond", "bondpart", "bondcolor"].every((id) => !takes(id, c))) &&
  decCards.every((c) => ["dots", "color"].every((id) => MK[id].value(c) == null)),
  "no decade card feeds a Make it, number-line or bond ask (“Draw 30 dots”, “Color 40 of the hearts” stay out — and dots stop at 20, color at 15 whatever the strand)", decCards.map((c) => c.name + ":" + c.strand));
const D20 = []; let dScan = 0, dDec = 0;
[4, 5, 6, 7, 8].forEach((st) => KL.slice(0, 4).forEach(([kid, lk]) => { for (let w = 1; w <= 24; w++) {
  const dt = w % 6 === 0 ? DATES3 : DATES5, r = gen(DN.HoweNotebooks, kid, ctxOf(Object.assign({ weekNum: "week" + w, weekData: { dates: dt, tasks: [] }, mathPlay: MPC[st] }, lk)));
  pageOf(r.student, "Math Play — Week").split('<div class="mp-ask lnt-q').slice(1).forEach((b) => {
    const kind = /^ mp-(\w+)"/.exec(b)[1], words = /<span class="mp-words">(.*?)<\/span>(<span class="mp-tag">|<\/div>)/.exec(b)[1];
    const nums = ((words.replace(/<[^>]+>/g, " ") + " " + [...b.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map((m) => m[1]).join(" ")).match(/\d+/g) || []).map(Number);
    dScan++; if (nums.some((n) => n > 20)) dDec++;
    const lim = { dots: 20, color: 15, more: 20, less: 20, line: 20, linepair: 20, bond: 10, bondpart: 10, bondcolor: 10 }[kind];
    if (lim != null && nums.some((n) => n > lim)) D20.push("stage " + st + " " + kind + ": " + nums);
    if (kind !== "prime" && nums.some((n) => n > 20 && n % 10)) D20.push("stage " + st + " " + kind + " past 20 but not a ten: " + nums);   // e.g. a path across a ten (28, 29 …) needs the pack · NB_MP_BEYOND: a stage 8 "Prime? 43" ask prints its own card's number
  }); } }));
ok(!D20.length && dDec > 0, "stages 4–8 without the pack, " + dScan + " asks: past 20 only whole tens (" + dDec + " asks), only on the tens-and-ones kinds and Fill the path by tens; dots ≤ 20, color ≤ 15, lines ≤ 20, bonds ≤ 10, no path across a ten", D20.slice(0, 5));

// ── 5. the ask-kind table: the contract ─────────────────────────────────────────────────────────────────────────────
console.log("\n5. The ask-kind table");
const kindsSrc = [...nbBlock.matchAll(/mpAddKind\(\{ id: "(\w+)", tag: "[^"]*", form: "(\w+)", strands: \[([^\]]*)\], stages: \[(\d+), (\d+)\]/g)].map((m) => ({ id: m[1], form: m[2], strands: m[3], lo: +m[4] }));
ok(J(kindsSrc.map((k) => k.id)) === J(["dots", "color"]) && /mpMoreLess\("more", true\);\n  mpMoreLess\("less", false\);/.test(nbBlock) && /id: id, tag: "✏️ Make it", form: "make", strands: \["count"\], stages: \[3, 99\]/.test(nbBlock),
  "the first rows: dots in a frame, color N, one more, one less — all “make”; one more / less from stage 3");
// a later session adds a kind in its own block, after this one; the engine is not touched
const LATER = '  // TEST_KIND_START\n  mpAddKind({ id: "testbond", tag: "🔗 Bonds", form: "explain", strands: ["partwhole"], stages: [5, 99],\n' +
  '    value: function (c) { var m = /^(\\d+) and \\? make (\\d+)$/.exec(String(c.name || "")); return m ? { part: +m[1], whole: +m[2] } : null; },\n' +
  '    build: function (v, info, rnd, C) { var a = v.part, w = v.whole; return { ask: "Whole <b class=\\"mp-num\\">" + w + "</b>: one part is " + a + ".", say: "The whole is " + w + ". One part is " + a + ". Draw the other part.", work: "<div class=\\"mp-art\\"><svg class=\\"mp-svg\\" width=\\"200\\" height=\\"90\\"></svg></div>", guide: "The other part is " + (w - a) + ".", size: "m", shows: [w, a] }; } });\n' +
  '  var TEST_REFUSED = [mpAddKind({ id: "x1", form: "say", strands: ["numerals"], value: function () { return 1; }, build: function () {} }), mpAddKind({ id: "dots", form: "make", strands: ["numerals"], value: function () { return 1; }, build: function () {} }), mpAddKind({ id: "x2", form: "make", strands: [], value: function () { return 1; }, build: function () {} })];\n' +
  '  // TEST_KIND_END\n';
const SRC2 = afterKinds(LATER).replace("  window.HoweNotebooks = {", "  window.__mp = { refused: TEST_REFUSED, kinds: MP_KINDS.map(function (k) { return k.id; }) };\n  window.HoweNotebooks = {");
const c2 = { window: {}, console }; vm.createContext(c2); vm.runInContext(SRC2, c2);
ok(J(c2.window.__mp.refused) === J([false, false, false]) && J(c2.window.__mp.kinds.slice(0, 4).concat(c2.window.__mp.kinds.slice(-1))) === J(["dots", "color", "more", "less", "testbond"]), "mpAddKind refuses the drill's “say”, a second kind with the same id, a kind with no strand; a later kind joins the table", c2.window.__mp);
const r5 = gen(c2.window.HoweNotebooks, preK, ctxOf({ mathPlay: MPC[5] })), A5 = asksOf(pageOf(r5.student, "Math Play — Week")), K5 = keysOf(pageOf(r5.parent, "Grown-Up Guide — Math Play"));
ok(A5.filter((a) => a.kind === "testbond").length === 3 && K5.filter((k) => k.w === "this stage").length === 3 && K5.filter((k) => /look back/.test(k.w)).length === 2,
  "…and with it, a stage-5 kid gets three this-stage asks and two look-backs — the engine unchanged", A5.map((a) => a.kind));
ok(J(gen(c2.window.HoweNotebooks, preK, ctxOf({ mathPlay: MPC[3] }))) === J(gen(NEW, preK, ctxOf({ mathPlay: MPC[3] }))), "a kind that fits no card this stage changes nothing on the page");
// the room rule: a mix that would not fit never prints; the page takes what fits
const TALL = '  // TEST_TALL_START\n  MP_KINDS.length = 0; mpAddKind({ id: "tall", tag: "", form: "make", strands: ["numerals"], stages: [1, 99], value: function (c) { return /^\\d+$/.test(c.name) ? +c.name : null; },\n' +
  '    build: function (v) { return { ask: "T " + v, say: "T", work: "<div class=\\"mp-art\\" style=\\"height:180px\\"></div>", guide: "g", size: "xl", shows: [v] }; } });\n' +
  '  mpAddKind({ id: "short", tag: "", form: "make", strands: ["numerals"], stages: [1, 99], value: function (c) { return /^\\d+$/.test(c.name) ? +c.name : null; },\n' +
  '    build: function (v) { return { ask: "S " + v, say: "S", work: "<div class=\\"mp-art\\" style=\\"height:50px\\"></div>", guide: "g", size: "s", shows: [v] }; } });\n  // TEST_TALL_END\n';
const c3 = { window: {}, console }; vm.createContext(c3); vm.runInContext(afterKinds(TALL), c3);
const A6 = asksOf(pageOf(gen(c3.window.HoweNotebooks, preK, ctxOf({ mathPlay: MPC[1] })).student, "Math Play — Week"));
const room = A6.reduce((s, a) => s + ({ tall: 192, short: 64 }[a.kind]), 0);
const ROOM5 = 883 + 8 - 20 - 5 * 54;   // the block's measured room for five asks
ok(A6.length === 5 && room <= ROOM5 && A6.filter((a) => a.kind === "tall").length === 2, "the room rule: five asks whose room fits the page (two xl + three s = " + room + " px of " + ROOM5 + "), never five xl", A6.map((a) => a.kind));

// ── 6. pages fit ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n6. Pages fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  // the tallest mix the table can give: five "l" asks (one more / one less over ten, two frames a side)
  const tallM = { on: true, kid: "sam", stage: 3, label: "More & less", title: "Math Fluency Path", cards: [11, 12, 13, 14, 15, 16, 17, 18].map((n, i) => ({ deck: "Number Sense", name: "1 " + (i % 2 ? "less" : "more") + " than " + n, family: i % 2 ? "One less · to 20" : "One more · to 20", stage: 3, strand: "count", forms: ["place"] }))
    .concat([...Array(20)].map((_, i) => ({ deck: "Numbers", name: String(i + 1), family: "x", stage: 3, strand: "none", forms: [] }))) };   // held numbers that no kind uses: every ask is a two-frame one
  const ladder = { number: null };
  [1, 2, 3, 5].forEach((st) => KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => [DATES5, DATES3].forEach((dt) => {
    if (dt === DATES3 && lv.nbLevel) return;
    const r = gen(NEW, kid, ctxOf(Object.assign({ weekData: { dates: dt, tasks: [] }, mathPlay: MPC[st], kidName: lv.nbLevel ? "Maximiliana" : "Sam" }, lk, lv)));
    const nm = "stage " + st + " · " + (lk.notebookTheme || kid) + (lv.nbLevel ? " · K level" : "") + " · " + Object.keys(dt).length + "d";
    docs.push({ name: nm + " page", html: r.student, mp: true }); docs.push({ name: nm + " guide", html: r.parent, mp: true });
  }))));
  KL.forEach(([kid, lk]) => { const r = gen(NEW, kid, ctxOf(Object.assign({ mathPlay: tallM }, lk))); docs.push({ name: "five tall asks · " + (lk.notebookTheme || kid), html: r.student, mp: true, tall: true }); });
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2),Math.round(ar.left-r.left+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));});" +
    "out.push({w:worst,mp:pg.querySelectorAll('.mp-ask').length,kind:Array.from(pg.querySelectorAll('.mp-ask')).map(function(a){return a.className;}).join(' ')});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mathplay-"));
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
  const over = []; let pages = 0, mpPages = 0, worst = -1e9, tallSeen = 0;
  docs.forEach((d, i) => { res[i].forEach((v, p) => { pages++; if (v.mp) mpPages++; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " page " + p + " +" + v.w + "px"); if (d.tall && v.mp === 4 && !/mp-dots|mp-color/.test(v.kind)) tallSeen++; }); });
  console.log("  measured " + docs.length + " documents, " + pages + " pages (" + mpPages + " Math play pages); worst " + worst + "px");
  ok(!over.length && pages > 300 && mpPages >= 100, "every page and guide of a path kid's notebook fits, 0 px over, every ask's words and art inside its box, no art taller than its height class promises (stages 1, 2, 3, 5; every look; Pre-K and K levels; a long name; 5- and 3-day weeks)", over.slice(0, 6).join(" | "));
  ok(tallSeen === KL.length, "the tallest mix this table allows (a week of only two-frame one more / one less asks: the room rule takes four) fits in every look", tallSeen + " of " + KL.length);
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

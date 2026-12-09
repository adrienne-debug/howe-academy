// 📝 NBWORDING2 — two wording leftovers NBWORDING's review found; Mom's "Yes, fix them" (2026-12-07). Made-up kids only.
// Run: node test_nb_wording2.js
//  (a) the marks: NBWORDING2 on the two changed lines, no family or child name on them; the baselines = the trees with the two
//      lines put back as they were (exact text, each found once)
//  (1) the Notebook tab's line under the kid card: a kid in another family with no notebook of their own and a Pre-K look reads
//      "…from their drills" (was "his drills"), as a starter kid has since STARTERTIDY; that line is the only change on the tab.
//      A starter kid and the built-in notebook kids: the whole tab byte for byte. The Howe family's own roster (the app's default,
//      no family record): every kid's whole Notebook tab byte for byte, with and without a Pre-K look picked.
//  (2) the Math play Grown-Up Guide: "more than one right way to show it: look for the amount or the number, not neatness"
//      (was "more than one right drawing: look for the amount, not neatness"); every Math play build, stages 1–8, every Pre-K
//      look, the built-in Pre-K / K notebooks, paper and tablet = the baseline with only that sentence changed.
//      (The page still fits the sheet: test_nb_mathplay.js / test_nb_mp_*.js measure every guide in headless Chrome.)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), IX = rd("index.html"), FX = JSON.parse(rd("test_fixtures/living_demo_family.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = (x) => JSON.stringify(x), clone = (o) => JSON.parse(J(o));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const once = (s, a) => s.split(a).length - 1 === 1;
const rep1 = (s, a, b) => { if (!once(s, a)) throw new Error("not found once: " + a.slice(0, 90)); return s.replace(a, () => b); };

// ── (a) the marks ──
console.log("(a) the marks");
const tN = SRC.split("\n").filter((l) => /NBWORDING2/.test(l)), tI = IX.split("\n").filter((l) => /NBWORDING2/.test(l));
ok("notebooks.js: 1 NBWORDING2 line (the Math play guide's sentence)", tN.length === 1 && /more than one right way to show it/.test(tN[0]), tN.length);
ok("index.html: 1 NBWORDING2 line (the drills line, STARTERTIDY's)", tI.length === 1 && /drills — no personal info needed/.test(tI[0]) && /STARTERTIDY/.test(tI[0]), tI.length);
ok("no kid or family name on an NBWORDING2 line", !NAMES.test(tN.concat(tI).join("\n")));

// ── the baselines: the two lines as they were ──
const NB_NEW = "      'and there is more than one right way to show it: look for the amount or the number, not neatness. If it is off, count it together and let your child fix it, rather than doing it for them.</div>\\n' +   // NBWORDING2: fits every ask — some write or mark a number (was \"more than one right drawing: look for the amount\")\n";
const NB_OLD = "      'and there is more than one right drawing: look for the amount, not neatness. If it is off, count it together and let your child fix it, rather than doing it for them.</div>\\n' +\n";
const IX_NEW = "((meta.generic&&((typeof nbLadStarter===\"function\"&&nbLadStarter(sel))||!!(typeof nbLookOpts===\"function\"&&(nbLookOpts(sel)||{}).prek)))?'their':'his')+' drills — no personal info needed.</div>';   // STARTERTIDY: a starter kid's pronouns aren't known — \"their\" (was \"his\" for every kid) · NBWORDING2: so is a Pre-K-look kid's with no notebook of their own (was \"his\"; review 2026-12-07, Mom's \"Yes, fix them\")";
const IX_OLD = "((meta.generic&&typeof nbLadStarter===\"function\"&&nbLadStarter(sel))?'their':'his')+' drills — no personal info needed.</div>';   // STARTERTIDY: a starter kid's pronouns aren't known — \"their\" (was \"his\" for every kid)";
const BASE_NB = rep1(SRC, NB_NEW, NB_OLD), BASE_IX = rep1(IX, IX_NEW, IX_OLD);
ok("the baselines hold nothing of NBWORDING2, and keep every line count", !/NBWORDING2/.test(BASE_NB + BASE_IX) && BASE_NB.split("\n").length === SRC.split("\n").length && BASE_IX.split("\n").length === IX.split("\n").length);

// ── (1) the drills line in the whole app ──
console.log("(1) the Notebook tab: the line under the kid card");
const NB = (() => { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(SRC, c); return c.window.HoweNotebooks; })();
const GEN = NB.GENERATORS, BUILT = Object.keys(GEN), LOOKS = Object.keys(NB.themes || {});
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nbwording2-"));
fs.writeFileSync(path.join(dir, "index.html"), BASE_IX);
function boot(indexPath, family) {
  const clock = S.makeClock(Date.parse("2026-12-04T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family });
  vm.runInContext(SRC, dev.ctx);
  return { dev, sched, run: (e) => vm.runInContext(e, dev.ctx) };
}
const tabOf = (W, kid) => { W.run('tab="notebook"; nbSelectedKid=' + J(kid) + ";"); const el = { innerHTML: "" }; W.run("renderNotebook")(el); return el.innerHTML; };
const txt = (h) => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
const lineOf = (h) => (/[A-Z][a-z]+’s pages come straight from [a-z]+ drills — no personal info needed\./.exec(txt(h)) || [""])[0];
const swapBack = (h, N) => h.split(N + "’s pages come straight from their drills").join(N + "’s pages come straight from his drills");
(async function main() {
  // another family: made-up kids + the built-in notebook ids (no names typed)
  const ROSTER = [{ id: "pip", name: "Pip", color: "#5b3a8c", badge: "#eee", schoolAge: true },
    { id: "tib", name: "Tib", color: "#5b3a8c", badge: "#eee", schoolAge: true, grade: "K" },
    { id: "zed", name: "Zed", color: "#475569", badge: "#eee", schoolAge: true },
    { id: "sam", name: "Sam", color: "#1e3a5f", badge: "#eee", schoolAge: true, grade: "2" }]
    .concat(BUILT.map((id, i) => ({ id, name: id[0].toUpperCase() + id.slice(1), color: "#2d5a3d", badge: "#eee", schoolAge: true, grade: String(i + 1) })));
  const FAMILY = Object.assign({}, FX.family, { roster: ROSTER });
  const NOW = boot(path.join(__dirname, "index.html"), FAMILY), BEF = boot(path.join(dir, "index.html"), FAMILY), WORLDS = [NOW, BEF];
  for (const W of WORLDS) { W.dev.momOn(); await W.sched.drain(); }
  ok("another family (not Howe), the made-up kids on the starter label", WORLDS.every((W) => W.run("HA_IS_HOWE") === false) &&
    ["pip", "tib", "zed", "sam"].every((k) => NOW.run("!!(NB_KIDS.find(x=>x.k===" + J(k) + ")||{}).generic") === true));
  for (const lk of LOOKS) {
    for (const W of WORLDS) W.run("notebookSettings.pip={notebookTheme:" + J(lk) + "}; notebookSettings.tib={notebookTheme:" + J(lk) + "};");
    const bad = [];
    for (const [k, N] of [["pip", "Pip"], ["tib", "Tib"]]) {
      const n = tabOf(NOW, k), b = tabOf(BEF, k);
      if (!(NOW.run("nbLookOpts(" + J(k) + ").prek") === true && NOW.run("nbLadStarter(" + J(k) + ")") === false)) bad.push(k + ": not a Pre-K-look kid");
      if (lineOf(n) !== N + "’s pages come straight from their drills — no personal info needed.") bad.push(k + " now: " + lineOf(n));
      if (lineOf(b) !== N + "’s pages come straight from his drills — no personal info needed.") bad.push(k + " before: " + lineOf(b));
      if (swapBack(n, N) !== b || n === b) bad.push(k + ": the tab differs elsewhere");
    }
    ok("look " + lk + ": Pip (no grade) and Tib (grade K), Pre-K look, no notebook of their own: “…from their drills” (was “his drills”); the only change on the tab", !bad.length, bad);
  }
  for (const W of WORLDS) W.run("delete notebookSettings.pip; delete notebookSettings.tib;");
  {
    const bad = [];
    for (const [k, N] of [["zed", "Zed"], ["sam", "Sam"]]) { const n = tabOf(NOW, k), b = tabOf(BEF, k); if (n !== b || lineOf(n) !== N + "’s pages come straight from their drills — no personal info needed.") bad.push(k); }
    ok("starter kids (Zed no grade, Sam 2nd): “their drills” as before (STARTERTIDY), the whole tab byte for byte", !bad.length && NOW.run('nbLadStarter("zed")') === true, bad);
    const bd = BUILT.filter((k) => tabOf(NOW, k) !== tabOf(BEF, k));
    ok("the built-in notebook kids (" + BUILT.length + ") in another family: the whole Notebook tab byte for byte", !bd.length, bd);
  }

  // the Howe family's own roster: the app's default, no family record
  const HN = boot(path.join(__dirname, "index.html"), undefined), HB = boot(path.join(dir, "index.html"), undefined), HW = [HN, HB];
  for (const W of HW) { W.dev.momOn(); await W.sched.drain(); }
  const hk = HN.run("NB_KIDS.map(x=>x.k)");
  ok("the Howe roster boots (HA_IS_HOWE), every kid has a notebook of their own", HW.every((W) => W.run("HA_IS_HOWE") === true) && hk.length >= 4 && HN.run("NB_KIDS.every(x=>!x.generic)") === true, hk.length);
  const hd = [];
  for (const lk of [null].concat(LOOKS)) {
    for (const W of HW) W.run(lk ? "hk_=NB_KIDS.map(x=>x.k); hk_.forEach(k=>{ notebookSettings[k]=Object.assign(notebookSettings[k]||{},{notebookTheme:" + J(lk) + "}); });" : "");
    hk.forEach((k) => { const n = tabOf(HN, k); if (n.length < 2000 || !/pages come straight from|Personal info/.test(n) || n !== tabOf(HB, k)) hd.push((lk || "own look") + ":" + hk.indexOf(k) + ":" + n.length); });
  }
  ok("the Howe roster: every kid's whole Notebook tab byte for byte (their own look, and with each Pre-K look picked)", !hd.length, hd);
  fs.rmSync(dir, { recursive: true, force: true });

  // ── (2) the Math play guide ──
  console.log("(2) the Math play Grown-Up Guide");
  const OLD = (() => { const c = { window: {}, console }; vm.createContext(c); vm.runInContext(BASE_NB, c); return c.window.HoweNotebooks; })();
  const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
  // ctx.mathPlay for stages 1–8 from the app's own wire over the starter path (test_nb_mp_joined.js's harness)
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(IX, n)).join("\n");
  const VOCAB = IX.slice(IX.indexOf("const MAST_VOCAB_DEFS={"), IX.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
  const SU = IX.slice(IX.indexOf("// STARTER_UNITS_START"), IX.indexOf("// STARTER_UNITS_END"));
  const WIRE = IX.slice(IX.indexOf("// NB_MATHPLAY_WIRE_START"), IX.indexOf("// NB_MATHPLAY_WIRE_END"));
  const PACK = fnSrc(IX, "_mfpNum100Cards");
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
  const packed = (M) => Object.assign({}, M, { cards: M.cards.concat(Wd._mfpNum100Cards().map((c) => ({ deck: "Numbers", name: c.name, family: c.family, strand: "numerals", forms: Wd.NS_STRAND_FORMS.numerals.slice() }))) });
  ok("ctx.mathPlay for stages 1–8 from the app's own wire", [1, 2, 3, 4, 5, 6, 7, 8].every((n) => MPC[n] && MPC[n].on && MPC[n].cards.length));
  const pkKids = BUILT.filter((k) => GEN[k].prek);
  const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" };
  const ALL_ON = { nbLowercase: true, nbFindIt: true, nbTeens: true, nbShapesAhead: true, nbSkipNoSchoolDays: false };
  const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: [], extraPages: {} }, extra || {});
  const NEWS = "and there is more than one right way to show it: look for the amount or the number, not neatness.";
  const OLDS = "and there is more than one right drawing: look for the amount, not neatness.";
  const guideOf = (o) => { const p = o.parent || "", i = p.indexOf('<div class="page-label">Grown-Up Guide — Math Play</div>'); return i < 0 ? "" : p.slice(i); };
  {
    const o = NB.generate(pkKids[0], ctxOf({ mathPlay: MPC[3] })), g = guideOf(o);
    ok("the guide page prints and reads: “…Nothing on the page is filled in, " + NEWS + " If it is off, count it together…”",
      !!g && g.indexOf("Nothing on the page is filled in, " + NEWS + " If it is off, count it together") >= 0 && g.indexOf(OLDS) < 0);
    ok("the baseline's guide had the old sentence (the slip this fixes)", guideOf(OLD.generate(pkKids[0], ctxOf({ mathPlay: MPC[3] }))).indexOf(OLDS) >= 0);
    ok("the new sentence supplies nothing the child must produce (no number, no answer) and guesses no he / she", !/\d/.test(NEWS) && !/\b(he|she|him|her|his)\b/i.test(NEWS));
  }
  const both = (o) => (o.student || "") + "\n<<PARENT>>\n" + (o.parent || "");
  const KL = pkKids.map((k) => [k, {}]).concat(LOOKS.map((lk) => ["kidt", { notebookTheme: lk }]));
  const bad = []; let n = 0, withGuide = 0;
  for (let st = 1; st <= 8; st++) for (const M of [MPC[st], packed(MPC[st])]) for (const [kid, lk] of KL) for (const ex of [{}, { nbLevel: ALL_ON }, { nbPageTags: true }]) {
    const c = ctxOf(Object.assign({ mathPlay: M }, lk, ex)), a = both(NB.generate(kid, clone(c))), b = both(OLD.generate(kid, clone(c)));
    n++; if (a.indexOf(NEWS) >= 0) withGuide++;
    if (a !== b.split(OLDS).join(NEWS) || (b.indexOf(OLDS) >= 0 && a === b)) bad.push(st + ":" + (lk.notebookTheme || BUILT.indexOf(kid)) + ":" + J(ex));
  }
  ok("every Math play build (" + n + ": stages 1–8, ± the 21–100 pack, the built-in Pre-K / K notebooks and every Pre-K look, levels off / on, paper / tablet) = the baseline with only that sentence changed", !bad.length && withGuide === n, [bad.slice(0, 6), withGuide, n]);
  const off = BUILT.concat(["kidt", "kidz"]).filter((k) => both(NB.generate(k, ctxOf())) !== both(OLD.generate(k, ctxOf())));
  ok("without Math play, every built-in notebook, a Pre-K-look kid and a starter kid: byte for byte", !off.length, off);

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

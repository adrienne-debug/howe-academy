// 🎨 LR3_TOKFIX — the 4th- and 6th-grade "Read and answer" pages print the colours they had before the 1st-grade colour sets
// (Mom 2026-11-30: "Yes, fix it"). LU_LOOKA (#551, commit 805e6683) made three of LR_CSS's typed colours 1st-grade palette
// tokens ({{lu:goldLine}} once, {{lu:whiteName}} twice). lr3Css reuses LR_CSS for the older notebooks, and only the 1st-grade
// build paints {{lu:…}}, so the raw token reached their CSS: no border on the instructions box, dark question numbers.
// Run: node test_lr3_tokens.js
//   (a) the baseline — THIS tree with the LR3_TOKFIX block cut out and its one call put back (built below, no git) — shows
//       {{lu: on a 4th- and a 6th-grade Read and answer page (the test can see the bug)
//   (b) with the fix, no {{ anywhere in any notebook's output (every builder, so the 1st-grade, 4th-grade, 6th-grade and
//       Pre-K ones), reading ladder off and on (plain, write-first one/both, every level band), across every colour set
//   (c) the 4th/6th-grade pages carry the pre-#551 literals (#e8d9a8, white, white) — and are byte for byte the baseline with
//       just those three LR_CSS values typed back as they were before #551, every set and fixture
//   (d) the 1st-grade notebook (every one of its sets) and the Pre-K ones are byte for byte the baseline (main)
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// LR3_LOOKSETS (2026-12-01, Mom "Yes, build it") now sends these three colours through each older notebook's own colour set.
// This test checks LR3_TOKFIX itself, so it reads the tree with the LR3_LOOKSETS block cut and lr3Css's call put back;
// test_lr3_looksets.js covers the sets. (b) also runs on the real tree: no raw token there either.
// STARTER_LADDERS (2026-12-02) is a later block built on this one (the starter notebook prints the ladders; its own test is
// test_starter_ladders.js, which proves every other notebook byte for byte): it is cut from the file here, so this slice is tested alone.
const cutSL = (s) => { const a = s.indexOf("  // STARTER_LADDERS_START"), b = s.indexOf("  // STARTER_LADDERS_END\n"); if (a > 0 && b > a) s = s.slice(0, a) + s.slice(b + "  // STARTER_LADDERS_END\n".length); return s.split("\n").filter((l) => !/\/\/ STARTER_LADDERS/.test(l)).join("\n"); };
// 📖 READWAIT (2026-12-23, test_read_wait.js): Read and answer waiting for the Story Words Path is taken out of notebooks.js first
const REAL = cutSL(require("./test_fixtures/read_wait_out.js").nb(rd("notebooks.js")));
const LS0 = REAL.indexOf("  // LR3_LOOKSETS_START"), LS1 = REAL.indexOf("  // LR3_LOOKSETS_END\n");
const SRC = (REAL.slice(0, LS0) + REAL.slice(LS1 + "  // LR3_LOOKSETS_END\n".length)).replace("lr3SetFix(LR_CSS, k)", "lr3LuFix(LR_CSS)");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const load = (code) => { const w = {}; new Function("window", code)(w); return w.HoweNotebooks; };

// The colours the Read and answer sheet had before #551 (git show 805e6683 -- notebooks.js: "-  .lr-how { … border:1.5px solid
// #e8d9a8 …", "-  .lr-n { … color:white …", "-  .lr-l { … background:white …").
const PRE = { goldLine: "#e8d9a8", whiteName: "white" };

// ── the block and the baselines ─────────────────────────────────────────────────────────────────────────────────────
console.log("the block and the baselines");
const S = "  // LR3_TOKFIX_START", E = "  // LR3_TOKFIX_END\n", CALL = "lr3LuFix(LR_CSS)";
const b0 = SRC.indexOf(S), b1 = SRC.indexOf(E);
const lc = SRC.indexOf("  function lr3Css(k) {");
ok("one LR3_TOKFIX block, marked start and end, right before lr3Css (inside NBLADREAD3)", b0 > 0 && b1 > b0 && SRC.indexOf(S, b0 + 1) < 0 &&
  SRC.indexOf(E, b1 + 1) < 0 && lc === b1 + E.length && SRC.lastIndexOf("NBLADREAD3_START", b0) > SRC.lastIndexOf("NBLADREAD3_END", b0));
ok("its comment names no 1st-grade token or look marker (test_lu_looka's baseline must hold none)", !/\{\{lu:|LU_LOOKA|#\d{3}\b/.test(SRC.slice(b0, b1)));
ok("its one call: lr3Css's older-notebook CSS (the 1st-grade path is untouched)", SRC.split(CALL).length === 2 && SRC.indexOf(CALL) > lc &&
  SRC.indexOf(CALL) < SRC.indexOf("\n  }\n", lc) && /if \(lread\) luCss \+= LR_CSS;/.test(SRC));
const blk = SRC.slice(b0, b1 + E.length);
ok("the block writes nothing and reads no DOM", !/db\.|firebase|document\.|window\./i.test(blk.replace(/^\s*\/\/.*$/gm, "")));
const BASE = (SRC.slice(0, b0) + SRC.slice(b1 + E.length)).replace(CALL, "LR_CSS");   // = main
const l0 = BASE.indexOf("  var LR_CSS = "), l1 = BASE.indexOf("Object.keys(LR_SIZES)", l0);
const lrOld = BASE.slice(l0, l1);
ok("main's LR_CSS holds exactly the three tokens (goldLine once, whiteName twice) and no other", JSON.stringify(lrOld.match(/\{\{[^}]*\}\}/g)) ===
  JSON.stringify(["{{lu:goldLine}}", "{{lu:whiteName}}", "{{lu:whiteName}}"]));
// pre-#551 for these three values: the baseline with them typed back into LR_CSS as literals
const PRESRC = BASE.slice(0, l0) + lrOld.replace(/\{\{lu:(\w+)\}\}/g, (m, n) => PRE[n]) + BASE.slice(l1);
const NB = load(SRC), OLD = load(BASE), PRENB = load(PRESRC);
const builderOf = (k) => NB.GENERATORS[k].build.name;
const KIDS = Object.keys(NB.GENERATORS);
const OLDER = KIDS.filter((k) => /^generate(Ellis|Lincoln)$/.test(builderOf(k)));      // the 4th- and 6th-grade notebooks
const FIRST = KIDS.filter((k) => builderOf(k) === "generateLucy");
const PREK = KIDS.filter((k) => NB.notebookOptions(k, {}).prek);
ok("found the 4th- and 6th-grade notebooks, the 1st-grade one and the Pre-K ones by their builders", OLDER.length === 2 && FIRST.length === 1 && PREK.length >= 1 &&
  PREK.some((k) => builderOf(k) === "generateJulian"), KIDS.map(builderOf));

// ── fixtures: reading ladder off and on (as index.html hands it over, nbLadderCtx) ────────────────────────────────────
const READ = JSON.parse(rd("ladders/read_and_answer.json")), TR = NB.ladders.track("reading", READ);
const rl = (lv, wf) => { const st = { on: true, lv, opt: false, cur: null, days: null }; return { reading: Object.assign({}, st, { lvFrom: "saved", ready: true, wf: wf || "", next: NB.ladders.next(TR, st, 12, 2) }) }; };
const dates = { monday: "November 16, 2026", tuesday: "November 17, 2026", wednesday: "November 18, 2026", thursday: "November 19, 2026", friday: "November 20, 2026" };
const base = (extra) => Object.assign({ weekNum: "week12", weekDates: "Nov 16–20, 2026", weekData: { dates, tasks: [] }, extraPages: {} }, extra || {});
const FIX = {
  off: base(), offLadder: base({ ladders: { reading: { on: false } } }),
  g1: base({ ladders: rl("g1") }), g3both: base({ ladders: rl("g3", "both") }), g4: base({ ladders: rl("g4") }),
  g5one: base({ ladders: rl("g5", "one") }), g6: base({ ladders: rl("g6") }), g78both: base({ ladders: rl("g78", "both") })
};
const ON = Object.keys(FIX).filter((f) => !/^off/.test(f));
const looksOf = (k) => [undefined].concat(NB.notebookOptions(k, {}).looks.map((l) => l.key));
const ctxOf = (f, t) => t === undefined ? FIX[f] : Object.assign({}, FIX[f], { notebookTheme: t });
const out = (N, k, f, t) => JSON.stringify(N.generate(k, ctxOf(f, t)));
const RA = /Read and Answer — |READ AND ANSWER/;

// ── (a) the bug, on the baseline ────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the baseline (main) shows the raw tokens on the 4th/6th-grade Read and answer pages");
OLDER.forEach((k) => {
  const o = OLD.generate(k, FIX.g4), n = NB.generate(k, FIX.g4);
  const toks = o.student.match(/\{\{lu:\w+\}\}/g) || [];
  ok(builderOf(k) + ": a Read and answer page prints (reading ladder on)", RA.test(o.student) && RA.test(n.student));
  ok(builderOf(k) + ": main's CSS carries {{lu:goldLine}} + {{lu:whiteName}} ×2 in its .lr-how / .lr-n / .lr-l rules",
    JSON.stringify(toks) === JSON.stringify(["{{lu:goldLine}}", "{{lu:whiteName}}", "{{lu:whiteName}}"]) &&
    /\.lr-how \{[^}]*\{\{lu:goldLine\}\}/.test(o.student) && /\.lr-n \{[^}]*\{\{lu:whiteName\}\}/.test(o.student) && /\.lr-l \{[^}]*\{\{lu:whiteName\}\}/.test(o.student), toks);
  ok(builderOf(k) + ": …and with the fix, none", !/\{\{/.test(n.student) && !/\{\{/.test(n.parent));
});

// ── (b) no token anywhere, any notebook, any set, ladder off or on ──────────────────────────────────────────────────
console.log("(b) no {{ in any notebook's output — every builder, every colour set, reading ladder off and on");
let runs = 0, bad = [], raPages = 0;
KIDS.forEach((k) => looksOf(k).forEach((t) => Object.keys(FIX).forEach((f) => {
  const s = out(NB, k, f, t); runs++;
  if (s.indexOf("{{") >= 0) bad.push(builderOf(k) + "/" + f + "/" + t + ": " + s.slice(s.indexOf("{{") - 40, s.indexOf("{{") + 30));
  if (OLDER.indexOf(k) >= 0 && ON.indexOf(f) >= 0 && RA.test(s)) raPages++;
})));
ok(runs + " builds (" + KIDS.length + " notebooks × their sets × " + Object.keys(FIX).length + " fixtures): no {{ in student, parent or anything else returned", !bad.length, bad.slice(0, 3));
ok("every reading-on build of the 4th/6th-grade notebooks printed a Read and answer page (" + raPages + ")", raPages === OLDER.reduce((a, k) => a + looksOf(k).length * ON.length, 0));
{ const REALNB = load(REAL); let rRuns = 0, rBad = [];
  KIDS.forEach((k) => looksOf(k).forEach((t) => Object.keys(FIX).forEach((f) => { const s = out(REALNB, k, f, t); rRuns++; if (s.indexOf("{{") >= 0) rBad.push(builderOf(k) + "/" + f + "/" + t); })));
  ok("the real tree (with LR3_LOOKSETS): " + rRuns + " builds, no {{ anywhere", LS0 > 0 && LS1 > LS0 && !rBad.length, rBad.slice(0, 3)); }

// ── (c) the 4th/6th-grade pages: the pre-#551 colours, byte for byte ──────────────────────────────────────────────────
console.log("(c) the 4th/6th-grade Read and answer pages carry the pre-#551 colours");
OLDER.forEach((k) => {
  const s = NB.generate(k, FIX.g4).student, rule = (c) => (s.match(new RegExp("\\." + c + " \\{[^}]*\\}")) || [""])[0];
  ok(builderOf(k) + ": .lr-how border 1.5px solid #e8d9a8; .lr-n color white; .lr-l background white",
    /border:1\.5px solid #e8d9a8;/.test(rule("lr-how")) && /color:white;/.test(rule("lr-n")) && /background:white;/.test(rule("lr-l")), [rule("lr-how"), rule("lr-n"), rule("lr-l")]);
});
let preBad = [], preRuns = 0;
OLDER.forEach((k) => looksOf(k).forEach((t) => Object.keys(FIX).forEach((f) => { preRuns++; if (out(NB, k, f, t) !== out(PRENB, k, f, t)) preBad.push(builderOf(k) + "/" + f + "/" + t); })));
ok(preRuns + " builds of the 4th/6th-grade notebooks (every set × every fixture): byte for byte main with only those three LR_CSS values typed back as before #551", !preBad.length, preBad.slice(0, 4));
let offBad = [];
OLDER.forEach((k) => looksOf(k).forEach((t) => ["off", "offLadder"].forEach((f) => { if (out(NB, k, f, t) !== out(OLD, k, f, t)) offBad.push(builderOf(k) + "/" + f + "/" + t); })));
ok("reading ladder off: the 4th/6th-grade notebooks are byte for byte main, every set", !offBad.length, offBad);
ok("the same three values are the 1st-grade notebook's own look (LU_LOOKA kept its own look byte for byte)",
  FIRST.every((k) => { const s = NB.generate(k, FIX.g1).student; return /\.lr-how \{[^}]*border:1\.5px solid #e8d9a8;/.test(s) && /\.lr-n \{[^}]*color:white;/.test(s) && /\.lr-l \{[^}]*background:white;/.test(s); }));

// ── (d) everyone else: unchanged ──────────────────────────────────────────────────────────────────────────────────
console.log("(d) the 1st-grade notebook (every set) and the Pre-K notebooks: byte for byte main");
let sameBad = [], sameRuns = 0;
KIDS.filter((k) => OLDER.indexOf(k) < 0).forEach((k) => looksOf(k).forEach((t) => Object.keys(FIX).forEach((f) => { sameRuns++; if (out(NB, k, f, t) !== out(OLD, k, f, t)) sameBad.push(builderOf(k) + "/" + f + "/" + t); })));
ok(sameRuns + " builds: identical to main (1st grade: own + " + (looksOf(FIRST[0]).length - 2) + " colour sets; Pre-K: every look)", !sameBad.length, sameBad.slice(0, 4));
ok("the 1st-grade notebook offers its own look + four colour sets, all covered above", looksOf(FIRST[0]).length === 6);
ok("the 1st-grade notebook prints Read and answer pages in the reading-on fixtures", FIRST.every((k) => RA.test(NB.generate(k, FIX.g1).student)));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🎨 Looks for the 4th-grade notebook, stage A — colours (EL_LOOKA, her build order 2026-11-23/24: the older notebooks get looks
// in the plan's stages; stage A only: "the notebook's colours read from the look's palette; byte for byte the same for the look the
// kid has today; nothing prints differently until another look is picked"; on this notebook "Yes, keep his" — its own robot look
// stays word for word). Mirrors test_lu_looka.js. Run: node test_el_looka.js
//   (a) nothing saved (or "", null, a Pre-K look key, a 1st-grade set key, an unknown key) → student and parent pages byte for
//       byte the baseline: THIS tree with every EL_LOOKA block cut out and the folded colour literals put back (built below, no
//       git) — across fixtures that turn on every optional part (all four extra pages, a unit insert, the Spelling page, Daily
//       Grams + their answer pages, Mom's four banks, the reading ladder's Read and answer pages and write-first days, pace
//       ahead/behind/on, last week's chips, the tablet's page tags, a 4-day week)
//   (b) every colour set changes colours only: strip every colour value from two builds and the rest is identical — same pages,
//       order, words, sizes, pictures (the logo and every robot word stay)
//   (c) no colour literal is left in the notebook's own code outside the palette; every token has a value in every set
//   (d) contrast: text on each card colour, and the print tints on white, keep today's ratios on every set
//   (e) the picker: the notebook offers its sets through notebookOptions (the one look card), saved keys read back, every other
//       notebook's offer and build unchanged; unit pages printed from the Units tab follow the look; no Kids' Corner card
//   (f) page fit: every page of every fixture on every set, built in headless Google Chrome — the same element heights as its
//       own look, page for page, and no page overflows (skipped when Chrome is not installed; set CHROME_BIN for another path)
const fs = require("fs"), path = require("path"), os = require("os");
const file = path.join(__dirname, "notebooks.js");
const src = fs.readFileSync(file, "utf8");
const load = (code) => { const w = {}; new Function("window", "document", code)(w, {}); return w.HoweNotebooks; };
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + d : "")); } }
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;

// ── the blocks, and the baseline built from them ─────────────────────────────────────────────────────────────────────
console.log("the blocks and the baseline");
const S = "// EL_LOOKA_START", E = "// EL_LOOKA_END";
const blocks = []; { let i = 0; while ((i = src.indexOf(S, i)) >= 0) { const j = src.indexOf(E, i); blocks.push([src.lastIndexOf("\n", i) + 1, src.indexOf("\n", j) + 1]); i = j; } }
ok(blocks.length === 7 && src.split(E).length - 1 === 7 && blocks.every((b, n) => b[1] > b[0] && (n === 0 || b[0] > blocks[n - 1][1])), "seven EL_LOOKA blocks, each marked start and end", blocks.length);
const blockTxt = blocks.map(b => src.slice(b[0], b[1])).join("");
ok(!NAMES.test(blockTxt), "no kid or family name in the new code", (blockTxt.match(NAMES) || [])[0]);
const testTxt = fs.readFileSync(__filename, "utf8").split("\n").filter(l => !/^const NAMES =/.test(l)).join("\n");
ok(!NAMES.test(testTxt), "this test names no real kid or family", (testTxt.match(NAMES) || [])[0]);
// the palette block runs with the 1st-grade block's colour helpers (luShift and friends — reused, not copied)
const LUB = (() => { const a = src.indexOf("  // LU_LOOKA_START — 🎨 looks for the 1st-grade notebook"), b = src.indexOf("// LU_LOOKA_END", a); return src.slice(a, b); })();
const PB = blocks.map(b => src.slice(b[0], b[1])).find(t => /var EL_PAL = \{/.test(t));
ok(!!PB && /luShift\(/.test(PB) && !/function luShift/.test(PB), "the palette block re-hues with the 1st-grade helper luShift (no second copy)");
const K = new Function(LUB + PB + "\nreturn { EL_PAL: EL_PAL, EL_LOOKS: EL_LOOKS, elLookPalette: elLookPalette, elLookKey: elLookKey, luRgbOf: luRgbOf, luLum: luLum };")();
const OWN = K.elLookPalette("");
let cut = src; for (let n = blocks.length - 1; n >= 0; n--) cut = cut.slice(0, blocks[n][0]) + cut.slice(blocks[n][1]);
const TOK = /\{\{(el|EL):(\w+)(?:@([\d.]+))?\}\}/g;
const tokens = require("./test_fixtures/el_room_out.js").nb(cut).match(TOK) || [];   // ✍️ ELROOM (2026-12-28, test_el_room.js) adds one rule color of its own, so the count is taken without it; the looks below still run with it
const put = (c, n, a) => { let v = OWN[n]; if (a != null) { const x = K.luRgbOf(v); v = "rgba(" + x.r + "," + x.g + "," + x.b + "," + a + ")"; } return c === "EL" ? v.toUpperCase() : v; };
const baseSrc = cut.replace(TOK, (m, c, n, a) => put(c, n, a));
ok(tokens.length === 223 && !/\{\{(el|EL):/.test(baseSrc) && !/EL_LOOKA|elPaint|elLook|EL_PAL|lookUnitTheme/.test(baseSrc.replace(/\/\/ LN_LOOKA_START[\s\S]*?\/\/ LN_LOOKA_END/g, "").replace(/\/\/ NBLOOKS_START[\s\S]*?\/\/ NBLOOKS_END/g, ""))   /* hub 2026-11-30: the 6th-grade look (LN_LOOKA) has its own lookUnitTheme — not this look's; nor the library notebooks' looks (NBLOOKS, 2026-12-15) */, "baseline: blocks cut, 223 colour literals put back (LR3_LOOKSETS added 2, 2026-12-01; NB_SCORECARD 2026-12-02 drew the parent page's four score cards from one template: 9 → 4), nothing of the look left", tokens.length);
const NB = load(src), OLD = load(baseSrc);
const kidsOf = (N) => Object.keys(N.GENERATORS).filter(k => N.GENERATORS[k].build && N.GENERATORS[k].build.name === "generateEllis");
const KID = kidsOf(NB)[0];
ok(kidsOf(NB).length === 1 && kidsOf(OLD)[0] === KID, "one notebook builder is the 4th-grade notebook (found by its builder, not a name)");
const gen = (N, c) => N.generate(KID, c);

// ── fixtures that turn on every optional part ────────────────────────────────────────────────────────────────────────
const dates = { monday: "November 16, 2026", tuesday: "November 17, 2026", wednesday: "November 18, 2026", thursday: "November 19, 2026", friday: "November 20, 2026" };
const who = KID;
const tasks = [].concat.apply([], Object.keys(dates).map(d => [
  { who, day: d, title: "📖 Reading — chapter 4", time: "9:00 AM", mom: "none" }, { who, day: d, title: "🧮 Math — lesson 52", time: "9:30 AM", mom: "required" },
  { who, day: d, title: "✏️ Spelling", time: "10:00 AM", mom: "maybe" }, { who, day: d, title: "🎨 Art", time: "1:00 PM" }]));
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const allOn = { allAboutMe: { on: true, days: { monday: true } }, moneyLife: { on: true }, memoryCivics: { on: true, days: { wednesday: true } }, notes: { on: true } };
const unit = { emoji: "🐢", title: "Sea Turtles", learning: [{ name: "Shell", emoji: "🐚" }, { name: "Flipper" }], learned: [{ name: "Egg" }], next: [{ name: "Beach" }], days: { tuesday: true } };
const dg = () => { const pages = { day: {}, ans: {} }, dayAns = {}; for (let d = 1; d <= 12; d++) { if (d !== 3) pages.day[d] = PNG; dayAns[d] = d < 8 ? [197] : [198]; } pages.ans[197] = PNG;
  return { book: "dgTest", title: "Daily Grams Grade 4", total: 12, cursor: null, ansMeta: { 197: { first: 1, last: 8, cont: true }, 198: { first: 9, last: 12, cont: false } }, dayAns, pages }; };
const ld = f => Object.values(JSON.parse(fs.readFileSync(path.join(__dirname, KID + "_" + f + "_bank.json"), "utf8"))).sort((a, b) => a.o - b.o);
const cursor = { week: 12, day: 1, adv: 5, from: 12 };
const banks = { wordBank: { label: "", cursor, words: ld("word") }, cogatBank: { cursor, items: ld("cogat") }, convBank: { cursor, items: ld("conv") }, quantBank: { cursor, items: ld("quant") } };
const READ = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "read_and_answer.json"), "utf8")), TR = NB.ladders.track("reading", READ);
const rl = (lv, wf) => { const st = { on: true, lv: lv, opt: false, cur: null, days: null }; return { reading: Object.assign({}, st, { lvFrom: "saved", ready: true, wf: wf || "", next: NB.ladders.next(TR, st, 12, 2) }) }; };
const base = (extra) => Object.assign({ weekNum: "week12", weekDates: "Nov 16–20, 2026", weekData: { dates, tasks }, extraPages: {} }, extra || {});
const full = (extra) => base(Object.assign({ extraPages: allOn, units: [unit], dailyGrams: dg(), personal: { address: ["12 Elm Road", "Springfield"], phone: "555-0100" },
  weekNotes: ["Short day Wednesday."], prevSummary: { tasks_done: 20, tasks_total: 25, pct: 80, days_done: 4, carried_over: 2, subjects_done: ["Math", "Art"], subjects_behind: ["Reading"] },
  pace: [{ subject: "Math", pct: 60, status: "ahead" }, { subject: "Reading", pct: 30, status: "behind" }, { subject: "Writing", pct: 45, status: "on" }] }, extra || {}));
const FIX = {
  plain: base(),
  full: full(),
  banks: full(banks),
  spelling: full({ spelling: { title: "Spelling", sections: [{ label: "Mon–Tue", lesson: 3, words: ["cat", "hat", "sat"] }], practice: ["mat"] } }),
  reading: full(Object.assign({ ladders: rl("g4") }, banks)),
  writeFirst: full({ ladders: rl("g4", "both") }),
  tablet: full({ nbPageTags: true }),
  fourDays: full({ weekData: { dates: { monday: dates.monday, tuesday: dates.tuesday, wednesday: dates.wednesday, thursday: dates.thursday }, tasks } })
};
const fo = gen(NB, FIX.full), fb = gen(NB, FIX.banks), fr = gen(NB, FIX.reading), fw = gen(NB, FIX.writeFirst);
ok([/All About Me/i, /Money/, /Memory/, /Notes/, /Extra pages today:|Pages to do today:/, /Sea Turtles/, /Daily Grams Grade 4/, /sched-mom-req/, /sched-mom-maybe/, /Still Going/, /Behind/, /Ahead/].every(re => re.test(fo.student)) &&
  /Daily Grams Grade 4 · <span[^>]*>Answer key/.test(fo.parent) && /Spelling/.test(gen(NB, FIX.spelling).student),
  "the full fixture prints every optional part (4 extra pages + the strip, a unit insert, Daily Grams + answer page, Mom-required/maybe rows, pace and chips; Spelling in its twin)");
ok(fb.wordBankCursor && fb.cogatBankCursor && fb.convBankCursor && fb.quantBankCursor, "the banks fixture prints from Mom's four banks");
ok(/lr-psg/.test(fr.student) && /lr-wl/.test(fw.student) && /\(BACK\)/.test(fw.student) && /lr-kbody/.test(fr.parent), "the reading ladder prints Read and answer pages (and write-first lines + backs) and its parent page");

console.log("(a) nothing saved → byte for byte today's notebook");
const SAME = [undefined, null, "", "  ", "dino", "construction", "space", "forest", "col-ocean", "col-horses", "col-nope", "robots", "plain"];
let sameBad = [];
Object.keys(FIX).forEach(f => {
  const b = gen(OLD, FIX[f]);
  SAME.forEach(t => {
    const o = gen(NB, Object.assign({}, FIX[f], t === undefined ? {} : { notebookTheme: t }));
    if (o.student !== b.student || o.parent !== b.parent || JSON.stringify(Object.assign({}, o, { student: 0, parent: 0 })) !== JSON.stringify(Object.assign({}, b, { student: 0, parent: 0 }))) sameBad.push(f + "/" + t);
  });
});
ok(!sameBad.length, Object.keys(FIX).length + " fixtures × " + SAME.length + " saved values (none, blank, a Pre-K look, a 1st-grade set, unknown): student, parent and every cursor identical", sameBad.slice(0, 4).join(", "));
ok(gen(NB, Object.assign({}, FIX.full, { theme: "col-space", notebookTheme: "" })).student !== fo.student, "ctx.theme picks a set too, as it does for the other looks");

// ── (b) colours only ─────────────────────────────────────────────────────────────────────────────────────────────────
console.log("(b) a colour set changes colours only");
const SETS = K.EL_LOOKS.filter(l => l.key);
ok(JSON.stringify(K.EL_LOOKS.map(l => l.key)) === '["","col-plain","col-space","col-forest"]', "the sets: its own, 📓 Plain, 🚀 Space, 🌲 Forest", K.EL_LOOKS.map(l => l.key).join());
ok(K.EL_LOOKS.slice(1).every(l => / colors$/.test(l.label)) && K.EL_LOOKS[0].label === "🤖 Robots", "its own look keeps its label; each new set is named as a colour set (\"… colors\")");
const COLOR_RE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g;
const norm = (h) => h.replace(COLOR_RE, "‹c›");
let onlyBad = [], changed = 0;
SETS.forEach(L => Object.keys(FIX).forEach(f => {
  const own = gen(NB, FIX[f]), o = gen(NB, Object.assign({}, FIX[f], { notebookTheme: L.key }));
  ["student", "parent"].forEach(part => {
    if (norm(o[part]) !== norm(own[part])) { const a = norm(o[part]), b = norm(own[part]); let i = 0; while (a[i] === b[i]) i++; onlyBad.push(L.key + "/" + f + "/" + part + " @" + JSON.stringify(a.slice(i - 40, i + 40))); }
    if (o[part] !== own[part]) changed++;
    if (/\{\{(el|EL):/.test(o[part])) onlyBad.push(L.key + "/" + f + "/" + part + " token left");
  });
  if ((o.student.match(/class="page"/g) || []).length !== (own.student.match(/class="page"/g) || []).length) onlyBad.push(L.key + "/" + f + " page count");
}));
ok(!onlyBad.length && changed === SETS.length * Object.keys(FIX).length * 2, SETS.length + " sets × " + Object.keys(FIX).length + " fixtures × student + parent: with every colour value taken out, identical to its own look — and every build did change colour", onlyBad.slice(0, 2).join(" | "));
const KEEPV = Object.keys(K.EL_PAL.keep);
ok(SETS.every(L => { const P = K.elLookPalette(L.key); return KEEPV.every(n => P[n] === OWN[n]); }), "the " + KEEPV.length + " \"keep\" colours (ink, greys, white, the reading-blue and math-green subject colours, the status colours) are the same on every set");
ok(SETS.every(L => { const P = K.elLookPalette(L.key); return ["main", "accent"].every(g => Object.keys(K.EL_PAL[g]).filter(n => P[n] !== OWN[n]).length >= Object.keys(K.EL_PAL[g]).length - 1); }), "each set re-hues the navies and the reds");
{ const sp = gen(NB, Object.assign({}, FIX.full, { notebookTheme: "col-space" })).student;
  ok(sp.indexOf(".badge-focus   { background:#C41E1E;") > 0 && sp.indexOf('linear-gradient(90deg,#C41E1E,#E03030)') > 0 && sp.indexOf("background:rgba(196,30,30,0.12);color:#7a0a0a;") > 0 && sp.indexOf(".badge-elite   { background:#0A1628;") > 0,
    "status colours stay on a set: the Iowa \"focus\" and \"elite\" badges, pace \"behind\", the \"still going\" chips");
  ok(sp.indexOf("--tf-red:       #C41E1E;") < 0 && /--tf-red:       #[0-9A-F]{6};/.test(sp), "…while the sheet's own red turns (and keeps its capitals)"); }
const textOf = (h) => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
const emo = (h) => (textOf(h).match(/\p{Extended_Pictographic}/gu) || []).join("");
const logo = (h) => (h.match(/data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+/g) || []).join("|");
ok(SETS.every(L => { const o = gen(NB, Object.assign({}, FIX.full, { notebookTheme: L.key })).student; return emo(o) === emo(fo.student) && logo(o) === logo(fo.student) && textOf(o) === textOf(fo.student); }),
  "the words, pictures and the logo are the same on every set (" + emo(fo.student).length + " pictures in the full fixture, the logo " + (fo.student.match(/data:image\/svg\+xml;base64,/g) || []).length + "×)");

// ── (c) every colour is the palette's ────────────────────────────────────────────────────────────────────────────────
console.log("(c) no colour literal left in the notebook's code");
const a0 = src.indexOf("  var ELLIS_CSS = "), a1 = src.indexOf("\n  }\n", src.indexOf("  function generateEllis(ctx) {"));
let region = src.slice(a0, a1);
blocks.forEach(b => { if (b[0] > a0 && b[1] < a1) region = region.replace(src.slice(b[0], b[1]), ""); });
region = region.replace(/data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+/g, "");   // the logo picture stays as it is (a picture, not a colour setting)
const lineOf = (re) => src.split("\n").find(l => re.test(l)) || "";
const extra = [lineOf(/^\s+\w+:\s+\{ GD:"\{\{el:navy\}\}"/), lineOf(/^\s+\w+:\s+\{ accent: "\{\{EL:red\}\}"/), lineOf(/^\s+tf: \{ map: \{/), lineOf(/^\s+"--lu-pink": "var\(--tf-red\)"/)];
ok(extra.every(l => l.length > 20), "the unit-page colours, the Daily Grams colours and the Read and answer look (tf) are found");
const LIT = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|(?::\s*|fill="|stroke=")(white|black|transparent|red|blue|green|yellow|purple|pink|orange|gr[ae]y|gold|navy|teal|silver)\b(?!-)/g;
const left = (region + extra.join("\n")).replace(TOK, "").match(LIT) || [];
ok(!left.length && region.length > 60000, "none in the sheet, the page code, the enrichment theme, the strip call, the unit-page, Daily Grams or reading-page colours (" + Math.round(region.length / 1000) + " KB scanned)", left.slice(0, 5).join(" "));
ok(/xpStrip\(pagesForDay\(ctx, "\w+", day\), "\{\{el:red\}\}", "\{\{el:redWash\}\}", "\{\{el:rule\}\}"\)/.test(region), "the \"pages today\" strip reads the palette");
const used = new Set(tokens.map(t => t.replace(TOK, "$2"))), names = Object.keys(OWN);
ok(names.every(n => used.has(n)) && [...used].every(n => names.includes(n)), names.length + " palette entries, each used, and every token has one", names.filter(n => !used.has(n)).concat([...used].filter(n => !names.includes(n))).join());
ok(tokens.filter(t => /^\{\{EL:/.test(t)).every(t => { const n = t.replace(TOK, "$2"); return /^#[0-9a-f]{3,6}$/.test(OWN[n]); }) && tokens.filter(t => /@/.test(t)).every(t => K.luRgbOf(OWN[t.replace(TOK, "$2")])),
  "capital tokens and see-through tokens all name hex colours");
ok(SETS.every(L => { const P = K.elLookPalette(L.key); return names.every(n => K.luRgbOf(P[n]) || P[n] === "white"); }), "every set gives every entry a real colour");

// ── (d) contrast ─────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("(d) contrast — text on each card colour, and the print tints, on every set");
const lumOf = (v) => v === "white" ? 1 : K.luLum(K.luRgbOf(v));
const ratio = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const PAIRS = [["fff", "dark"], ["yellow", "dark"], ["silver", "dark"], ["silverLt", "dark"], ["fff", "darkPrint"], ["yellowPrint", "darkPrint"], ["dark", "yellow"], ["fff", "red"], ["fff", "mid"], ["fff", "navy"],
  ["silverLt", "navy"], ["dark", "light"], ["dark", "paper"], ["dark", "wordBg"], ["mid", "closeBg"], ["dark", "closeBg"], ["deepRed", "redPale"], ["deepRed", "fff"], ["darkRed", "fff"], ["langLabel", "langAcc"],
  ["goldInk", "fff"], ["darkPrint", "light"], ["darkPrint", "pale2"], ["slate", "fff"], ["rule", "redWash"], ["dgMuted", "fff"], ["lrMuted", "fff"], ["maybeInk", "fff"], ["red", "fff"], ["red", "redWash"],
  ["yellow", "stNavy"], ["ink", "subBg"], ["subBar", "fff"], ["ink", "goldWash"], ["fff", "langAcc"]];
const bodyText = PAIRS.filter(p => ratio(OWN[p[0]], OWN[p[1]]) >= 4.5);
let cBad = [], worst = 99;
SETS.forEach(L => { const P = K.elLookPalette(L.key); PAIRS.forEach(([t, b]) => {
  const r0 = ratio(OWN[t], OWN[b]), r = ratio(P[t], P[b]); worst = Math.min(worst, r / r0);
  if (r < r0 * 0.97 || (r0 >= 4.5 && r < 4.5)) cBad.push(L.key + " " + t + "/" + b + " " + r.toFixed(2) + " vs " + r0.toFixed(2)); }); });
ok(!cBad.length, PAIRS.length + " text-on-colour pairs × " + SETS.length + " sets: each within 3% of today's ratio (worst " + (worst * 100).toFixed(1) + "%), and the " + bodyText.length + " that pass 4.5:1 today still do", cBad.slice(0, 4).join("; "));
const TINTS = ["light", "paper", "wordBg", "startBg2", "pale2", "redPale", "redWash", "closeBg", "closeBg2", "subBg", "subRow", "goldWash", "unitPale", "unitCream"];
let tBad = [];
SETS.forEach(L => { const P = K.elLookPalette(L.key); TINTS.forEach(n => { const r0 = ratio(OWN[n], "#ffffff"), r = ratio(P[n], "#ffffff");
  if (r < r0 * 0.97 || r > r0 * 1.03) tBad.push(L.key + " " + n + " " + r.toFixed(3) + " vs " + r0.toFixed(3)); }); });
ok(!tBad.length, "the " + TINTS.length + " card tints: each as far from white as today's on every set — light enough to write on, and the same grey on a black-and-white printer", tBad.slice(0, 3).join("; "));
{ let gBad = [];
  SETS.forEach(L => { const P = K.elLookPalette(L.key); names.forEach(n => { if (P[n] === "white" || OWN[n] === "white") return; const d = Math.abs(lumOf(P[n]) - lumOf(OWN[n])); if (d > 0.006) gBad.push(L.key + " " + n + " " + d.toFixed(4)); }); });
  ok(!gBad.length, "every colour of every set keeps today's lightness (within 0.006 luminance) — the black-and-white print is today's", gBad.slice(0, 3).join("; ")); }

// ── (e) the picker ───────────────────────────────────────────────────────────────────────────────────────────────────
console.log("(e) picking a set — the one look card");
let op = NB.notebookOptions(KID, {});
ok(JSON.stringify(op.looks) === JSON.stringify(K.EL_LOOKS.map(l => ({ key: l.key, label: l.label }))) && op.current === "" && op.prek === false && op.levels === null, "the notebook offers its own look + 3 colour sets; nothing saved = its own look on");
ok(JSON.stringify(op.looks[0]) === JSON.stringify(OLD.notebookOptions(KID, {}).looks[0]) && OLD.notebookOptions(KID, {}).looks.length === 1, "its own look keeps its key (\"\") and label; before this there was only that one");
ok(SETS.every(L => NB.notebookOptions(KID, { notebookTheme: L.key }).current === L.key) && NB.notebookOptions(KID, { notebookTheme: " COL-SPACE " }).current === "col-space", "a saved set reads back as the one on");
ok(["dino", "forest", "col-ocean", "bogus", null, ""].every(t => NB.notebookOptions(KID, { notebookTheme: t }).current === ""), "a Pre-K key, a 1st-grade set, an unknown key, null or \"\" = its own look on (as it builds)");
ok(JSON.stringify(NB.notebookOptions(KID, { notebookTheme: "col-space" }).extraPages) === JSON.stringify(OLD.notebookOptions(KID, {}).extraPages), "its extra pages are unchanged");
const preKeys = Object.keys(NB.themes);
ok(SETS.every(L => !preKeys.includes(L.key) && /^col-/.test(L.key)), "set keys are \"col-…\" — apart from every Pre-K look key");
const others = Object.keys(NB.GENERATORS).filter(k => k !== KID).concat(["kid9"]);
ok(others.every(k => [{}, { isPreK: true }, { notebookTheme: "farm" }, { notebookTheme: "col-space" }, { notebookTheme: "col-ocean" }].every(o => JSON.stringify(NB.notebookOptions(k, o)) === JSON.stringify(OLD.notebookOptions(k, o)))),
  "every other notebook's offer (the Pre-K looks, the 1st-grade sets, the starter and 6th-grade notebooks) is unchanged, even with this notebook's key saved");
ok(others.every(k => ["col-space", "col-plain", "col-forest"].every(t => { const c = base({ notebookTheme: t, units: [unit], dailyGrams: dg() }); const a = NB.generate(k, c), b = OLD.generate(k, c); return a.student === b.student && a.parent === b.parent; })),
  "every other notebook builds the same with this notebook's keys saved (Daily Grams and unit pages included)");
ok(JSON.stringify(NB.unitPageTheme(KID, {})) === JSON.stringify(OLD.unitPageTheme(KID, {})) && others.every(k => JSON.stringify(NB.unitPageTheme(k, { notebookTheme: "col-space" })) === JSON.stringify(OLD.unitPageTheme(k, { notebookTheme: "col-space" }))),
  "Units-tab unit colours: its own look exactly as before; every other kid's unchanged");
const ut = NB.unitPageTheme(KID, { notebookTheme: "col-forest" }), P4 = K.elLookPalette("col-forest");
ok(ut.GD === P4.navy && ut.GM === P4.red && ut.GL === P4.unitLight && ut.GOLD === P4.yellow && Object.values(ut).every(v => /^#[0-9a-f]{6}$/.test(v)), "…and in a set, the set's colours (as its notebook prints its unit pages)");
const ins = gen(NB, Object.assign({}, FIX.full, { notebookTheme: "col-forest" }));
ok(ins.student.indexOf(P4.navy) > 0 && ins.student.toLowerCase().indexOf("#142038") < 0 && ins.parent.toLowerCase().indexOf("#142038") < 0, "a built notebook in a set carries none of the own look's navy");
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
ok(/const looks=lookOpts\.looks\.map\(l=>pill\(l\.key===lookOpts\.current,esc\(l\.label\),"nbSetLook\('"\+sel\+"','"\+l\.key\+"'\)"/.test(html) && /function nbSetLook\(kid,key\)\{ if\(!momHere\(\)\) return;/.test(html) && /notebookTheme:nbThemeOf\(kid\)/.test(html),
  "the app's look card lists the offer, nbSetLook saves one field, and the build's ctx carries it — index.html unchanged");
ok(!/col-(space|plain|forest)/.test(html), "index.html names none of the sets");
ok(typeof NB.lookCard !== "function" || K.EL_LOOKS.every(l => NB.lookCard(l.key) === null), "the colour sets have no Kids' Corner picture card (lookCard → null): not offered in the tick list or Kids' Corner");

// ── (f) page fit in Chrome ───────────────────────────────────────────────────────────────────────────────────────────
const MEASURE_FN = "function(doc){return Array.from(doc.querySelectorAll('.page')).map(function(pg){var h=[];pg.querySelectorAll('*').forEach(function(el){var r=el.getBoundingClientRect();h.push(Math.round(r.height*10),Math.round((r.top-pg.getBoundingClientRect().top)*10));});" +
  "return{over:Math.max(pg.scrollHeight-pg.clientHeight,pg.scrollWidth-pg.clientWidth),n:h.length,sig:h.join(',')};});}";
function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(chrome)) { console.log("Chrome page fit — SKIPPED (no Google Chrome at " + chrome + "; set CHROME_BIN)"); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "el-looka-"));
  const cfg = []; Object.keys(FIX).filter(f => f !== "tablet").forEach(f => K.EL_LOOKS.forEach(L => cfg.push({ name: f + " · " + (L.key || "own"), fix: f, look: L.key, ctx: Object.assign({}, FIX[f], { notebookTheme: L.key }) })));
  fs.writeFileSync(path.join(dir, "m.html"), '<!doctype html><meta charset="utf-8"><pre id="out">PENDING</pre><script src="file://' + file + '"></script><script>\n' +
    "var CFG=" + JSON.stringify(cfg).replace(/</g, "\\u003c") + ",M=" + MEASURE_FN + ",KID=" + JSON.stringify(KID) + ";\n" +
    "(async function(){var res=[];for(var c of CFG){var o=window.HoweNotebooks.generate(KID,c.ctx);for(var part of ['student','parent']){" +
    "var f=document.createElement('iframe');f.style.cssText='position:absolute;left:0;top:0;width:1000px;height:1200px;border:0';document.body.appendChild(f);" +
    "await new Promise(function(r){f.onload=r;f.srcdoc=o[part];});var d=f.contentDocument;try{await Promise.race([d.fonts.ready,new Promise(function(r){setTimeout(r,6000);})]);}catch(e){}" +
    "await new Promise(function(r){setTimeout(r,60);});res.push({name:c.name,fix:c.fix,look:c.look,part:part,pages:M(d),fonts:Array.from(d.fonts).filter(function(x){return x.status==='loaded';}).length});f.remove();}}" +
    "document.getElementById('out').textContent='RESULT'+JSON.stringify(res)+'ENDRESULT';})().catch(function(e){document.getElementById('out').textContent='RESULT'+JSON.stringify({error:String(e&&e.stack||e)})+'ENDRESULT';});\n</script>");
  let dom = "";
  try {
    dom = require("child_process").execFileSync(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", "--user-data-dir=" + path.join(dir, "profile"), "--allow-file-access-from-files",
      "--virtual-time-budget=1800000", "--dump-dom", "file://" + path.join(dir, "m.html")], { stdio: ["ignore", "pipe", "ignore"], maxBuffer: 256 * 1024 * 1024, timeout: 900000 }).toString();
  } catch (e) {
    dom = String((e && e.stdout) || "");   // Chrome can finish the page and still exit non-zero while shutting down — the result is on stdout
    if (!/RESULT[\s\S]*ENDRESULT/.test(dom)) { console.log("Chrome page fit — SKIPPED: " + String(e.message).split("\n")[0].slice(0, 160)); return; }
  }
  const m = /RESULT([\s\S]*?)ENDRESULT/.exec(dom);
  let res = null; try { res = JSON.parse(m[1].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")); } catch (e) {}
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
  if (!res || res.error) { ok(false, "Chrome page fit ran", res ? res.error : "no result in the page"); return; }
  console.log("(f) page fit — Google Chrome headless, built in the browser, " + res[0].fonts + " font faces loaded");
  const ownOf = (r) => res.find(x => x.fix === r.fix && x.part === r.part && x.look === "");
  let pages = 0, diff = [], maxOver = 0, overAt = "";
  res.forEach(r => { const o = ownOf(r); pages += r.pages.length; r.pages.forEach((p, i) => { if (p.over > maxOver) { maxOver = p.over; overAt = r.name + " " + r.part + " page " + (i + 1); } if (!o.pages[i] || o.pages[i].sig !== p.sig || o.pages[i].over !== p.over) diff.push(r.name + " " + r.part + " page " + (i + 1)); }); });
  ok(res.length === cfg.length * 2 && !diff.length, pages + " pages (" + (cfg.length / K.EL_LOOKS.length) + " fixtures × " + K.EL_LOOKS.length + " looks × student + parent): every element the same height and place as on its own look", diff.slice(0, 4).join(" | "));
  ok(maxOver <= 0, "no page overflows its 8.5×11in sheet on any look (largest overflow " + maxOver + " px" + (overAt ? " — " + overAt : "") + ")");
}
chromeMeasure();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

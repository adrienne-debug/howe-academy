// 🎨 Looks for the 6th-grade notebook, stage A — colours (LN_LOOKA; the looks plan's build order, approved 2026-11-23/24: stage A
// = colours only, the 1st-grade notebook first, then this one; plan step 6: "its picker has four buttons"). Run: node test_ln_looka.js
//   (a) nothing saved (or "", null, a Pre-K look key, a 1st-grade-only set key, an unknown key) → student and parent pages byte
//       for byte the baseline: THIS tree with every LN_LOOKA block cut out and the folded colour literals put back (built below,
//       no git) — across fixtures that turn on every optional part (all four enrichment pages + the "pages today" strip, brain
//       breaks, a unit insert, a United States Path stage page, the Spelling page, Daily Grams, Mom's four banks, the Iowa /
//       CogAT score panel and last week's summary, the reading ladder's Read and answer pages at two levels + write-first, a
//       4-day week). The sheet's other users (the starter notebook, the Units tab's loose-page print) are byte for byte too.
//   (b) every colour set changes colours only: strip every colour value from two builds and the rest is identical — same
//       pages, order, words, sizes, pictures
//   (c) no colour literal is left in the notebook's own code outside the palette; every token has a value in every set
//   (d) contrast and black-and-white print: text on each card colour keeps today's ratio; every colour keeps today's
//       luminance (prints the same grey); the print tints stay as far from white as today's; the write-on tints stay light
//   (e) the picker: the notebook offers its sets through notebookOptions (the one look card), saved keys read back, no Kids'
//       Corner picture card, every other notebook's offer unchanged; unit pages printed from the Units tab follow the look
//   (f) page fit: every page of every fixture on every set, built in headless Google Chrome — the same element heights as its
//       own look, page for page, and no page overflows (skipped when Chrome is not installed; set CHROME_BIN for another path)
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const file = path.join(__dirname, "notebooks.js");
const src = require("./test_fixtures/spell56_out.js").nb(require("./test_fixtures/ratio_path_out.js").nb(require("./test_fixtures/read56_out.js").nb(require("./test_fixtures/geo_vol_out.js").nb(fs.readFileSync(file, "utf8")))));   // 🐝 NB_SPELL56 (2026-12-25, test_spell56.js) hands the look's shared entry to two more pages — taken out first, so the baseline here counts the calls it was written for
// ⚖️ RATIOPATH (2026-12-25) puts a Ratios and percents page in this notebook, with the look's own colours: this test reads the notebook without it (test_ratio_path.js holds that page)
// 📖 NB_READ56 (2026-12-25, test_read56.js) gave this notebook a Story words page, two more calls with the shared unit colours: this test checks the tree with it taken out
// GEOVOL (2026-12-25): its two pages in this notebook are taken out first (test_geo_vol.js checks their colours)
const load = (code) => { const w = {}; new Function("window", "document", code)(w, {}); return w.HoweNotebooks; };
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + d : "")); } }
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;

// ── the blocks, and the baseline built from them ──────────────────────────────────────────────────────────────────────────
console.log("the blocks and the baseline");
const S = "// LN_LOOKA_START", E = "// LN_LOOKA_END";
const blocks = []; { let i = 0; while ((i = src.indexOf(S, i)) >= 0) { const j = src.indexOf(E, i); blocks.push([src.lastIndexOf("\n", i) + 1, src.indexOf("\n", j) + 1]); i = j; } }
ok(blocks.length === 6 && src.split(E).length - 1 === 6 && blocks.every((b, n) => b[1] > b[0] && (n === 0 || b[0] > blocks[n - 1][1])), "six LN_LOOKA blocks, each marked start and end", blocks.length);
const blockTxt = blocks.map(b => src.slice(b[0], b[1])).join("");
ok(!NAMES.test(blockTxt), "no kid or family name in the new code", (blockTxt.match(NAMES) || [])[0]);
const testTxt = fs.readFileSync(__filename, "utf8").split("\n").filter(l => !/^const NAMES =/.test(l)).join("\n");
ok(!NAMES.test(testTxt), "this test names no real kid or family", (testTxt.match(NAMES) || [])[0]);
// the palette block runs by itself, given the 1st-grade notebook's colour helpers it reuses as they are (luRgbOf, luLch, luShift)
const blockOf = (s, e, re) => { const out = []; let i = 0; while ((i = src.indexOf(s, i)) >= 0) { const j = src.indexOf(e, i); out.push(src.slice(i, j)); i = j; } return out.find(t => re.test(t)); };
const LUB = blockOf("// LU_LOOKA_START", "// LU_LOOKA_END", /var LU_PAL = \{/), LNB = blockOf(S, E, /var LN_PAL = \{/);
ok(!!LUB && !!LNB && /function luShift\(/.test(LUB) && !/function lu[A-Z]/.test(LNB), "the palette block reuses the 1st-grade colour turn (luShift) and defines no copy of it");
const K = new Function(LUB + "\n" + LNB + "\nreturn { LN_PAL: LN_PAL, LN_LOOKS: LN_LOOKS, lnLookPalette: lnLookPalette, lnLookKey: lnLookKey, luRgbOf: luRgbOf, luLum: luLum };")();
const OWN = K.lnLookPalette("");
const NB = load(src), I = NB._internal;
const kidsOf = (N) => Object.keys(N.GENERATORS).filter(k => /^function generateLincoln\(/.test(String(N.GENERATORS[k].build)));
const KID = kidsOf(NB)[0];
ok(kidsOf(NB).length === 1, "one notebook builder is the 6th-grade notebook (found by its builder, not a name)");
let cut = src; for (let n = blocks.length - 1; n >= 0; n--) cut = cut.slice(0, blocks[n][0]) + cut.slice(blocks[n][1]);
const tokens = cut.match(/\{\{ln:\w+\}\}/g) || [];
const UNIT_REF = "UNIT_INSERT_THEMES." + KID;   // the generator's unit-page calls passed the shared entry before (two, the 🏺 My timeline page's since WORLDHIST 2026-12-24, and the 🧩 Before algebra page's and its answers page's since BEFOREALG 2026-12-25)
const baseSrc = cut.replace(/\{\{ln:(\w+)\}\}/g, (m, n) => OWN[n]).split("LN_UNIT").join(UNIT_REF);
ok(tokens.length > 150 && (cut.match(/LN_UNIT/g) || []).length >= 5 &&   /* five or more: each new page in this notebook passes LN_UNIT too (MULDIVUP 2026-12-25 adds four) */ !/\{\{ln:/.test(baseSrc) && !/\bLN_(LOOKA|PAL|LOOKS|CSS|UNIT)\b|lnPaint|lnLook|lnSheet/.test(baseSrc),
  "baseline: blocks cut, " + tokens.length + " colour literals put back, at least the four unit-page calls (unit pages, Spelling, since WORLDHIST 2026-12-24 the My timeline page, since SCI56 2026-12-25 the Science page, and since BEFOREALG 2026-12-25 the Before algebra page) pass the shared entry again, nothing of the look left", tokens.length);
const OLD = load(baseSrc), OI = OLD._internal;
ok(kidsOf(OLD)[0] === KID, "the baseline has the same 6th-grade builder");

// ── fixtures that turn on every optional part ─────────────────────────────────────────────────────────────────────────────
const dates = { monday: "November 16, 2026", tuesday: "November 17, 2026", wednesday: "November 18, 2026", thursday: "November 19, 2026", friday: "November 20, 2026" };
const who = KID;
const tasks = [].concat.apply([], Object.keys(dates).map(d => [
  { who, day: d, title: "📝 Grammar — lesson 12", time: "9:00 AM", mom: "none" }, { who, day: d, title: "💻 Math Online — lesson 4", time: "9:30 AM", mom: "maybe" },
  { who, day: d, title: "📖 Reading — chapter 3", time: "10:00 AM", mom: "required" }, { who, day: d, title: "📚 History — chapter 9", time: "10:30 AM" }, { who, day: d, title: "🎹 Piano", time: "1:00 PM" }]));
const unit = { emoji: "🐢", title: "Sea Turtles", learning: [{ name: "Shell", emoji: "🐚" }, { name: "Flipper" }], learned: [{ name: "Egg" }], next: [{ name: "Beach" }], days: { tuesday: true } };
// a United States Path stage record, the way the app's builder makes it (from us.js; pictures left out)
const win = {}, vctx = { window: win, module: undefined, console }; vm.createContext(vctx);
["geo.js", "us_pics_1.js", "us_pics_2.js", "us.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), vctx));
const US = win.HoweUS;
const usRec = (stage) => { const cards = US.cards.filter(c => c.stage === stage).map(c => ({ deck: c.deck, name: c.name, family: c.family, order: c.order, def: c.def || "", status: "", img: "" }));
  const by = {}; cards.forEach(c => (by[c.deck] = by[c.deck] || []).push(c)); Object.values(by).forEach(a => a.forEach((c, i) => { c.status = i < 3 ? "learning" : i < 7 ? "review" : ""; }));
  return { stage, label: (US.stages.find(s => s.n === stage) || {}).label || "", grade: "6th Grade", cards }; };
const usUnit = (stage) => ({ unitId: "us_path", title: "United States Path", emoji: "🇺🇸", learning: [], learned: [], next: [{ name: "American flag" }], extras: [], activities: [], us: usRec(stage) });
const READ = JSON.parse(fs.readFileSync(path.join(__dirname, "ladders", "read_and_answer.json"), "utf8")), TR = NB.ladders.track("reading", READ);
const rl = (lv, wf) => { const st = { on: true, lv: lv, opt: false, cur: null, days: null }; return { reading: Object.assign({}, st, { lvFrom: "saved", ready: true, wf: wf || "", next: NB.ladders.next(TR, st, 12, 2) }) }; };
const dg = { book: "b", title: "Daily Grams", total: 180, cursor: { week: 12, day: 1, adv: 5 }, ansMeta: {}, dayAns: {}, pages: { day: {}, ans: {} } };
const banks = {
  wordBank: { label: "My words", words: [{ word: "brisk", pos: "adj.", def: "quick and lively", syn: "lively", ex1: "A brisk walk.", ex2: "The wind was brisk." }, { word: "vast", pos: "adj.", def: "very large", syn: "huge", ex1: "A vast field." }] },
  cogatBank: { items: [{ type: "A", text: "HOT is to COLD as UP is to ___", c: ["high", "down", "warm", "sky"], ans: "B" }, { type: "C", text: "apple · pear · plum", c: ["carrot", "grape", "bread", "milk"], ans: "B" }] },
  quantBank: { items: [{ type: "NS", text: "2 4 8 16 ?", c: ["18", "24", "32", "30", "20"], ans: "C", rule: "doubles" }, { type: "ET", text: "9:40 to 11:15?", c: ["1 h 35 min", "1 h 25 min", "2 h", "1 h", "35 min"], ans: "A" }] },
  convBank: { items: [{ type: "US", text: "Which line has a mistake?", c: ["The dog ran.", "She don't know.", "We sang.", "No mistake"], ans: "B", rule: "doesn't" }, { type: "SP", text: "Which word is spelled wrong?", c: ["friend", "becuase", "school", "happy", "No mistake"], ans: "B" }] }
};
const XP = { allAboutMe: { on: true, days: { monday: true } }, moneyLife: { on: true, days: { tuesday: true } }, wilderness: { on: true, days: { wednesday: true } }, memoryCivics: { on: true, days: { thursday: true } }, brainBreaks: { on: true } };
const base = (extra) => Object.assign({ weekNum: "week12", weekDates: "Nov 16–20, 2026", weekData: { dates, tasks }, extraPages: {}, prevSummary: null, pace: [], units: [], nbKidName: "Student" }, extra || {});
const full = (extra) => base(Object.assign({ extraPages: XP, units: [unit, usUnit(6)], dailyGrams: dg, ladders: rl("g6"), weekNotes: ["Short day Wednesday."],
  personal: { address: ["12 Elm Road", "Springfield"], phone: "555-0100" },
  prevSummary: { days_done: 5, tasks_done: 40, pct: 90, carried_over: 2, subjects_done: ["Grammar"], subjects_behind: ["Math"] },
  pace: [{ subject: "Grammar", pct: 80, status: "ahead" }, { subject: "Math Online", pct: 60, status: "on" }, { subject: "Reading", pct: 30, status: "behind" }],
  spelling: { title: "Spelling", sections: [{ label: "Mon–Tue", lesson: 3, words: ["cat", "hat", "sat"] }], practice: ["mat"] } }, banks, extra || {}));
const FIX = {
  plain: base(),
  noBreaks: base({ extraPages: { brainBreaks: { on: false } } }),
  full: full(),
  readingG4: full({ ladders: rl("g4"), units: [usUnit(4)] }),
  writeFirst: full({ ladders: rl("g6", "both"), units: [usUnit(7)] }),
  fourDays: full({ weekData: { dates: { monday: dates.monday, tuesday: dates.tuesday, wednesday: dates.wednesday, thursday: dates.thursday }, tasks } })
};
const gen = (N, fx, t) => N.generate(KID, t === undefined ? fx : Object.assign({}, fx, { notebookTheme: t }));
const fo = gen(NB, FIX.full);
const has = (h, re) => re.test(h);
ok([/All About Me/, /Money &amp; Life Skills/, /Wilderness/, /Memory Work/, /Extra pages today:|Pages to do today:/, /Sea Turtles/, /United States Path — Stage 6/, /Spelling/, /Daily Grams/,
  /subj-row subj-maybe/, /subj-row subj-req/, /s-behind|summary-card/, /Read and Answer/, /brisk/, /HOT is to COLD/, /2 4 8 16/, /She don't know/, /Brain Break|brain-break|bb-/i].every(re => has(fo.student, re)),
  "the full fixture prints every optional part (4 enrichment pages + strip, unit + US stage page, Spelling, Daily Grams, Mom's banks, the subject levels, summary, Read and answer, brain breaks)",
  [/All About Me/, /Money &amp; Life Skills/, /Wilderness/, /Memory Work/, /Extra pages today:|Pages to do today:/, /Sea Turtles/, /United States Path — Stage 6/, /Spelling/, /Daily Grams/, /subj-row subj-maybe/, /subj-row subj-req/, /s-behind|summary-card/, /Read and Answer/, /brisk/, /HOT is to COLD/, /2 4 8 16/, /She don't know/, /Brain Break|brain-break|bb-/i].filter(re => !has(fo.student, re)).join(" "));
ok(/constraint-banner/.test(fo.parent) && /Answer Keys/.test(fo.parent) && /Read and Answer · answers/.test(fo.parent), "…and its parent book: the answer keys with the week's note, the Read and answer answers");
ok(/lr-wl/.test(gen(NB, FIX.writeFirst).student), "write-first (g6, both): the writing lines print");

console.log("(a) nothing saved → byte for byte today's notebook");
const SAME = [undefined, null, "", "  ", "dino", "shark", "space", "forest", "plain", "col-horses", "col-forest", "col-nope", "snakes"];
let sameBad = [];
Object.keys(FIX).forEach(f => {
  const b = gen(OLD, FIX[f]);
  SAME.forEach(t => {
    const o = gen(NB, FIX[f], t === undefined ? undefined : t);
    if (o.student !== b.student || o.parent !== b.parent || JSON.stringify(Object.assign({}, o, { student: 0, parent: 0 })) !== JSON.stringify(Object.assign({}, b, { student: 0, parent: 0 }))) sameBad.push(f + "/" + t);
  });
});
ok(!sameBad.length, Object.keys(FIX).length + " fixtures × " + SAME.length + " saved values (none, blank, a Pre-K look, a 1st-grade-only set, unknown): student, parent and every other field identical", sameBad.slice(0, 4).join(", "));
ok(gen(NB, Object.assign({}, FIX.full, { theme: "col-space", notebookTheme: "" })).student !== fo.student, "ctx.theme picks a set too, as it does for the Pre-K looks");
// the sheet's other users: the starter notebook (a kid with no notebook of its own) and the Units tab's loose-page print
{ const sc = base({ units: [unit], spelling: FIX.full.spelling, nbKidName: "Student" });
  const a = NB.generate("kid9", sc), b = OLD.generate("kid9", sc);
  const pa = NB.unitPrintDoc("Sea Turtles", [NB.unitCoverPage({ title: "Sea Turtles", emoji: "🐢" }, NB.unitPageTheme(KID, {}))]), pb = OLD.unitPrintDoc("Sea Turtles", [OLD.unitCoverPage({ title: "Sea Turtles", emoji: "🐢" }, OLD.unitPageTheme(KID, {}))]);
  ok(a.student === b.student && a.parent === b.parent && pa === pb && !/\{\{ln:/.test(a.student + a.parent + pa), "the starter notebook and a Units-tab print (the sheet's other users) are byte for byte, no token in them");
  ok(JSON.stringify(NB.unitPageTheme(KID, {})) === JSON.stringify(OLD.unitPageTheme(KID, {})) && JSON.stringify(NB.unitPageTheme("kid9", {})) === JSON.stringify(OLD.unitPageTheme("kid9", {})),
    "Units-tab unit colours with nothing saved: today's, and the shared fallback entry is today's"); }

// ── (b) colours only ──────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("(b) a colour set changes colours only");
const SETS = K.LN_LOOKS.filter(l => l.key);
ok(JSON.stringify(K.LN_LOOKS.map(l => l.key)) === '["","col-plain","col-space","col-ocean"]', "the sets: its own, 📓 Plain, 🚀 Space, 🌊 Ocean — four buttons", K.LN_LOOKS.map(l => l.key).join());
ok(K.LN_LOOKS.slice(1).every(l => / colors$/.test(l.label)) && K.LN_LOOKS[0].label === OLD.notebookOptions(KID, {}).looks[0].label, "each new set is named as a colour set (\"… colors\"); its own look keeps its label");
const COLOR_RE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g;   // 8 digits: a shared page adds a see-through amount to a colour
const norm = (h) => h.replace(COLOR_RE, "‹c›");
let onlyBad = [], changed = 0;
SETS.forEach(L => Object.keys(FIX).forEach(f => {
  const own = gen(NB, FIX[f]), o = gen(NB, FIX[f], L.key);
  ["student", "parent"].forEach(part => {
    if (norm(o[part]) !== norm(own[part])) { const a = norm(o[part]), b = norm(own[part]); let i = 0; while (a[i] === b[i]) i++; onlyBad.push(L.key + "/" + f + "/" + part + " @" + JSON.stringify(a.slice(i - 40, i + 40))); }
    if (o[part] !== own[part]) changed++;
    if (/\{\{ln:/.test(o[part])) onlyBad.push(L.key + "/" + f + "/" + part + " token left");
  });
  if ((o.student.match(/class="page"/g) || []).length !== (own.student.match(/class="page"/g) || []).length) onlyBad.push(L.key + "/" + f + " page count");
}));
ok(!onlyBad.length && changed === SETS.length * Object.keys(FIX).length * 2, SETS.length + " sets × " + Object.keys(FIX).length + " fixtures × student + parent: with every colour value taken out, identical to its own look — and every build does change colour", onlyBad.slice(0, 3).join(" | ") || changed);
const KEEPV = Object.keys(K.LN_PAL.keep);
ok(SETS.every(L => { const P = K.lnLookPalette(L.key); return KEEPV.every(n => P[n] === OWN[n]); }), "the " + KEEPV.length + " \"keep\" colours (ink, greys, white, the status colours, the Teaching Companion's navy) are the same on every set");
ok(SETS.every(L => { const P = K.lnLookPalette(L.key); return ["main", "accent"].every(g => Object.keys(K.LN_PAL[g]).filter(n => P[n] !== OWN[n]).length >= Object.keys(K.LN_PAL[g]).length - 1); }), "each set re-hues the greens and the golds");
{ const P = K.lnLookPalette("col-space"), s = gen(NB, FIX.full, "col-space");
  ok(s.student.indexOf("--green-dark:  " + P.dark + ";") > 0 && s.student.indexOf("--green-dark:  " + OWN.dark + ";") < 0 && s.student.indexOf(OWN.mid) < 0 && s.parent.indexOf(OWN.mid) < 0,
    "a built notebook in a set carries none of the own look's dark or mid green (sheet, pages, strip, unit and Daily Grams colours, parent book)"); }
const textOf = (h) => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
const emo = (h) => (textOf(h).match(/\p{Extended_Pictographic}/gu) || []).join("");
ok(SETS.every(L => emo(gen(NB, FIX.full, L.key).student) === emo(fo.student)), "the pictures on the pages are the same on every set (" + emo(fo.student).length + " in the full fixture, 🐍 included)");

// ── (c) every colour is the palette's ─────────────────────────────────────────────────────────────────────────────────────
console.log("(c) no colour literal left in the notebook's code");
const a0 = src.indexOf("  var LINCOLN_CSS = "), a1 = src.indexOf("  function enShell(t, eyebrow");   // the sheet, the page code, the brain-break pages
const g0 = src.indexOf("  function generateLincoln(ctx) {"), g1 = src.indexOf("\n  }\n", g0);
let region = src.slice(a0, a1) + src.slice(g0, g1);
blocks.forEach(b => { region = region.split(src.slice(b[0], b[1])).join(""); });
const oneLine = (re) => src.split("\n").find(l => re.test(l)) || "";
const dgLine = oneLine(/^    \w+: \{ accent: "\{\{ln:mid\}\}"/), unitLine = oneLine(/^    \w+: \{ GD:"\{\{ln:dark\}\}"/), readLine = oneLine(/^      "--lu-pink": "var\(--green-mid\)"/);
const LIT = /(?<!&)#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|(?::\s*|fill="|stroke=")(white|black|transparent|red|blue|green|yellow|purple|pink|orange|gr[ae]y|gold|navy|teal)\b(?!-)/g;
const scan = (region + dgLine + unitLine + readLine).replace(/\{\{ln:\w+\}\}/g, "");
const left = scan.match(LIT) || [];
ok(!left.length && region.length > 100000 && dgLine && unitLine && readLine, "none in the sheet, the page code, the brain-break and enrichment colours, the generator, the Daily Grams, unit-page and reading-page colours (" + Math.round(scan.length / 1000) + " KB scanned)", left.slice(0, 6).join(" "));
ok(/xpStrip\(pagesForDay\(ctx, "\w+", day\), "\{\{ln:mid\}\}", "\{\{ln:pale\}\}", "\{\{ln:dark\}\}"\)/.test(region) && /"theme_\w+": \{[^}]*"header_bg": "\{\{ln:dark\}\}"/.test(region) && /line: "\{\{ln:pcLine\}\}"/.test(readLine),
  "the \"pages today\" strip, the enrichment pages' colours and the reading page's line read the palette");
const used = new Set(tokens.map(t => t.slice(5, -2))), names = Object.keys(OWN);
ok(names.every(n => used.has(n)) && [...used].every(n => names.includes(n)), names.length + " palette entries, each used, and every token has one", names.filter(n => !used.has(n)).concat([...used].filter(n => !names.includes(n))).join());
ok(SETS.every(L => { const P = K.lnLookPalette(L.key); return names.every(n => K.luRgbOf(P[n]) || P[n] === "white"); }), "every set gives every entry a real colour");
const vals = Object.values(K.LN_PAL).reduce((a, g) => a.concat(Object.values(g)), []);
ok(vals.length === new Set(vals).size, "each colour typed once in the palette (" + vals.length + " entries), where before the greens and golds were typed in five places");

// ── (d) contrast and black-and-white print ───────────────────────────────────────────────────────────────────────────────
console.log("(d) contrast, black-and-white print, and the print tints, on every set");
const lumOf = (v) => v === "white" ? 1 : K.luLum(K.luRgbOf(v));
const ratio = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// [text, background] — the pairs the sheet prints: body text, labels and headings on each card colour; light words on the dark header
const PAIRS = [["ink", "pale"], ["ink", "goldPale"], ["ink", "palePrint"], ["ink", "goldPalePrint"], ["ink", "light"], ["ink", "ownBg"], ["dark", "pale"], ["dark", "light"],
  ["dark", "goldPale"], ["dark", "palePrint"], ["dark", "lightPrint"], ["dark", "ownBg"], ["dark", "gold"], ["mid", "white"], ["mid", "pale"], ["mid", "goldPale"], ["fff", "dark"],
  ["fff", "darkPrint"], ["fff", "mid"], ["fff", "gold"], ["light", "dark"], ["gold", "dark"], ["light", "darkPrint"], ["exInk", "pale"], ["exInk", "goldPale"], ["exMuted", "white"],
  ["exGold", "white"], ["goldDeep", "white"], ["mid", "ownBg"], ["muted", "white"], ["maybeInk", "maybeBg"], ["reqInk", "reqBg"]];
const bodyText = PAIRS.filter(p => ratio(OWN[p[0]], OWN[p[1]]) >= 4.5);
let cBad = [], worst = 99;
SETS.forEach(L => { const P = K.lnLookPalette(L.key); PAIRS.forEach(([t, b]) => {
  const r0 = ratio(OWN[t], OWN[b]), r = ratio(P[t], P[b]); worst = Math.min(worst, r / r0);
  if (r < r0 * 0.97 || (r0 >= 4.5 && r < 4.5)) cBad.push(L.key + " " + t + "/" + b + " " + r.toFixed(2) + " vs " + r0.toFixed(2)); }); });
ok(!cBad.length, PAIRS.length + " text-on-colour pairs × " + SETS.length + " sets: each within 3% of today's ratio (worst " + (worst * 100).toFixed(1) + "%), and the " + bodyText.length + " that pass 4.5:1 today still do", cBad.slice(0, 4).join("; "));
let gBad = [], gWorst = 0;
SETS.forEach(L => { const P = K.lnLookPalette(L.key); names.forEach(n => { const d = Math.abs(lumOf(P[n]) - lumOf(OWN[n])); gWorst = Math.max(gWorst, d); if (d > 0.01) gBad.push(L.key + " " + n + " " + d.toFixed(3)); }); });
ok(!gBad.length, "black-and-white print: every colour of every set has today's luminance (prints the same grey; largest difference " + gWorst.toFixed(4) + ")", gBad.slice(0, 4).join("; "));
const TINTS = [["pale", "palePrint"], ["goldPale", "goldPalePrint"], ["light", "lightPrint"], ["gold", "goldPrint"], ["dark", "darkPrint"]];
let tBad = [];
SETS.forEach(L => { const P = K.lnLookPalette(L.key); TINTS.forEach(([s, p]) => {
  const r0 = ratio(OWN[p], "#ffffff"), r = ratio(P[p], "#ffffff");
  if (r < r0 * 0.97) tBad.push(L.key + " " + p + " on white " + r.toFixed(3) + " vs " + r0.toFixed(3));
  if (s !== "dark" && !(lumOf(P[p]) < lumOf(P[s]))) tBad.push(L.key + " " + p + " not deeper than " + s);
  if (s === "dark" && !(lumOf(P[p]) > lumOf(P[s]))) tBad.push(L.key + " " + p + " not lighter than " + s); }); });
ok(!tBad.length, "the print tints: each as far from white as today's (they still show when printed light) and on the same side of its screen colour, on every set", tBad.slice(0, 3).join("; "));
const WRITE = ["pale", "palePrint", "goldPale", "goldPalePrint", "ownBg", "goldWash"];
ok(SETS.every(L => { const P = K.lnLookPalette(L.key); return WRITE.every(n => lumOf(P[n]) >= 0.8) && ["ink", "dark"].every(t => WRITE.every(b => ratio(P[t], P[b]) >= 7)); }),
  "the write-on tints (" + WRITE.join(", ") + ") stay light (luminance ≥ 0.8) and pencil-dark text on them is ≥ 7:1, on every set");

// ── (e) the picker ────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("(e) picking a set — the one look card");
let op = NB.notebookOptions(KID, {});
ok(JSON.stringify(op.looks) === JSON.stringify(K.LN_LOOKS.map(l => ({ key: l.key, label: l.label }))) && op.current === "" && op.prek === false && op.levels === null, "the notebook offers its own look + 3 colour sets (four buttons); nothing saved = its own look on");
ok(JSON.stringify(op.looks[0]) === JSON.stringify(OLD.notebookOptions(KID, {}).looks[0]) && OLD.notebookOptions(KID, {}).looks.length === 1, "its own look keeps its key (\"\") and label; before this there was only that one");
ok(SETS.every(L => NB.notebookOptions(KID, { notebookTheme: L.key }).current === L.key) && NB.notebookOptions(KID, { notebookTheme: " COL-SPACE " }).current === "col-space", "a saved set reads back as the one on");
ok(["dino", "forest", "col-horses", "bogus", null, ""].every(t => NB.notebookOptions(KID, { notebookTheme: t }).current === ""), "a Pre-K key, a 1st-grade-only set, an unknown key, null or \"\" = its own look on (as it builds)");
ok(JSON.stringify(NB.notebookOptions(KID, { notebookTheme: "col-space" }).extraPages) === JSON.stringify(OLD.notebookOptions(KID, {}).extraPages), "its extra pages are unchanged");
const preKeys = Object.keys(NB.themes);
ok(SETS.every(L => !preKeys.includes(L.key) && /^col-/.test(L.key)), "set keys are \"col-…\" — apart from every Pre-K look key (" + preKeys.join(", ") + ")");
const others = Object.keys(NB.GENERATORS).filter(k => k !== KID).concat(["kid9"]);
const optSame = others.every(k => [{}, { isPreK: true }, { notebookTheme: "farm" }, { notebookTheme: "col-space" }, { isPreK: true, notebookTheme: "col-ocean" }].every(o => JSON.stringify(NB.notebookOptions(k, o)) === JSON.stringify(OLD.notebookOptions(k, o))));
ok(optSame, "every other notebook's offer (the Pre-K looks, the starter notebook, the 1st- and 4th-grade notebooks) is unchanged, even with one of these keys saved");
ok(others.every(k => ["col-space", "col-plain"].every(t => { const c = base({ notebookTheme: t, units: [unit] }); const a = NB.generate(k, c), b = OLD.generate(k, c); return a.student === b.student && a.parent === b.parent; })), "every other notebook builds the same with one of these keys saved");
ok(others.every(k => JSON.stringify(NB.unitPageTheme(k, { notebookTheme: "col-space" })) === JSON.stringify(OLD.unitPageTheme(k, { notebookTheme: "col-space" }))), "Units-tab unit colours: every other kid's unchanged");
const ut = NB.unitPageTheme(KID, { notebookTheme: "col-ocean" }), P4 = K.lnLookPalette("col-ocean");
ok(ut.GD === P4.dark && ut.GM === P4.mid && ut.GL === P4.light && ut.GOLD === P4.gold && ut.GOLDD === P4.goldDeep && ut.EXTRA === OWN.screenInk && Object.values(ut).every(v => /^#[0-9a-f]{6}$/.test(v)), "…and in a set, the set's colours (as its notebook prints its unit pages)");
{ const ins = gen(NB, FIX.full, "col-ocean").student, cover = NB.unitCoverPage({ title: "Sea Turtles", emoji: "🐢" }, ut);
  ok(cover.indexOf(P4.dark) > 0 && cover.indexOf(OWN.dark) < 0 && ins.indexOf(P4.dark) > 0, "a unit cover printed from the Units tab in a set uses the set's colours, as the notebook does"); }
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
ok(/const looks=lookOpts\.looks\.map\(l=>pill\(l\.key===lookOpts\.current,esc\(l\.label\),"nbSetLook\('"\+sel\+"','"\+l\.key\+"'\)"/.test(html) && /db\.ref\("notebookSettings\/"\+kid\+"\/notebookTheme"\)\.set\(String\(key\|\|""\)\)/.test(html),
  "the app's look card lists the offer and nbSetLook saves one field — index.html unchanged");
ok(!/col-(plain|space|ocean)/.test(html), "index.html names none of the sets");
// NB_LOOKPICK (the tick list + the Kids' Corner picker) builds only from looks that have a picture card; the colour sets have none,
// so this notebook offers 0 picture looks there and the look card's pills stay the one control.
ok(typeof NB.lookCard !== "function" || K.LN_LOOKS.every(l => NB.lookCard(l.key) === null), "the colour sets have no Kids' Corner picture card: not offered in the tick list or Kids' Corner");
ok(!/function nbLookPickRow/.test(html) || /const offer=nbLookPickOffer\(sel,o\); if\(offer\.length<2\) return (part==="ticks"\?"":)?pillsHtml;/.test(html), "…so the look card keeps its plain pills for this notebook (fewer than two picture looks → pills only)");

// ── (f) page fit in Chrome ───────────────────────────────────────────────────────────────────────────────────────────────
// Each page's skeleton: every element's box height and top (0.1 px) and the page's own overflow, built IN the browser from
// notebooks.js alone (never the app) so the emoji-to-image swap and the fonts are in.
const MEASURE_FN = "function(doc){return Array.from(doc.querySelectorAll('.page')).map(function(pg){var h=[],t=pg.getBoundingClientRect().top;pg.querySelectorAll('*').forEach(function(el){var r=el.getBoundingClientRect();h.push(Math.round(r.height*10),Math.round((r.top-t)*10));});" +
  "return{over:Math.max(pg.scrollHeight-pg.clientHeight,pg.scrollWidth-pg.clientWidth),n:h.length,sig:h.join(',')};});}";
function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!fs.existsSync(chrome)) { console.log("Chrome page fit — SKIPPED (no Google Chrome at " + chrome + "; set CHROME_BIN)"); return; }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ln-looka-"));
  const cfg = []; Object.keys(FIX).forEach(f => K.LN_LOOKS.forEach(L => cfg.push({ name: f + " · " + (L.key || "own"), fix: f, look: L.key, ctx: Object.assign({}, FIX[f], { notebookTheme: L.key }) })));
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
  let pages = 0, diff = [], maxOver = 0, ownOver = 0;
  res.forEach(r => { const o = ownOf(r); pages += r.pages.length; r.pages.forEach((p, i) => { maxOver = Math.max(maxOver, p.over); if (!r.look) ownOver = Math.max(ownOver, p.over); if (!o.pages[i] || o.pages[i].sig !== p.sig || o.pages[i].over !== p.over) diff.push(r.name + "/" + r.part + " p" + (i + 1)); });
    if (o.pages.length !== r.pages.length) diff.push(r.name + "/" + r.part + " page count"); });
  ok(res.length === Object.keys(FIX).length * K.LN_LOOKS.length * 2 && !diff.length, pages + " pages (" + Object.keys(FIX).length + " fixtures × " + K.LN_LOOKS.length + " looks × student + parent): every element the same height and place as on its own look", diff.slice(0, 4).join(", "));
  ok(maxOver <= 0 && ownOver <= 0, "no page overflows its 8.5×11in sheet on any look (largest overflow " + maxOver + " px)");
}
chromeMeasure();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

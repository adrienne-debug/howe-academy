// 🔟 Tens and ones on the weekly Math play page — notebooks.js NB_MP_TENS (number sense slice 10, notebook half;
// PLAN_number_sense_2026-11-25.md §6b row 10). Her words 2026-12-01: "start these New Pre-K pages and decks: … tens and ones …".
// Four ask kinds added through the engine's mpAddKind (NB_MATHPLAY untouched). Made-up kids only.
// Run: node test_nb_mp_tens.js   (NO_CHROME=1 skips the page-fit measurement)
//   1. wiring: one marked block after NB_MATHPLAY_END, a short dated header, only mpAddKind, no Firebase / names / he-she
//   2. the kinds register (Build it, What number is this?, 10 more / 10 less, The same?) and which numbers each can use
//   3. every ask built for every number: nothing the child writes is printed, ask = 🔊 words, one-sentence guide, shows
//   4. pages for a stage-4 kid with and without the 21–100 pack (and later stages): about three tens asks + two look-backs,
//      only held numbers, no answer on the child's page, the same page on a reprint
//   5. byte for byte: kids below stage 4, off the path, switch off, school-age notebooks = the baseline (this file minus the block)
//   6. every page fits in headless Google Chrome, every Pre-K look, 0 px over
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), vm = require("vm");
// Hub join 2026-12-02: this test checks the engine + its OWN kinds; sibling ask kinds (other NB_MP_<KIND> blocks) are taken out here
// and have their own tests; the kinds together are checked by test_nb_mp_joined.js.
const SRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8").replace(/  \/\/ NB_MP_(?!TENS_START)(\w+)_START[\s\S]*?  \/\/ NB_MP_\1_END\n/g, "");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o);
const once = (s, a) => s.split(a).length === 2;
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|caleb|sara|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const SHE = /\b(he|she|him|her|his|hers)\b/i;
const range = (a, b) => [...Array(b - a + 1)].map((_, i) => a + i);

// ── 1. wiring ───────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n1. Wiring");
const A = "  // NB_MP_TENS_START", B = "  // NB_MP_TENS_END\n";
ok(once(SRC, A) && once(SRC, B) && SRC.indexOf(A) > SRC.indexOf("  // NB_MATHPLAY_END\n") && SRC.indexOf(A) < SRC.indexOf("  window.HoweNotebooks = {"), "one NB_MP_TENS block in notebooks.js, after NB_MATHPLAY_END (the table exists when it runs)");
const blk = SRC.slice(SRC.indexOf(A), SRC.indexOf(B) + B.length);
const head = (b) => { const L = b.split("\n"); let n = 0; while (n < L.length && /^\s*\/\//.test(L[n])) n++; return L.slice(0, n).join("\n"); };
ok(head(blk).split("\n").length <= 6 && /2026-12-01/.test(head(blk)) && /tens and ones/.test(head(blk)) && /NOTES_notebook_hub_blocks\.md § NB_MP_TENS/.test(head(blk)), "its header: 6 lines or fewer, her dated words, the notes pointer");
const code = blk.replace(/^\s*\/\/.*$/gm, "");
ok((code.match(/mpAddKind\(/g) || []).length === 4 && /if \(typeof mpAddKind === "function"\)/.test(code) && !/MP_[A-Z]|mpWeek|mpPage|mpAnswers|mpRoom|\bcss\b/.test(code),
  "only mpAddKind (four kinds, behind a typeof guard) — never the engine's table, sizes, CSS or page");
const nbNotes = fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8");
ok(/^## NB_MP_TENS$/m.test(nbNotes), "NOTES_notebook_hub_blocks.md has its § NB_MP_TENS");
ok(!FB.test(blk) && !NAMES.test(blk) && !SHE.test(code), "no Firebase or storage, no family or kid name, no guessed he / she");
ok(!/class="(?!mp-num|mp-word|mp-art|mp-svg)[^"]*"/.test(code), "no new CSS class (the engine's mp-num / mp-word / mp-art / mp-svg only) — the page's CSS is byte for byte the engine's");

// ── load: the real notebooks.js, with the kind table exposed ────────────────────────────────────────────────────────
function load(src, expose) {
  if (expose) src = src.replace("  window.HoweNotebooks = {", "  window.__mp = { kinds: MP_KINDS, cardNum: mpCardNum };\n  window.HoweNotebooks = {");
  const c = { window: {}, console }; vm.createContext(c); vm.runInContext(src, c); return c.window;
}
const WN = load(SRC, true), NEW = WN.HoweNotebooks, BASE = SRC.replace(blk, ""), OLD = load(BASE).HoweNotebooks;
const KINDS = WN.__mp.kinds, K = {}; KINDS.forEach((k) => { K[k.id] = k; });

// the stage-4 kid's cards, through the real wire (nbMathPlayCtx → nsKidArea / nsCardsFor) and the real starter unit
const fnSrc = (s, n) => { const i = s.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = s.indexOf("{", i); k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (!d) return s.slice(i, k + 1); } } };
const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible"].map((n) => fnSrc(HTML, n)).join("\n");
const VOCAB = HTML.slice(HTML.indexOf("const MAST_VOCAB_DEFS={"), HTML.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
const SU = HTML.slice(HTML.indexOf("// STARTER_UNITS_START"), HTML.indexOf("// STARTER_UNITS_END"));
const WIRE = HTML.slice(HTML.indexOf("// NB_MATHPLAY_WIRE_START"), HTML.indexOf("// NB_MATHPLAY_WIRE_END"));
const G = { masteryData: { sam: [], sam_custom_items: [], sam_settings: {} }, unitStudies: {}, nbs: {} };
const Wd = new Function("G", `
  const masteryData=G.masteryData, currData={subjects:{},done:{}}, notebookSettings=G.nbs; let unitStudies=G.unitStudies;
  function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
  let masteryKid="sam"; function subjName(k,s){ return s; } const MAST_BANK_MAP={}; function ldPin(){ return null; } let tab="units";
  ${VOCAB}
  ${GATE}
  ${SU}
  ${WIRE}
  return { STARTER_UNITS, nbMathPlayCtx, _mfpNum100Cards };`)(G);
const U = Wd.STARTER_UNITS.math_fluency_path(); U.enrolled = { sam: true }; G.unitStudies.math_fluency_path = U;
const MPC = {};
for (let n = 1; n <= 8; n++) { U.kidStage = { sam: { stage: n } }; MPC[n] = Wd.nbMathPlayCtx("sam"); }
// the 21–100 pack lives in Mastery, beside the stage: today's wire doesn't hand it over (nsKidArea reads the unit only)
G.masteryData.sam = Wd._mfpNum100Cards().map((c, i) => ({ id: "sam_" + c.name, subject: "Numbers", prompt: c.name, status: "active", tier: "daily" }));
U.kidStage = { sam: { stage: 4 } };
const wireWithPack = Wd.nbMathPlayCtx("sam");
G.masteryData.sam = [];
// what a pack-aware wire would add: each pack card as a Numbers card at the kid's stage ("beside the stage")
const withPack = (M) => Object.assign({}, M, { cards: M.cards.concat(Wd._mfpNum100Cards().map((c) => ({ deck: "Numbers", name: c.name, family: c.family, stage: M.stage, strand: "numerals", forms: ["say", "make", "place", "choose", "match", "order", "speed"] }))) });
const heldOf = (M) => { const s = new Set(); M.cards.forEach((c) => { const v = WN.__mp.cardNum(c); if (v != null) s.add(v); }); return s; };

// ── 2. the kinds ────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n2. The kinds and their numbers");
ok(J(KINDS.map((k) => k.id).slice(0, 4)) === J(["dots", "color", "more", "less"]) && ["tbuild", "tread", "tenml", "tsame"].every((id) => K[id]), "the four kinds joined the table after the engine's own", KINDS.map((k) => k.id));
ok(J(["tbuild", "tread", "tenml", "tsame"].map((id) => [K[id].form, K[id].stages])) === J([["make", [4, 99]], ["show", [4, 99]], ["place", [4, 99]], ["explain", [4, 99]]]),
  "forms make / show / place / explain (the notebook's, never the drill's say), offered from stage 4 (Tens) on");
const valuesOf = (id, M) => { const s = new Set(); M.cards.forEach((c) => { if (K[id].strands.indexOf(c.strand) < 0) return; const v = K[id].value(c); if (v != null) s.add(v); }); return [...s].sort((a, b) => a - b); };
const held4 = heldOf(MPC[4]), heldP = heldOf(withPack(MPC[4]));
const DEC = [30, 40, 50, 60, 70, 80, 90];
// her yes 2026-12-02 ("Yes, add the tens"): the engine reads the decade words (MP_DECADES), so they are held numbers, pack or not
ok(J([...held4].sort((a, b) => a - b)) === J(range(1, 20).concat(DEC, [100])) && !wireWithPack.cards.some((c) => +c.name > 20), "today's wire: a stage-4 kid holds 1–20 (numerals, counting words, 10 + n) and 30, 40 … 100 (the decade words); the 21–100 pack in Mastery is NOT in ctx.mathPlay");
const want = { tbuild: range(11, 19).concat(DEC), tread: range(11, 19).concat(DEC), tenml: range(11, 19).concat(DEC, [100]), tsame: [11, 14, 17].concat(DEC) };
ok(["tbuild", "tread", "tenml", "tsame"].every((id) => J(valuesOf(id, MPC[4])) === J(want[id])), "stage 4, no pack: offered numbers = the “10 + n” teens and the decade words (thirty … ninety, one hundred)",
  ["tbuild", "tread", "tenml", "tsame"].map((id) => id + ":" + valuesOf(id, MPC[4]).join(",")));
ok(!MPC[4].cards.some((c) => /^\d+$/.test(c.name) && +c.name <= 20 && ["tbuild", "tread", "tenml", "tsame"].some((id) => K[id].value(c) != null)), "the stage-1/2 numerals 1–20 never feed a tens ask (the look-backs stay the earlier skills)");
ok(J(valuesOf("tbuild", withPack(MPC[4]))) === J(range(11, 99).filter((n) => n !== 20)) && J(valuesOf("tenml", withPack(MPC[4]))) === J(range(11, 100).filter((n) => n !== 20)) && J(valuesOf("tsame", withPack(MPC[4]))) === J([11, 14, 17].concat(DEC)),
  "with the pack's numerals: Build it / What number 11–99, 10 more / less 11–100 (not 20: a stage-2 numeral), The same? decades + 11, 14, 17");
ok([1, 2, 3].every((st) => ["tbuild", "tread", "tenml", "tsame"].every((id) => !valuesOf(id, MPC[st]).length)), "stages 1–3 hold no card a tens kind takes");

// ── 3. every ask, every number ──────────────────────────────────────────────────────────────────────────────────────
console.log("\n3. Every ask: nothing the child writes is printed");
const C = { dark: "var(--ju-dark)", deep: "var(--ju-deep)", mid: "var(--ju-mid)", light: "var(--ju-light)", pale: "var(--ju-pale)", ink: "var(--ink)" };
const rndOf = (seed) => { let a = seed * 9301 + 49297; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const numsIn = (s) => (text(s).match(/\d+/g) || []).map(Number);
const plain = (h) => h.replace(/<[^>]+>/g, "");
const oneSentence = (g) => /[.?]$/.test(g) && !/[.?!]\s+[A-Z]/.test(g.slice(0, -1));
const bad3 = []; let built3 = 0; const variants = { up: 0, down: 0, same: 0, diff: 0 };
["tbuild", "tread", "tenml", "tsame"].forEach((id) => want[id].concat(id === "tsame" ? [] : range(21, 29)).forEach((n) => [1, 2, 3, 4, 5, 6].forEach((seed) => {
  if (id === "tsame" && n > 90) return;
  const b = K[id].build(n, { stage: 4, label: "Tens", current: true, cardStage: 4, shift: 3 }, rndOf(seed), C); built3++;
  const f = [], t = Math.floor(n / 10), o = n % 10, wtx = text(b.work);
  if (plain(b.ask) !== b.say) f.push("ask ≠ 🔊 words");
  if (!oneSentence(b.guide) || SHE.test(b.guide)) f.push("guide not one sentence: " + b.guide);
  if (b.size !== "m" || !/^<div class="mp-art">/.test(b.work)) f.push("size / mp-art");
  const printed = numsIn(b.ask).concat(numsIn(b.work)); if (!printed.every((x) => b.shows.indexOf(x) >= 0)) f.push("a printed number not in shows " + printed);
  const circles = (b.work.match(/<circle /g) || []).length, sticks = (b.work.match(/<rect [^>]*height="(70|80)"/g) || []).length;
  if (id === "tbuild") {
    if (circles !== 1 || sticks !== 1 || wtx !== "= 10 = 1 tens ones") f.push("build: more than the key is drawn: " + circles + "/" + sticks + " " + wtx);
    if (!/show me what the \d+ means/.test(b.guide) || b.guide.indexOf("show me what the " + t + " means") < 0 || !/not \d+ dots?\.$/.test(b.guide)) f.push("build: the “show me what the " + t + " means” check");
    if (b.guide.indexOf(t + (t === 1 ? " ten-stick" : " ten-sticks")) < 0) f.push("build guide");
    if (J(b.shows) !== J([n, 10, 1])) f.push("shows");
  }
  if (id === "tread") {
    if (sticks * 10 + circles !== n || sticks !== t) f.push("read: drawn " + sticks + " sticks + " + circles + " dots ≠ " + n);
    if (wtx !== "=" || numsIn(b.ask).length) f.push("read: a number on the page " + wtx);
    if (b.guide.indexOf("It is " + n) !== 0) f.push("read guide");
    if (J(b.shows) !== J([n])) f.push("shows (the answer, so the kid must hold it)");
  }
  if (id === "tenml") {
    const up = /10 more/.test(b.say), ans = up ? n + 10 : n - 10; variants[up ? "up" : "down"]++;
    if (wtx !== String(n) || numsIn(b.ask).indexOf(ans) >= 0) f.push("10 more / less: the answer printed " + wtx);
    if ((n < 20 || n > 90) && up) f.push("10 more past the chart / out of the held teens");
    if ((b.work.match(/stroke-width:3\.5/g) || []).length !== 1 || (b.work.match(/<rect /g) || []).length !== 20) f.push("two rows of ten, one empty square marked");
    if (J(b.shows) !== J([n, 10, ans]) || b.guide.indexOf(" is " + ans + ",") < 0) f.push("shows / guide");
    const col = (n - 1) % 10, cells = [...b.work.matchAll(/<rect x="([\d.]+)" y="([\d.]+)"[^>]*stroke-width:([\d.]+)/g)].map((m) => [+m[1], +m[2], +m[3]]), mark = cells.find((c) => c[2] === 3.5), tx = /<text x="([\d.]+)" y="([\d.]+)"/.exec(b.work);
    if (!mark || Math.abs(mark[0] + 23 - +tx[1]) > 0.1 || (up ? mark[1] < +tx[2] : mark[1] > +tx[2] - 27)) f.push("the empty square isn't right " + (up ? "under" : "above") + " the number");
  }
  if (id === "tsame") {
    const same = /^The same/.test(b.guide); variants[same ? "same" : "diff"]++;
    if (wtx !== "same different" || /(circle|ellipse)/.test(b.work)) f.push("same: something circled for them " + wtx);
    if (!/: the same or different\? Draw or tell why\.$/.test(b.say)) f.push("same: the words");
    if (o === 0 && b.say.indexOf(t + (t === 1 ? " ten or " : " tens or ") + (same ? n : t) + " ones") !== 0) f.push("same: decade pair " + b.say);
    if (o > 0 && b.say.indexOf("1 ten and " + o + (o === 1 ? " one" : " ones") + ", or " + (same ? n : 1 + o) + " ones") !== 0) f.push("same: teen pair " + b.say);
    if (b.shows.indexOf(n) < 0) f.push("shows holds the number it's about");
  }
  if (f.length) bad3.push(id + " " + n + " seed " + seed + ": " + f.join("; "));
})));
ok(!bad3.length && built3 > 300, built3 + " asks built: ask = its 🔊 words; one-sentence guide; every printed number in shows; Build it draws only the key; What number draws exactly n and prints no number; 10 more / less prints only n, the empty square right under / above; The same? circles nothing", bad3.slice(0, 5));
ok(variants.up > 20 && variants.down > 40 && variants.same > 20 && variants.diff > 10, "both ways show up: 10 more and 10 less, “the same” and “different” pairs", variants);
const ex = { tbuild: K.tbuild.build(47, {}, rndOf(1), C), tread: K.tread.build(47, {}, rndOf(1), C) };
ok(/show me what the 4 means” — it should be the 4 sticks, not 4 dots\.$/.test(ex.tbuild.guide) && /^It is 47 — did they count the sticks by tens \(10, 20, 30, 40\), then the dots by ones, and write 47\?$/.test(ex.tread.guide),
  "the plan's check, in her words: Build 47 → “show me what the 4 means” (4 sticks, not 4 dots)", [ex.tbuild.guide, ex.tread.guide]);

// ── 4. pages ────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n4. Pages for a kid at stage 4 and later");
const GEN = NEW.GENERATORS, kids = Object.keys(GEN);
const preK = kids.find((k) => GEN[k].prek && GEN[k].prek.ownPlanner), kinder = kids.find((k) => GEN[k].prek && !GEN[k].prek.ownPlanner), school = kids.filter((k) => !GEN[k].prek);
const LOOKKEYS = Object.keys(NEW.themes);
const KL = [[preK, {}], [kinder, {}]].concat(LOOKKEYS.map((k) => ["sam", { notebookTheme: k }]));
const DATES5 = { monday: "Nov 30", tuesday: "Dec 1", wednesday: "Dec 2", thursday: "Dec 3", friday: "Dec 4" }, DATES3 = { monday: "Nov 30", wednesday: "Dec 2", friday: "Dec 4" };
const ALL_ON = { nbLowercase: true, nbFindIt: true, nbTeens: true, nbShapesAhead: true, nbSkipNoSchoolDays: false };
const card = (subject, prompt, status, tier) => ({ id: subject.slice(0, 3).toLowerCase() + "_" + prompt, subject, prompt: String(prompt), status, tier, drop_count: 0, recentMiss: 0 });
const ITEMS = [].concat(["A", "B", "C"].map((l) => card("Letters", l, "active", "monthly")), ["1", "2", "3", "4", "5"].map((n) => card("Numbers", n, "active", "monthly")), [card("Numbers", "6", "introduction", "daily")]);
const ctxOf = (extra) => Object.assign({ kidName: "Sam", weekNum: "week12", weekDates: "Nov 30 – Dec 4, 2026", weekData: { dates: DATES5, tasks: [] }, masteryItems: ITEMS, reviewCap: 2, extraPages: {},
  letterCursor: { week: 11, idx: 2, adv: 1 }, numberCursor: null }, extra || {});
const gen = (N, kid, c) => N.generate(kid, JSON.parse(J(c)));
const pageOf = (doc, label) => { const i = doc.indexOf('<div class="page-label">' + label); if (i < 0) return null; const j = doc.indexOf('<div class="page-label">', i + 10); return doc.slice(i, j < 0 ? doc.lastIndexOf("</body>") : j); };
// an ask's printed numbers: its words and the <text> of its art (not the day, the ask's count or the page around it)
const asksOf = (pg) => pg.split('<div class="mp-ask lnt-q').slice(1).map((b) => { const w = /<span class="mp-words">(.*?)<\/span>(<span class="mp-tag">|<\/div>)/.exec(b)[1], art = b.slice(b.indexOf('<div class="mp-art'), b.indexOf("</svg>", b.indexOf('<div class="mp-art')));
  return { kind: /^ mp-(\w+)"/.exec(b)[1], box: b, words: plain(w), shown: numsIn(w).concat([...art.matchAll(/<text[^>]*>(.*?)<\/text>/g)].flatMap((m) => numsIn(m[1]))) }; });
const keysOf = (gpg) => [...gpg.matchAll(/<span class="mp-key-a">(.*?)<\/span> <span class="mp-key-r">— (.*?)<\/span><\/div><span class="mp-key-w">(.*?)<\/span>/g)].map((m) => ({ a: m[1], g: m[2], w: m[3] }));
const TENS = ["tbuild", "tread", "tenml", "tsame"];
const answerOf = (k, g) => { const m = k === "tread" ? /^It is (\d+)/.exec(g) : k === "tenml" ? / is (\d+), in the box/.exec(g) : null; return m ? +m[1] : null; };
const stats = {}; const bad4 = []; let n4 = 0;
[["4", MPC[4]], ["4 + pack", withPack(MPC[4])], ["5", MPC[5]], ["6", MPC[6]], ["6 + pack", withPack(MPC[6])]].forEach(([nm, M]) => {
  const held = heldOf(M), s = stats[nm] = { weeks: 0, tens: 0, tensCur: 0, tensRev: 0, rev: 0, same: 0, nums: new Set(), dec: {} };
  KL.forEach(([kid, lk]) => range(1, 12).forEach((w) => [DATES5, DATES3].forEach((dt) => {
    const c = ctxOf(Object.assign({ weekNum: "week" + w, weekData: { dates: dt, tasks: [] }, mathPlay: M }, lk)), r = gen(NEW, kid, c); n4++;
    const pg = pageOf(r.student, "Math Play — Week"), gpg = pageOf(r.parent, "Grown-Up Guide — Math Play"), f = [];
    if (!pg || !gpg) { bad4.push(nm + " week" + w + ": no page"); return; }
    if (J(gen(NEW, kid, c)) !== J(r)) f.push("reprint differs");
    const As = asksOf(pg), Ks = keysOf(gpg);
    if (As.length !== Object.keys(dt).length) f.push("not one a day");
    As.forEach((a, i) => {
      if (TENS.indexOf(a.kind) < 0) return;
      const k = Ks[i], ans = answerOf(a.kind, k.g), shown = a.shown;
      if (!shown.every((x) => held.has(x))) f.push(a.kind + ": a number the kid has no card for " + shown);
      if (ans != null && (shown.indexOf(ans) >= 0 || (!held.has(ans)))) f.push(a.kind + ": its answer " + ans + " is printed or not held");
      if (r.student.indexOf(k.g) >= 0) f.push("a guide line on the child's page");
      if (dt === DATES5) { s.tens++; if (k.w === "this stage") s.tensCur++; else s.tensRev++; if (a.kind === "tsame") s.same++; shown.forEach((x) => s.nums.add(x)); if (Math.max.apply(null, shown.concat([ans || 0])) >= 30) s.dec[a.kind] = (s.dec[a.kind] || 0) + 1; }
    });
    if (dt === DATES5) { s.weeks++; s.rev += Ks.filter((k) => k.w !== "this stage").length; }
    if (/^4/.test(nm) && dt === DATES5 && Ks.filter((k) => k.w === "this stage").length !== 3) f.push("stage 4: not three this-stage asks");
    if (/^[56]$/.test(nm) && As.some((a, i) => TENS.indexOf(a.kind) >= 0 && Ks[i].w === "this stage")) f.push("a tens ask as “this stage” past stage 4 with no new cards");
    if (f.length) bad4.push(nm + " " + (lk.notebookTheme || kid) + " week" + w + " " + Object.keys(dt).length + "d: " + f.join("; "));
  })));
});
ok(!bad4.length && n4 >= 500, n4 + " path-kid builds (stages 4, 4 + pack, 5, 6, 6 + pack; every look; 12 weeks; 5- and 3-day weeks): reprint identical; only held numbers; no answer printed; no guide line on the child's page", bad4.slice(0, 5));
const avg = (nm, f) => (stats[nm][f] / stats[nm].weeks);
ok(avg("4", "tens") >= 2 && avg("4", "tens") <= 3.2 && avg("4", "rev") === 2 && avg("4", "tensRev") === 0, "stage 4: about three tens asks a week (" + avg("4", "tens").toFixed(2) + "; the 10 + n cards also feed “Draw 14 dots”) and two look-backs at earlier skills");
ok(avg("4 + pack", "tens") >= 2.5 && [...stats["4 + pack"].nums].some((x) => x > 20), "stage 4 with the pack: " + avg("4 + pack", "tens").toFixed(2) + " tens asks a week, two-digit numbers past 20");
ok([...stats["4"].nums].every((x) => x <= 20 || (x % 10 === 0 && x <= 100)) && TENS.every((id) => stats["4"].dec[id] > 0), "stage 4 without the pack: past 20, only the decades the kid holds (30, 40 … 100), and every tens kind gets them", stats["4"].dec);
const sameWeeks = (M) => range(1, 52).filter((w) => /mp-tsame/.test(pageOf(gen(NEW, preK, ctxOf({ weekNum: "week" + w, mathPlay: M })).student, "Math Play — Week"))).length / 52;
const sw4 = sameWeeks(MPC[4]), swP = sameWeeks(withPack(MPC[4]));
// without the pack it was a third of weeks on 11, 14, 17 alone; the held decade words (2026-12-02) give it seven more numbers
ok(sw4 > 0.1 && sw4 < 0.6 && swP < 0.4, "The same? is sparing: on " + Math.round(sw4 * 100) + "% of a year's stage-4 weeks (" + Math.round(swP * 100) + "% with the pack)");
ok(avg("5", "tensRev") > 0.5 && avg("5", "tensCur") === 0 && avg("6", "tensCur") === 0, "later stages: tens asks come back only as look-backs (stage 5: " + avg("5", "tensRev").toFixed(2) + " a week)");
const tab = gen(NEW, preK, ctxOf({ mathPlay: MPC[4], nbPageTags: true })), tpg = pageOf(tab.student, "Math Play — Week");
const says = [...tpg.matchAll(/class="mp-ask lnt-q mp-(\w+)" data-nb-say="([^"]*)"/g)].filter((m) => TENS.indexOf(m[1]) >= 0);
ok(says.length >= 2 && says.every((m) => /^\w+day\. /.test(m[2]) && !/ is \d+|It is/.test(m[2])), "tablet: each tens ask's 🔊 reads the day and the ask, never the answer", says.map((m) => m[2]));

// ── 5. byte for byte ────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n5. Everyone else: byte for byte the baseline (this notebooks.js minus NB_MP_TENS)");
let same = 0; const diff = [];
const OTHERS = [{}, { mathPlay: null }, { mathPlay: MPC[1] }, { mathPlay: MPC[2] }, { mathPlay: MPC[3] }, { mathPlay: { on: false, stage: 4 } }, { mathPlay: Object.assign({}, MPC[4], { on: false }) }];
KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => ["week12", "week13"].forEach((wk) => [DATES5, DATES3].forEach((dt) => OTHERS.forEach((m) => [false, true].forEach((tags) => {
  const c = ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] } }, lk, lv, m, tags ? { nbPageTags: true } : {}));
  if (J(gen(NEW, kid, c)) === J(gen(OLD, kid, c))) same++; else diff.push(kid + "/" + (lk.notebookTheme || "own") + "/" + wk + "/" + J(m).slice(0, 40));
}))))));
ok(!diff.length && same >= 500, "stages 1–3, off the path, no unit, switch off: " + same + " Pre-K / K builds (every look, both levels, two weeks, 5- and 3-day, paper and tablet) byte for byte", diff.slice(0, 4));
const SC = []; school.forEach((k) => [{}, { mathPlay: MPC[4] }, { mathPlay: withPack(MPC[6]) }].forEach((m) => SC.push(J(gen(NEW, k, ctxOf(m))) === J(gen(OLD, k, ctxOf(m))))));
ok(SC.length >= 9 && SC.every(Boolean), "every school-age notebook, even for a stage-4 kid: byte for byte (" + SC.length + " builds)");
const css4 = (r) => r.student.slice(0, r.student.indexOf("</style>"));
ok(css4(gen(NEW, preK, ctxOf({ mathPlay: MPC[4] }))) === css4(gen(OLD, preK, ctxOf({ mathPlay: MPC[4] }))), "a stage-4 kid's CSS is the engine's, unchanged (the art is inline SVG)");

// ── 6. fit ──────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n6. Pages fit (headless Google Chrome)");
(function chromeMeasure() {
  const chrome = process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (process.env.NO_CHROME || !fs.existsSync(chrome)) { console.log("  Chrome page measurement — SKIPPED (" + (process.env.NO_CHROME ? "NO_CHROME" : "no Google Chrome") + ")"); return; }
  const docs = [];
  // the widest / wordiest mix: 99, 98, 97 (nine sticks, nine dots), 90 and 17 (The same?'s longest words) — five tens asks
  const wide = { on: true, kid: "sam", stage: 4, label: "Tens", title: "Math Fluency Path", cards: [99, 98, 97, 90, 80, 17, 100, 89, 88, 1, 10].map((n) => ({ deck: "Numbers", name: String(n), family: "x", stage: 4, strand: n === 1 || n === 10 ? "none" : "count", forms: ["make"] })) };   // "count": only the tens kinds take them · 1 and 10 held (the key, "10 more"), feeding no ask
  [MPC[4], withPack(MPC[4]), MPC[5]].forEach((M, mi) => KL.forEach(([kid, lk]) => [{}, { nbLevel: ALL_ON }].forEach((lv) => [DATES5, DATES3].forEach((dt) => ["week12", "week15"].forEach((wk) => [false, true].forEach((tags) => {
    if ((dt === DATES3 && lv.nbLevel) || (tags && (wk !== "week12" || dt !== DATES5))) return;
    const r = gen(NEW, kid, ctxOf(Object.assign({ weekNum: wk, weekData: { dates: dt, tasks: [] }, mathPlay: M, kidName: lv.nbLevel ? "Maximiliana" : "Sam" }, lk, lv, tags ? { nbPageTags: true } : {})));
    const nm = ["stage 4", "stage 4 + pack", "stage 5"][mi] + " · " + (lk.notebookTheme || kid) + (lv.nbLevel ? " · K level" : "") + " · " + Object.keys(dt).length + "d " + wk + (tags ? " · tablet" : "");
    docs.push({ name: nm + " page", html: r.student }); docs.push({ name: nm + " guide", html: r.parent });
  }))))));
  KL.forEach(([kid, lk]) => [false, true].forEach((tags) => { const r = gen(NEW, kid, ctxOf(Object.assign({ mathPlay: wide }, lk, tags ? { nbPageTags: true } : {}))); docs.push({ name: "five wide tens asks · " + (lk.notebookTheme || kid) + (tags ? " · tablet" : ""), html: r.student, wide: true }); docs.push({ name: "five wide tens asks guide · " + (lk.notebookTheme || kid), html: r.parent }); }));
  const M = "function(doc){var out=[];doc.querySelectorAll('.page').forEach(function(pg){var worst=pg.scrollHeight-pg.clientHeight;" +
    "pg.querySelectorAll('.body,.card,.p-sec,.p-sec-b,.col2,.key-section,.mp-asks').forEach(function(el){var h=el.scrollHeight-el.clientHeight;if(h>worst)worst=h;});" +
    "var b=pg.querySelector('.body');if(b){var br=b.getBoundingClientRect(),low=br.top;Array.from(b.children).forEach(function(c){var r=c.getBoundingClientRect();if(r.height>0)low=Math.max(low,r.bottom);});worst=Math.max(worst,Math.round(low-br.bottom));}" +
    "var tl=0;pg.querySelectorAll('.mp-ask').forEach(function(a){var ar=a.getBoundingClientRect();a.querySelectorAll('.mp-art,.mp-words').forEach(function(x){var r=x.getBoundingClientRect();worst=Math.max(worst,Math.round(r.bottom-ar.bottom+2),Math.round(r.right-ar.right+2),Math.round(ar.left-r.left+2));});" +
    "var wk=a.querySelector('.mp-work'),art=a.querySelector('.mp-art');if(wk&&art)worst=Math.max(worst,Math.ceil(art.getBoundingClientRect().height-parseFloat(wk.style.minHeight)));" +
    "var w=a.querySelector('.mp-words');if(w&&/mp-t(build|read|enml|same)/.test(a.className)&&w.getBoundingClientRect().height>30)tl++;});" +
    "out.push({w:worst,mp:pg.querySelectorAll('.mp-ask').length,tens:pg.querySelectorAll('.mp-tbuild,.mp-tread,.mp-tenml,.mp-tsame').length,twoLine:tl});});return out;}";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nb-mp-tens-"));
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
  const over = []; let pages = 0, tensPages = 0, tensAsks = 0, worst = -1e9, wideSeen = 0, twoLine = 0;
  docs.forEach((d, i) => res[i].forEach((v, p) => { pages++; if (v.tens) { tensPages++; tensAsks += v.tens; } twoLine += v.twoLine; if (v.w > worst) worst = v.w; if (v.w > 0) over.push(d.name + " page " + p + " +" + v.w + "px"); if (d.wide && v.tens === 5) wideSeen++; }));
  console.log("  measured " + docs.length + " documents, " + pages + " pages (" + tensPages + " Math play pages with " + tensAsks + " tens asks; " + twoLine + " of them on two lines); worst " + worst + "px");
  ok(!over.length && tensPages >= 100, "every page and guide fits, 0 px over, every ask's words and art inside its box, no art taller than its height class (stages 4, 4 + pack, 5; every look; Pre-K and K levels; a long name; 5- and 3-day weeks; paper and tablet)", over.slice(0, 6).join(" | "));
  ok(wideSeen === KL.length * 2, "the widest, wordiest week (five tens asks: 99 / 98 / 97 sticks and dots, The same? on 90 and 17) fits in every look, paper and tablet", wideSeen + " of " + KL.length * 2);
})();

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

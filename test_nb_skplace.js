// 📏 NBSKPLACE — a placement check for the 📖 Word of the day and ✏️ Language ladders (Andrew's "go" 2026-12-20, the second piece of
// "Extra help plan for school families"). Run: node test_nb_skplace.js
//  (a) the marks: one NBSKPLACE block right after NBREASON; no DOM / Firebase / window; index.html changes one line and writes
//      nothing new; the fixture takes both out exactly; no 🔀 in index.html
//  (b) nothing else moves: every notebook builds byte for byte as the tree without it; the other three ladders' checks are the same
//  (c) the language check: three parts (two at the first and last level) of six of that level's own questions, its kinds in turn;
//      no answer on a child's page; the grown-up's page has every answer and how to choose
//  (d) the word check: six of the level's own words and their own meanings per part, each meaning once, mixed the same every time
//  (e) bad input → "" (the app then says it couldn't); the same input → the same pages
//  (f) the app's side, run: the Ladders card shows 🖨 Print placement for the two kinds
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const RSO = require("./test_fixtures/read_steps_out.js"), SRC = RSO.nb(rd("notebooks.js")), IX = RSO.out(rd("index.html")), FX = require("./test_fixtures/nb_skplace_out.js"), BASE = FX.nb(SRC), IXB = FX.out(IX);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // NBSKPLACE_START", E = "  // NBSKPLACE_END\n", B0 = SRC.indexOf(S), B1 = SRC.indexOf(E);
ok("one NBSKPLACE block, right after NBREASON", B0 === SRC.indexOf("  // NBREASON_END\n") + "  // NBREASON_END\n".length && B1 > B0 && SRC.split("NBSKPLACE_START").length === 2);
const BLK = SRC.slice(B0, B1 + E.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === require("./test_fixtures/lad_stay_out.js").nb(SRC).replace(BLK, () => "") && FX.nb(BASE) === BASE && !/NBSKPLACE|skpPlacementDoc|SKP_/.test(BASE));
ok("the block dates his words", /2026-12-18/.test(BLK) && /2026-12-20/.test(BLK) && /a little extra help at home/.test(BLK));
ok("no DOM, no Firebase, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\./i.test(BC));
ok("no kid or family name, no theme word in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC) && !/snake|transformer|autobot|unicorn|dinosaur/i.test(BC));
ok("index.html: one changed line, nothing else", IX.split("NBSKPLACE").length === 3 && IXB.length < IX.length && FX.out(IXB) === IXB && !/NBSKPLACE/.test(IXB) && /NBLADDER_NOPLACE\[k\]=true; \}\);\n/.test(IXB) && !/NBLADDER_NOPLACE\[k\]=true/.test(IX));
ok("index.html has the same db.ref( calls as before (no new write)", (IX.match(/db\.ref\(/g) || []).length === (IXB.match(/db\.ref\(/g) || []).length);
ok("the fixture opts into the control chain", typeof FX.controlChain === "string" && !!FX.controlChain);
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

const TYPES = { ben: "lib12", cat: "lib34", sam: "lib78", zara: "g4" };
const load = (s) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE), L = NB.ladders, LO = OLD.ladders;
const WJ = JSON.parse(rd("ladders/word_of_day.json")), GJ = require("./test_fixtures/testprep_out.js").lang(JSON.parse(rd("ladders/language.json"))) /* 📝 TESTPREP (2026-12-27, test_testprep.js): the 1st- and 2nd-grade Language rungs and the Test prep switch — taken out first */, RJ = JSON.parse(rd("ladders/reasoning.json")), NJ = JSON.parse(rd("ladders/number_thinking.json")), AJ = RSO.data(JSON.parse(rd("ladders/read_and_answer.json")));

console.log("(b) nothing else moves");
{
  const WEEK = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026" };
  const FILES = { reading: AJ, number: NJ, reasoning: RJ, words: WJ, language: GJ };
  const mk = (N, kid, gk) => { const lads = {}; Object.keys(FILES).forEach((k) => { const tr = N.ladders.track(k, FILES[k], k === "number" ? { shared: true } : undefined), lv = N.ladders.defaultLevel(k, gk) || null;
      const st = { on: true, lv: lv, lvFrom: "grade", opt: false, cur: null, days: null, wf: null }; lads[k] = Object.assign(st, { ready: true, next: lv ? N.ladders.next(tr, st, 16, N.ladders.perWeek[k]) : null }); });
    return { nbKidName: kid, kidName: kid, grade: gk + "th Grade", weekNum: "week16", weekDates: "Dec 14–16, 2026", weekData: { dates: WEEK, tasks: [] }, extraPages: {}, ladders: lads }; };
  const both = (o) => (o ? (o.student || "") + "<<P>>" + (o.parent || "") + J(Object.keys(o).sort()) : "null");
  for (const [kid, gk] of Object.keys(NB.GENERATORS).map((k) => [k, "4"]).concat([["zed", "5"], ["zara", "4"], ["ben", "2"], ["cat", "4"], ["sam", "7"]])) {
    let a, b; try { a = both(NB.generate(kid, mk(NB, kid, gk))); } catch (e) { a = "THROW " + e.message; } try { b = both(OLD.generate(kid, mk(OLD, kid, gk))); } catch (e) { b = "THROW " + e.message; }
    ok(kid + ": the notebook builds byte for byte as before", a === b && !/^THROW/.test(a));
  }
  ok("the reading, number and puzzle checks are the same pages", ["g2", "g5"].every((lv) => L.placementDoc("reading", AJ, { lv: lv, kidName: "A" }) === LO.placementDoc("reading", AJ, { lv: lv, kidName: "A" }) && L.placementDoc("number", NJ, { lv: lv, kidName: "A", shared: true }) === LO.placementDoc("number", NJ, { lv: lv, kidName: "A", shared: true }) && L.placementDoc("reasoning", RJ, { lv: lv, kidName: "A" }) === LO.placementDoc("reasoning", RJ, { lv: lv, kidName: "A" })) && L.placementDoc("reading", AJ, { lv: "g2" }).length > 1000);
  ok("before: no check for either kind", LO.placementDoc("words", WJ, { lv: "g4" }) === "" && LO.placementDoc("language", GJ, { lv: "g6" }) === "");
}

const pagesOf = (doc) => doc.split('<div class="page" data-rs="1">').slice(1);
const ORDER = GJ.order, lab = (D, k) => D.levels[k].label;
const want = (lv) => { const i = ORDER.indexOf(lv); return i === 0 ? [ORDER[0], ORDER[1]] : i === ORDER.length - 1 ? [ORDER[i - 1], ORDER[i]] : [ORDER[i - 1], ORDER[i], ORDER[i + 1]]; };

console.log("(c) the language check");
for (const lv of ORDER) {
  const doc = L.placementDoc("language", GJ, { lv: lv, kidName: "Sam" }), pg = pagesOf(doc), parts = want(lv), kids = pg.slice(0, -1), key = pg[pg.length - 1], tag = "language " + lv + ": ";
  ok(tag + "a page for each level around it and one for the grown-up", pg.length === parts.length + 1 && kids.every((p, i) => p.indexOf("Language check — Part " + (i + 1)) > 0 && p.indexOf(">" + lab(GJ, parts[i]) + "<") > 0) && /for the grown-up/.test(key), pg.length);
  let good = true, nq = 0; const kindsSeen = [];
  kids.forEach((p, i) => { const items = Object.values(GJ.levels[parts[i]].items), qs = p.split('<div class="skp-q">').slice(1); if (qs.length !== 6) good = false;
    const seen = {}; qs.forEach((q) => { nq++; const it = items.find((x) => x.c.every((c) => q.indexOf(">" + c.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;") + "<") > 0) && q.indexOf(x.text.replace(/&/g, "&amp;")) > 0); if (!it) { good = false; return; } seen[it.type] = 1; if (it.rule && p.indexOf(it.rule) >= 0) good = false; });
    kindsSeen.push(Object.keys(seen).length === new Set(items.map((x) => x.type)).size); });
  ok(tag + "six of that level's own questions on each part, every kind the level has, no rule or answer on the child's page", good && kindsSeen.every(Boolean) && kids.every((p) => !/rs-key|→/.test(p)), [nq, kindsSeen]);
  ok(tag + "numbered 1 to " + nq + " across the parts; the grown-up's page answers each", Array.from({ length: nq }, (_, i) => i + 1).every((n) => key.indexOf("<b>" + n + ".</b> ") > 0) && key.indexOf("<b>" + (nq + 1) + ".</b>") < 0 && (key.match(/<p class="rs-key"><b>\d+\.<\/b> [A-E]( — |<)/g) || []).length === nq);
  ok(tag + "how to choose names real levels, and says it changes nothing", /How to choose/.test(key) && /five or six/.test(key) && parts.some((k) => key.indexOf("→ " + lab(GJ, k) + ".") > 0) && /doesn’t change anything in the app/.test(key));
  ok(tag + "balanced HTML, a whole document", (doc.match(/<div/g) || []).length === (doc.match(/<\/div>/g) || []).length && /^<!DOCTYPE html>/.test(doc) && /<\/html>\s*$/.test(doc));
}

console.log("(d) the word check");
for (const lv of WJ.order) {
  const doc = L.placementDoc("words", WJ, { lv: lv, kidName: "Sam" }), pg = pagesOf(doc), parts = want(lv), kids = pg.slice(0, -1), key = pg[pg.length - 1], tag = "words " + lv + ": ";
  ok(tag + "a page for each level around it and one for the grown-up", pg.length === parts.length + 1 && kids.every((p, i) => p.indexOf("Word check — Part " + (i + 1)) > 0 && p.indexOf(">" + lab(WJ, parts[i]) + "<") > 0));
  let good = true, mixed = true;
  kids.forEach((p, i) => { const items = Object.values(WJ.levels[parts[i]].items), ws = (p.match(/<span class="skp-word">[^<]*/g) || []).map((s) => s.slice(23)), ms = (p.match(/<span class="skp-l">[A-F]<\/span><span>[^<]*/g) || []).map((m) => m.replace(/^<span class="skp-l">[A-F]<\/span><span>/, ""));
    if (ws.length !== 6 || ms.length !== 6 || new Set(ws).size !== 6 || new Set(ms).size !== 6) { good = false; return; }
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const defs = ws.map((w) => { const it = items.find((x) => esc(x.text) === w); return it ? esc(it.def).replace(/<[^>]+>/g, "") : null; });
    if (defs.some((d) => !d) || defs.slice().sort().join("|") !== ms.slice().sort().join("|")) good = false;
    if (defs.every((d, k) => d === ms[k])) mixed = false;
    defs.forEach((d, k) => { const letter = "ABCDEF".charAt(ms.indexOf(d)); if (key.indexOf("<b>" + (i * 6 + k + 1) + ".</b> <b>" + ws[k] + "</b> → " + letter + " — ") < 0) good = false; }); });
  ok(tag + "six of the level's own words, their own meanings each once, and the grown-up's page matches every one", good);
  ok(tag + "the meanings are not in the words' order, and a child's page has no answer", mixed && kids.every((p) => !/rs-key|→/.test(p)));
  ok(tag + "balanced HTML", (doc.match(/<div/g) || []).length === (doc.match(/<\/div>/g) || []).length);
}

console.log("(e) bad input, and the same every time");
ok("no level, an unknown level, no data → \"\"", L.placementDoc("words", WJ, {}) === "" && L.placementDoc("language", GJ, { lv: "g99" }) === "" && L.placementDoc("words", null, { lv: "g4" }) === "" && L.placementDoc("language", {}, { lv: "g4" }) === "");
{
  const thin = JSON.parse(J(GJ)); const ks = Object.keys(thin.levels.g4.items); ks.slice(2).forEach((k) => delete thin.levels.g4.items[k]);
  ok("a level with too few questions → \"\" (no half check)", L.placementDoc("language", thin, { lv: "g4" }) === "");
  ok("the same input → the same pages", L.placementDoc("words", WJ, { lv: "g5", kidName: "A" }) === L.placementDoc("words", WJ, { lv: "g5", kidName: "A" }) && L.placementDoc("language", GJ, { lv: "g5", kidName: "A" }) === load(SRC).ladders.placementDoc("language", GJ, { lv: "g5", kidName: "A" }));
  ok("a name with markup is escaped", L.placementDoc("words", WJ, { lv: "g5", kidName: "<b>x" }).indexOf("<b>x") < 0);
}

console.log("(f) the app's side");
{
  const a = IX.indexOf("const NBLADDER_SHORT="), lineA = IX.slice(a, IX.indexOf("\n", a) + 1);
  const b = IX.indexOf("NBSKILL_KINDS.forEach(k=>{ if(NBLADDER_KINDS.indexOf(k)<0)"), lineB = IX.slice(b, IX.indexOf("\n", b) + 1);
  const run = (lb) => new Function("var NBLADDER_KINDS=['reading','number','reasoning'], NBSKILL_KINDS=['words','language'];" + lineA + lb + "return { no: NBLADDER_NOPLACE, kinds: NBLADDER_KINDS };")();
  const now = run(lineB), was = run(IXB.slice(IXB.indexOf("NBSKILL_KINDS.forEach(k=>{ if(NBLADDER_KINDS.indexOf(k)<0)"), IXB.indexOf("\n", IXB.indexOf("NBSKILL_KINDS.forEach(k=>{ if(NBLADDER_KINDS.indexOf(k)<0)")) + 1));
  ok("the two kinds are still registered, and no longer marked as having no check", a > 0 && b > 0 && J(now.kinds) === J(was.kinds) && now.kinds.indexOf("words") >= 0 && !now.no.words && !now.no.language && was.no.words === true && was.no.language === true);
  ok("the card's button reads that mark and the handler is the one every ladder uses", /const place=NBLADDER_NOPLACE\[kind\]\?'':st\.lv\?'<button onclick="nbLadderPlacement\(/.test(IX) && /r\[0\]\.ladders\.placementDoc\(kind,r\[1\],/.test(IX) && /function nbLadderPlacement\(kid,kind\)\{\n  if\(!momHere\(\)\|\|!NBLADDER_FILES\[kind\]\) return;/.test(IX));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

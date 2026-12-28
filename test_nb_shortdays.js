// 📅 NBSHORTDAYS — "Practice days" for a ⏱ Short practice notebook (Andrew's "go" 2026-12-20, the third piece of "Extra help plan for
// school families"): Mom ticks which weekdays are practice days. Run: node test_nb_shortdays.js
//  (a) the marks: one block right after NBSHORT, one wire block right after NBSHORT_WIRE; the only write is one targeted field per
//      tick, Mom only, never in dry run; the fixture takes both out exactly; no 🔀 in index.html
//  (b) nothing picked (or a pick it can't use, or every day of the week) = byte for byte the tree without it; a Full day notebook
//      and a notebook that is not a library one never read the pick
//  (c) a pick: practice pages on those days only, in calendar order; each ladder moves on one item per practice day, the same
//      items the first days of a full week would carry; the parent guide names the days
//  (d) a week with none of the picked days prints every day it has
//  (e) the app's hook: window.haNbShortDaysOf(kid); ctx.nbShortDays wins
//  (f) the wire, run: the row shows only for Mom and only on Short practice; a tick writes exactly one path
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
// 🌱 LIBUNITRULE (2026-12-23, test_lib_unit_rule.js): the 1st–2nd pages that wait for a unit are taken out of notebooks.js first
const SRC = require("./test_fixtures/lib_unit_rule_out.js").nb(require("./test_fixtures/testprep_out.js").nb(rd("notebooks.js"))), IX = require("./test_fixtures/setup_survey_out.js").out(rd("index.html")) /* 🧭 SETUPSURVEY (2026-12-25) calls the Practice days door from its own block: taken out first */, FX = require("./test_fixtures/nb_shortdays_out.js"), BASE = FX.nb(SRC), IXB = FX.out(IX);   // 📝 TESTPREP (2026-12-27, test_testprep.js): Test prep taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
const J = (x) => JSON.stringify(x);
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const S = "  // NBSHORTDAYS_START", E = "  // NBSHORTDAYS_END\n", B0 = SRC.indexOf(S), B1 = SRC.indexOf(E);
ok("one NBSHORTDAYS block, right after NBSHORT and right before generate()", B0 === SRC.indexOf("  // NBSHORT_END\n") + "  // NBSHORT_END\n".length && B1 > B0 && SRC.split("NBSHORTDAYS_START").length === 2 && SRC.indexOf(E + "  function generate(kid, ctx) {\n") === B1);
const BLK = SRC.slice(B0, B1 + E.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === SRC.slice(0, B0) + SRC.slice(B1 + E.length) && FX.nb(BASE) === BASE && !/NBSHORTDAYS|shdPick|SHD_CUR/.test(BASE));
ok("the block dates his words and the why", /2026-12-20/.test(BLK) && /2026-12-18/.test(BLK) && /a little extra help at home/.test(BLK) && /Cooper 2006/.test(BLK));
ok("no DOM, no Firebase in the block; window only for the one hook", !/db\.ref|firebase|document\.|getElementById/i.test(BC) && (BC.match(/window\./g) || []).length === 2 && /window\.haNbShortDaysOf\(ctx\.nbKid\)/.test(BC));
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC));
ok("it wraps the builder and the guide page and puts the week's state back", /var shdGen0 = generateLibrary;\n  generateLibrary = function/.test(BLK) && /var shdGuide0 = lbGuidePage;\n  lbGuidePage = function/.test(BLK) && /finally \{ SHD_CUR = null; \}/.test(BLK));
const iS = "// NBSHORTDAYS_WIRE_START", iE = "// NBSHORTDAYS_WIRE_END\n", W0 = IX.indexOf(iS), W1 = IX.indexOf(iE);
ok("one NBSHORTDAYS_WIRE block, right after NBSHORT_WIRE", W0 === IX.indexOf("// NBSHORT_WIRE_END\n") + "// NBSHORT_WIRE_END\n".length && W1 > W0 && IX.split("NBSHORTDAYS_WIRE_START").length === 2);
const WIRE = IX.slice(W0, W1), WC = code(WIRE);
ok("the wire's one write: notebookSettings/<kid>/nbShortDays/<day>, set true or remove, db && !_dryRun() only", (WC.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("notebookSettings\/"\+kid\+"\/nbShortDays\/"\+day\)/.test(WC) && /db&&!_dryRun\(\)/.test(WC) && /r\.set\(true\); else r\.remove\(\)/.test(WC) && !/\.update\(/.test(WC));
ok("the setter and the row are Mom only; no dialogs; 44 px buttons", /function nbToggleShortDay\(kid,day\)\{ if\(!momHere\(\)\) return;/.test(WIRE) && /function nbShortDaysRowHtml\(kid\)\{\n  if\(!momHere\(\)\) return "";/.test(WIRE) && !/alert\(|confirm\(|prompt\(/.test(WC) && /min-height:44px/.test(WIRE));
ok("the row sits on the Customize card right under Size", IX.indexOf('// ⏱ NBSHORT_WIRE: Size (a 📚 library notebook)\n    ((typeof nbShortDaysRowHtml==="function")?nbShortDaysRowHtml(kid):"")+') > 0 && IX.split("nbShortDaysRowHtml(kid)").length === 3);
ok("the fixture takes the wire out exactly; a tree without it is returned as it is", IXB === (IX.slice(0, W0) + IX.slice(W1 + iE.length)).replace('    ((typeof nbShortDaysRowHtml==="function")?nbShortDaysRowHtml(kid):"")+   // 📅 NBSHORTDAYS_WIRE: Practice days (a ⏱ Short practice notebook)\n', "") && FX.out(IXB) === IXB && !/NBSHORTDAYS|nbShortDays/.test(IXB) && typeof FX.controlChain === "string");
ok("not in Same as another kid's copy", !/nbShortDays/.test(IX.slice(IX.indexOf("// NB_CUSTOM_COPY_START"), IX.indexOf("// NB_CUSTOM_COPY_END"))));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

const TYPES = { zara: "g4", ben: "lib12", cat: "lib34", dan: "lib56", sam: "lib78" };
const load = (s, hook) => { const w = { haNbTypeOf: (k) => TYPES[k] || "" }; if (hook) w.haNbShortDaysOf = hook; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE), L = NB.ladders;
const FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
const ALL = Object.keys(FILES), TR = {};
ALL.forEach((k) => { TR[k] = L.track(k, JSON.parse(rd("ladders/" + FILES[k] + ".json")), k === "number" ? { shared: true } : undefined); });
const WEEK = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const lad = (kind, gk) => { const lv = L.defaultLevel(kind, gk) || null; const st = { on: true, lv: lv, lvFrom: "grade", opt: false, cur: null, days: null, wf: null }; return Object.assign(st, { ready: true, next: lv ? L.next(TR[kind], st, 16, L.perWeek[kind]) : null }); };
const GK = { zed: "5", zara: "4", ben: "2", cat: "4", dan: "6", sam: "7", lucy: "1", ellis: "4", lincoln: "6", julian: "PreK", caleb: "K" };
const ctxFor = (kid, extra, dates) => { const lads = {}; ALL.forEach((k) => { lads[k] = lad(k, GK[kid] || "3"); }); const nm = kid.charAt(0).toUpperCase() + kid.slice(1);
  return Object.assign({ nbKidName: nm, kidName: nm, grade: (GK[kid] || "3") + "th Grade", weekNum: "week16", weekDates: "Dec 14–18, 2026", weekData: { dates: Object.assign({}, dates || WEEK), tasks: [] }, extraPages: {}, ladders: lads }, extra || {}); };
const both = (o) => (o ? (o.student || "") + "\n<<P>>\n" + (o.parent || "") + "\n<<C>>" + J([o.readingCursor, o.numberLadderCursor, o.dailyGramsCursor, o.wordCursor, o.skillCursors, o.reasoningLadderCursor, o.warnings, Object.keys(o).sort()]) : "null");
const labels = (h) => (String(h).match(/<div class="page-label">[^<]*/g) || []).map((s) => s.replace('<div class="page-label">', ""));
const LIB = ["ben", "cat", "dan", "sam"], cap = (d) => d.charAt(0).toUpperCase() + d.slice(1);

console.log("(b) nothing picked = as before");
for (const kid of Object.keys(NB.GENERATORS).concat(["zed", "zara"]).concat(LIB)) for (const [nm, ex] of [["no pick, Full day", {}], ["no pick, Short", { nbShort: true }], ["empty list", { nbShort: true, nbShortDays: [] }], ["not a list", { nbShort: true, nbShortDays: "tuesday" }], ["unknown days", { nbShort: true, nbShortDays: ["saturday", "x"] }], ["every day", { nbShort: true, nbShortDays: Object.keys(WEEK) }], ["a pick, Full day", { nbShortDays: ["tuesday"] }], ["a pick, Short off", { nbShort: false, nbShortDays: ["tuesday"] }]]) {
  let a, b; try { a = both(NB.generate(kid, ctxFor(kid, Object.assign({ nbPageTags: nm === "no pick, Short" }, ex)))); } catch (e) { a = "THROW " + e.message; } try { b = both(OLD.generate(kid, ctxFor(kid, Object.assign({ nbPageTags: nm === "no pick, Short" }, ex)))); } catch (e) { b = "THROW " + e.message; }
  ok(kid + " (" + nm + "): byte for byte", a === b && !/^THROW/.test(a));
}
for (const kid of Object.keys(NB.GENERATORS).concat(["zed", "zara"])) ok(kid + ": a pick changes nothing for a notebook that is not a library one", both(NB.generate(kid, ctxFor(kid, { nbShort: true, nbShortDays: ["tuesday", "thursday"] }))) === both(OLD.generate(kid, ctxFor(kid, { nbShort: true, nbShortDays: ["tuesday", "thursday"] }))));

console.log("(c) a pick");
for (const kid of LIB) for (const pick of [["tuesday", "thursday"], ["thursday", "monday", "wednesday"], ["friday"]]) {
  const days = Object.keys(WEEK).filter((d) => pick.indexOf(d) >= 0), tag = kid + ", " + days.map((d) => d.slice(0, 3)).join("+") + ": ";
  const sh = NB.generate(kid, ctxFor(kid, { nbShort: true, nbShortDays: pick })), ls = labels(sh.student);
  const sub = {}; days.forEach((d) => { sub[d] = WEEK[d]; });
  const same = OLD.generate(kid, ctxFor(kid, { nbShort: true }, sub));   // the tree before, handed a week of just those days
  ok(tag + "practice pages on those days only, in calendar order", J(ls.filter((l) => / — Practice page$/.test(l))) === J(days.map((d) => cap(d) + " — Practice page")), ls);
  ok(tag + "no page names another day", !ls.some((l) => Object.keys(WEEK).filter((d) => days.indexOf(d) < 0).some((d) => l.indexOf(cap(d)) >= 0)), ls);
  ok(tag + "the child's pages are exactly a Short practice week of just those days", sh.student === same.student);
  ok(tag + "the places saved move on by the practice days, not by the school days", J([sh.numberLadderCursor, sh.skillCursors, sh.reasoningLadderCursor, sh.readingCursor]) === J([same.numberLadderCursor, same.skillCursors, same.reasoningLadderCursor, same.readingCursor]) && sh.numberLadderCursor.adv === days.length && sh.reasoningLadderCursor.adv === days.length);
  const g = sh.parent.slice(0, sh.parent.indexOf('<div class="page-label">', sh.parent.indexOf('<div class="page-label">') + 10));
  ok(tag + "the parent guide names the practice days; the rest of the parent copy is that week's", g.indexOf("Practice days this week: " + days.map(cap).join(", ") + " (") > 0 && /Practice pages: \d/.test(g) && J(labels(sh.parent)) === J(labels(same.parent)) && sh.parent.replace(/<div[^>]*><span[^>]*>📅<\/span><span>Practice days this week:[^<]*<\/span><\/div>/, "") === same.parent, labels(sh.parent));
  ok(tag + "balanced HTML", (sh.student.match(/<div/g) || []).length === (sh.student.match(/<\/div>/g) || []).length && (sh.parent.match(/<div/g) || []).length === (sh.parent.match(/<\/div>/g) || []).length);
}
{
  const full = NB.generate("sam", ctxFor("sam", { nbShort: true })), two = NB.generate("sam", ctxFor("sam", { nbShort: true, nbShortDays: ["tuesday", "thursday"] }));
  const cutDay = (h, lab) => { const a = h.indexOf('<div class="page-label">' + lab); const b = h.indexOf('<div class="page-label">', a + 10); return h.slice(a, b < 0 ? h.length : b); };
  const strip = (s) => s.replace(/Monday|Tuesday|Wednesday|Thursday|Friday|December \d+, 2026/g, "");
  ok("nothing is skipped: the first practice day carries the items a full week's first day would, the second its second", strip(cutDay(two.student, "Tuesday — Practice page")) === strip(cutDay(full.student, "Monday — Practice page")) && strip(cutDay(two.student, "Thursday — Practice page")) === strip(cutDay(full.student, "Tuesday — Practice page")));
  const t = NB.generate("sam", ctxFor("sam", { nbShort: true, nbShortDays: ["tuesday", "thursday"], nbPageTags: true })).student;
  ok("tablet: every page carries one of the practice days", (t.match(/data-nb-day="([a-z ]+)"/g) || []).every((m) => /"(tuesday|thursday|week|last)"/.test(m)) && /data-nb-day="tuesday"/.test(t) && !/data-nb-day="monday"/.test(t));
  const arr = NB.generate("sam", Object.assign(ctxFor("sam", { nbShort: true, nbShortDays: ["tuesday"] }), { weekData: [{ dates: Object.assign({}, WEEK), tasks: [] }] }));
  ok("a week handed over as a list works the same", J(labels(arr.student).filter((l) => /Practice page/.test(l))) === J(["Tuesday — Practice page"]));
}

console.log("(d) a week with none of the picked days");
{
  const HOL = { thursday: "December 24, 2026", friday: "December 25, 2026" };
  const a = NB.generate("sam", ctxFor("sam", { nbShort: true, nbShortDays: ["monday", "tuesday"] }, HOL)), b = OLD.generate("sam", ctxFor("sam", { nbShort: true }, HOL));
  ok("prints every school day the week has, exactly as with no pick", both(a) === both(b) && labels(a.student).filter((l) => /Practice page/.test(l)).length === 2);
  const c = NB.generate("sam", ctxFor("sam", { nbShort: true, nbShortDays: ["monday", "friday"] }, HOL));
  ok("a week with one of them prints that one", J(labels(c.student).filter((l) => /Practice page/.test(l))) === J(["Friday — Practice page"]));
  const none = NB.generate("sam", ctxFor("sam", { nbShort: true, nbShortDays: ["monday"] }, {}));
  ok("a week with no days at all: no throw, as before", both(none) === both(OLD.generate("sam", ctxFor("sam", { nbShort: true }, {}))));
}

console.log("(e) the app's hook");
{
  const asked = [], H = load(SRC, (k) => { asked.push(k); return k === "sam" ? ["thursday", "tuesday"] : null; });
  const a = H.generate("sam", ctxFor("sam", { nbShort: true })), b = H.generate("dan", ctxFor("dan", { nbShort: true }));
  ok("window.haNbShortDaysOf(kid) gives the days; null = every school day", J(labels(a.student).filter((l) => /Practice page/.test(l))) === J(["Tuesday — Practice page", "Thursday — Practice page"]) && labels(b.student).filter((l) => /Practice page/.test(l)).length === 5 && asked.indexOf("sam") >= 0 && asked.indexOf("dan") >= 0);
  ok("ctx.nbShortDays wins over the hook", J(labels(H.generate("sam", ctxFor("sam", { nbShort: true, nbShortDays: ["friday"] })).student).filter((l) => /Practice page/.test(l))) === J(["Friday — Practice page"]));
  asked.length = 0; H.generate("sam", ctxFor("sam", {}));
  ok("a Full day notebook never asks the hook", asked.length === 0);
  const T = load(SRC, () => { throw new Error("x"); });
  ok("a hook that throws = every school day", labels(T.generate("sam", ctxFor("sam", { nbShort: true })).student).filter((l) => /Practice page/.test(l)).length === 5);
}

console.log("(f) the wire, run");
{
  const mk = (o) => { o = Object.assign({ mom: true, dry: false, short: { sam: true }, saved: { sam: { nbShort: true } } }, o || {});
    const writes = [], redraws = [];
    const env = { notebookSettings: JSON.parse(J(o.saved)), momHere: () => o.mom, _dryRun: () => o.dry, nbShortOf: (k) => !!o.short[k], HA_LS: { setItem: () => {} }, tab: "notebook",
      db: { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]) }) }, document: { getElementById: () => ({}) }, renderNotebook: () => redraws.push(1), window: {} };
    const f = new Function("env", "with(env){" + WIRE + "\nreturn { nbShortDaysOf, nbToggleShortDay, nbShortDaysRowHtml, hook: window.haNbShortDaysOf }; }")(env);
    return { f, writes, redraws, env }; };
  let m = mk();
  ok("nothing ticked: null, and the row shows five unpressed days", m.f.nbShortDaysOf("sam") === null && m.f.hook("sam") === null && (m.f.nbShortDaysRowHtml("sam").match(/aria-pressed="false"/g) || []).length === 5 && /No day ticked = a practice page every school day/.test(m.f.nbShortDaysRowHtml("sam")));
  m.f.nbToggleShortDay("sam", "thursday");
  ok("a tick: exactly one write, notebookSettings/sam/nbShortDays/thursday = true, and a redraw", J(m.writes) === J([["set", "notebookSettings/sam/nbShortDays/thursday", true]]) && m.redraws.length === 1 && J(m.f.nbShortDaysOf("sam")) === J(["thursday"]));
  m.f.nbToggleShortDay("sam", "tuesday");
  ok("a second tick: one more write; the list is in week order", m.writes.length === 2 && J(m.writes[1]) === J(["set", "notebookSettings/sam/nbShortDays/tuesday", true]) && J(m.f.hook("sam")) === J(["tuesday", "thursday"]) && (m.f.nbShortDaysRowHtml("sam").match(/aria-pressed="true"/g) || []).length === 2);
  m.f.nbToggleShortDay("sam", "thursday"); m.f.nbToggleShortDay("sam", "tuesday");
  ok("unticking: one remove each of the same paths; nothing left behind", J(m.writes.slice(2)) === J([["remove", "notebookSettings/sam/nbShortDays/thursday"], ["remove", "notebookSettings/sam/nbShortDays/tuesday"]]) && !("nbShortDays" in m.env.notebookSettings.sam) && m.f.nbShortDaysOf("sam") === null);
  m.f.nbToggleShortDay("sam", "saturday"); m.f.nbToggleShortDay("sam", "__proto__");
  ok("a day that is not Monday to Friday: no write", m.writes.length === 4);
  m = mk({ mom: false, saved: { sam: { nbShort: true, nbShortDays: { tuesday: true } } } }); m.f.nbToggleShortDay("sam", "tuesday");
  ok("not Mom: no row, no write, nothing changed", m.f.nbShortDaysRowHtml("sam") === "" && m.writes.length === 0 && m.env.notebookSettings.sam.nbShortDays.tuesday === true);
  m = mk({ dry: true }); m.f.nbToggleShortDay("sam", "tuesday");
  ok("dry run: no write", m.writes.length === 0);
  m = mk({ short: {}, saved: { sam: { nbShortDays: { tuesday: true } } } }); m.f.nbToggleShortDay("sam", "monday");
  ok("Short practice off: no row, no write, and the saved ticks are not read", m.f.nbShortDaysRowHtml("sam") === "" && m.writes.length === 0 && m.f.nbShortDaysOf("sam") === null && m.f.hook("sam") === null);
  m = mk({ saved: { sam: { nbShort: true, nbShortDays: { tuesday: "yes", friday: true, sunday: true } } } });
  ok("only a saved true on Monday to Friday counts", J(m.f.nbShortDaysOf("sam")) === J(["friday"]));
  const row = mk().f.nbShortDaysRowHtml("sam");
  ok("the row is balanced HTML with one id and five buttons", (row.match(/<div/g) || []).length === (row.match(/<\/div>/g) || []).length && (row.match(/<button/g) || []).length === 5 && (row.match(/ id="/g) || []).length === 1);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

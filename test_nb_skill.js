// 📖 ✏️ NBSKILL — Ellis's and Lincoln's daily boxes as two ladders any child can enroll in (Andrew 2026-12-13: "combine what we have
// for Ellis and Lincoln, fill in the spaces if there's any spaces in between, expand up or down, so that way it can become a unit
// that a person could enroll in for their notebooks"). Slice 1: the 4th-grade rung (Ellis's banks) and the 6th-grade rung
// (Lincoln's), the Daily skills page in the 📚 library notebooks from 3rd–4th up, and the app's side (index.html NBSKILL_WIRE).
// Run: node test_nb_skill.js   (page fit: set CHROME_BIN, else the pre-installed Playwright Chromium, else it skips that part)
//  (a) the marks: one NBSKILL block in notebooks.js, one NBSKILL_WIRE block in index.html; no kid name or theme in either block's
//      code; notebooks.js writes nothing; the app writes only through nbLadderWrite; no 🔀
//  (b) the content: both files are exactly what tools/gen_skill_ladders.js makes from the four banks; every word and question is
//      there, in the banks' order, with the banks' answers; no child's name or theme (never a bank's ex1)
//  (c) the engine: two new kinds that climb 4th → 6th one a school day, never wrap, and stop at the end; grade → starting rung;
//      no placement check
//  (d) byte for byte against origin/main's notebooks.js: every built-in notebook, the starter, the 🤖 4th grade and 📚 1st–2nd —
//      even with both new ladders switched on — and 📚 7th–8th with them off
//  (e) a child on 📚 3rd–4th / 5th–6th / 7th–8th: a Daily skills page per school day right after that day's own pages, tagged for
//      the tablet; one ladder alone; a 3-day week; a reprint; the next week; the end; the answers only in the parent copy
//  (f) the app's side in a sandbox: the card shows the two rows only where they print; no placement button; the summary names
//      every row; the place saves one field per changed ladder, Mom only, never under ?dryrun=1; the file waits before a build
//  (g) page fit (8.5×11in, nothing clipped) for the longest word and the longest question at each rung
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = require("./test_fixtures/nb_day_out.js").nb(require("./test_fixtures/nb_short_out.js").nb(require("./test_fixtures/nb_skplace_out.js").nb(require("./test_fixtures/testprep_out.js").nb(require("./test_fixtures/hs_notebook_out.js").nb(rd("notebooks.js")) /* 🎓 NB_HIGHSCHOOL (2026-12-29, test_nb_highschool.js): taken out first */)))), IX = require("./test_fixtures/nb_skplace_out.js").out(require("./test_fixtures/testprep_out.js").out(rd("index.html")));   // ☀️ NBDAYWORK (2026-12-15, test_nb_day.js): the day's practice on the library daily page — taken out first   // ⏱ NBSHORT (2026-12-18, test_nb_short.js): Short practice wraps the same builders — taken out first   // 📏 NBSKPLACE (2026-12-20, test_nb_skplace.js): the words / language placement check — taken out first
const WJ = JSON.parse(rd("ladders/word_of_day.json")), GJ = require("./test_fixtures/testprep_out.js").lang(JSON.parse(rd("ladders/language.json"))); /* 📝 TESTPREP (2026-12-27, test_testprep.js): the 1st- and 2nd-grade Language rungs and the Test prep switch — taken out first */
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah?|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i;
const THEME = /\b(snakes?|serpents?|reptiles?|transformers?|autobots?|energon|bumblebee|optimus|cybertron|ratchet|megatron|decepticons?|unicorns?|dino|dinosaurs?)\b|🐍|🦄|🤖|🦕|🚜/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const slice = (S, a, b) => { const i = S.indexOf(a), j = S.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error("marker " + a); return S.slice(i, j + b.length); };

// ── (a) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
ok("one NBSKILL block in notebooks.js, right before NBLIB", SRC.split("// NBSKILL_START").length === 2 && SRC.split("// NBSKILL_END").length === 2 && SRC.indexOf("  // NBSKILL_END\n  // NBLIB_START") > 0);
ok("one NBSKILL_WIRE block in index.html, right after NT_SHARED46 (and NBREASON, which landed first)", IX.split("// NBSKILL_WIRE_START").length === 2 && IX.split("// NBSKILL_WIRE_END").length === 2 && (IX.indexOf("// NT_SHARED46_END\n// NBSKILL_WIRE_START") > 0 || (IX.indexOf("// NT_SHARED46_END\n// NBREASON_START") > 0 && IX.indexOf("// NBREASON_END\n// NBSKILL_WIRE_START") > 0)));
const BLK = slice(SRC, "  // NBSKILL_START", "  // NBSKILL_END"), WIRE = slice(IX, "// NBSKILL_WIRE_START", "// NBSKILL_WIRE_END");
ok("both blocks cite Andrew's words and the date", /enroll in for their notebooks/.test(BLK) && /2026-12-13/.test(BLK) && /enroll in for their notebooks/.test(WIRE) && /2026-12-13/.test(WIRE));
ok("no kid or family name in either block's code", !NAMES.test(code(BLK)) && !NAMES.test(code(WIRE)), (code(BLK) + code(WIRE)).match(NAMES));
ok("no theme word in either block's code", !THEME.test(code(BLK)) && !THEME.test(code(WIRE)));
ok("notebooks.js block: no DOM, no Firebase, no window", !/db\.ref|firebase|document\.|getElementById|window\./i.test(code(BLK)));
ok("index.html block: no db of its own — the place saves only through nbLadderWrite, field cur", !/db\.ref|\.set\(|\.update\(|\.remove\(/.test(code(WIRE)) && (code(WIRE).match(/nbLadderWrite\(/g) || []).length === 1 && /nbLadderWrite\(kid,k,"cur",nc\)/.test(WIRE));
ok("index.html block: Mom only and never under ?dryrun=1, never a dialog", /momHere\(\)/.test(WIRE) && /_dryRun\(\)/.test(WIRE) && !/alert\(|confirm\(|prompt\(/.test(code(WIRE)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);

// ── (b) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(b) the content");
let genOk = true; try { cp.execFileSync(process.execPath, [path.join(__dirname, "tools", "gen_skill_ladders.js"), "--check"], { stdio: "pipe" }); } catch (e) { genOk = false; }
ok("both files are exactly what tools/gen_skill_ladders.js makes", genOk);
const bank = (f) => { const o = JSON.parse(rd(f)); return Object.keys(o).map((id) => Object.assign({ id: id }, o[id])).sort((a, b) => a.o - b.o); };
const RUNGS = [["g3", "ladders/src/g3_word_bank.json", "ladders/src/g3_conv_bank.json"], ["g4", "ellis_word_bank.json", "ellis_conv_bank.json"], ["g5", "ladders/src/g5_word_bank.json", "ladders/src/g5_conv_bank.json"], ["g6", "lincoln_word_bank.json", "lincoln_conv_bank.json"], ["g7", "ladders/src/g7_word_bank.json", "ladders/src/g7_conv_bank.json"]];
ok("order: 3rd, 4th, 5th, 6th, 7th–8th, for both", J(WJ.order) === J(["g3", "g4", "g5", "g6", "g7"]) && J(GJ.order) === J(["g3", "g4", "g5", "g6", "g7"]));
RUNGS.forEach(([lv, wf, cf]) => {
  const bw = bank(wf), bc = bank(cf);
  const iw = Object.values(WJ.levels[lv].items).sort((a, b) => a.o - b.o), ic = Object.values(GJ.levels[lv].items).sort((a, b) => a.o - b.o);
  ok(lv + " words: all " + bw.length + ", in the bank's order, word / meaning / synonyms the same", iw.length === bw.length && iw.every((x, i) => x.text === bw[i].word && x.def === bw[i].def && x.syn === (bw[i].syn || "") && x.pos === (bw[i].pos || "")));
  ok(lv + " words: the example is the bank's plain one (ex2), never ex1", iw.every((x, i) => x.ex === (bw[i].ex2 || "") && x.ex !== bw[i].ex1));
  ok(lv + " language: all " + bc.length + ", in order, same words, choices and answer", ic.length === bc.length && ic.every((x, i) => x.type === bc[i].type && x.text === bc[i].text && J(x.c) === J(bc[i].c) && x.ans === bc[i].ans && "ABCDE".indexOf(x.ans) < x.c.length));
  const shown = (x) => { const c = Object.assign({}, x); delete c.src; return J(c); };
  ok(lv + ": no child's name or Transformers name in anything a child or parent sees", iw.concat(ic).every((x) => !NAMES.test(shown(x)) && !/energon|autobot|bumblebee|optimus|cybertron|ratchet|megatron|decepticon/i.test(shown(x))));
});
ok("the files' notes name no child", !NAMES.test(WJ.note + WJ.ladder) && !NAMES.test(GJ.note + GJ.ladder));

// ── (c) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the engine");
const HOOK = "_internal: {";
const load = (s, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const TYPES = { sam: "lib34", tia: "lib56", max: "lib78", ben: "lib12", zara: "g4" };
const NB = load(SRC, TYPES), L = NB.ladders;
const TW = L.track("words", WJ), TG = L.track("language", GJ);
ok("kinds: reading, number, then words and language", J(L.kinds.slice(0, 4)) === J(["reading", "number", "words", "language"]));
ok("one a school day (5 a week) for both", L.perWeek.words === 5 && L.perWeek.language === 5);
ok("tracks: 3rd through 7th–8th (125 each), no bank rung", ["words", "language"].every((k) => { const t = k === "words" ? TW : TG; return J(t.order) === J(["g3", "g4", "g5", "g6", "g7"]) && ["g3", "g4", "g5", "g6", "g7"].every((lv) => t.levels[lv].items.length === 125 && !t.levels[lv].bank); }));
ok("grade → starting rung: each grade its own (3rd → 3rd … 6th → 6th), 7th and 8th → 7th–8th, 1st/2nd/9th → none", ["3", "4", "5", "6"].every((g) => L.defaultLevel("words", g) === "g" + g && L.defaultLevel("language", g) === "g" + g) &&
  ["7", "8"].every((g) => L.defaultLevel("words", g) === "g7" && L.defaultLevel("language", g) === "g7") && L.defaultLevel("words", "2") === null && L.defaultLevel("language", "9") === null);
{
  const n1 = L.next(TW, { lv: "g4" }, 10, 5);
  ok("first week: words 1–5 of 4th, cursor {week 10, from 0, adv 5}", J(n1.items.map((x) => x.num)) === J([1, 2, 3, 4, 5]) && n1.cursor.week === 10 && n1.cursor.from === 0 && n1.cursor.adv === 5);
  const n2 = L.next(TW, { lv: "g4", cur: { week: 10, lv: "g4", from: 123, adv: 0 } }, 11, 5);
  ok("the end of 4th carries straight into 5th (124–125, then 5th 1–3) — no wrap", J(n2.items.map((x) => x.lv + x.num)) === J(["g4124", "g4125", "g51", "g52", "g53"]), n2.items.map((x) => x.lv + x.num));
  const n2b = L.next(TG, { lv: "g5", cur: { week: 10, lv: "g5", from: 123, adv: 0 } }, 11, 5);
  ok("…and the end of 5th into 6th, at 6th's start item (🚪 NBLADSTART 2026-12-26: past the catch-up items)", J(n2b.items.map((x) => x.lv + x.num)) === J(["g5124", "g5125", "g626", "g627", "g628"]), n2b.items.map((x) => x.lv + x.num));
  const n2c = L.next(TW, { lv: "g6", cur: { week: 10, lv: "g6", from: 123, adv: 0 } }, 11, 5);
  ok("…and the end of 6th into 7th–8th", J(n2c.items.map((x) => x.lv + x.num)) === J(["g6124", "g6125", "g71", "g72", "g73"]), n2c.items.map((x) => x.lv + x.num));
  const n2d = L.next(TW, { lv: "g3", cur: { week: 10, lv: "g3", from: 124, adv: 0 } }, 11, 5);
  ok("…and the end of 3rd into 4th", J(n2d.items.map((x) => x.lv + x.num)) === J(["g3125", "g41", "g42", "g43", "g44"]), n2d.items.map((x) => x.lv + x.num));
  const n3 = L.next(TG, { lv: "g7", cur: { week: 30, lv: "g7", from: 122, adv: 3 } }, 31, 5);
  ok("past 7th–8th: nothing more, end:true (never starts over)", n3.items.length === 0 && n3.end === true);
  ok("no placement check for either", L.placementDoc("words", WJ, { lv: "g4" }) === "" && L.placementDoc("language", GJ, { lv: "g6" }) === "");
  ok("the old kinds' placement still prints", L.placementDoc("number", JSON.parse(rd("ladders/number_thinking.json")), { lv: "g3" }).length > 1000);
}

// ── fixtures ────────────────────────────────────────────────────────────────────────────────────
const DATES = { monday: "December 14, 2026", tuesday: "December 15, 2026", wednesday: "December 16, 2026", thursday: "December 17, 2026", friday: "December 18, 2026" };
const D3 = { monday: DATES.monday, wednesday: DATES.wednesday, friday: DATES.friday };
const lad = (t, st, wk) => Object.assign({ on: true, lv: null, opt: false, cur: null }, st, { ready: true, next: L.next(t, Object.assign({ on: true, opt: false }, st), wk || 16, 5) });
const ctxFor = (kid, o) => Object.assign({ kidName: kid.charAt(0).toUpperCase() + kid.slice(1), weekNum: 16, weekDates: "December 14 – 18, 2026",
  weekData: { dates: (o && o.dates) || DATES, tasks: Object.keys((o && o.dates) || DATES).map((d) => ({ who: kid, day: d, title: "📓 Morning Notebook", time: "8:00 AM" })) } }, o || {});
const bothOn = (wk, st) => ({ words: lad(TW, Object.assign({ lv: "g4" }, st && st.words), wk), language: lad(TG, Object.assign({ lv: "g6" }, st && st.language), wk) });

// ── (d) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(d) byte for byte against origin/main");
let MAINSRC = ""; try { MAINSRC = cp.execSync("git show origin/main:notebooks.js", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { MAINSRC = ""; }
if (!MAINSRC || MAINSRC.indexOf("NBSKILL_START") >= 0) console.log("  skip - origin/main isn't here, or already holds NBSKILL (merged): nothing to compare against");
else {
  const OLD = load(MAINSRC, TYPES);
  const same = (kid, extra) => { const a = NB.generate(kid, ctxFor(kid, extra)), b = OLD.generate(kid, ctxFor(kid, extra)); return a.student === b.student && a.parent === b.parent && !a.skillCursors; };
  ["lincoln", "ellis", "lucy", "julian", "caleb", "zed", "zara", "ben"].forEach((kid) => {
    ok(kid + ": the same notebook as main, even with both new ladders on", same(kid, { ladders: bothOn() }));
    ok(kid + ": tablet copy the same too", (() => { const e = { ladders: bothOn(), nbPageTags: true }, a = NB.generate(kid, ctxFor(kid, e)), b = OLD.generate(kid, ctxFor(kid, e)); return a.student === b.student; })());
  });
  ok("📚 7th–8th with neither on: the same as main", same("max", {}));
  ok("Ladders card answers unchanged for the old notebooks (reading / number)", ["lincoln", "ellis", "lucy", "julian", "zed", "zara", "ben", "max"].every((k) => { const a = NB.ladderPages(k, {}), b = OLD.ladderPages(k, {}); return a.reading === b.reading && a.number === b.number; }));
  ok("the number and reading tracks are the same as main's", J(L.track("number", JSON.parse(rd("ladders/number_thinking.json")))) === J(OLD.ladders.track("number", JSON.parse(rd("ladders/number_thinking.json")))) &&
    J(L.track("reading", JSON.parse(rd("ladders/read_and_answer.json")))) === J(OLD.ladders.track("reading", JSON.parse(rd("ladders/read_and_answer.json")))));
  const oldTypes = OLD.notebookTypes("zed").map((x) => x.key);
  ok("Notebook choices: main's, with 📚 3rd–4th and 5th–6th between 1st–2nd and 7th–8th", J(NB.notebookTypes("zed").map((x) => x.key)) === J(oldTypes.filter((k) => k !== "lib78").concat(["lib34", "lib56", "lib78"])), NB.notebookTypes("zed"));
}

// ── (e) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(e) a child on a library notebook");
const labels = (html) => (html.match(/<div class="page-label">[^<]*<\/div>/g) || []).map((s) => s.replace(/<[^>]+>/g, ""));
["sam", "tia", "max"].forEach((kid) => {
  const o = NB.generate(kid, ctxFor(kid, { ladders: bothOn() })), ls = labels(o.student);
  ok(kid + " (" + TYPES[kid] + "): a Daily skills page for each of the 5 school days", ls.filter((l) => /— Daily skills$/.test(l)).length === 5, ls);
  ok(kid + ": each right after that day's own daily page (and its Daily Grams page, if any)", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].every((d) => { const i = ls.indexOf(d + " — Daily page"), j = ls.indexOf(d + " — Daily skills"); return i >= 0 && j > i && ls.slice(i + 1, j).every((l) => !/Daily page|Daily skills/.test(l)); }));
  ok(kid + ": Monday is word 1 (portion) and 6th-grade question 26 (theif) — 🚪 NBLADSTART 2026-12-26: a new child starts past the catch-up items", /portion/.test(o.student) && /theif/.test(o.student) && !/quik/.test(o.student));
  ok(kid + ": the answers page is in the parent copy only, with each day's answer and rule", /Daily skills — answers/.test(o.parent) && !/Daily skills — answers/.test(o.student) && /B — theif/.test(o.parent) && /theif → thief/.test(o.parent) && !/theif → thief/.test(o.student));
  ok(kid + ": both places to save", J(o.skillCursors) === J({ words: { week: 16, lv: "g4", from: 0, adv: 5, opt: false }, language: { week: 16, lv: "g6", from: 25, adv: 5, opt: false, hop: 1 } }), o.skillCursors);
  ok(kid + ": the parent guide names both", /Daily skills — 📖 Word of the day \(4th grade\) and ✏️ Language \(6th grade\)/.test(o.parent));
  ok(kid + ": no other child's name or theme on any page", !NAMES.test(o.student.replace(new RegExp(kid, "ig"), "").replace(/Abraham Lincoln|→ Lincoln/g, "")) && !THEME.test(o.student.replace(/<style[\s\S]*?<\/style>/g, "")));
});
{
  const o = NB.generate("sam", ctxFor("sam", { ladders: { words: lad(TW, { lv: "g6" }) } })), ls = labels(o.student);
  ok("only Word of the day on: 5 pages, words only, one cursor", ls.filter((l) => /Daily skills$/.test(l)).length === 5 && /copious/.test(o.student) && !/Which word is spelled wrong/.test(o.student) && J(Object.keys(o.skillCursors)) === J(["words"]));
  const o2 = NB.generate("sam", ctxFor("sam", { ladders: { language: Object.assign(lad(TG, { lv: "g4" }), { on: false }) } }));
  ok("a ladder switched off prints nothing and saves nothing", !/Daily skills/.test(o2.student) && !o2.skillCursors);
  const o3 = NB.generate("sam", ctxFor("sam", { dates: D3, ladders: bothOn() }));
  ok("a 3-day week: three pages, and each place moves on by 3", labels(o3.student).filter((l) => /Daily skills$/.test(l)).length === 3 && o3.skillCursors.words.adv === 3 && o3.skillCursors.language.adv === 3);
  const st = { words: { cur: { week: 16, lv: "g4", from: 0, adv: 3 } }, language: { cur: { week: 16, lv: "g6", from: 25, adv: 3, hop: 1 } } };
  const re = NB.generate("sam", ctxFor("sam", { ladders: bothOn(16, st) }));
  ok("a reprint of that week (full days now) prints the same 3, same place", labels(re.student).filter((l) => /Daily skills$/.test(l)).length === 3 && J(re.skillCursors) === J(o3.skillCursors));
  const nx = NB.generate("sam", ctxFor("sam", { weekNum: 17, ladders: bothOn(17, st) }));
  ok("the next week starts at word 4 (sufficient)", /sufficient/.test(nx.student) && nx.skillCursors.words.from === 3 && nx.skillCursors.words.week === 17);
  const tab = NB.generate("sam", ctxFor("sam", { nbPageTags: true, ladders: bothOn() }));
  ok("tablet copy: each Daily skills page tagged with its day", ["monday", "tuesday", "wednesday", "thursday", "friday"].every((d) => tab.student.split('<div class="page" data-nb-day="' + d + '" data-nb-name="Daily skills"').length === 2));
  const end = NB.generate("sam", ctxFor("sam", { weekNum: 40, ladders: { language: lad(TG, { lv: "g7", cur: { week: 39, lv: "g7", from: 120, adv: 5 } }, 40) } }));
  ok("past the last question: no Daily skills page", !/Daily skills/.test(end.student));
  const lu = NB.generate("ben", ctxFor("ben", { ladders: bothOn() }));
  ok("📚 1st–2nd: no Daily skills (it starts at 3rd–4th)", !/Daily skills/.test(lu.student) && !lu.skillCursors);
  ok("the Ladders card's answer: words / language print in 3rd–4th up only", NB.ladderPages("sam", {}).words === true && NB.ladderPages("max", {}).language === true && !NB.ladderPages("ben", {}).words && !NB.ladderPages("lincoln", {}).words && !NB.ladderPages("zed", {}).language);
}

// ── (f) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(f) the app's side, in a sandbox");
{
  const CODE = slice(IX, "// NBLADDER_START", "// NBLADDER_END") + "\n" + slice(IX, "// NBLADNUM_START", "// NBLADNUM_END") + "\n" + WIRE;
  const mk = (o) => {
    const writes = [], S = { notebookSettings: o.settings || {}, mom: o.mom !== false, dry: !!o.dry };
    const db = { ref: (p) => ({ set: (v) => writes.push(["set", p, v]), remove: () => writes.push(["remove", p]), update: (v) => writes.push(["update", p, v]) }) };
    const fetched = [];
    const win = { HoweNotebooks: NB };
    const f = new Function("window", "notebookSettings", "db", "momHere", "_dryRun", "HA_LS", "nbThemeOf", "nbLevelOf", "nbLevelGrade", "cap", "esc", "tab", "renderNotebook", "fetch", "location", "nbTargetWkNum",
      CODE + "\nreturn { nbLadderCardHtml, nbLadderRowHtml, nbLadderKindsFor, nbSkillPersist, nbSkillReady, nbLadNumReady, nbLadNumPersist, nbLadderCtx, nbLadderLoad, NBLADDER_KINDS, NBLADDER_FILES, _nbLadData, nbLadderToggle };");
    const api = f(win, S.notebookSettings, db, () => S.mom, () => S.dry, { setItem() {} }, () => null, () => null, () => ({ key: o.grade || "4", from: "family" }), (s) => s.charAt(0).toUpperCase() + s.slice(1), (s) => String(s), "home", () => {},
      (u) => { fetched.push(u); return Promise.resolve({ ok: true, json: () => Promise.resolve(/word_of_day/.test(u) ? WJ : /language/.test(u) ? GJ : /number/.test(u) ? JSON.parse(rd("ladders/number_thinking.json")) : JSON.parse(rd("ladders/read_and_answer.json"))) }); },
      { hostname: "localhost" }, () => 16);
    return { api, writes, fetched, S };
  };
  const A = mk({ settings: {} });
  ok("the app knows the two new kinds and their files", A.api.NBLADDER_KINDS.indexOf("words") >= 0 && A.api.NBLADDER_KINDS.indexOf("language") >= 0 && A.api.NBLADDER_FILES.words === "ladders/word_of_day.json" && A.api.NBLADDER_FILES.language === "ladders/language.json");
  ok("card rows: reading + number (+ 🧠 puzzles) for every kid; words + language only where they print", J(A.api.nbLadderKindsFor("lincoln")) === J(["reading", "number", "reasoning"]) && J(A.api.nbLadderKindsFor("ben")) === J(["reading", "number", "reasoning"]) &&
    J(A.api.nbLadderKindsFor("sam")) === J(["reading", "number", "reasoning", "words", "language"]));
  const card = A.api.nbLadderCardHtml("sam"), cardL = A.api.nbLadderCardHtml("lincoln");
  ok("the card's summary names all five for a 3rd–4th kid, and just the three for Lincoln (as before)", /Reading: off · Number: off · Puzzles: off · Words: off · Language: off/.test(card) && /Reading: off · Number: off · Puzzles: off<\/span>/.test(cardL));
  A.api._nbLadData.words = WJ; A.api._nbLadData.language = GJ;
  const row = A.api.nbLadderRowHtml("sam", "words");
  ok("the words row: its name, the level picker with 4th and 6th, no placement button, the note on where it prints", /📖 Word of the day/.test(row) && /value="g4"/.test(row) && /value="g5"/.test(row) && /value="g6"/.test(row) && !/Print placement/.test(row) && /Daily skills page/.test(row), row.slice(0, 300));
  ok("the number row still has its placement button", /Print placement/.test(A.api.nbLadderRowHtml("sam", "number")) || !A.api._nbLadData.number);
  const B = mk({ settings: { sam: { ladders: { words: { on: true, cur: { week: 15, lv: "g4", from: 0, adv: 5, opt: false } } } } } });
  B.api.nbSkillPersist("sam", { skillCursors: { words: { week: 16, lv: "g4", from: 5, adv: 5, opt: false }, language: { week: 16, lv: "g4", from: 0, adv: 5, opt: false } } });
  ok("after a build: one targeted write per changed place (words/cur and language/cur), nothing else", J(B.writes.map((w) => w[0] + " " + w[1])) === J(["set notebookSettings/sam/ladders/words/cur", "set notebookSettings/sam/ladders/language/cur"]), B.writes);
  const B2 = mk({ settings: { sam: { ladders: { words: { on: true, cur: { week: 16, lv: "g4", from: 5, adv: 5, opt: false } } } } } });
  B2.api.nbSkillPersist("sam", { skillCursors: { words: { week: 16, lv: "g4", from: 5, adv: 5, opt: false } } });
  ok("the same place again: no write", B2.writes.length === 0);
  const B3 = mk({ settings: {}, mom: false }); B3.api.nbSkillPersist("sam", { skillCursors: { words: { week: 16, lv: "g4", from: 0, adv: 5, opt: false } } });
  const B4 = mk({ settings: {}, dry: true }); B4.api.nbSkillPersist("sam", { skillCursors: { words: { week: 16, lv: "g4", from: 0, adv: 5, opt: false } } });
  ok("not Mom, or ?dryrun=1: no write", B3.writes.length === 0 && B4.writes.length === 0);
  const B5 = mk({ settings: { sam: { ladders: { words: { on: true } } } } });
  B5.api.nbLadNumPersist("sam", { skillCursors: { words: { week: 16, lv: "g4", from: 0, adv: 5, opt: false } } });
  ok("the number ladder's save moment saves these too (every build path already calls it)", B5.writes.length === 1 && B5.writes[0][1] === "notebookSettings/sam/ladders/words/cur");
  const C = mk({ settings: { sam: { ladders: { words: { on: true } } }, lincoln: { ladders: { words: { on: true } } } } });
  (async () => {
    const m = await C.api.nbLadNumReady("sam");
    ok("before a build: the words file is fetched for a kid whose notebook prints it (and nothing else)", m === "" && J(C.fetched) === J(["ladders/word_of_day.json"]), C.fetched);
    const c2 = mk({ settings: { lincoln: { ladders: { words: { on: true } } } } }); await c2.api.nbLadNumReady("lincoln");
    ok("…and not for a kid whose notebook doesn't print it", c2.fetched.length === 0);
    const ctx = C.api.nbLadderCtx("sam");
    ok("the build's context carries the words ladder, ready, with this week's 5 words from the grade's rung (4th)", ctx && ctx.words && ctx.words.ready && ctx.words.lv === "g4" && ctx.words.next.items.length === 5);
    finishFit();
  })().catch((e) => { ok("sandbox ran", false, String(e && e.stack || e)); finishFit(); });
}

// ── (g) ─────────────────────────────────────────────────────────────────────────────────────────
function finishFit() {
  console.log("(g) page fit");
  let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
  if (!pw) { console.log("  skip - no Playwright here"); return done(); }
  const longest = (t, lv, f) => t.levels[lv].items.reduce((a, x) => (f(x) > f(a) ? x : a));
  const wlen = (x) => (x.def + x.ex + x.syn + (x.root || "") + (x.family || []).join(" ")).length, glen = (x) => (x.text + x.c.join(" ") + (x.hint || "")).length;
  const docs = [];
  ["g3", "g4", "g5", "g6", "g7"].forEach((lv) => {
    const w = longest(TW, lv, wlen), g = longest(TG, lv, glen);
    const st = { words: { lv: lv, cur: { week: 15, lv: lv, from: TW.levels[lv].items.indexOf(w), adv: 0 } }, language: { lv: lv, cur: { week: 15, lv: lv, from: TG.levels[lv].items.indexOf(g), adv: 0 } } };
    ["sam", "max"].forEach((kid) => { const o = NB.generate(kid, ctxFor(kid, { ladders: bothOn(16, st) })); docs.push([kid + " " + lv + " student", o.student], [kid + " " + lv + " parent", o.parent]); });
  });
  (async () => {
    const opt = process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {};
    let b; try { b = await pw.chromium.launch(opt); } catch (e) { console.log("  skip - no browser: " + String(e.message).split("\n")[0]); return done(); }
    const p = await b.newPage();
    for (const [name, html] of docs) {
      await p.setContent(html, { waitUntil: "load" }); await p.waitForTimeout(150);
      const r = await p.evaluate(() => [...document.querySelectorAll(".page-label")].filter((l) => /Daily skills/.test(l.textContent)).map((l) => {
        const pg = l.nextElementSibling, R = pg.getBoundingClientRect();
        const out = [...pg.querySelectorAll("*")].filter((e) => { const q = e.getBoundingClientRect(); return q.height > 0 && (q.bottom > R.bottom + 0.5 || q.right > R.right + 0.5); }).length;
        return { label: l.textContent, h: Math.round(R.height), out: out };
      }));
      ok(name + ": " + r.length + " Daily skills page(s), each 11in tall, nothing past the edge", r.length > 0 && r.every((x) => x.h === 1056 && x.out === 0), r.filter((x) => x.h !== 1056 || x.out));
    }
    await b.close(); done();
  })().catch((e) => { ok("page fit ran", false, String(e)); done(); });
}
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

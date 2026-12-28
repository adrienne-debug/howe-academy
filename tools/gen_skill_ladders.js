#!/usr/bin/env node
/*
 * tools/gen_skill_ladders.js — builds ladders/word_of_day.json and ladders/language.json (NBSKILL, 2026-12-13) from the two
 * boys' banks in the repo root, so any child can climb them:
 *   g1, g2 = new for the Language ladder only (ladders/src/g1_conv_bank.json, g2_conv_bank.json — 1st and 2nd grade, TESTPREP
 *        2026-12-27, her "Build test prep": the level that was missing below 3rd; every question written for this ladder)
 *   g3 = new for this ladder (ladders/src/g3_word_bank.json, ladders/src/g3_conv_bank.json — 3rd grade, slice 3: one below)
 *   g4 = Ellis's banks  (ellis_word_bank.json, ellis_conv_bank.json — 4th grade, Iowa Level 10)
 *   g5 = new for this ladder (ladders/src/g5_word_bank.json, ladders/src/g5_conv_bank.json — 5th grade, slice 2: the gap)
 *   g6 = Lincoln's banks (lincoln_word_bank.json, lincoln_conv_bank.json — 6th grade)
 *   g7 = new for this ladder (ladders/src/g7_word_bank.json, ladders/src/g7_conv_bank.json — 7th–8th grade, slice 3: one above)
 * Andrew's ask 2026-12-13: "combine what we have for Ellis and Lincoln, fill in the spaces … expand up or down, so that way it can
 * become a unit that a person could enroll in for their notebooks". Later rungs (g5 between them, g3 below, g7–g8 above) are
 * added to LEVELS below with their own source files.
 * What changes on the way in: nothing a child answers. Each word keeps its word, part of speech, meaning, synonyms, root and
 * family; its example is the bank's PLAIN sentence (ex2) — never ex1, which names Ellis's Transformers or Lincoln's snakes.
 * Language items are copied as they are (same words, same choices, same answer letter, same rule).
 * NBLADSTART (2026-12-26, walk as a new family: a new 6th grader's first spelling question was "was / many / quik / they", a new
 * 4th grader's "trak / chess / hand / lamp"): the two boys' language banks open with catch-up items (Ellis's c001–c060: short
 * vowels, floss, vowel teams, first capitals; Lincoln's c001–c025: the same kind). convStart names the bank item a NEW child
 * starts on; the level gets start = that item's place (o). Nothing is moved, dropped or renumbered, so every id and every saved
 * place stays what it was, and the boys' own notebooks read their banks as before. notebooks.js NBLADSTART reads it.
 * Run: node tools/gen_skill_ladders.js            (writes both files)
 *      node tools/gen_skill_ladders.js --check    (exit 1 if a written file differs from what this would write)
 */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const read = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const byO = o => Object.keys(o).map(id => Object.assign({ src: id }, o[id])).sort((a, b) => (a.o || 0) - (b.o || 0));
const LEVELS = [
  { lv: "g1", label: "1st grade", conv: "ladders/src/g1_conv_bank.json" },   // TESTPREP (2026-12-27): new, Language only — three choices, a grown-up may read it aloud
  { lv: "g2", label: "2nd grade", conv: "ladders/src/g2_conv_bank.json" },   // TESTPREP (2026-12-27): new, Language only — three choices and "(No mistake)"
  { lv: "g3", label: "3rd grade", words: "ladders/src/g3_word_bank.json", conv: "ladders/src/g3_conv_bank.json" },   // slice 3 (2026-12-13): new, one rung below
  { lv: "g4", label: "4th grade", words: "ellis_word_bank.json", conv: "ellis_conv_bank.json", convStart: "c061" },
  { lv: "g5", label: "5th grade", words: "ladders/src/g5_word_bank.json", conv: "ladders/src/g5_conv_bank.json" },   // slice 2 (2026-12-13): new, written to sit between the two
  { lv: "g6", label: "6th grade", words: "lincoln_word_bank.json", conv: "lincoln_conv_bank.json", convStart: "c026" },
  { lv: "g7", label: "7th–8th grade", words: "ladders/src/g7_word_bank.json", conv: "ladders/src/g7_conv_bank.json" }   // slice 3 (2026-12-13): new, one rung above
];
const NAMES = /\b(Ellis|Lincoln|Lucy|Julian|Howe|energon|Autobots?|Bumblebee|Optimus|Cybertron|Ratchet|Megatron|Decepticons?)\b/i;
function wordItem(w, i, lv) {
  const it = { o: i + 1, text: String(w.word), pos: String(w.pos || ""), def: String(w.def || ""), syn: String(w.syn || ""), ex: String(w.ex2 || "") };
  if (w.root) it.root = String(w.root);
  if (Array.isArray(w.family) && w.family.length) it.family = w.family.map(String);
  if (w.theme) it.group = String(w.theme);
  it.src = w.src;
  return it;
}
function convItem(c, i, lv) {
  const it = { o: i + 1, type: String(c.type), text: String(c.text), c: c.c.map(String), ans: String(c.ans) };
  if (c.rule) it.rule = String(c.rule);
  if (c.hint) it.hint = String(c.hint);
  it.src = c.src;
  return it;
}
function build(kind) {
  const out = { ladder: kind === "words" ? "Word of the day" : "Language — spelling, capitals and usage",
    version: 1, made: "2026-12-13", note: "Built by tools/gen_skill_ladders.js from the 4th-grade and 6th-grade daily banks beside the app and the 3rd, 5th and 7th–8th-grade banks in ladders/src (src = the bank item it came from). Do not edit by hand.",
    order: [], levels: {} };
  LEVELS.forEach(lv => {
    if (!(kind === "words" ? lv.words : lv.conv)) return;   // TESTPREP: a rung only one of the two ladders has (1st and 2nd grade: Language only)
    out.order.push(lv.lv);
    const list = byO(read(kind === "words" ? lv.words : lv.conv)), items = {};
    list.forEach((x, i) => {
      const it = kind === "words" ? wordItem(x, i, lv) : convItem(x, i, lv);
      const id = lv.lv + (kind === "words" ? "w" : "c") + String(i + 1).padStart(3, "0");
      const shown = Object.assign({}, it); delete shown.src;
      if (NAMES.test(JSON.stringify(shown))) throw new Error(kind + " " + id + " (" + it.src + ") names a child or a child's theme: " + JSON.stringify(shown).slice(0, 160));
      items[id] = it;
    });
    out.levels[lv.lv] = { label: lv.label, items: items };
    if (kind === "language" && lv.convStart) {   // NBLADSTART: where a new child starts on this rung
      const at = list.findIndex(x => x.src === lv.convStart);
      if (at < 1) throw new Error("language " + lv.lv + ": convStart " + lv.convStart + " is not an item past the first");
      out.levels[lv.lv] = { label: lv.label, start: at + 1, items: items };
    }
  });
  return out;
}
const FILES = { words: "ladders/word_of_day.json", language: "ladders/language.json" };
let bad = 0;
Object.keys(FILES).forEach(k => {
  const txt = JSON.stringify(build(k), null, 1) + "\n", f = path.join(ROOT, FILES[k]);
  if (process.argv.indexOf("--check") >= 0) { const now = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""; if (now !== txt) { bad++; console.log("differs: " + FILES[k]); } }
  else { fs.writeFileSync(f, txt); console.log("wrote " + FILES[k]); }
});
if (bad) process.exit(1);

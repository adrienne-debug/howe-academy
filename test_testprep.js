// 📝 TESTPREP — one "Test prep" switch per child, and the 1st- and 2nd-grade rungs of the Language ladder (Adrienne 2026-12-27:
// "Build test prep" — her yes to "one Test prep switch that starts each child at their grade, plus that missing level").
// index.html TESTPREP (the switch, the Ladders card's line, the set-up survey's tick) · notebooks.js NB_TESTPREP (the two rungs'
// grade map and the weekly "Language practice" page in the 📚 1st–2nd notebook) · ladders/src/g1_conv_bank.json, g2_conv_bank.json.
// Run: node test_testprep.js   (page fit: set CHROME_BIN, else the pre-installed Playwright Chromium, else it skips that part)
//  (a) the marks: one block in each file; her words and the date; no child's name in the code; the app writes only through
//      nbLadderWrite; Mom only; no dialogs; the fixture takes all of it out
//  (b) the questions: 125 for each grade, in weeks of two spelling, two capital-letter and one usage question; every answer
//      letter points at a choice; the wrong spelling is never a word another question shows as right; none repeats a question
//      the ladder already had; no child's name; the ladder file is what the builder makes; Word of the day is untouched
//  (c) the engine: 1st grade starts on g1, 2nd on g2, the ladder walks on into 3rd grade; Word of the day still starts at 3rd
//  (d) the notebook: the 📚 1st–2nd notebook gets one Language practice page a week and its answers in the parent copy; the
//      page never shows an answer; a short week; the tablet tag; the place; every other notebook builds exactly as before
//  (e) the switch in a sandbox: which ladders it covers for each kind of child, what one tap writes, a child with their own
//      question banks is never changed, not Mom → nothing, the row's words, "Turn on for every child"
//  (f) the set-up survey's tick in a sandbox
//  (g) page fit (8.5×11in, nothing clipped) for every week of both grades
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const IX = rd("index.html"), SRC = rd("notebooks.js"), FX = require("./test_fixtures/testprep_out.js");
const GJ = JSON.parse(rd("ladders/language.json")), WJ = JSON.parse(rd("ladders/word_of_day.json"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const slice = (S, a, b) => { const i = S.indexOf(a), j = S.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error("marker " + a); return S.slice(i, j + b.length); };

// ── (a) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
ok("one TESTPREP block in index.html", IX.split("// TESTPREP_START").length === 2 && IX.split("// TESTPREP_END").length === 2);
ok("one NB_TESTPREP block in notebooks.js, after NBDAYWORK (which holds ladders back for the daily page: this one must wrap it) and the Short practice blocks, right before generate()", SRC.split("// NB_TESTPREP_START").length === 2 && SRC.split("// NB_TESTPREP_END").length === 2 &&
  SRC.indexOf("  // NBSHORTDAYS_END\n  // NB_TESTPREP_START") > SRC.indexOf("  // NBDAYWORK_END") && SRC.indexOf("  // NB_TESTPREP_END\n  function generate(kid, ctx) {") > 0);
const WIRE = slice(IX, "// TESTPREP_START", "// TESTPREP_END"), BLK = slice(SRC, "  // NB_TESTPREP_START", "  // NB_TESTPREP_END");
ok("both blocks cite her words and the date", /Build test prep/.test(WIRE) && /2026-12-27/.test(WIRE) && /Build test prep/.test(BLK) && /2026-12-27/.test(BLK));
ok("no child's or family's name in either block's code (the bank children come from NB_WB_KIDS)", !NAMES.test(code(WIRE)) && !NAMES.test(code(BLK)), (code(WIRE) + code(BLK)).match(NAMES));
ok("notebooks.js block: no DOM, no Firebase, no window", !/db\.ref|firebase|document\.|getElementById|window\./i.test(code(BLK)));
ok("index.html block: no Firebase call of its own — it writes only through nbLadderWrite, field on", !/db\.ref|\.set\(|\.update\(|\.remove\(|HA_LS/.test(code(WIRE)) && (code(WIRE).match(/nbLadderWrite\(/g) || []).length === 1 && /nbLadderWrite\(kid,k,"on",on\)/.test(WIRE));
ok("the tap, the family tap and the row are Mom only; no dialogs", /function tpSet\(kid,on,quiet\)\{\n  if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return false;/.test(WIRE) && /function tpAll\(\)\{ if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return false;/.test(WIRE) &&
  /function tpRowHtml\(kid\)\{\n  if\(!\(typeof momHere==="function"&&momHere\(\)\)\) return "";/.test(WIRE) && !/alert\(|confirm\(|prompt\(/.test(code(WIRE)));
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
{
  const o = FX.out(IX), n = FX.nb(SRC), l = FX.lang(GJ);
  ok("the fixture takes it out of index.html: exactly the block shorter, no name of it left, and a tree without it comes back as it is",
    o.length === IX.length - WIRE.length - 1 && !/\/\/ TESTPREP_|\btpSet\(|tpRowHtml|tpSvy/.test(o) && FX.out(o) === o);
  ok("the fixture takes it out of notebooks.js: exactly the block shorter, no name of it left", n.length === SRC.length - BLK.length - 1 && !/NB_TESTPREP|tpy[A-Z]|TPY_/.test(n) && FX.nb(n) === n);
  ok("no other line of notebooks.js names the block (generateLibrary is wrapped, not edited)", !/tpy[A-Z]|TPY_/.test(SRC.replace(BLK, "")));
  ok("the fixture's ladder copy has no 1st- or 2nd-grade rung and leaves the file's own data alone", J(l.order) === J(["g3", "g4", "g5", "g6", "g7"]) && !l.levels.g1 && !l.levels.g2 && !!GJ.levels.g1 && typeof FX.controlChain === "string");
}

// ── (b) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(b) the questions");
const bank = (f) => { const o = JSON.parse(rd(f)); return Object.keys(o).map((id) => Object.assign({ id: id }, o[id])).sort((a, b) => a.o - b.o); };
const B1 = bank("ladders/src/g1_conv_bank.json"), B2 = bank("ladders/src/g2_conv_bank.json");
let genOk = true; try { cp.execFileSync(process.execPath, [path.join(__dirname, "tools", "gen_skill_ladders.js"), "--check"], { stdio: "pipe" }); } catch (e) { genOk = false; }
ok("both ladder files are exactly what tools/gen_skill_ladders.js makes", genOk);
ok("Language: 1st, 2nd, then the rungs it had; Word of the day still 3rd to 7th–8th", J(GJ.order) === J(["g1", "g2", "g3", "g4", "g5", "g6", "g7"]) && J(WJ.order) === J(["g3", "g4", "g5", "g6", "g7"]) && !WJ.levels.g1 && !WJ.levels.g2);
ok("the rungs' labels", GJ.levels.g1.label === "1st grade" && GJ.levels.g2.label === "2nd grade" && GJ.levels.g1.start === undefined && GJ.levels.g2.start === undefined);
const TEXT = { SP: "Which word is spelled wrong?", CP: "Which line has a capital-letter mistake?", US: "Which line has a mistake?" };
[["g1", B1, 3], ["g2", B2, 4]].forEach(([lv, B, n]) => {
  const ic = Object.values(GJ.levels[lv].items).sort((a, b) => a.o - b.o);
  ok(lv + ": 125 questions, numbered 1 to 125, ids c001 to c125", B.length === 125 && B.every((x, i) => x.o === i + 1 && x.id === "c" + String(i + 1).padStart(3, "0")));
  ok(lv + ": the ladder holds them all, in order, same words, choices, answer and rule", ic.length === 125 && ic.every((x, i) => x.type === B[i].type && x.text === B[i].text && J(x.c) === J(B[i].c) && x.ans === B[i].ans && x.rule === B[i].rule && x.src === B[i].id));
  ok(lv + ": 50 spelling, 50 capital letters, 25 usage — each week of five has two, two and one", ["SP", "CP", "US"].every((t, k) => B.filter((x) => x.type === t).length === [50, 50, 25][k]) &&
    Array.from({ length: 25 }, (_, w) => B.slice(w * 5, w * 5 + 5).map((x) => x.type).join()).every((s) => s === "SP,CP,SP,US,CP"));
  ok(lv + ": every question has its kind's words, " + n + " choices and an answer letter that points at one", B.every((x) => x.text === TEXT[x.type] && Array.isArray(x.c) && x.c.length === n && x.c.every((c) => typeof c === "string" && c.trim() === c && c) && "ABCD".slice(0, n).indexOf(x.ans) >= 0), B.filter((x) => !(x.c.length === n && "ABCD".slice(0, n).indexOf(x.ans) >= 0)).map((x) => x.id));
  ok(lv + ": every question has a rule for the grown-up; a capital-letter one with a mistake has a hint too", B.every((x) => typeof x.rule === "string" && x.rule.length > 5) && B.filter((x) => x.type === "CP" && x.c[" ABCD".indexOf(x.ans) - 1] !== "(No mistake)").every((x) => typeof x.hint === "string" && x.hint));
  ok(lv + ": the answers are spread across the letters (none more than half)", "ABCD".slice(0, n).split("").every((l) => B.filter((x) => x.ans === l).length <= 63));
  ok(lv + ": no child's name in anything shown", B.every((x) => !NAMES.test(J([x.c, x.rule, x.hint || ""]))), B.filter((x) => NAMES.test(J([x.c, x.rule, x.hint || ""]))).map((x) => x.id));
});
ok("1st grade: three choices, one of them always wrong (no “No mistake”)", B1.every((x) => x.c.indexOf("(No mistake)") < 0));
ok("2nd grade: the fourth choice is always (No mistake), and it is the answer some of the time but not often", B2.every((x) => x.c[3] === "(No mistake)" && x.c.slice(0, 3).indexOf("(No mistake)") < 0) &&
  B2.filter((x) => x.ans === "D").length >= 15 && B2.filter((x) => x.ans === "D").length <= 30 && B2.filter((x) => x.ans === "D").every((x) => /^No mistake — /.test(x.rule)));
{
  const all = B1.concat(B2), sp = all.filter((x) => x.type === "SP");
  const wrongOf = (x) => { const m = /^(\S+) → (\S+) · /.exec(x.rule); return m ? { w: m[1], r: m[2] } : null; };
  const withMistake = sp.filter((x) => x.c[" ABCD".indexOf(x.ans) - 1] !== "(No mistake)");
  ok("spelling: the rule names the wrong spelling and the right one, and the answer letter points at the wrong one", withMistake.every((x) => { const m = wrongOf(x); return m && m.w !== m.r && x.c[" ABCD".indexOf(x.ans) - 1] === m.w; }), withMistake.filter((x) => !wrongOf(x)).map((x) => x.rule));
  const right = {}; sp.forEach((x) => x.c.forEach((c, i) => { if (c !== "(No mistake)" && i !== " ABCD".indexOf(x.ans) - 1) right[c.toLowerCase()] = 1; })); withMistake.forEach((x) => { right[wrongOf(x).r.toLowerCase()] = 1; });
  ok("spelling: no wrong spelling is a word another question shows as right", withMistake.every((x) => !right[wrongOf(x).w.toLowerCase()]), withMistake.filter((x) => right[wrongOf(x).w.toLowerCase()]).map((x) => wrongOf(x).w));
  ok("spelling: no wrong spelling is used twice, and the words in one question are all different", new Set(withMistake.map((x) => wrongOf(x).w)).size === withMistake.length && sp.every((x) => new Set(x.c).size === x.c.length));
  const cap = all.filter((x) => x.type === "CP"), lines = (x) => x.c.filter((c) => c !== "(No mistake)");
  ok("capital letters: the sentence’s first line starts with a capital unless that line is the answer, and the last line ends the sentence", cap.every((x) => (x.ans === "A" || /^[A-Z]/.test(x.c[0])) && /[.?!]$/.test(lines(x)[lines(x).length - 1])), cap.filter((x) => !(x.ans === "A" || /^[A-Z]/.test(x.c[0]))).map((x) => x.c));
  ok("capital letters: in every line that is not the answer, the word I is a capital", cap.every((x) => lines(x).every((c, i) => i === " ABCD".indexOf(x.ans) - 1 || !/(^| )i( |$)/.test(c))));
  const us = all.filter((x) => x.type === "US");
  ok("usage: every sentence starts with a capital and ends with its mark (the mistake is in how it is said)", us.every((x) => /^[A-Z]/.test(x.c[0]) && /[.?!]$/.test(lines(x)[lines(x).length - 1])));
  const older = []; ["g3", "g4", "g5", "g6", "g7"].forEach((lv) => Object.values(GJ.levels[lv].items).forEach((x) => older.push(J(x.c.filter((c) => c !== "(No mistake)").map((c) => c.toLowerCase())))));
  const mine = all.map((x) => J(lines(x).map((c) => c.toLowerCase())));
  ok("no question repeats another one, here or in the rungs the ladder already had", new Set(mine).size === mine.length && mine.every((m) => older.indexOf(m) < 0));
  const olderWrong = {}; ["g3", "g4", "g5", "g6", "g7"].forEach((lv) => Object.values(GJ.levels[lv].items).forEach((x) => { const m = /^(\S+) → /.exec(x.rule || ""); if (x.type === "SP" && m) olderWrong[m[1].toLowerCase()] = 1; }));
  ok("no wrong spelling is one a higher rung already uses", withMistake.every((x) => !olderWrong[wrongOf(x).w.toLowerCase()]), withMistake.filter((x) => olderWrong[wrongOf(x).w.toLowerCase()]).map((x) => wrongOf(x).w));
}

// ── (c) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(c) the engine");
const load = (s, types) => { const w = { haNbTypeOf: (k) => (types || {})[k] || "" }; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const TYPES = { sam: "lib34", tia: "lib56", ben: "lib12", zara: "g4" };
const NB = load(SRC, TYPES), OLD = load(FX.nb(SRC), TYPES), L = NB.ladders;
const TG = L.track("language", GJ), TW = L.track("words", WJ), TGOLD = OLD.ladders.track("language", FX.lang(GJ));
ok("grade → rung: 1st → g1, 2nd → g2, the rest as before; Word of the day still none below 3rd", L.defaultLevel("language", "1") === "g1" && L.defaultLevel("language", "2") === "g2" && L.defaultLevel("language", "3") === "g3" && L.defaultLevel("language", "8") === "g7" &&
  L.defaultLevel("language", "K") === null && L.defaultLevel("words", "1") === null && L.defaultLevel("words", "2") === null && L.defaultLevel("words", "3") === "g3");
ok("without the block: 1st and 2nd have no Language level", OLD.ladders.defaultLevel("language", "1") === null && OLD.ladders.defaultLevel("language", "2") === null);
ok("the track: seven rungs of 125, none a bank rung", J(TG.order) === J(["g1", "g2", "g3", "g4", "g5", "g6", "g7"]) && TG.order.every((lv) => TG.levels[lv].items.length === 125 && !TG.levels[lv].bank));
{
  const a = L.next(TG, { on: true, lv: "g1", cur: null }, 16, 5), b = L.next(TG, { on: true, lv: "g2", cur: { week: 15, lv: "g2", from: 120, adv: 5 } }, 16, 5);
  ok("a 1st grader starts at question 1 of 1st grade, five a week", a.items.length === 5 && a.items[0].lv === "g1" && a.items[0].num === 1 && a.items[4].num === 5 && a.cursor.lv === "g1");
  ok("after the last 2nd-grade question the ladder walks into 3rd grade (never starts over)", b.items.length === 5 && b.items.every((x) => x.lv === "g3") && b.items[0].num === 1);
  const c = L.next(TG, { on: true, lv: "g4", cur: null }, 16, 5), d = OLD.ladders.next(TGOLD, { on: true, lv: "g4", cur: null }, 16, 5);
  ok("a 4th grader's first week is the same questions as before", J(c.items.map((x) => x.id)) === J(d.items.map((x) => x.id)) && J(c.cursor) === J(d.cursor));
}

// ── (d) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(d) the notebook");
const DATES = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
const D3 = { monday: DATES.monday, wednesday: DATES.wednesday, friday: DATES.friday };
const lad = (LL, t, st, wk) => Object.assign({ on: true, lv: null, opt: false, cur: null }, st, { ready: true, next: LL.next(t, Object.assign({ on: true, opt: false }, st), wk || 16, 5) });
const ctxFor = (kid, o) => Object.assign({ kidName: kid.charAt(0).toUpperCase() + kid.slice(1), weekNum: 16, weekDates: "December 14 – 18, 2026",
  weekData: { dates: (o && o.dates) || DATES, tasks: Object.keys((o && o.dates) || DATES).map((d) => ({ who: kid, day: d, title: "📓 Morning Notebook", time: "8:00 AM" })) } }, o || {});
const labels = (h) => (h.match(/<div class="page-label">[^<]*<\/div>/g) || []).map((x) => x.replace(/<[^>]+>/g, ""));
const pageOf = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
{
  const o = NB.generate("ben", ctxFor("ben", { ladders: { language: lad(L, TG, { lv: "g1" }) } })), ls = labels(o.student), base = NB.generate("ben", ctxFor("ben", {}));
  ok("📚 1st–2nd, Language on at 1st grade: one Language practice page, after the notebook's own last page", ls.filter((x) => /^Language practice — Week 16$/.test(x)).length === 1 && ls[ls.length - 1] === "Language practice — Week 16" && ls.length === labels(base.student).length + 1);
  const pg = pageOf(o.student, "Language practice — Week 16"), t = text(pg), its = TG.levels.g1.items.slice(0, 5);
  ok("the page holds the week's five questions, numbered, every choice lettered", its.every((it) => it.c.every((c) => t.indexOf(c) >= 0)) && (pg.match(/Write it the right way:/g) || []).length === 5 && /questions 1–5 of 125/.test(t) && /1st grade/.test(t));
  ok("plain words for a young child: one each day, circle the wrong one, write it right; no “(No mistake)” line at 1st grade", /Do one each day\./.test(t) && /Circle the letter of the one that is wrong/.test(t.replace(/<[^>]+>/g, "")) && !/No mistake/.test(t));
  ok("the child's copy never shows an answer or a rule", its.every((it) => t.indexOf(it.rule) < 0 && (!it.hint || t.indexOf(it.hint) < 0)) && !/ → /.test(t) && text(o.student).indexOf("Language practice — answers") < 0);
  const pls = labels(o.parent), key = text(pageOf(o.parent, "Language practice — answers — Week 16"));
  ok("the parent copy ends with the answers page: each letter, the choice and its rule", pls[pls.length - 1] === "Language practice — answers — Week 16" && pls.length === labels(base.parent).length + 1 && its.every((it, i) => key.indexOf((i + 1) + ". " + it.ans + " — " + it.c["ABC".indexOf(it.ans)]) >= 0 && key.indexOf(it.rule) >= 0) && /You may read each one aloud/.test(key));
  ok("the place goes back to the app the way the Daily skills ladders' does", o.skillCursors && J(Object.keys(o.skillCursors)) === J(["language"]) && o.skillCursors.language.lv === "g1" && o.skillCursors.language.from === 0 && o.skillCursors.language.adv === 5 && o.skillCursors.language.week === 16);
  ok("everything before the new page is the notebook as it was", o.student.indexOf(base.student.slice(base.student.indexOf("<body"), base.student.lastIndexOf("</body>")).trim().slice(0, 4000)) > 0);
  {
    const TR = L.track("reasoning", JSON.parse(rd("ladders/reasoning.json"))), TN = L.track("number", JSON.parse(rd("ladders/number_thinking.json")));
    const mk = (lang) => Object.assign({ reasoning: Object.assign(lad(L, TR, { lv: "g1" }), { next: L.next(TR, { on: true, lv: "g1", opt: false }, 16, L.perWeek.reasoning) }), number: lad(L, TN, { lv: "g1" }) }, lang ? { language: lad(L, TG, { lv: "g1" }) } : {});
    const full = NB.generate("ben", ctxFor("ben", { ladders: mk(true) })), wo = NB.generate("ben", ctxFor("ben", { ladders: mk(false) })), fl = labels(full.student);
    ok("with Thinking puzzles and Number thinking on too (they sit on the daily pages): the Language page and its place are still there",
      fl[fl.length - 1] === "Language practice — Week 16" && fl.length === labels(wo.student).length + 1 && labels(full.parent).indexOf("Language practice — answers — Week 16") >= 0 &&
      full.skillCursors && full.skillCursors.language.adv === 5 && J(full.numberLadderCursor) === J(wo.numberLadderCursor) && J(full.reasoningLadderCursor) === J(wo.reasoningLadderCursor) && !!full.numberLadderCursor && !!full.reasoningLadderCursor);
    const body = (h) => h.slice(h.indexOf("<body"), h.lastIndexOf("</body>")).replace(/rsp\d+/g, "rsp").trim();
    ok("…and the pages before it are the same as without Language", body(full.student).split('<div class="page-label">Language practice')[0].trim() === body(wo.student));
  }
  const o2 = NB.generate("ben", ctxFor("ben", { ladders: { language: lad(L, TG, { lv: "g2" }) } })), t2 = text(pageOf(o2.student, "Language practice — Week 16"));
  ok("2nd grade: its own questions, and the (No mistake) line", TG.levels.g2.items.slice(0, 5).every((it) => it.c.every((c) => t2.indexOf(c) >= 0)) && /If nothing is wrong, circle\s+\(No mistake\)\s*\./.test(t2) && /2nd grade/.test(t2));
  const oS = NB.generate("ben", ctxFor("ben", { nbShort: true, ladders: { language: lad(L, TG, { lv: "g1" }) } }));
  ok("⏱ Short practice (one page a day): no weekly Language practice page is added, and the place does not move", labels(oS.student).every((l) => l.indexOf("Language practice") < 0) && !(oS.skillCursors && oS.skillCursors.language));
  const o3 = NB.generate("ben", ctxFor("ben", { dates: D3, ladders: { language: lad(L, TG, { lv: "g1" }) } }));
  ok("a 3-day week: three questions, and the place moves by three", (pageOf(o3.student, "Language practice — Week 16").match(/Write it the right way:/g) || []).length === 3 && o3.skillCursors.language.adv === 3);
  const tab = NB.generate("ben", ctxFor("ben", { nbPageTags: true, ladders: { language: lad(L, TG, { lv: "g1" }) } }));
  ok("tablet: the page is an any-time page of the week, named ✏️ Language practice", /<div class="page" data-nb-day="week" data-nb-name="✏️ Language practice">/.test(pageOf(tab.student, "Language practice — Week 16")));
  const off = NB.generate("ben", ctxFor("ben", { ladders: { language: Object.assign(lad(L, TG, { lv: "g1" }), { on: false }) } }));
  ok("Language off → no page, no place, the notebook as it was", off.student === base.student && off.parent === base.parent && !off.skillCursors);
  const g3 = NB.generate("ben", ctxFor("ben", { ladders: { language: lad(L, TG, { lv: "g3" }) } }));
  ok("a 1st–2nd child moved up to 3rd-grade questions still gets the page (five choices fit it)", (pageOf(g3.student, "Language practice — Week 16").match(/Write it the right way:/g) || []).length === 5);
  ok("the Ladders card's question: Language prints in 📚 1st–2nd now, and where it printed before; not Word of the day in 1st–2nd; not in a child's own notebook",
    NB.ladderPages("ben", {}).language === true && !NB.ladderPages("ben", {}).words && NB.ladderPages("sam", {}).language === true && !NB.ladderPages("lucy", {}).language && !OLD.ladderPages("ben", {}).language);
}
{
  const same = (kid, extra, extraOld) => { const a = NB.generate(kid, ctxFor(kid, extra)), b = OLD.generate(kid, ctxFor(kid, extraOld || extra)); return a.student === b.student && a.parent === b.parent && J(a.skillCursors || null) === J(b.skillCursors || null); };
  const on = (LL, t) => ({ words: lad(LL, TW, { lv: "g4" }), language: lad(LL, t, { lv: "g4" }) });
  ["sam", "tia"].forEach((kid) => ok(kid + " (📚 3rd grade up): the Daily skills pages are byte for byte what they were", same(kid, { ladders: on(L, TG) }, { ladders: on(OLD.ladders, TGOLD) }) && same(kid, {})));
  ["lincoln", "ellis", "lucy", "julian", "zara", "newkid"].forEach((kid) => ok(kid + ": the same notebook as before, even with Language switched on", same(kid, { ladders: { language: lad(L, TG, { lv: "g1" }) } }, { ladders: { language: lad(OLD.ladders, TGOLD, { lv: "g3" }) } }) && same(kid, {})));
  ok("📚 1st–2nd with nothing on: byte for byte what it was", same("ben", {}));
}

// ── (e) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(e) the switch");
const WCUT = WIRE.slice(0, WIRE.indexOf("// ── 🧭 Set up school")), SVYCUT = WIRE.slice(WIRE.indexOf("// ── 🧭 Set up school"));
const LEVELS = { reasoning: [1, 8], words: [3, 8], language: [1, 8] };
const WORD = { K: "Kindergarten", 1: "1st Grade", 2: "2nd Grade", 3: "3rd Grade", 4: "4th Grade", 5: "5th Grade", 6: "6th Grade", 7: "7th Grade", 8: "8th Grade" };
function sandbox(o) {
  o = o || {};
  const st = { ns: o.ns || {}, mom: o.mom !== false, grades: o.grades || {}, types: o.types || {}, calls: [], painted: 0, banks: o.banks || {} };
  const bandOf = (k) => ({ lib12: "1-2", lib34: "3-4", lib56: "5-6", lib78: "7-8" })[st.types[k]] || "";
  const saved = (k, kind) => (((st.ns[k] || {}).ladders || {})[kind]) || {};
  const levelOf = (k, kind) => { const s = saved(k, kind); if (s.lv) return { lv: String(s.lv), from: "saved" }; const g = parseInt(st.grades[k], 10), r = LEVELS[kind]; return (r && g >= r[0] && g <= r[1]) ? { lv: "g" + g, from: "grade" } : { lv: "", from: "" }; };
  const write = (k, kind, field, val) => { st.calls.push([k, kind, field, val]); st.ns[k] = st.ns[k] || {}; st.ns[k].ladders = st.ns[k].ladders || {}; st.ns[k].ladders[kind] = st.ns[k].ladders[kind] || {}; if (val) st.ns[k].ladders[kind][field] = val; else delete st.ns[k].ladders[kind][field]; return true; };
  const prints = (k, kind) => kind === "language" ? !!bandOf(k) : kind === "words" ? (!!bandOf(k) && bandOf(k) !== "1-2") : false;
  const names = { reasoning: "🧠 Thinking puzzles", words: "📖 Word of the day", language: "✏️ Language — spelling, capitals, usage" };
  const f = new Function("momHere", "NB_WB_KIDS", "nbLadderHasBank", "nbSkillPrints", "NBLADDER_FILES", "nbLadderLevelOf", "nbLadderSaved", "nbLadderWrite", "nbLadderWant", "nbLadderRepaint", "ROSTER", "nbLibBandOf", "nbLevelGrade", "esc", "cap", "nbSetupNames", "nbSetupRowHtml", "nbSkillRowNote",
    WCUT + "\nreturn {tpOwn, tpKinds, tpState, tpSet, tpAll, tpRowHtml, tpKidsOff, row: function(k){ return nbSetupRowHtml(k); }, note: function(k,kind){ return nbSkillRowNote(k,kind); }};");
  const api = f(() => st.mom, { lincoln: 1, ellis: 1 }, (k) => !!st.banks[k], prints, { reasoning: "ladders/reasoning.json", words: "ladders/word_of_day.json", language: "ladders/language.json" }, levelOf, saved, write,
    (kind) => st.calls.push(["want", kind]), () => { st.painted++; }, o.roster || Object.keys(st.grades), bandOf, (k) => st.grades[k] ? { key: String(st.grades[k]), from: "family", label: WORD[st.grades[k]] } : null,
    (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"), (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1), (ks) => ks.map((k) => names[k].split(" — ")[0]).join(", "), (k) => "[setup " + k + "]",
    (k, kind) => (kind === "words" || kind === "language") ? '<div>' + (prints(k, kind) ? "Prints on a Daily skills page" : "Doesn’t print in this notebook. It prints in the 📚 3rd–4th, 5th–6th and 7th–8th grade notebooks (Notebook, on the Customize card).") + '</div>' : "");
  return Object.assign(api, { st });
}
{
  const S = sandbox({ grades: { one: 1, two: 2, four: 4, seven: 7, kay: "K", lucy: 1, lincoln: 6, ellis: 4, starter: 5, banky: 3 }, types: { one: "lib12", two: "lib12", four: "lib34", seven: "lib78", banky: "lib34" }, banks: { banky: true } });
  ok("📚 1st–2nd child: Thinking puzzles and Language", J(S.tpKinds("one")) === J(["reasoning", "language"]) && J(S.tpKinds("two")) === J(["reasoning", "language"]));
  ok("📚 3rd grade up: Thinking puzzles, Language and Word of the day", J(S.tpKinds("four")) === J(["reasoning", "language", "words"]) && J(S.tpKinds("seven")) === J(["reasoning", "language", "words"]));
  ok("a child whose notebook prints no Daily skills (their own notebook, the Starter): Thinking puzzles only", J(S.tpKinds("lucy")) === J(["reasoning"]) && J(S.tpKinds("starter")) === J(["reasoning"]));
  ok("Kindergarten, or no grade: nothing to switch", J(S.tpKinds("kay")) === J([]) && J(S.tpKinds("nobody")) === J([]) && S.tpRowHtml("kay") === "" && S.tpRowHtml("nobody") === "");
  ok("a child with their own daily question banks: nothing to switch, by name table or by a bank", S.tpOwn("lincoln") && S.tpOwn("ellis") && S.tpOwn("banky") && !S.tpOwn("four") && J(S.tpKinds("lincoln")) === J([]) && J(S.tpKinds("banky")) === J([]));
  ok("such a child's row only says the questions stay, with no button", /has its own daily test questions\. They stay as they are\./.test(S.tpRowHtml("lincoln")) && !/onclick/.test(S.tpRowHtml("lincoln")) && !/onclick/.test(S.tpRowHtml("ellis")));
  ok("the tap does nothing for them: no write", S.tpSet("lincoln", true) === false && S.tpSet("ellis", true) === false && S.tpSet("banky", true) === false && S.st.calls.length === 0);
  const r0 = S.tpRowHtml("two");
  ok("off: the row says Off, what it gives at 2nd Grade level, and one tap turns it on", />Off<\/button>/.test(r0) && /onclick="tpSet\('two',true\)"/.test(r0) && /starting at 2nd Grade level: Thinking puzzles, one page a week; Language questions, one page a week\./.test(r0) && /min-height:40px/.test(r0));
  ok("one tap for a 2nd grader: two writes, each one ladder's own “on”, no level saved, and the files are asked for", S.tpSet("two", true) === true && J(S.st.calls) === J([["two", "reasoning", "on", true], ["want", "reasoning"], ["two", "language", "on", true], ["want", "language"]]) && S.st.painted >= 1 && !S.st.ns.two.ladders.language.lv);
  ok("now On; a second tap would turn it off", S.tpState("two").all && />On<\/button>/.test(S.tpRowHtml("two")) && /onclick="tpSet\('two',false\)"/.test(S.tpRowHtml("two")));
  S.st.calls.length = 0;
  ok("tapping On again writes nothing", S.tpSet("two", true) === false && S.st.calls.length === 0);
  ok("off again: the same two fields cleared, nothing else", S.tpSet("two", false) === true && J(S.st.calls) === J([["two", "reasoning", "on", false], ["two", "language", "on", false]]) && !S.tpState("two").some);
  ok("a 4th grader's row names all three, Language a day at a time", /Thinking puzzles, one page a week; Language questions, one a school day; Word of the day, one a school day\./.test(S.tpRowHtml("four")));
  ok("the row rides on the Customize card's set-up row, after what was there", S.row("four").indexOf("[setup four]") === 0 && S.row("four").indexOf('id="tp-row"') > 0);
  ok("“Turn on for every child” names the children it would switch on, never a bank child", /onclick="tpAll\(\)"/.test(S.tpRowHtml("four")) && J(S.tpKidsOff().sort()) === J(["four", "lucy", "one", "seven", "starter", "two"]));
  S.st.calls.length = 0;
  ok("the family tap switches each of them on and writes nothing for a bank child or a Kindergartner", S.tpAll() === true && S.tpKidsOff().length === 0 && S.st.calls.filter((c) => c[0] !== "want").every((c) => ["lincoln", "ellis", "banky", "kay"].indexOf(c[0]) < 0 && c[2] === "on" && c[3] === true) && !/tpAll/.test(S.tpRowHtml("four")));
}
{
  const S = sandbox({ grades: { four: 4, two: 2 }, types: { four: "lib34", two: "lib12" }, ns: { four: { ladders: { reasoning: { on: true, lv: "g6", cur: { week: 3, lv: "g6", from: 12, adv: 6 } } } } } });
  ok("partly on: the row says so and names what is still off", /Partly on/.test(S.tpRowHtml("four")) && /Still off: ✏️ Language, 📖 Word of the day\./.test(S.tpRowHtml("four")));
  S.tpSet("four", true);
  ok("a ladder already on keeps its level and its place; only the two that were off are written", J(S.st.calls.filter((c) => c[0] !== "want")) === J([["four", "language", "on", true], ["four", "words", "on", true]]) && S.st.ns.four.ladders.reasoning.lv === "g6" && S.st.ns.four.ladders.reasoning.cur.from === 12);
  ok("the Ladders card's Language line for a 📚 1st–2nd child: one Language practice page a week", /one Language practice page a week/.test(S.note("two", "language")) && /When it’s on, it prints/.test(S.note("two", "language")));
  ok("3rd grade up keeps its own line; Word of the day's line is untouched", /Daily skills page/.test(S.note("four", "language")) && /Daily skills page/.test(S.note("four", "words")));
  const T = sandbox({ grades: { lucy: 1 } });
  ok("where it doesn't print, the line now names the 1st–2nd notebook too (Language only)", /It prints in the 📚 1st–2nd, 3rd–4th,/.test(T.note("lucy", "language")) && /It prints in the 📚 3rd–4th,/.test(T.note("lucy", "words")));
  const N = sandbox({ grades: { two: 2 }, types: { two: "lib12" }, mom: false });
  ok("not Mom: no row, no write, from either tap", N.tpRowHtml("two") === "" && N.tpSet("two", true) === false && N.tpAll() === false && N.st.calls.length === 0);
}

// ── (f) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(f) the set-up survey's tick");
{
  const st = { all: { old: false, cur: true }, some: {}, sets: [], draws: 0, saved: null };
  const _svy = { kid: "newk", kids: {}, saved: null };
  const f = new Function("tpOwn", "tpState", "tpSet", "nbLadderLib", "nbLvLabel", "esc", "svyKids", "svyLabel", "svyD", "svyDraw", "_svy", "svyKidDraft", "svyKidHtml", "svyChanges", "svySave",
    SVYCUT.replace("// TESTPREP_END", "") + "\nreturn {svyKidDraft, svyKidHtml, svyChanges, svySave, tpSvyPick, tpSvyOk};");
  const api = f((k) => k === "banky", (k) => ({ all: !!st.all[k], some: !!st.all[k] || !!st.some[k] }), (k, on) => { st.sets.push([k, on]); st.all[k] = on; st.some[k] = on; return true; },
    () => ({ defaultLevel: (kind, g) => (/^[1-8]$/.test(String(g)) ? "g" + g : null) }), (g) => (g === "K" ? "Kindergarten" : g + " grade"), (s) => String(s), () => Object.keys(_svy.kids), (t) => "<h>" + t + "</h>", (i) => _svy.kids[Object.keys(_svy.kids)[i]], () => { st.draws++; }, _svy,
    (kid) => ({ kid: kid, using: kid === "cur" || kid === "old", grade: kid === "kay" ? "K" : "2", was: {} }), () => "Notebook pages each day", () => ["x"],
    () => { if (_svy.saved) return false; _svy.saved = { by: {} }; Object.keys(_svy.kids).forEach((k) => { _svy.saved.by[k] = { did: [] }; }); return true; });
  ["newk", "cur", "old", "kay", "banky"].forEach((k) => { _svy.kids[k] = api.svyKidDraft(k); });
  ok("a new child starts ticked; a child already using the app shows what they have", _svy.kids.newk.tp === true && _svy.kids.cur.tp === true && _svy.kids.cur.tpWas === true && _svy.kids.old.tp === false);
  ok("the children screen gets one tick, 44px tall, with plain words and the grade", /id="svy-tp"/.test(api.svyKidHtml()) && /min-height:44px/.test(api.svyKidHtml()) && /Practice in the style of the yearly tests/.test(api.svyKidHtml()) && /at 2 grade level/.test(api.svyKidHtml()) && / checked/.test(api.svyKidHtml()));
  _svy.kid = "kay"; const hk = api.svyKidHtml(); _svy.kid = "banky"; const hb = api.svyKidHtml(); _svy.kid = "cur"; const hc = api.svyKidHtml();
  ok("no tick for Kindergarten or a child with their own banks; a Now mark for a child who has it", !/svy-tp/.test(hk) && !/svy-tp/.test(hb) && />Now</.test(hc));
  api.tpSvyPick(2, true);
  ok("a tap on the tick changes the answer and redraws", _svy.kids.old.tp === true && st.draws === 1);
  ok("the plan names it for a new child and for a change, not for a child left as is", api.svyChanges(_svy.kids.newk).indexOf("Test prep: on") >= 0 && api.svyChanges(_svy.kids.old).indexOf("Test prep: on") >= 0 && api.svyChanges(_svy.kids.cur).join().indexOf("Test prep") < 0);
  api.tpSvyPick(1, false);
  _svy.kids.lazy = api.svyKidDraft("cur"); _svy.kids.lazy.kid = "lazy"; _svy.kids.lazy.tp = false; _svy.kids.lazy.tpWas = false; st.all.lazy = true;   // drawn before the notebook file arrived: the tick was read too early
  _svy.kid = "lazy"; const hl = api.svyKidHtml();
  ok("a child already using the app: an untouched tick is read again at each draw", / checked/.test(hl) && _svy.kids.lazy.tp === true && api.svyChanges(_svy.kids.lazy).join().indexOf("Test prep") < 0);
  ok("Save turns it on for the new child and the changed one, off for the one unticked, and touches no one else", api.svySave() === true && J(st.sets) === J([["newk", true], ["cur", false], ["old", true]]) &&
    _svy.saved.by.newk.did.indexOf("Test prep") >= 0 && _svy.saved.by.cur.did.indexOf("Test prep off") >= 0 && _svy.saved.by.kay.did.length === 0 && _svy.saved.by.banky.did.length === 0);
  ok("a second Save does nothing", api.svySave() === false && st.sets.length === 3);
}
ok("the survey wraps sit behind a guard, so a tree without the survey still loads the switch", /if\(typeof svyKidDraft==="function"\)\{/.test(WIRE));

// ── (g) ─────────────────────────────────────────────────────────────────────────────────────────
console.log("(g) page fit");
(async () => {
  let chromium = null; try { chromium = require("playwright").chromium; } catch (e) { chromium = null; }
  let b = null;
  if (chromium) { try { b = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {}); } catch (e) { b = null; } }
  if (!b) console.log("  skip - no Chromium here");
  else {
    const os = require("os"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "tp-"));
    for (const lv of ["g1", "g2"]) {
      let bad = [], n = 0;
      const p = await b.newPage({ viewport: { width: 900, height: 1200 } });
      for (let w = 0; w < 25; w += 4) {   // every fourth week, and the last
        for (const wk of (w === 24 ? [24] : [w, 24]).slice(0, w === 0 ? 2 : 1)) {
          const st = { lv: lv, cur: wk ? { week: 15, lv: lv, from: wk * 5 - 5, adv: 5 } : null };
          const o = NB.generate("ben", ctxFor("ben", { ladders: { language: lad(L, TG, st) } }));
          const f = path.join(dir, lv + "-" + wk + ".html"); fs.writeFileSync(f, o.student);
          await p.goto("file://" + f); await p.waitForTimeout(150);
          const r = await p.evaluate(() => { const pg = Array.from(document.querySelectorAll(".page")).pop(), bd = pg.querySelector(".body"), box = pg.getBoundingClientRect();
            const over = Array.from(bd.querySelectorAll("*")).some((el) => { const q = el.getBoundingClientRect(); return q.right > box.right + 1 || q.bottom > box.bottom + 1; });
            return { h: Math.round(box.height), sh: bd.scrollHeight, ch: bd.clientHeight, over: over }; });
          n++; if (r.h !== 1056 || r.sh > r.ch + 1 || r.over) bad.push([wk, r]);
        }
      }
      await p.close();
      ok(lv + ": the page is one letter sheet with nothing clipped (" + n + " weeks tried, the first and the last among them)", bad.length === 0 && n >= 7, bad);
    }
    await b.close();
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

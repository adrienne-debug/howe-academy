// 🧠 NBREASON — the Thinking puzzles ladder (Andrew 2026-12-13: "I want the COGAT type questions to be one long string that could be
// different levels that a kid could enroll in"). Run: node test_nb_reasoning.js
//  (a) the marks: one NBREASON block in notebooks.js and one in index.html; no kid / family name in either; the notebooks.js block
//      has no DOM / Firebase; the index.html block writes only through nbLadderWrite (no db.ref of its own); no 🔀
//  (b) the content: ladders/check_reasoning.js (the blind checker) passes; the generator rebuilds the file byte for byte
//  (c) the engine: a third kind, 6 a week, grade → level; 8 levels × 90; any week of six = two word, two number, two picture
//      puzzles; it climbs into the next level and stops at the end (never wraps)
//  (d) the page: on → every kind of notebook gets one Thinking puzzles page at the end of the child's copy and one answer page at
//      the end of the parent copy, and a place to save; the child's page never carries an answer or a rule; off / nothing saved →
//      every notebook byte for byte what it was
//  (e) every puzzle in the file draws (no NaN, no undefined, the right number of choices)
//  (f) 🖨 placement: three parts and one answer page; the other ladders' placement unchanged
//  (g) the app side: the place is saved only by Mom, only when it moved, only through nbLadderWrite, never under ?dryrun=1;
//      the file loads before a build only when the ladder is on
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = require("./test_fixtures/nb_day_out.js").nb(require("./test_fixtures/nb_short_out.js").nb(require("./test_fixtures/nb_skplace_out.js").nb(require("./test_fixtures/testprep_out.js").nb(require("./test_fixtures/hs_notebook_out.js").nb(rd("notebooks.js")) /* 🎓 NB_HIGHSCHOOL (2026-12-29, test_nb_highschool.js): taken out first */)))), IX = rd("index.html"), DATA = JSON.parse(rd("ladders/reasoning.json"));   // ☀️ NBDAYWORK (2026-12-15, test_nb_day.js): the day's practice on the library daily page — taken out first   // ⏱ NBSHORT (2026-12-18, test_nb_short.js): Short practice wraps the same builders — taken out first   // 📏 NBSKPLACE (2026-12-20, test_nb_skplace.js): the words / language placement check — taken out first   // 📝 TESTPREP (2026-12-27, test_testprep.js): Test prep taken out first
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const load = (src) => { const w = {}; (new Function("window", "document", src))(w, {}); return w.HoweNotebooks; };

console.log("(a) the marks");
const n0 = SRC.indexOf("  // NBREASON_START"), n1 = SRC.indexOf("  // NBREASON_END\n");
const i0 = IX.indexOf("// NBREASON_START"), i1 = IX.indexOf("// NBREASON_END\n");
ok("one NBREASON block in notebooks.js, after the ladder engine and before generate()", n0 > SRC.indexOf("  // NBLADDER_END") && n1 > n0 && SRC.indexOf("NBREASON_START", n0 + 20) < 0 && SRC.indexOf("  function generate(kid, ctx) {") === n1 + "  // NBREASON_END\n".length);
ok("one NBREASON block in index.html, after NT_SHARED46", i0 === IX.indexOf("// NT_SHARED46_END\n") + "// NT_SHARED46_END\n".length && i1 > i0 && IX.indexOf("NBREASON_START", i0 + 5) < 0);
const NB = SRC.slice(n0, n1), IB = IX.slice(i0, i1);
ok("both blocks quote Andrew's ask and date it", /one long\s*(\/\/\s*)?string/.test(NB) && /2026-12-13/.test(NB) && /2026-12-13/.test(IB));
ok("no kid or family name in either block's code", !NAMES.test(code(NB).replace(/Andrew 2026-12-13/g, "")) && !NAMES.test(code(IB)));
ok("notebooks.js block: no DOM, no Firebase, no window", !/db\.ref|firebase|document\.|getElementById|window\./i.test(code(NB)));
ok("index.html block: no db.ref / set / update of its own — the place is written through nbLadderWrite", !/db\.ref|\.set\(|\.update\(/.test(code(IB)) && (code(IB).match(/nbLadderWrite\(/g) || []).length === 1);
ok("no 🔀 in index.html", IX.indexOf("\u{1F500}") < 0);
ok("one call into the block from generate(), marked", (SRC.match(/out = rsAppend\(ctx, out\);/g) || []).length === 1 && (SRC.slice(0, n0) + SRC.slice(n1)).split("rsAppend(").length === 2);
ok("the Ladders card knows the kind: file, name, unit", /reasoning:"ladders\/reasoning\.json"/.test(IX) && /const NBLADDER_KINDS=\["reading","number","reasoning"\];/.test(IX) && /reasoning:"🧠 Thinking puzzles"/.test(IX) && /reasoning:"puzzle"/.test(IX));

console.log("(b) the content");
let chk = { status: 1, stdout: "" };
try { chk = cp.spawnSync(process.execPath, [path.join(__dirname, "ladders", "check_reasoning.js")], { encoding: "utf8" }); } catch (e) {}
ok("the blind checker agrees on every puzzle (numbers, pictures, the ladder's shape)", chk.status === 0 && /all good/.test(chk.stdout) && /240\/240/.test(chk.stdout), (chk.stdout || "").split("\n").slice(-6).join(" | "));
{
  const before = rd("ladders/reasoning.json");
  const g = cp.spawnSync(process.execPath, [path.join(__dirname, "ladders", "gen_reasoning.js")], { encoding: "utf8" });
  const after = rd("ladders/reasoning.json");
  if (after !== before) fs.writeFileSync(path.join(__dirname, "ladders", "reasoning.json"), before);
  ok("the generator rebuilds ladders/reasoning.json byte for byte (same seed)", g.status === 0 && after === before);
}
ok("every item is original or from the family's own banks (src names the bank)", Object.values(DATA.levels).every((L) => Object.values(L.items).every((it) => !it.src || /^(ellis|lincoln) bank q\d{3}$/.test(it.src))));

console.log("(c) the engine");
const HN = load(SRC), LAD = HN.ladders;
ok("a third kind, 'reasoning', six a week", LAD.kinds.filter(k => k !== "words" && k !== "language").join(",") === "reading,number,reasoning" && LAD.perWeek.reasoning === 6 && LAD.perWeek.number === 5 && LAD.perWeek.reading === 2);
ok("grade → level: 1st → Level 1 … 8th → Level 8; Pre-K / K / 9th → none", LAD.defaultLevel("reasoning", "1") === "g1" && LAD.defaultLevel("reasoning", "8") === "g8" && LAD.defaultLevel("reasoning", "K") === null && LAD.defaultLevel("reasoning", "PreK") === null && LAD.defaultLevel("reasoning", "9") === null);
const T = LAD.track("reasoning", DATA);
ok("8 levels × 90, labelled 'Level N · Nth grade'", T && T.order.length === 8 && T.order.every((k, i) => T.levels[k].items.length === 90 && T.levels[k].label === "Level " + (i + 1) + " · " + ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"][i] + " grade"));
ok("no bank rungs on this ladder", T.order.every((k) => !T.levels[k].bank));
let six = true;
T.order.forEach((lv) => { for (let from = 0; from < 90; from += 6) { const w = LAD.next(T, { lv, cur: { week: 3, lv, from, adv: 0 } }, 3, 6); const b = w.items.map((x) => x.item.bat).sort().join(""); if (b !== "NNQQVV") six = false; } });
ok("every week of six (from the start of a level, every week on) = two word, two number, two picture puzzles", six);
{
  const w1 = LAD.next(T, { lv: "g3", cur: { week: 4, lv: "g3", from: 84, adv: 6 } }, 5, 6);
  ok("past the end of a level it climbs into the next one (Level 3 → Level 4, first puzzle)", w1.items.length === 6 && w1.items[0].lv === "g4" && w1.items[0].num === 1);
  const w2 = LAD.next(T, { lv: "g3", cur: { week: 4, lv: "g3", from: 87, adv: 0 } }, 4, 6);
  ok("a week that crosses levels takes the rest of one and the start of the next", w2.items.map((x) => x.lv + ":" + x.num).join(",") === "g3:88,g3:89,g3:90,g4:1,g4:2,g4:3");
  const w3 = LAD.next(T, { lv: "g8", cur: { week: 9, lv: "g8", from: 84, adv: 6 } }, 10, 6);
  ok("at the very end: nothing more, end:true — it never wraps", w3.items.length === 0 && w3.end === true);
  const w4 = LAD.next(T, { lv: "g8", cur: { week: 9, lv: "g8", from: 84, adv: 6 } }, 9, 6);
  ok("the same week built again → the same puzzles", w4.items.length === 6 && w4.items[0].num === 85);
}

console.log("(d) the page");
const dates = { monday: "November 16", tuesday: "November 17", wednesday: "November 18", thursday: "November 19", friday: "November 20" };
const tasks = (kid) => Object.keys(dates).map((d, i) => ({ id: kid + i, who: kid, day: d, title: "📖 Reading " + i, time: "10:00 AM", mom: "none" }));
const mk = (kid, extra) => Object.assign({ weekData: { dates, tasks: tasks(kid) }, weekNum: 12, weekDates: "Nov 16–20, 2026", extraPages: {}, prevSummary: {}, pace: [], units: [], nbKidName: "Student", kidName: "Sam" }, extra || {});
const NOTEBOOKS = [["k1", {}, "the starter"], ["lucy", {}, "the 1st-grade one"], ["ellis", {}, "the 4th-grade one"], ["lincoln", {}, "the 6th-grade one"], ["julian", {}, "a Pre-K one"], ["k2", { notebookType: "g4" }, "🤖 4th grade (shared)"], ["k3", { notebookType: "lib12" }, "📚 1st–2nd grade"], ["k4", { notebookType: "lib78" }, "📚 7th–8th grade"]];
const week = (lv, from) => { const st = { on: true, lv, cur: { week: 12, lv, from, adv: 6 } }; return Object.assign(st, { ready: true, next: LAD.next(T, st, 12, 6) }); };
const all = (o) => (o.student || "") + "\n<<P>>\n" + (o.parent || "");
NOTEBOOKS.forEach(([kid, extra, name]) => {
  let base, off, on, err = "";
  try {
    base = HN.generate(kid, mk(kid, extra));
    off = HN.generate(kid, mk(kid, Object.assign({ ladders: { reasoning: { on: false, lv: "g2", ready: false, next: null } } }, extra)));
    on = HN.generate(kid, mk(kid, Object.assign({ ladders: { reasoning: week("g2", 12) } }, extra)));
  } catch (e) { err = e.message; }
  if (err) { ok(name + ": builds", false, err); return; }
  ok(name + ": off / saved but off → byte for byte what it was, no place to save", all(off) === all(base) && !off.reasoningLadderCursor);
  const sOn = on.student, pOn = on.parent;
  const pages = (sOn.match(/<div class="page"[^>]* data-rs="1"/g) || []).length, lastPage = sOn.lastIndexOf('<div class="page"');
  ok(name + ": on → one Thinking puzzles page, the last page of the child's copy", pages === 1 && /^<div class="page"[^>]* data-rs="1"/.test(sOn.slice(lastPage)) && sOn.indexOf("🧠 Thinking puzzles") > 0);
  ok(name + ": …everything before it is the notebook as built", sOn.replace(/<style>\n  \/\* NBREASON[\s\S]*?<\/style>\n/, "").replace(/\n\n<div class="page-label">Thinking puzzles[\s\S]*?\n<\/div>\n\n/, "") === base.student);
  ok(name + ": …the answers on one page at the end of the parent copy", (pOn.match(/Thinking puzzles — answers/g) || []).length === 1 && pOn.replace(/<style>\n  \/\* NBREASON[\s\S]*?<\/style>\n/, "").replace(/\n\n<div class="page-label">Teaching Companion — Thinking puzzles[\s\S]*?\n<\/div>\n\n/, "") === base.parent);
  ok(name + ": …and the place to save", on.reasoningLadderCursor && on.reasoningLadderCursor.lv === "g2" && on.reasoningLadderCursor.from === 12 && on.reasoningLadderCursor.adv === 6 && on.reasoningLadderCursor.week === 12);
});
{
  const w = week("g5", 30), on = HN.generate("k1", mk("k1", { ladders: { reasoning: w } }));
  const page = on.student.slice(on.student.indexOf('<div class="page-label">Thinking puzzles'));
  ok("the child's page carries no answer and no rule", w.next.items.every((x) => page.indexOf(x.item.rule) < 0) && !/rs-key|answers/.test(page));
  ok("the child's page numbers the six puzzles 1–6, with every choice lettered", (page.match(/<span class="rs-n">/g) || []).length === 6 && (page.match(/<span class="rs-l">/g) || []).length === 30);
  ok("the answer page lists all six with their letters", w.next.items.every((x, i) => on.parent.indexOf("<b>" + (i + 1) + ". " + x.item.ans + "</b>") > 0));
  ok("tablet: the page is an any-time page of the week, named", HN.generate("k1", mk("k1", { nbPageTags: true, ladders: { reasoning: w } })).student.indexOf('<div class="page" data-nb-day="week" data-nb-name="🧠 Thinking puzzles" data-rs="1">') > 0);
  const g1 = HN.generate("k1", mk("k1", { ladders: { reasoning: week("g1", 0) } })).student;
  ok("Levels 1–2: 'with a grown-up' and a Read aloud line under each puzzle", /with a grown-up/.test(g1) && (g1.match(/class="rs-say">Read aloud:/g) || []).length === 6);
  ok("from Level 3 the child reads it alone (no Read aloud lines)", !/class="rs-say"/.test(on.student));
  const end = HN.generate("k1", mk("k1", { ladders: { reasoning: Object.assign({ on: true, lv: "g8", ready: true }, { next: LAD.next(T, { lv: "g8", cur: { week: 11, lv: "g8", from: 84, adv: 6 } }, 12, 6) }) } }));
  ok("the ladder finished → nothing prints", end.student.indexOf('data-rs="1"') < 0 && !end.reasoningLadderCursor);
}

console.log("(e) every puzzle draws");
{
  const R = LAD.reasoning; let bad = [];
  T.order.forEach((lv) => T.levels[lv].items.forEach((it) => {
    const h = R.card({ item: it }, 1);
    if (/NaN|undefined|null/.test(h)) bad.push(it.id + " text");
    if ((h.match(/<span class="rs-l">/g) || []).length !== it.c.length) bad.push(it.id + " choices");
    if (it.bat === "N" && (h.match(/<svg /g) || []).length < it.c.length + 3) bad.push(it.id + " pictures");
  }));
  ok("all 720 puzzles draw, every choice lettered, every picture an SVG", bad.length === 0, bad.slice(0, 5));
  ok("a bad recipe draws an empty box, never a crash", /<svg/.test(R.fig(null, 40)) && /<svg/.test(R.fig({ s: "blob", n: 99, z: -1 }, 40)));
  const s = R.fig({ s: "square", f: "s", z: 2, n: 1, r: 0 }, 40) + R.fig({ s: "circle", f: "s", z: 2, n: 1, r: 0 }, 40);
  const ids = s.match(/id="([^"]+)"/g) || [];
  ok("striped fills: each picture its own pattern id (no clash on a page)", ids.length === 2 && ids[0] !== ids[1]);
}

console.log("(f) placement");
{
  const doc = LAD.placementDoc("reasoning", DATA, { lv: "g4", kidName: "Sam" });
  ok("reasoning: three parts (Level 3, 4, 5) of six puzzles + one answer page", (doc.match(/Puzzle check — Part \d/g) || []).length === 3 && /Level 3 · 3rd grade/.test(doc) && /Level 5 · 5th grade/.test(doc) && /Puzzle check — for the grown-up/.test(doc) && (doc.match(/<span class="rs-n">/g) || []).length === 18);
  ok("…the first level pairs with the two above it", (LAD.placementDoc("reasoning", DATA, { lv: "g1" }).match(/Puzzle check — Part \d/g) || []).length >= 2);
  const NUM = JSON.parse(rd("ladders/number_thinking.json"));
  const nb0 = SRC.slice(0, n0) + SRC.slice(n1 + "  // NBREASON_END\n".length).replace("    out = rsAppend(ctx, out);   // 🧠 NBREASON: the Thinking puzzles page (and its answers), when that ladder is on for this kid\n", "");
  const L0 = load(nb0).ladders;
  ok("the number ladder's placement is byte for byte what it was without NBREASON", L0.placementDoc("number", NUM, { lv: "g3", kidName: "Sam", shared: true }) === LAD.placementDoc("number", NUM, { lv: "g3", kidName: "Sam", shared: true }));
}

console.log("(g) the app side");
{
  const W = [];
  let mom = true, dry = false;
  const S = { a: { ladders: { reasoning: { on: true, cur: { week: 3, lv: "g2", from: 0, adv: 6, opt: false } } } }, b: {} };
  const env = { notebookSettings: S, db: { ref() { return {}; } } };
  const f = new Function("E", "W", "M", "D", "var notebookSettings=E.notebookSettings, db=E.db, loads=[];" +
    "function momHere(){return M();} function _dryRun(){return D();} function nbLadderSaved(k,kind){ return (((notebookSettings[k]||{}).ladders||{})[kind])||{}; }" +
    "function nbLadderWrite(k,kind,field,v){ W.push([k,kind,field,v]); return true; } function nbLadderLoad(kind){ loads.push(kind); return Promise.resolve({}); }" +
    "function nbLadderState(){ return {on:true,lv:'g2'}; } function nbLadderTrack(){ return null; } function nbLadderLib(){ return null; }\n" + IB +
    "\nreturn {persist:nbReasonPersist, ready:nbReasonReady, readyAll:nbReasonReadyAll, note:nbReasonNoteHtml, loads:loads};");
  const A = f(env, W, () => mom, () => dry);
  A.persist("a", { reasoningLadderCursor: { week: 3, lv: "g2", from: 0, adv: 6, opt: false } });
  ok("same place → nothing written", W.length === 0);
  A.persist("a", { reasoningLadderCursor: { week: 4, lv: "g2", from: 6, adv: 6, opt: false } });
  ok("a new place → one targeted write of reasoning/cur through nbLadderWrite", W.length === 1 && W[0][0] === "a" && W[0][1] === "reasoning" && W[0][2] === "cur" && W[0][3].week === 4);
  mom = false; A.persist("a", { reasoningLadderCursor: { week: 5, lv: "g2", from: 12, adv: 6, opt: false } });
  ok("not Mom → nothing", W.length === 1);
  mom = true; dry = true; A.persist("a", { reasoningLadderCursor: { week: 5, lv: "g2", from: 12, adv: 6, opt: false } });
  ok("?dryrun=1 → nothing", W.length === 1);
  dry = false; A.persist("a", {}); A.persist("a", null);
  ok("no place in the build → nothing", W.length === 1);
  (async () => {
    await A.ready("b");
    const none = A.loads.length;
    await A.ready("a");
    ok("the file loads before a build only when the ladder is on", none === 0 && A.loads.join() === "reasoning");
    ok("the card's line says what prints", /Thinking puzzles: prints one page a week/.test(A.note("a")) && /two each of words, numbers and pictures/.test(A.note("a")));
    console.log("\n" + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
  })();
}

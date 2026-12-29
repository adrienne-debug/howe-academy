// 🚪 NBLADSTART — a new 4th or 6th grader's ✏️ Language (spelling) questions start at grade level (walk as a new family 2026-12-26:
// a new 6th grader's first spelling question was "was / many / quik / they", a new 4th grader's "trak / chess / hand / lamp";
// her ask 2026-12-26: "lets get new families higher"). The 4th and 6th rungs of ladders/language.json are the two built-in daily
// banks in their own order, and those open with catch-up items. The rung now carries start = the first grade-level item; nothing
// is moved, dropped or renumbered, so a child already on the ladder keeps their place.
// Run: node test_nb_ladstart.js
//  (a) the marks: one NBLADSTART block in notebooks.js, no child's name in its code, it writes nothing; index.html has no trace
//  (b) the file: only 4th (61) and 6th (26) carry a start; every id still comes from its place; it is what the generator makes;
//      the two banks themselves still open with their own first items
//  (c) a new child: 4th starts at "swiming", 6th at "theif"; 3rd, 5th and 7th–8th at their first item; Word of the day unchanged
//  (d) climbing: the end of 3rd lands on 4th's start item, the end of 5th on 6th's; the week built again is the same; the week
//      after walks on; an earlier week never walks back into the catch-up items
//  (e) a child already on the ladder (a place saved before this): the same week is the same as the old engine at every place;
//      a child inside the catch-up items walks on through them in order; a week that already printed some of the next rung's
//      catch-up items goes on from there; a week that ended exactly at the rung's end hops
//  (f) with the block's data out (no start in the file) the engine is the old engine, for every ladder
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const FX = require("./test_fixtures/nb_ladstart_out.js");
const SRC = rd("notebooks.js"), IX = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const J = (x) => JSON.stringify(x);
const load = (src) => { const w = {}; (new Function("window", "document", src))(w, undefined); return w.HoweNotebooks.ladders; };
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah?|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const A = SRC.indexOf("  // NBLADSTART_START"), B = SRC.indexOf("  // NBLADSTART_END");
ok("one NBLADSTART block in notebooks.js, inside the ladder engine", A > 0 && B > A && SRC.split("// NBLADSTART_START").length === 2 && SRC.split("// NBLADSTART_END").length === 2 && A > SRC.indexOf("  // NBLADDER_START") && B < SRC.indexOf("  // NBLADDER_END"));
const BLK = SRC.slice(A, B);
ok("the block cites the walk, her words and the date", /2026-12-26/.test(BLK) && /lets get new families higher/.test(BLK) && /quik/.test(BLK));
ok("no child's or family's name in the block's code", !NAMES.test(code(BLK)), code(BLK).match(NAMES));
ok("the block writes nothing (no db, no document, no storage)", !/\bdb\b|document\.|localStorage|firebase/.test(code(BLK)));
ok("index.html has no trace of it (the engine is in notebooks.js)", IX.indexOf("NBLADSTART") < 0 && IX.indexOf("ladStartAt") < 0);
const OLDSRC = FX.nb(SRC);
ok("the fixture takes every trace out, and leaves a tree without it alone", OLDSRC.indexOf("NBLADSTART") < 0 && !/ladStartAt|ladStepHop|ladAfterHop|ladHops|\.hop\b/.test(OLDSRC) && FX.nb(OLDSRC) === OLDSRC);

console.log("(b) the file");
const GJ = require("./test_fixtures/testprep_out.js").lang(JSON.parse(rd("ladders/language.json"))) /* 📝 TESTPREP (2026-12-27, test_testprep.js): the 1st- and 2nd-grade Language rungs and the Test prep switch — taken out first */, WJ = JSON.parse(rd("ladders/word_of_day.json"));
ok("only 4th (61) and 6th (26) carry a start", J(GJ.order.map((k) => GJ.levels[k].start || 0)) === J([0, 61, 0, 26, 0]), GJ.order.map((k) => GJ.levels[k].start));
ok("Word of the day carries none", WJ.order.every((k) => !("start" in WJ.levels[k])));
ok("every id still comes from its place, 125 a rung (nothing moved, dropped or renumbered)", GJ.order.every((k) => { const ids = Object.keys(GJ.levels[k].items); return ids.length === 125 && ids.every((id, i) => id === k + "c" + String(i + 1).padStart(3, "0") && GJ.levels[k].items[id].o === i + 1 && GJ.levels[k].items[id].src === "c" + String(i + 1).padStart(3, "0")); }));
ok("the start items are the first grade-level ones (swiming, theif)", GJ.levels.g4.items.g4c061.c[3] === "swiming" && GJ.levels.g6.items.g6c026.c[1] === "theif");
ok("the catch-up items are still there, first in each rung (trak, quik)", GJ.levels.g4.items.g4c001.c[0] === "trak" && GJ.levels.g6.items.g6c001.c[2] === "quik");
{ let r = 0; try { cp.execFileSync(process.execPath, [path.join(__dirname, "tools", "gen_skill_ladders.js"), "--check"], { stdio: "pipe" }); } catch (e) { r = 1; }
  ok("both files are exactly what tools/gen_skill_ladders.js makes", r === 0); }
{ const eb = JSON.parse(rd("ellis_conv_bank.json")), lb = JSON.parse(rd("lincoln_conv_bank.json"));
  ok("the two banks themselves are as they were: 125 items, their own first items, no start", Object.keys(eb).length === 125 && Object.keys(lb).length === 125 && eb.c001.o === 1 && eb.c001.c[0] === "trak" && lb.c001.o === 1 && lb.c001.c[2] === "quik" && !("start" in eb) && !("start" in lb)); }

console.log("(c) a new child");
const L = load(SRC), OLD = load(OLDSRC);
const TG = L.track("language", GJ), TW = L.track("words", WJ), TG0 = OLD.track("language", GJ);
const ids = (r) => r.items.map((x) => x.id);
{
  const n4 = L.next(TG, { lv: "g4" }, 1, 5), n6 = L.next(TG, { lv: "g6" }, 1, 5);
  ok("4th grade: the first week is questions 61–65 (swiming first), not trak", J(ids(n4)) === J(["g4c061", "g4c062", "g4c063", "g4c064", "g4c065"]) && n4.items[0].item.c[3] === "swiming", ids(n4));
  ok("6th grade: the first week is questions 26–30 (theif first), not quik", J(ids(n6)) === J(["g6c026", "g6c027", "g6c028", "g6c029", "g6c030"]) && n6.items[0].item.c[1] === "theif", ids(n6));
  ok("the places to save: where the week started, marked hop", J(n4.cursor) === J({ week: 1, lv: "g4", from: 60, adv: 5, opt: false, hop: 1 }) && J(n6.cursor) === J({ week: 1, lv: "g6", from: 25, adv: 5, opt: false, hop: 1 }), [n4.cursor, n6.cursor]);
  const w4 = L.where(TG, { lv: "g4" }), w6 = L.where(TG, { lv: "g6" });
  ok("the card's up next says the same (61 of 125, 26 of 125), not started", w4.num === 61 && w4.of === 125 && w4.started === false && w6.num === 26 && w6.of === 125, [w4, w6]);
  ok("3rd, 5th and 7th–8th start at their first question, as before", ["g3", "g5", "g7"].every((lv) => { const a = L.next(TG, { lv: lv }, 1, 5), b = OLD.next(TG0, { lv: lv }, 1, 5); return J(ids(a)) === J(ids(b)) && a.items[0].num === 1 && L.where(TG, { lv: lv }).num === 1; }));
  ok("a 4th grader gets every question from the start item to the end, in order, then 5th from its first", (() => { let st = { lv: "g4" }, got = []; for (let wk = 1; wk <= 14; wk++) { const r = L.next(TG, st, wk, 5); got = got.concat(ids(r)); st = { lv: "g4", cur: r.cursor }; }
    const want = Object.keys(GJ.levels.g4.items).slice(60).concat(Object.keys(GJ.levels.g5.items).slice(0, 5)); return J(got) === J(want); })());
  ok("Word of the day: unchanged for every rung (same items, same place, no hop mark)", TW.order.every((lv) => J(L.next(TW, { lv: lv }, 3, 5)) === J(OLD.next(OLD.track("words", WJ), { lv: lv }, 3, 5))));
}

console.log("(d) climbing onto the rung");
{
  const c3 = L.next(TG, { lv: "g3", cur: { week: 10, lv: "g3", from: 118, adv: 5, opt: false, hop: 1 } }, 11, 5);
  ok("the end of 3rd lands on 4th's start item (124, 125, then 61, 62, 63)", J(c3.items.map((x) => x.lv + x.num)) === J(["g3124", "g3125", "g461", "g462", "g463"]), c3.items.map((x) => x.lv + x.num));
  ok("its place: where the week started, marked hop", J(c3.cursor) === J({ week: 11, lv: "g3", from: 123, adv: 5, opt: false, hop: 1 }), c3.cursor);
  const again = L.next(TG, { lv: "g3", cur: c3.cursor }, 11, 5);
  ok("the same week built again is the same", J(again) === J(c3));
  const nx = L.next(TG, { lv: "g3", cur: c3.cursor }, 12, 5);
  ok("the week after walks on (64–68)", J(nx.items.map((x) => x.lv + x.num)) === J(["g464", "g465", "g466", "g467", "g468"]) && L.where(TG, { lv: "g3", cur: c3.cursor }).num === 64, nx.items.map((x) => x.lv + x.num));
  const c5 = L.next(TG, { lv: "g5", cur: { week: 10, lv: "g5", from: 123, adv: 0 } }, 11, 5);
  ok("the end of 5th lands on 6th's start item (26, 27, 28)", J(c5.items.map((x) => x.lv + x.num)) === J(["g5124", "g5125", "g626", "g627", "g628"]));
  const c6 = L.next(TG, { lv: "g6", cur: { week: 10, lv: "g6", from: 123, adv: 0 } }, 11, 5);
  ok("the end of 6th into 7th–8th: its first question, as before", J(c6.items.map((x) => x.lv + x.num)) === J(["g6124", "g6125", "g71", "g72", "g73"]));
  const first = L.next(TG, { lv: "g4" }, 5, 5), back = L.next(TG, { lv: "g4", cur: first.cursor }, 3, 5);
  ok("an earlier week never walks back into the catch-up items", back.items[0].num === 61, back.items.map((x) => x.num));
  const back2 = L.next(TG, { lv: "g4", cur: { week: 5, lv: "g4", from: 70, adv: 5, opt: false, hop: 1 } }, 4, 5);
  ok("…and inside the grade-level items it walks back a week as before (66–70)", J(back2.items.map((x) => x.num)) === J([66, 67, 68, 69, 70]));
  const end = L.next(TG, { lv: "g7", cur: { week: 39, lv: "g7", from: 120, adv: 5, opt: false, hop: 1 } }, 40, 5);
  ok("past the last question: the end, no wrap", end.items.length === 0 && end.end === true);
}

console.log("(e) a child already on the ladder");
{
  let same = true, n = 0, walk = true;
  TG.order.forEach((lv) => [0, 3, 10, 24, 25, 40, 59, 60, 61, 100, 118, 120, 123].forEach((from) => [0, 3, 5].forEach((adv) => {
    const st = { on: true, lv: lv, opt: false, cur: { week: 16, lv: lv, from: from, adv: adv, opt: false } };
    n++; if (J(L.next(TG, st, 16, 5)) !== J(OLD.next(TG0, st, 16, 5))) same = false;
    if (from + adv < 120) { const a = L.next(TG, st, 17, 5), b = OLD.next(TG0, st, 17, 5); if (J(ids(a)) !== J(ids(b)) || J(L.where(TG, st).num) !== J(OLD.where(TG0, st).num)) walk = false; }
  })));
  ok("the week a place was saved for, built again: byte for byte the old engine at every place (" + n + ")", same);
  ok("the week after, inside a rung: the same questions as the old engine (a child in the catch-up items walks on through them)", walk);
  const mid = L.next(TG, { lv: "g4", cur: { week: 16, lv: "g4", from: 10, adv: 5, opt: false } }, 17, 5);
  ok("for example a 4th grader who did questions 11–15 gets 16–20 next", J(mid.items.map((x) => x.num)) === J([16, 17, 18, 19, 20]) && mid.items[0].lv === "g4");
  const at0 = L.next(TG, { lv: "g6", cur: { week: 16, lv: "g6", from: 0, adv: 5, opt: false } }, 17, 5);
  ok("…and a 6th grader who did 1–5 gets 6–10 next", J(at0.items.map((x) => x.num)) === J([6, 7, 8, 9, 10]));
  const strad = { lv: "g3", cur: { week: 16, lv: "g3", from: 123, adv: 5, opt: false } };
  const s17 = L.next(TG, strad, 17, 5);
  ok("a saved week that already printed 4th's questions 1–3 goes on at 4 (never a jump over questions the child was in)", J(s17.items.map((x) => x.lv + x.num)) === J(["g44", "g45", "g46", "g47", "g48"]), s17.items.map((x) => x.lv + x.num));
  const edge = L.next(TG, { lv: "g3", cur: { week: 16, lv: "g3", from: 120, adv: 5, opt: false } }, 17, 5);
  ok("a saved week that ended exactly at the end of 3rd: 4th opens at its start item", J(edge.items.map((x) => x.lv + x.num)) === J(["g461", "g462", "g463", "g464", "g465"]), edge.items.map((x) => x.lv + x.num));
  const lead = L.next(TG, { lv: "g4", cur: { week: 16, lv: "g4", from: 80, adv: 5, opt: false, lead: [{ lv: "g4", i: 2 }, { lv: "g4", i: 3 }] } }, 16, 5);
  ok("Mom's own pick (🎛 Advanced adjust) is kept as she set it, lead and all", J(lead.items.map((x) => x.num)) === J([3, 4, 81, 82, 83]));
}

console.log("(f) no start in the file → the old engine");
{
  const strip = (j) => { const c = JSON.parse(J(j)); Object.keys(c.levels).forEach((k) => { delete c.levels[k].start; }); return c; };
  const FILES = { reading: "read_and_answer", number: "number_thinking", reasoning: "reasoning", words: "word_of_day", language: "language" };
  let same = true, n = 0;
  Object.keys(FILES).forEach((k) => {
    const j = strip(require("./test_fixtures/read_steps_out.js").data(JSON.parse(rd("ladders/" + FILES[k] + ".json")))), t = L.track(k, j), t0 = OLD.track(k, j);
    if (!t || !t0) { same = false; return; }
    t.order.filter((x) => L.list(t, x, false).length).forEach((lv) => {
      [null, { week: 16, lv: lv, from: 0, adv: 5, opt: false }, { week: 16, lv: lv, from: 3, adv: 2, opt: false }].forEach((cur) => [14, 16, 17, 30].forEach((wk) => {
        const st = cur ? { on: true, lv: lv, opt: false, cur: cur } : { on: true, lv: lv, opt: false };
        n++; if (J(L.next(t, st, wk, L.perWeek[k])) !== J(OLD.next(t0, st, wk, OLD.perWeek[k])) || J(L.where(t, st)) !== J(OLD.where(t0, st))) same = false;
      }));
    });
  });
  ok("next and where are byte for byte the old engine for all five ladders (" + n + " places)", same);
  const real = ["reading", "number", "reasoning"].every((k) => { const j = require("./test_fixtures/read_steps_out.js").data(JSON.parse(rd("ladders/" + FILES[k] + ".json"))), t = L.track(k, j), t0 = OLD.track(k, j);
    return t.order.every((lv) => J(L.next(t, { lv: lv }, 2, L.perWeek[k])) === J(OLD.next(t0, { lv: lv }, 2, OLD.perWeek[k]))); });
  ok("Read and answer, Number thinking and Reasoning as they are today: unchanged, no hop mark", real);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

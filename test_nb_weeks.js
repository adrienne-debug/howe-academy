// 🖨 NBWEEKS — Print weeks… (phase 7 of the notebook master plan, 2026-12-11: "Print one week or the whole year"; Andrew's
// "go with all of it" 2026-12-15). Run: node test_nb_weeks.js
//  (a) the marks: one NBWEEKS block in index.html after Print days, and the one button line; it writes nothing (no set / update /
//      remove, only the Daily Grams page reads); no kid / family name; no 🔀; notebooks.js untouched
//  (b) dates: each week 7 days on (New Year included), Sunday never, a day off on the calendar left out, the first week as is
//  (c) carrying the places on: every ladder, Daily Grams, the sight words, the word banks and the Pre-K letters / numbers move
//      on exactly as they would after an ordinary print of the week before — week i+1 here = the build the app makes after
//      printing week i and saving its cursors
//  (d) one document: the first head, the styles the others add once, every page in order, the prong margin's sides counted again
//  (e) the whole run in a sandbox: N weeks, the first one = 🖨 Print's own build, nothing saved anywhere, the parent guides too
//  (f) the control chain takes it out of index.html (test_fixtures/nb_weeks_out.js)
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const IX = rd("index.html"), SRC = rd("notebooks.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 400) : "")); } };
const J = (x) => JSON.stringify(x);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sara|sarah|caleb|taylor|makenzie|kenzie|dewalt|burris|melanie|howe)\b/i;
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const count = (s, x) => s.split(x).length - 1;

// ── (a) the marks ──────────────────────────────────────────────────────────────────────────────────────────
console.log("(a) the marks");
const iS = "// NBWEEKS_START", iE = "// NBWEEKS_END\n", iA = IX.indexOf(iS), iB = IX.indexOf(iE);
ok("one NBWEEKS block, right after Print days", iA > 0 && iB > iA && count(IX, "NBWEEKS_START") === 1 && IX.slice(0, iA).endsWith("// NBPRINTDAYS_END\n"));
const BLK = IX.slice(iA, iB + iE.length);
const marked = (IX.slice(0, iA) + IX.slice(iB + iE.length)).split("\n").filter((l) => /NBWEEKS/.test(l));
ok("one marked line outside it: the 🖨 Print weeks… button under 🖨 Print days…", marked.length === 1 && /nbWkOpen\(/.test(marked[0]) && /\/\/ 🖨 NBWEEKS$/.test(marked[0]) && (() => { const ls = IX.split("\n"), w = ls.findIndex((l) => /\/\/ 🖨 NBWEEKS$/.test(l)); return w > 0 && /nbPdOpen\(/.test(ls[w - 1]) && /\/\/ 🖨 NBPRINTDAYS$/.test(ls[w - 1]); })());
ok("the block dates the plan and Andrew's word", /2026-12-11/.test(BLK) && /phase 7/.test(BLK) && /2026-12-15/.test(BLK));
ok("no kid or family name in the block's code", !NAMES.test(code(BLK)));
ok("it writes nothing: no set / update / transaction, no localStorage; its only Firebase use is reading Daily Grams pages", !/\.(set|update|transaction)\(/.test(code(BLK).replace(/\.setDate\(/g, "")) && !/HA_LS\.setItem|localStorage/.test(BLK) && J(code(BLK).match(/db\.ref\([^)]*\)\.\w+/g)) === J(['db.ref("notebookBookPages/"+c.book+"/"+kind+"/"+k).once']) && count(code(BLK), "db.ref(") === 1);
ok("it never calls the cursor savers", !/Persist|nbtPersistCursors|nbLadderWrite/.test(code(BLK)));
ok("no 🔀 in index.html; notebooks.js has no trace of it", IX.indexOf("\u{1F500}") < 0 && !/NBWEEKS|nbWk/.test(SRC));

// ── the sandbox: the block with the app pieces it uses ─────────────────────────────────────────────────────
const fnSrc = (name) => { const a = IX.indexOf("function " + name + "("); let i = IX.indexOf("{", a), d = 0; for (; i < IX.length; i++) { if (IX[i] === "{") d++; else if (IX[i] === "}") { d--; if (!d) break; } } return IX.slice(a, i + 1); };
const NOW = new Date("2026-12-15T12:00:00");
const nbPdIso = (l) => new Function(fnSrc("nbPdIso") + "\nreturn nbPdIso;")()(l, NOW);
const TYPES = { sam: "lib78", ben: "lib12" };
const win = { haNbTypeOf: (k) => TYPES[k] || "" };
(new Function("window", "document", SRC))(win, undefined);
const NB = win.HoweNotebooks, LAD = NB.ladders;
const READ = JSON.parse(rd("ladders/read_and_answer.json")), NUM = JSON.parse(rd("ladders/number_thinking.json")), RS = JSON.parse(rd("ladders/reasoning.json"));
const TRK = { reading: LAD.track("reading", READ), number: LAD.track("number", NUM), reasoning: LAD.track("reasoning", RS) };
const mkBox = (extra) => {
  const box = Object.assign({ window: win, console, Date, Math, JSON, Object, Array, String, parseInt, Promise, isNaN, setTimeout,
    nbPdIso: (l) => nbPdIso(l), esc: (s) => String(s), cap: (s) => s.charAt(0).toUpperCase() + s.slice(1), keepScroll: (sel, f) => f(),
    nbDgCfg: () => ({ on: false }), notebookBooks: {}, nbBookPageCache: {}, db: null }, extra || {});
  vm.createContext(box); vm.runInContext(BLK.replace(/\nconst /g, "\nvar ").replace(/\nlet /g, "\nvar "), box); return box;
};
const B = mkBox();

// ── (b) dates ─────────────────────────────────────────────────────────────────────────────────────────────
console.log("(b) the dates");
const D0 = { monday: "Dec 14", tuesday: "Dec 15", wednesday: "Dec 16", thursday: "Dec 17", friday: "Dec 18" };
ok("week 0 is the week as it is", J(B.nbWkDates(D0, 0, null, NOW)) === J(D0));
ok("week 1: seven days on", J(B.nbWkDates(D0, 1, null, NOW)) === J({ monday: "Dec 21", tuesday: "Dec 22", wednesday: "Dec 23", thursday: "Dec 24", friday: "Dec 25" }));
ok("week 3: over New Year, into January", J(B.nbWkDates(D0, 3, null, NOW)) === J({ monday: "Jan 4", tuesday: "Jan 5", wednesday: "Jan 6", thursday: "Jan 7", friday: "Jan 8" }));
ok("…and the iso date it checks is in the new year", B.nbWkIso("Dec 14", 3, NOW) === "2027-01-04");
const offs = []; const off = (iso) => { offs.push(iso); return iso === "2026-12-24" || iso === "2026-12-25"; };
ok("a day off on the calendar is left out (Christmas Eve and Day)", J(Object.keys(B.nbWkDates(D0, 1, off, NOW))) === J(["monday", "tuesday", "wednesday"]) && offs.length === 5);
ok("Sunday never; Saturday when the first week has one", J(Object.keys(B.nbWkDates(Object.assign({ saturday: "Dec 19", sunday: "Dec 20" }, D0), 2, null, NOW))) === J(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]));
ok("a label that isn't a date → that day isn't printed", J(B.nbWkDates({ monday: "someday", tuesday: "Dec 15" }, 1, null, NOW)) === J({ tuesday: "Dec 22" }));
ok("the week's range reads the moved dates", NB.weekDatesRange(B.nbWkDates(D0, 3, null, NOW)).indexOf("Jan") >= 0);

// ── (c) carrying the places on ────────────────────────────────────────────────────────────────────────────
console.log("(c) week i+1 = the build the app makes after printing week i");
const lad = (kind, st, wk) => { st = Object.assign({ on: true, lv: null, opt: false, cur: null, days: null, wf: null }, st || {}); return Object.assign({}, st, { ready: true, next: LAD.next(TRK[kind], st, wk, LAD.perWeek[kind]) }); };
const again = (k, st, wk) => LAD.next(TRK[k], st, wk, LAD.perWeek[k]);
const DG = { book: "dg7", title: "Daily Grams Grade 7", total: 180, cursor: { week: 16, day: 41, adv: 5 }, ansMeta: { 3: { first: 41, last: 60 } }, dayAns: {}, pages: { day: {}, ans: {} } };
const baseCtx = (kid, grade, extra) => Object.assign({ nbKidName: kid, kidName: kid.charAt(0).toUpperCase() + kid.slice(1), grade, weekNum: "week16", weekDates: "Dec 14–18, 2026",
  weekData: { dates: Object.assign({}, D0), tasks: [{ who: kid, day: "monday", title: "📖 Reading", time: "9:00 AM" }] }, extraPages: {}, dailyGrams: DG,
  ladders: { reading: lad("reading", { lv: kid === "sam" ? "g78" : "g2" }, 16), number: lad("number", { lv: kid === "sam" ? "g7" : "g2" }, 16), reasoning: lad("reasoning", { lv: "g3" }, 16) } }, extra || {});
const curOf = (o) => J([o.readingCursor, o.numberLadderCursor, o.reasoningLadderCursor, o.dailyGramsCursor, o.wordCursor]);
for (const [kid, grade] of [["sam", "7th Grade"], ["ben", "2nd Grade"]]) {
  const base = baseCtx(kid, grade, kid === "ben" ? { extraPages: { myWords: { on: true } } } : {});
  let ctx = base, out = null; const outs = [];
  for (let i = 0; i < 4; i++) {
    if (i) ctx = B.nbWkCtx(base, B.nbWkCarry(ctx, out, again, 16 + i), i, 16, B.nbWkDates(D0, i, null, NOW));
    out = NB.generate(kid, ctx); outs.push(out);
    if (i) {
      // what the app would do: save week i-1's cursors, then build week i from the saved places
      const p = outs[i - 1], saved = Object.assign({}, base, { weekNum: "week" + (16 + i), weekDates: ctx.weekDates, weekData: { dates: ctx.weekData.dates, tasks: [] }, prevSummary: null, prevStats: null, pace: null, juPicks: null,
        dailyGrams: Object.assign({}, DG, { cursor: p.dailyGramsCursor || DG.cursor }), wordCursor: p.wordCursor || base.wordCursor,
        ladders: { reading: lad("reading", { lv: base.ladders.reading.lv, cur: p.readingCursor }, 16 + i), number: lad("number", { lv: base.ladders.number.lv, cur: p.numberLadderCursor }, 16 + i), reasoning: lad("reasoning", { lv: "g3", cur: p.reasoningLadderCursor }, 16 + i) } });
      const w = NB.generate(kid, saved);
      const pid = (h) => h.replace(/rsp\d+/g, "rsp#");   // the Thinking puzzles' hatch patterns are numbered across the whole session (unique in a merged document), so the numbers differ by build order
      ok(kid + " week " + (16 + i) + ": byte for byte the build after printing week " + (15 + i) + " and saving its places", pid(w.student) === pid(out.student) && pid(w.parent) === pid(out.parent) && curOf(w) === curOf(out), [w.student.length, out.student.length]);
    }
  }
  const nums = outs.map((o) => o.numberLadderCursor), reads = outs.map((o) => o.readingCursor);
  ok(kid + ": Number thinking moves on every week", nums.every((c, i) => c && c.week === 16 + i && (i === 0 || c.from === nums[i - 1].from + nums[i - 1].adv || c.lv !== nums[i - 1].lv)), nums);
  ok(kid + ": Read and answer moves on every week", reads.every((c, i) => c && c.week === 16 + i && (i === 0 || c.from === reads[i - 1].from + reads[i - 1].adv || c.lv !== reads[i - 1].lv)), reads);
  ok(kid + ": Thinking puzzles move on every week", outs.every((o, i) => o.reasoningLadderCursor && o.reasoningLadderCursor.week === 16 + i));
  ok(kid + ": week 2's pages are not week 1's (new dates, new questions)", outs[1].student !== outs[0].student && outs[1].student.indexOf("Dec 21") >= 0 && outs[3].student.indexOf("Jan") >= 0);
  ok(kid + ": after the first week no card from the board prints", outs[0].student.indexOf("Reading</span>") >= 0 && outs.slice(1).every((o) => o.student.indexOf("Reading</span>") < 0));
  if (kid === "sam") ok("sam: Daily Grams moves on 5 days a week", outs.map((o) => o.dailyGramsCursor && o.dailyGramsCursor.day).join(",") === "41,46,51,56", outs.map((o) => o.dailyGramsCursor));
  if (kid === "ben") ok("ben: the sight words move on (a different word list each week)", outs.every((o) => o.wordCursor) && new Set(outs.map((o) => J(o.wordCursor))).size === 4, outs.map((o) => o.wordCursor));
}
const bank = B.nbWkCarry({ wordBank: { label: "x", cursor: { week: 1 } }, cogatBank: { cursor: null }, quantBank: null, convBank: { cursor: 1 }, letterCursor: { week: 1 }, numberCursor: null },
  { wordBankCursor: { week: 2 }, cogatBankCursor: { week: 2 }, quantBankCursor: { week: 2 }, letterCursor: { week: 2 }, numberCursor: { week: 2, from: 9 } }, null, 2);
ok("the word banks and the Pre-K letters / numbers carry on; a bank the kid doesn't have stays absent", J(bank.wordBank) === J({ label: "x", cursor: { week: 2 } }) && J(bank.cogatBank.cursor) === J({ week: 2 }) && bank.quantBank === null && J(bank.convBank) === J({ cursor: 1 }) && bank.letterCursor.week === 2 && bank.numberCursor.from === 9);
const offLad = B.nbWkCarry({ ladders: { number: { on: false, ready: true, next: "x" }, reading: { on: true, ready: false, next: null } } }, { numberLadderCursor: { week: 1 }, readingCursor: { week: 1 } }, () => "NEW", 2);
ok("a ladder that is off, or not loaded, is left as it is", offLad.ladders.number.next === "x" && offLad.ladders.reading.next === null);
const base0 = { weekNum: "week16", prevSummary: { a: 1 }, prevStats: {}, pace: [], juPicks: { x: 1 }, keep: 7 };
const c3 = B.nbWkCtx(base0, null, 3, 16, { monday: "Jan 4" });
ok("week i's context: its number, its dates, no board cards, no last-week numbers, no planner picks; the rest kept", c3.weekNum === "week19" && J(c3.weekData) === J({ dates: { monday: "Jan 4" }, tasks: [] }) && c3.prevSummary === null && c3.pace === null && c3.juPicks === null && c3.keep === 7 && base0.weekNum === "week16");

// ── (d) one document ──────────────────────────────────────────────────────────────────────────────────────
console.log("(d) one document");
const doc = (body, css) => '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<title>T</title>\n<style>' + css + '</style>\n</head>\n<body class="nb">\n' + body + '\n</body>\n</html>';
const m = B.nbWkMerge([doc('<div class="page pg-front">1</div><div class="page pg-back">2</div><div class="page pg-front">3</div>', "a{}"), doc('<div class="page pg-front">4</div>', "a{}"), doc('<div class="page pg-front">5</div><div class="page pg-back">6</div>', "b{}")]);
ok("one head, one body", count(m, "<head>") === 1 && count(m, "<body") === 1 && count(m, "</html>") === 1 && /<body class="nb">/.test(m));
ok("a style the later weeks add comes in once; one already there isn't doubled", count(m, "<style>a{}</style>") === 1 && count(m, "<style>b{}</style>") === 1);
ok("every page in order", J((m.match(/>(\d)<\/div>/g) || []).map((x) => x[1])) === J(["1", "2", "3", "4", "5", "6"]));
ok("the prong margin's sides alternate across the whole run", J(m.match(/pg-(front|back)/g)) === J(["pg-front", "pg-back", "pg-front", "pg-back", "pg-front", "pg-back"]));
ok("one document → itself, nothing → empty", B.nbWkMerge([doc("<div class=\"page\">x</div>", "")]).indexOf('<div class="page">x</div>') >= 0 && B.nbWkMerge([]) === "");
const real = B.nbWkMerge([NB.generate("sam", baseCtx("sam", "7th Grade")).student, NB.generate("sam", baseCtx("sam", "7th Grade", { weekNum: "week17" })).student]);
ok("two real weeks: twice the pages, one head, every hatch pattern id once", (real.match(/<pattern id="(rsp\d+)"/g) || []).length === new Set(real.match(/<pattern id="(rsp\d+)"/g) || []).size && count(real, '<div class="page"') === 2 * count(NB.generate("sam", baseCtx("sam", "7th Grade")).student, '<div class="page"') && count(real, "</head>") === 1);

// ── (e) the whole run ────────────────────────────────────────────────────────────────────────────────────
console.log("(e) the whole run in a sandbox");
(async () => {
  const opened = [], toasts = [], dbCalls = [];
  const E = mkBox({ nbTargetWk: () => "week16", haLoadNotebooksLib: async () => Object.assign({}, NB, { openHtml: (h, f) => { opened.push([f, h]); } }),
    nbDgPrefetch: async () => {}, nbLadReadReady: async () => "", nbLadReadNote: () => {}, gwShowToast: (s) => toasts.push(s), alert: (s) => toasts.push("ALERT " + s),
    haNbContext: (k) => baseCtx(k, "7th Grade"), smapIsKidOff: (k, iso) => iso === "2026-12-25", nbLadderLib: () => LAD, nbLadderTrack: (k) => TRK[k],
    db: { ref: (p) => { dbCalls.push(p); return { once: async () => ({ val: () => null }), set: () => dbCalls.push("SET " + p), update: () => dbCalls.push("UPDATE " + p), remove: () => dbCalls.push("REMOVE " + p) }; } },
    nbDgCfg: () => ({ on: true, book: "dg7", cursor: DG.cursor }), notebookBooks: { dg7: { days: 180, dayAns: {} } }, nbBookPageCache: {}, document: { getElementById: () => null, createElement: () => ({ style: {} }), body: { appendChild: () => {} } } });
  E.nbWkSel = { kid: "sam", wk: "week16", n: 4 };
  await E.nbWkPrint("student");
  ok("one document opened, named for the weeks", opened.length === 1 && opened[0][0] === "sam_week16-19_notebook.html");
  const one = NB.generate("sam", baseCtx("sam", "7th Grade")).student, all = opened[0][1];
  ok("it holds four weeks of pages", count(all, '<div class="page"') >= 4 * count(one, '<div class="page"') - 8 && /Dec 21/.test(all) && /Jan/.test(all));
  ok("the first week is exactly 🖨 Print's build", all.indexOf(one.slice(one.indexOf("<body"), one.indexOf("<body") + 3000).replace(/^<body[^>]*>/, "")) >= 0);
  ok("Christmas Day (a day off) has no daily page", all.indexOf("Friday — Daily page") >= 0 && !/Dec 25/.test(all.replace(/Dec 21–25|Dec 21 – 25/g, "")));
  ok("nothing written to Firebase (only the Daily Grams pages read)", dbCalls.every((p) => /^notebookBookPages\/dg7\/(day|ans)\/\d+$/.test(p)) && dbCalls.some((p) => /day\/46$/.test(p)), dbCalls.slice(0, 6));
  ok("a toast says where it is", toasts.some((t) => /4 weeks opened/.test(t)) && !toasts.some((t) => /^ALERT/.test(t) && !/notebook:/.test(t)), toasts);
  E.nbWkSel = { kid: "sam", wk: "week16", n: 2 }; await E.nbWkPrint("parent");
  ok("the parent guides: their own document", opened.length === 2 && opened[1][0] === "sam_week16-17_parent.html" && /Not for the child/.test(opened[1][1]) && count(opened[1][1], "</head>") === 1);
  E.nbWkSel = { kid: "sam", wk: "week15", n: 2 }; await E.nbWkPrint("student");
  ok("the week changed under the sheet → nothing built, a note", opened.length === 2 && toasts.some((t) => /The week changed/.test(t)));
  E.nbWkOpen("sam"); E.nbWkPick(36); const s36 = E.nbWkSel.n; E.nbWkPick(5);
  ok("the sheet offers 2, 4, 8, 12 and 36 weeks, nothing else", s36 === 36 && E.nbWkSel.n === 36 && J(E.NBWK_COUNTS) === J([2, 4, 8, 12, 36]));

  // ── (f) the control chain ───────────────────────────────────────────────────────────────────────────────
  console.log("(f) the control chain");
  const FX = require("./test_fixtures/nb_weeks_out.js"), CH = require("./test_fixtures/control_chain.js");
  const outIx = FX.out(IX);
  ok("the fixture takes the block and the button out of index.html", !/NBWEEKS|nbWk/.test(outIx) && FX.out(outIx) === outIx);
  ok("it is in the control chain (opted in by its own file)", CH.files().indexOf("nb_weeks_out.js") >= 0 && typeof FX.controlChain === "string");
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("THROW", e); process.exit(1); });

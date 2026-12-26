// ✂️ PAGETURNS part 5 — a page that is cut out keeps its blank back (found 2026-12-25: with pages a day on, every one of 288
// made-up weeks of the built-in 1st grade notebook had a paper doll on the back of a work page, or work on the back of a doll).
// Made-up data only. Run: node test_cut_sheets.js
//  (a) the marks: part 5 inside the PAGETURNS block; one guarded line in 🖨 Print days; the builder hands out cutSheets
//  (b) many weeks, pages a day on and off, paper / tablet copy / day-order print, doll and outfit, doll only, outfit only:
//      every cut-out is on a front, a blank page is behind it, nothing else is; no cut-out is lost or doubled
//  (c) a cut-out and its blank back take no day and no place, and are on no 📌 strip
//  (d) 🖨 Print days: with pages left out (and with the binding margin's sides on the pages) the sheet still holds
//  (e) pages a day off: the notebook is the builder's own, byte for byte; a notebook with no cut-out is never touched
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), HTML = rd("index.html");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");

console.log("(a) the marks");
const B0 = SRC.indexOf("  // PAGETURNS_START"), B1 = SRC.indexOf("  // PAGETURNS_END\n"), BLK = SRC.slice(B0, B1);
ok("part 5 is inside the one PAGETURNS block, dated, with the rule it keeps", BLK.split("  // PAGETURNS part 5 — ").length === 2 && /2026-12-25/.test(BLK.slice(BLK.indexOf("PAGETURNS part 5"))) && /on its OWN sheet with a blank back/.test(BLK));
ok("no DOM, no Firebase, no window, no storage", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage/i.test(code(BLK)));
ok("outside the block only the guarded hand-out names it", (SRC.slice(0, B0) + SRC.slice(B1)).split("\n").filter((l) => /ptCut|PT_CUT/.test(l)).length === 1 && /cutSheets: \(typeof ptCutSheets === "function"\) \? ptCutSheets : function \(h\) \{ return h; \}/.test(SRC));
{
  const lines = HTML.split("\n").filter((l) => /cutSheets/.test(l)), a = HTML.indexOf("// NBPRINTDAYS_START"), b = HTML.indexOf("// NBPRINTDAYS_END");
  ok("index.html: one guarded line, inside 🖨 Print days, after the pages are picked and before they are fitted", lines.length === 1 && /if\(typeof lib\.cutSheets==="function"\) f\.html=lib\.cutSheets\(f\.html\);/.test(lines[0]) && HTML.indexOf(lines[0]) > a && HTML.indexOf(lines[0]) < b &&
    HTML.indexOf(lines[0]) > HTML.indexOf("const f=nbPdFilterHtml(", a) && HTML.indexOf(lines[0]) < HTML.indexOf("nbFitBake(kid,f.html)", a));
  ok("the line writes nothing", !/db\.|\.set\(|\.update\(/.test(lines[0] || "x.set("));
  const FX = require("./test_fixtures/cut_sheet_out.js"), OUT = FX.out(HTML);
  ok("the fixture takes exactly that line out, and it is in the control chain", !/cutSheets|CUTSHEET/.test(OUT) && OUT.length === HTML.length - (lines[0].length + 1) && FX.out(OUT) === OUT && require("./test_fixtures/control_chain.js").files().indexOf("cut_sheet_out.js") >= 0);
}

const w = { haNbTypeOf: () => "" }; (new Function("window", "document", SRC))(w, undefined); const NB = w.HoweNotebooks;
const DATES = { monday: "January 11, 2027", tuesday: "January 12, 2027", wednesday: "January 13, 2027", thursday: "January 14, 2027", friday: "January 15, 2027" };
const DAYS = Object.keys(DATES);
const tasks = (kid) => [].concat.apply([], DAYS.map((d) => ["📓 Morning Notebook", "📖 Reading — Lesson 4", "🧮 Math — Lesson 12", "📓 Closing Notebook"].map((t, i) => ({ who: kid, day: d, title: t, time: (8 + i) + ":00 AM" }))));
const ROWS = [["Clock", "1:00", "1 o'clock"], ["Clock", "2:00", "2 o'clock"], ["Coins", "Penny", ""], ["Coins", "Nickel", ""], ["Music", "rhythm", "the pattern of long and short sounds in music"], ["Music", "music note", "a sign that tells you which sound to play"],
  ["Art Words", "Line", "A mark that goes from one place to another."], ["Story Words", "Who is a character?", "A person or animal in a story"], ["Measurements", "1 foot", "12 inches"], ["Vocabulary", "plenty", "As much as you need, or more."],
  ["Health and Safety", "What are the five food groups?", "Fruits, vegetables, grains, protein and dairy"], ["World History", "Stone Age", "What: tools of stone · Where: all over the world · When: long ago"], ["Sight Words", "about", ""], ["Shapes", "Line", ""]];
const ITEMS = ROWS.map((r, i) => ({ id: "c" + i, subject: r[0], prompt: r[1], answer: r[2], definition: r[2], status: i % 2 ? "introduction" : "mastered" }));
const PNG = "data:image/png;base64,iVBORw0KGgo=";
const ctxFor = (kid, extra) => Object.assign({ nbKidName: kid, kidName: "Sam", weekNum: "week18", weekDates: "Jan 11–15, 2027", weekData: { dates: Object.assign({}, DATES), tasks: tasks(kid) }, extraPages: {},
  masteryItems: ITEMS, calendarPath: { stage: 3 }, personal: { name: "Sam Carter" }, dolls: { doll: PNG, outfit: PNG } }, extra || {});
const labels = (h) => (h.match(/<div class="page-label">[^<]*/g) || []).map((x) => x.slice(24));
const pagesOf = (h) => { const out = [], re = /<div class="page(?: pg-(?:front|back))?"( data-nb-day="([^"]*)" data-nb-name="([^"]*)")?/g; let m; while ((m = re.exec(h))) out.push({ day: m[2] || "", name: m[3] || "" }); return out; };
// what is wrong with the cut-outs of one notebook ("" = nothing): by the page labels, which every build carries
const wrong = (h, want) => { const L = labels(h); let got = 0, why = "";
  L.forEach((l, i) => { const cut = /^Paper doll/.test(l), blank = /^Blank/.test(l);
    if (cut) { got++; if (i % 2) why += " cut-out on a back (page " + (i + 1) + ")"; if (!/^Blank/.test(L[i + 1] || "")) why += " \"" + (L[i + 1] || "nothing") + "\" behind a cut-out"; }
    if (blank && i % 2 === 0 && /^Paper doll/.test(L[i - 1] || "")) why += " blank on a front after a cut-out"; });
  if (got !== want) why += " " + got + " cut-outs, wanted " + want; return why; };

console.log("(b) many weeks");
{
  const SETS = [{ doll: PNG, outfit: PNG }, { doll: PNG }, { outfit: PNG }], WEEKS = ["week17", "week18", "week19", "week20", "week21", "week22"];
  let n = 0, on = 0, bad = [], moved = 0;
  [0, 2, 3, 4, 5, 6, 8].forEach((per) => WEEKS.forEach((wk) => [[false, false], [true, false], [true, true]].forEach((mode) => SETS.forEach((d) => {
    const o = NB.generate("lucy", ctxFor("lucy", { pageTurns: per ? { on: true, perDay: per } : null, weekNum: wk, nbPageTags: mode[0], nbDayOrder: mode[1], dolls: d }));
    n++; if (per) on++; const why = wrong(o.student, Object.keys(d).length);
    if (why) bad.push([per, wk, mode, Object.keys(d), why]);
    if (per && o.pageTurns && o.pageTurns.waiting.length) moved++;
  }))));
  ok(n + " notebooks (" + on + " with pages a day on, 2 to 8 a day; paper, tablet copy, day-order print): every cut-out on a front with a blank page behind it", bad.length === 0, bad.slice(0, 5));
  ok("pages waited their turn in many of those weeks, so the rule held while pages came out and moved", moved >= 50, moved);
  const o = NB.generate("lucy", ctxFor("lucy", { pageTurns: { on: true, perDay: 4 } })), L = labels(o.student);
  ok("the cut-outs are the last sheets of the notebook: doll, blank, outfit, blank", L.slice(-4).map((l) => l.slice(0, 5)).join("|") === "Paper|Blank|Paper|Blank", L.slice(-5));
  ok("the pages before them are an even number, with at most one blank page in front to make it so", (L.length - 4) % 2 === 0 && L.slice(0, -4).filter((l) => /^Blank/.test(l)).length <= 1);
  ok("the same week builds the same notebook twice", labels(NB.generate("lucy", ctxFor("lucy", { pageTurns: { on: true, perDay: 4 } })).student).join("|") === L.join("|"));
}

console.log("(c) no day, no place");
{
  [3, 4, 6].forEach((per) => {
    const o = NB.generate("lucy", ctxFor("lucy", { pageTurns: { on: true, perDay: per }, nbPageTags: true })), P = o.pageTurns, pg = pagesOf(o.student);
    const mine = pg.filter((p) => /^(Paper doll|Paper doll outfit|Blank page)$/.test(p.name));
    ok(per + " a day: the doll, the outfit and their blank pages have no day, are not placed and do not wait", mine.length >= 4 && mine.every((p) => p.day === "week") && !Object.keys(P.days).concat(P.waiting).some((n) => /^(Paper doll|Blank page)/.test(n)), [mine, P.days]);
    ok(per + " a day: no 📌 strip names them", !/Pages to do today:[^—]*(Paper doll|Blank page)/.test(o.student.replace(/<[^>]+>/g, "")));
  });
  const a = NB.generate("lucy", ctxFor("lucy", { pageTurns: { on: true, perDay: 4 }, nbPageTags: true })), b = NB.generate("lucy", ctxFor("lucy", { pageTurns: { on: true, perDay: 4 }, nbPageTags: true, dolls: null }));
  ok("the other pages get the same days with and without the dolls", JSON.stringify(a.pageTurns.days) === JSON.stringify(b.pageTurns.days) && JSON.stringify(a.pageTurns.waiting) === JSON.stringify(b.pageTurns.waiting));
}

console.log("(d) 🖨 Print days");
{
  ok("the builder hands out cutSheets", typeof NB.cutSheets === "function");
  const full = NB.generate("lucy", ctxFor("lucy", { pageTurns: { on: true, perDay: 4 }, nbPageTags: true, nbDayOrder: true })).student;
  const off = NB.generate("lucy", ctxFor("lucy", { pageTurns: null, nbPageTags: true })).student;
  // the app's filter, as text: keep the pages of the ticked days (and the any-day pages), drop the rest with their labels
  const keep = (h, days, week) => { const head = h.slice(0, h.indexOf('<div class="page-label">')), tail = h.slice(h.lastIndexOf("</body>")), body = h.slice(head.length, h.length - tail.length);
    return head + body.split(/(?=<div class="page-label">)/).filter((seg) => { const m = /data-nb-day="([^"]*)"/.exec(seg), ds = m ? m[1].split(" ") : []; return ds.some((d) => days.indexOf(d) >= 0) || (week && (ds.indexOf("week") >= 0 || ds.indexOf("last") >= 0)); }).join("") + tail; };
  const sides = (h) => { let n = 0; return h.replace(/<div class="page"/g, () => { n++; return '<div class="page ' + (n % 2 ? "pg-front" : "pg-back") + '"'; }); };
  let n = 0, bad = [], broken = 0;
  [full, off].forEach((src, si) => [[], ["monday"], ["tuesday"], ["monday", "tuesday"], ["wednesday", "friday"], ["monday", "tuesday", "wednesday"], DAYS.slice(1), DAYS].forEach((days) => [false, true].forEach((bind) => {
    let h = keep(src, days, true); if (bind) h = sides(h);
    if (wrong(h, 2)) broken++;
    const fixed = NB.cutSheets(h); n++;
    let why = wrong(fixed, 2);
    if (bind) { const cls = (fixed.match(/<div class="page pg-(front|back)"/g) || []).map((x) => (/front/.test(x) ? "f" : "b")); if (cls.length !== labels(fixed).length || cls.some((c, i) => c !== (i % 2 ? "b" : "f"))) why += " sides not counted again"; }
    const rest = (x) => labels(x).filter((l) => !/^(Paper doll|Blank)/.test(l)).join("|");
    if (rest(fixed) !== rest(h)) why += " another page moved or was lost";
    if (why) bad.push([si ? "off" : "on", days, bind, why]);
  })));
  ok(n + " prints of some of the days (pages a day on and off, with and without the binding margin's sides): the cut-out sheets hold, no other page moves", bad.length === 0, bad.slice(0, 5));
  ok("some of those prints had a cut-out on a back before the rule put it right", broken >= 4, broken);
  ok("a print with no cut-out in it comes back untouched", NB.cutSheets(keep(full, ["monday"], false)) === keep(full, ["monday"], false) && NB.cutSheets("") === "" && NB.cutSheets(null) === null);
  ok("a whole notebook that is already right comes back the same", NB.cutSheets(off) === off || wrong(NB.cutSheets(off), 2) === "");
}

console.log("(e) off, and notebooks with no cut-out");
{
  const OLD = (() => { const FX = require("./test_fixtures/page_turns_out.js"); const w2 = { haNbTypeOf: () => "" }; (new Function("window", "document", FX.nb(SRC)))(w2, undefined); return w2.HoweNotebooks; })();
  let same = true; [false, true].forEach((tab) => ["week18", "week19"].forEach((wk) => { const c = () => ctxFor("lucy", { weekNum: wk, nbPageTags: tab, pageTurns: null }); const a = NB.generate("lucy", c()), b = OLD.generate("lucy", c()); if (a.student !== b.student || a.parent !== b.parent) same = false; }));
  ok("pages a day off: Lucy's notebook with dolls is byte for byte the builder without the PAGETURNS block", same);
  ok("…and it was right all along", wrong(NB.generate("lucy", ctxFor("lucy", { pageTurns: null })).student, 2) === "");
  ["lincoln", "ellis", "julian"].forEach((kid) => { const o = NB.generate(kid, ctxFor(kid, { pageTurns: { on: true, perDay: 4 } })); ok(kid + ": no cut-out, no blank page added", !labels(o.student).some((l) => /^(Paper doll|Blank —)/.test(l))); });
  const noDoll = NB.generate("lucy", ctxFor("lucy", { pageTurns: { on: true, perDay: 4 }, dolls: null }));
  ok("Lucy's notebook in a week with no doll: nothing added", !labels(noDoll.student).some((l) => /^(Paper doll|Blank)/.test(l)));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

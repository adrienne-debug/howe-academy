// 🍕 NB_FRACTB — the Fractions and decimals page prints from a child's first Stage 3 cards (Adrienne 2026-12-26, "lets get the
// brand new families scores up on these": the walk as a new 3rd–4th grade family, trip-up 15 — a 3rd grader started on Stage 3,
// Writing fractions, got no Fractions and decimals page). Made-up kids only. Run: node test_frac_tb.js
//  (a) the marks: one NB_FRACTB block, right after NB_FRAC56; the fixture cuts exactly it; no DOM, no Firebase, no kid name;
//      index.html does not know about it
//  (b) a child with none of the four "top and bottom number" cards prints byte for byte what the tree without the block prints
//  (c) a new 3rd grader with only the first two Stage 3 cards: no page before, one page now, two boxes; the child's page never
//      prints what the card asks for; the grown-up's line is right for every fraction on the page
//  (d) every week has the page; a parked card or a look-alike in another deck gives none
//  (e) the kind takes its turn beside the others, and never crowds a page past three boxes
//  (f) a child who starts on ANY stage of the path, 1 to 10, has a page from the first two cards of that stage
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const rd = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const SRC = rd("notebooks.js"), HTML = rd("index.html"), FX = require("./test_fixtures/frac_tb_out.js"), BASE = FX.nb(SRC);
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const code = (s) => s.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n").replace(/\s\/\/ .*$/gm, "");
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("(a) the marks");
const END = "  // NB_FRACTB_END\n", B0 = SRC.indexOf("  // NB_FRACTB_START"), B1 = SRC.indexOf(END), PRE = "  // NB_FRAC56_END\n";
ok("one NB_FRACTB block, right after NB_FRAC56", B0 > 0 && B1 > B0 && SRC.split("NB_FRACTB_START").length === 2 && B0 === SRC.indexOf(PRE) + PRE.length);
const BLK = SRC.slice(B0, B1 + END.length), BC = code(BLK);
ok("the fixture cuts exactly the block; a tree without it is returned as it is", BASE === SRC.slice(0, B0) + SRC.slice(B1 + END.length) && FX.nb(BASE) === BASE && !/NB_FRACTB|FTB_|\bftb[A-Z]/.test(BASE));
ok("the block dates her words", /2026-12-26/.test(BLK) && /lets get\s+\/\/ the brand new families scores up on these|lets get the brand new families scores up on these/.test(BLK.replace(/\n\s*\/\/ /g, " ")));
ok("no DOM, no Firebase, no storage, no window in the block", !/db\.ref|firebase|document\.|getElementById|window\.|localStorage|\.set\(|\.update\(/i.test(BC));
ok("no kid or family name in the block's code", !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|zuri|sarah|caleb|taylor|makenzie|dewalt|burris|melanie|howe)\b/i.test(BC));
ok("the hook-up waits on what it wraps", /if \(typeof frnKind === "function" && typeof frnBox === "function" && typeof FRN_KINDS === "object"/.test(BLK));
ok("index.html does not know about it, and has no 🔀", !/NB_FRACTB|FTB_/.test(HTML) && HTML.indexOf("\u{1F500}") < 0 && BLK.indexOf("\u{1F500}") < 0);

// ── the path's own cards, from index.html (as test_frac_path.js boots it) ─────────────────────────────────────────────────
function boot(src) {
  const B = "// FRAC56_END\n", end = src.indexOf(B) + B.length;
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), end);
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  return new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return true; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS };`)(G, null);
}
const u = boot(HTML).STARTER_UNITS.fractions_path();
const cards = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const own = cards.filter(c => c.deck === "Fractions" || c.deck === "Decimals"), st = (n) => own.filter(c => c.stage === n);
const TB = ["What does the bottom number of a fraction tell?", "What does the top number of a fraction tell?", "What is the bottom number of a fraction called?", "What is the top number of a fraction called?"];
ok("the four word cards are the first four cards of Stage 3, Writing fractions, in the Fractions deck", JSON.stringify(st(3).slice(0, 4).map(c => c.name)) === JSON.stringify(TB) && st(3).slice(0, 4).every(c => c.deck === "Fractions"), st(3).slice(0, 4).map(c => c.name));
ok("no other card of the path is worded like them", own.filter(c => /number of a fraction/.test(c.name)).length === 4);

// ── the two trees ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const load = (s) => { const w = {}; (new Function("window", "document", s))(w, undefined); return w.HoweNotebooks; };
const NB = load(SRC), OLD = load(BASE);
const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
const L34 = { kidName: "Mia", grade: "3rd grade", notebookType: "lib34" }, L12 = { kidName: "Sam", grade: "2nd grade", notebookType: "lib12" }, L56 = { kidName: "Ty", grade: "5th grade", notebookType: "lib56" };
const C = (s, p, status) => ({ subject: s, prompt: p, status: status || "introduction" });
const gen = (N, kid, items, extra, wk) => { const g = N.generate(kid, ctx(kid, items, extra, wk)); return (g.student || "") + "\n<<P>>\n" + (g.parent || "") + "\n<<C>>\n" + (g.companion || g.teacher || ""); };
const page = (h) => { const i = h.indexOf('<div class="page-label">Fractions and Decimals'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
const boxesHtml = (pg) => pg.split('<div class="frn-box"').slice(1);
const boxes = (pg) => boxesHtml(pg).map(b => text(b.slice(b.indexOf(">") + 1)));
const guide = (h) => (/Fractions and decimals — only the kinds[^<]*/.exec(h) || [""])[0];
const isA = (b) => /each picture has its fraction beside it/.test(b), isB = (b) => /look at each fraction\. How many equal parts make the whole\?/.test(b);
const notTb = own.filter(c => TB.indexOf(c.name) < 0).map(c => C(c.deck, c.name, c.stage >= 8 ? "introduction" : "active"));
const WEEKS = ["week1", "week2", "week3", "week7", "week16", "week23", "week30", "week36"];

console.log("(b) a child with none of the four cards");
[["lucy", {}], ["zed", L12], ["zed", L34], ["zed", L56], ["lincoln", {}], ["ellis", {}], ["julian", {}]].forEach(([kid, ex]) => {
  const sets = [[], notTb.filter(c => /Fractions/.test(c.subject)).slice(0, 9), notTb, [C("Math Facts", TB[0]), C("Clock", TB[1]), C("Shapes", "Halves")]];
  ok(kid + (ex.notebookType ? " (" + ex.notebookType + ")" : "") + ": byte for byte as the tree without the block, with no card, some cards, every other card of the path, and look-alikes in other decks",
    sets.every(items => ["week3", "week16"].every(wk => gen(NB, kid, items, ex, wk) === gen(OLD, kid, items, ex, wk))));
});

console.log("(c) a new 3rd grader: the first two Stage 3 cards");
const first2 = [C("Fractions", TB[0]), C("Fractions", TB[1])];
{ const n = gen(NB, "zed", first2, L34), o = gen(OLD, "zed", first2, L34), pg = page(n.split("<<P>>")[0]), bx = boxes(pg);
  ok("before: no Fractions and decimals page; now: one", page(o.split("<<P>>")[0]) === "" && pg && n.split("<<P>>")[0].split('<div class="page-label">Fractions and Decimals').length === 2);
  ok("two boxes: the picture box, then the numbers box, each from the Fractions drill", bx.length === 2 && isA(bx[0]) && isB(bx[1]) && bx.every(b => /^🍕 From my Fractions drill — /.test(b)), bx);
  ok("the child's page never prints what the cards ask for (which number is which, or its name)", !/\b(bottom|top|denominator|numerator)\b/i.test(text(pg)), text(pg).slice(0, 300));
  ok("each box has three things to do, with a drawing or a written fraction in each", boxesHtml(pg).every(b => b.split('class="frn-cell"').length === 4) && boxesHtml(pg)[0].split("<svg").length === 4 && pg.indexOf("NaN") < 0 && pg.indexOf("undefined") < 0);
  ok("the page is the only thing added to the child's book", n.split("<<P>>")[0].length > o.split("<<P>>")[0].length && n.split("<<P>>")[0].replace(pg, "").split("Fractions and Decimals").length === o.split("<<P>>")[0].split("Fractions and Decimals").length);
  const gl = guide(n.split("<<P>>")[1]), a = gl.match(/(\d+)\/(\d+): ring the (\d+) \(bottom\), underline the (\d+) \(top\)/g) || [], b = gl.match(/(\d+)\/(\d+): (\d+) equal parts, (\d+) counted/g) || [];
  const right = (s, re) => { const m = re.exec(s); return m && +m[2] === +m[3] && +m[1] === +m[4] && +m[1] >= 1 && +m[1] < +m[2] && [2, 3, 4, 6, 8].indexOf(+m[2]) >= 0; };
  ok("the grown-up's line: three right answers for each box, in halves, thirds, fourths, sixths or eighths", a.length === 3 && b.length === 3 && a.every(s => right(s, /(\d+)\/(\d+): ring the (\d+) \(bottom\), underline the (\d+) \(top\)/)) && b.every(s => right(s, /(\d+)\/(\d+): (\d+) equal parts, (\d+) counted/)), gl);
  ok("old tree's guide has no Fractions line; the new one has one", guide(o.split("<<P>>")[1]) === "" && gl !== "");
}
{ const n = gen(NB, "lucy", first2, {}), pg = page(n); ok("Lucy's notebook draws the same two boxes for a child with those cards", boxes(pg).length === 2 && isA(boxes(pg)[0]) && isB(boxes(pg)[1])); }

console.log("(d) every week; parked; look-alikes");
ok("eight weeks: the page is there every week, with the same two boxes", WEEKS.every(wk => { const bx = boxes(page(gen(NB, "zed", first2, L34, wk).split("<<P>>")[0])); return bx.length === 2 && isA(bx[0]) && isB(bx[1]); }));
ok("the numbers change from week to week", new Set(WEEKS.map(wk => guide(gen(NB, "zed", first2, L34, wk).split("<<P>>")[1]))).size >= 4);
ok("a reprint of the same week is the same page", gen(NB, "zed", first2, L34, "week7") === gen(NB, "zed", first2, L34, "week7"));
ok("parked cards give no page", page(gen(NB, "zed", [C("Fractions", TB[0], "parked"), C("Fractions", TB[2], "parked")], L34)) === "");
ok("the same words in another deck give no page", page(gen(NB, "zed", [C("Math Facts", TB[0]), C("Decimals", TB[1])], L34)) === "");
ok("one of the name cards alone gives the page too", boxes(page(gen(NB, "zed", [C("Fractions", TB[3])], L34).split("<<P>>")[0])).length === 2);

console.log("(e) beside the other kinds");
{ const all3 = st(3).map(c => C("Fractions", c.name)), bx = WEEKS.map(wk => boxes(page(gen(NB, "zed", all3, L34, wk).split("<<P>>")[0])));
  ok("all of Stage 3 being learned: three boxes, writing fractions first, then the top-and-bottom box", bx.every(b => b.length === 3 && /write the fraction that is colored/.test(b[0]) && isA(b[1])), bx[0]);
  const known = own.filter(c => c.stage <= 6).map(c => C(c.deck, c.name, "active")), bk = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(n => "week" + n).map(wk => boxes(page(gen(NB, "zed", known, L34, wk).split("<<P>>")[0])));
  ok("learned long ago: never more than three boxes, and the kind takes a turn in some weeks, not all", bk.every(b => b.length === 3) && bk.some(b => b.some(x => isA(x) || isB(x))) && bk.some(b => !b.some(x => isA(x) || isB(x))));
  const up = known.concat(own.filter(c => c.stage === 12).map(c => C(c.deck, c.name)));
  ok("a 5th grader on Stage 12 still gets three boxes, the Stage 12 kind first", WEEKS.every(wk => { const b = boxes(page(gen(NB, "zed", up, L56, wk).split("<<P>>")[0])); return b.length === 3 && !isA(b[0]) && !isB(b[0]); }));
}

console.log("(f) a start on any stage");
ok("Stages 1 to 10: the first two cards of the stage's own deck give a page", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every(n => page(gen(NB, "zed", st(n).slice(0, 2).map(c => C(c.deck, c.name)), L34).split("<<P>>")[0]) !== ""),
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(n => page(gen(NB, "zed", st(n).slice(0, 2).map(c => C(c.deck, c.name)), L34).split("<<P>>")[0]) === ""));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

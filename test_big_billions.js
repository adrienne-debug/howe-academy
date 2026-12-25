// 🔢 BIGBILLIONS — Stage 19, Millions and billions, of the Bigger Adding & Subtracting Path (Adrienne 2026-12-25, "Build all five
// pieces", on the check of the all-grade units for 5th–6th holes: the path "ends at a million; no billions card anywhere").
// Run: node test_big_billions.js
//   1. the marks: one block inside BIGNUMS; the fixture takes it out of index.html and notebooks.js
//   2. the record: the same unit, stages 1 to 18 and every card of theirs as they were, then Stage 19; every back worked out HERE
//   3. REPLAY — a family that already has the path: ＋ Add the new stages adds the stage and writes no child's list
//   4. the notebook: the Big numbers page asks in millions and billions only for a child with those cards; the answers in the
//      guide are worked out here; a child without them prints exactly as before; the page fits its sheet
// Names in here are made up.
"use strict";
const fs = require("fs"), path = require("path");
const FX = require("./test_fixtures/big_billions_out.js");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), OLDHTML = FX.out(HTML);
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
// ── this test's own arithmetic (BigInt, so nothing here leans on the app's helpers) ──
const num = (s) => { s = String(s).replace(/,/g, ""); return /^\d+$/.test(s) ? Number(BigInt(s)) : NaN; };
const fmt = (n) => { let s = String(n), o = ""; while (s.length > 3) { o = "," + s.slice(-3) + o; s = s.slice(0, -3); } return s + o; };
const roundTo = (n, p) => { const r = n % p; return r * 2 >= p ? n - r + p : n - r; };
// every Stage 19 card, written out by hand: name → back
const HAND = {
  "10 millions": "10,000,000", "10 ten-millions": "100,000,000", "10 hundred-millions": "1,000,000,000", "How many millions make a billion?": "1,000 millions",
  "How many zeros does one million have?": "6 zeros", "How many zeros does one billion have?": "9 zeros", "The 4 in 4,000,000 is how many times the 4 in 4,000?": "1,000 times",
  "3,472,081: what is the 3 worth?": "3,000,000", "58,206,914: what is the 5 worth?": "50,000,000", "61,385,207: what is the 1 worth?": "1,000,000",
  "724,906,315: what is the 7 worth?": "700,000,000", "905,418,362: what is the 9 worth?": "900,000,000", "2,640,157,389: what is the 2 worth?": "2,000,000,000",
  "4,000,000 + 300,000": "4,300,000", "20,000,000 + 5,000,000 + 60,000": "25,060,000", "700,000,000 + 8,000,000 + 400": "708,000,400", "3,000,000,000 + 500,000": "3,000,500,000",
  "Write it in digits: three million five hundred thousand": "3,500,000", "Write it in digits: seven million two hundred fifty thousand": "7,250,000",
  "Write it in digits: forty-two million": "42,000,000", "Write it in digits: six hundred eight million three hundred thousand": "608,300,000",
  "Write it in digits: one billion": "1,000,000,000", "Write it in digits: two billion three hundred million": "2,300,000,000",
  "3,472,081 or 3,427,081: which is bigger?": "3,472,081", "9,999,999 or 10,000,001: which is smaller?": "9,999,999", "58,206,914 or 5,820,691: which is bigger?": "58,206,914",
  "724,906,315 or 742,906,315: which is smaller?": "724,906,315", "999,999,999 or 1,000,000,000: which is bigger?": "1,000,000,000", "2,640,157,389 or 2,604,157,389: which is smaller?": "2,604,157,389",
  "Round 3,472,081 to the nearest 1,000,000": "3,000,000", "Round 7,500,000 to the nearest 1,000,000": "8,000,000", "Round 58,206,914 to the nearest 1,000,000": "58,000,000",
  "Round 24,499,999 to the nearest 1,000,000": "24,000,000", "Round 724,906,315 to the nearest 100,000,000": "700,000,000", "Round 2,640,157,389 to the nearest 1,000,000,000": "3,000,000,000"
};
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = (n) => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; }
    let masteryKid="kida"; const MAST_BANK_MAP={}; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, suPlan, suPending, _ustCards, bbWords: (typeof bbWords==="function") ? bbWords : null };`)(G, db);
  w.G = G; return w;
}

(async () => {
  console.log("\n1. the marks");
  const A = "// BIGBILLIONS_START", B = "// BIGBILLIONS_END\n", blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
  const code = blk.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
  ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// BIGNUMS_START") && HTML.indexOf(B) + B.length === HTML.indexOf("// BIGNUMS_END\n"), "one BIGBILLIONS block, inside BIGNUMS, just above its end");
  ok(/2026-12-25/.test(blk) && /Build all five pieces/.test(blk) && !/db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS|document\./i.test(code) && HTML.indexOf("\u{1F500}") < 0, "dated with her words; nothing in the block writes; no 🔀");
  ok(HTML.length - OLDHTML.length === blk.length && OLDHTML === HTML.replace(blk, "") && !/BIGBILLIONS|bbRecord|BB_STAGE/.test(OLDHTML) && FX.out(OLDHTML) === OLDHTML, "the block is the whole change to index.html; the fixture takes it out and leaves a tree without it alone");
  ok(OLDNB !== NBSRC && !/BIGBILLIONS/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && NBSRC.indexOf("BIGBILLIONS") > NBSRC.indexOf("  // NB_BIGNUMS_START") && NBSRC.lastIndexOf("BIGBILLIONS") < NBSRC.indexOf("  // NB_BIGNUMS_END"), "notebooks.js: every BIGBILLIONS line is inside NB_BIGNUMS; the fixture takes them out");
  ok(require("./test_fixtures/big_numbers_out.js").out(HTML).indexOf("BIGBILLIONS") < 0, "big_numbers_out.js takes this block out with its own");
  { const cc = require("./test_fixtures/control_chain.js"), cf = cc.files ? cc.files() : [];
    ok(cf.indexOf("big_billions_out.js") >= 0 && cf.indexOf("big_billions_out.js") < cf.indexOf("big_numbers_out.js"), "control_chain.js finds the fixture, before the Big Numbers one"); }

  console.log("\n2. the record");
  const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.addsub_path(), u0 = old.STARTER_UNITS.addsub_path();
  const flat = (r) => [].concat(...r.decks.map((d) => d.cards.map((c) => Object.assign({ deck: d.key }, c))));
  const cards = flat(u), cards0 = flat(u0), s19 = cards.filter((c) => c.stage === 19);
  ok(u.id === "addsub_path" && u.starter === "addsub_path" && u.title === u0.title && u.starterVer === 3 && u0.starterVer === 2, "the same unit (not a new one): version 2 → 3");
  ok(u.desc.indexOf(u0.desc) === 0 && /millions and billions/.test(u.desc), "its description keeps the old words and names millions and billions");
  ok(J(u.stages.slice(0, 18)) === J(u0.stages) && u.stages.length === 19 && J(u.stages[18]) === J({ n: 19, label: "Millions and billions", weeklyFrom: 0 }), "stages 1 to 18 exactly as they were, then Stage 19 · Millions and billions");
  ok(J(cards.filter((c) => c.stage !== 19)) === J(cards0) && J(u.decks.map((d) => [d.key, d.mode, d.introCap, d.groupBy])) === J(u0.decks.map((d) => [d.key, d.mode, d.introCap, d.groupBy])), "every card of stages 1 to 18 keeps its deck, name, back, family, stage and order; no deck is added or changed");
  ok(s19.length === 35 && s19.every((c) => c.deck === "Place Value") && J(s19.map((c) => c.order)) === J(s19.map((c, i) => cards0.length + 1 + i)), "35 new cards, all in the Place Value deck, ordered after every card the path had", s19.length);
  ok(new Set(cards.map((c) => c.deck + "\u0001" + c.name)).size === cards.length && s19.every((c) => !/[.#$\[\]\/]/.test(c.name)), "no name is used twice in a deck; no new name has a character a saved key can't hold");
  { const bad = s19.filter((c) => HAND[c.name] !== c.def), miss = Object.keys(HAND).filter((n) => !s19.some((c) => c.name === n));
    ok(!bad.length && !miss.length && Object.keys(HAND).length === 35, "every back is the answer written out by hand in this test", bad.map((c) => c.name + " → " + c.def).concat(miss)); }
  { const bad = s19.filter((c) => { let m;
      if ((m = /^([\d,]+): what is the (\d) worth\?$/.exec(c.name))) { const d = m[1].replace(/,/g, ""), i = d.indexOf(m[2]); return d.lastIndexOf(m[2]) !== i || c.def !== fmt(m[2] + "0".repeat(d.length - 1 - i)); }
      if ((m = /^([\d,]+) or ([\d,]+): which is (bigger|smaller)\?$/.exec(c.name))) { const a = num(m[1]), b = num(m[2]); return a === b || c.def !== fmt(m[3] === "bigger" ? Math.max(a, b) : Math.min(a, b)); }
      if ((m = /^Round ([\d,]+) to the nearest ([\d,]+)$/.exec(c.name))) return c.def !== fmt(roundTo(num(m[1]), num(m[2])));
      if (/^[\d,]+( \+ [\d,]+)+$/.test(c.name)) return c.def !== fmt(c.name.split(" + ").map(num).reduce((a, b) => a + b, 0));
      return false; });
    ok(!bad.length, "…and the digit values, comparisons, roundings and expanded forms also agree with this test's own arithmetic (a digit asked about is in its number once)", bad.map((c) => c.name)); }
  ok(J([...new Set(s19.map((c) => c.family))]) === J(["Millions and billions", "What a digit is worth, millions and billions", "Expanded form, millions and billions", "Number words, millions and billions", "Bigger or smaller, millions and billions", "Round to the nearest million and more"]), "six sets, in learning order");
  ok(s19.some((c) => num(c.def) >= 1e9) && s19.every((c) => isNaN(num(c.def)) || num(c.def) >= 1e6), "the numbers run from a million into the billions");
  ok(w.bbWords(999999) === "nine hundred ninety-nine thousand nine hundred ninety-nine" && w.bbWords(1000000) === "one million" && w.bbWords(1000001) === "one million one" && w.bbWords(12034056078) === "twelve billion thirty-four million fifty-six thousand seventy-eight" && w.bbWords(0) === "" && w.bbWords(1e12) === "" && w.bbWords(2.5) === "", "number words: thousands as before, then millions and billions; nothing for zero, a trillion or a part of a number");
  ok(w._ustCards(u, 19).length === 35 && w._ustCards(u, 18).length === old._ustCards(u0, 18).length, "the Units tab finds Stage 19's cards; Stage 18's are the ones before");
  ok(J(w.STARTER_HOWTO) === J(old.STARTER_HOWTO), "no How-to changes");

  console.log("\n3. REPLAY — a family that already has the path");
  { const W = boot(HTML), copy = JSON.parse(J(u0)); copy.addedTs = 1; copy.enrolled = { kida: true, kidb: true }; copy.kidStage = { kida: { stage: 18, ts: 1 }, kidb: { stage: 3, ts: 1 } };
    copy.decks[2].cards[0].def = "one hundred";   // Mom changed a back
    W.G.unitStudies.addsub_path = copy;
    const mine = (st) => cards0.filter((c) => c.stage <= st).map((c) => ({ cat: c.deck, name: c.name }));
    W.G.masteryData.kida_custom_items = mine(18); W.G.masteryData.kidb_custom_items = mine(3);
    W.G.masteryData.kida = cards0.filter((c) => c.stage === 16).slice(0, 5).map((c) => ({ subject: c.deck, prompt: c.name, status: "active" }));
    const cb = J(copy), kb = J(W.G.masteryData), pend = W.suPending(copy), P = W.suPlan("addsub_path", 7);
    ok(pend && pend.cards === 35 && pend.stages === 1, "＋ Add the new stages shows on a copy made before today: 35 cards, 1 stage", pend);
    ok(P.ok && P.sum.from === 2 && P.sum.to === 3 && P.sum.cards === 35 && J(P.sum.stages.map((s) => s.n)) === J([19]), "the plan: version 2 → 3, Stage 19, 35 cards", P.why || P.sum);
    ok(P.writes.every((x) => /^unitStudies\/addsub_path\/(decks\/2\/cards\/\d+|stages\/18|starterVer)$/.test(x.path)) && P.writes.length === 37, "it writes the 35 cards, the stage and the version on the unit — nothing else", P.writes.map((x) => x.path).filter((p) => !/^unitStudies\/addsub_path\/(decks\/2\/cards\/\d+|stages\/18|starterVer)$/.test(p)));
    ok(!P.writes.some((x) => /^mastery\//.test(x.path)) && P.sum.kids.every((k) => !Object.keys(k.added).length) && J(P.sum.kids.map((k) => [k.kid, k.later["Place Value"]])) === J([["kida", 35], ["kidb", 35]]), "no child's list is written: both children get the cards later, when they reach Stage 19");
    ok(J(W.G.masteryData) === kb && J(copy) === cb && P.sum.backsMine === 1, "making the plan changes nothing; Mom's own back stays and the plan says so");
    ok(W.suPending(JSON.parse(J(u))) === null, "a copy added today is current: no row"); }

  console.log("\n4. the notebook");
  const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const defs = {}; cards.forEach((c) => { defs[c.name] = c.def; });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, letterSounds: defs }, extra || {});
  const pageOf = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const page = (h) => pageOf(h, "Big Numbers");
  const asks = (pg) => [...pg.matchAll(/class="bn-ask" data-k="([a-z]+)" style="([^"]*)"[^>]*>(.*?)<\/div>\n/g)].map((m) => ({ k: m[1], row: /grid-column:1 \/ -1/.test(m[2]), t: m[3].replace(/<span style="display:inline-block;width:30px[^>]*><\/span>/g, " (ring) ").replace(/<span style="display:inline-block[^>]*><\/span>/g, " ___ ").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim() }));
  const held = (from, upTo, learnN) => { const cs = cards.filter((c) => c.stage <= upTo && c.stage >= from); return cs.map((c, i) => ({ subject: c.deck, prompt: c.name, status: i >= cs.length - learnN ? "introduction" : "active" })); };
  const LIB5 = { kidName: "Remy", grade: "5th grade", notebookType: "lib56" }, LIB4 = { kidName: "Mak", grade: "4th grade", notebookType: "lib34" };
  const nums = (t) => (t.replace(/^\d+\. /, "").match(/[\d,]*\d/g) || []).map(num);
  const guideOf = (g) => g.parent.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const answer = (x) => { let m;   // this test's own answer for an ask, as the guide prints it
    if ((m = /^\d+\. ([\d,]+) \(ring\) ([\d,]+)$/.exec(x.t))) return m[1] + (num(m[1]) < num(m[2]) ? " < " : " > ") + m[2];
    if ((m = /^\d+\. Round ([\d,]+) to the nearest ([\d,]+): ___$/.exec(x.t))) return fmt(roundTo(num(m[1]), num(m[2])));
    if ((m = /^\d+\. In ([\d,]+), the (\d) is worth ___$/.exec(x.t))) { const d = m[1].replace(/,/g, ""), i = d.indexOf(m[2]); return d.lastIndexOf(m[2]) === i ? fmt(m[2] + "0".repeat(d.length - 1 - i)) : null; }
    if ((m = /^\d+\. ([\d,]+) = ___$/.exec(x.t))) { const d = m[1].replace(/,/g, ""); return d.split("").map((c, i) => (c === "0" ? "" : fmt(c + "0".repeat(d.length - 1 - i)))).filter(Boolean).join(" + "); }
    if ((m = /^\d+\. (.+): ___$/.exec(x.t))) return HAND["Write it in digits: " + m[1]] || null;
    return null; };
  for (const [label, kid, ex] of [["the 5th–6th library notebook", "zed", LIB5], ["the 3rd–4th library notebook", "zed", LIB4], ["Lucy's notebook", "lucy", {}]]) {
    const all = []; let badAns = [], badNum = [], kinds = new Set(), wideOk = true, n = 0;
    for (const wk of ["week3", "week16", "week17", "week29"]) {
      const g = NB.generate(kid, ctx(kid, held(19, 19, 3), ex, wk)), pg = page(g.student), q = asks(pg), gk = guideOf(g), txt = pg.replace(/<[^>]+>/g, " ");
      if (!pg || !q.length) { badAns.push(wk + ": no page"); continue; }
      q.forEach((x, i) => { n++; kinds.add(x.k); const a = answer(x);
        if (a == null || gk.indexOf((i + 1) + ". " + a) < 0) badAns.push(wk + " " + x.t + " → " + a);
        if (x.k !== "words" && !nums(x.t).some((v) => v >= 1e6)) badNum.push(x.t);
        if (nums(x.t).some((v) => !(v < 1e10))) badNum.push(x.t);
        if ((x.k === "rnd" || x.k === "val" || x.k === "exp") && !x.row) wideOk = false;
        if (x.k === "exp" && a && a.split(" + ").length > 3) badNum.push("too many parts: " + x.t);
        if ((x.k === "rnd" || x.k === "val") && a && a.length > 1 && txt.indexOf(" " + a + " ") >= 0) badAns.push("answer on the child's page: " + x.t); });
      all.push(pg);
    }
    ok(all.length === 4 && n >= 24, label + ": a child on Stage 19 gets a Big Numbers page every week with six to eight place value asks", n);
    ok(!badAns.length, label + ": every answer in the grown-up's guide is the one this test works out; none is on the child's page", badAns);
    ok(!badNum.length && ["cmp", "rnd", "val", "exp", "words"].every((k) => kinds.has(k)), label + ": the asks are in the millions and billions (at most ten digits), of every kind the cards hold; an expanded form has three parts at most", badNum.concat([...kinds]));
    ok(wideOk && new Set(all).size === 4, label + ": a long ask takes a whole row; each week has new numbers");
    ok(NB.generate(kid, ctx(kid, held(19, 19, 3), ex, "week16")).student === NB.generate(kid, ctx(kid, held(19, 19, 3), ex, "week16")).student, label + ": the same week prints the same page twice");
  }
  { // a child without Stage 19 cards: every notebook is what it was
    const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Ann", grade: "2nd grade", notebookType: "lib12" }], ["zed", LIB4], ["zed", LIB5], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
    const same = (items, wk) => kids.filter(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, items, ex, wk)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, items, ex, wk)); } catch (err) { q = "T" + err.message; } return J(p) !== J(q); }).map((x) => x[0] + "/" + (x[1].notebookType || ""));
    const other = [{ subject: "Colors", prompt: "Red", status: "active" }];
    ok(!same(other, "week16").length, "with no such cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8) builds exactly as before", same(other, "week16"));
    const diff = ["week16", "week17", "week20", "week33"].map((wk) => [8, 12, 14, 16, 18].map((st) => same(other.concat(held(1, st, 4)), wk)));
    ok(J(diff).replace(/[\[\],]/g, "") === "", "a child anywhere on stages 1 to 18 (five places, four weeks): every notebook exactly as before", diff);
    const g = NB.generate("zed", ctx("zed", other.concat(held(1, 18, 4)), LIB4, "week20"));
    ok(asks(page(g.student)).every((x) => nums(x.t).every((v) => v <= 1000000)), "…and that child's page never asks past a million"); }

  console.log("\n5. page fit");
  let pw = null; try { pw = require("playwright"); } catch (e) { pw = null; }
  if (!pw) { console.log("  skip — no Playwright here"); }
  else { let b = null; try { b = await pw.chromium.launch(); } catch (e) { console.log("  skip — no Chromium: " + e.message.split("\n")[0]); }
    if (b) { const worst = [];
      for (const [label, kid, ex] of [["lib56", "zed", LIB5], ["lib34", "zed", LIB4], ["lucy", "lucy", {}]]) for (const items of [held(19, 19, 3), held(1, 19, 6), held(14, 19, 2)]) for (const wk of ["week16", "week17", "week29"]) {
        const g = NB.generate(kid, ctx(kid, items, ex, wk)), pg = await b.newPage();
        await pg.setContent(g.student.replace(/<div class="page-label">Big Numbers[^<]*<\/div>\s*<div class="page"/, (m) => m.replace('<div class="page"', '<div class="page" data-bb="1"')), { waitUntil: "load" });
        const ov = await pg.evaluate(() => [...document.querySelectorAll('.page[data-bb="1"]')].map((p) => { const r = p.getBoundingClientRect(); let m = p.scrollHeight - p.clientHeight; p.querySelectorAll("*").forEach((e) => { const q = e.getBoundingClientRect(); if (q.bottom - r.bottom > m) m = q.bottom - r.bottom; if (q.right - r.right > m) m = q.right - r.right; }); return Math.round(m); }));
        if (ov.length !== 1 || ov[0] > 1) worst.push([label, items.length, wk, ov]);
        await pg.close(); }
      await b.close();
      ok(!worst.length, "no Big Numbers page with millions and billions (three notebooks, three places on the path, three weeks) overflows its sheet", worst); } }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

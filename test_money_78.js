// 🎓 MONEY78 — Money Path stages 21–24, money for teens (careers and pay, credit and credit scores, comparing loans, contracts)
// and the weekly Money Sense notebook page going on with them. Adrienne 2026-12-28, the 7th–8th grade build ("let's get that
// rolling"), piece 16 of its list; her rules: the notebook comes from a unit that is on and never runs ahead of the drill
// (2026-12-18); "make sure current families have credit for what they have done" (2026-12-24).
// Made-up cards only. Run: node test_money_78.js
//   1. index.html: one MONEY78 block, dated; 4 stages with 85 Money cards; every number answer worked out again here;
//      stages 1–20 and their cards untouched
//   2. a family that already has the path gets the stages through ＋ Add the new stages; no child's place is written;
//      a kid can join at stage 21; targeted writes
//   3. the drill card draws no coin
//   4. the notebooks: the Money Sense page for a kid with a stage 21–24 card, asking only what the drill has reached;
//      answers on the grown-up's page only; a child on stages 1–20 prints exactly as before
//   5. the fixture: test_fixtures/money_78_out.js takes it all out (control_chain.js finds it)
//   6. the places that build from the unit list
const fs = require("fs"), path = require("path");
const FX = require("./test_fixtures/money_78_out.js");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), NBSRC = require("./test_fixtures/look_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const PRE = { 21: "Careers: ", 22: "Credit: ", 23: "Loans: ", 24: "Contracts: " };
const LABELS = ["Careers and pay", "Credit and credit scores", "Comparing loans", "Contracts"];
const COUNTS = [25, 22, 23, 22];
// the unit list, booted. to = the mark the slice ends at: the starter list alone (no Ratios unit in sight), or on through it.
function boot(src, to, o) {
  o = o || {};
  const end = src.indexOf(to); if (end < 0) throw new Error("missing " + to);
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), end);
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: o.mastery || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" } };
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, unitStageFormOpen, unitStageFormSet, unitStageEnroll, _suUnitDiff,
      mon: { monVis, monPic, MON_STAGES, MSN_PRE, MNY78_PRE: (typeof MNY78_PRE === "object") ? MNY78_PRE : null },
      rpnVis: (typeof rpnVis === "function") ? rpnVis : null };`)(G, db);
  w.G = G; return w;
}
const ALL = "// RATIOPATH_END\n";

console.log("\n1. index.html");
const A = "// MONEY78_START", B = "// MONEY78_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) === HTML.indexOf("// MONEY56_END\n") + "// MONEY56_END\n".length && HTML.indexOf(B) < HTML.indexOf("const STARTER_UNITS={"), "one MONEY78 block, right under the 5th–6th money stages' and above the starter list");
ok(/2026-12-28/.test(blk) && /NOTES_app_blocks\.md § MONEY78/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; nothing in the block writes; no 🔀");
const w = boot(HTML, ALL), old = boot(OLDHTML, ALL);
const u = w.STARTER_UNITS.money_path(), u0 = old.STARTER_UNITS.money_path(), M = w.mon;
ok(u.starterVer === 5 && u0.starterVer === 4 && u.id === "money_path" && u.title === "Money Path", "the Money Path is version 5 (it was 4)");
ok(J(u.stages.map(s => s.n)) === J(Array.from({ length: 24 }, (x, i) => i + 1)) && J(u.stages.slice(20).map(s => s.label)) === J(LABELS) && J(u.stages.slice(0, 20)) === J(u0.stages), "stages 21–24 follow Risk, insurance and scams, in order; stages 1–20 as they were", u.stages.map(s => s.label));
const noOrd = d => Object.assign({}, d, { cards: d.cards.map(c => Object.assign({}, c, { order: 0 })) });
const money = u.decks[1].cards, money0 = u0.decks[1].cards, sN = money.filter(c => c.stage >= 21), TOTAL = COUNTS.reduce((a, b) => a + b, 0);
ok(u.decks.length === u0.decks.length && J(u.decks[0]) === J(u0.decks[0]) && J(noOrd(u.decks[2])) === J(noOrd(u0.decks[2])) && u.decks[2].cards.every((c, i) => c.order === money[money.length - 1].order + 1 + i) && u.decks[1].key === "Money" && J(money.slice(0, money0.length)) === J(money0) && money0.length === 260 && sN.length === TOTAL && J(money.slice(money0.length)) === J(sN), "the Coins deck and the 260 older Money cards are untouched (name, back, family, stage, order), and the shared Ratios and Percents deck holds the same cards, still numbered after every Money card; " + TOTAL + " new Money cards follow them", [money0.length, money.length]);
ok(sN.every((c, i) => c.order === money0[money0.length - 1].order + 1 + i) && new Set(money.map(c => c.name)).size === money.length && sN.every(c => !/[.$#\[\]\/%]/.test(c.name) && c.def && c.family), "the new cards carry on the running order; names are unique and legal keys (no $ . or %)");
ok(J(M.MNY78_PRE) === J(PRE) && Object.keys(PRE).every(n => M.MSN_PRE[n] === PRE[n]) && sN.every(c => c.name.indexOf(PRE[c.stage]) === 0 && Object.keys(M.MSN_PRE).every(n => +n === c.stage || c.name.indexOf(M.MSN_PRE[n]) !== 0)) && money0.every(c => Object.keys(PRE).every(n => c.name.indexOf(PRE[n]) !== 0)), "every new card's name starts with its own stage's words, and no older card's does");
ok(J([21, 22, 23, 24].map(n => sN.filter(c => c.stage === n).length)) === J(COUNTS) && sN.every((c, i) => !i || c.stage >= sN[i - 1].stage), COUNTS.join(" · ") + " Money cards, stage by stage", [21, 22, 23, 24].map(n => sN.filter(c => c.stage === n).length));
{ // every number answer, worked out again from the numbers in the question
  const by = n => sN.find(c => c.name.indexOf(n) >= 0), nums = c => (c.name.match(/\d+/g) || []).map(Number), val = c => parseInt(c.def, 10);
  const checks = [["so what do you earn in a week", n => n[0] * n[1]], ["a week, so what does it pay in", n => n[0] * n[1]], ["percent commission", n => n[0] * n[1] / 100], ["how much more does Job B pay", n => (n[1] - n[0]) * n[2]], ["get a raise of", n => (n[0] + n[1]) * n[2]], ["until it has paid for itself", n => n[0] / n[1]],
    ["so how much do you still owe", n => n[0] - n[1]], ["how much interest is added this month", n => n[0] * n[1] / 100], ["so how much more can you charge", n => n[0] - n[1]], ["a late fee of", n => n[0] + n[1]], ["until it is paid off", n => n[0] / n[1]],
    ["so how much do you pay in all", n => n[0] * n[1]], ["in all, so how much is the interest", n => n[1] - n[0]], ["make a down payment of", n => n[0] - n[1]], ["how much do you save with Loan A", n => n[1] - n[0]], ["percent simple interest a year", n => n[0] * n[1] / 100 * n[2]], ["how much of what you pay is interest", n => n[0] * n[1] - n[2]],
    ["so what does the whole contract cost", n => n[0] * n[1]], ["so what does it cost for a year", n => n[0] * 12], ["month lease at", n => n[0] * n[1]], ["forget to cancel for", n => n[0] * n[1]]];
  const bad = checks.filter(([q, f]) => { const c = by(q); return !c || f(nums(c)) !== val(c) || !/^\d+ (dollars|months)$/.test(c.def); }).map(x => x[0]);
  ok(checks.length === 21 && !bad.length && sN.filter(c => /\d/.test(c.name)).length === 21, "21 number cards: every back is worked out again here from the numbers in its own question", bad);
  ok(sN.filter(c => /\d/.test(c.name)).every(c => !new RegExp("(^|\\D)" + parseInt(c.def, 10) + " (dollars|months)").test(c.name)), "no question holds its own answer", sN.filter(c => /\d/.test(c.name) && new RegExp("(^|\\D)" + parseInt(c.def, 10) + " (dollars|months)").test(c.name)).map(c => c.name)); }
ok(sN.every(c => !/\b(20\d\d|\d+,\d{3})\b/.test(c.def) && !/\d/.test(c.def) === !/\d/.test(c.name)), "no wage, rate, score range, age or year is on a word card: a back has a number only where its question has one", sN.filter(c => !/\d/.test(c.def) !== !/\d/.test(c.name)).map(c => c.name));
ok(sN.every(c => !/\b(FICO|Equifax|Experian|TransUnion|Visa|Mastercard)\b/i.test(c.name + " " + c.def)), "no company's name is on a card");
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "money_path").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "every other starter unit, every hook-up row and every How-to line is as it was");
{ const add = " Then, for 7th and 8th grade: careers and pay, credit and credit scores, comparing loans, and contracts.";
  ok(u.desc.indexOf(add) > 0 && u.desc.replace(add, "") === u0.desc, "the unit's description names the new stages"); }
{ const others = Object.keys(w.STARTER_UNITS).filter(k => k !== "money_path"), names = {}; sN.forEach(c => { names[c.name] = 1; });
  const twin = []; others.forEach(k => { try { ((w.STARTER_UNITS[k]() || {}).decks || []).forEach(d => (d.cards || []).forEach(c => { if (names[c.name]) twin.push(k + ":" + c.name); })); } catch (e) {} });
  ok(!twin.length, "no other starter unit has a card with one of these names", twin); }

console.log("\n2. Getting the stages (a child already on the path keeps their place and credit)");
{ const R = w._suUnitDiff(JSON.parse(J(u0)), u);
  ok(R.cards === TOTAL && J(R.stages) === J(LABELS.map((l, i) => ({ n: 21 + i, label: l }))) && R.decks.length === 1 && R.decks[0].key === "Money" && R.decks[0].added === TOTAL && !R.decks[0].isNew && R.backsMine === 0, "a family's version 4 copy: ＋ Add the new stages offers " + TOTAL + " Money cards and Stages 21–24, nothing else", [R.cards, R.stages, R.decks]);
  ok(R.writes.length === TOTAL + 4 && R.writes.every(x => /^unitStudies\/money_path\/(decks\/1\/cards\/\d+|stages\/\d+)$/.test(x.path)) && R.writes.filter(x => /cards\/\d+$/.test(x.path)).every(x => +x.path.split("/").pop() >= 260) && R.writes.filter(x => /stages\/\d+$/.test(x.path)).every(x => +x.path.split("/").pop() >= 20),
    "…as " + (TOTAL + 4) + " targeted writes: one per new Money card, one per new stage — never an older card, an older stage, a child's place (kidStage) or a child's cards (mastery)", R.writes.map(x => x.path).slice(0, 4));
  { const mine = JSON.parse(J(u0)); mine.kidStage = { kida: 3, kidb: 20 }; mine.enrolled = { kida: true, kidb: true };
    const R2 = w._suUnitDiff(mine, u);
    ok(R2.writes.length === TOTAL + 4 && R2.writes.every(x => !/kidStage|enrolled|mastery/.test(x.path)), "a copy with a child on stage 3 and one on stage 20: the same writes, nobody's place is touched"); }
  ok(w._suUnitDiff(JSON.parse(J(u)), u).writes.length === 0, "a copy that already has them: nothing to add");
  const WR = /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/money_path\/(kidStage|enrolled)\/kida)$/;
  [21, 24].forEach(st => { const x = boot(HTML, ALL); x.G.unitStudies.money_path = x.STARTER_UNITS.money_path(); x.unitStageFormOpen("money_path", "kida"); x.unitStageFormSet("stage", String(st)); x.unitStageEnroll();
    const it = (x.G.masteryData.kida || []).filter(i => i.status === "introduction").map(i => i.subject + ":" + i.prompt);
    ok(J(it) === J(sN.filter(c => c.stage === st).slice(0, 2).map(c => "Money:" + c.name)) && x.G.writes.length > 0 && x.G.writes.every(y => WR.test(y[1])), "a kid put on at stage " + st + " starts with that stage's first two cards; targeted writes only", [it, x.G.writes.map(y => y[1])]); });
}

console.log("\n3. The drill card");
ok(sN.every(c => J(M.monPic(c.name)) === "[]" && M.monVis(c.name) === ""), "a new Money card draws no coin (a question only)");
ok(/"Money":\{main:"Read the question out loud/.test(HTML), "the Money deck's teaching line still covers these cards");

console.log("\n4. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MONEY78_START"), e = NBSRC.indexOf("  // NB_MONEY78_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_MONEY78_START") && a === NBSRC.indexOf("  // NB_MONEY56_END\n") + "  // NB_MONEY56_END\n".length && /2026-12-28/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_MONEY78 block right under NB_MONEY56, dated, writes nothing");
  { const m = /var M7_PRE = (\[\[[\s\S]*?\]\]);/.exec(NBSRC.slice(a, e)), list = m ? JSON.parse(m[1]) : [];
    ok(J(list) === J(Object.keys(PRE).map(n => [+n, PRE[n]])), "the notebook's stage words (M7_PRE) are index.html's (MNY78_PRE)", list); }
  ok(!/MP_|lvG\(|mplay/.test(NBSRC.slice(a, e)) && NBSRC.split("NB_MONEYSENSE").length === OLDNB.split("NB_MONEYSENSE").length && !/class="/.test(NBSRC.slice(a, e)), "the block has no hook-up line of its own and draws no new kind of box: it rides on the Money Sense page as it is");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const W16 = { dates: { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" }, weekDates: "December 14–18, 2026" };
  const C = (p, s) => ({ subject: "Money", prompt: p, status: s || "active" });
  const defs = {}; money.forEach(c => { defs[c.name] = c.def; });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKid: kid, nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || 16, weekDates: W16.weekDates, weekData: { dates: W16.dates, tasks: [] }, masteryItems: items, letterSounds: defs, extraPages: {}, pageTurns: null }, extra || {});
  const LIB = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" };
  const KIDS = ["julian", "lucy", "zed", "lincoln", "ellis"];
  const gen = (N, kid, items, wk) => N.generate(kid, ctx(kid, items, kid === "zed" ? LIB : null, wk));
  const pageOf = (h) => { const i = h.indexOf('<div class="ms-b"'); if (i < 0) return ""; const s = h.lastIndexOf('<div class="page"', i), j = h.indexOf('<div class="page"', i); return h.slice(s, j < 0 ? h.length : j); };
  const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
  const stage = (lo, hi) => money.filter(c => c.stage >= lo && c.stage <= hi).map(c => C(c.name));
  const words = (p) => (p.match(/<div class="ms-word"[^>]*>.*?<\/div>/g) || []).map(x => text(x).trim());
  const asks = (p) => (p.match(/data-ms="\d+"/g) || []).map(x => +x.replace(/\D/g, ""));
  const num = (s) => Number(String(s).replace(/,/g, "")), cm = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const older = [{ subject: "Coins", prompt: "Penny", status: "active" }].concat(stage(1, 20));
  ok(NB.moneySenseStage(ctx("zed", older)) === 20 && NB.moneySenseStage(ctx("zed", stage(21, 21).slice(0, 1))) === 21 && NB.moneySenseStage(ctx("zed", older.concat(stage(21, 24)))) === 24 && NB.moneySenseStage(ctx("zed", [{ subject: "Vocabulary", prompt: "Careers: What is a career?", status: "active" }])) === 0,
    "NB.moneySenseStage goes on to 24; a card of another deck with the same words does not count");
  const RE = { pay: /A job pays \$(\d+) an hour\. You work (\d+) hours a week, for 50 weeks of the year\./, card: /Your credit card bill is \$(\d+)\. You pay \$(\d+)\. The card charges (\d+) percent interest a month on what is left\./,
    loan: /Two loans for \$([\d,]+)\. Loan A: \$(\d+) a month for 12 months\. Loan B: \$(\d+) a month for 24 months\./, deal: /A phone plan contract: \$(\d+) a month for (\d+) months\. Ending it early costs a \$(\d+) fee\. You end it after (\d+) months\./ };
  const n = (re, t) => { const m = re.exec(t); return m ? m.slice(1).map(num) : null; };
  KIDS.forEach(k => {
    ok([older, stage(8, 9), stage(16, 20), stage(18, 18), []].every(items => J(gen(NB, k, items)) === J(gen(OLD, k, items))), k + " · a child with cards of stages 1–20 only (or none): the notebook is exactly as before");
    // stage 21 only
    const i21 = stage(21, 21), g21 = gen(NB, k, i21), p21 = pageOf(g21.student), t21 = text(p21), o21 = gen(OLD, k, i21), w21 = words(p21);
    ok(p21 && /Money Sense/.test(t21) && J(asks(p21)) === J([21, 21]) && /Careers and pay — work it out/.test(t21) && !/class="ms-sort"/.test(p21) && /Talk about it: Ask a grown-up: what training or schooling did your work take/.test(t21), k + " · stage 21 cards only: a Money Sense page with two pay asks (different numbers) and the talk line", t21.slice(0, 300));
    ok(w21.length === 5 && w21.every(q => i21.some(c => c.prompt === PRE[21] + q) && !/\d/.test(q)) && /In your own words/.test(t21), k + " · …and five of the child's own word cards to answer in writing (never a number card)", w21);
    ok(w21.every(q => t21.indexOf(defs[PRE[21] + q]) < 0 && text(g21.parent).indexOf(q + " " + defs[PRE[21] + q]) > 0), k + " · the child's page holds no card's back; the grown-up's page has each one");
    ok(g21.student.split('class="page"').length === o21.student.split('class="page"').length + 1 && g21.parent.split('class="page"').length === o21.parent.split('class="page"').length + 1 && o21.student.indexOf("ms-b") < 0, k + " · one page more for the child and one more for the grown-up, nothing else added");
    { const p = n(RE.pay, t21), all = t21.match(/A job pays \$\d+ an hour\. You work \d+ hours/g) || [];
      ok(p && all.length === 2 && all[0] !== all[1] && text(g21.parent).indexOf(p[1] + " × $" + p[0] + " = $" + cm(p[0] * p[1]) + " a week. 50 × $" + cm(p[0] * p[1]) + " = $" + cm(p[0] * p[1] * 50) + " a year") > 0 && !/= \$/.test(t21), k + " · the pay ask: the grown-up's answer is worked out from the page's own numbers", p); }
    ok(J(words(pageOf(gen(NB, k, i21, 17).student))) !== J(w21), k + " · the next week asks for other words");
    // stages 21–23
    const g23 = gen(NB, k, stage(21, 23)), p23 = pageOf(g23.student), t23 = text(p23), k23 = text(g23.parent);
    ok(J(asks(p23)) === J([21, 22, 23]) && words(p23).length === 3 && words(p23).every(q => money.some(c => c.stage === 23 && c.name === PRE[23] + q)) && !/contract/i.test(t23) && /the last time you picked a loan/.test(t23), k + " · through Comparing loans: pay, credit card and two-loan asks, three loan words, nothing from a stage the drill has not reached", t23.slice(0, 200));
    { const cd = n(RE.card, t23), ln = n(RE.loan, t23);
      ok(cd && ln && cd[0] > cd[1] && Number.isInteger((cd[0] - cd[1]) * cd[2] / 100) && ln[1] * 12 > ln[0] && ln[2] * 24 > ln[0] && ln[1] * 12 !== ln[2] * 24 &&
        k23.indexOf("$" + cd[0] + " − $" + cd[1] + " = $" + (cd[0] - cd[1]) + " still owed. " + cd[2] + " percent of $" + (cd[0] - cd[1]) + " is $" + ((cd[0] - cd[1]) * cd[2] / 100) + ".") > 0 &&
        k23.indexOf("Loan A: 12 × $" + ln[1] + " = $" + cm(ln[1] * 12) + " ($" + (ln[1] * 12 - ln[0]) + " interest). Loan B: 24 × $" + ln[2] + " = $" + cm(ln[2] * 24) + " ($" + (ln[2] * 24 - ln[0]) + " interest). Loan " + (ln[1] * 12 < ln[2] * 24 ? "A" : "B") + " costs less.") > 0,
        k + " · the credit card and two-loan answers are worked out from the page's own numbers; both loans cost more than was borrowed and never the same", [cd, ln]); }
    // every stage: sort box + three words + the newest two asks
    const g24 = gen(NB, k, older.concat(stage(21, 24))), p24 = pageOf(g24.student), t24 = text(p24), k24 = text(g24.parent);
    ok(J(asks(p24)) === J([23, 24]) && /class="ms-sort"/.test(p24) && words(p24).length === 3 && words(p24).every(q => money.some(c => c.stage === 24 && c.name === PRE[24] + q)) && /show you a contract our family has signed/.test(t24), k + " · every stage: the sorting box, three words from the newest stage and the newest two asks (Comparing loans, Contracts)", t24.slice(0, 200));
    { const dl = n(RE.deal, t24);
      ok(dl && dl[3] < dl[1] && k24.indexOf(dl[1] + " × $" + dl[0] + " = $" + cm(dl[0] * dl[1]) + " for the whole contract. " + dl[3] + " × $" + dl[0] + " + $" + dl[2] + " = $" + cm(dl[0] * dl[3] + dl[2]) + " paid.") > 0, k + " · the contract answer is worked out from the page's own numbers; the contract is ended before its last month", dl); }
    ok(/One thing I would check before I sign a contract:/.test(t24) && !/renews by itself/.test(t24) && /Things to check: how long it lasts/.test(k24), k + " · the child writes what they would check before signing; the list is on the grown-up's page only");
  });
  { let bad = [];
    for (let wk = 1; wk <= 40; wk++) { [stage(21, 23), stage(22, 24)].forEach(items => { const g = gen(NB, "zed", items, wk), t = text(pageOf(g.student));
      const cd = n(RE.card, t), ln = n(RE.loan, t), dl = n(RE.deal, t), py = n(RE.pay, t);
      if (!cd || cd[0] <= cd[1] || !Number.isInteger((cd[0] - cd[1]) * cd[2] / 100)) bad.push(["card", wk]);
      if (!ln || ln[1] * 12 <= ln[0] || ln[2] * 24 <= ln[0] || ln[1] * 12 === ln[2] * 24) bad.push(["loan", wk]);
      if (dl && dl[3] >= dl[1]) bad.push(["deal", wk]); if (!dl && !py) bad.push(["no ask", wk]); }); }
    ok(!bad.length, "forty weeks of the 7th–8th library notebook: the card is never paid off or overpaid, interest is whole dollars, the two loans never tie, the contract ends early", bad); }
  { const g = gen(NB, "zed", [C(PRE[22] + "What is a <b>score</b>?")].concat(stage(22, 22).slice(3)));
    ok(g.student.indexOf("<b>score</b>") < 0, "a card's words are escaped on the page"); }
}

console.log("\n5. The fixture");
ok(!/MONEY78|\bMNY78_/.test(OLDHTML) && OLDHTML.length < HTML.length && FX.out(OLDHTML) === OLDHTML && !/NB_MONEY78|M7_PRE|msAsk20/.test(OLDNB) && FX.nb(OLDNB) === OLDNB, "test_fixtures/money_78_out.js takes every MONEY78 change out of index.html and notebooks.js");
{ const m56 = require("./test_fixtures/money_56_out.js"), ms = require("./test_fixtures/money_sense_out.js");
  ok(!/MONEY78|MONEY56/.test(m56.out(HTML)) && !/NB_MONEY78|NB_MONEY56/.test(m56.nb(NBSRC)) && !/MONEY78|MONEYSENSE/.test(ms.out(HTML)), "the 5th–6th money fixture takes it out first, and so the money sense fixture does too");
  const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("money_78_out.js") >= 0 && files.indexOf("money_78_out.js") < files.indexOf("money_56_out.js") && FX.controlChain > m56.controlChain, "control_chain.js finds it, ahead of the 5th–6th money stages'"); }

console.log("\n6. The places that build from the unit list");
{ const fam = HTML.slice(HTML.indexOf("// UNITFAM_START"), HTML.indexOf("// UNITFAM_END")), svm = HTML.slice(HTML.indexOf("// SURVEYMAP_START"), HTML.indexOf("// SURVEYMAP_END"));
  ok(/measure:\[[^\]]*"money"/.test(fam) && /\["math","[^"]+","Math",\["numbers","measure"\]\]/.test(svm), "the Money Path keeps its family (measuring and shapes) and its Math row on the setup survey: the new stages come with it, no line added");
  ok(blk.indexOf("gradeStart") < 0 && blk.indexOf("GST_AT") < 0 && blk.indexOf("GRADE") < 0, "this block sets no grade start of its own (the 7th–8th grade starts are the shared piece's)");
  ok(NBSRC.split('"week", "Money sense"').length === 6 && once(NBSRC, 'WPD_EMOJI["Money sense"] = "💰"'), "the page keeps its tag “Money sense” in all five notebooks (the 7th–8th library notebook among them), so the day menu and pages a day name it as before"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

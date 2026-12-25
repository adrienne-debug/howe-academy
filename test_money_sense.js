// 💰 MONEYSENSE — Money Path stages 8–15 (needs and wants, goods and services, earning, spending choices, saving, budgets,
// interest, borrowing) and the weekly Money Sense notebook page. Andrew 2026-12-24, on the 3rd–4th grade check ("money sense
// past coins" had no unit): "send out tons of sessions and get all the things built and done" and "make sure current families
// have credit for what they have done"; his rule 2026-12-18: the notebook comes from a unit that is on and never runs ahead of
// the drill. Made-up cards only. Run: node test_money_sense.js
//   1. index.html: one MONEYSENSE block, dated; 8 stages with 101 Money cards; every number answer worked out again here;
//      stages 1–7 and their cards untouched
//   2. a family that already has the path gets the stages through ＋ Add the new stages; no child's place is written;
//      a kid can join at stage 8; targeted writes
//   3. the drill card draws no coin
//   4. the notebooks: the Money Sense page only for a kid with a stage 8–15 card, asking only what the drill has reached;
//      answers on the grown-up's page only; everyone else prints exactly as before
//   5. the fixture: test_fixtures/money_sense_out.js takes it all out (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const FX = require("./test_fixtures/money_sense_out.js");
const M56 = require("./test_fixtures/money_56_out.js");   // 🏦 MONEY56 (stages 16–20, 2026-12-25) is newer: taken out first, so this file tests stages 8–15 as they were
const HTML = M56.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), NBSRC = M56.nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const PRE = { 8: "Is it a need or a want: ", 9: "Is it a good or a service: ", 10: "Earning: ", 11: "Spending: ", 12: "Saving: ", 13: "Budget: ", 14: "Interest: ", 15: "Borrowing: " };
const LABELS = ["Needs and wants", "Goods and services", "Earning money", "Spending choices", "Saving", "Budgets", "Interest", "Borrowing"];
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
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
    return { STARTER_UNITS, UA_ATTACH, unitStageFormOpen, unitStageFormSet, unitStageEnroll, _suUnitDiff,
      mon: { monVis, monPic, MON_STAGES, MSN_PRE: (typeof MSN_PRE === "object") ? MSN_PRE : null } };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// MONEYSENSE_START", B = "// MONEYSENSE_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) === HTML.indexOf("// COINPICS_END\n") + "// COINPICS_END\n".length && HTML.indexOf(B) < HTML.indexOf("const STARTER_UNITS={"), "one MONEYSENSE block, right under the coin pictures' and above the starter list");
ok(/2026-12-24/.test(blk) && /NOTES_app_blocks\.md § MONEYSENSE/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; nothing in the block writes; no 🔀");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.money_path(), u0 = old.STARTER_UNITS.money_path(), M = w.mon;
ok(u.starterVer === 3 && u0.starterVer === 2 && u.id === "money_path" && u.title === "Money Path", "the Money Path is version 3 (it was 2)");
ok(J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) && J(u.stages.slice(7).map(s => s.label)) === J(LABELS) && J(u.stages.slice(0, 7)) === J(u0.stages), "stages 8–15 follow Making change, in order; stages 1–7 as they were", u.stages.map(s => s.label));
const money = u.decks[1].cards, money0 = u0.decks[1].cards, sN = money.filter(c => c.stage >= 8);
ok(u.decks.length === 2 && J(u.decks[0]) === J(u0.decks[0]) && J(money.slice(0, money0.length)) === J(money0) && money0.length === 69 && sN.length === 101 && J(money.slice(money0.length)) === J(sN), "the Coins deck and the 69 older Money cards are untouched (name, back, family, stage, order); 101 new cards follow them", [money0.length, money.length]);
ok(sN.every((c, i) => c.order === money0[money0.length - 1].order + 1 + i) && new Set(money.map(c => c.name)).size === money.length && sN.every(c => !/[.$#\[\]\/%]/.test(c.name) && c.def && c.family), "the new cards carry on the running order; names are unique and legal keys (no $ . or %)");
ok(J(M.MSN_PRE) === J(PRE) && sN.every(c => c.name.indexOf(PRE[c.stage]) === 0 && Object.keys(PRE).every(n => +n === c.stage || c.name.indexOf(PRE[n]) !== 0)) && money0.every(c => Object.keys(PRE).every(n => c.name.indexOf(PRE[n]) !== 0)), "every new card's name starts with its own stage's words, and no older card's does");
ok(J([8, 9, 10, 11, 12, 13, 14, 15].map(n => sN.filter(c => c.stage === n).length)) === J([15, 13, 13, 14, 11, 11, 11, 13]) && sN.every((c, i) => !i || c.stage >= sN[i - 1].stage), "15 · 13 · 13 · 14 · 11 · 11 · 11 · 13 cards, stage by stage");
{ const s8 = sN.filter(c => c.stage === 8), s9 = sN.filter(c => c.stage === 9);
  ok(s8.every(c => /^A (need|want)(\.|$)/.test(c.def)) && s8.filter(c => /^A need/.test(c.def)).length === 8 && s8.filter(c => /^A want/.test(c.def)).length === 7 && s9.every(c => /^A (good|service)(\.|$)/.test(c.def)) && s9.filter(c => /^A good/.test(c.def)).length === 6 && s9.filter(c => /^A service/.test(c.def)).length === 7, "a sorting card's back starts with the answer (A need / A want / A good / A service), both kinds in each stage");
  ok(s8.concat(s9).every(c => !/\b(need|want)\b/i.test(c.name.slice(PRE[8].length)) || c.stage !== 8) && s9.every(c => !/\b(good|service)s?\b/i.test(c.name.slice(PRE[9].length))), "the thing being sorted never holds its own answer"); }
{ // every number answer, worked out again from the numbers in the question
  const by = n => sN.find(c => c.name.indexOf(n) >= 0), nums = c => (c.name.match(/\d+/g) || []).map(Number), val = c => parseInt(c.def, 10);
  const checks = [["for each lawn", n => n[0] * n[1]], ["feeding a cat", n => n[0] * n[1]], ["lemonade stand", n => n[0] - n[1]], ["in tax", n => n[0] - n[1]],
    ["buy a book for", n => n[0] - n[1]], ["how much less is the second store", n => n[0] - n[1]], ["a pack, so how much", n => n[0] * n[1]],
    ["a week, so how much do you have after", n => n[0] * n[1]], ["how many weeks until you can buy it", n => n[0] / n[1]], ["how much more do you need", n => n[0] - n[1]], ["save half", n => n[0] / 2],
    ["left to save", n => n[0] - n[1]], ["left to spend", n => n[0] - n[1] - n[2]], ["over your budget", n => n[1] - n[0]], ["how much can you save in", n => (n[0] - n[1]) * n[2]],
    ["What is 5 percent of", n => n[1] * n[0] / 100], ["how much do you have after 1 year", n => n[0] + n[0] * n[1] / 100], ["simple interest a year", n => n[0] * n[1] / 100 * n[2]], ["the interest stays in", n => n[0] * (1 + n[1] / 100) * (1 + n[1] / 100)],
    ["what did borrowing cost", n => n[1] - n[0]], ["interest for one year, so how much do you pay back", n => n[0] + n[0] * n[1] / 100], ["how many months until it is paid", n => n[0] / n[1]], ["how much more is paying monthly", n => n[1] * n[2] - n[0]]];
  const bad = checks.filter(([q, f]) => { const c = by(q); return !c || Math.round(f(nums(c)) * 100) !== val(c) * 100 || !/^\d+ (dollars?|weeks|months)$/.test(c.def); }).map(x => x[0]);
  ok(checks.length === 23 && !bad.length, "23 number cards: every back is worked out again here from the numbers in its own question", bad);
  const can = by("so can you buy a"), n = nums(can);
  ok(can && can.def === (n[1] + n[2] <= n[0] ? "Yes" : "No") + ". They cost " + (n[1] + n[2]) + " dollars together.", "the “can you buy both” card: its yes or no and its total match its numbers", can && can.def);
  ok(sN.filter(c => /\d/.test(c.name)).length === 24 && sN.filter(c => /\d/.test(c.name)).every(c => !new RegExp("(^|\\D)" + c.def.replace(/[.]/g, "\\.")).test(c.name)), "no question holds its own answer", sN.filter(c => /\d/.test(c.name) && new RegExp("(^|\\D)" + c.def.replace(/[.]/g, "\\.")).test(c.name)).map(c => c.name)); }
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "money_path").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH), "every other starter unit and every hook-up row is unchanged");
ok(/After the coins comes money sense: needs and wants, goods and services, earning, spending choices, saving, budgets, interest and borrowing\./.test(u.desc) && u.desc.replace(" After the coins comes money sense: needs and wants, goods and services, earning, spending choices, saving, budgets, interest and borrowing.", "") === u0.desc, "the unit's description names the new stages");

console.log("\n2. Getting the stages (a child already on the path keeps their place and credit)");
{ const R = w._suUnitDiff(JSON.parse(J(u0)), u);
  ok(R.cards === 101 && J(R.stages) === J(LABELS.map((l, i) => ({ n: 8 + i, label: l }))) && R.decks.length === 1 && R.decks[0].key === "Money" && R.decks[0].added === 101 && R.backsMine === 0, "a family's version 2 copy: ＋ Add the new stages offers 101 Money cards and Stages 8–15, nothing else", [R.cards, R.stages, R.decks]);
  ok(R.writes.length === 109 && R.writes.every(x => /^unitStudies\/money_path\/(decks\/1\/cards\/\d+|stages\/\d+)$/.test(x.path)) && R.writes.filter(x => /cards\/\d+$/.test(x.path)).every(x => +x.path.split("/").pop() >= 69) && R.writes.filter(x => /stages\/\d+$/.test(x.path)).every(x => +x.path.split("/").pop() >= 7),
    "…as 109 targeted writes: one per new card, one per new stage — never an older card, an older stage, a child's place (kidStage) or a child's cards (mastery)", R.writes.map(x => x.path).slice(0, 4));
  { const mine = JSON.parse(J(u0)); mine.kidStage = { kida: 3, kidb: 7 }; mine.enrolled = { kida: true, kidb: true };
    const R2 = w._suUnitDiff(mine, u);
    ok(R2.writes.length === 109 && R2.writes.every(x => !/kidStage|enrolled|mastery/.test(x.path)), "a copy with a child on stage 3 and one on stage 7: the same 109 writes, nobody's place is touched"); }
  ok(w._suUnitDiff(JSON.parse(J(u)), u).writes.length === 0, "a copy that already has them: nothing to add");
  const WR = /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/money_path\/(kidStage|enrolled)\/kida)$/;
  w.G.unitStudies.money_path = u; w.unitStageFormOpen("money_path", "kida"); w.unitStageFormSet("stage", "8"); w.unitStageEnroll();
  const it = (w.G.masteryData.kida || []).filter(i => i.subject === "Money" && i.status === "introduction").map(i => i.prompt);
  ok(J(it) === J(sN.slice(0, 2).map(c => c.name)) && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a kid put on at stage 8 (an older child new to the path) starts with the first two need cards; targeted writes only", [it, w.G.writes.map(x => x[1])]); }

console.log("\n3. The drill card");
ok(sN.every(c => J(M.monPic(c.name)) === "[]" && M.monVis(c.name) === ""), "a money sense card draws no coin (a question only)");
ok(/"Money":\{main:"Read the question out loud/.test(HTML), "the Money deck's teaching line (read it out loud, say the answer, flip to check) still covers these cards");

console.log("\n4. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MONEYSENSE_START"), e = NBSRC.indexOf("  // NB_MONEYSENSE_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_MONEYSENSE_START") && a === NBSRC.indexOf("  // NB_COINPICS_END\n\n") + "  // NB_COINPICS_END\n\n".length && /2026-12-24/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_MONEYSENSE block right under NB_COINPICS, dated, writes nothing");
  { const m = /var MS_PRE = (\[\[[\s\S]*?\]\]);/.exec(NBSRC.slice(a, e)), list = m ? JSON.parse(m[1]) : [];
    ok(J(list) === J(Object.keys(PRE).map(n => [+n, PRE[n]])), "the notebook's stage words (MS_PRE) are index.html's (MSN_PRE)", list); }
  const NB = load(NBSRC), OLD = load(OLDNB);
  const W16 = { dates: { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" }, weekDates: "December 14–18, 2026" };
  const C = (p, s) => ({ subject: "Money", prompt: p, status: s || "active" });
  const defs = {}; money.forEach(c => { defs[c.name] = c.def; });
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKid: kid, nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: W16.weekDates, weekData: { dates: W16.dates, tasks: [] }, masteryItems: items, letterSounds: defs, extraPages: {} }, extra || {});
  const LIB = { kidName: "Makenzie", grade: "4th grade", notebookType: "lib34" };
  const KIDS = ["julian", "lucy", "zed", "lincoln", "ellis"];
  const gen = (N, kid, items, wk) => N.generate(kid, ctx(kid, items, kid === "zed" ? LIB : null, wk));
  const pageOf = (h) => { const i = h.indexOf('<div class="ms-b"'); if (i < 0) return ""; const s = h.lastIndexOf('<div class="page"', i), j = h.indexOf('<div class="page"', i); return h.slice(s, j < 0 ? h.length : j); };
  const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  const stage = (lo, hi) => sN.filter(c => c.stage >= lo && c.stage <= hi).map(c => C(c.name));
  const older = [{ subject: "Coins", prompt: "Penny", status: "active" }, { subject: "Coins", prompt: "Dime", status: "active" }].concat(money0.map(c => C(c.name)));
  ok(NB.moneySenseStage(ctx("zed", older)) === 0 && NB.moneySenseStage(ctx("zed", [])) === 0 && NB.moneySenseStage({}) === 0 && NB.moneySenseStage(ctx("zed", stage(8, 8).slice(0, 1))) === 8 && NB.moneySenseStage(ctx("zed", older.concat(stage(8, 13)))) === 13 && NB.moneySenseStage(ctx("zed", stage(15, 15))) === 15 && typeof OLD.moneySenseStage === "undefined",
    "NB.moneySenseStage: 0 with no card of stages 8–15 (even with every older Money card), else the newest stage the child has a card from");
  ok(NB.moneySenseStage(ctx("zed", [{ subject: "Vocabulary", prompt: "Saving: What is a savings goal?", status: "active" }])) === 0, "…a card of another deck with the same words does not count");
  KIDS.forEach(k => {
    // a child on stages 1–7 only: exactly as before (this is the "keeps their place" check on paper)
    ok(J(gen(NB, k, older)) === J(gen(OLD, k, older)) && gen(NB, k, older).student.indexOf("ms-b") < 0, k + " · every card of stages 1–7 but none of 8–15: the notebook is exactly as before (no Money Sense page)");
    // stage 8 only: sort box + draw box, no number ask
    const g8 = gen(NB, k, older.concat(stage(8, 8))), p8 = pageOf(g8.student), t8 = text(p8), o8 = gen(OLD, k, older.concat(stage(8, 8)));
    ok(p8 && /Money Sense/.test(t8) && /Need or want\? Write N for a need and W for a want\./.test(t8) && (p8.match(/class="ms-item"/g) || []).length === 8 && /class="ms-draw"/.test(p8) && !/class="ms-ask"/.test(p8) && /Talk about it: Tell a grown-up one need and one want/.test(t8), k + " · stage 8 cards: a Money Sense page with eight things to sort, a draw box and the talk line; no number question yet", t8.slice(0, 300));
    ok(!/something you/.test(t8) && (p8.match(/<div class="ms-item"[^>]*>.*?<\/div>/g) || []).every(x => sN.some(c => c.stage === 8 && c.name === PRE[8] + text(x).trim() + "?")), k + " · …the eight things are the child's own cards (never the two “what is a need / want” cards)");
    ok(!/A need\.|A want\.|— need|— want/.test(t8) && /Sort it/.test(text(g8.parent)) && (text(g8.parent).match(/ — (need|want)[ ·.]/g) || []).length === 8 && !/Sort it/.test(text(g8.student)), k + " · the child's page holds no answer; the grown-up's page says need or want for all eight");
    ok(g8.student.split('class="page"').length === o8.student.split('class="page"').length + 1 && g8.parent.split('class="page"').length === o8.parent.split('class="page"').length + 1, k + " · one page more for the child and one more for the grown-up, nothing else added");
    { const i = g8.student.indexOf('<div class="ms-b"'), pg = g8.student.lastIndexOf('<div class="page"', i), lab = g8.student.lastIndexOf('<div class="page-label">Money Sense', pg), front = g8.student.slice(0, lab > 0 ? lab : pg);
      ok(front.length > 1000 && front === o8.student.slice(0, front.length), k + " · every page in front of it is the page from before"); }
    // stages 8–12: sort (alternating) + newest three asks = earning, spending, saving
    const i12 = older.concat(stage(8, 12)), g12 = gen(NB, k, i12), p12 = pageOf(g12.student), t12 = text(p12);
    ok(J((p12.match(/data-ms="\d+"/g) || [])) === J(['data-ms="10"', 'data-ms="11"', 'data-ms="12"']) && /Earning — work it out/.test(t12) && /Spending choices — work it out/.test(t12) && /Saving — work it out/.test(t12) && !/Budget|Interest|Borrow/.test(t12) && /what is something you saved up for/.test(t12), k + " · through Saving: Earning, Spending and Saving asks, nothing from a stage the drill has not reached", t12.slice(0, 200));
    ok(/Good or service\?/.test(t12) && /Need or want\?/.test(text(pageOf(gen(NB, k, i12, "week17").student))), k + " · with both sorting stages the box takes turns: goods and services one week, needs and wants the next");
    // all stages: the newest three only
    const i15 = older.concat(stage(8, 15)), g15 = gen(NB, k, i15), p15 = pageOf(g15.student), t15 = text(p15), k15 = text(g15.parent);
    ok(J((p15.match(/data-ms="\d+"/g) || [])) === J(['data-ms="13"', 'data-ms="14"', 'data-ms="15"']) && /what is something people borrow money for/.test(t15), k + " · every stage: the newest three asks (Budget, Interest, Borrowing)");
    { // the answers, worked out again from the page's own numbers
      const n = re => { const m = re.exec(t15); return m ? m.slice(1).map(Number) : null; };
      const bu = n(/you get \$(\d+)\. Your plan: save \$(\d+) and give \$(\d+)\. Then you spend \$(\d+) on a snack/), it = n(/You put \$(\d+) in a savings account that pays (\d+) percent/), bo = n(/You borrow \$(\d+)\. You pay back \$(\d+) every month for (\d+) months/);
      ok(bu && it && bo && bu[0] - bu[1] - bu[2] - bu[3] >= 1 && bo[1] * bo[2] > bo[0] &&
        k15.indexOf("$" + bu[0] + " − $" + bu[1] + " − $" + bu[2] + " = $" + (bu[0] - bu[1] - bu[2]) + " to spend. After the snack: $" + (bu[0] - bu[1] - bu[2] - bu[3]) + ".") > 0 &&
        k15.indexOf(it[1] + " percent of $" + it[0] + " is $" + (it[0] * it[1] / 100) + ". $" + it[0] + " + $" + (it[0] * it[1] / 100) + " = $" + (it[0] + it[0] * it[1] / 100) + ".") > 0 &&
        k15.indexOf(bo[2] + " × $" + bo[1] + " = $" + (bo[1] * bo[2]) + " paid back. $" + (bo[1] * bo[2]) + " − $" + bo[0] + " = $" + (bo[1] * bo[2] - bo[0]) + " is the cost of borrowing.") > 0,
        k + " · the grown-up's answers are right for the numbers on the child's page (budget, interest, borrowing)", [bu, it, bo]);
      ok(!/to spend\. After the snack|percent of \$\d+ is|paid back\.|is the cost of borrowing/.test(t15), k + " · …and none of them is on the child's page"); }
    ok(J(gen(NB, k, i15)) === J(g15), k + " · a reprint is the same page");
    ok(pageOf(gen(NB, k, i15, "week17").student) !== p15 && pageOf(gen(NB, k, i15, "week17").student).replace(/Week 17/g, "Week 16") !== p15, k + " · next week's page has new numbers");
    // an older child who joined at stage 10 with no earlier card
    const g10 = gen(NB, k, stage(10, 10)), p10 = pageOf(g10.student);
    ok(p10 && !/class="ms-sort"|class="ms-draw"/.test(p10) && J((p10.match(/data-ms="\d+"/g) || [])) === J(['data-ms="10"']) && g10.student.indexOf("Date in Coins") < 0, k + " · a child who joined at Earning with no earlier card: the Earning ask alone, and no Date in Coins page");
  });
  { // none of the drill's own number questions is reprinted
    const all = KIDS.map(k => text(pageOf(gen(NB, k, older.concat(stage(8, 15))).student)) + text(pageOf(gen(NB, k, stage(8, 12)).student))).join(" ");
    ok(sN.filter(c => /\d/.test(c.name)).every(c => all.indexOf(c.name.slice(PRE[c.stage].length)) < 0), "the page never reprints a drill card's own number question"); }
  { // the earning / spending / saving answers, over many weeks and kids
    let bad = [];
    for (let wk = 1; wk <= 40; wk++) { const g = NB.generate("zed", ctx("zed", stage(10, 15).slice(0, 0).concat(stage(10, 12)), LIB, "week" + wk)), t = text(pageOf(g.student)), kk = text(g.parent);
      const ea = /You earn \$(\d+) each time you [^.]+\. You do it (\d+) times\./.exec(t), sp = /You have \$(\d+) and can buy only one: a ([a-z -]+) for \$(\d+) · a ([a-z -]+) for \$(\d+) · a ([a-z -]+) for \$(\d+)\./.exec(t), sv = /A [a-z ]+ costs \$(\d+)\. You save \$(\d+) every week\./.exec(t);
      if (!ea || !sp || !sv) { bad.push(["shape", wk]); continue; }
      if (kk.indexOf(ea[2] + " × $" + ea[1] + " = $" + (ea[1] * ea[2]) + ".") < 0) bad.push(["earn", wk]);
      if (![3, 5, 7].every(i => +sp[i] < +sp[1] && +sp[i] >= 1) || new Set([sp[2], sp[4], sp[6]]).size !== 3 || kk.indexOf("Money left: " + [2, 4, 6].map(i => sp[i] + " $" + (sp[1] - sp[i + 1])).join(", ") + ".") < 0) bad.push(["spend", wk]);
      if (sv[1] % sv[2] || kk.indexOf("$" + sv[1] + " ÷ $" + sv[2] + " = " + (sv[1] / sv[2]) + " weeks.") < 0) bad.push(["save", wk]); }
    ok(!bad.length, "40 weeks of Earning, Spending and Saving asks: every answer on the grown-up's page is right, every price is under what the child has, three different things, whole weeks", bad.slice(0, 5));
    bad = [];
    for (let wk = 1; wk <= 40; wk++) { const g = NB.generate("zed", ctx("zed", stage(13, 15), LIB, "week" + wk)), t = text(pageOf(g.student));
      const bu = /you get \$(\d+)\. Your plan: save \$(\d+) and give \$(\d+)\. Then you spend \$(\d+) on a snack/.exec(t), it = /You put \$(\d+) in a savings account that pays (\d+) percent/.exec(t), bo = /You borrow \$(\d+)\. You pay back \$(\d+) every month for (\d+) months/.exec(t);
      if (!bu || !it || !bo || bu[1] - bu[2] - bu[3] - bu[4] < 1 || (it[1] * it[2]) % 100 || bo[2] * bo[3] <= +bo[1]) bad.push(wk); }
    ok(!bad.length, "40 weeks of Budget, Interest and Borrowing asks: money is always left after the snack, the interest is whole dollars, and paying back always costs more than was borrowed", bad.slice(0, 5)); }
  { // without the card backs the page still prints; the grown-up is pointed to the cards
    const c0 = ctx("zed", stage(8, 8), LIB); delete c0.letterSounds; const g = NB.generate("zed", c0);
    ok((pageOf(g.student).match(/class="ms-item"/g) || []).length === 8 && /The back of each drill card says which it is/.test(text(g.parent)), "no card backs handed over: the sort still prints, and the grown-up's page points to the drill cards"); }
  { const other = [{ subject: "Colors", prompt: "Red", status: "active" }], kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", LIB], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }]];
    ok(kids.every(([k, ex]) => J(NB.generate(k, ctx(k, other, ex))) === J(OLD.generate(k, ctx(k, other, ex)))), "with no Money cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4 and 7–8) builds exactly as before");
    ok(kids.slice(4).every(([k, ex]) => pageOf(NB.generate(k, ctx(k, stage(8, 11), ex)).student)), "the library notebook of every grade band takes the page"); }
  { // tablet: the page has its own name and can be given a day
    const c1 = ctx("zed", stage(8, 10), Object.assign({ nbPageTags: true }, LIB)), g = NB.generate("zed", c1), p = pageOf(g.student);
    ok(/^<div class="page" data-nb-day="week" data-nb-name="Money sense"/.test(p), "on the tablet the page is tagged “Money sense”, any time this week", p.slice(0, 90));
    const wp = (NB.weekPages("zed", ctx("zed", stage(8, 10), LIB)) || []).filter(x => /money/i.test(x.label));
    ok(wp.length === 1 && wp[0].label === "Money sense" && wp[0].emoji === "💰", "the Notebook tab's Extra pages menu offers it a day, with its own picture", wp); }
}

console.log("\n5. The fixture");
ok(!/MONEYSENSE|MSN_PRE|_msnD|Is it a need or a want/.test(OLDHTML.slice(OLDHTML.indexOf("// MONEYPATH_START"), OLDHTML.indexOf("// STARTER_UNITS_END"))) && OLDHTML.length < HTML.length && FX.out(OLDHTML) === OLDHTML, "test_fixtures/money_sense_out.js takes every MONEYSENSE change out of index.html");
ok(!/NB_MONEYSENSE|msWeek|MS_PRE|ms-ask|moneySenseStage/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && /NB_COINPICS_START/.test(OLDNB) && /NB_MONEYCHANGE_START/.test(OLDNB), "…and NB_MONEYSENSE with its 11 hook-up lines out of notebooks.js, leaving the older money blocks");
{ const mp = fs.readFileSync(path.join(__dirname, "test_fixtures", "money_path_out.js"), "utf8"), P = require("./test_fixtures/money_path_out.js");
  ok(/money_sense_out\.js"\)\.out\(s\)/.test(mp) && /money_sense_out\.js"\)\.nb\(s\)/.test(mp) && mp.indexOf("money_sense_out") < mp.indexOf("coin_pics_out") && !/msWeek|mnWeek/.test(P.nb(NBSRC)), "the Money Path's own fixture takes this out first, so the older tests still rebuild “before”"); }
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("money_sense_out.js") >= 0 && typeof FX.controlChain === "string" && FX.controlChain > require("./test_fixtures/coin_pics_out.js").controlChain, "control_chain.js finds it, ahead of the coin pictures'");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

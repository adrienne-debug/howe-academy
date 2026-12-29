// 🏦 MONEY56 — Money Path stages 16–20 for 5th and 6th grade (banks and ways to pay, paychecks and taxes, smart shopping,
// investing, risk, insurance and scams) and the weekly Money Sense notebook page going on with them. Adrienne 2026-12-25:
// "Build all five pieces" (her tap on the card under the check of the all-grade units for 5th–6th holes; piece 3, money);
// her rules: the notebook comes from a unit that is on and never runs ahead of the drill (2026-12-18); "we actually need to
// merge these overlaps and make sure current families have credit for what they have done" (2026-12-24).
// Made-up cards only. Run: node test_money_56.js
//   1. index.html: one MONEY56 block, dated; 5 stages with 90 Money cards; every number answer worked out again here;
//      stages 1–15 and their cards untouched
//   2. shared, not copied: Stage 18's unit price, sales and tip cards are the Ratios, Percents & Negative Numbers Path's own
//   3. a family that already has the path gets the stages through ＋ Add the new stages; no child's place is written;
//      a kid can join at stage 16 or 18; a child who has a shared card already is not given it twice; targeted writes
//   4. the drill card draws no coin
//   5. the notebooks: the Money Sense page for a kid with a stage 16–20 card, asking only what the drill has reached;
//      answers on the grown-up's page only; a child on stages 1–15 prints exactly as before
//   6. the fixture: test_fixtures/money_56_out.js takes it all out (control_chain.js finds it)
//   7. the places that build from the unit list
const fs = require("fs"), path = require("path");
const FX = require("./test_fixtures/money_56_out.js");
const M78 = require("./test_fixtures/money_78_out.js");   // 🎓 MONEY78 (stages 21–24, 2026-12-28) is newer: taken out first, so this file tests stages 16–20 as they were
const HTML = M78.out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), NBSRC = M78.nb(require("./test_fixtures/look_back_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")));
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const PRE = { 16: "Banking: ", 17: "Paycheck: ", 18: "Shopping: ", 19: "Investing: ", 20: "Risk: " };
const LABELS = ["Banks and ways to pay", "Paychecks and taxes", "Smart shopping", "Investing", "Risk, insurance and scams"];
const SHARE = "Ratios and Percents";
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
      mon: { monVis, monPic, MON_STAGES, MSN_PRE, M56_PRE: (typeof M56_PRE === "object") ? M56_PRE : null, M56_SHARE: (typeof M56_SHARE === "object") ? M56_SHARE : null },
      rpnVis: (typeof rpnVis === "function") ? rpnVis : null };`)(G, db);
  w.G = G; return w;
}
const LIST = "// STARTER_UNITS_END", ALL = "// RATIOPATH_END\n";

console.log("\n1. index.html");
const A = "// MONEY56_START", B = "// MONEY56_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) === HTML.indexOf("// MONEYSENSE_END\n") + "// MONEYSENSE_END\n".length && HTML.indexOf(B) < HTML.indexOf("const STARTER_UNITS={"), "one MONEY56 block, right under the money sense stages' and above the starter list");
ok(/2026-12-25/.test(blk) && /NOTES_app_blocks\.md § MONEY56/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; nothing in the block writes; no 🔀");
const w = boot(HTML, ALL), old = boot(OLDHTML, ALL), alone = boot(HTML, LIST);
const u = w.STARTER_UNITS.money_path(), u0 = old.STARTER_UNITS.money_path(), ua = alone.STARTER_UNITS.money_path(), M = w.mon;
ok(u.starterVer === 4 && u0.starterVer === 3 && u.id === "money_path" && u.title === "Money Path", "the Money Path is version 4 (it was 3)");
ok(J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]) && J(u.stages.slice(15).map(s => s.label)) === J(LABELS) && J(u.stages.slice(0, 15)) === J(u0.stages), "stages 16–20 follow Borrowing, in order; stages 1–15 as they were", u.stages.map(s => s.label));
const money = u.decks[1].cards, money0 = u0.decks[1].cards, sN = money.filter(c => c.stage >= 16);
ok(u0.decks.length === 2 && J(u.decks[0]) === J(u0.decks[0]) && u.decks[1].key === "Money" && J(money.slice(0, money0.length)) === J(money0) && money0.length === 170 && sN.length === 90 && J(money.slice(money0.length)) === J(sN), "the Coins deck and the 170 older Money cards are untouched (name, back, family, stage, order); 90 new Money cards follow them", [money0.length, money.length]);
ok(sN.every((c, i) => c.order === money0[money0.length - 1].order + 1 + i) && new Set(money.map(c => c.name)).size === money.length && sN.every(c => !/[.$#\[\]\/%]/.test(c.name) && c.def && c.family), "the new cards carry on the running order; names are unique and legal keys (no $ . or %)");
ok(J(M.M56_PRE) === J(PRE) && Object.keys(PRE).every(n => M.MSN_PRE[n] === PRE[n]) && sN.every(c => c.name.indexOf(PRE[c.stage]) === 0 && Object.keys(M.MSN_PRE).every(n => +n === c.stage || c.name.indexOf(M.MSN_PRE[n]) !== 0)) && money0.every(c => Object.keys(PRE).every(n => c.name.indexOf(PRE[n]) !== 0)), "every new card's name starts with its own stage's words, and no older card's does");
ok(J([16, 17, 18, 19, 20].map(n => sN.filter(c => c.stage === n).length)) === J([19, 19, 11, 20, 21]) && sN.every((c, i) => !i || c.stage >= sN[i - 1].stage), "19 · 19 · 11 · 20 · 21 Money cards, stage by stage");
{ // every number answer, worked out again from the numbers in the question
  const by = n => sN.find(c => c.name.indexOf(n) >= 0), nums = c => (c.name.match(/\d+/g) || []).map(Number), val = c => parseInt(c.def, 10);
  const checks = [["and you deposit", n => n[0] + n[1]], ["with your debit card, so what is the balance", n => n[0] - n[1]], ["and take out", n => n[0] + n[1] - n[2]], ["how much are you short", n => n[1] - n[0]],
    ["so what is your gross pay", n => n[0] * n[1]], ["is taken out, so what is your net pay", n => n[0] - n[1]], ["percent is taken out for taxes", n => n[0] - n[0] * n[1] / 100], ["so what do you earn in", n => n[0] * n[1] * n[2]],
    ["each, so how much do you pay", n => n[0] * n[1]], ["so what is your gain", n => n[1] - n[0]], ["so what is your loss", n => n[0] - n[1]], ["dollar dividend", n => n[0] * n[1]], ["percent in a year", n => n[0] + n[0] * n[1] / 100],
    ["a month, so how much is it for a year", n => n[0] * 12], ["how much does the insurance pay", n => n[0] - n[1]], ["deductible is 500 dollars, so how much do you pay", n => Math.min(n[0], n[1])]];
  const bad = checks.filter(([q, f]) => { const c = by(q); return !c || f(nums(c)) !== val(c) || !/^\d+ dollars(\.|$)/.test(c.def); }).map(x => x[0]);
  ok(checks.length === 16 && !bad.length && sN.filter(c => /\d/.test(c.name)).length === 16, "16 number cards: every back is worked out again here from the numbers in its own question", bad);
  ok(sN.filter(c => /\d/.test(c.name)).every(c => !new RegExp("(^|\\D)" + parseInt(c.def, 10) + " dollars").test(c.name) || /how much do you pay\?$/.test(c.name)), "no question holds its own answer (but the one where the whole cost is yours to pay)", sN.filter(c => /\d/.test(c.name) && new RegExp("(^|\\D)" + parseInt(c.def, 10) + " dollars").test(c.name)).map(c => c.name)); }
ok(sN.every(c => !/\b(20\d\d|percent tax|\d+,\d{3})\b/.test(c.def) && !/\d/.test(c.def) === !/\d/.test(c.name)), "no year, rate or limit that changes from year to year is on a card: a back has a number only where its question has one");
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "money_path").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO), "every other starter unit, every hook-up row and every How-to is unchanged");
{ const add = " Then, for 5th and 6th grade: banks and ways to pay, paychecks and taxes, smart shopping (unit prices, sales and tips, on cards shared with the Ratios, Percents & Negative Numbers Path), investing, and risk, insurance and scams.";
  ok(u.desc.indexOf(add) > 0 && u.desc.replace(add, "") === u0.desc, "the unit's description names the new stages"); }

console.log("\n2. Shared, not copied");
{ const r = w.STARTER_UNITS.ratio_path(), rd = r.decks.find(d => d.key === SHARE), sd = u.decks[2], sh = sd ? sd.cards : [];
  ok(u.decks.length === 3 && sd.key === SHARE && J([sd.mode, sd.introCap, sd.groupBy]) === J([rd.mode, rd.introCap, rd.groupBy]), "the Money Path has a third deck, the other unit's own “Ratios and Percents”, in that deck's own style (flip, two new at a time)");
  ok(sh.length === 16 && sh.every(c => c.stage === 18 && rd.cards.some(x => x.name === c.name && x.def === c.def && x.family === c.family)), "16 cards, every one that unit's own card: same deck, same name, same back, same family — one card, credit in both units", sh.filter(c => !rd.cards.some(x => x.name === c.name)).map(c => c.name));
  const fam = f => sh.filter(c => c.family === f), all = f => rd.cards.filter(c => c.family === f);
  ok(J(fam("The better buy")) !== "[]" && fam("The better buy").length === all("The better buy").length && fam("Sales").length === all("Sales").length && fam("Tips and tax").length === all("Tips and tax").length && J([...new Set(sh.map(c => c.family))]) === J(M.M56_SHARE.map(x => x[0])), "all of its better buy, sales, and tips and tax cards, in teaching order: unit rates, using one, the better buy, sales, tips and tax", [...new Set(sh.map(c => c.family))]);
  ok(fam("Unit rates").length === 2 && fam("Using a unit rate").length === 2 && fam("Unit rates").concat(fam("Using a unit rate")).every(c => / dollars /.test(c.name)) && all("Unit rates").filter(c => !/ dollars /.test(c.name)).every(c => !sh.some(x => x.name === c.name)), "of its unit rate cards, only the money ones (dollars per pound, dollars per hour), not miles or pages");
  ok(sh.every((c, i) => c.order === money[money.length - 1].order + 1 + i), "they are numbered after every Money card, so Stage 18's own words come first");
  ok(sN.every(c => !rd.cards.some(x => x.name === c.name)) && sh.every(c => !money.some(x => x.name === c.name)), "no Money card has the name of a card on that deck: nothing is written twice");
  ok(ua.decks.length === 2 && J(ua.decks[1]) === J(u.decks[1]) && J(ua.stages) === J(u.stages), "a tree where that unit is not in sight: the same Money cards and stages, and no third deck (Stage 18 keeps its own words)");
  const others = Object.keys(w.STARTER_UNITS).filter(k => k !== "money_path" && k !== "ratio_path").filter(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).some(d => d.key === SHARE || d.key === "Money" || d.key === "Coins"); } catch (e) { return false; } });
  ok(!others.length, "no third unit holds a Money, Coins or Ratios and Percents deck", others); }

console.log("\n3. Getting the stages (a child already on the path keeps their place and credit)");
{ const R = w._suUnitDiff(JSON.parse(J(u0)), u);
  ok(R.cards === 106 && J(R.stages) === J(LABELS.map((l, i) => ({ n: 16 + i, label: l }))) && R.decks.length === 2 && R.decks[0].key === "Money" && R.decks[0].added === 90 && R.decks[1].key === SHARE && R.decks[1].isNew && R.decks[1].added === 16 && R.backsMine === 0, "a family's version 3 copy: ＋ Add the new stages offers 90 Money cards, the shared deck's 16 and Stages 16–20, nothing else", [R.cards, R.stages, R.decks]);
  ok(R.writes.length === 96 && R.writes.every(x => /^unitStudies\/money_path\/(decks\/1\/cards\/\d+|decks\/2|stages\/\d+)$/.test(x.path)) && R.writes.filter(x => /cards\/\d+$/.test(x.path)).every(x => +x.path.split("/").pop() >= 170) && R.writes.filter(x => /stages\/\d+$/.test(x.path)).every(x => +x.path.split("/").pop() >= 15),
    "…as 96 targeted writes: one per new Money card, one for the new deck, one per new stage — never an older card, an older stage, a child's place (kidStage) or a child's cards (mastery)", R.writes.map(x => x.path).slice(0, 4));
  { const mine = JSON.parse(J(u0)); mine.kidStage = { kida: 3, kidb: 15 }; mine.enrolled = { kida: true, kidb: true };
    const R2 = w._suUnitDiff(mine, u);
    ok(R2.writes.length === 96 && R2.writes.every(x => !/kidStage|enrolled|mastery/.test(x.path)), "a copy with a child on stage 3 and one on stage 15: the same 96 writes, nobody's place is touched"); }
  ok(w._suUnitDiff(JSON.parse(J(u)), u).writes.length === 0, "a copy that already has them: nothing to add");
  const WR = /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/money_path\/(kidStage|enrolled)\/kida)$/;
  { const x = boot(HTML, ALL); x.G.unitStudies.money_path = x.STARTER_UNITS.money_path(); x.unitStageFormOpen("money_path", "kida"); x.unitStageFormSet("stage", "16"); x.unitStageEnroll();
    const it = (x.G.masteryData.kida || []).filter(i => i.status === "introduction").map(i => i.subject + ":" + i.prompt);
    ok(J(it) === J(sN.slice(0, 2).map(c => "Money:" + c.name)) && x.G.writes.length > 0 && x.G.writes.every(y => WR.test(y[1])), "a kid put on at stage 16 (a 5th or 6th grader new to the path) starts with the first two bank cards; targeted writes only", [it, x.G.writes.map(y => y[1])]); }
  { const x = boot(HTML, ALL); x.G.unitStudies.money_path = x.STARTER_UNITS.money_path(); x.unitStageFormOpen("money_path", "kida"); x.unitStageFormSet("stage", "18"); x.unitStageEnroll();
    const md = x.G.masteryData, it = md.kida || [], s18 = sN.filter(c => c.stage === 18), sh = u.decks[2].cards;
    ok(J(it.filter(i => i.status === "introduction").map(i => i.subject + ":" + i.prompt)) === J(s18.slice(0, 2).map(c => "Money:" + c.name).concat(sh.slice(0, 2).map(c => SHARE + ":" + c.name))) && it.length === 4 && x.G.writes.every(y => WR.test(y[1])), "a kid put on at stage 18 starts with two shopping words and the first two shared cards (dollars per pound, dollars per hour); targeted writes only", [it.length, it.filter(i => i.status === "introduction").map(i => i.prompt)]);
    ok((md.kida_settings.cat_modes || {})[SHARE] === "flip" && /^3 dollars per pound/.test(((md.kida_settings || {}).definitions || {})[sh[0].name] || "") && J(((md.kida_settings || {}).cat_instructions || {})[SHARE]) === J(w.STARTER_HOWTO[SHARE].main), "the shared cards come with that deck's own style, backs and How-to"); }
  { // a child who already has the other unit's cards: not given them twice, and their progress stays
    const sh = u.decks[2].cards, have = sh.slice(0, 5).map((c, i) => ({ id: "r" + i, subject: SHARE, prompt: c.name, status: "active", level: 3 }));
    const x = boot(HTML, ALL, { mastery: { kida: JSON.parse(J(have)) } }); x.G.unitStudies.money_path = x.STARTER_UNITS.money_path(); x.unitStageFormOpen("money_path", "kida"); x.unitStageFormSet("stage", "18"); x.unitStageEnroll();
    const it = x.G.masteryData.kida || [], mineNow = it.filter(i => i.subject === SHARE);
    ok(mineNow.length === 7 && new Set(mineNow.map(i => i.prompt)).size === 7 && have.every(h => { const k = it.filter(i => i.subject === SHARE && i.prompt === h.prompt); return k.length === 1 && k[0].status === "active" && k[0].level === 3; }) && J(mineNow.filter(i => i.status === "introduction").map(i => i.prompt)) === J(sh.slice(5, 7).map(c => c.name)), "a child who already holds five of those cards from the other unit: each is there once, with its progress as it was, and the next two they do not have are the new ones", mineNow.map(i => i.prompt)); } }

console.log("\n4. The drill card");
ok(sN.every(c => J(M.monPic(c.name)) === "[]" && M.monVis(c.name) === ""), "a new Money card draws no coin (a question only)");
ok(/"Money":\{main:"Read the question out loud/.test(HTML) && u.decks[2].cards.every(c => M.monPic(c.name) === null), "the Money deck's teaching line still covers these cards; a shared card is not a coin card");
ok(typeof w.rpnVis === "function" && u.decks[2].cards.filter(c => /per (pound|hour)/.test(c.name)).every(c => /<svg/.test(w.rpnVis(c.name))), "a shared unit rate card keeps its own picture (the other unit's table) in the drill");

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MONEY56_START"), e = NBSRC.indexOf("  // NB_MONEY56_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_MONEY56_START") && a === NBSRC.indexOf("  // NB_MONEYSENSE_END\n") + "  // NB_MONEYSENSE_END\n".length && /2026-12-25/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_MONEY56 block right under NB_MONEYSENSE, dated, writes nothing");
  { const m = /var M5_PRE = (\[\[[\s\S]*?\]\]);/.exec(NBSRC.slice(a, e)), list = m ? JSON.parse(m[1]) : [];
    ok(J(list) === J(Object.keys(PRE).map(n => [+n, PRE[n]])), "the notebook's stage words (M5_PRE) are index.html's (M56_PRE)", list); }
  ok(!/MP_|lvG\(|mplay/.test(NBSRC.slice(a, e)) && NBSRC.split("NB_MONEYSENSE").length === OLDNB.split("NB_MONEYSENSE").length, "the block has no hook-up line of its own: it rides on the Money Sense page's ten");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const W16 = { dates: { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" }, weekDates: "December 14–18, 2026" };
  const C = (p, s) => ({ subject: "Money", prompt: p, status: s || "active" });
  const defs = {}; money.forEach(c => { defs[c.name] = c.def; });
  // pageTurns: null — the page is asked for as a plain weekly page (pages a day would give it a turn)
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKid: kid, nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || 16, weekDates: W16.weekDates, weekData: { dates: W16.dates, tasks: [] }, masteryItems: items, letterSounds: defs, extraPages: {}, pageTurns: null }, extra || {});
  const LIB = { kidName: "Makenzie", grade: "6th grade", notebookType: "lib56" };
  const KIDS = ["julian", "lucy", "zed", "lincoln", "ellis"];
  const gen = (N, kid, items, wk) => N.generate(kid, ctx(kid, items, kid === "zed" ? LIB : null, wk));
  const pageOf = (h) => { const i = h.indexOf('<div class="ms-b"'); if (i < 0) return ""; const s = h.lastIndexOf('<div class="page"', i), j = h.indexOf('<div class="page"', i); return h.slice(s, j < 0 ? h.length : j); };
  const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ");
  const stage = (lo, hi) => money.filter(c => c.stage >= lo && c.stage <= hi).map(c => C(c.name));
  const words = (p) => (p.match(/<div class="ms-word"[^>]*>.*?<\/div>/g) || []).map(x => text(x).trim());
  const asks = (p) => (p.match(/data-ms="\d+"/g) || []).map(x => +x.replace(/\D/g, ""));
  const older = [{ subject: "Coins", prompt: "Penny", status: "active" }].concat(stage(1, 15));
  ok(NB.moneySenseStage(ctx("zed", older)) === 15 && NB.moneySenseStage(ctx("zed", stage(16, 16).slice(0, 1))) === 16 && NB.moneySenseStage(ctx("zed", older.concat(stage(16, 20)))) === 20 && NB.moneySenseStage(ctx("zed", [{ subject: "Vocabulary", prompt: "Banking: What is a balance?", status: "active" }])) === 0,
    "NB.moneySenseStage goes on to 20; a card of another deck with the same words does not count");
  KIDS.forEach(k => {
    // stages 1–15 only: exactly as before
    ok([older, stage(8, 9), stage(10, 15), []].every(items => J(gen(NB, k, items)) === J(gen(OLD, k, items))), k + " · a child with cards of stages 1–15 only (or none): the notebook is exactly as before");
    // stage 16 only
    const i16 = stage(16, 16), g16 = gen(NB, k, i16), p16 = pageOf(g16.student), t16 = text(p16), o16 = gen(OLD, k, i16), w16 = words(p16);
    ok(p16 && /Money Sense/.test(t16) && J(asks(p16)) === J([16, 16]) && /Banking — work it out/.test(t16) && !/class="ms-sort"/.test(p16) && /Talk about it: Ask a grown-up to show you a bank statement/.test(t16), k + " · stage 16 cards only: a Money Sense page with two bank balance asks (different numbers) and the talk line", t16.slice(0, 300));
    ok(w16.length === 5 && w16.every(q => i16.some(c => c.prompt === PRE[16] + q) && !/\d/.test(q)) && /In your own words/.test(t16), k + " · …and five of the child's own word cards to answer in writing (never a number card)", w16);
    ok(w16.every(q => t16.indexOf(defs[PRE[16] + q]) < 0 && text(g16.parent).indexOf(q + " " + defs[PRE[16] + q]) > 0), k + " · the child's page holds no card's back; the grown-up's page has each one");
    ok(g16.student.split('class="page"').length === o16.student.split('class="page"').length + 1 && g16.parent.split('class="page"').length === o16.parent.split('class="page"').length + 1 && o16.student.indexOf("ms-b") < 0, k + " · one page more for the child and one more for the grown-up, nothing else added");
    { const m = /account has \$(\d+)\. You deposit \$(\d+)\. Then you pay \$(\d+) with your debit card/.exec(t16), n = m && m.slice(1).map(Number), all = t16.match(/account has \$\d+\. You deposit \$\d+\. Then you pay \$\d+/g) || [];
      ok(n && n[0] + n[1] - n[2] > 0 && all.length === 2 && all[0] !== all[1] && text(g16.parent).indexOf("$" + n[0] + " + $" + n[1] + " = $" + (n[0] + n[1]) + ". $" + (n[0] + n[1]) + " − $" + n[2] + " = $" + (n[0] + n[1] - n[2]) + ".") > 0 && !/= \$/.test(t16), k + " · the bank ask: the grown-up's answer is worked out from the page's own numbers; the balance never goes below zero", n); }
    ok(J(words(pageOf(gen(NB, k, i16, 17).student))) !== J(w16), k + " · the next week asks for other words");
    // stages 16–18: three asks, three words from the newest stage
    const g18 = gen(NB, k, older.slice(0, 20).concat(stage(16, 18))), p18 = pageOf(g18.student), t18 = text(p18), k18 = text(g18.parent);
    ok(J(asks(p18)) === J([16, 17, 18]) && words(p18).length === 3 && words(p18).every(q => money.some(c => c.stage === 18 && c.name === PRE[18] + q)) && !/Investing|insurance/i.test(t18) && /find the unit price on a shelf tag/.test(t18), k + " · through Smart shopping: bank, paycheck and better-buy asks, three shopping words, nothing from a stage the drill has not reached", t18.slice(0, 200));
    { const n = re => { const m = re.exec(t18); return m ? m.slice(1).map(Number) : null; };
      const pc = n(/You work (\d+) hours at \$(\d+) an hour\. \$(\d+) is taken out for taxes/), bb = n(/Store A sells (\d+) [a-z ]+ for \$(\d+)\. Store B sells (\d+) [a-z ]+ for \$(\d+)\./);
      ok(pc && bb && pc[0] * pc[1] - pc[2] > 0 && bb[1] % bb[0] === 0 && bb[3] % bb[2] === 0 && bb[1] / bb[0] !== bb[3] / bb[2] &&
        k18.indexOf(pc[0] + " × $" + pc[1] + " = $" + (pc[0] * pc[1]) + " gross pay. $" + (pc[0] * pc[1]) + " − $" + pc[2] + " = $" + (pc[0] * pc[1] - pc[2]) + " net pay.") > 0 &&
        k18.indexOf("= $" + (bb[1] / bb[0]) + " each. Store B: $" + bb[3] + " ÷ " + bb[2] + " = $" + (bb[3] / bb[2]) + " each. Store " + (bb[1] / bb[0] < bb[3] / bb[2] ? "A" : "B") + " is the better buy.") > 0,
        k + " · the paycheck and better-buy answers are worked out from the page's own numbers; unit prices are whole dollars and never a tie", [pc, bb]); }
    // every stage: sort box + three words + the newest two asks
    const i20 = older.concat(stage(16, 20)), g20 = gen(NB, k, i20), p20 = pageOf(g20.student), t20 = text(p20), k20 = text(g20.parent);
    ok(J(asks(p20)) === J([19, 20]) && /class="ms-sort"/.test(p20) && words(p20).length === 3 && words(p20).every(q => money.some(c => c.stage === 20 && c.name === PRE[20] + q)) && /what kinds of insurance does our family have/.test(t20), k + " · every stage: the sorting box, three words from the newest stage and the newest two asks (Investing, Risk and insurance)", t20.slice(0, 200));
    { const n = re => { const m = re.exec(t20); return m ? m.slice(1).map(Number) : null; };
      const iv = n(/You buy (\d+) shares of a company at \$(\d+) each\. A year later each share is worth \$(\d+)/), ri = n(/Insurance on a bike costs \$(\d+) a month\. The bike is stolen, and a new one costs \$(\d+)\. Your deductible is \$(\d+)/);
      ok(iv && ri && iv[2] > 0 && iv[2] !== iv[1] && ri[1] > ri[2] &&
        k20.indexOf(iv[0] + " × $" + iv[1] + " = $" + (iv[0] * iv[1]) + " paid. " + iv[0] + " × $" + iv[2] + " = $" + (iv[0] * iv[2]) + " now. A " + (iv[2] > iv[1] ? "gain" : "loss") + " of $" + Math.abs(iv[0] * (iv[2] - iv[1])) + ".") > 0 &&
        k20.indexOf("12 × $" + ri[0] + " = $" + (12 * ri[0]) + " for the year. $" + ri[1] + " − $" + ri[2] + " = $" + (ri[1] - ri[2]) + " from the insurance") > 0,
        k + " · the investing and insurance answers are worked out from the page's own numbers (a gain or a loss, never no change)", [iv, ri]); }
    ok(/A warning sign of a scam that I know:/.test(t20) && !/gift cards/.test(t20) && /Scam warning signs: it rushes you/.test(k20), k + " · the child writes a scam warning sign of their own; the list is on the grown-up's page only");
  });
  { // many weeks, one notebook: every ask stays sound
    let bad = [];
    for (let wk = 1; wk <= 40; wk++) { [stage(16, 18), stage(18, 20)].forEach(items => { const g = gen(NB, "zed", items, wk), t = text(pageOf(g.student));
      const m = (re) => { const x = re.exec(t); return x ? x.slice(1).map(Number) : null; };
      const bk = m(/account has \$(\d+)\. You deposit \$(\d+)\. Then you pay \$(\d+)/), pc = m(/You work (\d+) hours at \$(\d+) an hour\. \$(\d+) is taken/), bb = m(/Store A sells (\d+) [a-z ]+ for \$(\d+)\. Store B sells (\d+) [a-z ]+ for \$(\d+)\./), iv = m(/at \$(\d+) each\. A year later each share is worth \$(\d+)/), ri = m(/a new one costs \$(\d+)\. Your deductible is \$(\d+)/);
      if (bk && bk[0] + bk[1] - bk[2] <= 0) bad.push(["bank", wk]); if (pc && pc[0] * pc[1] - pc[2] <= 0) bad.push(["pay", wk]);
      if (bb && (bb[1] / bb[0] === bb[3] / bb[2] || bb[1] % bb[0] || bb[3] % bb[2] || bb[3] <= 0)) bad.push(["buy", wk]);
      if (iv && (iv[1] <= 0 || iv[1] === iv[0])) bad.push(["invest", wk]); if (ri && ri[0] <= ri[1]) bad.push(["risk", wk]);
      if (!bb && !(bk || iv)) bad.push(["no ask", wk]); }); }
    ok(!bad.length, "forty weeks of the library notebook: no balance or pay at or below zero, no tie between the stores, no share worth nothing", bad); }
  { const g = gen(NB, "zed", [C(PRE[19] + "What is a <b>stock</b>?")].concat(stage(19, 19).slice(3)));
    ok(g.student.indexOf("<b>stock</b>") < 0, "a card's words are escaped on the page"); }
}

console.log("\n6. The fixture");
ok(!/MONEY56|M56_|m56Shared|_monDecks15/.test(OLDHTML) && OLDHTML.length < HTML.length && FX.out(OLDHTML) === OLDHTML && !/NB_MONEY56|M5_PRE|msAsk15/.test(OLDNB) && FX.nb(OLDNB) === OLDNB, "test_fixtures/money_56_out.js takes every MONEY56 change out of index.html and notebooks.js");
{ const ms = require("./test_fixtures/money_sense_out.js"), rp = require("./test_fixtures/ratio_path_out.js");
  ok(!/MONEY56|MONEYSENSE/.test(ms.out(HTML)) && !/NB_MONEY56|NB_MONEYSENSE/.test(ms.nb(NBSRC)) && !/MONEY56|RATIOPATH/.test(rp.out(HTML)), "the money sense fixture and the Ratios path's fixture take it out first");
  const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("money_56_out.js") >= 0 && files.indexOf("money_56_out.js") < files.indexOf("money_sense_out.js") && files.indexOf("money_56_out.js") < files.indexOf("ratio_path_out.js") && FX.controlChain > ms.controlChain && FX.controlChain > rp.controlChain, "control_chain.js finds it, ahead of both"); }

console.log("\n7. The places that build from the unit list");
{ const fam = HTML.slice(HTML.indexOf("// UNITFAM_START"), HTML.indexOf("// UNITFAM_END")), svm = HTML.slice(HTML.indexOf("// SURVEYMAP_START"), HTML.indexOf("// SURVEYMAP_END")), gst = HTML.slice(HTML.indexOf("// GRADESTARTS_START"), HTML.indexOf("// GRADESTARTS_END"));
  ok(/measure:\[[^\]]*"money"/.test(fam) && /\["math","[^"]+","Math",\["numbers","measure"\]\]/.test(svm), "the Money Path keeps its family (measuring and shapes) and its Math row on the setup survey: the new stages come with it, no line added");
  ok(/\n  money:\{ "K":\{stage:1,/.test(gst) && blk.indexOf("gradeStart") < 0 && blk.indexOf("GST_AT") < 0, "its grade starts stay in the one grade starts table (this block adds none of its own)");
  ok(NBSRC.split('"week", "Money sense"').length === 6 && once(NBSRC, 'WPD_EMOJI["Money sense"] = "💰"'), "the page keeps its tag “Money sense” in all five notebooks, so the day menu and pages a day name it as before"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

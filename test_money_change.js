// 💵 MONEYCHANGE — Money Path stage 7, Making change, and the Making change box on the notebooks' Date in coins page.
// Andrew's ask 2026-12-23 ("lets add that level to the path", on hearing the path stopped before making change, "like paying
// $1 for a 65¢ snack"); his rule 2026-12-18: the notebook comes from a unit that is on and never runs ahead of the drill.
// Made-up cards only. Run: node test_money_change.js
//   1. index.html: one MONEYCHANGE block, dated; stage 7 with 17 Money cards; every answer worked out again here; stages 1–6 untouched
//   2. a family that already has the path gets the stage through ＋ Add the new stages; a kid can join at stage 7; targeted writes
//   3. the drill card draws the coin you pay with, never the change
//   4. the notebooks: the Making change box only for a kid with a change card, paying only with what the drill has reached;
//      the change is on the grown-up's page only; everyone else prints exactly as before
//   5. the fixture: test_fixtures/money_change_out.js takes it all out (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const FX = require("./test_fixtures/money_change_out.js");
const HTML = require("./test_fixtures/money_sense_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")), NBSRC = require("./test_fixtures/money_sense_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // 💰 MONEYSENSE (2026-12-24: stages 8–15 on this path, its own test_money_sense.js) comes out first, so this file still tests the path as it was
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const WORTH = { penny: 1, nickel: 5, dime: 10, quarter: 25, dollar: 100 };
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
      mon: { monCoin, monVis, monPic, monCents, monAmt, monSay, MON_STAGES, MON_COINS, monFewest: (typeof monFewest === "function") ? monFewest : null } };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// MONEYCHANGE_START", B = "// MONEYCHANGE_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) === HTML.indexOf("// MONEYPATH_END\n") + "// MONEYPATH_END\n".length && HTML.indexOf(B) < HTML.indexOf("const STARTER_UNITS={"), "one MONEYCHANGE block, right under the Money Path's and above the starter list");
ok(/2026-12-23/.test(blk) && /NOTES_app_blocks\.md § MONEYCHANGE/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; nothing in the block writes; no 🔀");
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.money_path(), u0 = old.STARTER_UNITS.money_path(), M = w.mon;
ok(u.starterVer === 2 && u0.starterVer === 1 && u.id === "money_path" && u.title === "Money Path", "the Money Path is version 2 (it was 1)");
ok(J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7]) && u.stages[6].label === "Making change" && J(u.stages.slice(0, 6)) === J(u0.stages), "a 7th stage, Making change; stages 1–6 as they were", u.stages.map(s => s.label));
const money = u.decks[1].cards, money0 = u0.decks[1].cards, s7 = money.filter(c => c.stage === 7);
ok(J(u.decks[0]) === J(u0.decks[0]) && J(money.slice(0, money0.length)) === J(money0) && money.length === money0.length + 17 && s7.length === 17 && J(money.slice(money0.length)) === J(s7), "the Coins deck and the 52 older Money cards are untouched (name, back, family, stage, order); 17 new cards follow them", [money0.length, money.length]);
ok(s7.every((c, i) => c.order === money0[money0.length - 1].order + 1 + i) && new Set(money.map(c => c.name)).size === money.length && s7.every(c => !/[.$#\[\]\/]/.test(c.name) && c.def && c.family), "the new cards carry on the running order; names are unique and legal keys (no $ or .)");
ok(J([...new Set(s7.map(c => c.family))]) === J(["Change from a dime", "Change from a quarter", "Change from a dollar", "The change in coins"]), "four families, smallest first: from a dime, from a quarter, from a dollar, then the change in coins");
{ const chg = s7.filter(c => /^What is your change/.test(c.name)), re = /^What is your change when you pay a (dime|quarter|dollar) for an? (\d+) cent [a-z ]+\?$/;
  ok(chg.length === 13 && chg.every(c => { const m = re.exec(c.name); return m && parseInt(m[2], 10) < WORTH[m[1]] && c.def === (WORTH[m[1]] - parseInt(m[2], 10)) + "¢" && c.family === "Change from a " + m[1]; }), "13 change cards: every back is what was paid minus the price, worked out again here", chg.filter(c => !re.test(c.name)).map(c => c.name));
  ok(chg.every(c => { const m = re.exec(c.name); return /^(8|11|18)/.test(m[2]) === / for an /.test(c.name); }) && chg.some(c => / for an /.test(c.name)), "“an 8 cent bead”, “a 7 cent sticker”: the little word fits the number");
  ok(chg.some(c => c.name === "What is your change when you pay a dollar for a 65 cent snack?" && c.def === "35¢"), "his example is a card: a dollar for a 65 cent snack → 35¢");
  const fw = s7.filter(c => /^Which coins make/.test(c.name)), val = { penny: 1, pennies: 1, nickel: 5, nickels: 5, dime: 10, dimes: 10, quarter: 25, quarters: 25 };
  const read = d => { let t = 0, n = 0; d.replace(/(\d+) (\w+)/g, (x, k, c) => { t += k * val[c]; n += +k; return x; }); return [t, n]; };
  const least = c => { const b = [0]; for (let v = 1; v <= c; v++) b[v] = 1 + Math.min(...[1, 5, 10, 25].filter(x => x <= v).map(x => b[v - x])); return b[c]; };
  ok(fw.length === 4 && fw.every(c => { const m = /^Which coins make (\d+) cents of change with the fewest coins\?$/.exec(c.name), r = read(c.def); return m && r[0] === +m[1] && r[1] === least(+m[1]); }), "4 “which coins” cards: each back adds up to the change and no smaller handful of coins would", fw.map(c => c.name + "=" + c.def));
  ok(s7.every(c => c.name.indexOf(c.def) < 0 && !new RegExp("(^|\\D)" + parseInt(c.def, 10) + " cent").test(c.name)), "no question holds its own answer");
  ok(M.monFewest && J(M.monFewest(41)) === J(["Quarter", "Dime", "Nickel", "Penny"]) && J(M.monFewest(0)) === "[]", "monFewest: 41 → quarter, dime, nickel, penny"); }
ok(J(Object.keys(w.STARTER_UNITS)) === J(Object.keys(old.STARTER_UNITS)) && Object.keys(old.STARTER_UNITS).filter(k => k !== "money_path").every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH), "every other starter unit and every hook-up row is unchanged");
ok(/making change \(pay a dollar for a 65¢ snack\)/.test(u.desc) && u.desc.replace(", then making change (pay a dollar for a 65¢ snack)", "") === u0.desc, "the unit's description names the new stage");

console.log("\n2. Getting the stage");
{ const R = w._suUnitDiff(JSON.parse(J(u0)), u);
  ok(R.cards === 17 && J(R.stages) === J([{ n: 7, label: "Making change" }]) && R.decks.length === 1 && R.decks[0].key === "Money" && R.decks[0].added === 17 && R.backsMine === 0, "a family's version 1 copy: ＋ Add the new stages offers 17 Money cards and Stage 7, nothing else", [R.cards, R.stages, R.decks]);
  ok(R.writes.length === 18 && R.writes.every(x => /^unitStudies\/money_path\/(decks\/1\/cards\/\d+|stages\/6)$/.test(x.path)), "…as 18 targeted writes: one per new card, one for the stage", R.writes.map(x => x.path).slice(0, 4));
  ok(w._suUnitDiff(JSON.parse(J(u)), u).writes.length === 0, "a copy that already has it: nothing to add");
  const WR = /^(mastery\/kida(_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/money_path\/(kidStage|enrolled)\/kida)$/;
  w.G.unitStudies.money_path = u; w.unitStageFormOpen("money_path", "kida"); w.unitStageFormSet("stage", "7"); w.unitStageEnroll();
  const it = (w.G.masteryData.kida || []).filter(i => i.subject === "Money" && i.status === "introduction").map(i => i.prompt);
  ok(J(it) === J(s7.slice(0, 2).map(c => c.name)) && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a kid put on at stage 7 starts with the first two change-from-a-dime cards; targeted writes only", [it, w.G.writes.map(x => x[1])]); }

console.log("\n3. The drill card");
{ const pic = n => M.monPic(n), q = "What is your change when you pay a quarter for a 15 cent eraser?";
  ok(J(pic(q)) === J(["Quarter"]) && J(pic("What is your change when you pay a dime for a 7 cent sticker?")) === J(["Dime"]) && M.monVis(q).split("<svg").length === 2 && M.monVis(q) === M.monVis("Quarter", 200), "a change card draws the one coin you pay with");
  ok(s7.filter(c => /pay a dollar|^Which coins/.test(c.name)).every(c => J(pic(c.name)) === "[]" && M.monVis(c.name) === ""), "a dollar card and a “which coins” card draw nothing (no dollar is drawn, and the coins are the answer)");
  ok(s7.every(c => !/¢|\d/.test(M.monVis(c.name).replace(/<[^>]+>/g, ""))), "no picture shows the change"); }

console.log("\n4. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MONEYCHANGE_START"), e = NBSRC.indexOf("  // NB_MONEYCHANGE_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_MONEYCHANGE_START") && a === NBSRC.indexOf("  // NB_MONEYPATH_END\n\n") + "  // NB_MONEYPATH_END\n\n".length && /2026-12-23/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_MONEYCHANGE block right under NB_MONEYPATH, dated, writes nothing");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const wk = (dates, weekDates) => ({ dates, weekDates });
  const W16 = wk({ monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" }, "December 14–18, 2026");
  const W1 = wk({ monday: "June 1", tuesday: "June 2", wednesday: "June 3", thursday: "June 4", friday: "June 5" }, "June 1–5, 2026");
  const W28 = wk({ monday: "September 28", tuesday: "September 29", wednesday: "September 30", thursday: "October 1", friday: "October 2" }, "September 28 – October 2, 2026");
  const C = (sub, p, s) => ({ subject: sub, prompt: p, status: s || "active" });
  const ctx = (kid, items, extra, W) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: "week16", weekDates: (W || W16).weekDates, weekData: { dates: (W || W16).dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
  const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, " ◯ ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const LIB = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
  const gen = (N, kid, items, W) => kid === "zed" ? N.generate("zed", ctx("zed", items, LIB, W)) : N.generate(kid, ctx(kid, items, null, W));
  const GUIDE = { julian: "Grown-Up Guide — Date in Coins", lucy: "Teaching Companion — Date in Coins", zed: "Parent guide — Date in Coins" };
  const base = ["Penny", "Nickel", "Dime", "Quarter"].map(c => C("Coins", c)).concat(["penny", "nickel", "dime", "quarter"].map(c => C("Money", "How much is a " + c + " worth?")), [C("Money", "How many cents are in a dollar?")]);
  const card = (pay) => C("Money", s7.find(c => c.name.indexOf("pay a " + pay + " for") > 0).name, "introduction");
  const box = (pg) => { const i = pg.indexOf('<div class="mn-change"'); return i < 0 ? "" : pg.slice(i, pg.indexOf("  </div>\n", i)); };
  ["julian", "lucy", "zed"].forEach(k => {
    // no change card yet: the page is the page from before
    ok(J(gen(NB, k, base)) === J(gen(OLD, k, base)) && gen(NB, k, base).student.indexOf("mn-change") < 0, k + " · all six older stages but no change card: the notebook is exactly as before (no Making change box)");
    // dime only: a week of dates 14–18 has no price under a dime → no box; a week of 1–5 has
    const dime = base.concat([card("dime")]);
    ok(J(gen(NB, k, dime)) === J(gen(OLD, k, dime)), k + " · change from a dime only, dates 14–18: nothing costs less than a dime, so no box");
    const g1 = gen(NB, k, dime, W1), b1 = text(box(page(g1.student, "Date in Coins — Week")));
    ok(/Tuesday A sticker costs 2¢ \. You pay with ◯ a dime\. My change: ¢/.test(b1) && /Thursday A sticker costs 4¢ \. You pay with ◯ a dime\./.test(b1) && (b1.match(/A sticker costs/g) || []).length === 2 && !/quarter|dollar/.test(b1), k + " · …dates 1–5: Tuesday's and Thursday's dates are prices, paid with a dime (drawn)", b1);
    // quarter reached
    const qtr = dime.concat([card("quarter")]), g2 = gen(NB, k, qtr), p2 = page(g2.student, "Date in Coins — Week"), b2 = text(box(p2)), k2 = text(page(g2.parent, GUIDE[k]));
    ok(/Tuesday A sticker costs 15¢ \. You pay with ◯ a quarter\./.test(b2) && /Thursday A sticker costs 17¢ \. You pay with ◯ a quarter\./.test(b2) && box(p2).split("<svg").length === 3, k + " · with a quarter card, dates 14–18: the 15th and the 17th, paid with a quarter", b2);
    ok(!/\b10¢|\b8¢|−|=/.test(b2) && /Tuesday · change A quarter is 25¢\. 25¢ − 15¢ = 10¢\. Count up from 15¢ to 25¢/.test(k2) && /Thursday · change A quarter is 25¢\. 25¢ − 17¢ = 8¢\./.test(k2), k + " · the child's box holds no answer; the grown-up's page has 25¢ − 15¢ = 10¢", k2.slice(-400));
    ok(p2.indexOf('class="mn-change"') > p2.indexOf('class="mn-date"') && (p2.match(/class="mn-row"/g) || []).length === 5 && J(Object.keys(g2)) === J(Object.keys(gen(OLD, k, qtr))) && g2.student.split('<div class="page-label">').length === gen(OLD, k, qtr).student.split('<div class="page-label">').length, k + " · the box sits under the five date rows; no page is added");
    { const strip = h => h.replace(/  <div class="mn-change"[\s\S]*?\n  <\/div>\n/, "").replace(/\n<div style="display:flex;gap:10px;font-size:12px;line-height:1\.5;color:var\(--ink\);"><span style="flex:0 0 150px;font-weight:800;">\w+ · change<\/span><span>[^<]*<\/span><\/div>/g, "");
      const o = gen(OLD, k, qtr);
      ok(strip(g2.student) === o.student && strip(g2.parent) === o.parent, k + " · take the box and its two answer lines away and the notebook is the one from before"); }
    // dates past 25 need the dollar card
    const g3 = gen(NB, k, qtr, W28), b3 = text(box(page(g3.student, "Date in Coins — Week")));
    ok(/Thursday A sticker costs 1¢ \. You pay with ◯ a dime\./.test(b3) && /Friday A sticker costs 2¢/.test(b3) && !/29¢|28¢|30¢/.test(b3), k + " · dates 28, 29, 30 with no dollar card yet: those days are left out (the 1st and 2nd are used)", b3);
    const g4 = gen(NB, k, qtr.concat([card("dollar")]), W28), b4 = text(box(page(g4.student, "Date in Coins — Week"))), k4 = text(page(g4.parent, GUIDE[k]));
    ok(/Tuesday A sticker costs 29¢ \. You pay with a dollar\./.test(b4) && /Thursday A sticker costs 1¢ \. You pay with ◯ a dime\./.test(b4) && /A dollar is 100¢\. 100¢ − 29¢ = 71¢\./.test(k4), k + " · with the dollar card: the 29th is paid with a dollar (no coin drawn), 71¢ back on the grown-up's page", b4);
    ok(J(gen(NB, k, qtr.concat([card("dollar")]), W28)) === J(g4), k + " · a reprint is the same page");
  });
  { const only = [C("Money", card("quarter").prompt)];
    ok(J(gen(NB, "julian", only)) === J(gen(OLD, "julian", only)) && gen(NB, "julian", only).student.indexOf("Date in Coins") < 0, "a change card alone (no coin names, no penny worth): no page, as before"); }
  { const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", LIB], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]], other = [{ subject: "Colors", prompt: "Red", status: "active" }];
    ok(kids.every(([k, ex]) => J(NB.generate(k, ctx(k, other, ex))) === J(OLD.generate(k, ctx(k, other, ex)))), "with no Money cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before"); }
}

console.log("\n5. The fixture");
ok(!/MONEYCHANGE|monFewest|_monChg|Making change/.test(OLDHTML) && OLDHTML.length < HTML.length && FX.out(OLDHTML) === OLDHTML, "test_fixtures/money_change_out.js takes every MONEYCHANGE change out of index.html");
ok(!/NB_MONEYCHANGE|mcAsks|MC_PAY|mn-change/.test(OLDNB) && FX.nb(OLDNB) === OLDNB && /NB_MONEYPATH_START/.test(OLDNB), "…and NB_MONEYCHANGE out of notebooks.js, leaving NB_MONEYPATH");
{ const mp = fs.readFileSync(path.join(__dirname, "test_fixtures", "money_path_out.js"), "utf8"), P = require("./test_fixtures/money_path_out.js");
  ok(/money_change_out\.js"\)\.out\(s\)/.test(mp) && /money_change_out\.js"\)\.nb\(s\)/.test(mp) && !/MONEYPATH|MONEYCHANGE/.test(P.out(["clock_path_out.js", "addsub_path_out.js", "measure_path_out.js", "la_first_out.js"].reduceRight((x, f) => require("./test_fixtures/" + f).out(x), HTML))) && !/mnWeek|mcAsks/.test(P.nb(NBSRC)), "the Money Path's own fixture takes this out first, so the older tests still rebuild “before”"); }
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("money_change_out.js") >= 0 && typeof FX.controlChain === "string" && FX.controlChain > require("./test_fixtures/money_path_out.js").controlChain, "control_chain.js finds it, ahead of the Money Path's");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

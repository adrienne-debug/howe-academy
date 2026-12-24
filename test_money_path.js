// 🪙 MONEYPATH — the Money Path: coins as a unit with a drill, and the notebooks' weekly "Date in coins" page that follows it.
// Andrew's ask 2026-12-18 ("if today was like the 5th, then they used pennies to make that. And then because it was 5, they used
// a nickel. So it taught money by using the date … you could even do it for how many days are in a year") and his rule the same
// day (everything in the notebook comes from a unit that is on and feeds the drill). Made-up cards only. Run: node test_money_path.js
//   1. index.html: one MONEYPATH block, dated; 6 stages; a Coins flash deck and a Money flip deck; every total added up again here
//   2. a new kid joins at stage 1 (coin names) and at stage 2 (what a coin is worth); targeted writes only
//   3. the drill card: the coins are drawn, never their total; a Money back is shown plain with "tap to see the answer"
//   4. the notebooks: Pre-K, Lucy's and the library print the Date in coins page with ONLY the coins the drill has reached;
//      the answers are on the grown-up's page only; a kid with no Coins / Money cards prints exactly as before
//   5. the fixture: test_fixtures/money_path_out.js takes MONEYPATH out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/money_change_out.js").out(require("./test_fixtures/coin_pics_out.js").out(require("./test_fixtures/clock_path_out.js").out(require("./test_fixtures/addsub_path_out.js").out(require("./test_fixtures/measure_path_out.js").out(require("./test_fixtures/la_first_out.js").out(require("./test_fixtures/money_sense_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))))))));   // 🪙 COINPICS (2026-12-23: real coin pictures, its own test_coin_pics.js) comes out first of all, so this file still tests the drawn coin that is kept behind them · 💵 MONEYCHANGE (2026-12-23: stage 7 on this path, its own test_money_change.js) comes out last, so this file still tests the six stages · 🕐 CLOCKPATH (a later path: it added Clock to the answer-card line) comes out first · ➕ ADDSUBPATH (later still: it added to the same answer-card line) comes out before the Clock Path · 📝 LAFIRST (later still: it added Sentences and Words to the answer-card line) comes out first of all · 💰 MONEYSENSE (2026-12-24: stages 8–15, its own test_money_sense.js) comes out before everything
const NBSRC = require("./test_fixtures/money_change_out.js").nb(require("./test_fixtures/coin_pics_out.js").nb(require("./test_fixtures/money_sense_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))));   // 💵 NB_MONEYCHANGE (2026-12-23) rides on this block: taken out here, tested in test_money_change.js
const OLDHTML = require("./test_fixtures/money_path_out.js").out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const WORTH = { Penny: 1, Nickel: 5, Dime: 10, Quarter: 25 }, COINS = Object.keys(WORTH);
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll,
      mon: (typeof monCoin === "function") ? { monCoin, monVis, monPic, monCents, monAmt, monSay, MON_STAGES, MON_COINS } : null };`)(G, db);
  w.G = G; return w;
}
// "1 dime, 1 nickel and 2 pennies" → cents, read from the words alone
function centsOf(words) {
  let t = 0; String(words).replace(/(\d+) (penn(?:y|ies)|nickels?|dimes?|quarters?)/g, (m, n, c) => { t += parseInt(n, 10) * (/^p/.test(c) ? 1 : /^n/.test(c) ? 5 : /^d/.test(c) ? 10 : 25); return m; });
  return t;
}
const amt = c => c < 100 ? c + "¢" : "$" + Math.floor(c / 100) + "." + ("0" + c % 100).slice(-2);

console.log("\n1. index.html");
const A = "// MONEYPATH_START", B = "// MONEYPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one MONEYPATH block, inside STARTER_UNITS");
ok(/2026-12-18/.test(blk) && /NOTES_app_blocks\.md § MONEYPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
const w = boot(HTML), u = w.STARTER_UNITS.money_path && w.STARTER_UNITS.money_path(), M = w.mon;
ok(u && u.id === "money_path" && u.starter === "money_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Money Path", "a new starter path: money_path, starterVer 1");
ok(J(u.stages.map(s => s.label)) === J(["Coin names", "What each coin is worth", "Trading up", "Counting coins together", "Quarters & the dollar", "Dollars & cents"]) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6]), "6 stages, youngest first", u.stages.map(s => s.label));
const coinsDeck = u.decks[0], moneyDeck = u.decks[1], cards = moneyDeck.cards, back = {}; cards.forEach(c => back[c.name] = c.def);
ok(u.decks.length === 2 && coinsDeck.key === "Coins" && coinsDeck.mode === "flash" && moneyDeck.key === "Money" && moneyDeck.mode === "flip" && u.decks.every(d => d.introCap === 2 && d.groupBy === "family"), "two decks: Coins (flash) and Money (flip), two new cards at a time");
ok(J(coinsDeck.cards.map(c => c.name)) === J(COINS) && coinsDeck.cards.every(c => c.stage === 1 && !c.def), "the Coins deck is the four coin names, all in stage 1 (penny and nickel first)");
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 2 && c.stage <= 6) && cards.every((c, i) => !i || c.stage >= cards[i - 1].stage) && u.stages.every(s => coinsDeck.cards.concat(cards).some(c => c.stage === s.n)), "every Money card has a question, an answer, a family and a stage; in stage order; every stage has cards", u.stages.map(s => cards.filter(c => c.stage === s.n).length));
{ const all = coinsDeck.cards.concat(cards), ord = all.map(c => c.order).sort((a, b) => a - b);
  ok(new Set(all.map(c => c.name)).size === all.length && all.every(c => !/[.$#\[\]\/]/.test(c.name)) && ord.every((o, i) => o === i + 1), "card names unique, legal keys, one running order", all.length); }
// the answers, worked out again here from the question's own words
ok(COINS.every(c => back["How much is a " + c.toLowerCase() + " worth?"] === WORTH[c] + "¢" && back["Which coin is worth " + WORTH[c] + (WORTH[c] === 1 ? " cent?" : " cents?")] === c), "each coin's worth, both ways (penny 1¢, nickel 5¢, dime 10¢, quarter 25¢)");
{ const trade = cards.filter(c => /^How many (pennies|nickels|dimes|quarters) make a /.test(c.name));
  const unit = { pennies: 1, nickels: 5, dimes: 10, quarters: 25 }, whole = { nickel: 5, dime: 10, quarter: 25, dollar: 100 };
  ok(trade.length === 9 && trade.every(c => { const m = /^How many (\w+) make a (\w+)\?$/.exec(c.name); return m && unit[m[1]] * parseInt(c.def, 10) === whole[m[2]]; }), "trading up: every \"how many … make a …\" answer multiplies out (5 pennies = a nickel … 4 quarters = a dollar)", trade.map(c => c.name + "=" + c.def));
  ok(back["Two dimes and how many nickels make a quarter?"] === "1" && back["How many cents are in a dollar?"] === "100", "two dimes and one nickel make a quarter; 100 cents in a dollar"); }
{ const count = cards.filter(c => /^How much is \d/.test(c.name));
  ok(count.length === 25 && count.every(c => amt(centsOf(c.name)) === c.def), "counting coins: all 25 totals add up from the coins named in the question", count.filter(c => amt(centsOf(c.name)) !== c.def).map(c => c.name + "→" + c.def));
  ok(count.filter(c => c.stage === 4).every(c => !/quarter/.test(c.name) && centsOf(c.name) <= 31) && count.filter(c => c.stage === 5).every(c => /quarter/.test(c.name) && centsOf(c.name) < 100) && count.filter(c => c.stage === 6).every(c => centsOf(c.name) > 100 && /^\$\d\.\d\d$/.test(c.def)), "stage 4 counts without quarters (up to 31¢, the dates of a month), stage 5 brings in quarters, stage 6 goes past a dollar"); }
ok(back["How many cents is 1 dollar and 25 cents?"] === "125¢" && back["How many cents is 3 dollars and 52 cents?"] === "352¢" && back["How many dollars and cents is 365 cents?"] === "3 dollars and 65 cents" && back["How do you write 3 dollars and 5 cents?"] === "$3.05" && back["How do you write 75 cents with a dollar sign?"] === "$0.75", "dollars and cents: 125¢, 352¢, 365 cents, $3.05, $0.75");
ok(cards.every(c => c.name.toLowerCase().indexOf(String(c.def).toLowerCase()) < 0 || /^\d+$/.test(c.def)) && cards.filter(c => /^\d+$/.test(c.def)).every(c => !new RegExp("(^|\\D)" + c.def + "(\\D|$)").test(c.name)), "no question holds its own answer");
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "money_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
ok(all.indexOf("Coins") < 0 && all.indexOf("Money") < 0 && !/\n  (Coins|Money):\[/.test(HTML), "no other starter unit (and no built-in list) has a Coins or Money deck");
{ const H1 = w.STARTER_HOWTO["Coins"], H2 = w.STARTER_HOWTO["Money"];
  ok(H1 && H2 && [H1, H2].every(H => H.main.length <= 240 && H.kid.length <= 240 && !COINS.some(c => new RegExp("\\b" + c + "\\b", "i").test(H.kid))), "the two How-tos fit the box and say no answer to the kid", [H1 && H1.main.length, H2 && H2.main.length]); }
ok(!w.UA_ATTACH.money_path && !w.uaLocked(u, "julian") && !w.uaLocked(u, "lucy"), "no hook-up row: nobody has coin cards yet, so every kid joins the plain way (Mom picks the stage)");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.money_path && !old.mon && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "money_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH), "…each one's record is unchanged, and so are the hook-up rows");

console.log("\n2. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/money_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.money_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("money_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Coins" || i.subject === "Money");
  ok(J(it.map(i => i.subject + ":" + i.prompt)) === J(["Coins:Penny", "Coins:Nickel"]) && it.every(i => i.status === "introduction"), "stage 1 (a little one): Penny and Nickel start learning; no Money card yet", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  ok(w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "targeted writes only", w.G.writes.map(x => x[1]));
  w.G.writes.length = 0;
  w.unitStageFormOpen("money_path", "kidb"); w.unitStageFormSet("stage", "2"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Money");
  const defs = (md.kidb_settings || {}).definitions || {};
  ok(J(mx.map(i => i.prompt)) === J(["How much is a penny worth?", "How much is a nickel worth?"]) && mx.every(i => i.status === "introduction"), "stage 2 (a kid who knows the names): the penny's and the nickel's worth start learning", (md.kidb || []).map(i => i.subject + ":" + i.prompt));
  ok(((md.kidb_settings || {}).cat_modes || {}).Money === "flip" && Object.keys(defs).some(k => defs[k] === "1¢") && w.G.writes.every(x => WR.test(x[1])), "Money is a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
}

console.log("\n3. The drill card");
ok(once(HTML, 'if(!bigVis&&(cat==="Coins"||cat==="Money")&&typeof monVis==="function") bigVis=monVis(it.prompt)||"";') && OLDHTML.indexOf("monVis") < 0, "one new line: a Coins or Money card's picture is its coins, drawn");
ok(once(HTML, '||((cat==="Calendar"||cat==="Money")&&_catMode==="flip"&&!!_vocabDef);') && once(OLDHTML, '||(cat==="Calendar"&&_catMode==="flip"&&!!_vocabDef);'), "one changed line: a Money flip card with a back counts as an answer card (as a Calendar card does)…");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain");
ok(once(HTML, 'if(it.subject==="Coins"&&typeof monCoin==="function"&&monCoin(it.prompt,72)) return') && OLDHTML.indexOf('it.subject==="Coins"') < 0, "one new line: tap-the-right-one tiles show the drawn coin");
{ const svg = COINS.map(c => M.monCoin(c, 100));
  ok(svg.every(s => /^<svg /.test(s) && s.split("<svg").length === 2) && new Set(svg).size === 4 && M.monCoin("Dollar", 100) === "" && M.monCoin("", 100) === "", "each coin has its own drawing; any other word draws nothing");
  ok(svg.every(s => !/<text|¢|\d+ ?c\b/i.test(s) && !/>\s*\d+\s*</.test(s)) && COINS.every(c => M.monCoin(c, 100).toLowerCase().indexOf(c.toLowerCase()) < 0), "a drawn coin carries no number and no name (the child says them)");
  const wd = s => parseInt(/width="(\d+)"/.exec(s)[1], 10);
  ok(wd(svg[2]) < wd(svg[0]) && wd(svg[0]) < wd(svg[1]) && wd(svg[1]) < wd(svg[3]) && /stroke-dasharray/.test(svg[2]) && /stroke-dasharray/.test(svg[3]) && !/stroke-dasharray/.test(svg[0]) && !/stroke-dasharray/.test(svg[1]), "real sizes in order (dime < penny < nickel < quarter); ridged edge on the dime and the quarter only");
  ok(svg[0].indexOf(M.MON_COINS.Penny.fill) > 0 && M.MON_COINS.Penny.fill !== M.MON_COINS.Nickel.fill, "the penny is copper, the others silver");
  const v = M.monVis("How much is 2 dimes, 1 nickel and 4 pennies?");
  ok(v.split("<svg").length === 8 && !/29|¢/.test(v.replace(/<svg[\s\S]*?<\/svg>/g, "")) && M.monVis("Penny").split("<svg").length === 2 && M.monVis("How many cents are in a dollar?") === "" && M.monVis("Red") === "", "a counting card draws exactly its coins and never the total; a card with no coins and any other card draw nothing");
  ok(cards.filter(c => /^How much is \d/.test(c.name)).every(c => { const p = M.monPic(c.name); return p && p.reduce((t, x) => t + WORTH[x], 0) === centsOf(c.name); }), "every counting card's drawn coins are the coins its question names"); }

console.log("\n4. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MONEYPATH_START"), e = NBSRC.indexOf("  // NB_MONEYPATH_END\n");
  ok(a > 0 && e > a && once(NBSRC, "// NB_MONEYPATH_START") && /2026-12-18/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_MONEYPATH block, dated, no Firebase");
  { const part = NBSRC.slice(NBSRC.indexOf("  var MN_COINS", a), NBSRC.indexOf("  function mnEsc", a)), mn = new Function(part + "; return mnCoin;")();
    ok(COINS.every(c => [40, 56, 100, 200].every(px => mn(c, px) === M.monCoin(c, px))) && mn("Dollar", 50) === "", "the notebook's coin drawing is the drill's, coin for coin, size for size"); }
  const NB = load(NBSRC);
  const wk = (dates, weekDates) => ({ dates, weekDates });
  const W16 = wk({ monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" }, "December 14–18, 2026");
  const C = (sub, p, s) => ({ subject: sub, prompt: p, status: s || "active" });
  const ctx = (kid, items, extra, W) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: "week16", weekDates: (W || W16).weekDates, weekData: { dates: (W || W16).dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h, label) => { const i = h.indexOf('<div class="page-label">' + label); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10); return h.slice(i, j < 0 ? h.length : j); };
  const text = (h) => h.replace(/<svg[\s\S]*?<\/svg>/g, " ◯ ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const worth = c => C("Money", "How much is a " + c + " worth?");
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Shapes", prompt: "Circle", status: "introduction" }];
  const names = [C("Coins", "Penny"), C("Coins", "Nickel"), C("Coins", "Dime", "introduction"), C("Coins", "Quarter", "introduction")];
  const LIB = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
  const gen = (kid, items, W) => kid === "zed" ? NB.generate("zed", ctx("zed", items, LIB, W)) : NB.generate(kid, ctx(kid, items, null, W));
  const coinsOn = (pg, sec) => { const i = pg.indexOf(sec); if (i < 0) return null; const s = pg.slice(i, pg.indexOf("</span>", pg.indexOf("Coins I can use", i)) ); return s; };
  const usable = (pg) => { const i = pg.indexOf("Coins I can use"); if (i < 0) return -1; return pg.slice(i, pg.indexOf("Draw a circle", i)).split("<svg").length - 1; };

  // coin names only (stage 1): find + draw, no dates yet
  const s1 = [C("Coins", "Penny", "introduction"), C("Coins", "Nickel", "introduction")];
  ["julian", "lucy", "zed"].forEach(k => {
    const g = gen(k, other.concat(s1)), pg = page(g.student, "Date in Coins — Week"), t = text(pg);
    ok(pg && /Circle every penny/.test(t) && /Circle every nickel/.test(t) && /My penny/.test(t) && /My nickel/.test(t) && !/The date in coins/.test(t) && !/¢/.test(t) && g.student.split('<div class="page-label">Date in Coins').length === 2, k + " · coin names only: find the coin and draw the coin; no date rows (he has no worth card yet)", t.slice(0, 300));
    const pp = text(page(g.parent, k === "julian" ? "Grown-Up Guide — Date in Coins" : k === "lucy" ? "Teaching Companion — Date in Coins" : "Parent guide — Date in Coins"));
    const rows = pg.split("Circle every").slice(1).map(r => r.slice(0, r.indexOf("</div></div>")));
    ok(rows.length === 2 && rows.every(r => r.split("<svg").length === 9) && /There (is|are) \d penn/.test(pp) && /There (is|are) \d nickel/.test(pp), k + " · each find row is 8 drawn coins; the count is on the grown-up's page", pp.slice(0, 300));
  });
  { const g = gen("julian", s1), pg = page(g.student, "Date in Coins — Week"), row = pg.split("Circle every")[1], pen = M.monCoin("Penny", 70), n = row.slice(0, row.indexOf("</div></div>")).split(pen).length - 1;
    const pp = text(page(g.parent, "Grown-Up Guide — Date in Coins")), m = /There (?:is|are) (\d) penn/.exec(pp);
    ok(n >= 2 && n <= 4 && m && parseInt(m[1], 10) === n && J(gen("julian", s1)) === J(g), "the grown-up's count is the number of pennies really drawn in the row; a reprint is the same page", [n, m && m[1]]); }

  // pennies only → pennies + nickels → all four: the page follows the worth cards
  const pOnly = names.concat([worth("penny")]), pn = pOnly.concat([worth("nickel")]), four = pn.concat([worth("dime"), worth("quarter")]);
  ["julian", "lucy", "zed"].forEach(k => {
    const g1 = gen(k, pOnly), p1 = page(g1.student, "Date in Coins — Week"), t1 = text(p1);
    ok(usable(p1) === 1 && ["14¢", "15¢", "16¢", "17¢", "18¢"].every(x => t1.indexOf(x) > 0) && ["Monday", "Friday", "December 14"].every(x => t1.indexOf(x) > 0) && !/fewest/.test(t1) && (p1.match(/class="mn-draw"/g) || []).length === 5, k + " · penny worth only: five days, each date as cents with a box to draw in; pennies are the only coin to use", t1.slice(0, 200));
    const k1 = text(page(g1.parent, k === "julian" ? "Grown-Up Guide — Date in Coins" : k === "lucy" ? "Teaching Companion — Date in Coins" : "Parent guide — Date in Coins"));
    ok(/Monday · 14¢ 14 pennies\./.test(k1) && /Friday · 18¢ 18 pennies\./.test(k1) && !/nickel|dime \+|quarter \+/.test(k1.replace(/There (is|are) \d \w+ in the row\./g, "")), k + " · …and the grown-up's line is all pennies", k1.slice(0, 400));
    const g2 = gen(k, pn), k2 = text(page(g2.parent, k === "julian" ? "Grown-Up Guide — Date in Coins" : k === "lucy" ? "Teaching Companion — Date in Coins" : "Parent guide — Date in Coins"));
    ok(usable(page(g2.student, "Date in Coins — Week")) === 2 && /Monday · 14¢ Fewest coins: 2 nickels \+ 4 pennies\./.test(k2) && /Tuesday · 15¢ Fewest coins: 3 nickels\./.test(k2), k + " · with the nickel's worth: nickels come in (the 15th = 3 nickels)", k2.slice(0, 400));
    const g4 = gen(k, four), p4 = page(g4.student, "Date in Coins — Week"), k4 = text(page(g4.parent, k === "julian" ? "Grown-Up Guide — Date in Coins" : k === "lucy" ? "Teaching Companion — Date in Coins" : "Parent guide — Date in Coins"));
    ok(usable(p4) === 4 && /fewest coins/.test(text(p4)) && /Monday · 14¢ Fewest coins: 1 dime \+ 4 pennies\./.test(k4) && /Wednesday · 16¢ Fewest coins: 1 dime \+ 1 nickel \+ 1 penny\./.test(k4) && !/day of the year/i.test(text(p4)), k + " · all four worth cards: dimes too; no day-of-the-year row before a dollar card", k4.slice(0, 400));
    // the child's page never gives an answer
    ok(!/pennies|nickels|dimes|quarters|Fewest coins:/.test(text(p4).replace(/Circle every \w+/g, "")) && !/1 dime|2 nickels/.test(text(p4)), k + " · the child's page prints the asks only — never which coins make the date");
  });
  // the fewest coins is worked out, not guessed: with no nickel card, 30¢ is 3 dimes (not a quarter and 5 pennies)
  { const W30 = wk({ monday: "November 30", tuesday: "December 1" }, "November 30 – December 4, 2026");
    const kk = text(page(gen("julian", names.concat([worth("penny"), worth("dime"), worth("quarter")]), W30).parent, "Grown-Up Guide — Date in Coins"));
    ok(/Monday · 30¢ Fewest coins: 3 dimes\./.test(kk) && /Tuesday · 1¢ Fewest coins: 1 penny\./.test(kk), "fewest coins is worked out: 30¢ with pennies, dimes and quarters = 3 dimes; the 1st = 1 penny", kk.slice(0, 400)); }
  // the day of the year: only once a dollar card is in the deck; the money line only with a "How do you write" card
  { const dol = four.concat([C("Money", "How many cents are in a dollar?")]), wr = dol.concat([C("Money", "How do you write 1 dollar and 25 cents?")]);
    ["julian", "lucy", "zed"].forEach(k => {
      const t5 = text(page(gen(k, dol).student, "Date in Coins — Week")), t6 = text(page(gen(k, wr).student, "Date in Coins — Week"));
      const k6 = text(page(gen(k, wr).parent, k === "julian" ? "Grown-Up Guide — Date in Coins" : k === "lucy" ? "Teaching Companion — Date in Coins" : "Parent guide — Date in Coins"));
      ok(/Monday is day 348\. A cent for every day makes 348¢\./.test(t5) && /How many dollars\?/.test(t5) && !/Write it as money/.test(t5) && /Write it as money/.test(t6) && !/3\.48|3 dollars/.test(t6) && /Day 348 3 dollars and 48 cents — \$3\.48\./.test(k6), k + " · a dollar card adds the day of the year (December 14, 2026 = day 348); the answer is the grown-up's", t5.slice(-300));
    });
    const real = (y, m, d) => Math.round((Date.UTC(y, m, d) - Date.UTC(y, 0, 1)) / 864e5) + 1;
    const WL = wk({ wednesday: "March 1", thursday: "March 2" }, "February 28 – March 3, 2028"), tl = text(page(gen("julian", wr, WL).student, "Date in Coins — Week"));
    ok(real(2026, 11, 14) === 348 && real(2028, 2, 1) === 61 && /Wednesday is day 61\./.test(tl), "a leap year counts February 29 (March 1, 2028 = day 61)", tl.slice(-200));
    const tn = text(page(NB.generate("julian", ctx("julian", wr, null, wk(W16.dates, "Dec 14–18"))).student, "Date in Coins — Week"));
    ok(/14¢/.test(tn) && !/day of the year/i.test(tn), "no year on the week = no day-of-the-year row (the dates still print)"); }
  // nothing to show
  ok(gen("julian", [C("Money", "How many cents are in a dollar?")]).student.indexOf("Date in Coins") < 0 && gen("julian", [C("Coins", "Doubloon")]).student.indexOf("Date in Coins") < 0, "a Money card but no coin name and no penny worth, or a card that is not a coin: no page");
  { const x = NB.generate("julian", ctx("julian", pOnly, null, wk({ monday: '<b>May</b> 5' }, "May 4–8, 2026"))).student, pg = page(x, "Date in Coins — Week");
    ok(pg.indexOf("&lt;b&gt;May&lt;/b&gt; 5") > 0 && pg.slice(pg.indexOf("mn-date")).indexOf("<b>May</b>") < 0, "a date's words are printed as text (escaped)"); }
  // every notebook with no Coins / Money cards is the same as with the block and its hooks taken out
  const cut = (s, startMark) => { const i = s.indexOf(startMark); if (i < 0) throw new Error("hook gone: " + startMark); return s.slice(0, i) + s.slice(s.indexOf("\n", i) + 1); };
  let OLDNB = NBSRC.slice(0, a) + NBSRC.slice(e + "  // NB_MONEYPATH_END\n".length + 1);
  ["    var mcoin = mnWeek(ctx, days, dates, weekDates, kidId, weekNum);", "    if (mcoin) parts.push(nbTag(ctx, mnPkPage(", "    if (mcoin) parent = parent.slice(0, parent.lastIndexOf(", '    var mcoin = mnWeek(ctx, days, dates, weekDates, "lucy", wn);',
    "    if (mcoin) parts.push(nbTag(ctx, mnLuPage(", "    if (mcoin) companion +=", "    var mcoin = mnWeek(ctx, days, dates, weekDates, kid, wn);", "    if (mcoin) { parts.push(nbTag(ctx, mnLbPage(", "    if (mcoin) parent.push(mnLbAnswers("].forEach(h => { OLDNB = cut(OLDNB, h); });
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(OLD && !/mnWeek|mcoin|mnCoin|MN_COINS/.test(OLDNB), "notebooks.js with the block and its nine hook lines taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", LIB], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Coins / Money cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before");
  ok(OLD && [["julian", {}], ["lucy", {}], ["zed", LIB]].every(([k, ex]) => { const p = NB.generate(k, ctx(k, other.concat(four), ex)), q = OLD.generate(k, ctx(k, other.concat(four), ex)); const strip = h => h.replace(/<div class="page-label">(Date in Coins|Grown-Up Guide — Date in Coins|Teaching Companion — Date in Coins|Parent guide — Date in Coins)[\s\S]*?(?=<div class="page-label">|<\/body>|$)/g, ""); return strip(p.student).length < p.student.length && strip(p.student).replace(/\s+/g, "").indexOf("DateinCoins") < 0 && q.student.replace(/\s+/g, "").length <= strip(p.student).replace(/\s+/g, "").length + 400; }), "with the cards, the new page (and its grown-up's page) is all that is added: no other page changes size");
}

console.log("\n5. The fixture");
ok(!/MONEYPATH|MON_STAGES|MON_COINS|_monDecks|money_path|monVis|monCoin|cat==="Money"/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/money_path_out.js takes every MONEYPATH change out");
{ const nbOld = require("./test_fixtures/money_path_out.js").nb(NBSRC); let loads = false; try { const win = {}; new Function("window", nbOld)(win); loads = !!win.HoweNotebooks; } catch (e) { loads = false; }
  ok(loads && !/mcoin|mnWeek|mnCoin|MN_COINS|NB_MONEYPATH/.test(nbOld) && require("./test_fixtures/money_path_out.js").nb(nbOld) === nbOld && /money_path_out\.js"\)\.nb\(s\)/.test(fs.readFileSync(path.join(__dirname, "test_fixtures", "nb_bb_out.js"), "utf8")), "…and its nb() takes NB_MONEYPATH out of notebooks.js (the block and its nine hook-up lines); the older notebook fixtures take it out first"); }
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("money_path_out.js") >= 0, "test_drill_pause.js takes it out (through test_fixtures/control_chain.js)");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

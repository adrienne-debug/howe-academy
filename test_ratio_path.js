// ⚖️ RATIOPATH — the Ratios, Percents & Negative Numbers Path: ratios, rates, percents and the numbers below zero as a unit with a
// drill for 5th and 6th grade, and the notebooks' Ratios and percents page following that drill. Adrienne 2026-12-25, the
// 5th–6th grade build ("so what we did for each age group to close the gaps please do for 5th 6th … and make sure all is hooked
// up to the lower subjects that would be applicable": piece 3 of that build list), her rule 2026-12-18 (everything in the
// notebook comes from a unit that is on and feeds the drill; the notebook does not run ahead) and 2026-12-24 ("we actually need
// to merge these overlaps": a card another unit already teaches is shared, same deck and same name, not written twice).
// Made-up kids only. Run: node test_ratio_path.js
//   1. index.html: one RATIOPATH block, dated; 10 stages; its own two flip decks; every number back worked out here from the card
//   2. the shared cards: Lincoln's nine percent cards by name and back, and Math Fluency stage 8's percent and sign facts
//   3. the front never shows the answer
//   4. a new kid joins at stage 1, 5 and 9; a card the kid already has is never made twice; targeted writes only
//   5. the drill card: two lines (the picture, the answer-card line)
//   6. the notebooks: the library's and Lincoln's Ratios and percents page — only the kinds the child has cards for, right
//      answers on the grown-up's line; a kid with no such cards prints exactly as before
//   7. the fixture: test_fixtures/ratio_path_out.js takes RATIOPATH out of both files (control_chain.js finds it)
//   8. the places that build from the unit list: its family, its subject row on the setup survey, its place in the unit paths
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/money_56_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🏦 MONEY56 (2026-12-25) shares this path's unit price, sales and tip cards into the Money Path: taken out first (test_money_56.js holds the sharing)
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FIX = require("./test_fixtures/ratio_path_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// RATIOPATH_START", B = "// RATIOPATH_END\n", ID = "ratio_path";
function boot(src) {
  const end = src.indexOf(B) >= 0 ? src.indexOf(B) + B.length : HTML.indexOf(A);   // the app before ends where this block began: other 5th–6th blocks (FRAC56, RATIOPATH, BEFOREALG, combined 2026-12-25) now sit between FRACPATH_END and it, and the pieces this fixture takes out all come later in the file
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), end);
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll,
      uaSpec, uaPlanAttach,
      rpn: (typeof rpnVis==="function") ? { rpnVis, RPN_PICS, RPN_STAGES, RPN_LINCOLN, rpnDraw } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const M = "\u2212", num = (t) => Number(String(t).replace(M, "-")), neg = (v) => v < 0 ? M + (-v) : String(v);

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// FRACPATH_END\n") && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_END\n"), "one RATIOPATH block, after the starter units and the Fractions and Decimals Path it waits behind (it registers itself, so no registry line is touched)");
ok(/2026-12-25/.test(blk) && /NOTES_app_blocks\.md § RATIOPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
{ const notes = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8"), at = notes.indexOf("\n## RATIOPATH");
  ok(at > 0 && notes.indexOf("\n## ", at + 5) > at, "NOTES_app_blocks.md has its section, and not as the last one (two open pull requests that both add at the end would clash)"); }
const w = boot(HTML), u = w.STARTER_UNITS[ID] && w.STARTER_UNITS[ID](), K = w.rpn;
ok(u && u.id === ID && u.starter === ID && u.starterVer === 1 && u.nbInsert === false && u.title === "Ratios, Percents & Negative Numbers Path" && u.family === "numbers", "a new starter path: ratio_path, starterVer 1, in the numbers family");
const LABELS = ["What a ratio is", "Equal ratios", "Rates & unit rates", "What percent means", "Percent of a number", "Percent problems", "Below zero", "Comparing & absolute value", "Adding & subtracting with negatives", "Multiplying & dividing with negatives"];
const TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J(TEN), "10 stages, easiest first: ratios, then percents, then below zero", u.stages.map(s => s.label));
ok(J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J([["Ratios and Percents", "flip", 2, "family"], ["Negative Numbers", "flip", 2, "family"], ["Math Facts", "quiz", 3, "family"]]), "three decks: its own Ratios and Percents and Negative Numbers (flip, two new cards at a time) and the Math Facts deck it shares", u.decks.map(d => [d.key, d.mode, d.introCap]));
const cards = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const own = cards.filter(c => c.deck !== "Math Facts"), st = n => own.filter(c => c.stage === n), pic = c => K.RPN_PICS[c.name];
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 10) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(own.every(c => (c.stage <= 6) === (c.deck === "Ratios and Percents")), "stages 1–6 are the Ratios and Percents deck, 7–10 the Negative Numbers deck");
ok(new Set(cards.map(c => c.deck + "|" + c.name)).size === cards.length && new Set(own.map(c => c.name)).size === own.length && cards.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique (across both of its decks too: a picture is found by name) and legal keys", cards.filter(c => /[.$#\[\]\/]/.test(c.name)).map(c => c.name));
const PER = [17, 20, 16, 39, 35, 13, 20, 20, 23, 22];
ok(J(TEN.map(n => cards.filter(c => c.stage === n).length)) === J(PER) && cards.length === PER.reduce((a, b) => a + b, 0), "cards per stage: " + PER.join(", ") + " (" + PER.reduce((a, b) => a + b, 0) + ", 60 of them on the shared Math Facts deck)", TEN.map(n => cards.filter(c => c.stage === n).length));
// the backs, worked out here from each card's own name and picture (nothing below uses the app's own helpers)
const gcd = (a, b) => b ? gcd(b, a % b) : a, all = (re) => own.filter(c => re.test(c.name));
{ const cs = all(/^What is the ratio of (\S+) to (all the shapes|\S+)\?$/), SH = { circles: "circle", squares: "square", triangles: "triangle", stars: "star" };
  ok(cs.length === 10 && cs.every(c => { const m = /ratio of (\S+) to (all the shapes|\S+)\?$/.exec(c.name), g = pic(c)[1], cnt = k => (g.find(x => x[0] === SH[k]) || [0, 0])[1], a = cnt(m[1]), b = m[2] === "all the shapes" ? g.reduce((s, x) => s + x[1], 0) : cnt(m[2]);
    return a > 0 && b > 0 && a !== b && c.def === a + " to " + b + " \u00b7 " + a + ":" + b; }), "a ratio from a picture: the back is counted from the shapes really drawn, in the order asked (part to part, and part to whole)", cs.map(c => c.def)); }
{ const cs = all(/^\d+ to \d+ is the same as \d+ to what\?$/);
  ok(cs.length === 6 && cs.every(c => { const m = /^(\d+) to (\d+) is the same as (\d+) to what/.exec(c.name).map(Number); return (m[2] * m[3]) % m[1] === 0 && c.def === String(m[2] * m[3] / m[1]) && J(pic(c)) === J(["table", "", [m[1], m[3]], "", [m[2], "?"]]); }), "ratio tables: the missing number is right, and the picture shows “?” where it goes");
  const sf = all(/^What is the simplest form of the ratio /);
  ok(sf.length === 6 && sf.every(c => { const m = /ratio (\d+):(\d+)\?$/.exec(c.name).map(Number), g = gcd(m[1], m[2]); return g > 1 && c.def === (m[1] / g) + ":" + (m[2] / g); }), "simplest form: every one can be made simpler, and the back is right");
  const eq = all(/equal ratios\?$/);
  ok(eq.length === 4 && eq.filter(c => /^Yes/.test(c.def)).length === 2 && eq.every(c => { const m = /^Are (\d+):(\d+) and (\d+):(\d+) equal/.exec(c.name).map(Number); return /^Yes/.test(c.def) === (m[1] * m[4] === m[2] * m[3]); }), "equal or not: two are, two are not, and the back says which"); }
{ const ur = all(/ is how many \S+ per \S+\?$/), us = all(/^At \d+ \S+ per \S+, how many /), bb = all(/^Which is the better buy: /);
  ok(ur.length === 6 && ur.every(c => { const m = /^(\d+) (\S+) \S+ (\d+) \S+ is how many \S+ per (\S+)\?$/.exec(c.name); return Number(m[1]) % Number(m[3]) === 0 && c.def === (m[1] / m[3]) + " " + m[2] + " per " + m[4]; }) &&
    us.length === 4 && us.every(c => { const m = /^At (\d+) (\S+) per \S+, how many \S+ \S+ (\d+) /.exec(c.name); return c.def === (m[1] * m[3]) + " " + m[2]; }), "unit rates: each one divides evenly and the back is right; using a unit rate multiplies it back");
  ok(bb.length === 3 && bb.every(c => { const m = /buy: (\d+) \S+ for (\d+) dollars or (\d+) \S+ for (\d+) dollars\?$/.exec(c.name).map(Number), r1 = m[2] / m[1], r2 = m[4] / m[3]; return r1 !== r2 && Number.isInteger(r1) && Number.isInteger(r2) && c.def.indexOf((r1 < r2 ? m[1] + " for " + m[2] : m[3] + " for " + m[4]) + " dollars: " + Math.min(r1, r2) + " dollars each") === 0; }), "the better buy: the back names the one that really costs less for each one"); }
{ const hs = all(/^What percent of the \S+ is colored\?$/), pd = all(/^What is \d+% as a decimal\?$/), dp = all(/ as a percent\?$/);
  ok(hs.length === 5 && hs.every(c => pic(c)[0] === "hund" && c.def === pic(c)[1] + "% \u00b7 " + pic(c)[1] + " out of 100") && pd.length === 4 && pd.every(c => c.def === String(Number(/(\d+)%/.exec(c.name)[1]) / 100)) &&
    dp.length === 4 && dp.every(c => c.def === Math.round(parseFloat(/^What is (\S+) as/.exec(c.name)[1].replace("\u2024", ".")) * 100) + "%"), "percent: the back is the squares really colored of the hundred; percent to decimal and back are right");
  const wp = all(/^What percent of \d+ is \d+\?$/), wh = all(/ of what number\?$/);
  ok(wp.length === 6 && wp.every(c => { const m = /of (\d+) is (\d+)\?$/.exec(c.name).map(Number); return c.def === (m[2] * 100 / m[1]) + "%" && Number.isInteger(m[2] * 100 / m[1]); }) && wh.length === 4 && wh.every(c => { const m = /^(\d+) is (\d+)% of/.exec(c.name).map(Number); return c.def === String(m[1] * 100 / m[2]); }), "what percent is it, and finding the whole: worked out from the card's own numbers");
  const sl = all(/sale price\?$/), tp = all(/how much is the (tip|tax)\?$/), sc = all(/what percent is that\?$/);
  ok(sl.length === 5 && sl.every(c => { const m = /^A (\d+) dollar \S+ is (\d+)% off/.exec(c.name).map(Number), off = m[1] * m[2] / 100; return c.def === (m[1] - off) + " dollars (" + off + " dollars off)"; }) && tp.length === 3 && tp.every(c => { const m = /(\d+) dollar.* (\d+)% /.exec(c.name).map(Number); return c.def === (m[1] * m[2] / 100) + " dollars"; }) &&
    sc.length === 4 && sc.every(c => { const m = /(\d+) of (\d+) /.exec(c.name).map(Number); return c.def === (m[1] * 100 / m[2]) + "%"; }), "percent problems: sale prices, tips, tax and scores are all worked out from the card's own numbers"); }
{ const sit = all(/^What number is the \S+ sitting on\?$/), op = all(/^What is the opposite of [\u2212\d]/), gt = all(/^Which is greater: /), ab = all(/^What is the absolute value of /), far = all(/^Which is farther from zero: /), ord = all(/^Put in order from least to greatest: /);
  ok(sit.length === 6 && sit.every(c => { const p = pic(c); return p[0] === "line" && p[3].length === 1 && c.def === neg(p[3][0][0]) && p[3][0][0] % 5 !== 0; }) && sit.filter(c => /^\u2212/.test(c.def)).length === 5, "on the number line: the back is where the dot really is (five of the six below zero, none on a number that is printed)");
  ok(op.length === 5 && op.every(c => { const v = num(/of (\S+)\?$/.exec(c.name)[1]); return v === 0 ? /^0 /.test(c.def) : c.def === neg(-v); }) && gt.length === 6 && gt.every(c => { const m = /: (\S+) or (\S+)\?$/.exec(c.name); return c.def.indexOf(neg(Math.max(num(m[1]), num(m[2]))) + " (") === 0 && num(m[1]) !== num(m[2]); }), "opposites and which is greater: right for every card (the greater of two negatives is the one nearer zero)");
  ok(ab.length === 4 && ab.every(c => c.def === String(Math.abs(num(/of (\S+)\?$/.exec(c.name)[1])))) && far.length === 2 && far.every(c => { const m = /: (\S+) or (\S+)\?$/.exec(c.name), a = num(m[1]), b = num(m[2]); return c.def.indexOf(neg(Math.abs(a) > Math.abs(b) ? a : b) + " (") === 0; }) &&
    ord.length === 3 && ord.every(c => J(c.def.split(", ").map(num)) === J(c.name.split(": ")[1].split(", ").map(num).sort((x, y) => x - y))), "absolute value, farther from zero and putting in order: all worked out from the name");
  const hop = all(/^Start at /), sg = all(/positive or negative\?$/).filter(c => /[×÷]/.test(c.name));
  ok(hop.length === 6 && hop.every(c => { const m = /^Start at (\S+) and go (up|down) (\d+)/.exec(c.name), v = num(m[1]) + (m[2] === "up" ? 1 : -1) * Number(m[3]); return c.def === neg(v) && Math.abs(v) <= 10 && pic(c)[3][0][0] === num(m[1]); }) &&
    sg.length === 6 && sg.every(c => { const m = /^Is (\S+) ([×÷]) (\S+) positive/.exec(c.name), v = m[2] === "×" ? num(m[1]) * num(m[3]) : num(m[1]) / num(m[3]); return Number.isInteger(v) && c.def === (v < 0 ? "Negative: " : "Positive: ") + neg(v); }), "hops on the number line land where the back says (and stay on the line); positive or negative is right for every × and ÷"); }
const H = w.STARTER_HOWTO;
ok(H["Ratios and Percents"] && H["Negative Numbers"] && [H["Ratios and Percents"], H["Negative Numbers"]].every(x => x.main.length <= 240 && x.kid.length <= 240), "the How-tos fit the box", [H["Ratios and Percents"] && H["Ratios and Percents"].main.length, H["Negative Numbers"] && H["Negative Numbers"].main.length]);
ok(J(Object.keys(w.UA_ATTACH[ID])) === J(["lincoln"]) && w.uaLocked(u, "lincoln") && !w.uaLocked(u, "julian") && !w.uaLocked(u, "ellis"), "one hook-up row, Lincoln's; every other kid joins the plain way (Mom picks the stage)");
ok(J(u.gradeStart) === J({ "5": { stage: 1, what: "what a ratio is" }, "6": { stage: 1, what: "what a ratio is" } }), "offered to 5th and 6th grade at stage 1 (for the setup survey; the grade starts table's own row wins once it has one)", u.gradeStart);
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS[ID] && !old.rpn && !old.STARTER_HOWTO["Ratios and Percents"] && !old.STARTER_HOWTO["Negative Numbers"] && J(Object.keys(w.STARTER_UNITS).filter(k => k !== ID)) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(Object.assign({}, w.UA_ATTACH, { [ID]: undefined })) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the hook-ups and the other How-tos");

console.log("\n2. Shared cards (one card, credit in both units)");
const mfp = w.STARTER_UNITS.math_fluency_path().decks.find(d => d.key === "Math Facts"), mf = cards.filter(c => c.deck === "Math Facts"), th = n => mfp.cards.find(c => c.name === n);
{ // Lincoln's built-in deck and its answers, read from the app's own tables
  const bank = new Function(HTML.slice(HTML.indexOf("const MAST_LINCOLN_BANK={"), HTML.indexOf("};", HTML.indexOf("const MAST_LINCOLN_BANK={")) + 2) + " return MAST_LINCOLN_BANK;")()["Math Facts"];
  const ans = new Function(HTML.slice(HTML.indexOf("const MAST_MATH_ANS={"), HTML.indexOf("};", HTML.indexOf("const MAST_MATH_ANS={")) + 2) + " return MAST_MATH_ANS;")();
  const his = bank.filter(n => /^\d+% of \d+$/.test(n)), hisSigns = bank.filter(n => /(^|[ (])\u2212\d/.test(n));
  ok(his.length === 9 && J(K.RPN_LINCOLN) === J(his) && his.every(n => { const c = mf.find(x => x.name === n); return c && c.stage === 5 && c.def === ans[n] && c.family === "Percent of a number"; }), "Lincoln's nine percent cards (“25% of 80” …) are in stage 5 on the Math Facts deck, each with his exact name and his deck's own answer", his.filter(n => { const c = mf.find(x => x.name === n); return !c || c.def !== ans[n]; }));
  ok(hisSigns.length === 6 && hisSigns.every(n => { const c = mf.find(x => x.name === n); return c && c.def === ans[n] && th(n) && c.stage === (/[×÷]/.test(n) ? 10 : 9); }), "his six sign cards (“−3 + 7”, “−4 × −5” …) are in stages 9 and 10, name and answer exact", hisSigns);
  ok(bank.filter(n => !mf.some(c => c.name === n) && !th(n)).every(n => /^[\d(]/.test(n) && !/%/.test(n)), "what is left of his Math Facts deck for other units: only the order-of-operations cards", bank.filter(n => !mf.some(c => c.name === n) && !th(n)));
  const pof = mf.filter(c => /^\d+% of \d+$/.test(c.name));
  ok(pof.length === 18 && pof.every(c => { const m = /^(\d+)% of (\d+)$/.exec(c.name).map(Number); return c.def === String(m[1] * m[2] / 100) && c.stage === 5 && !th(c.name); }) && pof.slice(0, 9).every(c => Number.isInteger(Number(c.def)) && his.indexOf(c.name) < 0), "18 percent-of cards in all: nine easier ones first (whole-number answers), then his nine; every back is the percent of the number"); }
{ const pct = mf.filter(c => c.stage === 4), sg = mf.filter(c => c.stage >= 9);
  ok(pct.length === 22 && pct.every(c => th(c.name) && th(c.name).def === c.def && th(c.name).family === c.family && th(c.name).stage === 8 && (/ as percent$/.test(c.name) || /^\d+% as fraction$/.test(c.name))) && J([...new Set(pct.map(c => c.family))]) === J(["Halves & fourths", "Fifths & tenths"]), "22 fraction ↔ percent facts in stage 4 are Math Fluency stage 8's own cards (halves, fourths, fifths, tenths): same deck, name, back and family", pct.filter(c => !th(c.name)).map(c => c.name));
  ok(sg.length === 20 && J(sg.map(c => c.name).sort()) === J(mfp.cards.filter(c => c.family === "Integer signs").map(c => c.name).sort()) && sg.every(c => th(c.name).def === c.def && c.family === "Integer signs" && (c.stage === 10) === /[×÷]/.test(c.name)) && sg.filter(c => c.stage === 9).length === 10, "all 20 of its sign cards are shared: the + and − ones in stage 9, the × and ÷ ones in stage 10");
  ok(mf.length === 60 && mfp.mode === "quiz" && mfp.introCap === 3, "60 Math Facts cards in all, and the deck keeps the Math Fluency Path's own style (typed answer, three new at a time)");
  const others = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== ID).map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(others.indexOf("Ratios and Percents") < 0 && others.indexOf("Negative Numbers") < 0, "no other starter unit has a Ratios and Percents or Negative Numbers deck");
  const twin = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== ID).map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => d.cards.map(c => c.name))); } catch (e) { return []; } }));
  ok(own.every(c => twin.indexOf(c.name) < 0), "none of its own cards has the same name as a card in another unit's deck (nothing for the shared-credit table)", own.filter(c => twin.indexOf(c.name) >= 0).map(c => c.name)); }

console.log("\n3. The front never shows the answer");
ok(own.filter(pic).length === 73 && own.filter(pic).every(c => { const v = K.rpnVis(c.name); return v && /<svg /.test(v) && v.indexOf("NaN") < 0 && v.indexOf("undefined") < 0; }) && K.rpnVis("Red") === "" && K.rpnVis(null) === "" && K.rpnVis("25% of 80") === "" && own.filter(c => !pic(c)).every(c => K.rpnVis(c.name) === ""), "73 cards draw a picture; a card without one, a Math Facts card and any other card draw nothing", own.filter(pic).length);
ok(own.filter(c => pic(c) && (pic(c)[0] === "dots" || pic(c)[0] === "hund")).every(c => text(K.rpnVis(c.name)) === ""), "counters and hundred squares: nothing is written on the picture");
ok(own.filter(c => pic(c) && pic(c)[0] === "line").every(c => J(text(K.rpnVis(c.name)).split(" ").filter(x => /^\u2212?\d+$/.test(x))) === J(["\u221210", "\u22125", "0", "5", "10"])), "number lines: only −10, −5, 0, 5 and 10 are written, never the dot's own number");
ok(own.filter(c => pic(c) && pic(c)[0] === "table").every(c => { const t = text(K.rpnVis(c.name)).split(" "); return t.filter(x => x === "?").length === 1 && t.filter(x => /^\d+$/.test(x)).indexOf(c.def.split(" ")[0]) < 0; }), "ratio tables: one “?” where the answer goes, and the answer is not in the table");
ok(own.filter(c => pic(c) && pic(c)[0] === "pbar").every(c => /\?/.test(text(K.rpnVis(c.name))) && text(K.rpnVis(c.name)).indexOf(c.def) < 0), "percent bars show “?” at the percent, not the rule");

console.log("\n4. A new kid joins");
const WR = /^(mastery\/kid[a-d](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/(ratio_path|math_fluency_path)\/(kidStage|enrolled)\/kid[a-d])$/;
{ w.G.unitStudies[ID] = u; w.G.unitStudies.math_fluency_path = w.STARTER_UNITS.math_fluency_path(); const md = w.G.masteryData;
  const join = (unit, kid, stage) => { w.G.writes.length = 0; w.unitStageFormOpen(unit, kid); w.unitStageFormSet("stage", String(stage)); w.unitStageEnroll(); };
  join(ID, "kida", 1);
  const it = md.kida || [];
  ok(J(it.map(i => i.subject + ":" + i.prompt)) === J(["Ratios and Percents:What is a ratio?", "Ratios and Percents:What are two ways to write the ratio 3 to 2?"]) && it.every(i => i.status === "introduction"), "stage 1: the first two ratio cards start learning", it.map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {})["Ratios and Percents"] === "flip" && /^A way to compare two amounts/.test(defs["What is a ratio?"]) && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "Ratios and Percents is a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {})["Ratios and Percents"]) === J(H["Ratios and Percents"].main), "the How-to rides along to the drill");
  join(ID, "kidb", 5);
  const b5 = md.kidb || [], mq = b5.filter(i => i.subject === "Math Facts");
  ok(J(b5.filter(i => i.subject === "Ratios and Percents").map(i => i.prompt)) === J(["How do you find 50% of a number?", "How do you find 10% of a number?"]) && J(mq.map(i => i.prompt)) === J(["50% of 80", "10% of 70", "25% of 40"]) && J(mq.map(i => i.answer)) === J(["40", "7", "10"]) && md.kidb_settings.cat_modes["Math Facts"] === "quiz" && w.G.writes.every(x => WR.test(x[1])), "stage 5: two rule cards and the first three percent-of cards start learning, with their answers; nothing from the stages in front", b5.map(i => i.subject + ":" + i.prompt + "=" + i.answer));
  // a kid already on Math Fluency stage 8: the sign cards are not made twice
  join("math_fluency_path", "kidc", 8); w.G.writes.length = 0;
  const before = (md.kidc_custom_items || []).filter(c => c.cat === "Math Facts").length, had = (md.kidc || []).filter(i => i.subject === "Math Facts").length;
  join(ID, "kidc", 9);
  const names = (md.kidc || []).filter(i => i.subject === "Math Facts").map(i => i.prompt), bank = (md.kidc_custom_items || []).filter(c => c.cat === "Math Facts").map(c => c.name);
  ok(before > 0 && new Set(names).size === names.length && new Set(bank).size === bank.length && ["\u22123 + 7", "\u22124 \u00d7 \u22125", "\u00bd as percent"].every(n => bank.filter(x => x === n).length === 1), "a kid already on Math Fluency stage 8 keeps the one “−3 + 7” card: joining here makes no second card and no second list entry", [before, bank.length, had, names.length]);
  ok(J((md.kidc || []).filter(i => i.subject === "Negative Numbers").map(i => i.prompt)) === J(["Start at \u22122 and go up 5: where do you land?", "Start at 4 and go down 7: where do you land?"]), "stage 9: the first two number-line hops start learning", (md.kidc || []).filter(i => i.subject === "Negative Numbers").map(i => i.prompt)); }
{ // Lincoln's hook-up: his own percent and sign cards stay exactly as they are
  const L = boot(HTML); L.G.unitStudies[ID] = L.STARTER_UNITS[ID]();
  L.G.masteryData.lincoln = K.RPN_LINCOLN.concat(["\u22123 + 7", "\u22125 \u2212 4", "\u22124 \u00d7 \u22125", "3 + 4 \u00d7 2", "2\u00b3"]).map((p, i) => ({ id: "m" + i, subject: "Math Facts", prompt: p, status: "active", answer: "x" }));
  const before = J(L.G.masteryData), P = L.uaPlanAttach(ID, "lincoln", 111), S = P.sum || {};
  ok(P.ok && S.stage === 1 && J(S.decks) === J(["Ratios and Percents"]) && S.added.length === 17 && !S.stray.length && J(S.styled) === J(["Ratios and Percents"]) && S.backsAdded.length === 17, "Lincoln's hook-up plan: stage 1, the 17 first ratio cards join his list with their backs, the new deck gets its flip style", [P.why, S.stage, S.decks, (S.added || []).length, S.stray]);
  const st = P.writes.filter(x => /^mastery\/lincoln\/\d+$/.test(x.path)), n0 = L.G.masteryData.lincoln.length;   // HOOKSTART
  ok(st.length === 2 && st.every((x, i) => x.path === "mastery/lincoln/" + (n0 + i) && x.value.subject === "Ratios and Percents" && x.value.prompt === S.added[i] && x.value.answer), "the first two ratio cards start, after every card he has", st);
  ok(P.writes.length > 30 && P.writes.every(x => /^(unitStudies\/ratio_path\/(enrolled|kidStage)\/lincoln|mastery\/lincoln\/\d+|mastery\/lincoln_custom_items\/\d+|mastery\/lincoln_settings\/(definitions|cat_modes|cat_intro_max|cat_instructions|cat_instructions_kid)\/[^\/]+)$/.test(x.path)) && !P.writes.some(x => /Math Facts|% of /.test(J(x))) && J(L.G.masteryData) === before && L.G.writes.length === 0,
    "…it would write only his place in the unit, list entries, backs, the new deck's style and its first two cards: no card he has, nothing on his Math Facts deck (his percent and sign cards keep their progress), and making the plan writes nothing", P.writes.filter(x => /Math Facts/.test(J(x))).map(x => x.path)); }

console.log("\n5. The drill card");
ok(once(HTML, `if(!bigVis&&(cat==="Ratios and Percents"||cat==="Negative Numbers")&&typeof rpnVis==="function") bigVis=rpnVis(it.prompt)||"";`) && OLDHTML.indexOf("rpnVis") < 0, "the picture: a Ratios and Percents or Negative Numbers card's big picture is its drawing, when it has one");
ok(once(HTML, '&&!!_vocabDef)||((cat==="Ratios and Percents"||cat==="Negative Numbers")&&_catMode==="flip"&&!!_vocabDef)||') && OLDHTML.indexOf('cat==="Negative Numbers"') < 0 && once(OLDHTML, "    const _learnFlip=") && HTML.split("\n").filter(l => l.indexOf("const _learnFlip=") >= 0).length === 1, "the answer-card line: a flip card of either deck with a back counts as an answer card, as a Fractions card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain (those lines untouched)");

console.log("\n6. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_RATIOPATH_START"), END = "  // NB_RATIOPATH_END\n", e = NBSRC.indexOf(END), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_RATIOPATH_START") && /2026-12-25/.test(nblk) && !FB.test(nblk), "notebooks.js: one NB_RATIOPATH block, dated, writes nothing");
  const draw = (s) => { const i = s.indexOf("// RPNDRAW_START"), j = s.indexOf("// RPNDRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// RPNDRAW_START") && once(NBSRC, "// RPNDRAW_START"), "the drawings (counters, ratio table, hundred square, number line, percent bar) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay|v34[A-Z]/.test(nblk), "the block keeps clear of the words older notebook tests look for");
  // the kind reader, taken out of the block: every card of the unit is the kind its stage teaches
  const kind = new Function(nblk.slice(nblk.indexOf("  function rpnKind("), nblk.indexOf("  // the week's numbers")) + " return rpnKind;")();
  const KS = ["ratio", "table", "rate", "pct", "pof", "pprob", "nline", "ncmp", "nadd", "nmul"];
  ok(cards.every(c => kind(c.deck, c.name) === KS[c.stage - 1]), "every card of the unit reads as the kind its stage teaches (ratio, table, rate, percent, percent of, problems, line, compare, add, multiply)", cards.filter(c => kind(c.deck, c.name) !== KS[c.stage - 1]).map(c => c.stage + ":" + c.name + "→" + kind(c.deck, c.name)));
  ok(["3 + 4 \u00d7 2", "(3 + 4) \u00d7 2", "8 \u2212 2 \u00d7 3 + 1", "12 \u00f7 4 + 3\u00b2", "5 \u00d7 (6 \u2212 2) \u00f7 4", "9-5", "6\u00d77", "2\u00b3", "\u00bd as decimal", "Prime? 7"].every(n => kind("Math Facts", n) === "") && kind("Fractions", "25% of 80") === "" && kind("Clock", "\u22123 + 7") === "", "Lincoln's order-of-operations cards, plain facts and look-alikes in other decks are not this page's");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h, ans) => { const i = h.indexOf('<div class="page-label">Ratios and Percents' + (ans ? " · answers" : " —")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Math Facts", prompt: "6\u00d77", status: "active" }, { subject: "Math Facts", prompt: "3 + 4 \u00d7 2", status: "introduction" }];
  const upto = (n, learn) => cards.filter(c => c.stage <= n).map(c => ({ subject: c.deck, prompt: c.name, status: c.stage === learn ? "introduction" : "active" }));
  const boxes = (pg) => pg.split('<div class="rpn-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const KIND = [["ratio", 1, /ratio for each picture|draw shapes to show/], ["table", 2, /ratio table|simplest form/], ["rate", 3, /unit rate/], ["pct", 4, /hundred square/], ["pof", 5, /find each percent of the number/], ["pprob", 6, /sale price|score as a percent/],
    ["nline", 7, /number at each letter|put a dot on the line/], ["ncmp", 8, /in each circle|in order, the least first/], ["nadd", 9, /hop along|add or take away/], ["nmul", 10, /multiply or divide|positive or negative\? Circle/]];
  const kindOf = (b) => { const k = KIND.filter(x => x[2].test(b)); return k.length === 1 ? k[0] : ["?", 99]; };
  const L56 = { kidName: "Mia", grade: "5th grade", notebookType: "lib56" }, L34 = { kidName: "Sam", grade: "4th grade", notebookType: "lib34" };
  [["the library's (5th grade)", "zed", L56, 5], ["the library's (4th grade, a child working ahead)", "zed", L34, 2], ["Lincoln's", "lincoln", {}, 9]].forEach(([label, kid, ex, n]) => {
    const g1 = NB.generate(kid, ctx(kid, other.concat(upto(n, n)), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), bx = boxes(pg);
    ok(pg && g1.student.split('<div class="page-label">Ratios and Percents').length === 2 && g0.student.indexOf("Ratios and Percents") < 0 && g0.student.indexOf("rpn-") < 0 && g0.parent.indexOf("Ratios and") < 0, label + ": one Ratios and percents page for a kid with these cards, none without");
    ok(bx.length === 3 && bx.every(b => kindOf(b)[1] <= n) && kindOf(bx[0])[1] === n && bx.every(b => /^(⚖️ From my ratio and percent cards|➖ From my below-zero cards) — /.test(b)), label + ": three boxes, the kind being learned first, every one a kind the child has cards for", bx.map(b => kindOf(b)[0]));
    ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), label + ": that page is the only difference in the child's book");
    if (kid === "lincoln") { const ap = page(g1.parent, true);
      ok(ap && /answers, not for the child/.test(ap) && /\(1\) .+\(2\) .+\(3\) /.test(text(ap)) && g1.parent.split(ap).join("").replace(/\n+/g, "\n") === g0.parent.replace(/\n+/g, "\n") && pg.indexOf("{{ln:") < 0 && ap.indexOf("{{ln:") < 0, label + ": the answers are on a grown-up page of their own in his Teaching Companion, in his notebook's colours, and nothing else there changes");
      ok(g1.student.indexOf("Ratios and Percents — Week") < g1.student.indexOf('<div class="page-label">End of') || g1.student.lastIndexOf('<div class="page-label">') > g1.student.indexOf("Ratios and Percents — Week"), label + ": the page sits with his other unit pages, ahead of the daily pages"); }
    else { const line = (/Ratios and percents — only the kinds[^<]*/.exec(g1.parent) || [""])[0];
      ok(/Answers, box by box: \(1\) .+; \(2\) .+; \(3\) .+\.$/.test(line) && g1.student.indexOf("Ratios and Percents — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), label + ": the parent guide has one line with the answers, box by box; End of week stays the last page", line); }
  });
  // Lincoln today: only his built-in cards (no unit yet)
  { const bank = ["25% of 80", "10% of 250", "\u22123 + 7", "\u22125 \u2212 4", "6 \u00d7 (\u22122)", "\u22124 \u00d7 \u22125", "3 + 4 \u00d7 2", "2\u00b3", "\u2153 as decimal"].map(p => ({ subject: "Math Facts", prompt: p, status: "active" }));
    const g = NB.generate("lincoln", ctx("lincoln", bank)), bx = boxes(page(g.student));
    ok(bx.length === 3 && J(bx.map(b => kindOf(b)[0]).sort()) === J(["nadd", "nmul", "pof"]), "Lincoln with only his own built-in percent and sign cards (no unit joined yet): the page prints percent of a number, adding and multiplying with negatives, and nothing else", bx.map(b => kindOf(b)[0])); }
  const lib = (items, wk) => NB.generate("zed", ctx("zed", items, L56, wk));
  const pk = (items, wk) => page(lib(items, wk).student);
  const guide = (items, wk) => (/Ratios and percents — only the kinds[^<]*/.exec(lib(items, wk).parent) || [""])[0].replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  const C = (deck, p, s) => ({ subject: deck, prompt: p, status: s || "introduction" });
  const WEEKS = ["week14", "week15", "week16", "week17", "week18", "week19", "week20", "week21"];
  ok(TEN.every(n => WEEKS.every(wk => { const bx = boxes(pk(upto(n, n), wk)); return bx.length === (n === 1 ? 2 : 3) && bx.every(b => kindOf(b)[1] <= n) && kindOf(bx[0])[1] === n; })), "at every stage, eight weeks running: three boxes (two at stage 1, the one kind's two pages), the stage being learned first, never a kind from a later stage",
    TEN.map(n => WEEKS.map(wk => boxes(pk(upto(n, n), wk)).map(b => kindOf(b)[0]).join(","))));
  ok(pk([C("Math Facts", "3 + 4 \u00d7 2"), C("Colors", "Red"), C("Ratios and Percents", "What is a ratio?", "parked")]) === "" && pk([C("Clock", "25% of 80", "active")]) === "", "no card of this path, a look-alike in another deck, or a parked card: no page");
  { const a16 = pk(upto(10, 0), "week16"), a17 = pk(upto(10, 0), "week17");
    ok(a16 !== a17 && a16 === pk(upto(10, 0), "week16") && J(boxes(a16).map(b => kindOf(b)[0])) !== J(boxes(a17).map(b => kindOf(b)[0])), "the learned kinds take turns: next week's boxes are different, the same week always prints the same", [boxes(a16).map(b => kindOf(b)[0]), boxes(a17).map(b => kindOf(b)[0])]); }
  { const seen = {}; for (let i = 1; i <= 24; i++) boxes(pk(upto(10, 0), "week" + i)).forEach(b => { seen[kindOf(b)[0]] = 1; }); ok(KIND.every(k => seen[k[0]]) && !seen["?"], "a kid who has learned it all sees every kind come round within 24 weeks", Object.keys(seen)); }
  // the grown-up's answers are right: every sum, product, percent and comparison on the line is true
  { let n = 0, bad = [], kinds = {}; const V = (t) => Number(String(t).replace(/[()]/g, "").replace(/\u2212/g, "-"));
    for (let i = 1; i <= 60; i++) { const gl = guide(upto(10, 0), "week" + i), chk = (key, re, f) => (gl.match(re) || []).forEach(x => { n++; kinds[key] = 1; if (!f(x)) bad.push(x); });
      chk("pof", /\d+% of \d+ = [\d.]+/g, x => { const m = /^(\d+)% of (\d+) = (\S+)$/.exec(x); return Math.abs(m[1] * m[2] / 100 - Number(m[3])) < 1e-9 && Number.isInteger(Number(m[3])); });
      chk("simp", /\d+:\d+ = \d+:\d+/g, x => { const m = /^(\d+):(\d+) = (\d+):(\d+)$/.exec(x).map(Number); return m[1] * m[4] === m[2] * m[3] && gcd(m[3], m[4]) === 1; });
      chk("score", /\d+ of \d+ = \d+%/g, x => { const m = /^(\d+) of (\d+) = (\d+)%$/.exec(x).map(Number); return m[1] * 100 / m[2] === m[3]; });
      chk("cmp", /\u2212?\d+ [<>] \u2212?\d+/g, x => { const m = /^(\S+) ([<>]) (\S+)$/.exec(x); return m[2] === "<" ? V(m[1]) < V(m[3]) : V(m[1]) > V(m[3]); });
      chk("add", /\u2212?\d+ [+\u2212] \(?\u2212?\d+\)? = \u2212?\d+/g, x => { const m = /^(\S+) ([+\u2212]) (\S+) = (\S+)$/.exec(x); return (m[2] === "+" ? V(m[1]) + V(m[3]) : V(m[1]) - V(m[3])) === V(m[4]) && Math.abs(V(m[4])) <= 20; });
      chk("mul", /\u2212?\d+ [×÷] \(?\u2212?\d+\)? = \u2212?\d+/g, x => { const m = /^(\S+) ([×÷]) (\S+) = (\S+)$/.exec(x); return (m[2] === "×" ? V(m[1]) * V(m[3]) : V(m[1]) / V(m[3])) === V(m[4]); });
      chk("sign", /\u2212?\d+ [×÷] \(?\u2212?\d+\)?: (positive|negative)/g, x => { const m = /^(\S+) ([×÷]) (\S+): (\w+)$/.exec(x); return ((m[2] === "×" ? V(m[1]) * V(m[3]) : V(m[1]) / V(m[3])) > 0) === (m[4] === "positive"); });
      chk("sale", /\d+ dollars off, sale price \d+ dollars/g, x => { const m = /^(\d+) dollars off, sale price (\d+)/.exec(x).map(Number); return m[1] > 0 && m[2] > 0; });
      (gl.replace(/(opposites:|stories:|dots at) [^·;]*/g, "").match(/\u2212?\d+, \u2212?\d+, \u2212?\d+, \u2212?\d+/g) || []).forEach(x => { n++; kinds.order = 1; const v = x.split(", ").map(V); if (!v.every((q, k) => !k || q > v[k - 1])) bad.push(x); });
      chk("opp", /opposites: [^·;]*/g, x => x.slice(11).split(", ").length === 4);
      chk("skip", /\u2212?\d+, \u2212?\d+, \u2212?\d+, \u2212?\d+ never/g, x => { const v = x.split(", ").map(V); return v.every((q, k) => !k || q > v[k - 1]); }); }
    ok(n > 150 && !bad.length && ["pof", "simp", "score", "cmp", "add", "mul", "sign", "sale", "order"].every(k => kinds[k]), "sixty weeks of the grown-up's line: every percent of a number, simplest ratio, score, < and >, sum, product, sign and order on it is true (" + n + " checked)", bad.length ? bad : Object.keys(kinds)); }
  { const x = lib([C("Ratios and Percents", "What is the ratio of <b>circles</b> to squares?")]).student; ok(x.indexOf("<b>circles</b>") < 0 && boxes(page(x)).length === 2, "a card's own words never reach the page (only its kind does); one kind alone gets both of its pages"); }
  { const html = TEN.map(n => WEEKS.map(wk => pk(upto(n, n), wk)).join("")).join(""); ok(html.indexOf("NaN") < 0 && html.indexOf("undefined") < 0 && html.indexOf("Infinity") < 0, "eighty pages (every stage, eight weeks): no NaN, undefined or Infinity printed"); }
  // every notebook with no such cards is the same as with the block and its calls taken out
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(OLD && !/rpn[A-Z]\w*\(|RPN_/.test(OLDNB) && NBSRC.split("\n").filter(l => /\/\/ NB_RATIOPATH: /.test(l)).length === 3, "notebooks.js with the block and its three calls taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", L34], ["zed", L56], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with none of these cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8) builds exactly as before");
}

console.log("\n7. The fixture");
ok(!/RATIOPATH|RPN_STAGES|_rpnDecks|ratio_path|rpnVis|cat==="Ratios and Percents"|cat==="Negative Numbers"/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/ratio_path_out.js takes every RATIOPATH change out of both files; a tree without it comes back as it is");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("ratio_path_out.js") >= 0 && files.indexOf("ratio_path_out.js") < files.indexOf("frac_path_out.js") && files.indexOf("ratio_path_out.js") < files.indexOf("story_words_out.js"), "test_drill_pause.js takes it out (through test_fixtures/control_chain.js), ahead of the older paths that look for the whole answer-card line");
  ok(require("./test_fixtures/story_words_out.js").out(HTML).indexOf("RATIOPATH") < 0 && require("./test_fixtures/story_words_out.js").nb(NBSRC).indexOf("NB_RATIOPATH") < 0, "the Story Words fixture (the one the older path tests start from) takes it out first"); }

console.log("\n8. The places that build from the unit list");
{ const fam = HTML.slice(HTML.indexOf("// UNITFAM_START"), HTML.indexOf("// UNITFAM_END")), svm = HTML.slice(HTML.indexOf("// SURVEYMAP_START"), HTML.indexOf("// SURVEYMAP_END"));
  const fr = w.STARTER_UNITS.fractions_path();
  ok(/\["numbers",/.test(fam) && /\["math","[^"]+","Math",\["numbers","measure"\]\]/.test(svm), "its family (numbers) is one of the Units tab's families, and the setup survey files that family under Math: the unit is on the survey's Math row with no line added there");
  ok(u.flowAfter && u.flowAfter.unit === "fractions_path" && u.flowAfter.stage === 10 && u.flowAfter.level === "most" && fr.stages.some(s => s.n === 10) && !("flowStage" in u), "unit paths: it waits behind the Fractions and Decimals Path's stage 10, and starts at its own first stage", u.flowAfter);
  ok(once(NBSRC, 'WPD_EMOJI["Ratios and percents"] = "⚖️"') && NBSRC.split('"week", "Ratios and percents"').length === 3, "the page is tagged “Ratios and percents” in both notebooks, so the day menu and pages a day can name it, with its own picture"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

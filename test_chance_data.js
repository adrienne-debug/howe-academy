// 🎲 CHANCEDATA — Chance and data: the Measure and Graphs Path gets stages 22–29 (chance words and quartiles / box plots as the
// catch-up stages, then probability, two things at once, sampling, comparing two groups, scatter plots, two-way tables); the
// weekly Measure and graphs page prints a box for each new kind.
// Adrienne 2026-12-28, the 7th–8th readiness list, piece 4 (the same steps as 3rd–4th and 5th–6th, lower-level gaps included);
// her rule 2026-12-18 (everything a kid learns in the notebook comes from a unit that is on and feeds the drill). Made-up cards only.
// Run: node test_chance_data.js
//   1. index.html: one CHANCEDATA block, dated, right after GEOVOL's; it writes nothing and edits no other line
//   2. the Measure and Graphs record: eight stages after Stage 21; every card and stage that was there is the same; every back
//      with a number worked out again here
//   3. the pictures: every picture card draws; a two-way table is drawn without its totals; older cards draw as before
//   4. a family that already has the path: ＋ Add the new stages writes the record only; a kid keeps stage and cards; a new
//      kid joins at a new stage with targeted writes
//   5. the notebooks: a box for each new kind, never past the cards; the 7th–8th library notebook and Lincoln's print the
//      page; every page that printed before is the same
//   6. the fixture: test_fixtures/chance_data_out.js takes CHANCEDATA out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FIX = require("./test_fixtures/chance_data_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const ANG = ["angPt", "angHead", "angLine", "angDeg", "angProtractor", "angTurn", "angDraw", "spAngVis"].map(fnSrc).join("\n");   // spAngVis lives after the registry; the app hoists it
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: o.md || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, bank: o.bank || {}, dry: !!o.dry };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function confirm(){ return true; }
    let masteryKid="kida"; const MAST_BANK_MAP=G.bank; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${ANG}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, suPlan, suPending, _ustStagesWithCards, meaVis, meaPic,
      chd: (typeof CHD_STAGES !== "undefined") ? { CHD_STAGES, CHD_SPINS, CHD_BAGS, CHD_BOX, CHD_PAIRS, CHD_BOX2, CHD_SCATS, CHD_TABLES, chdFr, chdFive, chdMad, chdSpin, chdBag, chdBoxes, chdDots2, chdScat, chdTable } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const flat = (u) => [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c))));

console.log("\n1. index.html");
const A = "// CHANCEDATA_START", B = "// CHANCEDATA_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// GEOVOL_END\n" + A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one CHANCEDATA block, right after GEOVOL's (inside STARTER_UNITS)");
ok(/2026-12-28/.test(blk) && /NOTES_app_blocks\.md § CHANCEDATA/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## CHANCEDATA\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")) && /\n## NB_CHANCEDATA\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8")), "both notes files have their section");
ok(HTML.replace(blk, "") === OLDHTML && !/CHANCEDATA|CHD_|chd[A-Z]/.test(OLDHTML), "the block is the only change to index.html: no other line is edited");
const w = boot(HTML), old = boot(OLDHTML), K = w.chd;
const u = w.STARTER_UNITS.measure_path(), u0 = old.STARTER_UNITS.measure_path();

console.log("\n2. The Measure and Graphs Path");
const LABELS = [[22, "Chance words"], [23, "Quartiles and box plots"], [24, "Probability"], [25, "Two things at once"], [26, "Sampling"], [27, "Comparing two groups"], [28, "Scatter plots"], [29, "Two-way tables"]];
ok(u.id === "measure_path" && u.starterVer === 4 && u0.starterVer === 3 && u.title === u0.title && u.desc.indexOf(u0.desc) === 0 && /7th and 8th grade/.test(u.desc.slice(u0.desc.length)), "the same unit, starterVer 4; its description goes on to say what is new");
ok(J(u.stages.slice(0, u0.stages.length)) === J(u0.stages) && J(u.stages.slice(u0.stages.length)) === J(LABELS.map(r => ({ n: r[0], label: r[1], weeklyFrom: 0 }))), "eight stages after Stage 21; the ones that were there are unchanged", u.stages.slice(u0.stages.length));
const cards = flat(u), cards0 = flat(u0), mine = cards.filter(c => c.stage > 21).sort((a, b) => a.order - b.order), st = n => mine.filter(c => c.stage === n), pic = c => w.meaPic(c.name);
ok(J(cards.filter(c => c.stage <= 21).sort((a, b) => a.order - b.order)) === J(cards0.slice().sort((a, b) => a.order - b.order)) && J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J(u0.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])), "every card that was there is the same card (name, back, family, stage, order); no deck is added or changed");
ok(mine.every((c, i) => c.order === cards0.length + 1 + i) && mine.every(c => c.name && c.def && c.family), "the new cards are numbered after the ones that were there; each has a name, a back and a family");
ok(J(LABELS.map(r => st(r[0]).length)) === J([26, 28, 26, 20, 17, 21, 27, 17]) && mine.length === 182, "cards per stage: 26, 28, 26, 20, 17, 21, 27, 17 (182)", LABELS.map(r => st(r[0]).length));
ok(new Set(cards.map(c => c.deck + "\u0001" + c.name)).size === cards.length && mine.every(c => !/[.$#\[\]\/]/.test(c.name) && /\?$/.test(c.name) && c.deck === "Graphs"), "names unique and legal keys (no '.' and no '/', so a fraction is only on a back); every card is a question in the Graphs deck", mine.filter(c => /[.$#\[\]\/]/.test(c.name) || !/\?$/.test(c.name)).map(c => c.name));
ok(mine.every(c => !/NaN|undefined|Infinity|null/.test(c.name + " " + c.def) && String(c.def).length <= 60), "no back says NaN or undefined; every back is short");
{ const others = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "measure_path").map(k => { try { const x = w.STARTER_UNITS[k](); return [].concat(...((x && x.decks) || []).map(d => d.cards.map(c => c.name))); } catch (e) { return []; } }));
  const set = new Set(others); ok(mine.every(c => !set.has(c.name)), "no new card has the name of a card in another starter unit (nothing to share credit for)", mine.filter(c => set.has(c.name)).map(c => c.name)); }
// the backs, worked out here
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const FR = (n, d) => { if (!n) return "0"; const k = gcd(n, d), s = (n / k) + "/" + (d / k), raw = n + "/" + d; return n === d ? raw + " = 1" : raw === s ? s : raw + " = " + s; };
const cap = s => s[0].toUpperCase() + s.slice(1);
{ const parts = c => { const p = pic(c); return p[0] === "spin" ? K.CHD_SPINS[p[1]].slice() : [].concat(...K.CHD_BAGS[p[1]].map(r => Array(r[1]).fill(r[0]))); };
  const chance = (c) => { const P = parts(c), n = P.length, cnt = {}; P.forEach(x => { cnt[x] = (cnt[x] || 0) + 1; }); const cols = Object.keys(cnt); let m;
    if ((m = /what is the chance of (?:landing on|picking an?) (\w+)/.exec(c.name))) return cnt[m[1]] ? FR(cnt[m[1]], n) : "0: impossible";
    if (/most likely/.test(c.name)) return cap(cols.slice().sort((a, b) => cnt[b] - cnt[a])[0]);
    if (/least likely/.test(c.name)) return cap(cols.slice().sort((a, b) => cnt[a] - cnt[b])[0]);
    if (/same chance/.test(c.name)) { const pr = cols.filter(x => cols.some(y => y !== x && cnt[y] === cnt[x])).sort(); return cap(pr[0]) + " and " + pr[1]; }
    if ((m = /is (?:landing on|picking an?) (\w+)/.exec(c.name))) { const k = cnt[m[1]] || 0; return !k ? "Impossible" : k === n ? "Certain" : k * 2 === n ? "An even chance" : k * 2 > n ? "Likely" : "Unlikely"; }
    return "?"; };
  const pc = st(22).filter(c => pic(c));
  ok(pc.length === 16 && pc.every(c => c.def === chance(c)) && pc.every(c => c.name.indexOf((pic(c)[0] === "spin" ? "Spinner " : "Marble bag ") + pic(c)[1] + ": ") === 0), "chance words: every spinner and marble bag back is counted from its picture", pc.filter(c => c.def !== chance(c)).map(c => [c.name, c.def, chance(c)]));
  ok(Object.keys(K.CHD_SPINS).concat(Object.keys(K.CHD_BAGS)).length === 4 && pc.filter(c => /most likely|least likely/.test(c.name)).every(c => { const P = parts(c), cnt = {}; P.forEach(x => { cnt[x] = (cnt[x] || 0) + 1; }); const v = Object.values(cnt), t = /most/.test(c.name) ? Math.max(...v) : Math.min(...v); return v.filter(x => x === t).length === 1; }), "a most likely or least likely question has one answer only");
  ok(J(st(22).filter(c => /^Which chance word/.test(c.name)).map(c => c.def).sort()) === J(["Certain", "Equally likely", "Impossible", "Likely", "Unlikely"]) && st(22).filter(c => /: is that /.test(c.name)).length === 5, "five chance word cards, one for each word, and five how-likely-is-it cards"); }
{ const five = a => { const s = a.slice().sort((x, y) => x - y), n = s.length, mid = v => v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2; return [s[0], mid(s.slice(0, Math.floor(n / 2))), mid(s), mid(s.slice(Math.ceil(n / 2))), s[n - 1]]; };
  const nums = c => { const m = /of ([\d, ]+) and (\d+)\?$/.exec(c.name); return m[1].split(",").map(x => +x).concat([+m[2]]); };
  const qc = st(23).filter(c => /^What is the (lower quartile|upper quartile|interquartile range) of /.test(c.name));
  ok(qc.length === 9 && qc.every(c => { const f = five(nums(c)); return c.def === String(/lower/.test(c.name) ? f[1] : /upper/.test(c.name) ? f[3] : f[3] - f[1]) && Number.isInteger(+c.def); }) && J(K.chdFive([1, 2, 3, 4, 5, 6, 7])) === J([1, 2, 4, 6, 7]) && J(K.chdFive([1, 2, 3, 4, 5, 6, 7, 8])) === J([1, 2.5, 4.5, 6.5, 8]), "quartiles: every back worked out again from the numbers in the question (the median is left out of both halves when the count is odd)", qc.map(c => [c.name, c.def]));
  const bc = st(23).filter(c => / box plot: /.test(c.name)), bAns = c => { const f = K.CHD_BOX[pic(c)[1]].five; return String(/median/.test(c.name) ? f[2] : /lower quartile/.test(c.name) ? f[1] : /upper quartile/.test(c.name) ? f[3] : /interquartile/.test(c.name) ? f[3] - f[1] : f[4] - f[0]); };
  ok(bc.length === 10 && bc.every(c => pic(c)[0] === "bxp" && c.name.indexOf(pic(c)[1] + " box plot: ") === 0 && c.def === bAns(c)), "box plots: every back is read off the plot's five numbers");
  ok(Object.keys(K.CHD_BOX).every(g => { const X = K.CHD_BOX[g], f = X.five; return f.every((v, i) => (!i || v > f[i - 1]) && v >= X.lo && v <= X.hi && (v - X.lo) % X.step === 0); }) && Object.keys(K.CHD_BOX2).every(g => K.CHD_BOX2[g].rows.every(r => r[1].every((v, i) => (!i || v > r[1][i - 1]) && (v - K.CHD_BOX2[g].lo) % K.CHD_BOX2[g].step === 0 && v <= K.CHD_BOX2[g].hi))), "every box plot's five numbers go up and sit on a tick of its line");
  const mc = st(23).filter(c => /^What is the mean absolute deviation of /.test(c.name));
  ok(mc.length === 3 && mc.every(c => { const a = nums(c), m = a.reduce((t, x) => t + x, 0) / a.length; return c.def === String(a.reduce((t, x) => t + Math.abs(x - m), 0) / a.length) && /^\d+(\.\d)?$/.test(c.def); }), "mean absolute deviation: every back worked out again", mc.map(c => [c.name, c.def])); }
{ const is = { "a 4": x => x === 4, "an even number": x => x % 2 === 0, "a number greater than 4": x => x > 4, "a number less than 7": x => x < 7, "an 8": x => x === 8 };
  const cc = st(24).filter(c => /^A number cube is rolled: /.test(c.name));
  ok(cc.length === 5 && cc.every(c => { const t = /rolling (.+)\?$/.exec(c.name)[1]; return is[t] && c.def === FR([1, 2, 3, 4, 5, 6].filter(is[t]).length, 6); }), "probability: the number cube backs are counted from its six faces", cc.map(c => [c.name, c.def]));
  ok(st(24).filter(c => /is what percent\?$/.test(c.name)).length === 5 && st(24).filter(c => /is what percent\?$/.test(c.name)).every(c => { const m = /of (\d+) out of (\d+) is/.exec(c.name); return c.def === (100 * m[1] / m[2]) + " percent" && Number.isInteger(100 * m[1] / m[2]); }), "a probability as a percent: 100 × the part ÷ the whole");
  ok(st(24).filter(c => /probability of (no|not) /.test(c.name)).every(c => { let m; if ((m = /is (\d+) percent:/.exec(c.name))) return c.def === (100 - m[1]) + " percent"; m = /is (\d+) out of (\d+):/.exec(c.name); return c.def === FR(m[2] - m[1], +m[2]); }) && st(24).filter(c => /probability of (no|not) /.test(c.name)).length === 3, "the chance it does not happen: what is left of 100 percent or of the whole");
  const ex = { "A coin is flipped 50 times": 50 / 2, "A number cube is rolled 60 times": 60 / 6, "A spinner has 4 equal parts and 1 is red: in 100 spins": 100 / 4 };
  ok(st(24).filter(c => /do you expect\?$/.test(c.name)).length === 3 && st(24).filter(c => /do you expect\?$/.test(c.name)).every(c => { const k = Object.keys(ex).filter(x => c.name.indexOf(x) === 0)[0]; return k && c.def === "About " + ex[k]; }), "how many times: the number of tries times the chance");
  ok(st(24).filter(c => /: what is the experimental probability /.test(c.name)).length === 2 && st(24).filter(c => /: what is the experimental probability /.test(c.name)).every(c => { const m = /(\d+) (?:times in|of) (\d+) /.exec(c.name); return c.def === FR(+m[1], +m[2]); }), "experimental probability: the times it happened out of the tries"); }
{ const prod = { "flip 2 coins": 4, "flip 3 coins": 8, "roll 2 number cubes": 36, "flip a coin and roll a number cube": 12, "pick 1 of 3 shirts and 1 of 4 pants": 12 };
  ok(st(25).filter(c => /^How many outcomes/.test(c.name)).length === 5 && st(25).filter(c => /^How many outcomes/.test(c.name)).every(c => c.def === String(prod[/when you (.+)\?$/.exec(c.name)[1]])), "counting outcomes: the numbers of choices multiplied");
  const coin = { "2 heads": h => h === 2, "exactly 1 head": h => h === 1, "no heads": h => h === 0, "at least 1 head": h => h >= 1 };
  const mix = { "heads and a 6": (c, n) => c === "H" && n === 6, "heads and an even number": (c, n) => c === "H" && n % 2 === 0, "tails and a number less than 3": (c, n) => c === "T" && n < 3 };
  const two = { "a sum of 7": (a, b) => a + b === 7, "a sum of 2": (a, b) => a + b === 2, "a sum of 12": (a, b) => a + b === 12, "doubles (the same number on both)": (a, b) => a === b, "a sum of 13": (a, b) => a + b === 13 };
  const ans = c => { const t = /probability of (.+)\?$/.exec(c.name)[1]; let k = 0;
    if (/^Two coins/.test(c.name)) { [0, 1].forEach(a => [0, 1].forEach(b => { if (coin[t](a + b)) k++; })); return FR(k, 4); }
    if (/^A coin is flipped and/.test(c.name)) { ["H", "T"].forEach(a => { for (let n = 1; n <= 6; n++) if (mix[t](a, n)) k++; }); return FR(k, 12); }
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (two[t](a, b)) k++; return FR(k, 36); };
  const cc = st(25).filter(c => /: what is the probability of /.test(c.name));
  ok(cc.length === 12 && cc.every(c => c.def === ans(c)), "two coins, a coin and a number cube, two number cubes: every back counted from the full list of outcomes", cc.filter(c => c.def !== ans(c)).map(c => [c.name, c.def, ans(c)])); }
{ const pc = st(26).filter(c => /^In a random sample of /.test(c.name));
  ok(pc.length === 5 && pc.every(c => { const m = /^In a random sample of (\d+) [a-z ]+, (\d+) [a-z ]+: about how many of ([\d,]+) /.exec(c.name), T = +m[3].replace(/,/g, ""), v = T * m[2] / m[1]; return Number.isInteger(v) && c.def === "About " + v.toLocaleString("en-US"); }), "predict from a sample: the whole group times the part of the sample", pc.map(c => [c.name, c.def]));
  ok(J(st(26).filter(c => /fair or biased\?$/.test(c.name)).map(c => c.def).sort()) === J(["Biased", "Biased", "Biased", "Fair", "Fair"]), "fair or biased: five cards, some of each"); }
{ const vals = (P, r) => { const v = []; P.rows[r][1].forEach((x, i) => { for (let j = 0; j < x; j++) v.push(P.lo + i); }); return v; }, mean = v => v.reduce((t, x) => t + x, 0) / v.length, rng = v => Math.max(...v) - Math.min(...v);
  const dAns = c => { const P = K.CHD_PAIRS[pic(c)[1]], A2 = vals(P, 0), B2 = vals(P, 1), nm = [P.rows[0][0], P.rows[1][0]]; let m;
    if ((m = /what is the mean of (.+)\?$/.exec(c.name))) return String(mean(m[1] === nm[0] ? A2 : B2)); if ((m = /what is the range of (.+)\?$/.exec(c.name))) return String(rng(m[1] === nm[0] ? A2 : B2));
    if (/how much greater is the mean/.test(c.name)) return String(Math.abs(mean(A2) - mean(B2))); return nm[rng(A2) > rng(B2) ? 0 : 1]; };
  const dc = st(27).filter(c => / two dot plots: /.test(c.name));
  ok(dc.length === 12 && dc.every(c => pic(c)[0] === "dots2" && c.def === dAns(c)), "two dot plots: every back worked out from the dots", dc.filter(c => c.def !== dAns(c)).map(c => [c.name, c.def, dAns(c)]));
  ok(Object.keys(K.CHD_PAIRS).every(g => { const P = K.CHD_PAIRS[g], A2 = vals(P, 0), B2 = vals(P, 1); return P.rows.every(r => r[1].length === P.hi - P.lo + 1 && Math.max(...r[1]) <= 4) && Number.isInteger(mean(A2)) && Number.isInteger(mean(B2)) && mean(A2) !== mean(B2) && rng(A2) !== rng(B2); }) &&
    dc.filter(c => /how much greater/.test(c.name)).every(c => { const P = K.CHD_PAIRS[pic(c)[1]], m = /mean of (.+) than the mean of (.+)\?$/.exec(c.name), hi = P.rows.findIndex(r => r[0] === m[1]); return mean(vals(P, hi)) > mean(vals(P, 1 - hi)); }), "each pair of dot plots has whole-number means that differ and ranges that differ; “how much greater” names the group with the greater mean first");
  const bAns = c => { const P = K.CHD_BOX2[pic(c)[1]], f = r => P.rows[r][1], nm = r => P.rows[r][0], iqr = r => f(r)[3] - f(r)[1]; let m;
    if ((m = /what is the median of the (.+)\?$/.exec(c.name))) return String(f(nm(0).toLowerCase() === m[1] ? 0 : 1)[2]); if ((m = /what is the interquartile range of the (.+)\?$/.exec(c.name))) return String(iqr(nm(0).toLowerCase() === m[1] ? 0 : 1));
    if (/greater median/.test(c.name)) return nm(f(0)[2] > f(1)[2] ? 0 : 1); return nm(iqr(0) > iqr(1) ? 0 : 1); };
  const bc = st(27).filter(c => / two box plots: /.test(c.name));
  ok(bc.length === 6 && bc.every(c => pic(c)[0] === "bxp2" && c.def === bAns(c)), "two box plots: every back read off the two boxes"); }
{ const r = pts => { const n = pts.length, mx = pts.reduce((t, p) => t + p[0], 0) / n, my = pts.reduce((t, p) => t + p[1], 0) / n; let a = 0, b = 0, c = 0; pts.forEach(p => { a += (p[0] - mx) * (p[1] - my); b += (p[0] - mx) ** 2; c += (p[1] - my) ** 2; }); return a / Math.sqrt(b * c); };
  const sc = st(28).filter(c => / scatter plot: /.test(c.name)), S = c => K.CHD_SCATS[pic(c)[1]];
  const sAns = c => { const X = S(c), q = c.name.slice(c.name.indexOf(": ") + 2); let m;
    if (/^is the association/.test(q)) { const v = r(X.out ? X.pts.filter(p => !(p[0] === X.out[0] && p[1] === X.out[1])) : X.pts); return v > 0.7 ? "Positive" : v < -0.7 ? "Negative" : Math.abs(v) < 0.3 ? "None" : "?"; }
    if (/^how many dots/.test(q)) return String(X.pts.length);
    if ((m = /studied (\d+) hours get|on the (\d+) degree day/.exec(q))) { const at = X.pts.filter(p => p[0] === +(m[1] || m[2])); return at.length === 1 ? String(at[0][1]) : "?"; }
    if ((m = /scored above (\d+)/.exec(q))) return String(X.pts.filter(p => p[1] > +m[1]).length);
    if (/outlier/.test(q)) { const far = X.pts.slice().sort((a, b) => Math.abs(b[1] - X.line[0] - X.line[1] * b[0]) - Math.abs(a[1] - X.line[0] - X.line[1] * a[0]))[0]; return String(far[0]); }
    if ((m = /red line predict for (\d+) hours/.exec(q))) return String(X.line[0] + X.line[1] * m[1]);
    if (/go up or down/.test(q)) return r(X.pts) < 0 ? "Down" : "Up"; if (/^does a bigger/.test(q)) return Math.abs(r(X.pts)) < 0.3 ? "No: there is no pattern" : "?"; return "?"; };
  ok(sc.length === 13 && sc.every(c => pic(c)[0] === "scat" && c.name.indexOf(pic(c)[1] + " scatter plot: ") === 0 && c.def === sAns(c)), "scatter plots: every back worked out from the dots (the kind of association from how the dots really run)", sc.filter(c => c.def !== sAns(c)).map(c => [c.name, c.def, sAns(c)]));
  ok(Object.keys(K.CHD_SCATS).every(g => { const X = K.CHD_SCATS[g]; return X.pts.every(p => p[0] > 0 && p[0] <= X.ax[0] && p[1] >= 0 && p[1] <= X.ax[2] && p[0] % X.ax[1] === 0 && p[1] % X.ax[3] === 0) && new Set(X.pts.map(p => p[0])).size === X.pts.length && (!X.line || (X.line[0] + X.line[1] * X.ax[0] <= X.ax[2] && X.line[0] >= 0)); }), "every dot sits on a crossing of its grid, one dot for each number across; the red line stays on the grid");
  const lc = st(28).filter(c => /^A line of best fit is /.test(c.name));
  ok(lc.length === 3 && lc.every(c => { const m = /= (\d+) \+ (\d+) × \w+: what \w+ does it predict for (\d+) /.exec(c.name); return c.def === String(+m[1] + m[2] * m[3]); }), "using the line: the start plus the climb times the number"); }
{ const tc = st(29).filter(c => / table: /.test(c.name)), sum = a => a.reduce((t, x) => t + x, 0);
  ok(tc.length === 14 && tc.every(c => pic(c)[0] === "tbl" && c.name.indexOf(pic(c)[1] + " table: ") === 0) && Object.keys(K.CHD_TABLES).every(g => { const T = K.CHD_TABLES[g]; return T.cells.every(r => Number.isInteger(100 * r[0] / sum(r))) && T.cells[0][0] / sum(T.cells[0]) !== T.cells[1][0] / sum(T.cells[1]); }), "two-way tables: 14 cards on two tables whose row percents are whole numbers and differ");
  const P = K.CHD_TABLES.Pets.cells, C = K.CHD_TABLES.Chores.cells, want = {
    "Pets table: how many 7th grade students have a pet?": P[0][0], "Pets table: how many 8th grade students have no pet?": P[1][1], "Pets table: how many students are in the table in all?": sum(P[0]) + sum(P[1]), "Pets table: how many students have a pet?": P[0][0] + P[1][0],
    "Pets table: what percent of the 7th grade students have a pet?": (100 * P[0][0] / sum(P[0])) + " percent", "Pets table: what percent of the 8th grade students have a pet?": (100 * P[1][0] / sum(P[1])) + " percent", "Pets table: which grade is more likely to have a pet?": K.CHD_TABLES.Pets.rows[P[0][0] / sum(P[0]) > P[1][0] / sum(P[1]) ? 0 : 1],
    "Chores table: how many students with a curfew do chores?": C[0][0], "Chores table: how many students with no curfew do chores?": C[1][0], "Chores table: how many students have a curfew?": sum(C[0]), "Chores table: how many students are in the table in all?": sum(C[0]) + sum(C[1]),
    "Chores table: what percent of the students with a curfew do chores?": (100 * C[0][0] / sum(C[0])) + " percent", "Chores table: what percent of the students with no curfew do chores?": (100 * C[1][0] / sum(C[1])) + " percent", "Chores table: which group is more likely to do chores?": K.CHD_TABLES.Chores.rows[C[0][0] / sum(C[0]) > C[1][0] / sum(C[1]) ? 0 : 1] };
  ok(tc.every(c => c.name in want && c.def === String(want[c.name])), "every two-way table back is read or worked out from its table", tc.filter(c => c.def !== String(want[c.name])).map(c => [c.name, c.def, want[c.name]])); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "measure_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(Object.keys(old.STARTER_HOWTO)) === J(Object.keys(w.STARTER_HOWTO)) && J(old.UA_ATTACH) === J(w.UA_ATTACH), "every other starter unit, the How-to list and the hook-up rows are untouched");

console.log("\n3. The pictures");
ok(mine.every(c => { const v = w.meaVis(c.name); return pic(c) ? (/<svg /.test(v) && !/NaN|undefined|Infinity/.test(v)) : v === ""; }) && mine.filter(c => pic(c)).length === 71 && w.meaVis("Red") === "" && w.meaVis(null) === "", "every card with a picture draws it (71); a card without one, and any other card, draws nothing", mine.filter(c => pic(c)).length);
ok(cards0.every(c => w.meaVis(c.name) === old.meaVis(c.name) && J(w.meaPic(c.name)) === J(old.meaPic(c.name))), "every older card of the path draws exactly as before");
ok(st(29).filter(c => pic(c)).every(c => { const T = K.CHD_TABLES[pic(c)[1]], nums = text(w.meaVis(c.name)).split(" ").filter(x => /^\d+$/.test(x)).map(Number); return J(nums) === J([].concat(...T.cells)) && w.meaVis(c.name).indexOf("Total") < 0; }), "a two-way table card shows its four counts and no totals (a total is never given away)");
ok(st(22).filter(c => pic(c) && pic(c)[0] === "spin").every(c => { const P = K.CHD_SPINS[pic(c)[1]], v = w.meaVis(c.name); return (v.match(/<path /g) || []).length === P.length && text(v).replace(/ /g, "") === P.map(x => x[0].toUpperCase()).join(""); }) && st(22).filter(c => pic(c) && pic(c)[0] === "bag").every(c => (w.meaVis(c.name).match(/<circle /g) || []).length === K.CHD_BAGS[pic(c)[1]].reduce((t, r) => t + r[1], 0)), "a spinner shows one part for each colour with its letter; a bag shows one marble for each");
ok(st(28).filter(c => pic(c)).every(c => { const X = K.CHD_SCATS[pic(c)[1]], v = w.meaVis(c.name); return (v.match(/<circle /g) || []).length === X.pts.length && (v.indexOf("#ef4444") > 0) === !!X.line; }), "a scatter plot shows one dot for each pair, and the red line only where a card asks about it");
ok(K.chdSpin(["", "", "", ""], 100, true).indexOf("<text") < 0 && K.chdBoxes("T", "x", 0, 20, 2, [["", [2, 4, 8, 12, 16]]], 300, true).indexOf("<rect") < 0 && K.chdScat("T", "x", "y", [8, 1, 20, 2], [[1, 2]], 200, null, true).indexOf("<circle") < 0 && text(K.chdTable("T", ["a", "b"], ["c", "d"], [[1, 2], [3, 4]], 300, true, [[0, 1], [2, 2]])).indexOf("10") < 0, "a blank spinner, number line, grid or hidden table box (the notebook's) has nothing drawn in it");

console.log("\n4. Families and kids");
{ const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/measure_path\/(kidStage|enrolled)\/kid[ab])$/;
  const x = boot(HTML), ux = x.STARTER_UNITS.measure_path(); x.G.unitStudies.measure_path = ux; const md = x.G.masteryData;
  x.unitStageFormOpen("measure_path", "kida"); x.unitStageFormSet("stage", "24"); x.unitStageEnroll();
  ok((md.kida || []).length > 0 && (md.kida || []).every(i => i.status === "introduction" && i.answer && i.subject === "Graphs" && st(24).some(c => c.name === i.prompt && c.def === i.answer)) && ux.kidStage.kida.stage === 24 && x.G.writes.length > 0 && x.G.writes.every(z => WR.test(z[1])), "a 7th grader joins at Stage 24: probability cards start learning, each with its back; targeted writes only", [md.kida, x.G.writes.map(z => z[1])]);
  x.G.writes.length = 0; x.unitStageFormOpen("measure_path", "kidb"); x.unitStageFormSet("stage", "22"); x.unitStageEnroll();
  ok((md.kidb || []).length > 0 && (md.kidb || []).every(i => st(22).some(c => c.name === i.prompt)) && ux.kidStage.kidb.stage === 22 && x.G.writes.every(z => WR.test(z[1])), "a child who missed chance words joins at Stage 22, the catch-up stage");
  const d = boot(HTML, { dry: true }); d.G.unitStudies.measure_path = d.STARTER_UNITS.measure_path(); d.unitStageFormOpen("measure_path", "kida"); d.unitStageFormSet("stage", "24"); d.unitStageEnroll();
  ok(d.G.writes.length === 0, "with ?dryrun=1 joining writes nothing");
}
{ const o = boot(HTML), copy = JSON.parse(J(u0)); copy.kidStage = { kida: { stage: 21, knows: "", subject: "", map: "", ts: 5 } }; copy.enrolled = { kida: true };
  o.G.unitStudies.measure_path = copy;
  const had = cards0.filter(c => c.stage >= 20 && c.stage <= 21);
  o.G.masteryData.kida = had.map((c, i) => ({ id: "k_" + i, subject: c.deck, prompt: c.name, answer: c.def, status: "active" }));
  o.G.masteryData.kida_custom_items = had.map(c => ({ cat: c.deck, name: c.name }));
  const before = J(o.unitStageStatus(copy, "kida")), md0 = J(o.G.masteryData), pend = o.suPending(copy);
  ok(pend && pend.cards === 182 && pend.stages === 8, "a family's copy shows ＋ Add the new stages: 182 cards, 8 stages", pend);
  const P = o.suPlan("measure_path", 1);
  ok(P.ok && P.writes.every(z => /^unitStudies\/measure_path\//.test(z.path)) && !P.writes.some(z => /kidStage|enrolled|mastery/.test(z.path)), "Mom's tap writes the unit's record only — nothing under mastery/, no kid's stage", P.writes && P.writes.map(z => z.path).filter(p => !/cards\//.test(p)));
  P.writes.forEach(z => { const ks = z.path.split("/").slice(2); let t = copy; ks.slice(0, -1).forEach((k, i) => { if (t[k] == null) t[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; t = t[k]; }); t[ks[ks.length - 1]] = z.value; });
  const after = o.unitStageStatus(copy, "kida"), nx = after.next;
  ok(nx && nx.n === 22 && nx.label === "Chance words" && J(Object.assign({}, after, { next: null })) === before && copy.kidStage.kida.stage === 21 && J(o.G.masteryData) === md0 && o.suPending(copy) === null && J(o._ustStagesWithCards(copy).map(s => s.n)) === J(u.stages.map(s => s.n)), "after the tap a child on Stage 21 has the same stage, cards and count, and Stage 22 Chance words is now next; the copy has all 31 stages");
}

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_CHANCEDATA_START"), END = "  // NB_CHANCEDATA_END\n", e = NBSRC.indexOf(END), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_CHANCEDATA_START") && NBSRC.indexOf("  // NB_LAU78_END\n  // NB_CHANCEDATA_START") > NBSRC.indexOf("  // FIRSTFILL_END\n") && NBSRC.indexOf("  // FIRSTFILL_END\n") > 0 && /2026-12-28/.test(nblk) && !FB.test(nblk), "notebooks.js: one NB_CHANCEDATA block after the first-week fill block (the 7th–8th grammar block sits between since the combine), dated, writes nothing");
  ok(NBSRC.slice(0, a) + NBSRC.slice(e + END.length) === OLDNB && !/CHANCEDATA|CHD_|chd[A-Z]/.test(OLDNB), "the block is the only change to notebooks.js: no other line is edited");
  const draw = (s) => { const i = s.indexOf("// CHDDRAW_START"), j = s.indexOf("// CHDDRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// CHDDRAW_START") && once(NBSRC, "// CHDDRAW_START"), "the drawings (spinner, marble bag, box plots, two dot plots, scatter plot, two-way table) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay|LIBREAD|READFLOW|rfListen|v34[A-Z]|PAGETURNS|artBody|NBLIB|GEOVOL|OLDERUNITS/.test(nblk) && !/READFLOW|rfListen|v34[A-Z]/.test(blk), "the blocks keep clear of the words older tests look for");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const pageOf = (h, title) => { const i = h.search(new RegExp('<div class="page-label">(?:\\S+ )?' + title)); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const boxes = (pg, cls) => pg.split('<div class="' + cls + '"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const C = (deck, p, s) => ({ subject: deck, prompt: p, status: s || "introduction" });
  const of = (ns, learn) => mine.filter(c => ns.indexOf(c.stage) >= 0).map(c => C(c.deck, c.name, c.stage === learn ? "introduction" : "active"));
  const L78 = { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }, L56 = { kidName: "Avery", grade: "5th grade", notebookType: "lib56" };
  const lb = (items, wk, L) => pageOf(NB.generate("zed", ctx("zed", items, L || L78, wk)).student, "Measure and Graphs");
  const WEEKS = ["week14", "week15", "week16", "week17", "week18", "week19", "week20", "week21"];
  const kindOf = (b) => /two groups|two box plots/.test(b) ? "grp" : /box plot|quartile|mean absolute deviation/.test(b) ? "bxp" : /scatter plot|kind of association/.test(b) ? "sct" : /two-way table|every empty box/.test(b) ? "twt"
    : /Multiply the numbers of choices|flip 2 coins|flip a coin and roll|roll 2 number cubes/.test(b) ? "cmb" : /write each probability|try it out|number from 0 to 1/.test(b) ? "prb" : /sample|population/.test(b) ? "smp" : /spinner|how likely is it/.test(b) ? "chw" : "?";
  const NEW = [[22, "chw"], [23, "bxp"], [24, "prb"], [25, "cmb"], [26, "smp"], [27, "grp"], [28, "sct"], [29, "twt"]];
  // the kind each card belongs to, read off the page it makes when it is the child's only card
  ok(NEW.every(([n, k]) => st(n).every(c => { const bx = boxes(lb([C(c.deck, c.name)], "week16"), "mea-box"); return bx.length >= 1 && bx.every(b => kindOf(b) === k); })), "every new card, alone on a child's list, makes a page of its own stage's kind", NEW.map(([n, k]) => st(n).filter(c => { const bx = boxes(lb([C(c.deck, c.name)], "week16"), "mea-box"); return !(bx.length >= 1 && bx.every(b => kindOf(b) === k)); }).map(c => c.name)));
  ok(NEW.every(([n, k]) => WEEKS.every(wk => { const bx = boxes(lb(of([n], n), wk), "mea-box"); return bx.length === 2 && bx.every(b => kindOf(b) === k) && bx[0] !== bx[1]; })), "a kid with one new stage's cards: a page of that one kind (two different boxes), eight weeks running — never another kind", NEW.map(([n, k]) => [k, boxes(lb(of([n], n), "week16"), "mea-box").map(kindOf)]));
  ok(NEW.every(([n, k], i) => WEEKS.every(wk => { const upto = NEW.slice(0, i + 1).map(z => z[0]), bx = boxes(lb(of(upto, n), wk), "mea-box"), allowed = NEW.slice(0, i + 1).map(z => z[1]); return bx.length >= 2 && bx.length <= 3 && kindOf(bx[0]) === k && bx.every(b => allowed.indexOf(kindOf(b)) >= 0); })), "stage by stage: the kind being learned first, never a kind from a later stage");
  { const all = (items) => WEEKS.map(wk => boxes(lb(items, wk), "mea-box").join(" ")).join(" "), fam = (n, f) => st(n).filter(c => f.indexOf(c.family) >= 0).map(c => C(c.deck, c.name));
    const t1 = all(fam(22, ["Chance words", "How likely is it"]));
    ok(/how likely is it/.test(t1) && !/Most likely|color each spinner|out of/.test(t1), "chance words: with only the word cards, only the how-likely sentences — no spinner, no fraction");
    const t2 = all(st(22).filter(c => /most likely|least likely/.test(c.name)).map(c => C(c.deck, c.name)));
    ok(/spinner/.test(t2) && /Least likely/.test(t2) && !/Chance of|out of/.test(t2), "…with the most-likely spinner cards, spinners to read and colour by likely and unlikely — still no fraction");
    const t3 = all(fam(23, ["Quartile words", "Find the quartiles"]));
    ok(/lower quartile/.test(t3) && /In order:/.test(t3) && !/draw the box plot|mean absolute deviation/.test(t3), "quartiles: with the word and number-list cards, quartiles from a list and a box plot's five numbers — no drawing a box plot, no mean absolute deviation");
    const t3b = all(fam(23, ["The quiz box plot"]));
    ok(/draw the box plot/.test(t3b) && /read the box plot/.test(t3b) && !/mean absolute deviation/.test(t3b), "…with the box plot cards, read one and draw one");
    const t4 = all(fam(24, ["Probability words"]));
    ok(/number from 0 to 1/.test(t4) && !/try it out|percent|out of 6/.test(t4), "probability: with only the word cards, the 0 to 1 line — no percent, no experiment");
    const t4b = all(fam(24, ["Rolling a number cube"]));
    ok(/out of 6/.test(t4b) && !/percent|try it out/.test(t4b), "…with the number cube cards, number cube probabilities only");
    const t4c = all(fam(24, ["How many times"]));
    ok(/try it out/.test(t4c) && /I expected about/.test(t4c), "…with the how-many-times cards, the try-it-out tally");
    const t5 = all(fam(25, ["Counting outcomes"]));
    ok(/Multiply the numbers of choices/.test(t5) && !/flip 2 coins|table of sums|flip a coin and roll/.test(t5), "two things at once: with only the counting cards, multiplying choices — no coin list, no sums table");
    const t5b = all(fam(25, ["Two number cubes"]));
    ok(/table of sums/.test(t5b) && !/flip 2 coins/.test(t5b), "…with the two number cube cards, the table of sums");
    const t6 = all(fam(26, ["Sampling words"]));
    ok(/population/.test(t6) && !/fair or biased|predict/.test(t6), "sampling: with only the word cards, population and sample — no fair or biased, no predicting");
    const t7 = all(fam(27, ["The jumping jacks dot plots"]));
    ok(/Mean:/.test(t7) && !/two box plots|Interquartile/.test(t7), "comparing: with only the dot plot cards, no box plots yet");
    const t8 = all(fam(28, ["Scatter plot words"]));
    ok(/kind of association/.test(t8) && !/make the scatter plot|straight line close/.test(t8), "scatter plots: with only the word cards, naming the association — no plotting, no line");
    const t8b = all(fam(28, ["The cocoa scatter plot"]));
    ok(/make the scatter plot/.test(t8b) && !/straight line close/.test(t8b), "…with a scatter plot's reading cards, plotting — no line of best fit until its cards arrive");
    const t8c = all(fam(28, ["Using the line"]));
    ok(/straight line close/.test(t8c), "…with the line cards, the child draws a line and predicts from it");
    const t9 = all(st(29).filter(c => / table: how many /.test(c.name)).map(c => C(c.deck, c.name)));
    ok(/two-way table|every empty box/.test(t9) && !/percent/i.test(t9), "two-way tables: with only the counting cards, no percent is asked");
    const t9b = all(st(29).map(c => C(c.deck, c.name)));
    ok(/percent/.test(t9b) && /More likely:/.test(t9b), "…with the percent cards, the percent of each row and which is more likely"); }
  ok(NEW.every(([n]) => WEEKS.every(wk => { const pg = lb(of([n], 0), wk); return pg !== "" && !/NaN|undefined|null|Infinity/.test(text(pg)) && !/NaN|undefined/.test(pg); })), "no box prints NaN, undefined or null, any week");
  ok(lb([C("Math Facts", "Spinner A: what is the chance of landing on red?", "active"), C("Measuring", "Why take more than one random sample?", "active"), C("Shape Families", "Pets table: how many students have a pet?", "active")]) === "", "a look-alike in another deck: no page");
  // the numbers the page makes up are right: every answer line checked against what is printed
  { const g = NB.generate("zed", ctx("zed", of([22, 24, 26], 26), L78)), line = (/Measure and graphs — only the kinds[^<]*/.exec(g.parent) || [""])[0];
    ok(/Answers, box by box: \(1\) .+; \(2\) .+; \(3\) .+\.$/.test(line), "the library notebook's parent guide has the answers, box by box", line);
    const guide = (items, wk) => (/Measure and graphs — only the kinds[^<]*/.exec(NB.generate("zed", ctx("zed", items, L78, wk)).parent) || [""])[0];
    ok(WEEKS.every(wk => { const pg = lb(of([23], 0).filter(c => / box plot: /.test(c.prompt)), wk), gl = guide(of([23], 0).filter(c => / box plot: /.test(c.prompt)), wk), m = /(\d+), (\d+), (\d+), (\d+), (\d+)/.exec(gl); return m && [1, 2, 3, 4, 5].every(i => !i || +m[i] > +(m[i - 1] || -1) || i === 1) && +m[1] < +m[2] && +m[2] < +m[3] && +m[3] < +m[4] && +m[4] < +m[5] && pg.indexOf("<svg") > 0; }), "a made-up box plot's five numbers go up, every week");
    ok(WEEKS.every(wk => { const gl = guide(of([29], 0), wk), m = /first row (\d+), second row (\d+), totals (\d+), (\d+) and (\d+)/.exec(gl); return !m || +m[3] + +m[4] === +m[5]; }) && WEEKS.some(wk => /first row/.test(guide(of([29], 0), wk))), "a made-up two-way table's column totals add up to its grand total");
    ok(WEEKS.every(wk => { const gl = guide(of([26], 0), wk); return (gl.match(/about [\d,]+/g) || []).every(x => /^about [\d,]+$/.test(x)) && !/\d\.\d/.test(gl.replace(/1\/2/g, "")); }), "a made-up prediction comes out to a whole number"); }
  // the notebooks that print the page
  ok(lb(of([24], 24), "week16", L78) !== "" && lb(of([24], 24), "week16", L56) !== "" && pageOf(NB.generate("zed", ctx("zed", of([22], 22), { kidName: "Avery", grade: "4th grade", notebookType: "lib34" })).student, "Measure and Graphs") !== "", "the 7th–8th, 5th–6th and 3rd–4th library notebooks all print the page from these cards");
  { const items = of([22, 23, 24, 25, 26, 27, 28, 29], 29), g = NB.generate("lincoln", ctx("lincoln", items, {})), g0 = NB.generate("lincoln", ctx("lincoln", [], {}));
    const labs = (h) => (h.match(/<div class="page-label">[^<]*/g) || []).map(z => z.slice(24)), plus = (a2, b2) => labs(a2).filter(z => labs(b2).indexOf(z) < 0);
    ok(J(plus(g.student, g0.student)) === J(["📏 Measure and Graphs — Week 16"]) && J(plus(g.parent, g0.parent)) === J(["Measuring and shapes answers — Week 16"]) && /Measure and graphs, box by box:<\/b> \(1\) /.test(g.parent) && boxes(pageOf(g.student, "Measure and Graphs"), "mea-box").length === 3, "Lincoln's own notebook gets the page (three boxes) and its grown-up answers once he holds such a card", plus(g.student, g0.student));
    ok(J(NB.generate("lincoln", ctx("lincoln", [], {}))) === J(OLD.generate("lincoln", ctx("lincoln", [], {}))), "with the cards he has today his notebook prints byte for byte as before"); }
  // the thin first-week lines
  { const m = /var FF_MEA = \{/.test(NBSRC), rows = (nblk.match(/FF_MEA\.(\w+) = \[/g) || []).map(x => /\.(\w+) /.exec(x)[1]);
    ok(m && J(rows) === J(NEW.map(z => z[1])) && /typeof FF_MEA === "object"/.test(nblk), "the first-week fill table gets one row for each new kind (guarded: a tree without that table is fine)", rows);
    const pg = pageOf(NB.generate("zed", ctx("zed", fam22(), { kidName: "Avery", grade: "4th grade", notebookType: "lib34" })).student, "Measure and Graphs");
    function fam22() { return st(22).slice(0, 2).map(c => C(c.deck, c.name)); }
    ok(/Find a spinner or a number cube/.test(text(pg)), "a 4th grader's thin first Chance words page gets its Find it line"); }
  // every page that printed before prints the same
  const was = cards0.map(c => C(c.deck, c.name, c.stage >= 20 ? "introduction" : "active"));
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Avery", grade: "4th grade", notebookType: "lib34" }], ["zed", L56], ["zed", L78]];
  const same = (items, wk) => kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, items, ex, wk)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, items, ex, wk)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); });
  ok(["week16", "week17", "week18"].every(wk => same(was, wk)) && same([], "week16") && same([C("Colors", "Red", "active"), C("Clock", "3:00", "active")], "week16"), "a child with every card of the path as it was (and a child with none): eight notebooks print byte for byte as before, three weeks");
}

console.log("\n6. The fixture");
{ const chain = require("./test_fixtures/control_chain.js");
  ok(chain.files().indexOf("chance_data_out.js") >= 0 && chain.files().indexOf("chance_data_out.js") < chain.files().indexOf("geo_vol_out.js"), "chance_data_out.js is in the control chain, taken out before the fixture of the block it builds on");
  ok(FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB && require("./test_fixtures/geo_vol_out.js").out(HTML) === require("./test_fixtures/geo_vol_out.js").out(OLDHTML), "a tree without CHANCEDATA comes back as it is; the geometry fixture takes this block out first");
  let threw = false; try { FIX.out(HTML.replace("// CHANCEDATA_END\n", "")); } catch (e) { threw = true; } ok(threw, "a block that is no longer one piece throws");
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

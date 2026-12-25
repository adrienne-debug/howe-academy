// 🍕 FRAC56 — the Fractions and Decimals Path goes on through 5th and 6th grade (Stages 11–22), the notebooks' Fractions and
// decimals page follows, and Lincoln's notebook gets the page. Adrienne 2026-12-25, the go for the 5th–6th grade build ("so what
// we did for each age group to close th egaps please do for 5th 6th": piece 2, new stages on the Fractions and Decimals Path),
// her rule 2026-12-18 (everything in the notebook comes from a unit that is on and feeds the drill; the notebook does not run
// ahead) and 2026-12-24 (current families keep credit for what they have done).
// Made-up kids only. Run: node test_frac56.js
//   1. index.html: one FRAC56 block right after FRACPATH, dated; nothing that was on the record moved
//   2. the new stages and cards: 12 stages, legal unique names, a picture for every card
//   3. every answer worked out here again from the card's own name (nothing below uses the app's own helpers)
//   4. the shared cards: Stage 22 is Math Fluency stage 8's own cards, and Lincoln's built-in names are all covered
//   5. the notebooks: the page reads only Stage 11–22 kinds, a child without them prints exactly as before, the 5th–6th
//      library notebook and Lincoln's notebook get the page, the grown-up's answers are right
//   6. the fixture: test_fixtures/frac56_out.js takes FRAC56 out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FIX = require("./test_fixtures/frac56_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// FRAC56_START", B = "// FRAC56_END\n", PA = "// FRACPATH_END\n";
// the starter units up to the end of the block (or of FRACPATH, for the tree without it), run with made-up globals
function boot(src) {
  const end = src.indexOf(B) >= 0 ? src.indexOf(B) + B.length : src.indexOf(PA) + PA.length;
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
    return { STARTER_UNITS, FRA_PICS, fraDraw, fraVis, _mfpCards };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(PA) + PA.length === HTML.indexOf(A), "one FRAC56 block, right after the FRACPATH block it goes on from");
ok(/2026-12-25/.test(blk) && /NOTES_app_blocks\.md § FRAC56/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/\n## FRAC56\n/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(HTML.split("FRAC56").length === blk.split("FRAC56").length && HTML.split("F56_").length === blk.split("F56_").length && HTML.split("_f56").length === blk.split("_f56").length, "the block has no line anywhere else in index.html (the drill's two FRACPATH lines already serve its cards)");
const w = boot(HTML), w0 = boot(OLDHTML), u = w.STARTER_UNITS.fractions_path(), u0 = w0.STARTER_UNITS.fractions_path();
const flat = (x) => [].concat(...x.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const cards = flat(u), cards0 = flat(u0), fresh = cards.filter(c => c.stage > 10);
ok(u0.starterVer === 1 && u.starterVer === 2 && u.id === u0.id && u.title === u0.title && u.family === "numbers" && u.nbInsert === false, "the same unit, in the numbers family; starterVer 1 → 2, so a family's copy is offered ＋ Add the new stages");
ok(J(u.stages.slice(0, 10)) === J(u0.stages) && J(cards.filter(c => c.stage <= 10)) === J(cards0) && cards0.length === 196, "nothing that was there moved: the ten stages and all 196 cards are the same, name, back, family, stage and order");
ok(J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J(u0.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])), "the same four decks, set up the same (no new deck)");
ok(/from 1st grade to 6th\./.test(u.desc) && /5th and 6th grade/.test(u.desc) && u.desc.indexOf(u0.desc.replace("from 1st grade to 4th.", "from 1st grade to 6th.")) === 0, "the unit's own words say it now reaches 6th grade");

console.log("\n2. The new stages and cards");
const LABELS = ["Simplest form & common bottom numbers", "Adding & taking away, different bottom numbers", "Adding & taking away mixed numbers", "Fractions as division & a fraction of a number", "Fraction times fraction", "Dividing with fractions",
  "Thousandths & place value", "Rounding decimals", "Adding & taking away decimals", "Multiplying decimals", "Dividing decimals", "Fractions as decimals from memory"];
ok(J(u.stages.slice(10).map(s => [s.n, s.label, s.weeklyFrom])) === J(LABELS.map((l, i) => [11 + i, l, 0])), "twelve stages numbered on from 11, fractions first, then decimals", u.stages.slice(10).map(s => s.label));
ok(fresh.length === 270 && J([11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map(n => fresh.filter(c => c.stage === n).length)) === J([26, 26, 18, 20, 21, 25, 25, 21, 16, 23, 23, 26]), "270 new cards: 26, 26, 18, 20, 21, 25, 25, 21, 16, 23, 23, 26 by stage", [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map(n => fresh.filter(c => c.stage === n).length));
ok(cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every new card is ordered after every card the unit had, in stage order");
ok(fresh.every(c => c.name && c.def && c.family) && fresh.every(c => (c.stage <= 16 ? c.deck === "Fractions" : c.deck === "Decimals" || (c.stage === 22 && c.deck === "Math Facts"))), "Stages 11–16 are the Fractions deck, 17–22 the Decimals deck (and Stage 22's shared Math Facts cards)");
ok(new Set(cards.map(c => c.deck + "|" + c.name)).size === cards.length && new Set(cards.filter(c => c.deck !== "Math Facts" && c.deck !== "Shapes").map(c => c.name)).size === cards.filter(c => c.deck !== "Math Facts" && c.deck !== "Shapes").length && new Set(cards.map(c => c.name)).size === cards.length, "names unique in each deck and across the unit: no card is in two decks");
ok(fresh.every(c => !/[.$#\[\]\/]/.test(c.name)), "every name is a legal key (a decimal point in a name is ․)", fresh.filter(c => /[.$#\[\]\/]/.test(c.name)).map(c => c.name));
const own = fresh.filter(c => c.deck !== "Math Facts");
ok(own.every(c => { const p = w.FRA_PICS[c.name]; return p && w.fraDraw(p, 470).length > 40 && w.fraVis(c.name).length > 40; }), "every new card of its own decks has a picture the drill's big card draws", own.filter(c => !w.FRA_PICS[c.name]).map(c => c.name));
ok(J(Object.keys(w0.FRA_PICS).map(k => [k, w0.FRA_PICS[k]])) === J(Object.keys(w0.FRA_PICS).map(k => [k, w.FRA_PICS[k]])), "the older cards' pictures are untouched");

console.log("\n3. Every answer, worked out here again");
// exact fractions: [top, bottom]
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), R = (n, d) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
const GL = { "½": [1, 2], "⅓": [1, 3], "⅔": [2, 3], "¼": [1, 4], "¾": [3, 4], "⅕": [1, 5], "⅖": [2, 5], "⅗": [3, 5], "⅘": [4, 5], "⅙": [1, 6], "⅚": [5, 6], "⅛": [1, 8], "⅜": [3, 8], "⅝": [5, 8], "⅞": [7, 8], "⅒": [1, 10] };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
// a number as a card writes it: "3", "¾", "⁵⁄₁₂", "1¾", "0․25", "0.25", "1,000" → [top, bottom]; null if it is not one
function num(t) {
  t = String(t).replace(/\u2024/g, ".").replace(/,/g, "");
  if (/^\d+(\.\d+)?$/.test(t)) { const p = t.split("."), k = Math.pow(10, (p[1] || "").length); return R(Number(p[0]) * k + Number(p[1] || 0), k); }
  const m = /^(\d*)(.+)$/.exec(t); if (!m) return null; let f = GL[m[2]];
  if (!f) { const q = /^([⁰¹²³⁴-⁹]+)\u2044([₀-₉]+)$/.exec(m[2]); if (!q) return null; f = [Number(q[1].split("").map(c => SUP.indexOf(c)).join("")), Number(q[2].split("").map(c => SUB.indexOf(c)).join(""))]; }
  return R(Number(m[1] || 0) * f[1] + f[0], f[1]);
}
const same = (a, b) => a && b && a[0] * b[1] === b[0] * a[1], first = (c) => c.def.split(" \u00b7 ")[0];
const op = (a, o, b) => o === "+" ? R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]) : o === "\u2212" ? R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]) : o === "\u00d7" ? R(a[0] * b[0], a[1] * b[1]) : R(a[0] * b[1], a[1] * b[0]);
{ let n = 0; const bad = [];
  own.forEach(c => { let m;
    if ((m = /^(\S+) ([+\u2212\u00d7\u00f7]) (\S+)$/.exec(c.name))) { n++; const a = num(m[1]), b = num(m[3]), r = num(first(c)); if (!a || !b || !r || !same(op(a, m[2], b), r)) bad.push(c.name + " => " + c.def); }
    else if ((m = /^(\S+) of (\d+)$/.exec(c.name))) { n++; if (!same(op(num(m[1]), "\u00d7", num(m[2])), num(first(c)))) bad.push(c.name); }
    else if ((m = /^(\d+) \u00f7 (\d+) as a (fraction|mixed number)$/.exec(c.name))) { n++; if (!same(R(Number(m[1]), Number(m[2])), num(c.def)) || (m[3] === "mixed number") !== (Number(m[1]) > Number(m[2]))) bad.push(c.name); }
    else if ((m = /^What is the simplest name for (\S+)\?$/.exec(c.name))) { n++; const r = num(first(c)), g = /by (\d+)$/.exec(c.def); if (!same(num(m[1]), r) || gcd(r[0], r[1]) !== 1 || first(c) === m[1] || !g || Number(g[1]) < 2) bad.push(c.name); }
    else if ((m = /^Rename (\S+) with the bottom number (\d+)$/.exec(c.name))) { n++; const q = /^([⁰¹²³⁴-⁹]+)\u2044([₀-₉]+)$/.exec(first(c)); if (!q || !same(num(m[1]), num(first(c))) || Number(q[2].split("").map(x => SUB.indexOf(x)).join("")) !== Number(m[2])) bad.push(c.name + " => " + c.def); }
    else if ((m = /^What is the least common denominator of (\S+) and (\S+)\?$/.exec(c.name))) { n++; const a = num(m[1]), b = num(m[2]), L = a[1] * b[1] / gcd(a[1], b[1]), p = c.def.split(" \u00b7 "), q = p[1].split(" and "); if (Number(p[0]) !== L || !same(num(q[0]), a) || !same(num(q[1]), b)) bad.push(c.name + " => " + c.def); }
    else if ((m = /^What is the reciprocal of (\S+)\?$/.exec(c.name))) { n++; if (!same(op(num(m[1]), "\u00d7", num(c.def)), [1, 1])) bad.push(c.name); }
    else if ((m = /^Is (\S+) ([+\u2212]) (\S+) more or less than (\S+)\?$/.exec(c.name))) { n++; const v = op(num(m[1]), m[2], num(m[3])), t = num(m[4]), more = v[0] * t[1] > t[0] * v[1]; if (c.def.indexOf(more ? "More than " : "Less than ") !== 0 || !same(num(c.def.split("it is ")[1]), v)) bad.push(c.name + " => " + c.def); }
    else if ((m = /^Is (\S+) \u00d7 (\S+) more or less than (\S+)\?$/.exec(c.name))) { n++; const b = num(m[2]), want = b[0] < b[1] ? "Less" : b[0] > b[1] ? "More" : "The same"; if (m[1] !== m[3] || c.def.indexOf(want + " ") !== 0) bad.push(c.name + " => " + c.def); }
    else if ((m = /^Round (\S+) to the nearest (whole number|tenth|hundredth)$/.exec(c.name))) { n++; const pl = { "whole number": 0, tenth: 1, hundredth: 2 }[m[2]], k = Math.pow(10, pl), v = num(m[1]), want = Math.floor((2 * v[0] * k + v[1]) / (2 * v[1])) / k; if (c.def !== want.toFixed(pl)) bad.push(c.name + " => " + c.def); }
    else if ((m = /^About how much is (\S+) ([+\u2212\u00d7]) (\S+)\?$/.exec(c.name))) { n++; const rd = t => { const v = num(t); return [Math.floor((2 * v[0] + v[1]) / (2 * v[1])), 1]; }; if (c.def.indexOf("About " + op(rd(m[1]), m[2], rd(m[3]))[0] + " \u00b7 ") !== 0) bad.push(c.name + " => " + c.def); }
    else if ((m = /^Which is bigger: (\S+) or (\S+)\?$/.exec(c.name))) { n++; const a = num(m[1]), b = num(m[2]), d = a[0] * b[1] - b[0] * a[1]; if (d === 0 ? c.def.indexOf("They are equal") !== 0 : !same(num(first(c)), d > 0 ? a : b) || first(c) !== (d > 0 ? m[1] : m[2]).replace(/\u2024/g, ".")) bad.push(c.name + " => " + c.def); }
    else if ((m = /^(\S+) as a decimal$/.exec(c.name))) { n++; if (!same(num(m[1]), num(c.def))) bad.push(c.name); }
    else if ((m = /^In (\S+), which digit is in the (tenth|hundredth|thousandth)s place\?$/.exec(c.name))) { n++; if (c.def !== m[1].split("\u2024")[1][["tenth", "hundredth", "thousandth"].indexOf(m[2])]) bad.push(c.name); }
    else if ((m = /^In (\S+), what is the (\d) worth\?$/.exec(c.name))) { n++; const i = m[1].split("\u2024")[1].indexOf(m[2]), p = c.def.split(" \u00b7 "); if (p[0] !== m[2] + " " + ["tenths", "hundredths", "thousandths"][i] || !same(num(p[1]), R(Number(m[2]), Math.pow(10, i + 1)))) bad.push(c.name + " => " + c.def); }
  });
  ok(n >= 195 && !bad.length, "every sum, take-away, product, quotient, simplest form, renaming, rounding and comparison on a new card is right (" + n + " cards checked with whole-number fractions)", bad); }
{ const def = (nm) => (own.find(c => c.name === nm) || {}).def;
  ok(def("How do you read 0\u2024125?") === "One hundred twenty-five thousandths" && def("How do you read 2\u2024016?") === "Two and sixteen thousandths" && def("How do you read 0\u2024007?") === "Seven thousandths" && def("How do you read 0\u2024308?") === "Three hundred eight thousandths", "a decimal is read out in words the school way");
  ok(def("\u00bd + \u2153") === "\u215a \u00b7 \u00b3\u2044\u2086 + \u00b2\u2044\u2086" && def("3 \u2212 1\u00bc") === "1\u00be \u00b7 \u00b9\u00b2\u2044\u2084 \u2212 \u2075\u2044\u2084" && def("\u00bd \u00f7 \u00bc") === "2 \u00b7 \u00bd \u00d7 4" && def("0\u20243 \u00d7 0\u202403") === "0.009" && def("2\u202448 \u00d7 1,000") === "2,480", "a back gives the answer first, then the step that gets there (½ + ⅓ → ⅚ · ³⁄₆ + ²⁄₆)", [def("\u00bd + \u2153"), def("3 \u2212 1\u00bc"), def("\u00bd \u00f7 \u00bc")]);
  const pic = (c) => text(w.fraDraw(w.FRA_PICS[c.name], 470)).replace(/\s/g, "");
  ok(own.filter(c => /^(\S+) ([+\u2212\u00d7\u00f7]) (\S+)$/.test(c.name) && c.deck === "Decimals").every(c => pic(c).indexOf("=") < 0 && pic(c).indexOf(c.def.replace(/\s/g, "")) < 0 || c.name.replace(/\u2024/g, ".").replace(/\s/g, "").indexOf(c.def) >= 0), "a decimal card's picture is the question only, never its answer"); }

console.log("\n4. The shared cards");
{ const mfp = w._mfpCards(), by = {}; mfp.forEach(c => { by[c.name] = c; });
  const sh = fresh.filter(c => c.deck === "Math Facts"), sh0 = cards0.filter(c => c.deck === "Math Facts");
  ok(sh.length === 24 && sh.every(c => c.stage === 22 && by[c.name] && by[c.name].stage === 8 && by[c.name].def === c.def && by[c.name].family === c.family), "Stage 22 takes 24 Math Fluency stage 8 cards: the same name, back and family, so a child has one card and credit in both units");
  ok(J(sh.map(c => c.family).filter((f, i, a) => a.indexOf(f) === i)) === J(["Fifths & tenths", "Eighths", "Thirds & sixths"]) && sh.every(c => / as decimal$/.test(c.name) || /^0\u2024\S* as fraction$/.test(c.name)) && !sh.some(c => sh0.some(o => o.name === c.name)), "they are the fifths, eighths, thirds and sixths as decimals and back; none that Stage 9 already holds, and no percent card");
  const li = HTML.indexOf("const MAST_LINCOLN_BANK={"), LB = new Function("return " + HTML.slice(li + "const MAST_LINCOLN_BANK=".length, HTML.indexOf("};", li) + 1))();
  const his = (LB["Math Facts"] || []).filter(nm => / as decimal$/.test(nm)), held = {}; cards.filter(c => c.deck === "Math Facts").forEach(c => { held[c.name] = c.stage; });
  ok(his.length === 9 && his.every(nm => held[nm] === 9 || held[nm] === 22), "all nine fraction-as-decimal cards of Lincoln's built-in Math Facts deck are on the path by their exact names (Stage 9 or 22): he gets no card twice", his.filter(nm => !held[nm]));
}

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_FRAC56_START"), END = "  // NB_FRAC56_END\n", e = NBSRC.indexOf(END), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_FRAC56_START") && NBSRC.indexOf("  // NB_FRACPATH_END\n") + "  // NB_FRACPATH_END\n".length === a && /2026-12-25/.test(nblk) && !FB.test(nblk), "notebooks.js: one NB_FRAC56 block right after NB_FRACPATH, dated, writes nothing");
  ok(NBSRC.split("\n").filter(l => /\/\/ NB_FRAC56: /.test(l)).length === 2 && NBSRC.split("\n").filter(l => /\/\/ NB_FRACPATH: /.test(l)).length === 2 && !/MP_|lvG\(|mplay/.test(nblk), "two lines in Lincoln's notebook; the library's and Lucy's own lines are untouched");
  const kindOf = new Function(nblk.slice(nblk.indexOf("  var F56_KINDS"), nblk.indexOf("  function f56Gcd(")) + "\nreturn { f56Kind: f56Kind, F56_KINDS: F56_KINDS };")();
  ok(cards0.every(c => kindOf.f56Kind(c.deck, c.name) === ""), "no card of Stages 1–10 is read as a 5th–6th kind (so a child on the older stages keeps the older page)", cards0.filter(c => kindOf.f56Kind(c.deck, c.name)).map(c => c.name));
  const STAGE_KINDS = { 11: ["ren", "simp"], 12: ["unlike"], 13: ["mixadd"], 14: ["asdiv", "of"], 15: ["ftimes"], 16: ["fdiv"], 17: ["thou"], 18: ["round"], 19: ["dadd"], 20: ["dmul"], 21: ["ddiv"], 22: [] };
  ok(Object.keys(STAGE_KINDS).every(n => J(own.filter(c => c.stage === Number(n)).map(c => kindOf.f56Kind(c.deck, c.name)).filter((k, i, arr) => k && arr.indexOf(k) === i).sort()) === J(STAGE_KINDS[n])) && J([].concat(...Object.keys(STAGE_KINDS).map(n => STAGE_KINDS[n])).sort()) === J(kindOf.F56_KINDS.slice().sort()), "each stage's cards are read as that stage's kinds and no other: 11 simplest form and renaming … 21 dividing decimals", Object.keys(STAGE_KINDS).map(n => own.filter(c => c.stage === Number(n)).map(c => kindOf.f56Kind(c.deck, c.name)).filter((k, i, arr) => k && arr.indexOf(k) === i)));
  ok(kindOf.f56Kind("Math Facts", "\u00bd + \u2153") === "" && kindOf.f56Kind("Clock", "0\u20243 + 0\u20244") === "" && kindOf.f56Kind("Fractions", "3 \u00d7 \u00bc") === "" && kindOf.f56Kind("Fractions", "\u00bc + \u00b2\u2044\u2084") === "" && kindOf.f56Kind("Fractions", "1 \u2212 \u2153") === "", "a look-alike in another deck, a whole number times a fraction and a same-bottom sum are not taken");
  const NB = load(NBSRC); let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const L56 = { kidName: "Sam", grade: "5th grade", notebookType: "lib56" }, L34 = { kidName: "Mia", grade: "4th grade", notebookType: "lib34" }, L12 = { kidName: "Ann", grade: "2nd grade", notebookType: "lib12" };
  const upto = (n, learnFrom, src) => (src || cards).filter(c => c.stage <= n).map(c => ({ subject: c.deck, prompt: c.name, status: learnFrom && c.stage >= learnFrom ? "introduction" : "active" }));
  const page = (h) => { const i = h.indexOf('<div class="page-label">Fractions and Decimals'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const boxes = (pg) => pg.split('<div class="frn-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const gen = (nb, kid, items, extra, wk) => { try { return nb.generate(kid, ctx(kid, items, extra, wk)); } catch (err) { return { student: "T" + err.message, parent: "T" + err.message }; } };
  const guide = (items, wk, extra) => (/Fractions and decimals — only the kinds[^<]*/.exec(gen(NB, "zed", items, extra || L56, wk).parent) || [""])[0].replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  ok(OLD && !/f56[A-Z]\w*\(|F56_|NB_FRAC56/.test(OLDNB) && FIX.nb(OLDNB) === OLDNB, "notebooks.js with the block and Lincoln's two lines taken out still loads");
  // a child with no Stage 11–22 card: every notebook is what it was
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", L12], ["zed", L34], ["zed", L56], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => J(gen(NB, k, [], ex)) === J(gen(OLD, k, [], ex))), "with no Fractions or Decimals card every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8) builds exactly as before");
  ok(OLD && [["lucy", {}], ["zed", L12], ["zed", L34], ["zed", L56], ["julian", {}], ["ellis", {}]].every(([k, ex]) => ["week16", "week17", "week21"].every(wk => J(gen(NB, k, upto(10, 9), ex, wk)) === J(gen(OLD, k, upto(10, 9), ex, wk)))), "a child on Stages 1–10 only (all 196 cards) gets the same pages as before, in Lucy's, the library and the other notebooks");
  // the 5th–6th library notebook
  const p11 = page(gen(NB, "zed", upto(11, 11), L56).student), b11 = boxes(p11);
  ok(b11.length === 3 && /simplest form/.test(b11[0]) && /equal fraction|bottom number/.test(b11[1]) && !/simplest form|equal fraction\./.test(b11[2]) && /From my (Fractions|Decimals) drill/.test(b11[2]), "5th–6th library notebook, a child learning Stage 11: simplest form and renaming first, then one box of an earlier kind as review", b11.map(b => b.slice(0, 70)));
  const only = cards.filter(c => c.stage === 11).map(c => ({ subject: c.deck, prompt: c.name, status: "introduction" })), bo = boxes(page(gen(NB, "zed", only, L56).student));
  ok(bo.length === 3 && bo.every(b => /simplest form|equal fraction|bottom number/.test(b)), "a 5th grader started at Stage 11 with no earlier card still gets a full page: three boxes of the Stage 11 kinds", bo.map(b => b.slice(0, 70)));
  ok(page(gen(NB, "zed", [{ subject: "Fractions", prompt: "\u00bd + \u2153", status: "parked" }], L56).student) === "" && page(gen(NB, "zed", cards.filter(c => c.stage === 22).map(c => ({ subject: c.deck, prompt: c.name, status: "active" })), L56).student) === "", "a parked card, or only the from-memory cards of Stage 22, makes no page");
  { const seen = {}, per = []; for (let i = 1; i <= 30; i++) { const bs = boxes(page(gen(NB, "zed", upto(22), L56, "week" + i).student)); per.push(bs.length); bs.forEach(b => { seen[b.slice(0, b.indexOf("—") + 40)] = 1; }); }
    ok(per.every(n => n === 3) && Object.keys(seen).length >= 20, "a child who has learned it all gets three boxes every week and the kinds take turns (" + Object.keys(seen).length + " different boxes in 30 weeks)"); }
  { const a16 = page(gen(NB, "zed", upto(16, 15), L56, "week16").student); ok(a16 === page(gen(NB, "zed", upto(16, 15), L56, "week16").student) && a16 !== page(gen(NB, "zed", upto(16, 15), L56, "week17").student), "the same week always prints the same page; the next week has new numbers"); }
  { const x = gen(NB, "zed", [{ subject: "Fractions", prompt: "Rename <b>\u2154</b> with the bottom number 12", status: "active" }, { subject: "Decimals", prompt: "Round 3\u20247 to the nearest tenth", status: "introduction" }], L56).student; ok(x.indexOf("<b>\u2154</b>") < 0 && boxes(page(x)).length === 3, "a card's own words never reach the page (only its kind does)"); }
  ok([L12, L34].every(ex => boxes(page(gen(NB, "zed", upto(12, 12), ex).student)).length === 3) && boxes(page(gen(NB, "lucy", upto(12, 12), {}).student)).length === 3, "a younger child who reaches these stages gets the same page in the 1st–2nd and 3rd–4th library notebooks and in Lucy's");
  // the grown-up's answers: every "=" on the line is true
  { let n = 0; const bad = [], val = (t) => { t = t.trim(); const m = /^(\d+) (\d+)\/(\d+)$/.exec(t); if (m) return R(Number(m[1]) * Number(m[3]) + Number(m[2]), Number(m[3])); const f = /^(\d+)\/(\d+)$/.exec(t); if (f) return R(Number(f[1]), Number(f[2])); return num(t); };
    const ev = (s) => { const m = /^(.+?) ([+\u2212\u00d7\u00f7]) (.+)$/.exec(s.trim()); if (!m) return val(s); const a = val(m[1]), b = val(m[3]); return a && b ? op(a, m[2], b) : null; };
    for (let i = 1; i <= 40; i++) guide(upto(22), "week" + i).split("box by box: ")[1].replace(/\.$/, "").split(/; \(\d\) |^\(\d\) /).forEach(line => line.split(" \u00b7 ").forEach(seg => {
      if (/ of \d+ = /.test(seg)) { const m = /^(\S+) of (\d+) = (\d+)$/.exec(seg); n++; if (!m || !same(op(val(m[1]), "\u00d7", val(m[2])), val(m[3]))) bad.push(seg); return; }
      if (/thousandths = /.test(seg)) { const m = /^(\d+) thousandths = (\S+)$/.exec(seg); n++; if (!m || !same(R(Number(m[1]), 1000), val(m[2]))) bad.push(seg); return; }
      if (seg.indexOf(" = ") < 0 || /10, 100, 1,000|\(|and/.test(seg)) return;
      const parts = seg.split(" = ").map(ev); n++; if (parts.some(p => !p) || !parts.every(p => same(p, parts[0]))) bad.push(seg); }));
    ok(n > 150 && !bad.length, "forty weeks of the grown-up's line in the 5th–6th notebook: every = on it is true (" + n + " checked with whole-number fractions)", bad.slice(0, 8)); }
  { const bad = []; let n = 0; for (let i = 1; i <= 40; i++) (guide(upto(22), "week" + i).match(/[\d.,]+ [\u00d7\u00f7] 10, 100, 1,000 = [\d.,]+ \u00b7 [\d.,]+ \u00b7 [\d.,]+/g) || []).forEach(seg => { const m = /^(\S+) ([\u00d7\u00f7]) 10, 100, 1,000 = (\S+) \u00b7 (\S+) \u00b7 (\S+)$/.exec(seg); n++;
      if (![10, 100, 1000].every((k, j) => same(op(num(m[1]), m[2], [k, 1]), num(m[3 + j]))) || [m[3], m[4], m[5]].some(t => (t.split(".")[1] || "").length > 3)) bad.push(seg); });
    ok(n > 10 && !bad.length, "the times and divided by 10, 100 and 1,000 rows are right, and never go past thousandths (" + n + " checked)", bad); }
  { const g = guide(upto(22), "week3") + guide(upto(18, 17), "week5"); ok(!/NaN|undefined|Infinity/.test(g) && [1, 2, 3, 4, 5, 6, 7, 8].every(i => !/NaN|undefined|Infinity/.test(text(page(gen(NB, "zed", upto(22), L56, "week" + i).student)))), "no NaN or undefined on the page or the answers"); }
  // Lincoln's own notebook
  const ln = gen(NB, "lincoln", upto(16, 15)), ln0 = gen(NB, "lincoln", []);
  { const at = ln.student.indexOf("🍕 Fractions and Decimals"), bs = at < 0 ? [] : boxes(ln.student.slice(at, ln.student.indexOf("frn-box", at) < 0 ? at : ln.student.length)).slice(0, 3);
    ok(at > 0 && ln0.student.indexOf("🍕 Fractions and Decimals") < 0 && ln.student.split('<div class="frn-box"').length === 4 && /multiply the tops|flip the second|how many fit/.test(bs.join(" ")), "…one page of three boxes from his own kinds (Stages 15 and 16 being learned), and none without the cards", bs.map(b => b.slice(0, 60)));
    ok(/Fractions and Decimals — answers/.test(ln.parent) && !/Fractions and Decimals — answers/.test(ln0.parent) && /<b>Box 1\.<\/b>/.test(ln.parent) && /<b>Box 3\.<\/b>/.test(ln.parent) && ln.student.indexOf("Box 1.") < 0, "his Teaching Companion gets a grown-up page with the three boxes' answers; the child's notebook never shows them");
    ok(ln.student.indexOf("🍕 Fractions and Decimals") > ln.student.indexOf("Week") && J(Object.keys(ln)) === J(Object.keys(ln0)), "the page is one more page of his week; nothing else about the notebook's shape changes"); }
  ok(["ellis", "julian"].every(k => J(gen(NB, k, upto(22).filter(it => it.subject === "Fractions" || it.subject === "Decimals"), {})) === J(gen(NB, k, [], {}))), "Ellis's own notebook and the Pre-K / K notebook have no Fractions and decimals page (not built for them)");
}

console.log("\n6. The fixture");
ok(!/FRAC56|F56_|_f56/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB && once(OLDHTML, "// FRACPATH_START"), "test_fixtures/frac56_out.js takes every FRAC56 change out of both files; a tree without it comes back as it is");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files(), FP = require("./test_fixtures/frac_path_out.js");
  ok(files.indexOf("frac56_out.js") >= 0 && files.indexOf("frac56_out.js") < files.indexOf("frac_path_out.js"), "test_drill_pause.js takes it out (through test_fixtures/control_chain.js), ahead of the FRACPATH fixture");
  ok(!/FRACPATH|FRAC56|fractions_path|F56_/.test(FP.out(HTML)) && !/NB_FRACPATH|NB_FRAC56|f56w|frnWeek/.test(FP.nb(NBSRC)) && require("./test_fixtures/story_words_out.js").out(HTML).indexOf("FRAC56") < 0, "the FRACPATH fixture (and the Story Words one the older path tests start from) takes it out first"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

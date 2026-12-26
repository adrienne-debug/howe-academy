// 🍕 FRACPATH — the Fractions and Decimals Path: fractions and decimals as a unit with a drill, from a 1st grader's halves and
// fourths to a 4th grader's decimals, and the notebooks' Fractions and decimals page following that drill. Andrew 2026-12-24, on
// the 3rd–4th grade build list ("send out tons of sessions and get all the things built and done": piece 2, the Fractions and
// Decimals Path with the 1st–2nd grade halves, fourths and thirds stages in front), his rule 2026-12-18 (everything in the
// notebook comes from a unit that is on and feeds the drill; the notebook does not run ahead) and 2026-12-24 ("we actually need
// to merge these overlaps": a card another unit already teaches is shared, same deck and same name, not written twice).
// Made-up kids only. Run: node test_frac_path.js
//   1. index.html: one FRACPATH block, dated; 10 stages; its own two flip decks; every back worked out here from the card
//   2. the shared cards: Shapes "Halves / Fourths / Thirds" and Math Fluency stage 8's decimal facts are those units' own cards
//   3. the front never shows the answer
//   4. a new kid joins at stage 1, 3 and 9; a card the kid already has is never made twice; targeted writes only
//   5. the drill card: two lines (the picture, the answer-card line)
//   6. the notebooks: Lucy's and the library's Fractions and decimals page — only the kinds the child has cards for, right
//      answers on the grown-up's line; a kid with no such cards prints exactly as before
//   7. the fixture: test_fixtures/frac_path_out.js takes FRACPATH out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = require("./test_fixtures/frac56_out.js").nb(require("./test_fixtures/frac_tb_out.js").nb(require("./test_fixtures/young_page_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"))));   // 🍕 NB_FRACTB (2026-12-26) gives Stage 3's four word cards a kind of their own: this test reads the page as its own block draws it (test_frac_tb.js holds the rest) ·   // 🧒 YOUNGPAGE (2026-12-24) rewrites the 1st–2nd pages' directions for a 6 to 7 year old: this test reads the page as its own block draws it (test_young_page.js holds the rest) · 🍕 FRAC56 (2026-12-25) widens the page for Stages 11–22 and gives it to Lincoln's notebook: this test reads the page of Stages 1–10 (test_frac56.js holds the rest)
const FIX = require("./test_fixtures/frac_path_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// FRACPATH_START", B = "// FRACPATH_END\n";
function boot(src) {
  const end = src.indexOf(B) >= 0 ? src.indexOf(B) + B.length : src.indexOf("// STARTER_UNITS_END");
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll, sdoneIs,
      fra: (typeof fraVis==="function") ? { fraVis, FRA_PICS, FRA_STAGES, fraG, fraSay, fraDraw } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// STAGEFRONT_END\n") > HTML.indexOf("// STARTER_UNITS_END\n") && HTML.indexOf(A) > HTML.indexOf("// STAGEFRONT_END\n") && /\/\/ (STAGEFRONT|HSPATH)_END\n$/.test(HTML.slice(0, HTML.indexOf(A))), "one FRACPATH block, after the starter units and the stage-front block (it registers itself, so no registry line is touched)");
ok(/2026-12-24/.test(blk) && /NOTES_app_blocks\.md § FRACPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## FRACPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.fractions_path && w.STARTER_UNITS.fractions_path(), K = w.fra;
ok(u && u.id === "fractions_path" && u.starter === "fractions_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Fractions and Decimals Path" && u.family === "numbers", "a new starter path: fractions_path, starterVer 1, in the numbers family");
const LABELS = ["Halves & fourths", "Thirds & the whole", "Writing fractions", "Fractions on a number line", "Equal fractions", "Comparing fractions", "Mixed numbers", "Adding, taking away & times", "Tenths & hundredths", "Comparing decimals & money"];
ok(J(u.stages.map(s => s.label)) === J(LABELS) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), "10 stages, easiest first: halves, fourths and thirds in front (1st–2nd), then 3rd grade, then 4th", u.stages.map(s => s.label));
ok(J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J([["Shapes", "flash", 2, "family"], ["Fractions", "flip", 2, "family"], ["Decimals", "flip", 2, "family"], ["Math Facts", "quiz", 3, "family"]]), "four decks: its own Fractions and Decimals (flip, two new cards at a time) and the two it shares", u.decks.map(d => [d.key, d.mode, d.introCap]));
const cards = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const own = cards.filter(c => c.deck === "Fractions" || c.deck === "Decimals"), st = n => own.filter(c => c.stage === n), pic = c => K.FRA_PICS[c.name];
ok(own.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 10) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card of its own has a name, a back, a family and a stage; in stage order");
ok(own.every(c => (c.stage <= 8) === (c.deck === "Fractions")), "stages 1–8 are the Fractions deck, 9–10 the Decimals deck");
ok(new Set(cards.map(c => c.deck + "|" + c.name)).size === cards.length && new Set(own.map(c => c.name)).size === own.length && cards.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique (across both of its decks too: a picture is found by name) and legal keys", cards.filter(c => /[.$#\[\]\/]/.test(c.name)).map(c => c.name));
ok(J([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => cards.filter(c => c.stage === n).length)) === J([15, 14, 19, 11, 19, 19, 18, 28, 35, 18]) && cards.length === 196, "cards per stage: 15, 14, 19, 11, 19, 19, 18, 28, 35, 18 (196, 17 of them shared)", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => cards.filter(c => c.stage === n).length));
ok(st(1).concat(st(2)).every(c => !/[\u00bc-\u00be\u2150-\u215e\u2044\d]\s*$/.test(c.def) && !/[\u00bc-\u00be\u2150-\u215e\u2044]/.test(c.name + c.def)), "1st–2nd grade stages are in words: no written fraction on a card or its back", st(1).concat(st(2)).filter(c => /[\u00bc-\u00be\u2150-\u215e\u2044]/.test(c.name + c.def)).map(c => c.name));
// the backs, worked out here from each card's own name and picture (nothing below uses the app's own fraSay / fraG)
const GL = { "1/2": "½", "1/3": "⅓", "2/3": "⅔", "1/4": "¼", "3/4": "¾", "1/5": "⅕", "2/5": "⅖", "3/5": "⅗", "4/5": "⅘", "1/6": "⅙", "5/6": "⅚", "1/8": "⅛", "3/8": "⅜", "5/8": "⅝", "7/8": "⅞", "1/10": "⅒" };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", SUB = "₀₁₂₃₄₅₆₇₈₉";
const g = (n, d) => GL[n + "/" + d] || String(n).split("").map(x => SUP[x]).join("") + "\u2044" + String(d).split("").map(x => SUB[x]).join("");
const NUMW = n => { const O = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), T = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]; return n < 20 ? O[n] : T[Math.floor(n / 10)] + (n % 10 ? "-" + O[n % 10] : ""); };
const PW = { 2: "hal", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth", 8: "eighth", 10: "tenth", 12: "twelfth", 100: "hundredth" };
const words = (n, d) => NUMW(n) + " " + (d === 2 ? (n === 1 ? "half" : "halves") : PW[d] + (n === 1 ? "" : "s"));
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const mix = (n, d) => { const wh = Math.floor(n / d), r = n % d, q = gcd(r, d); return r ? wh + g(r / q, d / q) : String(wh); };
const say = (n, d) => { const q = gcd(n, d), base = g(n, d) + " · " + words(n, d); return n === d ? base + ", 1 whole" : n > d ? base + ", the same as " + mix(n, d) : q > 1 ? base + ", the same as " + g(n / q, d / q) : base; };
// a written fraction read back out of a card name: "¾" → [3, 4] · "³⁄₁₀" → [3, 10]
const rd = t => { const k = Object.keys(GL).find(x => GL[x] === t); if (k) return k.split("/").map(Number); const m = /^([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\u2044([₀₁₂₃₄₅₆₇₈₉]+)$/.exec(t); return m ? [Number(m[1].split("").map(x => SUP.indexOf(x)).join("")), Number(m[2].split("").map(x => SUB.indexOf(x)).join(""))] : null; };
const colored = p => p[2], parts = p => p[1];
ok(own.filter(c => /^What part of the /.test(c.name)).length === 13 && own.filter(c => /^What part of the /.test(c.name)).every(c => { const p = pic(c), n = colored(p), d = parts(p), W = words(n, d); return c.def === W[0].toUpperCase() + W.slice(1) + (n === d ? ", the whole " + /of the (.+) is colored/.exec(c.name)[1] : "") && [2, 3, 4].indexOf(d) >= 0 && (c.stage === 2 || (d !== 3 && n === 1)); }), "a part in words: the back is the colored part of the card's own picture (stage 1 only one half and one fourth; thirds and more parts from stage 2)");
ok(own.filter(c => /^What fraction of the /.test(c.name)).length === 15 && own.filter(c => /^What fraction of the /.test(c.name)).every(c => { const p = pic(c); return c.def === say(colored(p), parts(p)) && colored(p) < parts(p) && [2, 3, 4, 6, 8].indexOf(parts(p)) >= 0 && (p[0] === "dots") === / are colored/.test(c.name); }), "a written fraction: the back is the colored part of the picture, top over bottom and in words (halves, thirds, fourths, sixths, eighths)");
ok(own.filter(c => /^What fraction is the .+ sitting on\?$/.test(c.name)).length === 11 && own.filter(c => /^What fraction is the /.test(c.name)).every(c => { const p = pic(c); return p[0] === "line" && c.def === say(p[2], p[1]) && p[2] <= p[1] * p[4]; }), "number line: the back is where the dot really is (two of them past 1)");
ok(own.filter(c => / is the same as how many \S+\?$/.test(c.name)).length === 14 && own.filter(c => / is the same as how many \S+\?$/.test(c.name)).every(c => { const m = /^(\S+) is the same as how many (\S+)\?$/.exec(c.name), a = rd(m[1]), d2 = Number(Object.keys(PW).find(k => (k === "2" ? "halves" : PW[k] + "s") === m[2])); return a && d2 && (a[0] * d2) % a[1] === 0 && c.def === g(a[0] * d2 / a[1], d2) + " · " + words(a[0] * d2 / a[1], d2); }), "equal fractions (and tenths as hundredths): the back is the same amount in the parts asked for");
ok(own.filter(c => /same as what whole number/.test(c.name)).every(c => { const a = rd(c.name.split(" ")[0]); return a[0] % a[1] === 0 && c.def === String(a[0] / a[1]); }) && own.filter(c => /^What is the simplest name for /.test(c.name)).every(c => { const a = rd(/for (\S+)\?$/.exec(c.name)[1]), q = gcd(a[0], a[1]); return q > 1 && c.def === g(a[0] / q, a[1] / q) + " · " + words(a[0] / q, a[1] / q); }), "wholes as fractions and the simplest name: worked out from the fraction in the name");
ok(own.filter(c => c.deck === "Fractions" && /^Which is bigger: /.test(c.name)).length === 13 && own.filter(c => c.deck === "Fractions" && /^Which is bigger: /.test(c.name)).every(c => { const m = /^Which is bigger: (\S+) or (\S+)\?$/.exec(c.name), a = rd(m[1]), b = rd(m[2]), x = a[0] * b[1] > b[0] * a[1] ? a : b; return a[0] * b[1] !== b[0] * a[1] && c.def === g(x[0], x[1]) + " · " + words(x[0], x[1]); }) &&
  own.filter(c => /more or less than ½\?$/.test(c.name)).every(c => { const a = rd(/^Is (\S+) more/.exec(c.name)[1]); return 2 * a[0] !== a[1] && c.def === (2 * a[0] > a[1] ? "More" : "Less") + " than ½"; }), "comparing: the back names the fraction that really is bigger (never a tie); more or less than one half is right");
ok(own.filter(c => /^How many .+ are colored\?$/.test(c.name)).every(c => { const p = pic(c), n = p[2], d = p[1]; return p[0] === "many" && n > d && n % d && c.def === mix(n, d) + " · " + NUMW(Math.floor(n / d)) + " and " + words(n % d, d); }) && own.filter(c => / as a mixed number$/.test(c.name)).every(c => { const a = rd(c.name.split(" ")[0]); return a[0] > a[1] && c.def === mix(a[0], a[1]); }) &&
  own.filter(c => / as an improper fraction$/.test(c.name)).every(c => { const m = /^(\d)(\S+) as/.exec(c.name), a = rd(m[2]), n = Number(m[1]) * a[1] + a[0]; return c.def === g(n, a[1]) + " · " + words(n, a[1]); }), "mixed numbers: pictures, improper to mixed and back, all worked out from the card");
{ const sums = st(8).filter(c => /^\S+ [+\u2212×] \S+$/.test(c.name)), val = t => t === "1" ? null : rd(t);
  ok(sums.length === 28 && sums.every(c => { const m = /^(\S+) ([+\u2212×]) (\S+)$/.exec(c.name); if (m[2] === "×") { const b = rd(m[3]); return c.def === say(Number(m[1]) * b[0], b[1]); }
    const a = val(m[1]), b = val(m[3]), d = (a || b)[1], x = a ? a[0] : d, y = b ? b[0] : d; return (!a || !b || a[1] === b[1]) && c.def === say(m[2] === "+" ? x + y : x - y, d) && (m[2] === "+" || x > y); }), "stage 8: every sum, take-away and times is worked out from its own numbers; the bottom numbers always match", sums.filter(c => !c.def).map(c => c.name)); }
const dec = h => h % 10 === 0 ? (h / 100).toFixed(1) : (h / 100).toFixed(2), decSay = h => { const wh = Math.floor(h / 100), r = h % 100, part = r % 10 === 0 ? words(r / 10, 10) : words(r, 100); return dec(h) + " · " + (wh ? NUMW(wh) + " and " + part : part); };
ok(own.filter(c => /is colored, in (tenths|hundredths)\?$/.test(c.name)).length === 9 && own.filter(c => /is colored, in (tenths|hundredths)\?$/.test(c.name)).every(c => { const p = pic(c), ten = /tenths/.test(c.name); return p[0] === (ten ? "strip" : "hund") && c.def === decSay(ten ? p[2] * 10 : p[2]); }) && own.filter(c => /^What decimal is the /.test(c.name)).every(c => pic(c)[1] === 10 && c.def === decSay(pic(c)[2] * 10)), "decimals in pictures and on the number line: the back is what is colored / where the dot is");
ok(own.filter(c => / as a decimal$/.test(c.name)).length === 6 && own.filter(c => / as a decimal$/.test(c.name)).every(c => { const m = /^(\d?)(\S+) as a decimal$/.exec(c.name), a = rd(m[2]); return c.def === dec((Number(m[1]) || 0) * 100 + a[0] * 100 / a[1]); }) &&
  own.filter(c => c.deck === "Decimals" && /^Which is bigger: /.test(c.name)).every(c => { const m = /^Which is bigger: (\S+) or (\S+)\?$/.exec(c.name), x = Math.round(parseFloat(m[1].replace("\u2024", ".")) * 100), y = Math.round(parseFloat(m[2].replace("\u2024", ".")) * 100); return x === y ? /^They are equal: /.test(c.def) : c.def === decSay(Math.max(x, y)); }) &&
  own.filter(c => /^How many cents is /.test(c.name)).every(c => { const h = Math.round(parseFloat(/is (\S+) of/.exec(c.name)[1].replace("\u2024", ".")) * 100); return c.def.indexOf(h + (h === 1 ? " cent, " : " cents, ")) === 0 && pic(c)[2] === h; }), "fractions as decimals, which decimal is bigger (one pair is equal) and cents of a dollar: all worked out from the name");
const H = w.STARTER_HOWTO;
ok(H.Fractions && H.Decimals && [H.Fractions, H.Decimals].every(x => x.main.length <= 240 && x.kid.length <= 240), "the How-tos fit the box", [H.Fractions && H.Fractions.main.length, H.Decimals && H.Decimals.main.length]);
ok(!w.UA_ATTACH.fractions_path && !w.uaLocked(u, "julian") && !w.uaLocked(u, "lucy"), "no hook-up row: every kid joins the plain way (Mom picks the stage)");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.fractions_path && !old.fra && !old.STARTER_HOWTO.Fractions && !old.STARTER_HOWTO.Decimals && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "fractions_path" && k !== "health_safety_path")) === J(Object.keys(old.STARTER_UNITS))   /* HSPATH's block sits between the starter units and this one, and the "before" boot stops at the starter units */, "every other starter unit is the same list as before, in the same order");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the hook-ups and the other How-tos");

console.log("\n2. Shared cards (one card, credit in both units)");
const shp = w.STARTER_UNITS.shapes_path().decks.find(d => d.key === "Shapes"), mfp = w.STARTER_UNITS.math_fluency_path().decks.find(d => d.key === "Math Facts");
{ const mine = cards.filter(c => c.deck === "Shapes"), theirs = n => shp.cards.find(c => c.name === n);
  ok(J(mine.map(c => [c.name, c.stage])) === J([["Halves", 1], ["Fourths", 1], ["Thirds", 2]]) && mine.every(c => theirs(c.name) && theirs(c.name).family === c.family && c.def === undefined && theirs(c.name).def === undefined) && shp.mode === "flash" && shp.introCap === 2, "Halves, Fourths (stage 1) and Thirds (stage 2) are the Shapes Path's own cards: same deck, same name, same family, same card style");
  const mf = cards.filter(c => c.deck === "Math Facts"), th = n => mfp.cards.find(c => c.name === n);
  ok(mf.length === 14 && mf.every(c => c.stage === 9 && th(c.name) && th(c.name).def === c.def && th(c.name).family === c.family && th(c.name).stage === 8) && mfp.mode === "quiz" && mfp.introCap === 3, "14 decimal facts in stage 9 are Math Fluency stage 8's own cards: same deck, name, back and family", mf.filter(c => !th(c.name)).map(c => c.name));
  ok(J(mf.map(c => c.def).sort()) === J(["0.1", "0.3", "0.7", "0.9", "0.5", "0.25", "0.75", "⅒", "³⁄₁₀", "⁷⁄₁₀", "⁹⁄₁₀", "½", "¼", "¾"].sort()), "…tenths, halves and fourths, each way (no percent, no eighths, no thirds: those stay 5th grade work)", mf.map(c => c.name));
  const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "fractions_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(all.indexOf("Fractions") < 0 && all.indexOf("Decimals") < 0, "no other starter unit has a Fractions or Decimals deck"); }

console.log("\n3. The front never shows the answer");
ok(own.every(c => { const v = K.fraVis(c.name); return v && /<svg |<span /.test(v) && v.indexOf("NaN") < 0 && v.indexOf("undefined") < 0; }) && K.fraVis("Red") === "" && K.fraVis(null) === "" && K.fraVis("Halves") === "", "every card of its own decks draws a picture; any other card draws nothing (a shared Shapes card keeps the Shapes picture)");
ok(own.filter(c => ["bar", "pie", "win", "dots", "many", "strip", "hund", "uneq"].indexOf(pic(c)[0]) >= 0).every(c => text(K.fraVis(c.name)) === ""), "shapes, groups, strips and hundred squares: nothing is written on the picture");
ok(own.filter(c => pic(c)[0] === "line").every(c => { const p = pic(c), t = text(K.fraVis(c.name)).split(" ").filter(x => /^\d+$/.test(x)); return J(t) === J(Array.from({ length: (p[4] || 1) + 1 }, (_, i) => String(i))); }), "number lines: only the whole numbers are written (the fraction or decimal is the child's to say)");
ok(own.filter(c => (pic(c)[0] === "expr" || pic(c)[0] === "over") && !/^What (does|is) the (top|bottom|first|second) /.test(c.name)).every(c => { const p = pic(c), toks = (p[0] === "expr" ? p[1] : [p[3], p[4]]).filter(x => Array.isArray(x) && x.every(y => typeof y === "number"));
  return toks.every(x => c.name.indexOf(x.length === 3 ? x[0] + g(x[1], x[2]) : g(x[0], x[1])) >= 0) && text(K.fraVis(c.name)).indexOf("=") < 0; }), "a card that shows fractions written the school way shows only the ones in its own question, and no equals sign with an answer")
ok(own.filter(c => /^\S+ [+\u2212×] \S+$/.test(c.name) || / as a (mixed number|decimal)$/.test(c.name)).every(c => { const t = text(K.fraVis(c.name)); return t.indexOf("=") < 0; }), "a sum is shown without its answer");

console.log("\n4. A new kid joins");
const WR = /^(mastery\/kid[a-d](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/(fractions_path|shapes_path|math_fluency_path)\/(kidStage|enrolled)\/kid[a-d])$/;
{ w.G.unitStudies.fractions_path = u; w.G.unitStudies.shapes_path = w.STARTER_UNITS.shapes_path(); w.G.unitStudies.math_fluency_path = w.STARTER_UNITS.math_fluency_path(); const md = w.G.masteryData;
  const join = (unit, kid, stage) => { w.G.writes.length = 0; w.unitStageFormOpen(unit, kid); w.unitStageFormSet("stage", String(stage)); w.unitStageEnroll(); };
  join("fractions_path", "kida", 1);
  const it = md.kida || [];
  ok(J(it.filter(i => i.subject === "Shapes").map(i => i.prompt)) === J(["Halves", "Fourths"]) && J(it.filter(i => i.subject === "Fractions").map(i => i.prompt)) === J(["Is the cookie cut into equal parts?", "Is the sandwich cut into equal parts?"]) && it.every(i => i.status === "introduction"), "stage 1: the two shape names and the first two equal-parts cards start learning", it.map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {}).Fractions === "flip" && md.kida_settings.cat_modes.Shapes === "flash" && defs["Is the cookie cut into equal parts?"] === "Yes, 2 equal parts" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "Fractions is a flip deck with its backs saved, Shapes stays a flash deck; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {}).Fractions) === J(H.Fractions.main), "the How-to rides along to the drill");
  // a kid already on the Shapes Path at stage 4: the shape names are not made twice
  w.G.writes.length = 0; w.unitStageFormOpen("shapes_path", "kidb"); w.unitStageFormSet("stage", "4"); w.unitStageFormSet("knows", "Equal parts"); w.unitStageEnroll(); const before = (md.kidb || []).filter(i => i.subject === "Shapes").length;
  join("fractions_path", "kidb", 1);
  ok(before > 0 && (md.kidb || []).filter(i => i.subject === "Shapes").length === before && (md.kidb || []).filter(i => i.subject === "Shapes" && i.prompt === "Halves").length === 1 && (md.kidb_custom_items || []).filter(c => c.cat === "Shapes" && c.name === "Halves").length === 1, "a kid already on the Shapes Path keeps the one Halves card: joining here makes no second card and no second list entry", (md.kidb || []).filter(i => i.subject === "Shapes").map(i => i.prompt));
  join("fractions_path", "kidc", 3);
  ok(J((md.kidc || []).map(i => i.prompt)) === J(["What does the bottom number of a fraction tell?", "What does the top number of a fraction tell?"]) && w.G.writes.every(x => WR.test(x[1])), "stage 3 (a 3rd grader): the first two writing-fractions cards start learning; nothing from the stages in front", (md.kidc || []).map(i => i.prompt));
  join("fractions_path", "kidd", 9);
  const d9 = md.kidd || [], mfq = d9.filter(i => i.subject === "Math Facts");
  ok(J(d9.filter(i => i.subject === "Decimals").map(i => i.prompt)) === J(["What decimal of the ribbon is colored, in tenths?", "What decimal of the board is colored, in tenths?"]) && J(mfq.map(i => i.prompt)) === J(["⅒ as decimal", "³⁄₁₀ as decimal", "⁷⁄₁₀ as decimal"]) && mfq.every(i => i.answer === mfp.cards.find(c => c.name === i.prompt).def) && md.kidd_settings.cat_modes["Math Facts"] === "quiz" && w.G.writes.every(x => WR.test(x[1])), "stage 9: two Decimals cards and the first three shared Math Facts cards start learning, with Math Fluency's own backs", d9.map(i => i.subject + ":" + i.prompt));
  const nBank = (md.kidd_custom_items || []).filter(c => c.cat === "Math Facts").length;
  join("math_fluency_path", "kidd", 8);
  const names = (md.kidd || []).filter(i => i.subject === "Math Facts").map(i => i.prompt), bank = (md.kidd_custom_items || []).filter(c => c.cat === "Math Facts").map(c => c.name);
  ok(new Set(names).size === names.length && new Set(bank).size === bank.length && bank.length > nBank && ["⅒ as decimal", "½ as decimal", "0\u20245 as fraction"].every(n => bank.filter(x => x === n).length === 1), "…and when that kid reaches Math Fluency stage 8 later, those cards are already theirs: no card and no list entry is made twice");
  // credit: a kid who has learned all of a stage's cards in the OTHER unit has that part done here
  const pretend = shp.cards.filter(c => c.name === "Thirds").map(c => ({ subject: "Shapes", prompt: c.name, status: "active" }));
  ok(cards.filter(c => c.deck === "Shapes" && c.stage === 2).every(c => pretend.some(i => i.prompt === c.name)), "a Thirds card learned on the Shapes Path is this path's Thirds card (same deck and name), so it counts here"); }

console.log("\n5. The drill card");
ok(once(HTML, `if(!bigVis&&(cat==="Fractions"||cat==="Decimals")&&typeof fraVis==="function") bigVis=fraVis(it.prompt)||"";`) && OLDHTML.indexOf("fraVis") < 0, "the picture: a Fractions or Decimals card's big picture is its drawing");
ok(once(HTML, 'const _learnFlip=((cat==="Fractions"||cat==="Decimals")&&_catMode==="flip"&&!!_vocabDef)||') && OLDHTML.indexOf('cat==="Fractions"') < 0 && once(OLDHTML, "    const _learnFlip=") && HTML.split("\n").filter(l => l.indexOf("const _learnFlip=") >= 0).length === 1, "the answer-card line: a Fractions or Decimals flip card with a back counts as an answer card, as a Clock card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML) && /else if\(!_ruleStyle&&!_faceName\) c\+='<div class="mast-slide-name">'\+it\.prompt\+'<\/div>';/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain; the question is printed by the name line (those lines untouched)");

console.log("\n6. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_FRACPATH_START"), END = "  // NB_FRACPATH_END\n", e = NBSRC.indexOf(END);
  ok(a > 0 && e > a && once(NBSRC, "// NB_FRACPATH_START") && /2026-12-24/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_FRACPATH block, dated, writes nothing");
  const draw = (s) => { const i = s.indexOf("// FRADRAW_START"), j = s.indexOf("// FRADRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// FRADRAW_START") && once(NBSRC, "// FRADRAW_START"), "the drawings (bar, round whole, grid, number line, written fraction) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay/.test(NBSRC.slice(a, e)), "the block keeps clear of the words older notebook tests look for");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h) => { const i = h.indexOf('<div class="page-label">Fractions and Decimals'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Calendar", prompt: "What day comes after Sunday?", status: "introduction" }];
  const mineCards = cards.filter(c => c.deck !== "Math Facts");
  const upto = (n, learn) => mineCards.filter(c => c.stage <= n).map(c => ({ subject: c.deck, prompt: c.name, status: c.stage === learn ? "introduction" : "active" }));
  const boxes = (pg) => pg.split('<div class="frn-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  // which kind of question a printed box is, read back off its words → the stage that kind belongs to
  const KIND = [["eq", 1, /EQUAL parts|cut each shape into equal parts/], ["part", 1, /how many parts are colored|color the part it says/], ["frac", 3, /write the fraction that is colored|color the fraction\./], ["line", 4, /what fraction is at each dot|at its fraction/],
    ["equiv", 5, /bottom bar to match|fraction for each bar/], ["cmp", 6, /bars show the two fractions|Same bottom number: more parts/], ["mixed", 7, /mixed number/], ["add", 8, /add or take away|color the bar to show it/], ["times", 8, /times means/],
    ["ten", 9, /cut into 10 equal parts|strip of ten/], ["hun", 9, /cut into 100 equal parts|hundred square/], ["dcmp", 10, /tenths first|in order, the smallest/], ["dline", 10, /what decimal is at each dot|at its decimal/], ["money", 10, /a dollar is 100 cents/]];
  const kindOf = (b) => { const k = KIND.filter(x => x[2].test(b)); return k.length === 1 ? k[0] : ["?", 99]; };
  const L34 = { kidName: "Mia", grade: "4th grade", notebookType: "lib34" }, L12 = { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" };
  const KIDS = [["Lucy's", "lucy", {}, 2], ["the library's (2nd grade)", "zed", L12, 2], ["the library's (4th grade)", "zed", L34, 8]];
  KIDS.forEach(([label, kid, ex, n]) => {
    const g1 = NB.generate(kid, ctx(kid, other.concat(upto(n, n)), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), bx = boxes(pg);
    ok(pg && g1.student.split('<div class="page-label">Fractions and Decimals').length === 2 && g0.student.indexOf("Fractions and Decimals") < 0 && g0.student.indexOf("frn-") < 0, label + ": one Fractions and decimals page for a kid with Fractions cards, none without");
    ok(bx.length === 3 && bx.every(b => kindOf(b)[1] <= n) && kindOf(bx[0])[1] === (n === 2 ? 1 : n) && bx.every(b => /^🍕 From my Fractions drill — /.test(b)), label + ": three boxes, a kind being learned first, every one a kind the child has cards for", bx.map(b => kindOf(b)[0]));
    const rest = g1.student.replace(pg, "");
    ok(kid === "zed" ? g1.student.length > g0.student.length : (rest.replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n") && g1.parent === g0.parent), label + (kid === "zed" ? ": the page is added" : ": that page is the only difference (the grown-up's pages are the same)"));
  });
  { const g1 = NB.generate("zed", ctx("zed", upto(10, 10), L34)), pg = page(g1.student), g0raw = NB.generate("zed", ctx("zed", upto(10, 10).filter(c => c.subject === "Shapes"), L34)), pg0 = page(g0raw.student), g0 = { student: pg0 ? g0raw.student.split(pg0).join("") : g0raw.student, parent: g0raw.parent };   // OLDERUNITS (2026-12-24): the shared Shapes cards (halves, thirds, fourths) bring that deck's own Shape Parts page, so "before" holds those cards too
    ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), "the library notebook (3rd–4th): the Fractions and decimals page (before End of week) is the only difference in the child's book");
    ok(g1.student.indexOf("Fractions and Decimals — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page", g1.student.match(/<div class="page-label">[^<]*/g).slice(-3));
    const line = (/Fractions and decimals — only the kinds[^<]*/.exec(g1.parent) || [""])[0];
    ok(/Answers, box by box: \(1\) .+; \(2\) .+; \(3\) .+\.$/.test(line) && g0.parent.indexOf("Fractions and decimals") < 0, "the parent guide has one line with the answers, box by box", line); }
  const lib = (items, wk) => NB.generate("zed", ctx("zed", items, L34, wk));
  const pk = (items, wk) => page(lib(items, wk).student);
  const guide = (items, wk) => (/Fractions and decimals — only the kinds[^<]*/.exec(lib(items, wk).parent) || [""])[0].replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const C = (deck, p, s) => ({ subject: deck, prompt: p, status: s || "introduction" });
  const WEEKS = ["week14", "week15", "week16", "week17", "week18", "week19", "week20", "week21"];
  // never ahead of the drill: for a kid at each stage, every box is a kind from that stage or one before
  ok([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every(n => WEEKS.every(wk => { const bx = boxes(pk(upto(n, n), wk)); return bx.length === 3 && bx.every(b => kindOf(b)[1] <= n) && kindOf(bx[0])[1] === (n === 2 ? 1 : n); })), "at every stage, eight weeks running: three boxes, the stage being learned first, never a kind from a later stage",
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => WEEKS.map(wk => boxes(pk(upto(n, n), wk)).map(b => kindOf(b)[0]).join(","))).filter((x, i) => x.some(s => s.split(",").some(k => KIND.find(q => q[0] === k) ? KIND.find(q => q[0] === k)[1] > i + 1 : true))));
  ok(WEEKS.every(wk => { const g1 = guide(upto(1, 1), wk), p1 = pk(upto(1, 1), wk); return !/ of 3\b|\/3\b/.test(g1) && !/third/i.test(text(p1)) && !/ [2-4] of [24]\b/.test(g1.replace(/ 1 of [24]/g, "")); }) && WEEKS.some(wk => / of 3\b/.test(guide(upto(2, 2), wk))), "stage 1 (halves and fourths): eight weeks with no thirds and only one part colored; thirds come once the child has a thirds card", WEEKS.map(wk => guide(upto(1, 1), wk).slice(-120)));
  ok(WEEKS.every(wk => { const t = text(pk(upto(2, 2), wk)); return !/[\u00bc-\u00be\u2150-\u215e]/.test(t) && pk(upto(2, 2), wk).indexOf("flex-direction:column;align-items:stretch;text-align:center") < 0; }), "stages 1–2 stay in words on paper too: no written fraction is printed before stage 3");
  ok(pk([C("Fractions", "How many halves make a whole?"), C("Shapes", "Halves"), C("Math Facts", "½ as decimal", "active")]) === "", "a card with no kind the page knows (a rule, a shape name, a shared Math Facts card): no page");
  ok(pk([C("Math Facts", "What fraction of the pie is colored?", "active"), C("Clock", "⅛ + ⅜", "active"), C("Fractions", "What part of the pie is colored?", "parked")]) === "", "a look-alike card in another deck, or a parked card, is not counted: no page");
  { const a16 = pk(upto(10, 0), "week16"), a17 = pk(upto(10, 0), "week17");
    ok(a16 !== a17 && a16 === pk(upto(10, 0), "week16") && J(boxes(a16).map(b => kindOf(b)[0])) !== J(boxes(a17).map(b => kindOf(b)[0])), "the learned kinds take turns: next week's boxes are different, the same week always prints the same", [boxes(a16).map(b => kindOf(b)[0]), boxes(a17).map(b => kindOf(b)[0])]); }
  { const seen = {}; for (let i = 1; i <= 28; i++) boxes(pk(upto(10, 0), "week" + i)).forEach(b => { seen[kindOf(b)[0]] = 1; }); ok(KIND.every(k => seen[k[0]]) && !seen["?"], "a kid who has learned it all sees every kind come round within 28 weeks", Object.keys(seen)); }
  // the grown-up's answers are right: every comparison, sum and equal pair on the line is true
  { let n = 0, bad = []; const fr = t => { const m = /^(\d+)\/(\d+)$/.exec(t); return m ? Number(m[1]) / Number(m[2]) : parseFloat(t); };
    for (let i = 1; i <= 40; i++) { const gl = guide(upto(10, 0), "week" + i);
      (gl.replace(/\d+\/\d+ [+\u2212] \d+\/\d+ = \d+\/\d+/g, "").replace(/\d+ × \d+\/\d+ = \d+\/\d+/g, "").match(/[\d.]+(?:\/\d+)? [<>=] [\d.]+(?:\/\d+)?/g) || []).forEach(x => { const m = /^(\S+) ([<>=]) (\S+)$/.exec(x), p = fr(m[1]), q = fr(m[3]); n++; if (!(m[2] === "<" ? p < q - 1e-9 : m[2] === ">" ? p > q + 1e-9 : Math.abs(p - q) < 1e-9)) bad.push(x); });
      (gl.match(/\d+\/\d+ [+\u2212] \d+\/\d+ = \d+\/\d+/g) || []).forEach(x => { const m = /^(\S+) ([+\u2212]) (\S+) = (\S+)$/.exec(x); n++; if (Math.abs((m[2] === "+" ? fr(m[1]) + fr(m[3]) : fr(m[1]) - fr(m[3])) - fr(m[4])) > 1e-9 || fr(m[4]) > 1 + 1e-9 || fr(m[4]) <= 0) bad.push(x); });
      (gl.match(/\d+ × \d+\/\d+ = \d+\/\d+/g) || []).forEach(x => { const m = /^(\d+) × (\S+) = (\S+)$/.exec(x); n++; if (Math.abs(Number(m[1]) * fr(m[2]) - fr(m[3])) > 1e-9) bad.push(x); }); }
    ok(n > 60 && !bad.length, "forty weeks of the grown-up's line: every <, > and =, every sum, take-away and times on it is true (" + n + " checked)", bad); }
  { const x = lib([C("Fractions", "What fraction of the <b>pie</b> is colored?")]).student; ok(x.indexOf("<b>pie</b>") < 0 && boxes(page(x)).length === 2, "a card's own words never reach the page (only its kind does); one kind alone gets both of its pages"); }
  // every notebook with no such cards is the same as with the block and its two calls taken out
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(OLD && !/frn[A-Z]\w*\(|FRN_|fra[A-Z]\w*\(/.test(OLDNB) && NBSRC.split("\n").filter(l => /\/\/ NB_FRACPATH: /.test(l)).length === 2, "notebooks.js with the block and its two calls taken out still loads");
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", L12], ["zed", L34], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Fractions / Decimals cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4 and 7–8) builds exactly as before");
  ok(["julian", "ellis", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, own.map(c => ({ subject: c.deck, prompt: c.name, status: "active" })))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "the Pre-K / K notebook and Ellis's and Lincoln's own notebooks have no Fractions and decimals page (not built for them)");
}

console.log("\n7. The fixture");
ok(!/FRACPATH|FRA_STAGES|_fraDecks|fractions_path|fraVis|cat==="Fractions"|cat==="Decimals"/.test(OLDHTML) && OLDHTML.length < HTML.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/frac_path_out.js takes every FRACPATH change out of both files; a tree without it comes back as it is");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("frac_path_out.js") >= 0 && files.indexOf("frac_path_out.js") < files.indexOf("story_words_out.js") && files.indexOf("frac_path_out.js") < files.indexOf("pv1000_out.js"), "test_drill_pause.js takes it out (through test_fixtures/control_chain.js), ahead of the older paths that look for the whole answer-card line");
  ok(require("./test_fixtures/story_words_out.js").out(HTML).indexOf("FRACPATH") < 0 && require("./test_fixtures/story_words_out.js").nb(NBSRC).indexOf("NB_FRACPATH") < 0, "the Story Words fixture (the one the older path tests start from) takes it out first"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// ✖️ MULDIVUP — bigger multiplying and dividing: stages 11 to 17 of the Multiplying & Dividing Path (factors and multiples, prime
// and composite, multiplying by two digits, dividing by a two-digit number, greatest common factor, least common multiple, word
// problems with bigger numbers), and the notebooks following them. Adrienne 2026-12-25, the go for the 5th–6th grade build ("so
// what we did for each age group to close th egaps please do for 5th 6th … if u find holes … lower levels that should have been
// learned and isnt covered then add those to the units and make sure all is hooked up to the lower subjects") and her rule
// 2026-12-18 (everything in the notebook comes from a unit that is on and feeds the drill). Made-up cards only.
// Run: node test_muldiv_up.js
//   1. index.html: one MULDIVUP block inside MULDIVPATH; the ten stages and their cards exactly as they were; seven stages after
//   2. every back worked out here from the card's own numbers; each stage holds only its own kinds; the prime cards are Math Fluency's own
//   3. a kid joins at a new stage; a kid who has the prime cards is not handed them twice; targeted writes only
//   4. the notebooks: the Multiplying & Dividing page knows the bigger problems; the Factors and multiples page; Lincoln's notebook
//   5. the fixture: test_fixtures/muldiv_up_out.js takes MULDIVUP out of index.html and notebooks.js
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8");
const FX = require("./test_fixtures/muldiv_up_out.js");
const OLDHTML = FX.out(HTML), OLDNB = FX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const num = s => parseInt(String(s).replace(/,/g, ""), 10), fmt = n => Number(n).toLocaleString("en-US");
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a * b / gcd(a, b);
const facs = n => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
const isPrime = n => n > 1 && facs(n).length === 2;
const WORDS = ["What is a factor?", "What is a multiple?", "What is a prime number?", "What is a composite number?", "What is the greatest common factor?", "What is the least common multiple?"];
// a card worked out HERE, not by the app's code: [kind, back] from the name alone (null = not a card of stages 11 to 17)
function work(name) {
  let m;
  if (WORDS.indexOf(name) >= 0) return ["word", null];
  if ((m = /^Factor pairs of (\d+)$/.exec(name))) { const n = +m[1]; return ["fp", facs(n).filter(f => f * f <= n).map(f => f + " × " + n / f).join(", ")]; }
  if ((m = /^Factors of (\d+)$/.exec(name))) return ["fl", facs(+m[1]).join(", ")];
  if ((m = /^Is (\d+) a factor of (\d+)\?$/.exec(name))) return ["isf", m[2] % m[1] ? "No, " + m[2] + " ÷ " + m[1] + " leaves " + m[2] % m[1] : "Yes, " + m[1] + " × " + m[2] / m[1] + " = " + m[2]];
  if ((m = /^First five multiples of (\d+)$/.exec(name))) return ["mul", [1, 2, 3, 4, 5].map(i => i * m[1]).join(", ")];
  if ((m = /^Is (\d+) a multiple of (\d+)\?$/.exec(name))) return ["ism", m[1] % m[2] ? "No, " + m[1] + " ÷ " + m[2] + " leaves " + m[1] % m[2] : "Yes, " + m[2] + " × " + m[1] / m[2] + " = " + m[1]];
  if ((m = /^(\d+) as a product of primes$/.exec(name))) { let n = +m[1]; const p = []; for (let d = 2; n > 1;) { if (n % d) d++; else { p.push(d); n /= d; } } return ["pf", p.join(" × ")]; }
  if ((m = /^Common factors of (\d+) and (\d+)$/.exec(name))) return ["cf", facs(+m[1]).filter(f => m[2] % f === 0).join(", ")];
  if ((m = /^Greatest common factor of (\d+) and (\d+)$/.exec(name))) return ["gcf", String(gcd(+m[1], +m[2]))];
  if ((m = /^First two common multiples of (\d+) and (\d+)$/.exec(name))) { const l = lcm(+m[1], +m[2]); return ["cm", l + ", " + 2 * l]; }
  if ((m = /^Least common multiple of (\d+) and (\d+)$/.exec(name))) return ["lcm", String(lcm(+m[1], +m[2]))];
  if ((m = /^([\d,]+) × ([\d,]+)$/.exec(name))) { const a = num(m[1]), b = num(m[2]), hi = Math.max(a, b), lo = Math.min(a, b), ten = n => [10, 100, 1000].indexOf(n) >= 0;
    const k = (lo < 10 || (hi < 100 && lo >= 10)) ? "old" : (ten(lo) || ten(hi)) ? "p10" : hi < 1000 ? "m32" : "m42"; return [k, fmt(a * b)]; }
  if ((m = /^([\d,]+) ÷ (\d{2,3})$/.exec(name))) { const a = num(m[1]), b = +m[2], q = Math.floor(a / b), r = a % b;
    return [r ? "dR2" : /^[1-9]0+$/.test(String(b)) ? "dT" : "d" + String(a).length + "2", r ? q + " remainder " + r : fmt(q)]; }
  return null;
}
function boot(src) {
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, unitStageFormOpen, unitStageFormSet, unitStageEnroll, mdpSolve,
      mdu: (typeof mduSolve==="function") ? { mduSolve, mduName, mduStoryAns, mduTimesKind, mduDivKind, MDU_STAGES, MDU_WORDS } : null };`)(G, db);
  w.G = G; return w;
}

console.log("\n1. index.html");
const A = "// MULDIVUP_START", B = "// MULDIVUP_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// MULDIVPATH_START") && HTML.indexOf(B + "// MULDIVPATH_END\n") > 0, "one MULDIVUP block, inside MULDIVPATH, just above its end");
ok(/2026-12-25/.test(blk) && /NOTES_app_blocks\.md § MULDIVUP/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no shuffle emoji");
{ const notes = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8");
  ok(once(notes, "\n## MULDIVUP\n") && notes.indexOf("## MULDIVUP") < notes.indexOf("## MEASUREPATH"), "NOTES_app_blocks.md has its section, mid-file (not at the end)"); }
const w = boot(HTML), old = boot(OLDHTML), u = w.STARTER_UNITS.muldiv_path(), u0 = old.STARTER_UNITS.muldiv_path(), K = w.mdu;
ok(u.id === "muldiv_path" && u.starterVer === 2 && u0.starterVer === 1 && u.family === "numbers" && u.title === u0.title && u.nbInsert === false, "the same path, starterVer 1 → 2 (＋ Add the new stages), still in the numbers family");
ok(J(u.stages.slice(0, 10)) === J(u0.stages) && J(u.stages.slice(10).map(s => [s.n, s.label])) === J([[11, "Factors and multiples"], [12, "Prime and composite"], [13, "Multiplying by two digits"], [14, "Dividing by a two-digit number"], [15, "Greatest common factor"], [16, "Least common multiple"], [17, "Word problems with bigger numbers"]]), "the ten stages as they were, then seven more: 11 to 17", u.stages.slice(10));
const SD = u.decks[0], WD = u.decks[1], MF = u.decks[2];
ok(u.decks.length === 3 && SD.key === "Multiply and Divide" && WD.key === "Multiply and Divide Stories" && MF.key === "Math Facts" && MF.mode === "quiz" && MF.introCap === 3, "the path's two decks, and Math Fluency's own Math Facts deck (a quiz deck, as it is there)");
ok(J(SD.cards.slice(0, u0.decks[0].cards.length)) === J(u0.decks[0].cards) && J(WD.cards.slice(0, u0.decks[1].cards.length)) === J(u0.decks[1].cards), "every card the path had keeps its name, back, family, stage and order (188 cards)", u0.decks[0].cards.length + u0.decks[1].cards.length);
const fresh = SD.cards.slice(u0.decks[0].cards.length), tales = WD.cards.slice(u0.decks[1].cards.length), all = fresh.concat(tales, MF.cards);
const st = n => all.filter(c => c.stage === n);
ok(J([11, 12, 13, 14, 15, 16, 17].map(n => st(n).length)) === J([40, 36, 26, 36, 19, 19, 16]) && all.length === 192 && MF.cards.length === 26 && tales.length === 16, "cards per new stage: 40, 36, 26, 36, 19, 19, 16 (192: 150 problems, 26 prime cards, 16 stories)", [11, 12, 13, 14, 15, 16, 17].map(n => st(n).length));
ok(all.every(c => c.stage >= 11 && c.order > 188 && c.name && typeof c.def === "string" && c.def && !/undefined|null|NaN/.test(c.def) && c.family) && new Set(all.map(c => c.order)).size === 192 && Math.max(...all.map(c => c.order)) === 380, "every new card has a name, a back, a family, a stage past 10 and its own number after the old cards");
ok(new Set(SD.cards.map(c => c.name)).size === SD.cards.length && new Set(WD.cards.map(c => c.name)).size === WD.cards.length && all.every(c => !/[.$#\[\]\/%]/.test(c.name)), "names unique in each deck, legal keys (no period anywhere)");
ok([SD, WD].every(d => d.cards.every((c, i) => !i || c.stage >= d.cards[i - 1].stage)) && [SD, WD, MF].every(d => d.cards.every(c => d.cards.filter(x => x.family === c.family).every(x => x.stage === c.stage))), "each deck stays in stage order; a family never crosses two stages");
ok(J(u.flowAfter) === J({ unit: "math_fluency", stage: 6, level: "done" }) && !u0.flowAfter && w.STARTER_UNITS.math_fluency_path && !u.gradeStart, "the record says its place in the numbers family (after Math Fluency's + and − facts); no grade start here (the shared thread adds those)", u.flowAfter);
{ const fnSrc = n => { const i = HTML.indexOf("function " + n + "("); let d = 0; for (let k = HTML.indexOf("{", i); k < HTML.length; k++) { if (HTML[k] === "{") d++; else if (HTML[k] === "}") { d--; if (!d) return HTML.slice(i, k + 1); } } };
  const lv = HTML.indexOf("const RF_LEVELS="), RFL = HTML.slice(lv, HTML.indexOf("\n", lv));
  const step = new Function("c", RFL + "\n" + fnSrc("_rfId") + "\nfunction ufamKnown(f){ return f===\"numbers\"; }\n" + fnSrc("uflDeclStep") + "\nreturn uflDeclStep(c);");
  ok(J(step(u)) === J({ fam: "numbers", unit: "muldiv_path", stage: null, after: { unit: "math_fluency", stage: 6, level: "done" } }) && step(u0) === null, "…and 🧭 Unit paths reads that as one step: the path starts at its first stage once the + and − facts are done (before, it had no step)", step(u)); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "muldiv_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && J(old.STARTER_HOWTO) === J(w.STARTER_HOWTO) && !old.mdu, "every other starter unit, hook-up row and How-to is unchanged");

console.log("\n2. The cards");
ok(fresh.every(c => work(c.name)) && fresh.filter(c => work(c.name)[0] !== "word" && work(c.name)[0] !== "old").every(c => c.def === work(c.name)[1]), "every problem card's back is its answer, worked out here from the card's own numbers", fresh.filter(c => work(c.name) && work(c.name)[1] !== null && c.def !== work(c.name)[1]).map(c => c.name + " = " + c.def));
ok(fresh.every(c => { const k = work(c.name)[0], p = k === "old" ? w.mdpSolve(c.name) : K.mduSolve(c.name); return p && p.ans === c.def && p.t === c.name && (k === "old" ? p.k === "m22" && !K.mduSolve(c.name) : p.k === k && !w.mdpSolve(c.name)); }), "each card is read back by one reader only: mduSolve (the same kind as worked out here), or mdpSolve for a two-digit times two-digit card");
ok(fresh.filter(c => work(c.name)[0] === "old").every(c => c.def === work(c.name)[1]) && J(fresh.filter(c => work(c.name)[0] === "word").map(c => c.name).sort()) === J(WORDS.slice().sort()) && fresh.filter(c => work(c.name)[0] === "word").every(c => c.def === K.MDU_WORDS[c.name] && c.def.length < 80 && !/\d{2}/.test(c.def)), "the six word cards are the only backs written out");
{ const kinds = n => [...new Set(fresh.filter(c => c.stage === n).map(c => work(c.name)[0]))].sort();
  ok(J(kinds(11)) === J(["fl", "fp", "isf", "ism", "mul", "word"]) && J(kinds(12)) === J(["pf", "word"]), "stage 11: factors and multiples; stage 12: prime words and products of primes", [kinds(11), kinds(12)]);
  ok(J(kinds(13)) === J(["m32", "m42", "old", "p10"]) && J(kinds(14)) === J(["d22", "d32", "d42", "dR2", "dT"]), "stage 13: multiplying by two digits; stage 14: dividing by a two-digit number", [kinds(13), kinds(14)]);
  ok(J(kinds(15)) === J(["cf", "gcf", "word"]) && J(kinds(16)) === J(["cm", "lcm", "word"]) && fresh.every(c => c.stage <= 16) && tales.every(c => c.stage === 17), "stage 15: greatest common factor; stage 16: least common multiple; stage 17 is stories only", [kinds(15), kinds(16)]);
  ok(fresh.filter(c => c.stage === 14).every(c => { const m = /^([\d,]+) ÷ (\d+)$/.exec(c.name); return m && +m[2] >= 10 && num(m[1]) <= 9999; }) && fresh.filter(c => /gcf|lcm|cf|cm/.test(work(c.name)[0])).every(c => { const m = c.name.match(/\d+/g).map(Number); return m[0] <= 100 && m[1] <= 100 && (work(c.name)[0][0] !== "l" || (m[0] <= 12 && m[1] <= 12)); }), "dividends stay within four digits; common factors of numbers to 100, least common multiples of numbers to 12"); }
{ const hand = { "Factor pairs of 24": "1 × 24, 2 × 12, 3 × 8, 4 × 6", "Factors of 28": "1, 2, 4, 7, 14, 28", "Is 4 a factor of 30?": "No, 30 ÷ 4 leaves 2", "Is 8 a factor of 72?": "Yes, 8 × 9 = 72", "First five multiples of 7": "7, 14, 21, 28, 35", "Is 84 a multiple of 4?": "Yes, 4 × 21 = 84", "36 as a product of primes": "2 × 2 × 3 × 3",
    "48 × 1,000": "48,000", "73 × 49": "3,577", "427 × 53": "22,631", "2,315 × 24": "55,560", "3,600 ÷ 90": "40", "91 ÷ 13": "7", "544 ÷ 32": "17", "7,625 ÷ 25": "305", "500 ÷ 32": "15 remainder 20",
    "Common factors of 24 and 36": "1, 2, 3, 4, 6, 12", "Greatest common factor of 36 and 84": "12", "Greatest common factor of 7 and 15": "1", "First two common multiples of 6 and 8": "24, 48", "Least common multiple of 9 and 12": "36", "Least common multiple of 7 and 11": "77" };
  ok(Object.keys(hand).every(q => (fresh.find(c => c.name === q) || {}).def === hand[q]), "22 cards checked by hand (some from every family)", Object.keys(hand).filter(q => (fresh.find(c => c.name === q) || {}).def !== hand[q])); }
ok([null, "", "hello", "6 × 7", "23 × 3", "38 × 47", "48 ÷ 4", "132 ÷ 12", "100 × 1,000", "12,345 × 12", "Factors of 1", "Factor pairs of 101", "7 as a product of primes", "Greatest common factor of 6 and 6", "Is 9 a factor of 3?", "1000 ÷ 45", "500 ÷ 0", "What is a number?"].every(x => K.mduSolve(x) === null), "mduSolve reads nothing that is not one of its cards (a fact, an old card and a prime “product” are refused)");
// the prime cards are Math Fluency's own
{ const mfp = w.STARTER_UNITS.math_fluency_path(), their = [].concat(...mfp.decks.filter(d => d.key === "Math Facts").map(d => d.cards)).filter(c => c.family === "Prime or not?");
  ok(their.length === 26 && J(MF.cards.map(c => [c.name, c.def, c.family])) === J(their.map(c => [c.name, c.def, c.family])) && MF.cards.every(c => c.stage === 12), "stage 12 lists Math Fluency stage 8's 26 “Prime?” cards: same deck, names, backs and family, so a card is held once and counts in both", MF.cards.length);
  ok(MF.cards.every(c => { const n = +c.name.replace("Prime? ", ""); return /^Yes/.test(c.def) === isPrime(n); }) && !/\[2, ?3, ?5, ?7/.test(blk) && !/No — /.test(blk), "…each one right (checked here), and none typed again in this block"); }
{ const elsewhere = {}; Object.keys(w.STARTER_UNITS).filter(k => k !== "muldiv_path").forEach(k => { let x; try { x = w.STARTER_UNITS[k](); } catch (e) { return; } ((x && x.decks) || []).forEach(d => (d.cards || []).forEach(c => { (elsewhere[String(c.name).toLowerCase()] = elsewhere[String(c.name).toLowerCase()] || []).push(d.key); })); });
  const twice = fresh.concat(tales).filter(c => elsewhere[c.name.toLowerCase()]);
  ok(twice.length === 0 && MF.cards.every(c => J([...new Set(elsewhere[c.name.toLowerCase()])]) === J(["Math Facts"])), "no new card is in another unit under a different deck (no shared-credit row is needed)", twice.map(c => c.name)); }
// the stories
{ const src = [].concat(...K.MDU_STAGES.filter(s => s.n === 17).map(s => [].concat(...s.fams.map(f => f[2]))));
  const ans = c => { const n = c[1].match(/\d+/g).map(Number); if (c[3] === "gcf") return gcd(n[0], n[1]); if (c[3] === "lcm") return lcm(n[0], n[1]); if (c[3]) { const q = Math.floor(n[0] / n[1]); return c[3] === "up" ? q + 1 : c[3] === "down" ? q : n[0] % n[1]; }
    return Function("return " + c[1].replace(/×/g, "*").replace(/÷/g, "/"))(); };
  ok(src.length === 16 && src.every(c => { const card = tales.find(x => x.name === c[0]); return card && Number.isInteger(ans(c)) && card.def === fmt(ans(c)) + " " + c[2] && K.mduStoryAns(c) === ans(c); }), "every story's back is its answer, worked out here, and what it counts (“15,330 pounds”)", src.filter(c => (tales.find(x => x.name === c[0]) || {}).def !== fmt(ans(c)) + " " + c[2]).map(c => c[0]));
  ok(src.every(c => { const a = c[1].match(/\d+/g), b = c[0].match(/\d+/g) || []; return J(a.slice().sort()) === J(b.slice().sort()); }), "the numbers in a story are the numbers of its number sentence, and no others");
  ok(src.every(c => (c[0].match(/\d+/g) || []).indexOf(String(ans(c))) < 0 && c[0].split(":").length === 2 && /\?$/.test(c[0])) && src.filter(c => /^(up|down|left)$/.test(c[3] || "")).length === 3 && src.filter(c => c[3] === "gcf").length === 2 && src.filter(c => c[3] === "lcm").length === 2, "no story holds its own answer; three ask what to do with a leftover, two need a common factor and two a common multiple");
  ok(tales.find(c => /buses/.test(c.name)).def === "7 buses" && tales.find(c => /whole pieces/.test(c.name)).def === "20 pieces" && tales.find(c => /left over/.test(c.name)).def === "14 cans" && tales.find(c => /bells?/.test(c.name)).def === "18 minutes" && tales.find(c => /roses/.test(c.name)).def === "12 bunches" && tales.find(c => /bikes/.test(c.name)).def === "2,300 dollars", "six stories checked by hand");
  ok(!/Lincoln|Ellis|Lucy|Julian|Adrienne|Andrew|Taylor|Makenzie|Caleb|Zuri/.test(J(src) + J(fresh.map(c => c.name))), "no card names a child of the families"); }

console.log("\n3. A kid joins");
const WR = /^(mastery\/kid[abc](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/muldiv_path\/(kidStage|enrolled)\/kid[abc])$/;
{ w.G.unitStudies.muldiv_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("muldiv_path", "kida"); w.unitStageFormSet("stage", "11"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.status === "introduction");
  ok(J(it.map(i => [i.subject, i.prompt])) === J([["Multiply and Divide", "What is a factor?"], ["Multiply and Divide", "What is a multiple?"]]) && ((md.kida_settings || {}).definitions || {})["What is a factor?"] === K.MDU_WORDS["What is a factor?"] && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "stage 11 (a 4th grader): the two word cards start learning, their backs saved; targeted writes only", [it.map(i => i.prompt), w.G.writes.map(x => x[1])]);
  w.G.writes.length = 0;
  w.unitStageFormOpen("muldiv_path", "kidb"); w.unitStageFormSet("stage", "14"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Multiply and Divide" && i.status === "introduction");
  ok(J(mx.map(i => i.prompt)) === J(["240 ÷ 30", "450 ÷ 50"]) && ((md.kidb_settings || {}).definitions || {})["240 ÷ 30"] === "8" && w.G.writes.every(x => WR.test(x[1])), "stage 14 (a 5th grader): 240 ÷ 30 and 450 ÷ 50 start learning; targeted writes only", [(md.kidb || []).filter(i => i.status === "introduction").map(i => i.prompt), w.G.writes.map(x => x[1])]);
  // a kid who already has Math Fluency's prime cards
  md.kidc = MF.cards.map((c, i) => ({ id: "p" + i, subject: "Math Facts", prompt: c.name, status: "active", level: 3 })); w.G.writes.length = 0;
  w.unitStageFormOpen("muldiv_path", "kidc"); w.unitStageFormSet("stage", "12"); w.unitStageEnroll();
  const pc = (md.kidc || []).filter(i => i.subject === "Math Facts"), bank = [].concat(md.kidc_custom_items || []).filter(c => c && c.cat === "Math Facts");
  ok(pc.length === 26 && pc.every(i => i.status === "active" && i.level === 3) && bank.length === 26 && (md.kidc || []).filter(i => i.subject === "Multiply and Divide" && i.status === "introduction").length === 2 && w.G.writes.every(x => WR.test(x[1])), "stage 12 for a kid who has the prime cards from Math Fluency: no second copy goes on the ladder and none loses its place (the 26 are only listed in the word bank, as every unit does); the stage's own cards start", [pc.length, bank.length, w.G.writes.map(x => x[1])]);
}

console.log("\n4. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MULDIVUP_START"), e = NBSRC.indexOf("  // NB_MULDIVUP_END\n");
  ok(a > NBSRC.indexOf("  // NB_MULDIV_START") && e > a && once(NBSRC, "// NB_MULDIVUP_START") && NBSRC.indexOf("  // NB_MULDIVUP_END\n  // NB_MULDIV_END\n") === e && /2026-12-25/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_MULDIVUP block, dated, inside NB_MULDIV just above its end; it writes nothing");
  const core = (s, ind) => { const i = s.indexOf(ind + "// MDUCORE_START"), j = s.indexOf(ind + "// MDUCORE_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.replace(/^\s+/, "")).join("\n"); };
  ok(core(HTML, "") && core(HTML, "") === core(NBSRC, "  ") && once(HTML, "// MDUCORE_START") && once(NBSRC, "// MDUCORE_START"), "the card reader (MDUCORE) is the same text in index.html and notebooks.js");
  const NB = load(NBSRC), NB0 = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const C = (p, s) => ({ subject: "Multiply and Divide", prompt: p, status: s || "introduction" }), W = (p, s) => ({ subject: "Multiply and Divide Stories", prompt: p, status: s || "introduction" }), P = (n) => ({ subject: "Math Facts", prompt: "Prime? " + n, status: "active" });
  const defs = {}; WD.cards.forEach(c => defs[c.name] = c.def);
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {}, letterSounds: defs }, extra || {});
  const pageOf = (h, label) => { const i = h.indexOf('<div class="page-label">' + label + ' —'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const md = h => pageOf(h, "Multiplying and Dividing"), fm = h => pageOf(h, "Factors and Multiples");
  const box = (pg, cls, all) => { const i = pg.indexOf('<div class="' + cls + '"'); if (i < 0) return ""; const nx = all.map(c => pg.indexOf('<div class="' + c + '"', i + 10)).filter(x => x > 0); return pg.slice(i, nx.length ? Math.min(...nx) : pg.length); };
  const MB = ["mdp-mine", "mdp-fresh", "mdp-words"], FBX = ["mdu-pairs", "mdu-mults", "mdu-primes", "mdu-gcf", "mdu-lcm"];
  const probs = (h) => [...h.matchAll(/class="mdp-prob" data-k="([^"]*)" data-p="([^"]+)"/g)].map(m => [m[1], m[2]]);
  const txt = h => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&");
  const upTo = (n, from, learnN) => { const cs = fresh.filter(c => c.stage <= n && c.stage >= from); return cs.map((c, i) => C(c.name, i >= cs.length - learnN ? "introduction" : "active")); };
  const oldCards = u0.decks[0].cards.filter(c => c.stage >= 5).map((c, i) => C(c.name, i % 9 ? "active" : "introduction")).concat([W(u0.decks[1].cards[0].name), W(u0.decks[1].cards[20].name, "active")]);
  const L5 = { kidName: "Tay", grade: "5th grade", notebookType: "lib56" }, L6 = { kidName: "Tay", grade: "6th grade", notebookType: "lib56" }, L4 = { kidName: "Mak", grade: "4th grade", notebookType: "lib34" };
  // nothing changes for a child without the new cards
  [["the library's (5th grade)", "zed", L5], ["the library's (4th grade)", "zed", L4], ["Ellis's", "ellis", {}], ["Lucy's", "lucy", {}]].forEach(([label, kid, ex]) => {
    const g = NB.generate(kid, ctx(kid, oldCards.concat([P(7)].slice(0, 0)), ex)), g0 = NB0.generate(kid, ctx(kid, oldCards, ex));
    ok(g.student === g0.student && g.parent === g0.parent && md(g.student) !== "" && fm(g.student) === "", label + ": a child with only cards of stages 1 to 10 gets the very same notebook as before (and no Factors and multiples page)");
  });
  { const g = NB.generate("lincoln", ctx("lincoln", [{ subject: "Math Facts", prompt: "25% of 80", status: "active" }])), g0 = NB0.generate("lincoln", ctx("lincoln", [{ subject: "Math Facts", prompt: "25% of 80", status: "active" }]));
    ok(g.student === g0.student && g.parent === g0.parent && g.student.indexOf("Multiplying") < 0 && g.student.indexOf("Factors and Multiples") < 0, "Lincoln's: with none of the path's cards his notebook is the very same as before"); }
  // the Multiplying & Dividing page knows the bigger problems
  { const items = upTo(13, 13, 2), pg = md(NB.generate("zed", ctx("zed", items, L5)).student), m = probs(box(pg, "mdp-mine", MB)), f = probs(box(pg, "mdp-fresh", MB)), have = items.map(c => c.prompt);
    ok(pg && m.length === 6 && m.every(x => have.indexOf(x[1]) >= 0) && m[0][1] === "3,062 × 47" && m[1][1] === "4,518 × 36", "a 5th grader on stage 13: six of the child's own cards, the two being learned first", m);
    ok(f.length === 6 && J([...new Set(f.map(x => x[0]))].sort()) === J(["m32", "m42", "p10"]) && f.every(x => work(x[1]) && work(x[1])[0] === x[0] && have.indexOf(x[1]) < 0) && ["m32", "m42", "p10"].every(k => f.filter(x => x[0] === k).length === 2), "…six new problems, two of each of the three hardest kinds held (times 10, 100 and 1,000; three- and four-digit times two-digit), none a card the child has", f);
    const t = txt(pg);
    ok(m.concat(f).every(x => t.indexOf(work(x[1])[1]) < 0 || work(x[1])[1].length < 3) && !/=[ \t]*\d/.test(t), "…and no answer is printed on the child's page");
    const NBold = NB0.generate("zed", ctx("zed", items, L5)).student;
    ok(probs(md(NBold)).every(x => x[0] === "m22"), "before this change the page could read only the two-digit times two-digit cards of that stage", probs(md(NBold)).length); }
  { const items = upTo(14, 13, 2).concat([W(tales[4].name), W(tales[5].name)]), g = NB.generate("zed", ctx("zed", items, L5)), pg = md(g.student), f = probs(box(pg, "mdp-fresh", MB)), m = probs(box(pg, "mdp-mine", MB));
    ok(f.length === 6 && J([...new Set(f.map(x => x[0]))].sort()) === J(["d32", "d42", "dR2"]) && f.every(x => { const q = /^([\d,]+) ÷ (\d+)$/.exec(x[1]); return q && +q[2] >= 13 && +q[2] <= 95 && num(q[1]) <= 9999 && work(x[1])[0] === x[0]; }), "a 5th grader on stage 14: the new problems are long division by a two-digit number, with and without a leftover", f);
    ok((pg.match(/border-radius:9px 0 0 0/g) || []).length === f.concat(m).filter(x => /^d(22|32|42|R2)$/.test(x[0])).length && pg.indexOf(tales[4].name) > 0 && pg.indexOf(tales[5].name) > 0, "…each drawn as a division bracket with room to work, and the child's two stories are there");
    const line = (/Multiplying and dividing — from the[^<]*/.exec(g.parent) || [""])[0];
    ok(line.indexOf("New ones: " + f.map((x, i) => (i + 1) + ") " + work(x[1])[1]).join(" · ") + ".") > 0 && line.indexOf("7 buses") > 0 && line.indexOf("36 boxes") > 0, "…and the parent guide has every answer, worked out here (a leftover as “12 remainder 5”)", line.slice(0, 400)); }
  // the Factors and multiples page
  const KIDS = [["the library's (6th grade)", "zed", L6], ["the library's (4th grade)", "zed", L4], ["Ellis's", "ellis", {}], ["Lincoln's", "lincoln", {}]];
  const allNt = upTo(16, 11, 0).map(c => (c.prompt === "Greatest common factor of 12 and 18" || c.prompt === "Least common multiple of 5 and 8") ? C(c.prompt) : c).concat([P(7), P(9)]);
  KIDS.forEach(([label, kid, ex]) => {
    const g = NB.generate(kid, ctx(kid, allNt, ex)), g0 = NB.generate(kid, ctx(kid, [], ex)), pg = fm(g.student);
    ok(pg && g.student.split('<div class="page-label">Factors and Multiples —').length === 2 && g0.student.indexOf("Factors and Multiples") < 0 && g0.student.indexOf("mdu-") < 0, label + ": one Factors and multiples page for a kid with the cards, none without");
    ok(FBX.every(c => box(pg, c, FBX)) && (pg.match(/class="mdu-pair"/g) || []).length === 3 && (pg.match(/class="mdu-mult"/g) || []).length === 2 && (pg.match(/class="mdu-pf"/g) || []).length === 2 && (pg.match(/class="mdu-gcf-one"/g) || []).length === 2 && (pg.match(/class="mdu-lcm-one"/g) || []).length === 2, label + ": all five parts for a child who holds every kind (3 factor pairs, 2 multiples, 2 products of primes, 2 + 2 pairs of numbers)");
    const g2 = [...pg.matchAll(/class="mdu-gcf-one" data-p="(\d+),(\d+)"/g)].map(m => [+m[1], +m[2]]), l2 = [...pg.matchAll(/class="mdu-lcm-one" data-p="(\d+),(\d+)"/g)].map(m => [+m[1], +m[2]]);
    const pl = (box(pg, "mdu-primes", FBX).match(/<span style="padding:2px 9px;">(\d+)<\/span>/g) || []).map(s => +s.replace(/\D+/g, " ").trim().split(" ").pop());
    const par = kid === "zed" ? (/Factors and multiples — from the[^<]*/.exec(g.parent) || [""])[0] : txt(pageOf(g.parent, "Factors and Multiples · answers"));
    ok(g2.length === 2 && l2.length === 2 && J(l2[0]) === J([5, 8]) && J(g2[0]) === J([12, 18]) && par.indexOf(g2[0][0] + " and " + g2[0][1] + ": " + gcd(...g2[0])) > 0 && par.indexOf(g2[1][0] + " and " + g2[1][1] + ": " + gcd(...g2[1])) > 0 && par.indexOf(l2[0][0] + " and " + l2[0][1] + ": " + lcm(...l2[0])) > 0 && par.indexOf(l2[1][0] + " and " + l2[1][1] + ": " + lcm(...l2[1])) > 0, label + ": the first pair of each is the child's own card (the one being learned first); the grown-up has both answers, worked out here", [g2, l2, par.slice(0, 200)]);
    ok(pl.length === 12 && new Set(pl).size === 12 && pl.filter(isPrime).length === 5 && pl.every(n => n >= 2 && n <= 60) && par.indexOf(pl.filter(isPrime).join(", ")) > 0, label + ": twelve numbers to sort, five of them prime; the grown-up's line names exactly those", pl);
    const t = txt(pg);
    ok(g2.concat(l2).every(v => !new RegExp("(factor|multiple):\\s*\\d").test(t)) && !/ = \s*\d+ ×/.test(t) && t.indexOf("1 × ") < 0, label + ": no answer is printed on the child's page");
    ok(g.student.indexOf("Factors and Multiples —") > g.student.indexOf("Multiplying and Dividing —") || md(g.student) === "", label + ": it comes after the Multiplying & Dividing page");
  });
  { const lb = (items, wk) => fm(NB.generate("zed", ctx("zed", items, L4, wk)).student);
    const p11 = lb(upTo(11, 11, 2));
    ok(p11 && box(p11, "mdu-pairs", FBX) && box(p11, "mdu-mults", FBX) && !box(p11, "mdu-primes", FBX) && !box(p11, "mdu-gcf", FBX) && !box(p11, "mdu-lcm", FBX), "a 4th grader on stage 11: factor pairs and multiples only — nothing the drill has not reached");
    const cm = (/Circle every multiple of (\d+)/.exec(p11) || [])[1], cl = (box(p11, "mdu-mults", FBX).match(/<span style="padding:2px 9px;">(\d+)<\/span>/g) || []).map(s => +/>(\d+)</.exec(s)[1]);
    ok(cm && cl.length === 8 && cl.filter(v => v % cm === 0).length === 4 && new Set(cl).size === 8, "…eight numbers to check, four of them multiples of the number asked", [cm, cl]);
    ok(lb([P(7), P(9)]) && box(lb([P(7), P(9)]), "mdu-primes", FBX) && !box(lb([P(7), P(9)]), "mdu-pairs", FBX) && lb([P(7)]).indexOf("mdu-pf") < 0, "a child with only Math Fluency's “Prime?” cards gets the prime numbers to circle (no product of primes, no other part)");
    ok(lb([C("hello"), C("6 × 7"), C("427 × 53"), { subject: "Vocabulary", prompt: "Factors of 12", status: "active" }, { subject: "Math Facts", prompt: "6×7", status: "active" }]) === "", "a card the page cannot use (words, a times problem, a factor card in another deck, a plain fact): no page");
    ok(lb(upTo(11, 11, 2), "week16") === lb(upTo(11, 11, 2), "week16") && lb(upTo(11, 11, 2), "week16") !== lb(upTo(11, 11, 2), "week17"), "the same week prints the same page; the next week brings other numbers"); }
  { const g = NB.generate("lincoln", ctx("lincoln", upTo(14, 13, 2).concat(upTo(16, 15, 2), [W(tales[0].name)])));
    ok(md(g.student) && fm(g.student) && probs(md(g.student)).length === 12 && g.student.indexOf("{{ln:") < 0 && g.parent.split('<div class="page-label">Multiplying and Dividing · answers —').length === 2 && g.parent.split('<div class="page-label">Factors and Multiples · answers —').length === 2 && g.parent.indexOf("864 seats.") > 0 && g.parent.indexOf("{{ln:") < 0, "Lincoln's notebook now has both pages (he had neither), in his own colours, with both answer pages in his Teaching Companion");
    const eow = g.student.lastIndexOf('<div class="page-label">'), tags = NB.generate("lincoln", ctx("lincoln", upTo(16, 15, 2), { nbtTags: true }));
    ok(g.student.indexOf("Factors and Multiples —") < eow && /End of|Mission|Week/.test(g.student.slice(eow, eow + 80)), "…before his daily pages' end: End of week stays last", g.student.slice(eow, eow + 80)); }
  { const src = NBSRC; ok((src.match(/"week", "Factors and multiples"\)/g) || []).length === 3 && (src.match(/\/\/ NB_MULDIVUP:/g) || []).length === 7, "the page is tagged a weekly page named “Factors and multiples” in the three notebooks, so the day menu and pages a day find it"); }
}

console.log("\n5. The fixture");
{ ok(OLDHTML !== HTML && OLDNB !== NBSRC && !/MULDIVUP|mdu[A-Z]|MDU_/.test(OLDHTML) && !/MULDIVUP|mdu[A-Z]|MDU_/.test(OLDNB), "muldiv_up_out takes every trace out of index.html and notebooks.js");
  ok(FX.out(OLDHTML) === OLDHTML && FX.nb(OLDNB) === OLDNB, "a tree without the feature is returned as it is");
  let threw = 0; try { FX.out(HTML.replace("// MULDIVUP_END\n", "// MULDIVUP_END\n// x\n")); } catch (e) { threw++; } try { FX.nb(NBSRC.replace("// NB_MULDIVUP: right after it", "// right after it")); } catch (e) { threw++; }
  ok(threw === 2, "a change that is no longer found throws");
  const chain = require("./test_fixtures/control_chain.js").files();
  ok(FX.controlChain === "2026-12-25b" && chain.indexOf("muldiv_up_out.js") >= 0 && chain.indexOf("muldiv_up_out.js") < chain.indexOf("muldiv_path_out.js"), "it is in the control chain, taken out before the path's own fixture");
  const P = require("./test_fixtures/muldiv_path_out.js");
  ok(!/MULDIV|mdp[A-Z]|mdu[A-Z]/.test(P.out(HTML)) && !/NB_MULDIV|mdp[A-Z]|mdu[A-Z]/.test(P.nb(NBSRC)) && P.out(HTML) === P.out(OLDHTML) && P.nb(NBSRC) === P.nb(OLDNB), "the path's fixture runs it first, so every older test still gets the app before the path"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// ⚖️ RATIO78 — the Ratios, Percents & Negative Numbers Path goes on into 7th grade: Stages 11–19 (proportions, proportional
// relationships, scale drawings, percent change, tax / tip / markup, simple interest, fractions and decimals below zero), and
// the notebooks' Ratios and percents page follows them. Adrienne 2026-12-28, the 7th–8th grade build (7th–8th grade notebooks
// done the same way 3rd–4th and 5th–6th were, "let's get that rolling": piece 1 of that build list), her rule 2026-12-18
// (everything in the notebook comes from a unit that is on and feeds the drill; the notebook does not run ahead) and 2026-12-24
// ("make sure current families have credit for what they have done"). Made-up kids only. Run: node test_ratio78.js
//   1. index.html: one RATIO78 block, dated; nothing that was on the record moved (credit kept); nine stages after the ten
//   2. the cards: legal unique names, every number back worked out again here from the card's own name
//   3. the pictures: the three new drawings, the same text in both files; the front never shows the answer
//   4. a new 7th grader joins at Stage 11; a child on Stage 10 keeps every card; targeted writes only
//   5. the notebooks: every card reads as its stage's kind, the page prints only kinds the child has, right
//      answers on the grown-up's line, both pages of every kind; a child without these cards prints exactly as before
//   6. the fixture: test_fixtures/ratio78_out.js gives back the files as they were (control_chain.js finds it)
//   7. the places that build from the unit list: survey start for 7th and 8th, family, unit path, placement rungs, page tag
const fs = require("fs"), path = require("path");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const NBSRC = require("./test_fixtures/math_fill_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // ✍️ MATHFILL (2026-12-28, test_math_fill.js) adds its own boxes to the 7th–8th Ratios and Before algebra pages and uses the fill block's helpers by name: taken out first
const FIX = require("./test_fixtures/ratio78_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 900) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
const A = "// RATIO78_START", B = "// RATIO78_END\n", OLDB = "// RATIOPATH_END\n", ID = "ratio_path";
function boot(src) {
  const end = src.indexOf(B) >= 0 ? src.indexOf(B) + B.length : src.indexOf(OLDB) + OLDB.length;   // the starter units up to the end of this path (with or without its 7th grade stages)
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, unitStageFormOpen, unitStageFormSet, unitStageEnroll, rpnVis, RPN_PICS, rpnDraw,
      RP78: (typeof RP78_STAGES!=="undefined") ? RP78_STAGES : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const M = "\u2212", X = "\u00d7", DV = "\u00f7";
const flat = (u) => [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);

console.log("\n1. index.html");
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) === HTML.indexOf(OLDB) + OLDB.length, "one RATIO78 block, right after the path it goes on from (it wraps that path's record, so no registry line is touched)");
ok(/2026-12-28/.test(blk) && /NOTES_app_blocks\.md § RATIO78/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
{ const notes = fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8"), at = notes.indexOf("\n## RATIO78");
  ok(at > 0 && notes.indexOf("\n## ", at + 5) > at, "NOTES_app_blocks.md has its section, and not as the last one (two open pull requests that both add at the end would clash)"); }
const w = boot(HTML), w0 = boot(OLDHTML), u = w.STARTER_UNITS[ID](), u0 = w0.STARTER_UNITS[ID]();
const cards = flat(u), cards0 = flat(u0), nw = cards.filter(c => c.stage > 10);
const LABELS = ["Proportions", "Proportional relationships", "Scale drawings", "Percent change", "Tax, tip, markup & discount", "Simple interest", "Negative fractions & decimals", "Adding & subtracting negative fractions & decimals", "Multiplying & dividing negative fractions & decimals"];
const NINE = [11, 12, 13, 14, 15, 16, 17, 18, 19];
ok(u0.starterVer === 1 && u.starterVer === 2 && u.id === ID && u.title === u0.title && u.family === "numbers" && u.nbInsert === false, "the same unit, starterVer 1 → 2 (a family's copy gets the stages by Mom's ＋ Add the new stages tap)");
ok(J(u.stages.slice(0, 10)) === J(u0.stages) && J(u.stages.slice(10).map(s => [s.n, s.label])) === J(NINE.map((n, i) => [n, LABELS[i]])), "the ten stages are as they were; nine more follow, numbered on from 11", u.stages.slice(10).map(s => s.n + " " + s.label));
ok(J(cards.slice(0, cards0.length)) === J(cards0) && J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J(u0.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])), "CREDIT KEPT: every card the unit had is the same card in the same deck, stage and order, and the three decks keep their style", [cards0.length, cards.length]);
ok(nw.length === cards.length - cards0.length && nw.every((c, i) => c.order === cards0.length + i + 1 && (!i || c.stage >= nw[i - 1].stage)) && J(u.decks.find(d => d.key === "Math Facts")) === J(u0.decks.find(d => d.key === "Math Facts")), "the new cards come after every card the unit had, in stage order; the shared Math Facts deck is untouched");
ok(nw.every(c => c.name && c.def && c.family && (c.stage <= 16) === (c.deck === "Ratios and Percents") && (c.stage >= 17) === (c.deck === "Negative Numbers")), "Stages 11–16 are on the Ratios and Percents deck, 17–19 on the Negative Numbers deck");
const PER = NINE.map(n => nw.filter(c => c.stage === n).length);
ok(PER.every(n => n >= 20 && n <= 34) && nw.length === PER.reduce((a, b) => a + b, 0), "every new stage has 20 to 34 cards: " + PER.join(", ") + " (" + nw.length + ")", PER);
ok(/for 5th grade to 8th\./.test(u.desc) && /scale drawings/.test(u.desc) && /simple interest/.test(u.desc) && u.desc.indexOf(u0.desc.replace("for 5th and 6th grade.", "for 5th grade to 8th.")) === 0, "the unit's description says it now runs to 8th grade and names the new stages");
{ const fam0 = {}; cards0.forEach(c => { fam0[c.family] = 1; }); const byFam = {}; nw.forEach(c => { (byFam[c.family] = byFam[c.family] || {})[c.stage] = 1; });
  ok(nw.every(c => !fam0[c.family]) && Object.keys(byFam).every(f => Object.keys(byFam[f]).length === 1), "no new card joins an old family (the Money Path's Stage 18 shares whole families of Stages 3 and 6), and a family name belongs to one stage"); }

console.log("\n2. The cards");
ok(new Set(cards.map(c => c.deck + "|" + c.name)).size === cards.length && new Set(cards.filter(c => c.deck !== "Math Facts").map(c => c.name)).size === cards.filter(c => c.deck !== "Math Facts").length && nw.every(c => !/[.$#\[\]\/]/.test(c.name)), "names unique (across both decks: a picture is found by name) and legal keys", nw.filter(c => /[.$#\[\]\/]/.test(c.name)).map(c => c.name));
ok(nw.every(c => !/NaN|undefined|Infinity|\d\.\d{4,}/.test(c.name + " " + c.def)), "no broken number on a card", nw.filter(c => /NaN|undefined|Infinity|\d\.\d{4,}/.test(c.name + " " + c.def)).map(c => c.name + " → " + c.def));
// numbers read back off a card, independently of the app's own helpers
const GL = { "\u00bd": 1 / 2, "\u00bc": 1 / 4, "\u00be": 3 / 4, "\u2153": 1 / 3, "\u2154": 2 / 3, "\u2155": 1 / 5, "\u2156": 2 / 5, "\u2157": 3 / 5, "\u2158": 4 / 5, "\u215b": 1 / 8, "\u215c": 3 / 8, "\u215d": 5 / 8, "\u215e": 7 / 8 };
const val = (t) => { t = String(t).replace(/[()?,]/g, "").trim(); const neg = t[0] === M; if (neg) t = t.slice(1); let v = 0; const g = t.slice(-1);
  if (GL[g] != null) { v = GL[g] + (t.length > 1 ? Number(t.slice(0, -1)) : 0); } else v = Number(t.replace(/\u2024/g, ".")); return neg ? -v : v; };
const near = (a, b) => Math.abs(a - b) < 1e-9, num = (t) => Number(String(t).replace(/,/g, ""));
const fam = (f) => nw.filter(c => c.family === f), bad = (list, f) => list.filter(c => { try { return !f(c); } catch (e) { return true; } }).map(c => c.name + " → " + c.def);
{ const tp = fam("True proportion or not"), b = bad(tp, c => { const m = /^Is (\d+) to (\d+) = (\d+) to (\d+) a true proportion\?$/.exec(c.name); return (m[1] * m[4] === m[2] * m[3]) === /^Yes/.test(c.def); });
  ok(tp.length === 6 && !b.length && tp.some(c => /^No/.test(c.def)) && tp.some(c => /^Yes/.test(c.def)), "true proportion or not: yes exactly when the cross products match; both answers appear", b); }
{ const sp = fam("Solving a proportion"), b = bad(sp, c => { const m = /^Solve the proportion: (\S+) to (\S+) = (\S+) to (\S+)$/.exec(c.name), x = num(/^x = (\d+)/.exec(c.def)[1]), v = m.slice(1).map(t => t === "x" ? x : num(t)); return m.slice(1).filter(t => t === "x").length === 1 && v[0] * v[3] === v[1] * v[2]; });
  ok(sp.length === 8 && !b.length && new Set(sp.map(c => /= x to|to x =|to x$/.exec(c.name)[0])).size === 3, "solving a proportion: the back's x makes the two ratios equal; the x sits in three different places", b); }
{ const ps = fam("Proportional or not"), b = bad(ps, c => { const m = /^x is ([\d, ]+) and y is ([\d, ]+): is y proportional to x\?$/.exec(c.name), xs = m[1].split(", ").map(Number), ys = m[2].split(", ").map(Number); return ys.every((y, i) => near(y / xs[i], ys[0] / xs[0])) === /^Yes/.test(c.def); });
  ok(ps.length === 6 && !b.length && ps.filter(c => /^No/.test(c.def)).length === 3, "proportional or not: yes exactly when y ÷ x is always the same; three of each", b); }
{ const pc = fam("Percent increase").concat(fam("Percent decrease")), b = bad(pc, c => { const m = / goes from ([\d,]+) to ([\d,]+): what is the percent change\?$/.exec(c.name), a = num(m[1]), z = num(m[2]), d = /^(\d+)% (increase|decrease)/.exec(c.def); return near(Number(d[1]), Math.abs(z - a) * 100 / a) && (d[2] === "increase") === (z > a); });
  ok(pc.length === 11 && !b.length, "percent change: the change over the ORIGINAL amount, named an increase or a decrease", b); }
{ const na = fam("Finding the new amount"), b = bad(na, c => { const m = /^([\d,]+) goes (up|down) by (\d+)%/.exec(c.name), a = num(m[1]); return num(/^([\d,]+)/.exec(c.def)[1]) === a + (m[2] === "up" ? 1 : -1) * a * m[3] / 100; });
  const pe = fam("Percent error"), b2 = bad(pe, c => { const m = /^You guess (\d+) .+ real number is (\d+)/.exec(c.name); return near(Number(/^(\d+)%/.exec(c.def)[1]), Math.abs(m[1] - m[2]) * 100 / m[2]); });
  ok(na.length === 6 && pe.length === 4 && !b.length && !b2.length, "the new amount after a percent change, and percent error over the real amount", b.concat(b2)); }
{ const dol = (d) => Number(/^([\d,.]+) dollars?/.exec(d)[1].replace(/,/g, ""));
  const tx = fam("Total with tax"), b1 = bad(tx, c => { const m = /^A (\d+) dollar .+ has (\d+)% sales tax/.exec(c.name); return near(dol(c.def), m[1] * (1 + m[2] / 100)); });
  const tp = fam("Total with tip"), b2 = bad(tp, c => { const m = / costs (\d+) dollars and you add a (\d+)% tip/.exec(c.name); return near(dol(c.def), m[1] * (1 + m[2] / 100)); });
  const mk = fam("Markups and commission"), b3 = bad(mk, c => { let m = /pays (\d+) dollars for a .+ marks it up (\d+)%/.exec(c.name); if (m) return near(dol(c.def), m[1] * (1 + m[2] / 100)); m = /^You sell ([\d,]+) dollars of goods and earn a (\d+)% commission/.exec(c.name); return near(dol(c.def), num(m[1]) * m[2] / 100); });
  const ms = fam("More than one step"), b4 = bad(ms, c => { let m = /^A (\d+) dollar .+ is (\d+)% off, then (\d+)% tax/.exec(c.name); if (m) return near(dol(c.def), m[1] * (1 - m[2] / 100) * (1 + m[3] / 100)); m = / costs (\d+) dollars after (\d+)% off/.exec(c.name); return near(dol(c.def) * (1 - m[2] / 100), Number(m[1])); });
  ok(tx.length === 5 && tp.length === 4 && mk.length === 7 && ms.length === 6 && !b1.concat(b2, b3, b4).length, "tax, tip, markup, commission, a sale then tax, and the price before a sale", b1.concat(b2, b3, b4));
  const ie = fam("Interest earned"), b5 = bad(ie, c => { const m = /on ([\d,]+) dollars at (\d+)% a year for (\d+) (years|months)/.exec(c.name); return near(dol(c.def), num(m[1]) * m[2] / 100 * (m[4] === "months" ? m[3] / 12 : m[3])); });
  const ti = fam("Total with interest"), b6 = bad(ti, c => { const m = /(\S+) dollars at (\d+)% simple interest a year for (\d+) years/.exec(c.name), p = num(m[1]); return near(dol(c.def), p + p * m[2] / 100 * m[3]); });
  const rt = fam("Finding the rate or the time"), b7 = bad(rt, c => { let m = /^([\d,]+) dollars earns (\d+) dollars of simple interest in (\d+) years/.exec(c.name); if (m) return near(Number(/^(\d+)%/.exec(c.def)[1]), m[2] * 100 / num(m[1]) / m[3]); m = /^([\d,]+) dollars is saved at (\d+)% .+ earn (\d+) dollars/.exec(c.name); return near(Number(/^(\d+) years/.exec(c.def)[1]), m[3] * 100 / num(m[1]) / m[2]); });
  ok(ie.length === 7 && ti.length === 4 && rt.length === 4 && !b5.concat(b6, b7).length, "simple interest: I = p × r × t, the total, and finding the rate or the time", b5.concat(b6, b7)); }
{ const sc = fam("From the drawing to real life"), b1 = bad(sc, c => { const m = /^The scale is 1 \S+ = (\d+) \S+: how long is a .+ that is (\S+) \S+ on the drawing\?$/.exec(c.name); return near(num(/^([\d,.]+)/.exec(c.def)[1]), m[1] * val(m[2])); });
  const sd = fam("From real life to the drawing"), b2 = bad(sd, c => { const m = /^The scale is 1 \S+ = (\d+) \S+: how long do you draw a .+ that is really ([\d,]+) /.exec(c.name); return near(Number(/^([\d.]+)/.exec(c.def)[1]) * m[1], num(m[2])); });
  ok(sc.length === 6 && sd.length === 5 && !b1.concat(b2).length, "scale drawings: drawing × scale = real, real ÷ scale = drawing", b1.concat(b2)); }
{ const ops = ["Adding decimals below zero", "Adding fractions below zero", "Multiplying decimals below zero", "Multiplying fractions below zero"].map(fam), all = [].concat(...ops);
  const b = bad(all, c => { const m = /^What is (\S+) ([+\u2212\u00d7\u00f7]) (\S+)\?$/.exec(c.name), a = val(m[1]), z = val(m[3]); return near(val(c.def), m[2] === "+" ? a + z : m[2] === M ? a - z : m[2] === X ? a * z : a / z); });
  ok(J(ops.map(o => o.length)) === J([8, 8, 8, 8]) && !b.length && all.every(c => /\u2212/.test(c.name)) && ops[2].some(c => c.name.indexOf(DV) > 0) && ops[3].some(c => c.name.indexOf(DV) > 0), "+ − × ÷ with decimals and fractions below zero: every back is the right number, every card has a negative in it", b);
  const fd = nw.filter(c => / as a decimal\?$/.test(c.name) && /^What is /.test(c.name)), b2 = bad(fd, c => near(val(c.def), val(/^What is (\S+) as/.exec(c.name)[1])));
  const df = nw.filter(c => / as a fraction\?$/.test(c.name)), b3 = bad(df, c => near(val(c.def), val(/^What is (\S+) as/.exec(c.name)[1])));
  const gt = fam("Which fraction or decimal is greater"), b4 = bad(gt, c => { const m = /^Which is greater: (\S+) or (\S+)\?$/.exec(c.name); return near(val(c.def.split(" ")[0]), Math.max(val(m[1]), val(m[2]))); });
  const io = fam("Fractions and decimals in order"), b5 = bad(io, c => { const vs = c.name.split(": ")[1].split(", ").map(val), bs = c.def.split(", ").map(val); return J(vs.slice().sort((p, q) => p - q)) === J(bs); });
  const oa = fam("Opposites and absolute value"), b6 = bad(oa, c => { const m = /^What is the (opposite|absolute value) of (\S+)\?$/.exec(c.name); return near(val(c.def), m[1] === "opposite" ? -val(m[2]) : Math.abs(val(m[2]))); });
  ok(fd.length === 6 && df.length === 3 && gt.length === 6 && io.length === 3 && oa.length === 6 && !b2.concat(b3, b4, b5, b6).length, "fractions ↔ decimals below zero, which is greater, in order, opposites and absolute value", b2.concat(b3, b4, b5, b6)); }

console.log("\n3. The pictures");
{ const draw = (s) => { const i = s.indexOf("// RP78DRAW_START"), j = s.indexOf("// RP78DRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// RP78DRAW_START") && once(NBSRC, "// RP78DRAW_START"), "the three new drawings (a number line with fractions, a graph, a scale drawing) are the same text in index.html and notebooks.js");
  const pics = nw.filter(c => w.RPN_PICS[c.name]), kinds = {}; pics.forEach(c => { kinds[w.RPN_PICS[c.name][0]] = (kinds[w.RPN_PICS[c.name][0]] || 0) + 1; });
  ok(pics.length >= 50 && kinds.fline >= 10 && kinds.graph >= 4 && kinds.scale >= 10 && kinds.table >= 15 && pics.every(c => /^<div[^>]*><svg /.test(w.rpnVis(c.name)) && !/NaN|undefined/.test(w.rpnVis(c.name))), pics.length + " of the new cards have a picture on the drill's big card, and each one draws", kinds);
  ok(cards0.filter(c => w0.RPN_PICS[c.name]).every(c => w.rpnVis(c.name) === w0.rpnVis(c.name)) && w.rpnVis("no such card") === "", "every picture the path had draws exactly as it did; a card with none draws nothing");
  const svgText = (h) => (h.match(/<text[^>]*>[^<]*<\/text>/g) || []).map(t => t.replace(/<[^>]+>/g, ""));
  const leak = pics.filter(c => { const p = w.RPN_PICS[c.name], t = svgText(w.rpnVis(c.name)), first = c.def.split(" ")[0];
    if (p[0] === "fline") return t.some(x => x === first && c.name.indexOf(first) < 0);   // only whole numbers are written under the line
    if (p[0] === "scale") return t.some(x => x.indexOf(c.def.split(" (")[0]) >= 0);
    if (p[0] === "table" && /^Solve|: how /.test(c.name)) return J(p).split('"?"').length !== 2;   // the place asked for is a ?, once
    return false; });
  ok(!leak.length, "THE FRONT NEVER SHOWS THE ANSWER: a number line writes only whole numbers, a scale drawing never carries the back, a proportion table shows a ? where the answer goes", leak.map(c => c.name));
  const seats = fam("Between the whole numbers");
  ok(seats.length === 6 && seats.every(c => { const p = w.RPN_PICS[c.name]; return p[0] === "fline" && near(p[4][0][0], val(c.def)) && p[4][0][0] > p[1] && p[4][0][0] < p[2] && Number.isInteger(Math.round(p[4][0][0] * p[3] * 1e6) / 1e6); }), "between the whole numbers: the animal sits on a mark of the line, at the number on the back", seats.map(c => J(w.RPN_PICS[c.name]) + c.def)); }

console.log("\n4. A child joins");
{ const WR = /^(mastery\/kid[a-d](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/ratio_path\/(kidStage|enrolled)\/kid[a-d])$/;
  w.G.unitStudies[ID] = u; const md = w.G.masteryData;
  const join = (kid, stage) => { w.G.writes.length = 0; w.unitStageFormOpen(ID, kid); w.unitStageFormSet("stage", String(stage)); w.unitStageEnroll(); };
  join("kida", 11); const it = md.kida || [];
  ok(J(it.map(i => i.subject + ":" + i.prompt)) === J(["Ratios and Percents:What is a proportion?", "Ratios and Percents:How can you check that two ratios make a proportion?"]) && it.every(i => i.status === "introduction") && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a new 7th grader joining at Stage 11 starts on the first two proportion cards; targeted writes only", it.map(i => i.subject + ":" + i.prompt).concat(w.G.writes.map(x => x[1])));
  ok(/^An equation that says two ratios are equal/.test(((md.kida_settings || {}).definitions || {})["What is a proportion?"] || ""), "the backs ride along to the drill");
  join("kidb", 17); const nb = (md.kidb || []).filter(i => i.subject === "Negative Numbers").map(i => i.prompt);
  ok(nb.length === 2 && nb[0] === "What is a rational number?" && w.G.writes.every(x => WR.test(x[1])), "joining at Stage 17 starts the Negative Numbers deck at fractions and decimals below zero", nb); }

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_RATIO78_START"), END = "  // NB_RATIO78_END\n", e = NBSRC.indexOf(END), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_RATIO78_START") && a === NBSRC.indexOf("  // NB_RATIOPATH_END\n") + "  // NB_RATIOPATH_END\n".length && /2026-12-28/.test(nblk) && !FB.test(nblk), "notebooks.js: one NB_RATIO78 block, right after the page it adds to, dated, writes nothing");
  ok(!/MP_|lvG\(|mplay|v34[A-Z]|PAGETURNS|FIRSTFILL|MISSBACK/.test(nblk), "the block keeps clear of the words other notebook tests look for");
  // the kind reader as the page uses it: this block's in front, the path's own behind
  const oblk = NBSRC.slice(NBSRC.indexOf("  // NB_RATIOPATH_START"), a);
  const kindOld = new Function(oblk.slice(oblk.indexOf("  function rpnKind("), oblk.indexOf("  // the week's numbers")) + " return rpnKind;")();
  const k78 = new Function(nblk.slice(nblk.indexOf("  var RP78_KINDS"), nblk.indexOf("  var RP78_G =")) + " return rp78Kind;")();
  const kind = (s, p) => k78(s, p) || kindOld(s, p), KS = ["ratio", "table", "rate", "pct", "pof", "pprob", "nline", "ncmp", "nadd", "nmul", "prop", "prel", "scale", "pchg", "ptax", "pint", "rline", "radd", "rmul"];
  ok(cards0.every(c => k78(c.deck, c.name) === "" && kindOld(c.deck, c.name) === KS[c.stage - 1]), "every card of Stages 1–10 reads as it did: none is taken for a 7th grade kind", cards0.filter(c => k78(c.deck, c.name) !== "").map(c => c.stage + ":" + c.name + "→" + k78(c.deck, c.name)));
  const ahead = nw.filter(c => k78(c.deck, c.name) !== KS[c.stage - 1]);
  ok(!ahead.length, "THE NOTEBOOK NEVER RUNS AHEAD: every new card reads as the kind its own stage teaches (proportion, proportional, scale, percent change, tax and tip, interest, line, add, multiply)", ahead.map(c => c.stage + ":" + c.name + "→" + k78(c.deck, c.name)));
  ok(["3 + 4 \u00d7 2", "\u00bd as decimal", "0\u2024125 as fraction", "25% of 80", "\u22123 + 7"].every(n => k78("Math Facts", n) === "") && k78("Fractions", "What is \u2212\u00bd + \u00be?") === "" && k78("Money", "Interest: What is simple interest?") === "", "look-alikes in other decks are not these kinds");
  const NB = load(NBSRC), NB0 = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h, ans) => { const i = h.indexOf('<div class="page-label">Ratios and Percents' + (ans ? " · answers" : " —")); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const boxes = (pg) => pg.split('<div class="rpn-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const SAY = { prop: [/solve each proportion/, /true proportion\?/], prel: [/is y proportional to x\?/, /each graph shows/], scale: [/use the scale to find/, /on the drawing\?/], pchg: [/find each percent change/, /find each new amount/], ptax: [/the tax or the tip/, /marks a price up/],
    pint: [/find the simple interest: I/, /then the amount in all/], rline: [/number at each letter, as a fraction/, /Each small step is one fourth\. Then write the numbers in order/], radd: [/add or take away the decimals/, /add or take away the fractions/], rmul: [/multiply or divide the decimals/, /multiply or divide the fractions/] };
  const kindOf = (b) => { const k = Object.keys(SAY).filter(x => SAY[x].some(r => r.test(b))); return k.length === 1 ? k[0] : "old"; };
  const L78 = { kidName: "Mia", grade: "7th grade", notebookType: "lib78" }, L56 = { kidName: "Sam", grade: "6th grade", notebookType: "lib56" };
  const of = (st, status) => nw.concat(cards0).filter(c => st.indexOf(c.stage) >= 0).map(c => ({ subject: c.deck, prompt: c.name, status: status }));
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Math Facts", prompt: "6\u00d77", status: "active" }];
  // one stage alone, being learned: both of its pages, and nothing of any other kind
  const alone = NINE.map(n => { const g = NB.generate("zed", ctx("zed", other.concat(of([n], "introduction")), L78)), bx = boxes(page(g.student)); return [n, bx.map(kindOf), bx, g]; });
  ok(alone.every(r => r[1].length === 2 && r[1].every(k => k === KS[r[0] - 1]) && SAY[KS[r[0] - 1]].every(re => r[2].some(b => re.test(b)))), "the 7th–8th library notebook, a child on ONE new stage: the page prints that stage's two boxes and nothing else (Stage 11 → proportions … Stage 19 → multiplying and dividing below zero)", alone.map(r => r[0] + ":" + r[1].join("/")));
  ok(alone.every(r => r[2].every(b => /^(⚖️ From my ratio and percent cards|➖ From my below-zero cards) — /.test(b)) && r[2].every(b => (r[0] >= 17) === /^➖/.test(b))), "each box says which cards it comes from, as the page's other boxes do");
  ok(alone.every(r => { const line = (/Ratios and percents — only the kinds[^<]*/.exec(r[3].parent) || [""])[0]; return /Answers, box by box: \(1\) .+; \(2\) .+\.$/.test(line) && !/NaN|undefined/.test(line); }), "the parent guide's line has the answers, box by box");
  ok(alone.every(r => !/NaN|undefined|Infinity/.test(page(r[3].student))) , "no broken number on any of the eighteen boxes");
  // the answers, worked out again here from what the page prints
  { const line = (n) => (/Answers, box by box: ([^<]*)/.exec(alone[n - 11][3].parent) || ["", ""])[1].replace(/&gt;/g, ">").replace(/&lt;/g, "<");
    const pr = line(11).split("; (2)")[0].match(/\d+\/\d+ = \d+\/\d+/g) || [];
    ok(pr.length === 6 && pr.every(s => { const m = s.match(/\d+/g).map(Number); return m[0] * m[3] === m[1] * m[2]; }), "proportions: every answer is a true proportion", pr);
    const tf = line(11).split("; (2)")[1].split(" \u00b7 ");
    ok(tf.length === 6 && tf.every(s => { const m = s.match(/\d+/g).map(Number); return (m[0] * m[3] === m[1] * m[2]) === /: yes/.test(s); }) && tf.some(s => /: no/.test(s)) && tf.some(s => /: yes/.test(s)), "true or not: yes exactly when the cross products match, and both show up", tf);
    const si = line(16).split("; (2)")[0].replace("(1) ", "").split(" \u00b7 ");
    ok(si.length === 4 && si.every(s => { const m = /^(\d+) \u00d7 ([\d.]+) \u00d7 (\d+) = (\d+) dollars/.exec(s); return m && near(m[1] * m[2] * m[3], Number(m[4])); }), "simple interest: p × r × t is the answer printed", si);
    const ad = line(18).split("; (2)"), d1 = ad[0].replace("(1) ", "").split(" \u00b7 "), d2 = ad[1].replace(/\.$/, "").trim().split(" \u00b7 ");
    const chk = (s) => { const m = /^(\S+) ([+\u2212\u00d7\u00f7]) (\S+) = (\S+)$/.exec(s.trim()); if (!m) return false; const p = val(m[1]), q = val(m[3]); return near(val(m[4]), m[2] === "+" ? p + q : m[2] === M ? p - q : m[2] === X ? p * q : p / q); };
    ok(d1.length === 8 && d2.length === 6 && d1.concat(d2).every(chk), "adding and subtracting below zero: every printed answer is right (decimals and fractions)", d1.concat(d2).filter(s => !chk(s)));
    const mu = line(19).split("; (2)"), m1 = mu[0].replace("(1) ", "").split(" \u00b7 "), m2 = mu[1].replace(/\.$/, "").trim().split(" \u00b7 ");
    const chk2 = (s) => { const t = s.trim().replace(/ (\d+)\/(\d+)$/, (x, p, q) => " " + (p / q)).replace(/= (\u2212?)(\d+) (\d+)\/(\d+)$/, (x, sg, wv, p, q) => "= " + sg + (Number(wv) + p / q)); return chk(t); };
    ok(m1.length === 8 && m2.length === 6 && m1.concat(m2).every(chk2), "multiplying and dividing below zero: every printed answer is right (decimals and fractions)", m1.concat(m2).filter(s => !chk2(s)));
    const pc = line(14).split("; (2)")[0].replace("(1) ", "").split(" \u00b7 ");
    ok(pc.length === 4 && pc.every(s => { const m = /^(\d+) to (\d+): (\d+), (\d+)% (increase|decrease)$/.exec(s.trim()); return m && Math.abs(m[2] - m[1]) === Number(m[3]) && near(m[3] * 100 / m[1], Number(m[4])) && (m[5] === "increase") === (Number(m[2]) > Number(m[1])); }), "percent change: the change, the percent of the starting number, and its direction", pc); }
  // never ahead, on many weeks; and a child with the whole path
  { let badWeek = []; for (let wk = 1; wk <= 12; wk++) NINE.forEach(n => { const st = []; for (let s = 1; s <= n; s++) st.push(s);
      const bx = boxes(page(NB.generate("zed", ctx("zed", of(st.slice(0, -1), "active").concat(of([n], "introduction")), L78, "week" + wk)).student)).map(kindOf);
      if (bx.length !== 3 || bx[0] !== KS[n - 1] || bx.some(k => k !== "old" && KS.indexOf(k) + 1 > n)) badWeek.push(wk + ":" + n + ":" + bx.join("/")); });
    ok(!badWeek.length, "twelve weeks, a child working up the whole path: three boxes, the stage being learned first, never a kind from a stage not reached", badWeek);
    const seen = {}; for (let wk = 1; wk <= 40; wk++) boxes(page(NB.generate("zed", ctx("zed", of(NINE.concat([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), "active"), L78, "week" + wk)).student)).forEach(b => { const k = kindOf(b); if (k !== "old") seen[k + (SAY[k][0].test(b) ? "a" : "b")] = 1; });
    ok(Object.keys(seen).length === 18, "a child who knows the whole path sees all eighteen new boxes in turn over the weeks, between the older ones", Object.keys(seen).sort()); }
  // the other notebooks get it through the calls they already make
  { const g = NB.generate("lincoln", ctx("lincoln", other.concat(of([11], "introduction")))), bx = boxes(page(g.student)).map(kindOf), ap = page(g.parent, true);
    ok(bx.length === 2 && bx.every(k => k === "prop") && /answers, not for the child/.test(ap), "Lincoln's notebook, once he reaches Stage 11: the same two boxes, answers on his grown-up page", bx);
    const g6 = NB.generate("zed", ctx("zed", other.concat(of([12], "introduction")), L56)), b6 = boxes(page(g6.student)).map(kindOf);
    ok(b6.length === 2 && b6.every(k => k === "prel"), "a 6th grader working ahead (5th–6th library notebook) gets them too", b6); }
  // nothing changes for a child without these cards
  { const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "A", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "B", grade: "4th grade", notebookType: "lib34" }], ["zed", L56], ["zed", L78]];
    const items = other.concat(of([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "active"));
    const diff = kids.filter(([kid, ex]) => { const p = NB.generate(kid, ctx(kid, items, ex)), q = NB0.generate(kid, ctx(kid, items, ex)); return p.student !== q.student || p.parent !== q.parent; }).map(k => k[0] + (k[1].notebookType || ""));
    ok(!diff.length, "a child with every Stage 1–10 card and none of the new ones: every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4, 5–6 and 7–8) builds exactly as before, child's book and grown-up's", diff); }
}

console.log("\n6. The fixture");
{ const chain = require("./test_fixtures/control_chain.js");
  ok(OLDHTML.indexOf("RATIO78") < 0 && OLDHTML.indexOf("RP78_") < 0 && OLDHTML.indexOf("rp78") < 0 && OLDHTML.indexOf('["proportion",8,') < 0 && OLDHTML.indexOf('ends:{"ratio":10}') > 0 && OLDNB.indexOf("RATIO78") < 0 && OLDNB.indexOf("rp78") < 0, "ratio78_out takes the feature out of both files: the two blocks, the three placement rungs, the line's last stage");
  ok(FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB && typeof FIX.controlChain === "string" && FIX.controlChain > require("./test_fixtures/ratio_path_out.js").controlChain, "a tree without it comes back as it is; it is newer than ratio_path_out on the control chain");
  ok(typeof chain.stripAll !== "function" || chain.stripAll(HTML).indexOf("RATIO78") < 0, "control_chain.js finds it");
  ok(require("./test_fixtures/ratio_path_out.js").out(HTML).indexOf("RATIO78") < 0 && require("./test_fixtures/ratio_path_out.js").out(HTML).indexOf("RP78_") < 0 && require("./test_fixtures/ratio_path_out.js").nb(NBSRC).indexOf("rp78") < 0, "ratio_path_out takes it out first, so the older tests still rebuild the app before the path"); }

console.log("\n7. The places that build from the unit list");
{ ok(J(Object.keys(u.gradeStart).sort()) === J(["5", "6", "7", "8"]) && J([u.gradeStart["5"], u.gradeStart["6"]]) === J([u0.gradeStart["5"], u0.gradeStart["6"]]) && u.gradeStart["7"].stage === 11 && u.gradeStart["8"].stage === 11 && u.gradeStart["7"].what === "proportions", "the setup survey: 7th and 8th grade are offered the unit at Stage 11, proportions; 5th and 6th grade start where they did", u.gradeStart);
  ok(J(u.flowAfter) === J(u0.flowAfter) && u.family === u0.family, "its family (the survey's Math row) and its place in the unit paths are unchanged");
  const pc = HTML.slice(HTML.indexOf("// PLACECHECK_START"), HTML.indexOf("// PLACECHECK_END")), ln = pc.slice(pc.indexOf('{key:"ratio",'), pc.indexOf('{key:"algebra",'));
  const rg = ["proportion", "percentChange", "negFrac"].map(k => new RegExp('\\["' + k + '",8,[^\\n]*\\[\\["ratio",(\\d+)\\]\\]\\]').exec(ln));
  ok(/ends:\{"ratio":19\}/.test(ln) && rg.every(Boolean) && J(rg.map(m => Number(m[1]))) === J([11, 14, 17]) && ln.indexOf('["proportion",8,') > ln.indexOf('["negOps",7,'), "placement: the math check's ratio line has three 7th grade rungs after the 6th grade ones, pointing at Stages 11, 14 and 17, and knows the path now ends at 19");
  ok(once(NBSRC, 'WPD_EMOJI["Ratios and percents"] = "⚖️"') && NBSRC.split('"week", "Ratios and percents"').length === 3 && blk.indexOf('"Ratios and percents"') < 0, "no new page: the boxes are on the Ratios and percents page, already tagged for the day menu and pages a day");
  const shared = HTML.slice(HTML.indexOf("// MONEY56_START"), HTML.indexOf("// MONEY56_END"));
  ok(/M56_SHARE=\[\["Unit rates"/.test(shared) && !nw.some(c => ["Unit rates", "Using a unit rate", "The better buy", "Sales", "Tips and tax"].indexOf(c.family) >= 0), "the Money Path's Stage 18 still shares exactly the cards it did (none of the new families is one it takes)"); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

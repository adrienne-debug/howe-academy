// 📐 MEASUREUP — Measuring, Area and Data: the Measure and Graphs Path grows up to 3rd–4th grade (unit sizes, which unit fits,
// changing units, perimeter, area, graphs with a scale, line plots) and down to Kindergarten (heavier & lighter, holds more &
// less), the Clock Path gets elapsed time, Ellis's Measurements deck hooks up by a tap, and the weekly Measure and graphs page
// prints a box for each new kind. Andrew 2026-12-24, the 3rd–4th readiness list, piece 4 ("get all the things built and done");
// the same day: "make sure current families have credit for what they have done"; his rule 2026-12-18 (everything a kid learns
// in the notebook comes from a unit that is on and feeds the drill). Made-up cards only. Run: node test_measure_up.js
//   1. index.html: one MEASUREUP block, dated, right after the path's own; it writes nothing
//   2. the Measure and Graphs record: two stages below 1 in front, seven after Stage 8; every card and stage that was there is
//      the same; every new back worked out again here; stage 9 is Ellis's own deck, name for name and back for back
//   3. the Clock Path record: stage 8, every back worked out again from its two times
//   4. the front of a card never shows its answer
//   5. a new kid joins (Kindergarten, 3rd grade), ➡ walks −2 → −1 → Stage 1; targeted writes only
//   6. a family that already has the paths: ＋ Add the new stages writes the records only — a kid keeps stage and cards
//   7. Ellis's hook-up: Stage 9, enrolled + kidStage only; not one card, back or setting of his is written
//   8. the notebooks: a box for each new kind, never past the cards; every page that printed before prints the same
//   9. the fixture: test_fixtures/measure_up_out.js takes MEASUREUP out of both files (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/geo_vol_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // GEOVOL (2026-12-25): its stages are taken out first, so this test reads the tree as it was
const NBSRC = require("./test_fixtures/geo_vol_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8"));   // GEOVOL (2026-12-25): its stages are taken out first, so this test reads the tree as it was
const FIX = require("./test_fixtures/measure_up_out.js");
const OLDHTML = FIX.out(HTML), OLDNB = FIX.nb(NBSRC);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 700) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
// Ellis's built-in deck and its backs, read from the code
const EL = (() => { const m = /"Measurements":(\[[^\]]*\])/.exec(HTML); return m ? JSON.parse(m[1]) : []; })();
const DEF = (n) => { const m = new RegExp('(?:"' + n + '"|[,{\\n]' + n + '):"([^"]*)"').exec(HTML.slice(HTML.indexOf('"1 foot":"12 inches"') - 5)); return m ? m[1] : null; };
function boot(src, o) {
  o = o || {};
  const block = src.slice(src.indexOf("// STARTER_UNITS_START"), src.indexOf("// STARTER_UNITS_END"));
  const fnSrc = n => { const i = src.indexOf("function " + n + "("); if (i < 0) throw new Error("missing " + n); let d = 0; for (let k = src.indexOf("{", i); k < src.length; k++) { if (src[k] === "{") d++; else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); } } };
  const GATE = ["lidsFor", "lidStamped", "lidDoneSet", "lidDoneIdx", "mastGateChapter", "mastDefKeyOk", "mastFullBank", "mastBankEligible", "haKeyOk", "haKey", "haKeys"].map(fnSrc).join("\n");
  const cm = src.indexOf("const MAST_COLOR_MAP={"), CMAP = src.slice(cm, src.indexOf("};", cm) + 2);
  const G = { writes: [], masteryData: o.md || {}, currData: { subjects: {}, done: {} }, unitStudies: {}, content: { innerHTML: "" }, bank: o.bank || {}, dry: !!o.dry };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p || "", v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); return Promise.resolve(); }, transaction() { return Promise.resolve({ committed: false }); } }; } };
  const w = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData, notebookSettings={}; let unitStudies=G.unitStudies;
    ${o.howe === false ? "const HA_IS_HOWE=false;" : ""}
    function momHere(){ return true; } function _dryRun(){ return G.dry; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function renderUnits(){} function openUnit(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function ldPin(){ return null; } function subjName(k,s){ return s; } function confirm(){ return true; }
    let masteryKid="kida"; const MAST_BANK_MAP=G.bank; const MAST_VOCAB_DEFS={};
    ${CMAP}
    ${GATE}
    ${block}
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaSpec, uaLocked, uaPlanAttach, uaApplyAttach, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp, suPlan, suPending, _ustStagesWithCards,
      form: () => unitStageForm, meaVis, meaPic, clkVis, clkAsk, clkTime,
      mup: (typeof MUP_STAGES !== "undefined") ? { MUP_STAGES, MUP_SIZES, MUP_GRAPHS, MUP_PLOTS, MUP_CLOCK, mupScale, mupPair, mupCups, mupRect, mupPlot, mupGraph } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const flat = (u) => [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c))));

console.log("\n1. index.html");
const A = "// MEASUREUP_START", B = "// MEASUREUP_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf("// MEASUREPATH_END\n" + A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one MEASUREUP block, right after the path's own block (inside STARTER_UNITS)");
ok(/2026-12-24/.test(blk) && /NOTES_app_blocks\.md § MEASUREUP/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## MEASUREUP/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
ok(HTML.replace(blk, "") === OLDHTML && !/MEASUREUP|MUP_|mupScale/.test(OLDHTML), "the block is the only change to index.html: no other line is edited");
const w = boot(HTML), old = boot(OLDHTML), K = w.mup;
const u = w.STARTER_UNITS.measure_path(), u0 = old.STARTER_UNITS.measure_path(), ck = w.STARTER_UNITS.clock_path(), ck0 = old.STARTER_UNITS.clock_path();

console.log("\n2. The Measure and Graphs Path");
ok(u.id === "measure_path" && u.starter === "measure_path" && u.starterVer === 2 && u0.starterVer === 1 && u.title === u0.title && u.desc.indexOf(u0.desc) === 0 && /Kindergarten/.test(u.desc.slice(u0.desc.length)) && /perimeter, area/.test(u.desc), "the same unit, starterVer 2; its description goes on to say what is new");
ok(J(u.stages.map(s => s.n)) === J([-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) && J(u.stages.filter(s => s.n >= 1 && s.n <= 8)) === J(u0.stages) && !u.stages.some(s => s.n === 0), "two stages below 1 in front (never 0), seven after Stage 8; the eight that were there are unchanged", u.stages.map(s => s.n));
ok(J(u.stages.filter(s => s.n < 1 || s.n > 8).map(s => s.label)) === J(["Heavier & lighter (K)", "Holds more & holds less (K)", "Unit sizes", "Which unit fits", "Changing units", "Perimeter", "Area", "Graphs with a scale", "Line plots"]), "their names; the two early ones end (K)", u.stages.map(s => s.label));
const cards = flat(u), cards0 = flat(u0), mine = cards.filter(c => c.stage < 1 || c.stage > 8).sort((a, b) => a.order - b.order), st = n => mine.filter(c => c.stage === n), pic = c => w.meaPic(c.name);
ok(J(cards.filter(c => c.stage >= 1 && c.stage <= 8)) === J(cards0) && J(u.decks.slice(0, 2).map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J(u0.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])), "every card that was there is the same card: name, back, family, stage and order");
ok(mine.every((c, i) => c.order === cards0.length + 1 + i) && mine.every(c => c.name && c.def && c.family), "the new cards are numbered after the 78 that were there; each has a name, a back and a family");
ok(J([-2, -1, 9, 10, 11, 12, 13, 14, 15].map(n => st(n).length)) === J([10, 10, 18, 13, 17, 11, 14, 10, 10]), "cards per stage: 10, 10 (K) · 18, 13, 17, 11, 14, 10, 10 (113)", [-2, -1, 9, 10, 11, 12, 13, 14, 15].map(n => st(n).length));
ok(new Set(cards.map(c => c.deck + "\u0001" + c.name)).size === cards.length && mine.every(c => !/[.$#\[\]\/]/.test(c.name)) && mine.filter(c => c.deck !== "Measurements").every(c => /\?$/.test(c.name)), "names unique and legal keys; every card of the path's own two decks is a question", mine.filter(c => /[.$#\[\]\/]/.test(c.name)).map(c => c.name));
ok(mine.every(c => String(c.def).length < 24), "every back is short (under the 24 letters where a Pre-K fact strip would read it out)", mine.filter(c => String(c.def).length >= 24).map(c => c.def));
ok(u.decks.length === 3 && J([u.decks[2].key, u.decks[2].mode, u.decks[2].introCap, u.decks[2].groupBy]) === J(["Measurements", "flip", 2, "family"]) && mine.every(c => c.deck === (c.stage === 9 || c.name === "perimeter" || c.name === "area of rectangle" ? "Measurements" : c.stage >= 14 ? "Graphs" : "Measuring")), "a third deck, Measurements (flip): stage 9 and the two rule cards; the rest are Measuring and Graphs cards");
// stage 9 = Ellis's own deck
{ const sizes = st(9).map(c => c.name), inUnit = mine.filter(c => c.deck === "Measurements").map(c => c.name);
  ok(EL.length === 21 && J(inUnit.slice().sort()) === J(EL.filter(n => n !== "area of triangle").sort()) && sizes.length === 18, "the Measurements cards are Ellis's built-in deck, name for name (all but area of triangle, which is past this path)", inUnit);
  ok(mine.filter(c => c.deck === "Measurements").every(c => DEF(c.name) === c.def), "…and back for back: each back is the code's own (1 foot → 12 inches … perimeter → the sum of all sides)", mine.filter(c => c.deck === "Measurements" && DEF(c.name) !== c.def).map(c => [c.name, c.def, DEF(c.name)]));
  ok(mine.find(c => c.name === "perimeter").stage === 12 && mine.find(c => c.name === "area of rectangle").stage === 13, "his perimeter card sits in the Perimeter stage, his area card in the Area stage");
  const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "measure_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
  ok(all.indexOf("Measurements") < 0, "no other starter unit has a Measurements deck"); }
// the backs, worked out here
const size = {}; K.MUP_SIZES.forEach(f => f[1].forEach(r => { size[r[0]] = r; }));
const fmt = n => Number(n).toLocaleString("en-US");
ok(st(-2).filter(c => /^Look at the scale/.test(c.name)).length === 6 && st(-2).filter(c => /^Look at the scale/.test(c.name)).every(c => { const m = /which is (heavier|lighter), the (.+) or the (.+)\?$/.exec(c.name), p = pic(c); if (!m || p[0] !== "scale" || !p[3]) return false;
  const heavy = p[3] === -1 ? m[2] : m[3], light = p[3] === -1 ? m[3] : m[2]; return c.def === "The " + (m[1] === "heavier" ? heavy : light); }), "on the scale: the back is the thing on the side that is down (heavier) or up (lighter)");
ok(st(-1).filter(c => pic(c)[0] === "cups").length === 6 && st(-1).filter(c => pic(c)[0] === "cups").every(c => { const m = /^Which (\w+) holds (more|less|the most|the least)/.exec(c.name), rows = pic(c)[1], v = rows.map(r => r[1] * r[2]); if (!m || new Set(v).size !== v.length) return false;
  const want = /more|most/.test(m[2]) ? Math.max(...v) : Math.min(...v), at = rows[v.indexOf(want)]; return c.def === m[1][0].toUpperCase() + m[1].slice(1) + " " + at[0] && rows.every(r => r === at || (/more|most/.test(m[2]) ? (r[1] < at[1] && r[2] < at[2]) : (r[1] > at[1] && r[2] > at[2]))); }), "holds more: the back names the biggest (or smallest) drawn container, which is both wider and taller (or both smaller)");
ok(st(-2).concat(st(-1)).filter(c => pic(c)[0] === "pair").length === 8 && st(-2).concat(st(-1)).filter(c => pic(c)[0] === "pair").every(c => { const m = /, (an?) (.+) or (an?) (.+)\?$/.exec(c.name); return m && (c.def === m[1][0].toUpperCase() + m[1].slice(1) + " " + m[2] || c.def === m[3][0].toUpperCase() + m[3].slice(1) + " " + m[4]); }), "things we know: the back is one of the two things named");
ok(st(11).every(c => { const m = /^How many ([a-z]+) are in (\d+) ([a-z]+)\?$/.exec(c.name); if (!m) return false; const r = Object.keys(size).map(k => size[k]).find(r => r[2] === m[1] && (k => k === m[3] || k + "s" === m[3] || (k === "foot" && m[3] === "feet"))(r[0].slice(2))); return r && c.def === fmt(+m[2] * r[1]) + " " + m[1]; }), "changing units: the back is the number times the unit size from stage 9", st(11).map(c => c.name + " " + c.def).slice(0, 3));
ok(st(12).filter(c => pic(c)).length === 8 && st(12).filter(c => pic(c)).every(c => { const p = pic(c), m = /(\d+) units long(?: and (\d+) units wide)?/.exec(c.name); return p[0] === "rect" && p[3] === "sides" && +m[1] === p[1] && +(m[2] || m[1]) === p[2] && c.def === (2 * (p[1] + p[2])) + " units"; }), "perimeter: the back is twice (long + wide) of the rectangle drawn");
ok(st(13).filter(c => pic(c)).length === 10 && st(13).filter(c => pic(c)).every(c => { const p = pic(c); return p[0] === "rect" && (p[3] === "grid") === /^Count the squares/.test(c.name) && c.name.indexOf(String(p[1])) > 0 && c.def === (p[1] * p[2]) + " square units"; }), "area: the back is long × wide of the rectangle drawn; counting cards show the squares");
ok(st(12).concat(st(13)).filter(c => !pic(c) && c.deck === "Measuring").every(c => { let m; if ((m = /square has a perimeter of (\d+) units/.exec(c.name))) return c.def === (m[1] / 4) + " units"; if ((m = /perimeter of (\d+) units and is (\d+) units long/.exec(c.name))) return c.def === (m[1] / 2 - m[2]) + " units";
  if ((m = /area of (\d+) square units and is (\d+) units long/.exec(c.name))) return c.def === (m[1] / m[2]) + " units"; return /^(Area|Perimeter)$/.test(c.def); }), "the missing-side cards: the back follows from the numbers in the question");
{ const gAns = (c) => { const m = /^(\w+) graph \((?:each \w+ means|counting by) (\d+)s?\): (.+)\?$/.exec(c.name), G = m && K.MUP_GRAPHS[m[1]]; if (!G || G.scale !== +m[2] || pic(c)[1] !== m[1]) return "wrong graph";
    const R = G.rows, n = l => (R.find(r => r[0] === l) || [])[1], by = R.slice().sort((a, b) => a[1] - b[1]), q = m[3]; let x;
    if (/in all$/.test(q)) return String(R.reduce((s, r) => s + r[1], 0)); if (/most/.test(q)) return by[by.length - 1][0]; if (/fewest/.test(q)) return by[0][0];
    if ((x = /^how many more \w+ did (.+) (?:earn|collect) than (.+)$/.exec(q))) return String(n(x[1]) - n(x[2])); if ((x = /^how many \w+ did (.+) (?:earn|collect)$/.exec(q))) return String(n(x[1])); return "?"; };
  ok(st(14).every(c => c.def === gAns(c)), "graphs with a scale: every back matches its graph, counted by its scale", st(14).filter(c => c.def !== gAns(c)).map(c => [c.name, c.def, gAns(c)]));
  ok(Object.keys(K.MUP_GRAPHS).every(g => { const G = K.MUP_GRAPHS[g], ns = G.rows.map(r => r[1]); return G.scale > 1 && new Set(ns).size === ns.length && ns.every(n => n % G.scale === 0 && n / G.scale >= 1 && n / G.scale <= 8); }), "each graph counts by more than 1, every amount lands on a line, no two rows tie");
  const pAns = (c) => { const m = /^(\w+) line plot: (.+)\?$/.exec(c.name), P = m && K.MUP_PLOTS[m[1]]; if (!P || pic(c)[1] !== m[1]) return "wrong plot"; const cn = P.counts, at = v => cn[v - P.lo], q = m[2]; let x, top = Math.max(...cn);
    if (/measured in all$/.test(q)) return String(cn.reduce((s, v) => s + v, 0)); if (/has the most/.test(q)) return (P.lo + cn.indexOf(top)) + " inches";
    if ((x = /(?:longer|taller) than (\d+) inches/.exec(q))) return String(cn.slice(+x[1] - P.lo + 1).reduce((s, v) => s + v, 0)); if ((x = /are (\d+) inches/.exec(q))) return String(at(+x[1]));
    if (/longest|tallest/.test(q)) { let l = P.hi; while (!at(l)) l--; return l + " inches"; } return "?"; };
  ok(st(15).every(c => c.def === pAns(c)), "line plots: every back is counted from the X marks", st(15).filter(c => c.def !== pAns(c)).map(c => [c.name, c.def, pAns(c)]));
  ok(Object.keys(K.MUP_PLOTS).every(g => { const P = K.MUP_PLOTS[g], top = Math.max(...P.counts); return P.counts.length === P.hi - P.lo + 1 && P.counts.filter(v => v === top).length === 1 && top <= 6; }), "each line plot has one tallest stack, and it fits the picture"); }
ok(Object.keys(old.STARTER_UNITS).every(k => { if (k === "measure_path" || k === "clock_path") return true; try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(Object.keys(old.STARTER_UNITS)) === J(Object.keys(w.STARTER_UNITS)), "every other starter unit and the Add card's order are unchanged");
ok(w.STARTER_HOWTO.Measurements && w.STARTER_HOWTO.Measurements.main.length <= 240 && w.STARTER_HOWTO.Measurements.kid.length <= 240 && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "a How-to for the Measurements deck; every other How-to is unchanged");

console.log("\n3. The Clock Path");
{ const c1 = flat(ck), c0 = flat(ck0), mineC = c1.filter(c => c.stage === 8);
  ok(ck.starterVer === 2 && ck0.starterVer === 1 && J(ck.stages.slice(0, 7)) === J(ck0.stages) && J(ck.stages[7]) === J({ n: 8, label: "How much time passes", weeklyFrom: 0 }) && ck.desc.indexOf(ck0.desc) === 0, "the same unit, starterVer 2: Stage 8, How much time passes, after the seven");
  ok(J(c1.filter(c => c.stage <= 7)) === J(c0) && mineC.length === 15 && mineC.every((c, i) => c.order === c0.length + 1 + i && c.deck === "Clock") && ck.decks.length === 1, "every card that was there is the same; 15 new Clock cards numbered after the 90");
  const mins = t => { const m = /^(\d+):(\d\d)$/.exec(t); return (+m[1] % 12) * 60 + +m[2]; }, say = x => { const h = Math.floor(x / 60), m = x % 60; return (h ? h + (h === 1 ? " hour" : " hours") : "") + (h && m ? " " : "") + (m ? m + " minutes" : ""); };
  const tm = x => { const v = ((x % 720) + 720) % 720; return (Math.floor(v / 60) || 12) + ":" + String(v % 60).padStart(2, "0"); }, dur = s => { const m = /^(?:(\d+) hours? ?)?(?:(\d+) minutes)?$/.exec(s); return (+(m[1] || 0)) * 60 + +(m[2] || 0); };
  ok(mineC.every(c => { let m; if ((m = /^How much time passes from (\d+:\d\d) to (\d+:\d\d)\?$/.exec(c.name))) return mins(m[2]) !== mins(m[1]) && c.def === say((mins(m[2]) - mins(m[1]) + 720) % 720);
    if ((m = /^What time is it (.+) after (\d+:\d\d)\?$/.exec(c.name))) return c.def === tm(mins(m[2]) + dur(m[1])); if ((m = /^What time was it (.+) before (\d+:\d\d)\?$/.exec(c.name))) return c.def === tm(mins(m[2]) - dur(m[1])); return false; }), "every back is worked out from the two times (how long from one to the other; the time so long after or before)", mineC.map(c => c.name + " → " + c.def).slice(0, 4));
  ok(new Set(c1.map(c => c.name)).size === c1.length && mineC.every(c => !/[.$#\[\]\/]/.test(c.name) && String(c.def).length < 24 && w.clkTime(c.name) === null && w.clkAsk(c.name) === ""), "names unique and legal keys, short backs; none is named by a time, so the front prints the question");
  ok(mineC.every(c => { const v = w.clkVis(c.name), t = /(\d+):(\d\d)/.exec(c.name); return /<svg /.test(v) && v === w.clkVis(t[0]) && (!/^\d+:\d\d$/.test(c.def) || v !== w.clkVis(c.def)); }), "the clock on the front shows the time the question starts from, never the answer"); }

console.log("\n4. The front never shows the answer");
ok(mine.every(c => { const v = w.meaVis(c.name); return pic(c) ? (/<svg /.test(v) && v.indexOf("NaN") < 0 && v.indexOf("undefined") < 0) : v === ""; }) && w.meaVis("Red") === "" && w.meaVis(null) === "" && w.meaPic("3:30") === null, "every card with a picture draws it; a card without one, and any other card, draws nothing");
ok(cards0.every(c => w.meaVis(c.name) === old.meaVis(c.name) && J(w.meaPic(c.name)) === J(old.meaPic(c.name))), "the path's own 78 cards draw exactly as before");
ok(mine.filter(c => pic(c) && pic(c)[0] === "scale").every(c => text(w.meaVis(c.name)).replace(/[^A-Za-z ]/g, "").replace(/\s+/g, " ").trim() === "A B") && mine.filter(c => pic(c) && pic(c)[0] === "cups").every(c => J(text(w.meaVis(c.name)).split(" ")) === J(pic(c)[1].map(r => r[0]))), "a scale and a shelf of containers carry only the letters A, B (C)");
ok(mine.filter(c => pic(c) && pic(c)[0] === "rect").every(c => { const p = pic(c), t = text(w.meaVis(c.name)); return p[3] === "grid" ? t === "" : t === p[1] + " " + p[2]; }), "a rectangle shows its squares (no numbers) or its two side lengths — never its perimeter or area");
ok(st(14).every(c => { const G = K.MUP_GRAPHS[pic(c)[1]], t = text(w.meaVis(c.name)).replace(G.title, ""), tot = G.rows.reduce((s, r) => s + r[1], 0); return G.rows.every(r => t.indexOf(r[0]) >= 0) && (G.kind === "pic" ? (/Each picture means 2\./.test(t) && !/\d\d/.test(t) && (w.meaVis(c.name).match(/⭐/g) || []).length === tot / G.scale) : (t.indexOf(String(tot)) < 0 && /\b0 5 10 15 20 25 30 35 40\b|40 35 30 25 20 15 10 5 0|0\b.*\b40/.test(t))); }), "a scaled graph: its title, its rows and its scale — one picture for every 2, side numbers by 5s, no total");
ok(st(15).every(c => { const P = K.MUP_PLOTS[pic(c)[1]], v = w.meaVis(c.name), tot = P.counts.reduce((s, x) => s + x, 0), nums = text(v).split(" ").filter(x => /^\d+$/.test(x)); return (v.match(/<path /g) || []).length === tot && J(nums) === J(Array.from({ length: P.hi - P.lo + 1 }, (_, i) => String(P.lo + i))); }), "a line plot: one X for each thing, the number line's own numbers, no count written");
ok(K.mupPlot("T", "inches", 2, 6, [1, 2, 3, 1, 1], 250, true).indexOf("<path ") < 0 && K.mupGraph("bar", "T", [["A", 10, "#abc"]], 5, 260, true).indexOf('fill="#abc"') < 0 && K.mupGraph("pic", "T", [["A", 4, "x"]], 2, 300, true).indexOf(">x<") < 0, "a blank plot or graph (the notebook's) has no X, bar or picture in it");

console.log("\n5. A new kid joins, and moves up");
{ const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/measure_path\/(kidStage|enrolled)\/kid[ab])$/;
  const x = boot(HTML), ux = x.STARTER_UNITS.measure_path(); x.G.unitStudies.measure_path = ux; const md = x.G.masteryData;
  x.unitStageFormOpen("measure_path", "kida"); x.unitStageFormSet("stage", "-2"); x.unitStageEnroll();
  const it = () => (md.kida || []).filter(i => i.subject === "Measuring");
  ok(J(it().map(i => i.prompt)) === J(st(-2).slice(0, 2).map(c => c.name)) && it().every(i => i.status === "introduction" && i.answer) && ux.kidStage.kida.stage === -2 && x.G.writes.length > 0 && x.G.writes.every(z => WR.test(z[1])), "Kindergarten, stage −2: the first two scale cards start learning, each with its back; targeted writes only", [it().map(i => i.prompt), x.G.writes.map(z => z[1]).filter(p => !WR.test(p))]);
  const walk = [];
  for (let k = 0; k < 2; k++) { const s = x.unitStageStatus(ux, "kida"); walk.push([s.stage, s.next && s.next.n, s.total]); md.kida.forEach(i => { i.status = "active"; }); x.unitStageMoveUp("measure_path", "kida"); md.kida.forEach(i => { i.status = "active"; }); }
  ok(J(walk) === J([[-2, -1, 10], [-1, 1, 10]]) && ux.kidStage.kida.stage === 1 && it().some(i => i.prompt === "Which pencil is longer, A or B?"), "➡ goes −2 → −1 → Stage 1 · Longer & shorter, by stage number", [walk, ux.kidStage.kida]);
  x.G.writes.length = 0;
  x.unitStageFormOpen("measure_path", "kidb"); x.unitStageFormSet("stage", "9"); x.unitStageEnroll();
  const mb = (md.kidb || []);
  ok(J(mb.map(i => i.subject + ":" + i.prompt + ":" + i.answer)) === J(["Measurements:1 foot:12 inches", "Measurements:1 yard:3 feet"]) && (md.kidb_settings.cat_modes || {}).Measurements === "flip" && J((md.kidb_settings.cat_instructions || {}).Measurements) === J(x.STARTER_HOWTO.Measurements.main) && x.G.writes.every(z => WR.test(z[1])), "3rd grade, stage 9: 1 foot and 1 yard start learning as flip cards with their backs and the How-to; targeted writes only", mb.map(i => i.subject + ":" + i.prompt + ":" + i.answer));
  md.kidb.forEach(i => { i.status = "active"; }); for (let k = 0; k < 40 && ux.kidStage.kidb.stage < 12; k++) { x.unitStageMoveUp("measure_path", "kidb"); md.kidb.forEach(i => { i.status = "active"; }); }
  ok(ux.kidStage.kidb.stage === 12 && mb.length && (md.kidb || []).some(i => i.subject === "Measurements" && i.prompt === "perimeter") && (md.kidb || []).some(i => i.subject === "Measuring" && /^What is the perimeter/.test(i.prompt)), "…and ➡ on to Stage 12 · Perimeter brings the rule card (Measurements) and the rectangle cards (Measuring) together", ux.kidStage.kidb);
}

console.log("\n6. A family that already has the paths");
{ const o = boot(HTML), copy = JSON.parse(J(u0)); copy.kidStage = { lucy: { stage: 3, knows: "", subject: "", map: "", ts: 5 } }; copy.enrolled = { lucy: true };
  o.G.unitStudies.measure_path = copy;
  const three = cards0.filter(c => c.stage <= 3);
  o.G.masteryData.lucy = three.map((c, i) => ({ id: "luc_" + i, subject: c.deck, prompt: c.name, answer: c.def, status: i < three.length - 2 ? "active" : "introduction" }));
  o.G.masteryData.lucy_custom_items = three.map(c => ({ cat: c.deck, name: c.name }));
  const before = J(o.unitStageStatus(copy, "lucy")), md0 = J(o.G.masteryData), pend = o.suPending(copy);
  ok(pend && pend.cards === 113 && pend.stages === 9, "the unit's card shows ＋ Add the new stages: 113 cards, 9 stages", pend);
  const P = o.suPlan("measure_path", 1);
  ok(P.ok && P.writes.every(x => /^unitStudies\/measure_path\//.test(x.path)) && !P.writes.some(x => /kidStage|enrolled|mastery/.test(x.path)), "Mom's tap writes the unit's record only — nothing under mastery/, no kid's stage", P.writes.map(x => x.path).filter(p => !/cards\//.test(p)));
  ok(P.sum.kids.length === 1 && J(P.sum.kids[0].added) === "{}" && P.sum.kids[0].stage === 3, "Lucy (on Stage 3) is given none of them", P.sum.kids);
  P.writes.forEach(x => { const ks = x.path.split("/").slice(2); let t = copy; ks.slice(0, -1).forEach(k => { if (t[k] == null) t[k] = /^\d+$/.test(ks[ks.indexOf(k) + 1]) ? [] : {}; t = t[k]; }); t[ks[ks.length - 1]] = x.value; });
  ok(J(o.unitStageStatus(copy, "lucy")) === before && J(copy.kidStage.lucy) === J({ stage: 3, knows: "", subject: "", map: "", ts: 5 }) && J(o.G.masteryData) === md0 && o.unitStageStatus(copy, "lucy").next.n === 4, "after the tap she is on Stage 3 with the same cards and the same count, and ➡ still goes to Stage 4");
  ok(o.suPending(copy) === null && J(o._ustStagesWithCards(copy).map(s => s.n)) === J(u.stages.map(s => s.n)) && J(flat(copy).filter(c => c.stage >= 1 && c.stage <= 8)) === J(cards0), "the copy is current: all 17 stages, lowest first, and the 78 cards it had are untouched", o.suPending(copy));
  const copyC = JSON.parse(J(ck0)); copyC.kidStage = { lucy: { stage: 7, knows: "", subject: "", map: "", ts: 5 } }; copyC.enrolled = { lucy: true }; o.G.unitStudies.clock_path = copyC;
  const PC = o.suPlan("clock_path", 1);
  ok(J(o.suPending(copyC)) === J({ cards: 15, stages: 1, settings: 0 }) && PC.ok && PC.writes.length === 17 && PC.writes.every(x => /^unitStudies\/clock_path\/(decks\/0\/cards\/\d+|stages\/7|starterVer)$/.test(x.path)), "the Clock Path the same: 15 cards, 1 stage, the version (17 writes), the record only", PC.writes.map(x => x.path).filter(p => !/cards\//.test(p)));
}

console.log("\n7. Ellis's hook-up");
{ const mk = (names, nOn, nLearn) => names.slice(0, nOn + nLearn).map((n, i) => ({ id: "el_" + i, subject: "Measurements", type: "measurements", prompt: n, answer: DEF(n), status: i < nOn ? "active" : "introduction", tier: i < nOn ? "weekly" : "daily", review_mode: "flip" }));
  const world = (o) => { const x = boot(HTML, Object.assign({ bank: { ellis: { Measurements: EL.slice(), "Math Facts": ["7×8"] }, kida: {} }, md: { ellis: mk(EL, 19, 2).concat([{ id: "el_m", subject: "Math Facts", prompt: "7×8", status: "active" }]), ellis_custom_items: [], ellis_settings: { cat_modes: { Measurements: "flip" }, definitions: {} }, kida: [], kida_custom_items: [], kida_settings: {} } }, o || {}));
    x.G.unitStudies.measure_path = x.STARTER_UNITS.measure_path(); return x; };
  const x = world(), U = x.G.unitStudies.measure_path, before = J(x.G.masteryData), P = x.uaPlanAttach("measure_path", "ellis", 111);
  ok(J(Object.keys(x.UA_ATTACH.measure_path)) === J(["ellis"]) && J(Object.keys(old.UA_ATTACH)) === J(Object.keys(x.UA_ATTACH).filter(k => k !== "measure_path")) && x.uaLocked(U, "ellis") && !x.uaLocked(U, "kida") && !x.uaLocked(U, "lucy"), "one new hook-up row, Ellis's; he joins by the hook-up, every other kid the plain way");
  ok(P.ok && P.sum.stage === 9 && P.sum.label === "Unit sizes" && J(P.sum.decks) === J(["Measurements"]) && P.sum.total === 18 && P.sum.liveKept === 18 && P.sum.onLadder === 18 && P.sum.later === 2 && J(P.sum.stray) === J(["Measurements · area of triangle"]) && !P.sum.backDiffers.length, "the plan is OK at Stage 9 · Unit sizes: his 18 size cards kept, perimeter and area counted for later, area of triangle left as it is, no back differs", P.why || P.sum);
  ok(P.writes.length === 2 && P.writes[0].path === "unitStudies/measure_path/enrolled/ellis" && P.writes[0].value === true && P.writes[1].path === "unitStudies/measure_path/kidStage/ellis" && J(P.writes[1].value) === J({ stage: 9, subject: "", knows: "", map: "", ts: 111, via: "attach" }), "writes: enrolled and kidStage — nothing else (no card, no list word, no back, no setting)", P.writes);
  ok(J(x.G.masteryData) === before && !x.G.writes.length, "planning changed nothing in memory");
  ok(x.uaApplyAttach(P) === true && x.G.writes.length === 1 && x.G.writes[0][0] === "update" && x.G.writes[0][1] === "" && J(Object.keys(x.G.writes[0][2])) === J(P.writes.map(z => z.path)) && J(x.G.masteryData.ellis) === JSON.stringify(JSON.parse(before).ellis), "Yes → one multi-path update of those two paths; every card of his is byte-identical");
  { const d = world({ dry: true }), PD = d.uaPlanAttach("measure_path", "ellis", 1); ok(d.uaApplyAttach(PD) !== true && !d.G.writes.length, "in ?dryrun=1 nothing is written"); }
  { const f = world({ howe: false }); ok(f.uaSpec(f.G.unitStudies.measure_path, "ellis") === null && !f.uaLocked(f.G.unitStudies.measure_path, "ellis"), "in another family the row is not read: a kid of that name joins the plain way"); }
  { const e = world(); e.G.unitStudies.measure_path = JSON.parse(J(u0)); const PE = e.uaPlanAttach("measure_path", "ellis", 1); ok(!PE.ok && /Add the new stages/.test(PE.why) && !PE.writes.length, "a copy of the unit from before this change: the plan says to tap ＋ Add the new stages first, and writes nothing", PE.why); }
}

console.log("\n8. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MEASUREUP_START"), END = "  // NB_MEASUREUP_END\n", e = NBSRC.indexOf(END), nblk = NBSRC.slice(a, e);
  ok(a > 0 && e > a && once(NBSRC, "// NB_MEASUREUP_START") && NBSRC.indexOf("  // NB_MEASUREPATH_END\n  // NB_MEASUREUP_START") > 0 && /2026-12-24/.test(nblk) && !FB.test(nblk), "notebooks.js: one NB_MEASUREUP block right after the page's own, dated, writes nothing");
  ok(NBSRC.slice(0, a) + NBSRC.slice(e + END.length) === OLDNB, "the block is the only change to notebooks.js: no other line is edited");
  const draw = (s) => { const i = s.indexOf("// MEAUPDRAW_START"), j = s.indexOf("// MEAUPDRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// MEAUPDRAW_START") && once(NBSRC, "// MEAUPDRAW_START"), "the drawings (scale, pair, containers, rectangle, line plot, scaled graph) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay/.test(nblk), "the block keeps clear of the words older notebook tests look for");
  const NB = load(NBSRC), OLD = load(OLDNB);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h) => { const i = h.indexOf('<div class="page-label">Measure and Graphs'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const boxes = (pg) => pg.split('<div class="mea-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  const clock = flat(ck);
  const C = (deck, p, s) => ({ subject: deck, prompt: p, status: s || "introduction" });
  const of = (ns, learn) => mine.filter(c => ns.indexOf(c.stage) >= 0).map(c => C(c.deck, c.name, c.stage === learn ? "introduction" : "active"));
  const L34 = { kidName: "Avery", grade: "4th grade", notebookType: "lib34" };
  const pk = (items, wk) => page(NB.generate("julian", ctx("julian", items, {}, wk)).student), lb = (items, wk) => page(NB.generate("zed", ctx("zed", items, L34, wk)).student);
  const WEEKS = ["week14", "week15", "week16", "week17", "week18", "week19", "week20", "week21"];
  // which new kind a printed box is, read back off its words
  const kindOf = (b) => /Clock drill/.test(b) ? "ela" : /line plot/.test(b) ? "plt" : /Each picture means \d|side counts by|circle for every/.test(b) ? "scl" : /perimeter/i.test(b) ? "per" : /area|covers this many squares/.test(b) ? "are" : /finish each table|smaller unit/.test(b) ? "chg" : /unit that fits|measure with each unit/.test(b) ? "unt" : /how many are in one|missing unit/.test(b) ? "siz" : /HOLDS (MORE|LESS)/.test(b) ? "cap" : /HEAVIER|LIGHTER/.test(b) ? "hvy" : "?";
  const NEW = [[-2, "hvy"], [-1, "cap"], [9, "siz"], [10, "unt"], [11, "chg"], [12, "per"], [13, "are"], [14, "scl"], [15, "plt"]];
  ok(NEW.every(([n, k]) => WEEKS.every(wk => { const bx = boxes(lb(of([n], n), wk)); return bx.length >= 2 && bx.length <= 3 && bx.every(b => kindOf(b) === k); })), "a kid with one new stage's cards: a page of that one kind, eight weeks running — never another kind", NEW.map(([n, k]) => [k, boxes(lb(of([n], n), "week16")).map(kindOf)]));
  ok(NEW.every(([n, k], i) => WEEKS.every(wk => { const upto = NEW.slice(0, i + 1).map(x => x[0]), bx = boxes(lb(of(upto, n), wk)), allowed = NEW.slice(0, i + 1).map(x => x[1]); return bx.length === 3 && kindOf(bx[0]) === k && bx.every(b => allowed.indexOf(kindOf(b)) >= 0); })), "stage by stage: three boxes, the kind being learned first, never a kind from a later stage");
  ok(WEEKS.every(wk => { const bx = boxes(pk(of([-2], -2), wk)); return bx.length === 3 && bx.every(b => kindOf(b) === "hvy") && bx.some(b => /hold two real things/.test(b)); }) && WEEKS.every(wk => boxes(pk(of([-2, -1], -1), wk)).some(b => /pour water/.test(b) || kindOf(b) === "cap")), "Pre-K / K notebook, just joined: look at the scale, circle the pair, and hold two real things; then holds more and less");
  // never past the cards inside a kind
  { const two = [C("Measurements", "1 foot"), C("Measurements", "1 yard")], t = WEEKS.map(wk => boxes(lb(two, wk)).join(" ")).join(" ");
    ok(/1 foot =/.test(t) && /1 yard =/.test(t) && !/1 (mile|meter|kilometer|cup|pint|quart|gallon|liter|pound|ton|kilogram|minute|hour|day|week|year) =/.test(t), "unit sizes: only the sizes the child holds a card for (1 foot and 1 yard, nothing else)");
    const len = st(10).filter(c => c.family === "How long").map(c => C(c.deck, c.name)), tl = WEEKS.map(wk => boxes(lb(len, wk)).join(" ")).join(" ");
    ok(/inches|feet|miles|meters/i.test(tl) && !/gallons|cups|liters|ounces|pounds|tons|grams/i.test(tl), "which unit fits: with only the How long cards, only units of length are asked");
    const grid = st(13).filter(c => /^Count the squares/.test(c.name)).map(c => C(c.deck, c.name)), tg = WEEKS.map(wk => boxes(lb(grid, wk)).join(" ")).join(" ");
    ok(/count the squares/.test(tg) && !/length × width/.test(tg), "area: with only the counting cards, no length × width box yet");
    const picG = st(14).filter(c => /each star means/.test(c.name)).map(c => C(c.deck, c.name)), tp = WEEKS.map(wk => boxes(lb(picG, wk)).join(" ")).join(" ");
    ok(/Each picture means 2|circle for every 2/.test(tp) && !/side counts by/.test(tp), "graphs with a scale: with only the picture-graph cards, no bar graph by 5s yet");
    const hrs = clock.filter(c => c.family === "Whole hours").map(c => C("Clock", c.name)), th = WEEKS.map(wk => lb(hrs, wk)).join(" ");
    ok(boxes(lb(hrs, "week16")).every(b => kindOf(b) === "ela") && /hours/.test(text(th)) && !/minutes/.test(text(th)) && !/later:/.test(th), "elapsed time: with only the whole-hours cards, only whole hours are asked (no minutes, no what-time-will-it-be)");
    const allC = clock.filter(c => c.stage === 8).map(c => C("Clock", c.name, "active")), ta = WEEKS.map(wk => text(lb(allC, wk))).join(" ");
    ok(/hours/.test(ta) && /minutes/.test(ta) && /later:/.test(ta) && boxes(lb(allC, "week16")).every(b => /^🕐 From my Clock drill — /.test(b)), "…and with every stage 8 card: hours, minutes, and what time it will be, each box marked From my Clock drill"); }
  ok(WEEKS.every(wk => { const pg = lb(clock.filter(c => c.stage === 8).map(c => C("Clock", c.name)), wk); return pg.indexOf("<svg") > 0 && !/NaN|undefined/.test(pg); }) && NEW.every(([n]) => WEEKS.every(wk => !/NaN|undefined|null/.test(text(lb(of([n], 0), wk))))), "no box prints NaN, undefined or null, any week");
  ok(lb([C("Math Facts", "1 foot", "active"), C("Clock", "What time is one hour later than 3:00?", "active"), C("Measurements", "area of triangle", "active"), C("Measuring", "Which is measured in square units, area or perimeter?", "active")]) === "", "a look-alike in another deck, an older Clock card, or a card with no kind the page knows: no page");
  { const x = NB.generate("zed", ctx("zed", [C("Measuring", "Would you measure a <b>pencil</b> in inches or miles?")], L34)).student; ok(x.indexOf("<b>pencil</b>") < 0 && boxes(page(x)).length >= 2, "a card's own words never reach the page (only its kind does)"); }
  // the answers are in the grown-up's guide, not on the child's page
  { const g = NB.generate("zed", ctx("zed", of([11, 12, 13], 13), L34)), line = (/Measure and graphs — only the kinds[^<]*/.exec(g.parent) || [""])[0];
    ok(/Answers, box by box: \(1\) .+; \(2\) .+; \(3\) .+\.$/.test(line), "the library notebook's parent guide has the answers, box by box", line); }
  // every page that printed before prints the same
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Calendar", prompt: "What day comes after Sunday?", status: "introduction" }];
  const was = (n, learn) => cards0.filter(c => c.stage <= n).map(c => C(c.deck, c.name, c.stage === learn ? "introduction" : "active")).concat(clock.filter(c => c.stage <= 7).map(c => C("Clock", c.name, "active")));
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", L34], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  const same = (items, wk) => kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, items, ex, wk)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, items, ex, wk)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); });
  ok(same(other) && same([]), "with none of the new cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2, 3–4 and 7–8) builds exactly as before");
  ok([1, 3, 5, 6, 8].every(n => ["week15", "week16", "week17", "week18"].every(wk => same(other.concat(was(n, n)), wk))), "…and so does a kid on the path's own eight stages and the Clock Path's seven: the same boxes, the same numbers, week by week");
  ok(["ellis", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, of([9, 12, 13], 13))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "Ellis's and Lincoln's own notebooks have no Measure and graphs page (not built for them), with these cards too");
}

console.log("\n9. The fixture");
ok(!/MEASUREUP|MUP_|mupScale|NB_MEASUREUP|mupNb/.test(OLDHTML + OLDNB) && OLDHTML.length < HTML.length && OLDNB.length < NBSRC.length && FIX.out(OLDHTML) === OLDHTML && FIX.nb(OLDNB) === OLDNB, "test_fixtures/measure_up_out.js takes MEASUREUP out of both files; a tree without it is returned as it is");
{ const files = require(path.join(__dirname, "test_fixtures", "control_chain.js")).files();
  ok(files.indexOf("measure_up_out.js") >= 0 && files.indexOf("measure_up_out.js") < files.indexOf("measure_path_out.js") && files.indexOf("measure_up_out.js") < files.indexOf("clock_path_out.js"), "control_chain.js finds it, and takes it out before the two paths it adds to"); }
ok(old.STARTER_UNITS.measure_path().starterVer === 1 && old.STARTER_UNITS.clock_path().starterVer === 1 && !old.UA_ATTACH.measure_path && !old.mup, "the tree without it: both paths at version 1, no hook-up row");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

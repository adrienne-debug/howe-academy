// 📏 MEASUREPATH — the Measure and Graphs Path: measuring length and reading graphs as a unit with a drill (1st–2nd grade), and
// the notebooks' weekly Measure and graphs page printing only the kinds of question that drill has reached. Andrew 2026-12-22, on
// the list of what a new 1st–2nd grade family is missing ("Build four new units: Bigger Adding and Subtracting, Measure and
// Graphs, Science starters, and Story Words" — "go on all"); his rule 2026-12-18: everything a kid learns in the notebook comes
// from a unit that is on and feeds the drill. Made-up cards only. Run: node test_measure_path.js
//   1. index.html: one MEASUREPATH block, dated; 8 stages; two flip decks; every back worked out again here from the picture
//   2. the front of a card never shows its answer
//   3. a new kid joins at stage 1 (longer & shorter) and at stage 6 (tally marks); targeted writes only
//   4. the drill card: two lines (the picture, the answer-card line)
//   5. the notebooks: Pre-K / K, Lucy's and the library's Measure and graphs page — only the kinds of card the child has, the
//      kinds being learned first; a kid with no such cards prints exactly as before; the drawings are the same text in both files
//   6. the fixture: test_fixtures/measure_path_out.js takes MEASUREPATH out of index.html (control_chain.js finds it)
const fs = require("fs"), path = require("path");
const HTML = require("./test_fixtures/la_first_out.js").out(require("./test_fixtures/story_words_out.js").out(require("./test_fixtures/measure_up_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"))));   // 📐 MEASUREUP (2026-12-24: more stages on this path, its own test_measure_up.js) comes out before everything ·   // 📝 LAFIRST (a later path: it added Sentences and Words to the answer-card line) comes out first · 📖 STORYWORDS (later still, the same line) before it
// 🧒 YOUNGPAGE (2026-12-24, test_young_page.js): the 1st–2nd library pages sized for a 6 to 7 year old (bigger type, short directions, double lines) are taken out of notebooks.js first
const NBSRC = require("./test_fixtures/measure_up_out.js").nb(require("./test_fixtures/young_page_out.js").nb(fs.readFileSync(path.join(__dirname, "notebooks.js"), "utf8")));   // 📐 NB_MEASUREUP (2026-12-24, the new kinds of box); it uses this page's helpers and the clock face) comes out first
const OLDHTML = require("./test_fixtures/measure_path_out.js").out(HTML);
let pass = 0, fail = 0;
function ok(c, name, d) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name + (d !== undefined ? "  → " + (typeof d === "string" ? d : JSON.stringify(d)).slice(0, 600) : "")); } }
const J = (o) => JSON.stringify(o), once = (s, a) => s.split(a).length === 2;
const FB = /db\.ref|firebase|\.set\(|\.update\(|\.remove\(|\.transaction\(|localStorage|HA_LS/i;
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
    return { STARTER_UNITS, STARTER_HOWTO, UA_ATTACH, uaLocked, unitStageFormOpen, unitStageFormSet, unitStageEnroll,
      mea: (typeof meaVis==="function") ? { meaVis, meaPic, MEA_STAGES, MEA_GRAPHS, meaBars, meaBlocks, meaRuler, meaTally, meaGraph } : null };`)(G, db);
  w.G = G; return w;
}
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

console.log("\n1. index.html");
const A = "// MEASUREPATH_START", B = "// MEASUREPATH_END\n";
const blk = HTML.slice(HTML.indexOf(A), HTML.indexOf(B) + B.length);
ok(once(HTML, A) && once(HTML, B) && HTML.indexOf(A) > HTML.indexOf("// STARTER_UNITS_START") && HTML.indexOf(B) < HTML.indexOf("// STARTER_UNITS_END"), "one MEASUREPATH block, inside STARTER_UNITS");
ok(/2026-12-22/.test(blk) && /NOTES_app_blocks\.md § MEASUREPATH/.test(blk) && !FB.test(blk) && HTML.indexOf("\u{1F500}") < 0, "dated, with the notes pointer; no Firebase in the block; no 🔀");
ok(/## MEASUREPATH/.test(fs.readFileSync(path.join(__dirname, "NOTES_app_blocks.md"), "utf8")), "NOTES_app_blocks.md has its section");
const w = boot(HTML), u = w.STARTER_UNITS.measure_path && w.STARTER_UNITS.measure_path(), K = w.mea;
ok(u && u.id === "measure_path" && u.starter === "measure_path" && u.starterVer === 1 && u.nbInsert === false && u.title === "Measure and Graphs Path", "a new starter path: measure_path, starterVer 1");
ok(J(u.stages.map(s => s.label)) === J(["Longer & shorter", "Measuring with blocks", "Inches", "Centimeters", "How much longer", "Tally marks", "Picture graphs", "Bar graphs"]) && J(u.stages.map(s => s.n)) === J([1, 2, 3, 4, 5, 6, 7, 8]), "8 stages, easiest first", u.stages.map(s => s.label));
ok(u.decks.length === 2 && J(u.decks.map(d => [d.key, d.mode, d.introCap, d.groupBy])) === J([["Measuring", "flip", 2, "family"], ["Graphs", "flip", 2, "family"]]), "two decks: Measuring and Graphs (flip), two new cards at a time");
const cards = [].concat(...u.decks.map(d => d.cards.map(c => Object.assign({ deck: d.key }, c)))).sort((a, b) => a.order - b.order);
const st = n => cards.filter(c => c.stage === n), pic = c => K.meaPic(c.name);
ok(cards.every(c => c.name && c.def && c.family && c.stage >= 1 && c.stage <= 8) && cards.every((c, i) => c.order === i + 1 && (!i || c.stage >= cards[i - 1].stage)), "every card has a name, a back, a family and a stage; in stage order");
ok(cards.every(c => (c.stage <= 5) === (c.deck === "Measuring")), "stages 1–5 are the Measuring deck, 6–8 the Graphs deck");
ok(new Set(cards.map(c => c.name)).size === cards.length && cards.every(c => !/[.$#\[\]\/]/.test(c.name) && /\?$/.test(c.name)), "names unique, legal keys, each a question", cards.filter(c => /[.$#\[\]\/]/.test(c.name)).map(c => c.name));
ok(J([1, 2, 3, 4, 5, 6, 7, 8].map(n => st(n).length)) === J([10, 8, 10, 10, 8, 12, 10, 10]), "cards per stage: 10, 8, 10, 10, 8, 12, 10, 10 (78)", [1, 2, 3, 4, 5, 6, 7, 8].map(n => st(n).length));
ok(cards.every(c => String(c.def).length < 24), "every back is short (under the 24 letters where a Pre-K fact strip would read it out)", cards.filter(c => String(c.def).length >= 24).map(c => c.def));
ok(cards.every(c => { const p = pic(c); return Array.isArray(p) && ["bars", "blocks", "ruler", "tally", "graph"].indexOf(p[0]) >= 0; }), "every card has a picture");
// the backs, worked out here from each card's own picture
ok(st(1).every(c => { const m = /^Which (\w+) is (?:the )?(longer|shorter|taller|longest|shortest)/.exec(c.name), rows = pic(c)[1], ns = rows.map(r => r[1]); if (!m || new Set(ns).size !== ns.length) return false;
  const want = /longer|taller|longest/.test(m[2]) ? Math.max(...ns) : Math.min(...ns); return c.def === m[1][0].toUpperCase() + m[1].slice(1) + " " + rows[ns.indexOf(want)][0] && (rows.length === 3) === /A, B or C\?$/.test(c.name) && !!pic(c)[2] === /taller|tower|tree|flower/.test(c.name); }), "longer & shorter: the back names the bar that really is the longest / shortest; no two bars the same length");
ok(st(2).every(c => pic(c)[0] === "blocks" && c.def === pic(c)[1] + " blocks" && pic(c)[1] >= 2 && pic(c)[1] <= 10), "blocks: the back is how many blocks the thing lies on");
const ruler = (n, unit) => n + (unit === "cm" ? (n === 1 ? " centimeter" : " centimeters") : (n === 1 ? " inch" : " inches"));
ok([[3, "in", /^How many inches long is the /, 8], [4, "cm", /^How many centimeters long is the /, 12]].every(([n, unit, re, max]) => { const cs = st(n).filter(c => re.test(c.name)); return cs.length === 8 && cs.every(c => { const p = pic(c); return p[0] === "ruler" && p[1] === unit && p[2] === max && p[3].length === 1 && p[3][0][1] <= max && c.def === ruler(p[3][0][1], unit); }); }) && cards.some(c => c.def === "1 inch"), "inches and centimeters: the back is where the thing ends on its ruler (1 inch, not 1 inches)");
ok(st(5).every(c => { const m = /^How many (inches|centimeters) (longer|shorter) is (\w+) ([AB]) than \3 ([AB])\?$/.exec(c.name), p = pic(c); if (!m) return false; const a = p[3][0][1], b = p[3][1][1];
  return a > b && (m[2] === "longer" ? m[4] === "A" : m[4] === "B") && p[1] === (m[1] === "inches" ? "in" : "cm") && c.def === ruler(a - b, p[1]); }), "how much longer: the back is the difference between the two things on the ruler; the question names the right one as longer");
ok(st(6).filter(c => /^Count the tally marks: how many /.test(c.name)).length === 10 && st(6).filter(c => /^Count/.test(c.name)).every(c => pic(c)[0] === "tally" && c.def === String(pic(c)[1]) && pic(c)[1] <= 20), "tally marks: ten counting cards, the back is the number of marks drawn");
const gAns = (c) => { const m = /^(\w+) (picture|bar) graph: (.+)\?$/.exec(c.name), G = K.MEA_GRAPHS[m[1]], R = G.rows, n = l => (R.find(r => r[0].toLowerCase() === l.toLowerCase()) || [])[1], by = R.slice().sort((a, b) => a[1] - b[1]), q = m[3];
  if ((m[2] === "picture") !== (G.kind === "pic") || pic(c)[1] !== m[1]) return "wrong graph";
  let x; if (/in all$/.test(q)) return String(R.reduce((s, r) => s + r[1], 0)); if (/most/.test(q)) return by[by.length - 1][0]; if (/fewest/.test(q)) return by[0][0];
  if ((x = /^how many more (\w+)(?: days| did)? than (\w+)/.exec(q))) return String(n(x[1]) - n(x[2])); if ((x = /^how many more books did (\w+) read than (\w+)/.exec(q))) return String(n(x[1]) - n(x[2]));
  if ((x = /^how many books did (\w+) read/.exec(q))) return String(n(x[1])); if ((x = /^how many (\w+)/.exec(q))) return String(n(x[1])); return "?"; };
ok(st(7).concat(st(8)).every(c => c.def === gAns(c)), "graphs: every back (how many, most, fewest, how many more, in all) matches its graph", st(7).concat(st(8)).filter(c => c.def !== gAns(c)).map(c => [c.name, c.def, gAns(c)]));
ok(Object.keys(K.MEA_GRAPHS).every(g => { const ns = K.MEA_GRAPHS[g].rows.map(r => r[1]); return new Set(ns).size === ns.length && Math.max(...ns) <= 8 && Math.min(...ns) >= 1; }) && J(Object.keys(K.MEA_GRAPHS).map(g => [K.MEA_GRAPHS[g].kind, K.MEA_GRAPHS[g].rows.length])) === J([["pic", 3], ["pic", 3], ["bar", 4], ["bar", 4]]), "two picture graphs (three rows) and two bar graphs (four bars); no ties, so most and fewest have one answer");
const all = [].concat(...Object.keys(w.STARTER_UNITS).filter(k => k !== "measure_path").map(k => { try { const x = w.STARTER_UNITS[k](); return ((x && x.decks) || []).map(d => d.key); } catch (e) { return []; } }));
ok(all.indexOf("Measuring") < 0 && all.indexOf("Graphs") < 0 && !/\n  (Measuring|Graphs):\[/.test(HTML), "no other starter unit (and no built-in list) has a Measuring or Graphs deck");
const H = w.STARTER_HOWTO;
ok(H.Measuring && H.Graphs && [H.Measuring, H.Graphs].every(x => x.main.length <= 240 && x.kid.length <= 240), "the How-tos fit the box", [H.Measuring && H.Measuring.main.length, H.Graphs && H.Graphs.main.length]);
ok(!w.UA_ATTACH.measure_path && !w.uaLocked(u, "julian") && !w.uaLocked(u, "lucy"), "no hook-up row: nobody has these cards yet, so every kid joins the plain way (Mom picks the stage)");
const old = boot(OLDHTML);
ok(!old.STARTER_UNITS.measure_path && !old.mea && !old.STARTER_HOWTO.Measuring && !old.STARTER_HOWTO.Graphs && J(Object.keys(w.STARTER_UNITS).filter(k => k !== "measure_path")) === J(Object.keys(old.STARTER_UNITS)), "every other starter unit is the same list as before");
ok(Object.keys(old.STARTER_UNITS).every(k => { try { return J(old.STARTER_UNITS[k]()) === J(w.STARTER_UNITS[k]()); } catch (e) { return true; } }) && J(old.UA_ATTACH) === J(w.UA_ATTACH) && Object.keys(old.STARTER_HOWTO).every(k => J(old.STARTER_HOWTO[k]) === J(w.STARTER_HOWTO[k])), "…each one's record is unchanged, and so are the hook-ups and the other How-tos");
{ const ks = Object.keys(w.STARTER_UNITS); ok(ks.indexOf("measure_path") === ks.indexOf("addsub_path") + 1 && ks.indexOf("measure_path") < ks.indexOf("all_about_spelling"), "on the Add card it sits with the other paths, after the Clock and Bigger Adding Paths"); }

console.log("\n2. The front never shows the answer");
ok(cards.every(c => { const v = K.meaVis(c.name); return v && /<svg /.test(v) && v.indexOf("NaN") < 0 && v.indexOf("undefined") < 0; }) && K.meaVis("Red") === "" && K.meaVis(null) === "" && K.meaPic("3:30") === null, "every card draws a picture; any other card draws nothing");
ok(st(1).every(c => J(text(K.meaVis(c.name)).split(" ")) === J(pic(c)[1].map(r => r[0]))), "longer & shorter: only the letters A, B (C) are written on the picture");
ok(st(2).every(c => text(K.meaVis(c.name)) === "" && (K.meaVis(c.name).match(/fill="#fde68a"/g) || []).length === 10), "blocks: a row of ten blocks under every thing (not just as many as the answer), nothing written");
ok(st(3).concat(st(4), st(5)).every(c => { const p = pic(c), t = text(K.meaVis(c.name)).split(" "), nums = t.filter(x => /^\d+$/.test(x)); return J(nums) === J(Array.from({ length: p[2] + 1 }, (_, i) => String(i))) && t.filter(x => !/^\d+$/.test(x)).every(x => /^(A|B|inches|centimeters)$/.test(x)); }), "rulers: the numbers 0 to the end, the unit's name, the letters — and nothing else (the length is the child's to read)");
ok(st(6).every(c => { const v = K.meaVis(c.name), n = pic(c)[1]; return text(v) === "" && (v.match(/<line /g) || []).length === n; }), "tally marks: one mark for each one, bundles of five, no number");
ok(st(7).concat(st(8)).every(c => { const G = K.MEA_GRAPHS[pic(c)[1]], t = text(K.meaVis(c.name)), tot = G.rows.reduce((s, r) => s + r[1], 0); return t.indexOf(G.title) === 0 && G.rows.every(r => t.indexOf(r[0]) > 0) && (G.kind === "pic" ? !/\d\d|[02-9]/.test(t.replace("Each picture means 1.", "")) : t.replace(G.title, "").replace(/[A-Za-z]+/g, "").trim() === "0 1 2 3 4 5 6 7 8") && t.indexOf(String(tot)) < 0; }), "graphs: the title, the names, the pictures or bars (a bar graph's scale 0–8) — never a count beside a row, never the total");
ok(K.meaGraph("bar", "T", [["A", 3, "#fff"], ["B", 5, "#fff"]], 300, true).indexOf('fill="#fff" stroke="#1e293b"') < 0 && K.meaGraph("pic", "T", [["A", 3, "x"]], 300, true).indexOf(">x<") < 0, "a blank graph (the notebook's) has no bars and no pictures in it");

console.log("\n3. A new kid joins");
const WR = /^(mastery\/kid[ab](_custom_items|_settings\/(cat_modes|cat_intro_max|definitions|cat_instructions|cat_instructions_kid))?|unitStudies\/measure_path\/(kidStage|enrolled)\/kid[ab])$/;
{ w.G.unitStudies.measure_path = u; const md = w.G.masteryData;
  w.unitStageFormOpen("measure_path", "kida"); w.unitStageFormSet("stage", "1"); w.unitStageEnroll();
  const it = (md.kida || []).filter(i => i.subject === "Measuring");
  ok(J(it.map(i => i.prompt)) === J(["Which pencil is longer, A or B?", "Which ribbon is shorter, A or B?"]) && it.every(i => i.status === "introduction") && !(md.kida || []).some(i => i.subject === "Graphs"), "stage 1: the first two longer / shorter cards start learning", (md.kida || []).map(i => i.subject + ":" + i.prompt));
  const defs = (md.kida_settings || {}).definitions || {};
  ok((md.kida_settings.cat_modes || {}).Measuring === "flip" && defs["Which pencil is longer, A or B?"] === "Pencil A" && w.G.writes.length > 0 && w.G.writes.every(x => WR.test(x[1])), "a flip deck with its backs saved; targeted writes only", w.G.writes.map(x => x[1]));
  ok(J(((md.kida_settings || {}).cat_instructions || {}).Measuring) === J(H.Measuring.main), "the How-to rides along to the drill");
  w.G.writes.length = 0;
  w.unitStageFormOpen("measure_path", "kidb"); w.unitStageFormSet("stage", "6"); w.unitStageEnroll();
  const mx = (md.kidb || []).filter(i => i.subject === "Graphs" && i.status === "introduction");
  ok(J(mx.map(i => i.prompt)) === J(["Count the tally marks: how many birds?", "Count the tally marks: how many dogs?"]) && ((md.kidb_settings || {}).definitions || {})["Count the tally marks: how many birds?"] === "3" && w.G.writes.every(x => WR.test(x[1])), "stage 6 (a kid who can measure already): the first two tally cards start learning; targeted writes only", [(md.kidb || []).map(i => i.subject + ":" + i.prompt + ":" + i.status), w.G.writes.map(x => x[1])]);
}

console.log("\n4. The drill card");
ok(once(HTML, `if(!bigVis&&(cat==="Measuring"||cat==="Graphs")&&typeof meaVis==="function") bigVis=meaVis(it.prompt)||"";`) && OLDHTML.indexOf("meaVis") < 0, "the picture: a Measuring or Graphs card's big picture is its drawing");
ok(once(HTML, '||((cat==="Calendar"||cat==="Money"||cat==="Clock"||cat==="Add and Subtract"||cat==="Word Problems"||cat==="Measuring"||cat==="Graphs")&&_catMode==="flip"&&!!_vocabDef);') && once(OLDHTML, '||((cat==="Calendar"||cat==="Money"||cat==="Clock"||cat==="Add and Subtract"||cat==="Word Problems")&&_catMode==="flip"&&!!_vocabDef);'), "the answer-card line: a Measuring or Graphs flip card with a back counts as an answer card, as a Clock card does");
ok(/\(\(_learnFlip\|\|cat==="Number Sense"[^)]*\)\?'the answer':'definition'\)/.test(HTML) && /\(_ruleStyle\|\|_learnFlip\|\|cat==="Number Sense"[^)]*\)\?_backText:/.test(HTML) && /else if\(!_ruleStyle&&!_faceName\) c\+='<div class="mast-slide-name">'\+it\.prompt\+'<\/div>';/.test(HTML), "…so its hint says “tap to see the answer” and its back shows plain; the question is printed by the name line (those lines untouched)");

console.log("\n5. The notebooks");
{ const load = (src) => { const win = {}; new Function("window", src)(win); return win.HoweNotebooks; };
  const a = NBSRC.indexOf("  // NB_MEASUREPATH_START"), END = "  // NB_MEASUREPATH_END\n", e = NBSRC.indexOf(END);
  ok(a > 0 && e > a && once(NBSRC, "// NB_MEASUREPATH_START") && /2026-12-22/.test(NBSRC.slice(a, e)) && !FB.test(NBSRC.slice(a, e)), "notebooks.js: one NB_MEASUREPATH block, dated, writes nothing");
  const draw = (s) => { const i = s.indexOf("// MEADRAW_START"), j = s.indexOf("// MEADRAW_END"); return i < 0 || j < 0 ? null : s.slice(i, j).split("\n").map(l => l.trim()).join("\n"); };
  ok(draw(HTML) && draw(HTML) === draw(NBSRC) && once(HTML, "// MEADRAW_START") && once(NBSRC, "// MEADRAW_START"), "the drawings (bars, blocks, ruler, tally marks, graph) are the same text in index.html and notebooks.js");
  ok(!/MP_|lvG\(|mplay/.test(NBSRC.slice(a, e)), "the block keeps clear of the words older notebook tests look for");
  const NB = load(NBSRC);
  const dates = { monday: "December 14", tuesday: "December 15", wednesday: "December 16", thursday: "December 17", friday: "December 18" };
  const ctx = (kid, items, extra, wk) => Object.assign({ nbKidName: kid[0].toUpperCase() + kid.slice(1), weekNum: wk || "week16", weekDates: "December 14–18, 2026", weekData: { dates, tasks: [] }, masteryItems: items, extraPages: {} }, extra || {});
  const page = (h) => { const i = h.indexOf('<div class="page-label">Measure and Graphs'); if (i < 0) return ""; const j = h.indexOf('<div class="page-label">', i + 10), z = h.indexOf("</body>", i); return h.slice(i, j < 0 ? (z < 0 ? h.length : z) : j); };
  const other = [{ subject: "Colors", prompt: "Red", status: "active" }, { subject: "Calendar", prompt: "What day comes after Sunday?", status: "introduction" }];
  const upto = (n, learn) => cards.filter(c => c.stage <= n).map(c => ({ subject: c.deck, prompt: c.name, status: c.stage === learn ? "introduction" : "active" }));
  const boxes = (pg) => pg.split('<div class="mea-box"').slice(1).map(b => text(b.slice(b.indexOf(">") + 1)));
  // which kind of question a printed box is, read back off its words
  const kindOf = (b) => /bar graph/.test(b) ? "bar" : /picture graph/.test(b) ? "pic" : /tally/.test(b) ? "tal" : /how much longer|How much longer/.test(b) ? "dif" : /blocks|paper clips or pennies/.test(b) ? "blk" : /centimeters/.test(b) ? "cm" : /inches|Read the ruler|Start at the 0/.test(b) ? "in" : /LONGER|SHORTER|LONGEST|SHORTEST/.test(b) ? "cmp" : "?";
  const ORDER = ["cmp", "blk", "in", "cm", "dif", "tal", "pic", "bar"];
  const KIDS = [["Pre-K / K", "julian", {}], ["Lucy's", "lucy", {}], ["the library's (2nd grade)", "zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["the library's (7th grade)", "zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  KIDS.forEach(([label, kid, ex]) => {
    const mine = upto(5, 5), g1 = NB.generate(kid, ctx(kid, other.concat(mine), ex)), g0 = NB.generate(kid, ctx(kid, other, ex));
    const pg = page(g1.student), bx = boxes(pg);
    ok(pg && g1.student.split('<div class="page-label">Measure and Graphs').length === 2 && g0.student.indexOf("Measure and Graphs") < 0 && g0.student.indexOf("mea-") < 0, label + ": one Measure and graphs page for a kid with Measuring cards, none without");
    ok(bx.length === 3 && kindOf(bx[0]) === "dif" && bx.every(b => ["cmp", "blk", "in", "cm", "dif"].indexOf(kindOf(b)) >= 0) && bx.every(b => /^📏 From my Measuring drill — /.test(b)), label + ": three boxes, the kind being learned (how much longer) first, every one a kind the child has cards for — no tally marks or graphs yet", bx.map(kindOf));
    const rest = g1.student.replace(pg, "");
    ok(kid === "zed" ? g1.student.length > g0.student.length : (rest.replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n") && g1.parent === g0.parent), label + (kid === "zed" ? ": the page is added" : ": that page is the only difference (the grown-up's pages are the same)"));
  });
  { const ex = KIDS[2][2], mine = upto(8, 8), g1 = NB.generate("zed", ctx("zed", mine, ex)), g0 = NB.generate("zed", ctx("zed", [], ex)), pg = page(g1.student);
    ok(g1.student.split(pg).join("").replace(/\n+/g, "\n") === g0.student.replace(/\n+/g, "\n"), "the library notebook: the Measure and graphs page (before End of week) is the only difference in the child's book");
    ok(g1.student.indexOf("Measure and Graphs — Week") < g1.student.lastIndexOf('<div class="page-label">End of'), "…and End of week stays the last page", g1.student.match(/<div class="page-label">[^<]*/g).slice(-3));
    const line = (/Measure and graphs — only the kinds[^<]*/.exec(g1.parent) || [""])[0];
    ok(/Answers, box by box: \(1\) .+; \(2\) .+; \(3\) .+\.$/.test(line) && g0.parent.indexOf("Measure and graphs") < 0, "the parent guide has one line with the answers, box by box", line); }
  const pk = (items, wk) => page(NB.generate("julian", ctx("julian", items, {}, wk)).student);
  const C = (deck, p, s) => ({ subject: deck, prompt: p, status: s || "introduction" });
  // never ahead of the drill: for a kid at each stage, every box is a kind from that stage or one before
  ok([1, 2, 3, 4, 5, 6, 7, 8].every(n => ["week14", "week15", "week16", "week17", "week18", "week19"].every(wk => { const bx = boxes(pk(upto(n, n), wk)); return bx.length === 3 && bx.every(b => { const k = ORDER.indexOf(kindOf(b)); return k >= 0 && k < n; }) && kindOf(bx[0]) === ORDER[n - 1]; })), "at every stage, six weeks running: three boxes, the stage being learned first, never a kind from a later stage");
  ok(["week16", "week17"].every(wk => { const bx = boxes(pk(upto(1, 1), wk)); return bx.length === 3 && bx.every(b => kindOf(b) === "cmp") && /find two real things/.test(bx[2]); }), "just joined (longer & shorter only): a full page of that one kind — circle it, draw it, and find two real things");
  ok(pk([C("Measuring", "Which end of the ruler does a thing start at?"), C("Graphs", "How many books in all?", "active")]) === "", "a card with no kind the page knows (a ruler rule, a stray question): no page");
  ok(pk([C("Math Facts", "How many inches long is the bug?", "active"), C("Clock", "Count the tally marks: how many birds?", "active")]) === "", "a look-alike card in another deck is not a Measuring or Graphs card: no page");
  { const a16 = pk(upto(8, 0), "week16"), a17 = pk(upto(8, 0), "week17");
    ok(a16 !== a17 && a16 === pk(upto(8, 0), "week16") && J(boxes(a16).map(kindOf)) !== J(boxes(a17).map(kindOf)), "the learned kinds take turns: next week's boxes are different, the same week always prints the same", [boxes(a16).map(kindOf), boxes(a17).map(kindOf)]); }
  { const seen = {}; for (let i = 1; i <= 16; i++) boxes(pk(upto(8, 0), "week" + i)).forEach(b => { seen[kindOf(b)] = 1; }); ok(ORDER.every(k => seen[k]), "a kid who has learned it all sees every kind come round within 16 weeks", Object.keys(seen)); }
  // a graph to build: with tally cards the table is tally marks; without (joined straight at graphs) it is numbers
  { const find = (items) => { for (let i = 1; i <= 30; i++) { const b = pk(items, "week" + i).split('<div class="mea-box"').slice(1).find(x => /make the (bar|picture) graph/.test(x)); if (b) return b; } return ""; };
    const withT = find(upto(8, 8)), noT = find(cards.filter(c => c.stage === 8).map(c => C(c.deck, c.name)));
    const tbl = (b) => b.slice(b.indexOf("<table"), b.indexOf("</table>"));
    ok(withT && noT && /<line /.test(tbl(withT)) && !/<td[^>]*>\d+<\/td>/.test(tbl(withT)) && !/<line /.test(tbl(noT)) && /<td[^>]*>\d+<\/td>/.test(tbl(noT)), "a graph to build: its table is tally marks for a kid with tally cards, plain numbers for a kid without (never a skill the drill has not reached)"); }
  { const x = NB.generate("julian", ctx("julian", [C("Measuring", "How many blocks long is the <b>pencil</b>?")])).student; ok(x.indexOf("<b>pencil</b>") < 0 && boxes(page(x)).length === 3, "a card's own words never reach the page (only its kind does)"); }
  // every notebook with no such cards is the same as with the block and its three calls taken out
  const calls = NBSRC.split("\n").filter(l => /meaWeek\(ctx, /.test(l) && /NB_MEASUREPATH/.test(l));
  const OLDNB = calls.reduce((s, l) => s.replace(l + "\n", ""), NBSRC.slice(0, a - 1) + NBSRC.slice(e + END.length));
  let OLD = null; try { OLD = load(OLDNB); } catch (err) { OLD = null; }
  ok(calls.length === 3 && OLD && !/mea[A-Z]\w*\(|MEA_/.test(OLDNB), "notebooks.js with the block and its three calls taken out still loads", calls.length);
  const kids = [["julian", {}], ["lucy", {}], ["ellis", {}], ["lincoln", {}], ["zed", { kidName: "Andrew", grade: "2nd grade", notebookType: "lib12" }], ["zed", { kidName: "Taylor", grade: "7th grade", notebookType: "lib78" }]];
  ok(OLD && kids.every(([k, ex]) => { let p, q; try { p = NB.generate(k, ctx(k, other, ex)); } catch (err) { p = "T" + err.message; } try { q = OLD.generate(k, ctx(k, other, ex)); } catch (err) { q = "T" + err.message; } return J(p) === J(q); }), "with no Measuring / Graphs cards every notebook (Julian, Lucy, Ellis, Lincoln, library 1–2 and 7–8) builds exactly as before");
  ok(["ellis", "lincoln"].every(k => { let p, q; try { p = NB.generate(k, ctx(k, upto(8, 8))); q = NB.generate(k, ctx(k, [])); } catch (err) { return false; } return J(p) === J(q); }), "Ellis's and Lincoln's own notebooks have no Measure and graphs page (not built for them)");
}

console.log("\n6. The fixture");
ok(!/MEASUREPATH|MEA_STAGES|_meaDecks|measure_path|meaVis|cat==="Measuring"|cat==="Graphs"/.test(OLDHTML) && OLDHTML.length < HTML.length, "test_fixtures/measure_path_out.js takes every MEASUREPATH change out");
ok(require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("measure_path_out.js") >= 0 && require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("measure_path_out.js") < require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().indexOf("addsub_path_out.js"), "test_drill_pause.js takes it out, ahead of the paths it was written after (through test_fixtures/control_chain.js; a later path — LAFIRST — may come out before it)", require(path.join(__dirname, "test_fixtures", "control_chain.js")).files().slice(0, 3));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

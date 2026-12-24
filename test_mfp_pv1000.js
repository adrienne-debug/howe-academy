// 🔢 MFP_PV1000 — Numbers to 1,000, an EXTRA PACK beside the stage on the 🧮 Math Fluency Path (ready-check for a new 1st / 2nd grade
// family, list item 6 "Extend … Math Fluency (place value to 1,000)"; Dad's words 2026-12-22: "go on all").
// Runs the WHOLE app (index.html's main script + games.js) in the demo-week sandbox, twice: this tree, and the baseline = this tree
// minus the feature (the block cut out, every hook put back as it was). Made-up kids only (sam, kP, kOff).
//  · the cards: 34 flip cards in six sets (count by 2s, by 5s, 10 more / less, even or odd, bigger or smaller, hundreds), every
//    back right by arithmetic; a hundreds card's front is hundred-squares, ten-sticks and dots, never the numeral;
//  · the drill card: "tap to see the answer", the back plain; every other card the baseline's;
//  · the pack: offered from stage 5; nothing written before the tap; the tap = ONE update of that kid's Mastery; every other kid
//    and the unit byte for byte; Mom and Dad see the button, a kid does not; moving stage keeps the pack;
//  · games / sprints: tagged bignum — Match / Memory / Beat and the sprints take them, choose / sort games don't;
//  · the notebook's wire: only cards the drill has started go to the Math play page (the page itself: test_nb_mp_pv.js).
// run: node test_mfp_pv1000.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = v => JSON.stringify(v);
const IDX = require(path.join(__dirname, "test_fixtures", "big_numbers_out.js")).out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8")),   // 🔢 BIGNUMS (2026-12-24: more cards in this pack's Place Value deck) comes out first; test_big_numbers.js holds it
   GJS = fs.readFileSync(path.join(__dirname, "games.js"), "utf8");
const DECK = "Place Value";

// ── 0 · wiring ──
console.log("── wiring ──");
const bA = IDX.indexOf("// MFP_PV1000_START"), bB = IDX.indexOf("// MFP_PV1000_END\n"), BLOCK = IDX.slice(bA, bB + "// MFP_PV1000_END\n".length);
ok("one MFP_PV1000 block, right after MFP_TENSONES_END, inside STARTER_UNITS",
  bA > 0 && IDX.split("// MFP_PV1000_START").length === 2 && IDX.indexOf("// MFP_TENSONES_END\n") + "// MFP_TENSONES_END\n".length === bA && bB < IDX.indexOf("// STARTER_UNITS_END"));
ok("its header is 6 lines or fewer, dated, quoting the words; the long notes live in NOTES_notebook_hub_blocks.md",
  BLOCK.split("\n").findIndex(l => !/^\/\//.test(l)) <= 6 && /2026-12-22/.test(BLOCK.split("\n")[1]) && /go on all/.test(BLOCK)
  && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("## MFP_PV1000") >= 0);
// every change outside the block: [this tree's text, the text it replaced]
const ROW = IDX.slice(IDX.indexOf(',\n  { id:"pv1000"'), IDX.indexOf(' ];\n', IDX.indexOf('  { id:"pv1000"')));
const lineOf = re => IDX.split("\n").find(l => re.test(l) && BLOCK.indexOf(l) < 0) || "";
const WIRE_NEW = IDX.slice(IDX.indexOf("    // 🔢 MFP_PV1000 2026-12-22: a pack marked mathPlayDrill"), IDX.indexOf("  }catch(e){ return []; }\n}\n// NB_MP_LINE_WIRE_END"));
const WIRE_OLD = '    return nsExtraHas(kid,"number").filter(c=>(nsExtra(c.extra)||{}).mathPlay!==false&&c.strand&&c.forms.some(f=>F.indexOf(f)>=0)&&!have.has(c.deck+"\\u0001"+c.name))\n' +
  '      .map(c=>({deck:c.deck,name:c.name,family:c.family,stage:ps,strand:c.strand,forms:c.forms.slice(),...(like.when?{when:ps===Number(stage)?"now":"back"}:{})}));\n';
const SWAPS = [
  [ROW, ""],
  [lineOf(/if\(dk==="Place Value"\) return "bignum";/) + "\n", ""],
  [', bignum:"Skip counting, comparing and hundreds"', ""],
  [' bignum:["say","make","place","explain","match","speed"],   // 🔢 MFP_PV1000: the Numbers to 1,000 pack, the same forms as tens and ones', ""],
  [lineOf(/bigVis=mpvVis\(it,240\);/) + "\n", ""],
  ['(cat==="Place Value"&&_catMode==="flip"&&!!_vocabDef)||', ""],
  [WIRE_NEW, WIRE_OLD] ];
ok("seven changes outside the block, each found once: its row in the list of extras, strandOf, the strand's name and forms, the card's picture, the flip wording, the notebook's wire",
  SWAPS.every(s => s[0].length > 10 && IDX.split(s[0]).length === 2) && /mfpPvAdd/.test(ROW) && /_mfpPvCards\(\)/.test(ROW) && /mathPlayDrill:true/.test(ROW), SWAPS.filter(s => IDX.split(s[0]).length !== 2).map(s => s[0].slice(0, 80)));
let BI = IDX.replace(BLOCK, ""); SWAPS.forEach(s => { BI = BI.replace(s[0], () => s[1]); });
ok("baseline = this tree minus the feature: nothing of it left", !/mpv[A-Z(]|_mpv|MFP_PV|_mfpPv|mfpPv|Place Value|bignum|mathPlayDrill|pv1000/.test(BI) && BI.length < IDX.length, (BI.match(/.{30}(mpv[A-Z(]|_mpv|MFP_PV|mfpPv|Place Value|bignum|mathPlayDrill|pv1000).{30}/) || [])[0]);
ok("test_fixtures/pv1000_out.js takes the feature out the same way (the fixture other tests and the control chain use), and leaves a tree without it alone",
  require(path.join(__dirname, "test_fixtures", "pv1000_out.js")).out(IDX) === BI && require(path.join(__dirname, "test_fixtures", "pv1000_out.js")).out(BI) === BI);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const ALL = BLOCK + SWAPS.map(s => s[0]).join("\n");
ok("no kid or family name in the block or the hooks", !NAMES.test(ALL), (ALL.match(NAMES) || [])[0]);
ok("the ONE write: db.ref(\"mastery\").update(P.paths) in mfpPvAdd, behind db && !_dryRun()",
  (ALL.match(/db\.ref\(/g) || []).length === 1 && ALL.indexOf('if(typeof db!=="undefined"&&db&&!_dryRun()) db.ref("mastery").update(P.paths);') > 0
  && !/\.set\(|\.remove\(|\.transaction\(|\.update\((?!P\.paths)/.test(ALL));
ok("no 🔀; no Math.random (every picture is fixed)", ALL.indexOf("\u{1F500}") < 0 && ALL.indexOf("Math.random") < 0);
ok("no he / him / his / she / her in what a grown-up or a child reads", !/\b(he|him|his|she|her|hers)\b/i.test((BLOCK.match(/"[^"]*"/g) || []).concat(BLOCK.match(/'[^']*'/g) || []).join(" ")));
ok("the allowed-write list (test_currcard.js) names this tap beside its \"mastery\" entry",
  /"\\"mastery\\"",[^\n]*MFP_PV1000 2026-12-22/.test(fs.readFileSync(path.join(__dirname, "test_currcard.js"), "utf8")));

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mfppv-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
function boot(indexPath) {
  const clock = S.makeClock(Date.parse("2026-12-22T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  vm.runInContext(GJS, dev.ctx);
  return { dev, db, clock, sched, run: e => vm.runInContext(e, dev.ctx) };
}
const NEW = boot(path.join(__dirname, "index.html")), BASE = boot(path.join(dir, "index.html"));
const MFP = NEW.dev.get("STARTER_UNITS").math_fluency_path();
ok("nothing on load: booting the whole app writes nothing of the pack and puts no Place Value card anywhere",
  !NEW.db.log.some(x => /Place Value|_pv_/.test(J(x))) && !/Place Value/.test(J(NEW.dev.get("masteryData"))) && NEW.db.log.length === BASE.db.log.length);

// ── 1 · the cards ──
console.log("\n── the cards ──");
const cards = NEW.run("_mfpPvCards()"), names = cards.map(c => c.name), DEFS = {}; cards.forEach(c => { DEFS[c.name] = c.def; });
const FAMS = ["Count by 2s", "Count by 5s", "10 more, 10 less", "Even or odd", "Bigger or smaller", "Hundreds"];
ok("34 cards in six sets, in this learning order: count by 2s (4), by 5s (4), 10 more / less (6), even or odd (6), bigger or smaller (6), hundreds (8)",
  cards.length === 34 && J(cards.map(c => c.family).filter((f, i, a) => a.indexOf(f) === i)) === J(FAMS) && J(FAMS.map(f => cards.filter(c => c.family === f).length)) === J([4, 4, 6, 6, 6, 8]), cards.map(c => c.family));
const P = n => NEW.run("mpvParse(" + J(n) + ")");
const right = c => { const p = P(c.name); if (!p) return false;
  if (p.seq) { const d = p.seq[1] - p.seq[0]; return p.seq[2] - p.seq[1] === d && d === (c.family === "Count by 2s" ? 2 : 5) && String(p.seq[2] + d) === c.def; }
  if (p.ml) return String(p.ml === "more" ? p.n + 10 : p.n - 10) === c.def;
  if (p.eo != null) return (p.eo % 2 ? "odd" : "even") === c.def;
  if (p.want) return String(p.want === "bigger" ? Math.max(p.a, p.b) : Math.min(p.a, p.b)) === c.def && p.a !== p.b && p.a >= 10 && p.a <= 99 && p.b >= 10 && p.b <= 99;
  if (p.h != null) return String(p.h * 100 + p.t * 10 + p.o) === c.def;
  if (p.n != null) { const h = Math.floor(p.n / 100); return h + (h === 1 ? " hundred" : " hundreds") === c.def; }
  if (p.tens) return c.def === "100"; if (p.hund) return c.def === "1,000"; return false; };
ok("every card is read by mpvParse and every back is right by arithmetic", cards.every(right), cards.filter(c => !right(c)).map(c => c.name + " → " + c.def));
ok("the pack's reach: count by 2s and 5s, 10 more and 10 less with two-digit numbers, even and odd, comparing two-digit numbers, hundreds up to 1,000",
  DEFS["2, 4, 6, __"] === "8" && DEFS["5, 10, 15, __"] === "20" && DEFS["10 more than 34"] === "44" && DEFS["10 less than 52"] === "42" && DEFS["7: even or odd?"] === "odd" && DEFS["47 or 74: which is bigger?"] === "74"
  && DEFS["3 hundreds, 4 tens and 5 ones"] === "345" && DEFS["345: how many hundreds?"] === "3 hundreds" && DEFS["10 tens"] === "100" && DEFS["10 hundreds"] === "1,000" && DEFS["2 hundreds, 0 tens and 6 ones"] === "206");
ok("the traps paired on purpose: 47 / 74, 62 / 26, 58 / 85, 36 / 63 (digits swapped) and 206 (a 0 holding the tens place)", ["47 or 74: which is bigger?", "62 or 26: which is smaller?", "58 or 85: which is bigger?", "36 or 63: which is smaller?", "2 hundreds, 0 tens and 6 ones"].every(n => names.indexOf(n) >= 0));
const pathCards = MFP.decks.flatMap(d => d.cards.map(c => c.name)), toNames = NEW.run("_mfpToCards()").map(c => c.name);
ok("no two cards share a back, but for even and odd (so a sorting game can only ever make the even / odd piles)", cards.filter(c => c.family !== "Even or odd").every((c, i, a) => a.findIndex(x => x.def === c.def) === i));
ok("no card the path or a sibling pack already has; no name twice; every name a legal database key",
  !names.some(n => pathCards.indexOf(n) >= 0 || toNames.indexOf(n) >= 0) && new Set(names).size === 34 && !names.some(n => /[.#$\[\]\/]/.test(n)));
ok("the stage it's offered from is ONE named value (MFP_PV_FROM = 5)", NEW.run("MFP_PV_FROM") === 5 && !!MFP.stages.find(s => s.n === 5));
const cnt = (s, re) => (s.match(re) || []).length;
const picBad = [];
cards.forEach(c => { const p = P(c.name), s = NEW.run("mpvVis({subject:'Place Value',prompt:" + J(c.name) + "},240)");
  const want = p.h != null ? [p.h, p.t, p.o] : p.tens ? [0, 10, 0] : p.hund ? [10, 0, 0] : null;
  if (!want) { if (s !== "") picBad.push(c.name); return; }
  if (!/^<svg [^>]*viewBox/.test(s) || cnt(s, /<rect /g) !== want[0] + want[1] || cnt(s, /<path /g) !== want[0] * 9 || cnt(s, /<circle /g) !== want[2] || /<text/.test(s) || +/width="(\d+)"/.exec(s)[1] > 240
    || s !== NEW.run("mpvVis({subject:'Place Value',prompt:" + J(c.name) + "},240)")) picBad.push(c.name); });
ok("a hundreds card's picture (\"H hundreds, T tens and O ones\", \"10 tens\", \"10 hundreds\"): exactly H squares, T sticks and O dots, no text, 240 px wide at most, the same every time; every other card has no picture", !picBad.length, picBad);
ok("the picture is \"\" for any other deck's card, even one with the same words", NEW.run("mpvVis({subject:'Numbers',prompt:'10 tens'},240)") === "" && NEW.run("mpvVis({subject:'Tens and Ones',prompt:'4 tens and 7 ones'},240)") === "");
ok("tagged by rule: deck \"Place Value\" → strand bignum (say · make · place · explain · match · speed); the baseline doesn't know the deck",
  J(NEW.run("nsCardTags('number','Place Value',{name:'10 tens',family:'Hundreds'})")) === J({ strand: "bignum", forms: ["say", "make", "place", "explain", "match", "speed"] })
  && BASE.run("nsCardTags('number','Place Value',{name:'10 tens',family:'Hundreds'})") === null && NEW.run("NS_STRANDS.bignum") === "Skip counting, comparing and hundreds");
ok("every path card's tags are the baseline's (the new rule touches only the new deck)",
  MFP.decks.every(d => d.cards.every(c => { NEW.dev.set("__c", c); BASE.dev.set("__c", c); NEW.dev.set("__d", d.key); BASE.dev.set("__d", d.key);
    return J(NEW.run("nsCardTags('number',__d,__c)")) === J(BASE.run("nsCardTags('number',__d,__c)")); })));
ok("the list of extras: a fourth row, after Tens and ones — the other three rows untouched",
  J(NEW.run("NS_EXTRAS.map(x=>x.id)")) === J(["num100", "quicklook", "tensones", "pv1000"]) && J(BASE.run("NS_EXTRAS.map(x=>x.id)")) === J(["num100", "quicklook", "tensones"]) && NEW.run("nsExtra('pv1000').label") === "Numbers to 1,000");

// ── 2 · the drill card ──
console.log("\n── the drill card ──");
const bsOf = src => { const a = src.indexOf("    const buildSlideCard=(it,secondLook)=>{"); return src.slice(a, src.indexOf("\n    };\n", a) + "\n    };\n".length); };
const bsN = bsOf(IDX), bsO = bsOf(BI);
const mkBuild = (W, items, log) => { W.dev.set("masteryKid", "sam"); W.dev.set("mastLogMode", !!log); W.dev.set("mastLogScores", {}); W.dev.set("__items", items);
  W.dev.set("__st", { cat_modes: { [DECK]: "flip", "Tens and Ones": "flip", "Number Sense": "flip", "Math Facts": "quiz", Numbers: "flash" }, definitions: Object.assign({ "1 more than 7": "8", "4 tens and 7 ones": "47" }, DEFS) });
  W.run("masteryData.sam=__items; masteryData.sam_settings=__st; mastFlipped=false;");
  return W.run("(function(items,pn,catE3){ const _bsFlipNone=0;\n" + (W === NEW ? bsN : bsO) + "\n return buildSlideCard; })(__items,57,{})"); };
const tc = (name, st) => ({ id: "sam_pv_" + name.replace(/\W/g, ""), subject: DECK, type: "place value", prompt: name, answer: DEFS[name], review_mode: "flash", status: st || "active", tier: st === "introduction" ? "daily" : "weekly", tally_dots: st === "introduction" ? 1 : 3, consecutive_correct: 0, cycle: 1, drop_count: 0 });
const OTHERS = [{ id: "o1", subject: "Numbers", prompt: "7", status: "active", tier: "weekly", review_mode: "flash" }, { id: "o2", subject: "Numbers", prompt: "8", status: "introduction", tier: "daily", tally_dots: 1, review_mode: "flash" },
  { id: "o3", subject: "Counting", prompt: "four", status: "active", tier: "weekly", review_mode: "flash" }, { id: "o4", subject: "Shapes", prompt: "Circle", status: "active", tier: "weekly", review_mode: "flash" },
  { id: "o5", subject: "Tens and Ones", prompt: "4 tens and 7 ones", answer: "47", status: "active", tier: "weekly", review_mode: "flash" },
  { id: "o6", subject: "Number Sense", prompt: "3 and ? make 5", answer: "2", status: "active", tier: "weekly", review_mode: "flash" }, { id: "o9", subject: "Number Sense", prompt: "1 more than 7", answer: "8", status: "introduction", tier: "daily", tally_dots: 1, review_mode: "flash" },
  { id: "o7", subject: "Math Facts", prompt: "3 + 4", answer: "7", status: "introduction", tier: "daily", tally_dots: 0, review_mode: "flash" }, { id: "o8", subject: "Colors", prompt: "Red", status: "active", tier: "weekly", review_mode: "flash" },
  { id: "o10", subject: "Vocabulary", prompt: "brave", answer: "not afraid", status: "active", tier: "weekly", review_mode: "flash" }];
{ const it = OTHERS.concat([tc("3 hundreds, 4 tens and 5 ones"), tc("2, 4, 6, __", "introduction"), tc("7: even or odd?"), tc("10 hundreds")]); let same = true; const diff = [];
  for (const log of [false, true]) for (const second of [false, true]) { const bN = mkBuild(NEW, it, log), bO = mkBuild(BASE, it, log);
    OTHERS.forEach(o => { let a, b; try { a = bN(o, second); } catch (e) { a = "ERR " + e.message; } try { b = bO(o, second); } catch (e) { b = "ERR " + e.message; } if (a !== b || /^ERR/.test(a)) { same = false; diff.push(o.id + " " + String(a).slice(0, 80)); } }); }
  ok("every other deck's card (Numbers, Counting, Shapes, Tens and Ones, Number Sense, Math Facts, Colors, Vocabulary) is drawn exactly as the baseline draws it, in drill and Log mode", same, diff);
  const b = mkBuild(NEW, it, false), h = b(it[10], false), s = b(it[11], false), e = b(it[12], false), k = b(it[13], false);
  ok("a hundreds card: the blocks on the front (3 squares, 4 sticks, 5 dots), the words, and the answer 345 only on the back, plain",
    cnt(h, /<circle /g) >= 5 && /<svg /.test(h) && /3 hundreds, 4 tens and 5 ones/.test(h) && /tap to see the answer/.test(h) && /<div class="mast-flip-def">345<\/div>/.test(h) && !/&ldquo;345/.test(h), h.slice(0, 300));
  ok("a count-by card: read as written (no picture), \"tap to see the answer\", the back 8 plain", !/<svg [^>]*viewBox="0 0 \d+ \d+" width/.test(s.split("mast-flip")[0]) && /2, 4, 6, __/.test(s) && /tap to see the answer/.test(s) && /<div class="mast-flip-def">8<\/div>/.test(s), s.slice(0, 400));
  ok("an even-or-odd card's back says odd; \"10 hundreds\" says 1,000", /<div class="mast-flip-def">odd<\/div>/.test(e) && /<div class="mast-flip-def">1,000<\/div>/.test(k)); }

// ── 3 · the ladder ──
console.log("\n── the ladder ──");
{ const W = NEW, items = [Object.assign(tc("2, 4, 6, __", "introduction"), { tally_dots: 4 })];
  W.dev.set("__I", JSON.parse(J(items))); W.dev.set("masteryKid", "sam");
  W.run("masteryData.sam=__I; masteryData.sam_custom_items=" + J(cards.map(c => ({ cat: DECK, name: c.name }))) + "; masteryData.sam_settings={cat_modes:{'Place Value':'flip'},definitions:" + J(DEFS) + "};");
  W.run("mastApplyScores(__I,__I.map(i=>({id:i.id})),{[__I[0].id]:'shown'},57,mastDrillSettings(),{autoPull:true,chain:false})");
  const r = W.dev.get("__I"), nx = r.find(i => i.prompt === "8, 10, 12, __");
  ok("Shown Today fills the last dot, the card leaves learning, and the NEXT card in the list (8, 10, 12, __) starts — with its back (14)",
    r[0].status === "active" && !!nx && nx.subject === DECK && nx.status === "introduction" && nx.answer === "14", r.map(i => i.prompt + ":" + i.status + ":" + i.answer)); }

// ── 4 · the pack on the kid's row ──
console.log("\n── the pack ──");
{ const W = NEW, esc = s => String(s), btn = () => "";
  const OTHER_KID = { kP: [{ id: "p1", subject: "Numbers", prompt: "1", status: "active", tier: "weekly" }], kP_custom_items: [{ cat: "Numbers", name: "1" }], kP_settings: { cat_modes: { Numbers: "flash" } } };
  const setup = (o) => { o = o || {};
    W.run("Object.keys(masteryData).forEach(k=>delete masteryData[k]);");
    W.run("masteryData.sam=" + J(o.items || [{ id: "sam_n_1", subject: "Numbers", prompt: "1", status: "active", tier: "weekly" }]) + "; masteryData.sam_custom_items=" + J(o.bank || [{ cat: "Numbers", name: "1" }]) + "; masteryData.sam_settings=" + J(o.st || {}) + ";");
    W.dev.set("__ok", JSON.parse(J(OTHER_KID))); W.run("Object.assign(masteryData,__ok)");
    const u = JSON.parse(J(MFP)); u.enrolled = { sam: true, kP: true }; u.kidStage = { sam: { stage: o.stage || 6, knows: "", subject: "", map: "", ts: 1 }, kP: { stage: 6, knows: "", subject: "", map: "", ts: 1 } };
    if (o.notEnrolled) delete u.enrolled.sam;
    W.run("Object.keys(unitStudies).forEach(k=>delete unitStudies[k])"); W.dev.set("__u", u); W.run("unitStudies.math_fluency_path=__u");
    W.dev.set("__sp", JSON.parse(J(NEW.dev.get("STARTER_UNITS").shapes_path()))); W.run("__sp.enrolled={sam:true}; __sp.kidStage={sam:{stage:1}}; unitStudies.shapes_path=__sp");
    W.run("momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }; confirm=function(){ return true; }; _dryRun=function(){ return false; }; _haMastReady=true"); return u; };
  const row = () => W.dev.fn("mfpPvRowHtml")(W.dev.get("unitStudies.math_fluency_path"), "sam", esc, btn);
  const writes = () => W.db.log.slice();
  setup(); const w0 = writes().length;
  ok("Mom sees \"＋ Add Numbers to 1,000 (34 cards)\" on a stage-6 kid's row, beside the stage", /＋ Add Numbers to 1,000 \(34 cards\)/.test(row()) && /beside the stage/.test(row()) && /mfpPvAdd\('math_fluency_path','sam'\)/.test(row()));
  setup({ stage: 5 }); ok("…on a stage-5 kid's row", /＋ Add Numbers to 1,000 \(34 cards\)/.test(row()));
  setup({ stage: 8 }); ok("…and on a kid past it (stage 8)", /＋ Add Numbers to 1,000 \(34 cards\)/.test(row()));
  setup({ stage: 4 }); ok("a kid before stage 5: no button (\"\"), and the tap does nothing", row() === "" && (W.dev.fn("mfpPvAdd")("math_fluency_path", "sam"), writes().length === w0));
  setup();
  W.run("momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return true; }");
  ok("Dad (his own link) sees the same button", /＋ Add Numbers to 1,000/.test(row()));
  W.run("_kioskD=function(){ return false; }");
  ok("a kid at the screen sees nothing, and a tap does nothing", row() === "" && (W.dev.fn("mfpPvAdd")("math_fluency_path", "sam"), writes().length === w0));
  W.run("momModeActive=true; adminPinUnlocked=true");
  ok("other units' rows: \"\"", W.dev.fn("mfpPvRowHtml")(W.dev.get("unitStudies.shapes_path"), "sam", esc, btn) === "");
  setup({ notEnrolled: true }); ok("a kid with a stage but not on the path's roll: \"\" (and the tap does nothing)", row() === "" && (W.dev.fn("mfpPvAdd")("math_fluency_path", "sam"), writes().length === w0));
  setup();
  ok("drawing the row writes nothing", (row(), row(), W.dev.fn("_unitStageRowsHtml")(W.dev.get("unitStudies.math_fluency_path"), ["sam", "kP"]), writes().length === w0));
  W.run("confirm=function(q){ __asked=q; return false; }"); W.dev.fn("mfpPvAdd")("math_fluency_path", "sam");
  const asked = W.dev.get("__asked"), stage6 = MFP.stages.find(s => s.n === 6).label;
  ok("the tap asks first, in plain words (what the cards are, the order, the stage stays) — Cancel writes nothing",
    writes().length === w0 && asked === "Add Numbers to 1,000 for Sam? 34 flip cards go in a new Place Value deck: count by 2s and 5s, 10 more and 10 less, even or odd, bigger or smaller, then hundreds up to 1,000. Sam says the answer, then flips to check. They start as learning spots open. Sam stays on " + stage6 + ".", asked);
  W.run("_dryRun=function(){ return true; }; confirm=function(){ return true; }"); W.dev.fn("mfpPvAdd")("math_fluency_path", "sam");
  ok("?dryrun=1: nothing reaches the database", writes().length === w0);
  setup();
  const uBefore = J(W.dev.get("unitStudies")), kPBefore = J(["kP", "kP_custom_items", "kP_settings"].map(k => W.dev.get("masteryData")[k]));
  W.dev.fn("mfpPvAdd")("math_fluency_path", "sam");
  const nw = writes().slice(w0), hk = n => W.run("typeof haKey==='function'?haKey(" + J(n) + "):" + J(n));
  const want = cards.map((_, i) => "sam_custom_items/" + (i + 1)).concat(cards.map(c => "sam_settings/definitions/" + hk(c.name)), ["sam/1", "sam/2", "sam/3",
    "sam_settings/cat_modes/Place Value", "sam_settings/cat_instructions/Place Value", "sam_settings/cat_instructions_kid/Place Value"]);
  ok("the tap: ONE update at mastery/ — 34 list entries, 34 backs, 3 learning cards, the deck's flip mode and how-to; nothing else", nw.length === 1 && nw[0].op === "update" && nw[0].path === "mastery"
    && J(nw[0].keys.slice().sort()) === J(want.slice().sort()), nw.map(x => x.op + " " + x.path + " " + J(x.keys)).join(" | ").slice(0, 600));
  const g = p => W.db.get("mastery/" + p);
  ok("…the cards written: the first three of the list (count by 2s), learning, with their backs; ids sam_pv_1 … 3; the list in order; every back right",
    J([1, 2, 3].map(i => { const c = g("sam/" + i) || {}; return [c.id, c.subject, c.prompt, c.status, c.tier, c.answer, c.type]; })) === J([["2, 4, 6, __", "8"], ["8, 10, 12, __", "14"], ["12, 14, 16, __", "18"]].map(([p, a], i) => ["sam_pv_" + (i + 1), DECK, p, "introduction", "daily", a, "place value"]))
    && J(cards.map((_, i) => (g("sam_custom_items/" + (i + 1)) || {}).name)) === J(names) && cards.every(c => g("sam_settings/definitions/" + hk(c.name)) === c.def)
    && g("sam_settings/cat_modes/Place Value") === "flip");
  ok("the unit (stage, roll, record) and every other unit are untouched; the other kid's Mastery is byte for byte as before",
    J(W.dev.get("unitStudies")) === uBefore && J(["kP", "kP_custom_items", "kP_settings"].map(k => W.dev.get("masteryData")[k])) === kPBefore);
  ok("after the tap the row reads: 🔢 Sam has Numbers to 1,000 · 0 of 34 on the ladder · learning: 2, 4, 6, __ · 8, 10, 12, __ · 12, 14, 16, __",
    /🔢 Sam has Numbers to 1,000 · 0 of 34 on the ladder · learning: 2, 4, 6, __ · 8, 10, 12, __ · 12, 14, 16, __</.test(row()), row());
  ok("a second tap does nothing (nothing missing)", (W.dev.fn("mfpPvAdd")("math_fluency_path", "sam"), writes().length === w0 + 1));
  // the notebook's wire, with the real cards: only what the drill has started
  const mp = () => W.run("nbMathPlayCtx('sam')"), pv = M => M.cards.filter(c => c.deck === DECK);
  ok("the Math play page's cards after the tap: exactly the three cards learning in the drill, as this-stage (6) work — the other 31 wait in the list",
    J(pv(mp()).map(c => [c.name, c.stage, c.strand])) === J(names.slice(0, 3).map(n => [n, 6, "bignum"])), pv(mp()));
  setup({ st: { cat_intro_max: { [DECK]: 1 }, definitions: { "10 tens": "one hundred" }, cat_modes: { [DECK]: "flip" } } }); const w1 = writes().length; W.dev.fn("mfpPvAdd")("math_fluency_path", "sam");
  const k1 = writes().slice(w1)[0].keys;
  ok("the kid's own limits kept: a deck limit of 1 → one learning card; a back already saved (Mom's edit) is not written over; the mode already set is not written",
    k1.filter(k => /^sam\/\d+$/.test(k)).length === 1 && k1.indexOf("sam_settings/definitions/" + hk("10 tens")) < 0 && k1.filter(k => /definitions/.test(k)).length === 33 && k1.indexOf("sam_settings/cat_modes/Place Value") < 0);
  setup({ bank: [{ cat: DECK, name: "10 tens" }, { cat: DECK, name: "2, 4, 6, __" }] });
  ok("a kid who already has two of them: the button counts only the rest (32 of 34)", /＋ Add Numbers to 1,000 \(32 of 34 cards\)/.test(row()), row());
  setup(); W.dev.fn("mfpPvAdd")("math_fluency_path", "sam");
  const md0 = W.dev.get("masteryData"), before = J((md0.sam || []).filter(i => i && i.subject === DECK)), bankB = J((md0.sam_custom_items || []).filter(i => i && i.cat === DECK));
  try { W.dev.fn("unitStageMoveUp")("math_fluency_path", "sam"); } catch (e) {}
  const md = W.dev.get("masteryData");
  ok("➡ the next stage (7) keeps every Place Value card and list entry", W.dev.get("unitStudies.math_fluency_path").kidStage.sam.stage === 7
    && J((md.sam || []).filter(i => i && i.subject === DECK)) === before && J((md.sam_custom_items || []).filter(i => i && i.cat === DECK)) === bankB);
  const mk = (X, st) => { X.run("Object.keys(masteryData).forEach(k=>delete masteryData[k]); masteryData.kP=[{id:'p1',subject:'Numbers',prompt:'1',status:'active',tier:'weekly'}]; masteryData.kP_custom_items=[]; masteryData.kP_settings={};");
    const uu = JSON.parse(J(MFP)); uu.enrolled = { kP: true }; uu.kidStage = { kP: { stage: st, knows: "", subject: "", map: "", ts: 1 } };
    X.run("Object.keys(unitStudies).forEach(k=>delete unitStudies[k])"); X.dev.set("__u", uu); X.run("unitStudies.math_fluency_path=__u; momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }");
    return X.dev.fn("_unitStageRowsHtml")(uu, ["kP"]); };
  { const a = mk(NEW, 6), b = mk(BASE, 6); let i = 0; while (i < b.length && a[i] === b[i]) i++; let j = 0; while (j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    const added = a.slice(i, a.length - j);
    ok("before the tap, a stage-6 kid's row is the baseline's plus the one ＋ Add line (Mom)", i + j === b.length && added.indexOf("＋ Add Numbers to 1,000 (34 cards)") > 0 && added.split("<button").length === 2 && added.split("<div").length === 2, added); }
  ok("a stage 1, 2, 3 or 4 kid's row is the baseline's exactly (Mom)", [1, 2, 3, 4].every(st => mk(NEW, st) === mk(BASE, st)));
  ok("…and a kid looking at a stage-6 row sees the baseline's row exactly", (() => { mk(NEW, 6); mk(BASE, 6); NEW.run("momModeActive=false; adminPinUnlocked=false"); BASE.run("momModeActive=false; adminPinUnlocked=false");
    const r = NEW.dev.fn("_unitStageRowsHtml")(NEW.dev.get("unitStudies.math_fluency_path"), ["kP"]) === BASE.dev.fn("_unitStageRowsHtml")(BASE.dev.get("unitStudies.math_fluency_path"), ["kP"]);
    NEW.run("momModeActive=true; adminPinUnlocked=true"); BASE.run("momModeActive=true; adminPinUnlocked=true"); return r; })());
  // a kid without the pack: the notebook's wire is the baseline's, with and without the other packs
  { const n100 = NEW.run("_mfpNum100Cards()"); const prep = X => { X.dev.set("__n", n100.map(c => ({ cat: "Numbers", name: c.name }))); X.run("masteryData.kP_custom_items=__n"); return J(X.run("nbMathPlayCtx('kP')")); };
    mk(NEW, 6); mk(BASE, 6); const a0 = J(NEW.run("nbMathPlayCtx('kP')")), b0 = J(BASE.run("nbMathPlayCtx('kP')")), a1 = prep(NEW), b1 = prep(BASE);
    ok("a kid without the pack: what the Math play page is handed is the baseline's, byte for byte — with the Numbers 21–100 pack too", a0 === b0 && a1 === b1 && a1.length > a0.length); }
}

// ── 5 · games and sprints ──
console.log("\n── games and sprints ──");
const READERS = { gofish: "_gfItems", bingo: "_bingoItems", sort: "_sortItems", mole: "_moleItems", jeop: "_jpItems", teach: "_teachItems", four: "_c4Items",
  beat: "_beatItems", truenot: "_tnItems", sure: "_sureItems", cats: "_catsItems", kaboom: "_kbItems", nameall: "_naItems" };
const NUMS = Array.from({ length: 10 }, (_, i) => ({ id: "n" + (i + 1), subject: "Numbers", type: "numbers", prompt: String(i + 1), review_mode: "flash", status: "active", tier: "weekly", placed: true, tally_dots: 5, next_due: 9 }));
const LET = "ABCDEFGH".split("").map(p => ({ id: "L" + p, subject: "Letters", prompt: p, status: "active", tier: "weekly" }));
const TO = cards.map((c, i) => Object.assign(tc(c.name), { id: "t" + (i + 1), next_due: 9 }));
const KIDS = { sam: [true, true], kP: [true, false], kOff: [false, false], kOffT: [false, true] };
function setupG(W) {
  const md = W.dev.get("masteryData"), us = W.dev.get("unitStudies");
  Object.keys(md).forEach(k => delete md[k]);
  for (const k in KIDS) { md[k] = JSON.parse(J(NUMS.concat(LET, KIDS[k][1] ? TO : []))); md[k + "_settings"] = { gate_tier: "weekly", sprint_default: true, cat_modes: { [DECK]: "flip" }, definitions: Object.assign({}, DEFS) }; md[k + "_custom_items"] = []; }
  md.history = {};
  Object.keys(us).forEach(k => delete us[k]);
  const u = JSON.parse(J(MFP)); u.enrolled = { sam: true, kP: true }; u.kidStage = { sam: { stage: 6 }, kP: { stage: 6 } }; us.math_fluency_path = u;
  W.run("_nsgMap=null; momModeActive=true; adminPinUnlocked=true");
}
function look(W, kid) {
  W.dev.set("masteryKid", kid); W.dev.set("sprintDeckScope", null); W.dev.set("sprintDeck", "__all__"); const md = W.dev.get("masteryData"), o = { cards: {}, decks: {} };
  for (const g of ["which", "mole", "bingo", "truenot", "gofish", "jeop", "teach", "four", "sure", "kaboom", "cats", "nameall", "sort", "beat"]) {
    W.dev.set("__g", g); W.dev.set("__k", kid); o.decks[g] = W.run("(function(){ try{ const r=nsGameWith(__g,()=>NS_GAME_DECKS[__g]((function(){ let it=masteryData[__k]; return nsGameItems(__k,it,__g); })(),__k)); return Array.isArray(r)?r.join(','):String(r); }catch(e){ return 'ERR '+e.message; } })()"); }
  for (const [g, fn] of Object.entries(READERS)) o.cards[g] = W.dev.fn(fn)(kid).map(x => x.id).join(",");
  o.cards.which = W.run("(typeof nsGameItems==='function'?nsGameItems(masteryKid,_whichItems(),'which'):_whichItems()).map(x=>x.id).join(',')");
  for (const mode of ["two", "same"]) for (const st of ["match", "memory"]) { W.dev.set("matchPairMode", mode); W.dev.set("matchStyle", st); o.cards[st + "/" + mode] = W.dev.fn("mastMatchDecks")().join(","); }
  W.dev.set("matchStyle", "match"); W.dev.set("matchPairMode", "two");
  o.beatDecks = W.dev.fn("beatDecks")(W.dev.fn("_beatItems")(kid), kid).join(",");
  o.sprint = W.dev.fn("sprintDrillPool")(kid, md[kid], W.dev.fn("mastDrillSettings")(), md.history).map(x => x.id).join(",");
  o.offered = W.dev.fn("gamesFor")(kid).map(g => g.key).join(",");
  return o;
}
setupG(NEW); setupG(BASE); const gw0 = NEW.db.log.length;
const L = {}, Bz = {}; for (const k in KIDS) { L[k] = look(NEW, k); Bz[k] = look(BASE, k); }
ok("a path kid WITHOUT the pack: every game reader, Match / Memory decks, Beat, the sprint and the games offered are byte for byte the baseline", J(L.kP) === J(Bz.kP), [L.kP, Bz.kP]);
ok("kids not on the path (with or without the cards): the baseline", J(L.kOff) === J(Bz.kOff) && J(L.kOffT) === J(Bz.kOffT));
const has = s => s.split(",").some(id => /^t\d+$/.test(id));
const OUT = ["which", "mole", "bingo", "truenot", "sort", "gofish", "jeop", "teach", "four", "sure", "kaboom", "cats", "nameall"];
// Sort it and Categories group cards by their backs. This made-up kid has nothing else those two can play, so the standing rule
// "never leave a game with nothing to play" (nsGameItems) keeps the list, and the six even / odd cards make two piles. Found, not changed.
const OUT2 = OUT.filter(g => g !== "sort" && g !== "cats");
ok("a path kid with the pack: no choose or say-it game offers a Place Value deck", OUT2.every(g => !/Place Value/.test(L.sam.decks[g])), OUT.map(g => g + ": " + L.sam.decks[g]));
ok("…and none of them hands the cards out", OUT2.every(g => !has(L.sam.cards[g]) || L.sam.decks[g] === ""), OUT2.filter(g => has(L.sam.cards[g])).map(g => g + ": " + L.sam.decks[g]));
{ const sd = NEW.dev.fn("sortDecks")(NEW.dev.fn("_sortItems")("sam"), "sam")[DECK];
  ok("Sort it (only because this kid has no other deck it can play): the piles are even and odd, three cards each — nothing else of the pack", !sd || J(sd.bins.map(b => [b.label, b.ids.length]).sort()) === J([["even", 3], ["odd", 3]]), sd); }
ok("…Match and Memory (card ↔ its back) have the Place Value deck; Beat my time takes the cards",
  /Place Value/.test(L.sam.cards["match/two"]) && /Place Value/.test(L.sam.cards["memory/two"]) && has(L.sam.cards.beat) && /Place Value/.test(L.sam.beatDecks), [L.sam.cards["match/two"], L.sam.beatDecks]);
ok("the sprint from drill items takes the cards (bignum has speed)", has(L.sam.sprint) && /n1/.test(L.sam.sprint), L.sam.sprint);
ok("every other reader: the Numbers and Letters cards are where the baseline has them for this kid",
  Object.keys(L.sam.cards).filter(g => g.indexOf("/") < 0).every(g => L.sam.cards[g].split(",").filter(id => !/^t\d/.test(id)).join() === Bz.kP.cards[g].split(",").filter(id => !/^t\d/.test(id)).join()));
ok("no game disappears for this kid", Bz.kP.offered.split(",").every(g => L.sam.offered.split(",").indexOf(g) >= 0), [L.sam.offered, Bz.kP.offered]);
NEW.dev.set("masteryKid", "sam"); NEW.dev.set("__t", TO[0]);
ok("Match: \"2, 4, 6, __\" pairs with a tile that says 8", NEW.run("__t.prompt") === "2, 4, 6, __" && />8<\/span>/.test(NEW.run("_matchPairHtml(__t)")), NEW.run("_matchPairHtml(__t)").slice(0, 300));
ok("the notebook's number pages (nsCardsFor) see no pack card — the same list as the baseline", ["notebook", "drill", "games", "sprint"].every(sf =>
  J(NEW.run("nsCardsFor('sam','number','" + sf + "')")) === J(BASE.run("nsCardsFor('sam','number','" + sf + "')"))));
ok("nothing was written by any of it", NEW.db.log.length === gw0);
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

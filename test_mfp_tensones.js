// 🔟 MFP_TENSONES — Tens and ones, an EXTRA PACK beside the stage on the 🧮 Math Fluency Path (PLAN_number_sense_2026-11-25.md §6b
// slice 10, drill half; her words 2026-12-01: "start these New Pre-K pages and decks: … tens and ones …").
// Runs the WHOLE app (index.html's main script + games.js) in the demo-week sandbox, twice: this tree, and the baseline = this tree
// minus the feature (the MFP_TENSONES block cut out, every hook line put back as it was). Made-up kids only (sam, kP, kOff).
//  · the cards: 22 flip cards, "T tens and O ones" → the number and "N: how many tens?" → "T tens"; teens, tens, to 50, to 99;
//    no card the path already has; the front of the first kind is ten-sticks and dots, never the numeral;
//  · the drill card: front / back as a Number Sense card ("tap to see the answer", the back plain); every other card the baseline's;
//  · the pack: offered from stage 4; nothing written before the tap; the tap = ONE update of that kid's Mastery; every other kid
//    and the unit byte for byte; Mom and Dad see the button, a kid does not; moving stage keeps the pack;
//  · games / sprints: tagged placevalue by NSSOURCE's rule — Match / Memory / Beat and the sprints take them, choose / sort don't.
// run: node test_mfp_tensones.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = v => JSON.stringify(v);
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), GJS = fs.readFileSync(path.join(__dirname, "games.js"), "utf8");
const DECK = "Tens and Ones";

// ── 0 · wiring ──
console.log("── wiring ──");
const bA = IDX.indexOf("// MFP_TENSONES_START"), bB = IDX.indexOf("// MFP_TENSONES_END\n"), BLOCK = IDX.slice(bA, bB + "// MFP_TENSONES_END\n".length);
ok("one MFP_TENSONES block, right after MFP_NUM100_END (or after a sibling pack beside it), inside STARTER_UNITS",
  bA > 0 && IDX.split("// MFP_TENSONES_START").length === 2 && IDX.indexOf("// MFP_NUM100_END\n") < bA && /\/\/ MFP_[A-Z0-9]+_END\n$/.test(IDX.slice(IDX.indexOf("// MFP_NUM100_END\n"), bA))
  && bB < IDX.indexOf("// STARTER_UNITS_END"));
ok("its header is 6 lines or fewer, dated, quoting her words; the long notes live in NOTES_notebook_hub_blocks.md",
  BLOCK.split("\n").findIndex(l => !/^\/\//.test(l)) <= 6 && /2026-12-01/.test(BLOCK.split("\n")[1]) && /start these New Pre-K pages and decks: … tens and ones …/.test(BLOCK)
  && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("## MFP_TENSONES") >= 0);
// the hook lines: every line outside the block that names MFP_TENSONES; two of them were lines already (Number Sense's flip wording)
const HOOKS = IDX.split("\n").filter(l => /MFP_TENSONES/.test(l) && BLOCK.indexOf(l) < 0)
  .map(l => [l, l.indexOf('||cat==="Tens and Ones"') > 0 ? l.replace('||cat==="Tens and Ones"', "").replace(/   \/\/ 🔟 MFP_TENSONES:.*$/, "") : ""]);
// 🧩 NSEXTRAS 2026-12-02: the kid row, the games' tags and ROUTESEE read the pack through its row in the one list of extras
const XROW = IDX.slice(IDX.indexOf('  { id:"tensones"'), IDX.indexOf(' ];\n', IDX.indexOf('  { id:"tensones"')));
ok("four one-line hooks: strandOf, the card's front picture, and the flip hint / back wording (two lines that were there, one more deck named); the row and the games' tags read its row in the list of extras",
  HOOKS.length === 4 && /mfpToAdd/.test(XROW) && /_mfpToCards\(\)/.test(XROW) && IDX.split(XROW).length === 2 && HOOKS.filter(h => h[1]).length === 2 && HOOKS.every(h => IDX.split(h[0] + "\n").length === 2)
  && /if\(dk==="Tens and Ones"\) return "placevalue";/.test(HOOKS.map(h => h[0]).join("\n"))
  && /bigVis=mtoVis\(it,240\);/.test(HOOKS.map(h => h[0]).join("\n")), HOOKS.map(h => h[0].slice(0, 90)));
const strip = s => { s = s.replace(BLOCK, "").replace(XROW, ""); HOOKS.forEach(h => { s = s.replace(h[0] + "\n", () => h[1] ? h[1] + "\n" : ""); }); return s; };
const BI = strip(IDX);
ok("baseline = this tree minus the feature: nothing of it left (mto / MFP_TO / \"Tens and Ones\")", !/mto[A-Z(]|_mto|MFP_TO|MFP_TENSONES|Tens and Ones/.test(BI) && BI.length < IDX.length);
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const ALL = BLOCK + HOOKS.map(h => h[0]).join("\n");
ok("no kid or family name in the block or the hooks", !NAMES.test(ALL), (ALL.match(NAMES) || [])[0]);
ok("the ONE write: db.ref(\"mastery\").update(P.paths) in mfpToAdd, behind db && !_dryRun()",
  (ALL.match(/db\.ref\(/g) || []).length === 1 && ALL.indexOf('if(typeof db!=="undefined"&&db&&!_dryRun()) db.ref("mastery").update(P.paths);') > 0
  && !/\.set\(|\.remove\(|\.transaction\(|\.update\((?!P\.paths)/.test(ALL));
ok("no 🔀; no Math.random (every picture is fixed)", ALL.indexOf("\u{1F500}") < 0 && ALL.indexOf("Math.random") < 0);
ok("no he / him / his / she / her in what a grown-up or a child reads", !/\b(he|him|his|she|her|hers)\b/i.test((BLOCK.match(/"[^"]*"/g) || []).concat(BLOCK.match(/'[^']*'/g) || []).join(" ")));
ok("the allowed-write list (test_currcard.js) names this tap beside its \"mastery\" entry",
  /"\\"mastery\\"",[^\n]*MFP_TENSONES 2026-12-02/.test(fs.readFileSync(path.join(__dirname, "test_currcard.js"), "utf8")));

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mfpto-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
function boot(indexPath) {
  const clock = S.makeClock(Date.parse("2026-12-02T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  vm.runInContext(GJS, dev.ctx);
  return { dev, db, clock, sched, run: e => vm.runInContext(e, dev.ctx) };
}
const NEW = boot(path.join(__dirname, "index.html")), BASE = boot(path.join(dir, "index.html"));
const MFP = NEW.dev.get("STARTER_UNITS").math_fluency_path();
ok("nothing on load: booting the whole app writes nothing of the pack and puts no Tens and Ones card anywhere",
  !NEW.db.log.some(x => /Tens and Ones|_to_/.test(J(x))) && !/Tens and Ones/.test(J(NEW.dev.get("masteryData"))) && NEW.db.log.length === BASE.db.log.length);

// ── 1 · the cards ──
console.log("\n── the cards ──");
const cards = NEW.run("_mfpToCards()"), names = cards.map(c => c.name);
const WANT = [["1 ten and 3 ones", "13"], ["1 ten and 6 ones", "16"], ["13: how many tens?", "1 ten"], ["1 ten and 9 ones", "19"],
  ["3 tens and 0 ones", "30"], ["30: how many tens?", "3 tens"], ["5 tens and 0 ones", "50"], ["8 tens and 0 ones", "80"],
  ["2 tens and 4 ones", "24"], ["25: how many tens?", "2 tens"], ["3 tens and 1 one", "31"], ["31: how many tens?", "3 tens"], ["4 tens and 7 ones", "47"], ["42: how many tens?", "4 tens"],
  ["5 tens and 8 ones", "58"], ["64: how many tens?", "6 tens"], ["2 tens and 7 ones", "27"], ["7 tens and 2 ones", "72"], ["6 tens and 3 ones", "63"], ["89: how many tens?", "8 tens"], ["9 tens and 5 ones", "95"], ["71: how many tens?", "7 tens"]];
ok("22 cards, in this learning order, each with its back", J(cards.map(c => [c.name, c.def])) === J(WANT), cards.map(c => c.name + " → " + c.def));
ok("four sets, in order: teens (4), tens with 0 ones (4), to 50 (6), to 99 (8)",
  J(cards.map(c => c.family).filter((f, i, a) => a.indexOf(f) === i)) === J(["Teens · 1 ten and some ones", "Tens · 0 ones", "Tens and ones to 50", "Tens and ones to 99"])
  && J(["Teens · 1 ten and some ones", "Tens · 0 ones", "Tens and ones to 50", "Tens and ones to 99"].map(f => cards.filter(c => c.family === f).length)) === J([4, 4, 6, 8]));
ok("both kinds: 14 \"T tens and O ones\" (say the number), 8 \"N: how many tens?\" (say the tens); every back right by arithmetic",
  cards.filter(c => c.kind === "build").length === 14 && cards.filter(c => c.kind === "tens").length === 8
  && cards.every(c => { const p = NEW.run("mtoParse(" + J(c.name) + ")"); return c.kind === "build" ? String(p.t * 10 + p.o) === c.def : (Math.floor(p.n / 10) + (Math.floor(p.n / 10) === 1 ? " ten" : " tens")) === c.def; }));
ok("the traps paired on purpose: 13 / 30 (thirteen, thirty), 27 / 72 (the digits swapped), 13 / 31",
  ["13: how many tens?", "30: how many tens?", "2 tens and 7 ones", "7 tens and 2 ones", "31: how many tens?"].every(n => names.indexOf(n) >= 0));
const pathCards = MFP.decks.flatMap(d => d.cards.map(c => c.name));
ok("no card the path already has (its \"10 + 4\" teens and count-by-tens stay theirs); no name twice; every name a legal database key",
  !names.some(n => pathCards.indexOf(n) >= 0) && new Set(names).size === 22 && !names.some(n => /[.#$\[\]\/]/.test(n)) && pathCards.indexOf("10 + 4") >= 0);
ok("the stage it's offered from is ONE named value (MFP_TO_FROM = 4, the path's stage \"Tens\")", NEW.run("MFP_TO_FROM") === 4 && MFP.stages.find(s => s.n === 4).label === "Tens");
const rects = s => (s.match(/<rect /g) || []).length, circ = s => (s.match(/<circle /g) || []).length;
const picBad = [];
cards.filter(c => c.kind === "build").forEach(c => { const p = NEW.run("mtoParse(" + J(c.name) + ")"), s = NEW.run("mtoSvg(" + p.t + "," + p.o + ",240)");
  if (!/^<svg [^>]*viewBox/.test(s) || rects(s) !== p.t || circ(s) !== p.o || /<text/.test(s) || s !== NEW.run("mtoSvg(" + p.t + "," + p.o + ",240)") || +/width="(\d+)"/.exec(s)[1] > 240) picBad.push(c.name); });
ok("every \"T tens and O ones\" picture: an inline SVG of exactly T ten-sticks and O dots, no text, 240 px wide at most, the same every time", !picBad.length, picBad);
ok("a ten-stick is ten cells (9 lines across it); tens blue, ones orange", (NEW.run("mtoSvg(1,0,240)").match(/<line /g) || []).length === 9
  && /fill="#2563eb"/.test(NEW.run("mtoSvg(4,7,240)")) && /<circle [^>]*fill="#ea580c"/.test(NEW.run("mtoSvg(4,7,240)")));
ok("tagged by rule: deck \"Tens and Ones\" → strand placevalue (say · make · place · explain · match · speed); the baseline doesn't know the deck",
  J(NEW.run("nsCardTags('number','Tens and Ones',{name:'4 tens and 7 ones',family:'Tens and ones to 50'})")) === J({ strand: "placevalue", forms: ["say", "make", "place", "explain", "match", "speed"] })
  && BASE.run("nsCardTags('number','Tens and Ones',{name:'4 tens and 7 ones',family:'Tens and ones to 50'})") === null);
ok("every path card's tags are the baseline's (the new rule touches only the new deck)",
  MFP.decks.every(d => d.cards.every(c => { NEW.dev.set("__c", c); BASE.dev.set("__c", c); NEW.dev.set("__d", d.key); BASE.dev.set("__d", d.key);
    return J(NEW.run("nsCardTags('number',__d,__c)")) === J(BASE.run("nsCardTags('number',__d,__c)")); })));

// ── 2 · the drill card ──
console.log("\n── the drill card ──");
const bsOf = src => { const a = src.indexOf("    const buildSlideCard=(it,secondLook)=>{"); return src.slice(a, src.indexOf("\n    };\n", a) + "\n    };\n".length); };
const bsN = bsOf(IDX), bsO = bsOf(BI);
const DEFS = {}; cards.forEach(c => { DEFS[c.name] = c.def; });
const mkBuild = (W, items, log) => { W.dev.set("masteryKid", "sam"); W.dev.set("mastLogMode", !!log); W.dev.set("mastLogScores", {}); W.dev.set("__items", items);
  W.dev.set("__st", { cat_modes: { [DECK]: "flip", "Number Sense": "flip", "Math Facts": "quiz", Numbers: "flash" }, definitions: Object.assign({ "1 more than 7": "8" }, DEFS) });
  W.run("masteryData.sam=__items; masteryData.sam_settings=__st; mastFlipped=false;");
  return W.run("(function(items,pn,catE3){ const _bsFlipNone=0;\n" + (W === NEW ? bsN : bsO) + "\n return buildSlideCard; })(__items,57,{})"); };
const tc = (name, st) => ({ id: "sam_to_" + name.replace(/\W/g, ""), subject: DECK, type: "tens and ones", prompt: name, answer: DEFS[name], review_mode: "flash", status: st || "active", tier: st === "introduction" ? "daily" : "weekly", tally_dots: st === "introduction" ? 1 : 3, consecutive_correct: 0, cycle: 1, drop_count: 0 });
const OTHERS = [{ id: "o1", subject: "Numbers", prompt: "7", status: "active", tier: "weekly", review_mode: "flash" }, { id: "o2", subject: "Numbers", prompt: "8", status: "introduction", tier: "daily", tally_dots: 1, review_mode: "flash" },
  { id: "o3", subject: "Counting", prompt: "four", status: "active", tier: "weekly", review_mode: "flash" }, { id: "o4", subject: "Shapes", prompt: "Circle", status: "active", tier: "weekly", review_mode: "flash" },
  { id: "o6", subject: "Number Sense", prompt: "3 and ? make 5", answer: "2", status: "active", tier: "weekly", review_mode: "flash" }, { id: "o9", subject: "Number Sense", prompt: "1 more than 7", answer: "8", status: "introduction", tier: "daily", tally_dots: 1, review_mode: "flash" },
  { id: "o7", subject: "Math Facts", prompt: "3 + 4", answer: "7", status: "introduction", tier: "daily", tally_dots: 0, review_mode: "flash" }, { id: "o8", subject: "Colors", prompt: "Red", status: "active", tier: "weekly", review_mode: "flash" },
  { id: "o10", subject: "Vocabulary", prompt: "brave", answer: "not afraid", status: "active", tier: "weekly", review_mode: "flash" }];
{ const it = OTHERS.concat([tc("4 tens and 7 ones"), tc("42: how many tens?")]); let same = true; const diff = [];
  for (const log of [false, true]) for (const second of [false, true]) {
    const bN = mkBuild(NEW, it, log), bO = mkBuild(BASE, it, log);
    OTHERS.forEach(o => { if (bN(o, second) !== bO(o, second)) { same = false; diff.push(o.subject + ":" + o.prompt + (log ? " log" : "") + (second ? " 2nd" : "")); } }); }
  ok("every other card kind (Numbers, Counting, Shapes, Number Sense, Math Facts, Colors, a vocabulary flip card · learning and on the ladder · practice and Log · first and second look) builds byte for byte as the baseline", same, diff); }
const sideOf = (h, cls) => { const i = h.indexOf('<div class="' + cls + '">'); if (i < 0) return ""; const j = h.indexOf(cls === "mast-flip-front" ? '<div class="mast-flip-back">' : "</div></div>", i); return h.slice(i, j); };
const txt = h => h.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ");
{ const it = [tc("4 tens and 7 ones"), tc("42: how many tens?"), tc("3 tens and 0 ones", "introduction")];
  const b = mkBuild(NEW, it, false), h = b(it[0], false), F = sideOf(h, "mast-flip-front"), Bk = sideOf(h, "mast-flip-back");
  ok("\"4 tens and 7 ones\": a flip card; the front is 4 ten-sticks and 7 dots with the words, and NO 47 anywhere on it",
    /mast-flip-wrap/.test(h) && rects(F) === 4 && circ(F) === 7 && /4 tens and 7 ones/.test(txt(F)) && !/47/.test(F.replace(/<svg[\s\S]*?<\/svg>/g, "")), txt(F));
  ok("…its hint says \"tap to see the answer\" (as Number Sense), and the back shows 47 plain (no quote marks)",
    /tap to see the answer/.test(F) && /<div class="mast-flip-def">47<\/div>/.test(Bk) && !/&ldquo;/.test(Bk), txt(Bk));
  const h2 = b(it[1], false), F2 = sideOf(h2, "mast-flip-front"), B2 = sideOf(h2, "mast-flip-back");
  ok("\"42: how many tens?\": the front is the number big and the question, never \"4 tens\"; the back says 4 tens",
    />42<\/span>/.test(F2) && /42: how many tens\?/.test(txt(F2)) && !/4 tens/.test(txt(F2)) && /<div class="mast-flip-def">4 tens<\/div>/.test(B2), [txt(F2), txt(B2)]);
  const h3 = b(it[2], false), F3 = sideOf(h3, "mast-flip-front");
  ok("\"3 tens and 0 ones\" (learning): 3 sticks, no dots, no 30 on the front; ⭐ Learning tag as any card", rects(F3) === 3 && circ(F3) === 0 && !/30/.test(F3.replace(/<svg[\s\S]*?<\/svg>/g, "")) && /Learning/.test(h3));
  const L = mkBuild(NEW, it, true);
  ok("Log mode: an on-the-ladder card keeps ✓ ✗ ~ and a learning card keeps 👁 Shown Today, as any card",
    /mastSlideScore\('sam_to_4tensand7ones','c'\)/.test(L(it[0], false)) && /mastSlideShown\('sam_to_3tensand0ones'\)/.test(L(it[2], false)));
  ok("the card's own picture: mtoVis is \"\" for any other deck's card", OTHERS.every(o => { NEW.dev.set("__o", o); return NEW.run("mtoVis(__o,240)") === ""; })); }

// ── 3 · the ladder: an open learning spot pulls the next card, with its back ──
console.log("\n── the ladder ──");
{ const W = NEW, items = [Object.assign(tc("1 ten and 3 ones", "introduction"), { tally_dots: 4 })];
  W.dev.set("__I", JSON.parse(J(items))); W.dev.set("masteryKid", "sam");
  W.run("masteryData.sam=__I; masteryData.sam_custom_items=" + J(cards.map(c => ({ cat: DECK, name: c.name }))) + "; masteryData.sam_settings={cat_modes:{'Tens and Ones':'flip'},definitions:" + J(DEFS) + "};");
  W.run("mastApplyScores(__I,__I.map(i=>({id:i.id})),{'sam_to_1tenand3ones':'shown'},57,mastDrillSettings(),{autoPull:true,chain:false})");
  const r = W.dev.get("__I"), nx = r.find(i => i.prompt === "1 ten and 6 ones");
  ok("Shown Today fills the last dot, the card leaves learning, and the NEXT card in the list (1 ten and 6 ones) starts — with its back (16)",
    r[0].status === "active" && !!nx && nx.subject === DECK && nx.status === "introduction" && nx.answer === "16", r.map(i => i.prompt + ":" + i.status + ":" + i.answer)); }

// ── 4 · the pack on the kid's row ──
console.log("\n── the pack ──");
{ const W = NEW, esc = s => String(s), btn = () => "";
  const OTHER_KID = { kP: [{ id: "p1", subject: "Numbers", prompt: "1", status: "active", tier: "weekly" }], kP_custom_items: [{ cat: "Numbers", name: "1" }], kP_settings: { cat_modes: { Numbers: "flash" } } };
  const setup = (o) => { o = o || {};
    W.run("Object.keys(masteryData).forEach(k=>delete masteryData[k]);");
    W.run("masteryData.sam=" + J(o.items || [{ id: "sam_n_1", subject: "Numbers", prompt: "1", status: "active", tier: "weekly" }]) + "; masteryData.sam_custom_items=" + J(o.bank || [{ cat: "Numbers", name: "1" }]) + "; masteryData.sam_settings=" + J(o.st || {}) + ";");
    W.dev.set("__ok", JSON.parse(J(OTHER_KID))); W.run("Object.assign(masteryData,__ok)");
    const u = JSON.parse(J(MFP)); u.enrolled = { sam: true, kP: true }; u.kidStage = { sam: { stage: o.stage || 4, knows: "", subject: "", map: "", ts: 1 }, kP: { stage: 4, knows: "", subject: "", map: "", ts: 1 } };
    if (o.notEnrolled) delete u.enrolled.sam;
    W.run("Object.keys(unitStudies).forEach(k=>delete unitStudies[k])"); W.dev.set("__u", u); W.run("unitStudies.math_fluency_path=__u");
    W.dev.set("__sp", JSON.parse(J(NEW.dev.get("STARTER_UNITS").shapes_path()))); W.run("__sp.enrolled={sam:true}; __sp.kidStage={sam:{stage:1}}; unitStudies.shapes_path=__sp");
    W.run("momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }; confirm=function(){ return true; }; _dryRun=function(){ return false; }; _haMastReady=true"); return u; };   // _haMastReady: Mastery has loaded (MASTGATE holds Mastery writes until then)
  const row = () => W.dev.fn("mfpToRowHtml")(W.dev.get("unitStudies.math_fluency_path"), "sam", esc, btn);
  const writes = () => W.db.log.slice();
  setup(); const w0 = writes().length;
  ok("Mom sees \"＋ Add Tens and ones (22 cards)\" on a stage-4 kid's row, beside the stage", /＋ Add Tens and ones \(22 cards\)/.test(row()) && /beside the stage/.test(row()) && /mfpToAdd\('math_fluency_path','sam'\)/.test(row()));
  setup({ stage: 7 }); ok("…and on a kid past it (stage 7)", /＋ Add Tens and ones \(22 cards\)/.test(row()));
  setup({ stage: 3 }); ok("a kid before stage 4 (More & less): no button (\"\"), and the tap does nothing", row() === "" && (W.dev.fn("mfpToAdd")("math_fluency_path", "sam"), writes().length === w0));
  setup();
  W.run("momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return true; }");
  ok("Dad (his own link) sees the same button", /＋ Add Tens and ones/.test(row()));
  W.run("_kioskD=function(){ return false; }");
  ok("a kid at the screen sees nothing, and a tap does nothing", row() === "" && (W.dev.fn("mfpToAdd")("math_fluency_path", "sam"), writes().length === w0));
  W.run("momModeActive=true; adminPinUnlocked=true");
  ok("other units' rows: \"\"", W.dev.fn("mfpToRowHtml")(W.dev.get("unitStudies.shapes_path"), "sam", esc, btn) === "");
  setup({ notEnrolled: true }); ok("a kid with a stage but not on the path's roll: \"\" (and the tap does nothing)", row() === "" && (W.dev.fn("mfpToAdd")("math_fluency_path", "sam"), writes().length === w0));
  setup();
  ok("drawing the row writes nothing", (row(), row(), W.dev.fn("_unitStageRowsHtml")(W.dev.get("unitStudies.math_fluency_path"), ["sam", "kP"]), writes().length === w0));
  W.run("confirm=function(q){ __asked=q; return false; }"); W.dev.fn("mfpToAdd")("math_fluency_path", "sam");
  const asked = W.dev.get("__asked");
  ok("the tap asks first, in plain words (both kinds, the order, the stage stays) — Cancel writes nothing",
    writes().length === w0 && asked === "Add Tens and ones for Sam? 22 flip cards go in a new Tens and Ones deck: “4 tens and 7 ones” (ten-sticks and dots — Sam says the number) and “42: how many tens?” (Sam says the tens). Teens first, then the tens, then numbers to 50 and to 99. They start as learning spots open. Sam stays on Tens.", asked);
  W.run("_dryRun=function(){ return true; }; confirm=function(){ return true; }"); W.dev.fn("mfpToAdd")("math_fluency_path", "sam");
  ok("?dryrun=1: nothing reaches the database", writes().length === w0);
  setup();
  const uBefore = J(W.dev.get("unitStudies")), kPBefore = J(["kP", "kP_custom_items", "kP_settings"].map(k => W.dev.get("masteryData")[k]));
  W.dev.fn("mfpToAdd")("math_fluency_path", "sam");
  const nw = writes().slice(w0);
  const want = cards.map((_, i) => "sam_custom_items/" + (i + 1)).concat(cards.map(c => "sam_settings/definitions/" + c.name), ["sam/1", "sam/2", "sam/3",
    "sam_settings/cat_modes/Tens and Ones", "sam_settings/cat_instructions/Tens and Ones", "sam_settings/cat_instructions_kid/Tens and Ones"]);
  ok("the tap: ONE update at mastery/ — 22 list entries, 22 backs, 3 learning cards, the deck's flip mode and how-to; nothing else", nw.length === 1 && nw[0].op === "update" && nw[0].path === "mastery"
    && J(nw[0].keys.slice().sort()) === J(want.slice().sort()), nw.map(x => x.op + " " + x.path + " " + J(x.keys)));
  const g = p => W.db.get("mastery/" + p);
  ok("…the cards written: the first three of the list, learning, with their backs (13, 16, 1 ten); the list in order; every back right",
    J([1, 2, 3].map(i => { const c = g("sam/" + i) || {}; return [c.subject, c.prompt, c.status, c.tier, c.answer, c.type]; })) === J([["1 ten and 3 ones", "13"], ["1 ten and 6 ones", "16"], ["13: how many tens?", "1 ten"]].map(([p, a]) => [DECK, p, "introduction", "daily", a, "tens and ones"]))
    && J(cards.map((_, i) => (g("sam_custom_items/" + (i + 1)) || {}).name)) === J(names) && cards.every(c => g("sam_settings/definitions/" + c.name) === c.def)
    && g("sam_settings/cat_modes/Tens and Ones") === "flip");
  ok("the unit (stage, roll, record) and every other unit are untouched; the other kid's Mastery is byte for byte as before",
    J(W.dev.get("unitStudies")) === uBefore && J(["kP", "kP_custom_items", "kP_settings"].map(k => W.dev.get("masteryData")[k])) === kPBefore);
  ok("after the tap the row reads: 🔟 Sam has Tens and ones · 0 of 22 on the ladder · learning: 1 ten and 3 ones, 1 ten and 6 ones, 13: how many tens?",
    /🔟 Sam has Tens and ones · 0 of 22 on the ladder · learning: 1 ten and 3 ones, 1 ten and 6 ones, 13: how many tens\?</.test(row()), row());
  ok("a second tap does nothing (nothing missing)", (W.dev.fn("mfpToAdd")("math_fluency_path", "sam"), writes().length === w0 + 1));
  setup({ st: { cat_intro_max: { [DECK]: 1 }, definitions: { "4 tens and 7 ones": "forty-seven" }, cat_modes: { [DECK]: "flip" } } }); const w1 = writes().length; W.dev.fn("mfpToAdd")("math_fluency_path", "sam");
  const k1 = writes().slice(w1)[0].keys;
  ok("the kid's own limits kept: a deck limit of 1 → one learning card; a back already saved (Mom's edit) is not written over; the mode already set is not written",
    k1.filter(k => /^sam\/\d+$/.test(k)).length === 1 && k1.indexOf("sam_settings/definitions/4 tens and 7 ones") < 0 && k1.filter(k => /definitions/.test(k)).length === 21 && k1.indexOf("sam_settings/cat_modes/Tens and Ones") < 0);
  setup({ bank: [{ cat: DECK, name: "4 tens and 7 ones" }, { cat: DECK, name: "1 ten and 3 ones" }] });
  ok("a kid who already has two of them: the button counts only the rest (20 of 22)", /＋ Add Tens and ones \(20 of 22 cards\)/.test(row()), row());
  // moving stage never removes pack cards
  setup(); W.dev.fn("mfpToAdd")("math_fluency_path", "sam");
  const md0 = W.dev.get("masteryData"), before = J((md0.sam || []).filter(i => i && i.subject === DECK)), bankB = J((md0.sam_custom_items || []).filter(i => i && i.cat === DECK));
  try { W.dev.fn("unitStageMoveUp")("math_fluency_path", "sam"); } catch (e) {}
  const md = W.dev.get("masteryData");
  ok("➡ the next stage (5) keeps every Tens and Ones card and list entry", W.dev.get("unitStudies.math_fluency_path").kidStage.sam.stage === 5
    && J((md.sam || []).filter(i => i && i.subject === DECK)) === before && J((md.sam_custom_items || []).filter(i => i && i.cat === DECK)) === bankB);
  // before the tap, the row is the baseline's but for this one line; before stage 4 it is the baseline's exactly
  const mk = (X, st) => { X.run("Object.keys(masteryData).forEach(k=>delete masteryData[k]); masteryData.kP=[{id:'p1',subject:'Numbers',prompt:'1',status:'active',tier:'weekly'}]; masteryData.kP_custom_items=[]; masteryData.kP_settings={};");
    const uu = JSON.parse(J(MFP)); uu.enrolled = { kP: true }; uu.kidStage = { kP: { stage: st, knows: "", subject: "", map: "", ts: 1 } };
    X.run("Object.keys(unitStudies).forEach(k=>delete unitStudies[k])"); X.dev.set("__u", uu); X.run("unitStudies.math_fluency_path=__u; momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }");
    return X.dev.fn("_unitStageRowsHtml")(uu, ["kP"]); };
  { const a = mk(NEW, 4), b = mk(BASE, 4); let i = 0; while (i < b.length && a[i] === b[i]) i++; let j = 0; while (j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    const added = a.slice(i, a.length - j);
    ok("before the tap, a stage-4 kid's row is the baseline's plus the one ＋ Add line (Mom)", i + j === b.length && added.indexOf("＋ Add Tens and ones (22 cards)") > 0 && added.split("<button").length === 2 && added.split("<div").length === 2, added); }
  ok("a stage 1, 2 or 3 kid's row is the baseline's exactly (Mom)", [1, 2, 3].every(st => mk(NEW, st) === mk(BASE, st)));
  NEW.run("momModeActive=false; adminPinUnlocked=false"); BASE.run("momModeActive=false; adminPinUnlocked=false");
  ok("…and a kid looking at a stage-4 row sees the baseline's row exactly", (() => { mk(NEW, 4); mk(BASE, 4); NEW.run("momModeActive=false; adminPinUnlocked=false"); BASE.run("momModeActive=false; adminPinUnlocked=false");
    return NEW.dev.fn("_unitStageRowsHtml")(NEW.dev.get("unitStudies.math_fluency_path"), ["kP"]) === BASE.dev.fn("_unitStageRowsHtml")(BASE.dev.get("unitStudies.math_fluency_path"), ["kP"]); })());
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
  const u = JSON.parse(J(MFP)); u.enrolled = { sam: true, kP: true }; u.kidStage = { sam: { stage: 4 }, kP: { stage: 4 } }; us.math_fluency_path = u;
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
  o.sortDecks = J(W.dev.fn("sortDecks")(W.dev.fn("_sortItems")(kid), kid));
  o.beatDecks = W.dev.fn("beatDecks")(W.dev.fn("_beatItems")(kid), kid).join(",");
  o.sprint = W.dev.fn("sprintDrillPool")(kid, md[kid], W.dev.fn("mastDrillSettings")(), md.history).map(x => x.id).join(",");
  o.momsays = W.dev.fn("msaysPool")(kid).map(x => x.id).join(",");
  o.offered = W.dev.fn("gamesFor")(kid).map(g => g.key).join(",");
  o.jumble = W.dev.fn("ujDecks")(W.dev.fn("_ujItems")(kid), kid).join(",");   // 🧩 Unjumble: not in NSGAMES' list (see the notes)
  return o;
}
setupG(NEW); setupG(BASE); const gw0 = NEW.db.log.length;
const L = {}, Bz = {}; for (const k in KIDS) { L[k] = look(NEW, k); Bz[k] = look(BASE, k); }
ok("a path kid WITHOUT the pack: every game reader, Match / Memory decks, Sort it, Beat, both sprint readers and the games offered are byte for byte the baseline", J(L.kP) === J(Bz.kP), [L.kP, Bz.kP]);
ok("kids not on the path (with or without the cards): the baseline", J(L.kOff) === J(Bz.kOff) && J(L.kOffT) === J(Bz.kOffT));
const has = s => s.split(",").some(id => /^t\d+$/.test(id));
const OUT = ["which", "mole", "bingo", "truenot", "sort", "gofish", "jeop", "teach", "four", "sure", "kaboom", "cats", "nameall"];
ok("a path kid with the pack: no choose / sort / say-it game offers a Tens and Ones deck (Which one?, Whack-a-mole, Bingo, True / Not true, Sort it, Go Fish, Jeopardy, Teach it, Connect Four, Sure?, Kaboom, Categories, Name all)",
  OUT.every(g => !/Tens and Ones/.test(L.sam.decks[g])), OUT.map(g => g + ": " + L.sam.decks[g]));
ok("…and none of them hands the cards out (a game NSGAMES can't judge keeps its list only when it plays none of this kid's decks)",
  OUT.every(g => !has(L.sam.cards[g]) || L.sam.decks[g] === ""), OUT.filter(g => has(L.sam.cards[g])).map(g => g + ": " + L.sam.decks[g]));
ok("…Match and Memory (card ↔ its back: \"4 tens and 7 ones\" ↔ 47) have the Tens and Ones deck; Beat my time takes the cards",
  /Tens and Ones/.test(L.sam.cards["match/two"]) && /Tens and Ones/.test(L.sam.cards["memory/two"]) && has(L.sam.cards.beat) && /Tens and Ones/.test(L.sam.beatDecks), [L.sam.cards["match/two"], L.sam.beatDecks]);
ok("…same-pair Match / Memory (two of one picture) leave it out — the cards have no game tile picture", !/Tens and Ones/.test(L.sam.cards["match/same"]) && !/Tens and Ones/.test(L.sam.cards["memory/same"]));
ok("the sprint from drill items takes the cards (placevalue has speed)", has(L.sam.sprint) && /n1/.test(L.sam.sprint), L.sam.sprint);
ok("every other reader: the Numbers and Letters cards are where the baseline has them for this kid",
  Object.keys(L.sam.cards).filter(g => g.indexOf("/") < 0).every(g => L.sam.cards[g].split(",").filter(id => !/^t\d/.test(id)).join() === Bz.kP.cards[g].split(",").filter(id => !/^t\d/.test(id)).join()),
  Object.keys(L.sam.cards).filter(g => g.indexOf("/") < 0 && L.sam.cards[g].split(",").filter(id => !/^t\d/.test(id)).join() !== Bz.kP.cards[g].split(",").filter(id => !/^t\d/.test(id)).join()).map(g => g + ": " + L.sam.cards[g] + " | " + Bz.kP.cards[g]));
ok("Beat my time is newly offered (it now has a deck to play); no game disappears for this kid", L.sam.offered.split(",").indexOf("beat") >= 0 && Bz.kP.offered.split(",").indexOf("beat") < 0, [L.sam.offered, Bz.kP.offered]);
ok("found, not changed: Unjumble (not in NSGAMES' list) takes the 8 \"N: how many tens?\" fronts as sentences for a reader — as it already does the path's \"Which is bigger: 12 or 15?\" cards",
  L.sam.jumble === "Tens and Ones" && Bz.kP.jumble === "" && cards.filter(c => NEW.run("ujIsSentence(" + J(c.name) + ")")).length === 8 && NEW.run("ujIsSentence(\"Which is bigger: 12 or 15?\")") === true);
ok("no game disappears for this kid", L.sam.offered.split(",").length >= Bz.kP.offered.split(",").length, [L.sam.offered, Bz.kP.offered]);
// Match's tiles: the card ↔ its back, the back from the kid's definitions
NEW.dev.set("masteryKid", "sam"); NEW.dev.set("__t", TO[12]);
ok("Match: \"4 tens and 7 ones\" pairs with a tile that says 47", NEW.run("__t.prompt") === "4 tens and 7 ones" && />47<\/span>/.test(NEW.run("_matchPairHtml(__t)")));
// the printed drill (PAPERDRILL, pinned — not changed): the tester reads the card, the answer beside it; off the kid's page
NEW.dev.set("__t2", TO[0]);
ok("the printed drill (not changed): the tester's sheet reads \"1 ten and 3 ones\" with 13 beside it; the deck is off the kid's page by default (no picture)",
  J(NEW.run("pdLine('sam',__t2)")) === J({ spell: false, pic: false, q: "1 ten and 3 ones", a: "13" }) && NEW.run("pdKidDeck('sam','Tens and Ones')") === "off");
const pd = (W, k) => { try { return W.dev.fn("pdNextList")(k, { iso: "2026-12-03", pn: 58 }).map(i => i.id).sort().join(","); } catch (e) { return "ERR " + e.message; } };
ok("the printed drill's list is the baseline's for every kid", ["sam", "kP", "kOff"].every(k => pd(NEW, k) === pd(BASE, k) && !/^ERR/.test(pd(NEW, k))));
// the notebook's number pages read the path's own stage cards (nsCardsFor) — the pack is not among them
ok("the notebook's number pages (nsCardsFor) see no pack card — the same list as the baseline", ["notebook", "drill", "games", "sprint"].every(sf =>
  J(NEW.run("nsCardsFor('sam','number','" + sf + "')")) === J(BASE.run("nsCardsFor('sam','number','" + sf + "')")) && !/Tens and Ones/.test(J(NEW.run("nsCardsFor('sam','number','" + sf + "')")))));
// 🧩 NSEXTRAS 2026-12-02: the chips now count the pack cards a kid has in the drill too; with those taken out they are the baseline's
ok("the kid row's 🧮 Number skills chips: the baseline's, plus the pack cards the kid has in the drill (NSEXTRAS)", NEW.run("(()=>{ const f=nsExtraHas; nsExtraHas=()=>[]; try{ return nsRowSkillsHtml(unitStudies.math_fluency_path,'sam',function(s){return s;}); } finally{ nsExtraHas=f; } })()") === BASE.run("nsRowSkillsHtml(unitStudies.math_fluency_path,'sam',function(s){return s;})")
  && (NEW.run("nsExtraHas('sam','number').filter(c=>masteryData.sam.some(i=>i.subject===c.deck&&i.prompt===c.name)).length") === 0 || NEW.run("nsRowSkillsHtml(unitStudies.math_fluency_path,'sam',function(s){return s;})") !== BASE.run("nsRowSkillsHtml(unitStudies.math_fluency_path,'sam',function(s){return s;})")));
ok("nothing was written by any of it", NEW.db.log.length === gw0);
// the table for the report
console.log("\n   game / sprint             Tens and Ones cards for the pack kid   (a kid off the path with the cards)");
OUT.concat(["beat"]).forEach(g => console.log("   " + (g + "                        ").slice(0, 24) + (has(L.sam.cards[g]) ? "IN " : "out") + "   (" + (has(L.kOffT.cards[g]) ? "IN" : "out") + ")"));
["match/two", "memory/two", "match/same", "memory/same"].forEach(g => console.log("   " + (g + "                        ").slice(0, 24) + (/Tens and Ones/.test(L.sam.cards[g]) ? "IN " : "out") + "   (" + (/Tens and Ones/.test(L.kOffT.cards[g]) ? "IN" : "out") + ")"));
console.log("   sprint: from drill items  " + (has(L.sam.sprint) ? "IN " : "out") + "   (" + (has(L.kOffT.sprint) ? "IN" : "out") + ")");
console.log("   jumble (Unjumble)         " + (/Tens and Ones/.test(L.sam.jumble) ? "IN " : "out") + "   (" + (/Tens and Ones/.test(L.kOffT.jumble) ? "IN" : "out") + ")");
console.log("   sprint: Mom says          " + (has(L.sam.momsays) ? "IN " : "out") + "   (" + (has(L.kOffT.momsays) ? "IN" : "out") + ")");
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

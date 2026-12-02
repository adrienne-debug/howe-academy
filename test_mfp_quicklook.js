// 👀 MFP_QUICKLOOK — Quick Look, an EXTRA PACK beside the stage on the 🧮 Math Fluency Path (PLAN_number_sense_2026-11-25.md §1e,
// §6b slice 5; her words 2026-12-01: "start these New Pre-K pages and decks: Quick Look (seeing small amounts at a glance)").
// Runs the WHOLE app (index.html's main script + games.js) in the demo-week sandbox, twice: this tree, and the baseline = this tree
// minus the feature (the MFP_QUICKLOOK block cut out, every hook line put back as it was). Made-up kids only (sam, kOff, kP).
//  · the cards: one per number 1–20, drawn in code — 1–5 several ways, 6–10 as "5 and some" (two colours), 11–20 on two ten-frames;
//  · the drill card: the dots show, the APP hides them after MFP_QL_FLASH_MS, no numeral in the page until 👀 Check, which works only
//    after the dots are gone; every other card kind builds byte for byte as the baseline; the ladder moves as for any card;
//  · the pack: nothing written before the tap; the tap = ONE update of that kid's Mastery; stage and unit record untouched; Mom and
//    Dad see the button, a kid does not; moving stage keeps the pack;
//  · games / sprints: Match, Memory, Beat and Sort it take the cards (picture ↔ numeral; "less than 5" / "5 and some" / "10 and
//    some"); every choose / say-it game and both sprint readers leave them out; a kid without the pack is byte for byte the baseline.
// run: node test_mfp_quicklook.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const J = v => JSON.stringify(v);
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), GJS = fs.readFileSync(path.join(__dirname, "games.js"), "utf8");
const HOOKS = [   // [file, the line with the hook, the line as it was ("" = a line added)]
  ["index.html", '      if(dk==="Quick Look") return "quicklook";   // 👀 MFP_QUICKLOOK 2026-12-01: the Quick Look pack\'s deck (its cards live in the code)', ""],
  ["index.html", '      if(typeof mfpQlRowHtml==="function") h+=mfpQlRowHtml(u,k,esc,btn);   // 👀 MFP_QUICKLOOK: Quick Look, the extra pack beside the stage', ""],
  ["index.html", '  if(area==="number"&&u&&typeof _mfpQlCards==="function") _mfpQlCards().forEach(c=>{ const id=MFP_QL_DECK+"\\u0001"+c.name; if(map[id]) return; const t=nsCardTags("number",MFP_QL_DECK,c); if(t) map[id]=t.forms; });   // 👀 MFP_QUICKLOOK: the Quick Look pack, tagged by the same rule', ""],
  ["index.html", '  if(it.subject==="Quick Look"&&typeof mqlTileVis==="function") return mqlTileVis(it);   // 👀 MFP_QUICKLOOK: a game tile is the dot picture, never the numeral', ""],
  ["index.html", '    if(typeof mqlIs==="function"&&mqlIs(it)){ c+=mqlSlideHtml(it,pn,!!secondLook)+_tallyH; } else   // 👀 MFP_QUICKLOOK: the dots show, the app hides them, the child says how many, then 👀 Check', ""],
  ["index.html", '    if(typeof mqlArm==="function") mqlArm(slideList[mastSlideIdx],pn,mastSlideIdx>=_slBase);   // 👀 MFP_QUICKLOOK: the shown card\'s look starts now', ""],
  ["index.html", '  if(typeof _mfpQlCards==="function") out.push({label:MFP_QL_LABEL,deck:MFP_QL_DECK,cards:_mfpQlCards()});', ""],   // 🧭 ROUTESEE 2026-12-02: its read-only "Running beside" line for the pack
  ["games.js", '    if(typeof mqlIs==="function"&&mqlIs(i)){ const b=mqlSortBin(i); if(b){ const g=back[d]||(back[d]={}), k=_sortNorm(b); (g[k]||(g[k]={key:k,label:b,ids:[]})).ids.push(i.id); } return; }   // 👀 MFP_QUICKLOOK: dot pictures sort into "less than 5" / "5 and some" / "10 and some"', ""],
  ["games.js", "  if(kind===\"pic\"||(typeof mqlIs===\"function\"&&mqlIs(it))) return '<span class=\"sort-vis\" style=\"pointer-events:none\">'+(_sortPic(it)||'')+'</span>';",
    "  if(kind===\"pic\") return '<span class=\"sort-vis\" style=\"pointer-events:none\">'+(_sortPic(it)||'')+'</span>';"],
  ["games.js", "      if(st.kind===\"pic\"||(typeof mqlIs===\"function\"&&mqlIs(it))) c+='<span class=\"sort-chip sort-chip-pic\"><span>'+(_sortPic(it)||'')+'</span></span>';",
    "      if(st.kind===\"pic\") c+='<span class=\"sort-chip sort-chip-pic\"><span>'+(_sortPic(it)||'')+'</span></span>';"],
  ["games.js", "function _sortSilent(it){ try{ return (typeof whichSilent===\"function\"&&whichSilent(it))||(typeof mqlIs===\"function\"&&mqlIs(it)); }catch(e){ return false; } }   // 👀 MFP_QUICKLOOK: never says how many",
    "function _sortSilent(it){ try{ return typeof whichSilent===\"function\"&&whichSilent(it); }catch(e){ return false; } }"]
];

// ── 0 · wiring ──
console.log("── wiring ──");
const bA = IDX.indexOf("// MFP_QUICKLOOK_START"), bB = IDX.indexOf("// MFP_QUICKLOOK_END\n"), BLOCK = IDX.slice(bA, bB + "// MFP_QUICKLOOK_END\n".length);
ok("one MFP_QUICKLOOK block, right after MFP_NUM100_END, inside STARTER_UNITS",
  bA > 0 && IDX.split("// MFP_QUICKLOOK_START").length === 2 && IDX.indexOf("// MFP_NUM100_END\n// MFP_QUICKLOOK_START") > 0 && bB < IDX.indexOf("// STARTER_UNITS_END"));
ok("its header is 6 lines or fewer, dated, quoting her words; the long notes live in NOTES_notebook_hub_blocks.md",
  BLOCK.split("\n").findIndex(l => !/^\/\//.test(l)) <= 6 && /2026-12-01/.test(BLOCK.split("\n")[1]) && /Quick Look \(seeing small amounts at a glance\)/.test(BLOCK)
  && fs.readFileSync(path.join(__dirname, "NOTES_notebook_hub_blocks.md"), "utf8").indexOf("## MFP_QUICKLOOK") >= 0);
ok("the look's length is ONE named value (MFP_QL_FLASH_MS = 2000) and the timer reads it — no other 2000 in the block",
  /const MFP_QL_LABEL="Quick Look", MFP_QL_DECK="Quick Look", MFP_QL_FLASH_MS=2000,/.test(BLOCK) && BLOCK.split("MFP_QL_FLASH_MS=").length === 2
  && /\},MFP_QL_FLASH_MS\);/.test(BLOCK) && BLOCK.replace("w3.org/2000/svg", "").split("2000").length === 2);
const FILES = { "index.html": IDX, "games.js": GJS };
ok("every hook line is there exactly once (" + HOOKS.filter(h => h[0] === "index.html").length + " in index.html, " + HOOKS.filter(h => h[0] === "games.js").length + " in games.js)",
  HOOKS.every(h => FILES[h[0]].split(h[1] + "\n").length === 2), HOOKS.filter(h => FILES[h[0]].split(h[1] + "\n").length !== 2).map(h => h[1].slice(0, 70)));
const strip = (f, s) => { if (f === "index.html") s = s.replace(BLOCK, ""); HOOKS.filter(h => h[0] === f).forEach(h => { s = s.replace(h[1] + "\n", () => h[2] ? h[2] + "\n" : ""); }); return s; };
const BI = strip("index.html", IDX), BG = strip("games.js", GJS);
ok("baseline = this tree minus the feature: nothing of it left (mql / MFP_QL / \"Quick Look\" deck)", !/mql|MFP_QL|MFP_QUICKLOOK|"Quick Look"/.test(BI + BG) && !/Quick Look/.test(BG));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
const ALL = BLOCK + HOOKS.map(h => h[1]).join("\n");
ok("no kid or family name in the block, the hooks or this test's kids", !NAMES.test(ALL));
ok("the ONE write: db.ref(\"mastery\").update(P.paths) in mfpQlAdd, behind db && !_dryRun()",
  (ALL.match(/db\.ref\(/g) || []).length === 1 && ALL.indexOf('if(typeof db!=="undefined"&&db&&!_dryRun()) db.ref("mastery").update(P.paths);') > 0
  && !/\.set\(|\.remove\(|\.transaction\(|\.update\((?!P\.paths)/.test(ALL));
ok("no 🔀; no Math.random (every picture is fixed)", ALL.indexOf("\u{1F500}") < 0 && ALL.indexOf("Math.random") < 0);
ok("no he / him / his / she / her in what a grown-up or a child reads", !/\b(he|him|his|she|her|hers)\b/i.test((BLOCK.match(/"[^"]*"/g) || []).concat(BLOCK.match(/'[^']*'/g) || []).join(" ")));
ok("the allowed-write list (test_currcard.js) names this tap beside its \"mastery\" entry",
  /"\\"mastery\\"",[^\n]*MFP_QUICKLOOK 2026-12-01/.test(fs.readFileSync(path.join(__dirname, "test_currcard.js"), "utf8")));

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mfpql-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
function boot(indexPath, gamesSrc) {
  const clock = S.makeClock(Date.parse("2026-11-30T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  vm.runInContext(gamesSrc, dev.ctx);
  return { dev, db, clock, sched, run: e => vm.runInContext(e, dev.ctx) };
}
const NEW = boot(path.join(__dirname, "index.html"), GJS), BASE = boot(path.join(dir, "index.html"), BG);
const MFP = NEW.dev.get("STARTER_UNITS").math_fluency_path();
const A = "#2563eb", B = "#ea580c";

// ── 1 · the cards and their pictures ──
console.log("\n── the cards ──");
const cards = NEW.run("_mfpQlCards()"), ways = n => NEW.run("mqlWays(" + n + ")");
ok("20 cards, one per number: 1 … 20, in that order", J(cards.map(c => c.name)) === J(Array.from({ length: 20 }, (_, i) => String(i + 1))));
ok("three sets, in order: 1–5 (5), 6–10 as 5 and some (5), 11–20 on ten-frames (10)",
  cards.slice(0, 5).every(c => c.family === "Quick look 1–5") && cards.slice(5, 10).every(c => c.family === "Quick look 6–10 · 5 and some") && cards.slice(10).every(c => c.family === "Quick look 11–20 · ten-frames"));
ok("ways: 1 → dice, five-frame · 2 → dice, line, five-frame · 3, 4, 5 → dice, line, five-frame, loose cluster · 6–10 → ten-frame, two dice · 11–20 → two ten-frames (37 pictures)",
  J(ways(1)) === J(["dice", "frame5"]) && J(ways(2)) === J(["dice", "line", "frame5"]) && [3, 4, 5].every(n => J(ways(n)) === J(["dice", "line", "frame5", "cluster"]))
  && [6, 7, 8, 9, 10].every(n => J(ways(n)) === J(["frame10", "dice2"])) && [11, 15, 20].every(n => J(ways(n)) === J(["frames"]))
  && cards.reduce((s, c) => s + ways(c.name).length, 0) === 37);
const dots = (svg, col) => (svg.match(new RegExp('<circle [^>]*fill="' + (col || "#[0-9a-f]+") + '"', "g")) || []).length;
let pics = 0; const picBad = [];
cards.forEach(c => ways(c.name).forEach(w => { const n = +c.name, s = NEW.run("mqlSvg(" + n + ",'" + w + "',300)"); pics++;
  const a = dots(s, A), b = dots(s, B), want = n <= 5 ? [n, 0] : n <= 10 ? [5, n - 5] : [10, n - 10];
  if (!/^<svg [^>]*viewBox/.test(s) || dots(s) !== n || a !== want[0] || b !== want[1] || s !== NEW.run("mqlSvg(" + n + ",'" + w + "',300)") || /<text/.test(s)) picBad.push(c.name + "/" + w + " " + a + "+" + b); }));
ok("every one of the 37 pictures: an inline SVG with exactly that many dots — 1–5 all blue; 6–10 five blue + the rest orange; 11–20 ten blue + the rest orange; no text; the same every time", pics === 37 && !picBad.length, picBad);
ok("no picture for a way a number doesn't have, or a number outside 1–20", NEW.run("mqlSvg(6,'line',300)") === "" && NEW.run("mqlSvg(21,'frames',300)") === "" && NEW.run("mqlSvg(1,'cluster',300)") === "");
ok("a tile is the same picture, game-sized (84 px at most)", /width="84"|height="71"/.test(NEW.run("mqlTileVis({subject:'Quick Look',prompt:'4'})")));
{ const seen = {}; const day0 = NEW.clock.now;
  for (let d = 0; d < 4; d++) { NEW.clock.now = day0 + d * 864e5; seen[NEW.run("mqlWay({subject:'Quick Look',prompt:'4'},0)")] = 1; }
  NEW.clock.now = day0;
  ok("the picture changes day to day: over 4 school days card 4 shows all 4 ways", Object.keys(seen).sort().join() === "cluster,dice,frame5,line", Object.keys(seen)); }
ok("Sort it's bins: 1–4 less than 5 · 5 sits out · 6–10 5 and some · 11–20 10 and some",
  J(cards.map(c => NEW.run("mqlSortBin({subject:'Quick Look',prompt:'" + c.name + "'})"))) === J(["less than 5", "less than 5", "less than 5", "less than 5", ""].concat(Array(5).fill("5 and some"), Array(10).fill("10 and some"))));
ok("tagged by rule: deck \"Quick Look\" → strand quicklook (say · make · match · sort; no choose, no speed)",
  J(NEW.run("nsCardTags('number','Quick Look',{name:'4',family:'Quick look 1–5'})")) === J({ strand: "quicklook", forms: ["say", "make", "match", "sort"] })
  && BASE.run("nsCardTags('number','Quick Look',{name:'4',family:'Quick look 1–5'})") === null);

// ── 2 · the drill card ──
console.log("\n── the drill card ──");
const bsA = IDX.indexOf("    const buildSlideCard=(it,secondLook)=>{"), bsB = IDX.indexOf("\n    };\n", bsA) + "\n    };\n".length;
const bsN = IDX.slice(bsA, bsB), bsO = BI.slice(BI.indexOf("    const buildSlideCard=(it,secondLook)=>{"), BI.indexOf("\n    };\n", BI.indexOf("    const buildSlideCard=(it,secondLook)=>{")) + "\n    };\n".length);
ok("the card hook comes before the flip / flash / Show me branches; the tally and the ✓ ✗ ~ / Shown Today buttons after it are the baseline's",
  bsN.indexOf("mqlSlideHtml") > 0 && bsN.indexOf("mqlSlideHtml") < bsN.indexOf('if(_catMode==="flip"') && bsN.indexOf("mqlSlideHtml") > bsN.indexOf("const _tallyH")
  && bsN.slice(bsN.indexOf("// Buttons based on mode and phase")) === bsO.slice(bsO.indexOf("// Buttons based on mode and phase")));
const mkBuild = (W, items, log, scores) => { W.dev.set("masteryKid", "sam"); W.dev.set("mastLogMode", !!log); W.dev.set("mastLogScores", scores || {}); W.dev.set("__items", items);
  return W.run("(function(items,pn,catE3){ const _bsFlipNone=0;\n" + (W === NEW ? bsN : bsO) + "\n return buildSlideCard; })(__items,57,{})"); };
const qc = (n, st, tier) => ({ id: "sam_ql_" + n, subject: "Quick Look", type: "quick look", prompt: String(n), review_mode: "flash", status: st || "active", tier: tier || "weekly", tally_dots: st === "introduction" ? 1 : 3, consecutive_correct: 0, cycle: 1, drop_count: 0 });
const OTHERS = [{ id: "o1", subject: "Numbers", prompt: "7", status: "active", tier: "weekly", review_mode: "flash" }, { id: "o2", subject: "Numbers", prompt: "8", status: "introduction", tier: "daily", tally_dots: 1, review_mode: "flash" },
  { id: "o3", subject: "Counting", prompt: "four", status: "active", tier: "weekly", review_mode: "flash" }, { id: "o4", subject: "Shapes", prompt: "Circle", status: "active", tier: "weekly", review_mode: "flash" },
  { id: "o5", subject: "Letters", prompt: "B", status: "introduction", tier: "daily", tally_dots: 2, review_mode: "flash" }, { id: "o6", subject: "Number Sense", prompt: "3 and ? make 5", answer: "2", status: "active", tier: "weekly", review_mode: "flash" },
  { id: "o7", subject: "Math Facts", prompt: "3 + 4", answer: "7", status: "introduction", tier: "daily", tally_dots: 0, review_mode: "flash" }, { id: "o8", subject: "Colors", prompt: "Red", status: "active", tier: "weekly", review_mode: "flash" }];
{ const it = OTHERS.concat([qc(4), qc(3, "introduction", "daily")]); let same = true; const diff = [];
  for (const log of [false, true]) for (const second of [false, true]) {
    const bN = mkBuild(NEW, it, log), bO = mkBuild(BASE, it, log);
    OTHERS.forEach(o => { const a = bN(o, second), b = bO(o, second); if (a !== b) { same = false; diff.push(o.subject + (log ? " log" : "") + (second ? " 2nd" : "")); } }); }
  ok("every other card kind (Numbers, Counting, Shapes, Letters, Number Sense, Math Facts, Colors · learning and on the ladder · practice and Log · first and second look) builds byte for byte as the baseline", same, diff); }
const vis = h => h.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/g, " ");
const mqlPart = h => { const i = h.indexOf("<div data-mql="); return i < 0 ? "" : h.slice(i, h.indexOf('<div class="mast-slide-tally">', i)); };
{ const it = [qc(4), qc(3, "introduction", "daily")];
  const card = mkBuild(NEW, it, false)(qc(4), false), part = mqlPart(card);
  ok("a Quick Look card on the screen: the dots (an SVG of 4), \"👀 Look!\", nothing else to read", dots(part) === 4 && /👀 Look!/.test(part) && !/\d/.test(vis(part)), vis(part));
  ok("…no numeral anywhere on the card while the dots show: no name line, no Trace it, no Show me tiles, no 🔊 / read-aloud, no 'tap to see'",
    !/mast-slide-name|mastTraceOpen|mastShowMeTap|ttsFlip|mast-flip-hint|data-tts/.test(card) && !/>\s*4\s*</.test(card.replace(/<svg[\s\S]*?<\/svg>/g, "")));
  const log = mkBuild(NEW, it, true);
  ok("Log mode: an on-the-ladder card keeps ✓ ✗ ~ and a learning card keeps 👁 Shown Today, as any card",
    /mastSlideScore\('sam_ql_4','c'\)/.test(log(qc(4), false)) && /mastSlideScore\('sam_ql_4','m'\)/.test(log(qc(4), false)) && /mastSlideShown\('sam_ql_3'\)/.test(log(qc(3, "introduction", "daily"), false)));
  ok("the slide's tally (days shown / ladder level) is there as on any card", /mast-slide-tally/.test(card) && /mast-slide-tally/.test(log(qc(3, "introduction", "daily"), false))); }
// the look: one timer, MFP_QL_FLASH_MS, the app hides it
{ const W = NEW, it = qc(4), seen = [];
  W.run("document.querySelectorAll=function(sel){ var m=/data-mql=\"([^\"]+)\"/.exec(sel); return m?[__el]:[]; }"); W.dev.set("__el", { innerHTML: "(was)" });
  W.dev.set("__it", it); let re = 0; W.dev.set("_mastRe", () => { re++; });
  const t0 = W.clock.now, before = W.sched.timers.size;
  ok("the shown card's look starts once (a second render doesn't restart it)", W.run("mqlArm(__it,57,false)") === true && W.run("mqlArm(__it,57,false)") === false && W.sched.timers.size === before + 1);
  const t = [...W.sched.timers.values()].pop();
  ok("…and ends MFP_QL_FLASH_MS (2 s) later", t.at - t0 === 2000 && W.run("MFP_QL_FLASH_MS") === 2000);
  ok("👀 Check does nothing while the dots are up", W.run("mqlCheck(_mqlKey(__it,57,false))") === false && re === 0);
  const flash = W.run("mqlSlideHtml(__it,57,false)");
  ok("during the look: the dots, no numeral, no Check", dots(flash) === 4 && !/\d/.test(vis(flash)) && !/mqlCheck/.test(flash));
  (async () => {
    await W.sched.run(t0 + 1999);
    const mid = W.run("_mqlSt[_mqlKey(__it,57,false)]");
    await W.sched.run(t0 + 2000);
    const el = W.dev.get("__el").innerHTML, hid = W.run("mqlSlideHtml(__it,57,false)");
    ok("at 1.999 s the dots are still up; at 2 s the APP has taken them away (the element on screen redrawn)", mid === "flash" && W.run("_mqlSt[_mqlKey(__it,57,false)]") === "hidden" && el !== "(was)" && !/<svg|<circle/.test(el));
    ok("hidden: no dots, no numeral — \"How many? Say it!\" and a 👀 Check button", !/<svg|<circle/.test(hid) && !/\d/.test(vis(hid)) && /How many\? Say it!/.test(hid) && /mqlCheck\(/.test(hid));
    ok("…a re-render keeps them hidden (the dots don't come back until the child answers)", !/<circle/.test(mkBuild(NEW, [it], false)(it, false)));
    ok("👀 Check (after the look): the dots come back WITH the numeral, the drill redraws", W.run("mqlCheck(_mqlKey(__it,57,false))") === true && re === 1
      && dots(W.run("mqlSlideHtml(__it,57,false)")) === 4 && />4<\/span>/.test(W.run("mqlSlideHtml(__it,57,false)")));
    ok("the 👀 one-more-look pass is a fresh look (its own key), in another of the card's ways", W.run("_mqlKey(__it,57,true)") !== W.run("_mqlKey(__it,57,false)")
      && W.run("mqlWay(__it,1)") !== W.run("mqlWay(__it,0)") && /Look!/.test(W.run("mqlSlideHtml(__it,57,true)")));
    ok("mqlArm ignores every other card (nothing scheduled)", (() => { const n = W.sched.timers.size; W.dev.set("__o", OTHERS[0]); return W.run("mqlArm(__o,57,false)") === false && W.sched.timers.size === n; })());
    part3();
  })().catch(e => { ok("the look ran", false, String(e && e.stack)); done(); });
}

function part3() {
  // ── 3 · the ladder: as for any card ──
  console.log("\n── the ladder ──");
  const run = (W, items, scores) => { W.dev.set("__I", JSON.parse(JSON.stringify(items))); W.dev.set("__S", scores); W.dev.set("masteryKid", "sam");
    W.run("masteryData.sam=__I; masteryData.sam_custom_items=" + J(Array.from({ length: 20 }, (_, i) => ({ cat: "Quick Look", name: String(i + 1) })).concat([{ cat: "Numbers", name: "9" }])) + "; masteryData.sam_settings={};");
    W.run("mastApplyScores(__I,__I.map(i=>({id:i.id})),__S,57,mastDrillSettings(),{autoPull:true,chain:false})"); return W.dev.get("__I"); };
  const strip2 = i => { const o = Object.assign({}, i); ["id", "subject", "type", "prompt"].forEach(k => delete o[k]); return J(o); };
  const num = (n, st, tier) => Object.assign(qc(n, st, tier), { id: "sam_n_" + n, subject: "Numbers", type: "numbers" });
  // (each card in its own run: the engine spreads cards of one level over days, so two cards saved together get different slots)
  for (const [what, sc] of [["✓", "c"], ["✗", "m"], ["~", "~"]]) {
    const a = run(NEW, [qc(4)], { sam_ql_4: sc })[0], b = run(NEW, [num(7)], { sam_n_7: sc })[0];
    ok(what + " moves a Quick Look card exactly as it moves a Numbers card (tier, streak, next due)", strip2(a) === strip2(b) && a.tier !== undefined, [a, b]); }
  { const rq = run(NEW, [Object.assign(qc(3, "introduction", "daily"), { tally_dots: 4 })], { sam_ql_3: "shown" }), rn = run(NEW, [Object.assign(num(8, "introduction", "daily"), { tally_dots: 4 })], { sam_n_8: "shown" });
    const ql3 = rq.find(i => i.id === "sam_ql_3"), n8 = rn.find(i => i.id === "sam_n_8"), q4 = rq.find(i => i.subject === "Quick Look" && i.prompt === "1"), r = rq;
    ok("a learning Quick Look card's Shown Today fills its dot and leaves learning as any card does", strip2(ql3) === strip2(n8), [ql3, n8]);
    ok("…and its open learning spot pulls the NEXT Quick Look card from the kid's list (\"1\" — the first one this kid hasn't got), a normal Quick Look card",
      !!q4 && q4.type === "quick look" && q4.status === "introduction" && q4.review_mode === "flash", r.map(i => i.subject + ":" + i.prompt + ":" + i.status)); }
  part4();
}

function part4() {
  // ── 4 · the pack on the kid's row ──
  console.log("\n── the pack ──");
  const W = NEW, esc = s => String(s), btn = () => "";
  const setup = (o) => { o = o || {};
    W.run("masteryData.sam=" + J(o.items || [{ id: "sam_n_1", subject: "Numbers", prompt: "1", status: "active", tier: "weekly" }]) + "; masteryData.sam_custom_items=" + J(o.bank || [{ cat: "Numbers", name: "1" }]) + "; masteryData.sam_settings=" + J(o.st || {}) + ";");
    const u = JSON.parse(JSON.stringify(MFP)); u.enrolled = { sam: true }; u.kidStage = { sam: { stage: 2, knows: "", subject: "", map: "", ts: 1 } };
    if (o.notEnrolled) delete u.enrolled.sam;
    W.run("Object.keys(unitStudies).forEach(k=>delete unitStudies[k])"); W.dev.set("__u", u); W.run("unitStudies.math_fluency_path=__u");
    W.run("momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }; confirm=function(){ return true; }; _dryRun=function(){ return false; }"); return u; };
  const row = () => W.dev.fn("mfpQlRowHtml")(W.dev.get("unitStudies.math_fluency_path"), "sam", esc, btn);
  const writes = () => W.db.log.slice();
  let u = setup(); const w0 = writes().length;
  ok("Mom sees \"＋ Add Quick Look (20 cards)\" on the kid's row, beside the stage", /＋ Add Quick Look \(20 cards\)/.test(row()) && /beside the stage/.test(row()));
  W.run("momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return true; }");
  ok("Dad (his own link) sees the same button", /＋ Add Quick Look/.test(row()));
  W.run("_kioskD=function(){ return false; }");
  ok("a kid at the screen sees nothing", row() === "");
  W.run("momModeActive=true; adminPinUnlocked=true");
  ok("other units' rows: \"\"", W.dev.fn("mfpQlRowHtml")({ id: "shapes_path", kidStage: { sam: { stage: 1 } }, enrolled: { sam: true } }, "sam", esc, btn) === "");
  setup({ notEnrolled: true }); ok("a kid with a stage but not on the path's roll: \"\" (and the tap does nothing)", row() === "" && (W.dev.fn("mfpQlAdd")("math_fluency_path", "sam"), writes().length === w0));
  u = setup();
  ok("drawing the row writes nothing", (row(), row(), writes().length === w0));
  W.run("confirm=function(q){ __asked=q; return false; }"); W.dev.fn("mfpQlAdd")("math_fluency_path", "sam");
  const asked = W.dev.get("__asked");
  ok("the tap asks first, in plain words (2 seconds, 1–5 first, the stage stays) — Cancel writes nothing",
    writes().length === w0 && /^Add Quick Look for Sam\? 20 cards go in a new Quick Look deck: dots show for 2 seconds, then hide, and Sam says how many\. 1–5 first, then 6–10 as “5 and some”, then 11–20 on ten-frames\. They start as learning spots open\. Sam stays on Numbers 11–20\.$/.test(asked), asked);
  W.run("momModeActive=false; adminPinUnlocked=false"); W.dev.fn("mfpQlAdd")("math_fluency_path", "sam");
  ok("no grown-up here: the tap does nothing", writes().length === w0);
  W.run("momModeActive=true; adminPinUnlocked=true; confirm=function(){ return true; }");
  const uBefore = J(W.dev.get("unitStudies.math_fluency_path"));
  W.dev.fn("mfpQlAdd")("math_fluency_path", "sam");
  const nw = writes().slice(w0);
  const want = Array.from({ length: 20 }, (_, i) => "sam_custom_items/" + (i + 1)).concat(["sam/1", "sam/2", "sam/3", "sam_settings/cat_instructions/Quick Look", "sam_settings/cat_instructions_kid/Quick Look"]);
  ok("the tap: ONE update at mastery/ — 20 list entries, 3 learning cards (the open learning spots), the deck's how-to; nothing else", nw.length === 1 && nw[0].op === "update" && nw[0].path === "mastery"
    && J(nw[0].keys.slice().sort()) === J(want.slice().sort()), nw.map(x => x.op + " " + x.path + " " + J(x.keys)));
  const g = p => W.db.get("mastery/" + p) || {};
  ok("…the cards written: Quick Look 1, 2, 3, learning, flash, type quick look; the list 1 … 20 in order",
    J([1, 2, 3].map(i => { const c = g("sam/" + i); return [c.subject, c.prompt, c.status, c.review_mode, c.type]; })) === J([1, 2, 3].map(n => ["Quick Look", String(n), "introduction", "flash", "quick look"]))
    && J(Array.from({ length: 20 }, (_, i) => g("sam_custom_items/" + (i + 1)).name)) === J(cards.map(c => c.name)));
  ok("the stage, the roll and the unit's record are untouched", J(W.dev.get("unitStudies.math_fluency_path")) === uBefore);
  ok("after the tap the row reads: 👀 Sam has Quick Look · 0 of 20 on the ladder · learning: 2 ways to see 1, 3 ways to see 2, 4 ways to see 3",
    /👀 Sam has Quick Look · 0 of 20 on the ladder · learning: 2 ways to see 1, 3 ways to see 2, 4 ways to see 3</.test(row()), row());
  ok("a second tap does nothing (nothing missing)", (W.dev.fn("mfpQlAdd")("math_fluency_path", "sam"), writes().length === w0 + 1));
  setup({ st: { cat_intro_max: { "Quick Look": 1 } } }); const w1 = writes().length; W.dev.fn("mfpQlAdd")("math_fluency_path", "sam");
  ok("learning spots respected: a deck limit of 1 → one learning card", writes().slice(w1)[0].keys.filter(k => /^sam\/\d+$/.test(k)).length === 1);
  setup({ items: [{ id: "x1", subject: "Quick Look", prompt: "1", status: "introduction", tier: "daily" }, { id: "x2", subject: "Quick Look", prompt: "2", status: "introduction", tier: "daily" }, { id: "x3", subject: "Quick Look", prompt: "3", status: "introduction", tier: "daily" }],
    bank: [], st: { cat_instructions: { "Quick Look": "ours" } } }); const w2 = writes().length; W.dev.fn("mfpQlAdd")("math_fluency_path", "sam");
  ok("three already learning → no new card, only the list; Mom's own how-to kept", writes().slice(w2)[0].keys.every(k => /^sam_custom_items\/\d+$/.test(k)) && writes().slice(w2)[0].keys.length === 20);
  // moving stage never removes pack cards
  setup(); W.dev.fn("mfpQlAdd")("math_fluency_path", "sam");
  const before = J((W.dev.get("masteryData").sam || []).filter(i => i && i.subject === "Quick Look")), bankB = J((W.dev.get("masteryData").sam_custom_items || []).filter(i => i && i.cat === "Quick Look"));
  try { W.dev.fn("unitStageMoveUp")("math_fluency_path", "sam"); } catch (e) {}
  const md = W.dev.get("masteryData");
  ok("➡ the next stage keeps every Quick Look card and list entry", W.dev.get("unitStudies.math_fluency_path").kidStage.sam.stage === 3
    && J((md.sam || []).filter(i => i && i.subject === "Quick Look")) === before && J((md.sam_custom_items || []).filter(i => i && i.cat === "Quick Look")) === bankB);
  // before the tap, the row is the baseline's but for this one line
  { const mk = X => { X.run("masteryData.kP=[{id:'p1',subject:'Numbers',prompt:'1',status:'active',tier:'weekly'}]; masteryData.kP_custom_items=[]; masteryData.kP_settings={};");
      const uu = JSON.parse(JSON.stringify(MFP)); uu.enrolled = { kP: true }; uu.kidStage = { kP: { stage: 1, knows: "", subject: "", map: "", ts: 1 } };
      X.run("Object.keys(unitStudies).forEach(k=>delete unitStudies[k])"); X.dev.set("__u", uu); X.run("unitStudies.math_fluency_path=__u; momModeActive=true; adminPinUnlocked=true");
      return X.dev.fn("_unitStageRowsHtml")(uu, ["kP"]); };
    const a = mk(NEW), b = mk(BASE); let i = 0; while (i < b.length && a[i] === b[i]) i++; let j = 0; while (j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    const added = a.slice(i, a.length - j);
    ok("before the tap, a path kid's row is the baseline's plus the one ＋ Add line (Mom)", i + j === b.length && added.indexOf("＋ Add Quick Look (20 cards)") > 0 && added.split("<button").length === 2 && added.split("<div").length === 2, added);
    NEW.run("momModeActive=false; adminPinUnlocked=false; _kioskD=function(){ return false; }"); BASE.run("momModeActive=false; adminPinUnlocked=false");
    ok("…and a kid looking at it sees the baseline's row exactly", (() => { const uu = NEW.dev.get("unitStudies.math_fluency_path"); return NEW.dev.fn("_unitStageRowsHtml")(uu, ["kP"]) === BASE.dev.fn("_unitStageRowsHtml")(BASE.dev.get("unitStudies.math_fluency_path"), ["kP"]); })()); }
  part5();
}

function part5() {
  // ── 5 · games and sprints ──
  console.log("\n── games and sprints ──");
  const READERS = { gofish: "_gfItems", bingo: "_bingoItems", sort: "_sortItems", mole: "_moleItems", jeop: "_jpItems", teach: "_teachItems", four: "_c4Items",
    beat: "_beatItems", truenot: "_tnItems", sure: "_sureItems", cats: "_catsItems", kaboom: "_kbItems", nameall: "_naItems" };
  const NUMS = Array.from({ length: 10 }, (_, i) => ({ id: "n" + (i + 1), subject: "Numbers", type: "numbers", prompt: String(i + 1), review_mode: "flash", status: "active", tier: "weekly", placed: true, tally_dots: 5, next_due: 9 }));
  const LET = "ABCDEFGH".split("").map(p => ({ id: "L" + p, subject: "Letters", prompt: p, status: "active", tier: "weekly" }));
  const QL = Array.from({ length: 20 }, (_, i) => Object.assign(qc(i + 1), { id: "q" + (i + 1), next_due: 9 }));
  const KIDS = { sam: [true, true], kP: [true, false], kOff: [false, false], kOffQ: [false, true] };
  function setup(W) {
    const md = W.dev.get("masteryData"), us = W.dev.get("unitStudies");
    for (const k in KIDS) { md[k] = JSON.parse(JSON.stringify(NUMS.concat(LET, KIDS[k][1] ? QL : []))); md[k + "_settings"] = { gate_tier: "weekly", sprint_default: true }; md[k + "_custom_items"] = []; }
    md.history = {};
    Object.keys(us).forEach(k => delete us[k]);
    const u = JSON.parse(JSON.stringify(MFP)); u.enrolled = { sam: true, kP: true }; u.kidStage = { sam: { stage: 1 }, kP: { stage: 1 } }; us.math_fluency_path = u;
    W.run("_nsgMap=null; momModeActive=true; adminPinUnlocked=true");
  }
  function look(W, kid) {
    W.dev.set("masteryKid", kid); W.dev.set("sprintDeckScope", null); W.dev.set("sprintDeck", "__all__"); const md = W.dev.get("masteryData"), o = { cards: {}, decks: {} };
    for (const g of ["which", "mole", "bingo", "truenot", "gofish", "jeop", "teach", "four", "sure", "kaboom", "cats", "nameall", "sort", "beat"]) {   // each game's own deck list, as the game asks for it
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
    return o;
  }
  setup(NEW); setup(BASE); const w0 = NEW.db.log.length;
  const L = {}, Bz = {}; for (const k in KIDS) { L[k] = look(NEW, k); Bz[k] = look(BASE, k); }
  ok("a path kid WITHOUT the pack: every game reader, Match / Memory decks, Sort it, Beat, both sprint readers and the games offered are byte for byte the baseline", J(L.kP) === J(Bz.kP), [L.kP, Bz.kP]);
  ok("a kid not on the path: the baseline", J(L.kOff) === J(Bz.kOff));
  const has = (s) => s.split(",").some(id => /^q\d+$/.test(id));
  const CHOOSE_SAY = ["which", "mole", "bingo", "truenot", "gofish", "jeop", "teach", "four", "sure", "kaboom", "cats", "nameall"];
  ok("a path kid with the pack: no choose / say-it game offers a Quick Look deck (Which one?, Whack-a-mole, Bingo, True / Not true, Go Fish, Jeopardy, Teach it, Connect Four, Sure?, Kaboom, Categories, Name all)",
    CHOOSE_SAY.every(g => !/Quick Look/.test(L.sam.decks[g])), CHOOSE_SAY.map(g => g + ": " + L.sam.decks[g]));
  ok("…and every one of them but Categories drops the cards themselves; Categories can't play this kid's decks at all, so NSGAMES leaves its list as it was (it offers no deck)",
    CHOOSE_SAY.filter(g => g !== "cats").every(g => !has(L.sam.cards[g])) && L.sam.decks.cats === "" && Bz.kP.decks.cats === "", CHOOSE_SAY.filter(g => has(L.sam.cards[g])));
  ok("…Match and Memory (picture ↔ numeral) have the Quick Look deck; Sort it and Beat my time take the cards",
    /Quick Look/.test(L.sam.cards["match/two"]) && /Quick Look/.test(L.sam.cards["memory/two"]) && has(L.sam.cards.sort) && has(L.sam.cards.beat) && /Quick Look/.test(L.sam.beatDecks), [L.sam.cards["match/two"], L.sam.beatDecks]);
  const sd = JSON.parse(L.sam.sortDecks)["Quick Look"];
  ok("Sort it's Quick Look deck: bins 10 and some (10), 5 and some (5), less than 5 (4); 5 sits out",
    sd && sd.kind === "back" && J(sd.bins.map(b => b.label + ":" + b.ids.length)) === J(["10 and some:10", "5 and some:5", "less than 5:4"]) && !sd.bins.some(b => b.ids.indexOf("q5") >= 0), sd);
  ok("both sprint readers (From drill items, 🗣 Mom says) leave the Quick Look cards out — quicklook has no speed form",
    !has(L.sam.sprint) && !has(L.sam.momsays) && /n1/.test(L.sam.sprint), [L.sam.sprint, L.sam.momsays]);
  ok("Sort it: the baseline kid had no deck to sort (its list kept as it was); with the pack it has exactly one, Quick Look — so NSGAMES now drops the Numbers cards from Sort's list, as its rule says (numerals are not a sort skill)",
    J(Object.keys(JSON.parse(Bz.kP.sortDecks))) === "[]" && J(Object.keys(JSON.parse(L.sam.sortDecks))) === J(["Quick Look"]) && !/\bn\d/.test(L.sam.cards.sort) && /\bn1\b/.test(Bz.kP.cards.sort));
  ok("every other reader: the Numbers and Letters cards are where the baseline has them for this kid",
    Object.keys(L.sam.cards).filter(g => g.indexOf("/") < 0 && g !== "sort").every(g => L.sam.cards[g].split(",").filter(id => !/^q/.test(id)).join() === Bz.kP.cards[g].split(",").filter(id => !/^q/.test(id)).join()),
    Object.keys(L.sam.cards).filter(g => g.indexOf("/") < 0 && L.sam.cards[g].split(",").filter(id => !/^q/.test(id)).join() !== Bz.kP.cards[g].split(",").filter(id => !/^q/.test(id)).join()).map(g => g + ": " + L.sam.cards[g] + " | " + Bz.kP.cards[g]));
  ok("no game disappears for this kid", L.sam.offered === Bz.kP.offered || L.sam.offered.split(",").length >= Bz.kP.offered.split(",").length, [L.sam.offered, Bz.kP.offered]);
  // the tiles a child sees
  NEW.dev.set("masteryKid", "sam"); NEW.dev.set("__q", QL[6]);
  const pair = NEW.run("_matchPairHtml(__q)"), face = NEW.run("_sortFace(__q,'back')");
  ok("Match: the word tile is the numeral (7), its pair tile is the dot picture (7 dots, no numeral)", NEW.run("__q.prompt") === "7" && dots(pair) === 7 && !/\d/.test(vis(pair)));
  ok("Sort it: the card is the dot picture (never the numeral) and picking it up says nothing", dots(face) === 7 && !/\d/.test(vis(face)) && NEW.run("_sortSilent(__q)") === true
    && NEW.run("_sortSilent({subject:'Numbers',prompt:'7'})") === BASE.run("_sortSilent({subject:'Numbers',prompt:'7'})"));
  ok("every other card's game tile and Sort face is the baseline's", OTHERS.every(o => { NEW.dev.set("__o", o); BASE.dev.set("__o", o);
    return NEW.run("_smTileVis(__o)") === BASE.run("_smTileVis(__o)") && NEW.run("_smTileVis(__o,true)") === BASE.run("_smTileVis(__o,true)") && NEW.run("_sortFace(__o,'back')") === BASE.run("_sortFace(__o,'back')"); }));
  // the printed drill is not touched by this piece (a question for Mom — see the notes): every kid's printed list is the baseline's
  NEW.dev.set("masteryKid", "sam"); BASE.dev.set("masteryKid", "sam");
  const pd = (W, k) => { try { return W.dev.fn("pdNextList")(k, { iso: "2026-12-02", pn: 58 }).map(i => i.id).sort().join(","); } catch (e) { return "ERR " + e.message; } };
  ok("the printed drill (PAPERDRILL) is untouched: every kid's printed list is the baseline's", ["sam", "kP", "kOff"].every(k => pd(NEW, k) === pd(BASE, k) && !/^ERR/.test(pd(NEW, k))));
  ok("nothing was written by any of it", NEW.db.log.length === w0);
  // the table for the report
  console.log("\n   game / sprint             Quick Look cards for the pack kid   (baseline: no tags)");
  CHOOSE_SAY.concat(["sort", "beat"]).forEach(g => console.log("   " + (g + "                        ").slice(0, 24) + (has(L.sam.cards[g]) ? "IN " : "out") + "   (" + (has(Bz.sam.cards[g]) ? "IN" : "out") + ")"));
  ["match/two", "memory/two", "match/same", "memory/same"].forEach(g => console.log("   " + (g + "                        ").slice(0, 24) + (/Quick Look/.test(L.sam.cards[g]) ? "IN " : "out") + "   (" + (/Quick Look/.test(Bz.sam.cards[g]) ? "IN" : "out") + ")"));
  console.log("   sprint: from drill items  " + (has(L.sam.sprint) ? "IN " : "out") + "   (" + (has(Bz.sam.sprint) ? "IN" : "out") + ")");
  console.log("   sprint: Mom says          " + (has(L.sam.momsays) ? "IN " : "out") + "   (" + (has(Bz.sam.momsays) ? "IN" : "out") + ")");
  done();
}
function done() { console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0); }

// 🧮 NSGAMES — games use the number skills (number sense slice 3, step 4 of PLAN_number_sense_2026-11-25.md §6a; her "start both",
// 2026-11-30). For a kid ON the 🧮 Math Fluency Path, a path card stays in a game only when its skill (NSSOURCE strand) comes in the
// form that game is answered in (choose · match · sort); the see-it-say-it games (the drill's own form) leave path cards out. A game
// never loses its last deck to this rule. Runs the WHOLE app (index.html's main script + games.js) in the demo-week sandbox, twice:
// this tree, and the baseline = this tree minus the feature (the NSGAMES block cut out, every hook line put back as it was).
// Made-up kids only:
//   k1 stage 1 + a Letters deck · k3 stage 3 + Letters · k6 stage 6, everything passed off + Letters · k1n stage 1, number decks only ·
//   kOff the same cards as k3 but NOT on the path · kRen on the path in a family whose copy renamed its decks (unknown to the code).
// Checks: the hooks are exactly these lines; kOff, kRen, a family without the unit and every Letters card are byte for byte the
// baseline; the before/after per game for k1 / k3 / k6 / k1n; no game list changes; the 🎮 Games grid's controls are unchanged;
// nothing is written.   run: node test_ns_games.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), GJS = fs.readFileSync(path.join(__dirname, "games.js"), "utf8");
const HOOKS = [   // [file, the line with the hook, the line as it was]
  ["index.html",
   "  let items=masteryData[masteryKid]||[]; if(!Array.isArray(items)) items=Object.values(items); if(typeof nsGameItems===\"function\") items=nsGameItems(masteryKid,items,(typeof matchStyle!==\"undefined\"&&matchStyle===\"memory\")?\"memory\":\"match\");   // 🧮 NSGAMES",
   "  let items=masteryData[masteryKid]||[]; if(!Array.isArray(items)) items=Object.values(items);"],
  ["index.html",
   "  let items=masteryData[masteryKid]||[]; if(!Array.isArray(items)) items=Object.values(items); if(typeof nsGameItems===\"function\") items=nsGameItems(masteryKid,items,(typeof matchStyle!==\"undefined\"&&matchStyle===\"memory\")?\"memory\":\"match\");   // 🧮 NSGAMES",
   "  let items=masteryData[masteryKid]||[]; if(!Array.isArray(items)) items=Object.values(items);"],
  ["index.html",
   "  const items=(typeof nsGameItems===\"function\")?nsGameItems(masteryKid,_whichItems(),\"which\"):_whichItems();   // 🧮 NSGAMES",
   "  const items=_whichItems();"],
  ["index.html",
   "  const items=(typeof nsGameItems===\"function\")?nsGameItems(masteryKid,_whichItems(),\"which\"):_whichItems(), modes=whichDeckModes(items), decks=Object.keys(modes).sort();   // 🧮 NSGAMES",
   "  const items=_whichItems(), modes=whichDeckModes(items), decks=Object.keys(modes).sort();"],
  ["index.html",
   "function _gamesItems(k,key){ let it=(masteryData||{})[k]||[]; if(!Array.isArray(it)) it=Object.values(it); if(typeof cpmcItems===\"function\") it=cpmcItems(k,it); if(typeof nsGameItems===\"function\") it=nsGameItems(k,it,key); return it; }   // 🏫 CPMYCLASS: his Envirothon decks only while \"🎮 Games, just Envirothon\" is on (the same array otherwise)",
   "function _gamesItems(k){ let it=(masteryData||{})[k]||[]; if(!Array.isArray(it)) it=Object.values(it); if(typeof cpmcItems===\"function\") it=cpmcItems(k,it); return it; }   // 🏫 CPMYCLASS: his Envirothon decks only while \"🎮 Games, just Envirothon\" is on (the same array otherwise)"],
  ["index.html",
   "function gamesFor(k){ return GAMES_LIST.filter(g=>{ try{ return (typeof nsGameWith===\"function\"?nsGameWith:(_k,f)=>f())(g.key,()=>!!g.available(k)&&(typeof gameDeckAny!==\"function\"||gameDeckAny(k,g))); }catch(e){ return false; } }); }   // 🎮 GAMEGRID: every deck off → the game isn't offered",
   "function gamesFor(k){ return GAMES_LIST.filter(g=>{ try{ return !!g.available(k)&&(typeof gameDeckAny!==\"function\"||gameDeckAny(k,g)); }catch(e){ return false; } }); }   // 🎮 GAMEGRID: every deck off → the game isn't offered"],
  ["index.html",
   "  _gdRaw=true; try{ const d=(typeof nsGameWith===\"function\")?nsGameWith(g.key,()=>fn(k)):fn(k); return Array.isArray(d)?d.map(String):[]; }catch(e){ return []; } finally{ _gdRaw=false; }   // 🧮 NSGAMES: this game's own number rule",
   "  _gdRaw=true; try{ const d=fn(k); return Array.isArray(d)?d.map(String):[]; }catch(e){ return []; } finally{ _gdRaw=false; }"],
  ["games.js",
   "function _gfItems(kid){ let items=(typeof masteryData!==\"undefined\"&&masteryData&&masteryData[kid||masteryKid])||[]; if(!Array.isArray(items)) items=Object.values(items); return (typeof nsGameItems===\"function\")?nsGameItems(kid||masteryKid,items,\"gofish\"):items; }   // 🧮 NSGAMES",
   "function _gfItems(kid){ let items=(typeof masteryData!==\"undefined\"&&masteryData&&masteryData[kid||masteryKid])||[]; if(!Array.isArray(items)) items=Object.values(items); return items; }"],
  ["games.js",
   "function _bingoItems(kid){ let items=(typeof masteryData!==\"undefined\"&&masteryData&&masteryData[kid||masteryKid])||[]; if(!Array.isArray(items)) items=Object.values(items); return (typeof nsGameItems===\"function\")?nsGameItems(kid||masteryKid,items,\"bingo\"):items; }   // 🧮 NSGAMES",
   "function _bingoItems(kid){ let items=(typeof masteryData!==\"undefined\"&&masteryData&&masteryData[kid||masteryKid])||[]; if(!Array.isArray(items)) items=Object.values(items); return items; }"],
  ["games.js",
   "function _sortItems(kid){ let items=(typeof masteryData!==\"undefined\"&&masteryData&&masteryData[kid||masteryKid])||[]; if(!Array.isArray(items)) items=Object.values(items); return (typeof nsGameItems===\"function\")?nsGameItems(kid||masteryKid,items,\"sort\"):items; }   // 🧮 NSGAMES",
   "function _sortItems(kid){ let items=(typeof masteryData!==\"undefined\"&&masteryData&&masteryData[kid||masteryKid])||[]; if(!Array.isArray(items)) items=Object.values(items); return items; }"],
  ["games.js",
   "function _moleItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"mole\"):[]; }   // 🧮 NSGAMES",
   "function _moleItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _jpItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"jeop\"):[]; }   // 🧮 NSGAMES",
   "function _jpItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _teachItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"teach\"):[]; }   // 🧮 NSGAMES",
   "function _teachItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _c4Items(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"four\"):[]; }   // 🧮 NSGAMES",
   "function _c4Items(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _beatItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"beat\"):[]; }   // 🧮 NSGAMES",
   "function _beatItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _tnItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"truenot\"):[]; }   // 🧮 NSGAMES",
   "function _tnItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _sureItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"sure\"):[]; }   // 🧮 NSGAMES",
   "function _sureItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _catsItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"cats\"):[]; }   // 🧮 NSGAMES",
   "function _catsItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _kbItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"kaboom\"):[]; }   // 🧮 NSGAMES",
   "function _kbItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"],
  ["games.js",
   "function _naItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid,\"nameall\"):[]; }   // 🧮 NSGAMES",
   "function _naItems(kid){ return (typeof _gamesItems===\"function\")?_gamesItems(kid||masteryKid):[]; }"]
];

console.log("── wiring ──");
const bA = IDX.indexOf("// NSGAMES_START"), bB = IDX.indexOf("// NSGAMES_END\n"), BLOCK = IDX.slice(bA, bB + "// NSGAMES_END\n".length);
ok("one NSGAMES block, right after GAMEGRID_END", bA > 0 && IDX.split("// NSGAMES_START").length === 2 && IDX.indexOf("// GAMEGRID_END\n// NSGAMES_START") > 0);
ok("NSSOURCE is still directly after UNIT_STAGES_END", IDX.indexOf("// UNIT_STAGES_END\n// NSSOURCE_START") > 0);
const FILES = { "index.html": IDX, "games.js": GJS };
ok("every hook line is there exactly once (" + HOOKS.length + ": " + HOOKS.filter(h => h[0] === "index.html").length + " in index.html, " + HOOKS.filter(h => h[0] === "games.js").length + " in games.js)",
  HOOKS.every(h => FILES[h[0]].split(h[1] + "\n").length - 1 === HOOKS.filter(x => x[0] === h[0] && x[1] === h[1]).length),   // Match's two readers carry the same line
  HOOKS.filter(h => FILES[h[0]].split(h[1] + "\n").length - 1 !== HOOKS.filter(x => x[0] === h[0] && x[1] === h[1]).length).map(h => h[1].slice(0, 60)));
const strip = (f, s) => { if (f === "index.html") s = s.replace(BLOCK, ""); HOOKS.filter(h => h[0] === f).forEach(h => { s = s.replace(h[1] + "\n", () => h[2] + "\n"); }); return s; };
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the block or the hook lines", !NAMES.test(BLOCK) && HOOKS.every(h => !NAMES.test(h[1])));
ok("no Firebase write in the block or the hooks", !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(BLOCK + HOOKS.map(h => h[1]).join("\n")));
ok("no 🔀", BLOCK.indexOf("\u{1F500}") < 0 && HOOKS.every(h => h[1].indexOf("\u{1F500}") < 0));
ok("the 🎮 Games grid's controls are unchanged: gameDeckOn / gameDeckSet / gameDeckReset / gameDecksHtml are byte for byte the baseline's",
  ["gameDeckOn", "gameDeckSet", "gameDeckReset", "gameDecksHtml"].every(n => { const f = s => { const i = s.indexOf("function " + n + "("); return s.slice(i, s.indexOf("\n}\n", i) + 3); }; return f(IDX) === f(strip("index.html", IDX)); }));

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nsgames-"));
fs.writeFileSync(path.join(dir, "index.html"), strip("index.html", IDX));
function boot(indexPath, gamesSrc) {
  const clock = S.makeClock(Date.parse("2026-11-30T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  vm.runInContext(gamesSrc, dev.ctx);
  return { dev, db };
}
const NEW = boot(path.join(__dirname, "index.html"), GJS), BASE = boot(path.join(dir, "index.html"), strip("games.js", GJS));
const MFP = NEW.dev.get("STARTER_UNITS").math_fluency_path();
function cardsTo(n, passed) {
  const out = []; let i = 0;
  MFP.decks.forEach(d => (d.cards || []).forEach(c => { if (+c.stage > n) return;
    const it = { id: "n" + (i++), subject: d.key, type: d.key.toLowerCase(), prompt: String(c.name), review_mode: "flash", status: "active", tier: passed ? "graduated" : "weekly", placed: true, tally_dots: 5, next_due: 9 };
    if (c.def != null) it.answer = String(c.def); out.push(it); }));
  return out;
}
const LETTERS = "ABCDEFGH".split("").map(p => ({ id: "L" + p, subject: "Letters", prompt: p, status: "active", tier: "weekly" }));
const KIDS = { k1: [1, false, true], k3: [3, false, true], k6: [6, true, true], k1n: [1, false, false], kOff: [3, false, true], kRen: [3, false, true] };
function setup(W, opt) {
  opt = opt || {};
  const md = W.dev.get("masteryData"), us = W.dev.get("unitStudies");
  for (const k in KIDS) { const [n, passed, lt] = KIDS[k]; md[k] = cardsTo(n, passed).concat(lt ? JSON.parse(JSON.stringify(LETTERS)) : []); md[k + "_settings"] = { gate_tier: "weekly" }; }
  Object.keys(us).forEach(k => delete us[k]);
  if (!opt.noUnit) {
    const u = JSON.parse(JSON.stringify(MFP));
    u.enrolled = { k1: true, k3: true, k6: true, k1n: true }; u.kidStage = { k1: { stage: 1 }, k3: { stage: 3 }, k6: { stage: 6 }, k1n: { stage: 1 } };
    us.math_fluency_path = u;
  }
}
const READERS = { gofish: "_gfItems", bingo: "_bingoItems", sort: "_sortItems", mole: "_moleItems", jeop: "_jpItems", teach: "_teachItems", four: "_c4Items",
  beat: "_beatItems", truenot: "_tnItems", sure: "_sureItems", cats: "_catsItems", kaboom: "_kbItems", nameall: "_naItems", ship: "_shipItems", jumble: "_ujItems",
  dump: "_dumpItems", hang: "_hmItems", jigsaw: "_jigItems", train: "_trainItems" };
function look(W, kid) {
  W.dev.set("masteryKid", kid);
  const GL = W.dev.get("GAMES_LIST"), can = W.dev.fn("gameDeckCan"), o = { offered: W.dev.fn("gamesFor")(kid).map(g => g.key), grid: {}, cards: {}, html: "" };
  GL.forEach(g => { o.grid[g.key] = can(kid, g).join(","); });
  for (const [g, fn] of Object.entries(READERS)) o.cards[g] = W.dev.fn(fn)(kid).map(x => x.id).join(",");
  o.cards.which = vm.runInContext("(typeof nsGameItems==='function'?nsGameItems(masteryKid,_whichItems(),'which'):_whichItems()).map(x=>x.id).join(',')", W.dev.ctx);
  for (const mode of ["two", "same"]) for (const st of ["match", "memory"]) { W.dev.set("matchPairMode", mode); W.dev.set("matchStyle", st); o.cards[st + "/" + mode] = W.dev.fn("mastMatchDecks")().join(","); }
  W.dev.set("matchStyle", "match"); W.dev.set("matchPairMode", "two");
  W.dev.momOn(); o.html = W.dev.fn("gameDecksHtml")(kid);
  return o;
}
const byDeck = (W, kid, ids) => { const md = W.dev.get("masteryData")[kid], m = {}; ids.split(",").filter(Boolean).forEach(id => { const it = md.find(x => x.id === id); m[it.subject] = (m[it.subject] || 0) + 1; }); return m; };
setup(NEW); setup(BASE);
const writes0 = NEW.db.log.length;
const L = {}, B = {}; for (const k in KIDS) { L[k] = look(NEW, k); B[k] = look(BASE, k); }

console.log("\n── kids the rule doesn't touch: byte for byte the baseline ──");
ok("a kid NOT on the path (same cards as the stage-3 kid): every game list, grid, reader and the grid's page are the baseline's", JSON.stringify(L.kOff) === JSON.stringify(B.kOff));
ok("a family whose copy renamed its decks (the code doesn't know the cards): the baseline", (() => {
  const ren = k => "Our " + k, back = k => k.replace(/^Our /, "");
  [NEW, BASE].forEach(W => { const u = W.dev.get("unitStudies").math_fluency_path; u.decks.forEach(d => { d.key = ren(d.key); }); u.enrolled.kRen = true; u.kidStage.kRen = { stage: 3 };
    W.dev.get("masteryData").kRen.forEach(i => { if (i.subject !== "Letters") i.subject = ren(i.subject); }); });
  vm.runInContext("_nsgMap=null", NEW.dev.ctx);
  const a = JSON.stringify(look(NEW, "kRen")), b = JSON.stringify(look(BASE, "kRen"));
  [NEW, BASE].forEach(W => { const u = W.dev.get("unitStudies").math_fluency_path; u.decks.forEach(d => { d.key = back(d.key); }); delete u.enrolled.kRen; delete u.kidStage.kRen;
    W.dev.get("masteryData").kRen.forEach(i => { i.subject = back(i.subject); }); });
  vm.runInContext("_nsgMap=null", NEW.dev.ctx);
  return a === b; })());
ok("for a kid not on the path the games get the SAME array (nothing copied)", vm.runInContext("(()=>{ const a=masteryData.kOff; return ['match','which','mole','jeop','sort'].every(g=>nsGameItems('kOff',a,g)===a); })()", NEW.dev.ctx));
ok("a game the rule doesn't list (Battleship, Unjumble, Brain Dump, Hangman, Picture Puzzle, ABC Train) reads exactly as before for every kid",
  Object.keys(KIDS).every(k => ["ship", "jumble", "dump", "hang", "jigsaw", "train"].every(g => L[k].cards[g] === B[k].cards[g])));
ok("every Letters card stays in every game for every kid", Object.keys(KIDS).every(k => Object.keys(L[k].cards).filter(g => g.indexOf("/") < 0).every(g =>
  B[k].cards[g].split(",").filter(id => /^L/.test(id)).join() === L[k].cards[g].split(",").filter(id => /^L/.test(id)).join())));
ok("no game list changes for any kid (a game never disappears because of this rule)", Object.keys(KIDS).every(k => L[k].offered.join() === B[k].offered.join()),
  Object.keys(KIDS).filter(k => L[k].offered.join() !== B[k].offered.join()));
ok("a family without the unit: the baseline", (() => { setup(NEW, { noUnit: true }); setup(BASE, { noUnit: true });
  const r = ["k1", "k3", "k6"].every(k => JSON.stringify(look(NEW, k)) === JSON.stringify(look(BASE, k))); setup(NEW); setup(BASE); return r; })());

console.log("\n── what changes for a kid on the path (before → after) ──");
const SAY = ["gofish", "jeop", "teach", "four", "sure", "kaboom", "cats", "nameall"];
const show = (k, g) => JSON.stringify(byDeck(BASE, k, B[k].cards[g])) + " → " + JSON.stringify(byDeck(NEW, k, L[k].cards[g]));
// k1, stage 1 + Letters
ok("stage 1: the see-it-say-it games (Go Fish, Jeopardy, Teach it, Connect Four, Sure?, Kaboom, Name all) keep Letters, no path cards",
  SAY.filter(g => g !== "cats").every(g => L.k1.cards[g].split(",").every(id => /^L/.test(id))), SAY.map(g => g + " " + show("k1", g)));
ok("stage 1: Categories can't play any of this kid's decks (before or after) → its list is left as today", L.k1.cards.cats === B.k1.cards.cats && L.k1.grid.cats === "" && B.k1.grid.cats === "");
ok("stage 1: their grid cells for Numbers / Counting read \"–\" (jeop " + B.k1.grid.jeop + " → " + L.k1.grid.jeop + ")",
  ["gofish", "jeop", "teach", "four", "sure", "kaboom", "nameall"].every(g => !/Numbers|Counting/.test(L.k1.grid[g]) && L.k1.grid[g] === "Letters"));
ok("stage 1: Match / Memory flip, Which one?, Whack-a-mole, Bingo, True / Not true still play the Numbers deck as before",
  ["match", "memory", "which", "mole", "bingo", "truenot"].every(g => L.k1.grid[g] === B.k1.grid[g]) && JSON.stringify(byDeck(NEW, "k1", L.k1.cards.which)) === '{"Numbers":10,"Letters":8}', show("k1", "which"));
// k3, stage 3 + Letters
const famOf = (W, k, ids) => { const md = W.dev.get("masteryData")[k]; const fam = {}; MFP.decks.forEach(d => (d.cards || []).forEach(c => { fam[d.key + "|" + c.name] = c.family; }));
  const o = {}; ids.split(",").filter(Boolean).forEach(id => { const it = md.find(x => x.id === id); if (it.subject === "Number Sense") { const f = fam[it.subject + "|" + it.prompt]; o[f] = (o[f] || 0) + 1; } }); return o; };
// Her "Yes, keep them" 2026-11-30: Counting words (One more / less, Count by 10s) and Facts are choose skills too.
const NS3 = '{"One more · to 10":9,"One less · to 10":9,"Bigger":10,"One more · to 20":10,"One less · to 20":10}';
ok("stage 3: Which one? keeps Numbers and all 48 Number Sense cards (Bigger = compare, One more / less = counting words: both choose skills)",
  JSON.stringify(famOf(NEW, "k3", L.k3.cards.which)) === NS3 && L.k3.grid.which === B.k3.grid.which && /Numbers/.test(L.k3.grid.which), famOf(NEW, "k3", L.k3.cards.which));
ok("stage 3: Whack-a-mole, Bingo, True / Not true — the same: Numbers + all of Number Sense, grid as today",
  ["mole", "bingo", "truenot"].every(g => JSON.stringify(famOf(NEW, "k3", L.k3.cards[g])) === NS3 && L.k3.grid[g] === B.k3.grid[g]));
ok("stage 3: Sort it, Beat my time, Categories have ONLY Number Sense here, the rule would leave them nothing → they keep today's cards",
  ["sort", "beat", "cats"].every(g => L.k3.cards[g] === B.k3.cards[g] && L.k3.grid[g] === B.k3.grid[g] && L.k3.grid[g] === "Number Sense"));
ok("stage 3: Match (word ↔ meaning) has only Number Sense → keeps today's; Match (same picture) plays Numbers + Counting as before",
  L.k3.cards["match/two"] === B.k3.cards["match/two"] && L.k3.cards["match/same"] === B.k3.cards["match/same"]);
// k6, stage 6, all passed off + Letters
ok("stage 6: Which one?, Whack-a-mole, True / Not true KEEP the Math Facts deck (her \"Yes, keep them\" 2026-11-30: facts are a choose skill); grid as today; Match keeps it too",
  ["which", "mole", "truenot"].every(g => /Math Facts/.test(B.k6.grid[g]) && L.k6.grid[g] === B.k6.grid[g] && byDeck(NEW, "k6", L.k6.cards[g])["Math Facts"] === 200) && /Math Facts/.test(L.k6.grid.match),
  ["which", "mole", "truenot", "match"].map(g => g + ": " + B.k6.grid[g] + " → " + L.k6.grid[g]));
ok("stage 6: the choose games keep Number Sense's choose cards (One more / less, Bigger, Count by 10s: 55 of 86) and drop Teen numbers, Make 5, Make 10, Partners of 10",
  ["which", "mole", "bingo", "truenot"].every(g => { const f = famOf(NEW, "k6", L.k6.cards[g]);
    return JSON.stringify(Object.keys(f).sort()) === JSON.stringify(["Bigger", "Count by 10s", "One less · to 10", "One less · to 20", "One more · to 10", "One more · to 20"]) && byDeck(NEW, "k6", L.k6.cards[g])["Number Sense"] === 55; }),
  famOf(NEW, "k6", L.k6.cards.which));
ok("stage 6: Sort it keeps Number Sense's sort cards (Bigger, Make 5, Make 10, Partners of 10), drops Math Facts", L.k6.grid.sort === "Number Sense" && B.k6.grid.sort === "Math Facts,Number Sense"
  && JSON.stringify(Object.keys(famOf(NEW, "k6", L.k6.cards.sort)).sort()) === JSON.stringify(["Bigger", "Make 10", "Make 5", "Partners of 10"]), famOf(NEW, "k6", L.k6.cards.sort));
ok("stage 6: Match keeps its Math Facts deck; Beat my time (a match board) keeps Math Facts + the Number Sense cards that match (teens, partners), drops One more / less and Bigger",
  /Math Facts/.test(L.k6.cards["match/two"]) && JSON.stringify(Object.keys(famOf(NEW, "k6", L.k6.cards.beat)).sort()) === JSON.stringify(["Make 10", "Make 5", "Partners of 10", "Teen numbers"]), famOf(NEW, "k6", L.k6.cards.beat));
// k1n, stage 1, number decks only
ok("stage 1, number decks only: every see-it-say-it game would lose all its cards → keeps today's (same game list, same grid, same cards)",
  L.k1n.offered.join() === B.k1n.offered.join() && JSON.stringify(L.k1n.grid) === JSON.stringify(B.k1n.grid) && SAY.every(g => L.k1n.cards[g] === B.k1n.cards[g]));
ok("stage 1, number decks only: Which one?, Whack-a-mole, Bingo, True / Not true read Numbers only — they never played Counting (same grid)",
  ["which", "mole", "bingo", "truenot"].every(g => JSON.stringify(byDeck(NEW, "k1n", L.k1n.cards[g])) === '{"Numbers":10}' && L.k1n.grid[g] === B.k1n.grid[g] && B.k1n.grid[g] === "Numbers"));

console.log("\n── the Numbers 21–100 pack follows the same rule (her \"okay so lets match it up\" 2026-11-30) ──");
// PRE = this tree minus ONLY the pack lines in _nsgForms (the games rule as it was before this change).
const pS = IDX.indexOf('  // Her "okay so lets match it up"', bA), pE = IDX.indexOf("  C[area]={u,map}; return map;", pS)   /* 🔷 the map is kept per path since 2026-12-01 (shapes games) */;
ok("the pack lines sit inside the NSGAMES block, once", pS > bA && pE > pS && pE < bB && IDX.split('// Her "okay so lets match it up"').length === 2);
const dirP = fs.mkdtempSync(path.join(os.tmpdir(), "nsgames-pack-"));
fs.writeFileSync(path.join(dirP, "index.html"), IDX.slice(0, pS) + IDX.slice(pE));
const PRE = boot(path.join(dirP, "index.html"), GJS);
const PACK = NEW.dev.get("_mfpNum100Cards")().map(c => c.name);
ok("the pack is there to follow (80 cards, 21–100 without 30's repeats)", PACK.length === 80 && PACK.indexOf("40") >= 0 && PACK.indexOf("21") >= 0 && PACK.indexOf("20") < 0);
const PK = (id, n) => ({ id, subject: "Numbers", type: "numbers", prompt: n, review_mode: "flash", status: "active", tier: "weekly", placed: true, tally_dots: 5, next_due: 9 });
function packKids(W) {
  setup(W); const md = W.dev.get("masteryData"), u = W.dev.get("unitStudies").math_fluency_path;
  md.kP = cardsTo(1, false).concat([PK("P40", "40"), PK("P21", "21"), PK("X120", "120")], JSON.parse(JSON.stringify(LETTERS)));   // 120: a Numbers card that is NOT the pack's
  md.kPn = cardsTo(1, false).concat([PK("P40", "40"), PK("P21", "21")]);                                                            // numbers only
  md.kPoff = md.kP.map(x => Object.assign({}, x));                                                                                    // same cards, not on the path
  md.kP6 = cardsTo(6, true).concat([PK("P40", "40"), PK("P21", "21")], JSON.parse(JSON.stringify(LETTERS)));                        // stage 6, passed off: every game has a deck
  ["kP", "kPn", "kPoff", "kP6"].forEach(k => { md[k + "_settings"] = { gate_tier: "weekly" }; });
  u.enrolled.kP = u.enrolled.kPn = u.enrolled.kP6 = true; u.kidStage.kP = { stage: 1 }; u.kidStage.kPn = { stage: 1 }; u.kidStage.kP6 = { stage: 6 };
}
[NEW, PRE, BASE].forEach(packKids);
const GKEY = Object.keys(NEW.dev.get("NS_GAME_FORMS"));
const inG = (W, k, g, id) => vm.runInContext("nsGameItems(" + JSON.stringify(k) + ",masteryData[" + JSON.stringify(k) + "]," + JSON.stringify(g) + ").some(x=>x.id===" + JSON.stringify(id) + ")", W.dev.ctx);
const sevenOf = k => NEW.dev.get("masteryData")[k].find(x => x.subject === "Numbers" && x.prompt === "7").id;
ok("pack kids (stage 1 and stage 6): 40 and 21 are in or out of EVERY listed game exactly as 7 is (" + GKEY.length + " games)",
  ["kP", "kP6"].every(k => GKEY.every(g => inG(NEW, k, g, "P40") === inG(NEW, k, g, sevenOf(k)) && inG(NEW, k, g, "P21") === inG(NEW, k, g, sevenOf(k)))),
  ["kP", "kP6"].map(k => k + " " + GKEY.map(g => g + ":" + [sevenOf(k), "P40", "P21"].map(id => +inG(NEW, k, g, id)).join("")).join(" ")));
const IN_P = GKEY.filter(g => inG(NEW, "kP6", g, "P40")).sort(), OUT_P = GKEY.filter(g => !inG(NEW, "kP6", g, "P40")).sort();
ok("stage-6 pack kid: kept in the match + choose games, out of Sort it and the say-it games (Categories: never-empty, below)",
  IN_P.join() === ["beat", "bingo", "cats", "match", "memory", "mole", "ntrain", "truenot", "which"].sort().join() &&   // 2026-12-01 🔢 NTRAIN: put in order — numerals are an order skill
  OUT_P.join() === ["four", "gofish", "jeop", "kaboom", "nameall", "sort", "sure", "teach"].sort().join(), { in: IN_P, out: OUT_P });
ok("before this change (PRE) the pack cards were in every listed game", GKEY.every(g => inG(PRE, "kP", g, "P40") && inG(PRE, "kP", g, "P21")));
ok("a Numbers card that is NOT a pack name (120) stays in every listed game, as before", GKEY.every(g => inG(NEW, "kP", g, "X120") && inG(PRE, "kP", g, "X120")));
const LP = { kP: look(NEW, "kP"), kPn: look(NEW, "kPn"), kPoff: look(NEW, "kPoff"), kP6: look(NEW, "kP6") }, PP = { kP: look(PRE, "kP"), kPn: look(PRE, "kPn"), kPoff: look(PRE, "kPoff"), kP6: look(PRE, "kP6") },
  BP = { kPn: look(BASE, "kPn"), kPoff: look(BASE, "kPoff"), kP6: look(BASE, "kP6") };
ok("stage-6 pack kid: Categories would be left with no deck by the rule → keeps today's cards (7, 40 and 21 all in, as with no rule)", LP.kP6.cards.cats === BP.kP6.cards.cats && LP.kP6.grid.cats === BP.kP6.grid.cats);
ok("stage-6 pack kid, the readers each game really calls: no say-it game and not Sort it reads 40 or 21 (PRE did); the match / choose readers do",
  ["gofish", "jeop", "teach", "four", "sure", "kaboom", "nameall", "sort"].every(g => !/\bP40\b|\bP21\b/.test(LP.kP6.cards[g]) && /\bP40\b/.test(PP.kP6.cards[g])) &&
  ["which", "mole", "bingo", "truenot", "beat"].every(g => /\bP40\b/.test(LP.kP6.cards[g]) && /\bP21\b/.test(LP.kP6.cards[g])),
  ["gofish", "jeop", "sort", "which", "beat"].map(g => g + " " + /P40/.test(PP.kP6.cards[g]) + "→" + /P40/.test(LP.kP6.cards[g])));
const SAYG = ["gofish", "jeop", "teach", "four", "sure", "kaboom", "nameall"], gridCh = SAYG.filter(g => /Numbers/.test(PP.kP.grid[g]));
ok("pack kid: a say-it cell that showed Numbers only because of 40 and 21 now reads \"–\" (" + gridCh.join(", ") + "); no say-it cell shows Numbers; same game list",
  gridCh.length > 0 && SAYG.every(g => !/Numbers/.test(LP.kP.grid[g])) && LP.kP.offered.join() === PP.kP.offered.join(),
  SAYG.map(g => g + ": " + PP.kP.grid[g] + " → " + LP.kP.grid[g]));
ok("never-empty, with the pack in the count: numbers-only pack kid — each say-it game would lose everything → today's list (all of it, as with no rule)",
  ["gofish", "jeop", "teach", "four", "sure", "kaboom", "nameall"].every(g => LP.kPn.cards[g] === BP.kPn.cards[g] && LP.kPn.grid[g] === BP.kPn.grid[g]) && LP.kPn.offered.join() === BP.kPn.offered.join());
ok("a kid NOT on the path with the same pack cards: byte for byte as before (PRE and no rule at all)", JSON.stringify(LP.kPoff) === JSON.stringify(PP.kPoff) && JSON.stringify(LP.kPoff) === JSON.stringify(BP.kPoff));
ok("a kid without pack cards: every game list, grid, reader and the grid's page are as before the change (PRE)", Object.keys(KIDS).every(k => JSON.stringify(look(NEW, k)) === JSON.stringify(look(PRE, k))),
  Object.keys(KIDS).filter(k => JSON.stringify(look(NEW, k)) !== JSON.stringify(look(PRE, k))));
ok("no pack in this copy of the code (MFP_NUM100 missing) → as before the change", (() => {
  vm.runInContext("var __mfpKeep=_mfpNum100Cards; _mfpNum100Cards=undefined; _nsgMap=null", NEW.dev.ctx);
  const r = ["kP", "kPn", "kP6"].every(k => JSON.stringify(look(NEW, k)) === JSON.stringify(PP[k])) && GKEY.every(g => inG(NEW, "kP6", g, "P40"));
  vm.runInContext("_mfpNum100Cards=__mfpKeep; _nsgMap=null", NEW.dev.ctx); return r; })());
ok("a family without the unit: pack kids as before", (() => { [NEW, PRE].forEach(W => { const us = W.dev.get("unitStudies"); Object.keys(us).forEach(k => delete us[k]); });
  const r = ["kP", "kPn", "kP6"].every(k => JSON.stringify(look(NEW, k)) === JSON.stringify(look(PRE, k))); [NEW, PRE, BASE].forEach(packKids); return r; })());
try { fs.rmSync(dirP, { recursive: true, force: true }); } catch (e) {}
setup(NEW); setup(BASE);

console.log("\n── the rule itself ──");
const FORMS = NEW.dev.get("NS_GAME_FORMS"), SURF = NEW.dev.get("NS_SURFACE_FORMS"), GKEYS = NEW.dev.get("GAMES_LIST").map(g => g.key), DECKS = NEW.dev.get("NS_GAME_DECKS");
ok("every listed game is a real game, answered only in the games' forms (choose · match · order · sort), never the drill's \"say\"",
  Object.keys(FORMS).every(g => GKEYS.indexOf(g) >= 0 && FORMS[g].every(f => SURF.games.indexOf(f) >= 0 && SURF.drill.indexOf(f) < 0)));
const SF = NEW.dev.get("NS_STRAND_FORMS");
ok("Counting words and Facts are choose skills (her \"Yes, keep them\" 2026-11-30); the drill's \"say\" is still never a games form, so no game repeats the drill's task",
  SF.count.indexOf("choose") >= 0 && SF.facts.indexOf("choose") >= 0 && SURF.games.indexOf("say") < 0 && SURF.drill.join() === "say");
ok("every listed game has its own deck rule for the never-empty check", Object.keys(FORMS).every(g => typeof DECKS[g] === "function"));
ok("nothing was written (no Firebase write, the drills unchanged)", NEW.db.log.length === writes0 && JSON.stringify(NEW.dev.get("masteryData").k3.map(x => x.id + x.status + x.tier)) === JSON.stringify(cardsTo(3, false).map(x => x.id + x.status + x.tier).concat(LETTERS.map(x => x.id + x.status + x.tier))));
try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

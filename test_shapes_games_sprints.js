// 🔷 Games and sprints by shape skill (her "Yes, start them", 2026-12-01: "Games and sprints by shape skill: they take shape cards
// from the one source, as they now do for numbers"). The NSGAMES / NSSPRINT rule, widened from the 🧮 Math Fluency Path to every
// path the kid is ON: a 🔷 Shapes Path card stays in a listed game only when its skill (flat / sides / solid) comes in that game's
// form, and in a card sprint only when it comes in the speed form. Runs the WHOLE app (index.html's main script + games.js) in the
// demo-week sandbox, twice: this tree, and the baseline = this tree minus the feature (each changed piece put back as it was).
// Made-up kids only:
//   sh3 Shapes stage 3 + Letters · sh1 Shapes stage 1 (its 4 cards) + Letters · shOnly Shapes stage 3, no other deck ·
//   num numbers stage 3 + 21–100 pack cards + Shapes + Letters, on the number path only · both = num's cards on both paths ·
//   shT = num's cards on the Shapes Path only · off = num's cards on neither (enrolled on Shapes with no stage).
// Checks: the change sits inside NSGAMES / NSSPRINT only; num, off and families without a unit are byte for byte the baseline;
// the same array when nothing changes; per game, which shape skills stay; the 🎮 Games grid's cells; never-empty; every sprint
// reader is byte for byte the baseline (no shape skill leaves a sprint today) and the rule is live for sprints; nothing is written.
// run: node test_shapes_games_sprints.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 900) : "")); } };
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), GJS = fs.readFileSync(path.join(__dirname, "games.js"), "utf8");
const CHANGES = [   // [the text now, the text as it was before this feature]
  ["let _nsgMap=null;   // {area: {u, map: deck\\u0001card name → its forms}} for this family's copy of each path (rebuilt when the copy changes)\n" +
   "function _nsgForms(u,area){ area=area||\"number\"; const C=_nsgMap||(_nsgMap={});\n  if(C[area]&&C[area].u===u) return C[area].map;\n",
   "let _nsgMap=null;   // {u, map: deck\\u0001card name → its forms} for this family's copy of the path (rebuilt when the copy changes)\n" +
   "function _nsgForms(u){\n  if(_nsgMap&&_nsgMap.u===u) return _nsgMap.map;\n"],
  ["    const t=nsCardTags(area,d.key,c); if(t) map[d.key+\"\\u0001\"+String(c.name)]=t.forms; }); });\n",
   "    const t=nsCardTags(\"number\",d.key,c); if(t) map[d.key+\"\\u0001\"+String(c.name)]=t.forms; }); });\n"],
  // 2026-12-02 (NSEXTRAS): the packs' tagging lines became ONE loop over the list of extras; it reads `area` (the baseline: numbers only).
  ["  if(u&&typeof nsExtras===\"function\") nsExtras(area).forEach(X=>_nsRows(X.cards()).forEach(c=>{ if(!c||c.name==null) return; const id=X.deck+\"\\u0001\"+String(c.name);\n    if(map[id]) return; const t=nsCardTags(area,X.deck,c); if(t) map[id]=t.forms; }));\n",
   "  if(u&&typeof nsExtras===\"function\") nsExtras(\"number\").forEach(X=>_nsRows(X.cards()).forEach(c=>{ if(!c||c.name==null) return; const id=X.deck+\"\\u0001\"+String(c.name);\n    if(map[id]) return; const t=nsCardTags(\"number\",X.deck,c); if(t) map[id]=t.forms; }));\n"],
  ["  C[area]={u,map}; return map;\n}\n" +
   "// Her \"Yes, start them\" 2026-12-01 to \"games and sprints by shape skill\": each path the kid is ON (🧮 numbers and/or 🔷 shapes)\n" +
   "// tags its own cards. → (deck\\u0001card name) → forms, or null when the kid is on no path. More: NOTES § NSGAMES.\n" +
   "function _nsgKidForms(kid){ const ms=Object.keys(NS_AREAS).filter(a=>nsKidArea(kid,a)).map(a=>_nsgForms(nsAreaUnit(a),a));\n" +
   "  return ms.length?(id=>{ for(const m of ms) if(m[id]) return m[id]; return null; }):null; }\n",
   "  _nsgMap={u,map}; return map;\n}\n"],
  ["  if(!GF||!Array.isArray(items)||!items.length||typeof nsKidArea!==\"function\") return items;\n" +
   "  const form=_nsgKidForms(kid); if(!form) return items;\n" +
   "  const out=items.filter(i=>{ const f=i&&form(i.subject+\"\\u0001\"+i.prompt); return !f||f.some(x=>GF.indexOf(x)>=0); });\n",
   "  if(!GF||!Array.isArray(items)||!items.length||typeof nsKidArea!==\"function\"||!nsKidArea(kid,\"number\")) return items;\n" +
   "  const map=_nsgForms(nsAreaUnit(\"number\"));\n" +
   "  const out=items.filter(i=>{ const f=i&&map[i.subject+\"\\u0001\"+i.prompt]; return !f||f.some(x=>GF.indexOf(x)>=0); });\n"],
  ["  if(typeof nsKidArea!==\"function\") return null;\n" +
   "  const form=_nsgKidForms(kid), F=NS_SURFACE_FORMS.sprint; if(!form) return null;   // 🔷 shapes too (her yes 2026-12-01)\n" +
   "  return (dk,name)=>{ const f=form(dk+\"\\u0001\"+name); return !f||f.some(x=>F.indexOf(x)>=0); };\n",
   "  if(typeof nsKidArea!==\"function\"||!nsKidArea(kid,\"number\")) return null;\n" +
   "  const map=_nsgForms(nsAreaUnit(\"number\")), F=NS_SURFACE_FORMS.sprint;\n" +
   "  return (dk,name)=>{ const f=map[dk+\"\\u0001\"+name]; return !f||f.some(x=>F.indexOf(x)>=0); };\n"]
];

console.log("── wiring ──");
ok("every changed piece is there exactly once (" + CHANGES.length + ")", CHANGES.every(c => IDX.split(c[0]).length === 2), CHANGES.filter(c => IDX.split(c[0]).length !== 2).map(c => c[0].slice(0, 60)));
let BASE_SRC = IDX; CHANGES.forEach(c => { BASE_SRC = BASE_SRC.replace(c[0], () => c[1]); });
// (2026-12-02: the Tens and ones pack's one tagged line came after this feature; since NSEXTRAS it is part of the one loop above)
const gA = IDX.indexOf("// NSGAMES_START"), sB = IDX.indexOf("// NSSPRINT_END\n"), gA0 = BASE_SRC.indexOf("// NSGAMES_START"), sB0 = BASE_SRC.indexOf("// NSSPRINT_END\n");
ok("the change sits inside the NSGAMES / NSSPRINT blocks: everything before NSGAMES_START and after NSSPRINT_END is the baseline's, byte for byte",
  gA > 0 && sB > gA && IDX.slice(0, gA) === BASE_SRC.slice(0, gA0) && IDX.slice(sB) === BASE_SRC.slice(sB0));
ok("so the drill (mastShapeVis, MAST_SHAPE_SIDES), NSSHAPES, NSROW, SP_STAGES and the 🎮 grid's controls are untouched",
  ["function mastShapeVis(", "const MAST_SHAPE_SIDES=", "// NSSHAPES_START", "// NSROW_START", "const SP_STAGES=", "function gameDeckOn(", "function gameDecksHtml("].every(n => IDX.indexOf(n) >= 0 && IDX.indexOf(n) < gA));
const ADDED = CHANGES.map(c => c[0]).join("\n");
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name, no Firebase write, no 🔀 in what was added", !NAMES.test(ADDED) && !/db\.ref|\.set\(|\.update\(|\.remove\(|\.transaction\(/.test(ADDED) && ADDED.indexOf("\u{1F500}") < 0);
ok("one rule, not a copy: _nsgKidForms is defined once and used by both the games and the sprints",
  IDX.split("function _nsgKidForms(").length === 2 && IDX.split("_nsgKidForms(kid)").length - 1 === 3 && IDX.indexOf("function _nsgKidForms(") > gA && IDX.indexOf("function _nsgKidForms(") < sB);

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shapesgames-"));
fs.writeFileSync(path.join(dir, "index.html"), BASE_SRC);
function boot(indexPath) {
  const clock = S.makeClock(Date.parse("2026-12-01T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } });
  vm.runInContext(GJS, dev.ctx);
  return { dev, db };
}
const NEW = boot(path.join(__dirname, "index.html")), BASE = boot(path.join(dir, "index.html"));
const SU = NEW.dev.get("STARTER_UNITS"), MFP = SU.math_fluency_path(), SPU = SU.shapes_path();
const SF = NEW.dev.get("NS_STRAND_FORMS");
ok("NSSHAPES' forms are as given (flat say/make/choose/match/sort/speed · sides adds explain + order · solid = flat's)",
  SF.flat.join() === "say,make,choose,match,sort,speed" && SF.sides.join() === "say,make,explain,choose,match,order,sort,speed" && SF.solid.join() === SF.flat.join());
const SKILL = {}; SPU.decks[0].cards.forEach(c => { SKILL[c.name] = (NEW.dev.fn("nsCardTags")("shapes", "Shapes", c) || {}).strand; });   // GEOVOL (2026-12-25): the six names of stages 7–10 carry no strand (they stay out of the games and sprints)
const tier = "graduated";
const it = (id, dk, name, def) => { const o = { id, subject: dk, type: dk.toLowerCase(), prompt: String(name), review_mode: "flash", status: "active", tier, placed: true, tally_dots: 5, next_due: 9 }; if (def != null) o.answer = String(def); return o; };
const shapes = (n) => SPU.decks[0].cards.filter(c => +c.stage <= n).map(c => it("S" + c.order, "Shapes", c.name));
const numbers = (n) => { const o = []; let i = 0; MFP.decks.forEach(d => (d.cards || []).forEach(c => { if (+c.stage <= n) o.push(it("N" + (i++), d.key, c.name, c.def)); })); return o; };
const letters = () => "ABCDEFGH".split("").map(p => it("L" + p, "Letters", p));
const pack = () => [it("P40", "Numbers", "40"), it("P21", "Numbers", "21")];
const mixed = () => numbers(3).concat(pack(), shapes(3), letters());
const KIDS = { sh3: () => shapes(3).concat(letters()), sh1: () => shapes(1).concat(letters()), shOnly: () => shapes(3),
  num: mixed, both: mixed, shT: mixed, off: mixed };
const ON = { num: { number: 3 }, both: { number: 3, shapes: 3 }, shT: { shapes: 3 }, sh3: { shapes: 3 }, sh1: { shapes: 1 }, shOnly: { shapes: 3 } };
function setup(W, units) {
  units = units || ["math_fluency_path", "shapes_path"];
  const md = W.dev.get("masteryData"), us = W.dev.get("unitStudies");
  for (const k in KIDS) { md[k] = KIDS[k](); md[k + "_settings"] = { gate_tier: "weekly", sprint_default: true }; }
  md.history = {};
  Object.keys(us).forEach(k => delete us[k]);
  const add = (id, U, area) => { if (units.indexOf(id) < 0) return; const u = JSON.parse(JSON.stringify(U)); u.enrolled = {}; u.kidStage = {};
    for (const k in ON) if (ON[k][area]) { u.enrolled[k] = true; u.kidStage[k] = { stage: ON[k][area] }; }
    if (area === "shapes") u.enrolled.off = true;   // enrolled with no stage → not on the path
    us[id] = u; };
  add("math_fluency_path", MFP, "number"); add("shapes_path", SPU, "shapes");
  vm.runInContext("_nsgMap=null", W.dev.ctx);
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
  for (const mode of ["two", "same"]) for (const st of ["match", "memory"]) { W.dev.set("matchPairMode", mode); W.dev.set("matchStyle", st); o.cards[st + "/" + mode] = W.dev.fn("mastMatchDecks")().join(",");
    o.cards[st + "/" + mode + "/ids"] = vm.runInContext("(()=>{ let a=masteryData[masteryKid]; return nsGameItems(masteryKid,a,matchStyle==='memory'?'memory':'match').map(x=>x.id).join(','); })()", W.dev.ctx); }
  W.dev.set("matchStyle", "match"); W.dev.set("matchPairMode", "two");
  W.dev.momOn(); o.html = W.dev.fn("gameDecksHtml")(kid);
  return o;
}
const SPRINT_DECKS = ["__all__", "Shapes", "Numbers", "Number Sense", "Letters"];
function sprints(W, kid) {
  const d = W.dev; d.set("masteryKid", kid); d.set("sprintDeckScope", null);
  const md = d.get("masteryData"), us = d.get("unitStudies"), o = { pool: {}, momsays: {}, drillHtml: {}, momHtml: {}, rounds: {}, eta: {} };
  d.momOn();
  for (const dk of SPRINT_DECKS) {
    d.set("sprintDeck", dk); d.set("sprintSource", "drill");
    o.pool[dk] = d.fn("sprintDrillPool")(kid, md[kid], d.fn("mastDrillSettings")(), md.history).map(x => x.id).join(",");
    o.momsays[dk] = d.fn("msaysPool")(kid).map(x => x.id).join(",");
    o.drillHtml[dk] = d.fn("buildSprintFromDrillHtml")("#123456");
    d.set("msaysUI", null); o.momHtml[dk] = d.fn("buildSprintMomSaysHtml")("#123456");
  }
  for (const id of Object.keys(us)) {
    o.rounds[id] = d.fn("unitSprintRounds")(us[id], kid).map(r => [r.key, r.names.join("|"), r.ready, r.total, r.unlocked].join(" "));
    o.eta[id] = d.fn("unitSprintEtaDays")(us[id], kid);
  }
  d.set("sprintSource", "drill"); d.set("sprintDeck", "__all__");
  return o;
}
setup(NEW); setup(BASE);
const writes0 = NEW.db.log.length;
const L = {}, B = {}, LS = {}, BS = {}; for (const k in KIDS) { L[k] = look(NEW, k); B[k] = look(BASE, k); LS[k] = sprints(NEW, k); BS[k] = sprints(BASE, k); }
const deckOf = id => /^S/.test(id) ? "Shapes" : /^L/.test(id) ? "Letters" : "num";
const part = (ids, dk) => ids.split(",").filter(id => id && deckOf(id) === dk).join(",");
const GKEY = Object.keys(NEW.dev.get("NS_GAME_FORMS")).filter(g => g !== "ntrain");   // hub merge 2026-12-02: the 🔢 Number Train plays numerals only and has its own test (test_number_train.js)
const READ = g => g === "match" ? "match/two/ids" : g === "memory" ? "memory/two/ids" : g;   // the item list each listed game reads

console.log("\n── kids the shapes rule doesn't touch: byte for byte the baseline ──");
ok("on the number path only (with Shapes cards and 21–100 pack cards too): every game list, grid cell, reader and the grid's page are the baseline's", JSON.stringify(L.num) === JSON.stringify(B.num));
ok("on neither path (enrolled on Shapes with no stage): the baseline", JSON.stringify(L.off) === JSON.stringify(B.off));
ok("for a kid on neither path the games get the SAME array (nothing copied)", vm.runInContext("(()=>{ const a=masteryData.off; return " + JSON.stringify(GKEY) + ".every(g=>nsGameItems('off',a,g)===a); })()", NEW.dev.ctx));
ok("a game the rule doesn't list (Battleship, Unjumble, Brain Dump, Hangman, Picture Puzzle, ABC Train) reads as before for every kid",
  Object.keys(KIDS).every(k => ["ship", "jumble", "dump", "hang", "jigsaw", "train"].every(g => L[k].cards[g] === B[k].cards[g])));
ok("every Letters card stays where it was, for every kid", Object.keys(KIDS).every(k => Object.keys(L[k].cards).filter(g => !/\/(two|same)$/.test(g)).every(g => part(L[k].cards[g], "Letters") === part(B[k].cards[g], "Letters"))));
ok("no game list changes for any kid (a game never disappears because of this rule)", Object.keys(KIDS).every(k => L[k].offered.join() === B[k].offered.join()),
  Object.keys(KIDS).filter(k => L[k].offered.join() !== B[k].offered.join()));
for (const [name, units] of [["a family with no path at all", []], ["a family with only the 🧮 number path (no Shapes unit)", ["math_fluency_path"]]]) {
  setup(NEW, units); setup(BASE, units);
  ok(name + ": every kid's games and sprints are the baseline's", Object.keys(KIDS).every(k => JSON.stringify(look(NEW, k)) === JSON.stringify(look(BASE, k)) && JSON.stringify(sprints(NEW, k)) === JSON.stringify(sprints(BASE, k))),
    Object.keys(KIDS).filter(k => JSON.stringify(look(NEW, k)) !== JSON.stringify(look(BASE, k))));
}
setup(NEW); setup(BASE);

console.log("\n── a kid on the 🔷 Shapes Path (before → after) ──");
const KEEP = ["match", "memory", "beat", "which", "mole", "bingo", "truenot", "sort"], SAY = ["gofish", "jeop", "teach", "four", "kaboom", "sure", "cats", "nameall"];
const cnt = s => s.split(",").filter(Boolean).length;
const table = k => GKEY.map(g => g + " " + cnt(part(B[k].cards[READ(g)], "Shapes")) + "→" + cnt(part(L[k].cards[READ(g)], "Shapes")) + " [" + B[k].grid[g] + " → " + L[k].grid[g] + "]");
console.log("     sh3: " + table("sh3").join(" · "));
ok("the match / choose / sort games keep every shape skill (flat, sides, solid): Match, Memory flip, Beat my time, Which one?, Whack-a-mole, Bingo, True / Not true, Sort it read as before",
  ["sh3", "sh1"].every(k => KEEP.every(g => L[k].cards[READ(g)] === B[k].cards[READ(g)] && L[k].grid[g] === B[k].grid[g])), table("sh3"));
ok("…and they get the SAME array (nothing copied)", vm.runInContext("(()=>{ const a=masteryData.sh3; return " + JSON.stringify(KEEP) + ".every(g=>nsGameItems('sh3',a,g)===a); })()", NEW.dev.ctx));
ok("the say-it games (Go Fish, Jeopardy, Teach it, Connect Four, Kaboom, Sure? then flip, Name all) hold no Shapes card; Letters stay",
  ["sh3", "sh1"].every(k => SAY.filter(g => g !== "cats").every(g => part(L[k].cards[g], "Shapes") === "" && part(L[k].cards[g], "Letters") === part(B[k].cards[g], "Letters"))), table("sh3"));
ok("Categories can play none of these decks (Letters, Shapes), before or after → never-empty keeps its list as today", ["sh3", "sh1"].every(k => L[k].cards.cats === B[k].cards.cats && L[k].grid.cats === "" && B[k].grid.cats === ""));
const WAS = ["gofish", "jeop", "teach", "four", "kaboom", "sure"];
ok("before, six of them played the Shapes deck (" + WAS.join(", ") + "); now their 🎮 grid cell for Shapes reads \"–\" (Letters only)",
  WAS.every(g => B.sh3.grid[g] === "Letters,Shapes" && L.sh3.grid[g] === "Letters") && WAS.every(g => L.sh1.grid[g] === B.sh1.grid[g].split(",").filter(d => d !== "Shapes").join(",")) && B.sh1.grid.four === "Letters",   // 4 shapes are too few for Connect Four
  WAS.map(g => g + ": " + B.sh3.grid[g] + " → " + L.sh3.grid[g]));
ok("Categories and Name all never could play Shapes: their grid cells are as before", ["cats", "nameall"].every(g => L.sh3.grid[g] === B.sh3.grid[g] && !/Shapes/.test(B.sh3.grid[g])));
ok("the 🎮 grid page shows the change (and only for this kid)", L.sh3.html !== B.sh3.html && L.num.html === B.num.html);
ok("each shape skill follows its own forms: a flat (Circle), a sides (Heptagon) and a solid (Cube) card are in exactly the same games", (() => {
  const inG = (k, g, nm) => vm.runInContext("nsGameItems('sh3',masteryData.sh3," + JSON.stringify(g) + ").some(x=>x.prompt===" + JSON.stringify(nm) + ")", NEW.dev.ctx);
  return SKILL.Circle === "flat" && SKILL.Heptagon === "sides" && SKILL.Cube === "solid" &&
    GKEY.every(g => inG("sh3", g, "Circle") === (KEEP.indexOf(g) >= 0 || g === "cats") && inG("sh3", g, "Heptagon") === inG("sh3", g, "Circle") && inG("sh3", g, "Cube") === inG("sh3", g, "Circle")); })());

console.log("\n── never-empty: a game never loses its last deck to this rule ──");
ok("Shapes is the kid's only deck: every say-it game would be left with nothing → keeps today's list (same cards, same grid, same game list)",
  SAY.every(g => L.shOnly.cards[g] === B.shOnly.cards[g] && L.shOnly.grid[g] === B.shOnly.grid[g]) && L.shOnly.offered.join() === B.shOnly.offered.join() && JSON.stringify(L.shOnly) === JSON.stringify(B.shOnly));
ok("…and gets the SAME array back", vm.runInContext("(()=>{ const a=masteryData.shOnly; return " + JSON.stringify(SAY) + ".every(g=>nsGameItems('shOnly',a,g)===a); })()", NEW.dev.ctx));

console.log("\n── a kid on both paths gets both rules ──");
ok("both paths: the number cards in every listed game are exactly the number-path-only kid's (same cards)", GKEY.every(g => part(L.both.cards[READ(g)], "num") === part(L.num.cards[READ(g)], "num")),
  GKEY.filter(g => part(L.both.cards[READ(g)], "num") !== part(L.num.cards[READ(g)], "num")));
ok("both paths: the Shapes cards in every listed game but Categories are exactly the Shapes-Path-only kid's (same cards)", GKEY.filter(g => g !== "cats").every(g => part(L.both.cards[READ(g)], "Shapes") === part(L.shT.cards[READ(g)], "Shapes")),
  GKEY.filter(g => part(L.both.cards[READ(g)], "Shapes") !== part(L.shT.cards[READ(g)], "Shapes")));
ok("both paths, Categories (it plays only Number Sense here): the rule would take every path card and leave it nothing → today's list; on the Shapes Path only, it keeps Number Sense and drops Shapes",
  L.both.cards.cats === B.both.cards.cats && L.both.grid.cats === "Number Sense" && part(L.shT.cards.cats, "Shapes") === "" && L.shT.grid.cats === B.shT.grid.cats);
ok("Shapes-Path-only kid with number cards: the number cards are untouched (every game reads them as with no rule) and the Shapes cards follow the shapes rule",
  GKEY.every(g => part(L.shT.cards[READ(g)], "num") === part(L.off.cards[READ(g)], "num")) &&
  GKEY.every(g => part(L.shT.cards[READ(g)], "Shapes") === (KEEP.indexOf(g) >= 0 ? part(B.shT.cards[READ(g)], "Shapes") : "")));
ok("the pack cards (40, 21) follow the number rule for the both-paths kid exactly as for the number-only kid", GKEY.every(g => /\bP40\b/.test(L.both.cards[READ(g)]) === /\bP40\b/.test(L.num.cards[READ(g)])));

console.log("\n── sprints: every shape skill comes in the speed form, so nothing leaves a sprint ──");
// SHAPESUP (2026-12-13): the Shapes Path has 5 stages (46 cards, 19 families → 20 unit rounds; the whole-unit round keeps 10 non-flat: + the 2 prisms)
// SHAPESANG (2026-12-24): + stage 6, Measuring angles (58 cards, 23 families → 24 unit rounds)
// GEOVOL (2026-12-25): + stages 7–10 (six more Shapes names, the Shape Families deck: 16 more families → 40 unit rounds). Their cards
// carry no strand, so the rule leaves them where they are (the whole-unit round below keeps the 10 and these 6).
// GEOM78 (2026-12-28): + stages 11–20 (19 more Shapes names, 37 more families → 77 unit rounds). No strand either, so the whole-unit
// round below keeps those 19 too (10 + 6 + 19 = 35).
ok("there are Shapes cards in the sprints to look at (drill pool and unit rounds)", cnt(LS.sh3.pool.Shapes) === 26 && LS.sh3.rounds.shapes_path.length === 77, [cnt(LS.sh3.pool.Shapes), (LS.sh3.rounds.shapes_path || []).length]);
ok("every kid (Shapes only, number only, both, neither): the drill pool, 🗣 Mom says, both sprint pages, every unit's speed rounds and the 🔮 estimates are the baseline's, byte for byte",
  Object.keys(KIDS).every(k => JSON.stringify(LS[k]) === JSON.stringify(BS[k])), Object.keys(KIDS).filter(k => JSON.stringify(LS[k]) !== JSON.stringify(BS[k])));
ok("the sprint readers give the SAME array back for a Shapes kid", vm.runInContext("(()=>{ const a=masteryData.sh3, r=unitSprintRounds, u=unitStudies.shapes_path; const rs=[{label:'All Shapes',cards:u.decks[0].cards,whole:true}];" +
  " return nsSprintItems('sh3',a)===a && nsSprintScoped('sh3',a,a)===a && nsSprintRounds('sh3','Shapes',rs)===rs && nsSprintItems('both',masteryData.both.filter(x=>x.subject==='Shapes'))!==null; })()", NEW.dev.ctx));
ok("the rule IS live for a Shapes kid's sprints (if flat shapes lost the speed form, they would leave; a sprint left empty keeps today's list) — tried in memory only, nothing saved", (() => {
  const r = vm.runInContext("(()=>{ const keep=NS_STRAND_FORMS.flat; NS_STRAND_FORMS.flat=keep.filter(f=>f!=='speed'); _nsgMap=null;" +
    " try{ const a=masteryData.sh3, mixedOut=nsSprintItems('sh3',a).filter(x=>x.subject==='Shapes').map(x=>x.prompt);" +
    "  const flatOnly=a.filter(x=>x.subject==='Shapes'&&['Circle','Square'].indexOf(x.prompt)>=0), fo=nsSprintItems('sh3',flatOnly);" +
    "  const u=unitStudies.shapes_path, rs=[{label:'Basic 4',cards:u.decks[0].cards.filter(c=>c.family==='Basic 4')},{label:'All Shapes',cards:u.decks[0].cards,whole:true}], ro=nsSprintRounds('sh3','Shapes',rs);" +
    "  const offKid=nsSprintItems('off',masteryData.off)===masteryData.off;" +
    "  return {mixedOut, emptyKept:fo===flatOnly, rounds:ro.map(x=>x.label+':'+x.cards.length), offKid}; }" +
    " finally{ NS_STRAND_FORMS.flat=keep; _nsgMap=null; } })()", NEW.dev.ctx);
  return JSON.stringify(r.mixedOut.slice().sort()) === JSON.stringify(["Cone", "Cube", "Cylinder", "Decagon", "Heptagon", "Nonagon", "Pyramid", "Sphere"]) && r.emptyKept && r.rounds.join() === "All Shapes:35" && r.offKid; })());

console.log("\n── the rule itself ──");
const FORMS = NEW.dev.get("NS_GAME_FORMS"), SURF = NEW.dev.get("NS_SURFACE_FORMS");
ok("no game is answered in the drill's own form (say), so no game repeats the drill's task for shapes either", Object.keys(FORMS).every(g => FORMS[g].indexOf("say") < 0) && SURF.drill.join() === "say");
ok("the shapes map holds the 58 Shapes Path cards and nothing else; the number map is unchanged by it", vm.runInContext("(()=>{ _nsgMap=null; const s=_nsgForms(nsAreaUnit('shapes'),'shapes'), n=_nsgForms(nsAreaUnit('number'),'number'), n0=_nsgForms(nsAreaUnit('number'));" +
  " return Object.keys(s).length===58 && Object.keys(s).every(k=>k.indexOf('Shapes\\u0001')===0) && n===n0 && !Object.keys(n).some(k=>k.indexOf('Shapes\\u0001')===0); })()", NEW.dev.ctx));
ok("nothing was written (no Firebase write; the cards are unchanged)", NEW.db.log.length === writes0 &&
  JSON.stringify(NEW.dev.get("masteryData").both.map(x => x.id + x.status + x.tier)) === JSON.stringify(mixed().map(x => x.id + x.status + x.tier)));
try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

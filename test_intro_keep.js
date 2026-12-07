// INTROKEEP — starting a stage keeps the kid's own "new cards at a time" (her "Yes, fix it" 2026-12-03). ➡ (unitStageMoveUp) and the
// first Start (unitStageEnroll) both go through _ustApply, which used to put every deck the stage uses back to the deck's default
// (introCap||3) and write it to mastery/<kid>_settings/cat_intro_max — so a deck Mom had set to 2 quietly went back to 3. Now a deck
// that already has a number keeps it (not written), and the learning cards started go up to the kid's number (mastIntroMaxFor's rule).
// Runs the WHOLE app (index.html's main script) in the demo-week sandbox: this tree, and the baseline = this tree minus the two lines
// marked "// INTROKEEP" put back the way they were. Made-up kids and the app's own starter paths only.
//   0 · wiring: two marked lines, both in _ustApply; the baseline is the old code exactly; no names
//   1 · first Start of a brand-new kid (no saved numbers): byte for byte the baseline — memory, every write, the database — on many stages
//   2 · ➡ for a kid whose deck is set to 2: stays 2, not written, at most 2 learning cards started
//   3 · a number HIGHER than the default (5) stays 5 and starts up to 5
//   4 · two decks in one stage, one set and one not: the set one kept, the other gets the default as today
//   5 · first Start when the kid already has a number for a deck of the same name: kept
//   6 · every deck set: the cat_intro_max update is empty (the real database does nothing with an empty update)
// run: node test_intro_keep.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 900) : "")); } };
const J = v => JSON.stringify(v);
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

// ── 0 · wiring ──
console.log("── 0 · wiring ──");
const MARK = "// INTROKEEP";
const LINES = IDX.split("\n").filter(l => l.indexOf(MARK) >= 0 && l.indexOf(MARK + " (ENVUNIT)") < 0);   // envEnrollHold's own INTROKEEP line: test_env_intro_keep.js
const fA = IDX.indexOf("function _ustApply("), fB = IDX.indexOf("\n}\n", fA), FN = IDX.slice(fA, fB);
ok("two marked lines, each once, both inside _ustApply", LINES.length === 2 && LINES.every(l => IDX.split(l).length === 2 && FN.indexOf(l) >= 0), LINES.map(l => l.slice(0, 100)));
const OLD1 = '  const modes={},intro={}; Object.keys(decks).forEach(k=>{ st.cat_modes[k]=modes[k]=decks[k].mode||"flash"; st.cat_intro_max[k]=intro[k]=decks[k].introCap||3; });';
const OLD2 = '    } else if(started[dk]<(d.introCap||3)&&(upto==null||ch==null||ch<=upto)){';
const strip = l => l.replace(/   \/\/ INTROKEEP.*$/, "").replace("if(st.cat_intro_max[k]==null) ", "").replace("started[dk]<st.cat_intro_max[dk]&&", "started[dk]<(d.introCap||3)&&");
let BI = IDX; LINES.forEach(l => { BI = BI.replace(l, strip(l)); });
ok("baseline = this tree with the two lines put back exactly as they were, nothing of the change left",
  BI.indexOf(OLD1 + "\n") >= 0 && BI.indexOf(OLD2 + "\n") >= 0 && BI.replace(/.*\/\/ INTROKEEP \(ENVUNIT\).*/, "").indexOf("INTROKEEP") < 0 && BI.length === IDX.length - LINES.reduce((n, l) => n + l.length - strip(l).length, 0));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the lines or this test", !NAMES.test(LINES.join("\n")) && !NAMES.test(fs.readFileSync(__filename, "utf8").replace(/const NAMES = [^\n]*\n/, "")));
ok("_ustWrite and ROUTEBUILD untouched by this change (no INTROKEEP mark there)", IDX.slice(IDX.indexOf("function _ustWrite("), IDX.indexOf("function _ustDone(")).indexOf(MARK) < 0
  && IDX.slice(IDX.indexOf("// ROUTEBUILD_START"), IDX.indexOf("// ROUTEBUILD_END")).indexOf(MARK) < 0);

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "introkeep-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
function world(indexPath, name) {
  const clock = S.makeClock(Date.parse("2026-12-03T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), DB = S.makeDb({}, clock, sched);
  const W = S.bootDevice({ name, dev: "dev" + name, clock, sched, db: DB, indexPath, family: { familyId: "demo" } });
  W.DB = DB; return W;
}
const NEW = world(path.join(__dirname, "index.html"), "new"), BASE = world(path.join(dir, "index.html"), "base");
const SEED = `(function(){
  Object.keys(unitStudies).forEach(k=>delete unitStudies[k]); for (const k of Object.keys(masteryData)) delete masteryData[k];
  ["math_fluency_path","letters_path","shapes_path","geography_path","all_about_spelling"].forEach(id=>{ const u=STARTER_UNITS[id](); u.enrolled={}; u.kidStage={}; unitStudies[id]=u; });
  momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }; confirm=function(){ return true; };
  _haMastReady=true; _haUnitsReady=true; Date.now=function(){ return 1764806400000; };
})()`;
[NEW, BASE].forEach(W => W.run(SEED));
const q = (W, e) => JSON.parse(W.run("JSON.stringify(" + e + ")"));
const enroll = (W, unit, kid, n) => { const m = W.DB.log.length;
  W.run(`unitStageForm={unitId:"${unit}",kid:"${kid}",stage:${n},knows:"",subject:"",map:"",how:"knows",perDay:10,untested:"spot"}; unitStageEnroll();`); return W.DB.log.slice(m); };
const moveUp = (W, unit, kid) => { const m = W.DB.log.length; W.run(`unitStageMoveUp("${unit}","${kid}")`); return W.DB.log.slice(m); };
// Mom's own number for a deck, as the app holds it (memory) and saved it (the database)
const setNum = (W, kid, deck, v) => { W.run(`(masteryData["${kid}_settings"]=masteryData["${kid}_settings"]||{}).cat_intro_max=Object.assign(masteryData["${kid}_settings"].cat_intro_max||{},{${J(deck)}:${v}})`);
  W.DB.api("seed").ref("mastery/" + kid + "_settings/cat_intro_max/" + deck).set(v); };
const dropNum = (W, kid, deck) => { W.run(`delete masteryData["${kid}_settings"].cat_intro_max[${J(deck)}]`); W.DB.api("seed").ref("mastery/" + kid + "_settings/cat_intro_max/" + deck).remove(); };
// every learning card of the current stage moved onto the ladder (so ➡ has free learning spots to fill)
const allOn = (W, kid) => W.run(`(Array.isArray(masteryData["${kid}"])?masteryData["${kid}"]:[]).forEach(i=>{ if(i&&i.status==="introduction"){ i.status="active"; i.tier="weekly"; } })`);
const learning = (W, kid, deck) => q(W, `(masteryData["${kid}"]||[]).filter(i=>i&&i.subject===${J(deck)}&&i.status==="introduction").length`);
const introWrite = log => log.filter(e => /_settings\/cat_intro_max$/.test(e.path));
const shape = log => log.map(e => ({ op: e.op, path: e.path, keys: e.keys, n: e.n }));
const both = f => [f(NEW), f(BASE)];

// ── 1 · first Start of a brand-new kid: byte for byte ──
console.log("\n── 1 · first Start, brand-new kid: byte for byte ──");
const FRESH = [["math_fluency_path", "ann", 1], ["math_fluency_path", "abe", 2], ["math_fluency_path", "ada", 4], ["math_fluency_path", "amy", 6],
  ["letters_path", "art", 2], ["shapes_path", "ash", 1], ["geography_path", "ari", 2], ["geography_path", "avi", 6], ["all_about_spelling", "ayo", 1], ["letters_path", "aja", 3]];
FRESH.forEach(([unit, kid, n]) => {
  const [a, b] = both(W => enroll(W, unit, kid, n));
  const memA = q(NEW, `[masteryData["${kid}"],masteryData["${kid}_custom_items"],masteryData["${kid}_settings"],unitStudies["${unit}"].kidStage["${kid}"]]`);
  const memB = q(BASE, `[masteryData["${kid}"],masteryData["${kid}_custom_items"],masteryData["${kid}_settings"],unitStudies["${unit}"].kidStage["${kid}"]]`);
  ok(unit + " stage " + n + " (" + kid + "): the same writes in the same order, the same memory, the same database, cards started",
    a.length > 0 && J(shape(a)) === J(shape(b)) && J(memA) === J(memB) && J(NEW.DB.get("mastery")) === J(BASE.DB.get("mastery")) && J(NEW.DB.get("unitStudies")) === J(BASE.DB.get("unitStudies"))
    && (memA[0] || []).length > 0 && introWrite(a).length === 1 && introWrite(a)[0].keys.length > 0, { a: shape(a).slice(0, 6), b: shape(b).slice(0, 6) });
});

// ── 2 · ➡ with a deck set to 2 ──
console.log("\n── 2 · ➡ for a kid whose deck is set to 2 ──");
[NEW, BASE].forEach(W => { enroll(W, "letters_path", "bea", 1); allOn(W, "bea"); setNum(W, "bea", "Lowercase", 2); });
// Lowercase's own default is 2 — use a deck whose default (3) is above the kid's 2: Numbers / Counting on the math path
[NEW, BASE].forEach(W => { enroll(W, "math_fluency_path", "bob", 1); allOn(W, "bob"); setNum(W, "bob", "Numbers", 2); setNum(W, "bob", "Counting", 2); });
const [mB, bB] = both(W => moveUp(W, "math_fluency_path", "bob"));
ok("➡ ran in both worlds (stage 2 started)", q(NEW, `unitStudies.math_fluency_path.kidStage.bob.stage`) === 2 && q(BASE, `unitStudies.math_fluency_path.kidStage.bob.stage`) === 2);
ok("the deck set to 2 stays 2 — in memory and in the database (the baseline put it back to 3)",
  J(q(NEW, `masteryData.bob_settings.cat_intro_max`)) === J({ Numbers: 2, Counting: 2 }) && J(NEW.DB.get("mastery/bob_settings/cat_intro_max")) === J({ Numbers: 2, Counting: 2 })
  && J(BASE.DB.get("mastery/bob_settings/cat_intro_max")) === J({ Numbers: 3, Counting: 3 }), [NEW.DB.get("mastery/bob_settings/cat_intro_max"), BASE.DB.get("mastery/bob_settings/cat_intro_max")]);
ok("…the written paths do not include its cat_intro_max (the baseline wrote Numbers and Counting)",
  introWrite(mB).every(e => e.keys.indexOf("Numbers") < 0 && e.keys.indexOf("Counting") < 0) && !mB.some(e => /cat_intro_max\/(Numbers|Counting)$/.test(e.path))
  && J(introWrite(bB).map(e => e.keys.slice().sort())) === J([["Counting", "Numbers"]]), [shape(introWrite(mB)), shape(introWrite(bB))]);
ok("…at most 2 learning cards started in each deck (exactly 2 — stage 2 has more waiting); the baseline started 3",
  learning(NEW, "bob", "Numbers") === 2 && learning(NEW, "bob", "Counting") === 2 && learning(BASE, "bob", "Numbers") === 3 && learning(BASE, "bob", "Counting") === 3,
  [learning(NEW, "bob", "Numbers"), learning(NEW, "bob", "Counting"), learning(BASE, "bob", "Numbers"), learning(BASE, "bob", "Counting")]);
const others = log => shape(log.filter(e => !/_settings\/cat_intro_max$/.test(e.path) && !/^mastery\/[a-z]+$/.test(e.path)));
ok("…every other write the same (bank, modes, kid row, enrolled); the cards written are the 2+2 started",
  J(others(mB)) === J(others(bB)) && (mB.find(e => e.path === "mastery/bob") || { keys: [] }).keys.length === 4, [others(mB), others(bB)]);
// a deck set to 2 when its own default is already 2: nothing differs in what's kept
const [mBea] = both(W => moveUp(W, "letters_path", "bea"));
ok("a deck whose number equals its default (Lowercase 2): kept, not rewritten", q(NEW, `masteryData.bea_settings.cat_intro_max.Lowercase`) === 2 && introWrite(mBea).every(e => e.keys.indexOf("Lowercase") < 0));

// ── 3 · a number higher than the default ──
console.log("\n── 3 · a number HIGHER than the default (5) ──");
[NEW, BASE].forEach(W => { enroll(W, "math_fluency_path", "cal", 1); allOn(W, "cal"); setNum(W, "cal", "Numbers", 5); });
const [mC] = both(W => moveUp(W, "math_fluency_path", "cal"));
ok("Numbers set to 5 stays 5 (memory and database; the baseline put it back to 3)", q(NEW, `masteryData.cal_settings.cat_intro_max.Numbers`) === 5
  && NEW.DB.get("mastery/cal_settings/cat_intro_max/Numbers") === 5 && BASE.DB.get("mastery/cal_settings/cat_intro_max/Numbers") === 3 && introWrite(mC).every(e => e.keys.indexOf("Numbers") < 0));
ok("…and up to 5 learning cards start in it (the baseline: 3); Counting (its 3 from the first Start) starts 3 in both",
  learning(NEW, "cal", "Numbers") === 5 && learning(BASE, "cal", "Numbers") === 3 && learning(NEW, "cal", "Counting") === 3 && learning(BASE, "cal", "Counting") === 3,
  [learning(NEW, "cal", "Numbers"), learning(BASE, "cal", "Numbers")]);

// ── 4 · two decks in one stage, one set and one not ──
console.log("\n── 4 · two decks, one set and one not ──");
[NEW, BASE].forEach(W => { enroll(W, "math_fluency_path", "dot", 1); allOn(W, "dot"); setNum(W, "dot", "Numbers", 2); dropNum(W, "dot", "Counting"); });
ok("before ➡: Numbers 2, Counting has no number", J(q(NEW, `masteryData.dot_settings.cat_intro_max`)) === J({ Numbers: 2 }) && J(NEW.DB.get("mastery/dot_settings/cat_intro_max")) === J({ Numbers: 2 }));
const [mD, bD] = both(W => moveUp(W, "math_fluency_path", "dot"));
ok("➡: the one written is Counting only, with its default 3 — exactly the baseline's Counting", J(introWrite(mD).map(e => e.keys)) === J([["Counting"]])
  && NEW.DB.get("mastery/dot_settings/cat_intro_max/Counting") === 3 && BASE.DB.get("mastery/dot_settings/cat_intro_max/Counting") === 3, shape(introWrite(mD)));
ok("…Numbers kept at 2 with 2 learning cards; Counting 3 learning cards, as today",
  NEW.DB.get("mastery/dot_settings/cat_intro_max/Numbers") === 2 && learning(NEW, "dot", "Numbers") === 2 && learning(NEW, "dot", "Counting") === 3 && learning(BASE, "dot", "Counting") === 3);
ok("…the Counting cards started are the same cards as the baseline's", J(q(NEW, `masteryData.dot.filter(i=>i.subject==="Counting"&&i.status==="introduction").map(i=>i.prompt)`))
  === J(q(BASE, `masteryData.dot.filter(i=>i.subject==="Counting"&&i.status==="introduction").map(i=>i.prompt)`)));

// ── 5 · first Start with a number already saved for a deck of the same name ──
console.log("\n── 5 · first Start, a number already saved for the same deck ──");
[NEW, BASE].forEach(W => setNum(W, "eli", "Numbers", 1));
const [mE] = both(W => enroll(W, "math_fluency_path", "eli", 1));
ok("Numbers 1 kept (not written), 1 learning card; Counting gets its default 3 and 3 cards, as today",
  NEW.DB.get("mastery/eli_settings/cat_intro_max/Numbers") === 1 && BASE.DB.get("mastery/eli_settings/cat_intro_max/Numbers") === 3 && J(introWrite(mE).map(e => e.keys)) === J([["Counting"]])
  && learning(NEW, "eli", "Numbers") === 1 && learning(NEW, "eli", "Counting") === 3 && learning(BASE, "eli", "Numbers") === 3);

// ── 6 · every deck set: an empty update ──
console.log("\n── 6 · every deck set ──");
ok("bob's ➡ (both decks set) sent the cat_intro_max update with no keys — the database tree unchanged by it (Firebase v8 does nothing with an empty update)",
  introWrite(mB).length === 1 && introWrite(mB)[0].keys.length === 0 && /update\(\) called with empty data\.\s+Don't do anything\./.test(fs.readFileSync(path.join(__dirname, "vendor-firebase-database-v8.js"), "utf8")));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// INTROKEEP (ENVUNIT) — the Envirothon unit keeps the kid's own "new cards at a time" too (her "Yes, fix it", the follow-up to
// INTROKEEP #651). envEnrollHold (ENVUNIT, called at the end of _ustApply) used to set EVERY Envirothon deck's cat_intro_max back to
// its default (introCap||3) on every Start and ➡, and write all 15 — so a deck Mom had set to 2 quietly went back to 3. Now a deck
// that already has a number keeps it (not written); a deck with none still gets the default, written as before.
// Runs the WHOLE app (index.html's main script) in the demo-week sandbox with the real envirothon.js cards: this tree, and the
// baseline = this tree with the one marked line put back exactly as it was. Made-up kids only.
//   0 · wiring: one marked line, inside envEnrollHold; the baseline is the old line exactly; no names
//   1 · a brand-new kid's Start on an Envirothon stage: byte for byte the baseline — memory, every write, the database
//   2 · the class-site auto-enrol loop (every stage, one after another): the same saved values; later stages just write no numbers
//   3 · ➡ with a deck set to 2: stays 2, not written, the drill's limit for it is 2; hold, modes and backs exactly as the baseline
//   4 · a deck set to 5 stays 5
//   5 · one deck set and one not: only the unset one is written (with the default, as today)
//   6 · an Envirothon copy without bankOnly: the learning cards started are the same as the baseline (limit read before the hook)
//   7 · a non-Envirothon unit: byte for byte the baseline
// run: node test_env_intro_keep.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const LIB = require(path.join(__dirname, "envirothon.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 900) : "")); } };
const J = v => JSON.stringify(v);
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");

// ── 0 · wiring ──
console.log("── 0 · wiring ──");
const MARK = "// INTROKEEP (ENVUNIT)";
const LINES = IDX.split("\n").filter(l => l.indexOf(MARK) >= 0);
const fA = IDX.indexOf("function envEnrollHold("), fB = IDX.indexOf("\n}\n", fA), FN = IDX.slice(fA, fB);
ok("one marked line, once, inside envEnrollHold", LINES.length === 1 && IDX.split(LINES[0]).length === 2 && FN.indexOf(LINES[0]) >= 0, LINES.map(l => l.slice(0, 120)));
const OLD = '    st.cat_modes[d.key]=modes[d.key]=d.mode||"flash"; st.cat_intro_max[d.key]=intro[d.key]=d.introCap||3; });';
const strip = l => l.replace(/   \/\/ INTROKEEP \(ENVUNIT\).*$/, "").replace("if(st.cat_intro_max[d.key]==null) ", "");
const BI = IDX.replace(LINES[0], strip(LINES[0]));
ok("baseline = this tree with the line put back exactly as it was, nothing of the change left",
  strip(LINES[0]) === OLD && BI.indexOf(OLD + "\n") >= 0 && BI.indexOf(MARK) < 0 && BI.length === IDX.length - (LINES[0].length - OLD.length));
ok("the hold, the mode and the coded-key backs are untouched (the same text either side of the guard)",
  /st\.cat_hold\[d\.key\]=true; hold\[d\.key\]=true;/.test(FN) && FN.indexOf('st.cat_modes[d.key]=modes[d.key]=d.mode||"flash"; if(st.cat_intro_max[d.key]==null) st.cat_intro_max[d.key]=intro[d.key]=d.introCap||3; });') >= 0
  && /const k=mastDefKey\(c\.name\); st\.definitions\[k\]=String\(c\.def\); defs\[k\]=String\(c\.def\);/.test(FN));
const NAMES = /\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i;
ok("no kid or family name in the line or this test", !NAMES.test(LINES.join("\n")) && !NAMES.test(fs.readFileSync(__filename, "utf8").replace(/const NAMES = [^\n]*\n/, "")));

// ── the two worlds ──
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "envintrokeep-"));
fs.writeFileSync(path.join(dir, "index.html"), BI);
function world(indexPath, name) {
  const clock = S.makeClock(Date.parse("2026-12-07T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), DB = S.makeDb({}, clock, sched);
  const W = S.bootDevice({ name, dev: "dev" + name, clock, sched, db: DB, indexPath, family: { familyId: "demo" } });
  W.ctx.HoweEnvirothon = LIB; W.DB = DB; return W;
}
const NEW = world(path.join(__dirname, "index.html"), "new"), BASE = world(path.join(dir, "index.html"), "base");
const SEED = `(function(){
  Object.keys(unitStudies).forEach(k=>delete unitStudies[k]); for (const k of Object.keys(masteryData)) delete masteryData[k];
  const e=envUnitRecord(); e.enrolled={}; e.kidStage={}; unitStudies.nc_envirothon=e; envHydrate(e);
  const o=envUnitRecord(); o.id="nc_envirothon_old"; o.enrolled={}; o.kidStage={}; envHydrate(o); o.decks.forEach(d=>{ delete d.bankOnly; }); unitStudies.nc_envirothon_old=o;   // an older copy, no bankOnly
  const m=STARTER_UNITS.math_fluency_path(); m.enrolled={}; m.kidStage={}; unitStudies.math_fluency_path=m;
  momModeActive=true; adminPinUnlocked=true; _kioskD=function(){ return false; }; confirm=function(){ return true; };
  _haMastReady=true; _haUnitsReady=true; Date.now=function(){ return 1765152000000; };
})()`;
[NEW, BASE].forEach(W => W.run(SEED));
const q = (W, e) => JSON.parse(W.run("JSON.stringify(" + e + ")"));
const ENV = "nc_envirothon";
const DECKS = LIB.unit.decks.map(d => d.key);
const enroll = (W, unit, kid, n) => { const m = W.DB.log.length;
  W.run(`unitStageForm={unitId:"${unit}",kid:"${kid}",stage:${n},knows:"",subject:"",map:"",how:"knows",perDay:10,untested:"spot"}; unitStageEnroll();`); return W.DB.log.slice(m); };
const moveUp = (W, unit, kid) => { const m = W.DB.log.length; W.run(`unitStageMoveUp("${unit}","${kid}")`); return W.DB.log.slice(m); };
const setNum = (W, kid, deck, v) => { W.run(`(masteryData["${kid}_settings"]=masteryData["${kid}_settings"]||{}).cat_intro_max=Object.assign(masteryData["${kid}_settings"].cat_intro_max||{},{${J(deck)}:${v}})`);
  W.DB.api("seed").ref("mastery/" + kid + "_settings/cat_intro_max/" + deck).set(v); };
const dropNum = (W, kid, deck) => { W.run(`delete masteryData["${kid}_settings"].cat_intro_max[${J(deck)}]`); W.DB.api("seed").ref("mastery/" + kid + "_settings/cat_intro_max/" + deck).remove(); };
const learning = (W, kid, deck) => q(W, `(masteryData["${kid}"]||[]).filter(i=>i&&i.subject===${J(deck)}&&i.status==="introduction").length`);
const limit = (W, kid, deck) => q(W, `mastIntroMaxFor(${J(deck)},Object.assign({max_intro_per_cat:3},masteryData["${kid}_settings"]))`);   // the drill's rule
const introWrite = log => log.filter(e => /_settings\/cat_intro_max$/.test(e.path));
const shape = log => log.map(e => ({ op: e.op, path: e.path, keys: e.keys, n: e.n }));
const mem = (W, kid, unit) => q(W, `[masteryData["${kid}"]||null,masteryData["${kid}_custom_items"],masteryData["${kid}_settings"],masteryData["${kid}_sessions"]||null,unitStudies["${unit}"].kidStage["${kid}"]]`);
const sameDb = () => J(NEW.DB.get("mastery")) === J(BASE.DB.get("mastery")) && J(NEW.DB.get("unitStudies")) === J(BASE.DB.get("unitStudies"));
const sameKidDb = (kid, unit) => ["", "_custom_items", "_settings", "_sessions"].every(x => J(NEW.DB.get("mastery/" + kid + x)) === J(BASE.DB.get("mastery/" + kid + x)))
  && J(NEW.DB.get("unitStudies/" + unit + "/kidStage/" + kid)) === J(BASE.DB.get("unitStudies/" + unit + "/kidStage/" + kid)) && J(NEW.DB.get("unitStudies/" + unit + "/enrolled/" + kid)) === J(BASE.DB.get("unitStudies/" + unit + "/enrolled/" + kid));
const sorted = o => o && JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
const both = f => [f(NEW), f(BASE)];
const n3 = () => Object.fromEntries(DECKS.map(k => [k, 3]));

// ── 1 · first Start, brand-new kid: byte for byte ──
console.log("\n── 1 · first Start, brand-new kid: byte for byte ──");
[["kai", 0], ["kim", 1], ["kit", 3], ["kya", 5]].forEach(([kid, n]) => {
  const [a, b] = both(W => enroll(W, ENV, kid, n));
  ok("Envirothon stage " + n + " (" + kid + "): the same writes in the same order, the same memory, the same database",
    a.length > 0 && J(shape(a)) === J(shape(b)) && J(mem(NEW, kid, ENV)) === J(mem(BASE, kid, ENV)) && sameDb(), { a: shape(a).slice(0, 8), b: shape(b).slice(0, 8) });
  ok("…all 15 decks get the default 3 and all 15 are written (stage decks from _ustApply, the rest from the hook — as today)",
    sorted(q(NEW, `masteryData.${kid}_settings.cat_intro_max`)) === sorted(n3()) && introWrite(a).length === 1 && J(introWrite(a)[0].keys) === J(introWrite(b)[0].keys) && introWrite(a)[0].keys.length === 15
    && sorted(NEW.DB.get("mastery/" + kid + "_settings/cat_intro_max")) === sorted(n3()));
  ok("…no learning card minted (every Envirothon deck is bank-only and held)", learning(NEW, kid, DECKS[0]) === 0 && (q(NEW, `masteryData.${kid}||[]`)).length === 0);
});

// ── 2 · the class-site auto-enrol loop (env.js envsAutoEnroll / classes.js cpuEnrollOne): every stage, one after another ──
console.log("\n── 2 · the auto-enrol loop: every stage in turn ──");
const LOOP = kid => `(unitStudies.nc_envirothon.stages||[]).map(s=>s&&s.n).filter(n=>n!=null).forEach(n=>{ const w=_ustApply(unitStudies.nc_envirothon,"${kid}",n,"","",""); if(w) _ustWrite(ENV_UNIT_ID,"${kid}",w,{stage:n,knows:"",subject:"",map:"",ts:Date.now()}); })`;
const [lN, lB] = both(W => { const m = W.DB.log.length; W.run(LOOP("lea")); return W.DB.log.slice(m); });
ok("the same memory and the same database at the end (all 15 at 3)", J(mem(NEW, "lea", ENV)) === J(mem(BASE, "lea", ENV)) && sameDb() && sorted(NEW.DB.get("mastery/lea_settings/cat_intro_max")) === sorted(n3()));
const strip15 = log => shape(log).map(e => /cat_intro_max$/.test(e.path) ? Object.assign({}, e, { keys: null, n: null }) : e);
ok("the same writes, path for path; only the cat_intro_max keys differ: stage 0 writes all 15 in both, later stages write none (the baseline rewrote 15 each time)",
  J(strip15(lN)) === J(strip15(lB)) && introWrite(lN).length === 6 && introWrite(lN)[0].keys.length === 15 && introWrite(lN).slice(1).every(e => e.keys.length === 0)
  && introWrite(lB).every(e => e.keys.length === 15), [introWrite(lN).map(e => e.n), introWrite(lB).map(e => e.n)]);

// ── 3 · ➡ with a deck set to 2 ──
console.log("\n── 3 · ➡ for a kid whose deck is set to 2 ──");
const FT = "Forestry · Terms";
[NEW, BASE].forEach(W => { enroll(W, ENV, "max", 0); setNum(W, "max", FT, 2); });
const [mN, mB] = both(W => moveUp(W, ENV, "max"));
ok("➡ ran in both worlds (stage 1, Forestry)", q(NEW, `unitStudies.nc_envirothon.kidStage.max.stage`) === 1 && q(BASE, `unitStudies.nc_envirothon.kidStage.max.stage`) === 1);
ok("the deck set to 2 stays 2 — in memory and in the database (the baseline put it back to 3)",
  q(NEW, `masteryData.max_settings.cat_intro_max[${J(FT)}]`) === 2 && NEW.DB.get("mastery/max_settings/cat_intro_max/" + FT) === 2
  && q(BASE, `masteryData.max_settings.cat_intro_max[${J(FT)}]`) === 3 && BASE.DB.get("mastery/max_settings/cat_intro_max/" + FT) === 3);
ok("…not written: the cat_intro_max update carries no keys (every deck had a number); the baseline wrote all 15",
  introWrite(mN).length === 1 && introWrite(mN)[0].keys.length === 0 && introWrite(mB).length === 1 && introWrite(mB)[0].keys.length === 15, [shape(introWrite(mN)), shape(introWrite(mB))]);
ok("…the drill's limit for it is 2 (the baseline: 3); the other 14 decks are 3 in both",
  limit(NEW, "max", FT) === 2 && limit(BASE, "max", FT) === 3 && DECKS.filter(k => k !== FT).every(k => limit(NEW, "max", k) === 3 && limit(BASE, "max", k) === 3));
ok("…learning cards started at ➡: none in either world (bank-only decks; the drill opens them later, up to 2 for this deck)",
  learning(NEW, "max", FT) === 0 && learning(BASE, "max", FT) === 0 && q(NEW, `(masteryData.max||[]).length`) === 0);
const others = log => shape(log.filter(e => !/_settings\/cat_intro_max$/.test(e.path)));
ok("…every other write the same (bank, modes, backs under their coded keys, hold, kid row, enrolled)", J(others(mN)) === J(others(mB)), [others(mN), others(mB)]);
ok("…hold, modes and backs in memory the same as the baseline",
  ["cat_hold", "cat_modes", "definitions"].every(f => J(q(NEW, `masteryData.max_settings.${f}`)) === J(q(BASE, `masteryData.max_settings.${f}`)))
  && J(q(NEW, `masteryData.max_custom_items`)) === J(q(BASE, `masteryData.max_custom_items`)) && Object.keys(q(NEW, `masteryData.max_settings.cat_hold`)).length === 15);
ok("…the database differs ONLY in that one number", (() => { const a = NEW.DB.get("mastery"), b = BASE.DB.get("mastery"); a.max_settings.cat_intro_max[FT] = 3; return J(a) === J(b) && J(NEW.DB.get("unitStudies")) === J(BASE.DB.get("unitStudies")); })());

// ── 4 · a number higher than the default ──
console.log("\n── 4 · a number HIGHER than the default (5) ──");
const WI = "Wildlife · ID";
[NEW, BASE].forEach(W => { enroll(W, ENV, "ned", 0); setNum(W, "ned", WI, 5); });
const [mNed] = both(W => moveUp(W, ENV, "ned"));
ok("Wildlife · ID set to 5 stays 5 (memory and database; the baseline put it back to 3), not written, drill limit 5",
  q(NEW, `masteryData.ned_settings.cat_intro_max[${J(WI)}]`) === 5 && NEW.DB.get("mastery/ned_settings/cat_intro_max/" + WI) === 5
  && BASE.DB.get("mastery/ned_settings/cat_intro_max/" + WI) === 3 && introWrite(mNed).every(e => e.keys.indexOf(WI) < 0) && limit(NEW, "ned", WI) === 5 && limit(BASE, "ned", WI) === 3);

// ── 5 · one deck set and one not ──
console.log("\n── 5 · one deck set, one not ──");
const FI = "Forestry · ID";   // a deck of the stage ➡ starts (its default from _ustApply) …
[NEW, BASE].forEach(W => { enroll(W, ENV, "ora", 0); setNum(W, "ora", FT, 2); dropNum(W, "ora", FI); dropNum(W, "ora", WI); });   // … and one the hook covers
ok("before ➡: Forestry · Terms 2, Forestry · ID and Wildlife · ID have no number",
  q(NEW, `masteryData.ora_settings.cat_intro_max[${J(FT)}]`) === 2 && q(NEW, `masteryData.ora_settings.cat_intro_max[${J(FI)}]===undefined&&masteryData.ora_settings.cat_intro_max[${J(WI)}]===undefined`) === true
  && NEW.DB.get("mastery/ora_settings/cat_intro_max/" + FI) == null);
const [mO, bO] = both(W => moveUp(W, ENV, "ora"));
ok("➡: only the two unset decks are written, each with its default 3 — the same values the baseline wrote for them",
  J(introWrite(mO).map(e => e.keys.slice().sort())) === J([[FI, WI].sort()]) && NEW.DB.get("mastery/ora_settings/cat_intro_max/" + FI) === 3 && NEW.DB.get("mastery/ora_settings/cat_intro_max/" + WI) === 3
  && BASE.DB.get("mastery/ora_settings/cat_intro_max/" + FI) === 3 && BASE.DB.get("mastery/ora_settings/cat_intro_max/" + WI) === 3 && introWrite(bO)[0].keys.length === 15, shape(introWrite(mO)));
ok("…the set one kept at 2; every other number 3 in both", NEW.DB.get("mastery/ora_settings/cat_intro_max/" + FT) === 2
  && DECKS.filter(k => k !== FT).every(k => NEW.DB.get("mastery/ora_settings/cat_intro_max/" + k) === 3 && BASE.DB.get("mastery/ora_settings/cat_intro_max/" + k) === 3));

// ── 6 · an Envirothon copy without bankOnly: the cards started don't change ──
console.log("\n── 6 · an Envirothon copy whose decks mint cards: learning cards started ──");
const OLDU = "nc_envirothon_old", GT = "General Concepts · Terms";
[NEW, BASE].forEach(W => { setNum(W, "pia", GT, 2); });
const [pN, pB] = both(W => enroll(W, OLDU, "pia", 0));
ok("the hook still runs on it (every deck held) — the same writes except cat_intro_max", q(NEW, `Object.keys(masteryData.pia_settings.cat_hold).length`) === 15 && J(others(pN)) === J(others(pB)));
ok("General Concepts · Terms set to 2: 2 learning cards started in BOTH worlds (the limit is read before the hook), the other stage deck 3 in both",
  learning(NEW, "pia", GT) === 2 && learning(BASE, "pia", GT) === 2 && learning(NEW, "pia", "General Concepts · Facts") === 3 && learning(BASE, "pia", "General Concepts · Facts") === 3
  && J(q(NEW, `masteryData.pia`)) === J(q(BASE, `masteryData.pia`)), [learning(NEW, "pia", GT), learning(BASE, "pia", GT)]);
ok("…but the baseline then saved 3 over the kid's 2; this tree keeps 2 and writes the other 14",
  NEW.DB.get("mastery/pia_settings/cat_intro_max/" + GT) === 2 && BASE.DB.get("mastery/pia_settings/cat_intro_max/" + GT) === 3
  && introWrite(pN)[0].keys.length === 14 && introWrite(pN)[0].keys.indexOf(GT) < 0 && introWrite(pB)[0].keys.length === 15);

// ── 7 · a non-Envirothon unit: byte for byte ──
console.log("\n── 7 · a non-Envirothon unit ──");
const [aN, aB] = both(W => enroll(W, "math_fluency_path", "quin", 1));
ok("math path Start: the same writes, memory and database", aN.length > 0 && J(shape(aN)) === J(shape(aB)) && J(mem(NEW, "quin", "math_fluency_path")) === J(mem(BASE, "quin", "math_fluency_path")) && sameKidDb("quin", "math_fluency_path"));
[NEW, BASE].forEach(W => { W.run(`masteryData.quin.forEach(i=>{ if(i&&i.status==="introduction"){ i.status="active"; i.tier="weekly"; } })`); setNum(W, "quin", "Numbers", 2); });
const [uN, uB] = both(W => moveUp(W, "math_fluency_path", "quin"));
ok("math path ➡ with Numbers set to 2: the same writes, memory and database (INTROKEEP's own rule, unchanged)",
  uN.length > 0 && J(shape(uN)) === J(shape(uB)) && J(mem(NEW, "quin", "math_fluency_path")) === J(mem(BASE, "quin", "math_fluency_path")) && sameKidDb("quin", "math_fluency_path") && learning(NEW, "quin", "Numbers") === 2);
ok("the hook ignores it (returns false, nothing added)", q(NEW, `(function(){ const h={},m={},i={},d={},st={}; return envEnrollHold(unitStudies.math_fluency_path,st,[],h,m,i,d)===false&&!Object.keys(h).length&&!Object.keys(i).length&&!Object.keys(st).length; })()`) === true);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

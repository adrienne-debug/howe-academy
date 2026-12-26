/*
 * test_dial_minutes.js — DIALMIN: Card practice's minutes follow "Minutes a day" (her ask 2026-12-25: "lets get the brand new
 * families scores up on these"; the new-family walk saw the Schedule's Card practice card say 5 minutes while Minutes a day was 25).
 *
 *   1 the block: one marked block, her words and the date, read only
 *   2 the rule, on the real functions (retrSlotMinutes and its measured-time helpers) with a made-up child
 *   3 the fixture takes the block out and nothing else; nothing outside names it; its id is its own
 *   4 the real app in the practice sandbox, made-up children: the slot the generator lays (replay of gwInjectRetrieval),
 *     the drill's help line, and no database write
 *
 *   run:  node test_dial_minutes.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log("  ✗ " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } };

const A = HTML.indexOf("// DIALMIN_START"), B = HTML.indexOf("// DIALMIN_END");
const BLK = HTML.slice(A, B + "// DIALMIN_END\n".length);

// ── 1 the block ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  ok(A > 0 && B > A && HTML.indexOf("// DIALMIN_START", A + 1) < 0 && HTML.indexOf("// DIALMIN_END", B + 1) < 0, "one DIALMIN block");
  const SAID = BLK.split("\n").filter(l => /^\/\//.test(l)).map(l => l.replace(/^\/\/\s?/, "")).join(" ");
  ok(SAID.includes("lets get the brand new families scores up on these") && SAID.includes("2026-12-25"), "her words and the date are in the note");
  const CODE = BLK.split("\n").filter(l => !/^\/\//.test(l)).join("\n");
  ok(!/\bdb\b|\.ref\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(CODE), "read only: no database or device storage in the block");
  ok(!/momHere|_dryRun/.test(CODE), "no Mom gate needed: it answers a number, nothing is tapped");
  ok(!BLK.includes("\u{1F500}"), "no shuffle emoji");
  ok(!/lincoln|ellis|lucy|julian|adrienne|howe/i.test(CODE), "no family names in the code");
  ok(A > HTML.indexOf("// OWNNOTE_END") && A > HTML.indexOf("// MLDIAL_END"), "it sits after the dial");
}

// ── 2 the rule ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
function extractFn(name) {
  const start = HTML.search(new RegExp("^function\\s+" + name + "\\s*\\(", "m"));
  if (start < 0) throw new Error("fn not found: " + name);
  let i = HTML.indexOf("{", start), depth = 0, inStr = null, esc = false;
  for (let j = i; j < HTML.length; j++) {
    const c = HTML[j];
    if (esc) { esc = false; continue; }
    if (c === "\\") { esc = true; continue; }
    if (inStr) { if (c === inStr) inStr = null; continue; }
    if (c === "/" && HTML[j + 1] === "/") { j = HTML.indexOf("\n", j); if (j < 0) break; continue; }
    if (c === "/" && HTML[j + 1] === "*") { j = HTML.indexOf("*/", j) + 1; continue; }
    if (c === '"' || c === "'" || c === "`") { inStr = c; continue; }
    if (c === "{") depth++;
    else if (c === "}") { depth--; if (!depth) return HTML.slice(start, j + 1); }
  }
  throw new Error("unbalanced: " + name);
}
{
  const defs = HTML.match(/^const RETR_DEFAULTS=[\s\S]*?\};$/m), consts = HTML.match(/^const MAST_SPC_MIN=.*$/m);
  const BASE = defs[0] + "\n" + consts[0] + "\n" + ["retrSettings", "mastDrillSamples", "mastMeasuredDrillMin", "retrSlotMinutes"].map(extractFn).join("\n") +
    "\nfunction drillTipHtml(l,n,k){ return 'How today\\'s drill works · about 5 minutes · '+k; }\n";
  const sess = (secs, n) => ({ secs: secs, items: Array.from({ length: n }, (_, i) => ({ id: i })) });
  const mk = (o) => {
    o = o || {};
    const ctx = { console, Object, Math, parseInt, isNaN, Array, String, Number,
      masteryData: { retrievalPlan: o.plan || {}, history: o.history || {} },
      mldDial: (kid) => (o.dial && o.dial[kid]) || { minutes: 25, sittings: 1, stored: false } };
    vm.createContext(ctx); vm.runInContext(BASE + (o.before ? "" : BLK), ctx);
    return (e) => vm.runInContext(e, ctx);
  };
  const D = (m, s) => ({ sam: { minutes: m, sittings: s || 1, stored: true } });
  ok(mk({ before: true })('retrSlotMinutes("sam","drill")') === 5, "before: a new child's Daily Drill is 5 minutes");
  ok(mk()('retrSlotMinutes("sam","drill")') === 5, "the grade's suggestion alone changes nothing (dial not set): 5");
  ok(mk({ dial: D(25) })('retrSlotMinutes("sam","drill")') === 25, "Minutes a day 25, one sitting: the card is 25");
  ok(mk({ dial: D(35, 2) })('retrSlotMinutes("sam","drill")') === 18, "35 minutes in 2 sittings: 18");
  ok(mk({ dial: D(15, 4) })('retrSlotMinutes("sam","drill")') === 5, "never under the usual 5 (15 minutes in 4 sittings)");
  ok(mk({ dial: D(10) })('retrSlotMinutes("sam","drill")') === 10 && mk({ dial: D(120) })('retrSlotMinutes("sam","drill")') === 120, "it follows the dial from 10 to 120");
  ok(mk({ dial: D(25) })('retrSlotMinutes("ava","drill")') === 5, "another child's dial does not leak");
  ok(mk({ dial: D(25), plan: { sam: { settings: { slot_min_drill: 8 } } } })('retrSlotMinutes("sam","drill")') === 8, "minutes typed in Mastery for the child still win");
  ok(mk({ dial: D(25), plan: { _defaults: { slot_min_drill: 9 } } })('retrSlotMinutes("sam","drill")') === 9, "minutes typed for the family still win");
  ok(mk({ dial: D(25) })('retrSlotMinutes("sam","drill",{settings:{slot_min_drill:7}})') === 7, "minutes typed on a track still win");
  ok(mk({ dial: D(25), history: { sam: { "1": sess(600, 25), "2": sess(600, 25) } } })('retrSlotMinutes("sam","drill")') === 10, "the child's own measured time takes over once it exists");
  ok(mk({ dial: D(25), history: { sam: { "1": sess(600, 25) } } })('retrSlotMinutes("sam","drill")') === 25, "one timed sitting is not a measured time yet: still the dial");
  const r = mk({ dial: D(25) });
  ok(r('retrSlotMinutes("sam","sprint")') === 2 && r('retrSlotMinutes("sam","recheck")') === 3 && r('retrSlotMinutes("sam","match")') === 10, "sprint, re-check and Match & Play are untouched");
  ok(r('dmnFor("sam")') === 25 && r('dmnFor("")') === null && r('dmnFor("ava")') === null, "dmnFor answers a number only for a child whose dial is set");
  ok(/about 25 minutes/.test(r('drillTipHtml(false,3,"sam")')) && !/about 5 minutes/.test(r('drillTipHtml(false,3,"sam")')), "the help line says about 25 minutes for that child");
  ok(/about 5 minutes/.test(r('drillTipHtml(false,3,"ava")')), "the help line is as it was for a child with no dial set");
  const noDial = (() => { const ctx = { console, Object, Math, parseInt, isNaN, Array, masteryData: { retrievalPlan: {}, history: {} } }; vm.createContext(ctx);
    vm.runInContext(BASE + BLK, ctx); return vm.runInContext('retrSlotMinutes("sam","drill")', ctx); })();
  ok(noDial === 5, "with no dial code at all it answers as before");
  const thrown = mk({ dial: D(25) }); thrown('mldDial=function(){ throw new Error("x"); }');
  ok(thrown('retrSlotMinutes("sam","drill")') === 5, "a dial that throws falls back to the usual answer");
}

// ── 3 the fixture ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  const FX = require("./test_fixtures/dial_minutes_out.js"), OUT = FX.out(HTML);
  ok(OUT.length === HTML.length - BLK.length && !OUT.includes("DIALMIN") && FX.out(OUT) === OUT, "the fixture takes the block out and nothing else");
  ok(!/\bdmn[A-Z]\w*/.test(OUT), "nothing outside the block names it");
  const ids = fs.readdirSync(path.join(__dirname, "test_fixtures")).filter(f => /_out\.js$/.test(f)).map(f => { try { return require("./test_fixtures/" + f).controlChain; } catch (e) { return null; } });
  ok(typeof FX.controlChain === "string" && ids.filter(x => x === FX.controlChain).length === 1, "its control-chain id is its own", FX.controlChain);
  ok(/^function retrSlotMinutes\(kid,kind,track\)\{/m.test(OUT) && /^function drillTipHtml\(logging,n,kid\)\{/m.test(OUT), "the two wrapped functions are still declared as before");
}

// ── 4 the real app, made-up children ────────────────────────────────────────────────────────────────────────────────────────────
{
  const S = require("./test_fixtures/demo_week_sandbox.js");
  const FXF = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
  const ROSTER = [{ id: "sam", name: "Sam", color: "#1e3a5f", badge: "#eee", schoolAge: true, grade: "4" }, { id: "ava", name: "Ava", color: "#2d5a3d", badge: "#eee", schoolAge: true, grade: "5" }];
  const clock = S.makeClock(Date.parse("2026-12-04T19:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  const dev = S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath: path.join(__dirname, "index.html"), family: Object.assign({}, FXF.family, { roster: ROSTER }) });
  const run = (e) => vm.runInContext(e, dev.ctx);
  const writes0 = db.writesSince(0).length;
  run('masteryData=masteryData||{}; masteryData.retrievalPlan={sam:{week:{mon:"drill",tue:"drill",wed:"drill",thu:"drill",fri:"drill"}},ava:{week:{mon:"drill",tue:"drill",wed:"drill",thu:"drill",fri:"drill"}}};');
  // the generator's own slot builder, for Monday 2026-12-07, one lesson each so both children have a day
  const LAY = '(function(){ const all=[{id:"t1",who:"sam",day:"monday",time:"9:00",dur:30,title:"Math"},{id:"t2",who:"ava",day:"monday",time:"9:00",dur:30,title:"Math"}];' +
    ' const WD={0:"sunday",1:"monday",2:"tuesday",3:"wednesday",4:"thursday",5:"friday",6:"saturday"};' +
    ' gwInjectRetrieval(all,["2026-12-07"],WD,new Set(),{monday:"2026-12-07"},function(d){ return 341; });' +
    ' return JSON.stringify(all.filter(t=>t.retrieval==="drill").map(t=>({who:t.who,dur:t.dur}))); })()';
  const lay = () => JSON.parse(run(LAY));
  const durOf = (L, k) => (L.find(t => t.who === k) || {}).dur;
  const L0 = lay();
  ok(durOf(L0, "sam") === 5 && durOf(L0, "ava") === 5, "replay, no dial set: the generator lays both Daily Drill cards at 5 minutes", L0);
  run('masteryData.sam_settings={load:{budgetMin:25,sittings:1}};');
  const L1 = lay();
  ok(durOf(L1, "sam") === 25, "replay, Sam's Minutes a day set to 25: the generator lays Sam's card at 25 minutes", L1);
  ok(durOf(L1, "ava") === 5, "Ava, whose dial is not set, keeps 5", L1);
  ok(run('mldDial("sam").stored')===true && run('retrSlotMinutes("sam","drill")') === 25, "the real dial is what it reads");
  run('masteryData.sam_settings.load.sittings=2;');
  ok(durOf(lay(), "sam") === 13, "two sittings: 13 minutes each");
  run('masteryData.sam_settings.load.sittings=1; masteryData.retrievalPlan.sam.settings={slot_min_drill:8};');
  ok(durOf(lay(), "sam") === 8, "typed minutes win in the real app too");
  run('delete masteryData.retrievalPlan.sam.settings;');
  const tip = String(run('drillTipHtml(false,3,"sam")'));
  ok(/about 25 minutes|How drills work/.test(tip) && !/about 5 minutes/.test(tip), "the real help line no longer says about 5 minutes for Sam");
  ok(db.writesSince(0).length === writes0, "none of it wrote to the database");
}

console.log(pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

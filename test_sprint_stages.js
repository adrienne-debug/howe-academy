// ⏱ SPRINTSTAGE — a unit's speed rounds ask only for cards the kid can have (found 2026-12-29 on a pretend family: "My five senses" holds
// 5 Pre-K cards and 6 1st-grade cards, so a 1st grader's round stayed locked at 6 of 11 for good).
// Runs the WHOLE app in the demo-week sandbox, twice: this tree, and the baseline = this tree minus the block and its two hook lines.
// Made-up kids only: kA Science Starters at stage 3, its My five senses cards all passed off · kB the same with the Pre-K cards too ·
// kC a unit that has stages, not on a stage · kD at Plants, nothing passed off · kE Geography on stage 1 (side stages).
// Checks: the round opens; its key and log label stay; passed-over stages leave a straight unit; every starter unit at every stage keeps
// at least one round, asks for nothing below the kid's stage and loses nothing the kid holds; the estimate lists the same rounds;
// a kid not on a stage is byte for byte the baseline; nothing is written.   run: node test_sprint_stages.js
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const HOOK = "    if(typeof sprintStageRounds===\"function\") rounds.splice(0,rounds.length,...sprintStageRounds(u,kid,d.key,rounds));   // ⏱ SPRINTSTAGE\n";
const a = IDX.indexOf("// SPRINTSTAGE_START"), END = "// SPRINTSTAGE_END\n", b = IDX.indexOf(END), BLOCK = IDX.slice(a, b + END.length);

console.log("── wiring ──");
ok("one block, two hook lines (the list and its estimate)", a > 0 && b > a && IDX.split("// SPRINTSTAGE_START").length === 2 && IDX.split(HOOK).length === 3);
const rest = IDX.replace(BLOCK, "").split(HOOK).join("");
ok("nothing else names the block's function", !/sprintStageRounds/.test(rest));
ok("the hook runs before the number skills' own rule, both times", IDX.split(HOOK).slice(1).every(t => /^    \(typeof nsSprintRounds==="function"/.test(t)));
ok("no Firebase write, no 🔀, no kid or family name", !/db\.|\.set\(|\.update\(|\.remove\(|firebase|\u{1F500}/u.test(BLOCK) && !/\b(adrienne|andrew|julian|lincoln|ellis|lucy|sara|caleb|taylor|kenzie|dewalt|burris|howe|melanie|david)\b/i.test(BLOCK + HOOK));

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sprintstage-"));
fs.writeFileSync(path.join(dir, "index.html"), rest);
function boot(indexPath) {
  const clock = S.makeClock(Date.parse("2026-12-29T15:00:00-05:00")); clock.boot = clock.now;
  const sched = S.makeScheduler(clock), db = S.makeDb({}, clock, sched);
  return { dev: S.bootDevice({ name: "A", dev: "devA", clock, sched, db, indexPath, family: { familyId: "demo" } }), db };
}
const NEW = boot(path.join(__dirname, "index.html")), BASE = boot(path.join(dir, "index.html"));
const J = JSON.stringify, STU = NEW.dev.get("STARTER_UNITS");
const ids = Object.keys(STU).filter(k => typeof STU[k] === "function");
const make = id => { try { return JSON.parse(J(STU[id]())); } catch (e) { return null; } };
let seq = 0; const card = (d, n, tier) => ({ id: "c" + (++seq), subject: d, prompt: n, answer: "x", status: "active", tier: tier || "monthly" });
const setKid = (W, kid, items) => { const m = W.dev.get("masteryData"); m[kid] = items; };
const rounds = (W, u, kid) => W.dev.get("unitSprintRounds")(u, kid), eta = (W, u, kid) => W.dev.get("unitSprintEtaDays")(u, kid);

console.log("── the round that could never open ──");
const sci = make("science_starters"); sci.id = sci.id || "science_starters"; sci.kidStage = { kA: { stage: 3 }, kB: { stage: 3 }, kD: { stage: 15 } }; sci.enrolled = { kA: true, kB: true, kC: true, kD: true };
const sd = sci.decks.find(d => (d.cards || []).some(c => c.family === "My five senses"));
const five = sd.cards.filter(c => c.family === "My five senses"), at3 = five.filter(c => c.stage === 3), low = five.filter(c => c.stage !== 3);
ok("the case is real: My five senses runs across two stages", at3.length > 0 && low.length > 0, { at3: at3.length, low: low.length });
[NEW, BASE].forEach(W => { setKid(W, "kA", at3.map(c => card(sd.key, c.name))); setKid(W, "kB", five.map(c => card(sd.key, c.name))); setKid(W, "kC", at3.map(c => card(sd.key, c.name))); setKid(W, "kD", []); });
const find = (W, kid) => rounds(W, sci, kid).find(r => r.group === "My five senses");
const was = find(BASE, "kA"), now = find(NEW, "kA");
ok("before: every card the kid was given is known, and the round is locked", was && !was.unlocked && was.ready === at3.length && was.total === five.length, was);
ok("after: it asks for those cards only, and it's open", now && now.unlocked && now.total === at3.length && J(now.names) === J(sd.cards.slice().sort((x, y) => (x.order || 0) - (y.order || 0)).filter(c => c.family === "My five senses" && c.stage === 3).map(c => c.name)), now);
ok("its key and log label are the same, so a best time stays", now && was && now.key === was.key && now.logLabel === was.logLabel && now.label === was.label);
ok("the estimate says open too (it said days before)", eta(NEW, sci, "kA")[now.key] === null && eta(BASE, sci, "kA")[now.key] > 0);
const nB = find(NEW, "kB"), wB = find(BASE, "kB");
ok("a kid who holds both stages' cards keeps all of them, open as before", J(nB) === J(wB) && nB.total === five.length && nB.unlocked);
const list = (W, kid) => rounds(W, sci, kid);
const stOf = n => sd.cards.filter(c => c.name === n).map(c => c.stage);
ok("a kid who starts at Plants no longer sees rounds from the stages they started past", list(NEW, "kD").length < list(BASE, "kD").length && list(NEW, "kD").every(r => r.names.every(n => stOf(n).some(s => s >= 15))), { was: list(BASE, "kD").length, now: list(NEW, "kD").length });

console.log("── every starter unit, at every stage ──");
let units = 0, tried = 0, joined = {}; const bad = [];
ids.forEach(id => { const u = make(id); if (!u || !Array.isArray(u.decks) || !Array.isArray(u.stages) || u.stages.length < 2) return; units++;
  u.id = u.id || id; u.enrolled = { kX: true };
  const side = u.stages.some(s => s && (s.openFrom != null || s.sideOnly));
  u.stages.forEach(s => { const n = Number(s.n); if (!u.decks.some(d => (d.cards || []).some(c => c.stage === n))) return; tried++;
    u.kidStage = { kX: { stage: n } };
    const mine = []; u.decks.forEach(d => (d.cards || []).forEach(c => { if (c.stage === n) mine.push(card(d.key, c.name)); }));
    setKid(NEW, "kX", mine); setKid(BASE, "kX", mine);
    const r1 = rounds(NEW, u, "kX"), r0 = rounds(BASE, u, "kX"), byKey = {}; r0.forEach(r => { byKey[r.key] = r; });
    if (!r1.length) bad.push([id, n, "no rounds"]);
    const e1 = eta(NEW, u, "kX"); if (J(Object.keys(e1).sort()) !== J([...new Set(r1.map(r => r.key))].sort())) bad.push([id, n, "estimate lists other rounds"]);
    r1.forEach(r => { const o = byKey[r.key]; if (!o) { bad.push([id, n, "new key", r.key]); return; }
      if (!r.names.every(x => o.names.includes(x))) bad.push([id, n, "new card", r.key]);
      if (o.unlocked && !r.unlocked) bad.push([id, n, "locked again", r.key]);
      const dk = u.decks.find(d => d.key === r.deckKey), has = new Set(mine.filter(i => i.subject === r.deckKey).map(i => i.prompt));
      if (o.names.some(x => has.has(x) && !r.names.includes(x))) bad.push([id, n, "lost a card the kid holds", r.key]);
      if (!r.whole) { if (o.names.some(x => has.has(x)) && !r.unlocked) bad.push([id, n, "every given card known, still locked", r.key]);
        if (r.names.length < o.names.length && o.names.some(x => has.has(x))) joined[id] = (joined[id] || new Set()).add(r.key); } });
    r0.forEach(r => { if (r.names.some(x => mine.some(i => i.subject === r.deckKey && i.prompt === x)) && !r1.some(q => q.key === r.key)) bad.push([id, n, "a round the kid has cards for is gone", r.key]); });
    if (side) r0.forEach(r => { if (!r1.some(q => q.key === r.key)) bad.push([id, n, "a side-stage unit lost a round", r.key]); });
  }); });
ok(units + " units with stages, " + tried + " starts: a round with cards the kid was given opens once they're known, nothing held is lost, never an empty list", units > 20 && tried > 200 && !bad.length, bad.slice(0, 6));
console.log("     rounds that could not open before, by unit: " + Object.keys(joined).map(k => k + " " + joined[k].size).join(", "));

console.log("── who it leaves alone ──");
ok("a kid not on a stage: the list and the estimate are byte for byte the baseline", J(rounds(NEW, sci, "kC")) === J(rounds(BASE, sci, "kC")) && J(eta(NEW, sci, "kC")) === J(eta(BASE, sci, "kC")));
const f = NEW.dev.get("sprintStageRounds"), same = [{ label: "g", group: "g", cards: [{ name: "a", stage: 1 }] }];
ok("a unit with no stages, or one stage: the same array", f({ decks: [], kidStage: { k: { stage: 1 } } }, "k", "D", same) === same && f({ stages: [{ n: 1 }], kidStage: { k: { stage: 1 } } }, "k", "D", same) === same);
ok("cards with no stage always stay", f({ stages: [{ n: 1 }, { n: 2 }], kidStage: { k: { stage: 2 } } }, "k", "D", [{ group: "g", cards: [{ name: "a" }, { name: "b", stage: 2 }] }])[0].cards.length === 2);
ok("nothing left at all: today's list, never an empty one", f({ stages: [{ n: 1 }, { n: 2 }], kidStage: { k: { stage: 2 } } }, "k", "D", same) === same);
const before = NEW.db.log.length, tree = J(NEW.db.tree.root); rounds(NEW, sci, "kA"); eta(NEW, sci, "kA");
ok("nothing is written", NEW.db.log.length === before && J(NEW.db.tree.root) === tree && tree.length > 1);
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

/* test_side_seq.js
 * Node tests — ➡ SIDESEQ: a child STARTED on a grade's side stages of the 🌍 Geography Path goes through them in order
 * (Adrienne 2026-12-25, "lets get the brand new families scores up on these"; the walk as a brand-new 3rd–4th family, row 17).
 *
 *   1. wiring: one SIDESEQ block right after GEO56, nothing else changed; it writes nothing and names no kid
 *   2. a new 3rd grader (started on Stage 12): 12 → 13 → 14 → 15, then the path's Stage 1; a 4th grader (14): 14 → 15 → 1
 *   3. replay of the by-itself move (STAGEAUTO's own record, from = the stage it came from): the chain still holds for the
 *      3rd–4th stages and for the 5th–6th stages, where before there was no next stage at all after one move
 *   4. a child who came from the path keeps their place; the 1st–2nd side stage (no band) and other units are as before
 *
 * Reads the index.html beside it. Writes nothing; no network.
 */
const fs = require("fs"), path = require("path");
const DIR = __dirname, src = require(path.join(__dirname, "test_fixtures", "geo78_out.js")).out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // 🌏 GEO78 (Stages 22–26, 2026-12-28, test_geo78.js) is newer and sits right after this block: taken out first
const HoweGeo = require(path.join(DIR, "geo.js")), FIX = require(path.join(DIR, "test_fixtures", "side_seq_out.js"));
const OLD = FIX.out(src);
let pass = 0, fail = 0;
function ok(name, cond, extra) { if (cond) { pass++; console.log("  ok  - " + name); } else { fail++; console.log("  FAIL- " + name + (extra !== undefined ? "  " + JSON.stringify(extra).slice(0, 700) : "")); } }
const UNIT = "geography_path";

function world(S) {
  S = S || src;
  const a = S.indexOf("// STARTER_UNITS_START"), b = S.indexOf("// STARTER_UNITS_END");
  const VOCAB = S.slice(S.indexOf("const MAST_VOCAB_DEFS={"), S.indexOf('if(typeof _wrSlashDefs==="function") Object.assign(MAST_VOCAB_DEFS'));
  const G = { masteryData: {}, currData: { subjects: {} }, writes: [], unitStudies: {}, content: { innerHTML: "" }, window: { HoweGeo } };
  const db = { ref(p) { return { update(v) { G.writes.push(["update", p, v]); return Promise.resolve(); }, set(v) { G.writes.push(["set", p, v]); },
    transaction(f) { const v = f(null); G.writes.push(["transaction", p, v]); return Promise.resolve({ committed: true }); } }; } };
  const api = new Function("G", "db", `
    const masteryData=G.masteryData, currData=G.currData; let unitStudies=G.unitStudies; let masteryKid="kid"; let unitOpenId=null; const notebookSettings={};
    const window=G.window;
    function momHere(){ return true; } function _dryRun(){ return false; } function cap(s){ return s[0].toUpperCase()+s.slice(1); }
    function confirm(){ return true; }
    function renderUnits(){} const HA_LS={ setItem(){} }; const document={ getElementById:()=>G.content };
    function mastDefKeyOk(n){ return !/[.$#\\[\\]\\/]/.test(n); } function mastGateChapter(){ return null; }
    function haLazyLoad(){ return Promise.reject(new Error("no loader")); }
    function mastTierAtLeast(){ return false; } function _nbActKeys(){ return []; } function _unitActs(){ return []; } function nbUnitDays(){ return {}; }
    ${VOCAB}
    ${S.slice(a, b)}
    return { STARTER_UNITS, geocSides, _ustCards, unitStageFormOpen, unitStageFormSet, unitStageEnroll, unitStageStatus, unitStageMoveUp };`)(G, db);
  api.G = G; return api;
}
const fresh = w => { const u = w.STARTER_UNITS.geography_path({ home: "North Carolina" }); w.G.unitStudies[u.id] = u; return u; };
const startAt = (w, n) => { w.unitStageFormOpen(UNIT, "kid"); w.unitStageFormSet("stage", String(n)); w.unitStageEnroll(); };
const allOn = (w, u, n) => { const all = w.G.masteryData.kid || (w.G.masteryData.kid = []); w._ustCards(u, n).forEach(c => { const it = all.find(i => i.subject === c._dk && i.prompt === c.name); if (it) { it.status = "active"; it.tier = "weekly"; } else all.push({ id: "on_" + c._dk + c.name, subject: c._dk, prompt: c.name, status: "active", tier: "weekly", answer: c.def }); }); };
// ➡ by Mom's tap, until there is no next stage (at most `max` moves)
const walk = (w, u, max) => { const seq = [Number(u.kidStage.kid.stage)]; for (let i = 0; i < max; i++) { const s = w.unitStageStatus(u, "kid"); if (!s.next) break; allOn(w, u, u.kidStage.kid.stage); w.unitStageMoveUp(UNIT, "kid"); seq.push(Number(u.kidStage.kid.stage)); } return seq; };
// the by-itself move as STAGEAUTO's saGo records it: the next stage's cards given (➡'s own move), then from = the stage it came from
const autoWalk = (w, u, max) => { const seq = [Number(u.kidStage.kid.stage)]; for (let i = 0; i < max; i++) { const s = w.unitStageStatus(u, "kid"); if (!s.next) break; const was = Number(u.kidStage.kid.stage);
  allOn(w, u, was); w.unitStageMoveUp(UNIT, "kid"); u.kidStage.kid.from = was; seq.push(Number(u.kidStage.kid.stage)); } return seq; };

console.log("── 1. wiring ──");
const c0 = src.indexOf("// SIDESEQ_START"), c1 = src.indexOf("// SIDESEQ_END"), blk = src.slice(c0, c1), code = blk.replace(/^\/\/.*$/gm, "");
ok("one SIDESEQ block, dated, inside the STARTER_UNITS block, right after GEO56", c0 > src.indexOf("// STARTER_UNITS_START") && c1 > c0 && c1 < src.indexOf("// STARTER_UNITS_END") && src.indexOf("// SIDESEQ_START", c0 + 1) < 0 && /2026-12-25/.test(blk) && src.indexOf("// GEO56_END\n") + "// GEO56_END\n".length === c0);
ok("the block is the whole change: taken out, nothing of it is left, and a tree without it is returned as it is", !/sseq[A-Z]|SIDESEQ/.test(OLD) && FIX.out(OLD) === OLD && OLD.length === src.length - (c1 + "// SIDESEQ_END\n".length - c0));
ok("it writes nothing (no db.ref / .set( / .update( / storage) and names no kid", !/db\.ref\(|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage/.test(blk) && !/\b(Julian|Lincoln|Ellis|Lucy|Sara|Sarah|Caleb|Taylor|Andrew|Makenzie|Melanie)\b/.test(code));
ok("no 🔀 in the block; it wraps ➡'s stage once, keeping the one before", blk.indexOf("\u{1F500}") < 0 && code.split("sseqNextWas=geoxNext").length === 2);
ok("geo56_out.js takes this out first, and control_chain.js orders it ahead", fs.readFileSync(path.join(DIR, "test_fixtures", "geo56_out.js"), "utf8").split('require("./side_seq_out.js")').length === 2 && FIX.controlChain > require(path.join(DIR, "test_fixtures", "geo56_out.js")).controlChain);
ok("why the replay in part 3 matters: the by-itself move still records the stage it came from", /from:was,autoAt:now/.test(src.slice(src.indexOf("function saGo("), src.indexOf("function saGo(") + 900)));

console.log("── 2. started on a 3rd–4th stage ──");
{ const w = world(), u = fresh(w); startAt(w, 12);
  const seq = walk(w, u, 6);
  ok("a new 3rd grader, started on Stage 12: ➡ goes 12 → 13 → 14 → 15, then the path's Stage 1 and on to Stage 2", seq.join() === "12,13,14,15,1,2,3", seq);
  const o = world(OLD), uo = fresh(o); startAt(o, 12);
  ok("before: Stage 12 → Stage 1 (the walk's finding)", o.unitStageStatus(uo, "kid").next.n === 1);
  const w4 = world(), u4 = fresh(w4); startAt(w4, 14);
  ok("a new 4th grader, started on Stage 14: 14 → 15 → Stage 1 (12 and 13 stay in the menu)", walk(w4, u4, 2).join() === "14,15,1" && (() => { const s = w4.unitStageStatus(u4, "kid"); const m = w4.geocSides(u4, u4.kidStage.kid, s.next, "kid", s.side).map(x => x.n); return m.indexOf(12) >= 0 && m.indexOf(13) >= 0; })());
  const w5 = world(), u5 = fresh(w5); startAt(w5, 13); w5.unitStageMoveUp(UNIT, "kid", undefined, 12);
  ok("started on 13, Mom picks 12 from the menu: ➡ next is 14 (13 is not given twice)", w5.unitStageStatus(u5, "kid").next.n === 14);
  const w6 = world(), u6 = fresh(w6); startAt(w6, 15);
  ok("started on the last one (15): ➡ goes to the path's Stage 1, never across to the 5th–6th stages", w6.unitStageStatus(u6, "kid").next.n === 1);
  ok("nothing is written by looking: the status is a read", (() => { const n = w6.G.writes.length; w6.unitStageStatus(u6, "kid"); return w6.G.writes.length === n; })());
}

console.log("── 3. replay: the stage that starts by itself ──");
{ const w = world(), u = fresh(w); startAt(w, 12);
  ok("3rd–4th, by itself: 12 → 13 → 14 → 15 → Stage 1 → Stage 2", autoWalk(w, u, 5).join() === "12,13,14,15,1,2", u.kidStage.kid);
  const w2 = world(), u2 = fresh(w2); startAt(w2, 16);
  const seq = autoWalk(w2, u2, 7);
  ok("5th–6th, by itself: 16 → 17 → 18 → 19 → 20 → 21 → Stage 1 → Stage 2", seq.join() === "16,17,18,19,20,21,1,2", seq);
  const o = world(OLD), uo = fresh(o); startAt(o, 16);
  const before = autoWalk(o, uo, 7);
  ok("before: after one by-itself move (16 → 17) there was no next stage", before.join() === "16,17" && o.unitStageStatus(uo, "kid").next === null, before);
  // a child the old code already left on 17 with from = 16: mended by the read alone
  uo.kidStage.kid.from = 16; const w3 = world(), u3 = fresh(w3); w3.G.masteryData.kid = JSON.parse(JSON.stringify(o.G.masteryData.kid)); u3.kidStage = JSON.parse(JSON.stringify(uo.kidStage)); u3.enrolled = { kid: true };
  ok("a child already left on Stage 17 (from 16) has Stage 18 next, with no record rewritten", w3.unitStageStatus(u3, "kid").next.n === 18 && u3.kidStage.kid.from === 16 && w3.G.writes.length === 0);
  const w4 = world(), u4 = fresh(w4); startAt(w4, 12); allOn(w4, u4, 12); w4.unitStageMoveUp(UNIT, "kid"); u4.kidStage.kid.from = 12; w4.unitStageMoveUp(UNIT, "kid", undefined, 16);
  ok("…and Mom's menu pick from there (13 → 16) leaves ➡ on the 5th–6th order: Stage 17 next", Number(u4.kidStage.kid.stage) === 16 && w4.unitStageStatus(u4, "kid").next.n === 17, u4.kidStage.kid);
}

console.log("── 4. everyone else is as before ──");
{ const same = (setup, label) => { const a = world(), ua = fresh(a), b = world(OLD), ub = fresh(b); setup(a, ua); setup(b, ub);
    const sa = a.unitStageStatus(ua, "kid"), sb = b.unitStageStatus(ub, "kid");
    ok(label, JSON.stringify([sa.next && sa.next.n, sa.side && sa.side.n, a.geocSides(ua, ua.kidStage.kid, sa.next, "kid", sa.side).map(x => x.n)]) === JSON.stringify([sb.next && sb.next.n, sb.side && sb.side.n, b.geocSides(ub, ub.kidStage.kid, sb.next, "kid", sb.side).map(x => x.n)]), [sa.next && sa.next.n, sb.next && sb.next.n]); };
  same((w, u) => { startAt(w, 1); }, "a child on the path's Stage 1");
  same((w, u) => { startAt(w, 3); allOn(w, u, 3); w.unitStageMoveUp(UNIT, "kid", undefined, 12); }, "from the path's Stage 3 to Map skills by the menu: ➡ goes back to Stage 4");
  same((w, u) => { startAt(w, 3); w.unitStageMoveUp(UNIT, "kid", undefined, 12); w.unitStageMoveUp(UNIT, "kid", undefined, 13); }, "…and on to Landforms by the menu: the place on the path is kept (Stage 4)");
  same((w, u) => { startAt(w, 5); w.unitStageMoveUp(UNIT, "kid", undefined, 16); w.unitStageMoveUp(UNIT, "kid", undefined, 17); }, "from the path's Stage 5 through two 5th–6th stages: back to Stage 6");
  same((w, u) => { startAt(w, 11); }, "started on Stage 11, the 1st–2nd side stage (no band): the path's Stage 1 next");
  same((w, u) => { startAt(w, 11); allOn(w, u, 11); w.unitStageMoveUp(UNIT, "kid"); u.kidStage.kid.from = 11; }, "…and after its by-itself move to Stage 1: Stage 2 next");
  const w = world(), u = fresh(w); startAt(w, 3); w.unitStageMoveUp(UNIT, "kid", undefined, 12);
  ok("checked by number: path Stage 3 → Map skills → ➡ is Stage 4", w.unitStageStatus(u, "kid").next.n === 4);
  const a = world(), b = world(OLD);
  const other = w0 => { const id = Object.keys(w0.STARTER_UNITS).find(k => k !== UNIT && (() => { try { const r = w0.STARTER_UNITS[k](); return r && r.stages && r.stages.length > 2 && !r._shell; } catch (e) { return false; } })());
    const r = w0.STARTER_UNITS[id](); w0.G.unitStudies[r.id] = r; r.kidStage = { kid: { stage: r.stages[0].n, ts: 1 } }; const s = w0.unitStageStatus(r, "kid"); return [id, s.next && s.next.n]; };
  ok("another unit's ➡ is untouched", JSON.stringify(other(a)) === JSON.stringify(other(b)), other(a));
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

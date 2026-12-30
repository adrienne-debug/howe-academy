// test_stage_auto.js — STAGEAUTO (index.html): ➡ the next stage starts by itself when the kid is ready, and Mom's Day says so
// (Dad 2026-12-18). STAGEAUTODEFAULT, the same day: ON unless Mom turned it off. Pins: one targeted set for the switch, one claimed step, ➡'s own writes, never
// before the data is in / on a dry run / for a custom-path kid / where ➡ asks "Which book?".
"use strict";
const fs = require("fs"), path = require("path");
const src = require("./test_fixtures/unit_look_out.js").out(fs.readFileSync(path.join(__dirname, "index.html"), "utf8"));   // UNITLOOK (2026-12-29) redraws the Units pages one child at a time: taken out first, so this checks the older page it falls back to; test_unit_look.js checks the new one
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } }
const a = src.indexOf("// STAGEAUTO_START"), b = src.indexOf("// STAGEAUTO_END");
const BLOCK = src.slice(a, b), code = BLOCK.replace(/^\s*\/\/.*$/gm, "");

console.log("1. the block and its three lines");
ok("STAGEAUTO_START / _END once each, right after ROUTEBUILD", src.split("// STAGEAUTO_START").length === 2 && src.split("// STAGEAUTO_END").length === 2 && src.indexOf("// ROUTEBUILD_END\n// STAGEAUTO_START") > 0);
ok("cites the ask and the date", /2026-12-18/.test(BLOCK) && /i need them to move on/.test(BLOCK) && /moms day/.test(BLOCK));
ok("cites the default he picked", /STAGEAUTODEFAULT/.test(BLOCK) && /should be the default mode, but a mom could turn it off/.test(BLOCK.replace(/\n\/\/ +/g, " ")));
ok("its own database calls: the switch (one set) and the claim (one transaction), nothing else", (code.match(/db\.ref\(/g) || []).length === 2
  && /db\.ref\("unitStudies\/"\+unitId\+"\/kidStage\/"\+kid\+"\/autoNext"\)\.set\(v\?null:false\)/.test(code) && /db\.ref\("unitStudies\/"\+unitId\+"\/kidStage\/"\+kid\+"\/stage"\)\.transaction\(/.test(code)
  && !/\.update\(|\.remove\(|\.push\(\{/.test(code));
ok("the cards go in through ➡'s own writers", /_ustApply\(u,kid,to,"",ks\.subject,ks\.map\)/.test(code) && /_ustWrite\(unitId,kid,w,rec\)/.test(code) && !/_ustDone\(/.test(code));
ok("after-drill line, once, first in checkDrillsGraduation (the drill's Save and the paper-drill grade call it right after the scores are saved)", src.split("saAfterDrill(kid); }catch(e){}").length === 2 && /function checkDrillsGraduation\(kid,preDone\)\{\n  const pre=new Set\(preDone\|\|\[\]\);\n  try\{ if\(typeof saAfterDrill==="function"\) saAfterDrill\(kid\)/.test(src));
ok("the block names nothing of the custom-path feature (so its own control test still strips clean)", !/ROUTEBUILD|rbHas|rbAfterDrill|_rbLoaded|_rbLive/.test(BLOCK));
ok("Mom's Day line, once, in the Heads-up section", src.split("h+=saMomDayHtml();").length === 2 && /_ss\('roadmap'[^\n]*\n[^\n]*tocNoteHTML[^\n]*\n  try\{ if\(typeof saMomDayHtml==="function"\) h\+=saMomDayHtml\(\)/.test(src));
ok("kid-row line, once", src.split("inner+=saRowHtml(u,kid,isMom);").length === 2);
ok("no dialogs, no 🔀", !/confirm\(|alert\(|prompt\(/.test(code) && src.indexOf("\u{1F500}") < 0);
ok("in the control chain, and the fixture takes it out whole", require("./test_fixtures/control_chain.js").files().indexOf("stage_auto_out.js") >= 0 && !/STAGEAUTO|saAfterDrill|saMomDayHtml|saRowHtml/.test(require("./test_fixtures/stage_auto_out.js").out(require("./test_fixtures/unit_feed_out.js").out(require("./test_fixtures/read_flow_out.js").out(require("./test_fixtures/unit_flow_out.js").out(require("./test_fixtures/plain_week_out.js").out(require("./test_fixtures/setup_survey_out.js").out(src))))))));   // 📆 UNITFEED (2026-12-23) chains onto the after-drill step and the Mom's Day line from its own block, and 📖 READFLOW (2026-12-23, test_read_flow.js) wraps these from inside its own block: both taken out first · 🗓 PLAINWEEK (2026-12-24) and 🧭 UNITFLOW wrap saMomDayHtml after these: taken out first

const NOW = 1797600000000;
function world(o) {
  o = o || {};
  const calls = { sets: [], tx: [], apply: [], write: [], toast: [], renderAll: 0 };
  const mk = (stage, extra) => Object.assign({ stage, ts: 5, subject: "", map: "" }, extra || {});
  const unitStudies = o.units || {
    math: { id: "math", title: "Math Path", enrolled: { jul: true, luc: true, eli: true, lin: true }, stages: [{ n: 1, label: "To 10" }, { n: 2, label: "To 20" }, { n: 3, label: "To 30" }],
      kidStage: { jul: mk(1, { keepMe: "x" }), luc: mk(1, { autoNext: false }), eli: mk(1, { route: { tracks: [["s1", "s2"]] } }), lin: mk(3), old: mk(1, { autoNext: true }) } },
    spell: { id: "spell", title: "Spelling", cardLessons: true, enrolled: { jul: true }, stages: [{ n: 1, label: "Book 1" }, { n: 2, label: "Book 2" }], kidStage: { jul: mk(1, { subject: "aas1" }) } }
  };
  const STAT = Object.assign({ "math/jul": { stage: 1, total: 10, on: 10, need: 10, ready: true, next: { n: 2, label: "To 20" } }, "math/luc": { stage: 1, total: 10, on: 10, need: 10, ready: true, next: { n: 2, label: "To 20" } },
    "math/eli": { stage: 1, total: 10, on: 10, need: 10, ready: true, next: { n: 2, label: "To 20" } }, "math/lin": { stage: 3, total: 10, on: 10, need: 10, ready: true, next: null },
    "spell/jul": { stage: 1, total: 10, on: 10, need: 10, ready: true, next: { n: 2, label: "Book 2" } } }, o.stat || {});
  const db = { ref: p => ({
    set: v => { calls.sets.push([p, v]); },
    transaction: fn => { const cur = (o.txCur !== undefined) ? o.txCur : Number(p.split("/").reduce((x, k) => (x == null ? x : x[k]), { unitStudies })); const v = fn(cur); calls.tx.push([p, cur, v]);
      if (v !== undefined) { const ks = unitStudies[p.split("/")[1]].kidStage[p.split("/")[3]]; ks.stage = v; }
      return Promise.resolve({ committed: v !== undefined }); } }) };
  const W = {
    db: o.noDb ? null : db, unitStudies, ROSTER: ["jul", "luc", "eli", "lin"], Date: { now: () => NOW },
    momHere: () => o.mom !== false, _dryRun: () => !!o.dry, _haUnitsReady: o.loaded !== false, _haMastReady: o.loaded !== false,
    _wrEnrollLocked: () => false, uaLocked: (u, k) => !!(o.locked && o.locked === k),
    _umbAsks: (u, ks) => !!(u && u.cardLessons && ks && ks.subject),
    unitStageStatus: (u, k) => STAT[u.id + "/" + k] || null, _ustCards: (u, n) => (o.noCards ? [] : [{ name: "c" + n }]),
    _ustApply: (u, k, to, kn, sub, map) => { calls.apply.push([u.id, k, to, kn, sub, map]); return o.applyNull ? null : { iu: { x: 1 }, gate: null }; },
    _ustWrite: (unitId, k, w, rec) => { calls.write.push([unitId, k, rec]); },
    _unbKeep: ks => { const out = {}; Object.keys(ks || {}).forEach(f => { if (["stage", "knows", "subject", "map", "ts", "from"].indexOf(f) < 0 && ks[f] != null) out[f] = ks[f]; }); return out; },
    gwShowToast: m => { calls.toast.push(m); }, renderAll: () => { calls.renderAll++; },
    cap: s => s.charAt(0).toUpperCase() + s.slice(1), utsEsc: s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;"), utsJ: s => String(s)
  };
  const names = Object.keys(W);
  const api = new Function(...names, code + "\nreturn {saOn,saCan,saLook,saToggle,saRowHtml,saAfterDrill,saGo,saMomDayHtml};")(...names.map(n => W[n]));
  return { api, calls, W, U: unitStudies };
}
const tick = () => new Promise(r => setTimeout(r, 5));

(async function () {
  console.log("2. where the switch can work");
  {
    const w = world(), U = w.U;
    ok("on by default (nothing saved), off only when Mom turned it off, and a saved true from the first cut is on", w.api.saOn(U.math, "jul") && !w.api.saOn(U.math, "luc") && w.api.saOn(U.math, "old") && !w.api.saOn(U.math, "nobody"));
    ok("can: a plain stage row", w.api.saCan(U.math, "jul") && w.api.saCan(U.math, "luc"));
    ok("can't: a custom-path kid, or where ➡ asks Which book?", !w.api.saCan(U.math, "eli") && !w.api.saCan(U.spell, "jul"));
    ok("can't: a locked row, a kid not enrolled", !world({ locked: "jul" }).api.saCan(U.math, "jul") && !w.api.saCan(U.math, "nobody"));
  }
  console.log("3. the switch (Mom's tap)");
  {
    const w = world(); w.api.saToggle("math", "jul");
    ok("off: one targeted set of kidStage/<kid>/autoNext = false", JSON.stringify(w.calls.sets) === '[["unitStudies/math/kidStage/jul/autoNext",false]]' && w.U.math.kidStage.jul.autoNext === false);
    w.api.saToggle("math", "jul");
    ok("back on: the same path set to null (the default is nothing saved)", JSON.stringify(w.calls.sets[1]) === '["unitStudies/math/kidStage/jul/autoNext",null]' && !("autoNext" in w.U.math.kidStage.jul));
    const k = world({ mom: false }); k.api.saToggle("math", "jul");
    ok("not Mom: nothing", k.calls.sets.length === 0 && !("autoNext" in k.U.math.kidStage.jul));
    const d = world({ dry: true }); d.api.saToggle("math", "jul");
    ok("dry run: shown off, nothing written", d.calls.sets.length === 0 && d.U.math.kidStage.jul.autoNext === false);
    const e = world(); e.api.saToggle("math", "eli"); e.api.saToggle("spell", "jul");
    ok("a row that can't move on by itself: no switch, no write", e.calls.sets.length === 0);
    ok("the row: Mom sees the switch; a kid's device and a can't row see nothing", /saToggle\('math','luc'\)/.test(w.api.saRowHtml(w.U.math, "luc", true)) && w.api.saRowHtml(w.U.math, "luc", false) === "" && w.api.saRowHtml(w.U.math, "eli", true) === "" && w.api.saRowHtml(w.U.math, "lin", true) === "");
    ok("the row says which it is, and the button offers the other", /Stage 2 starts by itself when Jul is ready/.test(w.api.saRowHtml(w.U.math, "jul", true)) && /Wait for my tap instead/.test(w.api.saRowHtml(w.U.math, "jul", true))
      && /waits for your tap/.test(world().api.saRowHtml(world().U.math, "luc", true)) && /Start it by itself/.test(world().api.saRowHtml(world().U.math, "luc", true)));
  }
  console.log("4. after a drill");
  {
    const w = world(); const n = w.api.saAfterDrill("jul"); await tick();
    ok("ready + on: one claim on kidStage/jul/stage, 1 → 2", n === 1 && JSON.stringify(w.calls.tx) === '[["unitStudies/math/kidStage/jul/stage",1,2]]');
    ok("then ➡'s writers, once: _ustApply(stage 2) and _ustWrite", JSON.stringify(w.calls.apply) === '[["math","jul",2,"","",""]]' && w.calls.write.length === 1);
    const rec = w.calls.write[0][2];
    ok("the record: stage 2, from 1, ts = autoAt = now, the switch and her other settings ride along", rec.stage === 2 && rec.from === 1 && rec.ts === NOW && rec.autoAt === NOW && !("autoNext" in rec) && rec.keepMe === "x");
    ok("the local copy moves too; the Spelling row (Which book?) did not", w.U.math.kidStage.jul.stage === 2 && w.U.spell.kidStage.jul.stage === 1);
    ok("the switch turned off: nothing", world().api.saAfterDrill("luc") === 0);
    ok("a custom-path kid: nothing here (ROUTEBUILD's job)", world().api.saAfterDrill("eli") === 0);
    ok("no next stage: nothing", world().api.saAfterDrill("lin") === 0);
    const nr = world({ stat: { "math/jul": { stage: 1, total: 10, on: 8, need: 10, ready: false, next: { n: 2, label: "To 20" } } } });
    ok("not ready: nothing", nr.api.saAfterDrill("jul") === 0 && nr.calls.tx.length === 0);
    ok("data not loaded / dry run / no database: nothing", world({ loaded: false }).api.saAfterDrill("jul") === 0 && world({ dry: true }).api.saAfterDrill("jul") === 0 && world({ noDb: true }).api.saAfterDrill("jul") === 0);
    ok("the next stage has no cards: nothing", world({ noCards: true }).api.saAfterDrill("jul") === 0);
    const lost = world({ txCur: 2 }); lost.api.saAfterDrill("jul"); await tick();
    ok("another device got there first (stage is already 2): the claim fails, no cards written twice", lost.calls.tx[0][2] === undefined && lost.calls.apply.length === 0 && lost.calls.write.length === 0);
    const an = world({ applyNull: true }); an.api.saAfterDrill("jul"); await tick();
    ok("➡'s planner says no: nothing written", an.calls.write.length === 0);
  }
  console.log("5. Mom's Day");
  {
    const soon = { "math/jul": { stage: 1, total: 10, on: 8, need: 10, ready: false, next: { n: 2, label: "To 20" } }, "math/luc": { stage: 1, total: 10, on: 8, need: 10, ready: false, next: { n: 2, label: "To 20" } },
      "math/eli": null, "math/lin": null, "spell/jul": null };
    const s = world({ stat: soon }), h = s.api.saMomDayHtml();
    ok("switch on, 2 cards to go: starts soon", /<b>Jul<\/b> · Math Path: To 20 starts soon \(2 more cards to pass off\)\./.test(h), h);
    ok("switch turned off and not ready: no line for that kid", !/Luc/.test(h));
    const far = world({ stat: Object.assign({}, soon, { "math/jul": { stage: 1, total: 10, on: 5, need: 10, ready: false, next: { n: 2, label: "To 20" } } }) });
    ok("more than 3 to go: nothing, and no empty box", far.api.saMomDayHtml() === "");
    const w = world({ stat: { "math/eli": null, "math/lin": null, "spell/jul": null } }), h2 = w.api.saMomDayHtml();
    ok("ready + on: starts after the next drill", /Jul<\/b> · Math Path: To 20 starts after the next drill\./.test(h2), h2);
    ok("ready + off: waits for ➡", /Luc<\/b> · Math Path: ready for To 20\. It waits for ➡ on the Units page\./.test(h2));
    w.api.saAfterDrill("jul"); await tick();
    w.W.unitStageStatus = () => null; const st2 = world({ units: w.U, stat: { "math/jul": { stage: 2, total: 10, on: 0, need: 10, ready: false, next: { n: 3, label: "To 30" } }, "math/luc": null, "math/eli": null, "math/lin": null, "spell/jul": null } });
    ok("just started by itself: says so, with the new stage's name", /Jul<\/b> · Math Path: To 20 started by itself\./.test(st2.api.saMomDayHtml()), st2.api.saMomDayHtml());
    st2.U.math.kidStage.jul.ts = NOW - 1; st2.U.math.kidStage.jul.autoAt = NOW - 4 * 24 * 3600 * 1000;
    ok("a later start by Mom (ts ≠ autoAt), or older than 3 days: no 'by itself' line", !/started by itself/.test(st2.api.saMomDayHtml()));
    ok("not Mom, or data not loaded: nothing", world({ mom: false }).api.saMomDayHtml() === "" && world({ loaded: false }).api.saMomDayHtml() === "");
  }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

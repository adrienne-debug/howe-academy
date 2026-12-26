/*
 * test_done_row.js — DONEROW: a chore marked ✓ Done… today reads done on the child's list and on its room's 🔴 Now.
 * Found on a pretend family 2026-12-25 (the customer walks): "it saved as done and still showed as not done on the child's list".
 * The whole app per device (test_fixtures/house_world.js), a made-up family, NO cleaning plan (the lists come straight from the table).
 *   A   marked done before Take over: Take over brings it onto the list ticked, 0 ⭐ (before the fix: open, and nothing could close it)
 *   B   marked done today but the row is open (an older mark): ✓ Done… again ticks it; ↩ Undo puts the database back
 *   C   the room's 🔴 Now agrees with the list, both ways
 *   D   left alone: a chore done yesterday, a chore not marked, a row already ticked, no stars, no Click-off Log line, a kid's device
 *   run: node test_done_row.js
 */
"use strict";
const fs = require("fs"), path = require("path"), W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 700) + ")" : "")); } };
const J = x => JSON.stringify(x), HJS = fs.readFileSync(path.join(__dirname, "house.js"), "utf8"), T = "2026-12-08", Y = "2026-12-07";
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", room: "kitchen", verdict: "", note: "", level: 1, minutes: 10, slot: "chores", cad: "daily", pts: 5 }, o);
const FAM = () => ({ k_dsh: K({ label: "Dishes", who: "kid_a", order: 0 }), k_swp: K({ label: "Sweep", who: "kid_a", order: 1 }), k_tbl: K({ label: "Wipe the table", who: "kid_b", order: 0 }), a_fish: K({ label: "Feed the fish", who: "kid_b", order: 1, area: "animals", room: "living" }) });
const row = (d, kid, id) => JSON.parse(d.run("(function(){ const L=rtStepsFor('chores','" + kid + "',false,_todayDay)||[], i=L.findIndex(function(x){ return x&&x._hh==='" + id + "'; }); return JSON.stringify(i<0?null:{done:rtDoneOn('chores','" + kid + "',_todayDay,i),rec:slState[activeWk()+'_'+_todayDay+'_" + kid + "_cstep'+i]||null}); })()"));
const now = (d, id) => { const r = JSON.parse(d.run("JSON.stringify(rnRows('kitchen').rows)")).find(x => x.id === id); return r ? r.done : null; };
const save = (d, id, iso) => JSON.parse(d.run("JSON.stringify(doneOnSave('job','" + id + "','" + iso + "'))"));
const boot = async (jobs, meta) => { const w = await W.world({ household: { jobs, people: {}, meta: meta || {} } }), A = w.boot("A", "devA", { mom: true }); A.run("gwShowToast=function(){};mwToast=function(){};confirm=function(){ return true; };tab='moms-plan';1"); A.run(HJS); await w.flush(); await w.at(2026, 12, 8, 9, 0); return { w, A }; };
(async () => {
  console.log("A. marked done, then Take over");
  { const j = FAM(); j.k_dsh.lastDone = T; j.k_dsh.lastBy = "mom"; j.k_swp.lastDone = Y; const { w, A } = await boot(j);
    const b0 = J(w.get("bank")), l0 = J(w.get("routineLog"));
    ok("(setup) Take over is off", A.run("hhTakeoverOn()") === false);
    A.run("hhLiveRows=function(){ return []; };hhTakeover(true);1"); await w.flush();
    const r = row(A, "kid_a", "k_dsh");
    ok("Take over brings the Dishes onto Kid A's list as done", A.run("hhTakeoverOn()") === true && !!r && r.done === true, r);
    ok("…0 stars, by Mom", !!r && r.rec && r.rec.pts === 0 && r.rec.by === "mom" && J(w.get("bank")) === b0 && J(w.get("routineLog")) === l0, r);
    ok("done yesterday stays open today; not marked stays open", row(A, "kid_a", "k_swp").done === false && row(A, "kid_b", "k_tbl").done === false);
  }
  console.log("B. the row is open though it is marked done today");
  { const j = FAM(); ["k_dsh", "a_fish"].forEach(k => { j[k].lastDone = T; j[k].lastBy = "mom"; }); const { w, A } = await boot(j, { takeover: 1 });
    ok("(setup) the Dishes are open on the list, and open in the room", row(A, "kid_a", "k_dsh").done === false && now(A, "k_dsh") === false);
    const root0 = J(w.get("")), r = save(A, "k_dsh", T); await w.flush();
    ok("✓ Done… today: \"Done for today\", the row is ticked", r.ok && !r.none && r.msg === "Done for today" && row(A, "kid_a", "k_dsh").done === true, r);
    ok("C. …and the room's 🔴 Now says done", now(A, "k_dsh") === true);
    const again = save(A, "k_dsh", T); ok("once more: \"Already done on …\", nothing written", again.none === true && /^Already done on/.test(again.msg), again);
    A.run("doneOnApply(" + J(r.undo.paths) + "," + J(r.undo.sl) + ");1"); await w.flush();
    ok("↩ Undo: the week's ticks and the table as before", J(w.get("household")) === J(JSON.parse(root0).household) && row(A, "kid_a", "k_dsh").done === false && now(A, "k_dsh") === false);
    const f = save(A, "a_fish", T); await w.flush(); ok("an animals row works the same", f.ok && !f.none && row(A, "kid_b", "a_fish").done === true, f);
  }
  console.log("C. the ordinary way");
  { const { w, A } = await boot(FAM(), { takeover: 1 }), b0 = J(w.get("bank")), l0 = J(w.get("routineLog"));
    const r = save(A, "k_tbl", T); await w.flush();
    ok("marked done today: done on the list and in the room", r.msg === "Done for today" && row(A, "kid_b", "k_tbl").done === true && now(A, "k_tbl") === true, [r, now(A, "k_tbl")]);
    ok("the others are open in both", now(A, "k_dsh") === false && row(A, "kid_a", "k_dsh").done === false);
    const y = save(A, "k_swp", Y); await w.flush(); ok("D. marked done yesterday: still open today in both", y.ok && row(A, "kid_a", "k_swp").done === false && now(A, "k_swp") === false, y);
    ok("no stars, no Click-off Log line from any of it", J(w.get("bank")) === b0 && J(w.get("routineLog")) === l0);
    const B = w.boot("B", "devB"); B.run(HJS); await w.flush(); ok("a kid's device cannot mark (the gate is unchanged)", B.run("doneOnSave('job','k_dsh','" + T + "')") === null);
  }
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

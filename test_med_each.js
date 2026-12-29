/*
 * 💊 MEDEACH — each set time reminds on its own (found 2026-12-27 walking the app from what a mom does: a medicine at 8:00 AM and
 * 8:00 PM, the morning one not ticked, and the evening one never showed anywhere and never dinged). The one due now shows and dings
 * whether or not the earlier one was ticked; the earlier one stays on the list as "not ticked" till the day ends.
 * The whole app runs in the vm sandbox on the made-up family: Mom's device, a kid's own tablet (the medicine marked "can tap Taken")
 * and Dad's link, on one in-memory database. Placeholder medicines only. Then planted faults: every one must be caught.
 *   run: node test_med_each.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const FX = JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "living_demo_family.json"), "utf8"));
const MEDS = fs.readFileSync(path.join(__dirname, "meds.js"), "utf8"), IDX = path.join(__dirname, "index.html");
const J = JSON.stringify, D1 = "2026-11-10", D2 = "2026-11-11", D3 = "2026-11-12";
const hm = (iso, h, m, s) => { const d = new Date(iso + "T12:00:00"); d.setHours(h, m, s || 0, 0); return d.getTime(); };
function checker(quiet) { const r = { pass: 0, fail: 0 }; r.ok = (n, c, x) => { if (c) { r.pass++; if (!quiet) console.log("  ok  - " + n); } else { r.fail++; if (!quiet) console.log("  FAIL- " + n + (x !== undefined ? "  (" + J(x).slice(0, 500) + ")" : "")); } }; return r; }

async function scenario(T, mjs) {
  const clock = S.makeClock(hm(D1, 7, 0)); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb(JSON.parse(J(FX.db)), clock, sched);
  const dev = (name) => { const X = S.bootDevice({ name, dev: "dev_" + name, db, clock, sched, family: FX.family, indexPath: IDX }); X.set("__MEDSRC", mjs);
    X.run('__HARNESS_NO_RENDER=true; tab="kids"; var __ding=0; var __t=[]; gwShowToast=function(s){ __t.push(s); }; confirm=function(){ return true; }; hbDing=function(){ __ding++; };' +
      'haLazyLoad=(function(o){ return function(n){ if(n!=="meds") return o(n); return new Promise(function(res){ setTimeout(function(){ if(!haLazyReady("meds")) (0,eval)(__MEDSRC); res(true); },50); }); }; })(haLazyLoad);'); return X; };
  const flush = ms => sched.run(clock.now + (ms || 1500)), at = async (iso, h, m, s) => { await sched.run(hm(iso, h, m, s)); await flush(1500); };
  const A = dev("mom"), K = dev("kid"), Dd = dev("dad");
  A.momOn(); K.run('haMomOff(); kcKid="kid_b"'); Dd.run('haMomOff(); HA_LS.setItem("ha_kiosk","dad")');
  const paint = X => X.run('hbAlertItems(); mrNowHTML(); mrLineHTML("kid_b")');
  await flush(3000); [A, K].forEach(paint); await flush(500);
  A.run('medAdd("kid_b"); medFSet("what","Placeholder A"); medFSet("how","times"); medFTime(0,"08:00"); medFTimeAdd(); medFTime(1,"13:30"); medFTimeAdd(); medFTime(2,"20:00"); medFSet("long","days"); medFSet("days","2"); medFSet("kidTap",true); medSave()');
  A.run('medAdd("mom"); medFSet("what","Placeholder B"); medFSet("how","times"); medFTime(0,"20:00"); medFSet("long","open"); medSave()');
  await flush(2000); [A, K].forEach(paint); await flush(2000);
  const M = db.get("wellness/meds"), IA = Object.keys(M).find(i => M[i].what === "Placeholder A"), IB = Object.keys(M).find(i => M[i].what === "Placeholder B");
  const list = X => X.run("medDueList()").filter(d => d.id === IA).map(d => d.slot + (d.missed ? "!" : ""));
  const now = X => X.run("mrNowHTML()").html, line = X => X.run('mrLineHTML("kid_b")'), dings = () => A.run("__ding");
  await at(D1, 7, 59); T.ok("7:59: nothing due yet", J(list(A)) === "[]", list(A));
  let d = dings(); await at(D1, 8, 0, 2);
  T.ok("8:00 AM comes due and dings once", J(list(A)) === J(["08:00"]) && dings() === d + 1, [list(A), dings() - d]);
  await at(D1, 12, 0); T.ok("noon, not ticked: still due 8:00 AM, no second ding", now(A).indexOf("due 8:00 AM") > 0 && now(A).indexOf("not ticked") < 0 && dings() === d + 1);
  d = dings(); await at(D1, 13, 30, 2);
  T.ok("1:30 PM, 8:00 AM never ticked: the 1:30 PM one is due and dings on its own, no tap needed", J(list(A)) === J(["13:30", "08:00!"]) && dings() === d + 1, [list(A), dings() - d]);
  T.ok("Home Base shows both: due 1:30 PM, and 8:00 AM not ticked", now(A).indexOf("due 1:30 PM") > 0 && now(A).indexOf("8:00 AM not ticked") > 0 && now(A).indexOf("due 8:00 AM") < 0);
  T.ok("the kid's list page on Mom's device, and the kid's own tablet, show both too", [A, K].every(X => { const h = line(X); return h.indexOf("due 1:30 PM") > 0 && h.indexOf("8:00 AM not ticked") > 0; }), line(K).slice(0, 300));
  T.ok("the one due now comes first with ✓ Taken; the passed one reads Taken earlier, on every page", [now(A), line(A), line(K)].every(h => h.indexOf(">✓ Taken<") > 0 && h.indexOf(">Taken earlier<") > h.indexOf(">✓ Taken<") && h.split(">✓ Taken<").length === 2));
  const al = A.run("medAlertList()").filter(x => x.key.indexOf(IA) === 0);
  T.ok("the red-number list has one line for each, with its own key", al.length === 2 && al.some(x => /due 1:30 PM$/.test(x.label)) && al.some(x => /8:00 AM not ticked$/.test(x.label)) && al[0].key !== al[1].key, al);
  const card = X => X.run('medCardHTML("kid_b")'); Dd.run('(0,eval)(__MEDSRC)'); await flush(1500); card(Dd); await flush(1500);   // MEDDAD: on Dad's link the page asks for the record, not the file
  T.ok("the Health page (Mom's and Dad's): 8:00 AM not ticked, 1:30 PM due, 8:00 PM plain", [A, Dd].every(X => { const h = card(X); return h.indexOf('data-med-missed="08:00"') > 0 && (h.match(/>due</g) || []).length === 1 && h.indexOf('data-med-missed="13:30"') < 0 && h.indexOf('data-med-missed="20:00"') < 0; }), card(Dd).slice(0, 200));
  A.run('medTake(' + J(IA) + ',"13:30")'); await flush();
  T.ok("ticking 1:30 PM leaves 8:00 AM showing as not ticked, and never fills it in", J(list(A)) === J(["08:00!"]) && Object.values(db.get("wellness/medLog/" + IA)).map(e => e.slot).join() === "13:30", list(A));
  d = dings(); await at(D1, 20, 0, 2);
  T.ok("8:00 PM comes due and dings with 8:00 AM still not ticked", J(list(A)) === J(["20:00", "08:00!"]) && dings() === d + 1, [list(A), dings() - d]);
  T.ok("another medicine at the same time shows beside it", now(A).indexOf("Placeholder B") > 0);
  A.run('medTake(' + J(IA) + ',"08:00")'); await flush();
  T.ok("a dose that was taken but not ticked can still be ticked, and it says which time it wrote down", /^Recorded at 8:0\d PM/.test(A.run("__t[__t.length-1]")) && J(list(A)) === J(["20:00"]), list(A));
  A.run('medUndo(' + J(IA) + ',' + J(Object.keys(db.get("wellness/medLog/" + IA)).find(k => db.get("wellness/medLog/" + IA)[k].slot === "08:00")) + ')'); await flush();
  T.ok("Undo brings it back as not ticked", J(list(A)) === J(["20:00", "08:00!"]), list(A));
  A.run('medTake(' + J(IA) + ',"20:00"); medTake(' + J(IB) + ',"20:00")'); await flush();
  T.ok("the last one ticked: next due is tomorrow 8:00 AM, not this morning's", A.run('medNextDue(' + J(IA) + ')') === hm(D2, 8, 0));
  await at(D2, 7, 0); T.ok("the next morning starts clean", J(list(A)) === "[]", list(A));
  d = dings(); await at(D2, 8, 0, 2); T.ok("…and 8:00 AM dings again (the timer crossed the night)", J(list(A)) === J(["08:00"]) && dings() === d + 1, [list(A), dings() - d]);
  await at(D2, 21, 0); T.ok("a day with nothing ticked: every one of the three shows, the newest as due", J(list(A)) === J(["20:00", "08:00!", "13:30!"]), list(A));
  await at(D3, 9, 0); T.ok("past its last day: nothing", J(list(A)) === "[]" && A.run('medAhead(' + J(IA) + ',Date.now())') === null, list(A));
}
(async () => {
  const T = checker(false); await scenario(T, MEDS);
  T.ok("the MEDEACH part writes nothing", !/\bdb\b|\.set\(|\.update\(/.test(MEDS.slice(MEDS.indexOf("// MEDEACH"), MEDS.indexOf("// ── Taken (a parent"))));
  const F = [
    ["the old rule: the first unticked one stands for all", 's=s.replace("&&!medMissed(id,iso,T[i],Date.now())","").replace(/^.*\\/\\*MEDEACH\\*\\/\\n/m,"")'],
    ["the timer waits on the unticked one", 's=s.replace("const d=medAhead(id,now); if(d!=null","const d=medNextDue(id); if(d!=null&&d>now")'],
    ["the missed one is dropped", 's=s.replace("if(medMissed(id,iso,t,now)) out.push","if(false) out.push")'],
    ["the missed one still says due", 's=s.replace("if(d.missed) return medClock(d.due)+\' not ticked\'; ","")'],
    ["the Health page says nothing", 's=s.replace("medMissed(id,iso,t,Date.now())?","false?")'],
    ["ticking a later one clears the earlier one", 's=s.replace("||!!medTakenAt(id,iso,u)); });","); })&&!medTimes(m).some(function(u){ return u>t&&!!medTakenAt(id,iso,u); });")'],
  ];
  let caught = 0; for (const [n, code] of F) { const m = new Function("s", code + ";return s;")(MEDS); if (m === MEDS) { console.log("  FAIL- fault not planted: " + n); T.fail++; continue; }
    const t = checker(true); try { await scenario(t, m); } catch (e) { t.fail++; } if (t.fail) { caught++; console.log("  ok  - fault caught: " + n); T.pass++; } else { console.log("  FAIL- fault missed: " + n); T.fail++; } }
  console.log("\n" + T.pass + " passed, " + T.fail + " failed"); process.exit(T.fail ? 1 : 0);
})();

/*
 * test_kitchen_meal_reminders.js — KITDAYPREP: breakfast, lunch and snack recipes remind and thaw too, several foods on one line all reach the
 * list, and the pantry's "for Tue" tags only real matches (found on Adrienne's meals look-over, 2026-12-28: "Can you do a look over of all the
 * meals and the recipes and the pantry?"). The whole app runs on a made-up family (test_fixtures/kitchen_world.js); nothing real is read or written.
 *   run: node test_kitchen_meal_reminders.js
 */
"use strict";
const World = require("./test_fixtures/kitchen_world.js"); let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x === undefined ? "" : "  (" + JSON.stringify(x) + ")")); } };
(async () => {
  console.log("1. every meal of the day");
  let W = await World(); const J = e => JSON.parse(W.run("JSON.stringify(" + e + ")"));
  ok("a day's meals in the order they're eaten, a recipe once", J("kitDayMeals('2026-12-30').map(x=>x.slot+':'+x.meal.name)").join("|") === "b:Overnight Berry Oats|l:Tomato Basil Soup|s:Hummus & Veggie Plates|d:Slow Cooker Pot Roast", J("kitDayMeals('2026-12-30').map(x=>x.slot+':'+x.meal.name)"));
  const S = J("kitPrepSteps('2026-12-30').map(s=>[s.slot,s.when,s.label])");
  ok("breakfast's and lunch's steps are there, not only dinner's", ["b", "l", "d"].every(k => S.some(s => s[0] === k)), S);
  ok("a soup written for a 6 PM supper starts 6 hours earlier for lunch (4:45 PM → 10:45 AM)", S.some(s => s[0] === "l" && s[1] === "10:45"), S);
  ok("dinner's own steps keep their time", S.some(s => s[0] === "d" && s[1] === "08:30"), S);
  ok("only dinner's when asked for dinner's", J("kitPrepSteps('2026-12-30','d').map(s=>s.slot)").every(x => x === "d"));
  W.run("kitMarkPrep('2026-12-30','" + J("kitPlan['2026-12-30'].l.mid") + "_0')"); await W.settle(200);
  ok("a tick on lunch's step is written where dinner's always was, one path", W.writes().join() === "set kitchen/prepDone/2026-12-30/" + J("kitPlan['2026-12-30'].l.mid") + "_0");
  const T1 = await World({ now: "2026-12-30T11:00:00", edit: (P, iso, id) => { P[iso(0)] = { mid: id("Baked Ziti"), l: { mid: id("Tomato Basil Soup") } }; } });
  for (const p of ["plan", "dad"]) { T1.run("mpGoto('" + p + "')"); await T1.settle(300); ok((p === "dad" ? "Dad's Day" : "Mom's Day") + ": lunch's step is in Now at its time", /Start the soup/.test(T1.text()) && /Tomato Basil Soup, lunch/.test(T1.text())); }
  { const L = J("kitPlan['2026-12-30'].l.mid"), due = m => JSON.parse(T1.run("JSON.stringify(kitDuePrep(" + m + ").map(s=>s.slot+':'+s.label))")), l = m => due(m).some(x => /^l:/.test(x));
    ok("a missed lunch step stays through lunch, and is gone two hours after", l(12 * 60) && l(13 * 60 + 59) && !l(14 * 60) && !l(17 * 60), [due(720), due(840)]);
    const D = await World({ now: "2026-12-30T21:30:00" }), dd = JSON.parse(D.run("JSON.stringify(kitDuePrep(1290).filter(s=>s.iso==='2026-12-30').map(s=>s.slot))"));
    ok("dinner's stay until they're ticked, as before", dd.length > 0 && dd.every(x => x === "d"), dd);
    ok("a step set for after noon is given its two hours too", T1.run("kitPrepPast({slot:'l'},780,899)") === false && T1.run("kitPrepPast({slot:'l'},780,900)") === true && T1.run("kitPrepPast({slot:'s'},600,1300)") === false); }
  W = await World({ edit: (P, iso, id, meals) => { meals[id("Turkey Pinwheels")].ing = "2 lb frozen chicken breasts\n6 flour tortillas"; P[iso(1)].l = { mid: id("Turkey Pinwheels") }; } });
  ok("frozen meat for tomorrow's lunch says to thaw it today", JSON.parse(W.run("JSON.stringify(kitThawDue())")).some(x => x.slot === "l" && x.off === 1 && /chicken/.test(x.what)), W.run("JSON.stringify(kitThawDue())"));
  W = await World({ edit: (P, iso) => { P[iso(2)].l = Object.assign({}, P[iso(2)].l, { out: true }); } });
  ok("no reminder for a lunch marked eating out", !JSON.parse(W.run("JSON.stringify(kitPrepSteps('2026-12-30'))")).some(s => s.slot === "l") && W.run("kitOutIs('2026-12-30','l')"));

  console.log("2. several foods on one line");
  W = await World(); const sp = l => JSON.parse(W.run("JSON.stringify(grIngSplit(" + JSON.stringify(l) + "))")), pr = l => JSON.parse(W.run("JSON.stringify(grIngParse(" + JSON.stringify(l) + "))"));
  ok("“1/2 c mayo · 1 c grapes · salt” is three foods", sp("1/2 c mayo · 1 c grapes · salt").map(s => s.trim()).join("|") === "1/2 c mayo|1 c grapes|salt", sp("1/2 c mayo · 1 c grapes · salt"));
  ok("“a + b” still splits, and a dot in parentheses doesn't", sp("1 c rice + 2 c broth").length === 2 && sp("1 can beans (black · pinto)").length === 1);
  ok("“c” is a cup, so the food is mayo and not “c mayo”", /^mayo/i.test(pr("1/2 c mayo").name), pr("1/2 c mayo"));
  ok("the second food on a line is on the week's needs", JSON.parse(W.run("JSON.stringify(grWeekNeeds().map(n=>(n.p&&n.p.name)||n.name||''))")).some(n => /berries/i.test(n)) || W.run("!!grPanFind('berries')"));

  console.log("3. pantry tags are real matches");
  const T = (n, h) => W.run("grPanTrue(" + JSON.stringify(n) + "," + JSON.stringify(h) + ")");
  ok("honey is not hot honey, onions are not crispy onions", !T("honey", "Hot honey") && !T("onion", "Crispy onions"));
  ok("chicken thighs are chicken thighs; butter is not peanut butter", !!T("chicken thighs", "Chicken thighs") && !T("butter", "Peanut butter"));
  const used = JSON.parse(W.run("JSON.stringify((()=>{ const m=panUsedByMap(), o={}; Object.keys(m).forEach(k=>{ o[kitPantry[k]?kitPantry[k].name:k]=1; }); return Object.keys(o); })())"));
  ok("so Hot honey and Crispy onions carry no “for Tue”", used.indexOf("Hot honey") < 0 && used.indexOf("Crispy onions") < 0 && used.length > 3, used);
  ok("nothing threw", !W.sched.errors.length, W.sched.errors.slice(0, 2));
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

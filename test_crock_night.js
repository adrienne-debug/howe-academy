/*
 * test_crock_night.js — CROCKNIGHT: a crock pot lunch is started the night before, timed from the recipe's own cook time so it is on warm no more
 * than 4 hours (her words 2026-12-28: "could i make the crockpot luches the night before and have them on warm"; "Yes, it switches").
 * The whole app runs on a made-up family (test_fixtures/kitchen_world.js); nothing real is read or written.
 *   run: node test_crock_night.js
 */
"use strict";
const World = require("./test_fixtures/kitchen_world.js"); let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x === undefined ? "" : "  (" + JSON.stringify(x) + ")")); } };
const STEW = { name: "Beef Stew", ing: "2 lb stew beef, frozen\n4 potatoes", steps: "Everything into the crock pot. LOW 8 hours.", prep: [{ when: "nb", label: "Move the stew meat to the fridge to thaw" }, { when: "08:00", label: "Start the crock pot (LOW)", mins: 15 }, { when: "16:30", label: "Stir in the frozen vegetables" }] };
(async () => {
  let W = await World({ edit: (P, iso, id, meals) => { meals.stew = STEW; P[iso(1)].l = { mid: "stew" }; P[iso(4)] = { mid: "stew" }; } }); const J = e => JSON.parse(W.run("JSON.stringify(" + e + ")"));
  console.log("1. the time, from the recipe's own words");
  const plan = (steps, slot) => J("kitCrockPlan({name:'Slow cooker thing',steps:" + JSON.stringify(steps) + "}," + JSON.stringify(slot || "l") + ")"), warm = (c, eat) => eat - (c.at + c.hours * 60);
  ok("LOW 8 hours for a noon lunch starts at midnight and is on warm 4 hours", (c => c.night && c.at === 0 && c.hours === 8 && warm(c, 720) === 240)(plan("LOW 8 hours")), plan("LOW 8 hours"));
  ok("“LOW 7–8 hours” goes by the 8", plan("LOW 7–8 hours").hours === 8 && !plan("LOW 7–8 hours").more);
  ok("9 hours starts at 11 PM, 10 at 10 PM", plan("Low 8–9 h").at === -60 && plan("LOW 9–10 hours").at === -120);
  ok("7 hours would mean 1 AM, so it is midnight and set for 8", (c => c.at === 0 && c.hours === 8 && c.more)(plan("LOW 7 hours")));
  ok("6 hours or less starts the same morning, no warm", (c => !c.night && c.at === 360)(plan("LOW 6 hours")) && (c => !c.night && c.at === 480)(plan("Cook on high 4 hours")));
  ok("LOW wins where a recipe gives both", plan("LOW 8 hours or HIGH 4 hours").set === "low");
  let bad = []; for (let h = 2; h <= 14; h += .5) ["l", "b"].forEach(sl => { const c = plan("LOW " + h + " hours", sl), eat = sl === "l" ? 720 : 480; if (c && (warm(c, eat) < 0 || warm(c, eat) > 240 || c.hours < h)) bad.push([h, sl, c]); });
  ok("whatever the hours: done by the meal, and never more than 4 hours on warm", !bad.length, bad);
  ok("a 12 to 24 hour broth is left alone, and so is a meal with no time in it", plan("LOW 12–24 hours") === null && J("kitCrockPlan({name:'Soup',steps:'Simmer.'},'l')") === null);
  console.log("2. the steps on its day");
  const S = J("kitPrepSteps('2026-12-29')").filter(s => s.mid === "stew"), D = J("kitPrepSteps('2027-01-01')").filter(s => s.mid === "stew");
  ok("tomorrow's stew: start the crock pot, a night-before step", S.some(s => s.when === "nb" && s.label === "Start the crock pot on low at midnight, set for 8 hours" && s.idx === 1), S);
  ok("its “at 4:30 PM” step moves to 10:30 AM", S.some(s => s.when === "10:30" && /vegetables/.test(s.label)), S);
  ok("for supper the same recipe is untouched", D.map(s => s.when + s.label).join() === STEW.prep.map(s => s.when + s.label).join(), D);
  ok("the recipe itself is not written to", !W.writes().length && J("kitMeals.stew.prep[1].when") === "08:00");
  console.log("3. when Now says it");
  const due = m => J("kitDuePrep(" + m + ")").filter(s => s.mid === "stew").map(s => s.label);
  ok("not at 4 PM, when other night-before steps start: raw food would sit out", !due(16 * 60 + 5).length && !due(20 * 60 + 59).length, due(965));
  ok("from 9 PM it is there", due(21 * 60).length === 1);
  W.run("kitMarkPrep('2026-12-29','stew_1')"); await W.settle(200);
  ok("Done is the same tick as before, one path", W.writes().join() === "set kitchen/prepDone/2026-12-29/stew_1" && !due(1300).length);
  const N = await World({ now: "2026-12-29T00:20:00", edit: (P, iso) => { P[iso(0)].l = { mid: "stew" }; }, tree: t => { t.kitchen.meals.stew = STEW; } });
  ok("at 12:20 AM it is still there to tick", JSON.parse(N.run("JSON.stringify(kitDuePrep(20))")).some(s => s.mid === "stew" && s.night));
  ok("…and gone by breakfast time", !JSON.parse(N.run("JSON.stringify(kitDuePrep(400))")).some(s => s.mid === "stew" && s.night));
  console.log("4. the thaw moves with it");
  ok("in the pot by midnight, so the meat moves to the fridge two days ahead", J("kitThawNight(kitMeals.stew)").days === 2 && J("kitThawOf(kitMeals.stew)").days === 1);
  ok("today says it for tomorrow's stew", J("kitThawDue()").some(x => x.mid === "stew" && x.off === 1), J("kitThawDue()"));
  ok("and the recipe's own “night before” thaw step is not said too late", !S.some(s => /thaw/.test(s.label)));
  console.log("5. what she sees");
  W = await World(); W.run("ckbGo('prep')"); await W.settle(200); let t = W.text();
  ok("Prep: the step under tomorrow's lunch, with the 4 hour line", /White Bean Chicken Chili\nLunch\nStart the crock pot on low at midnight, set for 8 hours\n[^\n]*On warm 4 hours at most/.test(t), t.slice(300, 900));
  ok("tonight's dinner card: under Tonight for tomorrow", /Tonight for tomorrow\nStart the crock pot on low at midnight/.test(W.text(W.run("ckbDinnerCard(_todayStr())"))));
  W.run("ckbFold={rem:1};kitOpenRecipe(Object.keys(kitMeals).find(k=>/Chicken Chili/.test(kitMeals[k].name)))"); await W.settle(100); ok("the recipe says why, and what to do if the pot doesn't switch to warm", /doesn't switch to warm by itself, cook it in the evening/.test(W.text()));
  ok("nothing threw", !W.sched.errors.length, W.sched.errors.slice(0, 2));
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

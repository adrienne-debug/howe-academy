/*
 * 🏡 WVHOME + WVFOOD — chores and home in the set-up (Adrienne 2026-12-27, part 5 of "Build in that order").
 * Boots the WHOLE app in the repo's sandbox (fake page, in-memory pretend database, no network) as a made-up family.
 *   1. she likes every guess: three pages, and what is written   2. getting ready lists   3. stars or check marks   4. laundry
 *   5. when Dad is home   6. turns, and pets by name   7. foods, nights off, supper   8. a home with one grown-up
 *   run: node test_home_setup.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 500) : "")); } };
const kid = (id, name, grade, color) => ({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK", grade });
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const FAM = o => Object.assign({ familyId: "maple", familyName: "Maple Family", windowText: "School day", firebase: FB, roster: [kid("wren", "Wren", "5", "#1e3a5f"), kid("oli", "Oli", "3", "#c45e1a"), kid("pip", "Pip", "K", "#15803d")] }, o);
const START = new Date(2027, 0, 10, 10, 0, 0).getTime();   // Sunday
async function boot(fam, tree) {
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb(tree || {}, clock, sched);
  const A = S.bootDevice({ name: "home", dev: "dev_a", db, clock, sched, family: fam, indexPath: path.join(__dirname, "index.html") });
  await sched.run(clock.now + 3000); A.momOn();
  ["house.js", "setup.js"].forEach(f => vm.runInContext(rd(f), A.ctx, { filename: f })); try { A.run("rlHistReady()"); } catch (e) {} await sched.run(clock.now + 3000);
  const E = s => A.run(s), J = s => JSON.parse(E("JSON.stringify((" + s + ")===undefined?null:(" + s + "))"));
  E("_wv=wvNew(); wvDraw=function(){};");
  return { A, E, J, db, get: p => db.get(p), flush: async ms => sched.run(clock.now + (ms || 9000)), body: v => E("WV_VIEW." + v + "().body"),
    save: async part => { E("_wv.part='" + part + "'; _wv.busy=true; WV_SAVERS." + part + "(__s={lines:[],bad:[]})"); await sched.run(clock.now + 20000); return J("{lines:__s.lines,bad:__s.bad}"); } };
}
const jobs = B => Object.entries(B.get("household/jobs") || {}).filter(e => e[1].status !== "retired").map(e => Object.assign({ id: e[0] }, e[1]));

(async () => {
  console.log("1. every guess is fine");
  let B = await boot(FAM());
  const c1 = B.body("chores"), c3 = B.body("chmore");
  ok("the getting ready question is no longer on the first page", !/Getting ready/.test(c1) && /Getting ready lists/.test(c3));
  ok("four boxes, all closed, each with the guess in words", ["Must the morning list be done before school opens", "Nothing to buy yet", "Not planned", "Any day"].every(t => c3.indexOf(t) >= 0) && !/What can stars buy/.test(c3) && !/Where do you wash/.test(c3), c3.replace(/<[^>]+>/g, " ").slice(0, 600));
  let r = await B.save("chores");
  ok("saved, and everyone's lists are on", r.bad.length === 0 && r.lines.indexOf("Everyone’s lists are on") >= 0, r);
  ok("the store is shut until she stocks it, no spins, no extra stars taken", B.get("config/storeCfg/open") === false && B.get("settings/stars/spin") === false && B.get("settings/spotCheck/penalty/on") === false && !B.get("config/rewards") && !B.get("settings/stars/use"));
  ok("school does not wait for the morning list", B.get("config/routineRules/schoolWaits") === false && B.E("schoolWaits()") === false);
  ok("no laundry until she asks for it", !B.get("laundryLine")); ok("Dad keeps the everyday minutes", B.get("household/people/dad/school") === 45);

  console.log("2. getting ready lists");
  B = await boot(FAM()); B.E("_wv.kid='wren'"); const cr = B.body("care");
  ok("one child at a time, morning and bedtime", /Morning/.test(cr) && /Bedtime/.test(cr) && /Brush teeth/.test(cr) && !/Oli’s/.test(cr));
  const hair = B.J("wvChRows().cares").find(x => x.who === "wren" && /hair/.test(x.label)).id;
  B.E("wvCareTick('" + hair + "'); wvCareOwn('wren','morning','make the bed, eat breakfast'); wvCareOwn('wren','evening','read a book'); wvCareOut()"); ok("her steps are in the count, back on the third page", B.E("_wv.scr") === "chmore" && B.J("wvChRows().cares").filter(x => x.typed).length === 3);
  await B.save("chores"); let L = jobs(B).filter(j => j.who === "wren");
  ok("the step she took off is gone, hers are on the right lists", !L.some(j => j.id === hair) && L.some(j => j.label === "Make the bed" && j.slot === "morning") && L.some(j => j.label === "Eat breakfast" && j.slot === "morning") && L.some(j => j.label === "Read a book" && j.slot === "evening"), L.map(j => [j.label, j.slot]));
  ok("nobody else's list changed", jobs(B).some(j => j.who === "oli" && /hair/.test(j.label)) && !jobs(B).some(j => j.who !== "wren" && /Read a book/.test(j.label)));
  B = await boot(FAM()); B.E("wvCareSet(false)"); const nm = B.body("chmore"); await B.save("chores"); ok("none: no steps saved, and nothing asked about the morning list", !jobs(B).some(j => /^wt_care_/.test(j.id)) && !/Must the morning/.test(nm));

  console.log("3. stars or check marks");
  B = await boot(FAM()); B.E("wvStarSet('marks',true); _wv.open='star'"); ok("check marks: none of the star questions", !/What can stars buy|A spin on|When do stars count/.test(B.body("chmore")));
  await B.save("chores"); ok("one answer saved, the store left alone", B.get("settings/stars/use") === "marks" && !B.get("config/storeCfg") && B.get("settings/stars/spin") == null); ok("a list shows no stars", B.J("rtStepsFor('chores','wren',false)").every(s => !s.pts));
  B = await boot(FAM()); B.E("wvStarBuy('screen'); wvStarBuy('trip'); wvStarOwn('Bake cookies'); wvStarSet('spin',true); wvStarSet('look',true); wvStarSet('extra',true); wvStarSet('wait',true)"); r = await B.save("chores");
  ok("what they can buy, hers last", B.J("rwCatalog()").map(x => x.label + x.cost).join() === "Screen time60,A trip out300,Bake cookies50" && B.get("config/storeCfg") == null, B.J("rwCatalog()"));
  ok("spin, a look first for every child, the extra stars, and school waits", B.get("settings/stars/spin") == null && ["wren", "oli", "pip"].every(k => B.get("config/choreVerify/" + k) === true) && B.get("settings/spotCheck/penalty/on") == null && B.get("config/routineRules/schoolWaits") == null);
  B = await boot(FAM(), { config: { rewards: [{ emoji: "🍬", label: "Candy", cost: 15 }] } }); B.E("_wv.open='star'"); ok("a store she stocked before is never asked about or changed", !/What can stars buy/.test(B.body("chmore")) && /Your store stays as it is|Stars/.test(B.body("chmore"))); await B.save("chores"); ok("…it is still there", B.get("config/rewards/0/label") === "Candy" && B.get("config/storeCfg") == null);

  console.log("4. laundry");
  B = await boot(FAM(), { calendar: { coops: { c: { name: "Co-op", kids: ["wren"], dates: ["2027-01-14", "2027-01-28"] } } } }); B.E("wvLauSet('on',true)"); let R = B.J("wvLauRows()");
  ok("a load a day, never on the co-op day", R.map(x => x.home).join() === "0,1,2,4,5" && R.map(x => x.id).join() === "wren,oli,pip,momdad,towels", R);
  ok("a kindergartner's clothes are Mom's job, a 3rd grader does their own", R.find(x => x.id === "pip").doer === "mom" && R.find(x => x.id === "oli").doer === "oli");
  B.E("wvLauSet('n',2)"); ok("two loads a day", B.J("wvLauRows()").map(x => x.home).join() === "0,0,1,1,2"); B.E("wvLauEd('towels','home',3); wvLauEd('towels','doer','wren'); wvLauOff('momdad')"); r = await B.save("chores"); L = B.get("laundryLine");
  ok("her changes stand", L.items.towels.home === 3 && L.items.towels.doer === "wren" && !L.items.momdad && L.mode === "home", L);
  ok("in the afternoon, so no load holds the morning list; Sunday off", Object.values(L.items).every(x => x.when === "afternoon") && L.caps[0] === 2 && L.caps[6] === 0 && B.J("llOrder()").length === 4, L.caps);
  B = await boot(FAM()); B.E("wvLauSet('on',true); wvLauSet('at','mat'); wvLauSet('mat',5)"); await B.save("chores"); L = B.get("laundryLine"); ok("a laundromat: all on one day, none on the others", Object.values(L.items).every(x => x.home === 5) && L.caps[5] === 4 && [0, 1, 2, 3, 4, 6].every(d => L.caps[d] === 0), L.caps);
  B = await boot(FAM(), { laundryLine: { items: { a: { label: "All of it", order: 0 } }, asOf: "2027-01-10" } }); ok("laundry already planned is left alone", /Planned already/.test(B.body("chmore")) && !/Plan it/.test(B.body("chmore")));

  console.log("5. when Dad is home");
  B = await boot(FAM()); const big = B.J("wvChRows().rows").findIndex(x => /^wk:[0-4]$/.test(x.cad) && !x.pet); const bid = B.J("wvChRows().rows")[big].id; B.E("wvChGive(" + big + ",'dad'); wvDadSet('eve'); wvChRows()"); await B.save("chores");
  const dj = jobs(B).find(j => j.id === bid); ok("his weekly job lands on a weekend, his work days stay short", dj && dj.who === "dad" && /^wk:[56]$/.test(dj.cad) && B.get("household/people/dad/school") === 20 && B.get("household/people/dad/weekend") === 120, dj);
  ok("nobody else's days moved", jobs(B).some(j => j.who === "wren" && /^wk:[0-4]$/.test(j.cad)));

  console.log("6. turns, and pets by name");
  B = await boot(FAM()); B.E("wvChTap('pets','dog'); wvPetName('dog','Biscuit')"); const ti = B.J("wvChRows().rows").findIndex(x => x.on && x.cad === "daily" && x.who === "wren" && !x.pet), tid = B.J("wvChRows().rows")[ti].id; B.E("wvTurn(" + ti + ",'oli')"); r = await B.save("chores");
  const a = Object.entries(B.get("household/animals") || {}); ok("the dog has a page, never typed again", a.length === 1 && a[0][1].name === "Biscuit" && a[0][1].emoji === "🐕"); ok("the dog's chores say the name and point at the page", jobs(B).filter(j => /^wt_pets_dog_/.test(j.id)).length >= 3 && jobs(B).filter(j => /^wt_pets_dog_/.test(j.id)).every(j => j.animal === a[0][0]) && jobs(B).some(j => j.label === "Feed Biscuit in the morning"));
  const tj = jobs(B).find(j => j.id === tid), grp = jobs(B).filter(j => j.rot && j.rot === tj.rot); ok("two children take turns, a week each", grp.map(j => j.who).sort().join() === "oli,wren" && Object.values(B.get("config/rotationPeriod") || {}).join() === "weekly", grp);

  console.log("7. foods, nights off, supper");
  B = await boot(FAM()); const all = B.J("WV_DINNERS.length"); B.E("wvAvTap('eggs'); wvAvTap('nuts'); wvAvType('strawberries, wheat')"); let L7 = B.J("wvAvList()").map(x => x.k).sort();
  ok("a typed food that is one of the nine counts as that one", L7.join() === "eggs,gluten,nuts,own:strawberries", L7);
  const bad = B.J("WV_DINNERS.map(function(d,i){ return wvAvBad(i)?d[0]:0; }).filter(Boolean)"); ok("ideas with those foods are gone from the page", bad.indexOf("Spaghetti") >= 0 && bad.indexOf("Breakfast for dinner") >= 0 && bad.length < all && !/> ?\S+ Spaghetti/.test(B.body("meals")), bad);
  ok("the page says to read the label", /Always read the label too/.test(B.body("meals")));
  const good = B.J("WV_DINNERS.map(function(d,i){ return wvAvBad(i)?-1:i; }).filter(function(i){ return i>=0; })"); good.slice(0, 2).forEach(i => B.E("wvMeIdea(" + i + ")")); B.E("wvMeIdea(" + B.J("WV_DINNERS.findIndex(function(d){ return d[0]==='Tacos'; })") + ")");
  const nights = B.J("kitFillNights()"); B.E("wvOutTap('" + nights[1] + "'); wvWordSet('Supper'); wvMeFill()"); ok("a night off gets no dinner", !B.J("_wv.me.week").some(w => w.iso === nights[1])); r = await B.save("meals");
  ok("saved where every planner in the app looks", B.get("kitchen/settings/avoid/eggs") === true && B.get("kitchen/settings/avoid/gluten") === true && B.get("kitchen/settings/avoidOwn/strawberries") === "Strawberries" && B.E("kitAvoidList().length") === 4, B.get("kitchen/settings"));
  ok("the night off, and the word", B.get("kitchen/plan/" + nights[1] + "/d/out") === true && B.E("kitOutIs('" + nights[1] + "','d')") === true && B.E("kitDinnerWord()") === "Supper");
  B = await boot(FAM()); B.E("wvAvTap('eggs'); wvAvTap('none')"); ok("None clears the rest", B.J("wvAvList()").length === 0); B.E("wvMeIdea(0)"); await B.save("meals"); ok("and she is not asked again", B.get("kitchen/settings/avoidNone") > 0 && B.E("kitAvoidAsked()") === true);
  B = await boot(FAM(), { kitchen: { settings: { avoid: { dairy: true }, avoidOwn: { kiwi: "Kiwi" } } } }); ok("what she said before is already ticked", B.J("wvAvList()").map(x => x.k).join() === "dairy,own:kiwi"); B.E("wvAvTap('dairy'); wvMeIdea(0)"); await B.save("meals"); ok("a food she takes off comes off", !B.get("kitchen/settings/avoid/dairy") && B.get("kitchen/settings/avoidOwn/kiwi") === "Kiwi");

  console.log("8. one grown-up");
  B = await boot(FAM({ adults: { mom: "Mom" } })); ok("nothing about Dad", !/Dad/.test(B.body("chmore"))); B.E("wvLauSet('on',true); _wv.open='lau'"); ok("her clothes, not Mom and Dad's", B.J("wvLauRows()").some(x => x.label === "Your clothes") && !/Dad/.test(B.body("chmore")));

  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- threw " + (e && e.stack || e)); process.exit(1); });

/*
 * 🔁 Notebooks with no drills, from the one set-up (Adrienne 2026-12-28: her approved words go in "where the notebooks and drills choice is, since
 * the look back pages are live now"). "Just notebooks: a few review questions come back every so often" has to be true for a brand-new family, so
 * the set-up puts such a child on the Notebooks page's own "No drills" and starts the grade's cards for the subjects she picked pages for.
 * Boots the WHOLE app in the repo's sandbox as a made-up family (pretend database, no network).
 *   run: node test_nb_alone.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const rd = f => fs.readFileSync(path.join(__dirname, f), "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const kid = (id, name, grade, color) => ({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK", grade });
const FAM = { familyId: "maple", familyName: "Maple Family", windowText: "School day", firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" }, roster: [kid("oli", "Oli", "3", "#c45e1a"), kid("pip", "Pip", "K", "#15803d")] };
async function boot(tree, at) {
  const clock = S.makeClock(at); clock.boot = clock.now; const sched = S.makeScheduler(clock), db = S.makeDb(tree || {}, clock, sched);
  const A = S.bootDevice({ name: "home", dev: "dev_a", db, clock, sched, family: FAM, indexPath: path.join(__dirname, "index.html") });
  await sched.run(clock.now + 3000); A.momOn();
  ["house.js", "notebooks.js", "setup.js"].forEach(f => vm.runInContext(rd(f), A.ctx, { filename: f })); try { A.run("rlHistReady()"); } catch (e) {} await sched.run(clock.now + 3000);
  const E = s => A.run(s), J = s => JSON.parse(E("JSON.stringify((" + s + ")===undefined?null:(" + s + "))"));
  E("_wv=wvNew(); wvDraw=function(){}; const _gid=document.getElementById; document.getElementById=function(i){ return /^ce-add-/.test(i)?null:_gid.call(document,i); };");   // the sandbox makes any element it is asked for; the Add form isn't open here
  const save = async part => { E("_wv=wvNew(); wvDraw=function(){}; _wv.part='" + part + "'; _wv.kids.oli.grade='3'; _wv.kids.pip.grade='K'; _wv.start='2027-01-11'; _wv.s='9:00 AM'; _wv.e='2:30 PM'; wvSave()"); await sched.run(clock.now + 60000); return J("_wv.done||_wv.msg||null"); };
  return { E, J, get: p => db.get(p), save, all: () => JSON.parse(JSON.stringify(db.get("") || {})) };
}
const SUN = new Date(2027, 0, 10, 10, 0, 0).getTime();
(async () => {
  let B = await boot({}, SUN); const hello = B.E("WV_VIEW.hello().body").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  ok("her three lines, word for word, on the page that shows the parts", ["Together: drills find what your child missed, and the notebook brings it back on paper until it sticks.", "Just notebooks: a few review questions come back every so often, so old skills stay fresh.", "Just drills: missed cards come back sooner, and known ones come back later and later."].every(w => hello.indexOf(w) >= 0), hello);
  B.E("partOn=function(p){ return p!=='drills'; }"); const h2 = B.E("wvWhy()"); ok("a family without drills sees only the line about notebooks", /Just notebooks/.test(h2) && !/Together|Just drills/.test(h2)); B.E("partOn=undefined");
  ok("nothing written by looking", !B.get("notebookSettings"));

  let r = await B.save("notebooks");
  ok("the notebook is on the week, and the child is on No drills", B.J("nbowHas('oli')") === true && B.get("notebookSettings/oli/lookBack") === "paper", [r, B.get("notebookSettings/oli")]);
  const cards = B.J("(function(){ const m=masteryData.oli; return (Array.isArray(m)?m:Object.values(m||{})).length; })()"); ok("the grade's own cards are there to ask from", cards > 0, cards);
  ok("nothing for drills went on the week, and the plan still offers drills", !B.J("wvDrOnWeek('oli')") && !B.J("wvHas('drills')") && B.J("wvHas('notebooks')") === true);
  ok("a kindergartner is left as before: the daily boxes already mix old and new", !B.get("notebookSettings/pip/lookBack") && B.J("nbowHas('pip')") === true, B.get("notebookSettings/pip"));
  // four notebooks on: what the daily box is handed
  B.E("__wk=1; nbTargetWk=function(){ return 'week'+__wk; };"); const back = [];
  for (let i = 1; i <= 5; i++) { B.E("__wk=" + i); back.push(B.J("(haNbContext('oli').masteryItems||[]).filter(function(x){ return x.lookBack==='recent'||x.lookBack==='older'||x.lookBack==='missed'; }).length")); B.E("nbPaperSave('oli')"); }
  ok("the first notebook has nothing to look back at, and every one after it does", back[0] === 0 && back.slice(1).every(n => n > 0), back);

  const T = B.all(); B = await boot(T, SUN); r = await B.save("notebooks"); ok("saving again changes nothing about it", B.get("notebookSettings/oli/lookBack") === "paper");
  r = await B.save("drills"); ok("drills later: the notebook goes back to what the drills find", !B.get("notebookSettings/oli/lookBack") && B.J("!!wvDrOnWeek('oli')") === true && B.J("!!wvHas('drills')") === true, [r, B.get("notebookSettings/oli/lookBack")]);
  B = await boot({}, SUN); await B.save("drills"); await B.save("notebooks"); ok("a child with drills first is never put on No drills", !B.get("notebookSettings/oli/lookBack") && B.J("nbowHas('oli')") === true);
  B = await boot({ notebookSettings: { oli: { lookBack: "off" } } }, SUN); await B.save("notebooks"); ok("a mom who turned the box off keeps it off", B.get("notebookSettings/oli/lookBack") === "off");
  console.log(pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();

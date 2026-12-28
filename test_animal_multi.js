/*
 * 🐾 ANIMALS, several animals on one chore, and 🐸 — her ask 2026-12-08: "can we make it where an animal chore you can pick more than
 * one animal because like water dogs would be more than one. also can we add a frog emoji please". house.js ANIMALS (anTagsOf, anHas,
 * anTagFlip, anRemove, AN_KINDS) and the comment in index.html ANIMALSDOOR.
 *
 * The storage: a row's first animal is household/jobs/<id>/animal, as a tag always was; each one past it is
 * household/jobs/<id>/animals/<aid> = true. A row's animals = `animal` plus the keys of `animals`, so a tag saved before reads as it did.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d, Mom, Dad) with Take over on.
 * Made-up animals stored before the day starts, with single tags already saved the old way: two dogs (Rex, Max), a cat (Mochi), a fish
 * (Bubbles). A made-up chore "Water the dogs" (kid_b, daily) is the one tagged to both dogs. Mon 11/16 … Fri 11/20 some chores are ticked.
 *   0. the code: her words and the date, the writer behind Mom and _hhWrite(), 🐸 in the emoji row before 🐾.
 *   1. old single tags read the same: every row's tag = the old reader's; each animal page and 📋 Today's slot = main's house.js, byte for byte.
 *   2. a chore tagged to two dogs: on both dogs' Now, To do (a to-do) and Schedule, once on its person's list; the tag card shows it once.
 *   3. every kid's lists, Mom's and Dad's, every check mark: identical before and after all the tagging.
 *   4. the writes: each tap one targeted path (or one multi-path update of named rows); taking off, ✕ No animal, Remove an animal.
 *   5. a dry run writes nothing; nor does a kid's device.
 *   6. 🐸: offered in the add form, saved, guessed from frog / toad / tadpole words.
 * No real family's or pet's names.   run: node test_animal_multi.js     (AN_INDEX / AN_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = process.env.AN_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HOUSE = fs.readFileSync(process.env.AN_HOUSE || path.join(__dirname, "house.js"), "utf8");
const HJS = fs.readFileSync(path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1, code = s => s.replace(/\/\/[^\n]*/g, "");
const between = (h, a, b) => { const i = h.indexOf(a); if (i < 0) return ""; const j = b ? h.indexOf(b, i + a.length) : -1; return h.slice(i, j < 0 ? h.length : j); };
const strip = h => h.replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");

// main's house.js (the merge base), for "old single tags read the same"
let HOUSE_MAIN = null, MB = "";
try { MB = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); HOUSE_MAIN = cp.execSync("git show " + MB + ":house.js", { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(); } catch (e) { HOUSE_MAIN = null; }
if (HOUSE_MAIN && /anTagFlip/.test(HOUSE_MAIN)) HOUSE_MAIN = null;   // already on main: nothing older to compare with

// ── 0. the code ──
console.log("0. the code");
const BLK = HOUSE.slice(HOUSE.indexOf("// ANIMALS_START"), HOUSE.indexOf("// ANIMALS_END"));
const DOOR = SRC.slice(SRC.indexOf("// ANIMALSDOOR_START"), SRC.indexOf("// ANIMALSDOOR_END"));
const fnOf = n => { const w = code(BLK), i = w.indexOf("function " + n + "("); return i < 0 ? "" : w.slice(i, w.indexOf("\nfunction ", i + 5)); };
ok("her words and the date are in the block (several animals, the frog)", /2026-12-08/.test(BLK) && /you can pick more than one animal/.test(BLK) && /can we add a frog emoji please/.test(BLK));
ok("index.html: only ANIMALSDOOR's comment names the new path; the door still writes nothing", /household\/jobs\/<id>\/animals\/<aid>/.test(DOOR) && !/\bdb\b|\.set\(|\.update\(|_hhWrite/.test(code(DOOR).replace('SS_OTHER_VIEWS.push("animals");', "")));
ok("anTagFlip: Mom only, an animal chore (or one with a pet's tag, PETCARE) only, the write behind _hhWrite(), one update", /if\(!anMom\(\)\) return null/.test(fnOf("anTagFlip")) && /if\(!pcPet\(j\)\) return null/.test(fnOf("anTagFlip")) && /if\(_hhWrite\(\)\) db\.ref\(\)\.update\(upd\)/.test(fnOf("anTagFlip")) && count(fnOf("anTagFlip"), "db.ref") === 1);
const TAGW = fnOf("anTag") + fnOf("anTagFlip") + fnOf("anRemove");
ok("tag, chip and Remove: every path they build names one row's animal, its animals, or one animal in one row's map", (TAGW.match(/\[(?:P|"household\/jobs\/"\+id\+")[^\]]*\]=/g) || []).every(x => /\[P\+"animal"\]|\[P\+"animals"\]|\[P\+"animals\/"\+aid\]|\["household\/jobs\/"\+id\+"\/animals\/"\+aid\]/.test(x)) && (TAGW.match(/\[(?:P|"household\/jobs\/"\+id\+")[^\]]*\]=/g) || []).length >= 7, TAGW.match(/\[(?:P|"household\/jobs\/"\+id\+")[^\]]*\]=/g));
ok("no 🔀; no em dash in the new words", SRC.indexOf("\u{1F500}") < 0 && HOUSE.indexOf("\u{1F500}") < 0 && !/—/.test((fnOf("anTagRow") + fnOf("anTagFlip")).match(/'[^'\n]*'|"[^"\n]*"/g).join(" ")));

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "animals", verdict: "", note: "", level: 1 }, o);
const AN = { rex: "an_t_rex", max: "an_t_max", mochi: "an_t_mochi", bub: "an_t_bub" };
function household() {
  const h = HW.household("on"), jb = h.jobs;
  h.animals = { [AN.rex]: { name: "Rex", emoji: "🐕", order: 1, ts: 1 }, [AN.max]: { name: "Max", emoji: "🐕", order: 2, ts: 2 }, [AN.mochi]: { name: "Mochi", emoji: "🐈", order: 3, ts: 3 }, [AN.bub]: { name: "Bubbles", emoji: "🐟", order: 4, ts: 4 } };
  jb.an_c_dog.animal = AN.rex; jb.an_a_fish.animal = AN.bub; jb.an_a_cat.animal = AN.mochi;   // single tags saved before (the old shape)
  jb.an_b_water = K({ label: "Water the dogs", emoji: "💧", who: "kid_b", slot: "chores", cad: "daily", minutes: 5, pts: 3, order: 6 });
  jb.an_m_frog = K({ label: "Mist the frog tank", emoji: "💦", who: "mom", slot: "", cad: "daily", src: { kind: "momChore", id: "frogmist" }, order: 5 });
  return h;
}
const TICKS = [["2026-11-16", "kid_b", "an_b_water"], ["2026-11-18", "kid_b", "an_b_water"], ["2026-11-17", "kid_c", "an_c_dog"], ["2026-11-18", "kid_a", "an_a_fish"],
  ["2026-11-20", "kid_b", "an_b_water"], ["2026-11-20", "kid_a", "an_a_fish"], ["2026-11-19", "mom", "an_m_frog"]];
async function tick(w, A, who, id) {
  const r = A.run.bind(A);
  if (who === "mom" || who === "dad") { r("haMomOn()"); const key = r('(function(){ var j=hhJobs()["' + id + '"]; return (j.src&&j.src.id)||"' + id + '"; })()'); r((who === "mom" ? "mcToggle(" : "dcToggle(") + J(key) + ")"); await w.flush(1000); return; }
  r('haMomOff(); tab="kids"; day=_todayDay;');
  const pos = JSON.parse(r('JSON.stringify((function(){ var out=null; ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + who + '",true)||[]).forEach(function(st,i){ if(st&&st._hh==="' + id + '") out=[s,i]; }); }); return out; })())'));
  if (!pos) throw new Error("not on a list: " + id);
  r(pos[0] === "morning" ? 'toggleMorningStep("' + who + '",' + pos[1] + ')' : 'toggleRtStep("' + pos[0] + '","' + who + '",' + pos[1] + ')'); await w.flush(1000); r("haMomOn()");
}
async function build(house) {
  const w = await HW.world({ household: household(), index: INDEX });
  const A = w.boot("A", "devA", { mom: true });
  await w.flush(60000);
  for (const d of ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]) { const p = d.split("-").map(Number); await w.at(p[0], p[1], p[2], 8, 0); for (const t of TICKS.filter(t => t[0] === d)) await tick(w, A, t[1], t[2]); }
  await w.at(2026, 11, 20, 18, 0);
  vm.runInContext(house, A.ctx, { filename: "house.js" }); vm.runInContext(HJS, A.ctx, { filename: "health.js" });
  return { w, A, R: e => A.run(e) };
}
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
function draw(W, view, extra) { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + 'mpSubView="' + view + '"; ' + (extra || "") + ' renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
const animalsPage = (W, aid) => draw(W, "animals", 'anWho="' + (aid || "") + '";');
const writesOf = (W, m) => W.w.since(m).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on");
const pathsOf = ws => [].concat(...ws.map(x => x.op === "update" ? x.keys.map(k => (x.path ? x.path + "/" : "") + k) : [x.path]));
const TARGET = /^household\/(jobs\/[A-Za-z0-9_]+\/(animal|animals|animals\/an_[A-Za-z0-9_]+)|animals\/an_[A-Za-z0-9_]+)$/;
const now = H => between(H, "🔴 Now", "📝 To do"), todo = H => between(H, "📝 To do", "📅 Schedule"), sched = H => between(H, "📅 Schedule", "Past days are");
const tagsOf = (W, id) => JSON.parse(W.R('JSON.stringify(anTagsOf(hhJobs()["' + id + '"]))'));
const call = (W, e) => { const mk = W.w.mark(); const r = W.R("JSON.stringify(" + e + ")"); return { r: r === undefined ? null : JSON.parse(r), w: writesOf(W, mk) }; };
// how many times a chore is on anybody's list, for each day (it must be once, on its person's)
const onLists = (L, label) => { const o = {}; Object.keys(L).forEach(k => { if (/\/raw$/.test(k)) return; const n = J(L[k]).split(J(label)).length - 1; if (n) o[k] = n; }); return o; };

(async function () {
  const T0 = Date.now();
  const W = await build(HOUSE), W0 = HOUSE_MAIN ? await build(HOUSE_MAIN) : null;
  W.R('var _gid=document.getElementById.bind(document); document.getElementById=function(id){ return /^hh-add-/.test(id)?null:_gid(id); };');   // no chore card open

  // ── 1. old single tags read the same ──
  console.log("1. old single tags");
  const OLD = '(function(j){ return (j&&j.animal&&anTagOk(j.animal))?String(j.animal):""; })';   // ANIMALS' reader before 2026-12-08
  ok("every row's tag = the old reader's (the dog's water → Rex, the fish → Bubbles, the litter → Mochi, the rest none)", W.R('(function(){ var J=hhJobs(), o=' + OLD + '; return Object.keys(J).every(function(id){ var t=anTagsOf(J[id]); return anTagOf(J[id])===o(J[id])&&t.length===(o(J[id])?1:0); }); })()') === true && J(tagsOf(W, "an_c_dog")) === J([AN.rex]) && J(tagsOf(W, "an_a_fish")) === J([AN.bub]));
  ok("…a tag pointing at no animal still reads as none", W.R('anTagsOf({animal:"an_gone"}).length===0&&anTagOf({animal:"an_gone"})===""&&anHas({animal:"an_gone"},"an_gone")===false') === true);
  if (W0) {
    const pages = Wx => [AN.rex, AN.max, AN.mochi, AN.bub].map(aid => animalsPage(Wx, aid)).concat([draw(Wx, "health", 'hpgWho="today";')]);
    const noChore = h => h.replace(/<div style="padding:8px 0 2px"><button onclick="anChoreAdd\(''\)"[^>]*>＋ Chore<\/button><\/div>/g, "").replace(/<button onclick="anChoreAdd\('[a-z_]*'\)"[^>]*>＋ Chore<\/button>/g, "");   // test_animal_chore_add.js's buttons (2026-12-08)
    const P1 = pages(W).map(noChore), P0 = pages(W0);
    ok("each animal's page (Now · To do · Schedule) and 📋 Today's 🐾 slot: byte for byte main's house.js (merge base " + MB.slice(0, 8) + ")", P1.every((h, i) => h === P0[i]), P1.map((h, i) => h === P0[i]));
    const L1 = noChore(animalsPage(W, "")), L0 = animalsPage(W0, "");
    ok("…the tag card: the same rows and chips, only the hint line and each tagged row's ＋ Another animal are new", L1.replace(/; ＋ Another animal when it is for more than one\./, ".").replace(/<button onclick="anRetagOpen\('[a-z_]+'\)" style="[^"]*">＋ Another animal<\/button>/g, "") === L0, strip(L1).slice(0, 300));
  } else console.log("  (main's house.js already has this, or no git here: the byte-for-byte page check is skipped)");
  const rex0 = animalsPage(W, AN.rex);
  ok("before tagging: Water the dogs is on no dog's page, and under \"Not tagged yet\"", !/Water the dogs/.test(rex0) && !/Water the dogs/.test(animalsPage(W, AN.max)) && /Water the dogs/.test(between(animalsPage(W, ""), "Not tagged yet", "Tagged ·")));

  // ── 2. one chore, two dogs ──
  console.log("2. one chore, two dogs");
  const lists0 = J(HW.lists(W.A)), marks0 = J([W.w.get("routineLog"), W.w.get("momday"), W.w.get("dadday")]);
  const L0 = HW.lists(W.A), once0 = onLists(L0, "Water the dogs");
  ok("Water the dogs is on kid_b's chores list once a day, nowhere else", Object.keys(once0).length > 0 && Object.keys(once0).every(k => /^chores\/kid_b\//.test(k) && once0[k] === 1), once0);
  const t1 = call(W, 'anTag("an_b_water","' + AN.rex + '")');
  ok("the first tap (🐕 Rex on the untagged row): ONE set of household/jobs/an_b_water/animal, as a tag always was", t1.w.length === 1 && t1.w[0].op === "set" && t1.w[0].path === "household/jobs/an_b_water/animal" && W.w.get("household/jobs/an_b_water/animal") === AN.rex && W.w.get("household/jobs/an_b_water/animals") == null, t1);
  let a = animalsPage(W, "");
  ok("…the row closes with 🐕 Rex and ＋ Another animal", /anRetagOpen\('an_b_water'\)[^>]*>🐕 Rex<\/button><button onclick="anRetagOpen\('an_b_water'\)"[^>]*>＋ Another animal</.test(a), strip(between(a, "Water the dogs", "border-bottom")));
  W.R("anRetagOpen('an_b_water')"); a = animalsPage(W, "");
  const rowA = between(a, "Water the dogs", "</div></div>");
  ok("＋ Another animal: every animal's chip, Rex lit, each one adds or takes off (anTagFlip), ✕ No animal and Done", /anTagFlip\('an_b_water','an_t_rex'\)[^>]*background:#A0622D[^>]*>🐕 Rex</.test(rowA) && /anTagFlip\('an_b_water','an_t_max'\)[^>]*background:#fff[^>]*>🐕 Max</.test(rowA) && /anTag\('an_b_water',''\)[^>]*>✕ No animal/.test(rowA) && />Done</.test(rowA), strip(rowA));
  const t2 = call(W, 'anTagFlip("an_b_water","' + AN.max + '")');
  ok("🐕 Max: ONE update, household/jobs/an_b_water/animals/" + AN.max + " = true; Rex's tag untouched", t2.w.length === 1 && t2.w[0].op === "update" && J(pathsOf(t2.w)) === J(["household/jobs/an_b_water/animals/" + AN.max]) && W.w.get("household/jobs/an_b_water/animals/" + AN.max) === true && W.w.get("household/jobs/an_b_water/animal") === AN.rex && J(t2.r) === J({ ["household/jobs/an_b_water/animals/" + AN.max]: true }), t2);
  ok("…the row stays open for the next chip; it reads Rex and Max, in list order", W.R("anRetag") === "an_b_water" && J(tagsOf(W, "an_b_water")) === J([AN.rex, AN.max]));
  ok("…in memory the row is the same row plus its two tags: nothing else moved", (function () { const j = JSON.parse(W.R('JSON.stringify(hhJobs().an_b_water)')), want = Object.assign({}, household().jobs.an_b_water, { animal: AN.rex, animals: { [AN.max]: true } }); return J(Object.keys(j).sort().map(k => [k, j[k]])) === J(Object.keys(want).sort().map(k => [k, want[k]])); })());
  W.R("anRetagOpen('')");
  const rexP = animalsPage(W, AN.rex), maxP = animalsPage(W, AN.max), mochiP = animalsPage(W, AN.mochi);
  ok("🔴 Now: Water the dogs on Rex's page AND Max's (✅, kid_b ticked it today), not on Mochi's", /✅[\s\S]{0,200}Water the dogs/.test(now(rexP)) && /✅[\s\S]{0,200}Water the dogs/.test(now(maxP)) && !/Water the dogs/.test(mochiP) && now(rexP).indexOf(W.R('hhWhoName("kid_b")')) > 0 && now(maxP).indexOf(W.R('hhWhoName("kid_b")')) > 0, [strip(now(rexP)), strip(now(maxP))]);
  ok("…Rex still has his own dog's water too (2 chores today); Max only the shared one", /Fill the dog/.test(now(rexP)) && !/Fill the dog/.test(now(maxP)) && /of 2 done/.test(now(rexP)) && /1 of 1 done/.test(now(maxP)));
  const T = JSON.parse(W.R('JSON.stringify(anToday())'));
  ok("…the mark on both pages is kid_b's own list's mark (one chore, one check mark)", T.an_b_water && T.an_b_water.done === true && T.an_b_water.who === "kid_b" && (function () { const st = HW.lists(W.A, { days: ["friday"] })["chores/kid_b/friday"].filter(x => J(x).indexOf('"Water the dogs"') >= 0); return st.length === 1 && st[0]._done === true; })());
  ok("📅 Schedule: Water the dogs is on both dogs' weeks, every day of it, with the same cells", (function () { const R = JSON.parse(W.R('JSON.stringify(anSchedData("' + AN.rex + '"))')), M = JSON.parse(W.R('JSON.stringify(anSchedData("' + AN.max + '"))')); return R.filter(d => d.cells && d.cells.an_b_water).length >= 5 && R.every((d, i) => J(d.cells && d.cells.an_b_water) === J(M[i].cells && M[i].cells.an_b_water)) && M.every(d => !d.cells || Object.keys(d.cells).every(id => id === "an_b_water")); })());
  ok("…drawn: the daily count shows on Max's week (the shared chore is his only one)", /daily/.test(sched(maxP)));
  // a to-do from Rex's page tags Rex only, then Max is added to it
  const td = call(W, 'anTdSave("' + AN.rex + '","Buy a dog bed","🛏")'), tdId = td.r;
  const tj = W.w.get("household/jobs/" + tdId);
  ok("＋ To-do on Rex's page: one set of the new row, tagged to Rex only (animal, no map), as before", tdId && td.w.length === 1 && td.w[0].op === "set" && tj.animal === AN.rex && tj.animals === undefined && J(JSON.parse(W.R('JSON.stringify(anTagsOf(hhJobs()["' + tdId + '"]))'))) === J([AN.rex]), td);
  ok("…on Rex's 📝 To do, not on Max's", /Buy a dog bed/.test(todo(animalsPage(W, AN.rex))) && !/Buy a dog bed/.test(todo(animalsPage(W, AN.max))));
  call(W, 'anTagFlip(' + J(tdId) + ',"' + AN.max + '")');
  ok("…＋ Max on it: now on both dogs' 📝 To do, once each", count(todo(animalsPage(W, AN.rex)), "Buy a dog bed") === 1 && count(todo(animalsPage(W, AN.max)), "Buy a dog bed") === 1);
  a = animalsPage(W, "");
  ok("the tag card shows Water the dogs ONCE, under Tagged, its chip \"🐕 Rex · 🐕 Max\"", count(a, ">Water the dogs<") === 1 && /Tagged ·[\s\S]*Water the dogs/.test(a) && /anRetagOpen\('an_b_water'\)[^>]*>🐕 Rex · 🐕 Max</.test(a), strip(between(a, "Water the dogs", "border-bottom")));
  ok("…🐾 Your animals counts it for each dog (Rex 2 chores, Max 1)", /🐕 Rex <span[^>]*>2 chores/.test(a) && /🐕 Max <span[^>]*>1 chore\b/.test(a), strip(between(a, "Your animals", "Add an animal")));
  const slot = between(draw(W, "health", 'hpgWho="today";'), '<div id="hpg-animals">', "</div></div></div></div>");
  ok("📋 Today's 🐾 slot: Water the dogs on Rex's card and on Max's", /🐕 Rex[\s\S]*Water the dogs[\s\S]*🐕 Max[\s\S]*Water the dogs/.test(slot) && count(slot, "Water the dogs") === 2, strip(slot).slice(0, 500));
  ok("Household's anRows holds the chore once (the Animals list is one list, by its first animal)", JSON.parse(W.R('JSON.stringify(anRows())')).filter(id => id === "an_b_water").length === 1);
  await W.w.flush(0);

  // ── 3. the lists ──
  console.log("3. the lists");
  const L1 = HW.lists(W.A);
  ok("every kid's four lists (raw and each day), each check mark, Mom's and Dad's lists: identical before and after the tagging", J(L1) === lists0);
  ok("…the stored check marks, Mom's and Dad's days: identical", J([W.w.get("routineLog"), W.w.get("momday"), W.w.get("dadday")]) === marks0);
  ok("…Water the dogs still once a day on kid_b's list, nowhere else", J(onLists(L1, "Water the dogs")) === J(once0));

  // ── 4. taking off, ✕ No animal, Remove ──
  console.log("4. the writes");
  { const r = call(W, 'anTagFlip("an_b_water","' + AN.rex + '")');
    ok("taking off Rex (the row's first): one update, household/jobs/an_b_water/animal = null; Max stays", r.w.length === 1 && J(pathsOf(r.w)) === J(["household/jobs/an_b_water/animal"]) && W.w.get("household/jobs/an_b_water/animal") == null && J(tagsOf(W, "an_b_water")) === J([AN.max]) && !/Water the dogs/.test(animalsPage(W, AN.rex)) && /Water the dogs/.test(animalsPage(W, AN.max)), r); }
  { const r = call(W, 'anTagFlip("an_b_water","' + AN.rex + '")');
    ok("…Rex again: the row has an animal, so he goes in the map: animals/" + AN.rex + " = true", r.w.length === 1 && J(pathsOf(r.w)) === J(["household/jobs/an_b_water/animals/" + AN.rex]) && J(tagsOf(W, "an_b_water")) === J([AN.rex, AN.max]), r); }
  { const r = call(W, 'anTagFlip("an_b_water","' + AN.max + '")');
    ok("taking off Max (in the map): animals/" + AN.max + " = null only", r.w.length === 1 && J(pathsOf(r.w)) === J(["household/jobs/an_b_water/animals/" + AN.max]) && W.w.get("household/jobs/an_b_water/animals/" + AN.max) == null && J(tagsOf(W, "an_b_water")) === J([AN.rex]), r); }
  call(W, 'anTagFlip("an_b_water","' + AN.max + '")');
  { const r = call(W, 'anTag("an_b_water","")');
    ok("✕ No animal on a row with two (both in its map now, its animal already off): ONE update, its animals to null (the row only)", r.w.length === 1 && r.w[0].op === "update" && J(pathsOf(r.w)) === J(["household/jobs/an_b_water/animals"]) && tagsOf(W, "an_b_water").length === 0 && W.w.get("household/jobs/an_b_water/animals") == null && W.w.get("household/jobs/an_b_water/animal") == null, r); }
  call(W, 'anTagFlip("an_b_water","' + AN.max + '")');
  ok("…an untagged row's first chip is its `animal` again (no map)", W.w.get("household/jobs/an_b_water/animal") === AN.max && W.w.get("household/jobs/an_b_water/animals") == null);
  call(W, 'anTagFlip("an_b_water","' + AN.rex + '")');
  { const r = call(W, 'anTag("an_b_water","' + AN.rex + '")');
    ok("anTag (one animal only) on a row with two: one update, animal = Rex, animals = null", r.w.length === 1 && J(pathsOf(r.w).sort()) === J(["household/jobs/an_b_water/animal", "household/jobs/an_b_water/animals"]) && J(tagsOf(W, "an_b_water")) === J([AN.rex]), r); }
  call(W, 'anTagFlip("an_b_water","' + AN.max + '")');
  { const r = [call(W, 'anTagFlip("c_a_dishes","' + AN.rex + '")'), call(W, 'anTagFlip("an_b_water","an_nobody")'), call(W, 'anTagFlip("an_b_water","")')];
    ok("a house chore can't be tagged; nor an animal not on the list; nothing written", r.every(x => x.r === null && x.w.length === 0) && W.w.get("household/jobs/c_a_dishes/animals") == null, r); }
  // Remove Max: he is in two rows' maps (Water the dogs, the dog bed)
  { W.R("anEditOpen('" + AN.max + "')"); W.R("anRemoveAsk('" + AN.max + "')"); const r = call(W, 'anRemove("' + AN.max + '")');
    const want = ["household/animals/" + AN.max, "household/jobs/an_b_water/animals/" + AN.max, "household/jobs/" + tdId + "/animals/" + AN.max].sort();
    ok("Remove Max: ONE update, his record and his place in each row's map; every row keeps Rex", r.w.length === 1 && r.w[0].op === "update" && J(pathsOf(r.w).sort()) === J(want) && W.w.get("household/animals/" + AN.max) == null && W.w.get("household/jobs/an_b_water/animals") == null && J(tagsOf(W, "an_b_water")) === J([AN.rex]) && J(tagsOf(W, tdId)) === J([AN.rex]) && W.R('hhJobs().an_b_water.animals===undefined') === true, r); }
  { W.R("anEditOpen('" + AN.mochi + "')"); W.R("anRemoveAsk('" + AN.mochi + "')"); const r = call(W, 'anRemove("' + AN.mochi + '")');
    ok("Remove Mochi (single tags only): the one remove as before; the litter's tag stays and reads as none", r.w.length === 1 && r.w[0].op === "remove" && r.w[0].path === "household/animals/" + AN.mochi && W.w.get("household/jobs/an_a_cat/animal") === AN.mochi && tagsOf(W, "an_a_cat").length === 0, r); }
  ok("every write in this test went to a targeted path: one row's animal / animals / one animal in its map, one animal, or one new row", (function () { const all = pathsOf(writesOf(W, 0).filter(x => x.dev === "devA")).filter(p => /animal/.test(p)); return all.length >= 15 && all.every(p => TARGET.test(p)); })(), pathsOf(writesOf(W, 0).filter(x => x.dev === "devA")).filter(p => /animal/.test(p) && !TARGET.test(p)));
  ok("…and not one whole-node write of household, household/jobs or a row", writesOf(W, 0).filter(x => x.dev === "devA").every(x => !/^household(\/jobs(\/[^/]+)?)?$/.test(x.path) || (x.op === "update" && x.path === "") || (x.op === "set" && x.path === "household/jobs/" + tdId)));
  await W.w.flush(0);
  ok("EVERY tap above left every kid's lists, Mom's, Dad's and every check mark as they were", J(HW.lists(W.A)) === lists0 && J([W.w.get("routineLog"), W.w.get("momday"), W.w.get("dadday")]) === marks0);

  // ── 5. a dry run; a kid's device ──
  console.log("5. a dry run; not Mom");
  { const D = W.w.boot("D", "devD", { mom: true }); await W.w.flush(5000); vm.runInContext(HOUSE, D.ctx, { filename: "house.js" }); D.ctx.location.search = "?dryrun=1";
    const before = J(W.w.get("")), mk = W.w.mark(), r = D.run.bind(D);
    const res = [r('JSON.stringify(anTagFlip("an_c_dog","' + AN.bub + '"))'), r('JSON.stringify(anTagFlip("an_b_water","' + AN.rex + '"))'), r('JSON.stringify(anTag("an_b_water",""))')];
    r('anRemoveAsk("' + AN.rex + '")'); r('anRemove("' + AN.rex + '")');
    await W.w.flush(5000);
    ok("?dryrun=1: add a second animal, take one off, ✕ No animal, Remove: not one write, the database byte for byte the same", writesOf(W, mk).length === 0 && J(W.w.get("")) === before && res[0] !== "null" && res[1] !== "null", [writesOf(W, mk), res]); }
  { const K2 = W.w.boot("K", "devK", {}); await W.w.flush(5000); vm.runInContext(HOUSE, K2.ctx, { filename: "house.js" });
    const mk = W.w.mark(), res = [K2.run('anTagFlip("an_c_dog","' + AN.bub + '")'), K2.run('anTagFlip("an_b_water","' + AN.rex + '")')];
    ok("a kid's device: anTagFlip refused, nothing written", res.every(x => x === null) && writesOf(W, mk).length === 0, res); }

  // ── 6. 🐸 ──
  console.log("6. 🐸");
  const kinds = JSON.parse(W.R('JSON.stringify(AN_KINDS.map(function(k){ return k[0]; }))'));
  ok("🐸 is in the emoji row, right before the 🐾 catch-all (still last)", kinds[kinds.length - 1] === "🐾" && kinds[kinds.length - 2] === "🐸" && kinds.filter(k => k === "🐸").length === 1, kinds);
  W.R("anAddToggle()"); a = animalsPage(W, "");
  ok("…offered in ＋ Add an animal", /onclick="anFormEmoji\('🐸'\)"[^>]*>🐸</.test(a));
  const frog = call(W, 'anAddSave("Hopper","🐸")'); await W.w.flush(0);
  ok("…saved as 🐸 (not turned into 🐾)", frog.r && W.w.get("household/animals/" + frog.r + "/emoji") === "🐸" && /🐸 Hopper/.test(animalsPage(W, "")));
  const g = lbl => W.R('anGuess({label:' + J(lbl) + '})');
  ok("the guess: frog, frogs, toad, toads, tadpole, tadpoles → Hopper (the one 🐸)", ["Mist the frog tank", "Feed the frogs", "Feed the toad", "Clean the toads' bin", "Change the tadpole water", "Count the tadpoles"].every(l => g(l) === frog.r), ["Mist the frog tank", "Feed the frogs", "Feed the toad", "Clean the toads' bin", "Change the tadpole water", "Count the tadpoles"].map(g));
  ok("…not from a word that only holds it (froggy, toadstool)", g("Wash the froggy towel") === "" && g("Rake the toadstools") === "");
  a = animalsPage(W, "");
  ok("…drawn dashed with a \"?\" on Mist the frog tank's row; nothing saved", /border:1\.5px dashed #A0622D[^>]*>🐸 Hopper\?</.test(between(a, "Mist the frog tank", "border-bottom")) && W.w.get("household/jobs/an_m_frog/animal") == null);
  W.R("anEditOpen('" + frog.r + "')"); W.R("anFormEmoji('🐸')");
  ok("…✎ Hopper keeps 🐸 lit in the row", /anFormEmoji\('🐸'\)" style="[^"]*#A0622D/.test(animalsPage(W, "")));

  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

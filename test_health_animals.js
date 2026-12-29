/*
 * 🐾 ANIMALS — animals inside ❤️ Health (slice 8 of PLAN_health_category_2026-11-17.md §3, §4b; her "start those other 9" 2026-12-05).
 * Her answer 11/18: "animals inside health"; her rule 11/17 "Yes, every area": a page per animal with Now · To do · Schedule.
 * index.html ANIMALSDOOR (the chip, the route, 📋 Today's slot, a to-do's tag) + marked /*ANIM*\/ insertions; house.js ANIMALS (lazy).
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d, Mom, Dad) with Take over on.
 * Made-up animal chores are added beside the fixture's three (feed the fish, scoop the litter, the dog's water): a weekly cage clean
 * for a rabbit, Mom's daily brush of the dog. Made-up animals: a dog, a cat, a fish, a rabbit. Mon 11/16 … Fri 11/20 some chores are
 * ticked on the kids' lists and Mom's. "The app before" = this tree with ANIMALS taken out (test_fixtures/animals_out.js).
 *   0. the marks: two blocks, every insertion marked and typeof-guarded; taken out = the tree it grew from, byte for byte.
 *   1. every kid's four lists, Mom's and Dad's, every check mark: identical to the app before, and identical before and after
 *      every tap on the Animals pages (animals added, renamed, removed, every row tagged, a to-do added).
 *   2. the animal chores leave the Household pages (rooms, 📦 Not a room, Whole house, Schedule, By person, Habits, waiting rows, To do)
 *      and show on the animal pages; house chores and health rows are exactly where they were. Health off / Take over off = as before.
 *   3. the pages: the Health row's 🐾 chip, the list, the tag card with its guesses, each animal's Now · To do · Schedule, 📋 Today.
 *   4. the writes: tags only on a tap, each one targeted path; the list's own writes; a to-do = a room to-do's one write + the tag.
 *   5. a dry run writes nothing; nor does a device that is not Mom's.
 * No real family's names.   run: node test_health_animals.js     (AN_INDEX / AN_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const AO = require(path.join(__dirname, "test_fixtures", "animals_out.js"));
const INDEX = process.env.AN_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HOUSE = fs.readFileSync(process.env.AN_HOUSE || path.join(__dirname, "house.js"), "utf8");
const HJS = fs.readFileSync(path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1, code = s => s.replace(/\/\/[^\n]*/g, "");
const BASE = path.join(os.tmpdir(), "health_animals_base_" + process.pid + ".html");
// The Health wave bundle (2026-12-08): ❤️ slice 4 (health rows leave Household) and slice 5 (the ⚖️ chip leaves the Health row for
// Mom) change the same pages. This test checks slice 8 as built, so its worlds run on the tree minus those two (test_health_wave.js
// checks them together).
const HLO = require(path.join(__dirname, "test_fixtures", "health_leaves_out.js")).out, HPAO = require(path.join(__dirname, "test_fixtures", "health_parents_out.js"));
const AS_PATH = path.join(os.tmpdir(), "health_animals_as_" + process.pid + ".html"), HOUSE_AS = HLO(HOUSE);
fs.writeFileSync(AS_PATH, HLO(HPAO.out(SRC))); process.on("exit", () => { try { fs.unlinkSync(AS_PATH); } catch (e) { } });
fs.writeFileSync(BASE, AO.out(HLO(HPAO.out(SRC)))); const HOUSE0 = AO.outHouse(HOUSE_AS);
process.on("exit", () => { try { fs.unlinkSync(BASE); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const DOOR = SRC.slice(SRC.indexOf("// ANIMALSDOOR_START"), SRC.indexOf("// ANIMALSDOOR_END"));
const BLK = HOUSE.slice(HOUSE.indexOf("// ANIMALS_START"), HOUSE.indexOf("// ANIMALS_END"));
ok("index.html: one ANIMALSDOOR block, right after MEDS_END", count(SRC, "// ANIMALSDOOR_START") === 1 && count(SRC, "// ANIMALSDOOR_END") === 1 && /\/\/ (MEDS|MEDREMIND|HEALTHPARENTS)_END\n\/\/ ANIMALSDOOR_START/.test(SRC));
ok("house.js: one ANIMALS block, right after HOUSEWEEK_LAUNDRY_END (inside the HOUSEPEOPLE..HOUSESWITCH marker)", count(HOUSE, "// ANIMALS_START") === 1 && count(HOUSE, "// ANIMALS_END") === 1 && HOUSE.indexOf("// HOUSEWEEK_LAUNDRY_END\n// ANIMALS_START") > 0 && HOUSE.indexOf("// ANIMALS_END") < HOUSE.indexOf("// HOUSESWITCH_END"));
ok("insertions: 7 in index.html, 10 in house.js (hcAdd's, 2026-12-08: ＋ Chore), each closed", count(SRC, "/*ANIM*/") === 7 && count(SRC, "/*ANIM_*/") === 7 && count(HOUSE, "/*ANIM*/") === 10 && count(HOUSE, "/*ANIM_*/") === 10, [count(SRC, "/*ANIM*/"), count(HOUSE, "/*ANIM*/")]);
ok("her words and the dates are in both blocks", [DOOR, BLK].every(s => /2026-12-05/.test(s) && /animals inside health/.test(s) && /Yes, every area/.test(s)));
{ const re = /\/\*ANIM\*\/(?:(?!\/\*ANIM)[\s\S])*?\/\*ANIM_\*\//g, pieces = (SRC.match(re) || []).concat(HOUSE.match(re) || []);
  const names = ["anGone", "anChipHTML", "anShowing", "renderMPAnimals", "anLeftLine", "anTagOk", "anOn"];
  ok("every insertion that calls into the new code is typeof-guarded", pieces.length === 17 && pieces.every(p => names.every(n => p.indexOf(n + "(") < 0 || p.indexOf('typeof ' + n + '==="function"') >= 0)), pieces.filter(p => !names.every(n => p.indexOf(n + "(") < 0 || p.indexOf('typeof ' + n + '==="function"') >= 0))); }
{ let G = null; try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); const sh = f => cp.execSync("git show " + mb + ":" + f, { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(); G = { idx: sh("index.html"), house: sh("house.js"), mb }; } catch (e) { G = null; }
  if (G && /ANIMALSDOOR_START/.test(G.idx)) console.log("  (ANIMALS is already on main: the byte check is skipped; the baseline is this tree minus ANIMALS)");
  else if (G && !process.env.AN_INDEX && !process.env.AN_HOUSE) ok("taken out = the tree it grew from (merge base " + G.mb.slice(0, 8) + "), index.html and house.js byte for byte", require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).out(SRC) === G.idx && require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).outHouse(HOUSE) === G.house   /* the Health wave bundle (2026-12-08) */);
  else console.log("  (no git here, or a copy under test: the byte-for-byte check is skipped)"); }
ok("taken out, nothing of it is left", !/ANIM|\ban[A-Z][a-zA-Z]*\(|household\/animals/.test(AO.out(SRC).slice(SRC.indexOf("// MEDS_END") - 5000, SRC.indexOf("// MEDS_END") + 200)) && !/ANIMALS_START|anGone|anLeftLine/.test(HOUSE0));
ok("the door writes nothing (no db, no set / update / remove, no HA_LS, no timers)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|\.transaction\(|HA_LS|localStorage|setTimeout|setInterval|_hhWrite/.test(code(DOOR).replace('SS_OTHER_VIEWS.push("animals");', "")));
{ const w = code(BLK), fns = {}; w.replace(/^function (an[A-Za-z]+)\(/gm, (m, n) => { fns[n] = 1; return m; });
  const writers = Object.keys(fns).filter(n => { const s = w.slice(w.indexOf("function " + n + "("), w.indexOf("\nfunction ", w.indexOf("function " + n + "(") + 5)); return /db\.ref/.test(s); }).sort();
  // 2026-12-08 (her "you can pick more than one animal"): anTagFlip, one chip on an open row, is a fifth writer (test_animal_multi.js).
  ok("only five functions write, each behind _hhWrite(): add, rename, remove an animal, tag a row, add or take off one of a row's animals (the to-do writes through hhAddSave)", J(writers) === J(["anAddSave", "anEditSave", "anRemove", "anTag", "anTagFlip"]) && writers.every(n => { const s = w.slice(w.indexOf("function " + n + "("), w.indexOf("\nfunction ", w.indexOf("function " + n + "(") + 5)); return /if\(_hhWrite\(\)\) db\.ref/.test(s) && /anMom\(\)/.test(s); }), writers);
  ok("no whole-node write: every path names one animal or one row's tag", (w.match(/db\.ref\([^)]*\)/g) || []).every(r => /household\/animals\/"\+id|household\/animals\/"\+aid|household\/jobs\/"\+id\+"\/animal"|db\.ref\(\)/.test(r)), w.match(/db\.ref\([^)]*\)/g)); }
{ const words = code(DOOR + "\n" + BLK).match(/'[^'\n]*'|"[^"\n]*"/g).join(" ");
  ok("no em dash in the new on-screen words (the week card's empty-day mark — is its own glyph); no 🔀", !/—/.test(words.replace(/'—'|>—</g, "")) && SRC.indexOf("\u{1F500}") < 0 && HOUSE.indexOf("\u{1F500}") < 0); }

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "animals", verdict: "", note: "", level: 1 }, o);
function household() {
  const h = HW.household("on"), jb = h.jobs;
  jb.an_b_cage = K({ label: "Clean Pip's cage", emoji: "🧽", who: "kid_b", slot: "chores", cad: "wk:2", minutes: 20, pts: 10, order: 5 });   // Wednesdays
  jb.an_m_brush = K({ label: "Brush the dog", emoji: "🪮", who: "mom", slot: "", cad: "daily", src: { kind: "momChore", id: "brushdog" }, order: 4 });
  jb.an_c_old = K({ label: "Old hamster wheel oil", emoji: "🐹", who: "kid_c", slot: "chores", cad: "daily", status: "retired", order: 7 });
  return h;
}
const ANIMAL_IDS = ["an_a_fish", "an_a_cat", "an_c_dog", "an_b_cage", "an_m_brush"];
const TICKS = [["2026-11-16", "kid_a", "an_a_fish"], ["2026-11-17", "kid_a", "an_a_fish"], ["2026-11-19", "kid_a", "an_a_fish"], ["2026-11-16", "kid_a", "an_a_cat"],
  ["2026-11-18", "kid_b", "an_b_cage"], ["2026-11-17", "kid_c", "an_c_dog"], ["2026-11-18", "kid_c", "an_c_dog"], ["2026-11-16", "mom", "an_m_brush"],
  ["2026-11-19", "mom", "an_m_brush"], ["2026-11-20", "kid_a", "an_a_fish"], ["2026-11-20", "mom", "an_m_brush"], ["2026-11-18", "kid_a", "h_a_teeth"], ["2026-11-20", "kid_a", "c_a_morn"]];
async function tick(w, A, who, id) {
  const r = A.run.bind(A);
  if (who === "mom" || who === "dad") { r("haMomOn()"); const key = r('(function(){ var j=hhJobs()["' + id + '"]; return (j.src&&j.src.id)||"' + id + '"; })()'); r((who === "mom" ? "mcToggle(" : "dcToggle(") + J(key) + ")"); await w.flush(1000); return; }
  r('haMomOff(); tab="kids"; day=_todayDay;');
  const pos = JSON.parse(r('JSON.stringify((function(){ var out=null; ["morning","afternoon","chores","evening"].forEach(function(s){ (rtStepsFor(s,"' + who + '",true)||[]).forEach(function(st,i){ if(st&&st._hh==="' + id + '") out=[s,i]; }); }); return out; })())'));
  if (!pos) throw new Error("not on a list: " + id);
  r(pos[0] === "morning" ? 'toggleMorningStep("' + who + '",' + pos[1] + ')' : 'toggleRtStep("' + pos[0] + '","' + who + '",' + pos[1] + ')'); await w.flush(1000); r("haMomOn()");
}
async function build(index, house) {
  const w = await HW.world({ household: household(), index });
  const A = w.boot("A", "devA", { mom: true });
  await w.flush(60000);
  for (const d of ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]) { const p = d.split("-").map(Number); await w.at(p[0], p[1], p[2], 8, 0); for (const t of TICKS.filter(t => t[0] === d)) await tick(w, A, t[1], t[2]); }
  await w.at(2026, 11, 20, 18, 0);
  vm.runInContext(house, A.ctx, { filename: "house.js" }); vm.runInContext(HJS, A.ctx, { filename: "health.js" });
  return { w, A, R: e => A.run(e) };
}
const lists = W => J(HW.lists(W.A));
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
function draw(W, view, extra) { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + 'mpSubView="' + view + '"; ' + (extra || "") + ' renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
const animalsPage = (W, aid) => draw(W, "animals", 'anWho="' + (aid || "") + '";');
const between = (h, a, b) => { const i = h.indexOf(a); if (i < 0) return ""; const j = b ? h.indexOf(b, i + a.length) : -1; return h.slice(i, j < 0 ? h.length : j); };
const strip = h => h.replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");
const writesOf = (W, m) => W.w.since(m).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on");
const roomsOf = W => JSON.parse(W.R('JSON.stringify(hhRoomChores())'));
const LABELS = /Feed the fish|Scoop the litter|Fill the dog|Clean Pip|Brush the dog/;

(async function () {
  const T0 = Date.now();
  const W = await build(AS_PATH, HOUSE_AS), W0 = await build(BASE, HOUSE0);

  // ── 1. the lists ──
  console.log("1. the lists");
  const L1 = lists(W), L0 = lists(W0);
  ok("every kid's four lists (raw and each day), each check mark, Mom's and Dad's lists: identical to the app before", L1 === L0);
  ok("…the stored check marks, the Click-off Log, Mom's and Dad's days, household/jobs: identical", J(W.w.get("routineLog")) === J(W0.w.get("routineLog")) && J(W.w.get("momday")) === J(W0.w.get("momday")) && J(W.w.get("dadday")) === J(W0.w.get("dadday")) && J(W.w.get("household/jobs")) === J(household().jobs) && J(W.w.get("household/jobs")) === J(W0.w.get("household/jobs")));
  ok("…the animal chores really are on the lists, with this week's ticks (Fri: Feed the fish ✅ on kid_a's morning list)", /"label":"Feed the fish"[^}]*"_done":true/.test(J(HW.lists(W.A, { days: ["friday"] })["morning/kid_a/friday"])), HW.lists(W.A, { days: ["friday"] })["morning/kid_a/friday"]);

  // ── 2. Household: the animal chores leave ──
  console.log("2. the Household pages");
  const R1 = roomsOf(W), R0 = roomsOf(W0), flat = R => [].concat(...Object.values(R));
  ok("the app before files the animal chores under the rooms (📦 Not a room)", ANIMAL_IDS.every(id => flat(R0).indexOf(id) >= 0), R0);
  ok("now: no animal chore under any room; every other chore exactly where it was", ANIMAL_IDS.every(id => flat(R1).indexOf(id) < 0) && Object.keys(R0).every(r => J(R1[r]) === J(R0[r].filter(id => ANIMAL_IDS.indexOf(id) < 0))), [R0, R1]);
  const roomOfFish = W.R('hhRoomOn(hhJobs().an_a_fish)||"__none"');
  const hh = (Wx, extra) => { const c = Wx.A.ctx.document.getElementById("content"); c.innerHTML = ""; Wx.R(SETV + 'mpSubView="house"; hcId=""; ' + extra + ' renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
  const room1 = hh(W, 'hhView="rooms"; hhRmSel="' + roomOfFish + '";'), room0 = hh(W0, 'hhView="rooms"; hhRmSel="' + roomOfFish + '";');
  ok("that room's page (its 🔴 Now, 🔍 Checks, ⚙ Rules, 📅 Schedule, the grid): the animal chores were there, now they are not", LABELS.test(room0) && !LABELS.test(room1), strip(room1).slice(0, 400));
  ok("…one line where they were, to ❤️ Health ▸ 🐾 Animals", /onclick="anGo\(''\)"[^>]*>🐾 Animal care is on ❤️ Health ▸ 🐾 Animals →/.test(room1) && !/Animal care is on/.test(room0));
  ok("…the house chores and health rows on it are still there (Morning tea, Wipe the fridge)", /Wipe the fridge/.test(room1) === /Wipe the fridge/.test(room0) && /Morning tea/.test(room1) === /Morning tea/.test(room0));
  const whole1 = hh(W, 'hhView="rooms"; hhRmSel="";'), whole0 = hh(W0, 'hhView="rooms"; hhRmSel="";');
  ok("🏠 Whole house and its 📅 Schedule (Everything): no animal chore", LABELS.test(whole0) && !LABELS.test(whole1), strip(whole1).match(LABELS));
  ok("…the Schedule card's ids = the app before's minus the animal chores", J(JSON.parse(W.R('JSON.stringify(hwIds({k:"all"}).sort())'))) === J(JSON.parse(W0.R('JSON.stringify(hwIds({k:"all"}).sort())')).filter(id => ANIMAL_IDS.indexOf(id) < 0)));
  const per1 = hh(W, 'hhView="person"; hpSel="kid_a";'), per0 = hh(W0, 'hhView="person"; hpSel="kid_a";');
  const blk = h => between(h, "on their lists now", "</div></div>");
  ok("👤 By person ▸ Today (kid_a): the block keeps Brush teeth, drops Feed the fish and Scoop the litter, says so in its heading, with the line", /Feed the fish/.test(blk(per0)) && /🧼 Health and 🐾 animals — on their lists now/.test(per0) && !/Feed the fish|Scoop the litter/.test(blk(per1)) && /Brush teeth/.test(per1) && /🧼 Health — on their lists now/.test(per1) && /Animal care is on ❤️ Health/.test(per1), strip(blk(per1)));
  const mper1 = hh(W, 'hhView="person"; hpSel="mom";');
  ok("…Mom: her Brush the dog is gone from it, Morning tea stays", !/Brush the dog/.test(between(mper1, "on their lists now", "Sent to the morning")) && /Morning tea/.test(mper1));
  const OPEN = 'hhPersonOpen=function(){ return true; };';
  W.R(OPEN); W0.R(OPEN);
  const hab1 = W.R('hhHabitsHTML()'), hab0 = W0.R('hhHabitsHTML()');
  ok("📈 Habits: no animal daily (fish, litter, dog's water, Mom's brush), no 🐾 fold; the health and house dailies all still there; the line", LABELS.test(hab0) && !LABELS.test(hab1) && /'animals'\)/.test(hab0) && !/'animals'\)/.test(hab1) && ["Brush teeth", "Morning tea", "Make your bed", "Take your vitamin"].every(x => hab0.indexOf(x) >= 0 && hab1.indexOf(x) >= 0) && /Animal care is on/.test(hab1), strip(hab1).slice(0, 300));
  ok("…👤 By person ▸ Habits for kid_c too", !/Fill the dog/.test(W.R('hhHabitsHTML("kid_c")')) && /Fill the dog/.test(W0.R('hhHabitsHTML("kid_c")')));
  ok("rows still waiting on a kid's list (hqWaits) never hold an animal chore", Object.keys(JSON.parse(W.R('JSON.stringify(_hqWaits())'))).every(id => ANIMAL_IDS.indexOf(id) < 0));
  ok("📋 Review keeps every row (the back room)", ANIMAL_IDS.every(id => W.R('hhJobs()["' + id + '"]?1:0') === 1) && /Feed the fish/.test(hh(W, 'hhView="review"; hhOpenWho="kid_a";')) === /Feed the fish/.test(hh(W0, 'hhView="review"; hhOpenWho="kid_a";')));
  W.R('householdData.meta.takeover=0;'); W0.R('householdData.meta.takeover=0;');
  ok("Take over off: the rooms are exactly the app before's", J(roomsOf(W)) === J(roomsOf(W0)) && W.R('anGone(hhJobs().an_a_fish)') === false);
  W.R('householdData.meta.takeover=1;'); W0.R('householdData.meta.takeover=1;');
  W.R('PAGES.health=false;');
  ok("❤️ Health switched off for the family: the rooms are exactly the app before's (nowhere else to show them)", J(roomsOf(W)) === J(R0) && W.R('anOn()') === false);
  W.R('delete PAGES.health;');
  ok("…and back on: gone again", J(roomsOf(W)) === J(R1));

  // ── 3. the pages ──
  console.log("3. the pages");
  let h = draw(W, "health", 'hpgWho="today";');
  const row = between(h, '<div id="mp-health-row"', "</div>"), labels = (row.match(/>([^<>]+)<\/button>/g) || []).map(x => x.slice(1, -9));
  ok("the Health row: 📋 Today · each kid · Mom · Dad · 🐾 Animals · ⚖️ Weigh-In (· 💊 Medicines)", labels[0] === "📋 Today" && labels.indexOf("🐾 Animals") === 7 && labels[8] === "⚖️ Weigh-In" && /onclick="anGo\(''\)"/.test(row), labels);
  ok("…the Medicines page's row has it too", /anGo\(''\)[^>]*>🐾 Animals/.test(draw(W, "meds")));
  ok("📋 Today's 🐾 slot: no animals listed yet, so one line inviting her to add them", /<div id="hpg-animals">[\s\S]*Add your animals to see their care here →/.test(h));
  let a = animalsPage(W, "");
  ok("🐾 Animals: ❤️ Health lit, the 🐾 chip lit, ⚖️ Weigh-In and the people not lit", /onclick="hpgGo\('mom'\)"[^>]*background:#2B7A78[^>]*>❤️ Health/.test(a) && /background:#DEF2F1[^>]*>🐾 Animals/.test(a) && !/background:#DEF2F1[^>]*>(⚖️ Weigh-In|📋 Today|Mom)</.test(a));
  ok("…no animals yet: \"No animals yet\" and ＋ Add an animal; every animal chore under \"Which animal is it for?\" (not the retired one)", /No animals yet/.test(a) && /＋ Add an animal/.test(a) && ANIMAL_IDS.every(id => a.indexOf("anTap('" + id + "')") >= 0) && !/hamster wheel/.test(a) && /Add your animals first, then tag each chore here/.test(a));
  ok("the Animals page is not a Today page (no jump row); it goes with the Health area", (W.R('mpSubView="animals"'), W.R("ssJumpOn()")) === false && W.R('J=AREA_VIEWS.animals; JSON.stringify(J)') === '["health"]');

  // ── 4. the writes ──
  console.log("4. the writes");
  const listsBefore = lists(W), marks0 = J([W.w.get("routineLog"), W.w.get("momday"), W.w.get("dadday")]);
  let m = W.w.mark();
  for (const x of ["anAddToggle()", "anFormEmoji('🐕')", "anAddToggle()", "anAddToggle()"]) { W.R(x); await W.w.flush(0); }
  animalsPage(W, ""); draw(W, "health", 'hpgWho="today";'); await W.w.flush(0);
  ok("opening the add form, picking an emoji, drawing every page: not one write", writesOf(W, m).length === 0, writesOf(W, m));
  const add = (name, emoji) => { const mk = W.w.mark(); const id = W.R("anAddSave(" + J(name) + "," + J(emoji) + ")"); return { id, w: writesOf(W, mk) }; };
  const rex = add("Rex", "🐕"); await W.w.flush(0);
  ok("＋ Add an animal ▸ Save: ONE set of household/animals/<its id> = {name, emoji, order, ts}", rex.id && rex.w.length === 1 && rex.w[0].op === "set" && rex.w[0].path === "household/animals/" + rex.id && J(Object.keys(W.w.get("household/animals/" + rex.id)).sort()) === J(["emoji", "name", "order", "ts"]) && W.w.get("household/animals/" + rex.id).name === "Rex", rex);
  const ids = { rex: rex.id, mochi: add("Mochi", "🐈").id, bub: add("Bubbles", "🐟").id, pip: add("Pip", "🐇").id }; await W.w.flush(0);
  ok("…four animals, in the order she added them", J(JSON.parse(W.R("JSON.stringify(anIds())"))) === J([ids.rex, ids.mochi, ids.bub, ids.pip]));
  { const mk = W.w.mark(); ok("a second \"rex\" is refused, a blank name too: nothing written", W.R('anAddSave("rex","🐕")') === null && W.R('anAddSave("  ","🐕")') === null && writesOf(W, mk).length === 0); }
  a = animalsPage(W, "");
  const guess = id => W.R('anGuess(hhJobs()["' + id + '"])');
  ok("the guesses (drawn, never saved): fish → Bubbles, litter → Mochi, the dog's water → Rex (its kind), Pip's cage → Pip (its name), Brush the dog → Rex", guess("an_a_fish") === ids.bub && guess("an_a_cat") === ids.mochi && guess("an_c_dog") === ids.rex && guess("an_b_cage") === ids.pip && guess("an_m_brush") === ids.rex);
  ok("…drawn dashed with a \"?\", on every untagged row", /border:1\.5px dashed #A0622D[^>]*>🐟 Bubbles\?</.test(between(a, "Feed the fish", "border-bottom")) && count(a, "dashed #A0622D") === 5);
  ok("…and not one tag in the database", ANIMAL_IDS.every(id => W.w.get("household/jobs/" + id + "/animal") == null));
  const tag = (id, aid) => { const mk = W.w.mark(); const r = W.R("JSON.stringify(anTag(" + J(id) + "," + J(aid) + "))"); return { r: JSON.parse(r), w: writesOf(W, mk) }; };
  const t1 = tag("an_a_fish", ids.bub); await W.w.flush(0);
  ok("a tap on 🐟 Bubbles: ONE set, household/jobs/an_a_fish/animal = its id, nothing else", t1.w.length === 1 && t1.w[0].op === "set" && t1.w[0].path === "household/jobs/an_a_fish/animal" && W.w.get("household/jobs/an_a_fish/animal") === ids.bub && J(t1.r) === J({ "household/jobs/an_a_fish/animal": ids.bub }), t1);
  ok("…the same tap again writes nothing", tag("an_a_fish", ids.bub).w.length === 0);
  ok("…a house chore or a health row can't be tagged; nor to an animal not on the list", tag("c_a_dishes", ids.rex).w.length === 0 && tag("h_a_teeth", ids.rex).w.length === 0 && tag("an_a_cat", "an_nobody").w.length === 0 && W.w.get("household/jobs/c_a_dishes/animal") == null);
  { const row = id => JSON.parse(W.R('JSON.stringify(hhJobs()["' + id + '"])')); const b = row("an_a_cat"); tag("an_a_cat", ids.mochi); const a2 = row("an_a_cat"); const want = Object.assign({}, b, { animal: ids.mochi });
    ok("…in memory, right after the tap (before the database answers), the row is the same row plus its tag: nothing else moved", J(Object.keys(a2).sort().map(k => [k, a2[k]])) === J(Object.keys(want).sort().map(k => [k, want[k]])), [b, a2]); }
  for (const [id, aid] of [["an_a_cat", ids.mochi], ["an_c_dog", ids.bub], ["an_b_cage", ids.pip], ["an_m_brush", ids.rex]]) tag(id, aid);
  await W.w.flush(0);
  ok("a wrong tap (the dog's water → Bubbles) is put right with ✎ then Rex: one set each", W.w.get("household/jobs/an_c_dog/animal") === ids.bub && (W.R("anRetagOpen('an_c_dog')"), /✕ No animal/.test(between(animalsPage(W, ""), "Fill the dog", "border-bottom"))) && tag("an_c_dog", ids.rex).w.length === 1 && W.w.get("household/jobs/an_c_dog/animal") === ids.rex);
  { const t = tag("an_m_brush", ""); ok("✕ No animal: one set of null (the tag is gone)", t.w.length === 1 && t.w[0].path === "household/jobs/an_m_brush/animal" && W.w.get("household/jobs/an_m_brush/animal") == null && (tag("an_m_brush", ids.rex), W.w.get("household/jobs/an_m_brush/animal") === ids.rex)); }
  await W.w.flush(0);
  { const mk = W.w.mark(); W.R("anEditOpen('" + ids.pip + "')"); W.R("anFormEmoji('🐹')"); const u = JSON.parse(W.R('JSON.stringify(anEditSave("' + ids.pip + '","Pip"))')); const w = writesOf(W, mk);
    ok("✎ Pip, emoji 🐹, Save: one update of only what changed (household/animals/<id>/emoji)", w.length === 1 && w[0].op === "update" && J(w[0].keys) === J(["household/animals/" + ids.pip + "/emoji"]) && W.w.get("household/animals/" + ids.pip + "/emoji") === "🐹" && J(Object.keys(u)) === J(["household/animals/" + ids.pip + "/emoji"]), w); }
  const tmp = add("Goldie", "🐟").id; await W.w.flush(0);
  { const mk = W.w.mark(); W.R("anEditOpen('" + tmp + "')"); const first = W.R("anRemove('" + tmp + "')"); W.R("anRemoveAsk('" + tmp + "')");
    ok("Remove asks first (\"Remove Goldie? Its chores stay; they lose this tag.\"): the first tap writes nothing", first === null && /Remove Goldie\? Its chores stay; they lose this tag\./.test(animalsPage(W, "")) && writesOf(W, mk).length === 0);
    W.R("anRemove('" + tmp + "')"); const w = writesOf(W, mk);
    ok("…\"Yes, remove\": one remove of household/animals/<its id> only", w.length === 1 && w[0].op === "remove" && w[0].path === "household/animals/" + tmp && W.w.get("household/animals/" + tmp) == null); }
  await W.w.flush(0);
  // ＋ To-do on Pip's page, and the same on a room's page for comparison (the sandbox's document hands out an element for any id: no chore card is open here)
  W.R('var _gid=document.getElementById.bind(document); document.getElementById=function(id){ return /^hh-add-/.test(id)?null:_gid(id); };');
  const roomId = W.R('hhRoomList().filter(function(r){ return r[0]!=="any"; })[0][0]');
  let mk = W.w.mark(); const rtd = W.R('rtdSave("' + roomId + '","Fix the shelf","🔧")'); await W.w.flush(0); const rw = writesOf(W, mk);
  mk = W.w.mark(); W.R("anGo('" + ids.pip + "')"); W.R("anTdToggle('" + ids.pip + "')"); const tdId = W.R('anTdSave("' + ids.pip + '","Buy fresh hay","🌾")'); await W.w.flush(0); const tw = writesOf(W, mk);
  const tj = W.w.get("household/jobs/" + tdId), rj = W.w.get("household/jobs/" + rtd);
  ok("＋ To-do on Pip's page: ONE set of household/jobs/<new id>, the way a room's ＋ To-do saves one", tdId && tw.length === 1 && tw[0].op === "set" && tw[0].path === "household/jobs/" + tdId && rw.length === 1, [tw, rw]);
  ok("…the same record as a room's to-do (Mom's, one time, waiting in the pile, anyone can do it, no stars), with area animals and Pip's tag in place of the room", tj.cad === "once" && tj.hold === true && tj.who === "mom" && tj.pts === 0 && tj.area === "animals" && tj.animal === ids.pip && J(tj.can) === J(rj.can) && J(Object.keys(tj).filter(k => k !== "animal").sort()) === J(Object.keys(rj).sort()), [tj, rj]);
  ok("…the Add form's own draft is back as it was (no animal left in it)", W.R('hhAdd.animal===undefined&&!hhAddOpen') === true);
  ok("…the tag in hhAddSave is only ever an animal on the list", (function () { W.R('hhAdd.animal="an_nobody"; hhAdd.label="x"; hhAdd.who="mom"; hhAdd.kind="once";'); const id = W.R("hhAddSave()"); const j = W.R('JSON.stringify(hhJobs()["' + id + '"])'); W.R('delete hhJobs()["' + id + '"]; delete hhAdd.animal;'); W.w.db.get && 0; return !/"animal"/.test(j); })());
  await W.w.flush(0);
  ok("EVERY tap above left every kid's lists, Mom's, Dad's and every check mark exactly as they were", lists(W) === listsBefore && J([W.w.get("routineLog"), W.w.get("momday"), W.w.get("dadday")]) === marks0);

  // ── 3b. the animal pages, tagged ──
  console.log("3b. each animal's page");
  const rexP = animalsPage(W, ids.rex), pipP = animalsPage(W, ids.pip), bubP = animalsPage(W, ids.bub);
  const now = H => between(H, "🔴 Now", "📝 To do").split("🕘 Not today")[0];   // LASTDONE: the pet's jobs that are not due today have a card of their own
  ok("the strip: All animals · each animal, this one lit", /All animals/.test(rexP) && /background:#A0622D[^>]*>🐕 Rex</.test(rexP) && /anGo\('[^']+'\)[^>]*>🐈 Mochi</.test(rexP));
  ok("🔴 Now · Rex: the dog's water (kid_c, ☐ today) and Mom's Brush the dog (✅ ticked today), who has each, 1 of 2 done", /Fill the dog's water|Fill the dog&#39;s water/.test(now(rexP)) && /Brush the dog/.test(now(rexP)) && /1 of 2 done/.test(now(rexP)) && now(rexP).indexOf("☐") < now(rexP).indexOf("✅") && now(rexP).indexOf(W.R('hhWhoName("kid_c")')) > 0 && now(rexP).indexOf(W.R('hhWhoName("mom")')) > 0, strip(now(rexP)));
  ok("…never another animal's chore, a house chore or a health row", !/Feed the fish|Scoop|Clean Pip|Unload|Brush teeth/.test(now(rexP)));
  const T = JSON.parse(W.R('JSON.stringify(anToday())')), listFish = JSON.parse(W.R('JSON.stringify((function(){ var raw=rtStepsFor("morning","kid_a",true), i=raw.findIndex(function(s){ return s&&s._hh==="an_a_fish"; }); return mStepDoneOn("kid_a",_todayDay,i); })())'));
  ok("🔴 Now · Bubbles: Feed the fish ✅, the same mark as kid_a's own list today", /✅[\s\S]*Feed the fish/.test(now(bubP)) && T.an_a_fish && T.an_a_fish.done === true && listFish === true && T.an_a_fish.who === "kid_a");
  ok("…every Now mark = the rooms' 🔴 Now row for that chore (rnRows: the lists or today's plan)", (function () { const rows = JSON.parse(W.R('anWithAll(function(){ var o={}; hhRoomList().map(function(r){ return r[0]; }).concat(["__none",""]).forEach(function(rid){ rnRows(rid).rows.forEach(function(x){ o[x.id]=x.done; }); }); return JSON.stringify(o); })')); return ANIMAL_IDS.filter(id => T[id]).every(id => rows[id] === T[id].done) && Object.keys(T).filter(id => ANIMAL_IDS.indexOf(id) >= 0).length >= 4; })(), T);
  ok("🔴 Now · Pip: nothing today (Clean Pip's cage is Wednesdays)", /Nothing for Pip today\./.test(now(pipP)) && !/Clean Pip/.test(now(pipP)));
  ok("📝 To do · Pip: Buy fresh hay, waiting, with Send to… and ✓; Rex's has nothing", /Buy fresh hay/.test(between(pipP, "📝 To do", "📅 Schedule")) && /hhOnceSend\('/.test(between(pipP, "📝 To do", "📅 Schedule")) && /rtdTick\('/.test(pipP) && /Nothing waiting here\./.test(between(rexP, "📝 To do", "📅 Schedule")));
  ok("…its words open the chore card (anTap), not the room card's hcOpen", /onclick="anTap\('/.test(between(pipP, "📝 To do", "📅 Schedule")) && !/hcOpen\(/.test(between(pipP, "📝 To do", "📅 Schedule")));
  ok("…and it is not on 📦 Not a room's 📝 To do (the room card's own to-do is)", (function () { const R = hh(W, 'hhView="rooms"; hhRmSel="' + W.R('hhRoomOn(hhJobs()["' + tdId + '"])') + '";'); return !/Buy fresh hay/.test(R); })() && /Fix the shelf/.test(hh(W, 'hhView="rooms"; hhRmSel="' + roomId + '";')));
  const sched = H => between(H, "📅 Schedule", "Past days are");
  ok("📅 Schedule · Pip: Wed 11/18 Clean Pip's cage ✓ (kid_b ticked it), only Pip's chores", /Clean Pip/.test(sched(pipP)) && !/Feed the fish|Brush the dog/.test(sched(pipP)) && /Wed<div style="font-weight:400">11\/18<\/div><\/div><div[^>]*title="Clean Pip&#39;s cage"[^>]*>[\s\S]*?✓/.test(pipP) || /11\/18[\s\S]{0,600}Clean Pip[\s\S]{0,400}✓/.test(sched(pipP)), strip(sched(pipP)).slice(0, 600));
  ok("…its days = the week card's own cells for those chores (hwWeekData)", (function () { const D = JSON.parse(W.R('JSON.stringify(anSchedData("' + ids.rex + '"))')), H = JSON.parse(W.R('anWithAll(function(){ return JSON.stringify(hwWeekData({k:"all"},0)); })'));
    return D.length === 7 && D.every((d, i) => d.iso === H[i].iso && (d.cells === null ? H[i].cells === null : Object.keys(d.cells).every(id => J(d.cells[id]) === J(H[i].cells[id])) && Object.keys(H[i].cells).filter(id => ["an_c_dog", "an_m_brush"].indexOf(id) >= 0).length === Object.keys(d.cells).length)); })());
  { animalsPage(W, ids.pip); const mk = W.w.mark(); W.R("anWeek(-1)"); W.R("anDayTap('2026-11-11')"); const prev = animalsPage(W, ids.pip); W.R("anWeek(1)"); W.R("anDayTap('2026-11-18')"); const d18 = animalsPage(W, ids.pip);
    ok("‹ › and a tap on a day: last week, then this Wednesday's list (Clean Pip's cage ✅) — and none of it writes", /Nov 9/.test(prev) && /Wed 11\/18 · Pip/.test(d18) && /✅[\s\S]{0,80}🧽[\s\S]{0,80}Clean Pip/.test(between(d18, "Wed 11/18 · Pip", "</div></div></div>")) && writesOf(W, mk).length === 0, strip(between(d18, "Wed 11/18", "")).slice(0, 300)); }
  h = draw(W, "health", 'hpgWho="today";');
  const slot = between(h, '<div id="hpg-animals">', "</div></div></div></div>");
  ok("📋 Today's 🐾 slot: a card per animal with today's care, \"n of m done\", tapping to its page", /🐕 Rex[\s\S]*1 of 2 done/.test(slot) && /🐟 Bubbles/.test(slot) && /onclick="anGo\('[^']+'\)"/.test(slot) && /Nothing for Pip today\./.test(slot) && !/not tagged to an animal yet/.test(slot), strip(slot).slice(0, 500));
  W.R('householdData.jobs.an_a_cat.animal="an_gone";'); h = draw(W, "health", 'hpgWho="today";'); W.R('householdData.jobs.an_a_cat.animal="' + ids.mochi + '";');
  ok("…a row whose tag points at no animal (removed) counts as not tagged: \"1 animal chore is not tagged to an animal yet →\"", /1 animal chore is not tagged to an animal yet →/.test(h));
  { const mk = W.w.mark(); W.R("anTap('an_b_cage')"); await W.w.flush(0); ok("a tap on a chore opens its chore card on the Household page (hcGo), writing nothing", W.R("mpSubView") === "house" && W.R("hcId") === "an_b_cage" && writesOf(W, mk).length === 0); W.R('hcId=""; hcGoId="";'); }

  // ── 5. a dry run, and a device that is not Mom's ──
  console.log("5. a dry run; not Mom");
  { const D = W.w.boot("D", "devD", { mom: true }); await W.w.flush(5000); vm.runInContext(HOUSE, D.ctx, { filename: "house.js" }); D.ctx.location.search = "?dryrun=1";
    const before = J(W.w.get("")), mk = W.w.mark(), r = D.run.bind(D);
    r('anAddSave("Daisy","🐐")'); r('anTag("an_a_fish","' + ids.rex + '")'); r('anEditOpen("' + ids.rex + '")'); r('anEditSave("' + ids.rex + '","Rexy")'); r('anRemoveAsk("' + ids.mochi + '")'); r('anRemove("' + ids.mochi + '")'); r('anTdSave("' + ids.rex + '","Buy a leash","🦮")');
    await W.w.flush(5000);
    ok("?dryrun=1: add, tag, rename, remove, ＋ To-do: not one write, the database byte for byte the same", writesOf(W, mk).length === 0 && J(W.w.get("")) === before, writesOf(W, mk)); }
  { const K2 = W.w.boot("K", "devK", {}); await W.w.flush(5000); vm.runInContext(HOUSE, K2.ctx, { filename: "house.js" });
    const mk = W.w.mark(), r = K2.run.bind(K2);
    const res = [r('anAddSave("Daisy","🐐")'), r('anTag("an_a_fish","' + ids.rex + '")'), r('anEditSave("' + ids.rex + '","Rexy")'), r('anTdSave("' + ids.rex + '","x","")')];
    ok("a kid's device (not Mom): every tap refused, nothing written", res.every(x => x === null) && writesOf(W, mk).length === 0, res);
    const kc = K2.ctx.document.getElementById("content"); K2.run(SETV + 'mpSubView="animals"; anWho=""; renderMomsPlan(document.getElementById("content"))');
    ok("…and its Animals page is the Mom door or \"Mom only\", never the chores", !/Feed the fish|Rex/.test(String(kc.innerHTML)) && (/mg-pin/.test(String(kc.innerHTML)) || /Mom only/.test(String(kc.innerHTML)))); }
  { const Dd = W.w.boot("Dd", "devDad", {}); vm.runInContext(HOUSE, Dd.ctx, { filename: "house.js" }); Dd.ctx.location.search = "?kiosk=dad";
    const dc = Dd.ctx.document.getElementById("content"); Dd.run(SETV + 'mpSubView="animals"; anWho=""; renderMomsPlan(document.getElementById("content"))');
    ok("Dad's own link (it passes the Mom door): \"🔒 Mom only.\"", /🔒 Mom only\./.test(String(dc.innerHTML)) && !/Feed the fish/.test(String(dc.innerHTML))); }

  // ── a family with no animals ──
  console.log("6. a family with no animals");
  W0.R('1'); W.R('var _keepJ=householdData.jobs, _keepA=householdData.animals; householdData.jobs={}; Object.keys(_keepJ).forEach(function(k){ if(_keepJ[k].area!=="animals") householdData.jobs[k]=_keepJ[k]; }); householdData.animals={};');
  h = draw(W, "health", 'hpgWho="today";');
  ok("no 🐾 chip, an empty 🐾 slot, and house.js never asked for by it", !/🐾 Animals/.test(between(h, '<div id="mp-health-row"', "</div>")) && /<div id="hpg-animals"><\/div>/.test(h) && W.R("healthAnimalsHTML()") === "");
  W.R('householdData.jobs=_keepJ; householdData.animals=_keepA;');

  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

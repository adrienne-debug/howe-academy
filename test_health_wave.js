/*
 * ❤️ The Health wave as ONE bundle (2026-12-08): slices 2 (Adjust on Health), 2b (📝 To do + 📅 Schedule on a person), 4 (Health leaves
 * Household), 5 (Mom's and Dad's pages), 7 (💊 reminders) and 8 (🐾 Animals) of PLAN_health_category_2026-11-17.md, her "start those
 * other 9" (2026-12-05), merged together — her words 2026-12-08: "you can def merge multiple things at one time". Each slice's own test
 * checks it as built; this one checks what only shows when they meet:
 *   0. the whole wave taken out (test_fixtures/health_wave_out.js) = the tree it grew from, byte for byte (while main lacks the wave).
 *   1. every kid's four lists, Mom's and Dad's, every check mark: identical to the app before the wave.
 *   2. 👤 By person ▸ Today: with health AND animals gone from Household, its "on their lists now" block is dropped and both lines stay.
 *   3. 📈 Habits and the rooms: neither health rows nor animal chores; house chores stay. ❤️ Health off: the rooms are the app before's.
 *   4. a person's 📅 Schedule on ❤️ Health still shows their health items while slice 4 hides them from Household (hlvWithAll).
 *   5. the Health row for Mom with Take over on: 📋 Today · each person · 🐾 Animals · 💊 Medicines, no ⚖️ (its cards are on her page).
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on the made-up family of test_health_animals.js. No real names.
 *   run: node test_health_wave.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const WAVE = require(path.join(__dirname, "test_fixtures", "health_wave_out.js"));
const INDEX = path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HOUSE = fs.readFileSync(path.join(__dirname, "house.js"), "utf8");
const HJS = fs.readFileSync(path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x);
const BASE = path.join(os.tmpdir(), "health_wave_base_" + process.pid + ".html");
fs.writeFileSync(BASE, WAVE.out(SRC));
process.on("exit", () => { try { fs.unlinkSync(BASE); } catch (e) { } });

console.log("0. the marks");
{ let G = null; try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); const sh = f => cp.execSync("git show " + mb + ":" + f, { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(); G = { mb, idx: sh("index.html"), hjs: sh("health.js"), house: sh("house.js") }; } catch (e) { G = null; }
  if (G && /HEALTHPARENTS_START|ANIMALSDOOR_START|HADJDOOR_START/.test(G.idx)) console.log("  (the wave is already on main: the byte check is skipped)");
  else if (G) ok("the whole wave taken out = the tree it grew from (merge base " + G.mb.slice(0, 8) + "): index.html, health.js, house.js byte for byte", WAVE.out(SRC) === G.idx && WAVE.outHealth(HJS) === G.hjs && WAVE.outHouse(HOUSE) === G.house);
  else console.log("  (no git here: the byte-for-byte check is skipped)"); }
ok("every slice of the wave is in the tree (HADJDOOR, HEALTHTODO, HEALTHLEAVES, HEALTHPARENTS, MEDREMIND, ANIMALSDOOR)", ["// HADJDOOR_START", "// HEALTHPARENTS_START", "// MEDREMIND_START", "// ANIMALSDOOR_START"].every(m => SRC.indexOf(m) >= 0) && HJS.indexOf("// HEALTHTODO_START") >= 0 && HOUSE.indexOf("// HEALTHLEAVES_START") >= 0 && HOUSE.indexOf("// ANIMALS_START") >= 0);
ok("hlvWithAll (the bundle's one join) lives in HEALTHLEAVES and is reached from health.js only behind typeof", /HEALTHLEAVES_START[\s\S]*function hlvWithAll\(fn\)[\s\S]*HEALTHLEAVES_END/.test(HOUSE) && /\(typeof hlvWithAll==="function"\)\?hlvWithAll:/.test(HJS));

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
async function build(index, house, hjs) {
  const w = await HW.world({ household: household(), index });
  const A = w.boot("A", "devA", { mom: true });
  await w.flush(60000);
  for (const d of ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]) { const p = d.split("-").map(Number); await w.at(p[0], p[1], p[2], 8, 0); for (const t of TICKS.filter(t => t[0] === d)) await tick(w, A, t[1], t[2]); }
  await w.at(2026, 11, 20, 18, 0);
  vm.runInContext(house, A.ctx, { filename: "house.js" }); vm.runInContext(hjs, A.ctx, { filename: "health.js" });
  return { w, A, R: e => A.run(e) };
}
const lists = W => J(HW.lists(W.A));
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
function draw(W, view, extra) { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R(SETV + 'mpSubView="' + view + '"; ' + (extra || "") + ' renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
const animalsPage = (W, aid) => draw(W, "animals", 'anWho="' + (aid || "") + '";');
const between = (h, a, b) => { const i = h.indexOf(a); if (i < 0) return ""; const j = b ? h.indexOf(b, i + a.length) : -1; return h.slice(i, j < 0 ? h.length : j); };
const strip = h => h.replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");
const roomsOf = W => JSON.parse(W.R('JSON.stringify(hhRoomChores())'));

(async function () {
  const W = await build(INDEX, HOUSE, HJS), W0 = await build(BASE, WAVE.outHouse(HOUSE), WAVE.outHealth(HJS));
  console.log("1. the lists");
  ok("every kid's four lists (raw and each day), each check mark, Mom's and Dad's lists: identical to the app before the wave", lists(W) === lists(W0));
  ok("…the stored check marks, Mom's and Dad's days, household/jobs: identical", J(W.w.get("routineLog")) === J(W0.w.get("routineLog")) && J(W.w.get("momday")) === J(W0.w.get("momday")) && J(W.w.get("dadday")) === J(W0.w.get("dadday")) && J(W.w.get("household/jobs")) === J(W0.w.get("household/jobs")));
  const hh = (Wx, extra) => { const c = Wx.A.ctx.document.getElementById("content"); c.innerHTML = ""; Wx.R(SETV + 'mpSubView="house"; hcId=""; ' + extra + ' renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };

  console.log("2. By person");
  const per1 = hh(W, 'hhView="person"; hpSel="kid_a";'), per0 = hh(W0, 'hhView="person"; hpSel="kid_a";');
  ok("before the wave: kid_a's block lists Brush teeth and Feed the fish under '🧼 Health and 🐾 animals — on their lists now'", /🧼 Health and 🐾 animals — on their lists now/.test(per0) && /Brush teeth/.test(between(per0, "on their lists now", "</div></div>")) && /Feed the fish/.test(between(per0, "on their lists now", "</div></div>")));
  ok("now: the block is gone (neither health nor animals left in it), no Brush teeth or Feed the fish on the page", !/on their lists now/.test(per1) && !/Brush teeth|Feed the fish|Scoop the litter/.test(per1), strip(per1).slice(0, 500));
  ok("…both lines stay: ❤️ Health items are on the Health tab → (to kid_a's page) and the 🐾 one", /onclick="hpgGo\('kid_a'\)"[^>]*>❤️ Health items are on the Health tab →/.test(per1) && /onclick="anGo\(''\)"/.test(per1));
  const mper1 = hh(W, 'hhView="person"; hpSel="mom";');
  ok("…Mom: no Morning tea, no Brush the dog in By person ▸ Today", !/Morning tea|Brush the dog/.test(between(mper1, "Today", "Sent to the morning")));

  console.log("3. Habits and the rooms");
  const OPEN = 'hhPersonOpen=function(){ return true; };'; W.R(OPEN); W0.R(OPEN);
  const hab1 = W.R('hhHabitsHTML()'), hab0 = W0.R('hhHabitsHTML()');
  ok("📈 Habits: before, Brush teeth, Morning tea, Feed the fish and Make your bed; now only the house daily (Make your bed)", ["Brush teeth", "Morning tea", "Feed the fish", "Make your bed"].every(x => hab0.indexOf(x) >= 0) && !/Brush teeth|Morning tea|Take your vitamin|Feed the fish|Scoop the litter|Brush the dog/.test(hab1) && hab1.indexOf("Make your bed") >= 0);
  const R1 = roomsOf(W), R0 = roomsOf(W0), J1 = JSON.parse(W.R('JSON.stringify(hhJobs())'));
  const flatR = R => [].concat.apply([], Object.keys(R).map(k => R[k]));
  ok("the rooms: no person's health row, no animal chore; every other chore exactly where it was", flatR(R1).every(id => !(J1[id].area === "health" && J1[id].who !== "grab") && J1[id].area !== "animals") && Object.keys(R0).every(r => J(R1[r]) === J(R0[r].filter(id => !(J1[id].area === "health" && J1[id].who !== "grab") && J1[id].area !== "animals"))), [R0, R1]);
  W.R('PAGES.health=false;');
  ok("❤️ Health switched off for the family: the rooms are exactly the app before's", J(roomsOf(W)) === J(R0) && W.R('hlvOn()') === false && W.R('anOn()') === false);
  W.R('delete PAGES.health;');
  ok("…and back on: both gone again", J(roomsOf(W)) === J(R1));

  console.log("4. a person's Schedule on ❤️ Health");
  const sch = JSON.parse(W.R('JSON.stringify(htsData("kid_a").map(function(d){ return d.cells?Object.keys(d.cells).sort():null; }))'));
  ok("slice 4 hides Brush teeth from Household's readers…", W.R('hlvGone(hhJobs().h_a_teeth)') === true && JSON.parse(W.R('JSON.stringify(hwWeekData({k:"who",id:"kid_a"},0).map(function(d){ return d.cells?Object.keys(d.cells):[]; }))')).every(c => c.indexOf("h_a_teeth") < 0));
  ok("…and kid_a's 📅 Schedule on ❤️ Health still shows it, Mon to Fri", sch.slice(0, 5).every(c => c && c.indexOf("h_a_teeth") >= 0) && W.R('hlvGone(hhJobs().h_a_teeth)') === true, sch);

  console.log("5. the Health row");
  const h = draw(W, "health", 'hpgWho="today";');
  const row = between(h, '<div id="mp-health-row"', "</div>"), labels = (row.match(/>([^<>]+)<\/button>/g) || []).map(x => x.slice(1, -9));
  ok("Mom, Take over on: 📋 Today · each kid · Mom · Dad · 🐾 Animals · 💊 Medicines; no ⚖️ Weigh-In (its cards are on her page)", labels[0] === "📋 Today" && labels[7] === "🐾 Animals" && labels.indexOf("⚖️ Weigh-In") < 0 && labels[labels.length - 1] === "💊 Medicines", labels);

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH", e && e.stack || e); process.exit(1); });

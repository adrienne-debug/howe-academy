/*
 * ❤️ HEALTHLEAVES — Health leaves the Household pages (slice 4 of PLAN_health_category_2026-11-17.md, §2 "What leaves the Household
 * pages"; her "start those other 9" 2026-12-05). Her ask 2026-11-17: "I think they need to be out of household and they need to move
 * to the health tab"; her answer: "I think they can stay stored where they are currently". house.js HEALTHLEAVES + marked /*HLV*\/
 * insertions in house.js and index.html.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js via house_world.js) on a made-up family (kid_a … kid_d,
 * Mom, Dad) with a household table, Take over on and the plan on. Made-up rows are added: a kid's Mon/Wed/Fri health item, a kid's
 * health item filed in a real room, a kid's Wednesday item left unticked (still on her list Friday), a retired one, Dad's daily stretch, Mom's Sunday item and an Up for Grabs health row. Mon 11/16 …
 * Fri 11/20 items are ticked by the kids on their own lists and by Mom and Dad on theirs. "The app before" = this tree with
 * HEALTHLEAVES taken out (test_fixtures/health_leaves_out.js), run on the same world.
 *   0. the marks: one block, every insertion marked and typeof-guarded; it writes nothing; taken out = the tree it grew from.
 *   1. every kid's four lists, Mom's and Dad's lists and every check mark: identical to the app before, and before / after drawing.
 *   2. the Household pages: no health row on 📦 Not a room (its 🔴 Now, 🔍 Checks, ⚙ Rules, grid), a room, 🏠 Whole house,
 *      👤 By person ▸ Today, 📈 Habits (chip and By person); 🐾 animals and house chores still there; the one line in their place.
 *   3. 📅 Schedule: the "N daily" count stops counting health rows (= the app before minus exactly the health dailies).
 *   4. the chore card's Area: no 🧼 Health on a house chore; a health chore's own card still has it, lit.
 *   5. ❤️ Health still shows them: the rows that left Household are exactly the rows on the Health pages.
 *   6. only while Health can show them: Health switched off or Take over off = the pages as before. Up for Grabs health rows stay.
 *   7. NOTHING IS SAVED: drawing every page and tapping the line writes nothing.
 * No real family's names.   run: node test_health_leaves_house.js     (HLV_INDEX / HLV_HOUSE: another copy, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const HLO = require(path.join(__dirname, "test_fixtures", "health_leaves_out.js"));
const INDEX = process.env.HLV_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HOUSE = fs.readFileSync(process.env.HLV_HOUSE || path.join(__dirname, "house.js"), "utf8"), HOUSE0 = HLO.out(HOUSE);
const HJS = fs.readFileSync(path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const BASE_PATH = path.join(os.tmpdir(), "health_leaves_base_" + process.pid + ".html");
// The Health wave bundle (2026-12-08): 🐾 Animals (slice 8) also takes rows off these pages. This test checks slice 4 as built, so its
// worlds run on the tree minus ANIMALS (test_health_wave.js checks the two together).
const ANO = require(path.join(__dirname, "test_fixtures", "animals_out.js"));
const AS_PATH = path.join(os.tmpdir(), "health_leaves_as_" + process.pid + ".html"), HOUSE_AS = ANO.outHouse(HOUSE);
fs.writeFileSync(AS_PATH, ANO.out(SRC)); process.on("exit", () => { try { fs.unlinkSync(AS_PATH); } catch (e) { } });
fs.writeFileSync(BASE_PATH, HLO.out(ANO.out(SRC)));
process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } });

// ── 0. the marks ──
console.log("0. the marks");
const BLK = HOUSE.slice(HOUSE.indexOf("// HEALTHLEAVES_START"), HOUSE.indexOf("// HEALTHLEAVES_END"));
const code = s => s.replace(/\/\/[^\n]*/g, "");
ok("house.js: one HEALTHLEAVES block, right after HOUSEQUIET_END (inside the HOUSEPEOPLE..HOUSESWITCH run, so its marker covers it)", count(HOUSE, "// HEALTHLEAVES_START") === 1 && count(HOUSE, "// HEALTHLEAVES_END") === 1 && HOUSE.indexOf("// HOUSEQUIET_END\n// HEALTHLEAVES_START") > 0 && HOUSE.indexOf("// HOUSEPEOPLE_START") < HOUSE.indexOf("// HEALTHLEAVES_START") && HOUSE.indexOf("// HEALTHLEAVES_END") < HOUSE.indexOf("// HOUSESWITCH_END") && SRC.indexOf("// ⇢ house.js: HOUSEPEOPLE..HOUSESWITCH") > 0);
ok("insertions: house.js 9 (five on By person's Today line: the bundle of 2026-12-08 wraps 🐾 Animals' filter inside it), index.html 2, each closed", count(HOUSE, "/*HLV*/") === 9 && count(HOUSE, "/*HLV_*/") === 9 && count(SRC, "/*HLV*/") === 2 && count(SRC, "/*HLV_*/") === 2, [count(HOUSE, "/*HLV*/"), count(HOUSE, "/*HLV_*/"), count(SRC, "/*HLV*/"), count(SRC, "/*HLV_*/")]);
{ const lines = (HOUSE + "\n" + SRC).split("\n").filter(l => l.indexOf("/*HLV*/") >= 0), names = ["hlvGone", "hlvRoomLine", "hlvKeep", "hlvPersonLine", "hlvAreaOk", "hlvHabitsLine"];
  ok("every insertion that calls into the block is typeof-guarded on its line", lines.every(l => names.every(n => l.indexOf(n + "(") < 0 || l.indexOf('typeof ' + n + '==="function"') >= 0 || l.indexOf('typeof ' + n + '!=="function"') >= 0)) && lines.some(l => /typeof hlvHead==="function"\)\?hlvHead:String/.test(l)), lines.map(l => l.trim().slice(0, 100))); }
ok("her words and the dates are in the block", /2026-12-05/.test(BLK) && /2026-11-17/.test(BLK) && /they need to move to the health tab/.test(BLK.replace(/\n\/\/ /g, " ")) && /they can stay stored where they are currently/.test(BLK.replace(/\n\/\/ /g, " ")));
ok("the block writes nothing (no db, no set / update / remove / push / transaction, no HA_LS, no timers)", !/\bdb\b|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|HA_LS|localStorage|setTimeout|setInterval|_hhWrite/.test(code(BLK)));
ok("the block never names an animal area (slice 8's) or another area to drop", !/animals/.test(code(BLK).replace(/🐾 Animals|🧼 Health and 🐾 animals/g, "")));
ok("taken out, nothing of it is left; no 🔀 in index.html", !/HLV|hlv[A-Z]|HEALTHLEAVES/.test(HLO.out(HOUSE) + HLO.out(SRC)) && SRC.indexOf("\u{1F500}") < 0);
{ let G = null; try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); const show = f => cp.execSync("git show " + mb + ":" + f, { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString(); G = { idx: show("index.html"), house: show("house.js"), mb }; } catch (e) { G = null; }
  if (G && /HEALTHLEAVES_START/.test(G.house)) console.log("  (HEALTHLEAVES is already on main: the before-the-merge byte check is skipped; the baseline is this tree minus HEALTHLEAVES)");
  else if (G && !process.env.HLV_INDEX && !process.env.HLV_HOUSE) ok("taken out = the tree it grew from (merge base " + G.mb.slice(0, 8) + "), house.js and index.html byte for byte", require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).out(SRC) === G.idx && require(path.join(__dirname, "test_fixtures", "health_wave_out.js")).outHouse(HOUSE) === G.house   /* the Health wave bundle (2026-12-08) */);
  else console.log("  (no git here, or a copy under test: the byte-for-byte check is skipped)"); }

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "health", verdict: "", note: "", level: 1 }, o);
function household() {
  const h = HW.household("on"), jb = h.jobs;
  jb.h_a_floss = K({ label: "Floss", emoji: "🧵", who: "kid_a", slot: "evening", cad: "wk:0,2,4", order: 1 });   // Mon, Wed, Fri
  jb.h_c_old = K({ label: "Old eye drops", emoji: "💧", who: "kid_c", slot: "morning", cad: "daily", status: "retired", order: 5 });
  jb.h_c_water = K({ label: "Drink a water", emoji: "🥤", who: "kid_c", slot: "afternoon", cad: "daily", room: "bathdown", order: 3 });   // filed in a real room
  jb.d_stretch = K({ label: "Stretch", who: "dad", slot: "morning", cad: "daily", src: { kind: "dadChore", id: "stretch" }, order: 2 });
  jb.m_sun = K({ label: "Fill the pill box", who: "mom", slot: "night", cad: "wk:6", src: { kind: "momChore", id: "pillbox" }, order: 3 });
  jb.h_c_nails = K({ label: "Clip your nails", emoji: "✂️", who: "kid_c", slot: "chores", cad: "wk:2", order: 4 });   // Wednesday's, never ticked: still on her list Friday
  jb.g_wipe = K({ label: "Wipe the table", emoji: "🧽", who: "grab", slot: "", cad: "daily", pts: 2, src: { kind: "grab" }, order: 9 });   // Up for Grabs: Health has no page for it
  return h;
}
const HEALTH = ["Brush teeth", "Take your vitamin", "Floss", "Drink a water", "Morning tea", "Stretch", "Fill the pill box", "Clip your nails"];
const ANIMALS = ["Feed the fish", "Scoop the litter", "Fill the dog's water"];
const TICKS = [["2026-11-16", "kid_a", "h_a_teeth"], ["2026-11-17", "kid_a", "h_a_teeth"], ["2026-11-19", "kid_a", "h_a_teeth"], ["2026-11-16", "kid_a", "h_a_floss"],
  ["2026-11-17", "kid_b", "h_b_vit"], ["2026-11-18", "kid_b", "h_b_vit"], ["2026-11-19", "kid_b", "h_b_vit"], ["2026-11-18", "kid_c", "h_c_water"],
  ["2026-11-16", "mom", "m_tea"], ["2026-11-19", "mom", "m_tea"], ["2026-11-18", "dad", "d_stretch"], ["2026-11-19", "dad", "d_stretch"],
  ["2026-11-20", "kid_a", "h_a_teeth"], ["2026-11-20", "mom", "m_tea"], ["2026-11-19", "kid_a", "an_a_fish"], ["2026-11-20", "kid_a", "c_a_morn"], ["2026-11-20", "kid_c", "an_c_dog"]];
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
  A.run("haMomOn()");
  return { w, A, R: e => A.run(e) };
}
const lists = W => J(HW.lists(W.A, { days: ["friday", "thursday", "monday"] }));
const strip = h => String(h).replace(/<[^>]*>/g, "|").replace(/\|+/g, "|");
const has = (h, label) => strip(h).indexOf("|" + label + "|") >= 0 || strip(h).indexOf(label) >= 0;
const PEOPLE = ["kid_a", "kid_b", "kid_c", "kid_d", "mom", "dad"];
// Every Household page this slice touches, as drawn (hhRoomsPageHTML / hpPersonHTML / hhHabitsHTML, the page functions renderHousehold calls).
function pages(W) {
  const r = W.R, P = {};
  r('hhView="rooms"; hwKey=""; hcId=""; hhEditId=""; hhOpenPerson=new Proxy({},{get:function(){ return true; }});');   // every fold open (Habits' areas)
  r('hhRmSel="any";'); P.notRoom = r("hhRoomsPageHTML()");
  r('hhRmSel="bathdown";'); P.bath = r("hhRoomsPageHTML()");
  r('hhRmSel=""; hwKey="";'); P.whole = r("hhRoomsPageHTML()");
  r('hcRm={"any|rules":1,"any|checks":1}; hhRmSel="any"; hwGrid={any:1}; hwKey="";'); P.notRoomOpen = r("hhRoomsPageHTML()"); r('hcRm={}; hwGrid={};');
  PEOPLE.forEach(w => { r('hhView="person"; hpSel="' + w + '"; hwKey="";'); P["person_" + w] = r("hpPersonHTML()"); });
  r('hhView="habits";'); P.habits = r("hhHabitsHTML()");
  return P;
}
// The whole Household page (the chip row and the page) for a view, through renderHousehold.
function page(W, view) { const c = W.A.ctx.document.getElementById("content"); c.innerHTML = ""; W.R('hhOpenPerson=new Proxy({},{get:function(){ return true; }}); tab="moms-plan"; momDayIn=true; momSchedView=false; mpSubView="house"; hhView="' + view + '"; hhRmSel="any"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }

(async function () {
  const T0 = Date.now();
  const W = await build(AS_PATH, HOUSE_AS), W0 = await build(BASE_PATH, HLO.out(HOUSE_AS));

  // ── 1. the lists ──
  console.log("1. the lists, the app before and this one");
  const L1 = lists(W), L0 = lists(W0);
  ok("every kid's four lists (raw and Mon / Thu / Fri), each check mark, Mom's and Dad's lists: identical to the app before", L1 === L0);
  ok("…the stored check marks, the Click-off Log, Mom's and Dad's days: identical", J(W.w.get("routineLog")) === J(W0.w.get("routineLog")) && J(W.w.get("momday")) === J(W0.w.get("momday")) && J(W.w.get("dadday")) === J(W0.w.get("dadday")) && J(W.w.get("slState") || W.w.get("routines")) === J(W0.w.get("slState") || W0.w.get("routines")));
  ok("…and household/jobs is exactly what was put in (nothing moved, nothing re-filed)", J(W.w.get("household/jobs")) === J(W0.w.get("household/jobs")) && J(W.w.get("household/jobs")) === J(household().jobs));
  ok("…the health rows are still on the lists, ticked where they were ticked (Brush teeth ✓ today, Morning tea ✓ today)", (function () { const L = JSON.parse(L1); const m = (L["morning/kid_a/friday"] || []).find(x => x.label === "Brush teeth"); return !!(m && m._done) && !!L.mom && W.R('mcDoneOn(_todayStr(),"tea")') === true; })());

  // ── 2. the Household pages ──
  console.log("2. the Household pages");
  const P = pages(W), P0 = pages(W0);
  W.R('PAGES.health=false;'); W0.R('PAGES.health=false;');
  { const Q = pages(W), Q0 = pages(W0);
    ok("❤️ Health switched off for the family: every page exactly as the app before, byte for byte (health rows back, no line)", Object.keys(Q).every(k => Q[k] === Q0[k]) && has(Q.notRoom, "Brush teeth") && !has(Q.notRoom, "❤️ Health items are on the Health tab →"), Object.keys(Q).filter(k => Q[k] !== Q0[k]));
    ok("…and the chore card has 🧼 Health again", /🧼 Health/.test(strip(W.R('hcCtl("c_a_dishes","area")')))); }
  W.R('delete PAGES.health;'); W0.R('delete PAGES.health;');
  ok("the app before showed health rows on these pages (so this test can see them)", has(P0.notRoom, "Brush teeth") && has(P0.notRoom, "Morning tea") && has(P0.bath, "Drink a water") && has(P0.person_kid_a, "Brush teeth") && has(P0.habits, "Take your vitamin") && has(P0.habits, "Stretch"));
  const leak = (H) => HEALTH.filter(l => has(H, l));
  ok("📦 Not a room: no health row (🔴 Now, the chip count, the head count)", leak(P.notRoom).length === 0, leak(P.notRoom));
  ok("…nor with 🔍 Checks, ⚙ Rules and the big grid open", leak(P.notRoomOpen).length === 0 && /⚙ Rules ▾/.test(P.notRoomOpen) && /The big grid/.test(P.notRoomOpen), leak(P.notRoomOpen));
  ok("a real room (Downstairs bathroom): its health row left too", leak(P.bath).length === 0 && has(P.bath, "Wipe the bathroom sink"));
  { const wt = X => JSON.parse(X.R('JSON.stringify(Object.keys(hqWaits()).sort())'));
    ok("a health row still on a kid's list from an earlier day (Wednesday's nails, Friday): the app before showed it on 👤 By person and 🔴 Now; now it is not among the waiting rows", wt(W0).indexOf("h_c_nails") >= 0 && has(P0.person_kid_c, "Clip your nails") && wt(W).indexOf("h_c_nails") < 0 && J(wt(W)) === J(wt(W0).filter(id => id !== "h_c_nails")) && !has(P.person_kid_c, "Clip your nails"), [wt(W), wt(W0)]); }
  ok("🏠 Whole house: no health row", leak(P.whole).length === 0, leak(P.whole));
  PEOPLE.forEach(w => ok("👤 By person · " + w + ": no health row on Today, Habits, the week", leak(P["person_" + w]).length === 0, leak(P["person_" + w])));
  ok("📈 Habits (everyone): no health row", leak(P.habits).length === 0, leak(P.habits));
  ok("🐾 animals stay where they were: Not a room, kid_a's and kid_c's Today, Habits", ANIMALS.every(l => has(P.notRoom, l)) && has(P.person_kid_a, "Feed the fish") && has(P.person_kid_a, "Scoop the litter") && has(P.person_kid_c, "Fill the dog's water") && ANIMALS.every(l => has(P.habits, l) === has(P0.habits, l)));
  ok("…house chores too: every house chore on Not a room before is on it now", ["Vacuum the den", "Fold + put away your clothes", "Pickup the den", "Toys in the bin", "Trash to the curb"].every(l => has(P.notRoom, l) === has(P0.notRoom, l) && has(P.notRoom, l)));
  { const ct = (H, room) => { const m = strip(H).match(new RegExp(room + " \\|(\\d+)\\|")); return m ? +m[1] : -1; };
    ok("the 📦 Not a room chip counts 7 fewer (kid_a's two, kid_b's, kid_c's nails, Mom's two, Dad's) and Downstairs bathroom 1 fewer; Kitchen unchanged", ct(P.whole, "📦 Not a room") === ct(P0.whole, "📦 Not a room") - 7 && ct(P.whole, "🚽 Downstairs bathroom") === ct(P0.whole, "🚽 Downstairs bathroom") - 1 && ct(P.whole, "🍳 Kitchen \\+ dining") === ct(P0.whole, "🍳 Kitchen \\+ dining") && ct(P.whole, "🍳 Kitchen \\+ dining") > 0, [ct(P.whole, "📦 Not a room"), ct(P0.whole, "📦 Not a room")]); }
  const LINE = "❤️ Health items are on the Health tab →";
  ok("the one line where they were: Not a room and Downstairs bathroom (to 📋 Today), not Kitchen", P.notRoom.indexOf("hpgGo('today')") > 0 && has(P.notRoom, LINE) && has(P.bath, LINE) && (W.R('hhView="rooms"; hhRmSel="kitchen";'), !has(W.R("hhRoomsPageHTML()"), LINE)));
  ok("…👤 By person ▸ Today: \"🐾 Animals — on their lists now\", then the line to that person's Health page", ["kid_a", "kid_b", "kid_c", "mom", "dad"].every(w => has(P["person_" + w], LINE) && P["person_" + w].indexOf("hpgGo('" + w + "')") > 0 && has(P["person_" + w], "🐾 Animals — on their lists now") && !has(P["person_" + w], "🧼 Health and 🐾 animals")) && has(P0.person_kid_a, "🧼 Health and 🐾 animals — on their lists now"));
  ok("…kid_d has no health item: no line", !has(P.person_kid_d, LINE));
  ok("…📈 Habits: the line under its intro; the app before had none anywhere", has(P.habits, LINE) && !Object.keys(P0).some(k => has(P0[k], LINE)));
  ok("the page before (minus the line, the health rows and their counts) is otherwise the same words: Habits", strip(P.habits).replace("|" + LINE, "") === strip(W0.R('hhView="habits"; (function(){ var J=hhJobs(), keep={}; Object.keys(J).forEach(function(id){ if(J[id].area==="health"&&J[id].who!=="grab"){ keep[id]=J[id]; delete J[id]; } }); var h=hhHabitsHTML(); Object.keys(keep).forEach(function(id){ J[id]=keep[id]; }); return h; })()')), [strip(P.habits).slice(0, 300)]);
  // HHTABS 2026-12-08: the row ends on ⋯ More (📋 Review is 📋 All chores behind it); "habits" and "area" now land on 🗺 Rooms
  for (const v of ["rooms", "person", "habits", "review", "area", "today"]) { const h = page(W, v); ok("the whole Household page draws on " + v + " (chips and page, not the Refresh note)", /⋯ More/.test(h) && h.indexOf(W.R("hrNoteHTML()")) < 0 && h.length > 3000, strip(h).slice(-300)); }
  // HHTABS 2026-12-08: the 🗂 Area page went (Q5/§4); 📋 All chores is the back room that keeps every row
  ok("📋 All chores keeps every row (the back room): Brush teeth under Kid A, Morning tea under Mom; the old 🗂 Area way in lands on 🗺 Rooms", (W.R('hhOpenWho="kid_a"'), has(page(W, "review"), "Brush teeth")) && (W.R('hhOpenWho="mom"'), has(page(W, "review"), "Morning tea")) && (W.R('hhOpenWho=""'), page(W, "area"), W.R("hhView") === "rooms"));

  // ── 3. 📅 Schedule ──
  console.log("3. 📅 Schedule");
  const wk = (X, f) => JSON.parse(X.R('hhView="rooms"; hhRmSel=""; hwKey=""; JSON.stringify(hwWeekData(' + J(f) + ',0).map(function(d){ return d.cells?Object.keys(d.cells).sort():null; }))'));
  const healthIds = JSON.parse(W.R('JSON.stringify(Object.keys(hhJobs()).filter(function(id){ return hhJobs()[id].area==="health"&&hhJobs()[id].who!=="grab"; }))'));
  for (const f of [{ k: "all" }, { k: "who", id: "kid_a" }, { k: "who", id: "mom" }]) {
    const a = wk(W, f), b = wk(W0, f);
    ok("📅 week, " + J(f) + ": each day's chores = the app before's minus exactly its health rows", a.every((d, i) => J(d) === J(b[i] && b[i].filter(id => healthIds.indexOf(id) < 0))) && (f.k !== "all" || b.some(d => d && d.some(id => healthIds.indexOf(id) >= 0))), [a, b]);
  }
  { const daily = X => (strip(X.R('hhView="rooms"; hhRmSel=""; hwKey=""; hwCardHTML()')).match(/\|(\d+) daily/g) || []).map(s => +s.replace(/\D/g, ""));
    const dl = JSON.parse(W0.R('hhView="rooms"; hhRmSel=""; hwKey=""; JSON.stringify(hwWeekData({k:"all"},0).map(function(d){ return d.cells?Object.keys(d.cells).filter(function(id){ var j=hhJobs()[id]; return hhLaneOf(j)==="daily"&&j.area==="health"&&j.who!=="grab"; }).length:0; }))'));
    const n1 = daily(W), n0 = daily(W0);
    ok("the Schedule card's \"N daily\": each day = the app before's minus that day's health dailies", n1.length === 7 && n0.length === 7 && n1.every((n, i) => n === n0[i] - dl[i]) && dl.some(x => x > 0), [n1, n0, dl]); }

  // ── 4. the chore card's Area ──
  console.log("4. the chore card's Area");
  const area = (X, id) => strip(X.R('hcCtl(' + J(id) + ',"area")'));
  ok("a house chore's card: 🐾 Animals · 🧹 Pickup · 🧽 Cleaning, no 🧼 Health (the app before had it)", area(W, "c_a_dishes") === "|🐾 Animals|🧹 Pickup|🧽 Cleaning|" && /🧼 Health/.test(area(W0, "c_a_dishes")));
  ok("…an animal chore's card the same", area(W, "an_a_fish") === "|🐾 Animals|🧹 Pickup|🧽 Cleaning|");
  ok("a health chore's own card (what ❤️ Health opens): 🧼 Health still there, lit", /🧼 Health/.test(area(W, "h_a_teeth")) && /class="ce-chip sel"[^>]*>🧼 Health/.test(W.R('hcCtl("h_a_teeth","area")')));
  ok("＋ Add a chore: no 🧼 Health chip (the guess chip is as before)", (W.R('hhAdd.area="";'), !/🧼 Health/.test(area(W, "")) && /Guess \(/.test(area(W, ""))) && /🧼 Health/.test((W0.R('hhAdd.area="";'), area(W0, ""))));
  ok("…unless the draft already is a health one: then it shows, lit", (W.R('hhAdd.area="health";'), /class="ce-chip sel"[^>]*>🧼 Health/.test(W.R('hcCtl("","area")'))) && (W.R('hhAdd.area="";'), true));

  // ── 5. ❤️ Health still shows them ──
  console.log("5. ❤️ Health still shows them");
  const gone = JSON.parse(W.R('JSON.stringify(Object.keys(hhJobs()).filter(function(id){ return hlvGone(hhJobs()[id]); }).sort())'));
  const onHealth = JSON.parse(W.R('JSON.stringify([].concat.apply([],hpgPeople().map(function(w){ return hpgItems(w).map(function(x){ return x.id; }); })).sort())'));
  ok("the rows that left Household = the rows on the ❤️ Health pages, one for one", J(gone) === J(onHealth) && gone.length === 8, [gone, onHealth]);
  { const c = W.A.ctx.document.getElementById("content"), d = who => { c.innerHTML = ""; W.R('tab="moms-plan"; momDayIn=true; momSchedView=false; mpSubView="health"; hpgWho="' + who + '"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); };
    ok("❤️ Health ▸ kid_a: Brush teeth ✅ and Floss; Mom: Morning tea and Fill the pill box; Dad: Stretch; kid_c: Drink a water", /✅[\s\S]*Brush teeth/.test(d("kid_a")) && has(d("kid_a"), "Floss") && has(d("mom"), "Morning tea") && has(d("mom"), "Fill the pill box") && has(d("dad"), "Stretch") && has(d("kid_c"), "Drink a water"));
    ok("…📋 Today: everyone's due items there", ["Brush teeth", "Take your vitamin", "Morning tea", "Stretch", "Drink a water"].every(l => has(d("today"), l)));
    if (W.R("typeof hadjOpen") === "function") { ok("…a tap on a Health row still opens its card: the Health card (❤️ slice 2, in the same bundle 2026-12-08)", (W.R("hpgTap('h_a_teeth')"), W.R("hadjId")) === "h_a_teeth"); W.R("hadjClose()"); }
    else { ok("…a tap on a Health row still opens its chore card (hcGo), on Rooms", (W.R("hpgTap('h_a_teeth')"), W.R("hcId")) === "h_a_teeth" && W.R("hhView") === "rooms"); W.R('hcId=""; hcGoId="";'); }
    ok("the line's tap opens that person's Health page", (W.R("hpgGo('kid_b')"), W.R("mpSubView") === "health" && W.R("hpgWho") === "kid_b")); }

  // ── 6. only while Health can show them ──
  console.log("6. only while Health can show them (Health switched off: in 2)");
  ok("an Up for Grabs health row stays on Not a room (Health has no page for it)", has(P.notRoom, "Wipe the table") && has(P0.notRoom, "Wipe the table") && W.R('hlvGone(hhJobs().g_wipe)') === false);
  ok("a retired health row: on no page, as before", !has(P.notRoom, "Old eye drops") && !has(P0.notRoom, "Old eye drops") && W.R('hlvGone(hhJobs().h_c_old)') === false);
  W.R('householdData.meta.takeover=0; hhAutoTake=function(){ return false; };');
  ok("Take over off (Health shows a plain line then): nothing leaves", W.R("hlvOn()") === false && W.R('hlvGone(hhJobs().h_a_teeth)') === false);
  W.R('householdData.meta.takeover=1;');
  ok("…back on: they leave again", W.R("hlvOn()") === true && W.R('hlvGone(hhJobs().h_a_teeth)') === true);

  // ── 7. NOTHING IS SAVED ──
  console.log("7. nothing is saved");
  await W.w.flush(0);
  const before = lists(W), tree0 = J(W.w.get("")), m0 = W.w.mark();
  pages(W); for (const v of ["rooms", "person", "habits"]) page(W, v);
  for (const id of ["c_a_dishes", "h_a_teeth", ""]) W.R('hcCtl(' + J(id) + ',"area")');
  W.R("hpgGo('kid_a')"); W.R("hpgGo('today')"); await W.w.flush(0);
  const writes = W.w.since(m0).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on");
  ok("drawing every Household page, the card's Area and tapping the line: not one write", writes.length === 0, writes.slice(0, 5));
  ok("…the database is byte for byte what it was", J(W.w.get("")) === tree0);
  ok("…every kid's lists, Mom's, Dad's and every check mark identical before and after, and to the app before", lists(W) === before && before === lists(W0));
  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

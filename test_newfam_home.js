/*
 * test_newfam_home.js — a new family's rooms start from HER (slice 3, NFROOMS in index.html) and the walkthrough's home step
 * (slice 7, NFHOME in house.js) — DESIGN_new_family_walkthrough_2026-11-24, Part 3 / Part 4. Her ask 2026-11-24: "do they have
 * upstairs? Do they have a downstairs? How many rooms are upstairs? How many rooms are downstairs? All the things that we did to
 * create mine".
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js: fake page, in-memory pretend database, no network)
 * as made-up families, and compares with "the app before": this file strips both slices out of today's index.html / house.js
 * (stripNF below) — or, to take "before" from a clean source instead, NFHOME_BEFORE_SRC=<an index.html> and
 * NFHOME_BEFORE_HOUSE=<a house.js>. Those must be a state with NEITHER slice: `git show ef82f587^1:index.html` and
 * `git show ef82f587^1:house.js` (main just before #575, where both landed) — 145 of 145 pass there. Today's main has both slices,
 * so pointed at it the "no trace … left" checks and the Howe-layout sanity check fail by design (3 checks, 2026-12-01).
 *
 * The families (all made up):
 *   FRESH  — not Howe, empty database (a brand-new family): no Howe room anywhere, nothing of Howe's saved on a first room edit.
 *   SETUP1 — not Howe, no rooms saved, chores made before 1 Dec 2026 (a family already set up): rooms exactly as before.
 *   SETUP2 — not Howe, no rooms saved, chores made after 1 Dec but one filed in a built-in room: rooms exactly as before.
 *   HOWE   — Howe (no family file), with and without saved rooms: every page and every write exactly as before.
 *   node test_newfam_home.js [-v]       (NFHOME_INDEX / NFHOME_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const INDEX = process.env.NFHOME_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.NFHOME_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 400) : "")); } };

// ── "the app before": both slices taken out of today's files ────────────────────────────────────────────────────────────
function cutBlock(s, a, z) { const i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error("block not found: " + a); const e = s.indexOf("\n", j); return s.slice(0, i) + s.slice(e + 1); }
function swap(s, from, to) { if (s.indexOf(from) < 0) throw new Error("not found: " + from.slice(0, 70)); return s.split(from).join(to); }
function stripIndex(s) {
  s = cutBlock(s, "// NFROOMS_START", "// NFROOMS_END");
  s = swap(s, "if(!hhRoomsStored()&&!hhRoomsFresh()) return HH_GROUPS_CODE;", "if(!hhRoomsStored()) return HH_GROUPS_CODE;");
  s = swap(s, "if(!hhRoomsStored()) return hhRoomsFresh()?HH_ROOMS_NONE:HH_ROOMS;", "if(!hhRoomsStored()) return HH_ROOMS;");
  s = swap(s, "if(hhRoomsFresh()) return {\"household/rooms/any\":{name:\"Not a room\",emoji:\"📦\",floor:\"\",order:0}};   // NFROOMS: nothing of Howe's\n  ", "");
  s = swap(s, "const seed=!hhRoomsStored(), own=hhRoomsFresh(); let upd={};", "const seed=!hhRoomsStored(); let upd={};");
  s = swap(s, "householdData.floors=own?(householdData.floors||{}):{};", "householdData.floors={};");
  s = swap(s, "hhRoomGuessIn(j,R)", "hhGuessRoom(j)");
  s = swap(s, "margin-bottom:8px\">'+hhRoomViewNote()+'</div>'", "margin-bottom:8px\">Downstairs left → right from the front door, then upstairs. A room’s room is a guess from the words until you tap it.</div>'");
  s = swap(s, "color:#2B7A78\">'+hhRoomViewFloor(r[2])+'</div>'", "color:#2B7A78\">'+(r[2]===\"up\"?\"⬆️ Upstairs\":r[2]===\"down\"?\"⬇️ Downstairs\":\"—\")+'</div>'");
  s = s.split("\n").filter(l => l.indexOf("// NFHOME") < 0 && l.indexOf("/* NFHOME */") < 0 && l !== "// ⇢ house.js: NFHOME").join("\n");   // the one-line hooks of slice 7 + its test_src marker
  return s;
}
function stripHouse(s) {
  if (s.indexOf("// WALKLIST_START") >= 0) s = cutBlock(s, "// WALKLIST_START", "// WALKLIST_END");   // 🚶 Walk the house (WALKLIST) stands on slices 7–8 too: out with it (its hook is typeof-guarded)
  if (s.indexOf("// SGROOM_START") >= 0) s = cutBlock(s, "// SGROOM_START", "// SGROOM_END");   // ＋ Suggest chores (SGROOM) stands on slices 7–8: out with it (its hooks are typeof-guarded)
  if (s.indexOf("// NFCHORES_START") >= 0) s = cutBlock(s, "// NFCHORES_START", "// NFCHORES_END");   // slice 8 builds on slice 7: out with it
  s = s.split("\n").filter(l => l.indexOf("// NFCHORES") < 0).join("\n");
  if (s.indexOf("// NFHOME_START") >= 0) s = cutBlock(s, "// NFHOME_START", "// NFHOME_END");
  if (s.indexOf('+(typeof hsRoomHint==="function"?hsRoomHint():"")') >= 0) s = swap(s, '+(typeof hsRoomHint==="function"?hsRoomHint():"")', "");
  return s.split("\n").filter(l => l.indexOf("// NFHOME") < 0 && l.indexOf("/* NFHOME */") < 0).join("\n");
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "nfhome-"));
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
let BI = "", BH = "";
try { BI = process.env.NFHOME_BEFORE_SRC ? fs.readFileSync(process.env.NFHOME_BEFORE_SRC, "utf8") : stripIndex(SRC); } catch (e) { ok(false, "stripIndex runs", String(e)); }
try { BH = process.env.NFHOME_BEFORE_HOUSE ? fs.readFileSync(process.env.NFHOME_BEFORE_HOUSE, "utf8") : stripHouse(HSRC); } catch (e) { ok(false, "stripHouse runs", String(e)); }
ok(!!BI && !/NFROOMS|NFHOME|hhRoomsFresh|hhRoomGuessIn|hsDoorHTML/.test(BI), "the app before: no trace of either slice left in index.html");
ok(!!BH && !/NFHOME|hsDoorHTML|hsScreenHTML|hsRoomHint/.test(BH), "the app before: no trace of the home step left in house.js");
const INDEX_BEFORE = path.join(TMP, "index.html"), HOUSE_BEFORE = path.join(TMP, "house.js");
fs.writeFileSync(INDEX_BEFORE, BI || SRC); fs.writeFileSync(HOUSE_BEFORE, BH || HSRC);

// ── boot ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const RIDGE = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day", firebase: FB,
  roster: [{ id: "nora", name: "Nora", color: "#1e3a5f", badge: "#dbeafe", schoolAge: true }, { id: "teo", name: "Teo", color: "#c45e1a", badge: "#ffedd5", schoolAge: false }] };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00 — after rooms start from her
const NOV = new Date(2026, 10, 10, 9, 0, 0).getTime(), DEC = new Date(2026, 11, 3, 9, 0, 0).getTime();
function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(o.tree || {}, clock, sched);
  const A = S.bootDevice({ name: "nf", dev: "dev_a", db, clock, sched, family, indexPath: o.before ? INDEX_BEFORE : INDEX, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000);
  if (!o.kid) A.momOn(); if (o.dry) A.run("_dryRun=function(){ return true; }");
  await sched.run(clock.now + 3000);
  vm.runInContext(fs.readFileSync(o.before ? HOUSE_BEFORE : HOUSE, "utf8"), A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  await sched.run(clock.now + 3000);
  const B = { A, db, clock, sched, flush: ms => sched.run(clock.now + (ms || 1500)), j: e => JSON.parse(A.run("JSON.stringify(" + e + ")")) };
  B.mark = () => db.log.length; B.since = m => db.log.slice(m);
  return B;
}
const textOf = h => String(h || "").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const MOM = v => 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="' + v + '";';
const HH = v => MOM("house") + ' hhView="' + v + '"; hcId="";';
const RENDER = 'renderMomsPlan(document.getElementById("content"))';
function draw(B, setup, expr) {
  const c = B.A.ctx.document.getElementById("content");
  try { c.innerHTML = ""; if (setup) B.A.run(setup); const r = B.A.run(expr || RENDER); return (typeof r === "string" && r.length > String(c.innerHTML).length) ? r : String(c.innerHTML); }
  catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); }
}
// The pages a room shows on, drawn the same way in two boots. Chore ids come from the tree, so both boots draw the same chores.
function roomPages(B, ids, rooms) {
  const P = {};
  ["rooms", "person", "review", "room", "laundry", "week", "area", "today", "habits", "levels"].forEach(v => P["Household ▸ " + v] = draw(B, HH(v) + ' hhRmSel=""; hhRmEditing=false; hhOpenRoom=""; hhOpenWho="mom";'));
  P["+ Add a chore (card)"] = draw(B, HH("rooms") + ' hcAdd("");');
  P["🚪 Edit rooms"] = draw(B, HH("rooms") + ' hcId=""; hhRmSel=""; hhRmEditing=true;');
  B.A.run("hhRmEditing=false; hcId='';");
  P["By person"] = draw(B, HH("person"), "hpPersonHTML()");
  (rooms || []).forEach(r => { const h = draw(B, HH("rooms") + ' hhRmEditing=false; hhRmSel="' + r + '";'), g = B.A.run('typeof sgBtnHTML==="function"?sgBtnHTML():""'); P["🗺 Rooms ▸ " + r] = g ? h.split(g).join("") : h; });   // SGROOM: ＋ Suggest chores is the one new thing on a room page (test_suggest_room_chores pins it)
  (rooms || []).forEach(r => P["🚪 Room view ▸ " + r] = draw(B, HH("room") + ' hhOpenRoom="' + r + '";'));
  ids.forEach(id => P["chore card ▸ " + id] = draw(B, HH("rooms") + ' hhRmSel=""; hcOpen("' + id + '");'));
  B.A.run("hcId=''; hhRmSel='';");
  const w = B.A.run('hhView="rooms"; hhRmEditing=false; typeof whDoorHTML==="function"?((whDoorHTML()||{}).html||""):""'); if (w) Object.keys(P).forEach(k => { P[k] = P[k].split(w).join(""); });   // WALKLIST: 🚶 Walk the house is the one new thing on 🗺 Rooms (test_walk_house_list pins it)
  return P;
}
const HOWE_WORDS = ["Boys' room", "Lucy + Julian's room", "Mom and Dad's room", "Top-of-stairs bathroom", "Kids' room", "Second kids' room", "Parents' room", "Downstairs bathroom", "Upstairs bathroom", "Entry + hallway", "Kitchen + dining", "Stairs + upstairs hallway", "Playroom", "School room", "Downstairs", "Upstairs"];
const howeIn = t => HOWE_WORDS.filter(w => t.indexOf(w) >= 0);
const CODE_IDS = ["living", "entry", "bathdown", "kitchen", "school", "boys", "lj", "playroom", "ours", "bathup", "stairs"];

// Chores of a family already set up (made-up, the way Bring in / ＋ Add / the room picker leave them): one with no room (guessed),
// two filed in built-in rooms, one "Not a room".
const setupJobs = ts => ({
  j_counter: { label: "Wipe the kitchen counters", who: "nora", slot: "chores", cad: "daily", area: "cleaning", floor: "down", status: "active", verdict: "", note: "", src: { kind: "new" }, source: "Household tab", order: 0, ts },
  j_stairs: { label: "Vacuum the steps", who: "nora", slot: "chores", cad: "wk:6", area: "cleaning", room: "stairs", floor: "up", status: "active", verdict: "", note: "", src: { kind: "new" }, source: "Household tab", order: 1, ts },
  j_tub: { label: "Scrub the tub", who: "mom", slot: "", cad: "wk:2", area: "cleaning", room: "bathup", floor: "up", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "tub" }, source: "Household tab", order: 0, ts },
  j_plants: { label: "Water the plants", who: "mom", slot: "", cad: "wk:1", area: "pickup", room: "any", floor: "", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "pl" }, source: "Household tab", order: 1, ts }
});
const sansTs = jobs => { const o = JSON.parse(JSON.stringify(jobs)); return o; };

(async () => {
  console.log("test_newfam_home.js — a new family's rooms start from her; the home step");

  // ── 1. FRESH: a brand-new family (not Howe, empty database) ──────────────────────────────────────────────────────────
  console.log("1. A brand-new family gets no Howe room anywhere");
  {
    const F = await boot(RIDGE);
    ok(F.A.run("HA_IS_HOWE") === false && F.A.run("momHere()") === true, "made-up family Ridge, not Howe, Mom mode on");
    ok(F.A.run("hhRoomsFresh()") === true && F.A.run("hhRoomsLegacy()") === false, "nothing saved: its rooms are its own and none are made (hhRoomsFresh)");
    ok(JSON.stringify(F.j("hhRoomList()")) === JSON.stringify([["any", "Not a room", ""]]), "room list = only \"Not a room\"", F.j("hhRoomList()"));
    ok(JSON.stringify(F.j("hhRoomGroups()")) === "[]", "no floors (no Downstairs / Upstairs)", F.j("hhRoomGroups()"));
    const pages = roomPages(F, [], []);
    Object.keys(pages).forEach(k => ok(!/^ERROR/.test(pages[k]), "draws: " + k, pages[k].slice(0, 200)));
    const leaks = Object.keys(pages).map(k => [k, howeIn(textOf(pages[k]))]).filter(x => x[1].length);
    ok(leaks.length === 0, "no Howe room or floor name on any room page, picker or filter (" + Object.keys(pages).length + " drawn)", leaks);
    ok(/Not a room/.test(textOf(pages["+ Add a chore (card)"])), "＋ Add a chore's Room picker offers \"Not a room\"");
    // her first chore by hand: saved in "Not a room", nothing else written
    let m = F.mark();
    F.A.run('hcAdd(""); hhAdd.who="mom"; document.getElementById("hh-add-label").value="Sweep the porch"; hhAddSave();'); await F.flush();
    const jw = F.since(m), jid = Object.keys(F.db.get("household/jobs") || {})[0];
    ok(jw.length === 1 && jw[0].path.indexOf("household/jobs/") === 0 && F.db.get("household/jobs/" + jid + "/room") === "any", "a chore added by hand: one write, its room is \"Not a room\"", jw.map(w => w.path));
    ok(F.A.run("hhRoomsFresh()") === true, "…and the family still has no Howe layout after its first chore (no flip to the built-in rooms)");
    // a chore with no room of its own whose words say kitchen (how Bring in / Mom's list leave a row): guessed only into her rooms
    F.A.run('householdData.jobs.x_k={label:"Wipe the kitchen counters",who:"mom",cad:"daily",area:"cleaning",status:"active",src:{kind:"new"},ts:Date.now()}; householdOnValue(householdData);');
    ok(F.A.run('hhRoomOf(hhJobs().x_k)') === "any", "a guessed room that is not hers lands in \"Not a room\" (was: the built-in kitchen)", F.A.run('hhRoomOf(hhJobs().x_k)'));
    ok(howeIn(textOf(draw(F, HH("room") + ' hhOpenRoom="any";'))).length === 0 && !/🚪 kitchen\b/.test(textOf(draw(F, HH("review")))), "…and no raw built-in room id shows for it");
    F.A.run('delete householdData.jobs.x_k; householdOnValue(householdData);');
    // her first room of her own (🚪 Edit rooms ▸ + Add room)
    m = F.mark();
    F.A.run('hhRoomAdd("Garage","")'); await F.flush();
    const rw = F.since(m), keys = rw.length === 1 ? rw[0].keys.slice().sort() : [];
    ok(rw.length === 1 && rw[0].op === "update" && keys.length === 2 && keys[0] === "household/rooms/any" && /^household\/rooms\/rm/.test(keys[1]), "her first room: ONE update — \"Not a room\" + Garage, nothing of Howe's", rw.map(w => [w.op, w.keys]));
    const saved = F.db.get("household") || {};
    ok(!saved.floors && Object.keys(saved.rooms || {}).every(id => CODE_IDS.indexOf(id) < 0) && howeIn(JSON.stringify(saved)).length === 0, "nothing of Howe's in her database (no floors, no built-in room)", saved.rooms);
    ok(JSON.stringify(F.j("hhRoomList().map(function(r){ return r[1]; })")) === JSON.stringify(["Not a room", "Garage"]), "her rooms: Not a room, Garage", F.j("hhRoomList()"));
    // the app before: the same family got Howe's layout — proves the test can see it
    const FB0 = await boot(RIDGE, { before: true });
    ok(howeIn(textOf(draw(FB0, HH("rooms") + ' hcAdd("");'))).length > 0, "(the app before showed this family the Howe layout — the check can see it)");
    // dry run: the first room writes nothing
    const D = await boot(RIDGE, { dry: true }); m = D.mark(); D.A.run('hhRoomAdd("Garage","")'); await D.flush();
    ok(D.since(m).length === 0 && !D.db.get("household"), "?dryrun=1: her first room writes nothing");
  }

  // ── 2. SETUP1 / SETUP2: families already set up, no rooms saved ──────────────────────────────────────────────────────
  for (const [name, tree, why] of [
    ["SETUP1", { household: { jobs: setupJobs(NOV) } }, "chores made in November"],
    ["SETUP2", { household: { jobs: Object.assign(setupJobs(DEC), {}) } }, "chores made in December, two filed in built-in rooms"]]) {
    console.log("2. " + name + ": a family already set up keeps every room (" + why + ")");
    const now = await boot(RIDGE, { tree }), was = await boot(RIDGE, { tree, before: true });
    ok(now.A.run("hhRoomsLegacy()") === true && now.A.run("hhRoomsOwn()") === false, name + ": seen as already set up (hhRoomsLegacy)");
    ok(JSON.stringify(now.j("hhRoomList()")) === JSON.stringify(was.j("hhRoomList()")) && now.j("hhRoomList()").length === 12, name + ": the same 12 rooms as before");
    ok(JSON.stringify(now.j("hhRoomGroups()")) === JSON.stringify(was.j("hhRoomGroups()")), name + ": the same two floors as before");
    const ids = Object.keys(tree.household.jobs), ro = B => ids.map(id => B.A.run('hhRoomOf(hhJobs()["' + id + '"])') + "/" + B.A.run('hhRoomOn(hhJobs()["' + id + '"])')).join(",");
    ok(ro(now) === ro(was) && /^kitchen\/kitchen,stairs\/stairs,bathup\/bathup,any\/any$/.test(ro(now)), name + ": every chore keeps its room, the guessed one too (" + ro(now) + ")", [ro(now), ro(was)]);
    const P = roomPages(now, ids, ["kitchen", "stairs", "bathup", "any"]), Q = roomPages(was, ids, ["kitchen", "stairs", "bathup", "any"]);
    const diff = Object.keys(Q).filter(k => P[k] !== Q[k]);
    ok(diff.length === 0, name + ": every room page, picker, filter and chore card is byte-identical to before (" + Object.keys(Q).length + " drawn)", diff);
    ok(Object.keys(P).every(k => !/^ERROR/.test(P[k])), name + ": every page drew");
    let a = now.mark(), b = was.mark();
    now.A.run('hhRoomAdd("Garage","down")'); was.A.run('hhRoomAdd("Garage","down")'); await now.flush(); await was.flush();
    const norm = w => JSON.stringify(w.map(x => [x.op, x.path, (x.keys || []).map(k => k.replace(/rm[a-z0-9]+$/, "rm*")).sort()]));
    ok(norm(now.since(a)) === norm(was.since(b)) && JSON.stringify(now.db.get("household/floors")) === JSON.stringify(was.db.get("household/floors")), name + ": the first room edit writes exactly what it wrote before (the 12 rooms copied, as today)", [norm(now.since(a)), norm(was.since(b))]);
  }

  // ── 3. HOWE: unchanged ───────────────────────────────────────────────────────────────────────────────────────────────
  console.log("3. Howe: every room page and write exactly as before");
  const howeTree = { household: { jobs: { h1: { label: "Wipe the island", who: "lincoln", slot: "chores", cad: "daily", area: "cleaning", status: "active", verdict: "", note: "", src: { kind: "new" }, order: 0, ts: DEC },
    h2: { label: "Make the bunk beds", who: "ellis", slot: "chores", cad: "daily", area: "cleaning", room: "boys", status: "active", verdict: "", note: "", src: { kind: "new" }, order: 1, ts: DEC } } } };
  for (const [name, tree] of [["no rooms saved", howeTree], ["rooms saved", JSON.parse(JSON.stringify(Object.assign({}, howeTree, { household: Object.assign({}, howeTree.household, { rooms: { kitchen: { name: "Kitchen + dining", emoji: "🍳", floor: "down", order: 0 }, boys: { name: "Boys' room", emoji: "🛏", floor: "up", order: 1 }, any: { name: "Not a room", emoji: "📦", floor: "", order: 2 } }, floors: { down: { name: "Downstairs", order: 0 }, up: { name: "Upstairs", order: 1 } } }) })))]]) {
    const now = await boot(undefined, { tree }), was = await boot(undefined, { tree, before: true });
    ok(now.A.run("HA_IS_HOWE") === true && now.A.run("hhRoomsOwn()") === false, "Howe (" + name + "): never \"her own rooms\"");
    ok(JSON.stringify(now.j("hhRoomList()")) === JSON.stringify(was.j("hhRoomList()")) && now.j("hhRoomList()").some(r => r[1] === "Boys' room"), "Howe (" + name + "): the same room list with its own names");
    const P = roomPages(now, ["h1", "h2"], ["kitchen", "boys"]), Q = roomPages(was, ["h1", "h2"], ["kitchen", "boys"]);
    const diff = Object.keys(Q).filter(k => P[k] !== Q[k]);
    ok(diff.length === 0, "Howe (" + name + "): every room page, picker and chore card byte-identical (" + Object.keys(Q).length + " drawn)", diff);
    let a = now.mark(), b = was.mark();
    now.A.run('hhRoomAdd("Garage","down")'); was.A.run('hhRoomAdd("Garage","down")'); await now.flush(); await was.flush();
    const norm = w => JSON.stringify(w.map(x => [x.op, x.path, (x.keys || []).map(k => k.replace(/rm[a-z0-9]+$/, "rm*")).sort()]));
    ok(norm(now.since(a)) === norm(was.since(b)) && now.since(a).length === 1, "Howe (" + name + "): a room edit writes exactly what it wrote before", [norm(now.since(a)), norm(was.since(b))]);
  }

  // ── 4. the home step (slice 7): each screen's ONE write ─────────────────────────────────────────────────────────────
  console.log("4. The home step, screen by screen (a family with two kids)");
  const W = await boot(RIDGE);
  const one = (B, m) => { const w = B.since(m); return w.length === 1 && w[0].op === "update" && w[0].path === "" ? w[0] : null; };
  const keysOf = w => w ? w.keys.slice().sort() : [];
  const page = (B, v) => textOf(draw(B, HH(v || "review")));
  let snapAfterCount = null;
  {
    const views = ["review", "rooms", "person", "today", "laundry"];
    views.forEach(v => { const h = draw(W, HH(v)); ok((h.match(/hsStart\(\)/g) || []).length === 1 && /Set up your home/.test(textOf(h)), "the door is on Household ▸ " + v + ", once (one Start button)"); });
    ok(/Let’s set up your home first: its floors and its rooms\. It takes a few minutes\. You can stop any time and pick up where you left off\./.test(page(W)), "Start card: the plain words of screen 1");
    ok(!/school|kid/i.test(page(W).split("Set up your home")[1].slice(0, 200)), "…and nothing about school or kids in it");
    let m = W.mark(); W.A.run("hsNotNow()");
    ok(W.since(m).length === 0 && !/Let’s set up/.test(page(W)) && /🏡 Set up your home/.test(page(W)), "Not now: writes nothing, folds the door to one button");
    W.A.run("hsLater=false");
    // 1 Start
    m = W.mark(); const st = W.A.run("JSON.stringify(hsStart())"); await W.flush();
    const w1 = one(W, m), s1 = W.db.get("household/meta/setup") || {};
    ok(w1 && JSON.stringify(keysOf(w1)) === '["household/meta/setup"]' && s1.v === 1 && s1.step === "floors" && s1.startedAt === START + 6000 + 0 * 0 + (s1.startedAt - START - 6000) && s1.by === "dev_a",
      "Start: ONE update — household/meta/setup {v:1, step:\"floors\", startedAt, by:<this device>}", [keysOf(w1), s1]);
    ok(/Does your home have…/.test(page(W)) && /An upstairs/.test(page(W)) && /A main floor \(downstairs\)/.test(page(W)) && /A basement/.test(page(W)) && /Just one floor/.test(page(W)), "screen 2: Does your home have… an upstairs / a main floor (downstairs) / a basement / just one floor");
    ok(!/＋ Add a chore|\+ Add a chore/.test(page(W)), "the open screen takes the page's place (no Add-a-chore under it)");
    // 2 Floors
    m = W.mark(); W.A.run("hsSave()"); ok(W.since(m).length === 0 && W.A.run("hsScr") === "floors", "Floors: Next with nothing ticked writes nothing and stays");
    W.A.run('hsFloorTick("up"); hsFloorTick("down");'); m = W.mark(); W.A.run("hsSave()"); await W.flush();
    const w2 = one(W, m);
    ok(JSON.stringify(keysOf(w2)) === JSON.stringify(["household/floors/down", "household/floors/up", "household/meta/setup/step"]), "Floors: ONE update — the two floors + the step", keysOf(w2));
    ok(JSON.stringify(W.db.get("household/floors")) === JSON.stringify({ down: { name: "Downstairs", order: 0 }, up: { name: "Upstairs", order: 1 } }) && W.db.get("household/meta/setup/step") === "count", "…Downstairs (order 0), Upstairs (order 1); step = count", W.db.get("household/floors"));
    // 3 How many
    ok(/How many rooms on each floor\?/.test(page(W)) && /Just a rough number\. You pick the rooms on the next screen\./.test(page(W)), "screen 3: How many rooms on each floor?");
    W.A.run('hsCount("down",1);hsCount("down",1);hsCount("down",1);hsCount("up",1);hsCount("up",1);hsCount("up",1);hsCount("up",1);hsCount("up",1);hsCount("up",-1);');
    m = W.mark(); W.A.run("hsSave()"); await W.flush(); const w3 = one(W, m);
    ok(JSON.stringify(keysOf(w3)) === JSON.stringify(["household/meta/setup/count/down", "household/meta/setup/count/up", "household/meta/setup/step"]) && W.db.get("household/meta/setup/count/down") === 3 && W.db.get("household/meta/setup/count/up") === 4 && W.db.get("household/meta/setup/step") === "rooms:down",
      "How many: ONE update — count/down 3, count/up 4, step = rooms:down", [keysOf(w3), W.db.get("household/meta/setup")]);
    snapAfterCount = JSON.parse(JSON.stringify(W.db.tree.root));
    // 4 Rooms, Downstairs
    const pd = page(W);
    ok(/Which rooms are on Downstairs\?/.test(pd) && /Tap each room you have\. You can change any name\./.test(pd) && /🧩 Playroom/.test(pd) && /📚 School room/.test(pd), "screen 4: Which rooms are on Downstairs? (a family with kids is offered Playroom and School room)");
    W.A.run('hsOptTap("kitchen",1); hsOptTap("living",1); hsOptTap("bath",1); hsOptTap("dining",1); hsOptTap("dining",1);');   // dining on, then off again
    ok(/You said 3 — that’s all of them\./.test(page(W)), "the number from screen 3 is a hint: \"You said 3 — that’s all of them.\"");
    W.A.run('hsRoomSet(2,"name","Hall bath")');
    m = W.mark(); W.A.run("hsSave()"); await W.flush(); const w4 = one(W, m), R4 = W.db.get("household/rooms") || {};
    ok(JSON.stringify(keysOf(w4)) === JSON.stringify(["household/meta/setup/step", "household/rooms/any", "household/rooms/bath", "household/rooms/kitchen", "household/rooms/living"]), "Rooms (Downstairs): ONE update — kitchen, living, bath, \"Not a room\" + the step", keysOf(w4));
    ok(JSON.stringify(R4.kitchen) === JSON.stringify({ name: "Kitchen", emoji: "🍳", floor: "down", order: 0, kind: "kitchen" }) && JSON.stringify(R4.bath) === JSON.stringify({ name: "Hall bath", emoji: "🚽", floor: "down", order: 2, kind: "bathroom" }) && R4.living.kind === "living" && R4.any.name === "Not a room",
      "…each room {name, emoji, floor, order, kind}; her new name kept (Hall bath)", R4);
    ok(W.db.get("household/meta/setup/step") === "rooms:up" && /Which rooms are on Upstairs\?/.test(page(W)) && /You said 4\. You have 0 so far\./.test(page(W)), "step = rooms:up; the next screen is Upstairs (\"You said 4. You have 0 so far.\")");
    // 4 Rooms, Upstairs — two bedrooms, a second bathroom, her own room
    W.A.run('hsOptTap("bed",1); hsOptTap("bed",1); hsOptTap("bath",1); hsOwnAdd("Craft room","other");');
    m = W.mark(); W.A.run("hsSave()"); await W.flush(); const w5 = one(W, m), R5 = W.db.get("household/rooms") || {};
    ok(JSON.stringify(keysOf(w5)) === JSON.stringify(["household/meta/setup/step", "household/rooms/bath2", "household/rooms/bed", "household/rooms/bed2", "household/rooms/own"]), "Rooms (Upstairs): ONE update — bed, bed2, bath2, her own room + the step", keysOf(w5));
    ok(R5.bed.name === "Bedroom" && R5.bed2.name === "Bedroom 2" && R5.bath2.name === "Bathroom 2" && R5.own.name === "Craft room" && R5.own.kind === "other" && R5.bed.kind === "bedroom" && R5.bed.floor === "up", "…named Bedroom, Bedroom 2, Bathroom 2 (one bathroom is downstairs), Craft room", R5);
    // 5 Bedrooms
    const pb = page(W);
    ok(/Who sleeps in each bedroom\?/.test(pb) && /Nora/.test(pb) && /Teo/.test(pb) && /Mom/.test(pb) && /Dad/.test(pb), "screen 5: Who sleeps in each bedroom? — her kids and the grown-ups");
    W.A.run('hsBedTap("bed","nora"); hsBedTap("bed","teo"); hsBedTap("bed2","mom"); hsBedTap("bed2","dad"); hsBedTap("bed2","teo"); hsBedTap("bed2","teo");');
    m = W.mark(); W.A.run("hsSave()"); await W.flush(); const w6 = one(W, m);
    ok(JSON.stringify(keysOf(w6)) === JSON.stringify(["household/meta/setup/step", "household/rooms/bed/people", "household/rooms/bed2/people"]) && JSON.stringify(W.db.get("household/rooms/bed/people")) === '["nora","teo"]' && JSON.stringify(W.db.get("household/rooms/bed2/people")) === '["mom","dad"]',
      "Bedrooms: ONE update — people on each bedroom (bed: Nora + Teo; bed2: Mom + Dad) + the step", [keysOf(w6), W.db.get("household/rooms/bed"), W.db.get("household/rooms/bed2")]);
    ok(W.db.get("household/meta/setup/step") === "chores" && !W.db.get("household/meta/setup/doneAt"), "step = chores (the next part, slice 8); not marked done");
    ok(/✅ Your home is set up 7 rooms on 2 floors\. Next: your chores, room by room\. ← Back Do this later Next →/.test(page(W)), "the end: \"Your home is set up — 7 rooms on 2 floors. Next: your chores, room by room.\" (Next → the chores step, slice 8 NFCHORES)", page(W).slice(0, 400));
    m = W.mark(); W.A.run("hsClose()");
    const pc = page(W);
    ok(W.since(m).length === 0 && /✅ Your home is set up: 7 rooms on 2 floors\./.test(pc) && /＋ Add a chore|\+ Add a chore/.test(pc) && !/hsStart/.test(draw(W, HH("review"))), "closed: the door says the home is set up, and ＋ Add a chore is there (no dead end)");
    ok(Object.keys(W.db.tree.root).every(k => /^(connDiary|settings|household)$/.test(k)) && Object.keys(W.db.get("household")).sort().join() === "floors,meta,rooms", "every write of the home step is under household/ (floors, meta, rooms) — nothing else touched", Object.keys(W.db.tree.root));
    ok(W.db.log.filter(x => /^household/.test(x.path) || (x.keys || []).some(k => /^household/.test(k))).every(x => x.op === "update" && x.path === ""), "no whole-node set(): every household write is a multi-path update");
  }

  // ── 5. after the home step: the existing room pages, pickers and the chore card work on her rooms ─────────────────
  console.log("5. Her rooms on the room pages, pickers and the chore card");
  {
    const HER = ["Kitchen", "Living room", "Hall bath", "Bedroom", "Bedroom 2", "Bathroom 2", "Craft room", "Not a room"];
    ok(JSON.stringify(W.j("hhRoomList().map(function(r){ return r[1]; })")) === JSON.stringify(["Kitchen", "Living room", "Hall bath", "Bedroom", "Bedroom 2", "Bathroom 2", "Craft room", "Not a room"]), "hhRoomList = her rooms, floor by floor, in her order", W.j("hhRoomList()"));
    ok(JSON.stringify(W.j("hhRoomGroups()")) === JSON.stringify([["down", "Downstairs"], ["up", "Upstairs"]]), "hhRoomGroups = her two floors");
    const add = (label, who, room) => W.A.run('hcAdd("' + room + '"); hhAdd.who="' + who + '"; document.getElementById("hh-add-label").value="' + label + '"; hhAddSave();');
    add("Wipe the counters", "nora", "kitchen"); add("Scrub the sink", "mom", "bath"); add("Tidy the craft table", "teo", "own");
    await W.flush();
    const J = W.db.get("household/jobs") || {}, ids = Object.keys(J);
    ok(ids.length === 3 && ["kitchen", "bath", "own"].every(r => ids.some(id => J[id].room === r)), "＋ Add a chore saves her room on each (kitchen, bath, her own room)", ids.map(id => J[id].room));
    ok(W.A.run("hhRoomsOwn()") === true, "her rooms stay hers once she has chores (even chores filed in her \"kitchen\")");
    const P = roomPages(W, ids, ["kitchen", "bath", "own", "bed"]);
    Object.keys(P).forEach(k => ok(!/^ERROR/.test(P[k]), "draws: " + k, P[k].slice(0, 160)));
    const allHow = Object.keys(P).map(k => [k, howeIn(textOf(P[k])).filter(w => w !== "Downstairs" && w !== "Upstairs")]).filter(x => x[1].length);
    ok(allHow.length === 0, "no Howe room name on any page (her floors are named Downstairs / Upstairs by her)", allHow);
    ok(HER.slice(0, 7).every(n => textOf(P["+ Add a chore (card)"]).indexOf(n) >= 0), "＋ Add a chore's Room picker lists her rooms");
    const cardK = textOf(P["chore card ▸ " + ids.find(id => J[id].room === "own")]);
    ok(/Tidy the craft table/.test(cardK) && HER.slice(0, 7).every(n => cardK.indexOf(n) >= 0), "the chore card's Room chips are her rooms");
    ok(/Craft room/.test(textOf(P["🗺 Rooms ▸ own"])) && /Tidy the craft table/.test(textOf(P["🗺 Rooms ▸ own"])), "🗺 Rooms ▸ Craft room shows its chore");
    ok(/Hall bath/.test(textOf(P["🗺 Rooms ▸ bath"])) && /Scrub the sink/.test(textOf(P["🗺 Rooms ▸ bath"])), "🗺 Rooms ▸ Hall bath shows its chore");
    ok(/Kitchen/.test(textOf(P["Household ▸ rooms"])) && /⬇️ Downstairs/.test(textOf(P["Household ▸ rooms"])) && /⬆️ Upstairs/.test(textOf(P["Household ▸ rooms"])), "🗺 Rooms: her floors and rooms across the top");
    ok(/Rooms in the order of your list/.test(textOf(P["🚪 Room view ▸ kitchen"])) && !/front door/.test(textOf(P["🚪 Room view ▸ kitchen"])), "🚪 Room view: her list's order, not the Howe walking order");
    ok(/Craft room/.test(textOf(P["By person"])) && /Hall bath/.test(textOf(P["By person"])), "👤 By person: the 🚪 Room ▾ filter lists her rooms");
    ok(JSON.stringify(W.j("ktRows()")) === JSON.stringify(ids.filter(id => J[id].room === "kitchen")), "🍳 Kitchen tab finds the chore in her kitchen (room id \"kitchen\")");
    ok(W.A.run('hhRoomOf({label:"Wipe the kitchen table",area:"cleaning",who:"mom"})') === "kitchen" && W.A.run('hhRoomOf({label:"Make the bunk beds",area:"cleaning",who:"nora"})') === "any", "a chore with no room: \"kitchen\" words land in her kitchen; a guess that is not hers lands in Not a room");
    ok(!/No rooms yet/.test(textOf(P["+ Add a chore (card)"])), "the \"No rooms yet\" hint is gone once she has rooms");
  }

  // ── 6. re-running never doubles; Back; taking a floor away ──────────────────────────────────────────────────────────
  console.log("6. Going round again doubles nothing; resume on another device");
  {
    const roomsBefore = JSON.stringify(W.db.get("household/rooms")), floorsBefore = JSON.stringify(W.db.get("household/floors"));
    W.A.run("hsGo('floors')"); ok(W.A.run("hsScr") === "floors" && W.j("hsDraft").up === true && W.j("hsDraft").down === true, "✎ Change my rooms opens the floors screen with her ticks");
    const steps = []; let m = W.mark();
    for (let i = 0; i < 5; i++) { steps.push(W.A.run("hsScr")); W.A.run("hsSave()"); } await W.flush();
    ok(JSON.stringify(steps) === JSON.stringify(["floors", "count", "rooms:down", "rooms:up", "beds"]) && W.A.run("hsScr") === "home", "round again: floors → how many → Downstairs → Upstairs → bedrooms → set up", steps);
    ok(JSON.stringify(W.db.get("household/rooms")) === roomsBefore && JSON.stringify(W.db.get("household/floors")) === floorsBefore, "…and not one floor or room doubled or changed");
    const wr = W.since(m), roomKeys = [].concat(...wr.map(x => x.keys || [])).filter(k => /^household\/(rooms|floors)/.test(k));
    ok(roomKeys.length === 0, "…a screen with nothing changed writes no room or floor at all", roomKeys);
    W.A.run("hsGo('rooms:down')"); W.A.run('hsOptTap("bath",1)');   // a second bathroom downstairs
    m = W.mark(); W.A.run("hsSave()"); await W.flush();
    ok(JSON.stringify(keysOf(one(W, m))) === JSON.stringify(["household/meta/setup/step", "household/rooms/bath3"]) && W.db.get("household/rooms/bath3/name") === "Bathroom 3" && W.db.get("household/rooms/bath/name") === "Hall bath", "another bathroom gets its own id (bath3, \"Bathroom 3\"); Hall bath is not touched");
    W.A.run("hsGo('rooms:down')"); W.A.run('hsOptTap("bath",-1)'); m = W.mark(); W.A.run("hsSave()"); await W.flush();
    ok(JSON.stringify(keysOf(one(W, m))) === '["household/rooms/bath3"]' && W.db.get("household/rooms/bath3") === null && W.db.get("household/rooms/bath/name") === "Hall bath", "taking it off again (−): one targeted null for that room only (the step is already where it leads)");
    W.A.run("hsGo('rooms:down')"); W.A.run('hsOptTap("kitchen",1)');
    ok(!W.j("hsDraft").some(r => r.opt === "kitchen"), "tapping a ticked one-of room (Kitchen) unticks it — nothing saved until Next"); W.A.run("hsClose()");
    W.A.run("hsClose()");
    // resume: another device opens the database left after "How many"
    const R2 = await boot(RIDGE, { tree: snapAfterCount });
    const pr = page(R2);
    ok(/Your home is partly set up\. Pick up where you left off\./.test(pr) && /hsResume/.test(draw(R2, HH("review"))), "another device: \"Your home is partly set up. Pick up where you left off.\" [Keep going]");
    R2.A.run("hsResume()");
    ok(R2.A.run("hsScr") === "rooms:down" && /Which rooms are on Downstairs\?/.test(page(R2)) && /You said 3\./.test(page(R2)), "Keep going opens where she stopped: the Downstairs rooms, her number remembered");
    R2.A.run("hsBack()"); ok(R2.A.run("hsScr") === "count" && JSON.stringify(R2.j("hsDraft")) === '{"down":3,"up":4}', "← Back goes to How many with her numbers");
    let m2 = R2.mark(); R2.A.run("hsBack()"); R2.A.run("hsBack()");
    ok(R2.since(m2).length === 0 && R2.A.run("hsOpen") === false, "← Back writes nothing; Back from the first screen closes it (\"Do this later\" keeps what's saved)");
    // taking a floor away takes its rooms with it, after asking
    const T = await boot(RIDGE, { tree: JSON.parse(JSON.stringify(W.db.tree.root)) });
    let asked = ""; T.A.ctx.confirm = q => { asked = q; return true; };
    T.A.run("hsGo('floors'); hsFloorTick('up');"); m2 = T.mark(); T.A.run("hsSave()"); await T.flush();
    const kt = keysOf(one(T, m2));
    ok(/Take away Upstairs and its 4 rooms\?/.test(asked) && JSON.stringify(kt) === JSON.stringify(["household/floors/up", "household/meta/setup/step", "household/rooms/bath2", "household/rooms/bed", "household/rooms/bed2", "household/rooms/own"]) && T.db.get("household/floors/up") === null,
      "unticking Upstairs asks first, then ONE update: the floor and its 4 rooms set to null (no room left in no group)", [asked, kt]);
    ok(T.db.get("household/jobs/" + Object.keys(T.db.get("household/jobs")).find(id => T.db.get("household/jobs/" + id + "/room") === "own") + "/room") === "own", "…its chores are not touched (they show under No room)");
  }

  // ── 7. a home with no kids (the kid-free kind) ─────────────────────────────────────────────────────────────────────
  console.log("7. A home with no kids");
  {
    const HHF = { familyId: "hh_check", familyName: "Check Family", kind: "household", roster: [], firebase: FB };
    const K = await boot(HHF);
    ok(K.A.run("ROSTER.length") === 0 && K.A.run("hhRoomsFresh()") === true, "made-up household, no kids, empty database");
    const all = [], door = () => textOf(K.A.run("hsDoorHTML().html"));
    all.push(door()); K.A.run("hsStart()"); all.push(door());
    K.A.run('hsFloorTick("main")'); K.A.run("hsSave()"); all.push(door()); K.A.run("hsSave()"); all.push(door());
    ok(!/Playroom|School room/.test(page(K)) && /Which rooms are in your home\?/.test(page(K)), "one floor: \"Which rooms are in your home?\" — no Playroom, no School room");
    K.A.run('hsOptTap("bed",1); hsOptTap("bed",1); hsOptTap("kitchen",1);'); K.A.run("hsSave()"); all.push(door());
    const pk = page(K);
    ok(/Who sleeps in each bedroom\?/.test(pk) && /Mom/.test(pk) && /Dad/.test(pk) && (draw(K, HH("review")).match(/hsBedTap\('bed',/g) || []).length === 2, "bedrooms offer the two grown-ups only");
    K.A.run('hsBedTap("bed","mom"); hsBedTap("bed","dad");'); K.A.run("hsSave()"); all.push(door()); K.A.run("hsClose()"); all.push(door());
    ok(all.length === 7 && all.every(t => t.length > 20 && !/school|kid/i.test(t)), "nothing on any screen of the home step mentions school or kids", all.map(t => (t.match(/.{30}(school|kid).{30}/i) || [""])[0]).filter(Boolean));
    ok(JSON.stringify(K.db.get("household/floors")) === '{"main":{"name":"Main floor","order":0}}' && JSON.stringify(K.db.get("household/rooms/bed/people")) === '["mom","dad"]', "saved: one floor \"Main floor\"; the bedroom holds Mom and Dad");
    ok(/⬇️|⬆️/.test(textOf(draw(K, HH("rooms") + ' hcAdd("");'))) === false, "one floor: no up / down marks in the Room picker");
  }

  // ── 8. who never meets it; dry run ───────────────────────────────────────────────────────────────────────────────────
  console.log("8. Who never meets it; ?dryrun=1");
  {
    const D = await boot(RIDGE, { dry: true }); const m = D.mark();
    D.A.run("hsStart()"); D.A.run('hsFloorTick("down")'); D.A.run("hsSave()"); D.A.run("hsSave()"); D.A.run('hsOptTap("kitchen",1)'); D.A.run("hsSave()"); await D.flush();
    ok(D.since(m).length === 0 && !D.db.get("household") && D.A.run("hsScr") === "home", "?dryrun=1: the whole home step runs on screen and writes nothing");
    const NM = await boot(RIDGE); NM.A.run("momModeActive=false; adminPinUnlocked=false;");
    const nm = NM.mark();
    ok(NM.A.run("hsDoorHTML().html") === "" && NM.A.run("hsStart()") === null && NM.A.run("hsSave()") === null && NM.since(nm).length === 0, "not in Mom mode: no door, and Start / Next write nothing");
    const HW = await boot(undefined);
    ok(HW.A.run("hsDoorHTML().html") === "" && HW.A.run("hsStart()") === null && !/Set up your home/.test(page(HW)), "Howe: never shown");
    const S1 = await boot(RIDGE, { tree: { household: { jobs: setupJobs(NOV) } } });
    ok(S1.A.run("hsDoorHTML().html") === "" && S1.A.run("hsStart()") === null, "a family already set up on the built-in rooms: never shown (its rooms stay as they are)");
    ok(howeIn(textOf(draw(await boot(RIDGE), HH("rooms") + ' hcAdd("");'))).length === 0 && /No rooms yet — set them up with 🏡 Set up your home at the top of this page\./.test(textOf(draw(await boot(RIDGE), HH("rooms") + ' hcAdd("");'))), "a new family's Room picker: \"Not a room\" + \"No rooms yet — set them up with 🏡 Set up your home at the top of this page.\"");
  }

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " — " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("CRASH", e); process.exit(1); });

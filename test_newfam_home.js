/*
 * test_newfam_home.js — a new family's rooms start from HER (slice 3, NFROOMS in index.html) and the walkthrough's home step
 * (slice 7, NFHOME in house.js) — DESIGN_new_family_walkthrough_2026-11-24, Part 3 / Part 4. Her ask 2026-11-24: "do they have
 * upstairs? Do they have a downstairs? How many rooms are upstairs? How many rooms are downstairs? All the things that we did to
 * create mine".
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js: fake page, in-memory pretend database, no network)
 * as made-up families, and compares with "the app before": this file strips both slices out of today's index.html / house.js
 * (stripNF below) — or, to take "before" from a clean source instead, NFHOME_BEFORE_SRC=<an index.html> and
 * NFHOME_BEFORE_HOUSE=<a house.js> (e.g. `git show origin/main:index.html > /tmp/i.html`).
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
  s = s.split("\n").filter(l => l.indexOf("// NFHOME") < 0 && l.indexOf("/* NFHOME */") < 0).join("\n");   // the one-line hooks of slice 7
  return s;
}
function stripHouse(s) {
  if (s.indexOf("// NFHOME_START") >= 0) s = cutBlock(s, "// NFHOME_START", "// NFHOME_END");
  return s.split("\n").filter(l => l.indexOf("// NFHOME") < 0 && l.indexOf("/* NFHOME */") < 0).join("\n");
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "nfhome-"));
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
let BI = "", BH = "";
try { BI = process.env.NFHOME_BEFORE_SRC ? fs.readFileSync(process.env.NFHOME_BEFORE_SRC, "utf8") : stripIndex(SRC); } catch (e) { ok(false, "stripIndex runs", String(e)); }
try { BH = process.env.NFHOME_BEFORE_HOUSE ? fs.readFileSync(process.env.NFHOME_BEFORE_HOUSE, "utf8") : stripHouse(HSRC); } catch (e) { ok(false, "stripHouse runs", String(e)); }
ok(!!BI && !/NFROOMS|NFHOME|hhRoomsFresh|hhRoomGuessIn|hsDoorHTML/.test(BI), "the app before: no trace of either slice left in index.html");
ok(!!BH && !/NFHOME|hsDoorHTML|hsScreenHTML/.test(BH), "the app before: no trace of the home step left in house.js");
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
  (rooms || []).forEach(r => P["🗺 Rooms ▸ " + r] = draw(B, HH("rooms") + ' hhRmEditing=false; hhRmSel="' + r + '";'));
  (rooms || []).forEach(r => P["🚪 Room view ▸ " + r] = draw(B, HH("room") + ' hhOpenRoom="' + r + '";'));
  ids.forEach(id => P["chore card ▸ " + id] = draw(B, HH("rooms") + ' hhRmSel=""; hcOpen("' + id + '");'));
  B.A.run("hcId=''; hhRmSel='';");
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

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " — " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error("CRASH", e); process.exit(1); });

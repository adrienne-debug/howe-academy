/*
 * test_newfam_one_floor.js — 🏠 a home with ONE floor has no Down / Up / Ask (NF1FLOOR in index.html). Her words 2026-11-30:
 * "Yes, hide it". In a home that set up its own rooms with exactly one floor, the Household 📋 Review row draws no 🏠 floor button
 * and no floor picker, and a chore saved there from then on gets floor "" (the app's own "no floor", what every chore that is not
 * house work already carries) instead of the old guess "down" / "up" for a floor that home does not have.
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js: fake page, in-memory pretend database, no network)
 * as made-up families, and compares with "the app before": NF1FLOOR stripped out of today's index.html (stripIndex below), or, from
 * a clean source, NF1F_BEFORE_SRC=<an index.html> and NF1F_BEFORE_HOUSE=<a house.js>
 * (e.g. `git show origin/main:index.html > /tmp/i.html`). A strip that fails is a failed check, never a crash.
 *
 * The families (all made up):
 *   ONE    — Ridge (Nora, Teo), set up in the home step with "Just one floor" (id main)
 *   ONED   — Ridge again, whose one floor is "A main floor (downstairs)" (id down) — the one-floor home where the old guess was "real"
 *   NOKID  — a household with no kids, one floor
 *   TWO    — Ridge, set up with a downstairs and an upstairs
 *   HOWE   — Howe (no family file): the built-in layout, rooms saved and not, and even with only one floor saved
 *   OLD    — not Howe, chores from before 1 Dec 2026 (hhRoomsLegacy): the built-in layout; also with a Howe-copy room list cut to one floor
 *   node test_newfam_one_floor.js [-v]      (NF1F_INDEX / NF1F_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const INDEX = process.env.NF1F_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.NF1F_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 500) : "")); } };

// ── "the app before": NF1FLOOR taken out of today's index.html ───────────────────────────────────────────────────────────
function cutBlock(s, a, z) { const i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error("block not found: " + a); const e = s.indexOf("\n", j); return s.slice(0, i) + s.slice(e + 1); }
function swap(s, from, to) { if (s.indexOf(from) < 0) throw new Error("not found: " + from.slice(0, 70)); return s.split(from).join(to); }
function stripIndex(s) {
  s = cutBlock(s, "// NF1FLOOR_START", "// NF1FLOOR_END");
  s = swap(s, 'if(hhOneFloor()) return "";   // NF1FLOOR\n  ', "");
  s = swap(s, 'if(hhOneFloor()) return "";   /* NF1FLOOR */ ', "");   // _hhRoomFloor + the floor picker
  s = swap(s, '&&!hhOneFloor()?_hhBtn("hhPickToggle', '?_hhBtn("hhPickToggle');
  return s;
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "nf1f-"));
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
let BI = "", BH = "";
try { BI = process.env.NF1F_BEFORE_SRC ? fs.readFileSync(process.env.NF1F_BEFORE_SRC, "utf8") : stripIndex(SRC); } catch (e) { ok(false, "the app before: NF1FLOOR strips out of index.html", String(e)); }
try { BH = process.env.NF1F_BEFORE_HOUSE ? fs.readFileSync(process.env.NF1F_BEFORE_HOUSE, "utf8") : HSRC; } catch (e) { ok(false, "the app before: house.js reads", String(e)); }
ok(!!BI && !/NF1FLOOR|hhOneFloor/.test(BI), "the app before: no trace of NF1FLOOR left in index.html");
ok(/NF1FLOOR_START/.test(SRC) && /function hhOneFloor\(/.test(SRC), "the app now: NF1FLOOR is in index.html");
const INDEX_BEFORE = path.join(TMP, "index.html"), HOUSE_BEFORE = path.join(TMP, "house.js");
fs.writeFileSync(INDEX_BEFORE, BI || SRC); fs.writeFileSync(HOUSE_BEFORE, BH || HSRC);

// ── boot ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const RIDGE = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day", firebase: FB,
  roster: [{ id: "nora", name: "Nora", color: "#1e3a5f", badge: "#dbeafe", schoolAge: true }, { id: "teo", name: "Teo", color: "#c45e1a", badge: "#ffedd5", schoolAge: false }] };
const NOKIDF = { familyId: "hh_moss", familyName: "Moss Family", kind: "household", roster: [], firebase: FB };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00
const NOV = new Date(2026, 10, 10, 9, 0, 0).getTime(), DEC = new Date(2026, 11, 3, 9, 0, 0).getTime();
function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb(JSON.parse(JSON.stringify(o.tree || {})), clock, sched);
  const A = S.bootDevice({ name: "nf1f", dev: "dev_a", db, clock, sched, family, indexPath: o.before ? INDEX_BEFORE : INDEX, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000);
  A.momOn(); if (o.dry) A.run("_dryRun=function(){ return true; }");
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
const HH = v => MOM("house") + ' hhView="' + v + '"; hcId=""; hhPick=""; hhEditId="";';
const RENDER = 'renderMomsPlan(document.getElementById("content"))';
// the 📋 Review list with every person and every time-of-day fold open (it starts folded), one person at a time
const reviewAll = B => B.j("HH_WHO").map(w => draw(B, HH("review") + ' hhOpenWho="' + w + '"; hhOpenPerson=new Proxy({},{get:function(){ return true; }});')).join("\n") + (B.A.run("hhOpenPerson={}; hhOpenWho=''; ''") || "");
function draw(B, setup, expr) {
  const c = B.A.ctx.document.getElementById("content");
  try { c.innerHTML = ""; if (setup) B.A.run(setup); const r = B.A.run(expr || RENDER); return (typeof r === "string" && r.length > String(c.innerHTML).length) ? r : String(c.innerHTML); }
  catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); }
}
// The 🏠 floor button exactly as the Review row draws it (the same _hhBtn the row uses), and every one of them on a page
const floorBtn = (B, id) => B.A.run('(function(){ const j=hhJobs()["' + id + '"]; return _hhBtn("hhPickToggle(\'' + id + '\',\'floor\')",\'🏠 \'+(HH_FLOORS[j.floor]||"Ask"),false,"#2B7A78"); })()');
const floorBtns = h => (String(h).match(/hhPickToggle\('[^']+','floor'\)/g) || []).length;
const FLOOR_WORDS = /🏠 (Down|Up|Ask|Both)\b/;
// Every chore screen: the Review list (and each row with its floor picker forced open), the chore card, ✎ Edit, ＋ Add a chore,
// the other Household views. Chore ids come from the tree, so two boots draw the same chores.
function screens(B, ids) {
  const P = {};
  P["Household ▸ review"] = reviewAll(B);
  ["rooms", "person", "room", "area", "week", "today"].forEach(v => P["Household ▸ " + v] = draw(B, HH(v) + ' hhRmSel=""; hhRmEditing=false; hhOpenRoom=""; hhOpenWho="mom";'));
  ids.forEach(id => {
    P["Review row ▸ " + id] = draw(B, HH("review"), 'hhRowHTML("' + id + '",hhJobs()["' + id + '"])');
    P["Review row, floor picker open ▸ " + id] = draw(B, HH("review") + ' hhPick="' + id + '|floor";', 'hhRowHTML("' + id + '",hhJobs()["' + id + '"])');
    P["Review row, room picker open ▸ " + id] = draw(B, HH("review") + ' hhPick="' + id + '|room";', 'hhPickHTML("' + id + '","room")');
    P["chore card ▸ " + id] = draw(B, HH("rooms") + ' hhRmSel=""; hcOpen("' + id + '");');
    P["✎ Edit ▸ " + id] = draw(B, HH("review") + ' hhEditId="' + id + '";', 'hhEditHTML("' + id + '")');
  });
  P["＋ Add a chore (card)"] = draw(B, HH("rooms") + ' hcAdd("");');
  B.A.run('hcId=""; hhPick=""; hhEditId=""; hhRmSel="";');
  return P;
}
// a chore added by hand, the way the ＋ Add a chore card saves it; returns {id, job, writes}
async function addByHand(B, label, who, room) {
  const m = B.mark(), before = Object.keys(B.j("hhJobs()"));
  B.A.run('hcAdd("' + room + '"); hhAdd.who="' + who + '"; hhAdd.room="' + room + '"; document.getElementById("hh-add-label").value=' + JSON.stringify(label) + '; hhAddSave(); hcId="";');
  await B.flush();
  const id = Object.keys(B.j("hhJobs()")).find(k => before.indexOf(k) < 0) || "";
  return { id, job: B.j("hhJobs()")[id] || null, writes: B.since(m) };
}
const strip = (o, k) => { const c = JSON.parse(JSON.stringify(o || {})); (k || []).forEach(x => delete c[x]); return c; };

// ── made-up homes ───────────────────────────────────────────────────────────────────────────────────────────────────────
const homeRooms = floors => {
  const f1 = floors[0], f2 = floors[1] || floors[0];
  return { any: { name: "Not a room", emoji: "📦", floor: "", order: 0 }, kitchen: { name: "Kitchen", emoji: "🍳", floor: f1, order: 0, kind: "kitchen" },
    living: { name: "Living room", emoji: "🛋", floor: f1, order: 1, kind: "living" }, bath: { name: "Bathroom", emoji: "🚽", floor: f1, order: 2, kind: "bath" },
    bed: { name: "Bedroom", emoji: "🛏", floor: f2, order: 0, kind: "bed", people: ["nora"] } };
};
const FL = { main: { name: "Main floor", order: 0 }, down: { name: "Downstairs", order: 0 }, up: { name: "Upstairs", order: 1 } };
// chores already saved (December, in her rooms) — one with the old guess "down" on the floor
const herJobs = () => ({
  j_counter: { label: "Wipe the kitchen counters", who: "mom", slot: "", cad: "daily", area: "cleaning", room: "kitchen", floor: "down", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "ct" }, source: "Household tab", order: 0, ts: DEC },
  j_bed: { label: "Make your bed", who: "mom", slot: "", cad: "daily", area: "pickup", room: "bed", floor: "up", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "bd" }, source: "Household tab", order: 1, ts: DEC },
  j_vit: { label: "Vitamins", who: "mom", slot: "", cad: "daily", area: "health", floor: "", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "vt" }, source: "Household tab", order: 2, ts: DEC }
});
const setupRec = { v: 1, step: "chores", startedAt: DEC, by: "dev_x" };
const homeTree = (floorIds, jobs) => { const F = {}; floorIds.forEach(id => F[id] = FL[id]); return { household: { floors: F, rooms: homeRooms(floorIds), meta: { setup: setupRec }, jobs: jobs || herJobs() } }; };
// the old layout: chores made before 1 Dec, built-in rooms
const oldJobs = ts => ({
  j_counter: { label: "Wipe the kitchen counters", who: "mom", slot: "", cad: "daily", area: "cleaning", floor: "down", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "ct" }, source: "Household tab", order: 0, ts },
  j_stairs: { label: "Vacuum the steps", who: "mom", slot: "", cad: "wk:6", area: "cleaning", room: "stairs", floor: "up", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "st" }, source: "Household tab", order: 1, ts },
  j_vit: { label: "Vitamins", who: "mom", slot: "", cad: "daily", area: "health", floor: "", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "vt" }, source: "Household tab", order: 2, ts }
});
const howeCopyRooms = () => ({ living: { name: "Living room", emoji: "🛋", floor: "down", order: 0 }, kitchen: { name: "Kitchen + dining", emoji: "🍳", floor: "down", order: 1 }, stairs: { name: "Stairs", emoji: "🪜", floor: "down", order: 2 }, any: { name: "Not a room", emoji: "📦", floor: "", order: 3 } });

// One family, now vs before: every chore screen byte-identical, and a chore added by hand saved identically.
async function sameAsBefore(name, family, tree, adds) {
  const now = await boot(family, { tree }), was = await boot(family, { tree, before: true });
  ok(now.A.run("hhOneFloor()") === false, name + ": not a one-floor home (hhOneFloor false)");
  const ids = Object.keys(tree.household.jobs);
  const P = screens(now, ids), Q = screens(was, ids);
  const diff = Object.keys(Q).filter(k => P[k] !== Q[k]);
  ok(diff.length === 0, name + ": every chore screen byte-identical to before (" + Object.keys(Q).length + " drawn: Review list + each row, floor / room picker, chore card, ✎ Edit, ＋ Add)", diff);
  ok(Object.keys(P).every(k => !/^ERROR/.test(P[k])), name + ": every screen drew", Object.keys(P).filter(k => /^ERROR/.test(P[k])).map(k => k + ": " + P[k]));
  ok(floorBtns(P["Household ▸ review"]) >= 1 && floorBtns(P["Household ▸ review"]) === floorBtns(Q["Household ▸ review"]), name + ": the Review list still draws its 🏠 floor buttons (" + floorBtns(P["Household ▸ review"]) + ")");
  for (const a of adds) {
    const x = await addByHand(now, a[0], a[1], a[2]), y = await addByHand(was, a[0], a[1], a[2]);
    ok(!!x.job && JSON.stringify(x.job) === JSON.stringify(y.job) && x.job.floor === a[3], name + ": \"" + a[0] + "\" added by hand → floor \"" + a[3] + "\", the saved chore identical to before", [x.job && x.job.floor, y.job && y.job.floor, x.id, y.id]);
    ok(JSON.stringify(x.writes) === JSON.stringify(y.writes), name + ": …and the same write as before", [x.writes, y.writes]);
  }
  return { now, was };
}

(async () => {
  console.log("test_newfam_one_floor.js — a one-floor home has no Down / Up / Ask");

  // ── 0. the facts this rests on ────────────────────────────────────────────────────────────────────────────────────────
  console.log("0. A chore's floor is read by the Review row's 🏠 button and its picker only");
  {
    const readers = (SRC.match(/[A-Za-z_\]]\.floor\b/g) || []).length;
    const choreReads = SRC.split("\n").filter(l => /\b(job|j)\.floor\b/.test(l)).length;
    ok(choreReads === 2 && /fl=HH_FLOORS\[job\.floor\]\|\|"Ask"/.test(SRC) && /cur=j\.floor\|\|"ask"/.test(SRC), "index.html reads a chore's floor in two places: the Review row's 🏠 label and the floor picker's current choice", choreReads);
    ok(!/\b(job|j)\.floor\b/.test(HSRC.replace(/floor:j\.floor\|\|""/, "")), "house.js never reads a chore's floor (only _hhRotFree copies it onto a free day)");
    ok(readers > 0, "sanity: the scan found .floor reads at all", readers);
  }

  // ── 1. ONE: Just one floor (id main) ─────────────────────────────────────────────────────────────────────────────────
  console.log("1. ONE: a home set up with \"Just one floor\" sees no Down / Up / Ask");
  const tree1 = homeTree(["main"]);
  {
    const now = await boot(RIDGE, { tree: tree1 }), was = await boot(RIDGE, { tree: tree1, before: true });
    ok(now.A.run("HA_IS_HOWE") === false && now.A.run("hhRoomsOwn()") === true && JSON.stringify(now.j("hhRoomGroups()")) === JSON.stringify([["main", "Main floor"]]), "made-up Ridge: rooms her own, one floor saved (Main floor)");
    ok(now.A.run("hhOneFloor()") === true, "hhOneFloor() is true");
    const ids = Object.keys(tree1.household.jobs), P = screens(now, ids), Q = screens(was, ids);
    ok(Object.keys(P).every(k => !/^ERROR/.test(P[k])), "every chore screen drew", Object.keys(P).filter(k => /^ERROR/.test(P[k])));
    ok(floorBtns(Q["Household ▸ review"]) === 2 && FLOOR_WORDS.test(textOf(Q["Household ▸ review"])), "before: the Review list drew a 🏠 Down / Up button on her two house-work chores (the test can see it)", floorBtns(Q["Household ▸ review"]));
    ok(floorBtns(P["Household ▸ review"]) === 0 && !FLOOR_WORDS.test(textOf(P["Household ▸ review"])), "now: the Review list draws no 🏠 floor button and no Down / Up / Ask", textOf(P["Household ▸ review"]).match(FLOOR_WORDS));
    const anyFloor = Object.keys(P).filter(k => floorBtns(P[k]) || FLOOR_WORDS.test(textOf(P[k])));
    ok(anyFloor.length === 0, "now: no chore screen draws a floor button or a Down / Up / Ask (" + Object.keys(P).length + " drawn)", anyFloor);
    // each row: exactly the before row with the floor button taken out — nothing else on the row moves
    ids.forEach(id => {
      const btn = floorBtn(was, id), row0 = Q["Review row ▸ " + id], row1 = P["Review row ▸ " + id];
      const job = tree1.household.jobs[id], house = job.area === "cleaning" || job.area === "pickup";
      ok(house ? (row0.indexOf(btn) >= 0 && row0.split(btn).join("") === row1) : row0 === row1, "Review row " + id + ": byte-identical to before " + (house ? "except the 🏠 " + (job.floor === "up" ? "Up" : "Down") + " button, which is gone" : "(not house work: it never had one)"));
      const pk0 = Q["Review row, floor picker open ▸ " + id], pk1 = P["Review row, floor picker open ▸ " + id];
      ok(!/hhPickSet\('[^']+','floor'/.test(pk1) && (!house || /hhPickSet\('[^']+','floor'/.test(pk0)), "Review row " + id + ": the floor picker draws nothing even when left open" + (house ? " (before: Down / Up / Ask / Both)" : ""));
      ok(P["Review row, room picker open ▸ " + id] === Q["Review row, room picker open ▸ " + id], "Review row " + id + ": its Room picker byte-identical to before");
      ok(P["chore card ▸ " + id] === Q["chore card ▸ " + id] && P["✎ Edit ▸ " + id] === Q["✎ Edit ▸ " + id], "chore " + id + ": chore card and ✎ Edit byte-identical to before (they never drew a floor)");
    });
    ok(P["＋ Add a chore (card)"] === Q["＋ Add a chore (card)"], "＋ Add a chore card byte-identical to before (it never drew a floor)");
    const reviewBare = Q["Household ▸ review"].split(floorBtn(was, "j_counter")).join("").split(floorBtn(was, "j_bed")).join("");
    ok(reviewBare === P["Household ▸ review"], "the whole Review page = before minus its two 🏠 buttons, byte for byte");
    // nothing about a chore's room
    const ro = B => ids.map(id => B.A.run('hhRoomOf(hhJobs()["' + id + '"])')).join(",");
    ok(ro(now) === ro(was) && ro(now) === "kitchen,bed,any", "every chore keeps its room (" + ro(now) + ")", [ro(now), ro(was)]);
    ok(["Household ▸ rooms", "Household ▸ room", "Household ▸ person"].every(k => P[k] === Q[k]), "🗺 Rooms, 🚪 Room view, 👤 By person byte-identical to before");
    // the two chores already saved with the old guess are not rewritten
    ok(now.db.get("household/jobs/j_counter/floor") === "down" && now.db.get("household/jobs/j_bed/floor") === "up", "chores already saved keep their stored floor (nothing rewritten)");
    ok(!now.db.log.some(w => /^household\/jobs/.test(w.path) || (w.keys || []).some(k => /^household\/jobs/.test(k))), "no write to any chore from opening and drawing every screen", now.db.log.filter(w => /household/.test(w.path + (w.keys || []).join())).map(w => [w.op, w.path, w.keys]));

    // a chore added by hand: in the kitchen, in the bedroom, in no room
    for (const a of [["Sweep the kitchen floor", "mom", "kitchen", "down"], ["Change the sheets", "mom", "bed", "up"], ["Dust the shelves", "nora", "living", "ask"], ["Scrub the toilet", "mom", "bath", "ask"]]) {
      const x = await addByHand(now, a[0], a[1], a[2]), y = await addByHand(was, a[0], a[1], a[2]);
      ok(!!y.job && y.job.floor === a[3], "before: \"" + a[0] + "\" in " + a[2] + " was saved with floor \"" + a[3] + "\" (the wart)", y.job && y.job.floor);
      ok(!!x.job && x.job.floor === "", "now: \"" + a[0] + "\" added by hand in " + a[2] + " → floor \"\" (no floor), never one this home does not have", x.job && x.job.floor);
      ok(!!x.job && JSON.stringify(strip(x.job, ["floor"])) === JSON.stringify(strip(y.job, ["floor"])) && x.id === y.id, "…everything else on the saved chore identical to before — room \"" + (x.job && x.job.room) + "\", who, area, how often", [x.job, y.job]);
      const w = x.writes.filter(z => /household/.test(z.path + (z.keys || []).join()));
      ok(w.length === 1 && w[0].op === "set" && w[0].path === "household/jobs/" + x.id && w[0].whole === false, "…ONE targeted write: household/jobs/<its id> (never a whole-node set)", w.map(z => [z.op, z.path, z.whole]));
      ok(now.db.get("household/jobs/" + x.id + "/floor") === "" && now.db.get("household/jobs/" + x.id + "/room") === a[2], "…in the pretend database: floor \"\", room " + a[2]);
    }
    const P2 = reviewAll(now);
    ok(floorBtns(P2) === 0 && !FLOOR_WORDS.test(textOf(P2)), "after four chores by hand, the Review list still shows no floor anywhere");
    // the floor guess and the room's floor, read directly
    ok(now.A.run('hhGuessFloor("Wipe the kitchen counters","kitchen")') === "" && now.A.run('_hhRoomFloor("kitchen")') === "" && was.A.run('hhGuessFloor("Wipe the kitchen counters","kitchen")') === "down", "hhGuessFloor / _hhRoomFloor give \"\" here (before: \"down\")");
  }

  // ── 2. Bring in + Up for Grabs (the other places a chore is saved with a guessed floor) ───────────────────────────────
  console.log("2. ONE: 📥 Bring in and ＋ Up for Grabs save no floor either");
  {
    const tree = JSON.parse(JSON.stringify(tree1)); tree.config = { routines: { chores: { nora: [{ label: "Wipe the kitchen table", pts: 5, cad: "daily" }, { label: "Put your PJs away", pts: 2, cad: "daily" }] } } };
    const now = await boot(RIDGE, { tree }), was = await boot(RIDGE, { tree, before: true });
    let m = now.mark(); const n1 = now.A.run("hhImport()"); await now.flush(); const w1 = now.since(m);
    const m0 = was.mark(); const n0 = was.A.run("hhImport()"); await was.flush();
    const J1 = now.j("hhJobs()"), J0 = was.j("hhJobs()"), brought = Object.keys(J1).filter(id => !tree.household.jobs[id]);
    ok(n1 === n0 && n1 >= 1 && brought.length === n1, "📥 Bring in brought the same rows as before (" + n1 + ")", [n1, n0]);
    const t1 = brought.find(id => /table/i.test(J1[id].label));
    ok(!!t1 && J0[t1] && J0[t1].floor === "down" && J1[t1].floor === "", "📥 Bring in: \"Wipe the kitchen table\" → floor \"\" (before: \"down\")", t1 && [J1[t1].floor, J0[t1] && J0[t1].floor]);
    ok(brought.every(id => JSON.stringify(strip(J1[id], ["floor"])) === JSON.stringify(strip(J0[id], ["floor"]))), "📥 Bring in: every brought row identical to before but its floor");
    ok(w1.filter(z => /household/.test(z.path + (z.keys || []).join())).every(z => z.op === "update" && z.path === "" && z.keys.every(k => /^household\/(jobs|meta)\//.test(k))), "📥 Bring in: one multi-path update under household/, as before", w1.map(z => [z.op, z.path]));
    ok(now.db.get("household/jobs/j_counter/floor") === "down", "📥 Bring in leaves the chores already saved alone");
    // ＋ Up for Grabs (its own boot: Up for Grabs on, which needs the Household switch on too)
    const tg = JSON.parse(JSON.stringify(tree1)); tg.household.meta.grabs = { on: true }; tg.household.meta.takeover = true;
    const g = await boot(RIDGE, { tree: tg }), gw = await boot(RIDGE, { tree: tg, before: true });
    ok(g.A.run("hgOn()") === true && gw.A.run("hgOn()") === true, "Up for Grabs is on for this boot (the grab save really runs)");
    const ADDG = 'hcAdd("kitchen"); hhAdd.who="grab"; hhAdd.room="kitchen"; hhAdd.area="cleaning"; document.getElementById("hh-add-label").value="Clean out the fridge"; hgAddSave(); hcId="";';
    m = g.mark(); g.A.run(ADDG); await g.flush(); const wg = g.since(m).filter(z => /household/.test(z.path + (z.keys || []).join()));
    gw.A.run(ADDG); await gw.flush();
    const g1 = Object.entries(g.j("hhJobs()")).find(e => e[1].label === "Clean out the fridge"), g0 = Object.entries(gw.j("hhJobs()")).find(e => e[1].label === "Clean out the fridge");
    ok(!!g1 && !!g0 && g0[1].floor === "down" && g1[1].floor === "" && g1[1].room === "kitchen", "＋ Up for Grabs in the kitchen → floor \"\" (before: \"down\"), room kitchen", [g1 && g1[1].floor, g0 && g0[1].floor]);
    ok(!!g1 && !!g0 && JSON.stringify(strip(g1[1], ["floor"])) === JSON.stringify(strip(g0[1], ["floor"])), "＋ Up for Grabs: everything else on the saved chore identical to before");
    ok(!!g1 && wg.length >= 1 && wg.every(z => z.whole === false) && wg.some(z => z.path === "household/jobs/" + g1[0] || (z.keys || []).indexOf("household/jobs/" + g1[0]) >= 0), "＋ Up for Grabs: a targeted write to household/jobs/<its id>, never a whole-node set", wg.map(z => [z.op, z.path, z.keys]));
  }

  // ── 3. ONED: the one floor is "A main floor (downstairs)" (id down) ──────────────────────────────────────────────────
  console.log("3. ONED: a one-floor home whose floor is called Downstairs");
  {
    const tree = homeTree(["down"]);
    const now = await boot(RIDGE, { tree }), was = await boot(RIDGE, { tree, before: true });
    ok(now.A.run("hhOneFloor()") === true && JSON.stringify(now.j("hhRoomGroups()")) === JSON.stringify([["down", "Downstairs"]]), "one floor saved (down): hhOneFloor() is true");
    ok(floorBtns(reviewAll(was)) === 2 && floorBtns(reviewAll(now)) === 0, "Review: before 2 floor buttons, now none");
    const x = await addByHand(now, "Change the sheets", "mom", "bed"), y = await addByHand(was, "Change the sheets", "mom", "bed");
    ok(y.job && y.job.floor === "down" && x.job && x.job.floor === "" && x.job.room === "bed", "\"Change the sheets\" in the bedroom → floor \"\" (before: \"down\", read off the room's floor)", [x.job && x.job.floor, y.job && y.job.floor]);
    const pc = screens(now, ["j_counter"]), qc = screens(was, ["j_counter"]);
    ok(pc["Review row, room picker open ▸ j_counter"] === qc["Review row, room picker open ▸ j_counter"] && pc["chore card ▸ j_counter"] === qc["chore card ▸ j_counter"], "its room pickers are as before (their ⬇️ marks are the room's floor, not the chore's)");
  }

  // ── 4. NOKID: a household with no kids, one floor ─────────────────────────────────────────────────────────────────────
  console.log("4. NOKID: a no-kid one-floor home");
  {
    const tree = homeTree(["main"]); tree.household.rooms.bed.people = ["mom", "dad"];
    const now = await boot(NOKIDF, { tree }), was = await boot(NOKIDF, { tree, before: true });
    ok(now.A.run("ROSTER.length") === 0 && now.A.run("hhOneFloor()") === true, "made-up Moss household: no kids, one floor, hhOneFloor() true");
    const P = reviewAll(now), Q = reviewAll(was);
    ok(!/^ERROR/.test(P) && floorBtns(Q) === 2 && floorBtns(P) === 0 && !FLOOR_WORDS.test(textOf(P)), "Review: before 2 floor buttons, now none, no Down / Up / Ask", [floorBtns(Q), floorBtns(P)]);
    const x = await addByHand(now, "Wipe the stove", "dad", "kitchen"), y = await addByHand(was, "Wipe the stove", "dad", "kitchen");
    ok(y.job && y.job.floor === "down" && x.job && x.job.floor === "" && JSON.stringify(strip(x.job, ["floor"])) === JSON.stringify(strip(y.job, ["floor"])), "Dad's \"Wipe the stove\" in the kitchen → floor \"\" (before: \"down\"), all else identical", [x.job, y.job]);
  }

  // ── 5. TWO: a set-up home with two floors — identical ────────────────────────────────────────────────────────────────
  console.log("5. TWO: a set-up home with a downstairs and an upstairs is unchanged");
  {
    const tree = homeTree(["down", "up"]);
    const r = await sameAsBefore("TWO", RIDGE, tree, [["Sweep the kitchen floor", "mom", "kitchen", "down"], ["Change the sheets", "mom", "bed", "up"], ["Scrub the toilet", "nora", "bath", "down"]]);
    ok(r.now.A.run("hhRoomsOwn()") === true && r.now.j("hhRoomGroups()").length === 2, "TWO: rooms her own, two floors saved");
    // three floors too
    const tree3 = homeTree(["down", "up"]); tree3.household.floors.base = { name: "Basement", order: 2 };
    const t3 = await boot(RIDGE, { tree: tree3 });
    ok(t3.A.run("hhOneFloor()") === false && floorBtns(reviewAll(t3)) === 2, "three floors saved: hhOneFloor false, the floor buttons stay");
    // her own rooms, every floor taken away (🚪 Edit rooms ▸ Remove the group): no floor saved is not "one floor" — nothing changes
    const t0 = homeTree(["down", "up"]); delete t0.household.floors;
    const z0 = await boot(RIDGE, { tree: t0 }), zw = await boot(RIDGE, { tree: t0, before: true });
    ok(z0.A.run("hhRoomsOwn()") === true && z0.j("hhRoomGroups()").length === 0 && z0.A.run("hhOneFloor()") === false, "her own rooms with no floor saved at all: hhOneFloor false");
    ok(z0.A.run('householdData.floors={}; hhOneFloor()') === false, "…and with an empty floors list: false (only exactly one floor counts)");
    ok(floorBtns(reviewAll(z0)) === 2 && reviewAll(z0) === reviewAll(zw), "…the Review list as before, its floor buttons stay");
  }

  // ── 6. HOWE: the built-in two-floor layout — identical ───────────────────────────────────────────────────────────────
  console.log("6. HOWE: unchanged, rooms saved or not — even with one floor saved");
  {
    await sameAsBefore("HOWE (built-in rooms)", undefined, { household: { jobs: oldJobs(NOV) } }, [["Sweep the kitchen floor", "mom", "kitchen", "down"], ["Vacuum the steps", "mom", "stairs", "up"], ["Scrub the toilet", "mom", "bathup", "up"]]);
    const howeOneFloor = { household: { jobs: oldJobs(DEC), rooms: howeCopyRooms(), floors: { down: FL.down } } };
    const r = await sameAsBefore("HOWE (rooms saved, one floor left)", undefined, howeOneFloor, [["Sweep the kitchen floor", "mom", "kitchen", "down"]]);
    ok(r.now.A.run("HA_IS_HOWE") === true && r.now.j("hhRoomGroups()").length === 1, "HOWE: one floor saved and still Howe (the floor buttons stay)");
  }

  // ── 7. OLD: a home on the old layout — identical ─────────────────────────────────────────────────────────────────────
  console.log("7. OLD: a home on the built-in layout (chores from before 1 Dec) is unchanged");
  {
    const r = await sameAsBefore("OLD", RIDGE, { household: { jobs: oldJobs(NOV) } }, [["Sweep the kitchen floor", "mom", "kitchen", "down"], ["Make your bed", "nora", "boys", "up"]]);
    ok(r.now.A.run("hhRoomsLegacy()") === true && r.now.A.run("hhRoomsOwn()") === false, "OLD: on the built-in layout (hhRoomsLegacy)");
    const oneCopy = { household: { jobs: oldJobs(NOV), rooms: howeCopyRooms(), floors: { down: FL.down } } };
    const r2 = await sameAsBefore("OLD (Howe-copy rooms, one floor left)", RIDGE, oneCopy, [["Sweep the kitchen floor", "mom", "kitchen", "down"]]);
    ok(r2.now.A.run("hhRoomsOwn()") === false && r2.now.j("hhRoomGroups()").length === 1, "OLD with one floor saved, but built-in rooms: not her own, the floor buttons stay");
    // a new family with nothing set up yet (no floors saved): unchanged
    await sameAsBefore("FRESH (no floors saved yet)", RIDGE, { household: { jobs: { j_new: { label: "Wipe the kitchen counters", who: "mom", slot: "", cad: "daily", area: "cleaning", room: "any", floor: "down", status: "active", verdict: "", note: "", src: { kind: "momChore", id: "ct" }, source: "Household tab", order: 0, ts: DEC } } } }, [["Sweep the kitchen floor", "mom", "any", "down"]]);
  }

  // ── 8. dry run ────────────────────────────────────────────────────────────────────────────────────────────────────────
  console.log("8. ?dryrun=1 writes nothing");
  {
    const D = await boot(RIDGE, { tree: tree1, dry: true }); const m = D.mark();
    const x = await addByHand(D, "Sweep the kitchen floor", "mom", "kitchen");
    reviewAll(D); await D.flush();
    ok(D.since(m).length === 0, "?dryrun=1: a chore added by hand in a one-floor home writes nothing", D.since(m).map(w => [w.op, w.path]));
    ok(!!x.job && x.job.floor === "" && !D.db.get("household/jobs/" + x.id), "?dryrun=1: …it shows on this screen with no floor, and is not in the database");
  }

  console.log("\n" + (fail ? "✗" : "✓") + " test_newfam_one_floor.js — " + pass + " passed, " + fail + " failed");
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("✗ crashed: " + (e && e.stack || e)); process.exit(1); });

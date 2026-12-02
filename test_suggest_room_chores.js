/*
 * test_suggest_room_chores.js — ＋ Suggest chores for this room (SGROOM in house.js; her "Yes, own piece" 2026-11-30). A Mom-only
 * button on a room's page in 🗺 Rooms opens the walkthrough's room screen (NFCHORES) for that one room: suggestions start UNTICKED,
 * a starter already on the room's page is shown as "already here" (sgSame), a room with no kind gets one from the built-in ids or its
 * name or ONE "What kind of room is this?" line, and Add writes one update of household/jobs/wt_<room>_… rows — never the
 * walkthrough's own record (household/meta/setup), never a list, never a retire.
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js; house_world.js's guarded db) as made-up families and
 * compares with "the app before" — this piece taken out of today's files by stripHouse / stripIndex below, or from a clean source:
 * SGROOM_BEFORE_SRC=<an index.html> and SGROOM_BEFORE_HOUSE=<a house.js> (origin/main until this is merged; after that, the first
 * parent of its merge).
 *
 *   OAK    — an established kid family on the built-in rooms (chores from before Dec 2026), a long table, Take over off
 *   PINE   — Howe-style: familyId "howe" (Howe's code paths, built-in rooms) with made-up kids and grades, a long table, Take over on,
 *            the plan in preview
 *   HOWE   — Howe's own code defaults (no family file: the default roster, which has no grades) with the same made-up table
 *   MAPLE  — a family that finished the walkthrough: its own rooms (one floor), a bedroom with two kids, a "Craft room" of kind Other
 *   ROWAN  — a household with no kids (Robin), its own rooms, finished;   BIRCH — a family in the middle of the walkthrough
 *   node test_suggest_room_chores.js [-v]     (SGROOM_INDEX / SGROOM_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const { guarded } = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = process.env.SGROOM_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.SGROOM_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 600) : "")); } };
const say = s => { if (VERBOSE) console.log("    · " + s); };

// ── "the app before": the block and its three hooks taken out ─────────────────────────────────────────────────────────────
function cutBlock(s, a, z) { const i = s.indexOf(a), j = s.indexOf(z); if (i < 0 || j < 0) throw new Error("block not found: " + a); const e = s.indexOf("\n", j); return s.slice(0, i) + s.slice(e + 1); }
function swap(s, a, b) { if (s.split(a).length !== 2) throw new Error("not found once: " + a.slice(0, 70)); return s.split(a).join(b); }
function stripHouse(s) {
  s = cutBlock(s, "// SGROOM_START", "// SGROOM_END");
  s = swap(s, 'function wcEnter(room,k0){ const J=hhJobs(), R=householdData.rooms||{}, key=k0||wcKey(room), L=wcLoad(room), out=[], seen={}, W=wcDays(room,[]), back=wcRoomPassed(room);   /* SGROOM: k0 = the kind ＋ Suggest found */   // NFREMEMBER',
    'function wcEnter(room){ const J=hhJobs(), R=householdData.rooms||{}, key=wcKey(room), L=wcLoad(room), out=[], seen={}, W=wcDays(room,[]), back=wcRoomPassed(room);   // NFREMEMBER');
  s = swap(s, 'function hsDoorHTML(){ if(typeof sgDoorHTML==="function"){ const g=sgDoorHTML(); if(g) return g; }   /* SGROOM: ＋ Suggest chores, open */\n  if(!hsOn()) return', 'function hsDoorHTML(){ if(!hsOn()) return');
  return s;
}
function stripIndex(s) {
  s = swap(s, "// ⇢ house.js: SGROOM\n", "");
  return swap(s, `'+ Add a chore',true,'#2B7A78')+(typeof sgBtnHTML==="function"?sgBtnHTML():"")+'</div>';   /* SGROOM: ＋ Suggest chores for this room, on a room's page */   // 🪶 HOUSESLIM`, `'+ Add a chore',true,'#2B7A78')+'</div>';   // 🪶 HOUSESLIM`);
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "sgroom-"));
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
let BI = "", BH = "";
try { BI = process.env.SGROOM_BEFORE_SRC ? fs.readFileSync(process.env.SGROOM_BEFORE_SRC, "utf8") : stripIndex(SRC); } catch (e) { ok(false, "stripIndex runs", String(e)); }
try { BH = process.env.SGROOM_BEFORE_HOUSE ? fs.readFileSync(process.env.SGROOM_BEFORE_HOUSE, "utf8") : stripHouse(HSRC); } catch (e) { ok(false, "stripHouse runs", String(e)); }
ok(!!BI && !!BH && !/SGROOM|sgBtnHTML|sgDoorHTML/.test(BI + BH) && /NFCHORES_START/.test(BH), "the app before: the walkthrough there, no trace of this piece");
const INDEX_BEFORE = path.join(TMP, "index.html"), HOUSE_BEFORE = path.join(TMP, "house.js");
fs.writeFileSync(INDEX_BEFORE, BI || SRC); fs.writeFileSync(HOUSE_BEFORE, BH || HSRC);

// ── families ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const kid = (id, name, grade, color) => Object.assign({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK" }, grade ? { grade } : {});
const OAK = { familyId: "oak", familyName: "Oak Family", windowText: "School day", firebase: FB, roster: [kid("cal", "Cal", "7", "#1e3a5f"), kid("dot", "Dot", "4", "#c45e1a"), kid("eli", "Eli", "1", "#15803d")] };
const PINE = { familyId: "howe", familyName: "Pine Family", windowText: "School day", firebase: FB, roster: [kid("tess", "Tess", "8", "#1e3a5f"), kid("max", "Max", "5", "#c45e1a"), kid("ivy", "Ivy", "2", "#5b3a8c"), kid("bo", "Bo", "PreK", "#0f766e")] };
const MAPLE = { familyId: "maple", familyName: "Maple Family", windowText: "School day", firebase: FB, roster: [kid("wren", "Wren", "6", "#1e3a5f"), kid("oli", "Oli", "2", "#c45e1a")] };
const ROWAN = { familyId: "rowan", familyName: "Rowan Home", kind: "household", roster: [], adults: { mom: "Robin" }, firebase: FB };
const BIRCH = { familyId: "birch", familyName: "Birch Family", windowText: "School day", firebase: FB, roster: [kid("jo", "Jo", "3", "#1e3a5f")] };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00
const OCT = new Date(2026, 9, 5, 9, 0, 0).getTime(), DEC = new Date(2026, 11, 2, 9, 0, 0).getTime();
const job = (label, who, room, cad, o) => Object.assign({ label, who, room, cad: cad || "daily", slot: (who === "mom" || who === "dad") ? "" : "chores", pts: (who === "mom" || who === "dad") ? 0 : 5, area: "cleaning", src: (who === "mom" || who === "dad") ? { kind: who === "dad" ? "dadChore" : "momChore" } : { kind: "new" }, source: "Household tab", status: "active", verdict: "", note: "", order: 0, ts: OCT, level: 1, minutes: 10 }, o || {});
// a long-running family's table, in its own words (made up: the wordings a family writes for itself, not the starters')
function longTable(k) {   // k = [oldest, middle, young, youngest] kid ids
  const T = {}; let n = 0; const add = (l, w, r, c, o) => { const j = job(l, w, r, c, o); if (j.src.kind !== "new") j.src.id = "lt" + n; T["lt" + (n++)] = j; };
  add("Unload dishwasher", k[0], "kitchen"); add("Load the dishwasher", k[1], "kitchen"); add("Wipe counters", k[1], "kitchen"); add("Sweep kitchen", k[2], "kitchen"); add("Take out trash", k[0], "kitchen", "wk:1");
  add("Clean out the fridge", "mom", "kitchen", "28d"); add("Wipe down the microwave", k[0], "kitchen", "wk:3"); add("Clear dishes from table", k[3], "kitchen"); add("Plan the meals", "mom", "kitchen", "wk:6");
  add("Vacuum living room", k[0], "living", "wk:2"); add("Pick up toys", k[3], "living"); add("Fold blankets", k[2], "living"); add("Dust shelves", k[1], "living", "wk:4"); add("Water plants", k[2], "living", "wk:1,4");
  add("Shoes in the bin", k[3], "entry"); add("Hang up backpacks", k[2], "entry"); add("Sweep front hallway", k[1], "entry", "wk:5");
  add("Clean downstairs toilet", k[0], "bathdown", "wk:2"); add("Wipe sink", k[1], "bathdown", "wk:4"); add("Hang towels", k[3], "bathdown"); add("Restock toilet paper", "mom", "bathdown", "wk:0");
  add("Tidy school shelves", k[1], "school"); add("Pencils in cups", k[3], "school"); add("Wipe school table", k[2], "school");
  add("Make bed", k[0], "boys"); add("Make bed ", k[1], "boys"); add("Pick up bedroom floor", k[1], "boys"); add("Laundry to hamper", k[0], "boys"); add("Vacuum boys room", k[0], "boys", "wk:6");
  add("Make bed", k[2], "lj"); add("Make bed  ", k[3], "lj"); add("Toys in bins", k[3], "lj"); add("Put away clean clothes", k[2], "lj", "wk:5");
  add("Pick up playroom", k[2], "playroom"); add("Puzzles back in boxes", k[3], "playroom");
  add("Make our bed", "mom", "ours"); add("Wash sheets", "mom", "ours", "2w"); add("Clean master shower", "dad", "ours", "wk:5");
  add("Wipe upstairs sink and mirror", k[0], "bathup", "wk:3"); add("Scrub tub", k[0], "bathup", "wk:6"); add("Empty upstairs trash", k[1], "bathup", "wk:1");
  add("Vacuum stairs", k[0], "stairs", "wk:5"); add("Wipe banister", k[2], "stairs", "wk:2");
  return T;
}
function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = guarded(S.makeDb(JSON.parse(JSON.stringify(o.tree || {})), clock, sched));
  const A = S.bootDevice({ name: "sg", dev: "dev_a", db, clock, sched, family, indexPath: o.before ? INDEX_BEFORE : INDEX, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000); A.momOn(); if (o.dry) A.run("_dryRun=function(){ return true; }");
  await sched.run(clock.now + 3000);
  vm.runInContext(fs.readFileSync(o.before ? HOUSE_BEFORE : HOUSE, "utf8"), A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  await sched.run(clock.now + 3000);
  const B = { A, db, clock, sched, flush: ms => sched.run(clock.now + (ms || 1500)), j: e => JSON.parse(A.run("JSON.stringify(" + e + ")")) };
  B.mark = () => db.log.length; B.since = m => db.log.slice(m);
  return B;
}
const textOf = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const MOMV = v => 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="' + v + '";';
function draw(B, setup, expr) { const c = B.A.ctx.document.getElementById("content");
  try { c.innerHTML = ""; B.A.run(setup); B.A.run(expr || 'renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); } catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); } }
const roomPage = (B, room) => draw(B, MOMV("house") + ' hhView="rooms"; hhRmEditing=false; hhRmSel="' + room + '"; hcId="";');
const screen = B => textOf(draw(B, MOMV("house") + ' hhView="rooms";'));
const BTN = "＋ Suggest chores for this room";
const wl = ws => ws.map(w => w.op + " " + (w.path || "") + (w.keys ? " " + w.keys.slice().sort().join(",") : ""));
const draft = B => B.j("(wcDraft||[]).map(function(r){ return {id:r.id,label:r.label,who:r.who,cad:r.cad,on:r.on,pts:r.pts}; })");
const here = B => B.j("sgHere");

// ── trees ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
const OAKT = { household: { jobs: longTable(["cal", "dot", "eli", "eli"]) } };
const PINET = { household: { jobs: longTable(["tess", "max", "ivy", "bo"]), meta: { takeover: OCT, engine: { mode: "preview", on: "2026-11-17" } } } };
const HOWET = { household: { jobs: longTable(["lincoln", "ellis", "lucy", "julian"]), meta: { takeover: OCT } } };
const ownRooms = (people) => ({ kitchen: { name: "Kitchen", emoji: "🍳", floor: "main", order: 0, kind: "kitchen" }, bath: { name: "Bathroom", emoji: "🚽", floor: "main", order: 1, kind: "bathroom" },
  bed: Object.assign({ name: "Kids' room", emoji: "🛏", floor: "main", order: 2, kind: "bedroom" }, people ? { people } : {}), owncraft: { name: "Craft room", emoji: "✂️", floor: "main", order: 3, kind: "other" }, ownden: { name: "The den", emoji: "📺", floor: "main", order: 4, kind: "other" } });
const SETUP = { v: 1, step: "done", startedAt: DEC, doneAt: DEC, passed: { kitchen: true, bath: true, bed: true } };
const MAPLET = { household: { rooms: ownRooms(["wren", "oli"]), floors: { main: { name: "Main floor", order: 0 } }, meta: { setup: SETUP, takeover: DEC },
  jobs: { wt_kitchen_unload_the_dishwasher: job("Unload the dishwasher", "wren", "kitchen", "daily", { ts: DEC, source: "walkthrough 2026-12-02", pts: 15 }), mk1: job("Wipe the counters", "oli", "kitchen", "daily", { ts: DEC }), mb1: job("Clean the toilet", "wren", "bath", "wk:3", { ts: DEC }) } } };
const ROWANT = { household: { rooms: { kitchen: ownRooms().kitchen, bath: ownRooms().bath }, floors: { main: { name: "Main floor", order: 0 } }, meta: { setup: SETUP }, jobs: { rk1: job("Wipe the counters", "mom", "kitchen", "daily", { ts: DEC, src: { kind: "momChore", id: "rk1" } }) } } };
const BIRCHT = { household: { rooms: { kitchen: ownRooms().kitchen }, floors: { main: { name: "Main floor", order: 0 } }, meta: { setup: { v: 1, step: "chores", startedAt: DEC } }, jobs: { bk1: job("Sweep the floor", "jo", "kitchen", "daily", { ts: DEC }) } } };

(async () => {
  // ═══ 1. The button: Mom, a room's own page, beside + Add a chore ═══════════════════════════════════════════════════════
  const O = await boot(OAK, { tree: OAKT }), OB = await boot(OAK, { tree: OAKT, before: true });
  {
    const p = roomPage(O, "kitchen");
    ok(/\+ Add a chore<\/button> <button onclick="sgOpen\('kitchen'\)"/.test(p) && textOf(p).indexOf(BTN) >= 0, "an established family on the built-in rooms: the button sits beside + Add a chore on the Kitchen page");
    ok(textOf(roomPage(O, "")).indexOf(BTN) < 0, "not on 🏠 Whole house");
    ok(textOf(draw(O, MOMV("house") + ' hhView="rooms"; hhRmSel="kitchen"; hhRmEditing=true;')).indexOf(BTN) < 0, "not while 🚪 Edit rooms is open");
    ok(O.A.run('hhRmEditing=false; hhRmSel="kitchen"; sgBtnHTML()') !== "" && O.A.run('hhRmSel="any"; sgBtnHTML()') === "" && O.A.run('hhRmSel="__none"; sgBtnHTML()') === "", "not on \"Not a room\" or ❔ No room");
    ok(textOf(draw(O, MOMV("house") + ' hhView="review"; hhRmSel="kitchen";')).indexOf(BTN) < 0, "only in 🗺 Rooms (not on 📋 Review)");
    O.A.run("momModeActive=false; adminPinUnlocked=false;"); const np = roomPage(O, "kitchen"); O.A.run("sgOpen('kitchen')");
    ok(textOf(np).indexOf(BTN) < 0 && O.A.run("sgRoom") === "", "Mom mode off: no button, and sgOpen does nothing");
    OB.A.run("momModeActive=false; adminPinUnlocked=false;");
    ok(roomPage(OB, "kitchen") === np, "Mom mode off: the room page is byte-identical to before");
    O.A.run("haMomOn()");
  }
  // ═══ 2. Byte-identical with the button not tapped: only the button differs (Mom), everything else the same ═══════════════
  async function same(name, fam, tree, rooms) {
    const A = await boot(fam, { tree }), B = await boot(fam, { tree, before: true }); let bad = [];
    const views = [["house", "rooms", ""], ["house", "review", ""], ["house", "person", ""], ["plan", "rooms", ""]].concat(rooms.map(r => ["house", "rooms", r]));
    views.forEach(v => { const s = MOMV(v[0]) + ' hhView="' + v[1] + '"; hhRmEditing=false; hhRmSel="' + v[2] + '"; hcId="";'; const a = draw(A, s), b = draw(B, s), btn = A.A.run("sgBtnHTML()");
      if ((btn ? a.split(btn).join("") : a) !== b || !!(v[0] === "house" && v[1] === "rooms" && v[2]) !== !!btn) bad.push(v.join("/")); });
    const dd = draw(A, MOMV("plan"), 'renderDadsDay(document.getElementById("content"))') === draw(B, MOMV("plan"), 'renderDadsDay(document.getElementById("content"))');
    ok(!bad.length && dd, name + ": every page checked is byte-identical to before but the button itself (room pages only); Dad's Day byte-identical", bad);
    return { A, B };
  }
  await same("OAK", OAK, OAKT, ["kitchen", "bathdown", "lj", "stairs"]);
  const P2 = await same("PINE (Howe-style)", PINE, PINET, ["kitchen", "living", "boys", "bathup"]);
  await same("MAPLE (finished)", MAPLE, MAPLET, ["kitchen", "bed", "owncraft"]);
  await same("ROWAN (household)", ROWAN, ROWANT, ["kitchen"]);
  {
    const Bi = await boot(BIRCH, { tree: BIRCHT }), Bb = await boot(BIRCH, { tree: BIRCHT, before: true });
    const a = roomPage(Bi, "kitchen"), b = roomPage(Bb, "kitchen"); Bi.A.run("sgOpen('kitchen')");
    ok(a === b && textOf(a).indexOf(BTN) < 0 && Bi.A.run("sgRoom") === "" && Bi.A.run("sgSave()") === null, "a family in the middle of the walkthrough: no button, the page byte-identical, sgOpen / Add do nothing (the walkthrough is hers)");
  }
  // ═══ 3. The screen: everything unticked, nothing written on open, the duplicates "already here" ══════════════════════════
  {
    let m = O.mark(); O.A.run("sgOpen('kitchen')"); await O.flush(); const t = screen(O), d = draft(O), h = here(O);
    ok(O.since(m).length === 0 && /Suggested chores/.test(t) && /Kitchen \+ dining/.test(t), "OAK Kitchen: the screen opens and nothing is written", wl(O.since(m)));
    const sh = draw(O, MOMV("house") + ' hhView="rooms";'), boxes = (sh.match(/aria-label="Tick"[^>]*>☐/g) || []).length;
    ok(d.length > 0 && d.every(r => r.on === false) && boxes === d.length && !/aria-label="Tick"[^>]*>☑/.test(sh), "every suggestion starts unticked (" + d.length + " empty boxes, none ticked)", [boxes, d.length]);
    ok(/Nothing is added unless you tick it/.test(t) && /Tick a chore to add it/.test(t) && !/Add \d+ chore/.test(t), "it says so, and the Add button waits for a tick");
    const labels = d.map(r => r.label);
    ok(["Unload the dishwasher", "Sweep the kitchen floor", "Take the kitchen trash out", "Wipe the table and counters after dinner", "Clear the table after dinner"].every(l => labels.indexOf(l) < 0), "starters the room already has (Unload dishwasher, Sweep kitchen, Take out trash, Wipe counters, Clear dishes from table) are not offered", labels);
    ok(JSON.stringify(h.map(x => x.as).sort()) === JSON.stringify(["Clear dishes from table", "Sweep kitchen", "Take out trash", "Unload dishwasher", "Wipe counters"]) && /Already in this room \(5\)/.test(t), "they show under \"Already in this room (5)\", each with her own words", h);
    ok(labels.indexOf("Set the table for dinner") >= 0 && labels.indexOf("Mop the kitchen floor") >= 0 && labels.indexOf("Wipe the stove top") >= 0, "the rest are offered (Set the table, Wipe the stove top, Mop the kitchen floor …)", labels);
    say("OAK kitchen offered: " + d.map(r => r.label + " → " + r.who + " " + r.cad).join(" · "));
    ok(d.every(r => r.who === "cal" || r.who === "dot" || r.who === "eli") && d.find(r => r.label === "Mop the kitchen floor").who === "cal", "who by grade: the 6th–8th starter (Mop) goes to Cal, 7th grade; every line to a kid");
    // nothing ticked → Add writes nothing
    m = O.mark(); O.A.run("sgSave()"); await O.flush();
    ok(O.since(m).length === 0 && O.A.run("sgRoom") === "", "Add with nothing ticked writes nothing and closes");
    // tick two, change one's stars, Add → ONE update
    O.A.run("sgOpen('kitchen')"); const d2 = draft(O), iS = d2.findIndex(r => r.label === "Set the table for dinner"), iM = d2.findIndex(r => r.label === "Mop the kitchen floor");
    O.A.run("wcTick(" + iS + "); wcTick(" + iM + "); wcOpenLine(" + iM + "); wcStars(" + iM + ",5);");
    ok(/Add 2 chores/.test(screen(O)), "two ticked: the button reads \"Add 2 chores\"");
    m = O.mark(); const u = O.j("sgSave()"); await O.flush(); const w = O.since(m);
    const keys = w.length === 1 && w[0].op === "update" && w[0].path === "" ? w[0].keys.slice().sort() : [];
    ok(JSON.stringify(keys) === JSON.stringify(["household/jobs/wt_kitchen_mop_the_kitchen_floor", "household/jobs/wt_kitchen_set_the_table_for_dinner"]), "Add: ONE update, the two ticked rows, nothing else (no setup, no list)", wl(w));
    const mop = O.db.get("household/jobs/wt_kitchen_mop_the_kitchen_floor") || {};
    ok(mop.who === "cal" && mop.room === "kitchen" && mop.slot === "chores" && mop.pts === 30 && mop.level === 1 && mop.status === "active" && /^suggested 2026-12-08$/.test(mop.source) && mop.src && mop.src.kind === "new" && /^wk:/.test(mop.cad) && mop.from === "2026-12-08" && mop.floor === "down",
      "the row is shaped as the walkthrough's (who, room, slot chores, ⭐ 25+5, level 1, source \"suggested <date>\", from today)", mop);
    // a second visit: the two now show as already here, nothing offered twice
    O.A.run("sgOpen('kitchen')"); const d3 = draft(O), h3 = here(O);
    ok(d3.every(r => r.label !== "Mop the kitchen floor" && r.label !== "Set the table for dinner") && h3.some(x => x.label === "Mop the kitchen floor") && h3.length === 7, "a second visit: the two added are under \"Already in this room\", not offered again", h3);
    m = O.mark(); O.A.run("var _i=wcDraft.findIndex(function(r){ return r.label==='Wipe the stove top'; }); wcTick(_i);"); O.j("sgSave()"); await O.flush();
    ok(O.since(m).length === 1 && O.since(m)[0].keys.length === 1 && Object.keys(O.db.get("household/jobs")).filter(k => /^wt_kitchen_/.test(k)).length === 3, "and a third adds only its one row (fixed ids: nothing doubled)");
    // ← Back writes nothing
    O.A.run("sgOpen('bathdown')"); m = O.mark(); O.A.run("wcTick(0); sgClose()"); await O.flush();
    ok(O.since(m).length === 0 && O.A.run("sgRoom") === "", "a tick then ← Back writes nothing");
  }
  // ═══ 4. Room kinds: the built-in rooms, a name, or one question ═══════════════════════════════════════════════════
  {
    const K = O.j("hhRoomList().map(function(r){ return r[0]+'='+sgKindOf(r[0]); })");
    ok(JSON.stringify(K) === JSON.stringify(["living=living", "entry=entry", "bathdown=bathroom", "kitchen=kitchen", "school=school", "boys=bedroom", "lj=bedroom", "playroom=playroom", "ours=bedroom", "bathup=bathroom", "stairs=stairs", "any="]), "the built-in rooms' kinds (Howe's ids)", K);
    const PAIRS = [["Unload the dishwasher", "Unload dishwasher", 1], ["Sweep the kitchen floor", "Sweep kitchen", 1], ["Take the kitchen trash out", "Take out trash", 1], ["Clear the table after dinner", "Clear dishes from table", 1],
      ["Wipe the sink and faucet", "Wipe upstairs sink and mirror", 1], ["Clean the bathtub or shower walls", "Scrub tub", 1], ["Wipe the stair rail", "Wipe banister", 1], ["Hang up coats and bags", "Hang up backpacks", 1], ["Empty the bathroom wastebasket", "Empty upstairs trash", 1],
      ["Clear the table after dinner", "Set the table", 0], ["Make your bed", "Put clean sheets on your bed", 0], ["Mop the kitchen floor", "Sweep kitchen", 0], ["Wipe the stove top", "Wipe down the microwave", 0], ["Dust the dresser and nightstand", "Dust shelves", 0], ["Put games and books away", "Pick up toys", 0]];
    const pg = O.j("(function(P){ return P.map(function(p){ return sgSame(p[0],p[1],'kitchen')?1:0; }); })(" + JSON.stringify(PAIRS) + ")");
    ok(PAIRS.every((p, i) => pg[i] === p[2]), "the match rule: " + PAIRS.filter(p => p[2]).length + " same jobs in other words caught, " + PAIRS.filter(p => !p[2]).length + " different jobs kept apart", PAIRS.filter((p, i) => pg[i] !== p[2]).map(p => p[0] + " / " + p[1]));
    const NAMES = { "Downstairs bathroom": "bathroom", "Upstairs bathroom": "bathroom", "Guest bath": "bathroom", "Powder room": "bathroom", "Master bedroom": "bedroom", "Kids' room": "bedroom", "Sam's room": "bedroom", "Nursery": "bedroom",
      "Family room": "living", "The den": "living", "Kitchen + dining": "kitchen", "Pantry": "kitchen", "Dining room": "dining", "Upstairs hallway": "entry", "Front hall": "entry", "Stairs + upstairs hallway": "stairs", "Staircase": "stairs",
      "Back porch": "porch", "Patio": "porch", "Garage": "garage", "Homeschool room": "school", "Study": "office", "Utility room": "laundry", "Mud room": "mudroom", "Basement": "", "Sunroom": "", "Craft room": "" };
    const got = O.j("(function(N){ var o={}; Object.keys(N).forEach(function(k){ o[k]=sgKindByName(k); }); return o; })(" + JSON.stringify(NAMES) + ")");
    ok(JSON.stringify(got) === JSON.stringify(NAMES), "a room's kind from its name, " + Object.keys(NAMES).length + " typical names (Basement, Sunroom, Craft room → the question)", Object.keys(NAMES).filter(k => got[k] !== NAMES[k]).map(k => k + "→" + got[k]));
    const M = await boot(MAPLE, { tree: MAPLET });
    ok(M.A.run("sgKindOf('owncraft')") === "" && M.A.run("sgKindOf('ownden')") === "living" && M.A.run("sgKindOf('bath')") === "bathroom", "her own rooms: kind saved (Bathroom) · from the name (\"The den\" → living) · cannot tell (\"Craft room\")");
    let m = M.mark(); M.A.run("sgOpen('owncraft')"); await M.flush(); const t = screen(M);
    ok(/What kind of room is this\?/.test(t) && draft(M).length === 0 && M.since(m).length === 0, "Craft room: one line asks \"What kind of room is this?\", nothing written");
    m = M.mark(); M.A.run("sgKind('owncraft','office')"); await M.flush(); const w = M.since(m);
    ok(w.length === 1 && JSON.stringify(w[0].keys) === '["household/rooms/owncraft/kind"]' && M.db.get("household/rooms/owncraft/kind") === "office" && M.db.get("household/rooms/owncraft/name") === "Craft room", "her pick is saved on that room: ONE path, household/rooms/owncraft/kind", wl(w));
    ok(draft(M).map(r => r.label).indexOf("Dust the desk and shelves") >= 0 && draft(M).every(r => !r.on), "and the office suggestions follow, unticked");
    M.A.run("sgClose()"); m = M.mark(); M.A.run("sgOpen('ownden'); sgClose();"); await M.flush();
    ok(M.since(m).length === 0 && M.db.get("household/rooms/ownden/kind") === "other", "a kind found from the name is never written unasked");
    // a built-in room that is not saved: ✎ the kind → a pick is for this visit only (no room record made)
    m = O.mark(); O.A.run("sgOpen('school'); sgKindAgain();"); const t2 = screen(O); O.A.run("sgKind('school','office')"); await O.flush();
    ok(/What kind of room is this\?/.test(t2) && O.since(m).length === 0 && !O.db.get("household/rooms") && O.A.run("hhRoomsStored()") === false, "a built-in room not saved: ✎ → the pick is kept for the visit, nothing written (no room record made)");
    O.A.run("sgClose()");
    // bedroom lines for the kids who sleep there, by grade
    M.A.run("sgOpen('bed')"); const bd = draft(M);
    ok(bd.filter(r => r.label === "Make your bed").map(r => r.who).sort().join() === "oli,wren" && bd.filter(r => r.label === "Put clean sheets on your bed").map(r => r.who).join() === "wren", "a bedroom: the \"each\" lines for each kid who sleeps there, by grade (clean sheets: 6th grade only)", bd.map(r => r.label + ">" + r.who));
    M.A.run("sgClose()");
    // MAPLE: the walkthrough's own row is already here; her own toilet chore too
    M.A.run("sgOpen('kitchen')"); const mk = here(M); M.A.run("sgClose(); sgOpen('bath')"); const mb = here(M); M.A.run("sgClose()");
    ok(mk.some(x => x.label === "Unload the dishwasher" && !x.as) && mk.some(x => x.as === "Wipe the counters") && mb.some(x => x.as === "Clean the toilet"), "a finished family: walkthrough rows and her own chores are both \"already here\"", [mk, mb]);
  }
  // ═══ 5. The walkthrough's own state is never touched ═════════════════════════════════════════════════════════════
  {
    const M = await boot(MAPLE, { tree: MAPLET }); const s0 = JSON.stringify(M.db.get("household/meta"));
    M.A.run("sgOpen('kitchen'); wcTick(0); wcTick(1);"); const m = M.mark(); M.A.run("sgSave()"); await M.flush(); const w = M.since(m);
    ok(w.length === 1 && w[0].keys.every(k => /^household\/jobs\/wt_kitchen_/.test(k)) && JSON.stringify(M.db.get("household/meta")) === s0, "a finished family: Add writes only household/jobs — household/meta (setup, step, passed, doneAt, takeover) unchanged", wl(w));
    ok(M.db.get("household/jobs/wt_kitchen_unload_the_dishwasher/status") === "active" && M.db.get("household/jobs/mk1/status") === "active", "nothing she has is retired or changed");
    ok(M.A.run("hsOn()") === false && !/Set up chores|Keep going|Almost done/.test(screen(M)), "the walkthrough stays finished (no door comes back)");
  }
  // ═══ 6. Howe-style (PINE): Take over on → a ticked kid chore is on that kid's list at once; the plan in preview moves nothing ═══
  {
    const P = P2.A; let m = P.mark();
    ok(P.A.run("hhTakeoverOn()") === true && P.A.run("hhEngineMode()") === "preview", "PINE: Take over on, the plan in preview");
    P.A.run("sgOpen('living')"); const d = draft(P), i = d.findIndex(r => r.label === "Straighten the couch cushions and blankets"); const who = d[i] && d[i].who;
    P.A.run("wcTick(" + i + ")"); P.A.run("sgSave()"); await P.flush(); const w = P.since(m);
    ok(!!who && P.j("(rtStepsFor('chores','" + who + "',true)||[]).map(function(s){ return s.label; })").indexOf("Straighten the couch cushions and blankets") >= 0, "the ticked kid chore is on " + who + "'s Chores list at once (Take over: the table is the list)");
    ok(w.length === 1 && !w.some(x => (x.keys || [x.path]).some(k => /^houseDay|^household\/meta|^config|^momChores|^dadChores/.test(k))), "and nothing else is written: no houseDay, no list, no meta", wl(w));
    // counts per room for the report (Howe-style: built-in rooms, a long table in the family's own words)
    const C = {}; for (const r of ["kitchen", "living", "entry", "bathdown", "school", "boys", "lj", "playroom", "ours", "bathup", "stairs"]) { P.A.run("sgClose(); sgOpen('" + r + "')"); C[r] = draft(P).length + " offered / " + here(P).length + " already here"; } P.A.run("sgClose()");
    say("PINE per room: " + JSON.stringify(C));
    const tot = Object.values(C).reduce((a, s) => a + (+s.split(" ")[0]), 0);
    ok(tot > 0 && tot <= 70, "PINE: " + tot + " suggestions over 11 rooms, every one unticked", C);
  }
  // ═══ 7. Howe's own defaults (no grades in the default roster), a household, dry run ═══════════════════════════════════
  {
    const H = await boot(undefined, { tree: HOWET });
    H.A.run("sgOpen('kitchen')"); const d = draft(H), t = screen(H);
    ok(H.A.run("HA_IS_HOWE") === true && d.every(r => !r.on && (r.who === "mom")) && /grade on the Family page/.test(t), "Howe's default roster has no grades: kitchen lines go to Mom, unticked, and the screen says to add the grades", d.map(r => r.label + ">" + r.who));
    ok(d.every(r => ["Wipe the table and counters after dinner", "Wipe the stove top", "Mop the kitchen floor"].indexOf(r.label) < 0), "the starters that are one of Howe's Mom-list jobs (\"nomom\") are never offered to her");
    const C = {}; for (const r of ["kitchen", "living", "entry", "bathdown", "school", "boys", "lj", "playroom", "ours", "bathup", "stairs"]) { H.A.run("sgClose(); sgOpen('" + r + "')"); C[r] = draft(H).length + "/" + here(H).length; } H.A.run("sgClose()");
    say("HOWE (no grades) per room offered/already: " + JSON.stringify(C));
    const R = await boot(ROWAN, { tree: ROWANT }); R.A.run("sgOpen('kitchen')"); const rd = draft(R);
    ok(rd.length > 0 && rd.every(r => r.who === "mom" && !r.on) && here(R).some(x => x.as === "Wipe the counters") && /Robin/.test(screen(R)), "a household: every line is Robin's, unticked; her own chore is \"already here\"");
    R.A.run("sgClose()");
    const D = await boot(OAK, { tree: OAKT, dry: true }); D.A.run("sgOpen('kitchen'); wcTick(0); wcTick(1);"); const m = D.mark(); D.A.run("sgSave()"); await D.flush();
    ok(D.since(m).length === 0, "?dryrun=1: Add writes nothing");
  }
  // ═══ 8. Hub pins (2026-12-02): a retired look-alike, the floor on the written row, a row gone live elsewhere ═══════════
  {
    // (a) a look-alike chore that is RETIRED is not "already here": the starter is offered (unticked)
    const QT = JSON.parse(JSON.stringify(OAKT)); QT.household.jobs.lt0.status = "retired";   // "Unload dishwasher", retired
    const Q = await boot(OAK, { tree: QT });
    Q.A.run("sgOpen('kitchen')"); const qd = draft(Q), qh = here(Q), ud = qd.find(r => r.label === "Unload the dishwasher");
    ok(!!ud && ud.on === false && !qh.some(x => x.label === "Unload the dishwasher" || x.as === "Unload dishwasher") && qh.length === 4 && /Already in this room \(4\)/.test(screen(Q)),
      "a look-alike chore that is retired (\"Unload dishwasher\") does not count: \"Unload the dishwasher\" is offered, unticked, not under \"Already in this room\"", { ud, qh });
    // (c) a drafted row that goes live on another device between opening the screen and Add is not rewritten, nor counted
    const MOP = "household/jobs/wt_kitchen_mop_the_kitchen_floor";
    const other = job("Mop the kitchen floor", "dot", "kitchen", "wk:2", { ts: DEC, source: "walkthrough 2026-12-08", pts: 20, minutes: 25 });
    Q.db.api("dev_b").ref(MOP).set(other); await Q.flush();
    const seen = Q.j("(hhJobs()['wt_kitchen_mop_the_kitchen_floor']||{}).status||''"), qd2 = draft(Q);
    const iM = qd2.findIndex(r => r.label === "Mop the kitchen floor"), iS = qd2.findIndex(r => r.label === "Set the table for dinner");
    Q.A.run("var _sgT=[]; mwToast=function(s){ _sgT.push(String(s)); }; wcTick(" + iM + "); wcTick(" + iS + ");");
    let m = Q.mark(); const u = Q.j("sgSave()"); await Q.flush(); const w = Q.since(m), T = Q.j("_sgT");
    ok(seen === "active" && iM >= 0 && iS >= 0 && w.length === 1 && JSON.stringify(w[0].keys) === '["household/jobs/wt_kitchen_set_the_table_for_dinner"]' && JSON.stringify(Object.keys(u || {})) === '["household/jobs/wt_kitchen_set_the_table_for_dinner"]'
      && JSON.stringify(Q.db.get(MOP)) === JSON.stringify(other) && T.length === 1 && /＋ 1 chore added to Kitchen \+ dining/.test(T[0]),
      "a drafted row made live on another device before Add: ticked, it is not rewritten (the other device's row stays as it wrote it) and not counted (\"＋ 1 chore added\")", { seen, w: wl(w), T, mop: Q.db.get(MOP) });
    // (b) the floor on the written row
    const fl = id => (Q.db.get("household/jobs/" + id) || {}).floor;
    Q.A.run("sgOpen('bathup'); var _i=wcDraft.findIndex(function(r){ return r.label==='Clean the toilet, inside and out'; }); wcTick(_i); var _h=wcDraft.findIndex(function(r){ return r.label==='Hang the towels up'; }); wcDraft[_h].area='health'; wcTick(_h); sgSave();");
    Q.A.run("sgOpen('stairs'); var _i=wcDraft.findIndex(function(r){ return r.label==='Carry things left on the steps to where they go'; }); wcTick(_i); sgSave();");
    Q.A.run("sgOpen('living'); var _i=wcDraft.findIndex(function(r){ return r.label==='Wipe the windowsills'; }); wcTick(_i); sgSave();"); await Q.flush();
    const F1 = { bathup: fl("wt_bathup_clean_the_toilet_inside_and_out"), stairs: fl("wt_stairs_carry_things_left_on_the_steps_to_where_they_go"), living: fl("wt_living_wipe_the_windowsills"), health: fl("wt_bathup_hang_the_towels_up") };
    ok(JSON.stringify(F1) === JSON.stringify({ bathup: "up", stairs: "up", living: "down", health: "" }), "the floor on the written row, built-in rooms: Top-of-stairs bathroom → up · Stairs → up · Living room → down · a line whose area is not cleaning or pick-up → none", F1);
    const TWO = { household: { rooms: { kitchen: { name: "Kitchen", emoji: "🍳", floor: "down", order: 0, kind: "kitchen" }, upbath: { name: "Hall bath", emoji: "🚽", floor: "up", order: 1, kind: "bathroom" } },
      floors: { up: { name: "Upstairs", order: 0 }, down: { name: "Downstairs", order: 1 } }, meta: { setup: SETUP }, jobs: {} } };
    const Tw = await boot(MAPLE, { tree: TWO });
    Tw.A.run("sgOpen('upbath'); wcTick(0); sgSave(); sgOpen('kitchen'); wcTick(0); sgSave();"); await Tw.flush();
    const tj = Tw.db.get("household/jobs") || {}, F2 = Object.keys(tj).sort().map(k => k.split("_")[1] + "=" + tj[k].floor);
    const M1 = await boot(MAPLE, { tree: MAPLET }); M1.A.run("sgOpen('kitchen'); wcTick(0); sgSave(); sgOpen('bath'); wcTick(0); sgSave();"); await M1.flush();
    const mj = M1.db.get("household/jobs") || {}, F3 = Object.keys(mj).filter(k => /^wt_/.test(k) && (mj[k].source || "").indexOf("suggested") === 0).map(k => k.split("_")[1] + "=" + JSON.stringify(mj[k].floor));
    ok(Tw.A.run("hhOneFloor()") === false && JSON.stringify(F2) === JSON.stringify(["kitchen=down", "upbath=up"]) && M1.A.run("hhOneFloor()") === true && F3.length === 2 && F3.every(s => /=""$/.test(s)),
      "the floor on the written row, her saved rooms: an upstairs room → up · a downstairs room → down · a one-floor home → none", { F2, F3 });
  }
  // ═══ 9. The marked pieces ═════════════════════════════════════════════════════════════════════════════════════════
  ok(HSRC.split("// SGROOM_START").length === 2 && (HSRC.match(/\/\* SGROOM/g) || []).length === 2 && (SRC.match(/\/\* SGROOM/g) || []).length === 1 && /\/\/ ⇢ house\.js: SGROOM\n/.test(SRC), "one block in house.js, two marked hooks there, one in index.html, and its ⇢ marker");
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log((fail ? "FAIL" : "PASS") + " test_suggest_room_chores: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH", e && e.stack || e); process.exit(1); });

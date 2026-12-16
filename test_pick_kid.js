/*
 * PICKKID — 🧺 a room pickup stays with the kid whose turn it is (Andrew's report 2026-12-15: "I see that Ellis has living room, Lucy has
 * kitchen. Why does Lincoln not have schoolroom? … all of them should have a room besides Julian. And that's how we keep everything
 * picked up."). Live, read 2026-12-15: 👪 grown-ups take a turn is on, every 5; "Pickup school room" had been done by kids 5 times, so
 * from 12-11 the plan gave it to Mom every day (why "deep") and the kid whose turn it was had no room.
 * Replays the hand-out engine (HOUSEENG, sliced from index.html) on a made-up family shaped like the live one and proves:
 *   A  the app before (this tree with PICKKID taken out) reproduces the incident: with the grown-up turn on, room pickups go to a
 *      grown-up and big kids are left without an afternoon room (run twice: plain, and with the missed-chores plan on);
 *   B  now, 42 days: every day each of the three big kids has exactly one downstairs room in the afternoon and their own evening
 *      room, the rotation's kid each time, a plain turn; a grown-up never has a room pickup; the little one has none;
 *   C  everything else is handed out exactly as the app before does with the pickups taken off the table: the grown-up turn still
 *      works for the other chores;
 *   D  the live day: school room done 5 times by kids → before: Mom's; now: the rotation's kid's;
 *   E  a grown-up turn set on one pickup's own card (deepEvery) is still obeyed; with the grown-up turn off nothing changes at all;
 *   F  test_fixtures/pick_kid_out.js gives back the parent commit's index.html byte for byte.
 *   run: node test_pick_kid.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } };
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), PKO = require(path.join(__dirname, "test_fixtures", "pick_kid_out.js"));
const block = (s, name) => { const a = s.indexOf("// " + name + "_START"), b = s.indexOf("// " + name + "_END"); if (a < 0 || b < a) throw new Error("missing " + name); return s.slice(a, s.indexOf("\n", b)); };
const engOf = s => { const ctx = {}; vm.createContext(ctx); vm.runInContext(block(s, "HOUSEENG") + "\nthis.HouseEng=HouseEng;", ctx); return ctx.HouseEng; };
const E = engOf(SRC), B = engOf(PKO.out(SRC));
const J = JSON.stringify;

// ── the made-up family (Ada, Ben, Cal big kids; Dot little; Mom, Dad) ──
const KIDS = ["ada", "ben", "cal", "dot"], BIG = ["ada", "ben", "cal"], SLOTS = ["morning", "afternoon", "chores", "evening"], START = "2026-12-07", ON = "2026-11-30";
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", verdict: "", note: "", level: 1, pts: 10 }, o);
const mkJobs = () => { const jobs = {
  p_school: K({ label: "Pickup school room", who: "ada", slot: "afternoon", cad: "daily", area: "pickup", rot: "downstairs", order: 0, minutes: 10, pts: 20 }),
  p_living: K({ label: "Pickup living room", who: "ben", slot: "afternoon", cad: "daily", area: "pickup", rot: "downstairs", order: 0, minutes: 10, pts: 20 }),
  p_kitchen: K({ label: "Pickup kitchen", who: "cal", slot: "afternoon", cad: "daily", area: "pickup", rot: "downstairs", order: 1, minutes: 10, pts: 20 }),
  e_hall: K({ label: "Pickup hallway", who: "ada", slot: "evening", cad: "daily", area: "pickup", order: 7, minutes: 5, pts: 20 }),
  e_boys: K({ label: "Pick up boys room", who: "ben", slot: "evening", cad: "daily", area: "pickup", order: 6, minutes: 5, pts: 20 }),
  e_play: K({ label: "Pickup playroom", who: "cal", slot: "evening", cad: "daily", area: "pickup", order: 4, minutes: 5, pts: 20 }),
  c_shoes: K({ label: "Pickup shoes by the door", who: "dot", slot: "chores", cad: "daily", area: "pickup", order: 0, minutes: 5 }),
  h_teeth: K({ label: "Brush teeth", who: "dot", slot: "evening", cad: "daily", area: "health", order: 0 }) };
  let n = 0; for (const w of BIG) for (let i = 0; i < 3; i++) jobs["k_" + w + i] = K({ label: "Vacuum spot " + w + i, who: w, slot: "chores", cad: i < 1 ? "daily" : "wk:" + ((i + n++) % 7), area: "cleaning", can: [w, "mom"], order: 3 + i, minutes: 10 });
  return jobs; };
const jobs = mkJobs(), TABLE = { jobs };
const PEOPLE = { ada: { school: 30, weekend: 50, level: 2 }, ben: { school: 25, weekend: 45, level: 2 }, cal: { school: 20, weekend: 40, level: 1 }, dot: { school: 10, weekend: 10, level: 1 }, mom: { school: 30, weekend: 30, level: 3 }, dad: { school: 15, weekend: 30, level: 3 } };
const GU = { on: 1, every: 5, adults: ["mom", "dad"] };
const OV0 = { kids: KIDS, slots: SLOTS, rotPeriod: { downstairs: "daily" }, on: ON, minDefault: { pickup: 5, cleaning: 10 } }, OV = Object.assign({}, OV0, { gu: GU });
const ROT = ["p_school", "p_living", "p_kitchen"], EVE = ["e_hall", "e_boys", "e_play"], ROOM = ROT.concat(EVE), DAYS = 42;
const MISSED = { from: "2026-12-01", wait: {}, keep: {}, roll: {}, cover: {}, done: {} };
const isGU = w => w === "mom" || w === "dad";

for (const mode of ["plain", "missed-chores plan on"]) {
  const ov = mode === "plain" ? OV : Object.assign({}, OV, { missed: MISSED });
  const BR = B.run(TABLE, START, DAYS, PEOPLE, ov), R = E.run(TABLE, START, DAYS, PEOPLE, ov);
  console.log("\n── A · the app before reproduces the incident (" + mode + ") ──");
  { const gu = BR.reduce((a, p) => a + ROOM.filter(id => p.plan[id] && isGU(p.plan[id].who)).length, 0);
    const noRoom = BR.reduce((a, p) => a + BIG.filter(k => !ROT.some(id => p.plan[id] && p.plan[id].who === k)).length, 0);
    ok("before: room pickups go to a grown-up (" + gu + " pickup-days in " + DAYS + ")", gu > 5, gu);
    ok("before: big kids are left with no afternoon room (" + noRoom + " kid-days)", noRoom > 5, noRoom); }

  console.log("\n── B · now: every big kid has a room every day (" + mode + ") ──");
  { const bad = [], wrong = [], gu = [], dot = [], why = [];
    R.forEach(p => { const hold = E.rotHolders(TABLE, p.iso, PEOPLE, OV0);
      BIG.forEach(k => { const a = ROT.filter(id => p.plan[id] && p.plan[id].who === k), e = EVE.filter(id => p.plan[id] && p.plan[id].who === k); if (a.length !== 1 || e.length !== 1) bad.push(p.iso + " " + k + " " + a.length + "/" + e.length); });
      ROOM.forEach(id => { const x = p.plan[id]; if (!x) return; const want = ROT.includes(id) ? hold[id] : jobs[id].who; if (x.who !== want) wrong.push(p.iso + " " + id + " " + x.who); if (isGU(x.who)) gu.push(p.iso + " " + id); if (x.who === "dot") dot.push(p.iso); if (x.why !== "turn" || x.from) why.push(p.iso + " " + id + " " + x.why); }); });
    ok(DAYS + " days: each big kid has exactly one downstairs room in the afternoon and their own evening room", bad.length === 0, bad.slice(0, 5));
    ok("…the rotation's kid for the downstairs ones (as with the grown-up turn off), the owner for the evening ones", wrong.length === 0, wrong.slice(0, 5));
    ok("…never a grown-up's, never the little one's", gu.length === 0 && dot.length === 0, gu.slice(0, 5));
    ok("…a plain turn (why \"turn\", not moved)", why.length === 0, why.slice(0, 5));
    ok("the three rooms go round: each big kid gets each downstairs room", BIG.every(k => ROT.every(id => R.some(p => p.plan[id].who === k)))); }

  console.log("\n── C · the other chores are as the app before without the pickups (" + mode + ") ──");
  { const T2 = { jobs: Object.assign({}, jobs) }; ROOM.forEach(id => delete T2.jobs[id]);
    const BX = B.run(T2, START, DAYS, PEOPLE, ov), diff = [];
    const pick = p => { const o = {}; Object.keys(p.plan).filter(id => !ROOM.includes(id)).sort().forEach(id => { const x = p.plan[id]; o[id] = [x.who, x.why, x.mins, x.late, x.k, x.from || "", x.sk || 0]; }); return J([o, p.over.map(x => x.id).sort(), p.carryOut.map(x => x.id).sort(), (p.wait || []).map(x => x.id).sort(), p.used]); };
    R.forEach((p, i) => { if (pick(p) !== pick(BX[i])) diff.push(p.iso); });
    ok(DAYS + " days: who / why / minutes / overflow / carry / minutes used of every other chore = the app before with the pickups off the table", diff.length === 0, diff.slice(0, 5));
    ok("the grown-up turn still happens for the other chores", R.some(p => Object.keys(p.plan).some(id => !ROOM.includes(id) && p.plan[id].why === "deep" && isGU(p.plan[id].who)))); }
}

console.log("\n── D · the live day ──");
{ // school room done 5 times in a row by kids, as read live on 2026-12-15 (doneN 5, kidRun 5)
  const j2 = mkJobs(); j2.p_school.doneN = 5; j2.p_school.kidRun = 5; j2.p_living.doneN = 5; j2.p_living.kidRun = 4; j2.p_kitchen.doneN = 4; j2.p_kitchen.kidRun = 4;
  const T = { jobs: j2 }, day = "2026-12-15", hold = E.rotHolders(T, day, PEOPLE, OV0), kid = hold.p_school;
  const b = B.day(T, day, PEOPLE, OV), a = E.day(T, day, PEOPLE, OV);
  ok("before: the school room is Mom's turn (why \"deep\") and its kid has no afternoon room", b.plan.p_school && b.plan.p_school.who === "mom" && b.plan.p_school.why === "deep" && !ROT.some(id => b.plan[id] && b.plan[id].who === kid), b.plan.p_school);
  ok("now: the school room is with the kid whose turn it is, a plain turn", a.plan.p_school && a.plan.p_school.who === kid && a.plan.p_school.why === "turn" && BIG.includes(kid), a.plan.p_school);
  ok("now: all three big kids have a downstairs room that day", BIG.every(k => ROT.filter(id => a.plan[id].who === k).length === 1));
  ok("the other two rooms are where they were", J([a.plan.p_living.who, a.plan.p_kitchen.who]) === J([b.plan.p_living.who, b.plan.p_kitchen.who])); }

console.log("\n── E · what stays as it was ──");
{ const j3 = mkJobs(); j3.e_hall.deepEvery = 2; j3.e_hall.can = ["ada", "mom"]; j3.e_hall.kidRun = 2;
  const T = { jobs: j3 }, a = E.day(T, START, PEOPLE, OV0), b = B.day(T, START, PEOPLE, OV0);
  ok("a grown-up turn set on one pickup's own card is still obeyed", a.plan.e_hall && a.plan.e_hall.who === "mom" && J(a.plan.e_hall) === J(b.plan.e_hall), a.plan.e_hall);
  ok("with the grown-up turn off: " + DAYS + " days exactly as the app before", J(E.run(TABLE, START, DAYS, PEOPLE, OV0)) === J(B.run(TABLE, START, DAYS, PEOPLE, OV0)));
  ok("…and with the missed-chores plan on", J(E.run(TABLE, START, DAYS, PEOPLE, Object.assign({}, OV0, { missed: MISSED }))) === J(B.run(TABLE, START, DAYS, PEOPLE, Object.assign({}, OV0, { missed: MISSED }))));
  const j4 = mkJobs(); j4.c_shoes.kidRun = 5; j4.c_shoes.can = ["dot", "mom"]; const T4 = { jobs: j4 };
  ok("a Pickup on the Chores list (not a room pickup) still takes the grown-up turn", J(E.day(T4, START, PEOPLE, OV).plan.c_shoes) === J(B.day(T4, START, PEOPLE, OV).plan.c_shoes) && E.day(T4, START, PEOPLE, OV).plan.c_shoes.why === "deep", E.day(T4, START, PEOPLE, OV).plan.c_shoes);
  const pure = J([TABLE, PEOPLE, OV]); E.run(TABLE, START, 7, PEOPLE, OV); ok("the engine is still pure (input not changed)", J([TABLE, PEOPLE, OV]) === pure); }

console.log("\n── F · the fixture ──");
{ let parent = null; try { parent = cp.execSync("git show HEAD:index.html", { cwd: __dirname, maxBuffer: 256 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); } catch (e) { }
  if (parent && parent.indexOf("PICKKID_START") < 0) ok("pick_kid_out.js gives back the parent commit's index.html byte for byte", PKO.out(SRC) === parent);
  else ok("pick_kid_out.js takes every PICKKID piece out (none left, the engine still runs)", !/PICKKID/.test(PKO.out(SRC)) && typeof B.day === "function");
  ok("…and is a no-op on a copy without it", PKO.out(PKO.out(SRC)) === PKO.out(SRC));
  ok("the block and its one line are in the engine", (block(SRC, "HOUSEENG").match(/\/\*PICKKID\*\//g) || []).length === 1 && /\/\/ PICKKID_START/.test(block(SRC, "HOUSEENG")));
  ok("no shuffle emoji added", SRC.indexOf("\u{1F500}") < 0); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

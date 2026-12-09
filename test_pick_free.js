/*
 * PICKFREE — 🧺 room pickups skip the chore-minute limit (Andrew's ask 2026-12-09: "The afternoon, for some reason, no longer is filling
 * in with what the kids should be picking up. Is it because it's making them bypass on their time of allotted chores? Because maybe that
 * doesn't need to be part of that."). Live: with the plan on, the afternoon "downstairs" pickups (school room / living room / kitchen,
 * rot:"downstairs") counted against each kid's minutes and landed in "Didn't fit anyone today", so Mom's Day ▸ Kids today showed "🧺 aft —".
 * Replays 42 days of the hand-out engine (HOUSEENG, sliced from index.html) on a made-up family shaped like the live one (three big kids
 * on the downstairs pickup rotation, an evening pickup each, enough cleaning to fill every kid's minutes) and proves:
 *   A  the app before (this tree with PICKFREE taken out) reproduces the incident: room pickups overflow (A–C run twice: plain, and
 *      with the missed-chores plan on, ov.missed, as the live family has it);
 *   B  now every due room pickup is on the plan every day, with the kid whose turn it is (the app before's rotation holders), never in
 *      the overflow, never counted in anyone's minutes;
 *   C  everything else is handed out exactly as the app before does with the pickups taken off the table (same who / why / minutes /
 *      late, same overflow, same carry): the rest of the day only gets back the minutes the pickups used to eat;
 *   D  a pickup on the Chores list, a "Wipe the kitchen table" on the Afternoon list and a kid off that day are as before;
 *   E  a pickup ✕ skipped earlier stays with the kid who skipped it;
 *   F  test_fixtures/pick_free_out.js gives back the parent commit's index.html byte for byte.
 *   run: node test_pick_free.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), cp = require("child_process");
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } };
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), PFO = require(path.join(__dirname, "test_fixtures", "pick_free_out.js"));
const block = (s, name) => { const a = s.indexOf("// " + name + "_START"), b = s.indexOf("// " + name + "_END"); if (a < 0 || b < a) throw new Error("missing " + name); return s.slice(a, s.indexOf("\n", b)); };
const engOf = s => { const ctx = {}; vm.createContext(ctx); vm.runInContext(block(s, "HOUSEENG") + "\nthis.HouseEng=HouseEng;", ctx); return ctx.HouseEng; };
const E = engOf(SRC), B = engOf(PFO.out(SRC));
const J = JSON.stringify, clone = o => JSON.parse(J(o));

// ── the made-up family (Ada, Ben, Cal big kids; Dot little; Mom, Dad) ──
const KIDS = ["ada", "ben", "cal", "dot"], SLOTS = ["morning", "afternoon", "chores", "evening"], START = "2026-12-07", ON = "2026-11-30";
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", verdict: "", note: "", level: 1, pts: 10 }, o);
const jobs = {
  // the downstairs pickups: one row each, rotating daily (as RT_DEFAULT's rot:"downstairs")
  p_school: K({ label: "Pickup school room", emoji: "🧹", who: "ada", slot: "afternoon", cad: "daily", area: "pickup", rot: "downstairs", order: 0, minutes: 10, pts: 20 }),
  p_living: K({ label: "Pickup living room", emoji: "🛋️", who: "ben", slot: "afternoon", cad: "daily", area: "pickup", rot: "downstairs", order: 0, minutes: 10, pts: 20 }),
  p_kitchen: K({ label: "Pickup kitchen", emoji: "🍽️", who: "cal", slot: "afternoon", cad: "daily", area: "pickup", rot: "downstairs", order: 1, minutes: 10, pts: 20 }),
  // an evening pickup each (not rotating)
  e_hall: K({ label: "Pickup hallway", who: "ada", slot: "evening", cad: "daily", area: "pickup", order: 7, minutes: 10, pts: 20 }),
  e_boys: K({ label: "Pick up boys room", who: "ben", slot: "evening", cad: "daily", area: "pickup", order: 6, minutes: 10, pts: 20 }),
  e_play: K({ label: "Pickup playroom", who: "cal", slot: "evening", cad: "daily", area: "pickup", order: 4, minutes: 10, pts: 20 }),
  // not room pickups: still count
  c_shoes: K({ label: "Pickup shoes by the door", who: "dot", slot: "chores", cad: "daily", area: "pickup", order: 0, minutes: 5 }),
  c_table: K({ label: "Wipe the kitchen table", who: "ada", slot: "afternoon", cad: "daily", area: "cleaning", can: ["ada", "ben", "cal"], order: 2, minutes: 5 }),
  h_teeth: K({ label: "Brush teeth", who: "dot", slot: "evening", cad: "daily", area: "health", order: 0 }),
  a_dogs: K({ label: "Feed dogs", who: "ben", slot: "evening", cad: "daily", area: "animals", order: 0 }),
};
// enough cleaning to fill everyone's minutes, with who-can so some move
let n = 0; for (const w of ["ada", "ben", "cal"]) for (let i = 0; i < 4; i++) jobs["k_" + w + i] = K({ label: "Vacuum spot " + w + i, who: w, slot: "chores", cad: i < 2 ? "daily" : "wk:" + ((i + n++) % 7), area: "cleaning", can: [w, "mom"], order: 3 + i, minutes: 10 });
jobs.k_every = K({ label: "Dust the blinds", who: "ben", slot: "chores", cad: "5d", area: "cleaning", can: ["ben", "ada"], order: 9, minutes: 15 });
const TABLE = { jobs };
const PEOPLE = { ada: { school: 30, weekend: 50, level: 2 }, ben: { school: 25, weekend: 45, level: 2 }, cal: { school: 20, weekend: 40, level: 1 }, dot: { school: 10, weekend: 10, level: 1 }, mom: { school: 15, weekend: 30, level: 3 }, dad: { school: 0, weekend: 30, level: 3 } };
const OV = { kids: KIDS, slots: SLOTS, rotPeriod: { downstairs: "daily" }, on: ON, minDefault: { pickup: 5, cleaning: 10 } };
const ROOM = ["p_school", "p_living", "p_kitchen", "e_hall", "e_boys", "e_play"], ROT = ["p_school", "p_living", "p_kitchen"];
const DAYS = 42;

const MISSED = { from: "2026-12-01", wait: {}, keep: {}, roll: {}, cover: {}, done: {} };
let NR = null;
for (const mode of ["plain", "missed-chores plan on"]) {
  const ov = mode === "plain" ? OV : Object.assign({}, OV, { missed: MISSED });
  console.log("\n── A · the app before reproduces the live incident (" + mode + ") ──");
  const BR = B.run(TABLE, START, DAYS, PEOPLE, ov), R = E.run(TABLE, START, DAYS, PEOPLE, ov); if (mode === "plain") NR = R;
  const bAft = BR.reduce((a, p) => a + p.over.filter(o => ROT.includes(o.id)).length, 0), bAll = BR.reduce((a, p) => a + p.over.filter(o => ROOM.includes(o.id)).length, 0);
  ok("before: room pickups land in \"Didn't fit\" (" + bAll + " pickup-days in " + DAYS + ", " + bAft + " of them the afternoon rotation's)", bAll > 20 && (mode === "plain" || bAft > 5), [bAll, bAft]);

  console.log("\n── B · now: every room pickup, every day, with the kid whose turn it is (" + mode + ") ──");
  { const miss = [], wrong = [], counted = [], over = [];
    R.forEach(p => { const hold = B.rotHolders(TABLE, p.iso, PEOPLE, OV);
      ROOM.forEach(id => { const x = p.plan[id]; if (!x) { miss.push(p.iso + " " + id); return; } const want = ROT.includes(id) ? hold[id] : jobs[id].who; if (x.who !== want) wrong.push(p.iso + " " + id + " " + x.who + "≠" + want); });
      if (p.over.some(o => ROOM.includes(o.id)) || (p.wait || []).some(w => ROOM.includes(w.id))) over.push(p.iso);
      Object.keys(p.limit).forEach(w => { const m = Object.keys(p.plan).filter(id => p.plan[id].who === w && p.plan[id].house && !ROOM.includes(id)).reduce((a, id) => a + p.plan[id].mins, 0); if (m !== p.used[w] || m > p.limit[w]) counted.push(p.iso + " " + w + " " + m + "/" + p.used[w] + "/" + p.limit[w]); }); });
    ok("every room pickup is on the plan all " + DAYS + " days", miss.length === 0, miss.slice(0, 5));
    ok("…with the rotation's kid for the downstairs ones (the app before's holders), the owner for the evening ones", wrong.length === 0, wrong.slice(0, 5));
    ok("…never in \"Didn't fit\", never waiting", over.length === 0, over.slice(0, 5));
    ok("…and never counted: each person's minutes are the other house chores' only, within their limit", counted.length === 0, counted.slice(0, 5));
    ok("a room pickup is a plain turn (why \"turn\", a house row, not moved), as the Kids today line reads it", R.every(p => ROOM.every(id => p.plan[id].why === "turn" && p.plan[id].house === true && !p.plan[id].from))); }

  console.log("\n── C · everything else is exactly the app before without the pickups (" + mode + ") ──");
  { const T2 = { jobs: Object.assign({}, jobs) }; ROOM.forEach(id => delete T2.jobs[id]);
    const BX = B.run(T2, START, DAYS, PEOPLE, ov), diff = [];
    const pick = p => { const o = {}; Object.keys(p.plan).filter(id => !ROOM.includes(id)).sort().forEach(id => { const x = p.plan[id]; o[id] = [x.who, x.why, x.mins, x.late, x.k, x.from || "", x.sk || 0]; }); return J([o, p.over.map(x => x.id).sort(), p.carryOut.map(x => x.id).sort(), (p.wait || []).map(x => x.id).sort(), p.missed.map(x => x.id).sort(), p.used]); };
    R.forEach((p, i) => { if (pick(p) !== pick(BX[i])) diff.push(p.iso); });
    ok(DAYS + " days: who / why / minutes / late / overflow / carry / drops / minutes used of every other chore = the app before with the pickups off the table", diff.length === 0, diff.slice(0, 5));
    ok("(so more of the day fits than before)", R.reduce((a, p) => a + Object.keys(p.plan).length, 0) > BR.reduce((a, p) => a + Object.keys(p.plan).length, 0)); }
}

console.log("\n── D · what stays as it was ──");
{ const p = NR[0], noOrd = x => x ? Object.assign({}, x, { order: 0 }) : null;
  ok("a Pickup on the Chores list (Dot's shoes) still uses minutes", p.plan.c_shoes && p.used.dot >= p.plan.c_shoes.mins);
  ok("\"Wipe the kitchen table\" on the Afternoon list still uses minutes", NR.every(q => !q.plan.c_table || q.used[q.plan.c_table.who] >= q.plan.c_table.mins));
  const off = Object.assign({}, OV, { off: { ben: 1 } }), a = E.day(TABLE, START, PEOPLE, off), b = B.day(TABLE, START, PEOPLE, off), hold = B.rotHolders(TABLE, START, PEOPLE, OV);
  const benRoom = ROOM.filter(id => (ROT.includes(id) ? hold[id] : jobs[id].who) === "ben");
  ok("a kid off that day: their room pickups go as before (not given to the kid who is off)", benRoom.length >= 1 && benRoom.every(id => J(noOrd(a.plan[id])) === J(noOrd(b.plan[id])) && !(a.plan[id] && a.plan[id].who === "ben")) && J(a.over.filter(o => benRoom.includes(o.id))) === J(b.over.filter(o => benRoom.includes(o.id))), benRoom.map(id => [id, a.plan[id], b.plan[id]]));
  const pure = J([TABLE, PEOPLE, OV]); E.run(TABLE, START, 7, PEOPLE, OV); ok("the engine is still pure (input not changed)", J([TABLE, PEOPLE, OV]) === pure);
  ok("the same input gives the same plan", J(E.run(TABLE, START, DAYS, PEOPLE, OV)) === J(NR)); }

console.log("\n── E · a pickup skipped earlier ──");
{ const OVM = Object.assign({}, OV, { missed: MISSED });
  // a pickup ✕ skipped yesterday by Ben (carry with by): it stays with Ben, whatever his minutes
  const hold = B.rotHolders(TABLE, START, PEOPLE, OV), benPick = ROT.find(id => hold[id] === "ben"), other = ROT.find(id => hold[id] !== "ben");
  const carry = [{ id: other, turn: hold[other], k: "daily", since: START, by: "ben", sk: 1 }];
  const d = E.day(TABLE, START, PEOPLE, Object.assign({}, OVM, { carry, lastDone: {} }));
  ok("a pickup skipped earlier (Send back with Ben) stays Ben's, even with his minutes full", d.plan[other] && d.plan[other].who === "ben" && d.plan[benPick] && d.plan[benPick].who === "ben", [d.plan[other], d.plan[benPick]]); }

console.log("\n── F · the fixture ──");
{ let parent = null; try { parent = cp.execSync("git show HEAD:index.html", { cwd: __dirname, maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); } catch (e) { }
  if (parent && parent.indexOf("PICKFREE_START") < 0) ok("pick_free_out.js gives back the parent commit's index.html byte for byte", PFO.out(SRC) === parent);
  else ok("pick_free_out.js takes every PICKFREE piece out (no PICKFREE left, the engine still runs)", !/PICKFREE/.test(PFO.out(SRC)) && typeof B.day === "function");
  ok("…and is a no-op on a copy without it", PFO.out(PFO.out(SRC)) === PFO.out(SRC));
  ok("the block and its two lines are in the engine", (block(SRC, "HOUSEENG").match(/\/\*PICKFREE\*\//g) || []).length === 2 && /\/\/ PICKFREE_START/.test(block(SRC, "HOUSEENG"))); }

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

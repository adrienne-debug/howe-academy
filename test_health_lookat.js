/*
 * 🔍 HEALTHLOOK — ❤️ Health ▸ 📋 Today ▸ 🔍 Look at these (slice 3 of PLAN_health_category_2026-11-17.md; her "start those other 9"
 * 2026-12-05). Health rows whose names read like house work, each with Keep in Health · → Household (then a room). Her rule in the
 * plan: "Nothing moves until you tap." health.js HEALTHLOOK (lazy), its marker line in index.html's HEALTHDOOR, one /*HLK*\/ mount.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/house_world.js) on a made-up family (kid_a … kid_d, Mom, Dad, Up for Grabs).
 * Made-up health rows are added: some that read like house work (an Up for Grabs one, a kid's, Mom's, one already in a room) and
 * some that must NOT be listed (already kept, retired, a house row, a word inside another word, a plain health item).
 *   0. the marks: one block, its marker in the door, the mount marked and typeof-guarded; the rule is words, never names.
 *   1. the list: exactly the rows the rule picks, in person order; on 📋 Today only; no card when nothing is listed.
 *   2. NOTHING IS WRITTEN UNTIL A TAP: drawing every page, opening and closing the room picker: not one write.
 *   3. Keep in Health: ONE targeted update, household/jobs/<id>/area = "health" and …/room = "any"; nothing else changes; it leaves the list.
 *   4. → Household, then a room: ONE targeted update, …/area = "cleaning" and …/room = <her room>; nothing else changes.
 *   5. a dry run (?dryrun=1, _dryRun()) writes nothing; not Mom, an unsafe id, a row not on the list, a room not hers: nothing.
 * No real family's names.   run: node test_health_lookat.js     (HLK_HEALTH=<path>: another health.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm");
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const SRC = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const HJS = fs.readFileSync(process.env.HLK_HEALTH || path.join(__dirname, "health.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;

// ── 0. the marks ──
console.log("0. the marks");
const BLOCK = HJS.slice(HJS.indexOf("// HEALTHLOOK_START"), HJS.indexOf("// HEALTHLOOK_END"));
const DOOR = SRC.slice(SRC.indexOf("// HEALTHDOOR_START"), SRC.indexOf("// HEALTHDOOR_END"));
const code = s => s.replace(/\/\/[^\n]*/g, "");
ok("health.js: one HEALTHLOOK block, after HEALTHPAGE, the file still ends with its ready flag", count(HJS, "// HEALTHLOOK_START") === 1 && count(HJS, "// HEALTHLOOK_END") === 1 && HJS.indexOf("// HEALTHPAGE_END") < HJS.indexOf("// HEALTHLOOK_START") && HJS.endsWith('if(typeof window!=="undefined") window._haLazy_health=true;\n'));
ok("index.html: its marker line sits in the door, right after HEALTHPAGE's", DOOR.indexOf("\n// ⇢ health.js: HEALTHPAGE\n// ⇢ health.js: HEALTHLOOK\n") > 0 && count(SRC, "// ⇢ health.js: HEALTHLOOK") === 1);
ok("📋 Today's mount is one marked /*HLK*/ line, typeof-guarded through hpgSlot", count(HJS, "/*HLK*/") === 1 && count(HJS, "/*HLK_*/") === 1 && /\/\*HLK\*\/h\+=hpgSlot\("hlkCardHTML",typeof hlkCardHTML==="function"\?hlkCardHTML:null\);/.test(HJS));
ok("her words and the dates are in the block", /2026-12-05/.test(BLOCK) && /2026-11-17/.test(BLOCK) && /Nothing moves until you tap/.test(BLOCK) && /wipe, sponge, towels, table/.test(BLOCK));
ok("the rows come from a rule (area + whole-word house words), never from names or ids", /var HLK_WORDS=\/\\b\(\?:/.test(BLOCK) && /j\.area==="health"/.test(code(BLOCK)) && !/"(?:g_|h_|m_|kid_)|coffee table|sponge"|towels"/i.test(code(BLOCK)));
ok("the block writes in ONE place, through _hhWrite (db, and not ?dryrun=1), with targeted area and room paths only", count(code(BLOCK), "db.ref(") === 1 && /if\(_hhWrite\(\)\)\{ const u=\{\}; u\["household\/jobs\/"\+id\+"\/area"\]=area; u\["household\/jobs\/"\+id\+"\/room"\]=room; db\.ref\(\)\.update\(u\); \}/.test(code(BLOCK)) && !/\.set\(|\.remove\(|\.push\(|\.transaction\(|HA_LS|localStorage|setTimeout|setInterval/.test(code(BLOCK)));
{ const words = code(BLOCK).match(/'[^'\n]*'|"[^"\n]*"/g).join(" ");
  ok("no em dash in the new on-screen words", !/—/.test(words)); }

// ── the world ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "health", verdict: "", note: "", level: 1, cad: "daily" }, o);
const ADDED = {
  // listed: health rows whose names read like house work
  g_coffee: K({ label: "Wipe down the coffee table", emoji: "🧽", who: "grab", slot: "", order: 9 }),
  h_b_towel: K({ label: "Hang up the bath towels", emoji: "🛁", who: "kid_b", slot: "evening", order: 4 }),
  m_sponge: K({ label: "New kitchen sponge", emoji: "🧽", who: "mom", slot: "night", src: { kind: "momChore", id: "sponge" }, order: 5 }),
  h_c_counter: K({ label: "Wipe the counter after a snack", emoji: "🍎", who: "kid_c", slot: "afternoon", room: "kitchen", order: 6 }),
  // not listed
  h_a_kept: K({ label: "Wipe your glasses", emoji: "👓", who: "kid_a", slot: "morning", room: "any", order: 7 }),     // already kept (room "any")
  h_d_old: K({ label: "Wipe the table", who: "kid_d", slot: "chores", status: "retired", order: 1 }),                 // retired
  h_d_veg: K({ label: "Eat your vegetables", emoji: "🥦", who: "kid_d", slot: "afternoon", order: 2 }),                 // "tables" inside a word
  h_d_comf: K({ label: "Comfortable shoes on", who: "kid_d", slot: "morning", order: 3 }),                             // "table" inside a word
  c_d_wipe: K({ label: "Wipe the mirror", who: "kid_d", slot: "chores", area: "cleaning", order: 4 })                  // a house row already
};
const LISTED = ["h_b_towel", "h_c_counter", "m_sponge", "g_coffee"];   // HH_WHO order: kid_a … kid_d, mom, dad, grab
function household() { const h = HW.household("on"); Object.assign(h.jobs, JSON.parse(J(ADDED))); return h; }
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; momSchedView=false; ';
function draw(D, who) { const c = D.ctx.document.getElementById("content"); c.innerHTML = ""; D.run(SETV + 'mpSubView="health"; hpgWho="' + (who || "today") + '"; renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); }
const between = (h, a, b) => { const i = h.indexOf(a); if (i < 0) return ""; const j = b ? h.indexOf(b, i + a.length) : -1; return h.slice(i, j < 0 ? h.length : j); };
const writesOf = (w, m) => w.since(m).filter(x => x.op !== "get" && x.op !== "once" && x.op !== "on");
const lookCard = h => { const i = h.indexOf("🔍 Look at these"); if (i < 0) return ""; const e = h.indexOf('<div style="background:#fff;border-radius:12px', i); return h.slice(i, e < 0 ? h.length : e); };

(async function () {
  const T0 = Date.now();
  const w = await HW.world({ household: household() });
  const A = w.boot("A", "devA", { mom: true }), B = w.boot("B", "devB", { mom: true });
  await w.flush(60000);
  await w.at(2026, 11, 18, 9, 0);
  for (const D of [A, B]) vm.runInContext(HJS, D.ctx, { filename: "health.js" });
  draw(A, "today"); await w.flush(5000);   // the first open waits for the chore history (the 28 dots); then the page draws
  const R = e => A.run(e);
  const rooms = JSON.parse(R("JSON.stringify(hhRoomList().map(function(r){ return r[0]; }))"));
  const ROOM = rooms.find(r => r !== "any");
  ok("(the made-up family has rooms to pick: " + rooms.length + ")", !!ROOM && rooms.indexOf("kitchen") >= 0, rooms);

  // ── 1. the list ──
  console.log("1. the list");
  ok("the rule picks exactly the four rows that read like house work, in person order (kids, Mom, Up for Grabs)", R("JSON.stringify(hlkRows())") === J(LISTED), R("JSON.stringify(hlkRows())"));
  let h = draw(A, "today"); const card = lookCard(h);
  ok("📋 Today shows 🔍 Look at these above the people, each listed row with Keep in Health · → Household", !!card && h.indexOf("🔍 Look at these") < h.indexOf('onclick="hpgGo(\'kid_a\')"', h.indexOf("max-width:640px")) && h.indexOf("max-width:640px") < h.indexOf("🔍 Look at these") && LISTED.every(id => card.indexOf("hlkKeep('" + id + "')") > 0 && card.indexOf("hlkHouse('" + id + "')") > 0) && count(card, ">Keep in Health<") === 4 && count(card, ">→ Household<") === 4, card.replace(/<[^>]*>/g, "|").slice(0, 600));
  ok("…its plain words: what it is, and that nothing changes until a tap", /These health items read like house work\. Keep each one in Health, or move it to Household and pick its room\. Nothing changes until you tap\./.test(card));
  ok("…each row says whose it is (Up for Grabs too), and the room one is already in", /Wipe down the coffee table<span[^>]*> · Up for Grabs</.test(card) && new RegExp("Wipe the counter after a snack<span[^>]*> · " + R('hhWhoName("kid_c")') + " · " + R('hhRoomName("kitchen")').replace(/[+]/g, "\\+") + "<").test(card));
  ok("…never a kept, retired, house or plain health row, nor a word inside a word (vegetables, comfortable)", !/Wipe your glasses|Wipe the table<|Eat your vegetables|Comfortable shoes|Wipe the mirror|Brush teeth|Take your vitamin|Morning tea/.test(card));
  ok("no room picker until → Household is tapped", !/Which room\?/.test(h));
  ok("a person's page has no 🔍 card (the list lives on 📋 Today)", ["kid_b", "mom"].every(p => !/Look at these/.test(draw(A, p))));

  // ── 2. nothing is written until a tap ──
  console.log("2. nothing is written until a tap");
  await w.flush(0);
  const tree0 = J(w.get("")), m0 = w.mark();
  for (const p of ["today", "kid_a", "kid_b", "kid_c", "kid_d", "mom", "dad", "today"]) { draw(A, p); await w.flush(0); }
  draw(A, "today"); R("hlkHouse('g_coffee')"); await w.flush(0);
  h = String(A.ctx.document.getElementById("content").innerHTML);
  const pick = between(h, "Which room?", "</div>");
  ok("→ Household opens her rooms under that row (one button per room, and ✕)", rooms.every(r => pick.indexOf("hlkRoom('g_coffee','" + r + "')") > 0) && /hlkHouse\('g_coffee'\)[^>]*>✕</.test(pick) && count(h, "Which room?") === 1, pick.replace(/<[^>]*>/g, "|"));
  R("hlkHouse('g_coffee')"); await w.flush(0);
  ok("…✕ closes it", !/Which room\?/.test(String(A.ctx.document.getElementById("content").innerHTML)));
  R("hlkHouse('m_sponge')"); R("hlkHouse('h_b_towel')"); await w.flush(0);
  ok("drawing every Health page and opening / closing the room picker: not one write", writesOf(w, m0).length === 0, writesOf(w, m0).slice(0, 4));
  ok("…the database is byte for byte what it was", J(w.get("")) === tree0);
  R('hlkOpen="";');

  // ── 3. Keep in Health ──
  console.log("3. Keep in Health");
  const jobs0 = w.get("household/jobs"), m1 = w.mark();
  draw(A, "today"); R("hlkKeep('h_b_towel')"); await w.flush(0);
  const w1 = writesOf(w, m1).filter(x => x.dev === "devA");
  ok("ONE write: a targeted update of household/jobs/h_b_towel/area and …/room, nothing else", w1.length === 1 && w1[0].op === "update" && w1[0].path === "" && J(w1[0].keys.slice().sort()) === J(["household/jobs/h_b_towel/area", "household/jobs/h_b_towel/room"]), w1);
  ok("…saved: area \"health\", room \"any\" (Not a room)", w.get("household/jobs/h_b_towel/area") === "health" && w.get("household/jobs/h_b_towel/room") === "any");
  { const now = w.get("household/jobs"), exp = JSON.parse(J(jobs0)); exp.h_b_towel.room = "any";
    ok("…every other field of that row, and every other row, is unchanged", J(now) === J(exp)); }
  ok("…it leaves the list on this device and on her other device", R("JSON.stringify(hlkRows())") === J(["h_c_counter", "m_sponge", "g_coffee"]) && B.run("JSON.stringify(hlkRows())") === J(["h_c_counter", "m_sponge", "g_coffee"]) && !/hlkKeep\('h_b_towel'\)/.test(String(A.ctx.document.getElementById("content").innerHTML)));
  ok("…and it is still a health item on its person's page", /Hang up the bath towels/.test(draw(A, "kid_b")));

  // ── 4. → Household, then a room ──
  console.log("4. → Household, then a room");
  const jobs1 = w.get("household/jobs"), m2 = w.mark();
  draw(A, "today"); R("hlkHouse('g_coffee')"); await w.flush(0);
  ok("opening the picker wrote nothing", writesOf(w, m2).length === 0);
  R("hlkRoom('g_coffee','" + ROOM + "')"); await w.flush(0);
  const w2 = writesOf(w, m2).filter(x => x.dev === "devA");
  ok("the room tap: ONE targeted update of household/jobs/g_coffee/area and …/room, nothing else", w2.length === 1 && w2[0].op === "update" && w2[0].path === "" && J(w2[0].keys.slice().sort()) === J(["household/jobs/g_coffee/area", "household/jobs/g_coffee/room"]), w2);
  ok("…saved: area \"cleaning\", room = the room she tapped", w.get("household/jobs/g_coffee/area") === "cleaning" && w.get("household/jobs/g_coffee/room") === ROOM);
  { const now = w.get("household/jobs"), exp = JSON.parse(J(jobs1)); exp.g_coffee.area = "cleaning"; exp.g_coffee.room = ROOM;
    ok("…every other field of that row, and every other row, is unchanged", J(now) === J(exp)); }
  ok("…it is a house chore in that room now (Household reads it there), and off the 🔍 list; the picker is closed", R("hhIsHouse(hhJobs().g_coffee)") === true && R("hhRoomOf(hhJobs().g_coffee)") === ROOM && R("JSON.stringify(hlkRows())") === J(["h_c_counter", "m_sponge"]) && !/Which room\?/.test(String(A.ctx.document.getElementById("content").innerHTML)));
  { const m3 = w.mark(); R("hlkRoom('h_c_counter','kitchen')"); await w.flush(0); const w3 = writesOf(w, m3).filter(x => x.dev === "devA");
    ok("a kid's row with a room already: the tap saves only its area and room", w3.length === 1 && J(w3[0].keys.slice().sort()) === J(["household/jobs/h_c_counter/area", "household/jobs/h_c_counter/room"]) && w.get("household/jobs/h_c_counter/area") === "cleaning" && w.get("household/jobs/h_c_counter/label") === "Wipe the counter after a snack", w3); }

  // ── 5. who and what can save ──
  console.log("5. a dry run, not Mom, and taps that must do nothing");
  { const m4 = w.mark(), t4 = J(w.get(""));
    R('location.search="?dryrun=1";');
    ok("(the dry run is on: _dryRun() is true)", R("_dryRun()") === true);
    R("hlkKeep('m_sponge')"); await w.flush(0);
    ok("a dry run: Keep in Health writes nothing", writesOf(w, m4).length === 0 && J(w.get("")) === t4, writesOf(w, m4).slice(0, 3));
    R('hhJobs().m_sponge.area="health"; delete hhJobs().m_sponge.room;');   // (the dry run changes only this device's copy, as hhSet does)
    R("hlkHouse('m_sponge')"); R("hlkRoom('m_sponge','" + ROOM + "')"); await w.flush(0);
    ok("a dry run: → Household and a room writes nothing", writesOf(w, m4).length === 0 && J(w.get("")) === t4, writesOf(w, m4).slice(0, 3));
    R('location.search=""; hhJobs().m_sponge.area="health"; delete hhJobs().m_sponge.room; hlkOpen="";'); }
  { const m5 = w.mark(), t5 = J(w.get(""));
    R("haMomOff()"); R("hlkKeep('m_sponge')"); R("hlkRoom('m_sponge','" + ROOM + "')"); R("haMomOn()"); await w.flush(0);
    ok("not Mom: neither tap saves", writesOf(w, m5).length === 0 && J(w.get("")) === t5 && w.get("household/jobs/m_sponge/area") === "health");
    R("hlkKeep(\"m_sponge' onx\")"); R("hlkKeep('nobody_here')"); R("hlkKeep('c_d_wipe')"); R("hlkKeep('h_a_teeth')".replace("hlkKeep", "hlkRoom").replace("')", "','" + ROOM + "')"));
    R("hlkRoom('m_sponge','not_a_room')"); R("hlkRoom('m_sponge','')"); R("hlkKeep('h_b_towel')"); await w.flush(0);
    const w5 = writesOf(w, m5);
    ok("an unsafe id, a missing row, a house row, a health row not on the list (Brush teeth), a row already kept, a room that is not hers: nothing", w5.length === 0 && J(w.get("")) === t5, w5); }
  { const D = w.boot("D", "devD", {}); await w.flush(5000); vm.runInContext(HJS, D.ctx, { filename: "health.js" }); const m6 = w.mark();
    D.run("hlkKeep('m_sponge')"); D.run("hlkRoom('m_sponge','" + ROOM + "')"); await w.flush(0);
    ok("a kid's device (not Mom): nothing saved", writesOf(w, m6).filter(x => x.dev === "devD" && /household/.test(J(x))).length === 0 && w.get("household/jobs/m_sponge/area") === "health"); }
  R("hlkRoom('m_sponge','" + ROOM + "')"); R("hlkKeep('h_c_counter')"); await w.flush(0);
  ok("when nothing is left to look at, 📋 Today has no 🔍 card", R("JSON.stringify(hlkRows())") === "[]" && !/Look at these/.test(draw(A, "today")) && /Today’s health items for everyone/.test(draw(A, "today")));
  console.log("\n" + pass + " passed, " + fail + " failed  (" + Math.round((Date.now() - T0) / 1000) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

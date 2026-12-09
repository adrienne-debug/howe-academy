/*
 * 🧹 HHTABS: one Household row with ⋯ More (PLAN_household_tabs_2026-12-05 §4, steps 1–7; her answers 2026-12-08: Q1 "Yes, that row",
 * Q3 "Always Rooms", Q4 "Yes, rename both", Q5 "Yes, drop it"). index.html HHTABS block (inside HOUSEHOLD, right after HSCHED) + marked
 * pieces in renderHousehold and mpGoto; the 🗂 Area / 🚪 Room pages (index.html) and the ☑️ Once page (house.js) are gone.
 *
 * The WHOLE app runs in the vm sandbox (test_fixtures/demo_week_sandbox.js via test_fixtures/house_world.js) on a made-up family
 * (kid_a … kid_d, Mom, Dad; Take over on, the plan ON) with three made-up one-time jobs, and on a made-up kid-free Household edition.
 * "The app before" = index.html + house.js at the merge base with origin/main (before HHTABS lands there); once HHTABS is on main
 * the before-and-after comparisons are skipped (as test_house_schedule_tab skips its merge-base check).
 *   0. the marks: one block in HOUSEHOLD; its pieces; nothing writes or stores; the removed pages are gone and nothing calls them.
 *   1. the row: 🗺 Rooms · 📅 Schedule · 👤 By person · 🧺 Laundry · ⋯ More; ⋯ More's line: 📋 All chores · 🧰 Projects · 🔁 Turns · 🔗 Linked (HLINKS, 2026-12-08) · 🪜 Levels.
 *   2. Household opens on 🗺 Rooms: a page load and every new open from another Mom's Day page.
 *   3. 🚪 Room, 🗂 Area, 📈 Habits and ☑️ Once are gone from the row; an old view name lands on 🗺 Rooms.
 *   4. every control of a removed page has its home (the chore card, 🔍 Checks, 🏠 Whole house, 📋 All chores, By person ▸ Habits,
 *      each room's 📝 To do).
 *   5. the new names show; the old ones are gone.
 *   6. every page that stays, every person's 👤 By person page, every kid's lists, Mom's and Dad's: the same as before.
 *   7. nothing written: no database write, no browser storage beyond the app before's.
 *   8. the kid-free Household edition: the same row, no 🔁 Turns.
 * No real family's names or dates.   run: node test_house_tabs_more.js     (HHTABS_INDEX / HHTABS_HOUSE: other copies, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = process.env.HHTABS_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const HJS = fs.readFileSync(process.env.HHTABS_HOUSE || path.join(__dirname, "house.js"), "utf8");
let pass = 0, fail = 0, skipped = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;
const code = s => s.replace(/(^|[^:\\'"])\/\/[^\n]*/g, "$1");   // comments out (a "//" inside a URL string stays)

// the app before: the merge base, while HHTABS is not on main yet (in a bundle, the tree HHTABS was merged onto)
const BASE = (function () { const run = c => cp.execSync(c, { cwd: __dirname, maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "ignore"] }).toString();
  try { if (/\/\/ HHTABS_START/.test(run("git show origin/main:index.html"))) return { skip: "HHTABS is on main already" };
    let mb = run("git merge-base HEAD origin/main").trim();
    // a bundle branch (2026-12-08): HHTABS joined last, as a merge, on top of other pieces not on main yet; "the app before" is then
    // that merge's first parent (every other piece in, HHTABS not), found as the oldest first-parent commit that has HHTABS_START.
    const fp = run("git rev-list --first-parent HEAD ^" + mb).trim().split("\n").filter(Boolean).reverse();
    const first = fp.find(c => /\/\/ HHTABS_START/.test(run("git show " + c + ":index.html")));
    if (first) { const par = run("git rev-list --parents -n 1 " + first).trim().split(" "); if (par.length > 2) mb = par[1]; }
    return { mb, idx: run("git show " + mb + ":index.html"), hjs: run("git show " + mb + ":house.js") }; }
  catch (e) { return { skip: "no git or no origin/main here" }; } })();
const BASE_PATH = path.join(os.tmpdir(), "house_tabs_base_" + process.pid + ".html");
if (BASE.idx) { fs.writeFileSync(BASE_PATH, BASE.idx); process.on("exit", () => { try { fs.unlinkSync(BASE_PATH); } catch (e) { } }); }
const withB = (name, fn) => { if (!BASE.idx) { skipped++; console.log("  skip- " + name + " (" + BASE.skip + ")"); return; } fn(); };

// ── 0. the marks ──
console.log("0. the marks");
const blk = SRC.slice(SRC.indexOf("// HHTABS_START"), SRC.indexOf("// HHTABS_END"));
const hh = SRC.slice(SRC.indexOf("// HOUSEHOLD_START"), SRC.indexOf("// HOUSEHOLD_END"));
ok("one HHTABS block, inside HOUSEHOLD, right after HSCHED_END and right before renderHousehold", count(SRC, "// HHTABS_START") === 1 && count(SRC, "// HHTABS_END") === 1 && SRC.indexOf("// HSCHED_END\n// HHTABS_START") >= 0 && SRC.indexOf("// HHTABS_END\nfunction renderHousehold(el){") >= 0 && hh.indexOf("// HHTABS_START") >= 0);
ok("her answers and the date are in the block", ["2026-12-08", "Yes, that row", "Always Rooms", "Yes, rename both", "Yes, drop it"].every(s => blk.replace(/\n\/\/ /g, " ").indexOf(s) >= 0));
{ const pieces = (SRC.match(/\/\*HHTABS\*\/(?:(?!\/\*HHTABS)[\s\S])*?\/\*HHTABS_\*\//g) || []);
  ok("two marked pieces outside the block: renderHousehold's old-name landing and mpGoto's new open", pieces.length === 2 && /hhtLand\(\)/.test(pieces[0]) && /hhtFresh\(\)/.test(pieces[1]) && SRC.indexOf("function mpGoto(v){ /*HHTABS*/") >= 0, pieces);
  ok("nothing here writes or stores: no db, no set/update/remove, no storage, no timers", !/\bdb\b|\.set\(|\.update\(|\.remove\(|HA_LS|localStorage|sessionStorage|setTimeout|setInterval|transaction/.test(code(blk) + pieces.join("\n")));
  const mine = (blk.match(/function (\w+)/g) || []).map(s => s.slice(9)).concat(["hhtMore", "HHT_MORE", "HHT_GONE"]);
  const rest = SRC.replace(blk, ""), clash = mine.filter(n => new RegExp("\\b(function|let|const|var) " + n + "\\b").test(HJS) || new RegExp("\\b(function|let|const|var) " + n + "\\b").test(rest));
  ok("its names (" + mine.join(", ") + ") are defined nowhere else, in index.html or house.js", mine.length === 10 && clash.length === 0, clash);
  ok("house.js never names them (an older index.html with this house.js still draws)", !/\bhht[A-Z]|HHT_/.test(code(HJS))); }
const GONE = ["hhAreaHTML", "hhRoomHTML", "hhRoomViewNote", "hhRoomViewFloor", "hhRoomCycle", "hhPersonHeadHTML", "hhOpenArea", "hhOpenRoom", "hhOnceHTML", "hhOnceRows"];
{ const app = [INDEX].concat(fs.readdirSync(__dirname).filter(f => /\.js$/.test(f) && !/^test_|^vendor-|^perf_budget/.test(f)).map(f => path.join(__dirname, f)));
  const left = []; app.forEach(f => { const s = code(f === INDEX ? SRC : path.basename(f) === "house.js" ? HJS : fs.readFileSync(f, "utf8")); GONE.forEach(n => { if (new RegExp("\\b" + n + "\\b").test(s)) left.push(path.basename(f) + ":" + n); }); });
  ok("the removed pages' code (" + GONE.join(", ") + ") is gone, and no app file calls it", left.length === 0, left); }
if (!process.env.HHTABS_INDEX && !process.env.HHTABS_HOUSE) withB("test_fixtures/house_tabs_out.js takes HHTABS back out: the tree it grew from, index.html and house.js byte for byte", () => {
  const HHT = require(path.join(__dirname, "test_fixtures", "house_tabs_out.js")); let a = "", b = "";
  try { a = HHT.out(SRC); b = HHT.outHouse(HJS); } catch (e) { a = String(e); }
  ok("test_fixtures/house_tabs_out.js takes HHTABS back out: the tree it grew from (" + BASE.mb.slice(0, 8) + "), index.html and house.js byte for byte", a === BASE.idx && b === BASE.hjs, a.slice(0, 200)); });
ok("what other pages use stays: Review's row and slot folds, the sort chip, the Once taps, the Habits dots", ["function hhRowHTML(", "function hhRowsBySlotHTML(", "function hhSlotHeadHTML(", "function hhSortChipHTML(", "function hhHabitsHTML(only)", "function hhHabitRowHTML("].every(s => SRC.indexOf(s) >= 0) && ["function hhOnceSend(", "function hhOnceHold(", "function _hhOnceSendBtns(", "function hoTap("].every(s => HJS.indexOf(s) >= 0));
ok("no 🔀 anywhere in index.html; no em dash in the new code's words", SRC.indexOf("\u{1F500}") < 0 && !/—/.test((code(blk).match(/"[^"\n]*"|'[^'\n]*'/g) || []).join(" ")));

// ── the worlds ──
const K = o => Object.assign({ src: { kind: "routine" }, status: "active", area: "cleaning", verdict: "", note: "", level: 1 }, o);
const ONCE = {   // three made-up one-time jobs in the kitchen: waiting, sent, finished
  o_wait: K({ label: "Clean out the junk drawer", emoji: "🗄", who: "mom", slot: "", cad: "once", hold: true, room: "kitchen", minutes: 20, can: ["mom", "kid_a"], src: { kind: "momChore", id: "o_wait" }, ts: 1 }),
  o_sent: K({ label: "Wipe the cabinet doors", emoji: "🧽", who: "kid_a", slot: "chores", cad: "once", hold: false, from: "2026-11-16", room: "kitchen", minutes: 10, pts: 5, can: ["kid_a"], order: 9, ts: 2 }),
  o_done: K({ label: "Defrost the freezer", emoji: "🧊", who: "mom", slot: "", cad: "once", status: "retired", verdict: "retire", done: "2026-11-12", room: "kitchen", minutes: 30, src: { kind: "momChore", id: "o_done" }, ts: 3 })
};
const SETV = 'tab="moms-plan"; momDayIn=true; momSchedView=false; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId=""; hwKey=""; hwWk=0; hwDay="";';
async function dev(w, name, index, hjs) {
  const d = S.bootDevice({ name, dev: "dev_" + name, db: w.db, clock: w.clock, sched: w.sched, family: HW.FX.family, indexPath: index, globals: { Math: (() => { let x = 4242; const M = Object.create(Math); M.random = () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; return M; })() } });
  d.momOn(); await w.flush(5000); vm.runInContext(hjs, d.ctx, { filename: "house.js" }); try { d.run("rlHistReady()"); } catch (e) { } await w.flush(5000);
  d.run("mwToast=function(){}; var event={stopPropagation:function(){},preventDefault:function(){},target:{value:'',checked:false}};");
  return d;
}
const content = d => d.ctx.document.getElementById("content");
const page = d => String(content(d).innerHTML);
const draw = (d, v, pre) => { const c = content(d); try { c.innerHTML = ""; d.run(SETV + (pre || "") + ' hhView="' + v + '";'); d.run('renderMomsPlan(document.getElementById("content"))'); return page(d); } catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); } };
const redraw = d => { const c = content(d); c.innerHTML = ""; d.run('renderMomsPlan(document.getElementById("content"))'); return page(d); };
const ROW0 = '<div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px 0">';
const MORE0 = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 12px 0;padding:6px 8px;background:#f1f5f9;border-radius:16px">';
const divOf = (h, start) => { const a = h.indexOf(start); return a < 0 ? "" : h.slice(a, h.indexOf("</div>", a) + 6); };
const btns = r => (r.match(/<button[^>]*>[^<]*<\/button>/g) || []).map(b => ({ label: b.replace(/^<button[^>]*>|<\/button>$/g, "").replace(/ 🔴$/, ""), tap: (b.match(/onclick="([^"]*)"/) || [])[1], lit: /border:1.5px solid #2B7A78/.test(b), html: b }));
const mainOf = h => btns(divOf(h, ROW0)), moreOf = h => btns(divOf(h, MORE0));
const allOf = h => mainOf(h).concat(moreOf(h));
const strip = h => { [ROW0, MORE0].forEach(s => { const r = divOf(h, s); if (r) h = h.replace(r, "«ROW»"); }); return h.replace("«ROW»«ROW»", "«ROW»"); };   // the page without its chip rows
const labels = a => a.map(c => c.label), lit = h => labels(allOf(h).filter(c => c.lit));
const unq = s => String(s || "").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const tap = (d, js) => { d.run(unq(js)); return page(d); };
const view = d => d.run("hhView");
const taps = h => (h.match(/onclick="[^"]*"/g) || []).map(s => unq(s.slice(9, -1)));
const MAIN = ["🗺 Rooms", "📅 Schedule", "👤 By person", "🧺 Laundry", "⋯ More"], MORE = ["📋 All chores", "🧰 Projects", "🔁 Turns", "🔗 Linked", "🪜 Levels"];   // 🔗 Linked: HLINKS (2026-12-08)
const OLD = ["🚪 Room", "🗂 Area", "📈 Habits", "☑️ Once", "📋 Review", "🔁 Rotations", "🍳 Kitchen", "📆 Week", "📅 Today"];
const KEPT = ["rooms", "today", "week", "person", "laundry", "review", "proj", "rot", "levels"];
const RESET = 'hhOpenPerson={}; hhOpenWho=""; hpSel="kid_a"; hcRm={}; hhtMore=false; hhSortNeed=false; hhEditId=""; hhPick="";';   // the same folds on both devices
const OPEN_ALL = 'hhOpenPerson=new Proxy({},{get:function(){ return true; },set:function(){ return true; }});';

(async function () {
  const T0 = Date.now();
  const hh0 = HW.household("on"); Object.assign(hh0.jobs, JSON.parse(J(ONCE)));
  const w = await HW.world({ household: hh0 });
  await w.at(2026, 11, 18, 9, 0);   // a Wednesday
  const A = await dev(w, "now", INDEX, HJS), B = BASE.idx ? await dev(w, "before", BASE_PATH, BASE.hjs) : null;

  // ── 1. the row ──
  console.log("1. the row and ⋯ More");
  { let h = draw(A, "rooms"), m = mainOf(h);
    ok("the row: " + MAIN.join(" · ") + " (" + labels(m).join(" · ") + ")", J(labels(m)) === J(MAIN), labels(m));
    ok("its taps: hhtGo('rooms'), hhtSched(), hhtGo('person'), hhtGo('laundry'), hhtMoreTap()", J(m.map(c => c.tap)) === J(["hhtGo('rooms')", "hhtSched()", "hhtGo('person')", "hhtGo('laundry')", "hhtMoreTap()"]));
    ok("⋯ More's line is shut on 🗺 Rooms; only 🗺 Rooms is lit", moreOf(h).length === 0 && J(lit(h)) === J(["🗺 Rooms"]));
    h = tap(A, "hhtMoreTap()"); const mo = moreOf(h);
    ok("⋯ More opens a second line: " + MORE.join(" · ") + " (" + labels(mo).join(" · ") + ")", J(labels(mo)) === J(MORE) && view(A) === "rooms", labels(mo));
    ok("the line sits right under the row", h.indexOf(divOf(h, ROW0) + MORE0) >= 0);
    ok("its taps: hhGo('review'), hhGo('proj'), hhGo('rot'), hhGo('links'), hhGo('levels')", J(mo.map(c => c.tap)) === J(["hhGo('review')", "hhGo('proj')", "hhGo('rot')", "hhGo('links')", "hhGo('levels')"]));
    ok("opening the line changes no view: 🗺 Rooms still lit, ⋯ More not lit, the page the same", J(lit(h)) === J(["🗺 Rooms"]) && strip(h) === strip(draw(A, "rooms", "hhtMore=true;")));
    draw(A, "rooms", "hhtMore=true;"); h = tap(A, "hhtMoreTap()"); ok("⋯ More again shuts the line", moreOf(h).length === 0 && view(A) === "rooms");
    tap(A, "hhtMoreTap()"); h = tap(A, moreOf(page(A))[0].tap);
    ok("⋯ More ▸ 📋 All chores: that page, the line open, ⋯ More and 📋 All chores lit", view(A) === "review" && moreOf(h).length === 5 && J(lit(h)) === J(["⋯ More", "📋 All chores"]));
    HW && ["review", "proj", "rot", "links", "levels"].forEach((v, i) => { const x = draw(A, v); ok("on " + MORE[i] + ": the line open, ⋯ More and " + MORE[i] + " lit (nothing else)", J(labels(moreOf(x))) === J(MORE) && J(lit(x)) === J(["⋯ More", MORE[i]]), lit(x)); });
    draw(A, "levels"); h = tap(A, "hhtMoreTap()"); ok("⋯ More tapped on a ⋯ More page: nothing changes (the line stays open)", view(A) === "levels" && moreOf(h).length === 5);
    h = tap(A, "hhtGo('rooms')"); ok("from a ⋯ More page, 🗺 Rooms shuts the line", view(A) === "rooms" && moreOf(h).length === 0);
    draw(A, "rooms"); tap(A, "hhtMoreTap()"); h = tap(A, "hhtGo('person')"); ok("a main chip with the line open goes there and shuts it", view(A) === "person" && moreOf(h).length === 0);
    draw(A, "rooms"); tap(A, "hhtMoreTap()"); h = tap(A, "hhtSched()"); ok("📅 Schedule with the line open: Schedule, line shut", (view(A) === "today" || view(A) === "week") && moreOf(h).length === 0);
    [["rooms", "🗺 Rooms"], ["today", "📅 Schedule"], ["week", "📅 Schedule"], ["person", "👤 By person"], ["laundry", "🧺 Laundry"]].forEach(p => { const x = draw(A, p[0]); ok("on " + p[0] + ": only " + p[1] + " lit, no line", J(lit(x)) === J([p[1]]) && moreOf(x).length === 0, lit(x)); });
    draw(A, "today"); tap(A, "hschSet('week')"); tap(A, "hhtGo('rooms')"); h = tap(A, "hhtSched()"); ok("📅 Schedule still comes back to the view picked last (Week)", view(A) === "week");
    withB("every chip draws as before but for its tap (unlit and lit)", () => {
      const sw = (c, b) => c.html.replace(c.tap, b.tap) === b.html;
      const bR = mainOf(draw(B, "review")), aR = allOf(draw(A, "review"));
      const pairs = [["🗺 Rooms", "🗺 Rooms"], ["👤 By person", "👤 By person"], ["🧺 Laundry", "🧺 Laundry"], ["📅 Schedule", "📅 Schedule"], ["📋 All chores", "📋 Review"], ["🧰 Projects", "🧰 Projects"], ["🔁 Turns", "🔁 Rotations"], ["🪜 Levels", "🪜 Levels"]];
      const bad = pairs.filter(p => { const a = aR.find(c => c.label === p[0]), b = bR.find(c => c.label === p[1]); return !a || !b || !sw({ html: a.html.replace(p[0], p[1]), tap: a.tap }, b); });
      ok("every chip draws as before but for its tap and new name (" + pairs.length + " chips, 📋 All chores lit)", bad.length === 0, bad); }); }

  // ── 2. Household opens on 🗺 Rooms ──
  console.log("2. Household opens on 🗺 Rooms");
  { ok("a page load starts on 🗺 Rooms (let hhView=\"rooms\")", /let hhView="rooms";/.test(SRC) && !/let hhView="review"/.test(SRC));
    const w2 = await HW.world({ household: JSON.parse(J(hh0)) }); await w2.at(2026, 11, 18, 9, 0); const F = await dev(w2, "fresh", INDEX, HJS);
    ok("a device just started holds hhView \"rooms\" before anything is tapped", F.run("hhView") === "rooms");
    F.run('tab="moms-plan"; momDayIn=true; momSchedView=false; mpSubView="plan";'); F.run('mpGoto("house")');
    let h = page(F); ok("a device just started, 🧹 Household tapped: 🗺 Rooms, lit, no line", view(F) === "rooms" && J(lit(h)) === J(["🗺 Rooms"]) && moreOf(h).length === 0 && h.indexOf("🏠 Whole house") >= 0);
    for (const v of ["review", "levels", "proj", "rot", "today", "week", "person", "laundry"]) {
      draw(A, v, v === "rooms" ? "" : "hhtMore=true;"); A.run('mpGoto("plan")'); A.run('mpGoto("house")'); h = page(A);
      ok("left on " + v + ", back by 🧹 Household → 🗺 Rooms, line shut", view(A) === "rooms" && J(lit(h)) === J(["🗺 Rooms"]) && moreOf(h).length === 0, [view(A), lit(h)]); }
    draw(A, "rooms"); A.run("hhtMoreTap()"); A.run('mpGoto("plan")'); A.run('mpGoto("house")'); ok("left with only the line open: it is shut on the new open", moreOf(page(A)).length === 0);
    draw(A, "levels"); A.run('mpGoto("house")'); ok("🧹 Household tapped while already on Household: the page stays (as before)", view(A) === "levels");
    draw(A, "rooms"); A.run('mpGoto("plan")'); A.run('hcGo("c_b_mop")'); ok("✎ on a chore elsewhere still opens its card on 🗺 Rooms", view(A) === "rooms" && A.run("hcId") === "c_b_mop");
    A.run('hcId=""; mpGoto("plan"); laundryNowOpen()'); ok("🔴 laundry's way in still opens 🧺 Laundry", view(A) === "laundry" && J(lit(page(A))) === J(["🧺 Laundry"]));
    withB("the first page is the app before's 🗺 Rooms page", () => ok("the first page is the app before's 🗺 Rooms page (chip rows aside)", strip(page(F).replace(/<div[^>]*hcCard[\s\S]*$/, "")) === strip(draw(B, "rooms")) || strip(page(F)) === strip(draw(B, "rooms")))); }

  // ── 3. the four chips are gone ──
  console.log("3. 🚪 Room, 🗂 Area, 📈 Habits, ☑️ Once: gone");
  { const bad = KEPT.filter(v => { const x = draw(A, v, "hhtMore=true;"), l = labels(allOf(x)); return l.some(s => OLD.indexOf(s) >= 0) || l.length !== 10; });
    ok("no old chip on any page, with ⋯ More open (" + KEPT.length + " pages, 10 chips each)", bad.length === 0, bad);
    withB("the app before had them", () => { const l = labels(mainOf(draw(B, "review"))); ok("the app before had them (" + l.join(" · ") + ")", ["🚪 Room", "🗂 Area", "📈 Habits", "☑️ Once"].every(s => l.indexOf(s) >= 0)); });
    const home = strip(draw(A, "rooms"));
    ["room", "area", "habits", "once"].forEach(v => { const x = draw(A, v); ok("hhView \"" + v + "\" set by older code → 🗺 Rooms", view(A) === "rooms" && strip(x) === home && J(lit(x)) === J(["🗺 Rooms"])); });
    ok("the sort chip shows on 📋 All chores only", /hhSortToggle\(\)/.test(draw(A, "review")) && !/hhSortToggle\(\)/.test(draw(A, "rooms"))); }

  // ── 4. every control has its home ──
  console.log("4. every control of a removed page has its home");
  { const J0 = JSON.parse(A.run("JSON.stringify(Object.keys(hhJobs()))"));
    // the chore card ▸ Room (🚪 Room's picker), Area, the row's controls
    A.run(SETV + 'hhView="rooms"; hcOpen("c_a_vac")'); const card = A.run("hcCardHTML()"), rooms = JSON.parse(A.run("JSON.stringify(hhRoomList().map(function(r){ return r[1]; }))"));
    ok("the chore card has Room, with every room (🚪 Room's picker)", />Room</.test(card) && rooms.every(r => card.indexOf(r.replace(/&/g, "&amp;").replace(/'/g, "&#39;")) >= 0 || card.indexOf(r) >= 0), rooms.filter(r => card.indexOf(r) < 0));
    ok("…and Area (🗂 Area's grouping is the card's Area)", />Area</.test(card));
    withB("the card is the app before's card", () => { B.run(SETV + 'hhView="rooms"; hcOpen("c_a_vac")'); ok("the card is the app before's card, byte for byte", card === B.run("hcCardHTML()")); B.run('hcId=""'); });
    A.run('hcId=""');
    // "no weekly job owns this room" → that room's 🔍 Checks
    const roomIds = JSON.parse(A.run("JSON.stringify(hhRoomList().map(function(r){ return r[0]; }).filter(function(r){ return r!=='any'; }))"));
    const flagged = roomIds.filter(r => { const x = draw(A, "rooms", 'hhRmSel="' + r + '"; hcRm["' + r + '|checks"]=true;'); return /No weekly chore owns this room/.test(x); });
    ok("🔍 Checks says \"No weekly chore owns this room\" (" + flagged.length + " rooms)", flagged.length >= 1);
    withB("the same rooms the app before's 🚪 Room flagged", () => { const old = draw(B, "room"), names = JSON.parse(B.run("JSON.stringify(hhRoomList().filter(function(r){ return r[0]!=='any'; }).map(function(r){ return [r[0],r[1]]; }))"));
      const was = names.filter(n => { const i = old.indexOf(">" + n[1].replace(/&/g, "&amp;").replace(/'/g, "&#39;") + "</span>"); if (i < 0) return false; const j = old.indexOf(">" + "</span>", i); const end = old.indexOf('<span style="flex:1">', i); return old.slice(i, end).indexOf("no weekly job owns this room") >= 0; }).map(n => n[0]);
      ok("…for each room the old 🚪 Room page flagged (" + was.join(", ") + ")", was.length >= 1 && was.every(r => flagged.indexOf(r) >= 0), [was, flagged]); });
    ok("🏠 Whole house lists every room, most behind first (🚪 Room's sort)", /🏠 Whole house <span[^>]*>most behind first/.test(draw(A, "rooms")));
    // 🗂 Area's and 🚪 Room's row controls → 📋 All chores and the card
    const fold = t => /^hhOpen(Area|Room)=|^hhPersonToggle\('(area|room)'|^hhRender|^hhSortToggle/.test(t);
    const rev = draw(A, "review", OPEN_ALL + 'hhOpenWho="";'), revAll = ["kid_a", "kid_b", "kid_c", "kid_d", "mom", "dad", "grab"].map(p => draw(A, "review", OPEN_ALL + 'hhOpenWho="' + p + '";')).join("\n");
    ok("📋 All chores lists every chore with its controls (area, give, edit, delete for good, keep / change / retire)", J0.filter(id => !/hhPickToggle\('/.test(revAll) || revAll.indexOf("hhPickToggle('" + id + "','area')") < 0 || revAll.indexOf("hhDeleteForGood('" + id + "')") < 0).length === 0 && rev.length > 0, J0.filter(id => revAll.indexOf("hhPickToggle('" + id + "','area')") < 0));
    withB("every tap of 🗂 Area and 🚪 Room is on 📋 All chores or the chore card", () => {
      const areaT = ["health", "animals", "pickup", "cleaning"].map(a => strip(draw(B, "area", OPEN_ALL + 'hhOpenArea="' + a + '";'))).join("\n"), roomT = roomIds.concat(["any"]).map(r => strip(draw(B, "room", OPEN_ALL + 'hhOpenRoom="' + r + '";'))).join("\n");
      const have = new Set(taps(revAll)); const lost = taps(strip(areaT)).filter(t => !fold(t) && !have.has(t));
      ok("every tap on the old 🗂 Area page (" + new Set(taps(strip(areaT)).filter(t => !fold(t))).size + ") is on 📋 All chores", lost.length === 0, [...new Set(lost)].slice(0, 8));
      const rl = taps(strip(roomT)).filter(t => !fold(t) && !have.has(t)), byCard = rl.filter(t => /^hhPickToggle\('[^']+','room'\)$/.test(t)), other = rl.filter(t => byCard.indexOf(t) < 0);
      ok("every tap on the old 🚪 Room page is on 📋 All chores, but its room picker (" + new Set(byCard).size + " rows), which is the chore card's Room", other.length === 0 && byCard.every(t => { const id = t.match(/^hhPickToggle\('([^']+)'/)[1]; A.run('hcOpen("' + id + '")'); const c = A.run("hcCardHTML()"); A.run('hcId=""'); return />Room</.test(c); }), [...new Set(other)].slice(0, 8)); });
    // 📈 Habits → 👤 By person ▸ Habits
    const people = JSON.parse(A.run("JSON.stringify(HH_WHO.filter(function(w){ return w!=='grab'; }))"));
    const CARD0 = '<div style="background:#fff;border-radius:12px;box-shadow:0 2px 10px rgba(43,122,120,0.10);margin-bottom:10px;overflow:hidden"><div style="padding:9px 12px;border-left:4px solid';
    const cardsOf = s => { const i = s.indexOf(CARD0); return i < 0 ? "" : s.slice(i); };
    const per = people.map(p => { const x = draw(A, "person", OPEN_ALL + 'hpSel="' + p + '";'), mine = A.run(OPEN_ALL + "hhHabitsHTML(" + J(p) + ")"); return { p, inPage: x.indexOf('📈 Habits</div>' + mine) >= 0, cards: cardsOf(mine) }; });
    ok("👤 By person ▸ Habits on every person's page (" + people.join(", ") + ")", per.every(x => x.inPage), per.filter(x => !x.inPage).map(x => x.p));
    withB("together they are the old family-wide 📈 Habits page", () => { const old = draw(B, "habits", OPEN_ALL);
      const got = per.map(x => x.cards).join("");   // the old page: its cards, then the page's own two closing tags
      ok("each person's Habits = their card on the old 📈 Habits page; together, the whole page (" + (got.match(/🔥/g) || []).length + " dailies)", got.length > 1000 && cardsOf(old).indexOf(got) === 0 && cardsOf(old).slice(got.length) === "</div></div>" && (got.match(/🔥/g) || []).length === (cardsOf(old).match(/🔥/g) || []).length); });
    // ☑️ Once → each room's 📝 To do and 🏠 Whole house ▸ 📝 To do; finished → 📋 All chores
    const kit = draw(A, "rooms", 'hhRmSel="kitchen";'), whole = draw(A, "rooms", 'hhRmSel="";');
    ok("the waiting job: Send to… on the Kitchen's 📝 To do and on 🏠 Whole house ▸ 📝 To do", ["hhOnceSend('o_wait','mom')", "hhOnceSend('o_wait','kid_a')"].every(t => taps(kit).indexOf(t) >= 0 && taps(whole).indexOf(t) >= 0));
    ok("the sent job: ⏸ Back to the pile on both", taps(kit).indexOf("hhOnceHold('o_sent')") >= 0 && taps(whole).indexOf("hhOnceHold('o_sent')") >= 0);
    const doneRow = draw(A, "review", OPEN_ALL + 'hhOpenWho="mom";');
    ok("the finished job is a greyed, crossed-out row on 📋 All chores, with ↩ / 🗑 there", /text-decoration:line-through">Defrost the freezer</.test(doneRow) && doneRow.indexOf("hhDeleteForGood('o_done')") >= 0);
    withB("every tap on the old ☑️ Once page is on a room's To do or Whole house", () => { const old = strip(draw(B, "once")), have = new Set(taps(kit).concat(taps(whole), taps(doneRow)));
      const lost = taps(old).filter(t => !have.has(t)); ok("every tap on the old ☑️ Once page (" + new Set(taps(old)).size + ") is on the Kitchen's or 🏠 Whole house's 📝 To do, or (✓ Done) on 📋 All chores", lost.length === 0 && taps(old).length >= 4, [...new Set(lost)]); }); }

  // ── 5. the names ──
  console.log("5. the new names");
  { const h = draw(A, "review"); ok("📋 All chores and 🔁 Turns on the line; no 📋 Review, no 🔁 Rotations", labels(moreOf(h)).indexOf("📋 All chores") >= 0 && labels(moreOf(h)).indexOf("🔁 Turns") >= 0 && !/📋 Review|🔁 Rotations/.test(divOf(h, ROW0) + divOf(h, MORE0)));
    A.run(SETV + 'hhView="rooms"; hcOpen("p_a_pick")'); const c = A.run("hcCardHTML()"); A.run('hcId=""');
    ok("a rotation chore's card: its button to the page says 🔁 Turns", c.indexOf("hhGo('rot')") >= 0 && /'🔁 Turns'|>🔁 Turns</.test(c) && !/🔁 Rotations/.test(c));
    const words = s => (code(s).match(/"[^"\n]*"|'[^'\n]*'/g) || []).join(" ");
    ok("no \"📋 Review\" or \"🔁 Rotations\" left in the app's words (index.html, house.js)", !/📋 Review|🔁 Rotations/.test(words(SRC) + words(HJS)));
    ok("the notes that name the page say 📋 All chores (Bring in…, the retire question)", count(SRC, "Bring in every chore on 📋 All chores first") === 6 && count(HJS, "Bring in every chore on 📋 All chores first") === 2 && SRC.indexOf("Household ▸ ⋯ More ▸ 📋 All chores") >= 0); }

  // ── 6. the same as before ──
  console.log("6. every page that stays, every person, every list: as before");
  withB("pages, people, lists", () => {
    const diff = []; KEPT.forEach(v => { const a = draw(A, v, RESET), b = draw(B, v, RESET); if (strip(a) !== strip(b) || a.indexOf("ERROR") === 0) diff.push(v); });
    ok("every page that stays (" + KEPT.join(", ") + "): the same page, chip rows aside", diff.length === 0, diff);
    const rd = ["kitchen", "living", "boys", "any", "__none"].filter(r => strip(draw(A, "rooms", RESET + 'hhRmSel="' + r + '";')) !== strip(draw(B, "rooms", RESET + 'hhRmSel="' + r + '";')));
    ok("🗺 Rooms, room by room: the same", rd.length === 0, rd);
    const people = JSON.parse(A.run("JSON.stringify(HH_WHO.filter(function(w){ return w!=='grab'; }))"));
    const pd = people.filter(p => strip(draw(A, "person", RESET + 'hpSel="' + p + '";')) !== strip(draw(B, "person", RESET + 'hpSel="' + p + '";')));
    ok("👤 By person, every person (" + people.join(", ") + "): the same page", people.length >= 6 && pd.length === 0, pd);
    const LA = HW.lists(A), LB = HW.lists(B); ok("every kid's lists (four lists raw + each day), Mom's and Dad's: the same", J(LA) === J(LB) && Object.keys(LA).length > 10 && J(LA).indexOf("Wipe the cabinet doors") >= 0);
    const t = (d, js) => { const c = content(d); c.innerHTML = ""; d.run(js); return page(d); };
    ok("🏡 Home Base draws the same", t(A, 'tab="moms-plan"; mpSubView="plan"; renderMomsPlan(document.getElementById("content"))') === t(B, 'tab="moms-plan"; mpSubView="plan"; renderMomsPlan(document.getElementById("content"))')); });

  // ── 7. nothing written ──
  console.log("7. nothing written");
  { const spyOn = (d, log) => { const spy = o => { if (!o || !o.setItem || o.__spied) return; o.__spied = 1; const s0 = o.setItem.bind(o), r0 = o.removeItem.bind(o); o.setItem = (k, v) => { log.push(String(k)); return s0(k, v); }; o.removeItem = k => { log.push("rm:" + String(k)); return r0(k); }; };
      spy(d.ctx.localStorage); spy(d.ctx.sessionStorage); try { const H = d.run("typeof HA_LS!=='undefined'?HA_LS:null"); if (H) spy(H); } catch (e) { } };
    const la = []; spyOn(A, la); draw(A, "rooms"); await w.flush(2000); const m = w.mark(); la.length = 0;
    tap(A, "hhtMoreTap()"); tap(A, "hhGo('review')"); tap(A, "hhGo('proj')"); tap(A, "hhGo('rot')"); tap(A, "hhGo('levels')"); tap(A, "hhtMoreTap()"); tap(A, "hhtGo('person')"); tap(A, "hhtGo('laundry')"); tap(A, "hhtSched()"); tap(A, "hhtGo('rooms')");
    A.run('mpGoto("plan")'); A.run('mpGoto("house")'); ["room", "area", "habits", "once"].forEach(v => draw(A, v));
    await w.flush(5000);
    ok("no database write on any tap, open or old-name landing", w.since(m).length === 0, w.since(m).slice(0, 5));
    ok("no browser storage key of its own (no view, no ⋯ More remembered)", !la.some(k => /hht|hhView|more|tab_house/i.test(k)), la);
    withB("no browser storage beyond what the app before stores for the same pages", () => { const lb = []; spyOn(B, lb); draw(B, "review"); lb.length = 0;
      ["review", "proj", "rot", "levels", "person", "laundry", "today", "rooms"].forEach(v => tap(B, "hhGo('" + v + "')")); B.run('mpGoto("plan")'); B.run('mpGoto("house")'); draw(B, "rooms");
      const u = a => [...new Set(a)].sort(); ok("no browser storage beyond what the app before stores for the same pages", u(la).every(k => u(lb).indexOf(k) >= 0), [u(la), u(lb)]); }); }

  // ── 8. the kid-free Household edition ──
  console.log("8. the kid-free Household edition");
  { const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
    const FAM = { familyId: "fernhollow", familyName: "Fernhollow Home", kind: "household", roster: [], adults: { mom: "Marigold" }, firebase: FB };
    const DEC = new Date(2026, 11, 2, 9, 0, 0).getTime();
    const rooms = { kitchen: { name: "Kitchen", emoji: "🍳", floor: "main", order: 0, kind: "kitchen" }, bath: { name: "Bathroom", emoji: "🚽", floor: "main", order: 1, kind: "bathroom" } };
    const job = (label, cad, id) => ({ label, who: "mom", room: "kitchen", cad, slot: "", pts: 0, area: "cleaning", src: { kind: "momChore", id }, status: "active", verdict: "", note: "", level: 1 });
    const tree = { household: { rooms, floors: { main: { name: "Main floor", order: 0 } }, meta: { setup: { v: 1, step: "done", startedAt: DEC, doneAt: DEC, passed: { kitchen: true, bath: true } }, takeover: DEC }, jobs: { f1: job("Wipe the counters", "daily", "f1"), f2: job("Mop the floor", "wk:3", "f2") } } };
    const clock = S.makeClock(new Date(2026, 11, 8, 10, 0, 0).getTime()); clock.boot = clock.now; const sched = S.makeScheduler(clock);
    const db = S.makeDb(JSON.parse(J(tree)), clock, sched);
    const mk = async (ix, hj, nm) => { const d = S.bootDevice({ name: nm, dev: "dev_" + nm, db, clock, sched, family: FAM, indexPath: ix }); await sched.run(clock.now + 3000); d.momOn(); await sched.run(clock.now + 3000); vm.runInContext(hj, d.ctx, { filename: "house.js" }); try { d.run("rlHistReady()"); } catch (e) { } await sched.run(clock.now + 3000); d.run("mwToast=function(){};"); return d; };
    const a = await mk(INDEX, HJS, "hfA"), h = draw(a, "review"), all = labels(allOf(h));
    ok("the same row and ⋯ More, without 🔁 Turns (" + all.join(" · ") + ")", J(labels(mainOf(h))) === J(MAIN) && J(labels(moreOf(h))) === J(["📋 All chores", "🧰 Projects", "🔗 Linked", "🪜 Levels"]));
    ok("it opens on 🗺 Rooms too", (a.run('mpSubView="plan"; mpGoto("house")'), a.run("hhView")) === "rooms");
    if (BASE.idx) { const b = await mk(BASE_PATH, BASE.hjs, "hfB");
      const diff = KEPT.filter(v => v !== "rot").filter(v => strip(draw(a, v)) !== strip(draw(b, v)));
      ok("every page that stays: byte for byte the app before", diff.length === 0, diff); }
    else { skipped++; console.log("  skip- the kid-free pages against the app before (" + BASE.skip + ")"); } }

  console.log("\n" + (fail ? "FAIL" : "PASS") + " — test_house_tabs_more: " + pass + " passed, " + fail + " failed" + (skipped ? ", " + skipped + " skipped" : "") + " (" + ((Date.now() - T0) / 1000).toFixed(1) + " s)");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("FAIL — threw: " + (e && e.stack || e)); process.exit(1); });

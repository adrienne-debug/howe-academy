/*
 * HOUSEREFRESH — a Household tab that cannot be drawn shows a short note + Refresh instead of nothing (her "Yes, build it" 2026-12-03,
 * after "In Household, I'm trying to push the people button and nothing is happening"). house.js is always fetched fresh, but an open
 * page keeps the index.html it loaded; on 12/03 the page was older than PR #635, house.js's 👤 By person called hhGuCfg (index.html,
 * GROWNUPCYCLE), and the throw inside renderHousehold left a dead button.
 *
 * Boots the WHOLE app in the repo's sandbox (test_fixtures/demo_week_sandbox.js; house_world.js's guarded db) on made-up families only:
 *   OAK   — a family with two kids and a few household chores;   ROWAN — the kid-free "Household" edition, one grown-up.
 * Proves:
 *   1. the real mismatch: an older page (this index.html with GROWNUPCYCLE taken out = the page before #635) + today's house.js:
 *      hhGo('person') draws the banner, the sub-nav, the chip row and the note with Refresh; nothing throws out of hhGo; no db writes.
 *      The same page WITHOUT this piece is the bug (the tap throws and the screen keeps the tab before). And a function that is there
 *      but not callable (hhGuCfg=undefined) gives the note too.
 *   2. from there, 🗺 Rooms (and the other tabs) draw normally.
 *   3. a throw in each of several tabs (and in the doors above the body) gives the note, not a blank or the tab before.
 *   4. nothing broken: every tab's HTML is byte-identical to the app before (this index.html with HOUSEREFRESH taken out, or
 *      HR_BEFORE_SRC = e.g. origin/main's index.html), Mom on and off, kids and kid-free.
 *   5. Refresh: reloads this page once, writes nothing, touches no codeVersion / fleet-reload path; harmless with no location.reload.
 *   6. the log: console.error + one _debug line per tab per page load, not per redraw; none to the database in a dry run.
 *   7. the kid-free edition and a non-Mom viewer get the note too.
 *   node test_house_refresh_note.js [-v]     (HR_INDEX / HR_HOUSE: another index.html / house.js, for a fault run)
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const { guarded } = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const GUC = require(path.join(__dirname, "test_fixtures", "grownup_cycle_out.js"));
const INDEX = process.env.HR_INDEX || path.join(__dirname, "index.html");
const HOUSE = process.env.HR_HOUSE || path.join(__dirname, "house.js");
const VERBOSE = process.argv.includes("-v");
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; if (VERBOSE) console.log("  ✓ " + m); } else { fail++; console.log("  ✗ " + m + (extra !== undefined ? "  " + String(typeof extra === "string" ? extra : JSON.stringify(extra)).slice(0, 700) : "")); } };

// ── the pages: now, "the app before" (HOUSEREFRESH out), and the older page of the 12/03 mismatch (GROWNUPCYCLE out) ──────────
function swap(s, a, b) { if (s.split(a).length !== 2) throw new Error("not found once: " + a.slice(0, 70)); return s.split(a).join(b); }
const OPEN = "  const hrHead=h; try{   // HOUSEREFRESH: if the tab below cannot be drawn, a note + Refresh in its place (the chips stay)\n";
const CLOSE = "  }catch(e){ hrFail(el,hrHead,e); }   // HOUSEREFRESH\n";
function stripHR(s) { s = swap(swap(s, OPEN, ""), CLOSE, ""); const i = s.indexOf("// HOUSEREFRESH_START"), j = s.indexOf("// HOUSEREFRESH_END"); if (i < 0 || j < i) throw new Error("no HOUSEREFRESH block"); return s.slice(0, i) + s.slice(s.indexOf("\n", j) + 1); }
const SRC = fs.readFileSync(INDEX, "utf8"), HSRC = fs.readFileSync(HOUSE, "utf8");
ok(SRC.split("// HOUSEREFRESH_START").length === 2 && SRC.split("// HOUSEREFRESH_END").length === 2, "one HOUSEREFRESH block in index.html");
ok(!/HOUSEREFRESH|hrFail|hrReload|hrNoteHTML/.test(HSRC), "house.js is untouched by this piece");
let BEFORE = "";
try { BEFORE = stripHR(SRC); } catch (e) { ok(false, "stripHR runs", String(e)); }
ok(!!BEFORE && !/HOUSEREFRESH|hrFail|hrReload|hrNoteHTML|HR_SEEN|hrHead/.test(BEFORE), "taken out, nothing of it is left");
if (process.env.HR_BEFORE_SRC) ok(BEFORE === fs.readFileSync(process.env.HR_BEFORE_SRC, "utf8"), "taken out = HR_BEFORE_SRC, byte for byte");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "hrnote-"));
const P = { now: INDEX, before: path.join(TMP, "before.html"), old: path.join(TMP, "old.html"), oldBefore: path.join(TMP, "old_before.html") };
fs.writeFileSync(P.before, BEFORE || SRC); fs.writeFileSync(P.old, GUC.out(SRC)); fs.writeFileSync(P.oldBefore, GUC.out(BEFORE || SRC));
ok(!/function hhGuCfg\(/.test(GUC.out(SRC)) && /function hhGuCfg\(/.test(SRC) && /hhGuCfg\(\)/.test(HSRC), "the older page has no hhGuCfg; today's house.js calls it");

// ── the block itself ───────────────────────────────────────────────────────────────────────────────────────────────────────
const BLK = SRC.slice(SRC.indexOf("// HOUSEREFRESH_START"), SRC.indexOf("// HOUSEREFRESH_END"));
const code = BLK.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok(!/db\.ref|\.set\(|\.update\(|\.push\(|\.transaction\(|codeVersion|haCvReloadWhenIdle|haCv|settings\//.test(code), "the block's code writes nothing and names no codeVersion / fleet-reload path");
ok(/location\.reload\(\)/.test(code) && (code.match(/location\.reload\(/g) || []).length === 1, "Refresh is a plain location.reload() of this page");
const RF = SRC.slice(SRC.indexOf("function renderHousehold(el){"), SRC.indexOf("// HOUSEHOLD_END"));
const RF0 = BEFORE.slice(BEFORE.indexOf("function renderHousehold(el){"), BEFORE.indexOf("// HOUSEHOLD_END"));
let rfSame = false; try { rfSame = swap(swap(RF, OPEN, ""), CLOSE, "") === RF0 && RF.length - RF0.length === OPEN.length + CLOSE.length; } catch (e) {}
ok(rfSame, "renderHousehold: two lines added, nothing else changed");

// ── families (all made up) ───────────────────────────────────────────────────────────────────────────────────────────
const FB = { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" };
const kid = (id, name, grade, color) => Object.assign({ id, name, color, badge: "#eeeeee", schoolAge: grade !== "PreK" }, grade ? { grade } : {});
const OAK = { familyId: "oak", familyName: "Oak Family", windowText: "School day", firebase: FB, roster: [kid("cal", "Calloway", "7", "#1e3a5f"), kid("dot", "Dorothea", "4", "#c45e1a")] };
const ROWAN = { familyId: "rowan", familyName: "Rowanberry Home", kind: "household", roster: [], adults: { mom: "Robinette" }, firebase: FB };
const START = new Date(2026, 11, 8, 10, 0, 0).getTime();   // Tuesday 8 Dec 2026, 10:00
const DEC = new Date(2026, 11, 2, 9, 0, 0).getTime();
const job = (label, who, room, cad, o) => Object.assign({ label, who, room, cad: cad || "daily", slot: (who === "mom" || who === "dad") ? "" : "chores", pts: (who === "mom" || who === "dad") ? 0 : 5, area: "cleaning", src: (who === "mom" || who === "dad") ? { kind: who === "dad" ? "dadChore" : "momChore" } : { kind: "new" }, source: "Household tab", status: "active", verdict: "", note: "", order: 0, ts: DEC }, o || {});
const rooms = { kitchen: { name: "Kitchen", emoji: "🍳", floor: "main", order: 0, kind: "kitchen" }, bath: { name: "Bathroom", emoji: "🚽", floor: "main", order: 1, kind: "bathroom" } };
const SETUP = { v: 1, step: "done", startedAt: DEC, doneAt: DEC, passed: { kitchen: true, bath: true } };
const OAKT = { household: { rooms, floors: { main: { name: "Main floor", order: 0 } }, meta: { setup: SETUP, takeover: DEC }, jobs: {
  o1: job("Unload dishwasher", "cal", "kitchen"), o2: job("Wipe counters", "dot", "kitchen"), o3: job("Clean the toilet", "cal", "bath", "wk:2"),
  o4: job("Clean out the fridge", "mom", "kitchen", "28d", { src: { kind: "momChore", id: "o4" } }), o5: job("Take out the trash", "dad", "kitchen", "wk:3", { src: { kind: "dadChore", id: "o5" } }) } } };
const ROWANT = { household: { rooms, floors: { main: { name: "Main floor", order: 0 } }, meta: { setup: SETUP, takeover: DEC }, jobs: { rk1: job("Wipe the counters", "mom", "kitchen", "daily", { src: { kind: "momChore", id: "rk1" } }) } } };

function seededMath() { let x = 12345; const M = Object.create(Math); M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; }
async function boot(family, tree, indexPath, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = guarded(S.makeDb(JSON.parse(JSON.stringify(tree || {})), clock, sched));
  const A = S.bootDevice({ name: "hr", dev: "dev_a", db, clock, sched, family, indexPath, globals: { Math: seededMath() } });
  await sched.run(clock.now + 3000); A.momOn(); if (o.dry) A.run("_dryRun=function(){ return true; }");
  await sched.run(clock.now + 3000);
  vm.runInContext(HSRC, A.ctx, { filename: "house.js" });
  try { A.run("rlHistReady()"); } catch (e) {}
  await sched.run(clock.now + 3000);
  A.run('mwToast=function(){}; hhView="rooms";');
  return { A, db, clock, sched, mark: () => db.log.length, since: m => db.log.slice(m) };
}
const SETV = 'tab="moms-plan"; momDayIn=true; schedShowAdmin=false; mpSubView="house"; hhRmEditing=false; hhRmSel=""; hcId="";';
const content = B => B.A.ctx.document.getElementById("content");
function draw(B, v) { const c = content(B); try { c.innerHTML = ""; B.A.run(SETV + ' hhView="' + v + '";'); B.A.run('renderMomsPlan(document.getElementById("content"))'); return String(c.innerHTML); } catch (e) { return "ERROR " + String(e && e.message || e).slice(0, 200); } }
// a tap on a chip: hhGo(v) with whatever is on screen left there (the 12/03 path)
function tap(B, v) { try { B.A.run(SETV); B.A.run("hhGo(" + JSON.stringify(v) + ")"); return { threw: null, html: String(content(B).innerHTML) }; } catch (e) { return { threw: String(e && e.message || e), html: String(content(B).innerHTML) }; } }
const NOTE = "This part of Household could not open.";
const WORDS = "Your app may be out of date. Tap Refresh. If you still see this after a refresh, something here is broken.";
const isNote = h => h.indexOf(NOTE) >= 0 && h.indexOf(WORDS) >= 0 && h.indexOf('onclick="hrReload()"') >= 0 && h.indexOf("Refresh</button>") >= 0;
// HSCHED (2026-12-05): 📅 Today and 📆 Week are one 📅 Schedule chip (hschChip()) at the row's end; an older page still draws 📅 Today
// HHTABS (2026-12-08): the row is 🗺 Rooms · 📅 Schedule · 👤 By person · 🧺 Laundry · ⋯ More (hhtGo / hhtSched taps), ⋯ More last
const rowEnd = h => { const i = h.indexOf("⋯ More</button></div>"); if (i >= 0) return i; const j = h.indexOf("📅 Schedule</button></div>"); return j >= 0 ? j : h.indexOf("📅 Today</button></div>"); };
const hasChips = h => (h.indexOf("hhGo('rooms')") >= 0 || h.indexOf("hhtGo('rooms')") >= 0) && (h.indexOf("hhGo('person')") >= 0 || h.indexOf("hhtGo('person')") >= 0) && (h.indexOf('onclick="hschChip()"') >= 0 || h.indexOf('onclick="hhtSched()"') >= 0 || h.indexOf("hhGo('today')") >= 0) && rowEnd(h) >= 0;
const head = h => h.slice(0, rowEnd(h));
const errs = B => B.A.logs.filter(l => /^error .*Household tab could not draw/.test(l));
const dbgs = B => B.db.debug.filter(d => /Household tab could not draw/.test(String(d.msg || "")));
// a non-Mom viewer who reaches Household: Dad's own link (?kiosk=dad), Mom mode off (on Mom's Day without it, the code lock shows)
function dadLink(B) { B.A.run("haMomOff()"); B.A.ctx.location.search = "?kiosk=dad"; }
const TABS = ["rooms", "person", "review", "habits", "week", "area", "room", "levels", "rot", "laundry", "kitchen", "once", "proj", "today"];

(async () => {
  // ═══ 1. the real mismatch ═════════════════════════════════════════════════════════════════════════════════════════════
  {
    const B = await boot(OAK, OAKT, P.old), N = await boot(OAK, OAKT, P.now);
    const r0 = draw(B, "rooms"); ok(r0.indexOf("ERROR") !== 0 && !isNote(r0) && hasChips(r0), "older page + today's house.js: 🗺 Rooms draws as ever", r0.slice(0, 200));
    const m = B.mark(), t = tap(B, "person");
    ok(t.threw === null, "hhGo('person') throws nothing out", t.threw);
    ok(isNote(t.html), "👤 By person shows the note and the Refresh button", t.html.slice(-600));
    ok(hasChips(t.html), "the chip row is still there (another tab can be tapped)");
    ok(t.html.indexOf("Every chore in one place") >= 0, "the banner is still there");
    const good = draw(N, "person");
    ok(!isNote(good) && head(t.html) === head(good), "banner, sub-nav and chips are exactly the ones a working 👤 By person draws");
    ok(B.since(m).length === 0, "no database writes", B.since(m));
    ok(t.html.indexOf("—") < 0 || t.html.slice(t.html.indexOf(NOTE) - 400).indexOf("—") < 0, "no em dash in the note");
    ok(!/hhGuCfg|ReferenceError|is not defined/.test(t.html), "the error itself is not put on her screen");
    ok(errs(B).length === 1 && /: person · .*hhGuCfg/.test(errs(B)[0]), "console.error says which tab and what failed", B.A.logs.filter(l => /^error/.test(l)));
    ok(dbgs(B).length === 1 && /^🧹 Household tab could not draw: person · .*hhGuCfg/.test(dbgs(B)[0].msg), "one dbg line in _debug", B.db.debug);
    // the same older page WITHOUT this piece is the 12/03 bug: the tap throws and the screen keeps the tab before
    const OB = await boot(OAK, OAKT, P.oldBefore); const ob0 = draw(OB, "rooms"), ob = tap(OB, "person");
    ok(ob.threw !== null && /hhGuCfg/.test(ob.threw) && ob.html === ob0, "without it (the app before): the tap throws and nothing changes on screen (the bug)", [ob.threw, ob.html === ob0]);
    // ═══ 2. from there, the other tabs draw normally ═══════════════════════════════════════════════════════════════════
    const r = tap(B, "rooms"), n = draw(N, "rooms");
    ok(r.threw === null && !isNote(r.html) && hasChips(r.html) && r.html.indexOf("Kitchen") >= 0, "then 🗺 Rooms draws Rooms", r.html.slice(0, 200));
    ok(r.html === n, "and it is the same Rooms the up-to-date page draws");
    const rv = tap(B, "review"); ok(rv.threw === null && !isNote(rv.html) && rv.html === draw(N, "review"), "📋 Review too");
    ok(errs(B).length === 1 && dbgs(B).length === 1, "working tabs log nothing");
    // a function that is there but not callable (a page where it is not yet a function) — the note too
    const N2 = await boot(OAK, OAKT, P.now); N2.A.run("hhGuCfg=undefined;"); draw(N2, "rooms"); const u = tap(N2, "person");
    ok(u.threw === null && isNote(u.html) && hasChips(u.html), "hhGuCfg not a function: the note too", u.threw);
  }

  // ═══ 3. a throw in each of several tabs, and in the doors above the body ═════════════════════════════════════════════════
  {
    const B = await boot(OAK, OAKT, P.now);
    const STUB = { rooms: "hhRoomsPageHTML", person: "hpPersonHTML", review: "hhReviewHTML", /* HHTABS 2026-12-08: the 📈 Habits, 🗂 Area and 🚪 Room pages are gone */ week: "hhWeekHTML", levels: "hhLevelsHTML", laundry: "hhLaundryHTML", kitchen: "krRoomHTML" /* KITCHENROOM (2026-12-05): the old chip's way in draws 🗺 Rooms ▸ Kitchen and its folds */, /* HHTABS: ☑️ Once gone */ proj: "hhProjectsHTML", today: "hhTodayHTML" };
    Object.keys(STUB).forEach(v => {
      const f = STUB[v];
      const prev = v === "today" ? "review" : "today"; const before = draw(B, prev);
      B.A.run("var __hrOrig=" + f + "; " + f + "=function(){ throw new Error('planted " + v + "'); };");
      const m = B.mark(), t = tap(B, v);
      B.A.run(f + "=__hrOrig;");
      ok(t.threw === null && isNote(t.html) && hasChips(t.html) && t.html !== before && t.html.indexOf("planted") < 0 && B.since(m).length === 0, "a throw in " + f + " (" + v + "): the note, not a blank or the tab before", [t.threw, t.html.slice(-300)]);
    });
    ["hsDoorHTML", "whDoorHTML", "hhAddHTML", "ckBtnHTML", "hcCardHTML", "hcKeep"].forEach(f => {
      draw(B, "today");
      B.A.run("var __hrOrig=" + f + "; " + f + "=function(){ throw new Error('planted door'); };");
      const t = tap(B, "rooms"); B.A.run(f + "=__hrOrig;");
      ok(t.threw === null && isNote(t.html) && hasChips(t.html), "a throw in " + f + ": the note", [t.threw, t.html.slice(-200)]);
    });
    // a throw in Settings / Kitchen question chips (ktAskSettingHTML, part of the body) too
    B.A.run("var __hrOrig=ktAskSettingHTML; ktAskSettingHTML=function(){ throw new Error('planted kt'); }; krOpen={kinds:true};");   // KITCHENROOM: the chips sit in Rooms ▸ Kitchen ▸ 🍳 By kind
    const k = tap(B, "kitchen"); B.A.run("ktAskSettingHTML=__hrOrig; krOpen={};");
    ok(k.threw === null && isNote(k.html), "a throw in the Kitchen tab's question chips: the note");
  }

  // ═══ 4. nothing broken: byte-identical to the app before, every tab ════════════════════════════════════════════════════
  {
    const pairs = [["OAK, Mom", OAK, OAKT, false], ["OAK, Dad's own link (Mom mode off)", OAK, OAKT, true], ["kid-free Household edition", ROWAN, ROWANT, false]];
    for (const [name, fam, tree, off] of pairs) {
      const B = await boot(fam, tree, P.now), B0 = await boot(fam, tree, P.before);
      if (off) { dadLink(B); dadLink(B0); }
      const diff = [], blank = [];
      TABS.forEach(v => { const a = draw(B, v), b = draw(B0, v); if (a !== b) diff.push(v); if (a.indexOf("ERROR") === 0 || isNote(a) || !hasChips(a)) blank.push(v); });
      ok(diff.length === 0, name + ": every tab's HTML is byte-identical to the app before (" + TABS.length + " tabs)", diff);
      ok(blank.length === 0, name + ": and every tab really drew (no note, no error)", blank);
      ok(errs(B).length === 0 && dbgs(B).length === 0, name + ": nothing logged");
    }
  }

  // ═══ 5. Refresh ═══════════════════════════════════════════════════════════════════════════════════════════════════════
  {
    const B = await boot(OAK, OAKT, P.old); draw(B, "rooms"); const t = tap(B, "person");
    const on = (t.html.match(/onclick="([^"]*)"[^>]*>🔄 Refresh<\/button>/) || [])[1];
    ok(on === "hrReload()", "the Refresh button calls hrReload()", on);
    let n = 0; B.A.ctx.location.reload = function () { n++; };
    const cv = B.A.run("typeof haCvReloadWhenIdle==='function'") ? B.A.run("String(haCvReloadWhenIdle)") : "";
    let cvCalls = 0; if (cv) B.A.run("var __cv=haCvReloadWhenIdle; haCvReloadWhenIdle=function(){ __cvN=(typeof __cvN==='number'?__cvN:0)+1; return __cv.apply(this,arguments); };");
    const m = B.mark(), d0 = B.db.debug.length, cv0 = JSON.stringify(B.db.get("settings/codeVersion"));
    B.A.run(on);
    try { cvCalls = B.A.run("typeof __cvN==='number'?__cvN:0"); } catch (e) {}
    ok(n === 1, "a tap reloads this page once", n);
    ok(B.since(m).length === 0 && B.db.debug.length === d0, "and writes nothing (not even _debug)", B.since(m));
    ok(cvCalls === 0 && JSON.stringify(B.db.get("settings/codeVersion")) === cv0, "no fleet reload, codeVersion untouched", [cvCalls, cv0]);
    B.A.ctx.location = {}; let threw = null; try { B.A.run("hrReload()"); } catch (e) { threw = String(e); }
    ok(threw === null, "with no location.reload (not a browser), it does nothing and throws nothing", threw);
  }

  // ═══ 6. the log: once per tab per page load; none to the database in a dry run ═════════════════════════════════════════
  {
    const B = await boot(OAK, OAKT, P.old);
    draw(B, "rooms"); for (let i = 0; i < 5; i++) { tap(B, "person"); B.A.run("hhRender()"); }
    ok(errs(B).length === 1 && dbgs(B).length === 1, "five taps + five redraws of the broken tab: one console.error, one dbg line", [errs(B).length, dbgs(B).length]);
    B.A.run("var __hrO=hhWeekHTML; hhWeekHTML=function(){ throw new Error('planted week'); };"); tap(B, "week"); tap(B, "week"); B.A.run("hhWeekHTML=__hrO;");
    ok(errs(B).length === 2 && dbgs(B).length === 2 && /: week · planted week$/.test(dbgs(B)[1].msg), "another broken tab: its own one line", B.db.debug.map(d => d.msg));
    tap(B, "person"); ok(dbgs(B).length === 2, "back to the first: still not logged again");
    const D = await boot(OAK, OAKT, P.old, { dry: true }); draw(D, "rooms"); const m = D.mark(); const t = tap(D, "person"); tap(D, "person");
    ok(isNote(t.html) && dbgs(D).length === 0 && D.since(m).length === 0, "dry run: the note, nothing pushed to the database", D.db.debug);
    ok(errs(D).length === 1 && D.A.logs.filter(l => /^log \[HA\] 🧹 Household tab could not draw: person/.test(l)).length === 1, "dry run: still on the console, once");
  }

  // ═══ 7. the kid-free edition and a non-Mom viewer ═══════════════════════════════════════════════════════════════════
  {
    const H = await boot(ROWAN, ROWANT, P.old);
    ok(H.A.run("typeof HA_HOUSEHOLD!=='undefined'&&!!HA_HOUSEHOLD") === true, "ROWAN is the kid-free Household edition");
    draw(H, "rooms"); const p = tap(H, "person");
    ok(p.threw === null && !isNote(p.html) && hasChips(p.html), "kid-free, older page: 👤 By person draws (no kids, nothing asks for hhGuCfg)", p.threw);
    H.A.run("var __hrO=hhRoomsPageHTML; hhRoomsPageHTML=function(){ throw new Error('planted'); };"); const m = H.mark(); const r = tap(H, "rooms"); H.A.run("hhRoomsPageHTML=__hrO;");
    ok(r.threw === null && isNote(r.html) && hasChips(r.html) && H.since(m).length === 0, "kid-free: a tab that throws gives the note, not an error", r.threw);
    const K = await boot(OAK, OAKT, P.old); dadLink(K);
    ok(K.A.run("typeof momHere==='function'&&momHere()") === false && K.A.run("_kioskD()") === true, "Dad's own link, Mom mode off");
    draw(K, "rooms"); const k = tap(K, "person");
    ok(k.threw === null && isNote(k.html) && hasChips(k.html), "a non-Mom viewer (Dad's link) on the older page: the note too, not an error", [k.threw, k.html.slice(-300)]);
  }

  console.log((fail ? "FAIL" : "ok") + " — test_house_refresh_note: " + pass + " passed, " + fail + " failed");
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); process.exit(1); });

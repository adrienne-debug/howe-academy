/*
 * 🧳 TRIPFACE — trip planner slice 7b, the trip FACE (DESIGN_trip_planner_2026-11-30 §3.8 "The whole app puts on its trip face"; her
 * words 2026-11-30: "the whole app would go into vacation mode and just the things that mom and dad need would be available … just the
 * things the kids need … if mom wants to work on the app and plan on the app, she can click a button to say go to regular mode and then
 * go back to the vacation mode … only … when the vacation is planned"; "just mom for regular app").
 *
 * Replay style: the WHOLE app runs per device in the vm sandbox (test_fixtures/demo_week_sandbox.js, house_world.js) on the made-up
 * family (kid_a … kid_d), one shared in-memory database, one clock, the pages turned on (settings/pages) so every top tab exists.
 * A trip-mode break "Beach Trip": Fri 2026-11-20 → Wed 11-25, home on Tue 11-24, 2 easy days (11-26, 11-27); trips/list/t1 is tied to it
 * (kid_a and kid_b going, opened to the kids). Devices: Mom (plain app, Mom mode on), a second Mom-mode device, a kid's own tablet (plain
 * app, Mom mode off, kid_a picked), the Kids' Corner link (?kiosk=corner), the shared tablet (?kiosk=general), Dad's link (?kiosk=dad),
 * the School Room console (?kiosk=play). Every device is painted for real (renderAll → #content), and the nav tabs are real objects.
 *   1. a normal day, the home day and an easy day: every tab, area, landing view and page drawn is IDENTICAL to this tree with
 *      TRIPFACE taken out (the block and every hook removed — the base copy is written to the temp folder).
 *   2. an away day: hidden / kept tabs per device kind; Mom's Day and Dad's link land on the trip screen; a kid lands on their trip page;
 *      kiosks other than Dad's and the Corner draw exactly what the base draws.
 *   3. 🏠 Regular app: Mom only, this device only (HA_LS), no database write; the second device stays in trip view; the bar clears it;
 *      the flag is ignored for another break, a re-dated break and after the trip; the trip RULES read the same with the flag on.
 *   4. a trip-mode break with no trip page.   5. the night-before line.   6. 🙋 I need Mom and Mom's pop-up place.
 *   7. the source: no listener, no database write in tripface.js or the block, nothing at start-up; ?dryrun=1 unaffected.
 * No kid or family names.   run: node test_trip_face.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const HW = require(path.join(__dirname, "test_fixtures", "house_world.js"));
const INDEX = path.join(__dirname, "index.html"), SRC = fs.readFileSync(INDEX, "utf8");
const TFJS = fs.readFileSync(path.join(__dirname, "tripface.js"), "utf8");
const TKJS = fs.readFileSync(path.join(__dirname, "tripkid.js"), "utf8"), TPJS = fs.readFileSync(path.join(__dirname, "trips.js"), "utf8");
const TMJS = fs.readFileSync(path.join(__dirname, "tripmoney.js"), "utf8"), TJJS = fs.readFileSync(path.join(__dirname, "tripjobs.js"), "utf8");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + (typeof x === "string" ? x : JSON.stringify(x)).slice(0, 900) + ")" : "")); } }
const J = x => JSON.stringify(x), count = (s, x) => s.split(x).length - 1;

// ── the change, and the tree without it ──
const HOOKS = [   // [in this tree, in the base] — every hook outside the block
  ["function _renderAllInner(){\n  try{ if(typeof tfTabFix===\"function\") tfTabFix(); }catch(e){}   // 🧳 TRIPFACE\n", "function _renderAllInner(){\n"],
  ["\n  try{ if(typeof tfBar===\"function\") tfBar(); }catch(e){}   // 🧳 TRIPFACE\n", "\n"],
  ["if(typeof tfArea===\"function\"&&tfArea(k)) return false; ", ""],
  ["  if(typeof tfView===\"function\"&&tfView(el)) return;   // 🧳 TRIPFACE: the trip screen\n", ""],
  ["\n  try{ if(typeof tfEveHTML===\"function\") h+=tfEveHTML(); }catch(e){}   // 🧳 TRIPFACE\n", "\n"],
  ["  try{ if(typeof tfChip===\"function\") h+=tfChip(1); }catch(e){}   // 🧳 TRIPFACE: ＋ $ for the trip\n", ""],
  ["      try{ if(typeof tfKid===\"function\") h+=tfKid(k); }catch(e){}   // 🧳 TRIPFACE\n", ""],
];
console.log("the change in the source");
const A0 = SRC.indexOf("// TRIPFACE_START"), B0 = SRC.indexOf("// TRIPFACE_END\n");
ok("one TRIPFACE block, right after TRIPKID_END", count(SRC, "// TRIPFACE_START") === 1 && count(SRC, "// TRIPFACE_END") === 1 && SRC.indexOf("// TRIPKID_END\n// TRIPFACE_START") > 0);
ok("every hook is in index.html exactly once", HOOKS.every(h => count(SRC, h[0]) === 1), HOOKS.filter(h => count(SRC, h[0]) !== 1).map(h => h[0].slice(0, 60)));
let BASE = SRC.slice(0, A0) + SRC.slice(B0 + "// TRIPFACE_END\n".length);
HOOKS.forEach(h => { BASE = BASE.replace(h[0], () => h[1]); });
ok("taken out, nothing of it is left", !/\btf(TabFix|Bar|Area|View|EveHTML|Kid|Away|Chip|Load|Key|Reg|RegOn|Main|Kiosk|Regular|Back|Eve)\b|tripFaceOn|TRIPFACE|ha_tripreg/.test(BASE));
const BLK = SRC.slice(A0, B0), BLKCODE = BLK.replace(/^\s*\/\/[^\n]*$/gm, "");
ok("the block reads the trip only through tripDay (no break dates of its own)", !/calendarData|\.start\b|\.end\b|\.home\b|\.easy\b/.test(BLKCODE));
ok("the block never touches the database (no db, no .set/.update/.remove/.on)", !/\bdb\b|\.set\(|\.update\(|\.on\(|\.once\(/.test(BLKCODE));
ok("the block stores ONE device key, ha_tripreg, only on the two taps", count(BLKCODE, "HA_LS.setItem(") === 1 && count(BLKCODE, "HA_LS.removeItem(") === 1 && /function tfRegular\(\)\{[^\n]*HA_LS\.setItem\("ha_tripreg"/.test(BLKCODE) && /function tfBack\(\)\{[^\n]*HA_LS\.removeItem\("ha_tripreg"\)/.test(BLKCODE));
ok("no interval in the block; its one timer is the lazy file's retry after a failed load", !/setInterval/.test(BLKCODE) && count(BLKCODE, "setTimeout(") === 1);
ok("🏠 Regular app is Mom's only: momHere and no kiosk link", /function tfRegular\(\)\{ const d=tfAway\(\); if\(!d\|\|!momHere\(\)\|\|tfKiosk\(\)\) return;/.test(BLK));
ok("the flag is keyed by the break id and its first day", /function tfKey\(d\)\{ return d\.id\+"\|"\+_tripIso\(_amToday\(\),1-d\.n\); \}/.test(BLK));
ok("nothing of it runs at start-up: no tf* call at the top level of the script", !/^\s*(tf[A-Z]\w*|tripFaceOn)\(/m.test(SRC.replace(BLK, "")));
ok("no 🔀 anywhere in index.html", SRC.indexOf("\u{1F500}") < 0);
const TFCODE = TFJS.replace(/^\s*\/\/[^\n]*$/gm, "");
ok("tripface.js: no listener, no write — its two reads are .once: trips/list and trips/spend/<tid>", !/\.on\(|\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|setInterval/.test(TFCODE) && count(TFCODE, "db.ref(") === 2 && /db\.ref\("trips\/list"\)\.once\("value"\)/.test(TFCODE) && /db\.ref\("trips\/spend\/"\+tid\)\.once\("value"\)/.test(TFCODE));
ok("tripface.js: the only device keys it sets are trips.js's own (ha_tp_tid, ha_tp_tab) on a door tap", (TFCODE.match(/HA_LS\.setItem\("([^"]+)"/g) || []).map(s => s.slice(15, -1)).join() === "ha_tp_tid,ha_tp_tab");
ok("tripface.js: nothing runs when loaded but its own definitions (an IIFE that sets window.*)", /^\(function\(\)\{\n"use strict";/m.test(TFJS) && /window\.renderTripFace=render;/.test(TFJS));
const BASE_PATH = path.join(os.tmpdir(), "trip_face_base_" + process.pid + ".html");
fs.writeFileSync(BASE_PATH, BASE);

// ── the world ──
const START = "2026-11-20", HOME = "2026-11-24", END = "2026-11-25";
const NAV = ["schedule", "notebook", "mastery", "units", "play", "moms-plan", "kids", "babysitter"];
function tree(o) {
  const cal = JSON.parse(J(HW.FX.db.calendar));
  cal.vacations = o.novac ? {} : { v1: { name: "Beach Trip", start: START, end: END, home: HOME, easy: 2, pause: o.pause || "trip" },
    v2: { name: "Snow Trip", start: "2026-12-10", end: "2026-12-12", easy: 0, pause: "trip" } };
  cal.events = { e1: { title: "Pool time", date: "2026-11-21", time: "10:00 AM", who: "all", emoji: "🏊" } };
  const t = { calendar: cal, settings: { pages: { notebook: true, mastery: true, units: true, play: true, purchases: true, workbooks: true, eic: true, helpers: true } } };
  if (o.trip !== false) t.trips = { list: { t1: { name: "Beach Trip", emoji: "🏖", place: "The coast", vac: "v1", who: { kid_a: true, kid_b: true, mom: true, dad: true }, by: "car", kids: true, closed: !!o.closed, days: { "2026-11-21": "big" } } },
    spend: { t1: { s1: { amt: 12, cat: "food", day: "2026-11-20", by: "mom" } } },
    jobs: { t1: { j1: { t: "🧺 Laundry day", who: "mom", kind: "trip", days: 1 }, j2: { t: "Gas up the car", who: "dad", kind: "trip", days: 1 }, j3: { t: "Mail the postcards", who: "mom", kind: "trip", days: 3 } } } };
  t.helpRequests = { hr_1: { kid: "kid_b", at: 0, status: "open", note: "Where is my hat?" } };
  return t;
}
async function world(o) {
  o = o || {};
  // Take over on; Mom's "Morning tea" (health) and Dad's "Trash to the curb" are marked to travel; Mom's "Wipe the fridge" is home only
  const hh = HW.household("on"); hh.jobs.m_tea.trav = true; hh.jobs.d_trash.trav = true;
  const w = await HW.world({ mode: "on", household: hh, tree: tree(o), index: o.base ? BASE_PATH : INDEX });
  w.dev = (name, dev, bo) => {
    bo = bo || {}; let seed = 0; for (const ch of String(dev)) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647; seed = seed || 7;
    const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const search = bo.search || "", loc = { search, hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/" + search, origin: "https://demo.local", hash: "", reload() {}, assign() {}, replace() {} };
    const d = S.bootDevice({ name, dev, db: w.db, clock: w.clock, sched: w.sched, family: HW.FX.family, indexPath: w.index, globals: { Math: M, location: loc } });
    // the boot lines a real page runs for its link (the INIT block ran with location set, so they already did)
    if (bo.mom) d.momOn(); else d.run("try{ haMomOff(); }catch(e){}");
    if (bo.kid) d.run('HA_LS.setItem("ha_kc_kid",' + J(bo.kid) + '); kcKid=' + J(bo.kid) + ';');
    // real nav tabs (the sandbox's querySelector hands out a new element every call) and a real #tf-bar slot
    const doc = d.ctx.document, tabs = {}, scripts = [];
    NAV.forEach(k => { const e = S.makeEl("button"); e.dataset.tab = k; const cls = new Set(); e.classList = { add: c => cls.add(c), remove: c => cls.delete(c), toggle: (c, f) => { (f === undefined ? !cls.has(c) : f) ? cls.add(c) : cls.delete(c); return cls.has(c); }, contains: c => cls.has(c), replace() {} }; tabs[k] = e; });
    doc.querySelector = sel => { const m = /data-tab="([^"]+)"/.exec(sel); return m ? (tabs[m[1]] || null) : S.makeEl("div"); };
    doc.querySelectorAll = sel => sel === ".nav-tab" ? NAV.map(k => tabs[k]) : [];
    let bar = null; const gid = doc.getElementById.bind(doc);
    // ids the trip face asks about to learn "is it on screen already?" are found only when the page drawn holds them (a real DOM's way)
    const LIVE = { "tf-home": 1, "tf-cm": 1, "tpm-amt": 1, "tf-jobs": 1 };
    doc.getElementById = id => id === "tf-bar" ? bar : id === "sitter-tab-btn" ? tabs.babysitter
      : LIVE[id] ? ((String(gid("content").innerHTML) + String(gid("tp-part").innerHTML)).indexOf('id="' + id + '"') >= 0 ? gid(id) : null) : gid(id);   // the sitter's tab IS #sitter-tab-btn
    // every database ref this device asks for (reads are not in the write log)
    d.refs = []; try { const api = d.run("db"); if (api) { const r = api.ref; api.ref = function (p) { d.refs.push(String(p)); return r.apply(this, arguments); }; } } catch (e) { }
    doc.body.insertBefore = c => { if (c && c.id === "tf-bar") { bar = c; c.remove = () => { bar = null; }; } return c; };
    const scriptEls = []; doc.head.appendChild = c => { if (c && c.src) { scripts.push(c.src); scriptEls.push(c); } return c; }; d.scriptEls = scriptEls;
    d.tabs = tabs; d.scripts = scripts; d.bar = () => bar;
    d.load = (src) => d.run(src);
    d.ctx.__HARNESS_NO_RENDER = false;
    w.devs.push(d); return d;
  };
  // paint the device as it is, and read back what it shows
  w.snap = async (d) => {
    try { d.run("renderAll()"); } catch (e) { return { err: String(e && e.stack || e) }; }
    await w.flush(3000); try { d.run("renderAll()"); } catch (e) { return { err: String(e && e.stack || e) }; }
    const nav = {}; NAV.forEach(k => { nav[k] = d.tabs[k].style.display === "none" ? "hidden" : "shown"; });
    const active = NAV.filter(k => d.tabs[k].classList.contains("active"));
    const areas = (d.run("JSON.stringify(AREA_KEYS.map(function(k){ return k+':'+areaOn(k); }).concat(Object.keys(AREA_VIEWS).map(function(v){ return v+':'+areaViewOn(v); })))"));
    return { tab: d.get("tab"), mp: d.get("mpSubView"), nav, active, areas, html: String(d.ctx.document.getElementById("content").innerHTML), bar: !!d.bar() };
  };
  return w;
}
const KINDS = [["mom", { mom: true }], ["mom2", { mom: true }], ["kidtab", { kid: "kid_a" }], ["corner", { search: "?kiosk=corner", kid: "kid_a" }],
  ["general", { search: "?kiosk=general" }], ["dad", { search: "?kiosk=dad" }], ["play", { search: "?kiosk=play" }]];
async function fleet(o) {
  const w = await world(o), D = {};
  for (const [name, bo] of KINDS) { D[name] = w.dev(name, "dev_" + name, bo); D[name].load(TKJS); D[name].load(TPJS); }
  w.D = D; await w.flush(5000); return w;
}
// what one device shows on its usual pages: as it lands, then Mom's Day / Kids' Corner / Dad's Day where it can open them
async function look(w, d, name) {
  const out = { land: await w.snap(d) };
  if (name === "mom" || name === "mom2") { d.run('mpSubView="plan"; showTab("moms-plan")'); out.momsday = await w.snap(d); d.run('showTab("kids")'); out.corner = await w.snap(d); d.run('showTab("schedule")'); out.sched = await w.snap(d); }
  if (name === "kidtab") { d.run('showTab("kids")'); out.corner = await w.snap(d); d.run('showTab("schedule")'); out.sched = await w.snap(d); }
  if (name === "corner") { d.run('kcKid="kid_b"; showTab("kids")'); out.other = await w.snap(d); d.run('kcKid="kid_a"'); }
  if (name === "dad") { d.run('mpSubView="dadcal"; renderAll()'); out.dadcal = await w.snap(d); d.run('mpSubView="dad"'); }
  return out;
}
const strip = s => J(s).replace(/hr_\d+_[a-z0-9]+/g, "hr_*");

(async function () {
  // ── 1. not away: identical to the tree without TRIPFACE ──
  console.log("1. a normal day, the home day, an easy day: nothing differs from the tree without TRIPFACE");
  const T = await fleet({}), B = await fleet({ base: true });
  for (const [iso, h, what] of [["2026-11-18", 9, "a normal school day (Wed)"], ["2026-11-19", 19, "the evening before (no trip face yet; the night-before line is its own test)"], ["2026-11-25", 9, "the home day (home, still on break)"], ["2026-11-26", 9, "an easy day"], ["2026-11-28", 9, "after the trip"]]) {
    const p = iso.split("-").map(Number); await T.at(p[0], p[1], p[2], h, 0); await B.at(p[0], p[1], p[2], h, 0);
    for (const [name] of KINDS) {
      if (iso === "2026-11-19" && (name === "mom" || name === "mom2")) continue;   // section 5 owns her evening Home Base
      const a = await look(T, T.D[name], name), b = await look(B, B.D[name], name);
      const sa = strip(a), sb = strip(b);
      ok(what + " · " + name + ": every tab, area, landing view and page identical", sa === sb && !/err/.test(Object.keys(a.land).join()), sa === sb ? a.land.err : (() => { for (const k of Object.keys(a)) if (J(a[k]) !== J(b[k])) { for (const f of Object.keys(a[k])) if (J(a[k][f]) !== J(b[k][f])) { const x = J(a[k][f]), y = J(b[k][f]); let i = 0; while (x[i] === y[i]) i++; return k + "." + f + " @" + i + ": " + x.slice(Math.max(0, i - 120), i + 200) + "  ≠  " + y.slice(Math.max(0, i - 120), i + 200); } } })());
    }
    ok(what + ": tripFaceOn() is false on every device", Object.values(T.D).every(d => d.run("tripFaceOn()") === false));
  }
  ok("the base copy really is without it (no trip screen, no tripFaceOn)", B.D.mom.run("typeof tripFaceOn") === "undefined" && B.D.mom.run("typeof tfView") === "undefined");

  // ── 2. an away day ──
  console.log("2. an away day (Sat 11-21, Day 2 of 5)");
  await T.at(2026, 11, 21, 9, 0); await B.at(2026, 11, 21, 9, 0);
  const Dm = T.D.mom;
  ok("tripFaceOn() on every device", Object.values(T.D).every(d => d.run("tripFaceOn()") === true));
  ok("before tripface.js is fetched, Mom's Day says it is opening and asks for tripface.js once", (() => { Dm.run('mpSubView="plan"; showTab("moms-plan")'); const h = String(Dm.ctx.document.getElementById("content").innerHTML); return /Opening the trip/.test(h) && Dm.scripts.filter(s => /tripface\.js/.test(s)).length === 1; })(), Dm.scripts);
  ok("if tripface.js can't be fetched, Mom's Day falls back to the usual Home Base (never a dead end)", (() => { Dm.run("window._tfErr=1; renderAll()"); const h = String(Dm.ctx.document.getElementById("content").innerHTML); Dm.run("window._tfErr=0; window._tfL=0"); return !/tf-home|Opening the trip/.test(h) && h.length > 1000; })());
  for (const d of Object.values(T.D)) d.load(TFJS);
  const away = {}, awayB = {};
  for (const [name] of KINDS) { const d = T.D[name]; d.run('tab="schedule"; mpSubView="plan";'); if (name === "dad") d.run('tab="moms-plan"; mpSubView="dad"'); if (name === "corner") d.run('tab="kids"'); if (name === "play") d.run('tab="play"'); away[name] = await T.snap(d); }
  for (const [name] of KINDS) { const d = B.D[name]; d.run('tab="schedule"; mpSubView="plan";'); if (name === "dad") d.run('tab="moms-plan"; mpSubView="dad"'); if (name === "corner") d.run('tab="kids"'); if (name === "play") d.run('tab="play"'); awayB[name] = await B.snap(d); }
  const hidden = s => NAV.filter(k => s.nav[k] === "hidden");
  const M = away.mom;
  ok("Mom's device: lands on Mom's Day (from the Schedule tab), and it is lit", M.tab === "moms-plan" && J(M.active) === J(["moms-plan"]), [M.tab, M.active]);
  ok("Mom's device: tabs put away = Schedule, Notebook, Mastery, Units, School Room, the sitter's tab; kept = Mom's Day, Kids' Corner", J(hidden(M)) === J(["schedule", "notebook", "mastery", "units", "play", "babysitter"]), hidden(M));
  ok("…on the base the same device shows those tabs (they are on for this family)", J(hidden(awayB.mom)) === J(["babysitter"]) || J(hidden(awayB.mom)) === J([]), hidden(awayB.mom));
  ok("Mom's device: the areas Household, Chores & Stars, Kitchen, School are off; Budget, Health, Dad's Day, Seasons, Trips stay", /"household:false","chores:false","kitchen:false","school:false","budget:true","health:true","dad:true","seasons:true","trips:true"/.test(M.areas), M.areas);
  ok("Mom's Day is the trip screen: 🏠 Regular app at the top, 🧳 Day 2 of 5 — Beach Trip", /^<div id="tf-home"[^>]*><button class="tf-reg" onclick="tfRegular\(\)">🏠 Regular app<\/button><div class="tf-day">🧳 Day 2 of 5 — Beach Trip<\/div>/.test(M.html), M.html.slice(0, 300));
  ok("…today on the trip: the day's kind from the trip's days (🎢 Big day) and today's calendar event", /Today on the trip<\/div><div class="tf-kind">🎢 Big day<\/div><div class="tf-ev"><b>10:00 AM<\/b> 🏊 Pool time<\/div>/.test(M.html));
  ok("…the doors into the trip (💰 Money · ＋ $ · 🎒 Packing · 🚗 Drive · 📇 Card · 🧹 Jobs), found from trips/list", ["'money'", "'add'", "'pack'", "'drive'", "'card'", "'jobs'"].every(k => M.html.indexOf("tfGo('t1'," + k + ",'m')") > 0) && /📍 The coast/.test(M.html));
  ok("…each going kid's lists at a glance (kid_a, kid_b — the trip's who), and the calendar's Month", /Kid A<\/b>/.test(M.html) && /Kid B<\/b>/.test(M.html) && !/Kid C<\/b>/.test(M.html) && /onclick="mpSchSet\('month'\)">🗓 The family calendar/.test(M.html));
  ok("Home Base's admin pages HQ and ⚙️ Settings stay reachable (her answer: reachable); Generate Week is School's, so it falls back to the trip screen", ["hq", "sset"].every(v => { Dm.run('mpSubView="' + v + '"; renderAll()'); const h = String(Dm.ctx.document.getElementById("content").innerHTML); return !/tf-home/.test(h) && h.length > 300; }) && (Dm.run('mpSubView="gen"; renderAll()'), /tf-home/.test(String(Dm.ctx.document.getElementById("content").innerHTML))));
  ok("a put-away area's page (Household, Kitchen, School) falls back to the trip screen", ["house", "meals", "curr"].every(v => { Dm.run('mpSubView="' + v + '"; renderAll()'); return /tf-home/.test(String(Dm.ctx.document.getElementById("content").innerHTML)); }));
  ok("the calendar door opens Mom's Day ▸ Schedule ▸ Month", (() => { Dm.run("mpSchSet('month')"); const h = String(Dm.ctx.document.getElementById("content").innerHTML); return Dm.get("mpSubView") === "cal" && Dm.get("tab") === "moms-plan" && !/tf-home/.test(h) && h.length > 500; })());
  ok("a door opens the trip page on that trip and tab (trips.js), and Home Base brings her back to the trip screen", await (async () => { const m = T.mark(); Dm.run("tfGo('t1','pack','m')"); await T.flush(3000); Dm.run("renderAll()"); const h = String(Dm.ctx.document.getElementById("content").innerHTML); const okp = Dm.get("mpSubView") === "trips" && /tp-tab on" onclick="tpTabSet\('pack'\)"/.test(h) && /Beach Trip/.test(h); Dm.run("mpGoto('plan')"); const back = /tf-home/.test(String(Dm.ctx.document.getElementById("content").innerHTML)); return okp && back && T.since(m).length === 0; })());
  const K = away.kidtab;
  ok("a kid's own tablet: lands on Kids' Corner; the same tabs are put away", K.tab === "kids" && J(hidden(K)) === J(["schedule", "notebook", "mastery", "units", "play", "babysitter"]), [K.tab, hidden(K)]);
  ok("…and opens straight to that kid's 🧳 Our trip page (tkOpen's page)", /id="tpc-root"/.test(K.html) && T.D.kidtab.get("tkKid") === "kid_a", K.html.slice(0, 400));
  ok("…with the 🙋 I need Mom button above it", /hrAskOpen\('kid_a'\)[^>]*>🙋 I need Mom/.test(K.html));
  ok("…← Back goes to the Corner and it stays there (opened once a day, not again on every paint)", await (async () => { const d = T.D.kidtab; d.run("tpcBack()"); const s = await T.snap(d); return d.get("tkKid") === null && !/tpc-root/.test(s.html) && /✅ My Lists/.test(s.html); })());
  ok("…a kid with no trip open to them (kid_c) just gets their Corner", await (async () => { const d = T.D.kidtab; d.run('kcKid="kid_c"'); const s = await T.snap(d); d.run('kcKid="kid_a"'); return !/tpc-root/.test(s.html) && d.get("tkKid") === null; })());
  ok("the Kids' Corner link: opens on the kid's trip page too; its (hidden) tab bar is left as the base has it", /id="tpc-root"/.test(away.corner.html) && J(away.corner.nav) === J(awayB.corner.nav) && away.corner.tab === "kids");
  ok("Dad's link: his trip screen — the same day line, doors to his side of the trip, no 🏠 Regular app", /^<div id="tf-home"[^>]*><div class="tf-day">🧳 Day 2 of 5 — Beach Trip<\/div>/.test(away.dad.html) && !/tfRegular/.test(away.dad.html) && away.dad.html.indexOf("tfGo('t1','money','d')") > 0 && /mpGoto\('dadcal'\)/.test(away.dad.html), away.dad.html.slice(0, 300));
  ok("Dad's link: his calendar still opens (Dad's Day ▸ Calendar)", await (async () => { const d = T.D.dad; d.run('mpSubView="dadcal"'); const s = await T.snap(d); d.run('mpSubView="dad"'); return !/tf-home/.test(s.html) && s.html.length > 300; })());
  for (const n of ["general", "play"]) ok("the " + (n === "general" ? "shared tablet (?kiosk=general)" : "School Room console (?kiosk=play)") + ": exactly what the base draws (tab, tabs, page)", strip(away[n]) === strip(awayB[n]), [away[n].tab, awayB[n].tab]);
  // KCUNIFORM (2026-11-30, her "they need to be uniform"): a name on the shared tablet opens the real Kids' Corner page now (tab "kids",
  // drawn in #content — test_kc_uniform.js), so a picked kid gets what the Kids' Corner link gets on a trip day; the tablet's own box is empty.
  ok("the shared tablet, a picked kid: the real Kids' Corner — the 🙋 button and the kid's trip page, as on the Kids' Corner link", await (async () => { const d = T.D.general; d.run('kkSel("kid_a"); kcCalSet("today","kid_a")'); await T.snap(d); await T.snap(d); const h = String(d.ctx.document.getElementById("content").innerHTML); return /hrAskOpen\('kid_a'\)[^>]*>🙋 I need Mom/.test(h) && /id="tpc-root"/.test(h) && d.get("tab") === "kids" && d.get("tkKid") === "kid_a" && String(d.ctx.document.getElementById("kiosk-view").innerHTML) === ""; })());
  ok("tapping a put-away tab lands back on Mom's Day (Mom) / Kids' Corner (a kid)", await (async () => { Dm.run('showTab("notebook")'); const a = await T.snap(Dm); T.D.kidtab.run('showTab("mastery")'); const b = await T.snap(T.D.kidtab); return a.tab === "moms-plan" && b.tab === "kids"; })());
  ok("Mom's Day ▸ Schedule ▸ Today (her own schedule view) is left alone", await (async () => { Dm.run("mpSchSet('today')"); await T.flush(100); const s = await T.snap(Dm); Dm.run("mpSchSet('month')"); return s.tab === "schedule"; })());

  // ── 3. 🏠 Regular app ──
  console.log("3. 🏠 Regular app — Mom's device only");
  const D2 = T.D.mom2; D2.run('mpSubView="plan"; showTab("moms-plan")'); await T.snap(D2);
  const RULES = 'JSON.stringify(["kid_a","kid_b"].map(function(k){ return kcChoresHTML(k); }).concat([tripAway(_todayDay), JSON.stringify(tripDay(_amToday())), JSON.stringify(activeSlots())]))';
  const rulesBefore = Dm.run(RULES);
  let m = T.mark(); Dm.run('mpSubView="plan"; showTab("moms-plan")'); Dm.run("tfRegular()");
  ok("the tap writes nothing to the database", T.since(m).length === 0, T.since(m));
  ok("…stores one device key: ha_tripreg = the break id | its first day", Dm.run('HA_LS.getItem("ha_tripreg")') === "v1|" + START);
  const R1 = await T.snap(Dm);
  ok("this device is the everyday app again: Home Base, every tab back, every area back, the bar on top", R1.tab === "moms-plan" && !/tf-home/.test(R1.html) && hidden(R1).join() === hidden(awayB.mom).join() && !/false/.test(R1.areas.replace(/"(dad)?garden:false"/g, "")) && /"garden:false"/.test(R1.areas) && R1.bar, [hidden(R1), R1.areas, R1.bar]);   // 🌱 Garden (2026-12-01) stays off: it starts off for every family but Howe, trip or no trip
  ok("…the bar reads her words and clears on one tap", R1.bar && Dm.run('document.getElementById("tf-bar").textContent') === "🧳 Trip is on — back to trip view");
  ok("…the trip RULES are untouched: the same travel lists, tripAway and tripDay", Dm.run(RULES) === rulesBefore);
  const S2 = await T.snap(D2);
  ok("the second device is still in trip view (its tabs put away, its Mom's Day the trip screen, no bar)", D2.run("tripFaceOn()") && /tf-home/.test(S2.html) && hidden(S2).length === 6 && !S2.bar);
  ok("a kid's tablet, the Corner link and Dad's link are unchanged by it", ["kidtab", "corner", "dad"].every(n => T.D[n].run("tripFaceOn()") === true));
  m = T.mark();
  ok("Dad's link can't set it (no button, and the call does nothing)", (T.D.dad.run("tfRegular()"), T.D.dad.run('HA_LS.getItem("ha_tripreg")') === null && T.D.dad.run("tripFaceOn()")));
  ok("a kid's tablet (Mom mode off) can't set it", (T.D.kidtab.run("tfRegular()"), T.D.kidtab.run('HA_LS.getItem("ha_tripreg")') === null));
  ok("the Corner link can't set it even with Mom mode on", (T.D.corner.run("haMomOn(); tfRegular(); haMomOff();"), T.D.corner.run('HA_LS.getItem("ha_tripreg")') === null));
  ok("…none of those wrote anything", T.since(m).length === 0);
  m = T.mark(); Dm.run("tfBack()"); const R2 = await T.snap(Dm);
  ok("the bar's tap: the flag is gone, the trip screen is back, the tabs are put away again, the bar is gone — no database write", Dm.run('HA_LS.getItem("ha_tripreg")') === null && /tf-home/.test(R2.html) && hidden(R2).length === 6 && !R2.bar && T.since(m).length === 0);
  ok("a fresh page on that device (reload) still reads its flag", await (async () => { Dm.run("tfRegular()"); Dm.run("_tfReg=undefined"); const s = await T.snap(Dm); return Dm.run("tripFaceOn()") === false && s.bar; })());
  ok("the flag is ignored for a re-dated break (same id, new first day)", (() => { Dm.run('HA_LS.setItem("ha_tripreg","v1|2026-11-19"); _tfReg=undefined;'); return Dm.run("tripFaceOn()") === true && Dm.run("tfRegOn()") === false; })());
  Dm.run("tfRegular()");
  await T.at(2026, 11, 25, 9, 0);
  ok("after the away days (the home day) the flag does nothing: no trip face, no bar", Dm.run("tripFaceOn()") === false && Dm.run("tfRegOn()") === false && !(await T.snap(Dm)).bar);
  await T.at(2026, 12, 11, 9, 0);
  ok("another trip (another break): trip view again, the old flag ignored", Dm.run('HA_LS.getItem("ha_tripreg")') === "v1|" + START && Dm.run("tripFaceOn()") === true && /Day 2 of 3 — Snow Trip/.test((await (async () => { Dm.run('mpSubView="plan"; showTab("moms-plan")'); return T.snap(Dm); })()).html));
  ok("…a break with no trip page still gets the trip screen (no doors) — see 4", true);

  // ── 4. a trip-mode break with no trip page ──
  console.log("4. a trip-mode break with NO trip page");
  { const W = await world({ trip: false }); const d = W.dev("m", "dev_m", { mom: true }), k = W.dev("k", "dev_k", { kid: "kid_a" }); [d, k].forEach(x => { x.load(TKJS); x.load(TFJS); });
    await W.at(2026, 11, 21, 9, 0); d.run('mpSubView="plan"; showTab("moms-plan")'); const s = await W.snap(d);
    ok("Mom's Day: the trip screen with the day line, today, the lists glance (every kid) and the calendar", /🧳 Day 2 of 5 — Beach Trip/.test(s.html) && /Pool time/.test(s.html) && /Kid C<\/b>/.test(s.html) && /The family calendar/.test(s.html));
    ok("…no doors, a plain line instead", !/tfGo\(/.test(s.html) && /No trip page for this break/.test(s.html));
    ok("…the tabs are put away all the same", hidden(s).length === 6);
    k.run('showTab("kids")'); const ks = await W.snap(k);
    ok("a kid: their Corner as usual (no trip to open), the tabs put away", ks.tab === "kids" && !/tpc-root/.test(ks.html) && /✅ My Lists/.test(ks.html) && hidden(ks).length === 6);
  }

  // ── 5. the night before ──
  console.log("5. the night before the first away day");
  { const W = await world({}); const d = W.dev("m", "dev_m", { mom: true }), k = W.dev("k", "dev_k", { kid: "kid_a" }), dd = W.dev("d", "dev_d", { search: "?kiosk=dad" }); [d, k, dd].forEach(x => x.load(TFJS));
    const LINE = "🧳 Tomorrow the app switches to trip view — see it now", LINE2 = "🧳 Tonight is the night before — the app switches to trip view in the morning. See it now", ANY = /mpGoto\('tfprev'\)/;
    const home = async () => { d.run('mpSubView="plan"; showTab("moms-plan")'); return (await W.snap(d)).html; };
    await W.at(2026, 11, 18, 19, 0); ok("two nights before: no line", !ANY.test(await home()));
    await W.at(2026, 11, 19, 16, 59); ok("the day before, all day — at 4:59 PM: \"Tomorrow the app switches to trip view — see it now\"", (await home()).indexOf(LINE) > 0);
    await W.at(2026, 11, 19, 7, 0); ok("…and first thing that morning", (await home()).indexOf(LINE) > 0);
    await W.at(2026, 11, 19, 17, 0); const h = await home();
    ok("from 5 PM the night-before words: \"Tonight is the night before — … See it now\" (same preview)", h.indexOf(LINE2) > 0 && h.indexOf(LINE) < 0 && /onclick="mpGoto\('tfprev'\)"/.test(h));
    ok("…not with Mom mode off on that device", (d.run("haMomOff()"), !ANY.test(await home()))); d.momOn();
    ok("…not on Dad's link, not on a kid's tablet", !ANY.test((await W.snap(dd)).html) && (k.run('showTab("kids")'), !ANY.test((await W.snap(k)).html)));
    ok("…the app is not in trip view yet (tabs all there)", d.run("tripFaceOn()") === false && hidden(await W.snap(d)).length === 0);
    d.run("mpGoto('tfprev')"); const p = await W.snap(d);
    ok("see it now: tomorrow's trip screen on her device — 🧳 Day 1 of 5, a ← Back, no 🏠 Regular app", /👀 This is how the app will open tomorrow/.test(p.html) && /🧳 Day 1 of 5 — Beach Trip/.test(p.html) && !/tfRegular/.test(p.html) && /Tomorrow on the trip/.test(p.html), p.html.slice(0, 300));
    ok("…the preview changes nothing else (tabs still there, no flag)", hidden(p).length === 0 && d.run('HA_LS.getItem("ha_tripreg")') === null);
    d.run("mpGoto('plan')"); ok("…← Back is her Home Base again", (await W.snap(d)).html.indexOf(LINE2) > 0);
    await W.at(2026, 11, 20, 7, 0); ok("the first away day: no line (the trip view is on)", !ANY.test(await home()) && /tf-home/.test(await home()));
    d.run('mpSubView="tfprev"'); ok("a preview left open past midnight becomes the real trip screen", /🧳 Day 1 of 5/.test((await W.snap(d)).html) && d.get("mpSubView") === "plan");
  }

  // ── 6. help and messages ──
  console.log("6. 🙋 I need Mom keeps working");
  await T.at(2026, 11, 22, 9, 0);
  Dm.run('mpSubView="plan"; showTab("moms-plan")'); const H = await T.snap(Dm);
  ok("Mom's trip screen keeps Home Base's 🙋 marker (pop-ups know Mom's Day is open)", /id="hr-md-mark"/.test(H.html) && Dm.run("hrPopWhere()") === true);
  ok("…and shows a kid's open ask with ✓ Helped", await (async () => { Dm.run('hrOnValue({hr_9:{kid:"kid_b",at:Date.now(),status:"open",note:"Where is my hat?"}})'); const s = await T.snap(Dm); return /Where is my hat\?/.test(s.html) && /Helped/.test(s.html); })());
  ok("a kid on the trip page can ask (the button opens the ask sheet)", await (async () => { const d = T.D.kidtab; d.run("_tfKA={}; tkKid=null"); d.run('showTab("kids")'); const s = await T.snap(d); return /tpc-root/.test(s.html) && /🙋 I need Mom/.test(s.html) && typeof d.run("hrAskOpen") === "function"; })());
  ok("the button rides only with the trip page on a trip day (a normal day's Corner and trip page are as before — section 1)", T.D.kidtab.run("tfKid('kid_a')").length > 0 && T.D.kidtab.run("tkKid=null; _tfKA.kid_a=_amToday(); tfKid('kid_a')") === "");

  // ── 8. 🧳 My list: each grown-up's own rows that travel + their to-dos ──
  console.log("8. 🧳 My list on Mom's and Dad's trip screens");
  { const W = await world({}); const d = W.dev("m", "dev_m", { mom: true }), dd = W.dev("d", "dev_d", { search: "?kiosk=dad" }); [d, dd].forEach(x => x.load(TFJS));
    await W.at(2026, 11, 21, 9, 0);
    d.run('momdayData[_todayStr()]=Object.assign({},momdayData[_todayStr()],{todos:{tq1:{text:"Call the hotel",done:false,ts:1}}});');
    d.run('mpSubView="plan"; showTab("moms-plan")'); const s = await W.snap(d), my = s.html.slice(s.html.indexOf("🧳 My list"), s.html.indexOf("tf-add"));
    ok("Mom's trip screen: 🧳 My list with her travelling row (Morning tea), drawn by Mom's Day's own row and ticked by mcToggle", /🧳 My list/.test(s.html) && /onclick="mcToggle\('tea'\)"/.test(my) && /Morning tea/.test(my), my.slice(0, 400));
    ok("…a home-only row (Wipe the fridge) never shows, nor Dad's row", !/Wipe the fridge/.test(s.html) && !/Trash to the curb/.test(s.html));
    ok("…her running to-dos, ticked by her own to-do tap (momdayToggleTodo)", /Call the hotel/.test(my) && /momdayToggleTodo\('tq1','2026-11-21'\)/.test(my));
    ok("…the row is the one her everyday My day shows (the same _mcRow html)", my.indexOf(d.run("_mcRow('tea',mcAll().tea,_todayStr())")) > 0);
    const m = W.mark(); d.run("mcToggle('tea')"); await W.flush(500); const s2 = await W.snap(d);
    ok("ticking it is her existing door: one write momday/<today>/chores/tea, and it shows done", W.since(m).filter(x => x.dev === "dev_m").map(x => x.path).join() === "momday/2026-11-21/chores/tea" && /text-decoration:line-through">☕?\s*Morning tea|line-through">Morning tea/.test(s2.html), W.since(m).map(x => x.path));
    const t = await W.snap(dd);
    ok("Dad's trip screen: his travelling row (Trash to the curb) ticked by dcToggle; none of Mom's", /onclick="dcToggle\('trash'\)"/.test(t.html) && !/Morning tea|Call the hotel/.test(t.html));
    ok("…his own to-do tap (ddTodoToggle) and add box", /id="dd-todo-new"/.test(t.html) && /ddTodoAdd\(\)/.test(t.html));
    ok("the preview the night before has no My list (it is tomorrow's screen)", /^(?![\s\S]*🧳 My list)/.test(d.run("(function(){ var e={innerHTML:''}; renderTripFace(e,{who:'mom',d:tripDay(_amToday()),iso:_amToday(),prev:true}); return e.innerHTML; })()")));
    ok("Take over off: no rows can travel, so My list is the to-dos alone", (() => { d.run("householdData.meta.takeover=0; hhAutoTake=function(){ return false; };"); const ids = d.run("JSON.stringify(_tfTest.myRows('mom'))"); return ids === "[]"; })());
  }

  // ── 9. 💰 Add today's spending? (from 6 PM, away days) ──
  console.log("9. 💰 Add today's spending? on the trip screen");
  { const W = await world({}); const d = W.dev("m", "dev_m", { mom: true }), dd = W.dev("d", "dev_d", { search: "?kiosk=dad" }), k = W.dev("k", "dev_k", { kid: "kid_a" });
    [d, dd, k].forEach(x => { x.load(TKJS); x.load(TFJS); });
    const SP = "💰 Add today's spending?", reads = x => x.refs.filter(p => p === "trips/spend/t1").length;
    const open = async (x) => { x.run('mpSubView="dad"; tab="moms-plan"'); x.run(x === dd ? 'mpSubView="dad"' : 'mpSubView="plan"'); x.run('document.getElementById("content").innerHTML=""'); return (await W.snap(x)).html; };
    await W.at(2026, 11, 21, 17, 59);
    ok("5:59 PM: no line, and trips/spend is not read", (await open(d)).indexOf(SP) < 0 && reads(d) === 0);
    await W.at(2026, 11, 21, 18, 5); let h = await open(d);
    ok("6:05 PM, nothing dated today (yesterday's entry is never mentioned): the line, opening Money's ＋ $ (tfGo … 'add')", h.indexOf(SP) > 0 && /class="tf-spend" onclick="tfGo\('t1','add','m'\)"/.test(h) && !/yesterday/i.test(h));
    for (let i = 0; i < 4; i++) { d.run("renderAll()"); await W.flush(500); }
    ok("…trips/spend/t1 read ONCE for that opening, however many paints (no listener)", reads(d) === 1 && !d.refs.some(p => /trips\/spend/.test(p) && false), d.refs.filter(p => /spend/.test(p)));
    W.db.tree.root.trips.spend.t1.s2 = { amt: 8, cat: "food", day: "2026-11-21", by: "mom" };   // she adds today's spending (on the Money page)
    h = await open(d);
    ok("once something is dated today the line goes (read again on the next opening)", h.indexOf(SP) < 0 && reads(d) === 2);
    delete W.db.tree.root.trips.spend.t1.s2; h = await open(dd);
    ok("Dad's link from 6 PM: his line opens his side's ＋ $", h.indexOf(SP) > 0 && /tfGo\('t1','add','d'\)/.test(h));
    k.run('showTab("kids")'); ok("never on a kid's device (their Corner / trip page)", (await W.snap(k)).html.indexOf(SP) < 0 && reads(k) === 0);
    ok("never in the night-before preview", d.run("(function(){ var e={innerHTML:''}; renderTripFace(e,{who:'mom',d:{mode:'away',id:'v1',name:'x',n:1,of:5},iso:'2026-11-22',prev:true}); return e.innerHTML; })()").indexOf(SP) < 0);
    await W.at(2026, 11, 25, 19, 0); d.run('mpSubView="plan"; showTab("moms-plan")');
    ok("the home day (no trip screen): no line", (await W.snap(d)).html.indexOf(SP) < 0);
  }

  // ── 10. 🧳 ＋ $ for <trip> before and after the trip ──
  console.log("10. 🧳 ＋ $ for the trip — Mom's Home Base and Dad's Day");
  { const CH = /class="tf-chip" onclick="tfGo\('t1','add','(m|d)'\)">🧳 ＋ \$ for Beach Trip</;
    const home = async (W, x) => { x.run('mpSubView="plan"; showTab("moms-plan"); document.getElementById("content").innerHTML=""'); await W.snap(x); return (await W.snap(x)).html; };
    const dad = async (W, x) => { x.run('mpSubView="dad"; document.getElementById("content").innerHTML=""'); await W.snap(x); return (await W.snap(x)).html; };
    { const W = await world({ trip: false }); const d = W.dev("m", "dev_m", { mom: true }); d.load(TFJS);
      await W.at(2026, 11, 10, 9, 0); ok("a break near with NO trip tied to it: no chip", !/tf-chip/.test(await home(W, d))); }
    { const W = await world({ closed: true }); const d = W.dev("m", "dev_m", { mom: true }); d.load(TFJS);
      await W.at(2026, 11, 10, 9, 0); ok("a finished trip: no chip", !/tf-chip/.test(await home(W, d))); }
    const W = await world({}); const d = W.dev("m", "dev_m", { mom: true }), dd = W.dev("d", "dev_d", { search: "?kiosk=dad" }), k = W.dev("k", "dev_k", { kid: "kid_a" }),
      kc = W.dev("kc", "dev_kc", { search: "?kiosk=corner", kid: "kid_a" }), g = W.dev("g", "dev_g", { search: "?kiosk=general" }), pl = W.dev("p", "dev_p", { search: "?kiosk=play" });
    [d, dd, k, kc, g, pl].forEach(x => x.load(TFJS));
    await W.at(2026, 9, 1, 9, 0);
    ok("80 days before (no break within 60 days): no chip, trips/list not read for it", !/tf-chip/.test(await home(W, d)) && d.refs.filter(p => p === "trips/list").length === 0);
    await W.at(2026, 11, 10, 9, 0); const r0 = d.refs.length; const h = await home(W, d);
    ok("10 days before: Mom's Home Base has \"🧳 ＋ $ for Beach Trip\", opening Money's ＋ $", CH.test(h) && CH.exec(h)[1] === "m");
    for (let i = 0; i < 4; i++) { d.run("renderAll()"); await W.flush(500); }
    ok("…trips/list read once for that opening of the page", d.refs.slice(r0).filter(p => p === "trips/list").length === 1, d.refs.slice(r0).filter(p => p === "trips/list").length);
    const dh = await dad(W, dd); ok("Dad's link: Dad's Day has the chip, opening his side", CH.test(dh) && CH.exec(dh)[1] === "d");
    ok("no chip on a kid's tablet, the Corner link, the shared tablet, the School Room console (even with Mom mode on there)", [k, kc, g, pl].every(x => { x.run("haMomOn()"); const r = x === k ? "" : x.run("tfChip(0)+tfChip(1)"); x.run("haMomOff()"); return r === "" && x.run("tfChip(0)") === ""; }));
    await W.at(2026, 11, 21, 9, 0); d.run("tfRegular()");
    ok("an away day in 🏠 Regular app: no chip (the trip screen has ＋ $)", !/tf-chip/.test(await home(W, d))); d.run("tfBack()");
    await W.at(2026, 11, 25, 9, 0); ok("the home day after: the chip again", CH.test(await home(W, d)));
    await W.at(2026, 11, 30, 9, 0); ok("5 days after the end: still", CH.test(await home(W, d)));
    await W.at(2026, 12, 3, 9, 0); ok("8 days after the end: gone", !/tf-chip/.test(await home(W, d)));
    W.db.tree.root.trips.list.t1.closed = true; await W.at(2026, 11, 26, 9, 0); d.run('document.getElementById("content").innerHTML=""');
    ok("marked finished (read on the next opening): gone", !/tf-chip/.test(await home(W, d)));
  }
  console.log("10b. a normal day with no trip anywhere: identical to the tree without TRIPFACE (tripface.js loaded)");
  { const T2 = await world({ novac: true, trip: false }), B2 = await world({ novac: true, trip: false, base: true });
    const tm = T2.dev("mom", "dev_mom", { mom: true }), bm = B2.dev("mom", "dev_mom", { mom: true }), td = T2.dev("dad", "dev_dad", { search: "?kiosk=dad" }), bd = B2.dev("dad", "dev_dad", { search: "?kiosk=dad" });
    tm.load(TFJS); td.load(TFJS); await T2.at(2026, 11, 18, 19, 0); await B2.at(2026, 11, 18, 19, 0);
    const a = strip(await look(T2, tm, "mom")) + strip(await look(T2, td, "dad")), b = strip(await look(B2, bm, "mom")) + strip(await look(B2, bd, "dad"));
    ok("Mom's device and Dad's link: every tab, area and page identical, and no trips/ read at all", a === b && !tm.refs.concat(td.refs).some(p => /^trips/.test(p)));
  }

  // ── 11. the ＋ $ door with tripmoney.js loaded ──
  console.log("11. ＋ $ really opens Money's add sheet");
  { const W = await world({}); const d = W.dev("m", "dev_m", { mom: true }); [TFJS, TPJS, TMJS].forEach(s => d.load(s));
    await W.at(2026, 11, 21, 9, 0); d.run('mpSubView="plan"; showTab("moms-plan")'); await W.snap(d); await W.flush(3000);
    const m = W.mark(); d.run("tfGo('t1','add','m')"); await W.flush(4000); await W.snap(d);
    const st = JSON.parse(d.run("JSON.stringify((function(){ var s=_tpmTest.state(); return {tid:s.tid, sheet:s.sheet}; })())"));
    ok("Money's page is open on the trip and its ＋ $ sheet is up (the amount box drawn)", d.get("mpSubView") === "trips" && st.tid === "t1" && st.sheet === "add" && /id="tpm-amt"/.test(String(d.ctx.document.getElementById("tp-part").innerHTML)), st);
    ok("…opening it wrote nothing", W.since(m).filter(x => x.dev === "dev_m").length === 0, W.since(m).filter(x => x.dev === "dev_m"));
  }

  // ── 12. 🧳 Today on the trip (tripjobs.js renderTripJobsToday) ──
  console.log("12. 🧳 Today on the trip — the grown-ups' trip jobs for today");
  { const STUB = 'window.renderTripJobsToday=function(el,ctx){ window.__tj=(window.__tj||[]).concat([JSON.stringify({tid:ctx.tid,role:ctx.role,me:ctx.me,days:ctx.days,people:ctx.people.map(function(p){ return p.id+":"+p.kind; }),trip:ctx.trip.name,redraw:typeof ctx.redraw})]); el.innerHTML=window.__tjDraw?"<b>JOBS "+ctx.me+"</b>":""; };';
    const W = await world({}); const d = W.dev("m", "dev_m", { mom: true }), dd = W.dev("d", "dev_d", { search: "?kiosk=dad" }), k = W.dev("k", "dev_k", { kid: "kid_a" });
    [d, dd, k].forEach(x => { x.load(TKJS); x.load(TFJS); });
    const open = async (x, v) => { x.run('tab="moms-plan"; mpSubView="' + (v || "plan") + '"; document.getElementById("content").innerHTML=""'); return (await W.snap(x)).html; };
    const calls = x => JSON.parse(x.run("JSON.stringify(window.__tj||[])")).map(s => JSON.parse(s));
    await W.at(2026, 11, 21, 9, 0);
    let h = await open(d);
    ok("tripjobs.js not there: it is fetched (once), and the screen leaves no trace meanwhile", !/tf-jobs/.test(h) && d.scripts.filter(s => /^tripjobs\.js/.test(s)).length === 1);
    d.scriptEls.filter(s => /^tripjobs\.js/.test(s.src)).forEach(s => s.onerror && s.onerror()); h = await open(d);
    ok("a failed fetch: still no trace, no second fetch at once …", !/tf-jobs/.test(h) && d.scripts.filter(s => /^tripjobs\.js/.test(s)).length === 1);
    await W.flush(61000); await open(d); ok("… it tries again a minute later", d.scripts.filter(s => /^tripjobs\.js/.test(s)).length === 2);
    d.run("window.renderTripJobs=function(){};"); h = await open(d); const n0 = d.scripts.length;
    ok("a tripjobs.js without renderTripJobsToday (an older copy): no trace, not fetched again", !/tf-jobs/.test(h) && (await open(d), d.scripts.length === n0));
    d.run(STUB + "window.__tjDraw=true;"); h = await open(d);
    const c1 = calls(d);
    ok("present: a 🧳 Today on the trip spot right under 🧳 My list, drawn by tripjobs.js", h.indexOf('id="tf-jobs"') > h.indexOf("🧳 My list") && h.indexOf('id="tf-jobs"') < h.indexOf("tf-doors") && /JOBS mom/.test(d.run("_tfTest.jobs().el.innerHTML")));
    ok("…called with Mom's ctx: the trip, its days from the break, the people going, role and me \"mom\", a redraw", c1.length === 1 && J(c1[0]) === J({ tid: "t1", role: "mom", me: "mom", days: { start: START, end: END, home: HOME, n: 6 }, people: ["kid_a:kid", "kid_b:kid", "mom:mom", "dad:dad"], trip: "Beach Trip", redraw: "function" }), c1);
    for (let i = 0; i < 4; i++) { d.run("renderAll()"); await W.flush(500); }
    ok("…called ONCE per opening of the screen however many paints (its read is once per call)", calls(d).length === 1);
    await open(d); ok("…and once again on the next opening", calls(d).length === 2);
    d.run("window.__tjDraw=false;"); await open(d);
    ok("draws nothing (nothing due today): the spot is empty and hidden (.tf-jobs:empty)", d.run("_tfTest.jobs().el.innerHTML") === "" && /\.tf-jobs:empty\{display:none\}/.test(TFJS));
    dd.run(STUB + "window.__tjDraw=true;"); await open(dd, "dad"); const c2 = calls(dd);
    ok("Dad's link: called with Dad's ctx (role and me \"dad\")", c2.length === 1 && c2[0].role === "dad" && c2[0].me === "dad" && c2[0].tid === "t1");
    k.run(STUB); k.run('showTab("kids")'); await W.snap(k); ok("never on a kid's device", calls(k).length === 0);
    const before = calls(d).length; d.run("(function(){ var e={innerHTML:''}; renderTripFace(e,{who:'mom',d:{mode:'away',id:'v1',name:'x',n:1,of:5},iso:'2026-11-22',prev:true}); return e.innerHTML; })()");
    ok("never in the night-before preview", calls(d).length === before);
    { const W2 = await world({ trip: false }); const m2 = W2.dev("m", "dev_m", { mom: true }); m2.load(TFJS); m2.run(STUB); await W2.at(2026, 11, 21, 9, 0);
      m2.run('mpSubView="plan"; showTab("moms-plan")'); const s = await W2.snap(m2); ok("a trip-mode break with no trip page: no spot, no call", !/tf-jobs/.test(s.html) && calls(m2).length === 0); }
    ok("tripface.js reads nothing new for it (still only trips/list and trips/spend)", count(TFJS.replace(/^\s*\/\/[^\n]*$/gm, ""), "db.ref(") === 2);
  }
  console.log("12b. with the real tripjobs.js");
  { const W = await world({}); const d = W.dev("m", "dev_m", { mom: true }), dd = W.dev("d", "dev_d", { search: "?kiosk=dad" }); [d, dd].forEach(x => { x.load(TFJS); x.load(TJJS); });
    await W.at(2026, 11, 21, 9, 0); d.run('mpSubView="plan"; showTab("moms-plan")'); await W.snap(d); await W.flush(3000); await W.snap(d);
    const el = () => String(d.run("_tfTest.jobs().el.innerHTML"));
    ok("Mom's screen: today's trip job for her (🧺 Laundry day), with tripjobs.js's own tick; not Dad's, not a later day's", /🧳 Trip jobs today/.test(el()) && /Laundry day/.test(el()) && /tpjTick\('j1'\)/.test(el()) && !/Gas up the car|Mail the postcards/.test(el()), el().slice(0, 300));
    const m = W.mark(); d.run("tpjTick('j1')"); await W.flush(2000);
    ok("its tick is tripjobs.js's own write (trips/jobs/t1/j1/done = today), and the spot redraws ticked", W.since(m).filter(x => x.dev === "dev_m").some(x => /trips\/jobs\/t1/.test(x.path) || (x.keys || []).some(k => /^trips\/jobs\/t1\/j1\/done$/.test(k))) && W.db.get("trips/jobs/t1/j1/done") === "2026-11-21" && /tpj-row done/.test(el()), W.since(m));
    dd.run('mpSubView="dad"; tab="moms-plan"'); await W.snap(dd); await W.flush(3000); await W.snap(dd);
    const de = String(dd.run("_tfTest.jobs().el.innerHTML"));
    ok("Dad's link: his job (Gas up the car), not Mom's", /Gas up the car/.test(de) && !/Laundry day/.test(de), de.slice(0, 300));
    await W.at(2026, 11, 22, 9, 0); d.run('document.getElementById("content").innerHTML=""'); await W.snap(d); await W.flush(3000);
    ok("a day with nothing due for her: the spot draws nothing", el() === "");
  }

  // ── 7. ?dryrun=1 and the rest ──
  console.log("7. ?dryrun=1, start-up");
  { const W = await world({}); const d = W.dev("m", "dev_m", { mom: true, search: "?dryrun=1" }); d.load(TFJS); d.load(TPJS);
    await W.at(2026, 11, 21, 9, 0); const m0 = W.mark();
    d.run('mpSubView="plan"; showTab("moms-plan")'); const s = await W.snap(d);
    d.run("tfRegular()"); await W.snap(d); d.run("tfBack()"); d.run("tfGo('t1','add','m')"); await W.flush(4000);
    ok("?dryrun=1: the trip screen draws, every tap works, nothing is written", /tf-home/.test(s.html) && W.since(m0).filter(x => x.dev === "dev_m").length === 0, W.since(m0).filter(x => x.dev === "dev_m"));
  }
  ok("no TRIPFACE function is in the boot functions (initFb / boot)", (() => { const f = n => { const i = SRC.indexOf("function " + n + "("); return SRC.slice(i, SRC.indexOf("\n}\n", i)); }; return !/\btf[A-Z]\w*\(|tripFaceOn/.test(f("initFb") + f("boot")); })());

  try { fs.unlinkSync(BASE_PATH); } catch (e) { }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); try { fs.unlinkSync(BASE_PATH); } catch (x) { } process.exit(1); });

/*
 * test_lg_lite.js — LGLITE, the LG TV's light mode, step 1 (her words 2026-12-02: "I wanna make a specific family console for the
 * LG. What I need is [Mastery], the schedule, and Kids Corner. And then all the other data and stuff wouldn't need to load." ·
 * "Yes, build step 1").
 *
 * What it proves:
 *   1. The switch (lgLite): on for the LG's browser or ?lite=lg (sticks); off with ?lite=0 (sticks until ?lite=lg / ?lite=1);
 *      off for another family, off under every kiosk link, off in the Node harnesses; it never throws.
 *   2. Light mode OFF changes nothing: the WHOLE app boots (test_fixtures/demo_week_sandbox.js) twice — once as this tree and
 *      once as "the app before" (this tree with the LGLITE block and every `// LGLITE` line taken out, each removal checked) —
 *      and the database feeds it attaches are the same, in the same order (default browser; the LG with ?lite=0; the LG for
 *      another family; the LG under each kiosk link).
 *   3. Light mode ON attaches exactly the app before's feeds minus LG_LITE_SKIP — same order — and every week feed, mastery,
 *      curriculum, settings/*, .info/connected, regen_lock and settings/codeVersion are still attached; nothing more is written
 *      to the database than the app before writes; the three pages draw; a hidden page lands on the Schedule; the hidden tabs
 *      and the gear leave the tab bar (the CSS rule) and Mom's Day / Units draw nothing there.
 *   4. The skip list is written out here (SKIP), so changing it fails loudly — and each entry carries its proof below.
 *
 * WHY EACH FEED IS SKIPPED (who reads what it fills; none of them can run on the LG). Proven 2026-12-02 on a reference graph of
 * the whole app (index.html + every *.js it loads; every identifier in code AND in strings — onclick handlers — counts as a
 * reference; lexical scoping for nested functions), walked from everything that runs at load (top-level code, initFb and every
 * listener callback, timers, the page markup's own buttons) with only these doors closed: the hidden pages' renderers
 * (renderMomsPlan, renderNotebook, renderUnits, renderSitter, renderPlay, renderSupplies, renderActivities, renderHistory,
 * renderPace — every caller is behind a tab check, or behind lgLiteBlocks for renderMomsPlan / renderUnits), the Schedule's
 * Admin hub (lgLiteGate keeps schedShowAdmin off), the hidden tab buttons and the ⚙️ gear. The scheduler, check-offs, points,
 * Mastery, Kids' Corner (and play.js / notebooks.js / the trip pages it can load) all stay in the walk.
 *   esa                 → esaData: read only by esa.js, loaded only by renderPurchasesView (Admin ▸ 💰 / Mom's Day ▸ Budget).
 *   notebookStories     → notebookStories: haNbContext, haGenerateStory, renderNotebook — the Notebook tab / Admin ▸ Generate.
 *   notebookPersonal    → notebookPersonal: haNbContext, nbSavePersonal (whole-node set), renderNotebook — Notebook tab only.
 *   notebookActivities  → nbActivities: haNbContext, nbAct* (incl. the whole-node nbActSaveMeta), renderNotebook — Notebook tab only.
 *   act_favs            → actFavs: renderActCards, toggleActFav (whole-node set) — the Activities page only.
 *   wellness/* (7)      → wellness*: mpInit, renderMPWeigh, mw* savers, mwBPChip — Mom's Day ▸ Wellness only.
 *   kitchen/settings    → kitSettings: mpInit, renderMomsDay, renderKitchen, kitSetOrderDay, kitSweepDue, grPreShopDay,
 *                         panImportApply, momDayStripHTML — Mom's Day ▸ Kitchen / Grocery only.
 *   att_overrides       → attOverrides: renderHistory's attendance + printRecordReport, setAttOverride — History only.
 *   settings/myDayOrder → myDayOrderData: mdwCols / mdwSave / mdwReset — Mom's Day ▸ Home Base widgets only.
 *   settings/momDayOrder, settings/dadDayOrder → ssOrderData: ssOrder / ssSave / ssReset — the Mom's Day / Dad's Day pages only.
 *   settings/whatsNewSeen → whatsNewSeen: wnCurrent / wnGotIt — Mom's ✨ What's new only.
 * Nothing reads their localStorage mirrors except the same functions (ha_nb_*, act_favs, wellness_*, ha_kit_settings,
 * ha_att_overrides, ha_myday_order, ha_day_order — checked by grep). Every OTHER boot feed was kept: each has a reader on the
 * Schedule / Mastery / Kids' Corner, in the scheduler or a timer, in a writer, or in the Mom's-Day badge count (hbAlertsSoon runs
 * on every paint, so plans, bills, worksheets, messages, the kitchen and household feeds it reads stay).
 *
 *   run:  node test_lg_lite.js
 */
"use strict";
process.env.TZ = "America/New_York";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const INDEX = path.join(__dirname, "index.html");
const html = fs.readFileSync(INDEX, "utf8");

let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ✓ " + n); } else { fail++; console.log("  ✗ " + n + (x !== undefined ? "  → " + JSON.stringify(x).slice(0, 900) : "")); } };

// the skip list, written out — a change to LG_LITE_SKIP must change this line too
const SKIP = ["esa", "notebookStories", "notebookPersonal", "notebookActivities", "act_favs",
  "wellness/weighins", "wellness/cycle", "wellness/periods", "wellness/bpDad", "wellness/bp", "wellness/symptoms", "wellness/symptomBank",
  "kitchen/settings", "att_overrides", "settings/myDayOrder", "settings/momDayOrder", "settings/dadDayOrder", "settings/whatsNewSeen"];
const LG_UA = "Mozilla/5.0 (Linux; NetCast; U) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.0.0 Safari/537.36 SmartTV/10.0 Colt/2.0";

// ── 0. the block, the call sites, "the app before" ───────────────────────────────────────────────────────────────────────
console.log("── the code ──");
const bm = /\n\/\/ LGLITE_START[\s\S]*?\n\/\/ LGLITE_END\n/.exec(html);
ok("one LGLITE block", !!bm && html.split("// LGLITE_START").length === 2 && html.split("// LGLITE_END").length === 2);
const block = bm ? bm[0] : "";
const skipInCode = (() => { const m = /var LG_LITE_SKIP=(\[[\s\S]*?\]);/.exec(block); try { return m ? JSON.parse(m[1]) : null; } catch (e) { return null; } })();
ok("LG_LITE_SKIP is exactly the list written in this test", JSON.stringify(skipInCode) === JSON.stringify(SKIP), skipInCode);
ok("the pages kept are the Schedule, Mastery and Kids' Corner", /var LG_LITE_TABS=\["schedule","mastery","kids"\];/.test(block));
ok("no 🔀 anywhere in index.html", html.indexOf("\u{1F500}") < 0);

// every call site is a whole line ending in a `// LGLITE…` comment, so "the app before" is this file without them
const lines = html.split("\n");
const siteIdx = lines.map((l, i) => /\/\/ LGLITE(?!_START|_END)/.test(l) && !/^\/\/ /.test(l.trim()) ? i : -1).filter(i => i >= 0);
const inBlock = (() => { const a = lines.findIndex(l => l.startsWith("// LGLITE_START")), b = lines.findIndex(l => l === "// LGLITE_END"); return i => i > a && i < b; })();
const sites = siteIdx.filter(i => !inBlock(i));
ok("21 call sites (showTab, the paint gate, Mom's Day, Units, 17 feed lines)", sites.length === 21, sites.map(i => lines[i].trim().slice(0, 60)));
const skipLines = sites.filter(i => /^\s*if\(!\(typeof lgSkip==="function"&&lgSkip\(/.test(lines[i]));
ok("17 feed lines, each a bare `if(!(…lgSkip(\"…\")))` over the attach line that follows it", skipLines.length === 17 &&
  skipLines.every(i => /\)\)\)   \/\/ LGLITE: /.test(lines[i]) && /^\s*(db\.ref\("|\["mom","dad"\]\.forEach\(w=>db\.ref\(")/.test(lines[i + 1])),
  skipLines.map(i => lines[i + 1].trim().slice(0, 50)));
const keysOnLines = [].concat(...skipLines.map(i => (lines[i].match(/lgSkip\("([^"]+)"\)/g) || []).map(s => s.slice(8, -2))));
ok("the feed lines name every skipped feed once, and the next line attaches that feed", JSON.stringify(keysOnLines.slice().sort()) === JSON.stringify(SKIP.slice().sort()) &&
  skipLines.every(i => { const ks = (lines[i].match(/lgSkip\("([^"]+)"\)/g) || []).map(s => s.slice(8, -2)); const nx = lines[i + 1];
    return ks.every(k => nx.indexOf('db.ref("' + k + '")') >= 0 || (/DayOrder$/.test(k) && nx.indexOf('db.ref("settings/"+w+"DayOrder")') >= 0)); }), keysOnLines);
const pageSites = sites.filter(i => skipLines.indexOf(i) < 0).map(i => lines[i].trim());
ok("showTab's first door, the paint gate, Mom's Day and Units each have their one line", pageSites.length === 4 &&
  pageSites.some(l => l === 'if(typeof lgLiteTab==="function") t=lgLiteTab(t);   // LGLITE: on the LG a hidden page lands on the Schedule') &&
  pageSites.some(l => l.indexOf('try{ if(typeof lgLiteGate==="function") lgLiteGate(); }catch(e){}   // LGLITE') === 0) &&
  pageSites.some(l => l.indexOf('if(typeof lgLiteBlocks==="function"&&lgLiteBlocks("moms-plan")) return;') === 0) &&
  pageSites.some(l => l.indexOf('if(typeof lgLiteBlocks==="function"&&lgLiteBlocks("units")) return;') === 0), pageSites);
const near = (i, re) => re.test(lines[i - 1] || "");
ok("…in the right places (after the Envirothon and household doors, after the trip-face fix, at the top of each renderer)",
  sites.some(i => /lgLiteTab/.test(lines[i]) && near(i, /HHHOME/) && /envSiteTabGate/.test(lines[i - 2]) && /^function showTab\(/.test(lines[i - 3])) &&
  sites.some(i => /lgLiteGate/.test(lines[i]) && near(i, /tfTabFix/) && /^function _renderAllInner\(/.test(lines[i - 2])) &&
  sites.some(i => /lgLiteBlocks\("moms-plan"\)/.test(lines[i]) && /luLgPage/.test(lines[i - 1]) && /^function renderMomsPlan\(el\)\{$/.test(lines[i - 2])) &&
  sites.some(i => /lgLiteBlocks\("units"\)/.test(lines[i]) && /^function renderUnits\(el\)\{$/.test(lines[i - 1])));
const beforeHtml = lines.filter((l, i) => sites.indexOf(i) < 0).join("\n").replace(block, "\n");
ok("the app before: block and all 21 lines taken out, nothing else", beforeHtml.indexOf("LGLITE") < 0 && beforeHtml.length === html.length - block.length + 1 - sites.reduce((a, i) => a + lines[i].length + 1, 0));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "lglite-"));
const WPO = require(path.join(__dirname, "test_fixtures", "wellpriv_out.js")).out;   // WELLPRIV (Health slice 9, 2026-12-05): its gate on the wellness feeds is taken out on both
// sides of the booted comparisons, so this test still measures the light mode alone (test_wellness_private.js checks WELLPRIV)
const BEFORE = path.join(TMP, "index_before.html"); fs.writeFileSync(BEFORE, WPO(beforeHtml));
const BOOT = path.join(TMP, "index_boot.html"); fs.writeFileSync(BOOT, WPO(html));   // WELLPRIV

// Chrome 108 (the TV): nothing newer in what this change added
const added = block + "\n" + sites.map(i => lines[i]).join("\n");
const NEW_SYNTAX = [/\?\.[A-Za-z_$(\[]/, /\?\?/, /\|\|=/, /&&=/, /\.at\(/, /\bstructuredClone\b/, /Object\.hasOwn\b/, /\.findLast(Index)?\(/, /\bstatic\s*\{/, /#[A-Za-z_]\w*\s*[=(;]/, /\.replaceAll\(/, /\bawait\b/, /\bclass\b/];
ok("Chrome-108 safe: no ?. ?? ||= &&= .at( structuredClone hasOwn findLast static{} #private replaceAll await class", NEW_SYNTAX.every(re => !re.test(added)), NEW_SYNTAX.filter(re => re.test(added)).map(String));
try { new vm.Script(block, { filename: "LGLITE" }); ok("the block parses", true); } catch (e) { ok("the block parses", false, e.message); }

// ── 1. the switch ─────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n── the switch ──");
function sw(o) {
  const store = o.store || new Map();
  const ctx = { navigator: { userAgent: o.ua || "Mozilla/5.0 (Macintosh) Chrome/131" }, location: { search: o.search || "" }, HA_IS_HOWE: o.howe !== false,
    localStorage: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    HA_LS: { getItem: k => o.kioskLs && k === "ha_kiosk" ? o.kioskLs : null } };
  vm.createContext(ctx);
  const kiosk = ["_kiosk", "_kioskR", "_kioskD", "_kioskK"].map(n => { const a = html.indexOf("function " + n + "()"); return html.slice(a, html.indexOf("\n", a)); }).join("\n");
  vm.runInContext("var tab='schedule';\n" + kiosk + "\n" + block + "\nthis.r=lgLite();", ctx);
  return { on: ctx.r, store };
}
ok("an ordinary browser: off", sw({}).on === false);
ok("the LG's browser (NetCast / SmartTV): on", sw({ ua: LG_UA }).on === true);
ok("webOS's other user agent (Web0S): on", sw({ ua: "Mozilla/5.0 (Web0S; Linux/SmartTV) Chrome/108" }).on === true);
ok("the LG for another family (HA_IS_HOWE false): off", sw({ ua: LG_UA, howe: false }).on === false);
["play", "schoolroom", "routines", "general", "dad", "corner"].forEach(k => {
  ok("the LG under the ?kiosk=" + k + " link: off", sw({ ua: LG_UA, search: "?kiosk=" + k }).on === false);
  ok("the LG with a remembered " + k + " kiosk: off", sw({ ua: LG_UA, kioskLs: k }).on === false); });
{ const st = new Map();
  ok("?lite=0 on the LG: off", sw({ ua: LG_UA, search: "?lite=0", store: st }).on === false);
  ok("…and it sticks for the next start", sw({ ua: LG_UA, store: st }).on === false && st.get("ha_lite") === "0");
  ok("?lite=1 clears it: on again", sw({ ua: LG_UA, search: "?lite=1", store: st }).on === true && !st.has("ha_lite"));
  sw({ ua: LG_UA, search: "?lite=0", store: st });
  ok("?lite=lg clears an off too", sw({ ua: LG_UA, search: "?a=1&lite=lg", store: st }).on === true && st.get("ha_lite") === "lg"); }
{ const st = new Map();
  ok("?lite=lg on another device: on (for trying it)", sw({ search: "?lite=lg", store: st }).on === true);
  ok("…and it sticks there", sw({ store: st }).on === true);
  ok("…until ?lite=0", sw({ search: "?lite=0", store: st }).on === false && sw({ store: st }).on === false);
  ok("…or ?lite=1", sw({ search: "?lite=lg", store: st }).on === true && sw({ search: "?lite=1", store: st }).on === false && sw({ store: st }).on === false); }
ok("?lite=lg for another family: off", sw({ search: "?lite=lg", howe: false }).on === false);
ok("?lite=lgx / ?lite=10 are not the switch", sw({ search: "?lite=lgx" }).on === false && sw({ ua: LG_UA, search: "?lite=10" }).on === true);
{ const ctx = { navigator: null, location: null }; vm.createContext(ctx); let err = null;
  try { vm.runInContext("function _kiosk(){ throw 1; }\n" + block + "\nthis.r=lgLite();", ctx); } catch (e) { err = e; }
  ok("never throws (no navigator, no location, no localStorage, a kiosk check that throws): off", !err && ctx.r === false, err && String(err)); }

// ── 2/3. the whole app, booted ────────────────────────────────────────────────────────────────────────────────────────────
const HOWE = undefined;   // no family file = Howe's own app (HA_IS_HOWE true)
const RIDGE = { familyId: "ridge", familyName: "Ridge Family", windowText: "School day",
  firebase: { apiKey: "x", authDomain: "x.local", databaseURL: "https://x.local", projectId: "x" },
  roster: [{ id: "nora", name: "Nora", color: "#1e3a5f", badge: "#dbeafe", schoolAge: true }] };
const START = new Date(2026, 11, 2, 10, 0, 0).getTime();   // Wednesday 2 Dec 2026, 10:00 — a school day
async function bootOne(indexPath, o) {
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = S.makeDb({}, clock, sched);
  const attached = [];
  const api0 = db.api.bind(db);
  const wrap = (r) => { const w = Object.create(r);
    w.on = function (ev, cb, err) { attached.push(ev + " " + r.path); return r.on(ev, cb, err); };
    w.once = function (ev, cb, err) { attached.push("once:" + ev + " " + r.path); return r.once(ev, cb, err); };
    w.child = (c) => wrap(r.child(c));
    ["orderByKey", "limitToLast", "orderByChild", "equalTo", "limitToFirst"].forEach(k => { w[k] = function () { r[k].apply(r, arguments); return w; }; });
    return w; };
  db.api = (dev) => { const a = api0(dev); return Object.assign({}, a, { ref: (p) => wrap(a.ref(p)) }); };
  const search = o.search || "";
  const globals = {
    navigator: { userAgent: o.ua || "HarnessNode", onLine: true, language: "en-US", languages: ["en-US"], platform: "Node", maxTouchPoints: 0, vibrate() { return false; }, clipboard: { writeText() { return Promise.resolve(); } } },
    location: { search, hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/" + search, origin: "https://demo.local", hash: "", reload() {}, assign() {}, replace() {} } };
  const A = S.bootDevice({ name: o.name || "dev", dev: "dev_a", db, clock, sched, family: o.family, indexPath, globals });
  await sched.run(clock.now + (+process.env.LGLITE_RUN_MS || 120000));
  return { A, db, clock, sched, attached, errors: sched.errors };
}
const diffSeq = (a, b) => { const out = []; const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) { out.push(i + ": " + a[i] + " | " + b[i]); if (out.length > 6) break; } return out; };
const pathOf = s => s.replace(/^(once:)?\S+ /, "");
const writesOf = d => d.db.log.map(w => w.op + " " + w.path.replace(/^connDiary\/([^/]+)\/[^/]+/, "connDiary/$1/<this device>"));   // the diary's device id is new on every boot

(async () => {
  console.log("\n── light mode OFF: the same feeds as the app before, in the same order ──");
  const OFF = [
    { name: "an ordinary browser", o: {} },
    { name: "the LG with ?lite=0", o: { ua: LG_UA, search: "?lite=0" } },
    { name: "the LG, another family", o: { ua: LG_UA, family: RIDGE } },
    { name: "the LG, ?kiosk=play", o: { ua: LG_UA, search: "?kiosk=play" } },
    { name: "the LG, ?kiosk=routines", o: { ua: LG_UA, search: "?kiosk=routines" } },
    { name: "the LG, ?kiosk=dad", o: { ua: LG_UA, search: "?kiosk=dad" } },
    { name: "the LG, ?kiosk=corner", o: { ua: LG_UA, search: "?kiosk=corner" } },
  ];
  let beforeLG = null, afterLG = null;
  for (const c of OFF) {
    const b = await bootOne(BEFORE, c.o), a = await bootOne(BOOT, c.o);   // WELLPRIV: BOOT = this tree without WELLPRIV
    if (/dad/.test(c.name)) a.attached = a.attached.filter(x => !/wellness\/medDad/.test(JSON.stringify(x)));   // MEDDAD (2026-12-28): his link reads the short list of medicines he may see
    ok(c.name + ": light mode is off", a.A.run("lgLite()") === false);
    ok(c.name + ": " + a.attached.length + " attaches, identical to the app before", a.attached.length > 50 && JSON.stringify(a.attached) === JSON.stringify(b.attached), diffSeq(b.attached, a.attached));
    ok(c.name + ": the same database writes as the app before (" + writesOf(b).length + ")", JSON.stringify(writesOf(a)) === JSON.stringify(writesOf(b)), diffSeq(writesOf(b), writesOf(a)));
  }

  console.log("\n── light mode ON (the LG's browser, Howe) ──");
  const b = await bootOne(BEFORE, { ua: LG_UA }), a = await bootOne(BOOT, { ua: LG_UA });   // WELLPRIV
  beforeLG = b; afterLG = a;
  ok("light mode is on", a.A.run("lgLite()") === true);
  const want = b.attached.filter(s => SKIP.indexOf(pathOf(s)) < 0);
  ok("attached = the app before's feeds minus exactly the skip list, same order (" + b.attached.length + " → " + a.attached.length + ")", JSON.stringify(a.attached) === JSON.stringify(want), diffSeq(want, a.attached));
  const gone = b.attached.filter(s => SKIP.indexOf(pathOf(s)) >= 0).map(pathOf);
  ok("every skipped feed was really attached before (the list names live feeds)", SKIP.every(p => gone.indexOf(p) >= 0), SKIP.filter(p => gone.indexOf(p) < 0));
  ok("…and is attached nowhere now", a.attached.every(s => SKIP.indexOf(pathOf(s)) < 0));
  const has = p => a.attached.some(s => pathOf(s) === p);
  const wk = a.A.run("weekData.week||WK");
  const weekFeeds = b.attached.map(pathOf).filter(p => /^week\d+\//.test(p));
  ok("every week feed is still attached (" + weekFeeds.length + ", " + wk + ")", weekFeeds.length >= 8 && weekFeeds.every(has), weekFeeds.filter(p => !has(p)));
  ["mastery", "curriculum", "curriculum/done", ".info/connected", "regen_lock", "settings/codeVersion", "ha_active_wk", "calendar", "pace",
   "scheduleOverrides", "shape_sigs", "config/rules", "bank", "pointClaims", "notebookSettings", "notebookBooks", "workbooks", "kitchen/meals", "momday", "plans", "messages", "worksheets", "spotChecks", "famProgress"]
    .forEach(p => ok("still attached: " + p, has(p)));
  const settingsBefore = b.attached.map(pathOf).filter(p => /^settings\//.test(p) && SKIP.indexOf(p) < 0);
  ok("every settings/* feed not on the list is still attached (" + settingsBefore.length + ")", settingsBefore.length > 10 && settingsBefore.every(has), settingsBefore.filter(p => !has(p)));
  ok("no new database writes: the light-mode boot writes what the app before writes (" + writesOf(b).length + ")", JSON.stringify(writesOf(a)) === JSON.stringify(writesOf(b)), diffSeq(writesOf(b), writesOf(a)));
  ok("no timer errors in the light-mode boot", a.errors.length === b.errors.length, a.errors.slice(0, 2));

  console.log("\n── the pages ──");
  const A = a.A, C = () => A.ctx.document.getElementById("content");
  const draw = (setup, expr) => { const c = C(); c.innerHTML = ""; let err = null; try { if (setup) A.run(setup); A.run(expr); } catch (e) { err = String(e && e.message || e).slice(0, 200); } return { err, h: String(c.innerHTML || "") }; };
  [["the Schedule", 'tab="schedule";', "renderSchedule"], ["Mastery", 'tab="mastery";', "renderMastery"], ["Kids' Corner", 'tab="kids";', "renderKidsCorner"]].forEach(p => {
    const r = draw(p[1], p[2] + '(document.getElementById("content"))');
    ok(p[0] + " draws in light mode", !r.err && r.h.length > 200, r.err || r.h.length); });
  { const r = draw('tab="kids"; kcKid=ROSTER[0];', 'renderKidsCorner(document.getElementById("content"))');
    ok("a kid's own Kids' Corner draws", !r.err && r.h.length > 200, r.err || r.h.length); }
  A.run("momModeActive=false");
  ["notebook", "units", "play", "moms-plan", "babysitter", "supplies", "history", "pace", "activities"].forEach(t => {
    A.run('tab="kids"'); A.run('showTab("' + t + '")');
    ok("showTab(\"" + t + "\") lands on the Schedule", A.run("tab") === "schedule"); });
  ["schedule", "mastery", "kids"].forEach(t => { A.run('tab="schedule"'); A.run('showTab("' + t + '")'); ok("showTab(\"" + t + "\") opens " + t, A.run("tab") === t); });
  { A.run('tab="notebook"; schedShowAdmin=true;'); let err = null; try { A.run("_renderAllInner()"); } catch (e) { err = String(e.message || e).slice(0, 160); }
    ok("a hidden page set some other way (the reload's come-back, the trip face) is turned back on the next paint", A.run("tab") === "schedule" && A.run("schedShowAdmin") === false, err); }
  { A.ctx.sessionStorage.setItem("ha_cv_return", JSON.stringify({ at: A.run("Date.now()"), tab: "moms-plan", kid: "all" }));
    A.run("haCvReturnRestore()"); A.run("lgLiteGate()");
    ok("a remembered last tab that is now hidden opens the Schedule", A.run("tab") === "schedule"); }
  { const c = C(); c.innerHTML = "THE PAGE"; let err = null;
    try { A.run('renderMomsPlan(document.getElementById("content")); renderUnits(document.getElementById("content"));'); } catch (e) { err = String(e.message || e); }
    ok("Mom's Day and Units draw nothing on the LG (the open page stays)", !err && c.innerHTML === "THE PAGE", { err, h: c.innerHTML.slice(0, 40) }); }
  { // the tab bar: the CSS goes in once, the body gets the class
    const doc = A.ctx.document, appended = [], cls = [];
    const gid = doc.getElementById; doc.getElementById = id => id === "lg-lite-css" ? (appended.length ? appended[0] : null) : gid.call(doc, id);
    const ha = doc.head.appendChild; doc.head.appendChild = el => { appended.push(el); return el; };
    const ca = doc.body.classList.add; doc.body.classList.add = c => cls.push(c);
    A.run("lgLiteGate(); lgLiteGate();");
    doc.getElementById = gid; doc.head.appendChild = ha; doc.body.classList.add = ca;
    ok("the light-mode stylesheet goes in once and the page gets body.lg-lite", appended.length === 1 && appended[0].id === "lg-lite-css" && cls.indexOf("lg-lite") >= 0, { n: appended.length, cls });
    const css = appended[0] ? appended[0].textContent : "";
    const hid = (css.match(/data-tab="([a-z-]+)"/g) || []).map(s => s.slice(10, -1)).sort();
    const tabs = (html.match(/<button class="nav-tab[^"]*" onclick="showTab\('([a-z-]+)'\)"/g) || []).map(s => /showTab\('([a-z-]+)'\)/.exec(s)[1]);
    ok("the hidden tabs leave the tab bar: every top tab except Schedule, Mastery, Kids' Corner", JSON.stringify(hid) === JSON.stringify(tabs.filter(t => ["schedule", "mastery", "kids"].indexOf(t) < 0).sort()) && tabs.length === 8, { hid, tabs });
    ok("…with !important (a page switch's inline display can't bring one back)", /\{display:none!important\}$/.test(css));
    ok("the ⚙️ gear, its panel and the Sunday-list door are hidden too", /body\.lg-lite #admin-btn,/.test(css) && /body\.lg-lite #admin-panel,/.test(css) && /body\.lg-lite #day-tabs \[onclick="openSuppliesForDay\(\)"\]/.test(css));
    ok("the Mom switch is not hidden", css.indexOf("mom-switch") < 0 && css.indexOf("fb-status") < 0 && css.indexOf("app-header") < 0); }
  { // Mom mode still works on the three pages
    A.run("haMomOn()");
    ok("Mom mode turns on in light mode", A.run("momHere()") === true);
    const r = draw('tab="mastery";', 'renderMastery(document.getElementById("content"))');
    ok("…and Mastery draws for Mom", !r.err && r.h.length > 200, r.err);
    const k = draw('tab="kids"; kcKid=null;', 'renderKidsCorner(document.getElementById("content"))');
    ok("…and Kids' Corner draws for Mom", !k.err && k.h.length > 200, k.err); }

  console.log("\n── off: nothing of the light mode shows ──");
  { const d = await bootOne(INDEX, {}); const D = d.A;
    D.run('tab="kids"; showTab("moms-plan")'); ok("an ordinary device still opens Mom's Day", D.run("tab") === "moms-plan");
    D.run('tab="units"; schedShowAdmin=true;'); D.run("lgLiteGate()"); ok("the paint gate does nothing off the LG", D.run("tab") === "units" && D.run("schedShowAdmin") === true);
    ok("lgSkip is false for every listed feed off the LG", SKIP.every(p => D.run('lgSkip(' + JSON.stringify(p) + ')') === false)); }

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + (e && e.stack || e)); try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) {} process.exit(1); });

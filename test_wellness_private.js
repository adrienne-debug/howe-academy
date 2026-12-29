/*
 * test_wellness_private.js — WELLPRIV, Health slice 9: "Private pages load on parents' devices only"
 * (PLAN_health_category_2026-11-17.md §1 and slice 9; her answers 2026-11-18, "Decided so far" row 5: her Weigh-In is "Yours only",
 * "Your weight, period and symptom pages open only on your own device or with your code. Today Dad's device can open them";
 * Dad's own blood pressure stays his).
 *
 * The WHOLE app runs per device in the sandbox (test_fixtures/demo_week_sandbox.js) on the made-up demo family, with made-up
 * wellness numbers and made-up codes (never printed). Every db.ref(...).on / once path each device asks for is recorded.
 * "The app before" = this tree with WELLPRIV taken out (test_fixtures/wellpriv_out.js), which is checked to be the tree the branch
 * grew from, byte for byte.
 *   A  the code: one block, her words and date, writes nothing, leaves wellness/meds and medLog alone, the strip gives back the base
 *   B  Mom's own device (her switch on): every read, in order, and every page that shows her data = the app before's, byte for byte
 *   C  a kid's tablet (Kids' Corner, a kid picked; the Corner link; a routines link): reads none of the seven paths, nor anything above
 *      them; copies an older version left in the device's storage are gone; every other read = the app before's, in order
 *   D  Dad's link (?kiosk=dad): of the seven it reads only wellness/bpDad; his Dad's Day = the app before's; her copies are gone
 *   E  Dad's link cannot open her Weigh-In (the app before could, with her numbers on it): a lock asks for her code
 *   F  her code on his link opens it for this page load (her six feeds start; the page = the app before's); a wrong code and his own
 *      Dad code do not; a reload locks it again
 *   G  her code on a kid's tablet (the Mom switch): her feeds start then, each once; again does not double them
 *   H  no scenario writes anything new to the database
 *   I  planted faults: each one is caught
 *   run: node test_wellness_private.js
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
const WPO = require(path.join(__dirname, "test_fixtures", "wellpriv_out.js")).out;
const HPAO = require(path.join(__dirname, "test_fixtures", "health_parents_out.js")).out;   // HEALTHPARENTS (Health slice 5, 2026-12-05): a newer slice that names WELLPRIV in its comments, taken out before the no-trace checks
const FX = require(path.join(__dirname, "test_fixtures", "living_demo_family.json"));
const INDEX = path.join(__dirname, "index.html");
const SRC = fs.readFileSync(INDEX, "utf8");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + hide(JSON.stringify(x)).slice(0, 700) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => x == null ? x : JSON.parse(J(x));
const count = (s, t) => s.split(t).length - 1;

// made-up codes, never printed
const pick = (...not) => { for (;;) { const c = String(1000 + Math.floor(Math.random() * 9000)); if (not.indexOf(c) < 0) return c; } };
const MOMPIN = pick("0000", "1111"), DADPIN = pick(MOMPIN), WRONG = pick(MOMPIN, DADPIN);
const hide = s => [MOMPIN, DADPIN, WRONG].reduce((t, c) => String(t).split(c).join("####"), String(s));

const SEVEN = ["wellness/weighins", "wellness/cycle", "wellness/periods", "wellness/bpDad", "wellness/bp", "wellness/symptoms", "wellness/symptomBank"];
const HER = SEVEN.filter(p => p !== "wellness/bpDad");
const LSKEYS = ["wellness_weighins", "wellness_cycle", "wellness_periods", "wellness_bp", "wellness_symptoms", "wellness_symbank", "wellness_bp_dad"];
const PFX = FX.family.familyId + ":";
// made-up numbers: dates around the test day, nobody's real data
const WELL = {
  weighins: { "2026-11-20": { iso: "2026-11-20", lb: 171.4, note: "", ts: 1 }, "2026-11-27": { iso: "2026-11-27", lb: 170.2, note: "", ts: 2 }, "2026-12-01": { iso: "2026-12-01", lb: 169.6, note: "made up", ts: 3 } },
  cycle: { anchor: "2026-11-10", len: 29 },
  periods: { "2026-10-12": { iso: "2026-10-12", ts: 1 }, "2026-11-10": { iso: "2026-11-10", ts: 2 } },
  bp: { "2026-12-01": { am: { sys: 118, dia: 77, ts: 1 } }, "2026-12-02": { am: { sys: 121, dia: 79, pulse: 66, ts: 2 } } },
  bpDad: { "2026-12-02": { am: { sys: 133, dia: 84, pulse: 71, ts: 3 } } },
  symptoms: { "2026-12-01": { headache: 1 }, "2026-12-02": { tired: 2 } },
  symptomBank: { kneeache: "Knee ache" },
  meds: { m1: { who: "kid_a", what: "made-up text" } }, medLog: { m1: { "2026-12-01": { t: 1 } } }
};
const TREE = () => Object.assign(clone(FX.db), { wellness: clone(WELL), settings: { pin: MOMPIN, dadPin: DADPIN } });
const START = new Date(2026, 11, 2, 10, 0, 0).getTime();   // Wednesday 2 Dec 2026, 10:00
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "wellpriv-"));
const BEFORE = path.join(TMP, "index_before.html"); fs.writeFileSync(BEFORE, WPO(SRC));
function storeOf(init) { const m = new Map(); Object.keys(init || {}).forEach(k => m.set(k, String(init[k])));
  return { getItem(k) { return m.has(String(k)) ? m.get(String(k)) : null; }, setItem(k, v) { m.set(String(k), String(v)); }, removeItem(k) { m.delete(String(k)); }, clear() { m.clear(); }, key(i) { return Array.from(m.keys())[i] || null; }, get length() { return m.size; }, _map: m }; }
// an older version's copies of all seven, as every device holds them today
// (the same shapes the feeds save; made-up numbers that the database no longer has, so a copy left behind shows)
const OLDCOPY = { wellness_weighins: [{ iso: "2026-11-01", lb: 188.8, note: "", ts: 1 }], wellness_cycle: { anchor: "2026-10-12", len: 28 },
  wellness_periods: [{ iso: "2026-10-12", ts: 1 }], wellness_bp: { "2026-11-01": { am: { sys: 141, dia: 92, ts: 1 } } },
  wellness_symptoms: { "2026-11-01": { headache: 1 } }, wellness_symbank: { oldache: "Old ache" }, wellness_bp_dad: { "2026-11-01": { pm: { sys: 150, dia: 95, ts: 1 } } } };
const STALE = () => { const o = {}; LSKEYS.forEach(k => { o[PFX + k] = J(OLDCOPY[k]); }); return o; };

// one device: its own database copy (or a shared one), every on / once path recorded
async function boot(indexPath, o) {
  o = o || {};
  const clock = S.makeClock(START); clock.boot = clock.now; const sched = S.makeScheduler(clock);
  const db = o.db || S.makeDb(TREE(), clock, sched);
  const reads = [];
  const api0 = db.api.bind(db);
  const wrap = (r) => { const w = Object.create(r);
    w.on = function (ev, cb, err) { reads.push("on:" + ev + " " + r.path); return r.on(ev, cb, err); };
    w.once = function (ev, cb, err) { reads.push("once:" + ev + " " + r.path); return r.once(ev, cb, err); };
    w.child = (c) => wrap(r.child(c));
    ["orderByKey", "limitToLast", "orderByChild", "equalTo", "limitToFirst"].forEach(k => { w[k] = function () { r[k].apply(r, arguments); return w; }; });
    return w; };
  db.api = (dev) => { const a = api0(dev); return Object.assign({}, a, { ref: (p) => wrap(a.ref(p == null ? "" : p)) }); };
  const st = storeOf(Object.assign({ "ha_dev_id": o.dev || "dev_x", [PFX + "ha_dev_id"]: o.dev || "dev_x" }, o.ls || {}));
  const search = o.search || "";
  let seed = 7; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const globals = { Math: M, localStorage: st,
    location: { search, hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/" + search, origin: "https://demo.local", hash: "", reload() {}, assign() {}, replace() {} } };
  const D = S.bootDevice({ name: o.name || "dev", dev: o.dev || "dev_x", db, clock, sched, family: FX.family, indexPath, globals });
  const lsAtBoot = LSKEYS.map(k => st.getItem(PFX + k));
  await sched.run(clock.now + 120000);
  const dev = { D, db, clock, sched, reads, st, lsAtBoot, errors: sched.errors,
    async flush(ms) { await sched.run(clock.now + (ms == null ? 5000 : ms)); },
    run: (e) => D.run(e),
    page(sub) { D.run("tab='moms-plan';mpSubView=" + J(sub) + ";globalThis.__el={innerHTML:'',style:{},appendChild(){},querySelector(){ return null; },querySelectorAll(){ return []; }};1");
      try { D.run("renderMomsPlan(__el);1"); } catch (e) { return "threw " + e.message; } return String(D.run("__el.innerHTML")); },
    ls: () => LSKEYS.map(k => st.getItem(PFX + k)),
    writes: () => db.log.filter(w => w.dev === (o.dev || "dev_x")).map(w => w.op + " " + w.path.replace(/^connDiary\/([^/]+)\/[^/]+/, "connDiary/$1/<dev>")) };
  return dev;
}
const pathOf = s => s.replace(/^\S+ /, "");
const wellReads = d => d.reads.map(pathOf).filter(p => p !== "wellness/medDad").filter(p => p === "" || p === "wellness" || p.indexOf("wellness/") === 0);   // MEDDAD (2026-12-28): the short list of medicines Dad's link may see, no names; not one of the seven
const above = d => d.reads.map(pathOf).filter(p => p === "" || p === "wellness");   // a read of the root or wellness/ would carry all seven
const diffSeq = (a, b) => { const out = []; const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] !== b[i]) { out.push(i + ": " + a[i] + " | " + b[i]); if (out.length > 6) break; } return out; };
const typeCode = (d, code, fn, id) => { d.D.set("__c", code); d.run('document.getElementById("' + id + '").value=__c;' + fn + '(document.getElementById("' + id + '"),true);delete globalThis.__c;1'); };

// the devices
const MOM = { dev: "dev_mom", ls: Object.assign({ [PFX + "ha_mom_on"]: "1" }, STALE()) };   // her own copies from an earlier load
const KID = { dev: "dev_kid", ls: Object.assign({ [PFX + "ha_kc_kid"]: "kid_b", [PFX + "ha_mom_on"]: "0" }, STALE()) };
const CORNER = { dev: "dev_corner", search: "?kiosk=corner", ls: STALE() };
const ROUTINES = { dev: "dev_rt", search: "?kiosk=routines", ls: STALE() };
const DAD = { dev: "dev_dad", search: "?kiosk=dad", ls: STALE() };
const DADLS = { dev: "dev_dad2", ls: Object.assign({ [PFX + "ha_kiosk"]: "dad" }, STALE()) };

// ── every check, as a list of [name, pass, detail], run against one copy of the app (so a planted fault can be run through it) ──
async function checks(idx, B) {
  const R = []; const c = (n, v, x) => R.push([n, !!v, x]);
  // B · Mom's own device
  { const a = await boot(idx, MOM);
    c("B1 Mom's device: every on / once path, in order, = the app before's (" + a.reads.length + ")", a.reads.length > 50 && J(a.reads) === J(B.mom.reads), diffSeq(B.mom.reads, a.reads));
    c("B2 …all seven wellness feeds read, once each", SEVEN.every(p => wellReads(a).filter(x => x === p).length === 1), wellReads(a));
    c("B3 …her storage copies at boot = the app before's (none lost)", J(a.lsAtBoot) === J(B.mom.lsAtBoot) && a.lsAtBoot.every(v => v !== null) && J(a.ls()) === J(B.mom.ls()));
    for (const [sub, nm] of [["weigh", "her Weigh-In"], ["plan", "Home Base (her weigh-in card, the cycle banner)"], ["dad", "Dad's Day (his 🫀 card)"]]) {
      const h = a.page(sub); c("B4 Mom's device, " + nm + ": = the app before's, byte for byte", h.length > 500 && h === B.mom.pages[sub], [h.length, (B.mom.pages[sub] || "").length]); }
    c("B5 …and her numbers are really on it (169.6 lb, 121/79, his 133/84 on Dad's Day)", /169\.6/.test(a.page("weigh")) && /121\/79/.test(a.page("weigh")) && /133\/84/.test(a.page("dad")));
    const m0 = a.reads.length; a.run("haMomOn();1"); a.run("haMomOn();1"); await a.flush();
    c("B6 …the Mom switch turned on again (twice): no feed is started a second time", a.reads.length === m0, a.reads.slice(m0));
    c("B7 …no database write that the app before did not make", J(a.writes()) === J(B.mom.writes), diffSeq(B.mom.writes, a.writes())); }
  // C · kid devices
  for (const [o, nm, k] of [[KID, "a kid's tablet (Kids' Corner, a kid picked)", "kid"], [CORNER, "the Kids' Corner link", "corner"], [ROUTINES, "a routines link", "rt"]]) {
    const a = await boot(idx, o);
    c("C1 " + nm + ": none of the seven paths read, nor the root or wellness/", wellReads(a).length === 0 && above(a).length === 0, wellReads(a));
    c("C2 …every other read = the app before's, in order", J(a.reads) === J(B[k].reads.filter(s => SEVEN.indexOf(pathOf(s)) < 0)), diffSeq(B[k].reads.filter(s => SEVEN.indexOf(pathOf(s)) < 0), a.reads));
    c("C3 …the copies an older version left are gone, all seven", a.ls().every(v => v === null), a.ls());
    c("C4 …nothing of hers in memory", a.run("JSON.stringify([wellnessWeighins,wellnessPeriods,wellnessBP,wellnessBPDad,wellnessSymptoms,wellnessSymBank])") === J([[], [], {}, {}, {}, {}]));
    c("C5 …no new database write", J(a.writes()) === J(B[k].writes), diffSeq(B[k].writes, a.writes())); }
  // D, E, F · Dad's link
  for (const [o, nm, k] of [[DAD, "Dad's link (?kiosk=dad)", "dad"], [DADLS, "a device that remembers Dad's link", "dadls"]]) {
    const a = await boot(idx, o);
    c("D1 " + nm + ": of the seven, reads only wellness/bpDad (once), nothing above it", J(wellReads(a)) === J(["wellness/bpDad"]) && above(a).length === 0, wellReads(a));
    c("D2 …every other read = the app before's, in order", J(a.reads) === J(B[k].reads.filter(s => HER.indexOf(pathOf(s)) < 0)), diffSeq(B[k].reads.filter(s => HER.indexOf(pathOf(s)) < 0), a.reads));
    c("D3 …his Dad's Day (his 🫀 numbers) = the app before's, byte for byte", a.page("dad") === B[k].pages.dad && /133\/84/.test(a.page("dad")));
    c("D4 …her six copies are gone, his kept", a.ls().slice(0, 6).every(v => v === null) && a.ls()[6] !== null, a.ls());
    const lock = a.page("weigh");
    c("E1 …her Weigh-In: a lock asking for her code, none of her numbers", /id="wp-pin"/.test(lock) && /This page is Mom’s\. Type her code to open it here\./.test(lock) && !/169\.6|170\.2|121\/79|118\/77/.test(lock), lock.slice(0, 300));
    c("E2 …the app before opened it, her numbers on it (what this slice stops)", /169\.6/.test(B[k].pages.weigh) && !/wp-pin/.test(B[k].pages.weigh));
    const r0 = a.reads.length;
    typeCode(a, WRONG, "wpLockTry", "wp-pin"); await a.flush();
    c("F1 …a wrong code: still locked, says so, nothing read", a.run('String(document.getElementById("wp-err").textContent)') === "That code didn’t match" && /wp-pin/.test(a.page("weigh")) && a.reads.length === r0);
    typeCode(a, DADPIN, "wpLockTry", "wp-pin"); await a.flush();
    c("F2 …his own Dad code: still locked, nothing read", /wp-pin/.test(a.page("weigh")) && a.reads.length === r0 && a.run("momHere()") === false);
    typeCode(a, MOMPIN, "wpLockTry", "wp-pin"); await a.flush();
    const opened = a.page("weigh");
    c("F3 …her code: her six feeds start, each once", J(a.reads.slice(r0).map(pathOf).sort()) === J(HER.slice().sort()), a.reads.slice(r0));
    c("F4 …and her Weigh-In = the app before's on this device, byte for byte", opened === B[k].pages.weigh && /169\.6/.test(opened), [opened.length, B[k].pages.weigh.length]);
    c("F5 …for this page load only: Mom mode not turned on, nothing remembered on the device", a.run("momHere()") === false && a.st.getItem(PFX + "ha_mom_on") === null && !Array.from(a.st._map.keys()).some(x => /wp|wellpriv/i.test(x)));
    c("F6 …no new database write", J(a.writes()) === J(B[k].writes), diffSeq(B[k].writes, a.writes()));
    const re = await boot(idx, Object.assign({}, o, { ls: Object.fromEntries(Array.from(a.st._map.entries())) }));
    c("F7 …a reload: locked again, her six not read, her copies gone again", /wp-pin/.test(re.page("weigh")) && J(wellReads(re)) === J(["wellness/bpDad"]) && re.ls().slice(0, 6).every(v => v === null)); }
  // G · her code on a kid's tablet
  { const a = await boot(idx, KID); const r0 = a.reads.length;
    a.run("haMomOn();1"); await a.flush();
    c("G1 her code on a kid's tablet (the Mom switch): all seven feeds start then, each once", J(a.reads.slice(r0).map(pathOf).sort()) === J(SEVEN.slice().sort()), a.reads.slice(r0));
    c("G2 …her Weigh-In there = Mom's own device's", a.page("weigh") === B.mom.pages.weigh);
    const r1 = a.reads.length; a.run("haMomOff();haMomOn();1"); await a.flush();
    c("G3 …off and on again: nothing started twice", a.reads.length === r1, a.reads.slice(r1)); }
  return R;
}

(async () => {
  console.log("── A · the code ──");
  const bm = /\n\/\/ WELLPRIV_START[\s\S]*?\n\/\/ WELLPRIV_END\n/.exec(SRC); const block = bm ? bm[0] : "";
  ok("one WELLPRIV block, right after LGLITE's", count(SRC, "// WELLPRIV_START") === 1 && count(SRC, "// WELLPRIV_END") === 1 && SRC.indexOf("// LGLITE_END\n// WELLPRIV_START") > 0);
  ok("it cites the plan, her words and the date", /PLAN_health_category_2026-11-17\.md/.test(block) && /2026-11-18/.test(block) && /Yours only/.test(block) && /your own device or with your code/.test(block));
  ok("it says plainly this is not downloaded, not locked by the database", /"not downloaded", not "locked"/.test(block));
  const code = block.replace(/^\s*\/\/.*$/gm, "");
  ok("the block writes nothing to the database (no db.ref, no set / update / remove / push)", !/db\.ref|\.set\(|\.update\(|\.push\(|\.transaction\(/.test(code) && !/\.remove\(\)/.test(code));
  ok("wellness/meds and wellness/medLog are not touched (slice 6's)", !/meds|medLog/.test(code) && !/wellness\/med/.test(SRC.split("\n").filter(l => /WELLPRIV/.test(l)).join("\n")));
  ok("the seven feeds are each gated once, inside initFb, right over LGLITE's line", SEVEN.every(p => count(SRC, '    if(typeof wpFeedSkip==="function"&&wpFeedSkip("' + p + '")){} else   // WELLPRIV: only where it is needed\n    if(!(typeof lgSkip==="function"&&lgSkip("' + p + '")))') === 1));
  ok("every call site is typeof-guarded", count(SRC, 'typeof wpFeedSkip==="function"') === 7 && count(SRC, 'if(typeof wpBoot==="function") wpBoot(_wpF); else _wpF();') === 1 && count(SRC, 'if(typeof wpStart==="function") wpStart();') === 1 && count(SRC, 'typeof wpHerPage==="function"&&!wpHerPage()') === 1);
  const words = ["⚖️ Weigh-In", "This page is Mom’s. Type her code to open it here.", "Open", "← Dad’s Day", "That code didn’t match"];
  const shown = block.replace(/\\u\{1F512\}/g, "🔒").replace(/\\u2696\\uFE0F/g, "⚖️").replace(/\\u2019/g, "’").replace(/\\u2190/g, "←");
  ok("on-screen words: exactly these, no em dash: " + words.join(" | "), words.every(w => shown.indexOf(w) >= 0) && !/—|\\u2014|&mdash;/.test(code.slice(code.indexOf("function wpLockHTML"), code.indexOf("// page load") > 0 ? code.indexOf("// page load") : code.length)));
  ok("no 🔀 anywhere in index.html", SRC.indexOf("\u{1F500}") < 0);
  let BASE = ""; try { const mb = cp.execSync("git merge-base HEAD origin/main", { cwd: __dirname, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); BASE = cp.execSync("git show " + mb + ":index.html", { cwd: __dirname, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { BASE = ""; }
  if (BASE && BASE.indexOf("WELLPRIV") < 0) ok("taken out (test_fixtures/wellpriv_out.js) = the tree the branch grew from, byte for byte", WPO(SRC) === BASE);
  else if (BASE) ok("merged: taken out, nothing of WELLPRIV is left", !/WELLPRIV|wpFeedSkip|wpStart|wpHerPage|_wpF\b/.test(WPO(HPAO(SRC))));
  ok("taken out: no trace left", !/WELLPRIV|wpFeedSkip|wpStart|wpHerPage|wpLock|_wpF\b/.test(WPO(HPAO(SRC))));

  // the app before, once
  console.log("\n── the app before (WELLPRIV taken out): each device's reads and pages ──");
  const B = {};
  for (const [k, o] of [["mom", MOM], ["kid", KID], ["corner", CORNER], ["rt", ROUTINES], ["dad", DAD], ["dadls", DADLS]]) {
    const d = await boot(BEFORE, o); B[k] = { reads: d.reads.slice(), lsAtBoot: d.lsAtBoot, ls: () => d.ls(), writes: d.writes(), pages: {} };
    for (const sub of ["weigh", "plan", "dad"]) B[k].pages[sub] = d.page(sub);
  }
  ok("(the app before) every device read all seven, Dad's link and the kids' tablets too: what this slice changes", ["mom", "kid", "corner", "rt", "dad", "dadls"].every(k => SEVEN.every(p => B[k].reads.map(pathOf).indexOf(p) >= 0)));
  ok("(the app before) no device read the root or wellness/ (so the seven paths are the whole of it)", ["mom", "kid", "corner", "rt", "dad", "dadls"].every(k => !B[k].reads.map(pathOf).some(p => p === "" || p === "wellness")));

  console.log("\n── B–H · this tree ──");
  const R = await checks(INDEX, B);
  R.forEach(r => ok(r[0], r[1], r[2]));

  console.log("\n── I · planted faults, each caught ──");
  const FAULTS = [
    ["her feeds start everywhere (wpHerOk always true)", "function wpHerOk(){ try{ return (typeof momHereReal", "function wpHerOk(){ return true; try{ return (typeof momHereReal"],
    ["Dad's blood pressure everywhere (wpDadOk always true)", "function wpDadOk(){ try{ return wpHerOk()", "function wpDadOk(){ return true; try{ return wpHerOk()"],
    ["Dad's link loses his own blood pressure", "return wpHerOk()||(typeof _kioskD===\"function\"&&_kioskD());", "return wpHerOk();"],
    ["her Weigh-In opens on Dad's link (the door line gone)", "  if(mpSubView==='weigh'&&typeof wpHerPage===\"function\"&&!wpHerPage()){ el.innerHTML=wpLockHTML(); return; }", ""],
    ["wpHerPage always yes", "function wpHerPage(){ return !(typeof _kioskD", "function wpHerPage(){ return true||!(typeof _kioskD"],
    ["her code on the Mom switch starts nothing (haMomOn hook gone)", " if(typeof wpStart===\"function\") wpStart();", ""],
    ["her code on his lock opens the page but starts no feed", "_wpOpen=true; wpStart();", "_wpOpen=true;"],
    ["his Dad code opens her lock", "if(v.length>=4&&typeof pinOk===\"function\"&&pinOk(v)){ _wpOpen=true;", "if(v.length>=4&&typeof pinOk===\"function\"&&(pinOk(v)||dadPinOk(v))){ _wpOpen=true;"],
    ["a feed can start twice (the once-per-load guard gone)", "if(!wpOk(p)||_wpOn[p]) return true;", "if(!wpOk(p)) return true;"],
    ["old copies stay on a kid's tablet (the clean-up gone)", "try{ Object.keys(WP_LS).forEach(function(p){ if(!wpOk(p)) HA_LS.removeItem(WP_LS[p]); }); }catch(e){}", ""],
    ["the clean-up wipes Mom's own copies too", "if(!wpOk(p)) HA_LS.removeItem(WP_LS[p]);", "HA_LS.removeItem(WP_LS[p]);"],
    ["the feeds start late on Mom's device (order changes)", "function wpBoot(feeds){ _wpFeeds=feeds; try{ feeds(); }", "function wpBoot(feeds){ _wpFeeds=feeds; try{ setTimeout(feeds,0); }"],
    ["the unlock is remembered on Dad's device (Mom mode turned on)", "_wpOpen=true; wpStart();", "_wpOpen=true; haMomOn();"],
    ["her gate also opens on a device that starts on the Kids' tab", "return (typeof momHereReal===\"function\"&&momHereReal())||_wpOpen===true;", "return (typeof momHereReal===\"function\"&&momHereReal())||_wpOpen===true||(typeof tab!==\"undefined\"&&tab===\"kids\");"],
    ["the lock leaks a number (her latest weight on the lock)", "+'<div id=\"wp-err\"", "+(wellnessWeighins.length?'<b>'+wellnessWeighins[wellnessWeighins.length-1].lb+'</b>':'169.6')+'<div id=\"wp-err\""],
  ];
  for (const [nm, a, b] of FAULTS) {
    const n = count(SRC, a); if (n !== 1) { ok("fault \"" + nm + "\" can be planted (its text found once)", false, n); continue; }
    const f = path.join(TMP, "fault_" + FAULTS.findIndex(x => x[0] === nm) + ".html");   // a new name each time: the sandbox keeps the script of a path it has read
    fs.writeFileSync(f, SRC.replace(a, () => b));
    let R2; try { R2 = await checks(f, B); } catch (e) { R2 = [["crash", false, String(e)]]; }
    const caught = R2.filter(r => !r[1]).map(r => r[0].split(" ")[0]);
    ok("fault caught: " + nm + "  (by " + Array.from(new Set(caught)).join(", ") + ")", caught.length > 0 && caught.indexOf("crash") < 0, R2.filter(r => r[0] === "crash"));   // a crash is not a catch
  }

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("CRASH " + hide(e && e.stack || e)); try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) {} process.exit(1); });

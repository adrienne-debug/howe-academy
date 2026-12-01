/*
 * test_stars_start_off.js — STARSOFF (index.html, house.js): her "Yes, start them off" 2026-11-30. The hub's question: "Before any push
 * to Sara, should the star rules start switched off for her family?" — "Start them off for any family that never turned them on."
 * A family that is NOT the Howes and never chose (no `pause` saved at household/meta/starRules) is paid as a build without the star
 * rules: a late chore pays its full stars (C2), a paying daily pays in full (C5), no drop takes stars (C3), no 0 ⭐ daily costs a star
 * (C6), no 🌅 why is asked (C4), the plan's own fall and drop (MISSEDDAY) the same. It is worked out in
 * memory; nothing is written. 📒 Ledger ⚙ reads "⭐ Star rules are off for your family"; its switch saves what ⏸ Off saves today
 * (pause {from:<today>}), and the rules act from that day only. Mom's own taps (🔎 Spot check penalty, ⚠️, 🧾 −100, 🚩, ↩ Do it
 * again's −20%) are not star rules: they keep their per-kid Take stars away switch, as now (Sara's build f7d56b5 already has the 🔎
 * penalty; the ⏸ pause would have switched it off, which is why "off" is NOT the pause). The Howes (HA_IS_HOWE) are never off.
 * The WHOLE app runs per device (test_fixtures/house_world.js on demo_week_sandbox.js: one shared in-memory Firebase with
 * transactions, one virtual clock) on the made-up demo family (kid_a … kid_d, familyId demo_fam — not the Howes).
 * Families and copies, 14 days Mon 12/7 … Sun 12/20, a FRESH device each morning (8:00: every kid's lists drawn on today's tab, as the
 * Kids' Corner does) and the same device in the evening (19:30: every list again, the Evening list open):
 *   OLD = old-style lists in config/routines (like Sara's: no table, no household meta at all) · TAB = table rows (Take over on).
 *   X = this tree, never chose · B = "the app before": this tree with the STARSOFF block cut out (= origin/main's behaviour) ·
 *   C = this tree, a family that turned the rules on long ago (pause {from:"2026-11-01"}, the value the switch saves) ·
 *   R = this tree, never chose, Mom turns them on with the ⚙ switch on day 8 (Mon 12/14, 7:00).
 * The fake database answers a key range for real (orderByKey().startAt/endAt filters the keys) — the 0 ⭐ rule's "heard from the
 * server" read uses one; house_world's own stand-in returns the whole node.
 * run: node test_stars_start_off.js
 */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const W = require(path.join(__dirname, "test_fixtures", "house_world.js"));
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 900) + ")" : "")); } };
const J = x => JSON.stringify(x), clone = x => JSON.parse(J(x));
const IDX = process.env.STARSOFF_INDEX || path.join(__dirname, "index.html"), SRC = fs.readFileSync(IDX, "utf8");
const HJS = fs.readFileSync(process.env.STARSOFF_HJS || path.join(__dirname, "house.js"), "utf8");

// ── the app before: this tree with the STARSOFF block cut out (every call site is typeof-guarded, so it reads as "never off") ──
const cut = s => { const a = s.indexOf("// STARSOFF_START"), b = s.indexOf("// STARSOFF_END"); if (a < 0 || b < a) throw new Error("no STARSOFF block"); return s.slice(0, a) + s.slice(s.indexOf("\n", b) + 1); };
const BASE_IDX = (() => { const t = path.join(os.tmpdir(), "stars_off_before_" + process.pid + ".html"); fs.writeFileSync(t, cut(SRC)); return t; })();
process.on("exit", () => { try { fs.unlinkSync(BASE_IDX); } catch (e) { } });

// ── the families ──
// wk: 0 = Monday. Weekly = a wait of 2 days (C1), 3+ a week = the red "N days late" tag until its next day.
const STEPS = () => ({
  morning: [{ label: "Brush teeth", emoji: "🦷" }, { label: "Feed the cat", emoji: "🐱", pts: 2 }],
  chores: [{ label: "Vacuum the den", emoji: "🧹", pts: 10, cad: "wk:0" }, { label: "Dust the shelf", emoji: "🪶", pts: 15, cad: "wk:3" },
           { label: "Wipe the counter", emoji: "🧽", pts: 5, cad: "wk:0,2,4" }, { label: "Sweep the porch", emoji: "🧹", pts: 10, cad: "wk:5" },
           { label: "Make the bed", emoji: "🛏", pts: 10 }],
  evening: [{ label: "Floss", emoji: "🧵" }]
});
const KIDS = ["kid_a", "kid_b"];
const ROUTINES = () => { const r = { morning: {}, afternoon: {}, chores: {}, evening: {} }; KIDS.forEach(k => { const s = STEPS(); Object.keys(s).forEach(sl => { r[sl][k] = s[sl]; }); }); return r; };
const JOBS = () => { const o = {}; let n = 0; KIDS.forEach(k => { const s = STEPS(); Object.keys(s).forEach(sl => s[sl].forEach((st, i) => {
  o[k + "_" + sl + "_" + i] = Object.assign({ src: { kind: "routine" }, status: "active", area: st.pts ? "cleaning" : "health", verdict: "", note: "", level: 1, minutes: 5, cad: "daily", who: k, slot: sl, order: n++ }, st); })); }); return o; };
const ON_LONG_AGO = { pause: { from: "2026-11-01" } };
// a key range that filters for real (the 0 ⭐ rule's amCarry read, amAttach's own query)
function keyRange(db) {
  const api0 = db.api; db.api = function (dev) { const a = api0.call(db, dev), ref0 = a.ref; a.ref = function (p) { const r = ref0(p);
      r.orderByKey = function () { const q = { lo: null, hi: null };
        const filt = s => { const v = s.val(); if (!v || typeof v !== "object") return s; const o = {}; Object.keys(v).sort().forEach(k => { if ((q.lo == null || k >= q.lo) && (q.hi == null || k <= q.hi)) o[k] = v[k]; }); const e = Object.keys(o).length > 0; return { key: s.key, val: () => e ? clone(o) : null, exists: () => e, forEach: f => { Object.keys(o).forEach(k => f({ key: k, val: () => clone(o[k]) })); } }; };
        const Q = { startAt(k) { q.lo = String(k); return Q; }, endAt(k) { q.hi = String(k); return Q; }, limitToLast() { return Q; }, limitToFirst() { return Q; },
          once(ev, cb) { return r.once(ev).then(s => { const f = filt(s); if (cb) cb(f); return f; }); },
          on(ev, cb, err) { return r.on(ev, s => cb(filt(s)), err); }, off() { return r.off(); } };
        return Q; };
      return r; }; return a; };
  return db;
}
const CAP = "globalThis.__pop='';document.body.insertAdjacentHTML=function(p,h){ globalThis.__pop=h; };globalThis.__toast=[];gwShowToast=function(m){ __toast.push(m); };1";
async function mkWorld(kind, index, rules) {
  const tree = { config: Object.assign(clone(W.FX.db.config), kind === "OLD" ? { routines: ROUTINES() } : {}) };
  const meta = {}; if (kind === "TAB") meta.takeover = 1; if (rules) meta.starRules = clone(rules);
  const household = kind === "TAB" ? { jobs: JOBS(), people: clone(W.PEOPLE), meta } : (Object.keys(meta).length ? { meta } : {});
  const w = await W.world({ index, household, tree, longPlan: true, neverChose: !rules });   // house_world seeds "turned on long ago" unless told the family never chose
  keyRange(w.db);
  const A = w.boot("A", "devA", { mom: true }); A.run(CAP); await w.flush(); A.run(HJS); await w.flush();
  return { w, A, kind };
}
const DN = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const dOf = n => new Date(2026, 11, 7 + n), isoN = n => { const d = dOf(n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const go = (w, n, h, mi) => { const d = dOf(n); return w.at(d.getFullYear(), d.getMonth() + 1, d.getDate(), h, mi || 0); };
const idxOf = (d, slot, kid, label) => d.run("(function(){ day=_todayDay; return (rtStepsFor(" + J(slot) + "," + J(kid) + ",false,day)||[]).findIndex(function(x){ return x&&x.label===" + J(label) + "&&x.cad!=='none'; }); })()");
const drawKid = (d, kid) => d.run("(function(){ const d0=day; day=_todayDay; try{ rtOpen={}; let h=''; activeSlots().forEach(function(s){ h+=s==='morning'?mrIndividualHTML(" + J(kid) + "):rtSlotHTML(s," + J(kid) + "); }); return h; } finally{ day=d0; } })()");
const draw = (d, slot, kid) => d.run("(function(){ const d0=day; day=_todayDay; try{ rtOpen={}; return rtSlotHTML(" + J(slot) + "," + J(kid) + "); } finally{ day=d0; } })()");
const rowsOf = h => { const i = h.indexOf('<div class="mr-steps"'); if (i < 0) return []; return h.slice(h.indexOf(">", i) + 1).split('<div class="mr-step').slice(1).map(r => '<div class="mr-step' + r); };
const rowOf = (h, label) => rowsOf(h).filter(r => r.indexOf(label + "<") >= 0 || r.indexOf(label + " <") >= 0)[0] || "";
const pill = r => (r.match(/<span class="mr-pts">.*?⭐<\/span>/) || [""])[0];
const ONE = a => '<span class="mr-pts">+' + a + ' ⭐</span>', FALL = (a, b) => '<span class="mr-pts"><s style="opacity:.6">' + a + '</s> → ' + b + ' ⭐</span>';
const tick = (d, slot, kid, label) => { const i = idxOf(d, slot, kid, label); if (i < 0) return null; d.run("(function(){ day=_todayDay; toggleRtStep(" + J(slot) + "," + J(kid) + "," + i + "); })()");
  return JSON.parse(d.run("JSON.stringify(slState[activeWk()+'_'+_todayDay+'_" + kid + "_" + (slot === "chores" ? "c" : slot === "evening" ? "e" : "a") + "step" + i + "']||null)")); };
const root = w => w.db.tree.root;
const adj = (w, kid) => (((root(w).bank || {})[kid] || {}).adjustments) || {};
const ruleLines = w => { const out = []; Object.keys(root(w).bank || {}).forEach(k => Object.entries(adj(w, k)).forEach(([id, a]) => { if (a && /^(zero|drop|fall)$/.test(a.src || "")) out.push(Object.assign({ kid: k, id }, a)); })); return out; };
const bal = (w, kid) => Object.values(adj(w, kid)).reduce((s, a) => s + (a && !a.held ? (a.amount || 0) : 0), 0);
const logLines = (w, re) => { const out = []; Object.entries(root(w).routineLog || {}).forEach(([kid, L]) => Object.entries(L || {}).forEach(([wk, Wk]) => Object.entries(Wk || {}).forEach(([dn, D]) => Object.entries(D || {}).forEach(([k, r]) => { if (re.test(k)) out.push({ kid, wk, dn, key: k, rec: r }); })))); return out; };
const noTs = x => JSON.parse(J(x === undefined ? null : x), (k, v) => (k === "ts" || k === "at" || k === "iso") ? "·" : v);
const WS = (w, m) => w.since(m).filter(e => !/^(connDiary|_debug)/.test(String(e.path || ""))).map(e => e.op + " " + e.path + (e.keys ? " [" + e.keys.join(",") + "]" : ""));
const txt = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

(async () => {
console.log("(the app before: this tree with the STARSOFF block cut out — " + path.basename(BASE_IDX) + ")");

console.log("\n── U · the helper and its call sites ──");
{ const a = SRC.indexOf("// STARSOFF_START"), b = SRC.indexOf("// STARSOFF_END");
  ok("one STARSOFF block in index.html, citing her words and the date", a > 0 && b > a && SRC.split("// STARSOFF_START").length === 2 && SRC.slice(a, b).indexOf('"Yes, start them off" 2026-11-30') >= 0);
  const blk = SRC.slice(a, b), ctx = { R: {}, starRules() { return ctx.R; } }; vm.createContext(ctx); vm.runInContext(blk.replace(/^\/\/.*$/mg, ""), ctx);
  const so = (howe, R) => { ctx.R = R; vm.runInContext("var HA_IS_HOWE=" + howe, ctx); return vm.runInContext("starsOff()", ctx); };
  ok("starsOff(): a family that is not the Howes with nothing saved → off", so(false, {}) === true);
  ok("…saved switches but no pause (per-kid Stars fall / Take / zero) → still off", so(false, { fall: { kid_a: { on: false } }, take: { kid_a: false }, zero: { stop: 0 } }) === true);
  ok("…pause {from} (turned on) or {on:true} (⏸ paused) saved → not 'never chose'", so(false, { pause: { from: "2026-12-14" } }) === false && so(false, { pause: { on: true } }) === false);
  ok("the Howes: never off, whatever is saved", so(true, {}) === false && so(true, { pause: { from: "x" } }) === false);
  ctx.R = {}; vm.runInContext("delete globalThis.HA_IS_HOWE", ctx); ok("no HA_IS_HOWE at all (an old copy / a slice) → not off", vm.runInContext("starsOff()", ctx) === false);
  const G = '(typeof starsOff==="function"&&starsOff())', fnSrc = (s, name) => { const i = s.indexOf("function " + name + "("); return i < 0 ? "" : s.slice(i, s.indexOf("\n", i)); };
  ok("each rule's own gate reads it, typeof-guarded: starFallFrom (C2, C5, C4's fall, the plan's fall) · rtZeroFrom (C6) · rtDropTake (C3, the plan's drop) · amAsks (C4)",
    ["starFallFrom", "rtZeroFrom", "rtDropTake", "amAsks"].every(f => fnSrc(SRC, f).indexOf(G) >= 0 || (f === "rtDropTake" && SRC.slice(SRC.indexOf("function rtDropTake("), SRC.indexOf("function rtDropTake(") + 200).indexOf(G) >= 0)));
  ok("Mom's own taps do NOT read it (🔎 penalty, ⚠️ / 🧾 −100, 🚩, ↩ Do it again: starTakeOk, flagN, agPay) — their Take stars away switch, as now", ["starTakeOk", "starTakeAt", "starTakeNo", "flagN", "agPay"].every(f => fnSrc(SRC, f) && fnSrc(SRC, f).indexOf("starsOff") < 0) && SRC.split(G).length - 1 === 4);
  ok("house.js: the ⚙ switch, its row and the Ledger's first-minute legend (her yes 2026-12-01) read it (typeof-guarded); nothing else there", HJS.split(G).length - 1 === 3 && fnSrc(HJS, "lgRulePause").indexOf(G) >= 0 && HJS.indexOf("still on the list from an earlier day'+(" + G + "?'':' (it pays a little less each day)')") >= 0);
  ok("the cut copy (the app before) has no starsOff at all", cut(SRC).indexOf("function starsOff(") < 0);
}

// ── the worlds ──
const OX = await mkWorld("OLD", IDX), OB = await mkWorld("OLD", BASE_IDX), OC = await mkWorld("OLD", IDX, ON_LONG_AGO), OR = await mkWorld("OLD", IDX);
const TX = await mkWorld("TAB", IDX), TB = await mkWorld("TAB", BASE_IDX);
const ALL = [OX, OB, OC, OR, TX, TB], NAME = new Map([[OX, "OLD·X"], [OB, "OLD·B"], [OC, "OLD·C"], [OR, "OLD·R"], [TX, "TAB·X"], [TB, "TAB·B"]]);
ok("the demo family is not the Howes (familyId " + W.FX.family.familyId + ")", OX.A.run("HA_IS_HOWE") === false && W.FX.family.familyId !== "howe");
ok("OLD: the lists come from config/routines (no table, no household meta); TAB: from the table", OX.A.run("hhTakeoverOn()") === false && TX.A.run("hhTakeoverOn()") === true && !root(OX.w).household && idxOf(OX.A, "chores", "kid_a", "Vacuum the den") >= 0 && idxOf(TX.A, "chores", "kid_a", "Vacuum the den") >= 0);
ok("never chose: starsOff() on X and R; not on C (turned on long ago); the before copy has none", OX.A.run("starsOff()") === true && TX.A.run("starsOff()") === true && OR.A.run("starsOff()") === true && OC.A.run("starsOff()") === false && OB.A.run("typeof starsOff") === "undefined");

const S = { boot: {}, rows: {}, pay: {}, meta: {}, d8: {}, why: {}, again: {} };
const marks = new Map(ALL.map(V => [V, 0]));
for (let n = 0; n < 14; n++) {
  const iso = isoN(n), dn = DN[dOf(n).getDay()];
  for (const V of ALL) {
    const { w, A } = V, nm = NAME.get(V);
    await go(w, n, 7);
    if (V === OR && n === 7) {   // (d) Mom turns them on: the ⚙ switch, before anyone draws
      S.d8.hello0 = txt(A.run("HA_LS.removeItem('ha_ledger_hello');lgRulesOpen=false;lgGo('kid_a',0,0);__pop")); A.run("lgClose();1");   // the first-minute legend (her yes 2026-12-01)
      S.d8.panel0 = txt(A.run("lgRulesOpen=true;lgRulesHTML()"));
      const m = w.mark(); S.d8.r = A.run("lgRulePause()"); await w.flush(); S.d8.ws = WS(w, m); S.d8.v = w.get("household/meta/starRules");
      S.d8.panel1 = txt(A.run("lgRulesHTML()")); S.d8.off = A.run("starsOff()"); A.run("lgRulesOpen=false;1");
      S.d8.hello1 = txt(A.run("lgGo('kid_a',0,0);__pop")); A.run("lgClose();1");
    }
    // a fresh device each morning
    await go(w, n, 8);
    const m0 = w.mark(), K = w.boot("K" + n, "devK" + n + "_" + nm.replace(/\W/g, "")); K.run(CAP); await w.flush();
    if (n === 0) S.boot[nm] = w.since(m0).filter(e => !/^(connDiary|_debug)/.test(String(e.path || ""))).map(e => ({ op: e.op, path: e.path, keys: e.keys, v: noTs(w.get(e.path)) }));
    for (const k of ["kid_a", "kid_b", "kid_c", "kid_d"]) drawKid(K, k); await w.flush();
    // the evening: the same device, every list open
    await go(w, n, 19, 30); for (const k of ["kid_a", "kid_b", "kid_c", "kid_d"]) drawKid(K, k); await w.flush();
    // (a) kid_b's late ticks (kid_a never ticks anything)
    const lateTick = (slot, label, tag) => { const h = draw(K, slot, "kid_b"), r = rowOf(h, label); S.rows[nm + "/" + tag] = { pill: pill(r), late: (r.match(/<span class="rt-late">[^<]*<\/span>/) || [""])[0], arrow: r.indexOf("→") >= 0 };
      const rec = tick(K, slot, "kid_b", label); S.pay[nm + "/" + tag] = { rec: rec && rec.pts, bid: rec && rec.bid, bank: null }; return rec; };
    if (iso === "2026-12-08") { lateTick("chores", "Vacuum the den", "vac1"); lateTick("chores", "Wipe the counter", "ctr1"); }
    if (iso === "2026-12-12") lateTick("chores", "Dust the shelf", "dust2");
    await w.flush();
    for (const t of ["vac1", "ctr1", "dust2"]) { const p = S.pay[nm + "/" + t]; if (p && p.bank === null) p.bank = (adj(w, "kid_b")[p.bid] || {}).amount; }   // the bank line the tick wrote
    if (V === OR && (iso === "2026-12-15" || iso === "2026-12-16")) S.d8["bed" + iso] = K.run("(function(){ day=_todayDay; const i=" + idxOf(K, "chores", "kid_a", "Make the bed") + "; return rtDailyPay('chores','kid_a',i,rtStepsFor('chores','kid_a')[i]); })()");
    if (V === OR && iso === "2026-12-15") { const h = draw(K, "chores", "kid_a"); S.d8.vacRow = pill(rowOf(h, "Vacuum the den")); }
    if (V === OX && iso === "2026-12-15") { const h = draw(K, "chores", "kid_a"); S.d8.vacRowX = pill(rowOf(h, "Vacuum the den")); }
    if (iso === "2026-12-09") { S.why[nm] = K.run("amAsks()"); S.again[nm] = K.run("agPay('kid_b',{act:'again'},10)"); }
    w.devs.splice(w.devs.indexOf(K), 1);
    if (n === 13) S.meta[nm] = w.since(0).filter(e => /^household\/meta/.test(String(e.path || "")) && !/^household\/meta\/(engine|takeover|people)/.test(e.path)).map(e => e.op + " " + e.path);
  }
}

console.log("\n── a · a late chore pays its FULL stars and shows no lower amount (never chose) ──");
for (const F of ["OLD", "TAB"]) {
  const X = F + "·X", B = F + "·B";
  ok(F + ": 🧹 Vacuum (Mon, 10 ⭐) one day late on Tue — X shows " + S.rows[X + "/vac1"].pill.replace(/<[^>]+>/g, "") + ", pays " + S.pay[X + "/vac1"].rec + " (the before copy: " + txt(S.rows[B + "/vac1"].pill) + ", pays " + S.pay[B + "/vac1"].rec + ")",
    S.rows[X + "/vac1"].pill === ONE(10) && !S.rows[X + "/vac1"].arrow && S.pay[X + "/vac1"].rec === 10 && S.pay[X + "/vac1"].bank === 10 && S.rows[B + "/vac1"].pill === FALL(10, 8) && S.pay[B + "/vac1"].rec === 8, [S.rows[X + "/vac1"], S.pay[X + "/vac1"], S.rows[B + "/vac1"], S.pay[B + "/vac1"]]);
  ok(F + ": 🪶 Dust (Thu, 15 ⭐) two days late on Sat — X +15, pays 15 (before: 15 → 9)",
    S.rows[X + "/dust2"].pill === ONE(15) && !S.rows[X + "/dust2"].arrow && S.pay[X + "/dust2"].rec === 15 && S.pay[X + "/dust2"].bank === 15 && S.rows[B + "/dust2"].pill === FALL(15, 9) && S.pay[B + "/dust2"].rec === 9, [S.rows[X + "/dust2"], S.pay[X + "/dust2"], S.rows[B + "/dust2"], S.pay[B + "/dust2"]]);
  ok(F + ": 🧽 Counter (3 a week, 5 ⭐) one day late — the red \"1 day late\" tag as always, +5, pays 5 (before: 5 → 4)",
    S.rows[X + "/ctr1"].late.indexOf("1 day late") >= 0 && S.rows[X + "/ctr1"].late === S.rows[B + "/ctr1"].late && S.rows[X + "/ctr1"].pill === ONE(5) && S.pay[X + "/ctr1"].rec === 5 && S.pay[B + "/ctr1"].rec === 4, [S.rows[X + "/ctr1"], S.rows[B + "/ctr1"], S.pay[X + "/ctr1"], S.pay[B + "/ctr1"]]);
}
ok("C (turned on long ago) pays exactly as the before copy: 8 · 9 · 4", S.pay["OLD·C/vac1"].rec === 8 && S.pay["OLD·C/dust2"].rec === 9 && S.pay["OLD·C/ctr1"].rec === 4 && S.rows["OLD·C/vac1"].pill === FALL(10, 8));
ok("no 🌅 why asked on X (amAsks false: the old tap); asked on the before copy and C",
  S.why["OLD·X"] === false && S.why["TAB·X"] === false && S.why["OLD·B"] === true && S.why["OLD·C"] === true, S.why);
ok("↩ Do it again (Mom's own tap) pays 20% less on X too, as everywhere — its Take stars away switch decides, not 'off'", S.again["OLD·X"] === 8 && S.again["OLD·B"] === 8 && S.again["OLD·C"] === 8, S.again);

console.log("\n── b · 14 days, nothing of kid_a's ever ticked, a fresh device each morning: nothing taken ──");
for (const F of ["OLD", "TAB"]) {
  const X = F === "OLD" ? OX : TX, B = F === "OLD" ? OB : TB, lx = ruleLines(X.w), lb = ruleLines(B.w);
  const srcB = {}; lb.forEach(l => { srcB[l.src] = (srcB[l.src] || 0) + 1; });
  ok(F + ": the before copy DOES take on these 14 days (the test can see it): " + J(srcB) + ", kid_a " + bal(B.w, "kid_a") + " ⭐", (srcB.zero || 0) > 0 && (srcB.drop || 0) > 0 && bal(B.w, "kid_a") < 0, lb.slice(0, 4));
  ok(F + ": X — no bank line with src zero / drop / fall, for any kid", lx.length === 0, lx.slice(0, 4));
  ok(F + ": X — kid_a's bank is 0 after 14 days (nothing paid, nothing taken); kid_c / kid_d too", bal(X.w, "kid_a") === 0 && bal(X.w, "kid_c") === 0 && bal(X.w, "kid_d") === 0, [bal(X.w, "kid_a"), bal(X.w, "kid_c"), bal(X.w, "kid_d")]);
  const zx = logLines(X.w, /^zero_/), mx = logLines(X.w, /^miss_/).filter(z => z.rec && z.rec.drop), mxAll = logLines(X.w, /^miss_/);
  ok(F + ": X — no 0 ⭐ line (zero_) is ever filed, and a dropped turn's \"— not done\" carries no drop decision (as a build without the rules)", zx.length === 0 && mx.length === 0 && (F === "TAB" || mxAll.length > 0), { zero: zx.length, drop: mx.length, miss: mxAll.length });
}
ok("C (turned on long ago) takes exactly what the before copy takes (every bank line, same ids and amounts)",
  J(noTs(ruleLines(OC.w).map(l => [l.kid, l.id, l.amount, l.src]).sort())) === J(noTs(ruleLines(OB.w).map(l => [l.kid, l.id, l.amount, l.src]).sort())) && ruleLines(OC.w).length > 0);

console.log("\n── c · nothing written because of this feature ──");
for (const F of ["OLD", "TAB"]) {
  const x = S.boot[F + "·X"], b = S.boot[F + "·B"];
  ok(F + ": a fresh device's boot (day 1, 8:00) writes the same paths and values as the before copy's (" + x.length + " writes)", J(x) === J(b), { x: x.slice(0, 6), b: b.slice(0, 6) });
}
ok("in 14 days nothing under household/meta was written on X (OLD, TAB) — 'off' is never saved", S.meta["OLD·X"].length === 0 && S.meta["TAB·X"].length === 0, [S.meta["OLD·X"], S.meta["TAB·X"]]);
ok("OLD·X still has no household node at all (like Sara's)", !root(OX.w).household || !root(OX.w).household.meta, root(OX.w).household);

console.log("\n── d · Mom turns them on on day 8 (Mon 12/14): from that day, nothing reaches back ──");
ok("⚙ before the tap: \"⭐ Star rules are off for your family\" (not \"⏸ Pause for everyone\")", /Star rules are off for your family/.test(S.d8.panel0) && !/Pause for everyone/.test(S.d8.panel0), S.d8.panel0.slice(0, 300));
ok("the tap writes ONE path, the value ⏸ Off writes: household/meta/starRules/pause = {from:\"2026-12-14\"}", S.d8.r === true && J(S.d8.ws) === J(["set household/meta/starRules/pause"]) && J(S.d8.v) === J({ pause: { from: "2026-12-14" } }), S.d8);
ok("the Ledger's first-minute legend while the rules are off: ⏳ reads \"still on the list from an earlier day\" with no \"(it pays a little less each day)\" (her yes 2026-12-01)", /⏳ still on the list from an earlier day · ✖ gone from the list/.test(S.d8.hello0) && !/pays a little less each day/.test(S.d8.hello0), String(S.d8.hello0).slice(0, 300));
ok("…and once Mom has turned them on, the legend says it again: \"(it pays a little less each day)\"", /⏳ still on the list from an earlier day \(it pays a little less each day\) · ✖ gone from the list/.test(S.d8.hello1), String(S.d8.hello1).slice(0, 300));
ok("…then the panel is the usual one (⏸ Pause for everyone, Off) and the family is no longer 'never chose'", /Pause for everyone/.test(S.d8.panel1) && !/off for your family/.test(S.d8.panel1) && S.d8.off === false);
{ const L = ruleLines(OR.w), zr = logLines(OR.w, /^zero_/), drops = logLines(OR.w, /^miss_/).filter(q => q.rec.drop);
  const isoOfDn = dn => isoN(7 + ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"].indexOf(dn));   // the week of Mon 12/14
  const due = drops.filter(q => q.rec.drop.n > 0).map(q => q.rec.drop.due);
  ok("before the tap (days 1–7) R took nothing and filed no 0 ⭐ line, as X: every rule line on R is from Wed 12/16 on (" + L.length + " lines)", L.length > 0 && L.every(l => String(l.iso) >= "2026-12-14T") && zr.every(q => isoOfDn(q.dn) >= "2026-12-16" && q.wk === zr[0].wk), L.map(l => [l.id, l.iso]).slice(0, 4));
  ok("after: the 0 ⭐ rule counts misses from the 14th only — each day's run = the days since Mon 12/14 (Wed 2 … Sun 6), never more", zr.length > 0 && zr.every(q => q.rec.zero.run === new Date(isoOfDn(q.dn) + "T12:00:00").getDate() - 14) && L.some(l => l.src === "zero"), zr.map(q => [q.kid, q.dn, q.rec.zero.run, q.rec.zero.n]));
  ok("a turn due BEFORE the 14th that drops after it takes nothing (🧹 Sweep, Sat 12/12 → drops Tue 12/15: {n:0, why:\"pause\"})", drops.some(q => q.rec.drop.due === "2026-12-12" && q.rec.drop.n === 0 && q.rec.drop.why === "pause"), drops.map(q => [q.kid, q.dn, q.rec.drop]));
  ok("every drop that takes is a turn due on or after the 14th (" + due.length + ")", due.length > 0 && due.every(d => d >= "2026-12-14"), due);
  ok("a late chore due on/after the 14th falls (🧹 Vacuum Mon 12/14, on Tue: 10 → 8); X the same day: +10", S.d8.vacRow === FALL(10, 8) && S.d8.vacRowX === ONE(10), [S.d8.vacRow, S.d8.vacRowX]);
  ok("a paying daily counts misses from the 14th only: 🛏 pays 10 on Tue 12/15, 8 on Wed 12/16", S.d8["bed2026-12-15"] === 10 && S.d8["bed2026-12-16"] === 8, S.d8);
}

const errs = ALL.flatMap(V => V.w.sched.errors.map(e => NAME.get(V) + ": " + e.err.split("\n")[0])).filter(e => !/no network/.test(e));
ok("no timer threw in any world", errs.length === 0, errs.slice(0, 5));
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

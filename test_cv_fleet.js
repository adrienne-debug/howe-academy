/*
 * 🔁 CVFLEET: one restart per update for the whole house, and never while a screen is in use (her report 2026-12-27:
 * "The app does keep flashing, I'm guessing, loading"). Several pretend devices run the app's own CVRELOAD block against one
 * pretend database: an update reaches every open screen once; an old page waking up restarts only itself.
 *   run:  node test_cv_fleet.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const a = src.indexOf("// CVRELOAD_START"), b = src.indexOf("// CVRELOAD_END");
if (a < 0 || b < 0 || src.indexOf("// CVFLEET_START") < 0) { console.error("markers not found"); process.exit(1); }
const BLOCK = src.slice(a, b);
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const V = n => ({ cv: 1000 + n, b: "2026-12-27T1" + n + ":00:00Z" });   // version n: its hash and its deploy time

function house() {
  const H = { t: 1e6, q: [], seq: 0, tree: {}, devs: [], served: V(1), writes: [] };
  H.at = (ms, fn) => H.q.push([H.t + ms, H.seq++, fn]);
  H.run = ms => { const end = H.t + ms; for (;;) { H.q.sort((x, y) => x[0] - y[0] || x[1] - y[1]); if (!H.q.length || H.q[0][0] > end) break; const e = H.q.shift(); H.t = e[0]; e[2](); } H.t = end; };
  const get = p => H.tree[p] === undefined ? null : H.tree[p];
  const put = (p, v, who) => { H.writes.push([who, p, v]); H.tree[p] = v; H.devs.forEach(d => d.tell(p, 100)); };
  H.device = (name, loadMs, o) => {
    o = o || {};
    const d = { name, loadMs, old: !!o.old, session: {}, awake: true, gen: 0, loads: [], fields: [], handlers: {}, hidden: false };
    d.tell = (p, ms) => { const g = d.gen; if (d.awake && d.on && d.L) (d.L[p] || []).forEach(cb => H.at(ms, () => { if (g === d.gen && d.awake) cb({ val: () => JSON.parse(JSON.stringify(get(p))) }); })); };
    const restart = () => { d.on = false; d.gen++; H.at(d.loadMs, d.boot); };
    d.boot = () => {
      d.gen++; d.L = {}; d.on = true; const s = o.serve ? o.serve(H) : H.served; d.v = s; d.loads.push(s.cv); d.timers = [];
      const g = d.gen;
      const ref = p => ({ on: (t, cb) => { (d.L[p] = d.L[p] || []).push(cb); H.at(150, () => { if (g === d.gen && d.awake) cb({ val: () => get(p) }); }); }, set: v => put(p, v, name),
        transaction: fn => { const n = fn(get(p)); if (n !== undefined) put(p, n, name); return Promise.resolve({ committed: n !== undefined }); } });
      const ctx = { console: { log() {} }, CODE_VERSION: s.cv, HA_BUILD: o.noDate ? "?" : s.b, db: { ref },
        innerWidth: 800, innerHeight: 600, getComputedStyle: e => ({ position: e.pos || "static" }),
        wbView: null, mastLogMode: false, mastRecState: null, mstState: null, tab: "moms-plan", nbtView: null, ckRun: null, nbChkState: null, envFlash: null, envtState: null, msTimer: null, bbTimerInt: null, sprintLive: {},
        fxClassOpen: null, dcState: null, singState: null, kcPlay: null, kcStudyOn: () => false, kid: "all", masteryKid: "", mastView: "", mastSlideIdx: 0,
        schedShowAdmin: false, adminSubTab: "", mhqKid: "", mhqView: "", mhqDeck: null, mpSubView: "house",
        _kiosk: () => false, _kioskR: () => false, _kioskD: () => false, _kioskK: () => false,
        document: { getElementById: () => null, querySelectorAll: q => /^textarea/.test(q) ? d.fields : (d.dom && d.dom[q]) || [], elementFromPoint: () => d.over || null, body: {}, documentElement: {}, addEventListener: (e, f) => { d.handlers[e] = f; }, get hidden() { return d.hidden; } },
        sessionStorage: { getItem: k => (k in d.session ? d.session[k] : null), setItem: (k, v) => { d.session[k] = String(v); }, removeItem: k => { delete d.session[k]; } },
        location: { href: "https://x.test/app/", replace: restart }, URL,
        setInterval: (fn, ms) => { const T = { on: true }; const go = () => { if (g !== d.gen || !T.on) return; fn(); H.at(ms, go); }; H.at(ms, go); return T; }, clearInterval: T => { if (T) T.on = false; },
        Date: { now: () => H.t }, String, Object, JSON };
      ctx.window = ctx; vm.createContext(ctx); vm.runInContext(BLOCK, ctx); d.ctx = ctx;
      if (d.old) d.oldWire(); else vm.runInContext("haCvHello(); haCvWatch()", ctx);
    };
    // a page from before CVFLEET: publishes its number on every connect, restarts for any other number
    d.oldWire = () => { put("settings/codeVersion", d.v.cv, name); d.ctx.db.ref("settings/codeVersion").on("value", s => { const r = s.val(); if (!r || r === d.v.cv || d.session.ha_cv_reload === String(r)) return; d.ctx.haCvReloadWhenIdle(r); }); };
    d.sleep = () => { d.awake = false; };
    d.wake = () => { d.awake = true; if (d.old) put("settings/codeVersion", d.v.cv, name); else vm.runInContext("haCvHello()", d.ctx); Object.keys(d.L).forEach(p => d.tell(p, 150)); };
    d.tap = () => d.handlers.pointerdown && d.handlers.pointerdown();
    H.devs.push(d); d.boot(); return d;
  };
  H.count = () => H.devs.map(d => d.loads.length);
  return H;
}
const since = (H, n0) => H.count().map((n, i) => n - n0[i]);

console.log("── an update reaches every open screen once ──");
{
  const H = house(); H.device("Mac", 1000); H.device("Tablet", 6000); H.device("Tablet 2", 7000); H.device("Phone", 3000); H.run(60000);
  ok("a quiet house: nobody restarts", H.count().join() === "1,1,1,1", H.count());
  const w0 = H.writes.length; H.run(600000); ok("…and nothing is written while nothing changes", H.writes.length === w0);
  H.devs[3].sleep(); const n0 = H.count(); H.served = V(2); H.devs[0].boot(); H.run(120000);
  ok("one restart on each open screen", since(H, n0).join() === "1,1,1,0", since(H, n0));
  const n1 = H.count(); H.devs[3].wake(); H.run(600000);
  ok("the phone wakes on the old page → only the phone restarts", since(H, n1).join() === "0,0,0,1", since(H, n1));
  ok("everybody ends on the newest version", H.devs.every(d => d.v.cv === V(2).cv));
}
console.log("\n── several updates in a row, devices asleep on different versions ──");
{
  const H = house(); for (let i = 0; i < 5; i++) H.device("d" + i, 1000 + 1500 * i); H.run(60000);
  for (let v = 2; v <= 4; v++) { H.devs[v].sleep(); H.served = V(v); H.devs[0].boot(); H.run(120000); }
  const n0 = H.count(); [2, 3, 4].forEach(i => { H.devs[i].wake(); H.run(60000); });
  ok("three sleepers on three versions wake: each restarts once, the other two never", since(H, n0).join() === "0,0,1,1,1", since(H, n0));
}
console.log("\n── pages from before this block still in the house ──");
{
  const H = house(); H.device("Mac", 1000); H.device("Tablet", 6000); const p = H.device("Old phone", 3000, { old: true }); H.run(60000);
  p.sleep(); p.v = V(0); const n0 = H.count(); p.wake(); H.run(1);
  p.old = false; H.run(300000);   // the page it loads next is a new one
  ok("its old number is put right and restarts nobody else", since(H, n0).slice(0, 2).join() === "0,0" && H.tree["settings/codeVersion"] === V(1).cv, [since(H, n0), H.tree]);
  ok("the old page updates itself once", since(H, n0)[2] === 1 && p.v.cv === V(1).cv, since(H, n0));
}
console.log("\n── no loops ──");
{
  const H = house(); H.device("Mac", 1000); H.run(5000); H.served = V(2);
  const t = H.device("Tablet", 2000, { serve: () => V(1) });   // its server copy stays old for a while
  H.devs[0].boot(); H.run(3600000);
  ok("a screen still handed the old page tries once, then stays put", t.loads.length === 2, t.loads.length);
  ok("…and the others don't move", H.devs[0].loads.length === 2, H.devs[0].loads.length);
}
{
  const H = house(); H.device("Mac", 1000); const t = H.device("No date", 2000, { noDate: true }); H.run(5000); const w = H.writes.filter(x => x[0] === "No date").length;
  H.served = V(2); H.devs[0].boot(); H.run(600000);
  ok("a page that can't read its date publishes only its load, restarts once and is up to date", w === 1 && t.loads.length === 2 && t.v.cv === V(2).cv, [w, t.loads]);
}
console.log("\n── a screen in use waits ──");
{
  const H = house(); H.device("Mac", 1000); const t = H.device("Mom", 1000); H.run(60000);
  t.tap(); H.served = V(2); H.devs[0].boot(); H.run(4 * 60000);
  ok("tapped 4 minutes ago → no restart", t.loads.length === 1);
  for (let i = 0; i < 10; i++) { t.tap(); H.run(4 * 60000); }
  H.served = V(3); H.devs[0].boot(); t.tap(); H.run(60000);
  ok("a tap every few minutes for 40 minutes → still none", t.loads.length === 1);
  H.run(6 * 60000); ok("5 minutes without a tap → one restart, straight to the newest of two updates", t.loads.join() === [V(1).cv, V(3).cv].join(), t.loads);
}
{
  const H = house(); H.device("Mac", 1000); const t = H.device("Mom", 1000); H.run(60000);
  t.fields = [{ offsetParent: {}, value: "milk, eggs", defaultValue: "" }]; H.served = V(2); H.devs[0].boot(); H.run(10 * 60000);
  ok("half-typed words on the page → waits", t.loads.length === 1);
  t.fields = []; H.run(30000); ok("saved or cleared → restarts", t.loads.length === 2);
  ok("a box holding what the app put there doesn't hold it back", (t.fields = [{ offsetParent: {}, value: "5", defaultValue: "5" }], t.ctx.haBusyReason() === null));
}
{
  const H = house(); H.device("Mac", 1000); const t = H.device("Mom", 1000); H.run(60000);
  t.tap(); t.hidden = true; H.served = V(2); H.devs[0].boot(); H.run(10000);
  ok("a page nobody can see restarts without waiting for the 5 minutes", t.loads.length === 2);
}
console.log("\n── her rule: active work is never cut off (2026-12-27, \"with the drills … not to reset that one until that person is done\") ──");
{
  const open = {   // screen → [open it, finish or close it]
    "a drill (Mastery)": [d => { d.ctx.tab = "mastery"; }, d => { d.ctx.tab = "schedule"; }],
    "a drill in Kids' Corner": [d => { d.ctx.kcPlay = { who: "a" }; }, d => { d.ctx.kcPlay = null; }],
    "study cards in Kids' Corner": [d => { d.ctx.kcStudyOn = () => true; }, d => { d.ctx.kcStudyOn = () => false; }],
    "a study sitting": [d => { d.ctx.mstState = {}; }, d => { d.ctx.mstState = null; }],
    "a check-up": [d => { d.ctx.ckRun = {}; }, d => { d.ctx.ckRun = null; }],
    "a sprint": [d => { d.ctx.sprintLive = { s1: { running: true } }; }, d => { d.ctx.sprintLive = { s1: { running: false } }; }],
    "a minute timer": [d => { d.ctx.msTimer = 1; }, d => { d.ctx.msTimer = null; }],
    "a brain break timer": [d => { d.ctx.bbTimerInt = 1; }, d => { d.ctx.bbTimerInt = null; }],
    "the School Room": [d => { d.ctx.tab = "play"; }, d => { d.ctx.tab = "schedule"; }],
    "a unit lesson": [d => { d.ctx.tab = "units"; }, d => { d.ctx.tab = "schedule"; }],
    "a workbook": [d => { d.ctx.wbView = {}; }, d => { d.ctx.wbView = null; }],
    "a notebook page": [d => { d.ctx.nbtView = {}; }, d => { d.ctx.nbtView = null; }],
    "a drawing": [d => { d.dom = { canvas: [{ id: "x", offsetWidth: 600, offsetHeight: 400 }] }; }, d => { d.dom = null; }],
    "a class": [d => { d.ctx.fxClassOpen = {}; }, d => { d.ctx.fxClassOpen = null; }],
    "a recording being made": [d => { d.ctx.mastRecState = {}; }, d => { d.ctx.mastRecState = null; }],
    "a recording being played": [d => { d.dom = { "audio,video": [{ paused: false, ended: false }] }; }, d => { d.dom = null; }],
    "any pop-up or sheet": [d => { d.over = { parentElement: { pos: "fixed" } }; }, d => { d.over = null; }],
  };
  Object.keys(open).forEach(k => {
    const H = house(); H.device("Mac", 1000); const t = H.device("Tablet", 1000), idle = H.device("Idle", 1000); H.run(60000);
    t.tap(); open[k][0](t); H.served = V(2); H.devs[0].boot(); H.run(90 * 60000);
    const held = t.loads.length === 1, other = idle.loads.length === 2; open[k][1](t); H.run(30000);
    ok(k + ": untouched for 90 minutes → never restarted; finished → updated; the idle screen beside it updated at once", held && other && t.loads.length === 2 && t.v.cv === V(2).cv, [held, other, t.loads]);
  });
  const H = house(); H.device("Mac", 1000); const t = H.device("Tablet", 1000); H.run(60000);
  t.ctx.tab = "mastery"; H.served = V(2); H.devs[0].boot(); for (let i = 0; i < 12; i++) { t.tap(); H.run(30 * 60000); }
  ok("drills used on and off for 6 hours → never restarted", t.loads.length === 1);
  H.run(3.9 * 3600000 - 30 * 60000); const at39 = t.loads.length; H.run(20 * 60000);
  ok("left open and untouched: still held at 3.9 hours, updated after 4", at39 === 1 && t.loads.length === 2, [at39, t.loads.length]);
}
console.log("\n── back on the same Mom's Day page ──");
{
  const H = house(); const t = H.device("Mom", 1000); H.run(1000);
  vm.runInContext('mpSubView="budget"; haCvReturnSave(); mpSubView="plan"; haCvReturnRestore()', t.ctx);
  ok("Budget comes back to Budget", t.ctx.mpSubView === "budget");
  vm.runInContext('mpSubView="dadgifts"; haCvReturnSave(); mpSubView="plan"; haCvReturnRestore()', t.ctx);
  ok("Dad's gifts don't reopen past their lock", t.ctx.mpSubView === "plan");
}
console.log("\n── the wiring ──");
ok("a new service worker and a changed kid list wait for a quiet moment too", /haWhenQuiet\(function\(\)\{ try\{ sessionStorage\.setItem\('ha_reload_why','sw-update'\)/.test(src) && ["family", "family-empty"].every(w => src.indexOf('haWhenQuiet:function(f){ f(); })(function(){ try{ sessionStorage.setItem("ha_reload_why","' + w + '")') > 0));
ok("a reconnect publishes nothing", !/if\(on *&& *!isLocal\) *db\.ref\("settings\/codeVersion"\)\.set/.test(src));
ok("initFb watches through haCvWatch, never on localhost", /location\.hostname!=='127\.0\.0\.1'\) haCvWatch\(\);/.test(src));
console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);

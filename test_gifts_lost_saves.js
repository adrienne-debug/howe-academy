/*
 * Node tests for 🎁 Gifts — GIFTSAVE (Andrew's report 2026-12-25: two people saved, then five presents and a bulk ✅ Given were gone after a
 * reload, with no warning). A pretend Firebase that, like the real one, shows a change at once and holds it in the page's memory until the
 * server has it. Made-up people only.
 *   · the connection goes quiet: a bar says so after 4 seconds, and the next page load puts every change in
 *   · refused: said at once, Try again sends it · changed by someone else meanwhile: theirs stays · dry run: nothing noted
 *   · a new version of the app waits while something is saving or a pop-up is open
 *
 *   run:  node test_gifts_lost_saves.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x) + ")" : "")); } }
const SRC = fs.readFileSync(path.join(__dirname, "gifts.js"), "utf8"), copy = v => v == null ? null : JSON.parse(JSON.stringify(v)), tick = () => new Promise(r => setImmediate(r));
function at(o, p) { return p.split("/").filter(Boolean).reduce((a, k) => a == null ? null : a[k] === undefined ? null : a[k], o); }
function put(o, p, v) { const K = p.split("/").filter(Boolean), l = K.pop(); let a = o; K.forEach(k => { a = a[k] = a[k] && typeof a[k] === "object" ? a[k] : {}; }); if (v == null) delete a[l]; else a[l] = copy(v); }
const LS = {}, server = {};   // this device's storage and the server outlive a page load
let mode = "ok";   // ok · quiet (nothing gets there, nothing is said) · no (refused)
function page(o) {   // one page load
  const toasts = [], local = copy(server) || {}, held = []; let cb = null, now = Date.now(), n = 0; const timers = [];
  const els = {}, body = { kids: [], appendChild(e) { this.kids.push(e); els[e.id] = e; } };
  const mk = () => { const e = { style: {}, setAttribute() {}, firstChild: { textContent: "" }, lastChild: { style: {} }, remove() { delete els[e.id]; } }; return e; };
  const snap = v => ({ val: () => copy(v), child: p => snap(at(v, p)) }), fire = () => { if (cb) cb(snap(local.gifts || null)); };
  const go = (L) => {
    const was = L.map(x => [x[0], copy(at(local, x[0]))]); L.forEach(x => put(local, x[0], x[1])); fire();
    if (mode === "quiet") return new Promise(res => held.push({ L, res }));
    if (mode === "no") { was.forEach(x => put(local, x[0], x[1])); fire(); return Promise.reject(new Error("PERMISSION_DENIED")); }
    L.forEach(x => put(server, x[0], x[1])); return Promise.resolve();
  };
  const db = { ref: p => ({ on(e, f) { if (p === "gifts") { cb = f; fire(); } }, set: v => go([[p, v]]), remove: () => go([[p, null]]), update: v => go(Object.keys(v).map(k => [p + "/" + k, v[k]])),
    push(v) { const key = "-k" + (++n) + Math.random().toString(36).slice(2), pr = go([[p + "/" + key, v]]); return { key, then: (a, b) => pr.then(a, b) }; } }),
    goOffline() {}, goOnline() { if (mode === "ok") held.splice(0).forEach(h => { h.L.forEach(x => put(server, x[0], x[1])); h.res(); }); } };
  const root = { querySelector() { return null; }, innerHTML: "" }, D = class extends Date { static now() { return now; } };
  const ctx = { console: { log() {}, error() {} }, Date: D, Math, JSON, Promise, setTimeout: f => timers.push(f), db, document: { body, head: { appendChild() {} }, createElement: mk, getElementById: id => els[id] || (id === "gf-style" ? {} : null), querySelector: s => s === "#gf-page" ? {} : null, querySelectorAll: () => [] },
    _todayStr: () => "2026-12-24", _dryRun: () => !!(o && o.dry), momHere: () => true, gwShowToast: m => toasts.push(m), confirm: () => true, tab: "moms-plan", mpSubView: "gifts",
    HA_LS: { getItem: k => k in LS ? LS[k] : null, setItem: (k, v) => { LS[k] = String(v); }, removeItem: k => { delete LS[k]; } } };
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext("const ROSTER_DEF=[{id:'ava',name:'Ava',color:'#2563eb'},{id:'ben',name:'Ben',color:'#16a34a'}];", ctx); vm.runInContext(SRC, ctx); ctx.renderGifts(root, "");
  return { W: ctx, T: ctx._gfTest, toasts, later: ms => { now += ms; timers.splice(0).forEach(f => f()); }, bar: () => els["gf-unsaved"] ? els["gf-unsaved"].firstChild.textContent : "" };
}
const seed = () => { Object.keys(LS).forEach(k => delete LS[k]); Object.keys(server).forEach(k => delete server[k]); mode = "ok"; LS.other = "1";
  server.gifts = { occasions: { x: { name: "Christmas", kind: "christmas", date: "2026-12-25", secs: { main: { name: "Main", emoji: "🎁", order: 0 } } } }, groups: { mom: { name: "Test side", order: 1 } },
    items: { o1: { occ: "x", pids: ["k_ava"], sec: "main", name: "Kite", status: "here", ts: 1 }, o2: { occ: "x", pids: ["k_ben"], sec: "main", name: "Doll", status: "here", ts: 2 } } }; };
const add = (P, pid, name) => { P.W.gfNewItem(pid, "main"); P.W.gfSet("name", name); P.W.gfSave(); }, person = (P, n) => { P.W.gfNewPerson(); P.W.gfSet("name", n); P.W.gfSave(); };
const notes = () => Object.keys(JSON.parse(LS.ha_gf_out || "{}")).length, S = () => Object.values(server.gifts.items);
(async () => {
  console.log("\n# everything gets through");
  seed(); let P = page(); add(P, "k_ava", "Ball"); await tick();
  ok("saved, nothing kept on the device, no bar", S().some(i => i.name === "Ball") && notes() === 0 && !P.bar() && !P.W.gfBusy()); P.later(9000); ok("…nor later", !P.bar());

  console.log("\n# the fast entry pass: the connection goes quiet after the two people");
  seed(); P = page(); person(P, "Pat Test"); person(P, "Sam Test"); await tick(); mode = "quiet";
  for (let i = 1; i <= 5; i++) add(P, "p-pat-test", "Gift " + i); P.W.gfBulkIds("o1,o2", "given"); await tick();
  ok("on screen it all looks saved; none of it is on the server", P.T.items("x").length === 7 && S().length === 2 && S().every(i => i.status === "here"));
  ok("no bar in the first moment", !P.bar()); P.later(4100); ok("after 4 seconds the bar says 7 haven't saved, and names nothing", /^⚠ 7 gift changes haven't saved yet\..*Kept on this device/.test(P.bar()) && !/Gift 1|Kite|Pat/.test(P.bar()), P.bar());
  ok("a new version waits", P.W.gfBusy() === true);
  mode = "ok"; P = page(); await tick();
  ok("after a reload all five presents and both ✅ Given are on the server", S().filter(i => /^Gift/.test(i.name)).length === 5 && server.gifts.items.o1.status === "given" && server.gifts.items.o2.status === "given", S());
  ok("…and it says how many it put back", P.toasts.some(t => /Put back 7 gift changes/.test(t)), P.toasts); ok("…nothing left on the device; other storage untouched", notes() === 0 && LS.other === "1");
  const c = JSON.stringify(server.gifts.items); page(); await tick(); ok("…and the next load adds nothing again", JSON.stringify(server.gifts.items) === c);

  console.log("\n# Try again, without a reload");
  seed(); P = page(); mode = "quiet"; P.W.gfBulkIds("o1", "wrapped"); P.later(5000); ok("one = 'hasn't'", /1 gift change hasn't saved yet/.test(P.bar()), P.bar());
  mode = "ok"; P.W.gfSaveRetry(); await tick(); ok("a fresh connection sends it; the bar goes and says so", server.gifts.items.o1.status === "wrapped" && !P.bar() && P.toasts.includes("✓ Everything in Gifts is saved now"));

  console.log("\n# refused");
  seed(); P = page(); mode = "no"; P.W.gfBulkIds("o1", "wrapped"); P.W.gfBulkIds("o1", "given"); add(P, "k_ava", "Ball"); await tick();
  ok("said at once", /^⚠ \d gift changes didn't save/.test(P.bar()), P.bar()); mode = "ok"; P.W.gfSaveRetry(); await tick();
  ok("Try again sends them in order", server.gifts.items.o1.status === "given" && S().some(i => i.name === "Ball") && notes() === 0 && !P.bar(), [server.gifts.items, P.bar()]);

  console.log("\n# someone else got there first");
  seed(); P = page(); mode = "quiet"; P.W.gfBulkIds("o1,o2", "wrapped"); server.gifts.items.o1.status = "packed"; delete server.gifts.items.o2; mode = "ok"; P = page(); await tick();
  ok("their change stays, and a deleted present doesn't come back", server.gifts.items.o1.status === "packed" && !server.gifts.items.o2 && notes() === 0, server.gifts.items);
  seed(); P = page(); mode = "quiet"; P.W.gfBulkIds("o1", "wrapped"); { const o = JSON.parse(LS.ha_gf_out); Object.keys(o).forEach(k => { o[k].at -= 8 * 864e5; }); LS.ha_gf_out = JSON.stringify(o); } mode = "ok"; page(); await tick();
  ok("older than 7 days: dropped", server.gifts.items.o1.status === "here" && notes() === 0);

  console.log("\n# dry run · a pop-up open");
  seed(); P = page({ dry: true }); P.W.gfBulkIds("o1", "given"); await tick(); ok("?dryrun=1 notes and writes nothing", server.gifts.items.o1.status === "here" && !("ha_gf_out" in LS) && !P.W.gfBusy());
  seed(); P = page(); P.W.gfNewItem("k_ava", "main"); ok("a pop-up open: a new version waits", P.W.gfBusy()); P.W.gfDrop(); ok("…closed: it doesn't", !P.W.gfBusy());
  const IX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), b = IX.slice(IX.indexOf("function haBusyReason"), IX.indexOf("function haCvReloadWhenIdle"));
  const busy = g => vm.runInNewContext(b + ";haBusyReason()", { window: g, document: { getElementById: () => null, querySelectorAll: () => [] } }); ok("the app's own reload asks Gifts", busy({ gfBusy: () => true }) === "gifts saving or open" && busy({ gfBusy: () => false }) === null && busy({}) === null);
  console.log("\n" + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();

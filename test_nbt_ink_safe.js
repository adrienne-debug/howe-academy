// 📱 NBTINKSAFE (Phase 0 of the notebook plan, audit bugs 2 and 3, 2026-12-11): the tablet notebook never freezes when
// Wi-Fi drops and two devices on one page never erase each other's writing. Each stroke has its own key under the page;
// a save writes only what this device added or took away; nothing waits for the server; each stroke goes in the 📮 outbox.
// The whole notebook viewer block (NBTABLET) runs here in a vm with a fake page, canvas and a fake Firebase that can go
// offline (writes and reads wait, as Firebase's do). Run: node test_nbt_ink_safe.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
let pass = 0, fail = 0;
function ok(c, name) { if (c) { pass++; console.log("  ✓ " + name); } else { fail++; console.log("  ✗ " + name); } }

const bs = src.indexOf("// NBTABLET_START"), be = src.indexOf("// NBTABLET_END");
const ks = src.indexOf("// NBTINKSAFE_START"), ke = src.indexOf("// NBTINKSAFE_END");
ok(ks > bs && ke > ks && ke < be, "NBTINKSAFE block found inside the notebook viewer block");
ok(src.split("// NBTINKSAFE_START").length === 2 && src.split("// NBTINKSAFE_END").length === 2, "block markers appear once each");
const kblk = src.slice(ks, ke), blk = src.slice(bs, be);
ok(kblk.indexOf("2026-12-11") > 0 && /bugs 2 and 3/.test(kblk), "the block cites the audit bugs and the date");
ok(!/\b(lincoln|ellis|lucy|julian|caleb|taylor|makenzie|andrew|adrienne|howe)\b/i.test(kblk), "no family or kid names in the block");
ok(src.indexOf("\u{1F500}") < 0, "no 🔀");
ok(!/db\.ref\([^)]*\)\.set\(/.test(kblk) && (kblk.match(/db\.ref\(/g) || []).length === 2 && kblk.indexOf("db.ref(path).update(upd)") > 0 && kblk.indexOf("pr=db.ref(p).update(u)") > 0, "the save (and the outbox's resend) is one targeted update on the page — never a set of the whole page");
ok(src.indexOf("if(typeof nbtObReplay===\"function\") nbtObReplay();") > src.indexOf("obReplay(); }catch(e){} },4000);") && blk.indexOf("try{ nbtObReplay(); }catch(e){}") > 0, "the tablet's outbox is sent again when the device comes back online and when a notebook opens");
ok(!/await nbtSave\(/.test(blk) && !/nbtSave\(\)\.then\(go\)/.test(blk), "no page turn, day button or ✕ waits on a save");

// ── a fake Firebase: a tree, multi-path updates, and an offline switch (writes apply locally at once, ack later; reads wait) ──
function makeServer() {
  const S = { tree: {}, online: true, waiting: [], writes: [] };
  const segs = p => p.split("/").filter(Boolean);
  S.get = p => { let n = S.tree; for (const k of segs(p)) { if (!n || typeof n !== "object") return null; n = n[k]; } return n === undefined ? null : JSON.parse(JSON.stringify(n)); };
  S.put = (p, v) => { const ks = segs(p); let n = S.tree; for (let i = 0; i < ks.length - 1; i++) { if (!n[ks[i]] || typeof n[ks[i]] !== "object") n[ks[i]] = {};
      if (Array.isArray(n[ks[i]])) n[ks[i]] = Object.assign({}, n[ks[i]]);   // as Firebase: a list given a named key is an object
      n = n[ks[i]]; }
    if (v === null) delete n[ks[ks.length - 1]]; else n[ks[ks.length - 1]] = JSON.parse(JSON.stringify(v)); };
  S.later = f => new Promise(res => { if (S.online) res(f()); else S.waiting.push(() => res(f())); });
  S.goOnline = () => { S.online = true; const w = S.waiting.splice(0); w.forEach(f => f()); };
  return S;
}
function makeWorld(S, opts) {
  opts = opts || {};
  const listeners = {}, els = {}, ls = {}, notes = [];
  const ctx2d = () => ({ clearRect() {}, beginPath() {}, moveTo() {}, lineTo() {}, arc() {}, fillText() {}, fill() {}, stroke() {}, save() {}, restore() {},
    set lineCap(v) {}, set lineJoin(v) {}, strokeStyle: "", lineWidth: 1, globalAlpha: 1, fillStyle: "" });
  const el = id => els[id] || (els[id] = { id, style: {}, innerHTML: "", width: 816, height: 1056, children: [], classList: { add() {}, remove() {}, contains() { return false; } },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 816, height: 1056 }), getContext() { return this._g || (this._g = ctx2d()); },
    setPointerCapture() {}, querySelector() { return null; }, querySelectorAll() { return []; }, appendChild() {}, remove() {}, contentDocument: null });
  const document = { getElementById: el, addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); }, createElement: () => el("x" + Math.random()),
    body: { appendChild() {} }, querySelector: () => null, querySelectorAll: () => [] };
  const ref = p => ({
    update(u) { S.writes.push(["update", p, JSON.parse(JSON.stringify(u))]); Object.keys(u).forEach(k => S.put(p + "/" + k, u[k])); return S.later(() => true); },   // applied locally at once, as Firebase does
    set(v) { S.writes.push(["set", p, v]); S.put(p, v); return S.later(() => true); },
    once() { return S.later(() => ({ val: () => S.get(p) })); },
    limitToFirst() { return { once: () => S.later(() => ({ val: () => S.get(p) })) }; } });
  const c = { console, setTimeout: (f, ms) => 0, clearTimeout() {}, Promise, JSON, Math, Date, Object, Array, String, Number, parseInt, isNaN, WeakMap,
    document, window: { addEventListener() {}, devicePixelRatio: 1 }, location: { search: opts.dry ? "?dryrun=1" : "" },
    HA_LS: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); }, removeItem: k => { delete ls[k]; } },
    db: { ref }, momHere: () => !!opts.mom, wbMomEyes: () => !!opts.mom, momHereCards: () => !!opts.mom,
    obNote: (p, op, v, w, pr) => { notes.push({ p, op, v, w }); },
    cap: s => String(s).charAt(0).toUpperCase() + String(s).slice(1), gwShowToast() {}, alert() {}, confirm: () => true, dbg() {}, haDragOn() {}, haDragOff() {},
    esc: s => String(s), WK: "week1" };
  vm.createContext(c);
  const WB = src.slice(src.indexOf('const WB_PEN="'), src.indexOf("\n", src.indexOf('const WB_PEN="')));
  vm.runInContext(WB + "\nfunction _dryRun(){ return /[?&]dryrun=1/.test(location.search); }\n" + blk +
    "\nthis.__ = {get v(){return nbtView;}, set v(x){nbtView=x;}, nbtSave, nbtUndo, nbtClear, nbtEraseAt, nbtLoadInk, nbtGo, nbtGoDay, nbtClose, nbtBarRender, nbtObReplay };", c);
  const api = c.__; api.notes = notes; api.ls = ls;
  api.open = function (page) {
    api.v = { kid: "kidA", wk: "week1", page: page || 1, n: 4, days: ["monday", "monday", "tuesday", "tuesday"], day: "monday", noDay: false, strokes: [], dirty: false, tool: "pen",
      penOnly: false, sawPen: false, ink: true, key: "k", ready: true, ans: false, ansPage: 1, ansN: 0, ansLabels: [], ansReady: false };
    el("nbt-ink"); el("nbt-hold"); el("nbt-bar");
    return api.nbtLoadInk();
  };
  api.draw = function (pts) {
    const cv = els["nbt-ink"], mk = (t, p) => ({ type: t, target: cv, pointerType: "touch", pointerId: 1, pressure: 0, buttons: 1,
      clientX: p[0] * 816, clientY: p[1] * 1056, preventDefault() {}, getCoalescedEvents: null });
    listeners.pointerdown.forEach(f => f(mk("pointerdown", pts[0])));
    pts.slice(1).forEach(p => listeners.pointermove.forEach(f => f(mk("pointermove", p))));
    listeners.pointerup.forEach(f => f(mk("pointerup", pts[pts.length - 1])));
    return api.v.strokes[api.v.strokes.length - 1];
  };
  api.bar = () => els["nbt-bar"].innerHTML;
  return api;
}
const tick = () => new Promise(r => setImmediate(r));
const strokesAt = (S, p) => { const s = (S.get("notebookWork/kidA/week1/" + p) || {}).s; return s ? Object.keys(s).filter(k => s[k]).map(k => s[k]) : []; };
const A = [[0.2, 0.2], [0.25, 0.22]], B = [[0.6, 0.6], [0.62, 0.64]], C = [[0.8, 0.1], [0.82, 0.12]];

(async () => {
  try {
    // ── bug 2: Wi-Fi drops ──
    console.log("Wi-Fi down: the buttons still work, the writing is kept");
    let S = makeServer(); let K = makeWorld(S);
    await K.open(1);
    S.online = false;
    K.draw(A); K.draw(B);
    const turn = K.nbtGo(1);   // ▶ with no Wi-Fi
    ok(K.v.page === 2, "▶ turns the page at once — nothing waits for the server");
    ok(S.writes.length === 1 && S.writes[0][0] === "update" && S.writes[0][1] === "notebookWork/kidA/week1/1", "page 1's writing went to Firebase as one update (queued while offline)");
    const ob = () => JSON.parse(K.ls.ha_nbt_outbox || "{}");
    ok(Object.keys(ob()["notebookWork/kidA/week1/1"] || {}).filter(k => /^s\/k/.test(k)).length === 2, "both strokes kept in the notebook's own 📮 outbox on the tablet (a reload offline can't lose them)");
    ok(K.notes.length === 0, "the chore/claim outbox is not used (a page of writing never crowds out its notes)");
    ok(/☁️ Saving…/.test(K.bar()) || K.v._wait > 0, "the bar says ☁️ Saving… until the server has it");
    K.nbtGo(1); K.nbtGo(-1); K.nbtGo(-1);
    ok(K.v.page === 1, "several taps offline each move one page, in order (none piled up for later)");
    ok(K.v.strokes.length === 2, "back on page 1 with no Wi-Fi: its writing shows at once");
    K.draw(C); K.nbtClose();
    ok(S.writes.length === 2 && Object.keys(S.writes[1][2]).filter(k => k.indexOf("s/") === 0).length === 1, "✕ offline: closes at once; only the new stroke is sent");
    S.goOnline(); await tick(); await tick();
    ok(strokesAt(S, 1).length === 3, "Wi-Fi back: all three strokes are on the server");
    ok(!K.ls.ha_nbt_outbox, "…and the tablet's outbox is empty again");

    // a reload while offline: Firebase's queue is gone, the outbox is not
    console.log("a reload while offline");
    S = makeServer(); K = makeWorld(S); await K.open(1); S.online = false;
    K.draw(A); K.draw(B); K.nbtSave(true);
    const kept = K.ls.ha_nbt_outbox;
    S.waiting.length = 0; S.tree = {}; S.online = true;   // the page reloads: the queued write is thrown away, the server never got it
    const K2 = makeWorld(S); K2.ls.ha_nbt_outbox = kept;
    ok(strokesAt(S, 1).length === 0, "the server never got the two strokes");
    K2.nbtObReplay(); await tick(); await tick();
    ok(strokesAt(S, 1).length === 2 && !K2.ls.ha_nbt_outbox, "back online after the reload: both strokes are sent from the tablet's outbox, and it empties");
    const n0 = S.writes.length; K2.nbtObReplay(); await tick();
    ok(S.writes.length === n0, "nothing left → nothing sent");

    // a page never opened before, opened offline: the kid writes; the saved writing arrives later and nothing is lost
    console.log("a page opened offline");
    S = makeServer(); S.put("notebookWork/kidA/week1/2", { v: 1, s: [{ c: "#1d4ed8", w: 0.004, p: [[0.1, 0.1], [0.2, 0.2]] }], ts: 1 });
    K = makeWorld(S); await K.open(1); S.online = false;
    const ld = K.nbtGo(1); K.draw(A);
    ok(K.v.page === 2 && K.v.strokes.length === 1, "page 2 opens and takes writing before its saved writing has loaded");
    K.nbtSave(true);
    S.goOnline(); await ld; await tick(); await tick();
    ok(K.v.strokes.length === 2, "when it loads, the saved stroke and the new one are both on the page");
    ok(strokesAt(S, 2).length === 2, "and both are on the server — the old one was not overwritten");

    // ── bug 3: two devices on one page ──
    console.log("two devices on one page");
    S = makeServer();
    K = makeWorld(S); const M = makeWorld(S, { mom: true });
    await K.open(1); await M.open(1);
    K.draw(A); K.draw(B); await K.nbtSave(true);
    M.draw(C); await M.nbtSave(true);   // Mom's device never loaded the kid's two strokes
    let on = strokesAt(S, 1);
    ok(on.length === 3 && on.filter(s => s.c === "#dc2626").length === 1, "Mom's red mark and the child's two strokes are all kept (was: last save wins)");
    K.nbtUndo(); await K.nbtSave(true);
    on = strokesAt(S, 1);
    ok(on.length === 2 && on.some(s => s.c === "#dc2626"), "the child's Undo takes only their own last stroke off — Mom's mark stays");
    M.nbtClear(); await M.nbtSave(true);
    on = strokesAt(S, 1);
    ok(on.length === 1 && on[0].c !== "#dc2626", "Mom's Clear takes off what her screen showed — the child's stroke she hadn't seen stays");
    const last = S.writes[S.writes.length - 1];
    ok(last[0] === "update" && Object.keys(last[2]).every(k => k === "ts" || /^s\/k[0-9a-z]+$/.test(k)), "every save names single strokes (s/<id>) and ts — never the whole page");
    ok(!K.ls.ha_nbt_outbox && !M.ls.ha_nbt_outbox, "every save landed → both tablets' outboxes are empty");

    // ── pages saved before this change (s = a list) ──
    console.log("pages saved before");
    S = makeServer(); S.put("notebookWork/kidA/week1/1", { v: 1, s: [{ c: "#1d4ed8", w: 0.004, p: [[0.1, 0.1], [0.12, 0.12]] }, { c: "#1d4ed8", w: 0.004, p: [[0.5, 0.5], [0.52, 0.52]] }], ts: 1 });
    K = makeWorld(S); await K.open(1);
    ok(K.v.strokes.length === 2 && Object.keys(K.v.strokes[0]).sort().join() === "c,p,w", "an old page loads both strokes, each still {c,w,p}");
    K.nbtEraseAt([0.5, 0.5]); S.writes.length = 0; await K.nbtSave(true);
    ok(S.writes.length === 1 && JSON.stringify(Object.keys(S.writes[0][2]).sort()) === JSON.stringify(["s/1", "ts"]) && S.writes[0][2]["s/1"] === null, "erasing on an old page removes just that stroke (s/1)");
    ok(strokesAt(S, 1).length === 1, "the other old stroke stays");
    S.writes.length = 0; await K.nbtSave(true);
    ok(S.writes.length === 0, "nothing changed → nothing written");

    // ── dry run ──
    S = makeServer(); const D = makeWorld(S, { dry: true }); await D.open(1); D.draw(A); await D.nbtSave(true);
    ok(S.writes.length === 0 && !D.ls.ha_nbt_outbox && D.v.dirty === false, "?dryrun=1: nothing written, nothing kept");
  } catch (e) { ok(false, "crashed: " + (e && e.stack || e)); }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

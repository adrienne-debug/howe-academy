/*
 * LWLAND — the lists never say "not done" before this page has heard the ticks (Andrew's reports 2026-12-20 and 2026-12-22, a
 * break week: "the schedule is blinking that they haven't done their morning checklist, which they have. They did it on the
 * console … It should not be blinking until it has checked").
 *
 * The live case (seen 12-20 in a dry-run tab): a freshly loaded page attached its check-mark listener to the board's week (last
 * school week) because the plan was not in yet; a moment later the lists asked for the break week's own list week, found no
 * ticks, and blinked "Morning not done" for 60.8 s until the once-a-minute check moved the listener.
 *
 * Proved here with the REAL lwAttachSl / lwCheck (LISTWK), the REAL renderAllSoon (RENDERSOON), the REAL slDotHTML and the REAL
 * LWLAND block, on a fake database, fake timers and a fake clock:
 *   A  where it lives; reads only; the wrapped functions' own source is untouched
 *   B  replay of the page load in a break week: the listener moves on the first combined redraw after the plan lands
 *      (not a minute later), one redraw paints it, and no extra read is made
 *   C  no alarm before the server answers: the Morning circle doesn't blink and the "still unchecked" line is cleared;
 *      after the answer both work exactly as before (a kid who really isn't done still blinks)
 *   D  a school week: nothing moves, one redraw per burst as before, the alarm works once heard
 *   E  offline (the server never answers): no alarm; no database at all (a local copy): as before
 *   F  the take-out fixture gives back the parent commit's index.html byte for byte, and is in the control chain
 *   run: node test_lw_land.js
 */
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const RAW = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const SRC = require("./test_src.js")(path.join(__dirname, "index.html"));
const LWO = require("./test_fixtures/lw_land_out.js"), CHAIN = require("./test_fixtures/control_chain.js");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ✓ " + n); } else { fail++; console.log("  ✗ " + n + (x !== undefined ? "  → " + JSON.stringify(x) : "")); } };
const slice = (a, b) => { const i = SRC.indexOf(a), j = SRC.indexOf(b, i); return (i < 0 || j < 0) ? "" : SRC.slice(i, j + b.length); };
const fnSrc = name => { const i = SRC.indexOf("\nfunction " + name + "("); if (i < 0) return ""; const j = SRC.indexOf("\n}\n", i); return SRC.slice(i + 1, j + 2); };
const BLK = slice("// LWLAND_START", "// LWLAND_END");
const SOON = slice("// RENDERSOON_START", "// RENDERSOON_END") || (fnSrc("renderAllSoon") + "\n" + (SRC.match(/\nfunction renderAllSoonDrop\(\)\{[^\n]*\n/) || [""])[0]);
const soonCode = SOON.indexOf("const RENDER_SOON_MS") >= 0 ? SOON : ((SRC.match(/\nconst RENDER_SOON_MS=\d+;\nvar _rsT=null;[^\n]*\n/) || [""])[0] + SOON);
const ATTACH = fnSrc("lwAttachSl"), CHECK = fnSrc("lwCheck"), DOT = fnSrc("slDotHTML");

console.log("A  where it lives");
ok("LWLAND block present, with his words and both dates", !!BLK && /2026-12-20/.test(BLK) && /2026-12-22/.test(BLK) && /should not be blinking until it has checked/.test(BLK));
ok("…right after the list week's own block (LISTWK), whose listener it follows", SRC.indexOf("LISTWK_END\n// LWLAND_START") > 0);
ok("…and every function it wraps is a plain declaration (hoisted, so it exists when the block runs)", ["lwAttachSl", "renderAllSoon", "slDotHTML", "renderSkylight", "lwCheck"].every(f => SRC.indexOf("\nfunction " + f + "(") > 0));
ok("reads only: no write, no storage in the block", !/\.set\(|\.update\(|\.remove\(|\.push\(|\.transaction\(|HA_LS|localStorage|sv\(/.test(BLK));
ok("the real pieces were found (lwAttachSl, lwCheck, renderAllSoon, slDotHTML)", !!ATTACH && !!CHECK && /function renderAllSoon\(\)/.test(soonCode) && !!DOT);
ok("no 🔀 in the block", BLK.indexOf("\u{1F500}") < 0);

// ── the world: a fake database whose answers the test delivers by hand ──
function mk(opts) {
  opts = opts || {};
  const timers = []; let tid = 0; const paints = [];
  const st = (fn, ms) => { const t = { id: ++tid, fn, ms, live: true }; timers.push(t); return t.id; };
  const ct = id => { timers.forEach(t => { if (t.id === id) t.live = false; }); };
  const refs = [];
  const db = opts.noDb ? null : {
    ref: p => { const r = { path: p, ons: [], onces: [], offed: false, on(ev, f) { this.ons.push(f); if (opts.syncFire && opts.syncFire[p]) f({ val: () => opts.syncFire[p] }); }, once(ev, f) { this.onces.push(f); }, off() { this.offed = true; } }; refs.push(r); return r; }
  };
  const ref00 = db && db.ref;
  const alertEl = { className: "", textContent: "" };
  const doc = { getElementById: id => id === "sl-alert" ? alertEl : null };
  const W = { gap: null, plan: !!opts.planOn, hdHeard: false };              // gap = the break week's token once the plan is in
  const code = [
    "let slState={}, isUploading=false, fbWeekRefs=[], WK='week36', _bwkMemo={stale:true}, _hdHeard=false;",
    "let hhLive={routines:" + (opts.listsIn === false ? "null" : "{}") + ",morningRoutine:{}};",
    "const SL_KCOL={ellis:'#123456'};",
    "function listWk(w){ return _W.gap||w||WK; } function activeWk(){ return listWk(WK); }",
    "function ld(k){ return _ls[k]||null; } function sv(k,v){ _ls[k]=v; }",
    "function hdOn(){ return _W.plan; }",
    "function renderAll(){ renderAllSoonDrop(); _paints.push(activeWk()+'|'+_lwAt); }",
    "function renderSkylight(){ const el=document.getElementById('sl-alert'); el.className=_sky.cls; el.textContent=_sky.txt; return 'drawn'; }",
    "let _lwRef=null, _lwAt=null;", ATTACH, CHECK, soonCode, DOT, BLK,
    "return { attach:w=>lwAttachSl(w), soon:()=>renderAllSoon(), check:()=>lwCheck(), heard:()=>lwHeardNow(), dot:(d,p)=>slDotHTML('ellis',{done:d,ts:'9:00 AM'},p,false), sky:()=>renderSkylight(),",
    "  at:()=>_lwAt, st:()=>slState, up:v=>{ isUploading=v; }, memo:()=>_bwkMemo, setHd:v=>{ _hdHeard=v; }, setLists:v=>{ hhLive.routines=v; } };"
  ].join("\n");
  const sky = { cls: "morning", txt: "10:30 AM check" }, ls = opts.ls || {};
  const api = new Function("db", "setTimeout", "clearTimeout", "document", "_W", "_paints", "_sky", "_ls", code)(db, st, ct, doc, W, paints, sky, ls);
  const flush = () => { let n = 0; for (let k = 0; k < 50; k++) { const t = timers.find(x => x.live); if (!t) break; t.live = false; t.fn(); n++; } return n; };
  const answer = (p, v) => { refs.filter(r => r.path === p && !r.offed).forEach(r => { r.ons.forEach(f => f({ val: () => v })); const o = r.onces; r.onces = []; o.forEach(f => f({ val: () => v })); }); };
  return { api, W, paints, refs, alertEl, sky, flush, answer, up: v => api.up(v), own: () => db.ref === ref00, live: () => timers.filter(t => t.live).length };
}
const TICKS = { gap20261221_tuesday_ellis_mstep0: { done: true, ts: "8:06 AM Dec 22" } };

console.log("B  replay: a page load in a break week");
{ const h = mk();
  h.api.attach("week36");                                   // attachWeekListeners: the plan isn't in yet → the board's week
  ok("at load the listener is on the board's week (the code before, unchanged)", h.api.at() === "week36" && h.refs.length === 1 && h.refs[0].path === "week36/sl");
  ok("…one listener, no extra read (no once) on the check marks", h.refs[0].onces.length === 0 && h.refs[0].ons.length === 1);
  h.answer("week36/sl", { week36_tuesday_ellis_mstep0: { done: true, ts: "last week" } }); h.flush(); h.paints.length = 0;
  h.W.gap = "gap20261221";                                  // the plan and calendar land: this is a break week
  ok("the lists now ask for the break week, the listener is still on last school week — the live fault", h.api.heard() === false && h.api.at() === "week36");
  h.api.soon(); h.api.soon(); h.api.soon();                 // the feeds that brought the plan call renderAllSoon
  ok("nothing moves before the short wait", h.api.at() === "week36" && h.live() === 1);
  h.flush();
  ok("the first combined redraw moves the listener to the break week — no minute's wait", h.api.at() === "gap20261221", h.api.at());
  ok("…the old listener is off, the new one is on the break week's check marks", h.refs[0].offed === true && h.refs.filter(r => !r.offed).map(r => r.path).join() === "gap20261221/sl");
  ok("…with a fresh answer, not a remembered one", h.api.memo() === null);
  ok("…and ONE redraw painted it", h.paints.length === 1 && h.paints[0] === "gap20261221|gap20261221", h.paints);
  ok("not heard yet: the server hasn't answered for the break week", h.api.heard() === false);
  h.answer("gap20261221/sl", TICKS);
  ok("the ticks arrive → the lists hold them and the page has heard", h.api.heard() === true && !!h.api.st().gap20261221_tuesday_ellis_mstep0);
  ok("…and a redraw is waiting to show them", h.live() === 1);
  h.flush();
  h.answer("week36/sl", { late: 1 });
  ok("a late answer from the old week changes nothing", h.api.at() === "gap20261221" && h.api.heard() === true && !h.api.st().late);
}
{ const h = mk(); h.api.attach("week36"); h.W.gap = "gap20261221"; h.api.soon(); h.flush();
  h.refs[0].ons.forEach(f => f({ val: () => ({}) }));
  ok("the old week's own answer, arriving after the move, never counts as heard", h.api.heard() === false);
  ok("the database's own ref() is put back after every attach", h.own() === true);
  ok("across the whole replay: no once() on any path", h.refs.every(r => r.onces.length === 0));
}
{ const h = mk({ syncFire: { "week36/sl": {} } }); h.api.attach("week36");
  ok("an answer that arrives while the listener is being attached still counts", h.api.heard() === true);
}
{ const h = mk(); h.api.attach("week36"); h.up(true); h.answer("week36/sl", {});
  ok("an answer the app skips (a week being built) does not count as heard", h.api.heard() === false);
  h.up(false); h.answer("week36/sl", {});
  ok("…the next one does", h.api.heard() === true);
}

console.log("C  no alarm before the server answers");
{ const h = mk(); h.api.attach("week36"); h.W.gap = "gap20261221";
  ok("wrong week still attached: the Morning circle does not blink", !/alert/.test(h.api.dot(false, true)), h.api.dot(false, true));
  h.api.sky();
  ok("…and the \"still unchecked\" line is cleared", h.alertEl.className === "" && h.alertEl.textContent === "");
  h.api.soon(); h.flush();
  ok("right week attached, no answer yet: still no blink, no line", !/alert/.test(h.api.dot(false, true)) && (h.api.sky(), h.alertEl.textContent === ""));
  h.answer("gap20261221/sl", TICKS);
  ok("heard: a kid who really isn't done blinks, as before", /class="sl-dot alert"/.test(h.api.dot(false, true)), h.api.dot(false, true));
  ok("heard: a done circle is a done circle", /class="sl-dot done"/.test(h.api.dot(true, true)));
  ok("heard: no blink when the Schedule didn't ask for one", !/alert/.test(h.api.dot(false, false)));
  h.api.sky();
  ok("heard: the \"still unchecked\" line shows as the Schedule drew it", h.alertEl.className === "morning" && h.alertEl.textContent === "10:30 AM check");
  ok("the Schedule's own drawing still returns what it returned", h.api.sky() === "drawn");
}
{ const h = mk({ planOn: true }); h.api.attach("week36"); h.answer("week36/sl", {});
  ok("house plan on, its ticks not in yet: no alarm", h.api.heard() === false && !/alert/.test(h.api.dot(false, true)));
  h.api.setHd(true);
  ok("…the plan's ticks land: the alarm works", h.api.heard() === true && /alert/.test(h.api.dot(false, true)));
}
{ const h = mk({ listsIn: false }); h.api.attach("week36"); h.answer("week36/sl", {});
  ok("the lists themselves not loaded yet: no alarm", h.api.heard() === false);
  h.api.setLists({});
  ok("…loaded: the alarm works", h.api.heard() === true);
}

console.log("D  a school week");
{ const h = mk(); h.api.attach("week36");
  ok("before the answer: no alarm", h.api.heard() === false && !/alert/.test(h.api.dot(false, true)));
  h.answer("week36/sl", {}); h.flush(); h.paints.length = 0;
  ok("after the answer: the alarm works", h.api.heard() === true && /alert/.test(h.api.dot(false, true)));
  for (let i = 0; i < 40; i++) h.api.soon();
  ok("40 feeds → one waiting redraw", h.live() === 1 && h.paints.length === 0);
  h.flush();
  ok("…one paint, the listener where it was, nothing new attached", h.paints.length === 1 && h.api.at() === "week36" && h.refs.length === 1 && h.refs[0].offed === false, h.paints);
  h.api.soon(); h.flush();
  ok("…and the next burst paints once more", h.paints.length === 2);
}

console.log("E  offline, and no database");
{ const h = mk({ ls: { gap20261221_sl: {} } }); h.api.attach("week36"); h.W.gap = "gap20261221"; h.api.soon(); h.flush();
  ok("offline (the server never answers): no blink, no line — the page can't tell", !/alert/.test(h.api.dot(false, true)) && (h.api.sky(), h.alertEl.textContent === ""));
}
{ const h = mk({ noDb: true }); h.api.attach("week36");
  ok("no database at all (a local copy): the alarm as before", h.api.heard() === true && /alert/.test(h.api.dot(false, true)));
  h.api.soon(); h.flush();
  ok("…and a redraw still paints once", h.paints.length === 1);
}

console.log("F  the take-out fixture");
ok("lw_land_out.js takes the whole feature out", LWO.out(RAW).indexOf("LWLAND") < 0 && LWO.out(RAW).length < RAW.length);
ok("…and is a no-op on a tree without it", LWO.out(LWO.out(RAW)) === LWO.out(RAW));
ok("…and is in the control chain", CHAIN.files().indexOf("lw_land_out.js") >= 0 && LWO.controlChain === "2026-12-22");
{ let parent = null;
  for (const rev of ["HEAD", "HEAD~1"]) { if (parent) break; try { const x = cp.execSync("git show " + rev + ":index.html", { cwd: __dirname, maxBuffer: 256 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString(); if (x.indexOf("LWLAND_START") < 0) parent = x; } catch (e) { } }
  if (parent) ok("lw_land_out.js gives back the parent commit's index.html byte for byte", LWO.out(RAW) === parent);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

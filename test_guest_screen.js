/*
 * test_guest_screen.js — 🧸 GUESTSCREEN: a guest screen for visiting kids (another family's mom 2026-12-03: "A guest screen with only
 * Draw and a few games, nothing of ours"; go 2026-12-04). index.html: the <head> check, the GUESTSCREEN block (guestGo, guestBtnHTML),
 * the Screens & links row, the Mom's Day line and the boot-block branch; guest.js (lazy): everything else.
 * Checks:
 *   · the pieces: the <head> check decides guest mode from ?kiosk=guest or this site's stored mark (and only this site's), guest.js's
 *     key is the same key, guest.js is a lazy file (HA_LAZY_FILES, sw.js offline copy, its ready flag), writes nothing to the database
 *   · a guest device: the WHOLE app script runs (test_fixtures/demo_week_sandbox.js) on a MADE-UP family with names, a sitter, Mastery
 *     cards, stars and a message — the device opens no listener, writes nothing, never has a db; it shows ONLY 🎨 Draw + 🧠 Memory flip,
 *     🎱 Bingo, 🏁 Number Race (each played), and not one of the family's words is anywhere on its page (a normal device on the same data
 *     shows them — the probe works); every repaint the app asks for draws the guest screen
 *   · Draw for a guest: no 💾 Save, no 🖼 My Art, nothing stored, ⬅️ asks before a picture is left
 *   · leaving needs the Mom PIN / Admin code (kitPinGate) — a wrong code or Dad's code alone keeps it; Mom mode on beforehand still asks;
 *     a reload keeps guest mode until Mom leaves; Mom's 🧸 button and the ?kiosk=guest row
 *   · every other device is the app before: THIS tree with GUESTSCREEN taken out (the block removed, each tagged line undone from a
 *     literal before/after pair found exactly once) — the same writes, listeners and screens
 * No real family's names or data. run: node test_guest_screen.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const S = require(path.join(__dirname, "test_fixtures", "demo_week_sandbox.js"));
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 500) + ")" : "")); } };
const DIR = __dirname;
const RAW = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const GJS = fs.readFileSync(path.join(DIR, "guest.js"), "utf8");
const GAMES = fs.readFileSync(path.join(DIR, "games.js"), "utf8");
const DRAW = fs.readFileSync(path.join(DIR, "draw.js"), "utf8");
const SW = fs.readFileSync(path.join(DIR, "sw.js"), "utf8");
const FX = JSON.parse(fs.readFileSync(path.join(DIR, "test_fixtures", "living_demo_family.json"), "utf8"));
const count = (s, x) => s.split(x).length - 1;
function makeStorage() { const m = new Map(); return { getItem(k) { return m.has(String(k)) ? m.get(String(k)) : null; }, setItem(k, v) { m.set(String(k), String(v)); }, removeItem(k) { m.delete(String(k)); }, clear() { m.clear(); }, key(i) { return Array.from(m.keys())[i] || null; }, get length() { return m.size; }, _map: m }; }

// ── the control: THIS tree with GUESTSCREEN taken out ──────────────────────────────────────────────────────────────────────────
const HEAD_LINE = '<script>/*GUESTSCREEN*/try{var g="ha_guest"+location.pathname.replace(/index\\.html$/,"");if(/[?&]kiosk=guest(&|$)/.test(location.search))localStorage.setItem(g,"1");if(localStorage.getItem(g)){window.HA_GUEST=g;document.write("<style id=ha-guest-css>body>:not(#ha-guest){display:none!important}<\\/style>")}}catch(e){}</script>\n';
const PAIRS = [   // [before, after] — each "after" must be in this tree exactly once
  ['<link rel="preconnect" href="https://fonts.googleapis.com"/>\n', HEAD_LINE + '<link rel="preconnect" href="https://fonts.googleapis.com"/>\n'],
  ['  ["\\u{1F9D2}","Kids\' Corner","kiosk=corner","Only the Corner — pick your name, your calendar, add your own things"],\n',
   '  ["\\u{1F9D2}","Kids\' Corner","kiosk=corner","Only the Corner — pick your name, your calendar, add your own things"],\n  ["\\u{1F9F8}","Guest screen","kiosk=guest","Only Draw and a few games"],   // 🧸 GUESTSCREEN\n'],
  ['  if(_opm) h+=openPmAllHTML();\n', '  if(_opm) h+=openPmAllHTML();\n  if(bank&&dadCtl===undefined&&typeof guestBtnHTML==="function") h+=guestBtnHTML();   // 🧸 GUESTSCREEN\n'],
  ['haLazyBoot();   // 🪶 LAZYSPLIT', 'if(window.HA_GUEST) guestGo("guestStart"); else {   // 🧸 GUESTSCREEN\nhaLazyBoot();   // 🪶 LAZYSPLIT'],
  ['document.addEventListener("pointerdown",bbAudioUnlock,true);   // 🔔 a tap unlocks sound on this device\n</script>',
   'document.addEventListener("pointerdown",bbAudioUnlock,true);   // 🔔 a tap unlocks sound on this device\n}   // 🧸 GUESTSCREEN\n</script>'],
];
const bA = RAW.indexOf("// GUESTSCREEN_START"), bB = RAW.indexOf("// GUESTSCREEN_END");
const BLOCK = (bA > 0 && bB > bA) ? RAW.slice(bA, RAW.indexOf("\n", bB) + 1) : "";
let CONTROL = RAW, pairsOk = true;
if (BLOCK) CONTROL = CONTROL.replace(BLOCK, ""); else pairsOk = false;
for (const [before, after] of PAIRS) { if (count(CONTROL, after) !== 1) { pairsOk = false; continue; } CONTROL = CONTROL.replace(after, () => before); }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "guest_ctl_"));
fs.writeFileSync(path.join(TMP, "index.html"), CONTROL);
const CTL = path.join(TMP, "index.html"), THIS = path.join(DIR, "index.html");

console.log("\n── the pieces ──");
ok("GUESTSCREEN block present once in index.html, once in guest.js", count(RAW, "// GUESTSCREEN_START") === 1 && count(RAW, "// GUESTSCREEN_END") === 1 && count(GJS, "// GUESTSCREEN_START") === 1 && count(GJS, "// GUESTSCREEN_END") === 1);
ok("the control is built: the block removed, every tagged line undone from its literal pair (each found exactly once)", pairsOk);
ok("the control really lacks the feature (no GUESTSCREEN, HA_GUEST, kiosk=guest, guestGo, guestBtnHTML) and is shorter",
  !/GUESTSCREEN|HA_GUEST|kiosk=guest|guestGo|guestBtnHTML|ha_guest/.test(CONTROL) && CONTROL.length < RAW.length);
const GROW = Buffer.byteLength(RAW) - Buffer.byteLength(CONTROL);
console.log("  (index.html grows " + GROW + " bytes; guest.js " + Buffer.byteLength(GJS) + " bytes)");
ok("index.html grows a little (the bulk is in guest.js)", GROW > 0 && GROW < 1200, GROW);
ok("guest.js is a lazy file: registered by the block, kept offline by sw.js, sets _haLazy_guest last",
  /HA_LAZY_FILES\.guest="guest\.js";/.test(BLOCK) && (m => !!m && eval(m[1]).test("/fam/guest.js") && !eval(m[1]).test("/fam/xguest.js"))(/const lazyM = req\.method === 'GET' && (\/[^\n]*?\/)\.exec\(/.exec(SW)) && GJS.endsWith('if(typeof window!=="undefined") window._haLazy_guest=true;   // haLazyReady("guest")\n'));
try { new vm.Script(GJS); ok("guest.js parses", true); } catch (e) { ok("guest.js parses", false, e.message); }
{ const mainNames = new Set([...CONTROL.matchAll(/^(?:async\s+)?function\s+([\w$]+)|^(?:const|let|var)\s+([\w$]+)/gm)].map(m => m[1] || m[2]));
  const mine = [...GJS.matchAll(/^(?:async\s+)?function\s+([\w$]+)|^(?:const|let|var)\s+([\w$]+)/gm)].map(m => m[1] || m[2]);
  ok("guest.js declares no top-level name the page already has", mine.length > 5 && mine.every(n => !mainNames.has(n)), mine.filter(n => mainNames.has(n))); }
ok("guest.js writes nothing to the database (no db.ref, no firebase) and touches storage only for its own mark",
  !/db\.ref|firebase|HA_LS\.setItem/.test(GJS) && (GJS.match(/localStorage\.(setItem|removeItem)\(/g) || []).length === 2 && /localStorage\.setItem\(guestKey\(\),"1"\)/.test(GJS));
{ const famCfg = fs.readFileSync(path.join(DIR, "family-config.js"), "utf8");
  const names = [...famCfg.matchAll(/name:\s*"([^"]+)"/g)].map(m => m[1]).concat([...famCfg.matchAll(/(?:sitterName|familyName):\s*"([^"]+)"/g)].map(m => m[1]));
  ok("no name from this site's family-config.js anywhere in guest.js or the block (read from the file, never typed here)", names.length > 2 && names.every(n => GJS.indexOf(n) < 0 && BLOCK.indexOf(n) < 0 && HEAD_LINE.indexOf(n) < 0), names.length); }

// the <head> check, run on its own
function headRun(o) {
  const store = o.store || makeStorage(), written = [];
  const ctx = { location: { search: o.search || "", pathname: o.path || "/fam/" }, localStorage: store, window: {}, document: { write: h => written.push(h) } };
  vm.createContext(ctx);
  vm.runInContext(HEAD_LINE.replace(/^<script>|<\/script>\n$/g, ""), ctx);
  return { guest: ctx.window.HA_GUEST || null, store, written };
}
{ let h = headRun({});
  ok("<head>: a plain open is not a guest device (nothing stored, nothing hidden)", h.guest === null && h.store.length === 0 && h.written.length === 0);
  h = headRun({ search: "?kiosk=guest" });
  ok("<head>: ?kiosk=guest → a guest device, the mark stored under this site's path, the page hidden while it loads", h.guest === "ha_guest/fam/" && h.store.getItem("ha_guest/fam/") === "1" && /body>:not\(#ha-guest\)\{display:none!important\}/.test(h.written[0] || ""));
  const again = headRun({ store: h.store, search: "" });
  ok("<head>: a reload with the plain address stays a guest device (the stored mark)", again.guest === "ha_guest/fam/");
  ok("<head>: …and /index.html is the same site", headRun({ store: h.store, path: "/fam/index.html" }).guest === "ha_guest/fam/");
  ok("<head>: another family's site on the same device is not a guest device", headRun({ store: h.store, path: "/otherfam/" }).guest === null);
  ok("<head>: ?kiosk=guests / ?kiosk=general are not guest links", headRun({ search: "?kiosk=guests" }).guest === null && headRun({ search: "?kiosk=general" }).guest === null);
  ok("<head>: ?_h=x&kiosk=guest (the cache-bust's param first) is", headRun({ search: "?_h=x&kiosk=guest" }).guest === "ha_guest/fam/"); }
{ const c = { location: { pathname: "/fam/index.html" } }; vm.createContext(c); vm.runInContext(GJS.slice(GJS.indexOf("function guestKey"), GJS.indexOf("\n", GJS.indexOf("function guestKey"))) + "\nthis.k=guestKey();", c);
  ok("guest.js's guestKey() is the <head> check's key", c.k === "ha_guest/fam/"); }

// ── the worlds ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// A MADE-UP family with words a probe can find: names, a sitter, a family name, a Mastery card, stars, a message.
const FAM = JSON.parse(JSON.stringify(FX.family));
FAM.familyName = "Quillfeather Family"; FAM.sitterName = "Persephone"; FAM.roster[0].name = "Wilhelmina"; FAM.roster[1].name = "Bartholomew"; FAM.roster[2].name = "Cordelia";
const PROBE = ["Wilhelmina", "Bartholomew", "Cordelia", "Persephone", "Quillfeather", "Zanzibar", "Marzipan picnic", "Kid D", "kid_a", "kid_b"];
function tree() {
  const t = JSON.parse(JSON.stringify(FX.db));
  t.mastery = { kid_a: [{ id: "m1", prompt: "Zanzibar", subject: "Places", status: "active" }, { id: "m2", prompt: "Dog", subject: "Pets", status: "active" }] };
  t.bank = { kid_a: { b1: { pts: 40, note: "Marzipan picnic", ts: 1 } } };
  t.messages = { x1: { from: "kid_a", to: "mom", text: "Marzipan picnic", ts: 1 } };
  return t;
}
function recDom() {   // the sandbox's fake DOM, remembering every element the page touched (the probe reads them all)
  const dom = S.makeDom(), seen = new Set([dom.body]), g = dom.getElementById, c = dom.createElement;
  dom.getElementById = id => { const e = g.call(dom, id); seen.add(e); return e; };
  dom.createElement = t => { const e = c.call(dom, t); seen.add(e); return e; };
  dom.body.childList = []; dom.body.appendChild = ch => { if (ch) { ch.parentNode = dom.body; dom.body.childList.push(ch); } return ch; };
  dom.body.removeChild = ch => { dom.body.childList = dom.body.childList.filter(x => x !== ch); return ch; };
  Object.defineProperty(dom.body, "firstChild", { get: () => dom.body.childList[0] || null });
  dom._seen = seen; return dom;
}
// what is on screen: everything in <body> (guestStart removed the page's own frame) and the tab's title
const pageText = dom => dom.body.childList.map(e => String(e.innerHTML || "") + " " + String(e.textContent || "") + " " + String(e.value || "")).join("\n") + " " + dom.title;
// what a normal device painted (its page's elements are not in the fake <body>): every element it touched
const touchedText = dom => [...dom._seen].map(e => String(e.innerHTML || "") + " " + String(e.textContent || "")).join("\n") + " " + dom.title;
function world(index) {
  const clock = S.makeClock(new Date(2026, 11, 26, 10, 0, 30).getTime()); clock.boot = clock.now;   // Sat Dec 26: the full house
  const sched = S.makeScheduler(clock), db = S.makeDb(tree(), clock, sched);
  return { clock, sched, db, index,
    boot(dev, o) { o = o || {}; let seed = 7; for (const ch of dev) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const store = o.store || makeStorage(); store.setItem("demo_fam:ha_dev_id", dev);
      const replaced = [], reloads = [];
      const loc = { search: o.search || "", hostname: "demo.local", pathname: "/demo/", protocol: "https:", href: "https://demo.local/demo/" + (o.search || ""), origin: "https://demo.local", hash: "",
        reload() { reloads.push(1); }, assign() {}, replace(u) { replaced.push(u); } };
      const dom = recDom();
      const g = { Math: M, __HARNESS_NO_RENDER: false, document: dom, localStorage: store, location: loc, confirm: () => o.confirm !== false, alert() {} };
      if (o.guest) g.HA_GUEST = "ha_guest/demo/";
      const d = S.bootDevice({ name: dev, dev, db, clock, sched, family: FAM, indexPath: index, globals: g });
      d.dom = dom; d.store = store; d.replaced = replaced; d.reloads = reloads;
      if (o.mom) d.momOn(); else d.run("try{ haMomOff(); }catch(e){}");
      return d; },
    flush(ms) { return sched.run(clock.now + (ms == null ? 5000 : ms)); },
    writes(dev) { return db.log.filter(l => l.dev === dev).map(l => l.op + " " + l.path); },
    listens(dev) { return db.listeners.filter(l => l.dev === dev).map(l => l.path).sort(); } };
}
const load = (d, src, name) => vm.runInContext(src, d.ctx, { filename: name });
const root = d => d.run("(document.getElementById('ha-guest')||{}).innerHTML||''");
const onclicks = h => [...h.matchAll(/onclick="([^"(]+)\(/g)].map(m => m[1]);

(async () => {
  console.log("\n── a guest device (the whole app script, a made-up family) ──");
  const W = world(THIS);
  const G = W.boot("devG", { guest: true, mom: true, store: (() => { const s = makeStorage(); s.setItem("demo_fam:ha_mom_on", "1"); return s; })() });
  await W.flush(20000);
  ok("it starts nothing of the family app: no db, no listener, no write, no sign-in", G.run("db===null") && W.listens("devG").length === 0 && W.writes("devG").length === 0 && G.run("typeof fbAuthUser==='undefined'||!fbAuthUser"));
  ok("…and asks for one file only: guest.js", G.run("JSON.stringify(Object.keys(_haLazyP))") === '["guest"]');
  load(G, GJS, "guest.js");
  ok("guestStart() draws the guest screen", G.run("guestStart()") === true && root(G).length > 100);
  ok("the page's own frame is gone (header, tabs, Mom's Day button …): only the guest screen is in <body>", G.run("document.body.childList.length===1&&document.body.childList[0].id==='ha-guest'"));
  ok("Mom mode was on on this device → guest mode switched it off (the 🔒 door will ask)", G.run("!momHere()") && G.store.getItem("demo_fam:ha_mom_on") === "0");
  ok("the tab says Guest screen", G.run("document.title") === "\u{1F9F8} Guest screen");
  const home = root(G);
  ok("home: exactly 🎨 Draw, 🧠 Memory flip, 🎱 Bingo, 🏁 Number Race, plus the 🔒 for Mom", (home.match(/class="hg-tile"/g) || []).length === 4 && /🎨<\/span>Draw/.test(home) && /🧠<\/span>Memory flip/.test(home) && /🎱<\/span>Bingo/.test(home) && /🏁<\/span>Number Race/.test(home) && /🔒/.test(home));
  ok("…and nothing on it leads anywhere else (only guestOpen / guestLeave)", onclicks(home).every(f => f === "guestOpen" || f === "guestLeave"), onclicks(home));
  ok("every repaint the app asks for draws the guest screen (renderAll, renderAllSoon, _mastRe)", G.run("renderAll===guestPaint&&renderAllSoon===guestPaint&&_mastRe===guestPaint"));
  G.run("tab='kids'; kcKid='kid_a'; renderAll(); 1");
  ok("…so even a stray renderAll() for Kids' Corner paints the guest home, never #content", root(G) === home && !/Wilhelmina/.test(G.run("document.getElementById('content').innerHTML")));

  // the games
  load(G, GAMES, "games.js");
  G.run("guestOpen('memory')"); await W.flush(100);
  ok("🧠 Memory flip opens on the built-in decks (Animals …), Same pair", /mastMatchStart\('Animals'\)/.test(root(G)) && G.run("matchStyle==='memory'&&matchPairMode==='same'&&mastView==='match'"));
  G.run("mastMatchStart('Animals')"); await W.flush(100);
  { const n = G.run("matchState.tiles.length"), emo = JSON.parse(G.run("JSON.stringify(Object.values(MAST_ANIMAL_EMOJI))"));
    ok("…a face-down board of " + n + " cards, pairs of the app's own animal pictures; no \"say it first\" step", n >= 8 && G.run("matchState.tiles.every(t=>/^g_Animals_/.test(t.pid))") && G.run("matchState.tiles").every(t => emo.some(e => t.html.indexOf(e) >= 0)) && G.run("matchState.then") === "none");
    for (let guard = 0; guard < 60 && !G.run("matchState.tiles.every(t=>t.matched)"); guard++) {   // play it out: flip a pair the app knows matches
      G.run("(function(){ const st=matchState; if(st.lock) return; const t=st.tiles; const i=t.findIndex(x=>!x.matched&&!x.up); if(i<0) return; const j=t.findIndex((x,k)=>k!==i&&!x.matched&&x.pid===t[i].pid); mastMatchTap(i); mastMatchTap(j); })()");
      await W.flush(2000); }
    ok("…played to the end, every pair found", G.run("matchState.tiles.every(t=>t.matched)")); }
  G.run("guestOpen('bingo')"); await W.flush(100);
  ok("🎱 Bingo opens on the built-in decks", /bingoStart\('Animals'\)/.test(root(G)) && G.run("mastView==='bingo'"));
  G.run("bingoStart('Animals')"); await W.flush(100);
  for (let guard = 0; guard < 80 && G.run("bingoState&&bingoState.phase==='play'"); guard++) {   // tap the picture the app called
    G.run("(function(){ const st=bingoState; if(st.lock) return; const t=st.turns[st.i]; if(t) bingoTap(st.board.indexOf(t.pid)); })()"); await W.flush(2000); }
  ok("…a board of the app's own pictures, played to a full board", G.run("!!bingoState&&bingoState.phase!=='play'&&bingoState.bingo===true"));
  G.run("guestOpen('race')"); await W.flush(100);
  ok("🏁 Number Race opens: race to 20 / 50 / 100, me vs the computer or two players", /racePick\(20\)/.test(root(G)) && /raceStart\('cpu'\)/.test(root(G)) && /raceStart\('two'\)/.test(root(G)));
  G.run("raceStart('cpu')"); await W.flush(100);
  for (let guard = 0; guard < 400 && G.run("raceState&&raceState.phase==='play'"); guard++) {
    G.run("(function(){ const st=raceState; if(st.pl[st.turn].who!=='kid'||st.spinning||st.wait) return; if(st.spin==null) raceSpinTap(); else if(st.left>0) raceSquareTap(st.pl[st.turn].pos+1); })()"); await W.flush(1500); }
  { const L = G.run("JSON.stringify(raceWinLine(raceState))");
    ok("…played to the finish against the computer; the guest is called \"You\"", G.run("raceState.phase==='done'") && /^\["(You got to 20 first!|The computer got to 20 first this time!)","(You|The computer) got all the way to \d+\. Good race!"\]$/.test(L), L); }
  ok("after all three games: still no write, no listener — no score kept anywhere but this screen", W.writes("devG").length === 0 && W.listens("devG").length === 0);
  ok("a game the guest screen does not offer can't be opened", G.run("guestOpen('jeop'); guestS.at") === "race");

  // Draw
  load(G, DRAW, "draw.js");
  const tx = []; G.ctx.__tx = tx; G.run("kcdTx=function(st,mode){ __tx.push(st+' '+mode); return Promise.resolve(null); }; 1");
  G.run("guestOpen('draw')"); await W.flush(500);
  ok("🎨 Draw opens draw.js's page for the guest key (not a kid's)", G.run("!!kcdS&&kcdS.kid==='you'&&window._hgDraw===1"));
  { const els = {}; G.ctx.__els = els;
    G.run("kcdS={kid:'you',little:true,view:'shelf',root:{querySelector:function(s){ return __els[s]||(__els[s]={innerHTML:'',style:{},querySelector:function(){ return null; }}); },appendChild:function(){}},tool:'marker',color:'#e53935',size:55,mode:'draw',dirty:false,items:[{id:'x'}]}; kcdPaint(); 1");
    const top = els[".kcd-top"].innerHTML, bar = els[".kcd-bar"].innerHTML;
    ok("…its top bar: only ⬅️ and \"🎨 Draw\" — no 💾 Save, no 🖼 My Art, no name", /guestDrawBack\(\)/.test(top) && /🎨 Draw/.test(top) && !/data-a="save"|data-a="shelf"|My Art|💾|🖼/.test(top), top);
    ok("…the drawing tools are draw.js's own", /data-a="tool"/.test(bar) && /data-a="color"/.test(bar) && /data-a="clear"/.test(bar));
    ok("…and a shelf view is never shown to a guest (back to the page)", G.run("kcdS.view") === "draw");
    tx.length = 0; await G.run("kcdWipSave(kcdS)"); await G.run("kcdWipClear(kcdS)");
    ok("…a guest picture is never stored, not even as this device's unfinished page", tx.length === 0, tx);
    G.run("kcdS.dirty=true; window.__closed=0; window.__asked=''; kcdAsk=function(q){ __asked=q; return Promise.resolve(false); }; kcdClose=function(){ __closed++; kcdS=null; renderAll(); }; 1");
    await G.run("guestDrawBack()");
    ok("⬅️ with a picture on the page asks first — \"Keep drawing\" stays", G.run("__closed") === 0 && /Leave your picture\? It won.t be kept\./.test(G.run("__asked")));
    G.run("kcdAsk=function(){ return Promise.resolve(true); }; 1"); await G.run("guestDrawBack()");
    ok("…\"Leave it\" goes back to the four buttons", G.run("__closed") === 1 && root(G) === home); }

  console.log("\n── nothing of the family on a guest screen ──");
  { const T = pageText(G.dom), hit = PROBE.filter(n => T.indexOf(n) >= 0);
    ok("not one of the made-up family's words (names, sitter, family name, card, stars note, message, kid ids) anywhere on the guest screen", hit.length === 0 && T.length > 500, hit);
    ok("…nor in what the device holds: Mastery is the built-in deck only; nothing of the family in its storage", PROBE.every(n => G.run("JSON.stringify(masteryData)").indexOf(n) < 0) && [...G.store._map.values()].every(v => PROBE.every(n => String(v).indexOf(n) < 0)), [...G.store._map.keys()]);
    ok("no stars, no schedule, no lists, no messages on it either", !/\bstars?\b|Schedule|Morning|Chores|Messages|Kids’ Corner|Kids' Corner|Mom's Day/i.test(T));
    const W2 = world(THIS), N = W2.boot("devN", { mom: true }); await W2.flush(20000);
    for (const t of ["kids", "schedule", "moms-plan"]) { try { N.run("tab='" + t + "'; renderAll()"); } catch (e) {} }
    const TN = touchedText(N.dom), seen = PROBE.filter(n => TN.indexOf(n) >= 0);
    ok("(the probe works: a normal device on the same family shows its names — " + seen.join(", ") + ")", ["Wilhelmina", "Bartholomew", "Persephone"].every(n => seen.indexOf(n) >= 0), seen); }

  console.log("\n── leaving needs the code ──");
  G.run("APP_PIN='4321'; ADMIN_PIN='8642'; DAD_PIN='5555'; 1"); G.store.setItem("ha_guest/demo/", "1");
  G.run("guestLeave()");
  ok("🔒 opens the Mom PIN door (kitPinGate) — Mom mode was switched off, so it asks", /kit-pin-input/.test(G.run("document.getElementById('kit-pin-wrap').innerHTML")) && /Leaving the guest screen is for Mom/.test(G.run("document.getElementById('kit-pin-wrap').innerHTML")));
  G.run("kitPinCheck('1111')");
  ok("a wrong code: \"Incorrect PIN\", still a guest screen", /Incorrect PIN/.test(G.run("document.getElementById('kit-pin-err').textContent")) && G.store.getItem("ha_guest/demo/") === "1" && G.replaced.length === 0 && G.run("!momHere()"));
  G.run("kitPinCheck('5555')");
  ok("Dad's code alone does not open it", G.store.getItem("ha_guest/demo/") === "1" && G.replaced.length === 0);
  G.run("kitPinClose(); guestLeave(); kitPinCheck('4321')");
  ok("the Mom PIN: the mark is gone, the page reloads, Mom mode is back off", G.store.getItem("ha_guest/demo/") === null && G.replaced.length === 1 && G.run("!momHere()&&!window.HA_GUEST"));
  { const Wl = world(THIS), L = Wl.boot("devL", { guest: true, search: "?_h=abc&kiosk=guest" }); await Wl.flush(5000); load(L, GJS, "guest.js"); L.run("guestStart(); ADMIN_PIN='8642'; APP_PIN='4321'; 1");
    L.store.setItem("ha_guest/demo/", "1"); L.run("guestLeave(); kitPinCheck('8642')");
    ok("the Admin code opens it too; the reload drops ?kiosk=guest and keeps the rest of the address", L.replaced[0] === "https://demo.local/demo/?_h=abc" && L.store.getItem("ha_guest/demo/") === null);
    const L2 = Wl.boot("devL2", { guest: true }); await Wl.flush(5000); load(L2, GJS, "guest.js"); L2.run("guestStart(); APP_PIN=''; ADMIN_PIN=''; 1"); L2.run("guestLeave()");
    ok("a device that never had the family's code (a guest's own tablet): nothing to check against → leaves at once", L2.replaced.length === 1); }

  console.log("\n── a reload keeps guest mode ──");
  { const Wr = world(THIS), store = makeStorage(), h = headRun({ store, path: "/demo/", search: "?kiosk=guest" });
    const R1 = Wr.boot("devR", { guest: !!headRun({ store, path: "/demo/" }).guest, store }); await Wr.flush(20000);
    ok("the mark stored, a plain reload: the <head> check says guest again and the app starts nothing", h.guest && headRun({ store, path: "/demo/" }).guest === "ha_guest/demo/" && R1.run("db===null") && Wr.listens("devR").length === 0 && R1.run("JSON.stringify(Object.keys(_haLazyP))") === '["guest"]'); }

  console.log("\n── Mom turns it on ──");
  { const Wm = world(THIS), M = Wm.boot("devM", { mom: true }), K = Wm.boot("devK"); await Wm.flush(20000);
    M.run("tab='moms-plan'; renderAll(); 1");   // Mom's Day (on the kids' Schedule Mom mode is set aside — KIDSLENS)
    const btn = M.run("guestBtnHTML()");
    ok("Mom's Day ▸ Kids today: Mom sees 🧸 Guest screen", /guestGo\('guestTurnOn'\)/.test(btn) && /🧸 Guest screen/.test(btn) && M.run("mdCardKidsToday(_todayDay,true,true).indexOf(guestBtnHTML())>=0"));
    ok("…not on a kid's device, not on Dad's Day", K.run("guestBtnHTML()") === "" && M.run("mdCardKidsToday(_todayDay,true,true,true).indexOf('guestTurnOn')<0"));
    ok("Mom HQ ▸ Screens & links: a Guest screen row with the ?kiosk=guest link", /Guest screen/.test(M.run("hqLinksCard()")) && /https:\/\/demo\.local\/demo\/\?kiosk=guest/.test(M.run("hqLinksCard()")));
    load(K, GJS, "guest.js"); K.run("guestTurnOn()");
    ok("guestTurnOn on a kid's device (no Mom mode) does nothing", K.store.getItem("ha_guest/demo/") === null && K.reloads.length === 0);
    load(M, GJS, "guest.js");
    const M2 = Wm.boot("devM2", { mom: true, confirm: false }); load(M2, GJS, "guest.js"); M2.run("tab='moms-plan'; renderAll(); guestTurnOn()");
    ok("Mom says no to the question → nothing changes", M2.store.getItem("ha_guest/demo/") === null && M2.reloads.length === 0 && M2.run("momHere()"));
    M.run("guestTurnOn()");
    ok("Mom says yes → THIS device's mark is stored, Mom mode off, the page reloads into the guest screen", M.store.getItem("ha_guest/demo/") === "1" && M.reloads.length === 1 && M.run("!momHere()") && headRun({ store: M.store, path: "/demo/" }).guest === "ha_guest/demo/");
    ok("…no database write for any of it", Wm.writes("devM").filter(w => /guest/i.test(w)).length === 0); }

  console.log("\n── every other device: the app before (THIS tree without GUESTSCREEN) ──");
  for (const kind of [{ dev: "devK", o: {} }, { dev: "devM", o: { mom: true } }, { dev: "devC", o: { search: "?kiosk=corner" } }, { dev: "devD", o: { search: "?kiosk=dad" } }]) {
    const out = [];
    for (const idx of [THIS, CTL]) {
      const w = world(idx), d = w.boot(kind.dev, kind.o); await w.flush(30000);
      const screens = {};
      for (const t of ["kids", "schedule", "moms-plan", "mastery"]) { try { d.run("tab='" + t + "'; renderAll()"); screens[t] = d.run("document.getElementById('content').innerHTML"); } catch (e) { screens[t] = "ERR " + e.message; } }
      if (kind.o.mom) screens.links = d.run("hqLinksCard()");
      await w.flush(5000);
      out.push({ writes: w.writes(kind.dev), listens: w.listens(kind.dev), screens, lazy: d.run("JSON.stringify(Object.keys(_haLazyP))"), store: JSON.stringify([...d.store._map.keys()].sort()) });
    }
    const [a, b] = out;
    if (kind.o.mom) {   // Mom's own two new things, taken out of THIS tree's screens before comparing
      const hadBtn = /guestGo\('guestTurnOn'\)/.test(a.screens["moms-plan"]);
      a.screens["moms-plan"] = a.screens["moms-plan"].replace(/<div><button onclick="guestGo\('guestTurnOn'\)"[^]*?<\/button><\/div>/g, "");
      ok(kind.dev + " (Mom): Mom's Day shows the 🧸 button and differs only by it", hadBtn && a.screens["moms-plan"] === b.screens["moms-plan"]);
      const row = a.screens.links.indexOf("Guest screen");
      a.screens.links = a.screens.links.replace(/<div style="border-top:1px solid var\(--border\);padding:10px 14px"><div style="display:flex;align-items:center;gap:8px"><span[^>]*>🧸<\/span><span[^>]*><span[^>]*>Guest screen[^]*?kiosk=guest<\/div><\/div>/, "");
      ok(kind.dev + " (Mom): Screens & links differs only by the Guest screen row", row > 0 && a.screens.links.replace(/hqlink-\d+/g, "") === b.screens.links.replace(/hqlink-\d+/g, ""));
    }
    ok(kind.dev + (kind.o.search ? " (" + kind.o.search + ")" : "") + ": the same database writes as the app before", JSON.stringify(a.writes) === JSON.stringify(b.writes) && a.writes.length > 0, [a.writes.length, b.writes.length]);
    ok(kind.dev + ": the same listeners", JSON.stringify(a.listens) === JSON.stringify(b.listens) && a.listens.length > 50, [a.listens.length, b.listens.length]);
    ok(kind.dev + ": the same screens (Kids' Corner, Schedule, Mom's Day, Mastery)", ["kids", "schedule", "moms-plan", "mastery"].every(t => a.screens[t] === b.screens[t] && a.screens[t].length > 0), ["kids", "schedule", "moms-plan", "mastery"].filter(t => a.screens[t] !== b.screens[t]));
    ok(kind.dev + ": the same files asked for, the same device storage keys — guest.js never loaded", a.lazy === b.lazy && a.store === b.store && a.lazy.indexOf("guest") < 0);
  }

  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) {} process.exit(1); });

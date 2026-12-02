/*
 * test_kc_draw.js — 🎨 KCDRAW (index.html, the door) + KCDRAWPAGE (draw.js, the page): Draw in Kids' Corner with a 🖼 My Art shelf
 * (her ask 2026-11-30). Checks:
 *   · the gate: Draw on/off, "only after school is done" (the end-of-day 🎉's own signal), a no-school day counts as done, Mom is never held
 *   · Mom's switches: Mom only, ONE targeted set per tap at mastery/<kid>_settings/games/<draw|drawAfterSchool>, nothing in a dry run
 *   · the cloud: a dry run uploads nothing and writes nothing; a real save = one Storage put + ONE set of kidArt/<kid>/<id> = {ts,url,w,h};
 *     every DB call in the new code is targeted (no update / no whole node / no listener); the list is read with once()
 *   · the shelf: device ∪ cloud, newest first, 📱 local-only marked; a full shelf (40) refuses to save and never deletes
 *   · tap-to-fill: the region is the patch the finger is in, not the whole page
 *   · no Howe kid names in the new code
 *   · every other screen is the app before: THIS tree with the KCDRAW block, the draw.js marker and the call sites taken out
 *     (each removal must match once — no git, no pinned commit)
 *   run:  node test_kc_draw.js
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 300) + ")" : "")); } };
const DIR = __dirname;
const raw = fs.readFileSync(path.join(DIR, "index.html"), "utf8");
const drawJs = fs.readFileSync(path.join(DIR, "draw.js"), "utf8");
function block(src, name) {
  const a = src.indexOf("// " + name + "_START"), b = src.indexOf("// " + name + "_END");
  if (a < 0 || b < a) throw new Error(name + " block not found");
  return src.slice(a, src.indexOf("\n", b) + 1);
}
function fn(src, name) {   // a top-level function's text, to its closing "}" at column 0
  const a = src.indexOf("\nfunction " + name + "("); if (a < 0) throw new Error(name + " not found");
  const b = src.indexOf("\n}\n", a); return src.slice(a + 1, b + 3);
}
const door = block(raw, "KCDRAW"), page = block(drawJs, "KCDRAWPAGE");

console.log("\n── the block and the door ──");
ok("KCDRAW block present once", raw.split("// KCDRAW_START").length === 2 && raw.split("// KCDRAW_END").length === 2);
ok("draw.js is lazy: HA_LAZY_FILES names it, haLazyReady knows kcdOpen", /HA_LAZY_FILES=\{[^}]*\bdraw:"draw\.js"/.test(raw) && raw.indexOf('if(name==="draw") return typeof kcdOpen==="function";') > 0);
ok("draw.js's marker sits right after KCDRAW_END", raw.indexOf("// KCDRAW_END\n// ⇢ draw.js: KCDRAWPAGE\n") > 0);
ok("sw.js keeps an offline copy of draw.js", /\|draw[|)][^\n]*\.js\$\/\.exec/.test(fs.readFileSync(path.join(DIR, "sw.js"), "utf8")));
ok("nothing at boot loads draw.js (only kcDrawTap asks for it)", (raw.match(/haLazyLoad\("draw"\)/g) || []).length === 1 && door.indexOf('haLazyLoad("draw")') > 0);

// ── the door in a small world ──
function doorWorld(o) {
  o = o || {};
  const calls = { writes: [], say: [], lazy: [], open: [], renders: 0 };
  const ctx = {
    console, Promise, setTimeout, clearTimeout, String, Object, JSON,
    ROSTER: ["kida", "kidb"], KID_COLOR: { kida: "#123456", kidb: "#654321" },
    masteryData: o.md || {}, _todayDay: "monday",
    schoolOffToday: () => !!o.off, rtSchoolworkDone: (k, d) => !!(o.done && o.done[k]) && d === "monday",
    momHere: () => !!o.mom, _gdCanEdit: () => !!o.mom, _dryRun: () => !!o.dry, cap: s => s.toUpperCase(),
    renderAll: () => { calls.renders++; },
    db: o.noDb ? null : { ref: p => ({ set: v => { calls.writes.push(["set", p, v]); }, update: v => { calls.writes.push(["update", p, v]); }, remove: () => { calls.writes.push(["remove", p]); } }) },
    haLazyLoad: n => { calls.lazy.push(n); return Promise.resolve(true); },
    kcdOpen: k => { calls.open.push(k); },
    document: { getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {} }), body: { appendChild() {} } },
  };
  vm.createContext(ctx);
  vm.runInContext(door + "\nthis.kcDrawSay=kcDrawSay;", ctx);
  ctx.kcDrawSay = m => calls.say.push(m);
  vm.runInContext("kcDrawSay=this.kcDrawSay;", ctx);
  return { ctx, calls };
}
console.log("\n── the gate ──");
{
  let w = doorWorld();
  ok("nothing saved → Draw on, after school: school not done → gated", w.ctx.kcDrawGate("kida") === "school");
  ok("…the button still shows (faded), with the kind words", /🎨 Draw/.test(w.ctx.kcDrawBtnHTML("kida")) && /opacity:\.55/.test(w.ctx.kcDrawBtnHTML("kida")) && /school is done/.test(w.ctx.kcDrawBtnHTML("kida")));
  w.ctx.kcDrawTap("kida");
  ok("…a tap says \"Drawing opens when today's school is done\" and loads nothing", w.calls.say.length === 1 && /Drawing opens when today.s school is done/.test(w.calls.say[0]) && w.calls.lazy.length === 0);
  w = doorWorld({ done: { kida: true } });
  ok("school done (the end-of-day 🎉's rtSchoolworkDone) → open", w.ctx.kcDrawGate("kida") === "" && w.ctx.kcDrawGate("kidb") === "school");
  ok("…the open button is not faded", !/opacity:\.55/.test(w.ctx.kcDrawBtnHTML("kida")));
  w = doorWorld({ off: true });
  ok("no school today (schoolOffToday: a break / cleaning day / no week) → open for every kid", w.ctx.kcDrawGate("kida") === "" && w.ctx.kcDrawGate("kidb") === "");
  w = doorWorld({ mom: true });
  ok("Mom is never held by the after-school switch", w.ctx.kcDrawGate("kida") === "");
  w = doorWorld({ md: { kida_settings: { games: { drawAfterSchool: false } } } });
  ok("after-school switch off → open any time", w.ctx.kcDrawGate("kida") === "" && w.ctx.kcDrawGate("kidb") === "school");
  w = doorWorld({ md: { kida_settings: { games: { draw: false } } }, done: { kida: true }, mom: true });
  ok("Draw switched off → no button at all (even for Mom, even after school)", w.ctx.kcDrawGate("kida") === "off" && w.ctx.kcDrawBtnHTML("kida") === "");
  w.ctx.kcDrawTap("kida");
  ok("…and a stale tap does nothing", w.calls.lazy.length === 0 && w.calls.say.length === 0);
  w = doorWorld({ md: { kida_settings: { games: { judge: "type" } } } });
  ok("other games settings don't change the defaults", w.ctx.kcDrawCfg("kida").on === true && w.ctx.kcDrawCfg("kida").after === true);
}
(async () => {
  {
    const w = doorWorld({ done: { kida: true } });
    w.ctx.kcDrawTap("kida"); await new Promise(r => setTimeout(r, 0));
    ok("open → loads draw.js, then kcdOpen(that kid)", w.calls.lazy.join() === "draw" && w.calls.open.join() === "kida");
    w.ctx.kcDrawTap("nobody"); await new Promise(r => setTimeout(r, 0));
    ok("a kid not on the roster → nothing", w.calls.lazy.length === 1);
  }

  console.log("\n── Mom's two switches ──");
  {
    let w = doorWorld();
    ok("a kid (no Mom) can't change them — no write", w.ctx.kcDrawSet("kida", "draw", false) === false && w.calls.writes.length === 0);
    w = doorWorld({ mom: true });
    ok("Mom: ONE targeted set per tap — mastery/<kid>_settings/games/draw", w.ctx.kcDrawSet("kida", "draw", false) === true && JSON.stringify(w.calls.writes) === JSON.stringify([["set", "mastery/kida_settings/games/draw", false]]));
    w.ctx.kcDrawSet("kida", "drawAfterSchool", false);
    ok("…and …/games/drawAfterSchool", JSON.stringify(w.calls.writes[1]) === JSON.stringify(["set", "mastery/kida_settings/games/drawAfterSchool", false]) && w.calls.writes.length === 2);
    ok("…the screen follows at once (in memory)", w.ctx.kcDrawGate("kida") === "off" && w.ctx.masteryData.kida_settings.games.drawAfterSchool === false && w.calls.renders === 2);
    ok("…any other key is refused", w.ctx.kcDrawSet("kida", "judge", "x") === false && w.calls.writes.length === 2);
    w = doorWorld({ mom: true, dry: true });
    ok("dry run: the switch moves on screen, nothing written", w.ctx.kcDrawSet("kida", "draw", false) === true && w.calls.writes.length === 0 && w.ctx.kcDrawGate("kida") === "off");
    w = doorWorld({ mom: true });
    const row = w.ctx.kcDrawRowHtml("kida");
    ok("Mom's row: On / Off and After school is done / Any time, for that kid", /Draw in Kids.+Corner for KIDA/.test(row) && /✓ On/.test(row) && /✓ After school is done/.test(row) && /Any time/.test(row) && !/disabled/.test(row));
    ok("…not Mom: shown, locked", /disabled/.test(doorWorld().ctx.kcDrawRowHtml("kida")) && /Mom only to change/.test(doorWorld().ctx.kcDrawRowHtml("kida")));
    ok("the switches' one home: one guarded line on the 🎮 Games grid, under ⚖️", (raw.match(/kcDrawRowHtml\(/g) || []).length === 2 && raw.indexOf('h+=gameJudgeRowHtml(kid);   // ⚖️ GAMEJUDGE: this kid\'s one "how is I said it checked" setting\n  if(typeof kcDrawRowHtml==="function") h+=kcDrawRowHtml(kid);') > 0);
  }

  console.log("\n── the cloud (draw.js) ──");
  function pageWorld(o) {
    o = o || {};
    const calls = { db: [], storage: [], idb: [] };
    const ctx = {
      console: { log() {}, warn() {}, error() {} }, Promise, setTimeout, clearTimeout, Date, Math, JSON, Object, Array, Blob: function (parts, opt) { this.parts = parts; this.type = opt && opt.type; },
      navigator: { onLine: true }, Int32Array, Uint8Array,
      _dryRun: () => !!o.dry,
      db: { ref: p => ({ set: v => { calls.db.push(["set", p, v]); return Promise.resolve(); }, update: v => { calls.db.push(["update", p, v]); return Promise.resolve(); }, remove: () => { calls.db.push(["remove", p]); return Promise.resolve(); }, once: () => { calls.db.push(["once", p]); return Promise.resolve({ val: () => o.cloud || null }); }, on: () => { calls.db.push(["on", p]); } }) },
      firebase: { storage: () => ({ ref: p => ({ put: (b, meta) => { calls.storage.push(["put", p, meta]); return Promise.resolve(); }, getDownloadURL: () => Promise.resolve("https://firebasestorage.googleapis.com/v0/b/x/o/" + encodeURIComponent(p) + "?alt=media&token=t"), delete: () => { calls.storage.push(["delete", p]); return Promise.resolve(); } }) }) },
    };
    vm.createContext(ctx);
    vm.runInContext(page, ctx);
    return { ctx, calls };
  }
  {
    const rec = { id: "abc123", kid: "kida", ts: 1700000000000, w: 1275, h: 1650, jpg: { buf: new ArrayBuffer(4), type: "image/jpeg" } };
    let w = pageWorld({ dry: true });
    ok("dry run: kcdCanUpload is false", w.ctx.kcdCanUpload() === false);
    let threw = false; try { await w.ctx.kcdUpload(rec); } catch (e) { threw = true; }
    ok("dry run: kcdUpload refuses — nothing uploaded, nothing written", threw && w.calls.storage.length === 0 && w.calls.db.filter(c => c[0] !== "once").length === 0);
    w = pageWorld();
    const url = await w.ctx.kcdUpload(rec);
    ok("real save: ONE Storage put at kidArt/<kid>/<id>.jpg (JPEG, long cache — each name is new)", w.calls.storage.length === 1 && w.calls.storage[0][1] === "kidArt/kida/abc123.jpg" && w.calls.storage[0][2].contentType === "image/jpeg");
    ok("…then ONE targeted set of kidArt/<kid>/<id> = {ts, url, w, h}", w.calls.db.length === 1 && w.calls.db[0][0] === "set" && w.calls.db[0][1] === "kidArt/kida/abc123" && JSON.stringify(Object.keys(w.calls.db[0][2])) === JSON.stringify(["ts", "url", "w", "h"]) && w.calls.db[0][2].url === url && /^https:\/\//.test(url));
    w = pageWorld({ cloud: { x1: { ts: 5, url: "https://a/x1", w: 1, h: 2 } } });
    const list = await w.ctx.kcdCloudList("kida");
    ok("the cloud list is read with once() at kidArt/<kid> — no listener", w.calls.db.length === 1 && w.calls.db[0][0] === "once" && w.calls.db[0][1] === "kidArt/kida" && list.x1.url === "https://a/x1");
  }
  {
    // every DB / Storage call in the new code, read from the source
    const both = door + page;
    const refs = []; let at = -1;
    while ((at = both.indexOf("db.ref(", at + 1)) >= 0) {   // the argument with its own parentheses, then the call
      let i = at + 7, dep = 1; while (dep && i < both.length) { if (both[i] === "(") dep++; else if (both[i] === ")") dep--; i++; }
      const m = /^\.(\w+)\(/.exec(both.slice(i)); refs.push(both.slice(at + 7, i - 1) + " ." + (m ? m[1] : "?"));
    }
    ok("every DB call in the new code is one of: kidArt/<kid> once, kidArt/<kid>/<id> set / remove, mastery/<kid>_settings/games/<key> set",
      refs.length === 4 && refs.every(r => /^"kidArt\/"\+kcdKidKey\(k\) \.once$|^kcdArtPath\(rec\.kid,rec\.id\) \.set$|^kcdArtPath\(S\.kid,it\.id\) \.remove$|^"mastery\/"\+k\+"_settings\/games\/"\+key \.set$/.test(r)), refs);
    ok("no update(), no listener, no whole-node write in the new code", !/\.update\(|\.on\("value"|\.on\("child|db\.ref\(\)|db\.ref\("kidArt"\)/.test(both));
    ok("every write is behind db && !_dryRun()", /if\(typeof db!=="undefined"&&db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)\)\{ try\{ db\.ref\("mastery\//.test(door)
      && /function kcdCanUpload\(\)\{ return typeof db!=="undefined"&&!!db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)/.test(page)
      && /if\(!kcdCanUpload\(\)\)\{ rej\(/.test(page) && /if\(it\.url&&typeof db!=="undefined"&&db&&!\(typeof _dryRun==="function"&&_dryRun\(\)\)\)\{/.test(page));
    ok("Storage only under kidArt/", [...page.matchAll(/firebase\.storage\(\)\.ref\(([^)]*\)?[^)]*)\)/g)].every(m => /kcdArtPath/.test(m[1])));
    ok("delete is Mom, or Dad unlocked (_cuMomOk), checked again after the question — never a kid alone", /function kcdCanDelete\(\)\{ try\{ if\(typeof _cuMomOk==="function"\) return !!_cuMomOk\(\)/.test(page) && /if\(!it\|\|!kcdCanDelete\(\)\) return;[\s\S]{0,200}if\(!kcdCanDelete\(\)\) return;/.test(page) && /\(kcdCanDelete\(\)\?'<button class="kcd-b kcd-del"/.test(page));
  }

  console.log("\n── the shelf ──");
  {
    const w = pageWorld();
    const deleted = [];
    w.ctx.kcdLocalList = () => Promise.resolve([{ id: "l1", ts: 30, w: 10, h: 20, url: "", thumb: "data:t1" }, { id: "l2", ts: 10, url: "https://a/l2", thumb: "data:t2" }, { id: "l3", ts: 5, url: "https://a/l3", thumb: "data:t3" }]);
    w.ctx.kcdCloudList = () => Promise.resolve({ l2: { ts: 10, url: "https://a/l2", w: 1, h: 1 }, c1: { ts: 20, url: "https://a/c1", w: 3, h: 4 }, bad: { ts: 99, url: "data:x" } });
    w.ctx.kcdTx = (store, mode) => { deleted.push(store + " " + mode); return Promise.resolve(); };
    vm.runInContext("kcdLocalList=this.kcdLocalList; kcdCloudList=this.kcdCloudList; kcdTx=this.kcdTx;", w.ctx);
    const items = await w.ctx.kcdLoadShelf({ kid: "kida" });
    ok("device ∪ cloud, newest first", items.map(i => i.id).join() === "l1,c1,l2", items.map(i => i.id));
    ok("a page only on this device keeps local + no url (the 📱 mark)", items[0].local === true && items[0].url === "");
    ok("a cloud-only page shows from its link", items[1].local === false && items[1].url === "https://a/c1");
    ok("a device copy whose cloud record Mom deleted on another device goes too", !items.some(i => i.id === "l3") && deleted.join() === "art readwrite");
    ok("a record without an https link is ignored", !items.some(i => i.id === "bad"));
    const w2 = pageWorld(); w2.ctx.kcdLocalList = () => Promise.resolve([]); w2.ctx.kcdCloudList = () => Promise.resolve(null);
    vm.runInContext("kcdLocalList=this.kcdLocalList; kcdCloudList=this.kcdCloudList;", w2.ctx);
    ok("the cloud can't be read → the device's pages only, nothing deleted", (await w2.ctx.kcdLoadShelf({ kid: "kida" })).length === 0);
  }
  {
    const w = pageWorld(); const tx = [], said = [];
    w.ctx.kcdTx = (s, m) => { tx.push(s + " " + m); return Promise.resolve(); };
    w.ctx.kcdSay = m => said.push(m);
    vm.runInContext("kcdTx=this.kcdTx; kcdSay=this.kcdSay; kcdS={kid:'kida',little:false,board:{composite(){ throw new Error('must not draw'); }},items:new Array(40).fill(0).map(function(_,i){ return {id:'i'+i,ts:i}; })};", w.ctx);
    await w.ctx.kcdSave();
    ok("a full shelf (40) refuses to save, says ask Mom, deletes nothing", vm.runInContext("KCD_MAX", w.ctx) === 40 && tx.length === 0 && said.length === 1 && /full/.test(said[0]) && /Mom/.test(said[0]));
  }

  console.log("\n── tap-to-fill ──");
  {
    const w = pageWorld();
    const W = 20, H = 20, d = new Uint8ClampedArray(W * H * 4).fill(255);
    for (let i = 4; i <= 14; i++) for (const [x, y] of [[i, 4], [i, 14], [4, i], [14, i]]) { const p = (y * W + x) * 4; d[p] = d[p + 1] = d[p + 2] = 20; }   // a black square ring
    const S = { W, H, regions: { id: new Int32Array(W * H), box: new Int32Array(8) }, board: { composite: () => ({ getContext: () => ({ getImageData: () => ({ data: d }) }) }) } };
    w.ctx.kcdRegionAt(S, 9, 9);
    const id = S.regions.id, at = (x, y) => id[y * W + x];
    ok("inside the ring: region 1 covers the inside", at(9, 9) === 1 && at(5, 5) === 1 && at(13, 13) === 1);
    ok("…and 1 px onto the line's edge, no further", at(4, 9) === 1 && at(3, 9) === 0 && at(1, 1) === 0 && at(18, 18) === 0);
    ok("…its box is the patch, region 0's box is the page", Array.from(S.regions.box).join() === [0, 0, 19, 19, 4, 4, 14, 14].join());
    w.ctx.kcdRegionAt(S, 1, 1);
    ok("outside the ring: the outside, not the inside", at(1, 1) === 1 && at(18, 18) === 1 && at(9, 9) === 0);
  }

  console.log("\n── the engine ──");
  {
    const src = "/Users/adriennehowe/Desktop/coloring-app/coloring.js";
    if (fs.existsSync(src)) {
      const L = fs.readFileSync(src, "utf8").split("\n"), body = L.slice(15, 714).join("\n");
      ok("kcdEngine holds coloring.js verbatim (its body between the IIFE lines)", drawJs.indexOf(body) > 0 && /_kcdEng=\(function \(\) \{\n  'use strict';/.test(drawJs));
    } else ok("kcdEngine: coloring.js not on this machine — skipped", true);
    ok("the engine does not set window.Coloring (it returns {create})", !/window\.Coloring\s*=/.test(drawJs) && /return \{ create: create \};/.test(drawJs));
    ok("draw.js runs nothing at load but declarations (no DOM, no listeners until kcdOpen)", (() => { try { const c = { }; vm.createContext(c); vm.runInContext(drawJs.replace(/if\(typeof window!=="undefined"\) window\._haLazy_draw=true;\n$/, ""), c); return typeof c.kcdOpen === "function"; } catch (e) { return false; } })());
    ok("no setInterval in the new code (battery)", !/setInterval\(/.test(door + page));
  }

  console.log("\n── every family ──");
  {
    const both = door + drawJs;
    ok("no Howe kid name anywhere in the new code", !/lincoln|ellis|lucy|julian/i.test(both));
    ok("no HA_IS_HOWE gate", !/HA_IS_HOWE/.test(both));
    ok("no 🔀", both.indexOf("\u{1F500}") < 0);
  }

  console.log("\n── every other screen is the app before (this tree minus the feature, no git) ──");
  {
    let before = raw;
    const strip = (old, nu, label) => { const n = before.split(old).length - 1; ok("strip: " + label + " matched once", n === 1, n); before = before.split(old).join(nu); };
    strip(door + "// ⇢ draw.js: KCDRAWPAGE\n", "", "the KCDRAW block + draw.js marker");
    strip(',draw:"draw.js"};', "};", "HA_LAZY_FILES entry");
    strip('  if(name==="draw") return typeof kcdOpen==="function";   // 🎨 KCDRAW (draw.js: the Draw page and My Art)\n', "", "haLazyReady line");
    strip("  const dr=(from===\"corner\"&&typeof kcDrawBtnHTML===\"function\")?kcDrawBtnHTML(k,big):\"\";   // 🎨 KCDRAW: the third button, Kids' Corner only\n", "", "the button's line");
    strip("flex:1 1 '+(dr?'260px':'180px')+';min-width:0", "flex:1 1 180px;min-width:0", "the row's width");
    strip("b('games','\\u{1F3AE} Games')+dr+'</div>';", "b('games','\\u{1F3AE} Games')+'</div>';", "the button in the row");
    strip('  if(typeof kcDrawRowHtml==="function") h+=kcDrawRowHtml(kid);   // 🎨 KCDRAW: this kid\'s two Draw switches\n', "", "Mom's row line");
    // KKRETURNCLOSE (2026-12-02): the General tablet's 2-minute return closes Draw with its own close when draw.js is loaded — that
    // line and its comment's mention go too; the app before Draw has no Draw to close (the rest of KKRETURNCLOSE stays).
    strip('  t(function(){ if(typeof kcdClose==="function") kcdClose(); });                    // 🎨 Draw (draw.js, only if loaded; keeps the picture in progress)\n', "", "KKRETURNCLOSE's Draw close line");
    strip("// progress on this device (kcdClose). Dropped,", "// progress on this device. Dropped,", "KKRETURNCLOSE's comment mention");
    // KKOPENHOLD (2026-12-02): the tablet's return also waits while Draw is open — that line and its comment line go too.
    strip('    if(typeof kcdS!=="undefined"&&kcdS&&kcdS.root&&on("kcd-root")) return true;       // \u{1F3A8} Draw (draw.js, only if loaded)\n', "", "KKOPENHOLD's Draw line");
    strip('// Draw\'s kcdStart/kcdClose, in draw.js, loaded on demand: not loaded \u2192 typeof is "undefined", no throw.\n', "", "KKOPENHOLD's comment line");
    ok("…and nothing of the feature is left", !/kcDraw|kcd[A-Z]|KCDRAW|draw\.js/.test(before), (before.match(/.{40}(kcDraw|kcd[A-Z]|KCDRAW|draw\.js).{40}/) || [])[0]);
    const lines = before.split("\n"), a = lines.lastIndexOf("<script>"), b = lines.lastIndexOf("</script>");
    try { new vm.Script(lines.slice(a + 1, b).join("\n")); ok("the app before parses", true); } catch (e) { ok("the app before parses", false, e.message); }

    // Kids' Corner's button row, Dad's page and the 🎮 Games grid, rendered before and after
    const toggle = (src, drawOn) => {
      const c = { KID_COLOR: { kida: "#123456" }, kcPlay: null, kcLittle: k => k === "little", kcDrawBtnHTML: drawOn ? (k, big) => "<DRAW " + k + " " + big + ">" : (() => "") };
      vm.createContext(c); vm.runInContext(fn(src, "kcPlayToggleHTML"), c); return c;
    };
    const B = toggle(before, true), Aon = toggle(raw, true), Aoff = toggle(raw, false);
    ok("Dad's page: the same two buttons, byte for byte", Aon.kcPlayToggleHTML("kida", "dad") === B.kcPlayToggleHTML("kida", "dad") && !/DRAW/.test(Aon.kcPlayToggleHTML("kida", "dad")));
    ok("Kids' Corner with Draw off for the kid: byte for byte the app before", Aoff.kcPlayToggleHTML("kida", "corner") === B.kcPlayToggleHTML("kida", "corner") && Aoff.kcPlayToggleHTML("little", "corner") === B.kcPlayToggleHTML("little", "corner"));
    const bc = B.kcPlayToggleHTML("little", "corner"), ac = Aon.kcPlayToggleHTML("little", "corner");
    ok("Kids' Corner with Draw on: the app before + the 🎨 button after 🎮 Games (big for a little kid), row a little wider", ac === bc.replace("flex:1 1 180px", "flex:1 1 260px").replace(/<\/div>$/, "<DRAW little true></div>"), ac.slice(-80));
    const grid = (src, row) => {
      const c = { gamesLazy: () => true, _gdCanEdit: () => true, _gdDecks: () => [], GAMES_LIST: [], gameDeckCan: () => [], cap: s => s, gameJudgeRowHtml: k => "<JUDGE " + k + ">", _gdMD: () => ({}) };
      if (row) c.kcDrawRowHtml = k => "<DRAWROW " + k + ">";
      vm.createContext(c); vm.runInContext(fn(src, "gameDecksHtml"), c); return c.gameDecksHtml("kida");
    };
    ok("🎮 Games grid: the app before + Mom's 🎨 row right under ⚖️", grid(raw, true) === grid(before, true).replace("<JUDGE kida>", "<JUDGE kida><DRAWROW kida>") && grid(raw, false) === grid(before, false));
  }

  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

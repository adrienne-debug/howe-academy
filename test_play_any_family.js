/*
 * 🧰 PLANYFAM — Activities for any family, step 1 (play.js PLANYFAM block + its one-line hooks; three labels in index.html).
 * Her words 2026-12-02: "the activities section that I have in my school day, I think could really benefit her … what of those
 * toys does she have … I wouldn't imply like all of those toys I have, because it feels a little icky. But like a quick check
 * off of what she does have and what she would like to be incorporated." Her go 2026-12-03.
 *
 *   · CONTROL = this tree with the feature taken out (the marked block removed, each tagged line undone from a literal
 *     before/after pair found exactly once). Howe's School Room renders byte-for-byte the same as the control in every mode.
 *   · another family (HA_IS_HOWE false, a made-up roster) sees only: the idea list + search, the picker, 🧰 What we have
 *   · ticks: one leaf each (play/have/<kind>), Mom only, nothing written in dry-run
 *   · ideas appear and disappear with the ticks; nothing ticked = the "tick what you have" start
 *   · no leak: no Howe kid, room/shelf word, slot code, bin name, bin nickname or bin photo on another family's page
 *   · the example family (the other mom's answers, no names): its count; the picker with a made-up roster; page off by default
 *
 *   run:  node test_play_any_family.js        PLANYFAM_FAULT=1 node test_play_any_family.js  (another family runs the CONTROL: must fail)
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
// 🎯 ACTTIME (2026-12-04, Activity time): its play.js block and four tagged lines are taken out first, from literal before/after pairs
// (test_activity_time.js covers them); one check below runs the whole file against that and finds Howe's School Room unchanged.
const FULL = fs.readFileSync(path.join(__dirname, "play.js"), "utf8");
const ACT_PAIRS = [
  ["</button></div>'+plActPlanBtn(x.id)+'</div>';}).join(\"\");   // ACTTIME: 📅 Plan it (Mom)\n", "</button></div></div>';}).join(\"\");\n"],
  ["  h+=plActPlanBtn(x.id,plWizKid);   // ACTTIME: 📅 Plan it (Mom)\n", ""],
  ["'</div>'+plActPlanBtn(x.id)+'</div>';}   // ACTTIME: 📅 Plan it (Mom)\n", "'</div></div>';}\n"],
  ["    plActPlanBtn(x.id,plNfWizKid)+'<button class=\"retbtn\"", "    '<button class=\"retbtn\""],
  ["onclick=\"plWizGo()\">🎲 Show me another</button>');}   // ACTTIME: 📅 Plan it (Mom)\n", "onclick=\"plWizGo()\">🎲 Show me another</button>');}\n"],
];
const SRC = (function () { const c = (s, a) => s.split(a).length - 1; let s = FULL; const i = s.indexOf("// ACTTIME_START"), j = s.indexOf("// ACTTIME_END\n");
  if (c(s, "// ACTTIME_START") !== 1 || j < i) throw new Error("ACTTIME block not found once"); s = s.slice(0, i) + s.slice(j + "// ACTTIME_END\n".length);
  ACT_PAIRS.forEach(([now, was]) => { if (c(s, now) !== 1) throw new Error("ACTTIME line not found once: " + now.slice(0, 60)); s = s.replace(now, () => was); }); return s; })();
const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const FAULT = !!process.env.PLANYFAM_FAULT;
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } }
const count = (s, a) => s.split(a).length - 1;

// ── the control: this tree with the feature taken out ─────────────────────────────────────────────────────────────────
function cutBlock(s, a, b) { if (count(s, a) !== 1 || count(s, b) !== 1) throw new Error("block marker not found once: " + a); const i = s.indexOf(a), j = s.indexOf(b) + b.length + 1; return s.slice(0, i) + s.slice(j); }
function undo(s, pairs) { pairs.forEach(([now, was]) => { if (count(s, now) !== 1) throw new Error("tagged line not found once: " + now); s = s.replace(now, was); }); return s; }
const PLAY_PAIRS = [
  ['window.renderPlay=function(c){\n  if(plNF()){plNfShow(c);return;}   // PLANYFAM: another family\'s page is "Activities"\n', 'window.renderPlay=function(c){\n'],
  ['function plRender(){\n  if(plNF()){plNfRender();return;}   // PLANYFAM\n', 'function plRender(){\n'],
  ['function plSetMode(m){\n  if(plNF()){plNfSetMode(m);return;}   // PLANYFAM\n', 'function plSetMode(m){\n'],
  ['function plWiz(step){let h="";\n  if(plNF()){plNfWiz(step);return;}   // PLANYFAM\n', 'function plWiz(step){let h="";\n'],
  ['function plWizGo(){if(plNF()){plNfWizGo();return;}   // PLANYFAM\n  const pool=', 'function plWizGo(){const pool='],
];
const IDX_PAIRS = [
  ['play:HA_IS_HOWE?"School Room":"Activities"', 'play:"School Room"'],
  ['helpers:"Helpers"};   // PLANYFAM: another family\'s School Room is "Activities" (play.js)\n', 'helpers:"Helpers"};\n'],
  ['if(b){ b.style.display=pageOn(k)?"":"none"; if(k==="play"&&!HA_IS_HOWE) b.textContent=PAGE_LABEL.play; } });   // 🧩 pages that are off leave the tab bar · PLANYFAM: "Activities"',
   'if(b) b.style.display=pageOn(k)?"":"none"; });   // 🧩 pages that are off leave the tab bar'],
  ['pageOn("play")?_hqRow("play",HA_IS_HOWE?"🧸":"🎯",PAGE_LABEL.play,HA_IS_HOWE?"Bins, stations, labels (Mom mode inside)":"Ideas to play — tick what you have (Mom)"):""   // PLANYFAM',
   'pageOn("play")?_hqRow("play","🧸","School Room","Bins, stations, labels (Mom mode inside)"):""'],
];
const CONTROL = undo(cutBlock(SRC, "// PLANYFAM_START", "// PLANYFAM_END"), PLAY_PAIRS);
const IDX_CONTROL = undo(IDX, IDX_PAIRS);
console.log("\n# the control");
ok("play.js control has no trace of the feature", !/PLANYFAM|plNF\(|plNf|plHave/.test(CONTROL));
ok("index.html control has no PLANYFAM", count(IDX_CONTROL, "PLANYFAM") === 0 && count(IDX, "PLANYFAM") === 3);
ok("the feature lives in play.js: index.html grew by a few hundred bytes", Buffer.byteLength(IDX) - Buffer.byteLength(IDX_CONTROL) < 600, Buffer.byteLength(IDX) - Buffer.byteLength(IDX_CONTROL));

// ── a pretend page ────────────────────────────────────────────────────────────────────────────────────────────────────
function makeDoc() {
  const els = {}, adj = [];
  const reg = h => { (String(h).match(/id="[^"]+"/g) || []).forEach(m => { const id = m.slice(4, -1); if (!els[id]) els[id] = mk(id); }); };
  function mk(id) {
    const cl = new Set();
    const e = { id, style: {}, className: "", textContent: "", dataset: {}, _h: "",
      classList: { add: c => cl.add(c), remove: c => cl.delete(c), contains: c => cl.has(c), toggle: (c, on) => { (on === undefined ? !cl.has(c) : on) ? cl.add(c) : cl.delete(c); }, get list() { return [...cl].sort().join(" "); } },
      addEventListener() {}, querySelectorAll: () => [], remove() { delete els[id]; },
      insertAdjacentHTML(w, h) { adj.push(id + ":" + w + ":" + h); reg(h); },
      get innerHTML() { return this._h; }, set innerHTML(h) { this._h = String(h); reg(this._h); } };
    return e;
  }
  const doc = { els, adj, getElementById: id => els[id] || null, createElement: () => mk(""), head: { appendChild: n => { if (n.id) els[n.id] = n; } },
    body: { classList: { contains: () => false } } };
  els.content = mk("content");
  doc.snap = () => JSON.stringify(Object.keys(els).sort().map(k => [k, els[k]._h, els[k].style.display || "", els[k].style.background || "", els[k].className, els[k].classList.list])) + "|" + adj.join("|");
  doc.text = () => Object.keys(els).filter(k => k !== "pl-style").map(k => els[k]._h).join(" ") + " " + adj.join(" ");
  return doc;
}
function boot(src, o) {
  o = o || {};
  const store = {}, writes = [], subs = {}, doc = makeDoc();
  let seed = 7; const M = Object.create(Math); M.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const db = { ref: p => ({ set: v => writes.push([p, v]), update: v => writes.push([p, "update", v]), remove: () => writes.push([p, null]), push: v => writes.push([p, "push", v]),
    on: (ev, f) => { subs[p] = f; } }) };
  const ctx = { console, Math: M, Date, JSON, Object, Array, String, Number, RegExp, Set, setTimeout: () => 0, document: doc, location: { hostname: "localhost", search: "" },
    HA_LS: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }, tab: "play" };
  if (o.db) ctx.db = db;
  if ("howe" in o) ctx.HA_IS_HOWE = o.howe;
  if (o.roster) ctx.ROSTER_DEF = o.roster;
  if (o.pin) ctx.APP_PIN = o.pin;
  ctx.window = ctx; vm.createContext(ctx); vm.runInContext(src, ctx, { filename: "play.js" });
  const run = e => vm.runInContext(e, ctx);
  return { ctx, doc, writes, subs, store, run, feed: (p, v) => subs[p] && subs[p]({ val: () => v }) };
}

// her constants, read from play.js's own lines (no names typed here)
const lit = n => { const i = SRC.indexOf("const " + n + "="); const j = SRC.indexOf("\n", i); const c = {}; vm.createContext(c); return vm.runInContext("(" + SRC.slice(i + n.length + 7, j).replace(/;\s*(\/\/.*)?$/, "") + ")", c); };
const KLVL = lit("PL_KLVL"), FDESC = lit("PL_FDESC"), SHELF = lit("PL_SHELFTAGS"), LABELS = lit("PL_LABELS"), CAT = lit("PL_CATALOG");
const HOWE_KIDS = Object.keys(KLVL);
const CODES = [...new Set(Object.keys(FDESC).concat(SHELF.map(t => t[0]), CAT.map(c => c.id), CAT.map(c => c.loc), Object.keys(LABELS)))];

// ── 1. Howe's School Room: identical to the control ───────────────────────────────────────────────────────────────────
console.log("\n# Howe's School Room is exactly the control");
const OWNER_STEPS = [
  'renderPlay(document.getElementById("content"))',
  'plSetKid("__K0")',
  'plSetMode("bins")', 'plLocF="T1";plRender()', 'plKidF="__K0";plRender()',
  'plSetMode("act")', 'plActSearch="tower";plRender()', 'plActSearch="";plActCatSel="magna";plRender()', 'plActSheet(PL_ACTS[0].id)', 'plPlayPick(PL_ACTS[0].id,"__K1")',
  'plWiz(1)', 'plWizKid="__K0";plWiz(2)', 'plWizMood="build";plWiz(3)', 'plWizLvl=2;plWizGo()', 'plWizGo()',
  'plSetMode("do")', 'plPickIntent("build")', 'plSetMode("home")',
  'plSetMode("mom")', '_plMomOk=true;plSetMode("mom")', 'plMomTab="room";plRender()', 'plMomTab="stations";plRender()', 'plMomTab="labels";plRender()', 'plMomTab="stats";plRender()',
];
const PLAYDATA = { checkouts: { "MAG-1A": { kid: "__K0", at: 1 } }, stations: { F1: { identity: "MAGNET", setup: 1, claim: { by: "__K1", since: 2 } } }, status: {}, plPlays: { p1: { kid: "__K0", act: "a1", t: "x", at: 3, done: false } } };
function ownerRun(src, o) {
  const B = boot(src, o), out = [], k = o.kids, fill = s => s.replace(/__K(\d)/g, (m, n) => k[+n]);
  OWNER_STEPS.forEach((s, i) => {
    try { B.run(fill(s)); } catch (e) { out.push("THROW " + s + " " + e.message); }
    if (i === 0 && o.db) B.feed("play", JSON.parse(fill(JSON.stringify(PLAYDATA))));
    out.push(B.doc.snap());
  });
  return { out, writes: JSON.stringify(B.writes) };
}
const MADEUP = [{ id: "wren", name: "Wren", color: "#1e3a5f", schoolAge: true }, { id: "arlo", name: "Arlo", color: "#2d5a3d", schoolAge: true }, { id: "pip", name: "Pip", color: "#c45e1a", schoolAge: false }];
[["no family flag (reads as Howe), no roster (play.js's own list), no database", { kids: HOWE_KIDS }],
 ["HA_IS_HOWE true, a roster, with a database", { howe: true, db: true, roster: MADEUP, kids: ["wren", "arlo"] }],
 ["HA_IS_HOWE true, a roster, no database", { howe: true, roster: MADEUP, kids: ["arlo", "pip"] }]].forEach(([nm, o]) => {
  const A = ownerRun(SRC, o), C = ownerRun(CONTROL, o);
  const diff = A.out.findIndex((s, i) => s !== C.out[i]);
  ok(nm + ": all " + OWNER_STEPS.length + " steps draw the same page as the control", diff < 0 && A.out.length === C.out.length, diff >= 0 ? OWNER_STEPS[diff] : "");
  ok(nm + ": same database writes as the control", A.writes === C.writes);
  ok(nm + ": nothing threw", !A.out.some(s => /^THROW/.test(s)), A.out.filter(s => /^THROW/.test(s)));
});
{ const o = { howe: true, db: true, roster: MADEUP, kids: ["wren", "arlo"] }, A = ownerRun(FULL, o), C = ownerRun(SRC, o);   // 🎯 ACTTIME: the whole file
  ok("🎯 ACTTIME in: Howe's School Room draws the same in all " + OWNER_STEPS.length + " steps and writes the same (📅 Plan it is Mom's only)", JSON.stringify(A.out) === JSON.stringify(C.out) && A.writes === C.writes && !A.out.some(s => /^THROW/.test(s)));
  ok("🎯 ACTTIME taken out: no trace of it is left in the file these checks run on", !/ACTTIME|plActPlanBtn|plActApi/.test(SRC) && /plActApi/.test(FULL)); }
{ const B = boot(SRC, { howe: true }); B.run('renderPlay(document.getElementById("content"))'); const t = B.doc.text();
  ok("Howe still sees the Toys/Books tabs, Stations, Bins and the 👩 button", /🧸 Toys/.test(t) && /🎪 Stations/.test(t) && /🧺 Bins/.test(t) && /plSetMode\('mom'\)/.test(t) && !/🧰 What we have/.test(t)); }

// ── index.html: the name of the page ──────────────────────────────────────────────────────────────────────────────────
console.log("\n# the page's name");
function pageBits(idx, fam) {
  const line = n => { const i = idx.indexOf(n); if (i < 0) throw new Error("missing " + n); return idx.slice(i, idx.indexOf("\n", i)); };
  const c = { window: { HA_FAMILY: fam }, HA_LS: { getItem: () => null } }; vm.createContext(c);
  vm.runInContext("const HA_IS_HOWE = !(window.HA_FAMILY&&window.HA_FAMILY.familyId&&window.HA_FAMILY.familyId!==\"howe\");\n" + line("const PAGE_KEYS=") + "\n" + line("const PAGE_LABEL=") + "\n" + line("const PAGE_DEFAULT=") + "\n" + line("let PAGES=") + "\n" + line("function pageOn(k)") + "\n" +
    "var __tab={style:{},textContent:'School Room'}; var document={querySelector:function(q){ return /\"play\"/.test(q)?__tab:null; }};\n" +
    line("PAGE_KEYS.forEach(k=>{ const b=document.querySelector('.nav-tab[data-tab=\"'+k+'\"]');") + "\n" +
    "this.__r={label:PAGE_LABEL.play, def:PAGE_DEFAULT.play, on:pageOn('play'), tab:__tab.textContent, shown:__tab.style.display};", c);
  return c.__r;
}
const NEWFAM = { familyId: "ridge", familyName: "Ridge" };
{ const H = pageBits(IDX, undefined), HC = pageBits(IDX_CONTROL, undefined), N = pageBits(IDX, NEWFAM), NC = pageBits(IDX_CONTROL, NEWFAM);
  ok("Howe: \"School Room\" in Settings ▸ Pages and on the tab — same as the control", JSON.stringify(H) === JSON.stringify(HC) && H.label === "School Room" && H.tab === "School Room", H);
  ok("another family: the page is named \"Activities\" in Settings ▸ Pages and on the tab", N.label === "Activities" && N.tab === "Activities", N);
  ok("another family: the page stays OFF by default (same default as the control) and its tab is hidden", N.def === false && NC.def === false && N.on === false && N.shown === "none" && H.def === true, [N, NC]);
  { const row = (idx, fam) => { const i = idx.indexOf('pageOn("play")?_hqRow("play"'), e = idx.slice(i, idx.indexOf(':""', i) + 3); const c = { window: { HA_FAMILY: fam }, HA_LS: { getItem: () => null } }; vm.createContext(c);
      const ln = n => { const k = idx.indexOf(n); return idx.slice(k, idx.indexOf("\n", k)); };
      return vm.runInContext("const HA_IS_HOWE = !(window.HA_FAMILY&&window.HA_FAMILY.familyId&&window.HA_FAMILY.familyId!==\"howe\");\n" + ln("const PAGE_KEYS=") + "\n" + ln("const PAGE_LABEL=") + "\nfunction pageOn(){ return true; } function _hqRow(){ return JSON.stringify([].slice.call(arguments)); }\n" + e, c); };
    ok("Mom HQ row: Howe's is exactly the control's; another family's reads Activities", row(IDX, undefined) === row(IDX_CONTROL, undefined) && /"School Room","Bins, stations, labels/.test(row(IDX, undefined)) && /"🎯","Activities","Ideas to play/.test(row(IDX, NEWFAM)), [row(IDX, undefined), row(IDX, NEWFAM)]); }
  ok("no family's default changed (PAGE_DEFAULT line untouched)", count(IDX, IDX.slice(IDX.indexOf("const PAGE_DEFAULT="), IDX.indexOf("\n", IDX.indexOf("const PAGE_DEFAULT=")))) === 1 && IDX.indexOf("const PAGE_DEFAULT=") > 0 && IDX_CONTROL.includes(IDX.slice(IDX.indexOf("const PAGE_DEFAULT="), IDX.indexOf("\n", IDX.indexOf("const PAGE_DEFAULT="))))); }

// ── 2. another family ─────────────────────────────────────────────────────────────────────────────────────────────────
const NF_SRC = FAULT ? CONTROL : SRC;
if (FAULT) console.log("\n(PLANYFAM_FAULT: another family runs the CONTROL — the checks below must fail)");
const ROSTER = [{ id: "wren", name: "Wren", color: "#1e3a5f", schoolAge: true, grade: "7" }, { id: "arlo", name: "Arlo", color: "#2d5a3d", schoolAge: true, grade: "4" },
  { id: "mae", name: "Mae", color: "#5b3a8c", schoolAge: true, grade: "2" }, { id: "pip", name: "Pip", color: "#c45e1a", schoolAge: false, grade: "K" },
  { id: "tess", name: "Tess", color: "#0e7490", schoolAge: true }];
const nf = o => boot(NF_SRC, Object.assign({ howe: false, roster: ROSTER, db: true, pin: "2468" }, o || {}));
const H = (B, id) => (B.doc.els[id] || {})._h || "";
const safe = (B, e, d) => { try { return B.run(e); } catch (x) { return d; } };

console.log("\n# another family sees only the four pieces");
{
  const B = nf(); try { B.run('renderPlay(document.getElementById("content"))'); } catch (e) {}
  const t = B.doc.text(), ids = Object.keys(B.doc.els);
  ok("the page draws (Ideas · Find me something · What we have)", /🎯 Ideas/.test(t) && /🧙 Find me something/.test(t) && /🧰 What we have/.test(t));
  ok("no room, shelves, slots, stations, labels, out-shelf, history, Toys/Books tabs, Mom room tools", !["pl-kidbar", "pl-locbar", "pl-roommap", "pl-home", "pl-stations-strip", "pl-outshelf", "pl-grid", "pl-histcard", "pl-subtabs", "lib-root", "pl-momview", "pl-intents", "pl-shuffle"].some(i => ids.includes(i)), ids);
  ok("none of the School Room's words", !/Stations|🧺 Bins|School Room|🧸 Toys|📚 Books|Room setup|Labels|check it out|Surprise me/i.test(t), t.slice(0, 300));
  ok("nothing ticked yet = the friendly start, not a list", /Tick what you have/.test(t) && !/Search \d+ ideas/.test(t));
  ok("subscribed to play/have only (no play/*, no photos)", JSON.stringify(Object.keys(B.subs)) === '["play/have"]', Object.keys(B.subs));
  ok("a kid on this device is told to ask Mom", /Ask Mom to tick what you have/.test(t));
}

console.log("\n# 🧰 What we have — Mom only, one leaf a tap, nothing in dry-run");
{
  const B = nf(); safe(B, 'renderPlay(document.getElementById("content"))');
  safe(B, 'plNfGo("have")');
  ok("not Mom: 🧰 asks for the Admin Code", /Enter Admin Code/.test(H(B, "pl-shbody")));
  safe(B, 'plHaveSet("magtiles")');
  ok("not Mom: a tap writes nothing and ticks nothing", B.writes.length === 0 && !safe(B, 'plHave.magtiles', false));
  safe(B, 'plMomPinTry("2468")');
  ok("the Admin Code opens What we have (no School Room Mom view)", /🧰 What we have/.test(H(B, "pl-nf")) && /Building bricks/.test(H(B, "pl-nf")) && !B.doc.els["pl-momview"]);
  const kinds = safe(B, 'plAnyFam.kinds', []);
  ok("the check-off lists every kind in store words (38 toys + 12 no-toy switches)", kinds.length === 50 && kinds.filter(k => k[2] === "none").length === 12);
  safe(B, 'plHaveSet("magtiles")'); safe(B, 'plHaveSet("cooking")'); safe(B, 'plHaveSet("magtiles")');
  ok("each tap = one leaf at play/have/<kind>: true, then removed", JSON.stringify(B.writes) === JSON.stringify([["play/have/magtiles", true], ["play/have/cooking", true], ["play/have/magtiles", null]]), B.writes);
  safe(B, 'plHaveSet("garage")'); safe(B, 'plHaveSet("../settings")');
  ok("an unknown kind writes nothing", B.writes.length === 3);
  B.feed("play/have", { bricks: true, cooking: true });
  ok("another device's ticks arrive and redraw", safe(B, 'plAnyFam.on("bricks")&&!plAnyFam.on("magtiles")', false) && /✓ Building bricks/.test(H(B, "pl-nf")));
  const D = nf(); safe(D, 'renderPlay(document.getElementById("content"))'); D.run('_plMomOk=true; _dryRun=function(){return true;}'); safe(D, 'plNfGo("have")');
  safe(D, 'plHaveSet("magtiles")');
  ok("dry-run: the tick shows on this screen, nothing is written", D.writes.length === 0 && safe(D, 'plHave.magtiles', false) === true && /✓ Magnetic tiles/.test(H(D, "pl-nf")));
  const L = nf({ db: false }); safe(L, 'renderPlay(document.getElementById("content"))'); L.run('_plMomOk=true'); safe(L, 'plHaveSet("chalk")');
  ok("no database: kept on this device only", L.writes.length === 0 && /"chalk":true/.test(L.store.lib_have || ""));
}

console.log("\n# ideas appear and disappear with the ticks");
{
  const B = nf(); safe(B, 'renderPlay(document.getElementById("content"))'); B.run('_plMomOk=true');
  const shown = () => safe(B, 'plAnyFam.shown().map(x=>x.id)', []);
  ok("nothing ticked → no ideas", shown().length === 0);
  safe(B, 'plHaveSet("magtiles")'); safe(B, 'plNfGo("ideas")');
  const s1 = shown(), h1 = H(B, "pl-nf");
  ok("magnetic tiles ticked → tile ideas, every one needing only magnetic tiles", s1.length > 20 && safe(B, 'plAnyFam.shown().every(x=>plAnyFam.needs(x).every(k=>k==="magtiles"))', false), s1.length);
  ok("the list shows them with a search box and what each uses", /Search \d+ ideas/.test(h1) && /uses: magnetic tiles/.test(h1) && /Tallest tower race/.test(h1));
  ok("an idea that also needs toy cars waits for cars", !s1.includes("a6"));
  safe(B, 'plHaveSet("cars")');
  ok("cars ticked → \"Road for cars\" appears", shown().includes("a6"));
  safe(B, 'plHaveSet("magtiles")');
  ok("magnetic tiles unticked → every tile idea is gone", !shown().includes("a6") && !shown().some(id => safe(B, 'plAnyFam.needs(PL_ACTS.find(x=>x.id==="' + id + '")).includes("magtiles")', true)));
  safe(B, 'plHaveSet("nature")'); safe(B, 'plNfGo("ideas")');
  ok("a no-toy switch brings its ideas (nature walks)", shown().length > 20 && /Magnifying glass walk/.test(H(B, "pl-nf")));
  safe(B, 'plNfFind("cloud")');
  ok("search narrows the list without redrawing the box", /Cloud watching journal/.test(H(B, "pl-nf-list")) && !/Magnifying glass walk/.test(H(B, "pl-nf-list")));
  safe(B, 'plNfFind("");plNfKid="pip";plNfRender()');
  ok("WHO = a K kid → easy ideas only", safe(B, 'plAnyFam.list().every(x=>x.lvl===1)', false) && safe(B, 'plAnyFam.list().length', 0) > 0);
}

// ── 5. no leak ────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n# nothing of Howe's reaches another family");
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MULTI = [...new Set(CAT.map(c => c.name).concat(Object.values(LABELS).map(l => l[1])).filter(s => /\s/.test(s.trim())))];
const HYPH = [...new Set(CAT.map(c => c.name).concat(Object.values(LABELS).map(l => l[1])).join(" ").split(/\s+/).map(p => p.replace(/[^A-Za-z'’-]+$/, "")).filter(p => /-[A-Z]/.test(p)))];
// what she reads: tags dropped (an onclick's inner id is not text), a box's hint kept
const seen = h => String(h).replace(/<\/(div|button|h2|h3|span|b)>/g, " ¦ ").replace(/<[^>]*\splaceholder="([^"]*)"[^>]*>/g, " $1 ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");
function leaks(html, own) {
  const hit = [], text = seen(html);
  if (own) { CODES.forEach(c => { if (new RegExp("(?<![A-Za-z0-9])" + reEsc(c) + "(?![A-Za-z0-9])").test(html)) hit.push("in the html:" + c); });
    HOWE_KIDS.forEach(c => { if (new RegExp("(?<![A-Za-z0-9])" + reEsc(c) + "(?![A-Za-z0-9])", "i").test(html)) hit.push("in the html:" + c); }); }
  HOWE_KIDS.forEach(k => { if (new RegExp("(?<![A-Za-z])" + reEsc(k) + "(?![A-Za-z])", "i").test(text)) hit.push("kid:" + k); });
  CODES.forEach(c => { if (new RegExp("(?<![A-Za-z0-9])" + reEsc(c) + "(?![A-Za-z0-9])").test(text)) hit.push("code:" + c); });
  MULTI.concat(HYPH).forEach(p => { if (new RegExp("(?<![A-Za-z0-9])" + reEsc(p.trim()).replace(/\s+/g, "\\s+") + "(?![A-Za-z0-9])", "i").test(text)) hit.push("name:" + p); });
  if (/play_img\/|<img/i.test(text)) hit.push("photo");
  if (own && (own.re.test(text) || own.codeRe.test(text))) hit.push("owner word:" + ((text.match(own.re) || text.match(own.codeRe) || [""])[0]));
  return hit;
}
{
  const B = nf(); safe(B, 'renderPlay(document.getElementById("content"))'); B.run('_plMomOk=true');
  const own = safe(B, 'plAnyFam.owner()', null);
  ok("the owner-word list is read from play.js: her kids, slot codes, names (" + (own ? own.words.length + " words, " + own.phrases.length + " phrases, " + own.codes.length + " codes" : "missing") + ")",
    !!own && HOWE_KIDS.every(k => own.kids.includes(k)) && CODES.every(c => own.codes.includes(c)) && MULTI.every(p => own.phrases.includes(p.trim())));
  // a nickname word never written in lower case in her ideas, label lines or the check-off is a name — it must be on the list
  const lowWords = new Set((safe(B, 'PL_ACTS.map(x=>x.t+" "+x.d).concat(plAnyFam.kinds.map(r=>r[1].toLowerCase())).join(" ")', "") + " " + Object.values(LABELS).map(l => l[2]).join(" ")).split(/[^A-Za-z0-9'’]+/).filter(w => /^[a-z]/.test(w)));
  const nameWords = [...new Set(Object.values(LABELS).map(l => l[1]).concat(CAT.map(c => c.name)).join(" ").split(/[^A-Za-z0-9'’]+/).filter(w => w.length >= 3 && /[A-Za-z]/.test(w)))]
    .filter(w => { const l = w.toLowerCase(); return !lowWords.has(l) && !lowWords.has(l.replace(/s$/, "")) && !lowWords.has(l + "s"); });
  const missing = own ? nameWords.filter(w => !own.re.test(w)) : nameWords;
  ok("every bin-name / nickname word never used in lower case is caught (" + nameWords.length + ")", missing.length === 0, missing);
  // every kind and switch on: the whole page, every card, the picker
  safe(B, 'plAnyFam.kinds.forEach(function(r){ if(!plAnyFam.on(r[0])) plHaveSet(r[0]); })');
  safe(B, 'plNfGo("ideas")');
  let text = B.doc.text();
  const cards = safe(B, 'plAnyFam.shown().map(plAnyFam.card).join(" ")', "");
  text += " " + cards;
  safe(B, 'plNfGo("have")'); text += " " + H(B, "pl-nf");
  ["plWiz(1)", 'plNfWizKid="wren";plWiz(2)', 'plNfWizMood="build";plWiz(3)'].forEach(s => { safe(B, s); text += " " + H(B, "pl-shbody"); });
  for (let l = 1; l <= 3; l++) for (const m of ["build", "create", "pretend", "wheels", "math", "science", "puzzle", "chill", "move", "read"]) for (let n = 0; n < 6; n++) { safe(B, 'plNfWizMood="' + m + '";plNfWizLvl=' + l + ';plWizGo()'); text += " " + H(B, "pl-shbody"); }
  const n = safe(B, 'plAnyFam.shown().length', 0);
  ok("with everything ticked another family can see " + n + " ideas", n > 500);
  const L = leaks(text, own);
  ok("no Howe kid, room/shelf word, slot code, bin name, nickname or bin photo anywhere on the page, cards or picker", L.length === 0 && text.length > 100000, L.slice(0, 20));
  ok("no idea keyed to one of her kids, no combo, no bin check-out", safe(B, 'plAnyFam.shown().every(x=>!x.kid&&!x.combo)', false) && !/plConfirmPlay|plCo\(|Check it out|Grab this bin|📍/.test(text));
  ok("activity kinds use plain names (no Magna-Tiles / Duplo chip)", !/Magna-Tiles|Duplo|Circle Stickers/.test(text) && /Magnetic tiles/.test(text) && /Big bricks/.test(text));
  // the filter is what keeps them out: the same ideas WITHOUT it leak (so the check above can see a leak)
  const raw = safe(B, 'PL_ACTS.filter(x=>plAnyFam.needs(x)).map(x=>x.t+" "+plAnyFam.desc(x)+" "+x.d).join(" ")', "");
  const rawHits = leaks(raw, own);
  ok("without the filter the same ideas DO leak (kid, name, brand): the check can see one", rawHits.some(h => /^kid:/.test(h)) && rawHits.some(h => /^name:/.test(h)) && rawHits.some(h => /^owner word/.test(h)), rawHits.slice(0, 8));
  // a made-up leak is caught
  ok("a made-up idea naming her shelf or brand is caught by the filter", safe(B, '!plAnyFam.clean("Put it back on the Kallax")&&!plAnyFam.clean("Race the Hot Wheels")&&!plAnyFam.clean("Grab bin F2")&&plAnyFam.clean("Build the tallest tower")', false));
}

// ── 4. the needs tables ───────────────────────────────────────────────────────────────────────────────────────────────
console.log("\n# the needs tables");
{
  const B = nf();
  const bins = safe(B, 'plAnyFam.bins', {}), cats = safe(B, 'plAnyFam.cats', {}), kinds = safe(B, 'plAnyFam.kinds.map(r=>r[0])', []);
  ok("every one of the 71 bins has an answer (a plain kind or owner-only)", CAT.length === 71 && CAT.every(c => c.id in bins) && Object.values(bins).every(k => k === "" || kinds.includes(k)), CAT.filter(c => !(c.id in bins)).map(c => c.id));
  const acat = lit("PL_ACAT");
  ok("every one of the 21 activity kinds has an answer, all real kinds", acat.length === 21 && acat.every(k => Array.isArray(cats[k.id]) && cats[k.id].every(x => kinds.includes(x))));
  ok("every idea's needs are real kinds", safe(B, 'PL_ACTS.every(x=>{const n=plAnyFam.needs(x); return !n||n.every(k=>plAnyFam.kinds.some(r=>r[0]===k));})', false));
  ok("a bin idea for another family names the plain kind, not her bin", safe(B, 'plAnyFam.desc(PL_ACTS.find(x=>x.id==="i_MAG-1A_0"))', "") === "With your magnetic tiles.");
}

// ── pinned: what another family can see did not move when the lookbehinds came out (hub review 2026-12-03) ─────────────
console.log("\n# pinned: no regex lookbehind, same ideas, same owner words");
{
  // Why: a lookbehind (?<= / ?<!) is a SYNTAX ERROR on Safari before 16.4. In a regex literal it stops the whole of play.js
  // loading on an older iPad or TV browser — the owner's School Room dead too; built with new RegExp it throws on first use.
  // Nothing else in the app uses it. So: none, anywhere in play.js or index.html.
  ok("no regex lookbehind in play.js or index.html", !SRC.includes("(?<") && !IDX.includes("(?<"), [count(SRC, "(?<"), count(IDX, "(?<")]);
  const crypto = require("crypto"), sha = s => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);
  const B = nf();
  const ids = safe(B, 'plAnyFam.pool().map(x=>x.id).join(",")', ""), needs = safe(B, 'PL_ACTS.map(x=>x.id+":"+(plAnyFam.needs(x)||["-"]).join("+")).join("|")', "");
  const dirty = safe(B, 'PL_ACTS.filter(x=>!plAnyFam.clean(x.t+" "+x.d)).map(x=>x.id).join(",")', "");
  ok("the pool is the same 644 ideas (ids checksum fa96323e4118, as at a9e3f6cf)", ids.split(",").length === 644 && sha(ids) === "fa96323e4118", sha(ids));
  ok("every idea's needs are the same (checksum 9dc415f77782)", sha(needs) === "9dc415f77782", sha(needs));
  ok("the owner-word filter hits the same 842 idea texts (checksum 6845a9d54e1c)", dirty.split(",").length === 842 && sha(dirty) === "6845a9d54e1c", sha(dirty));
  const o = safe(B, 'plAnyFam.owner()', { words: [], phrases: [], codes: [], kids: [] });
  ok("the owner words are the same 24 (+ her 4 kids by their own list), 86 phrases, 168 codes",
    o.words.join(",") === "arty,botley,brainometry,brio,clixo,closest,doh,duplo,dynamo,easter,genius,geostix,hape,junior,k'nex,kallax,lego,magna,makedo,outbox,tegu,tinkertoy,toybox,wise"&& HOWE_KIDS.every(k => o.kids.includes(k)) && o.kids.length === 4 && o.phrases.length === 86 && o.codes.length === 168, o.words);
  ok("\"not after\" rows: energy balls are food, pattern blocks are not wooden blocks", JSON.stringify(safe(B, '["a98","e51","a28","e30"].map(id=>plAnyFam.needs(PL_ACTS.find(x=>x.id===id)).join("+"))', [])) === JSON.stringify(["cooking", "puzzles+counting", "sand", "blocks+balls"]));
}

// ── the example family (the other mom's answers 2026-12-03; no names) ──────────────────────────────────────────────────
console.log("\n# the example family");
const HAS = ["bricks", "bigbricks", "magtiles", "marble", "track", "figures", "dolls", "cars", "kitchen", "puppets", "dough", "sand", "stickers", "crayons", "paint", "craft", "fuse", "sewing", "cardboard",
  "puzzles", "boardgames", "cards", "balls", "ropes", "bikes", "chalk", "climb", "sandbox", "cooking", "nature", "quiet", "pretend", "movement", "helping"];
const NOT = ["blocks", "rods", "dressup", "water", "beads", "fidgets", "robot", "science", "garden", "writing"];
{
  const B = nf(); safe(B, 'renderPlay(document.getElementById("content"))');
  B.feed("play/have", Object.fromEntries(HAS.map(k => [k, true])));
  const n = safe(B, 'plAnyFam.shown().length', 0), all = safe(B, 'plAnyFam.pool().length', 0);
  console.log("    (she can see " + n + " of the " + all + " ideas another family could ever see; " + safe(B, 'PL_ACTS.length', 0) + " in the School Room)");
  ok("her ticks show 431 ideas", n === 431, n);
  ok("no shown idea needs a thing she does not have", safe(B, 'plAnyFam.shown().every(x=>plAnyFam.needs(x).every(k=>' + JSON.stringify(HAS) + '.includes(k)))', false) && safe(B, 'plAnyFam.shown().every(x=>!plAnyFam.needs(x).some(k=>' + JSON.stringify(NOT) + '.includes(k)))', false));
  ok("the pool another family can ever see is 644 ideas", all === 644, all);
}

// ── 6. the picker with a made-up roster ───────────────────────────────────────────────────────────────────────────────
console.log("\n# the picker");
{
  const B = nf(); safe(B, 'renderPlay(document.getElementById("content"))');
  safe(B, 'plWiz(1)');
  ok("nothing ticked: the picker says to tick first", /Tick what you have first/.test(H(B, "pl-shbody")));
  B.feed("play/have", Object.fromEntries(HAS.map(k => [k, true])));
  safe(B, 'plWiz(1)'); const s1 = H(B, "pl-shbody");
  ok("who is playing = the family's own kids", ROSTER.every(k => s1.includes(">" + k.name + "<")) && !HOWE_KIDS.some(k => new RegExp(k, "i").test(s1)));
  ok("no bin-return levels (🌱 ⭐ 👑) on the faces", !/🌱|⭐|👑/.test(s1));
  safe(B, 'plNfWizKid="wren";plWiz(2)'); ok("what sounds fun, Wren?", /What sounds fun, Wren\?/.test(H(B, "pl-shbody")));
  const lv = kid => { safe(B, 'plNfWizKid="' + kid + '";plWiz(3)'); const h = H(B, "pl-shbody"); return [1, 2, 3].filter(l => new RegExp('background:#e07b2a" onclick="plNfWizLvl=' + l + ';').test(h)); };
  ok("7th grade → levels 2–3 marked", JSON.stringify(lv("wren")) === "[2,3]", lv("wren"));
  ok("4th grade → 2–3 · 2nd grade → 1–2 · K → 1", JSON.stringify(lv("arlo")) === "[2,3]" && JSON.stringify(lv("mae")) === "[1,2]" && JSON.stringify(lv("pip")) === "[1]");
  ok("no grade on the roster → nothing marked, Mom picks", lv("tess").length === 0 && /Pick the size that fits today/.test(H(B, "pl-shbody")));
  safe(B, 'plNfWizKid="mae";plNfWizMood="create";plNfWizLvl=1;plWizGo()'); const g = H(B, "pl-shbody");
  const id = safe(B, 'plNfWizLast', null);
  ok("an idea comes back from what she has, at that size, with no bin to fetch", !!id && safe(B, 'plAnyFam.shown().some(x=>x.id===plNfWizLast&&x.lvl===1)', false) && /for <span class="badge"[^>]*>Mae</.test(g) && /Show me another/.test(g) && !/Check it out|📍/.test(g));
  ok("the picker writes nothing", B.writes.length === 0);
}

console.log("\n" + pass + " passed, " + fail + " failed" + (FAULT ? "  (fault run: failures expected)" : ""));
process.exit(fail ? 1 : 0);

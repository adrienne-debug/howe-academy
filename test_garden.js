/*
 * Node tests for 🌱 Garden — the page (plan steps 1 and 2 of PLAN_garden_2026-12-01.md; her ask 2026-12-01: "making sure the seeds are
 * started and when they need to be started is going to be the most important thing … the greenhouses, if they're heated versus
 * unheated, matters as well"; "your picks are great"; "remember other people have the other things"): garden.js + its hooks in
 * index.html (Mom's Day ▸ 🌱 Garden, Dad's Day ▸ 🌱 Garden, Home Base 🔴 NOW).
 *   · nothing is read, loaded or written before the page or the NOW line asks; the NOW line reads garden/picks first and stops
 *     there for a family with no picks; the big files load only then, the extra-crops file only when asked for
 *   · Mom, or Dad on his own link: a kid's device, a TV and anyone else get nothing; Dad does ✓ Started / 💤, Mom sets the plan
 *   · put(): one record per call, only garden/place · picks/<id> · dates/<id>/<key> · plantings/<id> · snooze/<id>/<key>;
 *     ?dryrun=1 writes nothing
 *   · every setup (nothing owned · light shelf only · unheated · unheated + row cover · each heated level · frames and covers only)
 *     draws This week and every card, and they differ where they should (a warm house shows the January tomato sowing)
 *   · a date change: one month-day record, "yours" with the original beside it, the indoor row moves with it, ↩ Put back removes
 *     exactly that record; ✓ Started and 💤 write one record each and the line leaves the list; ↩ Undo removes it
 *   · badges: no row that isn't NC State's own date ever shows ✅ NC State (the extra crops above all)
 *   · plain words; a new family has nothing ticked; the index.html block reads nothing, listens to nothing, sets no timer
 *   · GARDENSTEPS (2026-12-01): gardenflow.js only for a family with a planting; 🌱 Growing now (next step, one-field marks,
 *     ↩, Dad yes, kids no, dry run); the chain in every setup and way of starting; NOW; one whole New-Year window; misses
 * Made-up family (no names needed) and a made-up ZIP. Dates are passed in; the clock is never read.
 *   run:  node test_garden.js
 */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 600) + ")" : "")); } }
const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
const SRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
const INDEX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const B0 = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X0 = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const HARD = /transplant|direct[- ]?sow|direct[- ]?seed|germinat/i;

// ── a fresh sandbox each time: a stub db that records writes / listens / onces, a stub document that records <script>s ──
function boot(o) {
  o = o || {};
  const S = { writes: [], listens: [], offs: [], onces: [], fns: {}, scripts: [], repaints: 0, upd: null, mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-01" };
  const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } });
  const nodes = {};
  const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
    head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
  const db = o.noDb ? null : { ref(p) { const P = p === undefined ? "" : p; return {
    set(v) { S.writes.push({ op: "set", path: P, val: clone(v) }); }, update(v) { S.writes.push({ op: "update", path: P, val: clone(v) }); return S.upd ? S.upd(v) : undefined; },
    remove() { S.writes.push({ op: "remove", path: P }); }, push(v) { S.writes.push({ op: "push", path: P }); },
    on(ev, fn) { S.listens.push(P); S.fns[P] = fn; }, off(ev, fn) { S.offs.push(P); if (S.fns[P] === fn) delete S.fns[P]; }, once(ev, fn) { S.onces.push(P); } }; } };
  const LS = {};
  const ctx = { console: { log() {}, warn() {} }, Date, Math, JSON, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
    gwShowToast() {}, giftNowRepaint() { S.repaints++; }, HA_LS: { getItem: k => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } },
    tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(SRC, ctx, { filename: "garden.js" });
  S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content");
  S.serve = (p, v) => { const f = S.fns["garden/" + p]; if (f) f({ val: () => clone(v) }); return !!f; };
  S.serveAll = d => ["place", "picks", "dates", "plantings", "snooze"].forEach(k => S.serve(k, (d || {})[k] === undefined ? null : d[k]));
  S.load = () => { let n = 0; S.scripts.filter(e => !e.done).forEach(e => { e.done = true; n++; const f = e.src.split("?")[0]; vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); return n; };
  S.files = () => S.scripts.map(e => e.src.split("?")[0]);
  S.open = (role) => { ctx.renderGarden(S.root, "<nav/>", role); return S.root.innerHTML; };
  S.html = () => S.root.innerHTML;
  return S;
}
// a page that is open and loaded, with data set straight in (no listener round trip)
function ready(d, o) {
  const S = boot(o); S.open(o && o.role); S.load(); S.serveAll(d); S.load(); S.T.setData(d || {}); S.T.reset(); S.T.draw(); S.writes.length = 0; return S;
}
const SETUPS = {
  "nothing owned": {},
  "light shelf only": { shelf: true },
  "unheated": { gh: "unheated" },
  "unheated + row cover inside": { gh: "unheated", cover: "ag30" },
  "kept 35": { gh: "35" }, "kept 45": { gh: "45" }, "kept 60": { gh: "60", shelf: true, mat: true },
  "frames and covers only": { frame: true, tunnel: true, wow: true, jugs: true },
};
const ALL56 = {}; B0.crops.forEach(c => { ALL56[c.id] = { on: true }; });
const SOME_X = ["edamame", "tatsoi", "celeriac", "broccoli-raab", "rhubarb", "bay-laurel"];
const ALLPICKS = Object.assign({}, ALL56); SOME_X.forEach(id => { ALLPICKS[id] = { on: true }; });
const sureChunks = h => h.split('data-sure="').slice(1).map(c => ({ sure: c.slice(0, c.indexOf('"')), body: c }));
const ncsLeak = h => sureChunks(h).filter(c => c.body.indexOf("gdn-b ncs") >= 0 && c.sure !== "ncs").map(c => c.sure + ": " + c.body.slice(0, 160));

console.log("\n# nothing before the page or the NOW line asks");
{
  const S = boot();
  ok("loading garden.js reads nothing, writes nothing, loads nothing", S.listens.length === 0 && S.onces.length === 0 && S.writes.length === 0 && S.scripts.length === 0);
  ok("it hands the app renderGarden and gardenNowLines, and the test hooks", typeof S.ctx.renderGarden === "function" && typeof S.ctx.gardenNowLines === "function" && !!S.T);
}

console.log("\n# who: Mom, or Dad on his own link — a kid's device, a TV, anyone else gets nothing");
{
  const K = boot({ mom: false });
  const h = K.open();
  ok("not Mom, not Dad's link (a kid's device, the TV): '🔒 Mom and Dad only', nothing read or loaded", /Mom and Dad only/.test(h) && K.listens.length === 0 && K.scripts.length === 0);
  ok("… and the NOW line answers nothing and reads nothing there", K.ctx.gardenNowLines().n === 0 && K.listens.length === 0);
  const M = boot(); M.open();
  ok("Mom opens it: listeners on garden/place, picks, dates, plantings, snooze, and (🫘 Seeds, GARDENSEEDS 2026-12-02) seeds, seedplaces, seedneed, and (✏️ own crops, GARDENOWN 2026-12-02) mycrops, and (📋 own steps, GARDENOWNSTEPS 2026-12-02) steps, stepoff, stepwhen, stepdone, and (🧺 Spaces, GARDENSPACESPAGE 2026-12-02) spaces, and (⏱ Work and weeds, GARDENWORKHOOK 2026-12-03) log — and only there", M.listens.slice().sort().join() === "garden/dates,garden/log,garden/mycrops,garden/picks,garden/place,garden/plantings,garden/seedneed,garden/seedplaces,garden/seeds,garden/snooze,garden/spaces,garden/stepdone,garden/stepoff,garden/steps,garden/stepwhen", M.listens);
  ok("… and the three base files load (crop table, date engine, greenhouse rules) — not the extra crops", M.files().sort().join() === "gardengh.js,gardenpack_nc_central.js,gardenstart.js", M.files());
  M.open();
  ok("re-opening adds no listener and loads nothing again", M.listens.length === 15 && M.scripts.length === 3);
  ok("while the files and data come in it says it is opening", /Opening the garden/.test(M.html()));
  M.load(); M.serveAll({});
  ok("then This week, with the friendly start for a family with no picks", /Pick the crops you want to grow/.test(M.html()) && /gdnSec\('crops'\)/.test(M.html()));
  ok("opening it wrote nothing", M.writes.length === 0);
  // GARDENHARVESTPAGE 2026-12-03: the tab bar settled for six, and 🥕 Harvest reads and loads only for itself; GARDENMONEYHOOK 2026-12-03: 💰 Money right after it
  ok("the tabs, in order: 📅 This week · 🌱 Crops · 🫘 Seeds · 🥕 Harvest · 💰 Money · ⚙ My garden", M.T.TABS.map(t => t[1]).join(" · ") === "📅 This week · 🌱 Crops · 🫘 Seeds · 🥕 Harvest · 💰 Money · ⚙ My garden" && (M.html().match(/class="gdn-tab[ "]/g) || []).length === 6, M.T.TABS);
  ok("the tab bar: three across on a phone, one row on a wider screen, no label wrapping inside a tab", /\.gdn-tab\{flex:1 0 calc\(33\.333% - 4px\);min-width:0;[^}]*white-space:nowrap;overflow:hidden;text-overflow:ellipsis\}/.test(SRC) && /@media \(min-width:720px\)\{\.gdn-tabs\{flex-wrap:nowrap\}\.gdn-tab\{flex:1 1 0;font-size:13px\}\}/.test(SRC));
  ok("This week reads no garden/harvest or garden/money/prices and loads no gardenharvest.js", M.listens.every(p => p !== "garden/harvest" && p !== "garden/money/prices") && M.files().indexOf("gardenharvest.js") < 0);
  M.ctx.gdnSec("harvest");
  ok("🥕 Harvest: two more listeners (garden/harvest, garden/money/prices) and gardenharvest.js, once", M.listens.length === 17 && M.listens.slice(15).sort().join() === "garden/harvest,garden/money/prices" && M.files().filter(f => f === "gardenharvest.js").length === 1, [M.listens.slice(15), M.files()]);
  M.ctx.gdnSec("week"); M.ctx.gdnSec("harvest");
  ok("…and only once", M.listens.length === 17 && M.files().filter(f => f === "gardenharvest.js").length === 1);
  M.ctx.gdnSec("week");
  const D = boot({ mom: false, kiosk: true }); D.open("dad");
  ok("Dad's own link opens it (role dad), with the same listeners", D.T.role() === "dad" && D.listens.length === 15 && !/Mom and Dad only/.test(D.html()));
  const MD = boot(); MD.open("dad");
  ok("Mom opening the Dad's Day door sees Dad's role", MD.T.role() === "dad");
}

console.log("\n# the 🔴 NOW line: garden/picks first, and nothing more for a family with no picks");
{
  const S = boot();
  ok("before picks are in: nothing to show", S.ctx.gardenNowLines().n === 0);
  ok("… and the ONLY read is a listener on garden/picks", S.listens.join() === "garden/picks" && S.scripts.length === 0, S.listens);
  S.serve("picks", null);
  ok("no picks: still only garden/picks; no big file is loaded; nothing to show", S.ctx.gardenNowLines().n === 0 && S.listens.join() === "garden/picks" && S.scripts.length === 0);
  S.ctx.gardenNowLines();
  ok("asking again adds nothing", S.listens.length === 1);
  const P = boot({ today: "2027-02-20" }); P.ctx.gardenNowLines();
  P.serve("picks", { tomato: { on: true }, pepper: { on: true }, "onion-bulb": { on: true }, cabbage: { on: true } });
  ok("a family with picks: then the other four nodes and the three base files", P.listens.length === 5 && P.files().sort().join() === "gardengh.js,gardenpack_nc_central.js,gardenstart.js", [P.listens, P.files()]);
  P.load(); P.serve("place", { pack: "nc-central", has: { shelf: true } }); P.serve("dates", null); P.serve("plantings", null);
  const before = P.repaints; P.serve("snooze", null);
  ok("once everything is in, Home Base is asked to repaint (once)", P.repaints === before + 1, P.repaints);
  const r = P.ctx.gardenNowLines();
  ok("at most 3 lines, each a tap into the Garden page", r.n >= 1 && r.n <= 3 && (r.html.match(/mpGoto\('garden'\)/g) || []).length === r.n, r);
  ok("the lines are plain words for picked crops (tomato and pepper indoors on Feb 20)", /Tomatoes: start indoors under lights now, until/.test(r.html) && /Peppers: start indoors under lights/.test(r.html), r.html);
  ok("a 'later' sowing is never a NOW line", P.T.nowList("2027-02-20").every(i => i.status !== "later"));
  const Lt = ready({ place: { has: { shelf: true } }, picks: { celery: { on: true } } }, { today: "2027-01-10" });
  ok("… even when it is the only line (celery, Jan 10: still time for a later planting, but no NOW line)", Lt.T.weekNow("2027-01-10").later.some(i => i.crop === "celery") && Lt.T.nowList("2027-01-10").length === 0);
  const n0 = P.repaints; P.serve("snooze", null);
  ok("the same data again does not repaint again", P.repaints === n0);
  P.kiosk = true;
  ok("Dad's link gets no NOW line", P.ctx.gardenNowLines().n === 0);
  P.kiosk = false; P.mom = false;
  ok("nor does anyone who isn't Mom", P.ctx.gardenNowLines().n === 0);
  ok("the NOW line wrote nothing", P.writes.length === 0);
}

console.log("\n# put(): one record per call, only garden/'s own records; Mom sets the plan; ?dryrun=1 writes nothing");
{
  const S = ready({});
  const refused = (p, v) => { const n = S.writes.length; return S.T.put(p, v) === false && S.writes.length === n; };
  ok("a whole node is refused (garden, garden/picks, garden/dates, garden/plantings, garden/snooze)", ["garden", "garden/picks", "garden/dates", "garden/plantings", "garden/snooze"].every(p => refused(p, {})));
  ok("a whole crop's dates is refused (garden/dates/tomato)", refused("garden/dates/tomato", {}));
  ok("anything outside garden/ is refused (week, settings, calendar, garden/money)", ["week1/tasks/x", "settings/pages/garden", "calendar/events/x", "garden/money/x", "gardenPhotos/x"].every(p => refused(p, { a: 1 })));
  ok("a deeper path inside a record is refused (garden/picks/tomato/on)", refused("garden/picks/tomato/on", true));
  ok("an odd id is refused (garden/picks/Tomato!)", refused("garden/picks/Tomato!", { on: true }));
  ok("an array or a number is refused", refused("garden/picks/tomato", [1]) && refused("garden/snooze/tomato/seed-spring", 5));
  ok("each allowed path: ONE set at exactly that path", ["garden/place", "garden/picks/tomato", "garden/dates/tomato/plant-spring", "garden/plantings/p1", "garden/snooze/tomato/seed-spring"].every(p => { const n = S.writes.length; S.T.put(p, p === "garden/snooze/tomato/seed-spring" ? "2027-01-01" : { a: 1 }); const w = S.writes[S.writes.length - 1]; return S.writes.length === n + 1 && w.op === "set" && w.path === p; }));
  ok("null = ONE remove at that path", (() => { const n = S.writes.length; S.T.put("garden/picks/tomato", null); const w = S.writes[S.writes.length - 1]; return S.writes.length === n + 1 && w.op === "remove" && w.path === "garden/picks/tomato"; })());
  ok("no write ever goes through update() or to the root", S.writes.every(w => w.op !== "update" && w.path));
  const D = ready({}, { mom: false, kiosk: true, role: "dad" });
  ok("Dad: place, picks and dates are Mom's — refused", ["garden/place", "garden/picks/tomato", "garden/dates/tomato/plant-spring"].every(p => D.T.put(p, { a: 1 }) === false) && D.writes.length === 0);
  ok("Dad: ✓ Started and 💤 records are his to write", D.T.put("garden/plantings/p1", { crop: "tomato" }) && D.T.put("garden/snooze/tomato/seed-spring", "2027-01-01") && D.writes.length === 2);
  const R = ready({});
  R.dry = true;
  ok("?dryrun=1: put() answers yes, writes nothing, and this device still sees it", R.T.put("garden/picks/kale", { on: true }) === true && R.writes.length === 0 && R.T.data().picks.kale.on === true);
}
// GARDENPUT2 (the hub 2026-12-03): put()'s copy of a two-part path goes into ITS OWN node — before, any two-part path landed in gd.place
{
  const P = ready({ place: { pack: "nc-central", has: { shelf: true } }, picks: { kale: { on: true } } });
  ok("put('garden/place', …): this device's copy of place follows, and only place", P.T.put("garden/place", { pack: "nc-central", has: { frame: true } }) && P.T.data().place.has.frame === true && !P.T.data().place.has.shelf && P.T.data().picks.kale.on === true);
  ok("…put('garden/place', null) empties place to null (as the listener does)", P.T.put("garden/place", null) && P.T.data().place === null);
  const GOK2 = new RegExp(SRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1)), body = SRC.match(/const GD_OK=\/\^garden\\\/\((.*)\)\$\/;/)[1], alts = [];
  { let d = 0, cur = ""; for (const ch of body) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "|" && !d) { alts.push(cur); cur = ""; } else cur += ch; } alts.push(cur); }   // top-level choices only
  const two = alts.filter(x => !/\\\//.test(x));
  ok("…no other node relied on the old way: the two-part paths put() takes are garden/place and (GARDENMAPPHOTOHOOK) garden/mapbg", two.join() === "place,mapbg" && GOK2.test("garden/place") && GOK2.test("garden/mapbg") && !GOK2.test("garden/picks") && !GOK2.test("garden/spaces"), two);
  ok("…and the line itself names the node from the path (gd[a[1]]), never gd.place for every two-part path", /if\(a\.length===2\)gd\[a\[1\]\]=val===null\?null:clone\(val\);/.test(SRC) && !/if\(a\.length===2\)gd\.place=/.test(SRC));
}

console.log("\n# every setup draws, and they differ where they should");
{
  let errors = [], hard = [], leaks = [];
  for (const [name, has] of Object.entries(SETUPS)) {
    for (const picks of [{}, { tomato: { on: true }, broccoli: { on: true }, spinach: { on: true }, "onion-bulb": { on: true } }, ALLPICKS]) {
      const S = ready({ place: { pack: "nc-central", has }, picks });
      try {
        const pages = [], take = () => pages.push(S.html());
        S.ctx.gdnSec("week"); take();
        for (const t of ["2026-12-01", "2027-01-20", "2027-03-05", "2027-08-10", "2027-10-20"]) { S.today = t; S.T.draw(); take(); }
        S.ctx.gdnSec("crops"); take(); S.ctx.gdnMoreToggle(); S.load(); S.T.draw(); take();
        S.ctx.gdnSec("mine"); take();
        if (picks === ALLPICKS) for (const id of Object.keys(picks)) { S.ctx.gdnOpen(id); take(); if (!S.T.every()) S.ctx.gdnEvery(); take(); S.ctx.gdnEvery(); S.ctx.gdnBack(); }
        pages.forEach(p => { leaks = leaks.concat(ncsLeak(p).map(x => name + " · " + x)); });
        const h = pages.join("\n");
        if (/undefined|NaN|\[object Object\]/.test(h.replace(/<[^>]*>/g, " "))) errors.push(name + ": a stray undefined/NaN/[object Object]");
        if (HARD.test(h.replace(/<[^>]*>/g, " "))) hard.push(name + ": " + (h.replace(/<[^>]*>/g, " ").match(new RegExp(".{0,60}(" + HARD.source + ").{0,40}", "i")) || [""])[0]);
      } catch (e) { errors.push(name + ": " + (e && e.stack || e).toString().slice(0, 300)); }
      if (S.writes.length) errors.push(name + ": drawing wrote " + S.writes.length);
    }
  }
  ok("every setup × (no picks · a few · all 56 + extras): This week on five dates, Crops, More crops, ⚙, every card both ways — no error, no stray undefined, nothing written", errors.length === 0, errors.slice(0, 4));
  ok("… and no word a beginner wouldn't know (transplant, direct sow, germinate) anywhere on screen", hard.length === 0, hard.slice(0, 4));
  ok("… and no row that isn't NC State's own date shows ✅ NC State", leaks.length === 0, leaks.slice(0, 4));

  const wk = (has, t, picks) => { const S = ready({ place: { pack: "nc-central", has }, picks: picks || { tomato: { on: true } } }); return S.T.weekNow(t); };
  const janTom = w => w.all.some(i => i.crop === "tomato" && i.row.place === "gh" && i.row.act === "sow" && i.row.from === "01-15");
  ok("a warm house (60°F nights) shows the January tomato sowing on Jan 20", janTom(wk({ gh: "60" }, "2027-01-20")));
  ok("… an unheated house does not, nor a cool one, nor one kept just above freezing", !janTom(wk({ gh: "unheated" }, "2027-01-20")) && !janTom(wk({ gh: "unheated", cover: "ag30" }, "2027-01-20")) && !janTom(wk({ gh: "45" }, "2027-01-20")) && !janTom(wk({ gh: "35" }, "2027-01-20")));
  const ghTom = has => { const S = ready({ place: { pack: "nc-central", has } }); return (S.T.rowsOnCard("tomato").gh || []).map(x => x.r.from + "–" + x.r.to + " " + x.r.act).sort().join(); };
  ok("tomato's card, greenhouse: unheated without a cover waits (Mar 18); with a cover inside it opens Feb 20; warm adds the Jan 15 sowing", /03-18–04-14 plant/.test(ghTom({ gh: "unheated" })) && /02-20–03-10 plant/.test(ghTom({ gh: "unheated", cover: "ag30" })) && !/02-20/.test(ghTom({ gh: "unheated" })) && /01-15–02-01 sow/.test(ghTom({ gh: "60" })), [ghTom({ gh: "unheated" }), ghTom({ gh: "60" })]);
  const N = ready({ place: { pack: "nc-central", has: {} } }), Sh = ready({ place: { pack: "nc-central", has: { shelf: true } } });
  ok("no light shelf: the card has no 💡 indoors rows …", !N.T.rowsOnCard("tomato").indoors && !N.T.rowsOnCard("onion-bulb").indoors);
  N.ctx.gdnOpen("tomato");
  ok("… and says how to see them", /Tick a light shelf in ⚙ My garden, or turn on "Show every way"/.test(N.html()));
  N.ctx.gdnEvery();
  ok("… unless 'show every way' is on: then indoors, every greenhouse level, frame, cover, Wall-o-Water and jugs", !!N.T.rowsOnCard("tomato").indoors && ["gh", "cover", "wow", "jugs"].every(p => (N.T.rowsOnCard("tomato")[p] || []).length > 0)
    && ["Unheated (or a hoop house)", "with a row cover inside", "kept just above freezing", "kept cool", "kept warm"].every(l => N.html().indexOf(l) >= 0), Object.keys(N.T.rowsOnCard("tomato")));
  ok("a light shelf: the indoors rows are on the card", (Sh.T.rowsOnCard("tomato").indoors || []).length === 2);
  ok("no shelf → no indoors line on This week; a shelf → there is (tomato, Feb 20)", !wk({}, "2027-02-20").all.some(i => i.row.place === "indoors") && wk({ shelf: true }, "2027-02-20").all.some(i => i.crop === "tomato" && i.row.place === "indoors"));
  const cov = has => wk(has, "2027-01-25", { broccoli: { on: true } }).all.some(i => i.row.place === "cover");
  ok("a low tunnel or row cover outside: broccoli's 'plant under a row cover' line shows on Jan 25 (and not without one)", cov({ tunnel: true }) && !cov({}) && !cov({ gh: "unheated", cover: "ag30" }));
  const fr = has => wk(has, "2027-01-25", { broccoli: { on: true } }).all.some(i => i.row.place === "frame");
  ok("a cold frame: its line shows; without one it doesn't", fr({ frame: true }) && !fr({}));
  ok("frames and covers only: no greenhouse rows anywhere", (() => { const S = ready({ place: { has: SETUPS["frames and covers only"] } }); return !S.T.rowsOnCard("tomato").gh && !S.T.rowsOnCard("spinach").gh; })());
  ok("a house's greenhouse notes are on its card (unheated: 0–3°F warmer at night)", (() => { const S = ready({ place: { has: { gh: "unheated" } } }); S.ctx.gdnOpen("spinach"); return /only about 0–3°F warmer than outside at night/.test(S.html()); })());
}

console.log("\n# a date change: one month-day record, 'yours', the indoor row moves with it, ↩ Put back removes it");
{
  const S = ready({ place: { has: { shelf: true } }, picks: { tomato: { on: true }, pepper: { on: true } } });
  const pep0 = JSON.stringify(S.T.rowsOnCard("pepper"));
  S.ctx.gdnOpen("tomato");
  ok("the card offers ✏️ Change on each row (Mom)", (S.html().match(/gdnEditAsk\(/g) || []).length >= 4);
  S.ctx.gdnEditAsk("tomato", "plant-spring", "04-15", "07-14");
  ok("Change opens two month-day pickers", /id="gdn-efm"/.test(S.html()) && /id="gdn-etd"/.test(S.html()));
  S.ctx.gdnEditSave("04-25", "07-14");
  const w = S.writes;
  ok("Save = exactly ONE write: set garden/dates/tomato/plant-spring", w.length === 1 && w[0].op === "set" && w[0].path === "garden/dates/tomato/plant-spring", w);
  ok("… as month-day (so it repeats every year), by mom, with a time", w[0].val.from === "04-25" && w[0].val.to === "07-14" && w[0].val.by === "mom" && typeof w[0].val.ts === "number" && Object.keys(w[0].val).sort().join() === "by,from,to,ts");
  const plant = S.T.rowsOnCard("tomato").plant.find(x => x.r.key === "plant-spring").r, ind = S.T.rowsOnCard("tomato").indoors.find(x => x.r.key === "indoors-spring").r;
  ok("the row is yours, with NC State's dates kept as the original", plant.sure === "yours" && plant.from === "04-25" && plant.orig.from === "04-15");
  ok("the card shows ✏️ yours, 'Built-in: Apr 15 – Jul 14' and ↩ Put back", /class="gdn-b yours"/.test(S.html()) && /Built-in: Apr 15 – Jul 14/.test(S.html()) && /gdnPutBack\(&#39;tomato&#39;,&#39;plant-spring&#39;\)/.test(S.html()));
  ok("the indoor sowing moved with it (Apr 25 − 8 weeks = Feb 28), still worked out", ind.from === "02-28" && ind.sure === "calc" && ind.orig && ind.orig.from === "02-18", ind);
  ok("another crop is untouched (pepper's card is byte for byte the same)", JSON.stringify(S.T.rowsOnCard("pepper")) === pep0);
  S.writes.length = 0;
  S.ctx.gdnPutBack("tomato", "plant-spring");
  ok("↩ Put back = exactly ONE remove of that record", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/dates/tomato/plant-spring", S.writes);
  ok("… and the row is NC State's again", S.T.rowsOnCard("tomato").plant.find(x => x.r.key === "plant-spring").r.sure === "ncs" && !/class="gdn-b yours"/.test(S.html()));
  S.writes.length = 0; S.ctx.gdnEditAsk("tomato", "plant-spring", "04-15", "07-14"); S.ctx.gdnEditSave("02-30", "07-14");
  ok("a day that isn't real (Feb 30) writes nothing and says so", S.writes.length === 0 && /isn(&#39;|')t a real day/.test(S.html()));
  S.ctx.gdnEditNo();
  const H = ready({ place: { has: { gh: "60" } } });
  H.ctx.gdnEditAsk("tomato", "gh-spring-2-kept60", "01-15", "02-01"); H.ctx.gdnEditSave("01-10", "02-01");
  ok("a greenhouse row's change is saved for that house level (garden/dates/tomato/gh-spring-2-kept60)", H.writes.length === 1 && H.writes[0].path === "garden/dates/tomato/gh-spring-2-kept60");
  ok("… it shows in the warm house", H.T.rowsOnCard("tomato").gh.some(x => x.r.sure === "yours" && x.r.from === "01-10"));
  H.T.put("garden/place", { pack: "nc-central", has: { gh: "unheated" } });
  ok("… and never in an unheated one", !H.T.rowsOnCard("tomato").gh.some(x => x.r.sure === "yours"));
  const D = ready({ place: { has: { shelf: true } } }, { mom: false, kiosk: true, role: "dad" });
  D.ctx.gdnOpen("tomato");
  ok("Dad sees the card but no ✏️ Change (and a change from him is refused)", !/gdnEditAsk\(/.test(D.html()) && (D.ctx.gdnEditAsk("tomato", "plant-spring", "04-15", "07-14"), D.ctx.gdnEditSave("04-25", "07-14"), D.writes.length === 0));
}

console.log("\n# ✓ Started and 💤 Not this week: one record each, the line leaves the list, ↩ Undo");
{
  const S = ready({ place: { has: { shelf: true } }, picks: { tomato: { on: true } } }, { today: "2027-02-20" });
  S.ctx.gdnSec("week");
  const id = Object.keys(S.T.lines()).find(k => /^tomato\|indoors-spring\|2027$/.test(k));
  ok("This week on Feb 20: tomato, start indoors under lights", !!id && /Start indoors under lights/.test(S.html()) && /✓ Started/.test(S.html()) && /💤 Not this week/.test(S.html()), Object.keys(S.T.lines()));
  S.ctx.gdnStartAsk(id);
  ok("✓ Started asks which day (default today, never later than today)", /id="gdn-sd"[^>]*value="2027-02-20"[^>]*max="2027-02-20"/.test(S.html()));
  S.ctx.gdnStartSave("2027-02-19");
  const w = S.writes[0];
  ok("Save = exactly ONE write: set garden/plantings/<id>", S.writes.length === 1 && w.op === "set" && /^garden\/plantings\/p[a-z0-9]+$/.test(w.path), S.writes);
  ok("… {crop, year, season, how, key, did:{sown}, ts} — nothing else", JSON.stringify(Object.keys(w.val).sort()) === JSON.stringify(["crop", "did", "how", "key", "season", "ts", "year"]) && w.val.crop === "tomato" && w.val.year === 2027 && w.val.season === "spring" && w.val.how === "indoors" && w.val.key === "indoors-spring" && w.val.did.sown === "2027-02-19", w.val);
  ok("the line leaves This week for that window", !S.T.weekNow("2027-02-20").all.some(i => i.crop === "tomato" && i.row.key === "indoors-spring") && !/tomato\|indoors-spring/.test(Object.keys(S.T.lines()).join()));
  ok("… and ↩ Undo is offered, and it's under '✓ Done lately'", /gdnUndoIt\(\)/.test(S.html()) && /Done lately \(1\)/.test(S.html()));
  S.writes.length = 0; S.ctx.gdnUndoIt();
  ok("↩ Undo = exactly ONE remove of that record, and the line is back", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === w.path && S.T.weekNow("2027-02-20").all.some(i => i.crop === "tomato" && i.row.key === "indoors-spring"));
  S.writes.length = 0; S.T.draw();
  const pid = Object.keys(S.T.lines()).find(k => /^tomato\|plant-spring/.test(k));
  S.today = "2027-04-20"; S.T.draw();
  const pl = Object.keys(S.T.lines()).find(k => /^tomato\|plant-spring\|2027$/.test(k));
  S.ctx.gdnStartAsk(pl); S.ctx.gdnStartSave("2099-01-01");
  ok("planting out is ✓ Planted, saved as did.out — and a day after today becomes today", S.writes.length === 1 && S.writes[0].val.did.out === "2027-04-20" && !S.writes[0].val.did.sown && S.writes[0].val.how === "plant", S.writes[0] && S.writes[0].val);
  S.writes.length = 0; S.today = "2027-02-20"; S.T.draw();
  const id2 = Object.keys(S.T.lines()).find(k => /^tomato\|indoors-spring\|2027$/.test(k));
  S.ctx.gdnSnooze(id2);
  ok("💤 = exactly ONE write: garden/snooze/tomato/indoors-spring = the day it comes back (7 days on)", S.writes.length === 1 && S.writes[0].op === "set" && S.writes[0].path === "garden/snooze/tomato/indoors-spring" && S.writes[0].val === "2027-02-27", S.writes);
  ok("… the line is gone this week", !S.T.weekNow("2027-02-20").all.some(i => i.crop === "tomato" && i.row.key === "indoors-spring"));
  ok("… and back on Feb 27", S.T.weekNow("2027-02-27").all.some(i => i.crop === "tomato" && i.row.key === "indoors-spring"));
  S.writes.length = 0; S.ctx.gdnUndoIt();
  ok("💤 ↩ Undo removes exactly that record", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/snooze/tomato/indoors-spring");
  const D = ready({ place: { has: { shelf: true } }, picks: { tomato: { on: true } } }, { today: "2027-02-20", mom: false, kiosk: true, role: "dad" });
  const did = Object.keys(D.T.lines()).find(k => /^tomato\|indoors-spring/.test(k));
  D.ctx.gdnStartAsk(did); D.ctx.gdnStartSave("2027-02-20");
  ok("Dad can tick ✓ Started (one record)", D.writes.length === 1 && /^garden\/plantings\//.test(D.writes[0].path));
  const R = ready({ place: { has: { shelf: true } }, picks: { tomato: { on: true } } }, { today: "2027-02-20", dry: true });
  const rid = Object.keys(R.T.lines()).find(k => /^tomato\|indoors-spring/.test(k));
  R.ctx.gdnStartAsk(rid); R.ctx.gdnStartSave("2027-02-20"); R.T.draw();
  const rid2 = Object.keys(R.T.lines())[0]; if (rid2) R.ctx.gdnSnooze(rid2);
  R.ctx.gdnPick("kale"); R.ctx.gdnHas("shelf", false); R.ctx.gdnFrost("lastFrost", "04-20"); R.ctx.gdnEditAsk("tomato", "plant-spring", "04-15", "07-14"); R.ctx.gdnEditSave("04-20", "07-14"); R.ctx.gdnZip("12345");
  ok("?dryrun=1: ✓ Started, 💤, a pick, what you have, a frost date, a date change, a ZIP — nothing written", R.writes.length === 0, R.writes);
}

console.log("\n# This week: the groups, in order, with the window in words");
{
  const S = ready({ place: { has: { shelf: true } }, picks: { tomato: { on: true }, celery: { on: true }, "onion-bulb": { on: true }, cabbage: { on: true }, garlic: { on: true } } }, { today: "2026-12-04" });
  const h = S.html();
  const at = l => h.indexOf(l);
  ok("Dec 4: celery is a last call, onions coming up, cabbage coming up", /⏰ Last call/.test(h) && /🔜 Coming up this week/.test(h), h.replace(/<[^>]+>/g, " ").slice(0, 600));
  ok("the groups come in order: last call · do now · coming up · later · missed", [at("⏰ Last call"), at("✅ Do now"), at("🔜 Coming up"), at("🕰 Still time"), at("🌧 Missed")].filter(x => x >= 0).every((x, i, a) => i === 0 || a[i - 1] < x));
  ok("a window in words, 'about' on a worked-out date (celery indoors: about Nov 23 – Dec 7)", /about Nov 23 – Dec 7/.test(h));
  ok("NC State's own window has no 'about' (garlic: Sep 15 – Nov 30, missed Nov 30 → next chance)", /🌧 Missed/.test(h) && /Garlic/.test(h) && /This window closed Nov 30\. /.test(h) && /<span class="gdn-win">Sep 15 – Nov 30<\/span>/.test(h));
  S.today = "2027-01-10"; S.T.draw();
  ok("Jan 10: a 'later' line for celery (Jan 20 still reaches the plant-out window)", /🕰 Still time for a later planting/.test(S.html()) && /Still fine until Jan 20 for a later planting/.test(S.html()));
  const L = ready({ place: {}, picks: { tomato: { on: true } } }, { today: "2027-02-20" });
  ok("a family with picks but nothing to do this week is told so kindly", /Nothing to start or plant this week/.test(L.html()));
}

console.log("\n# Crops, picks and seasons");
{
  const S = ready({});
  S.ctx.gdnSec("crops");
  ok("all 56 NC State crops are listed, each with a tick and a Card", (S.html().match(/class="gdn-crow/g) || []).length === 56 && (S.html().match(/Card ›/g) || []).length === 56);
  ok("a new family: nothing is ticked", (S.html().match(/ checked/g) || []).length === 0);
  ok("More crops is closed and its file is not loaded", S.files().indexOf("gardenpack_nc_central_extra.js") < 0 && /style="display:none"/.test(S.html()));
  S.ctx.gdnPick("kale");
  ok("a tick = ONE write: set garden/picks/kale {on:true, ts}", S.writes.length === 1 && S.writes[0].path === "garden/picks/kale" && S.writes[0].val.on === true && Object.keys(S.writes[0].val).sort().join() === "on,ts");
  ok("a crop with spring and fall offers Spring · Fall · Both", /gdnSeason\(&#39;kale&#39;,&#39;spring&#39;\)/.test(S.html()) && /gdnSeason\(&#39;kale&#39;,&#39;both&#39;\)/.test(S.html()));
  S.ctx.gdnSeason("kale", "fall");
  ok("Fall only = ONE write {on:true, fall:true, ts}", S.writes.length === 2 && S.writes[1].val.fall === true && !("spring" in S.writes[1].val));
  ok("… then This week shows only kale's fall rows", (() => { const w = S.T.weekNow("2027-03-01"); const w2 = S.T.weekNow("2027-08-05"); return !w.all.some(i => i.crop === "kale") && w2.all.some(i => i.crop === "kale"); })());
  S.ctx.gdnPick("kale");
  ok("untick = ONE remove of garden/picks/kale", S.writes.length === 3 && S.writes[2].op === "remove" && S.writes[2].path === "garden/picks/kale");
  ok("garlic (fall only) offers no season chooser", (() => { S.ctx.gdnPick("garlic"); return !/gdnSeason\(&#39;garlic&#39;/.test(S.html()); })());
  S.ctx.gdnMoreToggle();
  ok("More crops opened: the extra file loads now", S.files().indexOf("gardenpack_nc_central_extra.js") >= 0);
  S.load(); S.T.draw();
  ok("… and its crops show by group (vegetables, herbs, fruit trees …)", /🌿 Herbs/.test(S.html()) && /🍑 Fruit trees/.test(S.html()) && (S.html().match(/class="gdn-crow/g) || []).length === 56 + X0.crops.length);
  S.ctx.gdnFind("tatsoi");
  ok("the search box filters both lists (no DOM here, so the page redraws filtered)", (S.html().match(/class="gdn-crow[^"]*" data-n="[^"]*"(?! style="display:none")/g) || []).length === 1);
  const D = ready({}, { mom: false, kiosk: true, role: "dad" });
  D.ctx.gdnSec("crops"); D.ctx.gdnPick("kale");
  ok("Dad: ticks are shown but disabled, and a pick from him writes nothing", / disabled onchange="gdnPick/.test(D.html()) && D.writes.length === 0);
  const E = boot(); E.open(); E.load(); E.serveAll({ picks: { edamame: { on: true } } }); E.load();
  ok("a family that picked one of the extra crops: its file loads without opening More crops", E.files().indexOf("gardenpack_nc_central_extra.js") >= 0);
}

console.log("\n# the extra crops: their own sureness, never NC State's");
{
  const S = ready({ place: { has: { shelf: true, gh: "unheated", tunnel: true, frame: true } }, picks: { edamame: { on: true }, "broccoli-raab": { on: true }, celeriac: { on: true }, rhubarb: { on: true } } });
  S.ctx.gdnMoreToggle(); S.load(); S.T.draw();
  const XV = S.T.xv(), C = S.T.core();
  const ed = S.T.xWins(XV.byId("edamame"), C.B);
  ok("edamame: its two dated windows, Clemson's (other-region); the months-only one makes none", ed.length === 2 && ed.every(w => w.sure === "other-region" && w.src === "C1") && ed[0].from === "05-01", ed);
  const rb = S.T.xWins(XV.byId("broccoli-raab"), C.B);
  ok("broccoli raab 'like mustard': mustard's NC State seed windows, marked worked out (calc), never ncs", rb.length >= 2 && rb.every(w => w.sure === "calc" && w.code === "S") && rb[0].from === "02-15", rb);
  let anyNcs = []; X0.crops.forEach(c => { C.S.rowsFor(XV.byId(c.id), XV, S.T.prof(), {}).forEach(r => { if (r.sure === "ncs") anyNcs.push(c.id + " " + r.key); }); });
  ok("no row of any extra crop is ever 'ncs' (the engine keeps each window's own sureness)", anyNcs.length === 0, anyNcs.slice(0, 5));
  const cel = C.S.rowsFor(XV.byId("celeriac"), XV, S.T.prof(), {});
  ok("celeriac's 'sow indoors' window is an indoors row, Southern Exposure's (other-region)", cel.some(r => r.place === "indoors" && r.from === "01-21" && r.sure === "other-region"));
  const trees = X0.crops.filter(c => c.life === "perennial" && !(c.more && c.more.start && /indoors|either/.test(c.more.start.v)));
  const mk = life => ({ id: "made-up", name: "Made-up", life, win: [{ how: "plant", season: "spring", from: "03-01", to: "03-31", src: "resB", sure: "guess" }] });
  ok("the adapter: a perennial's 'plant' window plants out a bought plant (no indoor sowing); an annual's is young plants", S.T.xWins(mk("perennial"), C.B)[0].code === "P" && S.T.xWins(mk("annual"), C.B)[0].code === "T"
    && !C.S.rowsFor(mk("perennial"), { windows: c => S.T.xWins(c, C.B) }, S.T.prof(), {}).some(r => r.place === "indoors") && C.S.rowsFor(mk("annual"), { windows: c => S.T.xWins(c, C.B) }, S.T.prof(), {}).some(r => r.place === "indoors"));
  ok("no 'start indoors' row for a perennial bought as a plant (" + trees.length + " crops)", trees.every(c => !C.S.rowsFor(XV.byId(c.id), XV, S.T.prof(), {}).some(r => r.place === "indoors")));
  const w = S.T.weekNow("2027-05-05");
  const e = w.all.find(i => i.crop === "edamame");
  ok("This week on May 5: edamame, 'Sow in the garden', with a 📗 Clemson badge, not ✅", !!e && e.row.sure === "other-region");
  S.today = "2027-05-05"; S.ctx.gdnSec("week");
  ok("… drawn with 📗 and the source's short name", /📗 Clemson HGIC 1256/.test(S.html()) && ncsLeak(S.html()).length === 0);
  S.ctx.gdnOpen("rhubarb");
  ok("rhubarb's card: 'early spring' as words, with no reminder", /early spring/.test(S.html()) && /No exact dates, so no reminder for this one/.test(S.html()));
  S.ctx.gdnOpen("bay-laurel");
  ok("a crop with no window at all draws its card (grow it in a container)", /grow it in a container/.test(S.html()));
}

console.log("\n# ⚙ My garden: a new family starts with nothing; each change is one record");
{
  const S = ready({});
  S.ctx.gdnSec("mine");
  const h = S.html();
  ok("nothing ticked, no ZIP, greenhouse 'No greenhouse'", (h.match(/ checked/g) || []).length === 0 && /id="gdn-zip"[^>]*value=""/.test(h) && /<option value="none" selected>No greenhouse/.test(h));
  ok("it says the dates are NC State's Central NC calendar", /NC State's Central North Carolina \(Piedmont\) calendar/.test(h));
  ok("the six frost dates are prefilled (last frost Apr 18, first freeze Oct 30), each with what it means", (h.match(/class="gdn-set"><div class="gdn-sl"><b>(Last|First|Frost|Safe)/g) || []).length === 6 && /id="gdn-fm-lastFrost"[^]*?<option value="4" selected>Apr/.test(h) && /Half of years have a 32°F night by this day/.test(h));
  ok("every way of growing is offered: greenhouse none · unheated · 35 · 45 · 60, and shelf, mat, frame, tunnel, Wall-o-Water, jugs", ["none", "unheated", "35", "45", "60"].every(v => h.indexOf('<option value="' + v + '"') >= 0) && ["shelf", "mat", "frame", "tunnel", "wow", "jugs"].every(k => h.indexOf("gdnHas(&#39;" + k + "&#39;") >= 0));
  S.ctx.gdnHas("shelf", true);
  ok("ticking the light shelf = ONE write of garden/place {pack, has:{shelf}, ts} — no ZIP, no frost", S.writes.length === 1 && S.writes[0].path === "garden/place" && JSON.stringify(S.writes[0].val.has) === '{"shelf":true}' && S.writes[0].val.pack === "nc-central" && !("zip" in S.writes[0].val) && !("frost" in S.writes[0].val));
  S.ctx.gdnHas("gh", "unheated");
  ok("an unheated greenhouse: then what it's made of and the row cover inside are asked", /Row cover inside it/.test(S.html()) && /Twin-wall polycarbonate/.test(S.html()));
  S.ctx.gdnHas("cover", "ag30"); S.ctx.gdnHas("gh", "none");
  ok("back to no greenhouse clears the house's own fields", JSON.stringify(S.T.data().place.has) === '{"shelf":true}');
  S.writes.length = 0; S.ctx.gdnFrost("lastFrost", "04-20");
  ok("a frost date changed = ONE write; only that field is stored", S.writes.length === 1 && JSON.stringify(S.writes[0].val.frost) === '{"lastFrost":"04-20"}' && S.T.prof().lastFrost === "04-20" && S.T.prof().firstFreeze === "10-30");
  ok("… it shows ✏️ yours with the built-in date", /class="gdn-b yours"/.test(S.html()) && /Built-in: Apr 18/.test(S.html()));
  S.ctx.gdnFrost("lastFrost", "04-18");
  ok("set back to the built-in date: the field is dropped", !S.T.data().place.frost);
  S.ctx.gdnSafe();
  ok("play it safe: tomatoes are not planted out before May 1", S.T.data().place.safeMode === true && S.T.rowsOnCard("tomato").plant.find(x => x.r.key === "plant-spring").r.from === "05-01");
  S.ctx.gdnZip("12345"); ok("a ZIP is kept as typed (5 digits)", S.T.data().place.zip === "12345");
  S.ctx.gdnZip("12"); ok("a short one is not kept", !("zip" in S.T.data().place));
  const D = ready({}, { mom: false, kiosk: true, role: "dad" });
  D.ctx.gdnSec("mine"); D.ctx.gdnHas("shelf", true); D.ctx.gdnSafe(); D.ctx.gdnZip("12345");
  ok("Dad sees ⚙ My garden read-only ('Mom sets these up') and writes nothing", /Mom sets these up/.test(D.html()) && / disabled/.test(D.html()) && D.writes.length === 0);
}

console.log("\n# badges and words");
{
  const S = ready({});
  const C = S.T.core();
  ok("✅ only for ncs; 📗 with the source's name for read / quoted / other-region; 📐 worked out; 🤔 best guess; ✏️ yours",
    /✅ NC State/.test(S.T.badge(C, "ncs", "NCS")) && ["read", "quoted", "other-region", "calc", "guess", "yours", "", undefined].every(s => !/gdn-b ncs|✅/.test(S.T.badge(C, s, "NCS")))
    && /📗 Johnny&#39;s Selected Seeds/.test(S.T.badge(C, "read", "JSSWIN")) && /📐/.test(S.T.badge(C, "calc")) && /🤔/.test(S.T.badge(C, "guess")) && /✏️ yours/.test(S.T.badge(C, "yours")));
  S.ctx.gdnMoreToggle(); S.load();
  const codes = Object.keys(Object.assign({}, C.H.SOURCES, C.B.sources, X0.sources));
  ok("an NC State page that isn't the calendar is named, never a bare 'NC State' (" + codes.length + " sources; 📗 NC State · Winter Annual Cover Crops)", codes.every(k => !/📗 NC State</.test(S.T.badge(C, "read", k))) && /📗 NC State · Winter Annual Cover Crops</.test(S.T.badge(C, "read", "N7")));
  ok("the legend is on the page once", (S.html().match(/class="gdn-legend"/g) || []).length === 1);
  ok("plain words: transplants → young plants, direct-sow → sow in the ground, germination → sprouting", S.T.plain("grow these from transplants") === "grow these from young plants" && S.T.plain("direct-sow it") === "sow in the ground it" && S.T.plain("germination") === "sprouting" && S.T.plain("transplant out, central Virginia") === "plant out, central Virginia");
  ok("action words for every place the rules make", ["indoors", "seed", "plant", "gh", "frame", "cover", "wow", "jugs"].every(p => S.T.actWords({ place: p, act: "sow" }).length > 3 && !HARD.test(S.T.actWords({ place: p, act: "plant", note: "transplants" }))));
  ok("no family's names, towns or ZIP in garden.js", !/howe|adrienne|andrew|lincoln|ellis|lucy|julian|salisbury|spencer|rowan|28159/i.test(SRC));
}

console.log("\n# index.html: the hooks");
{
  const a = INDEX.indexOf("// GARDEN_START"), b = INDEX.indexOf("// GARDEN_END");
  const BLK = a >= 0 && b > a ? INDEX.slice(a, b) : "";
  const code = BLK.replace(/^\s*\/\/.*$/gm, "");
  ok("GARDEN_START / _END once each, right after TRIPS_END", INDEX.split("// GARDEN_START").length === 2 && INDEX.split("// GARDEN_END").length === 2 && INDEX.indexOf("// TRIPS_END\n// GARDEN_START") > 0);
  ok("the block cites her ask, her pick and the plan", /2026-12-01/.test(BLK) && /your picks are great/.test(BLK) && /PLAN_garden_2026-12-01\.md/.test(BLK));
  ok("it never reads or writes garden/ (no db.ref, no 'garden/'), adds no listener, no timer", !/db\.ref|\.on\(|\.once\(|garden\/|setInterval|setTimeout|\.set\(|\.update\(/.test(code), code.match(/db\.ref|\.on\(|garden\/|setInterval|setTimeout/));
  ok("it names garden.js only — never the crop, engine or greenhouse files (garden.js loads those)", /"garden\.js"/.test(code) && !/gardenstart|gardengh|gardenpack|HA_GARDEN/.test(INDEX));
  ok("the area: AREA_KEYS + AREA_LABEL + AREA_VIEWS (garden, dadgarden needs Dad's Day too)", /const AREA_KEYS=\[[^\]]*"garden"\]/.test(INDEX) && /garden:"Garden"\}/.test(INDEX) && /garden:\["garden"\],dadgarden:\["dad","garden"\]\}/.test(INDEX));
  ok("not Today pages (SS_OTHER_VIEWS); 'gifts' is still last", (() => { const l = JSON.parse(INDEX.match(/const SS_OTHER_VIEWS=(\[[^\]]*\])/)[1]); return l.indexOf("garden") >= 0 && l.indexOf("dadgarden") >= 0 && l[l.length - 1] === "gifts"; })());
  ok("the route, the menu-row tab, the Dad's Day row and the NOW line are each one line", INDEX.split("return renderMPGarden(el,mpSubView==='dadgarden');").length === 2 && INDEX.split("btn('garden','🌱 Garden')").length === 2 && INDEX.split("h+=gardenDadRow();").length === 2 && INDEX.split("const _gd=gardenNowHTML();").length === 2);
  ok("no 🔀 anywhere in index.html", INDEX.indexOf("\u{1F500}") < 0);

  // the AREAS block: Garden off for every family but Howe (a household too) until the dashboard turns it on
  const A = INDEX.slice(INDEX.indexOf("// AREAS_START"), INDEX.indexOf("// AREAS_END"));
  const area = (howe, hh, pages) => { const c = { PAGES: pages || {}, HA_IS_HOWE: howe, HA_HOUSEHOLD: hh }; vm.createContext(c); vm.runInContext(A + "\nthis.r=[areaOn('garden'),areaViewOn('garden'),areaViewOn('dadgarden'),areaOn('kitchen')];", c); return c.r; };
  ok("Howe: Garden ON by default", area(true, false).join() === "true,true,true,true");
  ok("another family: Garden OFF by default (Kitchen still on)", area(false, false).join() === "false,false,false,true");
  ok("a household: Garden OFF by default too", area(false, true)[0] === false);
  ok("the dashboard's switch turns it on for another family or a household", area(false, false, { garden: true })[0] === true && area(false, true, { garden: true })[0] === true);
  ok("… and off for Howe", area(true, false, { garden: false })[0] === false);

  // the block itself, run with stubs
  const run = o => {
    const made = [];
    const c = { _kioskD: () => !!o.kiosk, momHere: () => !!o.mom, areaOn: k => k === "garden" ? !!o.on : true, mwBanner: () => "<banner/>", mpSubnav: a => "<menu " + a + "/>", tab: "moms-plan", mpSubView: "garden",
      giftHomeBase: () => false, renderAll() {}, location: { hostname: "localhost" }, document: { createElement: t => { const e = { tag: t }; made.push(e); return e; }, head: { appendChild() {} } } };
    c.window = c; vm.createContext(c); vm.runInContext(BLK, c); c.made = made; return c;
  };
  const el = () => ({ innerHTML: "" });
  { const c = run({ mom: false, on: true }), e = el(); c.renderMPGarden(e);
    ok("a kid's device / the TV (not Mom, not Dad's link): '🔒 Mom and Dad only', no file loaded, no NOW line, no Dad row", /Mom and Dad only/.test(e.innerHTML) && c.made.length === 0 && c.gardenNowHTML().n === 0 && c.gardenDadRow() === "" && c.made.length === 0); }
  { const c = run({ mom: true, on: false }), e = el(); c.renderMPGarden(e);
    ok("area off: the page says so and loads nothing; no NOW line; no Dad's Day row", /Garden is off/.test(e.innerHTML) && c.made.length === 0 && c.gardenNowHTML().n === 0 && c.gardenDadRow() === "" && c.made.length === 0); }
  { const c = run({ mom: true, on: true }), e = el(); c.renderMPGarden(e);
    ok("Mom, area on: Mom's Day banner + menu lit on 🌱 Garden, 'Opening Garden…', garden.js loaded once", /<banner\/><menu garden\/>/.test(e.innerHTML) && /Opening Garden/.test(e.innerHTML) && c.made.length === 1 && c.made[0].src === "garden.js");
    c.renderMPGarden(e); c.gardenNowHTML();
    ok("… asking again (page or NOW line) loads nothing more", c.made.length === 1);
    let got = null; c.renderGarden = (x, top, role) => { got = { top, role }; }; c.renderMPGarden(e, true);
    ok("Dad's Day door: its own header (← Dad's Day) and role 'dad'", got && got.role === "dad" && /← Dad’s Day/.test(got.top) && /🌱 Garden/.test(got.top));
    c.gardenNowLines = () => ({ n: 2, html: "<x/>" });
    ok("the NOW line asks garden.js once it is there", c.gardenNowHTML().n === 2); }
  { const c = run({ mom: false, kiosk: true, on: true });
    ok("Dad's own link: the Dad's Day row is there, the NOW line is not", /mpGoto\('dadgarden'\)/.test(c.gardenDadRow()) && c.gardenNowHTML().n === 0 && c.made.length === 0); }
  { const c = run({ mom: true, kiosk: true, on: true });
    ok("Mom on Dad's link (a TV in Dad mode): still no NOW line", c.gardenNowHTML().n === 0 && c.made.length === 0); }
}

// ════════ GARDENSTEPS (2026-12-01, her "Yes, build it"): seedling steps on the page, one whole New-Year window, first-day misses ════════
const txt = h => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const noon = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8), 17);   // a pick's ts, midday Eastern
const ONION = { crop: "onion-bulb", year: 2026, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-12-12" }, ts: 1 };
const TOM = { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-02-20" }, ts: 2 };
const grown = (pl, o, has) => ready({ place: { has: has || { shelf: true } }, picks: { "onion-bulb": { on: true }, tomato: { on: true } }, plantings: pl }, o);

console.log("\n# GARDENSTEPS: gardenflow.js loads only for a family with a planting");
{
  const N = ready({ place: { has: { shelf: true } }, picks: { tomato: { on: true } } }, { today: "2027-02-12" });
  ok("picks but no planting: gardenflow.js is never loaded (page or NOW line)", N.files().indexOf("gardenflow.js") < 0 && (N.ctx.gardenNowLines(), N.files().indexOf("gardenflow.js") < 0), N.files());
  const L = N.T.lines(), id = Object.keys(L).find(k => /^tomato\|indoors-spring/.test(k));
  N.today = "2027-02-20"; N.T.draw(); const id2 = Object.keys(N.T.lines()).find(k => /^tomato\|indoors-spring/.test(k));
  N.ctx.gdnStartAsk(id2); N.ctx.gdnStartSave("2027-02-20");
  ok("the first ✓ Started asks for gardenflow.js (once)", N.files().filter(f => f === "gardenflow.js").length === 1, N.files());
  const G = grown({ p1: ONION }, { today: "2027-02-12" });
  ok("a family with a planting: gardenflow.js loads with the other three, once (and, with a crop picked, the care calendar for 📋 steps that are due — GARDENOWNSTEPS)", G.files().filter(f => f === "gardenflow.js").length === 1 && G.files().filter(f => f !== "gardencare_nc_central.js" && f !== "gardenwxpage.js" && f !== "gardenjobs.js").length === 4 && G.files().filter(f => f === "gardencare_nc_central.js").length <= 1 && G.files().filter(f => f === "gardenwxpage.js").length <= 1 && G.files().filter(f => f === "gardenjobs.js").length <= 1, G.files());   // GARDENWXHOOK: This week also asks for the weather page file (no spot here, so not the rules) · GARDENJOBSHOOK: and gardenjobs.js (picks on This week)
  const P = boot({ today: "2027-02-12" }); P.ctx.gardenNowLines(); P.serve("picks", { "onion-bulb": { on: true } });
  ok("the NOW line with picks but before plantings are in: not loaded yet", P.files().indexOf("gardenflow.js") < 0);
  P.load(); P.serve("place", { has: { shelf: true } }); P.serve("dates", null); P.serve("snooze", null); P.serve("plantings", { p1: ONION });
  ok("… plantings arrive: then it loads", P.files().indexOf("gardenflow.js") >= 0);
}

console.log("\n# GARDENSTEPS: 🌱 Growing now — the next step, most urgent first, marked done with one field");
{
  const S = grown({ p1: ONION }, { today: "2027-02-12" });
  const h = S.html(), t = txt(h);
  ok("onions started indoors Dec 12, on Feb 12: '🌱 Growing now' with the next step and its dates in words", /🌱 Growing now/.test(h) && /Begin hardening off about Feb 15 – 22/.test(t) && /In 3 days/.test(t), t.slice(0, 600));
  ok("… how sure (📐 worked out, never ✅), the start day and the engine's plain note", /class="gdn-line grow" data-sure="calc"/.test(h) && /Started indoors Dec 12, 2026/.test(t) && /Begin 7–14 days before planting out/.test(t) && ncsLeak(h).length === 0);
  ok("… a button to mark it done, and the whole chain", /gdnStepAsk\(&#39;p1&#39;,&#39;harden&#39;\)/.test(h) && /✓ Started hardening off/.test(h) && /gdnChain\(&#39;p1&#39;\)/.test(h));
  ok("Growing now comes before the sowing groups", h.indexOf("🌱 Growing now") < h.indexOf("✅ Do now") && h.indexOf("✅ Do now") > 0);
  S.ctx.gdnStepAsk("p1", "harden");
  ok("the button asks which day (default today, not before it was started, not after today)", /id="gdn-sd"[^>]*value="2027-02-12"[^>]*max="2027-02-12"[^>]*min="2026-12-12"/.test(S.html()));
  S.ctx.gdnStepSave("2027-02-11");
  ok("Save = exactly ONE write: set garden/plantings/p1/did/harden = \"2027-02-11\" (one field, not the record)", S.writes.length === 1 && S.writes[0].op === "set" && S.writes[0].path === "garden/plantings/p1/did/harden" && S.writes[0].val === "2027-02-11", S.writes);
  const n = S.T.growNow("2027-02-16")[0];
  ok("… the next step is now planting out (Mar 1 – 15)", n && n.n.step === "plantout" && n.s.from === "2027-03-01", n && n.n);
  ok("… and the chain shows hardening off done on her day, with ↩ Undo", (S.ctx.gdnChain("p1"), /✓ Begin hardening off/.test(txt(S.html())) && /Marked done Feb 11/.test(txt(S.html())) && /gdnStepUndo\(&#39;p1&#39;,&#39;harden&#39;\)/.test(S.html())));
  S.writes.length = 0; S.ctx.gdnUndoIt();
  ok("↩ Undo (the banner) = exactly ONE remove of that field", S.writes.length === 1 && S.writes[0].op === "remove" && S.writes[0].path === "garden/plantings/p1/did/harden" && !S.T.data().plantings.p1.did.harden && S.T.data().plantings.p1.did.sown === "2026-12-12", S.writes);
  S.T.put("garden/plantings/p1/did/harden", "2027-02-14"); S.writes.length = 0; S.ctx.gdnStepUndo("p1", "harden");
  ok("↩ Undo in the chain = exactly ONE remove of that field", S.writes.length === 1 && S.writes[0].path === "garden/plantings/p1/did/harden" && S.writes[0].op === "remove");
  S.writes.length = 0; S.ctx.gdnStepUndo("p1", "sown");
  ok("the day it was started is never removed by a step's ↩ (that's 🗑 Remove)", S.writes.length === 0);
  // re-plan from her real date: tomatoes planted out May 3 → first picking Jul 17 – 27
  const T = grown({ t1: TOM }, { today: "2027-05-03" });
  T.ctx.gdnChain("t1"); T.ctx.gdnStepAsk("t1", "plantout"); T.ctx.gdnStepSave("2027-05-03");
  ok("tomatoes planted out May 3 (one field, did.out) → the chain re-plans: first picking about Jul 17 – 27", T.writes.length === 1 && T.writes[0].path === "garden/plantings/t1/did/out" && /First picking · about Jul 17 – 27/.test(txt(T.html())), txt(T.html()).slice(0, 900));
  ok("… nor after today (a later day becomes today)", (() => { const U = grown({ t1: TOM }, { today: "2027-03-01" }); U.ctx.gdnStepAsk("t1", "sprout"); U.ctx.gdnStepSave("2027-03-09"); return U.writes[0] && U.writes[0].val === "2027-03-01"; })());
  ok("… a step's day can't be before the planting started (it becomes the start day)", (() => { const U = grown({ t1: TOM }, { today: "2027-03-01" }); U.ctx.gdnStepAsk("t1", "sprout"); U.ctx.gdnStepSave("2027-01-01"); return U.writes[0] && U.writes[0].val === "2027-02-20"; })());
  // most urgent first; two plantings of one crop each get a line
  const two = grown({ a: Object.assign({}, ONION), b: Object.assign({}, ONION, { did: { sown: "2027-01-20" }, ts: 5 }), c: TOM }, { today: "2027-02-27" });
  const L = two.T.growNow("2027-02-27");
  ok("three plantings, two of them onions: three lines, two for onions", L.length === 3 && L.filter(o => o.p.crop === "onion-bulb").length === 2, L.map(o => o.pid + " " + o.n.status));
  ok("… most urgent first (late · due · soon · waiting, then by date)", L.every((o, i) => i === 0 || ({ late: 0, due: 1, soon: 2, waiting: 3 })[L[i - 1].n.status] <= ({ late: 0, due: 1, soon: 2, waiting: 3 })[o.n.status]), L.map(o => o.n.status));
  const Fo = grown({ a: ONION, t: TOM }, { today: "2027-02-12" }), fh = Fo.html();
  ok("steps more than a week off are folded under 'Next steps later on' (tomatoes), the near one is not (onions)", /<details class="gdn-miss"><summary class="gdn-h3">🌱 Next steps later on \(1\)<\/summary>/.test(fh) && fh.indexOf("gdnChain(&#39;t&#39;)") > fh.indexOf("Next steps later on") && fh.indexOf("gdnChain(&#39;a&#39;)") < fh.indexOf("Next steps later on"));
  two.ctx.gdnChain("a"); two.writes.length = 0; two.ctx.gdnStepAsk("a", "again"); two.ctx.gdnStepSave("2027-02-27");
  const w = two.writes[0];
  ok("＋ Started another batch = ONE new planting record, same crop, row and way, its own start day", two.writes.length === 1 && /^garden\/plantings\/p[a-z0-9]+$/.test(w.path) && w.val.crop === "onion-bulb" && w.val.key === "indoors-spring" && w.val.how === "indoors" && w.val.did.sown === "2027-02-27" && Object.keys(w.val.did).length === 1, w);
  // finished and removed
  const F = grown({ p1: ONION }, { today: "2027-02-12" });
  F.ctx.gdnChain("p1"); F.ctx.gdnStepAsk("p1", "done"); F.ctx.gdnStepSave("2027-02-12");
  ok("🏁 Finished = ONE field, did.done; the planting leaves Growing now", F.writes.length === 1 && F.writes[0].path === "garden/plantings/p1/did/done" && F.T.growNow("2027-02-12").length === 0);
  const R = grown({ p1: ONION }, { today: "2027-02-12" });
  R.ctx.gdnChain("p1");
  ok("the chain is the one home for 🗑 Remove; '✓ Done lately' opens the chain instead of its own ↩", /gdnRemove\(&#39;p1&#39;\)/.test(R.html()) && (R.ctx.gdnBack(), !/gdnUnplant/.test(R.html()) && !/gdnUnplant/.test(SRC)));
  R.ctx.gdnChain("p1"); R.ctx.gdnRemove("p1");
  ok("🗑 Remove = ONE remove of the planting record", R.writes.length === 1 && R.writes[0].op === "remove" && R.writes[0].path === "garden/plantings/p1" && !R.T.data().plantings.p1);
  R.writes.length = 0; R.ctx.gdnUndoIt();
  ok("… its ↩ Undo puts the same record back (ONE set)", R.writes.length === 1 && R.writes[0].op === "set" && R.writes[0].path === "garden/plantings/p1" && JSON.stringify(R.writes[0].val) === JSON.stringify(ONION));
  // the write door
  const D0 = grown({ p1: ONION }, { today: "2027-02-12" });
  const refused = (pth, v) => { const n0 = D0.writes.length; return D0.T.put(pth, v) === false && D0.writes.length === n0; };
  ok("the door takes exactly garden/plantings/<pid>/did/<up|potted|harden|out|thinned|first|done> — not sown, not deeper, not another field", ["up", "potted", "harden", "out", "thinned", "first", "done"].every(k => GD_DID(D0, k)) && refused("garden/plantings/p1/did/sown", "2027-01-01") && refused("garden/plantings/p1/did", {}) && refused("garden/plantings/p1/crop", "kale") && refused("garden/plantings/p1/did/up/x", "1"));
  ok("… and never for a planting that isn't there (no stub record)", refused("garden/plantings/nope/did/up", "2027-02-12"));
  function GD_DID(S, k) { const n0 = S.writes.length; return S.T.put("garden/plantings/p1/did/" + k, "2027-02-12") && S.writes.length === n0 + 1 && S.writes[n0].path === "garden/plantings/p1/did/" + k; }
  // Dad, a kid's device, dry run
  const Dd = grown({ p1: ONION }, { today: "2027-02-12", mom: false, kiosk: true, role: "dad" });
  Dd.ctx.gdnStepAsk("p1", "harden"); Dd.ctx.gdnStepSave("2027-02-12");
  ok("Dad can mark a step (one field)", Dd.writes.length === 1 && Dd.writes[0].path === "garden/plantings/p1/did/harden" && /🌱 Growing now/.test((Dd.ctx.gdnSec("week"), Dd.html())));
  const K = boot({ mom: false, today: "2027-02-12" });
  ok("a kid's device or the TV: no page, no NOW line, nothing read, gardenflow.js never loaded", /Mom and Dad only/.test(K.open()) && K.ctx.gardenNowLines().n === 0 && K.listens.length === 0 && K.scripts.length === 0 && typeof K.ctx.gdnStepSave === "function" && (K.ctx.gdnStepAsk("p1", "harden"), K.ctx.gdnStepSave("2027-02-12"), K.writes.length === 0));
  const Dr = grown({ p1: ONION }, { today: "2027-02-12", dry: true });
  Dr.ctx.gdnStepAsk("p1", "harden"); Dr.ctx.gdnStepSave("2027-02-12"); Dr.ctx.gdnChain("p1"); Dr.ctx.gdnStepAsk("p1", "again"); Dr.ctx.gdnStepSave("2027-02-12"); Dr.ctx.gdnStepUndo("p1", "harden"); Dr.ctx.gdnRemove("p1"); Dr.ctx.gdnUndoIt();
  ok("?dryrun=1: marking, another batch, ↩, Remove and its Undo — nothing written", Dr.writes.length === 0, Dr.writes);
}

console.log("\n# GARDENSTEPS: the chain — every step, done ticks, late() kindly, every way of starting, every setup");
{
  const S = grown({ p1: ONION }, { today: "2027-02-12" });
  S.ctx.gdnChain("p1");
  const h = S.html(), t = txt(h);
  ok("onions: every step in order with dates, badges and notes", ["Watch for sprouts · about Dec 17 – 19", "Begin hardening off · about Feb 15 – 22", "Plant out · about Mar 1 – 15", "First picking · about May 15 – Jun 28"].every((x, i, a) => t.indexOf(x) >= 0 && (i === 0 || t.indexOf(a[i - 1]) < t.indexOf(x))), t.slice(0, 1500));
  ok("… the next step is marked ➜, the day it started is ticked ✓", /➜ Begin hardening off/.test(t) && /✓ Started indoors Dec 12, 2026/.test(t));
  ok("… late() in its kind words (started inside the window: plant out about Mar 1)", /Started inside the window \(Dec 7, 2026 – Jan 4, 2027\): plant out about Mar 1/.test(t));
  ok("… only ✏️ yours / 📐 / 🤔 on its dates, never ✅ NC State", ncsLeak(h).length === 0 && !/class="gdn-step[^"]*" data-sure="ncs"/.test(h));
  const late = grown({ p: { crop: "tomato", year: 2027, season: "fall", how: "indoors", key: "indoors-fall", did: { sown: "2027-07-20" } } }, { today: "2027-07-25" });
  late.ctx.gdnChain("p"); const lt = txt(late.html());
  ok("too late for fall: said kindly with the next chance, no scolding words", /Next chance/.test(lt) && !/too bad|should have|wrong|failed|you missed/i.test(lt), lt.slice(0, 900));
  // a figure missing → no step, "we don't have a number for this"
  const B = grown({ b: { crop: "broccoli", year: 2026, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-12-28" } } }, { today: "2027-01-02" });
  B.ctx.gdnChain("b");
  ok("broccoli (no days-to-come-up figure): 'Coming up — we don't have a number for this', no made-up date", /Coming up — we don't have a number for this/.test(txt(B.html())) && !/Watch for sprouts/.test(B.html()));
  // every way of starting × every setup: Growing now and each chain draw
  const errors = [], hard = [], leaks = [], drawn = {};
  for (const [name, has] of Object.entries(SETUPS)) {
    const C0 = ready({ place: { has } }); const C = C0.T.core(), pr = C0.T.prof();
    const pl = {};
    let n = 0;
    ["tomato", "broccoli", "onion-bulb", "carrot", "potato", "asparagus", "spinach", "kale", "sweet-potato", "garlic"].forEach(id => {
      const c = C.B.byId(id), rows = C.S.rowsFor(c, C.B, pr, {}).filter(r => C.S.placeShown(r.place, has));
      const gh = C.H.ghRows(c, C.B, pr, has).filter(r => C.S.placeShown(r.place, has));
      const tag = has.gh === "unheated" ? (has.cover ? "unheatedcover" : "unheated") : has.gh ? "kept" + has.gh : "";
      rows.concat(gh).forEach(r => { const out = r.act === "plant"; const day = "2027-" + r.from; if (r.act === "harden" || r.act === "grow" || r.act === "hold") return;
        pl["q" + (n++)] = { crop: id, year: 2027, season: r.season, how: r.place, key: r.place === "gh" && tag ? r.key + "-" + tag : r.key, did: out ? { out: day } : { sown: day }, ts: n }; });
    });
    const S2 = ready({ place: { has }, picks: { tomato: { on: true } }, plantings: pl }, { today: "2027-03-01" });
    try {
      const pages = [S2.html()];
      Object.keys(pl).forEach(pid => { S2.ctx.gdnChain(pid); pages.push(S2.html()); const p = pl[pid]; drawn[p.how] = (drawn[p.how] || 0) + 1;
        if (!/gdn-chain|one-time job|No steps can be worked out/.test(S2.html())) errors.push(name + " " + p.crop + " " + p.key + ": no chain"); });
      for (const day of ["2027-01-10", "2027-04-20", "2027-08-01"]) { S2.today = day; S2.ctx.gdnSec("week"); pages.push(S2.html()); }
      pages.forEach(pg => { leaks.push.apply(leaks, ncsLeak(pg).map(x => name + " · " + x)); const tt = txt(pg);
        if (/undefined|NaN|\[object Object\]/.test(tt)) errors.push(name + ": stray undefined/NaN in " + tt.slice(0, 120));
        const m = tt.match(new RegExp(".{0,60}(" + HARD.source + ").{0,40}", "i")); if (m) hard.push(name + ": " + m[0]); });
    } catch (e) { errors.push(name + ": " + String(e && e.stack || e).slice(0, 300)); }
    if (S2.writes.length) errors.push(name + ": drawing wrote " + S2.writes.length);
  }
  ok("every setup × every way the page can start a planting (indoors, seed, plant out, greenhouse, cold frame, covers, Wall-o-Water, jugs): Growing now and every chain draw, nothing written", errors.length === 0, errors.slice(0, 5));
  ok("… each way was drawn (" + JSON.stringify(drawn) + ")", ["indoors", "seed", "plant", "gh", "frame", "cover", "jugs"].every(k => drawn[k] > 0), drawn);
  ok("… no beginner-unfriendly word anywhere", hard.length === 0, hard.slice(0, 3));
  ok("… and no date that isn't NC State's wears ✅ NC State", leaks.length === 0, leaks.slice(0, 3));
  // a greenhouse planting uses its own row as the frame
  const H = grown({ g: { crop: "tomato", year: 2027, season: "spring", how: "gh", key: "gh-spring-kept60", did: { sown: "2027-01-10" } } }, { today: "2027-01-12" }, { gh: "60", shelf: true });
  const gc = H.T.chainOf("g", "2027-01-12"), gpo = gc && gc.r && gc.r.steps.find(x => x.step === "plantout");
  ok("a warm-greenhouse tomato: its own greenhouse row frames it (plant into the greenhouse from Feb 20, not the garden's Apr 15)", gpo && gpo.act === "plant into the greenhouse" && gpo.from === "2027-02-20", gpo);
  const J = grown({ j: { crop: "broccoli", year: 2027, season: "spring", how: "jugs", key: "jugs-spring", did: { sown: "2027-01-20" } } }, { today: "2027-01-22" }, { jugs: true });
  const jc = J.T.chainOf("j", "2027-01-22");
  ok("broccoli in milk jugs: sown outside, framed by the garden's plant-out window, no hardening off", jc && jc.fp.how === "outside" && jc.r.steps.some(x => x.step === "plantout") && !jc.r.steps.some(x => x.step === "harden"), jc && jc.r);
  const Cv = grown({ c: { crop: "broccoli", year: 2027, season: "spring", how: "cover", key: "cover-spring", did: { out: "2027-01-25" } } }, { today: "2027-01-26" }, { tunnel: true });
  const cc = Cv.T.chainOf("c", "2027-01-26");
  ok("broccoli planted under a row cover: planted (done), first picking counted from that day", cc && cc.fp.how === "plant" && cc.r.steps[0].done === "2027-01-25" && cc.r.steps.some(x => x.step === "harvest"), cc && cc.r);
  const Hd = grown({ h: { crop: "tomato", year: 2027, season: "spring", how: "gh", key: "gh-spring-kept45", did: { harden: "2027-02-14" } } }, { today: "2027-02-14" }, { gh: "45" });
  Hd.ctx.gdnChain("h");
  ok("a hardening-off line ticked ✓ Started: no chain, said plainly, still removable", /one-time job/.test(Hd.html()) && /gdnRemove/.test(Hd.html()) && Hd.T.growNow("2027-02-14").length === 0);
  const Wo = grown({ w: { crop: "tomato", year: 2027, season: "spring", how: "wow", key: "wow-spring", did: { sown: "2027-02-20" } } }, { today: "2027-02-21" }, { wow: true });
  Wo.ctx.gdnChain("w");
  ok("a Wall-o-Water set up (✓ Started on its 'set up' line): a one-time job, no seedling steps invented", /one-time job/.test(Wo.html()) && Wo.T.growNow("2027-02-21").length === 0);
  // the crop's card lists its plantings and opens each chain
  const Cd = grown({ a: ONION, b: Object.assign({}, ONION, { did: { sown: "2027-01-20" } }) }, { today: "2027-02-12" });
  Cd.ctx.gdnOpen("onion-bulb");
  ok("the crop's card lists each planting with its next step and opens its chain", /🌱 Started/.test(Cd.html()) && (Cd.html().match(/gdnChain\(/g) || []).length === 2 && /next: begin hardening off about Feb 15 – 22/.test(txt(Cd.html())));
  // an extra-pack crop
  const X = ready({ place: { has: { shelf: true } }, picks: { tomatillo: { on: true } }, plantings: { x: { crop: "tomatillo", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-03-01" } } } }, { today: "2027-03-02" });
  X.ctx.gdnMoreToggle(); X.load(); X.ctx.gdnChain("x");
  const xc = X.T.chainOf("x", "2027-03-02"), xt = txt(X.html());
  ok("an extra crop (tomatillo) started indoors: its chain draws from its own windows; any missing figure says so, nothing made up, never ✅", xc && xc.r && !xc.r.steps.some(x => x.sure === "ncs") && xc.r.unknown.every(u => xt.indexOf((({ sprout: "Coming up", potup: "Potting up", harden: "Hardening off", plantout: "Planting out", thin: "Thinning", harvest: "First picking" })[u.step]) + " — we don") >= 0) && ncsLeak(X.html()).length === 0, xc && [xc.r && xc.r.steps.map(x => x.step + " " + x.from + " " + x.sure), xc.r && xc.r.unknown]);
}

console.log("\n# GARDENSTEPS: the 🔴 NOW line may give one of its three lines to the most urgent next step");
{
  const S = grown({ p1: ONION }, { today: "2027-02-12" });
  const r = S.ctx.gardenNowLines();
  ok("onions on Feb 12: '🧅 Onions, bulb: begin hardening off Feb 15 – 22 (in 3 days)' is a NOW line", /🧅 Onions, bulb: begin hardening off Feb 15 – 22 \(in 3 days\)/.test(r.html), r.html);
  ok("… still at most three in all, each a tap into the Garden", r.n <= 3 && (r.html.match(/mpGoto\('garden'\)/g) || []).length === r.n);
  const M = ready({ place: { has: { shelf: true } }, picks: { tomato: { on: true }, pepper: { on: true }, eggplant: { on: true }, "onion-bulb": { on: true } }, plantings: { p1: ONION } }, { today: "2027-02-20" });
  const T = M.T.nowTexts("2027-02-20");
  ok("with three sowings due too: still three lines, one of them the onions' next step", T.length === 3 && T.some(x => /Onions, bulb: /.test(x) && /hardening off/.test(x)), T);
  const Lc = ready({ place: { has: { gh: "unheated" } }, picks: { broccoli: { on: true }, cabbage: { on: true }, kale: { on: true } }, plantings: { p1: ONION } }, { today: "2027-02-12" });
  const LT = Lc.T.nowTexts("2027-02-12");
  ok("three last calls on the same day still leave the onions' step one line (third, after two last calls)", LT.length === 3 && /Onions, bulb: begin hardening off/.test(LT[2]) && LT.slice(0, 2).every(x => /by Feb 15/.test(x)), LT);
  ok("a step weeks away never takes a NOW line", grown({ p1: ONION }, { today: "2026-12-30" }).T.nowTexts("2026-12-30").every(x => !/hardening/.test(x)));
  const D = grown({ p1: ONION }, { today: "2027-02-12", mom: false, kiosk: true, role: "dad" });
  ok("Dad's link: no NOW line", D.ctx.gardenNowLines().n === 0);
}

console.log("\n# GARDENSTEPS B1: a window across New Year shows once, whole (bulb-onion seed, Aug 1 – Mar 31)");
{
  const O = ready({ place: { has: {} }, picks: { "onion-bulb": { on: true, ts: noon("2026-11-20") } } }, { today: "2026-12-01" });
  const t = txt(O.html());
  ok("Dec 1, This week: 'Sow in the garden Aug 1 – Mar 31 · Now, until Mar 31' — the whole window, once", /Sow in the garden Aug 1 – Mar 31 Now, until Mar 31/.test(t) && !/Aug 1 – Dec 31/.test(t) && (t.match(/Sow in the garden/g) || []).length === 1, t.slice(0, 700));
  O.ctx.gdnOpen("onion-bulb");
  const c = txt(O.html()), seedG = O.T.rowsOnCard("onion-bulb").seed;
  ok("the card: one row 'Fall into spring · Aug 1 – Mar 31 ✅ NC State', not two that look like two windows", seedG.length === 1 && /Fall into spring · Aug 1 – Mar 31 ✅ NC State/.test(c) && !/Spring · Jan 1 – Mar 31/.test(c), c.slice(0, 1200));
  ok("… each half keeps its own ✏️ Change", /Change the Aug 1 – Dec 31 part/.test(c) && /Change the Jan 1 – Mar 31 part/.test(c));
  O.ctx.gdnEditAsk("onion-bulb", "seed-fall", "08-01", "12-31"); O.ctx.gdnEditSave("08-15", "12-31");
  ok("changing the fall half = ONE write at its own key (garden/dates/onion-bulb/seed-fall)", O.writes.length === 1 && O.writes[0].path === "garden/dates/onion-bulb/seed-fall");
  const c2 = txt(O.html());
  ok("… the whole window reads Aug 15 – Mar 31, ✏️ yours, with the original beside it and ↩ Put back", /Fall into spring · Aug 15 – Mar 31 ✏️ yours/.test(c2) && /built-in: Aug 1 – Dec 31/.test(c2) && /gdnPutBack\(&#39;onion-bulb&#39;,&#39;seed-fall&#39;\)/.test(O.html()), c2.slice(0, 1200));
  O.ctx.gdnEditAsk("onion-bulb", "seed-spring", "01-01", "03-31"); O.ctx.gdnEditSave("01-01", "03-15");
  ok("changing the spring half too: Aug 15 – Mar 15, both originals kept", /Fall into spring · Aug 15 – Mar 15 ✏️ yours/.test(txt(O.html())) && /built-in: Jan 1 – Mar 31/.test(txt(O.html())));
  O.ctx.gdnSec("week");
  ok("… and This week follows (Aug 15 – Mar 15, ✏️ yours, until Mar 15)", /Aug 15 – Mar 15/.test(txt(O.html())) && /Now, until Mar 15/.test(txt(O.html())) && /data-sure="yours"/.test(O.html()));
  O.ctx.gdnOpen("onion-bulb"); O.ctx.gdnEditAsk("onion-bulb", "seed-spring", "01-01", "03-15"); O.ctx.gdnEditSave("01-10", "03-15");
  ok("a change that splits them (spring now Jan 10): two rows again, each yours", O.T.rowsOnCard("onion-bulb").seed.length === 2 && /Spring · Jan 10 – Mar 15/.test(txt(O.html())));
  const Ow = ready({ place: { has: {} }, picks: { "onion-bulb": { on: true } }, dates: { "onion-bulb": { "seed-spring": { from: "01-01", to: "03-20" } } } }, { today: "2026-12-01" });
  ok("only the spring half changed (ends Mar 20): the whole window Aug 1 – Mar 20 is ✏️ yours, on the card and This week", /Aug 1 – Mar 20/.test(txt(Ow.html())) && /data-sure="yours"/.test(Ow.html()) && (Ow.ctx.gdnOpen("onion-bulb"), /Fall into spring · Aug 1 – Mar 20 ✏️ yours/.test(txt(Ow.html()))));
  const Sp = ready({ place: { has: {} }, picks: { "onion-bulb": { on: true, spring: true, ts: noon("2026-11-20") } } }, { today: "2026-12-28" });
  ok("spring only picked: This week shows the spring half on its own (opens Jan 1)", /Jan 1 – Mar 31/.test(txt(Sp.html())) && /Opens Jan 1/.test(txt(Sp.html())));
}

console.log("\n# GARDENSTEPS B2: 'missed' only when the window closed after the crop was picked");
{
  const at = (ts, t) => { const M = ready({ place: { has: { gh: "unheated" } }, picks: { kale: { on: true, ts }, spinach: { on: true, ts } } }, { today: t || "2026-12-01" }); return M; };
  const first = at(noon("2026-12-01"));
  ok("picked on Dec 1 (opening Garden the first time): November's greenhouse sowings are NOT listed as missed", first.T.weekNow("2026-12-01").missed.length === 0 && !/🌧 Missed/.test(first.html()), first.T.weekNow("2026-12-01").missed.map(i => i.crop + " " + i.ended));
  const before = at(noon("2026-10-01"));
  ok("picked in October: they closed after the pick, so they are kind misses with the next chance", before.T.weekNow("2026-12-01").missed.some(i => i.crop === "kale") && /🌧 Missed — here(&#39;|')s the next chance/.test(before.html()) && /This window closed Nov 20\. Next chance/.test(txt(before.html())), txt(before.html()).slice(0, 600));
  ok("a window that closed on the day it was picked is a miss (it was still open then)", at(noon("2026-11-20")).T.weekNow("2026-12-01").missed.some(i => i.crop === "kale"));
  const S = ready({ place: {}, picks: {} }, { today: "2026-12-01" });
  S.ctx.gdnPick("garlic");
  ok("a new pick carries its time (ts), so the rule has something to go by", typeof S.T.data().picks.garlic.ts === "number");
  const K = ready({ place: {}, picks: { kale: { on: true, ts: 12345 } } });
  K.ctx.gdnSeason("kale", "fall");
  ok("choosing Spring / Fall keeps when it was picked (ts unchanged)", K.writes.length === 1 && K.writes[0].val.ts === 12345 && K.writes[0].val.fall === true);
}

console.log("\n# GARDENWXHOOK (2026-12-03): the weather files load only where the weather is drawn; a place save keeps the spot");
{
  const S = ready({ place: { has: {} }, picks: { kale: { on: true } } }); S.load(); S.T.draw();
  ok("This week for Mom, no spot saved: gardenwxpage.js loads (the 'Weather is off' line), gardenwx.js does not", S.files().indexOf("gardenwxpage.js") >= 0 && S.files().indexOf("gardenwx.js") < 0 && /Weather is off/.test(S.html()), S.files());
  ok("… and the listeners are still the page's 15 (the weather adds none; GARDENJOBSHOOK's garden/jobs is the only other)", S.listens.filter(p => p !== "garden/jobs").length === 15 && new Set(S.listens).size === 16, S.listens);
  const C = boot(); C.ctx.HA_LS.setItem("ha_gd_sec", "crops"); C.open(); C.load(); C.T.setData({ place: { lat: 35.78, lon: -78.64 }, picks: { kale: { on: true } } }); C.T.reset(); C.ctx.gdnSec("crops"); C.load(); C.T.draw(); C.load();
  ok("🌱 Crops: neither weather file loads", C.files().every(f => !/^gardenwx/.test(f)), C.files());
  const N = boot(); N.ctx.gardenNowLines(); N.serve("picks", { kale: { on: true } }); N.load(); N.serve("place", { lat: 35.78, lon: -78.64, has: {} }); ["dates", "plantings", "snooze"].forEach(k => N.serve(k, null)); N.load(); N.ctx.gardenNowLines();
  ok("the 🔴 NOW line, spot saved but nothing out in the open (kale picked, Dec 1): neither weather file loads (GARDENFROSTNOW's gate)", N.files().length >= 3 && N.files().every(f => !/^gardenwx/.test(f)), N.files());
  const P = ready({ place: { pack: "nc-central", lat: 35.78, lon: -78.64, has: { gh: "unheated" } }, picks: {} }); P.ctx.gdnSec("mine"); P.ctx.gdnSafe();
  ok("a place change (play it safe) writes one garden/place record that keeps lat / lon", P.writes.length === 1 && P.writes[0].path === "garden/place" && P.writes[0].val.lat === 35.78 && P.writes[0].val.lon === -78.64 && P.writes[0].val.safeMode === true, P.writes);
  const K = boot({ mom: false }); K.open();
  ok("a kid's device: no weather file", K.files().length === 0);
}

console.log("\n# GARDENFROSTNOW (2026-12-03): ❄️ frost tonight on Home Base — the weather files load only past the gate, never in wake()");
{
  const SPOT = { pack: "nc-central", has: {}, lat: 35.78, lon: -78.64, ts: 1 };
  const PEP = { p1: { crop: "pepper", year: 2026, season: "fall", how: "plant", did: { out: "2026-08-10" }, ts: 1 } };
  const TOM = { p1: { crop: "tomato", year: 2026, season: "spring", how: "plant", did: { out: "2026-05-10" }, ts: 1 } };
  const wxf = N => N.files().filter(f => /^gardenwx(page)?\.js$/.test(f));
  // the NOW line asked as Home Base asks it: picks first, then the rest, files loaded, asked again
  const now = (d, o) => { const N = boot(o); if (o && o.off) N.ctx.gardenOn = () => false;
    N.ctx.gardenNowLines(); N.serve("picks", d.picks || {}); N.load(); N.serveAll(d); N.load();
    for (let i = 0; i < 3; i++) { N.ctx.gardenNowLines(); N.load(); } N.r = N.ctx.gardenNowLines(); return N; };
  const fam = (place, pl, picks) => ({ place, picks: picks || { pepper: { on: true } }, plantings: pl });
  { const N = now(fam(SPOT, PEP));
    ok("a spot + peppers planted out, Dec 1 (frost season by the family's dates): gardenwxpage.js and gardenwx.js load, once each", wxf(N).sort().join() === "gardenwx.js,gardenwxpage.js" && N.files().length === new Set(N.files()).size, N.files());
    ok("… and wrote nothing, and set no listener beyond the NOW line's own", N.writes.length === 0 && N.listens.every(p => /^garden\/(place|picks|dates|plantings|snooze|mycrops)$/.test(p)), N.listens);
    ok("… with no way to reach the internet here, Home Base still answers (no frost line, nothing invented)", N.r && !/❄️/.test(N.r.html)); }
  { const N = now(fam({ pack: "nc-central", has: {}, ts: 1 }, PEP));
    ok("no spot saved: no weather file", wxf(N).length === 0 && N.files().length >= 3, N.files()); }
  { const N = now(fam(SPOT, {}, { tomato: { on: true }, pepper: { on: true } }));
    ok("a spot, but nothing out in the open on Dec 1 (summer crops picked, none planted): no weather file", wxf(N).length === 0, N.files()); }
  { const N = now(fam(Object.assign({}, SPOT, { has: { gh: "unheated" } }), { p1: { crop: "tomato", year: 2026, season: "fall", how: "gh", did: { out: "2026-10-01" }, ts: 1 } }, { tomato: { on: true } }));
    ok("a spot, but the only planting is in the greenhouse: no weather file (the line is for the open garden)", wxf(N).length === 0, N.files()); }
  { const N = now(fam(SPOT, TOM, { tomato: { on: true } }), { today: "2026-07-15" });
    ok("mid-summer by the family's own dates (Jul 15: past May 1 + 30, before Oct 22 − 30), tomatoes out: no weather file", wxf(N).length === 0, N.files()); }
  { const N = now(fam(Object.assign({}, SPOT, { frost: { firstFrost: "08-01" } }), TOM, { tomato: { on: true } }), { today: "2026-07-15" });
    ok("… the same day for a family whose first frost is Aug 1 (their own date, changed on ⚙ My garden): both load", wxf(N).length === 2, N.files()); }
  { const N = now(fam(SPOT, TOM, { tomato: { on: true } }), { today: "2026-06-02" }), M = now(fam(SPOT, TOM, { tomato: { on: true } }), { today: "2026-05-30" });
    ok("the 30-day margin (a CHOICE, labelled): May 30 still frost season, Jun 2 not", wxf(M).length === 2 && wxf(N).length === 0, [M.files(), N.files()]); }
  { const N = now(fam(SPOT, PEP), { off: true });
    ok("the Garden area switched off: no weather file (garden.js checks it too, not only index.html)", wxf(N).length === 0, N.files()); }
  for (const [nm, o] of [["Dad's link", { mom: false, kiosk: true }], ["Mom on Dad's link", { kiosk: true }], ["a kid's device", { mom: false }], ["a dry run", { dry: true }]]) {
    const N = now(fam(SPOT, PEP), o);
    ok(nm + ": no weather file" + (o.dry ? " and no frost line" : ", no NOW line"), wxf(N).length === 0 && (o.dry ? !/❄️/.test(N.r.html) : N.r.n === 0), N.files()); }
  ok("garden.js defines no function of its own named areaOn or gardenOn (they are index.html's; a local one hid Harvest's Kitchen check)", !/function (areaOn|gardenOn)\s*\(/.test(SRC));
  ok("wake() itself still asks for neither weather file", !/need\("wx(page)?"\)/.test((SRC.match(/function wake\(\)\{[^\n]*/) || [""])[0]));
  { const a = SRC.indexOf("// GARDENFROSTNOW_START"), b = SRC.indexOf("// GARDENFROSTNOW_END"), blk = a >= 0 && b > a ? SRC.slice(a, b).replace(/\/\/[^\n]*/g, "") : "";
    ok("the GARDENFROSTNOW block: no timer, no fetch, no database, no device store, no write of its own; FROST_PAD is 30 and marked a CHOICE", blk.length > 600 && !/setTimeout|setInterval|fetch\(|db\.ref|HA_LS|localStorage|\bput\(/.test(blk) && /const FROST_PAD=30;\s*\/\/ CHOICE/.test(SRC.slice(a, b))); }

  // frost first, and the slots: the three-last-calls family (GARDENSTEPS), with peppers planted out (whose late first picking is
  // then the most urgent next step) and a frosty forecast already on the device for that day
  const DAY = "2027-02-12";
  const hours = []; for (let i = 0; i < 48; i++) { const d = i < 24 ? DAY : "2027-02-13", h = i % 24; hours.push({ t: d + "T" + String(h).padStart(2, "0") + ":00", tempF: 30, feelsF: 30, rainIn: 0, rainProb: 0, thunder: false, windMph: 2, cloudPct: 5, rh: 60 }); }
  const FC = { place: { lat: 35.78, lon: -78.64 }, made: DAY + "T05:00", source: "open-meteo", hours, days: [{ date: DAY, lowF: 30, highF: 30, rainIn: 0, rainProb: 0, hours: 24 }, { date: "2027-02-13", lowF: 30, highF: 30, rainIn: 0, rainProb: 0, hours: 24 }], past: [] };
  const LCD = { place: Object.assign({}, SPOT, { has: { gh: "unheated" } }), picks: { broccoli: { on: true }, cabbage: { on: true }, kale: { on: true }, pepper: { on: true } }, plantings: { p1: ONION, p2: PEP.p1 } };
  { const Lc = ready(LCD, { today: DAY });
    const k2 = Lc.T.nowTexts(DAY, 2), k3 = Lc.T.nowTexts(DAY), g = k3.filter(x => !/by Feb 15/.test(x));
    ok("nowTexts(t, 2): two slots still keep the most urgent next step (one last call, then that step — the same one three slots keep)", k3.length === 3 && g.length === 1 && k2.length === 2 && /by Feb 15/.test(k2[0]) && k2[1] === g[0], [k2, k3]); }
  { const N = boot({ today: DAY }); N.ctx.HA_LS.setItem("ha_gd_wx", JSON.stringify({ v: 1, key: "35.78,-78.64", at: Date.now() - 60000, fc: FC, errors: [], tried: Date.now() - 60000 }));
    N.ctx.gardenNowLines(); N.serve("picks", LCD.picks); N.load(); N.serveAll(LCD); N.load();
    for (let i = 0; i < 3; i++) { N.ctx.gardenNowLines(); N.load(); }
    const r = N.ctx.gardenNowLines(), btn = (r.html.match(/<button[^>]*>.*?<\/button>/g) || []).map(b => b.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    const g = N.T.nowTexts(DAY).filter(x => !/by Feb 15/.test(x))[0] || "?";
    ok("with a frost tonight: ❄️ first (\"Freeze tonight, low about 30°F — cover peppers\"), then one last call, then the most urgent next step — three in all, n counts it", r.n === 3 && btn.length === 3 && /^❄️ Freeze tonight, low about 30°F — cover peppers/.test(btn[0]) && /by Feb 15/.test(btn[1]) && btn[2].indexOf(g) === 0, [r.n, btn, g]);
    ok("… its tap opens Garden ▸ This week (gdwxNowGo); the others stay \"Open ›\"", /onclick="gdwxNowGo\(\)"/.test(r.html) && (r.html.match(/mpGoto\('garden'\)/g) || []).length === 2); }
}

console.log("\n# 💰 Money on the page (GARDENMONEYHOOK 2026-12-03): loaded and read only for itself; its own write check; the photo door; the redraw; the card");
{
  const MSPC = { "s-bed1aa": { name: "Bed 1", kind: "bed", order: 1, ts: 1 }, "s-old1aa": { name: "Old bed", kind: "bed", order: 2, ts: 1, hid: true } };
  const REC = { store: "Garden shop", iso: "2026-11-20", lines: [{ t: "Pea seed", p: 3, cat: "seeds", crop: "tomato" }, { t: "Hose", p: 20, cat: "water", space: "s-bed1aa" }], photoCount: 0, ts: 1 };
  const M = boot(); M.open(); M.load(); M.serveAll({});
  const money = () => M.files().filter(f => f === "gardenmoney.js").length, mlis = () => M.listens.filter(p => /^garden\/money\/(receipts|budget)$/.test(p));
  ["week", "crops", "seeds", "mine"].forEach(k => { M.ctx.gdnSec(k); M.load(); });
  ok("This week, Crops, Seeds, My garden: gardenmoney.js not loaded, garden/money/receipts and /budget not read", money() === 0 && mlis().length === 0, M.files());
  M.ctx.gdnSec("harvest"); M.load();
  ok("🥕 Harvest: still not (it reads garden/money/prices alone, never the receipts)", money() === 0 && mlis().length === 0 && M.listens.indexOf("garden/money/prices") >= 0);
  const n0 = M.listens.length;
  M.ctx.gdnSec("money");
  ok("💰 Money: two listeners (garden/money/receipts, garden/money/budget), gardenmoney.js asked for once, 'Opening the money…'", M.listens.length === n0 + 2 && mlis().sort().join() === "garden/money/budget,garden/money/receipts" && money() === 1 && /Opening the money/.test(M.html()), M.listens.slice(n0));
  M.load(); M.serve("money/receipts", null);
  ok("…still opening until the budget is in too", /Opening the money/.test(M.html()));
  M.serve("money/budget", null);
  ok("…then 💰 Money draws (the year's summary and the buttons) and is remembered", /Spent in 2026/.test(M.html()) && /📸 Add a receipt/.test(M.html()) && M.ctx.HA_LS.getItem("ha_gd_sec") === "money");
  M.ctx.gdnSec("week"); M.ctx.gdnSec("money"); M.load();
  ok("going back and forth adds no listener and loads nothing again", M.listens.length === n0 + 2 && money() === 1);
  M.serve("money/prices", { tomato: { p: 2, unit: "lb" } }); M.serve("money/receipts", { "r-aaaa01": REC });
  const G = M.T.data().money;
  ok("the receipts listener and Harvest's prices listener each keep only their own key in gd.money (neither swallows the other)", G.prices && G.prices.tomato && G.receipts && G.receipts["r-aaaa01"] && "budget" in G, Object.keys(G));
  M.serve("money/receipts", null);
  ok("…and a receipts update leaves the prices alone", M.T.data().money.prices.tomato.p === 2 && !Object.keys(M.T.data().money.receipts).length);
  const N = boot(); N.ctx.gardenNowLines(); N.serve("picks", { tomato: { on: true } }); N.load(); N.serveAll({ picks: { tomato: { on: true } } }); N.ctx.gardenNowLines(); N.load();
  ok("the 🔴 NOW line never loads gardenmoney.js or reads the money", N.files().indexOf("gardenmoney.js") < 0 && N.listens.every(p => !/^garden\/money/.test(p)));
  const R = boot(); R.ctx.HA_LS.setItem("ha_gd_sec", "money"); R.open(); R.load(); R.serveAll({});
  ok("re-opened on a remembered 💰 Money, it opens there", R.T.sec() === "money" && R.files().indexOf("gardenmoney.js") >= 0);
}
{
  // the write split: one line in put() sends a money path to one checker
  ok("put(): money/prices → 🥕 Harvest's check, money/receipts and money/budget → 💰 Money's — one line decides", /if\(a\[1\]==="money"&&!\(a\[2\]==="prices"\?hvPutOk\(a,val\):moneyPutOk\(a,val\)\)\)return false;/.test(SRC) && SRC.split(":moneyPutOk(a,val)").length === 2);
  ok("GD_OK takes garden/money/receipts/r-<4–24> and garden/money/budget/<yyyy>, nothing looser", ["garden/money/receipts/r-ab12", "garden/money/receipts/r-" + "a".repeat(24), "garden/money/budget/2027"].every(p => (new RegExp(SRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1))).test(p))
    && !["garden/money/receipts/r-ab1", "garden/money/receipts/x-abcd", "garden/money/receipts/r-ABCD", "garden/money/receipts/r-abcd/lines", "garden/money/budget/27", "garden/money/budget/2027/total", "garden/money", "garden/money/receipts"].some(p => (new RegExp(SRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1))).test(p)));
  const S = ready({ picks: { tomato: { on: true } }, spaces: { "s-bed1aa": { name: "Bed 1", kind: "bed", order: 1, ts: 1 } } });
  ok("GD_MOM: the budget is Mom's; receipts and prices are not", S.T.MOM.test("garden/money/budget/2027") && !S.T.MOM.test("garden/money/receipts/r-abcd") && !S.T.MOM.test("garden/money/prices/tomato"));
  const rec = { store: "Garden shop", iso: "2026-11-20", lines: [{ t: "Pea seed", p: 3, cat: "seeds", crop: "tomato", space: "s-bed1aa" }], photoCount: 0, ts: 1 };
  ok("before gardenmoney.js is in, a receipt is refused (nothing checks it, so nothing goes)", S.T.put("garden/money/receipts/r-abcd01", rec) === false && S.writes.length === 0);
  S.ctx.gdnSec("money"); S.load(); S.serve("money/receipts", null); S.serve("money/budget", null);
  ok("with it in: a sane receipt goes (one set, the whole record)", S.T.put("garden/money/receipts/r-abcd01", rec) === true && S.writes.length === 1 && S.writes[0].op === "set" && S.writes[0].path === "garden/money/receipts/r-abcd01");
  ok("…a price still goes to Harvest's check, which isn't loaded on this tab — so it is refused, not waved through by Money's", S.T.put("garden/money/prices/tomato", { p: 2, unit: "lb" }) === false && S.writes.length === 1);
  ok("…a bad receipt (unknown kind) is refused by Money's check", S.T.put("garden/money/receipts/r-abcd02", Object.assign({}, rec, { lines: [{ t: "x", p: 1, cat: "candy" }] })) === false && S.writes.length === 1);
  ok("…a line tagged with a space that was put away still passes (↩ Undo of an older receipt)", (S.T.data().spaces["s-bed1aa"].hid = true, S.T.put("garden/money/receipts/r-abcd01", rec)) === true);
  ok("…the budget: Mom yes (one set)", S.T.put("garden/money/budget/2026", { total: 300 }) === true && S.writes[S.writes.length - 1].path === "garden/money/budget/2026");
  const D = ready({}, { mom: false, kiosk: true, role: "dad" }); D.ctx.gdnSec("money"); D.load(); D.serve("money/receipts", null); D.serve("money/budget", null);
  ok("Dad: a receipt yes, the budget no (refused by GD_MOM before Money's own check)", D.T.put("garden/money/receipts/r-dad001", { store: "Shop", iso: "2026-11-20", lines: [{ t: "Rake", p: 19, cat: "tools" }], photoCount: 0, ts: 1 }) === true && D.T.put("garden/money/budget/2026", { total: 300 }) === false && D.writes.length === 1);
  ok("Dad's Money tab has no budget button", !/gdmBudget\(\)/.test(D.html()) && /📸 Add a receipt/.test(D.html()));
  const Y = ready({}, { dry: true }); Y.ctx.gdnSec("money"); Y.load(); Y.serve("money/receipts", null); Y.serve("money/budget", null);
  ok("dry run: put() and the photo door say yes and write nothing", Y.T.put("garden/money/receipts/r-dry001", { store: "S", iso: "2026-11-20", lines: [{ t: "Rake", p: 19, cat: "tools" }], photoCount: 0, ts: 1 }) === true && Y.T.putPhoto("r-dry001", ["data:image/jpeg;base64,QUJD"]) === true && Y.writes.length === 0);
  ok("dry run: no Claude key is handed over (so the reader is never called)", Y.T.MNP.key() === "" && Y.T.MNP.dry() === true);
}
{
  // the photo door: gardenPhotos/<r-…> only, Mom or Dad, never in a dry run
  const S = ready({}); S.ctx.gdnSec("money"); S.load(); S.serve("money/receipts", null); S.serve("money/budget", null);
  ok("GD_PHOTO is exactly gardenPhotos/r-<4–24 of a-z0-9>", S.T.PHOTO.test("gardenPhotos/r-abcd") && !S.T.PHOTO.test("gardenPhotos/r-abc") && !S.T.PHOTO.test("gardenPhotos/abcd1") && !S.T.PHOTO.test("garden/money/receipts/r-abcd") && !S.T.PHOTO.test("gardenPhotos/r-abcd/0"));
  ok("putPhoto: one set of the pictures at gardenPhotos/<id>; null removes it", S.T.putPhoto("r-abcd01", ["data:image/jpeg;base64,QUJD"]) && S.T.putPhoto("r-abcd01", null) && S.writes.length === 2 && S.writes[0].op === "set" && S.writes[0].path === "gardenPhotos/r-abcd01" && S.writes[1].op === "remove" && S.writes[1].path === "gardenPhotos/r-abcd01", S.writes);
  ok("…refused: a bad id, a path trick, a non-picture, too many pictures", !S.T.putPhoto("r-ab", ["data:image/jpeg;base64,QUJD"]) && !S.T.putPhoto("r-abcd01/x", ["data:image/jpeg;base64,QUJD"]) && !S.T.putPhoto("r-abcd01", ["https://example.com/x.jpg"]) && !S.T.putPhoto("r-abcd01", Array(7).fill("data:image/jpeg;base64,QUJD")) && S.writes.length === 2);
  ok("readPhotos reads gardenPhotos/<id> once, only when asked (nothing read when the tab opened)", S.onces.length === 0 && (S.T.readPhotos("r-abcd01").catch(() => 0), S.onces.join() === "gardenPhotos/r-abcd01"));
  const K = boot({ mom: false }); K.open();
  ok("a kid's device: the photo door and the card do nothing and read nothing", K.T.putPhoto("r-abcd01", ["data:image/jpeg;base64,QUJD"]) === false && K.ctx.gardenMoneyCard() === null && K.writes.length === 0 && K.listens.length === 0 && K.scripts.length === 0);
}
{
  // the redraw rule (the hub's 2026-12-03): Money's own redraw skips busy() for its own selects and buttons, but never takes a typing box
  const S = ready({}); S.ctx.gdnSec("money"); S.load(); S.serve("money/receipts", null); S.serve("money/budget", null);
  let click = null; S.root.addEventListener = (ev, fn) => { if (ev === "click") click = fn; }; S.root.contains = () => true;
  const MN = S.ctx.HA_GARDEN_MONEY;
  S.ctx.gdmNew(true); S.ctx.gdmSet("store", "Gar");   // she is typing the store's name …
  S.ctx.document.activeElement = { tagName: "INPUT", type: "text" };
  S.root.innerHTML = "SHE IS TYPING";
  MN._test.ui().form.msg = "✓ Read 2 lines"; S.T.MNP.redraw();   // … when a read finishes and asks for a redraw
  ok("a redraw that lands while a typing box has focus waits: the page is not redrawn under her", S.root.innerHTML === "SHE IS TYPING" && S.T.mnWait() === true);
  S.ctx.document.activeElement = { tagName: "TEXTAREA" }; S.T.MNP.redraw();
  ok("…a text area too", S.root.innerHTML === "SHE IS TYPING");
  ok("…and it waits for her next tap (a click listener on the page)", typeof click === "function");
  S.ctx.document.activeElement = { tagName: "INPUT", type: "text" }; click();
  ok("a tap while she is still in a typing box (moving to the next box) still waits", S.root.innerHTML === "SHE IS TYPING");
  S.ctx.document.activeElement = { tagName: "BUTTON" }; click();
  ok("…her next tap elsewhere draws it, with what she typed kept (value=\"Gar\")", /value="Gar"/.test(S.html()) && /✓ Read 2 lines/.test(S.html()) && S.T.mnWait() === false);
  S.root.innerHTML = "SELECT IN FOCUS"; S.ctx.document.activeElement = { tagName: "SELECT" };
  S.ctx.gdmRow(0, "cat", "tools", 1);
  ok("Money's own select (a line's kind) redraws at once, even with the select still in focus — busy() would have blocked it", S.html() !== "SELECT IN FOCUS" && /✍️ Type in a receipt/.test(S.html()));
  S.root.innerHTML = "SELECT IN FOCUS"; S.serve("money/receipts", { "r-aaaa01": { store: "Elsewhere", iso: "2026-11-20", lines: [{ t: "Rake", p: 19, cat: "tools" }], photoCount: 0, ts: 1 } });
  ok("…but a listener's redraw (another device saved a receipt) still goes through busy(): nothing redrawn while anything has focus", S.root.innerHTML === "SELECT IN FOCUS");
  S.ctx.document.activeElement = { tagName: "INPUT", type: "checkbox" }; S.T.MNP.redraw();
  ok("the keep-photos tick counts as a tap, not typing", S.html() !== "SELECT IN FOCUS");
  S.ctx.gdnSec("week"); S.root.innerHTML = "ON THIS WEEK"; S.ctx.document.activeElement = null; S.T.MNP.redraw();
  ok("a late redraw from Money after she moved to another tab draws nothing", S.root.innerHTML === "ON THIS WEEK");
}
{
  // the 📊 Budget ▸ Overview card and Harvest's spent figure
  const S = boot({ today: "2027-06-01" });
  ok("gardenMoneyCard before anything is in: null (index.html shows Loading…); reads only receipts + budget; loads only gardenmoney.js", S.ctx.gardenMoneyCard() === null && S.listens.sort().join() === "garden/money/budget,garden/money/receipts" && S.files().join() === "gardenmoney.js", [S.listens, S.files()]);
  S.ctx.gardenMoneyCard();
  ok("…asking again adds nothing", S.listens.length === 2 && S.files().length === 1);
  const body = { innerHTML: "Loading…" }; S.ctx.document.getElementById("bud-garden").lastChild = body;
  S.load(); S.serve("money/receipts", { "r-aaaa01": { store: "Shop", iso: "2027-03-01", lines: [{ t: "Hose", p: 30, cat: "water" }, { t: "Candy", p: 2, cat: "other" }], photoCount: 0, ts: 1 } });
  ok("…still null until the budget is in", S.ctx.gardenMoneyCard() === null);
  S.serve("money/budget", null);
  const c1 = S.ctx.gardenMoneyCard();
  ok("no budget: 'Spent in 2027 $30' (other not counted), worked out from 1 receipt, no Budget row", /Spent in 2027/.test(c1) && /\$30</.test(c1) && /Worked out from 1 receipt/.test(c1) && !/Budget/.test(c1), c1);
  ok("…and the card on screen filled itself in (no page redraw)", body.innerHTML === c1);
  S.serve("money/budget", { "2027": { total: 100 } });
  const c2 = S.ctx.gardenMoneyCard();
  ok("with a budget: Budget $100, Left $70", /Budget/.test(c2) && /\$100/.test(c2) && /Left/.test(c2) && /\$70/.test(c2) && body.innerHTML === c2, c2);
  ok("the card wrote nothing", S.writes.length === 0);
  const H = ready({ picks: { tomato: { on: true } } });
  ok("hvSpent: undefined while the receipts aren't on this device (Harvest never loads them)", H.T.hvSpent() === undefined && H.files().indexOf("gardenmoney.js") < 0);
  H.ctx.gdnSec("harvest"); H.load(); H.serve("harvest", { "h-aaaa01": { crop: "tomato", qty: 2, unit: "count", iso: "2026-11-10", by: "mom", ts: 1 } }); H.serve("money/prices", null); H.load();
  ok("🥕 Harvest alone (a picking logged): no gardenmoney.js, no spent figure", H.files().indexOf("gardenmoney.js") < 0 && H.T.hvSpent() === undefined && /This year so far/.test(H.html()) && !/on the garden this year/.test(H.html()));
  H.ctx.gdnSec("money"); H.load(); H.serve("money/receipts", { "r-aaaa01": { store: "Shop", iso: "2026-11-20", lines: [{ t: "Hose", p: 30, cat: "water" }], photoCount: 0, ts: 1 } }); H.serve("money/budget", null);
  H.ctx.gdnSec("harvest");
  ok("once 💰 Money's receipts are in: Harvest shows 'Spent $30 on the garden this year'", H.T.hvSpent() === 30 && /Spent \$30 on the garden this year/.test(H.html()), H.T.hvSpent());
}
{
  // index.html: the card, the jump, the loader (about 520 bytes; never reads garden/, no listener, no timer)
  const a = INDEX.indexOf("// BUDGETTAB_START"), b = INDEX.indexOf("// BUDGETTAB_END"), BT = INDEX.slice(a, b);
  ok("📊 Overview: one 🌱 Garden card after the ESA card, filled by garden.js's gardenMoneyCard, else gardenLoad() and Loading…", BT.split("window.gardenMoneyCard()").length === 2 && /if\(typeof gardenOn==="function"&&gardenOn\(\)\)\{ const G=typeof window\.gardenMoneyCard==="function"\?window\.gardenMoneyCard\(\):\(gardenLoad\(\),null\); h\+=card\('garden',"gardenMoneyOpen\(\)"/.test(BT) && BT.indexOf("card('garden'") > BT.indexOf("card('esa'"));
  const g = INDEX.indexOf("// GARDEN_START"), ge = INDEX.indexOf("// GARDEN_END"), GB = INDEX.slice(g, ge);
  ok("the jump: gardenMoneyOpen remembers 💰 Money, opens the Garden page, and asks garden.js to show it", /function gardenMoneyOpen\(\)\{ try\{ HA_LS\.setItem\('ha_gd_sec','money'\); \}catch\(e\)\{\} mpGoto\('garden'\); if\(window\.gardenMoneyGo\) gardenMoneyGo\(\); \}/.test(GB));
  ok("gardenLoad repaints the Overview too once garden.js arrives", /on=\(\)=>tab==="moms-plan"&&\(\/\^\(dad\)\?garden\$\/\.test\(mpSubView\)\|\|mpSubView==="budget"\|\|giftHomeBase\(\)\)/.test(GB));
  ok("index.html never names gardenmoney.js or HA_GARDEN_MONEY, and the card's line reads nothing itself", INDEX.indexOf("gardenmoney") < 0 && INDEX.indexOf("HA_GARDEN_MONEY") < 0 && !/db\.ref|garden\//.test(BT.split("\n").filter(l => /gardenMoneyCard/.test(l)).join("")));
}

console.log("\n# 🗺 the map on the page (GARDENMAPPAGE 2026-12-03): a button on ⚙ My garden ▸ 🧺 Spaces; loaded and read only once it is tapped; its own write check");
{
  const MSPC = { "s-bed1aa": { name: "Bed 1", kind: "bed", w: 4, l: 8, order: 1, ts: 1 } };
  const MPL = { p1: { crop: "tomato", year: 2026, season: "spring", how: "seed", key: "seed-spring", space: "s-bed1aa", ts: 1 } };
  const M = boot(); M.open(); M.load(); M.serveAll({ plantings: MPL }); M.load(); M.serve("spaces", MSPC);
  const map = () => M.files().filter(f => f === "gardenmap.js").length, mlis = () => M.listens.filter(p => /^garden\/(perms|marks)$/.test(p));
  ["week", "crops", "seeds", "harvest", "money", "mine"].forEach(k => { M.ctx.gdnSec(k); M.load(); });
  ok("every tab, ⚙ My garden included: gardenmap.js not loaded, garden/perms and garden/marks not read", map() === 0 && mlis().length === 0, M.files());
  ok("⚙ My garden ▸ 🧺 Spaces has the 🗺 Open the map button (not a tab)", /onclick="gdnMapOpen\(\)">🗺 Open the map/.test(M.html()) && !M.T.TABS.some(t => /map/i.test(t[0] + t[1])));
  const n0 = M.listens.length;
  M.ctx.gdnMapOpen();
  ok("tapping it: three listeners (garden/perms, garden/marks, and — GARDENMAPPHOTOHOOK — garden/mapbg), gardenmap.js asked for once, 'Opening the map…'", M.listens.length === n0 + 3 && mlis().sort().join() === "garden/marks,garden/perms" && M.listens.slice(n0).indexOf("garden/mapbg") >= 0 && map() === 1 && /Opening the map/.test(M.html()), M.listens.slice(n0));
  M.load(); M.serve("perms", null); M.serve("marks", null);
  ok("…then the map draws, with a way back", /🗺 Garden map/.test(M.html()) && M.T.mapOpen() === true);
  M.ctx.gdnMapBack();
  ok("← Back: on ⚙ My garden again, the map closed", M.T.mapOpen() === false && M.T.sec() === "mine" && /🗺 Open the map/.test(M.html()));
  const N = boot(); N.ctx.gardenNowLines(); N.serve("picks", { tomato: { on: true } }); N.load(); N.serveAll({ picks: { tomato: { on: true } } }); N.ctx.gardenNowLines(); N.load();
  ok("the 🔴 NOW line never loads gardenmap.js or gardenmapphoto.js, and never reads perms, marks or mapbg", N.files().indexOf("gardenmap.js") < 0 && N.files().indexOf("gardenmapphoto.js") < 0 && N.listens.every(p => !/^garden\/(perms|marks|mapbg)$/.test(p)));
}
{
  const RE = new RegExp(SRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1));
  ok("GD_OK takes garden/plantings/<pid>/cells, garden/perms/pm-<4–24>, garden/marks/mk-<4–24>, nothing looser", ["garden/plantings/p1/cells", "garden/perms/pm-ab12", "garden/marks/mk-" + "a".repeat(24)].every(p => RE.test(p))
    && !["garden/plantings/p1/cells/x", "garden/perms/pm-ab1", "garden/perms/ab12cd", "garden/marks/mk-ABCD", "garden/marks/mk-abcd/x", "garden/perms", "garden/marks"].some(p => RE.test(p)));
  ok("put(): cells, perms and marks go to the map's own check — one line", /if\(\(a\[1\]==="plantings"&&a\[3\]==="cells"\)\|\|a\[1\]==="perms"\|\|a\[1\]==="marks"\)\{if\(!mapPutOk\(a,val\)\)return false;\}/.test(SRC) && SRC.split("mapPutOk(a,val)").length === 3);
  const sp = { "s-bed1aa": { name: "Bed 1", kind: "bed", w: 4, l: 8, order: 1, ts: 1 } }, pl = { p1: { crop: "tomato", year: 2026, season: "spring", how: "seed", key: "seed-spring", space: "s-bed1aa", ts: 1 } };
  const S = ready({ spaces: sp, plantings: pl }, { today: "2026-12-03" });
  ok("GD_MOM leaves the map's paths out (Dad keeps the map too)", !S.T.MOM.test("garden/perms/pm-abcd") && !S.T.MOM.test("garden/marks/mk-abcd") && !S.T.MOM.test("garden/plantings/p1/cells"));
  ok("before gardenmap.js is in, a marker is refused (nothing checks it, so nothing goes)", S.T.put("garden/marks/mk-abcd01", { kind: "tree", x: 1, y: 1, ts: 1 }) === false && S.writes.length === 0);
  S.ctx.gdnSec("mine"); S.load(); S.ctx.gdnMapOpen(); S.load(); S.serve("perms", null); S.serve("marks", null);
  ok("with it in: a marker goes (one set) and squares go (one set); a bad marker is refused", S.T.put("garden/marks/mk-abcd01", { kind: "tree", x: 1, y: 1, ts: 1 }) === true && S.T.put("garden/plantings/p1/cells", { x: 0, y: 0, w: 2, h: 2 }) === true
    && S.T.put("garden/marks/mk-abcd02", { kind: "moat", x: 1, y: 1, ts: 1 }) === false && S.writes.length === 2 && S.writes.every(w => w.op === "set"));
  const D = ready({ spaces: sp, plantings: pl }, { mom: false, kiosk: true, role: "dad", today: "2026-12-03" }); D.ctx.gdnSec("mine"); D.load(); D.ctx.gdnMapOpen(); D.load(); D.serve("perms", null); D.serve("marks", null);
  ok("Dad: a marker yes", D.T.put("garden/marks/mk-dad001", { kind: "spigot", x: 3, y: 3, ts: 1 }) === true && D.writes.length === 1);
  const Y = ready({ spaces: sp, plantings: pl }, { dry: true, today: "2026-12-03" }); Y.ctx.gdnSec("mine"); Y.load(); Y.ctx.gdnMapOpen(); Y.load(); Y.serve("perms", null); Y.serve("marks", null);
  ok("dry run: put() says yes and writes nothing", Y.T.put("garden/marks/mk-dry001", { kind: "tree", x: 1, y: 1, ts: 1 }) === true && Y.writes.length === 0);
  const K = boot({ mom: false, kiosk: false }); K.open(); K.ctx.gdnMapOpen(); K.load();
  ok("a kid's device: the button does nothing, nothing read or loaded", K.T.mapOpen() === false && K.listens.length === 0 && K.scripts.length === 0);
}

// ════════ GARDENJOBSHOOK (plan step 7, 2026-12-03): 📤 Send on This week — gardenjobs.js hooked into the page ════════
console.log("\n# GARDENJOBSHOOK: 📤 Send a garden job (gardenjobs.js on the page)");
const JST = (name, w) => Object.assign({ name }, w, { ts: 5 });
const JOBD = () => ({ place: { has: { shelf: true } }, picks: { tomato: { on: true, ts: 1 }, "onion-bulb": { on: true, ts: 1 }, kale: { on: true, ts: 1 } },
  plantings: { p1: { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-12-20" }, ts: 1 },
               p2: { crop: "onion-bulb", year: 2026, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-12-12" }, ts: 1 } },
  steps: { tomato: { "ms-cal01": JST("Order seed", { from: "01-05", to: "01-20" }) } } });
const KIDS = [{ id: "ava", name: "Ava" }, { id: "ben", name: "Ben" }];
function jobPage(o) {   // This week, open and loaded, with gardenjobs.js in and a made-up roster
  o = Object.assign({ today: "2027-01-10" }, o || {});
  const S = boot(o); S.ctx.ROSTER_DEF = KIDS; S.ctx.calendarData = { events: {} };
  S.open(o.role); S.load(); S.serveAll(o.d || JOBD()); S.load(); S.T.setData(o.d || JOBD()); S.T.reset(); S.T.draw();
  for (let i = 0; i < 3; i++) { S.load(); S.T.draw(); }
  if (S.fns["garden/jobs"]) S.fns["garden/jobs"]({ val: () => null });
  S.writes.length = 0; S.J = S.ctx.HA_GARDEN_JOBS; S.JT = S.ctx._gjTest; return S;
}
const sends = h => (h.match(/gdjSend\(&#39;[^&]*/g) || []).map(x => x.slice(13));
{
  const RE = new RegExp(SRC.match(/const GD_OK=(\/.*\/);/)[1].slice(1, -1));
  ok("GD_OK takes garden/jobs/<4–40> and its /mk, nothing looser", ["garden/jobs/jab12", "garden/jobs/j" + "a".repeat(39), "garden/jobs/jab12/mk"].every(p => RE.test(p))
    && !["garden/jobs", "garden/jobs/abc", "garden/jobs/j" + "a".repeat(40), "garden/jobs/jab12/t", "garden/jobs/jab12/mk/x", "garden/jobs/ja.b12"].some(p => RE.test(p)));
  ok("put(): garden/jobs goes to gardenjobs.js's own check — one line", /if\(a\[1\]==="jobs"&&!jbPutOk\(path,val\)\)return false;/.test(SRC) && SRC.split("jbPutOk(path,val)").length === 3 && SRC.split("jbPutOk(").length === 3);   // the one call + its definition
  ok("the jobs paths are not Mom-only in GD_MOM (Dad sends to the lists and the calendar)", !/jobs/.test(SRC.match(/const GD_MOM=(\/.*\/);/)[1]));
  ok("FILES.jobs is gardenjobs.js, ready when HA_GARDEN_JOBS is", /jobs:\{f:"gardenjobs\.js",ok:\(\)=>!!window\.HA_GARDEN_JOBS\}/.test(SRC));
  const wakeSrc = SRC.slice(SRC.indexOf("function wake(){"), SRC.indexOf("\n", SRC.indexOf("function wake(){")));
  ok("wake() (the 🔴 NOW line's path) never asks for the jobs", !/jobs|jb/.test(wakeSrc));
  const blk = SRC.slice(SRC.indexOf("// GARDENJOBSHOOK_START"), SRC.indexOf("// GARDENJOBSHOOK_END"));
  ok("the hook pays nothing and never writes outside garden/ itself (no bank, no db, no week*/config/settings/calendar)", blk.length > 500 && !/bankDirect|cuUnpay|db\.ref|momday\/|dadday\/|calendar\/|week\d|config\/|settings\/|curriculum/.test(blk.replace(/^\/\/.*$/gm, "")));
  ok("no family's names in the hook", !/howe|adrienne|andrew|lincoln|ellis|lucy|julian/i.test(blk));
}
{
  const N = boot({ today: "2027-01-10" }); N.ctx.ROSTER_DEF = KIDS; N.ctx.gardenNowLines(); N.serve("picks", JOBD().picks); N.load(); N.serveAll(JOBD()); N.ctx.gardenNowLines(); N.load(); N.ctx.gardenNowLines();
  ok("the 🔴 NOW line: gardenjobs.js never loaded, garden/jobs never read", N.files().indexOf("gardenjobs.js") < 0 && N.listens.indexOf("garden/jobs") < 0, N.files());
  const E = ready({ place: { has: { shelf: true } }, picks: {} }, { today: "2027-01-10" }); E.load(); E.T.draw();
  ok("This week with no picks: gardenjobs.js not loaded, garden/jobs not read", E.files().indexOf("gardenjobs.js") < 0 && E.listens.indexOf("garden/jobs") < 0, E.files());
  const K = boot({ mom: false, kiosk: false }); K.open(); K.load();
  ok("a kid's device: 🔒 Mom and Dad only — nothing loaded, nothing read (no garden/jobs, no gardenJobs)", K.scripts.length === 0 && K.listens.length === 0 && /Mom and Dad only/.test(K.html()));
  const C = boot({ today: "2027-01-10" }); C.ctx.HA_LS.setItem("ha_gd_sec", "crops"); C.open(); C.load(); C.serveAll(JOBD()); C.load(); C.T.setData(JOBD()); C.T.draw(); C.load();
  ["crops", "seeds", "mine"].forEach(k => { C.ctx.gdnSec(k); C.load(); });
  ok("Crops, Seeds, My garden: gardenjobs.js not loaded, garden/jobs not read", C.files().indexOf("gardenjobs.js") < 0 && C.listens.indexOf("garden/jobs") < 0, C.files());
}
{
  const S = jobPage(), h = S.html(), sn = sends(h);
  ok("This week (Mom): gardenjobs.js loaded once, one garden/jobs listener", S.files().filter(f => f === "gardenjobs.js").length === 1 && S.T.jbOn() === true && !!S.fns["garden/jobs"]);
  ok("📤 Send on a start line, a seedling step and a 🧰 step to do (" + sn.length + ")", sn.some(r => /^s\|/.test(r)) && sn.some(r => /^g\|p1\|/.test(r)) && sn.some(r => r === "u|tomato|ms-cal01|y2027"), sn);
  const W = ready({ place: { has: { gh: "unheated" } }, picks: { kale: { on: true, ts: noon("2026-10-01") }, spinach: { on: true, ts: noon("2026-10-01") } } }, { today: "2026-12-01" }); for (let i = 0; i < 3; i++) { W.load(); W.T.draw(); }
  const missed = W.html().split('class="gdn-line missed"').slice(1).map(c => c.slice(0, c.indexOf('class="gdn-line')));
  ok("🌧 missed lines get no 📤 Send (" + missed.length + " missed)", missed.length > 0 && missed.every(c => c.indexOf("gdjSend(") < 0) && /gdjSend\(/.test(W.html()));
  const U = jobPage({ today: "2027-03-10" });
  const watch = U.html().split('gdn-line gdn-watch').slice(1).map(c => c.slice(0, c.indexOf('class="gdn-line') < 0 ? 4000 : c.indexOf('class="gdn-line')));
  ok("👀 watch lines get no 📤 Send (" + watch.length + " watch; " + sends(U.html()).length + " other lines have one)", watch.length > 0 && watch.every(c => c.indexOf("gdjSend(") < 0) && sends(U.html()).length > 0);
  ok("🌿 Weeding gets no 📤 Send (its ✓ Weeded says who weeded and how long)", !/k:"w"/.test(SRC) && /🌿 Weeding is\n\/\/ not/.test(SRC));
  S.ctx.gdnSec("crops");
  ok("leaving This week (Crops): the jobs let go — garden/jobs off, gardenjobs.js not asked for again", S.T.jbOn() === false && S.offs.indexOf("garden/jobs") >= 0 && !S.fns["garden/jobs"]);
  S.ctx.gdnSec("week"); S.load();
  ok("back on This week: listening again", S.T.jbOn() === true && !!S.fns["garden/jobs"] && S.files().filter(f => f === "gardenjobs.js").length === 1);
  S.ctx.mpSubView = "kitchen"; S.serve("picks", JOBD().picks);
  ok("leaving the Garden page: the next change lets go of the jobs", S.T.jbOn() === false && !S.fns["garden/jobs"]);
}
{
  // Mom: the form end to end — a kid's job (stars she types), Dad's list, the calendar
  const S = jobPage(), ref = sends(S.html()).find(r => /^s\|/.test(r));
  S.ctx.gdjSend(ref);
  const f = S.html();
  ok("Mom's form: My list · Dad's list · each kid · 📅 Family calendar", /📝 My list/.test(f) && /📝 Dad’s list/.test(f) && /🧒 Ava/.test(f) && /🧒 Ben/.test(f) && /📅 Family calendar/.test(f));
  S.ctx.gdjTo("ava"); S.ctx.gdjSet("stars", "3"); S.ctx.gdjSave();
  const w = S.writes.filter(x => x.op === "update");
  const up = w.length === 1 ? w[0].val : {}, P = Object.keys(up);
  const jid = (P.find(p => /^garden\/jobs\//.test(p)) || "").split("/")[2];
  ok("send to a kid: ONE update — garden/jobs/<jid> + gardenJobs/ava/<jid> (stars 3), nothing else", S.writes.length === 1 && w.length === 1 && P.length === 2 && up["gardenJobs/ava/" + jid] && up["gardenJobs/ava/" + jid].stars === 3 && up["garden/jobs/" + jid].to === "ava" && up["garden/jobs/" + jid].by === "mom", S.writes);
  ok("… no bank call, no list, no calendar, no week*, no config/settings", !P.some(p => /^(bank|momday|dadday|calendar|week|config|settings|curriculum)/.test(p)));
  const ref2 = sends(S.html()).find(r => /^g\|/.test(r)); S.ctx.gdjSend(ref2); S.ctx.gdjTo("cal"); S.writes.length = 0;
  const gx = S.T.growNow("2027-01-10").find(o => o.s.from > "2027-01-10"), refX = gx && "g|" + gx.pid + "|" + gx.s.step;
  if (refX) { S.ctx.gdjCancel(); S.ctx.gdjSend(refX); S.ctx.gdjTo("cal"); }
  ok("the calendar's day starts on the step's own date (" + (gx && gx.s.from) + "), not the day it was sent", !!gx && S.JT.form().day === gx.s.from, [S.JT.form().day, gx && gx.s.from]);
  S.ctx.gdjCancel(); S.ctx.gdjSend(ref2); S.ctx.gdjTo("cal");
  ok("the calendar choice says plainly who will see it", /Everyone who sees the family calendar will see this\./.test(S.html()));
  S.ctx.gdjSave();
  const cu = (S.writes[0] || {}).val || {}, ev = Object.keys(cu).find(p => /^calendar\/events\//.test(p));
  ok("send to the calendar: ONE update — the job + ONE event of exactly the six plain fields (no hold, no mins)", S.writes.length === 1 && Object.keys(cu).length === 2 && !!ev && Object.keys(cu[ev]).sort().join() === "addedBy,date,emoji,time,title,who" && cu[ev].who === "family" && cu[ev].time === "" && !("hold" in cu[ev]) && !("mins" in cu[ev]), cu);
  const ref3 = sends(S.html()).find(r => /^u\|/.test(r)); S.ctx.gdjSend(ref3); S.ctx.gdjTo("dad"); S.writes.length = 0; S.ctx.gdjSave();
  const du = (S.writes[0] || {}).val || {}, dp = Object.keys(du).find(p => /^dadday\//.test(p));
  ok("send to Dad's list (by Mom's tap): ONE update — the job + dadday/<today>/todos/gd<jid> {text, done:false, ts, src, gd}", S.writes.length === 1 && !!dp && /^dadday\/2027-01-10\/todos\/gdj/.test(dp) && Object.keys(du[dp]).sort().join() === "done,gd,src,text,ts" && du[dp].done === false, du);
  ok("📤 Jobs sent lists all three", /📤 Jobs sent \(3\)/.test(S.html()));
  // a planting started in the garden: the jobs file asked for the same put() the line's button makes
  const g = S.T.jbCtx();
  ok("the ctx hands gardenjobs.js the role, GD_OK, isDone, markDone and redraw", g.role === "mom" && g.OK === S.T.OK && typeof g.isDone === "function" && typeof g.markDone === "function" && typeof g.redraw === "function");
}
{
  // Dad on his own link: the two lists and the calendar, never a kid
  const D = jobPage({ mom: false, kiosk: true, role: "dad" }), ref = sends(D.html()).find(r => /^s\|/.test(r));
  ok("Dad's link: This week has 📤 Send", !!ref && D.T.jbOn() === true);
  D.ctx.gdjSend(ref); const f = D.html();
  ok("Dad's form: My list · Mom's list · 📅 Family calendar — no kid", /📝 My list/.test(f) && /📝 Mom’s list/.test(f) && /📅 Family calendar/.test(f) && !/🧒/.test(f));
  D.ctx.gdjTo("ava"); D.ctx.gdjSave();
  ok("… and a kid can't be chosen (nothing written)", D.writes.length === 0);
  D.ctx.gdjTo("mom"); D.ctx.gdjSave();
  const u = (D.writes[0] || {}).val || {};
  ok("Dad → Mom's list: ONE update, by:dad, momday/<today>/todos/gd<jid>", D.writes.length === 1 && Object.keys(u).some(p => /^momday\/2027-01-10\/todos\/gdj/.test(p)) && Object.values(u).some(v => v && v.by === "dad"));
  D.writes.length = 0; D.ctx.gdjSend(sends(D.html()).find(r => /^g\|/.test(r))); D.ctx.gdjTo("cal"); D.ctx.gdjSave();
  const cu = (D.writes[0] || {}).val || {}, ev = Object.keys(cu).find(p => /^calendar\/events\//.test(p));
  ok("Dad → the family calendar: ONE update, the plain event says addedBy:dad", D.writes.length === 1 && !!ev && cu[ev].addedBy === "dad" && !("hold" in cu[ev]));
  D.writes.length = 0; D.ctx.gdjSend(sends(D.html()).find(r => /^u\|/.test(r))); D.ctx.gdjTo("dad"); D.ctx.gdjSave();
  ok("Dad → his own list: ONE update, dadday/<today>/todos/gd<jid>", D.writes.length === 1 && Object.keys(D.writes[0].val).some(p => /^dadday\/2027-01-10\/todos\/gdj/.test(p)));
  ok("… a kid's job path is refused for Dad even through put()", D.T.put("garden/jobs/jdad01", { k: "s", t: "x", to: "ava", day: "2027-01-10", by: "dad", ts: 1, crop: "kale", key: "k", year: 2027, season: "", how: "", f: "sown" }) === false);
}
{
  // dry run: the whole send writes nothing (and pays nothing — no bank in either file)
  const Y = jobPage({ dry: true }), ref = sends(Y.html()).find(r => /^s\|/.test(r));
  Y.ctx.gdjSend(ref); Y.ctx.gdjTo("ava"); Y.ctx.gdjSet("stars", "2"); Y.ctx.gdjSave();
  Y.ctx.gdjSend(sends(Y.html()).find(r => /^g\|/.test(r))); Y.ctx.gdjTo("cal"); Y.ctx.gdjSave();
  ok("?dryrun=1: sending to a kid and the calendar writes nothing", Y.writes.length === 0);
}
{
  // ticks come back: markDone makes the SAME put() the line's own button makes; isDone reads the same records
  const S = jobPage(), T = S.T;
  const lines = T.lines(), sid = Object.keys(lines).find(k => /^onion-bulb\|seed-spring\|2027$/.test(k)), L = lines[sid];
  T.setRoot(S.root, "<nav/>"); S.ctx.gdnStartAsk(sid); S.ctx.gdnStartSave("2027-01-09");
  const btn = S.writes.filter(w => /^garden\/plantings\//.test(w.path))[0]; S.writes.length = 0; S.T.data().plantings = JOBD().plantings;
  const rs = { k: "s", t: "Sow onions", to: "mom", day: "2027-01-10", by: "mom", ts: 1, crop: L.crop, key: L.key, year: L.year, season: L.season, how: L.row.place, f: "sown" };
  ok("isDone (s): false before, true once a planting of that crop · key · year is there", T.jbIsDone(rs) === false);
  ok("markDone (s): one set of garden/plantings/p<jid> — the same record ✓ Started writes", T.jbMark(rs, "2027-01-09", "jab001") === true && S.writes.length === 1 && S.writes[0].op === "set" && S.writes[0].path === "garden/plantings/pjab001"
    && JSON.stringify(Object.assign({}, S.writes[0].val, { ts: 0 })) === JSON.stringify(Object.assign({}, btn.val, { ts: 0 })), [S.writes, btn]);
  ok("… and then isDone (s) is true", T.jbIsDone(rs) === true);
  ok("markDone (s) needs the job's id (never a random second planting)", T.jbMark(rs, "2027-01-09", "") === false);
  const rg = { k: "g", t: "Pot up", to: "dad", day: "2027-01-10", by: "mom", ts: 1, pid: "p1", step: "potup", f: "potted", crop: "tomato" };
  S.writes.length = 0;
  ok("isDone (g): false while the step isn't marked", T.jbIsDone(rg) === false);
  ok("markDone (g): one field, garden/plantings/p1/did/potted = the day (the step's ✓)", T.jbMark(rg, "2027-01-10") === true && S.writes.length === 1 && S.writes[0].path === "garden/plantings/p1/did/potted" && S.writes[0].val === "2027-01-10" && T.jbIsDone(rg) === true);
  ok("markDone (g): never before the planting was started (same as the step's own ✓)", (S.writes.length = 0, T.jbMark(Object.assign({}, rg, { f: "up" }), "2026-12-01")) && S.writes[0].val === "2026-12-20");
  ok("isDone (g): a planting that is gone counts as nothing left to do", T.jbIsDone(Object.assign({}, rg, { pid: "pgone" })) === true && T.jbMark(Object.assign({}, rg, { pid: "pgone" }), "2027-01-10") === false);
  const ru = { k: "u", t: "Order seed", to: "mom", day: "2027-01-10", by: "mom", ts: new Date(2027, 0, 10, 9).getTime(), crop: "tomato", key: "ms-cal01", year: "2027" };
  S.writes.length = 0;
  ok("isDone (u): false before", T.jbIsDone(ru) === false);
  ok("markDone (u, a yearly step): garden/stepdone/tomato/ms-cal01/2027 = the day (✓ Done's own write)", T.jbMark(ru, "2027-01-10") === true && S.writes.length === 1 && S.writes[0].path === "garden/stepdone/tomato/ms-cal01/2027" && S.writes[0].val === "2027-01-10" && T.jbIsDone(ru) === true);
  S.writes.length = 0;
  ok("markDone (u, a planting's step): garden/plantings/p1/own/<key>", T.jbMark({ k: "u", crop: "tomato", key: "ms-aft01", pid: "p1", ts: new Date(2027, 0, 10, 9).getTime() }, "2027-01-10") === true && S.writes[0].path === "garden/plantings/p1/own/ms-aft01");
  ok("isDone (u): an earlier done (before the job was sent) doesn't count", T.jbIsDone({ k: "u", crop: "tomato", key: "ms-aft01", pid: "p1", ts: new Date(2027, 0, 11, 9).getTime() }) === false);
  { // the hub's look-into 2026-12-03: a planting whose start day is still ahead — its step is left alone, never given a future day
    const d = JOBD(); d.plantings.p2.did.sown = "2027-01-20";
    const F = jobPage({ d }); F.writes.length = 0;
    const rf = { k: "g", pid: "p2", step: "sprout", f: "up", crop: "onion-bulb", ts: 1 };
    ok("future start day: markDone (g) writes nothing, isDone stays false", F.T.jbMark(rf, "2027-01-10") === false && F.writes.length === 0 && F.T.jbIsDone(rf) === false);
    ok("…and a planting's own step (u) the same", F.T.jbMark({ k: "u", crop: "onion-bulb", key: "ms-x01", pid: "p2", ts: 1 }, "2027-01-10") === false && F.writes.length === 0);
    F.fns["garden/jobs"]({ val: () => ({ jfu001: { k: "g", t: "Watch for sprouts", to: "ava", day: "2027-01-10", by: "mom", ts: 1, pid: "p2", step: "sprout", f: "up", crop: "onion-bulb" } }) });
    let threw = false; try { F.fns["gardenJobs/ava/jfu001"]({ val: () => ({ t: "x", show: "2027-01-10", due: "2027-01-30", gd: "jfu001", ts: 1, done: "2027-01-10" }) }); F.J.sync(); } catch (e) { threw = true; }
    ok("…the kid's tick arrives: nothing thrown, the garden untouched, the job not settled (left alone)", !threw && F.writes.every(w => !/^garden\/plantings/.test(w.path)) && F.writes.every(w => !(w.val && w.val["garden/jobs/jfu001/mk"])), F.writes); }
  ok("markDone never takes a day after today", (S.writes.length = 0, T.jbMark(Object.assign({}, rg, { f: "harden" }), "2027-02-01")) && S.writes[0].val === "2027-01-10");
  // the sync on the page: Mom ticks the copy on her list → the garden is marked by the same put(), and the job settles
  S.writes.length = 0;
  S.fns["garden/jobs"]({ val: () => ({ jsy001: { k: "g", t: "Harden off", to: "mom", day: "2027-01-10", by: "mom", ts: 1, pid: "p2", step: "harden", f: "harden", crop: "onion-bulb" } }) });
  const cp = "momday/2027-01-10/todos/gdjsy001";
  ok("an open job: one listener on its copy only (no listener on any other list)", !!S.fns[cp] && S.listens.filter(p => /^(momday|dadday)\//.test(p)).length === 1);
  S.fns[cp]({ val: () => ({ text: "Harden off (🌱 Garden)", done: true, doneOn: "2027-01-10", ts: 1, src: "garden", gd: "jsy001" }) });
  S.J.sync();
  ok("ticked on her list → garden/plantings/p2/did/harden = that day (set) + garden/jobs/jsy001/mk (update)", S.writes.some(w => w.op === "set" && w.path === "garden/plantings/p2/did/harden" && w.val === "2027-01-10") && S.writes.some(w => w.op === "update" && w.val["garden/jobs/jsy001/mk"] === "2027-01-10"), S.writes);
  ok("… and the sync wrote nothing else (no bank, no week*, no other list)", S.writes.every(w => w.path === "garden/plantings/p2/did/harden" || (w.op === "update" && Object.keys(w.val).every(p => p === "garden/jobs/jsy001/mk"))));
}
async function jobsRefused() {
  // a refused write is seen and said plainly, and never looks sent
  const S = jobPage(), ref = sends(S.html()).find(r => /^s\|/.test(r));
  let rej; S.upd = () => new Promise((res, no) => { rej = no; });
  S.ctx.gdjSend(ref); S.ctx.gdjTo("dad"); S.ctx.gdjSave();
  ok("while the write is out: '⏳ Saving…', never 'sent'", /⏳ Saving…/.test(S.html()) && !/class="gdj-chip">📝/.test(S.html()) && !/class="gdj-chip ok"/.test(S.html()));
  rej({ code: "PERMISSION_DENIED" }); await new Promise(r => setImmediate(r));
  const h = S.html();
  ok("refused: 'Couldn’t save — try again.' on the page, the job taken back off the screen", /Couldn’t save — try again\./.test(h) && !/⏳ Saving…/.test(h) && !/📤 Jobs sent/.test(h) && Object.keys(S.JT.data()).length === 0, txt(h).slice(0, 400));
  S.upd = null;
}

(async () => {
  await jobsRefused();
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();

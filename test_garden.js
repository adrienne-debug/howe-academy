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
  const S = { writes: [], listens: [], onces: [], fns: {}, scripts: [], repaints: 0, mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-01" };
  const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } });
  const nodes = {};
  const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
    head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
  const db = o.noDb ? null : { ref(p) { const P = p === undefined ? "" : p; return {
    set(v) { S.writes.push({ op: "set", path: P, val: clone(v) }); }, update(v) { S.writes.push({ op: "update", path: P, val: clone(v) }); },
    remove() { S.writes.push({ op: "remove", path: P }); }, push(v) { S.writes.push({ op: "push", path: P }); },
    on(ev, fn) { S.listens.push(P); S.fns[P] = fn; }, once(ev, fn) { S.onces.push(P); } }; } };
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
  ok("Mom opens it: listeners on garden/place, picks, dates, plantings, snooze — and only there", M.listens.slice().sort().join() === "garden/dates,garden/picks,garden/place,garden/plantings,garden/snooze", M.listens);
  ok("… and the three base files load (crop table, date engine, greenhouse rules) — not the extra crops", M.files().sort().join() === "gardengh.js,gardenpack_nc_central.js,gardenstart.js", M.files());
  M.open();
  ok("re-opening adds no listener and loads nothing again", M.listens.length === 5 && M.scripts.length === 3);
  ok("while the files and data come in it says it is opening", /Opening the garden/.test(M.html()));
  M.load(); M.serveAll({});
  ok("then This week, with the friendly start for a family with no picks", /Pick the crops you want to grow/.test(M.html()) && /gdnSec\('crops'\)/.test(M.html()));
  ok("opening it wrote nothing", M.writes.length === 0);
  const D = boot({ mom: false, kiosk: true }); D.open("dad");
  ok("Dad's own link opens it (role dad), with the same listeners", D.T.role() === "dad" && D.listens.length === 5 && !/Mom and Dad only/.test(D.html()));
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

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

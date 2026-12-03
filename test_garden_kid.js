// test_garden_kid.js — GARDENKID (plan step 7, design NOTES_garden_jobs_design.md §3, approved 2026-12-03).
// gardenkid.js alone, in a vm with a made-up family (kids "ava" and "ben") and a fake database whose writes are answered or refused
// by hand, and a fake bank. No index.html, no garden.js, no real database.
//   run:  node test_garden_kid.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  (" + JSON.stringify(x).slice(0, 300) + ")" : "")); } };
const SRC = fs.readFileSync(path.join(__dirname, "gardenkid.js"), "utf8");
const TODAY = "2027-03-10";   // a Wednesday
const tick = () => new Promise(r => setTimeout(r, 0));

function world(o) {
  o = o || {};
  const writes = [], answers = [], reads = [], listeners = {}, bankCalls = [];
  const db = {
    ref: p => ({
      update: up => { writes.push(JSON.parse(JSON.stringify(up))); return new Promise((res, rej) => answers.push({ res, rej })); },
      once: () => { reads.push(p); return Promise.resolve({ val: () => (o.data || {})[p] || null }); },
      on: (ev, fn) => { reads.push("on:" + p); (listeners[p] = listeners[p] || []).push(fn); },
      off: (ev, fn) => { listeners[p] = (listeners[p] || []).filter(f => f !== fn); }
    })
  };
  let now = 1e12;
  const RealDate = Date;
  function FakeDate(...a) { return a.length ? new RealDate(...a) : new RealDate(now); }
  FakeDate.now = () => now; FakeDate.UTC = RealDate.UTC; FakeDate.parse = RealDate.parse;
  const w = {
    console: { warn: () => {}, log: () => {} }, Promise, JSON, Math, Object, String, Number, Array, isFinite, Date: FakeDate,
    _todayStr: () => TODAY, _dryRun: () => !!o.dry, tab: "kids", draws: 0, soon: 0, toasts: [],
    ROSTER_DEF: [{ id: "ava", name: "Ava", color: "#f00", schoolAge: true }, { id: "ben", name: "Ben", color: "#00f" }],
    KID_COLOR: { ava: "#c2410c", ben: "#1d4ed8" }, kcLittle: k => k === "ben", bank: { ava: { adjustments: {} } },
    choreVerifyOn: k => !!o.verify,
    bankDirect: (k, n, note, hold) => { bankCalls.push(["pay", k, n, note, hold]); const id = "bd" + bankCalls.length; w.bank[k] = w.bank[k] || { adjustments: {} }; w.bank[k].adjustments[id] = { amount: n, held: !!hold }; return id; },
    bankDirectRemove: (k, id) => { bankCalls.push(["remove", k, id]); },
    cuUnpay: (k, id, label) => { bankCalls.push(["unpay", k, id, label]); return true; },
    gwShowToast: m => w.toasts.push(m),
    renderAll: () => { w.draws++; }, renderAllSoon: () => { w.soon++; },
    document: { getElementById: () => null, createElement: () => ({}), head: { appendChild: () => {} } }
  };
  if (o.db !== false) w.db = db;
  w.window = w;
  vm.createContext(w);
  vm.runInContext(SRC, w);
  return { w, T: w._gdkTest, writes, answers, reads, listeners, bankCalls, later: ms => { now += ms; } };
}
const job = (x) => Object.assign({ t: "Pick the beans", show: TODAY, due: "2027-03-12", gd: "j1", ts: 1 }, x || {});

console.log("# which jobs show");
{
  const { T } = world();
  ok("from its show day", T.showing(job(), TODAY) && !T.showing(job({ show: "2027-03-11" }), TODAY));
  ok("a done one stays for the day it was done, then goes", T.showing(job({ done: TODAY }), TODAY) && !T.showing(job({ done: "2027-03-09" }), TODAY));
  ok("no words → not shown", !T.showing(job({ t: " " }), TODAY));
  const L = T.list({ a: job({ due: "2027-03-12" }), b: job({ due: "2027-03-11" }), c: job({ done: TODAY }) }, TODAY);
  ok("to-do first (soonest first), done ones last", L.map(x => x.id).join() === "b,a,c");
  ok("'by …' in plain words", T.byWords(TODAY) === "today" && T.byWords("2027-03-11") === "by tomorrow" && T.byWords("2027-03-12") === "by Friday" && T.byWords("2027-03-30") === "by Mar 30");
}

console.log("\n# the tile: only while they have a job, one read a minute");
{
  const { T, w, reads, later } = world({ data: { "gardenJobs/ava": { j1: job(), j2: job({ done: TODAY }) } } });
  ok("first draw: one read of THIS kid's jobs, no tile yet", w.gardenKidTile("ava") === "" && reads.join() === "gardenJobs/ava");
  return tick().then(() => {
    ok("the read came back → the Corner is asked to draw again", w.soon === 1);
    const h = w.gardenKidTile("ava");
    ok("the tile: 🌱 Garden jobs · 1 to do, opens their page", /🌱 Garden jobs · 1 to do/.test(h) && /gdkOpen\('ava'\)/.test(h));
    ok("no second read within the minute", reads.length === 1);
    later(61e3); w.gardenKidTile("ava");
    ok("after a minute, one more read", reads.length === 2);
    ok("a name not on the roster: nothing, no read", w.gardenKidTile("zed") === "" && reads.length === 2);
  }).then(() => {
    const W2 = world({ data: { "gardenJobs/ben": { j1: job({ show: "2027-03-20" }) } } });
    W2.w.gardenKidTile("ben");
    return tick().then(() => ok("no job showing yet → no tile", W2.w.gardenKidTile("ben") === ""));
  }).then(() => {
    const W3 = world({ data: { "gardenJobs/ava": { j1: job({ done: TODAY }) } } });
    W3.w.gardenKidTile("ava");
    return tick().then(() => ok("all done today → the tile says so", /all done!/.test(W3.w.gardenKidTile("ava"))));
  }).then(part2);
}

function part2() {
  console.log("\n# the page: reads only gardenJobs/<this kid>");
  const { w, T, listeners, reads } = world();
  w.gdkOpen("ava");
  ok("opening listens to gardenJobs/ava only", reads.join() === "on:gardenJobs/ava" && w.draws === 1);
  ok("gardenKidOn says it is open for that kid", w.gardenKidOn("ava") === true && w.gardenKidOn("ben") === false);
  ok("…and switching kid closed it (listener dropped)", !listeners["gardenJobs/ava"].length && w.gardenKidOn("ava") === false);
  w.gdkOpen("ava"); w.tab = "home"; w.gardenKidOn("ava");
  ok("leaving the kids' tab closes it too", T.open() === null && !listeners["gardenJobs/ava"].length);
  w.tab = "kids"; w.gdkOpen("ava");
  listeners["gardenJobs/ava"][0]({ val: () => ({ j1: job({ stars: 2 }), j2: job({ t: "Water the seed trays", due: TODAY }) }) });
  const h = w.gardenKidPage("ava");
  ok("the page: her words, ⭐ 2, by Friday, ✓ I did it!", /Pick the beans/.test(h) && /⭐ 2/.test(h) && /by Friday/.test(h) && /✓ I did it!/.test(h) && /Water the seed trays/.test(h));
  ok("kid-sized words at the top", /🌱 Garden jobs/.test(h) && /Jobs Mom gave you\. Tap when you’ve done one\./.test(h));
  ok("nothing about crops, dates or plantings beyond 'by …'", !/planting|sow|frost|harvest/i.test(h));
  w.gdkBack();
  ok("← Back closes it and drops the listener", T.open() === null && !listeners["gardenJobs/ava"].length);
  return part3();
}

function part3() {
  console.log("\n# ✓ I did it!: done lands FIRST, then the stars");
  const W = world();
  W.T.setData("ava", { j1: job({ stars: 3 }) });
  W.w.gdkTick("j1");
  ok("the tick writes done (today) for their own job", W.writes.length === 1 && JSON.stringify(W.writes[0]) === JSON.stringify({ "gardenJobs/ava/j1/done": TODAY }));
  ok("while it is out: Saving…, no stars yet, not shown done", W.T.pending().j1 && W.bankCalls.length === 0 && /Saving…/.test(W.T.pageHTML("ava")) && !W.T.data().j1.done);
  W.w.gdkTick("j1");
  ok("a second tap while saving does nothing", W.writes.length === 1);
  W.answers[0].res();
  return tick().then(() => {
    ok("landed → bankDirect(kid, stars, '🌱 <job>', choreVerifyOn(kid)) once", W.bankCalls.length === 1 && JSON.stringify(W.bankCalls[0]) === JSON.stringify(["pay", "ava", 3, "🌱 Pick the beans", false]));
    ok("…then bid is written", W.writes.length === 2 && W.writes[1]["gardenJobs/ava/j1/bid"] === "bd1");
    W.answers[1].res();
    return tick();
  }).then(() => {
    ok("both landed → done, bid kept, 'in your bank'", W.T.data().j1.done === TODAY && W.T.data().j1.bid === "bd1" && /in your bank/.test(W.T.pageHTML("ava")) && W.w.toasts.some(t => /⭐ \+3/.test(t)));
    ok("ticking again (un-tick) is offered as 'Oops, not yet'", /Oops, not yet/.test(W.T.pageHTML("ava")));
  }).then(() => {
    console.log("\n# held for Mom's check where that kid's chores are");
    const V = world({ verify: true });
    V.T.setData("ava", { j1: job({ stars: 2 }) });
    V.w.gdkTick("j1"); V.answers[0].res();
    return tick().then(() => { V.answers[1].res(); return tick(); }).then(() => {
      ok("chore check on → bankDirect is asked to HOLD it", V.bankCalls[0][4] === true);
      ok("…and the page says it is saved until Mom checks it", /saved until Mom checks it/.test(V.T.pageHTML("ava")));
    });
  }).then(() => {
    console.log("\n# a refused write: nothing looks done, nothing is paid");
    const R = world();
    R.T.setData("ava", { j1: job({ stars: 3 }) });
    R.w.gdkTick("j1"); R.answers[0].rej({ code: "PERMISSION_DENIED" });
    return tick().then(() => {
      ok("refused done → no stars, not done, and the page says so", R.bankCalls.length === 0 && !R.T.data().j1.done && /Couldn’t save — try again\./.test(R.T.pageHTML("ava")) && !R.T.pending().j1);
      ok("…the button is back", /✓ I did it!/.test(R.T.pageHTML("ava")));
    });
  }).then(() => {
    const B = world();
    B.T.setData("ava", { j1: job({ stars: 3 }) });
    B.w.gdkTick("j1"); B.answers[0].res();
    return tick().then(() => { B.answers[1].rej(new Error("no")); return tick(); }).then(() => {
      ok("done landed but bid was refused → the bank entry is taken straight back (never stars with no record)", JSON.stringify(B.bankCalls.map(c => c[0])) === JSON.stringify(["pay", "remove"]) && B.bankCalls[1][2] === "bd1" && /Couldn’t save/.test(B.T.pageHTML("ava")));
    });
  }).then(part4);
}

function part4() {
  console.log("\n# Oops, not yet: takes back exactly that entry, after the un-tick lands");
  const U = world();
  U.T.setData("ava", { j1: job({ stars: 3, done: TODAY, bid: "bd7" }) });
  U.w.gdkTick("j1");
  ok("un-tick writes done:null and bid:null together", JSON.stringify(U.writes[0]) === JSON.stringify({ "gardenJobs/ava/j1/done": null, "gardenJobs/ava/j1/bid": null }));
  ok("…and takes nothing back before it lands", U.bankCalls.length === 0);
  U.answers[0].res();
  return tick().then(() => {
    ok("landed → cuUnpay(kid, that bid, label)", JSON.stringify(U.bankCalls) === JSON.stringify([["unpay", "ava", "bd7", "🌱 Pick the beans"]]) && !U.T.data().j1.done && !U.T.data().j1.bid);
  }).then(() => {
    const R = world();
    R.T.setData("ava", { j1: job({ stars: 3, done: TODAY, bid: "bd7" }) });
    R.w.gdkTick("j1"); R.answers[0].rej(new Error("no"));
    return tick().then(() => ok("a refused un-tick keeps the stars and the tick", R.bankCalls.length === 0 && R.T.data().j1.done === TODAY && R.T.data().j1.bid === "bd7"));
  }).then(() => {
    console.log("\n# no stars, dry run, and the kid's door");
    const Z = world();
    Z.T.setData("ava", { j1: job() });
    Z.w.gdkTick("j1"); Z.answers[0].res();
    return tick().then(() => ok("no stars on it → done, no bank call, no bid write", Z.bankCalls.length === 0 && Z.writes.length === 1 && Z.T.data().j1.done === TODAY && !/⭐/.test(Z.T.pageHTML("ava"))));
  }).then(() => {
    const D = world({ dry: true });
    D.T.setData("ava", { j1: job({ stars: 4 }) });
    D.w.gdkTick("j1");
    return tick().then(() => ok("dry run: no write, no pay (shown done on this screen only)", D.writes.length === 0 && D.bankCalls.length === 0 && D.T.data().j1.done === TODAY));
  }).then(() => {
    const { T } = world();
    T.setData("ava", { j1: job(), j2: job({ show: "2027-03-12" }) });
    ok("their own job's done: allowed (today)", T.okPath("gardenJobs/ava/j1/done", TODAY, "ava"));
    ok("another day: refused", !T.okPath("gardenJobs/ava/j1/done", "2027-03-09", "ava"));
    ok("another kid's job: refused", !T.okPath("gardenJobs/ben/j1/done", TODAY, "ava"));
    ok("a job not showing yet: refused", !T.okPath("gardenJobs/ava/j2/done", TODAY, "ava"));
    ok("anything but done / bid: refused", !T.okPath("gardenJobs/ava/j1/stars", 50, "ava") && !T.okPath("gardenJobs/ava/j1/t", "x", "ava") && !T.okPath("gardenJobs/ava/j1", null, "ava"));
    ok("anywhere else: refused", !T.okPath("garden/jobs/j1", null, "ava") && !T.okPath("bank/ava/adjustments/x", 5, "ava") && !T.okPath("seasonJobs/ava/j1/done", TODAY, "ava"));
  }).then(() => {
    const L = world();
    L.T.setData("ben", { j1: job() });
    L.w.mastSpeak = () => {};
    ok("a little one gets bigger buttons and 🔊 Read it to me", /gdk-little/.test(L.T.pageHTML("ben")) && /Read it to me/.test(L.T.pageHTML("ben")));
  }).then(async () => {
    // GARDENJOBSHOOK (the hub's turn 2026-12-03): index.html's GARDENKID loader + the two Kids' Corner calls, then gardenkid.js
    // loaded by it into the same page — a device with no job to show never loads the file.
    console.log("\n# index.html: the GARDENKID loader and Kids' Corner");
    const HTML = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
    const a = HTML.indexOf("// GARDENKID_START"), b = HTML.indexOf("// GARDENKID_END"), BLOCK = a > 0 && b > a ? HTML.slice(a, HTML.indexOf("\n", b) + 1) : "";
    ok("one GARDENKID block, right after GARDEN_END", a > 0 && HTML.split("// GARDENKID_START").length === 2 && HTML.indexOf("// GARDEN_END\n// GARDENKID_START") > 0);
    ok("the block is under 1.1 KB", Buffer.byteLength(BLOCK) < 1100, Buffer.byteLength(BLOCK));
    ok("its comment carries her words and the date", /her "do all of them" 2026-12-03/.test(BLOCK));
    ok("gardenkid.js is named only inside the block (never loaded at start)", HTML.split("gardenkid.js").length - 1 === BLOCK.split("gardenkid.js").length - 1 && !/<script[^>]*gardenkid/.test(HTML));
    const bc = BLOCK.replace(/^\s*\/\/.*$/gm, "");
    ok("the block's ONE read is gardenJobs/<kid>, once — no listener, no write, never garden/", (bc.match(/db\.ref\(/g) || []).length === 1 && /db\.ref\("gardenJobs\/"\+k\)\.once\("value"/.test(bc) && !/\.on\(|\.set\(|\.update\(|\.remove\(|["'`]garden\/|bankDirect/.test(bc));
    ok("index.html never names gardenjobs.js or HA_GARDEN_JOBS", HTML.indexOf("gardenjobs") < 0 && HTML.indexOf("HA_GARDEN_JOBS") < 0);
    ok("no boot listener names gardenJobs", !/db\.ref\(["'`]gardenJobs["'`]\)\.on/.test(HTML));
    const kc = HTML.slice(HTML.indexOf("function renderKidsCorner(el){"), HTML.indexOf("\nfunction kcAddOpen"));
    ok("Kids' Corner: the page in place of the buttons (after Our trip's); the tile after Our trip's, before the lists", /else if\(typeof tkOn==="function"&&tkOn\(k\)\) h\+=tripKidPageHTML\(k\); else if\(window\.gardenKidOn&&gardenKidOn\(k\)\) h\+=gardenKidPage\(k\);/.test(kc)
      && /if\(typeof tkTileHTML==="function"\) h\+=tkTileHTML\(k\); if\(typeof gdkTile==="function"\) h\+=gdkTile\(k\);/.test(kc) && kc.indexOf("gdkTile(k)") < kc.indexOf("kcModeBodyHTML(k)"));
    // run the block with a made-up family
    const run = o => {
      o = o || {}; const made = [], reads = [], waiting = [], timers = []; let now = 1e12;
      const E = { _todayStr: () => TODAY, gardenOn: () => o.on !== false, tab: "kids", draws: 0, renderAll() { E.draws++; }, renderAllSoon() {}, location: { hostname: "x.github.io" },
        setTimeout: f => timers.push(f), Date: Object.assign(function () { return new Date(now); }, { now: () => now, UTC: Date.UTC }), Object, JSON, Math, String, Number, Array, Promise, console: { warn() {}, log() {} },
        ROSTER_DEF: [{ id: "ava", name: "Ava", color: "#f00" }, { id: "ben", name: "Ben", color: "#00f" }], KID_COLOR: {}, kcLittle: () => false,
        document: { createElement: t => { const e = { tag: t }; made.push(e); return e; }, head: { appendChild() {} }, getElementById: () => null },
        db: { ref: p => ({ once: (ev, fn) => { reads.push(p); if (typeof fn === "function") { waiting.push(() => fn({ val: () => (o.data || {})[p] || null })); return; } return Promise.resolve({ val: () => (o.data || {})[p] || null }); }, on() { reads.push("on:" + p); }, off() {} }) } };
      if (o.noDb) E.db = null;
      E.window = E; vm.createContext(E); vm.runInContext(BLOCK, E);
      return { E, made, reads, timers, answer: () => { while (waiting.length) waiting.shift()(); }, later: ms => { now += ms; }, load: () => { vm.runInContext(SRC, E); if (made[0] && made[0].onload) made[0].onload(); } };
    };
    { const R = run({ on: false }); ok("Garden off for this family: no tile, nothing read, nothing loaded", R.E.gdkTile("ava") === "" && R.reads.length === 0 && R.made.length === 0); }
    { const R = run({ data: {} }); R.E.gdkTile("ava"); R.answer(); R.E.gdkTile("ava");
      ok("a kid with no job: ONE read of gardenJobs/ava, no file loaded, no tile", R.reads.join() === "gardenJobs/ava" && R.made.length === 0 && R.E.gdkTile("ava") === "");
      R.later(61e3); R.E.gdkTile("ava");
      ok("…read again only after a minute", R.reads.join() === "gardenJobs/ava,gardenJobs/ava"); }
    { const R = run({ data: { "gardenJobs/ava": { j1: job({ show: "2027-03-11" }), j2: job({ done: "2027-03-09" }) } } }); R.E.gdkTile("ava"); R.answer(); R.E.gdkTile("ava");
      ok("a job not showing yet, or one done on an earlier day: still no file loaded", R.made.length === 0); }
    { const R = run({ data: { "gardenJobs/ava": { j1: job() } } }); R.E.gdkTile("ava"); R.answer(); R.E.gdkTile("ben"); R.E.gdkTile("ava");
      ok("a job showing: gardenkid.js loaded once (cache-busted on GitHub Pages), and only gardenJobs/<kid> was read", R.made.length === 1 && /^gardenkid\.js\?v=\d+$/.test(R.made[0].src) && R.reads.every(p => /^gardenJobs\/(ava|ben)$/.test(p)));
      const n = R.reads.length; R.load();
      ok("…when it arrives on the kids' tab, the Corner is redrawn", R.E.draws === 1);
      const tile = R.E.gdkTile("ava");
      ok("…and the tile is gardenkid.js's (🌱 Garden jobs · 1 to do), handed the loader's read — no second read", /🌱 Garden jobs · 1 to do/.test(tile) && R.reads.length === n, [R.reads, tile.slice(0, 80)]);
      ok("…Ben (no job) still gets no tile", R.E.gdkTile("ben") === "" || !/Garden jobs/.test(R.E.gdkTile("ben"))); }
    { const R = run({ data: { "gardenJobs/ava": { j1: job() } } }); R.E.gdkTile("ava"); R.answer(); R.E.gdkTile("ava"); R.made[0].onerror();
      ok("a file that couldn't load is tried again after a minute, not on every redraw", R.timers.length === 1 && (R.E.gdkTile("ava"), R.made.length === 1) && (R.timers[0](), R.E.gdkTile("ava"), R.made.length === 2)); }
    { const R = run({ noDb: true }); ok("no database (signed out): nothing read, nothing loaded", R.E.gdkTile("ava") === "" && R.made.length === 0); }
    { // the hub's fix 2026-12-03: a refused read (the family's rules) is handled — nothing thrown, no retry before the minute is up
      const R = run({ data: {} }); let fails = 0, threw = false;
      R.E.db = { ref: p => ({ once: (ev, ok2, no) => { R.reads.push(p); if (typeof no !== "function") { threw = true; return; } try { no(new Error("permission_denied")); fails++; } catch (e) { threw = true; } } }) };
      R.E.gdkTile("ava"); R.E.gdkTile("ava"); R.E.gdkTile("ava");
      ok("a refused gardenJobs read: a failure callback that does nothing — no throw, no tile, no file, one read", !threw && fails === 1 && R.reads.length === 1 && R.E.gdkTile("ava") === "" && R.made.length === 0);
      R.later(61e3); R.E.gdkTile("ava");
      ok("…tried again only after the minute", R.reads.length === 2); }
    { // the hub's look-into 2026-12-03: the page's listener never throws, whatever arrives
      const L = world(); L.T.setData("ava", { j1: job() }); L.w.gdkOpen("ava");
      const fn = (L.listeners["gardenJobs/ava"] || [])[0]; let threw = false;
      try { fn({ val: () => { throw new Error("bad data"); } }); fn({ val: () => ({ j1: { t: 5 } }) }); fn({ val: () => ({ j1: job() }) }); } catch (e) { threw = true; }
      ok("gardenkid.js's listener never throws (bad data is skipped)", !!fn && !threw); }
  }).then(() => {
    console.log("\n# the source");
    const code = SRC.replace(/^\s*\/\/.*$/gm, "");
    ok("one GARDENKID_START … _END", SRC.split("// GARDENKID_START").length === 2 && SRC.split("// GARDENKID_END").length === 2);
    ok("never reads or names garden/ or garden.js", !/["'`]garden\/|garden\.js|gardenjobs\.js|HA_GARDEN/.test(code));
    ok("the only database paths are gardenJobs/<kid>", (code.match(/db\.ref\(([^)]*)\)/g) || []).every(m => /^db\.ref\(\)$/.test(m) || /gardenJobs\/"\+k/.test(m)), code.match(/db\.ref\(([^)]*)\)/g));
    ok("pays only through bankDirect(…, choreVerifyOn(k))", /bankDirect\(k,n,label\(j\),\(typeof choreVerifyOn==="function"&&choreVerifyOn\(k\)\)\)/.test(code) && (code.match(/bankDirect\(/g) || []).length === 1);
    ok("no setInterval, no local storage, no week / config / settings / calendar paths", !/setInterval|localStorage|HA_LS|week|config\/|settings\/|calendar/.test(code));
    ok("every handler on window starts with gdk, every css class with gdk-", (() => { const m = SRC.match(/Object\.assign\(window,\{([^}]*)\}\)/); return m && m[1].split(",").every(n => /^gdk[A-Z]/.test(n.trim())); })()
      && (() => { const re = /(?:^|[\s,}>+~`"'])\.([a-z][a-z0-9]*-[a-z0-9-]+)(?=[\s,{:.>+~\[])/g; let m, all = []; while ((m = re.exec(SRC))) all.push(m[1]); return all.length > 10 && all.every(c => /^gdk-/.test(c)); })());
    ok("no 🔀, no family's names", SRC.indexOf("\u{1F500}") < 0 && !/lincoln|ellis|lucy|julian|adrienne|howe/i.test(SRC));
    ok("under 20 KB", Buffer.byteLength(SRC) < 20 * 1024, Buffer.byteLength(SRC));
    console.log("\n" + pass + " passed, " + fail + " failed");
    process.exit(fail ? 1 : 0);
  });
}

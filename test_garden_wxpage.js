// 🌱 GARDENWXPAGE — the checker for the weather ON the Garden page (PLAN_garden_2026-12-01.md step 4, §4.9, §4.13; her yes
// 2026-12-02 to sending the garden's location to two weather services: "Yes, both"). gardenwxpage.js is the glue between the
// page and the rules (gardenwx.js, gardengh.js). Sections A–H check it alone, against a made-up page; section I boots garden.js
// with its hook (GARDENWXHOOK 2026-12-03) and both weather files, for a made-up family, on a fake network:
//   · where the garden is: rounded to 2 decimals before anything is kept or sent; Mom saves it (her tap asks the device; a typed
//     spot works too); Dad sees it and cannot change it; turning the weather off forgets it;
//   · the fetch: only for Mom or Dad, only with a saved spot, only the expected four addresses, nothing of hers but the rounded
//     spot (no cookies, no page address, no name, no contact), Open-Meteo asked because the page turns it on (the rules file
//     still says off), one automatic try an hour at most and no retry — ↻ Refresh asks again;
//   · the device copy: one record in HA_LS for 60 minutes and only for the same day; dry run keeps nothing; never a database write;
//   · the four lines (frost tonight, best days, soil warm enough, inside the greenhouse / frame / cover) on built forecasts, each
//     with its rule's source and sureness; missing fields say "can't tell"; partial and failed answers say so plainly; both credits;
//   · plain words on screen, its own name prefix (gdwx), no timers, no network of its own, not in index.html or sw.js;
//   · section L (GARDENFROSTNOW 2026-12-03): the ❄️ frost line on Home Base's 🔴 NOW — the same call as This week's short line,
//     only when a frost is forecast tonight AND a crop of theirs is at risk; the forecast for it only on Mom's own device, never
//     Dad's link, a kid's device or a dry run, under the same one-try-an-hour limit as This week (kept across a reopen too);
//     Home Base never waits on it; the changed "what leaves this device" words;
//   · section M: the same through garden.js's hook (GARDENFROSTNOW), as Home Base asks it, on the fake network.
// No network: every request goes to an injected fake; the global fetch is replaced by one that fails the test if touched.
//   run: node test_garden_wxpage.js
"use strict";
process.env.TZ = "UTC";   // device clock for the "already over" checks; every time below is written in UTC
const fs = require("fs"), path = require("path");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 600) : "")); } };
let netTouched = 0;
global.fetch = () => { netTouched++; return Promise.reject(new Error("the test touched the network")); };
const FILE = path.join(__dirname, "gardenwxpage.js"), RAW = fs.readFileSync(FILE, "utf8");
let X = {}; try { X = require(FILE); } catch (e) { console.log("  (gardenwxpage.js did not load: " + e.message + ")"); }
const W = require(path.join(__dirname, "gardenwx.js")), GH = require(path.join(__dirname, "gardengh.js")), P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const FX = f => JSON.parse(fs.readFileSync(path.join(__dirname, "test_fixtures", "garden_wx_" + f + ".json"), "utf8"));
const T = X._test || { env: {}, state: () => ({}), ui: () => ({}), reset: () => {} };
const H = X.handlers || {};
const tick = () => new Promise(r => setImmediate(r));
const settle = async () => { for (let i = 0; i < 8; i++) await tick(); };
const text = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ");
const L = f => { try { return f(); } catch (e) { return false; } };
const crop = id => P.byId(id);

// ── a made-up page, a fake device store, a fake device location, a fake network ─────────────────────────────────────────
function makeLs() { const m = {}, log = []; return { m, log, getItem: k => { log.push(["get", k]); return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; }, setItem: (k, v) => { log.push(["set", k]); m[k] = String(v); }, removeItem: k => { log.push(["rm", k]); delete m[k]; } }; }
function makePage(o) {
  o = o || {};
  const pg = { role: o.role || "mom", home: o.home !== undefined ? !!o.home : (o.role || "mom") === "mom", place: o.place === undefined ? { pack: "nc-central", has: { shelf: true }, ts: 1 } : o.place, today: o.today || "2026-12-01", dry: !!o.dry, puts: [], draws: 0, went: [], refuse: !!o.refuse, nexts: 0 };
  pg.api = {
    can: () => pg.role === "mom" || pg.role === "dad", isMom: () => pg.role === "mom", dry: () => pg.dry, today: () => pg.today,
    place: () => pg.place, placeNext: () => { pg.nexts++; return Object.assign(JSON.parse(JSON.stringify(pg.place || {})), { pack: "nc-central", ts: 2 }); },
    putPlace: n => { if (pg.refuse) return false; pg.puts.push(JSON.parse(JSON.stringify(n))); pg.place = JSON.parse(JSON.stringify(n)); return true; },
    redraw: () => { pg.draws++; }, go: k => { pg.went.push(k); }, home: () => pg.home
  };
  return pg;
}
// fixtures: one saved answer each from the two services (see test_garden_wx.js); `fail` names services that fail
function makeNet(o) {
  o = o || {};
  const calls = [];
  const fn = (u, opt) => {
    calls.push({ u, opt: JSON.parse(JSON.stringify(opt || {})) });
    if (o.hang) return new Promise(() => {});
    const om = /api\.open-meteo\.com/.test(u), pt = /api\.weather\.gov\/points\//.test(u), hr = /forecast\/hourly/.test(u), gr = !om && !pt && !hr;
    if (o.down || (om && o.failOM) || (pt && o.failPoints) || (gr && o.failGrid)) return Promise.reject(new TypeError("Failed to fetch"));
    if (pt && o.outsideUS) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ properties: {} }) });
    if (hr && o.status503) return Promise.resolve({ ok: false, status: 503, json: () => Promise.resolve({}) });
    const j = om ? (o.om || FX("openmeteo")) : pt ? FX("nws_points") : hr ? FX("nws_hourly") : FX("nws_grid");
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(j) });
  };
  return { calls, fn };
}
function makeGeo(lat, lon, err) { const g = { calls: 0, opts: null, getCurrentPosition: (ok2, bad, opts) => { g.calls++; g.opts = opts; if (err) bad({ code: err }); else ok2({ coords: { latitude: lat, longitude: lon, accuracy: 12 } }); } }; return g; }
const T0 = Date.parse("2026-12-01T21:00:00Z");
function fresh(o) {
  o = o || {};
  T.reset();
  const pg = makePage(o.page), net = makeNet(o.net), ls = o.ls || makeLs(), geo = o.geo || makeGeo(35.779612, -78.638234);
  let now = o.now || T0;
  Object.assign(T.env, { fetch: net.fn, ls, geo, now: () => now });
  if (X.bind) X.bind(pg.api);
  return { pg, net, ls, geo, setNow: t => { now = t; }, getNow: () => now };
}
const SPOT = { pack: "nc-central", lat: 35.78, lon: -78.64, has: { shelf: true }, ts: 1 };   // the fixtures' public city-centre sample, rounded
const ctxOf = (o) => Object.assign({ W, GH, has: {}, crops: [], jobs: [] }, o || {});

// ── a forecast builder (the same idea as test_garden_wx.js): hourly values from (dayIndex, hour); days summed from the hours ─
function addDays(date, k) { const d = new Date(date + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); }
function build(o) {
  const hours = [];
  for (let i = 0; i < o.n; i++) { const date = addDays(o.start, i);
    for (let h = 0; h < 24; h++) hours.push(Object.assign({ t: date + "T" + String(h).padStart(2, "0") + ":00" }, o.hour(i, h, date))); }
  const days = [];
  for (let i = 0; i < o.n; i++) { const date = addDays(o.start, i), hs = hours.filter(x => x.t.slice(0, 10) === date), t = hs.map(x => x.tempF).filter(x => typeof x === "number");
    days.push({ date, lowF: o.noLow ? null : t.length ? Math.min(...t) : null, highF: t.length ? Math.max(...t) : null,
      rainIn: hs.every(x => typeof x.rainIn === "number") ? Math.round(hs.reduce((s, x) => s + x.rainIn, 0) * 100) / 100 : null,
      rainProb: Math.max(0, ...hs.map(x => x.rainProb || 0)), hours: 24 }); }
  const fc = { place: { lat: 40.12, lon: -95.34 }, made: o.start + "T05:00", source: o.source || "nws+open-meteo", hours, days, past: o.past || [] };
  if (o.soil) fc.soil = days.map((d, i) => ({ date: d.date, f4in: o.soil(i), minF: o.soil(i) - 3, maxF: o.soil(i) + 3 }));
  return fc;
}
const curve = (lo, hi, h) => lo + (hi - lo) * Math.max(0, Math.sin(Math.PI * (h - 6) / 18));
// an April week: a clear, still night at 34°F tonight, then milder; soil 45°F rising 2°F a day; 0.8 in of rain yesterday
const APRIL = build({ start: "2026-04-14", n: 7, past: [{ date: "2026-04-13", rainIn: 0.8 }, { date: "2026-04-12", rainIn: 0 }, { date: "2026-04-11", rainIn: 0 }, { date: "2026-04-10", rainIn: 0 }, { date: "2026-04-09", rainIn: 0 }, { date: "2026-04-08", rainIn: 0 }, { date: "2026-04-07", rainIn: 0 }],
  soil: i => 45 + 2 * i,
  hour: (i, h) => { const night = (i === 0 && h >= 18) || (i === 1 && h < 9); const lo = i === 0 ? 34 : 48, t = night && i === 1 && h < 9 ? (h === 5 ? 34 : 36) : night ? 40 : Math.round(curve(i === 0 ? 40 : lo, 68, h));
    return { tempF: t, feelsF: t, rainIn: 0, rainProb: 5, thunder: false, windMph: night ? 2 : 8, cloudPct: night ? 5 : 20, rh: 60 }; } });
const fakeCached = (fc, at, key) => JSON.stringify({ v: 1, key: key || "35.78,-78.64", at, fc, errors: [] });

(async function main() {
  // ── A. the file itself ────────────────────────────────────────────────────────────────────────────────────────────────
  ok("A1. marked block GARDENWXPAGE_START … GARDENWXPAGE_END, once each", RAW.split("// GARDENWXPAGE_START").length === 2 && RAW.split("// GARDENWXPAGE_END").length === 2 && RAW.indexOf("// GARDENWXPAGE_START") < RAW.indexOf("// GARDENWXPAGE_END"));
  ok("A2. it loads and exports the page door (bind, weekHTML, placeHTML) and the spot helpers", ["bind", "weekHTML", "placeHTML", "want", "withLoc", "spot", "parseSpot", "locOf"].every(k => typeof X[k] === "function"));
  const code = RAW.replace(/\/\/[^\n]*/g, "");
  ok("A3. no timers: no setTimeout / setInterval / requestAnimationFrame", !/\bset(Timeout|Interval)\s*\(|requestAnimationFrame/.test(code));
  ok("A4. no network of its own: no fetch( call, no XMLHttpRequest, no sendBeacon, no WebSocket (requests go through gardenwx.fetchForecast)", !/(?<![A-Za-z_.])fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket/.test(code));
  ok("A5. no database: no db., no firebase, no .ref( / .set( / .update(", !/\bdb\s*\.|firebase|\.ref\s*\(|\.set\s*\(|\.update\s*\(/i.test(code));
  ok("A6. the device store only through HA_LS (no localStorage / sessionStorage / indexedDB / cookies)", !/localStorage|sessionStorage|indexedDB|document\.cookie/.test(code) && /HA_LS/.test(code));
  ok("A7. asks Open-Meteo by passing openMeteo:true (her yes 2026-12-02); the rules file still says off", /openMeteo:\s*true/.test(code) && W.OPEN_METEO_OK === false);
  ok("A8. no cookies and no page address go with a request (credentials omit, referrerPolicy no-referrer)", /credentials:\s*"omit"/.test(code) && /referrerPolicy:\s*"no-referrer"/.test(code));
  ok("A9. no family's names, towns, ZIP codes or e-mail in the file", !/howe|raleigh|adrienne|lincoln|ellis|lucy|julian|@[a-z]/i.test(RAW) && !/["'`]\d{5}["'`]/.test(RAW), (RAW.match(/howe|raleigh|adrienne|@[a-z]/ig) || []).slice(0, 3));
  const winNames = (/Object\.assign\(window,\s*\{([^}]*)\}/.exec(RAW) || ["", ""])[1].split(",").map(s => s.trim()).filter(Boolean);
  ok("A10. window names all start gdwx (garden.js keeps gdn to itself — test_window_names 5d)", winNames.length >= 8 && winNames.every(n => /^gdwx[A-Z]/.test(n)), winNames);
  const cssCls = (X.CSS || "").match(/\.gdwx-[a-z0-9-]+/g) || [], cssLeft = (X.CSS || "").replace(/\.gdwx-[\w-]+(\.[a-z][\w-]*)*/g, "");
  ok("A11. css classes all start gdwx- (a second class only joined to one), and the file uses no gdn prefix at all", cssCls.length > 20 && !/(^|[\s,{}>+~])\.[a-z]/.test(cssLeft) && !/\bgdn[A-Z]|(?<![A-Za-z0-9_])gdn-/.test(RAW), cssLeft.match(/(^|[\s,{}>+~])\.[a-z][\w-]*/g));
  ok("A12. no 🔀 anywhere", RAW.indexOf("🔀") < 0);
  const IDX = fs.readFileSync(path.join(__dirname, "index.html"), "utf8"), SW = fs.readFileSync(path.join(__dirname, "sw.js"), "utf8");
  ok("A13. not wired into index.html or sw.js (garden.js loads it lazily; the NOW line and Home Base never do)", IDX.indexOf("gardenwxpage") < 0 && SW.indexOf("gardenwxpage") < 0 && IDX.indexOf("HA_GARDEN_WXPAGE") < 0);
  ok("A14. the cache time is 60 minutes and the device key is ha_gd_wx", X.CACHE_MIN === 60 && X.LS_KEY === "ha_gd_wx");

  // ── B. the spot: rounded to 2 decimals before anything keeps or sends it ───────────────────────────────────────────────
  ok("B1. spot() rounds to 2 decimals (about a mile)", L(() => JSON.stringify(X.spot(35.779612, -78.638234)) === '{"lat":35.78,"lon":-78.64}'));
  ok("B2. spot() never gives -0, and refuses off-the-map numbers", L(() => Object.is(X.spot(-0.001, 0.004).lat, 0) && X.spot(91, 0) === null && X.spot(0, 181) === null && X.spot(NaN, 1) === null && X.spot("35", "-78") === null));
  const PS = [["39.8312, -98.5799", [39.83, -98.58]], ["39.8312 -98.5799", [39.83, -98.58]], ["39.8312° N, 98.5799° W", [39.83, -98.58]], ["33.86 S, 151.21 E", [-33.86, 151.21]], ["  40.1,-95.344 ", [40.1, -95.34]], ["39.83, −98.58", [39.83, -98.58]]];
  ok("B3. parseSpot reads a map's two numbers, with or without N/S/E/W, and rounds them", PS.every(([s, e]) => L(() => { const r = X.parseSpot(s); return r && r.lat === e[0] && r.lon === e[1]; })), PS.map(([s]) => L(() => X.parseSpot(s))));
  ok("B4. parseSpot refuses words, one number, a ZIP code and off-the-map numbers", ["", "my garden", "27601", "35.78", "135.2, 40.1", "35.78, -200"].every(s => L(() => X.parseSpot(s) === null)));
  ok("B5. withLoc keeps the rest of the place record and stores only the rounded spot", L(() => { const n = X.withLoc({ pack: "nc-central", zip: "00000", has: { gh: "unheated" }, ts: 5 }, { lat: 35.779612, lon: -78.638234 });
    return n.lat === 35.78 && n.lon === -78.64 && n.pack === "nc-central" && n.has.gh === "unheated" && n.ts === 5 && n.zip === "00000"; }));
  ok("B6. withLoc(…, null) forgets the spot and keeps the rest; a bad spot gives null (nothing saved)", L(() => { const n = X.withLoc(SPOT, null); return !("lat" in n) && !("lon" in n) && n.has.shelf === true && X.withLoc(SPOT, { lat: 99, lon: 0 }) === null; }));
  ok("B7. locOf reads only a sane spot from the place record", L(() => X.locOf(SPOT).lat === 35.78 && X.locOf({}) === null && X.locOf(null) === null && X.locOf({ lat: "35", lon: "-78" }) === null));

  // ── C. who sees what; saving the spot ──────────────────────────────────────────────────────────────────────────────────
  { const R = fresh({ page: { role: "kid", place: SPOT } });
    const w = L(() => X.weekHTML(ctxOf())), p = L(() => X.placeHTML());
    if (H.gdwxRefresh) H.gdwxRefresh(); if (H.gdwxHere) H.gdwxHere(); if (H.gdwxType) H.gdwxType("39.83, -98.58");
    await settle();
    ok("C1. a kid's device: nothing drawn, nothing fetched, nothing read from the device, the location never asked", w === "" && p === "" && R.net.calls.length === 0 && R.ls.log.length === 0 && R.geo.calls === 0 && R.pg.puts.length === 0); }
  { const R = fresh({ page: { role: "mom", place: { pack: "nc-central", has: {} } } });
    const w = text(L(() => X.weekHTML(ctxOf())));
    await settle();
    ok("C2. no spot saved: nothing is fetched, and This week says how to turn the weather on", R.net.calls.length === 0 && /Weather is off/.test(w) && /Save where your garden is under ⚙ My garden/.test(w), w);
    if (H.gdwxMine) H.gdwxMine();
    ok("C3. its ⚙ My garden button goes to that tab", R.pg.went.join() === "mine");
    const p = text(L(() => X.placeHTML()));
    ok("C4. ⚙ My garden (Mom, no spot): weather is off, the two ways to set it, and what is sent — in plain words", /Weather is off/.test(p) && /Use this device's location/.test(p) && /Or type it/.test(p) &&
      /only the garden's spot, rounded to about a mile/.test(p) && /National Weather Service \(weather\.gov\)/.test(p) && /Open-Meteo \(open-meteo\.com\)/.test(p) && /only while the Garden page or Home Base is open on Mom's device, or the Garden page on Dad's/.test(p) && /No names, no address, nothing else/.test(p) && /Kids' devices never ask/.test(p), p);
    ok("C5. drawing the page never asks the device where it is", R.geo.calls === 0);
    H.gdwxHere();
    ok("C6. 📍 on Mom's tap: the device is asked once, gently (no high accuracy), and the found spot is shown rounded, not saved yet", R.geo.calls === 1 && R.geo.opts && R.geo.opts.enableHighAccuracy === false && /This device is at about 35\.78, -78\.64/.test(text(X.placeHTML())) && !/35\.7796/.test(X.placeHTML()) && R.pg.puts.length === 0 && JSON.stringify(T.ui().found) === '{"lat":35.78,"lon":-78.64}');
    H.gdwxHereSave();
    const put = R.pg.puts[0] || {};
    ok("C7. Save this spot writes one place record through the page's door: lat/lon rounded to 2 decimals, the rest kept", R.pg.puts.length === 1 && put.lat === 35.78 && put.lon === -78.64 && put.pack === "nc-central" && put.ts === 2 && R.pg.nexts === 1 && JSON.stringify(put).indexOf("35.7796") < 0, put);
    const p2 = text(X.placeHTML());
    ok("C8. saved: the spot shows with Change and Turn weather off; what is sent names this spot", /Garden spot: 35\.78, -78\.64/.test(p2) && /Change the spot/.test(p2) && /Turn weather off/.test(p2) && /like 35\.78, -78\.64/.test(p2)); }
  { const R = fresh({ page: { role: "mom", place: { pack: "nc-central", has: {} } } });
    H.gdwxType("my garden");
    ok("C9. a typed spot that isn't two numbers: a plain message, nothing saved", R.pg.puts.length === 0 && /Type two numbers/.test(text(X.placeHTML())));
    H.gdwxType("39.8312° N, 98.5799° W");
    ok("C10. a typed spot (degrees with N/W) is saved rounded", R.pg.puts.length === 1 && R.pg.puts[0].lat === 39.83 && R.pg.puts[0].lon === -98.58); }
  { const R = fresh({ page: { role: "mom", place: { pack: "nc-central" } }, geo: makeGeo(0, 0, 1) });
    H.gdwxHere();
    ok("C11. the device says no: a plain message, nothing saved", /said no to sharing its location/.test(text(X.placeHTML())) && R.pg.puts.length === 0);
    R.geo.getCurrentPosition = undefined; T.env.geo = {}; H.gdwxHere();
    ok("C12. a device with no location at all: a plain message to type it", /can't share its location/.test(text(X.placeHTML()))); }
  { const R = fresh({ page: { role: "dad", place: SPOT } });
    const p = text(X.placeHTML());
    H.gdwxHere(); H.gdwxType("39.83, -98.58"); H.gdwxClearAsk(); H.gdwxClearYes(); H.gdwxChange();
    ok("C13. Dad sees the spot and what is sent, but no buttons to change it, and his taps change nothing", /Garden spot: 35\.78, -78\.64/.test(p) && !/Change the spot|Turn weather off|Use this device/.test(p) && R.geo.calls === 0 && R.pg.puts.length === 0);
    const w = text(L(() => X.weekHTML(ctxOf())));
    await settle();
    ok("C14. Dad sees the weather (it is fetched for him too)", R.net.calls.length === 4 && /Garden weather/.test(w)); }
  { const R = fresh({ page: { role: "dad", place: { pack: "nc-central" } } });
    ok("C15. Dad, no spot: told Mom can turn it on", /Mom can turn it on/.test(text(X.weekHTML(ctxOf()))) && /Mom can turn it on here/.test(text(X.placeHTML()))); }
  { const R = fresh({ page: { role: "mom", place: SPOT } });
    X.weekHTML(ctxOf()); await settle();
    ok("C16. (set-up) a forecast is on the device", !!R.ls.m.ha_gd_wx);
    H.gdwxClearAsk();
    ok("C17. Turn weather off asks first", /forget this spot\?/.test(text(X.placeHTML())) && R.pg.puts.length === 0);
    H.gdwxClearYes();
    const put = R.pg.puts[0] || {};
    ok("C18. …and on yes the place record loses lat/lon (the rest kept) and the device copy is dropped", R.pg.puts.length === 1 && !("lat" in put) && !("lon" in put) && put.has && put.has.shelf === true && !R.ls.m.ha_gd_wx);
    const n0 = R.net.calls.length; X.weekHTML(ctxOf()); await settle();
    ok("C19. …and nothing is fetched after that", R.net.calls.length === n0); }
  { const R = fresh({ page: { role: "mom", place: { pack: "nc-central" }, refuse: true } });
    H.gdwxType("39.83, -98.58");
    ok("C20. when the page's write door refuses, the page says so (nothing pretends to be saved)", /Couldn't save the spot/.test(text(X.placeHTML()))); }

  // ── D. the requests ────────────────────────────────────────────────────────────────────────────────────────────────────
  { const R = fresh({ page: { place: SPOT } });
    const first = text(X.weekHTML(ctxOf()));
    ok("D1. while it is coming: Getting the forecast…", /Getting the forecast/.test(first));
    await settle();
    const U = R.net.calls.map(c => c.u);
    ok("D2. exactly four requests: the Weather Service's point, its hourly forecast and its details, and Open-Meteo", U.length === 4 && U.indexOf("https://api.weather.gov/points/35.78,-78.64") >= 0 &&
      U.some(u => /^https:\/\/api\.weather\.gov\/gridpoints\/[A-Z]{3}\/\d+,\d+\/forecast\/hourly$/.test(u)) && U.some(u => /^https:\/\/api\.weather\.gov\/gridpoints\/[A-Z]{3}\/\d+,\d+$/.test(u)) && U.some(u => /^https:\/\/api\.open-meteo\.com\/v1\/forecast\?/.test(u)), U);
    const om = new URL(U.find(u => /open-meteo/.test(u)) || "https://x/");
    const keys = Array.from(om.searchParams.keys()).sort().join();
    ok("D3. Open-Meteo is asked for the rounded spot and weather settings only", om.searchParams.get("latitude") === "35.78" && om.searchParams.get("longitude") === "-78.64" &&
      keys === "current,daily,forecast_days,hourly,latitude,longitude,past_days,precipitation_unit,temperature_unit,timezone,wind_speed_unit" && om.searchParams.get("forecast_days") === "7", keys);
    const O = R.net.calls.map(c => c.opt);
    ok("D4. every request: no cookies, no page address, no User-Agent or contact, no header but Accept", O.every(o => o.credentials === "omit" && o.referrerPolicy === "no-referrer" && Object.keys(o.headers || {}).every(h => h === "Accept")), O);
    ok("D5. nothing more exact than 2 decimals, and nothing personal, leaves in any request", U.every(u => !/\d+\.\d{3,}/.test(u.replace(/gridpoints\/[A-Z]{3}\/\d+,\d+/, "")) && !/@|mail|name=|user|zip/i.test(u)) && R.net.calls.every(c => JSON.stringify(c.opt).indexOf("35.7796") < 0));
    ok("D6. the global fetch was never touched", netTouched === 0);
    ok("D7. nothing is written through the page (the forecast is never stored with the garden)", R.pg.puts.length === 0 && R.pg.nexts === 0);
    ok("D8. the page is asked to redraw when the answer is in", R.pg.draws >= 1);
    const rec = L(() => JSON.parse(R.ls.m.ha_gd_wx));
    ok("D9. one device record ha_gd_wx {v, key: the rounded spot, at, fc, errors} — and only that key", rec && rec.v === 1 && rec.key === "35.78,-78.64" && rec.at === T0 && rec.fc && Array.isArray(rec.fc.days) && R.ls.log.filter(x => x[0] === "set").every(x => x[1] === "ha_gd_wx"));
    ok("D10. the device copy is modest (under 60 KB)", (R.ls.m.ha_gd_wx || "").length < 60000, (R.ls.m.ha_gd_wx || "").length);
    for (let i = 0; i < 5; i++) X.weekHTML(ctxOf()); await settle();
    ok("D11. drawn again and again within the hour: no new request", R.net.calls.length === 4);
    R.setNow(T0 + 59 * 60000); X.weekHTML(ctxOf()); await settle();
    ok("D12. 59 minutes later: still the device copy", R.net.calls.length === 4);
    R.setNow(T0 + 61 * 60000); X.weekHTML(ctxOf()); X.weekHTML(ctxOf()); X.weekHTML(ctxOf()); await settle();
    ok("D13. 61 minutes later: asked again, once, however often it is drawn", R.net.calls.length === 8);
    H.gdwxRefresh(); await settle();
    ok("D14. ↻ Refresh asks again at once", R.net.calls.length === 12); }
  { const ls = makeLs(); ls.m.ha_gd_wx = fakeCached(FX("openmeteo") && W.fromOpenMeteo(FX("openmeteo")), T0 - 10 * 60000);
    const R = fresh({ page: { place: SPOT }, ls });
    const h = text(X.weekHTML(ctxOf())); await settle();
    ok("D15. the app reopened 10 minutes after a fetch: the device copy is shown, nothing asked", R.net.calls.length === 0 && /Forecast from 8:50 PM/.test(h), h.slice(0, 120)); }
  { const ls = makeLs(); ls.m.ha_gd_wx = fakeCached(W.fromOpenMeteo(FX("openmeteo")), T0 - 10 * 60000);
    const R = fresh({ page: { place: SPOT, today: "2026-12-02" }, ls, net: { hang: true } });
    const h = text(X.weekHTML(ctxOf())); await settle();
    ok("D16. a copy from an earlier day is never shown (its \"tonight\" would be wrong): asked again", R.net.calls.length >= 1 && /Getting the forecast/.test(h) && !/Frost tonight/.test(h)); }
  { const ls = makeLs(); ls.m.ha_gd_wx = fakeCached(W.fromOpenMeteo(FX("openmeteo")), T0 - 10 * 60000, "40.12,-95.34");
    const R = fresh({ page: { place: SPOT }, ls, net: { hang: true } });
    X.weekHTML(ctxOf()); await settle();
    ok("D17. a copy for another spot is not used", R.net.calls.length >= 1); }
  { const R = fresh({ page: { place: SPOT }, net: { hang: true } });
    X.weekHTML(ctxOf()); await settle(); const n1 = R.net.calls.length;
    H.gdwxRefresh(); await settle();
    const busyNoBtn = !/gdwxRefresh/.test(X.weekHTML(ctxOf()));
    R.setNow(T0 + 61000); const btnBack = /gdwxRefresh/.test(X.weekHTML(ctxOf())); H.gdwxRefresh(); await settle();
    ok("D18. while a request is out, ↻ is hidden and does nothing; after a minute with no answer it may start over", n1 === 2 && busyNoBtn && btnBack && R.net.calls.length === 4, [n1, busyNoBtn, btnBack, R.net.calls.length]); }
  { const R = fresh({ page: { place: SPOT, dry: true } });
    X.weekHTML(ctxOf()); await settle();
    ok("D19. dry run: the forecast is shown but nothing is kept on the device", /Frost tonight/.test(text(X.weekHTML(ctxOf()))) && !R.ls.log.some(x => x[0] === "set")); }
  { const R = fresh({ page: { place: SPOT } });
    X.weekHTML(ctxOf()); await settle();
    const sp = SPOT; R.pg.place = Object.assign({}, sp, { lat: 40.12, lon: -95.34 }); X.weekHTML(ctxOf()); await settle();
    ok("D20. a new spot saved on another device: the next draw asks for the new spot", R.net.calls.some(c => c.u === "https://api.weather.gov/points/40.12,-95.34")); }

  // ── E. failures and part-answers, said plainly ─────────────────────────────────────────────────────────────────────────
  { const R = fresh({ page: { place: SPOT }, net: { down: true } });
    X.weekHTML(ctxOf()); await settle();
    const h = text(X.weekHTML(ctxOf()));
    ok("E1. no internet: \"Couldn't get the forecast\", each service named, and ↻ to try again", /Couldn't get the forecast/.test(h) && /National Weather Service couldn't be reached/.test(h) && /Open-Meteo couldn't be reached/.test(h) && /Tap ↻ Refresh/.test(h) && !/Frost tonight/.test(h), h);
    const n0 = R.net.calls.length; for (let i = 0; i < 5; i++) X.weekHTML(ctxOf()); await settle();
    ok("E2. no automatic retry: drawn again, nothing asked", n0 === 2 && R.net.calls.length === n0);
    T.env.fetch = makeNet().fn; H.gdwxRefresh(); await settle();
    ok("E3. ↻ Refresh tries again, and the forecast shows", /Frost tonight/.test(text(X.weekHTML(ctxOf())))); }
  { const ls = makeLs(); const R = fresh({ page: { place: SPOT }, ls });
    X.weekHTML(ctxOf()); await settle();
    T.env.fetch = makeNet({ down: true }).fn; H.gdwxRefresh(); await settle();
    const h = text(X.weekHTML(ctxOf()));
    ok("E4. a failed refresh keeps today's copy on screen and says it is the older one", /Couldn't get a newer forecast, so this is the one from 9:00 PM/.test(h) && /Frost tonight/.test(h), h.slice(0, 300)); }
  { const R = fresh({ page: { place: SPOT }, net: { outsideUS: true } });
    X.weekHTML(ctxOf()); await settle();
    const raw = X.weekHTML(ctxOf()), h = text(raw);
    ok("E5. a place the Weather Service doesn't cover: Open-Meteo alone, and the page says which source it shows and why", /Showing Open-Meteo only: the National Weather Service has no forecast for this place \(it covers the US only\)/.test(h) && /Frost tonight/.test(h), h.slice(0, 400));
    ok("E6. …with Open-Meteo's credit as a link, and no Weather Service credit", /<a href="https:\/\/open-meteo\.com\/"[^>]*>Weather data by Open-Meteo\.com<\/a>/.test(raw) && !/Forecast: National Weather Service/.test(raw)); }
  { const R = fresh({ page: { place: SPOT }, net: { failOM: true } });
    X.weekHTML(ctxOf({ jobs: [{ id: "sweet-corn", crop: crop("sweet-corn"), name: "Sweet corn", job: "sow" }] })); await settle();
    const raw = X.weekHTML(ctxOf({ jobs: [{ id: "sweet-corn", crop: crop("sweet-corn"), name: "Sweet corn", job: "sow" }] })), h = text(raw);
    ok("E7. Open-Meteo down: the Weather Service is shown, the gap said (soil, past rain), soil says can't tell", /Open-Meteo couldn't be reached \(check the internet\), so soil warmth and past rain are missing/.test(h) && /Can't tell: this forecast has no soil temperature/.test(h), h.slice(0, 600));
    ok("E8. …with only the Weather Service's credit", /Forecast: National Weather Service/.test(raw) && !/Open-Meteo\.com<\/a>/.test(raw)); }
  { const R = fresh({ page: { place: SPOT }, net: { failGrid: true } });
    X.weekHTML(ctxOf()); await settle();
    ok("E9. the Weather Service's details missing: said plainly", /Part of the National Weather Service's forecast \(feels-like, clouds, rain amounts\) didn't come/.test(text(X.weekHTML(ctxOf())))); }
  { const R = fresh({ page: { place: SPOT }, net: { status503: true, failOM: true } });
    X.weekHTML(ctxOf()); await settle();
    ok("E10. a service error: \"sent back an error\", never a number or code on screen", /National Weather Service sent back an error/.test(text(X.weekHTML(ctxOf()))) && !/503/.test(X.weekHTML(ctxOf()))); }
  { const R = fresh({ page: { place: SPOT } });
    X.weekHTML(ctxOf()); await settle();
    const raw = X.weekHTML(ctxOf());
    ok("E11. both answered: both credits, each a link, under the weather", /<a href="https:\/\/www\.weather\.gov\/"[^>]*>Forecast: National Weather Service<\/a>/.test(raw) && /<a href="https:\/\/open-meteo\.com\/"[^>]*rel="noopener noreferrer"[^>]*>Weather data by Open-Meteo\.com<\/a>/.test(raw) && raw.lastIndexOf("gdwx-credit") > raw.indexOf("Frost tonight")); }

  // ── F. the four lines, on a built April week (a clear, still 34°F night tonight) ───────────────────────────────────────
  async function withFc(fc, ctx, o) {
    o = o || {};
    const ls = makeLs(); ls.m.ha_gd_wx = fakeCached(fc, o.at || Date.parse(fc.days[0].date + "T07:00:00Z"));
    const R = fresh({ page: { place: SPOT, today: fc.days[0].date }, ls, now: o.now || Date.parse(fc.days[0].date + "T07:10:00Z") });
    const raw = X.weekHTML(ctxOf(ctx)); await settle();
    return { raw, h: text(raw), R };
  }
  const has = { gh: "unheated", frame: true, tunnel: true };
  const crops = [{ crop: crop("tomato"), where: "open", planted: true }, { crop: crop("kale"), where: "open", planted: true }, { crop: crop("basil"), where: "open", planted: true },
    { crop: crop("pepper"), where: "open", planted: false }, { crop: crop("tomato"), where: "gh", planted: true }, { crop: crop("kale"), where: "frame", planted: true }];
  const jobs = [{ id: "sweet-corn", crop: crop("sweet-corn"), name: "Sweet corn", emoji: "🌽", job: "sow" }, { id: "tomato", crop: crop("tomato"), name: "Tomatoes", job: "plantout" }];
  { const { raw, h, R } = await withFc(APRIL, { has, crops, jobs });
    ok("F0. (set-up) the device copy is used: nothing fetched", R.net.calls.length === 0 && /Frost tonight/.test(h));
    ok("F1. frost: tonight's low from the forecast, and the clear-still range marked a best guess", /Low 34°F tonight/.test(h) && /Clear and still, so it may reach 30–31°F\. 🤔 best guess/.test(h), h.slice(0, 500));
    ok("F2. frost: planted tomatoes want cover, with the 36°F rule and its sureness (the plan's own rule = best guess)", /Cover tonight Cover tomato[^.]*tonight: low 34°F \(tender plants: cover at 36°F or below\) 🤔 best guess/.test(h), h.slice(0, 700));
    ok("F3. frost: kale is fine; basil (no frost class in the crop list) says can't tell, never a guess dressed as a fact", /Fine tonight: kale/.test(h) && /Can't tell The crop list has no frost class for basil/.test(h));
    ok("F4. frost: a picked pepper not marked planted is named \"if you have them out\", with the rule's badge", /If you have them out: cover pepper/.test(h) && /picked crops you haven't marked ✓ Planted/.test(h));
    ok("F5. greenhouse: about 35°F inside (outside 34°F), a best guess, with how it is worked out", /In the greenhouse: about 35°F \(outside 34°F\) 🤔 best guess/.test(h) && /How this is worked out/.test(h) && /Single-poly house/.test(h));
    ok("F6. greenhouse: the tomato planted there is at risk, said with gardengh's reason and badge", /Watch tomatoes — 35°F is above freezing but below 50°F: chill damage/.test(h));
    ok("F7. cold frame and low tunnel each get their own inside low; kale in the frame is fine", /In the cold frame: about 38°F/.test(h) && /Under the row cover or low tunnel: about 37°F/.test(h) && /Fine: kale/.test(h));
    ok("F8. no developer words leak from the rule files (\"research C's call\" → a best guess)", !/research [A-Z]|snippet|pack entry|more\.germ|\bsrc\b|\bsure:/.test(h), (h.match(/research [A-Z]|snippet|pack entry|more\.germ/g) || []));
    ok("F9. soil: today's value at 4 in, labelled a computer model's estimate, not a measurement", /Soil warm enough to sow\? 4 in deep · a computer model's estimate from Open-Meteo, not a measurement About 45°F today/.test(h), h.slice(h.indexOf("Soil warm"), h.indexOf("Soil warm") + 200));
    ok("F10. soil: sweet corn too cold today (its own 50°F minimum, with its source), warm enough from about Friday", /🌽 Soil too cold: 45°F \(sweet corn: at least 50°F\) · warm enough from about Friday 📗 Oregon State Extension/.test(h), h.slice(h.indexOf("Soil warm"), h.indexOf("Soil warm") + 400));
    ok("F11. best days: rain in the next 2 days and digging today (unknown soil kind → can't tell or a reason), each with a badge", /Rain in the next 2 days: none expected \(chance up to 5%\)/.test(h) && /Digging or walking on beds today: /.test(h) && /gdwx-row[^"]*">🪏[^<]*<span class="gdwx-b/.test(raw));
    ok("F12. best days: sowing sweet corn and planting out tomatoes each get a line with 7 day marks", /🌱 Sow sweet corn/.test(h) && /🪴 Plant out tomatoes/.test(h) && (raw.match(/class="gdwx-day /g) || []).length === 7 * 4);
    ok("F13. best days: planting tomatoes out is no good today (frost tonight), said with the reason", /Plant out tomatoes[^✓]*?Today ✗/.test(h) || /Plant out tomatoes.*?title="Today: not a good day"/.test(raw), h.slice(h.indexOf("Plant out tomatoes"), h.indexOf("Plant out tomatoes") + 300));
    ok("F14. pulling and hoeing are two lines; the day after 0.8 in of rain is good for pulling and no good for hoeing", /🧤 Pull weeds Best: This morning/.test(h) && /class="gdwx-day no" title="Today: not a good day">Today ✗<\/span>/.test(raw.slice(raw.indexOf("Hoe weeds"))), [h.slice(h.indexOf("Pull weeds"), h.indexOf("Pull weeds") + 60), raw.slice(raw.indexOf("Hoe weeds"), raw.indexOf("Hoe weeds") + 400)]);
    const F15a = (raw.match(/<summary>Why, and how sure<\/summary>/g) || []).length, F15b = (raw.match(/Pull weeds 1–2 days[^\n]{0,300}/) || [""])[0];
    ok("F15. every job line opens to \"Why, and how sure\": each rule used, with its source badge", F15a === 4 && /Pull weeds 1–2 days after a thorough rain[^<]*<span class="gdwx-b read"[^>]*>📗 Iowa State Extension/.test(raw), [F15a, F15b]);
    ok("F16. the day marks are explained in words", /✓ good · ~ okay · ✗ not a good day · \? can't tell · – already over/.test(h)); }
  { const { h } = await withFc(APRIL, { has: { gh: "45" }, crops: [{ crop: crop("tomato"), where: "gh", planted: true }], jobs: [] });
    ok("F17. a heated house: the heater's floor is counted (about 45°F), and the reason says so", /In the greenhouse: about 45°F/.test(h) && /The heater keeps it at least 45°F/.test(h)); }
  { const { h } = await withFc(APRIL, { has: {}, crops: [{ crop: crop("tomato"), where: "wow", planted: true }], jobs: [] });
    ok("F18. a tomato in a Wall-o-Water: fine at 34°F (protects to about 16°F), with Iowa State's badge", /Tomatoes: fine — a filled Wall-o-Water protects down to about 16°F 📗 Iowa State/.test(h), h.slice(h.indexOf("Inside tonight"), h.indexOf("Inside tonight") + 200)); }
  { const { h } = await withFc(APRIL, { has: {}, crops: [], jobs: [] });
    ok("F19. nothing picked or planted, nothing ticked: the lines still say something useful and true", /No crops picked or growing yet/.test(h) && /Tick a greenhouse, cold frame or row cover/.test(h) && /Nothing to sow in the ground this week/.test(h)); }
  { const { h } = await withFc(APRIL, { crops, jobs }, { now: Date.parse("2026-04-14T22:30:00Z") });
    ok("F20. late in the evening, today's mark is \"already over\" and the best day is a later one", /Pull weeds Best: Tomorrow/.test(h) && /Today –/.test(h), h.slice(h.indexOf("Pull weeds"), h.indexOf("Pull weeds") + 120)); }
  { const { h } = await withFc(APRIL, { crops, jobs }, { now: Date.parse("2026-04-14T13:00:00Z") });
    ok("F21. after 10 am, today's morning is over: a morning-only best becomes this evening, or a later day", !/Best: This morning/.test(h)); }

  // ── G. a forecast with fields missing: said out loud, never filled in ─────────────────────────────────────────────────
  const BARE = build({ start: "2026-04-14", n: 3, noLow: true, source: "nws", hour: (i, h) => ({ tempF: 82 + (h % 3) }) });
  BARE.hours = BARE.hours.filter(x => x.t.slice(11, 13) < "18" || x.t.slice(0, 10) !== "2026-04-14");
  BARE.hours = BARE.hours.filter(x => !(x.t.slice(0, 10) === "2026-04-15" && x.t.slice(11, 13) < "09"));
  { const { h } = await withFc(BARE, { has: { gh: "unheated" }, crops, jobs });
    ok("G1. no low for tonight: frost and inside say can't tell", /Frost tonight Can't tell: the forecast has no low for tonight/.test(h) && /Inside tonight Can't tell: the forecast has no low for tonight/.test(h), h.slice(0, 400));
    ok("G2. no soil temperature: can't tell", /Can't tell: this forecast has no soil temperature/.test(h));
    ok("G3. no feels-like at 82°F and no thunder field: job days say can't tell (\"?\"), never good", /Pull weeds Can't tell this week/.test(h) && /Today \?/.test(h) && !/Best:/.test(h.slice(h.indexOf("Pull weeds"))), h.slice(h.indexOf("Pull weeds"), h.indexOf("Pull weeds") + 200));
    ok("G4. rain amounts unknown: \"how much can't tell\"", /Rain in the next 2 days: how much can't tell \(chance not known\)/.test(h)); }

  // ── H. words on screen, and the phone width ────────────────────────────────────────────────────────────────────────────
  { const R = fresh({ page: { place: SPOT } }); X.weekHTML(ctxOf({ has, crops, jobs })); await settle();
    const all = text(X.weekHTML(ctxOf({ has, crops, jobs }))) + " " + text(X.placeHTML());
    ok("H1. no developer words on screen (fixture forecast, every line drawn)", !/\b(NWS|API|JSON|json|null|undefined|NaN|src|fetch|cache|lat|lon|research [A-Z]|resE|resC|CHOICE)\b/.test(all), (all.match(/\b(NWS|API|JSON|null|undefined|NaN|src|fetch|cache|lat|lon|resE|resC|CHOICE)\b/g) || []).slice(0, 5)); }
  const css = X.CSS || "";
  const widths = (css.match(/(?:^|[;{])\s*(?:min-)?width:\s*(\d+)px/g) || []).map(s => +s.match(/(\d+)px/)[1]);
  ok("H2. 375 px phones: no fixed width over 240 px; the day marks and the typing row wrap; long words break", widths.every(w => w <= 240) && /\.gdwx-days\{[^}]*flex-wrap:wrap/.test(css) && /\.gdwx-type\{[^}]*flex-wrap:wrap/.test(css) && /overflow-wrap:anywhere/.test(css) && /\.gdwx-in\{[^}]*min-width:0/.test(css), widths);
  // the bug this guards (seen in the phone preview 2026-12-02): .gdwx-in was both the typing box (max 220 px) and the
  // greenhouse block, which then squeezed to 220 px. A single-class rule may be defined once.
  const single = (css.match(/(?:^|\n|\})\s*(\.gdwx-[\w-]+)\{/g) || []).map(s => s.replace(/[\s}{]/g, "")), dup = single.filter((c, i) => single.indexOf(c) !== i);
  ok("H2b. no style name is defined twice (one name, one look)", single.length > 15 && dup.length === 0, dup);
  ok("H3. the example spot on screen is the middle of the lower 48 states, not anyone's garden", /39\.83, -98\.58/.test(text(fresh({ page: { place: { pack: "nc-central" } } }) && X.placeHTML())));

  // ── I. on the real Garden page: garden.js with its hook (GARDENWXHOOK), both weather files, a made-up family ──────────────
  console.log("\n# I. on the Garden page (garden.js + gardenwxpage.js + gardenwx.js, fake network)");
  const vm = require("vm"), GSRC = fs.readFileSync(path.join(__dirname, "garden.js"), "utf8");
  const J = v => v == null ? v : JSON.parse(JSON.stringify(v));
  function gboot(o) {
    o = o || {};
    const S = { writes: [], listens: [], fns: {}, scripts: [], mom: o.mom !== false, kiosk: !!o.kiosk, dry: !!o.dry, today: o.today || "2026-12-01", net: makeNet(o.net), ls: makeLs(), failFile: o.failFile || "" };
    if (o.sec) S.ls.m.ha_gd_sec = o.sec;
    const el = id => ({ id, tagName: "DIV", innerHTML: "", value: "", style: {}, focus() {}, appendChild() {}, contains() { return false; } });
    const nodes = {};
    const document = { getElementById: id => nodes[id] || (nodes[id] = el(id)), createElement: t => { const e = el(t); e.tag = t; return e; },
      head: { appendChild: e => { if (e.tag === "script") S.scripts.push(e); } }, activeElement: null };
    const db = { ref(pth) { return { set(v) { S.writes.push({ op: "set", path: pth, val: J(v) }); }, update(v) { S.writes.push({ op: "update", path: pth, val: J(v) }); },
      remove() { S.writes.push({ op: "remove", path: pth }); }, push() { S.writes.push({ op: "push", path: pth }); }, on(ev, fn) { S.listens.push(pth); S.fns[pth] = fn; }, once() {} }; } };
    S.geo = makeGeo(35.779612, -78.638234);
    const ctx = { console: { log() {}, warn() {} }, document, db, _todayStr: () => S.today, _dryRun: () => S.dry, momHere: () => S.mom, _kioskD: () => S.kiosk,
      gwShowToast() {}, giftNowRepaint() {}, HA_LS: S.ls, tab: "moms-plan", mpSubView: "garden", location: { hostname: "localhost" },
      fetch: S.net.fn, navigator: { geolocation: S.geo }, setTimeout: () => { S.timers = (S.timers || 0) + 1; }, setInterval: () => { S.timers = (S.timers || 0) + 1; } };
    ctx.window = ctx; vm.createContext(ctx);
    vm.runInContext(GSRC, ctx, { filename: "garden.js" });
    S.ctx = ctx; S.T = ctx._gdTest; S.root = el("content");
    S.files = () => S.scripts.map(e => e.src.split("?")[0]);
    S.load = () => { let n = 0; S.scripts.filter(e => !e.done).forEach(e => { e.done = true; n++; const f = e.src.split("?")[0];
      if (f === S.failFile) { if (e.onerror) e.onerror(); return; }
      vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), ctx, { filename: f }); if (e.onload) e.onload(); }); return n; };
    S.open = r => { ctx.renderGarden(S.root, "<nav/>", r); return S.root.innerHTML; };
    S.html = () => S.root.innerHTML;
    S.serve = (k, v) => { const f = S.fns["garden/" + k]; if (f) f({ val: () => J(v) }); return !!f; };
    return S;
  }
  // a page that is open, its files loaded, its data set straight in, and the forecast (if any was asked) answered
  async function gready(d, o) {
    const S = gboot(o); S.open(o && o.role); S.load(); S.T.setData(d || {}); S.T.reset(); if (o && o.sec) S.ctx.gdnSec(o.sec);
    for (let i = 0; i < 4; i++) { S.T.draw(); S.load(); }
    await settle(); S.T.draw(); S.writes.length = 0; return S;
  }
  const WXF = ["gardenwx.js", "gardenwxpage.js"], wxFiles = S => S.files().filter(f => WXF.indexOf(f) >= 0);
  const FAM = { place: { pack: "nc-central", has: { gh: "unheated" }, lat: 35.78, lon: -78.64, ts: 1 }, picks: { kale: { on: true }, garlic: { on: true }, tomato: { on: true } } };
  const NOSPOT = { place: { pack: "nc-central", has: { gh: "unheated" }, ts: 1 }, picks: FAM.picks };
  { const S = await gready(NOSPOT);
    ok("I1. no spot saved: only the page file loads (not the weather rules), nothing is asked of the network, and This week says the weather is off", wxFiles(S).join() === "gardenwxpage.js" && S.net.calls.length === 0 && /Weather is off/.test(text(S.html())), [S.files(), S.net.calls.length]); }
  { const S = await gready(FAM), h = S.html(), t = text(h);
    const urls = S.net.calls.map(c => c.u), them = urls.every(u => /^https:\/\/api\.(weather\.gov|open-meteo\.com)\//.test(u));
    ok("I2. Mom, spot saved: both weather files load once, and the four expected requests go out, each with no cookies and no page address", wxFiles(S).sort().join() === WXF.join() && S.files().filter(f => WXF.indexOf(f) >= 0).length === 2 && S.net.calls.length === 4 && them && S.net.calls.every(c => c.opt.credentials === "omit" && c.opt.referrerPolicy === "no-referrer"), [S.files(), urls]);
    ok("I3. only the rounded spot is in them (35.78, -78.64), never more digits", urls.every(u => !/35\.779|78\.638/.test(u)) && urls.some(u => /latitude=35\.78&longitude=-78\.64/.test(u)) && urls.some(u => /points\/35\.78,-78\.64/.test(u)), urls);
    const iS = h.indexOf("gdwx-strip"), iL = h.indexOf("gdn-legend"), iH = h.indexOf("gdn-h3"), iD = h.indexOf("✅ Do now"), iF = h.indexOf('class="gdwx-fold"'), iE = h.indexOf("</details>", h.indexOf("Best days for garden jobs"));
    ok("I4. the weather sits first on This week as ONE short line, the rest folded (closed) under it, so Growing now and Do now stay near the top", iS > 0 && iS < iL && iL < iH && iF > iS && !/class="gdwx-fold" open/.test(h) && iE > 0 && (iD < 0 || iD > iE) && /Low \d+°F tonight/.test(text(h.slice(iS, iF))), [iS, iL, iH, iF, iE, iD]);
    ok("I5. the fold holds the four parts and both credits show as links", /Frost tonight/.test(t) && /Inside tonight/.test(t) && /Soil warm enough/.test(t) && /Best days for garden jobs/.test(t) && /<a href="https:\/\/www\.weather\.gov[^"]*"/.test(h) && /<a href="https:\/\/open-meteo\.com[^"]*"/.test(h));
    ok("I6. the forecast is kept on this device (one HA_LS record), and nothing is written to the database", !!S.ls.m.ha_gd_wx && S.writes.length === 0);
    S.ctx.gdwxFold(true); S.T.draw();
    ok("I7. opened, the fold stays open when the page redraws", /class="gdwx-fold" open/.test(S.html()));
    const n0 = S.net.calls.length; for (let i = 0; i < 5; i++) S.T.draw(); S.ctx.gdnSec("crops"); S.ctx.gdnSec("week"); await settle();
    ok("I8. drawing again and changing tabs asks nothing more (one automatic try an hour); ↻ Refresh asks again", S.net.calls.length === n0 && (S.ctx.gdwxRefresh(), true) && (await settle(), S.net.calls.length === n0 + 4));
    ok("I9. no listener is added for the weather (still the page's 15, garden/log being Work and weeds'; garden/jobs, 📤 Send's, on This week) and no timer is set", S.listens.filter(p => p !== "garden/jobs").length === 15 && !S.timers, [S.listens.length, S.timers]); }
  { const S = await gready(FAM, { mom: false, kiosk: true, role: "dad" });
    ok("I10. Dad: sees the weather line", /gdwx-strip/.test(S.html()) && S.net.calls.length === 4);
    S.ctx.gdnSec("mine"); const m = S.html();
    ok("I11. Dad on ⚙ My garden: sees the spot, but no button to save or change it", /Garden spot: 35\.78, -78\.64/.test(text(m)) && !/gdwxHere\(|gdwxType\(|gdwxChange\(|gdwxClearAsk\(/.test(m));
    S.ctx.gdwxType("40.12, -95.34"); S.ctx.gdwxHere(); S.ctx.gdwxHereSave(); S.ctx.gdwxClearYes();
    ok("I12. … and his taps save nothing (no write, the spot unchanged, the device not asked)", S.writes.length === 0 && S.T.data().place.lat === 35.78 && S.geo.calls === 0 && S.T.put("garden/place", Object.assign({}, FAM.place, { lat: 1, lon: 2 })) === false); }
  { const S = gboot({ mom: false }); const h = S.open(); S.load(); S.ctx.gardenNowLines(); S.serve("picks", FAM.picks); S.load(); await settle();
    ok("I13. a kid's device: the lock, no weather file, no handler, nothing fetched", /Mom and Dad only/.test(h) && wxFiles(S).length === 0 && typeof S.ctx.gdwxType !== "function" && S.net.calls.length === 0 && S.writes.length === 0); }
  { const S = gboot(); S.ctx.gardenNowLines(); S.serve("picks", FAM.picks); S.load(); ["place", "dates", "plantings", "snooze"].forEach(k => S.serve(k, k === "place" ? FAM.place : null)); S.load(); S.ctx.gardenNowLines(); await settle();
    ok("I14. the 🔴 NOW line (spot saved, crops picked, none of them out in the open on Dec 1): neither weather file loads and nothing is fetched (GARDENFROSTNOW's gate)", S.files().length >= 3 && wxFiles(S).length === 0 && S.net.calls.length === 0, S.files()); }
  for (const sec of ["crops", "seeds"]) { const S = await gready(FAM, { sec });
    ok("I15. opened on " + (sec === "crops" ? "🌱 Crops" : "🫘 Seeds") + ": neither weather file loads, nothing fetched", S.T.sec() === sec && wxFiles(S).length === 0 && S.net.calls.length === 0, S.files()); }
  { const S = await gready(FAM, { sec: "mine" });
    ok("I16. opened on ⚙ My garden: only the page file loads (the spot control), the weather rules wait for This week, nothing fetched", wxFiles(S).join() === "gardenwxpage.js" && S.net.calls.length === 0 && /Weather for your garden/.test(text(S.html())), S.files()); }
  { const S = await gready(NOSPOT, { sec: "mine" });
    S.ctx.gdwxType("35.779612, -78.638234");
    const w = S.writes;
    ok("I17. Mom types the spot: ONE write, garden/place, the numbers at 2 decimals, the rest of the record kept", w.length === 1 && w[0].op === "set" && w[0].path === "garden/place" && w[0].val.lat === 35.78 && w[0].val.lon === -78.64 && w[0].val.pack === "nc-central" && w[0].val.has.gh === "unheated", w);
    S.writes.length = 0; S.ctx.gdnZip("12345");
    ok("I18. another place change (the ZIP) keeps the spot", S.writes.length === 1 && S.writes[0].val.lat === 35.78 && S.writes[0].val.lon === -78.64 && S.writes[0].val.zip === "12345", S.writes);
    S.writes.length = 0; S.ctx.gdwxChange(); S.ctx.gdwxHere(); S.ctx.gdwxHereSave();
    ok("I19. 📍 this device's location: asked on her tap only, saved rounded in one write", S.geo.calls === 1 && S.writes.length === 1 && S.writes[0].val.lat === 35.78 && S.writes[0].val.lon === -78.64 && String(S.writes[0].val.lat).length <= 5, S.writes);
    S.writes.length = 0; S.ls.m.ha_gd_wx = "x"; S.ctx.gdwxClearAsk(); S.ctx.gdwxClearYes();
    ok("I20. turning the weather off: one write without the spot, and the device copy is dropped", S.writes.length === 1 && !("lat" in S.writes[0].val) && !("lon" in S.writes[0].val) && S.writes[0].val.zip === "12345" && !("ha_gd_wx" in S.ls.m), S.writes); }
  { const S = await gready(NOSPOT, { sec: "mine", dry: true });
    S.ctx.gdwxType("35.78, -78.64"); S.ctx.gdnSec("week"); for (let i = 0; i < 3; i++) { S.T.draw(); S.load(); } await settle(); S.T.draw();
    ok("I21. dry run: saving the spot writes nothing to the database, and the forecast is shown but not kept on the device", S.writes.length === 0 && /gdwx-strip/.test(S.html()) && !S.ls.log.some(x => x[0] === "set" && x[1] === "ha_gd_wx"), [S.writes, S.ls.log.filter(x => x[0] === "set")]); }
  { const S = await gready(FAM, { failFile: "gardenwx.js" });
    ok("I22. the weather rules file won't load: This week still draws, with a plain note and Try again", /Couldn't load the garden weather/.test(text(S.html())) && /gdnRetry\(\)/.test(S.html()) && /gdn-legend/.test(S.html()) && S.net.calls.length === 0); }
  { const S = await gready(FAM, { failFile: "gardenwxpage.js" });
    ok("I23. the page file won't load: This week draws as before, without the weather", !/gdwx-/.test(S.html()) && /gdn-legend/.test(S.html()) && !/Couldn't load the garden lists/.test(S.html())); }
  { const a = GSRC.indexOf("// GARDENWXHOOK_START"), b = GSRC.indexOf("// GARDENWXHOOK_END"), blk = a >= 0 && b > a ? GSRC.slice(a, b).replace(/\/\/[^\n]*/g, "") : "";   // the code only, not its comments
    ok("I24. the hook block in garden.js: no timer, no fetch, no database or device-store call of its own; its one write is put(\"garden/place\")", blk.length > 500 && !/setTimeout|setInterval|fetch\(|db\.ref|HA_LS|localStorage/.test(blk) && (blk.match(/\bput\(/g) || []).length === 1 && /put\("garden\/place",n\)/.test(blk));
    ok("I25. FILES lists both weather files, and wake() (the NOW line's loader) asks for neither", /wxpage:\{f:"gardenwxpage\.js"/.test(GSRC) && /wx:\{f:"gardenwx\.js"/.test(GSRC) && !/need\("wx(page)?"\)/.test((GSRC.match(/function wake\(\)\{[^\n]*/) || [""])[0])); }

  // ── J. the hub's check 2026-12-03: no developer words in any tooltip; the frost line names only crops that could be out ─
  console.log("\n# J. tooltips in plain words; the frost line names only what could be outside");
  const DEVW = /research|\.md\b|PLAN_|\bthe plan\b|§|\[[IVP]\]|\bpack\b|INFERRED/i;
  const titles = h => (String(h).match(/title="[^"]*"/g) || []).map(t => t.slice(7, -1));
  { const bad = [];
    for (const S of [W.SOURCES, GH.SOURCES]) for (const k in S) for (const s of ["ncs", "read", "quoted", "calc", "guess"]) {
      const b = T.badge({ W, GH }, s, k); titles(b).concat([text(b)]).forEach(t => { if (DEVW.test(t)) bad.push(k + "/" + s + ": " + t); }); }
    ok("J1. every badge, for every source in both rule files and every sureness: no research file, plan, §, [I]-mark, pack or INFERRED in its tooltip or its words", bad.length === 0, bad.slice(0, 4));
    ok("J2. the app's own working says so plainly (research and plan sources)", /the app's own estimate, no outside source/.test(text(T.badge({ W, GH }, "guess", "resE"))) || /title="the app&#39;s own estimate, no outside source"/.test(T.badge({ W, GH }, "guess", "resE"))); }
  { const S = await gready(FAM); S.ctx.gdwxFold(true); S.T.draw(); const wk = S.html(); S.ctx.gdnSec("mine"); const mn = S.html();
    const R = fresh({ page: { place: SPOT } }); X.weekHTML(ctxOf({ has, crops, jobs })); await settle(); const ap = X.weekHTML(ctxOf({ has: { gh: "unheated", frame: true, tunnel: true }, crops, jobs }));
    const all = [wk, mn, ap].map(h => titles(h).concat([text(h)])).flat().filter(t => DEVW.test(t));
    ok("J3. the weather drawn on the page (sample forecast, fold open, ⚙ My garden too, and the April week with every line): no title and no text uses those words", all.length === 0, all.slice(0, 3).map(t => t.match(/.{0,40}(research|\.md|PLAN_|the plan|§|\[[IVP]\]|pack|INFERRED).{0,40}/i)[0])); }
  { const S = await gready({ place: { pack: "nc-central", has: {}, lat: 35.78, lon: -78.64, ts: 1 }, picks: { pepper: { on: true }, edamame: { on: true }, tomato: { on: true }, "lettuce-leaf": { on: true } } });
    const h = S.html(), strip = text((h.match(/<div class="gdwx-strip[^>]*>[^<]*<\/div>/) || [""])[0]), c = S.T.wxCtx();
    ok("J4. Dec 1 with summer picks only (peppers, edamame, tomatoes) and fall lettuce long past: no crop is named — the strip gives the low and the frost call alone", /Low \d+°F tonight — (a freeze|frost is possible|no frost expected)/.test(strip) && !/pepper|edamame|tomato|lettuce|if you have them out/i.test(strip) && c.crops.length === 0 && c.held === 4, [strip, c && c.crops.map(x => x.crop.id)]);
    S.ctx.gdwxFold(true); S.T.draw();
    ok("J5. … and the fold says in plain words that nothing is marked as planted out", /Nothing is marked as planted out in the open garden\. Picked crops are named here only while it's their time to be outside/.test(text(S.html()))); }
  { const day = (t, d) => gready(d, { today: t });
    const P = await day("2026-05-01", { place: { pack: "nc-central", has: {} }, picks: { pepper: { on: true } } }), cP = P.T.wxCtx();
    ok("J6. May 1, peppers picked, their plant-out window open (Apr 15 – Jun 14): named, as \"if you have them out\"", cP.crops.length === 1 && cP.crops[0].crop.id === "pepper" && cP.crops[0].planted === false, cP.crops);
    const O = await day("2026-10-20", { place: { pack: "nc-central", has: {} }, picks: { pepper: { on: true } } }), O2 = await day("2026-11-05", { place: { pack: "nc-central", has: {} }, picks: { pepper: { on: true } } });
    ok("J7. a warm crop stays named until the first freeze after its window (Oct 30 here): Oct 20 yes, Nov 5 no", O.T.wxCtx().crops.length === 1 && O2.T.wxCtx().crops.length === 0 && O2.T.wxCtx().held === 1);
    const L1 = await day("2026-11-15", { place: { pack: "nc-central", has: {} }, picks: { "lettuce-leaf": { on: true } } }), L2 = await day("2026-11-25", { place: { pack: "nc-central", has: {} }, picks: { "lettuce-leaf": { on: true } } });
    ok("J8. a cool crop: its window's last day plus NC State's longest days to harvest (Sep 30 + 50 = Nov 19): Nov 15 yes, Nov 25 no", L1.T.wxCtx().crops.length === 1 && L2.T.wxCtx().crops.length === 0);
    const Pl = await day("2026-12-01", { place: { pack: "nc-central", has: {}, lat: 35.78, lon: -78.64 }, picks: { pepper: { on: true } }, plantings: { p1: { crop: "pepper", year: 2026, season: "fall", how: "plant", did: { out: "2026-08-10" }, ts: 1 } } });
    const cPl = Pl.T.wxCtx(), sPl = text((Pl.html().match(/<div class="gdwx-strip[^>]*>[^<]*<\/div>/) || [""])[0]);
    ok("J9. a crop marked planted out is always judged — in December too — and named without the \"if\"", cPl.crops.length === 1 && cPl.crops[0].planted === true && /cover peppers/.test(sPl) && !/if you have them out/.test(sPl), [cPl.crops.map(x => x.crop.id + ":" + x.planted + ":" + x.where), sPl]); }
  { const R0 = fresh({ page: { place: SPOT } });
    const two = [Object.assign({}, crop("tomato"), { name: "Tomatoes, cherry" }), Object.assign({}, crop("pepper"), { name: "Peppers, sweet" })];
    const c2 = ctxOf({ crops: two.map(c => ({ crop: c, where: "open", planted: false })) }), s2 = text(T.stripHTML(c2, W, GH, APRIL)), f2 = text(T.frostHTML(c2, W, GH, APRIL));
    ok("J10. crop names that hold commas are joined with \" · \", never \", \"", /cover tomatoes, cherry · peppers, sweet if you have them out/.test(s2) && /cover tomatoes, cherry · peppers, sweet\./.test(f2), [s2, f2]); }

  console.log("\n# K. forecast(): only the copy already on this device, never the internet (GARDENWORKHOOK 2026-12-03)");
  {
    const today = "2026-12-01", fcT = Object.assign({}, APRIL, { days: [Object.assign({}, APRIL.days[0], { date: today })], past: [{ date: "2026-11-30", rainIn: 0.4 }] });
    const ls = makeLs(); ls.m[X.LS_KEY] = fakeCached(fcT, T0 - 3 * 3600e3);   // 3 hours old: too old for the strip's own refresh, still today's
    const E = fresh({ ls, page: { place: SPOT } }), got = L(() => X.forecast());
    ok("K1. a forecast kept on the device from today comes back (past rain included), even when older than the hour", !!got && got.past && got.past[0].rainIn === 0.4);
    ok("K2. …and nothing was asked of the internet", E.net.calls.length === 0 && netTouched === 0);
    const ls2 = makeLs(); ls2.m[X.LS_KEY] = fakeCached(Object.assign({}, fcT, { days: [Object.assign({}, APRIL.days[0], { date: "2026-11-30" })] }), T0 - 20 * 3600e3);
    const E2 = fresh({ ls: ls2, page: { place: SPOT } });
    ok("K3. yesterday's forecast is not given out, and none is fetched", L(() => X.forecast()) === null && E2.net.calls.length === 0);
    const E3 = fresh({ ls: makeLs(), page: { place: SPOT } });
    ok("K4. nothing kept on the device: null, and none is fetched", L(() => X.forecast()) === null && E3.net.calls.length === 0);
    const ls4 = makeLs(); ls4.m[X.LS_KEY] = fakeCached(fcT, T0 - 3600e3);
    fresh({ ls: ls4, page: { place: { pack: "nc-central", ts: 1 } } });
    ok("K5. no spot saved: null", L(() => X.forecast()) === null);
    const ls5 = makeLs(); ls5.m[X.LS_KEY] = fakeCached(fcT, T0 - 3600e3);
    fresh({ ls: ls5, page: { place: SPOT, role: "kid" } });
    ok("K6. not Mom or Dad: null", L(() => X.forecast()) === null);
    T.reset();
    ok("K7. not bound to a page: null", L(() => X.forecast()) === null);
  }

  // ── L. ❄️ the frost line on Home Base's 🔴 NOW (GARDENFROSTNOW 2026-12-03) ───────────────────────────────────────────────
  console.log("\n# L. the frost line on Home Base (nowLine): the same call as This week, Mom's own device only, one try an hour");
  // a night at `low` tonight (clear and still unless cloudy), mild after; days start on `start`
  const night = (start, low, o) => build({ start, n: 3, hour: (i, h) => { const nt = (i === 0 && h >= 18) || (i === 1 && h < 9);
    const t = nt ? (i === 1 && h === 5 ? low : low + 3) : 55; return { tempF: t, feelsF: t, rainIn: 0, rainProb: 0, thunder: false, windMph: (o && o.windy) ? 12 : 2, cloudPct: (o && o.cloudy) ? 90 : 5, rh: 60 }; } });
  const D0 = "2026-04-14", N0 = Date.parse(D0 + "T21:00:00Z");
  const out = (id, planted, where) => ({ crop: crop(id), where: where || "open", planted: planted !== false });
  // a device copy of `fc` made `ago` minutes before now; Mom's own device unless o.page says otherwise
  function home(fc, ago, o) {
    o = o || {};
    const ls = makeLs(); if (fc) ls.m.ha_gd_wx = fakeCached(fc, N0 - ago * 60000);
    const R = fresh(Object.assign({ page: Object.assign({ place: SPOT, today: D0 }, o.page || {}), ls, now: N0 }, o.net ? { net: o.net } : {}));
    ls.log.length = 0; return R;
  }
  const line = (ctx) => L(() => X.nowLine(ctxOf(ctx)));
  ok("L0. nowLine is on the door, and its tap is a gdwx handler on window", typeof X.nowLine === "function" && typeof H.gdwxNowGo === "function" && /gdwxNowGo,/.test(RAW));
  { const R = home(APRIL, 10, { page: { place: { pack: "nc-central", has: {}, ts: 1 } } });
    const r = line({ crops: [out("tomato")] }); await settle();
    ok("L1. no spot saved: no line, nothing read from the device, nothing asked", r === null && R.ls.log.length === 0 && R.net.calls.length === 0, [r, R.ls.log]); }
  { const R = home(null, 0);
    const r1 = line({ crops: [] }), r2 = line({ crops: [out("tomato", true, "gh"), out("tomato", true, "frame")] }), r3 = line({ crops: [out("basil"), out("garlic")] }); await settle();
    ok("L2. nothing out in the open that a frost could hurt (none; only in the greenhouse or frame; only crops with no frost class): no line, nothing read, nothing asked", r1 === null && r2 === null && r3 === null && R.ls.log.length === 0 && R.net.calls.length === 0, [R.ls.log, R.net.calls.length]); }
  { const R = home(APRIL, 10);
    const r = line({ crops: [out("tomato"), out("kale")] }); await settle();
    ok("L3. frost tonight + a tender crop planted out: the line, worded plainly", r && r.n === 1 && r.text === "❄️ Frost tonight, low about 34°F — cover tomatoes", r && r.text);
    ok("L4. …with the rule's sureness (36°F for tender plants: the app's own rule, a best guess) and nothing else made up", r && /🤔 best guess/.test(text(r.html)) && (r.html.match(/gdwx-b /g) || []).length === 1);
    ok("L5. …and a tap that opens Garden ▸ This week", r && /onclick="gdwxNowGo\(\)"/.test(r.html) && /This week ›/.test(text(r.html)));
    ok("L6. a fresh device copy (10 minutes old): nothing asked", R.net.calls.length === 0 && netTouched === 0);
    const strip = text(T.stripHTML(ctxOf({ crops: [out("tomato"), out("kale")] }), W, GH, APRIL));
    ok("L7. the same call as This week's short line (it names the same crops the same way)", /Low 34°F tonight — cover tomatoes$/.test(strip.trim()) && r && / — cover tomatoes$/.test(r.text), strip); }
  { home(APRIL, 10);
    ok("L8. frost tonight + only hardy crops out (kale, cabbage, collards: cover below 25°F): no line", line({ crops: [out("kale"), out("cabbage"), out("collards")] }) === null); }
  { const R = home(night(D0, 50), 10);
    const r = line({ crops: [out("tomato"), out("pepper")] }); await settle();
    ok("L9. no frost tonight (low 50°F): no line — and no \"no frost\" filler", r === null && R.net.calls.length === 0); }
  { home(night(D0, 33), 10);
    const r = line({ crops: [out("pepper"), out("lettuce-leaf")] });
    ok("L10. a frost with tender and semi-hardy crops planted: the ones to cover come first, as on This week", r && r.text === "❄️ Frost tonight, low about 33°F — cover peppers", r && r.text);
    const r2 = line({ crops: [out("lettuce-leaf"), out("kale")] });
    ok("L11. only a semi-hardy crop at risk because a clear, still night may run colder: \"to be safe\", the range said, and both rules' sureness", r2 && r2.text === "❄️ Frost tonight, low about 33°F, clear and still, so it may reach 29–30°F — cover lettuce, leaf to be safe" &&
      /📗/.test(text(r2.html)) && /🤔 best guess/.test(text(r2.html)), r2 && [r2.text, text(r2.html)]);
    const r3 = line({ crops: [out("pepper", false), out("tomato", false)] });
    ok("L12. only picked crops that could be out (not marked planted): \"if you have them out\"", r3 && r3.text === "❄️ Frost tonight, low about 33°F — cover peppers · tomatoes if you have them out", r3 && r3.text); }
  { home(night(D0, 30), 10);
    const r = line({ crops: ["tomato", "pepper", "eggplant", "squash-summer", "cucumber"].map(id => out(id)) });
    ok("L13. a freeze (30°F) names three crops and counts the rest", r && /^❄️ Freeze tonight, low about 30°F — cover tomatoes · peppers · [a-z, ]+ and 2 more$/.test(r.text), r && r.text); }
  { home(night(D0, 38), 10);
    const r = line({ crops: [out("tomato")] });
    ok("L14. low 38°F but a clear, still night may reach 34–35°F: \"Frost possible tonight\", the range and its best-guess mark", r && r.text === "❄️ Frost possible tonight, low about 38°F, clear and still, so it may reach 34–35°F — cover tomatoes to be safe" && /🤔 best guess/.test(text(r.html)), r && r.text);
    home(night(D0, 38, { cloudy: true, windy: true }), 10);
    ok("L15. …and the same low on a cloudy, windy night: no line", line({ crops: [out("tomato")] }) === null); }
  { const R = home(build({ start: D0, n: 3, noLow: true, hour: () => ({ rainIn: 0, rainProb: 0 }) }), 10);
    ok("L16. a forecast with no low for tonight: no line (never a guess)", line({ crops: [out("tomato")] }) === null && R.net.calls.length === 0); }
  { const R = home(night(D0, 33), 10, { page: { today: "2026-04-15" }, net: { hang: true } });
    const r = line({ crops: [out("pepper")] }); await settle();
    ok("L16b. yesterday's copy on the device (its \"tonight\" is last night): no line, and today's is asked for once", r === null && R.net.calls.length === 2, [r && r.text, R.net.calls.length]); }

  // the forecast for it: the device copy when fresh, else ONE fetch, shared with This week, kept across a reopen
  { const R = home(night(D0, 33), 2 * 60);
    const r = L(() => X.nowLine(ctxOf({ crops: [out("pepper")] }), { ask: false })); await settle();
    ok("L17a. nowLine(ctx, {ask:false}) (garden.js's \"did it change?\" check, which also runs after Mom leaves Home Base): the line from today's copy, nothing asked even when it is stale", r && /cover peppers/.test(r.text) && R.net.calls.length === 0, R.net.calls.length); }
  { const R = home(night(D0, 33), 2 * 60);   // today's copy, two hours old
    const r1 = line({ crops: [out("pepper")] }); await settle();
    ok("L17. a stale copy (today's, two hours old): exactly one fetch — the same four requests, no cookies, no page address, only the rounded spot", R.net.calls.length === 4 &&
      R.net.calls.every(c => c.opt.credentials === "omit" && c.opt.referrerPolicy === "no-referrer") && R.net.calls.every(c => !/35\.779|78\.638/.test(c.u)), R.net.calls.map(c => c.u));
    ok("L18. Home Base never waits: the line came at once from today's older copy, and the page is told to redraw when the answer is in", r1 && /cover peppers/.test(r1.text) && R.pg.draws >= 1);
    for (let i = 0; i < 6; i++) line({ crops: [out("pepper")] }); R.setNow(N0 + 59 * 60000); line({ crops: [out("pepper")] }); await settle();
    ok("L19. Home Base drawn again and again inside the hour: nothing more asked", R.net.calls.length === 4);
    X.weekHTML(ctxOf({ crops: [out("pepper")] })); await settle();
    ok("L20. …nor by This week in that hour (one limit for both)", R.net.calls.length === 4);
    R.setNow(N0 + 61 * 60000); line({ crops: [out("pepper")] }); line({ crops: [out("pepper")] }); X.weekHTML(ctxOf({ crops: [out("pepper")] })); await settle();
    ok("L21. an hour later: one more fetch, however many draws", R.net.calls.length === 8); }
  { const R = home(null, 0, { page: { today: "2026-12-01" } }); R.setNow(T0);
    const r0 = line({ crops: [out("pepper")] }); await settle(); const r1 = line({ crops: [out("pepper")] });
    ok("L22. nothing on the device: no line yet, the one fetch, and the line on the next draw (the sample forecast: 33°F tonight, clear and still)", r0 === null && R.net.calls.length === 4 && r1 && r1.text === "❄️ Frost tonight, low about 33°F — cover peppers", [r0, r1 && r1.text]);
    ok("L23. …kept on this device (one HA_LS record, with when it was tried), and nothing written through the page", (() => { const v = JSON.parse(R.ls.m.ha_gd_wx || "{}"); return v.v === 1 && v.key === "35.78,-78.64" && v.tried === T0 && !!v.fc; })() && R.pg.puts.length === 0); }
  { const ls = makeLs(), net = makeNet({ down: true });
    let R = fresh({ page: { place: SPOT, today: D0 }, ls, now: N0 }); T.env.fetch = net.fn;
    X.weekHTML(ctxOf({ crops: [out("pepper")] })); await settle();
    ok("L24. (set-up) This week tried once and the internet was down", net.calls.length >= 1 && /Couldn't get the forecast/.test(text(X.weekHTML(ctxOf()))));
    const n1 = net.calls.length;
    R = fresh({ page: { place: SPOT, today: D0 }, ls, now: N0 + 10 * 60000 }); T.env.fetch = net.fn;   // the app reopened 10 minutes later
    const r = line({ crops: [out("pepper")] }); X.weekHTML(ctxOf({ crops: [out("pepper")] })); await settle();
    ok("L25. the app reopened 10 minutes after a failed try: Home Base and This week ask nothing (the hour holds), and Home Base shows no line and no error", net.calls.length === n1 && r === null, [n1, net.calls.length]);
    R.setNow(N0 + 61 * 60000); line({ crops: [out("pepper")] }); await settle();
    ok("L26. …an hour after the try: Home Base asks once (the same requests as the first try)", net.calls.length === 2 * n1, [n1, net.calls.length]); }
  { const R = home(null, 0, { net: { hang: true } });
    const a = line({ crops: [out("pepper")] }), b = line({ crops: [out("pepper")] }); await settle(); const c = line({ crops: [out("pepper")] });
    ok("L27. an answer that never comes: Home Base still draws (no line), asks nothing more, sets no timer", a === null && b === null && c === null && R.net.calls.length === 2); }
  for (const [nm, pg] of [["Dad's link", { role: "dad" }], ["Mom's device showing Dad's view (home false)", { home: false }], ["a kid's device", { role: "kid" }], ["a dry run", { dry: true }]]) {
    const R = home(night(D0, 33), 2 * 60, { page: pg });
    line({ crops: [out("pepper")] }); line({ crops: [out("pepper")] }); await settle();
    ok("L28. " + nm + ": nothing asked of the internet", R.net.calls.length === 0 && netTouched === 0, R.net.calls.length); }
  { const got = [{ role: "dad" }, { home: false }, { role: "kid" }].map(pg => { home(night(D0, 33), 10, { page: pg }); return line({ crops: [out("pepper")] }); });
    ok("L29. Dad's link, Dad's view and a kid's device get no line even with a fresh copy on the device", got.every(r => r === null), got); }
  { home(night(D0, 33), 10, { page: { dry: true } });
    const r = line({ crops: [out("pepper")] });
    ok("L30. a dry run reads the device copy (no line is invented, none asked): the line from it", r && /cover peppers/.test(r.text)); }
  { const R = home(night(D0, 33), 10); const ls = T.env.ls; let goto = []; global.mpGoto = v => goto.push(v);
    H.gdwxNowGo();
    ok("L31. the tap: Garden is opened, then told This week (the tab is remembered on the device too)", goto.join() === "garden" && R.pg.went.join() === "week" && ls.m.ha_gd_sec === "week");
    delete global.mpGoto; R.pg.went.length = 0; H.gdwxNowGo();
    ok("L32. …and with no way to open the Garden page, the page is never told to draw (Home Base is never drawn over)", R.pg.went.length === 0); }
  { fresh({ page: { place: SPOT } });
    const now = X.sentWords({ lat: 35.78, lon: -78.64 });
    const was = "What leaves this device: only the garden's spot, rounded to about a mile (two numbers, like 35.78, -78.64). It goes to the National Weather Service (weather.gov) and to Open-Meteo (open-meteo.com) to get the forecast, and only while the Garden page is open on Mom's or Dad's device. No names, no address, nothing else. Like any website, they can also see the internet connection the request comes from and which website is asking. Kids' devices never ask. The forecast stays on this device for an hour and is not saved with your garden.";
    ok("L33. the words under ⚙ My garden say Home Base too — and every other promise is word for word as before", now === was.replace("only while the Garden page is open on Mom's or Dad's device.", "only while the Garden page or Home Base is open on Mom's device, or the Garden page on Dad's."), now); }

  // ── M. through garden.js (GARDENFROSTNOW): Home Base asks gardenNowLines, the sample forecast answers ─────────────────────
  console.log("\n# M. Home Base through garden.js's hook: the line comes after the answer, never blocks, opens This week");
  const PEPOUT = { place: FAM.place, picks: { pepper: { on: true }, kale: { on: true } }, plantings: { p1: { crop: "pepper", year: 2026, season: "fall", how: "plant", did: { out: "2026-08-10" }, ts: 1 } } };
  const homeBase = async (d, o) => { const S = gboot(o); S.rep = 0; S.ctx.giftNowRepaint = () => { S.rep++; };
    S.ctx.gardenNowLines(); S.serve("picks", d.picks); S.load(); ["place", "dates", "plantings", "snooze"].forEach(k => S.serve(k, d[k] === undefined ? null : d[k])); S.load();
    S.first = []; for (let i = 0; i < 3; i++) { S.first.push(S.ctx.gardenNowLines()); S.load(); } S.rep0 = S.rep; return S; };
  { const S = await homeBase(PEPOUT);
    ok("M1. Home Base's first draws come back at once with no frost line (nothing waits on the forecast); both weather files load once", S.first.every(r => r && !/❄️/.test(r.html)) && wxFiles(S).sort().join() === WXF.join(), [S.files(), S.first.map(r => r.n)]);
    await settle();
    ok("M2. one fetch: the four requests, no cookies, no page address, only the rounded spot", S.net.calls.length === 4 && S.net.calls.every(c => c.opt.credentials === "omit" && c.opt.referrerPolicy === "no-referrer" && !/35\.779|78\.638/.test(c.u)), S.net.calls.map(c => c.u));
    ok("M3. when the answer is in, Home Base is told to repaint (once more than before the answer)", S.rep === S.rep0 + 1, [S.rep0, S.rep]);
    const r = S.ctx.gardenNowLines(), t = text(r.html);
    ok("M4. …and then the frost line is the garden's first NOW line (sample forecast: 33°F tonight, clear and still), counted in n", /^ 🌱 Garden ❄️ Frost tonight, low about 33°F — cover peppers 🤔 best guess This week ›/.test(t) && r.n >= 1 && r.n <= 3, [t.slice(0, 160), r.n]);
    for (let i = 0; i < 5; i++) S.ctx.gardenNowLines(); await settle();
    ok("M5. Home Base drawn again and again: nothing more asked, nothing written, the device copy kept", S.net.calls.length === 4 && S.writes.length === 0 && !!S.ls.m.ha_gd_wx);
    S.ls.m.ha_gd_sec = "crops"; S.open(); S.ctx.mpSubView = "plan";   // the Garden page was last on 🌱 Crops; back on Home Base
    const went = []; S.ctx.mpGoto = v => { went.push(v); S.ctx.mpSubView = v; S.ctx.renderGarden(S.root, "<nav/>"); };
    S.ctx.gdwxNowGo();
    ok("M6. the tap opens the Garden page on 📅 This week", went.join() === "garden" && S.T.sec() === "week" && S.ls.m.ha_gd_sec === "week" && /gdwx-strip/.test(S.html()), [went, S.T.sec()]); }
  { const S = await homeBase(PEPOUT, { net: { hang: true } }); await settle(); const r0 = S.rep;
    const a = S.ctx.gardenNowLines(), b = S.ctx.gardenNowLines(); await settle();
    ok("M7. an answer that never comes: Home Base draws the same, asks nothing more, is not repainted for it, sets no timer", !/❄️/.test(a.html) && a.html === b.html && S.net.calls.length === 2 && S.rep === r0 && !S.timers, [S.net.calls.length, r0, S.rep]); }
  for (const [nm, o] of [["Dad's link", { mom: false, kiosk: true }], ["a kid's device", { mom: false }], ["a dry run", { dry: true }]]) {
    const S = await homeBase(PEPOUT, o); await settle();
    ok("M8. " + nm + ": no weather file, nothing asked", wxFiles(S).length === 0 && S.net.calls.length === 0, [S.files(), S.net.calls.length]); }
  { const T2 = gboot(); T2.ctx.gardenOn = () => false; T2.ctx.gardenNowLines(); T2.serve("picks", PEPOUT.picks); T2.load(); ["place", "dates", "plantings", "snooze"].forEach(k => T2.serve(k, PEPOUT[k] === undefined ? null : PEPOUT[k])); T2.load(); for (let i = 0; i < 3; i++) { T2.ctx.gardenNowLines(); T2.load(); } await settle();
    ok("M9. the Garden area switched off: no weather file and nothing asked", wxFiles(T2).length === 0 && T2.net.calls.length === 0, T2.files()); }
  console.log("\n" + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log("  FAIL- the test crashed: " + (e && e.stack || e)); process.exit(1); });

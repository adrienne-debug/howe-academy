// GARDENWXPAGE_START — 🌱 Garden: the weather ON the page (PLAN_garden_2026-12-01.md step 4, §4.9; data §4.13: the forecast is
// NOT stored). Her words 2026-12-01: "look at the weather and say this would be a good day or a cooler day to be outside to pull
// weeds or to do different things." Her yes 2026-12-02 to "May the Garden page send your garden's location to two weather
// services for the forecast?": "Yes, both" — the National Weather Service and Open-Meteo. Her standing wishes, kept here: every
// line says where its rule came from and how sure it is; a forecast field that is missing is said out loud ("can't tell"),
// never filled in; nothing is shaped around one family or one place (any latitude/longitude; outside the US the Weather
// Service part fails cleanly and Open-Meteo alone is shown, and the page says so); plain, kid-safe words.
//
// WHAT THIS FILE IS: the glue between the Garden page (garden.js) and the weather rules (gardenwx.js, gardengh.js). It holds
//   · where the garden is — garden/place gains {lat, lon}, ROUNDED TO 2 DECIMALS (about a mile) before anything is saved or
//     sent, so nothing more exact ever leaves the device. Mom-only, like the rest of the place record (garden.js's one write
//     door enforces it; this file only hands it the new record). "📍 Use this device's location" asks the browser only on her
//     tap (the browser asks its own permission); a typed spot ("39.83, -98.58" or "39.83° N, 98.58° W") is the fallback; a
//     way to turn the weather off forgets the spot.
//   · the fetch — gardenwx.fetchForecast(lat, lon, {openMeteo:true}) (her yes covers both; OPEN_METEO_OK stays false in
//     gardenwx.js). Only while the Garden page's 📅 This week is drawn for Mom or Dad (a kid's device never reaches this file:
//     garden.js shows "🔒 Mom and Dad only" and reads nothing), or while Home Base draws its 🔴 NOW line on Mom's own device
//     (nowLine below: never Dad's link, never a kid's device, never in a dry run). No timer, no retry loop: at most ONE automatic
//     try per spot per hour, This week and Home Base together — the time of the last try is kept in the same device record, so
//     the hour holds when the app is reopened too; "↻ Refresh" asks again on her tap. Each request carries the rounded
//     spot and nothing else of hers: no cookies (credentials "omit"), no page address (referrerPolicy "no-referrer"), no name
//     or e-mail (gardenwx sends no contact). The browser itself still says which website is asking (it must, for any
//     cross-site request) and the internet address it comes from; the page says that too.
//   · the cache — the answer is kept on THIS device only (HA_LS key "ha_gd_wx": one record {v, key:"lat,lon", at, fc, errors,
//     tried}, about 20–30 KB; tried = when the last automatic try began, so a failure also waits the hour) for CACHE_MIN = 60 minutes, and only while it is still the same day. Why 60: both services remake their
//     forecasts about hourly, so an older copy is no better than a new one, and the page is opened many times a day — 60 minutes
//     keeps it to at most a couple of dozen small requests a day per device, far under Open-Meteo's free limit (10,000 a day).
//     A forecast from an earlier day is never shown (its "tonight" would be wrong). Dry run (?dryrun=1) keeps it in memory only.
//     The forecast is never written to Firebase.
//   · the four lines on 📅 This week (weekHTML), each with its rule's source and sureness:
//       ❄️ Frost tonight — frostTonight(): the family's crops that are out in the garden (planted) want cover or not, by their
//          frost class; picked crops not marked planted are named "if you have them out"; a crop with no frost class: can't tell.
//       🗓 Best days — bestDays() for sowing or planting out what is open on This week (seed in the ground, plant out), and for
//          pulling weeds and hoeing as two separate jobs (they want opposite weather), with rainSoon() (rain in the next 2 days)
//          and workable() (digging or walking on beds today) on top.
//       🌡 Soil warm enough — soilOk() for each crop with an open sow-in-the-ground window: today's soil at 4 in against that
//          crop's own minimum, and the first day it gets there; labelled as a computer model's estimate (Open-Meteo), not a
//          measurement. No soil in the forecast (Weather Service only): can't tell.
//       🏠 Inside tonight — gardengh.insideLow() for the greenhouse / cold frame / low tunnel the family ticked, and okTonight()
//          for what they have planted in each; a Wall-o-Water planting gets Iowa State's 16°F.
//     Both credits sit under the weather, each a link (Open-Meteo's licence asks for its credit with a link wherever its data
//     shows), for the sources this forecast really used; the page says which source it is showing when one is missing.
//   · the ⚙ My garden part (placeHTML): the spot, the two ways to set it, turning it off, and — in plain words — exactly what is
//     sent and to whom.
// ON THE PAGE (2026-12-03): one short line first — tonight's low and what the frost line says for what is out — and the four
// parts folded under it ("Frost, greenhouse, soil and the best days for jobs"), so 🌱 Growing now and ✅ Do now stay near the
// top of This week on a phone. The fold stays as she left it while the page is open (memory only).
//   · ❄️ the frost line on Home Base (GARDENFROSTNOW 2026-12-03; plan §1 "🔴 NOW on Home Base" lists "frost tonight", §4.9
//     "only when Garden or Home Base is open (no background timer)"; her "do all of them" 2026-12-03, after the hub told her
//     the forecast would then be fetched while Home Base is open): nowLine(ctx) → {n:1, text, html} or null. The SAME call as the
//     one short line on This week (frostCall: frostTonight for the crops out in the open, planted first, then picked crops that
//     could be out "if you have them out"). It answers only when a frost or freeze is forecast tonight AND a crop of theirs is
//     at risk; otherwise null — never "no frost tonight" filler. It never waits: no forecast on the device → null now, the one
//     fetch (if the hour allows) starts, and page.redraw() is called when it answers. A tap opens Garden ▸ 📅 This week.
// HOW garden.js USES IT (its GARDENWXHOOK block): FILES {wxpage:"gardenwxpage.js"} loads when This week or ⚙ My garden is
// drawn for Mom or Dad, {wx:"gardenwx.js"} only on This week once a spot is saved, and both for the NOW line only past its own
// gate (GARDENFROSTNOW in garden.js). Each draw calls
// HA_GARDEN_WXPAGE.bind(page) with {can, isMom, dry, today, place, placeNext, putPlace, redraw, go, home}; home() is true only on
// Mom's own device (never Dad's link) and is what nowLine asks; weekHTML puts
// weekHTML(ctx) above the legend, ctx = {W, GH, has, soil?, crops:[{crop, where:"open"|"gh"|"frame"|"tunnel"|"wow", planted}],
// jobs:[{id, crop, name, emoji, job:"sow"|"plantout"}], srcName?}; mineHTML puts placeHTML() under 📍 Where.
// NAMES: this file's window handlers start gdwx and its css classes gdwx- (test_window_names 5d keeps garden.js's gdn prefix
// for garden.js alone). Nothing here writes to the database itself; nothing here runs until garden.js asks.
(function () {
"use strict";

const LS_KEY = "ha_gd_wx";
const CACHE_MIN = 60;     // keep a forecast this long on the device (see the header: both services remake theirs about hourly)
const TRY_GAP_MIN = 60;   // at most one automatic try per spot per this many minutes (a failure waits for ↻ Refresh)
const STUCK_SEC = 60;     // a ↻ tap may start over a request that has hung this long (no timer: checked at the tap)
const DAYS = 7;           // forecast days asked of Open-Meteo (the Weather Service gives about 6½)
const EXAMPLE = "39.83, -98.58";   // the middle of the lower 48 states: an example spot, nobody's garden

// what the page gives this file (bind), and what the tests replace (env)
let page = null;
const env = { fetch: null, ls: null, geo: null, now: () => Date.now() };
const envFetch = () => env.fetch || (typeof fetch === "function" ? fetch : null);
function envLs() { if (env.ls) return env.ls; try { return typeof HA_LS !== "undefined" ? HA_LS : null; } catch (e) { return null; } }
function envGeo() { if (env.geo) return env.geo; try { return (typeof navigator !== "undefined" && navigator.geolocation) || null; } catch (e) { return null; } }
const call = (k, d) => { try { return page && typeof page[k] === "function" ? page[k]() : d; } catch (e) { return d; } };
const can = () => !!call("can", false);
const isMom = () => !!call("isMom", false);
const isDry = () => !!call("dry", false);
const homeOk = () => !!(page && can() && call("home", false));   // Home Base's NOW line: Mom's own device only (garden.js says)
const todayOf = () => call("today", "") || "";
function redraw() { try { if (page && typeof page.redraw === "function") page.redraw(); } catch (e) {} }

// ── the spot: two numbers, rounded to 2 decimals (about a mile) before anything else sees them ─────────────────────────
const num = x => typeof x === "number" && isFinite(x);
const r2 = x => (Math.round(x * 100) / 100) || 0;   // || 0: never "-0"
function spot(lat, lon) {
  if (!num(lat) || !num(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { lat: r2(lat), lon: r2(lon) };
}
function locOf(place) { return place && typeof place === "object" ? spot(place.lat, place.lon) : null; }
// withLoc(placeRecord, spot | null) → the new garden/place record (spot rounded; null = forget it), or null for a bad spot
function withLoc(place, s) {
  const n = Object.assign({}, place || {});
  if (s) { const t = spot(s.lat, s.lon); if (!t) return null; n.lat = t.lat; n.lon = t.lon; }
  else { delete n.lat; delete n.lon; }
  return n;
}
// parseSpot("39.83, -98.58" | "39.83 -98.58" | "39.83° N, 98.58° W") → rounded spot | null
function parseSpot(text) {
  const s = String(text == null ? "" : text).replace(/[−–—]/g, "-").replace(/[°º]/g, " ").trim();
  const m = /^(-?\d{1,2}(?:\.\d+)?)\s*([NS])?\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*([EW])?$/i.exec(s);
  if (!m) return null;
  let lat = +m[1], lon = +m[3];
  if (m[2] && /s/i.test(m[2])) lat = -Math.abs(lat); else if (m[2]) lat = Math.abs(lat);
  if (m[4] && /w/i.test(m[4])) lon = -Math.abs(lon); else if (m[4]) lon = Math.abs(lon);
  return spot(lat, lon);
}
const spotText = s => s.lat.toFixed(2) + ", " + s.lon.toFixed(2);

// ── the forecast on this device ────────────────────────────────────────────────────────────────────────────────────────
let st = { key: "", status: "idle", fc: null, at: 0, errors: [], tried: 0, seq: 0 };
const fcDay = fc => (fc && fc.days && fc.days[0] && fc.days[0].date) || "";
function readCache(key) {
  const L = envLs(); if (!L) return null;
  try { const v = JSON.parse(L.getItem(LS_KEY) || "null"); if (v && v.v === 1 && v.key === key && ((v.fc && num(v.at)) || num(v.tried))) return v; } catch (e) {}
  return null;
}
function writeCache() {
  if (isDry()) return;   // dry run: kept in memory only
  const L = envLs(); if (!L) return;
  try { L.setItem(LS_KEY, JSON.stringify({ v: 1, key: st.key, at: st.at, fc: st.fc, errors: st.errors, tried: st.tried })); } catch (e) {}   // a full device just skips it
}
function dropCache() { const L = envLs(); try { if (L) L.removeItem(LS_KEY); } catch (e) {} }
let lastW = null;   // the rules module the page last drew with (↻ Refresh has no ctx of its own)
function wxMod(ctx) { try { return (ctx && ctx.W) || lastW || (typeof window !== "undefined" && window.HA_GARDEN_WX) || null; } catch (e) { return null; } }
function sameDay() { return !!(st.fc && fcDay(st.fc) === todayOf()); }
function fresh(now) { return !!(st.fc && now >= st.at && now - st.at < CACHE_MIN * 60000 && sameDay()); }
function keyFor(s) { return s.lat + "," + s.lon; }
function useKey(key) {
  if (st.key === key) return;
  st = { key, status: "idle", fc: null, at: 0, errors: [], tried: 0, seq: st.seq + 1 };
  const c = readCache(key);
  if (c && c.fc && num(c.at)) { st.fc = c.fc; st.at = c.at; st.errors = Array.isArray(c.errors) ? c.errors : []; st.status = "ok"; }
  if (c && num(c.tried)) st.tried = c.tried;   // the last automatic try, from this page or Home Base, before the app was reopened
}
// want(force, ctx, home) → true when a request was started. Never for anyone but Mom or Dad; never without a saved spot.
// home (the NOW line on Home Base): only on Mom's own device (page.home) and never in a dry run.
function want(force, ctx, home) {
  if (!page || !can()) return false;
  if (home && (!homeOk() || isDry())) return false;
  const s = locOf(call("place", null)); if (!s) return false;
  const W = wxMod(ctx); if (!W || typeof W.fetchForecast !== "function") return false;
  const now = env.now(); useKey(keyFor(s));
  if (st.status === "loading" && !(force && now - st.tried > STUCK_SEC * 1000)) return false;
  if (!force && (fresh(now) || (st.tried && now - st.tried < TRY_GAP_MIN * 60000))) return false;
  const my = ++st.seq, key = st.key, f = envFetch();
  st.status = "loading"; st.tried = now; writeCache();   // the try is kept (not in a dry run), so the hour holds across a reopen
  // no cookies and no page address go with the request; the rounded spot is all of hers that is in it
  const opts = { openMeteo: true, browser: true, days: DAYS };
  if (f) opts.fetch = (u, o) => f(u, Object.assign({}, o || {}, { credentials: "omit", referrerPolicy: "no-referrer" }));
  let p;
  try { p = W.fetchForecast(s.lat, s.lon, opts); } catch (e) { p = null; }
  if (!p || typeof p.then !== "function") p = Promise.resolve({ ok: false, fc: null, errors: ["no answer"], asked: [] });
  p.then(r => done(my, key, r), e => done(my, key, { ok: false, fc: null, errors: [String((e && e.message) || e)], asked: [] }));
  return true;
}
function done(my, key, r) {
  if (my !== st.seq || key !== st.key) return;   // an older request, or the spot changed meanwhile
  const errs = (r && Array.isArray(r.errors)) ? r.errors.slice() : [];
  if (r && r.ok && r.fc) { st.fc = r.fc; st.at = env.now(); st.errors = errs; st.status = "ok"; writeCache(); }
  else { st.status = "fail"; st.errors = errs.length ? errs : ["no answer"]; }   // an older copy from today stays shown, marked
  redraw();
}

// ── words ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
const cap = t => { t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); };
// the rule files were written for the people checking them; a few of their phrases are rewritten for the screen (her rule:
// plain words). The meaning is unchanged; the source and sureness badges still come from the rule itself.
function plainT(t) {
  return String(t == null ? "" : t)
    .replace(/ comes from its pack entry \([^)]*\)/g, " is in the crop list")
    .replace(/research [A-Z]'s call/g, "a best guess").replace(/\(research [A-Z]: /g, "(")
    .replace(/\(snippet U-values\)/g, "(short excerpts on heat loss)").replace(/\(snippet\)/g, "(from a short excerpt)")
    .replace(/\(NWS\)/g, "(National Weather Service)").replace(/\b(\d+) h\b/g, "$1 hours");
}
const pt = t => esc(plainT(t));
function clockOf(ms) { const d = new Date(ms); let h = d.getHours(); const m = d.getMinutes(), ap = h < 12 ? "AM" : "PM"; h = h % 12 || 12; return h + ":" + (m < 10 ? "0" : "") + m + " " + ap; }
const NWS_NAME = "the National Weather Service", OM_NAME = "Open-Meteo";
function why(msg) {   // a service's failure, in plain words
  const m = String(msg || "");
  if (/no forecast for this place/.test(m)) return "has no forecast for this place (it covers the US only)";
  if (/answered nothing/.test(m)) return "didn't answer";
  if (/answered \d+/.test(m)) return "sent back an error";
  return "couldn't be reached (check the internet)";
}
function sourceWords(fc, errors) {
  const src = String((fc && fc.source) || ""), E = errors || [], out = [];
  const eN = E.find(e => /^NWS:/.test(e)), eD = E.find(e => /^NWS details:/.test(e)), eO = E.find(e => /^Open-Meteo:/.test(e));
  if (!/nws/.test(src) && /open-meteo/.test(src)) out.push("Showing " + OM_NAME + " only: " + NWS_NAME + " " + why(eN) + ".");
  if (/nws/.test(src) && eO) out.push(OM_NAME + " " + why(eO) + ", so soil warmth and past rain are missing and some lines say can't tell.");
  if (/nws/.test(src) && eD) out.push("Part of " + NWS_NAME + "'s forecast (feels-like, clouds, rain amounts) didn't come, so some lines say can't tell.");
  return out;
}
function credits(W, fc) {
  const C = (W && W.CREDIT) || {}, src = String((fc && fc.source) || ""), L = [];
  const a = c => c && c.t ? '<a href="' + esc(c.u) + '" target="_blank" rel="noopener noreferrer">' + esc(c.t) + '</a>' : "";
  if (/nws/.test(src)) L.push(a(C.nws));
  if (/open-meteo/.test(src)) L.push(a(C["open-meteo"]));
  return L.filter(Boolean).length ? '<div class="gdwx-credit">' + L.filter(Boolean).join(" · ") + '</div>' : "";
}

// ── badges: where a rule came from and how sure (the same marks as the rest of the Garden page) ─────────────────────────
const SRC_SHORT = { HOESNIP: "extension excerpts and garden.org", OSHAHI: "OSHA", WETSOIL: "Ask Extension and Purdue", MSUCLAY: "Mississippi State Extension", SNIP: "short excerpts" };
function srcName(ctx, code) {
  const look = S => S && S[code] && S[code].t ? S[code].t : "";
  let t = look((wxMod(ctx) || {}).SOURCES) || look(((ctx && ctx.GH) || {}).SOURCES);
  if (!t && ctx && typeof ctx.srcName === "function") { try { return ctx.srcName(code) || "a named source"; } catch (e) {} }
  if (!t) return "a named source";
  if (SRC_SHORT[code]) return SRC_SHORT[code];
  let n = t.split(/, | \(| — | – |: /)[0].trim();
  if (DEV.test(n)) return "a named source";
  return n.length > 44 ? n.slice(0, 42) + "…" : n;
}
// a badge's tooltip is on screen too (hover, long-press, screen readers): the rule files' source lines were written for the
// people checking them, so a line that names a research file, the plan, a § or a [I]-style mark is said plainly instead
// (the hub's rule 2026-12-03). The badge itself (✅ 📗 📐 🤔) still comes from the rule.
const DEV_A = /\.md\b|PLAN_|§|\[[IVP]\]|INFERRED|\bAPI\b|User-Agent|gardenwx|gardengh/, DEV_B = /\bresearch\b|research_|\bthe plan\b|\bpack\b|\bmy rule\b|build report/i;
const DEV = { test: t => DEV_A.test(t) || DEV_B.test(t) };
const OWN = { resE: "the app's own estimate, no outside source", resC: "the app's own estimate, no outside source",
  PLAN: "the app's own rule, no outside source", CHOICE: "the app's own choice, no outside source",
  SUN: "worked out from the date and where the garden is (sunrise and sunset)" };
function srcFull(ctx, code, sure) {
  if (OWN[code]) return OWN[code];
  const S = Object.assign({}, ((ctx && ctx.GH) || {}).SOURCES || {}, (wxMod(ctx) || {}).SOURCES || {});
  let t = S[code] ? plainT(S[code].t) : "";
  if (t && DEV.test(t)) t = t.replace(/\s*\([^)]*\)/g, "").trim();   // the working notes in brackets go first
  if (!t || DEV.test(t)) t = sure === "calc" ? "worked out by the app" : sure === "guess" ? "the app's own estimate, no outside source" : "";
  return t;
}
function badge(ctx, sure, src) {
  const tt = t => t ? ' title="' + esc(t) + '"' : "";
  if (sure === "ncs") return '<span class="gdwx-b ncs"' + tt(srcFull(ctx, src, sure)) + '>✅ NC State</span>';
  if (sure === "read") return '<span class="gdwx-b read"' + tt(srcFull(ctx, src, sure)) + '>📗 ' + esc(srcName(ctx, src)) + '</span>';
  if (sure === "quoted") return '<span class="gdwx-b read"' + tt("quoted from a short excerpt" + (srcFull(ctx, src, sure) ? ": " + srcFull(ctx, src, sure) : "")) + '>📗 ' + esc(srcName(ctx, src)) + ' (quoted)</span>';
  if (sure === "calc") return '<span class="gdwx-b calc"' + tt(srcFull(ctx, src, sure)) + '>📐 worked out</span>';
  if (sure === "guess") return '<span class="gdwx-b guess"' + tt(srcFull(ctx, src, sure)) + '>🤔 best guess</span>';
  return "";
}
const ruleOf = (W, id) => ((W && W.RULES) || []).find(r => r.id === id) || null;
function ruleLine(ctx, W, id) { const r = ruleOf(W, id); return r ? '<div class="gdwx-rule">' + pt(cap(r.t)) + ' ' + badge(ctx, r.sure, r.src) + '</div>' : ""; }

// ── ❄️ frost tonight ───────────────────────────────────────────────────────────────────────────────────────────────────
const nameOf = c => (c && (c.name || c.id) ? String(c.name || c.id).toLowerCase() : "this crop");
function frostHTML(ctx, W, GH, fc) {
  const all = (ctx.crops || []).filter(c => c && c.crop), open = all.filter(c => (c.where || "open") === "open");
  let n = null;
  try { n = (W.frostTonight(fc, open.map(c => ({ crop: c.crop, gh: false })), ctx.has || {}, { gh: GH, nights: 1 }) || [])[0] || null; } catch (e) { n = null; }
  let h = '<div class="gdwx-sec"><div class="gdwx-h">❄️ Frost tonight</div>';
  if (!n || !num(n.lowF)) return h + '<div class="gdwx-cant">Can\'t tell: the forecast has no low for tonight.</div></div>';
  h += '<div class="gdwx-big">Low ' + esc(n.lowF) + '°F tonight</div>';
  if (n.rangeF) h += '<div class="gdwx-sub">' + (n.clearCalm ? "Clear and still, so it may reach " : "Sky or wind not known: if it is clear and still, it may reach ") + esc(n.rangeF[0] + "–" + n.rangeF[1]) + '°F. ' + badge(ctx, (ruleOf(W, "frost-clear") || {}).sure || "guess", (ruleOf(W, "frost-clear") || {}).src) + '</div>';
  if (!open.length) return h + '<div class="gdwx-sub">' + (all.length || ctx.held ? "Nothing is marked as planted out in the open garden." +
    (ctx.held ? " Picked crops are named here only while it's their time to be outside, and none of yours is now." : "") : "No crops picked or growing yet.") + '</div></div>';
  const rows = (n.crops || []).map((r, i) => Object.assign({}, r, { planted: !!(open[i] && open[i].planted) }));
  const P = rows.filter(r => r.planted), U = rows.filter(r => !r.planted);
  const li = r => '<div class="gdwx-row ' + esc(r.say === "can't tell" ? "cant" : r.say) + '">' + pt(cap(r.why)) + ' ' + badge(ctx, r.sure, r.src) + '</div>';
  const cover = P.filter(r => r.say === "cover"), watch = P.filter(r => r.say === "watch"), fine = P.filter(r => r.say === "ok"), cant = P.filter(r => r.say !== "cover" && r.say !== "watch" && r.say !== "ok");
  if (cover.length) h += '<div class="gdwx-lbl">🧺 Cover tonight</div>' + cover.map(li).join("");
  if (watch.length) h += '<div class="gdwx-lbl">👀 Cover to be safe</div>' + watch.map(li).join("");
  if (fine.length) h += '<div class="gdwx-row ok">Fine tonight: ' + esc(names(fine)) + '</div>';
  if (cant.length) h += '<div class="gdwx-lbl">❔ Can\'t tell</div>' + cant.map(li).join("");
  const uc = U.filter(r => r.say === "cover" || r.say === "watch"), ucant = U.filter(r => r.say !== "cover" && r.say !== "watch" && r.say !== "ok");
  if (uc.length) h += '<div class="gdwx-row if">If you have them out: cover ' + esc(names(uc)) + '. ' +
    uniq(uc.map(r => r.rule)).map(id => badge(ctx, (ruleOf(W, id) || {}).sure, (ruleOf(W, id) || {}).src)).join(" ") + '</div>';
  if (ucant.length) h += '<div class="gdwx-row cant">If you have them out: can\'t tell for ' + esc(names(ucant)) + ' (the crop list has no frost class for ' + (ucant.length === 1 ? "it" : "them") + ').</div>';
  if (!cover.length && !watch.length && !uc.length && !cant.length && !ucant.length) h += '<div class="gdwx-sub">No frost worry tonight for your crops.</div>';
  if (U.length) h += '<div class="gdwx-dim">"If you have them out" = picked crops you haven\'t marked ✓ Planted.</div>';
  return h + '</div>';
}
// crop names hold commas of their own ("Lettuce, leaf"), so a list of them is joined with " · "
function names(L) { return L.map(r => nameOf(r)).join(" · "); }
function uniq(a) { const s = {}; return a.filter(x => x && !s[x] && (s[x] = 1)); }

// ── 🏠 inside the greenhouse, cold frame, low tunnel (and Wall-o-Water) tonight ────────────────────────────────────────
const PLACE_WORDS = { gh: ["🏠", "In the greenhouse"], frame: ["🧊", "In the cold frame"], tunnel: ["⛺", "Under the row cover or low tunnel"] };
function insideHTML(ctx, W, GH, fc) {
  const h0 = ctx.has || {}, crops = (ctx.crops || []).filter(c => c && c.crop);
  const places = [];
  if (h0.gh && h0.gh !== "none") places.push("gh");
  if (h0.frame) places.push("frame");
  if (h0.tunnel) places.push("tunnel");
  const wow = crops.filter(c => c.where === "wow");
  if (!places.length && !wow.length) return '<div class="gdwx-sec"><div class="gdwx-h">🏠 Inside tonight</div><div class="gdwx-sub">Tick a greenhouse, cold frame or row cover under ⚙ My garden ▸ What you have to see tonight\'s low inside it.</div></div>';
  let h = '<div class="gdwx-sec"><div class="gdwx-h">🏠 Inside tonight</div>';
  let nl = null;
  try { nl = W._internal && W._internal.nightLow ? W._internal.nightLow(fc, fcDay(fc)) : null; } catch (e) { nl = null; }
  if (!nl || !num(nl.f)) return h + '<div class="gdwx-cant">Can\'t tell: the forecast has no low for tonight.</div></div>';
  // the same sky reading frostTonight uses: clear and still = the colder case; unknown sky is taken as that colder case too
  const sky = nl.clear === true && nl.calm === true ? "clear" : num(nl.cloudPct) && nl.cloudPct >= 70 ? "cloudy" : num(nl.windMph) && nl.windMph >= 10 ? "windy" : undefined;
  places.forEach(pl => {
    let ins = null; try { ins = GH && GH.insideLow ? GH.insideLow(nl.f, h0, sky, pl) : null; } catch (e) { ins = null; }
    const [em, words] = PLACE_WORDS[pl];
    if (!ins) { h += '<div class="gdwx-row cant">' + em + ' ' + esc(words) + ': can\'t tell (the greenhouse rules aren\'t loaded).</div>'; return; }
    h += '<div class="gdwx-place"><div><b>' + em + ' ' + esc(words) + ': about ' + esc(ins.f) + '°F</b> <span class="gdwx-dim">(outside ' + esc(nl.f) + '°F)</span> ' + badge(ctx, ins.sure, "resC") + '</div>';
    h += '<details class="gdwx-why"><summary>How this is worked out</summary>' + (ins.parts || []).map(p => '<div class="gdwx-rule">' + pt(cap(p.t)) +
      (p.src === "forecast" ? ": " + esc(p.f) + "°F" : num(p.f) && p.f ? " (" + (p.f > 0 ? "+" : "") + esc(p.f) + "°F)" : "") + ' ' + badge(ctx, p.sure, p.src) + '</div>').join("") + '</details>';
    const mine = crops.filter(c => c.where === pl);
    mine.forEach(c => {
      let ok = null; try { ok = GH.okTonight(c.crop, ins.f, { young: !!c.young }); } catch (e) { ok = null; }
      if (!ok) { h += '<div class="gdwx-row cant">' + esc(cap(nameOf(c.crop))) + ': can\'t tell.</div>'; return; }
      const say = ok.say === "no" ? "cover" : ok.say === "risk" ? "watch" : "ok", lead = ok.say === "no" ? "Bring in or cover " : ok.say === "risk" ? "Watch " : "Fine: ";
      h += '<div class="gdwx-row ' + say + '">' + esc(lead + nameOf(c.crop)) + ' — ' + pt(ok.why) + ' ' + badge(ctx, ok.sure, ok.src) + '</div>';
    });
    if (!mine.length) h += '<div class="gdwx-dim">Nothing marked as planted in here.</div>';
    h += '</div>';
  });
  if (wow.length) {
    const p = (GH && GH.PROTECT && GH.PROTECT.wow) || null;
    if (!p || !num(p.toF)) h += '<div class="gdwx-row cant">💧 Wall-o-Water: can\'t tell.</div>';
    else h += '<div class="gdwx-place"><b>💧 Wall-o-Water</b> ' + wow.map(c => '<div class="gdwx-row ' + (nl.f > p.toF ? "ok" : "cover") + '">' + esc(cap(nameOf(c.crop))) + ': ' +
      esc(nl.f > p.toF ? "fine — a filled Wall-o-Water protects down to about " + p.toF + "°F" : "tonight's " + nl.f + "°F is below the " + p.toF + "°F a Wall-o-Water protects to: add a cover") + ' ' + badge(ctx, p.sure, p.src) + '</div>').join("") + '</div>';
  }
  return h + '</div>';
}

// ── 🌡 soil warm enough to sow ─────────────────────────────────────────────────────────────────────────────────────────
function soilHTML(ctx, W, fc) {
  const today = fcDay(fc), S = Array.isArray(fc.soil) ? fc.soil : [], now = S.find(x => x.date === today);
  const sows = []; const seen = {};
  (ctx.jobs || []).forEach(j => { if (j && j.job === "sow" && j.crop && !seen[j.id || j.crop.id]) { seen[j.id || j.crop.id] = 1; sows.push(j); } });
  let h = '<div class="gdwx-sec"><div class="gdwx-h">🌡 Soil warm enough to sow?</div><div class="gdwx-dim">4 in deep · a computer model\'s estimate from ' + OM_NAME + ', not a measurement</div>';
  if (!S.length) return h + '<div class="gdwx-cant">Can\'t tell: this forecast has no soil temperature (only ' + OM_NAME + ' gives one).</div></div>';
  if (!now || !num(now.f4in)) return h + '<div class="gdwx-cant">Can\'t tell: no soil temperature for today.</div></div>';
  h += '<div class="gdwx-big">About ' + esc(Math.round(now.f4in)) + '°F today' + (num(now.minF) && num(now.maxF) ? ' <span class="gdwx-dim">(' + esc(Math.round(now.minF)) + '–' + esc(Math.round(now.maxF)) + '°F through the day)</span>' : "") + '</div>';
  if (!sows.length) return h + '<div class="gdwx-sub">Nothing to sow in the ground this week.</div></div>';
  sows.forEach(j => {
    let r = null; try { r = W.soilOk(j.crop, now.f4in); } catch (e) { r = null; }
    if (!r) return;
    let later = "";
    if (r.say === "no") {
      const d = S.find(x => x.date > today && num(x.f4in) && (() => { try { const k = W.soilOk(j.crop, x.f4in).say; return k === "good" || k === "ok"; } catch (e) { return false; } })());
      later = d ? " · warm enough from about " + dayName(W, fc, d.date) : " · not warm enough in this forecast";
    }
    const say = r.say === "can't tell" ? "cant" : r.say === "no" ? "cover" : r.say;
    h += '<div class="gdwx-row ' + say + '">' + (j.emoji ? esc(j.emoji) + ' ' : '') + pt(cap(r.why) + later) + ' ' + badge(ctx, r.sure, r.src) + '</div>';
  });
  return h + '</div>';
}
function dayName(W, fc, date) { try { return W._internal.dayWord(fc, date); } catch (e) { return date; } }

// ── 🗓 best days for the jobs that matter this week ────────────────────────────────────────────────────────────────────
const JOB = { sow: ["🌱", "Sow"], plantout: ["🪴", "Plant out"], pull: ["🧤", "Pull weeds"], hoe: ["⛏️", "Hoe weeds"] };
const MARK = { good: ["✓", "good"], ok: ["~", "okay"], no: ["✗", "not a good day"], "can't tell": ["?", "can't tell"], past: ["–", "already over"] };
function jobLine(ctx, W, fc, job, title, opts) {
  let r = null; try { r = W.bestDays(fc, job, opts || {}); } catch (e) { r = null; }
  if (!r || !r.days || !r.days.length) return '<div class="gdwx-job"><b>' + esc(title) + '</b><div class="gdwx-cant">Can\'t tell: no forecast days.</div></div>';
  // CHOICE (this file): bestDays does not know the time of day, so today's part that is already over is left out — its morning
  // (6–10 am) after 10 am, the whole day after 9 pm — by this device's clock.
  const hr = new Date(env.now()).getHours(), t0 = fcDay(fc);
  const D = r.days.map(d => {
    if (d.date !== t0) return d;
    const gone = Object.assign({}, d, { say: "past", best: null, why: [], unknown: [] });
    if (hr >= 21) return gone;
    if (hr >= 10 && d.best === "morning") { const ev = d.windows && d.windows.evening; return ev ? Object.assign({}, d, { say: ev.say, best: ev.say === "no" || ev.say === "can't tell" ? null : "evening", why: ev.why || [] }) : gone; }
    return d;
  }), DD = D.filter(d => d.say !== "past");
  if (!DD.length) return '<div class="gdwx-job"><b>' + esc(title) + '</b><div class="gdwx-cant">Can\'t tell: the forecast has no days left.</div></div>';
  const g = DD.filter(d => d.say === "good"), o = DD.filter(d => d.say === "ok"), all = DD.every(d => d.say === "can't tell");
  const when = d => d.dayWord === "today" && d.best ? (d.best === "morning" ? "this morning" : "this evening") : cap(d.dayWord) + (d.best ? " " + (d.best === "morning" ? "morning" : "early evening") : "");
  let best, show;
  if (g.length) { show = g[0]; best = "Best: " + cap(when(g[0])) + (g.length > 1 ? " · also " + g.slice(1, 3).map(d => d.dayWord).join(", ") : ""); }
  else if (o.length) { show = o[0]; best = "Okay: " + cap(when(o[0])) + " (no ideal day)"; }
  else if (all) { show = DD[0]; best = "Can't tell this week"; }
  else { show = DD.find(d => d.say === "no") || DD[0]; best = "No good day in the forecast"; }
  const reasons = (show.why || []).slice(0, 3);
  let h = '<div class="gdwx-job"><div class="gdwx-jt"><b>' + esc(title) + '</b> <span class="gdwx-best ' + esc(g.length ? "good" : o.length ? "ok" : all ? "cant" : "no") + '">' + esc(best) + '</span></div>';
  h += '<div class="gdwx-days">' + D.map(d => { const m = MARK[d.say] || MARK["can't tell"];
    return '<span class="gdwx-day ' + (d.say === "can't tell" ? "cant" : d.say === "past" ? "past" : esc(d.say)) + '" title="' + esc(cap(d.dayWord) + ": " + m[1]) + '">' + esc(d.dayWord === "today" ? "Today" : String(d.day || "").slice(0, 3)) + ' ' + m[0] + '</span>'; }).join("") + '</div>';
  if (reasons.length) h += '<div class="gdwx-sub">' + pt(cap(reasons.join("; "))) + '</div>';
  h += '<details class="gdwx-why"><summary>Why, and how sure</summary>';
  if ((show.unknown || []).length) h += '<div class="gdwx-rule">Can\'t tell: ' + pt(uniq(show.unknown).join("; ")) + '</div>';
  h += uniq(show.rules || []).map(id => ruleLine(ctx, W, id)).join("");
  h += (r.notes || []).map(t => '<div class="gdwx-rule gdwx-dim">' + pt(t) + '</div>').join("");
  return h + '</details></div>';
}
function jobsHTML(ctx, W, fc) {
  const today = fcDay(fc);
  let h = '<div class="gdwx-sec"><div class="gdwx-h">🗓 Best days for garden jobs</div>';
  // rain in the next 2 days, from this hour on (this device's clock)
  let rs = null; try { rs = W.rainSoon(fc, 48, today + "T" + String(new Date(env.now()).getHours()).padStart(2, "0") + ":00"); } catch (e) { rs = null; }
  if (!rs || !rs.covered) h += '<div class="gdwx-row cant">Rain in the next 2 days: can\'t tell.</div>';
  else h += '<div class="gdwx-row">🌧 Rain in the next 2 days: ' + esc(num(rs.in) ? (rs.in > 0 ? "about " + rs.in + " in" : "none expected") : "how much can't tell") +
    esc(num(rs.maxProb) ? " (chance up to " + rs.maxProb + "%)" : " (chance not known)") + (rs.short ? ' <span class="gdwx-dim">— the forecast ends sooner</span>' : '') + '</div>';
  let wk = null; try { wk = W.workable(fc, ctx.soil, today); } catch (e) { wk = null; }
  if (wk) h += '<div class="gdwx-row ' + (wk.say === "can't tell" ? "cant" : esc(wk.say === "no" ? "cover" : wk.say)) + '">🪏 Digging or walking on beds today: ' + esc(wk.say === "can't tell" ? "can't tell — " : wk.say === "no" ? "not yet — " : "") + pt(wk.why) + ' ' +
    uniq(wk.rules || []).map(id => badge(ctx, (ruleOf(W, id) || {}).sure, (ruleOf(W, id) || {}).src)).join(" ") + '</div>';
  const seen = {}, L = [];
  (ctx.jobs || []).forEach(j => { if (!j || !j.crop || !JOB[j.job]) return; const k = j.job + "|" + (j.id || j.crop.id); if (seen[k]) return; seen[k] = 1; L.push(j); });
  const one = j => jobLine(ctx, W, fc, j.job, JOB[j.job][0] + " " + JOB[j.job][1] + " " + nameOf({ name: j.name || j.crop.name }), { crop: j.crop, soil: ctx.soil });
  L.slice(0, 6).forEach(j => { h += one(j); });
  if (L.length > 6) h += '<details class="gdwx-more"><summary>' + (L.length - 6) + ' more to sow or plant</summary>' + L.slice(6).map(one).join("") + '</details>';
  h += jobLine(ctx, W, fc, "pull", JOB.pull[0] + " " + JOB.pull[1], { soil: ctx.soil });
  h += jobLine(ctx, W, fc, "hoe", JOB.hoe[0] + " " + JOB.hoe[1], { soil: ctx.soil });
  h += '<div class="gdwx-dim">✓ good · ~ okay · ✗ not a good day · ? can\'t tell · – already over. Tap "Why, and how sure" under a job for its reasons and sources.</div>';
  return h + '</div>';
}

// ── 📅 This week: the weather box ──────────────────────────────────────────────────────────────────────────────────────
function weekHTML(ctx) {
  ctx = ctx || {};
  if (!page || !can()) return "";
  const s = locOf(call("place", null)), W = wxMod(ctx), GH = ctx.GH || (typeof window !== "undefined" ? window.HA_GARDEN_GH : null);
  if (!s) return '<div class="gdwx-box off"><b>🌦 Weather is off.</b> ' + (isMom()
    ? 'Save where your garden is under ⚙ My garden, and this page shows frost tonight, good days for garden jobs and how warm the soil is.'
    : 'Mom can turn it on under ⚙ My garden.') + ' <button class="gdwx-btn sm" onclick="gdwxMine()">⚙ My garden</button></div>';
  if (!W) return '<div class="gdwx-box"><b>🌦 Garden weather</b><div class="gdwx-sub">Loading…</div></div>';
  lastW = W; want(false, ctx);
  const busy = st.status === "loading" && env.now() - st.tried <= STUCK_SEC * 1000;
  const usable = sameDay() ? st.fc : null;
  let top = '<div class="gdwx-top"><b>🌦 Garden weather</b><span class="gdwx-at">' +
    esc(st.status === "loading" ? (usable ? "Updating…" : "Getting the forecast…") : usable ? "Forecast from " + clockOf(st.at) : "") + '</span>' +
    (busy ? '' : '<button class="gdwx-btn sm" onclick="gdwxRefresh()">↻ Refresh</button>') + '</div>';
  let h = '<div class="gdwx-box">' + top;
  if (st.status === "fail") h += '<div class="gdwx-warn">' + esc(usable ? "Couldn't get a newer forecast, so this is the one from " + clockOf(st.at) + "." : "Couldn't get the forecast.") + ' ' +
    esc(failWords(st.errors)) + '</div>';
  if (!usable) return h + (st.status === "loading" ? "" : '<div class="gdwx-sub">Tap ↻ Refresh to try again.</div>') + '</div>';
  // a phone shows one short line (tonight's low and the frost call); the four parts fold under it, so 🌱 Growing now and
  // ✅ Do now stay near the top of This week (the hub's pick 2026-12-03). The fold stays as she left it while the page is open.
  let sh = ""; try { sh = stripHTML(ctx, W, GH, usable); } catch (e) { sh = '<div class="gdwx-strip cant">Can\'t tell: tonight\'s frost couldn\'t be worked out.</div>'; }
  h += sh + '<details class="gdwx-fold"' + (foldOpen ? " open" : "") + ' ontoggle="gdwxFold(this.open)"><summary>Frost, greenhouse, soil and the best days for jobs</summary>';
  sourceWords(usable, st.errors).forEach(t => { h += '<div class="gdwx-warn">' + esc(t) + '</div>'; });
  const parts = [() => frostHTML(ctx, W, GH, usable), () => insideHTML(ctx, W, GH, usable), () => soilHTML(ctx, W, usable), () => jobsHTML(ctx, W, usable)];
  parts.forEach(f => { try { h += f(); } catch (e) { h += '<div class="gdwx-cant">Can\'t tell: part of the weather couldn\'t be worked out.</div>'; } });
  return h + '</details>' + credits(W, usable) + '</div>';
}
// the one call both lines make (the strip on This week and the frost line on Home Base, GARDENFROSTNOW): frostTonight for the
// crops out in the open; planted ones said firmly, picked ones not marked planted only "if you have them out"
function frostCall(ctx, W, GH, fc) {
  const open = ((ctx && ctx.crops) || []).filter(c => c && c.crop && (c.where || "open") === "open");
  let n = null;
  try { n = (W.frostTonight(fc, open.map(c => ({ crop: c.crop, gh: false })), (ctx && ctx.has) || {}, { gh: GH, nights: 1 }) || [])[0] || null; } catch (e) { n = null; }
  if (!n || !num(n.lowF)) return { n: null, open, rows: [], cover: [], watch: [], ifOut: [] };
  const rows = (n.crops || []).map((r, i) => ({ say: r.say, name: r.name, id: r.id, rule: r.rule, planted: !!(open[i] && open[i].planted) }));
  return { n, open, rows, cover: rows.filter(r => r.planted && r.say === "cover"), watch: rows.filter(r => r.planted && r.say === "watch"),
    ifOut: rows.filter(r => !r.planted && (r.say === "cover" || r.say === "watch")) };
}
// the one line above the fold: tonight's low and what the frost line says for what is out in the open
let foldOpen = false;
function stripHTML(ctx, W, GH, fc) {
  const f = frostCall(ctx, W, GH, fc), n = f.n;
  if (!n) return '<div class="gdwx-strip cant">❄️ Tonight: can\'t tell (the forecast has no low for tonight).</div>';
  const rows = f.rows, cover = f.cover, watch = f.watch, ifOut = f.ifOut;
  const low = "Low " + n.lowF + "°F tonight";
  if (cover.length) return '<div class="gdwx-strip cover">❄️ ' + esc(low + " — cover " + names(cover)) + '</div>';
  if (watch.length) return '<div class="gdwx-strip watch">❄️ ' + esc(low + " — cover " + names(watch) + " to be safe") + '</div>';
  if (ifOut.length) return '<div class="gdwx-strip watch">❄️ ' + esc(low + " — cover " + names(ifOut) + " if you have them out") + '</div>';
  // nothing of hers to name: the low and the frost call alone (32°F a freeze, 36°F a light frost — the same lines the frost
  // dates on ⚙ My garden use, NOAA's)
  const pl = rows.filter(r => r.planted), fine = pl.length && pl.every(r => r.say === "ok") ? "; what is planted out is fine" : "";
  if (n.lowF <= 32) return '<div class="gdwx-strip watch">❄️ ' + esc(low + " — a freeze" + fine) + '</div>';
  if (n.lowF <= 36) return '<div class="gdwx-strip watch">❄️ ' + esc(low + " — frost is possible" + fine) + '</div>';
  if (n.rangeF && n.rangeF[0] <= 36) return '<div class="gdwx-strip watch">❄️ ' + esc(low + " — frost is possible if the night is clear and still" + fine) + '</div>';
  return '<div class="gdwx-strip">🌙 ' + esc(low + " — no frost expected") + '</div>';
}
function gdwxFold(o) { foldOpen = !!o; }
function failWords(errors) {
  const E = errors || [], eN = E.find(e => /^NWS:/.test(e)), eO = E.find(e => /^Open-Meteo:/.test(e));
  const L = [];
  if (eN) L.push("The National Weather Service " + why(eN) + ".");
  if (eO) L.push("Open-Meteo " + why(eO) + ".");
  if (!L.length) L.push("No answer came (check the internet).");
  return L.join(" ");
}

// ── ❄️ the frost line on Home Base's 🔴 NOW (GARDENFROSTNOW 2026-12-03) ────────────────────────────────────────────────────
// nowLine(ctx) → {n:1, text, html} | null. ctx is the same as weekHTML's (garden.js's wxCtx: the crops out now, by where they
// are, and picked crops only while they could really be outside). The call is frostCall's — the same as the short line on
// This week, in the same order: planted crops to cover, else planted crops to cover to be safe, else picked crops "if you have
// them out". Null — no line at all — when: not Mom's own device; no spot saved; nothing out in the open that has a frost class
// (then nothing is read from the device or asked of the internet); no forecast for today on this device yet (the one fetch may
// start, under the shared hourly limit, and page.redraw() is called when it answers); no low for tonight; or no crop of theirs
// at risk tonight. A dry run reads the device copy but never asks the internet. nowLine(ctx, {ask:false}) never asks either: it
// is for garden.js's "did the NOW line change?" check, which runs on any garden change, also after Mom has left Home Base.
const NOW_MAX = 3;   // names on the line; the rest are "and N more" (the fold on This week lists them all)
function frostKnown(W, crop) { try { return !!W._internal.frostClass(crop).cls; } catch (e) { return true; } }   // unknown → ask (the rule decides)
function nowLine(ctx, o) {
  ctx = ctx || {};
  if (!homeOk()) return null;
  const s = locOf(call("place", null)); if (!s) return null;
  const W = wxMod(ctx); if (!W || typeof W.frostTonight !== "function") return null;
  if (!(ctx.crops || []).some(c => c && c.crop && (c.where || "open") === "open" && frostKnown(W, c.crop))) return null;
  lastW = W; useKey(keyFor(s));
  if (!(o && o.ask === false)) want(false, ctx, true);   // never waits: the line comes on the next draw after the answer
  const fc = sameDay() ? st.fc : null; if (!fc) return null;
  try { return nowWords(ctx, W, ctx.GH || (typeof window !== "undefined" ? window.HA_GARDEN_GH : null), fc); } catch (e) { return null; }
}
function nowWords(ctx, W, GH, fc) {
  const f = frostCall(ctx, W, GH, fc), n = f.n;
  if (!n) return null;
  const kind = f.cover.length ? "cover" : f.watch.length ? "watch" : f.ifOut.length ? "if" : "";
  if (!kind) return null;   // a frost with nothing of theirs at risk, or no frost: no line
  const L = kind === "cover" ? f.cover : kind === "watch" ? f.watch : f.ifOut;
  // 32°F a freeze, 36°F a frost: the same lines as the short line on This week (NOAA's, as the frost dates on ⚙ My garden use)
  const head = n.lowF <= 32 ? "Freeze tonight" : n.lowF <= 36 ? "Frost tonight" : "Frost possible tonight";
  const byRange = L.every(r => r.say === "watch") && n.rangeF;   // the clear, still night is the reason: say so, with its rule
  const range = byRange ? (n.clearCalm ? ", clear and still, so it may reach " : ", and if the night is clear and still it may reach ") + n.rangeF[0] + "–" + n.rangeF[1] + "°F" : "";
  const nm = names(L.slice(0, NOW_MAX)) + (L.length > NOW_MAX ? " and " + (L.length - NOW_MAX) + " more" : "");
  const act = kind === "cover" ? "cover " + nm : kind === "watch" ? "cover " + nm + " to be safe" : "cover " + nm + " if you have them out";
  const text = "❄️ " + head + ", low about " + n.lowF + "°F" + range + " — " + act;
  const ids = uniq(L.map(r => r.rule)).concat(byRange ? ["frost-clear"] : []);
  const marks = uniq(ids).map(id => { const r = ruleOf(W, id); return r ? badge(ctx, r.sure, r.src) : ""; }).filter(Boolean).join(" ");
  const html = '<button onclick="gdwxNowGo()" style="display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 10px;background:#eff6ff;border:none;border-left:3px solid #1d4ed8;border-radius:8px;margin-bottom:6px;cursor:pointer;font-family:inherit;color:inherit">' +
    '<span style="flex:1;font-size:13px;font-weight:700">' + esc(text) + (marks ? ' ' + marks : '') + '</span><span style="font-size:11px;font-weight:800;color:#1d4ed8;white-space:nowrap">This week ›</span></button>';
  return { n: 1, text, html };
}
// the line's tap: Garden ▸ 📅 This week (the same way Budget ▸ Overview's card opens 💰 Money: the tab is remembered on the
// device, the Garden page is opened, then the page is told which tab — only once it is open, so Home Base is never drawn over)
function gdwxNowGo() {
  if (!page || !can()) return;
  const L = envLs(); try { if (L) L.setItem("ha_gd_sec", "week"); } catch (e) {}
  let went = false; try { if (typeof mpGoto === "function") { mpGoto("garden"); went = true; } } catch (e) {}
  if (went) { try { if (typeof page.go === "function") page.go("week"); } catch (e) {} }
}

// ── ⚙ My garden: where the garden is ───────────────────────────────────────────────────────────────────────────────────
let ui = { found: null, finding: false, msg: "", change: false, ask: false };
function sentWords(s) {
  return "What leaves this device: only the garden's spot, rounded to about a mile (two numbers, like " + (s ? spotText(s) : EXAMPLE) + "). " +
    "It goes to the National Weather Service (weather.gov) and to Open-Meteo (open-meteo.com) to get the forecast, and only while the Garden page or Home Base is open on Mom's device, or the Garden page on Dad's. " +
    "No names, no address, nothing else. Like any website, they can also see the internet connection the request comes from and which website is asking. " +
    "Kids' devices never ask. The forecast stays on this device for an hour and is not saved with your garden.";
}
function placeHTML() {
  if (!page || !can()) return "";
  const s = locOf(call("place", null)), mom = isMom();
  let h = '<div class="gdwx-loc"><div class="gdwx-h">🌦 Weather for your garden</div>';
  if (s) {
    h += '<div>📍 Garden spot: <b>' + esc(spotText(s)) + '</b> <span class="gdwx-dim">(rounded to about a mile)</span></div>';
    if (mom && ui.ask) h += '<div class="gdwx-ask">Turn the weather off and forget this spot? <button class="gdwx-btn sm main" onclick="gdwxClearYes()">Yes, turn it off</button> <button class="gdwx-btn sm" onclick="gdwxClearNo()">Keep it</button></div>';
    else if (mom && !ui.change) h += '<div class="gdwx-btns"><button class="gdwx-btn sm" onclick="gdwxChange()">Change the spot</button> <button class="gdwx-btn sm" onclick="gdwxClearAsk()">✕ Turn weather off</button></div>';
  } else h += '<div>Weather is off. ' + (mom ? 'To turn it on, save where your garden is.' : 'Mom can turn it on here.') + '</div>';
  if (mom && (!s || ui.change)) {
    h += '<div class="gdwx-form">';
    if (ui.finding) h += '<div class="gdwx-sub">Asking this device where it is…</div>';
    else if (ui.found) h += '<div>This device is at about <b>' + esc(spotText(ui.found)) + '</b>. <button class="gdwx-btn sm main" onclick="gdwxHereSave()">Save this spot</button> <button class="gdwx-btn sm" onclick="gdwxHereNo()">Cancel</button></div>';
    else h += '<button class="gdwx-btn main" onclick="gdwxHere()">📍 Use this device\'s location</button><div class="gdwx-dim">Best when you are standing in or near the garden. Your browser will ask first.</div>';
    h += '<div class="gdwx-type"><label for="gdwx-spot">Or type it:</label> <input class="gdwx-in" id="gdwx-spot" inputmode="decimal" autocomplete="off" placeholder="' + EXAMPLE + '"> ' +
      '<button class="gdwx-btn sm main" onclick="gdwxType(document.getElementById(\'gdwx-spot\').value)">Save</button>' + (s ? ' <button class="gdwx-btn sm" onclick="gdwxChangeNo()">Cancel</button>' : '') + '</div>';
    h += '<div class="gdwx-dim">On a phone map, press and hold your garden: the map shows two numbers like ' + EXAMPLE + '. In the US the second number starts with a minus.</div>';
    h += '</div>';
  }
  if (ui.msg) h += '<div class="gdwx-warn">' + esc(ui.msg) + '</div>';
  return h + '<div class="gdwx-sent">' + esc(sentWords(s)) + '</div></div>';
}
function geoErr(err) {
  const c = err && err.code;
  if (c === 1) return "This device said no to sharing its location. You can allow it in the browser's settings, or type the spot.";
  if (c === 3) return "Finding the spot took too long. Try again, or type the spot.";
  return "This device couldn't work out where it is. Type the spot instead.";
}
function save(s) {
  if (!isMom() || !page) return false;
  const n = withLoc(call("placeNext", null) || call("place", null) || {}, s);
  if (!n) { ui.msg = "That spot isn't on the map. Type two numbers, like " + EXAMPLE + "."; redraw(); return false; }
  let ok = false; try { ok = !!page.putPlace(n); } catch (e) { ok = false; }
  if (!ok) { ui.msg = "Couldn't save the spot."; redraw(); return false; }
  const was = st.key; ui = { found: null, finding: false, msg: "", change: false, ask: false };
  if (!s || keyFor(locOf(n) || { lat: "", lon: "" }) !== was) { dropCache(); st = { key: "", status: "idle", fc: null, at: 0, errors: [], tried: 0, seq: st.seq + 1 }; }
  redraw(); return true;
}
// window handlers (onclick), Mom-only where they change the place record
function gdwxHere() {
  if (!isMom()) return;
  const g = envGeo();
  ui.found = null; ui.msg = "";
  if (!g || typeof g.getCurrentPosition !== "function") { ui.msg = "This device can't share its location. Type the spot instead."; redraw(); return; }
  ui.finding = true; redraw();
  try {
    g.getCurrentPosition(pos => {
      ui.finding = false;
      const c = pos && pos.coords, s = c ? spot(c.latitude, c.longitude) : null;   // rounded at once; the exact numbers go nowhere
      if (s) ui.found = s; else ui.msg = "This device didn't give a usable spot. Type it instead.";
      redraw();
    }, err => { ui.finding = false; ui.msg = geoErr(err); redraw(); }, { enableHighAccuracy: false, timeout: 20000, maximumAge: 300000 });
  } catch (e) { ui.finding = false; ui.msg = geoErr(null); redraw(); }
}
function gdwxHereSave() { if (isMom() && ui.found) save(ui.found); }
function gdwxHereNo() { ui.found = null; ui.msg = ""; redraw(); }
function gdwxType(text) {
  if (!isMom()) return;
  const s = parseSpot(text);
  if (!s) { ui.msg = "Type two numbers, like " + EXAMPLE + " (the first is north, the second is east or, with a minus, west)."; redraw(); return; }
  save(s);
}
function gdwxChange() { if (!isMom()) return; ui.change = true; ui.ask = false; ui.msg = ""; redraw(); }
function gdwxChangeNo() { ui.change = false; ui.found = null; ui.msg = ""; redraw(); }
function gdwxClearAsk() { if (!isMom()) return; ui.ask = true; ui.change = false; redraw(); }
function gdwxClearNo() { ui.ask = false; redraw(); }
function gdwxClearYes() { if (!isMom()) return; ui.ask = false; save(null); }
function gdwxRefresh() { want(true); redraw(); }
function gdwxMine() { try { if (page && typeof page.go === "function") page.go("mine"); } catch (e) {} }

// ── style (its own prefix) and the door garden.js uses ────────────────────────────────────────────────────────────────
const CSS = `
.gdwx-box{background:#f0f9ff;border:1.5px solid #bae6fd;border-radius:14px;padding:10px 12px;margin:4px 0 12px;font-size:13px;line-height:1.45;overflow-wrap:anywhere}
.gdwx-box.off{background:#f8fafc;border-color:#e2e8f0}
.gdwx-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.gdwx-top b{font-size:15px}.gdwx-at{flex:1 1 auto;font-size:12px;color:#475569}
.gdwx-strip{font-size:14px;font-weight:800;margin:6px 0 2px;padding:5px 9px;border-radius:9px;background:#fff}.gdwx-strip.cover{background:#fef2f2;color:#991b1b}.gdwx-strip.watch{background:#fffbeb;color:#92400e}.gdwx-strip.cant{color:#64748b;font-weight:700;font-style:italic}
.gdwx-fold>summary{cursor:pointer;font-size:12.5px;font-weight:800;color:#0369a1;margin:6px 0 2px}
.gdwx-sec{border-top:1px solid #e0f2fe;margin-top:9px;padding-top:8px}
.gdwx-h{font-size:14px;font-weight:800;margin-bottom:3px}
.gdwx-big{font-size:15px;font-weight:800}
.gdwx-sub{font-size:12.5px;color:#475569;margin:3px 0}.gdwx-dim{font-size:11.5px;color:#64748b;margin:3px 0}
.gdwx-lbl{font-size:12.5px;font-weight:800;margin:6px 0 2px}
.gdwx-row{margin:3px 0;padding:3px 8px;border-radius:8px;background:#fff}
.gdwx-row.cover{background:#fef2f2;color:#991b1b}.gdwx-row.watch{background:#fffbeb;color:#92400e}.gdwx-row.ok,.gdwx-row.good{background:#f0fdf4;color:#166534}
.gdwx-row.cant,.gdwx-cant{color:#64748b;font-style:italic}.gdwx-row.if{background:#fff7ed;color:#9a3412}
.gdwx-place{background:#fff;border-radius:10px;padding:6px 8px;margin:5px 0}
.gdwx-job{background:#fff;border-radius:10px;padding:6px 8px;margin:6px 0}
.gdwx-jt{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline}
.gdwx-best{font-size:12.5px;font-weight:800}.gdwx-best.good{color:#15803d}.gdwx-best.ok{color:#a16207}.gdwx-best.no{color:#b91c1c}.gdwx-best.cant{color:#64748b}
.gdwx-days{display:flex;flex-wrap:wrap;gap:3px;margin:5px 0 2px}
.gdwx-day{font-size:11px;font-weight:800;border-radius:6px;padding:2px 5px;background:#f1f5f9;color:#475569;white-space:nowrap}
.gdwx-day.past{background:#f8fafc;color:#94a3b8}.gdwx-day.good{background:#dcfce7;color:#166534}.gdwx-day.ok{background:#fef9c3;color:#854d0e}.gdwx-day.no{background:#fee2e2;color:#991b1b}
.gdwx-why summary,.gdwx-more summary{cursor:pointer;font-size:12px;font-weight:800;color:#0369a1}
.gdwx-rule{font-size:12px;color:#334155;margin:3px 0}
.gdwx-b{display:inline-block;font-size:10.5px;font-weight:800;border-radius:20px;padding:1px 7px;white-space:nowrap;vertical-align:1px}
.gdwx-b.ncs{background:#dcfce7;color:#166534}.gdwx-b.read{background:#e0f2fe;color:#075985;white-space:normal}.gdwx-b.calc{background:#f1f5f9;color:#475569}.gdwx-b.guess{background:#fef3c7;color:#92400e}
.gdwx-warn{background:#fffbeb;border:1px solid #fcd34d;color:#92400e;border-radius:9px;padding:5px 8px;margin:6px 0;font-size:12.5px}
.gdwx-credit{font-size:11.5px;color:#475569;margin-top:8px;border-top:1px dashed #bae6fd;padding-top:6px}.gdwx-credit a{color:#0369a1}
.gdwx-btn{border:1.5px solid #cbd5e1;background:#fff;color:#334155;border-radius:20px;padding:7px 13px;font:800 13px 'DM Sans',sans-serif;cursor:pointer}
.gdwx-btn.sm{padding:5px 11px;font-size:12px}.gdwx-btn.main{background:#2B7A78;border-color:#2B7A78;color:#fff}
.gdwx-btns{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.gdwx-loc{background:#f8fafc;border-radius:12px;padding:9px 11px;margin:8px 0;font-size:13px;line-height:1.45}
.gdwx-form{margin:8px 0}.gdwx-type{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}
.gdwx-in{border:1.5px solid #cbd5e1;border-radius:9px;padding:6px 8px;font:600 13px 'DM Sans',sans-serif;background:#fff;color:inherit;flex:1 1 140px;min-width:0;max-width:220px}
.gdwx-ask{background:#fffbeb;border-radius:10px;padding:7px 9px;margin:6px 0}
.gdwx-sent{font-size:12px;color:#475569;background:#fff;border-radius:10px;padding:7px 9px;margin-top:8px}
`;
function style() {
  try { if (typeof document !== "undefined" && document.head && !document.getElementById("gdwx-style")) { const s = document.createElement("style"); s.id = "gdwx-style"; s.textContent = CSS; document.head.appendChild(s); } } catch (e) {}
}
// forecast() → the forecast already kept on THIS device for the saved spot, made today; else null. It reads the device copy and
// NEVER asks the internet (GARDENWORKHOOK 2026-12-03: Work and weeds uses its past 7 days' rain for this week's watering; with
// none, that page says it assumes a normal month's rain). Mom or Dad only, like everything here.
function forecast() {
  if (!page || !can()) return null;
  const s = locOf(call("place", null)); if (!s) return null;
  useKey(keyFor(s));
  return sameDay() ? st.fc : null;
}
// bind(page): garden.js hands over what this file may ask of the page. Called from renderGarden (Mom or Dad only).
function bind(p) { page = p || null; style(); }

const handlers = { gdwxNowGo, gdwxFold, gdwxHere, gdwxHereSave, gdwxHereNo, gdwxType, gdwxChange, gdwxChangeNo, gdwxClearAsk, gdwxClearYes, gdwxClearNo, gdwxRefresh, gdwxMine };
const API = {
  bind, weekHTML, placeHTML, nowLine, want, forecast, withLoc, locOf, spot, parseSpot, sentWords, CACHE_MIN, TRY_GAP_MIN, LS_KEY, CSS, handlers,
  _test: {
    env, state: () => st, ui: () => ui,
    reset: () => { lastW = null; foldOpen = false; st = { key: "", status: "idle", fc: null, at: 0, errors: [], tried: 0, seq: st.seq + 1 }; ui = { found: null, finding: false, msg: "", change: false, ask: false }; page = null; },
    frostHTML, insideHTML, soilHTML, jobsHTML, sourceWords, failWords, why, badge, srcFull, srcName, stripHTML, frostCall, nowWords
  }
};
if (typeof window !== "undefined") {
  window.HA_GARDEN_WXPAGE = API;
  Object.assign(window, {
    gdwxNowGo, gdwxFold, gdwxHere, gdwxHereSave, gdwxHereNo, gdwxType, gdwxChange, gdwxChangeNo, gdwxClearAsk, gdwxClearYes, gdwxClearNo, gdwxRefresh, gdwxMine
  });
}
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENWXPAGE_END

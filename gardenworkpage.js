// GARDENWORKPAGE_START — 🌱 Garden ▸ Work and weeds on the page (PLAN_garden_2026-12-01.md §4.8, §4.13 garden/log, §4.14; plan
// step 10). Her words 2026-12-01: "with these things planted, it would be this much work and this much weeds and all that … and
// say when each part of the garden would need to have the weeds pulled". Her yes 2026-12-03 to the remaining plan steps ("do all
// of them"). Her standing wishes, kept here: a number that is worked out or guessed says so and is never dressed up as measured;
// plain, kid-safe words; nothing shaped around one family; "dad can too"; Remove has Undo; works at 375 px.
//
// WHAT IT SHOWS (pure builders; gardenwork.js does the maths, this file turns it into words and buttons):
//   · summaryHTML — "⏱ This plan: about 25 min this week · about 3 h 40 min in the busiest week (the week of Jun 8) · about 52 h
//     for 2026", marked 🤔 estimate, with a folded "Why these numbers" that lists the parts in plain words (weeding, watering,
//     looking over, picking, one-time jobs), each with its own sureness, and says plainly what is missing (a planting with no
//     space, a space with no size) instead of guessing. A put-away space and its plantings are left out.
//   · cardHTML(sid) — one space: this week's minutes as a simple bar (against the busiest space this week), the parts, what
//     drives it (bare soil or mulch, how young each crop is, weeding left late), and when its weeding is due.
//   · weedHTML — 📅 This week's short folded group: each space's weeding due now / due in N days / N days late (and, honestly,
//     about how much longer it takes when late) / not weeded yet (never "due now" — the hub's wording 2026-12-03), with ✓ Weeded
//     and an optional "took me __ min". The "every N days" reason judges the crops as they are TODAY (gardenwork's dueAt
//     "today"), so it never disagrees with the stage shown on the same card.
// HONEST NUMBERS: minutes are rounded to what an estimate can bear (under 10: whole minutes; under 2 h: 5 min; under 10 h:
// 10 min; more: whole hours) and always say "about". A late-weeding factor under 1.5 says "a little longer"; above that, the nearest
// half ("about 2× as long").
// Sureness comes from gardenwork's own labels: read/quoted → 📗 a named source, calc → 📐 worked out, guess → 🤔 best guess;
// a total is as sure as its weakest part.
//
// DATA (one record per write; Mom or Dad; a kid's device reads and writes nothing; ?dryrun=1 writes nothing — garden.js's put()):
//   garden/log/<id>   {t:"weed", space:"<sid>", iso:"YYYY-MM-DD", by:"mom"|"dad", mins?: whole minutes 1–600}
//                     id = "l-" + 4–24 of [a-z0-9] (the page makes it; this file never reads the clock). ✓ Weeded writes the whole
//                     record once; ↩ Undo removes it (logPutOk allows null only on a ✓ Weeded record that is there). Only t:"weed"
//                     in this step (water, feed, spray, prune and note come later). The next due date counts from the newest
//                     ✓ Weeded on or before today.
// TUNING (nothing stored): the built-in table never changes. Each draw folds the family's timed weedings, oldest first, through
// gardenwork's tuneFactor (one record moves weeding at most +20% / −10%; the whole factor stays within ×0.25…×4) into ONE factor
// on gardenwork's w0 (weeding per sq ft), and passes tuned(COEF, {w0: factor}) to the model — so every weeding number on the
// page follows the family's own times. A timed weeding is compared with what the model says that session should take: that
// week's weeding minutes for the space × (the weeding interval ÷ 7) × the late factor, all counted from the space's previous
// ✓ Weeded. The FIRST ✓ Weeded in a space is never used for tuning (there is no start to count from), and the page says so.
// WEATHER (optional, never fetched here): ctx.forecast is the forecast already on the device (gardenwxpage.js's copy, same day).
// When it holds all 7 of the last 7 days' rain, this week's watering uses that rain; otherwise the watering part says it
// assumes a normal month's rain (gardenwork's normal-year table), never that it knows.
//
// ctx (from garden.js): {W: window.HA_GARDEN_WORK, spaces, plantings, log (garden/log), packs:[pack, extra], profile?:{firstFrost},
//   today:"YYYY-MM-DD", can, by:"mom"|"dad", esc, q, crop?(id) → {name, emoji}, forecast?:{past:[{date, rainIn}]}, msg?,
//   fold?:{weed, why}, cropsKey? (changes when the family's own crops change)}. packs include the family's own crops (the
//   page's myPack): a "kind of" crop works like its parent (gardenwork classOf by _base) with its own changes; a crop made from
//   scratch has no crop numbers, and its line says so ("counted as a plain planting") instead of passing as a known crop.
// HANDLERS the builders call (garden.js defines them; every name starts gdn): gdnWkDone(sid) reads box gdn-wkm-<sid>;
//   gdnWkFold(which, open) remembers a fold ("weed" | "why") in memory, since the page redraws by innerHTML (ctx.fold).
// Classes are garden.js's own (gdn-…); this file styles nothing (bars use inline styles). Node: require(); browser:
// window.HA_GARDEN_WORKPAGE. No clock, database, network, storage or timers.
(function () {
"use strict";

const LOG_RE = /^l-[a-z0-9]{4,24}$/, SID_RE = /^s-[a-z0-9]{4,24}$/, BY = ["mom", "dad"], MAX_MINS = 600;
const KINDS = ["weed", "water", "care", "harvest", "oneOff"];
const KIND_WORD = { weed: "weeding", water: "watering", care: "looking over", harvest: "picking", oneOff: "one-time jobs" };
const KIND_WHAT = { weed: "pulling and hoeing weeds", water: "watering when rain falls short", care: "looking for pests, tying and pruning",
  harvest: "picking what is ready", oneOff: "readying beds, planting, mulching, feeding and clearing" };
const RANK = { guess: 0, calc: 1, quoted: 2, read: 3 };
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const COVER = { bare: "bare soil", organic: "straw or leaf mulch", fabric: "fabric", living: "living mulch" };

// ── small helpers ──
const isIso = s => /^\d{4}-\d\d-\d\d$/.test(String(s || ""));
const fmtIso = iso => isIso(iso) ? MON[+iso.slice(5, 7) - 1] + " " + (+iso.slice(8)) : "";
const wkOf = n => ((n + 4) % 7 + 7) % 7;                         // 0 Sunday … 6 Saturday (day numbers from 1970-01-01)
function weekStartOf(W, iso) { const d = W.isoDay(iso); return isNaN(d) ? null : W.dayIso(d - (wkOf(d) + 6) % 7); }   // gardenwork's weeks start Monday
function weakest(list) { let s = null; list.forEach(x => { if (x && RANK[x] != null && (s === null || RANK[x] < RANK[s])) s = x; }); return s; }
// hm(minutes) → "about 3 h 40 min" — never more exact than an estimate can bear
function hm(m) {
  m = +m;
  if (!(m > 0)) return "none";
  if (m < 1) return "under a minute";
  const r = m < 10 ? Math.round(m) : m < 120 ? Math.round(m / 5) * 5 : m < 600 ? Math.round(m / 10) * 10 : Math.round(m / 60) * 60;
  const h = Math.floor(r / 60), mm = r % 60;
  return "about " + (h ? h + " h" + (mm ? " " + mm + " min" : "") : mm + " min");
}
function times(f) { const x = Math.round(f * 2) / 2; return f < 1.5 ? "a little longer" : "about " + (x % 1 ? x : x.toFixed(0)) + "× as long"; }
function badge(sure) {
  if (sure === "calc") return '<span class="gdn-b calc">📐 worked out</span>';
  if (sure === "read" || sure === "quoted") return '<span class="gdn-b read">📗 a named source</span>';
  return '<span class="gdn-b guess">🤔 best guess</span>';
}
const EST = '<span class="gdn-b guess">🤔 estimate</span>';
const SHARE_WORD = { 2: "half", 3: "a third", 4: "a quarter" };
function hereWord(s, cat) { const k = String(s.kind || "").toLowerCase(); return cat === "container" ? "these pots" : cat === "greenhouse" ? "the greenhouse" : /^rows?$/.test(k) ? "these rows" : /bed/.test(k) ? "this bed" : "this space"; }
function cropWord(ctx, id, fallback) { const c = ctx.crop ? ctx.crop(id) : null; return ((c && c.emoji ? c.emoji + " " : "") + ((c && c.name) || fallback || id)); }
function spaceName(ctx, sid) { const s = (ctx.spaces || {})[sid]; return (s && s.name) || "this space"; }

// ── the family's records → the model's inputs ──
// A planting started indoors or in a greenhouse is not in its space until it is planted out: its indoor sowing date is not
// passed on, so the model places it at the middle of the crop list's plant-out window and says so. "seed" is sown in the space.
function modelPlanting(pid, p) {
  const did = Object.assign({}, p.did || {});
  if ((p.how === "indoors" || p.how === "gh") && !isIso(did.out)) delete did.sown;
  const m = { id: pid, crop: p.crop, space: p.space, how: p.how === "seed" ? "direct" : p.how, did };
  ["year", "season", "qty", "area", "cells", "trellis", "planted"].forEach(k => { if (p[k] != null) m[k] = p[k]; });
  return m;
}
// prep(ctx) → {year, spaces (growing, not put away, ordered), plantings (in those spaces), noSpace [pid], putAway [pid], noSize [sid]}
function prep(ctx) {
  const W = ctx.W, S = ctx.spaces || {}, P = ctx.plantings || {}, year = +String(ctx.today).slice(0, 4);
  const spaces = [], away = {}, ids = {}, noSize = [];
  Object.keys(S).filter(k => S[k] && typeof S[k] === "object").sort((a, b) => ((+S[a].order || 0) - (+S[b].order || 0)) || (a < b ? -1 : 1)).forEach(sid => {
    const s = S[sid];
    if (s.hid) { away[sid] = true; return; }
    const m = Object.assign({}, s, { id: sid });
    if (W.spaceType(m, year).cat === "none") return;           // compost, rain barrel, potting spot, fence: no garden work
    spaces.push(m); ids[sid] = true;
    if (!(W.spaceArea(m) > 0)) noSize.push(sid);
  });
  const plantings = [], noSpace = [], putAway = [];
  Object.keys(P).sort().forEach(pid => {
    const p = P[pid];
    if (!p || typeof p !== "object" || !p.crop) return;
    const now = (+p.year || year) === year && !(p.did && p.did.done);   // this year's and not finished: worth saying out loud
    if (!p.space || !S[p.space]) { if (now) noSpace.push(pid); return; }
    if (away[p.space]) { if (now) putAway.push(pid); return; }
    if (ids[p.space]) plantings.push(modelPlanting(pid, p));
  });
  return { year, spaces, plantings, noSpace, putAway, noSize };
}
function weedLogs(log, today) {
  return Object.keys(log || {}).map(id => Object.assign({}, log[id], { id }))
    .filter(r => r.t === "weed" && SID_RE.test(String(r.space || "")) && isIso(r.iso) && (!today || r.iso <= today))
    .sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : a.id < b.id ? -1 : 1));
}
function lastWeeded(log, sid, today) { const L = weedLogs(log, today).filter(r => r.space === sid); return L.length ? L[L.length - 1] : null; }

// rainFrom(W, forecast, today) → {inches} when all 7 of the last 7 days' rain is on the device, else {why}
function rainFrom(W, fc, today) {
  if (!fc || !Array.isArray(fc.past) || !isIso(today)) return { why: "none" };
  const d0 = W.isoDay(today), want = {};
  for (let i = 1; i <= 7; i++) want[W.dayIso(d0 - i)] = null;
  fc.past.forEach(x => { if (x && x.date in want && typeof x.rainIn === "number" && isFinite(x.rainIn) && x.rainIn >= 0) want[x.date] = x.rainIn; });
  const got = Object.keys(want).filter(k => want[k] !== null);
  if (got.length < 7) return { why: "part", days: got.length };
  return { inches: Math.round(got.reduce((a, k) => a + want[k], 0) * 100) / 100 };
}

// tuneFrom(ctx, M) → {factor, n, skipped, coef|null}: the family's timed weedings → one factor on w0 (see TUNING above)
function tuneFrom(ctx, M) {
  const W = ctx.W, base = { packs: ctx.packs, profile: ctx.profile };
  let f = 1, n = 0, skipped = 0;
  const prev = {};
  weedLogs(ctx.log, ctx.today).forEach(r => {
    const sp = M.spaces.find(s => s.id === r.space);
    if (sp && Number.isInteger(r.mins) && r.mins > 0 && r.mins <= MAX_MINS) {
      if (!prev[r.space]) skipped++;
      else {
        const mine = M.plantings.filter(p => p.space === sp.id), wk = W.spaceWeek(sp, mine, weekStartOf(W, r.iso), base).weed;
        const due = W.weedDue(sp, mine, prev[r.space], r.iso, base), pred = wk * (due.intervalDays || 7) / 7 * (due.factor || 1);
        if (pred > 0) { f = W.tuneFactor(f, r.mins, pred * f); n++; }
      }
    }
    prev[r.space] = r.iso;
  });
  return { factor: f, n, skipped, coef: n && f !== 1 ? W.tuned(W.COEF, { w0: f }) : null };
}

// view(ctx) → everything the builders draw, worked out once per change of the inputs (one entry kept)
let memo = { key: null, v: null };
function view(ctx) {
  const W = ctx.W, rain = rainFrom(W, ctx.forecast, ctx.today);
  const key = JSON.stringify([ctx.spaces || {}, ctx.plantings || {}, ctx.log || {}, ctx.today, ctx.profile || null, rain, (ctx.packs || []).map(p => p && p.id), ctx.cropsKey || ""]);
  if (memo.key === key && memo.W === W) return memo.v;
  const M = prep(ctx), T = tuneFrom(ctx, M), ws = weekStartOf(W, ctx.today);
  const mctx = { packs: ctx.packs, profile: ctx.profile };
  if (T.coef) mctx.coef = T.coef;
  const last = {}, lastW = {};
  M.spaces.forEach(s => { const l = lastWeeded(ctx.log, s.id, ctx.today); if (l) { last[s.id] = l; lastW[s.id] = l.iso; } });
  const dctx = Object.assign({}, mctx, { dueAt: "today" });   // the weeding reason describes the crops as they are today
  const nctx = Object.assign({}, dctx, { lastWeeded: lastW });
  if (rain.inches != null) { nctx.weather = {}; nctx.weather[ws] = { rain: rain.inches }; }
  const now = W.gardenWeek(M.spaces, M.plantings, ws, nctx);
  const season = W.season(M.spaces, M.plantings, M.year, mctx);
  const busy = season.total > 0 ? W.gardenWeek(M.spaces, M.plantings, season.heaviest.start, mctx) : null;
  const next = M.plantings.some(p => +p.year === M.year + 1) ? W.season(M.spaces, M.plantings, M.year + 1, mctx) : null;
  const due = {}, bySid = {};
  M.spaces.forEach(s => { const mine = M.plantings.filter(p => p.space === s.id);
    due[s.id] = lastW[s.id] ? W.weedDue(s, mine, lastW[s.id], ctx.today, dctx) : Object.assign(W.weedDue(s, mine, ctx.today, ctx.today, dctx), { never: true }); });
  now.spaces.forEach(r => { bySid[r.space] = r; });
  const maxNow = now.spaces.reduce((a, r) => Math.max(a, r.total || 0), 0);
  const v = { M, T, ws, rain, now, season, busy, next, due, last, bySid, maxNow };
  memo = { key, W, v };
  return v;
}

// how sure each kind of work is: the weakest part of that kind seen this week or in the busiest week
function kindSure(V) {
  const out = {};
  const take = g => (g ? g.spaces : []).forEach(sp => { sp.parts.concat(...sp.plantings.map(p => p.parts || [])).forEach(x => { out[x.kind] = weakest([out[x.kind], x.sure]); }); });
  take(V.now); take(V.busy);
  return out;
}
// what drives one space's minutes this week, in plain words
function drivers(ctx, V, sid) {
  const r = V.bySid[sid], s = V.M.spaces.find(x => x.id === sid), W = ctx.W, out = [];
  if (!r || !s) return out;
  const cat = W.spaceType(s, V.M.year).cat;
  if (cat === "container") out.push("pots hardly grow weeds");
  else if (cat === "greenhouse") out.push("under cover: no rain reaches it");
  else if (cat !== "indoor") { const m = String(s.mulch || "bare"); out.push((COVER[m] || COVER.bare) + (m === "bare" || !COVER[m] ? ": the most weeding" : ": less weeding than bare soil")); }
  // SHAREDBED (hub 2026-12-03): crops with no size of their own split the space this week — say so, and how
  const sh = r.plantings.reduce((m, p) => (p.active && p.shared && p.shared.n > m.n ? p.shared : m), { n: 0 });
  if (sh.n >= 2) out.push(sh.n + " crops share " + (sh.rest ? "the rest of " : "") + hereWord(s, cat) + " — counted as " + (SHARE_WORD[sh.n] || "an equal share") + (sh.rest ? " of it" : "") + " each until you place them on the map");
  r.plantings.forEach(p => {
    if (!p.active) return;
    const wp = (p.parts || []).find(x => x.kind === "weed"), b = wp ? wp.because : "", name = cropWord(ctx, p.crop && p.crop.id, p.crop && p.crop.name);
    if (p.shared && p.shared.full) out.push(name + ": no room left in " + hereWord(s, cat) + " on the map — place it or make the others smaller");   // SHAREDBED
    else if (p.crop && p.crop.fallback) out.push(name + ": no crop numbers for this one — counted as a plain planting");
    else if (/weed-free/.test(b)) out.push(name + ": young, keep it weed-free");
    else if (/picking season/.test(b)) out.push(name + ": picking season");
    else if (/leaves now shade/.test(b)) out.push(name + ": leaves shade the soil");
    else if (p.total > 0) out.push(name + ": growing");
  });
  const d = V.due[sid];
  if (d && d.overdueDays > 0 && cat !== "indoor") out.push("weeding " + d.overdueDays + (d.overdueDays === 1 ? " day" : " days") + " late");
  return out;
}
function partsWords(r) { return KINDS.filter(k => r[k] >= 0.5).map(k => KIND_WORD[k] + " " + (r[k] < 10 ? Math.round(r[k]) : Math.round(r[k] / 5) * 5)).join(" · "); }
function bar(v, max) {
  const pct = max > 0 ? Math.max(3, Math.round(v / max * 100)) : 0;
  return '<div style="height:8px;border-radius:4px;background:#e5e7eb;margin:4px 0;max-width:320px" aria-hidden="true"><div style="height:8px;border-radius:4px;background:#15803d;width:' + pct + '%"></div></div>';
}

// ── the summary (top of 🧺 Spaces) ──
function summaryHTML(ctx, V) {
  V = V || view(ctx);
  const e = ctx.esc, M = V.M, S = V.season;
  const late = V.now.spaces.some(r => r.parts.some(x => /late weeding/.test(x.what)));   // this week counts catch-up; the year assumes weeding on time
  let h = '<div class="gdn-facts"><div><b>⏱ This plan:</b> ' + e(hm(V.now.total)) + " this week" + (late ? " (late weeding adds to it)" : "");
  if (S.total > 0) h += " · " + e(hm(S.heaviest.total)) + " in the busiest week" + (late ? " with weeding on time" : "") + " (the week of " + e(fmtIso(S.heaviest.start)) + ") · " + e(hm(S.total)) + " for " + M.year;
  h += " " + EST + "</div>";
  if (V.next && V.next.total > 0) h += '<div class="gdn-note">Next year\'s plantings so far: ' + e(hm(V.next.total)) + " for " + (M.year + 1) + ".</div>";
  if (V.T.n) h += '<div class="gdn-note">Weeding is counted at about ' + Math.round(V.T.factor * 10) * 10 + "% of the starting estimate, from " + V.T.n + " timed weeding" + (V.T.n === 1 ? "" : "s") + " in your garden.</div>";
  const miss = [];
  M.noSpace.forEach(pid => { const p = ctx.plantings[pid]; miss.push(cropWord(ctx, p.crop) + " has no space yet, so its work isn't counted. Give it one on its own page."); });
  M.noSize.forEach(sid => { if (M.plantings.some(p => p.space === sid)) miss.push(spaceName(ctx, sid) + " has no size yet, so its work isn't counted. Add its size with ✏️ Change."); });
  if (M.putAway.length) miss.push(M.putAway.length + (M.putAway.length === 1 ? " planting is" : " plantings are") + " in a put-away space and left out.");
  miss.forEach(t => { h += '<div class="gdn-note">⚠️ ' + e(t) + "</div>"; });
  h += '<details style="margin-top:4px"' + (ctx.fold && ctx.fold.why ? " open" : "") + ' ontoggle="gdnWkFold(\'why\',this.open)"><summary class="gdn-note" style="cursor:pointer;font-weight:800">Why these numbers</summary>' + whyHTML(ctx, V) + "</details>";
  return h + "</div>";
}
function whyHTML(ctx, V) {
  const e = ctx.esc, W = ctx.W, S = V.season, KS = kindSure(V), C = W.COEF;
  let h = '<div class="gdn-rw" style="margin-top:4px">For ' + V.M.year + ", the work is made of:</div>";
  KINDS.forEach(k => {
    const m = (S.byKind || {})[k] || 0;
    h += '<div class="gdn-note">• <b>' + e(KIND_WORD[k]) + "</b> (" + e(KIND_WHAT[k]) + "): " + e(hm(m)) + " " + (m > 0 ? badge(KS[k] || "guess") : "") + "</div>";
  });
  const w0 = Math.round(C.w0.v * 100), mo = C["mulch.organic"].v, fa = C["mulch.fabric"].v;
  h += '<div class="gdn-note">Weeding starts from growers\' rule of thumb: about ' + w0 + " min per 100 sq ft a week on bare soil when weeds grow fastest, less in cool months; straw or leaf mulch about "
    + Math.round(mo * 100) + "% of that, fabric about " + Math.round(fa * 100) + "%; young crops and slow-to-weed crops (carrots, onions) more.</div>";
  const mon = MONTH[+String(ctx.today).slice(5, 7) - 1];
  h += '<div class="gdn-note">' + (V.rain.inches != null ? "Watering this week uses the last 7 days' rain from the forecast on this device: " + V.rain.inches + " in."
    : "Watering assumes a normal " + mon + "'s rain" + (V.rain.why === "part" ? " (the forecast on this device has only " + V.rain.days + " of the last 7 days)" : " (no rain numbers on this device)") + ".") + " The year's total assumes a normal year.</div>";
  h += '<div class="gdn-note">No study has measured minutes per bed for home gardens, so every number here is a starting estimate. Type how long weeding took when you tap ✓ Weeded, and the weeding numbers move toward your own times. The first ✓ Weeded in a space is only a start to count from.</div>';
  return h;
}

// ── one space's card line (on its 🧺 Spaces card) ──
function cardHTML(ctx, sid, V) {
  V = V || view(ctx);
  const e = ctx.esc, s = V.M.spaces.find(x => x.id === sid), r = V.bySid[sid];
  if (!s || !r) return "";
  if (V.M.noSize.indexOf(sid) >= 0) return '<div class="gdn-note">⏱ Add its size to see about how much work it is each week.</div>';
  let h = '<div class="gdn-note" style="margin-top:6px"><b>⏱ This week:</b> ' + e(hm(r.total)) + " " + EST + "</div>";
  if (r.total > 0) h += bar(r.total, V.maxNow) + '<div class="gdn-note">' + e(partsWords(r)) + " min</div>";
  const d = drivers(ctx, V, sid);
  if (d.length) h += '<div class="gdn-note">' + e(d.join(" · ")) + "</div>";
  const w = dueWords(ctx, V, sid);
  if (w) h += '<div class="gdn-note">🌿 Weeding: ' + e(w.when) + "</div>";
  return h;
}

// ── weeding due ──
function dueWords(ctx, V, sid) {
  const d = V.due[sid];
  if (!d || !d.dueISO) return null;
  const last = V.last[sid], t = ctx.W.isoDay(ctx.today), n = ctx.W.isoDay(d.dueISO) - t;
  let when, rank;
  if (d.never) { when = "not weeded yet"; rank = 3; }
  else if (d.overdueDays > 0) { when = d.overdueDays + (d.overdueDays === 1 ? " day" : " days") + " late — it takes " + times(d.factor) + " now"; rank = 0; }
  else if (n <= 0) { when = "due today"; rank = 1; }
  else { when = "due in " + n + (n === 1 ? " day" : " days") + " (" + fmtIso(d.dueISO) + ")"; rank = 2; }
  const every = d.intervalDays ? "every " + d.intervalDays + " days: " + String(d.why || "").split(":").slice(1).join(":").split(";")[0].trim() : "";
  const lw = last ? "last weeded " + fmtIso(last.iso) + (last.by ? " by " + (last.by === "dad" ? "Dad" : "Mom") : "") + (last.mins ? " (took " + last.mins + " min)" : "") : "";
  return { when, rank, n, every, lw, sure: d.sure };
}
function weedHTML(ctx, V) {
  V = V || view(ctx);
  const e = ctx.esc, q = ctx.q;
  const L = V.M.spaces.map(s => ({ s, w: dueWords(ctx, V, s.id) }))
    .filter(x => x.w && (V.M.plantings.some(p => p.space === x.s.id) || V.last[x.s.id]))
    .sort((a, b) => a.w.rank - b.w.rank || a.w.n - b.w.n);
  if (!L.length) return "";
  const now = L.filter(x => x.w.rank < 2).length, week = L.filter(x => x.w.rank === 2 && x.w.n <= 6).length, never = L.filter(x => x.w.rank === 3).length;
  let h = '<details class="gdn-miss"' + (ctx.fold && ctx.fold.weed ? " open" : "") + ' ontoggle="gdnWkFold(\'weed\',this.open)"><summary class="gdn-h3">🌿 Weeding: ' + (now ? now + " due now" : "nothing due now") + (week ? " · " + week + " later this week" : "") + (never ? " · " + never + " not weeded yet" : "") + "</summary>";
  if (ctx.msg) h += '<div class="gdn-msg">' + e(ctx.msg) + "</div>";
  L.forEach(({ s, w }) => {
    h += '<div class="gdn-line' + (w.rank === 0 ? " need" : "") + '"><div class="gdn-lt"><b>' + e(s.name || "Space") + '</b></div><div class="gdn-when">' + e(w.when.charAt(0).toUpperCase() + w.when.slice(1)) + "</div>";
    const note = [w.every, w.lw].filter(Boolean).join(" · ");
    if (note) h += '<div class="gdn-note">' + e(note) + " " + badge(w.sure) + "</div>";
    if (ctx.can) h += '<div class="gdn-btns"><button class="gdn-btn sm" onclick="gdnWkDone(' + q(s.id) + ')">✓ Weeded</button><label class="gdn-note" style="margin:0">took me <input class="gdn-in" id="gdn-wkm-' + e(s.id)
      + '" inputmode="numeric" maxlength="3" style="width:4.5em" aria-label="Minutes it took, if you timed it"> min (if you timed it)</label></div>';
    h += "</div>";
  });
  return h + "</details>";
}

// ── writes: the plan garden.js's put() carries out, and the check it runs first ──
// weededPlan(ctx, sid, {id, mins}) → {path, val, undo:{path, val:null}, text} | {err}
function weededPlan(ctx, sid, o) {
  o = o || {};
  if (!ctx.can) return { err: "Only Mom and Dad keep the garden records." };
  const s = (ctx.spaces || {})[sid];
  if (!SID_RE.test(String(sid)) || !s || s.hid) return { err: "That space isn't in the list any more." };
  if (!LOG_RE.test(String(o.id || ""))) return { err: "Couldn't save that. Try again." };
  if (BY.indexOf(ctx.by) < 0 || !isIso(ctx.today)) return { err: "Couldn't save that. Try again." };
  const val = { t: "weed", space: sid, iso: ctx.today, by: ctx.by };
  const raw = String(o.mins == null ? "" : o.mins).trim();
  if (raw !== "") {
    const n = +raw;
    if (!/^\d+$/.test(raw) || !Number.isInteger(n) || n < 1 || n > MAX_MINS) return { err: "Minutes: a whole number from 1 to " + MAX_MINS + ", or leave it empty." };
    val.mins = n;
  }
  const path = "garden/log/" + o.id;
  return { path, val, undo: { path, val: null }, text: "✓ Weeded " + (s.name || "the space") + (val.mins ? " (" + val.mins + " min)" : "") };
}
// logPutOk(a, val, {can, spaces, log, today}) — a = the path split on "/"; only a ✓ Weeded record, only Mom or Dad
function logPutOk(a, val, c) {
  c = c || {};
  if (!c.can || !Array.isArray(a) || a.length !== 3 || a[0] !== "garden" || a[1] !== "log" || !LOG_RE.test(String(a[2]))) return false;
  const had = (c.log || {})[a[2]];
  if (val === null) return !!(had && had.t === "weed");
  if (!val || typeof val !== "object" || Array.isArray(val)) return false;
  if (had && had.t !== "weed") return false;
  if (Object.keys(val).some(k => ["t", "space", "iso", "by", "mins"].indexOf(k) < 0)) return false;
  const s = (c.spaces || {})[val.space];
  if (val.t !== "weed" || !SID_RE.test(String(val.space)) || !s || s.hid) return false;
  if (!isIso(val.iso) || (isIso(c.today) && val.iso > c.today) || BY.indexOf(val.by) < 0) return false;
  if ("mins" in val && !(Number.isInteger(val.mins) && val.mins >= 1 && val.mins <= MAX_MINS)) return false;
  return true;
}
// needed(spaces, plantings) → load gardenwork.js and this file only when a space that is not put away has a planting
function needed(spaces, plantings) {
  const S = spaces || {}, P = plantings || {};
  return Object.keys(P).some(pid => { const p = P[pid], s = p && p.space && S[p.space]; return !!(p && p.crop && s && !s.hid); });
}

const HANDLERS = ["gdnWkDone", "gdnWkFold"];
const API = { version: 1, LOG_RE, SID_RE, MAX_MINS, HANDLERS, KIND_WORD,
  hm, times, weekStartOf, prep, modelPlanting, weedLogs, lastWeeded, rainFrom, tuneFrom, view, drivers, dueWords,
  summaryHTML, cardHTML, weedHTML, whyHTML, weededPlan, logPutOk, needed, _reset: () => { memo = { key: null, v: null }; } };
if (typeof window !== "undefined") window.HA_GARDEN_WORKPAGE = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENWORKPAGE_END

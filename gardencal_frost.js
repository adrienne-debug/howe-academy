// GARDENCALFROST_START — 🌱 Garden plan step 12 (PLAN_garden_2026-12-01.md §4.12): a WORKED-OUT planting calendar for a place
// that has no published one. Her standing wishes: NC State's published calendars are the trusted backbone; a date that is worked
// out says so and is never dressed up as published; every value keeps its source and how sure it is; nothing invented where a
// source is silent. So this file never makes a window up: it takes a published region calendar (a gardenpack_*.js pack), measures
// every window edge in DAYS from that region's median 32 °F nights, and lays the same distances on the new place's own median
// 32 °F nights. Every window it returns is sure:"calc", src:"FROSTCALC", with a note that says how it was worked out.
// Groundwork only (hub, 2026-12-03): nothing loads this file yet; no screen, no database, no fetch, no clock.
// Node: require() it (test_garden_cal_frost.js); browser: window.HA_GARDEN_CALFROST.
//
// THE ANCHOR RULE (NOTES_garden_offsets.md §1, accepted by the hub 2026-12-03)
//   spring anchor = median last spring 32 °F night  = NOAA NCEI U.S. Climate Normals 1991–2020, annual/seasonal product,
//                   ANN-TMIN-PRBLST-T32FP50 · fall anchor = median first fall 32 °F night = ANN-TMIN-PRBFST-T32FP50.
//   A window edge on or before Jun 30 is measured from the spring anchor, one from Jul 1 on from the fall anchor. The two halves
//   of a window cut at New Year (bulb-onion seed) keep their Dec 31 / Jan 1 cut. Distances are whole days (no week rounding), so
//   measuring a calendar from its own region's anchors and laying it back on them returns the published windows exactly.
//   REGION_ANCHORS: the same rule's value for each NC State calendar's region = the median over the NOAA normals stations in that
//   region (NC stations by elevation: coastal plain < 90 m, Piedmont 90–460 m, mountains ≥ 460 m; an approximation of the three
//   regions, stated as such). NOT the value at any one family's station.
//
// THE PLACE (the only input about a place; part A shows nothing else is needed for the dates)
//   {lastFreeze:"MM-DD", firstFreeze:"MM-DD", src?, station?, safe?:"MM-DD", lat?}
//     lastFreeze / firstFreeze  the place's own ANN-TMIN-PRBLST-T32FP50 / PRBFST-T32FP50 (or the family's own two dates)
//     safe, lat                 passed through to the profile (gardenstart.js play-it-safe; gardengh.js day length)
//
// API (window.HA_GARDEN_CALFROST / module.exports)
//   REGION_ANCHORS                       {packId: {spring, fall, src, n, how}}
//   edge(md, anchor) → {a:"spring"|"fall", d}           one window edge measured from an anchor
//   offsetsFrom(pack, anchor?) → {base, anchor, crops:{[id]: [{code, how, season, wrap?, from, to, pub:{from,to}}]}}
//   workedOut(place, basePack, opts?) → a pack gardenstart.js can use: {id, name, workedOut:true, base, profile, rule, sources,
//       seedlingWeeks, crops, skipped, error?, windows(crop), byId(id), codesOf(cell)}
//     windows(crop) → [{how, code, season, from, to, wrap?, sure:"calc", src:"FROSTCALC", note, rule:{from:{a,d}, to:{a,d}, base}}]
//       — the exact window shape gardenstart.js rowsFor() reads (it takes w.sure / w.src / w.note as given).
//     skipped → [{id, season?, code?, why}] every crop / window it could not give, and why (nothing is silently dropped).
//     The crops are copies of the base pack's crops WITHOUT ncs.cells (those are NC State's published half-months for the base
//     region; leaving them on would let gardengh.js read them as this place's dates). days, space, indoorsOnly, more stay.
//   compare(worked, published) → {rows:[{id, name, code, season, worked, published, dStart, dEnd, miss, say}], summary}
//     how far each worked-out window lands from a published one (the honest measure, part B).

(function () {
"use strict";

// ── month-day helpers: the same fixed 365-day year as gardenstart.js ──
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const CUM = MDAYS.reduce((a, n, i) => { a.push(a[i] + n); return a; }, [0]);
const pad = n => (n < 10 ? "0" : "") + n;
function mdNorm(s) {
  const m = /^(\d\d)-(\d\d)$/.exec(typeof s === "string" ? s : "");
  if (!m) return null;
  const mo = +m[1], d = +m[2];
  if (mo < 1 || mo > 12 || d < 1) return null;
  if (mo === 2 && d === 29) return "02-28";
  return d <= MDAYS[mo - 1] ? s : null;
}
function doy(s) { const n = mdNorm(s); return n ? CUM[+n.slice(0, 2) - 1] + +n.slice(3) : NaN; }
function md(n) { let mo = 0; while (n > CUM[mo + 1]) mo++; return pad(mo + 1) + "-" + pad(n - CUM[mo]); }   // 1..365 only
function fmt(s) { const n = mdNorm(s); return n ? MON[+n.slice(0, 2) - 1] + " " + +n.slice(3) : ""; }
const SPLIT = doy("06-30");          // edges up to Jun 30 → spring anchor; Jul 1 on → fall anchor

// ── the anchors (NOTES_garden_offsets.md §1.1; NOAA archive read 2026-12-03) ──
const NOAA = "NOAA NCEI U.S. Climate Normals 1991–2020, annual/seasonal, ANN-TMIN-PRBLST-T32FP50 / ANN-TMIN-PRBFST-T32FP50";
const REGION_ANCHORS = {
  "nc-central": { spring:"04-02", fall:"11-03", n:73, how:"median of the NC stations at 90–460 m (Piedmont band)", src:NOAA },
  "nc-east":    { spring:"03-27", fall:"11-11", n:73, how:"median of the NC stations below 90 m (coastal plain band)", src:NOAA },
  "nc-west":    { spring:"04-22", fall:"10-21", n:41, how:"median of the NC stations at 460 m and up (mountain band)", src:NOAA },
};

const SOURCES = {
  FROSTCALC: { how:"research", t:"worked out (gardencal_frost.js): a published region calendar's windows, measured in days from that region's median 32 °F nights, laid on this place's own median 32 °F nights", u:"" },
  NOAA:      { how:"opened", t:NOAA, u:"https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/" },
};

// edge(md, anchor) → {a, d}: which anchor the edge is measured from, and how many days after (+) or before (−) it
function edge(s, anchor) {
  const x = doy(s);
  if (isNaN(x) || !anchor) return null;
  const a = x <= SPLIT ? "spring" : "fall";
  return { a, d: x - doy(anchor[a]) };
}

// offsetsFrom(pack, anchor?) — every window of a published pack, edges measured from the region's anchors
function offsetsFrom(pack, anchor) {
  anchor = anchor || (pack && REGION_ANCHORS[pack.id]) || null;
  const out = { base: pack && pack.id, anchor, crops: {} };
  if (!pack || typeof pack.windows !== "function" || !anchor || isNaN(doy(anchor.spring)) || isNaN(doy(anchor.fall))) return out;
  (pack.crops || []).forEach(c => {
    out.crops[c.id] = pack.windows(c).map(w => {
      const o = { code: w.code, how: w.how, season: w.season, pub: { from: w.from, to: w.to } };
      if (w.wrap) o.wrap = true;
      o.from = (w.wrap && w.from === "01-01") ? { a: "newyear", md: "01-01" } : edge(w.from, anchor);
      o.to = (w.wrap && w.to === "12-31") ? { a: "newyear", md: "12-31" } : edge(w.to, anchor);
      return o;
    });
  });
  return out;
}

function say(e, place) {
  if (e.a === "newyear") return e.md === "01-01" ? "from New Year" : "to the end of the year";
  const d = Math.abs(e.d), when = e.a === "spring" ? "your last spring freeze (" + fmt(place.lastFreeze) + ")" : "your first fall freeze (" + fmt(place.firstFreeze) + ")";
  return e.d === 0 ? "on " + when : d + " day" + (d === 1 ? "" : "s") + (e.d < 0 ? " before " : " after ") + when;
}

function codesOf(cell) { return cell ? String(cell).split(",") : []; }

// workedOut(place, basePack, opts) — see the header
function workedOut(place, basePack, opts) {
  opts = opts || {};
  const anchor = opts.anchor || (basePack && REGION_ANCHORS[basePack.id]) || null;
  const p = place || {};
  const lf = mdNorm(p.lastFreeze), ff = mdNorm(p.firstFreeze);
  const pack = {
    id: "frost-calc:" + (basePack ? basePack.id : "none"), name: "Worked out from your frost dates", workedOut: true,
    base: basePack ? { id: basePack.id, name: basePack.name, source: basePack.source || null, anchor } : null,
    rule: "Each window keeps the distance, in days, that " + (basePack ? basePack.name : "the base calendar") + " has from its region's median 32 °F nights (" + NOAA + "), laid on this place's own median 32 °F nights. Edges up to Jun 30 count from the spring date, from Jul 1 on from the fall date.",
    sources: SOURCES, seedlingWeeks: basePack ? basePack.seedlingWeeks : [6, 8], crops: [], skipped: [],
    profile: { lastFreeze: lf, firstFreeze: ff, lastFrost: null, frostFree: null, safe: mdNorm(p.safe), firstFrost: null,
               lat: typeof p.lat === "number" ? p.lat : null, safeMode: false, src: p.src || "the family's own frost dates" },
    codesOf
  };
  const byIdMap = {}, winMap = {};
  pack.byId = id => byIdMap[id] || null;
  pack.windows = c => ((c && winMap[c.id]) || []).map(w => Object.assign({}, w, { rule: Object.assign({}, w.rule) }));
  if (!basePack || typeof basePack.windows !== "function") { pack.error = "no base calendar"; return pack; }
  if (!anchor) { pack.error = "no anchor dates for the base calendar " + basePack.id; return pack; }
  if (!lf || !ff) { pack.error = "needs both median 32 °F dates (last spring freeze and first fall freeze); a place with no freezing nights has no frost dates to count from, so nothing is worked out"; return pack; }
  if (doy(lf) >= doy(ff)) { pack.error = "the last spring freeze must come before the first fall freeze"; return pack; }
  const P = { lastFreeze: lf, firstFreeze: ff };
  const offs = offsetsFrom(basePack, anchor);
  (basePack.crops || []).forEach(c => {
    const copy = Object.assign({}, c);
    if (c.ncs) { copy.ncs = Object.assign({}, c.ncs); delete copy.ncs.cells; }
    copy.frostBase = basePack.id;
    const list = [];
    (offs.crops[c.id] || []).forEach(o => {
      const place1 = e => e.a === "newyear" ? doy(e.md) : doy(e.a === "spring" ? lf : ff) + e.d;
      const a = place1(o.from), b = place1(o.to);
      const skip = why => pack.skipped.push({ id: c.id, season: o.season, code: o.code, why });
      if (a < 1 || b > 365 || a > 365 || b < 1) { skip("worked out, this window would run past the end of the calendar year here (" + fmt(o.pub.from) + " – " + fmt(o.pub.to) + " in " + basePack.name + "); not given"); return; }
      if (a > b) { skip("the season here is too short for this window: worked out it would end before it starts (" + fmt(o.pub.from) + " – " + fmt(o.pub.to) + " in " + basePack.name + ")"); return; }
      const w = { how: o.how, code: o.code, season: o.season, from: md(a), to: md(b), sure: "calc", src: "FROSTCALC",
                  rule: { from: o.from, to: o.to, base: basePack.id, pub: o.pub } };
      if (o.wrap) w.wrap = true;
      w.note = "worked out, not a published date: " + basePack.name + " has " + fmt(o.pub.from) + " – " + fmt(o.pub.to) +
               "; kept the same distance from the frost dates: from " + say(o.from, P) + " to " + say(o.to, P);
      list.push(w);
    });
    // a spring window that now runs into the fall window of the same code is cut the day before the fall one opens
    list.filter(w => w.season === "spring" && !w.wrap).forEach(s => {
      const f = list.filter(x => x.season === "fall" && x.code === s.code && !x.wrap && doy(x.from) > doy(s.from))
        .sort((x, y) => doy(x.from) - doy(y.from))[0];
      if (f && doy(s.to) >= doy(f.from)) {
        const cut = doy(f.from) - 1;
        if (cut < doy(s.from)) { list.splice(list.indexOf(s), 1); pack.skipped.push({ id: c.id, season: "spring", code: s.code, why: "worked out, the spring window falls inside the fall window here; the fall one is kept" }); return; }
        s.to = md(cut); s.note += " · cut to end the day before the fall window opens (they would overlap here)";
      }
    });
    if (!list.length) { pack.skipped.push({ id: c.id, why: "no window could be worked out for this place" }); }
    ["spring", "fall"].forEach(season => {
      if (!(offs.crops[c.id] || []).some(o => o.season === season))
        pack.skipped.push({ id: c.id, season, why: basePack.name + " has no " + season + " window for this crop, so there is nothing to carry over" });
    });
    list.sort((x, y) => (x.from < y.from ? -1 : x.from > y.from ? 1 : 0));
    byIdMap[c.id] = copy; winMap[c.id] = list;
    pack.crops.push(copy);
  });
  return pack;
}

// compare(worked, published) — window by window, matched by crop id, code and season (the first window of each kind)
function compare(worked, published) {
  const rows = [], miss = [];
  const dd = (a, b) => doy(a) - doy(b);
  (published.crops || []).forEach(pc => {
    const wc = worked.byId(pc.id);
    const pw = published.windows(pc), ww = wc ? worked.windows(wc) : [];
    const kinds = [];
    pw.concat(ww).forEach(w => { const k = w.code + "|" + w.season; if (kinds.indexOf(k) < 0) kinds.push(k); });
    kinds.forEach(k => {
      const [code, season] = k.split("|");
      const P = pw.filter(w => w.code === code && w.season === season), W = ww.filter(w => w.code === code && w.season === season);
      const row = { id: pc.id, name: pc.name, code, season, worked: W[0] ? { from: W[0].from, to: W[0].to } : null, published: P[0] ? { from: P[0].from, to: P[0].to } : null };
      if (row.worked && row.published) {
        row.dStart = dd(row.worked.from, row.published.from); row.dEnd = dd(row.worked.to, row.published.to);
        row.miss = Math.max(Math.abs(row.dStart), Math.abs(row.dEnd));
        const part = (d, w) => d === 0 ? w + " matches" : w + " " + Math.abs(d) + " days " + (d < 0 ? "early" : "late");
        row.say = row.miss === 0 ? "matches the published window" : part(row.dStart, "start") + ", " + part(row.dEnd, "end") + (row.miss > 7 ? " — off by more than a week" : "");
        miss.push(row.miss);
      } else row.say = row.published ? "published, but not worked out here" : "worked out, but the published calendar has no such window";
      rows.push(row);
    });
  });
  miss.sort((a, b) => a - b);
  const q = f => miss.length ? miss[Math.min(miss.length - 1, Math.floor(f * miss.length))] : null;
  return { rows, summary: { both: miss.length, exact: miss.filter(m => m === 0).length, within7: miss.filter(m => m <= 7).length,
    over7: miss.filter(m => m > 7).length, median: q(0.5), p90: q(0.9), max: miss.length ? miss[miss.length - 1] : null,
    onlyPublished: rows.filter(r => r.published && !r.worked).length, onlyWorked: rows.filter(r => r.worked && !r.published).length } };
}

const API = { REGION_ANCHORS, SOURCES, edge, offsetsFrom, workedOut, compare, _internal: { doy, md, mdNorm, fmt, SPLIT } };
if (typeof window !== "undefined") window.HA_GARDEN_CALFROST = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENCALFROST_END

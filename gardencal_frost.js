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
//   compare(worked, published) → {rows:[{id, name, code, season, worked, published, dStart, dEnd, gaps, miss, say}], summary}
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
      if (a > 365 || b < 1) { skip("worked out, this window would fall wholly " + (b < 1 ? "before Jan 1" : "after Dec 31") + " here, outside the calendar year (" + fmt(o.pub.from) + " – " + fmt(o.pub.to) + " in " + basePack.name + "); not given"); return; }
      if (a > b) { skip("the season here is too short for this window: worked out it would end before it starts (" + fmt(o.pub.from) + " – " + fmt(o.pub.to) + " in " + basePack.name + ")"); return; }
      // the published calendars run Jan 1 – Dec 31 (their first and last columns), so a window can't open before Jan 1 or close
      // after Dec 31 here either: it is cut at the year's edge, and the note says by how many days (2026-12-03: peas, which
      // open Jan 1 in central NC, would otherwise vanish for any place with an earlier spring)
      const cutA = a < 1 ? 1 - a : 0, cutB = b > 365 ? b - 365 : 0;
      const w = { how: o.how, code: o.code, season: o.season, from: md(a + cutA), to: md(b - cutB), sure: "calc", src: "FROSTCALC",
                  rule: { from: o.from, to: o.to, base: basePack.id, pub: o.pub } };
      if (o.wrap) w.wrap = true;
      w.note = "worked out, not a published date: " + basePack.name + " has " + fmt(o.pub.from) + " – " + fmt(o.pub.to) +
               "; kept the same distance from the frost dates: from " + say(o.from, P) + " to " + say(o.to, P);
      if (cutA) w.note += " · starts Jan 1 here: worked out it would open " + cutA + " day" + (cutA === 1 ? "" : "s") + " before New Year, and the calendar's year starts Jan 1";
      if (cutB) w.note += " · ends Dec 31 here: worked out it would run " + cutB + " day" + (cutB === 1 ? "" : "s") + " past New Year, and the calendar's year ends Dec 31";
      if (cutA || cutB) w.cut = true;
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

// compare(worked, published) — how far each worked-out window lands from the published one, crop by crop and code by code.
//   Windows of the same crop and code are matched by OVERLAP (so a window that changed season label at the Jun 15 split still
//   meets its partner); a worked-out window that spans two published ones (bush snap beans: one central window Mar 15 – Sep 30,
//   eastern NC State breaks it at Jun 15 – Jul 31) is one row whose gap counts as a miss; windows that overlap nothing pair up by
//   code and season. miss = the largest of: the start difference, the end difference, the longest run of days inside the
//   window where one side plants and the other doesn't. Over 7 days it says "off by more than a week" in plain words.
function compare(worked, published) {
  const rows = [], miss = [];
  const span = list => list.length ? { from: list[0].from, to: list[list.length - 1].to } : null;
  const over = (x, y) => doy(x.from) <= doy(y.to) && doy(y.from) <= doy(x.to);
  const runs = (from, to, inA, inB) => {     // interior day runs where exactly one side plants: [{from,to,who}]
    const out = []; let cur = null;
    for (let d = from; d <= to; d++) {
      const a = inA(d), b = inB(d), who = a === b ? null : (a ? "worked" : "published");
      if (who && cur && cur.who === who && cur.to === d - 1) cur.to = d; else if (who) { cur = { from: d, to: d, who }; out.push(cur); }
    }
    return out;
  };
  const range = (a, b) => a === b ? fmt(md(a)) : fmt(md(a)) + " – " + fmt(md(b));
  (published.crops || []).forEach(pc => {
    const wc = worked.byId(pc.id);
    const pw = published.windows(pc), ww = wc ? worked.windows(wc) : [];
    const codes = []; pw.concat(ww).forEach(w => { if (codes.indexOf(w.code) < 0) codes.push(w.code); });
    codes.forEach(code => {
      const P = pw.filter(w => w.code === code), W = ww.filter(w => w.code === code);
      const all = P.map(w => ({ w, side: "p" })).concat(W.map(w => ({ w, side: "w" })));
      const grp = all.map((_, i) => i);
      const root = i => grp[i] === i ? i : (grp[i] = root(grp[i]));
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++)
        if (all[i].side !== all[j].side && over(all[i].w, all[j].w)) grp[root(i)] = root(j);
      const groups = {}; all.forEach((x, i) => { (groups[root(i)] = groups[root(i)] || []).push(x); });
      let comps = Object.keys(groups).map(k => ({ p: groups[k].filter(x => x.side === "p").map(x => x.w), w: groups[k].filter(x => x.side === "w").map(x => x.w) }));
      // lone windows that overlap nothing: pair a lone worked one with a lone published one of the same season
      comps.filter(c => c.w.length === 1 && !c.p.length).forEach(c => {
        const m = comps.find(o => o.p.length === 1 && !o.w.length && o.p[0].season === c.w[0].season);
        if (m) { m.w = c.w; c.w = []; }
      });
      comps = comps.filter(c => c.w.length || c.p.length);
      comps.forEach(c => {
        const sort = l => l.slice().sort((x, y) => doy(x.from) - doy(y.from));
        const Ps = sort(c.p), Ws = sort(c.w);
        const season = (Ps[0] || Ws[0]).season;
        const row = { id: pc.id, name: pc.name, code, season, worked: span(Ws), published: span(Ps) };
        if (Ws.length > 1) row.worked.parts = Ws.map(w => ({ from: w.from, to: w.to }));
        if (Ps.length > 1) row.published.parts = Ps.map(w => ({ from: w.from, to: w.to }));
        if (row.worked && row.published) {
          row.dStart = doy(row.worked.from) - doy(row.published.from); row.dEnd = doy(row.worked.to) - doy(row.published.to);
          const inside = l => d => l.some(w => doy(w.from) <= d && d <= doy(w.to));
          const lo = Math.max(doy(row.worked.from), doy(row.published.from)), hi = Math.min(doy(row.worked.to), doy(row.published.to));
          row.gaps = lo <= hi ? runs(lo, hi, inside(Ws), inside(Ps)).map(g => ({ from: md(g.from), to: md(g.to), who: g.who, days: g.to - g.from + 1 })) : [];
          row.miss = Math.max(Math.abs(row.dStart), Math.abs(row.dEnd), row.gaps.reduce((m, g) => Math.max(m, g.days), 0));
          const part = (d, w) => d === 0 ? w + " matches" : w + " " + Math.abs(d) + (Math.abs(d) === 1 ? " day " : " days ") + (d < 0 ? "early" : "late");
          row.say = row.miss === 0 ? "matches the published window" : part(row.dStart, "start") + ", " + part(row.dEnd, "end");
          row.gaps.forEach(g => { row.say += g.who === "worked" ? "; worked out it runs on through " + range(doy(g.from), doy(g.to)) + ", when the published calendar has no planting"
                                                             : "; worked out it leaves out " + range(doy(g.from), doy(g.to)) + ", when the published calendar plants"; });
          if (row.miss > 7) row.say += " — off by more than a week";
          miss.push(row.miss);
        } else row.say = row.published ? "published, but not worked out here" : "worked out, but the published calendar has no such window";
        rows.push(row);
      });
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

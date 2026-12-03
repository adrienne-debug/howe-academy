// GARDENFLOW_START — 🌱 Garden "what comes next" (PLAN_garden_2026-12-01.md §4.6 item 3, step 3 in §5). Her words 2026-12-01:
// "making sure the seeds are started and when they need to be started is going to be the most important thing". When she
// taps ✓ Started and picks the real day, the later steps — up, pot up, harden off, plant out, first picking — are worked out
// from HER date, not the calendar's. Her rules kept here: NC State's dates stay the frame (a seedling is never told to go out
// before NC State's plant-out window opens, or before the family's own changed date); the family's changed dates win (they
// come through the date engine); honest labels (a worked-out date is never shown as NC State's); nothing shaped around one
// family's setup (light shelf or none, heat mat or none, greenhouse of any kind or none).
// Pure functions only: no screen, no database, no timers, no storage, never the clock (today is passed in as "YYYY-MM-DD").
// garden.js loads it on demand, only for a family with at least one planting (GARDENSTEPS 2026-12-01). Node: require() it;
// browser: window.HA_GARDEN_FLOW. The pack(s), the date engine
// (gardenstart.js, HA_GARDEN_START), the family's place (profile) and their saved changes are ARGUMENTS: every window comes
// from the engine's own rowsFor(), every month-day and real-day sum from the engine's helpers.
//
// RESEARCH: GARDEN_research_2026-12-01/research_C_starting.md §1.3 (weeks as a seedling), §1.5 (days to come up, heat-mat
// set points), §1.6 (pot-up, hardening off, the 50 °F floor for warm crops), §1.8 (fall), §3.7 (soil warmth), Part 5.
//
// A PLANTING (saved by the Garden page at garden/plantings/<id>):
//   {crop, year, season, how:"indoors"|"seed"|"plant"|"gh"|"outside" ("direct" = "seed"), key:<the row key she started from>,
//    did:{sown?, up?, potted?, harden?, out?, thinned?, first?, done?: "YYYY-MM-DD"}, ts}
//   how "outside" (GARDENSTEPS 2026-12-01): seed sown outdoors in milk jugs or a cold frame, the seedlings planted out later —
//   framed like seedlings, sprouting counted as in the ground, no hardening off (they are outside already). A greenhouse
//   planting with did.out and no did.sown went into the house as young plants: no sprouting step. did.done is read by the page
//   (finished: the planting drops out of This week); nothing here uses it.
// WHAT A ROW PLANTS, AND WHICH ROW SEEDLINGS GO OUT INTO (GARDENSTEPS 2026-12-01): the engine gives each pack row its calendar
//   code (r.code: S, T, B, C, Tu) and each indoors row the key of the plant row it feeds (r.feeds); they are read first. Rows
//   without them (an older engine, greenhouse rows) fall back to the note's words and the order of the rows, as before —
//   test_garden_flow.js proves both give the same dates for every crop.
// A STEP: {step, act, from:"YYYY-MM-DD", to:"YYYY-MM-DD", sure, src?, note, done?:"YYYY-MM-DD", num?, frame?, ready?, hold?,
//          outside?, words?}
//   step   sprout | potup | harden | plantout | thin | harvest (always in that order)
//   sure   calc (worked out from numbers) | guess (a rule of thumb, said so in the note) | yours (a day she recorded).
//          Never "ncs": NC State gives windows and day counts, never the date of THIS planting.
//   num    the number a date was worked out from: {v, sure, src} — e.g. NC State's "75–85" days is {v:"75–85", sure:"ncs"}.
//   words  instead of from/to, when the honest answer is not a date (asparagus: "first picking in 2029").
//
// RULES OF THUMB CHOSEN HERE (every one is "guess" and its note says so):
//   pot up    tomato-family seedlings (Solanaceae) more than 6 weeks old at plant-out, 3–5 weeks after sowing (research C
//             §1.6 [I]: "pot up tomato/pepper/eggplant if > 6 wk from set-out; brassicas, lettuce and cucurbits usually stay
//             in the cell"; the 3–5 weeks is mine: when the first true leaves fill the cell).
//   plant-out window length when the seedling is ready before the window opens: the first two weeks of the window.
//   thin      seed sown in the ground, when NC State (or the pack) gives a spacing and the crop is not a pea or bean (big seed
//             is sown at its spacing): 1–2 weeks after it comes up, when the first true leaves show.
//   short days in a greenhouse: days under 10 hours of light do not count toward days to harvest (research C §0.1, §2.a: growth
//             nearly stops), so no picking date falls inside that stretch.
//   a check step (sprout, pot up, thin) that nobody recorded is taken as done 7 days after its window ends.
// Hardening off 7–14 days with a 50 °F night floor for warm crops is research C's app default built from opened sources
// (NC State 5–7 d, Minnesota ~2 wk, Utah State ≥2 wk and 45–50 °F): "calc".

(function () {
"use strict";

const STEPS = ["sprout", "potup", "harden", "plantout", "thin", "harvest"];
const SURES = ["calc", "guess", "yours"];
const DID_OF = { sprout: "up", potup: "potted", harden: "harden", plantout: "out", thin: "thinned", harvest: "first" };
const CHECK_GRACE = 7;               // a check step nobody recorded is taken as done this many days after it ends
const SOON = 7;                      // nextStep: "soon" = starts within 7 days
const EMERGE_COLS = [50, 59, 68, 77, 86];
const ROOM = [59, 68];               // "room temperature": a cool room to a warm one, °F (the Harrington columns)

// ── small helpers on top of the engine ──
function more(crop) { return (crop && crop.more) || {}; }
function val(x) { return x && typeof x === "object" && "v" in x ? x.v : x; }
function engine(START) {
  if (!START || typeof START.rowsFor !== "function" || typeof START.isoDay !== "function") return null;
  const S = START;
  const day = iso => S.isoDay(iso);
  const iso = n => S.dayIso(n);
  const year = n => +iso(n).slice(0, 4);
  const md = n => iso(n).slice(5);
  const fmt = n => S.mdFmt(md(n));
  const leap = y => !isNaN(S.isoDay(y + "-02-29"));
  // one occurrence of a month-day row that opens in year y → {s, e} whole days ("02-28" ends Feb 29 in a leap year:
  // NC State's "end of February", the engine's own reading)
  function occ(r, y) {
    const f = S.mdNorm(r.from), t = S.mdNorm(r.to);
    if (!f || !t) return null;
    const ey = S.mdToDoy(f) > S.mdToDoy(t) ? y + 1 : y;
    const tt = t === "02-28" && leap(ey) ? "02-29" : t;
    return { s: day(y + "-" + f), e: day(ey + "-" + tt) };
  }
  function occs(r, aroundDay) { const y = year(aroundDay), o = []; for (let k = y - 2; k <= y + 2; k++) { const x = occ(r, k); if (x) o.push(x); } return o; }
  function range(a, b) {               // "Mar 1 – 15", "Feb 26 – Mar 1", "Dec 30, 2026 – Jan 3, 2027" when the year turns
    if (a === b) return fmt(a);
    const ya = year(a), yb = year(b);
    if (ya !== yb) return fmt(a) + ", " + ya + " – " + fmt(b) + ", " + yb;
    if (md(a).slice(0, 2) === md(b).slice(0, 2)) return fmt(a) + " – " + +md(b).slice(3);
    return fmt(a) + " – " + fmt(b);
  }
  return { S, day, iso, year, md, fmt, occ, occs, range };
}
// "70–80" → [70, 80] · "33" → [33, 33] · "2 years" → {n:[2,2], unit:"year"} · "6–8 months" → {n:[6,8], unit:"month"}
function parseDays(s) {
  s = String(s == null ? "" : s).trim();
  let m = /^(\d+)\s*(?:[–-]\s*(\d+))?$/.exec(s);
  if (m) return { days: [+m[1], +(m[2] || m[1])] };
  m = /^(\d+)\s*(?:[–-]\s*(\d+))?\s*(year|month)s?$/i.exec(s);
  if (m) return { n: [+m[1], +(m[2] || m[1])], unit: m[3].toLowerCase() };
  return null;
}
// what a plant row plants, from the engine's row note ("transplants", "sets or transplants", "crowns", "tubers", "slips",
// "cloves"; the engine adds ". Before planting: …" and " · play it safe…" after it)
function rowKind(r) { return String((r && r.note) || "").split(/\.\s|·/)[0].trim(); }
const SEEDLING_KINDS = ["transplants", "sets or transplants"];
const KIND_CODE = { "transplants": "T", "sets or transplants": "B", "crowns": "C", "tubers": "Tu", "slips": "T", "cloves": "B" };
const CODE_KIND = ["T", "B", "C", "Tu"];
// is this a plant row that home-grown seedlings go out into? By its code (T or B, and the crop is not grown from slips or
// cloves), else by the note's words.
function isSeedlingRow(r, veg) {
  if (r && CODE_KIND.indexOf(r.code) >= 0) return (r.code === "T" || r.code === "B") && !veg;
  return SEEDLING_KINDS.indexOf(rowKind(r)) >= 0;
}
function keyBase(k) { return String(k || "").replace(/-(kept\d+|unheatedcover|unheated)$/, ""); }
function keyOrdinal(k) { const m = /-(\d+)$/.exec(keyBase(k)); return m ? +m[1] : 1; }

// ── days to harvest: NC State's figure by code, or the extra pack's single figure ──
//   basis "T" (from transplanting) | "S" (from seed) | a code (B, C, Tu). → {v, days?:[a,b], n?, unit?, sure, src, code, note?}
function daysFor(crop, basis) {
  const nd = crop && crop.ncs && crop.ncs.days;
  if (nd) {
    const order = basis === "S" ? ["S"] : basis === "T" ? ["T", "B"] : [basis, "T", "B", "Tu", "C"];
    for (let i = 0; i < order.length; i++) {
      const c = order[i]; if (!nd[c]) continue;
      const p = parseDays(nd[c]); if (!p) continue;
      const out = Object.assign({ v: nd[c], sure: "ncs", src: "NCS", code: c }, p);
      if (basis === "T" && c === "B") out.note = "NC State's " + nd[c] + " days are for sets (B); it gives no separate figure for home-grown transplants";
      return out;
    }
    return null;
  }
  const d = crop && crop.days;                      // the extra pack: one figure, its basis not always stated
  if (!d || !val(d)) return null;
  const p = parseDays(val(d)); if (!p) return null;
  const fromT = (more(crop).start && val(more(crop).start) === "indoors") || /transplant/i.test(d.note || "");
  if ((basis === "S") === fromT) return null;       // the figure counts from the other end: don't guess the difference
  return Object.assign({ v: val(d), sure: d.sure || "guess", src: d.src || "", code: fromT ? "T" : "S" }, p);
}

// ── days to come up (more.emerge: Harrington's columns at 50/59/68/77/86 °F) ──
function nearestCol(em, t) {
  let best = null;
  EMERGE_COLS.forEach(c => { const v = em[String(c)]; if (typeof v !== "number") return; if (best === null || Math.abs(c - t) < Math.abs(best - t)) best = c; });
  return best;
}
function emergeAt(em, cols) { const v = cols.map(c => em[String(c)]).filter(x => typeof x === "number"); return v.length ? [Math.round(Math.min.apply(null, v)), Math.round(Math.max.apply(null, v))] : null; }
// indoors: on a heat mat at its set point when the crop needs one ("yes") and the family has one (or we don't know); else a
// room at about 59–68 °F. → {days:[a,b], said, sure, src} | null
function sproutIndoors(crop, has) {
  const m = more(crop), em = val(m.emerge);
  if (!em || typeof em !== "object") return null;
  const hm = m.heatMat || {}, need = val(hm) === "yes", set = hm.setF;
  const matOk = !(has && typeof has === "object" && has.mat === false);
  const roomCols = [nearestCol(em, ROOM[0]), nearestCol(em, ROOM[1])].filter(c => c !== null);
  const room = emergeAt(em, roomCols);
  if (need && Array.isArray(set) && matOk) {
    const cols = [nearestCol(em, set[0]), nearestCol(em, set[1])].filter(c => c !== null);
    const d = emergeAt(em, cols);
    if (d) return { days: d, said: "on a heat mat at about " + set[0] + "–" + set[1] + "°F (assumed: the soil " + cols.filter((c, i, a) => a.indexOf(c) === i).join(" and ") + "°F columns)", sure: m.emerge.sure, src: m.emerge.src };
  }
  if (!room) return null;
  let said = "at room temperature, about " + ROOM[0] + "–" + ROOM[1] + "°F (assumed)";
  if (need) said += "; a heat mat" + (Array.isArray(set) ? " at " + set[0] + "–" + set[1] + "°F" : "") + " is needed for good sprouting" + (matOk ? "" : " and would make it faster");
  else if (val(hm) === "optional" || val(hm) === "mild") said += Array.isArray(set) ? "; a heat mat at " + set[0] + "–" + set[1] + "°F can make it a little faster" : "";
  return { days: room, said, sure: m.emerge.sure, src: m.emerge.src };
}
// in the ground: the soil temperature is not known here, and the research gives no soil temperatures by month, so: the days
// at the crop's best soil warmth, up to the days in cool soil (the coolest tested column at or above the start of its good
// range — research C §3.7's "slow — expect N days"), and it says so.
function sproutInGround(crop) {
  const m = more(crop), em = val(m.emerge), g = val(m.germ) || {};
  if (!em || typeof em !== "object") return null;
  const optT = typeof g.opt === "number" ? g.opt : Array.isArray(g.best) ? (g.best[0] + g.best[1]) / 2 : null;
  const lo = Array.isArray(g.best) ? g.best[0] : typeof g.min === "number" ? g.min : null;
  if (optT === null) {
    const d = emergeAt(em, EMERGE_COLS);
    return d ? { days: d, said: "across the soil temperatures tested (the soil's warmth isn't known here)", sure: m.emerge.sure, src: m.emerge.src } : null;
  }
  const oc = nearestCol(em, optT);
  const cool = EMERGE_COLS.filter(c => typeof em[String(c)] === "number" && (lo === null || c >= lo) && c <= oc)[0];
  const cols = [oc, cool].filter(c => c != null);
  const d = emergeAt(em, cols); if (!d) return null;
  const said = "the soil's warmth isn't known here: about " + Math.round(em[String(oc)]) + " days near the best soil warmth (" + oc + "°F)"
    + (cool != null && cool !== oc ? ", about " + Math.round(em[String(cool)]) + " days in cool soil (" + cool + "°F)" : "");
  return { days: d, said, sure: m.emerge.sure, src: m.emerge.src };
}

// ── the rows this planting lives in (all from the engine; greenhouse rows through opts.moreRows, as thisWeek takes them) ──
function allRows(E, crop, pack, profile, changes, opts) {
  profile = profile || E.S.profileDefault(pack);
  let rows = E.S.rowsFor(crop, pack, profile, changes || {});
  if (opts && typeof opts.moreRows === "function") { const x = opts.moreRows(crop, pack, profile, changes || {}); if (Array.isArray(x)) rows = rows.concat(x); }
  return rows;
}
function findRow(rows, key) {
  if (!key) return null;
  return rows.filter(r => r.key === key)[0] || rows.filter(r => keyBase(r.key) === keyBase(key))[0] || null;
}
// seedling plant-out rows (transplants, or sets-or-transplants) of a season, in the engine's own pairing order (by `from`):
// the engine numbers its indoors rows in that same order, so indoors-<season>-N plants out into the Nth of these.
function seedlingPlantRows(E, rows, season, veg) {
  return rows.filter(r => r.place === "plant" && (!season || r.season === season) && isSeedlingRow(r, veg))
    .sort((a, b) => E.S.mdToDoy(a.from) - E.S.mdToDoy(b.from));
}
// the indoors row that feeds a plant row: by r.feeds when the engine gave it, else by order
function indoorsRowFor(E, rows, plantRow, veg) {
  const ind = rows.filter(r => r.place === "indoors");
  if (ind.some(r => r.feeds)) return ind.filter(r => r.feeds === plantRow.key)[0] || null;
  const list = seedlingPlantRows(E, rows, plantRow.season, veg), i = list.indexOf(plantRow);
  if (i < 0) return null;
  return rows.filter(r => r.place === "indoors" && r.season === plantRow.season && keyOrdinal(r.key) === i + 1)[0] || null;
}

function startDay(E, planting) {
  const d = planting.did || {};
  const h = planting.how === "direct" ? "seed" : planting.how;
  const first = h === "plant" ? (d.out || d.sown) : (d.sown || d.out);
  const n = first ? E.day(first) : NaN;
  return isNaN(n) ? null : n;
}
function did(E, planting, k) { const v = planting && planting.did && planting.did[k]; const n = v ? E.day(v) : NaN; return isNaN(n) ? null : n; }

// short days (under 10 hours): opts.shortDays {from, to} "MM-DD", or opts.GH.shortDays(profile.lat) (gardengh.js)
function shortDaysOf(opts, profile) {
  if (opts && opts.shortDays && opts.shortDays.from && opts.shortDays.to) return opts.shortDays;
  if (opts && opts.GH && typeof opts.GH.shortDays === "function" && profile && typeof profile.lat === "number") return opts.GH.shortDays(profile.lat);
  return null;
}
function isShort(E, sd, n) {
  const a = E.S.mdToDoy(sd.from), b = E.S.mdToDoy(sd.to), x = E.S.mdToDoy(E.md(n));
  return a <= b ? (x >= a && x <= b) : (x >= a || x <= b);
}
// count k growing days from day n, skipping short days → the day reached
function growDays(E, sd, n, k) { let d = n, got = 0, guard = 0; while (got < k && guard < 1000) { d++; guard++; if (!isShort(E, sd, d)) got++; } return d; }

// ── stepsFor ──
// stepsFor(planting, crop, pack, START, profile?, changes?, opts?) →
//   {crop, name, emoji, how, start, steps:[STEP…], unknown:[{step, why}], notes:[…], unusual?, next?, error?}
//   changes   this crop's saved changes {[key]: {from, to}} (garden/dates/<cropId>), passed straight to the engine
//   opts.has  what the family has (garden/place.has): {mat:false} = no heat mat (sprouting is counted at room temperature)
//   opts.moreRows (crop, pack, profile, changes) → more rows of the engine's shape (gardengh.js's greenhouse rows, with the
//             family's level-keyed changes applied by the caller), needed for how:"gh"
//   opts.shortDays {from, to} or opts.GH (gardengh.js): the days under 10 hours, for crops that grow on in a greenhouse
function stepsFor(planting, crop, pack, START, profile, changes, opts) {
  opts = opts || {};
  const out = { crop: crop ? crop.id : (planting && planting.crop) || null, name: crop ? crop.name : "", emoji: (crop && crop.emoji) || "",
    how: null, start: null, steps: [], unknown: [], notes: [] };
  const E = engine(START);
  if (!E) { out.error = "the date engine (gardenstart.js) is needed"; return out; }
  if (!planting || !crop) { out.error = "no planting or no crop"; return out; }
  profile = profile || E.S.profileDefault(pack);
  const how = planting.how === "direct" ? "seed" : planting.how;
  out.how = how;
  const sown = startDay(E, planting);
  if (sown === null) { out.error = "the planting has no real start day (did.sown or did.out, YYYY-MM-DD)"; return out; }
  out.start = E.iso(sown);
  const rows = allRows(E, crop, pack, profile, changes, opts);
  const info = E.S.startInfo(crop, pack);
  const named = findRow(rows, planting.key);
  const unknown = (step, why) => out.unknown.push({ step, why });
  const push = s => { out.steps.push(s); return s; };
  const doneOn = step => did(E, planting, DID_OF[step]);
  const veg = info.cls === "vegetative";

  if (how === "indoors" || how === "gh" || how === "outside") {
    const outside = how === "outside";
    const plantedIn = (how === "gh" || how === "indoors") && did(E, planting, "sown") === null && did(E, planting, "out") !== null;
    // the frame: which plant-out row these seedlings go out into
    let frameRow = null, inHouse = false, winterHouse = false, seedFrame = false;
    if (how === "gh") {
      if (!named) { unknown("plantout", "no greenhouse row " + (planting.key || "(none named)") + " for this crop: the greenhouse rows (gardengh.js) are needed through opts.moreRows"); }
      else if (named.act === "plant") { frameRow = named; inHouse = true; }
      else if (named.act === "sow" && named.season === "winter") { winterHouse = true; }
      // a greenhouse sowing, grow-on or hardening row: the seedlings go out into the garden, framed like indoors seedlings
    } else if (named && named.place === "indoors") {
      if (named.feeds) frameRow = rows.filter(r => r.key === named.feeds)[0] || null;
      else { const plants = seedlingPlantRows(E, rows, named.season, veg); frameRow = plants[keyOrdinal(named.key) - 1] || null; }
    } else if (outside) {
      // sown outdoors (jugs, a cold frame): the first seedling plant-out window still open after the sowing, any season
      let best = null;
      seedlingPlantRows(E, rows, null, veg).forEach(r => { const o = E.occs(r, sown).filter(x => x.e >= sown)[0]; if (o && (!best || o.s < best.s)) best = { r, s: o.s }; });
      frameRow = best ? best.r : null;
    }
    if (info.cls === "direct" && how === "indoors") out.unusual = crop.name + " are usually sown straight into the garden (" + (info.why || "") + "), so starting them indoors is unusual. The steps below are worked out where the numbers allow.";
    if (info.cls === "vegetative" && how === "indoors") out.unusual = crop.name + " are " + (info.why || "not grown from seed") + "; there are no seedling steps to work out.";
    if (!frameRow && !winterHouse && how === "indoors" || (how === "gh" && named && !inHouse && !winterHouse)) {
      // no row named (or a greenhouse seedling row): the season's first seedling plant row
      const season = planting.season || (named && named.season !== "winter" ? named.season : null);
      const list = seedlingPlantRows(E, rows, season, veg);
      frameRow = list[0] || null;
      if (!frameRow && info.cls === "direct") {        // a direct crop started indoors: NC State's seed window is where it can go
        frameRow = rows.filter(r => r.place === "seed" && (!season || r.season === season)).sort((a, b) => E.S.mdToDoy(a.from) - E.S.mdToDoy(b.from))[0] || null;
        if (frameRow) seedFrame = true;
      }
    }
    if (info.cls === "vegetative" && how === "indoors") frameRow = null;

    // 1 · sprout
    const sp = info.cls === "vegetative" || plantedIn ? null : outside ? sproutInGround(crop) : sproutIndoors(crop, opts.has);
    let upDay = doneOn("sprout");
    if (sp) {
      const s = push({ step: "sprout", act: "watch for sprouts", from: E.iso(sown + sp.days[0]), to: E.iso(sown + sp.days[1]), sure: "calc",
        src: sp.src, num: { v: sp.days[0] === sp.days[1] ? String(sp.days[0]) : sp.days[0] + "–" + sp.days[1], sure: sp.sure, src: sp.src },
        note: "Up in about " + (sp.days[0] === sp.days[1] ? sp.days[0] : sp.days[0] + "–" + sp.days[1]) + " days " + sp.said + "." });
      if (upDay !== null) s.done = E.iso(upDay);
    } else if (info.cls !== "vegetative" && !plantedIn) unknown("sprout", "no days-to-come-up figure for " + crop.name.toLowerCase() + " (more.emerge)");
    // the seedling's clock: from sowing, or later when it came up later than expected
    const eff = upDay !== null && sp ? Math.max(sown, upDay - sp.days[0]) : sown;

    // 2 · weeks as a seedling → ready
    const wk = more(crop).weeks && Array.isArray(val(more(crop).weeks)) ? more(crop).weeks : null;
    const wkv = wk ? val(wk) : null;
    if (!wkv && !winterHouse && info.cls !== "vegetative" && !plantedIn) unknown("plantout", "no weeks-as-a-seedling figure for " + crop.name.toLowerCase() + " (more.weeks)");
    const rE = wkv ? eff + 7 * wkv[0] : null, rL = wkv ? eff + 7 * wkv[1] : null;

    // 3 · plant-out, framed by the engine's row (NC State's window, the family's dates, or play-it-safe)
    let po = null;
    const outDay = doneOn("plantout");
    if (winterHouse) {
      // sown in the greenhouse to grow there: no plant-out
    } else if (outDay !== null) {
      po = push({ step: "plantout", act: inHouse ? "plant into the greenhouse" : "plant out", from: E.iso(outDay), to: E.iso(outDay), sure: "yours", done: E.iso(outDay),
        note: (inHouse ? "Planted into the greenhouse" : "Planted out") + " " + E.fmt(outDay) + "." });
      po._from = outDay; po._to = outDay;
    } else if (frameRow && wkv) {
      const fo = E.occs(frameRow, sown).filter(o => o.e >= sown)[0];
      const frame = { key: frameRow.key, from: frameRow.from, to: frameRow.to, sure: frameRow.sure, start: E.iso(fo.s), end: E.iso(fo.e) };
      if (frameRow.orig) frame.orig = frameRow.orig;
      const whose = frameRow.sure === "yours" ? "your plant-out dates" : frameRow.sure === "ncs" ? "NC State's window" : (frameRow.note && /play it safe/.test(frameRow.note) ? "play it safe" : "the plant-out window");
      if (rE > fo.e) {
        // ready only after the window closes: say so kindly, and give the next chance
        const nx = nextChance(E, rows, rE, frameRow, veg);
        let note = "These will be ready about " + E.fmt(rE) + ", after " + whose + " closes on " + E.fmt(fo.e) + ".";
        if (nx && nx.fits) {
          po = push({ step: "plantout", act: "plant out", from: E.iso(Math.max(rE, nx.s)), to: E.iso(Math.min(nx.e, Math.max(rL, Math.max(rE, nx.s) + 14))), sure: "calc",
            src: nx.row.src, frame: { key: nx.row.key, from: nx.row.from, to: nx.row.to, sure: nx.row.sure, start: E.iso(nx.s), end: E.iso(nx.e) },
            ready: E.iso(rE), note: note + " They fit the " + nx.row.season + " window instead (" + E.range(nx.s, nx.e) + "): plant out then." });
          po._from = E.day(po.from); po._to = E.day(po.to);
        } else {
          if (nx) note += " Next chance: " + (nx.sow ? "start again " + E.range(nx.sow.s, nx.sow.e) + " for planting out " : "plant out ") + E.range(nx.s, nx.e) + " (" + nx.row.season + ").";
          else note += " There is no later plant-out window for " + crop.name.toLowerCase() + " in the calendar.";
          push({ step: "plantout", act: "plant out", from: E.iso(rE), to: E.iso(rL), sure: "calc", outside: true, ready: E.iso(rE), frame, note,
            next: nx ? { key: nx.row.key, season: nx.row.season, start: E.iso(nx.s), end: E.iso(nx.e), sow: nx.sow ? { key: nx.sow.row.key, start: E.iso(nx.sow.s), end: E.iso(nx.sow.e) } : null } : null });
          out.next = out.steps[out.steps.length - 1].next;
          out.notes.push("No harvest date: planted after " + whose + " closes, " + crop.name.toLowerCase() + " may not finish before the weather turns.");
        }
      } else {
        const from = Math.max(rE, fo.s), to = Math.min(fo.e, Math.max(rL, from + 14));
        const held = rL < fo.s;                          // past even the long end of its weeks before the window opens
        const verbP = inHouse ? "plant into the greenhouse" : "plant out";
        const moved = frameRow.orig ? ", moved from " + E.S.mdFmt(frameRow.orig.from) : "";
        const age = d => Math.round((d - eff) / 7);
        let note;
        if (held) {
          note = "Ready about " + E.fmt(rE) + "; hold until " + E.fmt(fo.s) + " (" + whose + moved + "). "
            + "Holding means keeping them growing where they are — under the lights, watered and fed lightly"
            + (fo.s - rL > 14 ? ", potted up into bigger pots if the roots fill the cell, and kept a little cooler to slow them down" : "")
            + ". Then " + verbP + " in the first two weeks of the window if you can (a rule of thumb): " + E.range(from, to) + ".";
        } else if (rE < fo.s) {
          note = "Ready from about " + E.fmt(rE) + "; " + whose + moved + " opens " + E.fmt(fo.s) + ", so " + verbP + " " + E.range(from, to) + ", when they are about " + age(from) + "–" + age(to) + " weeks old.";
        } else note = verbP.charAt(0).toUpperCase() + verbP.slice(1) + " " + E.range(from, to) + ", when they are about " + age(from) + "–" + age(to) + " weeks old, inside " + whose + moved + " (" + E.range(fo.s, fo.e) + ").";
        po = push({ step: "plantout", act: inHouse ? "plant into the greenhouse" : "plant out", from: E.iso(from), to: E.iso(to), sure: "calc", src: wk.src,
          num: { v: wkv[0] + "–" + wkv[1] + " weeks", sure: wk.sure, src: wk.src }, frame, ready: E.iso(rE), note });
        if (held) po.hold = E.iso(fo.s);
        if (seedFrame) po.note += " NC State gives only seed dates for " + crop.name.toLowerCase() + "; its seed window is used as the plant-out window.";
        po._from = from; po._to = to;
      }
    } else if (!frameRow && !winterHouse && info.cls !== "vegetative") {
      unknown("plantout", "no plant-out window for " + crop.name.toLowerCase() + " in this pack that the date engine can read");
    }

    // 4 · pot up (rule of thumb): tomato-family seedlings older than 6 weeks at plant-out
    if (po && crop.family === "Solanaceae" && po._from - sown > 42) {
      const s = push({ step: "potup", act: "pot up", from: E.iso(eff + 21), to: E.iso(eff + 35), sure: "guess", src: "resC",
        note: "Move each seedling to a pot 1–2 inches wider when its leaves overlap or roots fill the cell (Minnesota, Utah State). Research C's rule of thumb: tomato-family seedlings more than 6 weeks old at plant-out get potted up; 3–5 weeks after sowing is my guess for when." });
      const pd = doneOn("potup"); if (pd !== null) { s.done = E.iso(pd); s.from = s.to = s.done; s.sure = "yours"; }
    }

    // 5 · harden off: begin 7–14 days before plant-out
    if (outside && po && !po.done) out.notes.push("Already outdoors, so no hardening off is needed.");
    if (!outside && (po && !po.done || po && did(E, planting, "harden") !== null)) {
      const hd = doneOn("harden");
      const sproutEnd = sp ? sown + sp.days[1] : sown;
      let a = po._from - 14, b = po._from - 7;
      if (a <= sproutEnd) a = sproutEnd + 1; if (b < a) b = a;
      const warm = crop.cool === false;
      const s = push({ step: "harden", act: "begin hardening off", from: E.iso(a), to: E.iso(b), sure: "calc", src: "resC",
        note: "Begin 7–14 days before planting " + (inHouse ? "into the greenhouse" : "out") + ": a few hours outside in shade and shelter, a little more sun and wind each day." + (warm ? " Warm-season plants: bring them in if the night will drop below 50°F." : " Cool-season plants take cool nights; bring them in for a hard freeze.") + (inHouse ? " Going into a greenhouse is a smaller step down, so a few days may be enough." : "") });
      if (hd !== null) { s.done = E.iso(hd); s.from = s.to = s.done; s.sure = "yours"; }
    }

    // 6 · first picking
    if (!po && !winterHouse && info.cls !== "vegetative" && !out.steps.some(s => s.outside)) unknown("harvest", "no plant-out date to count from");
    if (how === "gh" && named && !inHouse && !winterHouse) out.notes.push("Seedlings raised in the greenhouse are framed by the garden's plant-out window. If they are for planting into the greenhouse itself, start the planting from the greenhouse's planting row instead.");
    if (po && po._from != null) harvestStep(E, out, crop, po._from, po._to, "T", inHouse ? shortDaysOf(opts, profile) : null, inHouse, doneOn("harvest"));
    if (winterHouse) {
      // sown in the house to grow there: days from seed, short days not counted
      harvestStep(E, out, crop, sown, sown, "S", shortDaysOf(opts, profile), true, doneOn("harvest"),
        named && named.src === "JSSWIN" ? "Johnny's chart is timed for plants to reach picking size around the last 10-hour day and be picked slowly through the winter." : "");
    }
  } else if (how === "seed") {
    if (info.indoorsOnly) out.unusual = crop.name + ": NC State says grow these from transplants and don't seed them in the garden. The steps below follow the seed anyway.";
    if (info.cls === "vegetative") out.unusual = crop.name + " are " + (info.why || "not grown from seed") + ".";
    const sp = sproutInGround(crop);
    const upDay = doneOn("sprout");
    let sproutEndDay = null;
    if (sp) {
      const s = push({ step: "sprout", act: "watch for sprouts", from: E.iso(sown + sp.days[0]), to: E.iso(sown + sp.days[1]), sure: "calc", src: sp.src,
        num: { v: sp.days[0] === sp.days[1] ? String(sp.days[0]) : sp.days[0] + "–" + sp.days[1], sure: sp.sure, src: sp.src },
        note: "Up in about " + (sp.days[0] === sp.days[1] ? sp.days[0] : sp.days[0] + "–" + sp.days[1]) + " days: " + sp.said + "." });
      if (upDay !== null) s.done = E.iso(upDay);
      sproutEndDay = upDay !== null ? upDay : sown + sp.days[1];
    } else unknown("sprout", "no days-to-come-up figure for " + crop.name.toLowerCase() + " (more.emerge)");
    // thin (rule of thumb)
    const space = (crop.ncs && crop.ncs.space) || (crop.space && crop.space.inRow && val(crop.space.inRow)) || null;
    // GARDENOWN 2026-12-02: whose spacing it is goes by where the number came from (every NC State crop has ncs.space, so for the
    // packs this is what "crop.ncs" said before); a family's own crop can keep NC State's other figures and carry its own spacing.
    const sN = !!(crop.ncs && crop.ncs.space), mine = !sN && crop.space && crop.space.inRow && crop.space.inRow.sure === "yours";
    if (crop.family !== "Fabaceae" && space && /\d/.test(String(space))) {
      if (sp) {
        const base = upDay !== null ? upDay : null;
        const a = base !== null ? base + 7 : sown + sp.days[0] + 7, b = base !== null ? base + 14 : sown + sp.days[1] + 14;
        const ts = push({ step: "thin", act: "thin", from: E.iso(a), to: E.iso(b), sure: "guess", src: sN ? "NCS" : (crop.space.inRow.src || ""),
          num: { v: String(space) + " in", sure: sN ? "ncs" : (crop.space.inRow.sure || "guess"), src: sN ? "NCS" : (crop.space.inRow.src || "") },
          note: "Thin to about " + space + " inches apart (" + (sN ? "NC State's spacing" : mine ? "your spacing" : "the pack's spacing") + ") when the first true leaves show — a rule of thumb: about 1–2 weeks after they come up. Snip extras at the soil rather than pulling." });
        const td = doneOn("thin"); if (td !== null) { ts.done = E.iso(td); ts.from = ts.to = ts.done; ts.sure = "yours"; }
      } else unknown("thin", "no days-to-come-up figure, so no thinning date");
    }
    harvestStep(E, out, crop, sown, sown, "S", null, false, doneOn("harvest"));
  } else if (how === "plant") {
    const code = named ? (CODE_KIND.indexOf(named.code) >= 0 ? named.code : (KIND_CODE[rowKind(named)] || "T")) : "T";
    const pd = sown;
    const s = { step: "plantout", act: "plant", from: E.iso(pd), to: E.iso(pd), sure: "yours", done: E.iso(pd), note: "Planted " + E.fmt(pd) + "." };
    push(s);
    harvestStep(E, out, crop, pd, pd, code, null, false, doneOn("harvest"));
  } else {
    out.error = "unknown how: " + planting.how;
  }

  out.steps.sort((a, b) => STEPS.indexOf(a.step) - STEPS.indexOf(b.step));
  out.steps.forEach(s => { delete s._from; delete s._to; });
  return out;
}

// the next chance after a seedling missed its window: the earliest seedling plant-out window (any season) still open on or
// after `ready`. fits = the seedling itself can go into it (it opens within 4 weeks of being ready — a guess); otherwise
// `sow` = the engine's indoors row that feeds it, to start again.
function nextChance(E, rows, ready, missedRow, veg) {
  let best = null;
  seedlingPlantRows(E, rows, null, veg).forEach(r => {
    E.occs(r, ready).forEach(o => {
      if (o.e < ready || (r === missedRow && o.s <= ready && o.e < ready)) return;
      if (!best || o.s < best.s) best = { row: r, s: o.s, e: o.e };
    });
  });
  if (!best) return null;
  best.fits = best.s <= ready + 28 && best.e >= ready;
  if (!best.fits) {
    const ir = indoorsRowFor(E, rows, best.row, veg);
    if (ir) {
      const o = E.occs(ir, best.s).filter(x => x.s < best.s).sort((a, b) => b.s - a.s)[0];
      if (o) best.sow = { row: ir, s: o.s, e: o.e };
    }
  }
  return best;
}

// first picking: about plant-out (or sowing) + the days figure. In a greenhouse, short days don't count.
function harvestStep(E, out, crop, a, b, basis, sd, inHouse, doneDay, extra) {
  const d = daysFor(crop, basis);
  if (!d) {
    out.unknown.push({ step: "harvest", why: "no days-to-harvest figure " + (basis === "S" ? "from seed" : "from planting out") + " for " + crop.name.toLowerCase() });
    return null;
  }
  const num = { v: d.v, sure: d.sure, src: d.src, code: d.code };
  if (d.unit) {                                   // "2 years", "6–8 months": words, no made-up date
    const y = E.year(a);
    let words;
    if (d.unit === "year") words = "First picking in " + (d.n[0] === d.n[1] ? y + d.n[0] : (y + d.n[0]) + "–" + (y + d.n[1])) + " (" + d.v + " after planting, NC State).";
    else {
      const m0 = E.S.mdFmt(E.md(a + Math.round(d.n[0] * 30.4))).split(" ")[0], m1 = E.S.mdFmt(E.md(b + Math.round(d.n[1] * 30.4))).split(" ")[0];
      words = "First harvest about " + d.v + " after planting (around " + (m0 === m1 ? m0 : m0 + "–" + m1) + ").";
    }
    const s = { step: "harvest", act: "first picking", words, sure: "calc", src: d.src, num, note: words + (extra ? " " + extra : "") };
    if (doneDay !== null) { s.done = E.iso(doneDay); s.from = s.to = s.done; s.sure = "yours"; }
    out.steps.push(s);
    return s;
  }
  let f = a + d.days[0], t = b + d.days[1], note = "";
  if (sd) {
    const f2 = growDays(E, sd, a, d.days[0]), t2 = growDays(E, sd, b, d.days[1]);
    if (f2 !== f || t2 !== t) note = " Days under 10 hours (" + E.S.mdFmt(sd.from) + " – " + E.S.mdFmt(sd.to) + ") are not counted: growth nearly stops then, so no picking date is promised inside them (a rule of thumb).";
    f = f2; t = t2;
  }
  const s = { step: "harvest", act: "first picking", from: E.iso(f), to: E.iso(t), sure: note ? "guess" : "calc", src: d.src, num,
    note: "First picking about " + E.range(f, t) + ": " + (basis === "S" ? "sowing" : "planting " + (inHouse ? "in" : "out")) + " + " + d.v + " days (" + (d.sure === "ncs" ? "NC State" : d.src) + "; about — weather and variety move it)."
      + (d.note ? " " + d.note + "." : "") + (inHouse ? " Grown on in the greenhouse" + (+E.md(t).slice(0, 2) >= 5 && +E.md(f).slice(0, 2) <= 9 ? "; from May the house runs hot and needs shade and venting" : "") + "." : "") + note + (extra ? " " + extra : "") };
  if (doneDay !== null) { s.done = E.iso(doneDay); s.sure = "yours"; }
  out.steps.push(s);
  return s;
}

// ── nextStep(planting, crop, pack, START, profile, changes, todayISO, opts?) → the one step that matters now:
//   {step, status:"due"|"soon"|"waiting"|"late", daysUntil?, daysLeft?, daysLate?, line} | null (everything done)
//   due = today inside its dates · soon = starts within 7 days · waiting = later · late = its dates have passed and nothing is
//   recorded. A check step (sprout, pot up, thin) nobody recorded counts as done 7 days after it ends; a step after a recorded
//   one is never held up by an unrecorded earlier one.
function nextStep(planting, crop, pack, START, profile, changes, todayISO, opts) {
  const E = engine(START); if (!E) return null;
  const T = E.day(todayISO); if (isNaN(T)) return null;
  const r = stepsFor(planting, crop, pack, START, profile, changes, opts);
  return pickNext(E, r, T);
}
function pickNext(E, r, T) {
  if (!r || r.error) return null;
  const steps = r.steps;
  let lastDone = -1; steps.forEach((s, i) => { if (s.done) lastDone = i; });
  for (let i = lastDone + 1; i < steps.length; i++) {
    const s = steps[i];
    if (s.done) continue;
    const base = { step: s.step, act: s.act, from: s.from || null, to: s.to || null, words: s.words || null, sure: s.sure };
    if (s.outside) return Object.assign(base, { status: "late", note: s.note, line: lineOf(E, r, s, "late", 0) });
    if (!s.from) return Object.assign(base, { status: "waiting", line: lineOf(E, r, s, "waiting", null) });
    const a = E.day(s.from), b = E.day(s.to);
    const check = s.step === "sprout" || s.step === "potup" || s.step === "thin";
    if (T > b) {
      if (check && T > b + CHECK_GRACE) continue;
      // a passed step nobody recorded gives way once a later step's dates have begun (hardening off, unrecorded, at plant-out time)
      if (steps.slice(i + 1).some(x => !x.done && x.from && E.day(x.from) <= T)) continue;
      return Object.assign(base, { status: "late", daysLate: T - b, line: lineOf(E, r, s, "late", T - b) });
    }
    if (T >= a) return Object.assign(base, { status: "due", daysLeft: b - T, line: lineOf(E, r, s, "due", b - T) });
    if (a - T <= SOON) return Object.assign(base, { status: "soon", daysUntil: a - T, line: lineOf(E, r, s, "soon", a - T) });
    return Object.assign(base, { status: "waiting", daysUntil: a - T, line: lineOf(E, r, s, "waiting", a - T) });
  }
  return null;
}
const ACT_WORDS = { sprout: "should be coming up", potup: "pot up", harden: "begin hardening off", plantout: "plant out", thin: "thin", harvest: "first picking" };
function lineOf(E, r, s, status, n) {
  const head = (r.emoji ? r.emoji + " " : "") + r.name + ": ";
  const what = s.act === "plant into the greenhouse" ? "plant into the greenhouse" : ACT_WORDS[s.step] || s.act;
  if (s.outside) return head + "ready after the plant-out window closes" + (s.next && s.next.sow ? " — next chance: start again " + E.range(E.day(s.next.sow.start), E.day(s.next.sow.end)) : "");
  if (s.words) return head + s.words;
  const when = E.range(E.day(s.from), E.day(s.to));
  if (status === "late") return head + (s.step === "sprout" ? "should be up by now (" + when + ")" : what + " — was " + when);
  if (status === "due") return head + (s.step === "sprout" ? "should be coming up now (" + when + ")" : what + " now, " + when) + (s.hold && s.step === "plantout" ? "" : "");
  if (status === "soon") return head + what + " " + when + (n === 1 ? " (tomorrow)" : " (in " + n + " days)");
  return head + what + " " + when;
}

// ── lines(plantings, packs, START, profile, changesByCrop, todayISO, opts?) → plain-text lines, most urgent first
//   plantings  {[pid]: planting} (garden/plantings) or an array; packs: one pack or an array (each crop looked up in turn)
//   changesByCrop {[cropId]: {[key]: {from, to}}} (garden/dates). opts as stepsFor (moreRows, has, shortDays/GH).
//   → [{pid, crop, status, line, step, from?, to?}] ordered late, due, soon, waiting; then by date. Done plantings drop out.
const RANK = { late: 0, due: 1, soon: 2, waiting: 3 };
function lines(plantings, packs, START, profile, changesByCrop, todayISO, opts) {
  const E = engine(START); if (!E) return [];
  const T = E.day(todayISO); if (isNaN(T)) return [];
  const list = Array.isArray(plantings) ? plantings.map((p, i) => [String(i), p]) : Object.keys(plantings || {}).map(k => [k, plantings[k]]);
  const pk = Array.isArray(packs) ? packs : [packs];
  const outL = [];
  list.forEach(([pid, p]) => {
    if (!p || !p.crop) return;
    let crop = null, pack = null;
    for (let i = 0; i < pk.length && !crop; i++) { const P = pk[i]; if (!P) continue; const c = typeof P.byId === "function" ? P.byId(p.crop) : (P.crops || []).filter(x => x.id === p.crop)[0]; if (c) { crop = c; pack = P; } }
    if (!crop) return;
    const r = stepsFor(p, crop, pack, START, profile, (changesByCrop || {})[p.crop] || {}, opts);
    const n = pickNext(E, r, T); if (!n) return;
    outL.push({ pid, crop: p.crop, status: n.status, step: n.step, line: n.line, from: n.from, to: n.to, _k: n.from ? E.day(n.from) : Infinity });
  });
  outL.sort((a, b) => (RANK[a.status] - RANK[b.status]) || (a._k - b._k) || (a.line < b.line ? -1 : 1));
  outL.forEach(x => { delete x._k; });
  return outL;
}

// ── late(planting, crop, pack, START, profile, changes, opts?) → was the real start inside the engine's window?
//   {when:"early"|"on time"|"late"|"too late"|"unknown", days, said, row?} — plain words, never scolding.
function late(planting, crop, pack, START, profile, changes, opts) {
  const E = engine(START); if (!E || !planting || !crop) return { when: "unknown", days: 0, said: "" };
  profile = profile || E.S.profileDefault(pack);
  const sown = startDay(E, planting); if (sown === null) return { when: "unknown", days: 0, said: "" };
  const rows = allRows(E, crop, pack, profile, changes, opts);
  const how = planting.how === "direct" ? "seed" : planting.how;
  let row = findRow(rows, planting.key);
  if (!row) row = rows.filter(r => r.place === (how === "gh" ? "gh" : how) && (!planting.season || r.season === planting.season))[0] || null;
  if (!row) return { when: "unknown", days: 0, said: "No window to compare with for " + crop.name.toLowerCase() + "." };
  const r = stepsFor(planting, crop, pack, START, profile, changes, opts);
  const po = r.steps.filter(s => s.step === "plantout")[0];
  const then = po && !po.outside && po.from ? (how === "seed" || how === "plant" ? "" : (po.hold ? "plant out from " + E.fmt(E.day(po.hold)) : "plant out about " + E.fmt(E.day(po.from)))) : "";
  const hv = r.steps.filter(s => s.step === "harvest")[0];
  const pick = hv && hv.from && !hv.done ? "first picking about " + E.range(E.day(hv.from), E.day(hv.to)) : hv && hv.words ? hv.words.replace(/\.$/, "") : "";
  const after = then || pick;
  // the occurrence of the row nearest the start
  const os = E.occs(row, sown).map(o => Object.assign(o, { dist: sown < o.s ? o.s - sown : sown > o.e ? sown - o.e : 0 })).sort((a, b) => a.dist - b.dist);
  const o = os[0];
  const lastOk = row.late ? E.occs(Object.assign({}, row, { to: row.late }), o.s).filter(x => x.s === o.s)[0] : null;
  const base = { row: row.key, window: E.range(o.s, o.e) };
  const verb = how === "seed" ? "sown" : how === "plant" ? "planted" : "started";
  if (sown < o.s) {
    const n = o.s - sown;
    return Object.assign(base, { when: "early", days: n, said: verb + " " + n + " day" + (n === 1 ? "" : "s") + " before the window opens (" + E.fmt(o.s) + ")" + (after ? ": " + after : "") + (how === "seed" ? "; cold soil may slow it" : "") + "." });
  }
  if (sown <= o.e) return Object.assign(base, { when: "on time", days: 0, said: verb + " inside the window (" + base.window + ")" + (after ? ": " + after : "") + "." });
  const n = sown - o.e;
  if (po && po.outside) {
    return Object.assign(base, { when: "too late", days: n, said: verb + " " + n + " day" + (n === 1 ? "" : "s") + " after the window: " + po.note });
  }
  if (lastOk && sown <= lastOk.e) return Object.assign(base, { when: "late", days: n, said: verb + " " + n + " day" + (n === 1 ? "" : "s") + " late: still fine" + (after ? ", " + after : "") + "." });
  return Object.assign(base, { when: "late", days: n, said: verb + " " + n + " day" + (n === 1 ? "" : "s") + " after the window" + (after ? ": " + after : "") + "." });
}

const API = { version: 1, stepsFor, nextStep, lines, late, daysFor, parseDays, STEPS, SURES };
if (typeof window !== "undefined") window.HA_GARDEN_FLOW = API;
if (typeof module !== "undefined" && module.exports) module.exports = API;
})();
// GARDENFLOW_END

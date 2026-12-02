// 🌱 GARDENSTART — the checker for the Garden date engine (gardenstart.js; PLAN_garden_2026-12-01.md §4.2–§4.6, §4.14).
// Her wishes 2026-12-01: NC State's dates word for word; her own change wins every year; "making sure the seeds are started
// and when" matters most. garden.js loads the engine; this test drives its pure functions alone:
//   · the date helpers (month-day ↔ day of year, across New Year, no Feb 29 ever produced, real leap years for "today");
//   · the place record (plan §3.1) and a family's own values winning;
//   · rowsFor on every crop of the pack: well-formed rows, seed/plant rows identical to pack.windows(), indoor rows equal to
//     plant-out start − weeks (checked independently), the known indoor dates (documents vs my arithmetic, stated below),
//     direct-only and grown-from-pieces crops with no indoor row and a reason, play-it-safe, her changes (win, show orig,
//     drag the indoor row, put back cleanly, never touch another crop);
//   · thisWeek at every day from 2026-07-01 to 2028-06-30 (a leap year inside) against a day-by-day brute force, plus the
//     New Year cases by name (Dec 28 → Jan 5), missed + next chance, a shelf or not, season picks;
//   · nowLines (≤ 3 plain lines); purity; registration; index.html and sw.js don't name the file.
//   run: node test_garden_dates.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenstart.js");
const RAW = fs.readFileSync(FILE, "utf8");
const G = require(FILE);
const P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const J = x => JSON.stringify(x);
const clone = x => JSON.parse(J(x));
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const validMD = s => { const m = /^(\d\d)-(\d\d)$/.exec(s || ""); if (!m) return false; const mo = +m[1], d = +m[2]; return mo >= 1 && mo <= 12 && d >= 1 && d <= MDAYS[mo - 1]; };
// an independent day-of-year (not the engine's): through Date.UTC in a fixed non-leap year
const doy = md => (Date.UTC(2023, +md.slice(0, 2) - 1, +md.slice(3)) - Date.UTC(2023, 0, 1)) / 864e5 + 1;
const mdOfDoy = n => { n = ((n - 1) % 365 + 365) % 365; return new Date(Date.UTC(2023, 0, 1) + n * 864e5).toISOString().slice(5, 10); };
const PACK_SNAP = J(P.crops);            // taken before the engine ever sees the pack
const PROF = G.profileDefault(P);
const crops = P.crops;

console.log("── 1 · the API ──");
ok("exports profileDefault, startInfo, rowsFor, thisWeek, nowLines and the date helpers", ["profileDefault", "startInfo", "rowsFor", "thisWeek", "nowLines", "placeShown", "mdNorm", "mdToDoy", "doyToMd", "mdAdd", "mdFmt", "isoDay", "dayIso"].every(k => typeof G[k] === "function"));

console.log("── 2 · date helpers ──");
{
  let bad = [];
  for (let n = 1; n <= 365; n++) { const md = mdOfDoy(n); if (G.mdToDoy(md) !== n || G.doyToMd(n) !== md) bad.push(n); }
  ok("month-day ↔ day of year round-trips on all 365 days", bad.length === 0, bad.slice(0, 5));
  const all = new Set(); for (let n = -800; n <= 800; n++) all.add(G.doyToMd(n));
  ok("doyToMd never gives 02-29 and gives exactly 365 real month-days for any whole number", !all.has("02-29") && all.size === 365 && [...all].every(validMD));
  ok("mdAdd crosses New Year both ways (Jan 3 − 7 = Dec 27; Dec 28 + 7 = Jan 4; Mar 1 − 84 = Dec 7)", G.mdAdd("01-03", -7) === "12-27" && G.mdAdd("12-28", 7) === "01-04" && G.mdAdd("03-01", -84) === "12-07");
  ok("mdAdd over a whole year comes back (Apr 15 ± 365)", G.mdAdd("04-15", 365) === "04-15" && G.mdAdd("04-15", -365) === "04-15");
  ok("mdNorm: 02-29 → 02-28; 02-30, 13-01, 4-15, junk → null", G.mdNorm("02-29") === "02-28" && [ "02-30", "13-01", "4-15", "", null, 415, "04-31"].every(x => G.mdNorm(x) === null));
  ok("mdFmt Mar 11, Dec 7", G.mdFmt("03-11") === "Mar 11" && G.mdFmt("12-07") === "Dec 7");
  ok("isoDay/dayIso round-trip on real dates, Feb 29 only in a leap year", G.dayIso(G.isoDay("2028-02-29")) === "2028-02-29" && isNaN(G.isoDay("2027-02-29")) && G.isoDay("2027-01-01") - G.isoDay("2026-12-31") === 1 && G.isoDay("2028-03-01") - G.isoDay("2028-02-28") === 2);
}

console.log("── 3 · the place (plan §3.1, NOAA Salisbury) ──");
ok("profileDefault(nc-central) = Apr 6 freeze · Apr 18 frost · Apr 15 frost-free · May 1 safe · Oct 22 frost · Oct 30 freeze · 35.69 · safeMode off",
  J([PROF.lastFreeze, PROF.lastFrost, PROF.frostFree, PROF.safe, PROF.firstFrost, PROF.firstFreeze, PROF.lat, PROF.safeMode]) === J(["04-06", "04-18", "04-15", "05-01", "10-22", "10-30", 35.69, false]), PROF);
{
  const own = G.profileDefault(P, { lastFrost: "04-25", safeMode: true, lat: 36.1, safe: "02-31", zip: "12345" });
  ok("a family's own values win field by field; a month-day that isn't real is ignored", own.lastFrost === "04-25" && own.safeMode === true && own.lat === 36.1 && own.safe === "05-01" && own.zip === "12345" && own.lastFreeze === "04-06", own);
  ok("…and the built-in default is not changed by that", G.profileDefault(P).lastFrost === "04-18" && G.profileDefault(P).safeMode === false);
  const unk = G.profileDefault({ id: "nowhere", windows: () => [] });
  ok("a pack with no home profile gives empty dates, not NC's", unk.lastFrost === null && unk.safeMode === false);
}

console.log("── 4 · every crop: well-formed rows; seed/plant rows are NC State's own ──");
const ROWS = {}; crops.forEach(c => { ROWS[c.id] = G.rowsFor(c, P, PROF, {}); });
{
  const bad = [], notNcs = [], idxBad = [];
  crops.forEach(c => {
    const rs = ROWS[c.id];
    const keys = rs.map(r => r.key);
    if (!rs.length) bad.push(c.id + " no rows");
    if (new Set(keys).size !== keys.length) bad.push(c.id + " duplicate keys");
    rs.forEach(r => {
      if (!/^(indoors|seed|plant)-(spring|fall)(-[2-9])?$/.test(r.key) || r.key.indexOf(r.place + "-" + r.season) !== 0) bad.push(c.id + " key " + r.key);
      if (!validMD(r.from) || !validMD(r.to)) bad.push(c.id + " " + r.key + " dates " + r.from + "/" + r.to);
      if (["ncs", "calc", "guess", "yours"].indexOf(r.sure) < 0) bad.push(c.id + " " + r.key + " sure " + r.sure);
      if (!!r.wraps !== (doy(r.from) > doy(r.to))) bad.push(c.id + " " + r.key + " wraps flag");
      if (r.orig) bad.push(c.id + " " + r.key + " orig with no change");
      const extra = Object.keys(r).filter(k => ["key", "place", "season", "from", "to", "sure", "src", "note", "why", "orig", "wraps", "act", "late", "code", "feeds"].indexOf(k) < 0);
      if (r.act !== (r.place === "plant" ? "plant" : "sow")) bad.push(c.id + " " + r.key + " act " + r.act);
      if ((r.place === "indoors") !== validMD(r.late)) bad.push(c.id + " " + r.key + " late " + r.late);
      if (extra.length) bad.push(c.id + " " + r.key + " extra fields " + extra);
      if (r.place !== "indoors" && r.sure !== "ncs") notNcs.push(c.id + " " + r.key);
    });
    // byte-equal to pack.windows(): the seed/plant rows, as {season, from, to} in the pack's own order
    const w = P.windows(c).map(x => ({ place: x.how === "seed" ? "seed" : "plant", season: x.season, from: x.from, to: x.to }));
    const mine = rs.filter(r => r.place !== "indoors").map(r => ({ place: r.place, season: r.season, from: r.from, to: r.to }))
      .sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : (a.place < b.place ? 1 : -1)));
    const ws = w.slice().sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : (a.place < b.place ? 1 : -1)));
    if (J(mine) !== J(ws)) idxBad.push({ id: c.id, mine, ws });
  });
  ok("every one of the " + crops.length + " crops has rows; keys unique and <place>-<season>[-n]; real month-days; sure valid; wraps ⇔ from after to; only the shared row fields; act sow|plant; late on indoors rows only", bad.length === 0, bad.slice(0, 8));
  ok("no indoors row before any change: every seed/plant row is sure \"ncs\"", notNcs.length === 0, notNcs);
  ok("seed and plant rows are byte-equal to pack.windows() (place, season, from, to; none added, none lost)", idxBad.length === 0, idxBad.slice(0, 2));
  const n = crops.reduce((a, c) => a + ROWS[c.id].length, 0), nI = crops.reduce((a, c) => a + ROWS[c.id].filter(r => r.place === "indoors").length, 0);
  console.log("     " + n + " rows on " + crops.length + " crops, " + nI + " of them indoors");
  const bulbOnion = ROWS["onion-bulb"];
  ok("bulb-onion seed comes as NC State's two halves (Aug 1–Dec 31 fall, Jan 1–Mar 31 spring), neither wraps, both say so",
    J(bulbOnion.filter(r => r.place === "seed").map(r => [r.key, r.from, r.to, !!r.wraps])) === J([["seed-spring", "01-01", "03-31", false], ["seed-fall", "08-01", "12-31", false]])
    && bulbOnion.filter(r => r.place === "seed").every(r => /Aug 1 to Mar 31/.test(r.note || "")), bulbOnion);
  ok("plant rows name what goes in (transplants · sets or transplants · crowns · tubers · slips · cloves)",
    ROWS.tomato.filter(r => r.place === "plant").every(r => r.note === "transplants") && /^sets or transplants/.test(ROWS["onion-bulb"].filter(r => r.place === "plant")[0].note)
    && /^crowns/.test(ROWS.asparagus[0].note) && /^tubers/.test(ROWS.potato[0].note) && /^slips/.test(ROWS["sweet-potato"][0].note) && /^cloves/.test(ROWS.garlic[0].note));
}

console.log("── 5 · indoor rows: plant-out start − weeks, and the known dates ──");
{
  // independent arithmetic: for every plant row that grows from a transplant, indoors = start − 7·max … start − 7·min
  const bad = [];
  crops.forEach(c => {
    const info = G.startInfo(c, P), m = c.more || {};
    const wk = (m.weeks && m.weeks.v) || P.seedlingWeeks;
    const tWins = P.windows(c).filter(w => w.code === "T" || (w.code === "B" && info.cls !== "vegetative"));
    const want = info.indoors ? tWins.map(w => ({ season: w.season, from: mdOfDoy(doy(w.from) - 7 * wk[1]), to: mdOfDoy(doy(w.from) - 7 * wk[0]) })) : [];
    const got = ROWS[c.id].filter(r => r.place === "indoors").map(r => ({ season: r.season, from: r.from, to: r.to }));
    if (J(got) !== J(want)) bad.push({ id: c.id, got, want });
    ROWS[c.id].filter(r => r.place === "indoors").forEach(r => { if (r.sure !== (m.weeks && m.weeks.sure !== "guess" ? "calc" : "guess")) bad.push(c.id + " sure " + r.sure); });
  });
  ok("every indoors row = its plant-out start − weeks.max … − weeks.min (computed here without the engine); sure calc, or guess when the weeks are a guess", bad.length === 0, bad.slice(0, 3));
  const at = (id, key) => { const r = ROWS[id].filter(x => x.key === key)[0]; return r ? r.from + "/" + r.to : null; };
  // The documents' dates (research C §1.4, plan §4.4) were worked by hand; where my arithmetic gives another day it is
  // stated here and in the hand-over. The engine is NOT bent to match.
  const KNOWN = [
    // [crop, key, documents, mine (engine), why they differ]
    ["broccoli", "indoors-spring", "12-28/01-18", "12-28/01-18", ""],
    ["cabbage", "indoors-spring", "12-14/01-04", "12-14/01-04", ""],
    ["lettuce-head", "indoors-spring", "02-01/02-15", "02-01/02-15", ""],
    ["broccoli", "indoors-fall", "06-13/07-04", "06-13/07-04", "(for the Aug 1 box)"],
    ["tomato", "indoors-spring", "02-19/03-12", "02-18/03-11", "documents count back from Apr 16; NC State's window opens Apr 15"],
    ["pepper", "indoors-spring", "02-05/02-26", "02-04/02-25", "same: Apr 16 vs Apr 15"],
    ["onion-bulb", "indoors-spring", "12-04/01-08", "12-07/01-04", "Mar 1 − 12 wk = Dec 7, Mar 1 − 8 wk = Jan 4; the documents' Dec 4 – Jan 8 matches no single set-out day"],
    ["celery", "indoors-spring", "11-30/12-14", "11-23/12-07", "Feb 15 − 12 wk = Nov 23, − 10 wk = Dec 7; the documents' dates are Feb 15 − 11 wk … − 9 wk"],
  ];
  KNOWN.forEach(([id, key, docs, mine, why]) => {
    ok(id + " " + key + " = " + mine + (docs === mine ? " (as the documents)" : " (documents: " + docs + " — " + why + ")"), at(id, key) === mine, at(id, key));
  });
  ok("bulb onions indoors wraps New Year; celery indoors does not", ROWS["onion-bulb"].filter(r => r.key === "indoors-spring")[0].wraps === true && !ROWS.celery.filter(r => r.key === "indoors-spring")[0].wraps);
  ok("pac choi, Chinese cabbage and green onion indoors rows are \"guess\" (their weeks are the research's guess)", ["pac-choi", "chinese-cabbage", "onion-green"].every(id => ROWS[id].filter(r => r.place === "indoors").every(r => r.sure === "guess")));
  // a crop with no weeks figure falls back to the pack's 6–8 weeks, sure guess
  const bare = { id: "test-bare", name: "Bare", ncs: { cells: P.byId("tomato").ncs.cells }, more: {} };
  const br = G.rowsFor(bare, P, PROF, {}).filter(r => r.place === "indoors");
  ok("a crop with no weeks uses the pack's seedlingWeeks 6–8 and says guess (Apr 15 − 8 wk = Feb 18)", br.length === 2 && br[0].from === "02-18" && br[0].to === "03-04" && br.every(r => r.sure === "guess" && /6–8/.test(r.note)), br);
  ok("indoors rows of NC State's ** crops say why (transplants only)", ["tomato", "pepper", "cabbage", "celery", "eggplant", "brussels-sprouts", "pac-choi"].every(id => ROWS[id].filter(r => r.place === "indoors").every(r => /NC State/.test(r.why || ""))));
}

console.log("── 6 · never started indoors ──");
{
  const direct = crops.filter(c => c.more.start && c.more.start.v === "direct").map(c => c.id);
  const neverPlan = ["carrot", "parsnip", "radish", "turnip", "rutabaga", "pea-bush", "pea-vining", "snap-bean-bush", "snap-bean-pole", "lima-bean-bush", "lima-bean-pole", "southern-pea", "sweet-corn", "peanut", "cilantro", "dill"];
  ok("the plan's never-indoors list (roots, peas, beans, corn, peanuts, cilantro, dill) are all direct-only in the pack", neverPlan.every(id => direct.indexOf(id) >= 0), neverPlan.filter(id => direct.indexOf(id) < 0));
  const bad = direct.filter(id => { const i = G.startInfo(P.byId(id), P); return ROWS[id].some(r => r.place === "indoors") || i.indoors || !(i.why && i.why.length > 8) || !ROWS[id].filter(r => r.place === "seed").every(r => r.why === i.why); });
  ok(direct.length + " direct-only crops: no indoors row, startInfo gives the reason, and every seed row carries it", bad.length === 0, bad);
  ok("carrot's reason is the root one", /root/.test(G.startInfo(P.byId("carrot"), P).why));
  const veg = crops.filter(c => c.more.start && c.more.start.v === "vegetative").map(c => c.id);
  ok("grown from pieces (" + veg.join(", ") + "): no indoors row, a reason, and the pack's pre-sprout / slip note rides on the plant row",
    veg.length === 5 && veg.every(id => !ROWS[id].some(r => r.place === "indoors") && /planted as/.test(G.startInfo(P.byId(id), P).why))
    && /green-sprout/.test(ROWS.potato[0].note) && /bed roots/.test(ROWS["sweet-potato"][0].note), veg);
  const either = crops.filter(c => c.more.start && (c.more.start.v === "either" || c.more.start.v === "indoors") && P.windows(c).some(w => w.code === "T"));
  ok("every crop started indoors or either way that has a transplant window gets at least one indoors row", either.every(c => ROWS[c.id].some(r => r.place === "indoors")), either.filter(c => !ROWS[c.id].some(r => r.place === "indoors")).map(c => c.id));
}

console.log("── 7 · play it safe ──");
{
  const SAFE = Object.assign({}, PROF, { safeMode: true });
  const moved = [], wrong = [], untouchedBad = [];
  crops.forEach(c => {
    const a = ROWS[c.id], b = G.rowsFor(c, P, SAFE, {});
    const tender = !!(c.more.frost && c.more.frost.v && c.more.frost.v.cls === "tender");
    if (!tender) { if (J(a) !== J(b)) untouchedBad.push(c.id); return; }
    b.forEach((r, i) => {
      const o = a[i];
      if (r.key !== o.key) { wrong.push(c.id + " order"); return; }
      if (r.place === "seed" || r.season === "fall") { if (J(r) !== J(o)) wrong.push(c.id + " " + r.key + " touched"); return; }
      if (r.place === "plant") {
        if (doy(o.from) < doy("05-01") && doy("05-01") <= doy(o.to)) { if (r.from !== "05-01" || r.to !== o.to || J(r.orig) !== J({ from: o.from, to: o.to })) wrong.push(c.id + " " + r.key); else moved.push(c.id); }
        else if (J({ from: r.from, to: r.to }) !== J({ from: o.from, to: o.to })) wrong.push(c.id + " " + r.key + " moved but should not");
        if (doy(r.from) > doy(r.to)) wrong.push(c.id + " from > to");
      }
    });
  });
  ok("non-tender crops are byte-identical with play it safe on", untouchedBad.length === 0, untouchedBad);
  ok("tender crops: only the spring plant-out start moves, to May 1, keeping its end and orig; seed and fall rows untouched; never from > to", wrong.length === 0, wrong);
  console.log("     moved to May 1: " + moved.join(", "));
  ok("tomato, pepper, eggplant, cucumber, melons, squash are among them", ["tomato", "pepper", "eggplant", "cucumber", "cantaloupe", "watermelon", "squash-summer", "squash-winter"].every(id => moved.indexOf(id) >= 0));
  const t = G.rowsFor(P.byId("tomato"), P, SAFE, {}), ti = t.filter(r => r.key === "indoors-spring")[0];
  ok("the tomato indoors row moves with it: May 1 − 8 wk … − 5 wk = Mar 6 – Mar 27, orig Feb 18 – Mar 11", ti.from === "03-06" && ti.to === "03-27" && J(ti.orig) === J({ from: "02-18", to: "03-11" }), ti);
  const pot = G.rowsFor(P.byId("potato"), P, SAFE, {})[0];
  ok("potatoes (tender, Feb 15 – Mar 31): May 1 is past the end, so NC State's window is kept with a note", pot.from === "02-15" && pot.to === "03-31" && pot.sure === "ncs" && !pot.orig && /kept/.test(pot.note), pot);
  const late = G.rowsFor(P.byId("tomato"), P, Object.assign({}, SAFE, { safe: "07-20" }), {}).filter(r => r.key === "plant-spring")[0];
  ok("a safe day after the window's end keeps NC State's tomato window (never past its end)", late.from === "04-15" && late.to === "07-14" && !late.orig && /kept/.test(late.note), late);
  const edge = G.rowsFor(P.byId("tomato"), P, Object.assign({}, SAFE, { safe: "07-14" }), {}).filter(r => r.key === "plant-spring")[0];
  ok("a safe day equal to the window's last day leaves a one-day window, not an inverted one", edge.from === "07-14" && edge.to === "07-14");
}

console.log("── 8 · her changes ──");
{
  const tom = P.byId("tomato");
  const base = G.rowsFor(tom, P, PROF, {});
  const ch = { "plant-spring": { from: "05-05", to: "06-30" } };
  const r1 = G.rowsFor(tom, P, PROF, ch);
  const p = r1.filter(r => r.key === "plant-spring")[0], i = r1.filter(r => r.key === "indoors-spring")[0];
  ok("her plant-out change wins: May 5 – Jun 30, sure yours, orig Apr 15 – Jul 14", p.from === "05-05" && p.to === "06-30" && p.sure === "yours" && J(p.orig) === J({ from: "04-15", to: "07-14" }), p);
  ok("…and drags the indoors row: May 5 − 8 wk … − 5 wk = Mar 10 – Mar 31, orig Feb 18 – Mar 11, still calc", i.from === "03-10" && i.to === "03-31" && i.sure === "calc" && J(i.orig) === J({ from: "02-18", to: "03-11" }) && /your plant-out/.test(i.note), i);
  ok("…and nothing else of tomato changes", J(r1.filter(r => r.season === "fall")) === J(base.filter(r => r.season === "fall")));
  const r2 = G.rowsFor(tom, P, PROF, Object.assign({}, ch, { "indoors-spring": { from: "03-01", to: "03-20" } }));
  const i2 = r2.filter(r => r.key === "indoors-spring")[0];
  ok("her own indoors change beats the drag (orig = the dragged dates)", i2.from === "03-01" && i2.to === "03-20" && i2.sure === "yours" && J(i2.orig) === J({ from: "03-10", to: "03-31" }), i2);
  ok("taking the changes away puts every row back exactly", J(G.rowsFor(tom, P, PROF, {})) === J(base) && J(G.rowsFor(tom, P, PROF, undefined)) === J(base));
  const on = G.rowsFor(P.byId("onion-bulb"), P, PROF, { "indoors-spring": { from: "12-04", to: "01-08" } }).filter(r => r.key === "indoors-spring")[0];
  ok("a change across New Year (Dec 4 – Jan 8) wraps; the same change inside one year does not", on.wraps === true && !G.rowsFor(P.byId("onion-bulb"), P, PROF, { "indoors-spring": { from: "11-04", to: "12-08" } }).filter(r => r.key === "indoors-spring")[0].wraps);
  const fx = G.rowsFor(tom, P, PROF, { "plant-spring": { from: "02-29", to: "13-40" }, "nope-spring": { from: "01-01", to: "01-02" }, "plant-fall": "junk" });
  const fp = fx.filter(r => r.key === "plant-spring")[0];
  ok("a Feb 29 change reads as Feb 28; an unreal date keeps the original; an unknown key or junk is ignored", fp.from === "02-28" && fp.to === "07-14" && J(fx.filter(r => r.season === "fall")) === J(base.filter(r => r.season === "fall")) && fx.length === base.length, fp);
  G.rowsFor(tom, P, Object.assign({}, PROF, { safeMode: true }), ch);
  ok("rowsFor never changes the pack (all 56 crops, before any call vs after every row was made)", J(P.crops) === PACK_SNAP);
  const changes = { tomato: ch };
  const wk = G.thisWeek({ tomato: { on: true }, pepper: { on: true } }, P, PROF, changes, "2027-03-20", {});
  const wk0 = G.thisWeek({ pepper: { on: true } }, P, PROF, {}, "2027-03-20", {});
  ok("her tomato change never alters another crop (pepper's items identical with and without it)", J(wk.items.filter(x => x.crop === "pepper")) === J(wk0.items.filter(x => x.crop === "pepper")) && wk.items.some(x => x.crop === "tomato" && x.row.sure === "calc" && x.row.orig), wk.items);
  ok("…and the changes object handed in is not modified", J(changes) === J({ tomato: ch }));
}

console.log("── 9 · this week ──");
const PICKS = { tomato: { on: true }, pepper: { on: true }, broccoli: { on: true }, cabbage: { on: true }, "onion-bulb": { on: true }, celery: { on: true },
  "lettuce-head": { on: true }, carrot: { on: true }, garlic: { on: true }, potato: { on: true }, "sweet-potato": { on: true }, "pea-bush": { on: true },
  kale: { on: true, spring: true }, cucumber: { on: true, fall: true }, okra: { on: false }, "snap-bean-bush": { on: true } };
{
  const item = (w, id, key) => w.items.filter(x => x.crop === id && x.row.key === key)[0];
  const ONION = { "onion-bulb": { "indoors-spring": { from: "12-04", to: "01-08" } } };
  const onionOnly = { "onion-bulb": { on: true, spring: true } };
  let w = G.thisWeek(onionOnly, P, PROF, ONION, "2026-12-01", {});
  let x = item(w, "onion-bulb", "indoors-spring");
  ok("Dec 1: onions indoors Dec 4 – Jan 8 is soon, 3 days away", x && x.status === "soon" && x.daysUntil === 3 && x.start === "2026-12-04" && x.end === "2027-01-08", x);
  w = G.thisWeek(onionOnly, P, PROF, ONION, "2027-01-03", {});
  x = item(w, "onion-bulb", "indoors-spring");
  ok("Jan 3: the same window is in, 5 days left, ending Jan 8 2027 — status \"last\" (the 7-day rule; the brief's example calls it open)", x && x.status === "last" && x.daysLeft === 5 && x.start === "2026-12-04" && x.end === "2027-01-08", x);
  w = G.thisWeek(onionOnly, P, PROF, {}, "2026-12-31", {});
  x = item(w, "onion-bulb", "seed-spring");
  ok("Dec 31: bulb-onion spring seed (Jan 1) is soon, 1 day (spring picked only)", x && x.status === "soon" && x.daysUntil === 1 && x.start === "2027-01-01", x);
  w = G.thisWeek({ "pea-bush": { on: true } }, P, PROF, {}, "2026-12-31", {});
  x = item(w, "pea-bush", "seed-spring");
  ok("Dec 31: bush peas (Jan 1 – Apr 14) are soon, 1 day", x && x.status === "soon" && x.daysUntil === 1, w.items);
  w = G.thisWeek({ "onion-bulb": { on: true } }, P, PROF, {}, "2026-12-28", {});
  ok("Dec 28, both seasons picked: onion seed is ONE open window (fall half, 93 days left to Mar 31), the spring half is not \"soon\"",
    J(w.items.filter(i => i.row.place === "seed").map(i => [i.row.key, i.status, i.daysLeft, i.end])) === J([["seed-fall", "open", 93, "2027-03-31"]]) && !w.missed.length, w.items);
  w = G.thisWeek({ "onion-bulb": { on: true } }, P, PROF, {}, "2027-01-02", {});
  ok("Jan 2: the spring half carries on (88 days left), the fall half isn't missed", J(w.items.filter(i => i.row.place === "seed").map(i => [i.row.key, i.status, i.daysLeft])) === J([["seed-spring", "open", 88]]) && !w.missed.some(m => m.row.place === "seed"), [w.items, w.missed]);
  // Dec 28 → Jan 5 by name
  const days = ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05"];
  const seen = days.map(d => { const ww = G.thisWeek(PICKS, P, PROF, {}, d, {}); const b = item(ww, "broccoli", "indoors-spring"), c = item(ww, "cabbage", "indoors-spring"), cm = ww.missed.filter(m => m.crop === "cabbage" && m.row.key === "indoors-spring")[0];
    return [d.slice(5), b ? b.status + (b.daysLeft !== undefined ? b.daysLeft : "+" + b.daysUntil) : "-", c ? c.status + c.daysLeft : cm ? "missed" + cm.daysAgo + ">" + cm.next.key + "+" + cm.next.daysUntil : "-"]; });
  console.log("     broccoli / cabbage indoors, Dec 27 → Jan 5: " + seen.map(s => s.join(" ")).join(" · "));
  ok("broccoli indoors (Dec 28 – Jan 18): soon 1 on Dec 27, open 21 on Dec 28, open 13 on Jan 5", seen[0][1] === "soon+1" && seen[1][1] === "open21" && seen[9][1] === "open13", seen);
  ok("cabbage indoors (Dec 14 – Jan 4, late Mar 17): last 7 on Dec 28, last 0 on Jan 4, then \"later\" on Jan 5 with 71 days left (not missed)",
    seen[1][2] === "last7" && seen[8][2] === "last0" && seen[9][2] === "later71", seen);
  w = G.thisWeek(PICKS, P, PROF, {}, "2026-12-01", {});
  const g = w.missed.filter(m => m.crop === "garlic")[0];
  ok("today (Dec 1 2026): garlic cloves (Sep 15 – Nov 30) missed yesterday; next chance Sep 15 2027", g && g.daysAgo === 1 && g.ended === "2026-11-30" && g.next && g.next.start === "2027-09-15" && g.next.daysUntil === 288, g);
  ok("…and Dec 15 it has dropped off (more than 14 days)", !G.thisWeek(PICKS, P, PROF, {}, "2026-12-15", {}).missed.some(m => m.crop === "garlic"));
  ok("okra (on:false) never appears; kale only spring rows; cucumber only fall rows", (() => { for (let k = 0; k < 365; k += 5) { const ww = G.thisWeek(PICKS, P, PROF, {}, G.dayIso(G.isoDay("2027-01-01") + k), {}); const all = ww.items.concat(ww.missed);
      if (all.some(i => i.crop === "okra") || all.some(i => i.crop === "kale" && i.row.season !== "spring") || all.some(i => i.crop === "cucumber" && i.row.season !== "fall")) return false; } return true; })());
  const noShelf = G.thisWeek(PICKS, P, PROF, {}, "2027-02-20", { has: { shelf: false } }), shelf = G.thisWeek(PICKS, P, PROF, {}, "2027-02-20", { has: { shelf: true } }), none = G.thisWeek(PICKS, P, PROF, {}, "2027-02-20", {});
  ok("no light shelf → no indoors rows (items or missed); a shelf, or nothing said, shows them", !noShelf.items.concat(noShelf.missed).some(i => i.row.place === "indoors") && shelf.items.some(i => i.row.place === "indoors") && J(shelf.items) === J(none.items));
  ok("…and with no shelf a missed row's next chance is never an indoors row", (() => { for (let k = 0; k < 365; k += 3) { const ww = G.thisWeek(PICKS, P, PROF, {}, G.dayIso(G.isoDay("2027-01-01") + k), { has: {} }); if (ww.missed.some(m => m.next && m.next.place === "indoors")) return false; } return true; })());
  const unk = G.thisWeek({ "dragonfruit": { on: true }, tomato: { on: true } }, P, PROF, {}, "2027-03-01", {});
  ok("an unknown crop id is listed in unknown, not thrown", J(unk.unknown) === J(["dragonfruit"]) && unk.items.some(i => i.crop === "tomato"));
  ok("a bad today gives an error and no items", G.thisWeek(PICKS, P, PROF, {}, "2027-02-29", {}).error && !G.thisWeek(PICKS, P, PROF, {}, "soon", {}).items.length);
  // extra places (gardengh.js) and a second pack
  const gh = { key: "gh-spring", place: "gh", season: "spring", from: "02-20", to: "03-10", sure: "ncs" };
  const more = () => [gh];
  ok("opts.moreRows adds rows of the same shape; has.gh \"none\" hides them, has.gh \"unheated\" shows them",
    !G.thisWeek({ tomato: { on: true } }, P, PROF, {}, "2027-02-25", { moreRows: more, has: { shelf: true, gh: "none" } }).items.some(i => i.row.place === "gh")
    && G.thisWeek({ tomato: { on: true } }, P, PROF, {}, "2027-02-25", { moreRows: more, has: { shelf: true, gh: "unheated" } }).items.some(i => i.row.place === "gh" && i.status === "open" && i.daysLeft === 13));
  const pack2 = { id: "extra", seedlingWeeks: [6, 8], crops: [{ id: "tomatillo", name: "Tomatillo", emoji: "🍅", ncs: { cells: P.byId("tomato").ncs.cells }, more: { start: { v: "indoors" }, weeks: { v: [5, 8], src: "resC", sure: "calc" } } }],
    windows: P.windows, byId: id => (id === "tomatillo" ? pack2.crops[0] : null) };
  const two = G.thisWeek({ tomatillo: { on: true }, tomato: { on: true } }, [P, pack2], PROF, {}, "2027-03-01", {});
  ok("an array of packs: each crop found in its own pack", two.items.some(i => i.crop === "tomatillo") && two.items.some(i => i.crop === "tomato") && !two.unknown.length, two);
}

console.log("── 10 · this week, every day for two years, against a day-by-day brute force ──");
{
  // brute force, independent of the engine's occurrence maths: walk real days; a day is in a row when its month-day is
  // (Feb 29 counts as in a row exactly when Feb 28 is — NC State's "end of February").
  const inRow = (r, iso) => { let md = iso.slice(5); if (md === "02-29") md = "02-28"; const d = doy(md), f = doy(r.from), t = doy(r.to); return f <= t ? (d >= f && d <= t) : (d >= f || d <= t); };
  const shift = (iso, k) => new Date(Date.parse(iso + "T00:00:00Z") + k * 864e5).toISOString().slice(0, 10);
  const inAvail = (r, iso) => (r.late ? inRow({ from: r.from, to: r.late }, iso) : inRow(r, iso));   // from … late
  const seasonOn = (pk, s) => (pk.spring === undefined && pk.fall === undefined) || !!pk[s];
  const rowsOf = id => ROWS[id].filter(r => seasonOn(PICKS[id], r.season));
  const errs = []; let nItems = 0, nMissed = 0, nDays = 0; const stat = { last: 0, open: 0, soon: 0, later: 0 };
  for (let iso = "2026-07-01"; iso <= "2028-06-30"; iso = shift(iso, 1)) {
    nDays++;
    const w = G.thisWeek(PICKS, P, PROF, {}, iso, {});
    const want = [], wantMissed = [];
    Object.keys(PICKS).filter(id => PICKS[id].on).forEach(id => {
      const rs = rowsOf(id);
      const inPlace = (place, d) => rs.some(r => r.place === place && inRow(r, d));
      rs.forEach(r => {
        const prev = rs.some(o => o !== r && o.place === r.place && doy(o.to) % 365 + 1 === doy(r.from));
        const next = rs.some(o => o !== r && o.place === r.place && doy(r.to) % 365 + 1 === doy(o.from));
        if (inRow(r, iso)) { let k = 0; while (inPlace(r.place, shift(iso, k + 1))) k++; want.push(id + "|" + r.key + "|" + (k <= 7 ? "last" : "open") + "|" + k); return; }
        if (inAvail(r, iso)) { let k = 0; while (inAvail(r, shift(iso, k + 1))) k++; want.push(id + "|" + r.key + "|later|" + k); return; }
        if (!prev) { let k = 1; while (k <= 7 && !(inRow(r, shift(iso, k)) && !inRow(r, shift(iso, k - 1)))) k++; if (k <= 7) { want.push(id + "|" + r.key + "|soon|" + k); return; } }
        if (!next) { let k = 1; while (k <= 14 && !inAvail(r, shift(iso, -k))) k++; if (k <= 14) wantMissed.push(id + "|" + r.key + "|" + k); }
      });
    });
    const got = w.items.map(i => i.crop + "|" + i.row.key + "|" + i.status + "|" + (i.status === "soon" ? i.daysUntil : i.daysLeft));
    const gotM = w.missed.map(m => m.crop + "|" + m.row.key + "|" + m.daysAgo);
    if (J(got.slice().sort()) !== J(want.sort())) errs.push({ iso, extra: got.filter(x => want.indexOf(x) < 0), lost: want.filter(x => got.indexOf(x) < 0) });
    if (J(gotM.slice().sort()) !== J(wantMissed.sort())) errs.push({ iso, missedExtra: gotM.filter(x => wantMissed.indexOf(x) < 0), missedLost: wantMissed.filter(x => gotM.indexOf(x) < 0) });
    // order: last, then open, then soon, then later; fewest days first inside each
    const rank = { last: 0, open: 1, soon: 2, later: 3 };
    for (let k = 1; k < w.items.length; k++) { const a = w.items[k - 1], b = w.items[k]; const da = a.status === "soon" ? a.daysUntil : a.daysLeft, db = b.status === "soon" ? b.daysUntil : b.daysLeft;
      if (rank[a.status] > rank[b.status] || (a.status === b.status && da > db)) { errs.push({ iso, order: [a.crop, a.row.key, b.crop, b.row.key] }); break; } }
    // each item's real start/end agree with its row
    w.items.forEach(i => { if (!inRow(i.row, i.start) || inRow(i.row, shift(i.start, -1))) errs.push({ iso, start: [i.crop, i.row.key, i.start] }); });
    w.missed.forEach(m => { const n = m.next; if (!n) { errs.push({ iso, noNext: m.crop }); return; }
      const nr = ROWS[m.crop].filter(r => r.key === n.key)[0];
      const fine = nr && inRow(nr, n.start) && !inRow(nr, shift(n.start, -1)) && (n.daysUntil > 0 ? n.start === shift(iso, n.daysUntil) : (n.daysUntil === 0 && n.start <= iso && inAvail(nr, iso)));
      // nothing of this crop (either season, any place) opens sooner
      const sooner = ROWS[m.crop].some(r => { if (inAvail(r, iso)) return n.daysUntil > 0; for (let k = 1; k < n.daysUntil; k++) if (inRow(r, shift(iso, k)) && !inRow(r, shift(iso, k - 1))) return true; return false; });
      if (!fine || sooner) errs.push({ iso, next: m }); });
    nItems += w.items.length; nMissed += w.missed.length; w.items.forEach(i => { stat[i.status]++; });
  }
  ok("all " + nDays + " days (2026-07-01 → 2028-06-30, Feb 29 2028 inside): items, status, days left / until, missed, order and start dates match the brute force", errs.length === 0, errs.slice(0, 4));
  console.log("     " + nItems + " items (" + J(stat) + "), " + nMissed + " missed");
  const FEB = { "pea-bush": { "seed-spring": { from: "02-01", to: "02-28" } } }, pea = { "pea-bush": { on: true, spring: true } };
  const fi = (iso) => { const ww = G.thisWeek(pea, P, PROF, FEB, iso, {}); return [ww.items.filter(i => i.row.key === "seed-spring").map(i => i.status + i.daysLeft)[0] || "", ww.missed.filter(m => m.row.key === "seed-spring").map(m => "missed" + m.daysAgo)[0] || "",
    G.thisWeek({ cabbage: { on: true } }, P, PROF, {}, iso, {}).items.filter(i => i.row.key === "plant-spring").map(i => i.daysLeft)[0]]; };
  ok("leap year: a window ending \"02-28\" runs to Feb 29 2028 (last day there, 1 day left on Feb 28), is missed 1 day on Mar 1 both years; plant-out on Feb 29 2028 has 45 days left",
    J(fi("2028-02-28").slice(0, 2)) === J(["last1", ""]) && J(fi("2028-02-29").slice(0, 2)) === J(["last0", ""]) && J(fi("2028-03-01").slice(0, 2)) === J(["", "missed1"]) && J(fi("2027-03-01").slice(0, 2)) === J(["", "missed1"]) && fi("2028-02-29")[2] === 45,
    ["2028-02-28", "2028-02-29", "2028-03-01", "2027-03-01"].map(fi));
}

console.log("── 11 · NOW lines ──");
{
  let maxN = 0, bad = [];
  for (let k = 0; k < 730; k += 1) {
    const iso = G.dayIso(G.isoDay("2026-07-01") + k);
    const w = G.thisWeek(PICKS, P, PROF, {}, iso, {});
    const L = G.nowLines(w);
    maxN = Math.max(maxN, L.length);
    const urgent = w.items.filter(i => i.status !== "later");
    if (L.length !== Math.min(3, urgent.length)) bad.push(iso + " count");
    if (w.items.some(i => i.status === "later") && L.some(l => / later\b|still fine/.test(l))) bad.push(iso + " later line");
    if (L.some(l => typeof l !== "string" || /[<>&]/.test(l) || l.length > 90)) bad.push(iso + " text " + J(L));
    if (L.some((l, i) => !urgent[i] || l.indexOf(urgent[i].name) < 0 || urgent[i].status === "later")) bad.push(iso + " order");
  }
  ok("every day for two years: at most 3 lines, the 3 most urgent items in order (never a \"later\" one), plain text (no < > &), short (≤ 90 chars)", bad.length === 0 && maxN === 3, bad.slice(0, 3));
  ok("opts.max can lower the cap but never raise it", G.nowLines(G.thisWeek(PICKS, P, PROF, {}, "2027-03-01", {}), { max: 10 }).length === 3 && G.nowLines(G.thisWeek(PICKS, P, PROF, {}, "2027-03-01", {}), { max: 1 }).length === 1);
  ok("thisWeek's own arguments work too", J(G.nowLines(PICKS, P, PROF, {}, "2027-03-01", {})) === J(G.nowLines(G.thisWeek(PICKS, P, PROF, {}, "2027-03-01", {}))));
  const L1 = G.nowLines(G.thisWeek({ cabbage: { on: true } }, P, PROF, {}, "2027-01-04", {}));
  const L2 = G.nowLines(G.thisWeek({ broccoli: { on: true } }, P, PROF, {}, "2026-12-27", {}));
  const L3 = G.nowLines(G.thisWeek({ tomato: { on: true } }, P, PROF, {}, "2027-03-07", {}));
  console.log("     e.g. " + J(L1.concat(L2, L3)));
  ok("the words: last day · from Dec 28 (tomorrow) · by Mar 11 (4 days left)", L1[0] === "🥬 Cabbage: last day to start indoors" && L2[0] === "🥦 Broccoli: start indoors from Dec 28 (tomorrow)" && L3[0] === "🍅 Tomatoes: start indoors by Mar 11 (4 days left)", [L1, L2, L3]);
  ok("nothing picked → no lines", G.nowLines(G.thisWeek({}, P, PROF, {}, "2027-03-01", {})).length === 0);
}

console.log("── 13 · later sowings (late) and act ──");
{
  // late = the plant-out window's END − weeks.min: the last sowing that still reaches the window; never earlier than `to`
  const span = (a, b) => (doy(b) - doy(a) + 365) % 365;
  const bad = [];
  crops.forEach(c => {
    const wk = (c.more.weeks && c.more.weeks.v) || P.seedlingWeeks;
    const plants = ROWS[c.id].filter(r => r.place === "plant");
    ROWS[c.id].filter(r => r.place === "indoors").forEach(r => {
      const p = plants.filter(x => x.season === r.season && mdOfDoy(doy(x.from) - 7 * wk[1]) === r.from)[0];
      if (!p) { bad.push(c.id + " " + r.key + " no plant row"); return; }
      if (!validMD(r.late)) { bad.push(c.id + " " + r.key + " no late"); return; }
      if (r.late !== mdOfDoy(doy(p.to) - 7 * wk[0])) bad.push(c.id + " " + r.key + " late " + r.late);
      if (span(r.from, r.late) < span(r.from, r.to)) bad.push(c.id + " " + r.key + " late before to");
      if (!!r.wraps !== (doy(r.from) > doy(r.to))) bad.push(c.id + " " + r.key + " wraps changed by late");
    });
  });
  ok("every indoors row: late = its plant-out END − weeks.min (computed here), never before `to`; wraps still means from/to only", bad.length === 0, bad.slice(0, 4));
  const at = (id, key, rows) => (rows || ROWS[id]).filter(x => x.key === key)[0];
  ok("tomato late: spring Jul 14 − 5 wk = Jun 9, fall Aug 14 − 5 wk = Jul 10; from/to unchanged (Feb 18 – Mar 11)", at("tomato", "indoors-spring").late === "06-09" && at("tomato", "indoors-fall").late === "07-10" && at("tomato", "indoors-spring").from === "02-18" && at("tomato", "indoors-spring").to === "03-11");
  ok("bulb onion late: Mar 31 − 8 wk = Feb 3; celery: Mar 31 − 10 wk = Jan 20 (late crosses New Year, from/to Nov 23 – Dec 7 don't, so no wraps)", at("onion-bulb", "indoors-spring").late === "02-03" && at("celery", "indoors-spring").late === "01-20" && !at("celery", "indoors-spring").wraps);
  const tom = P.byId("tomato");
  const pc = G.rowsFor(tom, P, PROF, { "plant-spring": { from: "05-05", to: "06-30" } });
  ok("her plant-out change moves late too: Jun 30 − 5 wk = May 26", at(0, "indoors-spring", pc).late === "05-26", at(0, "indoors-spring", pc));
  const ic = G.rowsFor(tom, P, PROF, { "indoors-spring": { from: "03-01", to: "03-20" } });
  ok("her indoors change keeps her from/to and late comes from the plant row (Jun 9)", J([at(0, "indoors-spring", ic).from, at(0, "indoors-spring", ic).to, at(0, "indoors-spring", ic).late, at(0, "indoors-spring", ic).sure]) === J(["03-01", "03-20", "06-09", "yours"]), at(0, "indoors-spring", ic));
  const both = G.rowsFor(tom, P, PROF, { "indoors-spring": { from: "03-01", to: "03-20" }, "plant-spring": { from: "05-05", to: "06-30" } });
  ok("…with both changed, late follows her plant-out end (May 26)", at(0, "indoors-spring", both).late === "05-26");
  const past = G.rowsFor(tom, P, PROF, { "indoors-spring": { from: "05-01", to: "07-01" } });
  ok("…and if her own `to` is after the computed late, late = her `to` (never earlier)", at(0, "indoors-spring", past).late === "07-01", at(0, "indoors-spring", past));
  const safeT = G.rowsFor(tom, P, Object.assign({}, PROF, { safeMode: true }), {});
  ok("play it safe moves from/to but not late (the plant-out end doesn't move)", at(0, "indoors-spring", safeT).late === "06-09" && at(0, "indoors-spring", safeT).from === "03-06");
  // thisWeek
  const T = { tomato: { on: true, spring: true } };
  const st = iso => { const w = G.thisWeek(T, P, PROF, {}, iso, {}); const i = w.items.filter(x => x.row.key === "indoors-spring")[0], m = w.missed.filter(x => x.row.key === "indoors-spring")[0];
    return i ? i.status + (i.status === "soon" ? "+" + i.daysUntil : i.daysLeft) + "@" + i.end : m ? "missed" + m.daysAgo + "@" + m.ended : "-"; };
  const tw = ["2027-03-05", "2027-03-11", "2027-03-12", "2027-06-09", "2027-06-10", "2027-06-23", "2027-06-24"].map(st);
  console.log("     tomato indoors-spring Mar 5 · Mar 11 · Mar 12 · Jun 9 · Jun 10 · Jun 23 · Jun 24: " + tw.join(" · "));
  ok("tomato: last 6 on Mar 5 and last 0 on Mar 11 (unchanged); later 89 on Mar 12 (to Jun 9), later 0 on Jun 9; missed 1 on Jun 10, 14 on Jun 23 → gone Jun 24",
    J(tw) === J(["last6@2027-03-11", "last0@2027-03-11", "later89@2027-06-09", "later0@2027-06-09", "missed1@2027-06-09", "missed14@2027-06-09", "-"]), tw);
  const cel = iso => { const w = G.thisWeek({ celery: { on: true, spring: true } }, P, PROF, {}, iso, {}); const i = w.items.filter(x => x.row.key === "indoors-spring")[0], m = w.missed.filter(x => x.row.key === "indoors-spring")[0];
    return i ? i.status + i.daysLeft + "@" + i.end : m ? "missed" + m.daysAgo : "-"; };
  const cw = ["2026-12-07", "2026-12-08", "2026-12-31", "2027-01-20", "2027-01-21"].map(cel);
  ok("celery (late crosses New Year): last 0 Dec 7, later 43 on Dec 8 and 20 on Dec 31 (to Jan 20 2027), later 0 Jan 20, missed 1 Jan 21", J(cw) === J(["last0@2026-12-07", "later43@2027-01-20", "later20@2027-01-20", "later0@2027-01-20", "missed1"]), cw);
  const sorted = G.thisWeek(PICKS, P, PROF, {}, "2027-03-20", {}).items.map(i => i.status);
  ok("\"later\" sorts after last, open and soon", sorted.indexOf("later") > sorted.lastIndexOf("open") && sorted.indexOf("later") > sorted.lastIndexOf("soon") && sorted.indexOf("later") >= 0, sorted);
  ok("nowLines never shows a \"later\" row: tomato alone on Apr 1 (indoors later, plant-out not yet soon) gives no line", G.thisWeek(T, P, PROF, {}, "2027-04-01", {}).items.map(i => i.status).join() === "later" && G.nowLines(G.thisWeek(T, P, PROF, {}, "2027-04-01", {})).length === 0);
  // act
  ok("act: sow on every indoors and seed row, plant on every plant row (all crops)", crops.every(c => ROWS[c.id].every(r => r.act === (r.place === "plant" ? "plant" : "sow"))));
  const gh = [{ key: "gh-spring", place: "gh", season: "spring", from: "02-20", to: "03-10", sure: "calc", act: "harden" }, { key: "gh-spring-2", place: "gh", season: "spring", from: "02-20", to: "03-10", sure: "calc", act: "whatever" }];
  const gw = G.thisWeek({ tomato: { on: true } }, P, PROF, {}, "2027-02-25", { moreRows: () => gh, has: { shelf: true, gh: "unheated" } });
  ok("rows from opts.moreRows keep their own act (harden, or anything) untouched", J(gw.items.filter(i => i.row.place === "gh").map(i => i.row.act).sort()) === J(["harden", "whatever"]), gw.items);
  ok("the key code says keys can renumber if a pack gains an earlier window", /renumber/.test(RAW.slice(RAW.indexOf("function keyer"), RAW.indexOf("function keyer") + 600) + RAW.slice(RAW.indexOf("function keyer") - 600, RAW.indexOf("function keyer"))));
}

console.log("── 14 · what the Garden page needs (GARDENPAGE 2026-12-01) ──");
{
  // a pack whose windows are not NC State's (the extra-crops pack, through garden.js's adapter) says so on each window
  const crop = { id: "made-up-green", name: "Made-up green", more: { start: { v: "either" }, weeks: { v: [4, 6], src: "X", sure: "read" } } };
  const W = [{ how: "seed", code: "S", season: "spring", from: "03-01", to: "03-31", sure: "other-region", src: "C1", note: "Clemson, Piedmont SC" },
             { how: "seed", code: "S", season: "winter", from: "01-10", to: "01-31", sure: "read", src: "SE", where: "indoors" },
             { how: "transplant", code: "T", season: "spring", from: "04-10", to: "04-30", sure: "guess", src: "resB" }];
  const XP = { id: "made-up", windows: () => W.map(w => Object.assign({}, w)) };
  const rows = G.rowsFor(crop, XP, PROF, {});
  const seed = rows.find(r => r.key === "seed-spring"), ind = rows.find(r => r.place === "indoors" && r.season === "winter"), pl = rows.find(r => r.key === "plant-spring");
  ok("a window that carries its own sure/src keeps them (never stamped NC State's)", seed && seed.sure === "other-region" && seed.src === "C1" && pl && pl.sure === "guess" && pl.src === "resB", rows);
  ok("…and its note rides on the row", seed && /Clemson, Piedmont SC/.test(seed.note));
  ok("a where:\"indoors\" window is an indoor sowing (place indoors), with its own sureness", ind && ind.from === "01-10" && ind.sure === "read" && ind.act === "sow", rows);
  ok("NC State's own windows are still ncs / NCS, unchanged", G.rowsFor(P.byId("tomato"), P, PROF, {}).filter(r => r.place === "plant").every(r => r.sure === "ncs" && r.src === "NCS"));
  // gardengh's "cover" place is the row cover OUTDOORS (has.tunnel); has.cover is the row cover INSIDE the greenhouse
  ok("placeShown(\"cover\") follows has.tunnel, not the inner row cover", G.placeShown("cover", { tunnel: true }) === true && G.placeShown("cover", { cover: "ag30" }) === false && G.placeShown("cover", { cover: "ag30", tunnel: false }) === false);
  const covRow = () => [{ key: "cover-spring", place: "cover", season: "spring", act: "plant", from: "01-18", to: "02-14", sure: "read", src: "VT" }];
  ok("…so a family with a low tunnel sees its cover line on This week (broccoli, Jan 25)", G.thisWeek({ broccoli: { on: true } }, P, PROF, {}, "2027-01-25", { has: { tunnel: true }, moreRows: covRow }).items.some(i => i.row.place === "cover")
    && !G.thisWeek({ broccoli: { on: true } }, P, PROF, {}, "2027-01-25", { has: { cover: "ag30" }, moreRows: covRow }).items.some(i => i.row.place === "cover"));
  // a "winter" row (greenhouse grow-on, milk jugs) serves either season: it shows whichever season is picked
  const win = () => [{ key: "jugs-winter", place: "jugs", season: "winter", act: "sow", from: "12-21", to: "01-31", sure: "guess", src: "resC" }];
  const sees = pick => G.thisWeek({ "artichoke-globe": pick }, P, PROF, {}, "2027-01-05", { has: { jugs: true }, moreRows: win }).items.some(i => i.row.place === "jugs");
  ok("a winter row shows with spring only, fall only, or both picked", sees({ on: true, spring: true }) && sees({ on: true, fall: true }) && sees({ on: true }));
}

console.log("── 15 · each row's calendar code, and the plant row an indoors row feeds (GARDENSTEPS 2026-12-01) ──");
{
  const bad = [], dates = [];
  [PROF, G.profileDefault(P, { safeMode: true })].forEach(pf => crops.forEach(c => {
    const rows = G.rowsFor(c, P, pf, {}), W = P.windows(c);
    rows.filter(r => r.place !== "indoors").forEach(r => {
      const w = W.filter(x => x.season === r.season && (r.place === "seed" ? x.code === "S" : x.code !== "S") && (x.to === r.to || r.orig && x.from === r.orig.from));
      if (!w.length || w.every(x => x.code !== r.code)) bad.push(c.id + " " + r.key + " code " + r.code);
    });
    rows.filter(r => r.place === "indoors").forEach(r => {
      const p = rows.find(x => x.key === r.feeds);
      if (!p || p.place !== "plant" || p.season !== r.season || (p.code !== "T" && p.code !== "B")) bad.push(c.id + " " + r.key + " feeds " + r.feeds);
      // the sowing is that plant row's start less the weeks (so feeds names the row the dates came from)
      const wk = c.more && c.more.weeks && c.more.weeks.v || P.seedlingWeeks || [6, 8];
      if (p && r.to !== mdOfDoy(doy(p.from) - 7 * wk[0])) dates.push(c.id + " " + r.key);
    });
  }));
  ok("every seed and plant row carries its NC State window's code (S, T, B, C, Tu), plain and play it safe", bad.filter(b => / code /.test(b)).length === 0, bad.slice(0, 6));
  ok("every indoors row feeds a plant row of young plants or sets (T or B) in its own season", bad.filter(b => / feeds /.test(b)).length === 0, bad.slice(0, 6));
  ok("…and that plant row is the one its dates were worked out from (start − weeks.min = to)", dates.length === 0, dates.slice(0, 6));
  const ch = G.rowsFor(P.byId("tomato"), P, PROF, { "plant-spring": { from: "05-01", to: "06-15" }, "indoors-spring": { from: "02-01", to: "02-20" } });
  ok("her changes keep code and feeds (tomato plant-spring T; indoors-spring feeds plant-spring)", ch.find(r => r.key === "plant-spring").code === "T" && ch.find(r => r.key === "indoors-spring").feeds === "plant-spring");
  const XP = { id: "made-up", windows: () => [{ how: "plant", code: "P", season: "spring", from: "03-01", to: "03-31", sure: "guess", src: "resB" }] };
  ok("a window whose code isn't one of the calendar's five carries no code", !("code" in G.rowsFor({ id: "x", name: "X" }, XP, PROF, {})[0]));
}

console.log("── 12 · pure, registered, not wired in ──");
{
  const sI = RAW.indexOf("// GARDENSTART_START"), eI = RAW.indexOf("// GARDENSTART_END");
  ok("the file is one GARDENSTART_START … _END block", sI === 0 && eI > 0 && RAW.trimEnd().endsWith("// GARDENSTART_END") && RAW.split("GARDENSTART_START").length === 2 && RAW.split("GARDENSTART_END").length === 2);
  const FORBID = ["db.", "fetch(", "setInterval", "setTimeout", "document.", "localStorage", "Date.now"];
  const hits = FORBID.filter(t => RAW.indexOf(t) >= 0);
  ok("no db., fetch(, setInterval, setTimeout, document., localStorage or Date.now anywhere in the file", hits.length === 0, hits);
  ok("no new Date() without an argument (today is always passed in)", !/new\s+Date\s*\(\s*\)/.test(RAW) && !/\bDate\s*\(\s*\)/.test(RAW.replace(/new\s+Date/g, "")));
  ok("no 🔀 emoji (the house rule)", RAW.indexOf("🔀") < 0);
  ok("it does not require() the pack itself (the pack is an argument)", !/require\s*\(\s*["'`]/.test(RAW));
  const win = { HA_GARDEN_START: undefined }; delete win.HA_GARDEN_START;
  const ctx = { window: win };
  let threw = null; try { vm.runInNewContext(RAW, ctx, { filename: "gardenstart.js" }); } catch (e) { threw = String(e); }
  const A = win.HA_GARDEN_START;
  ok("in a browser-like sandbox it registers window.HA_GARDEN_START and adds no other global", !threw && A && typeof A.thisWeek === "function" && Object.keys(ctx).join() === "window" && Object.keys(win).join() === "HA_GARDEN_START", threw);
  ok("…and works there with the pack (tomato indoors Feb 18 – Mar 11)", A && A.rowsFor(P.byId("tomato"), P, A.profileDefault(P), {})[0].from === "02-18");
  for (const f of ["index.html", "sw.js"]) {
    const t = fs.readFileSync(path.join(__dirname, f), "utf8");
    ok(f + " does not mention gardenstart.js or HA_GARDEN_START (no app change)", t.indexOf("gardenstart") < 0 && t.indexOf("HA_GARDEN_START") < 0);
  }
}

ok("…and after a two-year sweep of thisWeek and nowLines the pack is still untouched", J(P.crops) === PACK_SNAP);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

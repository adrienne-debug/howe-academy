// 🌱 GARDENWORK — the checker for the Garden work-and-weeds model (gardenwork.js; PLAN_garden_2026-12-01.md §4.7, §4.8, §4.13;
// research_E_workload.md Part 4). Her words 2026-12-01: "with these things planted, it would be this much work and this much
// weeds … and say when each part of the garden would need to have the weeds pulled". Nothing in the app loads the model yet,
// so this test only drives its pure functions:
//   · every coefficient carries a source from SOURCES and an honest sureness (nothing "read" from a page never opened;
//     practitioner numbers say so); every class points at real coefficients; every crop in both packs gets a class;
//   · research E's worked example (4×8 straw + drip tomatoes, 4×8 bare carrots spring and fall, a 20-ft blackberry row):
//     the weeding lines reproduce its formulas to 0.05 min, and each bed's season lands within ±30% of the research's own
//     week-by-week table and of its stated rough totals (numbers printed side by side, week by week);
//   · the shape of the model: June > January, bare > straw > fabric, carrots/onions > tomatoes per sq ft, twice the bed =
//     twice the weeding, harvest only inside the window worked out from the pack's days, empty soil still weeds, a tarp stops it;
//   · weedDue (7 at the peak or with a young crop, 10 mid-season, 14 cool, 21 cool under mulch; late = ×2 at a week, ×5 at two),
//     whatIf (bare → straw lowers the year and says by how much), tune / tuned (toward the log, bounded, COEF never changed);
//   · a pots-only garden and a quarter acre both compute with no NaN; unknown crops fall back and say so; weather in;
//   · purity, registration, one marked block, and index.html / sw.js do not name the file.
//   run: node test_garden_work.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenwork.js");
const RAW = fs.readFileSync(FILE, "utf8");
const W = require(FILE);
const P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const J = x => JSON.stringify(x);
const r1 = x => Math.round(x * 10) / 10, strip0 = r => { const o = Object.assign({}, r); delete o.id; delete o._raw; return o; };
const clone = x => JSON.parse(J(x));
const COEF0 = J(W.COEF);
const PACKS0 = J(P.crops) + J(X.crops);  // taken before the model ever sees the packs
const fn = k => typeof W[k] === "function";
// an independent calendar (Date.UTC here; the model does its own arithmetic)
const day = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 864e5;
const iso = d => new Date(d * 864e5).toISOString().slice(0, 10);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const ctx = { packs: [P, X], profile: { firstFrost: "10-22" } };
const safe = (f, dflt) => { try { return f(); } catch (e) { console.log("    (threw: " + String(e).slice(0, 200) + ")"); return dflt; } };

console.log("── 1 · the API ──");
ok("exports weekMinutes, spaceWeek, gardenWeek, season, weedDue, whatIf, tune, tuneFactor, tuned, classOf",
  ["weekMinutes", "spaceWeek", "gardenWeek", "season", "weedDue", "whatIf", "tune", "tuneFactor", "tuned", "classOf"].every(fn));
ok("exports COEF, SOURCES, LIMITS as data", W.COEF && typeof W.COEF === "object" && W.SOURCES && Array.isArray(W.LIMITS));

console.log("── 2 · every coefficient: a source, an honest sureness ──");
const SURE_OK = ["read", "quoted", "calc", "guess"];
const CK = Object.keys(W.COEF || {});
{
  const noSrc = CK.filter(k => !W.SOURCES[W.COEF[k].src]);
  ok("every coefficient's src is in SOURCES (" + CK.length + " coefficients)", CK.length > 50 && noSrc.length === 0, noSrc);
  const badSure = CK.filter(k => SURE_OK.indexOf(W.COEF[k].sure) < 0);
  ok("every sure is read | quoted | calc | guess", badSure.length === 0, badSure);
  const badRead = CK.filter(k => W.COEF[k].sure === "read" && W.SOURCES[W.COEF[k].src].how !== "opened");
  ok("nothing is \"read\" unless its source was opened", badRead.length === 0, badRead);
  const badSnip = CK.filter(k => W.SOURCES[W.COEF[k].src].how === "snippet" && W.COEF[k].sure === "read");
  ok("a search-excerpt source never gives \"read\"", badSnip.length === 0, badSnip);
  const badPract = CK.filter(k => W.SOURCES[W.COEF[k].src].kind === "practitioner" && !(W.COEF[k].sure === "quoted" && /practitioner estimate/.test(W.COEF[k].note || "")));
  ok("a practitioner number is \"quoted\" and its note says \"practitioner estimate\"", badPract.length === 0, badPract);
  const badRes = CK.filter(k => W.SOURCES[W.COEF[k].src].how === "research" && (W.COEF[k].sure === "read" || W.COEF[k].sure === "quoted"));
  ok("the research's own (or my own) numbers are never \"read\" or \"quoted\"", badRes.length === 0, badRes);
  const mine = CK.filter(k => W.COEF[k].src === "MINE" && !/mine/i.test(W.COEF[k].note || ""));
  ok("every number of my own (src MINE) says \"mine\" in its note", mine.length === 0, mine);
  const badShape = CK.filter(k => { const c = W.COEF[k]; return !(typeof c.v === "number" || (Array.isArray(c.v) && c.v.every(n => typeof n === "number"))) || !c.why || !c.unit; });
  ok("every coefficient has a number (or numbers), a unit and a why", badShape.length === 0, badShape);
  const badAlso = CK.filter(k => (W.COEF[k].also || []).some(a => !W.SOURCES[a.src]));
  ok("every `also` source is in SOURCES", badAlso.length === 0, badAlso);
  const need = ["w0", "pMonth", "mulch.bare", "mulch.organic", "mulch.fabric", "mulch.living", "bed.ground", "bed.raised1", "bed.raised", "bed.container", "irrig.drip",
    "stage.cwfp", "stage.canopy", "stage.harvest", "stage.bare", "cwfp.vigorous", "cwfp.slow", "weedC.fine", "weedC.mid", "weedC.std", "weedC.perennial",
    "c0", "care.low", "care.med", "care.high", "picks.cucumber", "picks.okra", "picks.squash", "perPick.beans", "perPick.slicer", "waterTarget", "waterTargetSummer", "gpm", "galPerSqftIn",
    "due.peak", "due.mid", "due.cool", "due.cold", "overdue.w1", "overdue.w2"];
  ok("research E Part 4's coefficients are all there", need.every(k => W.COEF[k]), need.filter(k => !W.COEF[k]));
  ok("research E's values: w0 0.25, straw 0.4, fabric 0.2, living 0.6, raised 0.6 → 0.8, pots 0.1, drip 0.8, CWFP 1.3, canopy 0.5, harvest 0.6, fine 2.0, c0 0.05, high care 3.0, 0.623 gal, 5 gpm",
    W.COEF.w0.v === 0.25 && W.COEF["mulch.organic"].v === 0.4 && W.COEF["mulch.fabric"].v === 0.2 && W.COEF["mulch.living"].v === 0.6 && W.COEF["bed.raised1"].v === 0.6 && W.COEF["bed.raised"].v === 0.8
    && W.COEF["bed.container"].v === 0.1 && W.COEF["irrig.drip"].v === 0.8 && W.COEF["stage.cwfp"].v === 1.3 && W.COEF["stage.canopy"].v === 0.5 && W.COEF["stage.harvest"].v === 0.6
    && W.COEF["weedC.fine"].v === 2.0 && W.COEF.c0.v === 0.05 && W.COEF["care.high"].v === 3.0 && W.COEF.galPerSqftIn.v === 0.623 && W.COEF.gpm.v === 5);
  ok("the Piedmont month table is research E's: 0.2 0.3 0.6 0.9 1.2 1.3 1.2 1.0 0.8 0.6 0.4 0.2", J(W.COEF.pMonth.v) === J([0.2, 0.3, 0.6, 0.9, 1.2, 1.3, 1.2, 1.0, 0.8, 0.6, 0.4, 0.2]));
  ok("research E's tags carried: weed-free weeks for slow crops \"read\" (eOrganic, opened), the month table \"guess\", w0 \"quoted\" (practitioner)",
    W.COEF["cwfp.slow"].sure === "read" && W.COEF["cwfp.slow"].src === "EORG" && W.COEF.pMonth.sure === "guess" && W.COEF.w0.sure === "quoted");
  const counts = {}; CK.forEach(k => { counts[W.COEF[k].sure] = (counts[W.COEF[k].sure] || 0) + 1; });
  const mineN = CK.filter(k => W.COEF[k].src === "MINE").length;
  console.log("     coefficients by sureness: " + J(counts) + " of " + CK.length + "; of the guesses, " + mineN + " are mine (research E gives no number)");
}
{
  const cls = W.CLASSES || {}, bad = [];
  Object.keys(cls).forEach(k => ["C", "Cdirect", "K", "trellisK", "cwfp", "picks", "perPick", "weeks"].forEach(f => { if (cls[k][f] && !W.COEF[cls[k][f]]) bad.push(k + "." + f); }));
  Object.keys(cls).forEach(k => { if (cls[k].harvest === "repeat" && !(cls[k].picks && cls[k].perPick && cls[k].weeks)) bad.push(k + " repeat without picks/perPick/weeks"); });
  ok("every crop class points at real coefficients", Object.keys(cls).length > 20 && bad.length === 0, bad);
  const badMap = Object.keys(W.CROP_CLASS || {}).filter(id => !cls[W.CROP_CLASS[id]]);
  ok("every crop → class entry names a real class", badMap.length === 0, badMap);
  const unknownIds = Object.keys(W.CROP_CLASS || {}).filter(id => !P.byId(id) && !X.byId(id));
  ok("every crop → class entry is a crop in one of the two packs", unknownIds.length === 0, unknownIds);
  const all = P.crops.concat(X.crops);
  const noCls = all.filter(c => { const r = safe(() => W.classOf(c.id, [P, X]), null); return !r || !r.cls; });
  ok("all " + all.length + " crops in both packs get a class", noCls.length === 0, noCls.map(c => c.id));
  const fb = all.filter(c => { const r = safe(() => W.classOf(c.id, [P, X]), null); return r && r.fallback; });
  ok("…and none of them falls back to the average-vegetable default", fb.length === 0, fb.map(c => c.id));
}

console.log("── 3 · research E's worked example (Rowan Co., 2026, normal year) ──");
const EX_S = [
  { id: "T", name: "Bed T", kind: "bed", w: 4, l: 8, mulch: "organic", water: "drip", yearBuilt: 2026 },
  { id: "C", name: "Bed C", kind: "bed", w: 4, l: 8, mulch: "bare", water: "hand", yearBuilt: 2026, tarp: [{ on: "2026-05-25", off: "2026-08-15" }] },
  { id: "B", name: "Row B", kind: "berry", w: 3, l: 20, mulch: "organic", water: "drip" }];
const EX_P = [
  { id: "t1", crop: "tomato", space: "T", how: "plant", qty: 6, plan: { out: "2026-04-27" } },
  { id: "c1", crop: "carrot", space: "C", how: "direct", plan: { sown: "2026-03-02" } },
  { id: "c2", crop: "carrot", space: "C", how: "direct", plan: { sown: "2026-08-17" } },
  { id: "b1", crop: "blackberry", space: "B", qty: 7, planted: "2022" }];
// the research's own week table (minutes, Bed T / Bed C / Row B; Nov 2–30 "weed 2–3/wk" for carrots, leaf mulch 15 once)
const EX_TABLE = [
  ["2026-02-16", 0, 20, 40], ["2026-02-23", 0, 0, 1], ["2026-03-02", 0, 35, 6], ["2026-03-09", 0, 27, 16], ["2026-03-16", 0, 27, 1], ["2026-03-23", 0, 7, 1],
  ["2026-03-30", 0, 11, 4], ["2026-04-06", 0, 11, 2], ["2026-04-13", 30, 11, 4], ["2026-04-20", 30, 11, 2], ["2026-04-27", 25, 11, 2], ["2026-05-04", 9.4, 7, 5],
  ["2026-05-11", 22.4, 7, 3], ["2026-05-18", 12, 30, 3], ["2026-05-25", 9, 10, 5], ["2026-06-01", 13, 0, 32], ["2026-06-08", 13, 0, 33], ["2026-06-15", 16, 0, 35],
  ["2026-06-22", 13, 0, 33], ["2026-06-29", 20, 0, 20], ["2026-07-06", 27, 0, 10], ["2026-07-13", 28, 0, 50], ["2026-07-20", 20, 0, 5], ["2026-07-27", 20, 0, 3],
  ["2026-08-03", 17, 0, 12], ["2026-08-10", 15, 0, 2], ["2026-08-17", 14, 35, 2], ["2026-08-24", 14, 33, 2], ["2026-08-31", 12, 37, 2], ["2026-09-07", 12, 15, 2],
  ["2026-09-14", 11, 10, 2], ["2026-09-21", 9, 10, 2], ["2026-09-28", 6, 15, 2], ["2026-10-05", 5, 7, 1], ["2026-10-12", 5, 4, 1], ["2026-10-19", 40, 4, 1],
  ["2026-10-26", 15, 4, 0], ["2026-11-02", 0, 2.5, 15], ["2026-11-09", 0, 2.5, 0], ["2026-11-16", 0, 2.5, 0], ["2026-11-23", 0, 2.5, 0]];
const STATED = { T: 6.5 * 60, C: 7 * 60, B: 6.5 * 60 };
const EX_IN = clone([EX_S, EX_P]);
const SEASON = safe(() => W.season(EX_S, EX_P, 2026, ctx), null);
ok("season() runs on the worked example", SEASON && Array.isArray(SEASON.weeks) && SEASON.weeks.length === 52);
if (SEASON) {
  const tableSum = [1, 2, 3].map(i => EX_TABLE.reduce((a, r) => a + r[i], 0));
  const mineSum = ["T", "C", "B"].map(k => SEASON.bySpace[k]);
  console.log("     week        research T / C / B   │  model T / C / B");
  SEASON.weeks.forEach(w => {
    const r = EX_TABLE.find(x => x[0] === w.start);
    const m = ["T", "C", "B"].map(k => w.bySpace[k] || 0);
    if (r || m.some(x => x >= 1)) console.log("     " + w.start + "  " + (r ? [r[1], r[2], r[3]].map(x => String(x).padStart(5)).join(" ") : "    —     —     —") + "    │ " + m.map(x => x.toFixed(1).padStart(6)).join(" "));
  });
  console.log("     season (h)   research table " + tableSum.map(x => (x / 60).toFixed(1)).join(" / ") + "; research says ≈ 6.5 / 7 / 6.5; model " + mineSum.map(x => (x / 60).toFixed(1)).join(" / "));
  ["T", "C", "B"].forEach((k, i) => {
    ok("Bed " + k + ": the model's season (" + (mineSum[i] / 60).toFixed(1) + " h) is within ±30% of the research's own week table (" + (tableSum[i] / 60).toFixed(1) + " h)", near(mineSum[i], tableSum[i], 0.3 * tableSum[i]));
    ok("Bed " + k + ": …and within ±30% of the research's stated total (" + (STATED[k] / 60) + " h)", near(mineSum[i], STATED[k], 0.3 * STATED[k]));
  });
  ok("the research's point holds: carrots (a \"simple\" crop) cost within 25% of staked tomatoes", near(mineSum[1], mineSum[0], 0.25 * mineSum[0]));
  const wk = (pid, sid, d) => W.weekMinutes(EX_P.find(p => p.id === pid), EX_S.find(s => s.id === sid), d, ctx);
  // the weeding lines, exactly as research E writes them
  ok("Bed T weeding = 1.54 × P × S: May 4 (P 1.2, young crop S 1.3) → 2.4", near(wk("t1", "T", "2026-05-04").weed, 32 * 0.25 * 1.2 * 0.4 * 0.6 * 0.8 * 1.3, 0.05), wk("t1", "T", "2026-05-04").weed);
  ok("Bed T: June, leaves shading the soil (S 0.5) → 1.0", near(wk("t1", "T", "2026-06-08").weed, 32 * 0.25 * 1.3 * 0.4 * 0.6 * 0.8 * 0.5, 0.05), wk("t1", "T", "2026-06-08").weed);
  ok("Bed C weeding = 9.6 × P × S: Mar 9 (P 0.6, S 1.3) → 7.5", near(wk("c1", "C", "2026-03-09").weed, 32 * 0.25 * 0.6 * 1.0 * 0.6 * 1.0 * 1.3 * 2.0, 0.05), wk("c1", "C", "2026-03-09").weed);
  const noTarp = Object.assign({}, EX_S[1], { tarp: [] });
  ok("Bed C: fall carrots Aug 24 (P 1.0, S 1.3) → 12.5 (research: 13; its table leaves out its own tarp factor)", near(W.weekMinutes(EX_P[2], noTarp, "2026-08-24", ctx).weed, 9.6 * 1.0 * 1.3, 0.05), W.weekMinutes(EX_P[2], noTarp, "2026-08-24", ctx).weed);
  ok("Bed C with research E's tarp coefficient: the 3 weeks after the tarp comes off weed at 30% (" + wk("c2", "C", "2026-08-24").weed + ")", near(wk("c2", "C", "2026-08-24").weed, 9.6 * 1.0 * 1.3 * 0.3, 0.05) && near(wk("c2", "C", "2026-09-14").weed, 9.6 * 0.8 * 1.3, 0.05), [wk("c2", "C", "2026-08-24").weed, wk("c2", "C", "2026-09-14").weed]);
  ok("Row B weeding = 2.3 × P: June (P 1.3) → 3.0", near(wk("b1", "B", "2026-06-08").weed, 60 * 0.25 * 1.3 * 0.4 * 1.0 * 0.8 * 0.6 * 0.8, 0.05), wk("b1", "B", "2026-06-08").weed);
  const hand = wk("c2", "C", "2026-08-24").parts.find(x => x.what === "water by hand");
  ok("Bed C hand-watering at a 0.7-in deficit = 0.623 × 32 × 0.7 ÷ 5 + 1 ≈ 4 min (fall carrots, Aug 24)", hand && near(hand.minutes, 0.623 * 32 * 0.7 / 5 + 1, 0.05), wk("c2", "C", "2026-08-24").parts);
  ok("Bed T care = 32 × 0.05 × 3.0 = 4.8 min a week", near(wk("t1", "T", "2026-06-08").care, 4.8, 0.05));
  ok("Bed C under the tarp (Jun–Aug 15): nothing at all", ["2026-06-08", "2026-07-06", "2026-08-03"].every(d => { const g = W.spaceWeek(EX_S[1], EX_P, d, ctx); return g.weed === 0 && g.water === 0; }));
  ok("Row B's picking is in June, as research E has it", SEASON.weeks.filter(w => (w.bySpace.B || 0) > 25 && w.start >= "2026-06-01" && w.start <= "2026-06-30").length >= 3);
  ok("the year's peak week is in the growing season, the lightest in winter", SEASON.heaviest.start >= "2026-04-01" && SEASON.heaviest.start <= "2026-10-31" && (SEASON.lightest.start < "2026-03-01" || SEASON.lightest.start > "2026-11-15"), [SEASON.heaviest, SEASON.lightest]);
  ok("season totals by kind add up to the total", near(Object.values(SEASON.byKind).reduce((a, b) => a + b, 0), SEASON.total, 0.5));
  ok("season totals by space add up to the total", near(Object.values(SEASON.bySpace).reduce((a, b) => a + b, 0), SEASON.total, 1));
  ok("…and the weeks add up to the total", near(SEASON.weeks.reduce((a, w) => a + w.total, 0), SEASON.total, 1));
  ok("season says it in words, and carries LIMITS", /for the year/.test(SEASON.says) && Array.isArray(SEASON.limits) && SEASON.limits.length >= 4, SEASON.says);
  console.log("     " + SEASON.says + " · by kind (min) " + J(SEASON.byKind));
}
ok("season() did not change its inputs", J([EX_S, EX_P]) === J(EX_IN));
{
  const noQty = clone(EX_P); delete noQty[3].qty;
  const a = safe(() => W.season([EX_S[2]], [noQty[3]], 2026, ctx), { total: NaN }), b = W.season([EX_S[2]], [EX_P[3]], 2026, ctx);
  ok("with no plant count, the blackberry row's plants come from the crop list's spacing (60 sq ft at 36 in → 7 plants: " + a.total + " = " + b.total + ")", a.total === b.total && a.total > 0);
}

console.log("── 4 · the shape of the model ──");
const bed = (o) => Object.assign({ id: "x", kind: "rows", w: 4, l: 8, mulch: "bare", water: "hand" }, o || {});
{
  const jun = W.spaceWeek(bed(), [], "2026-06-08", ctx), jan = W.spaceWeek(bed(), [], "2026-01-12", ctx);
  ok("an empty bed still grows weeds (bare, June: " + jun.weed + " min)", jun.weed > 0 && jun.parts.some(p => /empty/.test(p.because)), jun.parts);
  ok("June weeding > January weeding for the same empty bed (" + jun.weed + " > " + jan.weed + ")", jun.weed > jan.weed * 3);
  ok("the because says it plainly: \"bare soil in June … weeds at their peak\"", jun.parts.some(p => /bare soil in June/.test(p.because) && /weeds at their peak/.test(p.because)), jun.parts.map(p => p.because));
  const tom = { id: "p", crop: "tomato", space: "x", how: "plant", plan: { out: "2026-04-27" } };
  const wJun = W.weekMinutes(tom, bed(), "2026-06-15", ctx).weed, wJan = W.spaceWeek(bed(), [tom], "2026-01-12", ctx).weed;
  ok("…and with tomatoes in it: June > January", wJun > wJan, [wJun, wJan]);
  const by = m => W.weekMinutes(tom, bed({ mulch: m }), "2026-05-11", ctx).weed;
  ok("bare > straw > fabric (" + [by("bare"), by("organic"), by("fabric")].join(" > ") + ")", by("bare") > by("organic") && by("organic") > by("fabric") && by("fabric") > 0);
  ok("straw is about 40% of bare, fabric about 20%", near(by("organic") / by("bare"), 0.4, 0.01) && near(by("fabric") / by("bare"), 0.2, 0.01));
  ok("the because says \"straw or leaf mulch: about 40% of bare\"", /about 40% of bare/.test(W.weekMinutes(tom, bed({ mulch: "straw" }), "2026-05-11", ctx).parts.map(p => p.because).join()));
  // carrots and onions vs transplanted tomatoes, per sq ft, same week, both young
  const car = { id: "c", crop: "carrot", space: "x", how: "direct", plan: { sown: "2026-04-27" } };
  const oni = { id: "o", crop: "onion-bulb", space: "x", how: "plant", plan: { out: "2026-04-27" } };
  const wk = p => W.weekMinutes(p, bed(), "2026-05-11", ctx).weed / 32;
  ok("carrots cost more weeding per sq ft than transplanted tomatoes (" + wk(car).toFixed(3) + " > " + wk(tom).toFixed(3) + ")", wk(car) > 1.5 * wk(tom));
  ok("onions too (" + wk(oni).toFixed(3) + " > " + wk(tom).toFixed(3) + ")", wk(oni) > 1.5 * wk(tom));
  ok("the because says carrots are slow to hand-weed", /slow to hand-weed/.test(W.weekMinutes(car, bed(), "2026-05-11", ctx).parts.filter(p => p.kind === "weed").map(p => p.because).join()));
  const perWeek = p => { let m = 0, n = 0; W.weekStarts(2026).forEach(d => { const r = W.weekMinutes(p, bed({ id: "a" }), d, ctx); if (r.active) { m += r.weed; n++; } }); return n ? m / n : 0; };
  const pwCar = perWeek(Object.assign({}, car, { space: "a", plan: { sown: "2026-03-02" } })), pwTom = perWeek(Object.assign({}, tom, { space: "a" }));
  ok("…and over their whole time in the ground, carrots take more than twice the weeding a week of tomatoes (" + pwCar.toFixed(1) + " vs " + pwTom.toFixed(1) + " min a week)", pwCar > 2 * pwTom);
  // twice the size
  const small = W.season([bed({ id: "a" })], [Object.assign({}, tom, { space: "a" })], 2026, ctx), big = W.season([bed({ id: "a", w: 8 })], [Object.assign({}, tom, { space: "a" })], 2026, ctx);
  ok("a bed twice the size costs twice the weeding (" + small.byKind.weed + " → " + big.byKind.weed + ")", near(big.byKind.weed / small.byKind.weed, 2, 0.02));
  ok("…and about twice the work in all (" + small.total + " → " + big.total + "; fixed minutes like the hose don't double)", big.total / small.total > 1.7 && big.total / small.total <= 2.01);
  // raised and containers
  const ground = W.weekMinutes(tom, bed(), "2026-05-11", ctx).weed, raised1 = W.weekMinutes(tom, bed({ kind: "bed", yearBuilt: 2026 }), "2026-05-11", ctx).weed;
  const raised = W.weekMinutes(tom, bed({ kind: "bed", yearBuilt: 2020 }), "2026-05-11", ctx).weed, pot = W.weekMinutes(tom, bed({ kind: "container", w: 2, l: 16 }), "2026-05-11", ctx).weed;
  ok("in-ground > older raised bed > new raised bed > pots", ground > raised && raised > raised1 && raised1 > pot && pot > 0, [ground, raised, raised1, pot]);
  ok("drip cuts weeding to 80% of hand watering", near(W.weekMinutes(tom, bed({ water: "drip" }), "2026-05-11", ctx).weed / ground, 0.8, 0.01));
}
{
  // harvest only inside the window worked out from the pack's days to harvest
  const days = +/(\d+)/.exec(P.byId("tomato").ncs.days.T)[1];
  const out = "2026-04-27", first = day(out) + days, frost = day("2026-10-22");
  const tom = { id: "p", crop: "tomato", space: "x", how: "plant", plan: { out } };
  const bad = [], seen = [];
  for (let d = day("2026-01-05"); d < day("2027-01-04"); d += 7) {
    const h = W.weekMinutes(tom, bed(), iso(d), ctx).harvest, inside = d + 6 >= first && d <= frost;
    if ((h > 0) !== inside) bad.push(iso(d) + ":" + h);
    if (h > 0) seen.push(iso(d));
  }
  ok("tomatoes (NC State: " + P.byId("tomato").ncs.days.T + " days from transplant; out Apr 27) are picked only from the week of " + iso(first) + " to the first frost (Oct 22)", bad.length === 0 && seen.length > 10, bad);
  const noFrost = { packs: [P, X] }, bad2 = [], last = first + 7 * W.COEF["pickWeeks.tomato"].v - 1;
  for (let d = day("2026-01-05"); d < day("2027-01-04"); d += 7) { const h = W.weekMinutes(tom, bed(), iso(d), noFrost).harvest, inside = d + 6 >= first && d <= last; if ((h > 0) !== inside) bad2.push(iso(d)); }
  ok("…and with no frost date given, for pickWeeks.tomato (" + W.COEF["pickWeeks.tomato"].v + ") weeks", bad2.length === 0, bad2);
  const cdays = +/(\d+)/.exec(P.byId("carrot").ncs.days.S)[1], car = { id: "c", crop: "carrot", space: "x", how: "direct", plan: { sown: "2026-03-02" } }, hw = [];
  for (let d = day("2026-01-05"); d < day("2027-01-04"); d += 7) if (W.weekMinutes(car, bed(), iso(d), ctx).harvest > 0) hw.push(iso(d));
  const cFirst = day("2026-03-02") + cdays;
  ok("carrots (" + P.byId("carrot").ncs.days.S + " days from seed) are dug once, in the week of " + iso(cFirst), hw.length === 1 && day(hw[0]) <= cFirst && day(hw[0]) + 6 >= cFirst, hw);
  const bas = { id: "b", crop: "basil", space: "x", how: "direct", plan: { sown: "2026-05-04" } }, bdays = +/(\d+)/.exec(P.byId("basil").ncs.days.S)[1], hb = [];
  for (let d = day("2026-01-05"); d < day("2027-01-04"); d += 7) if (W.weekMinutes(bas, bed(), iso(d), ctx).harvest > 0) hb.push(iso(d));
  ok("basil sown outside counts NC State's seed days (" + P.byId("basil").ncs.days.S + "), not its transplant days (" + P.byId("basil").ncs.days.T + ")", hb.length > 0 && day(hb[0]) <= day("2026-05-04") + bdays && day(hb[0]) + 6 >= day("2026-05-04") + bdays, hb[0]);
  const did = Object.assign({}, tom, { did: { first: "2026-07-01", done: "2026-08-15" } }), hd = [];
  for (let d = day("2026-01-05"); d < day("2027-01-04"); d += 7) if (W.weekMinutes(did, bed(), iso(d), ctx).harvest > 0) hd.push(iso(d));
  ok("what really happened wins: first pick Jul 1, pulled Aug 15 → picking only those weeks", hd[0] === "2026-06-29" && hd[hd.length - 1] === "2026-08-10", hd);
  const afterDone = W.spaceWeek(bed(), [did], "2026-09-07", ctx);
  ok("…and after it's pulled the bed is empty soil, still weeding", afterDone.plantings.length === 1 && afterDone.plantings[0].total === 0 && afterDone.weed > 0);
}

console.log("── 5 · weedDue ──");
{
  const s = bed();
  const peak = W.weedDue(s, [], "2026-06-01", "2026-06-05", ctx), mid = W.weedDue(s, [], "2026-09-07", "2026-09-10", ctx);
  const coolBare = W.weedDue(s, [], "2026-11-02", "2026-11-05", ctx), coolMulch = W.weedDue(bed({ mulch: "organic" }), [], "2026-11-02", "2026-11-05", ctx);
  ok("peak season (June): every 7 days", peak.intervalDays === 7 && peak.dueISO === "2026-06-08", peak);
  ok("mid-season (September): every 10 days", mid.intervalDays === 10 && mid.dueISO === "2026-09-17", mid);
  ok("cool months, bare (November): every 14 days", coolBare.intervalDays === 14, coolBare);
  ok("cool months under mulch: longer, every 21 days", coolMulch.intervalDays === 21 && coolMulch.intervalDays > coolBare.intervalDays, coolMulch);
  ok("a young crop keeps it at 7 days even in October", W.weedDue(s, [{ id: "c", crop: "carrot", space: "x", how: "direct", plan: { sown: "2026-09-28" } }], "2026-10-05", "2026-10-06", ctx).intervalDays === 7);
  ok("a closed canopy in mid-season lengthens it to 14", W.weedDue(s, [{ id: "t", crop: "tomato", space: "x", how: "plant", plan: { out: "2026-04-27" } }], "2026-08-31", "2026-09-01", ctx).intervalDays === 14);
  const f = n => W.weedDue(s, [], "2026-06-01", iso(day("2026-06-08") + n), ctx);
  ok("on time ×1, a week late ×2, two weeks late ×5, and no worse after", f(0).factor === 1 && f(7).factor === 2 && f(14).factor === 5 && f(40).factor === 5 && f(3).factor > 1 && f(3).factor < 2, [f(0), f(7), f(14), f(40)].map(x => x.factor));
  ok("overdue days and a plain why", f(7).overdueDays === 7 && /7 days late/.test(f(7).why) && /about 2× as long/.test(f(7).why), f(7).why);
  ok("every answer says how sure it is (a guess)", ["guess"].indexOf(f(7).sure) >= 0 && peak.sure === "guess");
  const onTime = W.spaceWeek(s, [], "2026-06-08", Object.assign({}, ctx, { lastWeeded: { x: "2026-06-05" } }));
  const late = W.spaceWeek(s, [], "2026-06-22", Object.assign({}, ctx, { lastWeeded: { x: "2026-06-01" } }));
  ok("an overdue bed costs more: the week's weeding grows by the factor (" + onTime.weed + " → " + late.weed + ")", late.weed > onTime.weed * 2.5 && late.parts.some(p => /late/.test(p.what)), late.parts);
  ok("no weeding log: due now", W.weedDue(s, [], null, "2026-06-05", ctx).dueISO === "2026-06-05");
  ok("pots: every 21 days", W.weedDue(bed({ kind: "container" }), [], "2026-06-01", "2026-06-05", ctx).intervalDays === 21);
  ok("a compost bin needs no weeding", W.weedDue(bed({ kind: "compost" }), [], "2026-06-01", "2026-06-05", ctx).dueISO === null);
}

console.log("── 6 · whatIf ──");
{
  const S = clone(EX_S), Pl = clone(EX_P), snap = J([S, Pl]);
  const w = safe(() => W.whatIf(S, Pl, { space: "C", mulch: "organic" }, 2026, ctx), null);
  ok("switching Bed C from bare to straw lowers the year", w && w.ok && w.after.total < w.before.total && w.diffMinutes < 0, w && [w.before.total, w.after.total]);
  ok("…reports the difference in minutes and hours (" + (w && w.diffMinutes) + " min, " + (w && w.diffHours) + " h) and only Bed C moved", w && near(w.diffMinutes, w.after.total - w.before.total, 0.2) && near(w.diffHours, w.diffMinutes / 60, 0.06) && w.diffBySpace.T === 0 && w.diffBySpace.B === 0 && w.diffBySpace.C < 0);
  ok("…says it in words", w && /less for the year/.test(w.says), w && w.says);
  ok("whatIf changes nothing it was given", J([S, Pl]) === snap);
  // Bed C emptied of its carrots for this one (SHAREDBED 2026-12-03, the hub's yes): it tests straw + drip against bare + hand, not sharing
  const mv = W.whatIf(S, Pl.filter(p => p.space !== "C"), { move: { planting: "t1", to: "C" } }, 2026, ctx);
  ok("moving the tomatoes from straw + drip to the bare hand-watered bed costs more", mv.ok && mv.diffMinutes > 0 && mv.diffBySpace.T < 0 && mv.diffBySpace.C > 0, [mv.diffMinutes, mv.diffBySpace]);
  // SHAREDBED on purpose: the same move with the spring and fall carrots still in Bed C. The year goes DOWN, because in the weeks the
  // tomatoes overlap a carrot each has half the bed — the carrots' share shrinks — and the empty-bed weeding is no longer counted twice
  const mvS = W.whatIf(S, Pl, { move: { planting: "t1", to: "C" } }, 2026, ctx);
  ok("…the same move into Bed C with its two carrots: they share the weeks they overlap, so the year goes down (−220.2 min; Bed T −436.5, Bed C +216)",
    mvS.ok && mvS.diffMinutes === -220.2 && mvS.diffBySpace.T === -436.5 && mvS.diffBySpace.C === 216 && mvS.diffBySpace.B === 0, [mvS.diffMinutes, mvS.diffBySpace]);
  // the tomatoes given 24 sq ft for this one (SHAREDBED 2026-12-03, the hub's rule): with both sized the answer does not hang on how
  // an unsized planting shares, so it still tests that adding a planting adds work
  const okra = { id: "n", crop: "okra", space: "T", how: "direct", plan: { sown: "2026-05-15" }, area: 8 };
  const add = W.whatIf(S, Pl.map(p => p.id === "t1" ? Object.assign({}, p, { area: 24 }) : p), { add: okra }, 2026, ctx);
  ok("adding okra adds work; removing the blackberries takes work away", add.diffMinutes > 0 && W.whatIf(S, Pl, { remove: "b1" }, 2026, ctx).diffMinutes < 0, add.diffMinutes);
  // SHAREDBED on purpose: the old setup — okra (8 sq ft) beside tomatoes with no size. The tomatoes now get the other 24 sq ft in the
  // weeks the okra is in, not the whole bed again, so the okra adds only +8.6 min (Bed T +9.3), not the +99 it did before
  const addS = W.whatIf(S, Pl, { add: okra }, 2026, ctx);
  ok("…okra beside tomatoes with no size: the tomatoes give up its 8 sq ft in the weeks it is in (+8.6 min; Bed T +9.3)", addS.ok && addS.diffMinutes === 8.6 && addS.diffBySpace.T === 9.3, [addS.diffMinutes, addS.diffBySpace]);
  ok("drip instead of hand on Bed C lowers the year", W.whatIf(S, Pl, { space: "C", water: "drip" }, 2026, ctx).diffMinutes < 0);
  ok("an unknown change changes nothing and says so", safe(() => { const z = W.whatIf(S, Pl, { space: "nope", mulch: "organic" }, 2026, ctx); return !z.ok && z.diffMinutes === 0 && /nothing changed/.test(z.says); }, false));
}

console.log("── 7 · tune and tuned ──");
{
  const c = W.COEF["perPick.beans"];
  const up = W.tune(c, 30, 20), down = W.tune(c, 10, 20);
  ok("tune moves toward the logged time, gently (12 → " + up.v + " when the log is 1.5× the guess)", up.v > c.v && up.v < c.v * 1.5 && near(up.v, c.v * (0.8 + 0.2 * 1.5), 1e-6));
  ok("…and down when the log is shorter (12 → " + down.v + ")", down.v < c.v && down.v > c.v * 0.5);
  const wild = W.tune(c, 10000, 1);
  ok("one wild log cannot swing it: at most +20% (or −10%) a log", wild.v <= c.v * 1.2 + 1e-9 && W.tune(c, 0, 50).v >= c.v * 0.9 - 1e-9, [wild.v, W.tune(c, 0, 50).v]);
  let t = c; for (let i = 0; i < 200; i++) t = W.tune(t, 1e6, 1);
  ok("however many logs, it stays within ×0.25 … ×4 of the built-in number", t.v <= c.v * 4 + 1e-9 && t.factor <= 4, t.v);
  ok("tune works on a bare number, ignores a log with nothing predicted, and leaves a yardstick alone",
    near(W.tune(10, 15, 10), 11, 1e-9) && W.tune(c, 30, 0).v === c.v && W.tune(W.COEF["mulch.bare"], 30, 10).v === 1);
  ok("tuneFactor: a family's saved factor steps the same way and is bounded", near(W.tuneFactor(1, 30, 20), 1.1, 1e-9) && W.tuneFactor(4, 1e6, 1) === 4 && W.tuneFactor(0.25, 0, 99) === 0.25 && W.tuneFactor(undefined, 20, 20) === 1);
  const T = W.tuned(W.COEF, { "w0": 1.5, "perPick.beans": 0.5, "mulch.bare": 3, "galPerSqftIn": 2, "nope": 2, "c0": -1, "pMonth": 1.1 });
  ok("tuned applies a family's factors (w0 0.25 → " + T.w0.v + ", beans 12 → " + T["perPick.beans"].v + ")", near(T.w0.v, 0.375, 1e-9) && near(T["perPick.beans"].v, 6, 1e-9) && /tuned/.test(T.w0.note));
  ok("…scales a month table as a whole", near(T.pMonth.v[5], 1.3 * 1.1, 1e-9));
  ok("…never touches a yardstick or a unit conversion, an unknown key, or a bad factor", T["mulch.bare"].v === 1 && T.galPerSqftIn.v === 0.623 && !T.nope && T.c0.v === 0.05);
  ok("tune and tuned never change the built-in COEF", J(W.COEF) === COEF0);
  const tom = { id: "p", crop: "tomato", space: "x", how: "plant", plan: { out: "2026-04-27" } };
  ok("a tuned table passed as ctx.coef changes the minutes", W.weekMinutes(tom, bed(), "2026-06-15", Object.assign({}, ctx, { coef: T })).weed > W.weekMinutes(tom, bed(), "2026-06-15", ctx).weed * 1.4);
}

console.log("── 8 · every family: pots only, and a quarter acre ──");
const noNaN = o => !/NaN|Infinity|null/.test(J(o).replace(/"dueISO":null|"intervalDays":null|"error":null/g, ""));
{
  const S = [{ id: "p1", kind: "container", w: 2, l: 3, water: "hand" }, { id: "p2", kind: "grow bags", w: 1, l: 4 }];
  const Pl = [{ id: "a", crop: "tomato", space: "p1", how: "plant", plan: { out: "2026-05-01" } }, { id: "b", crop: "basil", space: "p2", how: "plant", plan: { out: "2026-05-10" } },
    { id: "c", crop: "lettuce-leaf", space: "p2", how: "direct", plan: { sown: "2026-09-01" } }];
  const s = safe(() => W.season(S, Pl, 2026, ctx), null);
  ok("a pots-only garden computes (" + (s && s.hours) + " h a year)", s && s.total > 0 && noNaN(s), s && s.says);
  ok("…where watering, not weeding, is the work", s && s.byKind.water > 5 * s.byKind.weed, s && s.byKind);
  ok("…and summer pots get watered every day", (() => { const r = W.weekMinutes(Pl[0], S[0], "2026-07-13", ctx); return r.parts.some(p => /^7 days/.test(p.because)); })());
}
{
  const S = [], Pl = [];
  const crops = ["tomato", "pepper", "okra", "cucumber", "squash-summer", "snap-bean-bush", "sweet-corn", "potato", "sweet-potato", "watermelon", "collards", "cabbage", "onion-bulb", "garlic", "carrot", "beet"];
  for (let i = 0; i < 30; i++) { S.push({ id: "r" + i, kind: "rows", w: 3, l: 100, mulch: i % 3 === 0 ? "organic" : "bare", water: i % 2 ? "drip" : "overhead" }); }
  crops.forEach((c, i) => Pl.push({ id: "p" + i, crop: c, space: "r" + i, how: ["carrot", "beet", "snap-bean-bush", "sweet-corn", "okra"].indexOf(c) >= 0 ? "direct" : "plant", plan: { [["carrot", "beet", "snap-bean-bush", "sweet-corn", "okra"].indexOf(c) >= 0 ? "sown" : "out"]: "2026-04-2" + (i % 9) } }));
  S.push({ id: "orch", kind: "trees", w: 60, l: 60, mulch: "organic", water: "drip" }, { id: "berry", kind: "berry", w: 4, l: 80, mulch: "organic", water: "drip" }, { id: "comp", kind: "compost", w: 6, l: 6 });
  ["apple", "peach", "pear-european", "fig"].forEach((c, i) => Pl.push({ id: "t" + i, crop: c, space: "orch", qty: 4, area: 900, planted: "2020" }));
  Pl.push({ id: "bb", crop: "blueberry-rabbiteye", space: "berry", qty: 12, planted: "2021" }, { id: "rb", crop: "blackberry", space: "berry", qty: 10, area: 120, planted: "2023" });
  const area = S.reduce((a, s) => a + (s.w * s.l), 0);
  const t0 = process.hrtime.bigint();
  const s = safe(() => W.season(S, Pl, 2026, ctx), null);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  ok("a quarter acre (" + area + " sq ft, 33 spaces, " + Pl.length + " plantings) computes (" + (s && s.hours) + " h a year, " + Math.round(ms) + " ms)", s && s.total > 0 && noNaN(s) && area > 10000, s && s.says);
  ok("…the compost bin counts nothing", s && s.bySpace.comp === 0);
  ok("…and says it is not a growing space", W.spaceWeek(S.find(x => x.id === "comp"), Pl, "2026-06-15", ctx).notes.some(n => /not a growing space/.test(n)));
  const rows = s ? Object.keys(s.bySpace).filter(k => /^r\d/.test(k)).reduce((a, k) => a + s.bySpace[k], 0) : 0;
  ok("…the 30 rows (9,000 of its sq ft) are most of its work (" + (s ? Math.round(100 * rows / s.total) : "?") + "%)", s && rows > 0.5 * s.total);
  ok("…and LIMITS warns that big plots worked by machine take far less than this counts", W.LIMITS.some(l => /tiller|machine/i.test(l.what + l.why)));
  ok("…in under 2 seconds", ms < 2000);
}

console.log("── 9 · unknown crops, odd input, weather ──");
{
  const r = safe(() => W.weekMinutes({ id: "z", crop: "moonfruit", space: "x", how: "plant", plan: { out: "2026-04-27" } }, bed(), "2026-06-15", ctx), { crop: {}, notes: [] });
  ok("an unknown crop falls back to the average-vegetable class and says so", r.crop.fallback === true && r.crop.cls === "default" && r.notes.some(n => /not in the crop list/.test(n)) && r.total > 0, r.crop);
  const pk = { id: "t", crops: [{ id: "kiwano", name: "Kiwano", kind: "vegetable" }] };
  const r2 = W.weekMinutes({ id: "z", crop: "kiwano", space: "x", plan: { out: "2026-04-27" } }, bed(), "2026-06-15", { packs: [pk] });
  ok("a crop in a pack but not in the work tables falls back and says so", r2.crop.fallback === true && /not in the work tables/.test(r2.notes.join()), r2.notes);
  const ap = W.classOf("apple", [P, X]);
  ok("a crop classed by its group says which (apple → fruit trees)", ap.key === "tree" && ap.by === "group" && /group/.test(ap.why));
  const nd = W.weekMinutes({ id: "z", crop: "tomato", space: "x" }, bed(), "2026-06-15", ctx);
  ok("a planting with no dates is not counted, and says so", nd.total === 0 && /no dates/.test(nd.notes.join()));
  const wd = W.weekMinutes({ id: "z", crop: "tomato", space: "x", how: "plant", year: 2026, season: "spring" }, bed(), "2026-05-11", ctx);
  ok("…but with a year and season it takes the middle of NC State's window and says so", wd.total > 0 && /middle of the crop list/.test(wd.notes.join()), wd.notes);
  ok("a bad date gives zeros and an error, not a throw", safe(() => W.weekMinutes({ crop: "tomato" }, bed(), "2026-13-01", ctx).error && W.spaceWeek(bed(), [], "nope", ctx).error && W.weedDue(bed(), [], "2026-06-01", "x", ctx).factor === 1, false));
  const asObj = W.season({ T: EX_S[0] }, { t1: EX_P[0] }, 2026, ctx), asArr = W.season([EX_S[0]], [EX_P[0]], 2026, ctx);
  ok("spaces and plantings as database objects (keyed by id) give the same answer as arrays", asObj.total === asArr.total && asObj.total > 0);
  const lost = W.gardenWeek([bed()], [{ id: "q", crop: "tomato", space: "gone", plan: { out: "2026-04-27" } }], "2026-06-15", ctx);
  ok("a planting whose space is missing is listed as skipped, not lost", lost.skipped.length === 1 && /space/.test(lost.skipped[0].why));
  const car = { id: "c", crop: "carrot", space: "x", how: "direct", plan: { sown: "2026-08-03" } };
  const dry = W.weekMinutes(car, bed(), "2026-08-31", Object.assign({}, ctx, { weather: { "2026-08-31": { rain: 0 } } }));
  const wet = W.weekMinutes(car, bed(), "2026-08-31", Object.assign({}, ctx, { weather: { "2026-08-31": { rain: 1.5 } } }));
  ok("no rain: water the full inch by hand (0.623 × 32 × 1.0 ÷ 5 + 1 = " + (0.623 * 32 / 5 + 1).toFixed(1) + ")", near(dry.water, 0.623 * 32 / 5 + 1, 0.05), dry.water);
  ok("a soaking week: no watering, and a flush of weeds (×1.2)", wet.water === 0 && near(wet.weed / dry.weed, 1.2, 0.01), [wet.water, wet.weed, dry.weed]);
  const cold = W.weekMinutes(car, bed(), "2026-08-24", Object.assign({}, ctx, { weather: { "2026-08-24": { soilF: 50 } } }));
  ok("soil temperature from the forecast sets the pressure (50°F → 0.5 instead of August's 1.0)", near(cold.weed / W.weekMinutes(car, bed(), "2026-08-24", ctx).weed, 0.5, 0.01));
  const warmSep = W.weekMinutes(car, bed(), "2026-09-14", Object.assign({}, ctx, { weather: { "2026-09-14": { soilF: 75 } } }));
  ok("…but from September on, never above that month's figure (75°F soil in September stays 0.8)", near(warmSep.weed / W.weekMinutes(car, bed(), "2026-09-14", ctx).weed, 1, 0.01));
  const gh = W.weekMinutes({ id: "g", crop: "tomato", space: "g", how: "plant", plan: { out: "2026-03-01" } }, { id: "g", kind: "greenhouse", w: 4, l: 10, water: "hand" }, "2026-04-06", ctx);
  ok("in a greenhouse no rain falls: watering every week, even in spring", gh.water > 0 && gh.parts.some(p => /no rain reaches/.test(p.because)));
  ok("every part says how sure it is", SEASON && ["T", "C", "B"].every(id => W.spaceWeek(EX_S.find(s => s.id === id), EX_P, "2026-06-15", ctx).plantings.every(p => p.parts.every(x => SURE_OK.indexOf(x.sure) >= 0))));
}

console.log("── 10 · honest limits ──");
ok("LIMITS names the soil's seed bank, slope, shade and the gardener's speed", ["seed", "slope", "shade", "how fast you work"].every(w => W.LIMITS.some(l => (l.what + " " + l.why).toLowerCase().indexOf(w) >= 0)), W.LIMITS.map(l => l.what));
ok("…and that no study measured these minutes", W.LIMITS.some(l => /no study/i.test(l.what)));

console.log("── 11 · pure, registered, not wired in ──");
const startI = RAW.indexOf("// GARDENWORK_START"), endI = RAW.indexOf("// GARDENWORK_END");
ok("the file is one GARDENWORK_START … _END block", startI === 0 && endI > 0 && RAW.trimEnd().endsWith("// GARDENWORK_END") && RAW.split("GARDENWORK_START").length === 2 && RAW.split("GARDENWORK_END").length === 2);
ok("the header quotes her words and the date", /this much work and this much\s*\/\/\s*weeds|this much work and this much weeds/.test(RAW.slice(0, 1200)) && /2026-12-01/.test(RAW.slice(0, 600)));
const FORBID = ["db.", "fetch(", "setInterval", "setTimeout", "document.", "localStorage", "Date.now", "new Date", "Math.random"];
const hits = FORBID.filter(t => RAW.indexOf(t) >= 0);
ok("no db., fetch(, setInterval, setTimeout, document., localStorage, Date.now, new Date or Math.random anywhere in the file", hits.length === 0, hits);
ok("no 🔀 emoji (the house rule)", RAW.indexOf("🔀") < 0);
ok("the packs come in as arguments (no global pack lookup)", RAW.indexOf("HA_GARDEN_PACKS") < 0);
{
  const win = {}, sb = { window: win };
  let threw = null; try { vm.runInNewContext(RAW, sb, { filename: "gardenwork.js" }); } catch (e) { threw = String(e); }
  ok("in a browser-like sandbox it registers window.HA_GARDEN_WORK and touches nothing else", !threw && win.HA_GARDEN_WORK && typeof win.HA_GARDEN_WORK.season === "function" && Object.keys(sb).join() === "window" && Object.keys(win).join() === "HA_GARDEN_WORK", threw);
  const a = win.HA_GARDEN_WORK && win.HA_GARDEN_WORK.season(EX_S, EX_P, 2026, ctx);
  ok("…and the sandboxed copy answers the same as the Node one", a && J(a) === J(W.season(EX_S, EX_P, 2026, ctx)));
}
console.log("── 12 · a bed shared by crops with no size (SHAREDBED, the hub's check 2026-12-03) ──");
{
  const b4 = { id: "b", name: "Bed", kind: "bed", w: 4, l: 8, mulch: "bare", water: "hand" }, wk = "2026-07-13";
  const tom = { id: "t", crop: "tomato", space: "b", how: "plant", plan: { out: "2026-04-27" } }, pep = { id: "p", crop: "pepper-bell", space: "b", how: "plant", plan: { out: "2026-04-27" } },
    bas = { id: "z", crop: "basil", space: "b", how: "plant", plan: { out: "2026-04-27" } };
  const sz = (p, area) => Object.assign({}, p, { area });
  const same = (a, b) => J(W.spaceWeek(b4, a, wk, ctx).plantings.map(x => [x.total, x.area])) === J(W.spaceWeek(b4, b, wk, ctx).plantings.map(x => [x.total, x.area]))
    && J(W.season([b4], a, 2026, ctx).weeks.map(w => w.total)) === J(W.season([b4], b, 2026, ctx).weeks.map(w => w.total));
  const one = W.spaceWeek(b4, [tom], wk, ctx), oneY = W.season([b4], [tom], 2026, ctx);
  ok("one crop in a 4×8 bed: today's numbers exactly (week 4.6 / 3.8 / 4.8, 24.4 in all; year 650.7) and no share on it",
    one.weed === 4.6 && one.water === 3.8 && one.care === 4.8 && one.total === 24.4 && oneY.total === 650.7 && one.plantings[0].area === 32 && !one.plantings[0].shared
    && J(strip0(one.plantings[0])) === J(strip0(W.weekMinutes(tom, b4, wk, ctx))), [one.weed, one.water, one.care, one.total, oneY.total, one.plantings[0].area, one.plantings[0].shared]);
  const two = W.spaceWeek(b4, [tom, pep], wk, ctx);
  // week by week, among the plantings in the ground that week (the hub's rule 2026-12-03): every week both are in, the same as 16 sq ft
  // each; a week only one is in, that one has the whole bed, exactly as alone
  const byWeek = (pl, sized) => W.weekStarts(2026, ctx).every(d => { const g = W.spaceWeek(b4, pl, d, ctx), on = g.plantings.filter(x => x.active);
    if (on.length === pl.length) return J(g.plantings.map(x => [x.total, x.area])) === J(W.spaceWeek(b4, sized, d, ctx).plantings.map(x => [x.total, x.area]));
    if (on.length === 1) { const i = g.plantings.indexOf(on[0]); return on[0].area === 32 && !on[0].shared && on[0].total === W.weekMinutes(pl[i], b4, d, ctx).total; }
    return true; });
  ok("tomatoes + peppers with no sizes: 16 sq ft each this week (17.7 min, not 33.4), and every week both are in the ground", two.total === 17.7 && two.weed === 4.6
    && two.plantings.every(x => x.area === 16 && x.shared && x.shared.n === 2 && !x.shared.rest) && byWeek([tom, pep], [sz(tom, 16), sz(pep, 16)]), [two.total, two.plantings.map(x => [x.area, x.shared])]);
  const prepWk = pl => W.spaceWeek(b4, pl, "2026-04-13", ctx).plantings.map(x => [x.oneOff, x.area]);
  ok("readying the bed two weeks before they go in takes the share of their first week (16 sq ft each, not the whole bed each)",
    J(prepWk([tom, pep])) === J(prepWk([sz(tom, 16), sz(pep, 16)])) && prepWk([tom, pep]).every(x => x[0] > 0 && x[1] === 16), prepWk([tom, pep]));
  const twoY = W.season([b4], [tom, pep], 2026, ctx).total;
  ok("…their year (585.5) lies between both on 16 sq ft all year (520) and the old whole-bed-each (914.4): whoever is left after the other ends has the whole bed",
    twoY === 585.5 && W.season([b4], [sz(tom, 16), sz(pep, 16)], 2026, ctx).total === 520, twoY);
  ok("…so the bed's weeding is counted once: the same weeding as one crop on the whole bed this week", two.weed === one.weed);
  ok("three crops with no sizes = a third each in a week all three are in the ground", J(W.spaceWeek(b4, [tom, pep, bas], wk, ctx).plantings.map(x => [x.total, x.area]))
    === J(W.spaceWeek(b4, [sz(tom, 32 / 3), sz(pep, 32 / 3), sz(bas, 32 / 3)], wk, ctx).plantings.map(x => [x.total, x.area]))
    && W.spaceWeek(b4, [tom, pep, bas], wk, ctx).plantings.every(x => x.shared && x.shared.n === 3));
  const mix = W.spaceWeek(b4, [tom, pep, sz(bas, 8)], wk, ctx);
  ok("one sized planting (8 sq ft) and two without: the sized one keeps its 8, the two share the other 24",
    J(mix.plantings.map(x => x.total)) === J(W.spaceWeek(b4, [sz(tom, 12), sz(pep, 12), sz(bas, 8)], wk, ctx).plantings.map(x => x.total))
    && J(mix.plantings.map(x => x.area)) === "[12,12,8]" && mix.plantings[0].shared.rest === true && !mix.plantings[2].shared, mix.plantings.map(x => [x.area, x.shared]));
  // the hub's rule 2026-12-03 (the map half done): ONE unsized planting beside sized ones gets only what they leave
  const lone = W.spaceWeek(b4, [tom, sz(pep, 8)], wk, ctx);
  ok("one sized planting (8 sq ft) and ONE without: the one without gets the other 24, not the whole bed again",
    J(lone.plantings.map(x => x.area)) === "[24,8]" && lone.plantings[0].shared && lone.plantings[0].shared.n === 1 && lone.plantings[0].shared.rest && !lone.plantings[1].shared,
    lone.plantings.map(x => [x.area, x.shared]));
  const cel = (p, w, h) => Object.assign({}, p, { cells: { x: 0, y: 0, w, h } }), soil = g => (g.parts.find(x => x.what === "weed the empty soil") || { minutes: 0 }).minutes;
  const half = W.spaceWeek(b4, [cel(tom, 2, 2), pep], wk, ctx), solo = W.spaceWeek(b4, [cel(tom, 2, 2)], wk, ctx);
  ok("tomatoes placed on 2 × 2 squares + peppers not placed: peppers on 28 sq ft, 32 in the ground, no empty soil",
    half.plantings[1].area === 28 && half.plantings.reduce((a, x) => a + x.area, 0) === 32 && soil(half) === 0 && half.parts.every(x => x.what !== "weed the empty soil"),
    [half.plantings.map(x => x.area), soil(half)]);
  ok("tomatoes placed alone on 2 × 2: the other 28 sq ft are counted as empty soil", soil(solo) > 0 && /28 sq ft not planted/.test(solo.parts.find(x => x.what === "weed the empty soil").because)
    && solo.plantings[0].area === 4 && !solo.plantings[0].shared, solo.parts);
  const fullB = W.spaceWeek(b4, [cel(tom, 4, 4), Object.assign(cel(bas, 4, 4), { id: "z" }), pep], wk, ctx);
  ok("two placed crops filling the bed + one not placed: it gets nothing (marked full), and the bed stays 32", fullB.plantings[2].area === 0 && fullB.plantings[2].shared.full === true
    && fullB.plantings[2].total === 0 && fullB.plantings[2].active && fullB.plantings.reduce((a, x) => a + x.area, 0) === 32, fullB.plantings.map(x => [x.area, x.shared]));
  ok("…and not a minute for it in a week the bed is full, not even watering it in", W.spaceWeek(b4, [cel(tom, 4, 4), Object.assign(cel(bas, 4, 4), { id: "z" }), pep], "2026-04-27", ctx).plantings[2].total === 0);
  const full = W.spaceWeek(b4, [tom, pep, sz(bas, 20), Object.assign(sz(bas, 20), { id: "z2" })], wk, ctx);
  ok("sized plantings that fill the bed leave the others nothing, never below zero", full.plantings.slice(0, 2).every(x => x.area === 0 && x.total >= 0) && full.total >= 0, full.plantings.map(x => x.area));
  const spr = { id: "c1", crop: "carrot", space: "b", how: "direct", plan: { sown: "2026-03-02" } }, fal = { id: "c2", crop: "carrot", space: "b", how: "direct", plan: { sown: "2026-08-17" } };
  ok("a spring and a fall carrot that never meet each keep the whole bed, every week, with the same minutes as alone", W.weekStarts(2026, ctx).every(d => W.spaceWeek(b4, [spr, fal], d, ctx).plantings.every((x, i) =>
    !x.shared && x.area === 32 && x.total === W.weekMinutes([spr, fal][i], b4, d, ctx).total)));
  ok("…and the two together come out exactly as before the shared-bed rule (year 671.3 min, weeding 372.6)", (() => { const y = W.season([b4], [spr, fal], 2026, ctx); return y.total === 671.3 && y.byKind.weed === 372.6; })(),
    (() => { const y = W.season([b4], [spr, fal], 2026, ctx); return [y.total, y.byKind.weed]; })());
  const tA = d => W.spaceWeek(b4, [spr, tom, fal], d, ctx).plantings.find(x => x.id === "t").area;
  ok("a tomato beside a spring carrot and then a fall one: half the bed while a carrot is in, the whole bed between them (never a third)",
    tA("2026-05-04") === 16 && tA("2026-07-06") === 32 && tA("2026-09-07") === 16 && W.spaceWeek(b4, [spr, tom, fal], "2026-05-04", ctx).plantings.find(x => x.id === "c1").area === 16,
    ["2026-05-04", "2026-07-06", "2026-09-07"].map(tA));
  let over = 0;
  W.weekStarts(2026, ctx).forEach(d => { const g = W.spaceWeek(b4, [spr, tom, fal, pep, sz(bas, 8)], d, ctx); const a = g.plantings.filter(x => x.active).reduce((s, x) => s + x.area, 0); if (a > 32.2) over++; });   // shares are shown to one decimal: 3 × 10.7 = 32.1
  ok("in no week of the year do the growing crops add up to more than the bed", over === 0, over);
  // adding a crop with no size beside the bed's only crop (no size either) takes the first one down to half the bed in the weeks they
  // share: the year can then go DOWN (here tomatoes' tying and pruning on 16 sq ft instead of 32) — said in the hub report, not hidden
  ok("whatIf with a shared bed: adding peppers with no size gives the year of the two together (650.7 → 585.5: it goes down)", (() => {
    const w2 = W.whatIf([b4], [tom], { add: pep }, 2026, ctx); return w2.ok && w2.after.total === twoY && w2.before.total === oneY.total && w2.diffMinutes < 0; })());
}

ok("no call in this test changed the packs' crops", J(P.crops) + J(X.crops) === PACKS0);
for (const f of ["index.html", "sw.js"]) {
  const t = fs.readFileSync(path.join(__dirname, f), "utf8");
  ok(f + " does not mention gardenwork (nothing loads it yet)", t.indexOf("gardenwork") < 0 && t.indexOf("HA_GARDEN_WORK") < 0);
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

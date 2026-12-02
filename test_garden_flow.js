// 🌱 GARDENFLOW — the checker for the Garden "what comes next" steps (PLAN_garden_2026-12-01.md §4.6 item 3; her words
// 2026-12-01: "making sure the seeds are started and when they need to be started is going to be the most important thing").
// gardenflow.js is pure functions (garden.js loads it for a family with plantings); this checks the functions alone, with the real NC State
// pack, the real date engine (gardenstart.js) and the real greenhouse rules (gardengh.js):
//   · bulb onions, broccoli, tomatoes (early, on time, too late for fall, play it safe, her own dates, a recorded plant-out,
//     in a greenhouse), carrots in the ground, asparagus crowns, a direct-only crop started indoors, an extra-pack crop;
//   · NC State's window is the frame: no seedling, sown on any day of the year, is told to go out before its window opens;
//   · every step's sureness is calc / guess / yours — never "ncs" on a date; missing numbers land in `unknown`;
//   · nextStep across New Year, lines() order, late() in plain words, leap years;
//   · GARDENSTEPS (2026-12-01): the engine's row code and feeds are read first, with a before/after proof over every crop;
//     sown outside (jugs, cold frame), planted into the greenhouse, thinned
//   · purity (no database, network, timers, page, storage or clock) and not named in index.html or sw.js (garden.js loads it).
//   run: node test_garden_flow.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardenflow.js");
const RAW = fs.readFileSync(FILE, "utf8");
const F = require(FILE);
const S = require(path.join(__dirname, "gardenstart.js"));
const P = require(path.join(__dirname, "gardenpack_nc_central.js"));
const X = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const GH = require(path.join(__dirname, "gardengh.js"));
const PACK0 = JSON.stringify(P.crops), XPACK0 = JSON.stringify(X.crops);
const PROF = S.profileDefault(P), SAFE = S.profileDefault(P, { safeMode: true });
const crop = id => P.byId(id);
const run = (pl, opts, prof, ch) => F.stepsFor(pl, crop(pl.crop), P, S, prof || PROF, ch || {}, opts);
const step = (r, k) => (r && r.steps || []).filter(s => s.step === k)[0] || null;
const ISO = /^\d{4}-\d\d-\d\d$/;
const day = iso => S.isoDay(iso), add = (iso, n) => S.dayIso(day(iso) + n);
const onion = { crop: "onion-bulb", year: 2026, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-12-12" }, ts: 1 };
const tomF20 = { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-02-20" } };

console.log("API");
ok("registers stepsFor, nextStep, lines and late", ["stepsFor", "nextStep", "lines", "late"].every(k => typeof F[k] === "function"));
ok("marked block GARDENFLOW_START … GARDENFLOW_END", RAW.indexOf("// GARDENFLOW_START") === 0 && RAW.trim().slice(-17) === "// GARDENFLOW_END");
ok("without the date engine it says so instead of crashing", F.stepsFor(onion, crop("onion-bulb"), P, null)?.error && F.stepsFor(onion, crop("onion-bulb"), P, null)?.steps.length === 0);
ok("a planting with no real start day says so", !!run({ crop: "tomato", how: "indoors", did: {} })?.error && !!run({ crop: "tomato", how: "indoors", did: { sown: "2027-02-30" } })?.error);

console.log("bulb onions started indoors 2026-12-12");
{
  const r = run(onion), sp = step(r, "sprout"), po = step(r, "plantout"), hv = step(r, "harvest"), hd = step(r, "harden");
  ok("steps in order: sprout, harden, plant out, harvest (no pot-up for onions)", r.steps.map(s => s.step).join() === "sprout,harden,plantout,harvest", r.steps.map(s => s.step));
  ok("sprouting in December 2026 (5–7 days at room temperature)", sp && sp.from === "2026-12-17" && sp.to === "2026-12-19" && /59–68°F/.test(sp.note), sp);
  ok("plant-out framed by NC State's Mar 1 – 31 window in 2027", po && po.from === "2027-03-01" && po.to <= "2027-03-31" && po.frame.start === "2027-03-01" && po.frame.end === "2027-03-31" && po.frame.sure === "ncs", po);
  ok("…ready from about Feb 6 (8 weeks), never told to go out then", po && po.ready === "2027-02-06" && !po.hold && /opens Mar 1/.test(po.note), po && po.note);
  ok("hardening off begins 7–14 days before plant-out (Feb 15 – 22)", hd && hd.from === "2027-02-15" && hd.to === "2027-02-22", hd);
  ok("first picking about May 15 – Jun 28, 2027 (NC State's 75–105 days for sets, said so)", hv && hv.from === "2027-05-15" && hv.to === "2027-06-28" && hv.num.v === "75–105" && hv.num.sure === "ncs" && hv.sure === "calc" && /sets \(B\)/.test(hv.note) && /about/.test(hv.note), hv);
}

console.log("broccoli started 2026-12-28, and every other sowing day");
{
  const r = run({ crop: "broccoli", year: 2026, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2026-12-28" } }), po = step(r, "plantout");
  ok("never told to go out before Feb 15", po && po.from === "2027-02-15" && po.frame.start === "2027-02-15", po);
  ok("no days-to-come-up figure for broccoli → sprout left out and listed in unknown", !step(r, "sprout") && r.unknown.some(u => u.step === "sprout"), r.unknown);
  let bad = [];
  for (let d = day("2026-10-01"); d <= day("2027-03-31"); d += 3) {
    const pl = { crop: "broccoli", season: "spring", how: "indoors", key: "indoors-spring", did: { sown: S.dayIso(d) } };
    const p = step(run(pl), "plantout");
    if (p && !p.outside && p.from < p.frame.start) bad.push(pl.did.sown);
  }
  ok("broccoli sown any day Oct 1 – Mar 31: plant-out never before the window opens", bad.length === 0, bad);
  bad = [];
  const ids = P.crops.filter(c => c.more && c.more.weeks).map(c => c.id);
  ids.forEach(id => ["spring", "fall"].forEach(season => {
    for (let d = day("2026-06-01"); d <= day("2027-09-30"); d += 9) {
      const pl = { crop: id, season, how: "indoors", key: "indoors-" + season, did: { sown: S.dayIso(d) } };
      [PROF, SAFE].forEach(pf => { const p = step(run(pl, null, pf), "plantout"); if (p && !p.outside && p.from < p.frame.start) bad.push(id + " " + pl.did.sown); });
    }
  }));
  ok("every crop with weeks, both seasons, sown every 9 days for 16 months, plain and play-it-safe: never out before the frame", bad.length === 0, bad.slice(0, 10));
}

console.log("tomatoes");
{
  const early = { crop: "tomato", year: 2027, season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-01-05" } };
  const po = step(run(early), "plantout");
  ok("started Jan 5: \"Ready about Feb 9; hold until Apr 15\" and what holding means", po && /Ready about Feb 9; hold until Apr 15/.test(po.note) && /Holding means/.test(po.note) && po.hold === "2027-04-15" && po.from === "2027-04-15", po);
  const ps = step(run(early, null, SAFE), "plantout");
  ok("…with play it safe on: hold until May 1 (moved from Apr 15)", ps && /hold until May 1/.test(ps.note) && ps.from === "2027-05-01" && /moved from Apr 15/.test(ps.note), ps);
  ok("…and pot-up is there, labelled a rule of thumb (guess)", step(run(early), "potup") && step(run(early), "potup")?.sure === "guess" && /rule of thumb/.test(step(run(early), "potup")?.note));
  const r = run(tomF20), p2 = step(r, "plantout"), sp = step(r, "sprout");
  ok("started Feb 20: sprouts on a heat mat, the temperature said (6–8 days)", sp && sp.from === "2027-02-26" && sp.to === "2027-02-28" && /heat mat at about 70–80°F/.test(sp.note), sp);
  ok("…without a heat mat (has.mat false): counted at room temperature, slower, and it says a mat is needed", (() => { const s = step(run(tomF20, { has: { mat: false } }), "sprout"); return s && s.to > sp.to && /room temperature/.test(s.note) && /heat mat/.test(s.note); })());
  ok("…plant out Apr 15 – 29, ready from about Mar 27", p2 && p2.from === "2027-04-15" && p2.to === "2027-04-29" && p2.ready === "2027-03-27", p2);
  ok("…harden Apr 1 – 8 with the 50°F night floor for warm crops", (() => { const h = step(r, "harden"); return h && h.from === "2027-04-01" && h.to === "2027-04-08" && /50°F/.test(h.note); })());
  ok("…first picking about Jun 29 – Jul 23 (Apr 15 + 75, Apr 29 + 85)", (() => { const h = step(r, "harvest"); return h && h.from === "2027-06-29" && h.to === "2027-07-23"; })());
  const late = { crop: "tomato", year: 2027, season: "fall", how: "indoors", key: "indoors-fall", did: { sown: "2027-07-20" } };
  const lr = run(late), lp = step(lr, "plantout");
  ok("started Jul 20 for fall: says kindly it will be ready after the Aug 1 – 14 window closes", lp && lp.outside === true && /ready about Aug 24, after NC State's window closes on Aug 14/.test(lp.note) && !/too late|sorry|should have/i.test(lp.note), lp);
  ok("…and offers spring: start again Feb 18 – Mar 11, 2028 for Apr 15 – Jul 14", lr.next && lr.next.season === "spring" && lr.next.start === "2028-04-15" && lr.next.sow && lr.next.sow.start === "2028-02-18" && /Next chance: start again Feb 18 – Mar 11/.test(lp.note), lr.next);
  ok("…no harvest date promised (and said why)", !step(lr, "harvest") && lr.notes.some(n => /No harvest date/.test(n)));
  const jun = run({ crop: "tomato", season: "spring", how: "indoors", key: "indoors-spring", did: { sown: "2027-06-25" } }), jp = step(jun, "plantout");
  ok("started Jun 25 for spring: ready after Jul 14, but fits the fall window Aug 1 – 14 → planted out then", jp && !jp.outside && jp.from === "2027-08-01" && jp.frame.key === "plant-fall" && /fall window/.test(jp.note), jp);
}

console.log("her own dates and recorded days");
{
  const ch = { "plant-spring": { from: "05-10", to: "06-15" } };
  const po = step(run(tomF20, null, PROF, ch), "plantout");
  ok("a changed plant-out date moves the frame (May 10, hers, labelled yours)", po && po.from === "2027-05-10" && po.frame.sure === "yours" && po.frame.orig && /your plant-out dates/.test(po.note), po);
  const rec = run(Object.assign({}, tomF20, { did: { sown: "2027-02-20", out: "2027-05-03" } })), ro = step(rec, "plantout"), rh = step(rec, "harvest");
  ok("a recorded did.out replaces the estimate (yours, done)", ro && ro.from === "2027-05-03" && ro.to === "2027-05-03" && ro.done === "2027-05-03" && ro.sure === "yours", ro);
  ok("…and moves harvest: May 3 + 75–85 days = Jul 17 – 27", rh && rh.from === "2027-07-17" && rh.to === "2027-07-27", rh);
  ok("…hardening off (not recorded) drops out once she's planted out", !step(rec, "harden"));
  const hd = run(Object.assign({}, tomF20, { did: { sown: "2027-02-20", harden: "2027-04-03" } })), hs = step(hd, "harden");
  ok("a recorded did.harden is kept as hers", hs && hs.done === "2027-04-03" && hs.sure === "yours", hs);
  const up = run(Object.assign({}, onion, { did: { sown: "2026-12-12", up: "2026-12-30" } }));
  ok("a late did.up (came up Dec 30, not ~Dec 17) moves plant-out readiness later", step(up, "sprout")?.done === "2026-12-30" && step(up, "plantout")?.ready > step(run(onion), "plantout")?.ready, step(up, "plantout"));
}

console.log("greenhouse");
{
  const has = { gh: "60", shelf: true };
  const opts = { moreRows: (c, p, pr) => GH.ghRows(c, p, pr, has), GH };
  const gk = GH.ghRows(crop("tomato"), P, PROF, has).filter(r => r.act === "plant" && r.season === "spring")[0];
  const pl = { crop: "tomato", year: 2027, season: "spring", how: "gh", key: gk.key + "-kept60", did: { sown: "2027-01-10" } };
  const r = run(pl, opts), po = step(r, "plantout");
  ok("a greenhouse tomato uses its greenhouse row as the frame (Feb 20, not Apr 15), level suffix on the key", po && po.frame.key === gk.key && po.from === "2027-02-20" && po.act === "plant into the greenhouse", po);
  ok("…harvest counted from planting in (May 6 – 31)", step(r, "harvest") && step(r, "harvest")?.from === "2027-05-06" && step(r, "harvest")?.to === "2027-05-31", step(r, "harvest"));
  ok("…without the greenhouse rows passed in: plant-out listed in unknown, no crash", (() => { const x = run(pl); return !x.error && x.unknown.some(u => u.step === "plantout" && /greenhouse/.test(u.why)); })());
  const sp = { crop: "spinach", year: 2026, season: "winter", how: "gh", key: "gh-winter", did: { sown: "2026-10-05" } };
  const so = { moreRows: (c, p, pr) => GH.ghRows(c, p, pr, { gh: "unheated" }), GH };
  const sr = run(sp, so), sh = step(sr, "harvest"), sd = GH.shortDays(PROF.lat);
  const inShort = iso => { const n = S.mdToDoy(iso.slice(5)), a = S.mdToDoy(sd.from), b = S.mdToDoy(sd.to); return a <= b ? n >= a && n <= b : n >= a || n <= b; };
  ok("spinach sown to grow on in an unheated house: no plant-out, harvest dates never inside the under-10-hour days", sh && !step(sr, "plantout") && !inShort(sh.from) && !inShort(sh.to) && sh.sure === "guess" && /10 hours/.test(sh.note), sh);
}

console.log("seed in the ground");
{
  const r = run({ crop: "carrot", year: 2027, season: "spring", how: "seed", key: "seed-spring", did: { sown: "2027-02-10" } });
  const sp = step(r, "sprout"), th = step(r, "thin"), hv = step(r, "harvest");
  ok("carrots seeded Feb 10: sprout range 6–17 days, saying the soil's warmth isn't known", sp && sp.from === "2027-02-16" && sp.to === "2027-02-27" && /isn't known/.test(sp.note), sp);
  ok("…thin to NC State's 2 in, a rule of thumb (guess)", th && th.sure === "guess" && /2 inches/.test(th.note) && th.num.sure === "ncs", th);
  ok("…harvest about sown + 75–80 days (Apr 26 – May 1)", hv && hv.from === add("2027-02-10", 75) && hv.to === add("2027-02-10", 80) && hv.from === "2027-04-26", hv);
  ok("beans are not thinned (big seed sown at its spacing)", !step(run({ crop: "snap-bean-bush", how: "seed", key: "seed-spring", did: { sown: "2027-04-20" } }), "thin"));
  ok("\"direct\" is read as seed", step(run({ crop: "carrot", how: "direct", did: { sown: "2027-02-10" } }), "harvest")?.from === "2027-04-26");
}

console.log("planted: crowns, tubers");
{
  const a = run({ crop: "asparagus", year: 2027, season: "spring", how: "plant", key: "plant-spring", did: { out: "2027-03-01" } }), ah = step(a, "harvest");
  ok("asparagus crowns: first picking as words (2029), no made-up date", ah && !ah.from && /2029/.test(ah.words), ah);
  const p = step(run({ crop: "potato", how: "plant", key: "plant-spring", did: { out: "2027-03-01" } }), "harvest");
  ok("potatoes: tubers + 95–120 days", p && p.from === add("2027-03-01", 95) && p.to === add("2027-03-01", 120) && p.num.code === "Tu", p);
  const j = step(run({ crop: "jerusalem-artichoke", how: "plant", key: "plant-spring", did: { out: "2027-04-01" } }), "harvest");
  ok("Jerusalem artichoke \"6–8 months\": words, no date", j && !j.from && /6–8 months/.test(j.words), j);
}

console.log("unusual and missing");
{
  let r, threw = null;
  try { r = run({ crop: "carrot", year: 2027, season: "spring", how: "indoors", did: { sown: "2027-02-10" } }); } catch (e) { threw = String(e); }
  ok("a direct-only crop (carrots) given how:\"indoors\": no crash, says it is unusual", !threw && r && /usually sown straight into the garden/.test(r.unusual || ""), threw || r);
  ok("…its missing weeks-as-a-seedling land in unknown (no plant-out invented)", r && !step(r, "plantout") && r.unknown.some(u => u.step === "plantout"), r && r.unknown);
  const b = run({ crop: "beet", how: "indoors", season: "spring", did: { sown: "2027-01-20" } }), bp = step(b, "plantout");
  ok("beets started indoors (they carry 5–6 weeks): framed by NC State's seed window, said so", bp && bp.from === "2027-03-01" && /seed window/.test(bp.note), bp);
  const xt = X.byId("tomatillo");
  const xr = F.stepsFor({ crop: "tomatillo", how: "indoors", season: "spring", did: { sown: "2027-02-20" } }, xt, X, S, PROF, {});
  ok("extra-pack tomatillo: no window the engine can read → plant-out and sprout in unknown, nothing invented", !xr.error && xr.steps.length === 0 && xr.unknown.some(u => u.step === "plantout") && xr.unknown.some(u => u.step === "sprout"), xr);
  const xo = F.stepsFor({ crop: "tomatillo", how: "indoors", season: "spring", did: { sown: "2027-02-20", out: "2027-04-20" } }, xt, X, S, PROF, {}), xh = step(xo, "harvest");
  ok("…with a recorded plant-out: harvest from its own 85 days (Southern Exposure, read)", xh && xh.from === add("2027-04-20", 85) && xh.num.sure === "read" && xh.num.src === "SE", xh);
  ok("…the extra pack's number is never called NC State's", xh && !/NC State;/.test(xh.note));
  const xs = F.stepsFor({ crop: "tomatillo", how: "seed", did: { sown: "2027-04-20" } }, xt, X, S, PROF, {});
  ok("…seeded instead: its 85 days count from transplanting, so no harvest date from seed (in unknown)", !step(xs, "harvest") && xs.unknown.some(u => u.step === "harvest"), xs);
  const md = X.crops.filter(c => c.days && /^\d+(–\d+)?$/.test(String(c.days.v)) && c.more && c.more.start && c.more.start.v === "direct")[0];
  ok("an extra-pack direct crop seeded: harvest from its own days figure" + (md ? " (" + md.id + ")" : ""), !md || (() => { const h = step(F.stepsFor({ crop: md.id, how: "seed", did: { sown: "2027-03-01" } }, md, X, S, PROF, {}), "harvest"); return h && h.from === add("2027-03-01", +String(md.days.v).split("–")[0]); })());
}

console.log("sureness everywhere");
{
  const seen = { calc: 0, guess: 0, yours: 0 }, bad = [];
  const plans = [];
  P.crops.forEach(c => ["indoors", "seed", "plant"].forEach(how => ["spring", "fall"].forEach(season => ["2026-12-12", "2027-02-20", "2027-07-01"].forEach(d => {
    plans.push({ crop: c.id, how, season, key: (how === "seed" ? "seed" : how) + "-" + season, did: how === "plant" ? { out: d } : { sown: d } });
  }))));
  plans.forEach(pl => {
    let r; try { r = run(pl); } catch (e) { bad.push(pl.crop + " " + pl.how + " threw " + e); return; }
    let last = -1;
    r.steps.forEach(s => {
      if (F.SURES.indexOf(s.sure) < 0) bad.push(pl.crop + " " + s.step + " sure " + s.sure);
      if (s.sure === "ncs") bad.push(pl.crop + " " + s.step + " ncs");
      seen[s.sure] = (seen[s.sure] || 0) + 1;
      if (!s.words && (!ISO.test(s.from || "") || !ISO.test(s.to || "") || s.from > s.to)) bad.push(pl.crop + " " + s.step + " dates " + s.from + " " + s.to);
      if (s.words && (s.from || s.to) && !s.done) bad.push(pl.crop + " words with a date");
      const i = F.STEPS.indexOf(s.step); if (i < last) bad.push(pl.crop + " order"); last = i;
      if (s.num && s.num.sure === "ncs" && s.sure === "ncs") bad.push(pl.crop + " ncs date");
      if (!s.note && !s.words) bad.push(pl.crop + " " + s.step + " no note");
    });
    r.unknown.forEach(u => { if (F.STEPS.indexOf(u.step) < 0 || !u.why) bad.push(pl.crop + " unknown " + JSON.stringify(u)); });
  });
  ok("all 56 crops × indoors/seed/plant × both seasons × 3 days: valid sure, no \"ncs\" date, real dates in order, a note each", bad.length === 0, bad.slice(0, 12));
  ok("…calc and guess both occur (counts " + JSON.stringify(seen) + ")", seen.calc > 0 && seen.guess > 0 && seen.yours > 0);
}

console.log("nextStep and lines");
{
  const ns = t => F.nextStep(onion, crop("onion-bulb"), P, S, PROF, {}, t);
  ok("Dec 14, 2026: sprouting soon (in 3 days)", ns("2026-12-14")?.step === "sprout" && ns("2026-12-14")?.status === "soon" && ns("2026-12-14")?.daysUntil === 3, ns("2026-12-14"));
  ok("Dec 18: sprouting due", ns("2026-12-18")?.status === "due" && ns("2026-12-18")?.step === "sprout");
  ok("Dec 22: not seen up yet → late (a check step, within its 7 days of grace)", ns("2026-12-22")?.status === "late" && ns("2026-12-22")?.step === "sprout");
  ok("Dec 30, 2026: past sprouting → harden off waiting, 47 days ahead across New Year", ns("2026-12-30")?.step === "harden" && ns("2026-12-30")?.status === "waiting" && ns("2026-12-30")?.daysUntil === 47, ns("2026-12-30"));
  ok("Jan 1, 2027: still waiting, 45 days", ns("2027-01-01")?.daysUntil === 45 && ns("2027-01-01")?.status === "waiting");
  ok("Feb 10: harden off soon; Feb 16: due", ns("2027-02-10")?.status === "soon" && ns("2027-02-16")?.status === "due" && ns("2027-02-16")?.step === "harden");
  ok("Feb 26: harden window passed and nothing recorded → late (not a check step: no grace)", ns("2027-02-26")?.status === "late" && ns("2027-02-26")?.step === "harden");
  ok("Mar 3: hardening off never recorded gives way to plant out (due)", ns("2027-03-03")?.step === "plantout" && ns("2027-03-03")?.status === "due", ns("2027-03-03"));
  ok("Mar 20: plant-out window passed → late", ns("2027-03-20")?.step === "plantout" && ns("2027-03-20")?.status === "late", ns("2027-03-20"));
  const out = Object.assign({}, onion, { did: { sown: "2026-12-12", out: "2027-03-05" } });
  ok("with did.out Mar 5: next is the first picking, waiting", F.nextStep(out, crop("onion-bulb"), P, S, PROF, {}, "2027-03-20")?.step === "harvest");
  ok("with did.first: nothing left (null)", F.nextStep(Object.assign({}, onion, { did: { sown: "2026-12-12", out: "2027-03-05", first: "2027-05-20" } }), crop("onion-bulb"), P, S, PROF, {}, "2027-06-01") === null);
  ok("a bad today gives null, no crash", F.nextStep(onion, crop("onion-bulb"), P, S, PROF, {}, "today") === null);
  const L = F.lines({
    a: onion,
    b: tomF20,
    c: { crop: "broccoli", how: "indoors", season: "spring", key: "indoors-spring", did: { sown: "2026-12-28" } },
    d: { crop: "carrot", how: "seed", did: { sown: "2027-02-01" } },
    e: { crop: "no-such-crop", how: "seed", did: { sown: "2027-02-01" } }
  }, [P, X], S, PROF, {}, "2027-02-12");
  const rank = { late: 0, due: 1, soon: 2, waiting: 3 };
  ok("lines(): one line per known planting, most urgent first", L.length === 4 && L.every((x, i) => i === 0 || rank[L[i - 1].status] <= rank[x.status]) && L[0].status === "late" && L[0].crop === "broccoli" && L.map(x => x.status).join() === "late,due,soon,waiting", L);
  ok("…plain text with the crop and the dates", L.every(x => typeof x.line === "string" && /: /.test(x.line)) && L.some(x => /Onions, bulb: begin hardening off Feb 15 – 22 \(in 3 days\)/.test(x.line)), L.map(x => x.line));
  ok("lines() takes an array too", F.lines([onion], P, S, PROF, {}, "2027-02-12").length === 1);
}

console.log("late(): early, on time, late, in plain words");
{
  const L = (pl, pf) => F.late(pl, crop(pl.crop), P, S, pf || PROF, {});
  const on = L(onion);
  ok("onions Dec 12: on time", on.when === "on time" && /inside the window/.test(on.said), on);
  const l10 = L(Object.assign({}, onion, { did: { sown: "2027-01-14" } }));
  ok("onions Jan 14: \"started 10 days late: still fine, plant out about Mar 11\"", l10.when === "late" && l10.days === 10 && /started 10 days late: still fine, plant out about Mar 11/.test(l10.said), l10);
  const e = L({ crop: "tomato", how: "indoors", season: "spring", key: "indoors-spring", did: { sown: "2027-01-05" } });
  ok("tomatoes Jan 5: 44 days early, plant out from Apr 15", e.when === "early" && e.days === 44 && /plant out from Apr 15/.test(e.said), e);
  const t = L({ crop: "tomato", how: "indoors", season: "fall", key: "indoors-fall", did: { sown: "2027-07-20" } });
  ok("tomatoes Jul 20 for fall: too late, with the next chance", t.when === "too late" && /Next chance/.test(t.said), t);
  const all = [on, l10, e, t].map(x => x.said).join(" ");
  ok("never scolding (no \"too bad\", \"should have\", \"wrong\", \"failed\", \"missed\")", !/too bad|should have|wrong|failed|missed/i.test(all), all);
}

console.log("year boundaries and leap days");
{
  const c27 = step(run({ crop: "carrot", how: "seed", did: { sown: "2027-02-28" } }), "harvest"), c28 = step(run({ crop: "carrot", how: "seed", did: { sown: "2028-02-28" } }), "harvest");
  ok("Feb 28 + 75 days: May 14 in 2027, May 13 in 2028 (Feb 29 counted)", c27?.from === "2027-05-14" && c28?.from === "2028-05-13", [c27?.from, c28?.from]);
  const o28 = run(Object.assign({}, onion, { year: 2027, did: { sown: "2027-12-12" } }));
  ok("onions sown Dec 12, 2027: plant out from Mar 1, 2028", step(o28, "plantout")?.from === "2028-03-01");
  ok("sown on Feb 29, 2028 works", ISO.test(step(run({ crop: "carrot", how: "seed", did: { sown: "2028-02-29" } }), "harvest")?.from));
  const brk = step(run({ crop: "cabbage", how: "indoors", season: "spring", key: "indoors-spring", did: { sown: "2028-01-10" } }), "plantout");
  ok("a frame ending \"02-28\"-style months in a leap year still frames (cabbage, 2028)", brk && brk.from >= brk.frame.start, brk);
}

console.log("GARDENSTEPS A7: the engine's code and feeds — read first, same dates as before");
{
  // the before/after proof. corpus(): all 56 crops × (plain, play it safe, her changed dates) × every row of both seasons as a
  // planting (indoors, seed, plant, and the greenhouse rows of three houses) × 8 start days × (stepsFor, late, nextStep on two
  // days). The two fingerprints were taken from origin/main's gardenflow.js + gardenstart.js (22d678e1, 2026-12-01), before
  // the engine gave rows a code and indoors rows feeds; any date that moves changes them.
  function corpus(F, S, P, GH) {
    const crypto = require("crypto");
    const strip = rows => rows.map(r => { const x = Object.assign({}, r); delete x.code; delete x.feeds; return x; });
    const PROF = S.profileDefault(P), SAFE = S.profileDefault(P, { safeMode: true });
    const CH = { "plant-spring": { from: "04-25", to: "06-10" }, "plant-fall": { from: "08-05", to: "08-25" }, "indoors-spring": { from: "01-20", to: "02-10" } };
    const profs = [["plain", PROF, {}], ["safe", SAFE, {}], ["changed", PROF, CH]];
    const eng = [], flow = [];
    const HAS = [{ gh: "60", shelf: true }, { gh: "unheated" }, { gh: "45" }];
    const DAYS = ["2026-08-01", "2026-10-15", "2026-12-12", "2027-01-20", "2027-02-20", "2027-03-25", "2027-05-10", "2027-07-01"];
    const TODAY = ["2027-02-01", "2027-04-20"];
    P.crops.forEach(c => profs.forEach(([pn, pf, ch]) => {
      const rows = S.rowsFor(c, P, pf, ch);
      eng.push([c.id, pn, strip(rows)]);
      const plans = [];
      ["spring", "fall"].forEach(season => {
        rows.filter(r => r.season === season).forEach(r => plans.push({ how: r.place, season, key: r.key }));
        plans.push({ how: "indoors", season });
      });
      HAS.forEach((has, hi) => GH.ghRows(c, P, pf, has).forEach(r => plans.push({ how: "gh", season: r.season, key: r.key, hi })));
      plans.forEach(pl => DAYS.forEach(d => {
        const opts = pl.hi !== undefined ? { moreRows: (cc, pp, pr) => GH.ghRows(cc, pp, pr, HAS[pl.hi]), GH } : {};
        const p = { crop: c.id, how: pl.how, season: pl.season, key: pl.key, did: pl.how === "plant" ? { out: d } : { sown: d } };
        let out;
        try {
          out = [F.stepsFor(p, c, P, S, pf, ch, opts), F.late(p, c, P, S, pf, ch, opts), TODAY.map(t => F.nextStep(p, c, P, S, pf, ch, t, opts))];
        } catch (e) { out = "threw " + e; }
        flow.push([c.id, pn, pl, d, out]);
      }));
    }));
    const h = x => crypto.createHash("sha1").update(JSON.stringify(x)).digest("hex");
    return { eng: h(eng), flow: h(flow), nEng: eng.length, nFlow: flow.length };
  }
  
  const before = { eng: "5ab673c028b0d1fe7d7fdaa96c72b8c33bdc0c88", flow: "54783a78897822477a48d68949b3e74eee7772f4", nEng: 168, nFlow: 16008 };
  const now = corpus(F, S, P, GH);
  ok("before/after over " + now.nFlow + " plantings: the engine's rows (code and feeds aside) are exactly main's", now.eng === before.eng && now.nEng === before.nEng, now);
  ok("… and every step, late() and nextStep() is exactly main's", now.flow === before.flow && now.nFlow === before.nFlow, now);
  const rowsOf = id => S.rowsFor(crop(id), P, PROF, {});
  ok("the engine gives each pack row its calendar code (onion seed S, onion sets B, tomato T) and each indoors row feeds", rowsOf("onion-bulb").filter(r => r.place === "seed").every(r => r.code === "S") && rowsOf("onion-bulb").filter(r => r.place === "plant").every(r => r.code === "B")
    && rowsOf("tomato").filter(r => r.place === "indoors").map(r => r.key + ">" + r.feeds).join() === "indoors-spring>plant-spring,indoors-fall>plant-fall");
  // the flow reads them: with every note blanked, a row's code still says it plants young plants
  const blank = Object.assign({}, S, { rowsFor: (...a) => S.rowsFor(...a).map(r => Object.assign({}, r, { note: "" })) });
  const bp = step(F.stepsFor(tomF20, crop("tomato"), P, blank, PROF, {}), "plantout");
  ok("notes blanked: the plant row's code (T) still frames tomatoes (Apr 15, plant-spring) — not read from the words", bp && bp.from === "2027-04-15" && bp.frame.key === "plant-spring", bp);
  const asp = step(F.stepsFor({ crop: "asparagus", how: "plant", key: "plant-spring", did: { out: "2027-03-01" } }, crop("asparagus"), P, blank, PROF, {}), "harvest");
  ok("… and crowns (C) still count from NC State's crown figure", asp && asp.num.code === "C", asp);
  // and pairs by feeds: an indoors row whose key no longer counts in order still feeds its own plant row
  const renum = Object.assign({}, S, { rowsFor: (...a) => S.rowsFor(...a).map(r => r.place === "indoors" && r.season === "spring" ? Object.assign({}, r, { key: r.key + "-2" }) : r) });
  const lt = F.stepsFor({ crop: "tomato", season: "fall", how: "indoors", key: "indoors-fall", did: { sown: "2027-07-20" } }, crop("tomato"), P, renum, PROF, {});
  ok("indoors rows renumbered: the next chance still finds the spring sowing by feeds (start again Feb 18)", lt.next && lt.next.sow && lt.next.sow.start === "2028-02-18", lt.next);
  // rows without code/feeds (an older engine, greenhouse rows): the old way, same answer
  const strip = Object.assign({}, S, { rowsFor: (...a) => S.rowsFor(...a).map(r => { const x = Object.assign({}, r); delete x.code; delete x.feeds; return x; }) });
  const diff = [];
  P.crops.forEach(c => ["indoors", "seed", "plant"].forEach(how => ["spring", "fall"].forEach(season => ["2026-12-12", "2027-02-20", "2027-07-01"].forEach(d => {
    const pl = { crop: c.id, how, season, key: how + "-" + season, did: how === "plant" ? { out: d } : { sown: d } };
    if (JSON.stringify(F.stepsFor(pl, c, P, S, PROF, {})) !== JSON.stringify(F.stepsFor(pl, c, P, strip, PROF, {}))) diff.push(c.id + " " + how + " " + season + " " + d);
  }))));
  ok("without code and feeds the fallback gives the same steps (56 crops × 3 ways × 2 seasons × 3 days)", diff.length === 0, diff.slice(0, 6));
}

console.log("GARDENSTEPS: sown outside, planted into the greenhouse, thinned");
{
  const jugs = { moreRows: (c, p, pr) => GH.ghRows(c, p, pr, { jugs: true, frame: true }), GH };
  const r = run({ crop: "broccoli", season: "spring", how: "outside", key: "jugs-spring", did: { sown: "2027-01-20" } }, jugs);
  ok("broccoli sown in milk jugs Jan 20: framed by NC State's plant-out window, no hardening off (outside already), said so", step(r, "plantout") && step(r, "plantout").frame.key === "plant-spring" && !step(r, "harden") && r.notes.some(n => /no hardening off/.test(n)) && !r.error, r);
  const o = run({ crop: "onion-bulb", season: "fall", how: "outside", key: "frame-fall", did: { sown: "2026-11-10" } }, jugs);
  ok("onion seed in a cold frame Nov 10: goes out in the next window after it (spring), not before", step(o, "plantout") && step(o, "plantout").from >= "2027-03-01" && step(o, "plantout").frame.start >= "2027-01-01", step(o, "plantout"));
  const has = { gh: "60" }, opts = { moreRows: (c, p, pr) => GH.ghRows(c, p, pr, has), GH };
  const gk = GH.ghRows(crop("tomato"), P, PROF, has).filter(x => x.act === "plant" && x.season === "spring")[0];
  const g = run({ crop: "tomato", season: "spring", how: "gh", key: gk.key + "-kept60", did: { out: "2027-02-25" } }, opts);
  ok("young tomatoes planted into the greenhouse Feb 25 (did.out, no did.sown): no sprouting step, planted in, first picking counted from it", !step(g, "sprout") && step(g, "plantout")?.done === "2027-02-25" && !!step(g, "harvest") && !g.unknown.some(u => u.step === "sprout"), g);
  const th = run({ crop: "carrot", how: "seed", did: { sown: "2027-02-10", thinned: "2027-03-08" } });
  ok("did.thinned marks thinning done on her day (yours)", step(th, "thin")?.done === "2027-03-08" && step(th, "thin")?.sure === "yours");
  ok("…and the next step is the first picking", F.nextStep({ crop: "carrot", how: "seed", did: { sown: "2027-02-10", up: "2027-02-20", thinned: "2027-03-08" } }, crop("carrot"), P, S, PROF, {}, "2027-03-09")?.step === "harvest");
}

console.log("purity");
{
  const code = RAW.replace(/\/\/[^\n]*/g, "");
  ["db.", "fetch(", "setInterval", "setTimeout", "document.", "localStorage", "Date.now", "XMLHttpRequest", "firebase"].forEach(w => ok("no " + w, code.indexOf(w) < 0));
  ok("no new Date() with no argument (no Date at all)", !/new Date\s*\(/.test(code) && !/\bDate\./.test(code));
  ok("no HA_GARDEN_PACKS / HA_GARDEN_START lookups (everything is an argument)", code.indexOf("HA_GARDEN_PACKS") < 0 && code.indexOf("HA_GARDEN_START") < 0);
  ok("inputs are not changed by any call in this test", JSON.stringify(P.crops) === PACK0 && JSON.stringify(X.crops) === XPACK0 && onion.did.sown === "2026-12-12" && !onion.did.out && Object.keys(onion).join() === "crop,year,season,how,key,did,ts");
  const win = {}, ctx = { window: win };
  let threw = null; try { vm.runInNewContext(RAW, ctx, { filename: "gardenflow.js" }); } catch (e) { threw = String(e); }
  ok("in a browser-like sandbox it registers window.HA_GARDEN_FLOW and nothing else", !threw && win.HA_GARDEN_FLOW && typeof win.HA_GARDEN_FLOW.stepsFor === "function" && Object.keys(win).join() === "HA_GARDEN_FLOW", threw);
  ok("…and answers the same as the Node copy", JSON.stringify(win.HA_GARDEN_FLOW.stepsFor(onion, crop("onion-bulb"), P, S, PROF, {})) === JSON.stringify(run(onion)));
  for (const f of ["index.html", "sw.js"]) {
    const t = fs.readFileSync(path.join(__dirname, f), "utf8");
    ok(f + " does not mention gardenflow (garden.js loads it, not the app)", t.indexOf("gardenflow") < 0 && t.indexOf("HA_GARDEN_FLOW") < 0);
  }
}

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

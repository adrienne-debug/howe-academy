// 🌱 GARDENCALFROST — the checker for plan step 12 part B (hub brief 2026-12-03): gardencal_frost.js turns a published region
// calendar + a place's two median 32 °F dates into WORKED-OUT windows in the shape gardenstart.js reads.
//   · the file is pure (no fetch, db, storage, document, timers, clock) and registers window.HA_GARDEN_CALFROST;
//   · the anchors are the ones NOTES_garden_offsets.md states, and EVERY corrected offset in that note's §3 table equals what
//     offsetsFrom() computes from the merged central pack (the note and the code cannot drift apart);
//   · round trip: central NC's own anchors give back all 119 NC State windows exactly; a place k days later gives every window
//     k days later;
//   · every window is labelled worked out (sure "calc", src "FROSTCALC", a note that says so) — never "ncs";
//   · short seasons, overlaps, a year overrun, missing or impossible dates: nothing silently dropped, every gap has a why;
//   · gardenstart.js rowsFor / thisWeek run on the worked-out pack, and its copies carry no NC State cells;
//   · no family's name, town or ZIP in the file.
//   run: node test_garden_cal_frost.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardencal_frost.js");
const RAW = fs.readFileSync(FILE, "utf8");
const F = require(FILE);
const C = require(path.join(__dirname, "gardenpack_nc_central.js"));
const S = require(path.join(__dirname, "gardenstart.js"));
const { doy, md } = F._internal;

console.log("── 1 · the file ──");
ok("marked block GARDENCALFROST_START … END", RAW.indexOf("// GARDENCALFROST_START") === 0 && RAW.trim().endsWith("// GARDENCALFROST_END"));
const code = RAW.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok("pure: no fetch, db, storage, document, timers or clock", !/fetch\(|\bdb\.|localStorage|sessionStorage|document\.|setTimeout|setInterval|Date\.now|new Date\(/.test(code));
ok("no family's name, town or ZIP", !/28159|spencer|salisbury|rowan|howe/i.test(RAW));
const sb = { window: {} }; vm.createContext(sb); vm.runInContext(RAW, sb);
ok("registers window.HA_GARDEN_CALFROST in a browser-like sandbox", sb.window.HA_GARDEN_CALFROST && typeof sb.window.HA_GARDEN_CALFROST.workedOut === "function");
ok("index.html and sw.js don't name it (nothing loads it yet)", ["index.html", "sw.js"].every(f => !fs.existsSync(path.join(__dirname, f)) || fs.readFileSync(path.join(__dirname, f), "utf8").indexOf("gardencal_frost") < 0));

console.log("── 2 · the anchors ──");
const A = F.REGION_ANCHORS;
ok("central NC = Apr 2 / Nov 3 (73 Piedmont stations; hub accepted 2026-12-03)", A["nc-central"].spring === "04-02" && A["nc-central"].fall === "11-03" && A["nc-central"].n === 73);
ok("eastern NC = Mar 27 / Nov 11, western NC = Apr 22 / Oct 21", A["nc-east"].spring === "03-27" && A["nc-east"].fall === "11-11" && A["nc-west"].spring === "04-22" && A["nc-west"].fall === "10-21");
ok("every anchor names the NOAA product and fields", Object.values(A).every(a => /1991–2020/.test(a.src) && /PRBLST-T32FP50/.test(a.src) && /PRBFST-T32FP50/.test(a.src)));
ok("edge: Mar 15 is 18 days before the spring anchor", JSON.stringify(F.edge("03-15", A["nc-central"])) === JSON.stringify({ a: "spring", d: -18 }));
ok("edge: Jun 30 still counts from spring (+89), Jul 1 from fall (−125)", F.edge("06-30", A["nc-central"]).a === "spring" && F.edge("06-30", A["nc-central"]).d === 89 && F.edge("07-01", A["nc-central"]).a === "fall" && F.edge("07-01", A["nc-central"]).d === -125);
ok("edge: a bad date gives null", F.edge("02-30", A["nc-central"]) === null && F.edge("x", A["nc-central"]) === null);

console.log("── 3 · NOTES_garden_offsets.md §3 = offsetsFrom(central) ──");
const NOTE = fs.readFileSync(path.join(__dirname, "NOTES_garden_offsets.md"), "utf8");
const KIND = { seed: "S", transplant: "T", "bulb/set": "B", crown: "C", tuber: "Tu" };
const offs = F.offsetsFrom(C);
const norm = s => s.replace(/[\s*​]/g, "").toLowerCase();
const noteRows = NOTE.slice(NOTE.indexOf("## 3."), NOTE.indexOf("## 4.")).split("\n").filter(l => /^\| [A-Z]/.test(l) && !/^\| Crop/.test(l));
ok("the note's §3 table has all 119 windows", noteRows.length === 119, noteRows.length);
const num = s => +s.replace("−", "-").replace("±", "").replace("+", "");
const mism = [];
const used = {};
noteRows.forEach(l => {
  const c = l.split("|").map(x => x.trim());
  const crop = C.crops.find(k => norm(k.ncs.row) === norm(c[1]));
  const [kind, season] = c[2].split(" · ");
  if (!crop) { mism.push("no crop " + c[1]); return; }
  const key = crop.id + kind + season; used[key] = (used[key] || 0);
  const list = offs.crops[crop.id].filter(o => o.code === KIND[kind] && o.season === season);
  const o = list[used[key]++];
  const ends = c[5].split(" → ");
  const parse = e => /New Year/.test(e) ? { a: "newyear" } : { d: num(/^([−+±]?\d+) d/.exec(e)[1]), a: /spring$/.test(e) ? "spring" : "fall" };
  const [pf, pt] = ends.map(parse);
  const same = (p, q) => p.a === q.a && (p.a === "newyear" || p.d === q.d);
  if (!o || !same(pf, o.from) || !same(pt, o.to)) mism.push(l);
});
ok("every corrected value in the note equals the code's (119 windows, both edges)", mism.length === 0, mism.slice(0, 3));
ok("spot checks: tomato T spring +13 spring → −112 fall; garlic B −49 → +27 fall; bulb-onion seed cut at New Year", (() => {
  const t = offs.crops.tomato.find(o => o.code === "T" && o.season === "spring"), g = offs.crops.garlic.find(o => o.code === "B");
  const on = offs.crops["onion-bulb"].filter(o => o.code === "S");
  return t.from.d === 13 && t.from.a === "spring" && t.to.d === -112 && t.to.a === "fall" && g.from.d === -49 && g.to.d === 27 &&
    on.length === 2 && on.some(o => o.to.a === "newyear") && on.some(o => o.from.a === "newyear");
})());
ok("the note keeps the one-line switch to the single-station value (4 days each way)", /subtract 4 days from every spring offset/.test(NOTE) && /add 4 days to every fall/.test(NOTE));

console.log("── 4 · round trip and shift ──");
const rt = F.workedOut({ lastFreeze: "04-02", firstFreeze: "11-03" }, C);
const cmp = F.compare(rt, C);
ok("central NC's own anchors give back every NC State window exactly (119 of 119)", cmp.summary.both === 119 && cmp.summary.exact === 119 && cmp.summary.onlyPublished === 0 && cmp.summary.onlyWorked === 0, cmp.summary);
ok("…and skip nothing except seasons the calendar itself lacks", rt.skipped.every(s => /has no (spring|fall) window/.test(s.why)), rt.skipped.filter(s => !/has no/.test(s.why)));
const k = 9, sh = F.workedOut({ lastFreeze: md(doy("04-02") + k), firstFreeze: md(doy("11-03") + k) }, C);
const shc = F.compare(sh, C);
ok("a place 9 days later at both ends gets every window 9 days later", shc.rows.filter(r => r.worked && r.published).every(r => (r.dStart === k || r.worked.from === "01-01") && (r.dEnd === k || r.worked.to === "12-31")), shc.rows.filter(r => r.worked && !((r.dStart === k || r.worked.from === "01-01") && (r.dEnd === k || r.worked.to === "12-31"))).slice(0, 3));

console.log("── 5 · every window is labelled worked out ──");
const all = [];
rt.crops.forEach(c => rt.windows(c).forEach(w => all.push(w)));
ok("119 windows, every one sure calc, src FROSTCALC", all.length === 119 && all.every(w => w.sure === "calc" && w.src === "FROSTCALC"));
ok("every note starts 'worked out, not a published date' and names the base calendar's own dates", all.every(w => /^worked out, not a published date: Central North Carolina \(NC State\) has \w{3} \d+ – \w{3} \d+/.test(w.note)));
ok("every window carries its rule (both edges, base calendar, published window)", all.every(w => w.rule && w.rule.base === "nc-central" && w.rule.from && w.rule.to && w.rule.pub));
ok("the sources list explains FROSTCALC and NOAA", rt.sources.FROSTCALC && /worked out/.test(rt.sources.FROSTCALC.t) && /PRBLST/.test(rt.sources.NOAA.t));
ok("windows() hands out copies (changing one does not change the pack)", (() => { const t = rt.byId("tomato"), a = rt.windows(t)[0]; a.from = "01-01"; a.rule.base = "x"; return rt.windows(t)[0].from === "04-15" && rt.windows(t)[0].rule.base === "nc-central"; })());

console.log("── 6 · the crop copies ──");
ok("copies carry no NC State cells (gardengh.js must not read them as this place's dates)", rt.crops.every(c => !c.ncs || c.ncs.cells === undefined));
ok("…but keep days, spacing, the indoors-only mark and `more`", rt.byId("tomato").ncs.days.T === "75–85" && rt.byId("tomato").ncs.space === "18" && rt.byId("tomato").ncs.indoorsOnly === true && rt.byId("tomato").more === C.byId("tomato").more);
ok("the base pack is untouched", C.byId("tomato").ncs.cells.length === 24 && C.crops.length === 56);
ok("byId: a crop, and null for an unknown id", rt.byId("kale").id === "kale" && rt.byId("nope") === null);

console.log("── 7 · gardenstart.js reads it ──");
const mt = F.workedOut({ lastFreeze: "04-22", firstFreeze: "10-21", safe: "05-08", lat: 35.6 }, C);
const prof = S.profileDefault(mt);
ok("profileDefault takes the place's dates from the pack", prof.lastFreeze === "04-22" && prof.firstFreeze === "10-21" && prof.safe === "05-08" && prof.lat === 35.6);
const rows = S.rowsFor(mt.byId("tomato"), mt, prof);
ok("tomato rows: plant rows calc / FROSTCALC with the worked-out note; indoors rows follow them", rows.filter(r => r.place === "plant").every(r => r.sure === "calc" && r.src === "FROSTCALC" && /worked out, not a published date/.test(r.note))
  && rows.find(r => r.key === "plant-spring").from === "05-05" && rows.find(r => r.key === "indoors-spring").from === S.mdAdd("05-05", -56), rows.map(r => r.key + " " + r.from + " " + r.sure));
let noNcs = true; mt.crops.forEach(c => S.rowsFor(c, mt, prof).forEach(r => { if (r.sure === "ncs" || r.src === "NCS") noNcs = false; }));
ok("no row from the worked-out pack is ever marked NC State's (sure ncs / src NCS)", noNcs);
const tw = S.thisWeek({ tomato: { on: true }, kale: { on: true }, garlic: { on: true } }, mt, prof, {}, "2027-03-15", { has: { shelf: true } });
ok("thisWeek runs on it (no error, no unknown crops)", !tw.error && tw.unknown.length === 0 && Array.isArray(tw.items));
ok("play it safe moves a tender crop to the place's safe date", (() => { const p2 = Object.assign({}, prof, { safeMode: true }); const r = S.rowsFor(mt.byId("tomato"), mt, p2).find(x => x.key === "plant-spring"); return r.from === "05-08" && r.orig.from === "05-05"; })());

console.log("── 8 · gaps say why ──");
const kale = mt.windows(mt.byId("kale"));
const ks = kale.find(w => w.code === "S" && w.season === "spring"), kf = kale.find(w => w.code === "S" && w.season === "fall");
ok("mountain-like place: kale's spring window would run into its fall one, so it is cut the day before (and says so)", ks && kf && doy(ks.to) === doy(kf.from) - 1 && /cut to end the day before the fall window opens/.test(ks.note), [ks, kf]);
const short = F.workedOut({ lastFreeze: "06-01", firstFreeze: "09-01" }, C);
const sw = []; short.crops.forEach(c => short.windows(c).forEach(w => sw.push(w)));
ok("very short season: no window ends before it starts", sw.every(w => doy(w.from) <= doy(w.to) || w.wrap));
ok("…windows that no longer fit are listed with 'the season here is too short'", short.skipped.some(s => /season here is too short/.test(s.why)), short.skipped.length);
const tot = Object.values(F.offsetsFrom(C).crops).reduce((n, l) => n + l.length, 0);
const gone = short.skipped.filter(s => s.code).length;
ok("…and every window is either given or listed (nothing silently dropped)", sw.length + gone === tot, { given: sw.length, listed: gone, tot });
const warm = F.workedOut({ lastFreeze: "01-25", firstFreeze: "12-20" }, C);
ok("very long season: a window pushed past New Year is listed, not wrapped", warm.skipped.some(s => /past the end of the calendar year/.test(s.why)) && (() => { let okk = true; warm.crops.forEach(c => warm.windows(c).forEach(w => { if (!w.wrap && doy(w.from) > doy(w.to)) okk = false; })); return okk; })());
ok("a crop with no spring window in the calendar says so (Brussels sprouts)", rt.skipped.some(s => s.id === "brussels-sprouts" && s.season === "spring" && /has no spring window/.test(s.why)));
const e1 = F.workedOut({ lastFreeze: "04-22" }, C), e2 = F.workedOut({ lastFreeze: "11-01", firstFreeze: "04-01" }, C), e3 = F.workedOut({ lastFreeze: "02-30", firstFreeze: "10-01" }, C), e4 = F.workedOut({ lastFreeze: "04-01", firstFreeze: "10-01" }, null);
ok("missing a date: an error that says a place with no freezes has nothing to count from, and no windows", /needs both median 32 °F dates/.test(e1.error) && e1.crops.length === 0 && e1.windows(C.byId("tomato")).length === 0);
ok("spring after fall, an impossible date, or no base calendar: an error, no windows", /must come before/.test(e2.error) && /needs both/.test(e3.error) && /no base calendar/.test(e4.error) && [e2, e3, e4].every(p => p.crops.length === 0));
ok("a base pack with no known anchor and none given: an error", /no anchor dates/.test(F.workedOut({ lastFreeze: "04-01", firstFreeze: "10-01" }, Object.assign({}, C, { id: "nowhere" })).error));

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);

// 🌱 GARDENCARE_NC_CENTRAL — the checker for the garden care-and-pest calendar (PLAN_garden_2026-12-01.md §4.8, §5 step 11;
// her wish 2026-12-01: "all the categories of what someone who has a garden would" do, with honest labels on how sure each
// item is). gardencare_nc_central.js holds research E §1d–§1g and research B §6's sourced tasks; nothing in the app loads it
// yet, so this test checks the data and its four pure helpers, against the two real crop packs:
//   · every item has a src from the file's SOURCES and a valid sure; "read" only from a page the research opened, "quoted"
//     only from a summary or excerpt, "other-region" only from somewhere else, the research's own working only calc/guess;
//   · every crop id is in one of the two packs; every family / group resolves to at least one crop;
//   · every from/to is a real MM-DD, every month 1–12; day dates only on sourced items;
//   · pests the research could not time are in `unknown`, never in `watch`;
//   · fruit facts are not retyped from the extra pack; every conflict names a pack field that exists;
//   · no brand names; no rate the research does not quote; pure (no page, storage, network, timers or clock);
//   · 17 items re-read in the research after typing; watchList / thisMonth / careFor / byId on real gardens;
//   · registers on window.HA_GARDEN_CARE; index.html and sw.js do not mention the file;
//   · and every checker is run once on a copy with a planted fault, to show it can fail.
//   run: node test_garden_care.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
let pass = 0, fail = 0;
const ok = (n, c, x) => { if (c) { pass++; console.log("  ok  - " + n); } else { fail++; console.log("  FAIL- " + n + (x !== undefined ? "  " + JSON.stringify(x).slice(0, 700) : "")); } };
const FILE = path.join(__dirname, "gardencare_nc_central.js");
const RAW = fs.readFileSync(FILE, "utf8");
const C = require(FILE);
const BASE = require(path.join(__dirname, "gardenpack_nc_central.js"));
const EXTRA = require(path.join(__dirname, "gardenpack_nc_central_extra.js"));
const PACKS = [BASE, EXTRA];
const ALL_IDS = new Set(BASE.crops.map(c => c.id).concat(EXTRA.crops.map(c => c.id)));
const ALL_CROPS = BASE.crops.concat(EXTRA.crops);
const MDAYS = [31,28,31,30,31,30,31,31,30,31,30,31];
const validMD = s => { const m = /^(\d\d)-(\d\d)$/.exec(s || ""); if (!m) return false; const mo = +m[1], d = +m[2]; return mo >= 1 && mo <= 12 && d >= 1 && d <= MDAYS[mo - 1]; };
const validYMD = s => { const m = /^(\d{4})-(\d\d-\d\d)$/.exec(s || ""); return !!m && validMD(m[2]); };
const SURES = ["read", "quoted", "other-region", "calc", "guess"];
const LIST_KEYS = ["watch", "unknown", "feed", "water", "fruit", "months"];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const data = () => JSON.parse(JSON.stringify({ sources: C.sources, watch: C.watch, unknown: C.unknown, feed: C.feed, water: C.water, fruit: C.fruit, months: C.months }));

// every object with a src, anywhere in the lists: {at, o}
function sourced(D) {
  const out = [];
  const walk = (o, at) => {
    if (Array.isArray(o)) return o.forEach((x, i) => walk(x, at + "[" + i + "]"));
    if (!o || typeof o !== "object") return;
    if (typeof o.src === "string" || "sure" in o) out.push({ at, o });
    Object.keys(o).forEach(k => walk(o[k], at + "." + k));
  };
  LIST_KEYS.forEach(k => walk(D[k], k));
  return out;
}

// ── the checkers: each takes a data object (and the raw text) and returns its problems ([] = fine) ──────────────────────
const CHECKS = {
  shape(D) {
    const p = [], seen = new Set();
    LIST_KEYS.forEach(k => D[k].forEach((e, i) => {
      if (!e.id || !/^[a-z0-9-]+$/.test(e.id)) p.push(k + "[" + i + "] id");
      if (seen.has(e.id)) p.push("duplicate id " + e.id); seen.add(e.id);
      if (k !== "unknown" && (!e.src || !e.sure)) p.push(e.id + ": no src/sure");
      if (k === "watch" || k === "unknown") { if (!e.name || ["insect", "disease", "animal"].indexOf(e.kind) < 0) p.push(e.id + ": name/kind"); }
      if (k === "unknown" && !e.missing) p.push(e.id + ": unknown without `missing`");
      if (k === "months" && !(e.month >= 1 && e.month <= 12)) p.push(e.id + ": month");
      if ((k === "feed" || k === "water" || k === "fruit" || k === "months") && !e.text) p.push(e.id + ": text");
    }));
    return p;
  },
  sources(D) {
    const p = [];
    sourced(D).forEach(({ at, o }) => {
      if (typeof o.src === "string" && !D.sources[o.src]) p.push(at + ": src " + o.src + " not in SOURCES");
      if ("sure" in o && SURES.indexOf(o.sure) < 0) p.push(at + ": sure " + o.sure);
      if ("sure" in o && typeof o.src !== "string") p.push(at + ": sure without src");
    });
    return p;
  },
  honestLabels(D) {
    const p = [];
    sourced(D).forEach(({ at, o }) => {
      const s = D.sources[o.src]; if (!s || !o.sure) return;
      if (o.sure === "read" && s.how !== "opened") p.push(at + ": read from a " + s.how + " source (" + o.src + ")");
      if (o.sure === "quoted" && s.how !== "summary" && s.how !== "snippet") p.push(at + ": quoted from a " + s.how + " source (" + o.src + ")");
      if (o.sure === "other-region" && (s.region === "NC" || !s.region)) p.push(at + ": other-region from " + o.src + " (" + s.region + ")");
      if (s.how === "research" && o.sure !== "calc" && o.sure !== "guess") p.push(at + ": research's own working marked " + o.sure);
    });
    return p;
  },
  crops(D) {
    const p = [];
    LIST_KEYS.forEach(k => D[k].forEach(e => {
      const lists = [e].concat(e.conflict ? [].concat(e.conflict) : []);
      lists.forEach(x => (x.crops || []).forEach(id => { if (!ALL_IDS.has(id)) p.push(e.id + ": crop " + id + " in neither pack"); }));
      (e.families || []).forEach(f => { if (!ALL_CROPS.some(c => c.family === f)) p.push(e.id + ": family " + f + " has no crop"); });
      (e.groups || []).forEach(g => { if (!ALL_CROPS.some(c => c.group === g || c.kind === g)) p.push(e.id + ": group " + g + " has no crop"); });
      if (e.season && ["spring", "fall"].indexOf(e.season) < 0) p.push(e.id + ": season " + e.season);
    }));
    return p;
  },
  dates(D) {
    const p = [];
    const walk = (o, at, top) => {
      if (Array.isArray(o)) return o.forEach((x, i) => walk(x, at + "[" + i + "]", top));
      if (!o || typeof o !== "object") return;
      ["from", "to"].forEach(k => { if (k in o && !validMD(o[k])) p.push(at + "." + k + " " + o[k]); });
      if ("months" in o && !(Array.isArray(o.months) && o.months.length && o.months.every(m => Number.isInteger(m) && m >= 1 && m <= 12))) p.push(at + ".months " + JSON.stringify(o.months));
      if ("date" in o && !validYMD(o.date)) p.push(at + ".date " + o.date);
      if (("from" in o || "to" in o) && (top.sure === "calc" || top.sure === "guess" || o.sure === "calc" || o.sure === "guess")) p.push(at + ": a day date on a " + (o.sure || top.sure) + " item");
      Object.keys(o).forEach(k => walk(o[k], at + "." + k, top));
    };
    LIST_KEYS.forEach(k => D[k].forEach(e => walk(e, k + ":" + e.id, e)));
    return p;
  },
  timedOnly(D) {
    // the research's "not verified this pass" rows and Gaps §3, plus the ones it could not put a month on
    const p = [], UNTIMED = /hornworm|colorado|earworm|southern blight|bacterial wilt|late blight|stink|vole|rabbit|septoria|early blight|aphid|diamondback/i;
    D.watch.forEach(e => { if (UNTIMED.test(e.name) || UNTIMED.test(e.id.replace(/-/g, " "))) p.push("in watch but untimed: " + e.id); });
    D.watch.forEach(e => { if (!e.when || !(e.when.months || []).length) p.push(e.id + ": watch entry with no months"); });
    // months the source gave vs months this file worked out: worked-out months must say so
    D.watch.forEach(e => {
      const w = e.when || {};
      if (!w.sure && (e.sure === "calc" || e.sure === "guess")) p.push(e.id + ": months with no source");
      if (w.sure && (!w.src || w.sure === "read")) p.push(e.id + ": worked-out months must carry src and calc/guess");
    });
    ["colorado-potato-beetle", "hornworm", "corn-earworm", "southern-blight", "stink-bug", "voles", "rabbits"].forEach(id => {
      if (!D.unknown.some(u => u.id === id)) p.push("missing from unknown: " + id);
    });
    return p;
  },
  lookAct(D) {
    const p = [];
    D.watch.forEach(e => {
      if (!(typeof e.look === "string" && e.look) && !(e.look === null && e.lookWhy)) p.push(e.id + ": look");
      if (!(typeof e.act === "string" && e.act) && !(e.act === null && e.actWhy)) p.push(e.id + ": act");
    });
    return p;
  },
  notRetyped(D) {
    // a fruit fact must not repeat the extra pack's own value; every conflict.where must name a real pack field
    const p = [], FIELD = { prune: "prune", feed: "feed", harvest: "harvest", soil: "soil" };
    D.fruit.forEach(e => e.crops.forEach(id => {
      const c = EXTRA.byId(id); if (!c) return;
      const f = FIELD[e.topic], v = f && c[f];
      const txt = v && v.v && (typeof v.v === "string" ? v.v : v.v.text);
      if (txt && txt === e.text) p.push(e.id + ": retypes " + id + "." + f);
    }));
    LIST_KEYS.forEach(k => D[k].forEach(e => [].concat(e.conflict || []).forEach(cf => {
      const m = /^(gardenpack_nc_central(?:_extra)?\.js) ([a-z0-9-]+)\.([a-zA-Z]+)$/.exec(cf.where || "");
      if (!cf.where) { if (!cf.src) p.push(e.id + ": conflict without src or where"); return; }
      if (!m) { if (!/^gardenpack_nc_central\.js [a-z0-9-]+ \(NC State calendar\)$/.test(cf.where)) p.push(e.id + ": conflict.where " + cf.where); return; }
      const pack = m[1] === "gardenpack_nc_central.js" ? BASE : EXTRA, c = pack.byId(m[2]);
      if (!c || !(m[3] in c)) p.push(e.id + ": conflict names " + cf.where + ", which does not exist");
    })));
    return p;
  },
  inPack(D) {
    const p = [];
    D.months.forEach(e => {
      if (!e.inPack || /^general \(/.test(e.inPack)) return;
      const m = /^([a-z0-9-]+)\.([a-zA-Z]+)$/.exec(e.inPack); const c = m && EXTRA.byId(m[1]);
      if (!c || !(m[2] in c)) p.push(e.id + ": inPack " + e.inPack + " is not in the extra pack");
    });
    return p;
  },
};
// raw-text checkers
const BRANDS = [/\bSevin\b/i, /\bRoundup\b/i, /Miracle-?Gro/i, /\bOsmocote\b/i, /\bDipel\b/i, /\bThuricide\b/i, /\bBonide\b/i, /\bOrtho\b/,
  /\bSpectracide\b/i, /\bScotts\b/, /\bEspoma\b/i, /\bPreen\b/, /Ferti-?lome/i, /\bMonterey\b/, /\bGarden Safe\b/i, /Captain Jack/i,
  /\bBayer\b/, /\bAmdro\b/i, /\bSafer\b/, /\bNeem-?Away\b/i, /\bEntrust\b/, /\bGardens Alive\b/i, /\bJobe'?s\b/i, /\bHi-?Yield\b/i];
const RATE = /[\d½⅔¼][\d.,½⅔¼–-]*\s*(?:level\s+)?(?:lb|oz|Tbsp|tbsp|gal|gallons?|pounds?|ounces?|cups?|tsp)\b/g;
// every amount-per-area / per-plant the research quotes from a source (research E §1d, §1e, §1g; the pack's rye rates)
const RATES_QUOTED = ["1 level Tbsp", "1–2 lb", "2–4 lb", "4–6 lb", "2 lb", "⅔ gal", "66 gal", "2 gal"];
const RAW_CHECKS = {
  brands(raw) { return BRANDS.filter(r => r.test(raw)).map(String); },
  rates(D) { const s = JSON.stringify(LIST_KEYS.map(k => D[k])); return (s.match(RATE) || []).filter(x => RATES_QUOTED.indexOf(x.trim()) < 0); },
  purity(raw) {
    const body = raw.slice(raw.indexOf("// GARDENCARE_NC_CENTRAL_START"), raw.indexOf("// GARDENCARE_NC_CENTRAL_END"));
    return ["db.", "fetch(", "setInterval", "setTimeout", "document.", "localStorage", "Date.now", "new Date", "XMLHttpRequest", "firebase"].filter(t => body.indexOf(t) >= 0);
  },
};

console.log("\n# the checkers on the real file");
Object.keys(CHECKS).forEach(k => { const p = CHECKS[k](data()); ok(k + ": no problems", p.length === 0, p); });
ok("brands: none of the deny-list", RAW_CHECKS.brands(RAW).length === 0, RAW_CHECKS.brands(RAW));
ok("rates: only rates the research quotes", RAW_CHECKS.rates(data()).length === 0, RAW_CHECKS.rates(data()));
ok("purity: no page, storage, network, timers or clock", RAW_CHECKS.purity(RAW).length === 0, RAW_CHECKS.purity(RAW));

console.log("\n# every checker fails on a planted fault");
const plant = (name, f) => { const D = data(); f(D); return D; };
const FAULTS = {
  shape:       plant("dup id", D => { D.feed.push(Object.assign({}, D.feed[0])); }),
  sources:     plant("unknown src", D => { D.watch[0].src = "NOPE"; }),
  honestLabels:plant("read from an excerpt", D => { D.water.find(w => w.id === "by-stage").sure = "read"; }),
  crops:       plant("made-up crop", D => { D.watch.find(w => w.id === "squash-vine-borer").crops.push("zucchini"); }),
  dates:       plant("Feb 30", D => { D.fruit.find(f => f.id === "strawberry-matted-feed").from = "02-30"; }),
  timedOnly:   plant("hornworm with a guessed time", D => { D.watch.push({ id:"hornworm", name:"Tomato hornworm", kind:"insect", crops:["tomato"], when:{ months:[6,7,8,9], text:"June–September" }, look:"x", act:"y", src:"resE", sure:"guess" }); }),
  lookAct:     plant("look missing", D => { delete D.watch.find(w => w.id === "spider-mite").lookWhy; }),
  notRetyped:  plant("retyped prune", D => { D.fruit.push({ id:"x-retype", crops:["blueberry-rabbiteye"], topic:"prune", text:EXTRA.byId("blueberry-rabbiteye").prune.v.text, src:"S5", sure:"read" }); }),
  inPack:      plant("inPack to nowhere", D => { D.months[0].inPack = "fig.spray"; }),
};
Object.keys(FAULTS).forEach(k => { const p = CHECKS[k](FAULTS[k]); ok(k + " catches its planted fault", p.length > 0, p); });
// more plants on the label rules, one per rule
ok("honestLabels catches other-region on an NC page", CHECKS.honestLabels(plant("", D => { D.watch[0].sure = "other-region"; })).length > 0);
ok("honestLabels catches quoted from an opened page", CHECKS.honestLabels(plant("", D => { D.feed[0].sure = "quoted"; })).length > 0);
ok("honestLabels catches the research's own working marked read", CHECKS.honestLabels(plant("", D => { D.water.find(w => w.id === "rain-skip").sure = "quoted"; })).length > 0);
ok("crops catches a family with no crop", CHECKS.crops(plant("", D => { D.watch[0].families = ["Nopeaceae"]; })).length > 0);
ok("dates catches month 13", CHECKS.dates(plant("", D => { D.watch[0].when.months = [3, 13]; })).length > 0);
ok("dates catches a day date on a guess", CHECKS.dates(plant("", D => { D.water.find(w => w.id === "containers").from = "07-01"; })).length > 0);
ok("dates catches a bad detection date", CHECKS.dates(plant("", D => { D.watch.find(w => w.id === "downy-mildew-cucurbit").seen[0].date = "2025-13-01"; })).length > 0);
ok("timedOnly catches worked-out months shown as the source's", CHECKS.timedOnly(plant("", D => { const w = D.watch.find(x => x.id === "squash-bug"); delete w.when.sure; w.sure = "calc"; })).length > 0);
ok("notRetyped catches a conflict naming a field the pack lacks", CHECKS.notRetyped(plant("", D => { D.fruit.find(f => f.id === "blueberry-shb-prune").conflict.where = "gardenpack_nc_central_extra.js blueberry-southern-highbush.spray"; })).length > 0);
ok("brands catches a brand", RAW_CHECKS.brands(RAW + "\n// Sevin dust").length > 0);
ok("rates catches an unquoted rate", RAW_CHECKS.rates(plant("", D => { D.feed[0].text += "; 3 lb per 100 sq ft"; })).length > 0);
ok("purity catches storage", RAW_CHECKS.purity(RAW.replace("// GARDENCARE_NC_CENTRAL_END", "localStorage.x=1\n// GARDENCARE_NC_CENTRAL_END")).length > 0);

console.log("\n# hand-checked against the research (re-read after typing)");
const W = id => C.byId(id);
let e;
e = W("cucumber-beetle");
ok("cucumber beetles: late March → Nov, through harvest; eggs Apr–Jun; 2nd gen Sep–Nov; NC State Pests of Cucurbits, read",
  e.when.months[0] === 3 && /late March/.test(e.when.text) && same(e.phases[1].months, [4,5,6]) && same(e.phases[3].months, [9,10,11]) && e.src === "CUCURB" && e.sure === "read" && same(e.families, ["Cucurbitaceae"]));
e = W("squash-vine-borer");
ok("squash vine borer: moths April, eggs Apr–May, 2nd gen larvae August; frass; slit stem", same(e.when.months, [4,5,6,8]) && /April/.test(e.when.text) && /August/.test(e.when.text) && /frass/.test(e.look) && /slit the stem/.test(e.act));
ok("squash vine borer degree days: 750–1,000 from other states, excerpt only", /750–1,000/.test(e.more.gdd.v) && e.more.gdd.sure === "other-region" && C.sources.SVBGDD.how === "snippet");
e = W("japanese-beetle");
ok("Japanese beetle: NC State pub pupate June, most adults July (read); counties late May–Aug (quoted); no traps",
  same(e.when.months, [6,7]) && e.sure === "read" && same(e.conflict.v.months, [5,6,7,8]) && e.conflict.sure === "quoted" && /do not use traps/.test(e.act) && e.general === true);
e = W("pickleworm");
ok("pickleworm: Raleigh by early July; rarely before August; damage Aug–Sept; sentinel squash; spray late afternoon",
  same(e.when.months, [7,8,9]) && /early July/.test(e.when.text) && /August–September/.test(e.when.text) && /sentinels/.test(e.act) && /late afternoon/.test(e.act));
e = W("downy-mildew-cucurbit");
ok("downy mildew of cucurbits: Jun 10 2025 eastern NC and Rowan Jul 7 2025 (read); 2014/2021/2023 (quoted)",
  e.seen.some(s => s.date === "2025-07-07" && /Rowan/.test(s.what) && s.sure === "read") && e.seen.some(s => s.date === "2025-06-10") &&
  e.seen.filter(s => s.sure === "quoted").map(s => s.date).sort().join() === "2014-06-09,2021-07-26,2023-06-01" && /angular yellow/.test(e.look));
const cfBlue = C.careFor("blueberry-rabbiteye", PACKS);
ok("blueberry pruning: Nov–Mar, rabbiteye shoots late July (pack, S5 read); task jan-prune-blueberries Nov–Mar",
  same(cfBlue.fromPack.prune.v.months, [11,12,1,2,3,7]) && same(W("jan-prune-blueberries").months, [11,12,1,2,3]) && W("jan-prune-blueberries").src === "S5");
const cfMus = C.careFor("muscadine", PACKS);
ok("muscadine pruning late Feb – early Mar (Handbook) with the guide's Jan–Mar kept", same(cfMus.fromPack.prune.v.months, [2,3]) && /late Feb/.test(cfMus.fromPack.prune.v.text) && same(cfMus.fromPack.prune.conflict.v.months, [1,2,3]) && same(W("jan-prune-muscadines").months, [1,2,3]));
ok("muscadine fertilizer: early–mid March and mid-June; none after early July", cfMus.fromPack.feed.v.cutoff === "none after early July" && same(cfMus.fromPack.feed.v.months, [3,6]));
const cfPeach = C.careFor("peach", PACKS);
ok("peach pruning: February, open center", cfPeach.fromPack.prune.v.months[0] === 2 && /February/.test(cfPeach.fromPack.prune.v.text) && /open center/.test(cfPeach.fromPack.prune.v.text) && /after full bloom/.test(W("peach-thin").text));
e = W("sidedress-fruiting");
ok("tomato / eggplant / okra: 2–3 side-dressings a season (read); first-at-fruit-set timing is research E's guess",
  same(e.crops, ["tomato","eggplant","okra"]) && same(e.when.times, [2,3]) && e.sure === "read" && e.timing.sure === "guess" && /3–4 weeks/.test(e.timing.text));
e = W("sidedress-midway");
ok("1 level Tbsp high-N per plant about midway: beans, cabbage, peppers, potatoes, squash, sweet corn",
  /1 level Tbsp/.test(e.text) && ["cabbage","pepper","potato","sweet-corn","squash-summer","snap-bean-bush"].every(id => e.crops.indexOf(id) >= 0) && /midway/.test(e.when.stage));
e = W("fall-nitrogen");
ok("fall crops: nitrogen at 3 and 6 weeks after planting", same(e.when.weeksAfter, [3,6]) && e.season === "fall" && e.sure === "read");
ok("soil test every 2–3 years, pH 6.0–6.5; lime in fall for spring crops (months worked out, calc)",
  /every 2–3 years/.test(W("soil-test").when.text) && /6\.0–6\.5/.test(W("soil-test").text) && same(W("lime-fall").when.months, [9,10,11]) && W("lime-fall").when.sure === "calc" && /fall for spring/.test(W("lime-fall").when.text));
ok("water: 1 in a week (read); 0.623 gal per sq ft per in (read); rain-skip rule is research E's guess",
  W("weekly").v.inPerWeek === 1 && W("weekly").sure === "read" && W("gallons").v.galPerSqFtPerIn === 0.623 && W("rain-skip").sure === "guess" && W("rain-skip").v.waterIfShortIn === 0.4);
e = W("fig-harvest-order");
ok("fig (settled by the hub on NC State's page, AG-109 rev. May 7 2026): Celeste from mid-July; Brown Turkey a light crop of large fruit about 2 weeks BEFORE Celeste and a heavy crop of medium fruit 2–3 weeks AFTER",
  !!e.v && /mid-July/.test(e.v.celeste) && /2 weeks before Celeste/.test(e.v.brownTurkeyLight) && /large/.test(e.v.brownTurkeyLight) &&
  /2–3 weeks after Celeste/.test(e.v.brownTurkeyHeavy) && /medium/.test(e.v.brownTurkeyHeavy) && /before/.test(e.text) && /after/.test(e.text));
ok("… one entry, no conflict flag; source = that page, opened by the hub 2026-12-01, sure read",
  !e.conflict && e.src === "FIGHUB" && e.sure === "read" && C.sources.FIGHUB.how === "opened" && C.sources.FIGHUB.by === "hub" && C.sources.FIGHUB.seen === "2026-12-01" &&
  /fig-culture-in-north-carolina/.test(C.sources.FIGHUB.u) && C.fruit.filter(f => (f.crops || []).indexOf("fig") >= 0 && f.topic === "harvest").length === 1);
ok("… and a note that the extra pack's own fig text is still the older half-reading (true while the pack says only \"before\")",
  /extra pack/.test(e.note) && /half/.test(e.note) && /2 weeks before Celeste/.test(EXTRA.byId("fig").harvest.v.text) && !/after Celeste/.test(EXTRA.byId("fig").harvest.v.text));
console.log("\n# watchList");
const sqcu = ["squash-summer", "cucumber"];
const late = C.watchList(sqcu, "03-25", PACKS);
ok("squash + cucumber, Mar 25: cucumber beetles now", late.some(w => w.id === "cucumber-beetle" && w.status === "now" && w.inDays === 0), late.map(w => w.id));
ok("… and the vine borer only as 'soon' (April 1 is 7 days off)", late.some(w => w.id === "squash-vine-borer" && w.status === "soon" && w.inDays === 7));
const apr = C.watchList(sqcu, "04-15", PACKS);
ok("squash + cucumber, Apr 15: the vine borer is on now, with its April phase", apr.some(w => w.id === "squash-vine-borer" && w.status === "now" && /April/.test(w.phase)), apr);
ok("cucumber only, Apr 15: no vine borer (it names squash)", !C.watchList(["cucumber"], "04-15", PACKS).some(w => w.id === "squash-vine-borer"));
ok("soonest first", [late, apr, C.watchList(sqcu, "06-20", PACKS)].every(l => l.every((w, i) => !i || l[i - 1].inDays <= w.inDays)));
ok("crops with no entries (rhubarb, sorrel, fig): nothing, any month", ["01-10","04-15","06-20","08-10","10-05"].every(d => C.watchList(["rhubarb","sorrel","fig"], d, PACKS).length === 0));
ok("unknown crop ids: nothing", C.watchList(["no-such-crop"], "06-20", PACKS).length === 0 && C.watchList([], "06-20", PACKS).length === 0);
ok("Japanese beetle (no named host) only when asked for", !C.watchList(["tomato"], "06-20", PACKS).some(w => w.id === "japanese-beetle") &&
  C.watchList(["tomato"], "06-20", PACKS, { general: true }).some(w => w.id === "japanese-beetle"));
ok("cabbage, Feb 20: cabbageworm soon (early spring = March, worked out); Dec 20: nothing within 30 days",
  C.watchList(["cabbage"], "02-20", PACKS).some(w => w.id === "imported-cabbageworm" && w.inDays === 9 && w.when.sure === "calc") && C.watchList(["cabbage"], "12-20", PACKS).length === 0);
ok("pickleworm on cantaloupe, Jun 15: soon (16 days)", C.watchList(["cantaloupe"], "06-15", PACKS).some(w => w.id === "pickleworm" && w.inDays === 16));
ok("every row carries src and sure", C.watchList(sqcu, "07-15", PACKS).every(w => w.src && w.sure));

console.log("\n# thisMonth");
const jan = C.thisMonth(1, ["muscadine"], PACKS);
ok("January, muscadine: prune muscadines Jan–Mar, plus the general January item", jan.some(t => t.id === "jan-prune-muscadines") && jan.some(t => t.id === "jan-cool-crops-out"), jan.map(t => t.id));
ok("January, muscadine: no blueberry or apple tasks", !jan.some(t => t.id === "jan-prune-blueberries" || t.id === "jan-prune-fruit-trees"));
const feb = C.thisMonth(2, ["muscadine"], PACKS);
ok("February, muscadine: the pack's prune comes through as pack-prune, src from the extra pack", feb.some(t => t.type === "pack-prune" && t.pack === "nc-central-extra" && t.value === EXTRA.byId("muscadine").prune));
ok("general: false leaves the general items out", !C.thisMonth(1, ["muscadine"], PACKS, { general: false }).some(t => t.id === "jan-cool-crops-out"));
ok("rhubarb in June with no general items: nothing", C.thisMonth(6, ["rhubarb"], PACKS, { general: false }).length === 0);
const jul = C.thisMonth(7, ["cucumber", "squash-summer"], PACKS);
ok("July, cucumber + squash: pickleworm, spider mites, downy mildew and cucumber beetles on the list", ["pickleworm","spider-mite","downy-mildew-cucurbit","cucumber-beetle"].every(id => jul.some(t => t.type === "watch" && t.id === id)));
ok("October, any crops: lime in fall (general feed, months worked out)", C.thisMonth(10, [], PACKS).some(t => t.type === "feed" && t.id === "lime-fall"));
ok("November: plant fruit trees reaches apple through the tree-fruit group", C.thisMonth(11, ["apple"], PACKS, { general: false }).some(t => t.id === "nov-plant-fruit-trees"));
ok("every month 1–12 has at least 3 tasks for a garden of every crop", [1,2,3,4,5,6,7,8,9,10,11,12].every(m => C.thisMonth(m, Array.from(ALL_IDS), PACKS).filter(t => t.type === "task").length >= 3));

console.log("\n# careFor / byId");
const xb = EXTRA.byId("blueberry-rabbiteye");
ok("careFor(blueberry-rabbiteye): the pack's pruning, unchanged (the same value)", cfBlue.fromPack.prune === xb.prune && same(cfBlue.fromPack.prune.v.months, [11,12,1,2,3,7]));
ok("… the pack's feed, harvest and plantWhen too", cfBlue.fromPack.feed === xb.feed && cfBlue.fromPack.harvest === xb.harvest && cfBlue.fromPack.plantWhen === xb.plantWhen);
ok("… plus this file's items: mulch, sulfur, watering, the Nov–Mar pruning task", ["blueberry-mulch","blueberry-sulfur"].every(id => cfBlue.fruit.some(f => f.id === id)) &&
  cfBlue.water.some(w => w.id === "blueberry") && cfBlue.tasks.some(t => t.id === "jan-prune-blueberries"));
ok("… and no vegetable items (no fall nitrogen on a fruit bush)", cfBlue.feed.length === 0 && cfBlue.watch.length === 0);
const cfTom = C.careFor("tomato", PACKS);
ok("careFor(tomato): side-dressings, fall nitrogen, the unknown pests; NC State pack (no prune)", cfTom.pack === "nc-central" && cfTom.fromPack.prune === null &&
  ["sidedress-fruiting","fall-nitrogen"].every(id => cfTom.feed.some(f => f.id === id)) && ["hornworm","southern-blight"].every(id => cfTom.unknown.some(u => u.id === id)));
ok("careFor(squash-summer): cucumber beetle, vine borer, squash bug, pickleworm", ["cucumber-beetle","squash-vine-borer","squash-bug","pickleworm"].every(id => C.careFor("squash-summer", PACKS).watch.some(w => w.id === id)));
ok("careFor of an unknown id: null", C.careFor("no-such-crop", PACKS) === null);
ok("packs as the window object work the same", C.careFor("muscadine", { "nc-central": BASE, "nc-central-extra": EXTRA }).fromPack.prune === EXTRA.byId("muscadine").prune);
ok("byId finds each list; unknown id → null", C.byId("pickleworm").kind === "insect" && C.byId("hornworm").missing && C.byId("weekly").v && C.byId("dec-mulch-figs").month === 12 && C.byId("nope") === null);

console.log("\n# file");
ok("marked block GARDENCARE_NC_CENTRAL_START … _END", RAW.indexOf("// GARDENCARE_NC_CENTRAL_START") === 0 && /\/\/ GARDENCARE_NC_CENTRAL_END\s*$/.test(RAW));
const win = {}; vm.runInNewContext(RAW, { window: win });
ok("registers window.HA_GARDEN_CARE[\"nc-central\"]", win.HA_GARDEN_CARE && win.HA_GARDEN_CARE["nc-central"] && win.HA_GARDEN_CARE["nc-central"].watch.length === C.watch.length);
["index.html", "sw.js"].forEach(f => { const s = fs.readFileSync(path.join(__dirname, f), "utf8"); ok(f + " does not mention gardencare (nothing loads it yet)", !/gardencare/i.test(s)); });

console.log("\n# counts");
const bySure = {}; sourced(data()).forEach(({ o }) => { if (o.sure) bySure[o.sure] = (bySure[o.sure] || 0) + 1; });
const topSure = {}; LIST_KEYS.forEach(k => C[k].forEach(x => { if (x.sure) topSure[x.sure] = (topSure[x.sure] || 0) + 1; }));
console.log("  watch " + C.watch.length + " · unknown " + C.unknown.length + " · feed " + C.feed.length + " · water " + C.water.length + " · fruit " + C.fruit.length + " · months " + C.months.length);
console.log("  entries by sure " + JSON.stringify(topSure) + " · every labelled value " + JSON.stringify(bySure));
ok("floors: watch ≥ 10, unknown ≥ 7, feed ≥ 8, water ≥ 10, months ≥ 60", C.watch.length >= 10 && C.unknown.length >= 7 && C.feed.length >= 8 && C.water.length >= 10 && C.months.length >= 60);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
